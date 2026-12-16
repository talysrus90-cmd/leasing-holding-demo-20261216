/* Two-Sided Switchable Marketplace UI (CSP-safe, history-persisted, idempotent intake + offline fallback) */
(() => {
  'use strict';

  const store = window.LHMarketplaceStore;
  const flags = window.LHFeatureFlags;
  if (!store) return;

  const byId = id => document.getElementById(id);

  function iconUse(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'v46-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '/leasing-holding-demo-20261216/art/v46-icons.svg#' + name);
    svg.appendChild(use);
    return svg;
  }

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

  /* Inject compact switchable marketplace bridge on /leasing-holding-demo-20261216/catalog.html */
  function mountCatalogBridge() {
    if (location.pathname !== '/leasing-holding-demo-20261216/catalog.html') return;
    const existing = byId('v46-catalog-mkt-bridge');
    const count = store.getShortlist().length;
    if (existing) {
      const countEl = byId('v46-catalog-shortlist-count');
      if (countEl) countEl.textContent = String(count);
      flags?.apply(document);
      return;
    }
    const finder = byId('find-property');
    if (!finder) return;
    const banner = el('aside', {
      id: 'v46-catalog-mkt-bridge',
      className: 'v46-mkt-banner',
      'data-lh-marketplace-feature': ''
    }, [
      el('div', {}, [
        el('strong', {}, [iconUse('filter'), document.createTextNode(' Маркетплейс имущества')]),
        el('p', { textContent: `Избранное: ${count}` })
      ]),
      el('a', { className: 'button button-primary', href: '/leasing-holding-demo-20261216/marketplace.html', textContent: 'Открыть маркетплейс →' })
    ]);
    finder.before(banner);
    flags?.apply(document);
  }

  function mountMarketplacePage() {
    const root = byId('v46-marketplace-root');
    if (!root) return;

    const taxStrip = byId('mkt-tax-strip');
    const queryInput = byId('mkt-query');
    const catSelect = byId('mkt-category');
    const condSelect = byId('mkt-condition');
    const regSelect = byId('mkt-region');
    const sortSelect = byId('mkt-sort');
    const resetBtn = byId('mkt-reset');
    const statusEl = byId('mkt-status');
    const gridEl = byId('mkt-grid');
    const emptyEl = byId('mkt-empty');
    const emptyQueryText = byId('mkt-empty-query');
    const emptyResetBtn = byId('mkt-empty-reset');
    const emptyRfqBtn = byId('mkt-empty-rfq');
    const shortlistFilterBtn = byId('mkt-toggle-shortlist');
    const compareBtn = byId('mkt-open-compare');
    const compareCountEl = byId('mkt-compare-count');
    const shortlistCountEl = byId('mkt-shortlist-count');
    const comparePanel = byId('mkt-compare-panel');
    const compareBody = byId('mkt-compare-body');
    const compareClearBtn = byId('mkt-compare-clear');

    const detailDialog = byId('mkt-detail-dialog');
    const detailClose = byId('mkt-detail-close');
    const detailBody = byId('mkt-detail-body');

    const rfqForm = byId('mkt-rfq-form');
    const rfqAsset = byId('mkt-rfq-asset');
    const rfqCat = byId('mkt-rfq-category');
    const rfqCond = byId('mkt-rfq-condition');
    const rfqProd = byId('mkt-rfq-product');
    const rfqContact = byId('mkt-rfq-contact');
    const rfqConsent = byId('mkt-rfq-consent');
    const rfqSubmit = byId('mkt-rfq-submit');
    const rfqStatus = byId('mkt-rfq-status');


    let shortlistOnly = false;
    let lastTrigger = null;
    let stockMode=true,stockDeal="standard",stockPage=1,stockSequence=0,compareSequence=0,searchTimer=null;
    const quick=byId('lh-quick-models'),quickBrand=byId('lh-quick-brand'),quickModel=byId('lh-quick-model');
    const directView=new URLSearchParams(location.search).get('view')==='category';
    const excludedCats=new Set(["energy", "property", "rail", "water", "rail-water", "aviation"]);
    let quickCat='',modelLimit=24;
    const suggestions=byId('lh-search-suggestions');
    const fold=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim();
    // Opel is a known manufacturer, not evidence of stock or a specific model.
    const extraMakes=[{brand:'Opel',aliases:['опель'],category:'cars'}];
    function paintSuggestions(){
      if(!directView||!suggestions)return;
      suggestions.replaceChildren();
      const q=fold(queryInput.value);suggestions.hidden=!q;
      if(!q)return;
      const pool=store.allItems().filter(x=>!excludedCats.has(x.category)&&['reference','bespoke_rfq'].includes(x.kind)&&(catSelect.value==='all'||catSelect.value===x.category||catSelect.value==='rail-water'&&['rail','water'].includes(x.category)));
      const makes=[...new Map(pool.filter(x=>x.brand).map(x=>[fold(x.brand),{brand:x.brand,category:x.category,aliases:[]}])).values(),...extraMakes.filter(x=>catSelect.value==='cars'||catSelect.value==='all')];
      const seen=new Set();
      const add=(label,kind,fn)=>{if(seen.has(label)||suggestions.children.length>=9)return;seen.add(label);const b=el('button',{type:'button'},[el('span',{textContent:label}),el('small',{textContent:kind})]);b.addEventListener('click',fn);suggestions.append(b);};
      for(const x of makes.filter(x=>fold(x.brand).includes(q)||(x.aliases||[]).some(a=>fold(a).includes(q))).slice(0,4)){
        add(x.brand,'Марка',()=>{queryInput.value=x.brand;quickBrand.value='';quickModel.value='';renderGrid();queryInput.focus();});
      }
      for(const item of pool.filter(x=>fold(x.model).includes(q)).slice(0,7)){
        add(item.model,stockMode?'Поиск':'Модель',()=>{queryInput.value=item.model;suggestions.hidden=true;if(stockMode)renderGrid();else selectAsset(item,'Лизинг');});
      }
      add('Подобрать «'+queryInput.value.trim()+'»','Заявка',()=>{suggestions.hidden=true;emptyRfqBtn.click();});
    }
    function syncQuick(){
      if(!quick)return;
      const compact=directView&&!stockMode;
      quick.hidden=!compact;gridEl.classList.toggle('lh-compact-reference',compact);
      if(!compact)return;
      const category=catSelect.value;
      const pool=store.allItems().filter(x=>!excludedCats.has(x.category)&&['reference','bespoke_rfq'].includes(x.kind)&&(category==='all'||category===x.category||category==='rail-water'&&['rail','water'].includes(x.category))&&(condSelect.value==='all'||condSelect.value===x.condition));
      const oldBrand=quickCat===category?quickBrand.value:'',oldModel=quickCat===category?quickModel.value:'';
      quickCat=category;
      const brands=[...new Set(pool.map(x=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
      quickBrand.replaceChildren(el('option',{value:'',textContent:'Выберите марку'}),...brands.map(x=>el('option',{value:x,textContent:x})));
      if(brands.includes(oldBrand))quickBrand.value=oldBrand;
      const models=pool.filter(x=>quickBrand.value?x.brand===quickBrand.value:queryInput.value.trim()&&x.model.toLocaleLowerCase('ru').includes(queryInput.value.trim().toLocaleLowerCase('ru'))).sort((a,b)=>a.model.localeCompare(b.model,'ru'));
      quickModel.replaceChildren(el('option',{value:'',textContent:'Выберите модель'}),...models.map(x=>el('option',{value:x.id,textContent:x.model})));
      if(models.some(x=>x.id===oldModel))quickModel.value=oldModel;
      quickModel.disabled=!quickBrand.value&&!queryInput.value.trim();
    }
    quickBrand?.addEventListener('change',()=>{quickModel.value='';renderGrid();});
    quickModel?.addEventListener('change',()=>renderGrid());
    const stockCards=new Map();
    const readIds=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]').filter(x=>typeof x==='string').slice(0,30)}catch{return []}};
    const stockKey=k=>k+(stockDeal==='cession'?'_cession':'');
    const stockFav=()=>readIds(stockKey('lh_stock_fav_v1')),stockCmp=()=>readIds(stockKey('lh_stock_cmp_v1')).slice(0,4);
    function toggleStock(k,id,max){k=stockKey(k);const a=readIds(k),i=a.indexOf(id);if(i>=0)a.splice(i,1);else if(a.length<max)a.push(id);try{localStorage.setItem(k,JSON.stringify(a))}catch{}}
    function updateMode(){
      byId('lh-stock-tab').setAttribute('aria-pressed',String(stockMode&&stockDeal==='standard'));byId('lh-cession-tab').setAttribute('aria-pressed',String(stockMode&&stockDeal==='cession'));byId('lh-model-tab').setAttribute('aria-pressed',String(!stockMode));
      byId('lh-market-reference-note').hidden=stockMode;
      byId('mkt-subcategory')?.closest('.v46-field')?.toggleAttribute('hidden',stockMode);
      byId('lh-stock-pages').hidden=true;
    }
    const operatingLabel=v=>({operating:'На ходу',non_operating:'Не на ходу',unknown:'Уточняется'})[v];
    function stockSpecs(c){
      const s=c.specifications||{},out=[];
      if(operatingLabel(s.operating_state))out.push({label:'Техническое состояние',value:operatingLabel(s.operating_state)});
      if(Number.isInteger(s.power_hp))out.push({label:'Мощность',value:s.power_hp+' л. с.'});
      if(Number.isInteger(s.power_kw))out.push({label:'Мощность',value:s.power_kw+' кВт'});
      if(Number.isInteger(s.mass_kg))out.push({label:'Масса',value:s.mass_kg+' кг'});
      if(Array.isArray(s.dimensions_mm)&&s.dimensions_mm.length===3&&s.dimensions_mm.every(Number.isInteger))out.push({label:'Габариты',value:s.dimensions_mm.join(' × ')+' мм'});
      return out;
    }
    function stockItem(c){return {id:c.id,kind:'approved_stock',revision:c.revision,model:c.model,category:c.category,group:c.group,condition:c.condition,priceRub:c.price_rub,variant:[c.year?c.year+' г.':'',c.city,c.condition==='new'?'Новое':c.condition==='repossessed'?'Возвратное':'С пробегом'].filter(Boolean).join(' · '),deal:c.deal,photos:c.photos,operatingState:c.specifications?.operating_state,attributes:[...stockSpecs(c),...(c.deal==='cession'?[{label:'Оставшиеся обязательства',value:c.remaining_obligations_rub==null?'Уточняются':store.formatRub(c.remaining_obligations_rub)}]:[]),...(c.mileage===null?[]:[{label:'Пробег',value:c.mileage+' км'}]),...(c.hours===null?[]:[{label:'Наработка',value:c.hours+' м/ч'}]),{label:'НДС',value:({included:'Включён',excluded:'Не включён',not_applicable:'Без НДС',unknown:'Уточняется'})[c.vat]}]}}
    function photoSrc(sha){return '/api/__pilot/market/photo/'+sha+'/leasing-holding-demo-20261216/'}
    function gallery(item){
      const image=el('img',{src:photoSrc(item.photos[0]),alt:item.model,className:'lh-stock-photo',width:640,height:420});
      image.addEventListener('error',()=>{image.hidden=true;message.hidden=false});
      const message=el('p',{hidden:true,textContent:'Фотография недоступна'});
      const counter=el('span',{textContent:'1 / '+item.photos.length,'aria-live':'polite'});
      let index=0;
      const go=delta=>{index=(index+delta+item.photos.length)%item.photos.length;image.hidden=false;message.hidden=true;image.src=photoSrc(item.photos[index]);counter.textContent=(index+1)+' / '+item.photos.length};
      const prev=el('button',{type:'button',className:'v46-btn','aria-label':'Предыдущее фото',textContent:'‹'}),next=el('button',{type:'button',className:'v46-btn','aria-label':'Следующее фото',textContent:'›'});
      prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));
      return el('div',{className:'lh-stock-gallery'},[image,message,item.photos.length>1?el('div',{className:'lh-stock-photo-nav'},[prev,counter,next]):null]);
    }
    function stockActions(item){
      const buttons=[];
      if(['buy_and_lease','buy_only'].includes(item.deal))buttons.push(requestButton(item,'Собственные средства','Купить'));
      if(['buy_and_lease','lease_only'].includes(item.deal))buttons.push(requestButton(item,'Лизинг','Подать заявку'));
      if(item.deal==='cession')buttons.push(requestButton(item,'Переуступка','Обсудить переуступку'));
      return buttons;
    }
    async function stockFetch(params){
      const r=await fetch('/api/__pilot/market/lots/?'+new URLSearchParams(params),{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(8000)});
      if(!r.ok)throw Error('catalogue');return r.json();
    }
    async function renderStock(){
      const seq=++stockSequence;
      byId('lh-model-more').hidden=true;byId('lh-market-results-title').textContent=shortlistOnly?'Избранные предложения':'Предложения с пробегом';
      statusEl.textContent='Загружаем предложения…';gridEl.replaceChildren();emptyEl.hidden=true;
      try{
        const data=await stockFetch({deal:stockDeal,q:queryInput.value,category:catSelect.value,condition:condSelect.value,city:regSelect.value,sort:sortSelect.value,page:String(stockPage),...(shortlistOnly?{ids:stockFav().join(',')}:{})});
        if(seq!==stockSequence||!stockMode)return;
        if(stockPage>1&&data.total<=(stockPage-1)*40){stockPage=Math.max(1,Math.ceil(data.total/40));saveState();return renderStock()}
        const city=regSelect.value;
        regSelect.replaceChildren(el('option',{value:'all',textContent:'Любой город'}),...data.cities.map(x=>el('option',{value:x,textContent:x})));
        if(data.cities.includes(city))regSelect.value=city;
        for(const row of data.items){
          const item=stockItem(row);stockCards.set(item.id,item);
          const title=el('button',{type:'button',className:'lh-market-model-link',textContent:item.model});
          const open=()=>openDetail(item,title);
          title.addEventListener('click',open);
          const photo=el('img',{src:photoSrc(item.photos[0]),alt:item.model,loading:'lazy',width:640,height:420,className:'lh-stock-photo'});
          const photoButton=el('button',{type:'button',className:'lh-stock-photo-button','aria-label':'Открыть '+item.model},[photo]);
          photoButton.addEventListener('click',open);
          const fav=el('button',{type:'button',className:'v46-btn','aria-pressed':String(stockFav().includes(item.id)),textContent:stockFav().includes(item.id)?'Сохранено':'Сохранить'});
          fav.addEventListener('click',()=>{
            toggleStock('lh_stock_fav_v1',item.id,30);
            const saved=stockFav().includes(item.id);
            fav.setAttribute('aria-pressed',String(saved));
            fav.textContent=saved?'Сохранено':'Сохранить';
            updateCounts();
            if(shortlistOnly&&!saved)renderStock();
          });
          const compare=el('button',{type:'button',className:'v46-btn','aria-pressed':String(stockCmp().includes(item.id)),textContent:'Сравнить'});
          compare.addEventListener('click',()=>{
            const ids=stockCmp();
            if(!ids.includes(item.id)&&ids.length>=4){
              statusEl.textContent='Для сравнения можно выбрать максимум 4 позиции.';return;
            }
            toggleStock('lh_stock_cmp_v1',item.id,4);
            compare.setAttribute('aria-pressed',String(stockCmp().includes(item.id)));
            updateCounts();renderCompareTable();
          });
          const card=el('article',{className:'v46-lot-card lh-stock-card','data-lot-id':item.id},[photoButton,el('div',{className:'v46-lot-body'},[el('div',{className:'v46-lot-price',textContent:(item.deal==='cession'?'Платёж за переуступку: ':'')+store.formatRub(item.priceRub)}),el('h3',{className:'v46-lot-title'},[title]),el('p',{className:'v46-lot-variant',textContent:item.variant}),...(operatingLabel(item.operatingState)?[el('p',{className:'v46-lot-variant',textContent:operatingLabel(item.operatingState)})]:[]),el('div',{className:'v46-lot-actions'},[...stockActions(item),fav,compare])])]);
          photo.addEventListener('error',()=>{card.remove();statusEl.textContent='Обновите поиск'});
          gridEl.append(card);
        }
        statusEl.textContent=data.total?'Найдено: '+data.total:'';
        emptyEl.hidden=data.total!==0;
        if(!data.total)emptyQueryText.textContent=shortlistOnly?'В избранном пока ничего нет.':'Подходящих предложений пока нет. Оставьте запрос на подбор.';
        byId('lh-stock-pages').hidden=data.total<=40;
        byId('lh-stock-prev').disabled=stockPage<=1;byId('lh-stock-next').disabled=stockPage*40>=data.total;
        byId('lh-stock-page').textContent=String(stockPage)+' / '+Math.max(1,Math.ceil(data.total/40));
        updateCounts();
      }catch{if(seq===stockSequence&&stockMode){statusEl.textContent='Каталог предложений временно недоступен';emptyQueryText.textContent='Повторите поиск или оставьте запрос на подбор.';emptyEl.hidden=false}}
    }
    function switchMode(value,deal='standard'){compareSequence++;stockMode=value;stockDeal=deal;const url=new URL(location.href);url.searchParams.delete('deal');history.replaceState(history.state,'',url);stockPage=1;shortlistOnly=false;stockSequence++;comparePanel.hidden=true;regSelect.replaceChildren(el('option',{value:'all',textContent:'Любой регион'}),...(!value?store.regions().map(x=>el('option',{value:x,textContent:x})):[]));updateMode();renderGrid()}
    byId('lh-stock-tab').addEventListener('click',()=>switchMode(true));
    byId('lh-cession-tab').addEventListener('click',()=>switchMode(true,'cession'));
    byId('lh-model-tab').addEventListener('click',()=>switchMode(false));
    byId('lh-stock-prev').addEventListener('click',()=>{stockPage--;renderGrid()});
    byId('lh-stock-next').addEventListener('click',()=>{stockPage++;renderGrid()});

    function populateSelectors() {
      catSelect.replaceChildren(el('option', { value: 'all', textContent: 'Все категории' }));
      rfqCat.replaceChildren();
      taxStrip.replaceChildren();

      const allChip = el('button', { type: 'button', className: 'v46-tax-chip', 'data-cat': 'all', 'aria-pressed': 'true' }, [
        iconUse('filter'),
        el('span', { textContent: 'Все категории' })
      ]);
      taxStrip.append(allChip);

      const photos={cars:'cars',trucks:'trucks',machines:'machines',equipment:'equipment',farm:'farm',vans:'vans',warehouse:'warehouse',medical:'medical',compute:'compute',property:'property'};
      const labels={cars:'Автомобили',trucks:'Грузовые',machines:'Спецтехника',equipment:'Оборудование',farm:'Сельхозтехника',vans:'Фургоны',warehouse:'Складская техника',medical:'Медтехника',compute:'ИТ-оборудование',property:'Недвижимость',buses:'Автобусы',utilities:'Коммунальная техника',energy:'Энергетика','mining-oilgas':'Горная техника',rail:'Ж/д транспорт',water:'Водный транспорт',aviation:'Авиация',return:'Возвратное имущество'};
      const primary=['cars','trucks','machines','equipment','farm','warehouse'];
      for (const cat of store.TAXONOMY) {
        if(excludedCats.has(cat.id))continue;
        catSelect.append(el('option', { value: cat.id, textContent: cat.label }));
        rfqCat.append(el('option', { value: cat.id, textContent: cat.label }));
        taxStrip.append(el('button', { type: 'button', className: 'v46-tax-chip', 'data-cat': cat.id, 'data-primary': String(primary.includes(cat.id)), 'aria-pressed': 'false' }, [
          photos[cat.id]?el('img',{src:'/leasing-holding-demo-20261216/art/v46-categories/'+photos[cat.id]+'-480.webp',alt:'',loading:'lazy',width:'480',height:'243'}):iconUse(cat.icon),
          el('span', { textContent: labels[cat.id]||cat.label })
        ]));
      }

      regSelect.replaceChildren(el('option', { value: 'all', textContent: 'Любой регион' }));
      for (const r of store.regions()) {
        regSelect.append(el('option', { value: r, textContent: r }));
      }
    }

    function updateCounts() {
      const sl = stockMode?stockFav():store.getShortlist();
      const cmp = stockMode?stockCmp():store.getCompare();
      shortlistCountEl.textContent = String(sl.length);
      compareCountEl.textContent = String(cmp.length);
      compareBtn.disabled = cmp.length === 0;
      shortlistFilterBtn.setAttribute('aria-pressed', String(shortlistOnly));
    }

    function saveState() {
      try {
        history.replaceState({
          ...history.state,
          lhMarketplaceState: {
            query: queryInput.value.slice(0, 120),
            category: catSelect.value,
            condition: condSelect.value,
            region: regSelect.value,
            sort: sortSelect.value,
            shortlistOnly,stockMode,stockDeal,stockPage
          }
        }, '');
      } catch {}
    }

    function restoreState() {
      try {
        const params = new URLSearchParams(location.search);
        const st = history.state?.lhMarketplaceState || {};
        const cat = params.get('cat') || st.category || 'all';
        const cond = params.get('cond') || st.condition || 'all';
        const q = params.get('q') || st.query || '';
        if (cat==='rail-water'&&![...catSelect.options].some(o=>o.value===cat))catSelect.append(el('option',{value:cat,textContent:'Ж/д и водный транспорт'}));if ([...catSelect.options].some(o => o.value === cat)) catSelect.value = cat;
        if ([...condSelect.options].some(o => o.value === cond)) condSelect.value = cond;
        if ([...regSelect.options].some(o => o.value === st.region)) regSelect.value = st.region;
        if ([...sortSelect.options].some(o => o.value === st.sort)) sortSelect.value = st.sort;
        if (typeof q === 'string') queryInput.value = q.slice(0, 120);
        shortlistOnly = Boolean(st.shortlistOnly);
        stockDeal=(params.get('deal')==='cession'||st.stockDeal==='cession')?'cession':'standard';stockMode=params.get('mode')==='stock'?true:params.get('mode')==='model'&&params.get('deal')!=='cession'?false:(params.get('deal')==='cession'||st.stockMode!==false);stockPage=Number.isInteger(st.stockPage)&&st.stockPage>0?st.stockPage:1;if(stockMode&&st.region&&st.region!=="all"){if(![...regSelect.options].some(o=>o.value===st.region))regSelect.append(el("option",{value:st.region,textContent:st.region}));regSelect.value=st.region}updateMode();
      } catch {}
    }

    async function renderCompareTable() {
      const seq=++compareSequence;
      if(stockMode){
        const ids=stockCmp();if(!ids.length){comparePanel.hidden=true;return}
        try{const data=await stockFetch({deal:stockDeal,ids:ids.join(',')});if(!stockMode||seq!==compareSequence)return;
          const table=el('table',{className:'v46-compare-table'});
          for(const [label,get] of [['Имущество',x=>x.model],[stockDeal==='cession'?'Платёж за переуступку':'Цена',x=>store.formatRub(x.price_rub)],...(stockDeal==='cession'?[['Оставшиеся обязательства',x=>x.remaining_obligations_rub==null?'Уточняются':store.formatRub(x.remaining_obligations_rub)]]:[]),['Год',x=>x.year||'—'],['Техническое состояние',x=>operatingLabel(x.specifications?.operating_state)||'—'],['Мощность',x=>x.specifications?.power_hp!=null?x.specifications.power_hp+' л. с.':x.specifications?.power_kw!=null?x.specifications.power_kw+' кВт':'—'],['Пробег',x=>x.mileage??'—'],['Наработка',x=>x.hours??'—'],['Город',x=>x.city]])table.append(el('tr',{},[el('th',{scope:'row',textContent:label}),...data.items.map(x=>el('td',{textContent:String(get(x))}))]));
          compareBody.replaceChildren(table);comparePanel.hidden=false;
        }catch{if(seq===compareSequence)comparePanel.hidden=true}return;
      }
      const ids = store.getCompare();
      if (!ids.length) {
        comparePanel.hidden = true;
        return;
      }
      const items = ids.map(id => store.getById(id)).filter(x => x && (x.kind === "reference" || x.kind === "bespoke_rfq"));
      const tbody = el('tbody');
      const rows = [
        ['Модель / лот', item => item.model],
        ['Ориентир цены', item => store.formatRub(item.priceRub)],
      ];
      for (const [label, getter] of rows) {
        tbody.append(el('tr', {}, [
          el('th', { scope: 'row', textContent: label }),
          ...items.map(it => el('td', { textContent: getter(it) }))
        ]));
      }
      tbody.append(el('tr', {}, [
        el('th', { scope: 'row', textContent: 'Действие' }),
        ...items.map(it => el('td', {}, [
          el('a', { className: 'v46-btn v46-btn--primary', href: store.buildCalcUrl(it), textContent: 'В калькулятор' })
        ]))
      ]));
      compareBody.replaceChildren(el('table', { className: 'v46-compare-table' }, [tbody]));
      comparePanel.hidden = false;
    }

    function closeMarketDetail() {
      if(!detailDialog.open)return;
      detailDialog.close();
      if(!history.state?.lhMarketDetail)return;
      const n=window.navigation,i=n?.currentEntry?.index;
      const previous=n?.entries().find(e=>e.index===i-1&&e.sameDocument&&e.url===location.href);
      // Traverse exactly the list entry; Chrome's Back may skip synthetic history entries.
      const clear=()=>{if(history.state?.lhMarketDetail){const s={...history.state};delete s.lhMarketDetail;history.replaceState(s,'');}};
      if(previous&&n?.traverseTo){try{n.traverseTo(previous.key).finished.catch(clear);}catch{clear()}}
      else clear();
    }

    const selectedPanel=byId('lh-selected-asset');
    let applicationDialog=null, applicationTrigger=null;
    if(directView){
      applicationDialog=el('dialog',{id:'lh-rfq-dialog','aria-label':'Подать заявку'});
      const section=byId('lh-application-section');
      section.before(applicationDialog);applicationDialog.append(section);
      const close=byId('lh-rfq-close');close.hidden=false;
      close.addEventListener('click',()=>applicationDialog.close());
      applicationDialog.addEventListener('close',()=>applicationTrigger?.focus({preventScroll:true}));
    }
    function openApplication(){
      if(applicationDialog&&!applicationDialog.open){applicationTrigger=document.activeElement;applicationDialog.showModal();}
    }
    const editableFields=[byId('mkt-unified-type'),rfqAsset,rfqCat,rfqCond,rfqProd];
    function showParameters(show){for(const input of editableFields){const field=input?.closest('.v46-field');if(field)field.hidden=!show;}}
    byId('lh-selected-edit')?.addEventListener('click',()=>{delete rfqForm.dataset.lotRef;delete rfqForm.dataset.lotRevision;delete rfqForm.dataset.lotIntent;resetCessionProduct();showParameters(true);selectedPanel.hidden=true;rfqAsset.focus();});
    function resetCessionProduct(){const opt=[...rfqProd.options].find(x=>x.value==='Переуступка');if(opt){if(rfqProd.value===opt.value)rfqProd.value='';opt.hidden=true;opt.disabled=true;}}
    function selectAsset(item,funding){
      closeMarketDetail();
      delete rfqForm.dataset.lotRef;delete rfqForm.dataset.lotRevision;delete rfqForm.dataset.lotIntent;resetCessionProduct();
      if(item.kind==="approved_stock"){rfqForm.dataset.lotRef=item.id;rfqForm.dataset.lotRevision=item.revision;if(item.deal==='cession')rfqForm.dataset.lotIntent='cession';}
      rfqAsset.value=item.model;
      rfqCat.value=item.category;
      rfqCond.value=item.condition==='returned'?'repossessed':(['new','used','repossessed'].includes(item.condition)?item.condition:'unknown');
      if(funding==='Переуступка'){const opt=[...rfqProd.options].find(x=>x.value===funding);opt.hidden=false;opt.disabled=false;}
      rfqProd.value=funding;rfqProd.dispatchEvent(new Event("change",{bubbles:true}));
      const group={cars:'vehicle',vans:'trucks',buses:'trucks',trucks:'trucks',machines:'machinery',farm:'machinery',warehouse:'equipment',utilities:'machinery','mining-oilgas':'equipment',equipment:'equipment',energy:'equipment',compute:'equipment',medical:'equipment',property:'property',rail:'other',water:'other',aviation:'other'}[item.category];
      const type=byId('mkt-unified-type');
      if(type)type.value=item.group||group||'';
      byId('lh-selected-title').textContent=item.model;
      byId('lh-selected-action').textContent=funding==='Переуступка'?'Переуступка договора':funding==='Лизинг'?'Взять в лизинг':'Купить';
      selectedPanel.hidden=false;
      // Only collapse fields when all required selection values are valid.
      showParameters(!type?.value||!rfqAsset.value||!rfqCat.value||!rfqCond.value||!rfqProd.value);
      refreshRfqButton();
      openApplication();
      if(!applicationDialog)selectedPanel.scrollIntoView({block:'start'});
      byId('mkt-unified-name')?.focus({preventScroll:true});
    }
    function requestButton(item,funding,label){
      const b=el('button',{type:'button',className:'v46-btn v46-btn--primary','data-funding':funding,textContent:label});
      b.addEventListener('click',()=>selectAsset(item,funding));return b;
    }

    function openDetail(item, triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      const dl = el('dl', { className: 'lh-compare-list' });
      const specs = [
        [item.deal==='cession'?'Платёж за переуступку':item.kind==='approved_stock'?'Цена':'Ориентир цены', store.formatRub(item.priceRub)],
        ...(item.attributes || []).map(a => [a.label, a.value])
      ];
      for (const [k, v] of specs) {
        dl.append(el('div', {}, [el('dt', { textContent: k }), el('dd', { textContent: v })]));
      }

      const actual=item.kind==='approved_stock';
      const buy = requestButton(item,"Собственные средства","Купить");
      const lease = requestButton(item,"Лизинг","Взять в лизинг");
      const savedNow=()=> (actual?stockFav():store.getShortlist()).includes(item.id);
      const favorite = el('button',{type:'button',className:'v46-btn','aria-pressed':String(savedNow()),textContent:savedNow()?"В избранном":"В избранное"});
      favorite.addEventListener('click',()=>{if(actual)toggleStock('lh_stock_fav_v1',item.id,30);else store.toggleShortlist(item.id);const saved=savedNow();favorite.setAttribute('aria-pressed',String(saved));favorite.textContent=saved?"В избранном":"В избранное";renderGrid(false)});
      const actions=el('div',{className:'v46-tray-buttons lh-short-actions'},[...(actual?stockActions(item):[buy,lease]),favorite,...(item.deal==='cession'?[]:[el('a',{className:'v46-btn',href:store.buildCalcUrl(item),textContent:'Калькулятор'})])]);

      detailBody.replaceChildren(
        ...(actual?[gallery(item)]:[]),
        el('h2', { id: 'mkt-detail-title', textContent: item.model }),
        el('p', { className: 'v46-lot-variant', textContent: item.variant }),
        dl,
        actions
      );
      if(!history.state?.lhMarketDetail)history.pushState({...history.state,lhMarketDetail:item.id},'');
      detailDialog.showModal();
      detailDialog.lhCloseScreen=closeMarketDetail;
    }

    function renderGrid(save = true) {
      clearTimeout(searchTimer);searchTimer=null;
      if(catSelect.value!=='all'&&taxStrip.querySelector('[data-cat="'+CSS.escape(catSelect.value)+'"][data-primary="false"]')&&taxStrip.dataset.expanded==='false')byId('lh-market-more')?.click();
      taxStrip.querySelectorAll('.v46-tax-chip').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.cat === catSelect.value));
      });

      syncQuick();
      paintSuggestions();
      if(stockMode){if(save)saveState();renderStock();return;}
      stockSequence++;
      let list = store.filterItems({
        category: catSelect.value,
        condition: condSelect.value,
        region: regSelect.value,
        query: queryInput.value,
        sort: sortSelect.value
      });

      list = list.filter(x => !excludedCats.has(x.category)&&(x.kind === "reference" || x.kind === "bespoke_rfq"));
      if(directView&&quickBrand?.value)list=list.filter(x=>x.brand===quickBrand.value);
      if(directView&&quickModel?.value)list=list.filter(x=>x.id===quickModel.value);
      if (shortlistOnly) {
        const sl = new Set(store.getShortlist());
        list = list.filter(x => sl.has(x.id));
      }

      const chosenActions=byId('lh-model-selected-actions');
      if(chosenActions){chosenActions.replaceChildren();chosenActions.hidden=true;}
      const slSet = new Set(store.getShortlist());
      const cmpSet = new Set(store.getCompare());
      gridEl.replaceChildren();

      for (const item of (directView?list.slice(0,modelLimit):list)) {
        if(directView){
          const pick=el('button',{type:'button',className:'lh-model-pick',textContent:item.model,'aria-label':'Выбрать '+item.model,'data-funding':'Лизинг'});
          pick.addEventListener('click',()=>selectAsset(item,'Лизинг'));
          const fav=el('button',{type:'button',className:'lh-model-save','aria-label':'В избранное: '+item.model,'aria-pressed':String(slSet.has(item.id))});
          fav.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>';
          fav.addEventListener('click',()=>{store.toggleShortlist(item.id);fav.setAttribute('aria-pressed',String(store.getShortlist().includes(item.id)));updateCounts();if(shortlistOnly)renderGrid(false);});
          const photo=el('img',{src:item.image||store.getCategoryMeta(item.category)?.image||'/leasing-holding-demo-20261216/art/v46-categories/equipment-480.webp',alt:'',className:'lh-model-image',loading:'lazy',width:480,height:240});
          const apply=requestButton(item,'Лизинг','Подобрать');
          pick.removeAttribute('data-funding');pick.addEventListener('click',()=>{}, {once:true});
          gridEl.append(el('article',{className:'v46-lot-card lh-model-card','data-lot-id':item.id},[photo,el('div',{className:'lh-model-content'},[pick,el('div',{className:'lh-model-price',textContent:'Цена и наличие по запросу'}),el('div',{className:'lh-model-actions'},[apply,fav])]) ]));
          continue;
        }
        const isTest = item.kind !== 'reference';
        const favBtn = el('button', {
          type: 'button',
          className: 'v46-btn',
          'data-action': 'shortlist',
          'aria-pressed': String(slSet.has(item.id)),
          textContent: slSet.has(item.id) ? 'В избранном' : 'В избранное'
        });
        favBtn.addEventListener('click', () => {
          store.toggleShortlist(item.id);
          updateCounts();
          renderGrid(false);
        });

        const cmpBtn = el('button', {
          type: 'button',
          className: 'v46-btn',
          'data-action': 'compare',
          'aria-pressed': String(cmpSet.has(item.id)),
          textContent: cmpSet.has(item.id) ? 'В сравнении' : 'Сравнить'
        });
        cmpBtn.addEventListener('click', () => {
          const res = store.toggleCompare(item.id);
          if (res.full) {
            statusEl.textContent = 'Для сравнения можно выбрать максимум 4 позиции.';
            return;
          }
          updateCounts();
          renderCompareTable();
          renderGrid(false);
        });

        const detailBtn = el('button', { type: 'button', className: 'v46-btn v46-btn--primary', 'data-action': 'detail', textContent: 'Подробнее' });
        detailBtn.addEventListener('click', () => openDetail(item, detailBtn));

        const calcLink = el('a', { className: 'v46-btn', href: store.buildCalcUrl(item), textContent: 'Калькулятор' });

        const card = el('article', { className: 'v46-lot-card', 'data-lot-id': item.id }, [
          el('div', { className: 'v46-lot-body' }, [
            el('h3', { className: 'v46-lot-title' }, [el('button',{type:'button',className:'lh-market-model-link',textContent:item.model})]),
            el('p', { className: 'v46-lot-variant', textContent: item.variant }),
            el('div', { className: 'v46-lot-price', textContent: store.formatRub(item.priceRub) }),
            el('ul', { className: 'v46-lot-attrs' }, (item.attributes || []).filter(a=>!item.variant.includes(a.value)).slice(0,2).map(a => el('li', { textContent: `${a.label}: ${a.value}` }))),
            el('div', { className: 'v46-lot-actions' }, [requestButton(item,'Собственные средства','Купить'),requestButton(item,'Лизинг','Подать заявку'),detailBtn,favBtn,cmpBtn,calcLink])
          ])
        ]);
        card.querySelector('.lh-market-model-link').addEventListener('click',e=>openDetail(item,e.currentTarget));
        gridEl.append(card);
      }

      emptyEl.hidden = list.length > 0;
      if (list.length === 0) {
        emptyQueryText.textContent = queryInput.value.trim()
          ? `По запросу «${queryInput.value.trim()}» с выбранными фильтрами ничего не найдено.`
          : 'Попробуйте другие фильтры.';
      }
      statusEl.textContent = list.length
        ? `Моделей для подбора: ${list.length}`
        : 'Ничего не найдено';

      byId('lh-model-more').hidden=!directView||list.length<=modelLimit;
      byId('lh-market-results-title').textContent=shortlistOnly?'Избранные модели':'Модели для подбора';
      updateCounts();
      if (save) saveState();
    }


    /* Idempotent Buyer RFQ submission (calls authorized local /asset-request/api/ when available, honest fallback otherwise) */
    let currentRfqSession = null;
    let pendingRfqBody = null;

    function resolveRfqTimeoutMs() {
      try {
        const qv = new URLSearchParams(location.search).get('rfq_timeout_ms');
        const raw = qv !== null && qv !== '' ? qv : root.dataset.timeoutMs;
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 150) return Math.min(15000, Math.round(parsed));
      } catch {}
      return 10000;
    }

    function resolveRfqModeQuery() {
      try {
        const m = new URLSearchParams(location.search).get('intake_mode') || '';
        return ['fail_once', 'rate_limit'].includes(m) ? `?mode=${m}` : '';
      } catch {
        return '';
      }
    }

    async function rfqFetch(url, options = {}, timeoutMs = 10000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await fetch(url, {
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

    function refreshRfqButton() {
      rfqSubmit.disabled = rfqAsset.value.trim().length < 2 || !rfqContact.value.trim() || !rfqConsent.checked;
    }

    async function submitRfq(event) {
      event.preventDefault();
      if (rfqSubmit.disabled) return;
      if(document.documentElement.dataset.lhPreview === 'rc10'){
        const draft = ['Подбор имущества',rfqAsset.value.trim(),rfqProd.value].filter(Boolean).join('\n');
        const area=el('textarea',{readonly:'',rows:'4','aria-label':'Текст запроса'});area.value=draft;
        const copy=el('button',{type:'button',className:'v46-btn',textContent:'Скопировать'});
        copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(draft);copy.textContent='Скопировано'}catch{area.focus();area.select()}});
        rfqStatus.replaceChildren(el('div',{className:'v46-receipt-box'},[el('strong',{textContent:'Запрос подготовлен'}),el('p',{textContent:'Не отправлен. Скопируйте текст.'}),area,copy]));return;
      }

      const assetText = `${rfqAsset.value.trim()} (${rfqCond.value === 'used' ? 'с пробегом' : 'новое'}, продукт: ${rfqProd.value})`;
      const contactVal = rfqContact.value.trim();
      const email = contactVal.includes('@') ? contactVal : '';
      const phone = email ? '' : contactVal;
      const rfqTimeoutMs = resolveRfqTimeoutMs();
      const rawEndpoint = root.dataset.intakeEndpoint || '/asset-request/api/';
      const rfqEndpoint = rawEndpoint.startsWith('/leasing-holding-demo-20261216/') && !rawEndpoint.startsWith('//') ? rawEndpoint : '/asset-request/api/';

      rfqSubmit.disabled = true;
      rfqStatus.replaceChildren(el('p', { textContent: 'Проверяем защищённый канал приёма…' }));

      try {
        if (!currentRfqSession) {
          const readRes = await rfqFetch(rfqEndpoint, { method: 'GET' }, rfqTimeoutMs);
          const contentType = readRes.headers.get('content-type') || '';
          const session = readRes.ok && /^application\/json/i.test(contentType) ? await readRes.json() : null;
          if (session?.state === 'ready' && session.request_key && session.csrf) {
            currentRfqSession = session;
          }
        }
        if (currentRfqSession?.request_key && currentRfqSession?.csrf) {
          if (!pendingRfqBody) {
            pendingRfqBody = {
              request_key: currentRfqSession.request_key,
              asset: assetText,
              phone,
              email,
              consent: 'on',
              website: ''
            };
          }
          const postRes = await rfqFetch(`${rfqEndpoint}${resolveRfqModeQuery()}`, {
            method: 'POST',
            headers: { 'X-CSRFToken': currentRfqSession.csrf },
            body: new URLSearchParams(pendingRfqBody)
          }, rfqTimeoutMs);
          const postCt = postRes.headers.get('content-type') || '';
          const receipt = postRes.ok && /^application\/json/i.test(postCt) ? await postRes.json() : null;
          if (receipt?.state === 'received' && receipt.id) {
            currentRfqSession = null;
            pendingRfqBody = null;
            rfqStatus.replaceChildren(el('div', { className: 'v46-receipt-box', 'data-rfq-state': 'received' }, [
              el('strong', { textContent: `Заявка принята (локальный тестовый контур): № ${receipt.id}` }),
              el('p', { textContent: `Предмет: ${assetText}. Контакт: ${contactVal}.` })
            ]));
            rfqForm.reset();
            refreshRfqButton();
            return;
          }
          if (postRes.status === 429) {
            rfqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-rfq-state': 'rate_limited' }, [
              el('strong', { textContent: 'Превышен лимит отправок (HTTP 429)' }),
              el('p', { textContent: 'Подождите немного и повторите отправку с сохранённым ключом.' })
            ]));
            refreshRfqButton();
            return;
          }
          if (postRes.status === 403) {
            currentRfqSession = null;
            pendingRfqBody = null;
            rfqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-rfq-state': 'session_expired' }, [
              el('strong', { textContent: 'Сессия приёма истекла (HTTP 403)' }),
              el('p', { textContent: 'Нажмите отправку заново для получения новой защищённой сессии.' })
            ]));
            refreshRfqButton();
            return;
          }
          if (postRes.status === 400) {
            pendingRfqBody = null;
            rfqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-rfq-state': 'validation_error' }, [
              el('strong', { textContent: 'Проверьте заполнение полей заявки (HTTP 400)' }),
              el('p', { textContent: 'Исправьте предмет или контакт и отправьте форму повторно.' })
            ]));
            refreshRfqButton();
            return;
          }
          rfqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-rfq-state': 'retry_pending' }, [
            el('strong', { textContent: `Сервер не подтвердил приём (HTTP ${postRes.status})` }),
            el('p', { textContent: 'Повторите отправку: используется тот же ключ request_key без дублирования.' })
          ]));
          refreshRfqButton();
          return;
        }
      } catch (err) {
        if (currentRfqSession?.request_key && pendingRfqBody) {
          rfqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-rfq-state': 'retry_pending' }, [
            el('strong', { textContent: err && err.name === 'AbortError' ? `Превышен таймаут (${rfqTimeoutMs} мс)` : 'Связь прервалась' }),
            el('p', { textContent: 'Повторите отправку: используется прежний ключ request_key без дублирования.' })
          ]));
          refreshRfqButton();
          return;
        }
        /* Static preview CSP (connect-src 'none') or unreachable backend falls through cleanly to honest fallback. */
      }

      const summary = `Заявка на подбор/финансирование: ${assetText}. Контакт: ${contactVal}.`;
      const copyBtn = el('button', { type: 'button', className: 'v46-btn', textContent: 'Скопировать текст заявки' });
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(summary);
          copyBtn.textContent = 'Скопировано в буфер';
        } catch {
          copyBtn.textContent = 'Выделите и скопируйте текст выше';
        }
      });
      const mailLink = el('a', {
        className: 'v46-btn v46-btn--primary',
        href: `mailto:leasingholding@mail.ru?subject=${encodeURIComponent('Запрос подбора имущества — Лизинг Холдинг')}&body=${encodeURIComponent(summary)}`,
        textContent: 'Открыть черновик письма'
      });

      rfqStatus.replaceChildren(el('div', { className: 'v46-offline-box', 'data-rfq-state': 'offline_fallback' }, [
        el('strong', { textContent: 'Сервер приёма заявок в текущем статическом режиме не подключён' }),
        el('p', { textContent: 'Мы не имитируем отправку. Скопируйте готовый черновик или откройте письмо в вашем почтовом приложении.' }),
        el('p', { textContent: summary }),
        el('div', { className: 'v46-tray-buttons' }, [mailLink, copyBtn])
      ]));
      refreshRfqButton();
    }

    populateSelectors();
    const more=byId('lh-market-more');
    if(more){
      taxStrip.dataset.expanded='false';
      more.addEventListener('click',()=>{const expanded=taxStrip.dataset.expanded!=='true';taxStrip.dataset.expanded=String(expanded);more.setAttribute('aria-expanded',String(expanded));more.textContent=expanded?'Свернуть':'Все категории';});
    }
    restoreState();
    renderGrid(false);
    renderCompareTable();

    taxStrip.addEventListener('click', e => {
      const btn = e.target.closest('.v46-tax-chip');
      if (!btn) return;
      catSelect.value = btn.dataset.cat;stockPage=1;
      renderGrid();
      gridEl.scrollIntoView({block:'start'});
    });
    [catSelect, condSelect, regSelect, sortSelect].forEach(sel => sel.addEventListener('change', () => {stockPage=1;renderGrid()}));
    queryInput.addEventListener('input', () => {
      stockPage=1;modelLimit=24;clearTimeout(searchTimer);stockSequence++;
      if(directView){quickBrand.value='';quickModel.value='';paintSuggestions();}
      searchTimer=setTimeout(()=>renderGrid(),120);
    });
    byId('lh-market-find')?.addEventListener('click',()=>{if(directView){const f=byId('lh-filter-panel');f.open=!f.open;if(f.open)f.scrollIntoView({block:'nearest'});}else{renderGrid();gridEl.scrollIntoView({block:'start'});}});
    const doSearch=()=>{modelLimit=24;renderGrid();suggestions.hidden=true;byId('lh-market-results-title').scrollIntoView({block:'start',behavior:'smooth'});};
    byId('lh-search-submit').addEventListener('click',doSearch);
    byId('lh-model-more').addEventListener('click',()=>{modelLimit+=24;renderGrid(false);});
    queryInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSearch();}});

    resetBtn.addEventListener('click',()=>{if(quickBrand){quickBrand.value='';quickModel.value='';}},true);
    resetBtn.addEventListener('click', () => {
      stockPage=1;const p=new URLSearchParams(location.search);catSelect.value = directView?(p.get('cat')||'all'):'all';
      condSelect.value = directView?(p.get('cond')||'all'):'all';
      regSelect.value = 'all';
      sortSelect.value = 'relevance';
      queryInput.value = '';
      shortlistOnly = false;
      renderGrid();
    });
    emptyResetBtn.addEventListener('click', () => resetBtn.click());
    emptyRfqBtn.addEventListener('click', () => {
      delete rfqForm.dataset.lotRef;delete rfqForm.dataset.lotRevision;delete rfqForm.dataset.lotIntent;resetCessionProduct();showParameters(true);selectedPanel.hidden=true;
      rfqAsset.value = queryInput.value.trim();
      rfqCat.value=catSelect.value;rfqCond.value=condSelect.value==='returned'?'repossessed':(['new','used'].includes(condSelect.value)?condSelect.value:'unknown');rfqProd.value=stockMode?'Лизинг':'';rfqProd.dispatchEvent(new Event('change',{bubbles:true}));
      const g={cars:'vehicle',vans:'trucks',buses:'trucks',trucks:'trucks',machines:'machinery',farm:'machinery',utilities:'machinery',warehouse:'equipment',equipment:'equipment',energy:'equipment',compute:'equipment',medical:'equipment','mining-oilgas':'equipment',property:'property',rail:'other',water:'other','rail-water':'other',aviation:'other'}[catSelect.value];if(g)byId('mkt-unified-type').value=g;
      openApplication();
      if(!applicationDialog)rfqForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      rfqAsset.focus();
      refreshRfqButton();
    });
    shortlistFilterBtn.addEventListener('click', () => {
      stockPage=1;shortlistOnly = !shortlistOnly;
      renderGrid();
    });
    compareBtn.addEventListener('click', () => {
      renderCompareTable();
      comparePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    compareClearBtn.addEventListener('click', () => {
      if(stockMode){try{localStorage.removeItem(stockKey('lh_stock_cmp_v1'))}catch{}}else store.clearCompare();
      updateCounts();
      renderCompareTable();
      renderGrid(false);
    });
    detailClose.addEventListener('click', closeMarketDetail);
    detailDialog.addEventListener('cancel',e=>{e.preventDefault();closeMarketDetail()});
    window.addEventListener('popstate',()=>{
      if(detailDialog.open&&!history.state?.lhMarketDetail)detailDialog.close();
    });
    detailDialog.addEventListener('close', () => {
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    });

    [rfqAsset, rfqContact, rfqConsent].forEach(ctrl => {
      ctrl.addEventListener('input', refreshRfqButton);
      ctrl.addEventListener('change', refreshRfqButton);
    });
    rfqForm.addEventListener('submit', submitRfq);
    refreshRfqButton();


    window.addEventListener('pageshow', event => {
      if(!event.persisted)return;
      if (detailDialog.open) detailDialog.close();
      restoreState();
      renderGrid(false);
      renderCompareTable();
    });
    flags?.apply(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      mountCatalogBridge();
      mountMarketplacePage();
    });
  } else {
    mountCatalogBridge();
    mountMarketplacePage();
  }
})();
