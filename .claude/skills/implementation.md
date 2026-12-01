---
name: implementation
description: Implement approved plan with focused, maintainable code following project conventions
---

# Implementation Skill

## Objectives
- Deliver approved change with clean, correct code
- Write tests that validate acceptance criteria
- Follow existing project conventions
- Provide evidence of validation

## Execution Guidance

1. **Understand the plan**
   - Read implementation-plan.md thoroughly
   - Review requirements, architecture for context
   - Note acceptance criteria to satisfy
   - Understand risks and special considerations

2. **Inspect existing code first**
   - Use Read/Grep/Glob to understand patterns
   - Identify naming conventions, code style, structure
   - Find similar features to maintain consistency
   - Understand existing error handling approaches

3. **Implement tasks in order**
   - Follow task sequence from plan
   - Complete one task before starting next
   - Write production code first, then tests
   - Validate each task immediately after completion

4. **Write clean, maintainable code**
   - Follow existing naming conventions
   - Keep functions small and focused
   - Handle errors gracefully
   - Validate inputs at system boundaries
   - Avoid premature optimization
   - Write self-documenting code (minimal comments)
   - No code duplication

5. **Write tests**
   - **Unit tests**: For logic, functions, algorithms
   - **Integration tests**: For user flows and component interactions
   - Follow existing test patterns and framework
   - Cover happy path, edge cases, error conditions
   - Test what matters - avoid testing trivial code
   - Make tests readable and maintainable

6. **Validate continuously**
   - Run linter/formatter after changes
   - Run test suite frequently
   - Test manually in browser/environment
   - Check for console errors
   - Verify no regressions in existing functionality

7. **Document implementation**
   - Create implementation-summary.md
   - List all files modified/created
   - Describe what changed and why
   - Document any deviations from plan with rationale
   - Record test results and validation evidence
   - Note any limitations or known issues

## Expected Outputs

- **Source code changes**: Modified/new files in repository
- **Test code**: Unit and integration tests
- **implementation-summary.md** containing:
  - Overview of changes
  - Files modified/created with descriptions
  - Task completion status
  - Deviations from plan (if any)
  - Test results and evidence
  - Validation commands run
  - Known limitations
  - Traceability to requirements

## Code Quality Principles

**Naming:**
- Variables/functions: camelCase (`resetButton`, `clearFields`)
- Constants: UPPER_SNAKE_CASE (`API_ENDPOINT`)
- Classes: PascalCase (`CurrencyConverter`)
- Files: kebab-case (`reset-button.js`)

**Error Handling:**
- Try-catch for operations that can fail
- Specific error types, not generic catch
- User-friendly error messages
- Log unexpected errors for debugging

**Input Validation:**
- Validate at system boundaries (user input, API responses)
- Use type checking where applicable
- Provide clear validation error messages
- Don't trust data from external sources

**Comments:**
- Only when "why" is non-obvious
- Not for stating the obvious
- Explain workarounds, constraints, surprising behavior
- Keep comments up-to-date with code

## Testing Principles

**Unit Tests:**
- Test one thing at a time
- Use descriptive test names
- Follow Arrange-Act-Assert pattern
- Use mocks for external dependencies
- Keep tests fast

**Integration Tests:**
- Test realistic user scenarios
- Use real dependencies where practical
- Test component interactions
- Verify end-to-end flows

**Manual Tests:**
- Test visual aspects that automation can't
- Test UX and usability
- Test accessibility with real assistive tech
- Test on target browsers/devices

## Quality Checklist

- [ ] All planned tasks completed
- [ ] Code follows existing conventions
- [ ] Functions are small and focused
- [ ] Errors handled gracefully
- [ ] Inputs validated at boundaries
- [ ] Tests written for acceptance criteria
- [ ] Unit tests cover logic and edge cases
- [ ] Integration tests cover user flows
- [ ] Manual tests performed for UI/UX
- [ ] Linter passes (no errors)
- [ ] All tests pass
- [ ] No regressions in existing functionality
- [ ] Implementation summary documented

## Common Pitfalls

❌ **Don't:**
- Write code before reading the plan
- Invent new patterns when existing ones work
- Skip tests or write meaningless tests
- Ignore linting errors
- Add unrelated features or refactoring
- Write premature optimizations
- Copy-paste without understanding
- Commit code that doesn't pass tests
- Skip manual testing for UI changes
- Modify code outside approved scope

✅ **Do:**
- Read existing code first
- Follow existing patterns
- Write tests that validate acceptance criteria
- Run checks immediately
- Handle errors with user-friendly messages
- Validate inputs at boundaries
- Keep functions small
- Write self-documenting code
- Test manually for UI changes
- Check for regressions

---

**Reference:** See `.claude/agents/developer.md` for detailed agent instructions.
