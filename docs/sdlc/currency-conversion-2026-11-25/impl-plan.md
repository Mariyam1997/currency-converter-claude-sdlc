# Currency Converter Implementation Plan

## Run metadata

- **Project:** Currency Converter
- **Run ID:** `currency-conversion-2026-11-25`
- **Stage:** Implementation Planning
- **Status:** Plan updated after DR-02 decision; ready for Implementation; implementation not started
- **Requirements:** [requirements.md](./requirements.md)
- **Architecture:** [architecture.md](./architecture.md)
- **Design review:** [design-review.md](./design-review.md) — approved; DR-01 and DR-02 resolved

## Planning baseline

The approved design is a browser-only responsive application using fixed USD-base rates, positive decimal inputs from 0.01 through 999,999,999.99 with at most two fractional digits, JavaScript `Number` arithmetic, non-finite value rejection, and display rounding to exactly two decimals. Every displayed result includes the submitted amount and currency pair that produced it; edits and swaps do not trigger conversion or alter a still-visible result's submitted context (FR-4, FR-11, AC-4, AC-12).

The current workspace contains the SDLC framework and planning artifacts only; no application source files, package manifest, or test runner were found. The architecture's browser-native stack is a proposal, not an existing project convention. The first implementation task must inspect the repository again and choose/adapt paths and test commands to any project files that have since been added. Do not install dependencies unless a manifest is changed or a required validation command fails because a tool is missing.

## Work breakdown structure

```text
WBS 1.0 Repository and toolchain reconnaissance
  WBS 1.1 Conversion/rate module and unit tests
  WBS 1.2 Amount parsing/validation and unit tests
  WBS 1.3 Form controls, swap, and submit integration
  WBS 1.4 Record approved DR-02 result-context policy [complete]
  WBS 1.5 Result presentation and submitted context
  WBS 1.6 Accessibility and responsive implementation/checks
  WBS 1.7 Interaction/regression test suite
  WBS 1.8 Acceptance verification preparation and evidence
```

WBS 1.1 and 1.2 are independent after repository reconnaissance and may proceed in parallel if implementation capacity allows. All later dependencies are explicit below.

## Dependency-ordered implementation tasks

### T0 — Inspect repository conventions and establish validation approach

- **Depends on:** None.
- **Work:** Reinspect the repository for application files, project instructions, stack, module conventions, test/lint/build tools, and contribution requirements. Use existing tooling if found. If the repository remains empty of application code, confirm the proposed native HTML/CSS/JavaScript module approach before creating application structure.
- **Likely impact areas:** Existing application entry points and test configuration if present; otherwise candidate `src/` and `tests/` locations (estimates only).
- **Traceability:** Architecture Technology Stack and its explicit “proposal” caveat; workflow requirement to preserve project conventions.
- **Deliverables:** Short implementation handoff noting selected paths/stack, discovered commands, and any unresolved compatibility decision.
- **Done when:** Stack and validation commands are based on inspected repository evidence; no unrelated scaffolding or dependency is introduced.

### T1 — Implement fixed rates and pure conversion calculation

- **Depends on:** T0.
- **Work:** Add the five approved units-per-USD rate constants and a pure conversion function. Convert distinct currencies with `(amount / sourceRate) * targetRate`; preserve the numeric amount for same-currency conversion; apply no fees. Reject non-finite calculation results before formatting.
- **Likely impact areas:** Rate data and conversion module (for example `src/data/rates.*`, `src/conversion/convert.*`) and focused unit tests; paths depend on T0.
- **Traceability:** FR-1, FR-5, FR-6, FR-8; AC-1, AC-5, AC-6, AC-11; Architecture Overview, Architecture Decisions, Rate Table Module, Conversion Function.
- **Testing tasks:** Assert exact rate entries and USD base convention; test every source/target pair across five currencies, same-currency identity, USD conversions, no fee behavior, and rejection of non-finite results.
- **Deliverables:** Rate module, pure conversion module, unit tests.
- **Done when:** All 25 currency pair cases use the approved table/formula; same-currency results preserve numeric input; non-finite results cannot be returned as successful conversions.

### T2 — Implement strict amount parsing and validation

