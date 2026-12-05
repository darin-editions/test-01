/*
 * DARIN? — PWA update controller
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 */
(() => {
  "use strict";

  const UPDATE_MESSAGE = "DARIN_SKIP_WAITING";
  const CHECK_INTERVAL_MS = 20 * 60 * 1000;
  let registration = null;
  let updateBanner = null;
  let updateRequested = false;
  let reloadStarted = false;
  let isChecking = false;


  const hideUpdateBanner = () => {
    if (!updateBanner) return;
    updateBanner.classList.remove("is-visible");
    window.setTimeout(() => {
      updateBanner?.remove();
      updateBanner = null;
    }, 220);
  };

  const showUpdateBanner = () => {
    if (!registration?.waiting || !navigator.serviceWorker.controller) return;
    if (updateBanner?.isConnected) {
      updateBanner.classList.add("is-visible");
      return;
    }

    const banner = document.createElement("section");
    banner.className = "pwa-update-banner";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", "DARIN app update available");
    banner.innerHTML = `
      <div class="pwa-update-copy">
        <strong class="pwa-update-title">A new DARIN version is ready</strong>
        <span class="pwa-update-message">Update now to load the latest improvements.</span>
      </div>
      <div class="pwa-update-actions">
        <button class="pwa-update-later" type="button">Later</button>
        <button class="pwa-update-action" type="button">Update now</button>
      </div>
    `;

    const laterButton = banner.querySelector(".pwa-update-later");
    const updateButton = banner.querySelector(".pwa-update-action");

    laterButton.addEventListener("click", hideUpdateBanner);
    updateButton.addEventListener("click", async () => {
      let waitingWorker = registration?.waiting;
      if (!waitingWorker && registration) {
        updateButton.disabled = true;
        updateButton.textContent = "Checking…";
        try {
          await registration.update();
        } catch (error) {
          console.info("[DARIN] Update check deferred.", error);
        }
        waitingWorker = registration.waiting;
      }

      if (!waitingWorker) {
        updateButton.disabled = false;
        updateButton.textContent = "Try again";
        return;
      }

      updateRequested = true;
      updateButton.disabled = true;
      updateButton.textContent = "Updating…";
      laterButton.disabled = true;
      waitingWorker.postMessage({ type: UPDATE_MESSAGE });
    });

    document.body.append(banner);
    updateBanner = banner;
    requestAnimationFrame(() => banner.classList.add("is-visible"));
  };

  const watchInstallingWorker = (worker) => {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        showUpdateBanner();
      }
    });
  };

  const checkForUpdates = async () => {
    if (!registration || isChecking || !navigator.onLine) return;
    isChecking = true;
    try {
      await registration.update();
      if (registration.waiting && navigator.serviceWorker.controller) {
        showUpdateBanner();
      }
    } catch (error) {
      // Offline, captive portals, and transient network errors are non-fatal.
      console.info("[DARIN] Background update check skipped.", error);
    } finally {
      isChecking = false;
    }
  };

  const registerServiceWorker = async () => {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) return;

    try {
      registration = await navigator.serviceWorker.register("./sw.js", {
        scope: "./",
        updateViaCache: "none"
      });

      registration.addEventListener("updatefound", () => {
        watchInstallingWorker(registration.installing);
      });
      if (registration.installing) watchInstallingWorker(registration.installing);

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!updateRequested || reloadStarted) return;
        reloadStarted = true;
        window.location.reload();
      });

      // Covers users who return with an update already waiting, including
      // installed Home Screen web apps that were suspended between launches.
      if (registration.waiting && navigator.serviceWorker.controller) {
        showUpdateBanner();
      }

      await checkForUpdates();

      window.addEventListener("pageshow", checkForUpdates);
      window.addEventListener("focus", checkForUpdates);
      window.addEventListener("online", checkForUpdates);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") checkForUpdates();
      });
      window.setInterval(() => {
        if (document.visibilityState === "visible") checkForUpdates();
      }, CHECK_INTERVAL_MS);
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
