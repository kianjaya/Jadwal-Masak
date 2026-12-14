/* halaman-b.js — Lainnya + halaman lanjutan: Preferensi, Rating, Statistik, Hari Libur, Anggaran, Anggota, Pengaturan, Catatan. */
function sub(id, judul, o) { o.judul = judul; o.sub = true; o.nav = 'lainnya'; Halaman[id] = o; }
function bintangInput(n, key) { var s = ''; for (var i = 1; i <= 5; i++) s += '<button type="button" class="' + (i <= n ? 'on' : '') + '" data-a="bintang" data-k="' + key + '" data-n="' + i + '" aria-label="' + i + ' bintang">' + ik('star') + '</button>'; return '<div class="bintang-input" role="group" aria-label="Beri bintang">' + s + '</div>'; }
function bintangBaris(n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<span style="color:' + (i <= n ? '#F59E0B' : '#D1CBBE') + '">' + ik('star', 's' + (i <= n ? ' isi' : '')) + '</span>'; return '<span class="baris" style="gap:2px">' + s + '</span>'; }

/* ================= LAINNYA ================= */
Halaman.lainnya = {
  nav: 'lainnya',
  muat: function () { return []; },
  sesudahRender: function () { Shell.prefetchNav(true); },
  render: function (ctx) {
    var b = (Shell.boot && Shell.boot.badge) || { usulan: 0, nilai: 0 };
    var item = function (href, ikon, teks, badge) { return '<a class="menu-lain" href="' + href + '">' + ik(ikon) + '<span>' + teks + '</span>' + (badge ? '<span class="titik" style="position:static">' + badge + '</span>' : '') + ik('chev-r') + '</a>'; };
    ctx.el.innerHTML = '<div class="kolom"><h2 class="judul">Lainnya</h2><div class="kartu tanpa-pad">' +
      item('#/pref', 'heart', 'Preferensi Saya') + item('#/rating', 'star', 'Beri Rating', b.nilai) + item('#/statistik', 'chart', 'Statistik & Riwayat') + item('#/khusus', 'cal-x', 'Hari Libur & Tanggal Khusus') +
      item('#/anggaran', 'wallet', 'Anggaran') + item('#/anggota', 'users', 'Anggota Keluarga') + item('#/pengaturan', 'mail', 'Pengingat & Pengaturan') + item('#/log', 'file', 'Catatan Perubahan') + '</div>' +
      '<div class="kartu tanpa-pad"><button class="menu-lain" data-a="kontak">' + ik('mail') + '<span>Kontak Saya (Email & WhatsApp)</span>' + ik('chev-r') + '</button><button class="menu-lain" data-a="pasang">' + ik('phone') + '<span>Pasang di Layar Utama</span>' + ik('chev-r') + '</button><button class="menu-lain" data-a="ganti">' + ik('swap') + '<span>Bukan ' + esc(Sesi.me.nama) + '? Ganti nama</span>' + ik('chev-r') + '</button></div>' +
      '<p class="harga" style="text-align:center">Jadwal Masak Keluarga v' + esc(API.versiServer || '1.0.0') + '</p></div>';
    ctx.aksi({
      ganti: function () { konfirmasi({ judul: 'Ganti nama?', pesan: 'Anda akan diminta memilih nama lagi di ponsel ini.', ya: 'Ya, Ganti' }).then(function (y) { if (y) Sesi.keluar(); }); },
      pasang: function () { App.pasang(); }, kontak: function () { formKontak(); }
    });
    return Promise.resolve();
  }
};

/* ================= PREFERENSI ================= */
HST.pref = { cari: '' };
sub('pref', 'Preferensi Saya', {
  muat: function () { return [['menu.list', {}], ['pref.saya', {}]]; },
  render: function (ctx) {
    return Promise.all(this.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
      if (ctx.basi()) return; var md = h[0], pref = h[1].pref, s = HST.pref;
      ctx.el.innerHTML = '<div class="kolom"><p class="sub" style="margin-top:0">Tandai masakan yang Anda suka, tidak suka, atau alergi. Masakan beralergi tidak akan dipilih saat Acak Menu.</p><div class="cari">' + ik('search') + '<input type="search" id="p-cari" placeholder="Cari masakan…" value="' + esc(s.cari) + '" aria-label="Cari masakan"></div><div class="kolom" id="p-daftar"></div></div>';
      var wadah = ctx.el.querySelector('#p-daftar');
      function gambarPref() {
        var daftar = md.menus.filter(function (m) { return !s.cari || m.nama.toLowerCase().indexOf(s.cari.toLowerCase()) >= 0; });
        wadah.innerHTML = daftar.length ? daftar.map(function (m) {
          var v = pref[m.id] || '';
          return '<div class="kartu" style="padding:16px"><div class="baris antar" style="margin-bottom:10px"><span class="nama">' + esc(m.nama) + '</span>' + (v === 'alergi' ? ik('alert', 's') : v === 'suka' ? '<span style="color:var(--hijau)">' + ik('up', 's') + '</span>' : '') + '</div><div class="pilih-3" role="group" aria-label="Pilihan untuk ' + esc(m.nama) + '">' +
            [['suka', 'Suka', 'suka', 'up'], ['tidak suka', 'Tidak Suka', 'tidak', 'down'], ['alergi', 'Alergi', 'alergi', 'alert']].map(function (o) { return '<button class="' + (v === o[0] ? 'on ' + o[2] : '') + '" data-a="set" data-id="' + m.id + '" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + ik(o[3], 's') + o[1] + '</button>'; }).join('') + '</div></div>';
        }).join('') : '<div class="kosong">' + ik('utensils') + '<p>Masakan tidak ditemukan</p></div>';
      }
      gambarPref();
      ctx.el.querySelector('#p-cari').addEventListener('input', function (e) { s.cari = e.target.value.trim(); gambarPref(); });
      ctx.aksi({ set: function (b) {
        var id = b.dataset.id, v = pref[id] === b.dataset.v ? '' : b.dataset.v;
        optimis('pref.set', { menuId: id, nilai: v }, function () { patchCache('pref.saya', {}, function (d) { if (v) d.pref[id] = v; else delete d.pref[id]; }); }).then(function () { Toast.ok('Berhasil disimpan'); }, function () { });
      } });
    });
  }
});

/* ================= RATING ================= */
HST.rating = { n: {} };
sub('rating', 'Beri Rating', {
  muat: function () { return [['rating.data', {}]]; },
  render: function (ctx) {
    return Q('rating.data', {}).then(function (d) {
      if (ctx.basi()) return; var s = HST.rating, html = '<div class="kolom"><div class="baris antar"><h3 class="nama">Menunggu Rating</h3><span class="chip ' + (d.menunggu.length ? 'diganti' : 'polos') + '">' + d.menunggu.length + ' Perlu Dinilai</span></div>';
      if (!d.menunggu.length) html += '<div class="kartu kosong" style="padding:28px">' + ik('check-circle') + '<p>Semua masakan sudah Anda nilai. Terima kasih!</p></div>';
      d.menunggu.forEach(function (x) {
        var key = x.tanggal + '|' + x.menuId; html += '<div class="kartu kolom" style="text-align:center"><div class="label-kecil">Bagaimana masakannya?</div><div class="nama-besar" style="margin:0;font-size:24px;line-height:32px">' + esc(x.nama) + '</div><div class="harga">' + ik('calendar', 's') + ' ' + esc(tglMedium(x.tanggal)) + '</div>' + bintangInput(s.n[key] || 0, key) + '<button class="btn hijau" data-a="kirim" data-k="' + key + '" data-t="' + x.tanggal + '" data-m="' + x.menuId + '">' + ik('send', 's') + ' Kirim</button></div>';
      });
      html += '<div class="baris" style="margin-top:8px">' + ik('history') + '<h3 class="nama">Riwayat Rating</h3></div>';
      html += d.riwayat.length ? d.riwayat.map(function (x) { return '<div class="kartu baris antar" style="padding:16px"><div class="rata"><div class="nama" style="font-size:19px">' + esc(x.nama) + '</div><div class="harga">' + esc(tglMedium(x.tanggal)) + '</div></div><div style="text-align:right">' + bintangBaris(x.bintang) + '<div class="harga">' + x.bintang + ' bintang</div></div></div>'; }).join('') : '<p class="sub">Belum ada rating dari Anda.</p>';
      ctx.el.innerHTML = html + '</div>';
      ctx.aksi({
        bintang: function (b) { var k = b.dataset.k, n = +b.dataset.n; s.n[k] = n; b.parentNode.querySelectorAll('button').forEach(function (x, i) { x.classList.toggle('on', i < n); }); },
        kirim: function (b) {
          var n = s.n[b.dataset.k]; if (!n) return Toast.salah('Sentuh bintangnya dulu (1–5).');
          var t = b.dataset.t, mid = b.dataset.m; delete s.n[b.dataset.k];
          optimis('rating.beri', { tanggal: t, menuId: mid, bintang: n }, function () {
            patchCache('rating.data', {}, function (dd) { var it = dd.menunggu.filter(function (x) { return x.tanggal === t && x.menuId === mid; })[0]; dd.menunggu = dd.menunggu.filter(function (x) { return x !== it; }); dd.riwayat.unshift({ tanggal: t, menuId: mid, nama: it ? it.nama : '', bintang: n }); });
            patchCache('beranda.data', {}, function (bd) { bd.nilai = bd.nilai.filter(function (x) { return !(x.tanggal === t && x.menuId === mid); }); });
          }, 'Terima kasih, penilaian tersimpan').catch(function () { });
        }
      });
    });
  }
});

/* ================= STATISTIK ================= */
HST.statistik = { cari: '' };
function grafikBatang(arr) {
  var mx = Math.max.apply(null, arr.map(function (x) { return x.total; }).concat([1]));
  return '<div class="grafik" role="img" aria-label="Pengeluaran per minggu">' + arr.map(function (x, i) { return '<div class="tiang' + (i === arr.length - 1 ? ' ini' : '') + '">' + rpRingkas(x.total) + '<i style="height:' + Math.max(2, Math.round(x.total / mx * 120)) + 'px"></i><span>' + esc(x.label) + '</span></div>'; }).join('') + '</div>';
}
sub('statistik', 'Statistik & Riwayat', {
  muat: function () { return [['statistik.data', {}]]; },
  render: function (ctx) {
    return Q('statistik.data', {}).then(function (d) {
      if (ctx.basi()) return; var s = HST.statistik;
      var daftarRiwayat = function () { var h = d.riwayat.filter(function (x) { return !s.cari || x.nama.toLowerCase().indexOf(s.cari.toLowerCase()) >= 0; }); return h.length ? h.map(function (x) { return '<div class="baris antar" style="padding:12px 0;border-top:1px solid var(--garis)"><div class="rata"><div class="nama" style="font-size:18px">' + esc(x.nama) + '</div><div class="harga">' + esc(tglMedium(x.tanggal)) + '</div></div>' + (x.rating ? bintangHtml(x.rating) : '<span class="harga">belum dinilai</span>') + '</div>'; }).join('') : '<p class="sub" style="padding:12px 0">Tidak ada riwayat masakan yang cocok.</p>'; };
      ctx.el.innerHTML = '<div class="kolom"><div class="kartu"><div class="baris" style="margin-bottom:8px;color:var(--oranye-tua)">' + ik('flame') + '<h3 class="nama">Paling Sering Dimasak</h3></div>' + (d.sering.length ? d.sering.map(function (x, i) { return '<div class="peringkat"><span class="no">' + (i + 1) + '</span><span>' + esc(x.nama) + '</span><span class="n">' + x.n + 'x</span></div>'; }).join('') : '<p class="sub">Belum ada data. Tandai masakan "Sudah Dimasak" di Beranda.</p>') + '</div>' +
        '<div class="kartu"><div class="baris" style="margin-bottom:8px;color:#B45309">' + ik('star') + '<h3 class="nama">Rating Tertinggi</h3></div>' + (d.tinggi.length ? d.tinggi.map(function (x, i) { return '<div class="peringkat"><span class="no">' + (i + 1) + '</span><span>' + esc(x.nama) + '</span><span class="n">' + ik('star', 's isi') + ' ' + x.rating.toFixed(1) + '</span></div>'; }).join('') : '<p class="sub">Belum ada penilaian.</p>') + '</div>' +
        '<div class="kartu"><div class="baris" style="margin-bottom:4px;color:var(--hijau-tua)">' + ik('wallet') + '<h3 class="nama">Pengeluaran per Minggu</h3></div><p class="harga">Estimasi dari menu yang dijadwalkan</p>' + grafikBatang(d.mingguan) + '</div>' +
        '<div class="kartu"><div class="baris" style="margin-bottom:12px">' + ik('history') + '<h3 class="nama">Riwayat Masakan</h3></div><div class="cari">' + ik('search') + '<input type="search" id="s-cari" placeholder="Cari riwayat…" value="' + esc(s.cari) + '" aria-label="Cari riwayat"></div><div id="s-riw" style="margin-top:8px">' + daftarRiwayat() + '</div></div></div>';
      ctx.el.querySelector('#s-cari').addEventListener('input', function (e) { s.cari = e.target.value.trim(); ctx.el.querySelector('#s-riw').innerHTML = daftarRiwayat(); });
    });
  }
});

/* ================= HARI LIBUR & TANGGAL KHUSUS ================= */
sub('khusus', 'Hari Libur & Tanggal Khusus', {
  muat: function () { return [['khusus.list', {}], ['menu.list', {}]]; },
  render: function (ctx) {
    return Promise.all(this.muat().map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
      if (ctx.basi()) return; var items = h[0].items, md = h[1], by = {}; items.forEach(function (x) { by[x.tanggal] = x; });
      ctx.el.innerHTML = '<div class="kolom"><p class="sub" style="margin-top:0">Atur hari spesial atau tanggal saat keluarga tidak memasak di rumah.</p>' +
        (items.length ? items.map(function (x) { return '<div class="kartu baris antar"><div class="rata"><div class="label-kecil abu" style="text-transform:none;letter-spacing:0;font-size:16px">' + esc(tglPanjang(x.tanggal)) + '</div><div class="nama">' + esc(x.keterangan) + '</div><div class="chips" style="margin-top:8px">' + (x.aksi === 'menu' ? '<span class="chip">' + ik('utensils', 's') + 'Menu Khusus: ' + esc(x.menuNama || '—') + '</span>' + x.tambahan.map(function (t) { return '<span class="chip polos">+ ' + esc(t.nama) + '</span>'; }).join('') : '<span class="chip polos">' + ik('cal-x', 's') + 'Dilewati</span>') + '</div></div><button class="btn-ikon" data-a="ubah" data-t="' + x.tanggal + '" aria-label="Ubah ' + esc(x.keterangan) + '">' + ik('edit') + '</button></div>'; }).join('') : '<div class="kosong">' + ik('calendar') + '<p>Belum ada tanggal khusus.</p></div>') +
        '<button class="btn utama" data-a="tambah">' + ik('plus', 's') + ' Tambah Tanggal Khusus</button></div>';
      function form(x) {
        var aksi = x ? x.aksi : 'lewati', o = Lapis.buka('<form id="fk" novalidate><div class="kepala"><h2>' + (x ? 'Ubah Tanggal Khusus' : 'Tambah Tanggal Khusus') + '</h2><button type="button" class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom">' +
          '<div class="isian"><label for="k-tgl">Tanggal</label><input type="date" id="k-tgl" name="tanggal" value="' + (x ? x.tanggal : tambahHari(hariIniLokal(), 1)) + '"' + (x ? ' readonly' : '') + '></div>' +
          '<div class="isian"><label for="k-ket">Keterangan Acara <span class="harga">(opsional)</span></label><input type="text" id="k-ket" name="keterangan" maxlength="60"  placeholder="Contoh: Ulang tahun Ibu (boleh dikosongkan)" value="' + esc(x ? x.keterangan : '') + '" autocomplete="off"></div>' +
          '<div class="isian"><span class="lbl">Pilihan Masak</span><div class="seg" id="k-aksi" role="radiogroup"><button type="button" role="radio" data-v="lewati" class="' + (aksi === 'lewati' ? 'on' : '') + '">Dilewati</button><button type="button" role="radio" data-v="menu" class="' + (aksi === 'menu' ? 'on' : '') + '">Menu Khusus</button></div></div>' +
          '<div class="isian" id="k-menu-w" ' + (aksi === 'menu' ? '' : 'hidden') + '><label for="k-menu">Menu utama</label><select id="k-menu" name="menuId">' + opsiMenu(md, x && x.menuId, '— Pilih masakan —') + '</select><label for="k-t1">Menu tambahan 1 <span class="harga">(camilan, dll. — opsional)</span></label><select id="k-t1" name="t1">' + opsiMenu(md, x && x.tambahan[0] && x.tambahan[0].menuId, '— Tidak ada —') + '</select><label for="k-t2">Menu tambahan 2 <span class="harga">(opsional)</span></label><select id="k-t2" name="t2">' + opsiMenu(md, x && x.tambahan[1] && x.tambahan[1].menuId, '— Tidak ada —') + '</select><p class="kecil-teks" style="margin:0">Menu lain bisa ditambah kapan saja dari tab Jadwal.</p></div>' +
          (x ? '<button type="button" class="btn bahaya" id="k-hapus">' + ik('trash', 's') + ' Hapus Tanggal Ini</button>' : '') +
          '<div class="dua lengket stik"><button type="button" class="btn luar" data-tutup>Batal</button><button type="submit" class="btn hijau" id="k-ok">' + ik('check', 's') + ' Simpan</button></div></div></form>');
        var f = o.sheet.querySelector('#fk');
        f.querySelector('#k-aksi').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; aksi = b.dataset.v; f.querySelectorAll('#k-aksi button').forEach(function (z) { z.classList.toggle('on', z === b); }); f.querySelector('#k-menu-w').hidden = aksi !== 'menu'; });
        f.addEventListener('submit', function (e) {
          e.preventDefault(); bersihGalat(f);
          var tgl = f.tanggal.value, ket = f.keterangan.value.trim() || (aksi === 'menu' ? 'Acara khusus' : 'Libur'), mid = f.menuId.value, tamb = [f.t1.value, f.t2.value].filter(Boolean);
          if (!tgl) return tampilGalat(new ApiError('VALIDATION', 'Tanggal wajib diisi.', { tanggal: 'Tanggal wajib diisi.' }), f);
          if (aksi === 'menu' && !mid) return tampilGalat(new ApiError('VALIDATION', 'Pilih menu utamanya dulu.', { menuId: 'Pilih menu utamanya dulu.' }), f);
          var namaMenu = function (id) { var mm = md.menus.filter(function (z) { return z.id === id; })[0]; return mm ? mm.nama : ''; };
          o.tutup();
          optimis('khusus.simpan', { tanggal: tgl, keterangan: f.keterangan.value, aksi: aksi, menuId: mid, tambahan: tamb }, function () {
            patchCache('khusus.list', {}, function (dd) {
              var baru = { tanggal: tgl, keterangan: ket, aksi: aksi, menuId: aksi === 'menu' ? mid : '', menuNama: aksi === 'menu' ? namaMenu(mid) : '', tambahan: aksi === 'menu' ? tamb.filter(function (z, idx, arr) { return z !== mid && arr.indexOf(z) === idx; }).map(function (z) { return { menuId: z, nama: namaMenu(z) }; }) : [] };
              dd.items = dd.items.filter(function (z) { return z.tanggal !== tgl; }).concat([baru]).sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });
            });
          }, 'Berhasil disimpan').catch(function () { });
        });
        if (x) f.querySelector('#k-hapus').onclick = function () {
          konfirmasi({ judul: 'Hapus tanggal khusus?', pesan: x.keterangan + ' — ' + tglMedium(x.tanggal), ya: 'Ya, Hapus', bahaya: true }).then(function (y) {
            if (!y) return; o.tutup();
            optimis('khusus.hapus', { tanggal: x.tanggal }, function () {
              patchCache('khusus.list', {}, function (dd) { dd.items = dd.items.filter(function (z) { return z.tanggal !== x.tanggal; }); });
            }, 'Tanggal khusus dihapus').catch(function () { });
          });
        };
      }
      ctx.aksi({ tambah: function () { form(null); }, ubah: function (b) { form(by[b.dataset.t]); } });
    });
  }
});

