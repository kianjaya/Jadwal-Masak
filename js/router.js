/* router.js — router hash instan: skeleton hanya bila > 90 ms · penjaga seq · segarkan diam (gulir tetap)
   · konten dirakit di elemen terpisah lalu ditukar sekali · state per halaman di HST. */
var Halaman = {}, HST = {};
function delegasi(el, peta) {
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-a]'); if (!t || !el.contains(t)) return;
    var f = peta[t.dataset.a]; if (f) { e.preventDefault(); f(t, e); }
  });
}
var KERANGKA = '<div class="kerangka"><i class="t"></i><i></i><i></i><i></i></div>';
var Router = {
  seq: 0, id: '', q: {}, tampil: false,
  parse: function () {
    var h = (location.hash || '#/beranda').slice(2), p = h.split('?'), q = {};
    (p[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[kv[0]] = decodeURIComponent(kv[1] || ''); });
    return { id: Halaman[p[0]] ? p[0] : 'beranda', q: q };
  },
  aktif: function () { return Halaman[this.id]; },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var r = this.parse(), id = r.id, d = Halaman[id], seq = ++this.seq, isi = document.getElementById('isi'), pindah = id !== this.id;
    this.id = id; this.q = r.q;
    Shell.tandaiNav(d.nav || id); Shell.judul(d);
    var el = document.createElement('section'); el.className = 'isi-hal' + (opsi.diam ? '' : ' masuk');
    var ctx = { el: el, q: r.q, id: id, basi: function () { return seq !== Router.seq; }, aksi: function (peta) { delegasi(el, peta); }, nanti: function (fn) { requestAnimationFrame(function () { if (!ctx.basi()) fn(); }); } };
    var terpasang = false, tunda = opsi.diam ? null : setTimeout(function () { if (!ctx.basi() && !terpasang) isi.innerHTML = KERANGKA; }, 90);
    return Promise.resolve().then(function () { return d.render(ctx); }).then(function () {
      terpasang = true; clearTimeout(tunda); if (ctx.basi()) return;
      var gulir = opsi.diam ? window.scrollY : 0;
      isi.replaceChildren(el); isi.classList.remove('redup'); window.scrollTo(0, gulir);
      if (d.sesudahRender) d.sesudahRender(ctx);
    }).catch(function (er) {
      terpasang = true; clearTimeout(tunda); if (ctx.basi()) return;
      isi.classList.remove('redup');
      if (er && er.code === 'AUTH_REQUIRED') return;
      isi.innerHTML = '<div class="kosong">' + ik('alert') + '<p>' + esc(er && er.message ? er.message : 'Halaman gagal dimuat.') + '</p><button class="btn hijau" style="max-width:260px" id="ulangi">' + ik('refresh', 's') + ' Coba Lagi</button></div>';
      document.getElementById('ulangi').onclick = function () { Router.tampilkan(); };
      console.error(er);
    });
  },
  /* Setelah tulis: isi lama meredup (bukan dikosongkan), lalu dirender dari cache yang sudah baru */
  muatUlang: function () { document.getElementById('isi').classList.add('redup'); return this.tampilkan({ diam: true }); },
  segarkanDiam: debounce(function () { var isi = document.getElementById('isi'); if (isi.classList.contains('redup') || Lapis.tumpuk.length) return; Router.tampilkan({ diam: true }); }, 120)
};
window.addEventListener('hashchange', function () { if (Sesi.me) Router.tampilkan(); });

/* Pembantu untuk halaman: tulis lalu segarkan halaman aktif dalam SATU panggilan (_sesudah) */
function tulisSegarkan(aksi, payload, o) {
  o = o || {};
  var d = Router.aktif(), sesudah = (o.sesudah || (d && d.muat ? d.muat(Router.q) : [])).slice(0, 5);
  sesudah.unshift(['auth.boot', {}]);
  return T(aksi, payload, { sesudah: sesudah }).then(function (r) { Shell.segarkanBadge(); if (!o.tanpaRender) Router.muatUlang(); return r; });
}

/* Pembaruan optimis: ubah cache lokal → tampil seketika (tanpa meredupkan) → kirim ke server → gambar ulang HANYA bila jawaban server berbeda.
   Bila gagal: ambil ulang data yang benar dan beri tahu pengguna. */
