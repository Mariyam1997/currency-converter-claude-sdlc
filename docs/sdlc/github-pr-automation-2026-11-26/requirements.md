# GitHub Pull Request Automation Requirements

## Run metadata

- **Project:** Agentic SDLC framework
- **Run ID:** `github-pr-automation-2026-11-26`
- **Stage:** Requirements (revised for Design Review findings)
- **Status:** Revised requirements gate passed; downstream architecture/design artifacts require no new product decision, and implementation planning remains blocked until their existing findings are dispositioned
- **Scope basis:** User request and existing workflow configuration, instructions, PRAgent, SDLCOrchestrator, and pull-request skill
- **Revision:** Added normative requirements for exact diff identity/comparison, gate evidence/status/staleness, worktree-state mutation, per-side-effect authorization, and migration preflight compatibility.

## Revision history

| Revision | Change | Disposition |
|---|---|---|
| Initial requirements | Established the GitHub PR automation scope, draft-only fallback, and baseline acceptance criteria. | Baseline sent to Architecture and Design Review. |
| Requirements revision 1 | Addressed design-review blocking findings DR-1 through DR-5 by replacing ambiguous references with explicit, observable requirements and acceptance criteria. | This revision preserves the original scope and decision history; no framework, architecture, design-review, or migration implementation files are changed by this requirements-only update. |

## Goal and actors

Enhance the reusable Agentic SDLC framework to prepare and, when explicitly authorized and technically supported, create pull requests for GitHub repositories. The workflow must establish the Git/repository context, use an approved feature-branch policy, and refuse PR creation unless implementation, code review, and verification completion have been validated.

Actors are the user authorizing repository side effects, the SDLC Orchestrator coordinating stage gates, the PR Agent preparing/creating a PR, and the Git/GitHub capabilities available in a repository run.

## Existing context and constraints

- `SDLCWorkflowConfig.json` currently ends with a `pull-request` stage, dependent on verification. Its execution policy requires repository capability for PR creation.
- Workflow instructions require explicit authorization for PR creation and pushing, and require a ready-to-submit draft when creation is unavailable or unauthorized.
- The current PRAgent and `skills/pull-request/SKILL.md` require accurate summaries, evidence, and authorization, but do not require Git-state discovery or explicit pre-creation validation of all upstream completion gates.
- No GitHub workflow integration is present in the inspected project context. The user states that the current workspace is not a Git repository. This task must not attempt repository operations or create an actual PR.
- The requested implementation scope is to update the workflow config, PRAgent, and SDLCOrchestrator; add `skills/github-pr/SKILL.md`; add a `github-pull-request` stage; and create `migration-notes.md`.
- The current task is requirements-only. No framework implementation, GitHub integration, branch, push, or PR creation is authorized by this requirements request.

## In scope

1. Make Git repository and working-tree discovery an explicit prerequisite to GitHub PR work.
2. Specify a conservative feature-branch and protected-base-branch policy, including naming assumptions.
3. Generate an accurate PR title/body and reviewer checklist from approved SDLC artifacts.
4. Require a pre-creation gate check for implementation completion, code-review completion, and verification completion.
5. Register a GitHub-specific PR stage and define its responsibilities, dependencies, inputs, outputs, and completion gate.
6. Document migration and compatibility considerations in `migration-notes.md` as part of the future implementation.
7. Preserve authorization boundaries, existing workflow gates, and truthful reporting when GitHub operations are unavailable.

## Out of scope

- Creating a PR, branch, commit, or push during this requirements task.
- Implementing the requested framework changes or connecting a live GitHub integration.
- Changing the existing SDLC stages before the GitHub PR stage, except where architecture later identifies a necessary dependency adjustment.
- Choosing a specific GitHub API, authentication mechanism, branch-protection configuration, or tool/vendor not already established by the project.
- Automatically resolving review findings, waiving verification failures, committing/staging user changes, or bypassing repository protections.

## Functional requirements

