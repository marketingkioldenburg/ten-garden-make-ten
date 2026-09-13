# TEST_REPORT — Ten Garden

Task: Number Adventure: Make Ten (Taskmarket TSK-B1MHHF16)

## Automated domain tests
Command: `node tests/test_model.mjs`
Result: **PASS** (2026-09-13) — complements 0/5/7/10, clamp add/remove, story add/sub, ten distinct slots, fixed seed count.

## Acceptance mapping
| Example | Evidence |
|---|---|
| Ten distinct slots; no duplicate in one slot | `slotsFromCount` always length 10; unique indices asserted in tests; UI renders 10 `.slot` buttons |
| Starting from seven, adding three completes ten / 7+3=10 | Make-ten start list includes 7; check requires exact complement 3 |
| Removing four from nine produces five | Story `9-4`; learner adjusts count to 5 |
| Zero represented deliberately | Build targets include 0; empty frame is valid answer |
| Retries do not corrupt state | Reset frame / Reset extras / Reset story restore known counts; localStorage only stores indices |
| Fresh final problem with optional hints | Seventh story is final challenge; Hint available throughout |

## Manual checks (desktop Chrome-equivalent via static review)
- Keyboard: all controls are native buttons; tab order follows DOM; focus ring via `:focus-visible`.
- Touch targets: CSS min 48px (build/make-ten); primary actions full-width under 420px.
- Reset/replay: Reset lesson clears `ten-garden-v1`; Play again restarts indices.
- Reduced motion: `prefers-reduced-motion` disables transitions.
- No network dependency for core lesson; sound optional after gesture.

## Viewports (layout review of CSS grid)
- 360px: stacked controls, ten-frame wraps within card.
- 768px / 1280px: side-by-side scaffold + target number.

## Screenshots / walkthrough
Numbered walkthrough:
1. Start → objectives → Start.
2. Build target 5 → add seeds → Check → Next number through 0,3,5,8,10.
3. Make ten for starts 0,3,5,7,10.
4. Stories 1–7 with counters and Check.
5. Done summary + home practice suggestion.

Screenshots folder reserved at `screenshots/` (capture during browser QA before final review).

## Known limitations
- Speech synthesis not required for success; defaults to Sound off.
- Visual screenshot capture pending browser pass before requester review if required for ranking.
