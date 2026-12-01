# GitHub Pull Request Automation Architecture

## Run metadata

- **Project:** Agentic SDLC framework
- **Run ID:** `github-pr-automation-2026-11-26`
- **Stage:** Architecture (revised)
- **Status:** Architecture revision complete; ready for Design Review re-check
- **Requirements baseline:** [requirements.md](./requirements.md)
- **Prior review baseline:** [design-review.md](./design-review.md)
- **Scope:** Framework design only. No framework implementation, Git/GitHub integration, or repository side effect is authorized or performed by this stage.

## Revision history

| Revision | Change | Disposition |
|---|---|---|
| Initial architecture | Established the replace-in-place final stage, draft-only fallback, repository/branch discovery, and upstream gate direction. | Baseline sent to Design Review. |
| Architecture revision 1 | Revised DR-1 through DR-5 by defining deterministic diff identity/comparison, the normative gate-artifact contract, worktree/branch state mutations, separate attributable authorizations, and migration preflight/stop semantics. | This revision is the architecture baseline for re-review. It changes only this `architecture.md`; no requirements, framework implementation, skill, configuration, migration notes, Git state, or GitHub state is changed. |

## Architecture overview

Make the existing final PR stage Git-aware and GitHub-aware by replacing `pull-request` with one final `github-pull-request` stage. The workflow configuration remains the stage registry; the orchestrator enforces gates and stage order; the PR Agent performs read-only discovery, prepares a verified package, and requests permitted side effects only after independent revalidation. No GitHub API, authentication mechanism, or vendor is selected.

The stage has two distinct outcomes:

- **Draft-ready/blocked:** an accurate title/body and outcome record may be produced without GitHub access or authorization; or
- **Created:** a PR is reported with URL and returned metadata only after every gate, diff, capability, and authorization check passes.

Draft availability never grants branch, push, or PR permission. A draft-only result remains a fallback, not a partial publication claim.

## Components and boundaries

| Component | Responsibility |
|---|---|
| `SDLCWorkflowConfig.json` | At implementation time, replace the active final `pull-request` registration with exactly one `github-pull-request` registration, preserving verification as its direct dependency and mandatory sequence for earlier stages. |
| SDLC Orchestrator | Dispatch stages in order, validate stage gates, stop on blocking evidence or migration inconsistency, and record distinct draft, blocked, failed, and created outcomes. It does not perform repository or GitHub mutations or infer authorization. |
| PR Agent | Perform read-only discovery and package preparation; classify Git state; validate exact gate artifacts and diff identity; obtain and verify separate side-effect authorizations; perform only explicitly authorized mutations; and report actual outcomes. |
| `skills/github-pr/SKILL.md` | Future reusable procedure for discovery, state-specific handling, gate validation, authorization, draft preparation, side-effect sequencing, retry, and truthful reporting. |
| Run artifacts | Preserve repository/branch/remote observations, diff identities, gate revisions/results, authorization records, migration inventory, draft, and outcome. Secrets are excluded. |
| `migration-notes.md` | Future migration record for stage replacement, consumer disposition, compatibility, and legacy fallback. |

## Stage order and gates

The mandatory configured order remains:

`requirements → architecture → design-review → implementation-planning → implementation → code-review → verification → github-pull-request`

`github-pull-request` is the replacement final stage, registered once and directly dependent on successful `verification`. Verification success does not waive independent implementation and code-review evidence checks.

Before **every** attempted branch creation, push, or PR creation, the PR Agent must:

1. Reread repository and worktree state.
2. Resolve the intended canonical repository, remote, base, and feature branch.
3. Establish the current exact diff identity.
4. Compare that identity with the binding implementation, code-review, and verification gate artifacts.
5. Verify gate status, required-check semantics, artifact freshness, and supersession.
6. Verify the matching independent authorization record and permitted capability.
7. Verify the applicable state/action matrix permits the attempted operation.

Failure of any item is a hard stop for the attempted remote side effect. Discovery or draft preparation may continue where the evidence permits, but no mutation is inferred or attempted.

## Deterministic diff identity

Each implementation, code-review, verification, proposed-PR, and authorization record for a run contains a single `diff_identity` object with these fields:

