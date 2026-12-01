# GitHub PR Automation Migration Notes

## Disposition

The active final workflow stage is migrated in place from `pull-request` to exactly one `github-pull-request`. The stage remains directly dependent on `verification`. This is a framework/local-deliverable migration; no branch, commit, push, GitHub call, or PR was created.

## Active and historical inventory

| Reference | Classification | Disposition |
|---|---|---|
| `SDLCWorkflowConfig.json` `pull-request` stage | `requires migration` | Replaced by exactly one `github-pull-request` stage in local framework configuration. |
| `SDLCWorkflowConfig.json` legacy skill reference | `requires migration` | Mapped to `skills/github-pr/SKILL.md`. |
| `.github/agents/PRAgent.agent.md` | `explicitly mapped` | Updated to discovery, gate/diff, worktree, branch/base, separate authorization, outcome, and draft/fail-closed behavior. |
| `.github/agents/SDLCOrchestrator.agent.md` | `explicitly mapped` | Updated to dispatch `github-pull-request` as the final stage and enforce migration/diff/gate/authorization stops. |
| `instructions/sdlc-workflow.instructions.md` | `explicitly mapped` | Updated stage-order name and side-effect authorization wording to remove stale interpretation. |
| `skills/github-pr/SKILL.md` | `explicitly mapped` | New active GitHub-aware PR skill. |
| `skills/pull-request/SKILL.md` | `preserved historical` | Not registered by the workflow; retained only as historical compatibility text. It must not become a second active final stage or skill reference. |
| `docs/sdlc/currency-conversion-2026-11-25/**` | `preserved historical` | Historical evidence and existing legacy references remain unchanged. |
| `docs/sdlc/github-pr-automation-2026-11-26/{requirements.md,architecture.md,design-review.md,implementation-plan.md}` | `preserved historical` | Migration evidence remains unchanged. |
| External or hard-coded consumers discoverable only outside this workspace | `requires migration` | No external consumer is proven absent or inferred present. These are unresolved prerequisites to broader rollout, not blockers to local framework editing or static validation. |
| Known active external/hard-coded consumer with unsafe/unknown classification | `requires migration` | Broader external rollout stops until safely classified as preserved historical, explicitly mapped, or requires migration and approved accordingly. |

## Compatibility behavior

- New runs register `github-pull-request` only.
- Historical run artifacts that refer to `pull-request` remain unchanged.
- The legacy skill and historical stage names are not active duplicate registrations.
- A draft remains valid without repository context or capability, but does not authorize branch creation, push, or PR creation.
- Successful PR creation includes a returned URL; draft, blocked, failed, and partial outcomes contain no fabricated URL.

## Migration rollout disposition

**Local framework rollout:** permitted for the deliverables in the approved implementation scope. The in-workspace inventory found no active duplicate final PR-purpose registration after replacement.

**Broader external rollout:** blocked until external consumers are discoverable and mapped. Consumers not discoverable from this workspace are unresolved rollout prerequisites and must not be presumed absent or silently mapped. If a known active external/hard-coded consumer cannot be safely classified, broader rollout remains blocked even though local framework editing is complete.

## Stop rules

Broader or local rollout stops on:

- both `pull-request` and `github-pull-request` active PR-purpose final registrations;
- an unmapped active dependency, agent, skill, instruction, or hard-coded consumer in the workspace;
- missing required local deliverable or inconsistent guidance;
- rewrite of historical evidence;
- a known unclassifiable active external/hard-coded consumer for broader external rollout;
- incomplete external inventory for broader external rollout only.

Incomplete external inventory does not stop approved local framework changes or static validation. Local repository side effects additionally stop on stale/missing/unknown gate evidence, mismatch of repository/diff identity, dirty-state ambiguity, missing capability, or missing/invalid/non-attributable independent branch/push/PR authorization.
