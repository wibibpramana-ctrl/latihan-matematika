const CACHE = 'matematika-v5';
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
/* Pembaruan harus sampai tanpa pengguna menghapus cache manual:
   - install: precache dengan cache:'reload' supaya tidak mengisi cache baru
     dengan file lama dari HTTP cache (GitHub Pages max-age=600).
   - skipWaiting + clients.claim: SW baru langsung aktif.
   - fetch: html/css/js/manifest network-first (selalu versi terbaru bila
     online, jatuh ke cache bila offline); gambar/ikon cache-first. */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(FILES.map(f =>
      fetch(new Request(f, { cache: 'reload' })).then(res => { if (res.ok) return c.put(f, res); })
    )))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const kunci = await caches.keys();
    const lama = kunci.filter(n => n.startsWith('matematika-') && n !== CACHE);
    await Promise.all(lama.map(n => caches.delete(n)));
    await self.clients.claim();
    /* Halaman yang sedang terbuka masih menjalankan JS/CSS versi lama dari
       cache (penyebab "masih sama" di HP Wibi): bila ini pembaruan (ada cache
       lama), muat ulang jendela terbuka sekali supaya versi baru tampil.
       Pemasangan pertama tidak memicu muat ulang. Sesi soal tersimpan dan
       bisa dilanjutkan, jadi muat ulang ini aman. */
    if (lama.length) {
      /* JANGAN ditunggu di waitUntil: fetch navigasi baru dilayani sesudah
         aktivasi selesai, menunggu navigate di sini membuat buntu. */
      self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then(jendela => jendela.forEach(c => c.navigate(c.url).catch(() => {})))
        .catch(() => {});
    }
  })());
});
const berkasKode = url => /\.(?:html|css|js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const simpan = res => {
    if (res && (res.ok || res.type === 'opaque')) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  };
  if (e.request.mode === 'navigate' || berkasKode(url)) {
    // Network-first: perubahan langsung terlihat; offline jatuh ke cache.
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(simpan)
      .catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(hit => hit || caches.match('index.html'))));
  } else {
    // Gambar/ikon/font: cache-first, tetap segarkan di latar.
    e.respondWith(caches.match(e.request).then(hit => {
      const jaringan = fetch(e.request).then(simpan).catch(() => hit);
      return hit || jaringan;
    }));
  }
});
