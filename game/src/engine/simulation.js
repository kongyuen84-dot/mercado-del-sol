/**
 * Mercado del Sol — Deterministic Headless-Safe Simulation Engine
 * Zero DOM / wall-clock dependencies. Fixed-step tick(dtMs), seeded PRNG, exact snapshot/restore.
 */

import {
  PHASES,
  TEMP_STATES,
  SIZES,
  SERVING_STYLES,
  INGREDIENTS,
  MODIFIERS,
  UPGRADES,
  UPGRADE_IDS,
  CUSTOMER_ARCHETYPES,
  CUSTOMER_MOODS,
  SIM_CONFIG,
  MISMATCH_REASONS,
  KNOWLEDGE_RULE_IDS,
  ACTION_TYPES,
  EVENTS,
  encodeActionId,
  decodeActionId,
} from './contract.js';

import {
  CUADERNO_GLOSSARY,
  GREETINGS_ES,
  VIP_GREETINGS_ES,
  PRAISE_LINES_ES,
  VIP_PRAISE_LINES_ES,
  ANGRY_LINES_ES,
  getDayConfig,
  generateOrder,
  buildMismatchFeedback,
} from '../data/spanish-curriculum.js';
import { getDayMeta } from '../data/i18n.js';

const NON_VIP_ARCHETYPES = Object.freeze(['abuela', 'estudiante', 'pintora', 'musico', 'ciclista']);

