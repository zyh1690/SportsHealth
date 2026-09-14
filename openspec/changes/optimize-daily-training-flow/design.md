## Context

Today and Training currently derive overlapping completion summaries independently. Completion storage is already date-scoped, but the active date is held as a non-reactive module variable, plan browsing reuses the current-day completion action, and route navigation carries only a Training mode. Exercise cards also use a fixed thumbnail layout that crops instructional images on compact phones.

## Goals / Non-Goals

**Goals:**
- Derive one deterministic daily-plan and extra-completion summary for every surface.
- Make only the current plan day completion-eligible inside split-plan browsing.
- Preserve the selected exercise across Today-to-Training navigation and reveal its guidance.
- Make active local-day changes reactive across the application lifecycle.
- Present complete teaching imagery and readable controls at compact phone widths.

**Non-Goals:**
- Add historical analytics, cloud synchronization, or import/export.
- Redesign Body or Kinetic Chain information architecture.
- Change exercise content or medical claims.

## Decisions

1. Add a pure `dailyCompletionSummary(planIds, completedIds)` helper in the training domain module. It will deduplicate IDs and return plan total, plan completed count, percent, and completed IDs outside the plan. Today and Training will consume the same helper. Keeping this derivation outside Vue makes the progress contract directly testable. Duplicating computed expressions in each page was rejected because it caused the current inconsistency.

2. Keep storage format version 3. The existing per-date completion array can represent both plan and extra completions; classification is derived against the current plan rather than persisted. A data migration would create unnecessary state and could become stale when the selected split or conditions change.

3. Make the store's active local date key reactive and refresh it on application foreground plus a lightweight minute interval while visible. Pages derive their displayed date and weekday from that key. This preserves current local-only storage while allowing an open page to roll into the next day.

4. Pass `mode=today&exercise=<id>` from Today. Training checks whether the target is in the current session; otherwise it opens the library. The target card receives initial expanded state and a stable DOM id, then Training scrolls to it after render. This uses normal route state and avoids a second global selection store.

5. Split-plan cards receive `trackable` only when their weekday equals the reactive current weekday. Other days remain expandable and display an explicit read-only note. Completion from Today, the current Training session, condition detail, Kinetic Chain, sport modules, or the library continues to write to the current local date; the shared summary classifies non-plan completions as extra.

6. Use CSS breakpoints in the existing exercise-card component. At widths up to 430 px the summary becomes a vertical card with an uncropped `aspectFit` image and larger recurring text. At wider widths it retains the established side-by-side treatment. Training tabs use a four-column compact grid so every destination remains visible.

## Risks / Trade-offs

- [Changing selected conditions or split reclassifies existing completion as plan or extra] → Treat classification as a live view of the current day's selected plan and label it clearly.
- [Scroll-to-target may run before the card renders] → Await Vue rendering, use a stable selector, and keep the correct mode visible even if scrolling is unavailable on a platform.
- [Minute refresh adds a small recurring lifecycle task] → Run it only while the application is visible and clear it on hide.
- [Aspect-fit images can add vertical space] → Bound the compact image height and preserve the existing desktop grid.

## Migration Plan

No persisted-data migration is required. Deploy the derived-summary and reactive-date changes against the current version-3 workspace. Rollback consists of reverting application code; stored completion data remains compatible.

## Open Questions

None.
