---
name: design-review
description: Independently assess requirements and architecture before implementation planning.
---

# Design Review

## Objectives
- Detect missing coverage, inconsistency, infeasibility, and material risk before implementation.
- Provide actionable findings and an unambiguous design gate decision.

## Execution guidance
1. Review the requirements and architecture independently; do not assume an unstated requirement is satisfied.
2. Check coverage and traceability, boundary/interface clarity, consistency, project fit, failure handling, and testability.
3. Assess applicable security/privacy, data integrity, accessibility, compatibility, migration, and operational concerns.
4. For each finding, include severity, artifact/section, evidence, impact, and a concrete requested resolution.
5. Separate blocking defects from non-blocking recommendations; avoid style-only comments and unsupported speculation.
6. Decide accepted, revise, or blocked. Require revisions for blocking gaps; record dispositions and re-review material updates.

## Expected outputs
- `design-review.md` with scope reviewed, findings, dispositions, residual risks, and decision.
- Updated design artifacts or a precise list of required changes when the gate is not accepted.