- **FR-1 — Repository discovery:** Before attempting GitHub PR operations, the workflow must determine whether the working directory is inside a Git repository and identify its repository root, current branch, configured remotes, and working-tree state. It must report the discovery outcome.
- **FR-2 — Change-state awareness:** Discovery must distinguish at least tracked modifications, staged changes, untracked files, and a clean working tree. It must identify the branch and remote intended for the PR, rather than silently infer or substitute them.
- **FR-3 — Safe handling of unavailable context:** If the workspace is not a Git repository, has no usable GitHub remote, or the required GitHub capability is unavailable, the workflow must not create a branch, push, or PR. It may prepare a draft only from available and verified evidence, and must explain what is unavailable.
- **FR-4 — Preserve unrelated work:** The workflow must not stage, commit, discard, overwrite, or include uncommitted changes without explicit authorization. It must establish that the exact proposed PR diff corresponds to the implementation and verification evidence. Unrelated or unverified changes block creation until resolved.
- **FR-5 — Branch policy:** PR work must target a feature branch, not commit directly to the base branch. Use a repository-documented branch naming convention when one exists; otherwise use `feature/<kebab-case-short-description>`. Resolve the base branch from the repository's configured/default GitHub branch when available; do not assume that every repository uses `main`.
- **FR-6 — Protected-base assumption:** Treat `main`, when present, and the repository's configured default/base branch as protected: do not push commits directly to them or bypass protection. The workflow must not claim that protection is technically enabled unless that state has been observed. If the branch policy or capability cannot be confirmed, stop before the affected side effect and report the condition.
- **FR-7 — PR content:** Prepare a concise, accurate title and body containing the change motivation, summary of changes, relevant acceptance criteria/artifacts, exact checks and results, known limitations/risks, and a reviewer checklist when useful. Do not claim checks, approvals, or outcomes that are not evidenced.
- **FR-8 — Pre-creation validation:** Immediately before every branch creation, push, and PR creation side effect, validate that:
  - implementation is marked complete and its delivered diff is identifiable;
  - the code-review report and gate are complete, with no unresolved blocking or high-severity findings;
  - the verification report and gate are complete, with no unresolved required-check blockers; and
  - the proposed PR diff still matches the reviewed and verified diff.
  Missing, stale, failed, blocked, or materially mismatched evidence must stop creation and identify the failing condition. Non-blocking, documented limitations may be included in the PR body when the verification gate is complete.
- **FR-9 — Authorization and capability:** Creating a branch, push, or PR requires an explicit, current, attributable user authorization record and a permitted capability. Authorization for the framework enhancement alone is never a side-effect permission. The permissions for branch creation, push, and PR creation are separate and default denied.
- **FR-10 — Creation reporting:** Report whether a PR was created. Include its URL and metadata only after successful creation; otherwise provide the prepared draft when possible and state the reason creation did not happen. Never report a draft as a created PR.
- **FR-11 — Workflow registration:** The workflow configuration must expose a `github-pull-request` stage with ordered dependency on successful verification, PR-specific inputs/outputs, the GitHub PR skill, and a completion gate covering preparation, pre-creation validation, authorization, capability, and truthful outcome reporting.
- **FR-12 — Stage interpretation:** For purposes of the requested enhancement, interpret `github-pull-request` as the GitHub-aware successor/replacement for the existing final `pull-request` stage, not as a second stage that duplicates PR preparation/creation. Preserve the existing draft-only fallback. Record the final stage migration and any compatibility impact in `migration-notes.md`.
- **FR-13 — Agent and skill guidance:** The updated PRAgent and SDLCOrchestrator guidance and new `skills/github-pr/SKILL.md` must consistently implement the repository-discovery, branch-policy, gate-validation, authorization, and fallback requirements above. The orchestrator must stop progression or side effects when a required gate fails.

### Normative diff identity and comparison

