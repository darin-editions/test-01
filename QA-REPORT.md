# DARIN? v22 — QA and Audit Report

**Audit date:** 2026-12-05

**Release:** `v22.0.0`

## Static checks performed

- JavaScript syntax checks with the available Node.js runtime (`node --check`) for every runtime script and the Service Worker.
- JSON parsing for `manifest.webmanifest` and `videos/playlist.json`.
- Tolerant HTML tree parsing and static audit for duplicate IDs, heading count, missing local references, script placement, and obsolete vendor attributes.
- CSS syntax parsing with `tinycss2`.
- Service Worker app-shell path audit against actual project files.
- MP4 container and stream inspection with `ffprobe`.
- Archive integrity check and exclusion check for `.git`, local credentials, and dependency folders (recorded after packaging).

## Browser and device validation limitations

A browser automation smoke test was attempted, but Chromium in the execution environment blocked both local HTTP and `file://` navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. Therefore no successful rendered-browser or interactive playback test is claimed in this report. Open the project through Live Server/localhost and verify it in Chrome/Edge, Firefox, Safari, and a physical iPhone before public production use.

## Platform and accessibility work

- UTF-8 document and responsive viewport metadata, canonical URL, and social preview metadata.
- Semantic header, one page-level heading, main player region, footer, keyboard skip link, and labelled controls.
- Ordered external classic scripts in the document head using `defer`.
- Keyboard-accessible file input, visible focus treatment, reduced-motion handling, and forced-colors fallback.
- Safe-area padding and `vh`/`svh`/`dvh` viewport fallbacks.
- No remote font, JavaScript CDN, CSS framework, analytics script, or runtime frontend framework dependency.
- Service Worker uses a versioned app-shell cache, scoped cache cleanup, network-first navigation and playlist handling, and direct passthrough for media and byte-range requests.

## Legal and operational scope limitations

- The included `LICENSE` is a custom proprietary notice using a project-defined SPDX `LicenseRef`; it is not an OSI-approved open-source license or a jurisdiction-specific legal opinion.
- The identifier `DARIN?` is the supplied brand/project identifier. The actual legal rights-holder name, jurisdiction, and formal contact were not supplied and should be confirmed before formal commercial/legal reliance.
- Supplied guide video, icons, and visual assets have not been independently rights-cleared. Verify permissions and terms for every asset before commercial distribution.
- GitHub Pages does not configure arbitrary HTTP security response headers from repository files.
- Physical iOS Safari testing remains necessary for motion permission prompts, native fullscreen behavior, and touch/seek feel.
