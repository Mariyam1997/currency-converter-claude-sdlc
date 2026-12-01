# Claude Commands and Skills Reference

## Overview

This document describes the commands, skills, and interaction patterns for working with the Agentic SDLC workflow in Claude Code.

## Natural Language Commands

Claude Code works best with **natural language requests** rather than rigid slash commands. However, certain patterns are recognized as workflow triggers.

## Workflow Triggers

### Starting a New SDLC Run

Any of these patterns will trigger the full 8-stage workflow:

```
"Implement [feature description]"
"User Story: [description]"
"Add [feature/functionality]"
"Create [new capability]"
"Build [component/feature]"
```

**Examples:**
```
"Implement a reset button to clear all form fields"

"User Story: As a user, I want to export conversion history 
so that I can keep records of my transactions"

"Add dark mode support with a toggle button"

"Create a currency favorites feature"
```

### Stage-Specific Requests

You can also request specific stages explicitly:

```
"Analyze requirements for [feature]"
"Design architecture for [feature]"
"Review the design for [feature]"
"Create implementation plan for [feature]"
"Implement [feature]" (requires prior stages completed)
"Review the code for [feature]"
"Verify [feature] implementation"
"Prepare PR for [feature]"
```

## Inspection Commands

### View Current Status

```
"What's the current SDLC status?"
"Show me the stage status"
"Where are we in the workflow?"
"What stage are we on?"
```

**Returns:** Current stage, gate status, artifacts created, blockers

---

### Review Artifacts

```
"Show me the requirements"
"Review the architecture document"
"What did the design review find?"
"Show the implementation plan"
"What's in the code review?"
"Show verification results"
"Display the PR summary"
```

**Returns:** Content of the specified artifact

---

### List All Artifacts

```
"List all artifacts for this run"
"What artifacts were created?"
"Show me the SDLC outputs"
```

**Returns:** Index of all artifacts with locations

---

### View Specific Run

```
"Show me the reset-button run"
"Review artifacts from 2026-12-01"
"What happened in the last SDLC run?"
```

**Returns:** Artifacts and status from specified run

## Control Commands

### Pause and Review

```
"Pause before implementation"
"Stop after design review"
"Wait for my approval before code changes"
```

**Effect:** Workflow pauses at specified stage for user review

---

### Continue After Pause

```
"Continue"
"Proceed"
"Move to next stage"
"Looks good, keep going"
```

**Effect:** Resumes workflow from current stage

---

### Request Changes

```
"Update the requirements to include [addition]"
"Change the architecture approach to [alternative]"
"Fix the [issue] in the code review"
"Revise the implementation plan"
```

**Effect:** Returns to specified stage, makes changes, re-validates gate

---

### Skip Validation (Use Sparingly)

```
"Override the gate for [stage]"
"Proceed despite [issue]"
```

**Effect:** Bypasses gate check (requires explicit justification)
**Warning:** Only use when you understand the risk

## Information Commands

### Explain Decisions

```
"Why did you choose approach X?"
"Explain the trade-offs in the architecture"
"What alternatives did you consider?"
"Why is this finding marked as blocking?"
```

**Returns:** Rationale for decisions made in artifacts

---

### Assess Impact

```
"What would happen if we changed [aspect]?"
"How hard would it be to add [feature]?"
"What's the risk of [change]?"
```

**Returns:** Impact analysis and recommendation

---

### Compare Alternatives

```
"Compare approach X vs approach Y"
"What are the pros and cons of [option]?"
"Which is better: [A] or [B]?"
```

**Returns:** Comparison with trade-offs

## Artifact Management Commands

### Locate Artifacts

```
"Where are the SDLC artifacts stored?"
"Find the requirements for [feature]"
"What's the path to [artifact]?"
```

**Returns:** File paths for artifacts

---

### Export Artifacts

```
"Create a summary of all SDLC artifacts"
"Export the verification report"
"Package the SDLC documentation"
```

**Returns:** Consolidated view or export package

---

### Archive Old Runs

```
"Archive runs older than [date]"
"Clean up old SDLC artifacts"
"Move completed runs to archive"
```

**Effect:** Relocates old artifacts to keep repository clean

## Git and PR Commands

### Branch Management

```
"Create feature branch for [feature]"
"What branch am I on?"
"List feature branches"
```

**Effect:** Branch operations (requires authorization)

---

### Commit Changes

```
"Commit the implementation"
"Create commit with message: [message]"
"Stage and commit changes"
```

**Effect:** Git commit (requires authorization)

---

### Push Changes

```
"Push to origin"
"Push feature branch"
```

