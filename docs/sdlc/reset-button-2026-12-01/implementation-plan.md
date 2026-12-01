# Implementation Plan — Currency Converter Reset Button

## Metadata

- **Project:** Currency Converter
- **Run ID:** `reset-button-2026-12-01`
- **Stage:** Implementation Planning
- **Inputs:** [requirements.md](./requirements.md), [architecture.md](./architecture.md), [design-review.md](./design-review.md)
- **Planning decision:** **Ready** for Implementation; no unresolved planning blockers.
- **Implementation status:** Not started. This stage made no application-code changes.

## Readiness and repository evidence

- Requirements are complete, architecture is accepted, and Design Review explicitly accepted the design with no blocking findings.
- The repository is a static HTML/CSS/JavaScript application. Likely application touchpoints are `index.html`, `script.js`, and `styles.css`; existing tests are in `tests/script.test.cjs`.
- There is no `package.json`; there are no npm scripts to invoke. The existing test convention is Node's built-in test runner.
- Verified with Node `v24.21.0`: `node --test tests/*.test.cjs` passed all 15 existing tests (0 failures).
- The existing DOM test uses a lightweight fake DOM and `node:vm`; use this pattern for reset behavior rather than adding dependencies.
- Preserve the observed pre-existing untracked `.vscode/` directory and any unrelated worktree changes.

## Ordered implementation tasks

Tasks are ordered by prerequisites. The implementation agent should make only the approved reset-button changes.

| Order | Task and dependencies | Likely files / components | Traceability | Completion conditions |
|---|---|---|---|---|
| 1 | **Add the Reset control** (no prerequisite) | `index.html` | FR-1, FR-4, NFR-1; AC-1, AC-4, AC-5 | Add one visible, accessible-name button labeled “Reset” within the existing form/action layout, with `type="button"` and a stable selector for the handler/tests. Existing Convert submit and swap controls retain their semantics. |
| 2 | **Implement explicit reset-state handling** (depends on 1) | `script.js` | FR-1–FR-4; AC-1–AC-4, AC-6 | Register a dedicated click handler. Restore amount to empty and currencies to USD/EUR; invoke existing `clearError()`; clear submitted context and result text; hide result panel; clear `currentResult`. Do not submit the form or call validation/conversion as part of Reset. Keep existing submit, swap, conversion, validation, and formatting flows unchanged. |
| 3 | **Style the secondary action responsively** (depends on 1) | `styles.css` | NFR-1, NFR-2; AC-5 | Give Reset a clear secondary-action appearance consistent with existing controls; retain keyboard focus-visible styling and ensure the action layout fits the existing card and narrow viewport rules without overflow. |
| 4 | **Add reset and regression tests** (depends on 1–3) | `tests/script.test.cjs` | FR-1–FR-4, NFR-1–NFR-3; AC-1–AC-6 | Extend the existing fake DOM with the Reset control. Test the combined state reset (including validation/result cleanup), `type="button"`/accessible name, no submit or new conversion result, and unchanged Convert/swap behavior. Add focused cases as listed in the matrix below. |
| 5 | **Run project-native verification and record evidence** (depends on 4) | No additional source files; report in the implementation-stage artifact | All criteria | Run the exact test commands below and perform the stated keyboard/viewport smoke checks where a browser is available. Record results; do not claim manual checks that were not performed. |

### Dependency order

`1 → 2 → 4 → 5`; `1 → 3 → 4 → 5`. Tasks 2 and 3 are independent after task 1 and can be implemented in either order. No task requires a dependency installation or network service.

## Test and verification matrix

| Criterion | Planned check | Expected evidence |
|---|---|---|
| **FR-1 / AC-1** | In `tests/script.test.cjs`, initialize amount and supported non-default currencies, activate the registered Reset click listener, then inspect amount/source/target values. | Amount is `""`; source is `USD`; target is `EUR`. |
| **FR-2 / AC-2** | Create a visible validation error with `aria-invalid="true"` and an error message, then activate Reset. | Error is hidden and empty; amount has `aria-invalid="false"`. |
| **FR-3 / AC-3** | Start with a visible result and nonempty submitted context/result text, then activate Reset. | Both text fields are empty and the result panel is hidden; reset clears the current result snapshot as designed. |
| **FR-4 / AC-4** | Verify Reset is `type="button"`; in the fake-DOM test count form submit events and observe the result state before/after Reset. Confirm a subsequent explicit valid Convert still uses the normal submit path. | Reset causes no form submit and creates no result. A later Convert still converts; existing invalid-input behavior remains intact. |
| **NFR-1 / AC-5** | Assert the button's semantic type and accessible name in the static HTML checks. Manually tab to Reset and activate it with Enter/Space if a browser is available. | Button is discoverable by its accessible name, keyboard-operable, and has a visible focus indicator. |
| **NFR-2 / AC-5** | Inspect the action layout in a browser at desktop width and at the existing mobile breakpoint (`max-width: 26rem`), including the minimum supported page width of 320px. | Reset remains visible and operable; no horizontal overflow or overlap is introduced. |
| **NFR-3 / AC-6** | Run existing conversion-result-context, validation, swap, and conversion tests unchanged alongside reset tests. | Convert, swap, validation, formatting, and submitted-result context behavior remain as before when Reset is not used. |

### Commands

Run from the repository root, using Node.js:

```text
node --test tests/script.test.cjs
node --test tests/*.test.cjs
```

The second command is the full repository test suite and was verified as passing before implementation. There is no package manifest or project-defined build/lint command. No browser automation runner is present in the inspected repository; the keyboard and responsive checks above are manual checks, not assumed automated coverage.

## Risks and assumptions

- **Incomplete state cleanup:** Error, result text/context, panel visibility, or `currentResult` could be missed. Test reset from a combined pre-reset state, not only from pristine initial state.
- **Accidental submission/conversion:** A missing button type or handler coupling could submit the form. Assert `type="button"` and no submit/new result on activation; retain explicit-Convert regression coverage.
- **Responsive crowding:** The extra action may not fit the narrow card. Follow the established CSS layout and check the existing mobile breakpoint and 320px minimum width.
- **Selector/test harness consistency:** The static HTML assertion and fake DOM need the same Reset selector; update both in the same test change.
- **Testing scope:** The lightweight Node fake DOM can verify state and event wiring but cannot prove real browser rendering or actual assistive-technology behavior; report manual-check availability accurately.
- **No open requirements or architecture decisions:** Implement the specified empty/USD/EUR defaults and explicit local state clearing; do not expand scope to native form reset semantics, conversion changes, persistence, or dependency additions.

## Planning gate

**Decision: Ready.** The inputs are accepted, tasks have explicit dependencies and completion checks, all acceptance criteria and functional requirements are represented in the test matrix, and repository-native test commands are known. Implementation may begin within the approved scope.
