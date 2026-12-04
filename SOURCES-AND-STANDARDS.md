# Standards and Source References

**Review date:** 2026-12-05

**Project release:** `v22.0.0`

This release was reviewed against current official browser-platform documentation. The references below describe the relevant standards and browser behavior; they do not imply that a formal conformance certification has been performed.

| Area | Official reference |
|---|---|
| Document head, metadata, title, stylesheets, and deferred scripts | [MDN — Webpage metadata](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata) |
| HTML element semantics and document structure | [MDN — HTML elements reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements) |
| HTML performance, loading order, and media preload | [MDN — HTML performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/HTML) |
| Video element, poster, dimensions, and inline playback | [MDN — HTML video and audio](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_video_and_audio) |
| Responsive layouts across viewport sizes and input types | [MDN — CSS media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries) |
| Font family, italic style, and font weight | [MDN — Fundamental text and font styling](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Fundamentals) |
| Reduced-motion preferences | [MDN — Media queries for accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility) |
| Semantic HTML, keyboard operation, and accessible controls | [MDN — HTML accessibility](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML) |
| Labels for controls and interactive elements | [MDN — Text labels and names](https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Text_labels_and_names) |
| Service Worker registration, scope, and secure-context requirements | [MDN — ServiceWorkerContainer.register()](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register) |
| Service Worker cache update behavior | [MDN — updateViaCache](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/updateViaCache) |
| PWA manifest scope and start URL | [MDN — Web app manifest](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest) |
| Content Security Policy response-header considerations | [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) |
| Standard license identifiers and license text | [SPDX License List](https://spdx.org/licenses/) |
| User-defined `LicenseRef` identifiers | [SPDX License Expressions](https://spdx.github.io/spdx-spec/v3.0.1/annexes/spdx-license-expressions/) |

The SPDX License List page identifies release `3.29.0` dated `2026-09-16`. The SPDX 3.0.1 License Expressions annex documents user-defined `LicenseRef-` identifiers. `LicenseRef-DARIN-Proprietary` is a project-defined custom reference whose text is supplied in the root `LICENSE`; it is not a standard SPDX License List identifier and does not represent an open-source license.

## Hosting limitation

GitHub Pages does not provide arbitrary per-site HTTP response-header configuration through ordinary files in the repository. A strict Content-Security-Policy, HSTS, and other server response headers must be configured at a hosting/CDN layer that supports them. A CSP meta element is not a complete substitute for a response header and may conflict with scripts or style updates that use dynamic CSSOM operations. This project does not claim those headers are configured.

## Audit boundary

Static validation and the attempted-but-blocked browser smoke test are reported in `QA-REPORT.md`. No claim of complete WCAG conformance, full browser compatibility, or legal clearance is made solely from this code review. Physical iOS Safari testing is still required for final touch and sensor behavior.
