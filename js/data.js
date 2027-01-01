window.onerror = function (pesan, sumber, baris) {
  var el = document.getElementById('isi');
  if (el) el.innerHTML = '<p style="font:15px/1.5 sans-serif;padding:30px 10px">Aplikasi error: ' + pesan + ' (baris ' + baris + ')</p>';
};
