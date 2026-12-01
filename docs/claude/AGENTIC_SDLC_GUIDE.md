# Agentic SDLC Guide for Claude Code

## Overview

This guide explains how to use the Agentic SDLC workflow with Claude Code. Whether you're implementing a user story, fixing a bug, or adding a feature, this workflow ensures quality, traceability, and consistency.

## Quick Start

### Starting a New Feature

Simply describe what you want to implement:

```
"Implement a reset button that clears all form fields"
```

or

```
"User Story: As a user, I want to switch between light and dark themes
so that I can use the app comfortably in different lighting conditions"
```

Claude will automatically execute all 8 stages of the SDLC workflow.

### What Happens Next

1. **Requirements Analysis** - Claude clarifies scope and documents testable acceptance criteria
2. **Architecture Design** - Claude proposes a technical approach with trade-offs
3. **Design Review** - Claude validates the design against requirements
4. **Implementation Planning** - Claude creates an ordered task breakdown
5. **Implementation** - Claude writes code and tests
6. **Code Review** - Claude reviews the implementation for defects
7. **Verification** - Claude validates acceptance criteria with evidence
8. **PR Preparation** - Claude prepares a pull request package

## The 8-Stage Workflow

### Stage 1: Requirements Analysis

**Agent:** RequirementsAnalyst  
**Purpose:** Transform user request into testable requirements

#### What Happens
- Analyzes user request and project context
- Identifies goals, actors, in-scope and out-of-scope behavior
- Documents functional and non-functional requirements
- Creates testable acceptance criteria
- Raises ambiguities and open questions

#### Outputs
- `requirements.md` - Structured requirements specification
- `open-questions.md` - Unresolved questions (if any)
- Acceptance criteria list

#### Completion Gate
✅ Scope, actors, requirements, assumptions, and testable acceptance criteria are documented  
✅ Blocking ambiguity is raised rather than guessed

#### User Actions
- **Review requirements** for accuracy
- **Answer open questions** if any are raised
- **Approve scope** before proceeding to architecture

---

### Stage 2: Architecture Design

**Agent:** SoftwareArchitect  
**Purpose:** Design technical solution that satisfies requirements

#### What Happens
- Inspects existing code and conventions
- Proposes component structure and interactions
- Documents key decisions and trade-offs
- Identifies risks and dependencies
- Traces design to requirements

#### Outputs
- `architecture.md` - Technical design proposal
- Key decisions and alternatives
- Risk assessment

#### Completion Gate
✅ Design traces to requirements  
✅ Existing project conventions are respected  
✅ Unresolved decisions and risks are recorded

#### User Actions
- **Review architecture** for soundness
- **Approve technical approach** or request changes
- **Resolve open architectural decisions** if needed

---

### Stage 3: Design Review

**Agent:** DesignReviewer  
**Purpose:** Validate architecture quality before implementation

#### What Happens
- Reviews architecture against requirements
- Identifies design defects, risks, and gaps
- Checks for security, performance, and maintainability issues
- Provides findings with severity rankings
- Makes explicit accept/reject decision

#### Outputs
- `design-review.md` - Review findings and decision
- Disposition for each finding
- Recommended changes (if any)

#### Completion Gate
✅ No unresolved blocking design findings remain  
✅ Required changes are incorporated  
✅ Design is explicitly accepted

#### User Actions
- **Review findings** and dispositions
- **Decide on recommended changes**
- **Approve proceeding** to implementation planning

---

### Stage 4: Implementation Planning

**Agent:** ImplementationPlanner  
**Purpose:** Create actionable, ordered implementation plan

#### What Happens
- Breaks work into ordered tasks
- Creates test strategy for each acceptance criterion
- Identifies files and components to modify
- Documents validation approach
- Estimates complexity and risks

#### Outputs
- `implementation-plan.md` - Ordered task list
- Test plan mapped to acceptance criteria
- File/component impact analysis

#### Completion Gate
✅ Tasks are actionable and ordered  
✅ Tasks trace to acceptance criteria  
✅ Test strategy is defined  
✅ Risks and completion conditions documented

#### User Actions
- **Review task breakdown** for completeness
- **Confirm test strategy** is adequate
- **Approve plan** before code changes begin

---

### Stage 5: Implementation

**Agent:** Developer  
**Purpose:** Write code and tests following approved plan

#### What Happens
- Reads existing code to understand conventions
- Implements planned changes in order
- Writes or updates tests for acceptance criteria
- Runs available checks (linting, tests, etc.)
- Documents changes and validation results

#### Outputs
- Source code changes (in repository)
- Test updates
- `implementation-summary.md` - What changed and why

