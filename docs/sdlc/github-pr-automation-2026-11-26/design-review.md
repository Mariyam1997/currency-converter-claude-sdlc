# GitHub Pull Request Automation Design Review

## Run metadata

- **Project:** Agentic SDLC framework
- **Run ID:** `github-pr-automation-2026-11-26`
- **Stage:** Design Review
- **Artifacts reviewed:** `requirements.md`, `architecture.md`
- **Framework conventions reviewed:** `SDLCWorkflowConfig.json`, `instructions/sdlc-workflow.instructions.md`, PRAgent/SDLCOrchestrator agent guidance, and `skills/pull-request/SKILL.md`
- **Scope:** Independent design review only. No requirements or architecture changes, implementation, Git operations, GitHub operations, or PR creation were performed.

## Review decision

**REVISE**

The design has a sound high-level fail-closed direction and preserves the draft-only fallback. However, blocking omissions remain in diff provenance, gate-state validation, dirty-worktree handling, and side-effect authorization. These gaps could allow an implementation to create or push a PR from evidence that is stale or insufficiently identified. The architecture must be revised before implementation planning.

## Blocking findings

### DR-1 — Diff identity and comparison procedure are undefined

- **Severity:** High / Blocking
- **Affected artifacts:** Requirements FR-4 and FR-8; Architecture “Git discovery and dirty-worktree safety,” “Data flow,” and Risks
- **Evidence:** The design requires the proposed PR diff to match the implementation, code-review, and verification diff, and requires material changes or stale evidence to block creation. It does not define a repository/commit identifier, commit range, patch fingerprint, or tie-breaking procedure that can establish this identity.
- **Impact:** Implementation could prove only that artifacts “look related” while still pushing or publishing an unrelated/stale diff. This directly undermines AC-10 and the traceability requirement.
- **Required revision:** Specify the exact diff identity to retain and compare (for example, commit SHA(s) plus base/head range and a normalized patch fingerprint), the artifact fields that record it, and the rule for comparing it immediately before side effects. Define behavior for branch, commit, merge, and dirty-worktree representations.

### DR-2 — Upstream gate evidence has no normative status/staleness schema

- **Severity:** High / Blocking
- **Affected artifacts:** Requirements FR-8 and AC-7–10; Architecture stage gates and pre-creation revalidation
- **Evidence:** The design says implementation/review/verification artifacts must be read and checked directly, but does not specify required completion fields, allowed statuses, artifact versions, required-check semantics, or when evidence becomes stale.
- **Impact:** Two implementations could treat missing, unknown, superseded, or partially failed evidence differently, making gate enforcement non-determinable and potentially permitting PR creation after a blocker.
- **Required revision:** Define a minimal artifact-level gate contract with explicit status values for complete/incomplete/failed/blocked/unknown; required-check pass/fail/blocked semantics; evidence/diff references; artifact timestamp or revision; and a stale/superseded rule. Clarify which result is binding and how a rerun updates it.

### DR-3 — Dirty-worktree and branch mutation behavior is under-specified

- **Severity:** High / Blocking
- **Affected artifacts:** Requirements FR-4 and FR-5; Architecture Git discovery, dirty-worktree safety, and branch/base policy
- **Evidence:** The design prohibits implicit staging, committing, discarding, overwriting, or inclusion and blocks unrelated/unverified content, but does not define the branch/working-tree states that permit readied, branch-created, pushed, or PR-created outcomes. It also does not specify whether staged and unstaged changes may belong to the approved diff or how they map to commits.
- **Impact:** A feature branch might be created or pushed without a deterministic decision, or implementation changes in the worktree might be represented as a PR without the reviewed/verified commit. This could expose or omit user work contrary to AC-3.
- **Required revision:** State the allowed state matrix: clean worktree; feature branch only; staged/unstaged/untracked changes and their disposition; when no mutation is permitted; how explicitly authorized inclusion is converted into an exact commit/diff; and which base/feature-branch combinations block creation. Preserve the read-only default and prohibit automatic cleanup.

### DR-4 — Authorization is not specified per remote side effect

- **Severity:** High / Blocking
- **Affected artifacts:** Requirements FR-9 and AC-11; Architecture branch/base policy and pre-creation gate
- **Evidence:** The architecture requires explicit attributable authorization for the PR and necessary branch/push operations, but does not define whether authorization is a separate boolean for branch creation, push, and PR creation or require reauthorization after state changes or retries.
- **Impact:** “Authorized to create a PR” might be interpreted as covering push/branch creation, or a later retry might occur outside the original approval scope. This is especially important for the no-authorized-action default.
- **Required revision:** Define a minimum authorization record with run/artifact scope, user attribution, and separate coverage for branch creation, push, and PR creation. State that authorization must be current, attributable, and explicitly extended if its scope or target is changed. Default every side-effect permission to denied.

### DR-5 — The final-stage migration omits a compatibility and rollout gate

- **Severity:** Medium / Blocking for implementation planning
- **Affected artifacts:** Requirements FR-12 and AC-13–15; Architecture migration and compatibility
- **Evidence:** The design says to replace `pull-request` with `github-pull-request`, preserve historical records, and document consumers, but it does not require an implementation preflight that discovers all in-repository references or define the compatibility/failure behavior if a consumer/hard-coded stage ID cannot be migrated.
- **Impact:** Implementation could rename the stage while leaving `SDLCOrchestrator`, PRAgent references, workflow instructions, or external run consumers inconsistent; this would violate the one-final-stage and guidance-consistency requirements.
- **Required revision:** Require a migration preflight that inventories stage IDs and agent/skill references, declares whether each historical/external consumer is preserved or explicitly mapped, and makes inconsistent active registrations a stop condition. Record the replacement and legacy fallback in `migration-notes.md`.

