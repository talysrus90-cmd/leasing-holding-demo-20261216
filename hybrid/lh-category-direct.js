(()=>{"use strict";
const p=new URLSearchParams(location.search);
if(p.get("view")!=="category")return;
const names={all:"Всё имущество",cars:"Легковые автомобили",trucks:"Грузовой транспорт",machines:"Спецтехника",equipment:"Оборудование",property:"Коммерческая недвижимость",farm:"Сельхозтехника",vans:"Коммерческий транспорт",compute:"Вычислительное оборудование",warehouse:"Складская техника",medical:"Медицинское оборудование","rail-water":"Ж/д и водный транспорт",rail:"Железнодорожный транспорт",water:"Водный транспорт",buses:"Автобусы",energy:"Энергетика",utilities:"Коммунальная техника","mining-oilgas":"Горная и нефтегазовая техника",aviation:"Авиация и БПЛА"};
const cat=p.get("cat"),cond=p.get("cond");
if(!Object.hasOwn(names,cat))return;
document.body.classList.toggle("lh-direct-category",cat!=="all");
const entry=cond==="used"||cond==="returned"?"used":"new";
const back=document.querySelector(".lh-category-back");
if(cat==="all"&&cond!=="returned"){
 document.body.classList.add("lh-condition-directory","lh-direct-category");
 const menu=document.querySelector('.lh-condition-categories[data-condition="'+entry+'"]');if(menu){menu.hidden=false;const search=document.querySelector(".lh-market-search");menu.before(search);}
}else{
 back.href="/leasing-holding-demo-20261216/marketplace.html?cat=all&cond="+entry+"&mode="+(entry==="new"?"model":"stock")+"&view=category";
}
const title=cat==="all"&&cond==="new"?"Новое имущество":cat==="all"&&cond==="used"?"Б/У имущество":names[cat]+(cond==="new"?" — новые":cond==="used"?" — с пробегом":cond==="returned"?" — возвратные":"");
document.getElementById("lh-category-title").textContent=title;
const allLink=document.getElementById("lh-all-category-link");
allLink.hidden=cat==="all"&&cond!=="returned";
allLink.href="/leasing-holding-demo-20261216/marketplace.html?cat=all&cond="+entry+"&mode="+(entry==="new"?"model":"stock")+"&view=category";
document.title=title+" — Лизинг Холдинг";
const note=document.getElementById("lh-market-reference-note");if(note)note.textContent="Наличие и цена уточняются";
const empty=document.querySelector("#mkt-empty h2");if(empty)empty.textContent="Нет подтверждённых предложений";
const rfq=document.getElementById("mkt-empty-rfq");if(rfq)rfq.textContent="Запросить подбор";
})();