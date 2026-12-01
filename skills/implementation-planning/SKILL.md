---
name: implementation-planning
description: Create an ordered, testable implementation plan from accepted design and requirements.
---

# Implementation Planning

## Objectives
- Turn approved work into small, ordered, reviewable implementation tasks.
- Make dependencies, affected areas, and test evidence clear before coding starts.

## Execution guidance
1. Confirm requirements are approved, architecture accepted, and blocking design findings resolved.
2. Inspect repository structure and discover existing test, lint, build, and development commands.
3. Break work into tasks with prerequisites, likely components/files, and explicit completion conditions.
4. Link each task to requirement IDs and design elements; identify tests for each acceptance criterion.
5. Include regression, edge, error-path, and integration checks appropriate to the change.
6. Record uncertainty, risks, sequencing constraints, and any required human decision. Do not implement.

## Expected outputs
- `implementation-plan.md` with ordered tasks, dependencies, impact areas, and done conditions.
- Test/verification matrix that maps acceptance criteria to checks and expected evidence.
- Readiness decision for implementation.
