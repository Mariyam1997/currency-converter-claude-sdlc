---
name: implementation
description: Implement the approved plan in the current repository with focused tests and transparent validation.
---

# Implementation

## Objectives
- Deliver the approved scope with maintainable changes consistent with the project.
- Protect existing behavior and provide direct test coverage for changed behavior.

## Execution guidance
1. Confirm the plan and inspect all relevant files, tests, and repository instructions before editing.
2. Keep changes surgical, follow established patterns, and preserve unrelated local modifications.
3. Implement tasks in dependency order. Do not expand scope or make material unapproved design changes.
4. Add or update tests for acceptance criteria, regressions, boundary conditions, and relevant failure paths.
5. Run the smallest relevant project-native checks; inspect the final diff for omissions and unrelated changes.
6. Report exact commands and results. Surface failures and unavailable checks; never imply an unrun check passed.

## Expected outputs
- Required source and test changes.
- `implementation-summary.md` describing behavior, changed areas, and deviations.
- Validation evidence and known limitations for code review and verification.
