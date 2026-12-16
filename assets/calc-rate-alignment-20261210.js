/* Display only. The original numeric value, formulas and textContent stay unchanged. */
(() => {
  const rate=document.getElementById('resRate');
  if(!rate)return;
  function align(){
    const raw=rate.textContent;
    const match=/^(\d+(?:[,.]\d+)?)%$/.exec(raw);
    if(!match||rate.querySelector('.rate-number'))return;
    const n=document.createElement('span'),p=document.createElement('span');
    n.className='rate-number';p.className='rate-percent';
    n.textContent=match[1];p.textContent='%';
    rate.replaceChildren(n,p);
  }
  new MutationObserver(align).observe(rate,{childList:true,characterData:true,subtree:true});
  align();
})();
