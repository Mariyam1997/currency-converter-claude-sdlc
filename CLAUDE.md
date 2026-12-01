# Currency Converter - Agentic SDLC with Claude Code

## Project Overview

This is a **reusable, gated Agentic SDLC workflow** that takes software changes from requirements through pull-request preparation. Originally designed for GitHub Copilot, it has been migrated to Claude Code to leverage Claude's advanced reasoning and tool-use capabilities.

**Project Type:** Web Application (HTML/CSS/JavaScript)  
**Repository Root:** `.`  
**Artifact Location:** `docs/sdlc/<run-id>/`  
**Technology Stack:** Vanilla JavaScript, HTML5, CSS3

## What This Project Does

The Currency Converter is a demonstration project, but the **real value** is the **Agentic SDLC Framework** itself. This framework provides:

- **8-stage gated workflow**: Requirements → Architecture → Design Review → Implementation Planning → Implementation → Code Review → Verification → Pull Request
- **Specialist agents** for each role (Requirements Analyst, Architect, Developer, QA, Reviewer)
- **Completion gates** that enforce quality standards before progression
- **Traceable artifacts** documenting decisions, trade-offs, and evidence
- **Reusable across projects** with configurable constraints and conventions

## Quick Start

### Implementing a User Story

When you receive a request like **"Implement User Story X"**, Claude will automatically:

1. **Analyze requirements** - clarify scope, actors, acceptance criteria
2. **Design architecture** - propose technical approach, document trade-offs
3. **Review design** - validate against requirements, identify risks
4. **Plan implementation** - break into ordered tasks with test strategy
5. **Implement changes** - write code and tests following the plan
6. **Review code** - identify defects, verify against requirements
7. **Verify** - run tests, validate acceptance criteria with evidence
8. **Prepare PR** - generate description with test evidence and checklist

Simply say: **"Implement [feature description]"** or **"User Story: [description]"**

### Using the Workflow

```bash
# Start a new feature implementation
"Add a reset button to clear all form fields"

# Claude will execute the full SDLC workflow automatically
# Artifacts will be created in: docs/sdlc/<run-id>/
```

### Available Commands

- **`/sdlc-status`** - Check current stage and gate status
- **`/review-requirements`** - Review the requirements artifact
- **`/review-architecture`** - Review the architecture artifact
- **`/run-verification`** - Execute verification checks
- **`/prepare-pr`** - Prepare pull request package

See [`docs/claude/CLAUDE_COMMANDS.md`](docs/claude/CLAUDE_COMMANDS.md) for complete command reference.

## Architecture

### SDLC Workflow Configuration

The workflow is defined in `SDLCWorkflowConfig.json` with:
- **Stage definitions** - inputs, outputs, gates, dependencies
- **Execution policy** - sequencing, gate enforcement, approval requirements
- **Artifact conventions** - location, format, metadata

### Agent Roles

Each stage has a dedicated agent in `.claude/agents/`:

| Agent | Role | Outputs |
|-------|------|---------|
| **RequirementsAnalyst** | Elicit testable requirements | requirements.md, acceptance criteria |
| **SoftwareArchitect** | Design technical solution | architecture.md, decisions, risks |
| **DesignReviewer** | Validate design quality | design-review.md, findings |
| **ImplementationPlanner** | Create ordered task plan | implementation-plan.md, test strategy |
| **Developer** | Write code and tests | source changes, implementation-summary.md |
| **CodeReviewer** | Find defects and regressions | code-review.md, severity rankings |
| **QAEngineer** | Verify acceptance criteria | verification.md, test evidence |
| **ReleaseManager** | Package for PR | pr-summary.md, PR creation |

### Workflow Orchestration

The `SDLCOrchestrator` agent coordinates stage transitions:
- Validates completion gates before handoff
- Maintains run status and artifact index
- Routes work to specialist agents
- Enforces execution policy (no stage skipping, no premature implementation)

## Project Conventions

### Code Style
- Vanilla JavaScript (ES6+)
- Semantic HTML5
- CSS with clear naming conventions
- No external dependencies in core app