/* ================= ANGGARAN ================= */
sub('anggaran', 'Anggaran', {
  muat: function () { return [['anggaran.data', {}]]; },
  render: function (ctx) {
    return Q('anggaran.data', {}).then(function (d) {
      if (ctx.basi()) return; var a = d.minggu;
      ctx.el.innerHTML = '<div class="kolom"><div class="kartu"><div class="label-kecil">Minggu ini • ' + esc(tglRingkas(a.dari)) + ' – ' + esc(tglRingkas(a.sampai)) + '</div><div class="nama-besar" style="margin-bottom:4px"><span class="' + (a.lewat ? 'angka-merah' : '') + '">' + rp(a.terpakai) + '</span></div><div class="harga">dari anggaran ' + rp(a.batas) + '</div><div class="progres' + (a.lewat ? ' lewat' : '') + '"><i style="width:' + Math.min(100, a.persen) + '%"></i></div><div class="baris antar"><span class="' + (a.lewat ? 'angka-merah' : 'angka-hijau') + '">' + a.persen + '%</span><span class="harga">' + (a.lewat ? 'Lebih ' + rp(a.terpakai - a.batas) : 'Sisa ' + rp(a.batas - a.terpakai)) + '</span></div></div>' +
        (a.lewat ? '<div class="waspada" role="alert">' + ik('alert') + '<span>Melebihi Anggaran Mingguan. Ganti beberapa menu dengan yang lebih hemat.</span></div>' : '') +
        '<form class="kartu kolom" id="an-f" novalidate><div class="isian"><label for="an-i">Ubah anggaran mingguan (Rp)</label><input type="number" id="an-i" name="ANGGARAN_MINGGUAN" inputmode="numeric" min="0" step="5000" value="' + a.batas + '"></div><button class="btn hijau" type="submit" id="an-ok">' + ik('check', 's') + ' Simpan Anggaran</button></form>' +
        '<div class="kartu"><h3 class="nama" style="margin-bottom:8px">Biaya per Hari</h3>' + a.perHari.map(function (x) { return '<div class="baris antar" style="padding:10px 0;border-top:1px solid var(--garis)"><div class="rata"><div style="font-weight:700">' + esc(namaHari(x.tanggal)) + ', ' + esc(tglRingkas(x.tanggal)) + '</div><div class="harga">' + (x.menu ? esc(x.menu) : x.status === 'libur' ? 'Tidak masak' : 'Belum ada menu') + '</div></div><b>' + (x.biaya ? rp(x.biaya) : '—') + '</b></div>'; }).join('') + '</div>' +
        '<div class="kartu"><h3 class="nama" style="margin-bottom:4px">Pengeluaran per Minggu</h3>' + grafikBatang(d.riwayat) + '</div></div>';
      var f = ctx.el.querySelector('#an-f');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); bersihGalat(f);
        var val = Math.max(0, Math.round(+f.ANGGARAN_MINGGUAN.value || 0));
        optimis('pengaturan.simpan', { ANGGARAN_MINGGUAN: val }, function () {
          var upd = function (m) { m.batas = val; m.persen = val > 0 ? Math.round(m.terpakai / val * 100) : 0; m.lewat = val > 0 && m.terpakai > val; };
          patchCache('anggaran.data', {}, function (dd) { upd(dd.minggu); });
          patchCache('beranda.data', {}, function (bd) { upd(bd.anggaran); });
        }, 'Anggaran disimpan').catch(function () { });
      });
    });
  }
});

