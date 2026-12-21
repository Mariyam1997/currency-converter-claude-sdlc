# Architecture: View Recent Currency Conversions (US-002)

**Run ID:** conversion-history-2026-12-18
**Date:** 2026-12-18
**Status:** Proposed

## Overview

Add a persisted, always-visible "History" section to the existing converter card. The feature is implemented entirely inside the existing three files (`index.html`, `script.js`, `styles.css`) by adding: (1) a new `<section id="conversion-history">` placed in `index.html` immediately after the existing `.result-panel`, (2) a small set of new named functions in `script.js` for reading/writing/rendering/clearing a localStorage-backed list of at most 5 records, hooked into the single existing success path inside the `form.addEventListener("submit", ...)` handler, and (3) new CSS rules in `styles.css` that reuse the card's existing visual language (border/radius/color tokens already used by `.result-panel` and `.help-dialog`). No existing function signature, validation rule, or conversion rule changes.

## Requirements Trace

This architecture satisfies:
- FR-1: History is recorded only by hooking into the existing success path (after `resultPanel.hidden = false`), never from `showError(...)` or the `catch` block.
- FR-2: New always-visible `<section id="conversion-history">` in normal page flow, rendered on load and re-rendered synchronously after every state change.
- FR-3: Record schema captures `sourceCurrency`, `targetCurrency`, `rawAmount`, `convertedAmount`, `timestamp`; rendering reuses `formatCurrency`.
- FR-4: Records stored/rendered newest-first via `unshift` on write and direct array order on render (no sort-on-render needed, but render defensively treats array order as authoritative = newest-first).
- FR-5: A single "Clear History" button, always rendered, wired to `clearHistory()`.
- FR-6: `localStorage` key `currency-converter:history:v1`; read-on-load render call.
- FR-7: `addHistoryRecord()` enforces a 5-item cap via `slice(0, 5)` after `unshift`.
- FR-8: Reset handler is not modified; no new code path touches history from `resetButton`'s listener.
- NFR-1: All storage access wrapped in try/catch with silent fallback (empty history), `console.warn` diagnostics only.
- NFR-2: No new dependencies, no network calls, no build tooling.
- NFR-3: Existing `validateAmount`, `convertAmount`, `formatCurrency`, swap, reset, help-dialog code paths are untouched; new code only adds statements after the existing success branch and new independent listeners.
- NFR-4: History section uses `aria-labelledby`, empty state as plain text (not color-only), Clear control is a semantic labelled `<button>`, visible `:focus-visible` outline inherited from existing global rule.
- NFR-5: All operations are synchronous, in-memory array operations on at most 5 records plus one `JSON.stringify`/`localStorage.setItem` call — well under 100ms, consistent with existing synchronous code.

## Existing System Analysis

### Current Architecture

