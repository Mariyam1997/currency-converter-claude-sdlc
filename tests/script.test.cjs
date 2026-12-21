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

function createFakeLocalStorage(initial) {
  const store = new Map(Object.entries(initial || {}));
  return {
    getItem: function (key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem: function (key, value) {
      store.set(key, String(value));
    },
    removeItem: function (key) {
      store.delete(key);
    }
  };
}

function createThrowingLocalStorage() {
  return {
    getItem: function () {
      throw new Error("boom");
    },
    setItem: function () {
      throw new Error("boom");
    },
    removeItem: function () {
      throw new Error("boom");
    }
  };
}

function toPlainValue(value) {
  return JSON.parse(JSON.stringify(value));
}

function createHistoryTestContext(localStorageImpl) {
  const contextObject = {
    Intl: Intl,
    Number: Number,
    Object: Object,
    RangeError: RangeError
  };
  if (localStorageImpl !== undefined) {
    contextObject.localStorage = localStorageImpl;
  }
  const context = vm.createContext(contextObject);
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

test("performs a normal round-trip load/add/clear via Component 1's storage functions", function () {
  const context = createHistoryTestContext(createFakeLocalStorage());

  assert.equal(vm.runInContext("loadHistory()", context).length, 0);

  const entry = {
    rawAmount: "100",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    convertedAmount: 92,
    timestamp: 1700000000000
  };
  const afterAdd = vm.runInContext(
    "addHistoryRecord(" + JSON.stringify(entry) + ")",
    context
  );
  assert.equal(afterAdd.length, 1);
  assert.deepEqual(toPlainValue(afterAdd[0]), entry);

  assert.deepEqual(vm.runInContext("loadHistory()", context), afterAdd);
});

test("caps history at 5 records, newest-first, evicting the oldest on the 6th add (FIFO)", function () {
  const context = createHistoryTestContext(createFakeLocalStorage());
  let latest;

  for (let i = 1; i <= 6; i += 1) {
    const entry = {
      rawAmount: String(i),
      sourceCurrency: "USD",
      targetCurrency: "EUR",
      convertedAmount: i,
      timestamp: 1700000000000 + i
    };
    latest = vm.runInContext(
      "addHistoryRecord(" + JSON.stringify(entry) + ")",
      context
    );
  }

  assert.equal(latest.length, 5);
  assert.equal(latest[0].rawAmount, "6");
  assert.ok(!latest.some(function (record) { return record.rawAmount === "1"; }));
});

test("clears all history from both memory and storage", function () {
  const context = createHistoryTestContext(createFakeLocalStorage());
  vm.runInContext(
    "addHistoryRecord(" + JSON.stringify({
      rawAmount: "10",
      sourceCurrency: "USD",
      targetCurrency: "EUR",
      convertedAmount: 9.2,
      timestamp: 1700000000000
    }) + ")",
    context
  );

  assert.equal(vm.runInContext("clearHistoryStorage()", context).length, 0);
  assert.equal(vm.runInContext("loadHistory()", context).length, 0);
});

test("treats malformed stored JSON as no history, without throwing", function () {
  const context = createHistoryTestContext(
    createFakeLocalStorage({ "currency-converter:history:v1": "not-json{{{" })
  );
  assert.equal(vm.runInContext("loadHistory()", context).length, 0);
});

test("drops individually malformed records while keeping well-formed ones from a stored array", function () {
  const wellFormed = {
    rawAmount: "10",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    convertedAmount: 9.2,
    timestamp: 1700000000000
  };
  const malformed = {
    rawAmount: "20",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    timestamp: 1700000000001
  };
  const context = createHistoryTestContext(
    createFakeLocalStorage({
      "currency-converter:history:v1": JSON.stringify([wellFormed, malformed])
    })
  );

  const loaded = vm.runInContext("loadHistory()", context);
  assert.equal(loaded.length, 1);
  assert.deepEqual(toPlainValue(loaded[0]), wellFormed);
});

test("never throws from loadHistory/saveHistory/addHistoryRecord/clearHistoryStorage when localStorage throws on every call", function () {
  const context = createHistoryTestContext(createThrowingLocalStorage());

  assert.equal(vm.runInContext("loadHistory()", context).length, 0);
  assert.equal(vm.runInContext("saveHistory([])", context), false);

  const added = vm.runInContext(
    "addHistoryRecord(" + JSON.stringify({
      rawAmount: "10",
      sourceCurrency: "USD",
      targetCurrency: "EUR",
      convertedAmount: 9.2,
      timestamp: 1700000000000
    }) + ")",
    context
  );
  assert.equal(added.length, 1);
  assert.equal(vm.runInContext("clearHistoryStorage()", context).length, 0);
});

test("never throws from loadHistory/saveHistory/addHistoryRecord/clearHistoryStorage when the localStorage global is entirely absent", function () {
  const context = createHistoryTestContext(undefined);

  assert.equal(vm.runInContext("loadHistory()", context).length, 0);
  assert.equal(vm.runInContext("saveHistory([])", context), false);

  const added = vm.runInContext(
    "addHistoryRecord(" + JSON.stringify({
      rawAmount: "10",
      sourceCurrency: "USD",
      targetCurrency: "EUR",
      convertedAmount: 9.2,
      timestamp: 1700000000000
    }) + ")",
    context
  );
  assert.equal(added.length, 1);
  assert.equal(vm.runInContext("clearHistoryStorage()", context).length, 0);
});

test("isValidHistoryRecord accepts well-formed records and rejects non-finite or missing fields", function () {
  const context = createHistoryTestContext(createFakeLocalStorage());
  const validRecord = {
    rawAmount: "10",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    convertedAmount: 9.2,
    timestamp: 1700000000000
  };

  assert.equal(
    vm.runInContext("isValidHistoryRecord(" + JSON.stringify(validRecord) + ")", context),
    true
  );
  assert.equal(
    vm.runInContext(
      "isValidHistoryRecord(" +
        JSON.stringify(Object.assign({}, validRecord, { convertedAmount: "not-a-number" })) +
        ")",
      context
    ),
    false
  );
  const withoutTimestamp = Object.assign({}, validRecord);
  delete withoutTimestamp.timestamp;
  assert.equal(
    vm.runInContext("isValidHistoryRecord(" + JSON.stringify(withoutTimestamp) + ")", context),
    false
  );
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

    appendChild(child) {
      this.children = this.children || [];
      this.children.push(child);
      return child;
    }

    replaceChildren() {
      this.children = Array.prototype.slice.call(arguments);
    }

    get classList() {
      if (!this._classList) {
        const classes = new Set();
        this._classList = {
          toggle: function (className, force) {
            const shouldHave = force === undefined ? !classes.has(className) : Boolean(force);
            if (shouldHave) {
              classes.add(className);
            } else {
              classes.delete(className);
            }
          },
          contains: function (className) {
            return classes.has(className);
          }
        };
      }
      return this._classList;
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
    "#result-value": new Element(),
    "#conversion-history": new Element(),
    "#history-title": new Element(),
    "#history-empty-state": new Element(),
    "#history-list": new Element(),
    "#clear-history": new Element()
  };
  const document = {
    querySelector: function (selector) {
      return elements[selector];
    },
    createElement: function () {
      return new Element();
    }
  };
  const context = vm.createContext({
    document: document,
    Intl: Intl,
    navigator: { language: "en-US" },
    localStorage: createFakeLocalStorage()
  });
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

class DomStubElement {
  constructor(value) {
    this.value = value || "";
    this.hidden = false;
    this.textContent = "";
    this.attributes = {};
    this.listeners = {};
    this.children = [];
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

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  replaceChildren() {
    this.children = Array.prototype.slice.call(arguments);
  }

  get classList() {
    if (!this._classList) {
      const classes = new Set();
      this._classList = {
        toggle: function (className, force) {
          const shouldHave = force === undefined ? !classes.has(className) : Boolean(force);
          if (shouldHave) {
            classes.add(className);
          } else {
            classes.delete(className);
          }
        },
        contains: function (className) {
          return classes.has(className);
        }
      };
    }
    return this._classList;
  }
}

function createDomStubContext(options) {
  const opts = options || {};
  const elements = {
    "#conversion-form": new DomStubElement(),
    "#amount": new DomStubElement(opts.amount !== undefined ? opts.amount : "100"),
    "#source-currency": new DomStubElement(opts.sourceCurrency || "USD"),
    "#target-currency": new DomStubElement(opts.targetCurrency || "EUR"),
    "#swap-currencies": new DomStubElement(),
    "#reset-converter": new DomStubElement(),
    "#amount-error": new DomStubElement(),
    "#conversion-result": new DomStubElement(),
    "#submitted-context": new DomStubElement(),
    "#result-value": new DomStubElement(),
    "#conversion-history": new DomStubElement(),
    "#history-title": new DomStubElement(),
    "#history-empty-state": new DomStubElement(),
    "#history-list": new DomStubElement(),
    "#clear-history": new DomStubElement()
  };

  const documentStub = {
    querySelector: function (selector) {
      return elements[selector];
    },
    createElement: function () {
      return new DomStubElement();
    }
  };

  const contextObject = {
    document: documentStub,
    Intl: Intl,
    navigator: { language: opts.locale || "en-US" }
  };
  if (opts.localStorage !== undefined) {
    contextObject.localStorage = opts.localStorage;
  }

  const context = vm.createContext(contextObject);
  vm.runInContext(source, context);
  return { context: context, elements: elements, document: documentStub };
}

function submitForm(elements) {
  let defaultPrevented = false;
  elements["#conversion-form"].listeners.submit({
    preventDefault: function () { defaultPrevented = true; }
  });
  return defaultPrevented;
}

test("renders populated history in array order with correct visibility, content, and locale-aware timestamps", function () {
  const records = [
    { rawAmount: "100", sourceCurrency: "USD", targetCurrency: "EUR", convertedAmount: 92, timestamp: 1700000000000 },
    { rawAmount: "50", sourceCurrency: "EUR", targetCurrency: "USD", convertedAmount: 54.35, timestamp: 1690000000000 }
  ];
  const { elements } = createDomStubContext({
    localStorage: createFakeLocalStorage({
      "currency-converter:history:v1": JSON.stringify(records)
    }),
    locale: "en-US"
  });

  assert.equal(elements["#history-list"].hidden, false);
  assert.equal(elements["#history-empty-state"].hidden, true);
  assert.equal(elements["#history-list"].children.length, 2);

  const [firstItem, secondItem] = elements["#history-list"].children;
  assert.equal(firstItem.children[0].textContent, "USD \u2192 EUR");
  assert.equal(firstItem.children[1].textContent, "100 \u2192 \u20ac92.00");
  assert.equal(
    firstItem.children[2].textContent,
    new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(1700000000000)
  );
  assert.equal(firstItem.children[2].attributes.datetime, new Date(1700000000000).toISOString());

  assert.equal(secondItem.children[0].textContent, "EUR \u2192 USD");
  assert.equal(secondItem.children[1].textContent, "50 \u2192 $54.35");
});

test("renders the empty state with no leftover items when historyRecords is empty", function () {
  const { elements } = createDomStubContext({ localStorage: createFakeLocalStorage() });

  assert.equal(elements["#history-list"].hidden, true);
  assert.equal(elements["#history-empty-state"].hidden, false);
  assert.equal(elements["#history-list"].children.length, 0);
});

test("formats history timestamps per-locale, consistent with the rendered history list (Risk 4)", function () {
  const record = {
    rawAmount: "10",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    convertedAmount: 9.2,
    timestamp: 1700000000000
  };

  const enContext = createDomStubContext({
    localStorage: createFakeLocalStorage({ "currency-converter:history:v1": JSON.stringify([record]) }),
    locale: "en-US"
  });
  const deContext = createDomStubContext({
    localStorage: createFakeLocalStorage({ "currency-converter:history:v1": JSON.stringify([record]) }),
    locale: "de-DE"
  });

  const enTimeText = enContext.elements["#history-list"].children[0].children[2].textContent;
  const deTimeText = deContext.elements["#history-list"].children[0].children[2].textContent;

  assert.equal(
    enTimeText,
    new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(1700000000000)
  );
  assert.equal(
    deTimeText,
    new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short" }).format(1700000000000)
  );
  assert.notEqual(enTimeText, deTimeText);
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

  assert.match(html, /id="conversion-history"/);
  assert.match(html, /id="history-title"/);
  assert.match(html, /<button[^>]*type="button"[^>]*id="clear-history"[^>]*>/);
  assert.match(html, /id="history-empty-state"/);
  assert.match(html, /id="history-list"[^>]*aria-live="polite"/);
  assert.doesNotMatch(html, /id="clear-history"[^>]*disabled/);
  assert.match(css, /\.history-panel/);
});

test("AC-01: records a new history entry (DOM + localStorage) after one successful conversion", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "100";
  elements["#source-currency"].value = "USD";
  elements["#target-currency"].value = "EUR";

  const before = Date.now();
  submitForm(elements);
  const after = Date.now();

  assert.equal(elements["#history-list"].hidden, false);
  assert.equal(elements["#history-empty-state"].hidden, true);
  assert.equal(elements["#history-list"].children.length, 1);

  const stored = JSON.parse(fakeStorage.getItem("currency-converter:history:v1"));
  assert.equal(stored.length, 1);
  assert.equal(stored[0].rawAmount, "100");
  assert.equal(stored[0].sourceCurrency, "USD");
  assert.equal(stored[0].targetCurrency, "EUR");
  assert.equal(stored[0].convertedAmount, 92);
  assert.ok(stored[0].timestamp >= before && stored[0].timestamp <= after);
});

test("AC-02: caps rendered and persisted history at 5 records, evicting the oldest", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  for (let i = 1; i <= 6; i += 1) {
    elements["#amount"].value = String(i);
    elements["#source-currency"].value = "USD";
    elements["#target-currency"].value = "EUR";
    submitForm(elements);
  }

  assert.equal(elements["#history-list"].children.length, 5);

  const stored = JSON.parse(fakeStorage.getItem("currency-converter:history:v1"));
  assert.equal(stored.length, 5);
  assert.equal(stored[0].rawAmount, "6");
  assert.ok(!stored.some(function (record) { return record.rawAmount === "1"; }));
});

test("AC-04: activating Clear History empties the list, shows the empty state, and clears storage", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "10";
  submitForm(elements);
  elements["#amount"].value = "20";
  submitForm(elements);
  assert.equal(elements["#history-list"].children.length, 2);

  elements["#clear-history"].listeners.click();

  assert.equal(elements["#history-list"].children.length, 0);
  assert.equal(elements["#history-list"].hidden, true);
  assert.equal(elements["#history-empty-state"].hidden, false);
  assert.equal(fakeStorage.getItem("currency-converter:history:v1"), null);
});

test("AC-05: does not create a history record when the submitted amount fails validation", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "100";
  submitForm(elements);

  const childrenCountBefore = elements["#history-list"].children.length;
  const storedBefore = fakeStorage.getItem("currency-converter:history:v1");

  elements["#amount"].value = "1.230";
  submitForm(elements);

  assert.equal(elements["#amount-error"].hidden, false);
  assert.equal(elements["#history-list"].children.length, childrenCountBefore);
  assert.equal(fakeStorage.getItem("currency-converter:history:v1"), storedBefore);
});

test("AC-06: renders the most recently submitted conversion first, newest-first", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "10";
  submitForm(elements);
  elements["#amount"].value = "20";
  submitForm(elements);
  elements["#amount"].value = "30";
  submitForm(elements);

  const amountsInOrder = elements["#history-list"].children.map(function (item) {
    return item.children[1].textContent.split(" ")[0];
  });
  assert.deepEqual(amountsInOrder, ["30", "20", "10"]);
});

