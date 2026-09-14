## Acceptance evidence

| Criterion | Evidence | Result | Limitation |
| --- | --- | --- | --- |
| Complete compact exercise image and four visible Training sections | 360 px browser inspection showed a 298 × 190 px uncropped exercise image, all four tabs within the 360 px viewport, and no horizontal page overflow | Passed | Current browser automation was unavailable during final text-only adjustment; prior visual check remains the evidence |
| Today deep link opens and expands the matching exercise | Browser navigation from Today to `mode=today&exercise=ex-cat-cow` showed the matching card expanded and scrolled to the viewport top | Passed | No new browser run after the final text-only adjustment |
| Other weekdays are preview-only | Browser selection of Friday on a Thursday showed the preview notice and zero completion controls | Passed | Verified on the earlier browser run |
| Today plan progress is separate from extra completion | Browser completion of an out-of-plan exercise showed Today `0/6 · 额外完成 1` and Training `0/6 · 额外 1`; reverting it restored zero extra. Pure helper tests cover deduplication and recovery day | Passed | The final copy now uses the same full label on both pages; verified by source and build, not a new screenshot |
| Day rollover preserves the old day's completion | `workspace-date-sync.test.mjs` switches the active date and checks that the old completion stays on the previous key while the new day is empty | Passed | A real midnight browser session was not run |
| Existing behavior and package remain valid | `npm test` passed 28/28; `npm run build:h5` passed; `openspec validate optimize-daily-training-flow --type change --strict` passed; `git diff --check` passed | Passed | H5/browser proof does not establish native app or device behavior |

## Review

Repository standards: no additional `AGENTS.md` was found in the checkout; changes preserve the current Vue/uni-app structure, version-3 workspace storage, existing dependencies, and local-only state. Contract review: the implementation covers all confirmed first-round requirements; Body map, Kinetic Chain architecture, history, and import/export remain out of scope. The current browser automation bridge could not reconnect on 2026-09-12, so the earlier 360 px browser inspection and final build/source checks are kept distinct.
