/**
 * Barrio del Sol · Mercado del Sol — Unified Frontend Entry Point (Blocks 1 & 2)
 * Wires walkable 16-bit Barrio plaza, walk-in Tu Apartamento + Room Decor Mode,
 * Sims-style Life State & Create-a-Sim, Mercado del Sol Tapas Stall simulation,
 * trilingual UI (EN/粵語/ES), Web Audio SFX/music, Spanish TTS voice, pixel VFX, and window.__GA__.
 */

import {
  PHASES,
  ACTION_TYPES,
  EVENTS,
  INGREDIENTS,
  INGREDIENT_IDS,
  SERVING_STYLES,
  SIM_CONFIG,
  TEMP_STATES,
} from './engine/contract.js';
import {
  DEFAULT_LANGUAGE,
  normalizeLang,
  t,
  getDayMeta,
  getIngredientLabel,
  getFeedbackText,
  getOrderGloss,
} from './data/i18n.js';
import {
  bt,
  getTimeOfDayLabel,
  getBarrioObjectCopy,
  getApartmentObjectCopy,
  getDailyMailCopy,
  getFurnitureLabel,
  getWallStyleLabel,
} from './data/barrio-i18n.js';
import { createSimulation } from './engine/simulation.js';
import { mountGABridge } from './engine/ga-bridge.js';
import { createCanvasRenderer } from './render/canvas-renderer.js';
import { createVfxSystem } from './render/vfx.js';
import { createOverlays } from './ui/overlays.js';
import {
  TILE_SIZE,
  MAP_WIDTH,
  MAP_HEIGHT,
  isWalkable,
  resolveCircleCollision,
  getNearestInteractable,
  findObjectAtPixel,
  clampWalkTarget,
  getObjectById,
} from './world/barrio-map.js';
import {
  APT_WIDTH,
  APT_HEIGHT,
  isApartmentWalkable,
  resolveApartmentCollision,
  getNearestApartmentInteractable,
  findApartmentObjectAtPixel,
  clampApartmentWalkTarget,
  getApartmentObjectById,
  isValidDecorTile,
  findPlacedFurnitureAtTile,
  getFurnitureCatalogItem,
} from './world/apartment-map.js';
import { createLifeState } from './world/life-state.js';
import { getAvatarPreviewDataUrl } from './world/barrio-sprites.js';
import { createBarrioRenderer } from './world/barrio-renderer.js';
import { createApartmentRenderer } from './world/apartment-renderer.js';
import { createBarrioOverlays } from './ui/barrio-overlays.js';
import {
  unlock as unlockAudio,
  setMuted,
  isMuted,
  setMusicEnabled,
  isMusicEnabled,
  setPaused as setAudioPaused,
  setMusicIntensity,
  duckForSpeech,
  playEvent as playAudioEvent,
  syncFromState as syncAudioFromState,
  playSelect,
  playServeError,
  playUpgrade,
  playFootstep,
  playInteract,
  playBenchRest,
  playSnackBite,
  playStallTransition,
  playDoorTransition,
  playSleepLullaby,
  playDecorPlace,
  playDecorPickup,
  playVoiceBlip,
} from './audio/sound-engine.js';
import {
  speakSpanish,
  speakCustomerLine,
  stopSpeaking,
  setVoiceEnabled,
  isVoiceEnabled,
  setSpeechDuckCallback,
  setVoiceBlipCallback,
} from './audio/speech-voice.js';

setSpeechDuckCallback(duckForSpeech);
setVoiceBlipCallback(playVoiceBlip);

const LANG_STORAGE_KEY = 'mercado-del-sol-lang';
const TIME_ICONS = { morning: '☀', afternoon: '🌤', evening: '🌇', night: '🌙' };

function loadSavedLang() {
  try {
    const saved = window.localStorage?.getItem(LANG_STORAGE_KEY);
    if (saved) return normalizeLang(saved);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_LANGUAGE;
}

function saveLang(lang) {
  try {
    window.localStorage?.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

// DOM References
const gameRoot = document.getElementById('game-root');
const canvas = document.getElementById('plaza-canvas');
const fadeVeil = document.getElementById('fade-veil');
const decorDrawerRoot = document.getElementById('decor-drawer');
const hudBar = document.getElementById('hud-bar');
const hudLeftStall = document.getElementById('hud-left-stall');
const hudLeftBarrio = document.getElementById('hud-left-barrio');

const btnBackBarrio = document.getElementById('btn-back-barrio');
const hudLblBackBarrio = document.getElementById('hud-lbl-back-barrio');
const btnExitApartment = document.getElementById('btn-exit-apartment');
const hudLblExitApt = document.getElementById('hud-lbl-exit-apt');
const btnToggleDecor = document.getElementById('btn-toggle-decor');
const hudLblDecor = document.getElementById('hud-lbl-decor');

const hudDayLabel = document.getElementById('hud-day-label');
const hudDaySub = document.getElementById('hud-day-sub');
const hudOrdersPill = document.getElementById('hud-orders-pill');
const hudOrdersVal = document.getElementById('hud-orders-value');
const hudCoinsPill = document.getElementById('hud-coins-pill');
const hudCoinsVal = document.getElementById('hud-coins-value');
const hudRepPill = document.getElementById('hud-rep-pill');
const hudRepStars = document.getElementById('hud-rep-stars');
const hudStreakPill = document.getElementById('hud-streak-pill');
const hudStreakVal = document.getElementById('hud-streak-value');

const btnBarrioAvatar = document.getElementById('btn-barrio-avatar');
const hudAvatarImg = document.getElementById('hud-avatar-img');
const hudAvatarName = document.getElementById('hud-avatar-name');
const hudTimeIcon = document.getElementById('hud-time-icon');
const hudTimeVal = document.getElementById('hud-time-value');
const needEnergyChip = document.getElementById('need-energy-chip');
const needEnergyFill = document.getElementById('need-energy-fill');
const needEnergyNum = document.getElementById('need-energy-num');
const needHungerChip = document.getElementById('need-hunger-chip');
const needHungerFill = document.getElementById('need-hunger-fill');
const needHungerNum = document.getElementById('need-hunger-num');
const needMoodChip = document.getElementById('need-mood-chip');
const needMoodFill = document.getElementById('need-mood-fill');
const needMoodNum = document.getElementById('need-mood-num');
const hudBarrioCoinsVal = document.getElementById('hud-barrio-coins-value');

const hudLangSwitcher = document.getElementById('hud-lang-switcher');
const footerStatus = document.getElementById('footer-status');
const footerKeysStall = document.getElementById('footer-keys-stall');
const footerKeysBarrio = document.getElementById('footer-keys-barrio');
const overlayRoot = document.getElementById('overlay-root');
const toastLayer = document.getElementById('toast-layer');

const hudLblCuaderno = document.getElementById('hud-lbl-cuaderno');
const hudLblVoice = document.getElementById('hud-lbl-voice');
const hudLblMusic = document.getElementById('hud-lbl-music');
const fkIng = document.getElementById('fk-ing');
const fkPlancha = document.getElementById('fk-plancha');
const fkCooler = document.getElementById('fk-cooler');
const fkServe = document.getElementById('fk-serve');
const fkBell = document.getElementById('fk-bell');
const fkHelp = document.getElementById('fk-help');
const fkbMove = document.getElementById('fkb-move');
const fkbInteract = document.getElementById('fkb-interact');
const fkbNotebook = document.getElementById('fkb-notebook');
const fkbHelp = document.getElementById('fkb-help');

const btnCuaderno = document.getElementById('btn-cuaderno');
const btnVoice = document.getElementById('btn-voice');
const btnMusic = document.getElementById('btn-music');
const btnMute = document.getElementById('btn-mute');
const btnHelp = document.getElementById('btn-help');

// Core Subsystems (omit seed so createSimulation parses ?seed=<int> from URL when present)
const sim = createSimulation({ autoStart: false });
const life = createLifeState({ autoLoad: true });
const stallRenderer = createCanvasRenderer(canvas);
const barrioRenderer = createBarrioRenderer(canvas);
const apartmentRenderer = createApartmentRenderer(canvas);
const vfx = createVfxSystem();

let currentLang = loadSavedLang();
vfx.setLanguage?.(currentLang);
document.documentElement.lang = currentLang === 'yue' ? 'zh-HK' : currentLang;

let appMode = 'title'; // 'title' | 'barrio' | 'apartment' | 'stall'
let currentState = sim.getState();
let lastFrameTime = performance.now();
let simAccumulatorMs = 0;
let lastCoins = currentState.coins;
let activeToastSpec = null;
let shiftEnteredFromBarrio = false;
let shiftOutcomeApplied = false;
let shiftStartCoins = 0;
let veilTimer = null;

// Walking & Decor states
const keysHeld = new Set();
const barrioUi = {
  nowMs: lastFrameTime,
  lang: currentLang,
  walkFrame: 0,
  walkAnimMs: 0,
  walkTarget: null,
  nearestObject: null,
  hoverObject: null,
  showQuickHint: false,
};

const aptUi = {
  nowMs: lastFrameTime,
  lang: currentLang,
  walkFrame: 0,
  walkAnimMs: 0,
  walkTarget: null,
  nearestObject: null,
  hoverObject: null,
  showQuickHint: false,
  decorMode: false,
  selectedDecorItemId: null,
  hoverTile: null,
};

const uiState = {
  hoverHit: null,
  dragState: null,
  nowMs: lastFrameTime,
  lang: currentLang,
};

/* ==================== GRID BFS PATHFINDERS (PLAZA & APARTMENT) ==================== */

function computeGridPath(startX, startY, goalX, goalY, gridW, gridH, checkWalkable) {
  const sTx = Math.max(0, Math.min(gridW - 1, Math.floor(startX / TILE_SIZE)));
  const sTy = Math.max(0, Math.min(gridH - 1, Math.floor(startY / TILE_SIZE)));
  let gTx = Math.max(0, Math.min(gridW - 1, Math.floor(goalX / TILE_SIZE)));
  let gTy = Math.max(0, Math.min(gridH - 1, Math.floor(goalY / TILE_SIZE)));

  if (!checkWalkable(gTx, gTy)) {
    let best = null;
    for (let r = 1; r <= 3 && !best; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = gTx + dx;
          const ny = gTy + dy;
          if (nx >= 0 && ny >= 0 && nx < gridW && ny < gridH && checkWalkable(nx, ny)) {
            const d = dx * dx + dy * dy;
            if (!best || d < best.d) best = { nx, ny, d };
          }
        }
      }
    }
    if (best) {
      gTx = best.nx;
      gTy = best.ny;
    }
  }

  if (sTx === gTx && sTy === gTy) {
    return [{ x: goalX, y: goalY }];
  }

  const total = gridW * gridH;
  const parent = new Int32Array(total).fill(-1);
  const visited = new Uint8Array(total);
  const startIdx = sTy * gridW + sTx;
  const goalIdx = gTy * gridW + gTx;

  const queue = [startIdx];
  visited[startIdx] = 1;
  let head = 0;
  let found = false;

  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === goalIdx) {
      found = true;
      break;
    }
    const cx = cur % gridW;
    const cy = Math.floor(cur / gridW);
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= gridW || ny >= gridH) continue;
      const nIdx = ny * gridW + nx;
      if (visited[nIdx]) continue;
      if (!checkWalkable(nx, ny)) continue;
      visited[nIdx] = 1;
      parent[nIdx] = cur;
      queue.push(nIdx);
    }
  }

  if (!found) {
    return [{ x: goalX, y: goalY }];
  }

  const tiles = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    const tx = cur % gridW;
    const ty = Math.floor(cur / gridW);
    tiles.push({ x: (tx + 0.5) * TILE_SIZE, y: (ty + 0.5) * TILE_SIZE });
    cur = parent[cur];
  }
  tiles.reverse();
  if (tiles.length > 0 && checkWalkable(Math.floor(goalX / TILE_SIZE), Math.floor(goalY / TILE_SIZE))) {
    tiles[tiles.length - 1] = { x: goalX, y: goalY };
  }
  return tiles;
}