test("AC-08: a throwing localStorage does not prevent the conversion result from displaying", function () {
  const throwingStorage = createThrowingLocalStorage();
  const { elements } = createDomStubContext({ localStorage: throwingStorage });

  elements["#amount"].value = "100";
  elements["#source-currency"].value = "USD";
  elements["#target-currency"].value = "EUR";

  submitForm(elements);

  assert.equal(elements["#conversion-result"].hidden, false);
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 100 USD \u2192 EUR");
  assert.equal(elements["#result-value"].textContent, "Result: \u20ac92.00");
});

test("AC-09: rendered history fields are consistent with the result panel's displayed values", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "100";
  elements["#source-currency"].value = "USD";
  elements["#target-currency"].value = "EUR";
  submitForm(elements);

  const item = elements["#history-list"].children[0];
  assert.equal(item.children[0].textContent, "USD \u2192 EUR");
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 100 USD \u2192 EUR");
  assert.equal(item.children[1].textContent, "100 \u2192 \u20ac92.00");
  assert.equal(elements["#result-value"].textContent, "Result: \u20ac92.00");
});

test("AC-10: clicking Reset clears the form/result but leaves history untouched", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "10";
  submitForm(elements);
  elements["#amount"].value = "20";
  submitForm(elements);

  const historyBefore = fakeStorage.getItem("currency-converter:history:v1");
  const historyChildCountBefore = elements["#history-list"].children.length;

  elements["#reset-converter"].listeners.click();

  assert.equal(elements["#amount"].value, "");
  assert.equal(elements["#source-currency"].value, "USD");
  assert.equal(elements["#target-currency"].value, "EUR");
  assert.equal(elements["#submitted-context"].textContent, "");
  assert.equal(elements["#result-value"].textContent, "");
  assert.equal(elements["#conversion-result"].hidden, true);

  assert.equal(fakeStorage.getItem("currency-converter:history:v1"), historyBefore);
  assert.equal(elements["#history-list"].children.length, historyChildCountBefore);
});

