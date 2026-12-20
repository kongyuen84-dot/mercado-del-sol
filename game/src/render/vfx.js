/**
 * Mercado del Sol — Cozy 16-Bit Pixel-Art VFX & Visual Juice System
 * Crisp integer-snapped pixel steam puffs, sizzle sparks, frost diamond sparkles,
 * spinning 16-bit gold coins, square Fiesta confetti, stepped pixel rings,
 * pixel-bordered floating callouts (EN / 粵語 / ES), and integer micro screen-shake.
 *
 * Uses Math.random() strictly for visual decoration (never touches simulation RNG).
 */

import { EVENTS, SERVING_STYLES } from '../engine/contract.js';

const PX = 2; // Base pixel art unit (2x logical pixel grid for cozy 16-bit crispness)

const OUTLINE_DARK = '#2B1810';

const CONFETTI_COLORS = [
  '#C84B31', // terracotta
  '#F4B942', // sunlit gold
  '#E63946', // crimson chili
  '#2A9D8F', // Talavera teal
  '#1D4E89', // cobalt ceramic
  '#F4D35E', // saffron yellow
  '#5A7D3A', // olive leaf
  '#FFF5DF', // warm plaster cream
];

const STEAM_LIGHT_RAMP = ['#FFF5DF', '#F3DFC1', '#DEC39E'];
const STEAM_DARK_RAMP = ['#6B5954', '#4A3C38', '#2B1810'];

const PRAISE_FALLBACKS = ['¡Perfecto!', '¡Qué rico!', '¡Olé!', '¡Delicioso!', '¡Estupendo!'];

