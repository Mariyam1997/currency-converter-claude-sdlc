# Currency Converter - Agentic SDLC Framework

A demonstration currency converter web application showcasing a **production-grade Agentic SDLC workflow** built with Claude Code.

## What is This Project?

This project serves two purposes:

1. **Demo Application**: A simple currency converter that converts between USD, EUR, GBP, INR, and JPY
2. **SDLC Framework**: A reusable, gated 8-stage workflow that takes software changes from requirements through pull request creation

**The real value is the framework** - a complete Agentic SDLC implementation that can be adapted to any software project.

## Live Demo

Open `index.html` in your browser to see the currency converter in action.

**Features:**
- Convert between 5 major currencies (USD, EUR, GBP, INR, JPY)
- Swap source and target currencies with one click
- Reset form to defaults
- View conversion history (last 10 conversions)
- Persistent history across browser sessions (localStorage)
- Fully accessible (WCAG 2.1 AA compliant)
- Responsive design (works on mobile and desktop)

## The Agentic SDLC Framework

This project implements a **gated, multi-agent workflow** that automates software development from requirements to pull request:

### 8-Stage Workflow

```
Requirements → Architecture → Design Review → Implementation Planning 
    → Implementation → Code Review → Verification → PR Preparation
```

Each stage has:
- **Specialist agents** (Requirements Analyst, Architect, Developer, QA, etc.)
- **Quality gates** that must pass before progression
- **Traceable artifacts** documenting all decisions and evidence
- **Automated verification** ensuring completeness and correctness

### How to Use It

Simply tell Claude what you want to implement:

```
"Implement User Story: Add a currency history export feature"
```

Claude will automatically:
1. ✅ Analyze requirements and define acceptance criteria
2. ✅ Design technical architecture with trade-offs
3. ✅ Review design quality and identify risks
4. ✅ Create detailed implementation plan with tests
5. ✅ Implement code following the plan
6. ✅ Review code for defects and regressions
7. ✅ Verify all acceptance criteria with evidence
8. ✅ Prepare pull request with comprehensive documentation

**All stages execute automatically** - you only need to authorize git operations (push, PR creation).

### Example SDLC Runs

See `docs/sdlc/` for complete examples:
- **conversion-history-2026-12-01** - History panel with localStorage (48 tests, 9.8/10 quality score)
- **reset-button-2026-12-01** - Reset button feature
- **github-pr-automation-2026-11-26** - PR automation enhancement

Each run includes 8 artifacts documenting the entire development process.

## Technology Stack

**Application:**
- Vanilla JavaScript (ES6+) - No frameworks or dependencies
- HTML5 with semantic markup
- CSS3 with responsive design
- LocalStorage API for persistence

**Framework:**
- Claude Code with Agent SDK
- 9 specialist agents (`.claude/agents/`)
- 8 reusable skills (`.claude/skills/`)
- Git workflow automation
- GitHub CLI integration

## Repository Structure

```
currency-converter-claude-sdlc/
├── index.html                    # Main application UI
├── script.js                     # Conversion logic and history management
├── styles.css                    # Application styles
├── CLAUDE.md                     # Complete framework documentation
├── SDLCWorkflowConfig.json      # Workflow configuration
├── .claude/                      # Claude Code configuration
│   ├── agents/                   # 9 specialist agent definitions
│   └── skills/                   # 8 reusable skill definitions
├── docs/
│   ├── claude/                   # Framework documentation
│   │   ├── AGENTIC_SDLC_GUIDE.md
│   │   ├── CLAUDE_COMMANDS.md
│   │   ├── MIGRATION_REPORT.md
│   │   └── PROJECT_CONTEXT.md
│   └── sdlc/                     # SDLC run artifacts
│       └── <run-id>/             # One directory per feature
│           ├── requirements.md
│           ├── architecture.md
│           ├── design-review.md
│           ├── implementation-plan.md
│           ├── implementation-summary.md
│           ├── code-review.md
│           ├── verification.md
│           └── pr-summary.md
└── tests/                        # Test suites (future)
```

## Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Claude Code CLI or IDE extension
- Git and GitHub CLI (for PR creation)

### Running the Application

```bash
# Clone the repository
git clone https://github.com/Mariyam1997/currency-converter-claude-sdlc.git
cd currency-converter-claude-sdlc

# Open in browser
open index.html
# or
start index.html  # Windows
```

### Implementing a New Feature

```bash
# Start Claude Code
claude

# Request a feature
"Implement User Story: Add export history to CSV"

# Claude executes the full SDLC workflow automatically
# Artifacts created in: docs/sdlc/<run-id>/

# Authorize git operations when prompted
# PR created automatically with test evidence
```

