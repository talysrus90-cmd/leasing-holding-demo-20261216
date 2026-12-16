/* V55 Strict Three-Stage Preliminary Inquiry & Canonical compass.intake.v2 Preview Serializer (CSP-safe) */
(() => {
  'use strict';

  const STORAGE_KEY = 'lh_v51_prelim_inquiry_v1';
  const telemetry = window.LHDemandTelemetry || { track: () => null };

  const CANONICAL_ASSET_TYPES = ['vehicle', 'trucks', 'machinery', 'equipment', 'property', 'other'];
  const CANONICAL_VAT_BASIS = ['included', 'excluded', 'not_applicable'];
  const CANONICAL_CONDITIONS = ['unknown', 'new', 'used', 'repossessed'];
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const SHA256_RE = /^[0-9a-f]{64}$/i;
  const MAX_WIRE_BYTES = 16384;
  const MAX_AMBIGUOUS_RETRIES = 2;

  const SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') {
      return new TextEncoder().encode(String(str));
    }
    const encoded = unescape(encodeURIComponent(String(str)));
    const out = new Uint8Array(encoded.length);
    for (let i = 0; i < encoded.length; i++) out[i] = encoded.charCodeAt(i);
    return out;
  }

  function sha256Hex(str) {
    const bytes = utf8Bytes(str);
    const bitLen = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
    const msg = new Uint8Array(padLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    const hiBits = Math.floor(bitLen / 0x100000000);
    const loBits = bitLen >>> 0;
    const dv = new DataView(msg.buffer);
    dv.setUint32(padLen - 8, hiBits, false);
    dv.setUint32(padLen - 4, loBits, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map(v => v.toString(16).padStart(8, '0')).join('');
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function isSyntheticTransportAllowed(loc) {
    const l = loc || (typeof window !== 'undefined' ? window.location : null);
    if (!l || l.protocol !== 'http:' || l.hostname !== '127.0.0.1') return false;
    if (!/^[0-9]{1,5}$/.test(String(l.port || ''))) return false;
    const portNum = Number(l.port);
    if (!Number.isSafeInteger(portNum) || portNum < 1 || portNum > 65535) return false;
    const qs = new URLSearchParams(String(l.search || ''));
    return qs.get('qa_intake_transport') === 'synthetic_loopback';
  }

  function validateSessionResponse(status, data) {
    if (status !== 200) return { valid: false, reason: `session_http_${status}`, session: null };
    if (!isPlainObject(data) || data.ok !== true || data.schema !== 'compass.intake.v2') {
      return { valid: false, reason: 'session_schema_or_ok_invalid', session: null };
    }
    if (typeof data.request_key !== 'string' || !UUID_RE.test(data.request_key)) {
      return { valid: false, reason: 'session_request_key_invalid', session: null };
    }
    if (typeof data.csrf_token !== 'string' || data.csrf_token.length < 16 || /[\s\u0000-\u001f\u007f]/.test(data.csrf_token)) {
      return { valid: false, reason: 'session_csrf_invalid', session: null };
    }
    const consent = data.consent;
    if (!isPlainObject(consent) ||
        typeof consent.version !== 'string' || !consent.version.trim() || /[\u0000-\u001f\u007f]/.test(consent.version) ||
        typeof consent.text !== 'string' || !consent.text.trim() || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(consent.text) ||
        typeof consent.sha256 !== 'string' || !SHA256_RE.test(consent.sha256)) {
      return { valid: false, reason: 'session_consent_shape_invalid', session: null };
    }
    const actualSha = sha256Hex(consent.text);
    if (actualSha !== consent.sha256.toLowerCase()) {
      return { valid: false, reason: 'session_consent_sha256_mismatch', session: null };
    }
    return {
      valid: true,
      reason: null,
      session: {
        request_key: data.request_key,
        csrf_token: data.csrf_token,
        consent: {
          version: consent.version,
          text: consent.text,
          sha256: consent.sha256.toLowerCase()
        }
      }
    };
  }

  function validateIntakeReply(status, data, expectedCaseNumber) {
    if (status !== 200 && status !== 201) {
      return { valid: false, reason: `intake_unexpected_http_${status}`, case_number: null };
    }
    if (!isPlainObject(data) || data.ok !== true || data.schema !== 'compass.intake.v2') {
      return { valid: false, reason: 'intake_reply_schema_or_ok_invalid', case_number: null };
    }
    if (status === 201 && data.created !== true) {
      return { valid: false, reason: 'intake_201_requires_created_true', case_number: null };
    }
    if (status === 200 && data.created !== false) {
      return { valid: false, reason: 'intake_200_requires_created_false', case_number: null };
    }
    if (typeof data.case_number !== 'string' || data.case_number.trim().length < 2 || data.case_number.length > 64 || /[\u0000-\u001f\u007f]/.test(data.case_number)) {
      return { valid: false, reason: 'intake_case_number_invalid', case_number: null };
    }
    if (expectedCaseNumber && data.case_number !== expectedCaseNumber) {
      return { valid: false, reason: 'intake_replay_case_number_mismatch', case_number: null };
    }
    return { valid: true, reason: null, case_number: data.case_number };
  }

  function formatErrorDetails(data) {
    if (!isPlainObject(data)) return 'invalid_response';
    const parts = [];
    const code = data.code || data.error || data.reason || data.detail || data.message;
    if (typeof code === 'string' && code.trim()) parts.push(code.trim().slice(0, 120));
    if (Array.isArray(data.errors) && data.errors.length) {
      const paths = data.errors.map(e => {
        if (typeof e === 'string') return e;
        if (isPlainObject(e)) return [e.path || e.field || '', e.code || e.message || ''].filter(Boolean).join(':');
        return '';
      }).filter(Boolean);
      if (paths.length) parts.push(paths.join(', ').slice(0, 200));
    } else if (isPlainObject(data.errors)) {
      const keys = Object.keys(data.errors);
      if (keys.length) parts.push(keys.join(', ').slice(0, 200));
    }
    return parts.join(' — ') || 'error';
  }

  /* Explicit directional bound mapping per technical key: capacity/output minimums -> lower, ceilings -> upper. */
  const TECH_KEY_BOUND = {
    power_kw: 'lower',
    capacity_kg: 'lower',
    volume_m3: 'lower',
    reach_m: 'lower',
    working_width_m: 'lower',
    mass_kg: 'upper',
    run_hours: 'upper',
    mileage_km: 'upper'
  };

  /* Only strictly unambiguous 1:1 site segments preselect a canonical asset.type.
     Review-only and multi-class segments require explicit confirmation (never guess). */
  const SEGMENT_TO_CANONICAL_AUTO = {
    cars: 'vehicle',
    trucks: 'trucks',
    machines: 'machinery',
    equipment: 'equipment',
    property: 'property'
  };

  const STAGE_CONDITION_TO_CANONICAL = {
    unknown: 'unknown',
    new: 'new',
    used: 'used',
    returned: 'repossessed',
    repossessed: 'repossessed'
  };

  const SEGMENT_DOCS = {
    buses: 'ОТТС, соответствие 220-ФЗ, тахограф/ГЛОНАСС, вместимость',
    utilities: 'ЭПТС/ЭПСМ шасси, тип надстройки (КДМ/ТКО/илосос), спецдопуски',
    'mining-oilgas': 'ТР ТС 012/2011 (взрывозащита), паспорт ОПО Ростехнадзора, шеф-монтаж',
    water: 'Класс РМРС / РКО (бывш. РРР), судовой билет, REVIEW_ONLY (vessel)',
    aviation: 'Сертификат типа / СЛГ Росавиации, учёт БАС, ручной комплаенс (proposed)',
    rail: 'Реестр ФАЖТ / ОВК, остаточный ресурс КП и рамы, REVIEW_ONLY (rail)',
    medical: 'Действующее РУ Росздравнадзора, помещение и пусконаладка',
    farm: 'ЭПСМ / ПСМ, реестр 719-ПП / Росагролизинг, совместимость сцепки'
  };

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'hidden') node.hidden = Boolean(v);
      else if (k === 'checked') node.checked = Boolean(v);
      else node.setAttribute(k, String(v));
    }
    for (const c of children) {
      if (c !== null && c !== undefined) node.append(c);
    }
    return node;
  }

  function stableHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
  }

  function parseExactDecimal(raw, whole, scale) {
    let s = raw;
    if (typeof s === 'number') {
      if (!Number.isSafeInteger(s) || s < 0) return null;
      s = String(s);
    }
    if (typeof s !== 'string' || /\s/.test(s) || s.length > whole + scale + 1) return null;
    const re = new RegExp(`^[0-9]{1,${whole}}(?:\\.[0-9]{1,${scale}})?$`);
    if (!re.test(s)) return null;
    const [a, b = ''] = s.split('.');
    const left = a.replace(/^0+(?=\d)/, '');
    const right = b.replace(/0+$/, '');
    const canonical = right ? `${left}.${right}` : left;
    const scaled = BigInt(left) * (10n ** BigInt(scale)) + BigInt(b.padEnd(scale, '0') || '0');
    return { canonical, scaled };
  }

  function parseStrictTermMonths(raw) {
    let n = null;
    if (typeof raw === 'number') {
      if (!Number.isSafeInteger(raw)) return null;
      n = raw;
    } else if (typeof raw === 'string') {
      if (!/^[0-9]{1,2}$/.test(raw)) return null;
      n = Number(raw);
    } else {
      return null;
    }
    return Number.isSafeInteger(n) && n >= 12 && n <= 84 ? n : null;
  }

  function getSegments() {
    const st = window.LHMarketplaceStore;
    if (st && Array.isArray(st.TAXONOMY) && st.TAXONOMY.length) {
      return st.TAXONOMY.map(t => ({ id: t.id, label: t.label }));
    }
    return [
      { id: 'cars', label: 'Легковые автомобили' },
      { id: 'trucks', label: 'Грузовые автомобили и тягачи' },
      { id: 'machines', label: 'Дорожно-строительная техника' },
      { id: 'equipment', label: 'Промышленное оборудование' }
    ];
  }

  function readSaved() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeSaved(obj) {
    try {
      if (!obj) sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch {}
  }

  function fallbackNormalizeTechRanges(input) {
    const allowed = Object.keys(TECH_KEY_BOUND);
    const ranges = {};
    const rejected = [];
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { valid: false, ranges, rejected: [{ key: '', reason: 'invalid_shape' }] };
    }
    for (const [k, v] of Object.entries(input)) {
      if (!allowed.includes(k)) {
        rejected.push({ key: k, reason: 'unknown_key' });
        continue;
      }
      if (v === '' || v === null || v === undefined) continue;
      const parsed = parseExactDecimal(v, 12, 6);
      if (!parsed) {
        rejected.push({ key: k, reason: 'invalid_exact_decimal' });
        continue;
      }
      ranges[k] = parsed.canonical;
    }
    return { valid: rejected.length === 0, ranges, rejected };
  }

  function normalizeTechnicalIntervals(rawTech) {
    if (rawTech === null || rawTech === undefined) return { valid: true, technical: {} };
    if (typeof rawTech !== 'object' || Array.isArray(rawTech)) return { valid: false, technical: {} };

    const scalarPatch = {};
    const intervalKeys = [];
    for (const [k, v] of Object.entries(rawTech)) {
      if (!Object.hasOwn(TECH_KEY_BOUND, k)) return { valid: false, technical: {} };
      if (v === '' || v === null || v === undefined) continue;
      if (typeof v === 'object' && !Array.isArray(v)) {
        intervalKeys.push(k);
      } else {
        scalarPatch[k] = v;
      }
    }

    const technical = {};
    if (Object.keys(scalarPatch).length) {
      const scalarNorm = window.LHRadarCatalogConsumer && typeof window.LHRadarCatalogConsumer.normalizeTechRanges === 'function'
        ? window.LHRadarCatalogConsumer.normalizeTechRanges(scalarPatch)
        : fallbackNormalizeTechRanges(scalarPatch);
      if (!scalarNorm.valid) return { valid: false, technical: {} };
      for (const [k, val] of Object.entries(scalarNorm.ranges)) {
        const bound = TECH_KEY_BOUND[k] || 'lower';
        technical[k] = { [bound]: val };
      }
    }

    for (const k of intervalKeys) {
      const obj = rawTech[k];
      const keys = Object.keys(obj);
      if (!keys.length || keys.some(bk => bk !== 'lower' && bk !== 'upper')) {
        return { valid: false, technical: {} };
      }
      const lo = Object.hasOwn(obj, 'lower') ? parseExactDecimal(obj.lower, 12, 6) : null;
      const hi = Object.hasOwn(obj, 'upper') ? parseExactDecimal(obj.upper, 12, 6) : null;
      if ((Object.hasOwn(obj, 'lower') && !lo) || (Object.hasOwn(obj, 'upper') && !hi)) {
        return { valid: false, technical: {} };
      }
      if (lo && hi && lo.scaled > hi.scaled) {
        return { valid: false, technical: {} };
      }
      technical[k] = {};
      if (lo) technical[k].lower = lo.canonical;
      if (hi) technical[k].upper = hi.canonical;
    }

    const sorted = {};
    for (const k of Object.keys(technical).sort()) {
      sorted[k] = technical[k];
    }
    return { valid: true, technical: sorted };
  }

  function normalizeTechFromForm() {
    const raw = {
      power_kw: (document.getElementById('v51-tech-power')?.value || '').trim(),
      mass_kg: (document.getElementById('v51-tech-mass')?.value || '').trim(),
      capacity_kg: (document.getElementById('v51-tech-capacity')?.value || '').trim(),
      volume_m3: (document.getElementById('v51-tech-volume')?.value || '').trim(),
      reach_m: (document.getElementById('v51-tech-reach')?.value || '').trim(),
      working_width_m: (document.getElementById('v51-tech-width')?.value || '').trim(),
      run_hours: (document.getElementById('v51-tech-hours')?.value || '').trim(),
      mileage_km: (document.getElementById('v51-tech-mileage')?.value || '').trim()
    };
    const consumer = window.LHRadarCatalogConsumer;
    if (consumer && typeof consumer.normalizeTechRanges === 'function') {
      return consumer.normalizeTechRanges(raw);
    }
    return fallbackNormalizeTechRanges(raw);
  }

  function buildCanonicalIntakeV2Preview(input, redactContact = true) {
    const errors = [];
    const assetType = String(input?.asset_type || '');
    if (!CANONICAL_ASSET_TYPES.includes(assetType)) {
      errors.push('asset.type (подтвердите канонический класс)');
    }

    const priceDec = parseExactDecimal(input?.price, 12, 2);
    if (!priceDec || priceDec.scaled < 100n) {
      errors.push('asset.price (>= 1.00, до 12 целых / 2 дробных знаков)');
    }

    const advDec = parseExactDecimal(input?.advance, 12, 2);
    if (!advDec || (priceDec && advDec.scaled >= priceDec.scaled)) {
      errors.push('asset.advance (0 <= advance < price)');
    }

    const termNum = parseStrictTermMonths(input?.term_months);
    if (termNum === null) {
      errors.push('asset.term_months (целое 12..84)');
    }

    const vatBasis = String(input?.vat_basis || '');
    if (!CANONICAL_VAT_BASIS.includes(vatBasis)) {
      errors.push('asset.vat_basis (подтвердите режим НДС)');
    }

    const cond = STAGE_CONDITION_TO_CANONICAL[String(input?.condition || 'unknown')] || '';
    if (!CANONICAL_CONDITIONS.includes(cond)) {
      errors.push('asset.condition (unknown|new|used|repossessed)');
    }

    const rawName = typeof input?.name === 'string' ? input.name : '';
    const trimmedName = rawName.trim();
    const hasControl = /[\u0000-\u001f\u007f]/.test(rawName);
    if (trimmedName.length < 2 || trimmedName.length > 120 || hasControl) {
      errors.push('contact.name (2..120 символов)');
    }

    const rawPhone = typeof input?.phone === 'string' ? input.phone.trim() : '';
    let digits = rawPhone.replace(/[^0-9]/g, '');
    if (digits.length === 11 && digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!/^7\d{10}$/.test(digits) || !/^[0-9+() -]+$/.test(rawPhone)) {
      errors.push('contact.phone (+7XXXXXXXXXX)');
    }

    const techNorm = normalizeTechnicalIntervals(input?.tech_ranges);
    if (!techNorm.valid) {
      errors.push('requirements.technical');
    }

    if (errors.length) {
      return { valid: false, errors, payload: null };
    }

    const requirements = {};
    if (Object.keys(techNorm.technical).length) {
      requirements.technical = techNorm.technical;
    }

    const payload = {
      schema: 'compass.intake.v2',
      request_key: null,
      asset: {
        type: assetType,
        price: priceDec.canonical,
        advance: advDec.canonical,
        term_months: termNum,
        vat_basis: vatBasis,
        condition: cond
      },
      contact: redactContact
        ? { name: '[УКАЗАНО В ЛОКАЛЬНОЙ ФОРМЕ]', phone_digits: digits.length }
        : { name: trimmedName, phone: '+' + digits },
      requirements,
      consent: true
    };

    return { valid: true, errors: [], payload };
  }

  function withFinanceCapacityUpper(ranges, upperRaw) {
    const upper = upperRaw.trim();
    if (!upper) return ranges;
    const capacity = { upper };
    if (Object.hasOwn(ranges, 'capacity_kg')) capacity.lower = ranges.capacity_kg;
    return { ...ranges, capacity_kg: capacity };
  }

  function buildStage1Snapshot(stateRef) {
    const segment = document.getElementById('v51-inq-cat')?.value || 'trucks';
    const condition = document.getElementById('v51-inq-cond')?.value || 'unknown';
    const priceUnknown = Boolean(document.getElementById('v51-inq-price-unknown')?.checked);
    const tech = normalizeTechFromForm();
    const payload = {
      schema: 'lh.preliminary.inquiry.draft.v1',
      revision: stateRef.revision,
      segment,
      condition,
      price_known: !priceUnknown,
      price_rub: priceUnknown ? null : 'requires_quote_confirmation',
      finance_opted_in: false,
      tech_ranges: tech.ranges
    };
    return { payload, tech };
  }

  function mount() {
    const host = document.getElementById('v51-preliminary-inquiry');
    if (!host) return;

    const segments = getSegments();
    const stateRef = { revision: 1 };
    let activeInquiry = readSaved();
    if (activeInquiry && typeof activeInquiry.revision === 'number') {
      stateRef.revision = activeInquiry.revision;
    }

    const catSelect = el('select', { id: 'v51-inq-cat' },
      segments.map(s => el('option', { value: s.id, textContent: s.label }))
    );

    const condSelect = el('select', { id: 'v51-inq-cond' }, [
      el('option', { value: 'unknown', textContent: 'Уточняется (unknown)' }),
      el('option', { value: 'new', textContent: 'Новое от дилера / завода (new)' }),
      el('option', { value: 'used', textContent: 'С пробегом / наработкой (used)' }),
      el('option', { value: 'returned', textContent: 'Изъятый / возвратный сток (repossessed)' })
    ]);

    const priceUnknownCb = el('input', {
      id: 'v51-inq-price-unknown',
      type: 'checkbox',
      checked: true
    });

    const stage1Out = el('div', { id: 'v51-inq-stage1-out', 'aria-live': 'polite' });
    const stage2Out = el('div', { id: 'v51-inq-stage2-out', 'aria-live': 'polite' });
    const stage3Out = el('div', { id: 'v51-fin-out', 'aria-live': 'polite' });

    const stage1Btn = el('button', {
      type: 'button',
      id: 'v51-inq-preview-btn',
      className: 'v46-btn v46-btn--primary',
      textContent: 'Получить чек-лист и черновик ТЗ (анонимно)'
    });

    const contactInput = el('input', {
      id: 'v51-inq-contact',
      type: 'text',
      enterkeyhint: 'done',
      maxlength: '120',
      placeholder: 'Необязательно в локальном предпросмотре (контакт не передаётся)'
    });

    const prelimConsent = el('input', {
      id: 'v51-inq-consent-prelim',
      type: 'checkbox'
    });

    const saveBtn = el('button', {
      type: 'button',
      id: 'v51-inq-save-btn',
      className: 'v46-btn',
      textContent: 'Сохранить локальный черновик (симуляция)'
    });

    const withdrawBtn = el('button', {
      type: 'button',
      id: 'v51-inq-withdraw-btn',
      className: 'v46-btn v46-btn--ghost',
      textContent: 'Очистить локальный черновик',
      hidden: !activeInquiry
    });

    const finOptIn = el('input', {
      id: 'v51-fin-optin',
      type: 'checkbox'
    });

    const finAssetType = el('select', { id: 'v51-fin-asset-type' }, [
      el('option', { value: '', textContent: 'Выберите канонический класс (без автоподстановки)' }),
      el('option', { value: 'vehicle', textContent: 'vehicle — легковой автотранспорт' }),
      el('option', { value: 'trucks', textContent: 'trucks — грузовой транспорт' }),
      el('option', { value: 'machinery', textContent: 'machinery — спецтехника / машины' }),
      el('option', { value: 'equipment', textContent: 'equipment — оборудование' }),
      el('option', { value: 'property', textContent: 'property — недвижимость' }),
      el('option', { value: 'other', textContent: 'other — иной класс (требует согласования)' })
    ]);

    function syncCanonicalAssetType() {
      const mapped = SEGMENT_TO_CANONICAL_AUTO[catSelect.value] || '';
      finAssetType.value = mapped;
    }
    syncCanonicalAssetType();
    catSelect.addEventListener('change', syncCanonicalAssetType);

    const finPrice = el('input', { id: 'v51-fin-price', type: 'text', enterkeyhint: 'done', placeholder: '10000000.00' });
    const finAdvance = el('input', { id: 'v51-fin-advance', type: 'text', enterkeyhint: 'done', placeholder: '0.00 или 1500000.00' });
    const finTerm = el('input', { id: 'v51-fin-term', type: 'text', inputmode: 'numeric', enterkeyhint: 'done', maxlength: '6', placeholder: '12–84 (целое)' });
    const finVat = el('select', { id: 'v51-fin-vat' }, [
      el('option', { value: '', textContent: 'Выберите режим НДС (без автоподстановки)' }),
      el('option', { value: 'included', textContent: 'С НДС (included)' }),
      el('option', { value: 'excluded', textContent: 'Без НДС сверху (excluded)' }),
      el('option', { value: 'not_applicable', textContent: 'Не применимо / освобождено (not_applicable)' })
    ]);
    const finCapacityUpper = el('input', { id: 'v51-fin-capacity-upper', type: 'text', inputmode: 'decimal', enterkeyhint: 'done', placeholder: '2500.5' });
    const finName = el('input', { id: 'v51-fin-name', type: 'text', enterkeyhint: 'done', maxlength: '120', placeholder: 'Контактное лицо / компания' });
    const finPhone = el('input', { id: 'v51-fin-phone', type: 'tel', enterkeyhint: 'done', maxlength: '20', placeholder: '+7 900 000-00-00' });

    const finSubmitBtn = el('button', {
      type: 'button',
      id: 'v51-fin-build-btn',
      className: 'v46-btn v46-btn--primary',
      textContent: 'Сформировать черновик compass.intake.v2'
    });

    const finChildren = [
      el('div', { className: 'v47-form-grid v47-form-grid--2' }, [
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-asset-type', textContent: 'Канонический тип имущества (asset.type)' }), finAssetType]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-vat', textContent: 'Режим НДС (vat_basis)' }), finVat]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-price', textContent: 'Цена имущества (₽, десятичная строка)' }), finPrice]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-advance', textContent: 'Аванс (₽, от 0, меньше цены)' }), finAdvance]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-term', textContent: 'Срок договора, целых мес. (12–84)' }), finTerm]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-capacity-upper', textContent: 'Грузоподъёмность, кг — до (необязательно; минимум указан на шаге 1)' }), finCapacityUpper]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-name', textContent: 'Контактное лицо' }), finName]),
        el('div', { className: 'v46-field' }, [el('label', { for: 'v51-fin-phone', textContent: 'Телефон РФ (+7...)' }), finPhone])
      ]),
      el('div', { className: 'v51-btn-row' }, [finSubmitBtn])
    ];

    const syntheticModeActive = isSyntheticTransportAllowed(window.location);
    if (syntheticModeActive) {
      let activeSession = null;
      let pendingRetry = null;
      let lastCaseNumber = null;
      let inFlight = false;

      const qaSessionBtn = el('button', {
        type: 'button',
        id: 'v51-qa-session-btn',
        className: 'v46-btn',
        textContent: 'Загрузить синтетическую сессию (GET)'
      });
      const qaConsentText = el('div', {
        id: 'v51-qa-consent-text',
        className: 'v50-meta-line'
      });
      const qaConsentMeta = el('div', {
        id: 'v51-qa-consent-meta',
        className: 'v50-meta-line'
      });
      const qaConsentCheck = el('input', {
        id: 'v51-qa-consent-check',
        type: 'checkbox',
        disabled: true
      });
      const qaSubmitBtn = el('button', {
        type: 'button',
        id: 'v51-qa-submit-btn',
        className: 'v46-btn v46-btn--primary',
        textContent: 'Отправить синтетическую заявку (POST)',
        disabled: true
      });
      const qaRetryBtn = el('button', {
        type: 'button',
        id: 'v51-qa-retry-btn',
        className: 'v46-btn',
        textContent: 'Повторить отправку тем же телом',
        hidden: true,
        disabled: true
      });
      const qaNewSessionBtn = el('button', {
        type: 'button',
        id: 'v51-qa-new-session-btn',
        className: 'v46-btn v46-btn--ghost',
        textContent: 'Начать новую заявку (POST session)',
        hidden: true,
        disabled: true
      });
      const qaTransportOut = el('div', {
        id: 'v51-qa-transport-out',
        'aria-live': 'polite',
        'data-qa-transport-state': 'idle'
      });

      function syncQaButtons() {
        const hasSession = Boolean(activeSession);
        const hasAmbiguous = Boolean(pendingRetry);
        const hasConfirmedCase = Boolean(lastCaseNumber);
        const retryExhausted = hasAmbiguous && pendingRetry.retriesUsed >= MAX_AMBIGUOUS_RETRIES;
        qaConsentCheck.disabled = !hasSession || hasAmbiguous || inFlight;
        if (!hasSession) qaConsentCheck.checked = false;
        qaSubmitBtn.disabled = !hasSession || !qaConsentCheck.checked || hasAmbiguous || inFlight;
        qaRetryBtn.hidden = !hasAmbiguous || retryExhausted;
        qaRetryBtn.disabled = !hasAmbiguous || retryExhausted || inFlight;
        qaNewSessionBtn.hidden = !hasSession || !hasConfirmedCase || hasAmbiguous;
        qaNewSessionBtn.disabled = !hasSession || !hasConfirmedCase || hasAmbiguous || inFlight;
        qaSessionBtn.disabled = hasAmbiguous || inFlight;
      }

      function setQaStatus(state, httpCode, msg) {
        qaTransportOut.setAttribute('data-qa-transport-state', state);
        if (httpCode !== null && httpCode !== undefined) {
          qaTransportOut.setAttribute('data-qa-http', String(httpCode));
        } else {
          qaTransportOut.removeAttribute('data-qa-http');
        }
        qaTransportOut.replaceChildren(
          el('strong', { textContent: msg })
        );
      }

      function applyValidSession(session, statusText) {
        activeSession = session;
        pendingRetry = null;
        lastCaseNumber = null;
        qaConsentText.textContent = session.consent.text;
        qaConsentMeta.textContent = `Версия согласия: ${session.consent.version} · SHA-256: ${session.consent.sha256.slice(0, 12)}…`;
        qaConsentCheck.checked = false;
        setQaStatus('session_ready', 200, statusText);
        syncQaButtons();
      }

      function failClosedSession(state, httpCode, msg, clearConsentText = true) {
        activeSession = null;
        pendingRetry = null;
        lastCaseNumber = null;
        if (clearConsentText) {
          qaConsentText.textContent = '';
          qaConsentMeta.textContent = '';
        }
        qaConsentCheck.checked = false;
        setQaStatus(state, httpCode, msg);
        syncQaButtons();
      }

      async function requestSession(method) {
        if (inFlight || pendingRetry) return;
        if (method === 'POST' && (!activeSession || !lastCaseNumber)) return;
        inFlight = true;
        syncQaButtons();
        try {
          const fetchOpts = {
            method,
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { Accept: 'application/json' }
          };
          if (method === 'POST') {
            fetchOpts.headers['X-CSRFToken'] = activeSession.csrf_token;
          }
          const resp = await fetch('/api/v1/intake/session/?schema=compass.intake.v2', fetchOpts);
          let bodyJson = null;
          try {
            bodyJson = await resp.json();
          } catch {
            bodyJson = null;
          }
          const check = validateSessionResponse(resp.status, bodyJson);
          if (!check.valid) {
            failClosedSession('session_rejected', resp.status, `Сессия отклонена (HTTP ${resp.status}: ${check.reason}).`);
            return;
          }
          applyValidSession(
            check.session,
            method === 'POST'
              ? 'Новая синтетическая сессия получена. Изучите текст согласия и отметьте чекбокс вручную.'
              : 'Синтетическая сессия загружена. Прочитайте текст согласия и отметьте чекбокс вручную.'
          );
        } catch (err) {
          failClosedSession('session_network_error', null, `Сетевой сбой получения сессии: ${String(err && err.message ? err.message : err)}.`);
        } finally {
          inFlight = false;
          syncQaButtons();
        }
      }

      function preservePendingRetry(wireBody, sessionSnapshot, isRetry) {
        const priorRetries = pendingRetry ? pendingRetry.retriesUsed : 0;
        const nextRetries = isRetry ? priorRetries + 1 : priorRetries;
        pendingRetry = {
          body: wireBody,
          request_key: sessionSnapshot.request_key,
          csrf_token: sessionSnapshot.csrf_token,
          retriesUsed: nextRetries
        };
        return nextRetries;
      }

      async function executeIntakePost(wireBody, sessionSnapshot, isRetry) {
        inFlight = true;
        syncQaButtons();
        try {
          const resp = await fetch('/api/v1/intake/', {
            method: 'POST',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              'X-CSRFToken': sessionSnapshot.csrf_token
            },
            body: wireBody
          });
          let bodyJson = null;
          const rawText = await resp.text();
          if (rawText) {
            try {
              bodyJson = JSON.parse(rawText);
            } catch {
              bodyJson = null;
            }
          }

          if (resp.status === 201 || resp.status === 200) {
            const replyCheck = validateIntakeReply(resp.status, bodyJson, lastCaseNumber);
            if (!replyCheck.valid) {
              const nextRetries = preservePendingRetry(wireBody, sessionSnapshot, isRetry);
              setQaStatus(
                nextRetries >= MAX_AMBIGUOUS_RETRIES ? 'retry_exhausted' : 'invalid_reply',
                resp.status,
                `Некорректный ответ сервера (HTTP ${resp.status}: ${replyCheck.reason}). Исходное тело и request_key сохранены в памяти; новый ключ и обычная отправка заблокированы до сверки.`
              );
              return;
            }
            pendingRetry = null;
            lastCaseNumber = replyCheck.case_number;
            if (resp.status === 201) {
              setQaStatus('created_201', 201, `Синтетическая заявка создана (HTTP 201): № ${replyCheck.case_number}`);
            } else {
              setQaStatus('replay_200', 200, `Точный повтор подтверждён (HTTP 200): № ${replyCheck.case_number}`);
            }
            return;
          }

          const errDetail = formatErrorDetails(bodyJson);

          if (isRetry || pendingRetry) {
            const nextRetries = preservePendingRetry(wireBody, sessionSnapshot, isRetry);
            setQaStatus(
              nextRetries >= MAX_AMBIGUOUS_RETRIES ? 'retry_exhausted' : `ambiguous_denial_${resp.status}`,
              resp.status,
              nextRetries >= MAX_AMBIGUOUS_RETRIES
                ? `Повторные попытки исчерпаны при отказе повтора (HTTP ${resp.status}: ${errDetail}). Отказ повтора не доказывает отсутствие сохранения исходной заявки; исходное тело, request_key и CSRF сохранены в памяти, GET/POST сессии и обычная отправка заблокированы до ручной сверки.`
                : `Отказ повтора (HTTP ${resp.status}: ${errDetail}) не доказывает отсутствие сохранения исходной заявки. Исходное тело, request_key и CSRF сохранены в памяти; GET/POST сессии и обычная отправка заблокированы до сверки.`
            );
            return;
          }

          pendingRetry = null;

          if (resp.status === 403) {
            failClosedSession('error_403', 403, `Ошибка CSRF / доступа (HTTP 403: ${errDetail}). Загрузите новую сессию.`, true);
            return;
          }
          if (resp.status === 409) {
            const rawCode = String(bodyJson?.code || bodyJson?.error || bodyJson?.reason || '');
            if (rawCode === 'consent_changed' || rawCode === 'session_stale') {
              failClosedSession('error_409_stale', 409, `Требуется обновление сессии и согласия (HTTP 409: ${rawCode}).`, true);
              return;
            }
            setQaStatus('conflict_409', 409, `Конфликт ревизии/ключа для изменённого тела (HTTP 409: ${errDetail}). Ввод сохранён в памяти; для новой заявки нажмите «Начать новую заявку».`);
            return;
          }
          if ([400, 413, 415, 429, 503].includes(resp.status)) {
            setQaStatus(`error_${resp.status}`, resp.status, `Отправка отклонена (HTTP ${resp.status}: ${errDetail}).`);
            return;
          }
          setQaStatus(`error_${resp.status}`, resp.status, `Неожиданный статус отправки (HTTP ${resp.status}: ${errDetail}).`);
        } catch (err) {
          const nextRetries = preservePendingRetry(wireBody, sessionSnapshot, isRetry);
          if (nextRetries >= MAX_AMBIGUOUS_RETRIES) {
            setQaStatus('retry_exhausted', null, 'Повторные попытки исчерпаны при неоднозначном сетевом ответе; исходное тело и request_key сохранены в памяти, новый ключ не запрашивается.');
          } else {
            setQaStatus(
              'ambiguous_network_error',
              null,
              `Неоднозначный сетевой сбой (${String(err && err.message ? err.message : err)}). Тело и request_key сохранены в памяти для точного повтора.`
            );
          }
        } finally {
          inFlight = false;
          syncQaButtons();
        }
      }

      qaSessionBtn.addEventListener('click', event => {
        if (!event.isTrusted) {
          setQaStatus('untrusted_blocked', null, 'Требуется реальное действие пользователя.');
          return;
        }
        if (pendingRetry || inFlight) return;
        requestSession('GET');
      });

      qaConsentCheck.addEventListener('change', syncQaButtons);

      qaSubmitBtn.addEventListener('click', event => {
        if (!event.isTrusted) {
          setQaStatus('untrusted_blocked', null, 'Отправка требует реального действия пользователя в браузере.');
          return;
        }
        if (!activeSession || !qaConsentCheck.checked || pendingRetry || inFlight) return;
        blurFocusedInsideHost();

        const { payload: stage1Payload, tech } = buildStage1Snapshot(stateRef);
        if (!tech.valid) {
          renderStage1();
          setQaStatus('validation_error', null, 'Исправьте некорректные технические параметры на шаге 1.');
          return;
        }

        const checked = buildCanonicalIntakeV2Preview({
          asset_type: finAssetType.value,
          price: finPrice.value.trim(),
          advance: finAdvance.value.trim(),
          term_months: finTerm.value.trim(),
          vat_basis: finVat.value,
          condition: stage1Payload.condition,
          name: finName.value,
          phone: finPhone.value,
          tech_ranges: withFinanceCapacityUpper(tech.ranges, finCapacityUpper.value)
        }, false);

        if (!checked.valid || checked.payload.request_key !== null || checked.payload.consent !== true) {
          setQaStatus('validation_error', null, `Неполные или некорректные поля формы: ${checked.errors.join(', ')}.`);
          return;
        }

        const wireObj = { ...checked.payload, request_key: activeSession.request_key };
        const wireBody = JSON.stringify(wireObj);
        if (utf8Bytes(wireBody).length > MAX_WIRE_BYTES) {
          setQaStatus('payload_too_large', null, 'Размер JSON превышает лимит 16 KiB (16384 байта).');
          return;
        }
        executeIntakePost(wireBody, activeSession, false);
      });

      qaRetryBtn.addEventListener('click', event => {
        if (!event.isTrusted) {
          setQaStatus('untrusted_blocked', null, 'Повтор требует реального действия пользователя.');
          return;
        }
        if (!pendingRetry || inFlight || pendingRetry.retriesUsed >= MAX_AMBIGUOUS_RETRIES) return;
        executeIntakePost(pendingRetry.body, {
          request_key: pendingRetry.request_key,
          csrf_token: pendingRetry.csrf_token
        }, true);
      });

      qaNewSessionBtn.addEventListener('click', event => {
        if (!event.isTrusted) {
          setQaStatus('untrusted_blocked', null, 'Начало новой заявки требует реального действия пользователя.');
          return;
        }
        if (!activeSession || !lastCaseNumber || pendingRetry || inFlight) return;
        requestSession('POST');
      });

      finChildren.push(
        el('div', { id: 'v51-qa-transport', className: 'v47-result-box', 'data-qa-origin': window.location.origin }, [
          el('strong', { textContent: `Синтетический QA-контур транспорта (opt-in same-origin ${window.location.origin} · только тестовые данные)` }),
          el('p', { className: 'v50-meta-line', textContent: 'Режим активен только по явному параметру qa_intake_transport=synthetic_loopback на 127.0.0.1. Контакты, ключи и CSRF не записываются в хранилище браузера или телеметрию.' }),
          el('div', { className: 'v51-btn-row' }, [qaSessionBtn, qaNewSessionBtn]),
          qaConsentMeta,
          qaConsentText,
          el('label', { className: 'v51-check-row', for: 'v51-qa-consent-check' }, [
            qaConsentCheck,
            el('span', { textContent: 'Подтверждаю приведённый выше текст согласия сервера для отправки синтетической заявки' })
          ]),
          el('div', { className: 'v51-btn-row' }, [qaSubmitBtn, qaRetryBtn]),
          qaTransportOut
        ])
      );
    }

    const finFields = el('div', { id: 'v51-fin-fields', hidden: true }, finChildren);

    function blurFocusedInsideHost() {
      const a = document.activeElement;
      if (a && host.contains(a) && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) {
        a.blur();
      }
    }

    function renderStage1() {
      blurFocusedInsideHost();
      const { payload, tech } = buildStage1Snapshot(stateRef);
      if (!tech.valid) {
        stage1Out.replaceChildren(
          el('div', { className: 'v47-risk-banner v47-risk-banner--danger' }, [
            el('strong', { textContent: `Некорректные значения tech_ranges: ${tech.rejected.map(r => r.key).join(', ')}. Используйте только целые числа или точные десятичные строки (точность до 6 знаков, без пробелов/запятых).` })
          ])
        );
        return;
      }
      const docs = SEGMENT_DOCS[payload.segment] || 'КП с указанием ставки НДС, ЭПТС/ЭПСМ/паспорт, гарантийный регламент';
      stage1Out.replaceChildren(
        el('div', { className: 'v47-result-box', 'data-v51-stage': 'anonymous_preview' }, [
          el('strong', { textContent: 'Этап 1 готов (анонимно · Lead в CRM не создаётся)' }),
          el('p', { className: 'v50-meta-line', textContent: `Обязательные документы сегмента: ${docs}.` }),
          el('p', { className: 'v50-meta-line', textContent: `Неизвестная цена сохранена честно (price_known=${payload.price_known}); параметры финансирования не навязаны.` }),
          el('pre', { className: 'v51-json-pre', textContent: JSON.stringify(payload, null, 2) })
        ])
      );
      telemetry.track('preliminary_preview', 'find', { segment: payload.segment, price_known: payload.price_known });
    }

    function commitStage2(forceBump) {
      blurFocusedInsideHost();
      if (!prelimConsent.checked) {
        stage2Out.replaceChildren(
          el('div', { className: 'v47-risk-banner v47-risk-banner--warn', 'data-inq-http': '400' }, [
            el('strong', { textContent: 'Для сохранения локального черновика отметьте отдельное согласие без заявки на финансирование.' })
          ])
        );
        return;
      }
      const { payload, tech } = buildStage1Snapshot(stateRef);
      if (!tech.valid) {
        renderStage1();
        return;
      }
      const hasContact = contactInput.value.trim().length > 0;
      const specForDigest = JSON.stringify({
        segment: payload.segment,
        condition: payload.condition,
        price_known: payload.price_known,
        tech_ranges: payload.tech_ranges,
        has_contact: hasContact
      });
      const digest = stableHash(specForDigest);

      if (activeInquiry && !forceBump && activeInquiry.status !== 'withdrawn') {
        if (activeInquiry.digest === digest) {
          stage2Out.replaceChildren(
            el('div', { className: 'v46-receipt-box', 'data-inq-http': '200' }, [
              el('span', { className: 'v51-http-badge', textContent: 'Локальная имитация: повтор без изменений (sim 200 · не сервер)' }),
              el('p', { textContent: `Черновик ${activeInquiry.request_key} · ревизия ${activeInquiry.revision} (локальная симуляция в sessionStorage, не серверная запись и не авторизация).` })
            ])
          );
          telemetry.track('preliminary_replay_200', 'find', { segment: payload.segment });
          return;
        }
        const conflictBox = el('div', { className: 'v47-risk-banner v47-risk-banner--danger', 'data-inq-http': '409' }, [
          el('span', { className: 'v51-http-badge v51-http-badge--409', textContent: 'Локальная имитация: конфликт ревизии (sim 409 · не сервер)' }),
          el('p', { textContent: `Параметры ТЗ изменились при открытом черновике ${activeInquiry.request_key} (ревизия ${activeInquiry.revision}). Подтвердите новую ревизию явно.` }),
          el('button', {
            type: 'button',
            id: 'v51-inq-bump-rev',
            className: 'v46-btn',
            textContent: `Подтвердить ревизию ${activeInquiry.revision + 1}`
          })
        ]);
        stage2Out.replaceChildren(conflictBox);
        conflictBox.querySelector('#v51-inq-bump-rev')?.addEventListener('click', () => {
          stateRef.revision = activeInquiry.revision + 1;
          commitStage2(true);
        });
        telemetry.track('preliminary_conflict_409', 'find', { segment: payload.segment });
        return;
      }

      const key = activeInquiry?.request_key || ('SIM-DRAFT-' + digest.slice(0, 6));
      activeInquiry = {
        request_key: key,
        revision: stateRef.revision,
        digest,
        status: 'preliminary_saved',
        lead_created: false,
        segment: payload.segment
      };
      writeSaved(activeInquiry);
      withdrawBtn.hidden = false;
      stage2Out.replaceChildren(
        el('div', { className: 'v46-receipt-box', 'data-inq-http': '201' }, [
          el('span', { className: 'v51-http-badge', textContent: 'Локальная имитация: черновик сохранён (sim 201 · не сервер)' }),
          el('p', { textContent: `Локальный черновик ${activeInquiry.request_key} (ревизия ${activeInquiry.revision}) сохранён только в sessionStorage; контакт в БД не передаётся и статус заявки на сервере не создаётся.` })
        ])
      );
      telemetry.track('preliminary_saved_201', 'find', { segment: payload.segment, revision: activeInquiry.revision });
    }

    withdrawBtn.addEventListener('click', () => {
      const prevKey = activeInquiry?.request_key || 'SIM-DRAFT';
      activeInquiry = null;
      stateRef.revision = 1;
      writeSaved(null);
      withdrawBtn.hidden = true;
      stage2Out.replaceChildren(
        el('div', { className: 'v46-offline-box', 'data-inq-http': 'withdrawn' }, [
          el('strong', { textContent: `Локальный черновик ${prevKey} очищен` }),
          el('p', { textContent: 'Локальная запись в sessionStorage удалена; параметры финансирования в CRM не передавались.' })
        ])
      );
      telemetry.track('preliminary_withdrawn', 'find', { source: 'v51_prelim' });
    });

    stage1Btn.addEventListener('click', renderStage1);
    saveBtn.addEventListener('click', () => commitStage2(false));

    finOptIn.addEventListener('change', () => {
      finFields.hidden = !finOptIn.checked;
      if (!finOptIn.checked) stage3Out.replaceChildren();
    });

    finFields.querySelector('#v51-fin-build-btn')?.addEventListener('click', () => {
      blurFocusedInsideHost();
      const { payload: stage1Payload, tech } = buildStage1Snapshot(stateRef);
      if (!tech.valid) {
        renderStage1();
        return;
      }

      const checked = buildCanonicalIntakeV2Preview({
        asset_type: finAssetType.value,
        price: finPrice.value.trim(),
        advance: finAdvance.value.trim(),
        term_months: finTerm.value.trim(),
        vat_basis: finVat.value,
        condition: stage1Payload.condition,
        name: finName.value,
        phone: finPhone.value,
        tech_ranges: withFinanceCapacityUpper(tech.ranges, finCapacityUpper.value)
      }, true);

      if (!checked.valid) {
        stage3Out.replaceChildren(
          el('div', { className: 'v47-risk-banner v47-risk-banner--danger', 'data-v51-v2-valid': '0' }, [
            el('strong', { textContent: `Строгий контракт compass.intake.v2 отклонил неполные или некорректные поля (${checked.errors.join(', ')}). Класс актива, НДС и срок не подставляются автоматически.` })
          ])
        );
        return;
      }

      const previewEnvelope = {
        preview_only: true,
        pilot_endpoints_disabled: true,
        site_segment: stage1Payload.segment,
        server_request_key_required: 'GET /api/v1/intake/session/?schema=compass.intake.v2',
        transport_note: 'POST /api/v1/intake/ (JSON + X-CSRFToken; боевой эндпоинт в локальном предпросмотре отключён)',
        payload: checked.payload
      };

      stage3Out.replaceChildren(
        el('div', { className: 'v47-result-box', 'data-v51-v2-valid': '1' }, [
          el('span', { className: 'v51-http-badge', textContent: 'Канонический черновик compass.intake.v2 готов (без отправки)' }),
          el('p', { className: 'v50-meta-line', textContent: 'Внутренний payload согласован с compass.intake.v2: явные lower/upper границы technical, точные строки цены/аванса, целое term_months и без вымышленного UUID.' }),
          el('pre', { className: 'v51-json-pre', textContent: JSON.stringify(previewEnvelope, null, 2) })
        ])
      );
      telemetry.track('finance_v2_draft_validated', 'finance', {
        segment: stage1Payload.segment,
        canonical_type: checked.payload.asset.type,
        term_months: checked.payload.asset.term_months
      });
    });

    host.replaceChildren(
      el('div', { className: 'v51-section-head' }, [
        el('div', {}, [
          el('h2', { textContent: 'Поэтапный подбор (Hook): без принудительного расчёта и без выдуманной цены' }),
          el('p', {
            className: 'v50-meta-line',
            textContent: 'Согласовано с архитектурой Hook -> compass.intake.v2: сначала анонимный чек-лист и направленные технические границы, затем необязательный локальный черновик (без контакта/CRM) и только по явному выбору — переход к финансовой заявке.'
          })
        ]),
        el('span', { className: 'v46-pill', textContent: 'Hook-переход V55' })
      ]),
      el('div', { className: 'v51-inq-stack' }, [
        el('article', { className: 'v51-stage-card' }, [
          el('h3', { textContent: 'Этап 1. Анонимный подбор и технические требования (8 ключей RADAR)' }),
          el('div', { className: 'v47-form-grid v47-form-grid--2' }, [
            el('div', { className: 'v46-field' }, [el('label', { for: 'v51-inq-cat', textContent: 'Сегмент имущества (17)' }), catSelect]),
            el('div', { className: 'v46-field' }, [el('label', { for: 'v51-inq-cond', textContent: 'Состояние' }), condSelect])
          ]),
          el('label', { className: 'v51-check-row', for: 'v51-inq-price-unknown' }, [
            priceUnknownCb,
            el('span', { textContent: 'Цена пока неизвестна (не подставлять фиктивные суммы)' })
          ]),
          el('div', { className: 'v51-tech-grid' }, [
            el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-power', textContent: 'Мощность от, кВт (power_kw · lower)' }), el('input', { id: 'v51-tech-power', type: 'text', enterkeyhint: 'done', placeholder: '180' })]),
            el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-mass', textContent: 'Масса до, кг (mass_kg · upper)' }), el('input', { id: 'v51-tech-mass', type: 'text', enterkeyhint: 'done', placeholder: '14500' })]),
            el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-capacity', textContent: 'Нагрузка от, кг (capacity_kg · lower)' }), el('input', { id: 'v51-tech-capacity', type: 'text', enterkeyhint: 'done', placeholder: '3000' })]),
            el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-volume', textContent: 'Объём от, м³ (volume_m3 · lower)' }), el('input', { id: 'v51-tech-volume', type: 'text', enterkeyhint: 'done', placeholder: '1.25' })])
          ]),
          el('details', { id: 'v51-tech-more', className: 'v51-details-box' }, [
            el('summary', { textContent: 'Дополнительные ключи requirements.technical (lower / upper границы)' }),
            el('div', { className: 'v51-tech-grid' }, [
              el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-reach', textContent: 'Вылет / высота от, м (reach_m · lower)' }), el('input', { id: 'v51-tech-reach', type: 'text', enterkeyhint: 'done', placeholder: '12.0' })]),
              el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-width', textContent: 'Ширина от, м (working_width_m · lower)' }), el('input', { id: 'v51-tech-width', type: 'text', enterkeyhint: 'done', placeholder: '4.5' })]),
              el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-hours', textContent: 'Наработка до, м/ч (run_hours · upper)' }), el('input', { id: 'v51-tech-hours', type: 'text', enterkeyhint: 'done', placeholder: '2400' })]),
              el('div', { className: 'v46-field' }, [el('label', { for: 'v51-tech-mileage', textContent: 'Пробег до, км (mileage_km · upper)' }), el('input', { id: 'v51-tech-mileage', type: 'text', enterkeyhint: 'done', placeholder: '45000' })])
            ])
          ]),
          el('div', { className: 'v51-btn-row' }, [stage1Btn]),
          stage1Out
        ]),
        el('article', { className: 'v51-stage-card' }, [
          el('h3', { textContent: 'Этап 2. Локальный черновик подбора (симуляция в браузере, без CRM)' }),
          el('div', { className: 'v46-field' }, [el('label', { for: 'v51-inq-contact', textContent: 'Контакт (необязательно в предпросмотре, не сохраняется на сервере)' }), contactInput]),
          el('label', { className: 'v51-check-row', for: 'v51-inq-consent-prelim' }, [
            prelimConsent,
            el('span', { textContent: 'Согласие на локальное сохранение черновика ТЗ в браузере (без заявки на финансирование и передачи в ЛК)' })
          ]),
          el('div', { className: 'v51-btn-row' }, [saveBtn, withdrawBtn]),
          stage2Out
        ]),
        el('article', { className: 'v51-stage-card' }, [
          el('h3', { textContent: 'Этап 3. Добровольный переход к заявке на финансирование (compass.intake.v2)' }),
          el('label', { className: 'v51-check-row', for: 'v51-fin-optin' }, [
            finOptIn,
            el('span', { textContent: 'Перейти к строгому расчёту финансирования (требуются явные класс актива, НДС, целое срок 12–84 мес., цена, аванс и контакт)' })
          ]),
          finFields,
          stage3Out
        ])
      ])
    );

    host.querySelectorAll('input:not([type="checkbox"]):not([type="radio"])').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          inp.blur();
        }
      });
    });
  }

  window.LHV51PreliminaryInquiry = {
    CANONICAL_ASSET_TYPES,
    CANONICAL_VAT_BASIS,
    CANONICAL_CONDITIONS,
    TECH_KEY_BOUND,
    SEGMENT_TO_CANONICAL_AUTO,
    parseExactDecimal,
    parseStrictTermMonths,
    normalizeTechnicalIntervals,
    buildCanonicalIntakeV2Preview,
    sha256Hex,
    isSyntheticTransportAllowed,
    validateSessionResponse,
    validateIntakeReply
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