- **FR-14 — Diff provenance:** Every implementation, code-review, verification, and proposed-PR artifact set must retain a diff identity containing: the run ID; repository identity (when established); intended remote and base/head branch names; exact base and head commit SHAs or an equivalent immutable commit range; and a normalized patch fingerprint over the exact proposed change set. The record must distinguish a committed diff from staged, unstaged, or untracked content and identify the artifact revision that produced or reviewed it.
- **FR-15 — Repository comparison:** Repository identity is the observed repository root plus, when available, a canonical remote identity. A local branch name alone is not repository or diff identity. A base/head branch name is comparative context only; exact commit SHAs and the normalized patch fingerprint are binding. Any placeholder or unavailable identity blocks side effects.
- **FR-16 — Immediate comparison:** Immediately before branch creation, push, or PR creation, the workflow must reread repository state and compare the current immutable commit range and normalized patch fingerprint with the implementation, code-review, and verification diff identities. It must confirm that the run and artifact revisions are binding. If state changed, evidence is stale/superseded, or a material patch difference exists, the affected side effect stops and the required upstream gate or gates must be rerun.
- **FR-17 — Representation rules:** A committed diff may be represented by an exact commit range and patch fingerprint. A staged-only diff, unstaged tracked diff, or untracked file set may not be substituted for a committed implementation diff. Inclusion requires separate authorization, conversion of the exact approved content into an exact commit/diff, and rerun of affected upstream gates. A merge commit, branch tip, or dirty worktree is not the reviewed/verified diff unless its exact range and fingerprint are tied to that evidence.

### Normative gate artifact contract

- **FR-18 — Required artifact fields:** Gate evidence for implementation, code review, and verification must include `run_id`, `stage_id`, `artifact_id`, `artifact_revision`, `artifact_timestamp`, `status`, `evidence_references`, `diff_identity`, and `superseded_by` when superseded. A missing required field is `unknown` and blocks PR creation.
- **FR-19 — Allowed status values:** The only normative gate statuses are `complete`, `incomplete`, `failed`, `blocked`, and `unknown`. No unlisted status may be silently treated as pass.
- **FR-20 — Required-check semantics:** Every upstream gate and named required check must have an explicit result. `pass` means the check completed and satisfied its acceptance condition; `fail` means it ran and did not satisfy it; `blocked` means it could not complete because of a gate condition; `unknown` means no current binding result exists. `incomplete`, `failed`, `blocked`, and `unknown` are hard stops.
- **FR-21 — Binding evidence and supersession:** The latest completed artifact revision for the same run and stage is binding. A later `incomplete`, `failed`, `blocked`, or `unknown` rerun supersedes it and becomes blocking. Reruns preserve prior revisions in decision history or link them through `superseded_by`; they must not silently overwrite history.
- **FR-22 — Staleness and freshness:** Evidence is stale when it belongs to another run, is superseded, no longer matches the current proposed diff, repository state or the exact commit range changed after evidence was recorded, a prerequisite gate became incomplete/failed/blocked/unknown, or the artifact revision is not the latest binding revision. Reading an old report does not refresh stale evidence; the affected gate must rerun and record a new binding revision.

### Normative worktree and mutation state matrix

The workflow has a read-only default. It must record repository/worktree state before any action and must not infer mutation permission from draft availability.

| Repository/worktree state | Branch/push/PR mutation | Required disposition |
|---|---|---|
| Clean worktree; current branch is an eligible feature branch | Branch creation prohibited. Push permitted only with separate push authorization and matching committed diff. PR permitted only with separate PR authorization and all gates. | No local mutation; use the exact committed diff. |
| Clean worktree; current branch is the configured base/default or a protected base | Branch creation permitted only after base/branch policy is confirmed and separate branch authorization. Push/PR: no direct base mutation; push only to an explicitly authorized feature branch, then PR may be created. | Create or confirm an eligible feature branch before remote operations; never commit/push directly to the base. |
| Clean worktree; current branch is a feature branch but not the intended/selected branch | No branch creation unless explicitly creating/selecting an authorized feature branch. Push/PR blocked until intended branch, remote, and base are explicitly resolved. | No silent branch switching or target substitution. |
| Staged changes only | No implicit staging (already staged), committing, branch creation, push, or PR. | Compare staged content with the approved diff. Explicit inclusion authorization requires exact staged content to become a committed diff and rerun affected gates. |
| Unstaged tracked modifications only | No implicit commit, branch creation, push, or PR. | No staging or commit without explicit inclusion authorization. Convert only approved content into a commit and rerun affected gates. |
| Untracked files | No implicit inclusion, staging, commit, branch creation, push, or PR. | Classify every file. Exclude it and leave it untouched, or obtain explicit inclusion authorization and rerun affected gates. Stop if required approved implementation is untracked. |
| Mixed staged, unstaged, and/or untracked changes | No automatic staging, committing, cleanup, discard, overwrite, branch switching, or push. | Preserve each component and block creation unless the exact approved subset is represented by a committed diff and all gates pass after reruns. |

