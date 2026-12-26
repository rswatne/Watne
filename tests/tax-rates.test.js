const test = require("node:test");
const assert = require("node:assert/strict");
const rates = require("../js/tax-rates.js");

test("2027 rates match Stortinget's tax decision", () => {
  const r = rates.forYear(2027);
  assert.equal(r.personfradrag, 121155);
  assert.equal(r.minsteMaks, 99550);
  assert.equal(r.trygdePct, 7.5);
  assert.deepEqual(r.trinn.map(t => [t.fra, t.pct]), [
    [235150, 1.7], [331050, 4], [754050, 13.7], [1019300, 16.9], [1525900, 17.9]
  ]);
});

test("unknown years fall back to the nearest year and reveal which one", () => {
  assert.equal(rates.forYear(2020).aar, 2026);
  assert.equal(rates.forYear(2035).aar, 2027);
});

test("December pay is taxed in the following year", () => {
  assert.equal(rates.payoutYear(2026, 10), 2026);
  assert.equal(rates.payoutYear(2026, 11), 2027);
});

test("annual tax on 600 000 kr adds up for both years", () => {
  // 2026: (600000-95700-114540)*22 % + 600000*7,6 % + 92200*1,7 % + 281700*4 %
  assert.ok(Math.abs(rates.annualTax(600000, rates.forYear(2026)) - 144182.6) < 0.01);
  // 2027: (600000-99550-121155)*22 % + 600000*7,5 % + 95900*1,7 % + 268950*4 %
  assert.ok(Math.abs(rates.annualTax(600000, rates.forYear(2027)) - 140833.2) < 0.01);
});

test("no tax below the social security limit", () => {
  assert.equal(rates.annualTax(99650, rates.forYear(2027)), 0);
});

test("2026 result is unchanged from the previous salary calculator formula", () => {
  const old = (a, f) => {
    const t = a > 99650 ? Math.min(a * 0.076, (a - 99650) * 0.25) : 0;
    let b = 0;
    if (a > 226100) b += (Math.min(a, 318300) - 226100) * 0.017;
    if (a > 318300) b += (Math.min(a, 725050) - 318300) * 0.04;
    if (a > 725050) b += (Math.min(a, 980100) - 725050) * 0.137;
    if (a > 980100) b += (Math.min(a, 1467200) - 980100) * 0.168;
    if (a > 1467200) b += (a - 1467200) * 0.178;
    return t + b + Math.max(0, a - Math.min(a * 0.46, 95700) - 114540 - f) * 0.22;
  };
  for (const a of [0, 120000, 300000, 650000, 900000, 1200000, 2000000]) {
    for (const f of [-40000, 0, 40000]) {
      assert.ok(Math.abs(rates.annualTax(a, rates.forYear(2026), f) - old(a, f)) < 0.01);
    }
  }
});
