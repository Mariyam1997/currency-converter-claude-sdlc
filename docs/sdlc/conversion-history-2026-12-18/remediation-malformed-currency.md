# Remediation Note: Malformed Currency Code in History Records

**Run ID:** conversion-history-2026-12-18
**Stage:** 5b — Targeted Remediation (not a new Implementation stage)
**Date:** 2026-12-21
**Developer:** Developer Agent

## Defect Being Remediated

QA Engineer's `verification.md`, "Carried-Forward Item 2: `localStorage` tampering check — NEW FINDING" (escalated from Code Review Finding 3, rated Low there, reassessed by QA as at least Medium):

`isValidHistoryRecord` validated that `sourceCurrency`/`targetCurrency` were non-empty strings but did not check they were one of the five supported currency codes. A tampered/corrupted `localStorage` record with a malformed currency code (e.g. `"EU"`, `"840"`, `"EURX"`, whitespace) passed validation, was rendered, and `formatCurrency()` threw an uncaught `RangeError` from `Intl.NumberFormat`. Because `renderHistory()` runs both on page load and inside the submit handler's own `try` block (after a valid conversion already succeeded), the second throw was swallowed by the submit handler's `catch`, producing a **false error message shown simultaneously with an already-correct, already-displayed result**.

## Fix Applied

Tightened `isValidHistoryRecord` in `script.js` to also require both currency fields to be keys of `RATES_PER_USD`, mirroring `convertAmount`'s own existing validation of the same two fields. No new code path was introduced — the existing "filter at read time" mechanism in `loadHistory()` now also catches this case.

### Before

```js
function isValidHistoryRecord(candidate) {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  return (
    typeof candidate.sourceCurrency === "string" && candidate.sourceCurrency.length > 0 &&
    typeof candidate.targetCurrency === "string" && candidate.targetCurrency.length > 0 &&
    typeof candidate.rawAmount === "string" &&
    Number.isFinite(candidate.convertedAmount) &&
    Number.isFinite(candidate.timestamp)
  );
}
```

### After

```js
function isValidHistoryRecord(candidate) {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  return (
    typeof candidate.sourceCurrency === "string" && candidate.sourceCurrency.length > 0 &&
    typeof candidate.targetCurrency === "string" && candidate.targetCurrency.length > 0 &&
    Object.hasOwn(RATES_PER_USD, candidate.sourceCurrency) &&
    Object.hasOwn(RATES_PER_USD, candidate.targetCurrency) &&
    typeof candidate.rawAmount === "string" &&
    Number.isFinite(candidate.convertedAmount) &&
    Number.isFinite(candidate.timestamp)
  );
}
```

The only change is the two added lines requiring `Object.hasOwn(RATES_PER_USD, ...)` for both currency fields. This also closes the narrower "well-formed-but-unsupported" gap QA noted as a safe zone (e.g. `"XXX"`, `"ZZZ"`) that did not throw but was nonetheless an unsupported/invalid currency for this app — it is now filtered out too, consistent with `convertAmount`'s existing notion of "supported currency."

No second defensive layer (e.g. try/catch inside `renderHistory()`/`createHistoryListItem()`) was added. Testing (below) confirms the single fix is sufficient: it prevents a bad record from ever reaching the render path, consistent with architecture.md's documented "filter at read time" pattern.

## Tests Added (`tests/script.test.cjs`)

No existing test or assertion was modified or removed. Three new tests were added immediately before the "Required Change 2 regression" test:

1. **"Remediation (QA Carried-Forward Item 2): a stored record with a malformed currency code is filtered out on page load and does not throw"**
   Seeds `localStorage` with one well-formed record and two tampered records (`targetCurrency: "EU"`, `sourceCurrency: "840"`). Runs the real page-load path (`createDomStubContext`, which executes the actual, unmodified `script.js` source end-to-end, including `historyRecords = loadHistory(); renderHistory();`). Asserts no exception is thrown (`assert.doesNotThrow`) and that only the well-formed record is rendered (malformed ones are dropped), exactly mirroring the existing "drops individually malformed records while keeping well-formed ones" test's style for other malformed fields.

2. **"Remediation (QA Carried-Forward Item 2): isValidHistoryRecord rejects currency codes outside the five supported currencies"**
   Direct unit test of `isValidHistoryRecord` against QA's exact repro values (`"EU"`, `"840"`, `"EURX"`, `" "`) plus the "well-formed-but-unsupported" case (`"XXX"`), asserting all are rejected.