test("Remediation (QA Carried-Forward Item 2): a stored record with a malformed currency code is filtered out on page load and does not throw", function () {
  const wellFormed = {
    rawAmount: "10",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    convertedAmount: 9.2,
    timestamp: 1700000000000
  };
  const tamperedTwoLetter = {
    rawAmount: "20",
    sourceCurrency: "USD",
    targetCurrency: "EU",
    convertedAmount: 18.4,
    timestamp: 1700000000001
  };
  const tamperedNumeric = {
    rawAmount: "30",
    sourceCurrency: "840",
    targetCurrency: "EUR",
    convertedAmount: 27.6,
    timestamp: 1700000000002
  };

  const fakeStorage = createFakeLocalStorage({
    "currency-converter:history:v1": JSON.stringify([wellFormed, tamperedTwoLetter, tamperedNumeric])
  });

  let elements;
  assert.doesNotThrow(function () {
    elements = createDomStubContext({ localStorage: fakeStorage }).elements;
  });

  assert.equal(elements["#history-list"].hidden, false);
  assert.equal(elements["#history-empty-state"].hidden, true);
  assert.equal(elements["#history-list"].children.length, 1);
  assert.equal(elements["#history-list"].children[0].children[0].textContent, "USD \u2192 EUR");
  assert.equal(elements["#history-list"].children[0].children[1].textContent, "10 \u2192 \u20ac9.20");
});

