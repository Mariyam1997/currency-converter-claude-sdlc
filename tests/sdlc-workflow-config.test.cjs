"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function section(text, heading) {
  const start = text.indexOf(heading);
  assert.notEqual(start, -1, "missing section: " + heading);
  const next = text.indexOf("\n## ", start + heading.length);
  return text.slice(start, next === -1 ? text.length : next);
}

function firstTextBlock(text) {
  const match = text.match(/```text\s*\n([\s\S]*?)\n```/);
  assert.ok(match, "expected a fenced text contract");
  return match[1].split(/\r?\n/).map(function (line) {
    return line.trim();
  }).filter(Boolean);
}

function markdownTableRows(text, heading) {
  return section(text, heading).split(/\r?\n/).filter(function (line) {
    return /^\|.*\|$/.test(line) && !/^\|\s*:?-{3,}/.test(line);
  }).map(function (line) {
    return line.split("|").slice(1, -1).map(function (cell) {
      return cell.trim();
    });
  });
}

function findLatestRevision(history, runId, stageId) {
  return history.filter(function (artifact) {
    return artifact.run_id === runId && artifact.stage_id === stageId;
  }).sort(function (left, right) {
    return left.revision_order - right.revision_order;
  }).at(-1);
}

function evidenceIsStale(evidence, latest, current) {
  return evidence.revision_order !== latest.revision_order ||
    evidence.run_id !== current.run_id ||
    evidence.superseded_by !== null ||
    evidence.diff_identity.normalized_patch_fingerprint !== current.normalized_patch_fingerprint ||
    evidence.repository_state_revision !== current.repository_state_revision;
}

function authorizationAllows(record, field, currentScope) {
  return record[field] === "granted" &&
    record.run_id === currentScope.run_id &&
    record.repository_canonical_id === currentScope.repository_canonical_id &&
    record.intended_remote === currentScope.intended_remote &&
    record.intended_base_branch === currentScope.intended_base_branch &&
    record.intended_feature_branch === currentScope.intended_feature_branch &&
    record.diff_identity.normalized_patch_fingerprint === currentScope.diff_identity.normalized_patch_fingerprint &&
    record.artifact_scope_and_revision === currentScope.artifact_scope_and_revision;
}

function containsUrl(value) {
  if (typeof value === "string") {
    return /\bhttps?:\/\/\S+/i.test(value);
  }
  if (Array.isArray(value)) {
    return value.some(containsUrl);
  }
  if (value && typeof value === "object") {
    return Object.keys(value).some(function (key) {
      return containsUrl(key) || containsUrl(value[key]);
    });
  }
  return false;
}

function isValidOutcome(record) {
  const allowedOutcomes = ["draft", "blocked", "failed", "partial", "created"];
  if (!allowedOutcomes.includes(record.outcome)) return false;

  if (record.outcome === "created") {
    return record.successful_effects.includes("pr_create") &&
      typeof record.pr_url === "string" &&
      /^https:\/\/\S+/.test(record.pr_url);
  }

  return !record.pr_url && !record.pr_metadata && !containsUrl(record);
}

const GITHUB_TOKEN_VALUE = /\b(?:gh[pousr]_[A-Za-z0-9_]{12,}|github_pat_[A-Za-z0-9_]{12,})\b/i;
const CREDENTIAL_VALUE = /\bBearer\s+\S+|\b(?:token|credential|password|secret|api[_-]?key)\s*[:=]\s*\S+/i;
const CREDENTIAL_FIELD = /(?:token|credential|password|secret|api[_-]?key|private[_-]?key)/i;

function hasCredentialFieldOrValue(value) {
  if (Array.isArray(value)) {
    return value.some(hasCredentialFieldOrValue);
  }
  if (value && typeof value === "object") {
    return Object.keys(value).some(function (key) {
      return CREDENTIAL_FIELD.test(key) || hasCredentialFieldOrValue(value[key]);
    });
  }
  return typeof value === "string" &&
    (GITHUB_TOKEN_VALUE.test(value) || CREDENTIAL_VALUE.test(value));
}