function patchCache(aksi, payload, fn) { var e = Data.c[Data.kunci(aksi, payload)]; if (e) { try { fn(e.d); e.h = hashData(e.d); } catch (x) { } } }
function optimis(aksi, payload, mutasi, pesanOk) {
  try { mutasi(); } catch (e) { }
  Router.tampilkan({ diam: true });
  return tulisSegarkan(aksi, payload, { tanpaRender: true }).then(function (r) { if (!Data.sama) Router.tampilkan({ diam: true }); if (pesanOk) Toast.ok(pesanOk); return r; }, function (er) {
    Object.keys(Data.c).forEach(function (k) { Data.c[k].basi = true; Data.c[k].tulis = true; });
    Toast.salah(er.message); Router.muatUlang(); throw er;
  });
}
function daftarMenuCache() { var e = Data.c[Data.kunci('menu.list', {})]; return e ? e.d : null; }
function infoMenu(id) { var d = daftarMenuCache(); return d ? (d.menus.filter(function (m) { return m.id === id; })[0] || null) : null; }
function ringkasMenu(m) { return { id: m.id, nama: m.nama, kategori: m.kategori, biaya: m.biaya }; }
function totalBiaya(h) { return (h.menu ? h.menu.biaya : 0) + h.tambahan.reduce(function (a, x) { return a + x.biaya; }, 0); }
/* Ubah satu hari di semua cache yang memuatnya (jadwal.rentang & beranda.data) */
function patchHari(tanggal, fn) {
  Object.keys(Data.c).forEach(function (k) {
    var e = Data.c[k];
    if (k.indexOf('jadwal.rentang|') === 0) { e.d.hari.forEach(function (h) { if (h.tanggal === tanggal) fn(h); }); e.h = hashData(e.d); }
    else if (k.indexOf('beranda.data|') === 0) { [e.d.hariIni, e.d.besokData].forEach(function (h) { if (h && h.tanggal === tanggal) fn(h); }); e.h = hashData(e.d); }
  });
}
function alergiDari(id) { var d = daftarMenuCache(); return (d && d.alergi[id]) || []; }
function lokalGanti(tanggal, m) { patchHari(tanggal, function (h) { h.menu = ringkasMenu(m); h.status = 'diganti'; h.alergi = alergiDari(m.id); h.biaya = totalBiaya(h); }); }
function lokalTambah(tanggal, m) {
  patchHari(tanggal, function (h) {
    if (!h.menu) { h.menu = ringkasMenu(m); h.status = 'direncanakan'; h.alergi = alergiDari(m.id); }
    else h.tambahan.push({ id: tanggal + '~' + m.id, menuId: m.id, nama: m.nama, kategori: m.kategori, biaya: m.biaya, status: 'direncanakan', alergi: alergiDari(m.id) });
    h.biaya = totalBiaya(h);
  });
}
function lokalHapusUtama(tanggal) {
  patchHari(tanggal, function (h) {
    if (h.tambahan.length) {
      var naik = h.tambahan.shift();
      h.menu = { id: naik.menuId, nama: naik.nama, kategori: naik.kategori, biaya: naik.biaya };
      h.status = naik.status || 'direncanakan'; h.alergi = naik.alergi || [];
    } else {
      h.menu = null; h.status = 'kosong'; h.alergi = []; h.dimasakOleh = '';
    }
    h.biaya = totalBiaya(h);
  });
}
function lokalGantiTambahan(tanggal, rowId, m) {
  patchHari(tanggal, function (h) {
    h.tambahan = h.tambahan.map(function (x) {
      return x.id === rowId ? { id: tanggal + '~' + m.id, menuId: m.id, nama: m.nama, kategori: m.kategori, biaya: m.biaya, status: x.status || 'direncanakan', alergi: alergiDari(m.id) } : x;
    });
    h.biaya = totalBiaya(h);
  });
}
function lokalHapusTambahan(tanggal, rowId) { patchHari(tanggal, function (h) { h.tambahan = h.tambahan.filter(function (x) { return x.id !== rowId; }); h.biaya = totalBiaya(h); }); }
function lokalDimasak(tanggal, nilai) {
  patchHari(tanggal, function (h) { var st = nilai ? 'sudah dimasak' : 'direncanakan'; h.status = st; h.dimasakOleh = nilai ? Sesi.me.nama : ''; h.tambahan.forEach(function (x) { x.status = st; }); });
}
