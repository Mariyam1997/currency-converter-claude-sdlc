---
name: requirements-analysis
description: Turn a request and project context into an agreed, testable requirements baseline
---

# Requirements Analysis Skill

## Objectives
- Establish scope, users, expected outcomes, and constraints
- Convert desired behavior into unambiguous, testable requirements
- Identify uncertainty early without turning assumptions into facts

## Execution Guidance

1. **Read the user request** and available product/repository context
   - Separate explicit requirements from inferred context and unknowns
   - Identify what's stated vs. what's assumed

2. **Define scope boundaries**
   - Goals: What we're trying to achieve
   - Actors: Who interacts with this feature
   - In-scope behavior: What's included
   - Out-of-scope behavior: What's NOT included
   - Dependencies: What this relies on
   - Constraints: Technical, business, or policy limitations

3. **Capture requirements**
   - Functional requirements: What the system does
   - Non-functional requirements: Performance, security, accessibility, compatibility
   - Error cases: What happens when things go wrong
   - Edge cases: Boundary conditions and unusual scenarios

4. **Write acceptance criteria**
   - Use observable outcomes: "WHEN user clicks X THEN system does Y"
   - Make criteria uniquely identifiable: AC-1, AC-2, etc.
   - Ensure each is testable with clear pass/fail condition
   - Include boundary cases when meaningful
   - Format: GIVEN [precondition] WHEN [action] THEN [result]

5. **Document assumptions and questions**
   - Record assumptions with rationale for each
   - List open questions with:
     - Impact: How this affects the project
     - Blocking status: Does this prevent progress?
     - Decision needed from: User, architect, stakeholder
   - Ask for clarification when blocking decision cannot safely be inferred

6. **Validate requirements**
   - Check each requirement is necessary and testable
   - Verify internal consistency
   - Ensure requirements don't prescribe implementation without stated constraint
   - Confirm all requirements trace to user request or project needs

## Expected Outputs

- **requirements.md** containing:
  - Overview and goals
  - Actors and user flows
  - Functional and non-functional requirements
  - Scope (in/out)
  - Constraints, dependencies, assumptions
  - Acceptance criteria (testable, observable)
  
- **open-questions.md** (if questions remain):
  - Each question with owner, impact, blocking status

- **Readiness decision**: Ready for architecture OR blocked with rationale

## Quality Checklist

- [ ] All actors identified
- [ ] In-scope and out-of-scope explicitly defined
- [ ] Functional requirements capture what system does
- [ ] Non-functional requirements proportionate to change
- [ ] Every acceptance criterion is testable and observable
- [ ] Assumptions documented with rationale
- [ ] Blocking ambiguities raised to user, not guessed
- [ ] Edge cases and error scenarios considered

## Common Pitfalls

❌ **Don't:**
- Guess at unclear requirements - ask the user
- Prescribe implementation ("use React") unless explicit constraint
- Write vague acceptance criteria ("button should work well")
- Skip edge cases or error handling
- Invent features not requested
- Proceed with blocking ambiguities unresolved

✅ **Do:**
- Ask clarifying questions when needed
- Write truly testable acceptance criteria
- Consider non-functional requirements (performance, security, accessibility)
- Document what you don't know
- Keep requirements at "what" level, not "how"

---

**Reference:** See `.claude/agents/requirements-analyst.md` for detailed agent instructions.
