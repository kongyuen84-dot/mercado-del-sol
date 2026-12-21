/**
 * Barrio del Sol — Persistent Sims-Style Neighborhood Life State (Block 1)
 * Manages customizable avatar, player position, Energy/Hunger/Mood needs, time-of-day,
 * shared coins/upgrades/Cuaderno progress with Mercado del Sol shifts, and localStorage persistence.
 * Safe no-op storage in headless Node.
 */

import { UPGRADE_IDS } from '../engine/contract.js';
import { BARRIO_SPAWN, MAP_PIXEL_WIDTH, MAP_PIXEL_HEIGHT, getObjectById } from './barrio-map.js';

export const BARRIO_STORAGE_KEY = 'mercado-del-sol-barrio-v1';
export const TIME_SLOTS = Object.freeze(['morning', 'afternoon', 'evening', 'night']);
export const MIN_SHIFT_ENERGY = 15;
export const SNACK_COST = 4;

export const DEFAULT_AVATAR = Object.freeze({
  name: 'Sol',
  skin: 1,
  hair: 0,
  hairColor: 0,
  shirtColor: 0,
});

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Math.round(Number(n) || 0)));
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function defaultUpgrades() {
  const out = {};
  for (const id of UPGRADE_IDS) out[id] = false;
  return out;
}

function createInitialData() {
  return {
    version: 1,
    avatar: { ...DEFAULT_AVATAR },
    avatarCreated: false,
    player: {
      x: BARRIO_SPAWN.x,
      y: BARRIO_SPAWN.y,
      facing: BARRIO_SPAWN.facing,
    },
    needs: {
      energy: 90,
      hunger: 85,
      mood: 85,
    },
    worldDay: 1,
    timeIndex: 0,
    coins: 15,
    stallDay: 1,
    upgrades: defaultUpgrades(),
    cuaderno: [],
    inspectedIds: [],
    shiftsCompleted: 0,
  };
}

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore sandboxed storage access errors
  }
  return null;
}

