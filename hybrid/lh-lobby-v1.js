"use strict";
// Closed, local search over rendered link titles. No network, customer data or execution.
function normalizeLobby(value){return String(value).normalize("NFKC").toLocaleLowerCase("ru-RU").replace(/ё/g,"е").trim();}
function lobbyMatch(text,query){const q=normalizeLobby(query).split(/\s+/).filter(Boolean);const t=normalizeLobby(text);return q.every(word=>t.includes(word));}
if(typeof module!=="undefined"&&module.exports){module.exports={lobbyMatch};}
if(typeof document!=="undefined"){
 const input=document.getElementById("lobby-search"),status=document.getElementById("lobby-result");
 if(input&&status){
  // Cache immutable normalized titles; change only affected DOM state.
  const groups=[...document.querySelectorAll(".lobby-group")].map(el=>({
   el,count:el.querySelector(".lobby-count"),items:[...el.querySelectorAll("[data-lobby-item]")].map(li=>({li,text:normalizeLobby(li.textContent),match:true}))
  }));
  let lastStatus="";
  const refresh=()=>{
   const words=normalizeLobby(input.value).split(/\s+/).filter(Boolean);
   let total=0;
   for(const g of groups){
    let n=0;
    for(const item of g.items){
     const match=words.every(word=>item.text.includes(word));
     if(item.match!==match){
      item.li.classList.toggle("lobby-search-miss",!match);
      item.match=match;
     }
     // The existing feature switch exclusively owns li.hidden.
     if(match&&!item.li.hidden)n++;
    }
    const count=String(n);
    if(g.count.textContent!==count)g.count.textContent=count;
    if(g.el.hidden!==(n===0))g.el.hidden=n===0;
    if(words.length&&n&&!g.el.open)g.el.open=true;
    total+=n;
   }
   const next=total?("Найдено страниц: "+total):"Ничего не найдено. Измените запрос.";
   if(lastStatus!==next){status.textContent=next;lastStatus=next;}
  };
  input.addEventListener("input",refresh);
  window.addEventListener("lh:feature-flags-changed",refresh);
  refresh();
 }
}
