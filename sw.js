"use strict";

/**
 * Tritons home-screen app cache.
 * Schedules and rosters live in HTML and data/*.json, so those are
 * network-first and are served from cache only when the device is offline.
 * CSS, JS, and images update in the background.
 */
const CACHE_NAME = "tritons-pwa-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("tritons-pwa-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  if (isNavigation(request) || isTeamData(url)) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (isStaticAsset(request, url)) {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});

function isNavigation(request) {
  return request.mode === "navigate" || request.destination === "document";
}

function isTeamData(url) {
  return /\/data\/[^/]+\.json$/i.test(url.pathname);
}

function isStaticAsset(request, url) {
  const destination = request.destination;
  if (
    destination === "style" ||
    destination === "script" ||
    destination === "image" ||
    destination === "font" ||
    destination === "manifest"
  ) {
    return true;
  }
  return /\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|webmanifest)$/i.test(url.pathname);
}

function offlineResponse() {
  return new Response("Offline", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function storeIfOk(cache, request, response) {
  if (!response || response.status !== 200 || response.type !== "basic") return;
  try {
    await cache.put(request, response.clone());
  } catch (error) {
    // Redirected responses cannot always be stored. The network response is still returned.
  }
}

async function freshFetch(request) {
  try {
    // Bypass the HTTP cache so schedules and rosters stay current while online.
    return await fetch(request, { cache: "no-store" });
  } catch (error) {
    // Chrome rejects a cache-mode override on navigation requests. Fetch those as-is.
    return fetch(request);
  }
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await freshFetch(request);
    await storeIfOk(cache, request, response);
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") {
      const home = (await cache.match("/")) || (await cache.match("/index.html"));
      if (home) return home;
    }
    return offlineResponse();
  }
}

function staleWhileRevalidate(event, request) {
  const refresh = fetch(request, { cache: "no-cache" })
    .then(async (response) => {
      const cache = await caches.open(CACHE_NAME);
      await storeIfOk(cache, request, response);
      return response;
    })
    .catch(() => null);

  // Called synchronously so the update still finishes after a cached response is returned.
  event.waitUntil(refresh.then(() => undefined));

  return caches.open(CACHE_NAME).then(async (cache) => {
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await refresh;
    return response || offlineResponse();
  });
}