// Built-in trilingual labels for floating VFX badges (en / yue / es)
const VFX_TEXT = Object.freeze({
  en: Object.freeze({
    vip: '★ VIP Guest!',
    hurry: 'Hurry!',
    leftAngry: 'Too slow!',
    paraAqui: 'Dine in',
    paraLlevar: 'Takeaway',
    hotReady: 'Hot & Ready!',
    burnt: 'Burnt!',
    coldReady: 'Ice Cold!',
    rejected: 'Not here!',
    wrongOrder: 'Wrong order!',
    perdon: '¿Perdón? (Hint)',
    fever: '★ FIESTA FEVER! ★',
    upgraded: '★ Upgraded!',
    dayWin: '☀ Day Complete!',
    campaignWin: '★ Grand Fiesta Won!',
    dayFail: 'Try again!',
    streak: (n) => `Streak x${n}!`,
    dayStart: (d) => `Day ${d}!`,
  }),
  yue: Object.freeze({
    vip: '★ VIP 貴賓！',
    hurry: '快啲呀！',
    leftAngry: '太慢啦！',
    paraAqui: '堂食',
    paraLlevar: '外賣',
    hotReady: '熱辣辣！',
    burnt: '燒燶咗！',
    coldReady: '凍冰冰！',
    rejected: '放唔到！',
    wrongOrder: '錯單呀！',
    perdon: '唔好意思？',
    fever: '★ 派對狂熱！★',
    upgraded: '★ 升級完成！',
    dayWin: '☀ 收工大吉！',
    campaignWin: '★ 大滿貫完成！',
    dayFail: '再嚟過啦！',
    streak: (n) => `連勝 x${n}！`,
    dayStart: (d) => `第 ${d} 日！`,
  }),
  es: Object.freeze({
    vip: '★ ¡Cliente VIP!',
    hurry: '¡Prisa!',
    leftAngry: '¡Qué lento!',
    paraAqui: 'Para aquí',
    paraLlevar: 'Para llevar',
    hotReady: '¡Caliente!',
    burnt: '¡Quemado!',
    coldReady: '¡Bien frío!',
    rejected: '¡Aquí no!',
    wrongOrder: '¡Eso no es!',
    perdon: '¿Perdón?',
    fever: '★ ¡FIESTA FEVER! ★',
    upgraded: '★ ¡Mejora lista!',
    dayWin: '☀ ¡Día Completado!',
    campaignWin: '★ ¡Gran Fiesta!',
    dayFail: '¡Inténtalo de nuevo!',
    streak: (n) => `¡Racha x${n}!`,
    dayStart: (d) => `¡Día ${d}!`,
  }),
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function randRange(lo, hi) {
  return lo + Math.random() * (hi - lo);
}

function snap(v, grid = PX) {
  return Math.round(v / grid) * grid;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function resolveLang(lang) {
  if (lang === 'yue' || lang === 'es' || lang === 'en') return lang;
  return 'es';
}

/**
 * Resolve anchor coordinates safely even when callers omit optional anchor entries.
 */
function resolveAnchor(anchors, key, index = 0) {
  const a = anchors || {};
  const w = a.width || 1280;
  const h = a.height || 720;

  if (key === 'customers') {
    if (Array.isArray(a.customers) && a.customers[index]) return a.customers[index];
    const xs = [w * 0.24, w * 0.50, w * 0.76];
    return { x: xs[index % 3], y: h * 0.26 };
  }
  if (key === 'plancha') {
    if (Array.isArray(a.plancha) && a.plancha[index]) return a.plancha[index];
    return { x: w * (0.18 + (index % 2) * 0.11), y: h * 0.62 };
  }
  if (key === 'cooler') {
    if (Array.isArray(a.cooler) && a.cooler[index]) return a.cooler[index];
    return { x: w * (0.74 + (index % 2) * 0.10), y: h * 0.62 };
  }
  if (key === 'coinCounter') {
    return a.coinCounter || { x: w * 0.86, y: 42 };
  }
  if (key === 'tray') {
    return a.tray || { x: w * 0.50, y: h * 0.72 };
  }
  if (key === 'bell') {
    return a.bell || { x: w * 0.88, y: h * 0.44 };
  }
  return a.center || { x: w * 0.50, y: h * 0.45 };
}

export function createVfxSystem() {
  const particles = [];
  const coins = [];
  const callouts = [];
  const rings = [];

  let shakeTrauma = 0;
  let shakeTime = 0;
  let reducedMotion = false;
  let ambientClock = 0;
  let currentLang = 'en';

  const MAX_PARTICLES = 260;

  function pushParticle(p) {
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }
    particles.push(p);
  }

  // ==================== SPAWNERS ====================

  /** Blocky rising 16-bit pixel steam puffs (4x4 / 6x6 / 8x8 stepped squares) */
  function spawnSteam(x, y, count = 4, dark = false) {
    const n = reducedMotion ? Math.min(count, 2) : count;
    for (let i = 0; i < n; i++) {
      pushParticle({
        kind: 'steam',
        x: x + randRange(-16, 16),
        y: y + randRange(-6, 6),
        vx: randRange(-10, 10),
        vy: randRange(-46, -24),
        baseSize: Math.random() < 0.5 ? 4 : 6,
        age: 0,
        life: randRange(0.72, 1.18),
        phase: randRange(0, Math.PI * 2),
        swayAmp: randRange(10, 18),
        dark: Boolean(dark),
      });
    }
  }

  /** Warm orange/gold (or crimson) crisp pixel sizzle sparks */
  function spawnSparks(x, y, count = 8, color = '#F4B942') {
    const n = reducedMotion ? Math.min(count, 3) : count;
    for (let i = 0; i < n; i++) {
      const angle = randRange(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = randRange(58, 158);
      pushParticle({
        kind: 'spark',
        x: x + randRange(-12, 12),
        y: y + randRange(-6, 6),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 270,
        size: Math.random() < 0.35 ? 4 : 2,
        cross: Math.random() < 0.28,
        age: 0,
        life: randRange(0.28, 0.56),
        color,
      });
    }
  }

  /** Crisp 16-bit cyan pixel diamond/cross frost sparkles */
  function spawnFrost(x, y, count = 7) {
    const n = reducedMotion ? Math.min(count, 3) : count;
    for (let i = 0; i < n; i++) {
      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(16, 62);
      pushParticle({
        kind: 'frost',
        x: x + randRange(-20, 20),
        y: y + randRange(-14, 14),
        vx: Math.cos(angle) * speed * 0.55,
        vy: Math.sin(angle) * speed * 0.55 - 16,
        variant: i % 2, // 0 = plus cross, 1 = pixel diamond
        age: 0,
        life: randRange(0.45, 0.85),
        color: i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#CAF0F8' : '#48CAE4',
      });
    }
  }

  /** Stepped 16-bit pixel acoustic/station ripple ring */
  function spawnRing(x, y, color = '#F4B942', maxRadius = 54, lineWidth = 2) {
    rings.push({
      x,
      y,
      color,
      radius: 8,
      maxRadius,
      lineWidth: Math.max(2, Math.round(lineWidth / 2) * 2),
      age: 0,
      life: 0.4,
    });
  }

  /** Square 16-bit Fiesta pixel confetti */
  function spawnConfetti(x, y, count = 34, spreadWidth = 260) {
    const n = reducedMotion ? Math.min(count, 12) : count;
    for (let i = 0; i < n; i++) {
      const angle = randRange(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = randRange(120, 330);
      pushParticle({
        kind: 'confetti',
        x: x + randRange(-spreadWidth * 0.35, spreadWidth * 0.35),
        y: y + randRange(-18, 12),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randRange(36, 110),
        gravity: 330,
        drag: 0.984,
        w: i % 3 === 0 ? 6 : 4,
        h: i % 2 === 0 ? 4 : 6,
        flipSpeed: randRange(9, 15),
        wobblePhase: randRange(0, Math.PI * 2),
        age: 0,
        life: randRange(1.05, 1.85),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      });
    }
  }

  /** Spinning 16-bit pixel gold euro coins arcing to HUD counter */
  function spawnCoins(fromX, fromY, toX, toY, count = 5) {
    const n = clamp(count, 1, reducedMotion ? 3 : 10);
    for (let i = 0; i < n; i++) {
      const midX = (fromX + toX) * 0.5 + randRange(-72, 72);
      const midY = Math.min(fromY, toY) - randRange(60, 124);
      coins.push({
        startX: fromX + randRange(-14, 14),
        startY: fromY + randRange(-8, 8),
        ctrlX: midX,
        ctrlY: midY,
        endX: toX,
        endY: toY,
        delay: i * 0.055,
        age: 0,
        duration: randRange(0.54, 0.70),
        spinPhase: i * 0.7,
      });
    }
  }

  /**
   * Pixel-bordered floating callout badge (`2px` `#2B1810` dark outline + hard pixel shadow).
   * style: 'praise' | 'coin' | 'streak' | 'fever' | 'warn' | 'error' | 'chill' | 'info'
   */
  function spawnCallout(x, y, text, style = 'praise', extra = {}) {
    if (!text) return;
    const palettes = {
      praise: { bg: '#FFF5DF', border: OUTLINE_DARK, accent: '#E76F51', text: '#A8321A', scale: 1.04 },
      coin:   { bg: '#FFE89E', border: OUTLINE_DARK, accent: '#F4B942', text: '#6E3702', scale: 1.0 },
      streak: { bg: '#C84B31', border: OUTLINE_DARK, accent: '#F4B942', text: '#FFF5DF', scale: 1.08 },
      fever:  { bg: '#F4B942', border: OUTLINE_DARK, accent: '#C84B31', text: '#2B1810', scale: 1.14 },
      warn:   { bg: '#FFE0B5', border: OUTLINE_DARK, accent: '#D62828', text: '#8C1D18', scale: 1.02 },
      error:  { bg: '#4A2525', border: OUTLINE_DARK, accent: '#E63946', text: '#FFE8E8', scale: 1.02 },
      chill:  { bg: '#DFF7FD', border: OUTLINE_DARK, accent: '#48CAE4', text: '#0B4F6C', scale: 0.98 },
      info:   { bg: '#EAF6EA', border: OUTLINE_DARK, accent: '#5A7D3A', text: '#1D4E89', scale: 0.98 },
    };
    const pal = palettes[style] || palettes.praise;
    callouts.push({
      x,
      y,
      text: String(text),
      bg: pal.bg,
      border: pal.border,
      accent: pal.accent,
      textColor: pal.text,
      targetScale: (extra.scale || pal.scale),
      vy: extra.vy ?? -44,
      age: 0,
      life: extra.life ?? 1.25,
    });
  }

  /** Integer-snapped micro screen-shake impulse (0..1 intensity) */
  function triggerShake(intensity = 0.55) {
    if (reducedMotion) return;
    shakeTrauma = clamp(Math.max(shakeTrauma, intensity), 0, 1);
  }

  function getShakeOffset() {
    if (reducedMotion || shakeTrauma <= 0.001) return { x: 0, y: 0 };
    const mag = shakeTrauma * shakeTrauma * 6;
    return {
      x: Math.round(Math.sin(shakeTime * 58) * mag),
      y: Math.round(Math.cos(shakeTime * 47) * mag * 0.7),
    };
  }

  // ==================== EVENT MAPPING ====================

  /**
   * Map any simulation event from contract.js EVENTS to crisp 16-bit pixel VFX.
   * Optional 3rd arg `options`: `{ lang?: 'en'|'yue'|'es', formatText?: (evt, defaultText, key) => string }`
   */
  function spawnFromEvent(evt, anchors = {}, options = {}) {
    if (!evt || !evt.type) return;

    const lang = resolveLang(options?.lang || currentLang);
    const dict = VFX_TEXT[lang] || VFX_TEXT.en;
    const fmt = typeof options?.formatText === 'function' ? options.formatText : null;
    const label = (key, fallback) => {
      const base = fallback !== undefined ? fallback : dict[key];
      if (!fmt) return base;
      const custom = fmt(evt, base, key);
      return custom != null ? String(custom) : base;
    };

    switch (evt.type) {
      case EVENTS.DAY_STARTED: {
        const c = resolveAnchor(anchors, 'center');
        const defaultDay = lang === 'es' && evt.titleEs
          ? evt.titleEs
          : (lang === 'en' && evt.titleEn)
            ? evt.titleEn
            : (lang === 'yue' && evt.titleYue)
              ? evt.titleYue
              : dict.dayStart(evt.day || 1);
        spawnCallout(c.x, c.y - 40, label('dayStart', defaultDay), 'fever', { life: 1.55 });
        spawnSparks(c.x, c.y - 30, 12, '#F4B942');
        break;
      }

      case EVENTS.CUSTOMER_ARRIVED: {
        const pos = resolveAnchor(anchors, 'customers', evt.slotIndex ?? 0);
        spawnRing(pos.x, pos.y, evt.vip ? '#F4B942' : '#2A9D8F', evt.vip ? 56 : 40);
        if (evt.vip) {
          spawnSparks(pos.x, pos.y - 16, 12, '#F4B942');
          spawnCallout(pos.x, pos.y - 48, label('vip', dict.vip), 'fever', { life: 1.4 });
        }
        break;
      }

      case EVENTS.CUSTOMER_IMPATIENT: {
        const pos = resolveAnchor(anchors, 'customers', evt.slotIndex ?? 0);
        spawnCallout(pos.x, pos.y - 34, label('hurry', dict.hurry), 'warn', { life: 1.0 });
        break;
      }

      case EVENTS.CUSTOMER_LEFT_ANGRY: {
        const pos = resolveAnchor(anchors, 'customers', evt.slotIndex ?? 0);
        const txt = lang === 'es' ? (evt.lineEs || dict.leftAngry) : dict.leftAngry;
        spawnCallout(pos.x, pos.y - 26, label('leftAngry', txt), 'error', { life: 1.4 });
        spawnSteam(pos.x, pos.y - 10, 5, true);
        triggerShake(0.65);
        break;
      }

      case EVENTS.ITEM_ADDED: {
        const tray = resolveAnchor(anchors, 'tray');
        spawnSparks(tray.x + randRange(-24, 24), tray.y, 5, '#F4D35E');
        break;
      }

      case EVENTS.MODIFIER_TOGGLED: {
        const tray = resolveAnchor(anchors, 'tray');
        if (evt.modifierId === 'hielo') {
          spawnFrost(tray.x, tray.y - 6, 6);
        } else if (evt.modifierId === 'salsa_picante') {
          spawnSparks(tray.x, tray.y - 6, 7, '#E63946');
        } else {
          spawnSparks(tray.x, tray.y - 6, 5, '#F4B942');
        }
        break;
      }

      case EVENTS.SERVING_STYLE_CHANGED: {
        const tray = resolveAnchor(anchors, 'tray');
        const isBag = evt.style === SERVING_STYLES.PARA_LLEVAR;
        spawnRing(tray.x, tray.y, isBag ? '#C98A4B' : '#1D4E89', 46);
        const key = isBag ? 'paraLlevar' : 'paraAqui';
        spawnCallout(tray.x, tray.y - 34, label(key, dict[key]), 'info', { life: 0.85, vy: -32 });
        break;
      }

      case EVENTS.PLANCHA_PLACED: {
        const slot = resolveAnchor(anchors, 'plancha', evt.slotIndex ?? 0);
        spawnSteam(slot.x, slot.y - 8, 5, false);
        spawnSparks(slot.x, slot.y, 7, '#F77F00');
        break;
      }

      case EVENTS.PLANCHA_READY: {
        const slot = resolveAnchor(anchors, 'plancha', evt.slotIndex ?? 0);
        spawnSparks(slot.x, slot.y - 6, 12, '#F4B942');
        spawnRing(slot.x, slot.y, '#F4B942', 44);
        spawnCallout(slot.x, slot.y - 32, label('hotReady', dict.hotReady), 'coin', { life: 1.0 });
        break;
      }

      case EVENTS.PLANCHA_BURNT: {
        const slot = resolveAnchor(anchors, 'plancha', evt.slotIndex ?? 0);
        spawnSteam(slot.x, slot.y - 8, 9, true);
        spawnSparks(slot.x, slot.y - 4, 10, '#E63946');
        spawnCallout(slot.x, slot.y - 34, label('burnt', dict.burnt), 'error', { life: 1.35 });
        triggerShake(0.6);
        break;
      }

      case EVENTS.COOLER_PLACED: {
        const slot = resolveAnchor(anchors, 'cooler', evt.slotIndex ?? 0);
        spawnFrost(slot.x, slot.y - 4, 7);
        break;
      }

      case EVENTS.COOLER_READY: {
        const slot = resolveAnchor(anchors, 'cooler', evt.slotIndex ?? 0);
        spawnFrost(slot.x, slot.y - 6, 12);
        spawnRing(slot.x, slot.y, '#48CAE4', 44);
        spawnCallout(slot.x, slot.y - 32, label('coldReady', dict.coldReady), 'chill', { life: 1.0 });
        break;
      }

      case EVENTS.STATION_REJECTED: {
        const tray = resolveAnchor(anchors, 'tray');
        const txt = lang === 'es' ? (evt.messageEs || dict.rejected) : dict.rejected;
        spawnCallout(tray.x, tray.y - 36, label('rejected', txt), 'warn', { life: 1.05 });
        triggerShake(0.32);
        break;
      }

      case EVENTS.ORDER_SERVED_PERFECT: {
        const pos = resolveAnchor(anchors, 'customers', evt.slotIndex ?? 0);
        const hud = resolveAnchor(anchors, 'coinCounter');
        const totalCoins = (evt.coins || 10) + (evt.tip || 0);
        const coinVisualCount = clamp(Math.round(totalCoins / 4), 3, 9);

        spawnCoins(pos.x, pos.y - 10, hud.x, hud.y, coinVisualCount);
        spawnSparks(pos.x, pos.y - 12, evt.vip ? 18 : 11, '#F4B942');
        spawnRing(pos.x, pos.y, '#F4B942', 58);

        // Keep celebratory Spanish customer praise authentic (overrideable via formatText)
        const praise = evt.praiseEs || PRAISE_FALLBACKS[Math.floor(Math.random() * PRAISE_FALLBACKS.length)];
        spawnCallout(pos.x, pos.y - 44, label('praise', praise), 'praise', { life: 1.35 });
        spawnCallout(pos.x + 14, pos.y - 10, `+€${totalCoins}`, 'coin', { life: 1.15, vy: -56 });

        if ((evt.streak || 0) >= 2) {
          spawnCallout(pos.x - 10, pos.y - 78, label('streak', dict.streak(evt.streak)), 'streak', { life: 1.3 });
        }
        if (evt.fiestaFever || evt.vip) {
          spawnConfetti(pos.x, pos.y - 20, evt.vip ? 24 : 16, 120);
        }
        break;
      }

      case EVENTS.ORDER_SERVED_WRONG: {
        const pos = resolveAnchor(anchors, 'customers', evt.slotIndex ?? 0);
        const localizedWrong =
          (lang === 'yue' && evt.feedbackYue) ||
          (lang === 'en' && evt.feedbackEn) ||
          (lang === 'es' && evt.feedbackEs) ||
          evt.feedbackEs ||
          dict.wrongOrder;
        spawnCallout(pos.x, pos.y - 38, label('wrongOrder', localizedWrong), 'error', { life: 1.55 });
        spawnRing(pos.x, pos.y, '#E63946', 46);
        triggerShake(0.55);
        break;
      }

      case EVENTS.PERDON_RUNG: {
        const bell = resolveAnchor(anchors, 'bell');
        const cust = resolveAnchor(anchors, 'customers', evt.slotIndex ?? 0);
        spawnRing(bell.x, bell.y, '#F4B942', 48);
        spawnRing(cust.x, cust.y - 12, '#F4B942', 56);
        spawnCallout(bell.x, bell.y - 28, label('perdon', dict.perdon), 'info', { life: 1.1 });
        break;
      }

      case EVENTS.FIESTA_FEVER_START: {
        const c = resolveAnchor(anchors, 'center');
        spawnConfetti(c.x, c.y - 60, 44, (anchors.width || 1280) * 0.55);
        spawnCallout(c.x, c.y - 50, label('fever', dict.fever), 'fever', { life: 1.7, scale: 1.2 });
        break;
      }

      case EVENTS.UPGRADE_BOUGHT: {
        const c = resolveAnchor(anchors, 'center');
        spawnSparks(c.x, c.y, 16, '#F4B942');
        spawnRing(c.x, c.y, '#F4B942', 68);
        spawnCallout(c.x, c.y - 28, label('upgraded', dict.upgraded), 'coin', { life: 1.25 });
        break;
      }

      case EVENTS.DAY_COMPLETED: {
        const c = resolveAnchor(anchors, 'center');
        spawnConfetti(c.x, c.y - 70, 56, (anchors.width || 1280) * 0.7);
        const key = evt.campaignWon ? 'campaignWin' : 'dayWin';
        spawnCallout(c.x, c.y - 40, label(key, dict[key]), 'fever', { life: 1.85 });
        break;
      }

      case EVENTS.DAY_FAILED: {
        const c = resolveAnchor(anchors, 'center');
        spawnCallout(c.x, c.y - 20, label('dayFail', dict.dayFail), 'warn', { life: 1.55 });
        triggerShake(0.45);
        break;
      }

      default:
        break;
    }
  }

  /**
   * Optional per-frame ambient pixel particle generator driven by live simulation state.
   */
  function emitAmbient(simState, anchors = {}, dtMs = 16) {
    if (!simState) return;
    ambientClock += dtMs;
    const interval = reducedMotion ? 360 : 145;
    if (ambientClock < interval) return;
    ambientClock %= interval;

    if (Array.isArray(simState.plancha)) {
      simState.plancha.forEach((slot, idx) => {
        if (!slot) return;
        const pos = resolveAnchor(anchors, 'plancha', idx);
        if (slot.status === 'cooking') {
          spawnSteam(pos.x, pos.y - 10, 1, false);
          if (Math.random() < 0.55) spawnSparks(pos.x, pos.y, 1, '#F4B942');
        } else if (slot.status === 'ready') {
          const danger = (slot.burnProgress || 0) > 0.55;
          spawnSteam(pos.x, pos.y - 10, danger ? 2 : 1, danger);
          if (danger && Math.random() < 0.65) {
            spawnSparks(pos.x, pos.y - 4, 2, '#E63946');
          } else if (Math.random() < 0.45) {
            spawnSparks(pos.x, pos.y - 4, 1, '#F4D35E');
          }
        } else if (slot.status === 'burnt') {
          spawnSteam(pos.x, pos.y - 10, 1, true);
        }
      });
    }

    if (Array.isArray(simState.cooler)) {
      simState.cooler.forEach((slot, idx) => {
        if (!slot) return;
        const pos = resolveAnchor(anchors, 'cooler', idx);
        if (slot.status === 'chilling' || slot.status === 'ready') {
          if (Math.random() < 0.7) spawnFrost(pos.x, pos.y - 4, 1);
        }
      });
    }

    if (simState.fiestaFever && !reducedMotion && Math.random() < 0.35) {
      const w = anchors.width || 1280;
      spawnSparks(randRange(w * 0.08, w * 0.92), randRange(30, 110), 1, '#F4B942');
    }
  }

  // ==================== UPDATE & PIXEL RENDER ====================

  function update(dtMs) {
    const dt = clamp((Number(dtMs) || 16) / 1000, 0, 0.1);

    if (shakeTrauma > 0) {
      shakeTime += dt;
      shakeTrauma = Math.max(0, shakeTrauma - dt * 2.4);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'steam') {
        p.x += (p.vx + Math.sin(p.age * 4.5 + p.phase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'spark') {
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'frost') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
      } else if (p.kind === 'confetti') {
        p.vy += p.gravity * dt;
        p.vx *= p.drag;
        p.x += (p.vx + Math.sin(p.age * 7 + p.wobblePhase) * 26) * dt;
        p.y += p.vy * dt;
      }
    }

    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      if (c.delay > 0) {
        c.delay -= dt;
        continue;
      }
      c.age += dt;
      if (c.age >= c.duration) {
        spawnSparks(c.endX, c.endY, 4, '#F4B942');
        coins.splice(i, 1);
      }
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.life) {
        rings.splice(i, 1);
      }
    }

    for (let i = callouts.length - 1; i >= 0; i--) {
      const cb = callouts[i];
      cb.age += dt;
      if (cb.age >= cb.life) {
        callouts.splice(i, 1);
        continue;
      }
      cb.y += cb.vy * dt;
      cb.vy *= 0.94;
    }
  }

  /** Draw a stepped 16-bit pixel ring using crisp pixel blocks around the circle */
  function drawPixelRing(ctx, cx, cy, radius, blockSize, color, alpha) {
    const steps = clamp(Math.round((radius * 2 * Math.PI) / (blockSize * 2.2)), 12, 36);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = snap(cx + Math.cos(a) * radius, PX);
      const py = snap(cy + Math.sin(a) * radius, PX);
      ctx.fillRect(px - blockSize / 2, py - blockSize / 2, blockSize, blockSize);
    }
  }

  /** Draw a crisp 4-frame spinning 16-bit pixel gold euro coin */
  function drawPixelCoin(ctx, cx, cy, frame) {
    const x = snap(cx, PX);
    const y = snap(cy, PX);
    const u = PX; // 2px per sprite pixel -> 16x16 coin at full face

    // Frame 0: full coin, Frame 1/3: 3/4 turned, Frame 2: thin edge
    if (frame === 2) {
      // Edge-on glint
      ctx.fillStyle = OUTLINE_DARK;
      ctx.fillRect(x - 2 * u, y - 4 * u, 4 * u, 8 * u);
      ctx.fillStyle = '#F4B942';
      ctx.fillRect(x - 1 * u, y - 3 * u, 2 * u, 6 * u);
      ctx.fillStyle = '#FFF5DF';
      ctx.fillRect(x - 1 * u, y - 2 * u, 1 * u, 2 * u);
      return;
    }

    if (frame === 1 || frame === 3) {
      // Three-quarter coin
      ctx.fillStyle = OUTLINE_DARK;
      ctx.fillRect(x - 2 * u, y - 4 * u, 4 * u, 8 * u);
      ctx.fillRect(x - 3 * u, y - 3 * u, 6 * u, 6 * u);
      ctx.fillStyle = '#D98A1A';
      ctx.fillRect(x - 2 * u, y - 3 * u, 4 * u, 6 * u);
      ctx.fillStyle = '#F4B942';
      ctx.fillRect(x - 1 * u, y - 3 * u, 2 * u, 6 * u);
      ctx.fillStyle = '#FFF5DF';
      ctx.fillRect(x - 1 * u, y - 2 * u, 1 * u, 2 * u);
      return;
    }

    // Full front coin (8x8 pixel art grid scaled 2x = 16x16)
    ctx.fillStyle = OUTLINE_DARK;
    ctx.fillRect(x - 2 * u, y - 4 * u, 4 * u, 8 * u);
    ctx.fillRect(x - 3 * u, y - 3 * u, 6 * u, 6 * u);
    ctx.fillRect(x - 4 * u, y - 2 * u, 8 * u, 4 * u);

    // Shaded gold rim
    ctx.fillStyle = '#D98A1A';
    ctx.fillRect(x - 2 * u, y - 3 * u, 4 * u, 6 * u);
    ctx.fillRect(x - 3 * u, y - 2 * u, 6 * u, 4 * u);

    // Bright gold face
    ctx.fillStyle = '#F4B942';
    ctx.fillRect(x - 2 * u, y - 2 * u, 4 * u, 4 * u);
    ctx.fillRect(x - 1 * u, y - 3 * u, 2 * u, 6 * u);

    // Specular pixel glint + inner coin bar
    ctx.fillStyle = '#FFF5DF';
    ctx.fillRect(x - 2 * u, y - 2 * u, 1 * u, 1 * u);
    ctx.fillRect(x - 1 * u, y - 2 * u, 1 * u, 1 * u);
    ctx.fillStyle = '#B86B11';
    ctx.fillRect(x, y - 1 * u, 1 * u, 3 * u);
  }

  /** Draw a cozy 16-bit pixel-bordered floating callout badge */
  function drawPixelBadge(ctx, cx, cy, text, bg, border, accent, textColor, scale, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;

    const sx = Math.round(cx);
    const sy = Math.round(cy);
    ctx.translate(sx, sy);
    if (Math.abs(scale - 1) > 0.02) {
      ctx.scale(scale, scale);
    }

    ctx.font = '800 15px "Trebuchet MS", "PingFang HK", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif';
    const metrics = ctx.measureText(text);
    const padX = 12;
    const boxW = snap(metrics.width + padX * 2, PX);
    const boxH = 28;
    const rx = snap(-boxW / 2, PX);
    const ry = snap(-boxH / 2, PX);
    const b = PX; // 2px crisp border

    // Hard 16-bit pixel drop shadow (stepped corners)
    ctx.fillStyle = 'rgba(43, 24, 16, 0.42)';
    ctx.fillRect(rx + b, ry + b + 2, boxW - b * 2, boxH);
    ctx.fillRect(rx, ry + b * 2 + 2, boxW, boxH - b * 2);

    // Outer stepped dark border (#2B1810)
    ctx.fillStyle = border;
    ctx.fillRect(rx + b, ry, boxW - b * 2, boxH);
    ctx.fillRect(rx, ry + b, boxW, boxH - b * 2);

    // Inner fill
    ctx.fillStyle = bg;
    ctx.fillRect(rx + b, ry + b, boxW - b * 2, boxH - b * 2);

    // Cozy 16-bit bottom accent stripe (2px) & crisp top specular pixel strip
    ctx.fillStyle = accent;
    ctx.fillRect(rx + b, ry + boxH - b * 2, boxW - b * 2, b);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(rx + b * 2, ry + b, boxW - b * 4, b);

    // Crisp text
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, -0.5);

    ctx.restore();
  }

  function render(ctx) {
    if (!ctx) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // 1. Stepped pixel acoustic / station rings
    for (const r of rings) {
      const t = clamp(r.age / r.life, 0, 1);
      const radius = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - t, 3));
      const steppedAlpha = Math.ceil((1 - t) * 4) / 4 * 0.82;
      drawPixelRing(ctx, r.x, r.y, radius, r.lineWidth, r.color, steppedAlpha);
    }

    // 2. Crisp 16-bit particles (steam, sparks, frost, confetti)
    for (const p of particles) {
      const t = clamp(p.age / p.life, 0, 1);
      const px = snap(p.x, PX);
      const py = snap(p.y, PX);

      if (p.kind === 'steam') {
        // Stepped size & palette fade (4x4 -> 6x6 -> 8x8 pixel puffs)
        const ramp = p.dark ? STEAM_DARK_RAMP : STEAM_LIGHT_RAMP;
        const stepIdx = t < 0.35 ? 0 : t < 0.7 ? 1 : 2;
        const size = p.baseSize + stepIdx * 2;
        const alphaStep = t < 0.2 ? 0.55 : t < 0.65 ? 0.68 : t < 0.85 ? 0.42 : 0.22;
        ctx.globalAlpha = p.dark ? alphaStep * 0.95 : alphaStep * 0.72;
        ctx.fillStyle = ramp[stepIdx];
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
        // Cozy pixel puff sub-block on mid life
        if (stepIdx >= 1) {
          ctx.fillRect(px + size / 2 - PX, py - size / 2 - PX, size - PX, size - PX);
        }
      } else if (p.kind === 'spark') {
        const s = t > 0.72 ? 2 : p.size;
        ctx.globalAlpha = t > 0.75 ? 0.55 : 1.0;
        ctx.fillStyle = t < 0.25 ? '#FFF5DF' : p.color;
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
        if (p.cross && t < 0.6) {
          ctx.fillStyle = p.color;
          ctx.fillRect(px - s - 1, py - 1, 2, 2);
          ctx.fillRect(px + s - 1, py - 1, 2, 2);
          ctx.fillRect(px - 1, py - s - 1, 2, 2);
          ctx.fillRect(px - 1, py + s - 1, 2, 2);
        }
      } else if (p.kind === 'frost') {
        // Stepped twinkling cyan pixel cross / diamond
        const phase = t < 0.25 ? 0 : t < 0.72 ? 1 : 2;
        ctx.globalAlpha = phase === 1 ? 0.95 : 0.65;
        ctx.fillStyle = p.color;
        const u = PX;
        if (phase === 1) {
          // 5-pixel bright plus/diamond
          ctx.fillRect(px - u / 2, py - u * 1.5, u, u * 3);
          ctx.fillRect(px - u * 1.5, py - u / 2, u * 3, u);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(px - u / 2, py - u / 2, u, u);
        } else if (p.variant === 0) {
          ctx.fillRect(px - u / 2, py - u / 2, u, u);
          ctx.fillRect(px - u * 1.5, py - u / 2, u, u);
          ctx.fillRect(px + u * 0.5, py - u / 2, u, u);
        } else {
          ctx.fillRect(px - u, py - u, u * 2, u * 2);
        }
      } else if (p.kind === 'confetti') {
        // Tumbling square pixel confetti with stepped flip state
        const flipFrame = Math.floor(p.age * p.flipSpeed) % 4;
        const h = flipFrame === 1 || flipFrame === 3 ? PX : p.h;
        ctx.globalAlpha = t > 0.8 ? 0.55 : 0.96;
        ctx.fillStyle = OUTLINE_DARK;
        ctx.fillRect(px - p.w / 2 - 1, py - h / 2 - 1, p.w + 2, h + 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(px - p.w / 2, py - h / 2, p.w, h);
      }
    }

    // 3. Spinning 16-bit pixel gold coins along Bezier arc
    ctx.globalAlpha = 1;
    for (const c of coins) {
      if (c.delay > 0) continue;
      const t = easeInOutQuad(clamp(c.age / c.duration, 0, 1));
      const inv = 1 - t;
      const x = inv * inv * c.startX + 2 * inv * t * c.ctrlX + t * t * c.endX;
      const y = inv * inv * c.startY + 2 * inv * t * c.ctrlY + t * t * c.endY;
      const frame = Math.floor((c.age * 14 + c.spinPhase)) % 4;
      drawPixelCoin(ctx, x, y, frame);
    }

    // 4. Pixel-bordered floating callout badges
    for (const cb of callouts) {
      const t = clamp(cb.age / cb.life, 0, 1);
      const popT = clamp(cb.age / 0.20, 0, 1);
      const scale = cb.targetScale * (popT < 1 ? easeOutBack(popT) : 1);
      const alpha = t > 0.74 ? clamp((1 - t) / 0.26, 0, 1) : 1;
      drawPixelBadge(ctx, cb.x, cb.y, cb.text, cb.bg, cb.border, cb.accent, cb.textColor, scale, alpha);
    }

    ctx.restore();
  }

  function setLanguage(lang) {
    currentLang = resolveLang(lang);
    return currentLang;
  }

  function getLanguage() {
    return currentLang;
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
    if (reducedMotion) shakeTrauma = 0;
  }

  function clear() {
    particles.length = 0;
    coins.length = 0;
    callouts.length = 0;
    rings.length = 0;
    shakeTrauma = 0;
  }

  function getParticleCount() {
    return particles.length + coins.length + callouts.length + rings.length;
  }

  return {
    update,
    render,
    spawnFromEvent,
    emitAmbient,
    getShakeOffset,
    triggerShake,
    spawnCallout,
    spawnCoins,
    spawnConfetti,
    spawnSteam,
    spawnSparks,
    spawnFrost,
    spawnRing,
    setLanguage,
    getLanguage,
    setReducedMotion,
    clear,
    getParticleCount,
  };
}

export default createVfxSystem;
