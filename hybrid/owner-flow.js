(()=>{'use strict';const by=id=>document.getElementById(id);function readSelection(h){if(!h.startsWith('#request?')||h.length>2400)return null;const p=new URLSearchParams(h.slice(9)),m=(p.get('model')||'').trim().replace(/ +/g,' '),b=p.get('budget')||'';if([...p.keys()].some(k=>!['model','budget','asset_price','advance','term_months','annual_appreciation'].includes(k))||[...p.keys()].some(k=>p.getAll(k).length!==1))return null;if(!/^[\p{L}\p{N}][\p{L}\p{N} ._+\-/,():;\u2116%\u00d7]{0,119}$/u.test(m)||b&&!/^\d{1,9}$/.test(b)||b&&(+b<1||+b>150000000))return null;return {model:m,budget:b};}function openRequest(){const d=by('lc-request-panel');if(!d)return;d.open=true;}function restore(){const h=location.hash;if(h==='#request'||h.startsWith('#request?')){openRequest();const s=readSelection(h);if(location.pathname==='/leasing-holding-demo-20261216/legacy-calculator.html'&&s&&by('reqComment')&&!by('reqComment').value&&(!by('v655-asset')?.value||by('v655-asset').value.trim()===s.model)){by('reqComment').value='Предмет лизинга: '+s.model+(s.budget?'\nЖелаемый бюджет: '+new Intl.NumberFormat('ru-RU').format(+s.budget)+' ₽':'');}if(h.startsWith('#request?'))by('lc-request-panel')?.scrollIntoView({block:'start'});}}if(typeof document!=='undefined'){document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&a.getAttribute('href')==='#request')openRequest();});window.addEventListener('hashchange',restore);restore();}if(typeof module!=='undefined'&&module.exports)module.exports={readSelection};})();
(()=>{
"use strict";
if(typeof document==="undefined")return;
const qs=(el,sel)=>el.querySelector(sel);
const cards=[...document.querySelectorAll(".partner-v627-card")];
for(const card of cards){
 card.addEventListener("toggle",()=>{if(card.open)for(const other of cards)if(other!==card)other.open=false});
 card.addEventListener("click",async e=>{
 const b=e.target.closest("[data-partner-action]");if(!b)return;
 const status=qs(card,"[data-partner-status]"),what=qs(card,"[data-partner-text]").value.trim(),phone=qs(card,"[data-partner-phone]").value.trim(),name=qs(card,"[data-partner-name]").value.trim();
 if(!what||phone.replace(/\D/g,"").length<7||phone.replace(/\D/g,"").length>15||!/^[+0-9 ()-]+$/.test(phone)){status.textContent="Укажите имущество и телефон для связи.";return}
 const text=["Партнёрская заявка",card.dataset.partner,name&&"Имя / организация: "+name,"Имущество: "+what,"Телефон: "+phone].filter(Boolean).join("\n");
 try{if(b.dataset.partnerAction==="mail"){location.href="mailto:leasingholding@mail.ru?subject="+encodeURIComponent("Партнёрская заявка")+"&body="+encodeURIComponent(text);status.textContent="Открывается черновик письма. Отправьте его самостоятельно."}
 else if(b.dataset.partnerAction==="share"&&navigator.share){await navigator.share({text});status.textContent="Проверьте выбранного получателя. Автоматической отправки нет."}
 else if(navigator.clipboard){await navigator.clipboard.writeText(text);const channel={max:"MAX",whatsapp:"WhatsApp",telegram:"Telegram"}[b.dataset.partnerAction];status.textContent=channel?"Текст скопирован. Откройте "+channel+" и выберите получателя самостоятельно.":"Текст скопирован. Вставьте его в выбранный канал."}
 else{status.textContent="Копирование недоступно в этом браузере. Используйте почту."}}
 catch(e){status.textContent="Действие не завершено. Можно воспользоваться почтой."}
 });
}
let calcAlignGeneration=0;
function cancelCalcAlign(){calcAlignGeneration++;}
function alignCalc(){
 const generation=++calcAlignGeneration;
 if(location.hash!=="#calc-section"||!matchMedia("(max-width:767px)").matches)return;
 const el=document.getElementById("calc-section");if(!el)return;
 function settle(){
  if(generation!==calcAlignGeneration||location.hash!=="#calc-section")return;
  const top=el.getBoundingClientRect().top;
  if(Math.abs(top)>2)window.scrollTo({top:Math.max(0,top+scrollY),behavior:"instant"});
 }
 requestAnimationFrame(()=>requestAnimationFrame(settle));
 for(const delay of [100,350,700])setTimeout(settle,delay);
}
for(const type of ["touchstart","wheel","pointerdown","keydown"])addEventListener(type,cancelCalcAlign,{passive:true});
addEventListener("load",alignCalc,{once:true});addEventListener("hashchange",alignCalc);
if(document.readyState==="complete")alignCalc();
const quiz=document.getElementById("quizProtectedRequest");
quiz?.addEventListener("click",()=>{const p=financeNumber(document.getElementById("qBudget")),a=financeNumber(document.getElementById("qAdv"));if(Number.isSafeInteger(p)&&Number.isSafeInteger(a)&&p>=500000&&p<=150000000&&a>=p*.05&&a<=p*.49)quiz.href="/leasing-holding-demo-20261216/apply/?"+new URLSearchParams({asset_price:String(p),advance:String(a)});});
function showSelection(){
 const h=location.hash,out=document.getElementById("requestSelection"),link=document.getElementById("mainProtectedRequest");
 if(!out||!link)return;
 out.textContent="";out.hidden=true;link.href="/leasing-holding-demo-20261216/apply/";
 if(!h.startsWith("#request?")||h.length>1609)return;
 const p=new URLSearchParams(h.slice(9)),model=(p.get("model")||"").trim().replace(/ +/g," "),budget=p.get("budget")||"";
 if([...p.keys()].some(k=>k!=="model"&&k!=="budget")||p.getAll("model").length!==1||p.getAll("budget").length>1)return;
 if(!/^[\p{L}\p{N}][\p{L}\p{N} ._+\-/,():;\u2116%\u00d7]{0,119}$/u.test(model))return;
 if(budget&&(!/^\d{1,9}$/.test(budget)||Number(budget)<1||Number(budget)>150000000))return;
 const query=new URLSearchParams({model});if(budget)query.set("budget",budget);
 link.href="/leasing-holding-demo-20261216/apply/#asset-selection?"+query;
 out.textContent="Выбранное имущество: "+model+(budget?". Бюджет до "+new Intl.NumberFormat("ru-RU").format(Number(budget))+" ₽.":".")+" Перенесём в заявку.";
 out.hidden=false;
 document.getElementById("request")?.scrollIntoView({block:"start"});
}
addEventListener("hashchange",showSelection);showSelection();
})();