- **FR-23 — Allowed mutations:** Staging, committing, branch switching, branch creation, push, and PR creation are mutation operations governed by the matrix. Discovery and read-only diff inspection require no side-effect authorization. The workflow may not stage/commit by fallback, nor discard, overwrite, clean, stash, amend, or delete work automatically.
- **FR-24 — Feature-branch conversion:** Before staged or unstaged content is represented in the PR, the workflow must identify the exact content, obtain explicit inclusion authorization, convert only that authorized content into an exact commit/diff, record old and new identities, and rerun affected implementation, code-review, and verification gates. Unrelated content remains untouched and excluded.
- **FR-25 — Base and feature branch effect:** Direct commit or push to a base/default branch is prohibited. A feature branch must use the repository convention or stated fallback and have an explicitly identified base and remote. If the branch/base/remote combination is ambiguous or unusable, block mutation and may offer a draft only.

### Normative authorization record

- **FR-26 — Separate authorization fields:** The authorization record must contain `run_id`, user/actor attribution, scope/artifact revision, intended repository/remote/base/feature branch, exact diff identity, timestamp/revision, and independent statuses for `branch_create_authorized`, `push_authorized`, and `pr_create_authorized`. Every status is `denied`, `granted`, or `expired/invalidated` and defaults to `denied`.
- **FR-27 — No implied coverage:** Framework-change, draft, or PR authorization alone does not authorize branch creation or push. Branch creation does not imply push, and push does not imply PR creation.
- **FR-28 — Reauthorization:** Authorization is valid only for the recorded scope and target. A new run, repository, remote, base, feature branch, diff, commit range, inclusion set, or material state change requires explicit extension or reauthorization. Expiration, invalidated credentials, or a superseding gate invalidates the affected permission.
- **FR-29 — Attribution and retry:** The record must identify the accountable actor who granted it and may not rely on inferred consent. A retry may repeat the same in-scope authorization only if it remains current and every gate/diff check is repeated; it may not extend scope to a changed target or diff.

### Normative migration preflight

- **FR-30 — Migration inventory:** Before implementation replaces or renames the final stage, preflight must inventory in-repository stage IDs and dependencies, SDLC Orchestrator/PRAgent references, skill/workflow references, configuration registrations, and discoverable external or hard-coded consumers of `pull-request` or `github-pull-request`.
- **FR-31 — Consumer disposition:** Every historical or active consumer must be `preserved historical`, `explicitly mapped`, or `requires migration`; external mapping limitations must be identified. Existing run artifacts are preserved and not rewritten. New runs use `github-pull-request` only.
- **FR-32 — Compatibility stop condition:** Migration stops when active registrations contain both `pull-request` and `github-pull-request` as PR-purpose final stages; an active dependency, agent/skill reference, hard-coded stage ID, or consumer is inconsistent or unmapped; a required active registration/deliverable is missing; or safe compatibility requires rewriting evidence. An unresolved external inventory is reported and blocks rollout if an active/hard-coded consumer cannot be safely classified.
- **FR-33 — Migration record:** Implementation must record the replacement, legacy fallback/compatibility behavior, and consumer dispositions in `migration-notes.md`. The legacy `pull-request` skill/artifact may remain only for historical compatibility and must not register a second active final PR stage.

## Applicable non-functional requirements

