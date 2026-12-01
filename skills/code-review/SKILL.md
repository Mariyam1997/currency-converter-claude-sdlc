---
name: code-review
description: Review the implementation diff for actionable correctness and regression risks.
---

# Code Review

## Objectives
- Find material defects before verification and PR preparation.
- Check that the actual diff meets requirements and accepted design.

## Execution guidance
1. Review the complete diff and relevant surrounding code, then consult acceptance criteria, architecture, and plan.
2. Trace changed paths through callers, state/data flows, and error handling where needed.
3. Prioritize security, correctness, data integrity, compatibility, and regression risks.
4. Report findings with severity, precise file/line evidence, impact, and a concrete scenario or remedy.
5. Check whether tests cover changed behavior and whether claimed results match available evidence.
6. Do not make edits during the review. Return changes requested for unresolved blocking/high-severity defects; record limitations.

## Expected outputs
- `code-review.md` with findings, severity, evidence, dispositions, and decision.
- A clear approved, changes-requested, or blocked status.
