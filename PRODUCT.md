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

- Visual concepts and the original eight-scene story were reviewed before implementation; the user approved the story and authorized implementation on 22/10/2026. The nine-scene river/meadow correction followed on 23/10/2026.
- User rejected the first mock character likeness on 22/10/2026. Characters should match official Chiikawa appearances as closely as possible; environment and prop linework must belong to the same visual world. Generic cute substitutes do not satisfy the brief.
- Current trio still art is accepted: user said the characters are okay on 22/10/2026. Keep proportions, face and palette; new animation poses still need consistency checks.
- Current requested experience is a story game: an unrevealing rotating spherical Chiikawa planet, zoom into a forest, join the trio as the unseen fourth companion, follow clues, cross a shallow stream flowing from the right-hand waterfall towards the left foreground using a leaf, enter an open meadow with no house visible, deliberately continue to a cottage, uncover a sealed cake tin in a digging cutscene, celebrate and remain in free play.
- The planet must not display later locations or the cake even after a full rotation. Surface locations are separate scenes revealed through camera transitions.
- Short original dialogue addresses Ngọt directly. One full-screen scene is active at a time; taps advance dialogue and story. No scrollable scene cards or mandatory joystick.
- Use code-created 3D objects and sprite assets; no AI generated backdrop.
- Touch input and mouse input must support the same core interactions.
- GitHub repository defaults to private for this personal gift. Netlify site visibility is a separate decision.
- The nine-scene application is implemented: `orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay`. It includes the spherical orbit, procedural surface scenes, DOM dialogue/actions, tokened story progression, checkpoints, pause reasons, portrait gate, letter access and freeplay toys. Cottage, digging, picnic preparation and freeplay share one physical open clearing. Cottage primary starts digging in place; dig reveal starts tokened preparePicnic, which spreads the cloth and places the cake before birthday dialogue. Entering freeplay requires no travel. The top-left scene title has been removed to preserve surprise. Existing five-frame HTML mocks depict the previous direction.
- Leaf placement is a tokened animation: the leaf remains selected and crossing stays locked until placement completes. An interrupted placement restores the selected state.
- Latest user feedback identifies extensive animation and causal-logic problems. Choreography, back-facing views and factual dialogue timing are being revised; approved story and still art do not establish acceptance of the rendered motion.

## Evidence on Hand

The brief, stack, original story and still character appearance were confirmed in chat; the river/meadow correction was accepted on 23/10/2026. Earlier focused test counts and the eight-scene browser drive are historical evidence. Current route, preparation, checkpoint, reaction and audio tests are described in docs/VERIFICATION.md; they do not establish motion approval or real iPhone behavior.

No personal birthday message, date for the displayed celebration or photos have been supplied. The user supplied Myinstants audio links; five selected local MP3s and their provenance are recorded in docs/AUDIO-SOURCES.md. `src/content.ts` contains an editable generic Vietnamese greeting without an invented signature. Sound defaults ON and motion defaults full, including restored saves. Gesture-resumed Web Audio uses three Usagi clips and two Hachiware clips selected by speaker/text; Chiikawa and clip failures use explicitly synthetic fallback. These community uploads do not establish official origin or licensing permission. The user is selecting a background track. The configured track starts at the first cake appearance; a null musicUrl produces no background music. Official front-view character references are still art animated through transforms; newly code-generated back views are under review, not approved drawn walk sheets. Deadline is not the recipient's confirmed birthday date. Do not copy personal content from other projects.

## Open Decisions

Motion and environment art acceptance; verification of the new back views/choreography; real iPhone Safari/Chrome and the oldest target iPhone/iOS; final Vietnamese wish and optional sender signature/music; Netlify account access, deployment and site visibility. The original story approval and requested river/meadow direction are recorded. Checkpoint envelope v2 deliberately rejects old v1 saves and resets to orbit. Deployment and real-device checks remain unverified. The earlier A/B/C/D and five-frame plot are superseded by the forest-to-waterfall-to-cottage adventure.
