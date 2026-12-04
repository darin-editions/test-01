# DARIN PWA — Video Playback Fixes

This archive contains a repaired copy of the uploaded v12 project.

## Fixed

- Removed the duplicated, unterminated player initialization block that made both the original and minified player scripts fail JavaScript parsing.
- Updated `index.html` to load the corrected `scripts/player.js` directly; the broken `scripts/player.min.js` was removed.
- Added runtime console details for media errors and changed the player from forced `preload="auto"` to `preload="metadata"`.
- Remuxed `videos/guide.mp4` without re-encoding, preserving H.264/AAC quality while moving the MP4 `moov` atom to the beginning (`faststart`) and using an MP4-compatible brand.
- Added `assets/images/video-poster.webp` and connected it as the video poster.
- Updated the service-worker cache version to `darin-pwa-v16.0.0` and changed its app-shell list to the corrected player script and poster. The MP4 is intentionally not precached.

## Deployment setting

This archive retains `.github/workflows/deploy-pages.yml`. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**. Do not also use `Deploy from a branch` at the same time.

## Verification performed

- All shipped JavaScript files pass `node --check`.
- Every local HTML asset reference exists.
- Every service-worker app-shell file exists.
- The MP4 decodes successfully with FFmpeg and contains H.264 video plus AAC audio.
- MP4 top-level boxes are ordered `ftyp`, `moov`, `free`, `mdat` so metadata is available near the start of the file.

## Manual playback and visible timeline update

- Removed the HTML autoplay, muted, and loop attributes. The guide now waits in a paused state with the poster visible; playback starts only after the user activates Play.
- Removed automatic `play()` calls from metadata loading, fallback source handling, and local-file selection. The only remaining `play()` calls are the explicit Play/Pause action and resuming playback after a user-initiated seek.
- Audio is enabled by default for an intentional user-started playback session; the mute control reflects the actual video state.
- Fixed the timeline layers: the played and buffered bars now use a full-width element with `scaleX()` and a left transform origin. Previously their CSS width was `0%`, so scaling them could not produce a visible filled bar.
- The playhead thumb now stays centered on the current percentage position.
- Bumped the Service Worker cache to `darin-pwa-v17.0.0` so clients fetch the updated player, markup, and styles.
