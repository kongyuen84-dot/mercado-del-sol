/**
 * Mercado del Sol — 3-Tier Natural Spanish Voice Engine
 *
 * Tier 1: Studio-recorded native Spain Spanish Neural MP3 voice bank
 *         (`game/assets/voice/manifest.json`, es-ES-ElviraNeural & es-ES-AlvaroNeural)
 * Tier 2: Strict Real-Spanish Neural Web Speech API (for dynamic procedural orders;
 *         NEVER falls back to English/Cantonese system voices; natural pitch = 1.0)
 * Tier 3: Cozy Stardew/Animal Crossing melodic 16-bit pixel voice-blip fallback
 *         via `setVoiceBlipCallback(fn)` when no MP3 & no real Spanish TTS exist.
 */

const STORAGE_KEY_VOICE = 'mercado_del_sol_voice';

const VOICE_MANIFEST_URL = new URL('../../assets/voice/manifest.json', import.meta.url);
const VOICE_BASE_URL = new URL('../../assets/voice/', import.meta.url);

// Natural speech rates per archetype for Tier 2 dynamic orders (pitch stays strictly 1.0)
const ARCHETYPE_RATE_PROFILES = Object.freeze({
  abuela:     0.92,
  estudiante: 0.98,
  pintora:    0.96,
  musico:     0.95,
  ciclista:   1.02,
  critico:    0.92,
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

/**
 * Deterministic normalization shared between manifest generation and runtime lookup.
 * Strips parenthetical grammar notes like "(f.)", guillemets, punctuation, and extra spaces.
 */
export function normalizeVoiceKey(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[«»"“”„'’·•…/]/g, ' ')
    .replace(/[¡!¿?.,;:—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function sanitizeSpokenSpanish(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[«»"“”]/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strictly score Spanish voices only (`es*`). Heavily prioritizes Neural/Online/Google
 * voices (+60) over robotic legacy desktop SAPI voices. Never accepts non-Spanish voices.
 */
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
  // Heavily prioritize modern Neural / Online / Google Spanish voices
  if (name.includes('natural') || name.includes('neural') || name.includes('online')) {
    score += 60;
  } else if (name.includes('google')) {
    score += 55;
  }
  if (
    name.includes('elvira') ||
    name.includes('alvaro') ||
    name.includes('álvaro') ||
    name.includes('dalia') ||
    name.includes('jorge') ||
    name.includes('monica') ||
    name.includes('mónica') ||
    name.includes('paulina')
  ) {
    score += 18;
  }
  // Deprioritize legacy local desktop SAPI voices (e.g. Microsoft Helena/Sabina Desktop)
  if (name.includes('desktop') || name.includes('espeak')) {
    score -= 20;
  }
  return score;
}

export function createSpeechVoice() {
  let voiceEnabled = readStoredVoiceEnabled();
  let cachedVoice = null;
  let voicesListenerBound = false;
  let duckCallback = null;
  let blipCallback = null;

  // Tier 1 studio MP3 bank state
  let manifestLoaded = false;
  let manifestEntries = {};
  let manifestClipCount = 0;
  let manifestPromise = null;
  let activeAudio = null;
  let activePlayToken = 0;

  function getSynth() {
    if (typeof window === 'undefined') return null;
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
      return null;
    }
    return window.speechSynthesis || null;
  }

  function hasHtmlAudio() {
    return typeof window !== 'undefined' && typeof window.Audio === 'function';
  }

  function loadManifest() {
    if (manifestPromise) return manifestPromise;
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      manifestPromise = Promise.resolve(false);
      return manifestPromise;
    }
    manifestPromise = fetch(VOICE_MANIFEST_URL.href, { cache: 'force-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.entries && typeof data.entries === 'object') {
          manifestEntries = data.entries;
          manifestClipCount = Number(data.clipCount) || Object.keys(data.entries).length;
          manifestLoaded = true;
          return true;
        }
        return false;
      })
      .catch(() => false);
    return manifestPromise;
  }

  // Kick off eager non-blocking manifest load in browser contexts
  if (typeof window !== 'undefined') {
    loadManifest();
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
      cachedVoice = best;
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

  if (typeof window !== 'undefined') {
    bindVoicesChanged();
  }

  function stopActiveAudio() {
    if (!activeAudio) return;
    const audio = activeAudio;
    activeAudio = null;
    try {
      audio.onended = null;
      audio.onerror = null;
      audio.onplay = null;
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore stop errors
    }
  }

  function stopSpeaking() {
    activePlayToken++;
    stopActiveAudio();
    const synth = getSynth();
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Ignore cancel errors
      }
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

  function isSupported() {
    return hasHtmlAudio() || getSynth() !== null || typeof blipCallback === 'function';
  }

  function setSpeechDuckCallback(fn) {
    duckCallback = typeof fn === 'function' ? fn : null;
  }

  function setVoiceBlipCallback(fn) {
    blipCallback = typeof fn === 'function' ? fn : null;
  }

  function getSelectedVoiceInfo() {
    bindVoicesChanged();
    const v = selectBestVoice();
    if (!v) return null;
    return { name: v.name, lang: v.lang };
  }

  function getVoiceEngineStatus() {
    bindVoicesChanged();
    const v = selectBestVoice();
    return {
      clipCount: manifestClipCount,
      manifestLoaded,
      hasSpanishTts: v !== null,
      selectedVoiceName: v ? v.name : null,
    };
  }

  function triggerBlipFallback(archetypeId, cleanText, onStart, onEnd) {
    if (typeof blipCallback !== 'function') return false;
    try {
      if (typeof onStart === 'function') onStart();
      blipCallback(archetypeId || 'default', cleanText.length);
      if (typeof onEnd === 'function') onEnd();
      return true;
    } catch {
      return false;
    }
  }

  /** Tier 2: Strict Real-Spanish Web Speech (NEVER uses English/Cantonese system voices!) */
  function speakWithStrictSpanishTts(clean, { rate, volume, interrupt, archetypeId, onStart, onEnd }) {
    const synth = getSynth();
    if (!synth) return triggerBlipFallback(archetypeId, clean, onStart, onEnd);

    bindVoicesChanged();
    const voice = selectBestVoice();
    if (!voice) {
      // Strict guard: never let an English/Cantonese voice butcher Spanish!
      return triggerBlipFallback(archetypeId, clean, onStart, onEnd);
    }

    try {
      if (interrupt) {
        synth.cancel();
      }
      const UtteranceCtor = window.SpeechSynthesisUtterance;
      const utterance = new UtteranceCtor(clean);
      utterance.voice = voice;
      utterance.lang = voice.lang || 'es-ES';
      utterance.rate = clamp(Number(rate) || 0.95, 0.72, 1.15);
      // Always keep natural pitch = 1.0 (no robotic pitch-shifting!)
      utterance.pitch = 1.0;
      utterance.volume = clamp(Number(volume) || 0.95, 0, 1);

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
      return triggerBlipFallback(archetypeId, clean, onStart, onEnd);
    }
  }

  /** Tier 1: Play pre-recorded studio Spain Spanish Neural MP3 clip */
  function playStudioClip(entry, clean, { clarified, volume, interrupt, archetypeId, onStart, onEnd }) {
    if (!hasHtmlAudio() || !entry || !entry.file) return false;
    try {
      if (interrupt) {
        stopActiveAudio();
        const synth = getSynth();
        if (synth) {
          try { synth.cancel(); } catch { /* ignore */ }
        }
      }

      const token = ++activePlayToken;
      const clipUrl = new URL(entry.file, VOICE_BASE_URL).href;
      const audio = new window.Audio(clipUrl);
      audio.preload = 'auto';
      audio.volume = clamp(Number(volume) || 0.96, 0, 1);

      const playbackRate = clarified ? 0.88 : 1.0;
      if ('preservesPitch' in audio) audio.preservesPitch = true;
      if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true;
      if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
      audio.playbackRate = playbackRate;

      activeAudio = audio;

      const estDurationMs = clamp((clean.length / (13 * playbackRate)) * 1000, 650, 5200);
      audio.onplay = () => {
        if (token !== activePlayToken) return;
        const durMs = Number.isFinite(audio.duration) && audio.duration > 0
          ? (audio.duration / playbackRate) * 1000
          : estDurationMs;
        if (duckCallback) duckCallback(clamp(durMs, 550, 6000));
        if (typeof onStart === 'function') onStart();
      };
      audio.onended = () => {
        if (activeAudio === audio) activeAudio = null;
        if (typeof onEnd === 'function') onEnd();
      };
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        if (token !== activePlayToken || !voiceEnabled) return;
        // Graceful fallback to Tier 2 / Tier 3 if clip failed to load
        speakWithStrictSpanishTts(clean, {
          rate: clarified ? 0.84 : 0.95,
          volume,
          interrupt: true,
          archetypeId,
          onStart,
          onEnd,
        });
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (activeAudio === audio) activeAudio = null;
          if (token !== activePlayToken || !voiceEnabled) return;
          speakWithStrictSpanishTts(clean, {
            rate: clarified ? 0.84 : 0.95,
            volume,
            interrupt: true,
            archetypeId,
            onStart,
            onEnd,
          });
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Speak Spanish text cleanly via 3-tier natural voice playback.
   * @param {string} text
   * @param {{ rate?: number, pitch?: number, volume?: number, interrupt?: boolean, clarified?: boolean, archetypeId?: string, onStart?: Function, onEnd?: Function }} [options]
   * @returns {boolean} true if playback or fallback was triggered
   */
  function speakSpanish(text, options = {}) {
    if (!voiceEnabled) return false;
    const clean = sanitizeSpokenSpanish(text);
    const key = normalizeVoiceKey(text);
    if (!clean || !key) return false;

    const {
      rate = 0.95,
      volume = 0.96,
      interrupt = true,
      clarified = false,
      archetypeId = 'default',
      onStart,
      onEnd,
    } = options || {};

    // Tier 1: Direct hit in studio MP3 manifest
    if (manifestLoaded && manifestEntries[key]) {
      return playStudioClip(manifestEntries[key], clean, {
        clarified,
        volume,
        interrupt,
        archetypeId,
        onStart,
        onEnd,
      });
    }

    // If manifest is still loading on very first click, resolve quickly then route Tier 1 -> 2 -> 3
    if (!manifestLoaded && manifestPromise && hasHtmlAudio()) {
      const token = ++activePlayToken;
      manifestPromise.then(() => {
        if (!voiceEnabled || token !== activePlayToken) return;
        if (manifestEntries[key]) {
          playStudioClip(manifestEntries[key], clean, {
            clarified,
            volume,
            interrupt,
            archetypeId,
            onStart,
            onEnd,
          });
        } else {
          speakWithStrictSpanishTts(clean, {
            rate: clarified ? Math.min(rate, 0.85) : rate,
            volume,
            interrupt,
            archetypeId,
            onStart,
            onEnd,
          });
        }
      });
      return true;
    }

    // Tier 2 (strict real Spanish TTS) -> Tier 3 (cozy pixel voice blips)
    return speakWithStrictSpanishTts(clean, {
      rate: clarified ? Math.min(rate, 0.85) : rate,
      volume,
      interrupt,
      archetypeId,
      onStart,
      onEnd,
    });
  }

  /**
   * Convenience helper for customer dialogue lines.
   * Plays Tier 1 studio MP3 when cached (0.88x for `¿Perdón?`), else Tier 2 strict
   * Spanish Neural TTS (pitch=1.0), else Tier 3 cozy archetype-tuned pixel voice blips!
   */
  function speakCustomerLine(text, { archetypeId, clarified = false, interrupt = true } = {}) {
    const baseRate = ARCHETYPE_RATE_PROFILES[archetypeId] || 0.95;
    const rate = clarified ? Math.max(0.80, baseRate - 0.12) : baseRate;
    return speakSpanish(text, {
      rate,
      clarified,
      archetypeId: archetypeId || 'default',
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
    getVoiceEngineStatus,
    setSpeechDuckCallback,
    setVoiceBlipCallback,
    normalizeVoiceKey,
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
export const getVoiceEngineStatus = () => speechVoice.getVoiceEngineStatus();
export const setSpeechDuckCallback = (fn) => speechVoice.setSpeechDuckCallback(fn);
export const setVoiceBlipCallback = (fn) => speechVoice.setVoiceBlipCallback(fn);

export default speechVoice;
