(()=>{"use strict";
const root=document.body,header=document.querySelector("body>header"),menu=document.getElementById("burgerBtn"),calc=document.getElementById("calc-section");
if(!header)return;
const mobile=matchMedia("(max-width:767px)");
let last=Math.max(0,scrollY),touch=null,focused=false,frame=0;
function show(down){
 if(down&&!focused&&(header.contains(document.activeElement)||menu?.getAttribute("aria-expanded")==="true"))return;
 root.classList.toggle("lm63-down",down);header.inert=down||focused;
}
function focus(){
 const rect=calc?.getBoundingClientRect(),h=innerHeight;
 const next=!!(mobile.matches&&rect&&rect.height>0&&rect.top<h-1&&rect.bottom>1);
 if(next===focused)return false;
 focused=next;root.classList.toggle("lm63-calc-focus",focused);
 if(focused&&header.contains(document.activeElement))document.activeElement.blur();
 show(false);return true;
}
function update(){frame=0;const y=Math.max(0,scrollY),changed=focus();
 if(!focused&&!changed){if(y<40||y<last-1)show(false);else if(y>110&&y>last+1)show(true);}last=y;
}
function schedule(){if(!frame)frame=requestAnimationFrame(update);}
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});
mobile.addEventListener("change",schedule);
addEventListener("touchstart",e=>{touch=e.touches[0]?.clientY??null},{passive:true});
addEventListener("touchmove",e=>{const y=e.touches[0]?.clientY;if(!focused&&touch!==null&&y>touch+2)show(false);touch=y??null;schedule()},{passive:true});
addEventListener("touchend",()=>{touch=null},{passive:true});addEventListener("touchcancel",()=>{touch=null},{passive:true});
addEventListener("pageshow",()=>{last=Math.max(0,scrollY);focus();show(false);schedule()});
if(window.ResizeObserver&&calc)new ResizeObserver(schedule).observe(calc);
const term=document.getElementById("resTerm"),label=document.querySelector("#calcFullResult .tax-heading");
if(term&&label){const updateTax=()=>{const v="\u041d\u0430\u043b\u043e\u0433\u043e\u0432\u044b\u0439 \u044d\u0444\u0444\u0435\u043a\u0442 \u041e\u0421\u041d\u041e \u0437\u0430 "+term.textContent;if(label.textContent!==v)label.textContent=v;};new MutationObserver(updateTax).observe(term,{childList:true,characterData:true,subtree:true});updateTax();}
focus();schedule();
})();