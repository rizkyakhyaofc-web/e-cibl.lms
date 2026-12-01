/* E-CIBL PWA service worker.
 * Cangkang aplikasi (berkas di folder ini) disimpan agar bisa dibuka instan & saat offline.
 * Permintaan ke Google (script.google.com, googleusercontent.com) TIDAK pernah di-cache.
 * Materi (folder materi/: LKM & e-book) diambil dari jaringan dulu agar pembaruan guru langsung
 * terasa; salinan terakhir dipakai saat offline. */
const CACHE = 'ecibl-pwa-v3';
const SHELL = ['./', './index.html', './config.js', './manifest.json', './offline.html',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Halaman materi tanpa salinan offline: tampilkan pesan sederhana (bukan pembungkus aplikasi).
const offlineMateri = () => new Response(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline</title>
<style>body{font:16px/1.5 system-ui,sans-serif;color:#0F172A;background:#F3FAFF;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;box-sizing:border-box}
div{max-width:420px;background:#fff;border-radius:24px;padding:28px 22px;text-align:center;box-shadow:0 20px 40px -12px rgba(15,23,42,.12)}
p{color:#475569}button{font:700 16px system-ui;background:#111;color:#fff;border:0;border-radius:999px;min-height:48px;padding:0 26px;cursor:pointer}</style></head>
<body><div><h1 style="font-size:20px">Materi belum bisa dibuka</h1><p>Perangkat sedang offline dan halaman ini belum pernah dibuka sebelumnya. Jawaban LKM yang sudah diketik tetap aman di perangkat.</p>
<button onclick="location.reload()">Coba lagi</button></div></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // Google & CDN: biarkan browser menangani

  // Halaman (termasuk LKM/e-book di iframe) & berkas config: jaringan dulu, cadangan dari cache.
  // Kunci cache halaman tanpa ?query, karena LKM dibuka dengan ?kelas=&kelompok=… yang berbeda-beda.
  const halaman = req.mode === 'navigate';
  if (halaman || /config\.js$/.test(url.pathname)) {
    const kunci = halaman ? url.origin + url.pathname : req;
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const salin = res.clone(); caches.open(CACHE).then((c) => c.put(kunci, salin)); }
      return res;
    }).catch(() => caches.match(kunci).then((r) => {
      if (r) return r;
      if (!halaman) return Response.error();
      if (/\/materi\//.test(url.pathname)) return offlineMateri();
      return caches.match('./index.html').then((x) => x || caches.match('./offline.html'));
    })));
    return;
  }
  // Aset statis: cache dulu, perbarui diam-diam di belakang.
  e.respondWith(caches.match(req).then((cached) => {
    const jaringan = fetch(req).then((res) => {
      if (res.ok) { const salin = res.clone(); caches.open(CACHE).then((c) => c.put(req, salin)); }
      return res;
    }).catch(() => cached);
    return cached || jaringan;
  }));
});
