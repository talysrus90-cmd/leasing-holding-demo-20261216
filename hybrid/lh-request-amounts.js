(()=>{"use strict";
const f=document.getElementById("client-request-v655"),s=document.getElementById("lh-calc-request-summary");
if(!f||!s)return;
// The second submit control shares the native form and its existing transport.
const top=document.getElementById("lh-lease-top-submit"),bottom=f.querySelector("button[type=submit]");
if(top&&bottom){
 const sync=()=>{top.disabled=bottom.disabled};
 new MutationObserver(sync).observe(bottom,{attributes:true,attributeFilter:["disabled"]});sync();
}

const rub=n=>new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0}).format(n)+" ₽";
let current=null;
function clear(){current=null;s.hidden=true;s.querySelector("dl").replaceChildren();}
function set({price,advance,model=""}){
 if(!Number.isFinite(price)||!Number.isFinite(advance)||price<=0||advance<0||advance>price){clear();return;}
 current=Object.freeze({price,advance});
 const rows=[...(model.trim()?[["Имущество",model.trim()]]:[]),["Стоимость имущества",rub(price)],["Аванс",rub(advance)]];
 const dl=s.querySelector("dl");dl.replaceChildren();
 for(const [k,v] of rows){let dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=v;dl.append(dt,dd)}
 s.hidden=false;
}
const lines=()=>current?["Стоимость имущества: "+rub(current.price),"Аванс: "+rub(current.advance)]:[];
window.LHRequestAmounts=Object.freeze({set,clear,lines});
f.closest("dialog")?.addEventListener("close",clear);
})();
