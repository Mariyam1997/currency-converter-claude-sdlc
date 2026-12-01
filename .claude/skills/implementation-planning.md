---
name: implementation-planning
description: Convert accepted requirements and design into an ordered, testable implementation plan
---

# Implementation Planning Skill

## Objectives
- Break approved design into discrete, actionable tasks
- Order tasks by dependency
- Create comprehensive test strategy
- Enable Developer to follow plan mechanically without design decisions

## Execution Guidance

1. **Analyze inputs**
   - Read approved requirements, architecture, and design review
   - Understand acceptance criteria to satisfy
   - Review repository structure and existing code
   - Note risks and considerations from prior stages

2. **Decompose into tasks**
   - Break work into small, verifiable tasks (< 2 hours each)
   - Make each task atomic (completable independently)
   - Define clear objective and work steps for each task
   - Identify files to modify per task
   - Estimate complexity: Low/Medium/High
   - Assess risk: Low/Medium/High

3. **Order by dependency**
   - Identify prerequisite tasks (what must be done first)
   - Create logical phases: Foundation → Core → Testing → Polish
   - Mark tasks that can run in parallel
   - Build dependency diagram showing task relationships

4. **Map to acceptance criteria**
   - Ensure every AC is covered by one or more tasks
   - Ensure every task traces to at least one requirement
   - Create traceability matrix: Requirement → Tasks → Tests

5. **Create test strategy**
   - **Unit tests**: For logic, functions, components
   - **Integration tests**: For user flows and interactions
   - **Manual tests**: For visual/UX aspects
   - Map each test to acceptance criteria it validates
   - Define test cases with inputs and expected outputs
   - Specify test location and framework

6. **Define completion criteria**
   - Clear "done" definition per task
   - Validation approach: How to verify task complete
   - Exit criteria for entire implementation

7. **Document risks and assumptions**
   - Identify high/medium risk tasks
   - Document mitigation strategies
   - List assumptions about existing code
   - Note validation needed for assumptions

## Expected Outputs

- **implementation-plan.md** containing:
  - Overview and estimated complexity
  - Requirements traceability matrix
  - Tasks organized by phase with dependencies
  - Each task with: objective, work steps, files, complexity, risk, completion criteria
  - Task dependency diagram
  - Comprehensive test plan (unit, integration, manual)
  - File impact analysis
  - Implementation order recommendation
  - Risk analysis
  - Validation strategy

## Task Template

Each task should include:
- **Objective**: What this accomplishes
- **Prerequisites**: Dependencies on other tasks
- **Work**: Step-by-step actions
- **Files Modified**: Which files and what changes
- **Complexity**: Low/Medium/High
- **Risk**: Low/Medium/High with description
- **Completion Criteria**: Observable outcomes
- **Validation**: How to verify correctness
- **Traces To**: Requirements and ACs covered

## Quality Checklist

- [ ] All tasks are actionable with clear steps
- [ ] Tasks ordered by dependency
- [ ] Every acceptance criterion covered by tasks
- [ ] Every task traces to requirements
- [ ] Test strategy comprehensive (unit + integration + manual)
- [ ] Tests map to acceptance criteria
- [ ] Complexity and risk assessed per task
- [ ] Completion criteria clear and measurable
- [ ] Files to modify identified
- [ ] Parallelizable tasks marked

## Common Pitfalls

❌ **Don't:**
- Create vague tasks ("implement feature")
- Skip dependency analysis
- Forget to plan tests
- Underestimate complexity
- Leave gaps (unmapped ACs)
- Plan implementation outside approved scope
- Invent new requirements

✅ **Do:**
- Break work into small, verifiable tasks
- Order tasks logically
- Map every task to requirements
- Create comprehensive test strategy
- Identify risks and mitigation
- Estimate realistically
- Provide clear completion criteria
- Make plan followable without design decisions

## Task Sizing

**Small (< 30 min):**
- Add HTML element
- Add CSS styling
- Simple function
- 1-2 unit tests

**Medium (30 min - 2 hours):**
- Event handler with logic
- Data transformation
- Integration test suite
- Component refactoring

**Large (> 2 hours):**
- Complex algorithm
- API integration
- Comprehensive test suite
- Architectural change

*If task > 2 hours, break it down further.*

---

**Reference:** See `.claude/agents/implementation-planner.md` for detailed agent instructions.
