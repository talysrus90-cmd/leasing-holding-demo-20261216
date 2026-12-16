"use strict";
// Local editable list, sent only by a separate explicit submission.
(()=>{
const $=id=>document.getElementById(id),form=$("plan-form"),items=[],api=window.LHUnifiedSearch;
if(!form||!api)return;
let edit=-1,accepted=false;
const fmt=n=>n?Number(n).toLocaleString("ru-RU"):"не определено";
const term=x=>x.when==="window"?x.from+" — "+x.to:x.when==="now"?"Сейчас":"Не определено";
const line=(x,i)=>`${i+1}. ${x.name} | ${x.label} | Количество: ${fmt(x.qty)} | Срок: ${term(x)} | Бюджет: ${x.budget?fmt(x.budget)+" ₽":"не определён"} | Приобретение: ${x.finance}`;
function dates(){
 const active=$("plan-when").value==="window";
 $("plan-dates").hidden=!active;$("plan-from").required=active;$("plan-to").required=active;
 $("plan-from").disabled=!active;$("plan-to").disabled=!active;
}
$("plan-when").addEventListener("change",dates);
function render(msg){
 $("plan-count").textContent=items.length+"/10";$("plan-items").replaceChildren();
 items.forEach((x,i)=>{
  const div=document.createElement("div");div.className="plan-item";
  const h=document.createElement("strong");h.textContent=x.name;
  const p=document.createElement("p");p.textContent=line(x,i);
  const actions=document.createElement("div");actions.className="plan-actions";
  for(const [title,fn] of [["Изменить",()=>{
   edit=i;$("plan-name").value=x.name;$("plan-type").value=x.type;$("plan-qty").value=x.qty;
   $("plan-when").value=x.when;dates();$("plan-from").value=x.from;$("plan-to").value=x.to;
   $("plan-budget").value=x.budget;$("plan-finance").value=x.finance;$("plan-add").textContent="Сохранить изменения";$("plan-add").disabled=false;$("plan-name").focus();
  }],["Удалить",()=>{items.splice(i,1);reset();render("Позиция удалена.")}]]){
   const b=document.createElement("button");b.type="button";b.textContent=title;b.disabled=accepted;
   b.setAttribute("aria-label",title+" позицию "+(i+1));b.addEventListener("click",fn);actions.append(b);
  }div.append(h,p,actions);$("plan-items").append(div);
 });
 $("plan-result").hidden=!items.length;
 $("plan-output").value=items.length?"План закупок\n"+items.map(line).join("\n"):"";
 $("plan-add").disabled=accepted||(items.length>=10&&edit<0);
 $("plan-submit-panel").hidden=!items.length&&!accepted;
 $("plan-submit").disabled=accepted||!items.length||edit>=0;
 $("plan-status").textContent=msg||"Добавьте первую позицию.";
}
function reset(){edit=-1;form.reset();dates();$("plan-add").textContent="Добавить в список";}
form.addEventListener("submit",e=>{
 e.preventDefault();if(accepted||!form.reportValidity())return;
 const name=$("plan-name").value.trim();if(!name){$("plan-status").textContent="Укажите имущество.";return;}
 if(edit<0&&items.length>=10)return;
 const when=$("plan-when").value,from=when==="window"?$("plan-from").value:"",to=when==="window"?$("plan-to").value:"";
 if(when==="window"&&(!from||!to||from>to)){$("plan-status").textContent="Укажите корректный период.";return;}
 const x={name,type:$("plan-type").value,label:$("plan-type").selectedOptions[0].textContent,qty:$("plan-qty").value,when,from,to,budget:$("plan-budget").value,finance:$("plan-finance").value};
 if(edit>=0)items[edit]=x;else items.push(x);reset();render("Список обновлён. Ничего не отправлено.");
});
$("plan-clear").addEventListener("click",()=>{if(!accepted&&confirm("Очистить весь локальный список?")){items.length=0;reset();render("Список очищен.");}});
$("plan-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("plan-output").value);$("plan-status").textContent="Список скопирован.";}catch{$("plan-output").focus();$("plan-output").select();}});
api.mount({form:"plan-send-form",submit:"plan-submit",status:"plan-receipt",consentText:"plan-consent-text",consent:"plan-consent",
 onAccepted:()=>{accepted=true;form.querySelectorAll("input,select,button").forEach(x=>x.disabled=true);$("plan-clear").disabled=true;render("Потребность принята.");},
 build:()=>{
  if(!items.length||edit>=0)throw Error("Завершите редактирование списка.");
  const prefs=items.map(x=>({"Собственные средства":"own","Лизинг":"lease"})[x.finance]||"unknown");
  const distinct=new Set(prefs.filter(x=>x!=="unknown"));
  const funding=distinct.size>1?"mixed":prefs.every(x=>x===prefs[0])?prefs[0]:"unknown";
  return {contact:{name:$("plan-client").value.trim(),phone:$("plan-phone").value.trim()},
   items:items.map(x=>({...api.category(x.type),description:x.name,...(x.qty?{quantity:Number(x.qty)}:{}),...(x.budget?{budget:{amount:x.budget,currency:"RUB"}}:{}),target:x.when==="window"?{kind:"window",from:x.from,to:x.to}:{kind:x.when}})),
   funding,comment:items.map((x,i)=>"Позиция "+(i+1)+": "+x.finance).join("; ")};
 }
});
form.hidden=false;dates();render();
})();