## Finding dispositions

- **DR-1:** **Resolved — Accepted after re-review.** Requirements FR-14 through FR-17 and AC-17 define repository and diff provenance, exact immutable SHAs/range, normalized patch fingerprints, representation rules, and immediate reread/comparison. Architecture sections “Deterministic diff identity,” “Merge, branch, and dirty-representation rules,” and “Immediate identity gate” implement those requirements consistently.
- **DR-2:** **Resolved — Accepted after re-review.** Requirements FR-18 through FR-22 and AC-18 define required fields, normative statuses/check results, binding revisions, supersession, and stale-evidence behavior. Architecture “Normative upstream gate-artifact contract” restates those rules and makes missing/unknown/superseded evidence fail-closed.
- **DR-3:** **Resolved — Accepted after re-review.** Requirements FR-23 through FR-25 and AC-19 define the read-only default, state/action matrix, and explicit committed-conversion path. Architecture “Repository, worktree, branch, and action matrix” and “Explicit authorized conversion” preserve unrelated work and require gate reruns before dirty content becomes publishable.
- **DR-4:** **Resolved — Accepted after re-review.** Requirements FR-26 through FR-29 and AC-20 require independent, attributable, default-denied branch/push/PR permissions scoped to run, target, artifact, and diff. Architecture “Side-effect authorization” restates separate statuses and reauthorization invalidation on changed scope or diff.
- **DR-5:** **Resolved — Accepted after re-review.** Requirements FR-30 through FR-33 and AC-21 require migration inventory, consumer dispositions, active-rollout stop conditions, and `migration-notes.md`. Architecture “Migration and compatibility preflight” defines those conditions and preserves historical evidence without rewriting it.

## Re-review of revised artifacts

**Re-review scope:**

- Requirements revision: `requirements.md`, revision 1
- Architecture revision: `architecture.md`, revision 1
- Prior review baseline: this `design-review.md`
- Framework references: `SDLCWorkflowConfig.json`, `instructions/sdlc-workflow.instructions.md`, PRAgent/SDLCOrchestrator guidance, and `skills/pull-request/SKILL.md`

**Re-review decision:** **ACCEPT**

The revised requirements and architecture explicitly and consistently resolve DR-1 through DR-5. The design remains deterministic and fail-closed:

- Diff identity is binding, with canonical repository/remote context, exact base/head/merge-base SHAs and range, immutable representation, and SHA-256 patch fingerprint.
- Upstream gate evidence has one normative status/check schema, latest-revision binding rule, explicit supersession, and stale/missing/unknown stop behavior.
- Repository, branch, and dirty-work states have an explicit action matrix; all mutation and dirty-content conversion paths remain separate and authorized, with affected gates rerun.
- Branch creation, push, and PR creation have independent, attributable, target/diff-scoped, default-denied authorizations and repeated pre-effect validation.
- Migration is tied to a complete reference inventory and mandatory stop conditions, with historical `pull-request` records preserved and exactly one active GitHub PR stage required.
- Draft-only behavior is preserved without granting mutation permission, and partial or failed outcomes remain reportable without fabricated success.

No requirement/design inconsistency or unsupported blocking assumption was identified in the revised pair. The GitHub API, authentication mechanism, and live capability remain intentionally unselected and are therefore handled as unavailable capability inputs that fail closed, as required.

**Review disposition:** The initial **REVISE** decision is preserved in the review history above; the re-review closes all five blocking findings and changes the re-review decision to **ACCEPT**. Implementation planning may proceed only when the normal workflow gate process considers this accepted re-review disposition.

## Correct design elements

- The existing final stage should be replaced rather than appended, preserving a single PR purpose and the verification dependency.
- The PR package and remote creation are correctly separated: draft-only preparation may complete without GitHub access, while publication remains fail-closed.
- Implementation, code-review, verification, and exact-diff gates are all required immediately before creation.
- Branch policy is appropriately repository-aware: documented convention first, conservative feature-branch fallback, configured/default base discovery, and no direct modification of protected bases.
- Dirty work and secrets receive explicit fail-closed treatment, and successful/failed/draft outcomes are distinguished.

## Residual risks

If the blocking findings are resolved, the implementation still requires:

- a run-time capability/credential check that does not record secret material;
- explicit confirmation of the intended remote and base where repository state is ambiguous;
- truthful handling of GitHub API failures and partial outcomes (such as successful push followed by PR-creation failure);
- revalidation after every state-changing or retrying operation so stale evidence cannot survive a retry.

## Historical required architecture revisions

The initial review required these revisions before implementation planning. The revised architecture and requirements now provide each resolution:

1. **Resolved —** Normative diff identity/provenance and comparison rules are defined.
2. **Resolved —** Gate artifact/status/staleness contracts are defined.
3. **Resolved —** The dirty-worktree, feature-branch, commit/push state matrix is defined.
4. **Resolved —** Separate, attributable authorization scopes for branch, push, and PR creation are defined.
5. **Resolved —** The active-stage migration/consumer preflight and migration rollout stop conditions are included.
