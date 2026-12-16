(()=>{"use strict";
const entries=Array.from(document.querySelectorAll("details.partner-v627-card,details#lc-request-panel"));
if(!entries.length)return;
let active=null,closing=false,restoreJob=null;
const record=new Map();
function reveal(i,push,trigger){
 const detail=entries[i],d=detail?.querySelector("dialog.v659-fullform");
 if(!d||active?.i===i)return;
 restoreJob?.();
 if(active)hide(false);
 const pos={x:scrollX,y:scrollY,trigger:trigger||detail.querySelector("summary")};
 if(push){
  pos.restoration=history.scrollRestoration;
  try{history.scrollRestoration="manual";}catch(_){}
  record.set(i,pos);
  try{history.pushState({...history.state,v659Form:i},"",location.href);}catch(_){}
 }
 const saved=record.get(i)||pos;
 active={i,detail,d,...saved};
 detail.open=true;
 document.documentElement.classList.add("v659-open");
 d.showModal();d.scrollTop=0;
 d.querySelector(".v659-back").focus({preventScroll:true});
}
function hide(restore=true){
 if(!active)return;
 const a=active;active=null;
 a.d.close();a.detail.open=false;
 document.documentElement.classList.remove("v659-open");
 if(restore){
  restoreJob?.();
  let canceled=false;
  window.__lhFormRestoring=true;
  const apply=()=>{if(!canceled&&!active)scrollTo({left:a.x,top:a.y,behavior:"instant"});};
  const done=()=>{if(canceled)return;canceled=true;window.__lhFormRestoring=false;try{history.scrollRestoration=a.restoration||"auto";}catch(_){};for(const t of ["touchstart","wheel","pointerdown","keydown"])removeEventListener(t,done);restoreJob=null;};
  restoreJob=done;
  a.trigger?.focus({preventScroll:true});
  apply();requestAnimationFrame(apply);setTimeout(apply,80);setTimeout(apply,300);setTimeout(()=>{apply();done();},700);
  for(const t of ["touchstart","wheel","pointerdown","keydown"])addEventListener(t,done,{once:true,passive:true});
 }
}
function back(){
 if(!active||closing)return;
 if(history.state?.v659Form===active.i){
  closing=true;history.back();
 }else hide();
}
entries.forEach((detail,i)=>{
 const d=detail.querySelector("dialog.v659-fullform"),summary=detail.querySelector("summary");
 if(detail.dataset.partner)d.querySelector("h2").textContent=detail.dataset.partner;
 summary.addEventListener("click",e=>{e.preventDefault();reveal(i,true,summary);});
 d.querySelector(".v659-back").addEventListener("click",back);
 d.addEventListener("cancel",e=>{e.preventDefault();back();});
 detail.addEventListener("toggle",()=>{
  if(detail.open&&!active&&!closing){if(detail.id==="lc-request-panel"&&location.hash.startsWith("#request"))revealLinked();else reveal(i,true,summary);}
 });
});
const client=entries.findIndex(x=>x.id==="lc-request-panel");
document.addEventListener("lh:calc-request",()=>reveal(client,true,document.getElementById("lh-calc-apply")));
// A link to a request hash is already a navigation step. Do not push it twice.
function hasInternalPrevious(){
 try{
  const n=window.navigation,i=n?.currentEntry?.index;
  if(Number.isInteger(i)&&i>0){
   const e=n.entries().find(x=>x.index===i-1);
   const known=JSON.parse(sessionStorage.getItem("lh.navigation.known.v1")||"{}");
   const value=e?.url||known[e?.key];
   if(value){const u=new URL(value,location.origin);return u.origin===location.origin&&!u.pathname.startsWith("/leasing-holding-demo-20261216/art/");}
  }
  if(!n&&document.referrer)return new URL(document.referrer).origin===location.origin&&history.length>1;
 }catch{}
 return false;
}
function revealLinked(){
 if(active||closing||client<0)return;
 if(history.state?.v659Form===client){reveal(client,false);return;}
 const state={...history.state,v659Form:client};
 try{
  if(hasInternalPrevious()){
   history.replaceState(state,"",location.href);
  }else{
   // Direct entry: establish a safe in-site parent before opening the form.
   const requestUrl=location.href,parent=new URL(requestUrl);
   parent.hash="";
   const clean={...history.state};delete clean.v659Form;
   history.replaceState(clean,"",parent.href);
   history.pushState(state,"",requestUrl);
  }
  reveal(client,false);
 }catch{reveal(client,true);}
}

document.addEventListener("click",e=>{
 const a=e.target.closest('a[href="#request"]');
 if(!a||a.closest("#mobileMenu")||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();e.stopPropagation();reveal(client,true,a);
},true);
addEventListener("popstate",()=>{
 closing=false;
 const i=history.state?.v659Form;
 if(Number.isInteger(i)&&entries[i]){if(active?.i!==i)reveal(i,false);}
 else hide();
});
addEventListener("hashchange",()=>{
 if(location.hash.startsWith("#request")&&!active)revealLinked();
});
if(Number.isInteger(history.state?.v659Form)&&entries[history.state.v659Form])reveal(history.state.v659Form,false);
else if(location.hash.startsWith("#request"))revealLinked();
else if(entries[client]?.open)reveal(client,true);
})();