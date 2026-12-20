/**
 * Mercado del Sol — Spanish Web Speech Synthesis Wrapper
 * Selects the best available Spanish voice (es-ES, es-MX, es-419, or any es*),
 * fails silently when speechSynthesis is unavailable or blocked, and prevents
 * stale voice queues during fast gameplay.
 */

const STORAGE_KEY_VOICE = 'mercado_del_sol_voice';

// Subtle natural pitch/rate variation per patron archetype so customers feel distinct
const ARCHETYPE_VOICE_PROFILES = Object.freeze({
  abuela:     { rate: 0.90, pitch: 0.94 },
  estudiante: { rate: 1.00, pitch: 1.04 },
  pintora:    { rate: 0.96, pitch: 1.10 },
  musico:     { rate: 0.95, pitch: 0.92 },
  ciclista:   { rate: 1.04, pitch: 1.08 },
  critico:    { rate: 0.91, pitch: 0.86 },
});

function readStoredVoiceEnabled() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const raw = window.localStorage.getItem(STORAGE_KEY_VOICE);
    if (raw === null) return true;
    return raw === '1' || raw === 'true';
  } catch {
    return true;
  }
}

function writeStoredVoiceEnabled(val) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY_VOICE, val ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function sanitizeSpokenSpanish(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/[«»"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreSpanishVoice(voice) {
  if (!voice || !voice.lang) return -1;
  const lang = voice.lang.toLowerCase().replace('_', '-');
  if (!lang.startsWith('es')) return -1;

  let score = 0;
  // Prefer Spain Spanish first for Mercado del Sol plaza feel, then Mexican / LatAm Spanish
  if (lang === 'es-es') score += 50;
  else if (lang === 'es-mx') score += 42;
  else if (lang === 'es-419') score += 38;
  else if (lang === 'es-us') score += 32;
  else score += 25;

  const name = (voice.name || '').toLowerCase();
  // Prefer natural/neural/Google/Microsoft voices when available
  if (name.includes('natural') || name.includes('neural') || name.includes('online')) score += 20;
  if (name.includes('google') || name.includes('helena') || name.includes('alvaro') || name.includes('elvira') || name.includes('monica') || name.includes('paulina')) {
    score += 12;
  }
  if (voice.localService) score += 6;
  if (voice.default) score += 4;
  return score;
}

export function createSpeechVoice() {
  let voiceEnabled = readStoredVoiceEnabled();
  let cachedVoice = null;
  let voicesListenerBound = false;
  let duckCallback = null;

  function getSynth() {
    if (typeof window === 'undefined') return null;
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
      return null;
    }
    return window.speechSynthesis || null;
  }

  function isSupported() {
    return getSynth() !== null;
  }

  function selectBestVoice() {
    const synth = getSynth();
    if (!synth) return null;
    try {
      const voices = synth.getVoices ? synth.getVoices() : [];
      if (!voices || voices.length === 0) return cachedVoice;
      let best = null;
      let bestScore = -1;
      for (const v of voices) {
        const s = scoreSpanishVoice(v);
        if (s > bestScore) {
          bestScore = s;
          best = v;
        }
      }
      if (best) cachedVoice = best;
      return cachedVoice;
    } catch {
      return null;
    }
  }

  function bindVoicesChanged() {
    if (voicesListenerBound) return;
    const synth = getSynth();
    if (!synth) return;
    voicesListenerBound = true;
    try {
      selectBestVoice();
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', () => {
          selectBestVoice();
        });
      } else if ('onvoiceschanged' in synth) {
        synth.onvoiceschanged = () => {
          selectBestVoice();
        };
      }
    } catch {
      // Ignore environments without voiceschanged
    }
  }

  function stopSpeaking() {
    const synth = getSynth();
    if (!synth) return;
    try {
      synth.cancel();
    } catch {
      // Ignore cancel errors
    }
  }

  function setVoiceEnabled(flag) {
    voiceEnabled = Boolean(flag);
    writeStoredVoiceEnabled(voiceEnabled);
    if (!voiceEnabled) {
      stopSpeaking();
    }
    return voiceEnabled;
  }

  function isVoiceEnabled() {
    return voiceEnabled;
  }

  function setSpeechDuckCallback(fn) {
    duckCallback = typeof fn === 'function' ? fn : null;
  }

  function getSelectedVoiceInfo() {
    bindVoicesChanged();
    const v = cachedVoice || selectBestVoice();
    if (!v) return null;
    return { name: v.name, lang: v.lang };
  }

  /**
   * Speak Spanish text cleanly via window.speechSynthesis.
   * @param {string} text
   * @param {{ rate?: number, pitch?: number, volume?: number, interrupt?: boolean, onStart?: Function, onEnd?: Function }} [options]
   * @returns {boolean} true if queued
   */
  function speakSpanish(text, options = {}) {
    if (!voiceEnabled) return false;
    const synth = getSynth();
    if (!synth) return false;

    const clean = sanitizeSpokenSpanish(text);
    if (!clean) return false;

    bindVoicesChanged();

    const {
      rate = 0.95,
      pitch = 1.0,
      volume = 0.95,
      interrupt = true,
      onStart,
      onEnd,
    } = options || {};

    try {
      if (interrupt) {
        synth.cancel();
      }

      const UtteranceCtor = window.SpeechSynthesisUtterance;
      const utterance = new UtteranceCtor(clean);
      const voice = cachedVoice || selectBestVoice();

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'es-ES';
      } else {
        utterance.lang = 'es-ES';
      }

      utterance.rate = clamp(Number(rate) || 0.95, 0.55, 1.5);
      utterance.pitch = clamp(Number(pitch) || 1.0, 0.6, 1.5);
      utterance.volume = clamp(Number(volume) || 0.95, 0, 1);

      // Estimate duration for graceful background groove ducking
      const estDurationMs = clamp((clean.length / (13 * utterance.rate)) * 1000, 650, 4500);

      utterance.onstart = () => {
        if (duckCallback) duckCallback(estDurationMs);
        if (typeof onStart === 'function') onStart();
      };
      utterance.onend = () => {
        if (typeof onEnd === 'function') onEnd();
      };
      utterance.onerror = () => {
        if (typeof onEnd === 'function') onEnd();
      };

      synth.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Convenience helper for customer dialogue lines with optional archetype voice profile.
   * Uses a slightly slower, clearer rate when `clarified` (`¿Perdón?`) is true.
   */
  function speakCustomerLine(text, { archetypeId, clarified = false, interrupt = true } = {}) {
    const profile = ARCHETYPE_VOICE_PROFILES[archetypeId] || { rate: 0.95, pitch: 1.0 };
    const rate = clarified ? Math.max(0.76, profile.rate - 0.14) : profile.rate;
    return speakSpanish(text, {
      rate,
      pitch: profile.pitch,
      interrupt,
    });
  }

  return {
    speakSpanish,
    speakCustomerLine,
    stopSpeaking,
    setVoiceEnabled,
    isVoiceEnabled,
    isSupported,
    getSelectedVoiceInfo,
    setSpeechDuckCallback,
  };
}

// Default singleton & convenient named exports
export const speechVoice = createSpeechVoice();

export const speakSpanish = (text, options) => speechVoice.speakSpanish(text, options);
export const speakCustomerLine = (text, options) => speechVoice.speakCustomerLine(text, options);
export const stopSpeaking = () => speechVoice.stopSpeaking();
export const setVoiceEnabled = (bool) => speechVoice.setVoiceEnabled(bool);
export const isVoiceEnabled = () => speechVoice.isVoiceEnabled();
export const isSupported = () => speechVoice.isSupported();
export const getSelectedVoiceInfo = () => speechVoice.getSelectedVoiceInfo();
export const setSpeechDuckCallback = (fn) => speechVoice.setSpeechDuckCallback(fn);

export default speechVoice;
