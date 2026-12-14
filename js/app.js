/* app.js — kerangka (Shell), layar pilih nama, boot satu panggilan, PWA. */
var Shell = {
  boot: null,
  pasang: function () {
    document.getElementById('app').hidden = false; document.getElementById('layar-nama').hidden = true;
    var nav = [['beranda', 'home', 'Beranda'], ['menu', 'utensils', 'Menu'], ['jadwal', 'calendar', 'Jadwal'], ['belanja', 'cart', 'Belanja'], ['lainnya', 'more', 'Lainnya']];
    document.getElementById('nav').innerHTML = '<div class="bawah-isi">' + nav.map(function (n) { return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + ik(n[1]) + '<span>' + n[2] + '</span></a>'; }).join('') + '</div>';
  },
  tandaiNav: function (id) { document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('aktif', a.dataset.nav === id); a.setAttribute('aria-current', a.dataset.nav === id ? 'page' : 'false'); }); },
  judul: function (d) {
    var hdr = document.querySelector('.atas'), tampil = !!(d.sub || d.nav === 'beranda');
    if (hdr) hdr.hidden = !tampil;
    document.body.classList.toggle('tanpa-atas', !tampil);
    if (!tampil) return;
    var jml = this.boot ? (this.boot.badge.usulan + this.boot.badge.nilai) : 0;
    var lonceng = '<button class="btn-ikon" data-lonceng aria-label="Pemberitahuan">' + ik('bell') + (jml ? '<span class="titik">' + jml + '</span>' : '') + '</button>';
    document.getElementById('atas-isi').innerHTML = d.sub ?
      '<button class="btn-ikon" data-kembali aria-label="Kembali">' + ik('back') + '</button><h1>' + esc(d.judul) + '</h1>' :
      '<span class="logo">' + ik('utensils', 'b') + '</span><h1>Jadwal Masak Keluarga</h1>' + lonceng;
  },
  segarkanBadge: function () { Q('auth.boot', {}).then(function (b) { Shell.terapkanBoot(b, true); }).catch(function () { }); },
  terapkanBoot: function (b, tanpaRender) { this.boot = b; Sesi.simpanBoot(b); if (Sesi.me) { Sesi.me.nama = b.me.nama; Sesi.me.peran = b.me.peran; } var d = Router.aktif(); if (d) this.judul(d); },
  putus: function (ya) { var e = document.getElementById('putus'); if (e) e.hidden = !ya; },
  prefetchNav: function (segera) {
    /* Hangatkan SELURUH halaman (4 tab utama + 8 subhalaman Lainnya) dalam 1 batch latar (≤ 12 aksi)
       sehingga pindah ke Preferensi, Rating, Statistik, Catatan, dll. tampil 0 ms tanpa skeleton. */
    var l = [];
    ['beranda', 'menu', 'jadwal', 'belanja', 'pref', 'rating', 'statistik', 'khusus', 'anggaran', 'anggota', 'pengaturan', 'log'].forEach(function (id) {
      var d = Halaman[id]; if (d && d.muat) l = l.concat(d.muat({}));
    });
    // Deduplikasi kunci agar 1 batch cukup untuk semuanya
    var unik = [], ada = {};
    l.forEach(function (x) { var k = Data.kunci(x[0], x[1]); if (!ada[k]) { ada[k] = 1; unik.push(x); } });
    Data.prefetch(unik, !!segera);
  },
  prefetchTerdampak: function () {
    /* Setelah aksi tulis: segarkan kembali semua cache yang terdampak (bukan hanya 4 tab utama) dalam 1 batch latar */
    var l = [];
    Object.keys(Data.c).forEach(function (k) {
      if (Data.c[k] && Data.c[k].tulis) {
        var i = k.indexOf('|');
        try { l.push([k.slice(0, i), JSON.parse(k.slice(i + 1) || '{}')]); } catch (e) { }
      }
    });
    if (l.length) Data.prefetch(l, true);
  },
  lonceng: function () {
    var b = (this.boot && this.boot.badge) || { usulan: 0, nilai: 0 };
    var o = Lapis.buka('<div class="kepala"><h2>Pemberitahuan</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom rapat">' +
      (b.usulan ? '<a class="kartu klik baris" href="#/beranda" data-tutup style="text-decoration:none;color:inherit">' + ik('send') + '<span class="rata">' + b.usulan + ' usulan ganti menu menunggu keputusan</span>' + ik('chev-r') + '</a>' : '') +
      (b.nilai ? '<a class="kartu klik baris" href="#/rating" data-tutup style="text-decoration:none;color:inherit">' + ik('star') + '<span class="rata">' + b.nilai + ' masakan belum Anda beri bintang</span>' + ik('chev-r') + '</a>' : '') +
      (!b.usulan && !b.nilai ? '<div class="kosong">' + ik('check-circle') + '<p>Tidak ada pemberitahuan baru.</p></div>' : '') + '</div>');
  }
};
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-kembali]')) { if (history.length > 1 && document.referrer.indexOf(location.host) >= 0 || history.length > 2) history.back(); else location.hash = '#/lainnya'; }
  if (e.target.closest('[data-lonceng]')) Shell.lonceng();
});