function readUrlSeed() {
  try {
    const search = globalThis.location?.search;
    if (!search) return null;
    const raw = new URLSearchParams(search).get('seed');
    if (raw === null || raw === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return null;
    return normalizeSeed(n);
  } catch {
    return null;
  }
}

function normalizeSeed(seed) {
  const n = Number(seed);
  if (!Number.isFinite(n)) return 1;
  const u = (Math.trunc(n) >>> 0);
  return u === 0 ? 1 : u;
}

function nextMulberry32(stateObj) {
  let t = (stateObj.rngState += 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function generatePermutations(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of generatePermutations(rest)) {
      result.push([arr[i], ...p]);
    }
  }
  return result;
}

/**
 * Evaluates a single tray item against a single required unit spec.
 * Returns null if exact match, or a mismatch descriptor object.
 */
function checkUnitMatch(trayItem, reqUnit) {
  if (trayItem.temp === TEMP_STATES.BURNT) {
    return {
      reason: MISMATCH_REASONS.BURNT_ITEM,
      ruleId: KNOWLEDGE_RULE_IDS.THERMAL_STATES,
      ingredientId: trayItem.ingredientId,
    };
  }

  // Thermal check
  if (reqUnit.temp === TEMP_STATES.COLD && trayItem.temp !== TEMP_STATES.COLD) {
    return {
      reason: MISMATCH_REASONS.WRONG_TEMP,
      ruleId: KNOWLEDGE_RULE_IDS.THERMAL_STATES,
      ingredientId: reqUnit.ingredientId,
      expectedTemp: TEMP_STATES.COLD,
      actualTemp: trayItem.temp,
    };
  }
  if (reqUnit.temp === TEMP_STATES.HOT && trayItem.temp !== TEMP_STATES.HOT) {
    return {
      reason: MISMATCH_REASONS.WRONG_TEMP,
      ruleId: KNOWLEDGE_RULE_IDS.THERMAL_STATES,
      ingredientId: reqUnit.ingredientId,
      expectedTemp: TEMP_STATES.HOT,
      actualTemp: trayItem.temp,
      hotWordEs: reqUnit.hotWordEs,
    };
  }

  // Forbidden modifiers ("sin X")
  for (const forb of reqUnit.forbiddenModifiers || []) {
    if (trayItem.modifiers.includes(forb)) {
      return {
        reason: MISMATCH_REASONS.FORBIDDEN_MODIFIER,
        ruleId: KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN,
        ingredientId: reqUnit.ingredientId,
        modifierId: forb,
      };
    }
  }

  // Required modifiers ("con X" / picante / dulce)
  for (const reqMod of reqUnit.modifiers || []) {
    if (!trayItem.modifiers.includes(reqMod)) {
      return {
        reason: MISMATCH_REASONS.MISSING_MODIFIER,
        ruleId: KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN,
        ingredientId: reqUnit.ingredientId,
        modifierId: reqMod,
      };
    }
  }

  // Unrequested extra modifiers
  for (const mod of trayItem.modifiers) {
    if (!(reqUnit.modifiers || []).includes(mod)) {
      return {
        reason: MISMATCH_REASONS.FORBIDDEN_MODIFIER,
        ruleId: KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN,
        ingredientId: reqUnit.ingredientId,
        modifierId: mod,
      };
    }
  }

  // Size check
  const expectedSize = reqUnit.size || SIZES.REGULAR;
  if (trayItem.size !== expectedSize) {
    return {
      reason: MISMATCH_REASONS.WRONG_SIZE,
      ruleId: KNOWLEDGE_RULE_IDS.SERVING_STYLE_SIZE,
      ingredientId: reqUnit.ingredientId,
      expectedSize,
      actualSize: trayItem.size,
    };
  }

  return null;
}

/**
 * Pure deterministic evaluator matching a prepared tray against a customer's Spanish order.
 */
export function evaluateTrayAgainstOrder(tray, servingStyle, order) {
  if (!tray || tray.length === 0) {
    return {
      ok: false,
      reason: MISMATCH_REASONS.EMPTY_TRAY,
      ruleId: null,
      penalize: false,
    };
  }

  // Check burnt items immediately
  const burnt = tray.find((item) => item.temp === TEMP_STATES.BURNT);
  if (burnt) {
    return {
      ok: false,
      reason: MISMATCH_REASONS.BURNT_ITEM,
      ruleId: KNOWLEDGE_RULE_IDS.THERMAL_STATES,
      ingredientId: burnt.ingredientId,
      penalize: true,
    };
  }

  // Serving style check ("para aquí" vs "para llevar")
  if (order.servingStyle !== null && servingStyle !== order.servingStyle) {
    return {
      ok: false,
      reason: MISMATCH_REASONS.WRONG_SERVING_STYLE,
      ruleId: KNOWLEDGE_RULE_IDS.SERVING_STYLE_SIZE,
      expectedStyle: order.servingStyle,
      actualStyle: servingStyle,
      penalize: true,
    };
  }

  // Group tray items and required units by ingredientId
  const reqByIng = new Map();
  for (const spec of order.items) {
    if (!reqByIng.has(spec.ingredientId)) reqByIng.set(spec.ingredientId, []);
    for (let i = 0; i < spec.count; i++) {
      reqByIng.get(spec.ingredientId).push(spec);
    }
  }

  const trayByIng = new Map();
  for (const item of tray) {
    if (!trayByIng.has(item.ingredientId)) trayByIng.set(item.ingredientId, []);
    trayByIng.get(item.ingredientId).push(item);
  }

  // Unexpected ingredient on tray
  for (const ingId of trayByIng.keys()) {
    if (!reqByIng.has(ingId)) {
      return {
        ok: false,
        reason: MISMATCH_REASONS.WRONG_ITEM,
        ruleId: KNOWLEDGE_RULE_IDS.NOUNS_QUANTITIES,
        ingredientId: ingId,
        penalize: true,
      };
    }
  }

  // Missing ingredient or wrong quantity
  for (const [ingId, reqUnits] of reqByIng.entries()) {
    const actualItems = trayByIng.get(ingId) || [];
    if (actualItems.length === 0) {
      return {
        ok: false,
        reason: MISMATCH_REASONS.WRONG_ITEM,
        ruleId: KNOWLEDGE_RULE_IDS.NOUNS_QUANTITIES,
        ingredientId: ingId,
        penalize: true,
      };
    }
    if (actualItems.length !== reqUnits.length) {
      return {
        ok: false,
        reason: MISMATCH_REASONS.WRONG_QUANTITY,
        ruleId: KNOWLEDGE_RULE_IDS.NOUNS_QUANTITIES,
        ingredientId: ingId,
        expectedCount: reqUnits.length,
        actualCount: actualItems.length,
        penalize: true,
      };
    }
  }

  // Exact per-ingredient bipartite matching (count <= 4, so permutation search is tiny & exact)
  let firstMismatch = null;
  const mismatchedIngIds = new Set();
  for (const [ingId, reqUnits] of reqByIng.entries()) {
    const actualItems = trayByIng.get(ingId);
    const perms = generatePermutations(actualItems);
    let bestMismatch = null;
    let bestDefectCount = Infinity;

    for (const perm of perms) {
      let defects = 0;
      let sampleMismatch = null;
      for (let i = 0; i < reqUnits.length; i++) {
        const m = checkUnitMatch(perm[i], reqUnits[i]);
        if (m) {
          defects++;
          if (!sampleMismatch) sampleMismatch = m;
        }
      }
      if (defects === 0) {
        bestDefectCount = 0;
        bestMismatch = null;
        break;
      }
      if (defects < bestDefectCount) {
        bestDefectCount = defects;
        bestMismatch = sampleMismatch;
      }
    }

    if (bestDefectCount > 0) {
      mismatchedIngIds.add(ingId);
      if (!firstMismatch) {
        firstMismatch = bestMismatch;
      }
    }
  }

  if (firstMismatch) {
    // Detect K2 (adjective-noun binding violation) on compound multi-noun orders:
    // true if an attribute (temp, size, or modifier) requested for another noun was attached
    // to the wrong noun, OR if multiple distinct nouns simultaneously fail their bound adjectives.
    let attributeSwapK2 = false;
    if (order.items.length >= 2) {
      if (mismatchedIngIds.size >= 2) {
        attributeSwapK2 = true;
      } else {
        for (const item of tray) {
          const ownSpecs = reqByIng.get(item.ingredientId) || [];
          const otherSpecs = order.items.filter((s) => s.ingredientId !== item.ingredientId);
          // Cross-noun modifier attachment
          for (const mod of item.modifiers) {
            const ownWants = ownSpecs.some((s) => (s.modifiers || []).includes(mod));
            const otherWants = otherSpecs.some((s) => (s.modifiers || []).includes(mod));
            if (!ownWants && otherWants) {
              attributeSwapK2 = true;
              break;
            }
          }
          if (attributeSwapK2) break;
          // Cross-noun size attachment
          if (item.size && item.size !== SIZES.REGULAR) {
            const ownWantsSize = ownSpecs.some((s) => (s.size || SIZES.REGULAR) === item.size);
            const otherWantsSize = otherSpecs.some((s) => (s.size || SIZES.REGULAR) === item.size);
            if (!ownWantsSize && otherWantsSize) {
              attributeSwapK2 = true;
              break;
            }
          }
          // Cross-noun thermal attachment
          if (item.temp === TEMP_STATES.HOT || item.temp === TEMP_STATES.COLD) {
            const ownWantsTemp = ownSpecs.some((s) => s.temp === item.temp);
            const otherWantsTemp = otherSpecs.some((s) => s.temp === item.temp);
            if (!ownWantsTemp && otherWantsTemp) {
              attributeSwapK2 = true;
              break;
            }
          }
        }
      }
    }

    return {
      ok: false,
      ...firstMismatch,
      attributeSwapK2,
      penalize: true,
    };
  }

  return {
    ok: true,
    rulesFollowed: [...order.rulesUsed],
  };
}

/**
 * Factory creating a self-contained deterministic Mercado del Sol simulation instance.
 */
export function createSimulation({ seed, autoStart = false } = {}) {
  const initialSeed = seed !== undefined && seed !== null ? seed : (readUrlSeed() ?? 1);
  let internal = null;
  let eventQueue = [];

  function rng() {
    return nextMulberry32(internal);
  }

  function pick(arr) {
    return arr[Math.floor(rng() * arr.length) % arr.length];
  }

  function emit(type, payload = {}) {
    const ev = {
      id: ++internal.eventSeq,
      type,
      atMs: internal.elapsedMs,
      ...payload,
    };
    eventQueue.push(ev);
    return ev;
  }

  function recordCuadernoKeys(keys) {
    for (const key of keys) {
      const entry = CUADERNO_GLOSSARY[key];
      if (!entry) continue;
      if (!internal.dayVocabKeys.includes(key)) {
        internal.dayVocabKeys.push(key);
      }
      if (!internal.cuadernoMap[key]) {
        internal.cuadernoMap[key] = {
          ...entry,
          timesUsed: 1,
        };
      } else {
        internal.cuadernoMap[key].timesUsed += 1;
      }
    }
  }

  function getTrayCapacity() {
    return internal.upgrades.extra_tray
      ? SIM_CONFIG.upgradedTrayCapacity
      : SIM_CONFIG.baseTrayCapacity;
  }

  function getFeverThreshold() {
    return internal.upgrades.fiesta_guitar
      ? SIM_CONFIG.upgradedFeverStreak
      : SIM_CONFIG.baseFeverStreak;
  }

  function resetStations() {
    internal.tray = [];
    internal.selectedTrayIndex = -1;
    internal.servingStyle = SERVING_STYLES.PARA_AQUI;
    internal.plancha = Array.from({ length: SIM_CONFIG.planchaSlots }, () => null);
    internal.cooler = Array.from({ length: SIM_CONFIG.coolerSlots }, () => null);
    internal.customers = Array.from({ length: SIM_CONFIG.customerSlots }, () => null);
  }

  function spawnCustomerInSlot(slotIndex) {
    const cfg = getDayConfig(internal.day);
    const shouldBeVip =
      cfg.vipChance > 0 &&
      !internal.customers.some((c) => c && c.vip) &&
      ((internal.day === 4 && internal.spawnedCountDay === 3) || rng() < cfg.vipChance);

    const archetypeId = shouldBeVip ? 'critico' : pick(NON_VIP_ARCHETYPES);
    const archetype = CUSTOMER_ARCHETYPES[archetypeId];
    const order = generateOrder({
      day: internal.day,
      orderIndex: internal.spawnedCountDay,
      trayCapacity: getTrayCapacity(),
      vip: archetype.vip,
      rng,
    });

    internal.spawnedCountDay += 1;
    const customerId = `c-${internal.day}-${++internal.uidSeq}`;

    const guitarMult = internal.upgrades.fiesta_guitar ? SIM_CONFIG.fiestaGuitarPatienceMult : 1;
    const maxPatienceMs = Math.round(cfg.basePatienceMs * archetype.patienceMult * guitarMult);
    const greetingEs = pick(archetype.vip ? VIP_GREETINGS_ES : GREETINGS_ES);

    const customer = {
      id: customerId,
      slotIndex,
      archetypeId,
      name: archetype.name,
      roleEs: archetype.roleEs,
      roleEn: archetype.roleEn,
      vip: archetype.vip,
      palette: { ...archetype.palette },
      mood: CUSTOMER_MOODS.HAPPY,
      impatientEmitted: false,
      patienceMs: maxPatienceMs,
      maxPatienceMs,
      patienceRatio: 1,
      frozenMs: 0,
      clarified: false,
      tipPenaltyApplied: false,
      greetingEs,
      order,
      feedback: null,
    };

    internal.customers[slotIndex] = customer;
    recordCuadernoKeys(order.vocabKeys);

    emit(EVENTS.CUSTOMER_ARRIVED, {
      slotIndex,
      customerId,
      archetypeId,
      vip: archetype.vip,
      greetingEs,
      orderTextEs: order.textEs,
    });
  }

  function startDay(dayNum, { keepCoins = true, isEndless = false } = {}) {
    internal.day = dayNum;
    internal.isEndless = isEndless || dayNum > 5;
    const cfg = getDayConfig(dayNum);
    internal.phase = PHASES.PLAYING;
    internal.ordersServedDay = 0;
    internal.spawnedCountDay = 0;
    internal.dayCoinsEarned = 0;
    internal.dayTipsEarned = 0;
    internal.bestStreakDay = 0;
    internal.streak = 0;
    internal.fiestaFever = false;
    internal.reputation = SIM_CONFIG.maxReputation;
    internal.dayVocabKeys = [];
    internal.spawnTimerMs = Math.round(cfg.spawnIntervalMs * 0.65);
    if (!keepCoins) {
      internal.coins = 0;
    }
    internal.coinsAtDayStart = internal.coins;
    const yueMeta = getDayMeta('yue', dayNum);
    const enMeta = getDayMeta('en', dayNum);
    internal.lastBanner = {
      textEs: cfg.titleEs,
      textEn: enMeta.title,
      textYue: yueMeta.title,
      tone: 'info',
      atMs: internal.elapsedMs,
    };

    resetStations();

    emit(EVENTS.DAY_STARTED, {
      day: dayNum,
      titleEs: cfg.titleEs,
      isEndless: internal.isEndless,
    });

    // Spawn first patron immediately so the stall opens bustling!
    spawnCustomerInSlot(0);
  }

  function reset(newSeed = 1, opts = {}) {
    const cleanSeed = normalizeSeed(newSeed);
    eventQueue = [];
    internal = {
      seed: cleanSeed,
      rngState: cleanSeed,
      elapsedMs: 0,
      uidSeq: 0,
      eventSeq: 0,
      phase: PHASES.TITLE,
      day: 1,
      isEndless: false,
      coins: 0,
      coinsAtDayStart: 0,
      dayCoinsEarned: 0,
      dayTipsEarned: 0,
      reputation: SIM_CONFIG.maxReputation,
      ordersServedDay: 0,
      spawnedCountDay: 0,
      totalOrdersServed: 0,
      streak: 0,
      bestStreakDay: 0,
      fiestaFever: false,
      spawnTimerMs: 0,
      upgrades: {
        faster_plancha: false,
        extra_tray: false,
        auto_ice: false,
        fiesta_guitar: false,
      },
      tray: [],
      selectedTrayIndex: -1,
      servingStyle: SERVING_STYLES.PARA_AQUI,
      plancha: Array.from({ length: SIM_CONFIG.planchaSlots }, () => null),
      cooler: Array.from({ length: SIM_CONFIG.coolerSlots }, () => null),
      customers: Array.from({ length: SIM_CONFIG.customerSlots }, () => null),
      cuadernoMap: {},
      dayVocabKeys: [],
      lastBanner: null,
      stats: {
        perfectOrders: 0,
        wrongOrders: 0,
        burntItems: 0,
        perdonUsed: 0,
      },
    };

    if (opts.autoStart || autoStart) {
      startDay(opts.startDay || 1, { keepCoins: false });
    }
    return getState();
  }

  function stepFixed(dtMs) {
    if (internal.phase !== PHASES.PLAYING) {
      if (internal.phase === PHASES.TITLE || internal.phase === PHASES.DAY_COMPLETE) {
        internal.elapsedMs += dtMs;
      }
      return;
    }
    internal.elapsedMs += dtMs;
    const cfg = getDayConfig(internal.day);

    // 1. Update Plancha slots
    const cookMult = internal.upgrades.faster_plancha ? SIM_CONFIG.fasterPlanchaCookMult : 1;
    const burnMult = internal.upgrades.faster_plancha ? SIM_CONFIG.fasterPlanchaBurnBufferMult : 1;

    for (let i = 0; i < internal.plancha.length; i++) {
      const slot = internal.plancha[i];
      if (!slot) continue;
      const ing = INGREDIENTS[slot.item.ingredientId];
      if (slot.status === 'cooking') {
        slot.cookProgress = Math.min(1, slot.cookProgress + (dtMs * cookMult) / Math.max(1, ing.cookTimeMs));
        if (slot.cookProgress >= 1) {
          slot.status = 'ready';
          slot.item.temp = TEMP_STATES.HOT;
          emit(EVENTS.PLANCHA_READY, { slotIndex: i, ingredientId: ing.id });
        }
      } else if (slot.status === 'ready') {
        slot.burnProgress = Math.min(1, slot.burnProgress + dtMs / Math.max(1, ing.burnTimeMs * burnMult));
        if (slot.burnProgress >= 1) {
          slot.status = 'burnt';
          slot.item.temp = TEMP_STATES.BURNT;
          internal.stats.burntItems += 1;
          internal.lastBanner = {
            textEs: `¡Uy! Se quemó el ${ing.singular}.`,
            textEn: 'Burnt on the plancha — click it to discard!',
            textYue: '燒燶咗！撳一下即刻掉咗佢重整！',
            tone: 'warn',
            atMs: internal.elapsedMs,
          };
          emit(EVENTS.PLANCHA_BURNT, { slotIndex: i, ingredientId: ing.id });
        }
      }
    }

    // 2. Update Cooler slots
    const chillMult = internal.upgrades.auto_ice ? SIM_CONFIG.autoIceChillMult : 1;
    for (let i = 0; i < internal.cooler.length; i++) {
      const slot = internal.cooler[i];
      if (!slot) continue;
      const ing = INGREDIENTS[slot.item.ingredientId];
      if (slot.status === 'chilling') {
        slot.chillProgress = Math.min(1, slot.chillProgress + (dtMs * chillMult) / Math.max(1, ing.chillTimeMs));
        if (slot.chillProgress >= 1) {
          slot.status = 'ready';
          slot.item.temp = TEMP_STATES.COLD;
          emit(EVENTS.COOLER_READY, { slotIndex: i, ingredientId: ing.id });
        }
      }
    }

    // 3. Update Customers patience & moods
    for (let i = 0; i < internal.customers.length; i++) {
      const c = internal.customers[i];
      if (!c) continue;
      if (c.frozenMs > 0) {
        c.frozenMs = Math.max(0, c.frozenMs - dtMs);
      } else {
        c.patienceMs = Math.max(0, c.patienceMs - dtMs);
      }
      c.patienceRatio = c.maxPatienceMs > 0 ? c.patienceMs / c.maxPatienceMs : 0;

      if (c.patienceRatio > 0.55) {
        c.mood = CUSTOMER_MOODS.HAPPY;
      } else if (c.patienceRatio > 0.28) {
        c.mood = CUSTOMER_MOODS.WAITING;
      } else {
        c.mood = CUSTOMER_MOODS.IMPATIENT;
        if (!c.impatientEmitted) {
          c.impatientEmitted = true;
          emit(EVENTS.CUSTOMER_IMPATIENT, { slotIndex: i, customerId: c.id });
        }
      }

      if (c.patienceMs <= 0) {
        const line = pick(ANGRY_LINES_ES);
        internal.customers[i] = null;
        internal.reputation = Math.max(0, internal.reputation - 1);
        internal.streak = 0;
        if (internal.fiestaFever) {
          internal.fiestaFever = false;
          emit(EVENTS.FIESTA_FEVER_END, {});
        }
        internal.lastBanner = {
          textEs: line.es,
          textEn: line.en,
          textYue: line.yue,
          tone: 'error',
          atMs: internal.elapsedMs,
        };
        emit(EVENTS.CUSTOMER_LEFT_ANGRY, {
          slotIndex: i,
          customerId: c.id,
          lineEs: line.es,
          lineEn: line.en,
          lineYue: line.yue,
          reputationLeft: internal.reputation,
        });

        if (internal.reputation <= 0) {
          internal.phase = PHASES.DAY_FAILED;
          emit(EVENTS.DAY_FAILED, { day: internal.day, reason: 'reputation_depleted' });
          return;
        }
      }
    }

    // 4. Spawn new customers up to maxCustomers until targetOrders can be met
    const activeCount = internal.customers.filter(Boolean).length;
    const neededRemaining = cfg.targetOrders - internal.ordersServedDay;
    if (activeCount < cfg.maxCustomers && activeCount < neededRemaining) {
      if (activeCount === 0) {
        // Never leave the stall completely empty during a shift
        internal.spawnTimerMs = Math.min(internal.spawnTimerMs, 600);
      }
      internal.spawnTimerMs -= dtMs;
      if (internal.spawnTimerMs <= 0) {
        const openSlot = internal.customers.findIndex((c) => c === null);
        if (openSlot !== -1) {
          spawnCustomerInSlot(openSlot);
          internal.spawnTimerMs = cfg.spawnIntervalMs;
        }
      }
    }
  }

  function tick(dtMs) {
    const safeDt = Math.max(0, Math.min(10000, Number(dtMs) || 0));
    if (safeDt === 0) return;
    let remaining = safeDt;
    while (remaining > 0) {
      const step = Math.min(remaining, SIM_CONFIG.fixedTickMs);
      const prevPhase = internal.phase;
      stepFixed(step);
      remaining -= step;
      if (prevPhase === PHASES.PLAYING && internal.phase !== PHASES.PLAYING) break;
    }
  }

  function computeOrderPayout(order, customer) {
    const archetype = CUSTOMER_ARCHETYPES[customer.archetypeId];
    let base = 0;
    for (const spec of order.items) {
      const ing = INGREDIENTS[spec.ingredientId];
      base += ing.basePrice * spec.count;
      base += (spec.modifiers ? spec.modifiers.length : 0) * 2;
      if (spec.size && spec.size !== SIZES.REGULAR) base += 3;
    }
    if (order.servingStyle !== null) base += 2;

    const feverMult = internal.fiestaFever ? SIM_CONFIG.feverCoinMultiplier : 1;
    const guitarBonus = internal.upgrades.fiesta_guitar ? 1 + SIM_CONFIG.fiestaGuitarTipBonus : 1;
    const perdonMult = customer.tipPenaltyApplied ? 1 - SIM_CONFIG.perdonTipPenalty : 1;

    const coins = Math.max(1, Math.round(base * feverMult));
    const tip = Math.max(
      1,
      Math.round(base * (0.2 + 0.45 * customer.patienceRatio) * archetype.tipMult * guitarBonus * perdonMult * feverMult)
    );
    return { coins, tip };
  }

  function dispatch(actionOrId) {
    const action = decodeActionId(actionOrId);
    const type = action.type;

    if (type === ACTION_TYPES.WAIT) {
      const dt = Number(action.dtMs) || SIM_CONFIG.gaWaitStepMs;
      if (internal.phase === PHASES.PLAYING) {
        tick(dt);
      } else {
        internal.elapsedMs += dt;
      }
      return { ok: true };
    }

    if (type === ACTION_TYPES.START_GAME) {
      if (internal.phase !== PHASES.TITLE) return { ok: false, reason: 'already_started' };
      startDay(action.day || 1, { keepCoins: false });
      return { ok: true };
    }

    if (type === ACTION_TYPES.START_NEXT_DAY) {
      if (internal.phase !== PHASES.DAY_COMPLETE) return { ok: false, reason: 'not_day_complete' };
      startDay(internal.day + 1, { keepCoins: true, isEndless: internal.isEndless });
      return { ok: true };
    }

    if (type === ACTION_TYPES.START_ENDLESS) {
      if (internal.phase !== PHASES.CAMPAIGN_WON) return { ok: false, reason: 'not_campaign_won' };
      startDay(6, { keepCoins: true, isEndless: true });
      return { ok: true };
    }

    if (type === ACTION_TYPES.RETRY_DAY) {
      if (internal.phase !== PHASES.DAY_FAILED) return { ok: false, reason: 'not_day_failed' };
      internal.coins = internal.coinsAtDayStart;
      startDay(internal.day, { keepCoins: true, isEndless: internal.isEndless });
      return { ok: true };
    }

    if (type === ACTION_TYPES.BUY_UPGRADE) {
      if (internal.phase !== PHASES.DAY_COMPLETE && internal.phase !== PHASES.CAMPAIGN_WON) {
        return { ok: false, reason: 'shop_closed' };
      }
      const up = UPGRADES[action.upgradeId];
      if (!up) return { ok: false, reason: 'unknown_upgrade' };
      if (internal.upgrades[up.id]) return { ok: false, reason: 'already_owned' };
      if (internal.coins < up.cost) return { ok: false, reason: 'insufficient_coins' };
      internal.coins -= up.cost;
      internal.upgrades[up.id] = true;
      emit(EVENTS.UPGRADE_BOUGHT, { upgradeId: up.id, cost: up.cost, coinsLeft: internal.coins });
      return { ok: true };
    }

    // All remaining actions require active PLAYING phase
    if (internal.phase !== PHASES.PLAYING) {
      return { ok: false, reason: 'not_playing' };
    }

    const cfg = getDayConfig(internal.day);

    if (type === ACTION_TYPES.ADD_INGREDIENT) {
      const ing = INGREDIENTS[action.ingredientId];
      if (!ing || !cfg.unlockedIngredients.includes(ing.id)) {
        return { ok: false, reason: 'ingredient_locked' };
      }
      if (internal.tray.length >= getTrayCapacity()) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'tray',
          reason: 'tray_full',
          messageEs: '¡La bandeja está llena!',
        });
        return { ok: false, reason: 'tray_full' };
      }
      const item = {
        uid: `it-${++internal.uidSeq}`,
        ingredientId: ing.id,
        temp: ing.defaultTemp,
        size: SIZES.REGULAR,
        modifiers: [],
      };
      internal.tray.push(item);
      internal.selectedTrayIndex = internal.tray.length - 1;
      emit(EVENTS.ITEM_ADDED, {
        ingredientId: ing.id,
        trayIndex: internal.selectedTrayIndex,
        temp: item.temp,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.SELECT_TRAY_SLOT) {
      const idx = Number(action.index);
      if (idx < 0 || idx >= internal.tray.length) return { ok: false, reason: 'invalid_slot' };
      internal.selectedTrayIndex = idx;
      return { ok: true };
    }

    if (type === ACTION_TYPES.REMOVE_TRAY_ITEM) {
      const idx = action.index != null ? Number(action.index) : internal.selectedTrayIndex;
      if (idx < 0 || idx >= internal.tray.length) return { ok: false, reason: 'invalid_slot' };
      const [removed] = internal.tray.splice(idx, 1);
      internal.selectedTrayIndex = internal.tray.length > 0 ? Math.min(idx, internal.tray.length - 1) : -1;
      emit(EVENTS.ITEM_REMOVED, {
        ingredientId: removed.ingredientId,
        wasBurnt: removed.temp === TEMP_STATES.BURNT,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.CLEAR_TRAY) {
      const count = internal.tray.length;
      if (count === 0) return { ok: false, reason: 'tray_empty' };
      internal.tray = [];
      internal.selectedTrayIndex = -1;
      emit(EVENTS.TRAY_CLEARED, { count });
      return { ok: true };
    }

    if (type === ACTION_TYPES.TOGGLE_MODIFIER) {
      const mod = MODIFIERS[action.modifierId];
      if (!mod || !cfg.unlockedModifiers.includes(mod.id)) {
        return { ok: false, reason: 'modifier_locked' };
      }
      const item = internal.tray[internal.selectedTrayIndex];
      if (!item) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'condiments',
          reason: 'no_item_selected',
          messageEs: '¡Primero elige un producto!',
        });
        return { ok: false, reason: 'no_item_selected' };
      }
      const ing = INGREDIENTS[item.ingredientId];
      if (!ing.allowedModifiers.includes(mod.id)) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'condiments',
          reason: 'incompatible_modifier',
          messageEs: `¡${mod.spanish} no va con ${ing.singular}!`,
        });
        return { ok: false, reason: 'incompatible_modifier' };
      }
      const existingIdx = item.modifiers.indexOf(mod.id);
      let added = false;
      if (existingIdx >= 0) {
        item.modifiers.splice(existingIdx, 1);
      } else {
        item.modifiers.push(mod.id);
        added = true;
      }
      emit(EVENTS.MODIFIER_TOGGLED, {
        modifierId: mod.id,
        added,
        ingredientId: item.ingredientId,
        trayIndex: internal.selectedTrayIndex,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.SET_SIZE) {
      if (!Object.values(SIZES).includes(action.size)) return { ok: false, reason: 'invalid_size' };
      const item = internal.tray[internal.selectedTrayIndex];
      if (!item) return { ok: false, reason: 'no_item_selected' };
      item.size = action.size;
      emit(EVENTS.SIZE_CHANGED, {
        size: action.size,
        ingredientId: item.ingredientId,
        trayIndex: internal.selectedTrayIndex,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.SET_SERVING_STYLE) {
      if (action.style !== SERVING_STYLES.PARA_AQUI && action.style !== SERVING_STYLES.PARA_LLEVAR) {
        return { ok: false, reason: 'invalid_style' };
      }
      if (internal.servingStyle === action.style) return { ok: true };
      internal.servingStyle = action.style;
      emit(EVENTS.SERVING_STYLE_CHANGED, { style: action.style });
      return { ok: true };
    }

    if (type === ACTION_TYPES.PLACE_ON_PLANCHA) {
      const idx = action.trayIndex != null ? Number(action.trayIndex) : internal.selectedTrayIndex;
      const item = internal.tray[idx];
      if (!item) return { ok: false, reason: 'no_item_selected' };
      const ing = INGREDIENTS[item.ingredientId];
      if (!ing.canGrill) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'plancha',
          reason: 'cannot_grill',
          messageEs: `¡${ing.singular} en la plancha no!`,
        });
        return { ok: false, reason: 'cannot_grill' };
      }
      const slotIndex =
        action.slotIndex != null && internal.plancha[action.slotIndex] === null
          ? Number(action.slotIndex)
          : internal.plancha.findIndex((s) => s === null);
      if (slotIndex === -1) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'plancha',
          reason: 'plancha_full',
          messageEs: '¡La plancha está llena!',
        });
        return { ok: false, reason: 'plancha_full' };
      }

      internal.tray.splice(idx, 1);
      internal.selectedTrayIndex = internal.tray.length > 0 ? Math.min(idx, internal.tray.length - 1) : -1;
      const alreadyHot = item.temp === TEMP_STATES.HOT;
      internal.plancha[slotIndex] = {
        uid: item.uid,
        item,
        cookProgress: alreadyHot ? 1 : 0,
        burnProgress: 0,
        status: alreadyHot ? 'ready' : 'cooking',
      };
      emit(EVENTS.PLANCHA_PLACED, { slotIndex, ingredientId: ing.id });
      return { ok: true };
    }

    if (type === ACTION_TYPES.TAKE_FROM_PLANCHA) {
      const slotIndex = Number(action.slotIndex);
      const slot = internal.plancha[slotIndex];
      if (!slot) return { ok: false, reason: 'empty_slot' };

      // Burnt items discard cleanly in one tap for smooth burn recovery!
      if (slot.status === 'burnt' || slot.item.temp === TEMP_STATES.BURNT) {
        internal.plancha[slotIndex] = null;
        emit(EVENTS.PLANCHA_TAKEN, {
          slotIndex,
          ingredientId: slot.item.ingredientId,
          temp: TEMP_STATES.BURNT,
          discarded: true,
        });
        emit(EVENTS.ITEM_REMOVED, {
          ingredientId: slot.item.ingredientId,
          wasBurnt: true,
        });
        return { ok: true };
      }

      if (internal.tray.length >= getTrayCapacity()) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'tray',
          reason: 'tray_full',
          messageEs: '¡La bandeja está llena!',
        });
        return { ok: false, reason: 'tray_full' };
      }
      internal.plancha[slotIndex] = null;
      internal.tray.push(slot.item);
      internal.selectedTrayIndex = internal.tray.length - 1;
      emit(EVENTS.PLANCHA_TAKEN, {
        slotIndex,
        ingredientId: slot.item.ingredientId,
        temp: slot.item.temp,
        discarded: false,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.PLACE_IN_COOLER) {
      const idx = action.trayIndex != null ? Number(action.trayIndex) : internal.selectedTrayIndex;
      const item = internal.tray[idx];
      if (!item) return { ok: false, reason: 'no_item_selected' };
      const ing = INGREDIENTS[item.ingredientId];
      if (!ing.canChill) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'cooler',
          reason: 'cannot_chill',
          messageEs: `¡${ing.singular} en la nevera no!`,
        });
        return { ok: false, reason: 'cannot_chill' };
      }
      const slotIndex =
        action.slotIndex != null && internal.cooler[action.slotIndex] === null
          ? Number(action.slotIndex)
          : internal.cooler.findIndex((s) => s === null);
      if (slotIndex === -1) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'cooler',
          reason: 'cooler_full',
          messageEs: '¡La nevera está llena!',
        });
        return { ok: false, reason: 'cooler_full' };
      }

      internal.tray.splice(idx, 1);
      internal.selectedTrayIndex = internal.tray.length > 0 ? Math.min(idx, internal.tray.length - 1) : -1;
      const alreadyCold = item.temp === TEMP_STATES.COLD;
      internal.cooler[slotIndex] = {
        uid: item.uid,
        item,
        chillProgress: alreadyCold ? 1 : 0,
        status: alreadyCold ? 'ready' : 'chilling',
      };
      emit(EVENTS.COOLER_PLACED, { slotIndex, ingredientId: ing.id });
      return { ok: true };
    }

    if (type === ACTION_TYPES.TAKE_FROM_COOLER) {
      const slotIndex = Number(action.slotIndex);
      const slot = internal.cooler[slotIndex];
      if (!slot) return { ok: false, reason: 'empty_slot' };
      if (internal.tray.length >= getTrayCapacity()) {
        emit(EVENTS.STATION_REJECTED, {
          station: 'tray',
          reason: 'tray_full',
          messageEs: '¡La bandeja está llena!',
        });
        return { ok: false, reason: 'tray_full' };
      }
      internal.cooler[slotIndex] = null;
      internal.tray.push(slot.item);
      internal.selectedTrayIndex = internal.tray.length - 1;
      emit(EVENTS.COOLER_TAKEN, {
        slotIndex,
        ingredientId: slot.item.ingredientId,
        temp: slot.item.temp,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.RING_PERDON) {
      const slotIndex = Number(action.slotIndex);
      const customer = internal.customers[slotIndex];
      if (!customer) return { ok: false, reason: 'no_customer' };
      customer.clarified = true;
      customer.tipPenaltyApplied = true;
      customer.frozenMs = Math.max(customer.frozenMs, SIM_CONFIG.perdonFreezeMs);
      customer.feedback = {
        type: 'clarify',
        textEs: customer.order.clarifiedEs,
        textEn: customer.order.glossEn,
        textYue: customer.order.glossYue,
        atMs: internal.elapsedMs,
      };
      internal.stats.perdonUsed += 1;
      recordCuadernoKeys(['perdon']);
      emit(EVENTS.PERDON_RUNG, {
        slotIndex,
        customerId: customer.id,
        clarifiedEs: customer.order.clarifiedEs,
        glossEn: customer.order.glossEn,
        glossYue: customer.order.glossYue,
        clues: customer.order.clues,
      });
      return { ok: true };
    }

    if (type === ACTION_TYPES.SERVE_CUSTOMER) {
      const slotIndex = Number(action.slotIndex);
      const customer = internal.customers[slotIndex];
      if (!customer) return { ok: false, reason: 'no_customer' };

      const evalResult = evaluateTrayAgainstOrder(internal.tray, internal.servingStyle, customer.order);
      if (!evalResult.ok) {
        const fb = buildMismatchFeedback(evalResult);
        if (evalResult.penalize) {
          internal.stats.wrongOrders += 1;
          customer.patienceMs = Math.max(
            1500,
            customer.patienceMs - Math.round(customer.maxPatienceMs * SIM_CONFIG.wrongOrderPatiencePenaltyRatio)
          );
          customer.patienceRatio = customer.patienceMs / customer.maxPatienceMs;
          customer.mood = CUSTOMER_MOODS.ANNOYED;
          customer.feedback = {
            type: 'error',
            textEs: fb.es,
            textEn: fb.en,
            textYue: fb.yue,
            atMs: internal.elapsedMs,
          };
          internal.streak = 0;
          if (internal.fiestaFever) {
            internal.fiestaFever = false;
            emit(EVENTS.FIESTA_FEVER_END, {});
          }
          // Clear tray so player can recover cleanly without extra clutter
          internal.tray = [];
          internal.selectedTrayIndex = -1;
        }
        internal.lastBanner = {
          textEs: fb.es,
          textEn: fb.en,
          textYue: fb.yue,
          tone: 'error',
          atMs: internal.elapsedMs,
        };
        emit(EVENTS.ORDER_SERVED_WRONG, {
          slotIndex,
          customerId: customer.id,
          reason: evalResult.reason,
          feedbackEs: fb.es,
          feedbackEn: fb.en,
          feedbackYue: fb.yue,
        });
        return { ok: false, reason: evalResult.reason };
      }

      // PERFECT SERVE!
      internal.streak += 1;
      internal.bestStreakDay = Math.max(internal.bestStreakDay, internal.streak);
      emit(EVENTS.STREAK_UP, { streak: internal.streak });

      if (!internal.fiestaFever && internal.streak >= getFeverThreshold()) {
        internal.fiestaFever = true;
        emit(EVENTS.FIESTA_FEVER_START, {
          streak: internal.streak,
          multiplier: SIM_CONFIG.feverCoinMultiplier,
        });
      }

      const { coins, tip } = computeOrderPayout(customer.order, customer);
      const totalEarned = coins + tip;
      internal.coins += totalEarned;
      internal.dayCoinsEarned += totalEarned;
      internal.dayTipsEarned += tip;
      internal.ordersServedDay += 1;
      internal.totalOrdersServed += 1;
      internal.stats.perfectOrders += 1;

      // Clear tray & depart happy patron
      internal.tray = [];
      internal.selectedTrayIndex = -1;
      internal.customers[slotIndex] = null;

      const praise = pick(customer.vip ? VIP_PRAISE_LINES_ES : PRAISE_LINES_ES);
      internal.lastBanner = {
        textEs: `${praise.es} (+€${totalEarned})`,
        textEn: `${praise.en} (+€${totalEarned})`,
        textYue: `${praise.yue} (+€${totalEarned})`,
        tone: 'success',
        atMs: internal.elapsedMs,
      };

      emit(EVENTS.ORDER_SERVED_PERFECT, {
        slotIndex,
        customerId: customer.id,
        coins,
        tip,
        totalEarned,
        streak: internal.streak,
        fiestaFever: internal.fiestaFever,
        praiseEs: praise.es,
        praiseEn: praise.en,
        praiseYue: praise.yue,
        vip: customer.vip,
      });

      // Check Day Completion
      if (internal.ordersServedDay >= cfg.targetOrders) {
        const campaignWon = internal.day === 5 && !internal.isEndless;
        internal.phase = campaignWon ? PHASES.CAMPAIGN_WON : PHASES.DAY_COMPLETE;
        internal.customers = Array.from({ length: SIM_CONFIG.customerSlots }, () => null);
        emit(EVENTS.DAY_COMPLETED, {
          day: internal.day,
          coinsEarned: internal.dayCoinsEarned,
          ordersServed: internal.ordersServedDay,
          bestStreak: internal.bestStreakDay,
          campaignWon,
        });
      } else {
        // Queue next patron shortly if stall is below cap
        const activeCount = internal.customers.filter(Boolean).length;
        if (activeCount === 0) {
          internal.spawnTimerMs = Math.min(internal.spawnTimerMs, 700);
        }
      }
      return { ok: true };
    }

    return { ok: false, reason: 'unknown_action' };
  }

  function getState() {
    const cfg = getDayConfig(internal.day);
    return deepClone({
      phase: internal.phase,
      seed: internal.seed,
      elapsedMs: internal.elapsedMs,
      day: internal.day,
      isEndless: internal.isEndless,
      dayConfig: cfg,
      coins: internal.coins,
      dayCoinsEarned: internal.dayCoinsEarned,
      dayTipsEarned: internal.dayTipsEarned,
      reputation: internal.reputation,
      maxReputation: SIM_CONFIG.maxReputation,
      ordersServedDay: internal.ordersServedDay,
      targetOrders: cfg.targetOrders,
      totalOrdersServed: internal.totalOrdersServed,
      streak: internal.streak,
      bestStreakDay: internal.bestStreakDay,
      fiestaFever: internal.fiestaFever,
      feverMultiplier: internal.fiestaFever ? SIM_CONFIG.feverCoinMultiplier : 1,
      upgrades: internal.upgrades,
      trayCapacity: getTrayCapacity(),
      tray: internal.tray,
      selectedTrayIndex: internal.selectedTrayIndex,
      servingStyle: internal.servingStyle,
      plancha: internal.plancha,
      cooler: internal.cooler,
      customers: internal.customers,
      cuaderno: Object.values(internal.cuadernoMap),
      dayVocabKeys: internal.dayVocabKeys,
      lastBanner: internal.lastBanner,
      stats: internal.stats,
    });
  }

  function drainEvents() {
    const out = eventQueue;
    eventQueue = [];
    return out;
  }

  function getStatus() {
    if (internal.phase === PHASES.CAMPAIGN_WON) return 'won';
    if (internal.phase === PHASES.DAY_FAILED) return 'lost';
    return 'playing';
  }

  function getPhaseId() {
    if (internal.phase === PHASES.TITLE) return 'title';
    if (internal.phase === PHASES.DAY_COMPLETE) return 'shop';
    if (internal.phase === PHASES.DAY_FAILED) return 'failed';
    if (internal.phase === PHASES.CAMPAIGN_WON) return 'victory';
    return getDayConfig(internal.day).phaseId;
  }

  function getProgress() {
    if (internal.phase === PHASES.CAMPAIGN_WON) return 1;
    if (internal.phase === PHASES.TITLE) return 0;
    const cfg = getDayConfig(internal.day);
    const dayFraction = Math.min(1, internal.ordersServedDay / Math.max(1, cfg.targetOrders));
    const completedDays = Math.min(5, internal.day - 1);
    return Number(Math.min(1, (completedDays + dayFraction) / 5).toFixed(4));
  }

  function getLegalActions() {
    const actions = [];
    const pushAct = (act, label, type, extra = {}) => {
      actions.push({
        id: encodeActionId(act),
        label,
        type,
        ...extra,
      });
    };

    if (internal.phase === PHASES.TITLE) {
      pushAct({ type: ACTION_TYPES.START_GAME }, 'Abrir Puesto (Start)', 'start');
      pushAct({ type: ACTION_TYPES.WAIT }, 'Wait', 'wait', {
        idle: true,
        input: { kind: 'time', everyMs: SIM_CONFIG.gaWaitStepMs },
      });
      return actions;
    }

    if (internal.phase === PHASES.DAY_COMPLETE) {
      for (const upId of UPGRADE_IDS) {
        const up = UPGRADES[upId];
        if (!internal.upgrades[upId] && internal.coins >= up.cost) {
          pushAct({ type: ACTION_TYPES.BUY_UPGRADE, upgradeId: upId }, `Buy ${up.nameEs}`, 'upgrade');
        }
      }
      pushAct({ type: ACTION_TYPES.START_NEXT_DAY }, 'Next Day', 'next-day');
      pushAct({ type: ACTION_TYPES.WAIT }, 'Wait', 'wait', {
        idle: true,
        input: { kind: 'time', everyMs: SIM_CONFIG.gaWaitStepMs },
      });
      return actions;
    }

    if (internal.phase === PHASES.DAY_FAILED || internal.phase === PHASES.CAMPAIGN_WON) {
      if (internal.phase === PHASES.DAY_FAILED) {
        pushAct({ type: ACTION_TYPES.RETRY_DAY }, 'Retry Day', 'retry');
      } else {
        pushAct({ type: ACTION_TYPES.START_ENDLESS }, 'Endless Fiesta', 'endless');
      }
      return actions;
    }

    // PLAYING phase
    const cfg = getDayConfig(internal.day);
    const trayCap = getTrayCapacity();
    const selectedItem = internal.tray[internal.selectedTrayIndex] || null;

    if (internal.tray.length < trayCap) {
      for (const ingId of cfg.unlockedIngredients) {
        pushAct({ type: ACTION_TYPES.ADD_INGREDIENT, ingredientId: ingId }, `Add ${INGREDIENTS[ingId].singular}`, 'add');
      }
    }

    for (let i = 0; i < internal.tray.length; i++) {
      if (i !== internal.selectedTrayIndex) {
        pushAct({ type: ACTION_TYPES.SELECT_TRAY_SLOT, index: i }, `Select tray ${i + 1}`, 'select-tray');
      }
    }

    if (selectedItem) {
      const ing = INGREDIENTS[selectedItem.ingredientId];
      for (const modId of ing.allowedModifiers) {
        if (cfg.unlockedModifiers.includes(modId)) {
          pushAct({ type: ACTION_TYPES.TOGGLE_MODIFIER, modifierId: modId }, `Toggle ${MODIFIERS[modId].spanish}`, 'mod');
        }
      }
      if (cfg.allowSizes) {
        for (const sz of Object.values(SIZES)) {
          if (selectedItem.size !== sz) {
            pushAct({ type: ACTION_TYPES.SET_SIZE, size: sz }, `Size ${sz}`, 'size');
          }
        }
      }
      if (ing.canGrill && internal.plancha.some((s) => s === null)) {
        pushAct({ type: ACTION_TYPES.PLACE_ON_PLANCHA }, 'Put on Plancha', 'plancha-place');
      }
      if (ing.canChill && internal.cooler.some((s) => s === null)) {
        pushAct({ type: ACTION_TYPES.PLACE_IN_COOLER }, 'Put in Cooler', 'cooler-place');
      }
      pushAct({ type: ACTION_TYPES.CLEAR_TRAY }, 'Clear Tray', 'clear-tray');
    }

    for (let i = 0; i < internal.plancha.length; i++) {
      const slot = internal.plancha[i];
      if (slot && (slot.status === 'burnt' || internal.tray.length < trayCap)) {
        pushAct({ type: ACTION_TYPES.TAKE_FROM_PLANCHA, slotIndex: i }, `Take Plancha ${i + 1}`, 'plancha-take');
      }
    }

    for (let i = 0; i < internal.cooler.length; i++) {
      if (internal.cooler[i] && internal.tray.length < trayCap) {
        pushAct({ type: ACTION_TYPES.TAKE_FROM_COOLER, slotIndex: i }, `Take Cooler ${i + 1}`, 'cooler-take');
      }
    }

    if (cfg.allowServingStyle) {
      const otherStyle =
        internal.servingStyle === SERVING_STYLES.PARA_AQUI
          ? SERVING_STYLES.PARA_LLEVAR
          : SERVING_STYLES.PARA_AQUI;
      pushAct({ type: ACTION_TYPES.SET_SERVING_STYLE, style: otherStyle }, `Switch to ${otherStyle}`, 'style');
    }

    for (let i = 0; i < internal.customers.length; i++) {
      const c = internal.customers[i];
      if (!c) continue;
      if (internal.tray.length > 0) {
        pushAct({ type: ACTION_TYPES.SERVE_CUSTOMER, slotIndex: i }, `Serve ${c.name}`, 'serve');
      }
      if (!c.clarified) {
        pushAct({ type: ACTION_TYPES.RING_PERDON, slotIndex: i }, `¿Perdón? (${c.name})`, 'perdon');
      }
    }

    // Exactly one idle action
    pushAct({ type: ACTION_TYPES.WAIT }, 'Wait', 'wait', {
      idle: true,
      input: { kind: 'time', everyMs: SIM_CONFIG.gaWaitStepMs },
    });

    return actions;
  }

  function getActionTags(actionOrId) {
    const action = decodeActionId(actionOrId);
    if (internal.phase !== PHASES.PLAYING) return [];

    if (action.type === ACTION_TYPES.SERVE_CUSTOMER) {
      const customer = internal.customers[Number(action.slotIndex)];
      if (!customer) return [];
      const res = evaluateTrayAgainstOrder(internal.tray, internal.servingStyle, customer.order);
      if (res.ok) {
        return res.rulesFollowed.map((r) => `${r}:follow`);
      }
      const tags = [];
      if (res.attributeSwapK2) tags.push(`${KNOWLEDGE_RULE_IDS.GENDER_NUMBER}:violate`);
      if (res.ruleId && !tags.includes(`${res.ruleId}:violate`)) tags.push(`${res.ruleId}:violate`);
      return tags;
    }

    if (action.type === ACTION_TYPES.PLACE_ON_PLANCHA) {
      const item = internal.tray[internal.selectedTrayIndex];
      if (!item) return [];
      const wantedHot = internal.customers.some(
        (c) => c && c.order.items.some((s) => s.ingredientId === item.ingredientId && s.temp === TEMP_STATES.HOT)
      );
      return wantedHot ? [`${KNOWLEDGE_RULE_IDS.THERMAL_STATES}:follow`] : [];
    }

    if (action.type === ACTION_TYPES.PLACE_IN_COOLER) {
      const item = internal.tray[internal.selectedTrayIndex];
      if (!item) return [];
      const wantedCold = internal.customers.some(
        (c) => c && c.order.items.some((s) => s.ingredientId === item.ingredientId && s.temp === TEMP_STATES.COLD)
      );
      return wantedCold ? [`${KNOWLEDGE_RULE_IDS.THERMAL_STATES}:follow`] : [];
    }

    if (action.type === ACTION_TYPES.TOGGLE_MODIFIER) {
      const item = internal.tray[internal.selectedTrayIndex];
      if (!item) return [];
      const modId = action.modifierId;
      const alreadyHas = item.modifiers.includes(modId);
      const wantsMod = internal.customers.some(
        (c) => c && c.order.items.some((s) => s.ingredientId === item.ingredientId && s.modifiers.includes(modId))
      );
      const forbidsMod = internal.customers.some(
        (c) => c && c.order.items.some((s) => s.ingredientId === item.ingredientId && s.forbiddenModifiers.includes(modId))
      );
      if (!alreadyHas && forbidsMod && !wantsMod) return [`${KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN}:violate`];
      if (!alreadyHas && wantsMod) return [`${KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN}:follow`];
      if (alreadyHas && forbidsMod) return [`${KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN}:follow`];
    }

    return [];
  }

  function snapshot() {
    return deepClone({
      version: 1,
      internal,
    });
  }

  function restore(snap) {
    if (!snap || !snap.internal) throw new Error('Invalid Mercado del Sol snapshot');
    internal = deepClone(snap.internal);
    eventQueue = [];
    return getState();
  }

  function hydrateFromBarrio({ day = 1, coins = 0, upgrades = null, cuadernoKeys = [] } = {}) {
    if (upgrades && typeof upgrades === 'object') {
      for (const id of UPGRADE_IDS) {
        internal.upgrades[id] = Boolean(upgrades[id]);
      }
    }
    if (Array.isArray(cuadernoKeys) && cuadernoKeys.length > 0) {
      recordCuadernoKeys(cuadernoKeys);
    }
    internal.coins = Math.max(0, Math.round(Number(coins) || 0));
    startDay(Math.max(1, Math.trunc(Number(day) || 1)), {
      keepCoins: true,
      isEndless: day > 5,
    });
    return getState();
  }

  // Initialize immediately
  reset(initialSeed, { autoStart });

  return {
    reset,
    tick,
    dispatch,
    hydrateFromBarrio,
    getState,
    drainEvents,
    getLegalActions,
    getActionTags,
    getStatus,
    getProgress,
    getPhaseId,
    snapshot,
    restore,
  };
}
