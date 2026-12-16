(()=>{"use strict";
const d=document.getElementById("partner-send-v654");
if(!d)return;
const status=d.querySelector("#partner-send-status-v654"),fallback=d.querySelector("#partner-fallback-v654");
let message="",source=null,busy=false;
const reset=()=>{message="";status.textContent="";fallback.hidden=true;fallback.querySelector("textarea").value="";};
const safePhone=window.LKForm658.validPhone;
for(const f of document.querySelectorAll(".partner-v654-form")){
 const get=k=>f.querySelector('[data-v654="'+k+'"]');
 const proposal=get("proposal"),phone=get("phone"),email=get("email"),name=get("name");
 for(const el of [proposal,phone,email])el.addEventListener("input",()=>{proposal.setCustomValidity("");phone.setCustomValidity("");email.setCustomValidity("");});
 f.addEventListener("submit",e=>{
  e.preventDefault();
  if(document.documentElement.dataset.siteIntakePilot==="1")return;
  proposal.setCustomValidity(proposal.value.trim()?"":"Опишите предложение.");
  const p=window.LKForm658.phone(phone.value),m=email.value.trim(),inn=get("inn");
  inn.setCustomValidity(!inn.value||window.LKForm658.validInn(inn.value)?"":"Проверьте ИНН (10 или 12 цифр).");
  phone.setCustomValidity(!p&&!m?"Укажите телефон или электронную почту.":p&&!safePhone(p)?"Проверьте номер телефона.":"");
  if(!f.reportValidity())return;
  reset();
  message=["Партнёрское предложение",f.closest("details").dataset.partner,name.value.trim()&&"Имя / организация: "+name.value.trim(),inn.value&&"ИНН: "+inn.value,"Предложение: "+proposal.value.trim(),p&&"Телефон: "+p,m&&"Email: "+m,"Согласие на обработку персональных данных подтверждено мною. С политикой конфиденциальности ознакомлен(а)."].filter(Boolean).join("\n");
  source=f.querySelector("button[type=submit]");
  status.textContent="Для мессенджера выберите приложение и нужного получателя.";
  if(busy)return;
  
  const data={title:"Партнёрское предложение",text:message};
  if(typeof navigator.share!=="function"||(typeof navigator.canShare==="function"&&!navigator.canShare(data))){if(!d.open)d.showModal();return;}
  busy=true;
  try{navigator.share(data).then(()=>{busy=false;reset();},e=>{busy=false;if(e.name==="AbortError")reset();else if(!d.open)d.showModal();});}
  catch(e){busy=false;if(e.name==="AbortError")reset();else if(!d.open)d.showModal();}
 });
 f.querySelector("button[type=submit]").disabled=document.documentElement.dataset.siteIntakePilot==="1";
}
d.querySelector(".partner-close-v654").addEventListener("click",()=>d.close());
d.addEventListener("close",()=>{reset();if(source)source.focus();source=null;});
function showFallback(channel){
 fallback.hidden=false;fallback.querySelector("textarea").value=message;
 status.textContent="Откройте "+channel+" и выберите нужного получателя. Текст можно скопировать ниже.";
}
for(const b of d.querySelectorAll("[data-send-v654]"))b.addEventListener("click",async()=>{
 if(!message||busy)return;
 const channel=b.dataset.sendV654;
 if(channel==="email"){
  location.href="mailto:leasingholding@mail.ru?subject="+encodeURIComponent("Партнёрское предложение")+"&body="+encodeURIComponent(message);
  status.textContent="Откроется черновик письма. Отправьте его в почтовом приложении.";
  return;
 }
 busy=true;
 try{
  if(typeof navigator.share!=="function"||(typeof navigator.canShare==="function"&&!navigator.canShare({text:message})))showFallback(channel);
  else{
   await navigator.share({text:message});
   status.textContent="Текст передан приложению. Проверьте получателя и отправьте предложение.";
  }
 }catch(e){if(e.name!=="AbortError")showFallback(channel);else status.textContent="Отправка отменена. Выберите канал.";}
 finally{busy=false;}
});
d.querySelector("[data-copy-v654]").addEventListener("click",async()=>{
 if(!message)return;
 const t=fallback.querySelector("textarea");
 try{await navigator.clipboard.writeText(message);status.textContent="Текст скопирован. Вставьте его в сообщение.";}
 catch(e){t.focus();t.select();status.textContent="Выделен текст предложения. Скопируйте его вручную.";}
});
})();