/* V54 Hardened Radar Catalog Consumer (mirrors lh.radar.catalog.client.draft.v1 & crosswalk invariants, CSP-safe) */
(() => {
  'use strict';

  const SCHEMA_VERSION = 'lh.radar.catalog.client.draft.v1';
  const CROSSWALK_SCHEMA = 'lh.radar.catalog-crosswalk.draft.v1';
  const DRAFT_STATUS = 'PROPOSED_NOT_ACCEPTED';

  const ALLOWED_TECH_RANGE_KEYS = [
    'power_kw',
    'mass_kg',
    'capacity_kg',
    'reach_m',
    'working_width_m',
    'volume_m3',
    'run_hours',
    'mileage_km'
  ];

  const TECH_KEY_LABELS = {
    power_kw: 'Мощность, кВт',
    mass_kg: 'Масса, кг',
    capacity_kg: 'Грузоподъёмность / нагрузка, кг',
    reach_m: 'Вылет / глубина / высота, м',
    working_width_m: 'Рабочая ширина / захват, м',
    volume_m3: 'Объём ковша / кузова / цистерны, м³',
    run_hours: 'Наработка, м/ч',
    mileage_km: 'Пробег, км'
  };

  /* Exact local test vectors matching .agents/review-arzu-catalog-20261214/CATALOG-CLIENT-VECTORS-DRAFT.json */
  const DRAFT_VECTORS = [
    {
      case: 'reference_only',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-cnc',
        asset_id: 'cnc',
        label: 'Синтетический станок',
        configuration: '3 оси',
        region: 'Тестовый регион',
        condition: 'unknown',
        availability: 'unknown',
        price: null,
        price_on: null,
        observed_on: null,
        status: 'reference_only',
        reason_codes: ['not_a_supplier_offer'],
        eligibility: 'not_assessed'
      }
    },
    {
      case: 'manual_review',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-rail',
        asset_id: 'rail',
        label: 'Синтетический вагон',
        configuration: 'По ТЗ',
        region: 'Тестовый регион',
        condition: 'unknown',
        availability: 'unknown',
        price: null,
        price_on: null,
        observed_on: null,
        status: 'manual_review',
        reason_codes: ['not_a_supplier_offer'],
        eligibility: 'not_assessed'
      }
    },
    {
      case: 'observed_fixture',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-truck',
        asset_id: 'heavy_truck',
        label: 'Синтетический грузовик',
        configuration: '6x4',
        region: 'Тестовый регион',
        condition: 'new',
        availability: 'in_stock',
        price: { currency: 'RUB', vat_basis: 'included', amount: '1000000.00' },
        price_on: '2026-12-14',
        observed_on: '2026-12-14',
        status: 'observed_fixture',
        reason_codes: [],
        eligibility: 'not_assessed'
      }
    },
    {
      case: 'stale',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-truck',
        asset_id: 'heavy_truck',
        label: 'Синтетический грузовик',
        configuration: '6x4',
        region: 'Тестовый регион',
        condition: 'unknown',
        availability: 'unknown',
        price: null,
        price_on: null,
        observed_on: '2026-12-01',
        status: 'stale',
        reason_codes: ['stale_observation'],
        eligibility: 'not_assessed'
      }
    },
    {
      case: 'quote_required',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-truck',
        asset_id: 'heavy_truck',
        label: 'Синтетический грузовик',
        configuration: '6x4',
        region: 'Тестовый регион',
        condition: 'new',
        availability: 'order',
        price: null,
        price_on: null,
        observed_on: '2026-12-14',
        status: 'quote_required',
        reason_codes: ['price_unavailable_or_unverified', 'quote_required'],
        eligibility: 'not_assessed'
      }
    },
    {
      case: 'unknown_price',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-truck',
        asset_id: 'heavy_truck',
        label: 'Синтетический грузовик',
        configuration: '6x4',
        region: 'Тестовый регион',
        condition: 'new',
        availability: 'in_stock',
        price: null,
        price_on: null,
        observed_on: '2026-12-14',
        status: 'observation_partial',
        reason_codes: ['price_unavailable_or_unverified'],
        eligibility: 'not_assessed'
      }
    },
    {
      case: 'missing_attestation',
      expected: {
        schema: SCHEMA_VERSION,
        synthetic: true,
        model_ref: 'demo-model-truck',
        asset_id: 'heavy_truck',
        label: 'Синтетический грузовик',
        configuration: '6x4',
        region: 'Тестовый регион',
        condition: 'unknown',
        availability: 'unknown',
        price: null,
        price_on: null,
        observed_on: null,
        status: 'unavailable',
        reason_codes: ['missing_or_mismatched_fixture_attestation'],
        eligibility: 'not_assessed'
      }
    }
  ];

  const STATUS_LABELS = {
    reference_only: 'Только справочник (не оферта)',
    manual_review: 'Ручная проверка (REVIEW_ONLY / RFQ)',
    observed_fixture: 'Синтетический фикстур-ориентир (не рынок)',
    stale: 'Устаревшие данные (требуется обновление)',
    quote_required: 'Под заказ / по ТЗ (RFQ)',
    observation_partial: 'Наличие известно, цена не подтверждена',
    unavailable: 'Позиция недоступна (сбой аттестации)'
  };

  const REASON_LABELS = {
    not_a_supplier_offer: 'Модель из справочника; не является офертой поставщика.',
    stale_observation: 'Срок актуальности наблюдения истёк; цена скрыта fail-closed.',
    price_unavailable_or_unverified: 'Цена отсутствует или не подтверждена источником.',
    quote_required: 'Точные условия готовятся по запросу (RFQ) на дату сделки.',
    missing_or_mismatched_fixture_attestation: 'Отсутствует или не совпала подпись источника / фикстуры.'
  };

  const CONDITION_LABELS = {
    new: 'Новое',
    used: 'С наработкой / пробегом',
    returned: 'Изъятое / возвратный сток',
    unknown: 'Состояние не определено'
  };

  const AVAILABILITY_LABELS = {
    in_stock: 'Подтверждено наличие',
    order: 'Под заказ',
    unknown: 'Наличие не подтверждено'
  };

  const VAT_LABELS = {
    included: 'С НДС',
    excluded: 'Без НДС (плюс НДС)',
    exempt: 'Без НДС (освобождено / УСН)'
  };

  function formatDecimalMoney(amountStr, currency) {
    if (typeof amountStr !== 'string' || !/^\d+(\.\d{1,2})?$/.test(amountStr.trim())) {
      return null;
    }
    const clean = amountStr.trim();
    const parts = clean.split('.');
    const intFormatted = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const frac = parts[1] && parts[1] !== '00' ? ',' + parts[1] : '';
    const sym = currency === 'RUB' ? '₽' : String(currency || '');
    return `${intFormatted}${frac} ${sym}`.trim();
  }

  function normalizeTechRanges(input) {
    const ranges = {};
    const rejected = [];
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { valid: false, ranges, rejected: [{ key: '', reason: 'invalid_shape' }] };
    }
    for (const [k, v] of Object.entries(input)) {
      if (!ALLOWED_TECH_RANGE_KEYS.includes(k)) {
        rejected.push({ key: k, reason: 'unknown_key' });
        continue;
      }
      if (v === '' || v === null || v === undefined) continue;
      const s = typeof v === 'string'
        ? v
        : Number.isSafeInteger(v) && v >= 0
          ? String(v)
          : '';
      // Display helper only: exact bounded decimal strings (12 integer / 6 fractional digits), no implicit locale or Number conversion.
      if (!/^[0-9]{1,12}(?:\.[0-9]{1,6})?$/.test(s) || /\s/.test(s)) {
        rejected.push({ key: k, reason: 'invalid_exact_decimal' });
        continue;
      }
      const [a, b = ''] = s.split('.');
      const whole = a.replace(/^0+(?=\d)/, '');
      const frac = b.replace(/0+$/, '');
      ranges[k] = frac ? `${whole}.${frac}` : whole;
    }
    return { valid: rejected.length === 0, ranges, rejected };
  }

  // Local preview admits only the seven exact immutable synthetic fixtures.
  // This synthetic preview boundary is NOT server authentication or production approval.
  function canonFixture(x) {
    if (x === null || typeof x !== 'object') return x;
    if (Array.isArray(x)) return x.map(canonFixture);
    return Object.fromEntries(Object.keys(x).sort().map(k => [k, canonFixture(x[k])]));
  }

  function freezeFixtures(x) {
    if (x && typeof x === 'object') {
      Object.values(x).forEach(freezeFixtures);
      Object.freeze(x);
    }
    return x;
  }

  freezeFixtures(DRAFT_VECTORS);
  const fixtureSignatures = new Set(DRAFT_VECTORS.map(v => JSON.stringify(canonFixture(v.expected))));

  function admittedFixture(src) {
    if (!src || typeof src !== 'object' || Array.isArray(src) ||
        src.schema !== SCHEMA_VERSION || src.synthetic !== true) {
      return false;
    }
    try {
      return fixtureSignatures.has(JSON.stringify(canonFixture(src)));
    } catch {
      return false;
    }
  }

  function normalizeVector(vec) {
    const candidate = vec && vec.expected ? vec.expected : (vec || {});
    const accepted = admittedFixture(candidate);
    const src = accepted
      ? candidate
      : {
          status: 'unavailable',
          synthetic: true,
          availability: 'unknown',
          condition: 'unknown',
          reason_codes: ['missing_or_mismatched_fixture_attestation'],
          eligibility: 'not_assessed'
        };
    const status = String(src.status || 'unavailable');
    const canDisplayPrice =
      status === 'observed_fixture' &&
      src.price &&
      typeof src.price === 'object' &&
      src.price.currency === 'RUB' &&
      Boolean(src.price_on) &&
      Boolean(src.observed_on) &&
      Boolean(src.price.vat_basis);

    const formattedPrice = canDisplayPrice
      ? formatDecimalMoney(src.price.amount, src.price.currency)
      : null;

    const hasPrice = Boolean(formattedPrice);
    const reasonCodes = Array.isArray(src.reason_codes) ? src.reason_codes : [];

    return {
      caseName: String(vec?.case || status),
      modelRef: String(src.model_ref || ''),
      assetId: String(src.asset_id || ''),
      label: String(src.label || 'Модель'),
      configuration: String(src.configuration || 'По спецификации'),
      region: String(src.region || 'Не указан'),
      conditionLabel: CONDITION_LABELS[src.condition] || CONDITION_LABELS.unknown,
      availabilityLabel: AVAILABILITY_LABELS[src.availability] || AVAILABILITY_LABELS.unknown,
      status,
      statusBadge: STATUS_LABELS[status] || STATUS_LABELS.unavailable,
      synthetic: Boolean(src.synthetic),
      hasPrice,
      priceText: hasPrice
        ? formattedPrice
        : status === 'manual_review' || status === 'quote_required'
          ? 'По ТЗ (RFQ), цена не выдумана'
          : status === 'unavailable'
            ? 'Недоступно (fail-closed)'
            : 'Цена не подтверждена',
      vatText: hasPrice ? (VAT_LABELS[src.price.vat_basis] || src.price.vat_basis) : 'НДС по КП',
      observedText: src.observed_on ? `Наблюдение: ${src.observed_on}` : 'Наблюдение: нет подтверждённой даты',
      eligibilityText:
        src.eligibility === 'not_assessed'
          ? 'Пригодность к лизингу не оценивалась'
          : String(src.eligibility || 'Требуется проверка'),
      reasonTexts: reasonCodes.map(c => REASON_LABELS[c] || c),
      warningBanner: src.synthetic
        ? 'Синтетический тестовый вектор (lh.radar.catalog.client.draft.v1 · PROPOSED_NOT_ACCEPTED)'
        : ''
    };
  }

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else node.setAttribute(k, String(v));
    }
    for (const c of children) {
      if (c !== null && c !== undefined) node.append(c);
    }
    return node;
  }

  function mountMarketplaceConsumer() {
    const host = document.getElementById('v51-contract-consumer-root');
    if (!host) return;

    const filterSelect = el('select', { id: 'v51-vec-filter' }, [
      el('option', { value: 'all', textContent: 'Все 7 состояний контракта (lh.radar.catalog.client.draft.v1)' }),
      ...DRAFT_VECTORS.map(v => el('option', { value: v.case, textContent: `${v.case} — ${normalizeVector(v).statusBadge}` }))
    ]);

    const grid = el('div', { className: 'v51-vec-grid', id: 'v51-vec-grid' });

    function render(selectedCase) {
      const list = selectedCase === 'all'
        ? DRAFT_VECTORS
        : DRAFT_VECTORS.filter(v => v.case === selectedCase);

      grid.replaceChildren(...list.map(raw => {
        const norm = normalizeVector(raw);
        return el('article', {
          className: 'v51-vec-card',
          'data-v51-vector': norm.caseName,
          'data-v51-status': norm.status,
          'data-v51-has-price': norm.hasPrice ? '1' : '0'
        }, [
          el('div', { className: 'v51-vec-top' }, [
            el('strong', { textContent: norm.label }),
            el('span', { className: `v51-status-badge v51-status-badge--${norm.status}`, textContent: norm.statusBadge })
          ]),
          el('p', { className: 'v51-vec-meta', textContent: `case=${norm.caseName} · asset_id=${norm.assetId} · ${norm.configuration} · ${norm.conditionLabel}` }),
          el('div', { className: 'v51-vec-price', textContent: norm.priceText }),
          el('p', { className: 'v51-vec-meta', textContent: `${norm.availabilityLabel} · ${norm.vatText} · ${norm.observedText}` }),
          el('p', { className: 'v51-vec-meta', textContent: norm.eligibilityText }),
          norm.reasonTexts.length
            ? el('ul', { className: 'v50-check-list' }, norm.reasonTexts.map(r => el('li', { textContent: r })))
            : null,
          el('p', { className: 'v50-disclaimer', textContent: norm.warningBanner })
        ]);
      }));
    }

    filterSelect.addEventListener('change', () => render(filterSelect.value));
    render('all');

    const details = el('details', { id: 'v51-contract-consumer-panel', className: 'v51-details-box' }, [
      el('summary', {}, [
        el('span', { textContent: 'Контрактный потребитель RADAR: проверка 7 состояний выдачи (PROPOSED_NOT_ACCEPTED)' }),
        el('span', { className: 'v46-pill', textContent: 'Инварианты: fail-closed на цены и REVIEW_ONLY' })
      ]),
      el('div', { className: 'v47-p1-body' }, [
        el('p', {
          className: 'v50-meta-line',
          textContent: 'Демонстрация клиентского адаптера lh.radar.catalog.client.draft.v1: числовые цены показываются только при подтверждённом наблюдении и НДС; устаревшие, частичные и неподтверждённые ответы скрывают цену автоматически.'
        }),
        el('div', { className: 'v51-vec-toolbar' }, [
          el('div', { className: 'v46-field' }, [
            el('label', { for: 'v51-vec-filter', textContent: 'Фильтр тестового вектора RADAR' }),
            filterSelect
          ])
        ]),
        grid
      ])
    ]);

    host.replaceChildren(details);

    const catContextEl = document.getElementById('mkt-cat-context');
    if (catContextEl) {
      const addNote = () => {
        if (!catContextEl.querySelector('.v51-invariant-note')) {
          catContextEl.append(
            el('div', {
              className: 'v51-invariant-note',
              textContent: 'Инвариант RADAR v1: коды сегментов сайта используются только для навигации и не подменяют asset_id; REVIEW_ONLY требует ручной правовой проверки.'
            })
          );
        }
      };
      addNote();
      new MutationObserver(addNote).observe(catContextEl, { childList: true });
    }

    const detailBody = document.getElementById('mkt-detail-body');
    const detailDialog = document.getElementById('mkt-detail-dialog');
    if (detailBody && detailDialog && window.LHMarketplaceStore) {
      const addTechRanges = () => {
        if (!detailDialog.open || detailBody.querySelector('#v51-detail-tech')) return;
        const title = detailBody.querySelector('#mkt-detail-title')?.textContent?.trim();
        const item = window.LHMarketplaceStore.allItems().find(x => x.model === title);
        if (!item || !item.techRanges) return;
        const norm = normalizeTechRanges(item.techRanges);
        const keys = Object.keys(norm.ranges);
        if (!norm.valid || !keys.length) return;
        detailBody.append(
          el('div', { id: 'v51-detail-tech', className: 'v51-invariant-note' }, [
            el('strong', { textContent: 'Канонические технические диапазоны (tech_ranges): ' }),
            el('span', { textContent: keys.map(k => `${TECH_KEY_LABELS[k] || k}: ${norm.ranges[k]}`).join(' · ') })
          ])
        );
      };
      new MutationObserver(addTechRanges).observe(detailBody, { childList: true });
    }
  }

  window.LHRadarCatalogConsumer = {
    SCHEMA_VERSION,
    CROSSWALK_SCHEMA,
    DRAFT_STATUS,
    ALLOWED_TECH_RANGE_KEYS,
    TECH_KEY_LABELS,
    DRAFT_VECTORS,
    formatDecimalMoney,
    normalizeTechRanges,
    normalizeVector
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMarketplaceConsumer);
  } else {
    mountMarketplaceConsumer();
  }
})();