/* ================= ANGGOTA KELUARGA ================= */
sub('anggota', 'Anggota Keluarga', {
  muat: function () { return [['anggota.list', {}]]; },
  render: function (ctx) {
    return Q('anggota.list', {}).then(function (d) {
      if (ctx.basi()) return; var by = {}; d.items.forEach(function (x) { by[x.id] = x; });
      ctx.el.innerHTML = '<div class="kolom">' + d.items.map(function (x, i) {
        return '<div class="kartu kolom rapat"><div class="baris"><span class="avatar' + (i % 2 ? ' o' : '') + '">' + esc(x.nama.charAt(0).toUpperCase()) + '</span><div class="rata"><div class="nama">' + esc(x.nama) + (x.id === Sesi.me.id ? ' <span class="harga">(Anda)</span>' : '') + '</div></div><button class="btn-ikon" data-a="ubah" data-id="' + x.id + '" aria-label="Ubah ' + esc(x.nama) + '">' + ik('edit') + '</button></div>' +
          '<div class="chips"><span class="chip ' + (x.peran === 'Admin' ? 'diganti' : 'status') + '">' + esc(x.peran) + '</span>' + (x.notif ? '<span class="chip">' + ik('bell', 's') + 'Pengingat aktif</span>' : '') + '</div>' +
          '<div class="kecil-teks baris" style="align-items:flex-start;gap:8px">' + ik('mail', 's') + '<span class="rata">' + esc(x.email || 'Belum ada email') + '</span></div><div class="kecil-teks baris" style="align-items:flex-start;gap:8px">' + ik('send', 's') + '<span class="rata">' + esc(x.wa || 'Belum ada WhatsApp') + '</span></div></div>';
      }).join('') + '<button class="btn utama" data-a="tambah">' + ik('plus', 's') + ' Tambah Anggota</button></div>';
      function form(x) {
        var notif = x ? x.notif : false;
        var o = Lapis.buka('<form id="fa" novalidate><div class="kepala"><h2>' + (x ? 'Ubah Anggota' : 'Tambah Anggota') + '</h2><button type="button" class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom">' +
          '<div class="isian"><label for="a-nama">Nama Panggilan</label><input type="text" id="a-nama" name="nama" maxlength="30" value="' + esc(x ? x.nama : '') + '" autocomplete="off" autofocus></div>' +
          '<div class="isian"><label for="a-email">Email / Gmail <span class="harga">(opsional)</span></label><input type="email" id="a-email" name="email" value="' + esc(x ? x.email : '') + '" autocomplete="off"></div>' +
          '<div class="isian"><label for="a-wa">Nomor WhatsApp <span class="harga">(opsional)</span></label><input type="tel" id="a-wa" name="wa" inputmode="tel" placeholder="081234567890" value="' + esc(x ? x.wa : '') + '"></div>' +
          '<button type="button" class="saklar" id="a-notif" role="switch" aria-checked="' + notif + '"><span>Kirim pengingat menu harian</span><span class="geser"></span></button>' +
          '<div class="isian"><label for="a-peran">Peran</label><select id="a-peran" name="peran"><option value="Anggota"' + (x && x.peran === 'Admin' ? '' : ' selected') + '>Anggota</option><option value="Admin"' + (x && x.peran === 'Admin' ? ' selected' : '') + '>Admin (mengelola token WhatsApp)</option></select></div>' +
          (x && x.id !== Sesi.me.id ? '<button type="button" class="btn bahaya" id="a-hapus">' + ik('trash', 's') + ' Hapus Anggota</button>' : '') +
          '<div class="dua lengket stik"><button type="button" class="btn luar" data-tutup>Batal</button><button type="submit" class="btn hijau" id="a-ok">' + ik('check', 's') + ' Simpan</button></div></div></form>');
        var f = o.sheet.querySelector('#fa');
        f.querySelector('#a-notif').onclick = function (e) { notif = !notif; e.currentTarget.setAttribute('aria-checked', notif); };
        f.addEventListener('submit', function (e) {
          e.preventDefault(); bersihGalat(f);
          var nm = f.nama.value.trim(), em = f.email.value.trim(), wa = f.wa.value.trim(), pr = f.peran.value;
          if (!nm) return tampilGalat(new ApiError('VALIDATION', 'Nama panggilan wajib diisi.', { nama: 'Nama panggilan wajib diisi.' }), f);
          var p = { id: x && x.id, nama: nm, email: em, wa: wa, peran: pr, notif: notif }, temp = 'tmp' + Date.now();
          o.tutup();
          optimis('anggota.simpan', p, function () {
            patchCache('anggota.list', {}, function (dd) {
              var obj = { id: x ? x.id : temp, nama: nm, email: em, wa: wa, peran: pr, notif: notif };
              if (x) dd.items = dd.items.map(function (z) { return z.id === x.id ? obj : z; }); else dd.items.push(obj);
            });
            if (x && x.id === Sesi.me.id) Sesi.me.peran = pr;
          }, 'Berhasil disimpan').catch(function () { });
        });
        if (x && x.id !== Sesi.me.id) f.querySelector('#a-hapus').onclick = function () {
          konfirmasi({ judul: 'Hapus ' + x.nama + '?', pesan: 'Nama ini tidak muncul lagi di daftar. Riwayat masakan tetap tersimpan.', ya: 'Ya, Hapus', bahaya: true }).then(function (y) {
            if (!y) return; o.tutup();
            optimis('anggota.hapus', { id: x.id }, function () {
              patchCache('anggota.list', {}, function (dd) { dd.items = dd.items.filter(function (z) { return z.id !== x.id; }); });
            }, 'Anggota dihapus').catch(function () { });
          });
        };
      }
      ctx.aksi({ tambah: function () { form(null); }, ubah: function (b) { form(by[b.dataset.id]); } });
    });
  }
});

