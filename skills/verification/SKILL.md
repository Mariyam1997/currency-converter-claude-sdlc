---
name: verification
description: Verify the reviewed implementation against acceptance criteria with reproducible evidence.
---

# Verification

## Objectives
- Establish whether every acceptance criterion is met.
- Run suitable project-defined checks and report results honestly and reproducibly.

## Execution guidance
1. Confirm the reviewed diff is the version under test and collect repository validation guidance.
2. Map each criterion to one or more tests, inspection steps, or other observable evidence.
3. Run focused tests for changed behavior, then relevant regression, lint, type-check, build, or integration checks as appropriate.
4. Record commands, environment assumptions, results, and any test coverage gaps.
5. Mark criteria pass/fail/not verified and explain failures, unavailable checks, or blockers.
6. Return failed criteria to implementation and code review as appropriate; do not advance with unresolved gate failures.

## Expected outputs
- `verification.md` with an acceptance-criteria matrix, exact check evidence, outcome, and limitations.
- A clear ready-for-PR or blocked decision.