/* ==================== UI / HUD / TRANSITION HELPERS ==================== */

function flashTransitionVeil(kind = 'door', durationMs = 260) {
  if (!fadeVeil) return;
  if (veilTimer) clearTimeout(veilTimer);
  fadeVeil.className = kind === 'sunrise' ? 'fade-veil sunrise' : 'fade-veil active';
  veilTimer = setTimeout(() => {
    fadeVeil.className = 'fade-veil';
    veilTimer = null;
  }, durationMs);
}

function getAudioStateSnapshot() {
  return {
    voice: isVoiceEnabled(),
    music: isMusicEnabled(),
    muted: isMuted(),
  };
}

function setFooterMessage(msg) {
  if (footerStatus && msg) {
    footerStatus.textContent = msg;
  }
}

function getBarrioFooterHint(lang) {
  const narrow = typeof window !== 'undefined' && window.innerWidth <= 640;
  return narrow ? bt(lang, 'barrio.footerCompact') : bt(lang, 'footer.barrioControls');
}

function getApartmentFooterHint(lang) {
  const narrow = typeof window !== 'undefined' && window.innerWidth <= 640;
  const raw = narrow ? bt(lang, 'apt.footerCompact') : bt(lang, 'apt.footerDesktop');
  return raw.replace(/🪑/g, '🎨');
}

function showLocalizedToast(builderFn, tone = 'info', durationMs = 3400) {
  activeToastSpec = {
    builderFn,
    tone,
    expiresAt: performance.now() + durationMs,
  };
  const { title, subtitle } = builderFn(currentLang);
  overlays.showToast(title, subtitle, tone, durationMs);
}

function refreshActiveToast() {
  if (!activeToastSpec) return;
  const remaining = activeToastSpec.expiresAt - performance.now();
  if (remaining <= 150) {
    activeToastSpec = null;
    return;
  }
  const { title, subtitle } = activeToastSpec.builderFn(currentLang);
  overlays.showToast(title, subtitle, activeToastSpec.tone, Math.round(remaining));
}

function getCombinedOverlayState() {
  const ls = life.getState();
  const base = currentState;
  const keyMap = new Map();
  for (const e of base.cuaderno || []) {
    keyMap.set(e.key || e.id, e);
  }
  for (const k of ls.cuaderno || []) {
    if (!keyMap.has(k)) keyMap.set(k, { key: k });
  }
  return {
    ...base,
    cuaderno: Array.from(keyMap.values()),
  };
}

function isAnyModalOpen() {
  return overlays.isModalOpen() || barrioOverlays.isOpen();
}

function syncDecorDrawer() {
  const open = appMode === 'apartment' && aptUi.decorMode && !isAnyModalOpen();
  gameRoot?.classList.toggle('decor-drawer-open', open);
  btnToggleDecor?.classList.toggle('active', aptUi.decorMode);
  if (hudLblDecor) {
    const narrow = typeof window !== 'undefined' && window.innerWidth <= 640;
    hudLblDecor.textContent = aptUi.decorMode
      ? (narrow ? '✓' : bt(currentLang, 'decor.doneBtn'))
      : (narrow ? '🎨' : bt(currentLang, 'decor.btn').replace(/^🪑\s*/, '🎨 '));
  }
  barrioOverlays.renderDecorDrawer({
    open,
    lifeState: life.getState(),
    unplacedCounts: life.getUnplacedOwnedCounts(),
    selectedItemId: aptUi.selectedDecorItemId,
    lang: currentLang,
  });
}

function renderActiveOverlays() {
  const inWorld = appMode === 'barrio' || appMode === 'apartment';
  if (inWorld && barrioOverlays.isOpen() && !overlays.isModalOpen()) {
    barrioOverlays.render(life.getState(), currentLang);
    syncDecorDrawer();
    return;
  }
  if (inWorld && !overlays.isModalOpen()) {
    overlayRoot.className = 'overlay-root';
    overlayRoot.innerHTML = '';
    overlays.invalidate();
    syncDecorDrawer();
    return;
  }
  const ls = life.getState();
  overlays.render(getCombinedOverlayState(), getAudioStateSnapshot(), currentLang, {
    inBarrio: inWorld,
    savedMeta: {
      hasSave: Boolean(ls.avatarCreated),
      name: ls.avatar?.name || 'Sol',
    },
  });
  syncDecorDrawer();
}

function syncModeChrome() {
  const inWorld = appMode === 'barrio' || appMode === 'apartment';
  const isApt = appMode === 'apartment';
  const isTitle = appMode === 'title';

  hudLeftStall.classList.toggle('hidden', inWorld);
  hudLeftBarrio.classList.toggle('hidden', !inWorld);
  hudBar.classList.toggle('barrio-mode', inWorld);
  hudBar.classList.toggle('apt-mode', isApt);
  gameRoot?.classList.toggle('barrio-active', inWorld);

  btnBackBarrio?.classList.toggle('hidden', isTitle || inWorld);
  btnExitApartment?.classList.toggle('hidden', !isApt);
  btnToggleDecor?.classList.toggle('hidden', !isApt);

  footerKeysStall.classList.toggle('hidden', inWorld);
  footerKeysBarrio.classList.toggle('hidden', !inWorld);

  if (inWorld) {
    hudBar.classList.remove('fever-mode');
  }
  syncDecorDrawer();
}

function updateBarrioHud() {
  const ls = life.getState();
  if (hudAvatarName) hudAvatarName.textContent = ls.avatar?.name || 'Sol';
  if (hudAvatarImg) {
    const url = getAvatarPreviewDataUrl(ls.avatar, 2, { facing: 'down', walkFrame: 0 });
    if (url && hudAvatarImg.src !== url) hudAvatarImg.src = url;
  }
  if (hudTimeIcon) hudTimeIcon.textContent = TIME_ICONS[ls.timeOfDay] || '☀';
  if (hudTimeVal) {
    hudTimeVal.textContent = `${bt(currentLang, 'hud.worldDay', { day: ls.worldDay })} · ${getTimeOfDayLabel(currentLang, ls.timeOfDay)}`;
  }

  const en = Math.round(ls.needs?.energy ?? 90);
  const hu = Math.round(ls.needs?.hunger ?? 85);
  const mo = Math.round(ls.needs?.mood ?? 85);

  if (needEnergyFill) needEnergyFill.style.width = `${en}%`;
  if (needEnergyNum) needEnergyNum.textContent = String(en);
  if (needEnergyChip) needEnergyChip.title = `${bt(currentLang, 'hud.energy')}: ${en}/100`;

  if (needHungerFill) needHungerFill.style.width = `${hu}%`;
  if (needHungerNum) needHungerNum.textContent = String(hu);
  if (needHungerChip) needHungerChip.title = `${bt(currentLang, 'hud.hunger')}: ${hu}/100`;

  if (needMoodFill) needMoodFill.style.width = `${mo}%`;
  if (needMoodNum) needMoodNum.textContent = String(mo);
  if (needMoodChip) needMoodChip.title = `${bt(currentLang, 'hud.mood')}: ${mo}/100`;

  if (hudBarrioCoinsVal) hudBarrioCoinsVal.textContent = `€${ls.coins}`;
}

