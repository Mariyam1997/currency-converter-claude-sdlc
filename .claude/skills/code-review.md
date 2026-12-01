---
name: code-review
description: Review implementation diff to identify defects, security issues, and regressions before verification
---

# Code Review Skill

## Objectives
- Identify material defects and regressions before formal verification
- Ensure code quality and correctness
- Validate test adequacy
- Make clear accept/changes-requested/blocked decision

## Execution Guidance

1. **Review the complete diff**
   - Read all changed lines carefully
   - Understand what changed and why
   - Review implementation-summary.md for context
   - Check requirements and architecture for expected behavior

2. **Look for correctness issues**
   - Logic errors and wrong behavior
   - Missing functionality from requirements
   - Off-by-one errors
   - Null/undefined crashes
   - Race conditions
   - State management bugs
   - Edge cases not handled

3. **Look for security issues**
   - Input validation gaps
   - XSS vulnerabilities (innerHTML with user input)
   - SQL injection (if applicable)
   - Command injection
   - Sensitive data exposed
   - Credentials in code
   - Missing authentication/authorization

4. **Look for compatibility issues**
   - Breaking changes without migration
   - Browser compatibility problems
   - API version incompatibilities
   - Platform-specific issues
   - Backward compatibility violations

5. **Check error handling**
   - Error cases from requirements handled
   - Try-catch blocks present where needed
   - Error messages are user-friendly
   - No silent failures
   - Appropriate error propagation

6. **Review test quality**
   - Tests actually validate what they claim
   - Tests cover happy path
   - Tests cover edge cases
   - Tests cover error conditions
   - Tests would catch regressions
   - Tests are not accidentally passing
   - Test assertions are meaningful

7. **Check for regressions**
   - Existing functionality still works
   - No unintended side effects
   - Breaking changes are documented
   - Migration path provided if needed

8. **Assess quality attributes**
   - Security: Input validation, sanitization
   - Performance: No obvious bottlenecks
   - Accessibility: Keyboard nav, screen reader, ARIA
   - Maintainability: Readable, appropriate complexity

9. **Document findings**
   - For each finding provide:
     - Category: Correctness, Security, Performance, etc.
     - Severity: Blocking, High, Medium, Low
     - File and line number
     - Description of issue
     - Failure scenario (how to reproduce)
     - Impact if not fixed
     - Recommendation (specific fix)
   - Rank by severity

10. **Make explicit decision**
    - **Approved**: No blocking issues
    - **Changes Requested**: Issues must be fixed
    - **Blocked**: Critical defects prevent progression

## Expected Outputs

- **code-review.md** containing:
  - Review summary with decision
  - Files changed summary
  - Requirements verification matrix
  - Findings with file/line, description, impact, recommendation
  - Code quality assessment
  - Test review
  - Regression risk assessment
  - Security/accessibility/performance review
  - Explicit decision with rationale
  - Finding disposition tracking

## Severity Guidelines

**BLOCKING:**
- Critical bug that crashes or corrupts data
- Security vulnerability
- Breaks existing functionality
- Makes feature unusable
- Prevents acceptance criteria from being met

**HIGH:**
- Significant bug in common scenario
- Poor error handling in important case
- Performance problem for typical use
- Accessibility violation (WCAG A/AA)
- Missing validation for important input

**MEDIUM:**
- Bug in uncommon scenario
- Suboptimal error handling
- Performance concern for edge case
- Minor accessibility issue
- Maintainability concern

**LOW:**
- Bug in very rare scenario
- Nice-to-have improvement
- Code style preference
- Documentation gap
- Minor refactoring opportunity

## Review Checklist

**Correctness:**
- [ ] Logic implements requirements correctly
- [ ] All acceptance criteria can be satisfied
- [ ] Edge cases handled
- [ ] Error conditions handled
- [ ] No null/undefined crashes
- [ ] No race conditions

**Security:**
- [ ] All user inputs validated
- [ ] No XSS vulnerabilities
- [ ] No injection vulnerabilities
- [ ] No sensitive data exposed
- [ ] No credentials in code
- [ ] Proper authentication/authorization

**Testing:**
- [ ] Tests validate what they claim
- [ ] Tests cover happy path
- [ ] Tests cover edge cases
- [ ] Tests cover error conditions
- [ ] Tests would catch regressions
- [ ] Tests are not brittle

**Regressions:**
- [ ] Existing functionality still works
- [ ] No breaking changes without migration
- [ ] Backward compatibility maintained
- [ ] No unintended side effects

## Common Pitfalls

❌ **Don't:**
- Nitpick code style (unless affects readability)
- Block on personal preference
- Approve with unresolved blocking bugs
- Make vague comments ("this looks wrong")
- Review in a hurry
- Skip test review
- Ignore security concerns
- Assume tests are correct without reading them

✅ **Do:**
- Read the entire diff carefully
- Test complex logic mentally or in REPL
- Look for what could go wrong
- Check error paths as carefully as happy paths
- Consider edge cases and boundary conditions
- Verify tests actually test the right things
- Be specific about what's wrong and how to fix
- Distinguish blocking from non-blocking
- Acknowledge what's done well

---

**Reference:** See `.claude/agents/code-reviewer.md` for detailed agent instructions and built-in `/code-review` skill.
