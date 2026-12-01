# Summary

**Suggested PR title:** Add fixed-rate currency conversion with validated, submission-scoped results

**Ready-to-submit PR description:** The sections below are the proposed PR body. They summarize the implementation and verification evidence for review; they do not represent an inspected Git diff.

Adds a browser-native currency converter for USD, EUR, GBP, INR, and JPY using the approved fixed USD-base rates. Conversion is explicit on form submission, validates the entered amount, formats results to two locale-aware decimal places, and keeps each visible result associated with the amount and currency pair that produced it.

# Changes Made

- Added the converter interface, responsive styling, and client-side conversion logic in `index.html`, `styles.css`, and `script.js`.
- Added validation for positive finite amounts from 0.01 through 999,999,999.99 inclusive, with at most two fractional digits; invalid input does not convert.
- Implemented fixed-rate conversion, same-currency identity, submit-only conversion, selection swapping, and locale-aware two-decimal result formatting.
- Preserved submitted amount/pair context with a visible result when the form is edited, swapped, or submitted with invalid input; successful submissions replace both result and context.
- Added six Node tests in `tests/script.test.cjs`.
- Scope and decisions: [requirements](requirements.md), [architecture](architecture.md), [design review](design-review.md), [implementation plan](impl-plan.md), [implementation notes](implementation-notes.md), [code review](code-review.md), and [verification report](verification-report.md).

The verification report confirms the current implementation files correspond to the verified behavior. The workspace is not a Git repository, so no Git diff, changed-line verification, or branch state is available.

# Test Evidence

Evidence recorded in `verification-report.md` (checks were not rerun for PR preparation):

- **Passed:** `node --test tests/script.test.cjs` — 6 passed, 0 failed, 0 skipped.
- **Passed:** `node --check script.js` and `node --check tests/script.test.cjs`.
- **Passed:** Independent Node validation and conversion probes, including invalid/boundary inputs and representative currency pairs.
- **Passed:** Local static delivery check — application assets returned HTTP 200; missing path returned HTTP 404.
- **Passed:** Static security scan found no matches for the reported network, storage, dynamic HTML insertion, or evaluation APIs.
- **Passed:** Static markup, rate, formatting, and responsive-contract checks covered by source inspection and the test suite.
- **Blocked:** Real-browser desktop/mobile viewport checks, keyboard-only browser operation/focus behavior, and screen-reader announcement/perception checks; no browser executable was available.
- **Not run:** Browser-resolved-locale formatting checks. Explicit `en-US` and `de-DE` formatting tests passed in Node.
- **Not applicable:** Build, lint, and package checks; the project has no package manifest or configured scripts.
- **Blocked:** Git diff/status verification because the workspace is not a Git repository.

# Known Limitations

- Browser-dependent responsive rendering, keyboard/focus behavior, and assistive-technology announcement behavior remain unverified. In particular, live-region announcement timing should be checked in a real browser/screen-reader pairing.
- Actual browser-locale formatting was not exercised; only explicit-locale Node formatting tests passed.
- Fixed rates may become stale; the application does not fetch live rates.
- No Git diff was available to independently verify changed lines against the verified version.
- Code Review approved the implementation with low, non-blocking recommendations (CR-01 and CR-02) for real-browser coverage and live-result announcement verification.

# Reviewer Checklist

- [ ] Confirm the implementation scope and submitted-result behavior against [requirements](requirements.md), especially AC-4 and AC-12.
- [ ] Confirm the fixed-rate table and conversion behavior against the approved requirements.
- [ ] In a browser-equipped environment, check desktop/mobile layouts, keyboard operation and focus, and screen-reader error/result announcements.
- [ ] Consider the non-blocking Code Review recommendations CR-01 and CR-02; record any follow-up needed.
- [ ] Note that no Git diff is available in this workspace before treating this package as attached to a branch or commit.

# Release Readiness Assessment

**Ready for review with limitations.** Verification is complete with verdict **Verified with limitations**; the executable tests and independent probes passed, and Code Review found no blocking or high-severity defect. Browser-dependent accessibility and viewport checks remain blocked/unrun, so their behavior is not confirmed. No pull request was created: the workspace has no Git repository and PR creation/push was not authorized.
