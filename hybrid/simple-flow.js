
(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  function selection(model,budget){
    const m=String(model).trim().replace(/ +/g,' '), b=String(budget).replace(/[ \u00a0\u202f]/g,'');
    if(!/^[\p{L}\p{N}][\p{L}\p{N} ._+\-/]{0,79}$/u.test(m))return null;
    if(b && (!/^\d{1,9}$/.test(b)||Number(b)<1||Number(b)>150000000))return null;
    return {model:m,budget:b?String(Number(b)):''};
  }
  function pickHash(x){return '#request?'+new URLSearchParams(x).toString();}
  function openTarget(){
    const h=location.hash;
    if(h==='#offer-compare'||h==='#send-offer'||h.startsWith('#compare=')){if(el('compare-tools'))el('compare-tools').open=true;}
    if(h==='#request'||h.startsWith('#request?')){
      const d=el('request');if(!d)return;d.open=true;
      if(h.startsWith('#request?')){
        const p=new URLSearchParams(h.slice(9)), x=selection(p.get('model')||'',p.get('budget')||'');
        if(x){el('brief-model').value=x.model;el('brief-budget').value=x.budget;el('brief-selection').textContent='Выбран автомобиль; бюджет — пожелание, не цена предложения.';}
        d.scrollIntoView({block:'start'});
      }
    }
  }
  if(typeof document!=='undefined'&&el('pick-search')){
    const m=el('pick-model'),b=el('pick-budget'),a=el('pick-request'),status=el('pick-status');
    const clear=()=>{a.hidden=true;status.textContent='';};
    m.addEventListener('input',clear);b.addEventListener('input',clear);
    el('pick-search').addEventListener('click',()=>{
      const x=selection(m.value,b.value);a.hidden=true;
      if(!x){status.textContent='Укажите марку и модель (до 80 символов) и корректный бюджет до 150 млн ₽.';return;}
      status.textContent='Проверенных предложений пока нет: прайсы не подключены. Можно подготовить заявку на выбранную модель.';
      a.href='./variant-5.html?service=cars'+pickHash(x);a.hidden=false;
    });
    el('car-pick-controls').hidden=false;
  }
  if(typeof document!=='undefined'&&el('request')){
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]');if(!a)return;
      if(a.getAttribute('href')==='#request'&&!e.defaultPrevented)el('request').open=true;
      if(['#offer-compare','#send-offer'].includes(a.getAttribute('href')))el('compare-tools').open=true;
    });
    window.addEventListener('hashchange',openTarget);openTarget();
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={selection,pickHash};
})();
