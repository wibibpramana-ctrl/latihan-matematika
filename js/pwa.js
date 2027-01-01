/* ---------- PWA: instal + offline ---------- */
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
  if (sudahTerinstal()) return '<p class="catatan-profil">✓ Aplikasi sudah terinstal di HP ini dan bisa dibuka offline.</p>';
  return `<button class="tombol-instal" onclick="pasangAplikasi()">📲 Instal Aplikasi</button>
    <p class="catatan-profil">Instal supaya bisa dibuka dari layar utama dan jalan offline. Bila tombol tidak memunculkan jendela instal: di Chrome Android ketuk menu ⋮ lalu pilih "Instal aplikasi" / "Tambahkan ke layar utama".</p>`;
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
    window.addEventListener('load', () => {
      try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
    });
  }
} catch (e) { /* konteks tersandbox: lewati PWA */ }
