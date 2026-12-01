# Currency Conversion Requirements

## Run metadata

- **Project:** Currency Converter
- **Run ID:** `currency-conversion-2026-11-25`
- **Stage:** Requirements
- **Status:** Complete; DR-02 product decision recorded 2026-11-26
- **Source:** User story and clarifications captured on 2026-11-25; result-context policy approved on 2026-11-26

## User story

**Title:** Currency Conversion

As a user, I want to enter an amount and convert it from one currency to another, so that I can quickly determine the equivalent value in my desired currency.

## Scope

Deliver currency conversion in a responsive web application for desktop and mobile browsers. Users can select a source and target currency, enter a positive decimal amount, submit a conversion, and swap the selected currencies. Conversion uses fixed exchange rates stored in the application.

## Confirmed requirements

### Functional

- **FR-1 — Supported currencies:** The selectable source and target currencies are USD, EUR, GBP, INR, and JPY.
- **FR-2 — Amount entry:** The user can enter a positive decimal amount from 0.01 through 999,999,999.99 inclusive, with no more than two digits after the decimal point.
- **FR-3 — Validation:** Amounts must be positive, finite decimal values no greater than 999,999,999.99 and with no more than two decimal places. Missing, malformed, zero, negative, out-of-range, over-precision, NaN, or Infinity values must not produce a conversion and must result in an accessible validation error.
- **FR-4 — Submit-driven conversion:** The user submits the form to request a conversion. Editing the amount or swapping currencies does not itself submit or recalculate a conversion. A displayed result remains associated with the submitted values that produced it.
- **FR-5 — Fixed rates:** A conversion uses fixed exchange rates stored in the application. Live exchange rates are not required.
- **FR-6 — No conversion charges:** No conversion fee or markup is applied.
- **FR-7 — Result precision and formatting:** Round displayed results to exactly two decimal places using standard currency formatting for the user's browser locale.
- **FR-8 — Same-currency conversion:** When source and target currencies are the same, the conversion value remains the entered amount unchanged; display it using the same two-decimal, browser-locale currency formatting as other results.
- **FR-9 — Currency selection:** The user can select the source and target currencies from the supported currency set.
- **FR-10 — Currency swap:** The user can swap the selected source and target currencies. A conversion after a swap still requires form submission.
- **FR-11 — Submitted-result context:** Display the submitted amount and source/target currency pair alongside each conversion result so users can identify the inputs that produced it. Later edits or swaps do not change that result context; a new successful submission produces a new result and context.

### Accessibility and compatibility

- **NFR-1 — Responsive support:** The application is usable in desktop and mobile browsers.
- **NFR-2 — Keyboard access:** Interactive controls and the conversion flow are keyboard accessible.
- **NFR-3 — Semantic markup:** The interface uses semantic HTML.
- **NFR-4 — Form labels:** Every input has an associated form label.
- **NFR-5 — Accessible errors:** Validation errors are presented accessibly to users.

## Approved fixed exchange rates

The user approved the following fixed table, with USD as the base currency. Each value is the number of units of the named currency per 1 USD:

| Currency | Units per 1 USD |
|---|---:|
| USD | 1.00 |
| EUR | 0.92 |
| GBP | 0.79 |
| INR | 83.10 |
| JPY | 149.50 |

This table supersedes the earlier note that rate values were pending. It is application-stored data; it is not fetched or updated at runtime.

## Out of scope

- User accounts
- Favorites
- Conversion history
- Live exchange rates
- Backend services
- Data persistence

The submitted values shown with the current result are presentation context only; they do not add conversion-history or persistence behavior.

## Dependencies and constraints

- The project is a responsive web application intended for desktop and mobile browsers.

## Assumptions

- None. Product behavior above is based on user-confirmed answers. Unspecified behavior is not added to scope.

## Unspecified details (not additional requirements)

- The input decimal-separator convention and UI language have not been specified.
- No behavior beyond the listed user story, confirmed requirements, and explicit exclusions is implied.

## Acceptance criteria

- **AC-1:** The user can select each of USD, EUR, GBP, INR, and JPY as source and target currencies.
- **AC-2:** The user can enter a positive decimal amount in the accepted range and precision and submit it for conversion.
- **AC-3:** Submitting an empty, malformed, zero, negative, above-maximum, or more-than-two-decimal-place amount does not produce a conversion and presents an accessible error. The accepted amount range is 0.01 through 999,999,999.99 inclusive.
- **AC-11:** NaN and positive or negative Infinity are rejected and do not produce a conversion; an accessible validation error is presented.
- **AC-4:** Editing the amount or swapping currencies without submitting does not request or display a newly submitted conversion. If a previous result remains visible, its displayed submitted amount and currency pair remain the values that produced that result.
- **AC-5:** For different source and target currencies, submission uses the approved fixed in-app rate table, applies no fee or markup, and displays the result rounded to two decimals using browser-locale currency formatting.
- **AC-6:** For identical source and target currencies, submission preserves the entered numeric value without applying a conversion rate and displays it rounded to two decimals using browser-locale currency formatting.
- **AC-7:** The currency-swap control exchanges the selected source and target currencies; a conversion after swapping occurs only on form submission.
- **AC-8:** The conversion flow and its controls are keyboard accessible, use semantic HTML, and provide labels for all inputs.
- **AC-9:** Validation errors are perceivable accessibly and are associated with the relevant input or form state.
- **AC-10:** The conversion experience is usable on desktop and mobile browsers.
- **AC-12:** Each successful conversion displays the submitted amount and source/target currency pair alongside the formatted result (for example, “Submitted: 100 USD → EUR” and “Result: €92.00”). Editing or swapping the form does not trigger a conversion or change the submitted context of a still-visible result; a new successful submission updates both the result and its context.

## Approved product decision — DR-02 result freshness

- **Decision date:** 2026-11-26
- **Decision:** Display the submitted amount and currency pair alongside the result. Editing form values or swapping currencies does not trigger a conversion. A prior result may remain visible, but its submitted context must remain visible and accurate.
- **Traceability:** FR-4, FR-11, AC-4, and AC-12; this resolves DR-02 in [design-review.md](./design-review.md).

## Requirements-stage gate

- Scope, user story, functional requirements, applicable non-functional requirements, exclusions, constraints, and testable acceptance criteria are documented.
- Clarifications are resolved, including the approved fixed USD-base rate table above.
- The approved amount range, input precision, and non-finite value rejection are explicit in FR-2, FR-3, AC-3, and AC-11.
- The approved DR-02 result-context policy is explicit in FR-4, FR-11, AC-4, and AC-12.
- **Decision:** Requirements remain complete; the approved follow-up policy is recorded. No application implementation has started.