| Field | Normative value |
|---|---|
| `run_id` | The SDLC run ID, for example `github-pr-automation-2026-11-26`. |
| `repository_canonical_id` | `local://<absolute-canonical-repository-root>` plus `remote://<canonical-remote-id>` when one confirmed GitHub remote exists. A canonical remote ID uses the normalized host, owner, and repository name; it does not depend on a local remote name or URL spelling. |
| `intended_remote` | The selected remote name and canonical remote ID, or `unknown` if unconfirmed. |
| `base_ref` | The intended base branch name. |
| `head_ref` | The intended feature or candidate head branch name. |
| `base_sha` | Exact immutable SHA of the intended base commit. |
| `head_sha` | Exact immutable SHA of the candidate head commit. |
| `merge_base_sha` | Exact merge base between `base_sha` and `head_sha`, or `unknown` if unavailable. |
| `range` | The exact immutable range `base_sha...head_sha`, plus merge-base context where merge-base differs from `base_sha`. |
| `representation` | One of `committed`, `staged`, `unstaged`, `untracked`, or `mixed`. |
| `normalized_patch_fingerprint` | `sha256:<lowercase-64-hex>`, calculated over the exact committed or candidate patch content as described below. |
| `artifact_revision` | Immutable artifact version that produced or validated this identity. |

An exact committed diff uses the merge-base-to-head range produced by `git diff --binary --full-index <merge_base_sha> <head_sha>` for a two-dot candidate range, or the exact three-dot range where merge context must be retained. The implementation must first normalize:

1. Git-reported text line endings to LF;
2. patch text encoding to UTF-8;
3. binary patch representation to Git's canonical `--binary --full-index` form;
4. remove no timestamps or file identity fields;
5. hash the resulting bytes with SHA-256.

The identity record also preserves the repository/worktree representation and exact range inputs used to produce the patch. If any immutable SHA, merge base, canonical repository identity, or fingerprint is unavailable, its value is `unknown` and the identity is not publishable. A branch name is comparative context only; it is never a substitute for a SHA or fingerprint.

### Merge, branch, and dirty-representation rules

- A normal feature branch diff is binding only as a committed range and normalized patch.
- A merge commit is not assumed to be the implementation diff: retain the merge base, base/head SHAs, exact range, and patch fingerprint for the exact change set.
- A staged patch, unstaged tracked patch, untracked file set, or mixed representation is not binding implementation evidence.
- Dirty state may be compared as diagnostic context, but only a `committed` representation may satisfy a normal PR publication gate.
- A staged/unstaged/untracked/mixed candidate may become publishable only through the explicitly authorized conversion path in this document: exact subset identification, authorized commit, new immutable range/SHA/fingerprint, and reruns of all affected gate artifacts.

### Immediate identity gate

Immediately before each attempted branch creation, push, or PR creation, reread the repository and recompute:

1. canonical repository identity;
2. intended remote/base/head observations;
3. exact base SHA, merge base, head SHA, range, and representation;
4. normalized patch fingerprint;
5. binding implementation, code-review, and verification artifact revisions.

The current identity and the binding upstream identities match only if repository canonical identity, base SHA, merge base, head SHA/range semantics, representation, and patch fingerprint all compare equal. Branch and remote names must also match the authorization record and intended target.

Any repository identity, range, fingerprint, representation, artifact revision, or gate-state change invalidates the immediate check. Stop the affected side effect and identify the mismatch. The implementation, code-review, and/or verification gate(s) must rerun to produce a current binding revision. No cached “artifact looked related” conclusion or dirty state refreshes evidence.

## Normative upstream gate-artifact contract

The implementation, code-review, and verification stages must expose machine- or human-readable evidence with these required fields:

```text
run_id
stage_id
artifact_id
artifact_revision
artifact_timestamp
status
evidence_references[]
diff_identity
superseded_by          # required once superseded, otherwise null
required_checks[]      # stage/check entries for binding gate evaluation
```

The only normative status values are:

- `complete`
- `incomplete`
- `failed`
- `blocked`
- `unknown`

No unlisted status is passable. A missing required field evaluates to `unknown` and blocks publication.

Each required-check entry uses exactly:

```text
check_name
result: pass | fail | blocked | unknown
evidence_reference
```

Semantics:

| Result | Meaning | Pre-creation effect |
|---|---|---|
| `pass` | The check ran and satisfied its acceptance condition. | Permits only when the gate is otherwise binding. |
| `fail` | The check ran and did not satisfy it. | Hard stop. |
| `blocked` | A gate condition prevented the check from completing. | Hard stop. |
| `unknown` | No current binding result exists. | Hard stop. |

Implementation is passable only as `complete` with an identifiable committed diff. Code review is passable only as `complete`, with every blocking/high-severity finding resolved and no failed, blocked, or unknown required check. Verification is passable only as `complete`, with no unresolved required-check blocker; a complete gate may document non-blocking limitations for accurate inclusion in the PR body.

