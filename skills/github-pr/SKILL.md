---
name: github-pr
description: Discover Git state, validate binding SDLC evidence, prepare drafts, and govern explicitly authorized GitHub PR effects without selecting a vendor capability.
---

# GitHub Pull Request

The workflow uses this skill only for the configured `github-pull-request` final stage.

## Objectives
- Produce a truthful PR package and, only when separately authorized and permitted, perform one matching branch/push/PR effect.
- Keep discovery read-only by default and fail closed for all mutations.

## Discovery record
Before PR work, record:

- repository root and canonical repository identity;
- configured remotes and the intended remote/canonical GitHub identity;
- current branch and merge state;
- base and candidate head branch observations;
- staged, unstaged tracked, untracked, clean, and mixed state;
- exact base/head/merge-base SHAs, exact range, representation, and artifact revision;
- normalized patch fingerprint as `sha256:<lowercase-64-hex>`.

Repository identity is the canonical root plus a confirmed canonical remote identity when available. A branch name alone is not a repository or diff identity. Any placeholder or unavailable immutable SHA, merge base, remote identity, range, or fingerprint makes publication fail-closed.

For an exact committed diff, use merge-base-to-head content and normalize Git text line endings to LF, patch encoding to UTF-8, binary patch representation to canonical `--binary --full-index` form, preserve file identity fields, and SHA-256 hash the resulting bytes. A staged, unstaged, untracked, or mixed candidate is not committed implementation evidence.

Every gate, proposed-PR, and authorization record carries the same `diff_identity` structure:

```text
run_id
repository_canonical_id
intended_remote
base_ref
head_ref
base_sha
head_sha
merge_base_sha
range
representation
normalized_patch_fingerprint
artifact_revision
```

`representation` is exactly one of `committed`, `staged`, `unstaged`, `untracked`, or `mixed`. Only `committed` can satisfy a publication gate. Dirty content may be converted only through the explicit authorization and gate-rerun path below; a candidate dirty representation never substitutes for committed evidence.

## Gate-artifact contract
Implementation, code-review, and verification evidence must expose:

```text
run_id
stage_id
artifact_id
artifact_revision
artifact_timestamp
status
evidence_references[]
diff_identity
superseded_by
required_checks[]
```

Allowed status values: `complete`, `incomplete`, `failed`, `blocked`, `unknown`.

A missing field has `unknown` semantics and blocks mutation. Each required-check entry contains exactly:

```text
check_name
result
evidence_reference
```

Allowed required-check result values: `pass`, `fail`, `blocked`, `unknown`.

- Implementation requires `complete`, a committed diff identity, and passing required checks.
- Code review requires `complete`, no unresolved blocking/high finding, and no failed, blocked, or unknown check.
- Verification requires `complete` and no unresolved required-check blocker; non-blocking limitations may be documented in the draft.
- The latest revision for the same run/stage is binding. A later incomplete/failed/blocked/unknown revision supersedes and blocks it. Preserve prior revisions and link supersession explicitly.
- Evidence is stale when it belongs to another run, is superseded, mismatch-relevant, predates repository/prerequisite state changes, or is not latest. Reading an old report never refreshes it.
- Before publication, compare every bound `diff_identity` field across implementation, review, verification, and the current candidate; any missing or changed identity field blocks publication.

## Revalidation sequence
Immediately before every branch-create, push, and PR-create effect, repeat:

1. reread repository/worktree/remotes/branch state;
2. establish canonical repository/remote, base/head, merge base, exact range, representation, and fingerprint;
3. compare repository identity, base and merge-base SHAs, head/range semantics, representation, fingerprint, branch/remote target, run, and artifact revision with binding evidence;
4. confirm implementation, code-review, verification, required-check, and supersession state;
5. validate the matching independent authorization and runtime capability;
6. apply the state/action matrix.

Any mismatch is a hard stop for that effect and identifies the required rerun or resolution.

## Worktree and action matrix

