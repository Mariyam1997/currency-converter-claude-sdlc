# Currency Converter — Implementation Notes

## Run metadata

- **Project:** Currency Converter
- **Run ID:** `currency-conversion-2026-11-25`
- **Stage:** Implementation
- **Status:** Complete; implementation gate passed. Stopped before Code Review as explicitly requested.
- **Inputs:** [requirements.md](./requirements.md), [architecture.md](./architecture.md), [design-review.md](./design-review.md), and [impl-plan.md](./impl-plan.md)

## T0 — Repository and toolchain reconnaissance

The workspace contained the SDLC configuration, instructions, skills, and planning artifacts only; it had no application source, package manifest, test runner configuration, or existing UI conventions. It is not a Git repository. Node.js v24.21.0 and npm 11.19.0 are installed. No Edge, Chrome, or Firefox executable was found on PATH.

Following the approved browser-native architecture, the app is a flat static page at the project root (`index.html`, `styles.css`, `script.js`). Tests use Node's built-in `node:test` runner, so no dependency or package manifest was added. The application has no backend, network calls, or persistence.

## Implemented behavior

- Five supported currencies use the approved immutable USD-base rates: USD 1.00, EUR 0.92, GBP 0.79, INR 83.10, JPY 149.50. Cross-currency results use `(amount / sourceRate) * targetRate`; same-currency results preserve the entered numeric value.
- Raw amount text is validated before numeric conversion. Accepted amounts are finite, positive, in the inclusive range 0.01–999,999,999.99, with no more than two fractional digits. `.` and `,` are accepted as decimal separators; grouping separators, exponent notation, whitespace, and malformed/non-finite text are rejected.
- Conversion occurs only on valid form submission. The swap button changes selections only. Each successful result stores a frozen snapshot of the submitted raw amount, numeric amount, currency pair, and converted value. Form edits, swaps, and invalid submissions do not replace the visible result or its submitted context.
- Results are formatted with `Intl.NumberFormat` using the browser locale and exactly two fraction digits, including JPY. The page labels rates as fixed and not live.
- Native labeled form controls, visible keyboard focus styling, an associated `role="alert"` validation message, `aria-invalid`, and a polite live result region are provided. CSS reflows the layout for narrow screens.

## Requirement and acceptance-criteria trace

| Requirements / acceptance criteria | Implementation and evidence |
|---|---|
| FR-1, FR-5, FR-6, FR-8; AC-1, AC-5, AC-6 | `script.js` holds the five approved rates, applies the USD-base formula without fees, and uses an identity path for same-currency conversion. Tests cover the rate table and all 25 currency pairs. |
| FR-2, FR-3; AC-2, AC-3, AC-11 | `validateAmount` enforces raw-text precision, positive finite values, and inclusive bounds before conversion. Invalid/non-finite input is rejected; tests cover empty, malformed, zero, negative, boundary, over-maximum, excess precision, NaN, and ±Infinity cases. |
| FR-4, FR-10; AC-4, AC-7 | Submit handler is the only conversion trigger. Swap is `type="button"` and exchanges selections only. A simulated-DOM interaction test confirms edits and swaps leave the result and context unchanged. |
| FR-7; AC-5, AC-6 | `formatCurrency` uses browser-locale `Intl.NumberFormat` with two fraction digits. Tests cover en-US, de-DE, JPY, and rounding boundary values. |
| FR-9; AC-1 | Both labeled selectors contain USD, EUR, GBP, INR, and JPY. Markup contract tests check the supported options. |
| FR-11; AC-12 | A frozen successful-submission snapshot supplies both the displayed “Submitted” context and result. The interaction test checks unchanged context after edits, swap, and an invalid submission, then checks replacement after a new successful submission. |
| NFR-1; AC-10 | Responsive CSS includes a narrow-screen breakpoint. A real viewport/browser check was unavailable. |
| NFR-2, NFR-3, NFR-4; AC-8 | Semantic form, associated labels, native keyboard-operable controls, accessible swap name, and visible focus styles. Markup tests check labels and control semantics; real keyboard/browser testing was unavailable. |
| NFR-5; AC-9 | The error is associated through `aria-describedby`, announced with `role="alert"`, and toggles `aria-invalid`; the interaction test checks invalid state and focus behavior. |

## Changed files

- `index.html` — semantic converter page and accessible form/result regions.
- `styles.css` — responsive layout, visual focus states, and mobile adjustments.
- `script.js` — rates, strict validation, conversion, formatting, submit/swap behavior, and submitted-result snapshot.
- `tests/script.test.cjs` — rate/calculation, validation, formatting, interaction, and markup contract tests.
- `docs/sdlc/currency-conversion-2026-11-25/implementation-notes.md` — this implementation handoff and evidence.
- `docs/sdlc/currency-conversion-2026-11-25/sdlc-status.md` — implementation stage status and handoff update.

## Validation evidence

- `node --test` — **passed**: 6 tests, 6 passed, 0 failed.
- `node --check script.js; if ($?) { node --check tests/script.test.cjs }` — **passed** (exit code 0).
- A Python standard-library HTML parse spot check was attempted but could not run: the `python` command resolves to a Microsoft Store app alias and returned exit code 9009. The markup contract is covered by the Node test suite instead.
- Real-browser rendering, viewport, and keyboard/assistive-technology checks were **not run** because no browser executable was available on PATH.
- `git status --short --branch` was attempted during T0 but is unavailable because the workspace is not a Git repository; consequently no Git diff/status can be reported.
- No package installation, build, or lint command was run because the project has no manifest or such configured tooling.

## Limitations and handoff

- Input accepts a period or comma as the decimal separator and rejects grouping separators. This keeps parsing explicit without applying locale-specific grouping rules; change only if a narrower input convention is subsequently approved.
- Locale-sensitive result symbols and placement vary by browser locale as intended. Rates are fixed and may become stale.
- Browser/manual responsive, keyboard, and assistive-technology checks remain for a browser-equipped verification environment.
- **Stage stop:** Implementation is complete. Code Review has not been started or performed. Verification and Pull Request stages have not been started.