var App = {
  instalasi: null,
  mulai: function () {
    if (!CFG.GAS_URL) { document.getElementById('layar-nama').hidden = false; document.getElementById('layar-nama').innerHTML = '<div class="layar-nama"><div class="logo-besar">' + ik('utensils') + '</div><h1 class="judul">Hampir siap</h1><div class="waspada">' + ik('alert') + '<span>Alamat server belum diisi. Buka berkas <code>js/config.js</code> lalu isi <code>GAS_URL</code> dengan URL Web App (berakhiran /exec).</span></div></div>'; return; }
    API.hangatkan('app');
    if (Sesi.muat()) {
      var b = Sesi.bootTersimpan(); Shell.pasang();
      if (b) {
        Shell.boot = b; Data.pulihkanSesi(); if (!location.hash) location.hash = '#/beranda'; Router.tampilkan();      // 0 menunggu: gambar dari simpanan, segarkan diam-diam
        // Lewat Data._jaringan agar otomatis tergabung dalam 1 batch bersama data halaman (bukan 2 POST terpisah)
        Data._jaringan('auth.boot', {}, Data.kunci('auth.boot', {}), true).then(function (nb) { if (nb && hashData(nb) !== hashData(b)) Shell.terapkanBoot(nb); }).catch(function () { }).then(function () { Shell.prefetchNav(true); });
      } else {
        API.panggil('auth.boot', {}).then(function (nb) { Shell.terapkanBoot(nb); if (!location.hash) location.hash = '#/beranda'; Router.tampilkan(); Shell.prefetchNav(true); }).catch(function (er) { if (er.code !== 'AUTH_REQUIRED') document.getElementById('isi').innerHTML = '<div class="kosong">' + ik('alert') + '<p>' + esc(er.message) + '</p><button class="btn hijau" style="max-width:260px" onclick="location.reload()">Coba Lagi</button></div>'; });
      }
    } else this.layarNama();
  },
  layarNama: function () {
    var el = document.getElementById('layar-nama'); document.getElementById('app').hidden = true; el.hidden = false; Shell.boot = null; Router.id = '';
    var gambar = function (daftar) {
      el.innerHTML = '<div class="layar-nama"><div class="logo-besar">' + ik('utensils') + '</div><div><h1 class="judul">Siapa Anda?</h1><p class="sub">Pilih nama Anda untuk mulai melihat jadwal masak keluarga.</p></div>' +
        '<div class="kolom rapat" id="ln-daftar">' + (daftar ? daftar.map(function (a, i) { return '<button class="nama-btn" data-id="' + a.id + '"><span class="avatar' + (i % 2 ? ' o' : '') + '">' + esc(a.nama.charAt(0).toUpperCase()) + '</span><span>' + esc(a.nama) + '</span></button>'; }).join('') : KERANGKA) + '</div>' +
        '<form id="ln-f" hidden novalidate class="kolom rapat"><div class="isian"><label for="ln-nama">Nama panggilan Anda</label><input type="text" id="ln-nama" name="nama" maxlength="30" autocomplete="off"></div><div class="isian"><label for="ln-email">Email / Gmail <span class="harga">(opsional)</span></label><input type="email" id="ln-email" name="email" inputmode="email" autocomplete="off" placeholder="nama@gmail.com"></div><div class="isian"><label for="ln-wa">Nomor WhatsApp <span class="harga">(opsional)</span></label><input type="tel" id="ln-wa" name="wa" inputmode="tel" autocomplete="off" placeholder="081234567890"></div><p class="kecil-teks" style="margin:0">Isi email atau WhatsApp agar menu hari ini dikirim otomatis setiap pagi. Bisa diisi nanti.</p><div class="dua"><button type="button" class="btn luar" id="ln-batal">Batal</button><button type="submit" class="btn hijau" id="ln-ok">Masuk</button></div></form>' +
        '<button class="btn luar" id="ln-tambah">' + ik('plus', 's') + ' Tambah anggota keluarga</button><p class="harga" style="text-align:center">Pilihan ini diingat di ponsel ini, jadi Anda tidak perlu memilih lagi.</p></div>';
    };
    var tangkap = function () {
      el.querySelector('#ln-daftar').addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (b) App.masuk(b.dataset.id, b); });
      el.querySelector('#ln-tambah').onclick = function () { el.querySelector('#ln-f').hidden = false; el.querySelector('#ln-tambah').hidden = true; el.querySelector('#ln-nama').focus(); };
      el.querySelector('#ln-batal').onclick = function () { el.querySelector('#ln-f').hidden = true; el.querySelector('#ln-tambah').hidden = false; };
      var f = el.querySelector('#ln-f'); f.addEventListener('submit', function (e) {
        e.preventDefault(); bersihGalat(f);
        sibuk(f.querySelector('#ln-ok'), function () { return T('anggota.gabung', { nama: f.nama.value, email: f.email.value, wa: f.wa.value }, { lengkap: true, sesudah: [['auth.boot', {}]].concat(Halaman.beranda.muat()) }); }).then(function (res) { App.selesaiMasuk(res); }, function (er) { tampilGalat(er, f); });
      });
    };
    var simpan = null; try { simpan = JSON.parse(localStorage.getItem('jmk_pilihan') || 'null'); } catch (e) { }
    gambar(simpan); tangkap();
    API.panggil('anggota.pilihan', {}).then(function (d) { try { localStorage.setItem('jmk_pilihan', JSON.stringify(d)); } catch (e) { } if (JSON.stringify(d) !== JSON.stringify(simpan)) { gambar(d); tangkap(); } }, function (er) { el.querySelector('#ln-daftar').innerHTML = '<div class="waspada" role="alert">' + ik('alert') + '<span>' + esc(er.message) + ' Periksa internet lalu muat ulang.</span></div>'; });
  },
  /* Login 1 panggilan: pilih nama → token + boot + data Beranda sekaligus */
  masuk: function (id, btn) {
    Data.hapusSemua();
    sibuk(btn, function () { return T('auth.masuk', { anggotaId: id }, { lengkap: true, sesudah: [['auth.boot', {}]].concat(Halaman.beranda.muat()) }); }, 'Masuk…').then(function (res) { App.selesaiMasuk(res); }, function (er) { Toast.salah(er.message); });
  },
  selesaiMasuk: function (res) {
    Sesi.simpan(res.data.token, res.data.me);
    var boot = res.sesudah && res.sesudah[0];
    var lanjut = function (b) { Shell.pasang(); Shell.terapkanBoot(b); location.hash = '#/beranda'; Router.tampilkan(); Shell.prefetchNav(true); };
    if (boot && boot.ok) lanjut(boot.data); else API.panggil('auth.boot', {}).then(lanjut);
  },
  pasang: function () {
    if (App.instalasi) { App.instalasi.prompt(); return; }
    Lapis.buka('<div class="kepala"><h2>Pasang di Layar Utama</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom"><div class="kartu"><b>Android (Chrome)</b><p>Sentuh menu <b>⋮</b> di pojok atas → <b>Tambahkan ke layar utama</b> → <b>Pasang</b>.</p></div><div class="kartu"><b>iPhone (Safari)</b><p>Sentuh tombol <b>Bagikan</b> (kotak dengan panah) → <b>Tambah ke Layar Utama</b>.</p></div><p class="harga">Setelah terpasang, aplikasi terbuka seperti aplikasi biasa dan lebih cepat.</p></div>');
  }
};
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); App.instalasi = e; });
window.addEventListener('online', function () { Shell.putus(false); Router.segarkanDiam(); });
window.addEventListener('offline', function () { Shell.putus(true); });
/* Prefetch per niat global (gas-scale-turbo2 §4.4): mulai ambil data 100–300 ms sebelum klik pada semua tautan #/ */
var _niat = {};
['pointerdown', 'touchstart', 'mouseover', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    if (!Sesi.me) return;
    var a = e.target && e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
    var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Halaman[id];
    if (!d || !d.muat || Date.now() - (_niat[id] || 0) < 30000) return;
    _niat[id] = Date.now(); Data.prefetch(d.muat({}), true);
  }, { passive: true });
});
var _terakhirAktif = Date.now();
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { _terakhirAktif = Date.now(); return; }
  if (Sesi.me && Date.now() - _terakhirAktif > 30000) { API.hangatkan('app'); Router.segarkanDiam(); }
});
if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
App.mulai();