test("registers exactly one GitHub PR final stage and preserves mandatory order", function () {
  const config = JSON.parse(read("SDLCWorkflowConfig.json"));
  const stages = config.workflow.stages;
  const ids = stages.map(function (stage) { return stage.id; });

  assert.deepEqual(ids, [
    "requirements",
    "architecture",
    "design-review",
    "implementation-planning",
    "implementation",
    "code-review",
    "verification",
    "github-pull-request"
  ]);

  const prStages = stages.filter(function (stage) {
    return stage.id === "pull-request" || stage.id === "github-pull-request";
  });
  assert.equal(prStages.length, 1);

  const pr = prStages[0];
  assert.equal(pr.id, "github-pull-request");
  assert.equal(pr.agent, ".github/agents/PRAgent.agent.md");
  assert.equal(pr.skill, "skills/github-pr/SKILL.md");
  assert.deepEqual(pr.dependsOn, ["verification"]);
  assert.equal(stages.at(-1).id, "github-pull-request");
  assert.ok(pr.inputs.length > 0);
  assert.ok(pr.outputs.length > 0);
  assert.match(pr.completionGate, /exact committed diff identity/i);
  assert.match(pr.completionGate, /branch-create, push, and PR-create authorization/i);
  assert.match(pr.completionGate, /draft-only output does not imply/i);
});

test("asserts exact gate and diff identity schemas, enums, and committed-only publication", function () {
  const skill = read("skills/github-pr/SKILL.md");
  const gate = section(skill, "## Gate-artifact contract");
  const diff = section(skill, "Every gate, proposed-PR, and authorization record carries");

  assert.deepEqual(firstTextBlock(gate), [
    "run_id",
    "stage_id",
    "artifact_id",
    "artifact_revision",
    "artifact_timestamp",
    "status",
    "evidence_references[]",
    "diff_identity",
    "superseded_by",
    "required_checks[]"
  ]);

  const statusLine = gate.match(/Allowed status values:\s*([^\n]+)/i);
  assert.ok(statusLine, "gate status enum is explicit");
  assert.deepEqual(Array.from(statusLine[1].matchAll(/`([^`]+)`/g), function (match) {
    return match[1];
  }), ["complete", "incomplete", "failed", "blocked", "unknown"]);

  assert.match(gate, /Each required-check entry contains exactly:/i);
  const checkFieldsSection = gate.slice(gate.indexOf("Each required-check entry contains exactly:"));
  assert.deepEqual(firstTextBlock(checkFieldsSection), ["check_name", "result", "evidence_reference"]);
  const checkResultLine = gate.match(/Allowed required-check result values:\s*([^\n]+)/i);
  assert.ok(checkResultLine, "required-check result enum is explicit");
  assert.deepEqual(Array.from(checkResultLine[1].matchAll(/`([^`]+)`/g), function (match) {
    return match[1];
  }), ["pass", "fail", "blocked", "unknown"]);

  assert.deepEqual(firstTextBlock(diff), [
    "run_id",
    "repository_canonical_id",
    "intended_remote",
    "base_ref",
    "head_ref",
    "base_sha",
    "head_sha",
    "merge_base_sha",
    "range",
    "representation",
    "normalized_patch_fingerprint",
    "artifact_revision"
  ]);
  assert.match(diff, /`representation` is exactly one of `committed`, `staged`, `unstaged`, `untracked`, or `mixed`/);
  assert.match(diff, /Only `committed` can satisfy a publication gate/);
  assert.match(skill, /any missing or changed identity field blocks publication/i);
});

test("latest revisions supersede prior gates and stale evidence fails closed", function () {
  const skill = read("skills/github-pr/SKILL.md");
  const gate = section(skill, "## Gate-artifact contract");
  assert.match(gate, /A missing field has `unknown` semantics and blocks mutation/i);
  assert.match(gate, /The latest revision for the same run\/stage is binding/i);
  assert.match(gate, /A later incomplete\/failed\/blocked\/unknown revision supersedes and blocks it/i);
  assert.match(gate, /Preserve prior revisions and link supersession explicitly/i);
  assert.match(gate, /Evidence is stale when it belongs to another run, is superseded, mismatch-relevant, predates repository\/prerequisite state changes, or is not latest/i);
  assert.match(gate, /Reading an old report never refreshes it/i);

  const diffIdentity = {
    normalized_patch_fingerprint: "sha256:" + "a".repeat(64)
  };
  const prior = {
    run_id: "run-1",
    stage_id: "implementation",
    revision_order: 1,
    status: "complete",
    superseded_by: "artifact-2",
    diff_identity: diffIdentity,
    repository_state_revision: 3
  };
  const latest = {
    run_id: "run-1",
    stage_id: "implementation",
    revision_order: 2,
    status: "incomplete",
    superseded_by: null,
    diff_identity: diffIdentity,
    repository_state_revision: 3
  };
  const history = [prior, latest];
  const bound = findLatestRevision(history, "run-1", "implementation");
  assert.equal(bound, latest);
  assert.equal(prior.superseded_by, "artifact-2");
  assert.notEqual(bound.status, "complete", "a newer incomplete revision blocks publication");

  const current = {
    run_id: "run-1",
    normalized_patch_fingerprint: diffIdentity.normalized_patch_fingerprint,
    repository_state_revision: 3
  };
  assert.equal(evidenceIsStale(latest, bound, current), false);
  assert.equal(evidenceIsStale(prior, bound, current), true, "superseded/non-latest evidence is stale");
  assert.equal(evidenceIsStale({
    ...latest,
    superseded_by: "artifact-3"
  }, bound, current), true, "an explicit supersession pointer is stale");
  assert.equal(evidenceIsStale({
    ...latest,
    run_id: "another-run"
  }, bound, current), true, "another run is stale");
  assert.equal(evidenceIsStale({
    ...latest,
    diff_identity: { normalized_patch_fingerprint: "sha256:" + "b".repeat(64) }
  }, bound, current), true, "a diff mismatch is stale");
  assert.equal(evidenceIsStale({
    ...latest,
    repository_state_revision: 4
  }, bound, current), true, "repository/prerequisite changes make evidence stale");
});