function syncLangUi() {
  document.documentElement.lang = currentLang === 'yue' ? 'zh-HK' : currentLang;
  uiState.lang = currentLang;
  barrioUi.lang = currentLang;
  aptUi.lang = currentLang;
  vfx.setLanguage?.(currentLang);

  if (hudLangSwitcher) {
    hudLangSwitcher.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  if (hudLblBackBarrio) hudLblBackBarrio.textContent = bt(currentLang, 'hud.backToBarrio');
  if (btnBackBarrio) btnBackBarrio.title = bt(currentLang, 'hud.returnToBarrio');
  if (hudLblExitApt) hudLblExitApt.textContent = bt(currentLang, 'apt.backToPlaza');
  if (btnExitApartment) btnExitApartment.title = bt(currentLang, 'apt.backToPlaza');
  if (btnToggleDecor) btnToggleDecor.title = bt(currentLang, 'decor.btn');
  if (btnBarrioAvatar) btnBarrioAvatar.title = bt(currentLang, 'hud.customize');
  if (hudLblCuaderno) hudLblCuaderno.textContent = t(currentLang, 'hud.cuaderno');
  if (hudLblVoice) hudLblVoice.textContent = t(currentLang, 'hud.voice');
  if (hudLblMusic) hudLblMusic.textContent = t(currentLang, 'hud.music');
  if (hudOrdersPill) hudOrdersPill.title = t(currentLang, 'hud.ordersTitle');
  if (hudCoinsPill) hudCoinsPill.title = t(currentLang, 'hud.coinsTitle');
  if (hudRepPill) hudRepPill.title = t(currentLang, 'hud.repTitle');
  if (btnCuaderno) btnCuaderno.title = `${t(currentLang, 'hud.cuaderno')} (C)`;
  if (btnVoice) btnVoice.title = `${t(currentLang, 'title.voiceLabel')} (V)`;
  if (btnMusic) btnMusic.title = `${t(currentLang, 'title.musicLabel')} (M)`;
  if (btnMute) btnMute.title = t(currentLang, 'hud.mute');
  if (btnHelp) btnHelp.title = `${t(currentLang, 'hud.help')} (Esc / ?)`;

  if (fkIng) fkIng.textContent = t(currentLang, 'footer.keyIngredients');
  if (fkPlancha) fkPlancha.textContent = t(currentLang, 'footer.keyPlancha');
  if (fkCooler) fkCooler.textContent = t(currentLang, 'footer.keyCooler');
  if (fkServe) fkServe.textContent = t(currentLang, 'footer.keyServe');
  if (fkBell) fkBell.textContent = t(currentLang, 'footer.keyBell');
  if (fkHelp) fkHelp.textContent = t(currentLang, 'footer.keyHelp');

  if (fkbMove) fkbMove.textContent = bt(currentLang, 'footer.keyMove');
  if (fkbInteract) fkbInteract.textContent = bt(currentLang, 'footer.keyInteract');
  if (fkbNotebook) fkbNotebook.textContent = t(currentLang, 'hud.cuaderno');
  if (fkbHelp) fkbHelp.textContent = t(currentLang, 'footer.keyHelp');

  syncDecorDrawer();
}

function setLanguage(newLang) {
  const norm = normalizeLang(newLang);
  if (norm === currentLang) return;
  currentLang = norm;
  saveLang(currentLang);
  syncLangUi();
  updateHud(currentState);
  updateBarrioHud();
  refreshActiveToast();
  if (appMode === 'barrio') setFooterMessage(getBarrioFooterHint(currentLang));
  else if (appMode === 'apartment') setFooterMessage(getApartmentFooterHint(currentLang));
  else setFooterMessage(t(currentLang, 'footer.status'));
  overlays.invalidate();
  barrioOverlays.invalidate();
  renderActiveOverlays();
}

function syncHudAudioButtons() {
  const voiceOn = isVoiceEnabled();
  const musicOn = isMusicEnabled();
  const muted = isMuted();

  btnVoice.classList.toggle('active', voiceOn && !muted);
  btnVoice.setAttribute('aria-pressed', String(voiceOn));

  btnMusic.classList.toggle('active', musicOn && !muted);
  btnMusic.setAttribute('aria-pressed', String(musicOn));

  btnMute.setAttribute('aria-pressed', String(muted));
  btnMute.textContent = muted ? '🔇' : '🔊';
  btnMute.classList.toggle('active', muted);
}

function updateHud(state) {
  if (!state) return;

  const dayMeta = getDayMeta(currentLang, state.day);
  hudDayLabel.textContent = state.isEndless
    ? t(currentLang, 'hud.endlessDay', { day: state.day })
    : t(currentLang, 'hud.day', { day: state.day });
  hudDaySub.textContent = dayMeta.title.replace(/^[^:：]+[:：]\s*/, '');
  hudOrdersVal.textContent = `${state.ordersServedDay} / ${state.targetOrders}`;
  hudCoinsVal.textContent = `€${state.coins}`;

  if (state.coins !== lastCoins) {
    lastCoins = state.coins;
    hudCoinsPill.classList.remove('pop');
    void hudCoinsPill.offsetWidth;
    hudCoinsPill.classList.add('pop');
  }

  const maxRep = state.maxReputation || 3;
  const rep = Math.max(0, Math.min(maxRep, state.reputation ?? maxRep));
  let starsHtml = '';
  for (let i = 0; i < maxRep; i++) {
    starsHtml += i < rep ? '<span>★</span>' : '<span class="lost">★</span>';
  }
  hudRepStars.innerHTML = starsHtml;

  if (appMode === 'stall' && state.fiestaFever) {
    hudStreakPill.classList.remove('hidden');
    hudStreakVal.textContent = t(currentLang, 'hud.fiestaFever', { streak: state.streak });
    hudBar.classList.add('fever-mode');
  } else if (appMode === 'stall' && state.streak >= 2) {
    hudStreakPill.classList.remove('hidden');
    hudStreakVal.textContent = t(currentLang, 'hud.streak', { streak: state.streak });
    hudBar.classList.remove('fever-mode');
  } else {
    hudStreakPill.classList.add('hidden');
    hudBar.classList.remove('fever-mode');
  }

  if (appMode !== 'stall' || state.phase !== PHASES.PLAYING) {
    setMusicIntensity(0);
  } else if (state.fiestaFever) {
    setMusicIntensity(2);
  } else {
    setMusicIntensity(1);
  }

  syncHudAudioButtons();
}

/* ==================== MODE TRANSITIONS (PLAZA ↔ APARTMENT ↔ STALL) ==================== */

function enterBarrioMode({ openCas = false, restoreSavedLocation = false } = {}) {
  const lsCheck = life.getState();
  if (restoreSavedLocation && !openCas && lsCheck.location === 'apartment') {
    enterApartmentMode({ silent: true });
    return;
  }

  appMode = 'barrio';
  keysHeld.clear();
  barrioUi.walkTarget = null;
  barrioUi.hoverObject = null;
  aptUi.decorMode = false;
  aptUi.selectedDecorItemId = null;
  uiState.dragState = null;
  overlays.closeModal();
  barrioOverlays.close();
  stopSpeaking();
  vfx.clear();

  const lsBefore = life.getState();
  if (!openCas && !lsBefore.avatarCreated) {
    life.setAvatar(lsBefore.avatar);
  }

  syncModeChrome();
  barrioRenderer.resize();
  barrioRenderer.resetCamera();
  updateBarrioHud();
  setMusicIntensity(0);
  setFooterMessage(getBarrioFooterHint(currentLang));

  const ls = life.getState();
  if (openCas) {
    barrioOverlays.openCreateASim(ls.avatar, { isEdit: Boolean(ls.avatarCreated) });
  }
  renderActiveOverlays();
}

function enterApartmentMode({ silent = false } = {}) {
  life.enterApartment();
  appMode = 'apartment';
  keysHeld.clear();
  barrioUi.walkTarget = null;
  aptUi.walkTarget = null;
  aptUi.hoverObject = null;
  aptUi.decorMode = false;
  aptUi.selectedDecorItemId = null;
  aptUi.hoverTile = null;
  overlays.closeModal();
  barrioOverlays.close();
  stopSpeaking();
  vfx.clear();

  if (!silent) {
    flashTransitionVeil('door', 240);
    playDoorTransition(true);
    showLocalizedToast((lang) => ({ title: bt(lang, 'apt.entering'), subtitle: '' }), 'info', 2600);
  }

  syncModeChrome();
  apartmentRenderer.resize();
  updateBarrioHud();
  setMusicIntensity(0);
  setFooterMessage(getApartmentFooterHint(currentLang));
  renderActiveOverlays();
}

function exitApartmentMode() {
  unlockAudio();
  aptUi.decorMode = false;
  aptUi.selectedDecorItemId = null;
  life.exitApartment();
  flashTransitionVeil('door', 240);
  playDoorTransition(false);
  enterBarrioMode({ openCas: false, restoreSavedLocation: false });
  showLocalizedToast((lang) => ({ title: bt(lang, 'apt.exiting'), subtitle: '' }), 'info', 2200);
}

function setDecorMode(enabled) {
  if (appMode !== 'apartment') return;
  aptUi.decorMode = Boolean(enabled);
  aptUi.walkTarget = null;
  if (!aptUi.decorMode) {
    aptUi.selectedDecorItemId = null;
  } else {
    // Auto-select first unplaced item if available so player can place in 1 tap!
    const counts = life.getUnplacedOwnedCounts();
    const firstAvail = Object.keys(counts).find((id) => counts[id] > 0) || null;
    aptUi.selectedDecorItemId = firstAvail;
  }
  barrioOverlays.invalidate();
  syncDecorDrawer();
}

function launchStallShiftFromBarrio() {
  const check = life.canStartShift();
  if (!check.ok) {
    playServeError();
    showLocalizedToast(
      (lang) => ({ title: bt(lang, 'action.lowEnergy'), subtitle: '' }),
      'warn',
      3000
    );
    return;
  }

  const ls = life.getState();
  shiftEnteredFromBarrio = true;
  shiftOutcomeApplied = false;
  shiftStartCoins = ls.coins;

  playStallTransition(true);
  keysHeld.clear();
  barrioUi.walkTarget = null;
  aptUi.decorMode = false;
  barrioOverlays.close();
  overlays.closeModal();

  appMode = 'stall';
  syncModeChrome();
  stallRenderer.resize();

  if (typeof sim.hydrateFromBarrio === 'function') {
    sim.hydrateFromBarrio({
      day: ls.stallDay || 1,
      coins: ls.coins,
      upgrades: ls.upgrades,
      cuadernoKeys: ls.cuaderno,
    });
  } else {
    sim.reset(1, { autoStart: true });
  }

  currentState = sim.getState();
  drainAndProcessEvents(currentState);
  updateHud(currentState);
  setFooterMessage(t(currentLang, 'footer.status'));
  renderActiveOverlays();
}

function returnToBarrioFromStall() {
  unlockAudio();
  const st = sim.getState();
  const passed = st.phase === PHASES.DAY_COMPLETE || st.phase === PHASES.CAMPAIGN_WON;
  const failed = st.phase === PHASES.DAY_FAILED;
  const hadProgress = st.ordersServedDay > 0 || passed || failed;

  if (!shiftOutcomeApplied && (shiftEnteredFromBarrio || hadProgress)) {
    shiftOutcomeApplied = true;
    const nextDay = passed ? Math.min(6, st.day + 1) : st.day;
    const cuadernoKeys = (st.cuaderno || []).map((e) => e.key || e.id).filter(Boolean);
    life.applyShiftOutcome({
      coinsDelta: st.coins - shiftStartCoins,
      finalCoins: st.coins,
      nextStallDay: nextDay,
      upgrades: st.upgrades,
      cuadernoKeys,
      ordersServed: st.ordersServedDay,
      passed,
    });
  }

  shiftEnteredFromBarrio = false;
  playStallTransition(false);
  enterBarrioMode({ openCas: false, restoreSavedLocation: false });
  showLocalizedToast(
    (lang) => ({ title: bt(lang, 'action.shiftBack'), subtitle: '' }),
    'good',
    2600
  );
}

function openBarrioObjectInspector(objectId) {
  const obj = getObjectById(objectId);
  if (!obj) return;
  playInteract();
  let newlyStamped = false;
  if (obj.vocabKey) {
    const stamped = life.stampVocab([obj.vocabKey]);
    newlyStamped = stamped.length > 0;
    life.save();
  }
  const copy = getBarrioObjectCopy(currentLang, obj.id);
  if (copy?.spanishLine && !isMuted()) {
    speakSpanish(copy.spanishLine, { rate: 0.94, interrupt: true });
  }
  barrioOverlays.openInspector(obj.id, { newlyStamped });
  setAudioPaused(true);
  renderActiveOverlays();
}

function openApartmentObjectInspector(objectId) {
  const obj = getApartmentObjectById(objectId);
  if (!obj) return;
  playInteract();
  let newlyStamped = false;
  if (obj.vocabKey) {
    const stamped = life.stampVocab([obj.vocabKey]);
    newlyStamped = stamped.length > 0;
    life.save();
  }
  const copy = getApartmentObjectCopy(currentLang, obj.id);
  if (copy?.spanishLine && !isMuted()) {
    speakSpanish(copy.spanishLine, { rate: 0.94, interrupt: true });
  }
  barrioOverlays.openApartmentInspector(obj.id, { newlyStamped });
  setAudioPaused(true);
  renderActiveOverlays();
}

/* ==================== STALL EVENT & ACTION PIPELINE ==================== */

function getEventAnchors(evt) {
  const lay = stallRenderer.getLayout();
  const base = lay.anchors;
  const slotIdx = typeof evt?.slotIndex === 'number' ? evt.slotIndex : 1;
  const cLay = lay.customers?.[slotIdx];
  const liveBubble = cLay?._liveBubble || cLay?.bubble;
  const bellPos = base.bells?.[slotIdx] || base.bell;

  const customers = base.customers.map((pt, idx) => {
    if (idx !== slotIdx) return pt;
    if (evt?.type === EVENTS.PERDON_RUNG && bellPos) {
      return { x: bellPos.x, y: bellPos.y - 6 };
    }
    if (evt?.type === EVENTS.ORDER_SERVED_WRONG && liveBubble) {
      return {
        x: Math.floor(liveBubble.x + liveBubble.w * 0.5),
        y: Math.min(lay.height - 60, lay.counterY + 52),
      };
    }
    if (liveBubble) {
      return {
        x: Math.floor(liveBubble.x + liveBubble.w * 0.5),
        y: Math.floor(liveBubble.y + liveBubble.h * 0.65),
      };
    }
    return pt;
  });

  return {
    ...base,
    customers,
    bell: bellPos,
  };
}

function drainAndProcessEvents(state) {
  const events = sim.drainEvents();
  if (!events || events.length === 0) return;

  for (const evt of events) {
    const anchors = getEventAnchors(evt);
    playAudioEvent(evt, state);
    vfx.spawnFromEvent(evt, anchors, { lang: currentLang });

    switch (evt.type) {
      case EVENTS.DAY_STARTED: {
        vfx.clear();
        stopSpeaking();
        shiftOutcomeApplied = false;
        const dayNum = evt.day;
        showLocalizedToast((lang) => {
          const m = getDayMeta(lang, dayNum);
          return { title: m.title, subtitle: m.subtitle };
        }, 'info', 3600);
        const meta = getDayMeta(currentLang, dayNum);
        setFooterMessage(meta.subtitle || t(currentLang, 'footer.status'));
        break;
      }

      case EVENTS.CUSTOMER_ARRIVED: {
        if (evt.orderTextEs && state.phase === PHASES.PLAYING && !isMuted()) {
          speakCustomerLine(evt.orderTextEs, {
            archetypeId: evt.archetypeId,
            clarified: false,
            interrupt: false,
          });
        }
        break;
      }

      case EVENTS.PERDON_RUNG: {
        stallRenderer.triggerBellRing(evt.slotIndex);
        const cust = state.customers?.[evt.slotIndex];
        const gloss = cust?.order ? getOrderGloss(currentLang, cust.order) : (evt.glossYue || evt.glossEn || evt.clarifiedEs);
        if (gloss) {
          setFooterMessage(`🔔 ${t(currentLang, 'station.perdon')} → ${gloss}`);
        }
        if (evt.clarifiedEs && !isMuted()) {
          speakCustomerLine(evt.clarifiedEs.replace(/[«»·]/g, ' '), {
            clarified: true,
            interrupt: true,
          });
        }
        break;
      }

      case EVENTS.ORDER_SERVED_PERFECT: {
        stallRenderer.triggerCustomerPop(evt.slotIndex, 'happy');
        const sub = currentLang === 'yue' ? (evt.praiseYue || '') : currentLang === 'en' ? (evt.praiseEn || '') : '';
        const tail = sub ? ` (${sub})` : '';
        setFooterMessage(`✨ ${evt.praiseEs}${tail} · +€${evt.totalEarned || evt.coins}`);
        break;
      }

      case EVENTS.ORDER_SERVED_WRONG: {
        stallRenderer.triggerCustomerPop(evt.slotIndex, 'wrong');
        const fbData = {
          textEs: evt.feedbackEs,
          textEn: evt.feedbackEn,
          textYue: evt.feedbackYue,
        };
        showLocalizedToast((lang) => {
          const loc = getFeedbackText(lang, fbData);
          return { title: evt.feedbackEs || loc, subtitle: lang === 'es' ? '' : loc };
        }, 'warn', 3200);
        const localized = getFeedbackText(currentLang, fbData);
        const title = evt.feedbackEs || localized;
        const sub = currentLang === 'es' ? '' : localized;
        setFooterMessage(`⚠ ${title}${sub ? ` · ${sub}` : ''}`);
        if (evt.feedbackEs && !isMuted()) {
          speakSpanish(evt.feedbackEs, { rate: 0.96, interrupt: true });
        }
        break;
      }

      case EVENTS.PLANCHA_READY: {
        const ing = INGREDIENTS[evt.ingredientId];
        const loc = getIngredientLabel(currentLang, evt.ingredientId);
        setFooterMessage(`🔥 ${ing?.singular || ''} (${loc}) — ${t(currentLang, 'station.ready')}`);
        break;
      }

      case EVENTS.PLANCHA_BURNT: {
        showLocalizedToast((lang) => ({
          title: t(lang, 'station.burnt'),
          subtitle: t(lang, 'banner.burnt'),
        }), 'warn', 2600);
        setFooterMessage(`🔥 ${t(currentLang, 'banner.burnt')}`);
        break;
      }

      case EVENTS.COOLER_READY: {
        const ing = INGREDIENTS[evt.ingredientId];
        const loc = getIngredientLabel(currentLang, evt.ingredientId);
        setFooterMessage(`❄ ${ing?.singular || ''} (${loc}) — ${t(currentLang, 'station.ready')}`);
        break;
      }

      case EVENTS.FIESTA_FEVER_START: {
        showLocalizedToast((lang) => ({
          title: lang === 'yue' ? '🎉 派對狂熱加倍！' : lang === 'en' ? '🎉 FIESTA FEVER!' : '🎉 ¡FIESTA FEVER!',
          subtitle: lang === 'yue' ? '連勝加倍 ×1.5 金幣同貼士！' : lang === 'en' ? 'Hot streak! ×1.5 coins & tips!' : '¡Racha ardiente! ×1.5 monedas y propinas.',
        }), 'good', 2600);
        break;
      }

      case EVENTS.STATION_REJECTED: {
        playServeError();
        const reasonKey = evt.reason ? `reject.${evt.reason}` : null;
        const msg = reasonKey && t(currentLang, reasonKey) !== reasonKey
          ? t(currentLang, reasonKey, {
              item: getIngredientLabel(currentLang, evt.ingredientId || ''),
              mod: evt.modifierId || '',
            })
          : (evt.messageYue && currentLang === 'yue' ? evt.messageYue : evt.messageEs);
        if (msg) setFooterMessage(`⚠ ${msg}`);
        break;
      }

      case EVENTS.CUSTOMER_LEFT_ANGRY: {
        const repLeft = evt.reputationLeft;
        showLocalizedToast((lang) => ({
          title: evt.lineEs || '¡Demasiada espera!',
          subtitle: lang === 'yue'
            ? (evt.lineYue || `剩餘聲譽：${repLeft} ★`)
            : lang === 'en'
              ? (evt.lineEn || `Reputation left: ${repLeft} ★`)
              : `Reputación restante: ${repLeft} ★`,
        }), 'warn', 2800);
        break;
      }

      default:
        break;
    }
  }
}

function dispatchAction(actionOrId) {
  unlockAudio();
  const res = sim.dispatch(actionOrId);
  currentState = sim.getState();
  if (currentState.phase !== PHASES.TITLE && appMode === 'title') {
    appMode = 'stall';
    syncModeChrome();
    stallRenderer.resize();
  }
  drainAndProcessEvents(currentState);
  updateHud(currentState);
  renderActiveOverlays();
  return res;
}

/* ==================== OVERLAY CONTROLLERS ==================== */

const barrioOverlays = createBarrioOverlays({
  overlayRoot,
  decorDrawerRoot,
  callbacks: {
    onTickSound() {
      unlockAudio();
      playSelect();
    },
    onSpeak(text) {
      unlockAudio();
      speakSpanish(text, { rate: 0.92, interrupt: true });
    },
    onRefresh() {
      renderActiveOverlays();
    },
    onClose() {
      setAudioPaused(false);
      renderActiveOverlays();
    },
    onConfirmAvatar(finalAvatar) {
      unlockAudio();
      playInteract();
      life.setAvatar(finalAvatar);
      updateBarrioHud();
      setAudioPaused(false);
      renderActiveOverlays();
      showLocalizedToast(
        (lang) => ({
          title: `${finalAvatar.name} · ${bt(lang, appMode === 'apartment' ? 'apt.title' : 'hud.barrioTitle')}`,
          subtitle: bt(lang, 'cas.saveBtn'),
        }),
        'good',
        2600
      );
    },
    onObjectAction(objectId, act) {
      unlockAudio();
      setAudioPaused(false);
      if (act === 'open_stall') {
        launchStallShiftFromBarrio();
        return;
      }
      if (act === 'enter_apartment') {
        enterApartmentMode();
        return;
      }
      if (act === 'rest_bench') {
        const res = life.performObjectAction(objectId);
        playBenchRest();
        updateBarrioHud();
        showLocalizedToast((lang) => ({ title: bt(lang, res.messageKey || 'action.rested'), subtitle: '' }), 'good', 2800);
        renderActiveOverlays();
        return;
      }
      if (act === 'quick_snack') {
        const res = life.performObjectAction(objectId);
        playSnackBite();
        updateBarrioHud();
        showLocalizedToast((lang) => ({ title: bt(lang, res.messageKey || 'action.snackBought'), subtitle: '' }), 'good', 2800);
        renderActiveOverlays();
        return;
      }
      if (act === 'fountain_refresh') {
        const res = life.performObjectAction('plaza_fountain');
        playInteract();
        updateBarrioHud();
        showLocalizedToast((lang) => ({ title: bt(lang, res.messageKey || 'action.fountainRefresh'), subtitle: '' }), 'good', 2600);
        renderActiveOverlays();
      }
    },
    onApartmentAction(objectId, act) {
      unlockAudio();
      setAudioPaused(false);
      if (act === 'apt_sleep') {
        const res = life.sleepInBed();
        flashTransitionVeil('sunrise', 520);
        playSleepLullaby();
        updateBarrioHud();
        const newDay = res.worldDay || life.getState().worldDay;
        showLocalizedToast(
          (lang) => ({ title: bt(lang, 'apt.sleepDone', { day: newDay }), subtitle: '' }),
          'good',
          3400
        );
        renderActiveOverlays();
        return;
      }
      if (act === 'apt_snack') {
        life.eatHomeSnack();
        playSnackBite();
        updateBarrioHud();
        showLocalizedToast((lang) => ({ title: bt(lang, 'apt.snackDone'), subtitle: '' }), 'good', 2800);
        renderActiveOverlays();
        return;
      }
      if (act === 'apt_mirror') {
        playSelect();
        barrioOverlays.openCreateASim(life.getState().avatar, { isEdit: true });
        setAudioPaused(true);
        renderActiveOverlays();
        return;
      }
      if (act === 'apt_mail') {
        const res = life.readDailyMail();
        playInteract();
        const dayNum = res.worldDay || life.getState().worldDay;
        const letter = getDailyMailCopy(currentLang, dayNum);
        if (letter?.spanish && !isMuted()) {
          speakSpanish(letter.spanish, { rate: 0.92, interrupt: true });
        }
        barrioOverlays.openMailPostcard(dayNum, { newlyStamped: Boolean(res.newlyStamped) });
        setAudioPaused(true);
        renderActiveOverlays();
        return;
      }
      if (act === 'apt_exit') {
        exitApartmentMode();
      }
    },
    onToggleDecor(open) {
      unlockAudio();
      playSelect();
      setDecorMode(open);
    },
    onDecorRefresh() {
      unlockAudio();
      playSelect();
      syncDecorDrawer();
    },
    onDecorSelect(itemId) {
      unlockAudio();
      playSelect();
      aptUi.selectedDecorItemId = aptUi.selectedDecorItemId === itemId ? null : itemId;
      barrioOverlays.invalidate();
      syncDecorDrawer();
    },
    onDecorBuy(itemId) {
      unlockAudio();
      const cat = getFurnitureCatalogItem(itemId);
      const res = life.buyCatalogFurniture(itemId);
      if (!res.ok) {
        playServeError();
        if (cat) {
          showLocalizedToast(
            (lang) => ({
              title: bt(lang, 'decor.noCoinsToast', { item: getFurnitureLabel(lang, itemId), price: cat.price }),
              subtitle: '',
            }),
            'warn',
            2600
          );
        }
        return;
      }
      playUpgrade();
      updateBarrioHud();
      aptUi.selectedDecorItemId = itemId;
      barrioOverlays.setDecorTab('owned');
      barrioOverlays.invalidate();
      syncDecorDrawer();
      if (cat) {
        showLocalizedToast(
          (lang) => ({
            title: bt(lang, 'decor.boughtToast', { item: getFurnitureLabel(lang, itemId), price: cat.price }),
            subtitle: '',
          }),
          'good',
          2800
        );
      }
    },
    onDecorWall(wallId) {
      unlockAudio();
      const res = life.setWallStyle(wallId);
      if (res.ok) {
        playDecorPickup();
        barrioOverlays.invalidate();
        syncDecorDrawer();
        showLocalizedToast(
          (lang) => ({
            title: bt(lang, 'decor.wallChanged', { wall: getWallStyleLabel(lang, wallId) }),
            subtitle: '',
          }),
          'good',
          2000
        );
      }
    },
  },
});

const overlays = createOverlays({
  overlayRoot,
  toastLayer,
  callbacks: {
    onAction(actionId) {
      dispatchAction(actionId);
    },
    onExploreBarrio() {
      unlockAudio();
      playStallTransition(false);
      enterBarrioMode({ openCas: false, restoreSavedLocation: true });
    },
    onCustomizeLook() {
      unlockAudio();
      playSelect();
      enterBarrioMode({ openCas: true, restoreSavedLocation: false });
    },
    onReturnToBarrio() {
      returnToBarrioFromStall();
    },
    onSetLang(lang) {
      unlockAudio();
      playSelect();
      setLanguage(lang);
    },
    onSpeak(text) {
      unlockAudio();
      speakSpanish(text, { rate: 0.9, interrupt: true });
    },
    onToggleVoice() {
      unlockAudio();
      setVoiceEnabled(!isVoiceEnabled());
      if (!isVoiceEnabled()) stopSpeaking();
      playSelect();
      syncHudAudioButtons();
      overlays.invalidate();
      renderActiveOverlays();
    },
    onToggleMusic() {
      unlockAudio();
      setMusicEnabled(!isMusicEnabled());
      playSelect();
      syncHudAudioButtons();
      overlays.invalidate();
      renderActiveOverlays();
    },
    onToggleMute() {
      unlockAudio();
      const nextMuted = !isMuted();
      setMuted(nextMuted);
      if (nextMuted) stopSpeaking();
      syncHudAudioButtons();
      overlays.invalidate();
      renderActiveOverlays();
    },
    onUiRefresh() {
      setAudioPaused(isAnyModalOpen());
      renderActiveOverlays();
    },
    onRestartCampaign() {
      unlockAudio();
      stopSpeaking();
      vfx.clear();
      if (appMode === 'barrio' || appMode === 'apartment') {
        life.resetAll();
        enterBarrioMode({ openCas: true, restoreSavedLocation: false });
        return;
      }
      appMode = 'stall';
      syncModeChrome();
      sim.reset(1, { autoStart: true });
      currentState = sim.getState();
      drainAndProcessEvents(currentState);
      updateHud(currentState);
      overlays.invalidate();
      renderActiveOverlays();
    },
  },
});

// HUD Listeners
btnBackBarrio?.addEventListener('click', () => {
  returnToBarrioFromStall();
});

btnExitApartment?.addEventListener('click', () => {
  if (appMode === 'apartment') exitApartmentMode();
});

btnToggleDecor?.addEventListener('click', () => {
  if (appMode !== 'apartment') return;
  unlockAudio();
  playSelect();
  if (barrioOverlays.isOpen()) barrioOverlays.close();
  if (overlays.isModalOpen()) overlays.closeModal();
  setDecorMode(!aptUi.decorMode);
  renderActiveOverlays();
});

btnBarrioAvatar?.addEventListener('click', () => {
  if (appMode !== 'barrio' && appMode !== 'apartment') return;
  unlockAudio();
  playSelect();
  overlays.closeModal();
  aptUi.decorMode = false;
  barrioOverlays.openCreateASim(life.getState().avatar, { isEdit: true });
  setAudioPaused(true);
  renderActiveOverlays();
});

hudLangSwitcher?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-lang]');
  if (!btn) return;
  unlockAudio();
  playSelect();
  setLanguage(btn.dataset.lang);
});

