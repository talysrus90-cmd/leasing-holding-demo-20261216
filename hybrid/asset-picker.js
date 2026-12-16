(()=>{
'use strict';
const doc=document, type=doc.getElementById('cType'), field=doc.getElementById('cTypeText'), panel=doc.getElementById('lkAssetPicker');
if(!type||!field||!panel)return;
const rows=window.LKCatalogDirectory?.entries||[];
const labels={new:'Новое легковое авто',used:'Авто с пробегом',equipment:'Оборудование',property:'Коммерческая недвижимость',special:'Спецтехника / Грузовой',finance:'Рефинансирование / Возвратный лизинг',other:'Иное'};
const regions=['Китайские','Российские','Европейские','Японские','Корейские','Американские','Другие'];
const brands={'Китайские':['HAVAL','Geely','Changan','Chery','GAC','OMODA','EXEED','Jetour','JAECOO','Tank','BYD'],'Российские':['LADA','TENET','УАЗ','Москвич'],'Европейские':['Volkswagen','BMW','Mercedes-Benz','Skoda','Renault','Audi','Peugeot','Volvo'],'Японские':['Toyota','Nissan','Mazda','Honda','Mitsubishi','Subaru'],'Корейские':['Kia','Hyundai','Genesis','KGM'],'Американские':['Ford','Chevrolet','Jeep','Tesla'],'Другие':['Belgee','Иная марка']};
// Only the published leaders are ranked. Other suggestions are alphabetical.
const ranking={new:['HAVAL','Geely','Changan'],used:['Chery','Geely','HAVAL']};
const groups={equipment:[['Производственные линии и станки с ЧПУ','./guide-industrial.html'],['Генерация и когенерация','./guide-energy.html'],['Робототехника и автоматизация склада','./guide-robotics.html'],['Складская и подъёмная техника','./guide-warehouse.html'],['Медицинское и стоматологическое оборудование','./guide-medical.html'],['Серверы и оборудование для ЦОД','./guide-servers.html'],['Оборудование с наработкой','./guide-used-equipment.html']],property:[['Офис','./v5-service-property.html'],['Торговое помещение','./v5-service-property.html'],['Склад','./v5-service-property.html'],['Производственное здание','./guide-industrial-buildings.html'],['Модульное сооружение','./guide-modular.html']],special:[['Экскаватор','./v5-service-machines.html'],['Погрузчик','./v5-service-machines.html'],['Бульдозер','./v5-service-machines.html'],['Кран','./v5-service-machines.html'],['Грузовой автомобиль','./v5-service-trucks.html'],['Коммерческий транспорт','./guide-vans.html'],['Сельхозтехника','./guide-agriculture.html'],['Спецтехника с наработкой','./v5-service-used-machines.html']],finance:[['Рефинансирование','./v5-service-buyout.html'],['Возвратный лизинг','./v5-service-return.html'],['Досрочный выкуп','./v5-service-buyout.html'],['Сопровождение договора','./v5-service-support.html']],other:[['Другое имущество','./catalog.html']]};
const base={new:'./catalog.html#catalog-cars',used:'./catalog.html#condition',equipment:'./catalog.html#catalog-equipment',property:'./catalog.html#catalog-property',special:'./catalog.html#catalog-machines',finance:'./catalog.html#financing',other:'./catalog.html'};
const extraModels={'Chery':['Tiggo 7 PRO MAX','Tiggo 4 PRO'],'Geely':['Monjaro','Coolray','Atlas'],'OMODA':['C5']};
const trims={'HAVAL Jolion':['Comfort','Elite','Premium','Tech Plus'],'HAVAL F7':['Elite','Premium','Tech Plus'],'Chery Tiggo 7 PRO MAX':['Elite','Prestige','Ultimate']};
const title=panel.querySelector('[data-picker-title]'),list=panel.querySelector('[data-picker-options]'),note=panel.querySelector('[data-picker-note]'),back=panel.querySelector('[data-picker-back]'),skip=panel.querySelector('[data-picker-skip]'),close=panel.querySelector('[data-picker-close]'),link=panel.querySelector('[data-picker-catalog]'),custom=panel.querySelector('[data-picker-custom]'),input=custom.querySelector('input'),confirm=custom.querySelector('button');
let state=null,history=[];
const cat=()=>Object.keys(labels).find(k=>labels[k]===type.value)||'other';
const sort=(a,b)=>a.localeCompare(b,'ru');
function models(brand){
 const names=rows.filter(x=>x[2].startsWith('/leasing-holding-demo-20261216/catalog/cars/'+brand.toLowerCase()+'/leasing-holding-demo-20261216/')&&x[3]===0).map(x=>({name:x[0],href:x[2]}));
 for(const m of extraModels[brand]||[])if(!names.some(x=>x.name===brand+' '+m))names.push({name:brand+' '+m,href:base[state.cat]});
 return names;
}
function apply(){
 const parts=[state.model||state.brand||state.group||labels[state.cat],state.trim,state.detail].filter(Boolean);
 field.value=parts.join(' · ').slice(0,160);
 if(typeof window.recalc==='function')window.recalc();
}
function finish(){apply();panel.hidden=true;state=null;history=[];}
function push(next,patch={}){history.push({...state});state={...state,...patch,step:next};apply();render();}
function choice(name,action){const b=doc.createElement('button');b.type='button';b.className='lk-picker-option';b.textContent=name;b.addEventListener('click',action);list.append(b);}
function render(){
 panel.hidden=false;list.replaceChildren();input.value='';custom.hidden=true;back.disabled=!history.length;
 const {step,cat:category,region,brand,model,group,href}=state;
 link.href=href||base[category];note.textContent='Справочный каталог. Цена и наличие уточняются.';
 if(step==='region'){
  title.textContent='Происхождение марки';regions.forEach(x=>choice(x,()=>push('brand',{region:x})));
 }else if(step==='brand'){
  title.textContent='Выберите марку';
  let names=region?brands[region]||[]:[...new Set(Object.values(brands).flat())];
  const rank=ranking[category]||[];
  names=[...names].sort((a,b)=>{const ia=rank.indexOf(a),ib=rank.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||sort(a,b)});
  if(region==='Китайские')note.textContent=category==='used'?'Первые три — продажи китайских авто с пробегом, январь–апрель 2026, АВТОСТАТ. Остальные — по алфавиту.':'Первые три — продажи новых авто, октябрь 2026, АВТОСТАТ. Остальные — по алфавиту.';
  names.forEach(x=>choice(x,()=>push('model',{brand:x})));
  custom.hidden=false;input.placeholder='Другая марка';
 }else if(step==='model'){
  title.textContent='Выберите модель';
  const pool=brand?[brand]:region?brands[region]:Object.values(brands).flat();
  const ms=[...new Map(pool.flatMap(models).map(x=>[x.name,x])).values()];
  ms.forEach(x=>choice(x.name,()=>push('trim',{model:x.name,href:x.href})));
  if(!ms.length)note.textContent='Модели этой марки пока не внесены. Введите название или пропустите.';
  custom.hidden=false;input.placeholder='Введите модель';
 }else if(step==='trim'){
  title.textContent='Комплектация';
  (trims[model]||[]).forEach(x=>choice(x,()=>{state.trim=x;finish();}));
  note.textContent=category==='used'?'Комплектация зависит от года выпуска. Уточните по конкретному автомобилю.':'Комплектация зависит от года и версии. Цена и наличие уточняются.';
  custom.hidden=false;input.placeholder='Введите комплектацию';
 }else if(step==='group'){
  title.textContent=category==='finance'?'Выберите вид финансирования':'Выберите вид имущества';
  groups[category].forEach(([name,url])=>choice(name,()=>push('detail',{group:name,href:url})));
 }else{
  title.textContent=category==='finance'?'Уточните имущество или задачу':'Уточните марку, модель или характеристики';
  if(group==='Грузовой автомобиль'||group==='Коммерческий транспорт'){
   const prefix=group==='Грузовой автомобиль'?'/leasing-holding-demo-20261216/catalog/trucks/':'/leasing-holding-demo-20261216/catalog/vans/';
   rows.filter(x=>x[2].startsWith(prefix)).forEach(x=>choice(x[0],()=>{state.model=x[0];state.href=x[2];finish();}));
  }
  custom.hidden=false;input.placeholder='Введите уточнение';
 }
 skip.textContent='Пропустить';
}
function start(){const category=cat();if(category==='other'&&field.value.trim()){panel.hidden=true;state=null;return;}history=[];state={cat:category,step:category==='new'||category==='used'?'region':'group',href:base[category]};render();}
type.addEventListener('change',start);
field.addEventListener('input',()=>{if(!panel.hidden){panel.hidden=true;state=null;history=[];}});
skip.addEventListener('click',()=>{if(!state)return;switch(state.step){case 'region':push('brand');break;case 'brand':push('model');break;case 'model':push('trim');break;case 'group':push('detail');break;default:finish();}});
back.addEventListener('click',()=>{if(history.length){state=history.pop();apply();render();}});
close.addEventListener('click',()=>{panel.hidden=true;state=null;history=[];});
function accept(){if(!state)return;const value=input.value.trim().slice(0,80);if(!value)return;if(state.step==='brand')push('model',{brand:value});else if(state.step==='model')push('trim',{model:state.brand&&!value.toLowerCase().startsWith(state.brand.toLowerCase())?state.brand+' '+value:value});else if(state.step==='trim'){state.trim=value;finish();}else{state.detail=value;finish();}}
confirm.addEventListener('click',accept);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();accept();}});
doc.getElementById('resetCalc')?.addEventListener('click',()=>{panel.hidden=true;state=null;history=[];});
})();