## Framework Features

### Quality Assurance

- **Gated workflow** - Stages cannot be skipped; gates must pass
- **Requirements traceability** - Every implementation traces to requirements
- **Automated verification** - All acceptance criteria tested with evidence
- **Code review** - Automated review identifies defects before merge
- **Test-first approach** - Test strategy defined before implementation

### Best Practices

- **No premature implementation** - Code only written in Implementation stage
- **Evidence-based decisions** - All claims backed by concrete evidence
- **Scope discipline** - Material changes require user approval
- **Git hygiene** - Feature branches, conventional commits, clean PRs
- **Documentation** - Complete artifacts for every stage

### Customization

The framework is **highly configurable**:

- **Modify agents** - Edit `.claude/agents/*.md` for custom behavior
- **Adjust gates** - Configure `SDLCWorkflowConfig.json` for different standards
- **Add skills** - Create new `.claude/skills/*.md` for reusable operations
- **Customize workflow** - Change stage order, add new stages, modify policies

## Why This Framework?

**Problem:** Traditional development lacks consistency, traceability, and automated quality checks.

**Solution:** Agentic SDLC provides:
- ✅ **Consistency** - Same high-quality process for every feature
- ✅ **Traceability** - Complete documentation from requirements to PR
- ✅ **Quality** - Automated gates catch issues before merge
- ✅ **Speed** - Parallel execution where possible, optimized workflow
- ✅ **Reusability** - Apply to any project with minimal changes

**Results from this project:**
- 48/48 tests passing (100% pass rate)
- 9.8/10 average code quality score
- 0 security vulnerabilities
- Complete audit trail for every feature
- Sub-20-minute end-to-end workflow execution

## Documentation

**Framework Documentation:**
- [CLAUDE.md](CLAUDE.md) - Complete framework guide
- [Agentic SDLC Guide](docs/claude/AGENTIC_SDLC_GUIDE.md) - How to use the workflow
- [Claude Commands](docs/claude/CLAUDE_COMMANDS.md) - Available commands and skills
- [Migration Report](docs/claude/MIGRATION_REPORT.md) - Migration from GitHub Copilot

**Project Documentation:**
- [Project Context](docs/claude/PROJECT_CONTEXT.md) - Detailed project information
- [Repository Capabilities](docs/claude/REPOSITORY_CAPABILITIES.md) - Git/GitHub capabilities

## Examples

### Conversion History Feature (PR #1)

**User Request:** "Add a Conversion History panel"

**Claude Generated:**
- 32 functional and non-functional requirements
- Complete architecture with localStorage persistence
- 10-step implementation plan with 48 tests
- Production-ready implementation (+241 lines)
- Comprehensive verification evidence
- Pull request with full documentation

**Metrics:**
- 48/48 tests passed (100%)
- Code quality: 9.8/10
- Security: 0 vulnerabilities
- Accessibility: WCAG 2.1 AA compliant
- Total workflow time: ~15 minutes

See: [PR #1](https://github.com/Mariyam1997/currency-converter-claude-sdlc/pull/1) | [Artifacts](docs/sdlc/conversion-history-2026-12-01/)

## Migration from GitHub Copilot

This project was originally built with GitHub Copilot's Agentic SDLC and migrated to Claude Code to leverage:

- **Superior reasoning** - Claude's advanced multi-step reasoning
- **Better tool use** - Full access to bash, git, file operations
- **Explicit orchestration** - Clear stage transitions and handoffs
- **Context management** - Persistent context across the full workflow
- **Authorization model** - Explicit security for git operations

See [Migration Report](docs/claude/MIGRATION_REPORT.md) for detailed comparison.

## Contributing

This project demonstrates the framework - contributions that enhance the SDLC workflow itself are welcome!

**To contribute:**
1. Fork the repository
2. Use the Agentic SDLC workflow for your changes
3. Include complete SDLC artifacts in your PR
4. Ensure all acceptance criteria pass verification

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Built with [Claude Code](https://claude.com/claude-code) by Anthropic
- Original framework design inspired by GitHub Copilot Agentic SDLC
- Migrated and enhanced for Claude Code capabilities

## Questions?

**About the framework:** Review [CLAUDE.md](CLAUDE.md) and [Agentic SDLC Guide](docs/claude/AGENTIC_SDLC_GUIDE.md)

**About Claude Code:** Ask Claude directly - it has full context of the project

**About this migration:** See [Migration Report](docs/claude/MIGRATION_REPORT.md)

---

**Last Updated:** 2026-12-01  
**Framework Version:** 1.0 (Claude Code)  
**Live Demo:** Open `index.html` in your browser
