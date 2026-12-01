---
name: requirements-analysis
description: Turn a request and project context into an agreed, testable requirements baseline.
---

# Requirements Analysis

## Objectives
- Establish scope, users, expected outcomes, and constraints.
- Convert desired behavior into unambiguous, testable requirements.
- Identify uncertainty early without turning assumptions into facts.

## Execution guidance
1. Read the user request and available product/repository context. Separate explicit requirements, inferred context, and unknowns.
2. Define goals, actors, in-scope behavior, out-of-scope behavior, dependencies, and constraints.
3. Capture applicable functional and non-functional requirements, including error cases and compatibility expectations.
4. Write uniquely identified acceptance criteria using observable outcomes. Include boundary cases when meaningful.
5. Record assumptions and open questions with impact and whether they block progress. Ask for clarification when a blocking decision cannot safely be inferred.
6. Check that each requirement is necessary, internally consistent, and testable. Avoid prescribing implementation without a stated constraint.

## Expected outputs
- `requirements.md` containing scope, actors, requirements, constraints, assumptions, and acceptance criteria.
- `open-questions.md` when questions remain, with owner/decision needed and impact.
- A clear readiness decision: ready for architecture or blocked, with rationale.
