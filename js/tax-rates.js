// Felles skattesatser for skattekalkulatoren og lønnskalkulatoren (skatteklasse 1, hele landet utenom tiltakssonen).
// Nytt år: legg til en ny oppføring under, og kontroller tallene mot kildene.
// Kilder 2027: Stortingets skattevedtak (lovdata.no, FOR-2026-12-14-2922) og skatteetaten.no/satser.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.WatneTaxRates = api;
})(typeof self !== "undefined" ? self : globalThis, function () {
  const SATSER = {
    2026: {
      aar: 2026,
      alminnelig: 22,
      personfradrag: 114540,
      minstePct: 46,
      minsteMaks: 95700,
      trygdePct: 7.6,
      trygdeGrense: 99650,
      fagforeningMaks: 8700,
      oppjustering: 1,
      trinn: [
        { fra: 226100, pct: 1.7 },
        { fra: 318300, pct: 4.0 },
        { fra: 725050, pct: 13.7 },
        { fra: 980100, pct: 16.8 },
        { fra: 1467200, pct: 17.8 }
      ]
    },
    2027: {
      aar: 2027,
      alminnelig: 22,
      personfradrag: 121155,
      minstePct: 46,
      minsteMaks: 99550,
      trygdePct: 7.5,
      trygdeGrense: 99650,
      // Regjeringen foreslo 8 950 kr. Skatteloven § 6-20 oppga fortsatt 8 700 kr da satsene ble lagt inn 26.12.2026.
      fagforeningMaks: 8700,
      merknad: "Maksfradraget for fagforeningskontingent er ikke bekreftet for 2027. Kalkulatoren bruker 8 700 kr, mens 8 950 kr var foreslått.",
      oppjustering: 1,
      trinn: [
        { fra: 235150, pct: 1.7 },
        { fra: 331050, pct: 4.0 },
        { fra: 754050, pct: 13.7 },
        { fra: 1019300, pct: 16.9 },
        { fra: 1525900, pct: 17.9 }
      ]
    }
  };
  const years = Object.keys(SATSER).map(Number).sort((a, b) => a - b);

  // Gir satsene for året, eller nærmeste år vi har satser for. Sammenlign .aar med året du ba om.
  function forYear(year) {
    const wanted = Number(year);
    const nearest = Number.isFinite(wanted)
      ? years.reduce((best, y) => (Math.abs(y - wanted) < Math.abs(best - wanted) ? y : best))
      : years[years.length - 1];
    return SATSER[nearest];
  }

  // Lønn skattlegges i året den utbetales. Lønn for desember (måned 11) utbetales i januar året etter.
  function payoutYear(year, monthIndex) {
    return monthIndex === 11 ? year + 1 : year;
  }

  // Årsskatt på lønn uten andre fradrag enn minstefradrag, personfradrag og eventuelt tabellfradrag.
  function annualTax(gross, rates, extraDeduction = 0) {
    const income = Math.max(0, gross);
    const standardDeduction = Math.min(income * rates.minstePct / 100, rates.minsteMaks);
    const taxable = Math.max(0, income - standardDeduction - rates.personfradrag - extraDeduction);
    const social = income > rates.trygdeGrense
      ? Math.min(income * rates.trygdePct / 100, (income - rates.trygdeGrense) * 0.25)
      : 0;
    const bracket = rates.trinn.reduce((sum, step, i) => {
      const upper = i + 1 < rates.trinn.length ? rates.trinn[i + 1].fra : Infinity;
      return sum + Math.max(0, Math.min(income, upper) - step.fra) * step.pct / 100;
    }, 0);
    return taxable * rates.alminnelig / 100 + social + bracket;
  }

  return { years, forYear, payoutYear, annualTax };
});
