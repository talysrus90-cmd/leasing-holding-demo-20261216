(()=>{"use strict";
const digits=v=>String(v||"").replace(/\D/g,"");
const national=v=>{let d=digits(v);if(d.length===11&&/^[78]/.test(d))d=d.slice(1);return d;};
const phone=v=>{const d=national(v);return d?"+7"+d:"";};
const validPhone=v=>/^\+7\d{10}$/.test(v);
function validInn(v){
 if(!/^(?:\d{10}|\d{12})$/.test(v)||/^0+$/.test(v))return false;
 const a=Array.from(v,Number),check=w=>w.reduce((s,n,i)=>s+n*a[i],0)%11%10;
 return a.length===10?check([2,4,10,3,5,9,4,6,8])===a[9]:check([7,2,4,10,3,5,9,4,6,8])===a[10]&&check([3,7,2,4,10,3,5,9,4,6,8])===a[11];
}
for(const el of document.querySelectorAll(".v658-phone input")){
 const normalize=()=>{const v=national(el.value);if(el.value!==v)el.value=v.slice(0,10);};
 el.addEventListener("input",normalize);
 el.addEventListener("paste",e=>{const v=e.clipboardData?.getData("text");if(v){e.preventDefault();el.value=national(v).slice(0,10);el.dispatchEvent(new Event("input",{bubbles:true}));}});
}
for(const el of document.querySelectorAll("#v658-inn,[data-v654=inn]")){
 el.addEventListener("input",()=>{el.value=digits(el.value).slice(0,12);el.setCustomValidity("");});
}
// A single same-document history checkpoint after a valid partner submission.
// No form values in URL, history state or persistent storage.
let checkpoint=false;
addEventListener("popstate",()=>{checkpoint=false;});
function preservePartner(){
 if(checkpoint)return;
 try{history.pushState({...history.state,v658PartnerReturn:true},"",location.href);checkpoint=true;}catch(_){}
}
window.LKForm658={phone,validPhone,validInn,preservePartner};
})();