/* Service worker: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu dengan cadangan offline.
   Permintaan ke Google Apps Script TIDAK PERNAH di-cache. Naikkan VERSI setiap rilis. */
const VERSI = 'jmk-1.2.4';
const ASET = ['./', './index.html', './css/style.css?v=1.2.4', './js/config.js?v=1.2.4', './js/ikon.js?v=1.2.4', './js/ui.js?v=1.2.4', './js/api.js?v=1.2.4', './js/router.js?v=1.2.4', './js/halaman-a.js?v=1.2.4', './js/halaman-b.js?v=1.2.4', './js/app.js?v=1.2.4', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSI).then((c) => c.addAll(ASET)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return;   // API GAS: langsung ke jaringan
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('./index.html'))); return; }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.match(r).then((hit) => {
    const jaringan = fetch(r).then((res) => { if (res.ok) { const salin = res.clone(); caches.open(VERSI).then((c) => c.put(r, salin)); } return res; }).catch(() => hit);
    return hit || jaringan;
  }));
});
