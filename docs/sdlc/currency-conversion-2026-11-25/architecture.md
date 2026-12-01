# Currency Converter Architecture

## Run metadata

- **Project:** Currency Converter
- **Run ID:** `currency-conversion-2026-11-25`
- **Stage:** Architecture
- **Status:** Architecture revised after Design Review and DR-02 product decision; design gate passed
- **Requirements baseline:** [requirements.md](./requirements.md), including the approved USD-base rate table

## Architecture Overview

Build a small browser-only responsive web application. The interface collects the amount and currencies; a local conversion module validates values, applies the approved fixed rate table, and returns a numeric result; a presentation layer formats and displays it. No server, network rate lookup, database, account system, or persistence is needed.

The approved rate table stores units of each currency per 1 USD:

| Currency | Units per 1 USD |
|---|---:|
| USD | 1.00 |
| EUR | 0.92 |
| GBP | 0.79 |
| INR | 83.10 |
| JPY | 149.50 |

For different currencies, convert through the USD base:

`result = (amount / rate[sourceCurrency]) * rate[targetCurrency]`

For identical source and target currencies, return the entered numeric amount without applying a rate. Use JavaScript `Number` arithmetic as permitted by the approved requirements. Validate the raw entered decimal text before converting it to a `Number`, so the validator can enforce at most two fractional digits as entered (for example, reject `1.230`). Then verify that the parsed amount is finite, positive, and at most 999,999,999.99. After calculation, reject a non-finite result rather than formatting it. Round the displayed result to exactly two decimal places and format it with locale-aware currency formatting based on the browser locale.

### Architecture decisions

| Decision | Rationale and trace |
|---|---|
| Use a browser-only client with no backend or persistence. | The requested behavior is local fixed-rate conversion; backend services and persistence are explicitly out of scope. Traces to FR-5, FR-6 and the out-of-scope list. |
| Treat rates as units-per-USD constants and convert through USD. | This directly represents the approved table and supports all source/target pairs with one formula. Traces to FR-1, FR-5 and the approved rate table. |
| Keep conversion as an explicit form submission; currency swap only changes selections. | Preserves submit-driven behavior and prevents swap from silently converting. Traces to FR-4, FR-10, AC-4 and AC-7. |
| Separate conversion calculation from UI and locale formatting. | Makes arithmetic and presentation independently testable and keeps locale concerns out of conversion logic. Traces to FR-7, FR-8, AC-5 and AC-6. |
| Use JavaScript `Number` arithmetic within the approved input bounds; validate input and result finiteness, and round only for display to two fraction digits. | This follows the approved numeric policy while preventing non-finite inputs/results from being presented as valid conversions. Traces to FR-2, FR-3, FR-7, AC-3 and AC-11. |
| Store the submitted amount and currency pair with each successful result and display them alongside it. | Edits and swaps do not trigger conversion; the visible context identifies the inputs that produced a retained result. Traces to FR-4, FR-11, AC-4 and AC-12; resolves DR-02. |
| Prefer browser-native semantic markup, CSS, and JavaScript modules without a framework or runtime dependency. | The workspace has no existing application stack to preserve, and the behavior does not require a framework or service. This is a proposed minimal stack, subject to validation against repository conventions during T0. Traces to NFR-1 through NFR-5 and the out-of-scope list. |

## Component Responsibilities

| Component | Responsibility | Requirement trace |
|---|---|---|
| Conversion form | Provide labeled amount, source and target currency controls and submit action; use the supported five-currency set. | FR-1, FR-2, FR-9; AC-1, AC-2 |
| Swap control | Exchange the current source and target selections without submitting. | FR-10; AC-7 |
| Input validation | Require a finite positive decimal amount in the inclusive range 0.01–999,999,999.99 with at most two fractional digits; reject malformed and non-finite values. Expose validation failure accessibly and do not calculate for invalid input. | FR-2, FR-3; AC-2, AC-3, AC-9, AC-11 |
| Rate table module | Hold the approved immutable USD-base values; provide lookup for a supported currency. No fetch/update path. | FR-5; AC-5 |
| Conversion function | For distinct currencies, divide by the source units-per-USD rate and multiply by the target units-per-USD rate using JavaScript `Number`; for same currency, preserve numeric value. Reject non-finite calculation results and apply no fee/markup. | FR-5, FR-6, FR-8; AC-5, AC-6, AC-11 |
| Result formatter | Round the finite result for display to exactly two fraction digits, then format as the target currency using the browser locale. | FR-7, FR-8; AC-5, AC-6 |
| Result and error presentation | Render the formatted result with the submitted amount and source/target pair captured at successful submission; present validation feedback separately using semantic, accessible status/error markup. | FR-3, FR-4, FR-7, FR-11; NFR-3, NFR-5; AC-3, AC-4, AC-8, AC-9, AC-12 |
| Responsive presentation | Arrange controls and results for usable desktop and mobile browser layouts. | NFR-1; AC-10 |