The latest revision for the same `run_id` and `stage_id` is binding. A later `incomplete`, `failed`, `blocked`, or `unknown` revision supersedes the previous revision and blocks publication. Supersession is explicit:

- The newer artifact contains `status` and the check outcomes that replace the prior result.
- The prior artifact contains or is referenced by `superseded_by` to the newer revision.
- The audit history retains both revisions; the workflow must not silently overwrite or delete one.
- Reaching a more recent timestamp alone does not refresh stale evidence.

Evidence is stale if it belongs to another run, has a `superseded_by`, mismatches the current proposed diff/repository/range, was recorded before repository or prerequisite state changed, or is not the latest binding revision. Reading an old report is not refresh. A rerun records a new binding revision and the prior revision is marked superseded.

## Repository, worktree, branch, and action matrix

Discovery is read-only and records repository root, canonical repository/remote identity, current branch, configured remotes, remote/base selection, staged changes, unstaged tracked changes, untracked files, merge state, base/head SHAs, merge base/range, and normalized patch fingerprint.

| State | Branch creation | Push | PR creation | Required disposition |
|---|---|---|---|---|
| Clean worktree; current branch is an eligible feature branch | Prohibited: branch already exists/selected. | Allowed only with separate current push authorization and exact committed diff matching gates. | Allowed only with separate current PR authorization and all gates passing. | No local mutation. |
| Clean worktree; current branch is the configured/default or observed base branch | Allowed only after base/target resolution and separate branch authorization. | Prohibited on the base branch. Push only an explicitly authorized feature branch. | Allowed only after the feature branch is pushed and separate PR authorization/current diff checks pass. | Never commit or push directly to base. The agent may create or confirm a feature branch. |
| Clean worktree; current branch is a feature branch but is not the intended selected branch | No action unless a separate authorization explicitly selects/creates that branch. | Blocked until remote, base, and feature branch are explicitly resolved. | Blocked until target resolution and matching PR authorization. | No silent branch switching or target substitution. |
| Staged changes only | Prohibited. | Prohibited. | Prohibited. | Preserve staging. No cleanup/commit. Inclusion requires explicit conversion authorization and full affected gate reruns. |
| Unstaged tracked changes only | Prohibited. | Prohibited. | Prohibited. | Preserve modifications. No automatic staging/commit. Inclusion requires exact approved subset and full affected gate reruns. |
| Untracked files only | Prohibited. | Prohibited. | Prohibited. | Leave untouched. Classify/exclude or obtain explicit inclusion authorization and rerun all affected gates. |
| Mixed staged/unstaged/untracked changes | Prohibited. | Prohibited. | Prohibited. | Preserve every component. Block unless an exact approved subset is represented as a committed diff after explicit conversion and gate reruns. |
| No Git repository or usable GitHub remote/capability | Prohibited. | Prohibited. | Prohibited. | Draft-only fallback is allowed if verified evidence supports it; state the missing context/capability. |
| Dirty state after an explicitly authorized commit conversion | Re-evaluate: commit is branch-pending only if exact committed subset matches evidence and unrelated work remains untouched. | Permitted only after separate push authorization and identity/gate checks. | Permitted only after separate PR authorization and identity/gate checks. | Recompute SHAs/fingerprint and rerun implementation, review, and verification gates affected by the new commit. |

The workflow is read-only by default. It must not stage, commit, discard, overwrite, clean, stash, amend, delete, or silently switch branches as fallback behavior. A staging or committing capability is not licensed merely because a branch or push is authorized.

### Explicit authorized conversion

If and only if staged/unstaged/untracked content belongs to the approved implementation:

1. classify and identify the exact files/hunks/content;
2. obtain explicit inclusion authorization separate from side-effect authorizations;
3. create an exact commit from only that authorized content, without altering unrelated work;
4. record prior and resulting identities;
5. recompute the merge base/range and normalized patch fingerprint;
6. rerun all affected implementation, code-review, and verification gates;
7. re-evaluate this matrix and separate branch/push/PR authorizations.

This conversion is future implementation behavior, not an instruction to perform it in this run.

## Side-effect authorization

Each authorization record has:

```text
run_id
artifact_scope_and_revision
actor/attributable_user
timestamp
repository_canonical_id
intended_remote
intended_base_branch
intended_feature_branch
diff_identity
branch_create_authorized: denied | granted | expired/invalidated
push_authorized: denied | granted | expired/invalidated
pr_create_authorized: denied | granted | expired/invalidated
```

Every independent status defaults to `denied`. The record is current only for the exact recorded run scope, repository, remote, base, feature branch, artifact revision, and diff identity.