test("Remediation (QA Carried-Forward Item 2): isValidHistoryRecord rejects currency codes outside the five supported currencies", function () {
  const context = createHistoryTestContext(createFakeLocalStorage());
  const validRecord = {
    rawAmount: "10",
    sourceCurrency: "USD",
    targetCurrency: "EUR",
    convertedAmount: 9.2,
    timestamp: 1700000000000
  };

  for (const badCode of ["EU", "840", "EURX", " ", "XXX"]) {
    assert.equal(
      vm.runInContext(
        "isValidHistoryRecord(" +
          JSON.stringify(Object.assign({}, validRecord, { targetCurrency: badCode })) +
          ")",
        context
      ),
      false,
      "targetCurrency: " + JSON.stringify(badCode)
    );
  }
});

test("Remediation (QA Carried-Forward Item 2): a subsequent valid submit after a malformed-currency record was loaded still shows only the correct result, with no false error", function () {
  const tamperedRecord = {
    rawAmount: "20",
    sourceCurrency: "USD",
    targetCurrency: "EU",
    convertedAmount: 18.4,
    timestamp: 1700000000001
  };
  const fakeStorage = createFakeLocalStorage({
    "currency-converter:history:v1": JSON.stringify([tamperedRecord])
  });
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  elements["#amount"].value = "50";
  elements["#source-currency"].value = "USD";
  elements["#target-currency"].value = "EUR";

  assert.doesNotThrow(function () {
    submitForm(elements);
  });

  assert.equal(elements["#amount-error"].hidden, true);
  assert.equal(elements["#conversion-result"].hidden, false);
  assert.equal(elements["#submitted-context"].textContent, "Submitted: 50 USD \u2192 EUR");
  assert.equal(elements["#result-value"].textContent, "Result: \u20ac46.00");

  assert.equal(elements["#history-list"].children.length, 1);
  assert.equal(elements["#history-list"].children[0].children[0].textContent, "USD \u2192 EUR");
});

test("Required Change 2 regression: Clear History never receives a native disabled attribute, in any history state", function () {
  const fakeStorage = createFakeLocalStorage();
  const { elements } = createDomStubContext({ localStorage: fakeStorage });

  assert.equal(elements["#clear-history"].disabled, undefined);
  assert.equal(elements["#clear-history"].attributes.disabled, undefined);

  elements["#amount"].value = "10";
  submitForm(elements);
  assert.equal(elements["#clear-history"].disabled, undefined);
  assert.equal(elements["#clear-history"].attributes.disabled, undefined);

  elements["#clear-history"].listeners.click();
  assert.equal(elements["#clear-history"].disabled, undefined);
  assert.equal(elements["#clear-history"].attributes.disabled, undefined);
});
