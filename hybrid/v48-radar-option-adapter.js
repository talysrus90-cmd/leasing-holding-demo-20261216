/* RADAR Client Option Registry & Snapshot Adapter (radar.options.export.client.v1)
   Implements Crockford Base32 10-bit typo detection matching radar/option_registry_v1.py
   and strict fail-closed client allowlist validation (including nested offer.price). */
(() => {
  'use strict';

  const container = typeof document !== 'undefined' ? document.getElementById('de-opt-root') : null;

  const CHECK_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const REF_RE = /^R([0-9]{6,12})-O([0-9]{1,9})(?:\.([0-9]{1,6}))?-([0-9A-Z]{2})$/;
  const REQUEST_REF_RE = /^[0-9]{6,12}$/;
  const SHA64_RE = /^[0-9a-f]{64}$/;
  const AMOUNT_RE = /^(?:0|[1-9][0-9]{0,12})(?:\.[0-9]{1,2})?$/;
  const VATS = new Set(['included', 'excluded', 'not_applicable', 'unknown']);
  const CURRENCIES = new Set(['RUB', 'USD', 'EUR']);
  const VAT_LABELS = {
    included: 'НДС включён',
    excluded: 'без НДС',
    not_applicable: 'НДС не применяется',
    unknown: 'НДС не уточнён'
  };

  const REQUIRED_SNAPSHOT_KEYS = ['schema', 'request_ref', 'export_no', 'as_of', 'report_sha256', 'options'];
  const ALLOWED_SNAPSHOT_KEYS = new Set(REQUIRED_SNAPSHOT_KEYS);
  const REQUIRED_ITEM_KEYS = ['option_ref', 'option_no', 'revision', 'status', 'offer'];
  const ALLOWED_ITEM_KEYS = new Set(REQUIRED_ITEM_KEYS);
  const REQUIRED_OFFER_KEYS = ['title', 'region', 'condition', 'availability', 'price', 'price_date', 'observed_on', 'caveats'];
  const ALLOWED_OFFER_KEYS = new Set(REQUIRED_OFFER_KEYS);
  const REQUIRED_PRICE_KEYS = ['amount', 'currency', 'vat'];
  const ALLOWED_PRICE_KEYS = new Set(REQUIRED_PRICE_KEYS);
  const FORBIDDEN_OPTION_KEYS = new Set([
    'supplier', 'supplier_name', 'source_url', 'url', 'candidate_id',
    'evidence_sha256', 'source_id', 'also_seen_in', 'identity_key', 'manual_review_reasons',
    'seller', 'seller_id', 'seller_inn', 'contact', 'phone', 'email'
  ]);

  /* Standard SHA-256 for synchronous Crockford Base32 check-char calculation over ASCII base */
  const SHA_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function sha256AsciiFirst2Bytes(str) {
    const bytes = [];
    for (let i = 0; i < str.length; i++) bytes.push(str.charCodeAt(i) & 0xff);
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
    bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

    const h = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let offset = 0; offset < bytes.length; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = ((bytes[offset + i * 4] << 24) |
                (bytes[offset + i * 4 + 1] << 16) |
                (bytes[offset + i * 4 + 2] << 8) |
                bytes[offset + i * 4 + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (hh + S1 + ch + SHA_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        hh = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h[0] = (h[0] + a) >>> 0;
      h[1] = (h[1] + b) >>> 0;
      h[2] = (h[2] + c) >>> 0;
      h[3] = (h[3] + d) >>> 0;
      h[4] = (h[4] + e) >>> 0;
      h[5] = (h[5] + f) >>> 0;
      h[6] = (h[6] + g) >>> 0;
      h[7] = (h[7] + hh) >>> 0;
    }
    return (h[0] >>> 16) & 0xffff;
  }

  function checkChars(base) {
    const v = sha256AsciiFirst2Bytes(base) & 1023;
    return CHECK_ALPHABET[v >> 5] + CHECK_ALPHABET[v & 31];
  }

  function parseOptionRef(text) {
    if (typeof text !== 'string' || text.length > 64) return { ok: false, code: 'ref_invalid' };
    const clean = text.replace(/\s+/g, '').toUpperCase();
    const m = REF_RE.exec(clean);
    if (!m) return { ok: false, code: 'ref_invalid' };
    const requestRef = m[1];
    const optionNo = parseInt(m[2], 10);
    const revStr = m[3];
    const revision = revStr !== undefined ? parseInt(revStr, 10) : null;
    if (optionNo < 1 || (revision !== null && revision < 1)) return { ok: false, code: 'ref_invalid' };
    const base = `R${requestRef}-O${optionNo}` + (revision === null ? '' : `.${revision}`);
    if (m[4] !== checkChars(base)) return { ok: false, code: 'ref_checksum' };
    return { ok: true, normalized: `${base}-${m[4]}`, requestRef, optionNo, revision };
  }

  function isPlainObject(x) {
    return x !== null && typeof x === 'object' && !Array.isArray(x);
  }

  function isCleanString(x, maxLen = 240) {
    if (typeof x !== 'string') return false;
    const trimmed = x.trim();
    if (!trimmed || trimmed !== x || trimmed.length > maxLen) return false;
    if (/[\u0000-\u001f\u007f]/.test(trimmed)) return false;
    return !Array.from(trimmed).some(c => {
      const cp = c.codePointAt(0);
      return (cp >= 0xd800 && cp <= 0xdfff) || (cp >= 0x200b && cp <= 0x200f) || (cp >= 0x202a && cp <= 0x202e) || (cp >= 0x2066 && cp <= 0x2069);
    });
  }

  function isValidIsoDate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function checkExactKeys(obj, requiredList, allowedSet, contextLabel) {
    for (const k of Object.keys(obj)) {
      if (FORBIDDEN_OPTION_KEYS.has(k)) {
        return { ok: false, state: 'leaky', message: `${contextLabel} содержит запрещённое внутреннее поле (${k}) и отклонена политикой закрытого allowlist.` };
      }
      if (!allowedSet.has(k)) {
        return { ok: false, state: 'invalid', message: `${contextLabel} содержит неразрешённое поле (${k}) и отклонена политикой allowlist.` };
      }
    }
    for (const reqKey of requiredList) {
      if (!Object.hasOwn(obj, reqKey)) {
        return { ok: false, state: 'invalid', message: `${contextLabel} не содержит обязательное поле (${reqKey}).` };
      }
    }
    return null;
  }

  function formatExactAmount(amountStr) {
    const [intPart, fracPart] = String(amountStr).split('.');
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return fracPart && fracPart !== '00' ? `${grouped},${fracPart}` : grouped;
  }

  function validateSnapshotPayload(data) {
    if (!isPlainObject(data)) {
      return { ok: false, state: 'invalid', message: 'Ответ реестра вариантов не является объектом JSON.' };
    }
    if (data.schema !== 'radar.options.export.client.v1') {
      return { ok: false, state: 'invalid', message: 'Неподдерживаемая схема выгрузки (ожидается radar.options.export.client.v1).' };
    }
    const snapErr = checkExactKeys(data, REQUIRED_SNAPSHOT_KEYS, ALLOWED_SNAPSHOT_KEYS, 'Выгрузка');
    if (snapErr) return snapErr;

    if (typeof data.request_ref !== 'string' || !REQUEST_REF_RE.test(data.request_ref)) {
      return { ok: false, state: 'invalid', message: 'Некорректный идентификатор заявки request_ref.' };
    }
    if (!Number.isSafeInteger(data.export_no) || data.export_no < 1) {
      return { ok: false, state: 'invalid', message: 'Некорректный номер выгрузки export_no.' };
    }
    if (!isValidIsoDate(data.as_of)) {
      return { ok: false, state: 'invalid', message: 'Некорректная календарная дата выгрузки as_of.' };
    }
    if (typeof data.report_sha256 !== 'string' || !SHA64_RE.test(data.report_sha256)) {
      return { ok: false, state: 'invalid', message: 'Некорректная контрольная сумма report_sha256.' };
    }
    if (!Array.isArray(data.options) || data.options.length > 200) {
      return { ok: false, state: 'invalid', message: 'Поле options не является допустимым списком.' };
    }

    for (const item of data.options) {
      if (!isPlainObject(item)) {
        return { ok: false, state: 'invalid', message: 'Некорректная запись варианта в выгрузке.' };
      }
      const itemErr = checkExactKeys(item, REQUIRED_ITEM_KEYS, ALLOWED_ITEM_KEYS, 'Запись варианта');
      if (itemErr) return itemErr;

      if (!Number.isSafeInteger(item.option_no) || item.option_no < 1 || item.option_no > 999999999) {
        return { ok: false, state: 'invalid', message: 'Некорректный номер варианта option_no.' };
      }
      if (!Number.isSafeInteger(item.revision) || item.revision < 1 || item.revision > 10000) {
        return { ok: false, state: 'invalid', message: 'Некорректная ревизия варианта.' };
      }
      const parsedRef = parseOptionRef(item.option_ref);
      if (!parsedRef.ok ||
          parsedRef.requestRef !== data.request_ref ||
          parsedRef.optionNo !== item.option_no ||
          parsedRef.revision !== item.revision) {
        return { ok: false, state: 'invalid', message: 'Код option_ref не соответствует заявке, номеру или ревизии варианта.' };
      }
      if (!isCleanString(item.status, 120)) {
        return { ok: false, state: 'invalid', message: 'Некорректный статус варианта.' };
      }

      const off = item.offer;
      if (!isPlainObject(off)) {
        return { ok: false, state: 'invalid', message: 'Отсутствует клиентское описание offer.' };
      }
      const offerErr = checkExactKeys(off, REQUIRED_OFFER_KEYS, ALLOWED_OFFER_KEYS, 'Позиция offer');
      if (offerErr) return offerErr;

      if (!isCleanString(off.title, 240) || !isCleanString(off.region, 200) ||
          !isCleanString(off.condition, 120) || !isCleanString(off.availability, 160)) {
        return { ok: false, state: 'invalid', message: 'Позиция содержит некорректные текстовые реквизиты.' };
      }
      if (!isValidIsoDate(off.observed_on) || off.observed_on > data.as_of) {
        return { ok: false, state: 'invalid', message: 'Некорректная дата наблюдения observed_on.' };
      }
      if (off.price_date !== null) {
        if (!isValidIsoDate(off.price_date) || off.price_date > off.observed_on) {
          return { ok: false, state: 'invalid', message: 'Некорректная дата цены price_date.' };
        }
      }
      if (!Array.isArray(off.caveats) || off.caveats.length > 50 || off.caveats.some(c => !isCleanString(c, 240))) {
        return { ok: false, state: 'invalid', message: 'Некорректный список оговорок caveats.' };
      }

      if (off.price !== null) {
        if (!isPlainObject(off.price)) {
          return { ok: false, state: 'invalid', message: 'Некорректная структура offer.price.' };
        }
        const priceErr = checkExactKeys(off.price, REQUIRED_PRICE_KEYS, ALLOWED_PRICE_KEYS, 'Структура offer.price');
        if (priceErr) return priceErr;

        if (!VATS.has(off.price.vat)) {
          return { ok: false, state: 'invalid', message: 'Недопустимый режим НДС в offer.price.vat.' };
        }
        if (off.price.amount === null) {
          if (off.price.currency !== null) {
            return { ok: false, state: 'invalid', message: 'При неизвестной цене currency в offer.price должен быть null.' };
          }
        } else {
          if (typeof off.price.amount !== 'string' || !AMOUNT_RE.test(off.price.amount)) {
            return { ok: false, state: 'invalid', message: 'Цена offer.price.amount должна быть строкой в каноническом десятичном формате.' };
          }
          if (!CURRENCIES.has(off.price.currency)) {
            return { ok: false, state: 'invalid', message: 'Неподдерживаемая валюта в offer.price.currency.' };
          }
        }
      }
    }
    return { ok: true };
  }

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child !== null && child !== undefined) node.append(child);
    }
    return node;
  }

  function resolveSameOriginEndpoint(raw, fallback) {
    if (typeof raw !== 'string') return fallback;
    const trimmed = raw.trim();
    if (!trimmed.startsWith('/leasing-holding-demo-20261216/') || trimmed.startsWith('//') || trimmed.includes('\\') || trimmed.length > 256) {
      return fallback;
    }
    return trimmed;
  }

  function resolveTimeoutMs(attrVal, queryVal, defaultMs = 8000) {
    const raw = queryVal !== null && queryVal !== '' ? queryVal : attrVal;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 150) return defaultMs;
    return Math.min(15000, Math.round(parsed));
  }

  function isStaleOffer(item, asOfStr) {
    if (!item || typeof item !== 'object') return false;
    if (/устарел|замен|supersed|expired|ист[её]к/i.test(String(item.status || ''))) {
      return true;
    }
    const off = item.offer || {};
    const dateStr = off.price_date || off.observed_on;
    if (!isValidIsoDate(dateStr) || !isValidIsoDate(asOfStr)) {
      return false;
    }
    const ageDays = Math.round((Date.parse(`${asOfStr}T00:00:00Z`) - Date.parse(`${dateStr}T00:00:00Z`)) / 86400000);
    return Number.isFinite(ageDays) && ageDays > 30;
  }

  if (container) {
    const refInput = document.getElementById('de-opt-ref');
    const checkBtn = document.getElementById('de-opt-check');
    const outEl = document.getElementById('de-opt-out');
    if (refInput && checkBtn && outEl) {
      let inFlight = false;

      const renderStatus = (state, title, details, cardEl = null) => {
        const badgeClass =
          state === 'found' ? 'v47-badge--nomatch' :
          state === 'leaky' ? 'v47-badge--risk' :
          (state === 'ref_invalid' || state === 'ref_checksum' || state === 'invalid') ? 'v47-badge--review' :
          'v47-badge--unavailable';
        const box = el('div', {
          className: 'v47-result-box',
          'data-opt-state': state,
          role: 'status',
          'aria-live': 'polite'
        }, [
          el('span', { className: `v47-badge ${badgeClass}`, textContent: title }),
          el('p', { textContent: details }),
          cardEl
        ]);
        outEl.replaceChildren(box);
      };

      const lookupOption = async () => {
        if (inFlight) return;
        const parsed = parseOptionRef(refInput.value);
        if (!parsed.ok) {
          if (parsed.code === 'ref_checksum') {
            renderStatus(
              'ref_checksum',
              'ref_checksum · Ошибка контрольных символов',
              'Код варианта не прошёл контрольную проверку (10-битная контрольная сумма RADAR). Проверьте последние два символа на опечатку.'
            );
          } else {
            renderStatus(
              'ref_invalid',
              'ref_invalid · Неверный формат кода',
              'Ожидается формат R<номер_заявки>-O<номер>[.<ревизия>]-<2 символа>, например R001026-O1.1-TF.'
            );
          }
          return;
        }

        const params = new URLSearchParams(location.search);
        const baseEndpoint = resolveSameOriginEndpoint(container.dataset.apiEndpoint, '/api/v1/option-snapshot-sample');
        const rawMode = params.get('opt_mode') || '';
        const mode = ['error', 'invalid', 'leaky', 'slow', 'stale'].includes(rawMode) ? rawMode : '';
        const sep = baseEndpoint.includes('?') ? '&' : '?';
        const url = mode ? `${baseEndpoint}${sep}mode=${mode}` : baseEndpoint;
        const timeoutMs = resolveTimeoutMs(container.dataset.timeoutMs, params.get('opt_timeout_ms'), 8000);

        inFlight = true;
        checkBtn.disabled = true;
        outEl.setAttribute('aria-busy', 'true');

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        let res;
        try {
          res = await fetch(url, {
            method: 'GET',
            cache: 'no-store',
            credentials: 'same-origin',
            redirect: 'error',
            signal: controller.signal
          });
        } catch (err) {
          if (err && err.name === 'AbortError') {
            renderStatus(
              'timeout',
              'TIMEOUT · Превышено время ожидания',
              `Реестр вариантов не ответил за ${timeoutMs} мс. Формат и контрольная сумма (${parsed.normalized}) корректны — повторите проверку.`
            );
          } else {
            renderStatus(
              'unavailable',
              'UNAVAILABLE · Реестр недоступен в статическом режиме',
              'Формат и контрольная сумма кода (' + parsed.normalized + ') корректны, но локальный API выгрузки вариантов (/api/v1/option-snapshot-sample) не подключён в текущем контуре.'
            );
          }
          return;
        } finally {
          clearTimeout(timer);
          inFlight = false;
          checkBtn.disabled = false;
          outEl.setAttribute('aria-busy', 'false');
        }

        if (!res.ok) {
          renderStatus(
            'unavailable',
            `UNAVAILABLE · Ошибка сервера (HTTP ${res.status})`,
            'Сервис реестра вариантов временно недоступен. Повторите проверку позже.'
          );
          return;
        }

        let payload;
        try {
          payload = await res.json();
        } catch {
          renderStatus('invalid', 'invalid · Повреждённый JSON', 'Ответ реестра вариантов не удалось разобрать.');
          return;
        }

        const validation = validateSnapshotPayload(payload);
        if (!validation.ok) {
          renderStatus(validation.state, `${validation.state} · Выгрузка отклонена`, validation.message);
          return;
        }

        const found = payload.options.find(item => {
          if (item.option_ref === parsed.normalized) return true;
          if (parsed.revision === null && item.option_no === parsed.optionNo && payload.request_ref === parsed.requestRef) {
            return true;
          }
          return false;
        });

        if (!found) {
          renderStatus(
            'not_found',
            'not_found · Запись недоступна',
            'Вариант с кодом ' + parsed.normalized + ' не найден в доступной выгрузке или недоступен для текущей сессии (единый ответ без раскрытия чужих дел).'
          );
          return;
        }

        const off = found.offer;
        const price = off.price;
        const stale = isStaleOffer(found, payload.as_of);
        const priceText = price && price.amount !== null
          ? `${formatExactAmount(price.amount)} ${price.currency} (${VAT_LABELS[price.vat]})`
          : price
            ? `Цена по запросу (${VAT_LABELS[price.vat]})`
            : 'Цена по запросу';

        const card = el('article', {
          className: 'v47-option-card',
          'data-option-ref': found.option_ref,
          'data-opt-stale': stale ? 'true' : 'false'
        }, [
          el('h4', { textContent: off.title }),
          el('p', { textContent: `${off.region} · ${off.condition} · ${off.availability}` }),
          el('strong', { textContent: priceText }),
          stale
            ? el('div', {
                className: 'v47-risk-banner',
                textContent: `Котировка устарела (дата цены: ${off.price_date || off.observed_on}, дата выгрузки: ${payload.as_of}). Требуется обновление цены перед сделкой.`
              })
            : null,
          el('div', { className: 'v47-domain-meta', textContent: `Статус: ${found.status} · Ревизия #${found.revision} · Дата наблюдения: ${off.observed_on} · Дата цены: ${off.price_date || '—'}` }),
          off.caveats.length
            ? el('ul', {}, off.caveats.map(c => el('li', { textContent: c })))
            : null,
          el('div', { className: 'v47-domain-meta', textContent: `Выгрузка #${payload.export_no} (as_of ${payload.as_of}) · SHA-256: ${payload.report_sha256.slice(0, 16)}…` })
        ]);

        renderStatus(
          'found',
          stale ? `Подтверждена ревизия ${found.option_ref} (требует обновления)` : `Подтверждена ревизия ${found.option_ref}`,
          stale
            ? 'Показана клиентская проекция RADAR (без поставщика, внутренних ID и внешних URL), однако дата цены старше 30 дней.'
            : 'Показана клиентская проекция RADAR (без поставщика, внутренних ID и внешних URL).',
          card
        );
      };

      checkBtn.addEventListener('click', lookupOption);
    }
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = { checkChars, parseOptionRef, validateSnapshotPayload };
  }
})();
