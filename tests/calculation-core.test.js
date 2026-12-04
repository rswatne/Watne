const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const calculations = require("../js/calculation-core.js");

test("ISO fit uses separate hole and shaft selectors with equal tolerance counts", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="iso-hole-class"/);
  assert.match(html, /id="iso-shaft-class"/);

  const js = fs.readFileSync(path.join(__dirname, "..", "js", "cnc-tools-app.js"), "utf8");
  assert.match(js, /holeLetters[\s\S]*grades\.forEach/);
  assert.match(js, /shaftLetters[\s\S]*grades\.forEach/);
});

test("calculates RPM from cutting speed", () => {
  assert.ok(Math.abs(calculations.rpmFromCuttingSpeed(350, 84) - 1326.29) < 0.01);
});

test("calculates cutting speed from RPM", () => {
  assert.ok(Math.abs(calculations.cuttingSpeedFromRpm(2533, 27.7) - 220.427) < 0.001);
});

test("calculates feed per minute", () => {
  assert.equal(calculations.feedPerMinute(4024, 6, 0.05), 1207.2);
});

test("calculates loan payments with and without interest", () => {
  assert.ok(Math.abs(calculations.monthlyLoanPayment(250000, 5.5, 240) - 1719.71827) < 0.001);
  assert.equal(calculations.monthlyLoanPayment(1200, 0, 12), 100);
});

test("parses calendar dates without accepting impossible days", () => {
  assert.equal(calculations.parseDate("2024-02-29").toISOString(), "2024-02-29T00:00:00.000Z");
  assert.equal(calculations.parseDate("2023-02-29"), null);
  assert.equal(calculations.parseDate("2024-2-09"), null);
});

test("counts weekdays inclusively across a full week", () => {
  const start = calculations.parseDate("2024-01-01");
  const end = calculations.parseDate("2024-01-07");
  assert.equal(calculations.dayDifference(start, end), 6);
  assert.equal(calculations.countWeekdaysInclusive(start, end), 5);
});

test("calculates ISO week numbers across year boundaries", () => {
  assert.equal(calculations.isoWeek(calculations.parseDate("2021-01-01")), 53);
  assert.equal(calculations.isoWeek(calculations.parseDate("2021-01-04")), 1);
});

test("calculates EV charging cost", () => {
  assert.equal(calculations.evCost(60, 2.5), 150);
});

test("allows zero values where they are mathematically valid", () => {
  assert.equal(calculations.cuttingSpeedFromRpm(0, 27.7), 0);
  assert.equal(calculations.feedPerMinute(4024, 6, 0), 0);
  assert.equal(calculations.monthlyLoanPayment(0, 5.5, 12), 0);
  assert.equal(calculations.evCost(0, 2.5), 0);
});

test("rejects invalid or non-positive inputs", () => {
  assert.equal(calculations.rpmFromCuttingSpeed(350, 0), null);
  assert.equal(calculations.feedPerMinute(-1, 6, 0.05), null);
  assert.equal(calculations.monthlyLoanPayment(250000, -1, 240), null);
  assert.equal(calculations.monthlyLoanPayment(250000, 5.5, 0), null);
  assert.equal(calculations.monthlyLoanPayment(250000, 5.5, 12.5), null);
  assert.equal(calculations.evCost("text", 2.5), null);
  assert.equal(calculations.evCost("", 2.5), null);
  assert.equal(calculations.positiveNumber(Infinity), null);
});