**Effect:** Git push (requires authorization)

---

### Create Pull Request

```
"Create PR"
"Open pull request for [feature]"
"Publish PR"
```

**Effect:** Creates GitHub PR (requires authorization)

---

### Draft PR Only

```
"Prepare PR but don't create it"
"Give me the PR description"
"Draft PR package only"
```

**Effect:** Generates PR content without git operations

## Debugging Commands

### Gate Failure Investigation

```
"Why did the [stage] gate fail?"
"What's blocking progression?"
"Show me gate validation results"
```

**Returns:** Specific gate failures and remediation

---

### Trace Requirements

```
"Trace [requirement] through the workflow"
"Show how [requirement] was implemented"
"Which test validates [acceptance criterion]?"
```

**Returns:** Traceability path from requirements to implementation

---

### Find Issues

```
"What issues were found in code review?"
"List all blocking findings"
"Show unresolved risks"
```

**Returns:** Filtered view of findings and risks

## Configuration Commands

### View Configuration

```
"Show the workflow configuration"
"What stages are defined?"
"What are the gate criteria?"
```

**Returns:** Current workflow configuration

---

### Modify Workflow

```
"Add a [stage name] stage after [existing stage]"
"Change the [stage] gate criteria"
"Update execution policy"
```

**Effect:** Modifies `SDLCWorkflowConfig.json`

---

### Reset Configuration

```
"Reset workflow to default configuration"
"Restore original SDLC setup"
```

**Effect:** Restores default `SDLCWorkflowConfig.json`

## Skills Reference

Skills are reusable instruction sets that agents follow. They're automatically invoked by the orchestrator but can also be referenced directly.

### Available Skills

| Skill | Purpose | Location |
|-------|---------|----------|
| **requirements-analysis** | Requirements elicitation methodology | `.claude/skills/requirements-analysis.md` |
| **architecture-design** | Technical design approach | `.claude/skills/architecture-design.md` |
| **design-review** | Architecture review checklist | `.claude/skills/design-review.md` |
| **implementation-planning** | Task breakdown strategy | `.claude/skills/implementation-planning.md` |
| **implementation** | Coding and testing guidance | `.claude/skills/implementation.md` |
| **code-review** | Defect identification process | `.claude/skills/code-review.md` |
| **verification** | Acceptance testing methodology | `.claude/skills/verification.md` |
| **github-pr** | PR preparation and creation | `.claude/skills/github-pr.md` |

### Invoking Skills Directly

```
"Apply the code-review skill to [file/component]"
"Use the verification skill on [feature]"
"Run architecture-design skill for [component]"
```

**Effect:** Executes skill outside normal workflow context

## Agent Reference

Agents are specialist roles that execute workflow stages. They're invoked automatically by the orchestrator.

### Available Agents

| Agent | Role | Location |
|-------|------|----------|
| **SDLCOrchestrator** | Coordinates workflow and gates | `.claude/agents/sdlc-orchestrator.md` |
| **RequirementsAnalyst** | Requirements elicitation | `.claude/agents/requirements-analyst.md` |
| **SoftwareArchitect** | Architecture design | `.claude/agents/software-architect.md` |
| **DesignReviewer** | Design quality review | `.claude/agents/design-reviewer.md` |
| **ImplementationPlanner** | Task planning | `.claude/agents/implementation-planner.md` |
| **Developer** | Code implementation | `.claude/agents/developer.md` |
| **CodeReviewer** | Code quality review | `.claude/agents/code-reviewer.md` |
| **QAEngineer** | Verification and testing | `.claude/agents/qa-engineer.md` |
| **ReleaseManager** | PR preparation | `.claude/agents/release-manager.md` |

### Invoking Agents Directly

```
"Act as RequirementsAnalyst and analyze [feature]"
"Use the CodeReviewer agent on [file]"
"Run DesignReviewer on the architecture"
```

**Effect:** Assumes agent role for specific task

## Workflow Patterns

### Full Workflow (Default)

```
User: "Implement user authentication"
Claude: Executes stages 1-8 automatically
User: Reviews/approves at key gates
Result: PR ready for creation
```

### Paused Workflow (Human-in-the-Loop)

```
User: "Implement user authentication, pause at each gate"
Claude: Stage 1 (Requirements) → pauses
User: Reviews, approves
Claude: Stage 2 (Architecture) → pauses
User: Reviews, requests change
Claude: Revises architecture → pauses
User: Approves
...continues for all stages
```

### Staged Workflow (Progressive)

