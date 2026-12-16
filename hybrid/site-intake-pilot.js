/* Loaded only by the synthetic QA URLconf; public pages remain unchanged. */
(()=>{"use strict";
if(document.documentElement.dataset.siteIntakePilot!=="1")return;
const groups={"Автосалонам":"dealers","Брокерам недвижимости":"property","Поставщикам оборудования":"equipment","Поставщикам автомобилей":"vehicles","Поставщикам спецтехники":"machines"};
const main=document.getElementById("client-request-v655");
const forms=[...(main?[[main,"buyer"]]:[]),...Array.from(document.querySelectorAll(".partner-v654-form"),f=>[f,groups[f.closest("details").dataset.partner]])];
for(const [form,purpose] of forms){
 if(!purpose)continue;
 const button=form.querySelector('button[type="submit"]'),consent=form.querySelector('input[type="checkbox"]');
 const status=document.createElement("p");status.setAttribute("role","status");status.textContent="Тестовый защищённый приём: только синтетические данные.";form.append(status);
 const legal=document.createElement("p");legal.hidden=true;consent.closest("label").before(legal);
 const again=document.createElement("button");again.type="button";again.textContent="Новое обращение";again.hidden=true;form.append(again);
 const url="/asset-request/site-pilot/"+purpose+"/leasing-holding-demo-20261216/";
 let session=null,busy=false,pending=null,uncertain=false;
 function refresh(){button.disabled=busy||!session||session.state!=="ready"||!consent.checked;again.disabled=busy;}
 function show(data,recovered=false){
  if(data.state==="received"&&!data.id)throw Error("missing receipt");
  if(data.state==="ready"&&(!data.request_key||!data.csrf||typeof data.consent_text!=="string"))throw Error("invalid session");
  session={...session,...data};
  uncertain=false;
  if(data.state==="received"){
   pending=null;if(!recovered)form.reset();legal.hidden=true;again.hidden=false;status.textContent=recovered?"По этому ключу уже зарегистрировано обращение. Номер: "+data.id+". Точное совпадение данных текущей формы не подтверждено.":"Тестовая заявка принята. Номер: "+data.id;
  }else if(data.state==="ready"){
   pending=null;legal.textContent=data.consent_text;legal.hidden=false;again.hidden=true;consent.checked=false;status.textContent="Тестовый режим. Проверьте согласие перед отправкой.";
  }else throw Error("unexpected response");
 }
 async function call(method,body){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10000);
  try{const options={method,credentials:"same-origin",cache:"no-store",signal:abort.signal,redirect:"error"};
   if(body){options.headers={"Content-Type":"application/x-www-form-urlencoded","X-CSRFToken":session.csrf};options.body=new URLSearchParams(body);}
   const r=await fetch(url,options);return {ok:r.ok,status:r.status,data:await r.json()};
  }finally{clearTimeout(timer);}
 }
 // Read-only recovery after an ambiguous POST. Never submit automatically,
 // never adopt a different key after an uncertain submission.
 async function recover(key,allowNew=false){
  try{
   const r=await call("GET");if(!r.ok||!r.data) return "unavailable";
   const d=r.data;
   if(d.request_key===key&&d.state==="received"&&d.id){show(d,true);return "received";}
   if(d.state==="ready"&&d.request_key===key&&d.consent_text===session.consent_text){
    session={...session,csrf:d.csrf};return "ready";
   }
   if(allowNew&&d.state==="ready"&&d.request_key&&d.request_key!==key){form.reset();show(d);return "new";}
   // Key rotated (expiry, consent change, another tab). Do not send a new
   // application while the previous outcome is unknown.
   session={...session,state:"unresolved"};
   status.textContent="Ключ обращения изменился. Приём не подтверждён. Не отправляйте новую заявку, пока не уточните результат предыдущей.";
   return "changed";
  }catch(_){return "unavailable";}
 }
 async function open(){
  if(busy||session&&!uncertain)return;busy=true;refresh();
  try{
   if(uncertain&&session){await recover(session.request_key);return;}
   const r=await call("GET");if(!r.ok)throw Error("disabled");show(r.data,r.data.state==="received");
  }
  catch(_){status.textContent="Защищённый приём недоступен. Закройте и откройте форму. Отправки в почту или мессенджер не будет.";}
  finally{busy=false;refresh();}
 }
 const parent=form.closest("details");parent.addEventListener("toggle",()=>{if(parent.open)open();});if(parent.open)open();
 consent.addEventListener("change",refresh);refresh();
 const val=id=>document.getElementById(id).value.trim(),part=k=>form.querySelector('[data-v654="'+k+'"]').value.trim();
 function values(){
  const buyer=purpose==="buyer",phone=window.LKForm658.phone(buyer?val("v655-phone"):part("phone"));
  return {request_key:session.request_key,asset:buyer?val("v655-asset"):part("proposal"),organization:buyer?val("v655-name"):part("name"),inn:buyer?val("v658-inn"):part("inn"),comment:buyer?val("reqComment"):"",phone,email:buyer?val("v655-email"):part("email"),consent:consent.checked?"on":"",website:""};
 }
 form.addEventListener("submit",async e=>{
  // Capture before the existing share/mailto handler. Fail closed even on errors.
  e.preventDefault();e.stopImmediatePropagation();
  if(busy||!session||session.state!=="ready"||!consent.checked||!form.reportValidity())return;
  const body=values();
  if(!body.phone&&!body.email||body.phone&&!window.LKForm658.validPhone(body.phone)||body.inn&&!window.LKForm658.validInn(body.inn)){status.textContent="Проверьте ИНН и контактные данные.";return;}
  const serialized=JSON.stringify(body);
  if(pending&&pending!==serialized){status.textContent="Есть неподтверждённая отправка. Повторите с прежними данными.";return;}
  pending=serialized;busy=true;refresh();status.textContent="Отправляем тестовую заявку…";
  try{
   if(uncertain){
    const result=await recover(body.request_key);
    if(result==="received"||result==="changed")return;
    if(result==="unavailable"){status.textContent="Квитанция пока недоступна. Повторите проверку позже, не меняя данные.";return;}
   }
   const r=await call("POST",body);
   if(r.ok&&r.data.state==="received"&&r.data.id){show(r.data);return;}
   if(r.status===400&&!uncertain){pending=null;status.textContent="Проверьте введённые данные.";return;}
   uncertain=true;status.textContent="Приём не подтверждён. Проверяем квитанцию…";
   const result=await recover(body.request_key);
   if(result==="ready"||result==="unavailable")status.textContent="Приём пока не подтверждён. Не меняйте данные; повторите проверку и отправку с тем же ключом.";
  }catch(_){
   uncertain=true;status.textContent="Связь прервалась. Проверяем квитанцию…";
   const result=await recover(body.request_key);
   if(result==="ready"||result==="unavailable")status.textContent="Связь прервалась. Повторите с теми же данными; сначала будет проверена квитанция.";
  }finally{busy=false;refresh();}
 },true);
 again.addEventListener("click",async()=>{
  if(busy||session?.state!=="received")return;busy=true;refresh();
  const key=session.request_key;
  try{const r=await call("POST",{action:"new",request_key:key});
   if(!r.ok||r.data.state!=="ready"||!r.data.request_key||r.data.request_key===key)throw Error("new");form.reset();show(r.data);
  }catch(_){const result=await recover(key,true);if(result!=="new"&&result!=="changed")status.textContent="Не удалось открыть новую форму. Предыдущая заявка уже принята.";}
  finally{busy=false;refresh();}
 });
}
})();