btnCuaderno.addEventListener('click', () => {
  unlockAudio();
  playSelect();
  if (barrioOverlays.isOpen()) barrioOverlays.close();
  overlays.toggleModal('cuaderno');
  setAudioPaused(isAnyModalOpen());
  renderActiveOverlays();
});

btnVoice.addEventListener('click', () => {
  unlockAudio();
  setVoiceEnabled(!isVoiceEnabled());
  if (!isVoiceEnabled()) stopSpeaking();
  playSelect();
  syncHudAudioButtons();
  overlays.invalidate();
  renderActiveOverlays();
});

btnMusic.addEventListener('click', () => {
  unlockAudio();
  setMusicEnabled(!isMusicEnabled());
  playSelect();
  syncHudAudioButtons();
  overlays.invalidate();
  renderActiveOverlays();
});

btnMute.addEventListener('click', () => {
  unlockAudio();
  const next = !isMuted();
  setMuted(next);
  if (next) stopSpeaking();
  syncHudAudioButtons();
  overlays.invalidate();
  renderActiveOverlays();
});

btnHelp.addEventListener('click', () => {
  unlockAudio();
  playSelect();
  if (barrioOverlays.isOpen()) barrioOverlays.close();
  overlays.toggleModal('help');
  setAudioPaused(isAnyModalOpen());
  renderActiveOverlays();
});