## Technology Stack

No application technology stack exists in the inspected workspace; it contains the SDLC framework artifacts only. The architecture therefore proposes:

- **Markup:** Semantic HTML form controls and buttons.
- **Styling:** CSS with responsive layout rules.
- **Application logic:** Browser-native JavaScript modules.
- **Currency formatting:** `Intl.NumberFormat` using the browser's resolved locale, target currency code, and two fraction digits.
- **Runtime services:** None. No backend, network API, database, persistent browser storage, or third-party dependency is proposed.

This is a minimal, reviewable proposal rather than a discovered repository convention. Inspect the repository for application conventions and confirm or adapt this choice during T0 before implementation. No framework, bundler, or package manager is selected.

## Data Flow

1. The user enters a positive decimal amount and chooses source and target currencies from USD, EUR, GBP, INR, and JPY.
2. The browser keeps the current form selections in page state only. The swap action exchanges the two currency selections and does not submit.
3. On form submission, validation checks the raw entered decimal text before numeric coercion to enforce no more than two fractional digits as entered; it then checks that the parsed value is present, positive, finite, and no greater than 999,999,999.99. Invalid input (including malformed values, excess textual precision such as `1.230`, NaN, and Infinity) blocks calculation and is announced/presented as an accessible error.
4. For a valid submission, the conversion function reads the fixed rate values from the local rate table. It does not make a network request.
5. If currencies differ, the function calculates USD-equivalent amount as `amount / sourceRate`, then multiplies by `targetRate` using JavaScript `Number`. If currencies match, it returns the amount unchanged. If calculation yields NaN or Infinity, the result is rejected and an accessible error is shown instead of a conversion result.
6. On successful submission, retain a result snapshot containing the submitted amount, source currency, target currency, and calculated numeric result. The presentation layer formats the result as the target currency using the browser locale with exactly two fraction digits, and displays the submitted amount and currency pair alongside it (for example, “Submitted: 100 USD → EUR”; “Result: €92.00”).
7. Editing inputs or swapping currencies does not trigger a new conversion and does not alter the snapshot for a still-visible result. A new successful submission replaces the displayed result and its context. If validation fails, show the error separately; any prior result that remains visible must retain its original submitted context.

## Accessibility Considerations

- Use native form, label, input, select, and button elements with an explicit label associated with each input.
- Ensure all controls and the submit/swap flow work by keyboard and retain visible focus indicators.
- Give the swap button an accessible name that explains its action; it must not submit the form.
- Associate validation messages with the amount control and expose newly surfaced errors to assistive technology (for example, an appropriate live announcement and invalid-state association).
- Present the result in a semantic region with a meaningful accessible label; update it only after successful submission.
- Keep the submitted amount and currency pair visually and semantically associated with the result, including after form edits or swaps, so assistive-technology and sighted users can identify the conversion inputs.
- Maintain readable contrast, responsive reflow, and usable control sizing across desktop and mobile viewports.
- Trace: NFR-1 to NFR-5; AC-8 to AC-10 and AC-12.

## Security Considerations

- Conversion data is public fixed-rate data, and the application has no accounts, backend, or persistence; no credentials or personal data are required by the approved scope.
- Validate the amount at the conversion boundary even if native browser input constraints are also used; do not rely on client-side hints alone for correctness.
- Enforce the approved positive range (0.01–999,999,999.99 inclusive), maximum two fractional digits, and finite-number checks in application logic. Reject non-finite calculation results before formatting; do not treat display formatting as numeric validation.
- Treat user-entered values as numeric input, not HTML. Render errors and results as text; do not inject user input into markup or evaluate it as code.
- Keep the rate table as reviewed source-controlled constants. Avoid dynamic remote rate loading and avoid introducing dependencies without an approved need.
- If deployment infrastructure is later added, review transport security and response security headers in that deployment context; those are not application services specified by this architecture.
- Trace: FR-3, FR-5 and the explicit exclusion of backend services and persistence.

## Testing Strategy

