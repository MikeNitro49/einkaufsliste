const CACHE = "einkauf-v1";
const ASSETS = ["./", "./index.html", "./icon.png"];
const keyOf = u => { const k = new URL(u, self.location); k.search = ""; k.hash = ""; if (k.pathname.endsWith("/")) k.pathname += "index.html"; return k.href; };
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => fetch(a, {cache:"reload"}).then(r => r.ok && c.put(keyOf(a), r)).catch(() => {})))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  const key = keyOf(r.url);
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(key);
    const net = fetch(r).then(res => { if (res && res.ok) c.put(key, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    try { return await net; } catch (err) {
      const fb = await c.match(keyOf("./index.html"));
      if (fb && r.mode === "navigate") return fb;
      throw err;
    }
  })());
});
