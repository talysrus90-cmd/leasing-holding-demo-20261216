(function () {
  'use strict';

  var telemetry = window.LHDemandTelemetry || {
    track: function () { return null; }
  };

  var SEGMENT_FALLBACK = [
    { id: 'cars', title: 'Легковые автомобили' },
    { id: 'vans', title: 'Лёгкий коммерческий транспорт (LCV)' },
    { id: 'buses', title: 'Автобусы и пассажирский транспорт' },
    { id: 'trucks', title: 'Грузовые автомобили и тягачи' },
    { id: 'machines', title: 'Дорожно-строительная и карьерная техника' },
    { id: 'farm', title: 'Сельхозтехника и техника АПК' },
    { id: 'warehouse', title: 'Складская и подъемная техника' },
    { id: 'utilities', title: 'Коммунальная, дорожная и спецтехника' },
    { id: 'mining-oilgas', title: 'Нефтегазовое, буровое и горно-шахтное оборудование' },
    { id: 'equipment', title: 'Промышленное и станочное оборудование' },
    { id: 'energy', title: 'Энергетика, ДГУ, компрессоры и газопоршневые станции' },
    { id: 'compute', title: 'Серверы, СХД и ИТ-инфраструктура' },
    { id: 'medical', title: 'Медицинское и диагностическое оборудование' },
    { id: 'property', title: 'Коммерческая и промышленная недвижимость' },
    { id: 'rail', title: 'Железнодорожный подвижной состав и контейнеры' },
    { id: 'water', title: 'Морские, речные суда и портовая техника' },
    { id: 'aviation', title: 'Авиационная техника и БАС / БПЛА' }
  ];

  var SPECIAL_DOC_CHECKLIST = {
    cars: 'ЭПТС, ПТС (для б/у), спецификация комплектации, проверка по базам ФНП / ГИБДД',
    vans: 'ЭПТС, ОТТС / СБКТС, масса до/свыше 3.5 т, комплектация фургона / рефрижератора',
    buses: 'ОТТС, соответствие 220-ФЗ и требованиям ГЛОНАСС/тахографа, пассажировместимость',
    trucks: 'ЭПТС, ПТС, колёсная формула, нагрузка на ось, тахограф / ЭРА-ГЛОНАСС, история ТО',
    machines: 'ЭПСМ / ПСМ, наработка в моточасах, сертификат ЕАЭС ТР ТС 010/2011, акт дефектовки для б/у',
    farm: 'ЭПСМ / ПСМ, совместимость навесного оборудования, статус в реестре 719-ПП / Росагролизинг',
    warehouse: 'ПСМ / паспорт грузоподъёмного механизма, постановка на учёт Ростехнадзора (при необходимости), состояние АКБ',
    utilities: 'ЭПТС или ЭПСМ в зависимости от шасси, спецификация надстройки (вакуум, КДМ, бункер)',
    'mining-oilgas': 'Сертификаты ТР ТС 012/2011 (взрывозащита), разрешения Ростехнадзора, паспорт и шеф-монтаж',
    equipment: 'Декларация/сертификат ТР ТС 010/2011, схема фундамента/мощности, шеф-монтаж и ПНР в КП',
    energy: 'Паспорт энергоустановки, ТР ТС 004/010/020, класс шума, контейнеризация, условия ПНР',
    compute: 'Реестр Минпромторга (при требовании ИТ-импортозамещения), SLA вендора, серийные номера / ТТХ',
    medical: 'Действующее Регистрационное удостоверение (РУ) Росздравнадзора, декларация соответствия, сервис',
    property: 'Кадастровый номер, выписка ЕГРН, отсутствие арестов/обременений, выделенная электрическая мощность',
    rail: 'Номер модели в реестре ФАЖТ / клеймение ОВК, срок КР/ДР, остаточный ресурс КП и рамы',
    water: 'Классификационное свидетельство РМРС или РКО (бывш. РРР), акт освидетельствования корпуса и ГД',
    aviation: 'Сертификат типа / СЛГ Росавиации, для БАС — регистрация в системе учёта БВС, ресурс агрегатов'
  };

  function getTaxonomyList() {
    var store = window.LHMarketplaceStore;
    if (store && Array.isArray(store.TAXONOMY) && store.TAXONOMY.length) {
      return store.TAXONOMY.map(function (c) {
        return { id: c.id, title: c.label || c.title };
      });
    }
    return SEGMENT_FALLBACK;
  }

  function getSegmentTitle(id) {
    var list = getTaxonomyList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i].title;
    }
    return id || 'Выбранный сегмент';
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function prefillIntakeSafe(assetSummary, intent) {
    var form = document.getElementById('de-intake-form');
    var assetInput = document.getElementById('de-req-asset');
    var contactInput = document.getElementById('de-req-contact');
    if (assetInput) {
      assetInput.value = String(assetSummary || '').slice(0, 260);
    }
    telemetry.track('prefill_from_magnet', intent || 'rfq', {
      source: 'v50_magnet'
    });
    if (form && typeof form.scrollIntoView === 'function') {
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (contactInput && typeof contactInput.focus === 'function') {
      try {
        contactInput.focus({ preventScroll: true });
      } catch (_err) {
        contactInput.focus();
      }
    }
  }

  function populateSelect(selectEl, list) {
    if (!selectEl || selectEl.options.length > 0) return;
    list.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = item.title;
      selectEl.appendChild(opt);
    });
  }

  function initContractAudit() {
    var btn = document.getElementById('de-ca-run');
    var out = document.getElementById('de-ca-out');
    if (!btn || !out) return;

    btn.addEventListener('click', function () {
      var adv = parseFloat((document.getElementById('de-ca-advance') || {}).value) || 0;
      var term = parseInt((document.getElementById('de-ca-term') || {}).value, 10) || 36;
      var appRate = parseFloat((document.getElementById('de-ca-rate') || {}).value) || 0;
      var buyout = parseFloat((document.getElementById('de-ca-buyout') || {}).value) || 0;
      var checked = Array.prototype.slice.call(
        document.querySelectorAll('#de-ca-flags input[type="checkbox"]:checked')
      );

      var warnings = [];
      var score = checked.length * 2;
      if (adv < 10) {
        score += 1;
        warnings.push('Низкий аванс (' + adv + '%) обычно увеличивает удорожание и требует дополнительного обеспечения.');
      }
      if (appRate > 12) {
        score += 1;
        warnings.push('Заявленное удорожание (' + appRate.toFixed(1) + '%/год) высокое; проверьте эффективную ставку IRR, комиссии и график (аннуитет/регресс).');
      }
      if (term < 13) {
        warnings.push('Срок ' + term + ' мес. может ограничивать налоговую эффективность — сравните с вариантом 24–36 мес.');
      }
      if (buyout > 100000) {
        score += 1;
        warnings.push('Высокая выкупная цена (' + buyout.toLocaleString('ru-RU') + ' ₽) сдвигает нагрузку в конец договора — проверьте условия перехода права собственности.');
      }

      var flagAdvice = {
        one_sided_termination: 'Требуйте в протоколе разногласий срок устранения просрочки не менее 15–20 рабочих дней и фиксацию формулы закрытия сделки при изъятии.',
        hidden_commission: 'Запросите полный перечень единовременных комиссий и право выбора страховщика из аккредитованного списка без навязанных допуслуг.',
        floating_rate: 'Уточните порядок пересмотра графика при изменении ключевой ставки ЦБ РФ и возможность перехода на фиксированную ставку или верхний предел.',
        unbalanced_balance: 'Зафиксируйте в графике и договоре НДС-режим, момент выставления счетов-фактур и ответственность за передачу ЭПТС/ЭПСМ.',
        early_buyout_penalty: 'Сделайте формулу досрочного выкупа прозрачной (остаток основного долга + начисленный период, без 100% будущей маржи).',
        repair_downtime: 'Разграничьте гарантийные обязательства поставщика и возврат/замену некомплектной техники до подписания акта приёмки.'
      };

      var flagBullets = checked.map(function (cb) {
        var key = cb.getAttribute('data-ca-flag') || '';
        return '<li>' + escapeHtml(flagAdvice[key] || cb.value) + '</li>';
      });

      var level = score >= 5 ? 'high' : (score >= 2 ? 'medium' : 'low');
      var badgeText = level === 'high'
        ? 'Высокий риск — требуется протокол разногласий до подписания'
        : (level === 'medium'
          ? 'Умеренный риск — есть пункты для торга и уточнения'
          : 'Базовый уровень — выполните финальную проверку сметы и RADAR');
      var bannerClass = level === 'high' ? 'v47-risk-banner--danger' : 'v47-risk-banner--warn';

      out.innerHTML = ''
        + '<div class="v47-result-box">'
        + '  <div class="v47-risk-banner ' + bannerClass + '">'
        + '    <strong>' + escapeHtml(badgeText) + '</strong>'
        + '  </div>'
        + '  <p class="v50-meta-line">Параметры: аванс ' + adv + '%, срок ' + term + ' мес., ориентир удорожания ' + appRate.toFixed(1) + '%/год, отмечено рисков: ' + checked.length + '.</p>'
        + (warnings.length ? '<ul class="v50-check-list">' + warnings.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>' : '')
        + (flagBullets.length ? '<strong>Что включить в протокол разногласий:</strong><ul class="v50-check-list">' + flagBullets.join('') + '</ul>' : '<p>Явные критичные пункты из чек-листа не отмечены — запросите финальный проект договора и смету.</p>')
        + '  <p class="v50-disclaimer">Предварительный чек-лист не заменяет юридическую экспертизу и расчёт IRR с учётом вашего налогового режима (ОСНО/УСН).</p>'
        + '  <div class="v50-result-actions">'
        + '    <button type="button" class="v46-btn" id="de-ca-prefill">Передать параметры на сравнение условий</button>'
        + '  </div>'
        + '</div>';

      var prefillBtn = document.getElementById('de-ca-prefill');
      if (prefillBtn) {
        prefillBtn.addEventListener('click', function () {
          prefillIntakeSafe(
            'Аудит оферты/договора: аванс ' + adv + '%, срок ' + term + ' мес., удорожание ~' + appRate.toFixed(1) + '%, рисков: ' + checked.length,
            'check'
          );
        });
      }

      telemetry.track('magnet_run', 'check', {
        magnet: 'contract_audit',
        risk_level: level,
        flags_count: checked.length
      });
    });
  }

  function initRfqBuilder() {
    var catSelect = document.getElementById('de-rfq-cat');
    var runBtn = document.getElementById('de-rfq-run');
    var copyBtn = document.getElementById('de-rfq-copy');
    var out = document.getElementById('de-rfq-out');
    if (!catSelect || !runBtn || !out) return;

    populateSelect(catSelect, getTaxonomyList());

    function buildBrief() {
      var catId = catSelect.value || 'trucks';
      var catTitle = getSegmentTitle(catId);
      var qty = Math.max(1, parseInt((document.getElementById('de-rfq-qty') || {}).value, 10) || 1);
      var budget = parseFloat((document.getElementById('de-rfq-budget') || {}).value) || 0;
      var region = ((document.getElementById('de-rfq-region') || {}).value || '').trim() || 'По согласованию (РФ)';
      var tax = (document.getElementById('de-rfq-tax') || {}).value || 'ОСНО';
      var cond = (document.getElementById('de-rfq-condition') || {}).value || 'Новое от дилера/OEM';
      var spec = ((document.getElementById('de-rfq-spec') || {}).value || '').trim() || 'Подбор аналогов с подтверждённым сервисом и гарантией';

      var lines = [
        'ЗАПРОС НА ПОДБОР И ФИНАНСИРОВАНИЕ (ТЗ ДЛЯ ПОСТАВЩИКОВ И ЛК)',
        '1. Сегмент (классификация RADAR): ' + catTitle + ' [' + catId + ']',
        '2. Количество / состав лота: ' + qty + ' ед.',
        '3. Ориентир бюджета лота: ' + (budget > 0 ? budget.toLocaleString('ru-RU') + ' млн ₽ (уточняется по КП)' : 'по рыночному КП поставщика'),
        '4. Состояние и канал поставки: ' + cond,
        '5. Регион поставки / эксплуатации: ' + region,
        '6. Налоговый режим лизингополучателя: ' + tax,
        '7. Технические требования / модель: ' + spec,
        '8. Обязательные документы перед расчётом RADAR: ' + (SPECIAL_DOC_CHECKLIST[catId] || 'КП с НДС, срок поставки, гарантийные условия'),
        '9. Требуемые условия КП: срок действия цены, базис доставки/ПНР, включён ли утильсбор и НДС 20% / ставка НДС.'
      ];
      return {
        catId: catId,
        catTitle: catTitle,
        qty: qty,
        budget: budget,
        text: lines.join('\n')
      };
    }

    runBtn.addEventListener('click', function () {
      var data = buildBrief();
      out.innerHTML = ''
        + '<div class="v47-result-box">'
        + '  <strong>Готовый шаблон запроса (ТЗ) для ' + escapeHtml(data.catTitle) + '</strong>'
        + '  <pre class="v50-brief-pre" id="de-rfq-brief-text">' + escapeHtml(data.text) + '</pre>'
        + '  <p class="v50-disclaimer">Передавайте персональные данные и реквизиты компании только после осознанного согласия в нижней форме заявки.</p>'
        + '  <div class="v50-result-actions">'
        + '    <button type="button" class="v46-btn" id="de-rfq-prefill">Перенести ТЗ в заявку на подбор</button>'
        + '  </div>'
        + '</div>';

      if (copyBtn) copyBtn.disabled = false;

      var prefillBtn = document.getElementById('de-rfq-prefill');
      if (prefillBtn) {
        prefillBtn.addEventListener('click', function () {
          var summary = data.catTitle + ', ' + data.qty + ' ед.'
            + (data.budget > 0 ? ', бюджет ~' + data.budget + ' млн ₽' : '')
            + ' (RFQ-шаблон сформирован)';
          prefillIntakeSafe(summary, 'rfq');
        });
      }

      telemetry.track('magnet_run', 'rfq', {
        magnet: 'rfq_builder',
        segment: data.catId,
        qty: data.qty
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var pre = document.getElementById('de-rfq-brief-text');
        var text = pre ? pre.textContent : buildBrief().text;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = 'ТЗ скопировано';
          }, function () {
            copyBtn.textContent = 'Скопируйте текст ниже';
          });
        } else {
          copyBtn.textContent = 'Выделите текст ниже';
        }
      });
    }
  }

  function initSubsidyCheck() {
    var catSelect = document.getElementById('de-sub-cat');
    var btn = document.getElementById('de-sub-run');
    var out = document.getElementById('de-sub-out');
    if (!catSelect || !btn || !out) return;

    populateSelect(catSelect, getTaxonomyList());

    btn.addEventListener('click', function () {
      var catId = catSelect.value || 'trucks';
      var origin = (document.getElementById('de-sub-origin') || {}).value || 'ru_eays';
      var applicant = (document.getElementById('de-sub-applicant') || {}).value || 'sme_osno';
      var advance = parseFloat((document.getElementById('de-sub-advance') || {}).value) || 15;

      var programs = [];
      if (origin === 'ru_eays' && (catId === 'cars' || catId === 'vans' || catId === 'buses' || catId === 'trucks' || catId === 'machines' || catId === 'utilities')) {
        programs.push('Программы Минпромторга РФ (реестр 719-ПП / СТ-1): при наличии действующих лимитов и подтверждённых баллов локализации возможна скидка на аванс на российскую/ЕАЭС технику.');
      }
      if (catId === 'farm' || applicant === 'agro') {
        programs.push('АО «Росагролизинг» и льготное кредитование АПК: для КФХ и сельхозпроизводителей — сезонные графики, увеличенный срок и профильные акции на российскую и белорусскую технику.');
      }
      if (catId === 'buses' || catId === 'water' || catId === 'rail' || catId === 'aviation' || catId === 'utilities' || applicant === 'transport_infra') {
        programs.push('АО «ГТЛК» и программы обновления общественного транспорта / водного / ЖД / БАС-парка: применяются при подтверждённых региональных или федеральных квотах.');
      }
      if (catId === 'medical') {
        programs.push('Медицинский лизинг: обязательна проверка действующего РУ Росздравнадзора; освобождение от НДС по отдельным позициям ПП РФ требует согласования с ЛК заранее.');
      }
      if (catId === 'property' || origin === 'used_ru') {
        programs.push('Коммерческий / возвратный лизинг без госсубсидии 719-ПП: на б/у, импорт и недвижимость господдержка на аванс обычно не распространяется; экономия формируется через налоговый режим и график.');
      }
      if (!programs.length) {
        programs.push('Стандартный корпоративный лизинг или целевые региональные гранты/ФРП для промышленного оборудования: рекомендуется подача заявки в несколько ЛК для сравнения итоговой стоимости.');
      }

      var taxNote = applicant === 'usn'
        ? 'На УСН входящий НДС не принимается к вычету — критично сравнивать поставщиков с разной ставкой НДС и проверять итоговый денежный отток.'
        : 'На ОСНО учитывайте корректный вычет входящего НДС и отнесение лизинговых платежей на расходы (требует подтверждения бухгалтером и графиком ЛК).';

      out.innerHTML = ''
        + '<div class="v47-result-box">'
        + '  <strong>Ориентир по программам РФ: ' + escapeHtml(getSegmentTitle(catId)) + '</strong>'
        + '  <ul class="v50-check-list">' + programs.map(function (p) { return '<li>' + escapeHtml(p) + '</li>'; }).join('') + '</ul>'
        + '  <p class="v50-meta-line">' + escapeHtml(taxNote) + ' Выбранный аванс: ' + advance + '%.</p>'
        + '  <p class="v50-disclaimer">Справочный ориентир не гарантирует получение субсидии: доступность лимитов Минпромторга/Росагролизинга/ГТЛК и список моделей по 719-ПП проверяются на дату сделки.</p>'
        + '  <div class="v50-result-actions">'
        + '    <button type="button" class="v46-btn" id="de-sub-prefill">Проверить применимость в заявке</button>'
        + '  </div>'
        + '</div>';

      var prefillBtn = document.getElementById('de-sub-prefill');
      if (prefillBtn) {
        prefillBtn.addEventListener('click', function () {
          prefillIntakeSafe(
            'Проверка субсидий/719-ПП: ' + getSegmentTitle(catId) + ', аванс ' + advance + '%',
            'subsidy'
          );
        });
      }

      telemetry.track('magnet_run', 'subsidy', {
        magnet: 'subsidy_check',
        segment: catId,
        origin: origin,
        applicant: applicant
      });
    });
  }

  function enhanceExistingMagnets() {
    var returnedRoot = document.getElementById('de-p1-returned');
    if (returnedRoot && !returnedRoot.querySelector('[data-v50-returned-cta]')) {
      var ctaWrap = document.createElement('div');
      ctaWrap.className = 'v50-result-actions';
      ctaWrap.setAttribute('data-v50-returned-cta', '1');
      ctaWrap.innerHTML = ''
        + '<a class="v46-btn v46-btn--ghost" href="/leasing-holding-demo-20261216/marketplace.html?cond=returned">Открыть изъятую технику в каталоге</a>'
        + '<button type="button" class="v46-btn" data-v50-prefill="returned">Запросить проверку изъятого лота</button>';
      returnedRoot.appendChild(ctaWrap);
    }

    document.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v50-prefill]') : null;
      if (!btn) return;
      var mode = btn.getAttribute('data-v50-prefill');
      if (mode === 'returned') {
        prefillIntakeSafe('Проверка изъятого / возвратного имущества с дисконтом', 'returned');
      } else if (mode === 'tco') {
        prefillIntakeSafe('Сравнение лизинга, кредита и покупки (расчёт TCO и налогового режима)', 'tco');
      } else if (mode === 'tradein') {
        prefillIntakeSafe('Оценка возвратного лизинга / трейд-ин действующего актива', 'tradein');
      }
    });

    var tcoBtn = document.getElementById('de-p1-tco-run');
    var tcoOut = document.getElementById('de-p1-tco-out');
    if (tcoBtn && tcoOut) {
      tcoBtn.addEventListener('click', function () {
        setTimeout(function () {
          if (tcoOut.children.length && !tcoOut.querySelector('[data-v50-prefill="tco"]')) {
            var wrap = document.createElement('div');
            wrap.className = 'v50-result-actions';
            wrap.innerHTML = '<button type="button" class="v46-btn v46-btn--ghost" data-v50-prefill="tco">Перенести ориентир TCO в заявку</button>';
            tcoOut.appendChild(wrap);
          }
        }, 0);
      });
    }

    var tiBtn = document.getElementById('de-ti-run');
    var tiOut = document.getElementById('de-ti-out');
    if (tiBtn && tiOut) {
      tiBtn.addEventListener('click', function () {
        setTimeout(function () {
          if (tiOut.children.length && !tiOut.querySelector('[data-v50-prefill="tradein"]')) {
            var wrap = document.createElement('div');
            wrap.className = 'v50-result-actions';
            wrap.innerHTML = '<button type="button" class="v46-btn v46-btn--ghost" data-v50-prefill="tradein">Запросить расчёт возвратного лизинга</button>';
            tiOut.appendChild(wrap);
          }
        }, 0);
      });
    }
  }

  function boot() {
    initContractAudit();
    initRfqBuilder();
    initSubsidyCheck();
    enhanceExistingMagnets();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
