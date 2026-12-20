/**
 * Mercado del Sol — Game-Anything (`window.__GA__` v1) Bridge
 * Exposes deterministic simulation rules to GA automated verification & browser playtest tools.
 * Also applies `?seed=<int>` on initial browser mount and drives the declared idle `wait` clock
 * on non-playing screens (`title` / `day_complete`) so `ga verify --only input` observes state advance.
 */

import { PHASES, SIM_CONFIG } from './contract.js';

function parseUrlSeed() {
  try {
    if (typeof window === 'undefined' || !window.location?.search) return null;
    const raw = new URLSearchParams(window.location.search).get('seed');
    if (raw === null || raw === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return null;
    const u = Math.trunc(n) >>> 0;
    return u === 0 ? 1 : u;
  } catch {
    return null;
  }
}

export function createGABridge(sim, { onStateChange } = {}) {
  const api = {
    version: 1,

    reset(seed = 1) {
      const state = sim.reset(seed, { autoStart: true });
      if (typeof onStateChange === 'function') onStateChange(state);
      return state;
    },

    state() {
      return sim.getState();
    },

    status() {
      return sim.getStatus();
    },

    legalActions() {
      return sim.getLegalActions();
    },

    step(action) {
      const id = typeof action === 'object' && action !== null ? action.id || action : action;
      sim.dispatch(id);
      const state = sim.getState();
      if (typeof onStateChange === 'function') onStateChange(state);
      return state;
    },

    progress() {
      return sim.getProgress();
    },

    snapshot() {
      return sim.snapshot();
    },

    restore(snap) {
      const state = sim.restore(snap);
      if (typeof onStateChange === 'function') onStateChange(state);
      return state;
    },

    actionTags(action) {
      const id = typeof action === 'object' && action !== null ? action.id || action : action;
      return sim.getActionTags(id);
    },

    phase() {
      return sim.getPhaseId();
    },
  };

  return api;
}

let idleClockTimer = null;

export function mountGABridge(sim, options = {}) {
  // Respect `?seed=N` URL parameter on cold browser load without breaking existing `main.js` init
  const urlSeed = parseUrlSeed();
  if (urlSeed !== null) {
    const cur = sim.getState();
    if (cur.phase === PHASES.TITLE && cur.elapsedMs === 0 && cur.seed !== urlSeed) {
      const fresh = sim.reset(urlSeed, { autoStart: false });
      if (typeof options.onStateChange === 'function') options.onStateChange(fresh);
    }
  }

  // Keep the declared `wait` time input (`everyMs: 500`) advancing on non-playing menus (`title` / `day_complete`)
  // while leaving `PLAYING` strictly driven by main.js's fixed-step rAF loop (and untouched during sync GA replays).
  if (typeof window !== 'undefined') {
    if (idleClockTimer !== null) {
      clearInterval(idleClockTimer);
      idleClockTimer = null;
    }
    idleClockTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const ph = sim.getState().phase;
      if (ph === PHASES.TITLE || ph === PHASES.DAY_COMPLETE) {
        sim.tick(SIM_CONFIG.gaWaitStepMs);
      }
    }, SIM_CONFIG.gaWaitStepMs);
  }

  const api = createGABridge(sim, options);
  if (typeof window !== 'undefined') {
    window.__GA__ = api;
    window.__GA_READY__ = true;
  }
  return api;
}