/* ==================== POINTER / CLICK / DRAG INTERACTION ==================== */

function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  };
}

function updateCursor(hit) {
  if (appMode === 'barrio') {
    canvas.style.cursor = isAnyModalOpen() ? 'default' : (barrioUi.hoverObject ? 'pointer' : 'crosshair');
    return;
  }
  if (appMode === 'apartment') {
    if (isAnyModalOpen()) {
      canvas.style.cursor = 'default';
    } else if (aptUi.decorMode) {
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = aptUi.hoverObject ? 'pointer' : 'crosshair';
    }
    return;
  }
  if (!hit || currentState.phase !== PHASES.PLAYING || isAnyModalOpen()) {
    canvas.style.cursor = 'default';
    return;
  }
  if (uiState.dragState?.moved) {
    canvas.style.cursor = 'grabbing';
    return;
  }
  if (hit.locked) {
    canvas.style.cursor = 'not-allowed';
    return;
  }
  if (hit.kind === 'tray_body' && currentState.tray?.length > 0) {
    canvas.style.cursor = 'grab';
    return;
  }
  if (hit.kind === 'serve' && currentState.tray?.length === 0) {
    canvas.style.cursor = 'default';
    return;
  }
  canvas.style.cursor = 'pointer';
}

function handleBarrioCanvasTap(x, y) {
  const { x: wx, y: wy } = barrioRenderer.screenToWorld(x, y);
  const clickedObj = findObjectAtPixel(wx, wy, 14);
  const ls = life.getState();

  if (clickedObj) {
    const dist = Math.hypot(ls.player.x - clickedObj.x, ls.player.y - clickedObj.y);
    const approachDist = Math.hypot(ls.player.x - clickedObj.approachX, ls.player.y - clickedObj.approachY);
    if (dist <= clickedObj.interactRadius + 10 || approachDist <= 18) {
      barrioUi.walkTarget = null;
      openBarrioObjectInspector(clickedObj.id);
    } else {
      const path = computeGridPath(ls.player.x, ls.player.y, clickedObj.approachX, clickedObj.approachY, MAP_WIDTH, MAP_HEIGHT, isWalkable);
      barrioUi.walkTarget = {
        x: clickedObj.approachX,
        y: clickedObj.approachY,
        targetObjectId: clickedObj.id,
        path,
      };
      playSelect();
    }
    return;
  }

  const dest = clampWalkTarget(wx, wy, 5.5);
  const path = computeGridPath(ls.player.x, ls.player.y, dest.x, dest.y, MAP_WIDTH, MAP_HEIGHT, isWalkable);
  barrioUi.walkTarget = { x: dest.x, y: dest.y, targetObjectId: null, path };
}

