# Implementation Plan: GitHub Pull Request Automation

## Status

- **Run ID:** `github-pr-automation-2026-11-26`
- **Stage:** Implementation Planning
- **Requirements:** [requirements.md](./requirements.md)
- **Architecture:** [architecture.md](./architecture.md)
- **Design review:** [design-review.md](./design-review.md) — **ACCEPT**
- **Gate:** **PASS FOR LOCAL FRAMEWORK CHANGES** — external consumer inventory is a prerequisite to broader rollout, not to editing the requested local deliverables.
- **Implementation work:** none; this document is planning-only.
- **No side effects:** no Git/GitHub operation, PR creation, branch creation, commit, push, or implementation-file edit is authorized or performed.

## Scope and implementation gate

The accepted design replaces the existing final `pull-request` stage with exactly one `github-pull-request` stage. The implementation must preserve draft-only behavior and make every branch, push, and PR mutation independently authorized and fail-closed.

Read-only repository discovery, diff identity, upstream gate validation, and draft preparation are in scope. No vendor/API/auth mechanism is selected. Runtime capability and credential checks may be modeled and documented, but must not fabricate availability or expose secrets.

Proceed with local framework implementation if the migration preflight in Task 1 passes for in-workspace deliverables. External consumers that are not discoverable from this workspace are unresolved rollout prerequisites and must be recorded, but they do not block editing or validating the requested local framework files. A broader external rollout is blocked until its external inventory is discoverable and mapped; a known active external consumer that cannot be safely classified blocks that external rollout. A preflight result must not infer or rewrite unknown consumers.

## Migration reference inventory

| Reference | Location | Classification / disposition | Required action |
|---|---|---|---|
| Active stage ID `pull-request` | `SDLCWorkflowConfig.json` | Active legacy final stage | Replace with exactly one `github-pull-request`; preserve verification dependency |
| Pull Request skill reference | `SDLCWorkflowConfig.json` | Active legacy skill reference | Map to `skills/github-pr/SKILL.md` |
| Pull Request agent guidance | `.github/agents/PRAgent.agent.md` | Active framework guidance | Update to Git discovery, gate/diff, authorization, and draft/fail-closed behavior; point to new skill |
| Orchestrator stage order | `.github/agents/SDLCOrchestrator.agent.md` | Active framework guidance | Replace final Pull Request name with `github-pull-request` and describe exact fail-closed handoffs |
| Workflow stage text | `instructions/sdlc-workflow.instructions.md` | Active guidance; stale name/order risk | Update only if the implementation review confirms the PR list and side-effect rule still conflict after config/agent changes |
| Legacy PR skill | `skills/pull-request/SKILL.md` | Historical compatibility | Keep only if it is clearly historical/non-active; do not register or duplicate an active final stage |
| Historical PR artifacts and status | `docs/sdlc/currency-conversion-2026-11-25/**` | Preserved historical evidence | Do not rewrite; existing `pull-request` stage references remain historical |
| Design/requirements migration references | `docs/sdlc/github-pr-automation-2026-11-26/{requirements.md,architecture.md,design-review.md}` | Historical/project migration evidence | Preserve as-is; migration notes must not require rewriting these artifacts |
| External/hard-coded consumers not discoverable in this workspace | Outside repository or discoverable only externally | **Unresolved rollout prerequisite** | Record as unresolved; do not infer, map, or rewrite it; this does not block editing or validating local framework deliverables |
| Known active external/hard-coded consumer | Discoverable outside or reported from an external source | Classification pending or unknown | If it cannot be safely classified, stop broader external rollout; otherwise disposition must be `preserved historical`, `explicitly mapped`, or `requires migration` before rollout |

The in-repository text search baseline found the active legacy registration and the historical-currency references identified above. It found no active duplicate final-stage registration. External consumers, if any, cannot be proven absent by repository-only inspection; they remain unresolved rollout prerequisites rather than blockers to local framework edits. A known active external consumer with no safe classification separately blocks broader external rollout.

## Exact file impact

### Update

1. `SDLCWorkflowConfig.json`
   - Replace the final `pull-request` registration with one `github-pull-request` registration.
   - Retain `verification` as its direct dependency.
   - Keep all earlier stages and mandatory sequence unchanged.
   - Set PR-specific inputs/outputs, `skills/github-pr/SKILL.md`, and a completion gate covering package, diff, gates, authorization, capability, and truthful outcome.

2. `.github/agents/PRAgent.agent.md`
   - Make it follow the accepted repository/worktree/diff/gate/authorization matrix.
   - Point to `skills/github-pr/SKILL.md`.
   - Remove or replace any guidance that could imply framework/draft approval grants side-effect permission.

