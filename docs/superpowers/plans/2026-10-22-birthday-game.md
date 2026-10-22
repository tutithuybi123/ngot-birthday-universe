# Ngọt Birthday Adventure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the approved eight-scene birthday adventure as a runnable Three.js web game, verified locally and tracked in Git, with a Netlify build ready to publish.

**Architecture:** One typed progression owner drives a DOM game shell and a Three.js view through `src/contracts.ts`. One renderer switches between a concealed spherical orbit and procedural illustrated surface scenes; character sprites retain the accepted reference appearance. Transient animation progress lives in the view; semantic completion enters the story owner once per token.

**Tech Stack:** Vite, vanilla TypeScript, Three.js, Vitest; static Netlify build.

**Spec:** `docs/STORYBOARD.md`, `docs/GAME-FLOW.md`. User approved this script in chat on 22/10/2026.

## Global Constraints

- iPhone Safari and iPhone Chrome landscape; portrait invites rotation and preserves progress. PC uses an ordinary window.
- No AI background. Code-built worlds and props, accepted character reference sprites with exact silhouette and color.
- `orbit → forest → trail → waterfall → cottage → dig → picnic → freeplay`.
- The rotating sphere contains no house, waterfall, mission path or cake, including the hidden side.
- Short original dialogue addresses Ngọt; full sentences and explicit tap progression.
- All main actions work by taps; drag is optional. No microphone, mandatory audio, score, punishment, backend or joystick.
- Cake appears only after the sealed tin is excavated and cleaned in the dig cutscene. Freeplay remains after birthday celebration.
- One owner of story progress; tokened animation completion, no queued transition taps, semantic checkpoints, safe pause/resume.
- No added narrative comments, TODOs or docstrings in code. Manager owns controls, review and integration; workers do not commit, push, edit controls or delegate.
- Private GitHub source is authorized; Netlify deployment requires actual account access. Do not claim iPhone validation from desktop viewport emulation.

## Shared interface

Manager owns `src/contracts.ts`; all exact types and the `World` interface live there. The world exports `createWorld(container, emit): Promise<World>` from `src/world/index.ts`. Foundation imports it and sends snapshots through `world.update(state)`. The world reports `{ type: 'animationDone', token }` only once for the animation it received. UI controls send the same actions as visible object interactions. `world.playToy(toy)` changes only transient decoration.

### Task 1: Playable story shell and behavioral safeguards

