(function () {
  "use strict";
  const growth = typeof module === "object" ? require("../lk-growth-v2.js") : window.LKGrowth;
  const defaults = Object.freeze({ price: 4500000, advance: 900000, term: 36, type: 0 });
  const example = Object.freeze([
    Object.freeze([90000000, 432000000, 10000000, 15000000]),
    Object.freeze([67500000, 424800000, 35000000, 24000000])
  ]);
  const workedExample = Object.freeze([
    Object.freeze([60000000, 324000000, 3000000, 0]),
    Object.freeze([60000000, 316800000, 12000000, 0])
  ]);
  const maxAmount = 100000000000;
  const formatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
  const rub = cents => formatter.format(cents / 100) + " ₽";
  const decimal = cents => (cents / 100).toFixed(2).replace(".", ",");

  function parseMoney(raw) {
    const match = /^(\d{1,10}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,3})(?:[,.](\d{1,2}))?$/.exec(raw.trim());
    if (!match) return null;
    const cents = Number(match[1].replace(/\s/g, "")) * 100 + Number((match[2] || "").padEnd(2, "0"));
    return cents <= maxAmount ? cents : null;
  }

  function scenarios(input) {
    return growth.RATES.map(rate => {
      const monthly = Math.round(growth.estimate(input, rate).monthly * 100);
      const total = input.advance * 100 + monthly * input.term;
      return { rate, monthly, total, excess: total - input.price * 100 };
    });
  }

  function validOffer(offer) {
    return Array.isArray(offer) && offer.length === 4 &&
      Array.from(offer).every(amount => Number.isSafeInteger(amount) && amount >= 0 && amount <= maxAmount) &&
      offer.some(Boolean);
  }

  function compare(offers) {
    if (!Array.isArray(offers) || offers.length !== 2 || !Array.from(offers).every(validOffer)) {
      throw new RangeError("Invalid offers");
    }
    const totals = offers.map(offer => offer.reduce((total, cost) => total + cost, 0));
    const difference = Math.abs(totals[0] - totals[1]);
    return { totals, difference, lower: difference === 0 ? null : Number(totals[1] < totals[0]) };
  }

  function calculationHash(input) {
    if (!growth.valid(input)) throw new RangeError("Invalid calculation");
    return "#calc=v1," + [input.price, input.advance, input.term, input.type].join(",");
  }

  function comparisonHash(offers) {
    compare(offers);
    return "#compare=v1," + offers.flat().join(",");
  }

  function decodeComparison(hash) {
    if (!/^#compare=v1(?:,\d{1,12}){8}$/.test(hash)) return null;
    const fields = hash.split(",").slice(1).map(Number);
    const offers = [fields.slice(0, 4), fields.slice(4)];
    return offers.every(validOffer) ? offers : null;
  }

  const api = { defaults, example, workedExample, maxAmount, parseMoney, scenarios, validOffer, compare, calculationHash,
    comparisonHash, decodeComparison, rub, decimal };
  if (typeof module === "object") module.exports = api;
  else window.HybridFinance = api;
})();
