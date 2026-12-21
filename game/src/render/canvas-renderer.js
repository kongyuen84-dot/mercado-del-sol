/**
 * Mercado del Sol — Cozy 16-Bit Pixel-Art Plaza & Tactile Kitchen Renderer
 * Uses offscreen-cached sprites from pixel-sprites.js, integer pixel snapping,
 * imageSmoothingEnabled = false, and live EN / 粵語 / ES localization from i18n.js.
 */

import {
  INGREDIENTS,
  INGREDIENT_IDS,
  MODIFIERS,
  MODIFIER_IDS,
  TEMP_STATES,
  SIZES,
  SERVING_STYLES,
  HINT_LEVELS,
} from '../engine/contract.js';
import {
  normalizeLang,
  t,
  getIngredientLabel,
  getModifierLabel,
  getSizeLabel,
  getTempLabel,
  getCustomerRole,
  getOrderGloss,
} from '../data/i18n.js';
import {
  drawPixelSprite,
  drawFoodPixelSprite,
  drawPatronSprite,
  drawTiledPattern,
  drawPixelBox,
  prebakeAllSprites,
} from './pixel-sprites.js';

const HOTKEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const FONT_CJK = '"PingFang HK", "Microsoft JhengHei", "Noto Sans TC", "Trebuchet MS", "Segoe UI", sans-serif';