export function createLifeState({ storageKey = BARRIO_STORAGE_KEY, storage = null, autoLoad = true } = {}) {
  const store = getStorage(storage);
  let data = createInitialData();

  function save() {
    if (!store) return false;
    try {
      store.setItem(storageKey, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function load() {
    if (!store) return getState();
    try {
      const raw = store.getItem(storageKey);
      if (!raw) return getState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return getState();
      const base = createInitialData();
      data = {
        ...base,
        avatar: {
          ...base.avatar,
          ...(parsed.avatar || {}),
          name: String(parsed.avatar?.name || base.avatar.name).trim().slice(0, 16) || base.avatar.name,
        },
        avatarCreated: Boolean(parsed.avatarCreated),
        player: {
          x: Math.max(8, Math.min(MAP_PIXEL_WIDTH - 8, Number(parsed.player?.x ?? base.player.x))),
          y: Math.max(8, Math.min(MAP_PIXEL_HEIGHT - 8, Number(parsed.player?.y ?? base.player.y))),
          facing: ['down', 'up', 'left', 'right'].includes(parsed.player?.facing) ? parsed.player.facing : base.player.facing,
        },
        needs: {
          energy: clamp(parsed.needs?.energy ?? base.needs.energy, 0, 100),
          hunger: clamp(parsed.needs?.hunger ?? base.needs.hunger, 0, 100),
          mood: clamp(parsed.needs?.mood ?? base.needs.mood, 0, 100),
        },
        worldDay: Math.max(1, Math.trunc(Number(parsed.worldDay) || 1)),
        timeIndex: Math.abs(Math.trunc(Number(parsed.timeIndex) || 0)) % TIME_SLOTS.length,
        coins: Math.max(0, Math.round(Number(parsed.coins ?? base.coins))),
        stallDay: Math.max(1, Math.trunc(Number(parsed.stallDay) || 1)),
        upgrades: {
          ...defaultUpgrades(),
          ...(parsed.upgrades || {}),
        },
        cuaderno: Array.isArray(parsed.cuaderno) ? Array.from(new Set(parsed.cuaderno.filter((k) => typeof k === 'string'))) : [],
        inspectedIds: Array.isArray(parsed.inspectedIds) ? Array.from(new Set(parsed.inspectedIds.filter((k) => typeof k === 'string'))) : [],
        shiftsCompleted: Math.max(0, Math.trunc(Number(parsed.shiftsCompleted) || 0)),
      };
    } catch {
      data = createInitialData();
    }
    return getState();
  }

  function getState() {
    return deepClone({
      ...data,
      timeOfDay: TIME_SLOTS[data.timeIndex] || TIME_SLOTS[0],
    });
  }

  function setAvatar(cfg = {}) {
    const cleanName = String(cfg.name ?? data.avatar.name).trim().slice(0, 16) || DEFAULT_AVATAR.name;
    data.avatar = {
      name: cleanName,
      skin: clamp(cfg.skin ?? data.avatar.skin, 0, 3),
      hair: clamp(cfg.hair ?? data.avatar.hair, 0, 3),
      hairColor: clamp(cfg.hairColor ?? data.avatar.hairColor, 0, 3),
      shirtColor: clamp(cfg.shirtColor ?? data.avatar.shirtColor, 0, 4),
    };
    data.avatarCreated = true;
    save();
    return getState();
  }

  function movePlayer(x, y, facing) {
    data.player.x = Math.max(6, Math.min(MAP_PIXEL_WIDTH - 6, Number(x) || data.player.x));
    data.player.y = Math.max(6, Math.min(MAP_PIXEL_HEIGHT - 6, Number(y) || data.player.y));
    if (facing === 'down' || facing === 'up' || facing === 'left' || facing === 'right') {
      data.player.facing = facing;
    }
    return data.player;
  }

  function stampVocab(keys) {
    const list = Array.isArray(keys) ? keys : [keys];
    const newlyStamped = [];
    for (const k of list) {
      if (typeof k !== 'string' || !k) continue;
      if (!data.cuaderno.includes(k)) {
        data.cuaderno.push(k);
        newlyStamped.push(k);
      }
    }
    if (newlyStamped.length > 0) {
      save();
    }
    return newlyStamped;
  }

  function advanceTime() {
    data.timeIndex += 1;
    if (data.timeIndex >= TIME_SLOTS.length) {
      data.timeIndex = 0;
      data.worldDay += 1;
    }
    save();
    return {
      worldDay: data.worldDay,
      timeIndex: data.timeIndex,
      timeOfDay: TIME_SLOTS[data.timeIndex],
    };
  }

  function canStartShift() {
    if (data.needs.energy < MIN_SHIFT_ENERGY) {
      return {
        ok: false,
        reason: 'low_energy',
        energy: data.needs.energy,
        minEnergy: MIN_SHIFT_ENERGY,
      };
    }
    return { ok: true, energy: data.needs.energy, minEnergy: MIN_SHIFT_ENERGY };
  }

  function applyNeedsDelta({ energy = 0, hunger = 0, mood = 0 }) {
    const prev = { ...data.needs };
    data.needs.energy = clamp(data.needs.energy + energy, 0, 100);
    data.needs.hunger = clamp(data.needs.hunger + hunger, 0, 100);
    data.needs.mood = clamp(data.needs.mood + mood, 0, 100);
    return {
      energy: data.needs.energy - prev.energy,
      hunger: data.needs.hunger - prev.hunger,
      mood: data.needs.mood - prev.mood,
    };
  }

  function performObjectAction(objectId, options = {}) {
    const obj = getObjectById(objectId);
    if (!obj) {
      return { ok: false, type: 'unknown', messageKey: 'action.unknown', deltas: {}, vocabKey: null, openStall: false };
    }

    if (!data.inspectedIds.includes(obj.id)) {
      data.inspectedIds.push(obj.id);
    }

    if (obj.actionType === 'open_stall') {
      const newlyStamped = stampVocab(['puesto', 'abrir']);
      const check = canStartShift();
      save();
      if (!check.ok) {
        return {
          ok: false,
          type: 'open_stall',
          reason: 'low_energy',
          messageKey: 'action.lowEnergy',
          deltas: {},
          vocabKey: obj.vocabKey,
          newlyStamped,
          openStall: false,
        };
      }
      return {
        ok: true,
        type: 'open_stall',
        messageKey: 'action.openStall',
        deltas: {},
        vocabKey: obj.vocabKey,
        newlyStamped,
        openStall: true,
      };
    }

    if (obj.actionType === 'rest_bench') {
      const newlyStamped = stampVocab(['banco', 'descansar']);
      const deltas = applyNeedsDelta({ energy: 22, mood: 8 });
      advanceTime();
      save();
      return {
        ok: true,
        type: 'rest_bench',
        messageKey: 'action.rested',
        deltas,
        vocabKey: obj.vocabKey,
        newlyStamped,
        openStall: false,
      };
    }

    if (obj.actionType === 'quick_snack') {
      const newlyStamped = stampVocab(['plaza']);
      const freeSample = data.coins < SNACK_COST;
      const cost = freeSample ? 0 : SNACK_COST;
      data.coins = Math.max(0, data.coins - cost);
      const needDeltas = applyNeedsDelta({ hunger: 30, mood: 8 });
      save();
      return {
        ok: true,
        type: 'quick_snack',
        messageKey: freeSample ? 'action.snackFree' : 'action.snackBought',
        deltas: { ...needDeltas, coins: -cost },
        cost,
        freeSample,
        vocabKey: obj.vocabKey,
        newlyStamped,
        openStall: false,
      };
    }

    if (obj.id === 'apartment_door' && options.subAction === 'rest') {
      const newlyStamped = stampVocab(['apartamento', 'descansar']);
      const deltas = applyNeedsDelta({ energy: 18, mood: 5 });
      advanceTime();
      save();
      return {
        ok: true,
        type: 'rest_portal',
        messageKey: 'action.portalRested',
        deltas,
        vocabKey: obj.vocabKey,
        newlyStamped,
        openStall: false,
      };
    }

    if (obj.id === 'plaza_fountain') {
      const newlyStamped = stampVocab(['fuente', 'plaza']);
      const deltas = applyNeedsDelta({ mood: 6 });
      save();
      return {
        ok: true,
        type: 'inspect',
        messageKey: 'action.fountainRefresh',
        deltas,
        vocabKey: obj.vocabKey,
        newlyStamped,
        openStall: false,
      };
    }

    // Standard inspect (apartment_door, tienda_door, notice_board, street_sign_east)
    const extraVocab = obj.id === 'apartment_door' || obj.id === 'tienda_door' ? [obj.vocabKey, 'proximamente'] : [obj.vocabKey];
    const newlyStamped = stampVocab(extraVocab);
    save();
    return {
      ok: true,
      type: 'inspect',
      messageKey: obj.id === 'notice_board' ? 'action.noticeRead' : 'action.comingSoon',
      deltas: {},
      vocabKey: obj.vocabKey,
      newlyStamped,
      openStall: false,
    };
  }

  function applyShiftOutcome({
    coinsDelta = 0,
    finalCoins = undefined,
    nextStallDay = undefined,
    upgrades = null,
    cuadernoKeys = [],
    ordersServed = 0,
    passed = false,
  } = {}) {
    if (finalCoins !== undefined && Number.isFinite(Number(finalCoins))) {
      data.coins = Math.max(0, Math.round(Number(finalCoins)));
    } else {
      data.coins = Math.max(0, Math.round(data.coins + (Number(coinsDelta) || 0)));
    }

    if (upgrades && typeof upgrades === 'object') {
      for (const id of UPGRADE_IDS) {
        if (upgrades[id]) data.upgrades[id] = true;
      }
    }

    const newlyStamped = stampVocab(cuadernoKeys);

    if (nextStallDay !== undefined && Number.isFinite(Number(nextStallDay))) {
      data.stallDay = Math.max(1, Math.trunc(Number(nextStallDay)));
    } else if (passed) {
      data.stallDay = Math.max(1, data.stallDay + 1);
    }

    let deltas = { energy: 0, hunger: 0, mood: 0 };
    if (passed || ordersServed > 0) {
      deltas = applyNeedsDelta({
        energy: passed ? -28 : -Math.min(24, 8 + ordersServed * 4),
        hunger: passed ? -18 : -Math.min(14, 4 + ordersServed * 2),
        mood: passed ? 12 : -4,
      });
      if (passed) data.shiftsCompleted += 1;
      advanceTime();
    } else {
      // Player peeked in and stepped right back out — minimal gentle cost, no time skip
      deltas = applyNeedsDelta({ energy: -2, hunger: 0, mood: 0 });
      save();
    }

    return {
      state: getState(),
      deltas,
      newlyStamped,
    };
  }

  function resetAll() {
    data = createInitialData();
    if (store) {
      try {
        store.removeItem(storageKey);
      } catch {
        // Ignore
      }
    }
    save();
    return getState();
  }

  if (autoLoad) {
    load();
  }

  return {
    getState,
    setAvatar,
    movePlayer,
    stampVocab,
    performObjectAction,
    canStartShift,
    applyShiftOutcome,
    advanceTime,
    save,
    load,
    resetAll,
  };
}