/* ================= PENGINGAT & PENGATURAN ================= */
sub('pengaturan', 'Pengingat & Pengaturan', {
  muat: function () { return [['pengaturan.data', {}]]; },
  render: function (ctx) {
    return Q('pengaturan.data', {}).then(function (d) {
      if (ctx.basi()) return; var s = d.setelan, admin = Sesi.me.peran === 'Admin', em = s.NOTIF_EMAIL_AKTIF === 'YA', wa = s.NOTIF_WA_AKTIF === 'YA';
      ctx.el.innerHTML = '<div class="kolom"><form class="kartu kolom" id="pg-f" novalidate><h3 class="nama">Pengaturan Keluarga</h3>' +
        '<div class="isian"><label for="g-nama">Nama keluarga</label><input type="text" id="g-nama" name="NAMA_KELUARGA" maxlength="40" value="' + esc(s.NAMA_KELUARGA) + '"></div>' +
        '<div class="isian"><label for="g-jeda">Menu tidak muncul lagi dalam (hari)</label><input type="number" id="g-jeda" name="JEDA_HARI" inputmode="numeric" min="0" max="30" value="' + esc(s.JEDA_HARI) + '"></div>' +
        '<div class="isian"><label for="g-jam">Jam pengingat harian</label><input type="time" id="g-jam" name="JAM_PENGINGAT" value="' + esc(s.JAM_PENGINGAT) + '"></div>' +
        '<button type="button" class="saklar" data-a="sakEm" role="switch" aria-checked="' + em + '"><span>Pengingat lewat Email</span><span class="geser"></span></button>' +
        '<button type="button" class="saklar" data-a="sakWa" role="switch" aria-checked="' + wa + '"><span>Pengingat lewat WhatsApp</span><span class="geser"></span></button>' +
        '<div class="isian"><label for="g-url">Alamat aplikasi ini <span class="harga">(untuk tautan di pesan)</span></label><input type="url" id="g-url" name="APP_URL" placeholder="https://nama.github.io/jadwal-masak/" value="' + esc(s.APP_URL) + '"></div>' +
        '<button class="btn hijau" type="submit" id="g-ok">' + ik('check', 's') + ' Simpan Pengaturan</button></form>' +
        '<div class="kartu kolom"><h3 class="nama">Uji Pengingat</h3><p class="sub" style="margin:0">Kirim pesan uji ke email / nomor WhatsApp Anda sendiri (isi di menu Anggota Keluarga).</p><div class="dua"><button class="btn luar" data-a="tes" data-k="EMAIL">' + ik('mail', 's') + ' Tes Email</button><button class="btn luar" data-a="tes" data-k="WA">' + ik('send', 's') + ' Tes WhatsApp</button></div><div id="g-hasil" class="info" hidden></div></div>' +
        (admin ? '<form class="kartu kolom" id="tk-f" novalidate><h3 class="nama">Token WhatsApp (Fonnte)</h3><p class="sub" style="margin:0">Status: ' + (d.fonnte.ada ? '<b class="angka-hijau">Terpasang</b> <code>' + esc(d.fonnte.tersamar) + '</code>' : '<b>Belum diisi</b>') + '</p><div class="isian"><label for="t-i">' + (d.fonnte.ada ? 'Ganti token' : 'Tempel token') + '</label><input type="password" id="t-i" name="FONNTE_TOKEN" autocomplete="off" placeholder="Token dari fonnte.com"></div><div class="dua"><button class="btn hijau" type="submit" id="t-ok">Simpan Token</button>' + (d.fonnte.ada ? '<button type="button" class="btn bahaya" data-a="hapusTok">Hapus Token</button>' : '<span></span>') + '</div><p class="harga">Token disimpan aman di server dan tidak pernah ditampilkan utuh.</p></form>' : '<div class="info">Token WhatsApp hanya bisa diatur oleh Admin.</div>') + '</div>';
      var f = ctx.el.querySelector('#pg-f'), sak = { NOTIF_EMAIL_AKTIF: em, NOTIF_WA_AKTIF: wa };
      f.addEventListener('submit', function (e) {
        e.preventDefault(); bersihGalat(f);
        var p = { NAMA_KELUARGA: f.NAMA_KELUARGA.value, JEDA_HARI: f.JEDA_HARI.value, JAM_PENGINGAT: f.JAM_PENGINGAT.value, APP_URL: f.APP_URL.value, NOTIF_EMAIL_AKTIF: sak.NOTIF_EMAIL_AKTIF ? 'YA' : 'TIDAK', NOTIF_WA_AKTIF: sak.NOTIF_WA_AKTIF ? 'YA' : 'TIDAK' };
        optimis('pengaturan.simpan', p, function () {
          patchCache('pengaturan.data', {}, function (dd) { Object.assign(dd.setelan, p); });
        }, 'Pengaturan disimpan').catch(function () { });
      });
      var tk = ctx.el.querySelector('#tk-f');
      if (tk) tk.addEventListener('submit', function (e) { e.preventDefault(); bersihGalat(tk); if (!tk.FONNTE_TOKEN.value.trim()) return Toast.salah('Tempel tokennya dulu.'); sibuk(tk.querySelector('#t-ok'), function () { return tulisSegarkan('pengaturan.rahasia', { FONNTE_TOKEN: tk.FONNTE_TOKEN.value }); }).then(function () { Toast.ok('Token disimpan'); }, function (er) { tampilGalat(er, tk); }); });
      ctx.aksi({
        sakEm: function (b) { sak.NOTIF_EMAIL_AKTIF = !sak.NOTIF_EMAIL_AKTIF; b.setAttribute('aria-checked', sak.NOTIF_EMAIL_AKTIF); },
        sakWa: function (b) { sak.NOTIF_WA_AKTIF = !sak.NOTIF_WA_AKTIF; b.setAttribute('aria-checked', sak.NOTIF_WA_AKTIF); },
        hapusTok: function () { konfirmasi({ judul: 'Hapus token WhatsApp?', pesan: 'Pengingat WhatsApp berhenti sampai token diisi lagi.', ya: 'Ya, Hapus', bahaya: true }).then(function (y) { if (y) tulisSegarkan('pengaturan.rahasia', { FONNTE_TOKEN: '__HAPUS__' }).then(function () { Toast.ok('Token dihapus'); }, function (er) { Toast.salah(er.message); }); }); },
        tes: function (b) {
          var hasil = ctx.el.querySelector('#g-hasil');
          sibuk(b, function () { return T('notif.tes', { kanal: b.dataset.k }).then(function () { return API.panggil('notif.kuras', {}); }); }).then(function (r) { hasil.hidden = false; hasil.textContent = r.terkirim ? 'Pesan uji terkirim. Periksa ' + (b.dataset.k === 'WA' ? 'WhatsApp' : 'email') + ' Anda.' : 'Belum terkirim: ' + (r.galat[0] || 'coba lagi sebentar.'); }, function (er) { Toast.salah(er.message); });
        }
      });
    });
  }
});

