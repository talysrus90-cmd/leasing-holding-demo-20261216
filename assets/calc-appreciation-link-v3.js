/* Public annual appreciation calculator link format v3. Legacy v1/v2 are not reinterpreted. */
(()=>{
"use strict";
const api=window.LKGrowth;
const oldDecode=api.decode;
const isRate=r=>Number.isFinite(r)&&Number.isInteger(r*2)&&r>=1&&r<=100;
function calcLink(x,href){
 if(!api.valid(x)||!isRate(x.rate))throw new RangeError("Invalid parameters");
 const current=new URL(href);
 const trustedLocal=current.protocol==="http:"&&current.port&&(current.hostname==="127.0.0.1"||current.hostname==="desktop-p9lsggg.tail1a9660.ts.net");
 const u=trustedLocal?new URL("/leasing-holding-demo-20261216/index.html",current):new URL(api.root(href));
 u.searchParams.set("utm_source","calc_share");u.searchParams.set("utm_medium","referral");u.searchParams.set("utm_campaign","calculation");
 u.hash="calc=v3,"+[x.price,x.advance,x.term,x.type,x.rate].join(",");
 return u.href;
}
function decode(hash){
 if(!hash.startsWith("#calc=v3,"))return oldDecode(hash);
 const m=/^#calc=v3,(\d{6,9}),(\d{1,9}),(\d{1,2}),(\d),(\d{1,3}(?:\.5)?)$/.exec(hash);
 if(!m)return null;
 const [price,advance,term,type,rate]=m.slice(1).map(Number),x={price,advance,term,type,rate};
 return api.valid(x)&&isRate(rate)?x:null;
}
function restore(doc,hash){
 const x=decode(hash);if(!x)return false;
 if(!hash.startsWith("#calc=v3,")){
  const u=new URL("/leasing-holding-demo-20261216/legacy-calculator.html",location.origin);u.search=location.search;u.hash=hash;location.replace(u.href);return false;
 }
 const type=doc.getElementById("cType");
 if(!type||typeof syncPrice!=="function"||typeof syncAdvInput!=="function"||typeof setFinance!=="function")return false;
 type.value=api.TYPES[x.type];syncPrice(x.price,true);setFinance(doc.getElementById("cAdvInput"),x.advance);syncAdvInput(true);
 doc.getElementById("cTerm").value=String(x.term);doc.getElementById("cRate").value=String(x.rate);
 recalc();if(typeof refreshFinance==="function")refreshFinance();
 doc.getElementById("lkCalcRestored").hidden=false;
 requestAnimationFrame(()=>doc.getElementById("calc-section").scrollIntoView({block:"start"}));
 return true;
}
function calculationShare(doc,href){
 const x={price:Number(doc.getElementById("cPriceNum").value.replace(/\s/g,"")),advance:Number(doc.getElementById("cAdvInput").value.replace(/\s/g,"")),term:Number(doc.getElementById("cTerm").value),type:api.TYPES.indexOf(doc.getElementById("cType").value),rate:Number(doc.getElementById("cRate").value)};
 if(!api.valid(x)||!isRate(x.rate))throw new RangeError("Invalid parameters");
 return {title:"Лизинг Холдинг — параметры расчёта",text:"Ориентировочный расчёт: "+api.TYPES[x.type]+", стоимость "+api.rub(x.price)+", аванс "+api.rub(x.advance)+", срок "+x.term+" мес., удорожание "+x.rate.toLocaleString("ru-RU")+"% в год. Не оферта.",url:calcLink(x,href)};
}
Object.assign(api,{calcLink,decode,restore,calculationShare});
})();