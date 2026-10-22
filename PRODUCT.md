# Vũ trụ sinh nhật của Ngọt

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

User approved Vite + vanilla TypeScript on 22/10/2026. Three.js creates the objects and their animation. No framework is required for the surrounding interface.

## Users

A personal birthday gift for the creator's girlfriend, nickname Ngọt. She likes cute things and Chiikawa. The creator reviews multiple visual concepts before choosing one.

## Product Purpose

A small birthday universe that Ngọt can touch and play with, leading to a personal birthday wish. Objects, animation and sprites form the experience; an AI generated background is outside the brief.

## Operating Context

- iPhone Safari and iPhone Chrome are required delivery targets.
- On phones the intended play orientation is landscape. Portrait presents a friendly invitation to rotate the device. The website must not depend on programmatic orientation locking.
- PC uses the normal browser window and mouse; no rotate gate on PC.
- Static hosting on Netlify, source managed in Git and uploaded to GitHub.
- Target delivery: within two days, no later than 24/10/2026, Asia/Saigon.

## Capabilities and Constraints

- Visual concepts and the revised eight-scene story were reviewed before implementation; the user approved the story and authorized implementation on 22/10/2026.
- User rejected the first mock character likeness on 22/10/2026. Characters should match official Chiikawa appearances as closely as possible; environment and prop linework must belong to the same visual world. Generic cute substitutes do not satisfy the brief.
- Current trio still art is accepted: user said the characters are okay on 22/10/2026. Keep proportions, face and palette; new animation poses still need consistency checks.
- Current requested experience is a story game: an unrevealing rotating spherical Chiikawa planet, zoom into a forest, join the trio as the unseen fourth companion, follow clues, cross shallow water under a waterfall using a leaf, reach a cottage, uncover a sealed cake tin in a digging cutscene, celebrate and remain in free play.
- The planet must not display later locations or the cake even after a full rotation. Surface locations are separate scenes revealed through camera transitions.
- Short original dialogue addresses Ngọt directly. One full-screen scene is active at a time; taps advance dialogue and story. No scrollable scene cards or mandatory joystick.
- Use code-created 3D objects and sprite assets; no AI generated backdrop.
- Touch input and mouse input must support the same core interactions.
- GitHub repository defaults to private for this personal gift. Netlify site visibility is a separate decision.
- The eight-scene application is implemented: `orbit → forest → trail → waterfall → cottage → dig → picnic → freeplay`. It includes the spherical orbit, procedural surface scenes, DOM dialogue/actions, tokened story progression, checkpoints, pause reasons, portrait gate, letter access and freeplay toys. Existing five-frame HTML mocks depict the previous direction.
- Leaf placement is a tokened animation: the leaf remains selected and crossing stays locked until placement completes. An interrupted placement restores the selected state.
- Latest user feedback identifies extensive animation and causal-logic problems. Choreography, back-facing views and factual dialogue timing are being revised; approved story and still art do not establish acceptance of the rendered motion.

## Evidence on Hand

The brief, stack, eight-scene story and current still character appearance are confirmed in chat. The shell worker ran 14 progression/checkpoint tests, TypeScript and a production build successfully after the leaf-placement fix. These results establish focused state/build coverage, not natural choreography, back-view art acceptance or iPhone behavior. World choreography changes and their new tests require their own current evidence.

No personal birthday message, date for the displayed celebration, photos or audio have been supplied. `src/content.ts` contains an editable generic Vietnamese greeting without an invented signature. Sound defaults OFF; an optional gesture-triggered Web Audio tone is synthesized locally, with no supplied music file. Official front-view character references are still art animated through transforms; newly code-generated back views are under review, not approved drawn walk sheets. Deadline is not the recipient's confirmed birthday date. Do not copy personal content from other projects.

## Open Decisions

Motion and environment art acceptance; verification of the new back views/choreography; real iPhone Safari/Chrome and the oldest target iPhone/iOS; final Vietnamese wish and optional sender signature/music; Netlify account access, deployment and site visibility. Story approval is complete. Deployment and real-device checks remain unverified. The earlier A/B/C/D and five-frame plot are superseded by the forest-to-waterfall-to-cottage adventure.
