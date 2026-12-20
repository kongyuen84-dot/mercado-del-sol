/**
 * Mercado del Sol — Game-Anything (`window.__GA__` v1) Bridge
 * Exposes deterministic simulation rules to GA automated verification & browser playtest tools.
 */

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

export function mountGABridge(sim, options = {}) {
  const api = createGABridge(sim, options);
  if (typeof window !== 'undefined') {
    window.__GA__ = api;
    window.__GA_READY__ = true;
  }
  return api;
}
