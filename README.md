# DARIN? — Video Guide PWA

**Release:** `v23.0.0`

**Copyright:** `© 2026 DARIN?`

**License:** Proprietary — `LicenseRef-DARIN-Proprietary`

A responsive, installable, static video-guide experience built with native HTML, CSS, JavaScript, SVG, and browser PWA APIs. The project has no framework, package manager, remote font, runtime CDN, analytics script, or custom compilation step.

## v23 responsive and playback refinements

- The top DARIN? wordmark no longer uses text-shadow or skew transforms, avoiding the soft/blurred appearance seen on high-density phone screens.
- The large Play/Pause button is centered at 50% on desktop and raised to 44% on narrow mobile layouts; very narrow phones use 43%, while short landscape screens use the true center.
- The page uses viewport minimum-height sizing and vertical overflow recovery rather than a fixed-height, clipped body, so the footer remains reachable when iOS reports a short standalone viewport.
- Play/Pause controls update their requested state immediately, then reconcile against the media element and the `play()` Promise. Network and device media-start time remains browser-controlled.
- The old `apple-mobile-web-app-status-bar-style=black-translucent` metadata was removed. The status-bar surface follows `theme-color`; safe-area CSS remains in place.
- The Service Worker cache is `darin-pwa-v23.0.0`.

## Project structure

```text
.
├── assets/
│   ├── icons/                 # PWA, Apple touch, SVG and favicon assets
│   └── images/                # Versioned video poster
├── scripts/
│   ├── app.js                 # Application bootstrap and copyright year
│   ├── palettes.js            # Background palette selection
│   ├── parallax.js            # Optional motion interaction
│   ├── player.js              # Video playback, controls, and source validation
│   └── pwa.js                 # Secure-context Service Worker registration
├── styles/
│   ├── tokens.css             # Design tokens, reset and document foundation
│   ├── blueprint.css          # Blueprint background and decorative motion
│   └── player.css             # Responsive brand, player and controls
├── videos/
│   ├── guide.mp4              # H.264/AAC guide video
│   └── playlist.json          # Versioned in-scope media source
├── .editorconfig
├── .gitattributes
├── .gitignore
├── .nojekyll
├── CHANGELOG.md
├── COPYRIGHT.md
├── DEPLOY-COMMANDS.txt
├── LICENSE
├── QA-REPORT.md
├── SOURCES-AND-STANDARDS.md
├── THIRD-PARTY-NOTICES.md
├── index.html
├── manifest.webmanifest
└── sw.js
```

## Local preview

Open the folder in VS Code and use Live Server or another local static HTTP server. `file://` can display many ordinary local resources, but Service Workers and PWA installation require a secure context such as HTTPS or `localhost`.

## GitHub Pages deployment

This repository includes `.github/workflows/deploy-pages.yml`, which publishes the site when changes are pushed to `main`. In **Repository Settings → Pages**, set **Source** to **GitHub Actions**. Do not select **Deploy from a branch** at the same time. After pushing, check the `Deploy DARIN? Blueprint PWA to GitHub Pages` workflow in the Actions tab.

## Updating the project

From the root of the existing local repository, stage only the files changed in this release (avoid `git add -A` when your working tree contains unrelated or missing media files):

```bash
git status --short
git add index.html styles/tokens.css styles/player.css scripts/player.js sw.js README.md CHANGELOG.md SOURCES-AND-STANDARDS.md QA-REPORT.md DEPLOY-COMMANDS.txt INSTALL-UPDATE.txt
git diff --cached --check
git diff --cached --stat
git commit -m "Fix iOS PWA layout and responsive player controls"
git push origin main
```

Keep the existing `.git` directory when replacing project files. This release archive intentionally does not contain `.git` or credentials. Do not copy a `.git` directory from another project. See [`DEPLOY-COMMANDS.txt`](./DEPLOY-COMMANDS.txt) for the handoff sequence.

## Updating the video

1. Replace `videos/guide.mp4` with the new MP4.
2. Update the version query in `videos/playlist.json` using valid JSON, for example: `["guide.mp4?v=20261205-2"]`.
3. Generate a new poster image from the new video and update the versioned poster path in `index.html`, `sw.js`, and the Open Graph / Twitter image metadata.
4. Increment `CACHE_VERSION` in `sw.js`.
5. Commit and push the changes.

The MP4 is intentionally not placed in the Service Worker precache. Media requests and HTTP byte-range requests are sent directly to the network to preserve seeking and progressive playback. Playlist and query-selected media paths are restricted to the same origin and project scope.

## Updating application assets

When changing HTML, CSS, JavaScript, icons, or the poster, increment `CACHE_VERSION` in `sw.js`. Runtime files are loaded from their readable source paths; duplicate minified copies are not included, avoiding source/build mismatches.

## Brand typography and alignment

The wordmark uses an extra-bold italic system-font stack (`Inter` when installed, Apple system UI, Segoe UI, Roboto, and generic system fonts) with responsive sizing and no external font request. After the video metadata is available, `player.js` measures the media frame and aligns the top brand bar to that frame across viewport sizes.

## Copyright and licensing

This repository uses the custom proprietary notice in [`LICENSE`](./LICENSE), identified as `LicenseRef-DARIN-Proprietary`. This is a project-defined SPDX `LicenseRef`, not an SPDX License List identifier and not an open-source grant. See [`COPYRIGHT.md`](./COPYRIGHT.md) and [`THIRD-PARTY-NOTICES.md`](./THIRD-PARTY-NOTICES.md). The brand identifier `DARIN?` is used because the legal rights-holder name and official contact were not supplied; confirm the legal entity/individual, jurisdiction, and contact before formal commercial or legal reliance.

## Standards references

This v23 release was reviewed against current official references, including:

- [MDN — Webpage metadata](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata)
- [MDN — HTML elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements)
- [MDN — HTML script and `defer`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [MDN — HTML performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/HTML)
- [MDN — Video and audio](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_video_and_audio)
- [MDN — Responsive media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries)
- [MDN — HTML accessibility](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML)
- [MDN — Reduced-motion accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility)
- [MDN — Service Worker registration](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register)
- [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [SPDX — License List](https://spdx.org/licenses/)
- [SPDX 3.0.1 — License expressions and custom `LicenseRef` identifiers](https://spdx.github.io/spdx-spec/v3.0.1/annexes/spdx-license-expressions/)

The SPDX License List currently identifies release `3.29.0` dated `2026-09-16`. `LicenseRef-DARIN-Proprietary` is a project-defined identifier with the corresponding text supplied in the root `LICENSE`; it is not an official SPDX License List entry.

## Hosting and security-header limitation

GitHub Pages does not expose arbitrary per-site HTTP response-header configuration through ordinary repository files. A Content-Security-Policy response header, HSTS, and other server-level security headers require a hosting/CDN layer that supports them. MDN notes that CSP is best delivered as a response header; a meta-delivered CSP supports fewer features. This project does not claim those headers are configured.