/* ================= CATATAN PERUBAHAN ================= */
sub('log', 'Catatan Perubahan', {
  muat: function () { return [['log.list', {}]]; },
  render: function (ctx) {
    return Q('log.list', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="kolom rapat"><p class="sub" style="margin:0 0 6px">Semua perubahan data tercatat: siapa dan kapan.</p>' + (d.items.length ? d.items.map(function (x) { return '<div class="kartu" style="padding:14px 16px"><div class="baris antar"><b>' + esc(x.nama) + '</b><span class="harga">' + esc(x.waktu.slice(5, 16).replace('-', '/')) + '</span></div><div><span class="chip polos" style="min-height:28px;font-size:14px">' + esc(x.aksi) + '</span> <span class="harga">' + esc(x.ringkas) + '</span></div></div>'; }).join('') : '<div class="kosong">' + ik('file') + '<p>Belum ada catatan.</p></div>') + '</div>';
    });
  }
});

/* Pilihan masakan untuk <select> */
function opsiMenu(md, terpilih, kosong) { return '<option value="">' + kosong + '</option>' + md.menus.map(function (m) { return '<option value="' + m.id + '"' + (terpilih === m.id ? ' selected' : '') + '>' + esc(m.nama) + ' (' + esc(m.kategori) + ')</option>'; }).join(''); }

