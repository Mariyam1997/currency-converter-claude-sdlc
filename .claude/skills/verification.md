---
name: verification
description: Verify the reviewed implementation against acceptance criteria with reproducible evidence
---

# Verification Skill

## Objectives
- Establish whether every acceptance criterion is met
- Run suitable project-defined checks and report results honestly and reproducibly
- Provide concrete evidence, not claims

## Execution Guidance

1. **Confirm reviewed diff is under test**
   - Ensure code review passed
   - Verify no uncommitted changes (or document them)
   - Identify exact version being verified

2. **Collect validation guidance**
   - Check for test commands in package.json, Makefile, etc.
   - Review project documentation for test procedures
   - Identify available linters, formatters, build tools

3. **Map acceptance criteria to evidence**
   - For each AC, determine verification method:
     - Automated test (unit or integration)
     - Manual test (visual, UX, browser testing)
     - Inspection (code review, artifact check)
     - Tool-based (accessibility checker, performance profiler)
   - Create traceability matrix: AC → Test → Evidence

4. **Run automated tests**
   - Execute unit tests
   - Execute integration tests
   - Run linter/formatter
   - Run build process (if applicable)
   - Capture exact commands and full output

5. **Perform manual tests**
   - Follow test procedures from implementation plan
   - Test in target browsers/platforms
   - Test visual aspects and UX
   - Test accessibility with keyboard and screen reader
   - Document steps, expected results, actual results

6. **Run additional checks**
   - **Regression testing**: Verify existing features still work
   - **Browser compatibility**: Test on target browsers
   - **Performance testing**: Measure response times if applicable
   - **Accessibility audit**: Use tools like Lighthouse, axe
   - **Security check**: Verify input validation, no XSS

7. **Record evidence**
   - Document exact commands run
   - Capture complete test output
   - Take screenshots for visual tests
   - Save performance measurements
   - Note environment details (OS, browser, versions)

8. **Mark each acceptance criterion**
   - ✅ **Passed**: Evidence shows criterion met
   - ❌ **Failed**: Evidence shows criterion not met
   - ⏸️ **Not Tested**: Unable to verify (explain why)

9. **Handle failures**
   - Document failure details
   - Identify root cause if possible
   - Return to Implementation or Code Review as appropriate
   - Don't advance with unresolved failures

10. **Make verification decision**
    - **Passed**: All acceptance criteria met with evidence
    - **Failed**: One or more criteria not met
    - **Blocked**: Unable to verify due to missing tools/environment

## Expected Outputs

- **verification.md** containing:
  - Verification summary with decision
  - Acceptance criteria validation matrix
  - Test execution results (unit, integration, manual)
  - Exact commands run with output
  - Manual test procedures and results
  - Regression testing results
  - Browser/platform compatibility results
  - Performance/accessibility/security audit results
  - Known limitations
  - Issues found (if any)
  - Traceability matrix: Requirement → AC → Test → Evidence
  - Explicit verification decision

## Verification Methods

**Automated Testing:**
- Fast, repeatable, reliable
- Use for: logic, algorithms, data transformations, APIs
- Cannot test: visual aspects, subjective UX

**Manual Testing:**
- Slower, less repeatable, subjective
- Use for: UI, UX, visual design, complex user flows
- Required for: visual aspects, accessibility, real browser testing

**Inspection:**
- Fast, no execution needed
- Use for: code quality, architecture compliance, documentation
- Cannot verify: runtime behavior

**Tool-Based Testing:**
- Objective, comprehensive
- Use for: accessibility (Lighthouse, axe), performance (DevTools), security
- Catches issues humans miss

## Quality Checklist

- [ ] All acceptance criteria assessed individually
- [ ] Evidence provided for each criterion (not claims)
- [ ] Automated tests executed with output captured
- [ ] Manual tests performed with results documented
- [ ] Regression tests completed
- [ ] Test environment documented
- [ ] Known limitations identified
- [ ] Failure reasons explained
- [ ] Explicit decision made (passed/failed/blocked)
- [ ] Traceability from requirements to evidence maintained

## Common Pitfalls

❌ **Don't:**
- Assume tests passed because implementation says so
- Skip manual testing for UI changes
- Mark AC as "passed" without concrete evidence
- Ignore failed tests or console errors
- Skip regression testing
- Accept "it works on my machine"
- Fabricate test results
- Skip edge cases
- Ignore accessibility testing
- Rush verification

✅ **Do:**
- Run tests yourself - don't just trust summary
- Document exact commands and output
- Test edge cases and error scenarios
- Verify acceptance criteria individually
- Check for regressions
- Use multiple verification methods
- Document what you couldn't test and why
- Take screenshots for visual tests
- Test accessibility with actual screen reader
- Be specific about pass/fail - no vague "looks good"

## Evidence Standards

**Good Evidence:**
```
AC-1: Button clears all form fields

Automated Evidence:
$ npm test
✓ resetForm clears all fields (5ms)

Manual Evidence:
1. Entered "100" in amount field
2. Clicked reset button
3. Observed: amount field is empty ✅
4. Browser: Chrome 120 on Windows 11

Status: ✅ PASSED
```

**Bad Evidence:**
```
AC-1: Button works
Tests passed.
Status: ✅ PASSED
```

## Test Output Format

Always capture complete output:

```bash
$ npm test

PASS tests/reset.test.js
  Reset Functionality
    ✓ resetForm clears all fields (5ms)
    ✓ resetForm on empty form (3ms)
    ✓ resetForm moves focus (4ms)

Test Suites: 1 passed, 1 total
Tests: 3 passed, 3 total
Time: 1.234s
```

---

**Reference:** See `.claude/agents/qa-engineer.md` for detailed agent instructions.
