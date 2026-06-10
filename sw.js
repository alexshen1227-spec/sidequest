"use strict";
/* ============================================================
   SideQuest — Service Worker
   Strategy: network-first with cache fallback.
   Online → always the freshest deploy (auto-update).
   Offline → last cached copy keeps the app fully working.
   ============================================================ */

const CACHE = "sidequest-v1.1.0";
const CORE = [
  "./",
  "./index.html",
  "./style.css",
  "./quests.js",
  "./app.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(CORE))
      .catch(() => {}) // partial cache is fine; fetch handler fills the gaps
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && (res.ok || res.type === "opaque")) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit || (
          e.request.mode === "navigate" ? caches.match("./index.html") : Response.error()
        ))
      )
  );
});