#### Completion Gate
✅ Planned changes are implemented  
✅ No unrelated scope is added  
✅ Available checks are run with results recorded

#### User Actions
- **Review the diff** if you want to see code changes
- **Run the application** to manually test (optional)
- **Approve implementation** to proceed to code review

---

### Stage 6: Code Review

**Agent:** CodeReviewer  
**Purpose:** Find defects before formal verification

#### What Happens
- Reviews implementation diff against requirements
- Checks for correctness, security, compatibility issues
- Validates test coverage and quality
- Prioritizes findings by severity
- Makes accept/reject/changes-requested decision

#### Outputs
- `code-review.md` - Findings with file/line references
- Severity rankings (blocking, high, medium, low)
- Explicit review decision

#### Completion Gate
✅ No unresolved blocking or high-severity findings  
✅ Fixes are reviewed against updated diff

#### User Actions
- **Review findings** to understand defects
- **Approve fixes** if changes are required
- **Accept code review** to proceed to verification

---

### Stage 7: Verification

**Agent:** QAEngineer  
**Purpose:** Validate acceptance criteria with evidence

#### What Happens
- Selects appropriate checks for changed behavior
- Runs tests, linting, build (as applicable)
- Maps acceptance criteria to test evidence
- Documents what passed, failed, or wasn't checked
- Identifies known limitations

#### Outputs
- `verification.md` - Acceptance criteria validation matrix
- Exact commands run and results
- Known limitations and residual risks

#### Completion Gate
✅ Acceptance criteria assessed with evidence  
✅ Required checks pass or blockers are reported

#### User Actions
- **Review verification evidence** for completeness
- **Run additional manual tests** if needed
- **Approve verification** to prepare PR

---

### Stage 8: Pull Request Preparation

**Agent:** ReleaseManager  
**Purpose:** Package verified changes for PR creation

#### What Happens
- Confirms diff matches verified scope
- Discovers repository/branch/remote information
- Validates all gate artifacts are complete
- Prepares PR title and description with evidence
- Creates PR only if authorized and capable

#### Outputs
- `pr-summary.md` - PR title, description, checklist
- PR URL (only if creation authorized and successful)

#### Completion Gate
✅ Evidence is complete and accurate  
✅ Repository state is clean and matches verified scope  
✅ Authorization is explicit for each git operation

#### User Actions
- **Review PR package** for accuracy
- **Authorize branch creation** (if needed)
- **Authorize push** (if needed)
- **Authorize PR creation** (if desired)

---

## Understanding Completion Gates

### What is a Gate?

A **completion gate** is a quality checkpoint that must pass before the workflow proceeds to the next stage. Gates enforce standards and catch issues early.

### Gate Enforcement

- **Sequential** - Stages execute in order; no skipping
- **Blocking** - Failed gate stops forward progress
- **Explicit** - Gate criteria are documented and checked
- **Traceable** - Gate decisions are recorded in artifacts

### What Happens on Gate Failure?

1. **Work stops** - No progression to next stage
2. **Issue identified** - Specific blocker is documented
3. **Remediation** - Work returns to owning stage
4. **Re-evaluation** - Gate is rechecked after fixes
5. **Progression** - Only when gate passes

Example: If Code Review finds blocking defects, work returns to Implementation stage for fixes, then Code Review runs again.

## Artifact Management

### Where Artifacts Are Stored

Each workflow run creates a unique run directory:

```
docs/sdlc/<run-id>/
```

Example: `docs/sdlc/reset-button-2026-12-01/`

### Standard Artifacts

Every run includes:

| File | Stage | Purpose |
|------|-------|---------|
| `requirements.md` | Requirements | Scope, actors, acceptance criteria |
| `architecture.md` | Architecture | Technical design, decisions, trade-offs |
| `design-review.md` | Design Review | Review findings and decision |
| `implementation-plan.md` | Implementation Planning | Task breakdown and test strategy |
| `implementation-summary.md` | Implementation | What changed and validation results |
| `code-review.md` | Code Review | Defects and severity rankings |
| `verification.md` | Verification | Acceptance criteria evidence |
| `pr-summary.md` | PR Preparation | PR title, description, checklist |
| `sdlc-status.md` | Orchestrator | Run status, gate outcomes, blockers |

### Artifact Conventions

- **Format:** Markdown (unless project has alternative)
- **Metadata:** Run ID, project name, timestamps
- **Traceability:** Cross-references between artifacts
- **History:** Decisions and revisions preserved

## Working with Claude

### Automatic vs. Manual Progression

**Automatic:** Claude executes all stages end-to-end when you request a feature.

**Manual:** You can pause at any stage to review, ask questions, or request changes.

### Pausing the Workflow