- **Depends on:** T0.
- **Work:** Validate the raw input text before `Number` coercion so the accepted lexical precision is at most two fractional digits (including rejection of `1.230`). Validate positive value, inclusive maximum `999,999,999.99`, finiteness, and malformed, NaN, or Infinity input. Return a validation result suitable for accessible UI feedback; do not convert invalid input.
- **Likely impact areas:** Input validation/parser module and unit tests (for example `src/conversion/validateAmount.*` and `tests/unit/`); paths depend on T0.
- **Traceability:** FR-2, FR-3; AC-2, AC-3, AC-9, AC-11; Architecture Input Validation and Data Flow.
- **Testing tasks:** Cover empty/malformed input, zero, negative, minimum positive amount, maximum accepted amount, above maximum, one/two/three fractional digits, trailing-zero excess precision, NaN, and positive/negative Infinity.
- **Deliverables:** Validation module, unit tests, validation result/error contract for the UI.
- **Done when:** Valid input is returned as a finite number only if every approved constraint passes; invalid values are distinguishable for accessible presentation.

### T3 — Build the conversion form and submit/swap interactions

- **Depends on:** T1 and T2.
- **Work:** Build labeled amount/source/target controls with all supported currencies, a submit control, and a swap control that exchanges selections without submitting. On submission, invoke validation first and only then conversion. Do not trigger a new conversion from edits or swap.
- **Likely impact areas:** Existing page/app entry point and styles, or new semantic HTML/CSS/JavaScript UI files as confirmed in T0.
- **Traceability:** FR-1, FR-2, FR-4, FR-9, FR-10; AC-1, AC-2, AC-4, AC-7, AC-8.
- **Deliverables:** Form interface, event wiring, swap behavior, focused interaction tests.
- **Done when:** Supported selections are available; swap changes selections only; conversion happens only on valid explicit submit; editing alone does not recalculate.

### T4 — Record approved DR-02 result-context decision **[DONE]**

- **Depends on:** Product owner decision; no predecessor implementation task.
- **Decision recorded:** On 2026-11-26, the user approved displaying the submitted amount and currency pair alongside the conversion result. Editing or swapping values does not trigger conversion; any prior result that remains visible keeps the submitted context that produced it. A new successful submission updates both result and context.
- **Traceability:** DR-02 in [design-review.md](./design-review.md); FR-4, FR-11, AC-4, and AC-12; Architecture decisions, Data Flow, and Accessibility Considerations.
- **Deliverables:** Decision recorded in requirements, architecture, design review, and this plan.
- **Status:** Complete; T5 and related interaction/verification checks are unblocked.

### T5 — Implement result formatting and submitted context

- **Depends on:** T3; T4 decision is resolved.
- **Work:** Format successful results as the target currency using the browser locale and exactly two fraction digits, including JPY. Capture the submitted amount and currency pair with the successful result and display them alongside it. Edits and swaps must not recalculate or alter a still-visible result snapshot. Keep validation errors and result state semantically distinct, and never present a non-finite result as a conversion.
- **Likely impact areas:** Result formatter, result/error UI, associated styles, and tests; exact paths follow T0.
- **Traceability:** FR-3, FR-4, FR-7, FR-8, FR-11; NFR-5; AC-3, AC-4, AC-5, AC-6, AC-9, AC-12; Architecture Result Formatter and Result/Error Presentation.
- **Testing tasks:** Locale-aware formatting, exactly two displayed decimals, rounding boundaries, JPY two-decimal display, same-currency formatting, submitted amount/pair shown with each result, and unchanged result context after edits/swaps without submission.
- **Deliverables:** Formatter/presentation updates, unit and interaction tests, accessible result/error state.
- **Done when:** Successful results follow browser-locale currency formatting with exactly two fraction digits and show the submitted amount/pair that produced them; edits/swaps do not trigger conversion or change the context of any still-visible result.

### T6 — Complete accessibility and responsive behavior

- **Depends on:** T3 and T5.
- **Work:** Verify semantic form structure, explicit labels, keyboard operation and visible focus, accessible names for swap/submit, accessible error association and announcement, meaningful result region, readable contrast, responsive reflow and usable control sizing.
- **Likely impact areas:** Form markup, styles, and focused accessibility tests/checks.
- **Traceability:** NFR-1 through NFR-5; AC-8, AC-9, AC-10; Architecture Accessibility Considerations.
- **Deliverables:** Accessibility/responsive fixes, documented manual-check results, automated accessibility checks if available in the discovered toolchain.
- **Done when:** All controls and errors/results are usable with keyboard and assistive technology, and the interface remains usable at representative desktop/mobile viewports.

### T7 — Add end-to-end interaction and regression coverage

