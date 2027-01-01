/* ---------- PWA: instal + offline ---------- */
const VERSI_APLIKASI = 'v5';
let promptInstal = null;
try {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); promptInstal = e;
    if (typeof gambarIsi === 'function' && layar === 'profil') gambarIsi();
  });
  window.addEventListener('appinstalled', () => { promptInstal = null; toast('Aplikasi terinstal 🌱'); });
} catch (e) { /* konteks tersandbox: tanpa prompt instal */ }
function sudahTerinstal() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  } catch (e) { return false; }
}
function instalHTML() {
  const versi = `<p class="catatan-profil">Versi aplikasi ${VERSI_APLIKASI}</p>`;
  if (sudahTerinstal()) return '<p class="catatan-profil">✓ Aplikasi sudah terinstal di HP ini dan bisa dibuka offline.</p>' + versi;
  return `<button class="tombol-instal" onclick="pasangAplikasi()">📲 Instal Aplikasi</button>
    <p class="catatan-profil">Instal supaya bisa dibuka dari layar utama dan jalan offline. Bila tombol tidak memunculkan jendela instal: di Chrome Android ketuk menu ⋮ lalu pilih "Instal aplikasi" / "Tambahkan ke layar utama".</p>` + versi;
}
async function pasangAplikasi() {
  if (!promptInstal) { toast('Pakai menu ⋮ Chrome → Instal aplikasi / Tambahkan ke layar utama 🌱'); return; }
  promptInstal.prompt();
  const hasil = await promptInstal.userChoice.catch(() => null);
  if (hasil && hasil.outcome === 'accepted') promptInstal = null;
  gambarIsi();
}
/* Di iframe tersandbox (pratinjau lampiran chat) membaca navigator.serviceWorker
   saja sudah melempar SecurityError — bungkus try/catch, gagal diam saja,
   aplikasi tetap jalan tanpa offline di konteks itu. */
try {
  if (window.isSecureContext && location.protocol.startsWith('http') && navigator.serviceWorker) {
    /* Pembaruan otomatis: halaman yang sudah termuat memakai JS/CSS lama dari
       cache, jadi saat SW baru mengambil alih (controllerchange) halaman dimuat
       ulang SEKALI supaya versi baru benar-benar tampil — tanpa pengguna
       menghapus cache manual. Penjaga waktu mencegah loop muat ulang, dan
       pemasangan pertama (belum ada controller) tidak memicu muat ulang. */
    const adaControllerLama = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!adaControllerLama) return;
      try {
        const terakhir = +(sessionStorage.getItem('mtk-reload-update') || 0);
        if (Date.now() - terakhir < 15000) return;
        sessionStorage.setItem('mtk-reload-update', String(Date.now()));
      } catch (e) { /* tanpa sessionStorage tetap muat ulang sekali ini */ }
      location.reload();
    });
    window.addEventListener('load', () => {
      try {
        /* updateViaCache:'none' — pemeriksaan sw.js tidak boleh memakai HTTP
           cache (GitHub Pages max-age=600 membuat versi baru terlambat
           ketahuan). update() dipanggil saat dibuka dan saat aplikasi
           kembali ke depan. */
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
          .then(reg => {
            const periksa = () => { try { reg.update(); } catch (e) {} };
            periksa();
            document.addEventListener('visibilitychange', () => {
              if (document.visibilityState === 'visible') periksa();
            });
          })
          .catch(() => {});
      } catch (e) {}
    });
  }
} catch (e) { /* konteks tersandbox: lewati PWA */ }
