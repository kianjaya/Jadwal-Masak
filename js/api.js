/* api.js — klien API + lapisan data (pola gas-scale-turbo2):
   POST text/plain tanpa preflight · batas waktu 45 dtk · ulang otomatis untuk BACA & SERVER_BUSY
   · cache SWR 30 dtk · dedupe · epoch tulis · penggabung batch per tik · prefetch · cache tahan F5. */
var CFG = window.CONFIG || {};
var BACA = {};
('anggota.pilihan auth.boot beranda.data menu.list jadwal.rentang belanja.daftar pref.saya rating.data statistik.data khusus.list anggota.list anggaran.data pengaturan.data log.list notif.kuras').split(' ').forEach(function (a) { BACA[a] = 1; });
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }

var Muat = {
  n: 0, el: null, t: null,
  mulai: function () { if (!this.el) this.el = document.getElementById('muat'); this.n++; var e = this.el; clearTimeout(this.t); this.t = setTimeout(function () { e.className = 'jalan'; }, 250); },
  selesai: function () { this.n = Math.max(0, this.n - 1); if (this.n) return; var e = this.el; clearTimeout(this.t); if (e.className === 'jalan') { e.className = 'selesai'; setTimeout(function () { if (!Muat.n) e.className = ''; }, 500); } }
};

var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.masuk') Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch') Data.setelahTulis(action, o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa alamat /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        self.putus = false; Shell.putus(false);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true; Shell.putus(true);      // TULIS tidak pernah diulang otomatis saat jaringan putus
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak ada koneksi internet.');
      });
  },
  hangatkan: function (l) {
    try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).then(function (r) { if (r && r.diproses) Data.catatKuras(r); }).catch(function () { }); }, 600);

/* Peta invalidasi terarah (gas-scale-turbo2): aksi tulis hanya membasikan cache yang benar-benar terdampak,
   sehingga pindah ke tab lain yang tidak berubah tetap 0 ms & 0 panggilan jaringan. */
var TERDAMPAK = {
  'belanja.centang': ['belanja.daftar', 'log.list'],
  'belanja.tambah': ['belanja.daftar', 'log.list'],
  'belanja.ubah': ['belanja.daftar', 'log.list'],
  'belanja.hapus': ['belanja.daftar', 'log.list'],
  'belanja.buat': ['belanja.daftar', 'log.list'],
  'pref.set': ['pref.saya', 'menu.list', 'beranda.data', 'jadwal.rentang', 'log.list'],
  'rating.beri': ['rating.data', 'beranda.data', 'menu.list', 'statistik.data', 'auth.boot', 'log.list'],
  'anggota.kontakSaya': ['anggota.list', 'auth.boot', 'beranda.data', 'log.list'],
  'anggota.simpan': ['anggota.list', 'anggota.pilihan', 'auth.boot', 'beranda.data', 'log.list'],
  'anggota.hapus': ['anggota.list', 'anggota.pilihan', 'auth.boot', 'beranda.data', 'log.list'],
  'pengaturan.simpan': ['pengaturan.data', 'anggaran.data', 'beranda.data', 'auth.boot', 'log.list'],
  'pengaturan.rahasia': ['pengaturan.data', 'log.list'],
  'menu.simpan': ['menu.list', 'beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'pref.saya', 'khusus.list', 'log.list'],
  'menu.hapus': ['menu.list', 'beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'pref.saya', 'khusus.list', 'auth.boot', 'log.list'],
  'jadwal.dimasak': ['beranda.data', 'jadwal.rentang', 'rating.data', 'statistik.data', 'auth.boot', 'log.list'],
  'jadwal.ganti': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'khusus.list', 'log.list'],
  'jadwal.gantiAcak': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'log.list'],
  'jadwal.tambah': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'khusus.list', 'log.list'],
  'jadwal.hapus': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'khusus.list', 'log.list'],
  'jadwal.gantiTambahan': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'khusus.list', 'log.list'],
  'jadwal.hapusTambahan': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'khusus.list', 'log.list'],
  'jadwal.acak': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'statistik.data', 'log.list'],
  'usulan.buat': ['beranda.data', 'auth.boot', 'log.list'],
  'usulan.putuskan': ['beranda.data', 'jadwal.rentang', 'anggaran.data', 'auth.boot', 'log.list'],
  'khusus.simpan': ['khusus.list', 'beranda.data', 'jadwal.rentang', 'anggaran.data', 'log.list'],
  'khusus.hapus': ['khusus.list', 'beranda.data', 'jadwal.rentang', 'anggaran.data', 'log.list']
};

