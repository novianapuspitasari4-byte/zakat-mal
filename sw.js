// Ubah nomor versi (zakat-v1 -> zakat-v2) setiap kali index.html diedit agar pembaruan terpasang.
const V = 'zakat-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === location.origin;
  if (same) {
    // File aplikasi: ambil dari cache dulu, jadi tetap jalan tanpa server/internet
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then(hit =>
        hit || fetch(e.request).then(res => {
          const copy = res.clone();
          caches.open(V).then(c => c.put(e.request, copy));
          return res;
        })
      ).catch(() => caches.match('./index.html'))
    );
  } else {
    // Font Google: simpan saat pertama kali online, pakai ulang saat offline
    e.respondWith(
      caches.open(V).then(c => c.match(e.request).then(hit => {
        const net = fetch(e.request).then(res => { c.put(e.request, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
  }
});
