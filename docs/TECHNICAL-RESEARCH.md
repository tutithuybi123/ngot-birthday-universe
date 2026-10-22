# Technical research: Three.js birthday sandbox

Checked 2026-10-22. This is a source-backed implementation brief, not a runtime test. Context7 tools were not callable in this session; sources below are official project/platform documentation.

## Proposed stack and structure

- **Recommendation:** tiny Vite + vanilla TypeScript + `three`; no React or physics dependency by default. Three.js recommends npm plus a build tool for most projects, and documents TypeScript types as community-maintained rather than bundled. [Three.js installation](https://threejs.org/manual/pages/installation.html)
- **Recommendation:** one `WebGLRenderer`, with scene/interaction modules sharing it; keep UI in HTML/CSS and use pointer events for touch/mouse. This is an architecture choice, not a Three.js requirement.
- **Verified docs constraint:** current `WebGLRenderer` uses WebGL 2; Three.js removed WebGL 1 support in r163. Probe WebGL2/canvas creation at startup and show a graceful unsupported screen; do not infer device support from browser name. [WebGLRenderer docs](https://threejs.org/docs/pages/WebGLRenderer)
- Three.js recommends `renderer.setAnimationLoop()` for best compatibility. [WebGLRenderer docs](https://threejs.org/docs/pages/WebGLRenderer)

## Orientation, input, audio

- **Recommendation:** make iPhone Safari/Chrome landscape the primary design, with a CSS/viewport-orientation prompt or pause screen in portrait. CSS `orientation` responds to the browser viewport/window, not a guaranteed physical-device state; it can gate presentation but does not rotate or lock the phone. [MDN: Managing screen orientation](https://developer.mozilla.org/en-US/docs/Web/CSS/CSSOM_View/Managing_screen_orientation)
- Do not promise forced landscape. `screen.orientation.lock()` has limited availability; MDN says it is typically mobile-only and requires fullscreen where supported, and it may reject. Treat it as an optional enhancement after a user action, with the CSS gate as fallback. [MDN: `ScreenOrientation.lock()`](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock)
- On iOS, Chrome must not be assumed to always share Safari’s engine: Chrome’s older official description says Chrome uses WebKit on iOS under App Store rules, while Apple now documents entitlement-based alternative engines for eligible EU apps/devices. The exact browser build, distribution, region, and device remain untested; test the actual target browser. [Chrome for Developers](https://developer.chrome.com/blog/chromium-chronicle-28), [Apple alternative browser engines](https://developer.apple.com/support/alternative-browser-engines/)
- Start any music/sound from an explicit first tap, report rejected play/resume, and offer a visible mute control. Browsers generally restrict audible autoplay until user interaction; Web Audio contexts should be created/resumed in a user gesture. [MDN autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay), [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [WebKit iOS media policy](https://webkit.org/blog/6784/new-video-policies-for-ios/)
- **Recommendation:** candle blowing should use a tap/hold or on-screen button, not microphone access. No microphone is required by the concept; permission, device availability, and audio input reliability would add avoidable runtime unknowns.

## Rendering and lifecycle

- Resize from the canvas/container’s displayed dimensions and update camera projection. Avoid blindly rendering at full `devicePixelRatio`: Three.js warns it can cause slow frame rates and high power use; its responsive guide shows capping drawing-buffer pixel count. [Three.js responsive guide](https://threejs.org/manual/pages/responsive.html)
- **Recommendation:** cap DPR (initial target 1.5–2) and allow a lower-resolution mode/adaptive quality after measured frame-time trouble. Suspend or reduce animation when `document.visibilityState` is hidden; resume on return. These are design recommendations; no device measurements were made.
- **Suggested acceptance targets, to measure on named devices:** initial interactive scene within 4 seconds on the agreed network; sustained 30 FPS or better for 60 seconds on the target iPhone; no repeated long stalls; orientation change and return do not lose state; audio starts only after tap and mute works; desktop PC window resize remains usable. These are project targets, not sourced guarantees or verified results.

## Build and Netlify

- Three.js documents Vite production output in `dist/`. Netlify’s Vite guide suggests build command `npm run build` and publish directory `dist`; configure those explicitly and confirm the repository base directory if the app later lives in a subfolder. [Three.js installation](https://threejs.org/manual/pages/installation.html), [Netlify Vite guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)
- Netlify supports continuous deployment from Git repositories. Its docs list personal-account private repositories and organization-private repositories subject to plan/provider conditions; connecting GitHub requires authorizing Netlify’s GitHub App/repository access. Exact account plan, org policy, and permissions are unknown and were not changed or tested. [Netlify Git workflows](https://docs.netlify.com/build/git-workflows/overview/), [Netlify repository permissions](https://docs.netlify.com/configure-builds/repo-permissions-linking/), [Deploy from repository](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)

## Verification status and open items

- **Commands exercised:** none. No dependency installation, build, browser, device, Netlify account, or GitHub authorization was exercised; this checkout currently contains no app source/package manifest to run.
- **Configured vs callable vs exercised:** Context7 was unavailable as a callable tool here. Official web docs were callable and browsed. No app deployment tool or authenticated Netlify/GitHub operation was used.
- Before implementation, settle minimum supported iPhone/iOS versions, exact test browser(s), target region, whether sound/music is desired, scene complexity/assets, and the Netlify team/repository plan. Validate WebGL2 and performance on physical iPhone; desktop/mobile emulation is not proof of that runtime.