At any stage, you can:
- Ask Claude to explain a decision
- Request changes to an artifact
- Provide additional context
- Ask "what if" questions about alternatives

Example:
```
"Before proceeding to implementation, can you explain why you chose approach X over approach Y?"
```

### Resuming After Pausing

Simply tell Claude to continue:
```
"Looks good, proceed to implementation"
```

or

```
"Continue with the workflow"
```

### Requesting Changes

If you disagree with a decision:
```
"Actually, I'd prefer approach Y because [reason]. Please update the architecture."
```

Claude will revise the artifact and re-validate the gate.

### Scope Changes

If you want to add or change scope mid-workflow:
```
"Also add support for favorite currency pairs"
```

Claude will:
1. Assess impact on completed stages
2. Request approval for scope change
3. Update affected artifacts
4. Re-validate gates as needed

## Authorization and Git Operations

### Why Explicit Authorization?

Claude Code requires **explicit user authorization** for:
- Creating branches
- Pushing changes
- Creating pull requests

This prevents accidental or unauthorized repository modifications.

### How Authorization Works

When Claude reaches the PR Preparation stage, it will:
1. **Prepare a draft** PR package (always happens)
2. **Ask for authorization** for each git operation
3. **Execute only authorized actions**
4. **Report outcomes truthfully** (draft/blocked/failed/partial/created)

### Authorization Prompts

You'll see prompts like:
- "Authorize branch creation: `feature/reset-button`?"
- "Authorize push to `origin/feature/reset-button`?"
- "Authorize PR creation for `feature/reset-button` → `main`?"

### Responding to Authorization

**To authorize:** Approve the tool call or say "yes, authorized"  
**To decline:** Deny the tool call or say "no, just provide the draft"

### Draft-Only Mode

You can always get a **draft PR package** without authorizing git operations:
```
"Prepare PR but don't create it yet"
```

Claude will provide the PR title, description, and checklist for manual use.

## Common Scenarios

### Scenario 1: Simple Feature Addition

**Request:** "Add a reset button to clear the form"

**What Happens:**
1. Requirements: Button clears all inputs
2. Architecture: Add button to HTML, event handler in JS
3. Design Review: Simple, no risks identified
4. Implementation Planning: 3 tasks (HTML, JS, test)
5. Implementation: Code changes made
6. Code Review: No defects found
7. Verification: Manual test of reset functionality
8. PR Preparation: Draft ready, await authorization

**Timeline:** Minutes to tens of minutes (depending on complexity)

---

### Scenario 2: Feature with Ambiguity

**Request:** "Make the app more user-friendly"

**What Happens:**
1. Requirements: Claude asks clarifying questions
   - "What specific aspects of user-friendliness?"
   - "Any particular pain points to address?"
2. User provides specifics: "Better error messages"
3. Requirements: Documented with examples
4. Workflow continues...

**Key Point:** Claude won't guess - it will ask questions.

---

### Scenario 3: Complex Architecture Decision

**Request:** "Add support for cryptocurrency conversion"

**What Happens:**
1. Requirements: Crypto currencies, real-time rates, disclaimers
2. Architecture: Claude proposes API integration approach
   - Option A: Third-party API (simple, external dependency)
   - Option B: Hardcoded rates (no dependency, stale data)
   - Recommends Option A with fallback
3. Claude requests approval for significant architecture change
4. User approves, workflow continues...

**Key Point:** Material decisions escalate to user.

---

### Scenario 4: Code Review Finds Issues

**Request:** "Add tax calculation feature"

**What Happens:**
1-5. Requirements through Implementation (all pass)
6. Code Review: Finds blocking defect
   - Tax rate hardcoded instead of configurable
   - Security issue: no input sanitization
7. Work returns to Implementation stage
8. Developer fixes issues
9. Code Review re-runs: No blocking defects
10. Workflow continues...

**Key Point:** Gates catch issues before they reach PR.

---

### Scenario 5: Verification Reveals Gap

**Request:** "Add accessibility support"

**What Happens:**
1-6. Requirements through Code Review (all pass)
7. Verification: Acceptance criterion "keyboard navigation works" fails
   - Some buttons not keyboard-accessible
8. Work returns to Implementation
9. Developer adds tabindex and aria-labels
10. Verification re-runs: All criteria pass
11. Workflow completes

**Key Point:** Evidence-based verification catches gaps.

## Best Practices

### For Requirements
✅ **Do:** Be specific about desired behavior  
✅ **Do:** Mention constraints or concerns upfront  
✅ **Do:** Provide examples or scenarios  
❌ **Don't:** Assume Claude knows unstated requirements  
❌ **Don't:** Mix multiple unrelated features in one request

