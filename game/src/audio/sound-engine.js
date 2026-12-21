/**
 * Mercado del Sol — Procedural Web Audio Synthesizer & Plaza Groove Engine
 * Zero external audio files or CDN links. Unlocks cleanly on first user gesture
 * and fails silently in headless or unsupported environments.
 *
 * Bus topology:
 *   sfxBus     -> masterGain -> compressor/limiter -> ctx.destination
 *   stingerBus -> masterGain
 *   musicBus   -> duckGain   -> masterGain
 */

import { EVENTS, SERVING_STYLES } from '../engine/contract.js';

const STORAGE_KEY_MUTED = 'mercado_del_sol_muted';
const STORAGE_KEY_MUSIC = 'mercado_del_sol_music';

// Andalusian / Rumba Catalana inspired chord progression (Hz)
// Am -> G -> F -> E7 in warm acoustic guitar register
const PLAZA_CHORDS = [
  { bass: 110.0, notes: [220.0, 261.63, 329.63, 440.0] },   // Am
  { bass: 98.0,  notes: [196.0, 246.94, 293.66, 392.0] },   // G
  { bass: 87.31, notes: [174.61, 220.0, 261.63, 349.23] },  // F
  { bass: 82.41, notes: [164.81, 207.65, 246.94, 329.63] }, // E7 (warm Phrygian dominant pull)
];

// Subtle 16-step rumba strumming / picking pattern per bar
const GUITAR_PATTERN = [
  { step: 0,  idx: 0, vel: 0.72, strum: true },
  { step: 3,  idx: 2, vel: 0.42, strum: false },
  { step: 4,  idx: 3, vel: 0.50, strum: false },
  { step: 6,  idx: 1, vel: 0.55, strum: true },
  { step: 8,  idx: 2, vel: 0.48, strum: false },
  { step: 10, idx: 3, vel: 0.45, strum: false },
  { step: 12, idx: 1, vel: 0.62, strum: true },
  { step: 14, idx: 2, vel: 0.38, strum: false },
];

const SHAKER_ACCENTS = [0.22, 0.08, 0.16, 0.10, 0.28, 0.09, 0.18, 0.11, 0.24, 0.08, 0.17, 0.12, 0.30, 0.10, 0.19, 0.12];

function readStoredBool(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === '1' || raw === 'true';
  } catch {
    return fallback;
  }
}