test("asserts every worktree matrix row and its action disposition", function () {
  const skill = read("skills/github-pr/SKILL.md");
  const rows = markdownTableRows(skill, "## Worktree and action matrix");
  const expectedStates = [
    "State",
    "Clean, eligible feature branch",
    "Clean, configured/default or observed base branch",
    "Clean, feature branch not intended",
    "Staged only",
    "Unstaged tracked only",
    "Untracked only",
    "Mixed",
    "No Git repository, usable remote, or permitted capability",
    "Dirty state after authorized committed conversion"
  ];
  assert.deepEqual(rows.map(function (row) { return row[0]; }), expectedStates);
  for (const row of rows.slice(1)) {
    assert.equal(row.length, 5, "every matrix row specifies branch, push, PR, and disposition");
  }

  const matrix = new Map(rows.slice(1).map(function (row) {
    return [row[0], row.slice(1)];
  }));
  const eligible = matrix.get("Clean, eligible feature branch");
  assert.match(eligible[0], /Prohibited/i);
  assert.match(eligible[1], /push_authorized: granted/i);
  assert.match(eligible[2], /pr_create_authorized: granted/i);

  const base = matrix.get("Clean, configured/default or observed base branch");
  assert.match(base[0], /separate branch grant/i);
  assert.match(base[1], /Prohibited on base/i);
  assert.match(base[2], /authorized feature push and separate PR grant/i);

  const unintended = matrix.get("Clean, feature branch not intended");
  assert.match(unintended[0], /No automatic selection\/switch/i);
  assert.match(unintended[1], /Blocked until/i);
  assert.match(unintended[2], /Blocked until/i);

  for (const state of ["Staged only", "Unstaged tracked only", "Untracked only", "Mixed"]) {
    const actions = matrix.get(state);
    assert.ok(actions.slice(0, 3).every(function (action) { return /Prohibited/i.test(action); }), state);
  }
  assert.match(matrix.get("Staged only")[3], /explicit conversion authorization/i);
  assert.match(matrix.get("Unstaged tracked only")[3], /exact approved subset/i);
  assert.match(matrix.get("Untracked only")[3], /Leave untouched/i);
  assert.match(matrix.get("Mixed")[3], /Preserve every component/i);

  const unavailable = matrix.get("No Git repository, usable remote, or permitted capability");
  assert.ok(unavailable.slice(0, 3).every(function (action) { return /Prohibited/i.test(action); }));
  assert.match(unavailable[3], /Draft-only fallback/i);

  const converted = matrix.get("Dirty state after authorized committed conversion");
  assert.match(converted[0], /Re-evaluate/i);
  assert.match(converted[1], /separate push grant/i);
  assert.match(converted[2], /separate PR grant/i);
  assert.match(converted[3], /Recompute SHAs\/fingerprint and rerun affected implementation, review, and verification gates/i);
  assert.match(skill, /No staging or committing occurs in this run unless separately approved later/i);
});

