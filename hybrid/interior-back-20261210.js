(()=>{"use strict";
if(window.__lhBackInstalled)return;window.__lhBackInstalled=true;
const selector='[data-lh-global-back],[data-lh-step-back],.lh-category-back';
function safe(v){try{let u=new URL(v,location.href);return u.origin===location.origin&&!/^\/(?:api|art|hybrid|static|admin)(?:\/|$)/.test(u.pathname)?u:null}catch{return null}}
const n=window.navigation;
const entryKey=()=>n?.currentEntry?.key||history.state?.lhScrollKey;
if(!entryKey())try{history.replaceState({...history.state,lhScrollKey:crypto.randomUUID()},'')}catch{}
const prefix='lh.back.scroll.v2:',pending='lh.back.pending.v2';
function save(){try{const key=entryKey();if(!key)return;let a=JSON.parse(sessionStorage.getItem(prefix+'keys')||'[]').filter(k=>k!==key);a.push(key);while(a.length>100)sessionStorage.removeItem(prefix+a.shift());sessionStorage.setItem(prefix+'keys',JSON.stringify(a));sessionStorage.setItem(prefix+key,JSON.stringify([scrollX,scrollY]));}catch{}}
let restoring=false;
function restore(e){if(window.__lhFormRestoring)return;try{const key=entryKey();if(!key)return;const back=e?.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'||sessionStorage.getItem(pending)===key;if(!back)return;sessionStorage.removeItem(pending);const p=JSON.parse(sessionStorage.getItem(prefix+key)||'null');if(!p||!p.every(Number.isFinite))return;restoring=true;let canceled=false;
const cancel=()=>{canceled=true;restoring=false};
for(const t of ['touchstart','wheel','pointerdown','keydown'])addEventListener(t,cancel,{once:true,passive:true});
const apply=()=>{if(!canceled)window.scrollTo({left:p[0],top:p[1],behavior:'instant'})};
apply();requestAnimationFrame(apply);setTimeout(apply,100);setTimeout(()=>{apply();restoring=false;for(const t of ['touchstart','wheel','pointerdown','keydown'])removeEventListener(t,cancel)},650);
}catch{restoring=false}}
let busy=false;
document.addEventListener('click',e=>{
 const a=e.target.closest?.(selector);
 if(!a){if(e.target.closest?.('a[href]')&&!restoring)save();return}
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(busy)return;
 const dialogs=[...document.querySelectorAll('dialog[open]')];const d=dialogs.at(-1);
 if(d){if(typeof d.lhCloseScreen==='function')d.lhCloseScreen();else d.close();return;}
 save();
 const i=n?.currentEntry?.index;
 let fallback=safe(a.href||a.dataset.href||'')||new URL('/leasing-holding-demo-20261216/index.html',location.origin);
 if(fallback.href===location.href)fallback=new URL('/leasing-holding-demo-20261216/index.html',location.origin);
 busy=true;
 const fail=()=>{busy=false;location.replace(fallback.href)};
 try{
  if(Number.isInteger(i)&&i>0){
   const prev=n.entries().find(x=>x.index===i-1);
   if(prev&&safe(prev.url)){try{sessionStorage.setItem(pending,prev.key)}catch{}n.traverseTo(prev.key).finished.catch(fail);return;}
  }else if(!n&&history.length>1&&safe(document.referrer)){history.back();return;}
 }catch{}
 fail();
},true);
addEventListener('pagehide',()=>{if(!restoring)save()});
addEventListener('pageshow',e=>{busy=false;restore(e)});
addEventListener('popstate',()=>{busy=false;restore()});
})();