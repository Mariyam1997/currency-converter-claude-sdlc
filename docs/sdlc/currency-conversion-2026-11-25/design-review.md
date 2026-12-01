# Design Review — Currency Converter

## Review metadata

- **Project:** Currency Converter
- **Run ID:** `currency-conversion-2026-11-25`
- **Stage:** Design Review
- **Reviewer role:** Independent senior design reviewer
- **Inputs reviewed:** [requirements.md](./requirements.md), [architecture.md](./architecture.md)
- **Initial decision:** **Rejected**
- **Re-review decision:** **Approved with recommendations**
- **Post-decision disposition:** **Approved; DR-02 resolved on 2026-11-26**
- **Implementation Planning:** Updated; implementation not started

## Summary

The proposal is appropriately small for a browser-only fixed-rate converter. It maps the supported currency set and approved USD-base rates to a coherent conversion formula, separates calculation from formatting, preserves submit-driven behavior, and gives useful accessibility and test guidance.

The initial review rejected the design because decimal precision, supported input range, and non-finite handling were unspecified. The user approved explicit limits and permitted JavaScript `Number` arithmetic; the requirements and architecture were revised accordingly, resolving DR-01. The user has now also approved displaying the submitted amount and currency pair with each result, while edits and swaps do not trigger conversion. Requirements, architecture, and planning artifacts record this decision, resolving DR-02.

## Evaluation

| Area | Assessment |
|---|---|
| Requirement coverage | Strong traceability for FR-1–FR-11, NFR-1–NFR-5, and AC-1–AC-12. No major feature is omitted. |
| Component design | Clear separation among form, validation, rate table, calculation, formatting, and presentation. Boundaries are suitable for focused tests. |
| Security | Proportionate for a client-only application with no accounts, personal data, backend, or network rate source. Numeric validation and text rendering are appropriate. |
| Accessibility | Native semantic controls, labels, keyboard/focus behavior, error association, and result announcement are considered. Concrete behavior should be verified in implementation. |
| Maintainability | A small browser-native proposal with no unnecessary runtime services or dependencies is reasonable. The stack is explicitly provisional because the workspace has no application conventions to inspect. |
| Testability | Unit, interaction, accessibility, responsive, range, precision, finite-value, and rounding-boundary checks are outlined. |
| Performance | Expected workload is tiny: local table lookup, one arithmetic operation, and formatting on submit. No material performance concern or additional infrastructure is warranted. |
| Risk management | Stale rates, rate direction, locale-specific formatting, numeric bounds/precision, prior-result context, and absent repository conventions are acknowledged. |

## Strengths

- All supported currencies and the approved USD-base rate meanings are documented; the cross-rate formula is consistent with the table.
- Submit-driven conversion and non-submitting swap behavior are represented in both data flow and interaction testing.
- Calculation, rate data, formatting, and UI responsibilities are separated without introducing a backend or persistence contrary to scope.
- The architecture explicitly addresses two-decimal formatting even for JPY, where default currency fraction digits can differ.
- Accessibility and security guidance is proportionate to the stated application boundary.
- The test strategy covers the major requirement groups and leaves tool selection to repository-aware planning.

## Findings

### DR-01 — Blocking: Decimal precision and supported numeric range are unspecified (Resolved)

- **Severity:** High
- **Initial status:** Blocking
- **Current disposition:** Resolved
- **Affected areas:** `architecture.md` — Architecture Overview, Data Flow, Security Considerations, Testing Strategy; `requirements.md` — Unspecified details
- **Initial review evidence:** At the initial review, the conversion formula operated on a positive decimal amount while requirements specified no maximum amount or input precision. The architecture did not define representation or handling for non-finite values. This evidence describes the initial artifact version; it is superseded by the resolution below.
- **Impact:** A binary floating-point implementation can introduce precision artifacts around two-decimal rounding. Very large but syntactically valid amounts can overflow to a non-finite result; formatting that value does not make it a valid conversion. Without an explicit policy, different implementations may produce inconsistent values or display an invalid result.
- **Resolution evidence:** Requirements now specify positive finite amounts from 0.01 through 999,999,999.99 inclusive, a maximum of two fractional digits, accessible rejection of malformed/out-of-range/over-precision/NaN/Infinity inputs, permitted JavaScript `Number` arithmetic, and display rounding to exactly two decimal places. Architecture checks raw input precision before numeric coercion, enforces input constraints, rejects non-finite calculated results before formatting, and specifies tests for range, precision, non-finite values, and rounding boundaries.
- **Re-review:** The approved decisions directly address the finding and are traceable in FR-2, FR-3, FR-7, AC-2, AC-3, AC-11, the architecture validation flow, security notes, and test strategy. No blocking numeric-policy gap remains.

### DR-02 — Recommendation: Define how prior results remain understandable

- **Severity:** Medium
- **Initial status:** Non-blocking recommendation
- **Current disposition:** Resolved by approved product decision (2026-11-26)
- **Affected areas:** `architecture.md` — Data Flow, Accessibility Considerations
- **Evidence:** The architecture says to update the result only after successful submission. Thus, after a successful conversion, an invalid submission or changed selection/amount can leave the prior result visible without defining whether it represents the current form values.
- **Impact:** A user may mistake a previous conversion for the result of the current values, especially after an accessible validation error.
- **Recommended improvement:** Define a presentation policy that keeps the prior result from appearing current—for example, clear or mark it stale when the submitted values become invalid/different, or display the exact submitted amount and currency pair alongside the result. Preserve the requirement that edits and swaps do not perform a new conversion; obtain product approval if the policy changes observable UX beyond that requirement.
- **Resolution:** The user approved displaying the submitted amount and source/target currency pair alongside each result. Editing or swapping form values does not trigger a conversion or change the context of a still-visible result; a new successful submission updates both the result and its context. Requirements and architecture now specify this behavior, and the implementation plan includes corresponding interaction and acceptance checks (FR-4, FR-11, AC-4, AC-12).

## Risks

- Fixed values may not reflect current market exchange rates; this is inherent in the approved fixed-rate scope and is already documented.
- Locale-sensitive symbols and separators make exact display strings vary by browser locale; tests should assert locale behavior and numeric value rather than one universal string.
- The lack of an existing application stack means the proposed native stack still needs confirmation against repository conventions when implementation files exist.

## Recommended improvements

1. During implementation, verify the approved numeric boundaries, accessible error behavior, and submitted-result context with the tests specified in the architecture and plan.

## Review decision and gate

**Initial decision: Rejected. Re-review decision: Approved with recommendations. Current decision after the 2026-11-26 product decision: Approved.** DR-01 and DR-02 are resolved; no blocking or open design findings remain. The Design Review gate is passed.

Implementation Planning has been updated to incorporate the approved decision and unblock T5. Application implementation has not started.
