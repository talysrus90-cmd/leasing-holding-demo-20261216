/* Feature switch ("plug/socket") for switchable marketplace & optional modules. */
(() => {
  'use strict';
  const STORAGE_KEY = 'lh_v46_feature_flags';
  const DEFAULTS = {
    marketplace: true,
    aiAdvisor: false, // Disabled until authorized backend & compliance verified.
    localTestIntake: true
  };

  function readStorage() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function writeStorage(state) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function resolveFlags() {
    const state = { ...DEFAULTS, ...readStorage() };
    try {
      const params = new URLSearchParams(location.search);
      const m = params.get('marketplace');
      if (m === 'off' || m === '0' || m === 'false') {
        state.marketplace = false;
        writeStorage(state);
      } else if (m === 'on' || m === '1' || m === 'true') {
        state.marketplace = true;
        writeStorage(state);
      }
    } catch {}
    return state;
  }

  const flags = resolveFlags();

  function applyFlags(root = document) {
    const docEl = root.documentElement || document.documentElement;
    docEl.dataset.lhMarketplace = flags.marketplace ? 'on' : 'off';
    docEl.dataset.lhAiAdvisor = flags.aiAdvisor ? 'on' : 'off';

    root.querySelectorAll('[data-lh-marketplace-feature]').forEach(el => {
      el.hidden = !flags.marketplace;
    });
    root.querySelectorAll('[data-lh-marketplace-off-fallback]').forEach(el => {
      el.hidden = Boolean(flags.marketplace);
    });
  }

  window.LHFeatureFlags = {
    get: name => Boolean(flags[name]),
    all: () => ({ ...flags }),
    set(name, value) {
      if (!(name in DEFAULTS)) return;
      flags[name] = Boolean(value);
      writeStorage(flags);
      applyFlags();
      window.dispatchEvent(new CustomEvent('lh:feature-flags-changed', { detail: { ...flags } }));
    },
    apply: applyFlags
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applyFlags());
  } else {
    applyFlags();
  }
})();
