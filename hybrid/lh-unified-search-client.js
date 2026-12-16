"use strict";
// Single same-origin client for all three QA entry points. Server owns request identity.
(()=>{
if(document.documentElement.dataset.lhUnified!=="qa")return;
const $=id=>document.getElementById(id);
async function api(url,opts={}){
 const r=await fetch(url,{...opts,cache:"no-store",credentials:"same-origin",redirect:"error",signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("HTTP "+r.status);return r.json();
}
function category(value){
 const [asset_type,catalogue_node,...rest]=value.split(":");
 if(!["vehicle","trucks","machinery","equipment","property","other"].includes(asset_type)||rest.length)throw Error("Выберите вид имущества.");
 return {asset_type,...(catalogue_node?{catalogue_node}:{})};
}
function mount({form,submit,status,consentText,consent,build,onAccepted=()=>{}}){
 let session=null,busy=false,accepted=false,pending=null;
 const f=$(form),b=$(submit),s=$(status),c=$(consentText);
 if(!f||!b||!s||!c)return;
 const msg=text=>{s.textContent=text;};
 function showReceipt(r){
  accepted=true;f.querySelectorAll("input,select,button,textarea").forEach(x=>x.disabled=true);
  const a=document.createElement("a");a.href="/__pilot/client/asset-search/";a.textContent="Открыть принятую потребность";
  s.replaceChildren(document.createTextNode("Запрос принят. № "+r.request_ref+" "),a);
  s.dataset.requestRef=r.request_ref;onAccepted();
 }
 async function start(){
  try{
   session=await api("/api/__pilot/hook/session/");
   if(!session.ok||!session.search_consent?.text)throw Error("unavailable");
   c.textContent=session.search_consent.text;
   if(session.search_receipt)showReceipt(session.search_receipt);
  }catch{c.textContent="Приём запросов недоступен. Данные не отправляются.";session=null;}
 }
 f.addEventListener("submit",async e=>{
  e.preventDefault();e.stopImmediatePropagation();
  if(busy||accepted)return;
  if(!session){msg("Сервер приёма не подтвердил готовность. Обновите страницу.");return;}
  if(!f.reportValidity()||!$(consent).checked)return;
  let fields;
  try{fields=build();}catch(e){msg(e.message);return;}
  const payload={schema:"compass.asset-search.v1",request_key:session.request_ref,...fields,consent:true};
  const body=JSON.stringify({action:"submit_search",request_ref:session.request_ref,consent_version:session.search_consent.version,consent_sha256:session.search_consent.sha256,payload});
  if(pending&&pending!==body){msg("Предыдущий запрос не подтверждён. Восстановите исходные данные для безопасного повтора.");return;}
  pending=body;busy=true;b.disabled=true;
  try{
   const r=await api("/api/__pilot/hook/",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":session.csrf_token},body});
   if(!r.ok||r.search_receipt?.status!=="received"||r.search_receipt.request_ref!==session.request_ref||r.search_receipt.finance_application_created!==false)throw Error("receipt");
   showReceipt(r.search_receipt);
  }catch(e){
   if(e.message==="HTTP 400"){pending=null;msg("Проверьте данные и повторите отправку.");}
   else if(e.message==="HTTP 409"){msg("Запрос или условия согласия изменились. Обновите страницу.");}
   else msg("Приём не подтверждён. Повторите с теми же данными.");
  }finally{busy=false;if(!accepted)b.disabled=false;}
 },true);
 start();
}
window.LHUnifiedSearch=Object.freeze({mount,category});
})();