function handleApartmentCanvasTap(x, y) {
  const ls = life.getState();
  const apt = ls.apartment;
  const placed = apt.placedFurniture || [];

  // In Decor Mode: tap green tile to place armed item, OR tap placed furniture to pick it back up!
  if (aptUi.decorMode) {
    const { tx, ty } = apartmentRenderer.screenToTile(x, y);
    if (tx < 1 || tx > 12 || ty < 2 || ty > 9) return;

    const armedId = aptUi.selectedDecorItemId;
    if (armedId) {
      if (isValidDecorTile(tx, ty, armedId, placed)) {
        const res = life.placeFurniture(armedId, tx, ty);
        if (res.ok) {
          playDecorPlace();
          const counts = life.getUnplacedOwnedCounts();
          if ((counts[armedId] || 0) <= 0) {
            aptUi.selectedDecorItemId = null;
          }
          barrioOverlays.invalidate();
          syncDecorDrawer();
          showLocalizedToast(
            (lang) => ({ title: bt(lang, 'decor.placedToast', { item: getFurnitureLabel(lang, armedId) }), subtitle: '' }),
            'good',
            2000
          );
          return;
        }
      }
      // If player clicked directly on an existing placed item while armed, pick it up!
      const occ = findPlacedFurnitureAtTile(tx, ty, placed);
      if (occ) {
        const res = life.removeFurniture(occ.uid);
        if (res.ok) {
          playDecorPickup();
          barrioOverlays.invalidate();
          syncDecorDrawer();
          showLocalizedToast(
            (lang) => ({ title: bt(lang, 'decor.pickedToast', { item: getFurnitureLabel(lang, occ.itemId) }), subtitle: '' }),
            'info',
            2000
          );
          return;
        }
      }
      playServeError();
      showLocalizedToast((lang) => ({ title: bt(lang, 'decor.invalidTile'), subtitle: '' }), 'warn', 2000);
      return;
    }

    // No item armed -> clicking any placed furniture picks it up into bag!
    const occ = findPlacedFurnitureAtTile(tx, ty, placed);
    if (occ) {
      const res = life.removeFurniture(occ.uid);
      if (res.ok) {
        playDecorPickup();
        barrioOverlays.invalidate();
        syncDecorDrawer();
        showLocalizedToast(
          (lang) => ({ title: bt(lang, 'decor.pickedToast', { item: getFurnitureLabel(lang, occ.itemId) }), subtitle: '' }),
          'info',
          2000
        );
      }
    }
    return;
  }

  // Normal Walk & Interact inside Tu Apartamento
  const { x: wx, y: wy } = apartmentRenderer.screenToWorld(x, y);
  const clickedObj = findApartmentObjectAtPixel(wx, wy, 14);
  const checkWalk = (tx, ty) => isApartmentWalkable(tx, ty, placed);

  if (clickedObj) {
    const dist = Math.hypot(apt.player.x - clickedObj.x, apt.player.y - clickedObj.y);
    const approachDist = Math.hypot(apt.player.x - clickedObj.approachX, apt.player.y - clickedObj.approachY);
    if (dist <= clickedObj.interactRadius + 8 || approachDist <= 16) {
      aptUi.walkTarget = null;
      openApartmentObjectInspector(clickedObj.id);
    } else {
      const path = computeGridPath(apt.player.x, apt.player.y, clickedObj.approachX, clickedObj.approachY, APT_WIDTH, APT_HEIGHT, checkWalk);
      aptUi.walkTarget = {
        x: clickedObj.approachX,
        y: clickedObj.approachY,
        targetObjectId: clickedObj.id,
        path,
      };
      playSelect();
    }
    return;
  }

  const dest = clampApartmentWalkTarget(wx, wy, placed, 5.5);
  const path = computeGridPath(apt.player.x, apt.player.y, dest.x, dest.y, APT_WIDTH, APT_HEIGHT, checkWalk);
  aptUi.walkTarget = { x: dest.x, y: dest.y, targetObjectId: null, path };
}

function handleStallClick(hit) {
  if (!hit || currentState.phase !== PHASES.PLAYING || isAnyModalOpen()) return;
  const lay = stallRenderer.getLayout();

  switch (hit.kind) {
    case 'speak': {
      unlockAudio();
      if (hit.customer?.order?.textEs) {
        speakCustomerLine(hit.customer.order.textEs, {
          archetypeId: hit.customer.archetypeId,
          clarified: Boolean(hit.customer.clarified),
          interrupt: true,
        });
        setFooterMessage(`🗣 ${hit.customer.name}: «${hit.customer.order.textEs}»`);
      }
      break;
    }

    case 'perdon':
      dispatchAction({ type: ACTION_TYPES.RING_PERDON, slotIndex: hit.slotIndex });
      break;

    case 'serve': {
      if (currentState.tray.length === 0) {
        setFooterMessage(`🍽 ${t(currentLang, 'reject.no_item_selected')}`);
        playServeError();
        return;
      }
      const firstItem = currentState.tray[0];
      const custAnchor = lay.anchors.customers[hit.slotIndex];
      if (firstItem && custAnchor) {
        stallRenderer.triggerItemArc(
          lay.anchors.tray.x,
          lay.anchors.tray.y,
          custAnchor.x,
          custAnchor.y,
          firstItem.ingredientId,
          firstItem.temp
        );
      }
      dispatchAction({ type: ACTION_TYPES.SERVE_CUSTOMER, slotIndex: hit.slotIndex });
      break;
    }

    case 'ingredient': {
      if (hit.locked) {
        const def = INGREDIENTS[hit.ingredientId];
        setFooterMessage(`🔒 ${def?.singular || hit.ingredientId} · ${t(currentLang, 'hud.day', { day: def?.unlockDay || '?' })}`);
        return;
      }
      const res = dispatchAction({ type: ACTION_TYPES.ADD_INGREDIENT, ingredientId: hit.ingredientId });
      if (res.ok) {
        const def = INGREDIENTS[hit.ingredientId];
        stallRenderer.triggerItemArc(hit.cx, hit.cy, lay.anchors.tray.x, lay.anchors.tray.y, hit.ingredientId, def.defaultTemp);
        const loc = getIngredientLabel(currentLang, hit.ingredientId);
        setFooterMessage(`+ ${def.articleSingular} ${def.singular}${currentLang !== 'es' ? ` (${loc})` : ''}`);
      }
      break;
    }

    case 'modifier': {
      if (hit.locked) return;
      if (currentState.tray.length === 0) {
        setFooterMessage(t(currentLang, 'reject.no_item_selected'));
        return;
      }
      dispatchAction({ type: ACTION_TYPES.TOGGLE_MODIFIER, modifierId: hit.modifierId });
      break;
    }

    case 'size': {
      if (hit.locked) {
        setFooterMessage(`📏 ${t(currentLang, 'station.size')} · ${t(currentLang, 'hud.day', { day: 3 })}`);
        return;
      }
      if (currentState.tray.length === 0) return;
      dispatchAction({ type: ACTION_TYPES.SET_SIZE, size: hit.size });
      break;
    }

    case 'serving_style': {
      if (hit.locked) {
        setFooterMessage(`🛍 ${t(currentLang, 'station.serveHere')} / ${t(currentLang, 'station.serveToGo')} · ${t(currentLang, 'hud.day', { day: 3 })}`);
        return;
      }
      dispatchAction({ type: ACTION_TYPES.SET_SERVING_STYLE, style: hit.style });
      break;
    }

    case 'tray_slot':
      if (hit.hasItem) dispatchAction({ type: ACTION_TYPES.SELECT_TRAY_SLOT, index: hit.index });
      break;

    case 'tray_remove':
      dispatchAction({ type: ACTION_TYPES.REMOVE_TRAY_ITEM, index: hit.index });
      break;

    case 'plancha_slot': {
      const occ = currentState.plancha[hit.slotIndex];
      if (occ) {
        const slotAnchor = lay.anchors.plancha[hit.slotIndex];
        const res = dispatchAction({ type: ACTION_TYPES.TAKE_FROM_PLANCHA, slotIndex: hit.slotIndex });
        if (res.ok && occ.status !== 'burnt') {
          stallRenderer.triggerItemArc(slotAnchor.x, slotAnchor.y, lay.anchors.tray.x, lay.anchors.tray.y, occ.item.ingredientId, TEMP_STATES.HOT);
        }
      } else {
        const sel = currentState.tray[currentState.selectedTrayIndex];
        const res = dispatchAction({ type: ACTION_TYPES.PLACE_ON_PLANCHA, slotIndex: hit.slotIndex });
        if (res.ok && sel) {
          const slotAnchor = lay.anchors.plancha[hit.slotIndex];
          stallRenderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
        }
      }
      break;
    }

    case 'cooler_slot': {
      const occ = currentState.cooler[hit.slotIndex];
      if (occ) {
        const slotAnchor = lay.anchors.cooler[hit.slotIndex];
        const res = dispatchAction({ type: ACTION_TYPES.TAKE_FROM_COOLER, slotIndex: hit.slotIndex });
        if (res.ok) {
          stallRenderer.triggerItemArc(slotAnchor.x, slotAnchor.y, lay.anchors.tray.x, lay.anchors.tray.y, occ.item.ingredientId, TEMP_STATES.COLD);
        }
      } else {
        const sel = currentState.tray[currentState.selectedTrayIndex];
        const res = dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER, slotIndex: hit.slotIndex });
        if (res.ok && sel) {
          const slotAnchor = lay.anchors.cooler[hit.slotIndex];
          stallRenderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
        }
      }
      break;
    }

    case 'quick_plancha': {
      const sel = currentState.tray[currentState.selectedTrayIndex];
      const freeSlot = currentState.plancha.findIndex((s) => s === null);
      const res = dispatchAction({ type: ACTION_TYPES.PLACE_ON_PLANCHA });
      if (res.ok && sel && freeSlot >= 0) {
        const slotAnchor = lay.anchors.plancha[freeSlot];
        stallRenderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
      }
      break;
    }

    case 'quick_cooler': {
      const sel = currentState.tray[currentState.selectedTrayIndex];
      const freeSlot = currentState.cooler.findIndex((s) => s === null);
      const res = dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER });
      if (res.ok && sel && freeSlot >= 0) {
        const slotAnchor = lay.anchors.cooler[freeSlot];
        stallRenderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
      }
      break;
    }

    case 'clear_tray':
      if (currentState.tray.length > 0) dispatchAction({ type: ACTION_TYPES.CLEAR_TRAY });
      break;

    default:
      break;
  }
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  unlockAudio();
  if (isAnyModalOpen()) return;

  const { x, y } = getCanvasCoords(e);

  if (appMode === 'barrio') {
    handleBarrioCanvasTap(x, y);
    return;
  }

  if (appMode === 'apartment') {
    handleApartmentCanvasTap(x, y);
    return;
  }

  if (appMode !== 'stall' || currentState.phase !== PHASES.PLAYING) return;

  const hit = stallRenderer.hitTest(x, y, currentState);
  uiState.hoverHit = hit;
  if (!hit) return;

  if (hit.kind === 'tray_slot' && hit.hasItem) {
    const item = currentState.tray[hit.index];
    uiState.dragState = {
      kind: 'tray_item',
      trayIndex: hit.index,
      ingredientId: item.ingredientId,
      temp: item.temp,
      startX: x,
      startY: y,
      x,
      y,
      moved: false,
      downHit: hit,
    };
    canvas.setPointerCapture?.(e.pointerId);
  } else if (hit.kind === 'tray_body' && currentState.tray.length > 0) {
    uiState.dragState = {
      kind: 'tray',
      items: currentState.tray,
      isBag: currentState.servingStyle === SERVING_STYLES.PARA_LLEVAR,
      startX: x,
      startY: y,
      x,
      y,
      moved: false,
      downHit: hit,
    };
    canvas.setPointerCapture?.(e.pointerId);
  } else if (hit.kind === 'ingredient' && !hit.locked) {
    const def = INGREDIENTS[hit.ingredientId];
    uiState.dragState = {
      kind: 'ingredient',
      ingredientId: hit.ingredientId,
      temp: def.defaultTemp,
      startX: x,
      startY: y,
      x,
      y,
      moved: false,
      downHit: hit,
    };
    canvas.setPointerCapture?.(e.pointerId);
  } else {
    handleStallClick(hit);
  }
});

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = getCanvasCoords(e);

  if (appMode === 'barrio') {
    if (!isAnyModalOpen()) {
      const { x: wx, y: wy } = barrioRenderer.screenToWorld(x, y);
      barrioUi.hoverObject = findObjectAtPixel(wx, wy, 14);
    } else {
      barrioUi.hoverObject = null;
    }
    updateCursor(null);
    return;
  }

  if (appMode === 'apartment') {
    if (!isAnyModalOpen()) {
      aptUi.hoverTile = apartmentRenderer.screenToTile(x, y);
      if (!aptUi.decorMode) {
        const { x: wx, y: wy } = apartmentRenderer.screenToWorld(x, y);
        aptUi.hoverObject = findApartmentObjectAtPixel(wx, wy, 14);
      } else {
        aptUi.hoverObject = null;
      }
    } else {
      aptUi.hoverObject = null;
      aptUi.hoverTile = null;
    }
    updateCursor(null);
    return;
  }

  const hit = stallRenderer.hitTest(x, y, currentState);
  uiState.hoverHit = hit;

  if (uiState.dragState) {
    uiState.dragState.x = x;
    uiState.dragState.y = y;
    const dist = Math.hypot(x - uiState.dragState.startX, y - uiState.dragState.startY);
    if (dist > 10) uiState.dragState.moved = true;
  }
  updateCursor(hit);
});

