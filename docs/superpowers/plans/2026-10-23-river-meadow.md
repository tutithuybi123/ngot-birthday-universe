# River, meadow and causal actions revision

User correction accepted 23 October 2026. Starting revision: 7d6d815. Manager owns integration and actual browser acceptance. Keep Vite, vanilla TypeScript, Three.js and code-built art.

## Destination

1. Waterfall stands at the right, feeding a visible stream curving towards the left foreground. The bridge leaf crosses the stream at a shallow supported section, upstream/downstream flow and actor route agree with the supplied sketch. The leaf rests on land away from Usagi until placed and stays at the stream after crossing.
2. Crossing leads out of forest into an open meadow. Broad sky, large illustrated clouds, low rolling hills, scattered distant trees and a winding path borrow the second reference's composition while keeping the game's simple illustrated language. No house is visible yet. Another deliberate action continues to a larger cottage.
3. Cottage, excavation, picnic preparation and freeplay share one physical clearing and consistent prop/actor positions. Starting excavation changes action in place. Preparing picnic visibly unpacks/spreads a cloth and places the cake nearby. No repeated departure, leaf wipe or whole-scene teleport. The cottage has a believable scale relative to the cast.
4. Remove the top-left scene/birthday label to preserve surprise. Dialogue and controls stay readable on iPhone landscape and desktop.
5. Speaking characters get distinct short sound reactions, gesture-unlocked, cancellable on pause/mute and without overlapping delayed cues. Prefer actual sourced clips if feasible; do not claim synthetic tones are authentic voices. Source provenance and remaining audio limitations must be explicit.
6. Freeplay objects have understandable cause and effect: stars form a keepsake, leaf rises carrying a wish, tin reveals a thank-you keepsake. Visible feedback plus concise reaction text agree; interaction can be repeated/reset and does not change story progression.

## Shared interface

- `meadow` is inserted after waterfall; cross completion must lead there before cottage.
- `preparePicnic` is an in-place tokened action. Cottage primary starts `dig` immediately in the same clearing, dig reveal primary prepares picnic there, candle completion enters freeplay without travel.
- WorldFactory fourth optional callback reports WorldReaction `{toy,text,speaker?}` for DOM and raycast interactions. World owns actual object feedback; shell owns display/audio. Existing WorldCue remains scoped to animation tokens.
- Progression owns scene and semantic flags; avoid positional scene-index arithmetic in checkpoint validation. Handle old v1 checkpoints explicitly.

## Ownership and proof

- World worker: src/world/**, tests/choreography.test.ts, tests/world-recovery.test.ts and new world-specific tests. Own geometry, camera/staging, local transitions, toy feedback.
- Shell worker: src/app.ts, src/story/**, src/platform/audio.ts, src/styles.css, story/checkpoint/audio tests. Own routing, copy, hidden header, audio scheduling, checkpoint compatibility and reaction UI.
- Manager: contracts, docs, source audio investigation/assets if needed, ledger/review controls, integration and browser verification, Git/ZIP delivery.

Exercise the actual new route at landscape phone size and desktop. Capture right-to-left stream/leaf route, meadow with no house, larger cottage, in-place dig/preparation, meaningful toy results. Test stale/duplicate tokens, checkpoints around new actions and pause/mute. Use focused checks during implementation, canonical lint/test/build before publication, registered independent review and a further delta round only for a concrete remaining finding. Retain prior review history and explicitly revise its exhausted budgets for this user-requested scope.
