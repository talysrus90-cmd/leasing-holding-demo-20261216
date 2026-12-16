(()=>{
"use strict";
const prefix="#asset-selection?";
if(!location.hash.startsWith(prefix))return;
const raw=location.hash.slice(prefix.length);
// Fragments are not transmitted to the server. Remove after a single use.
history.replaceState(null,"",location.pathname+location.search);
if(raw.length>1600)return;
const p=new URLSearchParams(raw);
if([...p.keys()].some(k=>k!=="model"&&k!=="budget")||p.getAll("model").length!==1||p.getAll("budget").length>1)return;
const model=(p.get("model")||"").trim().replace(/ +/g," "),budget=p.get("budget")||"";
if(!/^[\p{L}\p{N}][\p{L}\p{N} ._+\-/,():;\u2116%\u00d7]{0,119}$/u.test(model))return;
if(budget&&(!/^\d{1,9}$/.test(budget)||Number(budget)<1||Number(budget)>150000000))return;
const field=document.getElementById("id_message"),notice=document.getElementById("assetSelectionNotice");
if(!field||field.value.trim()||!notice)return;
field.value="Предмет лизинга: "+model+(budget?"\nЖелаемый бюджет до: "+new Intl.NumberFormat("ru-RU").format(Number(budget))+" ₽":"");
notice.textContent="Выбранное имущество перенесено в комментарий. Проверьте стоимость, аванс, срок и НДС самостоятельно.";
notice.hidden=false;
})();