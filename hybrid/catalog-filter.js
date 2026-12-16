(function () {
  'use strict';
  // Persist the non-contact catalog state in the current history entry only.
  // Never send it to a server, and never store a contact form.
  function readHistory(doc) {
    try { return doc.defaultView.history.state?.lhCatalogState || {}; } catch { return {}; }
  }
  function saveHistory(doc, patch) {
    if (doc.defaultView.location.pathname !== '/leasing-holding-demo-20261216/catalog.html') return;
    try {
      const h=doc.defaultView.history;
      const base = h.state && typeof h.state === 'object' ? h.state : {}; h.replaceState({...base,lhCatalogState:{...readHistory(doc),...patch}},'');
    } catch {}
  }
  // Search only the existing navigation directory, never stock or supplier offers.
  const tokens = value => String(value).normalize('NFKC').toLowerCase().replace(/ё/g, 'е').match(/[а-яa-z0-9]+/g) || [];
  function matches(text, query) {
    const terms = tokens(query), words = tokens(text);
    return (terms.length > 0 || !query.trim()) &&
      terms.every(t => words.some(w => w === t || (t.length >= 3 && w.startsWith(t))));
  }
  function select(entries, query, group) {
    if (typeof query !== 'string' || query.length > 80) return [];
    return entries.filter(e => (group === 'all' || group === e.group) && matches(e.text, query));
  }
  function mount(doc) {
    const panel = doc.getElementById('catalog-filter');
    if (!panel) return;
    const input = doc.getElementById('catalog-query'), group = doc.getElementById('catalog-group');
    const status = doc.getElementById('catalog-filter-status'), clear = doc.getElementById('catalog-filter-clear');
    const groups = [...doc.querySelectorAll('#assets details, #condition, #financing')];
    const entries = groups.flatMap(el => [...el.querySelectorAll('.route-card')].map(link => ({group: el.id, text: (el.querySelector('summary,h2')?.textContent || '') + ' ' + link.textContent, link})));
    let opened = null;
    function render() {
      const active = Boolean(input.value.trim()) || group.value !== 'all';
      if (active && opened === null) opened = new Map(groups.filter(el => el.tagName === 'DETAILS').map(el => [el, el.open]));
      const visible = new Set(select(entries, input.value, group.value));
      entries.forEach(e => { e.link.hidden = !visible.has(e); });
      groups.forEach(el => {
        el.hidden = active && !entries.some(e => e.group === el.id && visible.has(e));
        if (el.tagName === 'DETAILS') {
          if (active && !el.hidden) el.open = true;
          else if (!active && opened !== null) el.open = opened.get(el);
        }
      });
      doc.getElementById('assets').hidden = active && !groups.some(el => el.tagName === 'DETAILS' && !el.hidden);
      if (!active) opened = null;
      status.textContent = active ? (visible.size ? 'Найдено направлений: ' + visible.size : 'Совпадений нет. Измените запрос или выберите другой раздел.') : 'Всего направлений: ' + entries.length;
      clear.disabled = !active;
    }
    function reset() { input.value = ''; group.value = 'all'; render(); }
    input.addEventListener('input', render);
    group.addEventListener('change', render);
    clear.addEventListener('click', () => { reset(); input.focus(); });
    // Navigation to a named section must not land on a hidden filtered target.
    doc.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', reset));
    function save() {
      saveHistory(doc,{query:input.value.slice(0,80),group:group.value,opened:groups.filter(el=>el.tagName==='DETAILS'&&el.open).map(el=>el.id)});
    }
    function restore() {
      const x=readHistory(doc);
      if(typeof x.query==='string')input.value=x.query.slice(0,80);
      if([...group.options].some(o=>o.value===x.group))group.value=x.group;
      if(Array.isArray(x.opened))groups.filter(el=>el.tagName==='DETAILS').forEach(el=>{el.open=x.opened.includes(el.id)});
      render();
    }
    doc.addEventListener('click',e=>{if(e.target.closest('a[href]'))save();},true);
    doc.defaultView.addEventListener("pageshow", () => requestAnimationFrame(restore));
    restore(); panel.hidden = false;
  }

// Reference models generated from catalog-preview/public_read.py. No demo prices.
const ASSETS=[["HAVAL Jolion","HAVAL Jolion \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u0434\u0436\u043e\u043b\u0438\u043e\u043d \u0434\u0436\u043e\u043b\u043b\u0438\u043e\u043d \u0434\u0436\u0443\u043d\u0438\u043e\u0440","/leasing-holding-demo-20261216/catalog/cars/haval/jolion/",0],["HAVAL M6","HAVAL M6 \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u043c6","/leasing-holding-demo-20261216/catalog/cars/haval/m6/",0],["HAVAL F7","HAVAL F7 \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u04447","/leasing-holding-demo-20261216/catalog/cars/haval/f7/",0],["HAVAL F7x","HAVAL F7x \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u04447\u0445","/leasing-holding-demo-20261216/catalog/cars/haval/f7x/",0],["HAVAL Dargo","HAVAL Dargo \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u0434\u0430\u0440\u0433\u043e","/leasing-holding-demo-20261216/catalog/cars/haval/dargo/",0],["HAVAL Dargo X","HAVAL Dargo X \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u0434\u0430\u0440\u0433\u043e \u0438\u043a\u0441","/leasing-holding-demo-20261216/catalog/cars/haval/dargo-x/",0],["HAVAL H3","HAVAL H3 \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u043d3","/leasing-holding-demo-20261216/catalog/cars/haval/h3/",0],["HAVAL H5","HAVAL H5 \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u043d5","/leasing-holding-demo-20261216/catalog/cars/haval/h5/",0],["HAVAL H7","HAVAL H7 \u0445\u0430\u0432\u0430\u043b \u0445\u0430\u0432\u0435\u0439\u043b \u043d7","/leasing-holding-demo-20261216/catalog/cars/haval/h7/",0],["LADA Granta","LADA Granta \u043b\u0430\u0434\u0430 \u0433\u0440\u0430\u043d\u0442\u0430","/leasing-holding-demo-20261216/catalog/cars/lada/granta/",0],["LADA Vesta","LADA Vesta \u043b\u0430\u0434\u0430 \u0432\u0435\u0441\u0442\u0430","/leasing-holding-demo-20261216/catalog/cars/lada/vesta/",0],["LADA Iskra","LADA Iskra \u043b\u0430\u0434\u0430 \u0438\u0441\u043a\u0440\u0430","/leasing-holding-demo-20261216/catalog/cars/lada/iskra/",0],["LADA Aura","LADA Aura \u043b\u0430\u0434\u0430 \u0430\u0443\u0440\u0430","/leasing-holding-demo-20261216/catalog/cars/lada/aura/",0],["LADA Largus","LADA Largus \u043b\u0430\u0434\u0430 \u043b\u0430\u0440\u0433\u0443\u0441","/leasing-holding-demo-20261216/catalog/cars/lada/largus/",0],["LADA Niva Travel","LADA Niva Travel \u043b\u0430\u0434\u0430 \u043d\u0438\u0432\u0430 \u0442\u0440\u0435\u0432\u0435\u043b","/leasing-holding-demo-20261216/catalog/cars/lada/niva-travel/",0],["LADA Niva Legend","LADA Niva Legend \u043b\u0430\u0434\u0430 \u043d\u0438\u0432\u0430 \u043b\u0435\u0433\u0435\u043d\u0434","/leasing-holding-demo-20261216/catalog/cars/lada/niva-legend/",0],["\u0413\u0410\u0417\u0435\u043b\u044c NEXT","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NEXT \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u0435\u043a\u0441\u0442 gazel gazelle next","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-next/",0],["\u0413\u0410\u0417\u0435\u043b\u044c NEXT \u2014 \u0420\u0435\u0444\u0440\u0438\u0436\u0435\u0440\u0430\u0442\u043e\u0440","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NEXT \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u0435\u043a\u0441\u0442 gazel gazelle next \u0420\u0435\u0444\u0440\u0438\u0436\u0435\u0440\u0430\u0442\u043e\u0440 \u0440\u0435\u0444 \u0445\u043e\u043b\u043e\u0434\u0438\u043b\u044c\u043d\u0438\u043a","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-next/refrigerator/",1],["\u0413\u0410\u0417\u0435\u043b\u044c NEXT \u2014 \u0418\u0437\u043e\u0442\u0435\u0440\u043c\u0438\u0447\u0435\u0441\u043a\u0438\u0439 \u0444\u0443\u0440\u0433\u043e\u043d","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NEXT \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u0435\u043a\u0441\u0442 gazel gazelle next \u0418\u0437\u043e\u0442\u0435\u0440\u043c\u0438\u0447\u0435\u0441\u043a\u0438\u0439 \u0444\u0443\u0440\u0433\u043e\u043d \u0438\u0437\u043e\u0442\u0435\u0440\u043c \u0431\u0443\u0434\u043a\u0430","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-next/isothermal/",1],["\u0413\u0410\u0417\u0435\u043b\u044c NEXT \u2014 \u041f\u0440\u043e\u043c\u0442\u043e\u0432\u0430\u0440\u043d\u044b\u0439 \u0444\u0443\u0440\u0433\u043e\u043d","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NEXT \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u0435\u043a\u0441\u0442 gazel gazelle next \u041f\u0440\u043e\u043c\u0442\u043e\u0432\u0430\u0440\u043d\u044b\u0439 \u0444\u0443\u0440\u0433\u043e\u043d \u0431\u0443\u0434\u043a\u0430 \u0444\u0443\u0440\u0433\u043e\u043d","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-next/box/",1],["\u0413\u0410\u0417\u0435\u043b\u044c NN","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NN \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u043d \u044d\u043d\u044d\u043d gazel gazelle nn","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-nn/",0],["\u0413\u0410\u0417\u0435\u043b\u044c NN \u2014 \u0420\u0435\u0444\u0440\u0438\u0436\u0435\u0440\u0430\u0442\u043e\u0440","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NN \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u043d \u044d\u043d\u044d\u043d gazel gazelle nn \u0420\u0435\u0444\u0440\u0438\u0436\u0435\u0440\u0430\u0442\u043e\u0440 \u0440\u0435\u0444 \u0445\u043e\u043b\u043e\u0434\u0438\u043b\u044c\u043d\u0438\u043a","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-nn/refrigerator/",1],["\u0413\u0410\u0417\u0435\u043b\u044c NN \u2014 \u0418\u0437\u043e\u0442\u0435\u0440\u043c\u0438\u0447\u0435\u0441\u043a\u0438\u0439 \u0444\u0443\u0440\u0433\u043e\u043d","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NN \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u043d \u044d\u043d\u044d\u043d gazel gazelle nn \u0418\u0437\u043e\u0442\u0435\u0440\u043c\u0438\u0447\u0435\u0441\u043a\u0438\u0439 \u0444\u0443\u0440\u0433\u043e\u043d \u0438\u0437\u043e\u0442\u0435\u0440\u043c \u0431\u0443\u0434\u043a\u0430","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-nn/isothermal/",1],["\u0413\u0410\u0417\u0435\u043b\u044c NN \u2014 \u041f\u0440\u043e\u043c\u0442\u043e\u0432\u0430\u0440\u043d\u044b\u0439 \u0444\u0443\u0440\u0433\u043e\u043d","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c NN \u0433\u0430\u0437\u0435\u043b\u044c \u043d\u043d \u044d\u043d\u044d\u043d gazel gazelle nn \u041f\u0440\u043e\u043c\u0442\u043e\u0432\u0430\u0440\u043d\u044b\u0439 \u0444\u0443\u0440\u0433\u043e\u043d \u0431\u0443\u0434\u043a\u0430 \u0444\u0443\u0440\u0433\u043e\u043d","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-nn/box/",1],["\u0413\u0410\u0417 \u0421\u043e\u0431\u043e\u043b\u044c NN","\u0413\u0410\u0417 \u0421\u043e\u0431\u043e\u043b\u044c NN \u0441\u043e\u0431\u043e\u043b\u044c \u043d\u043d sobol nn","/leasing-holding-demo-20261216/catalog/vans/gaz/sobol-nn/",0],["\u0413\u0410\u0417\u0435\u043b\u044c \u0411\u0438\u0437\u043d\u0435\u0441","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c \u0411\u0438\u0437\u043d\u0435\u0441 \u0433\u0430\u0437\u0435\u043b\u044c \u0431\u0438\u0437\u043d\u0435\u0441 gazelle business","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-business/",0],["\u0413\u0410\u0417\u0435\u043b\u044c E-NN","\u0413\u0410\u0417 \u0413\u0410\u0417\u0435\u043b\u044c E-NN \u0433\u0430\u0437\u0435\u043b\u044c \u0435 \u043d\u043d gazelle e nn","/leasing-holding-demo-20261216/catalog/vans/gaz/gazelle-e-nn/",0],["\u0413\u0410\u0417\u043e\u043d NEXT","\u0413\u0410\u0417 \u0413\u0410\u0417\u043e\u043d NEXT \u0433\u0430\u0437\u043e\u043d \u043d\u0435\u043a\u0441\u0442 gazon next","/leasing-holding-demo-20261216/catalog/trucks/gaz/gazon-next/",0],["\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 8","\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 8 \u0432\u0430\u043b\u0434\u0430\u0439 valday 8","/leasing-holding-demo-20261216/catalog/trucks/gaz/valday-8/",0],["\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 12","\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 12 \u0432\u0430\u043b\u0434\u0430\u0439 valday 12","/leasing-holding-demo-20261216/catalog/trucks/gaz/valday-12/",0],["\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 18","\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 18 \u0432\u0430\u043b\u0434\u0430\u0439 valday 18","/leasing-holding-demo-20261216/catalog/trucks/gaz/valday-18/",0],["\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 45 PRO","\u0413\u0410\u0417 \u0412\u0430\u043b\u0434\u0430\u0439 45 PRO \u0432\u0430\u043b\u0434\u0430\u0439 valday 45 \u043f\u0440\u043e","/leasing-holding-demo-20261216/catalog/trucks/gaz/valday-45-pro/",0]];
if(typeof window!=="undefined"&&Array.isArray(window.LKExtraCarModels))ASSETS.push(...window.LKExtraCarModels);
const STOP=new Set(["\u0432","\u043d\u0430","\u0434\u043b\u044f","\u043b\u0438\u0437\u0438\u043d\u0433","\u043a\u0443\u043f\u0438\u0442\u044c","\u0432\u0437\u044f\u0442\u044c"]);
// Use a single directory for real model references and category navigation.
const CATEGORIES=[
 ["Экскаватор","экскаватор экскаваторы землеройная спецтехника","./v5-service-machines.html",2],
 ["Погрузчик","погрузчик погрузчики фронтальный вилочный складской","./guide-warehouse.html",2],
 ["Бульдозер","бульдозер бульдозеры спецтехника","./v5-service-machines.html",2],
 ["Автомобиль с пробегом","автомобиль авто машина бу подержанный пробег","./v5-service-used.html",2],
 ["Станок с ЧПУ","станок станки чпу производственное оборудование","./guide-industrial.html",2],
 ["Генератор","генератор генерация когенерация дизельный газопоршневой","./guide-energy.html",2],
 ["Коммерческая недвижимость","коммерческая недвижимость офис склад торговое помещение","./v5-service-property.html",2],
 ["Медицинское оборудование","медицинское стоматологическое оборудование","./guide-medical.html",2],
 ["Сельскохозяйственная техника","сельхозтехника трактор комбайн сельскохозяйственная техника","./guide-agriculture.html",2],
 ["Грузовой автомобиль","грузовик грузовой автомобиль тягач фура","./v5-service-trucks.html",2],
 ["Возвратный лизинг","возвратный лизинг рефинансирование","./v5-service-return.html",2]
];
const ALIASES=new Map([['ховал','haval'],['хавал','haval'],['хавейл','haval'],['джулион','jolion'],['джолион','jolion'],['джулиан','jolion'],['джолиан','jolion'],['gazel','газель'],['gazelle','газель']]);
function distance(a,b){
 let prev=Array.from({length:b.length+1},(_,i)=>i),old=null;
 for(let i=1;i<=a.length;i++){
  const cur=[i];
  for(let j=1;j<=b.length;j++){
   let n=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(old&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n=Math.min(n,old[j-2]+1);
   cur.push(n);
  }
  old=prev;prev=cur;
 }
 return prev[b.length];
}
const SEARCH_INDEX=[...ASSETS,...CATEGORIES].map(x=>({x,w:tokens(x[1]),name:tokens(x[0])}));
function suggest(query){
 if(typeof query!=="string"||query.length>120)return [];
 const terms=tokens(query).filter(t=>!STOP.has(t)).map(t=>ALIASES.get(t)||t);
 if(!terms.length||terms.length>8||terms.join('').length<2)return [];
 const score=(v,fuzzy)=>{
  let sum=0;
  for(const t of terms){
   let best=Infinity;
   for(const w of v.w){
    if(w===t)best=Math.min(best,0);
    else if(w.startsWith(t))best=Math.min(best,1);
    else if(fuzzy&&t.length>=4&&Math.abs(w.length-t.length)<=1&&distance(t,w)<=1)best=Math.min(best,5);
   }
   if(!Number.isFinite(best))return Infinity;
   sum+=best;
  }
  return sum*10+(v.x[3]===1?4:v.x[3]===2?5:0)-(v.name[0]?.startsWith(terms[0])?2:0);
 };
 let matches=SEARCH_INDEX.map(v=>({x:v.x,score:score(v,false)})).filter(v=>Number.isFinite(v.score));
 if(!matches.length)matches=SEARCH_INDEX.map(v=>({x:v.x,score:score(v,true)})).filter(v=>Number.isFinite(v.score));
 const generalGaz=terms.length===1&&['газ','газе','газел','газель','gaz'].includes(terms[0]);
 return matches.sort((a,b)=>{
  if(generalGaz){
   const order=x=>x[2].includes('/gazelle-next/')?0:x[2].includes('/gazelle-nn/')?1:x[2].includes('/gazelle-business/')?2:x[2].includes('/gazon-next/')?3:4;
   if(a.x[3]===0&&b.x[3]===0&&order(a.x)!==order(b.x))return order(a.x)-order(b.x);
  }
  return a.score-b.score||a.x[0].localeCompare(b.x[0],"ru");
 }).slice(0,10).map(v=>v.x);
}
function mountAssetFinder(doc){
 const input=doc.getElementById("asset-query");if(!input)return;
 const results=doc.getElementById("asset-suggestions"),status=doc.getElementById("asset-status"),request=doc.getElementById("asset-request"),clear=doc.getElementById("asset-clear");
 if(!results||!status||!request||!clear)return;
 let current=[],active=-1,composing=false;
 const detailLink=doc.createElement("a");
 detailLink.className="button button-primary";
 detailLink.id="asset-model-detail";
 detailLink.textContent="Открыть карточку модели";
 detailLink.hidden=true;
 request.after(detailLink);
 function updateDetail(){
  const item=ASSETS.find(row=>row[0].toLowerCase()===input.value.trim().toLowerCase()&&row[3]!==2&&/^\/catalog\/[a-z0-9/-]+\/$/.test(row[2]));
  detailLink.hidden=!item;
  if(item)detailLink.href=item[2];else detailLink.removeAttribute("href");
 }
 const updateRequest=()=>{
  const q=input.value.trim();
  
  request.setAttribute("aria-disabled",String(!q));clear.hidden=!input.value;updateDetail();
 };
 function close(){results.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");active=-1;}
 function ensureInputVisible(){
  if(doc.activeElement!==input)return;
  const v=window.visualViewport,r=input.getBoundingClientRect();
  if(!v)return;
  const room=Math.min(180,Math.max(100,v.height*.58));
  if(r.bottom>v.offsetTop+v.height-room||r.top<v.offsetTop+8){
   input.scrollIntoView({block:"start",behavior:"instant"});
  }
 }
 function finish(){
  if(!input.value.trim()){input.focus();return;}
  updateRequest();persistQuery();
  close();
  request.focus({preventScroll:true});
  request.scrollIntoView({block:"nearest",behavior:"instant"});
  status.textContent="Название подготовлено. Продолжите подбор или измените запрос.";
 }
 const BACK_QUERY_KEY="lh.catalog.backQuery.v1";function persistQuery(){const val=input.value.slice(0,120);saveHistory(doc,{assetQuery:val});try{if(val)sessionStorage.setItem(BACK_QUERY_KEY,val);else sessionStorage.removeItem(BACK_QUERY_KEY);}catch{}}function reset(){
  composing=false;
  input.value="";saveHistory(doc,{assetQuery:""});try{sessionStorage.removeItem(BACK_QUERY_KEY);}catch{}
  current=[];
  results.replaceChildren();
  close();
  updateRequest();persistQuery();
  input.focus();
  status.textContent="Введите название имущества.";
 }
 function mark(n){
  active=n;
  Array.from(results.children).forEach((el,i)=>el.setAttribute("aria-selected",String(i===active)));
  if(active>=0){const el=results.children[active];input.setAttribute("aria-activedescendant",el.id);el.scrollIntoView({block:"nearest"});}
  else input.removeAttribute("aria-activedescendant");
 }
 function choose(i){if(!current[i])return;input.value=current[i][0];finish();}
 function render(){
  const q=input.value.trim();updateRequest();results.replaceChildren();active=-1;input.removeAttribute("aria-activedescendant");
  current=suggest(q).slice(0,6);
  status.textContent=q.length<2?"Введите название имущества.":current.length?"Выберите подсказку или продолжайте ввод.":"Нет точного совпадения. Оставьте свой вариант — поможем подобрать.";
  if(!current.length){close();return;}
  current.forEach((item,i)=>{
   const b=doc.createElement("button"),name=doc.createElement("strong"),small=doc.createElement("small");
   b.id="asset-option-"+i;b.type="button";b.tabIndex=-1;b.setAttribute("role","option");b.setAttribute("aria-selected","false");
   name.textContent=item[0];small.textContent=item[3]===2?"Категория имущества":"Справочная модель";
   b.append(name,small);b.addEventListener("mousedown",e=>e.preventDefault());b.addEventListener("click",()=>choose(i));results.append(b);
  });
  results.hidden=false;input.setAttribute("aria-expanded","true");requestAnimationFrame(ensureInputVisible);
 }
 input.addEventListener("input",()=>{updateRequest();if(!composing)render();});
 input.addEventListener("compositionstart",()=>{composing=true;});
 input.addEventListener("compositionend",()=>{composing=false;render();});
 input.addEventListener("focus",()=>{if(input.value.trim())render();else close();requestAnimationFrame(ensureInputVisible);});
 input.addEventListener("focusout",()=>close());
 input.addEventListener("keydown",e=>{
  if(e.isComposing||composing)return;
  if(e.key==="Escape"&&!results.hidden){e.preventDefault();close();return;}
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){
   if(results.hidden)render();if(!current.length)return;
   e.preventDefault();mark(e.key==="ArrowDown"?(active+1)%current.length:(active<0?current.length-1:(active+current.length-1)%current.length));
  }else if(e.key==="Enter"){e.preventDefault();if(!results.hidden&&active>=0)choose(active);else finish();}
 });
 window.visualViewport?.addEventListener("resize",()=>{if(doc.activeElement===input)requestAnimationFrame(ensureInputVisible);});
 doc.addEventListener("pointerdown",e=>{if(e.target!==input&&!results.contains(e.target))close();});

 clear.addEventListener("click",reset);
 function restoreAsset(ev){const x=readHistory(doc);if(typeof x.assetQuery==="string"){input.value=x.assetQuery.slice(0,120);}else{const navType=performance.getEntriesByType?.("navigation")?.[0]?.type;if(ev?.persisted||navType==="back_forward"){try{const cached=sessionStorage.getItem(BACK_QUERY_KEY);if(typeof cached==="string"&&cached)input.value=cached.slice(0,120);}catch{}}}updateRequest();close();}
 input.addEventListener("input",persistQuery);doc.addEventListener("click",e=>{if(e.target.closest("a[href]"))persistQuery();},true);window.addEventListener("pagehide",persistQuery);
 window.addEventListener("pageshow",ev=>requestAnimationFrame(()=>restoreAsset(ev)));window.addEventListener("popstate",()=>restoreAsset());

 const dialog=doc.getElementById("asset-contact-dialog"),model=doc.getElementById("asset-contact-model"),mail=doc.getElementById("asset-contact-mail"),feedback=doc.getElementById("asset-contact-status");
 const body=()=> "Здравствуйте! Прошу подобрать имущество в лизинг: "+model.value.trim()+". Подскажите выгодные предложения.";
 function draft(){mail.href="mailto:leasingholding@mail.ru?subject="+encodeURIComponent("Подбор имущества в лизинг")+"&body="+encodeURIComponent(body());mail.setAttribute("aria-disabled",String(!model.value.trim()));}
 model.addEventListener("input",draft);
 mail.addEventListener("click",e=>{if(!model.value.trim()){e.preventDefault();model.focus();}else feedback.textContent="Подтвердите отправку в почтовом приложении. Сайт не подтверждает доставку.";});
 doc.getElementById("asset-contact-close").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("close",()=>{request.focus({preventScroll:true});});
 doc.getElementById("asset-contact-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(body());feedback.textContent="Текст скопирован. Его можно вставить в MAX или письмо.";}catch(_){model.focus();model.select();feedback.textContent="Название выделено. Скопируйте его вручную."; }});
 request.addEventListener("click",e=>{e.preventDefault();if(!input.value.trim()){input.focus();return;}input.blur();close();model.value=input.value.trim();draft();feedback.textContent="";dialog.showModal();doc.getElementById("asset-contact-close").focus({preventScroll:true});});

 restoreAsset();updateRequest();close();if(input.value.trim())status.textContent="Название подготовлено. Продолжите подбор или измените запрос.";else status.textContent="Введите название имущества.";
 const ref=new URLSearchParams(location.search).get("asset_ref");
 if(ref&&ASSETS.some(row=>row[0]===ref)){input.value=ref;persistQuery();updateRequest();close();status.textContent="Можно уточнить название имущества.";}

}
  const api = {tokens, matches, select, mount, suggest};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {window.LKCatalogDirectory=Object.freeze({entries:Object.freeze(ASSETS.map(row=>Object.freeze([...row])))});mount(document);mountAssetFinder(document);}
})();