```
User: "Analyze requirements for user authentication"
Claude: Stage 1 only
User: "Design architecture"
Claude: Stage 2 (requires stage 1 complete)
User: "Create implementation plan"
Claude: Stage 4 (requires stages 1-3 complete)
...manual progression
```

### Draft-Only Workflow (No Git Ops)

```
User: "Implement user authentication, prepare PR but don't create it"
Claude: Executes stages 1-8
Claude: Prepares PR draft (no branch/push/create)
Result: PR package ready for manual use
```

## Best Practices

### ✅ Do

- **Use natural language** - Claude understands context better than rigid commands
- **Be specific** - "Add a reset button" is better than "improve UX"
- **Review at gates** - Pause at key stages to validate direction
- **Ask "why"** - Request rationale for decisions you don't understand
- **Provide context** - Share constraints or concerns upfront

### ❌ Don't

- **Don't skip stages** - Each gate serves a purpose
- **Don't guess authorization** - Explicitly approve git operations
- **Don't ignore warnings** - Blocking findings are serious
- **Don't mix unrelated changes** - One feature per workflow run
- **Don't override gates without reason** - They catch real issues

## Examples

### Example 1: Simple Feature

```
User: "Add a reset button to clear the form"

Claude: [Executes full workflow]
- Requirements: Button clears all inputs, positioned next to submit
- Architecture: HTML button + JS event handler
- Design Review: Approved, no risks
- Implementation Plan: 3 tasks (HTML, JS, test)
- Implementation: Changes made
- Code Review: No issues
- Verification: Manual test passed
- PR Preparation: Draft ready

User: "Looks good, create the PR"
Claude: [Requests authorization]
User: [Approves branch/push/PR]
Claude: PR created at [URL]
```

### Example 2: Complex Feature with Pauses

```
User: "Implement cryptocurrency support, pause at architecture"

Claude: [Stage 1: Requirements]
- Crypto currencies (BTC, ETH, etc.)
- Real-time rate fetching
- Volatility disclaimers
- Output: requirements.md

Claude: [Stage 2: Architecture - paused]
- Proposes third-party API integration
- Trade-offs documented
- Risk: API rate limits, downtime

User: "What if the API is down?"
Claude: "Fallback options: cached rates, error message, or hardcoded demo rates"

User: "Add cached rates as fallback"
Claude: [Updates architecture]

User: "Approved, continue"
Claude: [Stages 3-8...]
```

### Example 3: Investigation

```
User: "Show me the code review findings from the last run"

Claude: 
Code Review Results - reset-button-2026-12-01
- 0 blocking issues
- 0 high severity issues
- 1 medium: Consider adding aria-label for accessibility
- 1 low: Button could use CSS transition for hover effect
Decision: Approved with recommendations

User: "Apply the accessibility recommendation"
Claude: [Returns to implementation, adds aria-label, re-reviews]
```

## Troubleshooting

### Command Not Recognized

**Problem:** Claude doesn't understand the command  
**Solution:** Use more natural language or be more specific

```
Instead of: "/run-stage-5"
Try: "Implement the feature now"
```

### Wrong Agent/Skill Invoked

**Problem:** Claude used wrong role or methodology  
**Solution:** Explicitly name the agent/skill

```
"Use the CodeReviewer agent to analyze security"
"Apply the verification skill with focus on edge cases"
```

### Authorization Confusion

**Problem:** Unclear what git operations are needed  
**Solution:** Request explicit breakdown

```
"What git operations do you need authorization for?"
"Break down the PR creation steps"
```

### Workflow State Lost

**Problem:** Claude forgets where in workflow  
**Solution:** Reference the status artifact

```
"Check sdlc-status.md and tell me where we are"
"What's the current stage according to the status file?"
```

## Advanced Usage

### Custom Workflow Variants

Create specialized workflows for common patterns:

```
"Create a bug-fix workflow variant that skips architecture"
"Define a refactoring workflow with extra verification"
"Build a documentation-only workflow"
```

### Batch Operations

Apply workflow to multiple items:

```
"Run requirements analysis on all items in backlog.md"
"Verify all features in the current release"
```

### Cross-Project Reuse

Apply this framework to other projects:

```
"Clone this SDLC workflow to [other-project]"
"Adapt this framework for a Python backend project"
```

## Reference

- **Workflow Config:** `SDLCWorkflowConfig.json`
- **Orchestrator Rules:** `instructions/sdlc-workflow.instructions.md`
- **Agent Definitions:** `.claude/agents/*.md`
- **Skill Definitions:** `.claude/skills/*.md`

---

**Last Updated:** 2026-12-01  
**Framework Version:** 1.0 (Claude Code)
