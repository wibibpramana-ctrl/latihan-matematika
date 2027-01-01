/* ============================================================
   Kalkulator melayang: tombol 🧮 hanya di halaman yang
   mengandung soal (layar soal Latihan/Ujian/Tryout, layar
   pembahasan latihan, pop-up pembahasan hasil). Ketuk tombol
   membuka pop-up kalkulator di atas halaman — bukan menu baru.
   Hitungan memakai parser ekspresi sendiri, tanpa eval.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- aturan tampil ---------- */
  // layar: null=peta/tab, 'mode', 'soal', 'bahas', 'hasil'
  // popupAktif: null | 'keluar' | 'kirim' | indeks pembahasan hasil
  function kalkulatorTampil(layar, popupAktif) {
    if (popupAktif === 'keluar' || popupAktif === 'kirim') return false;
    if (layar === 'soal' || layar === 'bahas') return true;
    if (layar === 'hasil' && typeof popupAktif === 'number') return true;
    return false;
  }

  /* ---------- parser ekspresi (tanpa eval) ---------- */
  function tokenisasi(teks) {
    const token = [];
    let i = 0;
    const s = String(teks).replace(/\s+/g, '');
    while (i < s.length) {
      const c = s[i];
      if (/[0-9]/.test(c) || ((c === ',' || c === '.') && /[0-9]/.test(s[i + 1] || ''))) {
        let j = i, sudahKoma = false;
        while (j < s.length && (/[0-9]/.test(s[j]) || ((s[j] === ',' || s[j] === '.') && !sudahKoma))) {
          if (s[j] === ',' || s[j] === '.') sudahKoma = true;
          j++;
        }
        token.push({ jenis: 'angka', nilai: parseFloat(s.slice(i, j).replace(',', '.')) });
        i = j;
      } else if ('+-−×÷*/()√%^'.includes(c)) {
        const peta = { '−': '-', '×': '*', '÷': '/' };
        token.push({ jenis: peta[c] || c });
        i++;
      } else if (c === '²') {
        token.push({ jenis: '^' }, { jenis: 'angka', nilai: 2 });
        i++;
      } else {
        throw new Error('Ada tanda yang tidak dikenal. Periksa lagi hitungannya ya 🌱');
      }
    }
    return token;
  }

  function nilaiToken(token) {
    let pos = 0;
    const intip = () => token[pos];
    const ambil = () => token[pos++];
    const galat = () => { throw new Error('Hitungannya belum lengkap. Periksa lagi ya 🌱'); };

    function ekspresi() {
      let v = suku();
      while (intip() && (intip().jenis === '+' || intip().jenis === '-')) {
        const op = ambil().jenis, kanan = suku();
        v = op === '+' ? v + kanan : v - kanan;
      }
      return v;
    }
    function suku() {
      let v = faktor();
      for (;;) {
        const t = intip();
        if (t && (t.jenis === '*' || t.jenis === '/')) {
          ambil();
          const kanan = faktor();
          if (t.jenis === '/') {
            if (kanan === 0) throw new Error('Tidak bisa dibagi nol ya 🌱 Coba angka pembagi lain.');
            v = v / kanan;
          } else v = v * kanan;
        } else if (t && (t.jenis === 'angka' || t.jenis === '(' || t.jenis === '√')) {
          v = v * faktor(); // kali implisit: 2(3+4), 3√9
        } else return v;
      }
    }
    function faktor() {
      const dasar = unary();
      if (intip() && intip().jenis === '^') {
        ambil();
        return Math.pow(dasar, faktor());
      }
      return dasar;
    }
    function unary() {
      const t = intip();
      if (t && t.jenis === '-') { ambil(); return -unary(); }
      if (t && t.jenis === '+') { ambil(); return unary(); }
      if (t && t.jenis === '√') {
        ambil();
        const v = unary();
        if (v < 0) throw new Error('Akar dari angka negatif tidak ada hasilnya 🌱');
        return Math.sqrt(v);
      }
      return postfix();
    }
    function postfix() {
      let v = primer();
      while (intip() && intip().jenis === '%') { ambil(); v = v / 100; }
      return v;
    }
    function primer() {
      const t = ambil();
      if (!t) galat();
      if (t.jenis === 'angka') return t.nilai;
      if (t.jenis === '(') {
        const v = ekspresi();
        if (!intip() || intip().jenis !== ')') galat();
        ambil();
        return v;
      }
      galat();
    }
    const hasil = ekspresi();
    if (pos < token.length) galat();
    return hasil;
  }

  /* Format Indonesia: ribuan titik, desimal koma, maks 10 desimal. */
  function formatAngka(n) {
    if (!isFinite(n)) return null;
    const bulat = parseFloat(n.toFixed(10));
    const negatif = bulat < 0 || Object.is(bulat, -0);
    const mutlak = Math.abs(bulat);
    let teks;
    if (mutlak !== 0 && (mutlak >= 1e15 || mutlak < 1e-10)) {
      teks = mutlak.toExponential(6).replace('.', ',').replace(/,?0+e/, 'e');
    } else {
      const [utuh, desimal] = mutlak.toFixed(10).split('.');
      const grup = utuh.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      const sisa = (desimal || '').replace(/0+$/, '');
      teks = sisa ? grup + ',' + sisa : grup;
    }
    return (negatif && bulat !== 0 ? '−' : '') + teks;
  }

  function hitungEkspresi(teks) {
    try {
      if (!String(teks).trim()) return { ok: false, pesan: 'Ketik hitungannya dulu ya 🌱' };
      const nilai = nilaiToken(tokenisasi(teks));
      const hasil = formatAngka(nilai);
      if (hasil === null) return { ok: false, pesan: 'Hasilnya terlalu besar untuk ditampilkan 🌱' };
      return { ok: true, nilai, teks: hasil };
    } catch (e) {
      return { ok: false, pesan: e.message };
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { kalkulatorTampil, hitungEkspresi, formatAngka };
  }
  if (typeof document === 'undefined') return;

  /* ---------- antarmuka: tombol melayang + pop-up ---------- */
  let ekspresiKini = '';
  let baruSelesai = false;   // habis menekan =
  let kunciSesi = null;      // penanda sesi soal; ganti sesi = ingatan bersih

  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.className = 'tombol-kalkulator';
  tombol.setAttribute('aria-label', 'Buka kalkulator');
  tombol.textContent = '🧮';
  tombol.style.display = 'none';

  const latar = document.createElement('div');
  latar.className = 'kalkulator-latar';
  latar.style.display = 'none';
  latar.innerHTML = `
    <div class="kalkulator-kotak" role="dialog" aria-modal="true" aria-label="Kalkulator">
      <button type="button" class="kalkulator-x" aria-label="Tutup kalkulator">✕</button>
      <div class="kalkulator-layar">
        <div class="kalkulator-ekspresi" id="kalkEkspresi">0</div>
        <div class="kalkulator-pratinjau" id="kalkPratinjau"></div>
      </div>
      <div class="kalkulator-tombol"></div>
    </div>`;

  const TOMBOL = [
    ['C', 'bersih'], ['(', '('], [')', ')'], ['%', '%'], ['÷', '÷'],
    ['7', '7'], ['8', '8'], ['9', '9'], ['×', '×'], ['√', '√'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['−', '−'], ['x²', '²'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+'], ['±', '±'],
    ['⌫', 'hapus'], ['0', '0'], [',', ','], ['=', 'sama']
  ];
  const wadahTombol = latar.querySelector('.kalkulator-tombol');
  TOMBOL.forEach(([label, aksi]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.dataset.aksi = aksi;
    if (aksi === 'sama') b.className = 'kalk-sama';
    else if ('÷×−+'.includes(aksi)) b.className = 'kalk-operator';
    else if (['bersih', 'hapus', '(', ')', '%', '√', '²', '±'].includes(aksi)) b.className = 'kalk-fungsi';
    b.addEventListener('click', () => tekan(aksi));
    wadahTombol.appendChild(b);
  });

  function gambarLayar(pesan) {
    const elE = document.getElementById('kalkEkspresi');
    const elP = document.getElementById('kalkPratinjau');
    elE.textContent = ekspresiKini || '0';
    if (pesan) { elP.textContent = pesan; elP.classList.add('galat'); return; }
    elP.classList.remove('galat');
    if (!ekspresiKini || baruSelesai) { elP.textContent = ''; return; }
    const h = hitungEkspresi(ekspresiKini);
    elP.textContent = h.ok ? '= ' + h.teks : '';
  }

  function tekan(aksi) {
    if (aksi === 'bersih') { ekspresiKini = ''; baruSelesai = false; }
    else if (aksi === 'hapus') { ekspresiKini = ekspresiKini.slice(0, -1); baruSelesai = false; }
    else if (aksi === 'sama') {
      const h = hitungEkspresi(ekspresiKini);
      if (!h.ok) { gambarLayar(h.pesan); return; }
      ekspresiKini = h.teks.replace(/\./g, ''); // hasil tanpa pemisah ribuan, siap dilanjut
      baruSelesai = true;
      gambarLayar();
      document.getElementById('kalkPratinjau').textContent = '= ' + h.teks;
      return;
    } else if (aksi === '±') {
      baruSelesai = false;
      const cocok = ekspresiKini.match(/^(.*?)(−?)([0-9]+(?:,[0-9]*)?)$/);
      if (cocok && cocok[3]) ekspresiKini = cocok[1] + (cocok[2] ? '' : '−') + cocok[3];
      else if (ekspresiKini) ekspresiKini = '−(' + ekspresiKini + ')';
      else ekspresiKini = '−';
    } else {
      const operator = '÷×−+%²)'.includes(aksi);
      if (baruSelesai && !operator) ekspresiKini = ''; // angka baru sesudah =
      baruSelesai = false;
      ekspresiKini += aksi;
    }
    gambarLayar();
  }

  function bukaKalkulator() {
    latar.style.display = '';
    gambarLayar();
  }
  function tutupKalkulator() { latar.style.display = 'none'; }
  tombol.addEventListener('click', bukaKalkulator);
  latar.querySelector('.kalkulator-x').addEventListener('click', tutupKalkulator);
  latar.addEventListener('click', e => { if (e.target === latar) tutupKalkulator(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && latar.style.display !== 'none') tutupKalkulator();
  });

  /* Tampil/sembunyi mengikuti layar aplikasi; ingatan angka
     bertahan selama sesi soal yang sama, bersih di sesi baru. */
  function perbaruiKalkulator() {
    let tampil = false;
    try {
      tampil = kalkulatorTampil(
        typeof layar !== 'undefined' ? layar : null,
        typeof popupAktif !== 'undefined' ? popupAktif : null);
      const S = (typeof pengguna !== 'undefined' && pengguna) ? pengguna.S : null;
      if (S) {
        const kunci = S.seed + '-' + S.mulai;
        if (kunciSesi !== null && kunciSesi !== kunci) { ekspresiKini = ''; baruSelesai = false; }
        kunciSesi = kunci;
      }
    } catch (e) { tampil = false; }
    tombol.style.display = tampil ? '' : 'none';
    if (!tampil) tutupKalkulator();
  }

  document.body.appendChild(tombol);
  document.body.appendChild(latar);
  if (typeof gambarIsi === 'function') {
    const gambarAsli = gambarIsi;
    gambarIsi = function () { gambarAsli(); perbaruiKalkulator(); };
  }
  perbaruiKalkulator();
})();
