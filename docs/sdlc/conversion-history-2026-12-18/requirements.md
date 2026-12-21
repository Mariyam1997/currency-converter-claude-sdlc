# Requirements: View Recent Currency Conversions (US-002)

**Run ID:** conversion-history-2026-12-18
**Date:** 2026-12-18
**Status:** Draft

## Overview

Add a persistent "History" capability to the existing single-page currency converter. After each successful conversion, the app records the conversion (currencies, entered amount, converted amount, timestamp) and displays it in a dedicated History section, newest first, capped at the 5 most recent entries, persisted in `localStorage` across page reloads, with a user-initiated way to clear it. Failed conversions (validation errors or calculation errors) are never recorded.

## User Actors

- **End user (converter user)**: The single actor for this app. Fills in the conversion form, submits it, and now also views and optionally clears a list of their own recent conversions in the same browser.

## Goals

- Let users avoid re-entering amounts/currencies for conversions they recently performed.
- Make conversion history durable across page refreshes within the same browser (via `localStorage`), with no server/account involved.
- Keep the feature consistent with existing app conventions (vanilla JS, no new dependencies, accessible markup, graceful degradation on error).

## Scope

### In-Scope
- Recording up to 5 most recent **successful** conversions (defined precisely in FR-1).
- A dedicated, visually distinct "History" section in the UI showing: source currency, target currency, entered amount, converted amount, conversion date/time.
- Newest-first ordering of history entries.
- A user control to clear all history entries.
- Persistence of history entries in `localStorage`, scoped to this app's origin, surviving page refresh/reload and new browser sessions (until explicitly cleared or browser storage is cleared by the user/browser).
- Excluding failed conversions (validation failures or calculation errors) from history.
- Graceful behavior when `localStorage` is unavailable or throws (app must not crash; conversion feature must keep working).
- Empty-state presentation of the History section when there are zero records.
- Accessibility treatment of the new UI consistent with existing patterns in `index.html`/`styles.css` (labelled sections, visible focus states, non-color-only status cues).

### Out-of-Scope
- Editing or re-running a history entry directly from the list (e.g., "click to re-fill form") — not requested in US-002; may be a future enhancement.
- Per-currency-pair or filtered/searchable history views.
- Exporting history (CSV, print, share, etc.).
- Server-side or cross-device/account-based history sync.
- Undo for "Clear History" (no restore-after-clear capability).
- Any change to the existing Reset button's current behavior (it continues to clear only the form fields and result panel; see Assumption A-6).
- Any change to conversion calculation logic (`convertAmount`), validation logic (`validateAmount`), or existing rates.
- Internationalization/localization beyond what the app already does via `Intl.NumberFormat`/`navigator.language`.

## Functional Requirements

### FR-1: Record successful conversions only
**Description:** A conversion counts as "successful" for history purposes if and only if it reaches the existing success path in the form `submit` handler in `script.js` — i.e., `validateAmount` returns `valid: true` AND `convertAmount` returns a finite result without throwing, resulting in the result panel being shown (`resultPanel.hidden = false`) and `currentResult` being set. Any case that currently calls `showError(...)` (validation failure) or falls into the existing `catch` block (calculation error) MUST NOT produce a history record.
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-1, FR-7; AC-01, AC-05

### FR-2: Dedicated History section
**Description:** The app displays a dedicated History section, separate from the conversion form and the existing result panel, that lists recorded conversions. The section is part of the normal page flow (not hidden behind a separate page/route, and not requiring an extra click to reveal when records exist). It is present on page load (rendering from any persisted records) and updates immediately when a new successful conversion occurs or history is cleared, without requiring a page reload.
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-2

