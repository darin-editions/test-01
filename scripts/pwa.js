/*!
 * DARIN? — Proprietary application source
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-FileCopyrightText: 2026 DARIN?
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 * See the root LICENSE file for terms.
 */

(() => {
  const registerServiceWorker = async () => {
    const isSecureContext = window.isSecureContext;
    if (!isSecureContext || !("serviceWorker" in navigator)) return;

    try {
      const registration = await navigator.serviceWorker.register("./sw.js", {
        scope: "./",
        updateViaCache: "none",
      });
      // Ask for an update check without blocking the first render.
      registration.update().catch((error) => {
        console.info("[DARIN] Service worker update check deferred.", error);
      });
    } catch (error) {
      console.error("[DARIN] Service worker registration failed.", error);
    }
  };

  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker, { once: true });
  }
})();
