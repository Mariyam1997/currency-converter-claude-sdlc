---
name: architecture-design
description: Design a repository-aware technical approach that traces to approved requirements.
---

# Architecture Design

## Objectives
- Map approved requirements to components, interfaces, data flows, and operational behavior.
- Fit the existing system and make consequential choices and risks explicit.
- Provide enough design detail for independent review and implementation planning.

## Execution guidance
1. Read the approved requirements and inspect relevant repository structure, conventions, and existing integrations.
2. Identify affected components, boundaries, dependencies, data ownership, and expected interactions.
3. Describe normal flows and relevant failure, retry, validation, and recovery behavior.
4. Address applicable security, privacy, accessibility, performance, reliability, and compatibility requirements.
5. Record key decisions with context, alternatives considered, rationale, and consequences. Do not silently decide unresolved product questions.
6. Trace each acceptance criterion to the design elements that support it; call out gaps, risks, and unknowns.
7. Prefer existing patterns and minimal change. Do not implement application code or select unrequested technologies without evidence and justification.

## Expected outputs
- `architecture.md` with context, proposed design, component/data-flow descriptions, requirement traceability, and risks.
- `architecture-decisions.md` (or an equivalent decision section) for consequential choices.
- Readiness status and explicit unresolved questions.