function pointInRect(px, py, r) {
  return r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function snap(v) {
  return Math.round(v);
}

const COMPACT_MOD_LABELS = Object.freeze({
  en: { leche: 'Milk', azucar: 'Sugar', hielo: 'Ice', cebolla: 'Onion', salsa_picante: 'Spicy', aceite: 'Oil' },
  yue: { leche: '鮮奶', azucar: '糖', hielo: '冰', cebolla: '洋蔥', salsa_picante: '辣醬', aceite: '橄欖油' },
  es: { leche: 'leche', azucar: 'azúcar', hielo: 'hielo', cebolla: 'cebolla', salsa_picante: 'picante', aceite: 'aceite' },
});

/**
 * CJK-aware text wrapper (wraps both space-delimited Latin/Spanish and CJK characters cleanly).
 * Supports a narrower first line (e.g., to clear the top-right speaker button without squeezing lines 2+).
 */
function wrapText(ctx, text, maxWidth, maxLines = 3, firstLineMaxWidth = maxWidth) {
  const str = String(text || '').trim();
  if (!str) return [];
  const hasSpaces = /\s/.test(str);
  const tokens = hasSpaces ? str.split(/\s+/) : Array.from(str);
  const joiner = hasSpaces ? ' ' : '';

  const lines = [];
  let line = '';
  let idx = 0;

  while (idx < tokens.length) {
    const tok = tokens[idx];
    const limit = lines.length === 0 ? firstLineMaxWidth : maxWidth;
    const test = line ? `${line}${joiner}${tok}` : tok;
    if (ctx.measureText(test).width > limit && line) {
      lines.push(line);
      line = tok;
      if (lines.length >= maxLines) {
        idx += 1;
        break;
      }
    } else {
      line = test;
    }
    idx += 1;
  }
  if (line && lines.length < maxLines) lines.push(line);
  const truncated = idx < tokens.length;

  if (lines.length > 0) {
    const lastLimit = lines.length === 1 ? firstLineMaxWidth : maxWidth;
    let last = lines[lines.length - 1];
    if (truncated || ctx.measureText(last).width > lastLimit) {
      while (ctx.measureText(`${last}…`).width > lastLimit && last.length > 3) {
        last = last.slice(0, -1);
      }
      if (!last.endsWith('…')) last = `${last}…`;
      lines[lines.length - 1] = last;
    }
  }
  return lines;
}

/**
 * Public helper for drawing a food item in crisp 16-bit pixel art.
 */
export function drawFoodIcon(ctx, ingredientId, cx, cy, r, opts = {}) {
  const {
    temp = TEMP_STATES.AMBIENT,
    size = SIZES.REGULAR,
    modifiers = [],
    time = 0,
    locked = false,
    showModifiers = true,
    showTempBadge = true,
  } = opts;
  const scale = Math.max(1, Math.round((r * 2) / 16));
  const frameIndex = Math.floor(time / 240) % 4;
  drawFoodPixelSprite(ctx, ingredientId, snap(cx), snap(cy), scale, {
    temp,
    size,
    modifiers,
    showModifiers,
    showTempBadge,
    frameIndex,
    alpha: locked ? 0.35 : 1,
  });
}

export function createCanvasRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // Prebake all 59 pixel sprites once for smooth 60fps rendering
  prebakeAllSprites();

  let width = 1280;
  let height = 720;
  let dpr = 1;
  let layout = null;

  const itemArcs = []; // { fromX, fromY, toX, toY, ingredientId, temp, t, dur }
  const bellJiggles = [0, 0, 0];
  const customerAnim = [
    { id: null, enterT: 1, popT: 0, popKind: null },
    { id: null, enterT: 1, popT: 0, popKind: null },
    { id: null, enterT: 1, popT: 0, popKind: null },
  ];

  function computeLayout(w, h) {
    const compact = w < 760;
    const pad = compact ? 6 : Math.max(10, Math.min(16, Math.round(w * 0.012)));
    const counterY = compact
      ? Math.round(clamp(h * 0.35, 232, 286))
      : Math.round(clamp(h * 0.44, 248, 336));
    const counterLipH = compact ? 14 : 20;
    const workY = counterY + counterLipH + (compact ? 5 : 6);
    const workH = Math.max(220, h - workY - pad);

    // 3 Customer slots along top plaza counter
    const slotW = compact
      ? Math.floor((w - pad * 4) / 3)
      : Math.floor(Math.min(395, (w - pad * 4) / 3));
    const totalSlotsW = slotW * 3 + pad * 2;
    const startX = Math.floor((w - totalSlotsW) / 2);

    const customers = [0, 1, 2].map((i) => {
      const sx = startX + i * (slotW + pad);
      const cx = Math.floor(sx + slotW * 0.5);
      if (compact) {
        const avatarX = Math.floor(sx + slotW * 0.5);
        const avatarY = counterY - 30;
        const bubbleX = sx + 2;
        const bubbleW = Math.max(104, slotW - 4);
        const bubbleY = 6;
        const bubbleH = Math.max(108, counterY - 90);
        const speakBtn = { x: bubbleX + bubbleW - 24, y: bubbleY + 4, w: 20, h: 20 };
        const bellW = 30;
        const bellRect = { x: sx + slotW - bellW - 2, y: counterY - 30, w: bellW, h: 28 };
        const serveBadge = { x: sx + 2, y: counterY - 30, w: Math.max(58, slotW - bellW - 6), h: 28 };
        const zone = { x: sx, y: 6, w: slotW, h: counterY - 6 };
        return {
          slotIndex: i,
          zone,
          cx,
          avatarX,
          avatarY,
          bubble: { x: bubbleX, y: bubbleY, w: bubbleW, h: bubbleH },
          speakBtn,
          _liveSpeakBtn: speakBtn,
          _liveBubble: { x: bubbleX, y: bubbleY, w: bubbleW, h: bubbleH },
          bellRect,
          serveBadge,
        };
      }

      const avatarX = Math.floor(sx + Math.min(58, slotW * 0.16));
      const avatarY = counterY - 36;
      const bubbleX = Math.floor(sx + Math.min(106, slotW * 0.29));
      const bubbleW = Math.floor(Math.max(170, sx + slotW - bubbleX - 4));
      const bubbleY = 12;
      const bubbleH = Math.max(128, counterY - 62);

      const speakBtn = { x: bubbleX + bubbleW - 30, y: bubbleY + 6, w: 24, h: 24 };
      const bellW = 104;
      const bellRect = { x: sx + slotW - bellW - 4, y: counterY - 34, w: bellW, h: 30 };
      const serveBadge = { x: sx + 4, y: counterY - 34, w: Math.max(100, slotW - bellW - 14), h: 30 };
      const zone = { x: sx, y: 8, w: slotW, h: counterY - 8 };

      return {
        slotIndex: i,
        zone,
        cx,
        avatarX,
        avatarY,
        bubble: { x: bubbleX, y: bubbleY, w: bubbleW, h: bubbleH },
        speakBtn,
        _liveSpeakBtn: speakBtn,
        _liveBubble: { x: bubbleX, y: bubbleY, w: bubbleW, h: bubbleH },
        bellRect,
        serveBadge,
      };
    });

    const innerW = w - pad * 2;
    let planchaBox, coolerBox, pantryBox, modBox, sizeBox, trayBox;

    if (compact) {
      const gap = 6;
      const availH = workH - gap * 3;
      const pantryH = Math.round(availH * 0.3);
      const modSizeH = Math.round(availH * 0.17);
      const thermalH = Math.round(availH * 0.21);
      const trayH = availH - pantryH - modSizeH - thermalH;

      pantryBox = { x: pad, y: workY, w: innerW, h: pantryH };

      const modW = Math.round((innerW - gap) * 0.68);
      const sizeW = innerW - gap - modW;
      modBox = { x: pad, y: workY + pantryH + gap, w: modW, h: modSizeH };
      sizeBox = { x: pad + modW + gap, y: workY + pantryH + gap, w: sizeW, h: modSizeH };

      const halfW = Math.floor((innerW - gap) / 2);
      const thermY = modBox.y + modSizeH + gap;
      planchaBox = { x: pad, y: thermY, w: halfW, h: thermalH };
      coolerBox = { x: pad + halfW + gap, y: thermY, w: innerW - halfW - gap, h: thermalH };

      trayBox = { x: pad, y: thermY + thermalH + gap, w: innerW, h: trayH };
    } else {
      const leftW = Math.round(clamp(innerW * 0.23, 210, 300));
      const rightW = Math.round(clamp(innerW * 0.29, 265, 388));
      const centerW = Math.max(280, innerW - leftW - rightW - pad * 2);

      const leftX = pad;
      const centerX = leftX + leftW + pad;
      const rightX = centerX + centerW + pad;

      const thermalGap = 10;
      const planchaH = Math.round((workH - thermalGap) * 0.52);
      const coolerH = workH - thermalGap - planchaH;
      planchaBox = { x: leftX, y: workY, w: leftW, h: planchaH };
      coolerBox = { x: leftX, y: workY + planchaH + thermalGap, w: leftW, h: coolerH };

      const pantryH = Math.round(workH * 0.57);
      const modH = Math.round(workH * 0.27);
      const sizeH = workH - pantryH - modH - 12;

      pantryBox = { x: centerX, y: workY, w: centerW, h: pantryH };
      modBox = { x: centerX, y: workY + pantryH + 6, w: centerW, h: modH };
      sizeBox = { x: centerX, y: workY + pantryH + modH + 12, w: centerW, h: sizeH };

      trayBox = { x: rightX, y: workY, w: rightW, h: workH };
    }

    const makeThermalSlots = (box) => {
      const topBar = compact ? 20 : 26;
      const sPad = compact ? 5 : 9;
      const sw = Math.floor((box.w - sPad * 3) / 2);
      const sh = Math.max(38, box.h - topBar - sPad);
      return [0, 1].map((i) => {
        const x = box.x + sPad + i * (sw + sPad);
        const y = box.y + topBar;
        return {
          slotIndex: i,
          x,
          y,
          w: sw,
          h: sh,
          cx: Math.floor(x + sw / 2),
          cy: Math.floor(y + sh / 2),
        };
      });
    };

    const planchaSlots = makeThermalSlots(planchaBox);
    const coolerSlots = makeThermalSlots(coolerBox);

    // 2 rows x 5 cols for 10 ingredients
    const ingPad = compact ? 4 : 6;
    const ingTop = compact ? 18 : 23;
    const ingW = Math.floor((pantryBox.w - ingPad * 6) / 5);
    const ingH = Math.floor((pantryBox.h - ingTop - ingPad * 3) / 2);
    const ingredients = INGREDIENT_IDS.map((id, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const x = pantryBox.x + ingPad + col * (ingW + ingPad);
      const y = pantryBox.y + ingTop + row * (ingH + ingPad);
      return { id, idx, x, y, w: ingW, h: ingH, cx: Math.floor(x + ingW / 2), cy: Math.floor(y + ingH / 2) };
    });

    // 1 row x 6 cols for modifiers
    const modPad = compact ? 3 : 5;
    const modTop = compact ? 17 : 21;
    const mW = Math.floor((modBox.w - modPad * 7) / 6);
    const mH = Math.max(28, modBox.h - modTop - modPad);
    const modifiers = MODIFIER_IDS.map((id, idx) => {
      const x = modBox.x + modPad + idx * (mW + modPad);
      const y = modBox.y + modTop;
      return { id, x, y, w: mW, h: mH, cx: Math.floor(x + mW / 2), cy: Math.floor(y + mH / 2) };
    });

    // Size selector pills
    const sizeOrder = [
      { size: SIZES.PEQUENO, short: 'P' },
      { size: SIZES.REGULAR, short: 'N' },
      { size: SIZES.GRANDE, short: 'G' },
    ];
    let sizes;
    if (compact) {
      const sPad = 4;
      const sTop = 17;
      const sBtnW = Math.floor((sizeBox.w - sPad * 4) / 3);
      const sBtnH = Math.max(22, sizeBox.h - sTop - sPad);
      sizes = sizeOrder.map((s, idx) => ({
        ...s,
        x: sizeBox.x + sPad + idx * (sBtnW + sPad),
        y: sizeBox.y + sTop,
        w: sBtnW,
        h: sBtnH,
      }));
    } else {
      const sizePad = 7;
      const sizeLabelW = 76;
      const sBtnW = Math.floor((sizeBox.w - sizeLabelW - sizePad * 4) / 3);
      const sBtnH = Math.max(24, sizeBox.h - 10);
      sizes = sizeOrder.map((s, idx) => ({
        ...s,
        x: sizeBox.x + sizeLabelW + sizePad + idx * (sBtnW + sizePad),
        y: Math.floor(sizeBox.y + (sizeBox.h - sBtnH) / 2),
        w: sBtnW,
        h: sBtnH,
      }));
    }

    // Serving Tray Panel
    const styleY = trayBox.y + (compact ? 6 : 8);
    const styleH = compact ? 27 : 32;
    const stylePad = compact ? 6 : 8;
    const styleW = Math.floor((trayBox.w - stylePad * 3) / 2);
    const styleBtns = [
      { style: SERVING_STYLES.PARA_AQUI, x: trayBox.x + stylePad, y: styleY, w: styleW, h: styleH },
      { style: SERVING_STYLES.PARA_LLEVAR, x: trayBox.x + stylePad * 2 + styleW, y: styleY, w: styleW, h: styleH },
    ];

    const trayActionH = compact ? 31 : 40;
    const traySurface = {
      x: trayBox.x + (compact ? 6 : 9),
      y: styleY + styleH + (compact ? 5 : 7),
      w: trayBox.w - (compact ? 12 : 18),
      h: Math.max(64, trayBox.h - (styleH + trayActionH + (compact ? 22 : 32))),
    };

    const actY = traySurface.y + traySurface.h + (compact ? 5 : 7);
    const actGap = compact ? 5 : 6;
    const actW = Math.floor((trayBox.w - (compact ? 12 : 18) - actGap * 2) / 3);
    const actX0 = trayBox.x + (compact ? 6 : 9);
    const quickPlanchaBtn = { x: actX0, y: actY, w: actW, h: trayActionH };
    const quickCoolerBtn = { x: actX0 + actW + actGap, y: actY, w: actW, h: trayActionH };
    const clearTrayBtn = { x: actX0 + (actW + actGap) * 2, y: actY, w: actW, h: trayActionH };

    const anchors = {
      width: w,
      height: h,
      customer: customers.map((c) => ({ x: c.avatarX, y: c.avatarY - 40 })),
      customers: customers.map((c) => ({
        x: Math.floor(c.bubble.x + c.bubble.w * 0.5),
        y: Math.min(c.serveBadge.y - 12, c.bubble.y + c.bubble.h),
      })),
      bubbles: customers.map((c) => ({
        x: Math.floor(c.bubble.x + c.bubble.w * 0.48),
        y: c.serveBadge.y - 6,
      })),
      plancha: planchaSlots.map((s) => ({ x: s.cx, y: s.cy })),
      cooler: coolerSlots.map((s) => ({ x: s.cx, y: s.cy })),
      tray: { x: Math.floor(traySurface.x + traySurface.w / 2), y: Math.floor(traySurface.y + traySurface.h / 2) },
      coins: { x: compact ? 130 : 250, y: 18 },
      coinCounter: { x: compact ? 130 : 250, y: 18 },
      bell: { x: Math.floor(customers[1].bellRect.x + customers[1].bellRect.w / 2), y: customers[1].bellRect.y },
      bells: customers.map((c) => ({ x: Math.floor(c.bellRect.x + c.bellRect.w / 2), y: c.bellRect.y })),
      // Keep Fiesta Fever & Day ceremony callouts cleanly below the counter ledge so they never cover patron speech bubbles
      center: { x: Math.floor(w / 2), y: Math.floor(workY + workH * 0.42) },
    };

    return {
      width: w,
      height: h,
      compact,
      pad,
      counterY,
      counterLipH,
      workY,
      workH,
      customers,
      planchaBox,
      coolerBox,
      planchaSlots,
      coolerSlots,
      pantryBox,
      modBox,
      sizeBox,
      ingredients,
      modifiers,
      sizes,
      trayBox,
      styleBtns,
      traySurface,
      quickPlanchaBtn,
      quickCoolerBtn,
      clearTrayBtn,
      anchors,
    };
  }

  function getTraySlotRects(capacity) {
    const cap = Math.max(3, capacity || 3);
    const s = layout.traySurface;
    const pad = layout.compact ? 5 : 8;
    const headerH = layout.compact ? 14 : 18;
    const cols = layout.compact ? cap : (cap === 4 ? 2 : 3);
    const rows = layout.compact ? 1 : (cap === 4 ? 2 : 1);
    const cellW = Math.floor((s.w - pad * (cols + 1)) / cols);
    const cellH = Math.max(34, Math.floor((s.h - pad * (rows + 1) - headerH) / rows));
    const slots = [];
    for (let i = 0; i < cap; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = s.x + pad + col * (cellW + pad);
      const y = s.y + headerH + pad + row * (cellH + pad);
      slots.push({
        index: i,
        x,
        y,
        w: cellW,
        h: cellH,
        cx: Math.floor(x + cellW / 2),
        cy: Math.floor(y + cellH / 2),
        removeBtn: { x: x + cellW - 19, y: y + 3, w: 16, h: 16 },
      });
    }
    return slots;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(400, Math.round(rect.height || window.innerHeight - 72));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    layout = computeLayout(width, height);
    return layout;
  }

  function getLayout() {
    if (!layout) resize();
    return layout;
  }

  function triggerItemArc(fromX, fromY, toX, toY, ingredientId, temp = TEMP_STATES.AMBIENT) {
    itemArcs.push({ fromX, fromY, toX, toY, ingredientId, temp, t: 0, dur: 270 });
  }

  function triggerBellRing(slotIndex) {
    if (slotIndex >= 0 && slotIndex < 3) {
      bellJiggles[slotIndex] = 1.0;
    }
  }

  function triggerCustomerPop(slotIndex, kind) {
    if (slotIndex >= 0 && slotIndex < 3) {
      customerAnim[slotIndex].popT = 1.0;
      customerAnim[slotIndex].popKind = kind;
    }
  }

  function hitTest(x, y, state) {
    if (!layout || !state) return null;

    for (let i = 0; i < 3; i++) {
      const cust = state.customers?.[i];
      if (!cust) continue;
      const cLay = layout.customers[i];
      if (pointInRect(x, y, cLay._liveSpeakBtn || cLay.speakBtn)) {
        return { kind: 'speak', slotIndex: i, customer: cust };
      }
      if (pointInRect(x, y, cLay.bellRect)) {
        return { kind: 'perdon', slotIndex: i };
      }
      if (pointInRect(x, y, cLay.zone)) {
        return { kind: 'serve', slotIndex: i };
      }
    }

    for (const s of layout.planchaSlots) {
      if (pointInRect(x, y, s)) return { kind: 'plancha_slot', slotIndex: s.slotIndex };
    }
    for (const s of layout.coolerSlots) {
      if (pointInRect(x, y, s)) return { kind: 'cooler_slot', slotIndex: s.slotIndex };
    }

    const unlockedIngs = new Set(state.dayConfig?.unlockedIngredients || INGREDIENT_IDS);
    for (const ing of layout.ingredients) {
      if (pointInRect(x, y, ing)) {
        return { kind: 'ingredient', ingredientId: ing.id, locked: !unlockedIngs.has(ing.id), cx: ing.cx, cy: ing.cy };
      }
    }

    const unlockedMods = new Set(state.dayConfig?.unlockedModifiers || MODIFIER_IDS);
    const selItem = state.tray?.[state.selectedTrayIndex];
    const selDef = selItem ? INGREDIENTS[selItem.ingredientId] : null;
    for (const m of layout.modifiers) {
      if (pointInRect(x, y, m)) {
        const locked = !unlockedMods.has(m.id);
        const allowed = Boolean(selDef && selDef.allowedModifiers.includes(m.id));
        return { kind: 'modifier', modifierId: m.id, locked, allowed };
      }
    }

    const allowSizes = Boolean(state.dayConfig?.allowSizes);
    for (const s of layout.sizes) {
      if (pointInRect(x, y, s)) {
        return { kind: 'size', size: s.size, locked: !allowSizes };
      }
    }

    const allowStyle = Boolean(state.dayConfig?.allowServingStyle);
    for (const b of layout.styleBtns) {
      if (pointInRect(x, y, b)) {
        return { kind: 'serving_style', style: b.style, locked: !allowStyle };
      }
    }

    if (pointInRect(x, y, layout.quickPlanchaBtn)) return { kind: 'quick_plancha' };
    if (pointInRect(x, y, layout.quickCoolerBtn)) return { kind: 'quick_cooler' };
    if (pointInRect(x, y, layout.clearTrayBtn)) return { kind: 'clear_tray' };

    const traySlots = getTraySlotRects(state.trayCapacity);
    for (const ts of traySlots) {
      const item = state.tray?.[ts.index];
      if (item && pointInRect(x, y, ts.removeBtn)) {
        return { kind: 'tray_remove', index: ts.index };
      }
      if (pointInRect(x, y, ts)) {
        return { kind: 'tray_slot', index: ts.index, hasItem: Boolean(item), cx: ts.cx, cy: ts.cy };
      }
    }

    if (pointInRect(x, y, layout.traySurface)) {
      return { kind: 'tray_body' };
    }

    return null;
  }

  /* ==================== 16-BIT PIXEL DRAWING LAYERS ==================== */

  function drawPlazaBackground(tNow, fiestaFever) {
    const { counterY, compact } = layout;

    // 1. Stepped 16-bit Pixel Sky Bands (no blurry gradients!)
    const skyBands = fiestaFever
      ? ['#e07a24', '#f4a236', '#f7c552', '#fde18a', '#fff4c4']
      : ['#4594c7', '#6cb4dc', '#9ad0ec', '#fde4b0', '#f7cfa0'];
    const bandH = Math.ceil(counterY / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(0, i * bandH, width, bandH + 1);
    }

    // 2. Animated Pixel Sun & Drifting Pixel Clouds
    const sunFrame = Math.floor(tNow / 550) % 2;
    drawPixelSprite(ctx, sunFrame === 0 ? 'sun_0' : 'sun_1', width - (compact ? 36 : 74), compact ? 28 : 42, compact ? 2 : 3);

    const cloudDrift1 = ((Math.floor(tNow * 0.01) % (width + 140)) - 70);
    const cloudDrift2 = ((Math.floor(tNow * 0.007 + width * 0.45) % (width + 140)) - 70);
    drawPixelSprite(ctx, 'cloud_lg', snap(cloudDrift1), compact ? 24 : 34, compact ? 2 : 3, { alpha: 0.9 });
    drawPixelSprite(ctx, 'cloud_sm', snap(cloudDrift2), compact ? 42 : 60, compact ? 2 : 3, { alpha: 0.85 });

    // 3. Distant 16-Bit Andalusian Cream-Plaster Houses + Terracotta Pixel Roofs
    const baseH = counterY;
    const buildings = [
      { x: 0, w: Math.ceil(width * 0.2), h: compact ? 74 : 112, col: '#f5e1be', shadow: '#e4c99b' },
      { x: Math.floor(width * 0.18), w: Math.ceil(width * 0.22), h: compact ? 88 : 134, col: '#fcf0d9', shadow: '#ebd3ab' },
      { x: Math.floor(width * 0.38), w: Math.ceil(width * 0.24), h: compact ? 68 : 102, col: '#f3d8ae', shadow: '#dfc092' },
      { x: Math.floor(width * 0.6), w: Math.ceil(width * 0.22), h: compact ? 84 : 128, col: '#faf0d7', shadow: '#e7cea4' },
      { x: Math.floor(width * 0.8), w: Math.ceil(width * 0.22), h: compact ? 76 : 114, col: '#f5dec0', shadow: '#e2c598' },
    ];

    for (const b of buildings) {
      const by = baseH - b.h;
      ctx.fillStyle = b.col;
      ctx.fillRect(b.x, by, b.w, b.h);
      ctx.fillStyle = b.shadow;
      ctx.fillRect(b.x + b.w - 8, by, 8, b.h);
      // Dark warm 2px pixel outline on walls
      ctx.fillStyle = '#5c3c28';
      ctx.fillRect(b.x, by, 2, b.h);

      // Terracotta pixel roof strip
      const roofH = compact ? 14 : 20;
      drawTiledPattern(ctx, 'terracotta_tile', b.x - 4, by - roofH + 4, b.w + 8, roofH, compact ? 1 : 2);
      ctx.fillStyle = '#2b1810';
      ctx.fillRect(b.x - 4, by - roofH + 4, b.w + 8, 2);
      ctx.fillRect(b.x - 4, by + 4, b.w + 8, 2);

      // Stepped pixel arched cobalt windows
      const winCount = Math.max(2, Math.floor(b.w / (compact ? 48 : 82)));
      for (let wi = 0; wi < winCount; wi++) {
        const wx = Math.floor(b.x + 14 + wi * ((b.w - 36) / Math.max(1, winCount - 1 || 1)));
        const wy = by + (compact ? 18 : 26);
        ctx.fillStyle = '#2b1810';
        ctx.fillRect(wx + 2, wy - 2, 12, 2);
        ctx.fillRect(wx, wy, 16, 22);
        ctx.fillStyle = '#1d4e89';
        ctx.fillRect(wx + 2, wy + 2, 12, 18);
        ctx.fillStyle = '#6cb4dc';
        ctx.fillRect(wx + 4, wy + 4, 4, 6);
        // Terracotta sill
        ctx.fillStyle = '#c84b31';
        ctx.fillRect(wx - 2, wy + 20, 20, 4);
      }
    }

    // 4. Swaying Pixel Banderines (Fiesta Pennants) across top of plaza
    const colors = ['#c84b31', '#f4b942', '#5a7d3a', '#1d4e89', '#e07a5f'];
    const stepOsc = Math.round(Math.sin(tNow * (fiestaFever ? 0.01 : 0.003)) * (fiestaFever ? 4 : 2));
    const flagW = compact ? 16 : 22;
    const count = Math.floor(width / (flagW + 8));
    for (let i = 0; i <= count; i++) {
      const u = i / Math.max(1, count);
      const fx = Math.floor(u * width);
      const fy = Math.floor(4 + 4 * u * (1 - u) * (16 + stepOsc));
      ctx.fillStyle = '#2b1810';
      ctx.fillRect(fx, fy, flagW + 8, 2);
      if (i < count) {
        const col = colors[i % colors.length];
        ctx.fillStyle = '#2b1810';
        ctx.fillRect(fx + 2, fy + 2, flagW - 2, 6);
        ctx.fillRect(fx + 5, fy + 8, flagW - 8, 5);
        ctx.fillRect(fx + 8, fy + 13, Math.max(4, flagW - 14), 4);
        ctx.fillStyle = col;
        ctx.fillRect(fx + 4, fy + 2, flagW - 6, 4);
        ctx.fillRect(fx + 7, fy + 6, flagW - 12, 5);
      }
    }

    // 5. Potted Bougainvillea & Olive Pixel Plants framing stall edges on desktop
    if (!compact) {
      drawPixelSprite(ctx, 'potted_plant', 26, counterY - 2, 3, { anchorX: 0.5, anchorY: 1 });
      drawPixelSprite(ctx, 'potted_plant_olive', width - 26, counterY - 2, 3, { anchorX: 0.5, anchorY: 1 });
    }

    // 6. Fiesta Fever golden stepped pixel border frame
    if (fiestaFever) {
      const flash = Math.floor(tNow / 220) % 2 === 0;
      ctx.fillStyle = flash ? '#f4b942' : '#ff9f1c';
      ctx.fillRect(0, 0, width, 4);
      ctx.fillRect(0, height - 4, width, 4);
      ctx.fillRect(0, 0, 4, height);
      ctx.fillRect(width - 4, 0, 4, height);
    }
  }

  function drawSpeechBubble(cLay, customer, state, tNow, hoverHit, lang) {
    const maxB = cLay.bubble;
    const compact = layout.compact;
    const order = customer.order;
    const hintLevel = state.dayConfig?.hintLevel || HINT_LEVELS.FULL;
    const showFullClues = customer.clarified || hintLevel === HINT_LEVELS.FULL;
    const showMediumClues = !showFullClues && hintLevel === HINT_LEVELS.MEDIUM;
    const showLightClues = !showFullClues && hintLevel === HINT_LEVELS.LIGHT;

    // Show EN / 粵語 translation gloss on Day 1-2 OR whenever ¿Perdón? is rung!
    const showGloss = lang !== 'es' && (state.day <= 2 || customer.clarified);
    const glossText = showGloss ? getOrderGloss(lang, order) : '';

    const speakW = compact ? 22 : 28;
    const padX = compact ? 5 : 9;
    const fullTextW = Math.max(82, maxB.w - padX * 2);
    const firstLineW = Math.max(58, fullTextW - speakW - (compact ? 8 : 3));
    const fontSize = compact ? 9.5 : (maxB.w < 220 ? 12 : 13);
    const lineH = fontSize + (compact ? 2.5 : 3);

    ctx.save();
    ctx.font = `800 ${fontSize}px ${FONT_CJK}`;
    const lines = wrapText(ctx, order?.textEs || '', fullTextW, compact ? 4 : 3, firstLineW);
    const textBlockH = Math.max(compact ? 24 : 30, lines.length * lineH + 5);

    // Optional EN / 粵語 meaning line right below Spanish text
    const glossFontSize = compact ? 9.5 : 11;
    let glossLines = [];
    let glossBlockH = 0;
    if (glossText) {
      ctx.font = `700 ${glossFontSize}px ${FONT_CJK}`;
      glossLines = wrapText(ctx, `💡 ${glossText}`, maxB.w - padX * 2 - 4, 2);
      glossBlockH = glossLines.length * (glossFontSize + 2.5) + 6;
    }

    // Build crisp high-contrast visual clue badges
    const clueTokens = [];
    const pillFontSize = compact ? 8.5 : 10;
    ctx.font = `800 ${pillFontSize}px ${FONT_CJK}`;

    if (order?.clues && (showFullClues || showMediumClues)) {
      for (const itemClue of order.clues.items) {
        const countLabel = itemClue.count > 1 ? `×${itemClue.count}` : '';
        clueTokens.push({
          kind: 'food',
          ingredientId: itemClue.ingredientId,
          temp: itemClue.temp || TEMP_STATES.AMBIENT,
          modifiers: showFullClues ? itemClue.modifiers : [],
          countLabel,
          w: (compact ? 18 : 24) + (countLabel ? ctx.measureText(countLabel).width + 4 : 0),
        });

        if (itemClue.temp === TEMP_STATES.COLD) {
          const tempWord = getTempLabel(lang, TEMP_STATES.COLD);
          const lbl = compact ? `❄${tempWord}` : `❄ ${tempWord}`;
          clueTokens.push({
            kind: 'pill',
            text: lbl,
            bg: '#dff4ff',
            border: '#0284c7',
            color: '#0369a1',
            w: Math.ceil(ctx.measureText(lbl).width) + 8,
          });
        } else if (itemClue.temp === TEMP_STATES.HOT && INGREDIENTS[itemClue.ingredientId]?.defaultTemp !== TEMP_STATES.HOT) {
          const tempWord = getTempLabel(lang, TEMP_STATES.HOT, itemClue.hotWordEs);
          const lbl = compact ? '🔥' : `🔥 ${tempWord}`;
          clueTokens.push({
            kind: 'pill',
            text: lbl,
            bg: '#fef3c7',
            border: '#d97706',
            color: '#9a3412',
            w: Math.ceil(ctx.measureText(lbl).width) + 8,
          });
        }

        if (itemClue.size === SIZES.GRANDE || itemClue.size === SIZES.PEQUENO) {
          const szWord = getSizeLabel(lang, itemClue.size);
          const lbl = compact ? (itemClue.size === SIZES.GRANDE ? 'G' : 'P') : szWord;
          clueTokens.push({
            kind: 'pill',
            text: lbl,
            bg: '#ffedd5',
            border: '#ea580c',
            color: '#9a3412',
            w: Math.ceil(ctx.measureText(lbl).width) + 8,
          });
        }

        for (const m of itemClue.modifiers || []) {
          const modWord = lang === 'es'
            ? (m === 'salsa_picante' ? 'picante' : MODIFIERS[m]?.spanish || m)
            : getModifierLabel(lang, m);
          const lbl = m === 'salsa_picante' ? `🌶 ${modWord}` : `+${modWord}`;
          clueTokens.push({
            kind: 'pill',
            text: lbl,
            bg: '#dcfce7',
            border: '#16a34a',
            color: '#166534',
            w: Math.ceil(ctx.measureText(lbl).width) + 8,
          });
        }
        for (const fm of itemClue.forbiddenModifiers || []) {
          const modWord = lang === 'es'
            ? (fm === 'salsa_picante' ? 'picante' : MODIFIERS[fm]?.spanish || fm)
            : getModifierLabel(lang, fm);
          const lbl = `🚫 ${modWord}`;
          clueTokens.push({
            kind: 'pill',
            text: lbl,
            bg: '#fee2e2',
            border: '#dc2626',
            color: '#991b1b',
            w: Math.ceil(ctx.measureText(lbl).width) + 8,
          });
        }
      }
      if (order.clues.servingStyle) {
        const lbl = order.clues.servingStyle === SERVING_STYLES.PARA_LLEVAR
          ? (compact ? '🛍' : `🛍 ${t(lang, 'station.serveToGo')}`)
          : (compact ? '🍽' : `🍽 ${t(lang, 'station.serveHere')}`);
        clueTokens.push({
          kind: 'pill',
          text: lbl,
          bg: '#e0e7ff',
          border: '#4f46e5',
          color: '#1e3a8a',
          w: Math.ceil(ctx.measureText(lbl).width) + 8,
        });
      }
    }

    const innerClueW = maxB.w - 14;
    const clueRows = [];
    if (clueTokens.length > 0) {
      let row = [];
      let rowW = 0;
      for (const tok of clueTokens) {
        if (row.length > 0 && rowW + tok.w + 4 > innerClueW && clueRows.length < 1) {
          clueRows.push(row);
          row = [tok];
          rowW = tok.w;
        } else {
          row.push(tok);
          rowW += tok.w + 4;
        }
      }
      if (row.length > 0) clueRows.push(row);
    }

    const rowHeight = compact ? 18 : 22;
    const hasStrip = clueRows.length > 0 || showLightClues || hintLevel === HINT_LEVELS.MINIMAL;
    const clueStripH = clueRows.length > 0
      ? clueRows.length * rowHeight + 6
      : hasStrip
        ? (compact ? 18 : 22)
        : 0;

    // Hug text + gloss + clue strip tightly so sunlit pixel plaza shows above!
    const dynamicH = Math.min(maxB.h, Math.max(compact ? 64 : 82, textBlockH + glossBlockH + clueStripH + 12));
    const bubbleBottomLimit = compact ? (cLay.avatarY - 40) : (cLay.serveBadge.y - 10);
    const dynamicY = compact
      ? maxB.y
      : clamp(bubbleBottomLimit - dynamicH - 6, 10, Math.max(10, bubbleBottomLimit - dynamicH));

    const b = { x: snap(maxB.x), y: snap(dynamicY), w: snap(maxB.w), h: snap(dynamicH) };
    cLay._liveBubble = b;

    const sbSize = compact ? 18 : 24;
    const sb = { x: b.x + b.w - sbSize - 5, y: b.y + 5, w: sbSize, h: sbSize };
    cLay._liveSpeakBtn = sb;

    // Stepped 16-bit Pixel Speech Bubble Box
    drawPixelBox(ctx, b.x, b.y, b.w, b.h, {
      fill: customer.vip ? '#fff8d6' : '#fffdf5',
      border: customer.clarified ? '#1d4e89' : customer.vip ? '#9e5a00' : '#2b1810',
      innerHighlight: '#ffffff',
      innerShadow: customer.vip ? '#f4d35e' : '#e8d4b0',
      dropShadow: 'rgba(43, 24, 16, 0.35)',
      pixelSize: 2,
    });

    // Stepped pixel pointer tail
    ctx.fillStyle = '#2b1810';
    if (compact) {
      const tx = snap(b.x + b.w * 0.5);
      ctx.fillRect(tx - 6, b.y + b.h, 12, 4);
      ctx.fillRect(tx - 3, b.y + b.h + 4, 6, 4);
      ctx.fillStyle = customer.vip ? '#fff8d6' : '#fffdf5';
      ctx.fillRect(tx - 4, b.y + b.h - 2, 8, 4);
      ctx.fillRect(tx - 2, b.y + b.h + 2, 4, 3);
    } else {
      const ty = snap(clamp(cLay.avatarY - 46, b.y + 20, b.y + b.h - 16));
      ctx.fillRect(b.x - 6, ty - 4, 6, 10);
      ctx.fillRect(b.x - 10, ty - 2, 4, 6);
      ctx.fillStyle = customer.vip ? '#fff8d6' : '#fffdf5';
      ctx.fillRect(b.x - 4, ty - 2, 6, 6);
      ctx.fillRect(b.x - 8, ty, 4, 2);
    }

    // Speaker replay pixel button
    const hoverSpeak = hoverHit?.kind === 'speak' && hoverHit.slotIndex === customer.slotIndex;
    drawPixelBox(ctx, sb.x, sb.y, sb.w, sb.h, {
      fill: hoverSpeak ? '#f4b942' : '#f4e1bc',
      border: '#2b1810',
      innerHighlight: '#fff5df',
      innerShadow: '#caa875',
      dropShadow: null,
      pixelSize: 2,
    });
    drawPixelSprite(ctx, 'speaker_on', sb.x + sb.w / 2, sb.y + sb.h / 2, compact ? 1 : 2);

    // Spanish order text (bold authentic target language)
    ctx.font = `800 ${fontSize}px ${FONT_CJK}`;
    ctx.fillStyle = '#2b1810';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    let curY = b.y + 6;
    lines.forEach((ln) => {
      ctx.fillText(ln, b.x + padX, curY);
      curY += lineH;
    });

    // Concise EN / 粵語 meaning line (Day 1-2 or after ringing ¿Perdón?)
    if (glossLines.length > 0) {
      curY += 2;
      const gH = glossLines.length * (glossFontSize + 2.5) + 3;
      ctx.fillStyle = customer.clarified ? '#e0f2fe' : '#fff2cc';
      ctx.fillRect(b.x + 6, curY - 1, b.w - 12, gH);
      ctx.fillStyle = customer.clarified ? '#0284c7' : '#d99b00';
      ctx.fillRect(b.x + 6, curY - 1, 3, gH);
      ctx.font = `700 ${glossFontSize}px ${FONT_CJK}`;
      ctx.fillStyle = customer.clarified ? '#0c4a6e' : '#6b3f00';
      glossLines.forEach((gl) => {
        ctx.fillText(gl, b.x + 12, curY + 1);
        curY += glossFontSize + 2.5;
      });
    }

    // Visual Clue Strip at bottom of bubble
    if (hasStrip) {
      const stripY = b.y + b.h - clueStripH - 4;
      ctx.fillStyle = customer.clarified ? 'rgba(29, 78, 137, 0.1)' : 'rgba(244, 185, 66, 0.16)';
      ctx.fillRect(b.x + 6, stripY, b.w - 12, clueStripH);

      if (clueRows.length > 0) {
        ctx.font = `800 ${pillFontSize}px ${FONT_CJK}`;
        clueRows.forEach((row, rIdx) => {
          let cxCursor = b.x + 9;
          const midY = snap(stripY + 3 + rIdx * rowHeight + rowHeight / 2);
          for (const tok of row) {
            if (cxCursor + tok.w > b.x + b.w - 6) break;
            if (tok.kind === 'food') {
              const sc = 1;
              drawFoodPixelSprite(ctx, tok.ingredientId, snap(cxCursor + 9), midY, sc, {
                temp: tok.temp,
                modifiers: tok.modifiers,
                showModifiers: false,
                showTempBadge: false,
              });
              if (tok.countLabel) {
                ctx.fillStyle = '#123159';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(tok.countLabel, cxCursor + (compact ? 17 : 21), midY + 1);
              }
            } else {
              const ph = compact ? 15 : 18;
              const py = snap(midY - ph / 2);
              ctx.fillStyle = tok.border;
              ctx.fillRect(cxCursor, py, tok.w, ph);
              ctx.fillStyle = tok.bg;
              ctx.fillRect(cxCursor + 1, py + 1, tok.w - 2, ph - 2);
              ctx.fillStyle = tok.color;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(tok.text, cxCursor + Math.floor(tok.w / 2), midY + 0.5);
            }
            cxCursor += tok.w + 4;
          }
        });
      } else if (showLightClues && order?.clues) {
        const midY = snap(stripY + clueStripH / 2);
        ctx.font = `700 ${compact ? 8.5 : 10}px ${FONT_CJK}`;
        ctx.fillStyle = '#5c4030';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const tags = [];
        for (const it of order.clues.items) {
          if (it.temp === TEMP_STATES.COLD) tags.push(`❄ ${getTempLabel(lang, TEMP_STATES.COLD)}`);
          if (it.temp === TEMP_STATES.HOT && INGREDIENTS[it.ingredientId]?.defaultTemp !== TEMP_STATES.HOT) {
            tags.push(`🔥 ${getTempLabel(lang, TEMP_STATES.HOT, it.hotWordEs)}`);
          }
        }
        if (order.clues.servingStyle === SERVING_STYLES.PARA_LLEVAR) tags.push(`🛍 ${t(lang, 'station.serveToGo')}`);
        if (order.clues.servingStyle === SERVING_STYLES.PARA_AQUI) tags.push(`🍽 ${t(lang, 'station.serveHere')}`);
        const txt = tags.length ? tags.slice(0, 3).join(' · ') : `🔔 ${t(lang, 'station.perdon')} (${t(lang, 'station.perdonHint')})`;
        ctx.fillText(txt, b.x + 9, midY);
      } else if (hintLevel === HINT_LEVELS.MINIMAL) {
        const midY = snap(stripY + clueStripH / 2);
        ctx.font = `700 ${compact ? 8.5 : 10}px ${FONT_CJK}`;
        ctx.fillStyle = '#7d5a3b';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🔔 ${t(lang, 'station.perdon')} · ${t(lang, 'station.perdonHint')}`, b.x + 9, midY);
      }
    }

    ctx.restore();
  }

  function drawCustomers(state, uiState, dtMs, tNow, lang) {
    const hasTrayItems = (state.tray?.length || 0) > 0;
    const draggingTray = uiState.dragState?.kind === 'tray';
    const compact = layout.compact;
    const frameIdx = Math.floor(tNow / 240);

    for (let i = 0; i < 3; i++) {
      const cust = state.customers?.[i];
      const cLay = layout.customers[i];
      const anim = customerAnim[i];

      if (!cust) {
        anim.id = null;
        // Pixel shadow spot on plaza floor
        ctx.fillStyle = 'rgba(43, 24, 16, 0.14)';
        ctx.fillRect(cLay.avatarX - 24, layout.counterY - 8, 48, 6);
        continue;
      }

      if (anim.id !== cust.id) {
        anim.id = cust.id;
        anim.enterT = 0;
        anim.popT = 0;
      }
      if (anim.enterT < 1) anim.enterT = Math.min(1, anim.enterT + dtMs / 320);
      if (anim.popT > 0) anim.popT = Math.max(0, anim.popT - dtMs / 360);
      if (bellJiggles[i] > 0) bellJiggles[i] = Math.max(0, bellJiggles[i] - dtMs / 400);

      const ease = 1 - Math.pow(1 - anim.enterT, 3);
      const enterOffsetY = Math.round((1 - ease) * 44);
      const popOffset = anim.popT > 0
        ? Math.round(anim.popKind === 'wrong' ? Math.sin(anim.popT * Math.PI * 4) * 5 : -Math.sin(anim.popT * Math.PI) * 10)
        : 0;

      const isServeHover = (uiState.hoverHit?.kind === 'serve' && uiState.hoverHit.slotIndex === i) && (hasTrayItems || draggingTray);
      if (isServeHover) {
        drawPixelBox(ctx, cLay.zone.x, cLay.zone.y, cLay.zone.w, cLay.zone.h, {
          fill: 'rgba(244, 185, 66, 0.24)',
          border: '#f4b942',
          innerHighlight: '#fff5df',
          innerShadow: '#d97706',
          dropShadow: null,
          pixelSize: 2,
        });
      }

      // Draw 16-Bit Animated Pixel Patron Sprite!
      const patronScale = compact ? 3 : 4;
      const px = snap(cLay.avatarX + (anim.popKind === 'wrong' ? popOffset : 0));
      const py = snap(cLay.avatarY + enterOffsetY + (anim.popKind !== 'wrong' ? popOffset : 0));
      drawPatronSprite(ctx, cust.archetypeId, cust.mood, frameIdx + i * 3, px, py, patronScale);

      // VIP Gold Pixel Tag
      if (cust.vip) {
        const tagW = compact ? 42 : 52;
        const tagX = snap(px - tagW / 2);
        const tagY = snap(py - 22 * patronScale - 16);
        drawPixelBox(ctx, tagX, tagY, tagW, 16, {
          fill: '#f4b942',
          border: '#2b1810',
          innerHighlight: '#fff5df',
          innerShadow: '#b57409',
          dropShadow: null,
          pixelSize: 1,
        });
        ctx.font = `900 9.5px ${FONT_CJK}`;
        ctx.fillStyle = '#2b1810';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★ VIP', px, tagY + 8);
      }

      // Speech Bubble (with Spanish + EN/粵語 gloss + pixel clues!)
      drawSpeechBubble(cLay, cust, state, tNow, uiState.hoverHit, lang);

      // Counter Nameplate + Stepped Pixel Patience Bar
      const sb = cLay.serveBadge;
      const ratio = clamp(cust.patienceRatio ?? 1, 0, 1);
      const isFrozen = (cust.frozenMs || 0) > 0;
      const barCol = isFrozen ? '#38b6ff' : ratio > 0.5 ? '#5a7d3a' : ratio > 0.25 ? '#f4a236' : '#c84b31';

      drawPixelBox(ctx, sb.x, sb.y, sb.w, sb.h, {
        fill: isServeHover ? '#f4b942' : hasTrayItems ? '#fff5df' : '#3a2318',
        border: '#2b1810',
        innerHighlight: isServeHover ? '#fff5df' : hasTrayItems ? '#ffffff' : '#5c3b28',
        innerShadow: isServeHover ? '#b57409' : hasTrayItems ? '#dec398' : '#21120c',
        dropShadow: null,
        pixelSize: 2,
      });

      // Name / Serve CTA clipped cleanly
      ctx.save();
      ctx.beginPath();
      ctx.rect(sb.x + 4, sb.y + 2, sb.w - 8, sb.h - 4);
      ctx.clip();
      ctx.font = `900 ${compact ? 9.5 : 11}px ${FONT_CJK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = isServeHover ? '#2b1810' : hasTrayItems ? '#123159' : '#fff5df';
      const serveHotkey = ['Q', 'W', 'E'][i];
      const roleTxt = getCustomerRole(lang, cust.archetypeId);
      const labelTxt = compact
        ? (hasTrayItems ? `${t(lang, 'station.serveBtn')} ${cust.name.split(' ')[0]}` : cust.name.split(' ')[0])
        : (hasTrayItems ? `${t(lang, 'station.serveBtn')} [${serveHotkey}] · ${cust.name}` : `${cust.name} · ${roleTxt}`);
      ctx.fillText(labelTxt, sb.x + 6, sb.y + (compact ? 3 : 4));
      ctx.restore();

      // Stepped Pixel Patience Bar
      const trackX = sb.x + 6;
      const trackY = sb.y + (compact ? 18 : 20);
      const trackW = sb.w - 12;
      const trackH = compact ? 5 : 6;
      ctx.fillStyle = '#2b1810';
      ctx.fillRect(trackX - 1, trackY - 1, trackW + 2, trackH + 2);
      ctx.fillStyle = '#5c4030';
      ctx.fillRect(trackX, trackY, trackW, trackH);
      const fillW = Math.max(0, Math.floor(trackW * ratio));
      if (fillW > 0) {
        ctx.fillStyle = barCol;
        ctx.fillRect(trackX, trackY, fillW, trackH);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(trackX, trackY, fillW, 2);
      }

      // Gleaming Pixel Brass Bell (¿Perdón? / 唔好意思？)
      const br = cLay.bellRect;
      const hoverBell = uiState.hoverHit?.kind === 'perdon' && uiState.hoverHit.slotIndex === i;
      const ringing = bellJiggles[i] > 0;

      drawPixelBox(ctx, br.x, br.y, br.w, br.h, {
        fill: cust.clarified ? '#1d4e89' : hoverBell ? '#ffe285' : '#f4b942',
        border: '#2b1810',
        innerHighlight: cust.clarified ? '#4b86c7' : '#fff5df',
        innerShadow: cust.clarified ? '#102a4c' : '#b87612',
        dropShadow: null,
        pixelSize: 2,
      });

      if (compact) {
        drawPixelSprite(ctx, ringing ? 'bell_ring' : 'bell', br.x + br.w / 2, br.y + br.h / 2, 2);
      } else {
        drawPixelSprite(ctx, ringing ? 'bell_ring' : 'bell', br.x + 15, br.y + br.h / 2, 2);
        ctx.font = `900 10.5px ${FONT_CJK}`;
        ctx.fillStyle = cust.clarified ? '#fff5df' : '#2b1810';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const bellTxt = cust.clarified ? `✓ ${t(lang, 'station.frozen')}` : t(lang, 'station.perdon');
        ctx.fillText(bellTxt, br.x + 28, br.y + br.h / 2 + 1);
      }
    }
  }

  function drawCounterAndWorkspaceBase() {
    const { counterY, counterLipH } = layout;

    // Warm pixel wood prep bench backdrop
    drawTiledPattern(ctx, 'wood_tile', 0, counterY + counterLipH, width, height - counterY - counterLipH, 2);
    // Warm sunlit glaze so crates pop cleanly
    ctx.fillStyle = 'rgba(244, 225, 188, 0.42)';
    ctx.fillRect(0, counterY + counterLipH, width, height - counterY - counterLipH);

    // Carved Oak Counter Ledge + Talavera Ceramic Pixel Mosaic Strip
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(0, counterY, width, counterLipH);
    drawTiledPattern(ctx, 'talavera_tile', 0, counterY + 2, width, counterLipH - 4, 1);
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(0, counterY, width, 2);
    ctx.fillRect(0, counterY + counterLipH - 2, width, 2);
  }

  function drawThermalStations(state, uiState, tNow, lang) {
    const { planchaBox, coolerBox, planchaSlots, coolerSlots, compact } = layout;
    const selItem = state.tray?.[state.selectedTrayIndex];
    const selDef = selItem ? INGREDIENTS[selItem.ingredientId] : null;
    const canPlacePlancha = Boolean(selDef && selDef.canGrill && selItem.temp !== TEMP_STATES.HOT && selItem.temp !== TEMP_STATES.BURNT);
    const canPlaceCooler = Boolean(selDef && selDef.canChill && selItem.temp !== TEMP_STATES.COLD && selItem.temp !== TEMP_STATES.BURNT);
    const draggingItem = uiState.dragState?.kind === 'tray_item';
    const fireFrame = Math.floor(tNow / 180) % 2;

    // --- LA PLANCHA (16-Bit Cast-Iron Sizzling Grill) ---
    drawPixelBox(ctx, planchaBox.x, planchaBox.y, planchaBox.w, planchaBox.h, {
      fill: '#332926',
      border: (canPlacePlancha || draggingItem) ? '#f4b942' : '#2b1810',
      innerHighlight: '#52433e',
      innerShadow: '#1c1513',
      dropShadow: 'rgba(43, 24, 16, 0.35)',
      pixelSize: 2,
    });

    ctx.font = `900 ${compact ? 10 : 11.5}px ${FONT_CJK}`;
    ctx.fillStyle = '#ffe285';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const hasTurbo = Boolean(state.upgrades?.faster_plancha);
    ctx.fillText(
      `🔥 ${t(lang, 'station.plancha')}${hasTurbo ? ' ⚡' : ''}`,
      planchaBox.x + 8,
      planchaBox.y + 5
    );

    planchaSlots.forEach((slot, idx) => {
      const occ = state.plancha?.[idx];
      const hovered = uiState.hoverHit?.kind === 'plancha_slot' && uiState.hoverHit.slotIndex === idx;

      drawPixelBox(ctx, slot.x, slot.y, slot.w, slot.h, {
        fill: hovered ? '#463834' : '#201917',
        border: hovered ? '#f4b942' : '#120d0c',
        innerHighlight: '#3b2e2a',
        innerShadow: '#0f0b0a',
        dropShadow: null,
        pixelSize: 2,
      });

      // Pixel burner sprite underneath!
      const burnerScale = Math.max(2, Math.min(4, Math.floor(Math.min(slot.w, slot.h) / 18)));
      const burnerKey = occ ? (fireFrame === 0 ? 'plancha_burner_fire_0' : 'plancha_burner_fire_1') : 'plancha_burner_idle';
      drawPixelSprite(ctx, burnerKey, slot.cx, slot.cy, burnerScale, { alpha: occ ? 0.95 : 0.72 });

      if (occ) {
        const displayTemp = occ.status === 'burnt' ? TEMP_STATES.BURNT : occ.status === 'ready' ? TEMP_STATES.HOT : occ.item.temp;
        const foodScale = Math.max(2, Math.min(3, Math.floor(Math.min(slot.w, slot.h) / 22)));
        drawFoodPixelSprite(ctx, occ.item.ingredientId, slot.cx, slot.cy - 4, foodScale, {
          temp: displayTemp,
          size: occ.item.size,
          modifiers: occ.item.modifiers,
          showModifiers: false,
          showTempBadge: false,
          frameIndex: fireFrame,
        });

        // Stepped Pixel Progress Bar at bottom of burner slot
        const barW = slot.w - 14;
        const barX = slot.x + 7;
        const barY = slot.y + slot.h - 14;
        ctx.fillStyle = '#120d0c';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 10);

        if (occ.status === 'cooking') {
          ctx.fillStyle = '#4a3a35';
          ctx.fillRect(barX, barY, barW, 8);
          ctx.fillStyle = '#f4a236';
          ctx.fillRect(barX, barY, Math.floor(barW * clamp(occ.cookProgress, 0, 1)), 8);
        } else if (occ.status === 'ready') {
          const danger = occ.burnProgress || 0;
          const flashRed = danger > 0.55 && Math.floor(tNow / 140) % 2 === 0;
          ctx.fillStyle = flashRed ? '#c84b31' : '#5a7d3a';
          ctx.fillRect(barX, barY, barW, 8);
          if (danger > 0.05) {
            ctx.fillStyle = danger > 0.55 ? '#ff2a2a' : '#f4b942';
            ctx.fillRect(barX, barY, Math.floor(barW * clamp(danger, 0, 1)), 4);
          }
          ctx.font = `900 ${compact ? 9 : 10}px ${FONT_CJK}`;
          ctx.fillStyle = flashRed ? '#ff6b6b' : '#b7e4c7';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(danger > 0.65 ? `⚠ ${t(lang, 'station.ready')}` : t(lang, 'station.ready'), slot.cx, slot.y + 3);
        } else if (occ.status === 'burnt') {
          ctx.fillStyle = '#9e1c20';
          ctx.fillRect(barX, barY, barW, 8);
          ctx.font = `900 ${compact ? 8.5 : 9.5}px ${FONT_CJK}`;
          ctx.fillStyle = '#ffb3b8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(t(lang, 'station.burnt'), slot.cx, slot.y + 3);
        }
      } else {
        ctx.font = `800 ${compact ? 9 : 10.5}px ${FONT_CJK}`;
        ctx.fillStyle = canPlacePlancha ? '#ffe285' : 'rgba(255, 245, 223, 0.48)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(canPlacePlancha ? `+ ${t(lang, 'station.hotBtn')} [P]` : '· · ·', slot.cx, slot.y + slot.h - 4);
      }
    });

    // --- NEVERA FRÍO (16-Bit Frosty Ice Cooler) ---
    drawPixelBox(ctx, coolerBox.x, coolerBox.y, coolerBox.w, coolerBox.h, {
      fill: '#1b4965',
      border: (canPlaceCooler || draggingItem) ? '#90e0ef' : '#2b1810',
      innerHighlight: '#3d7da1',
      innerShadow: '#0f2b3d',
      dropShadow: 'rgba(43, 24, 16, 0.35)',
      pixelSize: 2,
    });

    ctx.font = `900 ${compact ? 10 : 11.5}px ${FONT_CJK}`;
    ctx.fillStyle = '#caf0f8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const hasAutoIce = Boolean(state.upgrades?.auto_ice);
    ctx.fillText(
      `❄ ${t(lang, 'station.cooler')}${hasAutoIce ? ' ⚡' : ''}`,
      coolerBox.x + 8,
      coolerBox.y + 5
    );

    coolerSlots.forEach((slot, idx) => {
      const occ = state.cooler?.[idx];
      const hovered = uiState.hoverHit?.kind === 'cooler_slot' && uiState.hoverHit.slotIndex === idx;

      drawPixelBox(ctx, slot.x, slot.y, slot.w, slot.h, {
        fill: hovered ? '#2d6a8e' : '#123347',
        border: hovered ? '#caf0f8' : '#0b202e',
        innerHighlight: '#2b5e7c',
        innerShadow: '#081822',
        dropShadow: null,
        pixelSize: 2,
      });

      const wellScale = Math.max(2, Math.min(4, Math.floor(Math.min(slot.w, slot.h) / 18)));
      drawPixelSprite(ctx, fireFrame === 0 ? 'nevera_well_0' : 'nevera_well_1', slot.cx, slot.cy, wellScale, { alpha: 0.78 });

      if (occ) {
        const foodScale = Math.max(2, Math.min(3, Math.floor(Math.min(slot.w, slot.h) / 22)));
        drawFoodPixelSprite(ctx, occ.item.ingredientId, slot.cx, slot.cy - 4, foodScale, {
          temp: occ.status === 'ready' ? TEMP_STATES.COLD : occ.item.temp,
          size: occ.item.size,
          modifiers: occ.item.modifiers,
          showModifiers: false,
          showTempBadge: false,
          frameIndex: fireFrame,
        });

        const barW = slot.w - 14;
        const barX = slot.x + 7;
        const barY = slot.y + slot.h - 14;
        ctx.fillStyle = '#081822';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 10);
        ctx.fillStyle = '#1f4e68';
        ctx.fillRect(barX, barY, barW, 8);
        ctx.fillStyle = occ.status === 'ready' ? '#48cae4' : '#90e0ef';
        ctx.fillRect(barX, barY, Math.floor(barW * (occ.status === 'ready' ? 1 : clamp(occ.chillProgress, 0, 1))), 8);

        if (occ.status === 'ready') {
          ctx.font = `900 ${compact ? 9 : 10}px ${FONT_CJK}`;
          ctx.fillStyle = '#caf0f8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(`❄ ${t(lang, 'station.ready')}`, slot.cx, slot.y + 3);
        }
      } else {
        ctx.font = `800 ${compact ? 9 : 10.5}px ${FONT_CJK}`;
        ctx.fillStyle = canPlaceCooler ? '#caf0f8' : 'rgba(202, 240, 248, 0.5)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(canPlaceCooler ? `+ ${t(lang, 'station.coldBtn')} [F]` : '❄', slot.cx, slot.y + slot.h - 4);
      }
    });
  }

  function drawPantryAndModifiers(state, uiState, tNow, lang) {
    const { pantryBox, modBox, sizeBox, ingredients, modifiers, sizes, compact } = layout;
    const unlockedIngs = new Set(state.dayConfig?.unlockedIngredients || INGREDIENT_IDS);
    const unlockedMods = new Set(state.dayConfig?.unlockedModifiers || MODIFIER_IDS);
    const selItem = state.tray?.[state.selectedTrayIndex];
    const selDef = selItem ? INGREDIENTS[selItem.ingredientId] : null;
    const trayFull = (state.tray?.length || 0) >= (state.trayCapacity || 3);
    const frameIdx = Math.floor(tNow / 300) % 4;

    // --- PANTRY CRATES (DESPENSA) ---
    drawPixelBox(ctx, pantryBox.x, pantryBox.y, pantryBox.w, pantryBox.h, {
      fill: '#f4e1bc',
      border: '#2b1810',
      innerHighlight: '#fff5df',
      innerShadow: '#d1b07b',
      dropShadow: 'rgba(43, 24, 16, 0.3)',
      pixelSize: 2,
    });

    ctx.font = `900 ${compact ? 10 : 11.5}px ${FONT_CJK}`;
    ctx.fillStyle = '#5c3822';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`🧺 ${t(lang, 'station.pantry')}`, pantryBox.x + 9, pantryBox.y + (compact ? 4 : 5));

    for (const ing of ingredients) {
      const def = INGREDIENTS[ing.id];
      const locked = !unlockedIngs.has(ing.id);
      const hovered = !locked && uiState.hoverHit?.kind === 'ingredient' && uiState.hoverHit.ingredientId === ing.id;

      drawPixelBox(ctx, ing.x, ing.y, ing.w, ing.h, {
        fill: locked ? '#dfcca9' : hovered ? '#ffe9a8' : '#fffbf0',
        border: locked ? '#9e8462' : hovered ? '#c84b31' : '#2b1810',
        innerHighlight: locked ? '#e8d9bc' : '#ffffff',
        innerShadow: locked ? '#c8b28d' : '#e6cfa3',
        dropShadow: null,
        pixelSize: 2,
      });

      const foodScale = compact ? 2 : (ing.h > 72 ? 3 : 2);
      const iconY = ing.y + Math.floor(ing.h * (lang === 'es' || compact ? 0.42 : 0.36));
      drawFoodPixelSprite(ctx, ing.id, ing.cx, iconY, foodScale, {
        temp: def.defaultTemp,
        showModifiers: false,
        showTempBadge: false,
        frameIndex: frameIdx,
        alpha: locked ? 0.32 : 1,
      });

      if (!locked && !compact) {
        ctx.font = '800 9.5px Consolas, monospace';
        ctx.fillStyle = 'rgba(92, 56, 34, 0.65)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(HOTKEY_LABELS[ing.idx], ing.x + 5, ing.y + 4);
      }

      // Spanish noun (primary learning label) + optional compact EN/粵語 subtitle!
      const showSub = !compact && lang !== 'es' && ing.h >= 66;
      ctx.font = `900 ${compact ? 9.5 : 11}px ${FONT_CJK}`;
      ctx.fillStyle = locked ? '#8d7559' : '#2b1810';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(def.singular, ing.cx, ing.y + ing.h - (showSub ? 14 : 3));

      if (showSub) {
        ctx.font = `700 9.5px ${FONT_CJK}`;
        ctx.fillStyle = locked ? '#9d876c' : '#7c4c2b';
        ctx.fillText(getIngredientLabel(lang, ing.id), ing.cx, ing.y + ing.h - 3);
      }

      if (locked) {
        ctx.font = `800 8.5px ${FONT_CJK}`;
        ctx.fillStyle = '#7c4c2b';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText(`D${def.unlockDay}`, ing.x + ing.w - 4, ing.y + 3);
      } else if (trayFull && hovered) {
        ctx.font = `800 8.5px ${FONT_CJK}`;
        ctx.fillStyle = '#c1121f';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText('MAX', ing.x + ing.w - 4, ing.y + 3);
      }
    }

    // --- CONDIMENTS / MODIFIERS (CON / SIN) ---
    drawPixelBox(ctx, modBox.x, modBox.y, modBox.w, modBox.h, {
      fill: '#f4e1bc',
      border: '#2b1810',
      innerHighlight: '#fff5df',
      innerShadow: '#d1b07b',
      dropShadow: 'rgba(43, 24, 16, 0.3)',
      pixelSize: 2,
    });

    ctx.font = `900 ${compact ? 9.5 : 11}px ${FONT_CJK}`;
    ctx.fillStyle = '#5c3822';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const modTitle = selDef
      ? `🧂 ${t(lang, 'station.condiments')} · ${selDef.singular}`
      : `🧂 ${t(lang, 'station.condiments')}`;
    ctx.fillText(modTitle, modBox.x + 8, modBox.y + (compact ? 3 : 4));

    for (const m of modifiers) {
      const def = MODIFIERS[m.id];
      const locked = !unlockedMods.has(m.id);
      const allowed = Boolean(selDef && selDef.allowedModifiers.includes(m.id));
      const active = Boolean(selItem && selItem.modifiers?.includes(m.id));
      const hovered = !locked && allowed && uiState.hoverHit?.kind === 'modifier' && uiState.hoverHit.modifierId === m.id;

      drawPixelBox(ctx, m.x, m.y, m.w, m.h, {
        fill: locked
          ? '#dfcca9'
          : active
            ? '#d8f3dc'
            : hovered
              ? '#ffe9a8'
              : allowed
                ? '#fffbf0'
                : '#ece0c9',
        border: active ? '#2d6a4f' : hovered ? '#c84b31' : (allowed ? '#2b1810' : '#9e8462'),
        innerHighlight: '#ffffff',
        innerShadow: active ? '#95d5b2' : '#dcc398',
        dropShadow: null,
        pixelSize: 2,
      });

      const modScale = compact ? 1 : 2;
      drawPixelSprite(ctx, m.id, m.cx, m.y + Math.floor(m.h * 0.36), modScale, {
        alpha: locked || (!allowed && !active) ? 0.38 : 1,
      });

      const lbl = compact
        ? (COMPACT_MOD_LABELS[lang]?.[m.id] || getModifierLabel(lang, m.id))
        : (lang === 'es'
          ? (m.id === 'salsa_picante' ? 'picante' : def.spanish)
          : getModifierLabel(lang, m.id));
      let modFontSize = compact ? 8.5 : 9.5;
      ctx.font = `800 ${modFontSize}px ${FONT_CJK}`;
      if (ctx.measureText(lbl).width > m.w - 4) {
        modFontSize = compact ? 7.5 : 8.5;
        ctx.font = `800 ${modFontSize}px ${FONT_CJK}`;
      }
      ctx.fillStyle = locked || (!allowed && !active) ? '#8d7559' : active ? '#1b4332' : '#2b1810';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(lbl, m.cx, m.y + m.h - 3);

      if (active) {
        ctx.font = '900 10px sans-serif';
        ctx.fillStyle = '#1b4332';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText('✓', m.x + m.w - 3, m.y + 2);
      } else if (locked) {
        ctx.font = '800 8px sans-serif';
        ctx.fillStyle = '#7c4c2b';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText(`D${def.unlockDay}`, m.x + m.w - 3, m.y + 2);
      }
    }

    // --- SIZE RAIL (TAMAÑO) ---
    const allowSizes = Boolean(state.dayConfig?.allowSizes);
    drawPixelBox(ctx, sizeBox.x, sizeBox.y, sizeBox.w, sizeBox.h, {
      fill: allowSizes ? '#f4e1bc' : '#e6d4b3',
      border: '#2b1810',
      innerHighlight: '#fff5df',
      innerShadow: '#d1b07b',
      dropShadow: 'rgba(43, 24, 16, 0.25)',
      pixelSize: 2,
    });

    ctx.font = `900 ${compact ? 9 : 10.5}px ${FONT_CJK}`;
    ctx.fillStyle = allowSizes ? '#5c3822' : '#8b735b';
    ctx.textAlign = 'left';
    ctx.textBaseline = compact ? 'top' : 'middle';
    ctx.fillText(
      allowSizes ? `📏 ${t(lang, 'station.size')}` : '📏 D3+',
      sizeBox.x + 7,
      compact ? sizeBox.y + 3 : sizeBox.y + sizeBox.h / 2
    );

    for (const s of sizes) {
      const selected = Boolean(selItem && selItem.size === s.size);
      const hovered = allowSizes && uiState.hoverHit?.kind === 'size' && uiState.hoverHit.size === s.size;
      drawPixelBox(ctx, s.x, s.y, s.w, s.h, {
        fill: !allowSizes ? '#d9c6a3' : selected ? '#1d4e89' : hovered ? '#ffe285' : '#fffbf0',
        border: '#2b1810',
        innerHighlight: selected ? '#4b86c7' : '#ffffff',
        innerShadow: selected ? '#102a4c' : '#d6bc92',
        dropShadow: null,
        pixelSize: 2,
      });

      ctx.font = `900 ${compact ? 10 : 11}px ${FONT_CJK}`;
      ctx.fillStyle = !allowSizes ? '#8d7860' : selected ? '#fff5df' : '#2b1810';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(compact ? s.short : getSizeLabel(lang, s.size), s.x + Math.floor(s.w / 2), s.y + Math.floor(s.h / 2) + 0.5);
    }
  }

  function drawServingTray(state, uiState, tNow, lang) {
    const { trayBox, styleBtns, traySurface, quickPlanchaBtn, quickCoolerBtn, clearTrayBtn, compact } = layout;
    const allowStyle = Boolean(state.dayConfig?.allowServingStyle);
    const isBag = state.servingStyle === SERVING_STYLES.PARA_LLEVAR;
    const selIdx = state.selectedTrayIndex ?? -1;
    const selItem = selIdx >= 0 ? state.tray?.[selIdx] : null;
    const selDef = selItem ? INGREDIENTS[selItem.ingredientId] : null;
    const hasItems = (state.tray?.length || 0) > 0;
    const frameIdx = Math.floor(tNow / 240) % 4;

    drawPixelBox(ctx, trayBox.x, trayBox.y, trayBox.w, trayBox.h, {
      fill: '#fff5df',
      border: hasItems ? '#c84b31' : '#2b1810',
      innerHighlight: '#ffffff',
      innerShadow: '#dcc398',
      dropShadow: 'rgba(43, 24, 16, 0.35)',
      pixelSize: 2,
    });

    // Para aquí / Para llevar pixel toggle buttons
    for (const b of styleBtns) {
      const active = state.servingStyle === b.style;
      const hovered = allowStyle && uiState.hoverHit?.kind === 'serving_style' && uiState.hoverHit.style === b.style;
      const isToGo = b.style === SERVING_STYLES.PARA_LLEVAR;
      drawPixelBox(ctx, b.x, b.y, b.w, b.h, {
        fill: active ? '#1d4e89' : hovered ? '#ffe285' : '#f4e1bc',
        border: '#2b1810',
        innerHighlight: active ? '#4b86c7' : '#fff5df',
        innerShadow: active ? '#102a4c' : '#cfb282',
        dropShadow: null,
        pixelSize: 2,
      });

      drawPixelSprite(ctx, isToGo ? 'bag' : 'plate', b.x + 15, b.y + b.h / 2, 1);
      ctx.font = `900 ${compact ? 10 : 11}px ${FONT_CJK}`;
      ctx.fillStyle = active ? '#fff5df' : allowStyle ? '#2b1810' : '#8d7559';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lbl = isToGo ? t(lang, 'station.serveToGo') : t(lang, 'station.serveHere');
      ctx.fillText(lbl, b.x + Math.floor(b.w / 2) + 8, b.y + Math.floor(b.h / 2) + 0.5);
    }

    // Serving Surface (Talavera Pixel Platter vs Kraft Pixel Bag)
    if (isBag) {
      drawPixelBox(ctx, traySurface.x, traySurface.y, traySurface.w, traySurface.h, {
        fill: '#d4a373',
        border: '#2b1810',
        innerHighlight: '#e8c298',
        innerShadow: '#9e6b3b',
        dropShadow: null,
        pixelSize: 2,
      });
    } else {
      drawPixelBox(ctx, traySurface.x, traySurface.y, traySurface.w, traySurface.h, {
        fill: '#fffdf8',
        border: '#1d4e89',
        innerHighlight: '#ffffff',
        innerShadow: '#c7daf0',
        dropShadow: null,
        pixelSize: 2,
      });
    }

    // Tray Caption
    ctx.font = `900 ${compact ? 9.5 : 10.5}px ${FONT_CJK}`;
    ctx.fillStyle = isBag ? '#4a2511' : '#123159';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const trayCaption = hasItems
      ? `✨ ${t(lang, 'station.dragToServe')}`
      : t(lang, 'station.emptyTray');
    ctx.fillText(trayCaption, traySurface.x + Math.floor(traySurface.w / 2), traySurface.y + 4);

    // Tray Slots
    const traySlots = getTraySlotRects(state.trayCapacity);
    for (const ts of traySlots) {
      const item = state.tray?.[ts.index];
      const isSelected = ts.index === selIdx && Boolean(item);
      const hovered = uiState.hoverHit?.kind === 'tray_slot' && uiState.hoverHit.index === ts.index;

      drawPixelBox(ctx, ts.x, ts.y, ts.w, ts.h, {
        fill: item
          ? (isSelected ? '#ffe9a8' : '#fffdf6')
          : 'rgba(43, 24, 16, 0.08)',
        border: isSelected ? '#c84b31' : hovered ? '#f4b942' : 'rgba(43, 24, 16, 0.35)',
        innerHighlight: item ? '#ffffff' : null,
        innerShadow: item ? '#e3cba0' : null,
        dropShadow: null,
        pixelSize: 2,
      });

      if (item) {
        const def = INGREDIENTS[item.ingredientId];
        const foodScale = compact ? 2 : (ts.h > 85 ? 3 : 2);
        drawFoodPixelSprite(ctx, item.ingredientId, ts.cx, ts.cy - (compact ? 4 : 7), foodScale, {
          temp: item.temp,
          size: item.size,
          modifiers: item.modifiers,
          showModifiers: true,
          showTempBadge: true,
          frameIndex: frameIdx,
        });

        ctx.font = `900 ${compact ? 9 : 10}px ${FONT_CJK}`;
        ctx.fillStyle = item.temp === TEMP_STATES.BURNT ? '#c1121f' : '#2b1810';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const sizeTag = item.size === SIZES.GRANDE ? ' (G)' : item.size === SIZES.PEQUENO ? ' (P)' : '';
        ctx.fillText(`${def.singular}${sizeTag}`, ts.cx, ts.y + ts.h - 3);

        // Remove × button
        const rb = ts.removeBtn;
        const hoverRem = uiState.hoverHit?.kind === 'tray_remove' && uiState.hoverHit.index === ts.index;
        ctx.fillStyle = '#2b1810';
        ctx.fillRect(rb.x, rb.y, rb.w, rb.h);
        ctx.fillStyle = hoverRem ? '#c1121f' : '#6c584c';
        ctx.fillRect(rb.x + 1, rb.y + 1, rb.w - 2, rb.h - 2);
        ctx.font = '900 10px sans-serif';
        ctx.fillStyle = '#fff5df';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('×', rb.x + rb.w / 2, rb.y + rb.h / 2 + 0.5);
      } else {
        ctx.font = '800 10px Consolas, monospace';
        ctx.fillStyle = 'rgba(43, 24, 16, 0.35)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`#${ts.index + 1}`, ts.cx, ts.cy);
      }
    }

    // Quick Action Pixel Buttons under Tray
    const canGrill = Boolean(selDef && selDef.canGrill && selItem.temp !== TEMP_STATES.HOT && selItem.temp !== TEMP_STATES.BURNT && state.plancha?.some((s) => s === null));
    const canChill = Boolean(selDef && selDef.canChill && selItem.temp !== TEMP_STATES.COLD && selItem.temp !== TEMP_STATES.BURNT && state.cooler?.some((s) => s === null));

    const drawActionBtn = (rect, label, enabled, fill, hi, sh, txtCol, hitKind) => {
      const hovered = enabled && uiState.hoverHit?.kind === hitKind;
      drawPixelBox(ctx, rect.x, rect.y, rect.w, rect.h, {
        fill: !enabled ? '#dfd2ba' : hovered ? '#f4b942' : fill,
        border: !enabled ? '#9e8c72' : '#2b1810',
        innerHighlight: !enabled ? '#ede3cf' : hovered ? '#fff5df' : hi,
        innerShadow: !enabled ? '#c4b49a' : hovered ? '#b87612' : sh,
        dropShadow: null,
        pixelSize: 2,
      });

      ctx.font = `900 ${compact ? 10 : 11}px ${FONT_CJK}`;
      ctx.fillStyle = !enabled ? '#8d7d66' : hovered ? '#2b1810' : txtCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, rect.x + Math.floor(rect.w / 2), rect.y + Math.floor(rect.h / 2) + 0.5);
    };

    drawActionBtn(quickPlanchaBtn, `🔥 ${t(lang, 'station.hotBtn')}`, canGrill, '#c84b31', '#e66a4c', '#8e311d', '#fff5df', 'quick_plancha');
    drawActionBtn(quickCoolerBtn, `❄ ${t(lang, 'station.coldBtn')}`, canChill, '#1d78a6', '#45a6d4', '#104a69', '#fff5df', 'quick_cooler');
    drawActionBtn(clearTrayBtn, `🗑 ${t(lang, 'station.trash')}`, hasItems, '#6c584c', '#8c7567', '#3d2f28', '#fff5df', 'clear_tray');
  }

  function drawArcsAndDragGhost(dtMs, uiState, tNow) {
    const frameIdx = Math.floor(tNow / 200) % 4;
    for (let i = itemArcs.length - 1; i >= 0; i--) {
      const a = itemArcs[i];
      a.t += dtMs;
      const p = clamp(a.t / a.dur, 0, 1);
      const x = snap(a.fromX + (a.toX - a.fromX) * p);
      const y = snap(a.fromY + (a.toY - a.fromY) * p - Math.sin(p * Math.PI) * 54);
      drawFoodPixelSprite(ctx, a.ingredientId, x, y, 3, {
        temp: a.temp,
        showModifiers: false,
        showTempBadge: false,
        frameIndex: frameIdx,
      });
      if (p >= 1) itemArcs.splice(i, 1);
    }

    const drag = uiState.dragState;
    if (drag && drag.moved) {
      ctx.save();
      ctx.globalAlpha = 0.94;
      if (drag.kind === 'ingredient' || drag.kind === 'tray_item') {
        drawFoodPixelSprite(ctx, drag.ingredientId, snap(drag.x), snap(drag.y), 3, {
          temp: drag.temp || TEMP_STATES.AMBIENT,
          frameIndex: frameIdx,
        });
      } else if (drag.kind === 'tray') {
        drawPixelBox(ctx, snap(drag.x - 54), snap(drag.y - 26), 108, 52, {
          fill: drag.isBag ? '#d4a373' : '#fffdf8',
          border: '#f4b942',
          innerHighlight: '#ffffff',
          innerShadow: '#c7a474',
          dropShadow: 'rgba(43, 24, 16, 0.45)',
          pixelSize: 2,
        });
        const items = drag.items || [];
        items.slice(0, 4).forEach((it, idx) => {
          const ox = Math.round((idx - (items.length - 1) / 2) * 24);
          drawFoodPixelSprite(ctx, it.ingredientId, snap(drag.x + ox), snap(drag.y), 2, {
            temp: it.temp,
            showModifiers: false,
            showTempBadge: false,
          });
        });
      }
      ctx.restore();
    }
  }

  function render(state, uiState = {}, dtMs = 16, vfxSystem = null) {
    if (!layout) resize();
    const tNow = uiState.nowMs || performance.now();
    const lang = normalizeLang(uiState.lang || 'en');

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    if (vfxSystem && typeof vfxSystem.getShakeOffset === 'function') {
      const shake = vfxSystem.getShakeOffset();
      if (shake && (shake.x || shake.y)) {
        ctx.translate(snap(shake.x), snap(shake.y));
      }
    }

    ctx.clearRect(-20, -20, width + 40, height + 40);

    drawPlazaBackground(tNow, Boolean(state?.fiestaFever));
    if (state) {
      drawCustomers(state, uiState, dtMs, tNow, lang);
    }
    drawCounterAndWorkspaceBase();
    if (state) {
      drawThermalStations(state, uiState, tNow, lang);
      drawPantryAndModifiers(state, uiState, tNow, lang);
      drawServingTray(state, uiState, tNow, lang);
    }
    drawArcsAndDragGhost(dtMs, uiState, tNow);

    if (vfxSystem && typeof vfxSystem.render === 'function') {
      vfxSystem.render(ctx);
    }

    ctx.restore();
  }

  return {
    resize,
    getLayout,
    hitTest,
    render,
    triggerItemArc,
    triggerBellRing,
    triggerCustomerPop,
  };
}
