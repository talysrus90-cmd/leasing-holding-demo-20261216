/* Filters are a single view; keep exact state in that browser history entry. */
(()=>{
"use strict";
const country=document.getElementById("car-country"),brand=document.getElementById("car-brand"),query=document.getElementById("car-query"),count=document.getElementById("car-count"),empty=document.getElementById("car-empty");
if(!country||!brand||!query)return;
const cards=[...document.querySelectorAll("[data-car-card]")];
const options=[...brand.options].map(x=>[x.value,x.textContent]);
const normal=s=>String(s).normalize("NFKC").toLowerCase().replace(/ё/g,"е").replace(/[^а-яa-z0-9]+/g," ").trim();
const aliases=new Map([["тойота","toyota"],["бмв","bmw"],["джили","geely"],["чери","chery"],["хавал","haval"],["хавейл","haval"],["лада","lada"],["хендай","hyundai"],["хёндай","hyundai"],["форд","ford"],["монжаро","monjaro"],["джолион","jolion"],["камри","camry"],["королла","corolla"],["веста","vesta"],["гранта","granta"]]);
function valid(el,value){return [...el.options].some(o=>o.value===value)}
function brands(selected){
 const allowed=new Set(cards.filter(c=>country.value==="all"||c.dataset.country===country.value).map(c=>c.dataset.brand));
 brand.replaceChildren(...options.filter(([v])=>v==="all"||allowed.has(v)).map(([v,n])=>new Option(n,v)));
 brand.value=valid(brand,selected)?selected:"all";
}
function render(save=true){
 const terms=normal(query.value).split(" ").filter(Boolean).map(t=>aliases.get(t)||t);
 let n=0;
 for(const c of cards){
  const words=normal(c.dataset.search).split(" ");
  const visible=(country.value==="all"||c.dataset.country===country.value)&&(brand.value==="all"||c.dataset.brand===brand.value)&&terms.every(t=>words.some(w=>w.startsWith(t)));
  c.hidden=!visible;if(visible)n++;
 }
 count.textContent="Моделей: "+n;empty.hidden=n!==0;
 if(save){try{history.replaceState({...history.state,lhCarFilter:{country:country.value,brand:brand.value,query:query.value.slice(0,80)}},"")}catch{}}
}
function restore(){
 const x=history.state?.lhCarFilter||{};
 country.value=valid(country,x.country)?x.country:"all";
 brands(x.brand);query.value=typeof x.query==="string"?x.query.slice(0,80):"";render(false);
}
country.addEventListener("change",()=>{brands(brand.value);render()});
brand.addEventListener("change",()=>render());
query.addEventListener("input",()=>render());
query.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();query.blur()}});
document.getElementById("car-reset").addEventListener("click",()=>{country.value="all";brands("all");query.value="";render()});
addEventListener("pageshow",restore);restore();
})();
