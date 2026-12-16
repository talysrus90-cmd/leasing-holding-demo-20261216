"use strict";
(()=>{
const $=id=>document.getElementById(id),api=window.LHUnifiedSearch;
if(!api)return;
const product=$("mkt-rfq-product"),inn=$("mkt-unified-inn"),field=$("lh-market-inn-field");
function validInn(v){
 if(!/^(?:\d{10}|\d{12})$/.test(v)||/^0+$/.test(v))return false;
 const a=Array.from(v,Number),check=w=>w.reduce((s,n,i)=>s+n*a[i],0)%11%10;
 return a.length===10?check([2,4,10,3,5,9,4,6,8])===a[9]:check([7,2,4,10,3,5,9,4,6,8])===a[10]&&check([3,7,2,4,10,3,5,9,4,6,8])===a[11];
}
function syncInn(){const lease=product.value==="Лизинг";field.hidden=!lease;inn.required=lease;inn.setCustomValidity(lease&&inn.value&&!validInn(inn.value)?"Проверьте ИНН.":"");}
product.addEventListener("change",syncInn);inn.addEventListener("input",()=>{inn.value=inn.value.replace(/\D/g,"").slice(0,12);syncInn();});syncInn();

// Broad navigation category is retained as a declared note. Only explicit canonical selection is authoritative.
api.mount({form:"mkt-rfq-form",submit:"mkt-rfq-submit",status:"mkt-rfq-status",consentText:"mkt-unified-consent",consent:"mkt-rfq-consent",build:()=>{
 const product=$("mkt-rfq-product").value;
 const funding=({"Лизинг":"lease","Кредит для бизнеса":"loan","Собственные средства":"own"})[product]||"unknown";
 const category=$("mkt-rfq-category").selectedOptions[0]?.textContent||"";
 return {contact:{name:$("mkt-unified-name").value.trim(),phone:$("mkt-rfq-contact").value.trim()},
 items:[{...api.category($("mkt-unified-type").value),description:$("mkt-rfq-asset").value.trim(),condition:$("mkt-rfq-condition").value}],
 ...( $("mkt-rfq-form").dataset.lotRef?{market_lot:{id:$("mkt-rfq-form").dataset.lotRef,revision:$("mkt-rfq-form").dataset.lotRevision,...($("mkt-rfq-form").dataset.lotIntent==="cession"?{intent:"cession"}:{})}}:{}),
 ...(product==="Лизинг"?{company:{inn:inn.value}}:{}),funding,comment:["Раздел каталога: "+category,product?"Предпочтение: "+product:""].filter(Boolean).join("; ")};
}});
})();