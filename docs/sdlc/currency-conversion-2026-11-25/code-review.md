# Currency Converter — Code Review

## Review metadata

- **Project:** Currency Converter
- **Run ID:** `currency-conversion-2026-11-25`
- **Stage:** Code Review
- **Inputs:** Requirements, architecture, design review, implementation plan, implementation notes, `index.html`, `styles.css`, `script.js`, and `tests/script.test.cjs`
- **Diff limitation:** The workspace is not a Git repository. This is a **current-file implementation review against the acceptance criteria**, not an inspected Git diff; no changed-line/diff evidence can be claimed.
- **Verification status:** Verification was not run and should not start as part of this stage.

## Review decision

**Approved with recommendations.**

No unresolved blocking or high-severity implementation defect was established by the supplied current files. The implementation is consistent with the fixed-rate, submit-driven, validation, formatting, and submitted-context requirements. Browser/manual verification remains a residual recommendation because it was not available during implementation.

## Finding disposition summary

| ID | Severity | Area | Blocking? | Disposition |
|---|---|---|---|---|
| CR-01 | Low | Test coverage / accessibility | Non-blocking | Recommendation: add real-browser assistive-technology and viewport evidence |
| CR-02 | Low | Accessibility / compatibility | Non-blocking | Recommendation: test live-result announcement and keyboard behavior in target browsers |

No blocking or high-severity findings remain.

## Findings

### CR-01 — Real-browser interaction and responsive behavior are not covered by the executable suite

- **Severity:** Low
- **Area:** Test coverage, accessibility
- **Blocking:** No
- **Evidence:** The suite uses a simulated DOM element in `tests/script.test.cjs:61-136`, markup string assertions in `tests/script.test.cjs:197-217`, and CSS media-query text matching in `tests/script.test.cjs:197-217`. The implementation notes report that no browser executable was available and that real viewport and keyboard checks were not run.
- **Impact/reproduction:** The simulated DOM test verifies event logic, but it cannot detect browser layout overflow, mobile control sizing, real focus behavior, or assistive-technology announcement timing. It also does not execute `Intl.NumberFormat` with an actual browser-resolved locale because formatting tests run in Node and pass explicit locales.
- **Concrete remediation:** In a browser-equipped Verification environment, test the 320px/narrow layout, desktop layout, keyboard-only submit/swap flow, error focus and announcement, result announcement, and locale rendering. Add browser automation only if it is practical without introducing unnecessary dependencies.

### CR-02 — Live result availability depends on browser announcement behavior

- **Severity:** Low
- **Area:** Accessibility
- **Blocking:** No
- **Evidence:** The result section is hidden in `index.html:67` and has `aria-live="polite"` and `aria-atomic="true"`. The submit handler updates its text and unhides the section in `script.js:134-139`. The suite validates markup and text updates but does not perform assistive-technology announcement testing.
- **Impact/reproduction:** A screen reader may or may not announce a live region that is first populated and simultaneously revealed after an initially hidden state. If it is not announced consistently, the visible result may remain perceivable while the user receives no AT notification.
- **Concrete remediation:** Verify with at least one common screen reader/browser pairing. If necessary, keep the result region in the accessibility tree after load and populate it on success, or add a dedicated persistent status element for the success announcement without changing the submitted-result snapshot behavior.

## Area reviews

### 1. Correctness

- **Strengths:** `validateAmount` checks raw text, finiteness, positive bounds, the inclusive maximum, and two-place precision in `script.js:13-37`. The conversion formula is traced to the approved USD-base table in `script.js:3-10` and `script.js:42-57`. Same-currency handling preserves the entered numeric amount. Submit is guarded by `event.preventDefault()` and successful conversion is isolated to `script.js:107-143`; edits and swap handlers do not call conversion at `script.js:96-104`.
- **Issues:** No blocking or high-severity correctness defect was established from the supplied files.
- **Severity:** None established.
- **Disposition:** Non-blocking.

### 2. Security

- **Strengths:** The application has no network, backend, persistence, dynamic HTML insertion, or third-party runtime dependency. User-entered text is assigned through `textContent`/input properties rather than `innerHTML`; currency lookup is constrained with `Object.hasOwn` in `script.js:45-47`.
- **Issues:** No exploitable data, injection, authentication, or supply-chain risk was identified for the stated static, fixed-rate scope.
- **Severity:** None established.
- **Disposition:** Non-blocking.

### 3. Error handling