3. `.github/agents/SDLCOrchestrator.agent.md`
   - Use the exact `github-pull-request` final-stage name.
   - Dispatch only in configured order and stop on gate, migration, diff, capability, or authorization failure.
   - Require distinct draft, blocked, failed, and created outcomes.

4. `instructions/sdlc-workflow.instructions.md`
   - **Conditional but likely essential:** update the final-stage name/order and PR side-effect paragraph if the existing generic “Pull Request” wording or stage list becomes inconsistent with `github-pull-request`.
   - It is essential if implementation leaves `Pull Request` as a workflow-stage ID or if it can imply that verification success or draft readiness authorizes mutation. Exact justification: stale stage-order text or authorization wording would contradict the config and AC-14/AC-21.
   - Do not add product requirements or make instruction text a second stage registry.

### Create

1. `skills/github-pr/SKILL.md`
   - Define discovery, exact diff identity, upstream artifact schema and status semantics, worktree matrix, branch/base policy, independent authorization, pre-effect revalidation, draft/partial/failure reporting, and secrets handling.

2. `docs/sdlc/github-pr-automation-2026-11-26/migration-notes.md`
   - Record replacement of `pull-request` with `github-pull-request`.
   - Include the inventory/dispositions, legacy fallback, active-registration stop conditions, required mappings, and rollout status.

3. `docs/sdlc/github-pr-automation-2026-11-26/implementation-plan.md`
   - This planning artifact only.

4. Test location (estimate)
   - Add `tests/sdlc-workflow-config.test.cjs` if a focused framework-config test is not already provided by project conventions. It should validate JSON structure and text guidance without invoking Git or GitHub.
   - If repository-native conventions avoid a new test file, use a focused Node static-validation script or existing test command, but preserve the same assertions.

No application source change is expected (`index.html`, `script.js`, `styles.css`, and `tests/script.test.cjs` remain unchanged unless verification discovers an unrelated framework regression).

## Ordered tasks

### Task 1 — Migration preflight and stop gate

- **Prerequisites:** Accepted requirements, architecture, and Design Review; repository search complete.
- **Actions:**
  1. Search in-repository JSON/Markdown for `pull-request`, `github-pull-request`, stage dependencies, agent/skill references, and hard-coded active consumers.
  2. Classify every reference as `preserved historical`, `explicitly mapped`, or `requires migration`.
  3. Confirm exactly one existing PR-purpose active final stage before replacement and exactly one after.
  4. Record external consumer visibility separately: consumers not discoverable from this workspace are unresolved rollout prerequisites; known active external/hard-coded consumers must be classified or marked as blockers to broader rollout.
- **Stop conditions:**
  - Both stage IDs are active PR-purpose final stages.
  - An active registration, dependency, agent, skill, instruction, or hard-coded consumer is inconsistent or unmapped.
  - A required active deliverable or registration is missing.
  - Compatibility would require rewriting historical evidence.
  - A known active external/hard-coded consumer cannot be safely classified is a stop only for broader external rollout, not for local framework edits.
- **Done for local implementation when:** the in-workspace inventory is complete, every in-workspace disposition is explicit, and no local stop condition remains. Unresolved external consumers must be recorded as rollout prerequisites, not inferred or rewritten.
- **Done for broader rollout when:** the external consumer inventory is complete and every known external active/hard-coded consumer is safely classified and mapped or approved as preserved historical.
- **Traceability:** AC-15, AC-21; FR-30–FR-33.

### Task 2 — Update workflow configuration

- **Prerequisites:** Task 1 passes.
- **Actions:**
  - Replace the final `pull-request` entry with `github-pull-request`.
  - Ensure one final stage exists and its direct dependency is `verification`.
  - Add the required inputs, outputs, `skills/github-pr/SKILL.md`, and complete gate text.
  - Preserve earlier stage order and no duplicate PR purpose.
- **Done when:** parsed config has exactly one final PR-purpose stage named `github-pull-request`, `dependsOn` is `["verification"]`, and the old active ID has no active duplicate registration.
- **Traceability:** AC-13; FR-11–FR-12.

### Task 3 — Add the GitHub PR skill

- **Prerequisites:** Tasks 1–2.
- **Actions:**
  - Document read-only discovery and state distinction: repository root, branch, remotes, staged, unstaged, untracked, clean, merge state, base/head SHAs, range, representation, and fingerprint.
  - Include the normative gate-artifact fields, allowed statuses, check results, binding revision, supersession, and stale-evidence rules.
  - Include the clean/feature/base/staged/unstaged/untracked/mixed matrix.
  - Define separate branch/push/PR authorization statuses defaulting to denied.
  - Define the immediate pre-effect reread and compare sequence.
  - Require truthful draft/failed/partial/created outcomes and exclude secrets.
