/**
 * Mercado del Sol — Main Frontend Entry Point
 * Wires simulation, 16-bit Pixel Canvas 2D renderer, trilingual UI overlays (EN/粵語/ES),
 * Web Audio SFX/music, Spanish TTS voice, pixel VFX particles, input/drag/keyboard, and window.__GA__ bridge.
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
import { createSimulation } from './engine/simulation.js';
import { mountGABridge } from './engine/ga-bridge.js';
import { createCanvasRenderer } from './render/canvas-renderer.js';
import { createVfxSystem } from './render/vfx.js';
import { createOverlays } from './ui/overlays.js';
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
} from './audio/sound-engine.js';
import {
  speakSpanish,
  speakCustomerLine,
  stopSpeaking,
  setVoiceEnabled,
  isVoiceEnabled,
  setSpeechDuckCallback,
} from './audio/speech-voice.js';

setSpeechDuckCallback(duckForSpeech);

const LANG_STORAGE_KEY = 'mercado-del-sol-lang';

function loadSavedLang() {
  try {
    const saved = window.localStorage?.getItem(LANG_STORAGE_KEY);
    if (saved) return normalizeLang(saved);
  } catch {
    // Ignore storage errors in sandboxed/private browsers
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
const canvas = document.getElementById('plaza-canvas');
const hudBar = document.getElementById('hud-bar');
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
const hudLangSwitcher = document.getElementById('hud-lang-switcher');
const footerStatus = document.getElementById('footer-status');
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

const btnCuaderno = document.getElementById('btn-cuaderno');
const btnVoice = document.getElementById('btn-voice');
const btnMusic = document.getElementById('btn-music');
const btnMute = document.getElementById('btn-mute');
const btnHelp = document.getElementById('btn-help');

// Core Subsystems (omit seed so createSimulation parses ?seed=<int> from URL when present)
const sim = createSimulation({ autoStart: false });
const renderer = createCanvasRenderer(canvas);
const vfx = createVfxSystem();

let currentLang = loadSavedLang();
vfx.setLanguage?.(currentLang);
document.documentElement.lang = currentLang === 'yue' ? 'zh-HK' : currentLang;

let currentState = sim.getState();
let lastFrameTime = performance.now();
let simAccumulatorMs = 0;
let lastCoins = currentState.coins;
let activeToastSpec = null;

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

const uiState = {
  hoverHit: null,
  dragState: null,
  nowMs: lastFrameTime,
  lang: currentLang,
};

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

function syncLangUi() {
  document.documentElement.lang = currentLang === 'yue' ? 'zh-HK' : currentLang;
  uiState.lang = currentLang;
  vfx.setLanguage?.(currentLang);

  if (hudLangSwitcher) {
    hudLangSwitcher.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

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
}

function setLanguage(newLang) {
  const norm = normalizeLang(newLang);
  if (norm === currentLang) return;
  currentLang = norm;
  saveLang(currentLang);
  syncLangUi();
  updateHud(currentState);
  refreshActiveToast();
  setFooterMessage(t(currentLang, 'footer.status'));
  overlays.invalidate();
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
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

  if (state.fiestaFever) {
    hudStreakPill.classList.remove('hidden');
    hudStreakVal.textContent = t(currentLang, 'hud.fiestaFever', { streak: state.streak });
    hudBar.classList.add('fever-mode');
  } else if (state.streak >= 2) {
    hudStreakPill.classList.remove('hidden');
    hudStreakVal.textContent = t(currentLang, 'hud.streak', { streak: state.streak });
    hudBar.classList.remove('fever-mode');
  } else {
    hudStreakPill.classList.add('hidden');
    hudBar.classList.remove('fever-mode');
  }

  if (state.phase !== PHASES.PLAYING) {
    setMusicIntensity(0);
  } else if (state.fiestaFever) {
    setMusicIntensity(2);
  } else {
    setMusicIntensity(1);
  }

  syncHudAudioButtons();
}

function getEventAnchors(evt) {
  const lay = renderer.getLayout();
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
      // Anchor wrong-serve callout neatly below the counter ledge so it never overlaps speech bubbles or hats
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
        renderer.triggerBellRing(evt.slotIndex);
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
        renderer.triggerCustomerPop(evt.slotIndex, 'happy');
        const sub = currentLang === 'yue' ? (evt.praiseYue || '') : currentLang === 'en' ? (evt.praiseEn || '') : '';
        const tail = sub ? ` (${sub})` : '';
        setFooterMessage(`✨ ${evt.praiseEs}${tail} · +€${evt.totalEarned || evt.coins}`);
        break;
      }

      case EVENTS.ORDER_SERVED_WRONG: {
        renderer.triggerCustomerPop(evt.slotIndex, 'wrong');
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
  drainAndProcessEvents(currentState);
  updateHud(currentState);
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
  return res;
}

const overlays = createOverlays({
  overlayRoot,
  toastLayer,
  callbacks: {
    onAction(actionId) {
      dispatchAction(actionId);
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
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    },
    onToggleMusic() {
      unlockAudio();
      setMusicEnabled(!isMusicEnabled());
      playSelect();
      syncHudAudioButtons();
      overlays.invalidate();
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    },
    onToggleMute() {
      unlockAudio();
      const nextMuted = !isMuted();
      setMuted(nextMuted);
      if (nextMuted) stopSpeaking();
      syncHudAudioButtons();
      overlays.invalidate();
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    },
    onUiRefresh() {
      setAudioPaused(overlays.isModalOpen());
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    },
    onRestartCampaign() {
      unlockAudio();
      stopSpeaking();
      vfx.clear();
      sim.reset(1, { autoStart: true });
      currentState = sim.getState();
      drainAndProcessEvents(currentState);
      updateHud(currentState);
      overlays.invalidate();
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    },
  },
});

// HUD Language Switcher listener
hudLangSwitcher?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-lang]');
  if (!btn) return;
  unlockAudio();
  playSelect();
  setLanguage(btn.dataset.lang);
});

// HUD Button Listeners
btnCuaderno.addEventListener('click', () => {
  unlockAudio();
  playSelect();
  overlays.toggleModal('cuaderno');
  setAudioPaused(overlays.isModalOpen());
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
});

btnVoice.addEventListener('click', () => {
  unlockAudio();
  setVoiceEnabled(!isVoiceEnabled());
  if (!isVoiceEnabled()) stopSpeaking();
  playSelect();
  syncHudAudioButtons();
  overlays.invalidate();
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
});

btnMusic.addEventListener('click', () => {
  unlockAudio();
  setMusicEnabled(!isMusicEnabled());
  playSelect();
  syncHudAudioButtons();
  overlays.invalidate();
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
});

btnMute.addEventListener('click', () => {
  unlockAudio();
  const next = !isMuted();
  setMuted(next);
  if (next) stopSpeaking();
  syncHudAudioButtons();
  overlays.invalidate();
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
});

btnHelp.addEventListener('click', () => {
  unlockAudio();
  playSelect();
  overlays.toggleModal('help');
  setAudioPaused(overlays.isModalOpen());
  overlays.render(currentState, getAudioStateSnapshot(), currentLang);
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
  if (!hit || currentState.phase !== PHASES.PLAYING || overlays.isModalOpen()) {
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

function handleCanvasClick(hit) {
  if (!hit || currentState.phase !== PHASES.PLAYING || overlays.isModalOpen()) return;
  const lay = renderer.getLayout();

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

    case 'perdon': {
      dispatchAction({ type: ACTION_TYPES.RING_PERDON, slotIndex: hit.slotIndex });
      break;
    }

    case 'serve': {
      if (currentState.tray.length === 0) {
        setFooterMessage(`🍽 ${t(currentLang, 'reject.no_item_selected')}`);
        playServeError();
        return;
      }
      const firstItem = currentState.tray[0];
      const custAnchor = lay.anchors.customers[hit.slotIndex];
      if (firstItem && custAnchor) {
        renderer.triggerItemArc(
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
        renderer.triggerItemArc(hit.cx, hit.cy, lay.anchors.tray.x, lay.anchors.tray.y, hit.ingredientId, def.defaultTemp);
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

    case 'tray_slot': {
      if (hit.hasItem) {
        dispatchAction({ type: ACTION_TYPES.SELECT_TRAY_SLOT, index: hit.index });
      }
      break;
    }

    case 'tray_remove': {
      dispatchAction({ type: ACTION_TYPES.REMOVE_TRAY_ITEM, index: hit.index });
      break;
    }

    case 'plancha_slot': {
      const occ = currentState.plancha[hit.slotIndex];
      if (occ) {
        const slotAnchor = lay.anchors.plancha[hit.slotIndex];
        const res = dispatchAction({ type: ACTION_TYPES.TAKE_FROM_PLANCHA, slotIndex: hit.slotIndex });
        if (res.ok && occ.status !== 'burnt') {
          renderer.triggerItemArc(slotAnchor.x, slotAnchor.y, lay.anchors.tray.x, lay.anchors.tray.y, occ.item.ingredientId, TEMP_STATES.HOT);
        }
      } else {
        const sel = currentState.tray[currentState.selectedTrayIndex];
        const res = dispatchAction({ type: ACTION_TYPES.PLACE_ON_PLANCHA, slotIndex: hit.slotIndex });
        if (res.ok && sel) {
          const slotAnchor = lay.anchors.plancha[hit.slotIndex];
          renderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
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
          renderer.triggerItemArc(slotAnchor.x, slotAnchor.y, lay.anchors.tray.x, lay.anchors.tray.y, occ.item.ingredientId, TEMP_STATES.COLD);
        }
      } else {
        const sel = currentState.tray[currentState.selectedTrayIndex];
        const res = dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER, slotIndex: hit.slotIndex });
        if (res.ok && sel) {
          const slotAnchor = lay.anchors.cooler[hit.slotIndex];
          renderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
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
        renderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
      }
      break;
    }

    case 'quick_cooler': {
      const sel = currentState.tray[currentState.selectedTrayIndex];
      const freeSlot = currentState.cooler.findIndex((s) => s === null);
      const res = dispatchAction({ type: ACTION_TYPES.PLACE_IN_COOLER });
      if (res.ok && sel && freeSlot >= 0) {
        const slotAnchor = lay.anchors.cooler[freeSlot];
        renderer.triggerItemArc(lay.anchors.tray.x, lay.anchors.tray.y, slotAnchor.x, slotAnchor.y, sel.ingredientId, sel.temp);
      }
      break;
    }

    case 'clear_tray': {
      if (currentState.tray.length > 0) {
        dispatchAction({ type: ACTION_TYPES.CLEAR_TRAY });
      }
      break;
    }

    default:
      break;
  }
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  unlockAudio();
  if (currentState.phase !== PHASES.PLAYING || overlays.isModalOpen()) return;

  const { x, y } = getCanvasCoords(e);
  const hit = renderer.hitTest(x, y, currentState);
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
    handleCanvasClick(hit);
  }
});

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = getCanvasCoords(e);
  const hit = renderer.hitTest(x, y, currentState);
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
  if (!drag) return;

  const { x, y } = getCanvasCoords(e);
  const dropHit = renderer.hitTest(x, y, currentState);
  uiState.hoverHit = dropHit;
  updateCursor(dropHit);

  if (!drag.moved) {
    handleCanvasClick(drag.downHit);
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
  if (!uiState.dragState) canvas.style.cursor = 'default';
});

/* ==================== KEYBOARD SHORTCUTS ==================== */

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  unlockAudio();

  const key = e.key.toLowerCase();

  if (key === 'escape' || key === '?') {
    e.preventDefault();
    if (overlays.isModalOpen()) {
      overlays.closeModal();
    } else if (currentState.phase === PHASES.PLAYING) {
      overlays.openModal('help');
    }
    setAudioPaused(overlays.isModalOpen());
    overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    return;
  }

  if (key === 'c' && currentState.phase !== PHASES.TITLE) {
    e.preventDefault();
    overlays.toggleModal('cuaderno');
    setAudioPaused(overlays.isModalOpen());
    overlays.render(currentState, getAudioStateSnapshot(), currentLang);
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

  if (key === 'enter' && currentState.phase === PHASES.TITLE) {
    e.preventDefault();
    dispatchAction({ type: ACTION_TYPES.START_GAME });
    return;
  }

  if (currentState.phase !== PHASES.PLAYING || overlays.isModalOpen()) return;

  if (key >= '0' && key <= '9') {
    const idx = key === '0' ? 9 : Number(key) - 1;
    const ingId = INGREDIENT_IDS[idx];
    if (ingId) {
      const lay = renderer.getLayout();
      const ingRect = lay.ingredients[idx];
      const res = dispatchAction({ type: ACTION_TYPES.ADD_INGREDIENT, ingredientId: ingId });
      if (res.ok && ingRect) {
        renderer.triggerItemArc(ingRect.cx, ingRect.cy, lay.anchors.tray.x, lay.anchors.tray.y, ingId, INGREDIENTS[ingId].defaultTemp);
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
    if (currentState.tray.length > 0) {
      dispatchAction({ type: ACTION_TYPES.CLEAR_TRAY });
    }
  }
});

/* ==================== MAIN ANIMATION LOOP & GA BOOT ==================== */

function frameLoop(now) {
  const rawDt = Math.min(100, Math.max(0, now - lastFrameTime));
  lastFrameTime = now;
  uiState.nowMs = now;

  const isRunning =
    currentState.phase === PHASES.PLAYING &&
    !overlays.isModalOpen() &&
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
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
    }
  }

  const lay = renderer.getLayout();
  syncAudioFromState(currentState);
  vfx.emitAmbient(currentState, lay.anchors, rawDt);
  vfx.update(rawDt);
  renderer.render(currentState, uiState, rawDt, vfx);

  requestAnimationFrame(frameLoop);
}

window.addEventListener('resize', () => {
  renderer.resize();
});

document.addEventListener('visibilitychange', () => {
  setAudioPaused(document.hidden || overlays.isModalOpen());
});

// Initial Layout, Language Sync, First Paint & GA Readiness Handoff
syncLangUi();
setFooterMessage(t(currentLang, 'footer.status'));
renderer.resize();
updateHud(currentState);
overlays.render(currentState, getAudioStateSnapshot(), currentLang);
renderer.render(currentState, uiState, 16, vfx);

requestAnimationFrame(() => {
  mountGABridge(sim, {
    onStateChange(newState) {
      currentState = newState;
      drainAndProcessEvents(currentState);
      updateHud(currentState);
      overlays.invalidate();
      overlays.render(currentState, getAudioStateSnapshot(), currentLang);
      renderer.render(currentState, uiState, 16, vfx);
    },
  });
  lastFrameTime = performance.now();
  requestAnimationFrame(frameLoop);
});