### For Architecture
✅ **Do:** Review proposed trade-offs carefully  
✅ **Do:** Ask "what if" questions about alternatives  
✅ **Do:** Challenge assumptions that seem off  
❌ **Don't:** Skip architecture review for "simple" changes  
❌ **Don't:** Let Claude invent major technology choices

### For Implementation
✅ **Do:** Trust the approved plan  
✅ **Do:** Review the diff if curious about code changes  
✅ **Do:** Test manually if behavior is visual/UX-related  
❌ **Don't:** Request unrelated "while you're at it" changes  
❌ **Don't:** Skip verification because "tests passed"

### For Verification
✅ **Do:** Confirm evidence actually validates criteria  
✅ **Do:** Add manual testing for hard-to-automate aspects  
✅ **Do:** Document known limitations honestly  
❌ **Don't:** Accept "looks good" without concrete evidence  
❌ **Don't:** Skip testing edge cases

### For PR Preparation
✅ **Do:** Review draft PR description for accuracy  
✅ **Do:** Ensure PR reflects actual verified scope  
✅ **Do:** Authorize git operations thoughtfully  
❌ **Don't:** Rush to create PR without reviewing evidence  
❌ **Don't:** Authorize operations you don't understand

## Troubleshooting

### "Gate failed: Requirements not testable"

**Cause:** Acceptance criteria are vague or unmeasurable  
**Solution:** Work with Claude to make criteria observable  
**Example:** "Better UX" → "Form validation errors display inline within 100ms"

---

### "Gate failed: Design doesn't trace to requirements"

**Cause:** Architecture introduces unrelated functionality  
**Solution:** Remove out-of-scope design elements or update requirements  
**Example:** Requirements mention "reset button" but architecture adds "undo/redo system"

---

### "Gate failed: Blocking defects in code review"

**Cause:** Implementation has correctness, security, or compatibility issues  
**Solution:** Return to Implementation stage, fix issues, re-review  
**Example:** Hardcoded API key, SQL injection risk, breaks existing feature

---

### "Gate failed: Acceptance criteria not met"

**Cause:** Verification found criteria that don't pass  
**Solution:** Return to Implementation, address gap, re-verify  
**Example:** Keyboard navigation required but tab order doesn't work

---

### "Cannot create PR: No authorization"

**Cause:** Git operations require explicit user permission  
**Solution:** Review draft PR, then authorize branch/push/PR creation  
**Example:** Claude prepared PR but didn't create it - approve the operations

---

### "Workflow stuck - Claude keeps asking questions"

**Cause:** Genuinely ambiguous requirement that blocks safe specification  
**Solution:** Provide the missing information or make the decision  
**Example:** "Add themes" - which themes? What colors? User preference or toggle?

## Advanced Usage

### Customizing the Workflow

You can modify `SDLCWorkflowConfig.json` to:
- Add/remove stages
- Change gate criteria
- Adjust execution policy
- Configure artifact conventions

### Creating Project-Specific Agents

Add specialized agents in `.claude/agents/` for:
- Domain-specific reviews (security, accessibility, performance)
- Custom verification strategies
- Project-specific coding standards enforcement

### Reusing for Different Projects

To apply this framework to a new project:
1. Copy `SDLCWorkflowConfig.json` to new project
2. Update `projectContext` section
3. Customize technology constraints
4. Adjust artifact conventions if needed
5. Create project-specific agent variants (optional)

### Workflow Templates

For repeated change types, create templates:
- **Bug fix template:** Skip architecture, focus on root cause analysis
- **Refactoring template:** Emphasize test preservation
- **New feature template:** Full 8-stage process (default)

## Reference

### Key Files
- **`SDLCWorkflowConfig.json`** - Workflow definition
- **`instructions/sdlc-workflow.instructions.md`** - Orchestration rules
- **`.claude/agents/*.md`** - Agent definitions
- **`.claude/skills/*.md`** - Skill instructions

### Example Runs
- `docs/sdlc/currency-conversion-2026-11-25/` - Initial feature
- `docs/sdlc/github-pr-automation-2026-11-26/` - Automation enhancement
- `docs/sdlc/reset-button-2026-12-01/` - Simple UI addition

### Related Documentation
- **[CLAUDE.md](../../CLAUDE.md)** - Project overview
- **[PROJECT_CONTEXT.md](PROJECT_CONTEXT.md)** - Detailed project information
- **[CLAUDE_COMMANDS.md](CLAUDE_COMMANDS.md)** - Available commands
- **[MIGRATION_REPORT.md](MIGRATION_REPORT.md)** - Migration details

---

**Last Updated:** 2026-12-01  
**Framework Version:** 1.0 (Claude Code)
