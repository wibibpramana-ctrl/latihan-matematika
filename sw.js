const CACHE = 'matematika-v4';
const FILES = [
  "./",
  "assets/img/aset-api.webp",
  "assets/img/aset-avatar.webp",
  "assets/img/aset-bab.webp",
  "assets/img/aset-bintang.webp",
  "assets/img/aset-catatan.webp",
  "assets/img/aset-gembok.webp",
  "assets/img/aset-lampu.webp",
  "assets/img/aset-medali.webp",
  "assets/img/aset-pola.webp",
  "assets/img/aset-ranting.webp",
  "assets/img/aset-tangan.webp",
  "assets/img/aset-tryout.webp",
  "assets/img/ikon-kalkulator.webp",
  "assets/img/cover-rumus-01.webp",
  "assets/img/cover-rumus-02.webp",
  "assets/img/cover-rumus-03.webp",
  "assets/img/cover-rumus-04.webp",
  "assets/img/cover-rumus-05.webp",
  "assets/img/cover-rumus-06.webp",
  "assets/img/cover-rumus-07.webp",
  "assets/img/cover-rumus-08.webp",
  "assets/img/cover-rumus-09.webp",
  "assets/img/cover-rumus-10.webp",
  "assets/img/cover-rumus-11.webp",
  "assets/img/cover-rumus-12.webp",
  "assets/img/cover-rumus-13.webp",
  "assets/img/cover-rumus-14.webp",
  "assets/img/cover-rumus-15.webp",
  "assets/img/cover-rumus-16.webp",
  "assets/img/cover-rumus-17.webp",
  "assets/img/cover-rumus-18.webp",
  "assets/img/cover-rumus-19.webp",
  "assets/img/cover-rumus-20.webp",
  "assets/img/mock-buku.webp",
  "assets/img/mock-hero.webp",
  "assets/img/mock-jam.webp",
  "assets/img/mock-maskot.webp",
  "assets/img/mock-pensil.webp",
  "css/style.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "index.html",
  "css/kalkulator.css",
  "js/kalkulator.js",
  "js/app.js",
  "js/data.js",
  "js/pwa.js",
  "manifest.webmanifest"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('matematika-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  })));
});
