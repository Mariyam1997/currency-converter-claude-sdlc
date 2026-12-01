---
name: architecture-design
description: Design a repository-aware technical approach that traces to approved requirements
---

# Architecture Design Skill

## Objectives
- Map approved requirements to components, interfaces, data flows, and operational behavior
- Fit the existing system and make consequential choices and risks explicit
- Provide enough design detail for independent review and implementation planning

## Execution Guidance

1. **Understand requirements and existing system**
   - Read approved requirements and acceptance criteria
   - Inspect repository structure, conventions, existing integrations
   - Use Grep/Glob tools to find similar features and patterns
   - Identify naming conventions, file organization, testing approaches

2. **Identify affected components**
   - Determine component boundaries and responsibilities
   - Map dependencies between components
   - Identify data ownership and lifecycle
   - Define expected interactions and interfaces

3. **Design data and control flow**
   - Describe normal flows from input to output
   - Address failure, retry, validation, and recovery behavior
   - Define error handling strategy
   - Specify state management approach

4. **Address quality attributes**
   - Security: Input validation, data protection, auth needs
   - Privacy: Data handling, PII considerations
   - Accessibility: WCAG compliance for UI changes
   - Performance: Response time, throughput, resource usage
   - Reliability: Error handling, failure modes
   - Compatibility: Browser, platform, API version requirements

5. **Document decisions**
   - Record key decisions with:
     - Context: Why this decision matters
     - Alternatives considered with pros/cons
     - Rationale: Why chosen option is best
     - Consequences: What we're accepting
   - Do not silently decide unresolved product questions - escalate to user

6. **Trace to requirements**
   - Map each acceptance criterion to design elements
   - Call out gaps where design doesn't support a requirement
   - Identify risks and unknowns
   - Document assumptions

7. **Keep design minimal**
   - Prefer existing patterns over new approaches
   - Favor minimal change that meets requirements
   - Don't overdesign for hypothetical future needs
   - Reuse existing dependencies - justify new ones
   - Do not implement application code (that's Implementation stage)

## Expected Outputs

- **architecture.md** containing:
  - Overview of technical approach
  - Component design with responsibilities
  - Data design and flow
  - Integration points with existing system
  - Error handling strategy
  - Testing strategy
  - Key decisions with alternatives and rationale
  - Quality attributes addressed
  - Risks and mitigation strategies
  - Requirement traceability
  - Files to modify

- **Readiness status**: Ready for design review OR blocked with open questions

## Quality Checklist

- [ ] Design traces to all requirements (FR and NFR)
- [ ] Existing conventions and patterns respected
- [ ] Components have clear boundaries and responsibilities
- [ ] Data flow is logical and complete
- [ ] Error handling covers failure scenarios
- [ ] Key decisions documented with alternatives
- [ ] Risks identified with mitigation strategies
- [ ] Testing strategy defined
- [ ] Files to change identified
- [ ] No unnecessary complexity or new technologies

## Common Pitfalls

❌ **Don't:**
- Invent new patterns when existing ones work
- Add dependencies without strong justification
- Overdesign for hypothetical future requirements
- Write implementation code (that's the Developer's job)
- Ignore existing conventions
- Make product decisions - escalate to user
- Assume technologies not already in project

✅ **Do:**
- Inspect existing code before proposing new patterns
- Reuse existing dependencies and approaches
- Keep design minimal - only what's needed
- Document why decisions were made, not just what
- Consider error cases from requirements
- Propose testable architecture
- Use Grep/Glob to identify files to change

---

**Reference:** See `.claude/agents/software-architect.md` for detailed agent instructions.
