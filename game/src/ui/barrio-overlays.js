/**
 * Barrio del Sol — 16-Bit Pixel Overlays
 * Mini Create-a-Sim Avatar Customizer & Spanish World Object Inspector Card.
 */

import {
  AVATAR_SKIN_TONES,
  AVATAR_HAIR_STYLES,
  AVATAR_HAIR_COLORS,
  AVATAR_SHIRT_COLORS,
  getAvatarPreviewDataUrl,
  getBarrioSpriteDataUrl,
} from '../world/barrio-sprites.js';
import { getObjectById } from '../world/barrio-map.js';
import { MIN_SHIFT_ENERGY } from '../world/life-state.js';
import { normalizeLang } from '../data/i18n.js';
import { bt, getBarrioObjectCopy } from '../data/barrio-i18n.js';

const FACINGS = ['down', 'left', 'up', 'right'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createBarrioOverlays({ overlayRoot, callbacks }) {
  let mode = null; // null | 'cas' | 'inspect'
  let casDraft = null;
  let casFacingIdx = 0;
  let casIsEdit = false;
  let inspectData = null; // { objectId, newlyStamped }
  let lastSig = '';

  function isOpen() {
    return mode !== null;
  }

  function getMode() {
    return mode;
  }

  function openCreateASim(currentAvatar, { isEdit = false } = {}) {
    mode = 'cas';
    casIsEdit = isEdit;
    casFacingIdx = 0;
    casDraft = {
      name: currentAvatar?.name || 'Sol',
      skin: currentAvatar?.skin ?? 1,
      hair: currentAvatar?.hair ?? 0,
      hairColor: currentAvatar?.hairColor ?? 0,
      shirtColor: currentAvatar?.shirtColor ?? 0,
    };
    inspectData = null;
    lastSig = '';
  }

  function openInspector(objectId, { newlyStamped = false } = {}) {
    mode = 'inspect';
    inspectData = { objectId, newlyStamped };
    lastSig = '';
  }

  function close() {
    if (mode !== null) {
      mode = null;
      inspectData = null;
      lastSig = '';
    }
  }

  function renderCreateASim(lang) {
    const facing = FACINGS[casFacingIdx % FACINGS.length];
    const previewUrl = getAvatarPreviewDataUrl(casDraft, 6, { facing, walkFrame: 0 });

    const skinSwatches = AVATAR_SKIN_TONES.map((s, idx) => `
      <button type="button" class="cas-swatch ${casDraft.skin === idx ? 'active' : ''}" data-cas-skin="${idx}" title="${escapeHtml(s.label)}" style="background:${s.base};"></button>
    `).join('');

    const hairStyleBtns = AVATAR_HAIR_STYLES.map((styleId, idx) => `
      <button type="button" class="cas-pill ${casDraft.hair === idx ? 'active' : ''}" data-cas-hair="${idx}">
        ${escapeHtml(bt(lang, `cas.hair.${styleId}`))}
      </button>
    `).join('');

    const hairColorSwatches = AVATAR_HAIR_COLORS.map((c, idx) => `
      <button type="button" class="cas-swatch ${casDraft.hairColor === idx ? 'active' : ''}" data-cas-haircolor="${idx}" title="${escapeHtml(c.label)}" style="background:${c.base};"></button>
    `).join('');

    const shirtSwatches = AVATAR_SHIRT_COLORS.map((c, idx) => `
      <button type="button" class="cas-swatch ${casDraft.shirtColor === idx ? 'active' : ''}" data-cas-shirt="${idx}" title="${escapeHtml(c.label)}" style="background:${c.base};"></button>
    `).join('');

    overlayRoot.className = 'overlay-root active';
    overlayRoot.innerHTML = `
      <div class="card card-cas">
        <div class="tile-strip"></div>
        <div class="title-crest" style="margin-bottom:10px;">
          <div class="title-badge">${escapeHtml(bt(lang, 'cas.badge'))}</div>
          <h2 class="title-main" style="font-size:clamp(22px,3.4vw,30px);">${escapeHtml(bt(lang, 'cas.title'))}</h2>
          <p class="title-sub" style="font-size:13px;">${escapeHtml(bt(lang, 'cas.subtitle'))}</p>
        </div>

        <div class="cas-layout">
          <div class="cas-preview-col">
            <div class="cas-stage">
              ${previewUrl ? `<img src="${previewUrl}" alt="Avatar Preview" class="cas-avatar-img" />` : ''}
            </div>
            <div class="cas-turn-row">
              <button type="button" class="btn btn-ghost btn-sm" data-cas-turn="-1" aria-label="Turn Left">◀</button>
              <span class="cas-name-preview">${escapeHtml(casDraft.name || 'Sol')}</span>
              <button type="button" class="btn btn-ghost btn-sm" data-cas-turn="1" aria-label="Turn Right">▶</button>
            </div>
          </div>

          <div class="cas-controls-col">
            <label class="cas-row">
              <span class="cas-label">${escapeHtml(bt(lang, 'cas.nameLabel'))}</span>
              <input type="text" id="cas-name-input" class="cas-input" maxlength="14" value="${escapeHtml(casDraft.name)}" placeholder="${escapeHtml(bt(lang, 'cas.namePlaceholder'))}" />
            </label>

            <div class="cas-row">
              <span class="cas-label">${escapeHtml(bt(lang, 'cas.skinLabel'))}</span>
              <div class="cas-swatches">${skinSwatches}</div>
            </div>

            <div class="cas-row">
              <span class="cas-label">${escapeHtml(bt(lang, 'cas.hairStyleLabel'))}</span>
              <div class="cas-pills">${hairStyleBtns}</div>
            </div>

            <div class="cas-row">
              <span class="cas-label">${escapeHtml(bt(lang, 'cas.hairColorLabel'))}</span>
              <div class="cas-swatches">${hairColorSwatches}</div>
            </div>

            <div class="cas-row">
              <span class="cas-label">${escapeHtml(bt(lang, 'cas.shirtLabel'))}</span>
              <div class="cas-swatches">${shirtSwatches}</div>
            </div>
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="btn-cas-confirm" data-cas-confirm="1">
            ${escapeHtml(bt(lang, casIsEdit ? 'cas.saveBtn' : 'cas.enterBtn'))}
          </button>
          ${casIsEdit ? `<button type="button" class="btn btn-ghost" data-barrio-close="1">${escapeHtml(bt(lang, 'inspect.closeBtn'))}</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderInspector(lifeState, lang) {
    const obj = getObjectById(inspectData.objectId);
    if (!obj) {
      close();
      return;
    }
    const copy = getBarrioObjectCopy(lang, obj.id);
    const spriteUrl = getBarrioSpriteDataUrl(obj.spriteKey, 3);
    const isComingSoon = obj.id === 'apartment_door' || obj.id === 'tienda_door' || obj.id === 'street_sign_east';
    const energy = lifeState.needs?.energy ?? 100;
    const lowEnergy = obj.id === 'mercado_stall' && energy < MIN_SHIFT_ENERGY;

    let actionBtnHtml = '';
    if (obj.id === 'mercado_stall') {
      actionBtnHtml = lowEnergy
        ? `<button type="button" class="btn btn-gold" disabled>⚡ ${escapeHtml(bt(lang, 'inspect.lowEnergyWarn', { energy }))}</button>`
        : `<button type="button" class="btn btn-primary" id="btn-barrio-open-stall" data-barrio-act="open_stall">${escapeHtml(copy.actionLabel)} · ${escapeHtml(bt(lang, 'hud.shiftDay', { day: lifeState.stallDay }))}</button>`;
    } else if (obj.id === 'plaza_bench_1' || obj.id === 'plaza_bench_2') {
      actionBtnHtml = `<button type="button" class="btn btn-primary" data-barrio-act="rest_bench">${escapeHtml(copy.actionLabel)}</button>`;
    } else if (obj.id === 'tapa_cart_snack') {
      actionBtnHtml = `<button type="button" class="btn btn-primary" data-barrio-act="quick_snack">${escapeHtml(copy.actionLabel)}</button>`;
    } else if (obj.id === 'apartment_door') {
      actionBtnHtml = `<button type="button" class="btn btn-gold" data-barrio-act="apartment_rest">${escapeHtml(copy.actionLabel)}</button>`;
    } else if (obj.id === 'plaza_fountain') {
      actionBtnHtml = `<button type="button" class="btn btn-secondary" data-barrio-act="fountain_refresh">${escapeHtml(copy.actionLabel)}</button>`;
    }

    overlayRoot.className = 'overlay-root active';
    overlayRoot.innerHTML = `
      <div class="card card-compact card-inspect">
        <div class="tile-strip"></div>
        <div class="inspect-head">
          <div class="inspect-sprite-box">
            ${spriteUrl ? `<img src="${spriteUrl}" alt="" class="inspect-sprite-img" />` : '☀'}
          </div>
          <div class="inspect-titles">
            <div class="inspect-badges">
              ${inspectData.newlyStamped ? `<span class="inspect-chip good">${escapeHtml(bt(lang, 'inspect.stampedBadge'))}</span>` : ''}
              ${isComingSoon ? `<span class="inspect-chip soon">${escapeHtml(bt(lang, 'inspect.comingSoonBadge'))}</span>` : ''}
            </div>
            <h2 class="inspect-title-es">${escapeHtml(copy.titleEs)}</h2>
            ${lang !== 'es' && copy.title !== copy.titleEs ? `<div class="inspect-title-loc">${escapeHtml(copy.title)}</div>` : ''}
          </div>
        </div>

        <div class="inspect-spanish-box">
          <div class="inspect-spanish-line">«${escapeHtml(copy.spanishLine)}»</div>
          <button type="button" class="speak-mini-btn" data-barrio-speak="${escapeHtml(copy.spanishLine)}">
            ${escapeHtml(bt(lang, 'inspect.listenBtn'))}
          </button>
        </div>

        ${lang !== 'es' && copy.meaning ? `<div class="inspect-meaning">💡 ${escapeHtml(copy.meaning)}</div>` : ''}
        <p class="inspect-desc">${escapeHtml(copy.desc)}</p>

        ${
          obj.id === 'mercado_stall' && !lowEnergy
            ? `<div class="inspect-ready-note">☀ ${escapeHtml(bt(lang, 'inspect.shiftReady', { day: lifeState.stallDay }))}</div>`
            : ''
        }

        <div class="btn-row">
          ${actionBtnHtml}
          <button type="button" class="btn btn-ghost" data-barrio-close="1">${escapeHtml(bt(lang, 'inspect.closeBtn'))}</button>
        </div>
      </div>
    `;
  }

  function render(lifeState, rawLang = 'en') {
    if (!overlayRoot || !mode) return false;
    const lang = normalizeLang(rawLang);
    const sig = JSON.stringify({
      mode,
      casDraft,
      casFacingIdx,
      casIsEdit,
      inspectData,
      energy: lifeState?.needs?.energy,
      coins: lifeState?.coins,
      stallDay: lifeState?.stallDay,
      lang,
    });
    if (sig === lastSig) return true;
    lastSig = sig;

    if (mode === 'cas') {
      renderCreateASim(lang);
      return true;
    }
    if (mode === 'inspect') {
      renderInspector(lifeState, lang);
      return true;
    }
    return false;
  }

  // Event listeners scoped safely via data attributes
  overlayRoot.addEventListener('input', (e) => {
    if (mode !== 'cas') return;
    if (e.target && e.target.id === 'cas-name-input') {
      casDraft.name = e.target.value.slice(0, 14);
      const preview = overlayRoot.querySelector('.cas-name-preview');
      if (preview) preview.textContent = casDraft.name.trim() || 'Sol';
    }
  });

  overlayRoot.addEventListener('click', (e) => {
    if (!mode) return;
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.barrioClose) {
      close();
      callbacks.onClose?.();
      return;
    }

    if (btn.dataset.barrioSpeak) {
      callbacks.onSpeak?.(btn.dataset.barrioSpeak);
      return;
    }

    if (mode === 'cas') {
      if (btn.dataset.casSkin !== undefined) {
        casDraft.skin = Number(btn.dataset.casSkin);
        callbacks.onTickSound?.();
        callbacks.onRefresh?.();
        return;
      }
      if (btn.dataset.casHair !== undefined) {
        casDraft.hair = Number(btn.dataset.casHair);
        callbacks.onTickSound?.();
        callbacks.onRefresh?.();
        return;
      }
      if (btn.dataset.casHaircolor !== undefined) {
        casDraft.hairColor = Number(btn.dataset.casHaircolor);
        callbacks.onTickSound?.();
        callbacks.onRefresh?.();
        return;
      }
      if (btn.dataset.casShirt !== undefined) {
        casDraft.shirtColor = Number(btn.dataset.casShirt);
        callbacks.onTickSound?.();
        callbacks.onRefresh?.();
        return;
      }
      if (btn.dataset.casTurn !== undefined) {
        casFacingIdx = (casFacingIdx + Number(btn.dataset.casTurn) + FACINGS.length) % FACINGS.length;
        callbacks.onTickSound?.();
        callbacks.onRefresh?.();
        return;
      }
      if (btn.dataset.casConfirm) {
        const cleanName = (casDraft.name || '').trim() || 'Sol';
        const finalAvatar = { ...casDraft, name: cleanName };
        close();
        callbacks.onConfirmAvatar?.(finalAvatar);
        return;
      }
    }

    if (mode === 'inspect' && btn.dataset.barrioAct) {
      const act = btn.dataset.barrioAct;
      const objId = inspectData?.objectId;
      close();
      callbacks.onObjectAction?.(objId, act);
    }
  });

  return {
    isOpen,
    getMode,
    openCreateASim,
    openInspector,
    close,
    render,
    invalidate() {
      lastSig = '';
    },
  };
}