- **Done when:** the procedure covers every architecture state and side effect without granting inferred authorization or weakening fail-closed behavior.
- **Traceability:** AC-1–AC-12, AC-16–AC-20; FR-1–FR-29.

### Task 4 — Update PRAgent and SDLCOrchestrator

- **Prerequisites:** Tasks 2–3.
- **Actions:**
  - Point PRAgent to `skills/github-pr/SKILL.md`.
  - Add equivalent discovery, gate, diff, worktree, branch/base, independent authorization, capability, and fallback instructions.
  - Update orchestrator stage order to `github-pull-request` and enforce stop-on-gate behavior.
  - Ensure both guidance texts prohibit mutations from framework/draft approval and require separate per-effect permissions.
- **Done when:** static guidance has no conflicting stage ID, active skill, gate, authorization, or fallback semantics.
- **Traceability:** AC-14, AC-20–AC-21; FR-13, FR-26–FR-29.

### Task 5 — Update stale workflow instructions only if needed

- **Prerequisites:** Tasks 2–4.
- **Actions:**
  - Resolve the final stage name/list and any side-effect language that conflicts with the new config and agents.
  - If no conflict remains, make no edit and record the no-edit disposition in the migration notes.
- **Done when:** if edited, instructions describe `github-pull-request`, its verification dependency, and explicit independent authorization; if not edited, an evidence check proves it remains non-conflicting.
- **Traceability:** AC-14–AC-15; FR-12–FR-13.

**Justification for possible edit:** the current instruction says `Pull Request` in the workflow-order list and describes PR/push side effects generically. Updating it is essential only if implementation leaves those terms stale or they can be read as stage-order/authorization authority. It must not become a duplicate registry or imply draft/readiness equals authorization.

### Task 6 — Create migration notes

- **Prerequisites:** Tasks 1–5; no local implementation stop condition remains.
- **Actions:**
  - Record legacy-to-new stage replacement and compatibility behavior.
  - Include the complete reference inventory and dispositions.
  - State that historical `pull-request` artifacts are unchanged and that legacy skill text cannot be an active second final stage.
  - Record external limitations and any rollback or rollout stop.
- **Done when:** every active/historical reference has a disposition and the notes contain no unsupported external mapping claim.
- **Traceability:** AC-15, AC-21; FR-30–FR-33.

### Task 7 — Add focused framework validation

- **Prerequisites:** Tasks 2–6.
- **Actions:**
  - Parse `SDLCWorkflowConfig.json` and assert stage order, IDs, dependency, inputs/outputs, skill path, completion gate, and exactly one PR-purpose final stage.
  - Add static assertions for PRAgent, orchestrator, skill, instructions/migration text, required diff/gate/authorization phrases, and absence of credentials.
  - Exercise the failure matrices as test fixtures or review checklists; do not invoke Git/GitHub or mutate the worktree.
- **Done when:** focused checks pass and existing application tests pass.
- **Traceability:** AC-1–AC-21.

## Verification and test matrix

Project-native commands:

- `node --test tests/script.test.cjs`
- `node --check script.js`
- `node --check tests/script.test.cjs`
- `node -e "JSON.parse(require('fs').readFileSync('SDLCWorkflowConfig.json','utf8'))"`
- Repository-wide read-only static search for stage/skill/agent references.

Add `node --test tests/sdlc-workflow-config.test.cjs` if the estimated test file is created.