3. **"Remediation (QA Carried-Forward Item 2): a subsequent valid submit after a malformed-currency record was loaded still shows only the correct result, with no false error"**
   Reproduces QA's exact end-to-end scenario: seeds `localStorage` with a tampered record (`targetCurrency: "EU"`) so it is present at page load, then performs a valid submit (`50 USD → EUR`) via the real submit handler (`submitForm`). Asserts no exception is thrown, `#amount-error.hidden` is `true` (no false error), `#conversion-result.hidden` is `false`, and the result text is the correct `"Result: €46.00"` — directly proving the "false error alongside correct result" bug is gone.

## Test Run Results (actual)

### Command 1 — feature test file only

```
$ node --test tests/script.test.cjs
...
ℹ tests 29
ℹ suites 0
ℹ pass 29
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

All 29 tests passed (the 26 pre-existing tests, unmodified, plus the 3 new remediation tests). The full list of passing tests includes every AC-mapped test (AC-01, AC-02, AC-04 through AC-06, AC-08 through AC-10), the Required Change 2 regression test, and the three new remediation tests.

### Command 2 — full repository suite

```
$ node --test tests/script.test.cjs tests/sdlc-workflow-config.test.cjs
...
ℹ tests 38
ℹ suites 0
ℹ pass 37
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

The single failure is:

```
✖ framework guidance remains aligned and migration stops are scoped to external rollout
  Error: ENOENT: no such file or directory, open '...\.github\agents\PRAgent.agent.md'
```

This is the same pre-existing, unrelated failure already documented in `verification.md` ("34/35 full-suite with the one pre-existing unrelated failure confirmed still pre-existing and unrelated") — it concerns a missing `.github/agents/PRAgent.agent.md` file unrelated to this change, and it fails identically before and after this remediation. Not caused by, or related to, this fix.

## Repository Scope Confirmation

```
$ git status --short
 M index.html
 M script.js
 M styles.css
 M tests/script.test.cjs
?? docs/sdlc/conversion-history-2026-12-18/
```

`index.html` and `styles.css` show as modified from the prior (already-reviewed, already-verified) Implementation stage changes — they were **not** touched during this remediation session. This remediation session touched **exactly** `script.js` and `tests/script.test.cjs`, confirmed by direct comparison against the file content read at the start of this session:

- `script.js`: exactly two lines added inside the existing body of `isValidHistoryRecord` (the `Object.hasOwn(...)` checks shown above). No other line in the file was changed, reordered, or removed.
- `tests/script.test.cjs`: exactly three new `test(...)` blocks were inserted (see above); no existing test, assertion, or helper function was modified or removed.

No other file in the repository was read-write touched by this remediation. `docs/sdlc/currency-conversion-2026-11-25/` and all other prior-run artifact directories were not accessed.

## Independent Re-Verification of QA's Exact Repro Scenario

To directly answer whether QA's exact repro scenario (malformed currency code record present at page load, then a valid submit) still produces a false error, I built a throwaway, out-of-repository Node script (`%LOCALAPPDATA%\Temp\qa-scratch-conversion-history-2026-12-18\repro-check.cjs`, written, run, then deleted — confirmed removed before finishing) that mirrors the test harness's own `vm`-based DOM-stub approach and runs the real, unmodified `script.js` source end-to-end for each of QA's five documented tampered values (`"EU"`, `"840"`, `"EURX"`, `" "`, and the previously-non-throwing `"XXX"`).

**Result for all five values:** page load completes without throwing, the malformed record is filtered out of the rendered history, and the subsequent valid submit (`50 USD → EUR`) shows `#amount-error.hidden === true` (no false error) and `#conversion-result.hidden === false` with the correct `"Result: €46.00"`. The "false error shown alongside correct result" condition QA found is `false` in every case tested.

## Conclusion

The single, minimal fix (tightening `isValidHistoryRecord`) is sufficient to close QA's exact finding, both via the committed regression tests and via an independent, throwaway re-run of QA's own repro methodology. No second defensive layer was needed or added.

---

**Status:** ✅ REMEDIATION COMPLETE
**Scope:** `script.js` + `tests/script.test.cjs` only
