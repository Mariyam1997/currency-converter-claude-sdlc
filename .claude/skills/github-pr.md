---
name: github-pr
description: Prepare accurate pull request package from verified work and create PR only when authorized
---

# GitHub Pull Request Skill

## Objectives
- Package verified changes with clear, truthful summary
- Include complete validation context for reviewers
- Create PR only when explicitly authorized and capable
- Report outcomes honestly (draft/blocked/failed/created)

## Execution Guidance

1. **Validate verification complete**
   - Read verification.md to confirm all AC passed
   - Ensure no blocking issues remain from code review
   - Verify test evidence is complete

2. **Discover repository state**
   - Identify current branch: `git branch --show-current`
   - Identify base branch: `git remote show origin | grep "HEAD"`
   - Check working tree: `git status`
   - Verify no uncommitted changes (or document them)
   - Identify remote: `git remote -v`

3. **Review complete diff**
   - Run `git diff main...HEAD` (or appropriate base)
   - Verify diff matches verified scope
   - Ensure no unrelated changes
   - Check for accidentally committed secrets/credentials
   - Confirm files match implementation summary

4. **Prepare PR package**
   - **Title**: < 70 chars, imperative mood
     - Good: "Add reset button to clear form fields"
     - Bad: "added button" or "Reset Button Feature Implementation"
   
   - **Description**: Include:
     - Summary (2-3 sentences: what, why, how)
     - Motivation (why needed)
     - Changes made (bulleted list with file references)
     - Implementation approach (brief, link to architecture.md)
     - Acceptance criteria met (checkboxes with evidence references)
     - Test evidence (commands + results)
     - Known limitations
     - Browser/platform testing
     - Accessibility verification
     - Security verification
     - Performance verification
     - SDLC artifacts (links to docs/sdlc/<run-id>/)
     - Reviewer checklist
     - Attribution: "🤖 Generated with [Claude Code](https://claude.com/claude-code)"

5. **Request authorization**
   - Use AskUserQuestion for each operation:
     - **Branch creation**: If new branch needed
     - **Push to remote**: To publish branch
     - **PR creation**: To create GitHub PR
   - Each authorization is independent
   - User can decline any operation

6. **Execute authorized actions only**
   - **If branch creation authorized**:
     - `git checkout -b feature/<name>`
     - `git add <files>`
     - `git commit -m "..." --signoff` (with Co-Authored-By line)
   
   - **If push authorized**:
     - `git push -u origin <branch>`
   
   - **If PR creation authorized** AND capability available:
     - `gh pr create --title "..." --body "..." --base main --head <branch>`

7. **Report outcome truthfully**
   - **DRAFT**: No authorizations granted or missing capability
     - Provide complete PR package for manual use
     - Include exact `gh pr create` command
   
   - **BLOCKED**: Prerequisites not met
     - Explain blocker: no remote, uncommitted changes, etc.
     - Provide steps to unblock
   
   - **FAILED**: Authorization granted but operation failed
     - Report exact error message
     - Explain how to fix and retry
   
   - **PARTIAL**: Some operations succeeded, some failed
     - Report exactly what succeeded and what failed
     - Don't claim full success
   
   - **CREATED**: All authorized operations succeeded
     - Provide PR URL
     - Include PR number and metadata

8. **Never claim success without proof**
   - Don't report "PR created" without actual GitHub URL
   - Don't report "pushed" without successful push output
   - Don't fabricate PR numbers or URLs
   - Don't assume authorization from draft approval

## Expected Outputs

- **pr-summary.md** (always created):
  - PR title and description
  - Repository information
  - PR status (draft/created/blocked/failed)
  - Authorization record
  - Git operations log
  
- **Created PR** (only if authorized and successful):
  - Actual GitHub pull request at URL

## Authorization Principles

**Key Rules:**
- Each git operation requires separate authorization
- Draft preparation does NOT grant mutation permissions
- Framework approval does NOT grant git permissions
- Verification passing does NOT grant PR creation
- Authorization must be current and explicit

**Branch Creation:**
- Required if: no feature branch exists
- Not required if: already on appropriate branch
- Ask: "Create feature branch '[name]'?"

**Push to Remote:**
- Required if: branch not published to remote
- Not required if: branch already pushed and up-to-date
- Ask: "Push branch '[name]' to remote '[remote]'?"

**PR Creation:**
- Required if: want actual GitHub PR
- Not required if: draft package sufficient
- Ask: "Create pull request '[title]' for '[branch]' → '[base]'?"

## Commit Message Format

```
Add reset button to clear form fields

Implements AC-1, AC-2, AC-3 from requirements.
All tests passing. See docs/sdlc/reset-button-2026-12-01/

Co-Authored-By: Claude Code <noreply@anthropic.com>
```

## PR Description Template

```markdown
## Summary
[2-3 sentences: what this does, why it's needed, how it works]

## Motivation
[Why this change is needed - reference issue/requirement]

## Changes Made
- Added reset button to `index.html`
- Implemented reset logic in `script.js:resetForm()`
- Added button styling in `styles.css`
- Created test suite in `tests/reset.test.js`

## Acceptance Criteria Met
- ✅ AC-1: Button clears all form fields - Verified by unit test + manual
- ✅ AC-2: Button visually distinct - Verified by manual inspection
- ✅ AC-3: Focus moves to first field - Verified by integration test

## Test Evidence
**Unit Tests:** ✓ 3 passed
**Integration Tests:** ✓ 1 passed
**Manual Tests:** ✓ All passed
**Regression Tests:** ✓ No issues
See: `docs/sdlc/[run-id]/verification.md`

## Browser Testing
- ✅ Chrome 120 (Windows)
- ✅ Firefox 121 (Windows)

## Accessibility
- ✅ Keyboard navigation
- ✅ Screen reader compatible

## Artifacts
- Requirements: `docs/sdlc/[run-id]/requirements.md`
- Verification: `docs/sdlc/[run-id]/verification.md`

## Reviewer Checklist
- [ ] Review implementation
- [ ] Run tests locally
- [ ] Test manually
- [ ] Verify no regressions

---
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## Quality Checklist

- [ ] Verification passed before PR preparation
- [ ] Complete diff reviewed
- [ ] No unrelated changes in diff
- [ ] No secrets/credentials in diff
- [ ] PR title < 70 chars, imperative mood
- [ ] PR description includes all required sections
- [ ] Test evidence linked
- [ ] SDLC artifacts linked
- [ ] Authorization requested for each operation
- [ ] Only authorized actions executed
- [ ] Outcome reported truthfully
- [ ] PR URL provided only if actually created

## Common Pitfalls

❌ **Don't:**
- Create PR if verification failed
- Include unrelated changes
- Write vague PR descriptions
- Assume authorization - always ask
- Claim PR created without actual GitHub PR
- Skip commit attribution
- Push directly to main/master
- Commit secrets or credentials
- Overpromise in PR description
- Report draft as created

✅ **Do:**
- Read verification report to ensure all AC passed
- Review complete diff before PR
- Write clear, concise PR title
- Include test evidence in description
- Request authorization explicitly
- Report outcomes truthfully
- Provide draft package even if not authorized
- Use attribution lines
- Check for accidentally committed secrets
- Link to SDLC artifacts

---

**Reference:** See `.claude/agents/release-manager.md` for detailed agent instructions.
