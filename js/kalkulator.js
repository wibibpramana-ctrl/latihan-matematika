(() => {
const SVG = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M8.5 7h7"/><path stroke-width="2.6" stroke-linecap="round" d="M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/></svg>';
const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; document.body.appendChild(e); return e; };
const fab = el('button', 'kalk-fab', SVG);
fab.type = 'button'; fab.setAttribute('aria-label', 'Buka kalkulator');
const tombol = (daftar) => daftar.split(' ').map(t => `<button type="button" data-t="${t}"${'÷×−+'.includes(t) ? ' class="op"' : t === '=' ? ' class="sama"' : ''}>${t}</button>`).join('');
const win = el('div', 'kalk', `<div class="kalk-kepala"><b>Kalkulator</b><button type="button" data-a="ilmiah" aria-pressed="false">Ilmiah</button><button type="button" data-a="tutup" aria-label="Tutup">✕</button></div>
<div class="kalk-layar" aria-live="polite"><div class="kalk-ekspresi"></div><output>0</output></div>
<div class="kalk-sains">${tombol('sin cos tan DEG log ln √ ^ x² π e 1/x ( )')}</div>
<div class="kalk-dasar">${tombol('C ⌫ % ÷ 7 8 9 × 4 5 6 − 1 2 3 + ± 0 , =')}</div>`);
win.hidden = true; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', 'Kalkulator');

let x = '', derajat = true, selesai = false;
const layarX = win.querySelector('.kalk-ekspresi'), out = win.querySelector('output');

// Pengurai ekspresi sendiri (tanpa eval)
function hitung(s) {
  const t = s.replace(/,/g, '.').match(/\d+(\.\d*)?(E[+-]?\d+)?|\.\d+|sin|cos|tan|log|ln|[√πe^()+−×÷%-]/g) || [];
  let i = 0;
  const sudut = v => derajat ? v * Math.PI / 180 : v;
  const fungsi = { sin: v => Math.sin(sudut(v)), cos: v => Math.cos(sudut(v)), tan: v => { const a = sudut(v); return Math.abs(Math.cos(a)) < 1e-12 ? NaN : Math.tan(a); }, log: Math.log10, ln: Math.log, '√': Math.sqrt };
  const jumlah = () => { let v = kali(); while (['+', '−', '-'].includes(t[i])) v = t[i++] === '+' ? v + kali() : v - kali(); return v; };
  const kali = () => { let v = unar(); for (;;) { if (t[i] === '×') { i++; v *= unar(); } else if (t[i] === '÷') { i++; v /= unar(); } else if (t[i] && !['+', '−', '-', ')', '^', '%'].includes(t[i])) v *= unar(); else return v; } };
  const unar = () => t[i] === '−' || t[i] === '-' ? (i++, -unar()) : pangkat();
  const pangkat = () => { let v = atom(); while (t[i] === '%') { i++; v /= 100; } return t[i] === '^' ? (i++, v ** unar()) : v; };
  const atom = () => {
    const k = t[i++];
    if (k === '(') { const v = jumlah(); if (t[i] === ')') i++; return v; }
    if (fungsi[k]) return fungsi[k](atom());
    if (k === 'π') return Math.PI;
    if (k === 'e') return Math.E;
    return k === undefined ? NaN : Number(k);
  };
  const v = jumlah();
  return i === t.length && Number.isFinite(v) ? Number(v.toPrecision(12)) : null;
}
const tulis = v => String(v).replace('.', ',').replace('e', 'E');

function tekan(k) {
  if (k === 'DEG' || k === 'RAD') { derajat = !derajat; win.querySelector('[data-t="DEG"],[data-t="RAD"]').textContent = derajat ? 'DEG' : 'RAD'; }
  else {
    if (selesai && /^([\d,πe(√]|sin|cos|tan|log|ln)$/.test(k)) x = '';
    selesai = false;
    if (k === 'C') x = '';
    else if (k === '⌫') x = x.replace(/(sin\(|cos\(|tan\(|log\(|ln\(|√\(|.)$/, '');
    else if (k === '=') { const v = hitung(x); if (v === null) { out.textContent = 'Tidak valid'; return; } layarX.textContent = x + ' ='; x = tulis(v); selesai = true; out.textContent = x; return; }
    else if (['sin', 'cos', 'tan', 'log', 'ln', '√'].includes(k)) x += k + '(';
    else if (k === 'x²') x += '^2';
    else if (k === '1/x') x = x ? `1÷(${x})` : '1÷';
    else if (k === '±') x = x ? (/^−\(.*\)$/.test(x) ? x.slice(2, -1) : `−(${x})`) : '−';
    else if ('+−×÷'.includes(k)) x = x.replace(/[+×÷]$|(?<!\()−$/, '') + k;
    else x += k;
  }
  layarX.textContent = x;
  const v = x ? hitung(x) : 0;
  out.textContent = v === null ? '…' : tulis(v);
}

function jepit(kiri, atas) {
  win.style.left = Math.max(8, Math.min(kiri, innerWidth - win.offsetWidth - 8)) + 'px';
  win.style.top = Math.max(8, Math.min(atas, innerHeight - win.offsetHeight - 8)) + 'px';
}
const posisi = () => jepit(parseFloat(win.style.left), parseFloat(win.style.top));
function buka(ya) {
  win.hidden = !ya;
  if (!ya) return;
  if (!win.style.left) jepit(innerWidth, innerHeight); else posisi();
}
fab.onclick = () => buka(win.hidden);
win.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === 'tutup') buka(false);
  else if (b.dataset.a === 'ilmiah') { b.setAttribute('aria-pressed', win.classList.toggle('ilmiah')); posisi(); }
  else tekan(b.dataset.t);
});

const kepala = win.querySelector('.kalk-kepala');
let geser = null;
kepala.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; geser = [e.clientX - win.offsetLeft, e.clientY - win.offsetTop]; kepala.setPointerCapture(e.pointerId); });
kepala.addEventListener('pointermove', e => { if (geser) jepit(e.clientX - geser[0], e.clientY - geser[1]); });
['pointerup', 'pointercancel'].forEach(n => kepala.addEventListener(n, () => geser = null));
addEventListener('resize', () => { if (!win.hidden) posisi(); });

// Hanya tampil di halaman soal (latihan dan tryout); hitungan direset saat keluar
const cek = () => { const ada = layar === 'soal'; fab.hidden = !ada; if (!ada) { buka(false); tekan('C'); } };
new MutationObserver(cek).observe(document.getElementById('isi'), { childList: true });
cek();
})();
