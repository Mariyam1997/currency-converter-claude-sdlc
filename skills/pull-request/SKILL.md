---
name: pull-request
description: Prepare an accurate PR summary and create a pull request only when authorized and supported.
---

# Pull Request

## Objectives
- Make verified changes easy to understand and review.
- Preserve an accurate record of tests, limitations, and residual risks.

## Execution guidance
1. Confirm the workflow gates passed and the diff matches the verified version.
2. Check project contribution guidance and use the repository's PR template when available.
3. Prepare a concise title and description with context, changes, acceptance criteria, checks and results, risks, and relevant artifact references.
4. Include a reviewer checklist when it adds value; do not claim tests or approvals that did not occur.
5. Create or publish a PR only with explicit authorization and a permitted repository capability. If unavailable, stop at a ready-to-submit draft.
6. Record the created PR link or clearly state why creation did not happen.

## Expected outputs
- `pull-request.md` or an equivalent ready-to-submit title and description.
- PR URL and metadata only when a PR was actually created successfully.
