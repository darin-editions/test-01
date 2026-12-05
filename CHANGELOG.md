# Changelog

## v23.0.0 — 2026-12-05

### iOS standalone layout and playback responsiveness

- Removed the deprecated `apple-mobile-web-app-status-bar-style=black-translucent` hint; the system status bar now follows the page theme color.
- Preserved `viewport-fit=cover` and safe-area padding, added footer breathing room, and changed the page from fixed-height/clipped sizing to a viewport-minimum layout with vertical overflow recovery and a root background matching the app canvas.
- Removed text shadow and skew transforms from the top DARIN? wordmark so its lettering remains crisp at all viewport sizes.
- Centered the main Play/Pause control at 50% on desktop and moved it to 44% on mobile; short landscape viewports return to the true center.
- Retained `touch-action: manipulation` on the player controls and avoided redundant UI animation when a control itself receives a pointer event.
- Updated Play/Pause UI synchronously when a play/pause request is made, while retaining the `play()` Promise rejection path to restore the correct state.
- Bumped the Service Worker cache to `darin-pwa-v23.0.0`.

### Validation boundary

- Active JavaScript syntax, CSS parsing, HTML/JSON references, Service Worker precache paths, and archive layout passed static validation. The local Chromium smoke test was blocked by the execution environment (`ERR_BLOCKED_BY_ADMINISTRATOR`), so rendered browser behavior and physical iPhone/iPad/Android behavior are not claimed as tested.

## v22.0.0 — 2026-12-05

### Full 2026 audit and legal metadata

- Re-audited document metadata, canonical and social URLs, local resource paths, semantic structure, and ordered external script loading.
- Added explicit SPDX file copyright and license identifiers to source files and SVG artwork.
- Added a project-specific proprietary `LICENSE`, a separate `COPYRIGHT.md`, and third-party notices.
- Documented the legal rights-holder/contact information that must be confirmed before relying on the notice for formal transactions.
- Updated the wordmark to a responsive, extra-bold italic system-font stack and aligned the brand bar to the measured media frame.
- Updated Service Worker cache and poster version to `v22.0.0`.
- Kept the MP4 outside precache and preserved network byte-range media requests.
- Updated project documentation, deployment steps, and QA boundaries.

### Carried-forward player and PWA work

- Retained mobile frame alignment, play/timeline separation, unified playback controls, reduced-motion support, and responsive safe-area handling.
- Retained same-origin/scope validation for playlist-selected video sources.

## v21.0.0 — 2026-12-05

### Full project audit and standards alignment

- Reviewed the document structure, metadata, canonical URL, social preview metadata, local asset references, and stylesheet/script loading order.
- Moved ordered classic scripts into the document head with `defer`, so parsing is not blocked and initialization order is retained.
- Added a keyboard skip link and improved the local-video file picker so it can be reached and operated using a keyboard.
- Removed obsolete Windows tile metadata and the legacy WebKit-only `webkit-playsinline` attribute; retained standard `playsinline` behavior.
- Added `100vh` fallbacks before `svh`/`dvh` viewport units for browsers that do not support the newer units.
- Updated brand typography to a responsive, bold italic system-font stack with no remote font request.
- Added `.editorconfig` for consistent UTF-8, LF, indentation, and final-newline behavior.
- Expanded the proprietary license and copyright notices to explicitly cover original code, design, brand assets, third-party materials, and the rights-holder identification limitation.
- Updated the Service Worker cache namespace to `darin-pwa-v21.0.0`; the MP4 remains network-served and outside app-shell precache.
- Restricted playlist and query-selected video sources to the same origin and project scope.
- Documented the official MDN and SPDX sources used for the review and clarified hosting limitations for response headers.

### Carried-forward player and PWA work

- Retained the mobile frame alignment and separated central Play control from the timeline area.
- Retained versioned video poster, keyboard playback safeguards, reduced-motion styles, focus-visible styling, and forced-colors fallback.
- Retained network-first navigation/playlist handling and range-request passthrough for media.

## v20.0.0 — 2026-12-05

- Initial full 2026 audit pass: semantic layout, responsive design tokens, PWA manifest, scoped cache strategy, brand sizing, and legal notices.

## v19.0.0

- Refined the mobile player frame and separated center playback from the timeline/control zone.

## v18.0.0

- Added unified playback controls, updated video poster, and a versioned app-shell cache.