- Framework-change approval authorizes no repository side effect.
- Draft preparation authorizes no repository side effect.
- Branch authorization does not authorize push or PR creation.
- Push authorization does not authorize PR creation.
- PR authorization does not authorize branch creation or push.

Reauthorization or explicit scope extension is required for a changed run, repository, remote, base, feature branch, diff, commit range, patch fingerprint, or inclusion set. Stale gates, new worktree state, expired credentials, or an invalidated target make the affected authorization invalid. A retry may use a still-current in-scope authorization only after repeating discovery and every gate/diff check. An actor that is not attributable or a target that is not exact makes the permission denied.

## Pre-effect data flow

1. The orchestrator confirms the final stage is reached in order and upstream stage gates passed.
2. The PR Agent reads the requirements and binding implementation, code-review, verification, and migration artifacts.
3. It performs read-only discovery and records canonical repository/remote, branch/base, worktree, SHAs, range, and patch fingerprint.
4. It evaluates gate status, required checks, staleness, supersession, and exact diff match.
5. It applies the state/action matrix and prepares a truthful draft if evidence is sufficient.
6. Before each effect, it revalidates state and diff and obtains/validates the single matching authorization status:
   - branch create;
   - push;
   - PR create.
7. It requests only the explicitly authorized effect using only the available permitted capability.
8. It records the actual returned result. A successful push followed by PR failure is a partial result, not PR success.

No vendor/API/auth mechanism is selected. Capability and credential support are run-time inputs that remain unselected in this architecture. Missing or failed capability is fail-closed for the side effect.

## Branch and base policy

- Use a repository-documented feature-branch convention when available.
- Otherwise use `feature/<kebab-case-short-description>`.
- Discover and confirm the configured/default base branch rather than assuming `main`.
- Treat `main`, when present, and the discovered default/base as protected for workflow purposes: never commit or push directly to them.
- This is a conservative policy assumption, not a claim that actual platform protection exists. Protection is reported only when observed reliable evidence exists.
- An ambiguous/unknown base, feature branch, remote, or repository identity blocks the affected mutation and may support a draft only.

## Draft-only and outcome behavior

Draft-only completion is valid when a verified package can be prepared even if GitHub access, capability, repository context, or authorization is unavailable. The package is labeled **draft**, never “created,” and identifies each missing condition.

On successful PR creation only, include the returned URL and metadata. On branch-only or push-only success, record exactly the effect completed and the remaining missing authorization/capability/failure. Do not invent success or expose credentials.

## Migration and compatibility preflight

Before implementation renames or replaces the stage, implementation tooling or review must produce an inventory of:

- `pull-request` and `github-pull-request` stage IDs and dependencies;
- `SDLCWorkflowConfig.json` registrations;
- SDLC Orchestrator and PRAgent references;
- workflow instructions and skill references;
- hard-coded/active consumers of either stage ID;
- historical artifact consumers and existing run records.

Each active or historical reference receives one disposition:

- `preserved historical`;
- `explicitly mapped`;
- `requires migration`.

New runs use `github-pull-request`; historical `pull-request` artifacts remain unchanged and are not rewritten. A legacy skill/artifact may remain only for history and compatibility and must not be an active duplicate final stage.

Migration is stopped before implementation/rollout if:

- both stage IDs are active PR-purpose final stages;
- an active registration, dependency, agent, skill, workflow instruction, or hard-coded consumer is inconsistent or unmapped;
- a required deliverable or active registration is missing;
- historical evidence would have to be rewritten to claim compatibility;
- an external active/hard-coded consumer cannot be safely classified.

The future `migration-notes.md` records replacement, legacy fallback, inventory, dispositions, mappings, and unresolved stop conditions.

## Key decisions and alternatives

