"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");

function createCoreContext() {
  const context = vm.createContext({
    Intl: Intl,
    Number: Number,
    Object: Object,
    RangeError: RangeError
  });
  vm.runInContext(source, context);
  return context;
}

test("validates the inclusive amount range and up to two raw fractional digits", function () {
  const context = createCoreContext();
  const cases = [
    ["0.01", true],
    ["1", true],
    ["1.2", true],
    ["1.23", true],
    ["1,23", true],
    ["999999999.99", true],
    ["", false],
    ["0", false],
    ["0.00", false],
    ["-1", false],
    ["1000000000", false],
    ["1.230", false],
    ["1.234", false],
    ["1,234", false],
    ["1.2,3", false],
    ["NaN", false],
    ["Infinity", false],
    ["-Infinity", false],
    ["1e3", false],
    ["1,25", true],
    [" 1.25", false],
    [".5", false],
    ["1.", false]
  ];

  for (const [rawAmount, expectedValid] of cases) {
    const result = vm.runInContext(
      "validateAmount(" + JSON.stringify(rawAmount) + ")",
      context
    );
    assert.equal(result.valid, expectedValid, "raw amount: " + JSON.stringify(rawAmount));
  }
});

test("keeps each successful result's submitted context until another valid submit", function () {
  class Element {
    constructor(value) {
      this.value = value || "";
      this.hidden = false;
      this.textContent = "";
      this.attributes = {};
      this.listeners = {};
    }

    addEventListener(type, callback) {
      this.listeners[type] = callback;
    }

    setAttribute(name, value) {
      this.attributes[name] = value;
    }

    focus() {
      this.focused = true;
    }
  }

  const elements = {
    "#conversion-form": new Element(),
    "#amount": new Element("100"),
    "#source-currency": new Element("USD"),
    "#target-currency": new Element("EUR"),
    "#swap-currencies": new Element(),
    "#reset-converter": new Element(),
    "#amount-error": new Element(),
    "#conversion-result": new Element(),
    "#submitted-context": new Element(),
    "#result-value": new Element()
  };
  const document = {
    querySelector: function (selector) {
      return elements[selector];
    }
  };
  const context = vm.createContext({ document: document, Intl: Intl, navigator: { language: "en-US" } });
  vm.runInContext(source, context);

  let submitCount = 0;
  function submit() {
    submitCount += 1;
    let defaultPrevented = false;
    elements["#conversion-form"].listeners.submit({
      preventDefault: function () { defaultPrevented = true; }
    });
    assert.equal(defaultPrevented, true);
  }

  submit();
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 100 USD \u2192 EUR");
  assert.equal(elements["#result-value"].textContent, "Result: \u20ac92.00");
  assert.equal(elements["#conversion-result"].hidden, false);

  elements["#amount"].value = "25";
  elements["#amount"].listeners.input();
  elements["#swap-currencies"].listeners.click();
  assert.equal(elements["#source-currency"].value, "EUR");
  assert.equal(elements["#target-currency"].value, "USD");
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 100 USD \u2192 EUR");
  assert.equal(elements["#result-value"].textContent, "Result: \u20ac92.00");

  elements["#amount"].value = "1.230";
  submit();
  assert.equal(elements["#amount-error"].hidden, false);
  assert.equal(elements["#amount"].attributes["aria-invalid"], "true");
  assert.equal(elements["#amount"].focused, true);
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 100 USD \u2192 EUR");

  elements["#amount"].value = "50";
  submit();
  assert.equal(elements["#amount-error"].hidden, true);
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 50 EUR \u2192 USD");
  assert.equal(elements["#result-value"].textContent, "Result: $54.35");

  elements["#amount"].value = "1.230";
  submit();
  assert.equal(elements["#amount-error"].hidden, false);
  assert.equal(elements["#amount"].attributes["aria-invalid"], "true");
  const submitsBeforeReset = submitCount;

  elements["#reset-converter"].listeners.click();
  assert.equal(elements["#amount"].value, "");
  assert.equal(elements["#source-currency"].value, "USD");
  assert.equal(elements["#target-currency"].value, "EUR");
  assert.equal(elements["#amount-error"].textContent, "");
  assert.equal(elements["#amount-error"].hidden, true);
  assert.equal(elements["#amount"].attributes["aria-invalid"], "false");
  assert.equal(elements["#submitted-context"].textContent, "");
  assert.equal(elements["#result-value"].textContent, "");
  assert.equal(elements["#conversion-result"].hidden, true);
  assert.equal(submitCount, submitsBeforeReset);

  elements["#amount"].value = "12";
  submit();
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 12 USD \u2192 EUR");
  assert.equal(elements["#result-value"].textContent, "Result: \u20ac11.04");
  assert.equal(elements["#conversion-result"].hidden, false);
});