canvas.addEventListener('pointerup', (e) => {
  const drag = uiState.dragState;
  uiState.dragState = null;
  if (!drag || appMode !== 'stall') return;

  const { x, y } = getCanvasCoords(e);
  const dropHit = stallRenderer.hitTest(x, y, currentState);
  uiState.hoverHit = dropHit;
  updateCursor(dropHit);

  if (!drag.moved) {
    handleStallClick(drag.downHit);
    return;
  }

  if (drag.kind === 'tray') {
    if (dropHit?.kind === 'serve') {
      dispatchAction({ type: ACTION_TYPES.SERVE_CUSTOMER, slotIndex: dropHit.slotIndex });
    } else if (dropHit?.kind === 'clear_tray') {
      dispatchAction({ type: ACTION_TYPES.CLEAR_TRAY });
    }
  } else if (drag.kind === 'tray_item') {
    if (dropHit?.kind === 'plancha_slot' || dropHit?.kind === 'quick_plancha') {
      dispatchAction({ type: ACTION_TYPES.PLACE_ON_PLANCHA, trayIndex: drag.trayIndex, slotIndex: dropHit.slotIndex });
    } else if (dropHit?.kind === 'cooler_slot' || dropHit?.kind === 'quick_cooler') {
      dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER, trayIndex: drag.trayIndex, slotIndex: dropHit.slotIndex });
    } else if (dropHit?.kind === 'serve') {
      dispatchAction({ type: ACTION_TYPES.SERVE_CUSTOMER, slotIndex: dropHit.slotIndex });
    } else if (dropHit?.kind === 'clear_tray') {
      dispatchAction({ type: ACTION_TYPES.REMOVE_TRAY_ITEM, index: drag.trayIndex });
    }
  } else if (drag.kind === 'ingredient') {
    const addRes = dispatchAction({ type: ACTION_TYPES.ADD_INGREDIENT, ingredientId: drag.ingredientId });
    if (addRes.ok) {
      if (dropHit?.kind === 'plancha_slot' || dropHit?.kind === 'quick_plancha') {
        dispatchAction({ type: ACTION_TYPES.PLACE_ON_PLANCHA, slotIndex: dropHit.slotIndex });
      } else if (dropHit?.kind === 'cooler_slot' || dropHit?.kind === 'quick_cooler') {
        dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER, slotIndex: dropHit.slotIndex });
      }
    }
  }
});

canvas.addEventListener('pointerleave', () => {
  uiState.hoverHit = null;
  barrioUi.hoverObject = null;
  aptUi.hoverObject = null;
  aptUi.hoverTile = null;
  if (!uiState.dragState) canvas.style.cursor = 'default';
});

/* ==================== KEYBOARD CONTROLS (BARRIO + APARTMENT + STALL) ==================== */

window.addEventListener('keydown', (e) => {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (e.key === 'Enter' && barrioOverlays.getMode() === 'cas') {
      e.preventDefault();
      document.getElementById('btn-cas-confirm')?.click();
    }
    return;
  }

  const key = e.key.toLowerCase();

  if ((appMode === 'barrio' || (appMode === 'apartment' && !aptUi.decorMode)) && !isAnyModalOpen()) {
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
      keysHeld.add(key);
      barrioUi.walkTarget = null;
      aptUi.walkTarget = null;
      return;
    }
  }

  if (e.repeat) return;
  unlockAudio();

  if (key === 'escape' || key === '?') {
    e.preventDefault();
    if (barrioOverlays.isOpen()) {
      if (barrioOverlays.getMode() !== 'cas' || life.getState().avatarCreated) {
        barrioOverlays.close();
      }
    } else if (appMode === 'apartment' && aptUi.decorMode) {
      setDecorMode(false);
    } else if (overlays.isModalOpen()) {
      overlays.closeModal();
    } else if (appMode === 'barrio' || appMode === 'apartment' || currentState.phase === PHASES.PLAYING) {
      overlays.openModal('help');
    }
    setAudioPaused(isAnyModalOpen());
    renderActiveOverlays();
    return;
  }

  if (key === 'c' && appMode !== 'title') {
    e.preventDefault();
    if (barrioOverlays.isOpen()) barrioOverlays.close();
    overlays.toggleModal('cuaderno');
    setAudioPaused(isAnyModalOpen());
    renderActiveOverlays();
    return;
  }

  if (key === 'v') {
    btnVoice.click();
    return;
  }
  if (key === 'm') {
    btnMusic.click();
    return;
  }

  if (key === 'enter' && appMode === 'title') {
    e.preventDefault();
    playStallTransition(false);
    enterBarrioMode({ openCas: false, restoreSavedLocation: true });
    return;
  }

  if (appMode === 'barrio' && !isAnyModalOpen()) {
    if (key === ' ' || key === 'e') {
      e.preventDefault();
      const ls = life.getState();
      const nearest = getNearestInteractable(ls.player.x, ls.player.y, 12);
      if (nearest) openBarrioObjectInspector(nearest.id);
    }
    return;
  }

  if (appMode === 'apartment' && !isAnyModalOpen()) {
    if ((key === ' ' || key === 'e') && !aptUi.decorMode) {
      e.preventDefault();
      const apt = life.getState().apartment;
      const nearest = getNearestApartmentInteractable(apt.player.x, apt.player.y, 12);
      if (nearest) openApartmentObjectInspector(nearest.id);
    }
    return;
  }

  if (appMode !== 'stall' || currentState.phase !== PHASES.PLAYING || isAnyModalOpen()) return;

  if (key >= '0' && key <= '9') {
    const idx = key === '0' ? 9 : Number(key) - 1;
    const ingId = INGREDIENT_IDS[idx];
    if (ingId) {
      const lay = stallRenderer.getLayout();
      const ingRect = lay.ingredients[idx];
      const res = dispatchAction({ type: ACTION_TYPES.ADD_INGREDIENT, ingredientId: ingId });
      if (res.ok && ingRect) {
        stallRenderer.triggerItemArc(ingRect.cx, ingRect.cy, lay.anchors.tray.x, lay.anchors.tray.y, ingId, INGREDIENTS[ingId].defaultTemp);
      }
    }
    return;
  }

  if (key === 'p') {
    const readyIdx = currentState.plancha.findIndex((s) => s && (s.status === 'ready' || s.status === 'burnt'));
    const sel = currentState.tray[currentState.selectedTrayIndex];
    const canPlace = sel && INGREDIENTS[sel.ingredientId]?.canGrill && sel.temp !== TEMP_STATES.HOT && currentState.plancha.some((s) => s === null);
    if (readyIdx >= 0 && (!canPlace || currentState.plancha[readyIdx].burnProgress > 0.35)) {
      dispatchAction({ type: ACTION_TYPES.TAKE_FROM_PLANCHA, slotIndex: readyIdx });
    } else {
      dispatchAction({ type: ACTION_TYPES.PLACE_ON_PLANCHA });
    }
    return;
  }

  if (key === 'f') {
    const readyIdx = currentState.cooler.findIndex((s) => s && s.status === 'ready');
    const sel = currentState.tray[currentState.selectedTrayIndex];
    const canPlace = sel && INGREDIENTS[sel.ingredientId]?.canChill && sel.temp !== TEMP_STATES.COLD && currentState.cooler.some((s) => s === null);
    if (readyIdx >= 0 && !canPlace) {
      dispatchAction({ type: ACTION_TYPES.TAKE_FROM_COOLER, slotIndex: readyIdx });
    } else {
      dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER });
    }
    return;
  }

  if (key === 'q' || key === 'w' || key === 'e') {
    const slotIndex = key === 'q' ? 0 : key === 'w' ? 1 : 2;
    if (currentState.customers[slotIndex]) {
      dispatchAction({ type: ACTION_TYPES.SERVE_CUSTOMER, slotIndex });
    }
    return;
  }

  if (key === 'b') {
    const occupied = currentState.customers
      .filter(Boolean)
      .sort((a, b) => Number(a.clarified) - Number(b.clarified) || a.patienceRatio - b.patienceRatio);
    if (occupied[0]) {
      dispatchAction({ type: ACTION_TYPES.RING_PERDON, slotIndex: occupied[0].slotIndex });
    }
    return;
  }

  if (key === 't' && currentState.dayConfig?.allowServingStyle) {
    const nextStyle =
      currentState.servingStyle === SERVING_STYLES.PARA_AQUI
        ? SERVING_STYLES.PARA_LLEVAR
        : SERVING_STYLES.PARA_AQUI;
    dispatchAction({ type: ACTION_TYPES.SET_SERVING_STYLE, style: nextStyle });
    return;
  }

  if (key === 'backspace' || key === 'delete') {
    e.preventDefault();
    if (currentState.tray.length > 0) dispatchAction({ type: ACTION_TYPES.CLEAR_TRAY });
  }
});

