/* Contract-aligned Financing Product Comparison (radar.financing.client.v1) — no duplicated XIRR engine */
(() => {
  'use strict';

  const container = document.getElementById('v46-financing-products');
  if (!container) return;

  /* Product definitions aligned verbatim with radar/financing_compare_v1.py PRODUCTS & CLIENT_* maps */
  const PRODUCTS = [
    {
      key: 'leasing',
      icon: 'finance',
      label: 'Лизинг',
      ownership: 'Имущество принадлежит лизингодателю до выкупа',
      revolving: false,
      rateConvention: 'Удорожание в год от полной стоимости (или XIRR по подтверждённому графику с датами)',
      summary: 'Классическое приобретение авто, техники, оборудования или недвижимости с поэтапной оплатой и правом выкупа.'
    },
    {
      key: 'advance_financing',
      icon: 'advance',
      label: 'Авансовое финансирование',
      ownership: 'Имущество принадлежит покупателю (отдельный продукт RADAR)',
      revolving: false,
      rateConvention: 'Оффлайн-сравнение только по подтверждённым датированным графикам поставщика/кредитора',
      summary: 'Отдельный продукт финансирования аванса по контракту/поставке; не является обычным авансом лизинга, кредитом или овердрафтом. Коммерческие условия и доступность зависят от подтверждённых источников.',
      highlight: true
    },
    {
      key: 'business_credit',
      icon: 'credit',
      label: 'Кредит для бизнеса',
      ownership: 'Имущество принадлежит покупателю',
      revolving: false,
      rateConvention: 'Банковская ставка / XIRR по подтверждённому графику платежей (не путать с годовым удорожанием лизинга)',
      summary: 'Целевой или оборотный банковский кредит с правом собственности у заёмщика с момента покупки.'
    },
    {
      key: 'overdraft',
      icon: 'overdraft',
      label: 'Овердрафт',
      ownership: 'Имущество принадлежит покупателю',
      revolving: true,
      rateConvention: 'Возобновляемый лимит: без подтверждённого сценария выборки ставка помечается как не вычисляемая',
      summary: 'Краткосрочный возобновляемый лимит на расчётный счёт для закрытия кассовых разрывов; требует явного лимита.'
    }
  ];

  const STATUS_BADGES = [
    'Срок действия предложения: проверяется (valid_until >= as_of)',
    'Соответствие критериям по умолчанию: не оценено (not_assessed)',
    'Одобрение по умолчанию: решение финансовой организации не получено (none)'
  ];

  const OFFLINE_CONTRACT_FIXTURE = {
    schema: 'radar.financing.client.v1',
    report_id: 'rep-static-fixture-20261213',
    as_of: '2026-12-13',
    acquisition: { asset_price: '10000000.00', currency: 'RUB', as_of: '2026-12-13' },
    offers: [
      {
        ref: 'offer-ref-leasing-01',
        product: 'Лизинг',
        ownership: 'Имущество принадлежит лизингодателю до выкупа',
        lender: 'Тестовый лизингодатель (пример)',
        currency: 'RUB',
        principal: '8000000.00',
        total_payments: '9920000.00',
        finance_charge: '1920000.00',
        implied_rate_pct: '14.8200',
        rate_status: 'Эффективная годовая ставка (не ПСК)',
        valid_until: '2026-12-31',
        status: 'Расчёт действителен',
        eligibility: 'Соответствие критериям не оценено',
        approval: 'Решение финансовой организации не получено',
        vat_basis: 'С НДС 22%',
        schedule: []
      },
      {
        ref: 'offer-ref-advance-02',
        product: 'Авансовое финансирование',
        ownership: 'Имущество принадлежит покупателю',
        lender: 'Тестовый провайдер аванса (пример)',
        currency: 'RUB',
        principal: '2000000.00',
        total_payments: '2180000.00',
        finance_charge: '180000.00',
        implied_rate_pct: '18.1400',
        rate_status: 'Эффективная годовая ставка (не ПСК)',
        valid_until: '2026-12-30',
        status: 'Расчёт действителен',
        eligibility: 'Соответствие критериям не оценено',
        approval: 'Решение финансовой организации не получено',
        vat_basis: 'Без НДС (пример контракта)',
        schedule: []
      },
      {
        ref: 'offer-ref-credit-03',
        product: 'Кредит для бизнеса',
        ownership: 'Имущество принадлежит покупателю',
        lender: 'Тестовый банк (пример)',
        currency: 'RUB',
        principal: '8000000.00',
        total_payments: '10400000.00',
        finance_charge: '2400000.00',
        implied_rate_pct: '19.5000',
        rate_status: 'Эффективная годовая ставка (не ПСК)',
        valid_until: '2026-12-01',
        status: 'Срок действия предложения истёк',
        eligibility: 'Соответствие критериям не оценено',
        approval: 'Решение финансовой организации не получено',
        vat_basis: 'Не применимо (кредит)',
        schedule: []
      },
      {
        ref: 'offer-ref-overdraft-04',
        product: 'Овердрафт',
        ownership: 'Имущество принадлежит покупателю',
        lender: 'Тестовый расчётный банк (пример)',
        currency: 'RUB',
        principal: null,
        total_payments: null,
        finance_charge: null,
        implied_rate_pct: null,
        rate_status: 'Ставка не рассчитана',
        valid_until: '2026-12-31',
        status: 'Расчёт невозможен без графика',
        eligibility: 'Соответствие критериям не оценено',
        approval: 'Решение финансовой организации не получено',
        vat_basis: 'Не применимо (возобновляемый лимит)',
        schedule: []
      }
    ],
    best_ref: null,
    ranking_note: 'principal_differs_not_ranked',
    rate_convention: 'Actual/365 fixed; effective annual rate; not APR/ПСК',
    disclaimer: 'Учебный локальный пример контракта radar.financing.client.v1; не является офертой или одобрением.'
  };

  const TOP_KEYS = new Set(['schema', 'report_id', 'as_of', 'acquisition', 'offers', 'best_ref', 'ranking_note', 'rate_convention', 'disclaimer']);
  const ACQ_KEYS = new Set(['asset_price', 'currency', 'as_of']);
  const OFFER_KEYS = new Set([
    'ref', 'product', 'ownership', 'lender', 'currency', 'principal',
    'total_payments', 'finance_charge', 'implied_rate_pct', 'rate_status',
    'valid_until', 'status', 'eligibility', 'approval', 'vat_basis', 'schedule'
  ]);
  const FORBIDDEN_INTERNAL_KEYS = new Set([
    'commission', 'notes_internal', 'source', 'offer_id',
    'irr_roots_pct', 'eligibility_detail', 'lender_stated_rate_pct', 'source_url'
  ]);

  function validateFinancingClientPayload(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, reason: 'invalid', message: 'Ответ контракта не является объектом JSON.' };
    }
    if (data.schema !== 'radar.financing.client.v1') {
      return { ok: false, reason: 'invalid', message: 'Несовместимая схема ответа (ожидается radar.financing.client.v1).' };
    }
    for (const k of Object.keys(data)) {
      if (!TOP_KEYS.has(k)) {
        return {
          ok: false,
          reason: FORBIDDEN_INTERNAL_KEYS.has(k) ? 'leaky' : 'invalid',
          message: `Ответ содержит неразрешённое поле (${k}) и отклонён политикой allowlist.`
        };
      }
    }
    for (const req of TOP_KEYS) {
      if (!Object.hasOwn(data, req)) {
        return { ok: false, reason: 'invalid', message: `Отсутствует обязательное поле ${req}.` };
      }
    }
    const acq = data.acquisition;
    if (!acq || typeof acq !== 'object' || Array.isArray(acq)) {
      return { ok: false, reason: 'invalid', message: 'Некорректный блок acquisition.' };
    }
    for (const k of Object.keys(acq)) {
      if (!ACQ_KEYS.has(k)) {
        return { ok: false, reason: 'leaky', message: `Неразрешённое поле в acquisition (${k}).` };
      }
    }
    if (!Array.isArray(data.offers)) {
      return { ok: false, reason: 'invalid', message: 'Список предложений offers отсутствует.' };
    }
    for (const o of data.offers) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) {
        return { ok: false, reason: 'invalid', message: 'Некорректный элемент в offers.' };
      }
      for (const k of Object.keys(o)) {
        if (FORBIDDEN_INTERNAL_KEYS.has(k) || !OFFER_KEYS.has(k)) {
          return {
            ok: false,
            reason: FORBIDDEN_INTERNAL_KEYS.has(k) ? 'leaky' : 'invalid',
            message: `Ответ содержит внутреннее или неразрешённое поле предложения (${k}) и отклонён.`
          };
        }
      }
      for (const req of OFFER_KEYS) {
        if (!Object.hasOwn(o, req)) {
          return { ok: false, reason: 'invalid', message: `Отсутствует обязательное поле предложения: ${req}.` };
        }
      }
      if (!Array.isArray(o.schedule)) {
        return { ok: false, reason: 'invalid', message: 'Отсутствует массив schedule.' };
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

  function formatMoney(val) {
    if (val === null || val === undefined || val === '') return '—';
    const num = Number(val);
    if (!Number.isFinite(num)) return String(val);
    return num.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ₽';
  }

  function buildProductCards() {
    const grid = document.createElement('div');
    grid.className = 'v46-fin-cards';

    for (const p of PRODUCTS) {
      const card = document.createElement('article');
      card.className = 'v46-fin-card' + (p.highlight ? ' v46-fin-card--highlight' : '');
      card.setAttribute('data-product-key', p.key);

      const h3 = document.createElement('h3');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'v46-icon');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '/leasing-holding-demo-20261216/art/v46-icons.svg#' + p.icon);
      svg.appendChild(use);
      h3.append(svg, document.createTextNode(p.label));

      const tag = el('span', { className: 'v46-fin-tag', textContent: p.revolving ? 'Возобновляемый лимит' : 'Фиксированный график' });
      const desc = el('p', { textContent: p.summary });

      const dl = el('dl', { className: 'lh-compare-list' });
      for (const [dtText, ddText] of [
        ['Право собственности', p.ownership],
        ['База расчёта', p.rateConvention]
      ]) {
        dl.append(el('div', {}, [el('dt', { textContent: dtText }), el('dd', { textContent: ddText })]));
      }

      card.append(h3, tag, desc, dl);
      grid.append(card);
    }
    return grid;
  }

  function buildProjectionBlock(payload, sourceLabel, contractState = 'offline', contractNotice = '') {
    const section = el('section', { id: 'v46-fin-projection', className: 'v46-panel', 'aria-labelledby': 'v46-proj-title' });
    const acq = payload.acquisition || {};
    const offers = Array.isArray(payload.offers) ? payload.offers : [];

    section.append(
      el('div', { className: 'v46-toolbar' }, [
        el('h3', { id: 'v46-proj-title', textContent: 'Учебная проекция сравнения источников (radar.financing.client.v1)' }),
        el('span', { className: 'v46-pill v46-pill--test', textContent: sourceLabel })
      ])
    );

    if (contractNotice) {
      section.append(
        el('div', {
          id: 'v46-contract-status',
          className: 'v46-offline-box',
          role: 'status',
          'aria-live': 'polite',
          'data-contract-state': contractState,
          textContent: contractNotice
        })
      );
    }

    section.append(
      el('p', {
        className: 'v46-fin-acq',
        textContent: `Приобретение имущества (отдельный блок от финансирования): ${formatMoney(acq.asset_price)} (${acq.currency || 'RUB'}, дата оценки ${acq.as_of || payload.as_of}).`
      })
    );

    const thead = el('thead', {}, [
      el('tr', {}, [
        'Продукт', 'Основная сумма', 'Всего выплат', 'Стоимость финансирования',
        'Эфф. ставка / статус', 'Срок действия', 'Статус и решение'
      ].map(h => el('th', { scope: 'col', textContent: h })))
    ]);

    const tbody = el('tbody');
    for (const o of offers) {
      const rateCell = o.implied_rate_pct
        ? `${Number(o.implied_rate_pct).toLocaleString('ru-RU', { maximumFractionDigits: 2 })}% (${o.rate_status})`
        : o.rate_status || '—';
      tbody.append(el('tr', { 'data-offer-ref': o.ref }, [
        el('td', {}, [
          el('strong', { textContent: o.product }),
          el('div', { className: 'muted', textContent: `${o.ownership} · ${o.vat_basis || 'НДС не указан'}` })
        ]),
        el('td', { textContent: formatMoney(o.principal) }),
        el('td', { textContent: formatMoney(o.total_payments) }),
        el('td', { textContent: formatMoney(o.finance_charge) }),
        el('td', { textContent: rateCell }),
        el('td', { textContent: o.valid_until || 'Не указан' }),
        el('td', {}, [
          el('div', { textContent: o.status }),
          el('div', { className: 'muted', textContent: `${o.eligibility}; ${o.approval}` })
        ])
      ]));
    }

    section.append(
      el('div', { className: 'v46-compare-table-wrap' }, [
        el('table', { className: 'v46-compare-table' }, [thead, tbody])
      ]),
      el('p', {
        className: 'muted',
        textContent: `${payload.disclaimer || ''} База ставки: ${payload.rate_convention || '—'} (report_id: ${payload.report_id}, ranking_note: ${payload.ranking_note})`
      })
    );
    return section;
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

  function isAllOffersStale(payload) {
    if (!payload || !/^\d{4}-\d{2}-\d{2}$/.test(String(payload.as_of || '')) || !Array.isArray(payload.offers)) {
      return false;
    }
    const dated = payload.offers.filter(o => o && /^\d{4}-\d{2}-\d{2}$/.test(String(o.valid_until || '')));
    return dated.length > 0 && dated.every(o => o.valid_until < payload.as_of);
  }

  function renderAll(payload, sourceLabel, contractState = 'offline', contractNotice = '', retryHandler = null) {
    const grid = buildProductCards();
    const projection = buildProjectionBlock(payload, sourceLabel, contractState, contractNotice);
    if (typeof retryHandler === 'function') {
      const statusBox = projection.querySelector('#v46-contract-status');
      if (statusBox) {
        const retryBtn = el('button', {
          type: 'button',
          id: 'v46-contract-retry',
          className: 'v46-btn',
          textContent: 'Повторить запрос к API'
        });
        retryBtn.style.marginTop = '8px';
        retryBtn.style.display = 'block';
        retryBtn.addEventListener('click', retryHandler);
        statusBox.append(retryBtn);
      }
    }

    const note = document.createElement('div');
    note.className = 'v46-offline-box';
    const strong = document.createElement('strong');
    strong.textContent = 'Контракт radar.financing.client.v1 (оценка только по источникам):';
    const ul = document.createElement('ul');
    for (const text of STATUS_BADGES) {
      ul.append(el('li', { textContent: text }));
    }
    const warn = el('p', {
      textContent: 'Оценки по годовому удорожанию в калькуляторе отделены от банковских ставок и не являются обещанием финансирования или офертой.'
    });
    note.append(strong, ul, warn);

    const ruChecklist = el('section', { id: 'v47-ru-leasing-checklist', className: 'v46-panel', 'aria-labelledby': 'v47-ru-chk-title' }, [
      el('h3', { id: 'v47-ru-chk-title', textContent: 'Что проверить в Правилах лизинга РФ до подписания договора' }),
      el('p', { textContent: 'Ключевые причины переплат и споров по отзывам и судебной практике бизнеса в РФ (2024–2026):' }),
      el('ul', {}, [
        el('li', { textContent: 'КАСКО и навязанная СК: сверьте тариф с открытым рынком (исключите наценку в 1,5–3 раза и безакцептное списание за автопролонгацию).' }),
        el('li', { textContent: 'Досрочный выкуп: требуйте письменную формулу пересчёта остатка в договоре (без удержания всех будущих процентов за неиспользованный срок).' }),
        el('li', { textContent: 'Скрытые комиссии в Правилах лизинга: плата за изменение графика, перенаём (цессию), администрирование и платные GPS-подписки.' }),
        el('li', { textContent: 'Сальдо встречных обязательств при расторжении: проверьте порядок независимой оценки изъятого имущества, чтобы избежать заниженной реализации.' })
      ])
    ]);

    container.replaceChildren(grid, projection, note, ruChecklist);
  }

  renderAll(
    OFFLINE_CONTRACT_FIXTURE,
    'Локальный синтетический пример (оффлайн)',
    'offline',
    'Статический оффлайн-пример контракта radar.financing.client.v1 (живой API FinMath/RADAR не подключён).'
  );

  try {
    const params = new URLSearchParams(location.search);
    const hasConfiguredEndpoint = Boolean(container.dataset.apiEndpoint);
    if (params.get('live_contract') === '1' || hasConfiguredEndpoint) {
      const baseEndpoint = resolveSameOriginEndpoint(container.dataset.apiEndpoint, '/api/v1/financing-compare-sample');
      const rawMode = params.get('contract_mode') || '';
      const mode = ['error', 'invalid', 'leaky', 'multiple_irr', 'slow', 'stale'].includes(rawMode) ? rawMode : '';
      const sep = baseEndpoint.includes('?') ? '&' : '?';
      const endpoint = mode ? `${baseEndpoint}${sep}mode=${mode}` : baseEndpoint;
      const timeoutMs = resolveTimeoutMs(container.dataset.timeoutMs, params.get('timeout_ms'), 8000);
      let activeController = null;

      const loadLiveContract = async () => {
        if (activeController) activeController.abort();
        const controller = new AbortController();
        activeController = controller;
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const r = await fetch(endpoint, {
            method: 'GET',
            cache: 'no-store',
            credentials: 'same-origin',
            redirect: 'error',
            signal: controller.signal
          });
          if (!r.ok) {
            renderAll(
              OFFLINE_CONTRACT_FIXTURE,
              'Оффлайн-резерв (ответ API отклонён)',
              'error',
              `Отказ интеграции (error): Сервис сравнения недоступен (HTTP ${r.status}). Отображается проверенный оффлайн-пример.`,
              loadLiveContract
            );
            return;
          }
          const data = await r.json();
          const verdict = validateFinancingClientPayload(data);
          if (!verdict.ok) {
            renderAll(
              OFFLINE_CONTRACT_FIXTURE,
              'Оффлайн-резерв (ответ API отклонён)',
              verdict.reason || 'invalid',
              `Отказ интеграции (${verdict.reason}): ${verdict.message} Отображается проверенный оффлайн-пример.`,
              loadLiveContract
            );
            return;
          }
          const staleAll = isAllOffersStale(data);
          renderAll(
            data,
            staleAll
              ? `Источник: ${baseEndpoint} (предложения устарели)`
              : `Источник: локальный тестовый API ${baseEndpoint}`,
            staleAll ? 'stale' : 'live',
            staleAll
              ? `Внимание (stale): все датированные предложения в ответе истекли относительно ${data.as_of} (report_id: ${data.report_id}). Требуется обновление расчётов.`
              : `Контракт radar.financing.client.v1 подтверждён (report_id: ${data.report_id}).`,
            staleAll ? loadLiveContract : null
          );
        } catch (err) {
          if (err && err.name === 'AbortError') {
            renderAll(
              OFFLINE_CONTRACT_FIXTURE,
              'Оффлайн-резерв (таймаут API)',
              'timeout',
              `Превышен таймаут ожидания API сравнения (${timeoutMs} мс). Отображается проверенный оффлайн-пример.`,
              loadLiveContract
            );
          } else {
            renderAll(
              OFFLINE_CONTRACT_FIXTURE,
              'Оффлайн-резерв (сеть/CSP недоступна)',
              'error',
              'Локальный API сравнения недоступен в текущем режиме. Отображается оффлайн-пример.',
              loadLiveContract
            );
          }
        } finally {
          clearTimeout(timer);
          if (activeController === controller) activeController = null;
        }
      };

      loadLiveContract();
    }
  } catch {}
})();
