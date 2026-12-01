# Draft Pull Request Package

## Outcome and readiness

- **Outcome:** `draft`
- **PR package:** Prepared from the accepted requirements, accepted architecture/design review, implementation summary, latest approved code review, verification report, migration notes, and current framework files.
- **Readiness:** Draft-only; not publish-ready. The workspace is not a Git repository, and no Git diff or remote was inspected. Exact current diff identity cannot be bound to the reviewed and verified artifacts.
- **Authorization:** `branch_create_authorized: denied`; `push_authorized: denied`; `pr_create_authorized: denied`, as explicitly directed.
- **PR creation:** None. No Git or GitHub operation or integration was used. No PR URL or PR metadata exists.
- **Rollout:** Local framework verification passed. Broader rollout remains blocked pending external consumer inventory.

## Proposed title

`Add fail-closed GitHub pull request stage to the SDLC framework`

## Proposed body

### Summary

Replace the active final `pull-request` workflow stage with one `github-pull-request` stage, directly dependent on verification. Add reusable PR-stage guidance and migration documentation for evidence-grounded draft preparation, exact diff and gate validation, worktree safety, independent authorization, and truthful outcomes.

### Changes

- Register the single `github-pull-request` final stage and connect it to the PRAgent and `skills/github-pr/SKILL.md`.
- Define fail-closed repository/diff identity, upstream gate, worktree/action, and independently denied-by-default branch/push/PR authorization contracts.
- Update PRAgent, SDLCOrchestrator, and workflow instructions; document legacy compatibility and unresolved external-consumer rollout requirements.
- Add focused static/contract tests for stage registration, evidence and authorization rules, worktree handling, outcome/URL truthfulness, and credential-safe fixtures.

Implementation summary identifies these changed files: `SDLCWorkflowConfig.json`, `.github/agents/PRAgent.agent.md`, `.github/agents/SDLCOrchestrator.agent.md`, `instructions/sdlc-workflow.instructions.md`, `skills/github-pr/SKILL.md`, `docs/sdlc/github-pr-automation-2026-11-26/migration-notes.md`, `tests/sdlc-workflow-config.test.cjs`, and `docs/sdlc/github-pr-automation-2026-11-26/implementation-summary.md`. This list is taken from the implementation summary; it is not confirmed against a Git diff.

### Verification evidence

The verification report records the following checks as passed; they were **not rerun** during this final-stage draft preparation:

| Check recorded by Verification | Recorded result |
|---|---|
| `node --test tests/sdlc-workflow-config.test.cjs` | PASS — 9 passed, 0 failed |
| `node --test tests/script.test.cjs` | PASS — 6 passed, 0 failed |
| `node --check script.js; if ($?) { node --check tests/script.test.cjs }; if ($?) { node --check tests/sdlc-workflow-config.test.cjs }` | PASS — exit 0; all three files parsed |
| `node -e "JSON.parse(require('fs').readFileSync('SDLCWorkflowConfig.json','utf8'))"` | PASS — exit 0; JSON parsed |

Verification also reports static confirmation of exactly one final `github-pull-request` stage, directly dependent on `verification`, with the expected skill and agent references. The latest `code-review.md` follow-up decision is **APPROVED**, with no blocking/high findings reported. These are reported artifacts, not fresh checks performed for this package.

### Limitations and risks

- No Git diff, repository identity, remote, branch, worktree, commit range, or patch fingerprint was inspected; the package cannot assert that the current workspace diff matches the reviewed/verified evidence.
- No GitHub capability, credentials, base protection state, or live PR behavior was checked. No Git/GitHub operation was performed.
- External consumers outside the workspace have not been inventoried. This blocks broader rollout, not the locally verified framework changes.
- Verification is a pass for the local framework contract only; it does not establish live Git/GitHub readiness.

### Reviewer checklist

- [ ] Confirm the actual diff and its file scope against the implementation, approved review, and verification artifacts.
- [ ] Confirm current gate revisions and diff identity before considering any repository or publication action.
- [ ] Review the single final-stage registration and legacy/historical compatibility behavior.
- [ ] Complete and classify the external consumer inventory before broader rollout.
- [ ] Treat branch creation, push, and PR creation as separate actions requiring current, attributable authorization and a permitted capability.
- [ ] Confirm no credentials or tokens are included in artifacts or PR content.

## Readiness decision

This package is sufficiently grounded to retain as a **draft**. It is not evidence that a publishable diff was inspected or that a PR is ready to create. No PR was created, and no URL or PR metadata is available.