**Owner:** foundation worker.
**Files:** `package.json`, `package-lock.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, `netlify.toml`, `src/main.ts`, `src/app.ts`, `src/styles.css`, `src/content.ts`, `src/story/script.ts`, `src/story/progression.ts`, `src/story/checkpoint.ts`, `src/platform/viewport.ts`, `src/platform/audio.ts`, `tests/progression.test.ts`, `tests/checkpoint.test.ts`.
**Consumes:** shared contract and approved script. **Produces:** runnable DOM shell plus single progression owner and verified checkpoint adapter.

- [ ] Pin compatible current package versions after querying npm metadata; define real `lint` (TypeScript), `test` (Vitest run), `build` (Vite build), `dev` and `preview` scripts. No empty checks.
- [ ] First write failing Vitest behavior cases: leaf cannot be crossed until placed; stale/duplicate completion token cannot progress; dig skip stops at reveal; paused input cannot advance; malformed checkpoint cannot jump to a contradictory scene.
- [ ] Implement progression and checkpoint through public actions. For example, an unsolicited `{type:'animationDone', token:999}` returns the same snapshot, while the active token settles its beat exactly once.
- [ ] Implement eight scenes of original short dialogue, portrait/visibility pause, explicit resume, safe-area DOM controls, accessible menu/letter and editable birthday content. No invented sender signature.
- [ ] Connect `createWorld`, including loading/error fallback that preserves a readable birthday message; no debug-only progression shortcuts.
- [ ] Run `npm run test`, `npm run lint`, then `npm run build` once the art integration is available; report real failures with paths. Supply a Netlify configuration with build `npm run build`, publish `dist` and current compatible Node selection.

### Task 2: Procedural worlds, companion sprites and cinematic beats

**Owner:** world worker.
**Files:** `src/world/index.ts`, `src/world/resources.ts`, `src/world/characters.ts`, `src/world/props.ts`, `src/world/orbit.ts`, `src/world/landscape.ts`, `public/assets/sprites/chiikawa.png`, `public/assets/sprites/hachiware.png`, `public/assets/sprites/usagi.png`.
**Consumes:** shared contract and approved script/art research. **Produces:** the `World` interface, all visible scenes, sprite motion, object hit testing and cinematic completion events.

- [ ] Copy the three approved official PNGs unchanged; runtime crop excludes name labels with 247×273 / 247×277 / 247×357 character regions. Preserve aspect and palette; document that walking uses transforms of still art rather than finished drawn sprite sheets.
- [ ] Build a real spherical orbit with illustrated continents, differential cloud rotation, atmosphere, tilted axis and far-side occlusion. Only abstract terrain is present; raycasting the visible sphere emits `primary`.
- [ ] Build deep layered forest, trail, waterfall with animated water and supported leaf bridge, cottage and clue, sealed tin excavation, birthday picnic. Use rounded brown outlines, flat warm colors and code-made geometry/CanvasTexture drawings rather than photorealistic figurines or a flat webpage.
- [ ] Stage three distinct companion motions and camera framing with readable silhouette, ground shadows and foreground parallax. Keep characters in frame and dialogue away from faces on short landscape viewports.
- [ ] Drive entry, crossing, dig and celebration from animation tokens. Pause does not complete a beat; reduced motion settles visuals without deleting semantic steps. Clear/dispose resources and event listeners; clamp DPR and elapsed delta.
- [ ] Implement star, leaf and character/tin toy feedback in freeplay. Keep the waterfall leaf bridge intact; use another small leaf toy by the cloth.
- [ ] Run TypeScript/build after integration and report actual results; manager runs the real browser journey.

### Task 3: Manager integration, verification and delivery

**Owner:** Manager. **Files:** shared contract, this plan, product/current-state docs, `.codex/harness-ci.json`, repository CI, review/evidence artifacts. Workers keep feature ownership for fixes.

- [ ] Read complete integrated patch against approved script; resolve interface issues by assigning bounded fixes to the owning worker.
- [ ] Onboard canonical local pipeline with the installed `onboard.py discover`, `apply`, `doctor` once real scripts pass. Retain candidate/failed logs; do not activate fake or failed checks. Add PR CI with the same comment guard and actual lint/test/build.
- [ ] Launch the production preview and inspect real orbit, enter forest, advance dialogue, place leaf, cross, inspect cottage, run/skip dig, celebrate, read letter and play toys. Record screenshots and observable outcomes, including repeated input and interrupted action.
- [ ] Check desktop plus 844×390 and 390×844 layouts. Browser emulation is not iPhone proof. On context failure, verify fallback letter remains reachable. Actual iPhone check remains explicit if no physical device is available.
- [ ] Register independent full-patch review before dispatch, maximum three rounds; fix findings through owners and retain stable IDs. Run canonical pipeline on the actual outgoing revision.
- [ ] Commit and push to authorized private GitHub repository; verify remote SHA. Inspect actual Netlify access and deploy when available; otherwise retain a verified `dist` package and state exact missing access without claiming a live deployment.
- [ ] Save launch/drive/evidence/cleanup instructions, update approval/runtime status, ledger and handoff. Leave the runnable preview available to the user.

## Plan self-review

All eight scenes, art constraints, globe secrecy, conversation, leaf traversal, excavation, birthday and freeplay map to Tasks 1–2. State ownership and interrupt cases map to Task 1 tests and Task 3 runtime checks. Dependencies and hosting configuration remain outside the renderer. The root integrates while the two workers own distinct feature files. This plan is authorized for continuous execution; no process-choice question is required.