| Decision | Rationale and alternatives |
|---|---|
| Replace rather than append the final PR stage. | Keeps one final PR purpose and avoids duplicate stage gates. Appending was rejected to prevent duplicate publication. |
| Keep verification as direct dependency and independently validate all upstream gates. | Preserves existing sequence while preventing stale or incomplete implementation/review evidence from surviving verification success. |
| Bind diff identity to canonical repository plus exact SHAs/range and normalized patch fingerprint. | Branch names and summaries are not sufficient provenance. Status-only reporting was rejected because it permits stale or unrelated diffs. |
| Use a normative gate-artifact/status/check/supersession contract. | Prevents implementations from interpreting unknown or superseded evidence inconsistently. |
| Use the explicit state/action matrix and prohibit automatic dirty-work mutation. | Preserves user work and maps staged/unstaged/untracked content deterministically instead of silently committing it. |
| Separate branch/push/PR authorization records. | Prevents one approval from being extended across distinct side effects or changed targets/diffs. |
| Require migration preflight and stop conditions. | Prevents an inconsistent active rollout or rewriting historical evidence. |
| Leave API/auth/vendor unselected and capability observed at run time. | Requirements permit no assumed external integration. A future implementation decision requires evidence and separate approval. |
| Preserve draft-only fallback. | Allows accurate package preparation without GitHub access while keeping all mutations fail-closed. |

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| A stale or unrelated diff could be pushed or published. | Deterministic identity, immediate reread/comparison, no publishable dirty representation, and gate reruns on mismatch. |
| Gate implementations disagree on status or staleness. | Normative fields, allowed statuses/check results, latest-revision binding rule, and explicit supersession. |
| Dirty work is staged or committed unexpectedly. | Read-only default, explicit matrix, no cleanup/stash/amend/overwrite, and explicit conversion authorization plus gate reruns. |
| Base or remote is assumed incorrectly. | Explicit canonical/target discovery and block on ambiguity; no silent fallback. |
| Framework authorization is mistaken for side-effect consent. | Independent run-scoped, attributable records for branch/push/PR. |
| Retry occurs after scope/diff change. | Recompute state/diff and repeat gates; reauthorization for changed target/diff. |
| Migration leaves active references inconsistent. | Preflight inventory and mandatory stop conditions; migration notes with dispositions. |
| A partial push/PR failure is misreported. | Record completed effects and actual failure separately; report PR URL only after successful PR creation. |
| Secrets enter artifacts or logs. | Least-privilege capability, secret exclusion, and no credential fields in identity/gate/auth records. |

## Requirement traceability

| Requirements | Architectural support |
|---|---|
| FR-1–3; AC-1–2 | Read-only discovery, canonical repository/remote/base/context, capability check, and draft-only/blocked outcomes. |
| FR-4, FR-23–25; AC-3, AC-19 | State/action matrix, no dirty-work mutation by default, explicit committed conversion, and exact gate reruns. |
| FR-5–6; AC-4–5 | Repository convention, feature fallback, discovered base, no direct base mutation, observed-only protection claims. |
| FR-7; AC-6 | Evidence-grounded title/body/check/list data and unsupported-claim omission. |
| FR-8, FR-18–22; AC-7–10, AC-18 | Normative upstream artifact schema, required-check semantics, binding/supersession/staleness, and immediate diff check. |
| FR-9, FR-26–29; AC-11, AC-20 | Separate default-denied, attributable, run/target/diff-scoped branch/push/PR authorizations and reauthorization. |
| FR-10, FR-12; AC-12, AC-13 | Distinct draft/failed/created outcomes and one replacement final stage. |
| FR-11, FR-13; AC-13–14 | Stage registration, verification dependency, component/skill boundaries, and consistent pre-effect gate behavior. |
| FR-14–17; AC-17 | Canonical repository identity, exact SHAs/range/merge base/fingerprint, representation rules, and immediate comparison. |
| FR-30–33; AC-15, AC-21 | Migration inventory/disposition/preflight, stop conditions, and future migration record. |
| NFR-1; AC-16 | Secret exclusion and least-privilege capability. |
| NFR-2, NFR-5 | Auditable repository/diff/gate/auth/outcome records tied to artifacts. |
| NFR-3–4 | Draft-only compatibility and fail-closed mutation behavior. |

## Readiness and unresolved questions

- No blocking product ambiguity remains for the revised architecture.
- GitHub API, authentication, and capability mechanism remain deliberately unselected.
- Branch protection remains a conservative assumed policy and must not be described as technically enabled unless observed evidence exists.
- Migration external-consumer results are unknown until implementation preflight; that inventory is a rollout gate, not an assumed absence.

## Architecture gate

- **Revision gate:** Ready for Design Review re-check.
- **DR-1:** Closed by deterministic diff identity and immediate pre-effect comparison.
- **DR-2:** Closed by the normative gate-artifact/status/check/supersession/staleness contract.
- **DR-3:** Closed by the state/action matrix and explicit committed-conversion path.
- **DR-4:** Closed by separate default-denied, attributable, current branch/push/PR authorizations.
- **DR-5:** Closed by migration inventory, dispositions, and rollout stop conditions.
- **No actual side effect occurs in this run:** No PR, branch, commit, push, staged/unstaged change, discard, cleanup, GitHub operation, or framework implementation edit is performed or authorized by this architecture revision.
