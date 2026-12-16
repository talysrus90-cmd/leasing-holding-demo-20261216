/* Existing HybridFinance module, integer kopecks, entirely local. */
(() => {
  "use strict";
  const form=document.getElementById("lh-compare-form");
  const result=document.getElementById("lh-compare-result");
  const finance=window.HybridFinance;
  const keys=["advance","payments","fees","buyout"];
  if (!form || !finance) return;
  form.querySelector("button[type=submit]").disabled=false;
  form.addEventListener("input", event => {
    result.hidden=true;
    if(event.target instanceof HTMLInputElement)event.target.setCustomValidity("");
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    result.hidden=true;
    const offers=["a","b"].map(side=>keys.map(key=>{
      const field=document.getElementById(side+"-"+key);
      const value=finance.parseMoney(field.value);
      field.setCustomValidity(value===null?"Введите сумму в рублях, например 125000 или 125000,50.":"");
      return value;
    }));
    if (!form.reportValidity()) return;
    if (!offers.every(finance.validOffer)) {
      result.textContent="Укажите ненулевую общую сумму для каждого предложения.";
      result.hidden=false;return;
    }
    const answer=finance.compare(offers);
    const heading=answer.lower===null?"Суммы равны":("Меньше по номинальным расходам: предложение "+(answer.lower===0?"А":"Б"));
    result.replaceChildren();
    for (const text of [heading,"Предложение А: "+finance.rub(answer.totals[0]),
      "Предложение Б: "+finance.rub(answer.totals[1]),"Разница: "+finance.rub(answer.difference),
      "Это сравнение номинальных сумм, а не полной стоимости финансирования или рекомендация заключить договор."]) {
      const p=document.createElement("p");p.textContent=text;result.append(p);
    }
    result.hidden=false;
  });
})();
