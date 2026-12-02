// 오프라인에서도 앱이 열리도록 캐시 (네트워크 우선, 실패하면 캐시)
const C = 'tripwallet-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, rej) => setTimeout(rej, 3000))]);
      if (r && r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      return (await c.match(e.request)) || (await c.match('./index.html')) || Response.error();
    }
  })());
});
