// Birthday game: keeps itself on the phone. Online it fetches the newest version first; offline or on slow signal it opens the saved copy.
const V = "birthday-4";
const FILES = ["./", "index.html", "style.css", "art.js", "audio.js", "games.js", "main.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "fonts/jersey-15.woff2", "fonts/jersey-10.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("birthday-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V), saved = await c.match(r, { ignoreSearch: true });
    const net = fetch(r, { cache: "no-cache" }).then(res => { if (res.ok) c.put(r.url.split(/[?#]/)[0], res.clone()); return res; });
    if (!saved) return net;
    return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 2500))]).then(res => res.ok ? res : saved);
  })());
});
