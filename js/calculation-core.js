(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.WatneCalculations = api;
})(typeof self !== "undefined" ? self : globalThis, function () {
  const dayMs = 24 * 60 * 60 * 1000;

  function positiveNumber(value) {
    const number = finiteNonNegativeNumber(value);
    return Number.isFinite(number) && number > 0 ? number : null;
  }

  function finiteNonNegativeNumber(value) {
    if (typeof value === "string" && value.trim() === "") return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : null;
  }

  function rpmFromCuttingSpeed(cuttingSpeed, diameter) {
    const vc = finiteNonNegativeNumber(cuttingSpeed);
    const d = positiveNumber(diameter);
    return vc !== null && d !== null ? (vc * 1000) / (Math.PI * d) : null;
  }

  function cuttingSpeedFromRpm(rpm, diameter) {
    const n = finiteNonNegativeNumber(rpm);
    const d = positiveNumber(diameter);
    return n !== null && d !== null ? (Math.PI * d * n) / 1000 : null;
  }

  function feedPerMinute(rpm, teeth, feedPerTooth) {
    const n = finiteNonNegativeNumber(rpm);
    const z = positiveNumber(teeth);
    const fz = finiteNonNegativeNumber(feedPerTooth);
    return n !== null && z !== null && fz !== null ? n * z * fz : null;
  }

  function monthlyLoanPayment(principal, annualRatePercent, months) {
    const amount = finiteNonNegativeNumber(principal);
    const rate = finiteNonNegativeNumber(annualRatePercent);
    const term = finiteNonNegativeNumber(months);
    if (amount === null || rate === null || !Number.isInteger(term) || term < 1) return null;

    const monthlyRate = rate / 1200;
    const payment = monthlyRate === 0
      ? amount / term
      : amount * monthlyRate / (1 - Math.pow(1 + monthlyRate, -term));
    return Number.isFinite(payment) ? payment : null;
  }

  function parseDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) return null;
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    if (date.getUTCFullYear() !== Number(match[1]) ||
        date.getUTCMonth() !== Number(match[2]) - 1 ||
        date.getUTCDate() !== Number(match[3])) return null;
    return date;
  }

  function dayDifference(start, end) {
    return Math.round((end.getTime() - start.getTime()) / dayMs);
  }

  function countWeekdaysInclusive(start, end) {
    const totalDays = dayDifference(start, end) + 1;
    const completeWeeks = Math.floor(totalDays / 7);
    let weekdays = completeWeeks * 5;
    const remainingDays = totalDays % 7;
    for (let offset = 0; offset < remainingDays; offset += 1) {
      const day = (start.getUTCDay() + offset) % 7;
      if (day !== 0 && day !== 6) weekdays += 1;
    }
    return weekdays;
  }

  function isoWeek(date) {
    const thursday = new Date(date.getTime());
    const day = thursday.getUTCDay() || 7;
    thursday.setUTCDate(thursday.getUTCDate() + 4 - day);
    const firstDay = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
    return Math.ceil(((thursday - firstDay) / dayMs + 1) / 7);
  }

  function evCost(kWh, pricePerKWh) {
    const energy = finiteNonNegativeNumber(kWh);
    const price = finiteNonNegativeNumber(pricePerKWh);
    return energy !== null && price !== null ? energy * price : null;
  }

  return {
    finiteNonNegativeNumber,
    positiveNumber,
    rpmFromCuttingSpeed,
    cuttingSpeedFromRpm,
    feedPerMinute,
    monthlyLoanPayment,
    parseDate,
    dayDifference,
    countWeekdaysInclusive,
    isoWeek,
    evCost
  };
});
