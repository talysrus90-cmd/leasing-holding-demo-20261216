/* Public growth tools; no cookies, contact access, or network submission. */
(function(){
"use strict";
const PROD="https://leasingholding.ru/";
const TYPES=["Новое легковое авто","Авто с пробегом","Оборудование","Коммерческая недвижимость","Спецтехника / Грузовой","Рефинансирование / Возвратный лизинг","Иное"];
const RATES=Object.freeze([18,20,22,24,26]);
const DEFAULT_RATE=RATES[0];
function validRate(rate){return Number.isInteger(rate*2)&&rate>=1&&rate<=100;}
function valid(x){
 return x && Number.isSafeInteger(x.price)&&x.price>=500000&&x.price<=150000000&&Number.isSafeInteger(x.advance)&&x.advance>=Math.ceil(x.price*.05)&&x.advance<=Math.floor(x.price*.49)&&Number.isInteger(x.term)&&x.term>=1&&x.term<=84&&Number.isInteger(x.type)&&x.type>=0&&x.type<TYPES.length;
}
function estimate(x,rate=18){
 if(!valid(x)||!RATES.includes(rate))throw new RangeError("Invalid parameters");
 const r=rate/1200,principal=x.price-x.advance,power=(1+r)**x.term;
 const monthly=principal*r*power/(power-1);
 return {monthly,total:x.advance+monthly*x.term,overpay:x.advance+monthly*x.term-x.price};
}
function root(href){
 try {
  const url = new URL(href);
  if (url.protocol === "http:" && url.hostname === "127.0.0.1" && url.port) {
   return new URL("/leasing-holding-demo-20261216/variant-5.html", url).href;
  }
  if(url.origin===new URL(PROD).origin)return PROD;
  throw new RangeError("Share link unavailable on this host");
 } catch (_) {
  throw new RangeError("Share link unavailable on this host");
 }
}
function calcLink(x,href){
 if(!valid(x)||(x.rate!==undefined&&!validRate(x.rate)))throw new RangeError("Invalid parameters");
 const u=new URL(root(href));u.searchParams.set("utm_source","calc_share");u.searchParams.set("utm_medium","referral");u.searchParams.set("utm_campaign","calculation");
 const fields=[x.price,x.advance,x.term,x.type];
 if(x.rate!==undefined)fields.push(x.rate);
 u.hash="calc=v"+(x.rate===undefined?1:2)+","+fields.join(",");return u.href;
}
function decode(hash){
 const m=/^#calc=v(1|2),(\d{6,9}),(\d{1,9}),(\d{1,2}),(\d)(?:,(\d{1,3}(?:\.5)?))?$/.exec(hash||"");
 if(!m||(m[1]==="2")!==(m[6]!==undefined))return null;
 const [price,advance,term,type]=m.slice(2,6).map(Number);
 const x={price,advance,term,type};
 if(m[6]!==undefined){x.rate=Number(m[6]);if(!validRate(x.rate))return null;}
 return valid(x)?x:null;
}
function partnerCode(raw){const p=String(raw||"").trim().toLowerCase();return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(p)?p:null;}
function partnerLink(code,href){const p=partnerCode(code);if(!p)throw new RangeError("Invalid partner code");const u=new URL(root(href));u.searchParams.set("utm_source","partner");u.searchParams.set("utm_medium","referral");u.searchParams.set("utm_campaign","partner_widget");u.searchParams.set("utm_content",p);u.hash="calc-section";return u.href}
const rub=n=>Math.round(n).toLocaleString("ru-RU")+" ₽";
function calculationShare(doc,href){
 const x={price:Number(doc.getElementById("cPriceNum").value.replace(/\s/g,"")),advance:Number(doc.getElementById("cAdvInput").value.replace(/\s/g,"")),term:Number(doc.getElementById("cTerm").value),type:TYPES.indexOf(doc.getElementById("cType").value)};
 const rate=doc.getElementById("cRate");if(rate)x.rate=Number(rate.value);
 if(!valid(x))throw new RangeError("Проверьте стоимость, аванс и срок расчёта.");
 const rateText=x.rate===undefined?"":", ставка "+x.rate.toLocaleString("ru-RU",{maximumFractionDigits:2})+"% годовых";
 return {title:"Лизинг Холдинг — параметры расчёта",text:"Ориентировочный расчёт: "+TYPES[x.type]+", стоимость "+rub(x.price)+", аванс "+rub(x.advance)+", срок "+x.term+" мес."+rateText+". Нужно имущество? Поможем найти дешевле. Условный расчёт. Не оферта.",url:calcLink(x,href)};
}
function restore(doc,hash){
 const x=decode(hash);if(!x)return false;
 const type=doc.getElementById("cType");if(!type||typeof syncPrice!=="function"||typeof syncAdvInput!=="function"||typeof setFinance!=="function")return false;
 type.value=TYPES[x.type];syncPrice(x.price,true);setFinance(doc.getElementById("cAdvInput"),x.advance);syncAdvInput(true);doc.getElementById("cTerm").value=String(x.term);
 const rate=doc.getElementById("cRate");if(rate)rate.value=String(x.rate??DEFAULT_RATE);
 recalc();if(typeof refreshFinance==="function")refreshFinance();
 const notice=doc.getElementById("lkCalcRestored");notice.hidden=false;
 requestAnimationFrame(()=>doc.getElementById("calc-section").scrollIntoView({block:"start"}));return true;
}
function mount(doc,href){
 const assetType=doc.getElementById("cType"),assetText=doc.getElementById("cTypeText");
 if(assetType&&assetText){
  const other=TYPES[TYPES.length-1];
  let last=assetType.value;
  const sync=(force=false)=>{
   const current=assetType.value;
   if(!force&&last===current)return;
   last=current;
   assetText.value=current===other?"":(assetType.selectedOptions[0]?.textContent||current);
  };
  sync(true);
  assetType.addEventListener("change",()=>{sync(true);if(assetType.value===other)assetText.focus();});

  assetText.addEventListener("input",()=>{
   const value=assetText.value.trim().toLocaleLowerCase("ru-RU");
   const match=[...assetType.options].find(o=>[o.value,o.textContent].some(v=>v.trim().toLocaleLowerCase("ru-RU")===value));
   assetType.value=match?match.value:other;last=assetType.value;recalc();
  });
  const original=window.recalc;
  if(typeof original==="function")window.recalc=function(...args){sync();return original.apply(this,args);};
 }
 const quickShare=doc.getElementById("calcQuickShare"),controls=doc.getElementById("calcControls");
 if(quickShare&&controls){
  const show=visible=>{quickShare.classList.toggle("is-visible",visible);doc.body.classList.toggle("calc-share-active",visible);};
  if("IntersectionObserver" in window){
   const observer=new IntersectionObserver(entries=>show(entries.some(e=>e.isIntersecting)),{threshold:0.01});
   observer.observe(controls);
  }else show(true);
 }

}
const api={TYPES,RATES,DEFAULT_RATE,valid,estimate,calcLink,decode,partnerCode,partnerLink,calculationShare,restore,mount,rub,root};
if(typeof module==="object"&&module.exports)module.exports=api;
if(typeof window!=="undefined"){window.LKGrowth=api;}
})();
