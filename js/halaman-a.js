/* halaman-a.js — Beranda, Menu, Jadwal, Belanja (4 menu utama). v1.1: dobel menu saat acara, hapus masakan, bahan opsional,
   tombol aksi selalu terlihat, pembaruan optimis tanpa berkedip. */
function fmtJml(n) { n = Math.round((+n || 0) * 100) / 100; return String(n).replace('.', ','); }
function kartuAlergi(nama, alergi) { return '<div class="waspada" role="alert">' + ik('alert') + '<span>Perhatian: ' + esc(nama) + ' berkaitan dengan alergi ' + esc(alergi.join(', ')) + '.</span></div>'; }
function bannerAlergi(h) { var s = ''; if (h.menu && h.alergi.length) s += kartuAlergi(h.menu.nama, h.alergi); h.tambahan.forEach(function (x) { if (x.alergi.length) s += kartuAlergi(x.nama, x.alergi); }); return s; }
function idMenuHari(h) { return (h.menu ? [h.menu.id] : []).concat(h.tambahan.map(function (x) { return x.menuId; })); }
function barisTambahan(h) { return h.tambahan.map(function (x) { return '<div class="sub-menu"><span class="plus">+</span>' + chipKat(x.kategori) + '<span>' + esc(x.nama) + '</span></div>'; }).join(''); }