- **Depends on:** T1, T2, T3, T5, and T6.
- **Work:** Test complete submit flows and regressions: select each currency, submit valid values, reject invalid values accessibly, swap currencies, verify no conversion occurs until submit, and confirm result/error behavior.
- **Likely impact areas:** Existing project test locations or integration/browser test files chosen in T0.
- **Traceability:** FR-1 through FR-11; NFR-1 through NFR-5; AC-1 through AC-12.
- **Deliverables:** Interaction/regression tests and test fixture data based on the approved rates.
- **Done when:** Tests exercise the user-visible acceptance criteria and pass using project-native tooling.

### T8 — Prepare acceptance verification evidence

- **Depends on:** T7 and all implementation tasks.
- **Work:** Map every acceptance criterion to automated or manual evidence. Identify exact repository-native test, lint, type-check, build, and accessibility commands discovered in T0; run the smallest applicable checks after implementation and record precise outcomes. Record unavailable checks as not run/blocked.
- **Likely impact areas:** Verification handoff/report and test evidence; no application source changes expected unless a failed check routes work back to implementation.
- **Traceability:** AC-1 through AC-12; Architecture Testing Strategy; configured Verification gate.
- **Deliverables:** Updated test/verification matrix, exact command/result evidence, known limitations for the Verification stage.
- **Done when:** Every criterion has an explicit evidence/status entry, required checks pass or blockers are documented, and no unrun check is presented as passing.

## Acceptance criteria to test/evidence matrix

| Requirement | Planned coverage | Evidence |
|---|---|---|
| AC-1 | T1, T3, T7 | Rate/select options and all source-target selection combinations |
| AC-2 | T2, T3, T7 | Valid positive decimal within range/precision converts on submit |
| AC-3 | T2, T5, T7 | Empty, malformed, zero, negative, out-of-range, excess precision rejected with accessible error |
| AC-4 | T3, T5, T7 | No conversion from edits/swaps; any visible prior result retains its accurate submitted context |
| AC-5 | T1, T5, T7 | Approved rate table/formula, no fee, exactly two decimals, browser-locale currency output |
| AC-6 | T1, T5, T7 | Same currency preserves numeric value and formats to exactly two decimals |
| AC-7 | T3, T7 | Swap exchanges selected currencies and requires subsequent submit |
| AC-8 | T3, T6, T7 | Keyboard operation, semantic markup, labels |
| AC-9 | T2, T5, T6, T7 | Error association and accessible presentation/announcement |
| AC-10 | T6, T7 | Representative desktop/mobile viewport checks |
| AC-11 | T1, T2, T7 | NaN/±Infinity input and non-finite result rejection; accessible error |
| AC-12 | T5, T7 | Submitted amount and pair display beside result; edits/swaps do not recalculate or alter the context of a still-visible result |

## Validation command plan

No application test runner or package manifest exists in the inspected workspace. Do not assume npm, a specific browser automation tool, or a framework. T0 must discover or establish the smallest project-native checks. Record the resulting exact commands in implementation/verification evidence. If a necessary tool is missing, first determine whether it is an existing declared dependency; add tooling only when a dependency manifest is deliberately changed or the validation command fails because the tool is missing.

## Blockers, dependencies, and risks

- **DR-02 decision:** Resolved by the approved result-context policy and reflected in T5 and acceptance evidence; no longer a blocker.
- **T0 prerequisite:** Confirm actual stack and test conventions before committing paths or tooling. Current workspace inspection found no application source or package manifest.
- **Input parsing uncertainty:** Decimal-separator convention is unspecified in requirements. T0/T2 must determine whether the browser input control can satisfy the strict lexical precision rule consistently. If a product-visible locale parsing rule is needed and cannot be inferred safely, obtain a decision before implementing the parser.
- **Rounding semantics:** Use the approved browser-locale formatting approach with exactly two fraction digits. Ensure tests exercise values around rounding boundaries; if a tie-breaking policy becomes a product requirement beyond the formatter behavior, raise it rather than inventing a separate calculation policy.
- **Stale fixed rates:** Rates are fixed and may not reflect live markets, as accepted in requirements and architecture; do not add rate fetching or persistence.

## Implementation readiness

The Implementation Planning artifact is complete and dependency ordered. T4 is resolved, T5 is unblocked, and the plan is suitable for the Implementation stage to begin with T0. No application implementation has begun.

## Planning-stage gate

- Tasks are ordered, dependencies and deliverables are explicit, and each task traces to requirements/architecture.
- Testing, accessibility, and verification preparation are included.
- DR-02 is resolved with an explicit user-approved policy, and T5 plus its acceptance evidence reflect that policy.
- **Decision:** Implementation Planning complete; Implementation may begin with T0. No implementation has begun in this update.