test("stores the approved USD-base rates and calculates all 25 currency pairs", function () {
  const context = createCoreContext();
  const currencies = ["USD", "EUR", "GBP", "INR", "JPY"];
  const expectedRates = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.10, JPY: 149.50 };
  const actualRates = vm.runInContext("RATES_PER_USD", context);

  assert.deepEqual({ ...actualRates }, expectedRates);
  for (const sourceCurrency of currencies) {
    for (const targetCurrency of currencies) {
      const converted = vm.runInContext(
        "convertAmount(100, " + JSON.stringify(sourceCurrency) + ", " +
          JSON.stringify(targetCurrency) + ")",
        context
      );
      const expected = sourceCurrency === targetCurrency
        ? 100
        : (100 / expectedRates[sourceCurrency]) * expectedRates[targetCurrency];
      assert.equal(converted, expected, sourceCurrency + " to " + targetCurrency);
    }
  }
});

test("rejects unsupported currencies and non-finite conversion inputs", function () {
  const context = createCoreContext();
  for (const expression of [
    'convertAmount(Infinity, "USD", "EUR")',
    'convertAmount(-Infinity, "USD", "EUR")',
    'convertAmount(NaN, "USD", "EUR")',
    'convertAmount(10, "CAD", "EUR")'
  ]) {
    assert.throws(function () {
      vm.runInContext(expression, context);
    }, { name: "RangeError" });
  }
});

test("formats currencies in the requested locale with exactly two fraction digits", function () {
  const context = createCoreContext();
  const values = [
    ["USD", 1234.5, "en-US", "$1,234.50"],
    ["EUR", 1234.5, "de-DE", "1.234,50\u00a0\u20ac"],
    ["JPY", 1234.5, "en-US", "\u00a51,234.50"]
  ];

  for (const [currency, amount, locale, expected] of values) {
    assert.equal(
      vm.runInContext(
        "formatCurrency(" + amount + ", " + JSON.stringify(currency) + ", " +
          JSON.stringify(locale) + ")",
        context
      ),
      expected
    );
  }

  assert.equal(vm.runInContext('formatCurrency(1.004, "USD", "en-US")', context), "$1.00");
  assert.equal(vm.runInContext('formatCurrency(1.005, "USD", "en-US")', context), "$1.01");
});

test("provides labeled semantic controls, accessible states, and a responsive layout", function () {
  for (const [id, labelFor] of [
    ["amount", "amount"],
    ["source-currency", "source-currency"],
    ["target-currency", "target-currency"]
  ]) {
    assert.match(html, new RegExp('<label for="' + labelFor + '">'));
    assert.match(html, new RegExp('id="' + id + '"'));
  }

  for (const currency of ["USD", "EUR", "GBP", "INR", "JPY"]) {
    assert.match(html, new RegExp('<option value="' + currency + '"'));
  }
  assert.match(html, /<form[^>]*novalidate/);
  assert.match(html, /id="swap-currencies" type="button"/);
  assert.match(html, /<button[^>]*id="reset-converter" type="button" aria-label="Reset converter form and result">Reset<\/button>/);
  assert.match(html, /id="amount-error" role="alert"/);
  assert.match(html, /id="conversion-result"[^>]*aria-live="polite"/);
  assert.match(css, /@media \(max-width:/);
});