/* ---------- Sheet: pilih masakan (ganti / usulkan / tambah menu lain). Tombol aksi menempel di bawah → tanpa menggulir ---------- */
function sheetPilihMenu(tanggal, menuIdKini, mode, sudahAda) {
  var tambah = mode === 'tambah'; sudahAda = sudahAda || [];
  return Q('menu.list', {}).then(function (md) {
    var pilih = '', kat = 'Semua', cari = '';
    var o = Lapis.buka('<div class="kepala"><h2>' + (tambah ? 'Tambah Menu Lain' : 'Pilih Masakan') + '</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div>' +
      '<p class="sub" style="margin:-8px 0 12px">Untuk ' + esc(tglMedium(tanggal)) + (tambah ? ' — mis. camilan atau lauk tambahan' : '') + '</p>' +
      '<div class="cari" style="margin-bottom:10px">' + ik('search') + '<input type="search" id="pm-cari" placeholder="Cari masakan…" aria-label="Cari masakan"></div>' +
      '<div class="filter" id="pm-kat">' + ['Semua', 'Sayur', 'Lauk', 'Nasi', 'Camilan'].map(function (k) { return '<button data-k="' + k + '" class="' + (k === 'Semua' ? 'on' : '') + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="gulir"><div class="daftar" id="pm-daftar" style="padding:8px 0 12px"></div></div>' +
      '<div class="lengket"><p class="kecil-teks" id="pm-hint" style="text-align:center;margin-bottom:8px">Sentuh satu masakan untuk memilih.</p><div class="kolom rapat">' +
      (tambah ? '<button class="btn utama" id="pm-tambah" disabled>' + ik('plus', 's') + ' Tambahkan</button>' : '<button class="btn utama" id="pm-ganti" disabled>' + ik('refresh', 's') + ' Ganti Menu</button><button class="btn luar" id="pm-usul" disabled>' + ik('send', 's') + ' Usulkan ke Keluarga</button>') + '</div></div>', { tinggi: true });
    var s = o.sheet, daftar = s.querySelector('#pm-daftar');
    function gambar() {
      var h = md.menus.filter(function (m) { return sudahAda.indexOf(m.id) < 0 && (kat === 'Semua' || m.kategori === kat) && (!cari || m.nama.toLowerCase().indexOf(cari) >= 0); });
      daftar.innerHTML = h.length ? h.map(function (m) {
        var al = md.alergi[m.id];
        return '<button class="kartu klik baris" style="text-align:left;padding:14px 16px;width:100%;' + (pilih === m.id ? 'border:2px solid var(--hijau);background:var(--hijau-pucat)' : '') + '" data-id="' + m.id + '"><span class="rata"><span class="nama" style="display:block">' + esc(m.nama) + (m.id === menuIdKini ? ' <span class="harga">(sekarang)</span>' : '') + '</span><span class="chips" style="margin-top:6px">' + chipKat(m.kategori) + '<span class="harga">' + rp(m.biaya) + '</span>' + (al ? '<span class="chip merah">' + ik('alert', 's') + 'Alergi: ' + esc(al.join(', ')) + '</span>' : '') + '</span></span>' + (pilih === m.id ? ik('check-circle', 'b') : '') + '</button>';
      }).join('') : '<div class="kosong">' + ik('utensils') + '<p>Masakan tidak ditemukan</p></div>';
    }
    gambar();
    function aktif() { s.querySelectorAll('.lengket .btn').forEach(function (b) { b.disabled = !pilih; }); var hn = s.querySelector('#pm-hint'); if (hn) hn.hidden = !!pilih; }
    s.addEventListener('click', function (e) {
      var b = e.target.closest('[data-id]'); if (b) { pilih = b.dataset.id; aktif(); gambar(); }
      var k = e.target.closest('#pm-kat button'); if (k) { kat = k.dataset.k; s.querySelectorAll('#pm-kat button').forEach(function (x) { x.classList.toggle('on', x === k); }); gambar(); }
    });
    s.querySelector('#pm-cari').addEventListener('input', function (e) { cari = e.target.value.trim().toLowerCase(); gambar(); });
    var terpilih = function () { return md.menus.filter(function (m) { return m.id === pilih; })[0]; };
    var g = s.querySelector('#pm-ganti'), u = s.querySelector('#pm-usul'), t = s.querySelector('#pm-tambah');
    if (g) g.onclick = function () { var m = terpilih(); o.tutup(); optimis('jadwal.ganti', { tanggal: tanggal, menuId: m.id }, function () { lokalGanti(tanggal, m); }, 'Menu berhasil diganti').catch(function () { }); };
    if (t) t.onclick = function () { var m = terpilih(); o.tutup(); optimis('jadwal.tambah', { tanggal: tanggal, menuId: m.id }, function () { lokalTambah(tanggal, m); }, 'Menu ditambahkan').catch(function () { }); };
    if (u) u.onclick = function () { var id = pilih; o.tutup(); tulisSegarkan('usulan.buat', { tanggal: tanggal, menuUsulan: id }).then(function () { Toast.ok('Usulan terkirim ke keluarga'); }, function (er) { Toast.salah(er.message); Router.muatUlang(); }); };
  });
}

/* ---------- Sheet: detail masakan (+ Ubah, + Hapus) ---------- */
function sheetDetailMenu(id) {
  return Q('menu.list', {}).then(function (md) {
    var m = md.menus.filter(function (x) { return x.id === id; })[0]; if (!m) { Toast.salah('Masakan tidak ditemukan.'); return; }
    var al = md.alergi[m.id];
    var o = Lapis.buka('<div class="kepala"><h2>' + esc(m.nama) + '</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div>' +
      '<div class="kolom"><div class="chips">' + chipKat(m.kategori) + '<span class="chip polos">' + esc(m.kesulitan) + '</span><span class="chip polos">Estimasi ' + rp(m.biaya) + '</span>' + bintangHtml(m.rating) + (m.jmlRating ? '<span class="harga">(' + m.jmlRating + ' penilaian)</span>' : '') + '</div>' +
      (al ? kartuAlergi(m.nama, al) : '') +
      (m.bahan.length ? '<div class="kartu"><div class="label-kecil" style="margin-bottom:8px">Bahan-bahan</div><ul style="margin:0;padding-left:22px">' + m.bahan.map(function (b) { return '<li>' + esc(b.nama) + (b.jumlah ? ' — ' + fmtJml(b.jumlah) + ' ' + esc(b.satuan) : '') + '</li>'; }).join('') + '</ul></div>' : '') +
      (m.langkah ? '<div class="kartu"><div class="label-kecil" style="margin-bottom:8px">Langkah Singkat</div><p style="white-space:pre-wrap">' + esc(m.langkah) + '</p></div>' : '') +
      (m.video ? '<a class="btn luar" href="' + esc(m.video) + '" target="_blank" rel="noopener noreferrer">' + ik('play', 's') + ' Tonton Video Resep</a>' : '') +
      '<button class="btn utama" id="dm-jadwal">' + ik('calendar', 's') + ' Jadwalkan Masakan Ini</button><button class="btn luar" id="dm-ubah">' + ik('edit', 's') + ' Ubah Masakan</button><button class="btn bahaya" id="dm-hapus">' + ik('trash', 's') + ' Hapus Masakan</button></div>');
    o.sheet.querySelector('#dm-ubah').onclick = function () { o.tutup(); formMenu(m); };
    o.sheet.querySelector('#dm-hapus').onclick = function () {
      konfirmasi({ judul: 'Hapus masakan ini?', pesan: '"' + m.nama + '" akan dihapus dari daftar dan dari jadwal yang akan datang. Riwayat tetap tersimpan.', ya: 'Ya, Hapus', bahaya: true }).then(function (y) {
        if (!y) return; o.tutup();
        optimis('menu.hapus', { id: m.id }, function () { patchCache('menu.list', {}, function (d) { d.menus = d.menus.filter(function (x) { return x.id !== m.id; }); }); }, 'Masakan dihapus').catch(function () { });
      });
    };
    o.sheet.querySelector('#dm-jadwal').onclick = function () {
      o.tutup();
      var d = Lapis.buka('<div class="kepala"><h2>Jadwalkan ' + esc(m.nama) + '</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="isian" style="margin-bottom:16px"><label for="jd-tgl">Pada tanggal</label><input type="date" id="jd-tgl" value="' + tambahHari(hariIniLokal(), 1) + '" min="' + hariIniLokal() + '"></div><div class="kolom rapat"><button class="btn hijau" id="jd-ok">' + ik('check', 's') + ' Jadikan Menu Hari Itu</button><button class="btn luar" id="jd-tb">' + ik('plus', 's') + ' Tambahkan sebagai Menu Lain</button></div>');
      var kirim = function (aksi, pesan) { return function (e) { var t = d.sheet.querySelector('#jd-tgl').value; if (!t) return Toast.salah('Pilih tanggalnya dulu.'); sibuk(e.currentTarget, function () { return tulisSegarkan(aksi, { tanggal: t, menuId: m.id }); }).then(function () { d.tutup(); Toast.ok(pesan + ' ' + tglMedium(t)); }, function (er) { Toast.salah(er.message); }); }; };
      d.sheet.querySelector('#jd-ok').onclick = kirim('jadwal.ganti', 'Menu dipasang pada');
      d.sheet.querySelector('#jd-tb').onclick = kirim('jadwal.tambah', 'Menu ditambahkan pada');
    };
  });
}

/* ---------- Formulir tambah/ubah masakan (layar penuh). Bahan OPSIONAL. Simpan = optimis. ---------- */
function formMenu(m, isi) {
  var ubah = !!(m && m.id); m = isi || m || { nama: '', kategori: '', bahan: [], biaya: '', langkah: '', video: '', kesulitan: 'Mudah' };
  var kat = m.kategori, sul = m.kesulitan || 'Mudah', bahanAwal = m.bahan && m.bahan.length ? m.bahan : [{ nama: '', jumlah: '', satuan: '' }];
  var bahanHtml = function (b) { return '<div class="bahan-baris"><input type="text" name="b-nama" placeholder="Nama bahan" value="' + esc(b.nama) + '" aria-label="Nama bahan" maxlength="60"><input type="number" name="b-jml" inputmode="decimal" step="any" min="0" placeholder="Jml" value="' + esc(b.jumlah) + '" aria-label="Jumlah"><input type="text" name="b-sat" list="dl-satuan" placeholder="Satuan" value="' + esc(b.satuan) + '" aria-label="Satuan" maxlength="15"><button type="button" class="hapus" data-hb aria-label="Hapus bahan">' + ik('trash') + '</button></div>'; };
  var o = Lapis.buka('<form id="fm" novalidate><div class="kepala"><button type="button" class="btn-ikon" data-tutup aria-label="Kembali">' + ik('back') + '</button><h2 style="flex:1">' + (ubah ? 'Ubah Masakan' : 'Tambah Masakan') + '</h2></div>' +
    '<div class="kolom">' +
    '<div class="isian"><label class="lbl" for="f-nama">Nama Masakan <span class="w">*</span></label><input type="text" id="f-nama" name="nama" maxlength="60" value="' + esc(m.nama) + '" placeholder="Contoh: Sayur Lodeh" autocomplete="off"></div>' +
    '<div class="isian"><span class="lbl">Kategori <span class="w">*</span></span><div class="filter" id="f-kat" style="flex-wrap:wrap" role="radiogroup">' + ['Sayur', 'Lauk', 'Nasi', 'Camilan'].map(function (k) { return '<button type="button" role="radio" data-v="' + k + '" class="' + (kat === k ? 'on' : '') + '">' + (kat === k ? ik('check', 's') : '') + k + '</button>'; }).join('') + '</div><input type="hidden" name="kategori"></div>' +
    '<div class="isian"><span class="lbl">Bahan-bahan <span class="harga">(opsional — dipakai untuk daftar belanja)</span></span><div class="kolom rapat" id="f-bahan">' + bahanAwal.map(bahanHtml).join('') + '</div><input type="hidden" name="bahan"><button type="button" class="btn luar" id="f-tb">' + ik('plus', 's') + ' Tambah Bahan</button></div>' +
    '<div class="isian"><label class="lbl" for="f-biaya">Estimasi Biaya</label><div class="baris"><span style="font-weight:800">Rp</span><input type="number" id="f-biaya" name="biaya" inputmode="numeric" min="0" step="500" value="' + esc(m.biaya) + '" placeholder="0"></div></div>' +
    '<div class="isian"><label class="lbl" for="f-langkah">Langkah Singkat</label><textarea id="f-langkah" name="langkah" maxlength="1500" placeholder="Tulis cara memasak singkat…">' + esc(m.langkah) + '</textarea></div>' +
    '<div class="isian"><label class="lbl" for="f-video">Tautan Video Resep <span class="harga">(opsional)</span></label><input type="url" id="f-video" name="video" value="' + esc(m.video) + '" placeholder="https://…"></div>' +
    '<div class="isian"><span class="lbl">Tingkat Kesulitan</span><div class="filter" id="f-sul" role="radiogroup">' + ['Mudah', 'Sedang', 'Sulit'].map(function (k) { return '<button type="button" role="radio" data-v="' + k + '" class="' + (sul === k ? 'on' : '') + '">' + (sul === k ? ik('check', 's') : '') + k + '</button>'; }).join('') + '</div></div>' +
    (ubah ? '<button type="button" class="btn bahaya" id="f-hapus">' + ik('trash', 's') + ' Hapus Masakan</button>' : '') +
    '<div class="dua lengket stik"><button type="button" class="btn luar" data-tutup>Batal</button><button type="submit" class="btn hijau" id="f-simpan">' + ik('check', 's') + ' Simpan</button></div></div>' +
    '<datalist id="dl-satuan">' + 'buah ikat siung gr kg ml liter sdm sdt papan bungkus butir batang ruas lembar potong ekor piring cup ons botol'.split(' ').map(function (s) { return '<option value="' + s + '">'; }).join('') + '</datalist></form>', { penuh: true });
  var f = o.sheet.querySelector('#fm'), baris = f.querySelector('#f-bahan');
  function pilihan(id, set) { f.querySelector(id).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; set(b.dataset.v); f.querySelectorAll(id + ' button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.innerHTML = (on ? ik('check', 's') : '') + x.dataset.v; }); }); }
  pilihan('#f-kat', function (v) { kat = v; }); pilihan('#f-sul', function (v) { sul = v; });
  f.querySelector('#f-tb').onclick = function () { var d = document.createElement('div'); d.innerHTML = bahanHtml({ nama: '', jumlah: '', satuan: '' }); baris.appendChild(d.firstChild); baris.lastChild.querySelector('input').focus(); };
  baris.addEventListener('click', function (e) { var h = e.target.closest('[data-hb]'); if (h) { if (baris.children.length > 1) h.parentNode.remove(); else h.parentNode.querySelectorAll('input').forEach(function (i) { i.value = ''; }); } });
  if (ubah) f.querySelector('#f-hapus').onclick = function () {
    konfirmasi({ judul: 'Hapus masakan ini?', pesan: '"' + m.nama + '" akan dihapus dari daftar dan dari jadwal yang akan datang. Riwayat tetap tersimpan.', ya: 'Ya, Hapus', bahaya: true }).then(function (y) {
      if (!y) return; o.tutup(); optimis('menu.hapus', { id: m.id }, function () { patchCache('menu.list', {}, function (d) { d.menus = d.menus.filter(function (x) { return x.id !== m.id; }); }); }, 'Masakan dihapus').catch(function () { });
    });
  };
  f.addEventListener('submit', function (e) {
    e.preventDefault(); bersihGalat(f);
    var bahan = [].map.call(baris.children, function (r) { return { nama: r.querySelector('[name=b-nama]').value.trim(), jumlah: r.querySelector('[name=b-jml]').value, satuan: r.querySelector('[name=b-sat]').value.trim() }; }).filter(function (b) { return b.nama; });
    var p = { id: ubah ? m.id : undefined, nama: f.nama.value.trim(), kategori: kat, bahan: bahan, biaya: f.biaya.value || 0, langkah: f.langkah.value, video: f.video.value.trim(), kesulitan: sul };
    var salah = {}, dm = daftarMenuCache();               // validasi lokal (seketika); server tetap memeriksa ulang
    if (!p.nama) salah.nama = 'Nama masakan wajib diisi.'; else if (dm && dm.menus.some(function (x) { return x.id !== p.id && x.nama.toLowerCase() === p.nama.toLowerCase(); })) salah.nama = 'Masakan "' + p.nama + '" sudah ada.';
    if (!kat) salah.kategori = 'Pilih kategori masakan.';
    if (p.video && !/^https?:\/\//i.test(p.video)) salah.video = 'Tautan video harus diawali http:// atau https://';
    if (Object.keys(salah).length) { var er = new ApiError('VALIDATION', Object.keys(salah).map(function (k) { return salah[k]; })[0], salah); tampilGalat(er, f); if (salah.kategori) { var fk = f.querySelector('#f-kat'); fk.insertAdjacentHTML('afterend', '<div class="pesan-salah">' + esc(salah.kategori) + '</div>'); } return; }
    o.tutup();   // tutup langsung; daftar sudah diperbarui secara optimis
    var temp = 'tmp' + Date.now();
    optimis('menu.simpan', p, function () {
      patchCache('menu.list', {}, function (d) {
        var obj = { id: ubah ? m.id : temp, nama: p.nama, kategori: kat, biaya: Math.round(+p.biaya || 0), langkah: p.langkah, video: p.video, kesulitan: sul, rating: ubah ? (m.rating || 0) : 0, jmlRating: ubah ? (m.jmlRating || 0) : 0, bahan: bahan.map(function (b) { return { nama: b.nama, jumlah: +b.jumlah || 0, satuan: b.satuan }; }) };
        if (ubah) d.menus = d.menus.map(function (x) { return x.id === m.id ? obj : x; }); else d.menus.push(obj);
        d.menus.sort(function (a, b) { return a.nama.localeCompare(b.nama); });
      });
    }, 'Berhasil disimpan').catch(function (er) { var n = formMenu(m, Object.assign({}, m, p, { id: m.id })); tampilGalat(er, n.sheet.querySelector('#fm')); });   // gagal: buka lagi dengan isian utuh
  });
  return o;
}

/* ================= BERANDA ================= */
Halaman.beranda = {
  nav: 'beranda',
  muat: function () { return [['beranda.data', {}]]; },
  sesudahRender: function () { Data.prefetch([['pengaturan.data', {}], ['anggota.list', {}]]); },
  render: function (ctx) {
    return Q('beranda.data', {}).then(function (d) {
      if (ctx.basi()) return;
      var h = d.hariIni, a = d.anggaran, besok = d.besokData, html = '<div class="kolom">';
      html += '<div><h2 class="judul">' + sapaan() + ', ' + esc(Sesi.me.nama) + '</h2><p class="sub">' + esc(tglPanjang(d.hari)) + '</p></div>';
      html += bannerAlergi(h);
      if (Shell.boot && !Shell.boot.me.punyaKontak && !localStorage.getItem('jmk_nudge_kontak')) html += '<div class="kartu acara"><div class="nama" style="font-size:19px">Terima pengingat menu harian?</div><p class="kecil-teks" style="margin:4px 0 12px">Isi email atau nomor WhatsApp Anda, lalu menu hari ini dikirim otomatis setiap pagi.</p><div class="dua"><button class="btn hijau kecil" style="width:100%" data-a="kontak">' + ik('mail', 's') + ' Isi Kontak</button><button class="btn luar kecil" style="width:100%" data-a="nanti">Nanti saja</button></div></div>';
      html += '<div class="kartu"><div class="label-kecil">Masak Hari Ini' + (h.khusus ? ' • ' + esc(h.khusus.keterangan) : '') + '</div>';
      if (h.status === 'libur') html += '<div class="nama-besar" style="color:var(--teks2)">Hari ini tidak masak</div><div class="chips"><span class="chip polos">' + ik('cal-x', 's') + esc(h.khusus ? h.khusus.keterangan : 'Libur') + '</span></div>';
      else if (!h.menu) html += '<div class="nama-besar" style="color:var(--teks2)">Belum ada menu</div><div class="kolom rapat"><button class="btn utama" data-a="pilih">' + ik('utensils', 's') + ' Pilih Menu</button><button class="btn luar" data-a="acakHariIni">' + ik('shuffle', 's') + ' Acak Menu</button></div>';
      else {
        var sudah = h.status === 'sudah dimasak';
        html += '<div class="nama-besar" style="margin-bottom:4px">' + esc(h.menu.nama) + '</div>' + barisTambahan(h) + '<div class="chips" style="margin:12px 0 20px">' + chipKat(h.menu.kategori) + '<span class="chip polos">' + (h.tambahan.length ? 'Total ' : 'Estimasi ') + rp(h.biaya) + '</span>' + (h.status === 'diganti' ? '<span class="chip diganti">Diganti</span>' : '') + '</div>';
        if (sudah) html += '<div class="kolom rapat"><div class="info baris">' + ik('check-circle') + '<span>Sudah dimasak' + (h.dimasakOleh ? ' oleh ' + esc(h.dimasakOleh) : '') + '. Terima kasih! 🙏</span></div><button class="btn hijau" data-a="nilai">' + ik('star', 's') + ' Beri Nilai</button><button class="btn luar" data-a="tambahMenu">' + ik('plus', 's') + ' Tambah Menu Lain</button><button class="tautan" style="justify-content:center" data-a="batalMasak">Batalkan tanda "sudah dimasak"</button></div>';
        else html += '<div class="kolom rapat"><button class="btn utama" data-a="masak">' + ik('check-circle', 's') + ' Sudah Dimasak' + (h.tambahan.length ? ' (semua menu)' : '') + '</button><div class="dua"><button class="btn luar" data-a="gantiAcak">' + ik('shuffle', 's') + ' Ganti Menu</button><button class="btn luar" data-a="tambahMenu">' + ik('plus', 's') + ' Menu Lain</button></div><button class="tautan" style="justify-content:center" data-a="pilih">Pilih menu sendiri…</button></div>';
      }
      html += '</div>';
      html += '<a class="kartu klik baris antar" href="#/jadwal" style="text-decoration:none;color:inherit"><div class="rata"><div class="label-kecil abu">Besok</div><div class="nama" style="margin-top:2px">' + (besok.menu ? esc(besok.menu.nama) + (besok.tambahan.length ? ' <span class="harga">+ ' + besok.tambahan.map(function (x) { return esc(x.nama); }).join(', ') + '</span>' : '') : besok.status === 'libur' ? 'Tidak masak (' + esc(besok.khusus ? besok.khusus.keterangan : 'libur') + ')' : '<span style="color:var(--teks2)">Belum ada menu</span>') + '</div></div>' + (besok.menu ? chipKat(besok.menu.kategori) : '') + '</a>';
      if (d.acara && d.acara.length) html += '<div class="kartu acara"><div class="label-kecil" style="color:var(--oranye-tua)">Acara mendatang</div>' + d.acara.map(function (x) { return '<a href="#/khusus" class="baris-item" style="text-decoration:none;color:inherit"><div class="rata"><div>' + esc(tglMedium(x.tanggal)) + '</div><div class="kecil-teks">' + esc(x.keterangan) + (x.aksi === 'lewati' ? ' • tidak masak' : '') + '</div>' + (x.menu.length ? '<div class="chips" style="margin-top:6px">' + x.menu.map(function (n) { return '<span class="chip polos">' + esc(n) + '</span>'; }).join('') + '</div>' : '') + '</div>' + ik('chev-r') + '</a>'; }).join('') + '</div>';
      d.usulan.forEach(function (u) {
        html += '<div class="kartu"><div class="label-kecil" style="color:var(--oranye-tua)">Usulan ganti menu</div><p style="margin:6px 0 12px"><b>' + esc(u.pengusul) + '</b> mengusulkan <b>' + esc(u.baru) + '</b> untuk ' + esc(tglMedium(u.tanggal)) + ' (sekarang: ' + esc(u.asal) + ').</p><div class="dua"><button class="btn hijau kecil" style="width:100%" data-a="setuju" data-id="' + u.id + '">' + ik('check', 's') + ' Setujui</button><button class="btn luar kecil" style="width:100%" data-a="tolak" data-id="' + u.id + '">Tolak</button></div></div>';
      });
      if (d.nilai.length) html += '<a class="kartu klik baris antar" href="#/rating" style="text-decoration:none;color:inherit;border-left:5px solid var(--oranye)"><div class="rata"><div class="nama">Ada ' + d.nilai.length + ' masakan yang belum Anda nilai</div><div class="harga">Sentuh untuk memberi bintang</div></div>' + ik('chev-r') + '</a>';
      html += '<div class="kartu"><div class="baris antar"><div class="nama" style="font-size:20px">Anggaran Minggu Ini</div><span class="' + (a.lewat ? 'angka-merah' : 'angka-hijau') + '">' + a.persen + '%</span></div><div class="progres' + (a.lewat ? ' lewat' : '') + '"><i style="width:' + Math.min(100, a.persen) + '%"></i></div><div class="harga">' + rp(a.terpakai) + ' dari ' + rp(a.batas) + ' minggu ini</div></div>';
      if (a.lewat) html += '<div class="waspada" role="alert">' + ik('alert') + '<span>Melebihi Anggaran Mingguan sebesar ' + rp(a.terpakai - a.batas) + '.</span></div>';
      ctx.el.innerHTML = html + '</div>';
      ctx.aksi({
        pilih: function () { sheetPilihMenu(d.hari, h.menu && h.menu.id); },
        tambahMenu: function () { sheetPilihMenu(d.hari, null, 'tambah', idMenuHari(h)); },
        gantiAcak: function (b) { sibuk(b, function () { return tulisSegarkan('jadwal.gantiAcak', { tanggal: d.hari }); }, 'Mengacak…').then(function (r) { Toast.ok('Diganti: ' + r.menu.nama + (r.diacak ? ' • ' + r.diacak + ' hari berikutnya ikut diacak ulang' : '')); }, function (er) { Toast.salah(er.message); }); },
        kontak: function () { formKontak(); }, nanti: function () { try { localStorage.setItem('jmk_nudge_kontak', '1'); } catch (e) { } Router.tampilkan({ diam: true }); },
        acakHariIni: function (b) { sibuk(b, function () { return tulisSegarkan('jadwal.acak', { dari: d.hari, sampai: d.hari }); }).then(function (r) { Toast.ok(r.diisi ? 'Menu hari ini sudah dipilihkan' : (r.pesan || 'Tidak ada menu yang cocok')); }, function (er) { Toast.salah(er.message); }); },
        masak: function () { optimis('jadwal.dimasak', { tanggal: d.hari, nilai: true }, function () { lokalDimasak(d.hari, true); }, 'Ditandai sudah dimasak').catch(function () { }); },
        batalMasak: function () { optimis('jadwal.dimasak', { tanggal: d.hari, nilai: false }, function () { lokalDimasak(d.hari, false); }).catch(function () { }); },
        nilai: function () { location.hash = '#/rating'; },
        setuju: function (b) {
          var uid = b.dataset.id, us = d.usulan.filter(function (x) { return x.id === uid; })[0];
          optimis('usulan.putuskan', { id: uid, setuju: true }, function () {
            patchCache('beranda.data', {}, function (bd) { bd.usulan = bd.usulan.filter(function (x) { return x.id !== uid; }); });
            if (us && us.menuBaru) { var m = infoMenu(us.menuBaru); if (m) lokalGanti(us.tanggal, m); }
          }, 'Usulan disetujui, menu diganti').catch(function () { });
        },
        tolak: function (b) {
          var uid = b.dataset.id;
          optimis('usulan.putuskan', { id: uid, setuju: false }, function () {
            patchCache('beranda.data', {}, function (bd) { bd.usulan = bd.usulan.filter(function (x) { return x.id !== uid; }); });
          }, 'Usulan ditolak').catch(function () { });
        }
      });
    });
  }
};

/* ================= MENU ================= */
HST.menu = { kat: 'Semua', cari: '' };
Halaman.menu = {
  nav: 'menu',
  muat: function () { return [['menu.list', {}]]; },
  render: function (ctx) {
    return Q('menu.list', {}).then(function (md) {
      if (ctx.basi()) return; var s = HST.menu;
      ctx.el.innerHTML = '<div class="kolom"><div><h2 class="judul">Daftar Menu</h2><p class="sub">Sentuh masakan untuk melihat, mengubah, atau menghapus</p></div>' +
        '<button class="btn utama" data-a="tambah">' + ik('plus', 's') + ' Tambah Masakan</button>' +
        '<div class="cari">' + ik('search') + '<input type="search" id="m-cari" placeholder="Cari masakan…" aria-label="Cari masakan" value="' + esc(s.cari) + '"></div>' +
        '<div class="filter" id="m-kat">' + ['Semua', 'Sayur', 'Lauk', 'Nasi', 'Camilan'].map(function (k) { return '<button data-k="' + k + '" class="' + (s.kat === k ? 'on' : '') + '">' + k + '</button>'; }).join('') + '</div>' +
        '<div class="daftar" id="m-daftar"></div></div>';
      var daftar = ctx.el.querySelector('#m-daftar');
      function gambar() {
        var h = md.menus.filter(function (m) { return (s.kat === 'Semua' || m.kategori === s.kat) && (!s.cari || m.nama.toLowerCase().indexOf(s.cari.toLowerCase()) >= 0); });
        daftar.innerHTML = h.length ? h.map(function (m) {
          var al = md.alergi[m.id];
          return '<button class="kartu klik baris-menu" data-a="lihat" data-id="' + m.id + '" style="text-align:left;width:100%"><span class="atas-baris">' + chipKat(m.kategori) + bintangHtml(m.rating) + (al ? '<span class="chip merah">' + ik('alert', 's') + 'Alergi: ' + esc(al.join(', ')) + '</span>' : '') + '</span><span class="nama">' + esc(m.nama) + '</span><span class="harga">' + rp(m.biaya) + ' • ' + esc(m.kesulitan) + '</span></button>';
        }).join('') : '<div class="kosong">' + ik('utensils') + '<p>Masakan tidak ditemukan</p></div>';
      }
      gambar();
      ctx.el.querySelector('#m-cari').addEventListener('input', function (e) { s.cari = e.target.value.trim(); gambar(); });
      ctx.el.querySelector('#m-kat').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; s.kat = b.dataset.k; ctx.el.querySelectorAll('#m-kat button').forEach(function (x) { x.classList.toggle('on', x === b); }); gambar(); });
      ctx.aksi({ lihat: function (b) { if (b.dataset.id.indexOf('tmp') === 0) return Toast.salah('Masih menyimpan, sebentar lagi…'); sheetDetailMenu(b.dataset.id); }, tambah: function () { formMenu(null); } });
    });
  }
};

/* ================= JADWAL ================= */
HST.jadwal = { mode: 'minggu', awal: null, bulan: null };
function jadwalRentang() {
  var s = HST.jadwal, hari = hariIniLokal();
  if (s.mode === 'minggu') { s.awal = s.awal || awalMinggu(hari); return { dari: s.awal, sampai: tambahHari(s.awal, 6) }; }
  var b = s.bulan || (s.bulan = hari.slice(0, 7) + '-01'), a = awalMinggu(b); return { dari: a, sampai: tambahHari(a, 41) };
}
function sheetHari(h, hariIni) {
  var utama = h.menu ? '<div class="baris-item" style="border-top:0"><div class="rata">' + esc(h.menu.nama) + '<div class="chips" style="margin-top:4px">' + chipKat(h.menu.kategori) + '<span class="harga">' + rp(h.menu.biaya) + '</span></div></div></div>' : '';
  var lain = h.tambahan.map(function (x) { return '<div class="baris-item"><div class="rata"><span class="plus" style="color:var(--hijau-tua)">+</span> ' + esc(x.nama) + '<div class="chips" style="margin-top:4px">' + chipKat(x.kategori) + '<span class="harga">' + rp(x.biaya) + '</span></div></div><button class="btn-ikon" data-hapus="' + x.id + '" aria-label="Hapus ' + esc(x.nama) + '" style="color:var(--bahaya)">' + ik('trash') + '</button></div>'; }).join('');
  var o = Lapis.buka('<div class="kepala"><h2>' + esc(tglMedium(h.tanggal)) + '</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom">' +
    bannerAlergi(h) +
    (h.status === 'libur' ? '<div class="kartu redup"><div class="nama" style="color:var(--teks2)">' + esc(h.khusus ? h.khusus.keterangan : 'Libur') + '</div><div class="harga">Tidak masak</div></div>' :
      h.menu ? '<div class="kartu"><div class="baris antar"><span class="chip ' + (h.status === 'sudah dimasak' ? 'dimasak' : h.status === 'diganti' ? 'diganti' : 'status') + '">' + esc(STATUS_TEKS[h.status] || h.status) + '</span>' + (h.tambahan.length ? '<b>Total ' + rp(h.biaya) + '</b>' : '') + '</div>' + utama + lain + '</div>' : '<div class="kartu redup"><div class="nama" style="color:var(--teks2)">Belum ada menu</div></div>') +
    (h.status !== 'libur' ? '<button class="btn utama" id="sh-ganti">' + ik(h.menu ? 'refresh' : 'utensils', 's') + (h.menu ? ' Ganti Menu Utama' : ' Pilih Menu') + '</button>' : '') +
    (h.status !== 'libur' && h.menu ? '<button class="btn luar" id="sh-tambah">' + ik('plus', 's') + ' Tambah Menu Lain (camilan, dll.)</button>' : '') +
    (h.menu && h.status !== 'sudah dimasak' && h.tanggal <= hariIni ? '<button class="btn hijau" id="sh-masak">' + ik('check-circle', 's') + ' Sudah Dimasak</button>' : '') +
    (h.menu ? '<button class="btn luar" id="sh-lihat">' + ik('file', 's') + ' Lihat Bahan & Langkah</button>' : '') + '</div>');
  var s = o.sheet, q = function (x) { return s.querySelector(x); };
  if (q('#sh-ganti')) q('#sh-ganti').onclick = function () { o.tutup(); sheetPilihMenu(h.tanggal, h.menu && h.menu.id); };
  if (q('#sh-tambah')) q('#sh-tambah').onclick = function () { o.tutup(); sheetPilihMenu(h.tanggal, null, 'tambah', idMenuHari(h)); };
  if (q('#sh-lihat')) q('#sh-lihat').onclick = function () { o.tutup(); sheetDetailMenu(h.menu.id); };
  if (q('#sh-masak')) q('#sh-masak').onclick = function () { o.tutup(); optimis('jadwal.dimasak', { tanggal: h.tanggal, nilai: true }, function () { lokalDimasak(h.tanggal, true); }, 'Ditandai sudah dimasak').catch(function () { }); };
  s.addEventListener('click', function (e) { var b = e.target.closest('[data-hapus]'); if (!b) return; var id = b.dataset.hapus; o.tutup(); optimis('jadwal.hapusTambahan', { id: id }, function () { lokalHapusTambahan(h.tanggal, id); }, 'Menu tambahan dihapus').catch(function () { }); });
}
Halaman.jadwal = {
  nav: 'jadwal',
  muat: function () { return [['jadwal.rentang', jadwalRentang()]]; },
  sesudahRender: function () { var s = HST.jadwal; if (s.mode === 'minggu') Data.prefetch([['jadwal.rentang', { dari: tambahHari(s.awal, 7), sampai: tambahHari(s.awal, 13) }], ['jadwal.rentang', { dari: tambahHari(s.awal, -7), sampai: tambahHari(s.awal, -1) }]]); },
  render: function (ctx) {
    var s = HST.jadwal, r = jadwalRentang();
    return Q('jadwal.rentang', r).then(function (d) {
      if (ctx.basi()) return; var hari = d.hariIni, tampil = d.hari, html = '';
      var judulRentang = s.mode === 'minggu' ? tglRingkas(r.dari) + ' – ' + tglRingkas(r.sampai) + ' ' + utc(r.sampai).getUTCFullYear() : BULAN[utc(s.bulan).getUTCMonth()] + ' ' + utc(s.bulan).getUTCFullYear();
      html += '<div class="kolom"><div class="seg" role="tablist"><button class="' + (s.mode === 'minggu' ? 'on' : '') + '" data-a="mode" data-m="minggu" role="tab">Mingguan</button><button class="' + (s.mode === 'bulan' ? 'on' : '') + '" data-a="mode" data-m="bulan" role="tab">Bulanan</button></div>';
      html += '<button class="btn utama" data-a="acak">' + ik('shuffle', 's') + ' Acak Menu</button>';
      html += '<div class="nav-minggu"><button class="btn-ikon" data-a="mundur" aria-label="Sebelumnya">' + ik('chev-l') + '</button><b>' + judulRentang + '</b><button class="btn-ikon" data-a="maju" aria-label="Berikutnya">' + ik('chev-r') + '</button></div>';
      if (s.mode === 'minggu') {
        html += '<div class="kolom rapat dua-kol">' + tampil.map(function (h) {
          var ini = h.tanggal === hari, lalu = h.tanggal < hari, label = (ini ? 'Hari Ini • ' : '') + tglPendek(h.tanggal), lb = 'text-transform:none;letter-spacing:0;font-size:16px';
          if (h.status === 'libur') return '<div class="kartu redup" style="opacity:' + (lalu ? .7 : 1) + '"><div class="baris antar"><span class="label-kecil abu" style="' + lb + '">' + esc(label) + '</span><span class="chip polos">Hari Khusus / Libur</span></div><div class="nama" style="margin-top:8px;color:var(--teks2)">' + esc(h.khusus ? h.khusus.keterangan : 'Libur') + '</div></div>';
          if (!h.menu) return '<div class="kartu' + (ini ? ' aksen' : '') + '"><div class="baris antar"><span class="label-kecil abu" style="' + lb + '">' + esc(label) + '</span><span class="chip polos">Belum ada menu</span></div>' + (lalu ? '' : '<div style="margin-top:8px"><button class="tautan" data-a="ganti" data-t="' + h.tanggal + '">' + ik('plus', 's') + 'Pilih Menu</button></div>') + '</div>';
          var cls = h.status === 'sudah dimasak' ? 'dimasak' : h.status === 'diganti' ? 'diganti' : 'status';
          return '<div class="kartu' + (ini ? ' aksen' : '') + (h.khusus ? ' acara' : '') + '"><div class="baris antar"><span class="label-kecil' + (ini ? '' : ' abu') + '" style="' + lb + '">' + esc(label) + '</span><span class="chip ' + cls + '">' + esc(STATUS_TEKS[h.status] || h.status) + '</span></div>' +
            (h.khusus ? '<div class="kecil-teks" style="margin-top:4px">' + ik('calendar', 's') + ' ' + esc(h.khusus.keterangan) + '</div>' : '') +
            '<button class="nama" data-a="hari" data-t="' + h.tanggal + '" style="display:block;text-align:left;margin:6px 0 4px;width:100%">' + esc(h.menu.nama) + '</button>' + barisTambahan(h) +
            (h.alergi.length ? '<div class="pesan-salah" style="margin:6px 0">' + ik('alert', 's') + ' Alergi: ' + esc(h.alergi.join(', ')) + '</div>' : '') +
            '<div class="baris antar" style="margin-top:8px">' + chipKat(h.menu.kategori) + (h.status === 'sudah dimasak' ? '<span class="tautan" style="color:var(--hijau)">' + ik('check-circle', 's') + 'Selesai</span>' : '<span class="baris" style="gap:14px"><button class="tautan" data-a="tambahMenu" data-t="' + h.tanggal + '">+ Menu</button><button class="tautan" data-a="ganti" data-t="' + h.tanggal + '">Ganti Menu</button></span>') + '</div></div>';
        }).join('') + '</div>';
      } else {
        html += '<div class="bulan">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (x) { return '<div class="hdr">' + x + '</div>'; }).join('') + tampil.map(function (h) {
          var luar = h.tanggal.slice(0, 7) !== s.bulan.slice(0, 7);
          return '<button class="sel' + (h.tanggal === hari ? ' ini' : '') + (h.status === 'libur' ? ' libur' : '') + (luar ? ' luar-bulan' : '') + '" data-a="hari" data-t="' + h.tanggal + '" aria-label="' + esc(tglMedium(h.tanggal)) + '"><b>' + utc(h.tanggal).getUTCDate() + '</b>' + (h.menu ? '<span class="titik-kat ' + esc(h.menu.kategori) + (h.status === 'sudah dimasak' ? ' sudah' : '') + '"></span><small>' + esc(h.menu.nama) + (h.tambahan.length ? ' +' + h.tambahan.length : '') + '</small>' : h.status === 'libur' ? '<small>' + esc(h.khusus ? h.khusus.keterangan : 'Libur') + '</small>' : '') + '</button>';
        }).join('') + '</div><p class="harga" style="text-align:center">Sentuh tanggal untuk melihat atau mengganti menu</p>';
      }
      if (s.mode === 'minggu' && s.awal !== awalMinggu(hari)) html += '<button class="btn luar" data-a="ini">Kembali ke minggu ini</button>';
      ctx.el.innerHTML = html + '</div>';
      var byTgl = {}; tampil.forEach(function (h) { byTgl[h.tanggal] = h; });
      ctx.aksi({
        mode: function (b) { s.mode = b.dataset.m; Router.tampilkan({ diam: true }); },
        mundur: function () { geser(-1); }, maju: function () { geser(1); }, ini: function () { s.awal = awalMinggu(hari); Router.tampilkan({ diam: true }); },
        ganti: function (b) { var h = byTgl[b.dataset.t]; sheetPilihMenu(h.tanggal, h.menu && h.menu.id); },
        tambahMenu: function (b) { var h = byTgl[b.dataset.t]; sheetPilihMenu(h.tanggal, null, 'tambah', idMenuHari(h)); },
        hari: function (b) { sheetHari(byTgl[b.dataset.t], hari); },
        acak: function () {
          var dari = s.mode === 'minggu' ? r.dari : s.bulan, sampai = s.mode === 'minggu' ? r.sampai : tambahHari(tambahHari(s.bulan.slice(0, 7) + '-01', 32).slice(0, 8) + '01', -1);
          if (dari < hari) dari = hari; if (sampai < dari) return Toast.salah('Rentang ini sudah lewat. Pilih minggu/bulan berikutnya.');
          var l = Lapis.buka('<h2 class="nama" style="margin-bottom:6px">Acak Menu</h2><p style="margin-bottom:18px">Untuk ' + esc(tglRingkas(dari)) + ' – ' + esc(tglRingkas(sampai)) + '. Menu yang disukai dan berbintang tinggi lebih sering dipilih; alergi, hari libur, dan hari acara dilewati.</p><div class="kolom rapat"><button class="btn utama" data-m="isi">' + ik('shuffle', 's') + ' Isi Hari yang Kosong</button><button class="btn luar" data-m="timpa">Acak Ulang Semua (kecuali yang sudah dimasak)</button><button class="btn luar" data-tutup>Batal</button></div>', { dialog: true });
          l.el.addEventListener('click', function (e) {
            var b = e.target.closest('[data-m]'); if (!b) return; var timpa = b.dataset.m === 'timpa';
            sibuk(b, function () { return tulisSegarkan('jadwal.acak', { dari: dari, sampai: sampai, timpa: timpa }); }).then(function (res) { l.tutup(); Toast.ok(res.diisi ? res.diisi + ' hari terisi' + (res.dilewati.length ? ', ' + res.dilewati.length + ' hari tidak ada menu cocok' : '') : (res.pesan || 'Tidak ada menu yang cocok')); }, function (er) { l.tutup(); Toast.salah(er.message); });
          });
        }
      });
      function geser(n) { if (s.mode === 'minggu') s.awal = tambahHari(s.awal, 7 * n); else { var a = utc(s.bulan); a.setUTCMonth(a.getUTCMonth() + n); s.bulan = strTgl(a).slice(0, 7) + '-01'; } Data.prefetch(Halaman.jadwal.muat(), true); Router.tampilkan({ diam: true }); }
    });
  }
};

/* ================= BELANJA ================= */
Halaman.belanja = {
  nav: 'belanja',
  muat: function () { return [['belanja.daftar', {}]]; },
  render: function (ctx) {
    return Q('belanja.daftar', {}).then(function (d) {
      if (ctx.basi()) return; var hari = hariIni_(), m = d.meta, aktif = '';
      if (m && m.dari === hari) aktif = m.sampai === tambahHari(hari, 2) ? '3' : m.sampai === tambahHari(hari, 6) ? '7' : 'x'; else if (m) aktif = 'x';
      var urut = [['SAYUR', 'Sayur'], ['LAUK', 'Lauk'], ['BUMBU', 'Bumbu'], ['LAINNYA', 'Lainnya']], html = '<div class="kolom"><div><h2 class="judul">Daftar Belanja</h2>' + (m ? '<p class="sub">' + esc(tglRingkas(m.dari)) + ' – ' + esc(tglRingkas(m.sampai)) + ' • ' + m.hari + ' hari masak</p>' : '<p class="sub">Dibuat otomatis dari jadwal masak</p>') + '</div>';
      html += '<div class="filter" role="group" aria-label="Rentang hari"><button class="' + (aktif === '3' ? 'on' : '') + '" data-a="rentang" data-n="3">3 Hari</button><button class="' + (aktif === '7' ? 'on' : '') + '" data-a="rentang" data-n="7">7 Hari</button><button class="' + (aktif === 'x' ? 'on' : '') + '" data-a="tanggal">' + ik('calendar', 's') + ' Pilih Tanggal</button></div>';
      if (!d.items.length) html += '<div class="kosong">' + ik('cart') + '<p>' + (m ? 'Tidak ada bahan pada rentang ini.' : 'Belum ada daftar belanja.<br>Pilih <b>3 Hari</b> atau <b>7 Hari</b> di atas.') + '</p></div>';
      urut.forEach(function (g) {
        var it = d.items.filter(function (x) { return x.kategori === g[0]; }); if (!it.length) return;
        html += '<div class="grup-judul">' + g[1].toUpperCase() + '</div><div class="kolom rapat">' + it.map(function (x) {
          return '<div class="item' + (x.centang ? ' centang' : '') + '"><button class="kotak" data-a="cek" data-id="' + x.id + '" role="checkbox" aria-checked="' + x.centang + '" aria-label="' + esc(x.nama) + '">' + ik('check', 's') + '</button><button class="isi" data-a="cek" data-id="' + x.id + '"><span class="nm">' + esc(x.nama) + '</span><span class="jml">' + (x.jumlah ? fmtJml(x.jumlah) + ' ' + esc(x.satuan) : '') + '</span></button><button class="btn-ikon" data-a="ubah" data-id="' + x.id + '" aria-label="Ubah ' + esc(x.nama) + '">' + ik('edit', 's') + '</button></div>';
        }).join('') + '</div>';
      });
      html += '<button class="btn luar" data-a="tambah">' + ik('plus', 's') + ' Tambah Barang</button>';
      if (m) html += '<div class="total-bar"><span>Estimasi Total Belanja</span><span class="angka-hijau" style="font-size:22px">' + rp(m.estimasi) + '</span></div>';
      ctx.el.innerHTML = html + '</div>';
      var byId = {}; d.items.forEach(function (x) { byId[x.id] = x; });
      function buat(dari, sampai, tutup) { return tulisSegarkan('belanja.buat', { dari: dari, sampai: sampai }).then(function (r) { if (tutup) tutup(); Toast.ok('Daftar belanja dibuat (' + r.jumlah + ' barang)'); }, function (er) { Toast.salah(er.message); }); }
      ctx.aksi({
        rentang: function (b) { buat(hari, tambahHari(hari, +b.dataset.n - 1)); },
        tanggal: function () {
          var o = Lapis.buka('<div class="kepala"><h2>Pilih Tanggal</h2><button class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom"><div class="isian"><label for="b-dari">Dari tanggal</label><input type="date" id="b-dari" value="' + hari + '"></div><div class="isian"><label for="b-sampai">Sampai tanggal</label><input type="date" id="b-sampai" value="' + tambahHari(hari, 4) + '"></div><button class="btn hijau" id="b-ok">' + ik('cart', 's') + ' Buat Daftar Belanja</button></div>');
          o.sheet.querySelector('#b-ok').onclick = function (e) { var a = o.sheet.querySelector('#b-dari').value, z = o.sheet.querySelector('#b-sampai').value; if (!a || !z || a > z) return Toast.salah('Periksa lagi tanggalnya.'); sibuk(e.currentTarget, function () { return buat(a, z, o.tutup); }); };
        },
        cek: function (b) { var x = byId[b.dataset.id]; if (x.id.indexOf('tmp') === 0) return; var v = !x.centang; optimis('belanja.centang', { id: x.id, nilai: v }, function () { patchCache('belanja.daftar', {}, function (dd) { dd.items.forEach(function (i) { if (i.id === x.id) i.centang = v; }); }); }).catch(function () { }); },
        tambah: function () { formBarang(null); }, ubah: function (b) { var x = byId[b.dataset.id]; if (x.id.indexOf('tmp') === 0) return; formBarang(x); }
      });
    });
  }
};
function hariIni_() { return hariIniLokal(); }
function formBarang(x) {
  var o = Lapis.buka('<form id="fb" novalidate><div class="kepala"><h2>' + (x ? 'Ubah Barang' : 'Tambah Barang') + '</h2><button type="button" class="btn-ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="kolom"><div class="isian"><label for="fb-nama">Nama barang</label><input type="text" id="fb-nama" name="nama" maxlength="60" value="' + esc(x ? x.nama : '') + '" autofocus autocomplete="off"></div><div class="dua"><div class="isian"><label for="fb-jml">Jumlah</label><input type="number" id="fb-jml" name="jumlah" inputmode="decimal" step="any" min="0" value="' + esc(x ? x.jumlah : '') + '"></div><div class="isian"><label for="fb-sat">Satuan</label><input type="text" id="fb-sat" name="satuan" maxlength="15" value="' + esc(x ? x.satuan : '') + '" list="dl-satuan2"></div></div>' + (x ? '<button type="button" class="btn bahaya" id="fb-hapus">' + ik('trash', 's') + ' Hapus Barang</button>' : '') + '<button type="submit" class="btn hijau" id="fb-ok">' + ik('check', 's') + ' Simpan</button></div><datalist id="dl-satuan2">' + 'buah ikat siung gr kg ml liter sdm sdt papan bungkus butir batang ruas lembar'.split(' ').map(function (s) { return '<option value="' + s + '">'; }).join('') + '</datalist></form>');
  var f = o.sheet.querySelector('#fb');
  f.addEventListener('submit', function (e) {
    e.preventDefault(); bersihGalat(f); var p = { id: x && x.id, nama: f.nama.value.trim(), jumlah: f.jumlah.value || 0, satuan: f.satuan.value.trim() };
    if (!p.nama) return tampilGalat(new ApiError('VALIDATION', 'Nama barang wajib diisi.', { nama: 'Nama barang wajib diisi.' }), f);
    o.tutup(); var temp = 'tmp' + Date.now();
    optimis(x ? 'belanja.ubah' : 'belanja.tambah', p, function () {
      patchCache('belanja.daftar', {}, function (d) {
        if (x) d.items.forEach(function (i) { if (i.id === x.id) { i.nama = p.nama; i.jumlah = +p.jumlah || 0; i.satuan = p.satuan; } });
        else d.items.push({ id: temp, nama: p.nama, jumlah: +p.jumlah || 0, satuan: p.satuan, kategori: 'LAINNYA', centang: false, manual: true });
      });
    }, 'Berhasil disimpan').catch(function () { });
  });
  if (x) f.querySelector('#fb-hapus').onclick = function () { o.tutup(); optimis('belanja.hapus', { id: x.id }, function () { patchCache('belanja.daftar', {}, function (d) { d.items = d.items.filter(function (i) { return i.id !== x.id; }); }); }, 'Barang dihapus').catch(function () { }); };
}