/* ================= KONTAK SAYA: email (Gmail) & WhatsApp sendiri ================= */
function formKontak() {
  return Q('anggota.list', {}).then(function (d) {
    var me = d.items.filter(function (x) { return x.id === Sesi.me.id; })[0] || { email: '', wa: '', notif: false }, notif = me.notif || !(me.email || me.wa);
    var o = Lapis.buka('<form id="fk2" novalidate><div class="kepala"><h2>Kontak Saya</h2><button type="button" class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom">' +
      '<p class="sub" style="margin:0">Isi salah satu atau keduanya. Menu hari ini akan dikirim ke sini setiap pagi.</p>' +
      '<div class="isian"><label for="k2-email">Email / Gmail</label><input type="email" id="k2-email" name="email" inputmode="email" autocomplete="email" placeholder="nama@gmail.com" value="' + esc(me.email) + '" autofocus></div>' +
      '<div class="isian"><label for="k2-wa">Nomor WhatsApp</label><input type="tel" id="k2-wa" name="wa" inputmode="tel" autocomplete="tel" placeholder="081234567890" value="' + esc(me.wa) + '"></div>' +
      '<button type="button" class="saklar" id="k2-notif" role="switch" aria-checked="' + notif + '"><span>Kirim pengingat menu harian</span><span class="geser"></span></button>' +
      '<div class="dua lengket stik"><button type="button" class="btn luar" data-tutup>Batal</button><button type="submit" class="btn hijau" id="k2-ok">' + ik('check', 's') + ' Simpan</button></div></div></form>');
    var f = o.sheet.querySelector('#fk2');
    f.querySelector('#k2-notif').onclick = function (e) { notif = !notif; e.currentTarget.setAttribute('aria-checked', notif); };
    f.addEventListener('submit', function (e) {
      e.preventDefault(); bersihGalat(f);
      var em = f.email.value.trim(), wa = f.wa.value.trim();
      o.tutup();
      optimis('anggota.kontakSaya', { email: em, wa: wa, notif: notif }, function () {
        patchCache('anggota.list', {}, function (dd) { dd.items.forEach(function (z) { if (z.id === Sesi.me.id) { z.email = em; z.wa = wa; z.notif = notif; } }); });
        if (Shell.boot && Shell.boot.me) Shell.boot.me.punyaKontak = !!(em || wa);
      }, 'Kontak disimpan').catch(function () { });
    });
  });
}