test("keeps branch, push, and PR authorization independent, denied by default, and scope-bound", function () {
  const skill = read("skills/github-pr/SKILL.md");
  const auth = section(skill, "## Independent authorization");
  const fields = firstTextBlock(auth);
  assert.deepEqual(fields, [
    "run_id",
    "artifact_scope_and_revision",
    "actor/attributable_user",
    "timestamp",
    "repository_canonical_id",
    "intended_remote",
    "intended_base_branch",
    "intended_feature_branch",
    "diff_identity",
    "branch_create_authorized",
    "push_authorized",
    "pr_create_authorized"
  ]);
  assert.match(auth, /Every effect status is exactly `denied`, `granted`, or `expired\/invalidated` and defaults independently to `denied`/i);
  assert.match(auth, /Branch grant does not imply push or PR/i);
  assert.match(auth, /Push grant does not imply PR/i);
  assert.match(auth, /PR grant does not imply branch or push/i);
  assert.match(auth, /Any changed run, repository, remote, base, feature branch, diff, range, fingerprint, gate revision, inclusion set, or relevant state invalidates the affected status/i);
  assert.match(auth, /Obtain explicit reauthorization for the changed scope/i);

  const record = {
    run_id: "run-1",
    artifact_scope_and_revision: "implementation@2",
    repository_canonical_id: "local://repo",
    intended_remote: "origin",
    intended_base_branch: "develop",
    intended_feature_branch: "feature/change",
    diff_identity: { normalized_patch_fingerprint: "sha256:" + "c".repeat(64) },
    branch_create_authorized: "denied",
    push_authorized: "denied",
    pr_create_authorized: "denied"
  };
  const current = {
    ...record,
    branch_create_authorized: undefined,
    push_authorized: undefined,
    pr_create_authorized: undefined
  };
  for (const field of ["branch_create_authorized", "push_authorized", "pr_create_authorized"]) {
    assert.equal(record[field], "denied", field + " defaults denied");
    assert.equal(authorizationAllows(record, field, current), false, "denied " + field);
  }

  record.branch_create_authorized = "granted";
  record.push_authorized = "granted";
  record.pr_create_authorized = "granted";
  assert.equal(authorizationAllows(record, "branch_create_authorized", current), true);
  assert.equal(authorizationAllows(record, "push_authorized", current), true);
  assert.equal(authorizationAllows(record, "pr_create_authorized", current), true);
  const branchOnly = { ...record, push_authorized: "denied", pr_create_authorized: "denied" };
  assert.equal(authorizationAllows(branchOnly, "branch_create_authorized", current), true);
  assert.equal(authorizationAllows(branchOnly, "push_authorized", current), false, "branch grant does not imply push");
  assert.equal(authorizationAllows(branchOnly, "pr_create_authorized", current), false, "branch grant does not imply PR");
  assert.equal(authorizationAllows(record, "push_authorized", {
    ...current,
    intended_feature_branch: "feature/changed"
  }), false, "a target/scope change invalidates authorization");
  assert.equal(authorizationAllows(record, "pr_create_authorized", {
    ...current,
    diff_identity: { normalized_patch_fingerprint: "sha256:" + "d".repeat(64) }
  }), false, "a diff change invalidates authorization");
});

test("outcome records expose a PR URL only for a successfully created PR", function () {
  const skill = read("skills/github-pr/SKILL.md");
  const outcome = section(skill, "### Outcome record contract");
  assert.deepEqual(firstTextBlock(outcome), [
    "outcome",
    "attempted_effects[]",
    "successful_effects[]",
    "summary",
    "reason",
    "pr_url",
    "pr_metadata"
  ]);
  assert.match(outcome, /reporting contract, not an execution service or API/i);
  assert.match(outcome, /`outcome` is exactly `draft`, `blocked`, `failed`, `partial`, or `created`/);
  assert.match(outcome, /`created` is valid only when `pr_create` is listed in `successful_effects` and a URL returned by that successful effect is recorded/i);
  assert.match(outcome, /Those outcomes must not contain a PR URL elsewhere in the record/i);

  const cases = [
    { outcome: "draft", attempted_effects: [], successful_effects: [], summary: "Prepared package." },
    { outcome: "blocked", attempted_effects: [], successful_effects: [], summary: "No effect.", reason: "Gate blocked." },
    { outcome: "failed", attempted_effects: ["pr_create"], successful_effects: [], summary: "Creation failed." },
    { outcome: "partial", attempted_effects: ["push", "pr_create"], successful_effects: ["push"], summary: "Push succeeded." },
    { outcome: "created", attempted_effects: ["pr_create"], successful_effects: ["pr_create"], summary: "Created.", pr_url: "https://github.example/org/repo/pull/42", pr_metadata: { number: 42 } }
  ];
  for (const record of cases) {
    assert.equal(isValidOutcome(record), true, record.outcome);
    assert.equal(containsUrl(record), record.outcome === "created", record.outcome + " URL policy");
  }
  assert.equal(isValidOutcome({
    outcome: "created",
    attempted_effects: ["pr_create"],
    successful_effects: [],
    summary: "Unsuccessful creation.",
    pr_url: "https://github.example/org/repo/pull/42"
  }), false, "a created outcome without successful PR creation is invalid");
  assert.equal(isValidOutcome({
    outcome: "partial",
    attempted_effects: ["push"],
    successful_effects: ["push"],
    summary: "Partial.",
    pr_url: "https://github.example/org/repo/pull/42"
  }), false, "partial outcomes cannot claim a PR URL");
});