- **NFR-1 — Safety and least privilege:** GitHub credentials and tokens must not be written to workflow artifacts, PR content, or logs. Operations must use only the access needed for the explicitly authorized task.
- **NFR-2 — Auditability:** Record the selected repository, branch, remote, relevant Git state, validation decisions, authorization status, and final PR outcome in the run artifacts, without exposing secrets.
- **NFR-3 — Reliability:** A failure or unavailable capability must fail closed for branch/push/PR side effects and leave a clear, actionable status rather than implying success.
- **NFR-4 — Compatibility:** Existing non-GitHub/draft-only use remains supported. The workflow must not require GitHub access for a run that only prepares a PR draft.
- **NFR-5 — Traceability:** PR claims and links to checks must be traceable to the implementation, code-review, verification, and requirements artifacts for that run.

## Decisions and assumptions

### Confirmed by the request

- Git awareness must cover repository status, current branch, remotes, and uncommitted changes.
- The enhancement must cover feature branches, branch naming, and assumptions about protection of `main`.
- PR content generation and pre-creation validation of implementation, code review, and verification completion are required.
- The config, PRAgent, and SDLCOrchestrator are to be updated; `skills/github-pr/SKILL.md`, a `github-pull-request` stage, and `migration-notes.md` are required deliverables for implementation.
- No actual PR is to be created in this task.

### Explicit assumptions / proposed defaults for Architecture to validate

- The new `github-pull-request` stage replaces/renames the existing final `pull-request` stage rather than duplicating it (FR-12).
- Repository-specific documented branch conventions take precedence; absent such a convention, the fallback name is `feature/<kebab-case-short-description>`.
- The configured/default branch is the base branch when discoverable. `main` is treated as protected when present, but actual protection is not presumed or claimed without evidence.
- A complete verification gate may contain non-blocking limitations; unresolved required-check blockers still prevent PR creation.
- Separate explicit authorization is required for branch creation, push, and PR creation; none is inferred from another or from framework-change approval. No authorization permits bypassing protection or silently altering unrelated user work.

These are proposed workflow defaults, not observations about the current workspace or guarantees about any future repository. Architecture must check consistency with existing repository conventions and surface any material policy change for human approval before implementation.

## Dependencies

- A Git executable and a repository context for repository-aware operations.
- A configured GitHub remote and a permitted GitHub capability for actual PR creation.
- Implementation, code-review, and verification artifacts with machine- or human-readable completion status sufficient to evaluate their gates.
- User authorization for branch creation/push and PR creation.

## Acceptance criteria

