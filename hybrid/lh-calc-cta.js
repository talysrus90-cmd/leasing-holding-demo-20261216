(()=>{"use strict";
const $=id=>document.getElementById(id);
const input=$("cTypeText"),type=$("cType"),typeDialog=$("lh-calc-type-dialog"),form=$("client-request-v655"),summary=$("lh-calc-request-summary"),comment=$("reqComment"),asset=$("v655-asset");
if(!input||!type||!typeDialog||!form||!summary||!comment||!asset)return;
for(const opt of type.options){const b=document.createElement("button");b.type="button";b.textContent=opt.textContent;const v=opt.value;b.addEventListener("click",()=>{const old=type.value;if(!input.value.trim()||input.value===old)input.value=v==="Иное"?"":v;type.value=v;type.dispatchEvent(new Event("change",{bubbles:true}));typeDialog.close();input.focus({preventScroll:true});});$("lh-calc-type-options").append(b);}
$("lh-calc-type").addEventListener("click",()=>typeDialog.showModal());
$("lh-calc-type-close").addEventListener("click",()=>typeDialog.close());
$("lh-calc-input-cue").addEventListener("click",()=>input.focus());
const dialog=form.closest("dialog");
$("lh-calc-apply").addEventListener("click",()=>{
  paintCalc();
  const x=calcSnapshot,model=input.value.trim();
  asset.value=model;
  window.LHRequestAmounts.set({price:x.price,advance:x.advRub,model});
  document.dispatchEvent(new Event("lh:calc-request"));
});
})();
