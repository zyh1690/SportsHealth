## Why

The current mobile training flow can crop instructional images, lose the selected exercise when navigating from Today, and mix completion records from today's session with plan browsing and extra exercises. This makes the daily progress indicator hard to trust and slows down the primary action of opening and completing the next exercise.

## What Changes

- Make exercise cards show complete instructional imagery on compact screens while retaining a bounded side-by-side desktop layout.
- Deep-link from Today's next action to the matching expanded exercise in Training.
- Make non-current days in the split-plan view read-only for completion tracking.
- Define one daily-plan progress calculation shared by Today and Training, with completed non-plan exercises counted separately as extra completion.
- Refresh the active local date, training day, and completion state when the application returns to the foreground or crosses into a new local day.
- Keep all four Training sections readable and reachable at compact phone widths.

## Capabilities

### New Capabilities
- `daily-training-progress`: Defines current-day completion eligibility, shared daily-plan progress, extra-completion accounting, deep-link behavior, and local-day refresh.

### Modified Capabilities
- `responsive-workbench-shell`: Strengthens compact-phone requirements for complete exercise imagery, readable training controls, and visible Training section navigation.
- `rehab-exercise-guidance`: Requires exercise deep links to reveal the requested guidance and instructional imagery to remain usable on compact screens.

## Impact

The change affects Today navigation, Training modes and completion controls, exercise-card presentation, the local workspace date lifecycle, and derived completion summaries. It introduces no server storage, external API, or new dependency.