### FR-3: Record content
**Description:** Each history record displayed/stored includes: source currency (code), target currency (code), entered amount (as the user typed it, matching the existing `rawAmount` concept used for `submittedContext`), converted amount (the numeric result, displayed in the target currency's formatted form consistent with existing `formatCurrency` usage), and the date/time the conversion was performed.
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-3

### FR-4: Newest-first ordering
**Description:** History records are always displayed with the most recently created record first and the oldest last, regardless of insertion mechanism (new conversion, or re-render after reload).
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-4

### FR-5: Clear history
**Description:** The user has a clearly labelled, always-reachable control to clear all history records. Activating it removes all records from the displayed list and from persisted storage immediately; the History section then shows its empty state.
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-5

### FR-6: Persistence via localStorage
**Description:** History records are persisted using the browser's `localStorage` under a key namespaced to this app, surviving page refresh and new browser sessions on the same browser/profile/origin. On page load, the History section is rendered from whatever valid records exist in `localStorage` (if any).
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-6

### FR-7: Cap at 5 records (FIFO eviction)
**Description:** At most 5 records are retained. When a successful conversion would bring the count above 5, the oldest record is discarded so that exactly 5 (newest) records remain.
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Story FR-1, FR-2 (bullet "Store the last 5...")

### FR-8: No history mutation from Reset
**Description:** Clicking the existing Reset button continues to clear only the form fields and result panel (current behavior in `script.js`); it does not add, remove, or alter any history record.
**Actor:** End user
**Priority:** Must-Have
**Traces to:** Assumption A-6 (clarifying story is silent on this interaction)

## Non-Functional Requirements

### NFR-1: Graceful degradation when storage is unavailable
**Description:** If `localStorage` is unavailable, disabled (e.g., some private-browsing modes), full, or throws for any reason on read or write, the core conversion feature (validate/convert/display result/reset/swap/help) MUST continue to work exactly as it does today. The app MUST NOT throw an unhandled exception or show a broken UI to the user as a result of a storage failure. Any failure is handled silently from the user's perspective (no new error banners describing storage internals); engineering-level diagnostics (e.g., `console.warn`) are acceptable.
**Measurement:** Simulate `localStorage.setItem`/`getItem` throwing (e.g., via test harness or disabling storage) and verify conversion flow completes normally and no uncaught exception is thrown.

### NFR-2: No new external dependencies
**Description:** The feature is implemented in vanilla JavaScript/HTML/CSS consistent with the existing stack; no new libraries, build tools, or network calls are introduced.
**Measurement:** Code review confirms no new `<script src>` references to third-party code and no new `package.json`/bundler dependencies.

### NFR-3: Preserve existing behavior
**Description:** All existing conversion, validation, swap, reset, and help-dialog behaviors continue to function unchanged for users who never interact with History.
**Measurement:** Existing manual/automated test flows for conversion, swap, reset, and help dialog continue to pass unmodified.

### NFR-4: Accessibility consistency
**Description:** The History section and its controls (list/empty-state, Clear History control) follow the accessibility conventions already used in `index.html` (e.g., meaningful heading/labelling via `aria-labelledby` similar to `.result-panel`, visible focus outlines via the existing `:focus-visible` styles, status changes communicated via appropriate semantics rather than color alone, `role="alert"`/live-region patterns used where a state change should be announced, similar to `#amount-error`/`aria-live` on `#conversion-result`).
**Measurement:** Manual accessibility review/keyboard-only walkthrough confirms the History section and Clear History control are reachable and operable via keyboard and are announced sensibly by assistive tech; no color-only state indicators.

### NFR-5: Performance
**Description:** History read/write/render operations (list of at most 5 records) must not introduce any perceptible delay (sub-100ms) to form submission or page load, consistent with the app's current synchronous, dependency-free behavior.
**Measurement:** Manual timing/observation during verification; no network calls involved.

## User Flows

### Flow 1: Successful conversion is recorded and shown
1. User fills in a valid amount and selects source/target currencies.
2. User clicks "Convert".
3. System validates the amount (passes) and computes the result (succeeds); existing result panel is shown as today.
4. System creates a new history record (source, target, entered amount, converted amount, timestamp) and persists it to `localStorage`.
5. User sees the new record appear at the top of the History section immediately, with any existing records shifted down (6th-oldest, if present, dropped).

### Flow 2: Failed conversion is not recorded
1. User submits the form with an invalid amount (e.g., empty, out of range, malformed).
2. System shows the existing validation error message (`showError`) as today.
3. User sees the History section unchanged — no new record is added.

### Flow 3: Clear history
1. User has one or more history records visible.
2. User activates the "Clear History" control.
3. System removes all records from the displayed list and from `localStorage` immediately.
4. User sees the History section switch to its empty state.

### Flow 4: Returning user (persistence across refresh)
1. User previously performed conversions recorded in history, then reloads or revisits the page in the same browser.
2. System reads persisted records from `localStorage` on load.
3. User sees their previous history (up to 5, newest first) rendered without having performed any new conversion.

## Edge Cases

- **Zero history records (first visit, or after Clear):** History section shows an empty-state message instead of a list; the Clear History control is not presented as an active destructive action on an already-empty list (see AC-07).
- **Exactly 5 records, 6th successful conversion occurs:** Oldest record is evicted; exactly 5 remain, newest first (AC-02).
- **Same-currency conversion (source === target):** `convertAmount` returns the input amount unchanged and does not throw — this is a successful conversion per FR-1 and MUST be recorded like any other.
- **Identical repeated conversions:** Submitting the same amount/currencies twice in a row (e.g., user clicks Convert twice without changing inputs) MUST create two separate history records (no de-duplication), each with its own timestamp.
- **`localStorage` unavailable/throws on write:** Conversion still displays its result to the user; the record is simply not persisted (see NFR-1). On the next load, history reflects only whatever was previously persisted (if anything).
- **`localStorage` contains malformed/unparseable data** (e.g., corrupted by another script, manual tampering, or a future schema change): App MUST NOT crash on load; it should treat unparseable data as "no history" (safe fallback) rather than surfacing an error to the user.
- **Very large or edge-of-range amounts** (e.g., `999999999.99`): History display uses the same formatting approach as the existing result panel, so it renders consistently with what the user already saw.

## Data Requirements

- **Inputs:** The already-validated submission data available in the existing `submit` handler's success path: `rawAmount` (string, as entered), `amount` (validated number), `sourceCurrency`, `targetCurrency`, `convertedAmount` (number).
- **Outputs:** Rendered list (max 5) of history entries, newest first, each showing source currency, target currency, entered amount, formatted converted amount, and formatted conversion date/time.
- **Storage:** `localStorage`, under an app-namespaced key, storing at most 5 records as structured data (e.g., JSON array) sufficient to reconstruct all displayed fields, including a timestamp per record suitable for both ordering and display formatting.
- **Validation:** No new user-input validation is introduced by this feature; history records are only ever created from data that has already passed the existing `validateAmount`/`convertAmount` checks. Reading persisted data back must tolerate/ignore malformed entries (see Edge Cases) rather than erroring.

## Dependencies

- Existing `validateAmount` / `convertAmount` / `formatCurrency` functions and the existing form `submit` success path in `script.js` (this feature observes/extends that path; it does not change validation or conversion logic).
- Browser `localStorage` API (no server, no external API).

## Constraints

- **Technical:** Vanilla JavaScript (ES6+), HTML5, CSS3 only — no new external dependencies (per `CLAUDE.md` project conventions and NFR-2). Must work within the existing single-file `index.html`/`script.js`/`styles.css` structure unless Architecture stage determines otherwise.
- **Business:** None stated beyond the user story.
- **Timeline:** None stated.

## Assumptions

1. **A-1 (Date/time format):** The story does not specify a date/time display format. Assumption: conversion date/time is displayed using a locale-aware format via `Intl.DateTimeFormat` (date + time, short/medium style), using the same locale-detection approach already used in `formatCurrency` (`navigator.language`, with a safe fallback). **Rationale:** Keeps formatting consistent with existing code conventions and avoids inventing a new locale strategy. Flagged as Open Question Q-1 for confirmation (non-blocking).
2. **A-2 (History section placement/visibility):** The History section is part of the normal page flow within the existing converter card (e.g., after the result panel), always rendered (showing either records or an empty state), not hidden behind extra navigation or a modal. **Rationale:** Matches the story's "dedicated History section" requirement and the app's current single-screen, no-routing structure. Exact DOM placement/visual layout is left to the Architecture stage. Flagged as Open Question Q-2 (non-blocking).
3. **A-3 (No confirmation on Clear):** Clearing history is a single-step action with no confirmation dialog. **Rationale:** Consistent with the existing Reset button, which also clears data (form fields/result) with no confirmation step. Flagged as Open Question Q-3 (non-blocking).
4. **A-4 (localStorage failure handling):** On storage failure, the feature degrades silently (no persisted history, but conversion keeps working); no separate user-facing error banner is introduced for storage problems specifically. **Rationale:** The story does not request storage-error UX, and introducing one risks conflicting with the existing error-messaging pattern reserved for input validation (`#amount-error`). Flagged as Open Question Q-4 (non-blocking).
5. **A-5 (No de-duplication):** Each successful conversion is recorded as its own entry even if identical in every field to the immediately preceding one. **Rationale:** The story says "store the last 5 successful currency conversions" (by occurrence), not "store the last 5 distinct conversions."
6. **A-6 (Reset does not touch History):** The existing Reset button's behavior is unchanged by this feature and does not clear or otherwise affect history. **Rationale:** The story's FR-5 names a separate, dedicated "clear history" action; nothing in the story ties Reset to history.
7. **A-7 (Single browser/profile scope):** "Persist... using browser localStorage" is understood as being scoped per browser/profile/origin (standard `localStorage` semantics) — not synced across devices or browsers. **Rationale:** `localStorage` has no cross-device sync by definition; this is a direct reading of FR-6, not an invented behavior.
8. **A-8 (Entered amount displayed as typed):** The "entered amount" field in each history record shows the raw string the user typed (e.g., `100,50`), not a normalized/reformatted number, mirroring how the existing result panel's `submittedContext` displays `rawAmount`. **Rationale:** Consistency with existing UI text for "what was submitted."

## Acceptance Criteria

### AC-01: Save successful conversions
**Given** the user enters a valid amount and submits the conversion form
**When** validation passes and `convertAmount` returns a finite result (no exception thrown)
**Then** a new history record MUST be created containing source currency, target currency, entered amount (as typed), converted amount, and a conversion timestamp, and that record MUST appear as the first (topmost) item in the History section without a page reload, and MUST be written to `localStorage`.
**Verification:** Automated/manual test — submit a valid conversion, inspect the DOM for the new record and inspect `localStorage` for the corresponding persisted entry.

### AC-02: Limit history to 5
**Given** exactly 5 history records already exist
**When** a 6th successful conversion is submitted
**Then** the History section and `localStorage` MUST contain exactly 5 records afterward: the 5 most recent, with the single oldest previous record evicted.
**Verification:** Perform 6 successive valid conversions; assert record count stays at 5 and the content of the oldest (1st) conversion is no longer present.

### AC-03: Persist history across refresh
**Given** 1–5 history records exist and `localStorage` is available
**When** the page is reloaded (e.g., browser refresh) in the same browser
**Then** the same records, in the same newest-first order, MUST be rendered in the History section after reload, without requiring any new conversion.
**Verification:** Create records, reload the page (or re-instantiate the app against the same `localStorage`), assert rendered list matches pre-reload state.

### AC-04: Clear history
**Given** the History section currently shows 1 or more records
**When** the user activates the "Clear History" control
**Then** all records MUST be removed from the displayed list and from `localStorage` immediately (no page reload required), and the History section MUST show its empty state afterward.
**Verification:** Populate history, click/activate Clear History, assert DOM shows empty state and `localStorage` key is empty/absent for records.

### AC-05: No history record on failed conversion
**Given** the user submits the conversion form with an amount that fails `validateAmount` (e.g., empty, malformed, out of range), or with inputs that cause `convertAmount` to throw
**When** the form submit handler runs
**Then** no new history record MUST be created, and the History section and `localStorage` content MUST remain exactly as they were immediately before the submission.
**Verification:** Record history state (e.g., snapshot of `localStorage`/DOM), submit an invalid amount, assert state is byte-for-byte unchanged.

### AC-06: Newest conversion displayed first
**Given** 2 or more history records exist (from prior conversions performed at different times)
**When** the History section is rendered (on load or after a new conversion)
**Then** the record corresponding to the most recently performed conversion MUST appear first, and records MUST be in strictly descending chronological order thereafter.
**Verification:** Perform conversions in a known order, assert the DOM list order matches reverse-chronological order of actual submission.

### AC-07: Empty-state presentation
**Given** there are zero history records (first visit with no prior `localStorage` data, or immediately after Clear History)
**When** the History section is rendered
**Then** an empty-state message MUST be shown in place of a records list, and the page MUST NOT show a broken/empty list with no explanation.
**Verification:** Clear all `localStorage` (or use a fresh browser profile), load the page, assert empty-state text/element is present and no record items are rendered.

### AC-08: Graceful handling when localStorage is unavailable
**Given** `localStorage.getItem`/`setItem` is unavailable or throws (simulated failure)
**When** the user performs a valid, successful conversion
**Then** the existing conversion result MUST still display normally (unchanged from current behavior), the app MUST NOT throw an unhandled/uncaught exception, and no history record is required to persist.
**Verification:** Stub/monkey-patch `localStorage` to throw, perform a conversion, assert result panel displays correctly and no uncaught error is logged as unhandled.

### AC-09: Record field completeness and accuracy
**Given** a successful conversion with specific inputs (e.g., `100.00 USD → EUR`)
**When** the corresponding history record is rendered
**Then** the record MUST display the correct source currency code, target currency code, the amount as entered, the converted amount (consistent with the value shown in the result panel for that same conversion), and a conversion date/time.
**Verification:** Compare rendered history record fields against the values shown in the result panel immediately after the same conversion.

### AC-10: Reset does not affect history
**Given** the History section contains 1 or more records
**When** the user clicks the existing "Reset" button
**Then** the form fields and result panel MUST clear exactly as they do today, and the History section's content and order MUST remain unchanged.
**Verification:** Populate history, click Reset, assert form/result cleared and History DOM/localStorage content identical to pre-Reset state.

## Open Questions

All items below have a stated reasonable default (see Assumptions A-1 through A-4) and are **not blocking** — Architecture may proceed using these defaults. They should be confirmed with the user/stakeholder before or during Design Review so the defaults can be revised cheaply if wrong.

### Q-1: Exact date/time display format for history records
**Impact:** Affects rendering logic and any formatting helper added alongside `formatCurrency`; a later format change would require a markup/test update.
**Blocking:** No — default assumption A-1 (locale-aware `Intl.DateTimeFormat`, consistent with existing `formatCurrency` locale handling) is assumable.
**Decision Needed From:** User/Stakeholder (confirm or specify preferred format, e.g., whether seconds should be shown, 12h vs 24h, etc.).

### Q-2: Preferred placement/visual treatment of the History section
**Impact:** Affects Architecture's DOM structure and styling decisions (e.g., same card vs. new card, always-expanded vs. collapsible).
**Blocking:** No — default assumption A-2 (always-visible section within the existing converter card, after the result panel) is assumable; exact layout is an Architecture-stage decision either way.
**Decision Needed From:** User/Stakeholder (optional; Architect can also propose options for sign-off).

### Q-3: Whether "Clear History" needs a confirmation step
**Impact:** Affects whether a confirmation dialog/pattern (and its accessibility treatment) must be designed and implemented.
**Blocking:** No — default assumption A-3 (no confirmation, consistent with existing Reset button) is assumable.
**Decision Needed From:** User/Stakeholder.

### Q-4: Desired user-facing behavior when localStorage is unavailable
**Impact:** Affects whether any user-visible messaging is added for storage failures, versus fully silent degradation.
**Blocking:** No — default assumption A-4 (silent degradation, core conversion unaffected) is assumable.
**Decision Needed From:** User/Stakeholder.

## Traceability

- **User Request:** User Story US-002 "View Recent Currency Conversions" (Confluence), with functional requirements 1–7 and acceptance criteria AC-01–AC-06 as provided in the orchestration request for run `conversion-history-2026-12-18`.
- **Related Prior Work:** `docs/sdlc/reset-button-2026-12-01/` and `docs/sdlc/help-button-2026-12-01/` reviewed for artifact format/conventions only; no product decisions copied from them. Current `index.html`/`script.js`/`styles.css` inspected directly to ground this requirements document in the actual existing form-submit success path, error-handling pattern, and styling conventions (no existing `localStorage` usage or history UI found).

## Notes

- This is a net-new feature: there is currently no `localStorage` usage and no History UI anywhere in the codebase (confirmed by inspection of `index.html`, `script.js`, `styles.css`).
- The existing form `submit` handler's try/catch and `showError`/result-panel-show logic (in `script.js`) is the authoritative definition of "success" vs. "failure" for this feature (FR-1) — Architecture/Implementation should hook into that existing success path rather than re-deriving success independently, to avoid behavioral drift from the current validation/conversion logic.
