/* ui.js — pembantu tampilan: escape HTML, format Indonesia, toast, sheet, dialog konfirmasi. */
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rp(n) { return 'Rp ' + String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function rpRingkas(n) { n = +n || 0; return n >= 1000 ? 'Rp ' + Math.round(n / 1000) + 'rb' : 'Rp ' + n; }
function utc(s) { var a = s.split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])); }
function strTgl(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
function tambahHari(s, n) { var d = utc(s); d.setUTCDate(d.getUTCDate() + n); return strTgl(d); }
function awalMinggu(s) { var d = utc(s); return tambahHari(s, -((d.getUTCDay() + 6) % 7)); }
function namaHari(s) { return HARI[utc(s).getUTCDay()]; }
function tglPendek(s) { var d = utc(s), m = BULAN[d.getUTCMonth()]; return HARI[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + (['Mei', 'Juni', 'Juli'].indexOf(m) >= 0 ? m : m.slice(0, 3)); }
function tglMedium(s) { var d = utc(s); return HARI[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + BULAN[d.getUTCMonth()]; }
function tglPanjang(s) { var d = utc(s); return tglMedium(s) + ' ' + d.getUTCFullYear(); }
function tglRingkas(s) { var d = utc(s); return d.getUTCDate() + ' ' + BULAN[d.getUTCMonth()].slice(0, 3); }
function sapaan() { var j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; }
function hariIniLokal() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function bintangHtml(r) { return r > 0 ? '<span class="bintang">' + ik('star') + (Math.round(r * 10) / 10).toFixed(1) + '</span>' : ''; }
function chipKat(k) { return '<span class="chip ' + esc(k) + '">' + esc(k) + '</span>'; }
var STATUS_TEKS = { 'direncanakan': 'Direncanakan', 'sudah dimasak': 'Sudah Dimasak', 'diganti': 'Diganti', 'libur': 'Hari Khusus / Libur', 'kosong': 'Belum ada menu' };

/* Toast singkat */
var Toast = {
  tampil: function (pesan, salah) {
    var w = document.getElementById('toast'), e = document.createElement('div');
    e.className = 'toast' + (salah ? ' salah' : ''); e.setAttribute('role', salah ? 'alert' : 'status');
    e.innerHTML = ik(salah ? 'alert' : 'check-circle', 's') + '<span>' + esc(pesan) + '</span>'; w.appendChild(e);
    setTimeout(function () { e.style.transition = 'opacity .3s'; e.style.opacity = 0; setTimeout(function () { e.remove(); }, 300); }, salah ? 4200 : 2200);
  },
  ok: function (m) { this.tampil(m || 'Berhasil disimpan', false); }, salah: function (m) { this.tampil(m || 'Terjadi kesalahan.', true); }
};

/* Sheet / dialog */
var Lapis = {
  tumpuk: [],
  buka: function (html, o) {
    o = o || {};
    var l = document.createElement('div'); l.className = 'lapis' + (o.dialog ? ' dialog' : '');
    l.innerHTML = '<div class="sheet' + (o.penuh ? ' penuh' : '') + (o.tinggi ? ' tinggi' : '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    var obj = { el: l, sheet: l.firstChild, tutup: function () { l.remove(); Lapis.tumpuk = Lapis.tumpuk.filter(function (x) { return x !== obj; }); if (!Lapis.tumpuk.length) document.body.style.overflow = ''; if (o.saatTutup) o.saatTutup(); } };
    l.addEventListener('mousedown', function (e) { if (e.target === l && !o.kunci) obj.tutup(); });
    l.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) obj.tutup(); });
    document.getElementById('lapisan').appendChild(l); Lapis.tumpuk.push(obj); document.body.style.overflow = 'hidden';
    var f = l.querySelector('[autofocus]'); if (f) setTimeout(function () { f.focus(); }, 60);
    return obj;
  },
  tutupAtas: function () { var t = Lapis.tumpuk[Lapis.tumpuk.length - 1]; if (t) t.tutup(); }
};
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') Lapis.tutupAtas(); });
function konfirmasi(o) {
  return new Promise(function (ok) {
    var selesai = false, l = Lapis.buka('<h2 class="nama" style="margin-bottom:8px">' + esc(o.judul) + '</h2><p style="margin-bottom:20px">' + esc(o.pesan || '') + '</p><div class="kolom rapat"><button class="btn ' + (o.bahaya ? 'bahaya' : 'hijau') + '" data-ya>' + esc(o.ya || 'Ya') + '</button><button class="btn luar" data-tutup>Batal</button></div>', { dialog: true, saatTutup: function () { if (!selesai) { selesai = true; ok(false); } } });
    l.el.querySelector('[data-ya]').addEventListener('click', function () { selesai = true; l.tutup(); ok(true); });
  });
}
/* Tombol dengan pemutar selama tugas berjalan; mengembalikan hasil tugas */
function sibuk(btn, tugas, teks) {
  var asli = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="putar"></span><span>' + (teks || 'Menyimpan…') + '</span>';
  return Promise.resolve().then(tugas).then(function (r) { btn.disabled = false; btn.innerHTML = asli; return r; }, function (e) { btn.disabled = false; btn.innerHTML = asli; throw e; });
}
function tampilGalat(er, form) {
  if (er && er.fields && form) {
    Object.keys(er.fields).forEach(function (k) {
      var inp = form.querySelector('[name="' + k + '"]'); if (!inp) return; inp.classList.add('salah');
      var p = document.createElement('div'); p.className = 'pesan-salah'; p.textContent = er.fields[k]; inp.parentNode.appendChild(p);
    });
  }
  Toast.salah(er && er.message ? er.message : 'Terjadi kesalahan.');
}
function bersihGalat(form) { form.querySelectorAll('.pesan-salah').forEach(function (e) { e.remove(); }); form.querySelectorAll('.salah').forEach(function (e) { e.classList.remove('salah'); }); }