### File Organization
```
.
├── index.html              # Main application UI
├── script.js               # Currency conversion logic
├── styles.css              # Application styles
├── tests/                  # Test suites
├── docs/sdlc/<run-id>/     # SDLC artifacts per run
├── .claude/                # Claude Code configuration
│   ├── agents/             # Specialist agent definitions
│   └── skills/             # Reusable skill definitions
└── SDLCWorkflowConfig.json # Workflow definition
```

### Testing
- Unit tests for conversion logic
- Integration tests for UI interactions
- Manual verification for visual/UX aspects

### Git Workflow
- Feature branches: `feature/<kebab-case-description>`
- Commits follow conventional format
- PRs require verification evidence
- Never commit directly to main/master

## Important Constraints

### Execution Policy
1. **Stages must execute in order** - no skipping or combining
2. **Gates must pass** - forward progress stops on failure
3. **Implementation only in Implementation stage** - no premature coding
4. **Scope changes require approval** - material changes need user confirmation
5. **Preserve existing behavior** - avoid unrelated edits

### Authorization Requirements
- **Branch creation** requires explicit authorization
- **Pushing changes** requires explicit authorization  
- **PR creation** requires explicit authorization
- Draft preparation does NOT grant mutation permissions

### Evidence Requirements
- Requirements must be testable
- Architecture must trace to requirements
- Implementation must follow approved plan
- Verification must provide concrete evidence
- PR must reflect actual verified scope

## Working with Claude

### What Claude Does Well
- Multi-stage reasoning across the full SDLC
- Maintaining traceability between artifacts
- Identifying ambiguities and asking clarifying questions
- Proposing trade-offs with clear rationale
- Writing detailed, evidence-based artifacts

### What Requires Human Decision
- Resolving blocking ambiguities in requirements
- Approving material scope or architecture changes
- Authorizing git operations (branch, push, PR)
- Final approval of pull request creation

### Tips for Best Results
1. **Be specific** - "Add a reset button" is better than "improve UX"
2. **Provide context** - Share relevant constraints or concerns upfront
3. **Review gates** - Check artifact quality at each stage transition
4. **Question assumptions** - If something seems off, ask Claude to reconsider
5. **Trust the process** - The gated workflow catches issues early

## Migration from GitHub Copilot

This project was migrated from GitHub Copilot's Agentic SDLC. Key differences:

| Aspect | GitHub Copilot | Claude Code |
|--------|---------------|-------------|
| Agent invocation | `.agent.md` files | `.claude/agents/` + Agent tool |
| Skills | Markdown instructions | `.claude/skills/` + Skill tool |
| Orchestration | Implicit handoffs | Explicit SDLCOrchestrator |
| Tool access | Limited | Full bash, git, file operations |
| Context management | Per-stage | Persistent across workflow |
| Authorization | Implicit | Explicit per-action |

See [`docs/claude/MIGRATION_REPORT.md`](docs/claude/MIGRATION_REPORT.md) for detailed analysis.

## Documentation

- **[Project Context](docs/claude/PROJECT_CONTEXT.md)** - Detailed project information
- **[Agentic SDLC Guide](docs/claude/AGENTIC_SDLC_GUIDE.md)** - How to use the workflow
- **[Claude Commands](docs/claude/CLAUDE_COMMANDS.md)** - Available commands and skills
- **[Migration Report](docs/claude/MIGRATION_REPORT.md)** - Migration analysis and gaps

## Examples

See `docs/sdlc/` for complete SDLC runs:
- `currency-conversion-2026-11-25/` - Initial currency conversion feature
- `github-pr-automation-2026-11-26/` - GitHub PR automation enhancement
- `reset-button-2026-12-01/` - Reset button feature

Each run demonstrates the full workflow with artifacts for every stage.

## Support

For issues or questions about:
- **The SDLC workflow** - Review `SDLCWorkflowConfig.json` and agent definitions
- **Claude Code features** - Ask Claude directly or check Claude Code documentation
- **This migration** - See `docs/claude/MIGRATION_REPORT.md`

---

**Last Updated:** 2026-12-01  
**Framework Version:** 1.0 (Claude Code Migration)