function writeStoredBool(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function randRange(lo, hi) {
  return lo + Math.random() * (hi - lo);
}

/**
 * Create an isolated SoundEngine instance.
 * A default singleton is also exported at module level for convenience.
 */
export function createSoundEngine() {
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let sfxBus = null;
  let stingerBus = null;
  let musicBus = null;
  let duckGain = null;
  let noiseBuffer = null;

  let unlocked = false;
  let muted = readStoredBool(STORAGE_KEY_MUTED, false);
  let musicEnabled = readStoredBool(STORAGE_KEY_MUSIC, true);
  let paused = false;
  let musicIntensity = 1; // 0 = calm/menu, 1 = standard plaza, 2 = Fiesta Fever

  // Continuous plancha sizzle bed state
  let sizzleActive = false;
  let sizzleNodes = null;

  // Music lookahead scheduler state
  let schedulerTimer = null;
  let nextStepTime = 0;
  let currentStep = 0;
  let currentChordIndex = 0;
  let musicRunning = false;

  // Cooldown map to prevent identical cue spam within 30 ms
  const lastCueTime = new Map();
  let lastBurnPulseAt = 0;
  let footstepSide = 0;

  // Speech/stinger ducking timers
  let duckDepth = 1.0;
  let speechDuckUntil = 0;

  let visibilityBound = false;

  function getAudioContextCtor() {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    try {
      ctx = new Ctor({ latencyHint: 'interactive' });

      // Output dynamics stage (soft glue compressor + ceiling to prevent clipping)
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-10, ctx.currentTime);
      compressor.knee.setValueAtTime(14, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.14, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.85, ctx.currentTime);

      sfxBus = ctx.createGain();
      sfxBus.gain.setValueAtTime(0.82, ctx.currentTime);

      stingerBus = ctx.createGain();
      stingerBus.gain.setValueAtTime(0.88, ctx.currentTime);

      duckGain = ctx.createGain();
      duckGain.gain.setValueAtTime(1.0, ctx.currentTime);

      musicBus = ctx.createGain();
      musicBus.gain.setValueAtTime(musicEnabled && !paused ? 0.24 : 0, ctx.currentTime);

      sfxBus.connect(masterGain);
      stingerBus.connect(masterGain);
      musicBus.connect(duckGain);
      duckGain.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      noiseBuffer = createNoiseBuffer(ctx, 2.0);
      bindVisibilityHandler();
      return ctx;
    } catch {
      ctx = null;
      return null;
    }
  }

  function createNoiseBuffer(audioCtx, durationSec) {
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * durationSec));
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-ish filtered noise for natural sizzle, rustle, and shaker textures
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = clamp((b0 + b1 + b2 + white * 0.35) * 0.65, -1, 1);
    }
    return buffer;
  }

  function bindVisibilityHandler() {
    if (visibilityBound || typeof document === 'undefined') return;
    visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      try {
        if (document.hidden) {
          if (ctx.state === 'running') ctx.suspend().catch(() => {});
        } else if (unlocked && !muted && !paused) {
          if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        }
      } catch {
        // Ignore visibility errors
      }
    });
  }

  function canPlay() {
    if (muted || !unlocked) return false;
    const c = ensureContext();
    if (!c) return false;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    return c.state !== 'closed';
  }

  function isOnCooldown(key, minMs = 30) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = lastCueTime.get(key) || 0;
    if (now - prev < minMs) return true;
    lastCueTime.set(key, now);
    return false;
  }

  function observeStinger(cueId, gainNode, when, end, meta) {
    try {
      if (typeof window !== 'undefined' && window.__GA_AUDIO_PROBE__?.observeStinger) {
        window.__GA_AUDIO_PROBE__.observeStinger(cueId, gainNode, when, end, meta);
      }
    } catch {
      // Probe is optional
    }
  }

  /**
   * Smoothly duck background music during stingers or Spanish voice lines.
   */
  function applyDuck(targetGain = 0.38, holdSec = 0.45, releaseSec = 0.55) {
    if (!ctx || !duckGain) return;
    const now = ctx.currentTime;
    const endHold = now + holdSec;
    if (endHold > speechDuckUntil) {
      speechDuckUntil = endHold;
      duckDepth = targetGain;
    }
    try {
      duckGain.gain.cancelScheduledValues(now);
      duckGain.gain.setValueAtTime(duckGain.gain.value, now);
      duckGain.gain.linearRampToValueAtTime(Math.min(duckDepth, targetGain), now + 0.03);
      duckGain.gain.setValueAtTime(Math.min(duckDepth, targetGain), Math.max(endHold, speechDuckUntil));
      duckGain.gain.linearRampToValueAtTime(1.0, Math.max(endHold, speechDuckUntil) + releaseSec);
    } catch {
      // Ignore scheduling races
    }
  }

  function duckForSpeech(durationMs = 1400) {
    const sec = clamp(durationMs / 1000, 0.3, 4.5);
    applyDuck(0.28, sec, 0.5);
  }

  /**
   * Warm plucked nylon-guitar / marimba helper note.
   */
  function triggerPluck(freq, startTime, duration, volume, dest, brightness = 2400) {
    if (!ctx || !dest) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration * 0.45);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(brightness, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.6), startTime + duration * 0.8);
    filter.Q.setValueAtTime(1.2, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.02);
    osc2.stop(startTime + duration + 0.02);
  }

  function triggerNoiseBurst(startTime, duration, filterType, freq, q, volume, dest) {
    if (!ctx || !noiseBuffer || !dest) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const offset = randRange(0, Math.max(0.1, noiseBuffer.duration - duration - 0.05));

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.012, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);

    src.start(startTime, offset, duration + 0.02);
  }

  // ==================== SFX RECIPES ====================

  /** Wood marimba / castanet selection tap */
  function playSelect(meta) {
    if (!canPlay() || isOnCooldown('select', 28)) return;
    const now = ctx.currentTime;
    const pitchMult = Math.pow(2, randRange(-40, 40) / 1200);
    const baseFreq = 540 * pitchMult;
    const vol = 0.24 * randRange(0.9, 1.08);

    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    // Warm marimba woody resonance
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 1.08, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.022);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vol, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);

    osc.connect(env);
    env.connect(cueGain);
    osc.start(now);
    osc.stop(now + 0.095);

    // Tiny woody harmonic knock + subtle cozy 16-bit triangle-wave sparkle
    triggerPluck(baseFreq * 2.0, now, 0.045, vol * 0.28, cueGain, 1900);
    const chipOsc = ctx.createOscillator();
    const chipEnv = ctx.createGain();
    chipOsc.type = 'triangle';
    chipOsc.frequency.setValueAtTime(baseFreq * 1.5, now + 0.008);
    chipOsc.frequency.setValueAtTime(baseFreq * 2.0, now + 0.026);
    chipEnv.gain.setValueAtTime(0.0001, now + 0.008);
    chipEnv.gain.linearRampToValueAtTime(vol * 0.16, now + 0.011);
    chipEnv.gain.exponentialRampToValueAtTime(0.0006, now + 0.068);
    chipOsc.connect(chipEnv);
    chipEnv.connect(cueGain);
    chipOsc.start(now + 0.008);
    chipOsc.stop(now + 0.075);
    observeStinger('select', cueGain, now, now + 0.095, meta);
  }

  /** One-shot sizzle burst when placing food on the plancha */
  function playSizzle(meta) {
    if (!canPlay() || isOnCooldown('sizzle', 45)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    // Crisp initial sear hiss + crackle
    triggerNoiseBurst(now, 0.34, 'bandpass', randRange(3100, 3900), 1.4, 0.22, cueGain);
    triggerNoiseBurst(now + 0.02, 0.22, 'highpass', 4800, 0.9, 0.10, cueGain);
    // Subtle pan contact thump
    triggerPluck(155 * randRange(0.95, 1.05), now, 0.07, 0.14, cueGain, 500);
    observeStinger('sizzle', cueGain, now, now + 0.36, meta);
  }

  /** Continuous soft filtered sizzle bed while plancha is actively cooking */
  function setSizzleActive(active) {
    const next = Boolean(active);
    if (next === sizzleActive && (!next || sizzleNodes)) return;
    sizzleActive = next;

    if (!ctx || !noiseBuffer || !sfxBus) return;
    const now = ctx.currentTime;

    if (sizzleActive && unlocked && !muted && !paused) {
      if (!sizzleNodes) {
        try {
          const src = ctx.createBufferSource();
          src.buffer = noiseBuffer;
          src.loop = true;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(3600, now);
          bp.Q.setValueAtTime(1.1, now);

          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(1900, now);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.065, now + 0.14);

          src.connect(bp);
          bp.connect(hp);
          hp.connect(gain);
          gain.connect(sfxBus);
          src.start(now);

          sizzleNodes = { src, bp, hp, gain };
        } catch {
          sizzleNodes = null;
        }
      } else {
        sizzleNodes.gain.gain.cancelScheduledValues(now);
        sizzleNodes.gain.gain.setValueAtTime(sizzleNodes.gain.gain.value, now);
        sizzleNodes.gain.gain.linearRampToValueAtTime(0.065, now + 0.12);
      }
    } else if (sizzleNodes) {
      const nodes = sizzleNodes;
      sizzleNodes = null;
      try {
        nodes.gain.gain.cancelScheduledValues(now);
        nodes.gain.gain.setValueAtTime(nodes.gain.gain.value, now);
        nodes.gain.gain.linearRampToValueAtTime(0.0001, now + 0.12);
        nodes.src.stop(now + 0.14);
      } catch {
        // Already stopped
      }
    }
  }

  /** Crisp ice clink + frost sparkle for cooler / hielo */
  function playChill(meta) {
    if (!canPlay() || isOnCooldown('chill', 40)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const p = Math.pow(2, randRange(-40, 40) / 1200);
    // Twin crystalline glass/ice partials
    const partials = [
      { f: 2280 * p, t: 0,     d: 0.14, v: 0.14 },
      { f: 3560 * p, t: 0.008, d: 0.11, v: 0.10 },
      { f: 2820 * p, t: 0.055, d: 0.16, v: 0.12 },
      { f: 4210 * p, t: 0.075, d: 0.12, v: 0.07 },
    ];
    for (const part of partials) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(part.f, now + part.t);
      env.gain.setValueAtTime(0.0001, now + part.t);
      env.gain.linearRampToValueAtTime(part.v, now + part.t + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0006, now + part.t + part.d);
      osc.connect(env);
      env.connect(cueGain);
      osc.start(now + part.t);
      osc.stop(now + part.t + part.d + 0.015);
    }
    // Frost airy shimmer
    triggerNoiseBurst(now + 0.01, 0.18, 'highpass', 5200, 1.2, 0.06, cueGain);
    observeStinger('chill', cueGain, now, now + 0.24, meta);
  }

  /** Ceramic plate clack (`para aquí`) */
  function playPlate(meta) {
    if (!canPlay() || isOnCooldown('plate', 35)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const p = Math.pow(2, randRange(-35, 35) / 1200);
    // Ceramic resonant ping
    [1480 * p, 2690 * p].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.09, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0008, now + (i === 0 ? 0.10 : 0.065));
      osc.connect(env);
      env.connect(cueGain);
      osc.start(now);
      osc.stop(now + 0.12);
    });
    // Wooden counter set-down thump
    triggerPluck(210 * p, now, 0.055, 0.16, cueGain, 700);
    observeStinger('plate', cueGain, now, now + 0.12, meta);
  }

  /** Crisp kraft paper bag rustle (`para llevar`) */
  function playBag(meta) {
    if (!canPlay() || isOnCooldown('bag', 35)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    triggerNoiseBurst(now, 0.095, 'bandpass', randRange(2300, 2900), 1.3, 0.22, cueGain);
    triggerNoiseBurst(now + 0.055, 0.11, 'bandpass', randRange(3200, 4100), 1.6, 0.16, cueGain);
    observeStinger('bag', cueGain, now, now + 0.18, meta);
  }

  /** Warm brass service bell (`¿Perdón?` or new customer arrival) */
  function playBell(variant = 'perdon', meta) {
    if (!canPlay() || isOnCooldown(`bell_${variant}`, 50)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const fundamental = variant === 'arrive' ? 880 : 1046.5; // A5 arrival, C6 service bell
    const volScale = variant === 'arrive' ? 0.62 : 1.0;
    const ratios = [
      { r: 1.0,  v: 0.20, d: 0.62 },
      { r: 2.0,  v: 0.11, d: 0.44 },
      { r: 2.76, v: 0.07, d: 0.30 },
      { r: 4.07, v: 0.04, d: 0.18 },
    ];
    for (const harm of ratios) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * harm.r, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(harm.v * volScale, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0005, now + harm.d);
      osc.connect(env);
      env.connect(cueGain);
      osc.start(now);
      osc.stop(now + harm.d + 0.02);
    }
    observeStinger('bell', cueGain, now, now + 0.65, meta);
  }

  /** Station ready ping (golden warm chime for plancha, crisp bell for cooler) */
  function playReadyDing(station = 'plancha', meta) {
    if (!canPlay() || isOnCooldown(`ready_${station}`, 55)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    if (station === 'cooler') {
      triggerPluck(1174.66, now, 0.18, 0.18, cueGain, 3800);       // D6
      triggerPluck(1567.98, now + 0.06, 0.24, 0.20, cueGain, 4200); // G6
    } else {
      triggerPluck(659.25, now, 0.18, 0.20, cueGain, 2800);         // E5
      triggerPluck(987.77, now + 0.06, 0.26, 0.22, cueGain, 3200);  // B5
    }
    observeStinger(`ready_${station}`, cueGain, now, now + 0.34, meta);
  }

  /** Soft discard / clear tray swoosh */
  function playTrash(meta) {
    if (!canPlay() || isOnCooldown('trash', 40)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    triggerNoiseBurst(now, 0.12, 'lowpass', 1100, 0.8, 0.14, cueGain);
    triggerPluck(170, now, 0.08, 0.14, cueGain, 480);
    observeStinger('trash', cueGain, now, now + 0.14, meta);
  }

  /**
   * Bright Spanish guitar/marimba chord arpeggio pitching up with combo streak + coin jingle
   */
  function playServeSuccess(streak = 1, meta) {
    if (!canPlay()) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.42, 0.45, 0.5);

    const semitoneLift = clamp((Math.max(1, streak) - 1), 0, 9);
    const pitchMult = Math.pow(2, semitoneLift / 12);
    // Warm D major 9 chord arpeggio (D4 - F#4 - A4 - D5 - E5)
    const chord = [293.66, 369.99, 440.0, 587.33, 659.25];
    chord.forEach((hz, i) => {
      triggerPluck(hz * pitchMult, now + i * 0.048, 0.36, 0.20, cueGain, 3400);
    });

    // Crisp 16-bit golden coin shimmer (B5 -> E6 stepped triangle+sine double-clink)
    [
      { hz: 1975.53, t: 0.17, d: 0.11, v: 0.11 },
      { hz: 2637.02, t: 0.24, d: 0.22, v: 0.13 },
    ].forEach((coinNote) => {
      const t = now + coinNote.t;
      const sine = ctx.createOscillator();
      const tri = ctx.createOscillator();
      const env = ctx.createGain();
      sine.type = 'sine';
      tri.type = 'triangle';
      sine.frequency.setValueAtTime(coinNote.hz, t);
      tri.frequency.setValueAtTime(coinNote.hz * 0.5, t);
      const triGain = ctx.createGain();
      triGain.gain.setValueAtTime(0.45, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(coinNote.v, t + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0006, t + coinNote.d);
      sine.connect(env);
      tri.connect(triGain);
      triGain.connect(env);
      env.connect(cueGain);
      sine.start(t);
      tri.start(t);
      sine.stop(t + coinNote.d + 0.02);
      tri.stop(t + coinNote.d + 0.02);
    });

    observeStinger('serve_success', cueGain, now, now + 0.58, meta);
  }

  /** Gentle comical muted guitar string thud for wrong orders or rejected actions */
  function playServeError(meta) {
    if (!canPlay() || isOnCooldown('serve_error', 80)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    // Playful descending muted acoustic bass notes (E3 -> Eb3 -> C3)
    const notes = [
      { f: 185.0, t: 0.00, d: 0.14, v: 0.24 },
      { f: 164.8, t: 0.09, d: 0.18, v: 0.22 },
      { f: 130.8, t: 0.19, d: 0.22, v: 0.18 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      osc.frequency.exponentialRampToValueAtTime(n.f * 0.93, now + n.t + n.d);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now + n.t);
      filter.frequency.exponentialRampToValueAtTime(220, now + n.t + n.d);

      env.gain.setValueAtTime(0.0001, now + n.t);
      env.gain.linearRampToValueAtTime(n.v, now + n.t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);

      osc.connect(filter);
      filter.connect(env);
      env.connect(cueGain);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    }
    observeStinger('serve_error', cueGain, now, now + 0.44, meta);
  }

  /** Urgent rhythmic castanet/woodblock tick when plancha food approaches burn */
  function playBurnWarning(meta) {
    if (!canPlay() || isOnCooldown('burn_warning', 220)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    // Double urgent pulse (760 Hz -> 940 Hz)
    [0, 0.11].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 740 : 930, now + offset);
      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.linearRampToValueAtTime(0.18, now + offset + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.075);
      osc.connect(env);
      env.connect(cueGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.085);
    });
    observeStinger('burn_warning', cueGain, now, now + 0.22, meta);
  }

  /** Festive rhythmic Spanish rasgueado chord flourish for Fiesta Fever */
  function playFiestaFever(meta) {
    if (!canPlay()) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.32, 0.75, 0.6);

    // Andalusian upward celebratory strum (E -> F -> G -> A major sparkle)
    const chords = [
      { t: 0.00, notes: [164.81, 246.94, 329.63, 415.30] },
      { t: 0.11, notes: [174.61, 261.63, 349.23, 440.00] },
      { t: 0.22, notes: [196.00, 293.66, 392.00, 493.88] },
      { t: 0.34, notes: [220.00, 329.63, 440.00, 554.37, 659.25] },
    ];
    for (const c of chords) {
      c.notes.forEach((hz, idx) => {
        triggerPluck(hz, now + c.t + idx * 0.016, 0.38, 0.16, cueGain, 3800);
      });
      // Rhythmic palmas clap accent
      triggerNoiseBurst(now + c.t, 0.055, 'bandpass', 1800, 1.8, 0.15, cueGain);
    }
    observeStinger('fiesta_fever', cueGain, now, now + 0.85, meta);
  }

  /** Celebratory plaza fanfare (`passed = true`) vs gentle warm dusk cadence (`passed = false`) */
  function playDayComplete(passed = true, meta) {
    if (!canPlay()) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.25, 1.0, 0.7);

    if (passed) {
      // Bright celebratory fanfare (G -> A -> B -> D -> G major triumph)
      const melody = [
        { f: 392.00, t: 0.00, d: 0.22 },
        { f: 493.88, t: 0.11, d: 0.22 },
        { f: 587.33, t: 0.22, d: 0.24 },
        { f: 783.99, t: 0.35, d: 0.65 },
      ];
      for (const m of melody) {
        triggerPluck(m.f, now + m.t, m.d, 0.22, cueGain, 3800);
      }
      // Final warm G major chord bloom
      [196.0, 246.94, 293.66, 392.0, 587.33].forEach((hz, i) => {
        triggerPluck(hz, now + 0.35 + i * 0.018, 0.80, 0.15, cueGain, 3200);
      });
      triggerNoiseBurst(now + 0.35, 0.06, 'bandpass', 2100, 1.5, 0.12, cueGain);
      observeStinger('day_complete_win', cueGain, now, now + 1.2, meta);
    } else {
      // Gentle encouraging dusk cadence (Am -> G -> F -> E soft rest)
      const cadence = [
        { f: 329.63, t: 0.00, d: 0.32 },
        { f: 293.66, t: 0.22, d: 0.32 },
        { f: 261.63, t: 0.44, d: 0.34 },
        { f: 246.94, t: 0.66, d: 0.65 },
      ];
      for (const n of cadence) {
        triggerPluck(n.f, now + n.t, n.d, 0.18, cueGain, 1600);
      }
      [164.81, 207.65, 246.94].forEach((hz, i) => {
        triggerPluck(hz, now + 0.66 + i * 0.03, 0.72, 0.12, cueGain, 1400);
      });
      observeStinger('day_complete_loss', cueGain, now, now + 1.4, meta);
    }
  }

  /** Mercado cash-register bell + bright coin cascade for upgrades */
  function playUpgrade(meta) {
    if (!canPlay()) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.45, 0.4, 0.4);

    // Drawer snap
    triggerNoiseBurst(now, 0.05, 'bandpass', 2200, 1.2, 0.14, cueGain);
    // Cash register bell chime
    [1318.5, 2637.0, 3951.0].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, now + 0.05);
      env.gain.setValueAtTime(0.0001, now + 0.05);
      env.gain.linearRampToValueAtTime(0.18 / (i + 1), now + 0.054);
      env.gain.exponentialRampToValueAtTime(0.0006, now + 0.55 - i * 0.1);
      osc.connect(env);
      env.connect(cueGain);
      osc.start(now + 0.05);
      osc.stop(now + 0.60);
    });
    // Rising marimba + cozy 16-bit triangle-wave coin sparkle
    triggerPluck(587.33, now + 0.11, 0.20, 0.16, cueGain, 3200);
    triggerPluck(880.00, now + 0.17, 0.28, 0.18, cueGain, 3600);
    [1174.66, 1760.0].forEach((hz, idx) => {
      const t = now + 0.20 + idx * 0.06;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.08, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0006, t + 0.16);
      osc.connect(env);
      env.connect(cueGain);
      osc.start(t);
      osc.stop(t + 0.18);
    });
    observeStinger('upgrade', cueGain, now, now + 0.62, meta);
  }

  // ==================== BARRIO DEL SOL WORLD SFX ====================

  /** Soft, subtle cobblestone/wood pixel footstep tap (safely throttled & alternating) */
  function playFootstep(meta) {
    if (!canPlay() || isOnCooldown('footstep', 185)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    // Subtle left/right cadence + micro pitch variation so walking never feels repetitive
    footstepSide = 1 - footstepSide;
    const sideBias = footstepSide === 0 ? 0.96 : 1.05;
    const pitchMult = sideBias * Math.pow(2, randRange(-45, 45) / 1200);
    const vol = 0.072 * randRange(0.88, 1.10);

    // Soft cobblestone/sole low-mid tap
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(182 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(98 * pitchMult, now + 0.036);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vol, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0006, now + 0.042);

    osc.connect(env);
    env.connect(cueGain);
    osc.start(now);
    osc.stop(now + 0.05);

    // Whisper-soft gritty stone scuff
    triggerNoiseBurst(now, 0.028, 'bandpass', randRange(1250, 1650) * sideBias, 1.5, 0.032, cueGain);
    observeStinger('footstep', cueGain, now, now + 0.055, meta);
  }

  /** Crisp warm wooden/marimba pop when inspecting a Spanish sign or plaza object */
  function playInteract(meta) {
    if (!canPlay() || isOnCooldown('interact', 65)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const p = Math.pow(2, randRange(-25, 25) / 1200);
    // Inviting 2-note woody marimba pop (D5 -> A5)
    triggerPluck(587.33 * p, now, 0.11, 0.19, cueGain, 2400);
    triggerPluck(880.00 * p, now + 0.048, 0.14, 0.17, cueGain, 2900);

    // Subtle 16-bit triangle sparkle accent
    const tri = ctx.createOscillator();
    const env = ctx.createGain();
    tri.type = 'triangle';
    tri.frequency.setValueAtTime(1174.66 * p, now + 0.052);
    env.gain.setValueAtTime(0.0001, now + 0.052);
    env.gain.linearRampToValueAtTime(0.055, now + 0.056);
    env.gain.exponentialRampToValueAtTime(0.0006, now + 0.15);
    tri.connect(env);
    env.connect(cueGain);
    tri.start(now + 0.052);
    tri.stop(now + 0.165);

    observeStinger('interact', cueGain, now, now + 0.19, meta);
  }

  /** Soothing 3-note warm acoustic chord when resting on a plaza bench to regain Energy */
  function playBenchRest(meta) {
    if (!canPlay() || isOnCooldown('bench_rest', 250)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.50, 0.72, 0.65);

    // Gentle sunlit Fmaj7 acoustic guitar arpeggio (F4 -> A4 -> C5) + soft warm root & halo
    triggerPluck(174.61, now, 0.85, 0.14, cueGain, 1100);          // F3 warm bass
    const chord = [
      { hz: 349.23, t: 0.02, d: 0.68, v: 0.18 },                   // F4
      { hz: 440.00, t: 0.13, d: 0.72, v: 0.19 },                   // A4
      { hz: 523.25, t: 0.24, d: 0.82, v: 0.20 },                   // C5
    ];
    for (const n of chord) {
      triggerPluck(n.hz, now + n.t, n.d, n.v, cueGain, 1950);
    }

    // Soft breathy sunlit chime overtone (E5)
    const shimmer = ctx.createOscillator();
    const env = ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(659.25, now + 0.30);
    env.gain.setValueAtTime(0.0001, now + 0.30);
    env.gain.linearRampToValueAtTime(0.065, now + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0005, now + 1.05);
    shimmer.connect(env);
    env.connect(cueGain);
    shimmer.start(now + 0.30);
    shimmer.stop(now + 1.08);

    observeStinger('bench_rest', cueGain, now, now + 1.08, meta);
  }

  /** Cute crisp crunch + happy chime when grabbing a quick tapa snack */
  function playSnackBite(meta) {
    if (!canPlay() || isOnCooldown('snack_bite', 120)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    // Two crisp playful tapa/churro crunch bites
    triggerNoiseBurst(now, 0.055, 'bandpass', randRange(1850, 2250), 1.6, 0.20, cueGain);
    triggerNoiseBurst(now + 0.085, 0.06, 'bandpass', randRange(2350, 2850), 1.8, 0.18, cueGain);
    triggerPluck(240, now, 0.04, 0.09, cueGain, 700);
    triggerPluck(280, now + 0.085, 0.04, 0.08, cueGain, 800);

    // Cheerful 2-note happy marimba/16-bit chime (E5 -> A5)
    triggerPluck(659.25, now + 0.15, 0.18, 0.17, cueGain, 3000);
    triggerPluck(880.00, now + 0.215, 0.26, 0.19, cueGain, 3400);

    const sparkle = ctx.createOscillator();
    const env = ctx.createGain();
    sparkle.type = 'triangle';
    sparkle.frequency.setValueAtTime(1760.0, now + 0.22);
    env.gain.setValueAtTime(0.0001, now + 0.22);
    env.gain.linearRampToValueAtTime(0.06, now + 0.225);
    env.gain.exponentialRampToValueAtTime(0.0006, now + 0.40);
    sparkle.connect(env);
    env.connect(cueGain);
    sparkle.start(now + 0.22);
    sparkle.stop(now + 0.42);

    observeStinger('snack_bite', cueGain, now, now + 0.46, meta);
  }

  /**
   * Upbeat brass/guitar flourish when opening your Mercado del Sol stall (`entering = true`)
   * or warm sunset chime when stepping back out into the plaza (`entering = false`).
   */
  function playStallTransition(entering = true, meta) {
    const isEntering = Boolean(entering);
    if (!isEntering) {
      setSizzleActive(false);
    }
    setMusicIntensity(isEntering ? 1 : 0);

    if (!canPlay() || isOnCooldown('stall_transition', 140)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.35, 0.55, 0.55);

    if (isEntering) {
      // Upbeat Andalusian guitar upward flourish (A4 -> C#5 -> E5 -> A5) + warm brass bell
      const strum = [220.0, 329.63, 440.0, 554.37, 659.25, 880.0];
      strum.forEach((hz, idx) => {
        triggerPluck(hz, now + idx * 0.036, 0.34, 0.17, cueGain, 3500);
      });
      // Gleaming brass counter bell accent on arrival
      [1046.5, 2093.0, 2888.3].forEach((hz, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, now + 0.19);
        env.gain.setValueAtTime(0.0001, now + 0.19);
        env.gain.linearRampToValueAtTime(0.14 / (idx + 1), now + 0.194);
        env.gain.exponentialRampToValueAtTime(0.0005, now + 0.68 - idx * 0.14);
        osc.connect(env);
        env.connect(cueGain);
        osc.start(now + 0.19);
        osc.stop(now + 0.72);
      });
      observeStinger('stall_enter', cueGain, now, now + 0.74, meta);
    } else {
      // Warm sunset plaza chime (G5 -> E5 -> D5 -> C5 over gentle C major bed)
      triggerPluck(130.81, now + 0.02, 0.82, 0.14, cueGain, 950);
      const sunset = [
        { hz: 783.99, t: 0.00, d: 0.28, v: 0.15 }, // G5
        { hz: 659.25, t: 0.09, d: 0.30, v: 0.16 }, // E5
        { hz: 587.33, t: 0.18, d: 0.34, v: 0.16 }, // D5
        { hz: 523.25, t: 0.28, d: 0.62, v: 0.18 }, // C5
      ];
      for (const n of sunset) {
        triggerPluck(n.hz, now + n.t, n.d, n.v, cueGain, 2100);
      }
      // Soft golden bell glow on resolution
      const glow = ctx.createOscillator();
      const env = ctx.createGain();
      glow.type = 'sine';
      glow.frequency.setValueAtTime(1046.5, now + 0.28);
      env.gain.setValueAtTime(0.0001, now + 0.28);
      env.gain.linearRampToValueAtTime(0.075, now + 0.30);
      env.gain.exponentialRampToValueAtTime(0.0005, now + 0.88);
      glow.connect(env);
      env.connect(cueGain);
      glow.start(now + 0.28);
      glow.stop(now + 0.90);

      observeStinger('stall_exit', cueGain, now, now + 0.92, meta);
    }
  }

  // ==================== BLOCK 2: TU APARTAMENTO SFX ====================

  /**
   * Cozy wooden door latch click + gentle warm chime when entering/exiting Tu Apartamento.
   * `entering = true`: rising warm home welcome; `entering = false`: breezy sunlit plaza chord.
   */
  function playDoorTransition(entering = true, meta) {
    const isEntering = Boolean(entering);
    setSizzleActive(false);
    setMusicIntensity(0);

    if (!canPlay() || isOnCooldown('door_transition', 140)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.42, 0.45, 0.50);

    // Cozy wooden door latch click + soft oak frame thump
    triggerNoiseBurst(now, 0.032, 'bandpass', 1850, 1.8, 0.14, cueGain);
    const thump = ctx.createOscillator();
    const thumpEnv = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(152, now + 0.02);
    thump.frequency.exponentialRampToValueAtTime(88, now + 0.075);
    thumpEnv.gain.setValueAtTime(0.0001, now + 0.02);
    thumpEnv.gain.linearRampToValueAtTime(0.15, now + 0.026);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0006, now + 0.085);
    thump.connect(thumpEnv);
    thumpEnv.connect(cueGain);
    thump.start(now + 0.02);
    thump.stop(now + 0.095);

    if (isEntering) {
      // Rising warm 2-note home chime (D5 -> F#5 over soft D4 warmth)
      triggerPluck(293.66, now + 0.08, 0.42, 0.13, cueGain, 1600);
      triggerPluck(587.33, now + 0.09, 0.30, 0.18, cueGain, 2400);
      triggerPluck(739.99, now + 0.19, 0.48, 0.20, cueGain, 2800);
      observeStinger('apartment_enter', cueGain, now, now + 0.68, meta);
    } else {
      // Breezy warm sunlit plaza chord (G4 -> B4 -> D5 -> G5)
      const breeze = [392.0, 493.88, 587.33, 783.99];
      breeze.forEach((hz, idx) => {
        triggerPluck(hz, now + 0.08 + idx * 0.036, 0.42, 0.16, cueGain, 3100);
      });
      triggerNoiseBurst(now + 0.09, 0.16, 'highpass', 4200, 0.9, 0.04, cueGain);
      observeStinger('apartment_exit', cueGain, now, now + 0.66, meta);
    }
  }

  /**
   * Soothing 4-note Spanish acoustic night-to-sunrise arpeggio when sleeping in bed.
   */
  function playSleepLullaby(meta) {
    if (!canPlay() || isOnCooldown('sleep_lullaby', 400)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(stingerBus);

    applyDuck(0.22, 1.35, 0.80);

    // Gentle lullaby opening (soft warm nylon guitar: A3 -> E4 -> C#5 -> B4)
    const nightNotes = [
      { hz: 220.00, t: 0.00, d: 0.68, v: 0.16 }, // A3
      { hz: 329.63, t: 0.17, d: 0.62, v: 0.17 }, // E4
      { hz: 554.37, t: 0.35, d: 0.60, v: 0.17 }, // C#5
      { hz: 493.88, t: 0.54, d: 0.58, v: 0.15 }, // B4
    ];
    for (const n of nightNotes) {
      triggerPluck(n.hz, now + n.t, n.d, n.v, cueGain, 1450);
    }

    // Warm golden sunrise bloom (A4 -> C#5 -> E5 -> A5 resolved major chord)
    const dawnChord = [
      { hz: 440.00, t: 0.78, d: 0.65, v: 0.15 }, // A4
      { hz: 554.37, t: 0.85, d: 0.68, v: 0.16 }, // C#5
      { hz: 659.25, t: 0.92, d: 0.72, v: 0.17 }, // E5
      { hz: 880.00, t: 1.00, d: 0.82, v: 0.19 }, // A5
    ];
    for (const n of dawnChord) {
      triggerPluck(n.hz, now + n.t, n.d, n.v, cueGain, 2900);
    }

    // Delicate morning bell glint
    const dawnGlint = ctx.createOscillator();
    const env = ctx.createGain();
    dawnGlint.type = 'sine';
    dawnGlint.frequency.setValueAtTime(1760.0, now + 1.02);
    env.gain.setValueAtTime(0.0001, now + 1.02);
    env.gain.linearRampToValueAtTime(0.065, now + 1.05);
    env.gain.exponentialRampToValueAtTime(0.0005, now + 1.58);
    dawnGlint.connect(env);
    env.connect(cueGain);
    dawnGlint.start(now + 1.02);
    dawnGlint.stop(now + 1.62);

    observeStinger('sleep_lullaby', cueGain, now, now + 1.65, meta);
  }

  /**
   * Tactile wooden placement thump + soft cozy chime when placing furniture on the grid.
   */
  function playDecorPlace(meta) {
    if (!canPlay() || isOnCooldown('decor_place', 55)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const p = Math.pow(2, randRange(-30, 30) / 1200);

    // Satisfying hollow wood furniture thump
    const thump = ctx.createOscillator();
    const thumpEnv = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(178 * p, now);
    thump.frequency.exponentialRampToValueAtTime(106 * p, now + 0.055);
    thumpEnv.gain.setValueAtTime(0.0001, now);
    thumpEnv.gain.linearRampToValueAtTime(0.24, now + 0.005);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0007, now + 0.072);
    thump.connect(thumpEnv);
    thumpEnv.connect(cueGain);
    thump.start(now);
    thump.stop(now + 0.08);

    // Soft wooden contact knock
    triggerNoiseBurst(now, 0.03, 'bandpass', 960 * p, 1.4, 0.12, cueGain);

    // Cozy confirming marimba + 16-bit chime (E5 -> B5)
    triggerPluck(659.25 * p, now + 0.025, 0.14, 0.15, cueGain, 2600);
    triggerPluck(987.77 * p, now + 0.075, 0.22, 0.16, cueGain, 3200);

    observeStinger('decor_place', cueGain, now, now + 0.30, meta);
  }

  /**
   * Light upward wooden pop when picking furniture back up or switching wallpaper.
   */
  function playDecorPickup(meta) {
    if (!canPlay() || isOnCooldown('decor_pickup', 55)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const p = Math.pow(2, randRange(-30, 30) / 1200);

    // Light upward wooden pop sweep
    const pop = ctx.createOscillator();
    const popEnv = ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(340 * p, now);
    pop.frequency.exponentialRampToValueAtTime(610 * p, now + 0.058);
    popEnv.gain.setValueAtTime(0.0001, now);
    popEnv.gain.linearRampToValueAtTime(0.18, now + 0.006);
    popEnv.gain.exponentialRampToValueAtTime(0.0007, now + 0.078);
    pop.connect(popEnv);
    popEnv.connect(cueGain);
    pop.start(now);
    pop.stop(now + 0.085);

    // Airy high marimba sparkle
    triggerPluck(1046.5 * p, now + 0.042, 0.12, 0.11, cueGain, 3200);

    observeStinger('decor_pickup', cueGain, now, now + 0.18, meta);
  }

  // ==================== COZY PIXEL VOICE-BLIP FALLBACK ====================

  const VOICE_BLIP_SCALES = {
    abuela:     { notes: [329.63, 369.99, 392.00, 440.00], pace: 0.078 },
    estudiante: { notes: [392.00, 440.00, 493.88, 523.25], pace: 0.068 },
    pintora:    { notes: [440.00, 493.88, 554.37, 587.33], pace: 0.070 },
    musico:     { notes: [293.66, 329.63, 369.99, 440.00], pace: 0.076 },
    ciclista:   { notes: [466.16, 523.25, 587.33, 659.25], pace: 0.062 },
    critico:    { notes: [246.94, 277.18, 293.66, 329.63], pace: 0.084 },
    default:    { notes: [369.99, 415.30, 440.00, 493.88], pace: 0.072 },
  };

  /**
   * Cozy Stardew / Animal Crossing style melodic 16-bit pixel voice-blip chatter.
   * Used as Tier 3 fallback when a dynamic phrase has no MP3 clip and no real Spanish TTS voice exists.
   */
  function playVoiceBlip(archetypeId = 'default', charCount = 18, meta) {
    if (!canPlay() || isOnCooldown('voice_blip', 220)) return;
    const now = ctx.currentTime;
    const cueGain = ctx.createGain();
    cueGain.gain.setValueAtTime(1, now);
    cueGain.connect(sfxBus);

    const profile = VOICE_BLIP_SCALES[archetypeId] || VOICE_BLIP_SCALES.default;
    const len = Math.max(4, Number(charCount) || 18);
    const syllableCount = clamp(Math.round(3 + len / 14), 4, 6);

    applyDuck(0.62, syllableCount * profile.pace + 0.12, 0.35);

    let cursor = 0;
    for (let i = 0; i < syllableCount; i++) {
      const baseHz = profile.notes[Math.floor(Math.random() * profile.notes.length)];
      // Slight natural question/friendly cadence lift near end
      const inflection = i === syllableCount - 1 ? 1.06 : randRange(0.97, 1.04);
      const freq = baseHz * inflection;
      const start = now + cursor;
      const dur = 0.056;

      const tri = ctx.createOscillator();
      const sine = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      tri.type = 'triangle';
      sine.type = 'sine';
      tri.frequency.setValueAtTime(freq * 0.96, start);
      tri.frequency.exponentialRampToValueAtTime(freq, start + 0.018);
      sine.frequency.setValueAtTime(freq * 2, start);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.16, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, start);
      filter.Q.setValueAtTime(1.1, start);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.145, start + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0008, start + dur);

      tri.connect(filter);
      sine.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(cueGain);

      tri.start(start);
      sine.start(start);
      tri.stop(start + dur + 0.015);
      sine.stop(start + dur + 0.015);

      cursor += profile.pace * randRange(0.88, 1.14);
    }

    observeStinger('voice_blip', cueGain, now, now + cursor + 0.08, meta);
  }

  // ==================== PLAZA GROOVE SCHEDULER ====================

  function getStepDurationSec() {
    // 16th note duration: ~102 BPM normal, ~114 BPM during Fiesta Fever, ~92 BPM calm
    const bpm = musicIntensity >= 2 ? 114 : musicIntensity === 0 ? 92 : 102;
    return (60 / bpm) / 4;
  }

  function scheduleMusicStep(step, chordIdx, time) {
    if (!ctx || !musicBus || !musicEnabled || muted || paused) return;
    const chord = PLAZA_CHORDS[chordIdx % PLAZA_CHORDS.length];
    const stepDur = getStepDurationSec();

    // Warm acoustic bass root on beats 1 and 3 (steps 0 and 8), plus upbeat pickup on 14 in Fever
    if (step === 0 || step === 8 || (musicIntensity >= 2 && step === 14)) {
      const bassFreq = step === 8 ? chord.bass * 1.5 : chord.bass;
      triggerPluck(bassFreq, time, stepDur * 3.2, 0.34, musicBus, 560);
    }

    // Plucked Andalusian nylon guitar motif
    for (const hit of GUITAR_PATTERN) {
      if (hit.step !== step) continue;
      if (musicIntensity === 0 && (step === 3 || step === 10 || step === 14)) continue;
      if (hit.strum) {
        const count = musicIntensity >= 2 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          const noteHz = chord.notes[i % chord.notes.length];
          triggerPluck(noteHz, time + i * 0.014, stepDur * 2.4, hit.vel * 0.16, musicBus, 1850);
        }
      } else {
        const noteHz = chord.notes[hit.idx % chord.notes.length];
        triggerPluck(noteHz, time, stepDur * 1.9, hit.vel * 0.19, musicBus, 1700);
      }
    }

    // Extra cheerful marimba top-line melody sparkle during Fiesta Fever
    if (musicIntensity >= 2 && (step === 2 || step === 6 || step === 10 || step === 12)) {
      const topNote = chord.notes[(step / 2) % chord.notes.length] * 2;
      triggerPluck(topNote, time, stepDur * 1.4, 0.11, musicBus, 2600);
    }

    // Soft wooden shaker 16th-note groove (skip during calm intensity 0)
    if (musicIntensity >= 1) {
      const accent = SHAKER_ACCENTS[step % 16] * (musicIntensity >= 2 ? 1.25 : 0.85);
      triggerNoiseBurst(time, 0.032, 'highpass', 5800, 1.0, accent * 0.22, musicBus);
    }
  }

  function startMusicLoop() {
    if (musicRunning || !unlocked || !musicEnabled || muted || paused) return;
    const c = ensureContext();
    if (!c) return;
    musicRunning = true;
    nextStepTime = c.currentTime + 0.06;

    const tickScheduler = () => {
      if (!musicRunning || !ctx) return;
      if (ctx.state !== 'running') return;
      const lookahead = 0.16;
      while (nextStepTime < ctx.currentTime + lookahead) {
        scheduleMusicStep(currentStep, currentChordIndex, nextStepTime);
        nextStepTime += getStepDurationSec();
        currentStep = (currentStep + 1) % 16;
        if (currentStep === 0) {
          currentChordIndex = (currentChordIndex + 1) % PLAZA_CHORDS.length;
        }
      }
    };

    schedulerTimer = setInterval(tickScheduler, 45);
    tickScheduler();
  }

  function stopMusicLoop() {
    musicRunning = false;
    if (schedulerTimer !== null) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  }

  function syncBusGains() {
    if (!ctx || !masterGain || !musicBus) return;
    const now = ctx.currentTime;

    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.85, now + 0.02);

    const targetMusic = !muted && !paused && musicEnabled ? 0.24 : 0;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(musicBus.gain.value, now);
    musicBus.gain.linearRampToValueAtTime(targetMusic, now + 0.08);

    if (muted || paused) {
      setSizzleActive(false);
      stopMusicLoop();
    } else if (unlocked && musicEnabled) {
      startMusicLoop();
    }
  }

  // ==================== PUBLIC CONTROLS ====================

  /** Unlock Web Audio cleanly on first user gesture */
  function unlock() {
    const c = ensureContext();
    if (!c) return false;
    unlocked = true;
    try {
      if (c.state === 'suspended' && !muted) {
        c.resume().catch(() => {});
      }
      syncBusGains();
      return true;
    } catch {
      return false;
    }
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    writeStoredBool(STORAGE_KEY_MUTED, muted);
    if (ctx) {
      syncBusGains();
      try {
        if (muted && ctx.state === 'running') {
          // Allow 25 ms fade to zero before suspending to guarantee <= -60 dBFS silence
          setTimeout(() => {
            if (muted && ctx && ctx.state === 'running') {
              ctx.suspend().catch(() => {});
            }
          }, 30);
        } else if (!muted && unlocked && !paused && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      } catch {
        // Ignore
      }
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function setMusicEnabled(flag) {
    musicEnabled = Boolean(flag);
    writeStoredBool(STORAGE_KEY_MUSIC, musicEnabled);
    if (ctx) syncBusGains();
    return musicEnabled;
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  function setPaused(flag) {
    paused = Boolean(flag);
    if (ctx) syncBusGains();
    return paused;
  }

  function setMusicIntensity(level) {
    musicIntensity = clamp(Number(level) || 0, 0, 2);
  }

  /**
   * Convenience dispatcher: maps a contract.js simulation event directly to SFX.
   * Optionally updates continuous plancha sizzle when live `simState` is provided.
   */
  function playEvent(evt, simState = null) {
    if (!evt || !evt.type) return;
    const meta = { role: evt.type, occurrence: `${evt.type}:${evt.id ?? 0}` };

    switch (evt.type) {
      case EVENTS.DAY_STARTED:
        setMusicIntensity(1);
        playBell('arrive', meta);
        break;
      case EVENTS.CUSTOMER_ARRIVED:
        playBell('arrive', meta);
        break;
      case EVENTS.CUSTOMER_IMPATIENT:
        playBurnWarning(meta);
        break;
      case EVENTS.CUSTOMER_LEFT_ANGRY:
        playServeError(meta);
        break;
      case EVENTS.ITEM_ADDED:
      case EVENTS.MODIFIER_TOGGLED:
      case EVENTS.SIZE_CHANGED:
        playSelect(meta);
        break;
      case EVENTS.ITEM_REMOVED:
      case EVENTS.TRAY_CLEARED:
        playTrash(meta);
        break;
      case EVENTS.SERVING_STYLE_CHANGED:
        if (evt.style === SERVING_STYLES.PARA_LLEVAR) {
          playBag(meta);
        } else {
          playPlate(meta);
        }
        break;
      case EVENTS.PLANCHA_PLACED:
        playSizzle(meta);
        break;
      case EVENTS.PLANCHA_READY:
        playReadyDing('plancha', meta);
        break;
      case EVENTS.PLANCHA_BURNT:
        playServeError(meta);
        break;
      case EVENTS.PLANCHA_TAKEN:
        if (evt.discarded) playTrash(meta);
        else playSelect(meta);
        break;
      case EVENTS.COOLER_PLACED:
        playChill(meta);
        break;
      case EVENTS.COOLER_READY:
        playReadyDing('cooler', meta);
        break;
      case EVENTS.COOLER_TAKEN:
        playChill(meta);
        break;
      case EVENTS.STATION_REJECTED:
        playServeError(meta);
        break;
      case EVENTS.ORDER_SERVED_PERFECT:
        playServeSuccess(evt.streak || 1, meta);
        break;
      case EVENTS.ORDER_SERVED_WRONG:
        playServeError(meta);
        break;
      case EVENTS.PERDON_RUNG:
        playBell('perdon', meta);
        break;
      case EVENTS.FIESTA_FEVER_START:
        setMusicIntensity(2);
        playFiestaFever(meta);
        break;
      case EVENTS.FIESTA_FEVER_END:
        setMusicIntensity(1);
        break;
      case EVENTS.UPGRADE_BOUGHT:
        playUpgrade(meta);
        break;
      case EVENTS.DAY_COMPLETED:
        setSizzleActive(false);
        setMusicIntensity(0);
        playDayComplete(true, meta);
        break;
      case EVENTS.DAY_FAILED:
        setSizzleActive(false);
        setMusicIntensity(0);
        playDayComplete(false, meta);
        break;
      default:
        break;
    }

    if (simState && Array.isArray(simState.plancha)) {
      const anyCooking = simState.plancha.some(
        (slot) => slot && (slot.status === 'cooking' || slot.status === 'ready')
      );
      setSizzleActive(anyCooking);
    }
  }

  /**
   * Per-frame helper: keeps continuous plancha sizzle and burn warning pulses
   * synchronized with live simulation state.
   */
  function syncFromState(simState) {
    if (!simState || simState.phase !== 'playing') {
      setSizzleActive(false);
      return;
    }
    const slots = Array.isArray(simState.plancha) ? simState.plancha : [];
    const anySizzling = slots.some((s) => s && (s.status === 'cooking' || s.status === 'ready'));
    setSizzleActive(anySizzling);

    const anyBurningSoon = slots.some(
      (s) => s && s.status === 'ready' && (s.burnProgress || 0) >= 0.58
    );
    if (anyBurningSoon) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - lastBurnPulseAt >= 780) {
        lastBurnPulseAt = now;
        playBurnWarning({ role: 'burn_warning', occurrence: `burn_pulse:${Math.floor(now / 780)}` });
      }
    }
  }

  function getState() {
    return {
      unlocked,
      muted,
      musicEnabled,
      paused,
      musicIntensity,
      sizzleActive,
      contextState: ctx ? ctx.state : 'uninitialized',
    };
  }

  function dispose() {
    stopMusicLoop();
    setSizzleActive(false);
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    ctx = null;
  }

  return {
    unlock,
    setMuted,
    isMuted,
    setMusicEnabled,
    isMusicEnabled,
    setPaused,
    setMusicIntensity,
    duckForSpeech,
    playSelect,
    playSizzle,
    setSizzleActive,
    playChill,
    playPlate,
    playBag,
    playBell,
    playReadyDing,
    playTrash,
    playServeSuccess,
    playServeError,
    playBurnWarning,
    playFiestaFever,
    playDayComplete,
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
    playEvent,
    syncFromState,
    getState,
    dispose,
  };
}

// Default singleton & convenient named exports
export const soundEngine = createSoundEngine();

export const unlock = () => soundEngine.unlock();
export const setMuted = (bool) => soundEngine.setMuted(bool);
export const isMuted = () => soundEngine.isMuted();
export const setMusicEnabled = (bool) => soundEngine.setMusicEnabled(bool);
export const isMusicEnabled = () => soundEngine.isMusicEnabled();
export const setPaused = (bool) => soundEngine.setPaused(bool);
export const setMusicIntensity = (level) => soundEngine.setMusicIntensity(level);
export const duckForSpeech = (ms) => soundEngine.duckForSpeech(ms);

export const playSelect = (meta) => soundEngine.playSelect(meta);
export const playSizzle = (meta) => soundEngine.playSizzle(meta);
export const setSizzleActive = (bool) => soundEngine.setSizzleActive(bool);
export const playChill = (meta) => soundEngine.playChill(meta);
export const playPlate = (meta) => soundEngine.playPlate(meta);
export const playBag = (meta) => soundEngine.playBag(meta);
export const playBell = (variant, meta) => soundEngine.playBell(variant, meta);
export const playReadyDing = (station, meta) => soundEngine.playReadyDing(station, meta);
export const playTrash = (meta) => soundEngine.playTrash(meta);
export const playServeSuccess = (streak, meta) => soundEngine.playServeSuccess(streak, meta);
export const playServeError = (meta) => soundEngine.playServeError(meta);
export const playBurnWarning = (meta) => soundEngine.playBurnWarning(meta);
export const playFiestaFever = (meta) => soundEngine.playFiestaFever(meta);
export const playDayComplete = (passed, meta) => soundEngine.playDayComplete(passed, meta);
export const playUpgrade = (meta) => soundEngine.playUpgrade(meta);
export const playFootstep = (meta) => soundEngine.playFootstep(meta);
export const playInteract = (meta) => soundEngine.playInteract(meta);
export const playBenchRest = (meta) => soundEngine.playBenchRest(meta);
export const playSnackBite = (meta) => soundEngine.playSnackBite(meta);
export const playStallTransition = (entering, meta) => soundEngine.playStallTransition(entering, meta);
export const playDoorTransition = (entering, meta) => soundEngine.playDoorTransition(entering, meta);
export const playSleepLullaby = (meta) => soundEngine.playSleepLullaby(meta);
export const playDecorPlace = (meta) => soundEngine.playDecorPlace(meta);
export const playDecorPickup = (meta) => soundEngine.playDecorPickup(meta);
export const playVoiceBlip = (archetypeId, charCount, meta) => soundEngine.playVoiceBlip(archetypeId, charCount, meta);
export const playEvent = (evt, simState) => soundEngine.playEvent(evt, simState);
export const syncFromState = (simState) => soundEngine.syncFromState(simState);

export default soundEngine;
