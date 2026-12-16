/* V47 Intent-Adaptive Demand Entry, Pre-Purchase Verification, P1 Hooks & Consented Intake (CSP-safe) */
(() => {
  'use strict';

  const root = document.getElementById('v47-demand-hub');
  if (!root) return;

  const store = window.LHMarketplaceStore;
  const flags = window.LHFeatureFlags;
  const telemetry = window.LHDemandTelemetry;
  const WATCHLIST_KEY = 'lh_v47_watchlist_v1';

  const byId = id => document.getElementById(id);

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'hidden') node.hidden = Boolean(v);
      else if (k === 'disabled') node.disabled = Boolean(v);
      else node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child !== null && child !== undefined) node.append(child);
    }
    return node;
  }

  function formatRub(val) {
    if (!Number.isFinite(val)) return '—';
    return Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function track(event, intent, meta) {
    telemetry?.track(event, intent, meta);
  }

  function safeSameOriginPath(raw, fallback) {
    if (typeof raw !== 'string') return fallback;
    const trimmed = raw.trim();
    if (!trimmed.startsWith('/leasing-holding-demo-20261216/') || trimmed.startsWith('//') || trimmed.includes('\\') || trimmed.length > 256) {
      return fallback;
    }
    return trimmed;
  }

  function resolveDemandTimeoutMs(queryKey, defaultMs = 10000) {
    try {
      const params = new URLSearchParams(location.search);
      const qv = params.get(queryKey);
      const raw = qv !== null && qv !== '' ? qv : root.dataset.timeoutMs;
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 150) return Math.min(15000, Math.round(parsed));
    } catch {}
    return defaultMs;
  }

  function resolveIntakeModeQuery() {
    try {
      const m = new URLSearchParams(location.search).get('intake_mode') || '';
      return ['fail_once', 'rate_limit'].includes(m) ? `?mode=${m}` : '';
    } catch {
      return '';
    }
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
    const safeUrl = safeSameOriginPath(url, '');
    if (!safeUrl) throw new Error('Unsafe API path');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(safeUrl, {
        ...options,
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error',
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
  }

  /* Client-side SSRF guard mirroring local_test_backend._validate_external_url */
  function validateExternalUrl(rawUrl) {
    const text = String(rawUrl || '').trim();
    if (!text) return { ok: false, reason: 'empty_url', message: 'Укажите ссылку на объявление в формате https://...' };
    if (text.length > 1000 || /[\x00-\x1f]/.test(text)) {
      return { ok: false, reason: 'invalid_characters', message: 'Ссылка содержит недопустимые символы.' };
    }
    let parsed;
    try {
      parsed = new URL(text);
    } catch {
      return { ok: false, reason: 'malformed_url', message: 'Некорректный синтаксис URL.' };
    }
    if (parsed.protocol !== 'https:') {
      return { ok: false, reason: 'https_required', message: 'Разрешены только публичные https-ссылки (http/javascript/file заблокированы).' };
    }
    if (parsed.username || parsed.password || text.includes('@')) {
      return { ok: false, reason: 'credentials_not_allowed', message: 'Ссылки с встроенными логином/паролем запрещены.' };
    }
    if (parsed.port && parsed.port !== '443') {
      return { ok: false, reason: 'non_standard_port', message: 'Нестандартные порты запрещены в проверке ссылок.' };
    }
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (!host) return { ok: false, reason: 'missing_host', message: 'Не указан домен ссылки.' };
    if (
      host === 'localhost' ||
      host === 'metadata.google.internal' ||
      /\.(local|internal|localhost|lan|home|arpa)$/.test(host) ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.includes(':') ||
      !host.includes('.')
    ) {
      return { ok: false, reason: 'internal_or_ip_blocked', message: 'Локальные хосты и прямые IP-адреса (127.0.0.1, 169.254.x, 192.168.x и т.д.) заблокированы.' };
    }
    return { ok: true, host };
  }

  function validateVinOrId(rawId, idType = 'auto') {
    const clean = String(rawId || '').toUpperCase().replace(/\s+/g, '');
    if (!clean) return { provided: false, valid: false, normalized: '', kind: 'none', note: 'Идентификатор не указан' };
    if (/^[A-HJ-NPR-Z0-9]{17}$/.test(clean)) {
      return { provided: true, valid: true, normalized: clean, kind: 'vin', note: 'Формат 17-значного VIN корректен' };
    }
    if (idType !== 'vin' && /^[A-ZА-Я0-9\-/]{5,32}$/.test(clean)) {
      return { provided: true, valid: true, normalized: clean, kind: 'serial_or_reg', note: 'Серийный/инвентарный номер принят к сверке' };
    }
    return { provided: true, valid: false, normalized: clean, kind: 'invalid', note: 'Некорректный формат VIN (17 символов без I/O/Q) или серийного номера' };
  }

  function validateInn(rawInn) {
    const digits = String(rawInn || '').replace(/\D/g, '');
    if (!digits) return { provided: false, valid: false, normalized: '', note: 'ИНН не указан' };
    if (digits.length === 10) {
      const w = [2, 4, 10, 3, 5, 9, 4, 6, 8];
      const ctrl = (w.reduce((s, x, i) => s + Number(digits[i]) * x, 0) % 11) % 10;
      const valid = ctrl === Number(digits[9]);
      return { provided: true, valid, normalized: digits, note: valid ? 'ИНН юрлица (10 цифр) корректен' : 'Ошибка контрольной суммы ИНН' };
    }
    if (digits.length === 12) {
      const w11 = [7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
      const w12 = [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
      const c11 = (w11.reduce((s, x, i) => s + Number(digits[i]) * x, 0) % 11) % 10;
      const c12 = (w12.reduce((s, x, i) => s + Number(digits[i]) * x, 0) % 11) % 10;
      const valid = c11 === Number(digits[10]) && c12 === Number(digits[11]);
      return { provided: true, valid, normalized: digits, note: valid ? 'ИНН ИП/физлица (12 цифр) корректен' : 'Ошибка контрольной суммы ИНН' };
    }
    return { provided: true, valid: false, normalized: digits, note: 'ИНН должен содержать 10 или 12 цифр' };
  }

  const OFFLINE_BANDS = {
    cars: [1850000, 5400000],
    vans: [3200000, 6200000],
    trucks: [8500000, 14200000],
    machines: [6800000, 16500000],
    farm: [5500000, 14000000],
    warehouse: [2100000, 6400000],
    equipment: [4500000, 24000000],
    energy: [9500000, 38000000],
    compute: [6000000, 32000000],
    medical: [7500000, 42000000],
    property: [25000000, 95000000],
    'rail-water': [5200000, 55000000]
  };

  function offlineLinkFallback(payload) {
    const idCheck = validateVinOrId(payload.identifier, payload.identifier_type);
    const innCheck = validateInn(payload.seller_inn);
    const urlCheck = payload.url ? validateExternalUrl(payload.url) : { ok: null, host: null };
    const band = OFFLINE_BANDS[payload.category];
    let benchmark;
    if (!band) {
      benchmark = {
        status: 'UNAVAILABLE',
        note: 'Для выбранной категории отсутствует локальный ориентир цен; требуется ручной подбор КП.'
      };
    } else if (payload.scenario === 'stale_quote') {
      benchmark = {
        status: 'STALE_QUOTE',
        freshness_days: 45,
        observed_on: '2026-10-30',
        min_rub: band[0],
        max_rub: band[1],
        overpayment_flag: 'STALE_QUOTE_REFRESH_REQUIRED',
        note: 'Котировки старше 30 дней (45 дн.): диапазон устарел и требует обновления перед сделкой.'
      };
    } else {
      let flag = 'WITHIN_SYNTHETIC_RANGE';
      if (Number.isFinite(payload.declared_price)) {
        if (payload.declared_price > band[1] * 1.12) flag = 'ABOVE_SYNTHETIC_BAND';
        else if (payload.declared_price < band[0] * 0.78) flag = 'BELOW_BAND_VERIFY_CONDITION_AND_LIEN';
      }
      benchmark = {
        status: 'SYNTHETIC_RANGE',
        freshness_days: 1,
        observed_on: '2026-12-13',
        min_rub: band[0],
        max_rub: band[1],
        overpayment_flag: flag,
        note: 'Автономный локальный ориентир по категории (не является оценкой или офертой).'
      };
    }
    const sellerTax = payload.seller_tax || 'unknown';
    const vat_risk_warning = (sellerTax === 'usn_no_vat' || sellerTax === 'individual')
      ? 'Продавец без НДС (УСН или физлицо): покупатель на ОСНО теряет вычет входящего НДС, а часть лизинговых компаний не принимает такие объекты или требует корректировку цены.'
      : null;
    const anti_fake_warning = benchmark.overpayment_flag === 'BELOW_BAND_VERIFY_CONDITION_AND_LIEN'
      ? 'Цена заметно ниже ориентира категории: повышенный риск предбанкротного сброса имущества (ст. 61.2–61.3 Закона о банкротстве № 127-ФЗ), «теневого» лизинга или фейк-объявления («мертвой души»).'
      : null;
    const anti_fake_checklist = anti_fake_warning ? [
      'Не вносите предоплату «за бронь» или «перегон» до проверки документов и договора.',
      'Проведите видеосвязь с показом реальной машины и VIN/таблички на раме в прямом эфире.',
      'Оплата для бизнеса — только безналично со счёта на расчётный счёт продавца по ИНН без занижения в ДКП.'
    ] : [];
    return {
      schema: 'lh.demand.link-analysis.v1',
      data_class: 'synthetic_offline',
      url_validation: { provided: Boolean(payload.url), safe: urlCheck.ok, host: urlCheck.host || null, fetched: false },
      identifier_check: idCheck,
      inn_check: innCheck,
      seller_tax: sellerTax,
      vat_risk_warning,
      anti_fake_warning,
      anti_fake_checklist,
      price_benchmark: benchmark,
      disclaimer: 'Статический режим: внешние объявления не загружаются; проверка безопасности URL и ориентиры работают локально.'
    };
  }

  function offlineRiskFallback(payload) {
    const idCheck = validateVinOrId(payload.identifier, payload.identifier_type);
    const innCheck = validateInn(payload.seller_inn);
    const sellerTax = payload.seller_tax || 'unknown';
    const scenario = payload.scenario || 'default';
    const matched = idCheck.valid ? idCheck.normalized : 'не подтверждён';
    const innMatched = innCheck.valid ? innCheck.normalized : 'не указан / не проверен';
    const nowIso = '2026-12-14T03:30:00Z';

    const domains = [
      { key: 'liens', title: 'Обременения и залоги (ФНП)', source_name: 'Реестр уведомлений о залоге ФНП', source_url: 'https://www.reestr-zalogov.ru/', status: 'UNAVAILABLE', checked_at: nowIso, matched_id: matched, summary: 'В статическом режиме живой запрос к ФНП не выполняется.', limitations: 'Требуется проверка перед сделкой.' },
      { key: 'registration_restrictions', title: 'Регистрационные ограничения и запреты', source_name: 'Государственный сервис учёта (маршрут подтверждается)', source_url: null, status: 'NOT_CHECKED', checked_at: nowIso, matched_id: matched, summary: 'Не проверено без авторизованного шлюза.', limitations: 'Запреты ФССП могут обновляться с задержкой.' },
      { key: 'theft', title: 'Проверка на розыск / угон', source_name: 'Официальный учёт розыска', source_url: null, status: 'NOT_CHECKED', checked_at: nowIso, matched_id: matched, summary: 'Требует авторизованного подключения.', limitations: 'Необходима сверка маркировок на объекте.' },
      { key: 'identity_ownership', title: 'Идентификация, утильсбор и право собственности (ЕПТС / ПСМ / ЕГРН)', source_name: 'Сверка документов собственника, утильсбора и истории лизинга', source_url: null, status: 'NOT_CHECKED', checked_at: nowIso, matched_id: matched, summary: 'Проверяются: таможенный утильсбор (коммерческий vs льготный), статус ЭПТС/ЭПСМ и риск «теневого» лизинга (незавершённый выкуп или переуступка без согласия ЛК).', limitations: 'Без фото шильдика, квитанций по утильсбору и выписки ЭПТС/ПСМ право распоряжения не подтверждено.' },
      { key: 'seller_risk', title: 'Риски продавца и несостоятельности (ФНС / ЕФРСБ / арбитраж)', source_name: 'Открытые реестры ФНС (donline), ЕФРСБ, ФССП', source_url: 'https://www.nalog.gov.ru/donline/', status: innCheck.valid ? 'UNAVAILABLE' : 'NOT_CHECKED', checked_at: nowIso, matched_id: innMatched, summary: 'Проверка контрагента требует подключения шлюза реестров.', limitations: 'Не заменяет проверку подписанта.' },
      { key: 'technical_condition', title: 'Техническое состояние и наработка', source_name: 'Выездная диагностика специалиста', source_url: null, status: 'NOT_CHECKED', checked_at: nowIso, matched_id: matched, summary: 'Скрытые дефекты не видны по реестрам.', limitations: 'Рекомендуется выездной осмотр.' },
      { key: 'identifier_match', title: 'Точное совпадение идентификатора', source_name: 'Валидатор формата', source_url: null, status: idCheck.valid ? 'NO_MATCH_FOUND' : 'NOT_CHECKED', checked_at: nowIso, matched_id: matched, summary: idCheck.note, limitations: 'Формат не подтверждает подлинность шильдика.' },
      { key: 'financing_eligibility', title: 'Допустимость для финансирования / лизинга', source_name: 'Матрица RADAR (отдельно от юридической чистоты)', source_url: null, status: 'NOT_CHECKED', checked_at: nowIso, matched_id: matched, summary: 'Одобрение финансирования оценивается отдельно лизингодателем.', limitations: 'Возраст и НДС проверяются по сделке.' }
    ];

    if (scenario === 'missing_id' || !idCheck.valid) {
      domains[0].status = 'NOT_CHECKED';
      domains[6].status = 'NOT_CHECKED';
    } else if (scenario === 'source_outage') {
      domains[0].status = 'UNAVAILABLE';
      domains[1].status = 'UNAVAILABLE';
      domains[4].status = 'UNAVAILABLE';
    } else if (scenario === 'risk_lien') {
      domains[0].status = 'RISK_FOUND';
      domains[0].summary = 'Тестовый сценарий: в ФНП обнаружено уведомление о залоге (требуется снятие залога).';
      domains[7].status = 'NEEDS_MANUAL_REVIEW';
    } else if (scenario === 'conflicting_risk') {
      domains[0].status = 'NO_MATCH_FOUND';
      domains[4].status = 'NEEDS_MANUAL_REVIEW';
      domains[4].summary = 'Тестовый сценарий: расхождение сведений по ИНН продавца, требуется ручная сверка.';
      domains[3].status = 'NEEDS_MANUAL_REVIEW';
      domains[7].status = 'NEEDS_MANUAL_REVIEW';
    }
    if ((sellerTax === 'usn_no_vat' || sellerTax === 'individual') && domains[7].status === 'NOT_CHECKED') {
      domains[7].status = 'NEEDS_MANUAL_REVIEW';
      domains[7].summary = 'Продавец на УСН / без НДС или физлицо: для клиента на ОСНО пропадает входящий вычет НДС, а круг готовых финансировать ЛК сужается.';
    }

    const statuses = new Set(domains.map(d => d.status));
    let overall_status = 'INCOMPLETE_NOT_CLEAN';
    let overall_label = 'Проверка не завершена (отсутствие данных не означает чистоту объекта)';
    if (statuses.has('RISK_FOUND')) {
      overall_status = 'RISK_FOUND';
      overall_label = 'Выявлен риск (требуется урегулирование или отказ от сделки)';
    } else if (statuses.has('NEEDS_MANUAL_REVIEW')) {
      overall_status = 'NEEDS_MANUAL_REVIEW';
      overall_label = 'Требуется ручная проверка документов и источников';
    }

    return {
      schema: 'lh.demand.risk-report.v1',
      data_class: 'synthetic_offline',
      scenario,
      overall_status,
      overall_label,
      false_clean_prevented: true,
      identifier_check: idCheck,
      inn_check: innCheck,
      domains,
      exclusions: [
        'Отчёт не является юридическим заключением, гарантией отсутствия обременений или одобрением финансирования.',
        'Ключевые проверки необходимо обновить непосредственно перед подписанием договора.'
      ]
    };
  }

  /* Tab navigation & history state */
  const tabBtns = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  let activeIntent = 'find';

  function activateTab(intent, save = true) {
    const valid = ['find', 'link', 'verify', 'budget'].includes(intent) ? intent : 'find';
    activeIntent = valid;
    tabBtns.forEach(btn => {
      const selected = btn.dataset.intent === valid;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(p => {
      p.hidden = p.dataset.intent !== valid;
    });
    track('entry_intent', valid, { source: 'demand_hub_tab' });
    if (save) saveHistoryState();
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.intent));
    btn.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabBtns.length - 1;
      if (next !== null) {
        e.preventDefault();
        tabBtns[next].focus();
        activateTab(tabBtns[next].dataset.intent);
      }
    });
  });

  /* Populate category & region selectors from shared store */
  const findQuery = byId('de-find-query');
  const findCat = byId('de-find-cat');
  const findCond = byId('de-find-cond');
  const findRegion = byId('de-find-region');
  const findBudget = byId('de-find-budget');
  const findDate = byId('de-find-date');
  const findSpecs = byId('de-find-specs');
  const findRun = byId('de-find-run');
  const findOut = byId('de-find-out');

  const linkUrl = byId('de-link-url');
  const linkCat = byId('de-link-cat');
  const linkPrice = byId('de-link-price');
  const linkId = byId('de-link-id');
  const linkInn = byId('de-link-inn');
  const linkTax = byId('de-link-tax');
  const linkScenario = byId('de-link-scenario');
  const linkRun = byId('de-link-run');
  const linkErr = byId('de-link-error');
  const linkOut = byId('de-link-out');

  const verId = byId('de-ver-id');
  const verType = byId('de-ver-type');
  const verInn = byId('de-ver-inn');
  const verCat = byId('de-ver-cat');
  const verTax = byId('de-ver-tax');
  const verScenario = byId('de-ver-scenario');
  const verRun = byId('de-ver-run');
  const verOut = byId('de-ver-out');

  const budMonthly = byId('de-bud-monthly');
  const budAdvance = byId('de-bud-advance');
  const budTerm = byId('de-bud-term');
  const budRate = byId('de-bud-rate');
  const budRun = byId('de-bud-run');
  const budOut = byId('de-bud-out');

  const reqAsset = byId('de-req-asset');
  const reqContact = byId('de-req-contact');
  const reqConsentSearch = byId('de-req-consent-search');
  const reqConsentFinance = byId('de-req-consent-finance');
  const reqConsentRfq = byId('de-req-consent-rfq');
  const reqSubmit = byId('de-req-submit');
  const reqNew = byId('de-req-new');
  const reqWithdraw = byId('de-req-withdraw');
  const reqStatus = byId('de-req-status');
  const intakeForm = byId('de-intake-form');
  const lifecycleList = byId('de-lifecycle');

  if (store) {
    for (const cat of store.TAXONOMY) {
      findCat.append(el('option', { value: cat.id, textContent: cat.label }));
      linkCat.append(el('option', { value: cat.id, textContent: cat.label }));
      verCat.append(el('option', { value: cat.id, textContent: cat.label }));
      byId('de-wl-cat').append(el('option', { value: cat.id, textContent: cat.label }));
    }
    for (const r of store.regions()) {
      findRegion.append(el('option', { value: r, textContent: r }));
    }
  }

  function saveHistoryState() {
    try {
      history.replaceState({
        ...history.state,
        lhDemandState: {
          intent: activeIntent,
          findQuery: findQuery.value.slice(0, 120),
          findCat: findCat.value,
          findCond: findCond.value,
          linkUrl: linkUrl.value.slice(0, 200),
          verId: verId.value.slice(0, 40),
          verInn: verInn.value.slice(0, 20),
          budMonthly: budMonthly.value.slice(0, 16)
        }
      }, '');
    } catch {}
  }

  function restoreHistoryState() {
    try {
      const params = new URLSearchParams(location.search);
      const st = history.state?.lhDemandState || {};
      const intent = params.get('intent') || st.intent || 'find';
      if (typeof st.findQuery === 'string') findQuery.value = st.findQuery;
      if (st.findCat && [...findCat.options].some(o => o.value === st.findCat)) findCat.value = st.findCat;
      if (st.findCond && [...findCond.options].some(o => o.value === st.findCond)) findCond.value = st.findCond;
      if (typeof st.linkUrl === 'string') linkUrl.value = st.linkUrl;
      if (typeof st.verId === 'string') verId.value = st.verId;
      if (typeof st.verInn === 'string') verInn.value = st.verInn;
      if (typeof st.budMonthly === 'string' && st.budMonthly) budMonthly.value = st.budMonthly;
      activateTab(intent, false);
    } catch {}
  }

  /* Lifecycle stepper */
  const LIFECYCLE_STAGES = [
    ['draft', '1. Черновик'],
    ['received', '2. Запрос принят'],
    ['preliminary_check', '3. Проверка источников'],
    ['comparison', '4. Сравнение 2–5 вариантов'],
    ['shortlist', '5. Шорт-лист'],
    ['optional_finance', '6. Запрос финансирования (по согласию)'],
    ['crm_handoff', '7. Передача в CRM/сделку']
  ];

  function setLifecycle(activeStage) {
    const idx = Math.max(0, LIFECYCLE_STAGES.findIndex(s => s[0] === activeStage));
    lifecycleList.replaceChildren();
    LIFECYCLE_STAGES.forEach(([key, label], i) => {
      const state = i < idx ? 'done' : i === idx ? 'active' : 'pending';
      lifecycleList.append(el('li', { 'data-stage': key, 'data-state': state, textContent: label }));
    });
  }
  setLifecycle('draft');

  function prefillIntake(assetDesc, hasId = false, hasUrl = false) {
    reqAsset.value = String(assetDesc || '').slice(0, 160);
    reqAsset.dataset.hasId = hasId ? '1' : '0';
    reqAsset.dataset.hasUrl = hasUrl ? '1' : '0';
    refreshIntakeBtn();
    intakeForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    reqContact.focus();
  }

  function dismissFocusedInput() {
    const active = document.activeElement;
    if (active && root.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      active.blur();
    }
  }

  /* P0-A: Find an asset -> standalone 2-5 option short report */
  function runFindReport() {
    dismissFocusedInput();
    track('form_start', 'find', { category: findCat.value });
    saveHistoryState();
    const budgetNum = Number(String(findBudget.value).replace(/\D/g, ''));
    let matches = store
      ? store.filterItems({
          category: findCat.value,
          condition: findCond.value,
          region: findRegion.value,
          query: findQuery.value
        })
      : [];

    if (Number.isFinite(budgetNum) && budgetNum > 0) {
      matches = matches.filter(m => !Number.isFinite(m.priceRub) || m.priceRub <= budgetNum);
    }

    const shortlistTop = matches.filter(x => x.kind === "reference" || x.kind === "bespoke_rfq").slice(0, 5);
    const cards = shortlistTop.map(item =>
      el('article', { className: 'v47-option-card', 'data-report-option': item.id }, [
        el('h4', { textContent: item.model }),
        el('p', { textContent: `${item.variant} · ${item.region}` }),
        el('strong', { textContent: store.formatRub(item.priceRub) }),
        el('div', { className: 'v46-tray-buttons' }, [
          el('a', { className: 'v46-btn', href: store.buildCalcUrl(item), textContent: 'В калькулятор' }),
          el('a', { className: 'v46-btn', href: item.detailUrl, textContent: 'Карточка' })
        ])
      ])
    );

    const summaryText = shortlistTop.length
      ? `Найдено моделей: ${shortlistTop.length}`
      : 'Ничего не найдено. Попробуйте другие параметры.';

    const mktHref = '/leasing-holding-demo-20261216/marketplace.html' + (findCat.value !== 'all' ? `?cat=${encodeURIComponent(findCat.value)}` : '');
    const assetSummary = [findQuery.value.trim() || findCat.options[findCat.selectedIndex]?.textContent, findSpecs.value.trim(), findDate.value ? `срок ${findDate.value}` : ''].filter(Boolean).join(', ');
    const intakeBtn = el('button', { type: 'button', id: 'de-find-to-intake', className: 'v46-btn v46-btn--primary', textContent: 'Подобрать с брокером' });
    intakeBtn.addEventListener('click', () => prefillIntake(assetSummary || 'Подбор имущества', false, false));

    findOut.replaceChildren(
      el('div', { className: 'v47-result-box' }, [
        el('p', { textContent: summaryText }),
        cards.length ? el('div', { className: 'v47-option-list' }, cards) : null,
        el('div', { className: 'v46-tray-buttons' }, [
          intakeBtn,
          el('a', { className: 'v46-btn', href: '/leasing-holding-demo-20261216/offer-compare.html', textContent: 'Сравнить продукты финансирования' }),
          el('a', { className: 'v46-btn', 'data-lh-marketplace-feature': '', href: mktHref, textContent: 'Открыть каталог' })
        ])
      ])
    );
    flags?.apply(findOut);
    track('candidates_available', 'find', { count: shortlistTop.length });
    track('report_delivered', 'find', { count: shortlistTop.length });
    track('value_delivered', 'find', { standalone: true });
    setLifecycle('comparison');
  }

  /* P0-B: Link & price/overpayment check (SSRF-safe) */
  async function runLinkAnalysis() {
    dismissFocusedInput();
    linkErr.hidden = true;
    const url = linkUrl.value.trim();
    if (!url || !validateExternalUrl(url).ok) {
      linkErr.textContent = 'Укажите корректную ссылку на объявление.';
      linkErr.hidden = false; return;
    }
    const b = el('button', {type:'button',className:'v46-btn v46-btn--primary',textContent:'Подготовить запрос'});
    b.addEventListener('click',()=>prefillIntake(url, false, true));
    linkOut.replaceChildren(el('div',{className:'v47-result-box'},[
      el('strong',{textContent:'Ссылка готова к проверке'}),
      el('p',{textContent:'Цена и продавец ещё не проверены.'}), b
    ]));
  }

  /* P0-C: Pre-purchase risk report (standalone value, anti-false-clean) */
  const STATUS_META = {
    RISK_FOUND: { cls: 'v47-badge--risk', text: 'RISK_FOUND · Обнаружен риск' },
    NEEDS_MANUAL_REVIEW: { cls: 'v47-badge--review', text: 'NEEDS_MANUAL_REVIEW · Нужна ручная сверка' },
    NO_MATCH_FOUND: { cls: 'v47-badge--nomatch', text: 'NO_MATCH_FOUND · Записей не найдено (не гарантия)' },
    UNAVAILABLE: { cls: 'v47-badge--unavailable', text: 'UNAVAILABLE · Источник недоступен' },
    NOT_CHECKED: { cls: 'v47-badge--notchecked', text: 'NOT_CHECKED · Не проверялось' }
  };

  async function runRiskCheck() {
    dismissFocusedInput();
    const id = verId.value.trim(), inn = verInn.value.trim();
    const b = el('button',{type:'button',className:'v46-btn v46-btn--primary',textContent:'Подготовить запрос'});
    b.addEventListener('click',()=>prefillIntake(['Проверка имущества',id,inn].filter(Boolean).join(' · '),Boolean(id),false));
    verOut.replaceChildren(el('div',{className:'v47-result-box'},[
      el('strong',{textContent:'Перед покупкой'}),
      el('ul',{},['Проверить документы и право собственности','Проверить ограничения и залоги','Сверить состояние и цену'].map(x=>el('li',{textContent:x}))),
      el('p',{textContent:'Это список для проверки, не результат проверки реестров.'}),b
    ]));
  }

  /* P0-D / P1-4: Reverse affordability search via V45 annual-markup math */
  function runBudgetSearch() {
    dismissFocusedInput();
    track('form_start', 'budget', {});
    saveHistoryState();
    const monthly = Math.max(10000, Number(String(budMonthly.value).replace(/\D/g, '')) || 180000);
    const advance = Math.max(0, Number(String(budAdvance.value).replace(/\D/g, '')) || 1000000);
    const term = Math.max(1, Math.min(84, Number(budTerm.value) || 36));
    const rate = Math.max(1, Math.min(100, Number(budRate.value) || 8));

    const factor = 1 + (rate / 100) * (term / 12);
    const maxPriceRaw = Math.floor((advance + monthly * term) / factor);
    const maxPriceClamped = Math.max(500000, Math.min(150000000, maxPriceRaw));
    const calcHash = `#calc=v3,${maxPriceClamped},${Math.min(Math.floor(maxPriceClamped * 0.49), advance)},${term},4,${rate}`;

    const affordable = store
      ? store.allItems().filter(x => x.kind === "reference" && Number.isFinite(x.priceRub) && x.priceRub <= maxPriceClamped).slice(0, 4)
      : [];

    const toIntakeBtn = el('button', { type: 'button', className: 'v46-btn v46-btn--primary', textContent: 'Подобрать предложения в этот бюджет' });
    toIntakeBtn.addEventListener('click', () => {
      prefillIntake(`Бюджет до ${formatRub(maxPriceClamped)} (платёж ~${formatRub(monthly)}/мес, аванс ${formatRub(advance)}, ${term} мес.)`, false, false);
    });

    budOut.replaceChildren(
      el('div', { className: 'v47-result-box' }, [
        el('strong', { id: 'de-bud-max-price', textContent: `Ориентировочный бюджет имущества: до ${formatRub(maxPriceClamped)}` }),
        el('p', { textContent: `Параметры: платёж ~${formatRub(monthly)}/мес, аванс ${formatRub(advance)}, срок ${term} мес., удорожание ${rate}% в год от полной цены. Это ориентир расчёта, не одобрение финансирования.` }),
        affordable.length
          ? el('div', { className: 'v47-option-list' }, affordable.map(a =>
              el('article', { className: 'v47-option-card' }, [
                el('span', { className: 'v46-pill v46-pill--test', textContent: a.provenanceLabel }),
                el('h4', { textContent: a.model }),
                el('strong', { textContent: store.formatRub(a.priceRub) }),
                el('a', { className: 'v46-btn', href: store.buildCalcUrl(a), textContent: 'Рассчитать' })
              ])
            ))
          : el('p', { textContent: '' }),
        el('div', { className: 'v46-tray-buttons' }, [
          el('a', { className: 'v46-btn v46-btn--primary', href: `/index.html${calcHash}`, textContent: 'Открыть калькулятор' }),
          el('a', { className: 'v46-btn', href: '/leasing-holding-demo-20261216/offer-compare.html', textContent: 'Сравнить 4 продукта финансирования' }),
          toIntakeBtn
        ])
      ])
    );
    track('value_delivered', 'budget', { max_price: maxPriceClamped });
    setLifecycle('comparison');
  }

  /* P1 Hooks: Repossessed list, TCO, Watchlist, Trade-in */
  function renderReturnedPreview() {
    const box = byId('de-p1-returned');
    if (!box || !store) return;
    const usedItems = store.allItems().filter(x => x.condition === 'used' || x.category === 'return');
    box.replaceChildren(
      el('p', { textContent: 'По данным рынка (в т.ч. обзоров «Эксперт РА»), свыше 60% стоков изъятого имущества лизинговых компаний приходится на грузовой транспорт и спецтехнику. Официальные стоки ЛК часто прозрачнее по НДС и обременениям, чем частные классифайды, но наличие и состояние проверяются на площадке до сделки.' }),
      el('div', { className: 'v47-option-list' }, usedItems.map(it =>
        el('article', { className: 'v47-option-card' }, [
          el('span', { className: 'v46-pill v46-pill--test', textContent: it.provenanceLabel }),
          el('h4', { textContent: it.model }),
          el('p', { textContent: `${it.variant} · ${it.availability}` }),
          el('strong', { textContent: store.formatRub(it.priceRub) })
        ])
      ))
    );
  }

  function runTco() {
    const price = Math.max(500000, Number(String(byId('de-p1-tco-price').value).replace(/\D/g, '')) || 10000000);
    const hours = Math.max(100, Number(byId('de-p1-tco-hours').value) || 2000);
    const revPerHr = Math.max(0, Number(byId('de-p1-tco-rev').value) || 4500);
    const svcYear = Math.max(0, Number(byId('de-p1-tco-svc').value) || 950000);
    const grossYear = hours * revPerHr;
    const netYear = grossYear - svcYear;
    const paybackMonths = netYear > 0 ? Math.ceil((price / netYear) * 12) : null;
    byId('de-p1-tco-out').replaceChildren(
      el('div', { className: 'v47-result-box' }, [
        el('strong', { textContent: paybackMonths ? `Ориентир простой окупаемости: ~${paybackMonths} мес.` : 'При заданных параметрах годовая выручка не покрывает сервис.' }),
        el('p', { textContent: `Выручка в год: ${formatRub(grossYear)} · Сервис/расходники/простой: ${formatRub(svcYear)} · Чистый вклад до финансирования: ${formatRub(netYear)}.` }),
        el('p', { className: 'v47-domain-meta', textContent: 'Упрощённая оценка по явным допущениям без учёта налогов; для сложного производственного оборудования требуется экспертная проработка.' })
      ])
    );
  }

  function readWatchlist() {
    try {
      const raw = localStorage.getItem(WATCHLIST_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function writeWatchlist(list) {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list.slice(0, 10)));
    } catch {}
  }

  function renderWatchlist() {
    const ul = byId('de-wl-list');
    if (!ul) return;
    const list = readWatchlist();
    ul.replaceChildren();
    if (!list.length) {
      ul.append(el('li', { textContent: 'Активных подписок нет.' }));
      return;
    }
    for (const item of list) {
      const unsub = el('button', { type: 'button', className: 'v46-btn', textContent: 'Отписаться' });
      unsub.addEventListener('click', () => {
        const next = readWatchlist().filter(x => x.id !== item.id);
        writeWatchlist(next);
        renderWatchlist();
        track('consent_withdrawn', 'watchlist', { watchlist_id: item.id });
      });
      ul.append(el('li', { 'data-wl-id': item.id }, [
        el('span', { textContent: `${item.categoryLabel}: «${item.query}» (до ${item.budget ? formatRub(item.budget) : 'любой цены'}) · ${item.cadence}` }),
        unsub
      ]));
    }
  }

  function saveWatchlistItem() {
    const cat = byId('de-wl-cat');
    const q = byId('de-wl-query').value.trim();
    const budget = Number(String(byId('de-wl-budget').value).replace(/\D/g, '')) || null;
    if (q.length < 2) {
      byId('de-wl-status').textContent = 'Укажите модель или параметры для отслеживания (от 2 символов).';
      return;
    }
    const normKey = `${cat.value}:${q.toLowerCase()}`;
    const list = readWatchlist();
    if (list.some(x => x.normKey === normKey)) {
      byId('de-wl-status').textContent = 'Такое наблюдение уже активно (дубликат отклонён).';
      return;
    }
    list.unshift({
      id: 'wl-' + Date.now().toString(36),
      normKey,
      category: cat.value,
      categoryLabel: cat.options[cat.selectedIndex]?.textContent || cat.value,
      query: q,
      budget,
      cadence: 'еженедельно (без спама)'
    });
    writeWatchlist(list);
    renderWatchlist();
    byId('de-wl-status').textContent = 'Наблюдение сохранено локально; вы можете отписаться в один клик.';
    track('watchlist_saved', 'watchlist', { category: cat.value });
  }

  function runTradeIn() {
    const curVal = Math.max(0, Number(String(byId('de-ti-cur').value).replace(/\D/g, '')) || 3200000);
    const newVal = Math.max(500000, Number(String(byId('de-ti-new').value).replace(/\D/g, '')) || 11000000);
    const gap = Math.max(0, newVal - curVal);
    byId('de-ti-out').replaceChildren(
      el('div', { className: 'v47-result-box' }, [
        el('strong', { textContent: `Ориентировочная доплата / сумма к финансированию: ${formatRub(gap)}` }),
        el('p', { textContent: `Текущий актив (оценочно): ${formatRub(curVal)} → Новый актив: ${formatRub(newVal)}. Обратный выкуп и оценка трейд-ин не гарантируются и оформляются отдельным партнёрским сервисом.` })
      ])
    );
  }

  /* Unified Consented Request & Lifecycle API */
  let currentSession = null;
  let pendingIntakeBody = null;

  function refreshIntakeBtn() {
    reqSubmit.disabled = reqAsset.value.trim().length < 2 || !reqContact.value.trim() || !reqConsentSearch.checked;
  }

  async function submitIntake(e) {
    e.preventDefault();
    if (reqSubmit.disabled) return;
    if (document.documentElement.dataset.lhPreview === 'rc10') {
      const draft = ['Подбор имущества', reqAsset.value.trim(),
        reqConsentFinance.checked ? 'Подобрать финансирование' : '',
        reqConsentRfq.checked ? 'Разрешаю запросить предложения у поставщиков' : ''].filter(Boolean).join('\n');
      const area=el('textarea',{readonly:'',rows:'5','aria-label':'Текст запроса'});area.value=draft;
      const b=el('button',{type:'button',className:'v46-btn',textContent:'Скопировать'});
      b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(draft);b.textContent='Скопировано'}catch{area.focus();area.select()}});
      reqStatus.replaceChildren(el('div',{className:'v47-result-box'},[el('strong',{textContent:'Запрос подготовлен'}),el('p',{textContent:'Не отправлен. Скопируйте текст.'}),area,b]));
      return;
    }

    const assetText = reqAsset.value.trim();
    const contactVal = reqContact.value.trim();
    const email = contactVal.includes('@') ? contactVal : '';
    const phone = email ? '' : contactVal;
    const financeOptIn = reqConsentFinance.checked;
    const outboundOptIn = reqConsentRfq.checked;

    track('consent_granted', activeIntent, { finance_opt_in: financeOptIn, outbound_rfq_opt_in: outboundOptIn });
    if (financeOptIn) track('finance_opt_in', activeIntent, {});

    reqSubmit.disabled = true;
    reqStatus.replaceChildren(el('p', { textContent: 'Проверяем защищённый канал приёма…' }));

    const intakeTimeoutMs = resolveDemandTimeoutMs('demand_timeout_ms', 10000);
    const intakeBase = safeSameOriginPath(root.dataset.intakeEndpoint, '/asset-request/api/');
    const intakePostUrl = `${intakeBase}${resolveIntakeModeQuery()}`;

    try {
      if (!currentSession || currentSession.state === 'withdrawn') {
        const readRes = await fetchWithTimeout(intakeBase, { method: 'GET' }, intakeTimeoutMs);
        const ct = readRes.headers.get('content-type') || '';
        const sess = readRes.ok && /^application\/json/i.test(ct) ? await readRes.json() : null;
        if (sess?.state === 'ready' && sess.request_key && sess.csrf) {
          currentSession = sess;
        }
      }

      if (currentSession?.request_key && currentSession?.csrf) {
        if (!pendingIntakeBody) {
          pendingIntakeBody = {
            request_key: currentSession.request_key,
            asset: assetText,
            phone,
            email,
            consent: 'on',
            intent: activeIntent,
            finance_opt_in: financeOptIn ? '1' : '0',
            outbound_rfq_opt_in: outboundOptIn ? '1' : '0',
            has_identifier: reqAsset.dataset.hasId || '0',
            has_url: reqAsset.dataset.hasUrl || '0',
            website: ''
          };
        }
        const postRes = await fetchWithTimeout(intakePostUrl, {
          method: 'POST',
          headers: { 'X-CSRFToken': currentSession.csrf },
          body: new URLSearchParams(pendingIntakeBody)
        }, intakeTimeoutMs);
        const ctPost = postRes.headers.get('content-type') || '';
        const receipt = postRes.ok && /^application\/json/i.test(ctPost) ? await postRes.json() : null;
        if (receipt?.state === 'received' && receipt.id) {
          currentSession = { ...currentSession, ...receipt };
          pendingIntakeBody = null;
          reqNew.hidden = false;
          reqWithdraw.hidden = false;
          setLifecycle(financeOptIn ? 'optional_finance' : 'received');
          if (receipt.duplicate) {
            track('duplicate_prevented', activeIntent, { finance_opt_in: financeOptIn });
          } else {
            track('request_received', activeIntent, { finance_opt_in: financeOptIn, outbound_rfq_opt_in: outboundOptIn });
          }
          reqStatus.replaceChildren(el('div', { className: 'v46-receipt-box', 'data-intake-state': 'received' }, [
            el('strong', { textContent: receipt.duplicate ? `Повторная отправка предотвращена — активна заявка № ${receipt.id}` : `Запрос принят (локальный тестовый контур): № ${receipt.id}` }),
            el('p', { textContent: `Направление: ${activeIntent} · Финансирование: ${financeOptIn ? 'согласие дано' : 'не запрашивалось'} · Исходящий RFQ поставщикам: ${outboundOptIn ? 'разрешён' : 'без рассылки'}.` })
          ]));
          refreshIntakeBtn();
          return;
        }
        if (postRes.status === 429) {
          reqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-intake-state': 'rate_limited' }, [
            el('strong', { textContent: 'Превышен лимит отправок (HTTP 429)' }),
            el('p', { textContent: 'Повторите попытку позже; ключ идемпотентности сохранён.' })
          ]));
          refreshIntakeBtn();
          return;
        }
        if (postRes.status === 403) {
          currentSession = null;
          pendingIntakeBody = null;
          reqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-intake-state': 'session_expired' }, [
            el('strong', { textContent: 'Защищённая сессия истекла (HTTP 403)' }),
            el('p', { textContent: 'Повторная отправка создаст новую защищённую сессию после проверки формы.' })
          ]));
          refreshIntakeBtn();
          return;
        }
        if (postRes.status === 400 || postRes.status === 409) {
          pendingIntakeBody = null;
          reqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-intake-state': postRes.status === 409 ? 'conflict' : 'validation_error' }, [
            el('strong', { textContent: postRes.status === 409 ? 'Возможный дубль заявки (HTTP 409)' : 'Проверьте параметры формы (HTTP 400)' }),
            el('p', { textContent: 'Исправьте данные и повторите отправку.' })
          ]));
          refreshIntakeBtn();
          return;
        }
        reqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-intake-state': 'retry_pending' }, [
          el('strong', { textContent: `Сервер временно не подтвердил приём (HTTP ${postRes.status})` }),
          el('p', { textContent: 'Нажмите «Отправить» повторно: запрос уйдёт с тем же request_key без создания дубля.' })
        ]));
        refreshIntakeBtn();
        return;
      }
    } catch (err) {
      if (currentSession?.request_key && pendingIntakeBody) {
        const msg = err && err.name === 'AbortError'
          ? `Превышен таймаут ожидания (${intakeTimeoutMs} мс).`
          : 'Связь с сервером прервалась.';
        reqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-intake-state': 'retry_pending' }, [
          el('strong', { textContent: `${msg} Квитанция не подтверждена` }),
          el('p', { textContent: 'Нажмите отправку повторно с теми же данными — используется прежний ключ идемпотентности request_key.' })
        ]));
        refreshIntakeBtn();
        return;
      }
    }

    const summary = `Запрос (${activeIntent}): ${assetText}. Финансирование: ${financeOptIn ? 'да' : 'нет'}. Контакт: ${contactVal}.`;
    const copyBtn = el('button', { type: 'button', className: 'v46-btn', textContent: 'Скопировать черновик' });
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summary);
        copyBtn.textContent = 'Скопировано';
      } catch {
        copyBtn.textContent = 'Скопируйте текст вручную';
      }
    });
    reqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-intake-state': 'offline_fallback' }, [
      el('strong', { textContent: 'Статический режим предпросмотра: сервер приёма не подключён' }),
      el('p', { textContent: 'Отправка не имитируется. Вы можете скопировать готовый текст запроса.' }),
      el('p', { textContent: summary }),
      copyBtn
    ]));
    refreshIntakeBtn();
  }

  async function withdrawConsent() {
    let serverConfirmed = false;
    const intakeTimeoutMs = resolveDemandTimeoutMs('demand_timeout_ms', 10000);
    const intakeBase = safeSameOriginPath(root.dataset.intakeEndpoint, '/asset-request/api/');
    if (currentSession?.request_key && currentSession?.csrf) {
      try {
        const wRes = await fetchWithTimeout(intakeBase, {
          method: 'POST',
          headers: { 'X-CSRFToken': currentSession.csrf },
          body: new URLSearchParams({
            action: 'withdraw',
            request_key: currentSession.request_key
          })
        }, intakeTimeoutMs);
        serverConfirmed = Boolean(wRes.ok);
      } catch {}
    }
    currentSession = null;
    pendingIntakeBody = null;
    intakeForm.reset();
    reqNew.hidden = true;
    reqWithdraw.hidden = true;
    setLifecycle('draft');
    refreshIntakeBtn();
    track('consent_withdrawn', activeIntent, { server_confirmed: serverConfirmed });
    reqStatus.replaceChildren(el('div', {
      className: 'v46-offline-box',
      'data-withdraw-state': serverConfirmed ? 'server_confirmed' : 'local_only'
    }, [
      el('strong', { textContent: 'Согласие отозвано, черновик очищен' }),
      el('p', { textContent: serverConfirmed
        ? 'Отзыв зафиксирован на сервере и контактные данные удалены из формы.'
        : 'Контактные данные удалены локально; сервер не подтвердил отзыв в оффлайн-режиме.' })
    ]));
  }

  async function startNewIntake() {
    currentSession = null;
    pendingIntakeBody = null;
    intakeForm.reset();
    reqNew.hidden = true;
    reqWithdraw.hidden = true;
    setLifecycle('draft');
    reqStatus.replaceChildren();
    refreshIntakeBtn();
  }

  /* Dismiss mobile virtual keyboard on Enter/Done in non-form intent panel inputs */
  root.querySelectorAll('#panel-find input, #panel-link input, #panel-verify input, #panel-budget input').forEach(inp => {
    if (inp.type === 'checkbox' || inp.type === 'radio' || inp.type === 'date') return;
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        inp.blur();
      }
    });
  });

  /* Bind actions */
  findRun.addEventListener('click', runFindReport);
  linkRun.addEventListener('click', runLinkAnalysis);
  verRun.addEventListener('click', runRiskCheck);
  budRun.addEventListener('click', runBudgetSearch);
  byId('de-p1-tco-run').addEventListener('click', runTco);
  byId('de-wl-save').addEventListener('click', saveWatchlistItem);
  byId('de-ti-run').addEventListener('click', runTradeIn);

  [reqAsset, reqContact, reqConsentSearch].forEach(c => {
    c.addEventListener('input', refreshIntakeBtn);
    c.addEventListener('change', refreshIntakeBtn);
  });
  intakeForm.addEventListener('submit', submitIntake);
  reqWithdraw.addEventListener('click', withdrawConsent);
  reqNew.addEventListener('click', startNewIntake);

  window.addEventListener('pageshow', () => {
    restoreHistoryState();
  });

  restoreHistoryState();
  renderReturnedPreview();
  renderWatchlist();
  refreshIntakeBtn();
  flags?.apply(document);
})();
