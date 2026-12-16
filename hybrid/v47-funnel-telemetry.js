/* First-party privacy-conscious local funnel telemetry (zero third-party trackers, zero PII) */
(() => {
  'use strict';

  const STORAGE_KEY = 'lh_v47_funnel_events_v1';
  const MAX_EVENTS = 200;
  const BLOCKED_META_KEYS = new Set([
    'phone', 'email', 'contact', 'name', 'fio', 'inn', 'vin', 'identifier', 'url', 'raw_url'
  ]);

  function readEvents() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeEvents(list) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-MAX_EVENTS)));
    } catch {}
  }

  function sanitizeMeta(meta) {
    if (!meta || typeof meta !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(meta)) {
      const key = String(k || '').toLowerCase();
      if (BLOCKED_META_KEYS.has(key)) continue;
      if (typeof v === 'string') {
        if (/@/.test(v) || /\+?\d[\d\s()-]{6,}\d/.test(v)) continue;
        out[k] = v.slice(0, 80);
      } else if (typeof v === 'number' || typeof v === 'boolean') {
        out[k] = v;
      }
    }
    return out;
  }

  function resolveAttribution() {
    try {
      const p = new URLSearchParams(location.search);
      return {
        source: (p.get('utm_source') || p.get('from') || (document.referrer ? 'internal_or_ref' : 'direct')).slice(0, 48),
        medium: (p.get('utm_medium') || 'web').slice(0, 32),
        path: location.pathname
      };
    } catch {
      return { source: 'direct', medium: 'web', path: '/leasing-holding-demo-20261216/' };
    }
  }

  function track(event, intent = 'general', meta = {}) {
    if (!event) return null;
    const entry = {
      event: String(event).slice(0, 48),
      intent: String(intent || 'general').slice(0, 32),
      ts: new Date().toISOString(),
      attribution: resolveAttribution(),
      meta: sanitizeMeta(meta)
    };
    const list = readEvents();
    list.push(entry);
    writeEvents(list);
    return entry;
  }

  function summary() {
    const list = readEvents();
    const counts = {};
    for (const item of list) {
      counts[item.event] = (counts[item.event] || 0) + 1;
    }
    return { total: list.length, counts, events: list };
  }

  window.LHDemandTelemetry = {
    track,
    events: readEvents,
    summary,
    clear: () => {
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
  };
})();
