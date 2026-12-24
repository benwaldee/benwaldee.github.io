// Offline copy of Word Out. Bump VERSION with every release so phones pick it up.
// Only "wordout-" caches are touched here: the other apps on this site keep their own.
const VERSION = "wordout-v2";
const FILES = ["./", "style.css", "app.js", "deck.enc.json", "manifest.webmanifest", "fonts/archivo.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("wordout-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    (e.request.mode === "navigate" ? await c.match("./") : await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