var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000, hasilKuras: null,
  catatKuras: function (r) { this.hasilKuras = r; },
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) {
      if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
      return Promise.resolve(e.d);
    }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h }; self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 12);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
          paket.forEach(function (j, i) {
            var r = hasil[i] || {};
            if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
            if (r.ok) j.ok(r.data);
            else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message, (r.error || {}).fields)); }
          });
        }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  /* Setelah TULIS: hanya cache yang terdampak ditandai wajib-ambil-baru; hasil _sesudah langsung mengisi cache (0 panggilan tambahan) */
  setelahTulis: function (aksi, minta, hasil) {
    this.epoch++; var c = this.c, self = this, sama = true, ada = false, kena = TERDAMPAK[aksi] || null;
    var lama = {}; Object.keys(c).forEach(function (k) { lama[k] = c[k].h; });
    Object.keys(c).forEach(function (k) {
      if (!kena || kena.indexOf(k.split('|')[0]) >= 0) { c[k].basi = true; c[k].tulis = true; }
    });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) { var k = self.kunci(q[0], q[1]), h = hashData(r.data); ada = true; if (lama[k] !== h) sama = false; self.c[k] = { d: r.data, t: Date.now(), h: h }; } });
    this.sama = ada && sama;   // true bila jawaban server persis sama dengan tampilan optimis → tidak perlu menggambar ulang
    this.simpanSesi();
    clearTimeout(this._pf); this._pf = setTimeout(function () { Shell.prefetchTerdampak(); }, 100);   // segarkan semua cache terdampak dalam 1 batch latar
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { localStorage.removeItem('jmk_swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); else if (self.c[k] && self.c[k].tulis && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () {
    try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { if (!Data.c[k].tulis) o[k] = Data.c[k]; }); localStorage.setItem('jmk_swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { }
  }, 300),
  pulihkanSesi: function () { try { var o = JSON.parse(localStorage.getItem('jmk_swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* Sesi: pilihan nama diingat ponsel (tanpa PIN, sesuai PRD). Cache & rangka disimpan di localStorage per pengguna. */
var Sesi = {
  token: '', me: null, uid: '',
  muat: function () { try { var o = JSON.parse(localStorage.getItem('jmk_sesi') || 'null'); if (o && o.token && o.me) { this.token = API.token = o.token; this.me = o.me; this.uid = o.me.id; return true; } } catch (e) { } return false; },
  simpan: function (token, me) { this.token = API.token = token; this.me = me; this.uid = me.id; try { localStorage.setItem('jmk_sesi', JSON.stringify({ token: token, me: me })); } catch (e) { } },
  simpanToken: function (t) { this.token = t; try { var o = JSON.parse(localStorage.getItem('jmk_sesi') || '{}'); o.token = t; localStorage.setItem('jmk_sesi', JSON.stringify(o)); } catch (e) { } },
  bootTersimpan: function () { try { return JSON.parse(localStorage.getItem('jmk_boot_' + this.uid) || 'null'); } catch (e) { return null; } },
  simpanBoot: function (b) { try { localStorage.setItem('jmk_boot_' + this.uid, JSON.stringify(b)); } catch (e) { } },
  hapus: function () { var u = this.uid; Data.hapusSemua(); try { localStorage.removeItem('jmk_sesi'); localStorage.removeItem('jmk_boot_' + u); } catch (e) { } this.token = API.token = ''; this.me = null; this.uid = ''; },
  keluar: function () { this.hapus(); location.hash = ''; App.layarNama(); },
  berakhir: function (msg) { if (!this.me) return; Toast.salah(msg || 'Silakan pilih nama Anda lagi.'); this.keluar(); }
};

['pagehide', 'visibilitychange'].forEach(function (ev) { window.addEventListener(ev, function () { if (ev === 'pagehide' || document.hidden) Data.simpanSesi(); }); });