- **Rate-table unit tests:** Assert all five approved values and USD base convention, including USD = 1.00.
- **Conversion unit tests:** Cover same-currency identity, each distinct currency pair, USD-to-currency and currency-to-USD calculations, and absence of fee/markup. Use the approved rate table as test fixtures and verify non-finite results are rejected.
- **Validation tests:** Cover missing, malformed, zero, negative, maximum accepted amount (999,999,999.99), above-maximum amount, maximum accepted input precision, more-than-two-decimal input (including trailing zeroes such as `1.230`), NaN, and positive/negative Infinity. Invalid input must not yield a conversion result or bypass accessible error handling.
- **Formatting tests:** Verify target currency code, browser-locale formatting behavior, rounding to exactly two fraction digits, and two displayed decimals including JPY per the explicit product requirement. Include rounding-boundary cases.
- **Interaction tests:** Verify submit-driven conversion, selection of all supported currencies, swap behavior, submitted amount/pair shown with each result, and that editing/swapping alone neither submits nor changes the submitted context of a still-visible result.
- **Accessibility checks:** Inspect labels, semantic structure, keyboard operation/focus, accessible error association/announcement, and result announcement.
- **Responsive checks:** Exercise the form and result at representative desktop and mobile viewport sizes.
- Select concrete test tools and commands during Implementation Planning after checking the project conventions; none are prescribed by this architecture.
- Trace: FR-1 through FR-11, NFR-1 through NFR-5, and AC-1 through AC-12.

## Risks and Trade-offs

| Risk or trade-off | Impact | Mitigation / decision |
|---|---|---|
| Fixed rates become stale and are not market/live rates. | Results can differ from current exchange markets. | Clearly describe rates as fixed in-app values if the UI presents rate context; no live-rate behavior is implied. Traces to FR-5 and out-of-scope live rates. |
| Rate-table direction may be misread. | Inverting rates can produce materially incorrect conversions. | Name the stored meaning as “units per 1 USD,” use the documented formula, and test all pairs against known values. Traces to approved rate table, AC-5. |
| Two-decimal formatting for JPY differs from customary currency formatting. | Default locale currency formatting may show zero fraction digits for JPY, conflicting with the explicit two-decimal requirement. | Force exactly two fraction digits while still using locale-aware currency formatting; include a JPY-specific formatting test. Traces to FR-7, AC-5 and user clarification. |
| Browser locale affects symbols, separators, and currency placement. | Output display varies by user's browser locale. | Use the browser's resolved locale as explicitly requested; tests should assert locale behavior rather than one globally fixed string. Traces to FR-7 and AC-5. |
| Repository has no discovered application stack or test conventions. | Proposed native stack or test tooling may need adjustment when application files are introduced. | Treat the stack as a proposal; inspect the implementation repository and resolve fit during T0 before coding. |
| Input decimal-separator convention and UI language are unspecified. | Locale-specific input parsing may need a product decision if implementation requires a precise rule. | Do not infer localized input syntax; retain the open question already recorded in requirements and raise it if it blocks robust implementation. |

## Requirement Traceability

| Requirement | Architectural support |
|---|---|
| FR-1, FR-9; AC-1 | Currency selection controls with the five supported codes |
| FR-2; AC-2 | Amount input in the conversion form |
| FR-2, FR-3; AC-2, AC-3, AC-9, AC-11 | Raw-text precision validation followed by numeric validation enforces positivity, finite values, inclusive maximum 999,999,999.99, and at most two fractional digits; accessible errors block invalid conversion |
| FR-4, FR-11; AC-4, AC-12 | Explicit submit handler; each successful result retains and displays its submitted amount and currency pair; edits and swaps neither recalculate nor change a still-visible result's context |
| FR-5; AC-5 | Local USD-base fixed-rate table and cross-rate formula |
| FR-6; AC-5 | Conversion calculation applies no fee or markup |
| FR-7; AC-5 | Finite calculation result rounded for display to exactly two fraction digits by a locale-aware target-currency formatter |
| FR-8; AC-6 | Same-currency identity path followed by the required formatter |
| FR-10; AC-7 | Swap action changes selections only; submission remains explicit |
| NFR-1; AC-10 | Responsive CSS/layout and viewport verification |
| NFR-2, NFR-3, NFR-4; AC-8 | Native semantic controls, labels, keyboard support, visible focus |
| NFR-5; AC-9 | Accessible validation state and error announcement/association |
| Approved numeric decisions; AC-3, AC-11 | Input range/precision validation and post-calculation finite-value guard |

## Readiness and stage gate

- Approved requirements and rate values have been incorporated and traced.
- This document remains an architecture proposal; confirm the native browser stack against repository conventions during Implementation Planning before implementation.
- **Architecture gate:** Architecture proposal, component boundaries, data flow, numeric validation policy, decisions, risks, and requirement traceability are documented.
- **Review history:** DR-01 is resolved by the approved range, precision, arithmetic, and non-finite handling decisions. DR-02 is resolved by the approved submitted-result context policy, recorded in requirements and `design-review.md`.
- **Design Review gate:** Passed; no unresolved blocking or non-blocking findings remain.
- **Planning handoff:** The approved result-context policy is ready for implementation planning and testing; application implementation has not started.