window.addEventListener('keyup', (e) => {
  keysHeld.delete(e.key.toLowerCase());
});

window.addEventListener('blur', () => {
  keysHeld.clear();
});

/* ==================== PLAZA & APARTMENT MOVEMENT UPDATES ==================== */

function updateBarrioMovement(dtMs) {
  const ls = life.getState();
  const speed = 78;
  let vx = 0;
  let vy = 0;

  if (!isAnyModalOpen()) {
    if (keysHeld.has('a') || keysHeld.has('arrowleft')) vx -= 1;
    if (keysHeld.has('d') || keysHeld.has('arrowright')) vx += 1;
    if (keysHeld.has('w') || keysHeld.has('arrowup')) vy -= 1;
    if (keysHeld.has('s') || keysHeld.has('arrowdown')) vy += 1;
  }

  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    vx = (vx / len) * speed;
    vy = (vy / len) * speed;
  } else if (barrioUi.walkTarget && !isAnyModalOpen()) {
    const wt = barrioUi.walkTarget;
    const wp = (wt.path && wt.path.length > 0) ? wt.path[0] : wt;
    const dx = wp.x - ls.player.x;
    const dy = wp.y - ls.player.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= 4.0) {
      if (wt.path && wt.path.length > 1) {
        wt.path.shift();
        const nextWp = wt.path[0];
        const ndx = nextWp.x - ls.player.x;
        const ndy = nextWp.y - ls.player.y;
        const ndist = Math.hypot(ndx, ndy) || 1;
        vx = (ndx / ndist) * speed;
        vy = (ndy / ndist) * speed;
      } else {
        const arrivedObjId = wt.targetObjectId;
        barrioUi.walkTarget = null;
        if (arrivedObjId) openBarrioObjectInspector(arrivedObjId);
      }
    } else {
      vx = (dx / dist) * speed;
      vy = (dy / dist) * speed;
    }
  }

  if (vx !== 0 || vy !== 0) {
    const dtSec = dtMs / 1000;
    const resolved = resolveCircleCollision(ls.player.x + vx * dtSec, ls.player.y + vy * dtSec, 5.5);
    const facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
    const movedDist = Math.hypot(resolved.x - ls.player.x, resolved.y - ls.player.y);
    life.movePlayer(resolved.x, resolved.y, facing);

    if (movedDist > 0.15) {
      barrioUi.walkAnimMs += dtMs;
      barrioUi.walkFrame = Math.floor(barrioUi.walkAnimMs / 150) % 2 === 0 ? 1 : 2;
      playFootstep();
    } else {
      barrioUi.walkFrame = 0;
      if (barrioUi.walkTarget && resolved.hitX && resolved.hitY) barrioUi.walkTarget = null;
    }
  } else {
    barrioUi.walkFrame = 0;
    barrioUi.walkAnimMs = 0;
  }

  const latest = life.getState();
  barrioUi.nearestObject = isAnyModalOpen() ? null : getNearestInteractable(latest.player.x, latest.player.y, 10);
  barrioUi.showQuickHint = Boolean(barrioUi.nearestObject && !isAnyModalOpen());
}

function updateApartmentMovement(dtMs) {
  const ls = life.getState();
  const apt = ls.apartment;
  const placed = apt.placedFurniture || [];
  const speed = 70;
  let vx = 0;
  let vy = 0;

  if (!isAnyModalOpen() && !aptUi.decorMode) {
    if (keysHeld.has('a') || keysHeld.has('arrowleft')) vx -= 1;
    if (keysHeld.has('d') || keysHeld.has('arrowright')) vx += 1;
    if (keysHeld.has('w') || keysHeld.has('arrowup')) vy -= 1;
    if (keysHeld.has('s') || keysHeld.has('arrowdown')) vy += 1;
  }

  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    vx = (vx / len) * speed;
    vy = (vy / len) * speed;
  } else if (aptUi.walkTarget && !isAnyModalOpen() && !aptUi.decorMode) {
    const wt = aptUi.walkTarget;
    const wp = (wt.path && wt.path.length > 0) ? wt.path[0] : wt;
    const dx = wp.x - apt.player.x;
    const dy = wp.y - apt.player.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= 4.0) {
      if (wt.path && wt.path.length > 1) {
        wt.path.shift();
        const nextWp = wt.path[0];
        const ndx = nextWp.x - apt.player.x;
        const ndy = nextWp.y - apt.player.y;
        const ndist = Math.hypot(ndx, ndy) || 1;
        vx = (ndx / ndist) * speed;
        vy = (ndy / ndist) * speed;
      } else {
        const arrivedObjId = wt.targetObjectId;
        aptUi.walkTarget = null;
        if (arrivedObjId) openApartmentObjectInspector(arrivedObjId);
      }
    } else {
      vx = (dx / dist) * speed;
      vy = (dy / dist) * speed;
    }
  }

  if (vx !== 0 || vy !== 0) {
    const dtSec = dtMs / 1000;
    const resolved = resolveApartmentCollision(apt.player.x + vx * dtSec, apt.player.y + vy * dtSec, 5.2, placed);
    const facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
    const movedDist = Math.hypot(resolved.x - apt.player.x, resolved.y - apt.player.y);
    life.moveApartmentPlayer(resolved.x, resolved.y, facing);

    if (movedDist > 0.15) {
      aptUi.walkAnimMs += dtMs;
      aptUi.walkFrame = Math.floor(aptUi.walkAnimMs / 150) % 2 === 0 ? 1 : 2;
      playFootstep();
    } else {
      aptUi.walkFrame = 0;
      if (aptUi.walkTarget && resolved.hitX && resolved.hitY) aptUi.walkTarget = null;
    }
  } else {
    aptUi.walkFrame = 0;
    aptUi.walkAnimMs = 0;
  }

  const latestApt = life.getState().apartment;
  aptUi.nearestObject = (isAnyModalOpen() || aptUi.decorMode)
    ? null
    : getNearestApartmentInteractable(latestApt.player.x, latestApt.player.y, 10);
  aptUi.showQuickHint = Boolean(aptUi.nearestObject && !isAnyModalOpen() && !aptUi.decorMode);
}

/* ==================== MAIN ANIMATION LOOP & GA BOOT ==================== */

function frameLoop(now) {
  const rawDt = Math.min(100, Math.max(0, now - lastFrameTime));
  lastFrameTime = now;
  uiState.nowMs = now;
  barrioUi.nowMs = now;
  aptUi.nowMs = now;

  if (appMode === 'barrio') {
    if (!document.hidden) updateBarrioMovement(rawDt);
    barrioRenderer.render(life.getState(), barrioUi, rawDt);
    requestAnimationFrame(frameLoop);
    return;
  }

  if (appMode === 'apartment') {
    if (!document.hidden) updateApartmentMovement(rawDt);
    apartmentRenderer.render(life.getState(), aptUi, rawDt);
    requestAnimationFrame(frameLoop);
    return;
  }

  const isRunning =
    appMode === 'stall' &&
    currentState.phase === PHASES.PLAYING &&
    !isAnyModalOpen() &&
    !document.hidden;

  if (isRunning) {
    simAccumulatorMs += rawDt;
    const step = SIM_CONFIG.fixedTickMs;
    let ticked = false;
    while (simAccumulatorMs >= step) {
      sim.tick(step);
      simAccumulatorMs -= step;
      ticked = true;
    }
    if (ticked) {
      currentState = sim.getState();
      drainAndProcessEvents(currentState);
      updateHud(currentState);
      renderActiveOverlays();
    }
  }

  const lay = stallRenderer.getLayout();
  syncAudioFromState(currentState);
  vfx.emitAmbient(currentState, lay.anchors, rawDt);
  vfx.update(rawDt);
  stallRenderer.render(currentState, uiState, rawDt, vfx);

  requestAnimationFrame(frameLoop);
}

window.addEventListener('resize', () => {
  stallRenderer.resize();
  barrioRenderer.resize();
  apartmentRenderer.resize();
  syncDecorDrawer();
  if (appMode === 'barrio') setFooterMessage(getBarrioFooterHint(currentLang));
  else if (appMode === 'apartment') setFooterMessage(getApartmentFooterHint(currentLang));
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) keysHeld.clear();
  setAudioPaused(document.hidden || isAnyModalOpen());
});

// Initial Layout, Language Sync, First Paint & GA Readiness Handoff
syncLangUi();
syncModeChrome();
setFooterMessage(t(currentLang, 'footer.status'));
stallRenderer.resize();
barrioRenderer.resize();
apartmentRenderer.resize();
updateHud(currentState);
updateBarrioHud();
renderActiveOverlays();
stallRenderer.render(currentState, uiState, 16, vfx);

requestAnimationFrame(() => {
  mountGABridge(sim, {
    onStateChange(newState) {
      currentState = newState;
      if (newState.phase !== PHASES.TITLE && appMode !== 'stall') {
        appMode = 'stall';
        syncModeChrome();
        stallRenderer.resize();
      }
      drainAndProcessEvents(currentState);
      updateHud(currentState);
      overlays.invalidate();
      renderActiveOverlays();
      stallRenderer.render(currentState, uiState, 16, vfx);
    },
  });
  lastFrameTime = performance.now();
  requestAnimationFrame(frameLoop);
});
