# DARIN? v23 — QA and Audit Report

**Audit date:** 2026-12-05

**Release:** `v23.0.0`

## Changes reviewed

- Removed the deprecated `apple-mobile-web-app-status-bar-style=black-translucent` metadata while retaining `viewport-fit=cover`, the standalone web-app capability hint, page `theme-color`, and safe-area CSS.
- Added bottom breathing room to the page layout and explicitly kept the root canvas background color aligned with the app's dark edge color.
- Removed blur-producing `text-shadow` and `skewX()` from the top brand wordmark.
- Changed the main Play/Pause overlay to true center on desktop, 44% on mobile, and true center again on short landscape viewports.
- Updated the Play/Pause UI at the time of the user request and when pause is requested; retained Promise rejection handling so the state returns to Play if playback fails.
- Prevented the player-wide pointer handler from running a second UI animation when a button or timeline control is touched.
- Bumped the Service Worker cache from v22 to v23.

## Static checks

The following source-level checks passed for the delivered patch:

- JavaScript syntax using Node.js `--check` for the five active source scripts and the Service Worker.
- CSS parser validation using `tinycss2`.
- JSON parse for `manifest.webmanifest` and `videos/playlist.json`.
- HTML parse, duplicate-ID check, local asset reference check, and check that the removed status-bar metadata is absent.
- Service Worker app-shell path check against the files in the project.
- `ffprobe` inspection of the repository's tracked guide video (H.264/AAC, 1280×720, approximately 119.5 seconds); the media file is not part of this overlay patch.
- Archive integrity and path-layout checks.
- The inactive legacy `scripts/player.min.js` is not referenced by `index.html`; `node --check` reports a syntax error in that old file. It was left untouched because the live page loads `scripts/player.js`, and the release patch avoids unrelated asset deletion.

## Browser and device validation limits

A Playwright/Chromium smoke test against the local HTTP server was attempted, but the execution environment blocked navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. Therefore, no successful rendered-browser test, actual touch-latency measurement, or playback test is claimed. Physical iPhone/iPad and Android tests remain required.

WebKit Bug 313800 reports a current iOS standalone-PWA case where the CSS/visual viewport can be shorter than the physical display, leaving a bottom strip outside the area page code can lay out. The issue remains marked NEW in the reviewed record. WebKit Bug 317153, which concerned status-bar behavior for Home Screen web apps, was marked FIXED; a WebKit engineer recommended removing the deprecated translucent status-bar metadata. The patch applies that recommendation, but it cannot guarantee that all OS/install combinations are free of the separate viewport limitation.

## Manual device matrix still required

| Platform                           | Required checks                                                                                                       |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| iPhone, Safari-installed PWA       | Footer/home-indicator clearance, status-bar background, install icon, Play/Pause response, inline playback, scrubber. |
| iPad, Safari-installed PWA         | Portrait/landscape safe areas, centered overlay, top wordmark clarity, split-screen resizing.                         |
| Android Chrome installed PWA       | Navigation/gesture area clearance, adaptive icon crop, Play/Pause, fullscreen, scrubber.                              |
| Desktop Chrome/Edge/Firefox/Safari | Centered Play/Pause overlay, crisp wordmark, keyboard operation, fullscreen, resize behavior.                         |

## Playback behavior boundary

The custom control can update its UI immediately, but actual media startup still depends on browser media readiness, network throughput, codec/device decoding, and user-activation policy. MDN documents that `HTMLMediaElement.play()` returns a Promise and that its resolution may be delayed; the app retains the Promise handling and does not force autoplay.
