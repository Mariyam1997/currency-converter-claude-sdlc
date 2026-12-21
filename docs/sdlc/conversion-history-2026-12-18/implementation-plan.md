# Implementation Plan: View Recent Currency Conversions (US-002)

**Run ID:** conversion-history-2026-12-18
**Date:** 2026-12-18
**Status:** Proposed

## Overview

**Goal:** Add a persisted, always-visible "Recent conversions" History section (max 5 records, newest-first) to the existing single-page currency converter, recording only successful conversions, clearable on demand, and degrading silently if `localStorage` is unavailable.

**Approach:** Implement strictly inside the existing three application files plus the existing test file (no new files, no new dependencies), following architecture.md's own "Suggested order": (1) Component 1 — pure storage/persistence functions, tested first against the no-DOM VM harness; (2) `index.html` markup + `styles.css`; (3) Component 2 — rendering, exercised against a manually-populated `historyRecords` array before any live wiring; (4) Component 3 — the submit-handler hook and Clear History listener, done last because it is the highest-regression-risk integration point (it touches the existing, currently-passing submit-handler test). A full regression pass and manual accessibility walkthrough close out the plan.

**Estimated Complexity:** Medium overall (`script.js` is Medium complexity / Low risk per architecture's own Files-to-Modify table; `index.html`/`styles.css` are Low/Low; `tests/script.test.cjs` is Medium complexity / Low risk, contingent on strictly following Required Change 1/2 and Risk 1/Risk 2 mitigations below).

## Mandatory Design Review Corrections (carried forward as explicit, named tasks)

Per `design-review.md` ("ACCEPTED WITH REQUIRED CHANGES", 0 blocking findings), the following corrections are **mandatory** and are each bound to a specific named task below. The Developer must implement these exactly as stated here and must not invent an alternative resolution:

- **Required Change 1 (Finding 1, High — timestamp inconsistency):** Bound to **Task 9: "Submit-Handler Integration Hook — Explicit Timestamp Capture (Required Change 1)"**. The object passed to `addHistoryRecord` at the submit-handler integration point MUST include `timestamp: Date.now()` computed at that call site (i.e., inside the submit handler's `try` block, at the moment the record is created). `addHistoryRecord`'s own internal logic (Task 1) MUST NOT compute, default, or substitute a timestamp itself — it only accepts whatever `timestamp` value the caller supplies as part of `entry`.
- **Required Change 2 (Finding 2, Medium — Clear History reachability):** Bound to **Task 10: "Clear History Button Wiring — Always-Enabled, No Native `disabled` (Required Change 2)"**. The Clear History button MUST remain always enabled and keyboard-focusable; the native HTML `disabled` attribute/property MUST NOT be applied to it at any point, including when history is empty. Clicking it while history is already empty is an accepted harmless no-op (already guaranteed by `clearHistoryStorage()`'s try/catch design — removing/clearing an already-empty or absent key is not an error). If an "inactive" visual affordance for the empty state is desired, Task 10 permits it only via a CSS class (e.g., reduced opacity) or `aria-disabled="true"` — never the native `disabled` attribute.
- **Recommended (Finding 3, Low — `rawAmount` source):** Reflected as a work step inside Task 9: use `resultSnapshot.rawAmount` (already computed in the submit handler) as the source of the `rawAmount` field passed into `addHistoryRecord`, not a fresh `amountInput.value` read, per architecture.md's own Implementation Notes preference.
- **Recommended (Finding 4, Medium — `aria-live` transition behavior):** Not a task of this plan. See "Handoff to QA / Verification Stage" section below — this is explicitly the Verification stage's responsibility per design-review.md's disposition table.

## Requirements Traceability

| Requirement | Covered By Tasks | Test Strategy |
|---|---|---|
| FR-1 (record successful conversions only) | Task 9 | Unit test (Task 2) + Integration tests (Task 11, AC-01/AC-05) |
| FR-2 (dedicated History section) | Task 3, Task 6, Task 8 | Integration test (Task 7/11, AC-07) + markup regex (Task 5) |
| FR-3 (record content) | Task 1, Task 6, Task 9 | Unit test (Task 2) + Integration test (Task 11, AC-09) |
| FR-4 (newest-first ordering) | Task 1 (`unshift`), Task 6 (render-in-array-order) | Unit test (Task 2) + Integration test (Task 11, AC-06) |
| FR-5 (clear history, always reachable) | Task 10 | Integration test (Task 11, AC-04) + manual keyboard test (Task 13) |
| FR-6 (persistence via localStorage) | Task 1, Task 8 | Unit test (Task 2) + Integration test (Task 7, AC-03) |
| FR-7 (cap at 5, FIFO eviction) | Task 1 (`slice(0, 5)`) | Unit test (Task 2) + Integration test (Task 11, AC-02) |
| FR-8 (Reset does not touch history) | Task 9, Task 10 (no code path added to `resetButton`'s listener) | Integration test (Task 11, AC-10) |
| NFR-1 (graceful degradation on storage failure) | Task 1 | Unit test (Task 2, throwing fake `localStorage`) + Integration test (Task 11, AC-08) |
| NFR-2 (no new dependencies) | All tasks (constraint, not a code task) | Code review / manual check (no `<script src>`/`package.json` changes) |
| NFR-3 (preserve existing behavior) | Task 2, Task 7, Task 12 | Full regression run of existing, unmodified assertions (Task 12) |
| NFR-4 (accessibility consistency) | Task 3, Task 6, Task 10 | Manual keyboard/screen-reader walkthrough (Task 13) |
| NFR-5 (performance, sub-100ms) | Task 1, Task 6 | Manual timing observation (Task 13); no dedicated automated perf test (consistent with requirements.md's stated measurement approach) |

## Acceptance Criteria Traceability

| Acceptance Criterion | Covered By Tasks | Verification Method |
|---|---|---|
| AC-01: Save successful conversions | Task 1, Task 9, Task 11 | Integration test: submit valid conversion, assert new `<li>` + `localStorage` entry with `timestamp` set |
| AC-02: Limit history to 5 | Task 1, Task 11 | Integration test: 6 successive valid submits, assert exactly 5 remain, oldest evicted |
| AC-03: Persist history across refresh | Task 1, Task 8, Task 7 | Integration test: pre-seed fake `localStorage`, instantiate script fresh in a new VM context, assert rendered order matches |
| AC-04: Clear history | Task 10, Task 11 | Integration test: seed records, simulate click, assert empty state shown + `localStorage` key cleared |
| AC-05: No history record on failed conversion | Task 9, Task 11 | Integration test: snapshot state, submit invalid amount, assert byte-identical state after |
| AC-06: Newest conversion displayed first | Task 1, Task 6, Task 11 | Integration test: ordered submits, assert DOM order is reverse-chronological |
| AC-07: Empty-state presentation | Task 6, Task 7 | Integration test: zero records, assert empty-state element visible and no `<li>` rendered |
| AC-08: Graceful handling when localStorage unavailable | Task 1, Task 2, Task 11 | Unit test (throwing fake `localStorage`, Component 1 directly) + Integration test (full submit simulation, assert result panel still populates, no uncaught exception) |
| AC-09: Record field completeness/accuracy | Task 1, Task 6, Task 9, Task 11 | Integration test: compare rendered history fields to `submittedContext`/`resultValue` text after same submit |
| AC-10: Reset does not affect history | Task 9, Task 10, Task 11 | Integration test: seed history, click Reset, assert history DOM/`localStorage` unchanged while form/result clear as before |

## Implementation Tasks

### Phase 1: Foundation — Component 1 (Storage/Persistence Functions)

#### Task 1: Add History Constants and Storage Functions (Component 1) to `script.js`
**Objective:** Implement `HISTORY_STORAGE_KEY`, `HISTORY_MAX_RECORDS`, `loadHistory()`, `saveHistory(records)`, `addHistoryRecord(entry)`, `clearHistoryStorage()`, and `isValidHistoryRecord(candidate)` exactly per architecture.md's Component 1 interface, corrected per Required Change 1.

**Prerequisites:** None.

**Work:**
1. Add `const HISTORY_STORAGE_KEY = "currency-converter:history:v1";` and `const HISTORY_MAX_RECORDS = 5;` after `formatCurrency` (after line 69) and before the `if (typeof document !== "undefined")` block (line 71), so these stay reachable from the no-DOM VM context, matching the placement of `validateAmount`/`convertAmount`/`formatCurrency`.
2. Implement `isValidHistoryRecord(candidate)`: returns `true` only if `candidate` is a non-null object with `sourceCurrency`/`targetCurrency` as non-empty strings, `rawAmount` as a string, `convertedAmount` as a finite number (`Number.isFinite`), and `timestamp` as a finite number. Any other shape returns `false`.
3. Implement `loadHistory()`: wrap the entire body (bare `localStorage` identifier access + `getItem` + `JSON.parse` + array/shape validation) in a single `try/catch`. On any throw (including `ReferenceError` if `localStorage` is not defined in the running context — this is the Error Scenario 4 / Risk 2 "no-`localStorage`-global" case), `console.warn(...)` and return `[]`. On success: if the parsed value is not an array, return `[]`; otherwise filter the array through `isValidHistoryRecord`, keep only valid entries (preserving stored order), and `slice(0, HISTORY_MAX_RECORDS)`.
4. Implement `saveHistory(records)`: wrap `JSON.stringify(records)` + `localStorage.setItem(...)` in `try/catch`. On throw, `console.warn(...)` and return `false`. On success, return `true`.
5. Implement `addHistoryRecord(entry)` where `entry` is `{ rawAmount, sourceCurrency, targetCurrency, convertedAmount, timestamp }` — **all five fields, including `timestamp`, supplied by the caller** (Required Change 1 — do not default or compute `Date.now()` inside this function). Body: `const updated = [entry, ...loadHistory()].slice(0, HISTORY_MAX_RECORDS); saveHistory(updated);` (best-effort; ignore `saveHistory`'s return value per Decision 2/Error Scenario 2) `; return updated;`.
6. Implement `clearHistoryStorage()`: wrap `localStorage.removeItem(HISTORY_STORAGE_KEY)` in `try/catch`, `console.warn(...)` on throw, always `return [];` regardless of success/failure.
7. Double-check: no statement in this task references the bare `localStorage` identifier outside of a `try` block (Error Scenario 4 requirement) — every function's very first action inside its `try` is the point where `localStorage` is first touched.

**Files Modified:**
- `script.js` — add ~40-55 new lines between the existing `formatCurrency` function (ends line 69) and the `if (typeof document !== "undefined")` block (line 71). No existing line is modified.

**Complexity:** Medium
**Risk:** Medium — this is the function set Risk 1 is specifically about (internal exceptions must never escape); correctness here is a precondition for every later task.

**Completion Criteria:**
- [ ] `HISTORY_STORAGE_KEY`, `HISTORY_MAX_RECORDS` constants exist exactly as specified.
- [ ] `loadHistory`, `saveHistory`, `addHistoryRecord`, `clearHistoryStorage`, `isValidHistoryRecord` are all implemented, placed before the `if (typeof document...)` block.
- [ ] `addHistoryRecord`'s `entry` parameter is documented/used as including `timestamp`; the function never calls `Date.now()` itself.
- [ ] No function in this task can throw an uncaught exception under any `localStorage` failure mode (missing global, throwing `getItem`/`setItem`/`removeItem`, malformed JSON).

**Validation:** Task 2's unit tests must pass before proceeding to Phase 2.

**Traces To:**
- Requirements: FR-1, FR-3, FR-4, FR-6, FR-7, NFR-1
- Acceptance Criteria: AC-01, AC-02, AC-03, AC-04, AC-07, AC-08, AC-09
- Architecture: Component 1; Error Handling Scenarios 1-4; Risk 1, Risk 5; Decision 3, Decision 4
- Design Review: Required Change 1 (Finding 1)

---

#### Task 2: Extend No-DOM Test Context with Fake `localStorage` + Unit Tests for Component 1
**Objective:** Prove Component 1 behaves correctly and never throws, under both normal operation and every failure mode, using the existing no-DOM VM harness style (`createCoreContext()`), extended with a fake `localStorage`.

**Prerequisites:** Task 1 complete.

**Work:**
1. In `tests/script.test.cjs`, add a small in-memory `Map`-backed fake `localStorage` factory, e.g. `function createFakeLocalStorage(initial) { const store = new Map(Object.entries(initial || {})); return { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } }; }` — kept local to the test file, not exported, consistent with the existing `createCoreContext()` helper style.
2. Add a `createHistoryTestContext(localStorageImpl)` helper that mirrors `createCoreContext()` but also injects `JSON` and the provided `localStorage` implementation (or omits `localStorage` entirely for the "global missing" case) into the `vm.createContext({...})` call, then runs `source` in it.
3. Add new `test(...)` blocks (new `test()` calls appended to the file, not replacing any existing one):
   - **Normal round-trip:** fresh fake `localStorage` (empty) → `loadHistory()` returns `[]`; call `addHistoryRecord({ rawAmount: "100", sourceCurrency: "USD", targetCurrency: "EUR", convertedAmount: 92, timestamp: 1700000000000 })` → returns array of length 1 with all 5 fields intact including the supplied `timestamp`; `loadHistory()` afterward returns the same single record.
   - **FIFO cap:** call `addHistoryRecord` six times with distinct `timestamp`/`rawAmount` values → final returned array has length 5, newest-first, and the value from the 1st call is absent.
   - **Clear:** seed via `addHistoryRecord`, then `clearHistoryStorage()` → returns `[]`; subsequent `loadHistory()` returns `[]`.
   - **Malformed JSON:** fake `localStorage` pre-seeded with `{ "currency-converter:history:v1": "not-json{{{" }` → `loadHistory()` returns `[]`, no throw.
   - **Partially-malformed array:** pre-seed with a JSON array containing one well-formed record and one record missing `convertedAmount` → `loadHistory()` returns only the well-formed one.
   - **Throwing `localStorage` (Risk 1 / AC-08 at the Component 1 level):** fake `localStorage` whose `getItem`/`setItem`/`removeItem` all `throw new Error("boom")` → `loadHistory()` returns `[]`, `saveHistory([...])` returns `false`, `addHistoryRecord(...)` still returns the updated in-memory array (does not throw), `clearHistoryStorage()` returns `[]` — none of these four calls may throw.
   - **Missing `localStorage` global entirely (Error Scenario 4 / Risk 2):** run `source` in a `vm.createContext({ Intl, JSON })` with no `localStorage` key at all → same four calls as above, none throw, `loadHistory()`/`addHistoryRecord`/`clearHistoryStorage` behave per the degraded-mode contract.
   - **`isValidHistoryRecord` boundary cases (optional, direct):** call `vm.runInContext("isValidHistoryRecord(...)", context)` with a valid record, a record with a non-finite `convertedAmount`, and a record with a missing `timestamp` — assert `true`/`false`/`false` respectively.

**Files Modified:**
- `tests/script.test.cjs` — append new helper functions and new `test(...)` blocks only; no existing `test(...)` block's assertions are modified.

**Complexity:** Medium
**Risk:** Low (additive-only; no existing test touched).

**Completion Criteria:**
- [ ] All new tests pass.
- [ ] All five existing `test(...)` blocks in the file still pass unmodified (run full suite, not just new tests).
- [ ] At least one test explicitly exercises "no `localStorage` global present" and confirms no `ReferenceError` escapes.

**Validation:** `node --test tests/script.test.cjs` (or project's existing test command) — all tests green.

**Traces To:**
- Requirements: FR-1, FR-3, FR-4, FR-6, FR-7, NFR-1
- Acceptance Criteria: AC-01, AC-02, AC-03, AC-04, AC-07, AC-08
- Architecture: Risk 1 mitigation ("Implementation stage must unit-test `addHistoryRecord`/`saveHistory`/`loadHistory` against a stubbed `localStorage` that throws... independent of/before wiring into the submit handler"), Risk 2 mitigation (fake `localStorage` injection)

---

### Phase 2: Markup & Styling

#### Task 3: Add `<section id="conversion-history">` Markup to `index.html`
**Objective:** Add the always-rendered History section markup exactly per architecture.md's DOM/Markup Design, at the specified anchor.

**Prerequisites:** None (independent of Phase 1; may be done in parallel with Task 1/2, but ordered here per architecture's suggested sequence).

**Work:**
1. Insert the new `<section class="history-panel" id="conversion-history" aria-labelledby="history-title">` block (header with `<h2 id="history-title">`, `<button id="clear-history" class="clear-history-button" type="button" aria-label="Clear conversion history">Clear History</button>`; `<p class="history-empty-state" id="history-empty-state">` with the specified empty-state copy; `<ol class="history-list" id="history-list" aria-live="polite" hidden></ol>`) immediately after the existing `.result-panel`'s closing `</section>` (currently line 81) and before `<p class="rate-note">` (currently line 83).
2. Apply Required Change 2 at the markup level: the `<button id="clear-history">` element MUST NOT carry a `disabled` attribute in the static markup (it starts enabled, per Task 10's runtime behavior — never toggled to `disabled` at any point).
3. Do not modify any existing element, id, class, or attribute in `index.html`.

**Files Modified:**
- `index.html` — insert ~16 new lines after line 81. No existing line changed.

**Complexity:** Low
**Risk:** Low

**Completion Criteria:**
- [ ] New `<section id="conversion-history">` present with all sub-elements (`#history-title`, `#clear-history`, `#history-empty-state`, `#history-list`).
- [ ] `#clear-history` has no `disabled` attribute in markup.
- [ ] Existing markup (lines 1-81, 83-87) is byte-identical to before this task.

**Validation:** Visual diff of `index.html` showing only an insertion, no deletions/modifications elsewhere; Task 5's regex assertions pass.

**Traces To:**
- Requirements: FR-2, FR-5, NFR-4
- Acceptance Criteria: AC-04, AC-07
- Architecture: DOM/Markup Design section; Integration with `index.html`
- Design Review: Required Change 2 (Finding 2) — no native `disabled`

---

#### Task 4: Add History Styles to `styles.css`
**Objective:** Add visual styling for the new History section, reusing existing design tokens, per architecture.md's Styling Approach.

**Prerequisites:** Task 3 complete (so class names exist to style against), though CSS could technically be written in parallel.

**Work:**
1. Append a new rule block after the existing `.help-dialog` mobile media query (end of file, after line 407), with a `/* History Panel */`-style comment header matching the file's existing convention (`/* Help Button */`, `/* Help Dialog */`).
2. Add `.history-panel` (border/radius/padding reusing `.converter-card`'s border token, visually distinct from `.result-panel`'s blue-tinted background per FR-2), `.history-header` (flex row, mirrors `.help-dialog-header`'s `display: flex; align-items: center; justify-content: space-between`), `.clear-history-button` (reuses `.reset-button`'s visual treatment — **no `:disabled` rule needed/added, per Required Change 2**; if a visual "inactive" affordance is desired for the empty state, add a separate class, e.g. `.clear-history-button.is-inactive { opacity: ...; }`, toggled via `classList`, never via the `disabled` attribute), `.history-empty-state` (reuses `.field-hint`'s muted treatment), `.history-list` (`list-style: none; display: grid; gap: ...`), `.history-item`, `.history-item-pair`, `.history-item-amounts`, `.history-item-time`.
3. If needed, add adjustments inside the existing `@media (max-width: 26rem)` block (no new breakpoint introduced).
4. Do not modify any existing selector/rule.

**Files Modified:**
- `styles.css` — append ~40-60 new lines after line 407 (and, optionally, a few lines inside the existing media query block). No existing rule changed.

**Complexity:** Low
**Risk:** Low

**Completion Criteria:**
- [ ] All new class selectors listed above exist.
- [ ] No `:disabled` selector added for `.clear-history-button`.
- [ ] No existing CSS rule modified.

**Validation:** Visual review in-browser (manual, Task 13) + `@media (max-width:` count assertion still passes (Task 5).

**Traces To:**
- Requirements: FR-2, NFR-4
- Acceptance Criteria: AC-07
- Architecture: Styling Approach section
- Design Review: Required Change 2 (Finding 2)

---

#### Task 5: Extend Markup/CSS Regex Assertions in `tests/script.test.cjs`
**Objective:** Add regression-safe regex assertions for the new markup/CSS, without altering any existing assertion in the "provides labeled semantic controls..." test.

**Prerequisites:** Tasks 3 and 4 complete.

**Work:**
1. In the existing test `"provides labeled semantic controls, accessible states, and a responsive layout"`, append new `assert.match(html, ...)` calls (do not remove/edit any existing one) for: `id="conversion-history"`, `id="history-title"`, `id="clear-history"` with `type="button"`, `id="history-empty-state"`, `id="history-list"[^>]*aria-live="polite"`.
2. Append an assertion confirming `#clear-history`'s markup does **not** contain `disabled` (e.g., `assert.doesNotMatch(html, /id="clear-history"[^>]*disabled/)`), as a direct regression guard for Required Change 2.
3. Optionally append a CSS assertion confirming new class selectors exist (e.g., `assert.match(css, /\.history-panel/)`).

**Files Modified:**
- `tests/script.test.cjs` — extend one existing test with additional assertions appended at the end of its body (existing assertions untouched).

**Complexity:** Low
**Risk:** Low

**Completion Criteria:**
- [ ] New assertions pass against the markup from Task 3/4.
- [ ] All prior assertions in this test still pass unmodified.
- [ ] A dedicated assertion exists proving `#clear-history` has no `disabled` attribute.

**Validation:** Run the test file; the extended test passes in full.

**Traces To:**
- Requirements: FR-2, FR-5
- Acceptance Criteria: AC-04, AC-07
- Design Review: Required Change 2 (Finding 2)

---

### Phase 3: Component 2 — Rendering (manually-driven verification)

#### Task 6: Add `historyRecords` State, `formatHistoryTimestamp`, `renderHistory`, `createHistoryListItem` to `script.js`
**Objective:** Implement the DOM-dependent rendering layer, able to render any given `historyRecords` array correctly, independent of where that array comes from.

**Prerequisites:** Tasks 1, 3, 4 complete (needs Component 1's shape, and the new DOM ids/classes to query/apply).

**Work:**
1. Inside the `if (typeof document !== "undefined")` block, near `clearError`/`showError`, add: `const historyList = document.querySelector("#history-list");`, `const historyEmptyState = document.querySelector("#history-empty-state");`, `const clearHistoryButton = document.querySelector("#clear-history");`, and `let historyRecords = [];` (declared alongside `currentResult`).
2. Implement `formatHistoryTimestamp(timestampMs, locale)` exactly per architecture.md's Component 2 interface: locale-fallback pattern identical to `formatCurrency`'s, using `new Intl.DateTimeFormat(formatLocale, { dateStyle: "medium", timeStyle: "short" }).format(timestampMs)`.
3. Implement `createHistoryListItem(record)`: build and return an `<li class="history-item">` using `document.createElement` + `.textContent` assignment exclusively (never `innerHTML` with interpolated record data) for: `.history-item-pair` (`record.sourceCurrency + " → " + record.targetCurrency`), `.history-item-amounts` (`record.rawAmount + " → " + formatCurrency(record.convertedAmount, record.targetCurrency)`), and a `<time class="history-item-time">` element with `datetime` set to `new Date(record.timestamp).toISOString()` and visible text set to `formatHistoryTimestamp(record.timestamp)`.
4. Implement `renderHistory()`: clears `historyList`'s existing children, appends one `createHistoryListItem(record)` per entry in `historyRecords` (in array order — array order is authoritative/newest-first, no re-sort), and toggles visibility: `historyList.hidden = historyRecords.length === 0; historyEmptyState.hidden = historyRecords.length !== 0;`. Per Required Change 2, `renderHistory()` MUST NOT set `clearHistoryButton.disabled` to anything; if a visual-only inactive affordance is implemented, it must only toggle a CSS class (e.g., `clearHistoryButton.classList.toggle("is-inactive", historyRecords.length === 0)`), never the `disabled` property/attribute.
5. Do **not** wire `renderHistory()` to anything yet (no page-load call, no submit-handler call, no Clear History listener) — this task only makes the function correct and callable; wiring happens in Phase 4.

**Files Modified:**
- `script.js` — add ~30-40 new lines inside the `if (typeof document...)` block, near the existing `clearError`/`showError` functions. No existing statement modified.

**Complexity:** Medium
**Risk:** Low

**Completion Criteria:**
- [ ] `formatHistoryTimestamp`, `createHistoryListItem`, `renderHistory` exist and are callable.
- [ ] `renderHistory()` never touches `clearHistoryButton.disabled`.
- [ ] No `innerHTML` is used anywhere in these new functions for record-derived content.

**Validation:** Task 7's manually-driven tests must pass before proceeding to Phase 4.

**Traces To:**
- Requirements: FR-2, FR-3, FR-4, NFR-4
- Acceptance Criteria: AC-06, AC-07, AC-09
- Architecture: Component 2; DOM/Markup Design (Clear History disabled note — **superseded by Required Change 2**); Security (no `innerHTML` of data-derived content)
- Design Review: Required Change 2 (Finding 2)

---

#### Task 7: Extend DOM-Stub Test Context (elements map + fake `localStorage`) + Manually-Driven Rendering Tests for Component 2
**Objective:** Prove `renderHistory`/`createHistoryListItem`/`formatHistoryTimestamp` are correct in isolation, before any live wiring exists, using a manually-assigned `historyRecords` array — and extend the shared DOM-stub `elements` map so later tasks (and the existing second test) do not break (Risk 2).

**Prerequisites:** Task 6 complete.

**Work:**
1. In `tests/script.test.cjs`, extend the hand-rolled `Element` class's stub usage: add `#conversion-history`, `#history-title`, `#history-empty-state`, `#history-list`, `#clear-history` entries to every `elements` map used by a DOM-stub VM context (including the existing one in the "keeps each successful result's submitted context..." test — this is required by Risk 2, not optional, since Task 8 will add a page-load call that queries these ids unconditionally).
2. Extend the `Element` class (or add a minimal second stub) so `#history-list` supports whatever DOM APIs `createHistoryListItem`/`renderHistory` actually use (e.g., `appendChild`, `children`/`childNodes` or a `replaceChildren`-equivalent, depending on the exact implementation chosen in Task 6) — keep this minimal and consistent with the existing stub philosophy (no real DOM, just enough surface).
3. Inject the Task 2 fake `localStorage` into this DOM-stub context as well (even though this specific test task does not yet exercise live persistence wiring, the script now unconditionally declares Component 1 functions referencing `localStorage`-free code paths at declare-time only — no execution occurs merely from function declarations, so this step is a forward-looking safeguard for Task 8-11, but add it now while touching this context to avoid repeated edits).
4. Add a new, isolated test (new VM context, new `test(...)` block) that: runs `source`, then **manually** sets `historyRecords` via direct VM evaluation (e.g., `vm.runInContext("historyRecords = [...]; renderHistory();", context)` with a hand-built 2-3 record array) and asserts: `#history-list.hidden === false`, `#history-empty-state.hidden === true`, the rendered item count/content matches the input array in the same order (no re-sort), and date text is produced by `formatHistoryTimestamp` as expected for a known `timestamp`/locale pair.
5. Add a second case in the same test: set `historyRecords = []`, call `renderHistory()`, assert `#history-list.hidden === true`, `#history-empty-state.hidden === false`, and no leftover `<li>`-equivalents from the prior case (confirms `renderHistory` clears before re-rendering).
6. Add a locale case mirroring the existing `formatCurrency` locale test style: call `formatHistoryTimestamp(timestampMs, "en-US")` and `formatHistoryTimestamp(timestampMs, "de-DE")` directly, assert the two outputs differ in expected ways (date-style formatting differences), per Risk 4.

**Files Modified:**
- `tests/script.test.cjs` — extend the shared `elements`-map pattern and `Element` stub; add new `test(...)` blocks. No existing assertion modified.

**Complexity:** Medium
**Risk:** Medium — this is the task where Risk 2 (test-harness drift) must be fully resolved; an incomplete `elements` map extension here will cause the *existing* "keeps each successful result's submitted context..." test to start failing once Task 8 adds the unconditional page-load query/call (that test already loads the full `source` top-to-bottom).

**Completion Criteria:**
- [ ] Every DOM-stub `elements` map in the file includes all five new ids.
- [ ] New rendering tests pass for both populated and empty `historyRecords`.
- [ ] `formatHistoryTimestamp` locale test passes.
- [ ] The pre-existing "keeps each successful result's submitted context..." test still passes (sanity check — at this point it should be unaffected since no page-load call or submit-handler hook exists yet; this confirms the `elements`-map extension itself introduced no regression).

**Validation:** Run full test file; all tests green.

**Traces To:**
- Requirements: FR-2, FR-4, NFR-4, NFR-5
- Acceptance Criteria: AC-06, AC-07, AC-09
- Architecture: Risk 2 mitigation, Risk 4 mitigation; Testing approach details

---

### Phase 4: Component 3 — Integration Glue (highest regression risk — done last)

#### Task 8: Add Page-Load History Initialization Call
**Objective:** Wire `loadHistory()`/`renderHistory()` to run once as the script executes, so the History section reflects persisted state on load (FR-6, AC-03, AC-07), as its own isolated change before the riskier submit-handler/Clear-History wiring.

**Prerequisites:** Tasks 1, 6, 7 complete.

**Work:**
1. Add, near the end of the `if (typeof document !== "undefined")` block (after all other listener registrations, mirroring where `script.js` currently ends at line 298, consistent with architecture.md's "Integration with page load" instructions): `historyRecords = loadHistory(); renderHistory();`.
2. Do not add this call anywhere inside the submit handler or Clear History listener (those are Tasks 9/10) — this is purely the one-time on-script-execution initialization.

**Files Modified:**
- `script.js` — add 1 new statement line near the end of the DOM block. No existing statement modified or reordered.

**Complexity:** Low
**Risk:** Medium — this is the first point where every DOM-stub test context that loads `source` top-to-bottom will actually execute `loadHistory()`/`renderHistory()` and therefore actually touch the `#history-*` elements and (via `loadHistory`) the `localStorage` identifier; if Task 7's `elements`-map/fake-`localStorage` extension is incomplete, this task's completion will surface that gap immediately via the existing second test now failing.

**Completion Criteria:**
- [ ] `historyRecords = loadHistory(); renderHistory();` executes exactly once per script load, after all element queries/listener registrations.
- [ ] All previously-passing tests (Tasks 1-7) still pass after this change, including the pre-existing "keeps each successful result's submitted context..." test.

**Validation:** Run full test suite — zero regressions. If the pre-existing second test now fails, this is a signal that Task 7's `elements` map / fake `localStorage` injection (Risk 2) was incomplete and must be fixed before proceeding to Task 9.

**Traces To:**
- Requirements: FR-2, FR-6
- Acceptance Criteria: AC-03, AC-07
- Architecture: Integration Points → "Integration with page load"; Risk 2

---

#### Task 9: Submit-Handler Integration Hook — Explicit Timestamp Capture (Required Change 1)
**Objective:** Record a history entry only on the true success path of the existing submit handler, with a correctly-populated `timestamp`, resolving Design Review Finding 1 exactly as specified.

**Prerequisites:** Tasks 1, 6, 8 complete.

**Work:**
1. Inside the existing `form.addEventListener("submit", ...)` handler's `try` block, insert new statements **strictly after** the existing `resultPanel.hidden = false;` (currently line 293) and **before** the closing `}` of that `try` block (before the existing `catch (error) { ... }` at line 294) — do not reorder or modify any existing statement in this handler.
2. The inserted statements must be exactly equivalent to:
   ```javascript
   historyRecords = addHistoryRecord({
     rawAmount: resultSnapshot.rawAmount,
     sourceCurrency: sourceCurrency,
     targetCurrency: targetCurrency,
     convertedAmount: convertedAmount,
     timestamp: Date.now()
   });
   renderHistory();
   ```
   Note the two corrections relative to architecture.md's literal code sample, both mandated by design-review.md:
   - `timestamp: Date.now()` is explicitly included (**Required Change 1 / Finding 1** — `addHistoryRecord` itself never computes this).
   - `rawAmount: resultSnapshot.rawAmount` is used instead of a fresh `amountInput.value` read (**Recommended / Finding 3** — `resultSnapshot` is already constructed and frozen earlier in the same `try` block at this point, with an identical value).
3. Confirm by inspection that this insertion point cannot be reached from the validation-failure branch (lines 265-268, `return`s before the `try`) or from the `catch` block (lines 294-296) — i.e., `addHistoryRecord`/`renderHistory` are only ever called from true success.
4. Confirm `addHistoryRecord` cannot itself throw past this point (guaranteed by Task 1's internal try/catch) — this call must never introduce a new way for the outer `catch` to misfire on an otherwise-successful conversion (Risk 1).

**Files Modified:**
- `script.js` — insert 7 new lines inside the existing submit handler's `try` block, after line 293, before line 294. No existing line in the handler modified or reordered.

**Complexity:** Medium
**Risk:** High — architecture.md and design-review.md both flag this exact insertion point as the highest-regression-risk location in the entire feature (a mistake here can make a real successful conversion look like a failure to the user via the existing `catch`). Must be implemented exactly as specified above, and Task 11's regression tests for the pre-existing submit-handler behavior must pass without any assertion changes.

**Completion Criteria:**
- [ ] The inserted code appears strictly after `resultPanel.hidden = false;` and strictly before the `catch`.
- [ ] The entry object passed to `addHistoryRecord` includes `timestamp: Date.now()`.
- [ ] The entry object uses `resultSnapshot.rawAmount`, not `amountInput.value`.
- [ ] No existing statement in the submit handler is modified, removed, or reordered.
- [ ] The validation-failure `return` (line ~267) and the `catch` block (line ~295) remain completely untouched and unreachable from the new code.

**Validation:** Task 11's integration tests (AC-01, AC-02, AC-05, AC-06, AC-08, AC-09) plus the pre-existing submit-handler test (Task 2's/original test's assertions on `submittedContext`/`resultValue`/`resultPanel.hidden`) all pass unmodified.

**Traces To:**
- Requirements: FR-1, FR-3, FR-4, FR-7, NFR-1, NFR-3
- Acceptance Criteria: AC-01, AC-02, AC-05, AC-06, AC-08, AC-09
- Architecture: Integration Points → "Integration with the existing submit handler's success path"; Risk 1
- Design Review: **Required Change 1 (Finding 1)**; Recommended item (Finding 3)

---

#### Task 10: Clear History Button Wiring — Always-Enabled, No Native `disabled` (Required Change 2)
**Objective:** Wire the Clear History control to `clearHistoryStorage()`/`renderHistory()`, without ever using the native `disabled` attribute, resolving Design Review Finding 2 exactly as specified.

**Prerequisites:** Tasks 1, 6, 8 complete. Independent of Task 9 (may be done in either order relative to it, but both must be complete before Task 11).

**Work:**
1. Add `clearHistoryButton.addEventListener("click", function () { historyRecords = clearHistoryStorage(); renderHistory(); });`, placed alongside the other listener registrations (near `resetButton.addEventListener`, lines 244-253, and `helpButton.addEventListener`, lines 256-258), following the same inline-anonymous-function style.
2. Do not add any logic that sets `clearHistoryButton.disabled` anywhere in this handler or in `renderHistory()` (confirmed already by Task 6, re-confirmed here at the wiring level).
3. Do not modify `resetButton`'s existing listener (lines 244-253) in any way — no new statement is added to it, and no new reference to `historyRecords`/history functions is introduced there (FR-8/AC-10).

**Files Modified:**
- `script.js` — add 1 new listener registration (3-5 lines) near the existing `resetButton`/`helpButton` listener registrations. No existing listener modified.

**Complexity:** Low
**Risk:** Medium — low implementation complexity, but directly implements a Required Change; must be verified against both the "no `disabled`" markup assertion (Task 5) and the "Reset doesn't touch history" assertion (Task 11/AC-10).

**Completion Criteria:**
- [ ] Clicking Clear History empties `historyRecords`, clears the persisted key, and re-renders to the empty state.
- [ ] `clearHistoryButton.disabled` is never set to `true`/`false` anywhere in the codebase.
- [ ] `resetButton`'s listener (lines 244-253) is byte-identical to before this task.

**Validation:** Task 11's integration tests (AC-04, AC-10) pass; Task 5's "no `disabled`" regex assertion continues to pass.

**Traces To:**
- Requirements: FR-5, FR-8, NFR-4
- Acceptance Criteria: AC-04, AC-10
- Architecture: Integration Points → "Integration with Clear History control"
- Design Review: **Required Change 2 (Finding 2)**

---

#### Task 11: Integration Tests for Submit Hook, Clear History, Eviction, Ordering, and Non-Interference
**Objective:** Exercise the fully-wired feature end-to-end against the DOM-stub VM harness, covering every remaining AC not already covered by Tasks 2/7, and confirming zero regressions in existing submit/reset behavior.

**Prerequisites:** Tasks 8, 9, 10 complete.

**Work:**
1. Using the extended `elements` map (Task 7) plus the fake `localStorage` (Task 2), load the full `source` fresh and add/extend test cases:
   - **AC-01:** Submit one valid conversion; assert a new `<li>`-equivalent exists in `#history-list`'s rendered state, `#history-list.hidden === false`, `#history-empty-state.hidden === true`, and the fake `localStorage`'s stored value for `currency-converter:history:v1` parses to an array of length 1 whose single record's fields (including a numeric `timestamp` close to `Date.now()` at test time) match the submitted values.
   - **AC-02:** Submit 6 distinct valid conversions in sequence; assert exactly 5 records remain afterward (both in rendered state and in the fake `localStorage`), and that the content corresponding to the 1st submission is no longer present.
   - **AC-05:** Snapshot `historyRecords`/fake-`localStorage` content before submitting an invalid amount (e.g., `"1.230"`, reusing the existing invalid case from the pre-existing test); submit it; assert the snapshot is unchanged (byte-for-byte / deep-equal) after.
   - **AC-06:** Submit 3 valid conversions with distinct, controlled `rawAmount`/currency values in a known order; assert the rendered order is exactly reverse-chronological (most recent first).
   - **AC-08:** Swap in a fake `localStorage` whose `getItem`/`setItem` both throw; submit one valid conversion; assert `resultPanel.hidden === false`, `resultValue`/`submittedContext` populate exactly as the pre-existing (non-history) submit test expects, and that the test itself does not observe or need to catch any exception from the `submit` call (i.e., no `assert.throws` wrapper is needed — the call must complete normally).
   - **AC-09:** After one valid submit, compare the rendered history item's displayed pair/amount text against `submittedContext.textContent`/`resultValue.textContent` for that same submission, asserting consistency (e.g., same currency codes, amount strings, and a converted-amount display consistent with `formatCurrency`'s output for that value).
   - **AC-10:** Seed 2-3 history records via prior submits; click `resetButton`; assert `amountInput`/`sourceSelect`/`targetSelect`/`resultPanel`/`submittedContext`/`resultValue` clear exactly as the pre-existing reset test already asserts, AND that `historyRecords`/fake-`localStorage` content is unchanged (deep-equal to its pre-reset snapshot).
   - **AC-04 (if not already fully covered by Task 10's own validation):** seed records, click `#clear-history`, assert empty state shown and fake `localStorage` key removed/empty.
2. Re-run the entire pre-existing "keeps each successful result's submitted context..." test unmodified and confirm it still passes against the now-fully-wired script (this is the direct regression check architecture.md calls out as the highest-risk point).

**Files Modified:**
- `tests/script.test.cjs` — add new `test(...)` blocks (or extend the existing history-focused tests from Tasks 2/7 with additional cases). No existing assertion from the original (pre-feature) test file content is modified.

**Complexity:** High (most test cases, most interactions with the riskiest integration point)
**Risk:** Medium — primarily a verification task; risk is in missing an edge case, not in introducing new production-code risk.

**Completion Criteria:**
- [ ] AC-01, AC-02, AC-04, AC-05, AC-06, AC-08, AC-09, AC-10 each have at least one passing, explicit test case.
- [ ] The pre-existing submit/reset test passes with zero assertion changes.
- [ ] Full test suite (`tests/script.test.cjs` and `tests/sdlc-workflow-config.test.cjs`) passes.

**Validation:** Run full automated test suite; all green.

**Traces To:**
- Requirements: FR-1, FR-4, FR-5, FR-7, FR-8, NFR-1, NFR-3
- Acceptance Criteria: AC-01, AC-02, AC-04, AC-05, AC-06, AC-08, AC-09, AC-10
- Architecture: Acceptance Criteria Coverage table; Risk 1, Risk 2

---

### Phase 5: Full Regression & Manual Validation

#### Task 12: Full Automated Regression Suite Run
**Objective:** Confirm, as a discrete checkpoint, that the entire automated test suite (pre-existing tests + all tests added in Tasks 2, 5, 7, 11) passes together with no modifications to any pre-existing assertion.

**Prerequisites:** Tasks 1-11 complete.

**Work:**
1. Run the full test command for the repository (`tests/script.test.cjs` and `tests/sdlc-workflow-config.test.cjs`).
2. Diff `tests/script.test.cjs` against its pre-feature version (version control diff) and confirm: every change is either (a) a new `test(...)` block, (b) a new helper function, or (c) an appended assertion at the end of an existing test's body (per Tasks 5/7) — and that no pre-existing assertion line was deleted or had its expected value changed.
3. If any regression is found, return to the specific task above whose work produced it; do not patch symptoms in the test file.

**Files Modified:** None (verification-only task; may touch `tests/script.test.cjs` only if a genuine regression requires a fix traced back to a specific task).

**Complexity:** Low
**Risk:** Low (by this point; risk was addressed in Tasks 7-11 — this is confirmation, not new work).

**Completion Criteria:**
- [ ] 100% of tests pass.
- [ ] Diff review confirms no pre-existing assertion was weakened or removed.

**Validation:** Test runner output + manual diff review.

**Traces To:**
- Requirements: NFR-3
- Architecture: Risk 2

---

#### Task 13: Manual Accessibility/Keyboard Walkthrough
**Objective:** Manually confirm NFR-4 (keyboard reachability, focus visibility, non-color-only cues) for the new History section and Clear History control, in an actual browser (not the VM test harness).

**Prerequisites:** Tasks 1-12 complete.

**Work:**
1. Open `index.html` in a browser. Tab through the page and confirm the Clear History button receives visible `:focus-visible` styling and is reachable via Tab at all times — including immediately after a page load with zero history records (direct confirmation of Required Change 2's intent: the button must never be skipped by Tab).
2. Activate Clear History via keyboard (Enter/Space) when history is empty; confirm no error and no unexpected focus jump.
3. Perform 1-6 conversions via keyboard only; confirm each new record appears in the History section without requiring a page reload, and that focus remains sensible (not forcibly moved away from the form) after each submit.
4. Confirm the empty-state message and populated list are never both visible/hidden simultaneously, and that no status is conveyed by color alone.
5. Reload the page after creating history; confirm the same records render in the same order without any new conversion.
6. Record manual observations in `implementation-summary.md` (produced by the Developer during the Implementation stage) for hand-off to Code Review/Verification.

**Files Modified:** None (manual verification only).

**Complexity:** Low
**Risk:** Low

**Completion Criteria:**
- [ ] Clear History is confirmed reachable via Tab in both empty and populated states.
- [ ] No color-only status cues observed.
- [ ] Persistence-across-reload behavior visually confirmed.

**Validation:** Manual walkthrough notes recorded by the Developer.

**Traces To:**
- Requirements: NFR-4, FR-5
- Acceptance Criteria: AC-03, AC-04, AC-07
- Design Review: Required Change 2 (Finding 2) — direct manual confirmation of always-reachable behavior

---

## Task Dependencies

```
Task 1 (Component 1 functions)
  |
  v
Task 2 (Component 1 unit tests) ----------------------+
                                                        |
Task 3 (HTML markup) --> Task 4 (CSS) --> Task 5 (markup tests)
  |                                          |
  v                                          |
Task 6 (Component 2 rendering) <-------------+
  |
  v
Task 7 (DOM-stub harness extension + Component 2 tests)
  |
  v
Task 8 (page-load init call)
  |
  +--> Task 9 (submit-handler hook, Required Change 1)
  |
  +--> Task 10 (Clear History wiring, Required Change 2)
         |
         v
       Task 11 (integration tests: AC-01,02,04,05,06,08,09,10)
         |
         v
       Task 12 (full regression run)
         |
         v
       Task 13 (manual accessibility walkthrough)
```

**Parallelizable:**
- Task 3 (HTML) and Task 1/Task 2 (Component 1 + its tests) can be done in either order or concurrently — they touch disjoint code.
- Task 9 and Task 10 can be implemented in either order once Task 8 is complete (both depend only on Tasks 1/6/8, not on each other).

**Strictly Sequential (per architecture's own stated regression-risk ordering):**
- Task 1 before Task 2 (can't unit-test functions that don't exist).
- Task 6 before Task 7 (can't test rendering functions that don't exist).
- Task 7 before Task 8 (the `elements`-map/fake-`localStorage` extension must exist before the page-load call starts exercising those ids/identifier unconditionally in every DOM-stub test context).
- Task 8 before Tasks 9 and 10 (both assume `historyRecords`/`renderHistory` are already reachable from page load).
- Tasks 9 and 10 before Task 11 (integration tests need the full wiring present).
- Task 11 before Task 12 (regression run should include the new integration tests).
- Task 12 before Task 13 (don't spend manual-testing time on a build with known automated-test failures).

## Test Strategy

### Existing tests that MUST keep passing with zero assertion changes
From `tests/script.test.cjs` (pre-feature state):
1. `"validates the inclusive amount range and up to two raw fractional digits"` — no-DOM, unaffected by any task (Component 1 is declared before the DOM block and `validateAmount` is untouched).
2. `"keeps each successful result's submitted context until another valid submit"` — DOM-stub; its **harness** (`elements` map) must be extended (Task 7) to keep this test loadable once Tasks 8-10 land, but every existing `assert.equal(...)` line inside it must remain byte-identical and must keep passing with the same expected values.
3. `"stores the approved USD-base rates and calculates all 25 currency pairs"` — no-DOM, unaffected.
4. `"rejects unsupported currencies and non-finite conversion inputs"` — no-DOM, unaffected.
5. `"formats currencies in the requested locale with exactly two fraction digits"` — no-DOM, unaffected.
6. `"provides labeled semantic controls, accessible states, and a responsive layout"` — regex-based; existing `assert.match` lines unmodified; Task 5 only appends new assertions.

### New automated test cases to add (by task)
- **Task 2 (no-DOM, Component 1 pure-function tests):** round-trip read/write, FIFO cap, clear, malformed JSON, partially-malformed array, throwing `localStorage` (all four functions), missing `localStorage` global entirely, `isValidHistoryRecord` boundary cases.
- **Task 5 (markup/CSS regex):** new section/ids present; explicit `doesNotMatch` guard that `#clear-history` has no `disabled` attribute (Required Change 2 regression guard).
- **Task 7 (DOM-stub, Component 2 isolated rendering):** manually-populated array renders correctly (order, visibility toggling, content); empty array renders empty state; `formatHistoryTimestamp` locale cases (`en-US`, `de-DE`).
- **Task 11 (DOM-stub, fully-wired integration):** AC-01, AC-02, AC-04, AC-05, AC-06, AC-08, AC-09, AC-10 each get at least one explicit test case, as detailed in Task 11's Work steps; re-confirmation of the pre-existing submit/reset test against the fully-wired script.

### Test harness placement rule (per architecture's Testing approach / Risk 2)
- Component 1 (pure storage functions): tested exclusively in **no-DOM** VM contexts (`createCoreContext()`-style, extended per Task 2 with `JSON` + a fake/throwing/missing `localStorage`), never requiring `document`.
- Component 2 (rendering) and Component 3 (wiring): tested exclusively in the **DOM-stub** VM context (hand-rolled `Element`/`document.querySelector` stub, extended per Task 7 with the five new element ids and a fake `localStorage`).
- No new test framework/runner is introduced; `node:test` + `node:assert/strict` + `node:vm` only, per architecture's explicit instruction to mirror the existing two-context pattern rather than inventing a third.

### Manual tests
- **Task 13:** keyboard-only walkthrough (Clear History always focusable in both empty/populated states — direct confirmation of Required Change 2), empty-state/populated-state visual check (no color-only cues), persistence-across-reload visual check.
- **Not in this plan's scope — handed to QA/Verification (Finding 4):** screen-reader spot-check specifically for the empty→populated and populated→empty transitions. See "Handoff to QA" below.

## File / Component Impact Analysis

| File | Type | Change Magnitude | Risk | Reason |
|---|---|---|---|---|
| `index.html` | HTML | Small (~16 lines added) | Low | New `<section id="conversion-history">` block (Task 3) |
| `script.js` | JavaScript | Medium (~90-110 lines added across Tasks 1, 6, 8, 9, 10) | Medium (High specifically at Task 9's insertion point) | Component 1 storage functions; Component 2 rendering; Component 3 wiring |
| `styles.css` | CSS | Small (~40-60 lines added) | Low | New `.history-*` rule block (Task 4) |
| `tests/script.test.cjs` | Test | Medium-Large (new helpers + multiple new `test()` blocks + appended assertions across Tasks 2, 5, 7, 11) | Low-Medium | Unit tests for Component 1; harness extension (Risk 2); rendering tests; full integration tests |

**Total Files Modified:** 4
**New Files Created:** 0 (per architecture Decision 1 and NFR-2 — no new application files; only new content inside the four existing files)
**Lines Changed (Estimated):** ~230-280 across all four files.

## Risk-to-Task Mapping (carried forward from `architecture.md`)

| Architecture Risk | Description | Bound To | Must-Pass-Before |
|---|---|---|---|
| Risk 1 — internal exception escaping `addHistoryRecord`/`saveHistory` into the submit handler's `catch` | High impact if it occurred (a real success would show as a failure) | Task 1 (implementation), Task 2 (unit-test containment with throwing/missing `localStorage`) | Task 2 must pass before Task 9 begins — do not wire the submit handler to a Component 1 that hasn't been proven containment-safe in isolation. |
| Risk 2 — test-harness drift (`elements` map / missing `localStorage` global in VM contexts) | Medium probability, medium impact — existing passing test could break | Task 7 (harness extension), re-confirmed at Task 8 (first point the page-load call exercises the extended harness) | Task 7 must be complete and green before Task 8; Task 8's own completion criteria re-validates this explicitly. |
| Risk 3 — multi-tab concurrent writes (`localStorage` race) | Low probability/impact, explicitly out of scope for mitigation | No task — accepted as documented in architecture.md; not implemented or tested in this plan. | N/A (no gate). |
| Risk 4 — locale-formatting edge cases for `Intl.DateTimeFormat` | Low probability/impact | Task 7 (explicit `en-US`/`de-DE` locale test for `formatHistoryTimestamp`) | Task 7 must pass before Task 11 builds on top of rendering. |
| Risk 5 — storage quota exceeded | Very low probability/impact, same code path as write-throw | Task 1 (same try/catch as Error Scenario 2), Task 2 (throwing-`localStorage` test covers this path too — no separate quota-specific test needed) | Covered by Task 2's existing throwing-`localStorage` case. |

## Completion Conditions for the Implementation Stage (gate into Code Review)

Implementation is "done" and ready to hand off to Code Review when **all** of the following hold:

1. All 13 tasks above are complete with their individual Completion Criteria checked off.
2. Required Change 1 (timestamp) and Required Change 2 (no native `disabled`) are both implemented exactly as specified in Tasks 9 and 10, and are each covered by at least one passing automated test that would fail if the correction were reverted (Task 2/Task 11 for Required Change 1's timestamp presence; Task 5/Task 13 for Required Change 2's always-focusable behavior).
3. The full automated test suite (`tests/script.test.cjs`, `tests/sdlc-workflow-config.test.cjs`) passes with zero modifications to any pre-existing assertion (verified per Task 12).
4. No existing element id, class, attribute, function signature, or statement in `index.html`/`script.js`/`styles.css` outside the newly-added blocks has been altered (verified by diff review in Task 12).
5. No new files were created; no new external dependency, `<script src>`, or `package.json` entry was introduced (NFR-2).
6. Manual accessibility walkthrough (Task 13) has been performed and observations recorded.
7. Every row in the Requirements Traceability and Acceptance Criteria Traceability tables above has at least one task/test satisfying it, with no gaps.
8. The Developer has NOT attempted to resolve Finding 4 (aria-live transition screen-reader behavior) as part of Implementation — it is explicitly deferred to Verification per design-review.md's disposition.

If any condition above is not met, Implementation is not complete and must not proceed to Code Review.

## Handoff to QA / Verification Stage (FYI only — not a task of this plan)

Per design-review.md Finding 4 (Medium, Recommended) and its Disposition Tracking entry ("Open — carry into Verification stage test plan"), the Verification/QA stage must add manual screen-reader test cases for:
1. The empty-state → first-record transition (does assistive tech announce the first conversion reliably, given `#history-list` goes from `hidden` to visible and gains a child in the same render pass).
2. The populated → empty-state transition after Clear History (no live-region feedback currently exists for this transition, mirroring the existing Reset-button precedent; QA should confirm this is an acceptable experience or flag it for a small follow-up fix).

This plan does not implement any change for Finding 4; it is listed here only so the Implementation Plan's gate reviewer can confirm it was not silently dropped.

## Assumptions

1. **Assumption:** The Node test runner invoked by the project (`node --test` or equivalent, as already used by `tests/script.test.cjs`) supports adding arbitrary new globals (`JSON`, a fake `localStorage`) to `vm.createContext({...})` without additional configuration. **If False:** Task 2/Task 7's harness extension approach would need revision. **Validation:** Confirmed already true by inspection — `createCoreContext()` already demonstrates this pattern with `Intl`/`Number`/`Object`/`RangeError`.
2. **Assumption:** `JSON` is required to be explicitly injected into `vm.createContext` for `JSON.parse`/`JSON.stringify` calls inside Component 1 to work when running under the no-DOM `createCoreContext()`-style context, since that helper's current allow-list (`Intl`, `Number`, `Object`, `RangeError`) does not include `JSON`. **If False (i.e., if V8 context intrinsics make `JSON` available regardless):** Task 2 can skip explicitly injecting `JSON`, but injecting it anyway is harmless. **Validation:** Task 2 should test this directly as part of implementation; if `JSON` turns out to already be available without injection, no plan change is needed — just drop the redundant injection.
3. **Assumption:** The exact DOM API surface `renderHistory()`/`createHistoryListItem()` will need from the hand-rolled `Element` stub (e.g., `appendChild`, `replaceChildren`, `children`) is not fully knowable until Task 6's concrete implementation choices are made. **If False/if more surface is needed:** Task 7 extends the `Element` stub further; this is expected, normal test-harness evolution, not a plan deviation. **Validation:** Task 7's own completion criteria (tests pass) is the validation.

## Open Questions

None blocking for Implementation. The four non-blocking Open Questions from requirements.md (Q-1 through Q-4) and the one new item from architecture.md (New-Q-5) were all already resolved/accepted by design-review.md's explicit verdicts (Decision 6 accepted as documented; Q-1 concretization accepted and carried forward) and require no further action from the Implementation Planner or Developer. Finding 4 is carried to Verification, not left open for Implementation.

---

**Approval Required:** This implementation plan must be approved before the Implementation stage begins.
