## 1. Shared daily state

- [x] 1.1 Add and test a deduplicated daily-plan versus extra-completion summary helper.
- [x] 1.2 Make the active local date reactive and refresh it safely across foreground and midnight lifecycle changes.

## 2. Core training flow

- [x] 2.1 Use the shared progress summary in Today and Training, including recovery-day and extra-completion presentation.
- [x] 2.2 Pass an exercise target from Today and make Training select, reveal, expand, and scroll to that exercise with a safe invalid-target fallback.
- [x] 2.3 Make non-current split-plan days preview-only while keeping the current weekday completion-enabled.

## 3. Compact presentation

- [x] 3.1 Update exercise cards to show complete teaching imagery and readable guidance on compact phones while preserving the desktop layout.
- [x] 3.2 Keep all four Training section controls visible and readable at 360–430 px widths.

## 4. Verification

- [x] 4.1 Run targeted and full automated tests, H5 build, and strict OpenSpec validation.
- [x] 4.2 Verify the confirmed core flow in the browser at compact width and review the implementation against repository standards and the approved contract.
