# Currency Converter Reset Button - Pull Request Summary

## Metadata

- Project: Currency Converter
- Run ID: reset-button-2026-12-01
- Base branch: main
- Feature branch: feature/reset-converter-button
- Review and verification: Approved / Passed
- PR: https://github.com/Mariyam1997/currency-converter-agentic-sdlc/pull/1

## Summary

Add a Reset action that restores the converter to an empty amount and the USD to EUR defaults, clears validation feedback and displayed result state, and does not submit or convert.

## Changes

- Add an accessible, keyboard-operable Reset button.
- Add Reset state handling for amount, currencies, error, result context, result panel, and result snapshot.
- Add secondary-action responsive styling.
- Add focused fake-DOM and static markup tests.

## Verification

- `node --test tests/script.test.cjs`: 6 tests passed.
- `node --test tests/*.test.cjs`: 15 tests passed.
- `git diff --check`: passed.

Browser keyboard and narrow-viewport smoke checks were not performed.

## Reviewer Checklist

- [ ] Confirm Reset restores empty/USD/EUR.
- [ ] Confirm validation and result state are cleared.
- [ ] Confirm Reset does not submit or convert.
- [ ] Confirm an explicit subsequent Convert still works.
