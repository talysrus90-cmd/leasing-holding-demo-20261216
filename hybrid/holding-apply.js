(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const modelQuery = location.hash.startsWith('#asset-selection?')
    ? new URLSearchParams(location.hash.slice('#asset-selection?'.length))
    : new URLSearchParams();
  const model = (modelQuery.get('model') || '').trim().replace(/ +/g, ' ');
  const budget = modelQuery.get('budget') || '';
  const validBudget = modelQuery.getAll('budget').length === 1 && /^\d{1,9}$/.test(budget) && +budget > 0 && +budget <= 150000000;
  const validModel = location.hash.length <= 1600 && [...modelQuery.keys()].every(k => k === 'model' || k === 'budget') && modelQuery.getAll('model').length === 1 && /^[\p{L}\p{N}][\p{L}\p{N} ._+\-/,():;№%×]{0,119}$/u.test(model);
  const continueLink = document.getElementById('lh-apply-continue');
  if (validModel) {
    const selection = new URLSearchParams({model});
    if (validBudget) selection.set('budget', budget);
    continueLink.hash = 'request?' + selection;
  }
  function readParameter(name) {
    const values = query.getAll(name);
    return values.length === 1 && /^\d{1,9}$/.test(values[0]) ? Number(values[0]) : null;
  }
  const price = readParameter('asset_price');
  const advance = readParameter('advance');
  const term = readParameter('term_months');
  const rateText=query.getAll('annual_appreciation');
  const rate=rateText.length===1 && /^\d{1,3}(?:\.5)?$/.test(rateText[0]) ? Number(rateText[0]) : null;
  const validFinance=price>=500000 && price<=150000000 && advance!==null && advance>=0 && advance<=price;
  const validRate=validFinance && term>=1 && term<=84 && rate!==null && rate>=1 && rate<=100;
  if (!validFinance && !validModel) return;
  const selection = new URLSearchParams(continueLink.hash.slice('#request?'.length));
  if(validFinance){
    selection.set('asset_price', String(price));
    selection.set('advance', String(advance));
    if (term >= 1 && term <= 84) selection.set('term_months', String(term));
    if(validRate)selection.set('annual_appreciation',String(rate));
  }
  continueLink.hash = 'request?' + selection;

  const rubles = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 0});
  const rows = [];
  if(validModel){
    rows.push(['Имущество',model]);
    if(validBudget)rows.push(['Желаемый бюджет до',rubles.format(Number(budget))+' ₽']);
  }
  if(validFinance){
    rows.push(['Стоимость имущества',rubles.format(price)+' ₽'],['Аванс',rubles.format(advance)+' ₽']);
    if(term>=1&&term<=84)rows.push(['Срок',term+' мес.']);
    if(validRate){
      const total=price*(1+rate/100*term/12);
      rows.push(['Удорожание в год',rate.toLocaleString('ru-RU')+'%'],['Платёж в месяц (ориентир)',rubles.format((total-advance)/term)+' ₽'],['Общая сумма выплат (ориентир)',rubles.format(total)+' ₽']);
    }
  }
  const summary = document.getElementById('lh-apply-summary');
  for (const [label, value] of rows) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    summary.append(dt, dd);
  }
  document.getElementById('lh-apply-parameters').hidden = false;
  const text = rows.map(([label, value]) => label + ': ' + value).join('\n');
  document.getElementById('lh-apply-copy').addEventListener('click', async () => {
    const status = document.getElementById('lh-apply-status');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Параметры скопированы.';
    } catch {
      const field = document.getElementById('lh-apply-text');
      field.hidden = false;
      field.value = text;
      field.focus();
      field.select();
      status.textContent = 'Текст выделен для копирования.';
    }
  });
})();
