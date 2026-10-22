---
name: Ngọt Birthday Adventure
description: Warm illustrated woodland game with a quiet cosmic opening
colors:
  primary: "#547657"
  primary-hover: "#416246"
  ink: "#573c2d"
  paper: "#fff9ed"
  background: "#fff7e9"
  secondary: "#f0e5cd"
  speaker: "#7a4935"
  focus: "#9c5b3b"
typography:
  dialogue:
    fontFamily: "Nunito, sans-serif"
    fontSize: "clamp(16px, 2.1vw, 22px)"
    fontWeight: 700
    lineHeight: 1.35
  letter:
    fontFamily: "Nunito, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.85
  title:
    fontFamily: "Nunito, sans-serif"
    fontSize: "clamp(25px, 4vw, 35px)"
    fontWeight: 800
    lineHeight: 1.25
  scene-label:
    fontFamily: "Nunito, sans-serif"
    fontSize: "15px"
    fontWeight: 800
  speaker-label:
    fontFamily: "Nunito, sans-serif"
    fontSize: "12px"
    fontWeight: 800
    lineHeight: 1.1
  dialogue-short:
    fontFamily: "Nunito, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.25
  action-short:
    fontFamily: "Nunito, sans-serif"
    fontSize: "14px"
    fontWeight: 800
  speaker-short:
    fontFamily: "Nunito, sans-serif"
    fontSize: "11px"
    fontWeight: 800
  menu-title:
    fontFamily: "Nunito, sans-serif"
    fontSize: "24px"
    fontWeight: 700
  menu-title-short:
    fontFamily: "Nunito, sans-serif"
    fontSize: "21px"
    fontWeight: 700
  letter-title-short:
    fontFamily: "Nunito, sans-serif"
    fontSize: "27px"
    fontWeight: 800
  gate-title:
    fontFamily: "Nunito, sans-serif"
    fontSize: "clamp(23px, 4vw, 32px)"
    fontWeight: 700
rounded:
  control: "24px"
  dialog: "28px"
  speech: "24px 29px 25px 17px"
  speech-short: "19px 22px 18px 14px"
  scene-paper: "50% 46% 45% 37% / 48% 48% 42% 42%"
  circle: "50%"
spacing:
  xs: "4px"
  sm: "6px"
  compact: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  dialog: "28px"
  gate: "32px"
  control-x: "20px"
  control-y: "9px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#fffbea"
    rounded: "{rounded.control}"
    padding: "9px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  menu-button:
    rounded: "{rounded.control}"
    padding: "12px"
    width: "46px"
    height: "46px"
  menu-button-short:
    padding: "10px"
    width: "42px"
    height: "42px"
  dialogue-surface:
    rounded: "{rounded.speech}"
    padding: "10px 24px"
    width: "100%"
  dialogue-surface-short:
    rounded: "{rounded.speech-short}"
    padding: "7px 20px"
  letter-dialog:
    rounded: "{rounded.dialog}"
    padding: "24px 34px 34px"
    width: "min(650px, calc(100% - 36px))"
---

# Ngọt's forest birthday adventure

## Overview

The user approved the current trio still appearance and eight-scene story on 22/10/2026. The visual commitment remains a warm illustrated woodland game, entered through a quiet cosmic sphere. This file records the current shell implementation, not completed art or motion acceptance. Latest user feedback identifies extensive animation and causal story problems; choreography and story clarity are being revised.

Code creates terrain, props and camera transitions. Approved character PNGs preserve face, color and aspect; runtime crops exclude the source name labels. Walking currently transforms still art, not newly drawn animation sheets. No generated image is used as a backdrop.

## Colors

The frontmatter reflects the shell's actual CSS: warm ink on cream paper, a forest-green action, brown speaker labels and warm focus outlines. Landscape colors come from procedural world source and can vary by scene; do not recolor approved character textures to match lighting. The cosmos and woodland have distinct ambient fields, with the birthday clearing becoming warmer.

## Typography

Self-host Nunito Vietnamese and Latin at weights 400, 700 and 800. Dialogue uses bold, full sentences; the letter uses a lighter weight and wider line spacing. Small speaker labels sit above the sentence. On short landscape screens the dialogue is 16px with 1.25 line height; letter text is 16px with 1.65 line height. Text appears as a whole line, never typewriter.

## Layout

The game fills the viewport. Scene title and menu sit at the top edges; a speech surface and action row occupy the bottom 23%, increasing to 25% below 500px height in landscape. Reserve this region when framing faces and interactive props. Safe-area insets and visualViewport height account for browser/system UI; verify on real iPhone before accepting.

Desktop keeps an ordinary browser window. Coarse-pointer portrait shows a rotation invitation with direct letter access, pauses the journey and preserves its meaning. The letter is independently scrollable. Surface composition belongs to the game stage; no scene card grid or scrollable marketing page.

## Elevation & Depth

The world uses perspective layering, ground shadows and overlapping foliage. The DOM dialogue uses a soft downward shadow (`0 5px 20px #40312016`); primary controls use `0 5px 14px #382e291f`; dialogs use `0 15px 70px #2e281d47`. These are current implementation values, not evidence that contrast, focus and face clearance have been checked at all sizes.

## Shapes

Rounded brown contours, broad calm color shapes and gentle surface shading follow the accepted reference direction. Speech corners are deliberately unequal (24/29/25/17px); title paper is softly irregular. Menu/letter dialogs use the dialog radius and controls use the control radius in frontmatter. Author functional SVG controls with consistent strokes rather than emoji icons.

## Components

The primary action names the scene-specific next step and is disabled while cinematic or paused. The compact menu exposes continue, letter, quick dialogue, audio, reduced motion and replay choices. Settings use native checkboxes. Letter, loading, error/retry, portrait and explicit resume are real shell states, each with readable Vietnamese copy and letter access where needed.

Focus uses a 3px warm outline with 4px offset. Hover changes surface color, active moves controls down 1px, disabled controls dim and stop responding. Freeplay controls name the three friends, paper stars, little leaf and tin.

Transitions must express causality and deliberate character action. Current choreography is under revision after user feedback; do not call the presence of transform animation a finished performance. Reduced motion must preserve every story action and dialogue line while avoiding fast camera movement.

## Do's and Don'ts

- Do keep the approved character silhouette, face, palette and aspect.
- Do reserve the dialogue region and show what each tap will do.
- Do preserve the unrevealing sphere: no cottage, waterfall, path or cake on either side.
- Do keep the birthday reveal behind excavation, cleaning and opening the tin.
- Don't substitute generic plush mascots or AI backgrounds.
- Don't describe transformed stills as finished walk sheets.
- Don't infer art acceptance or iPhone correctness from a build or static screenshot.
