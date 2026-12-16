/* Calculator history state: session-local, calculation inputs and asset description; no contact fields. */
(()=>{
"use strict";
const ids=["cPriceNum","cAdvInput","cTerm","cRate","cType"];
if(!ids.every(id=>document.getElementById(id)))return;
const key="lh.calculator.inputs.v1";
const mode=location.pathname==="/leasing-holding-demo-20261216/legacy-calculator.html"?"legacy":"annual";
function entry(){return window.navigation?.currentEntry?.key||null}
let ownEntry=entry();
function read(){try{return JSON.parse(sessionStorage.getItem(key)||"{}")}catch{return {}}}
function valid(x){return x&&x.mode===mode&&typeof x.type==="string"&&[...document.getElementById("cType").options].some(o=>o.value===x.type)&&Number.isSafeInteger(x.price)&&x.price>=500000&&x.price<=150000000&&Number.isSafeInteger(x.advance)&&x.advance>=0&&x.advance<x.price&&Number.isInteger(x.term)&&x.term>=1&&x.term<=84&&Number.isFinite(x.rate)&&x.rate>=1&&x.rate<=100}
function capture(){
 const n=id=>Number(document.getElementById(id).value.replace(/\s/g,""));
 const input=document.getElementById("cTypeText");
 // The field is an asset/model description, not a contact field.
 const model=typeof input?.value==="string"?input.value.slice(0,160):"";
 const x={mode,price:n(ids[0]),advance:n(ids[1]),term:n(ids[2]),rate:n(ids[3]),type:document.getElementById(ids[4]).value,model};
 const k=ownEntry;if(!k||!valid(x))return;
 try{const m=read();m[k]=x;sessionStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(m).slice(-100))))}catch{}
}
function restore(){
 const k=entry();ownEntry=k;const x=k?read()[k]:null;if(!valid(x))return;
 if(typeof syncPrice!=="function"||typeof syncAdvInput!=="function"||typeof setFinance!=="function")return;
 document.getElementById(ids[4]).value=x.type;
 if(typeof x.model==="string"&&x.model.length<=160&&document.getElementById("cTypeText"))document.getElementById("cTypeText").value=x.model;
 syncPrice(x.price,true);
 setFinance(document.getElementById(ids[1]),x.advance);syncAdvInput(true);
 document.getElementById(ids[2]).value=String(x.term);
 document.getElementById(ids[3]).value=String(x.rate);
 if(typeof paintCalc==="function")paintCalc();
 if(typeof refreshFinance==="function")refreshFinance();
}
// Capture on actual page exit; do not capture initial defaults before restoration.
addEventListener("pagehide",capture);
document.addEventListener("click",e=>{if(e.target.closest("a[href]"))capture()},true);
addEventListener("pageshow",()=>{
 ownEntry=entry();
 // Browser history restores some form fields after pageshow. Reconcile all
 // inputs after that step, rather than combining old price and new term.
 setTimeout(restore,0);
 requestAnimationFrame(()=>{restore();requestAnimationFrame(restore)});
});
window.navigation?.addEventListener("currententrychange",()=>{ownEntry=entry()});
})();
