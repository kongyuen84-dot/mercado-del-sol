/**
 * Mercado del Sol — Cozy 16-Bit Trilingual UI Overlays (EN / 粵語 / ES)
 * Title Screen with Language Switcher, Day Intro Toast, End-of-Day Upgrade Shop,
 * Interactive Cuaderno del Mercado, Pause/Controls Help, Victory & Retry screens.
 */

import {
  PHASES,
  UPGRADES,
  UPGRADE_IDS,
} from '../engine/contract.js';
import { CUADERNO_GLOSSARY } from '../data/spanish-curriculum.js';
import {
  LANGUAGES,
  LANGUAGE_LABELS,
  LANGUAGE_NAMES,
  normalizeLang,
  t,
  getDayMeta,
  getUpgradeMeta,
  getCuadernoEntry,
} from '../data/i18n.js';
import { bt } from '../data/barrio-i18n.js';
import { getSpriteDataUrl } from '../render/pixel-sprites.js';

const UPGRADE_ICONS = {
  faster_plancha: '🔥',
  extra_tray: '🍽',
  auto_ice: '❄️',
  fiesta_guitar: '🎸',
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createOverlays({ overlayRoot, toastLayer, callbacks }) {
  let activeModal = null; // null | 'cuaderno' | 'help'
  let shopTab = 'shop'; // 'shop' | 'cuaderno'
  let toastTimer = null;
  let lastRenderSignature = '';

  function showToast(title, subtitle = '', tone = 'info', durationMs = 3400) {
    if (!toastLayer) return;
    if (toastTimer) clearTimeout(toastTimer);
    const cls = tone === 'success' || tone === 'good' ? 'good' : tone === 'warn' || tone === 'error' ? 'warn' : '';
    toastLayer.innerHTML = `
      <div class="toast-banner ${cls}">
        <div class="toast-title">${escapeHtml(title)}</div>
        ${subtitle ? `<div class="toast-sub">${escapeHtml(subtitle)}</div>` : ''}
      </div>
    `;
    toastTimer = setTimeout(() => {
      toastLayer.innerHTML = '';
      toastTimer = null;
    }, durationMs);
  }

  function isModalOpen() {
    return activeModal !== null;
  }

  function openModal(modalName) {
    activeModal = modalName;
    lastRenderSignature = '';
  }

  function closeModal() {
    if (activeModal !== null) {
      activeModal = null;
      lastRenderSignature = '';
    }
  }

  function toggleModal(modalName) {
    if (activeModal === modalName) {
      closeModal();
    } else {
      openModal(modalName);
    }
  }

  function buildCuadernoHtml(state, lang) {
    const discoveredKeys = new Set((state.cuaderno || []).map((e) => e.key || e.id));
    const dayKeys = new Set(state.dayVocabKeys || []);
    const allEntries = Object.values(CUADERNO_GLOSSARY);

    const sorted = [...allEntries].sort((a, b) => {
      const da = discoveredKeys.has(a.key) ? (dayKeys.has(a.key) ? 2 : 1) : 0;
      const db = discoveredKeys.has(b.key) ? (dayKeys.has(b.key) ? 2 : 1) : 0;
      return db - da;
    });

    const foundCount = discoveredKeys.size;
    const totalCount = allEntries.length;

    const cards = sorted
      .map((raw) => {
        const entry = getCuadernoEntry(lang, raw);
        const discovered = discoveredKeys.has(entry.key);
        if (!discovered) {
          const lockedMsg = entry.category === 'casa'
            ? t(lang, 'cuaderno.lockedCasa')
            : entry.category === 'barrio'
              ? t(lang, 'cuaderno.lockedBarrio')
              : t(lang, 'cuaderno.lockedDesc');
          return `
            <div class="stamp-card">
              <div class="stamp-top">
                <span class="stamp-es">???</span>
                <span class="stamp-en">${escapeHtml(entry.categoryLabel)}</span>
              </div>
              <div class="stamp-ex">${escapeHtml(lockedMsg)}</div>
            </div>
          `;
        }
        return `
          <div class="stamp-card discovered">
            <div class="stamp-top">
              <div>
                <div class="stamp-es">${escapeHtml(entry.spanish)}</div>
                ${lang !== 'es' ? `<div class="stamp-en">${escapeHtml(entry.meaning)}</div>` : ''}
              </div>
              <button type="button" class="speak-mini-btn" data-speak="${escapeHtml(entry.exampleEs || entry.spanish)}">
                ${escapeHtml(t(lang, 'cuaderno.listenBtn'))}
              </button>
            </div>
            ${entry.note ? `<div class="stamp-note">${escapeHtml(entry.note)}</div>` : ''}
            <div class="stamp-ex">«${escapeHtml(entry.exampleEs)}»</div>
          </div>
        `;
      })
      .join('');

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12.5px;color:#5c4030;font-weight:800;flex-wrap:wrap;gap:6px;">
        <span>${escapeHtml(t(lang, 'cuaderno.progress', { found: foundCount, total: totalCount }))}</span>
        <span>${escapeHtml(t(lang, 'cuaderno.listenHint'))}</span>
      </div>
      <div class="cuaderno-list">${cards}</div>
    `;
  }

  function buildUpgradesHtml(state, lang) {
    const coins = state.coins || 0;
    const owned = state.upgrades || {};

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px;font-weight:800;color:#5c4030;flex-wrap:wrap;gap:6px;">
        <span>${escapeHtml(t(lang, 'shop.intro'))}</span>
        <span style="background:#fff2b2;border:2.5px solid #2b1810;padding:2px 9px;border-radius:2px;color:#5c3700;">🪙 ${escapeHtml(t(lang, 'shop.available', { coins }))}</span>
      </div>
      <div class="upgrade-grid">
        ${UPGRADE_IDS.map((id) => {
          const up = UPGRADES[id];
          const meta = getUpgradeMeta(lang, id);
          const isOwned = Boolean(owned[id]);
          const canAfford = coins >= up.cost;
          const showSpanishSub = lang !== 'es' && up.nameEs !== meta.name;
          const spriteUrl = getSpriteDataUrl(id, 2);
          const iconHtml = spriteUrl
            ? `<img src="${spriteUrl}" alt="" width="28" height="28" style="image-rendering:pixelated;display:block;" />`
            : (UPGRADE_ICONS[id] || '⭐');
          return `
            <div class="upgrade-card ${isOwned ? 'owned' : ''}">
              <div class="upgrade-head">
                <div class="upgrade-icon">${iconHtml}</div>
                <div>
                  <div class="upgrade-name">${escapeHtml(meta.name)}</div>
                  ${showSpanishSub ? `<div class="upgrade-sub">${escapeHtml(up.nameEs)}</div>` : ''}
                </div>
              </div>
              <p class="upgrade-desc">${escapeHtml(meta.desc)}</p>
              <div class="upgrade-foot">
                <span style="font-weight:900;font-size:13px;color:${isOwned ? '#2f5e34' : '#8e311d'};">
                  ${isOwned ? escapeHtml(t(lang, 'shop.installed')) : `🪙 €${up.cost}`}
                </span>
                ${
                  isOwned
                    ? `<button type="button" class="btn btn-ghost btn-sm" disabled>${escapeHtml(t(lang, 'shop.bought'))}</button>`
                    : `<button type="button" class="btn btn-gold btn-sm" data-ga-action="upgrade-${id}" data-action="upgrade-${id}" ${canAfford ? '' : 'disabled'}>${escapeHtml(t(lang, 'shop.buy'))}</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderTitle(audioState, lang, savedMeta = {}) {
    overlayRoot.className = 'overlay-root active title-mode';
    const langPills = LANGUAGES.map((code) => `
      <button type="button" class="title-lang-btn ${lang === code ? 'active' : ''}" data-set-lang="${code}" aria-pressed="${lang === code}">
        ${escapeHtml(LANGUAGE_LABELS[code])} · ${escapeHtml(LANGUAGE_NAMES[code])}
      </button>
    `).join('');

    const hasSave = Boolean(savedMeta.hasSave);
    const playLabel = hasSave
      ? bt(lang, 'title.continuePlay', { name: savedMeta.name || 'Sol' })
      : bt(lang, 'title.playNow');

    overlayRoot.innerHTML = `
      <div class="card card-compact card-title-clean">
        <div class="tile-strip"></div>
        <div class="title-crest" style="margin-bottom:10px;">
          <div class="title-badge">${escapeHtml(t(lang, 'title.badge'))}</div>
          <h1 class="title-main">Mercado del Sol</h1>
          <p class="title-sub">${escapeHtml(bt(lang, 'title.barrioHint'))}</p>
        </div>

        <div class="title-lang-bar">
          <div class="title-lang-pills">${langPills}</div>
        </div>

        <div class="btn-row" style="margin-top:14px;">
          <button type="button" class="btn btn-primary btn-hero-play" id="btn-explore-barrio" data-ui="explore-barrio">
            ${escapeHtml(playLabel)}
          </button>
        </div>

        <div class="btn-row" style="margin-top:10px;gap:8px;">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-customize-title" data-ui="customize-look">
            🎨 ${escapeHtml(bt(lang, 'title.customizeBtn'))}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-start-game" data-ga-action="start-game" data-action="start-game">
            🥘 ${escapeHtml(bt(lang, 'title.quickShiftBtn'))}
          </button>
        </div>

        <div class="audio-toggles">
          <button type="button" class="toggle-chip ${audioState.voice ? 'on' : ''}" data-ui="toggle-voice">
            🗣 ${escapeHtml(t(lang, 'title.voiceLabel'))}: ${escapeHtml(audioState.voice ? t(lang, 'title.on') : t(lang, 'title.off'))}
          </button>
          <button type="button" class="toggle-chip ${audioState.music ? 'on' : ''}" data-ui="toggle-music">
            🎸 ${escapeHtml(t(lang, 'title.musicLabel'))}: ${escapeHtml(audioState.music ? t(lang, 'title.on') : t(lang, 'title.off'))}
          </button>
          <button type="button" class="toggle-chip ${!audioState.muted ? 'on' : ''}" data-ui="toggle-mute">
            ${audioState.muted ? `🔇 ${escapeHtml(t(lang, 'title.mutedLabel'))}` : `🔊 ${escapeHtml(t(lang, 'title.soundLabel'))}: ${escapeHtml(t(lang, 'title.on'))}`}
          </button>
        </div>
      </div>
    `;
  }

  function renderDayComplete(state, isVictory, lang) {
    const nextMeta = state.day < 5 ? getDayMeta(lang, state.day + 1) : null;
    overlayRoot.className = 'overlay-root active';
    overlayRoot.innerHTML = `
      <div class="card card-wide">
        <div class="tile-strip"></div>
        <div class="title-crest" style="margin-bottom:6px;">
          <div class="title-badge" style="margin-bottom:4px;">
            ${isVictory ? escapeHtml(t(lang, 'day.victoryBadge')) : escapeHtml(t(lang, 'day.completeBadge', { day: state.day }))}
          </div>
          <h2 class="title-main" style="font-size:clamp(22px,3vw,29px);">
            ${isVictory ? escapeHtml(t(lang, 'day.victoryTitle')) : escapeHtml(t(lang, 'day.completeTitle'))}
          </h2>
          <p class="title-sub" style="margin-top:3px;font-size:13px;">
            ${
              isVictory
                ? escapeHtml(t(lang, 'day.victorySub'))
                : nextMeta
                  ? escapeHtml(t(lang, 'day.nextChallenge', { title: nextMeta.title, subtitle: nextMeta.subtitle }))
                  : escapeHtml(t(lang, 'day.endlessSub'))
            }
          </p>
        </div>

        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-val">${state.ordersServedDay}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statOrders'))}</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">€${state.dayCoinsEarned}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statCoins'))}</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">€${state.dayTipsEarned}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statTips'))}</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">🔥 ${state.bestStreakDay}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statStreak'))}</div>
          </div>
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${shopTab === 'shop' ? 'active' : ''}" data-tab="shop">
            ${escapeHtml(t(lang, 'day.tabShop'))}
          </button>
          <button type="button" class="tab-btn ${shopTab === 'cuaderno' ? 'active' : ''}" data-tab="cuaderno">
            ${escapeHtml(t(lang, 'day.tabCuaderno', { count: (state.cuaderno || []).length }))}
          </button>
        </div>

        <div>
          ${shopTab === 'shop' ? buildUpgradesHtml(state, lang) : buildCuadernoHtml(state, lang)}
        </div>

        <div class="btn-row">
          ${
            isVictory
              ? `
                <button type="button" class="btn btn-primary" data-ga-action="start-endless" data-action="start-endless">
                  ${escapeHtml(t(lang, 'day.startEndlessBtn'))}
                </button>
                <button type="button" class="btn btn-secondary" data-ui="return-barrio">
                  ${escapeHtml(bt(lang, 'hud.returnToBarrio'))}
                </button>
                <button type="button" class="btn btn-ghost" data-ui="restart-campaign">
                  ↻ ${escapeHtml(t(lang, 'day.restartBtn'))}
                </button>
              `
              : `
                <button type="button" class="btn btn-primary" data-ga-action="next-day" data-action="next-day">
                  ${escapeHtml(t(lang, 'day.startNextBtn', { day: state.day + 1 }))}
                </button>
                <button type="button" class="btn btn-secondary" data-ui="return-barrio">
                  ${escapeHtml(bt(lang, 'hud.returnToBarrio'))}
                </button>
              `
          }
        </div>
      </div>
    `;
  }

  function renderDayFailed(state, lang) {
    overlayRoot.className = 'overlay-root active';
    overlayRoot.innerHTML = `
      <div class="card card-compact">
        <div class="tile-strip"></div>
        <div class="title-crest">
          <div class="title-badge" style="background:#9e1c20;">${escapeHtml(t(lang, 'day.failedBadge'))}</div>
          <h2 class="title-main" style="font-size:28px;">${escapeHtml(t(lang, 'day.failedTitle'))}</h2>
          <p class="title-sub">${escapeHtml(t(lang, 'day.failedSub'))}</p>
        </div>

        <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);">
          <div class="stat-box">
            <div class="stat-val">${state.ordersServedDay}/${state.targetOrders}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statOrders'))}</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">€${state.dayCoinsEarned}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statCoins'))}</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">🔥 ${state.bestStreakDay}</div>
            <div class="stat-lbl">${escapeHtml(t(lang, 'day.statStreak'))}</div>
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-ga-action="retry-day" data-action="retry-day">
            ${escapeHtml(t(lang, 'day.retryBtn', { day: state.day }))}
          </button>
          <button type="button" class="btn btn-secondary" data-ui="return-barrio">
            ${escapeHtml(bt(lang, 'hud.returnToBarrio'))}
          </button>
          <button type="button" class="btn btn-ghost" data-ui="open-cuaderno">
            📖 ${escapeHtml(t(lang, 'hud.cuaderno'))}
          </button>
        </div>
      </div>
    `;
  }

  function renderCuadernoModal(state, lang, inBarrio = false) {
    const closeLabel = inBarrio ? t(lang, 'cuaderno.backToBarrio') : t(lang, 'cuaderno.closeBtn');
    overlayRoot.className = 'overlay-root active';
    overlayRoot.innerHTML = `
      <div class="card card-wide">
        <div class="tile-strip"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <h2 class="title-main" style="font-size:25px;">📖 ${escapeHtml(t(lang, 'cuaderno.title'))}</h2>
            <p class="title-sub" style="margin-top:2px;font-size:12.5px;">${escapeHtml(t(lang, 'cuaderno.subtitle'))}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-ui="close-modal">✕ ${escapeHtml(closeLabel)}</button>
        </div>
        ${buildCuadernoHtml(state, lang)}
      </div>
    `;
  }

  function renderHelpModal(state, lang) {
    const meta = getDayMeta(lang, state.day);
    overlayRoot.className = 'overlay-root active';
    overlayRoot.innerHTML = `
      <div class="card card-compact">
        <div class="tile-strip"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">
          <div>
            <h2 class="title-main" style="font-size:24px;">⏸ ${escapeHtml(t(lang, 'help.title'))}</h2>
            <p class="title-sub" style="margin-top:2px;font-size:12.5px;">${escapeHtml(meta.title)}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-ui="close-modal">▶</button>
        </div>

        <div class="controls-grid">
          <div class="control-row"><span>${escapeHtml(t(lang, 'footer.keyIngredients'))}</span><kbd>1–0 / Click</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'footer.keyPlancha'))} (🔥)</span><kbd>P / Click</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'footer.keyCooler'))} (❄️)</span><kbd>F / Click</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'footer.keyServe'))} (1 / 2 / 3)</span><kbd>Q / W / E</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'station.perdon'))}</span><kbd>B / 🔔</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'station.trash'))}</span><kbd>Backspace</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'station.serveHere'))} / ${escapeHtml(t(lang, 'station.serveToGo'))}</span><kbd>T / Click</kbd></div>
          <div class="control-row"><span>${escapeHtml(t(lang, 'hud.cuaderno'))}</span><kbd>C</kbd></div>
        </div>

        <div class="tips-list">
          <p>${escapeHtml(t(lang, 'help.tip1'))}</p>
          <p>${escapeHtml(t(lang, 'help.tip2'))}</p>
          <p>${escapeHtml(t(lang, 'help.tip3'))}</p>
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-ui="close-modal">${escapeHtml(t(lang, 'help.resumeBtn'))}</button>
          <button type="button" class="btn btn-ghost" data-ui="restart-campaign">${escapeHtml(t(lang, 'help.restartBtn'))}</button>
        </div>
      </div>
    `;
  }

  function render(state, audioState = { voice: true, music: true, muted: false }, rawLang = 'en', opts = {}) {
    if (!overlayRoot || !state) return;
    const lang = normalizeLang(rawLang);
    const inBarrio = Boolean(opts.inBarrio);
    const savedMeta = opts.savedMeta || {};

    const sig = JSON.stringify({
      phase: state.phase,
      day: state.day,
      coins: state.coins,
      upgrades: state.upgrades,
      cuadernoLen: state.cuaderno?.length || 0,
      activeModal,
      shopTab,
      audioState,
      lang,
      inBarrio,
      savedMeta,
    });
    if (sig === lastRenderSignature) return;
    lastRenderSignature = sig;

    if (activeModal === 'cuaderno') {
      renderCuadernoModal(state, lang, inBarrio);
      return;
    }
    if (activeModal === 'help') {
      renderHelpModal(state, lang);
      return;
    }

    if (state.phase === PHASES.TITLE) {
      renderTitle(audioState, lang, savedMeta);
    } else if (state.phase === PHASES.DAY_COMPLETE) {
      renderDayComplete(state, false, lang);
    } else if (state.phase === PHASES.CAMPAIGN_WON) {
      renderDayComplete(state, true, lang);
    } else if (state.phase === PHASES.DAY_FAILED) {
      renderDayFailed(state, lang);
    } else {
      overlayRoot.className = 'overlay-root';
      overlayRoot.innerHTML = '';
    }
  }

  // Delegated click listener for all overlay buttons
  overlayRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const newLang = btn.dataset.setLang;
    if (newLang) {
      lastRenderSignature = '';
      callbacks.onSetLang?.(newLang);
      return;
    }

    const speakText = btn.dataset.speak;
    if (speakText) {
      callbacks.onSpeak?.(speakText);
      return;
    }

    const tab = btn.dataset.tab;
    if (tab) {
      shopTab = tab;
      lastRenderSignature = '';
      callbacks.onUiRefresh?.();
      return;
    }

    const action = btn.dataset.action;
    if (action) {
      if (action === 'next-day' || action === 'start-endless' || action === 'retry-day' || action === 'start-game') {
        shopTab = 'shop';
        activeModal = null;
      }
      callbacks.onAction?.(action);
      return;
    }

    const uiCmd = btn.dataset.ui;
    if (uiCmd === 'explore-barrio') callbacks.onExploreBarrio?.();
    else if (uiCmd === 'customize-look') callbacks.onCustomizeLook?.();
    else if (uiCmd === 'return-barrio') callbacks.onReturnToBarrio?.();
    else if (uiCmd === 'toggle-voice') callbacks.onToggleVoice?.();
    else if (uiCmd === 'toggle-music') callbacks.onToggleMusic?.();
    else if (uiCmd === 'toggle-mute') callbacks.onToggleMute?.();
    else if (uiCmd === 'close-modal') {
      closeModal();
      callbacks.onUiRefresh?.();
    } else if (uiCmd === 'open-cuaderno') {
      openModal('cuaderno');
      callbacks.onUiRefresh?.();
    } else if (uiCmd === 'restart-campaign') {
      closeModal();
      shopTab = 'shop';
      callbacks.onRestartCampaign?.();
    }
  });

  return {
    render,
    showToast,
    isModalOpen,
    openModal,
    closeModal,
    toggleModal,
    invalidate() {
      lastRenderSignature = '';
    },
  };
}