test("representative artifact, draft, and diff fixtures contain no credential or token fields/values", function () {
  const skill = read("skills/github-pr/SKILL.md");
  assert.match(skill, /Secrets\/tokens must not enter run artifacts, logs, drafts, diffs, or PR content/i);

  const runArtifact = {
    run_id: "github-pr-automation-2026-11-26",
    stage_id: "implementation",
    artifact_id: "implementation-result",
    artifact_revision: 1,
    status: "complete",
    evidence_references: ["docs/sdlc/run/verification.md"],
    diff_identity: {
      repository_canonical_id: "local://workspace",
      intended_remote: "origin",
      base_ref: "develop",
      head_ref: "feature/change",
      base_sha: "a".repeat(40),
      head_sha: "b".repeat(40),
      merge_base_sha: "c".repeat(40),
      range: "base...head",
      representation: "committed",
      normalized_patch_fingerprint: "sha256:" + "e".repeat(64),
      artifact_revision: 1
    },
    required_checks: [{ check_name: "focused tests", result: "pass", evidence_reference: "test-output" }]
  };
  const draft = {
    title: "Add safely gated PR preparation",
    body: "Implementation evidence and focused test results are recorded. No repository mutation was performed."
  };
  const diffRecord = {
    representation: "committed",
    range: "base...head",
    normalized_patch_fingerprint: "sha256:" + "e".repeat(64),
    files: ["skills/github-pr/SKILL.md", "tests/sdlc-workflow-config.test.cjs"]
  };
  for (const fixture of [runArtifact, draft, diffRecord]) {
    assert.equal(hasCredentialFieldOrValue(fixture), false);
  }

  assert.equal(hasCredentialFieldOrValue({ access_token: "synthetic-placeholder" }), true, "credential field detector");
  assert.equal(hasCredentialFieldOrValue({ note: "Bearer synthetic-placeholder" }), true, "credential value detector");
  assert.equal(hasCredentialFieldOrValue({ note: "ghp_abcdefghijklmnopqrstuvwxyz012345" }), true, "token-shaped value detector");
});

test("framework guidance remains aligned and migration stops are scoped to external rollout", function () {
  const prAgent = read(".github/agents/PRAgent.agent.md");
  const orchestrator = read(".github/agents/SDLCOrchestrator.agent.md");
  const skill = read("skills/github-pr/SKILL.md");
  const instructions = read("instructions/sdlc-workflow.instructions.md");
  const migration = read("docs/sdlc/github-pr-automation-2026-11-26/migration-notes.md");

  for (const text of [prAgent, orchestrator, skill]) {
    assert.match(text, /github-pull-request/i);
  }

  assert.match(prAgent, /branch_create_authorized/);
  assert.match(prAgent, /push_authorized/);
  assert.match(prAgent, /pr_create_authorized/);
  assert.match(prAgent, /normalized patch fingerprint/i);
  assert.match(prAgent, /draft-only preparation/i);

  assert.match(instructions, /github-pull-request/i);
  assert.match(instructions, /separate repository side effects/i);
  assert.match(instructions, /does not grant mutation permission/i);

  assert.match(migration, /exactly one `github-pull-request`/i);
  assert.match(migration, /preserved historical/i);
  assert.match(migration, /External or hard-coded consumers/i);
  assert.match(migration, /unresolved prerequisites to broader rollout/i);
  assert.match(migration, /known active external\/hard-coded consumer/i);
  assert.match(migration, /Local framework rollout:\*\* permitted/i);
  assert.match(migration, /incomplete external inventory for broader external rollout only/i);
  assert.match(migration, /Incomplete external inventory does not stop approved local framework changes or static validation/i);
  assert.doesNotMatch(migration, /^\s*-\s*incomplete external inventory\.\s*$/im);
});

test("legacy active registration is absent and migration evidence is complete", function () {
  const configText = read("SDLCWorkflowConfig.json");
  const config = JSON.parse(configText);
  assert.doesNotMatch(configText, /"id": "pull-request"/);
  assert.doesNotMatch(configText, /skills\/pull-request\/SKILL\.md/);
  assert.equal(fs.existsSync(path.join(root, "skills", "github-pr", "SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(root, "docs", "sdlc", "github-pr-automation-2026-11-26", "migration-notes.md")), true);
  assert.equal(config.workflow.stages.filter(function (stage) {
    return stage.id === "github-pull-request";
  }).length, 1);
});
