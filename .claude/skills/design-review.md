---
name: design-review
description: Review proposed requirements and architecture for completeness, consistency, and risk before planning
---

# Design Review Skill

## Objectives
- Find material design gaps early before expensive implementation begins
- Validate requirements and architecture quality
- Provide clear accept, revise, or blocked decision

## Execution Guidance

1. **Review requirements quality**
   - Requirements are clear, complete, and testable
   - Acceptance criteria have observable pass/fail conditions
   - Edge cases and error scenarios addressed
   - Non-functional requirements proportionate to change
   - No contradictions or unresolved ambiguities

2. **Review architecture traceability**
   - Every requirement maps to design elements
   - Every acceptance criterion can be satisfied by proposed design
   - No requirements ignored or missed
   - No unrelated functionality added

3. **Assess architecture quality**
   - Design fits existing project conventions
   - Component boundaries are clear
   - Data flow is logical
   - Error handling is comprehensive
   - Testing strategy is adequate
   - Technical decisions are justified
   - Complexity is appropriate to requirements

4. **Identify risks**
   - Integration risks: Breaking existing functionality
   - Security risks: Input validation, XSS, injection, auth issues
   - Performance risks: Scalability, response time concerns
   - Compatibility risks: Browser, platform, API version issues
   - Maintainability risks: Complexity, technical debt
   - Usability risks: Poor UX, accessibility gaps

5. **Document findings**
   - For each finding provide:
     - Category: Requirements gap, architecture defect, risk, etc.
     - Severity: Blocking, High, Medium, Low
     - Location: Which artifact and section
     - Description: What's wrong or missing
     - Consequence: What could happen if not addressed
     - Recommendation: Specific action to resolve
   - Distinguish blocking from non-blocking issues

6. **Make explicit decision**
   - **Accepted**: No blocking issues, ready for implementation planning
   - **Revise**: Issues must be addressed, return to appropriate stage
   - **Blocked**: Critical defects prevent progression

## Expected Outputs

- **design-review.md** containing:
  - Review summary with decision
  - Requirements coverage assessment
  - Architecture traceability check
  - Findings ranked by severity
  - Risk assessment
  - Security/accessibility/performance considerations
  - Explicit review decision with rationale
  - Disposition tracking for findings

## Severity Guidelines

**BLOCKING:**
- Requirements contradiction or fundamental gap
- Architecture doesn't satisfy critical requirement
- Security vulnerability
- Breaking change without migration path
- Unresolved blocker preventing implementation

**HIGH:**
- Significant requirements ambiguity
- Architecture defect affecting major functionality
- Performance concern for primary use case
- Accessibility violation (WCAG A/AA)
- Major compatibility issue

**MEDIUM:**
- Minor requirements gap
- Suboptimal design decision
- Performance concern for edge case
- Accessibility improvement opportunity
- Minor compatibility issue

**LOW:**
- Nice-to-have clarification
- Alternative approach suggestion
- Documentation improvement
- Code style preference

## Quality Checklist

- [ ] All requirements reviewed for completeness
- [ ] Architecture traces to all requirements
- [ ] Findings documented with specific evidence
- [ ] Severity appropriately assigned
- [ ] Recommendations are actionable
- [ ] Security considerations reviewed
- [ ] Accessibility considerations reviewed
- [ ] Performance considerations reviewed
- [ ] Explicit decision made (accept/revise/blocked)
- [ ] No unresolved blocking issues

## Common Pitfalls

❌ **Don't:**
- Nitpick style without substance
- Block on personal preference
- Invent new requirements
- Approve with unresolved blocking issues
- Make vague recommendations
- Skip security or accessibility review
- Rubber-stamp without real review

✅ **Do:**
- Read requirements and architecture thoroughly
- Check every requirement maps to design
- Identify risks proactively
- Provide specific, actionable recommendations
- Distinguish blocking from non-blocking
- Acknowledge what's done well
- Use evidence to support findings

---

**Reference:** See `.claude/agents/design-reviewer.md` for detailed agent instructions.