Single static page: `index.html` (markup), `script.js` (all logic, guarded by `if (typeof document !== "undefined")` so the module is also loadable under Node's `vm` module for tests without a DOM), `styles.css` (all styling). There is no routing, no build step, no persistence, and no existing `localStorage` usage anywhere in the codebase (confirmed by `Grep`/inspection).

The form `submit` listener (`script.js:260-297`) is the single authoritative "success vs failure" gate:
- Validation failure → `showError(validation.message); return;` (line 265-268) — no result recorded.
- `try` block computes `convertedAmount`, builds `resultSnapshot`, assigns `currentResult`, sets `submittedContext.textContent`, `resultValue.textContent`, and `resultPanel.hidden = false` (lines 270-293).
- Any thrown error inside the `try` is caught at line 294-296 and routed to `showError(...)` — also not a success.

### Relevant Conventions

- **File organization:** Exactly three files at repo root; CLAUDE.md explicitly lists `index.html` / `script.js` / `styles.css` as the "core files". No `tests/` changes are expected to alter this; `tests/script.test.cjs` loads `script.js` source directly via `fs.readFileSync` + `vm.runInContext`.
- **Naming conventions:** kebab-case DOM ids (`conversion-result`, `submitted-context`, `reset-converter`, `source-currency`); camelCase JS variables/functions (`validateAmount`, `resultPanel`, `clearError`); CSS classes are also kebab-case and are mostly scoped per-feature-block (`.result-panel`, `.help-dialog`, `.help-dialog-header`), with component-level block classes reused directly as selectors (no BEM `__`/`--` modifiers observed in this codebase, contrary to the generic skill example — e.g., `.reset-button`, `.convert-button`, `.swap-button` are all flat, single-purpose classes).
- **State management:** All state lives in plain top-level `let`/`const` bindings inside the `if (typeof document !== "undefined")` block (e.g., `currentResult`, `helpDialogElement`, `previouslyFocusedElement`) — no framework, no central store. Functions read/write DOM directly.
- **Testing approach:** `node:test` + `node:assert/strict` + `node:vm`. Two test styles: (a) load `script.js` into a minimal VM context (`Intl`, `Number`, `Object`, `RangeError`) with no `document` to unit-test pure functions (`validateAmount`, `convertAmount`, `formatCurrency`); (b) load it into a VM context with a hand-rolled `document.querySelector` stub returning minimal `Element`-like objects with `addEventListener`/`listeners`/`value`/`textContent`/`hidden`/`attributes`/`focus`, to drive the DOM-dependent branch and assert on element state after simulating events. A third style asserts directly on raw HTML/CSS text via regex (`assert.match(html, ...)`). This means any new DOM query (e.g., `document.querySelector("#history-list")`) must have a corresponding stub entry for existing-style tests to keep passing, and the Implementation stage should extend the stub `elements` map rather than invent a different harness.
- **Accessibility patterns already present:**
  - `.result-panel` — `aria-labelledby="result-title"` pointing at an `<h2>`, `aria-live="polite" aria-atomic="true"`, and `hidden` toggled via JS for show/hide. It is **not** a `role="alert"` region — status changes are communicated via its live-region attributes.
  - `#amount-error` — `role="alert"`, toggled via `hidden`, used for one-shot validation error announcements.
  - `.help-dialog` — native `<dialog>` with `aria-labelledby`, its own header/content structure, used for a secondary non-primary UI block appended to `document.body` lazily (created once on first open). This pattern is for a modal overlay and is **not** directly reusable for an always-visible section — History must be a plain `<section>` in normal flow, not a `<dialog>`.
  - Global `:focus-visible` outline rule applies to `button, input, select` — any new interactive control (Clear History button) automatically inherits it as long as it's a real `<button>`.

### Similar Features

- The Help button/dialog in `script.js` (`getHelpDialogHTML`, `createHelpDialog`, `openHelpDialog`/`closeHelpDialog`) shows the established pattern for adding a secondary, self-contained UI block with its own small set of functions grouped together and its own event listeners attached inline near the bottom of the `if (typeof document !== "undefined")` block — History will follow this same "cohesive block of functions + listeners, inline in the same file" shape, not a `<dialog>` structure.
- The Reset button (`resetButton.addEventListener("click", ...)`, lines 244-253) shows the established pattern for a destructive, confirmation-less, single-click action that directly mutates visible state — this is the template for "Clear History" (FR-5/A-3), not a new confirmation pattern.
- `resultValue`/`submittedContext` show the established pattern of plain-text node updates via `.textContent`, not `innerHTML`, for user-facing dynamic text where no nested markup is needed. History list items need light internal structure (multiple fields per record), so this pattern is extended (see Rendering Strategy decision) rather than reused verbatim.

## Proposed Architecture

### Component Design

#### Component 1: History data model & persistence functions
**Purpose:** Read, write, cap, and clear history records in `localStorage`, tolerating any failure or malformed data.
**Location:** `script.js`, as new top-level functions placed after `formatCurrency` and before the `if (typeof document !== "undefined")` block (so they remain testable in the no-DOM VM context the same way `validateAmount`/`convertAmount`/`formatCurrency` are — they touch only `localStorage`, `JSON`, and `Array`, not `document`).

**Responsibilities:**
- Define the storage key and max-record constant.
- Parse/validate the raw stored JSON defensively (reject anything that is not an array of well-formed records).
- Provide an in-memory-safe read (`loadHistory()`), a capped write (`saveHistory(records)`), and a single mutating helper (`addHistoryRecord(record)`), plus `clearHistoryStorage()`.
- Never throw: every `localStorage` touch and every `JSON.parse`/`JSON.stringify` call is wrapped in try/catch.

**Interface:**
```javascript
const HISTORY_STORAGE_KEY = "currency-converter:history:v1";
const HISTORY_MAX_RECORDS = 5;

// Returns a plain array (possibly empty), never throws.
function loadHistory() { /* try/catch around getItem + JSON.parse + shape validation */ }

// Persists the given array (already capped by caller), never throws.
// Returns true on success, false on failure (caller does not need the result,
// but it keeps the function testable/observable).
function saveHistory(records) { /* try/catch around JSON.stringify + setItem */ }

// Builds a record from the already-validated submission data, prepends it,
// enforces the 5-record cap, persists, and returns the new capped array
// (so the caller can render it without a second read).
function addHistoryRecord(entry) {
  // entry: { rawAmount, sourceCurrency, targetCurrency, convertedAmount }
  // returns: the new, newest-first, capped array of records (in-memory,
  // already persisted best-effort)
}

// Clears persisted history. Never throws. Returns [] for convenience.
function clearHistoryStorage() { /* try/catch around removeItem */ }

// Validates one parsed record has the expected shape/types; used by loadHistory
// to filter out malformed entries instead of rejecting the whole array.
function isValidHistoryRecord(candidate) { /* typeof checks on every field */ }
```

**Dependencies:** `localStorage`, `JSON`, `Date.now()` (for timestamp generation, called by the submit-handler integration point, not inside `addHistoryRecord`, so the function stays pure/testable — see Data Design below for where `timestamp` is produced).

#### Component 2: History rendering
**Purpose:** Render the current in-memory history array into the `#conversion-history` section (list or empty state), and format each record's amount/date for display.
**Location:** `script.js`, inside the `if (typeof document !== "undefined")` block, grouped with the other DOM-dependent helpers (near `clearError`/`showError`), queried the same way (`document.querySelector`) as every other element today.

**Responsibilities:**
- Hold the in-memory `historyRecords` array (the single source of truth for what's rendered; re-derived from `loadHistory()` on page load and kept in sync by `addHistoryRecord`/`clearHistoryStorage` return values — see Decision 2).
- Re-render the whole list on: initial page load, after a new record is added, after Clear History.
- Format each record's date/time via a new `formatHistoryTimestamp(timestampMs, locale)` helper that mirrors `formatCurrency`'s locale-detection pattern.
- Toggle empty-state vs. list visibility without removing either element from the DOM (consistent with `[hidden]` convention already used for `resultPanel`/`amount-error`).

**Interface:**
```javascript
// Pure-ish formatting helper, mirrors formatCurrency's locale pattern.
function formatHistoryTimestamp(timestampMs, locale) {
  const formatLocale = locale ||
    (typeof navigator !== "undefined" ? (navigator.language || undefined) : undefined);
  return new Intl.DateTimeFormat(formatLocale, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(timestampMs);
}

// Renders historyRecords into #history-list / #history-empty-state and
// toggles the Clear History button's disabled state. No parameters;
// reads the shared historyRecords variable. Never throws (DOM-only ops).
function renderHistory() { /* builds DOM nodes per record, no innerHTML of user data */ }

// Builds one <li> for a single record using createElement/textContent
// (never innerHTML) to avoid any markup-injection surface from rawAmount.
function createHistoryListItem(record) { /* returns an <li> element */ }
```

**Dependencies:** `formatCurrency` (reused as-is for the converted-amount display, per FR-3/AC-09 consistency requirement), `document`, `Intl.DateTimeFormat`, `navigator.language`.

#### Component 3: Integration glue (submit hook + Clear History listener)
**Purpose:** Wire Components 1 and 2 into the existing submit handler's success path and a new Clear History button, without touching any other branch.
**Location:** `script.js`, two small additions:
1. One new statement block appended at the end of the existing `try { ... }` block in the submit handler, after `resultPanel.hidden = false;` and before the closing `}` of the `try` (i.e., strictly after the existing success statements, so a future throw inside this block cannot be introduced accidentally ahead of the existing success UI update — see Integration Points below for exact anchor).
2. A new `clearHistoryButton.addEventListener("click", function () { ... })`, added alongside the other listener registrations (near `resetButton.addEventListener`).

**Interface:** No new exported interface; this is wiring, not a reusable function, consistent with how the existing submit/reset/swap listeners are written inline.

**Dependencies:** Components 1 and 2; existing `resultSnapshot`/`convertedAmount`/`sourceCurrency`/`targetCurrency`/`amountInput.value` already computed in the submit handler.

### Data Design

#### Data Structure 1: History record (in-memory and persisted shape)
**Purpose:** Represents one successful conversion for display and storage.
**Schema:**
```javascript
{
  sourceCurrency: "USD",       // string, one of the 5 supported currency codes
  targetCurrency: "EUR",       // string, one of the 5 supported currency codes
  rawAmount: "100.50",         // string, exactly as typed (A-8) — amountInput.value at submit time
  convertedAmount: 92.46,      // number, the finite result returned by convertAmount
  timestamp: 1766059200000     // number, Date.now() epoch-ms at the moment the record is created
}
```
**Lifecycle:** Created once per successful submit (Component 3), immediately prepended to the in-memory array and persisted (Component 1), immutable thereafter; removed only by Clear History (all records) or FIFO eviction past index 4 (oldest record only). Never edited in place (no feature to re-run/edit per Out-of-Scope).
**Ownership:** Owned jointly by the in-memory `historyRecords` array (render-time source of truth) and `localStorage[HISTORY_STORAGE_KEY]` (persistence-time source of truth); Component 1's functions are the only code permitted to read/write the storage key, and `historyRecords` is only ever reassigned from their return values — no other code mutates `historyRecords` directly, avoiding the two copies drifting apart.

#### Data Structure 2: Persisted envelope
**Purpose:** The exact JSON stored under `localStorage["currency-converter:history:v1"]`.
**Schema:**
```javascript
// Stored value is a plain JSON array (no wrapper object), newest-first, length <= 5:
[
  { sourceCurrency, targetCurrency, rawAmount, convertedAmount, timestamp },
  ...
]
```
**Lifecycle:** Rewritten wholesale on every `addHistoryRecord`/`clearHistoryStorage` call (no partial/patch writes — see Decision 3). Read once on page load.
**Ownership:** `localStorage`, namespaced by the `currency-converter:` prefix and a trailing `:v1` shape marker (see Decision 4 on schema versioning).

### Data Flow

```
Page load:
  loadHistory() → historyRecords (array, 0-5 valid records, malformed entries dropped)
    → renderHistory() → #history-list or #history-empty-state shown

Successful conversion (inside existing submit handler's try block, after
resultPanel.hidden = false):
  { rawAmount: amountInput.value, sourceCurrency, targetCurrency, convertedAmount }
    → addHistoryRecord(entry)
        → prepend to loadHistory()'s current array
        → slice(0, 5)
        → saveHistory(capped array)       [best-effort; failure is swallowed]
        → returns capped array
    → historyRecords = <returned capped array>
    → renderHistory()

Clear History click:
  clearHistoryStorage() → [] (best-effort; failure is swallowed, UI clears regardless)
    → historyRecords = []
    → renderHistory()  → #history-empty-state shown, #history-list emptied

Failed conversion (validation error or thrown calculation error):
  No call into Component 1 or 2 occurs at all. historyRecords/localStorage untouched.

Reset click:
  No call into Component 1 or 2 occurs at all. historyRecords/localStorage untouched.
```

### DOM / Markup Design

Resolves Q-2 using the stated default (A-2): the History section lives inside the existing `.converter-card`, in normal page flow, placed immediately after the existing `.result-panel` `</section>` and before `.rate-note`, so it is visible without scrolling past the card boundary and sits logically "below the latest result, above the fine print." It is **always rendered** (list or empty state) — never conditionally omitted from the DOM — consistent with FR-2's "present on page load" requirement and the existing pattern of using `hidden` rather than adding/removing elements.

```html
<section class="history-panel" id="conversion-history" aria-labelledby="history-title">
  <div class="history-header">
    <h2 id="history-title">Recent conversions</h2>
    <button
      type="button"
      id="clear-history"
      class="clear-history-button"
      aria-label="Clear conversion history">
      Clear History
    </button>
  </div>

  <p class="history-empty-state" id="history-empty-state">No conversions yet. Your 5 most recent conversions will appear here.</p>

  <ol class="history-list" id="history-list" aria-live="polite" hidden></ol>
</section>
```

Rendered `<li>` structure (built via `createHistoryListItem`, not raw HTML in `index.html`, since content is data-driven):
```html
<li class="history-item">
  <span class="history-item-pair">USD &rarr; EUR</span>
  <span class="history-item-amounts">100.50 &rarr; &euro;92.46</span>
  <time class="history-item-time" datetime="2026-12-18T14:03:00.000Z">Dec 18, 2026, 2:03 PM</time>
</li>
```

Notes on this markup:
- `<ol>` (ordered list) is used, not `<ul>`, because order is semantically meaningful (newest-first, FR-4) — this is a deliberate, minor semantic improvement consistent with "meaningful heading/labelling" in NFR-4, not a new pattern invented from nothing (ordered-list-for-ordered-data is a standard HTML semantic, not a custom convention).
- `aria-live="polite"` is placed on `#history-list` itself (not a separate wrapper) so that when a new `<li>` is added, assistive tech announces the change politely — mirroring `#conversion-result`'s `aria-live="polite"` convention, scaled down (no `aria-atomic="true"` here, since announcing just the new/changed content, not the whole 5-item list, is the better UX for a growing list; this is a minor, justified deviation — documented in Decision 6).
- Empty state (`#history-empty-state`) and the list (`#history-list`) toggle via `hidden` exactly like `resultPanel`/`amount-error` today — never both visible, never both absent.
- The Clear History button has no `disabled` requirement for correctness (clicking it when already empty is a no-op: `clearHistoryStorage()` on an empty/absent key is harmless), but Component 2 will set `clearHistoryButton.disabled = historyRecords.length === 0` as a presentation nicety addressing the edge case note in requirements.md ("Clear History control is not presented as an active destructive action on an already-empty list", AC-07's spirit) — a native `disabled` button remains keyboard-focusable-skippable per standard semantics and needs no extra ARIA.
- `<time datetime="...">` uses the ISO timestamp for machine-readability while the visible text uses the locale-formatted string from `formatHistoryTimestamp` — a standard, low-cost semantic addition, not a new pattern.

### Integration Points

#### Integration with the existing submit handler's success path
**Location:** `script.js`, inside `form.addEventListener("submit", function (event) { ... })`, specifically the `try` block (current lines ~270-293). The existing final statement of that block is `resultPanel.hidden = false;`.
**Modification Strategy:** Extend — add new statements immediately after `resultPanel.hidden = false;`, still inside the same `try`, before the closing brace. Example of the exact anchor (not final code, but the precise insertion point):
```javascript
      resultValue.textContent = "Result: " + formattedResult;
      resultPanel.hidden = false;
      // <-- new code inserted here -->
      historyRecords = addHistoryRecord({
        rawAmount: amountInput.value,
        sourceCurrency: sourceCurrency,
        targetCurrency: targetCurrency,
        convertedAmount: convertedAmount
      });
      renderHistory();
    } catch (error) {
      showError("...");
    }
```
This guarantees FR-1: only code paths that already reach `resultPanel.hidden = false` (i.e., true success) can reach the history-recording call. If `addHistoryRecord`/`saveHistory` throw internally for any reason not already caught by their own try/catch, the outer `catch (error)` would incorrectly route to `showError` for what was actually a successful conversion — so Component 1's internal try/catch coverage is a correctness requirement, not just a nicety (see Error Handling section and Risk list).
**Interface Change:** No change to `validateAmount`/`convertAmount`/`formatCurrency` signatures or behavior.
**Backward Compatibility:** Maintained — existing `tests/script.test.cjs` assertions on `submittedContext`/`resultValue`/`resultPanel.hidden` after submit are unaffected since no existing statement is modified or reordered, only appended after.

#### Integration with page load
**Location:** `script.js`, inside the `if (typeof document !== "undefined")` block, near where other one-time-on-load setup would go (there isn't an existing explicit "on load" block today — element queries at the top of the block run once as the script executes, which for a `defer` script is effectively "on DOMContentLoaded-equivalent" timing already).
**Modification Strategy:** Add a call to `historyRecords = loadHistory(); renderHistory();` once, after all element references and function declarations are in place (after the submit/reset/swap/help listeners are registered, mirroring the end of the existing file, matching where `script.js` currently ends at line 298).
**Interface Change:** None.
**Backward Compatibility:** Maintained — purely additive statement; no existing element is queried differently.

#### Integration with Clear History control
**Location:** `script.js`, new `clearHistoryButton.addEventListener("click", ...)` placed alongside `resetButton.addEventListener("click", ...)` (lines 244-253) and `helpButton.addEventListener("click", openHelpDialog)` (lines 256-258), following the same inline-anonymous-function style used by `resetButton`/`swapButton`.
**Modification Strategy:** Add — does not touch `resetButton`'s existing listener at all (FR-8/AC-10).
**Interface Change:** None.
**Backward Compatibility:** Maintained.

#### Integration with `index.html`
**Location:** After the existing `</section>` closing `.result-panel` (line 81) and before `<p class="rate-note">` (line 83).
**Modification Strategy:** Add one new `<section>` block (see DOM/Markup Design). No existing element id, class, or attribute is changed.
**Interface Change:** None.
**Backward Compatibility:** Maintained — `tests/script.test.cjs`'s regex assertions against `html` (e.g., `assert.match(html, /id="conversion-result"[^>]*aria-live="polite"/)`) are unaffected since they match existing substrings that remain unchanged; new assertions can be added for the new markup without touching old ones.

#### Integration with `styles.css`
**Location:** New rule block appended after the existing `.help-dialog` mobile media query (end of file, after line 407), following the same "components in rough order of introduction, with a comment header for distinct named blocks" convention already used for `/* Help Button */` and `/* Help Dialog */`.
**Modification Strategy:** Add only; no existing selector is edited.
**Interface Change:** None.
**Backward Compatibility:** Maintained.

### Error Handling

#### Error Scenario 1: `localStorage` throws on read (`getItem`) — e.g., disabled, SecurityError
**Detection:** `loadHistory()` wraps `localStorage.getItem` + `JSON.parse` + shape validation in a single try/catch.
**Handling:** Catch logs via `console.warn("History could not be loaded; starting with an empty history.", error)` and returns `[]`.
**User Experience:** History section renders its empty state; conversion feature is entirely unaffected (NFR-1, AC-08 — though AC-08 is framed around write failure during a conversion, the same resilience applies symmetrically to read failure on load).

#### Error Scenario 2: `localStorage` throws on write (`setItem`) — e.g., quota exceeded, private browsing
**Detection:** `saveHistory()` wraps `JSON.stringify` + `localStorage.setItem` in try/catch.
**Handling:** Catch logs via `console.warn("History could not be saved; it will not persist across reloads.", error)` and returns `false`; `addHistoryRecord` still returns the updated **in-memory** array regardless of `saveHistory`'s success, so the just-created record still renders for the current page view even though it won't survive a reload.
**User Experience:** The result panel displays normally (untouched code path); the new history entry still appears in the list for this session (best-effort in-memory display) but will not be present after a reload — this matches NFR-1's "conversion feature must keep working" and AC-08's "no history record is required to persist" without silently hiding a record the user just saw appear.

#### Error Scenario 3: Stored data is malformed/unparseable JSON, or parses to something that isn't an array of valid records
**Detection:** `loadHistory()`'s try/catch covers `JSON.parse` throwing; additionally, after a successful parse, `isValidHistoryRecord` filters the array, dropping any entry missing a required field or with a wrong type (e.g., `convertedAmount` not a finite number, `timestamp` not a number, currency fields not strings).
**Handling:** A `JSON.parse` throw results in treating the whole key as "no history" (`[]`), per the edge case in requirements.md ("treat unparseable data as no history"). A successful parse that yields a non-array, or an array with some invalid entries, results in: non-array → `[]`; array with some invalid entries → only the valid entries are kept (capped to 5, preserving stored order), since this is a strictly safer and equally simple behavior and requirements.md's own data-requirements section says reading back "must tolerate/ignore malformed entries" (plural, implying entry-level tolerance is acceptable, not only whole-array rejection).
**User Experience:** Worst case, the user sees an empty history (no crash, no visible error) — exactly the required safe fallback; best case, a partially-corrupted array still shows the entries that are intact.

#### Error Scenario 4: `localStorage` is unavailable at the binding level (e.g., `window.localStorage` getter throws, which happens in some embedded/private contexts before any method call)
**Detection:** Every access to the global `localStorage` identifier itself happens only inside the try blocks of `loadHistory`/`saveHistory`/`clearHistoryStorage` (never hoisted to a top-level `const ls = localStorage` outside a try), so a throw on merely accessing the global is caught the same way as a throw from `getItem`/`setItem`.
**Handling/User Experience:** Same as Scenarios 1/2.

### Styling Approach

New class names, added only (no existing selector edited), following the existing flat (non-BEM) naming convention observed in the codebase:

- `.history-panel` — outer `<section>`; visually similar to `.result-panel` (border, radius, padding, background) but using a slightly different accent so it's visually distinct from the result panel per FR-2 ("dedicated... separate from... the existing result panel") — e.g., reusing the `.converter-card`'s border color token rather than `.result-panel`'s blue-tinted background, so the two panels are differentiable at a glance without relying on color alone for meaning (NFR-4 — the visual distinction here is layout/labeling-based via the `<h2>`, not a required accessibility signal itself).
- `.history-header` — flex row holding the `<h2>` and the Clear History button, mirroring `.help-dialog-header`'s existing `display: flex; align-items: center; justify-content: space-between` pattern.
- `.clear-history-button` — secondary button style, reusing the existing `.reset-button` visual treatment (same border/background/color tokens) since both are secondary, non-primary actions; add a `:disabled` rule (reduced opacity, `cursor: not-allowed`) for the empty-history state.
- `.history-empty-state` — plain text styling consistent with `.field-hint`'s muted color treatment.
- `.history-list` — `list-style: none; display: grid; gap` (small vertical spacing between items), removing default `<ol>` numbering/indent since the newest-first order is already conveyed by position and the `<time>` element, not by visible ordinal numbers.
- `.history-item` — individual record row; simple bordered/divided row (e.g., `border-bottom` between items, consistent with the card's existing hairline border color `#e1e7f1`/`#c8d1df` tokens).
- `.history-item-pair`, `.history-item-amounts`, `.history-item-time` — inline text styling for the three visual groupings within a row, sized similarly to `#submitted-context` (muted, smaller) and `.result-value` (the converted amount) conventions respectively, so a history row reads consistently with how the same data reads in the result panel.

No new media query breakpoint is introduced; new rules are added inside the existing `@media (max-width: 26rem)` block only if the history row layout needs adjustment at that breakpoint (implementation-stage judgment call, low risk either way since the row is already a simple flex/grid of short text).

## Key Decisions

### Decision 1: Single-file placement (no new `.js`/`.css`/partial files)
**Decision:** All new code lives in the existing `script.js`, `index.html`, `styles.css` — no new files.

**Alternatives Considered:**
- **Option A (chosen):** Add functions/markup/styles directly into the three existing files.
  - Pros: Matches CLAUDE.md's explicit "File Organization" list; matches `tests/script.test.cjs`'s existing `fs.readFileSync(path.join(__dirname, "..", "script.js"))` loading strategy with zero test-harness changes; no new `<script>`/`<link>` tags needed.
  - Cons: `script.js` grows larger (currently ~300 lines; will grow by roughly 80-120 lines).
- **Option B:** New `history.js` module loaded via a second `<script src="history.js" defer>` tag, and/or a `history.css` partial.
  - Pros: Smaller individual files; clearer "this file is the history feature" boundary.
  - Cons: Requires a second `<script>` tag (a markup change beyond adding a section, arguably still "vanilla JS" but adds a loading-order dependency between two deferred scripts relying on DOM query timing); breaks the existing test loader's single-file assumption, requiring `tests/script.test.cjs` (or a new test file) to read and concatenate two sources into one VM context, a non-trivial test-harness change for a project whose CLAUDE.md explicitly names only `script.js` as the logic file.

**Chosen:** Option A.

**Rationale:** CLAUDE.md's File Organization section lists exactly `index.html`, `script.js`, `styles.css`, `tests/` as the project's structure, with no mention of feature-specific split files; the existing reset-button and help-button features were both added to the same three files. Growing `script.js` by ~100 lines is a low cost relative to preserving test-harness and convention consistency.

**Trade-offs Accepted:** `script.js` becomes a larger single file; if future features keep adding to it, a refactor to multiple modules may eventually be warranted, but that is out of scope for this feature.

### Decision 2: In-memory `historyRecords` as render source of truth, re-derived only from Component 1's return values
**Decision:** A single `let historyRecords` array (declared alongside `currentResult` and friends) is the only thing `renderHistory()` reads; it is only ever reassigned from `loadHistory()` (on load) or the return value of `addHistoryRecord()`/`clearHistoryStorage()` (on mutation) — `renderHistory()` itself never touches `localStorage`.

**Alternatives Considered:**
- **Option A (chosen):** Render always reads from an in-memory array kept in sync by the mutating functions' return values.
  - Pros: `renderHistory()` has no error-handling responsibility of its own (storage errors are fully contained in Component 1); matches the existing pattern where `currentResult` is the in-memory source of truth for the result panel, not a re-read from anywhere.
  - Cons: Two "sources of truth" exist in principle (memory and storage) that could in theory drift if a write silently failed — but this drift is an explicit, intentional, documented consequence of NFR-1 (in-memory display continues even when persistence fails), not a bug.
- **Option B:** `renderHistory()` calls `loadHistory()` itself every time it needs to render, so there's only one source of truth (storage).
  - Pros: Conceptually simpler single-source-of-truth model.
  - Cons: On a write failure, the just-created record would vanish immediately from the display (re-reading storage would not find it), which is a worse UX than Scenario 2's documented behavior and arguably violates the spirit of "the existing conversion result MUST still display normally" by making the sibling history UI flicker/disappear a record the user just watched appear — contradicts AC-01's "new history record... MUST appear as the first item... without a page reload" framed as an outcome of the *action*, not conditional on persistence succeeding.

**Chosen:** Option A.

**Rationale:** Decouples "did it render" from "did it persist," which is exactly what NFR-1 demands (conversion/UI must keep working even if storage fails) and avoids a confusing re-read-failure causing a visible record to disappear within the same session.

**Trade-offs Accepted:** Slightly more state to reason about (two variables: `historyRecords` and the storage key) versus a single-read model; mitigated by the strict rule that only Component 1's functions may write the storage key and only their return values may reassign `historyRecords`.

### Decision 3: Whole-array rewrite on every write (no append/patch)
**Decision:** `saveHistory(records)` always writes the full capped array; there is no incremental/append-only storage format.

**Alternatives Considered:**
- **Option A (chosen):** Whole-array JSON rewrite each time.
  - Pros: Trivial to reason about and test; matches the "at most 5 records" cap naturally (slice before save); matches NFR-5 (trivially fast at this size).
  - Cons: None material at this scale (max 5 small objects).
- **Option B:** Append-only log with client-side compaction.
  - Pros: Theoretically fewer bytes written per operation.
  - Cons: Pure overengineering for 5 records; adds complexity with no measurable benefit; rejected per architecture-design skill's "keep design minimal."

**Chosen:** Option A. **Rationale:** Simplicity and the tiny, bounded data size. **Trade-offs Accepted:** None material.

### Decision 4: localStorage key includes an explicit schema/version marker (`:v1` suffix)
**Decision:** The storage key is `currency-converter:history:v1`, not just `currency-converter:history`.

**Alternatives Considered:**
- **Option A (chosen):** Namespaced key with a trailing version segment.
  - Pros: If a future change alters the record shape (e.g., adds a field), the app can use a new key (`:v2`) and simply treat old-shape data under the old key as "not present" without needing an in-place migration function, consistent with the existing "treat malformed/unexpected data as no history" safe-fallback philosophy already required for corrupt data. Also makes the key greppable/identifiable in browser devtools as belonging to this specific shape.
  - Cons: A tiny amount of extra ceremony; if the shape never changes, the version segment is unused.
- **Option B:** No version marker, just `currency-converter:history`.
  - Pros: Marginally simpler key.
  - Cons: A future shape change would either need to write a migration function (more code than this feature's scope warrants) or silently reinterpret old-shape JSON under relaxed validation (risk of subtly wrong rendering rather than a clean "safe fallback to empty").

**Chosen:** Option A. **Rationale:** Near-zero cost now, meaningfully cheaper and safer evolution later, and it composes naturally with the already-required malformed-data tolerance (an old-shape array under a retired key is simply never read, not something that needs `isValidHistoryRecord` to detect and migrate). **Trade-offs Accepted:** None material; this is a minor proactive-but-cheap choice, not overengineering, since it reuses the same validation machinery already required for NFR-1/edge cases rather than adding new machinery.

### Decision 5: No confirmation dialog for Clear History (adopts A-3/Q-3 default as-is)
**Decision:** Clear History is a single immediate click with no confirmation step, matching the existing Reset button's immediacy.
**Rationale/Status:** Adopts requirements.md's stated default (A-3) unchanged; no architectural reason to deviate — a confirmation dialog would require either a new `<dialog>` (plausible given the existing help-dialog pattern exists) or a native `confirm()` call (discouraged as it blocks the thread and is stylistically inconsistent with the rest of the app, which has deliberately replaced native `alert`-style flows with its own `#amount-error`/`.help-dialog` patterns). This is flagged in requirements.md as non-blocking and confirmable later; Architecture does not need to build a confirmation mechanism now, but if the product decision changes before Implementation, the natural seam is wrapping the existing `clearHistoryButton` click handler's body in a new confirmation step — a small, contained change.

### Decision 6: `aria-live="polite"` without `aria-atomic="true"` on `#history-list` (deviation from `.result-panel`'s exact pattern)
**Decision:** The history list container uses `aria-live="polite"` only; `.result-panel` additionally uses `aria-atomic="true"`.

**Alternatives Considered:**
- **Option A (chosen):** `aria-live="polite"` only, so assistive tech announces just the newly added item's content as it's inserted.
  - Pros: Avoids re-announcing all 5 (up to 5) history rows every single time one new row is added, which would be a worse screen-reader experience than announcing just the new row.
  - Cons: Diverges slightly from copying `.result-panel`'s exact attribute set.
- **Option B:** Mirror `.result-panel` exactly, including `aria-atomic="true"`.
  - Pros: Perfect pattern consistency with `.result-panel`.
  - Cons: `aria-atomic="true"` on a growing list causes the entire list's text content to be re-announced on every change, which is poor UX for a 5-item list and is not what `aria-atomic` is designed for (it's designed for the result panel's single cohesive sentence, not a multi-item list).

**Chosen:** Option A, flagged here explicitly as a deliberate, minor deviation from "mirror the exact existing pattern," because blindly copying `aria-atomic="true"` here would be a worse outcome for the actual NFR-4 goal (sensible announcement to assistive tech), not a neutral stylistic choice. This is a design judgment call within Architecture's remit (NFR-4 says "follow... conventions... appropriate semantics," not "copy this exact attribname"); it does not introduce a new product requirement and is low-risk to change during Design Review if reviewers disagree.

## Quality Attributes

### Performance
**Requirements:** NFR-5 — sub-100ms, no perceptible delay.
**Approach:** All operations are synchronous array/DOM operations bounded to 5 items; one `JSON.stringify`/`setItem` call per successful conversion; one `JSON.parse`/`getItem` call on page load. No timers, no network, no layout thrashing beyond rebuilding up to 5 small `<li>` elements.
**Measurement:** Manual timing/observation during Verification stage, consistent with requirements.md's stated measurement approach (no new tooling needed).

### Security
**Requirements:** No new requirement stated beyond NFR-1/NFR-2; no auth, no server, no new external input beyond what's already validated.
**Approach:** `createHistoryListItem` builds elements via `document.createElement` + `.textContent` assignment for every data-derived field (never `innerHTML` with interpolated strings), so even if a future currency/locale change introduced unexpected characters in a formatted string, there is no markup-injection surface. Malformed/tampered `localStorage` content is treated as untrusted input and validated field-by-field before use (Scenario 3), so a manually edited `localStorage` entry cannot cause a crash or unexpected script execution (no `eval`, no `innerHTML` of stored data).
**Risks:** None material — `localStorage` is same-origin by browser design (A-7), and no new data leaves the browser.

### Accessibility
**Requirements:** NFR-4 — meaningful heading/labelling, visible focus, non-color-only status cues, appropriate live-region semantics.
**Approach:** `aria-labelledby="history-title"` on the section (mirrors `.converter-card`/`.result-panel`'s pattern); semantic `<h2>`; real `<button>` for Clear History (inherits existing global `:focus-visible` rule with no new CSS needed); `<ol>`/`<time>` semantic elements; empty-state and clear-disabled states conveyed via text/attributes, not color alone; `aria-live="polite"` on the list for new-item announcement (Decision 6).
**Testing:** Manual keyboard-only walkthrough (tab to Clear History button, activate with Enter/Space, verify focus remains sensible) and a screen-reader spot-check during Verification, consistent with requirements.md's stated manual measurement approach for NFR-4.

### Compatibility
**Requirements:** Implicit — must work in whatever browsers the existing app already targets (no explicit browser matrix stated in requirements.md or CLAUDE.md).
**Approach:** Uses only `localStorage`, `JSON`, `Intl.DateTimeFormat`, `Array.prototype` methods, and `document.createElement`/`textContent` — all broadly supported in any browser already capable of running the existing `Intl.NumberFormat`-based `formatCurrency` and native `<dialog>`-based help feature, so no new compatibility floor is introduced.
**Testing:** Same manual verification approach already used for the rest of the app (no browser matrix testing infrastructure exists today, and this feature doesn't warrant introducing one).

## Risks and Mitigation

### Risk 1: Internal exception inside `addHistoryRecord`/`saveHistory` not fully contained, bubbling into the submit handler's existing `catch`
**Probability:** Low (mitigated by design — all storage/JSON operations are wrapped in their own try/catch inside Component 1).
**Impact:** High if it happened — a successful conversion would incorrectly show the generic `showError(...)` message instead of its result, directly violating FR-1's spirit and AC-01/AC-08.
**Mitigation:** Component 1's functions are specified to never throw (every fallible operation internally try/caught); Implementation stage must unit-test `addHistoryRecord`/`saveHistory`/`loadHistory` against a stubbed `localStorage` that throws on every call (mirroring the existing `AC-08` scenario) to confirm no exception escapes, independent of/before wiring into the submit handler.

### Risk 2: Test harness drift — `tests/script.test.cjs`'s hand-rolled `Element`/`document` stub doesn't know about new elements
**Probability:** Medium — the existing DOM-dependent test (lines 61-163) builds an `elements` map keyed by selector string and will throw/return `undefined` for `document.querySelector("#history-list")` etc. unless extended.
**Impact:** Medium — new DOM-dependent code (Component 2/3) would fail when the script runs top-to-bottom under that test's VM context (e.g., `document.querySelector("#clear-history").addEventListener` would throw on `undefined`), breaking an existing, currently-passing test, violating NFR-3's "existing... test flows continue to pass unmodified" at the harness level (note: NFR-3 is about behavior, but a broken existing test file is itself a regression the Implementation/Code Review stages must avoid).
**Mitigation:** Implementation stage must extend the existing `elements` map (or add a new, separate test file following the same pattern) with stub entries for every new id (`#conversion-history`, `#history-list`, `#history-empty-state`, `#clear-history`) before/while wiring the new code, and must also stub `localStorage` (e.g., an in-memory `Map`-backed fake) in the VM context, since Node's `vm.createContext` does not provide a `localStorage` global by default — the existing two VM contexts in `tests/script.test.cjs` (`createCoreContext()` and the DOM-stub context) currently provide no `localStorage`, so any code path that references the bare `localStorage` identifier will throw `ReferenceError` unless the test explicitly adds it (or unless Component 1 guards every access, including the identifier lookup itself, inside try/catch per Error Scenario 4, which also incidentally protects against this specific `ReferenceError` in a no-`localStorage` VM context — a useful side benefit of that design choice).

### Risk 3: Multiple tabs/windows writing concurrently
**Probability:** Low for this app's realistic usage pattern, but possible (two tabs of the same page open).
**Impact:** Low — `localStorage` writes from different tabs can race (last-write-wins); a user could lose a record written by another tab if both tabs convert near-simultaneously and both call `saveHistory` with their own stale in-memory base array (each tab's `addHistoryRecord` reads via `loadHistory()` at call time, reducing but not eliminating the race window).
**Mitigation:** Out of scope to fully solve (no requirement mentions multi-tab sync, and `window.addEventListener("storage", ...)` cross-tab sync is not requested by any FR/AC); documented here as an accepted, low-impact limitation rather than silently ignored. No code change proposed for this risk.

### Risk 4: Locale-formatting edge cases for `Intl.DateTimeFormat`/`Intl.NumberFormat` (e.g., unsupported `navigator.language` value)
**Probability:** Low — mirrors the exact locale-fallback pattern `formatCurrency` already uses successfully today (undefined locale falls back to runtime default).
**Impact:** Low — at worst, a different but still valid locale format is shown; `Intl.DateTimeFormat`/`Intl.NumberFormat` do not throw for merely unusual-but-valid BCP-47 locale strings, and `navigator.language` is browser-supplied.
**Mitigation:** None beyond reusing the exact existing fallback pattern (`locale || (typeof navigator !== "undefined" ? navigator.language || undefined : undefined)`) verbatim for `formatHistoryTimestamp`, which Implementation can unit-test the same way `formatCurrency` is tested today (explicit locale cases, e.g., `en-US`, `de-DE`).

### Risk 5: Storage quota exceeded (realistically near-impossible at 5 small records, but theoretically a shared-origin quota could already be near-full from unrelated causes)
**Probability:** Very low.
**Impact:** Low — handled identically to any other `setItem` throw (Error Scenario 2); no special-case handling needed.
**Mitigation:** Already covered by the general try/catch in `saveHistory`; no additional design needed.

## Dependencies

### Existing Dependencies
- `Intl.NumberFormat` / `Intl.DateTimeFormat`: Used for currency and now date/time formatting, consistent with the existing locale-detection pattern.
- `localStorage`: Browser Web Storage API, used for the first time in this codebase, but is a standard, zero-install browser API, not an added "dependency" in the npm/library sense — consistent with NFR-2 ("no new libraries... no network calls").
- `node:test`/`node:assert/strict`/`node:vm`: Existing test tooling, reused as-is.

### New Dependencies
None. No new libraries, build tools, or network calls are introduced, per NFR-2.

## Migration/Compatibility

### Breaking Changes
None. This is a net-new, purely additive feature; no existing element, function signature, or behavior is changed (NFR-3).

### Migration Path
Not applicable — no prior history data exists anywhere (confirmed net-new feature per requirements.md Notes). The `:v1` key suffix (Decision 4) exists purely for *future* migration ease, not because any migration is needed now.

### Rollback Plan
Revert the additive changes to `index.html`/`script.js`/`styles.css` (new section/functions/styles) via normal source control revert; since nothing existing was modified in place, rollback carries no risk to the existing conversion/swap/reset/help functionality. Any already-persisted `localStorage` data under `currency-converter:history:v1` simply becomes inert/unread after rollback (harmless leftover browser storage, not a data-integrity concern for this app).

## Open Questions / Items Requiring Confirmation

The four non-blocking open questions from requirements.md (Q-1 through Q-4) are addressed as follows — Architecture adopts each stated default as-is, with one presentation-layer elaboration flagged for Design Review awareness (not a product-requirement change):

- **Q-1 (date/time format):** Default (A-1, `Intl.DateTimeFormat`, locale-aware) adopted as-is. Architecture additionally specifies the concrete style as `{ dateStyle: "medium", timeStyle: "short" }` (e.g., "Dec 18, 2026, 2:03 PM" in `en-US`) as a reasonable, unopinionated concrete choice within that default, since requirements.md left exact style (seconds? 12h/24h?) open. **This specific style choice (medium date + short time, no seconds) is a candidate for stakeholder confirmation per Q-1's own stated "Decision Needed From: User/Stakeholder"** — Architecture is not overriding Q-1, merely making it concrete enough to implement, and flags it the same way requirements.md already flagged the broader question.
- **Q-2 (placement):** Default (A-2, always-visible, within the converter card, after the result panel) adopted as-is and made concrete (exact DOM anchor specified above). No alternative is proposed — the default fits naturally without any architectural friction.
- **Q-3 (confirmation on Clear):** Default (A-3, no confirmation) adopted as-is (Decision 5).
- **Q-4 (user-facing storage-failure messaging):** Default (A-4, silent degradation) adopted as-is (Error Handling section).

Additional item newly identified by Architecture (not present in requirements.md's Q-1..Q-4), flagged for confirmation rather than decided unilaterally:

- **New-Q-5 (Decision 6 — `aria-live="polite"` without `aria-atomic`):** This is an accessibility-semantics judgment call made to better satisfy NFR-4's intent than a literal copy of `.result-panel`'s exact attributes would. It is a low-risk, easily-reversible presentation detail (a one-attribute change), not a product requirement, but is called out explicitly in case Design Review or a stakeholder prefers exact pattern mirroring over this judgment call.

No other product decisions were made by Architecture; all data-shape, cap, ordering, and eviction behavior follow FR-1 through FR-8 directly with no interpretation gaps identified.

## Files to Modify

| File | Modification Type | Complexity | Risk |
|------|------------------|------------|------|
| `index.html` | Add `<section id="conversion-history">` block (header, Clear button, empty state, list) after `.result-panel` | Low | Low |
| `script.js` | Add `HISTORY_STORAGE_KEY`/`HISTORY_MAX_RECORDS` constants; add `loadHistory`, `saveHistory`, `addHistoryRecord`, `clearHistoryStorage`, `isValidHistoryRecord` (Component 1); add `historyRecords` state, `formatHistoryTimestamp`, `renderHistory`, `createHistoryListItem` (Component 2); add submit-handler hook + Clear History listener + initial-load call (Component 3) | Medium | Low (additive only; one precise insertion point inside existing `try` block) |
| `styles.css` | Add `.history-panel`, `.history-header`, `.clear-history-button` (+ `:disabled`), `.history-empty-state`, `.history-list`, `.history-item`, `.history-item-pair`/`-amounts`/`-time` rules | Low | Low |
| `tests/script.test.cjs` | Extend existing `elements` stub map with new ids; add a `localStorage` fake to both VM contexts; add new test cases for AC-01–AC-10 | Medium | Low (additive; must not alter existing assertions) |

No other repository files require modification; `tests/sdlc-workflow-config.test.cjs` and `SDLCWorkflowConfig.json` are unaffected (this feature doesn't change the SDLC workflow itself).

## Implementation Notes

- **Suggested order:** (1) Component 1 (pure storage functions) with their own unit tests first, since they have no DOM dependency and can be verified against the no-DOM `createCoreContext()`-style VM harness extended with a fake `localStorage`; (2) `index.html` markup + `styles.css`; (3) Component 2 (rendering) wired to a manually-populated `historyRecords` to verify markup/empty-state toggling in isolation; (4) Component 3 (the submit-handler hook and Clear History listener) last, since it's the integration point with the highest regression risk to existing passing tests.
- **Tricky aspects to watch for:**
  - The insertion point inside the submit handler's `try` block must come strictly after `resultPanel.hidden = false;` and must itself never throw past Component 1's own try/catch boundary (Risk 1) — otherwise a real conversion success could be mis-reported as a failure via the existing outer `catch`.
  - `amountInput.value` must be read for `rawAmount` at the same moment the existing code already reads it for `resultSnapshot.rawAmount` (they should be identical in value) — reuse `validation` isn't available post-validation in the same form, but `resultSnapshot.rawAmount` (already computed) can be reused directly instead of re-reading `amountInput.value`, which is slightly cleaner than a second DOM read since the value is already captured in `resultSnapshot`.
  - Node's `vm.createContext` does not provide `localStorage`; Component 1 must not assume it exists (Error Scenario 4) and the test file must inject a fake into any context exercising DOM-dependent code (Risk 2).
  - Use `createElement`/`textContent` exclusively for record rendering — never template-string `innerHTML` with `rawAmount`/currency codes interpolated in, to keep the no-injection-surface property described under Security.
- **Testing approach details:** Mirror the existing test file's two-context pattern (no-DOM VM for Component 1's pure functions; DOM-stub VM for Component 2/3's wiring) rather than introducing a different test framework/runner. Each AC-01 through AC-10 maps to at least one assertion; AC-08 specifically requires a `localStorage` stub whose `getItem`/`setItem` throw, exercised against a full `submit()` simulation to confirm the result panel still populates and no uncaught exception propagates.
- **Performance:** No special guidance needed beyond what's already specified — operations are trivially fast at this data size.

## Traceability

### Requirements Coverage
- FR-1: Component 3 integration point (hook strictly after `resultPanel.hidden = false`, inside existing `try`); never reachable from `showError`/`catch`.
- FR-2: `index.html` new `<section id="conversion-history">`, always rendered; `renderHistory()` called on load and after every mutation, no reload required.
- FR-3: Record schema (Data Structure 1) carries all five fields; `createHistoryListItem` renders them using `formatCurrency` for consistency.
- FR-4: `addHistoryRecord`'s `unshift`-then-cap ordering plus render-in-array-order.
- FR-5: `#clear-history` button + `clearHistory` click handler + `clearHistoryStorage()`.
- FR-6: `HISTORY_STORAGE_KEY` under `localStorage`; `loadHistory()` call on page load.
- FR-7: `HISTORY_MAX_RECORDS = 5` enforced via `slice(0, 5)` in `addHistoryRecord`.
- FR-8: No changes to `resetButton`'s existing listener; no new code references it.
- NFR-1: Error Handling section, Scenarios 1-4; Risk 1 mitigation.
- NFR-2: Dependencies section — no additions.
- NFR-3: Integration Points section — every change is additive/appended, never replacing existing statements.
- NFR-4: DOM/Markup Design + Quality Attributes/Accessibility section.
- NFR-5: Quality Attributes/Performance section.

### Acceptance Criteria Coverage
- AC-01: Component 3 hook + `addHistoryRecord`/`saveHistory`; test plan: simulate one valid submit, assert new `<li>` + `localStorage` entry.
- AC-02: `HISTORY_MAX_RECORDS` cap in `addHistoryRecord`; test plan: simulate 6 submits, assert exactly 5 remain and the 1st is gone.
- AC-03: `loadHistory()` on page load + `renderHistory()`; test plan: pre-seed a fake `localStorage`, instantiate script in a fresh VM context, assert rendered order matches.
- AC-04: `clearHistoryStorage()` + `renderHistory()`; test plan: seed records, simulate click, assert empty state shown and storage key cleared.
- AC-05: No call into Component 1/2 on the validation-failure or catch branches; test plan: snapshot state, submit invalid amount, assert byte-identical state after.
- AC-06: Newest-first ordering (`unshift`); test plan: perform ordered submits, assert DOM order is reverse-chronological.
- AC-07: `#history-empty-state`/`#history-list` `hidden` toggling in `renderHistory()`; test plan: assert empty-state element visible and no `<li>` rendered when `historyRecords.length === 0`.
- AC-08: Error Handling Scenario 2 + Risk 1 mitigation; test plan: stub `localStorage.setItem`/`getItem` to throw, simulate a valid submit, assert result panel still populates and no uncaught exception is thrown by the test's own error listener/try-catch around `submit()`.
- AC-09: Record schema reuses `formatCurrency`/`rawAmount`/`sourceCurrency`/`targetCurrency` identical to what `resultSnapshot` already uses; test plan: compare rendered history fields to `submittedContext`/`resultValue` text after the same submit.
- AC-10: Component 3 does not touch `resetButton`'s listener; test plan: seed history, simulate reset click, assert history DOM/storage unchanged while form/result clear as before.

---

**Approval Required:** This architecture requires approval before proceeding to Design Review.
