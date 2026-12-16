/* Extensible 17-Segment Asset Taxonomy, Typo/Transliteration Search, Shortlist & Compare Store (CSP-safe) */
(() => {
  'use strict';

  const SHORTLIST_KEY = 'lh_v46_shortlist_v1';
  const COMPARE_KEY = 'lh_v46_compare_v1';
  const SUPPLIER_DRAFTS_KEY = 'lh_v46_supplier_drafts_v1';

  const ONTOLOGY_CONTRACT_VERSION = 'lh.radar.ontology-adapter.v1';

  /* 17 physical Russian leasing asset classes aligned with radar/market_taxonomy.py + V50 documented extensions */
  const TAXONOMY = [
    {
      id: 'cars',
      label: 'Легковые автомобили',
      icon: 'car',
      radarProduct: 'car',
      radarAssets: ['passenger_car'],
      radarReviewOnly: [],
      radarProposedGaps: [],
      acquisitionMode: 'standard_catalog',
      coverageSummary: '61 модельная карточка в каталоге сайта (LADA, HAVAL, Geely, Chery, Toyota, Hyundai); цены по запросу.',
      regulatoryChecks: ['ЭПТС и статус утильсбора', 'Реестр залогов ФНП', 'Локализация ПП РФ № 719', 'НДС продавца (ОСНО / УСН)'],
      subcategories: ['Седаны и лифтбеки', 'Кроссоверы и SUV', 'Электромобили и гибриды'],
      route: '/leasing-holding-demo-20261216/catalog/selection/cars/',
      guide: '/leasing-holding-demo-20261216/v5-service-cars.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/cars-480.webp'
    },
    {
      id: 'vans',
      label: 'Лёгкий коммерческий транспорт (LCV)',
      icon: 'van',
      radarProduct: 'lcv',
      radarAssets: ['light_commercial'],
      radarReviewOnly: [],
      radarProposedGaps: [],
      acquisitionMode: 'standard_catalog',
      coverageSummary: '11 модельных модификаций ГАЗель NN/NEXT/Соболь NN; автобусы вынесены в отдельную категорию.',
      regulatoryChecks: ['ОТТС и тип надстройки в ЭПТС', 'Утильсбор и НДС 22%', 'Допуск холодильных установок'],
      subcategories: ['Цельнометаллические фургоны', 'Изотермические и промтоварные', 'Рефрижераторы', 'Электрофургоны'],
      route: '/leasing-holding-demo-20261216/guide-vans.html',
      guide: '/leasing-holding-demo-20261216/guide-vans.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp'
    },
    {
      id: 'buses',
      label: 'Автобусы и пассажирский транспорт',
      icon: 'bus',
      radarProduct: 'bus',
      radarAssets: ['bus'],
      radarReviewOnly: [],
      radarProposedGaps: ['trolleybus_tram_urban_rail'],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'Самостоятельная категория (отдельно от LCV): городские, пригородные, газомоторные и электробусы (ЛиАЗ, ПАЗ, НЕФАЗ).',
      regulatoryChecks: ['Лицензия на перевозку пассажиров (тахограф, ЭРА-ГЛОНАСС)', 'Субсидии ГТЛК / Минпромторга и 719-ПП', 'Экологический класс Евро-5 / CNG'],
      subcategories: ['Городские низкопольные автобусы', 'Автобусы среднего класса', 'Пригородные и туристические', 'Электробусы и газомоторные'],
      route: '/leasing-holding-demo-20261216/guide-buses.html',
      guide: '/leasing-holding-demo-20261216/guide-buses.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp'
    },
    {
      id: 'trucks',
      label: 'Грузовой транспорт и полуприцепы',
      icon: 'truck',
      radarProduct: 'truck',
      radarAssets: ['heavy_truck'],
      radarReviewOnly: [],
      radarProposedGaps: ['trailers_semitrailers'],
      acquisitionMode: 'standard_catalog',
      coverageSummary: 'Тягачи, самосвалы, среднетоннажные шасси ГАЗ/КАМАЗ и прицепная техника; свыше 60% стоков ЛК приходится на HCV и спецтехнику.',
      regulatoryChecks: ['Тахограф СКЗИ и пропускной режим', 'Коммерческий утильсбор (риск доначисления)', 'Проверка ФНП, теневого лизинга и стоков ЛК'],
      subcategories: ['Седельные тягачи', 'Самосвалы и бортовые', 'Среднетоннажные шасси', 'Полуприцепы (тент / реф / самосвал)'],
      route: '/leasing-holding-demo-20261216/catalog/selection/tractors/',
      guide: '/leasing-holding-demo-20261216/v5-service-trucks.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/trucks-480.webp'
    },
    {
      id: 'machines',
      label: 'Строительная и дорожная техника',
      icon: 'excavator',
      radarProduct: 'spec',
      radarAssets: ['special_machinery'],
      radarReviewOnly: [],
      radarProposedGaps: [],
      acquisitionMode: 'standard_catalog',
      coverageSummary: 'Гусеничные/колёсные экскаваторы, бульдозеры ЧЕТРА, СДМ UMG, погрузчики и б/у техника с наработкой.',
      regulatoryChecks: ['ЭПСМ и регистрация в Гостехнадзоре', 'Сверка моточасов и сервис-истории', 'Утильсбор по импорту и РФ'],
      subcategories: ['Гусеничные и колёсные экскаваторы', 'Промышленные бульдозеры', 'Экскаваторы-погрузчики и СДМ', 'Дорожно-строительная техника'],
      route: '/leasing-holding-demo-20261216/catalog/selection/excavators/',
      guide: '/leasing-holding-demo-20261216/v5-service-machines.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp'
    },
    {
      id: 'farm',
      label: 'Сельскохозяйственная техника и АПК',
      icon: 'tractor',
      radarProduct: 'agro',
      radarAssets: ['agricultural_machinery'],
      radarReviewOnly: [],
      radarProposedGaps: ['grain_storage_and_irrigation'],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'Тракторы и комбайны РФ/ЕАЭС (Ростсельмаш, ПТЗ Кировец, МТЗ Беларус) + прицепные орудия с сезонными графиками.',
      regulatoryChecks: ['ЭПСМ в Гостехнадзоре', 'Программы Росагролизинга / ПП РФ № 1432 (до 7–8 лет)', 'Режим НДС и сезонность графика'],
      subcategories: ['Тракторы (колёсные и гусеничные)', 'Зерно- и кормоуборочные комбайны', 'Прицепное и навесное оборудование', 'Зерносушильные комплексы и хранение', 'Орошение и мелиорация'],
      route: '/leasing-holding-demo-20261216/guide-agriculture.html',
      guide: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp'
    },
    {
      id: 'warehouse',
      label: 'Складская и подъёмная техника',
      icon: 'forklift',
      radarProduct: 'equipment',
      radarAssets: ['warehouse_automation'],
      radarReviewOnly: [],
      radarProposedGaps: [],
      acquisitionMode: 'standard_catalog',
      coverageSummary: 'Вилочные электропогрузчики (LiFePO4/ДВС), ричтраки, штабелёры и мини-погрузчики ЧЕТРА МКСМ.',
      regulatoryChecks: ['ПСМ при мощности >4 кВт', 'Ресурс и гарантия на АКБ LiFePO4', 'Наличие сервиса и запчастей в регионе'],
      subcategories: ['Вилочные погрузчики (электро / ДВС)', 'Ричтраки и штабелёры', 'Мини-погрузчики (склад / стройка)'],
      route: '/leasing-holding-demo-20261216/catalog/selection/loaders/',
      guide: '/leasing-holding-demo-20261216/guide-warehouse.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/warehouse-480.webp'
    },
    {
      id: 'utilities',
      label: 'Коммунальная и природоохранная техника',
      icon: 'utilities',
      radarProduct: 'spec',
      radarAssets: ['special_machinery'],
      radarReviewOnly: [],
      radarProposedGaps: ['municipal_utilities'],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'КДМ, мусоровозы ТКО, каналопромывочные и илососные машины на отечественных шасси (без смешения с пожарной техникой).',
      regulatoryChecks: ['ОТТС на спецшасси с надстройкой', 'Требования операторов ТКО и весогабаритного контроля', 'Критерии 719-ПП / госпрограмм'],
      subcategories: ['Комбинированные дорожные машины (КДМ)', 'Мусоровозы и ломовозы', 'Илососные и каналопромывочные машины'],
      route: '/leasing-holding-demo-20261216/guide-utilities.html',
      guide: '/leasing-holding-demo-20261216/guide-utilities.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp'
    },
    {
      id: 'mining-oilgas',
      label: 'Горнодобывающая и нефтегазовая техника',
      icon: 'mining',
      radarProduct: null,
      radarAssets: [],
      radarReviewOnly: ['mining'],
      radarProposedGaps: ['oil_gas_equipment'],
      acquisitionMode: 'bespoke_rfq',
      coverageSummary: 'Карьерные самосвалы (БЕЛАЗ), буровые комплексы (УРБ) и оборудование ТЭК. Финансирование строго под индивидуальное ТЗ (REVIEW_ONLY).',
      regulatoryChecks: ['RADAR REVIEW_ONLY (`mining`) + гражданский правовой допуск', 'Разрешения ОПО Ростехнадзора / ТР ТС 012/2011', 'Смета доставки до площадки и ПНР'],
      subcategories: ['Карьерные самосвалы и экскаваторы', 'Буровые и нефтепромысловые установки', 'Горно-обогатительное оборудование'],
      route: '/leasing-holding-demo-20261216/guide-mining-oilgas.html',
      guide: '/leasing-holding-demo-20261216/guide-mining-oilgas.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp'
    },
    {
      id: 'equipment',
      label: 'Промышленное, пищевое и упаковочное оборудование',
      icon: 'factory',
      radarProduct: 'equipment',
      radarAssets: ['industrial_machines', 'robotics', 'refrigeration', 'civil_fire_safety'],
      radarReviewOnly: [],
      radarProposedGaps: ['food_processing', 'woodworking', 'packaging_polygraphy'],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'Станки с ЧПУ, линии розлива/пищепрома, промроботы, холодильное, деревообрабатывающее и упаковочное оборудование.',
      regulatoryChecks: ['Таможенная декларация ГТД и нетарифный контроль ЕЭК', 'Отдельное авансовое финансирование под ПНР', 'Гарантия и шеф-монтаж'],
      subcategories: ['Станки с ЧПУ и металлообработка', 'Пищевое и упаковочное оборудование', 'Робототехника и промхолод', 'Деревообработка и полиграфия'],
      route: '/leasing-holding-demo-20261216/v5-service-equipment.html',
      guide: '/leasing-holding-demo-20261216/guide-industrial.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp'
    },
    {
      id: 'energy',
      label: 'Энергетика, генерация и электроснабжение',
      icon: 'advance',
      radarProduct: 'equipment',
      radarAssets: ['power_generation'],
      radarReviewOnly: [],
      radarProposedGaps: [],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'Газопоршневые (ГПУ) и дизельные электростанции (ДГУ), контейнерная когенерация и промышленные ИБП.',
      regulatoryChecks: ['ТУ на подключение газа/сетей', 'Шумоизоляция и класс исполнения', 'Мобильность контейнерного объекта'],
      subcategories: ['Газопоршневые установки (ГПУ)', 'Дизельные электростанции (ДГУ)', 'Когенерация, КТП и ИБП'],
      route: '/leasing-holding-demo-20261216/catalog/selection/energy/',
      guide: '/leasing-holding-demo-20261216/guide-energy.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp'
    },
    {
      id: 'compute',
      label: 'ИТ, серверы, СХД, ЦОД и телеком',
      icon: 'server',
      radarProduct: 'it',
      radarAssets: ['servers_data_centers', 'ai_compute'],
      radarReviewOnly: [],
      radarProposedGaps: ['telecom_network'],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'Серверы YADRO VEGMAN (РФ), GPU-кластеры для ИИ, СХД и инженерная инфраструктура ЦОД.',
      regulatoryChecks: ['Реестр Минпромторга (ГИСП) при требованиях КИИ/44-ФЗ', 'Отделение стоимости лицензий ПО от оборудования', 'Серийный учёт в акте приёмки'],
      subcategories: ['Стоечные корпоративные серверы', 'GPU-серверы и кластеры для ИИ', 'СХД, ЦОД и телеком-коммутация'],
      route: '/leasing-holding-demo-20261216/catalog/selection/compute/',
      guide: '/leasing-holding-demo-20261216/guide-compute.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/compute-480.webp'
    },
    {
      id: 'medical',
      label: 'Медицинское и диагностическое оборудование',
      icon: 'medical',
      radarProduct: 'medical',
      radarAssets: ['medical_equipment', 'dental_equipment'],
      radarReviewOnly: [],
      radarProposedGaps: [],
      acquisitionMode: 'reference_plus_rfq',
      coverageSummary: 'Российские и импортные комплексы КТ/МРТ/рентген (НИПК «Электрон»), УЗИ, стоматология и лаборатории.',
      regulatoryChecks: ['Регистрационное удостоверение (РУ) Росздравнадзора', 'Освобождение от НДС по ст. 149 НК РФ (проверка по кодам)', 'Требования помещения и электропитания'],
      subcategories: ['МРТ, КТ и рентген-диагностика', 'Стоматологическое оснащение', 'Лабораторные и фарм-системы'],
      route: '/leasing-holding-demo-20261216/guide-medical.html',
      guide: '/leasing-holding-demo-20261216/guide-medical.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/medical-480.webp'
    },
    {
      id: 'property',
      label: 'Коммерческая недвижимость и сооружения',
      icon: 'building',
      radarProduct: 'realty',
      radarAssets: ['commercial_property'],
      radarReviewOnly: ['modular_structure', 'fuel_station'],
      radarProposedGaps: [],
      acquisitionMode: 'bespoke_rfq',
      coverageSummary: 'Склады, производственные цеха, офисы (ЕГРН) и быстровозводимые/модульные конструкции (REVIEW_ONLY).',
      regulatoryChecks: ['Выписка ЕГРН и отсутствие обременений/споров', 'Право собственности или аренда земельного участка', 'Отдельный допуск для модульных объектов и АЗС'],
      subcategories: ['Склады класса A/B и логистика', 'Производственные цеха и ангары', 'Офисные и торговые объекты', 'Модульные сооружения'],
      route: '/leasing-holding-demo-20261216/v5-service-property.html',
      guide: '/leasing-holding-demo-20261216/guide-industrial-buildings.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/property-480.webp'
    },
    {
      id: 'rail',
      label: 'Железнодорожный транспорт',
      icon: 'rail',
      radarProduct: null,
      radarAssets: [],
      radarReviewOnly: ['rail'],
      radarProposedGaps: [],
      acquisitionMode: 'bespoke_rfq',
      coverageSummary: 'Выделено отдельно от водного флота: 34.2% накопленного лизингового портфеля РФ (полувагоны, хопперы, локомотивы).',
      regulatoryChecks: ['RADAR REVIEW_ONLY (`rail`): сетевые номера Росжелдор/РЖД', 'Свидетельство приписки и остаточный ресурс тележек/КП', 'Проектное структурирование / партии'],
      subcategories: ['Грузовые и специализированные вагоны', 'Локомотивы и маневровые тепловозы'],
      route: '/leasing-holding-demo-20261216/catalog/selection/rail-water/',
      guide: '/leasing-holding-demo-20261216/guide-rail-water.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp'
    },
    {
      id: 'water',
      label: 'Водный транспорт и судостроение',
      icon: 'water',
      radarProduct: null,
      radarAssets: [],
      radarReviewOnly: ['vessel'],
      radarProposedGaps: [],
      acquisitionMode: 'bespoke_rfq',
      coverageSummary: 'Выделено отдельно от Ж/Д: морские и речные суда, баржи, буксиры и сухогрузы (класса РКО/РС).',
      regulatoryChecks: ['RADAR REVIEW_ONLY (`vessel`): Государственный судовой реестр', 'Класс РКО / Морского регистра судоходства', 'Этапное / авансовое финансирование судостроения'],
      subcategories: ['Сухогрузы и танкеры река-море', 'Речные буксиры, баржи и пассажирский флот'],
      route: '/leasing-holding-demo-20261216/guide-water.html',
      guide: '/leasing-holding-demo-20261216/guide-water.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp'
    },
    {
      id: 'aviation',
      label: 'Авиация и беспилотные системы (БАС / БПЛА)',
      icon: 'aviation',
      radarProduct: null,
      radarAssets: [],
      radarReviewOnly: [],
      radarProposedGaps: ['aviation', 'uav_bas'],
      acquisitionMode: 'bespoke_rfq',
      coverageSummary: 'Гражданские вертолёты/ВС и беспилотные авиационные системы (БАС/БПЛА); направление предложено к включению в RADAR V3+.',
      regulatoryChecks: ['PROPOSED_EXTENSION_NOT_IN_V3_TAXONOMY: требует допуска в RADAR', 'Регистрация и лётная годность в Росавиации / учёт БАС', 'Программы льготного лизинга БАС / санитарной авиации'],
      subcategories: ['Вертолёты и региональные воздушные суда', 'Промышленные БАС и агродроны'],
      route: '/leasing-holding-demo-20261216/guide-aviation.html',
      guide: '/leasing-holding-demo-20261216/guide-aviation.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp'
    }
  ];

  /* Financial mechanisms strictly separated from physical asset taxonomy */
  const FINANCING_MECHANISMS = [
    {
      id: 'return',
      label: 'Возвратный лизинг (Sale-Leaseback)',
      badge: 'Финансовый механизм',
      radarMechanism: 'sale_leaseback',
      description: 'Высвобождение оборотных средств под собственный автопарк, спецтехнику или недвижимость с правом выкупа.',
      route: '/leasing-holding-demo-20261216/v5-service-return.html'
    },
    {
      id: 'buyout',
      label: 'Досрочный выкуп и реструктуризация',
      badge: 'Сопровождение договора',
      radarMechanism: 'early_buyout',
      description: 'Проверка формулы выкупного платежа, графика и условий досрочного завершения действующего договора.',
      route: '/leasing-holding-demo-20261216/v5-service-buyout.html'
    },
    {
      id: 'financing_compare',
      label: 'Сравнение 4 продуктов (Лизинг / Аванс / Кредит / Овердрафт)',
      badge: 'Контракт FinMath RADAR',
      radarMechanism: 'radar.financing.client.v1',
      description: 'Отделение цены имущества от стоимости финансирования по конвенции Actual/365 без скрытого смешения ставок.',
      route: '/leasing-holding-demo-20261216/offer-compare.html'
    }
  ];

  /* Factual OEM reference models + bespoke RFQ classes + clearly marked synthetic QA test lots */
  const ITEMS = [
    /* === CARS === */
    {
      id: 'ref-haval-jolion',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'cars',
      subcategory: 'Кроссоверы и SUV',
      brand: 'HAVAL',
      model: 'HAVAL Jolion',
      variant: 'Корпоративный и личный подбор',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по предложению поставщика',
      availability: 'По запросу у официальных дилеров',
      source: 'Официальный справочник сайта (v45)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/cars/haval/jolion/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/cars-480.webp',
      attributes: [{ label: 'Класс', value: 'Компактный кроссовер' }, { label: 'Назначение', value: 'ООО, ИП, физлица' }]
    },
    {
      id: 'ref-geely-monjaro',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'cars',
      subcategory: 'Кроссоверы и SUV',
      brand: 'Geely',
      model: 'Geely Monjaro',
      variant: 'Представительский кроссовер',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по предложению поставщика',
      availability: 'По запросу у дилеров',
      source: 'Официальный справочник сайта (v45)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/cars/geely/monjaro/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/cars-480.webp',
      attributes: [{ label: 'Класс', value: 'Среднеразмерный SUV' }, { label: 'Привод', value: 'Полный' }]
    },
    {
      id: 'ref-lada-vesta',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'cars',
      subcategory: 'Седаны и лифтбеки',
      brand: 'LADA',
      model: 'LADA Vesta',
      variant: 'Корпоративный парк',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по предложению поставщика',
      availability: 'По запросу у дилеров',
      source: 'Официальный справочник сайта (v45)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/cars/lada/vesta/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/cars-480.webp',
      attributes: [{ label: 'Класс', value: 'Массовый автопарк' }, { label: 'Программы', value: 'Проверка субсидий по критериям' }]
    },
    /* === VANS === */
    {
      id: 'ref-gazelle-nn-ref',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'vans',
      subcategory: 'Рефрижераторы',
      brand: 'ГАЗ',
      model: 'ГАЗель NN — Рефрижератор',
      variant: 'Холодильная установка (подбор)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по спецификации',
      availability: 'Под заказ / со склада дилеров',
      source: 'Официальный справочник сайта (v45)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-nn/refrigerator/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp',
      attributes: [{ label: 'Тип кузова', value: 'Рефрижератор' }, { label: 'Категория', value: 'Лёгкий коммерческий транспорт' }]
    },
    {
      id: 'ref-gazelle-enn',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'vans',
      subcategory: 'Электрофургоны',
      brand: 'ГАЗ',
      model: 'ГАЗель E-NN',
      variant: 'Коммерческий электрофургон (категория LCV)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по спецификации дилера',
      availability: 'По запросу',
      source: 'Официальный справочник ГАЗ (catalog/vans)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-e-nn/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp',
      attributes: [{ label: 'Привод', value: 'Электрический' }, { label: 'Назначение', value: 'Городская доставка' }]
    },
    /* === BUSES (SEPARATED SEGMENT) === */
    {
      id: 'ref-liaz-5292',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'buses',
      subcategory: 'Городские низкопольные автобусы',
      brand: 'ЛиАЗ',
      model: 'ЛиАЗ-5292',
      variant: 'Большой класс, 100% низкий пол, ЯМЗ-536 (до 292 л.с.) / CNG',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (уточняется по контракту завода)',
      availability: 'По запросу / в составе маршрутного заказа',
      source: 'Официальный каталог ЛиАЗ (liaz.ru)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-buses.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp',
      attributes: [
        { label: 'Габариты', value: '12 410×2 500×2 880 мм' },
        { label: 'Вместимость', value: 'До 75–114 пасс.' },
        { label: 'Топливо', value: 'Дизель Евро-5 / КПГ (CNG)' }
      ]
    },
    {
      id: 'ref-paz-vector-next',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'buses',
      subcategory: 'Автобусы среднего класса',
      brand: 'ПАЗ',
      model: 'ПАЗ Вектор Next 8.8 (320425-04)',
      variant: 'Средний класс 8.8 м, ЯМЗ-53423 168.9 л.с. / CNG',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по КП дилера',
      availability: 'По запросу у дилеров ПАЗ',
      source: 'Официальные характеристики ПАЗ',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-buses.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp',
      attributes: [
        { label: 'Вместимость', value: 'До 56 пасс. (23 места)' },
        { label: 'Двигатель', value: 'ЯМЗ-53423, 4.43 л' },
        { label: 'КПП', value: '5-ст. МКПП' }
      ]
    },
    {
      id: 'ref-nefaz-5299',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'buses',
      subcategory: 'Электробусы и газомоторные',
      brand: 'НЕФАЗ (КАМАЗ)',
      model: 'НЕФАЗ-5299',
      variant: 'Городской / пригородный автобус большого класса',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по КП поставщика',
      availability: 'По запросу',
      source: 'Каталог пассажирской техники КАМАЗ/НЕФАЗ',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-buses.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/vans-480.webp',
      attributes: [{ label: 'Класс', value: 'Большой класс 12 м' }, { label: 'Применение', value: 'Муниципальные и вахтовые маршруты' }]
    },
    /* === TRUCKS === */
    {
      id: 'ref-gaz-valday-45',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'trucks',
      subcategory: 'Седельные тягачи',
      brand: 'ГАЗ',
      model: 'ГАЗ Валдай 45 PRO',
      variant: 'Магистральный тягач',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по предложению',
      availability: 'По запросу',
      source: 'Официальный справочник сайта (v45)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/trucks/gaz/valday-45-pro/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/trucks-480.webp',
      attributes: [{ label: 'Тип', value: 'Седельный тягач' }, { label: 'Назначение', value: 'Междугородние перевозки' }]
    },
    {
      id: 'ref-kamaz-54901',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'trucks',
      subcategory: 'Седельные тягачи',
      brand: 'КАМАЗ',
      model: 'КАМАЗ-54901',
      variant: 'Магистральный седельный тягач 4x2',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по счёту поставщика',
      availability: 'По запросу у дилеров КАМАЗ',
      source: 'Справочник производителя (ссылка в каталоге)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/kamaz/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/trucks-480.webp',
      attributes: [{ label: 'Колёсная формула', value: '4x2' }, { label: 'Направление', value: 'Тягачи и полуприцепы' }]
    },
    {
      id: 'ref-tonar-9523',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'trucks',
      subcategory: 'Полуприцепы (тент / реф / самосвал)',
      brand: 'Тонар',
      model: 'Самосвальный полуприцеп Тонар-9523',
      variant: '3-осный полуприцеп для нерудных и дорожных работ',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС (уточняется по КП завода)',
      availability: 'По запросу у производителя/дилеров',
      source: 'Каталог прицепной техники Тонар',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/tractors/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/trucks-480.webp',
      attributes: [{ label: 'Тип', value: 'Самосвальный полуприцеп' }, { label: 'Оси', value: '3 оси (под сцепку 4x2/6x4)' }]
    },
    /* === MACHINES === */
    {
      id: 'ref-chetra-city-3c',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'machines',
      subcategory: 'Экскаваторы-погрузчики и СДМ',
      brand: 'ЧЕТРА',
      model: 'ЧЕТРА СИТИ 3С',
      variant: 'Экскаватор-погрузчик',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по КП завода/дилера',
      availability: 'По запросу',
      source: 'Справочник производителя (ссылка в каталоге)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/excavators/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      attributes: [{ label: 'Тип', value: 'Экскаватор-погрузчик' }, { label: 'Направление', value: 'Строительная техника' }]
    },
    {
      id: 'ref-chetra-t11',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'machines',
      subcategory: 'Промышленные бульдозеры',
      brand: 'ЧЕТРА',
      model: 'Бульдозер ЧЕТРА Т11',
      variant: 'Тяговый класс 11, двигатель ЯМЗ-236НД-2 / ЯМЗ-536 (185–215 л.с.)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по КП завода',
      availability: 'По запросу (комплектация отвала и рыхлителя)',
      source: 'Официальный каталог ЧЕТРА (chetra.ru)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/v5-service-machines.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      attributes: [{ label: 'Класс тяги', value: '11 (промышленный)' }, { label: 'Двигатель', value: 'ЯМЗ / Cummins 185–215 л.с.' }]
    },
    {
      id: 'ref-umg-e225c',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'machines',
      subcategory: 'Гусеничные и колёсные экскаваторы',
      brand: 'UMG (ОМГ СДМ)',
      model: 'Экскаватор UMG E225C',
      variant: 'Гусеничный экскаватор 22 т, производство РФ',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по КП завода/дилера',
      availability: 'По запросу',
      source: 'Официальный каталог UMG (umg-sdm.com)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/excavators/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      attributes: [{ label: 'Масса', value: '22 т' }, { label: 'Ходовая', value: 'Гусеничная, производство РФ' }]
    },
    /* === FARM (EXPANDED NON-CAR COVERAGE) === */
    {
      id: 'ref-rostselmash-rsm2375',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'farm',
      subcategory: 'Тракторы (колёсные и гусеничные)',
      brand: 'Ростсельмаш',
      model: 'Ростсельмаш RSM 2375',
      variant: 'Шарнирно-сочленённый трактор 4WD, 380 л.с. (Cummins QSM11)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется (программы АПК и 1432-ПП)',
      availability: 'По запросу у дилеров Ростсельмаш',
      source: 'Ростсельмаш / Росагролизинг (на 2026-12-14)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp',
      attributes: [
        { label: 'Мощность', value: '380 л.с. (280 кВт)' },
        { label: 'Трансмиссия', value: 'Powershift 12x4' },
        { label: 'Гидравлика / бак', value: '170 л/мин · 927 л' }
      ]
    },
    {
      id: 'ref-kirovets-k7m',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'farm',
      subcategory: 'Тракторы (колёсные и гусеничные)',
      brand: 'Кировец (ПТЗ)',
      model: 'Кировец К-7М (К-730М — К-746М)',
      variant: 'Энергонасыщенный трактор, ТМЗ 300–420 л.с. / Weichai 430–460 л.с.',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС (проверка льготных программ АПК)',
      availability: 'По запросу у дилеров ПТЗ',
      source: 'Официальный каталог ПТЗ (kirovets-ptz.com)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp',
      attributes: [
        { label: 'Двигатель', value: 'ТМЗ 300–420 / Weichai 430–460 л.с.' },
        { label: 'Навеска', value: 'До 9 000 кг (EHR)' },
        { label: 'Масса', value: '15 275–22 560 кг' }
      ]
    },
    {
      id: 'ref-rostselmash-acros',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'farm',
      subcategory: 'Зерно- и кормоуборочные комбайны',
      brand: 'Ростсельмаш',
      model: 'Ростсельмаш ACROS 595 Plus',
      variant: 'Зерноуборочный комбайн (возможен сезонный график)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по спецификации с жаткой',
      availability: 'По запросу',
      source: 'Росагролизинг / Ростсельмаш',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp',
      attributes: [{ label: 'Класс', value: 'Зерноуборочный комбайн' }, { label: 'График', value: 'Аннуитет / убывающий / сезонный' }]
    },
    /* === WAREHOUSE === */
    {
      id: 'ref-chetra-mksm-800m',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник моделей · без выдуманных цен',
      category: 'warehouse',
      subcategory: 'Мини-погрузчики (склад / стройка)',
      brand: 'ЧЕТРА',
      model: 'ЧЕТРА МКСМ 800М',
      variant: 'Мини-погрузчик коммунально-складской',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по КП поставщика',
      availability: 'По запросу',
      source: 'Справочник производителя (ссылка в каталоге)',
      verifiedAt: '2026-12-10',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/loaders/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/warehouse-480.webp',
      attributes: [{ label: 'Тип', value: 'Мини-погрузчик' }, { label: 'Назначение', value: 'Склад, стройка, ЖКХ' }]
    },
    {
      id: 'ref-forklift-electric-2t',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник оборудования · без выдуманных цен',
      category: 'warehouse',
      subcategory: 'Вилочные погрузчики (электро / ДВС)',
      brand: 'Складская техника (LiFePO4)',
      model: 'Вилочный электропогрузчик 1.8–3.0 т (LiFePO4)',
      variant: 'Мачта 3–6 м, боковое смещение каретки',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по счёту поставщика',
      availability: 'Подбор по высоте мачты и коридору',
      source: 'guide-warehouse.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-warehouse.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/warehouse-480.webp',
      techRanges: { capacity_kg: 3000 },
      attributes: [{ label: 'Грузоподъёмность', value: '1.8–3.0 т' }, { label: 'АКБ', value: 'Литий-ионная (LiFePO4)' }]
    },
    {
      id: 'ref-reachtruck-12m',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник оборудования · без выдуманных цен',
      category: 'warehouse',
      subcategory: 'Ричтраки и штабелёры',
      brand: 'Складская высотная техника',
      model: 'Высотный ричтрак 1.6–2.0 т (подъём до 12 м)',
      variant: 'Для узкопроходных и высотных стеллажей класса А, LiFePO4',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по высоте стеллажа и АКБ',
      availability: 'По запросу у дилеров',
      source: 'guide-warehouse.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-warehouse.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/warehouse-480.webp',
      techRanges: { capacity_kg: 1800, reach_m: '12.0' },
      attributes: [{ label: 'Высота подъёма', value: 'До 12 м' }, { label: 'Грузоподъёмность', value: '1.6–2.0 т' }]
    },
    /* === FARM GRAIN STORAGE & IRRIGATION (CROSSWALK SPLIT) === */
    {
      id: 'ref-grain-dryer-rf',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · комплекс АПК',
      category: 'farm',
      subcategory: 'Зерносушильные комплексы и хранение',
      brand: 'Воронежсельмаш / российские ЭЗС',
      model: 'Зерносушильный комплекс и силосы хранения зерна',
      variant: 'Отдельная специализация АПК (не смешивается с орошением)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС / проверка программ Росагролизинга',
      availability: 'По техническому проекту элеватора (RFQ)',
      source: 'Росагролизинг / справочник АПК',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp',
      techRanges: { power_kw: 160, capacity_kg: 50000 },
      attributes: [{ label: 'Назначение', value: 'Сушка и хранение зерна' }, { label: 'Режим', value: 'Проект + шеф-монтаж (RFQ)' }]
    },
    {
      id: 'ref-irrigation-rf',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · мелиорация',
      category: 'farm',
      subcategory: 'Орошение и мелиорация',
      brand: 'Отечественные ДМ кругового/фронтального типа',
      model: 'Широкозахватная дождевальная машина (мелиорация)',
      variant: 'Подбор по площади поля, напору насосной станции и проекту ПНР',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'По проекту (возможны меры поддержки мелиорации)',
      availability: 'По спецификации поля (RFQ)',
      source: 'Росагролизинг — мелиорация АПК',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp',
      techRanges: { working_width_m: '400.0' },
      attributes: [{ label: 'Охват', value: 'Круговое / фронтальное орошение' }, { label: 'Режим', value: 'Индивидуальное ТЗ (RFQ)' }]
    },
    /* === UTILITIES (SEPARATED SEGMENT) === */
    {
      id: 'ref-utilities-kdm-kamaz',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник РФ-спецмашин · без выдуманных цен',
      category: 'utilities',
      subcategory: 'Комбинированные дорожные машины (КДМ)',
      brand: 'Ряжский АРЗ / Коминвест / КАМАЗ',
      model: 'КДМ на шасси КАМАЗ / ГАЗон NEXT (всесезонная)',
      variant: 'Пескоразбрасыватель, отвал, поливомоечное и сменное оборудование',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (уточняется по ТЗ)',
      availability: 'Изготовление / подбор под ТЗ оператора',
      source: 'Типовые линейки РФ-заводов КДМ',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-utilities.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      techRanges: { mass_kg: 20500, volume_m3: '9.0' },
      attributes: [{ label: 'Класс', value: 'Дорожно-коммунальная (КДМ)' }, { label: 'Шасси', value: 'РФ (ОТТС + надстройка)' }]
    },
    {
      id: 'ref-kommash-ko440',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник РФ-спецмашин · без выдуманных цен',
      category: 'utilities',
      subcategory: 'Мусоровозы и ломовозы',
      brand: 'КОММАШ (Арзамас)',
      model: 'Мусоровоз с задней загрузкой КО-440 на шасси КАМАЗ',
      variant: 'Бункер 16–22 м³, коэффициент уплотнения до 6–7',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (уточняется по шасси и бункеру)',
      availability: 'По запросу на завод / дилерам РФ',
      source: 'Типовая линейка АО «КОММАШ»',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-utilities.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      techRanges: { volume_m3: '20.0', capacity_kg: 10000 },
      attributes: [{ label: 'Бункер', value: '16–22 м³' }, { label: 'Сегмент', value: 'ТКО и регоператоры' }]
    },
    {
      id: 'ref-kommash-ko507',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник РФ-спецмашин · без выдуманных цен',
      category: 'utilities',
      subcategory: 'Илососные и каналопромывочные машины',
      brand: 'КОММАШ (Арзамас) / Доркомтехника',
      model: 'Илососная / каналопромывочная машина КО-507АМ',
      variant: 'Цистерна 7–10 м³, вакуумный насос высокого ресурса',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (по комплектации)',
      availability: 'Под заказ / подбор шасси КАМАЗ',
      source: 'Линейка коммунального машиностроения РФ',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-utilities.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      techRanges: { volume_m3: '8.0' },
      attributes: [{ label: 'Цистерна', value: '7–10 м³' }, { label: 'Назначение', value: 'Водоканал и промышленное ЖКХ' }]
    },
    {
      id: 'ref-tonar-t3-13',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'trucks',
      subcategory: 'Полуприцепы (тент / реф / самосвал)',
      brand: 'ТОНАР (МЗ «Тонар»)',
      model: 'ТОНАР T3-13 (шторный полуприцеп 13.6 м)',
      variant: '3 оси (9 т), шторно-бортовая рама, ЭПТС, совместим с полуприцепным кодом RADAR',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (проверка 719-ПП / прицепной техники)',
      availability: 'По запросу на завод МЗ «Тонар»',
      source: 'Каталог МЗ «Тонар» (tonar.info)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/v5-service-trucks.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/trucks-480.webp',
      techRanges: { mass_kg: 6850, capacity_kg: 32000, volume_m3: '90.0' },
      attributes: [{ label: 'Длина', value: '13.6 м (33 европаллеты)' }, { label: 'RADAR ID', value: 'semi_trailer / trailer' }]
    },
    /* === MINING & OIL/GAS (BESPOKE RFQ) === */
    {
      id: 'rfq-belaz-7555b',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · индивидуальное ТЗ',
      category: 'mining-oilgas',
      subcategory: 'Карьерные самосвалы и экскаваторы',
      brand: 'БЕЛАЗ',
      model: 'Карьерный самосвал БЕЛАЗ-7555B (55 т)',
      variant: 'Дизель 700–760 л.с., ГМП, карьерная логистика (RADAR REVIEW_ONLY)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Проектное структурирование с НДС 22%',
      availability: 'Индивидуальный запрос и правовая проверка (RFQ)',
      source: 'belaz.by + РАДАR REVIEW_ONLY (mining)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-mining-oilgas.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      techRanges: { mass_kg: 44000, capacity_kg: 55000, power_kw: 560, volume_m3: '33.6' },
      attributes: [{ label: 'Грузоподъёмность', value: '55 т' }, { label: 'Режим', value: 'Индивидуальный проект (RFQ)' }]
    },
    {
      id: 'rfq-urb-2a2-rig',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · буровое ТЭК',
      category: 'mining-oilgas',
      subcategory: 'Буровые и нефтепромысловые установки',
      brand: 'ЗиМ / Буровые машины РФ',
      model: 'Буровая установка УРБ-2А2 / УРБ-2Д3 на шасси КАМАЗ/Урал',
      variant: 'Геологоразведочное и гидрогеологическое бурение до 300–500 м (гражданский профиль)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'По спецификации шасси + бурового комплекса',
      availability: 'Изготовление по техническому заданию (RFQ)',
      source: 'Типовые технические параметры УРБ-2А2',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-mining-oilgas.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      techRanges: { reach_m: '300.0', capacity_kg: 4500 },
      attributes: [{ label: 'Глубина бурения', value: 'До 300 м' }, { label: 'Допуск', value: 'Гражданский геофизический профиль' }]
    },
    {
      id: 'rfq-drilling-rig-tek',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · индивидуальное ТЗ',
      category: 'mining-oilgas',
      subcategory: 'Буровые и нефтепромысловые установки',
      brand: 'Уралмаш / предприятия ТЭК',
      model: 'Буровая установка и компрессорная станция ТЭК',
      variant: 'Под проект разработки месторождения / ГРР + шеф-монтаж',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Этапное финансирование + авансовые транши',
      availability: 'Только по техническому заданию (RFQ)',
      source: 'Эксперт РА (ТЭК) / ОПО',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/asset-check.html?intent=find',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      attributes: [{ label: 'Допуск', value: 'ОПО Ростехнадзора' }, { label: 'Авансирование', value: 'Доступен отдельный продукт RADAR' }]
    },
    /* === EQUIPMENT === */
    {
      id: 'ref-industrial-cnc-center',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник оборудования · без выдуманных цен',
      category: 'equipment',
      subcategory: 'Станки с ЧПУ и металлообработка',
      brand: 'Станкостроение (ЧПУ)',
      model: 'Фрезерный обрабатывающий центр с ЧПУ (3–5 осей)',
      variant: 'Серийная металлообработка, ПНР и гарантийное сопровождение',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по спецификации и условиям ГТД/РФ',
      availability: 'Со склада поставщика или под заказ',
      source: 'guide-industrial.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-industrial.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      attributes: [{ label: 'Применение', value: 'Металлообработка' }, { label: 'Услуга', value: 'ПНР и обучение персонала' }]
    },
    {
      id: 'ref-food-packaging-line',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник оборудования · без выдуманных цен',
      category: 'equipment',
      subcategory: 'Пищевое и упаковочное оборудование',
      brand: 'Бестром / Русская Трапеза / линии розлива',
      model: 'Автоматическая линия розлива и фасовки (AISI 304)',
      variant: 'Комплектная поставка для пищевого производства под производительность',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по проекту',
      availability: 'По ТЗ (RFQ)',
      source: 'v5-service-equipment.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/v5-service-equipment.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      attributes: [{ label: 'Отрасль', value: 'Пищепром и упаковка' }, { label: 'Подбор', value: 'По производительности л/ч или уп/мин' }]
    },
    {
      id: 'rfq-packaging-polygraphy',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · упаковка и печать',
      category: 'equipment',
      subcategory: 'Деревообработка и полиграфия',
      brand: 'Линии упаковки / полиграфии',
      model: 'Линия гофропроизводства, термоусадки и флексопечати',
      variant: 'Отдельная специализация упаковки и печати под ПНР на площадке',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС / с учётом шеф-монтажа и ПНР',
      availability: 'По ТЗ производства (RFQ)',
      source: 'guide-industrial.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-industrial.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      techRanges: { power_kw: 45 },
      attributes: [{ label: 'Специализация', value: 'Упаковка и полиграфия' }, { label: 'Сервис', value: 'Пусконаладка (ПНР)' }]
    },
    {
      id: 'ref-stan-cnc-lathe',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник станкостроения · без выдуманных цен',
      category: 'equipment',
      subcategory: 'Станки с ЧПУ и металлообработка',
      brand: 'СТАН / СтанкоМашСтрой',
      model: 'Токарно-фрезерный центр ЧПУ (серийное металлообрабатывающее производство)',
      variant: 'Ось C, приводной инструмент, возможна проверка реестра 719-ПП',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (уточняется по стойке ЧПУ)',
      availability: 'По спецификации детали и ТЗ',
      source: 'guide-industrial.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-industrial.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      techRanges: { power_kw: 22, mass_kg: 5200 },
      attributes: [{ label: 'Тип', value: 'Токарный с ЧПУ' }, { label: 'Подбор', value: 'С проверкой ПНР и 719-ПП' }]
    },
    /* === ENERGY === */
    {
      id: 'ref-energy-container-dgu',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник генерации · без выдуманных цен',
      category: 'energy',
      subcategory: 'Дизельные электростанции (ДГУ)',
      brand: 'ТСС / ПСМ (на базе ЯМЗ / ТМЗ)',
      model: 'Контейнерная электростанция ДГУ / ГПУ 200–1 000 кВт',
      variant: 'Исполнение «Север», когенерация и АВР',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Уточняется по мощности кВт',
      availability: 'Сборка под ТЗ / наличие на складах',
      source: 'guide-energy.html & catalog/selection/energy/',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/energy/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      techRanges: { power_kw: 500 },
      attributes: [{ label: 'Мощность', value: '200–1 000 кВт' }, { label: 'Исполнение', value: 'Утеплённый контейнер' }]
    },
    {
      id: 'rfq-gpu-cogen-station',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · газопоршневая генерация',
      category: 'energy',
      subcategory: 'Газопоршневые установки (ГПУ)',
      brand: 'ПСМ / газопоршневые энергоцентры',
      model: 'Газопоршневой энергоцентр (ГПУ) 500–2 000 кВт с утилизацией тепла',
      variant: 'Собственная генерация промплощадки / теплиц / ЦОД по ТУ на газ',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Проектная сметная стоимость (RFQ)',
      availability: 'Под заказ с проектом ПНР',
      source: 'guide-energy.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-energy.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      techRanges: { power_kw: 1500 },
      attributes: [{ label: 'Топливо', value: 'Природный / попутный газ' }, { label: 'Режим', value: 'Индивидуальное ТЗ (RFQ)' }]
    },
    /* === COMPUTE / IT === */
    {
      id: 'ref-yadro-vegman-r220',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'compute',
      subcategory: 'Стоечные корпоративные серверы',
      brand: 'YADRO',
      model: 'Сервер YADRO VEGMAN R220 (2U)',
      variant: 'Корпоративный 2U сервер, Intel Xeon Scalable, OpenBMC, 80 PLUS Platinum',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (уточняется по конфигурации ОЗУ/NVMe)',
      availability: 'По спецификации у авторизованных интеграторов',
      source: 'Официальный каталог YADRO (yadro.com)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/compute/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/compute-480.webp',
      attributes: [
        { label: 'Форм-фактор', value: '2U (19" стойка)' },
        { label: 'Управление', value: 'OpenBMC' },
        { label: 'Назначение', value: 'ЦОД, виртуализация, СУБД' }
      ]
    },
    /* === MEDICAL === */
    {
      id: 'ref-elektron-ct',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник производителя · без выдуманных цен',
      category: 'medical',
      subcategory: 'МРТ, КТ и рентген-диагностика',
      brand: 'НИПК «Электрон»',
      model: 'Компьютерный томограф НИПК «Электрон» (КТР 16–128 срезов)',
      variant: 'Российская диагностическая система с РУ Росздравнадзора',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Проверка освобождения от НДС по ст. 149 НК РФ и коду РУ',
      availability: 'Под проект клиники (вкл. подготовку кабинета)',
      source: 'Официальный каталог НИПК «Электрон» (electronxray.com)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-medical.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/medical-480.webp',
      attributes: [
        { label: 'Срезы', value: '16–128 срезов' },
        { label: 'Производитель', value: 'РФ (Санкт-Петербург)' },
        { label: 'Допуск', value: 'РУ Росздравнадзора' }
      ]
    },
    {
      id: 'ref-dental-cbct-unit',
      kind: 'reference',
      provenance: 'catalog_reference',
      provenanceLabel: 'Справочник медоборудования · без выдуманных цен',
      category: 'medical',
      subcategory: 'Стоматологическое оснащение',
      brand: 'Стоматологические КЛКТ и установки (с РУ РФ)',
      model: 'Стоматологический комплекс + 3D-томограф (КЛКТ)',
      variant: 'Оснащение частных клиник (RADAR asset: dental_equipment)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Проверка освобождения от НДС при наличии РУ',
      availability: 'По спецификации клиники и проекту РПН',
      source: 'guide-medical.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-medical.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/medical-480.webp',
      attributes: [{ label: 'RADAR ID', value: 'dental_equipment' }, { label: 'Допуск', value: 'РУ + СанПиН рентген-кабинета' }]
    },
    /* === PROPERTY (BESPOKE RFQ) === */
    {
      id: 'rfq-warehouse-egrn',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · выписка ЕГРН',
      category: 'property',
      subcategory: 'Склады класса A/B и логистика',
      brand: 'Объект ЕГРН (коммерческая недвижимость)',
      model: 'Складской / производственный комплекс по выписке ЕГРН',
      variant: 'Купля-продажа объекта с землёй под длительный финансовый лизинг',
      condition: 'used',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Индивидуальная оценка объекта + НДС продавца',
      availability: 'Индивидуальный разбор и проверка ЕГРН (RFQ)',
      source: 'v5-service-property.html',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/v5-service-property.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/property-480.webp',
      attributes: [{ label: 'Оформление', value: 'Сделка по ЕГРН + земельный участок' }, { label: 'Режим', value: 'Индивидуальный проект (RFQ)' }]
    },
    /* === RAIL (SEPARATED + BESPOKE RFQ) === */
    {
      id: 'rfq-ovk-12-9853',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · заводской номер РЖД',
      category: 'rail',
      subcategory: 'Грузовые и специализированные вагоны',
      brand: 'НПК «ОВК» (Тихвинский ВСЗ)',
      model: 'Полувагон универсальный 12-9853 (75 т, 92 м³)',
      variant: 'Тележка 18-9855 (25 тс), срок службы 32 года, RADAR REVIEW_ONLY (rail)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% (партия / сетевые номера РЖД)',
      availability: 'По заявке оператора / крупному контракту (RFQ)',
      source: 'Каталог НПК «ОВК» (на 2026-12-14)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/rail-water/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [
        { label: 'Грузоподъёмность', value: '75 т (92 м³)' },
        { label: 'Тележка / нагрузка', value: '18-9855 · 25 тс' },
        { label: 'Срок службы', value: '32 года' }
      ]
    },
    {
      id: 'rfq-tem18dm-loco',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · приписка путей',
      category: 'rail',
      subcategory: 'Локомотивы и маневровые тепловозы',
      brand: 'БМЗ / ТМХ',
      model: 'Маневровый тепловоз серии ТЭМ18ДМ',
      variant: 'Для промпредприятий и путей необщего пользования (RADAR REVIEW_ONLY)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Проектная структура',
      availability: 'Индивидуальный запрос / заказ с завода',
      source: 'ГТЛК / справочник локомотивостроения РФ',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-rail-water.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [{ label: 'Тип', value: 'Маневровый локомотив' }, { label: 'Режим', value: 'REVIEW_ONLY (rail) / RFQ' }]
    },
    /* === WATER (SEPARATED + BESPOKE RFQ) === */
    {
      id: 'rfq-vessel-rsd59',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · судовой реестр',
      category: 'water',
      subcategory: 'Сухогрузы и танкеры река-море',
      brand: 'Верфи РФ (ОСК)',
      model: 'Сухогрузное судно класса «река-море» пр. RSD59',
      variant: 'Постройка на отечественных верфях, класс РС/РКО, RADAR REVIEW_ONLY (vessel)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Этапное финансирование строительства судна',
      availability: 'Стапельное строительство / флот по ТЗ (RFQ)',
      source: 'ГТЛК — Направление «Водный транспорт» (gtlk.ru)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-water.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [{ label: 'Регистр', value: 'РС / РКО' }, { label: 'Режим', value: 'REVIEW_ONLY (vessel) / RFQ' }]
    },
    {
      id: 'rfq-valday-45r',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · пассажирский флот',
      category: 'water',
      subcategory: 'Речные буксиры, баржи и пассажирский флот',
      brand: 'ЦКБ по СПК им. Р. Е. Алексеева',
      model: 'Скоростное судно на подводных крыльях «Валдай 45Р»',
      variant: '45 пассажиров, скорость до 65 км/ч, речные маршруты субъектов РФ (REVIEW_ONLY vessel)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Госпрограммы ГТЛК / верфи ОСК',
      availability: 'Проектная серия верфи (RFQ)',
      source: 'Официальные характеристики ЦКБ по СПК / ГТЛК',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-water.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [{ label: 'Вместимость', value: '45 пасс.' }, { label: 'Класс', value: 'РКО / REVIEW_ONLY (vessel)' }]
    },
    /* === AVIATION & UAV (PROPOSED RADAR EXTENSION + BESPOKE RFQ) === */
    {
      id: 'rfq-helicopter-mi8',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · Росавиация',
      category: 'aviation',
      subcategory: 'Вертолёты и региональные воздушные суда',
      brand: 'Вертолёты России',
      model: 'Гражданский вертолёт Ми-8АМТ / Ансат',
      variant: 'Вахтовые, санитарные и грузопассажирские рейсы (предложение в RADAR V3+)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'Проектное структурирование (индивидуальное ТЗ)',
      availability: 'Только проектный запрос (RFQ)',
      source: 'ГТЛК — Направление «Авиация» (gtlk.ru)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-aviation.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [{ label: 'Допуск', value: 'Сертификат Росавиации' }, { label: 'Контракт RADAR', value: 'Предложено расширение (aviation)' }]
    },
    {
      id: 'rfq-uav-bas-agro',
      kind: 'bespoke_rfq',
      provenance: 'bespoke_rfq_spec',
      provenanceLabel: 'Спецпроект / RFQ · учёт БАС',
      category: 'aviation',
      subcategory: 'Промышленные БАС и агродроны',
      brand: 'Отечественные БАС (РФ)',
      model: 'Промышленный комплекс БАС / БПЛА (мониторинг / АПК)',
      variant: 'Льготные программы БАС при наличии разрешения на полёты (предложение в RADAR V3+)',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: null,
      vatBasis: 'С НДС 22% / госпрограммы БАС',
      availability: 'Запрос спецификации поставщика (RFQ)',
      source: 'ГТЛК — Направление «Беспилотники» (gtlk.ru)',
      verifiedAt: '2026-12-14',
      detailUrl: '/leasing-holding-demo-20261216/guide-aviation.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [{ label: 'Учёт', value: 'Росавиация (БАС)' }, { label: 'Контракт RADAR', value: 'Предложено расширение (uav_bas)' }]
    },
    /* === CLEARLY BADGED SYNTHETIC LOCAL-PREVIEW QA LOTS === */
    {
      id: 'syn-truck-tractor-msk',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'trucks',
      subcategory: 'Седельные тягачи',
      brand: 'Sitrak / Shacman (тестовый пример)',
      model: 'Магистральный тягач 4x2 (тестовый лот)',
      variant: '540 л.с., спальная кабина, сцепка под тент',
      condition: 'new',
      region: 'Москва и МО',
      priceRub: 10800000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: в наличии у тестового поставщика',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/tractors/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/trucks-480.webp',
      attributes: [{ label: 'Мощность', value: '540 л.с.' }, { label: 'Пробег', value: '0 км (новый)' }, { label: 'Регион', value: 'Москва и МО' }]
    },
    {
      id: 'syn-excavator-22t-krd',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'machines',
      subcategory: 'Гусеничные и колёсные экскаваторы',
      brand: 'SANY / XCMG (тестовый пример)',
      model: 'Гусеничный экскаватор 22 т (тестовый лот)',
      variant: 'Ковш 1.1 м3, гидролиния, климат-контроль',
      condition: 'new',
      region: 'Краснодарский край',
      priceRub: 12400000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: срок поставки 10–14 дней',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/excavator-leasing.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      attributes: [{ label: 'Масса', value: '22 т' }, { label: 'Ковш', value: '1.1 м3' }, { label: 'Наработка', value: '0 м/ч' }]
    },
    {
      id: 'syn-farm-tractor-150',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'farm',
      subcategory: 'Тракторы (колёсные и гусеничные)',
      brand: 'МТЗ / Беларус (тестовый пример)',
      model: 'Колёсный трактор 155 л.с. (тестовый лот)',
      variant: '4x4, ВОМ, балласт, с/х навеска',
      condition: 'new',
      region: 'Ростовская область',
      priceRub: 6900000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: площадка дилера',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/guide-agriculture.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/farm-480.webp',
      attributes: [{ label: 'Мощность', value: '155 л.с.' }, { label: 'Колёсная база', value: '4x4' }, { label: 'Наработка', value: '0 м/ч' }]
    },
    {
      id: 'syn-cnc-center-spb',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'equipment',
      subcategory: 'Станки с ЧПУ и металлообработка',
      brand: 'Промышленное ЧПУ (тестовый пример)',
      model: '5-осевой обрабатывающий центр с ЧПУ (тестовый лот)',
      variant: 'Стойка Fanuc/Siemens-класса, магазин 24 инструмента',
      condition: 'new',
      region: 'Санкт-Петербург',
      priceRub: 18500000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: под заказ + пусконаладка',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/guide-industrial.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      attributes: [{ label: 'Оси', value: '5 осей' }, { label: 'Питание', value: '380 В' }, { label: 'Пусконаладка', value: 'Включена в смету отдельно' }]
    },
    {
      id: 'syn-gpu-node-msk',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'compute',
      subcategory: 'GPU-серверы и кластеры для ИИ',
      brand: 'ЦОД / AI-сервер (тестовый пример)',
      model: 'Серверный узел 8xGPU для ЦОД и ИИ (тестовый лот)',
      variant: '4U, NVMe-массив, резервное питание',
      condition: 'new',
      region: 'Москва и МО',
      priceRub: 24000000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: поставка и размещение в ЦОД',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/compute/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/compute-480.webp',
      attributes: [{ label: 'Форм-фактор', value: '4U' }, { label: 'Ускорители', value: '8xGPU' }]
    },
    {
      id: 'syn-used-excavator-ekb',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'machines',
      subcategory: 'Гусеничные и колёсные экскаваторы',
      brand: 'CAT / Komatsu (тестовый пример)',
      model: 'Экскаватор гусеничный с наработкой (тестовый лот)',
      variant: 'Выездная диагностика и проверка ПСМ (сток после возврата)',
      condition: 'used',
      returnedStock: true,
      region: 'Урал / Екатеринбург',
      priceRub: 7600000,
      vatBasis: 'С НДС / без НДС — зависит от собственника',
      availability: 'Тестовый статус: после возврата / диагностирован',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/v5-service-used-machines.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/machines-480.webp',
      attributes: [{ label: 'Состояние', value: 'После возврата (б/у)' }, { label: 'Наработка', value: '4 800 м/ч (пример)' }, { label: 'Год', value: '2022 (пример)' }]
    },
    {
      id: 'syn-used-car-fleet',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'cars',
      subcategory: 'Седаны и лифтбеки',
      brand: 'Корпоративный автопарк (тестовый пример)',
      model: 'Бизнес-седан с пробегом (тестовый лот)',
      variant: 'Проверка истории ГИБДД, залогов и ЛКП',
      condition: 'used',
      returnedStock: true,
      region: 'Москва и МО',
      priceRub: 2350000,
      vatBasis: 'Без НДС / с НДС от дилера (уточняется)',
      availability: 'Тестовый статус: изъятие / трейд-ин дилера',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/v5-service-used.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/cars-480.webp',
      attributes: [{ label: 'Состояние', value: 'С пробегом' }, { label: 'Пробег', value: '42 000 км (пример)' }, { label: 'Год', value: '2023 (пример)' }]
    },
    {
      id: 'syn-medical-mri',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'medical',
      subcategory: 'МРТ, КТ и рентген-диагностика',
      brand: 'Диагностика 1.5 Тл (тестовый пример)',
      model: 'Система МРТ / КТ для клиники (тестовый лот)',
      variant: 'С учётом требований к помещению и регистрации РУ',
      condition: 'new',
      region: 'Санкт-Петербург',
      priceRub: 32000000,
      vatBasis: 'Льгота НДС на медтехнику проверяется по РУ',
      availability: 'Тестовый статус: поставка под проект',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/guide-medical.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/medical-480.webp',
      attributes: [{ label: 'РУ Росздравнадзора', value: 'Проверяется до сделки' }, { label: 'Сервис', value: 'Гарантия и монтаж' }]
    },
    {
      id: 'syn-warehouse-hangar',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'property',
      subcategory: 'Производственные цеха и ангары',
      brand: 'Промышленный объект (тестовый пример)',
      model: 'Производственно-складской комплекс 1 500 м2 (тестовый лот)',
      variant: 'Сэндвич-панели, кран-балка, эстакада',
      condition: 'new',
      region: 'Краснодарский край',
      priceRub: 48000000,
      vatBasis: 'С НДС 22% / по договору купли-продажи',
      availability: 'Тестовый статус: готов к осмотру и оценке',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/guide-industrial-buildings.html',
      image: '/leasing-holding-demo-20261216/art/v46-categories/industrial-buildings-480.webp',
      attributes: [{ label: 'Площадь', value: '1 500 м2' }, { label: 'Высота', value: '9 м' }, { label: 'Мощность', value: '250 кВт' }]
    },
    {
      id: 'syn-rail-wagon',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'rail',
      subcategory: 'Грузовые и специализированные вагоны',
      brand: 'Ж/д подвижной состав (тестовый пример)',
      model: 'Полувагон / хоппер-зерновоз (тестовый лот)',
      variant: 'Сетевой номер, регистрация на ж/д инфраструктуре',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: 5600000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: партия от 5 единиц',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/rail-water/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/rail-water-480.webp',
      attributes: [{ label: 'Грузоподъёмность', value: '75 т' }, { label: 'Тип', value: 'Грузовой вагон' }]
    },
    {
      id: 'syn-energy-gpu',
      kind: 'synthetic_lot',
      provenance: 'synthetic_local_test',
      provenanceLabel: 'Тестовый лот · не публичная оферта',
      category: 'energy',
      subcategory: 'Газопоршневые установки (ГПУ)',
      brand: 'Энергогенерация (тестовый пример)',
      model: 'Газопоршневая электростанция 500 кВт (тестовый лот)',
      variant: 'Контейнерное исполнение, когенерация',
      condition: 'new',
      region: 'Вся РФ',
      priceRub: 29500000,
      vatBasis: 'С НДС 22% (учебный ориентир)',
      availability: 'Тестовый статус: комплектация под ТЗ',
      source: 'Локальный тестовый стенд маркетплейса',
      verifiedAt: '2026-12-13',
      detailUrl: '/leasing-holding-demo-20261216/catalog/selection/energy/',
      image: '/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',
      attributes: [{ label: 'Мощность', value: '500 кВт' }, { label: 'Топливо', value: 'Природный газ' }]
    }
  ];

  /* Transliteration & synonym dictionary across all 17 Russian leasing segments */
  const ALIASES = new Map([
    ['ховал', 'haval'], ['хавал', 'haval'], ['хавейл', 'haval'], ['джулион', 'jolion'], ['джолион', 'jolion'],
    ['джили', 'geely'], ['монжаро', 'monjaro'], ['лада', 'lada'], ['веста', 'vesta'],
    ['газель', 'газель'], ['gazel', 'газель'], ['gazelle', 'газель'], ['valday', 'валдай'],
    ['kamaz', 'камаз'], ['камаз', 'камаз'], ['sitrak', 'sitrak'], ['ситрак', 'sitrak'],
    ['shacman', 'shacman'], ['шакман', 'shacman'], ['sany', 'sany'], ['сани', 'sany'],
    ['excavator', 'экскаватор'], ['ekskavator', 'экскаватор'], ['traktor', 'трактор'], ['tractor', 'трактор'],
    ['pogruzchik', 'погрузчик'], ['forklift', 'вилочный'], ['sklad', 'склад'], ['cnc', 'чпу'],
    ['stanok', 'станок'], ['server', 'сервер'], ['gpu', 'gpu'], ['гпу', 'gpu'],
    ['мрт', 'мрт'], ['mri', 'мрт'], ['vagon', 'вагон'], ['wagon', 'вагон'],
    ['angary', 'ангар'], ['hangar', 'ангар'], ['gruzovik', 'грузовик'], ['tyagach', 'тягач'],
    ['chetra', 'четра'], ['четра', 'четра'], ['ref', 'рефрижератор'], ['реф', 'рефрижератор'],
    ['liaz', 'лиаз'], ['лиаз', 'лиаз'], ['paz', 'паз'], ['паз', 'паз'], ['nefaz', 'нефаз'], ['avtobus', 'автобус'],
    ['kirovets', 'кировец'], ['k7m', 'кировец'], ['rostselmash', 'ростсельмаш'], ['rsm', 'ростсельмаш'], ['acros', 'acros'],
    ['belarus', 'беларус'], ['mtz', 'мтз'], ['belaz', 'белаз'], ['белаз', 'белаз'],
    ['ovk', 'овк'], ['полувагон', 'полувагон'], ['teplovoz', 'тепловоз'],
    ['sudno', 'судно'], ['rsd59', 'rsd59'], ['баржа', 'баржа'], ['вертолет', 'вертолет'],
    ['bpla', 'бпла'], ['bas', 'бас'], ['dron', 'дрон'], ['yadro', 'yadro'], ['vegman', 'vegman'], ['вегман', 'vegman'],
    ['elektron', 'электрон'], ['кт', 'кт'], ['tonar', 'тонар'], ['кдм', 'кдм'], ['мусоровоз', 'мусоровоз'],
    ['dgu', 'дгу'], ['буровая', 'буровая'], ['umg', 'umg']
  ]);

  const STOP_WORDS = new Set(['в', 'на', 'для', 'и', 'по', 'лизинг', 'купить', 'взять']);

  let extraFilters = {
    subcategory: 'all',
    provenance: 'all'
  };

  function normalizeText(value) {
    return String(value || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^а-яa-z0-9]+/g, ' ')
      .trim();
  }

  function tokenize(value) {
    const clean = normalizeText(value);
    if (!clean) return [];
    return clean.split(/\s+/).filter(Boolean);
  }

  function damerauLevenshtein(a, b) {
    const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    let old = null;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        let cost = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (old && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          cost = Math.min(cost, old[j - 2] + 1);
        }
        cur.push(cost);
      }
      old = prev.slice();
      for (let k = 0; k < cur.length; k++) prev[k] = cur[k];
    }
    return prev[b.length];
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function allItems() {
    const supplierDrafts = readJson(SUPPLIER_DRAFTS_KEY, []);
    const directory=[{"id":"directory-bmw-3-series","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW 3 Series","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/3-series/","attributes":[]},{"id":"directory-bmw-5-series","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW 5 Series","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/5-series/","attributes":[]},{"id":"directory-bmw-7-series","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW 7 Series","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/7-series/","attributes":[]},{"id":"directory-bmw-i4","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW i4","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/i4/","attributes":[]},{"id":"directory-bmw-i5","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW i5","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/i5/","attributes":[]},{"id":"directory-bmw-i7","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW i7","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/i7/","attributes":[]},{"id":"directory-bmw-x1","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW X1","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/x1/","attributes":[]},{"id":"directory-bmw-x2","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW X2","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/x2/","attributes":[]},{"id":"directory-bmw-x3","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW X3","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/x3/","attributes":[]},{"id":"directory-bmw-x5","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW X5","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/x5/","attributes":[]},{"id":"directory-bmw-x6","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW X6","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/x6/","attributes":[]},{"id":"directory-bmw-x7","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"BMW","model":"BMW X7","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/bmw/x7/","attributes":[]},{"id":"directory-chery-arrizo-8","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"CHERY","model":"CHERY Arrizo 8","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/chery/arrizo-8/","attributes":[]},{"id":"directory-chery-tiggo-7l","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"CHERY","model":"CHERY Tiggo 7L","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/chery/tiggo-7l/","attributes":[]},{"id":"directory-chery-tiggo-9","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"CHERY","model":"CHERY Tiggo 9","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/chery/tiggo-9/","attributes":[]},{"id":"directory-ford-bronco-sport","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Ford","model":"Ford Bronco Sport","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/ford/bronco-sport/","attributes":[]},{"id":"directory-ford-explorer","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Ford","model":"Ford Explorer","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/ford/explorer/","attributes":[]},{"id":"directory-ford-mustang-mach-e","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Ford","model":"Ford Mustang Mach-E","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/ford/mustang-mach-e/","attributes":[]},{"id":"directory-geely-atlas","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely Atlas","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/atlas/","attributes":[]},{"id":"directory-geely-cityray","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely Cityray","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/cityray/","attributes":[]},{"id":"directory-geely-coolray","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely Coolray","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/coolray/","attributes":[]},{"id":"directory-geely-ex5","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely EX5","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/ex5/","attributes":[]},{"id":"directory-geely-ex5-em-i","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely EX5 EM-i","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/ex5-em-i/","attributes":[]},{"id":"directory-geely-monjaro","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely Monjaro","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/monjaro/","attributes":[]},{"id":"directory-geely-okavango","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely Okavango","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/okavango/","attributes":[]},{"id":"directory-geely-preface","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Geely","model":"Geely Preface","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/geely/preface/","attributes":[]},{"id":"directory-haval-dargo","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL Dargo","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/dargo/","attributes":[]},{"id":"directory-haval-dargo-x","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL Dargo X","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/dargo-x/","attributes":[]},{"id":"directory-haval-f7","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL F7","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/f7/","attributes":[]},{"id":"directory-haval-f7x","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL F7x","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/f7x/","attributes":[]},{"id":"directory-haval-h3","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL H3","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/h3/","attributes":[]},{"id":"directory-haval-h5","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL H5","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/h5/","attributes":[]},{"id":"directory-haval-h7","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL H7","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/h7/","attributes":[]},{"id":"directory-haval-h9","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL H9","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/h9/","attributes":[]},{"id":"directory-haval-jolion","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL Jolion","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/jolion/","attributes":[]},{"id":"directory-haval-m6","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"HAVAL","model":"HAVAL M6","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/haval/m6/","attributes":[]},{"id":"directory-hyundai-elantra","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai Elantra","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/elantra/","attributes":[]},{"id":"directory-hyundai-ioniq-5","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai IONIQ 5","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/ioniq-5/","attributes":[]},{"id":"directory-hyundai-ioniq-6","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai IONIQ 6","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/ioniq-6/","attributes":[]},{"id":"directory-hyundai-kona","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai Kona","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/kona/","attributes":[]},{"id":"directory-hyundai-palisade","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai Palisade","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/palisade/","attributes":[]},{"id":"directory-hyundai-santa-fe","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai Santa Fe","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/santa-fe/","attributes":[]},{"id":"directory-hyundai-sonata","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai Sonata","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/sonata/","attributes":[]},{"id":"directory-hyundai-tucson","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Hyundai","model":"Hyundai Tucson","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/hyundai/tucson/","attributes":[]},{"id":"directory-lada-aura","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Aura","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/aura/","attributes":[]},{"id":"directory-lada-granta","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Granta","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/granta/","attributes":[]},{"id":"directory-lada-iskra","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Iskra","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/iskra/","attributes":[]},{"id":"directory-lada-largus","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Largus","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/largus/","attributes":[]},{"id":"directory-lada-niva-legend","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Niva Legend","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/niva-legend/","attributes":[]},{"id":"directory-lada-niva-travel","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Niva Travel","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/niva-travel/","attributes":[]},{"id":"directory-lada-vesta","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"LADA","model":"LADA Vesta в лизинг","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/lada/vesta/","attributes":[]},{"id":"directory-toyota-4runner","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota 4Runner","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/4runner/","attributes":[]},{"id":"directory-toyota-bz","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota bZ","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/bz/","attributes":[]},{"id":"directory-toyota-c-hr","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota C-HR","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/c-hr/","attributes":[]},{"id":"directory-toyota-camry","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota Camry","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/camry/","attributes":[]},{"id":"directory-toyota-corolla","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota Corolla","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/corolla/","attributes":[]},{"id":"directory-toyota-corolla-cross","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota Corolla Cross","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/corolla-cross/","attributes":[]},{"id":"directory-toyota-highlander","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota Highlander","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/highlander/","attributes":[]},{"id":"directory-toyota-land-cruiser","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota Land Cruiser","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/land-cruiser/","attributes":[]},{"id":"directory-toyota-prius","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota Prius","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/prius/","attributes":[]},{"id":"directory-toyota-rav4","kind":"reference","provenance":"catalog_reference","category":"cars","brand":"Toyota","model":"Toyota RAV4","variant":"Подбор у поставщика","condition":"new","region":"Вся РФ","priceRub":null,"availability":"По запросу","detailUrl":"/leasing-holding-demo-20261216/catalog/cars/toyota/rav4/","attributes":[]}];const existing=new Set(ITEMS.filter(x=>x.kind==='reference').map(x=>x.model.toLocaleLowerCase('ru')));return [...ITEMS,...directory.filter(x=>!existing.has(x.model.toLocaleLowerCase('ru'))), ...supplierDrafts];
  }

  function buildSearchHaystack(item) {
    const cat = TAXONOMY.find(t => t.id === item.category);
    const attrs = (item.attributes || []).map(a => `${a.label} ${a.value}`).join(' ');
    return tokenize([
      item.model,
      item.brand,
      item.subcategory,
      item.variant,
      item.region,
      cat ? cat.label : '',
      attrs
    ].join(' '));
  }

  function scoreItem(item, terms, allowFuzzy) {
    if (!terms.length) return 0;
    const words = buildSearchHaystack(item);
    let total = 0;
    for (const term of terms) {
      let best = Infinity;
      for (const word of words) {
        if (word === term) best = Math.min(best, 0);
        else if (word.startsWith(term)) best = Math.min(best, 1);
        else if (term.length >= 4 && word.includes(term)) best = Math.min(best, 2);
        else if (allowFuzzy && term.length >= 4 && Math.abs(word.length - term.length) <= 1 && damerauLevenshtein(term, word) <= 1) {
          best = Math.min(best, 5);
        }
      }
      if (!Number.isFinite(best)) return Infinity;
      total += best;
    }
    return total;
  }

  function matchesCategory(itemCategory, requestedCategory) {
    if (requestedCategory === 'all' || !requestedCategory) return true;
    if (requestedCategory === 'rail-water') return itemCategory === 'rail' || itemCategory === 'water';
    if (requestedCategory === 'return') return true;
    return itemCategory === requestedCategory;
  }

  function matchesCondition(item, requestedCondition) {
    if (requestedCondition === 'all' || !requestedCondition) return true;
    if (requestedCondition === 'returned') return Boolean(item.returnedStock) || item.condition === 'used';
    return item.condition === requestedCondition;
  }

  function filterItems({ category = 'all', condition = 'all', region = 'all', kind = 'all', subcategory, provenance, query = '', sort = 'relevance' } = {}) {
    const activeSubcat = subcategory ?? extraFilters.subcategory ?? 'all';
    const activeProv = provenance ?? extraFilters.provenance ?? 'all';
    const effectiveCondition = category === 'return' && condition === 'all' ? 'returned' : condition;
    const rawTerms = tokenize(query).filter(t => !STOP_WORDS.has(t)).map(t => ALIASES.get(t) || t);

    const base = allItems().filter(item => {
      if (!matchesCategory(item.category, category)) return false;
      if (!matchesCondition(item, effectiveCondition)) return false;
      if (region !== 'all' && item.region !== region) return false;
      if (kind !== 'all' && item.kind !== kind) return false;
      if (activeProv !== 'all' && item.kind !== activeProv) return false;
      if (activeSubcat !== 'all' && item.subcategory !== activeSubcat) return false;
      return true;
    });

    let matched = rawTerms.length
      ? base.map(item => ({ item, score: scoreItem(item, rawTerms, false) })).filter(x => Number.isFinite(x.score))
      : base.map(item => ({ item, score: 0 }));

    if (rawTerms.length && !matched.length) {
      matched = base.map(item => ({ item, score: scoreItem(item, rawTerms, true) })).filter(x => Number.isFinite(x.score));
    }

    const kindRank = { reference: 0, bespoke_rfq: 1, synthetic_lot: 2, supplier_draft: 3 };
    matched.sort((a, b) => {
      if (sort === 'price_asc') {
        const pa = a.item.priceRub ?? Number.MAX_SAFE_INTEGER;
        const pb = b.item.priceRub ?? Number.MAX_SAFE_INTEGER;
        if (pa !== pb) return pa - pb;
      } else if (sort === 'price_desc') {
        const pa = a.item.priceRub ?? -1;
        const pb = b.item.priceRub ?? -1;
        if (pa !== pb) return pb - pa;
      }
      if (a.score !== b.score) return a.score - b.score;
      const ra = kindRank[a.item.kind] ?? 9;
      const rb = kindRank[b.item.kind] ?? 9;
      if (ra !== rb) return ra - rb;
      return a.item.model.localeCompare(b.item.model, 'ru');
    });

    return matched.map(x => x.item);
  }

  function getIds(key) {
    const arr = readJson(key, []);
    return Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : [];
  }

  function toggleId(key, id, max = 20) {
    const list = getIds(key);
    const idx = list.indexOf(id);
    if (idx >= 0) {
      list.splice(idx, 1);
      writeJson(key, list);
      return { added: false, list };
    }
    if (list.length >= max) {
      return { added: false, full: true, list };
    }
    list.push(id);
    writeJson(key, list);
    return { added: true, list };
  }

  function addSupplierDraft(draft) {
    const drafts = readJson(SUPPLIER_DRAFTS_KEY, []);
    const id = 'sup-draft-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const cat = TAXONOMY.find(t => t.id === draft.category) || TAXONOMY[0];
    const item = {
      id,
      kind: 'supplier_draft',
      provenance: 'local_supplier_draft_pending_moderation',
      provenanceLabel: 'Локальный черновик поставщика · на модерации',
      category: cat.id,
      subcategory: draft.subcategory || cat.subcategories[0],
      brand: draft.brand,
      model: draft.model,
      variant: draft.variant || 'Спецификация поставщика',
      condition: draft.condition === 'used' ? 'used' : 'new',
      region: draft.region || 'Вся РФ',
      priceRub: draft.priceRub || null,
      vatBasis: draft.vatBasis || 'Уточняется поставщиком',
      availability: draft.availability || 'На модерации',
      source: `Черновик поставщика (${draft.supplierName})`,
      verifiedAt: new Date().toISOString().slice(0, 10),
      detailUrl: cat.route,
      image: cat.image,
      attributes: [
        { label: 'Поставщик', value: draft.supplierName },
        { label: 'Статус модерации', value: 'Ожидает проверки (локально)' }
      ]
    };
    drafts.unshift(item);
    writeJson(SUPPLIER_DRAFTS_KEY, drafts.slice(0, 15));
    return item;
  }

  function regions() {
    return [...new Set(allItems().map(i => i.region))].sort((a, b) => a.localeCompare(b, 'ru'));
  }

  window.LHMarketplaceStore = {
    ONTOLOGY_CONTRACT_VERSION,
    TAXONOMY,
    FINANCING_MECHANISMS,
    allItems,
    filterItems,
    regions,
    getCategoryMeta: id => TAXONOMY.find(t => t.id === id) || null,
    getById: id => allItems().find(x => x.id === id) || null,
    setExtraFilters(next = {}) {
      extraFilters = {
        subcategory: typeof next.subcategory === 'string' && next.subcategory ? next.subcategory : extraFilters.subcategory,
        provenance: typeof next.provenance === 'string' && next.provenance ? next.provenance : extraFilters.provenance
      };
    },
    getExtraFilters: () => ({ ...extraFilters }),
    resetExtraFilters() {
      extraFilters = { subcategory: 'all', provenance: 'all' };
    },
    getShortlist: () => getIds(SHORTLIST_KEY),
    toggleShortlist: id => toggleId(SHORTLIST_KEY, id, 30),
    getCompare: () => getIds(COMPARE_KEY),
    toggleCompare: id => toggleId(COMPARE_KEY, id, 4),
    clearCompare: () => writeJson(COMPARE_KEY, []),
    addSupplierDraft,
    getSupplierDrafts: () => readJson(SUPPLIER_DRAFTS_KEY, []),
    formatRub: n => Number.isFinite(n) ? Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽' : 'По запросу',
    buildCalcUrl(item) {
      const model = encodeURIComponent(item.model);
      if (Number.isFinite(item.priceRub) && item.priceRub >= 500000 && item.priceRub <= 150000000) {
        const adv = Math.round(item.priceRub * 0.2);
        return `/leasing-holding-demo-20261216/index.html?model=${model}#calc=v3,${Math.round(item.priceRub)},${adv},36,4,8`;
      }
      return `/leasing-holding-demo-20261216/index.html?model=${model}#calc-section`;
    }
  };
})();
