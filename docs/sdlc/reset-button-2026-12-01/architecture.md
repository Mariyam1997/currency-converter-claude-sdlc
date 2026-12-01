# Currency Converter Reset Button Architecture

## Metadata

- **Project:** Currency Converter
- **Run ID:** `reset-button-2026-12-01`
- **Stage:** Architecture
- **Status:** Complete; gate passed

## Context and constraints

The application is a static browser page using existing `index.html`, `styles.css`, and `script.js` conventions. Conversion and validation are client-side; there is no backend or persistence. The change must preserve the existing Convert and swap behavior and add no dependency.

## Proposed design

### Component boundaries

- **HTML (`index.html`)**
  - Add one semantic `<button>` labeled “Reset” with `type="button"` and an existing form/action layout near the Convert control.
  - The button remains outside the conversion submit behavior and receives the existing visible and keyboard focus styles through CSS.
- **JavaScript (`script.js`)**
  - Query the Reset button alongside the existing form elements.
  - Add a dedicated click handler that performs only local UI-state changes.
  - Reuse `clearError()` for validation state cleanup. Explicitly restore `amountInput.value = ""`, source to `USD`, and target to `EUR`.
  - Clear `submittedContext.textContent` and `resultValue.textContent`, hide `resultPanel`, and set `currentResult = null`.
  - Preserve the existing submit, validation, conversion, formatting, and swap functions unchanged.
- **CSS (`styles.css`)**
  - Add a small secondary-button style consistent with existing button classes and the responsive grid.
  - Use the existing `button:focus-visible` rule and no new accessibility mechanism.

### Data flow

1. The user activates the Reset button.
2. The click handler runs; `type="button"` prevents browser form submission.
3. The handler resets the three form controls, clears the validation alert and `aria-invalid`, and clears/hides the result snapshot elements.
4. No validation or conversion function is called.
5. A later Convert submission follows the unchanged existing submit flow.

## Key decisions

1. **Use an explicit `type="button"` Reset control.**
   - **Rationale:** It is semantic and keyboard operable, but its handler does not reuse native form-reset semantics that may not clear custom result/error state.
   - **Alternative:** Use `<button type="reset">` plus a `reset` event handler. Rejected as less explicit for this implementation and for Node-based DOM tests, although both approaches are valid HTML.
   - **Consequence:** The click handler owns the full reset state and must cover every cleared field and panel.

2. **Centralize reset cleanup in one handler.**
   - **Rationale:** A single control flow makes it clear that reset is not conversion and keeps result/error/form state changes together.
   - **Alternative:** Dispatch/reset through several independent handlers. Rejected because it adds ordering/race risk.
   - **Consequence:** Existing `clearError()`, `submittedContext`, `resultValue`, `resultPanel`, and `currentResult` remain the state owners.

3. **Keep Reset styling as a secondary action.**
   - **Rationale:** It fits the existing vanilla CSS conventions and avoids changing Convert or swap behavior.
   - **Alternative:** New layout or framework component. Rejected as unrelated and dependency-heavy.

## Requirement and acceptance traceability

| Requirement | Design support | Acceptance evidence |
|---|---|---|
| FR-1 | Reset click handler sets amount to `""`, source to `USD`, target to `EUR` | AC-1 |
| FR-2 | Handler invokes existing `clearError()` and leaves amount at `aria-invalid="false"` | AC-2 |
| FR-3 | Handler clears submitted context/result text, sets `resultPanel.hidden = true`, and drops `currentResult` | AC-3 |
| FR-4 | Reset uses `type="button"` and only mutates local form/display state; submit/conversion functions are not called | AC-4 |
| NFR-1, AC-5 | Semantic named button, existing focus-visible CSS, existing alert/live-region conventions | AC-5 |
| NFR-2 | Reuse existing form/card responsive layout and secondary button sizing | AC-5 |
| NFR-3, FR-4 | Submit, swap, validation, conversion, and formatting code remain unchanged | AC-6 |

AC-1 through AC-6 are covered by the design; tests should retain existing convert/swap coverage and add reset-state assertions.

## Risks

- **Partial reset:** An added state element could be missed by the handler. Mitigation: reset every currently known owner (`amount`, currencies, error, result text/context, panel visibility, `currentResult`) and test combined pre-reset states.
- **Submit regression:** A missing or incorrect button type could trigger form submission. Mitigation: use `type="button"` and assert in HTML/DOM tests that no submit or conversion occurs.
- **Mobile layout overflow:** An extra action could crowd narrow controls. Mitigation: use existing responsive CSS patterns and verify the existing mobile media query.

## Unresolved questions

None. The requirements provide complete behavior and no blocking architecture decisions remain.

## Architecture gate outcome

- **Outcome:** Passed.
- **Ready for:** Design Review.
- **Evidence:** The design fits existing vanilla HTML/CSS/JavaScript conventions, has no dependency or service changes, traces FR-1 through FR-4 and AC-1 through AC-6, and records no blocking unresolved questions.