| Test / check | Expected result | Acceptance criteria |
|---|---|---|
| Parse config | Valid JSON; required workflow fields parse | AC-13, AC-21 |
| Config stage order | Exact required order ending in one `github-pull-request` | AC-13 |
| Exactly one active PR stage | No active `pull-request` final duplicate; legacy skill/ID is historical only | AC-13, AC-15, AC-21 |
| Verification dependency | Final stage depends directly on `verification` | AC-13 |
| Required config fields | PR stage has agent, `skills/github-pr/SKILL.md`, inputs, outputs, completion gate | AC-13 |
| Guidance consistency | Config, PRAgent, orchestrator, skill, and essential instructions agree on gates and fallback | AC-14 |
| Migration inventory | Every in-repository reference disposed; undiscoverable external consumers recorded as unresolved rollout prerequisites; any known unclassifiable active external consumer is marked as a rollout stop | AC-15, AC-21 |
| Git context fixture: clean | Repository root, branch, remotes, clean state, committed identity recorded | AC-1 |
| Non-Git/no remote/no capability | No mutation attempted; limitation and draft outcome recorded | AC-2 |
| Staged/unstaged/untracked/mixed fixtures | No implicit staging/commit/cleanup/branch/push/PR; exact reason recorded | AC-3, AC-19 |
| Branch convention fixtures | Documented convention wins; otherwise `feature/<kebab-case-short-description>` | AC-4 |
| Base and protected-base fixtures | Discovered base used; no direct commit/push to base; no unsupported protection claim | AC-5 |
| Draft package fixture | Title/body include evidence-grounded motivation, changes, ACs/artifacts, checks, limitations, and checklist | AC-6 |
| Missing/incomplete implementation gate | PR mutation blocked; failing condition identified | AC-7 |
| Missing/incomplete/blocked code review | Blocking/high findings prevent mutation and are reported | AC-8 |
| Missing/incomplete/failed/blocked verification | Mutation blocked; complete non-blocking limitation may be reported in draft | AC-9 |
| Diff mismatch fixture | Repository/range/fingerprint mismatch blocks mutation and names rerun gate | AC-10, AC-17 |
| Authorization matrix | Missing/invalid branch/push/PR status blocks only that effect; no implied coverage | AC-11, AC-20 |
| Draft, success, partial, failure fixtures | Created result includes URL only after success; other outcomes contain no fabricated URL | AC-12 |
| Gate schema fixtures | Missing fields become unknown; statuses and required-check values follow allowed semantics | AC-18 |
| Supersession fixtures | Latest revision binds; old revision remains in history and stale state blocks mutation | AC-18 |
| Dirty conversion fixture | Explicit inclusion and commit conversion reruns all affected gates; unrelated work remains untouched | AC-19 |
| Secrets fixture | Run artifact, log, draft, and diff record contain no token/credential fields | AC-16 |
| Existing application suite | `node --test tests/script.test.cjs` remains passing; no app behavior regression | Regression |

No test may execute an actual Git mutation or GitHub API side effect. Static/fixture tests must prove that those operations are gated before implementation of a capability.

## Stop conditions

Local implementation stops when:

- the accepted requirements/architecture/design-review baseline is changed without a new accepted disposition;
- migration inventory finds both active PR-purpose stage IDs or another unmapped active/hard-coded consumer in the workspace;
- a required config, agent, skill, instruction, or migration deliverable is missing or inconsistent;
- a gate artifact lacks required fields or has incomplete/failed/blocked/unknown status;
- implementation, code-review, or verification evidence is stale, superseded, mismatched, or another run;
- repository identity, remote/base/head, exact range, representation, or patch fingerprint is unknown or mismatched;
- staged/unstaged/untracked/mixed content is not explicitly converted or would alter unrelated work;
- branch/base/remote ambiguity would permit a mutation;
- any branch/push/PR authorization is missing, invalidated, unattributable, or not scoped to the exact target/diff;
- capability/credentials are unavailable or invalid;
- or the actual effect result is unknown or cannot be reported truthfully.

A local stop permits draft preparation only if its evidence is sufficient; it does not permit branch creation, commit, push, or PR creation.

Broader external rollout also stops when the external consumer inventory is incomplete or when a known active external/hard-coded consumer cannot be safely classified. External consumers not discoverable from this workspace remain unresolved rollout prerequisites and do not by themselves stop local editing or validation. No external consumer may be presumed absent or silently mapped.

## Risks and assumptions

- **No GitHub vendor/API/auth mechanism is selected.** Capability must remain a runtime input and implementation must fail closed.
- **External consumers are not fully observable from this repository.** Migration preflight must record external/not-discoverable consumers as unresolved rollout prerequisites. They do not block local framework edits, but complete external inventory and safe classification are required before broader rollout. A known active external consumer that cannot be classified blocks that rollout.
- **The legacy skill may remain only for compatibility.** It must not be linked as an active config skill or contain text that makes it a second active final stage.
- **Dirty-work conversion is high-risk.** The plan does not authorize staging, commit, branch switching, or cleanup; implementation is limited to guidance/config artifacts unless a later run separately approves actual mutation behavior.
- **No package manifest exists.** Validation uses Node built-in test/runtime commands already evidenced in the repository; do not add npm tooling solely for this change.
- **Branch protection is not assumed observed.** Guidance may treat base branches conservatively but must not claim actual protection without evidence.

## Implementation readiness decision

**READY FOR LOCAL FRAMEWORK IMPLEMENTATION**, subject to Task 1 migration preflight passing for in-workspace deliverables and no local implementation stop condition remaining. External consumers not discoverable from this workspace are unresolved prerequisites to broader rollout and must be recorded, but they do not block editing or validating these local deliverables. A broader rollout remains gated on the external inventory and on safely classifying every known active external/hard-coded consumer. No implementation task may bypass the migration gate or execute Git/GitHub side effects as part of this run.
