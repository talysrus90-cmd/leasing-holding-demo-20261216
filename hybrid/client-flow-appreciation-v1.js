(()=>{"use strict";
const $=id=>document.getElementById(id);
const f=$("client-request-v655"),offer=$("v655-offer-dialog"),send=$("v655-send-dialog");
if(!f||!offer||!send)return;
const status=$("v655-send-status"),fallback=$("v655-fallback");
let payload=null,active=null,busy=false;
const validPhone=window.LKForm658.validPhone;
const messageBody=p=>[p.text,p.url].filter(Boolean).join("\n");
function openSend(p,source){
 payload=p;active=source;fallback.hidden=true;fallback.querySelector("textarea").value="";
 $("v655-send-title").textContent=p.kind==="calc"?"Поделиться калькулятором":"Отправить заявку";
 status.textContent=p.kind==="calc"&&location.hostname==="127.0.0.1"?"Локальная ссылка для проверки. После публикации будет доступна на других телефонах.":"Выберите приложение и получателя.";
 send.showModal();
}
function handoff(p,source){
 if(busy)return;
 const data={title:p.title,text:p.text};if(p.url)data.url=p.url;
 if(typeof navigator.share!=="function"||(typeof navigator.canShare==="function"&&!navigator.canShare(data))){openSend(p,source);return;}
 busy=true;
 try{
  navigator.share(data).then(()=>{busy=false;},e=>{busy=false;if(e.name!=="AbortError")openSend(p,source);});
 }catch(e){busy=false;if(e.name!=="AbortError")openSend(p,source);}
}
for(const d of [offer,send]){
 d.querySelector("[data-v655-close]").addEventListener("click",()=>d.close());
}
send.addEventListener("close",()=>{payload=null;fallback.hidden=true;fallback.querySelector("textarea").value="";if(active)active.focus();active=null;});
offer.addEventListener("close",()=>{offer.querySelector("input").checked=false;});
$("v655-offer-trigger")?.addEventListener("click",()=>offer.showModal());
const of=$("v655-offer-form");
of.addEventListener("submit",e=>{
 e.preventDefault();if(!of.reportValidity())return;
 offer.close();
 location.href="mailto:leasingholding@mail.ru?subject="+encodeURIComponent("График платежей для проверки")+"&body="+encodeURIComponent("Добрый день!\nНаправляю график платежей.\nКомментарии: \nСогласие на обработку персональных данных подтверждено мною. С политикой конфиденциальности ознакомлен(а).");
});
of.querySelector("button[type=submit]").disabled=false;
const callback=$("v656-callback"),cp=$("v656-callback-phone");
if(callback&&cp){
 cp.addEventListener("input",()=>cp.setCustomValidity(""));
 callback.addEventListener("submit",e=>{
  e.preventDefault();cp.setCustomValidity(validPhone(window.LKForm658.phone(cp.value))?"":"Проверьте телефон.");
  if(!callback.reportValidity())return;
  const text="Заказ обратного звонка\nТелефон: "+window.LKForm658.phone(cp.value)+"\nСогласие на обработку персональных данных подтверждено мною. С политикой конфиденциальности ознакомлен(а).";
  $("callbackDialog").close();
  handoff({kind:"request",title:"Заказ обратного звонка",text},$("callbackTrigger"));
 });
 callback.querySelector("button[type=submit]").disabled=false;
}

const phone=$("v655-phone"),email=$("v655-email"),asset=$("v655-asset"),inn=$("v658-inn");
inn.addEventListener("input",()=>inn.setCustomValidity(""));
for(const e of [phone,email,asset])e.addEventListener("input",()=>{phone.setCustomValidity("");asset.setCustomValidity("");});
f.addEventListener("submit",e=>{
 e.preventDefault();
 if(document.documentElement.dataset.siteIntakePilot==="1")return;
 const p=window.LKForm658.phone(phone.value),m=email.value.trim();
 inn.setCustomValidity(window.LKForm658.validInn(inn.value)?"":"Проверьте ИНН (10 или 12 цифр).");
 phone.setCustomValidity(!p&&!m?"Укажите телефон или электронную почту.":p&&!validPhone(p)?"Проверьте телефон.":"");
 asset.setCustomValidity("");
 if(!f.reportValidity())return;
 const text=["Заявка на лизинг",$("v655-name").value.trim()&&"Имя / организация: "+$("v655-name").value.trim(),"ИНН: "+inn.value,asset.value.trim()&&"Имущество: "+asset.value.trim(),...(window.LHRequestAmounts?.lines()||[]),p&&"Телефон: "+p,m&&"Email: "+m,$("reqComment").value.trim()&&"Комментарий: "+$("reqComment").value.trim(),"Согласие на обработку персональных данных подтверждено мною. С политикой конфиденциальности ознакомлен(а)."].filter(Boolean).join("\n");
 handoff({kind:"request",title:"Заявка на лизинг",text},f.querySelector("button[type=submit]"));
});
f.querySelector("button[type=submit]").disabled=document.documentElement.dataset.siteIntakePilot==="1";
function readParameter(params,name){
 const values=params.getAll(name);
 return values.length===1&&/^\d{1,9}$/.test(values[0])?Number(values[0]):null;
}
function openRequest(){
 $("lc-request-panel").open=true;
 const h=location.hash;
 if(h.startsWith("#request?")){
  if(h.length>2400)return;
  const q=new URLSearchParams(h.slice(9));
  if([...q.keys()].some(k=>!["model","budget","asset_price","advance","term_months","annual_appreciation"].includes(k))||[...q.keys()].some(k=>q.getAll(k).length!==1))return;
  const rawModel=(q.get("model")||"").trim().replace(/ +/g," ");
  const model=q.getAll("model").length===1&&/^[\p{L}\p{N}][\p{L}\p{N} ._+\-/,():;№%×]{0,119}$/u.test(rawModel)?rawModel:"";
  // Validate the entire import before mutating either draft field.
  if(q.has("model")&&!model)return;
  if(model&&asset.value&&asset.value.trim()!==model)return;
  const price=readParameter(q,"asset_price"),advance=readParameter(q,"advance"),term=readParameter(q,"term_months");
  const comment=$("reqComment");
  const budget=readParameter(q,"budget");
  if(q.has("budget")&&(!model||budget===null||budget<1||budget>150000000))return;
  const financeKeys=["asset_price","advance","term_months","annual_appreciation"];
  if(financeKeys.some(k=>q.has(k))){
   if(!(price>=500000&&price<=150000000&&advance!==null&&advance>=0&&advance<=price))return;
   if(q.has("term_months")&&!(term>=1&&term<=84))return;
   if(q.has("annual_appreciation")){const raw=q.get("annual_appreciation");if(!/^\d{1,3}(?:\.5)?$/.test(raw)||+raw<1||+raw>100||!(term>=1&&term<=84))return;}
  }
  if(model&&!asset.value)asset.value=model;
  if(price>=500000&&price<=150000000&&advance!==null&&advance>=0&&advance<=price){
   window.LHRequestAmounts?.set({price,advance,model:asset.value.trim()});
  }
 }
}
document.addEventListener("click",e=>{const a=e.target.closest('a[href="#request"]');if(a)openRequest();});
addEventListener("hashchange",()=>{if(location.hash.startsWith("#request"))openRequest();});
if(location.hash.startsWith("#request"))openRequest();
function commit(){
 const price=calcPrice(),a=clampAdvance(price,financeNumber($("cAdvInput")));
 setFinance($("cPriceNum"),price);$("cPriceRange").value=price;
 const b=advanceBounds(price);$("cAdvInput").dataset.min=String(b.min);$("cAdvInput").dataset.max=String(b.max);
 setFinance($("cAdvInput"),a);syncAdvInput(true);
}
for(const id of ["cAdvInput","cPriceNum"]){
 const el=$(id);el.autocomplete="off";el.addEventListener("blur",commit);
}
addEventListener("pageshow",()=>{if(document.activeElement!==$("cAdvInput")&&document.activeElement!==$("cPriceNum"))commit();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&document.activeElement!==$("cAdvInput")&&document.activeElement!==$("cPriceNum"))commit();});
function restore(){
 if(location.hash.startsWith("#calc=")){
  const x=window.LKGrowth.decode(location.hash);
  if(x&&window.LKGrowth.restore(document,location.hash)){
   $("cTypeText").value=x.type===6?"":window.LKGrowth.TYPES[x.type];
   requestAnimationFrame(()=>{$("calc-section").scrollIntoView({block:"start"});});
  }
 }
}
// Complete text entry without submitting or scrolling to a different section.
$("cTypeText").addEventListener("keydown",e=>{
 if(e.key==="Enter"&&!e.isComposing){e.preventDefault();e.currentTarget.blur();}
});
$("cTypeText").addEventListener("input",()=>{
 const v=$("cTypeText").value.trim().toLowerCase();
 const type=window.LKGrowth.TYPES.findIndex(x=>x.toLowerCase()===v);
 $("cType").value=window.LKGrowth.TYPES[type<0?6:type];
});
$("calcQuickShare").addEventListener("click",()=>{
 commit();
 try{
  const x={price:calcPrice(),advance:financeNumber($("cAdvInput")),term:Number($("cTerm").value),type:window.LKGrowth.TYPES.indexOf($("cType").value),rate:Number($("cRate").value)};
  const url=window.LKGrowth.calcLink(x,location.href);
  const text="Лизинг Маркетплейс — ориентировочный расчёт: стоимость "+window.LKGrowth.rub(x.price)+", аванс "+window.LKGrowth.rub(x.advance)+", срок "+x.term+" мес., удорожание "+x.rate+"% в год. Не оферта.";
  handoff({kind:"calc",title:"Лизинговый калькулятор",text,url},$("calcQuickShare"));
 }catch(e){alert("Проверьте параметры расчёта.");}
});
// The approved header and hero do not use these controls.
const serviceSlug=new URLSearchParams(location.search).get("service");
if(serviceSlug&&SERVICES.some(service=>service.slug===serviceSlug&&service.type===$("cType").value)&&!$("cTypeText").value){
 $("cTypeText").value=$("cType").selectedOptions[0]?.textContent.trim()||$("cType").value;
}
const roundingNote=document.querySelector(".calc-tax-method .tax-method-note");
if(roundingNote)roundingNote.append(" Платёж на экране округлён до рубля. Общая сумма рассчитана из платежа до округления, поэтому при перемножении показанных значений возможна небольшая разница.");
for(const heading of document.querySelectorAll(".steps-grid .step-item > h4, .site-footer .footer-grid h4")){
 heading.setAttribute("aria-level",heading.closest(".steps-grid")?"3":"2");
}
const knowledgeBadge=document.querySelector("#blog .badge");
if(knowledgeBadge)knowledgeBadge.style.color="#07654a";
addEventListener("hashchange",restore);restore();
function showFallback(channel){
 fallback.hidden=false;fallback.querySelector("textarea").value=messageBody(payload);
 status.textContent="Откройте "+channel+" и выберите получателя. Текст можно скопировать.";
}
for(const b of send.querySelectorAll("[data-v655-channel]"))b.addEventListener("click",async()=>{
 if(!payload||busy)return;
 const p=payload,channel=b.dataset.v655Channel;
 if(channel==="email"){
  location.href="mailto:"+(p.kind==="request"?"leasingholding@mail.ru":"")+"?subject="+encodeURIComponent(p.title)+"&body="+encodeURIComponent(messageBody(p));
  status.textContent="Открывается черновик письма. Отправьте его самостоятельно.";
  return;
 }
 busy=true;
 try{
  const data={title:p.title,text:p.text};if(p.url)data.url=p.url;
  if(typeof navigator.share!=="function"||(typeof navigator.canShare==="function"&&!navigator.canShare(data)))showFallback(channel);
  else{await navigator.share(data);status.textContent="Выберите получателя и отправьте сообщение в приложении.";}
 }catch(e){if(e.name!=="AbortError"&&payload===p)showFallback(channel);}
 finally{busy=false;}
});
$("v655-copy").addEventListener("click",async()=>{if(!payload)return;const t=fallback.querySelector("textarea");try{await navigator.clipboard.writeText(messageBody(payload));status.textContent="Скопировано.";}catch(e){t.focus();t.select();status.textContent="Текст выделен для копирования."; }});
})();