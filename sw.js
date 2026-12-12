// Hub Ledger service worker: network-first, offline fallback. Never touches Google API / sign-in traffic.
const CACHE = 'hub-ledger-v2';
const HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin && HOSTS.indexOf(u.hostname) < 0) return;
  e.respondWith(
    fetch(r).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) {
        var c = res.clone();
        caches.open(CACHE).then(function (ch) { ch.put(r, c); });
      }
      return res;
    }).catch(function () {
      return caches.match(r).then(function (m) { return m || Response.error(); });
    })
  );
});
