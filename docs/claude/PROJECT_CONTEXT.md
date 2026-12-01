# Project Context: Currency Converter Agentic SDLC

## Executive Summary

This project demonstrates a **reusable, gated Agentic SDLC workflow** using Claude Code. While the sample application is a currency converter, the real artifact is the **framework itself** - a production-ready, agent-orchestrated software development lifecycle that can be applied to any project.

## Project Identity

**Name:** Currency Converter Agentic SDLC Framework  
**Type:** Web Application + SDLC Framework  
**Primary Purpose:** Demonstrate and provide a reusable multi-agent SDLC workflow  
**Repository:** `./` (local project root)  
**Artifact Storage:** `docs/sdlc/<run-id>/`  
**Created:** 2026-11-25  
**Migrated to Claude Code:** 2026-12-01

## The Application (Sample Project)

### Currency Converter Features
- Real-time currency conversion
- Support for multiple currencies (USD, EUR, GBP, JPY, etc.)
- Clean, responsive user interface
- Input validation and error handling
- Conversion rate display
- Recent implementations:
  - GitHub PR automation
  - Reset button for form clearing

### Technology Stack
- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **Testing:** Manual + unit tests (test framework TBD)
- **Build:** None (direct browser execution)
- **Deployment:** Static hosting (GitHub Pages, etc.)
- **No external runtime dependencies**

### File Structure
```
.
├── index.html              # Main UI (form, results display)
├── script.js               # Conversion logic, event handlers
├── styles.css              # Application styling
├── tests/                  # Test suites (structure varies)
├── docs/sdlc/              # SDLC artifacts by run
├── .claude/                # Claude Code configuration
├── .github/agents/         # Legacy GitHub Copilot agents
├── skills/                 # Legacy skill definitions
└── SDLCWorkflowConfig.json # Workflow configuration
```

## The Framework (The Real Value)

### What Makes This Special

This is NOT just a currency converter - it's a **production-grade SDLC automation framework** that:

1. **Enforces quality gates** - No stage can proceed without meeting exit criteria
2. **Maintains traceability** - Requirements → Design → Implementation → Tests → PR
3. **Documents decisions** - Every trade-off, assumption, and risk is recorded
4. **Separates concerns** - Specialist agents for each SDLC role
5. **Is truly reusable** - Configurable for any project type or tech stack

### Framework Components

#### 1. Workflow Configuration (`SDLCWorkflowConfig.json`)
- **8 sequential stages** with dependencies
- **Completion gates** with explicit criteria
- **Execution policy** (no skipping, stop on failure, human approval for scope changes)
- **Artifact conventions** (location, format, metadata)
- **Role assignments** (agent + skill per stage)

#### 2. Specialist Agents (`.claude/agents/`)
- **SDLCOrchestrator** - Coordinates workflow, validates gates, routes work
- **RequirementsAnalyst** - Elicits testable requirements, identifies ambiguity
- **SoftwareArchitect** - Designs technical solution, documents trade-offs
- **DesignReviewer** - Reviews architecture quality, identifies risks
- **ImplementationPlanner** - Creates ordered task plan with test strategy
- **Developer** - Implements changes following approved plan
- **CodeReviewer** - Finds defects, verifies against requirements
- **QAEngineer** - Validates acceptance criteria with evidence
- **ReleaseManager** - Prepares PR package, handles git operations

#### 3. Reusable Skills (`.claude/skills/`)
- **requirements-analysis** - Requirements elicitation methodology
- **architecture-design** - Technical design approach
- **design-review** - Architecture review checklist
- **implementation-planning** - Task breakdown strategy
- **implementation** - Coding and testing guidance
- **code-review** - Defect identification process
- **verification** - Acceptance testing methodology
- **github-pr** - PR preparation and creation

#### 4. Orchestration Instructions
- **`instructions/sdlc-workflow.instructions.md`** - Workflow execution rules
- Stage order enforcement
- Gate validation logic
- Handoff protocols
- Evidence requirements

### How It Works

```
User Request: "Implement User Story X"
         ↓
   Orchestrator analyzes request
         ↓
Stage 1: Requirements Analyst
   → requirements.md
   → acceptance-criteria.md
   → ✓ Gate: Testable criteria documented
         ↓
Stage 2: Software Architect
   → architecture.md
   → trade-offs documented
   → ✓ Gate: Design traces to requirements
         ↓
Stage 3: Design Reviewer
   → design-review.md
   → findings + dispositions
   → ✓ Gate: No blocking issues
         ↓
Stage 4: Implementation Planner
   → implementation-plan.md
   → ordered tasks + test strategy
   → ✓ Gate: Actionable, traceable plan
         ↓
Stage 5: Developer
   → source code changes
   → test updates
   → ✓ Gate: Planned scope implemented
         ↓
Stage 6: Code Reviewer
   → code-review.md
   → defects by severity
   → ✓ Gate: No blocking defects
         ↓
Stage 7: QA Engineer
   → verification.md
   → acceptance criteria evidence
   → ✓ Gate: All criteria met
         ↓
Stage 8: Release Manager
   → pr-summary.md
   → PR creation (if authorized)
   → ✓ Gate: Ready for human review
```