- **Strengths:** Empty, malformed, non-finite, zero, negative, out-of-range, and excess-precision inputs return explicit validation results in `script.js:18-37`. Non-finite calculation and unsupported-currency outcomes throw `RangeError` in `script.js:42-56`. Invalid submissions retain the prior result and context while presenting an associated, focused alert in `script.js:107-114` and `script.js:89-93`. The submit handler contains a conversion/formatting exception boundary at `script.js:124-143`.
- **Issues:** The catch at `script.js:141-143` intentionally replaces the underlying error with a generic message, which is appropriate for a static UI and avoids exposing implementation details.
- **Severity:** None established.
- **Disposition:** Non-blocking.

### 4. Test coverage

- **Strengths:** The suite has six top-level tests covering inclusive range/precision, snapshot context, all 25 currency pairs, unsupported/non-finite conversion inputs, locale formatting/rounding, and markup/CSS contracts (`tests/script.test.cjs:24-217`). It includes two rounding boundary values at `tests/script.test.cjs:188-189`.
- **Test-evidence claims vs actual suite:** The implementation notes claim `node --test` passed 6 tests with 6 passed and 0 failed. The supplied suite contains six `test(...)` declarations, consistent with that claim, but this Code Review did not independently execute the suite and makes no independent pass claim. The static suite and implementation-notes evidence do not replace real-browser testing.
- **Issues:** CR-01 and CR-02 describe residual real-browser coverage gaps.
- **Severity:** Low for residual coverage gaps.
- **Disposition:** Non-blocking recommendations.

### 5. Code clarity

- **Strengths:** Responsibilities are clear: frozen rate table, validation, pure conversion, locale formatting, and DOM event wiring are separately identifiable in `script.js:3-68` and `script.js:70-143`. Functions use descriptive names and the submitted snapshot is explicit at `script.js:126-139`.
- **Issues:** No material clarity defect was established. `currentResult` is only needed to construct the displayed DOM text; it is not otherwise queried, but it also clearly represents the frozen successful snapshot.
- **Severity:** None established.
- **Disposition:** Non-blocking.

### 6. DRY

- **Strengths:** `clearError` centralizes invalid-state cleanup and is reused by amount/currency edits and swap (`script.js:83-104`). Validation, conversion, formatting, and presentation are separated rather than duplicated.
- **Issues:** No material duplication defect was established.
- **Severity:** None established.
- **Disposition:** Non-blocking.

### 7. Dependency safety

- **Strengths:** No package manifest or third-party application dependency is introduced. `Intl.NumberFormat` is browser-native, and the fixed rates require no network request. The implementation notes also record that no dependency was added.
- **Issues:** No dependency-safety issue was established. `Object.hasOwn` at `script.js:45-46` assumes an ES2022-capable browser; no minimum browser-support matrix is specified, so this remains a compatibility residual rather than a dependency risk.
- **Severity:** Low residual compatibility risk.
- **Disposition:** Non-blocking recommendation.

### 8. Accessibility

- **Strengths:** Semantic form and labeled controls are present in `index.html:20-57`; the amount is associated with hint and error text in `index.html:27`. Swap has an accessible name in `index.html:46`. Error state uses `role="alert"` and `aria-invalid` in `index.html:62` and `script.js:89-93`. Visible keyboard focus is defined in `styles.css:98-102`, and invalid borders are present in `styles.css:104-106`.
- **Issues:** CR-02 is a real-browser/live-region residual. No static markup defect blocks the core keyboard or error association requirements.
- **Severity:** Low residual.
- **Disposition:** Non-blocking recommendations.

### 9. Maintainability

- **Strengths:** The browser-native implementation is small, has no build/toolchain dependency, and uses independently testable pure functions. Supported currencies and rates are centralized in `script.js:3-10`. The result snapshot gives a clear data contract for submitted-result context.
- **Issues:** No major maintainability defect was established. Browser, locale, and markup tests may need stronger automation as the app grows, but that does not block this scope.
- **Severity:** None established.
- **Disposition:** Non-blocking.

## Residual risks

- Fixed rates may become stale; this is inherent and disclosed in scope and in `index.html:73`.
- Real viewport, keyboard, screen-reader, and cross-browser behavior was not exercised in this environment.
- Locale-specific symbol placement and separators can vary; the implementation delegates this intentionally to `Intl.NumberFormat`.
- Browser support for modern JavaScript APIs is not defined by an explicit supported-browser matrix.

## Explicit stop

Code Review is complete under the state of the available current implementation files. **Stop before Verification.** Do not edit implementation files, do not change `sdlc-status.md`, and do not start another SDLC stage.
