(()=>{
"use strict";
const link=document.getElementById("calcProtectedRequest");
if(!link)return;
function target(){
 const price=calcPrice(),advance=clampAdvance(price,financeNumber(document.getElementById("cAdvInput"))),term=Number(document.getElementById("cTerm").value);
 if(![price,advance,term].every(Number.isSafeInteger)||term<1||term>84)return "/leasing-holding-demo-20261216/apply/";
 const query=new URLSearchParams({asset_price:String(price),advance:String(advance),term_months:String(term)});
 const rate=Number(document.getElementById("cRate").value);
 if(location.pathname!=="/leasing-holding-demo-20261216/legacy-calculator.html"&&rate>=1&&rate<=100&&Number.isInteger(rate*2))query.set("annual_appreciation",String(rate));
 const model=document.getElementById("cTypeText")?.value.trim().replace(/ +/g," ")||"";
 const fragment=/^[\p{L}\p{N}][\p{L}\p{N} ._+\-/,():;№%×]{0,119}$/u.test(model)?"#asset-selection?"+new URLSearchParams({model}):"";
 return "/leasing-holding-demo-20261216/apply/?"+query+fragment;
}
function refresh(){link.href=target();}
document.getElementById("calcControls")?.addEventListener("input",refresh);
document.getElementById("calcControls")?.addEventListener("change",refresh);
link.addEventListener("pointerdown",refresh);
link.addEventListener("click",refresh);
refresh();
})();