## Migration Context

### From GitHub Copilot to Claude Code

**Original Platform:** GitHub Copilot with `.agent.md` files  
**New Platform:** Claude Code with Agent tool and persistent context  
**Migration Date:** 2026-12-01  
**Migration Type:** Framework preservation + capability enhancement

### Why Migrate?

1. **Claude's superior reasoning** - Better at multi-stage planning and decision-making
2. **Richer tool access** - Full bash, git, file operations, grep, etc.
3. **Persistent context** - Maintains state across the entire workflow
4. **Explicit orchestration** - SDLCOrchestrator has full control
5. **Better error handling** - Can validate gates and roll back on failure

### What Changed

| Aspect | Before (Copilot) | After (Claude Code) |
|--------|------------------|---------------------|
| Agent invocation | `.agent.md` files in `.github/agents/` | `.claude/agents/` + Agent tool |
| Skill system | `skills/*/SKILL.md` | `.claude/skills/` + Skill tool |
| Orchestration | Implicit workflow progression | Explicit SDLCOrchestrator agent |
| Context | Per-agent, limited carryover | Persistent across full workflow |
| Tool access | Limited to Copilot capabilities | Full Claude Code toolset |
| Authorization | Assumed | Explicit per git operation |
| Artifact validation | Manual review | Programmatic gate checking |

### What Stayed the Same

- **Workflow structure** - 8 stages, same dependencies
- **Stage gates** - Same completion criteria
- **Artifact format** - Markdown with metadata
- **Naming conventions** - File/folder structure preserved
- **Execution policy** - Sequential, gated, evidence-based
- **Core principles** - Traceability, separation of concerns, quality enforcement

## Project Constraints

### Technical Constraints
- **No build step** - Pure static files
- **No external dependencies** - Self-contained application
- **Browser compatibility** - Modern browsers (ES6+ support)
- **No backend** - Client-side only (or mock API)

### Process Constraints
- **Sequential stages** - No skipping or combining
- **Gate enforcement** - Must pass before progression
- **No premature implementation** - Code only in Implementation stage
- **Scope control** - Material changes require user approval
- **Evidence required** - All decisions and test results documented

### Quality Constraints
- **Testability** - All requirements must be verifiable
- **Traceability** - Requirements → Design → Code → Tests → PR
- **Preservation** - Existing behavior and conventions maintained
- **Security** - No vulnerabilities introduced
- **Accessibility** - Basic WCAG compliance for UI changes

## Key Stakeholders

### Human Roles
- **User/Product Owner** - Requests features, approves scope changes
- **Architect (Human)** - Reviews non-trivial design decisions
- **Reviewer (Human)** - Final PR approval
- **Authorizer** - Grants git operation permissions (branch, push, PR)

### Agent Roles
See agent definitions in `.claude/agents/` for detailed responsibilities.

## Success Criteria

### For the Framework
- ✅ All 8 stages execute in sequence
- ✅ Gates enforce quality before progression
- ✅ Artifacts are complete and traceable
- ✅ No code written before Implementation stage
- ✅ Verification provides concrete evidence
- ✅ PR package accurately reflects verified scope

### For Each Implementation
- ✅ Requirements are testable and unambiguous
- ✅ Architecture traces to requirements
- ✅ Design review identifies risks
- ✅ Implementation follows approved plan
- ✅ Code review finds no blocking defects
- ✅ Verification validates all acceptance criteria
- ✅ PR is ready for human review

## Known Limitations

### Current State
- **No automated test runner** - Tests are manual or require external setup
- **No CI/CD integration** - Build/test pipeline not configured
- **Limited API mocking** - Currency rates may be hardcoded or mocked
- **No deployment automation** - Manual publish to hosting

### Framework Boundaries
- **Requires Claude Code** - Not portable to other AI platforms without adaptation
- **Human authorization required** - Git operations need explicit approval
- **No rollback automation** - Failed stages must be manually reset
- **Artifact storage in repo** - May bloat repository over time

## Future Considerations

### Potential Enhancements
- Automated test execution in Verification stage
- CI/CD pipeline integration
- Artifact archival strategy (move old runs to separate storage)
- Resume capability (restart from failed stage)
- Parallel stage execution (where dependencies allow)
- Workflow templates for common change types

### Reusability Opportunities
- Extract framework to separate repository
- Create project templates for different tech stacks
- Build catalog of pre-configured agents
- Develop workflow visualization tool
- Add metrics collection (cycle time, defect rates, etc.)

## References

- **Workflow Definition:** `SDLCWorkflowConfig.json`
- **Orchestration Rules:** `instructions/sdlc-workflow.instructions.md`
- **Agent Definitions:** `.claude/agents/*.md`
- **Skill Definitions:** `.claude/skills/*.md`
- **Example Runs:** `docs/sdlc/*/`
- **Migration Details:** `docs/claude/MIGRATION_REPORT.md`

---

**Document Version:** 1.0  
**Last Updated:** 2026-12-01  
**Author:** SDLCOrchestrator (Claude Code)
