## ADDED Requirements

### Requirement: Shared current-day plan progress
The application SHALL derive current-day plan completion and extra completion from one shared rule: completed exercise IDs that belong to the current daily plan count toward plan progress, while completed IDs outside that plan count as extra completion.

#### Scenario: Plan and extra exercises are both completed
- **WHEN** the current daily plan contains six unique exercises, two of them are complete, and one completed exercise is outside the plan
- **THEN** Today and Training SHALL both present plan progress as 2 of 6 and extra completion as 1 without increasing the plan percentage

#### Scenario: A completed exercise appears more than once in source lists
- **WHEN** duplicate exercise IDs are provided by plan or completion sources
- **THEN** the application SHALL count each exercise no more than once

#### Scenario: Current day is a recovery day
- **WHEN** the current daily plan contains no exercises
- **THEN** the application SHALL present a recovery-day state and SHALL NOT present a misleading completion percentage

### Requirement: Date-safe plan browsing
The split-plan view SHALL allow completion changes only for the plan day matching the current local weekday.

#### Scenario: Browse another weekday
- **WHEN** a user opens a non-current weekday in the split-plan view
- **THEN** its exercise guidance SHALL remain browsable but completion controls SHALL be unavailable and the view SHALL state that the day is preview-only

#### Scenario: Browse the current weekday
- **WHEN** a user opens the current weekday in the split-plan view
- **THEN** eligible exercise completion controls SHALL update the current local date

### Requirement: Reactive local-day lifecycle
The application SHALL refresh the active local date, weekday plan, and completion state when it returns to the foreground and while it remains open across a local-day boundary.

#### Scenario: Application crosses midnight while open
- **WHEN** the local calendar date changes while the application is visible
- **THEN** the displayed date, current plan, and completion state SHALL update to the new local date without writing the previous day's completion into the new day

#### Scenario: Application returns on a later day
- **WHEN** the application returns to the foreground after the local date changed
- **THEN** it SHALL restore completion for the new date and show the corresponding weekday plan

### Requirement: Exercise deep linking
Today SHALL preserve the identity of the next exercise when navigating to Training.

#### Scenario: Target belongs to today's session
- **WHEN** a user activates View exercise for Today's next exercise
- **THEN** Training SHALL open the Today section, scroll to that exercise, and expand its full guidance

#### Scenario: Target is valid but outside today's session
- **WHEN** Training receives a valid exercise target that is not in today's session
- **THEN** Training SHALL open the exercise library and reveal that exercise

#### Scenario: Target is invalid
- **WHEN** Training receives an unknown exercise target
- **THEN** Training SHALL remain usable in the requested or default section without an empty or broken state