| State | Branch create | Push | PR create | Required disposition |
|---|---|---|---|---|
| Clean, eligible feature branch | Prohibited: branch already exists/selected. | Only with `push_authorized: granted` and exact committed diff/gates. | Only with `pr_create_authorized: granted` and exact committed diff/gates. | No local mutation; use the exact committed diff. |
| Clean, configured/default or observed base branch | Only after target resolution and separate branch grant. | Prohibited on base; push only an authorized feature branch. | Only after authorized feature push and separate PR grant. | Never commit or push directly to base; an authorized feature branch may be created or confirmed. |
| Clean, feature branch not intended | No automatic selection/switch. | Blocked until intended branch/remote/base resolve. | Blocked until target and PR authorization resolve. | No silent branch switching or target substitution. |
| Staged only | Prohibited. | Prohibited. | Prohibited. | Preserve staging; inclusion requires explicit conversion authorization and affected gate reruns. |
| Unstaged tracked only | Prohibited. | Prohibited. | Prohibited. | Preserve modifications; inclusion requires an exact approved subset and affected gate reruns. |
| Untracked only | Prohibited. | Prohibited. | Prohibited. | Leave untouched; classify/exclude or explicitly authorize inclusion and rerun affected gates. |
| Mixed | Prohibited. | Prohibited. | Prohibited. | Preserve every component; block unless an exact approved subset is committed after explicit conversion and gate reruns. |
| No Git repository, usable remote, or permitted capability | Prohibited. | Prohibited. | Prohibited. | Draft-only fallback is allowed only when verified evidence supports it; state missing context/capability. |
| Dirty state after authorized committed conversion | Re-evaluate: only the exact committed subset may proceed. | Only after separate push grant and identity/gate checks. | Only after separate PR grant and identity/gate checks. | Recompute SHAs/fingerprint and rerun affected implementation, review, and verification gates. |

Do not stage, commit, discard, overwrite, clean, stash, amend, switch, or delete work by fallback. An untracked file must be classified and excluded untouched or included only through explicit conversion.

If staged/unstaged/untracked content belongs to the approved implementation, it may be converted only by: identify exact content, obtain explicit inclusion authorization separate from branch/push/PR authorization, commit only that content, preserve unrelated work, recompute old/new identities and fingerprint, and rerun affected implementation, code-review, and verification gates. No staging or committing occurs in this run unless separately approved later.

## Branch and base policy
- Use a repository-documented feature-branch convention.
- Otherwise use `feature/<kebab-case-short-description>`.
- Discover the configured/default base branch; do not assume `main`.
- Treat `main` and the discovered default/base conservatively as protected; never commit or push directly to one. Claim actual platform protection only when observed evidence exists.
- A selected remote, base, and feature branch must be explicit and exact. Ambiguity blocks mutation and may support a draft only.

## Independent authorization
Maintain one record with:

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
branch_create_authorized
push_authorized
pr_create_authorized
```

Every effect status is exactly `denied`, `granted`, or `expired/invalidated` and defaults independently to `denied`.

- Framework-change approval, draft availability, and verification never authorize mutation.
- Branch grant does not imply push or PR.
- Push grant does not imply PR.
- PR grant does not imply branch or push.
- Any changed run, repository, remote, base, feature branch, diff, range, fingerprint, gate revision, inclusion set, or relevant state invalidates the affected status. Obtain explicit reauthorization for the changed scope; no status carries over by implication. Superseded evidence, invalid capability/credentials, or missing attribution also invalidates the affected status.

## Draft, partial, failure, and created outcomes

Prepare a concise title and body containing:

- change motivation;
- implementation summary;
- relevant acceptance criteria and artifact references;
- exact check names and results;
- known limitations and risks;
- reviewer checklist/actions when useful.

Do not claim checks, approvals, or outcomes absent from evidence.

Permitted outcomes:

- `draft`: package prepared; no mutation or URL claim.
- `blocked`: evidence, discovery, state, gate, capability, migration, or authorization prevents an effect.
- `failed`: an attempted effect failed; include why it failed.
- `partial`: some explicitly authorized effects succeeded, such as push; do not describe PR creation as successful or invent a URL.
- `created`: include returned URL and metadata only after successful PR creation.

If an attempted effect succeeds and a later effect fails, report partial success. No vendor/API/auth mechanism is selected by this framework; capability and credentials are runtime observations. Secrets/tokens must not enter run artifacts, logs, drafts, diffs, or PR content.

### Outcome record contract

The outcome is a reporting contract, not an execution service or API. A run outcome record contains:

```text
outcome
attempted_effects[]
successful_effects[]
summary
reason
pr_url
pr_metadata
```

`outcome` is exactly `draft`, `blocked`, `failed`, `partial`, or `created`. The `pr_url` and `pr_metadata` fields are absent or null for `draft`, `blocked`, `failed`, and `partial`; those outcomes must not contain a PR URL elsewhere in the record. `created` is valid only when `pr_create` is listed in `successful_effects` and a URL returned by that successful effect is recorded. Do not fabricate a URL, treat an attempt as success, or claim PR creation in a `partial` result.

`reason` explains a `blocked` or `failed` outcome. The effects and summary describe only observed attempts and confirmed successes.
