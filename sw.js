/*!
 * DARIN? — Proprietary application source
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-FileCopyrightText: 2026 DARIN?
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 * See the root LICENSE file for terms.
 */

const CACHE_PREFIX = "darin-pwa-";
const CACHE_VERSION = "darin-pwa-v23.0.0";
const APP_SCOPE = new URL(self.registration.scope);

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./browserconfig.xml",
  "./videos/playlist.json",
  "./styles/tokens.css",
  "./styles/blueprint.css",
  "./styles/player.css",
  "./scripts/palettes.js",
  "./scripts/parallax.js",
  "./scripts/player.js",
  "./scripts/pwa.js",
  "./scripts/app.js",
  "./assets/icons/favicon.ico",
  "./assets/icons/favicon.svg",
  "./assets/icons/favicon-16.png",
  "./assets/icons/favicon-32.png",
  "./assets/icons/favicon-48.png",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-72.png",
  "./assets/icons/icon-96.png",
  "./assets/icons/icon-128.png",
  "./assets/icons/icon-144.png",
  "./assets/icons/icon-152.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-256.png",
  "./assets/icons/icon-384.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-192.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/app-icon-1024.png",
  "./assets/icons/app-icon-maskable-1024.png",
  "./assets/icons/apple-touch-icon-120.png",
  "./assets/icons/apple-touch-icon-152.png",
  "./assets/icons/apple-touch-icon-167.png",
  "./assets/icons/apple-touch-icon-180.png",
  "./assets/icons/safari-pinned-tab.svg",
  "./assets/icons/mstile-150.png",
  "./assets/images/video-poster-v22.webp"
];

const isInsideAppScope = (url) =>
  url.origin === APP_SCOPE.origin && url.pathname.startsWith(APP_SCOPE.pathname);

const getAppShellURL = (relativePath) => new URL(relativePath, APP_SCOPE).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!isInsideAppScope(url)) return;

  const pathname = url.pathname.toLowerCase();

  // Keep media requests on the network so HTTP byte-range playback is preserved.
  // The large MP4 is deliberately not precached or copied into Cache Storage.
  if (request.headers.has("range") || pathname.endsWith(".mp4") || pathname.endsWith(".webm")) {
    event.respondWith(fetch(request));
    return;
  }

  // The playlist is mutable: prefer the network and use the installed copy only offline.
  if (pathname.endsWith("/videos/playlist.json")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      const cacheURL = getAppShellURL("./videos/playlist.json");
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response.ok) await cache.put(cacheURL, response.clone());
        return response;
      } catch {
        return (await cache.match(cacheURL)) || Response.error();
      }
    })());
    return;
  }

  // Always request the latest document; fall back to the current app shell offline.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        return (await cache.match(request)) ||
          (await cache.match(getAppShellURL("./index.html"))) ||
          Response.error();
      }
    })());
    return;
  }

  // App-shell resources are cache-first within this app's own versioned cache.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request);
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