- **AC-1 — Git context recorded:** Given a GitHub PR workflow run in a Git repository, the run record identifies the repository root, current branch, remotes, and working-tree state, distinguishing staged, unstaged, and untracked changes.
- **AC-2 — Missing repository or remote fails closed:** Given a non-Git workspace or no usable GitHub remote/capability, the workflow performs no branch creation, push, or PR creation and reports the limitation. It may output a draft only when its evidence is available.
- **AC-3 — Uncommitted work is protected:** Given uncommitted or untracked changes, the workflow does not silently stage, commit, discard, or include them. Unrelated or unverified changes prevent PR creation, with the reason recorded.
- **AC-4 — Branch policy is observable:** Given a repository with a documented branch naming convention, that convention is used; otherwise any created feature branch follows `feature/<kebab-case-short-description>`. The PR base is the discovered configured/default branch when available.
- **AC-5 — Protected branch is not modified directly:** The workflow does not commit/push directly to `main` or the configured default/base branch, and does not claim branch protection is enabled without evidence. Unconfirmed required branch policy stops the affected side effect.
- **AC-6 — Complete PR package:** The draft title/body accurately summarizes motivation, changes, acceptance criteria/artifact references, check names and results, limitations/risks, and reviewer actions when useful; unsupported claims are absent.
- **AC-7 — Implementation completion is checked:** If implementation completion is missing, incomplete, or its diff cannot be identified, PR creation is blocked and the failing condition is reported.
- **AC-8 — Code-review completion is checked:** If code review is missing/incomplete or has unresolved blocking/high-severity findings, PR creation is blocked and the findings/gate state are reported.
- **AC-9 — Verification completion is checked:** If verification is missing/incomplete or has unresolved required-check blockers, PR creation is blocked. Completed verification with documented non-blocking limitations can proceed, with those limitations represented accurately in the PR body.
- **AC-10 — Current diff is validated:** If the proposed diff's repository identity, commit range, or normalized patch fingerprint differs materially from the implementation, review, or verification identity, PR creation is blocked until the relevant gates are rerun with current binding evidence.
- **AC-11 — Explicit authorization required:** For each attempted branch creation, push, and PR creation, the matching independently granted authorization status is current and attributable. Missing or invalid authorization for any attempted side effect blocks it. Authorization for the framework enhancement alone does not satisfy this criterion.
- **AC-12 — Outcome is truthful:** On successful PR creation the report contains the returned PR URL; on failure or draft-only completion it contains no fabricated URL and states why creation did not occur.
- **AC-13 — Stage is registered once:** The config exposes one final `github-pull-request` stage with verification dependency and the required inputs, outputs, skill, and completion gate; the previous PR purpose is migrated rather than duplicated.
- **AC-14 — Guidance is consistent:** PRAgent, SDLCOrchestrator, and `skills/github-pr/SKILL.md` all prescribe the same gate checks, Git/branch discovery, authorization boundary, and safe fallback behavior.
- **AC-15 — Migration is documented:** `migration-notes.md` describes the change from the existing `pull-request` stage to `github-pull-request`, compatibility/fallback behavior, and any workflow/config/agent/skill updates needed.
- **AC-16 — Secrets stay out of artifacts:** Tests or review of generated run artifacts/logging confirm that credentials/tokens are not recorded or copied into PR content.
- **AC-17 — Diff identity is binding:** Given implementation, code-review, and verification artifacts, the run record contains repository identity, intended remote/base/head, exact commit range or immutable SHAs, normalized patch fingerprint, and artifact revision. Immediately before a side effect, if the current identity or patch differs, mutation stops and the mismatch is reported.
- **AC-18 — Gate schema and staleness are enforced:** Every implementation/review/verification gate is evaluable under the required field/status/check semantics. Missing, superseded, stale, failed, blocked, incomplete, or unknown evidence prevents side effects; reruns preserve prior revisions and publish a new binding revision rather than overwriting history.
- **AC-19 — Worktree mutation is state-specific:** Given clean, feature-branch-only, staged, unstaged, untracked, or mixed work, the workflow follows the normative matrix: no staging/committing/cleanup/branch/push/PR mutation occurs by default, and only the explicitly authorized conversion path may include approved staged or unstaged content after affected gates rerun.
- **AC-20 — Authorization is separate and attributable:** A branch, push, or PR attempt has independent authorization status in a record attributed to a user/actor and scoped to the run, target, and exact diff. Missing or invalidated status blocks that side effect. Authorization for one side effect does not imply authorization for another.
- **AC-21 — Migration preflight prevents inconsistent rollout:** Before implementation of the migration, an inventory and disposition are produced for active/historical stage, agent, skill, config, and consumer references. Missing/mismatched active registrations or unmapped hard-coded active consumers cause a stop; `migration-notes.md` records mappings and legacy compatibility.

## Requirements-stage gate

- Goals, actors, scope, exclusions, constraints, functional and non-functional requirements, dependencies, assumptions, and uniquely identifiable acceptance criteria are documented.
- DR-1 is closed by FR-14 through FR-17 and AC-17.
- DR-2 is closed by FR-18 through FR-22 and AC-18.
- DR-3 is closed by FR-23 through FR-25 and AC-19.
- DR-4 is closed by FR-26 through FR-29 and AC-20.
- DR-5 is closed by FR-30 through FR-33 and AC-21.
- No external GitHub integration vendor/API or live repository capability is selected or assumed.
- **Revised requirements gate: PASS; no remaining requirements-stage blocker.** The requirements baseline is ready to support architecture revision and subsequent Design Review; this revises requirements only and does not itself change Architecture or Design Review artifacts.
- **Decision scope:** This revision authorizes no implementation, GitHub operation, framework edit, branch, push, or PR creation.
- **Work performed in this stage:** `requirements.md` only. No framework, architecture, design-review, migration, skill, or other run artifact was modified and no PR was created.
