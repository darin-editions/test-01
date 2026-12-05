# Standards and Source References

**Review date:** 2026-12-05

**Project release:** `v23.0.0`

This release was reviewed against current official browser-platform documentation. The references below describe the relevant standards and browser behavior; they do not imply that a formal conformance certification has been performed.

| Area                                                                | Official reference                                                                                                                         |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Document head, metadata, title, stylesheets, and deferred scripts   | [MDN — Webpage metadata](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata)         |
| HTML element semantics and document structure                       | [MDN — HTML elements reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements)                                      |
| HTML performance, loading order, and media preload                  | [MDN — HTML performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/HTML)          |
| Video element, poster, dimensions, and inline playback              | [MDN — HTML video and audio](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_video_and_audio) |
| Responsive layouts across viewport sizes and input types            | [MDN — CSS media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries)                                           |
| Font family, italic style, and font weight                          | [MDN — Fundamental text and font styling](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Fundamentals)   |
| Reduced-motion preferences                                          | [MDN — Media queries for accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility)     |
| Semantic HTML, keyboard operation, and accessible controls          | [MDN — HTML accessibility](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML)                         |
| Labels for controls and interactive elements                        | [MDN — Text labels and names](https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Text_labels_and_names)  |
| Service Worker registration, scope, and secure-context requirements | [MDN — ServiceWorkerContainer.register()](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register)                |
| Service Worker cache update behavior                                | [MDN — updateViaCache](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/updateViaCache)                          |
| PWA manifest scope and start URL                                    | [MDN — Web app manifest](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest)                                       |
| Content Security Policy response-header considerations              | [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)                                              |
| Standard license identifiers and license text                       | [SPDX License List](https://spdx.org/licenses/)                                                                                            |
| User-defined `LicenseRef` identifiers                               | [SPDX License Expressions](https://spdx.github.io/spdx-spec/v3.0.1/annexes/spdx-license-expressions/)                                      |

The SPDX License List page identifies release `3.29.0` dated `2026-09-16`. The SPDX 3.0.1 License Expressions annex documents user-defined `LicenseRef-` identifiers. `LicenseRef-DARIN-Proprietary` is a project-defined custom reference whose text is supplied in the root `LICENSE`; it is not a standard SPDX License List identifier and does not represent an open-source license.

## Hosting limitation

GitHub Pages does not provide arbitrary per-site HTTP response-header configuration through ordinary files in the repository. A strict Content-Security-Policy, HSTS, and other server response headers must be configured at a hosting/CDN layer that supports them. A CSP meta element is not a complete substitute for a response header and may conflict with scripts or style updates that use dynamic CSSOM operations. This project does not claim those headers are configured.

## Audit boundary

Static validation and the attempted-but-blocked browser smoke test are reported in `QA-REPORT.md`. No claim of complete WCAG conformance, full browser compatibility, or legal clearance is made solely from this code review. Physical iOS Safari testing is still required for final touch and sensor behavior.

## v23 iOS/PWA and media-control review

The v23 adjustments were checked against the following current references:

| Topic                                      | Reference and relevance                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iOS safe-area layout                       | [Apple — WWDC21 Design for Safari 15](https://developer.apple.com/videos/play/wwdc2021/10029/) explains `env(safe-area-inset-*)` and use of bottom safe-area padding for controls near the Home Indicator.                                                                                                                                                 |
| Viewport configuration                     | [Apple — Safari Web Content Guide: Configuring the Viewport](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/UsingtheViewport/UsingtheViewport.html) documents viewport configuration for iOS web apps.                                                                                             |
| Safe-area CSS variables                    | [MDN — `env()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) defines safe-area insets as user-agent environment values for avoiding unsafe display regions.                                                                                                                                                                      |
| Viewport unit differences                  | [MDN — CSS length values](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length) describes `svh`, `lvh`, and `dvh` behavior around dynamic browser interfaces.                                                                                                                                                                          |
| iOS PWA status bar regression              | [WebKit Bug 313800](https://bugs.webkit.org/show_bug.cgi?id=313800) reports a standalone iOS PWA viewport/screen mismatch in Safari 26; it remains marked NEW in the reviewed record. The report says some of the physical bottom band can be outside the viewport exposed to page layout, so app code cannot guarantee interactive content in that strip. |
| Deprecated translucent status-bar metadata | [WebKit Bug 317153](https://bugs.webkit.org/show_bug.cgi?id=317153), resolved FIXED, includes a WebKit engineer's comment recommending removal of `apple-mobile-web-app-status-bar-style`; Home Screen web apps should not rely on arbitrary content drawing below the status bar.                                                                         |
| Avoiding tap click delay                   | [MDN — `touch-action`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) documents `manipulation` as disabling double-tap zoom and the associated click delay.                                                                                                                                                           |
| Media playback promises                    | [MDN — `HTMLMediaElement.play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) explains that `play()` returns a Promise which may resolve after playback starts and may be delayed by browser permission or media readiness.                                                                                                    |
| Playback state events                      | [MDN — `playing` event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/playing_event) and [MDN — `pause` event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause_event) describe when media state events fire.                                                                                                   |
| Community reports                          | [Stack Overflow — iOS PWA 100dvh bottom gap](https://stackoverflow.com/questions/79902310/ios-pwa-add-to-home-screen-white-gap-below-bottom-navigation-bar-100dvh-does) documents a similar iOS 26 standalone layout report. The page had no posted answer when reviewed; it is treated as corroborating field evidence, not as a confirmed fix.           |

### Important platform limitation

The WebKit reports show that an iOS Home Screen app can, on affected OS/install combinations, receive a visual/layout viewport shorter than the physical display. CSS `100dvh`, `100svh`, safe-area padding, and JavaScript `VisualViewport` cannot place interactive content into a strip that WebKit does not expose to the page. v23 removes the deprecated translucent-status-bar hint, keeps the app canvas color consistent, retains safe-area padding, and allows vertical document overflow so footer content is not clipped when the reported viewport is short. Final confirmation must be performed on the actual iOS version and installed PWA. Do not claim the physical bottom strip is fixed solely from a desktop browser test.

### Playback responsiveness boundary

The control now reflects the requested state immediately. The actual start of video/audio still depends on the browser's media pipeline, source availability, buffering, and playback policy; the app must continue to handle the returned `play()` Promise and may not truthfully guarantee zero media-start latency on every network/device. The video remains user-initiated and is not forced to autoplay.
