/* DocUsaha (Doc-U) v1.6.2 — dibuat otomatis oleh build.mjs dari folder src/. */
/* ==========================================================================
 * DocUsaha (Doc-U) — Plugin Obsidian
 * Laptop (Windows/Mac/Linux) & HP (Android/iOS) · Server: Google Sheet + Apps Script
 * ========================================================================== */
'use strict';
const obsidian = require('obsidian');
const { Plugin, ItemView, Modal, Notice, PluginSettingTab, Setting, requestUrl, Platform, setIcon, normalizePath, TFile } = obsidian;

/* ==========================================================================
 * DocUsaha (Doc-U) — CORE ENGINE
 * Logika bisnis bersama. File ini dipakai oleh:
 *   1. Server Google Apps Script (Code.gs)  -> penyimpanan = Google Sheet
 *   2. Plugin Obsidian mode demo            -> penyimpanan = data lokal
 * Jangan edit Code.gs / main.js secara langsung bagian CORE; edit file ini
 * lalu jalankan `node build.mjs`.
 * ========================================================================== */

var DOCU_VERSION = '1.6.2';
var DOCU_CABANG = ['Berau', 'Tarakan', 'Samarinda', 'Palu'];

/* Daftar barang diambil dari header tab buku stok di Google Sheet DocUsaha */
var DOCU_PRODUK = [
  ['AG150', 'AG 150', 'Gabus', '100 KG', 'pcs', 'AG 150 (100 KG)'],
  ['AG120', 'AG 120', 'Gabus', '70 KG', 'pcs', 'AG 120 (70 KG)'],
  ['75TS1', '75T S1', 'Gabus', '40/50 KG', 'pcs', '75T S1 (40/50 KG)'],
  ['75PS1', '75P S1', 'Gabus', '30/35 KG', 'pcs', '75P S1 (30/35 KG)'],
  ['75CPR', '75 CPR', 'Gabus', '', 'pcs', '75 CPR'],
  ['50NW', '50NW', 'Gabus', '25 KG', 'pcs', '50NW (25 KG)'],
  ['50S1', '50 S1', 'Gabus', '20 KG', 'pcs', '50 S1 (20 KG)'],
  ['35S1', '35 S1', 'Gabus', '15 TEBAL', 'pcs', '35 S1 (15 TEBAL)'],
  ['35S2', '35 S2', 'Gabus', '15 TIPIS', 'pcs', '35 S2 (15 TIPIS)'],
  ['50CPR', '50 CPR', 'Gabus', '20 KG CEPER', 'pcs', '50 CPR (20 KG CEPER)'],
  ['30K', '30 K', 'Gabus', '10 KG', 'pcs', '30 K (10 KG)'],
  ['10KPROFIL', '10 K PROFIL', 'Gabus', '10 KG CEPER', 'pcs', '10 K PROFIL (10 KG CEPER)'],
  ['TANGGUNG', 'TANGGUNG', 'Gabus', '5 KG', 'pcs', 'TANGGUNG (5 KG)'],
  ['5KGPROFIL', '5 KG PROFIL', 'Gabus', '5 KG CPR', 'pcs', '5 KG PROFIL (5 KG CPR)'],
  ['WAWAN', 'WAWAN', 'Gabus', '3 KG', 'pcs', 'WAWAN (3KG)'],
  ['TUTUPAG75', 'TUTUP AG 75', 'Gabus', 'Tutup', 'pcs', 'TUTUP AG 75'],
  ['LBR1CM', 'Lembaran 1 CM', 'Lembaran', '1 CM', 'lembar', '1CM'],
  ['LBR2CM', 'Lembaran 2 CM', 'Lembaran', '2 CM', 'lembar', '2CM'],
  ['LBR3CM', 'Lembaran 3 CM', 'Lembaran', '3 CM', 'lembar', '3CM'],
  ['LBR4CM', 'Lembaran 4 CM', 'Lembaran', '4 CM', 'lembar', '4CM'],
  ['LBR5CM', 'Lembaran 5 CM', 'Lembaran', '5 CM', 'lembar', '5CM'],
  ['LBR7CM', 'Lembaran 7 CM', 'Lembaran', '7 CM', 'lembar', '7CM'],
  ['LBR8CM', 'Lembaran 8 CM', 'Lembaran', '8 CM', 'lembar', '8CM'],
  ['LBR10CM', 'Lembaran 10 CM', 'Lembaran', '10 CM', 'lembar', '10CM'],
  ['LBR50CM', 'Lembaran 50 CM', 'Lembaran', '50 CM', 'lembar', '50CM']
];

/* v1.4: nama barang Cabang Berau sesuai laporan Word Berau (huruf kapital): [sku, nama, kategori, grosir, eceran].
   Harga diambil dari buku kas Desember 2026 dan hanya dipakai bila harga di Stok masih 0. */
/* cabang yang punya daftar barang laporan sendiri (Berau 13 barang, Tarakan 25 barang sejak v1.5.0) */
var DOCU_CABANG_BARANG = ['Berau', 'Tarakan'];
var DOCU_BARANG_BERAU = [
  ['75TS1', '75T', 'Gabus', 134000, 140000], ['75PS1', '75P', 'Gabus', 115000, 122000], ['35STD', '35 STD', 'Gabus', 78000, 85000],
  ['NEW', 'NEW', 'Gabus', 90000, 96000], ['30K', '30K', 'Gabus', 50000, 55000], ['TANGGUNG', 'TGG', 'Gabus', 44000, 48000],
  ['WAWAN', 'WW', 'Gabus', 43000, 46000], ['AG120', '120', 'Gabus', 0, 0], ['LBR2CM', '2 CM', 'Lembaran', 1100000, 1100000],
  ['LBR3CM', '3 CM', 'Lembaran', 1100000, 1100000], ['LBR5CM', '5 CM', 'Lembaran', 1100000, 1100000],
  ['LBR8CM', '8 CM', 'Lembaran', 1035000, 1035000], ['LBR25CM', '25 CM', 'Lembaran', 0, 0]
];
/* v1.5.0: nama barang Cabang Tarakan sesuai laporan stok Tarakan. Harga dari buku kas 25 & 26 November 2026, hanya dipakai bila harga di Stok masih 0. */
var DOCU_BARANG_TARAKAN = [
  ['AG150', '150', 'Gabus', 0, 0], ['AG120', '120', 'Gabus', 197000, 197000], ['75TS1', '75T', 'Gabus', 123000, 130000],
  ['75PS1', '75P', 'Gabus', 112000, 115000], ['75CPR', '75CPR', 'Gabus', 0, 0], ['50NW', '50NW', 'Gabus', 84000, 84000],
  ['50S1', '50S1', 'Gabus', 79000, 79000], ['35S1', '35S1', 'Gabus', 76000, 76000], ['35S2', '35S2', 'Gabus', 57000, 65000],
  ['50CPR', '50CPR', 'Gabus', 0, 0], ['30K', '30K', 'Gabus', 48000, 55000], ['10KPROFIL', '10KG', 'Gabus', 0, 0],
  ['TANGGUNG', 'TGG (5KG)', 'Gabus', 40000, 45000], ['5KGPROFIL', '5KG PROFIL', 'Gabus', 0, 0], ['WAWAN', 'WWN', 'Gabus', 0, 0],
  ['TUTUPAG75', 'TTP', 'Gabus', 0, 0], ['LBR1CM', '1 CM', 'Lembaran', 1045000, 1045000], ['LBR2CM', '2 CM', 'Lembaran', 0, 0],
  ['LBR3CM', '3 CM', 'Lembaran', 0, 0], ['LBR4CM', '4 CM', 'Lembaran', 1045000, 1045000], ['LBR5CM', '5 CM', 'Lembaran', 0, 0],
  ['LBR7CM', '7 CM', 'Lembaran', 0, 0], ['LBR8CM', '8 CM', 'Lembaran', 0, 0], ['LBR10CM', '10 CM', 'Lembaran', 0, 0],
  ['LBR50CM', '50 CM', 'Lembaran', 0, 0]
];
var DOCU_DAFTAR_BARANG = { Berau: DOCU_BARANG_BERAU, Tarakan: DOCU_BARANG_TARAKAN };

var DOCU_PENYEBAB_RUSAK = ['Pecah saat bongkar muat', 'Rusak di gudang', 'Retur pelanggan', 'Cacat dari supplier', 'Lainnya'];
var DOCU_STATUS_PESANAN = ['Baru', 'Disiapkan', 'Siap Diambil', 'Selesai', 'Batal'];

var DOCU_KATEGORI_PENGELUARAN = [
  'Ongkir/Ekspedisi & BBM', 'Plastik & Lakban Packing', 'Konsumsi & Air Minum',
  'Listrik/Air/Internet', 'Perawatan Toko', 'Lain-lain'
];

var DOCU_TABLES = {
  Pengguna: ['username', 'salt', 'hash', 'nama', 'role', 'cabang', 'aktif', 'dibuat'],
  Token: ['scope', 'token', 'bulan', 'versi', 'dibuat', 'oleh'],
  Sesi: ['sid', 'username', 'role', 'cabang', 'scope', 'token', 'dibuat', 'terakhir', 'perangkat', 'deviceId', 'platform', 'kunciHash', 'versi'],
  Barang: ['sku', 'cabang', 'nama', 'kategori', 'ukuran', 'satuan', 'stok', 'minStok', 'hargaGrosir', 'hargaEceran', 'hpp', 'terjual', 'kolomBuku', 'diperbarui', 'batasAman', 'nonaktif'],
  Transaksi: ['id', 'waktu', 'tanggal', 'jam', 'cabang', 'jenis', 'ref', 'deskripsi', 'nominal', 'metode', 'kategori', 'hpp', 'status', 'user', 'detail', 'foto', 'dihapus'],
  Pelanggan: ['id', 'nama', 'wa', 'catatan', 'cabang', 'totalBelanja', 'jumlahTransaksi', 'terakhir'],
  Karyawan: ['id', 'cabang', 'nama', 'jabatan', 'wa', 'rekening', 'skema', 'gajiPokok', 'tunjangan', 'lemburPerJam', 'maksKasbon', 'aktif'],
  Kasbon: ['id', 'waktu', 'cabang', 'karyawanId', 'nama', 'nominal', 'sisa', 'alasan', 'sumber', 'status', 'user', 'transaksiId', 'tanggal'],
  Piutang: ['id', 'waktu', 'cabang', 'transaksiId', 'nama', 'wa', 'total', 'terbayar', 'sisa', 'jatuhTempo', 'status', 'riwayat', 'dp', 'jadwal', 'lama', 'catatan'],
  Aktivitas: ['waktu', 'cabang', 'user', 'jenis', 'teks', 'nominal', 'sensitif', 'refId'],
  Audit: ['waktu', 'user', 'aksi', 'detail'],
  Pesanan: ['id', 'waktu', 'cabang', 'nama', 'wa', 'catatan', 'items', 'total', 'dp', 'metodeDp', 'jadwalAmbil', 'status', 'user', 'transaksiId', 'riwayat', 'foto'],
  Perangkat: ['deviceId', 'nama', 'platform', 'username', 'diblokir', 'pertama', 'terakhir'],
  Pengaturan: ['kunci', 'nilai', 'diperbarui'],
  Notifikasi: ['waktu', 'jenis', 'cabang', 'pesan', 'status', 'info', 'id', 'coba'],
  Operasi: ['opId', 'waktu', 'user', 'action', 'hasil'],
  Laporan: ['id', 'cabang', 'tanggal', 'status', 'kasSistem', 'kasFisik', 'selisih', 'alasan', 'keluar', 'disimpan', 'user', 'riwayat']
};

/* Kolom yang harus disimpan sebagai teks di Sheet (agar 08xx / tanggal tidak berubah) */
var DOCU_TEXT_COLS = ['waktu', 'tanggal', 'jam', 'bulan', 'token', 'wa', 'jatuhTempo', 'dibuat', 'terakhir',
  'diperbarui', 'sku', 'rekening', 'id', 'sid', 'username', 'salt', 'hash', 'detail', 'riwayat', 'refId',
  'transaksiId', 'karyawanId', 'dihapus', 'deviceId', 'jadwal', 'items', 'jadwalAmbil', 'kunci', 'nilai', 'pertama', 'info', 'pesan', 'kunciHash', 'opId', 'versi', 'hasil', 'nama', 'kolomBuku', 'alasan', 'disimpan', 'catatan', 'ref', 'deskripsi'];

/* ---------- SHA-256 kecil (jalan di Apps Script & HP) ---------- */
function docuSha256(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  var mp = Math.pow, maxWord = mp(2, 32), result = '', words = [], i, j;
  ascii = unescape(encodeURIComponent(ascii));
  var bitLen = ascii.length * 8, hash = [], k = [], primeCounter = 0, isComposite = {};
  for (var c = 2; primeCounter < 64; c++) {
    if (!isComposite[c]) {
      for (i = 0; i < 313; i += c) isComposite[i] = c;
      hash[primeCounter] = (mp(c, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mp(c, 1 / 3) * maxWord) | 0;
    }
  }
  hash = hash.slice(0, 8);
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) {
    j = ascii.charCodeAt(i);
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = ((bitLen / maxWord) | 0);
  words[words.length] = (bitLen);
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), oldHash = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      var temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      var b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? 0 : '') + b.toString(16);
    }
  }
  return result;
}

/* ==========================================================================
 * createDocUEngine(store, env)
 *   store: { rows(t), insert(t,obj), save(t,obj), rewrite?(t, rows), lock?(fn), flush?() }
 *   env:   { now?(), tzOffset? (menit, default 480 = WITA), uuid?(), saveFile?(cabang,f),
 *            onStockMove?(cabang, barang, qty, jenis, tanggal), setupKey? }
 * ========================================================================== */
function createDocUEngine(store, env) {
  env = env || {};
  var TZ = env.tzOffset == null ? 480 : env.tzOffset;
  var OWNER_SCOPE = 'OWNER';
  /* v1.2: cache hitungan per permintaan (stok dipesan, nama pengguna) agar server tidak lambat.
     Cache dikosongkan setiap kali ada data yang ditulis. */
  var memo = {};
  var baseStore = store;
  store = {};
  Object.keys(baseStore).forEach(function (k) { store[k] = baseStore[k]; });
  store.insert = function (t, o) { memo = {}; return baseStore.insert(t, o); };
  store.save = function (t, o) { memo = {}; return baseStore.save(t, o); };

  /* ---------------- util ---------------- */
  function now() { return env.now ? env.now() : new Date(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function local(d) { return new Date((d || now()).getTime() + TZ * 60000); }
  function ymd(d) { var l = local(d); return l.getUTCFullYear() + '-' + pad(l.getUTCMonth() + 1) + '-' + pad(l.getUTCDate()); }
  function hm(d) { var l = local(d); return pad(l.getUTCHours()) + ':' + pad(l.getUTCMinutes()); }
  function ym(d) { return ymd(d).slice(0, 7); }
  function iso(d) { return (d || now()).toISOString(); }
  function addDays(s, n) {
    var p = String(s).split('-');
    var x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
    return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate());
  }
  function lastDay(ymStr) {
    var p = ymStr.split('-');
    var x = new Date(Date.UTC(+p[0], +p[1], 0));
    return ymStr + '-' + pad(x.getUTCDate());
  }
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v == null || v === '') return 0;
    var n = Number(String(v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }
  function lc(s) { return String(s == null ? '' : s).trim().toLowerCase(); }
  function str(s) { return String(s == null ? '' : s).trim(); }
  function truthy(v) { return v === true || v === 1 || /^(true|1|ya|yes|aktif)$/i.test(String(v)); }
  function rand(n) {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < n; i++) s += a.charAt(Math.floor(Math.random() * a.length));
    return s;
  }
  function uid(p) { return p + Date.now().toString(36).toUpperCase() + rand(4); }
  function strongId() { return env.uuid ? String(env.uuid()).replace(/-/g, '') : (uid('') + rand(20)); }
  function rp(n) {
    n = Math.round(num(n));
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-Rp' : 'Rp') + s;
  }
  function json(s, d) { try { return s ? (typeof s === 'string' ? JSON.parse(s) : s) : d; } catch (e) { return d; } }
  function fail(code, message) { var e = new Error(message); e.docuError = true; e.code = code; throw e; }
  function rows(t) { return store.rows(t); }
  function find(t, fn) { var r = rows(t); for (var i = 0; i < r.length; i++) if (fn(r[i])) return r[i]; return null; }
  function filter(t, fn) { return rows(t).filter(fn); }
  function hash(salt, pw) { return docuSha256(salt + '|' + pw + '|docu'); }
  function inCab(rowCab, cab) { return cab === 'SEMUA' || str(rowCab) === cab; }
  function round(n) { return Math.round(num(n)); }
  function aktifBrg(b) { return !truthy(b.nonaktif); }
  /* pukul 12:00 waktu lokal pada tanggal itu */
  function waktuPada(tgl) { var p = str(tgl).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12) - TZ * 60000).toISOString(); }
  var laporanAktif = false, lewatiBuku = false;

  /* ---------------- audit & aktivitas ---------------- */
  function audit(user, aksi, detail) {
    store.insert('Audit', { waktu: iso(), user: user || '-', aksi: aksi, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  }
  function activity(ctx, cabang, jenis, teks, nominal, sensitif, refId) {
    store.insert('Aktivitas', {
      waktu: iso(), cabang: cabang, user: ctx ? ctx.username : '-', jenis: jenis, teks: teks,
      nominal: nominal == null ? '' : round(nominal), sensitif: sensitif ? 'Ya' : '', refId: refId || ''
    });
  }

  /* ---------------- pengaturan, rahasia & notifikasi ---------------- */
  function cfg(kunci, def) {
    var r = find('Pengaturan', function (x) { return str(x.kunci) === kunci; });
    var v = r ? json(r.nilai, null) : null;
    if (!v || typeof v !== 'object') return def || {};
    var o = {}; Object.keys(def || {}).forEach(function (k) { o[k] = def[k]; }); Object.keys(v).forEach(function (k) { o[k] = v[k]; });
    return o;
  }
  function setCfg(kunci, val) {
    var r = find('Pengaturan', function (x) { return str(x.kunci) === kunci; });
    if (r) { r.nilai = JSON.stringify(val); r.diperbarui = iso(); store.save('Pengaturan', r); }
    else store.insert('Pengaturan', { kunci: kunci, nilai: JSON.stringify(val), diperbarui: iso() });
  }
  var secretsMem = {};
  function getSecret(k) { return env.getSecret ? env.getSecret(k) : secretsMem[k]; }
  function setSecret(k, v) { if (env.setSecret) env.setSecret(k, v); else secretsMem[k] = v; }
  var KEAMANAN_DEF = { wajibPin: false, pinMenit: 5, maksPerangkat: 0, sesiHari: 7, pinSemua: false, maksGagal: 5, kunciMenit: 15 };
  var NOTIF_DEF = { aktif: false, provider: 'fonnte', nomor: '', stokHabis: true, stokMenipis: false, transaksiBesar: true, batasBesar: 5000000,
    kasbon: true, ringkasan: true, jamRingkasan: 21, perangkatBaru: true, mintaHapus: true, terakhirRingkasan: '' };
  function cfgNotif() { return cfg('notif', NOTIF_DEF); }
  function kirimWa(c, pesan) {
    if (!env.sendWa) return 'demo (tidak dikirim — mode demo/tanpa gateway)';
    var token = getSecret('WA_TOKEN');
    if (!c.nomor || !token) return 'gagal: nomor WA Owner / token gateway belum diatur';
    try { var r = env.sendWa(c.provider, c.nomor, token, pesan); return r === true || r === undefined ? 'terkirim' : 'gagal: ' + r; }
    catch (e) { return 'gagal: ' + (e && e.message || e); }
  }
  function notif(jenis, cabang, pesan) {
    var c = cfgNotif();
    var izin = { STOK_HABIS: c.stokHabis, STOK_MENIPIS: c.stokMenipis, TRANSAKSI_BESAR: c.transaksiBesar, KASBON: c.kasbon,
      RINGKASAN: c.ringkasan, PERANGKAT: c.perangkatBaru, LOGIN_DIKUNCI: c.perangkatBaru, HAPUS: c.mintaHapus, TES: true }[jenis];
    if (!izin) return null;
    /* v1.4: mengetik laporan tanggal lama tidak mengirim WA stok / transaksi besar */
    if (tglOverride && tglOverride < ymd() && ['STOK_HABIS', 'STOK_MENIPIS', 'TRANSAKSI_BESAR'].indexOf(jenis) >= 0) return null;
    var st = c.aktif || jenis === 'TES' ? kirimWa(c, pesan) : 'nonaktif (notifikasi WA dimatikan)';
    var n = { waktu: iso(), jenis: jenis, cabang: cabang || '-', pesan: pesan, status: st, info: '', id: uid('N'), coba: 1 };
    store.insert('Notifikasi', n);
    return n;
  }
  /* v1.2: kirim ulang notifikasi WA yang gagal (maks. 3x, dalam 24 jam terakhir) */
  function ulangNotif(semua) {
    var c = cfgNotif(), batas = new Date(now().getTime() - 24 * 3600000).toISOString(), hasil = { dicoba: 0, berhasil: 0 };
    if (!c.aktif && !semua) return hasil;
    rows('Notifikasi').forEach(function (n) {
      if (!/^gagal/.test(str(n.status)) || str(n.waktu) < batas) return;
      var coba = num(n.coba) || 1;
      if (coba >= 3 && !semua) return;
      var st = kirimWa(c, str(n.pesan));
      n.coba = coba + 1; n.status = st; n.info = 'dikirim ulang ' + ymd() + ' ' + hm();
      store.save('Notifikasi', n); hasil.dicoba++; if (st === 'terkirim') hasil.berhasil++;
    });
    return hasil;
  }
  function cekStokNotif(c, b, sebelum) {
    var s = num(b.stok);
    if (sebelum > 0 && s <= 0) notif('STOK_HABIS', c, '⚠️ STOK HABIS — Cabang ' + c + '\n' + b.nama + (b.ukuran ? ' (' + b.ukuran + ')' : '') + ' tinggal ' + s + ' ' + (b.satuan || 'pcs') + '.\nSegera kulakan.');
    else if (sebelum > num(b.minStok) && s <= num(b.minStok) && s > 0) notif('STOK_MENIPIS', c, '🟡 Stok menipis — Cabang ' + c + '\n' + b.nama + ' tinggal ' + s + ' ' + (b.satuan || 'pcs') + ' (batas ' + num(b.minStok) + ').');
  }
  function saveFoto(c, f, url) {
    if (f && f.data && env.saveFile) { try { return env.saveFile(c, f) || str(url); } catch (e) { return str(url); } }
    return str(url);
  }
  var KAS_DEF = { plafon: 2000000, minimum: 300000 };
  function kasKecilInfo(cab, laci) {
    var all = cfg('kasKecil', {});
    var cabs = cab === 'SEMUA' ? DOCU_CABANG : [cab];
    var plafon = 0, minimum = 0;
    cabs.forEach(function (c) { var k = all[c] || KAS_DEF; plafon += num(k.plafon); minimum += num(k.minimum); });
    return { saldo: laci, plafon: plafon, minimum: minimum, kurang: laci < minimum, perluIsi: Math.max(0, plafon - laci) };
  }
  function reservedMap() {
    if (memo.res) return memo.res;
    var m = {};
    rows('Pesanan').forEach(function (x) {
      if (['Selesai', 'Batal'].indexOf(str(x.status)) >= 0) return;
      (json(x.items, []) || []).forEach(function (l) {
        var k = str(x.cabang) + '|' + str(l.sku);
        if (!m[k]) m[k] = { total: 0, per: {} };
        m[k].total += num(l.qty); m[k].per[str(x.id)] = (m[k].per[str(x.id)] || 0) + num(l.qty);
      });
    });
    memo.res = m;
    return m;
  }
  /* jumlah stok yang sudah dipesan (pre-order aktif); kecualiId = pesanan yang sedang diselesaikan/diedit */
  function reserved(cab, sku, kecualiId) {
    var e = reservedMap()[cab + '|' + sku]; if (!e) return 0;
    return e.total - (kecualiId ? (e.per[str(kecualiId)] || 0) : 0);
  }
  function addMonths(s, k) {
    var p = s.split('-'), y = +p[0], m = +p[1] - 1 + k, d = +p[2];
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    var x = new Date(Date.UTC(y, m, Math.min(d, last)));
    return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate());
  }
  function buatJadwal(sisa, termin, interval, mulai) {
    termin = Math.max(1, Math.min(24, Math.round(num(termin)) || 1));
    var per = Math.floor(sisa / termin / 100) * 100, out = [], tot = 0;
    for (var i = 0; i < termin; i++) {
      var nominal = i === termin - 1 ? sisa - tot : per; tot += nominal;
      var tgl = interval === 'bulanan' ? addMonths(mulai, i + 1) : addDays(mulai, ({ harian: 1, mingguan: 7, '2mingguan': 14 }[interval] || 30) * (i + 1));
      out.push({ ke: i + 1, tanggal: tgl, nominal: nominal });
    }
    return out;
  }

  /* ---------------- token ---------------- */
  function currentToken(scope, create, info) {
    var bulan = ym();
    var t = find('Token', function (r) { return str(r.scope) === scope && str(r.bulan) === bulan; });
    if (!t && create) {
      t = store.insert('Token', { scope: scope, token: rand(6), bulan: bulan, versi: 1, dibuat: iso(), oleh: 'sistem' });
      if (info) info.baru = true;
    }
    return t;
  }
  function tokenInfo(t) {
    var aktif = filter('Sesi', function (s) { return str(s.scope) === str(t.scope) && str(s.token) === str(t.token); }).length;
    return { scope: t.scope, token: t.token, bulan: t.bulan, versi: num(t.versi), dibuat: t.dibuat, oleh: t.oleh,
      berlakuSampai: lastDay(str(t.bulan)) + ' 23:59', sesiAktif: aktif };
  }

  /* ---------------- autentikasi ---------------- */
  /* v1.2: kode sesi TIDAK disimpan apa adanya di Sheet — hanya sidiknya (SHA-256) */
  function sidHash(sid) { return docuSha256('sid|' + str(sid)); }
  function kunciHashDari(meta) {
    var k = meta && meta.device && typeof meta.device === 'object' ? str(meta.device.k) : '';
    return k ? docuSha256('kunci|' + k) : '';
  }
  function hapusSesi(s, alasan) { s.token = ''; store.save('Sesi', s); if (alasan) audit(str(s.username), 'SESI_BERAKHIR', alasan); }
  function auth(sid, meta) {
    if (!sid) fail('AUTH', 'Silakan login terlebih dahulu.');
    var h = sidHash(sid);
    var s = find('Sesi', function (r) { return str(r.sid) === h; });
    if (!s) {
      /* sesi lama (v1.1) masih tersimpan apa adanya → ubah ke sidik sekali saja */
      s = find('Sesi', function (r) { return str(r.sid).length !== 64 && str(r.sid) === str(sid); });
      if (s) { s.sid = h; store.save('Sesi', s); }
    }
    if (!s || !str(s.token)) fail('AUTH', 'Sesi berakhir. Silakan login ulang.');
    var kh = kunciHashDari(meta);
    if (str(s.kunciHash)) {
      if (kh !== str(s.kunciHash)) { hapusSesi(s, 'kunci perangkat tidak cocok (kemungkinan data sesi disalin ke perangkat lain)'); fail('AUTH', 'Sesi ini terikat ke perangkat lain. Silakan login ulang.'); }
    } else if (kh) { s.kunciHash = kh; store.save('Sesi', s); }
    var keamS = cfg('keamanan', KEAMANAN_DEF), idle = Math.max(1, num(keamS.sesiHari) || 7);
    if (str(s.terakhir) && (now() - new Date(str(s.terakhir))) > idle * 86400000) {
      hapusSesi(s, 'tidak aktif lebih dari ' + idle + ' hari');
      fail('AUTH', 'Sesi berakhir karena tidak dipakai lebih dari ' + idle + ' hari. Silakan login ulang.');
    }
    var u = find('Pengguna', function (r) { return lc(r.username) === lc(s.username); });
    if (!u || !truthy(u.aktif)) fail('AUTH', 'Akun tidak aktif. Hubungi Owner.');
    var t = currentToken(str(s.scope), false);
    if (!t || str(t.token).toUpperCase() !== str(s.token).toUpperCase()) {
      s.token = ''; store.save('Sesi', s);
      fail('AUTH', 'Token telah di-reset atau kedaluwarsa. Masukkan token terbaru dari Owner.');
    }
    if (str(s.deviceId)) {
      var dv = find('Perangkat', function (r) { return str(r.deviceId) === str(s.deviceId); });
      if (dv && truthy(dv.diblokir)) { s.token = ''; store.save('Sesi', s); fail('AUTH', 'Perangkat ini diblokir oleh Owner.'); }
    }
    var nowIso = iso(), vk = meta && meta.versi ? str(meta.versi).slice(0, 12) : '';
    if (!s.terakhir || (new Date(nowIso) - new Date(s.terakhir)) > 5 * 60000 || (vk && vk !== str(s.versi))) { s.terakhir = nowIso; if (vk) s.versi = vk; store.save('Sesi', s); }
    return { username: str(u.username), nama: str(u.nama) || str(u.username), role: str(u.role), cabang: str(u.cabang), sid: s.sid };
  }
  function isOwner(ctx) { return ctx && ctx.role === 'owner'; }
  function viewCab(ctx, req) {
    if (isOwner(ctx)) { req = str(req); return req && req !== 'SEMUA' && DOCU_CABANG.indexOf(req) >= 0 ? req : 'SEMUA'; }
    return ctx.cabang;
  }
  function writeCab(ctx, req) {
    var c = isOwner(ctx) ? str(req) : ctx.cabang;
    if (!c || c === 'SEMUA' || DOCU_CABANG.indexOf(c) < 0) fail('CABANG', 'Pilih cabang tujuan terlebih dahulu (bukan "Semua Cabang").');
    return c;
  }
  function checkCab(ctx, c) { if (!isOwner(ctx) && str(c) !== ctx.cabang) fail('FORBIDDEN', 'Data ini milik cabang lain.'); }
  function namaUser(username) {
    if (!memo.nama) { memo.nama = {}; rows('Pengguna').forEach(function (r) { memo.nama[lc(r.username)] = str(r.nama) || str(r.username); }); }
    return memo.nama[lc(username)] || username;
  }

  /* ---------------- barang ---------------- */
  function findBarang(cab, sku) { return find('Barang', function (b) { return str(b.cabang) === cab && str(b.sku) === str(sku); }); }
  function statusStok(b) {
    var s = num(b.stok), aman = num(b.batasAman);
    if (s <= 0) return 'habis';
    if (s <= num(b.minStok)) return 'menipis';
    return aman > 0 && s < aman ? 'cukup' : 'aman';
  }
  function pubBarang(b, ctx) {
    var o = { sku: str(b.sku), cabang: str(b.cabang), nama: str(b.nama), kategori: str(b.kategori), ukuran: str(b.ukuran),
      satuan: str(b.satuan) || 'pcs', stok: num(b.stok), minStok: num(b.minStok), hargaGrosir: num(b.hargaGrosir),
      hargaEceran: num(b.hargaEceran), terjual: num(b.terjual), kolomBuku: str(b.kolomBuku), status: statusStok(b), diperbarui: b.diperbarui,
      batasAman: num(b.batasAman), dipesan: reserved(str(b.cabang), str(b.sku)) };
    if (isOwner(ctx)) { o.hpp = num(b.hpp); o.nilaiAset = num(b.hpp) * Math.max(0, num(b.stok)); }
    return o;
  }
  /* tanggal efektif transaksi: tanggal laporan saat menyimpan hasil scan untuk hari lalu, selain itu hari ini */
  function hariIni() { return tglOverride || ymd(); }
  /* v1.2: buku stok ditulis ke baris TANGGAL TRANSAKSI (bukan selalu hari ini); qty negatif = membatalkan */
  function moveStock(cab, b, qty, jenis, tanggal) {
    if (!num(qty) || lewatiBuku) return;
    if (env.onStockMove) { try { env.onStockMove(cab, b, num(qty), jenis, tanggal || hariIni(), ymd()); } catch (e) { /* sinkron buku stok opsional */ } }
  }
  function seedBarang() {
    if (rows('Barang').length) return 0;
    var n = 0;
    DOCU_CABANG.forEach(function (c) {
      DOCU_PRODUK.forEach(function (p) {
        store.insert('Barang', { sku: p[0], cabang: c, nama: p[1], kategori: p[2], ukuran: p[3], satuan: p[4], stok: 0,
          minStok: p[2] === 'Gabus' ? 20 : 30, batasAman: p[2] === 'Gabus' ? 80 : 120, hargaGrosir: 0, hargaEceran: 0, hpp: 0, terjual: 0, kolomBuku: p[5], diperbarui: iso() });
        n++;
      });
    });
    return n;
  }

  /* ---------------- transaksi ---------------- */
  var tglOverride = null;
  function rec(ctx, o) {
    var d = now(), mundur = false;
    if (tglOverride && tglOverride !== ymd(d)) {
      /* v1.2: transaksi tanggal lampau dicatat pukul 12:00 waktu lokal pada tanggal itu, dan waktu input aslinya disimpan */
      var pp = tglOverride.split('-'); d = new Date(Date.UTC(+pp[0], +pp[1] - 1, +pp[2], 12) - TZ * 60000); mundur = true;
      o.detail = o.detail || {}; o.detail.diinputPada = iso(); o.detail.tanggalLaporan = tglOverride;
    }
    if (lewatiBuku) { o.detail = o.detail || {}; o.detail.tanpaBuku = true; }
    var t = { id: uid('T'), waktu: iso(d), tanggal: ymd(d), jam: hm(d), cabang: o.cabang, jenis: o.jenis, ref: o.ref || '',
      deskripsi: o.deskripsi || '', nominal: round(o.nominal), metode: o.metode || '', kategori: o.kategori || '',
      hpp: round(o.hpp), status: o.status || 'OK', user: ctx.username, detail: o.detail ? JSON.stringify(o.detail) : '',
      foto: o.foto || '', dihapus: '' };
    store.insert('Transaksi', t);
    activity(ctx, o.cabang, o.jenis, (mundur ? '[Laporan ' + t.tanggal + '] ' : '') + (o.teks || o.deskripsi), o.nominal, o.sensitif, t.id);
    var nb = cfgNotif();
    if (nb.transaksiBesar && num(nb.batasBesar) > 0 && num(t.nominal) >= num(nb.batasBesar) && ['PENJUALAN', 'PENGELUARAN', 'UANG_KELUAR', 'KASBON', 'BARANG_MASUK', 'TRANSFER_KAS'].indexOf(t.jenis) >= 0) {
      notif('TRANSAKSI_BESAR', t.cabang, '💰 Transaksi besar di Cabang ' + t.cabang + '\n' + (o.teks || o.deskripsi) + '\nNominal: ' + rp(t.nominal) + '\nOleh: ' + ctx.nama + ' · ' + t.jam + ' WITA');
    }
    return t;
  }
  function sumberKey(m) {
    m = lc(m);
    if (!m || m.indexOf('kredit') >= 0 || m.indexOf('belum') >= 0) return null;
    if (m === 'tunai' || m.indexOf('laci') >= 0 || m.indexOf('tunai') >= 0 || m.indexOf('cash') >= 0) return 'laci';
    return 'rek';
  }
  var SIGN = { PENJUALAN: 1, UANG_MASUK: 1, CICILAN: 1, DP_PESANAN: 1, PENGELUARAN: -1, UANG_KELUAR: -1, KASBON: -1, GAJI: -1, BARANG_MASUK: -1, REFUND_DP: -1 };
  function live(t) { return !str(t.dihapus); }
  function pubTx(t, ctx) {
    var o = { id: t.id, waktu: t.waktu, tanggal: str(t.tanggal), jam: str(t.jam), cabang: t.cabang, jenis: t.jenis, ref: t.ref,
      deskripsi: t.deskripsi, nominal: num(t.nominal), metode: t.metode, kategori: t.kategori, status: t.status, user: t.user,
      namaUser: namaUser(t.user), foto: t.foto, dihapus: str(t.dihapus), detail: json(t.detail, {}) };
    if (isOwner(ctx)) { o.hpp = num(t.hpp); }
    else {
      if (t.jenis === 'GAJI') { o.nominal = null; o.detail = {}; }
      if (t.jenis === 'BARANG_MASUK') { o.nominal = null; if (o.detail) { delete o.detail.hargaBeli; delete o.detail.hppSebelum; delete o.detail.hppSesudah; } }
      if (t.jenis === 'PENJUALAN' && o.detail && o.detail.lines) o.detail.lines = o.detail.lines.map(function (l) { var x = {}; Object.keys(l).forEach(function (k) { if (k !== 'hpp') x[k] = l[k]; }); return x; });
      if (t.jenis === 'RUSAK') o.nominal = null;
    }
    return o;
  }
  function upsertPelanggan(cab, p, total) {
    var nama = str(p && p.nama); if (!nama) return null;
    var c = find('Pelanggan', function (r) { return lc(r.nama) === lc(nama); });
    if (!c) {
      c = store.insert('Pelanggan', { id: uid('C'), nama: nama, wa: str(p.wa), catatan: str(p.catatan), cabang: cab,
        totalBelanja: round(total), jumlahTransaksi: 1, terakhir: iso() });
    } else {
      if (str(p.wa)) c.wa = str(p.wa);
      if (str(p.catatan)) c.catatan = str(p.catatan);
      var cabs = str(c.cabang).split(',').map(str).filter(Boolean);
      if (cabs.indexOf(cab) < 0) cabs.push(cab);
      c.cabang = cabs.join(',');
      c.totalBelanja = round(num(c.totalBelanja) + total);
      c.jumlahTransaksi = num(c.jumlahTransaksi) + 1;
      c.terakhir = iso();
      store.save('Pelanggan', c);
    }
    return c;
  }
  /* jatuh tempo berikutnya: termin pertama yang belum tertutup oleh total pembayaran */
  function nextDue(p) {
    var jd = json(p.jadwal, []), bayar = num(p.terbayar) - num(p.dp), kum = 0;
    for (var i = 0; i < jd.length; i++) {
      kum += num(jd[i].nominal);
      if (bayar < kum - 0.5) return { tanggal: str(jd[i].tanggal), nominal: Math.min(num(p.sisa), kum - bayar), ke: i + 1, dari: jd.length };
    }
    return { tanggal: str(p.jatuhTempo), nominal: num(p.sisa), ke: jd.length || 1, dari: jd.length || 1 };
  }
  function pubPiutang(p) {
    var nd = nextDue(p);
    var hari = Math.round((Date.parse(nd.tanggal) - Date.parse(ymd())) / 86400000), tk = ymd(new Date(str(p.waktu)));
    return { id: p.id, waktu: p.waktu, tanggal: tk, umurHari: Math.max(0, Math.round((Date.parse(ymd()) - Date.parse(tk)) / 86400000)), lama: truthy(p.lama), catatan: str(p.catatan), cabang: p.cabang, transaksiId: p.transaksiId, nama: p.nama, wa: p.wa, total: num(p.total),
      terbayar: num(p.terbayar), sisa: num(p.sisa), jatuhTempo: str(p.jatuhTempo), status: p.status, riwayat: json(p.riwayat, []),
      dp: num(p.dp), jadwal: json(p.jadwal, []), jatuhTempoBerikut: nd.tanggal, tagihanBerikut: nd.nominal, terminKe: nd.ke, terminDari: nd.dari,
      sisaHari: isFinite(hari) ? hari : null, jatuhTempoLewat: isFinite(hari) && hari < 0 && num(p.sisa) > 0 };
  }
  function openPiutang(p) { return ['Lunas', 'Batal'].indexOf(str(p.status)) < 0; }
  function pubKaryawan(k, ctx) {
    var sisa = filter('Kasbon', function (x) { return str(x.karyawanId) === str(k.id) && str(x.status) === 'Disetujui'; })
      .reduce(function (a, x) { return a + num(x.sisa); }, 0);
    var o = { id: k.id, cabang: k.cabang, nama: k.nama, jabatan: k.jabatan, wa: k.wa, skema: k.skema, aktif: truthy(k.aktif),
      maksKasbon: num(k.maksKasbon), sisaKasbon: sisa };
    if (isOwner(ctx)) { o.rekening = k.rekening; o.gajiPokok = num(k.gajiPokok); o.tunjangan = num(k.tunjangan); o.lemburPerJam = num(k.lemburPerJam); }
    return o;
  }
  function pubAktivitas(a, ctx) {
    var hidden = truthy(a.sensitif) && !isOwner(ctx);
    return { waktu: a.waktu, cabang: a.cabang, user: a.user, namaUser: namaUser(a.user), jenis: a.jenis, teks: a.teks,
      nominal: hidden || a.nominal === '' ? null : num(a.nominal), refId: a.refId };
  }

  /* ---------------- agregasi ---------------- */
  function aggregate(cab, start, end, ctx) {
    var r = { omzet: 0, jumlahPenjualan: 0, uangMasuk: 0, cicilan: 0, pengeluaran: 0, kasbon: 0, gaji: 0, uangKeluar: 0,
      kulakan: 0, hpp: 0, rusak: 0, dpPesanan: 0, omzetTanpaHpp: 0, trxTanpaHpp: 0, perKategori: {}, perMetode: {}, top: {}, series: {} };
    rows('Transaksi').forEach(function (t) {
      if (!live(t) || !inCab(t.cabang, cab)) return;
      var d = str(t.tanggal); if (d < start || d > end) return;
      var n = num(t.nominal);
      if (!r.series[d]) r.series[d] = { tanggal: d, omzet: 0, pengeluaran: 0, masuk: 0 };
      switch (t.jenis) {
        case 'PENJUALAN':
          r.omzet += n; r.jumlahPenjualan++; r.hpp += num(t.hpp); r.series[d].omzet += n;
          var tanpa = omzetTanpaHpp(t, n); if (tanpa > 0) { r.omzetTanpaHpp += tanpa; r.trxTanpaHpp++; }
          r.perMetode[t.metode] = (r.perMetode[t.metode] || 0) + n;
          (json(t.detail, {}).lines || []).forEach(function (l) {
            var k = l.sku; if (!r.top[k]) r.top[k] = { sku: l.sku, nama: l.nama, qty: 0, omzet: 0 };
            r.top[k].qty += num(l.qty); r.top[k].omzet += num(l.sub);
          });
          break;
        case 'UANG_MASUK': r.uangMasuk += n; r.series[d].masuk += n; break;
        case 'CICILAN': r.cicilan += n; r.series[d].masuk += n; break;
        case 'DP_PESANAN': r.dpPesanan += n; r.series[d].masuk += n; break;
        case 'RUSAK': r.rusak += n; break;
        case 'PENGELUARAN': r.pengeluaran += n; r.series[d].pengeluaran += n; r.perKategori[t.kategori || 'Lain-lain'] = (r.perKategori[t.kategori || 'Lain-lain'] || 0) + n; break;
        case 'KASBON': r.kasbon += n; break;
        case 'GAJI': r.gaji += n; break;
        case 'UANG_KELUAR': r.uangKeluar += n; break;
        case 'BARANG_MASUK': if (sumberKey(t.metode)) r.kulakan += n; break;
      }
    });
    /* v1.2: omzet dari barang yang belum punya harga modal (HPP 0) TIDAK dihitung sebagai laba,
       supaya laba tidak terlihat lebih besar dari aslinya. Owner diberi peringatan untuk mengisi HPP. */
    r.omzetTanpaHpp = Math.round(r.omzetTanpaHpp);
    r.labaKotor = r.omzet - r.omzetTanpaHpp - r.hpp;
    r.labaBersih = r.labaKotor - r.pengeluaran - r.gaji - r.rusak;
    r.top = Object.keys(r.top).map(function (k) { return r.top[k]; }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 10);
    var s = [], d = start, guard = 0;
    while (d <= end && guard++ < 400) { s.push(r.series[d] || { tanggal: d, omzet: 0, pengeluaran: 0, masuk: 0 }); d = addDays(d, 1); }
    r.series = s;
    if (!isOwner(ctx)) { delete r.hpp; delete r.labaKotor; delete r.labaBersih; delete r.gaji; delete r.kulakan; delete r.rusak; delete r.omzetTanpaHpp; delete r.trxTanpaHpp; }
    return r;
  }
  /* bagian omzet satu penjualan yang barangnya belum punya HPP (diskon dibagi proporsional) */
  function omzetTanpaHpp(t, n) {
    var d = json(t.detail, {}), lines = d.lines || [];
    if (!lines.length) return num(t.hpp) > 0 ? 0 : n;
    var adaInfo = lines.some(function (l) { return l.hpp !== undefined; });
    if (!adaInfo) return num(t.hpp) > 0 ? 0 : n;
    var sub = 0, tanpa = 0;
    lines.forEach(function (l) { sub += num(l.sub); if (!(num(l.hpp) > 0)) tanpa += num(l.sub); });
    return sub > 0 ? n * tanpa / sub : 0;
  }
  /* efek kas satu transaksi: { laci: Δ, rek: Δ } */
  function kasEfek(t) {
    var n = num(t.nominal);
    if (t.jenis === 'SALDO_AWAL') return { laci: n, rek: 0 };
    if (t.jenis === 'TRANSFER_KAS') return str(t.kategori) === 'Isi Kas Kecil' ? { laci: n, rek: -n } : { laci: -n, rek: n };
    if (t.jenis === 'OPNAME_KAS') return { laci: str(t.kategori) === 'Kurang' ? -n : n, rek: 0 };
    var sg = SIGN[t.jenis]; if (!sg) return null;
    var k = sumberKey(t.metode); if (!k) return null;
    if (t.jenis === 'PENJUALAN' && str(t.kategori) === 'Pesanan') n -= num(json(t.detail, {}).dpPesanan);
    return k === 'laci' ? { laci: sg * n, rek: 0 } : { laci: 0, rek: sg * n };
  }
  function saldo(cab) {
    var laci = 0, rek = 0;
    rows('Transaksi').forEach(function (t) {
      if (!live(t) || !inCab(t.cabang, cab)) return;
      var e = kasEfek(t); if (!e) return;
      laci += e.laci; rek += e.rek;
    });
    return { laci: laci, rekening: rek, total: laci + rek };
  }
  function summary(cab, ctx) {
    var today = ymd(), kemarin = addDays(today, -1);
    var a = aggregate(cab, today, today, { role: 'owner' });
    var b = aggregate(cab, kemarin, kemarin, { role: 'owner' });
    var stok = filter('Barang', function (x) { return inCab(x.cabang, cab) && aktifBrg(x); });
    var sl = saldo(cab);
    var o = {
      tanggal: today, omzetHariIni: a.omzet, transaksiHariIni: a.jumlahPenjualan, pengeluaranHariIni: a.pengeluaran,
      uangMasukHariIni: a.uangMasuk + a.cicilan, kasLaci: sl.laci, rekening: sl.rekening, saldo: sl.total,
      piutang: filter('Piutang', function (p) { return inCab(p.cabang, cab) && openPiutang(p); }).reduce(function (s, p) { return s + num(p.sisa); }, 0),
      piutangJatuhTempo: filter('Piutang', function (p) { return inCab(p.cabang, cab) && openPiutang(p) && num(p.sisa) > 0 && nextDue(p).tanggal && nextDue(p).tanggal <= today; }).length,
      kasbonAktif: filter('Kasbon', function (k) { return inCab(k.cabang, cab) && str(k.status) === 'Disetujui'; }).reduce(function (s, k) { return s + num(k.sisa); }, 0),
      kasbonMenunggu: filter('Kasbon', function (k) { return inCab(k.cabang, cab) && str(k.status) === 'Menunggu'; }).length,
      stokMenipis: stok.filter(function (x) { return statusStok(x) === 'menipis'; }).length,
      stokHabis: stok.filter(function (x) { return statusStok(x) === 'habis'; }).length,
      pertumbuhanOmzet: b.omzet ? Math.round((a.omzet - b.omzet) / b.omzet * 1000) / 10 : null,
      mintaHapus: filter('Transaksi', function (t) { return inCab(t.cabang, cab) && live(t) && /^Minta Hapus/.test(str(t.status)); }).length,
      pesananAktif: filter('Pesanan', function (x) { return inCab(x.cabang, cab) && ['Selesai', 'Batal'].indexOf(str(x.status)) < 0; }).length,
      pesananHariIni: filter('Pesanan', function (x) { return inCab(x.cabang, cab) && ['Selesai', 'Batal'].indexOf(str(x.status)) < 0 && str(x.jadwalAmbil).slice(0, 10) <= today; }).length,
      kasKecil: kasKecilInfo(cab, sl.laci)
    };
    if (isOwner(ctx)) {
      o.labaHariIni = a.labaBersih; o.hppHariIni = a.hpp; o.omzetTanpaHppHariIni = a.omzetTanpaHpp;
      o.barangTanpaHpp = stok.filter(function (x) { return !(num(x.hpp) > 0) && (num(x.stok) > 0 || num(x.terjual) > 0); }).length;
      o.nilaiAset = stok.reduce(function (s, x) { return s + num(x.hpp) * Math.max(0, num(x.stok)); }, 0);
    }
    return o;
  }
  function periodeRange(periode, tgl) {
    tgl = tgl || ymd();
    if (periode === 'mingguan') return { start: addDays(tgl, -6), end: tgl, pStart: addDays(tgl, -13), pEnd: addDays(tgl, -7) };
    if (periode === 'bulanan') {
      var m = tgl.slice(0, 7), first = m + '-01', prevLast = addDays(first, -1), pm = prevLast.slice(0, 7);
      return { start: first, end: lastDay(m), pStart: pm + '-01', pEnd: prevLast };
    }
    return { start: tgl, end: tgl, pStart: addDays(tgl, -1), pEnd: addDays(tgl, -1) };
  }
  function growth(a, b) { return b ? Math.round((a - b) / Math.abs(b) * 1000) / 10 : (a ? 100 : 0); }

  /* ==========================================================================
   * AKSI API
   * ========================================================================== */
  var A = {};

  A.ping = { auth: false, fn: function () { return { app: 'DocUsaha', versi: DOCU_VERSION, waktu: iso(), tanggal: ymd(), jam: hm() }; } };

  A.setupStatus = { auth: false, fn: function () {
    return { punyaOwner: !!find('Pengguna', function (u) { return str(u.role) === 'owner'; }), versi: DOCU_VERSION,
      cabang: DOCU_CABANG, butuhKunci: !!env.setupKey };
  } };

  A.setupOwner = { auth: false, write: true, fn: function (_, p) {
    if (find('Pengguna', function (u) { return str(u.role) === 'owner'; })) fail('SETUP', 'Akun Owner sudah ada. Silakan login.');
    if (env.setupKey && str(p.setupKey) !== str(env.setupKey)) fail('SETUP', 'Kunci setup salah. Lihat kunci di log Apps Script (fungsi setup).');
    var un = lc(p.username), pw = str(p.password);
    if (!/^[a-z0-9._-]{3,30}$/.test(un)) fail('SETUP', 'Username 3-30 karakter (huruf kecil, angka, titik, minus).');
    if (pw.length < 6) fail('SETUP', 'Password minimal 6 karakter.');
    var salt = rand(12);
    store.insert('Pengguna', { username: un, salt: salt, hash: hash(salt, pw), nama: str(p.nama) || 'Owner', role: 'owner', cabang: 'SEMUA', aktif: 'TRUE', dibuat: iso() });
    seedBarang();
    var tokens = [OWNER_SCOPE].concat(DOCU_CABANG).map(function (s) { return tokenInfo(currentToken(s, true)); });
    audit(un, 'SETUP_OWNER', 'Akun owner pertama dibuat');
    return { tokens: tokens };
  } };

  /* v1.2: batas percobaan login — setelah N kali salah dalam 15 menit, akun dikunci sementara */
  function cekKunciLogin(un) {
    var g = cfg('loginGagal', {})[un], t = now().getTime();
    if (g && num(g.sampai) > t) {
      var menit = Math.ceil((num(g.sampai) - t) / 60000);
      fail('LOGIN', 'Terlalu banyak percobaan login yang salah. Akun dikunci sementara, coba lagi dalam ' + menit + ' menit.');
    }
  }
  function catatGagalLogin(un, alasan, devNama) {
    var all = cfg('loginGagal', {}), t = now().getTime(), keam = cfg('keamanan', KEAMANAN_DEF);
    var maks = Math.max(3, num(keam.maksGagal) || 5), lama = Math.max(5, num(keam.kunciMenit) || 15);
    Object.keys(all).forEach(function (k) { if (t - num(all[k].awal) > 86400000 && num(all[k].sampai) < t) delete all[k]; });
    var g = all[un];
    if (!g || t - num(g.awal) > 15 * 60000) g = { n: 0, awal: t, sampai: 0 };
    g.n++;
    var sisa = maks - g.n;
    if (g.n >= maks) {
      g.sampai = t + lama * 60000; g.n = 0; g.awal = t;
      audit(un, 'LOGIN_DIKUNCI', maks + 'x salah · ' + (devNama || '-'));
      notif('LOGIN_DIKUNCI', '-', '🔐 Login dikunci sementara\nAkun: ' + un + '\n' + maks + ' kali salah ' + alasan + ' dalam 15 menit.\nPerangkat: ' + (devNama || '-') + '\nDikunci ' + lama + ' menit · ' + ymd() + ' ' + hm() + ' WITA');
    }
    all[un] = g; setCfg('loginGagal', all);
    return g.sampai > t ? 'Terlalu banyak percobaan salah. Akun dikunci ' + lama + ' menit.' : (sisa <= 2 ? ' Sisa ' + sisa + ' percobaan sebelum akun dikunci sementara.' : '');
  }
  function resetGagalLogin(un) { var all = cfg('loginGagal', {}); if (all[un]) { delete all[un]; setCfg('loginGagal', all); } }

  A.login = { auth: false, write: true, fn: function (_, p, meta) {
    var un0 = lc(p.username).slice(0, 40);
    var devN = meta && meta.device && typeof meta.device === 'object' ? str(meta.device.nama).slice(0, 60) : '';
    if (!un0) fail('LOGIN', 'Isi username.');
    cekKunciLogin(un0);
    var u = find('Pengguna', function (r) { return lc(r.username) === un0; });
    if (!u || hash(str(u.salt), str(p.password)) !== str(u.hash)) {
      audit(un0, 'LOGIN_GAGAL', 'password salah · ' + (devN || '-'));
      var m1 = catatGagalLogin(un0, 'password', devN);
      fail('LOGIN', /dikunci/.test(m1) ? m1 : 'Username atau password salah.' + m1);
    }
    if (!truthy(u.aktif)) fail('LOGIN', 'Akun dinonaktifkan. Hubungi Owner.');
    var scope = str(u.role) === 'owner' ? OWNER_SCOPE : str(u.cabang);
    var info = {};
    var t = currentToken(scope, true, info);
    if (info.baru) {
      fail('TOKEN', str(u.role) === 'owner'
        ? 'Token bulan ' + t.bulan + ' baru dibuat otomatis. Lihat token Owner di tab DU_Token pada Google Sheet.'
        : 'Token bulan baru sudah dibuat. Minta token terbaru ke Owner.');
    }
    if (str(p.token).toUpperCase() !== str(t.token).toUpperCase()) {
      audit(str(u.username), 'LOGIN_GAGAL', 'token salah · ' + (devN || '-'));
      var m2 = catatGagalLogin(un0, 'token', devN);
      fail('TOKEN', /dikunci/.test(m2) ? m2 : 'Token bulanan salah, sudah di-reset, atau kedaluwarsa.' + m2);
    }
    resetGagalLogin(un0);
    var dev = meta && meta.device && typeof meta.device === 'object' ? meta.device : { id: '', nama: str(meta && meta.device), platform: '' };
    var devId = str(dev.id).slice(0, 64), devNama = str(dev.nama).slice(0, 60) || 'Perangkat', devPlat = str(dev.platform).slice(0, 40);
    var keam = cfg('keamanan', KEAMANAN_DEF);
    if (devId) {
      var dv = find('Perangkat', function (r) { return str(r.deviceId) === devId; });
      if (dv && truthy(dv.diblokir)) { audit(str(u.username), 'LOGIN_DITOLAK', 'perangkat diblokir: ' + devNama); fail('DEVICE', 'Perangkat ini diblokir oleh Owner.'); }
      if (str(u.role) !== 'owner' && num(keam.maksPerangkat) > 0) {
        var lain = {};
        filter('Sesi', function (x) { return lc(x.username) === lc(u.username) && str(x.token) && str(x.deviceId) && str(x.deviceId) !== devId; }).forEach(function (x) { lain[x.deviceId] = 1; });
        if (Object.keys(lain).length >= num(keam.maksPerangkat)) fail('DEVICE', 'Batas ' + num(keam.maksPerangkat) + ' perangkat untuk akun ini sudah tercapai. Minta Owner mengeluarkan perangkat lama.');
      }
      if (!dv) {
        store.insert('Perangkat', { deviceId: devId, nama: devNama, platform: devPlat, username: str(u.username), diblokir: '', pertama: iso(), terakhir: iso() });
        notif('PERANGKAT', str(u.cabang), '📱 Login dari perangkat baru\nAkun: ' + str(u.nama) + ' (' + str(u.username) + ')\nPerangkat: ' + devNama + ' · ' + devPlat + '\nWaktu: ' + ymd() + ' ' + hm() + ' WITA');
      } else { dv.nama = devNama; dv.platform = devPlat; dv.username = str(u.username); dv.terakhir = iso(); store.save('Perangkat', dv); }
    }
    var sid = strongId() + strongId().slice(0, 16);
    store.insert('Sesi', { sid: sidHash(sid), username: str(u.username), role: str(u.role), cabang: str(u.cabang), scope: scope,
      token: str(t.token), dibuat: iso(), terakhir: iso(), perangkat: devNama, deviceId: devId, platform: devPlat,
      kunciHash: kunciHashDari(meta), versi: meta && meta.versi ? str(meta.versi).slice(0, 12) : '' });
    audit(str(u.username), 'LOGIN', scope + ' · ' + devNama + ' · ' + devPlat);
    var keamL = cfg('keamanan', KEAMANAN_DEF);
    return { sid: sid, username: str(u.username), nama: str(u.nama), role: str(u.role), cabang: str(u.cabang), scope: scope,
      bulan: t.bulan, berlakuSampai: lastDay(str(t.bulan)), sesiHari: num(keamL.sesiHari) || 7, versiServer: DOCU_VERSION };
  } };

  A.logout = { write: true, fn: function (ctx) {
    var s = find('Sesi', function (r) { return str(r.sid) === str(ctx.sid); });
    if (s) { s.token = ''; store.save('Sesi', s); }
    return { ok: true };
  } };

  A.gantiPassword = { write: true, fn: function (ctx, p) {
    var u = find('Pengguna', function (r) { return lc(r.username) === lc(ctx.username); });
    if (hash(str(u.salt), str(p.lama)) !== str(u.hash)) fail('LOGIN', 'Password lama salah.');
    if (str(p.baru).length < 6) fail('VALID', 'Password baru minimal 6 karakter.');
    u.salt = rand(12); u.hash = hash(u.salt, str(p.baru)); store.save('Pengguna', u);
    audit(ctx.username, 'GANTI_PASSWORD', '');
    return { ok: true };
  } };

  A.bootstrap = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang);
    var out = {
      user: ctx, cabangAktif: cab, cabangList: isOwner(ctx) ? DOCU_CABANG.slice() : [ctx.cabang],
      kategoriPengeluaran: DOCU_KATEGORI_PENGELUARAN, versi: DOCU_VERSION, tanggalServer: ymd(), jamServer: hm(),
      summary: summary(cab, ctx),
      barang: urutBarang(filter('Barang', function (b) { return inCab(b.cabang, cab) && aktifBrg(b); })).map(function (b) { return pubBarang(b, ctx); }),
      pelanggan: filter('Pelanggan', function (c) { return str(c.nama) && (cab === 'SEMUA' || str(c.cabang).split(',').map(str).indexOf(cab) >= 0); })
        .map(function (c) { return { id: c.id, nama: c.nama, wa: c.wa, catatan: c.catatan, cabang: c.cabang, totalBelanja: num(c.totalBelanja), jumlahTransaksi: num(c.jumlahTransaksi), terakhir: c.terakhir }; }),
      karyawan: filter('Karyawan', function (k) { return inCab(k.cabang, cab) && truthy(k.aktif); }).map(function (k) { return pubKaryawan(k, ctx); }),
      kasbon: filter('Kasbon', function (k) { return inCab(k.cabang, cab) && ['Disetujui', 'Menunggu'].indexOf(str(k.status)) >= 0 && (str(k.status) === 'Menunggu' || num(k.sisa) > 0); })
        .map(function (k) { return { id: k.id, waktu: k.waktu, cabang: k.cabang, karyawanId: k.karyawanId, nama: k.nama, nominal: num(k.nominal), sisa: num(k.sisa), alasan: k.alasan, sumber: k.sumber, status: k.status, user: k.user, tanggal: tglKasbon(k) }; }),
      piutang: filter('Piutang', function (x) { return inCab(x.cabang, cab) && openPiutang(x); }).map(pubPiutang),
      aktivitas: filter('Aktivitas', function (a) { return inCab(a.cabang, cab); }).slice(-40).reverse().map(function (a) { return pubAktivitas(a, ctx); }),
      transaksiHariIni: filter('Transaksi', function (t) { return inCab(t.cabang, cab) && str(t.tanggal) === ymd(); }).reverse().map(function (t) { return pubTx(t, ctx); })
    };
    out.pesanan = filter('Pesanan', function (x) { return inCab(x.cabang, cab) && ['Selesai', 'Batal'].indexOf(str(x.status)) < 0; }).map(pubPesanan);
    out.barangLaporan = {}; DOCU_CABANG_BARANG.forEach(function (x) { out.barangLaporan[x] = daftarTerpasang(x); });
    var hr = cab === 'SEMUA' ? [] : daftarHari(cab);
    out.laporan = cab === 'SEMUA' ? null : { awal: dataAwal(cab), hari: hr.slice(-7), belum: hr.slice(0, -1).filter(function (x) { return x.status !== 'Tersimpan'; }).length,
      mintaUbah: filter('Laporan', function (x) { return str(x.cabang) === cab && /^Minta/.test(str(x.status)); }).map(function (x) { return str(x.tanggal); }) };
    out.keamanan = cfg('keamanan', KEAMANAN_DEF);
    out.penyebabRusak = DOCU_PENYEBAB_RUSAK;
    if (isOwner(ctx)) {
      out.ketCacat = !!cfg('ketCacat', {}).selesai;
      out.gajiDibayar = filter('Transaksi', function (t) { return t.jenis === 'GAJI' && live(t) && inCab(t.cabang, cab); }).sort(function (a, b) { return str(a.tanggal) < str(b.tanggal) ? 1 : str(a.tanggal) > str(b.tanggal) ? -1 : 0; }).slice(0, 60).map(function (t) { return pubTx(t, ctx); });
      out.perCabang = DOCU_CABANG.map(function (c) { var s = summary(c, ctx); s.cabang = c; return s; });
      var n = rows('Notifikasi'); out.notifTerakhir = n.slice(-5).reverse();
    }
    return out;
  } };

  /* ---------- Stok ---------- */
  A.saveBarang = { owner: true, write: true, fn: function (ctx, p) {
    var sku = str(p.sku).toUpperCase().replace(/\s+/g, '');
    if (!sku || !str(p.nama)) fail('VALID', 'Kode SKU dan nama barang wajib diisi.');
    var targets = str(p.cabang) === 'SEMUA' || !p.cabang ? DOCU_CABANG : [writeCab(ctx, p.cabang)];
    var hasil = [];
    targets.forEach(function (c) {
      var b = findBarang(c, sku);
      var fields = { nama: cfg('barangLaporan', {})[c] ? str(p.nama).toUpperCase() : str(p.nama), kategori: str(p.kategori) || 'Gabus', ukuran: str(p.ukuran), satuan: str(p.satuan) || 'pcs',
        minStok: num(p.minStok), batasAman: num(p.batasAman), hargaGrosir: num(p.hargaGrosir), hargaEceran: num(p.hargaEceran), hpp: num(p.hpp), kolomBuku: str(p.kolomBuku) || str(p.nama) };
      if (b) {
        if (num(b.hpp) !== fields.hpp) audit(ctx.username, 'UBAH_HPP', { sku: sku, cabang: c, dari: num(b.hpp), ke: fields.hpp });
        Object.keys(fields).forEach(function (k) { b[k] = fields[k]; });
        b.nonaktif = ''; b.diperbarui = iso(); store.save('Barang', b);
      } else {
        fields.sku = sku; fields.cabang = c; fields.stok = num(p.stokAwal); fields.terjual = 0; fields.diperbarui = iso();
        b = store.insert('Barang', fields);
        audit(ctx.username, 'TAMBAH_BARANG', { sku: sku, cabang: c });
      }
      hasil.push(pubBarang(b, ctx));
    });
    return { barang: hasil };
  } };

  A.penyesuaianStok = { owner: true, write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), b = findBarang(c, p.sku);
    if (!b) fail('VALID', 'Barang tidak ditemukan.');
    var dari = num(b.stok), ke = num(p.stok);
    b.stok = ke; b.diperbarui = iso(); store.save('Barang', b);
    rec(ctx, { cabang: c, jenis: 'PENYESUAIAN', ref: b.nama, deskripsi: 'Stok opname ' + b.nama + ': ' + dari + ' → ' + ke + (p.alasan ? ' (' + p.alasan + ')' : ''),
      nominal: 0, detail: { sku: b.sku, dari: dari, ke: ke, alasan: p.alasan }, teks: 'Penyesuaian stok ' + b.nama + ': ' + dari + ' → ' + ke });
    audit(ctx.username, 'PENYESUAIAN_STOK', { sku: b.sku, cabang: c, dari: dari, ke: ke });
    return { barang: pubBarang(b, ctx) };
  } };

  A.mutasiStok = { owner: true, write: true, fn: function (ctx, p) {
    var dari = writeCab(ctx, p.dari), ke = writeCab(ctx, p.ke), q = num(p.qty);
    if (dari === ke) fail('VALID', 'Cabang asal dan tujuan sama.');
    var a = findBarang(dari, p.sku), b = findBarang(ke, p.sku);
    if (!a || !b) fail('VALID', 'Barang belum terdaftar di kedua cabang.');
    if (q <= 0 || num(a.stok) < q) fail('VALID', 'Jumlah mutasi tidak valid / stok asal tidak cukup.');
    var sebelumA = num(a.stok);
    a.stok = sebelumA - q; b.stok = num(b.stok) + q; a.diperbarui = b.diperbarui = iso();
    store.save('Barang', a); store.save('Barang', b);
    moveStock(dari, a, q, 'KELUAR'); moveStock(ke, b, q, 'MASUK');
    cekStokNotif(dari, a, sebelumA);
    var d = { sku: a.sku, qty: q, dari: dari, ke: ke };
    rec(ctx, { cabang: dari, jenis: 'MUTASI', ref: ke, deskripsi: 'Mutasi ' + a.nama + ' ×' + q + ' ke ' + ke, nominal: 0, detail: d, teks: 'Mutasi keluar ' + a.nama + ' ×' + q + ' → Cabang ' + ke });
    activity(ctx, ke, 'MUTASI', 'Mutasi masuk ' + a.nama + ' ×' + q + ' dari Cabang ' + dari, null, false, '');
    return { ok: true };
  } };

  A.barangMasuk = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), b = findBarang(c, p.sku), q = num(p.qty);
    if (!b) fail('VALID', 'Pilih barang terlebih dahulu.');
    if (q <= 0) fail('VALID', 'Jumlah barang masuk harus lebih dari 0.');
    var harga = num(p.hargaBeli), stokLama = num(b.stok), hppLama = num(b.hpp);
    b.stok = stokLama + q;
    /* v1.2: HPP = rata-rata tertimbang (stok lama × HPP lama + barang baru × harga beli) ÷ total stok */
    if (harga > 0) b.hpp = stokLama > 0 && hppLama > 0 ? Math.round((stokLama * hppLama + q * harga) / (stokLama + q)) : harga;
    b.diperbarui = iso(); store.save('Barang', b);
    if (harga > 0 && hppLama !== num(b.hpp)) audit(ctx.username, 'HPP_RATA_RATA', { sku: b.sku, cabang: c, dari: hppLama, ke: num(b.hpp), hargaBeli: harga, qty: q });
    moveStock(c, b, q, 'MASUK');
    var t = rec(ctx, { cabang: c, jenis: 'BARANG_MASUK', ref: str(p.supplier) || 'Supplier', kategori: 'Kulakan',
      deskripsi: b.nama + ' ×' + q + (p.faktur ? ' · Faktur ' + p.faktur : ''), nominal: q * harga, metode: str(p.bayar) || 'Belum Dibayar',
      detail: { sku: b.sku, nama: b.nama, qty: q, hargaBeli: harga, faktur: str(p.faktur), supplier: str(p.supplier), hppSebelum: hppLama, hppSesudah: num(b.hpp) },
      teks: 'Barang Masuk: ' + b.nama + ' ×' + q + (p.supplier ? ' dari ' + p.supplier : ''), sensitif: true });
    return { transaksi: pubTx(t, ctx), barang: pubBarang(b, ctx) };
  } };

  /* ---------- Penjualan ---------- */
  /* opsi: { cekStok, kecualiPesanan (id pesanan yg stoknya boleh dipakai), ambilStokPesanan (abaikan stok dipesan), tambahan {sku: qty yg dikembalikan dulu} } */
  function hitungItems(c, items, cekStok, opsi) {
    opsi = opsi || {};
    var lines = [], subtotal = 0, hpp = 0, qty = 0, need = {};
    if (!items || !items.length) fail('VALID', 'Keranjang masih kosong.');
    items.forEach(function (it) {
      var b = findBarang(c, it.sku); if (!b) fail('VALID', 'Barang ' + it.sku + ' tidak ada di cabang ' + c + '.');
      var q = num(it.qty); if (q <= 0) fail('VALID', 'Jumlah ' + b.nama + ' harus lebih dari 0.');
      need[b.sku] = (need[b.sku] || 0) + q;
      var ada = num(b.stok) + num((opsi.tambahan || {})[b.sku]);
      if (cekStok && need[b.sku] > ada) fail('STOK', 'Stok ' + b.nama + ' tidak cukup (sisa ' + ada + ' ' + (b.satuan || 'pcs') + ').');
      if (cekStok && !opsi.ambilStokPesanan) {
        var dip = reserved(c, str(b.sku), opsi.kecualiPesanan);
        if (dip > 0 && need[b.sku] > ada - dip) fail('STOK_DIPESAN', 'Stok ' + b.nama + ' tinggal ' + ada + ', tetapi ' + dip + ' sudah dipesan pelanggan lain (pre-order). Yang bebas dijual hanya ' + Math.max(0, ada - dip) + ' ' + (b.satuan || 'pcs') + '.');
      }
      var tier = it.tier === 'Grosir' ? 'Grosir' : 'Eceran';
      var harga = it.harga !== undefined && it.harga !== null && it.harga !== '' ? num(it.harga) : num(tier === 'Grosir' ? b.hargaGrosir : b.hargaEceran);
      var ln = { sku: b.sku, nama: b.nama, qty: q, tier: tier, harga: harga, sub: q * harga, satuan: b.satuan || 'pcs', hpp: num(b.hpp) };
      if (str(it.ket)) ln.ket = str(it.ket).slice(0, 120); /* v1.6.1: kondisi barang, mis. cacat */
      lines.push(ln);
      subtotal += q * harga; hpp += q * num(b.hpp); qty += q;
    });
    return { lines: lines, subtotal: subtotal, hpp: hpp, qty: qty };
  }
  function jual(ctx, c, p, opt) {
    opt = opt || {};
    var pm = p.pemesan || {}, nama = str(pm.nama), metode = str(p.metode) || 'Tunai';
    if (['Tunai', 'Transfer', 'QRIS', 'Kredit'].indexOf(metode) < 0) metode = 'Tunai';
    if (metode === 'Kredit' && !nama) fail('VALID', 'Nama Pemesanan wajib diisi untuk transaksi Kredit.');
    var h = hitungItems(c, p.items, !opt.izinkanMinus, { kecualiPesanan: opt.pesananId, ambilStokPesanan: !!p.ambilStokPesanan });
    var foto = saveFoto(c, p.foto, p.fotoUrl);
    var tglJual = hariIni();
    h.lines.forEach(function (l) {
      var b = findBarang(c, l.sku), sebelum = num(b.stok);
      b.stok = sebelum - l.qty; b.terjual = num(b.terjual) + l.qty; b.diperbarui = iso();
      store.save('Barang', b); moveStock(c, b, l.qty, 'KELUAR'); cekStokNotif(c, b, sebelum);
    });
    var diskon = Math.min(Math.max(0, num(p.diskon)), h.subtotal), total = h.subtotal - diskon;
    var dpPesanan = Math.min(num(opt.dpPesanan), total), terutang = total - dpPesanan;
    var dp = 0, jadwal = [], jatuhTempo = '';
    if (metode === 'Kredit') {
      dp = Math.min(Math.max(0, num(p.dp)), terutang);
      if (dp >= terutang && terutang > 0) fail('VALID', 'DP sama dengan total — gunakan metode Tunai/Transfer/QRIS.');
      if (num(p.termin) > 1) { jadwal = buatJadwal(terutang - dp, p.termin, str(p.interval) || 'bulanan', tglJual); jatuhTempo = jadwal[jadwal.length - 1].tanggal; }
      else jatuhTempo = str(p.jatuhTempo); /* v1.4: tanpa jatuh tempo kecuali diisi */
    }
    var ket = metode === 'Kredit' ? ' (Kredit' + (dp ? ', DP ' + rp(dp) : '') + (jadwal.length ? ', ' + jadwal.length + 'x cicilan' : '') + ')' : '';
    var t = rec(ctx, { cabang: c, jenis: 'PENJUALAN', ref: nama || 'Pelanggan Umum', kategori: opt.kategori || '',
      deskripsi: h.lines.map(function (l) { return l.nama + ' ×' + l.qty + (l.ket ? ' (' + l.ket + ')' : ''); }).join(', '), nominal: total, metode: metode, hpp: h.hpp, foto: foto,
      status: metode === 'Kredit' ? 'Kredit' : 'Lunas',
      detail: { lines: h.lines, subtotal: h.subtotal, diskon: diskon, pemesan: { nama: nama, wa: str(pm.wa), catatan: str(pm.catatan) }, jatuhTempo: jatuhTempo,
        dp: dp, jadwal: jadwal, dpPesanan: dpPesanan, pesananId: opt.pesananId || '', sumber: opt.sumber || '', ambilStokPesanan: !!p.ambilStokPesanan },
      teks: (opt.pesananId ? 'Pesanan selesai: ' : 'Penjualan ke ') + (nama || 'Pelanggan Umum') + ' - ' + h.qty + ' item' + ket + (p.ambilStokPesanan ? ' (memakai stok yang dipesan)' : '') });
    if (nama) upsertPelanggan(c, pm, total);
    var piutang = null;
    if (metode === 'Kredit' && terutang > 0) {
      piutang = store.insert('Piutang', { id: uid('P'), waktu: t.waktu, cabang: c, transaksiId: t.id, nama: nama, wa: str(pm.wa), total: terutang,
        terbayar: 0, sisa: terutang, jatuhTempo: jatuhTempo, status: 'Belum Lunas', riwayat: '[]', dp: dp, jadwal: JSON.stringify(jadwal) });
      if (dp > 0) bayarPiutang(ctx, piutang, dp, str(p.sumberDp) || 'Kas Laci', foto, true);
    }
    return { transaksi: pubTx(t, ctx), piutang: piutang ? pubPiutang(piutang) : null };
  }

  A.penjualan = { write: true, fn: function (ctx, p) { return jual(ctx, writeCab(ctx, p.cabang), p, {}); } };

  A.riwayatPelanggan = { fn: function (ctx, p) {
    var nama = lc(p.nama);
    var cab = viewCab(ctx, p.cabang);
    return {
      transaksi: filter('Transaksi', function (t) { return lc(t.ref) === nama && inCab(t.cabang, cab) && live(t); }).reverse().slice(0, 100).map(function (t) { return pubTx(t, ctx); }),
      piutang: filter('Piutang', function (x) { return lc(x.nama) === nama && inCab(x.cabang, cab); }).map(pubPiutang)
    };
  } };

  /* ---------- Kas ---------- */
  A.pengeluaran = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), n = num(p.nominal);
    if (n <= 0) fail('VALID', 'Nominal pengeluaran harus lebih dari 0.');
    var kat = DOCU_KATEGORI_PENGELUARAN.indexOf(str(p.kategori)) >= 0 ? str(p.kategori) : 'Lain-lain';
    var foto = '';
    if (p.foto && p.foto.data && env.saveFile) foto = env.saveFile(c, p.foto) || '';
    if (!foto && p.fotoUrl) foto = str(p.fotoUrl);
    var t = rec(ctx, { cabang: c, jenis: 'PENGELUARAN', ref: kat, kategori: kat, deskripsi: str(p.keterangan) || kat, nominal: n,
      metode: str(p.sumber) || 'Kas Laci', foto: foto, detail: { penerima: str(p.penerima), keterangan: str(p.keterangan) },
      teks: 'Pengeluaran Harian: ' + (str(p.keterangan) || kat) + ' ' + rp(n) });
    return { transaksi: pubTx(t, ctx) };
  } };

  A.uangMasuk = { write: true, fn: function (ctx, p) {
    if (p.piutangId) return A.cicilan.fn(ctx, { piutangId: p.piutangId, nominal: p.nominal, sumber: p.sumber });
    var c = writeCab(ctx, p.cabang), n = num(p.nominal);
    if (n <= 0) fail('VALID', 'Nominal harus lebih dari 0.');
    var jenis = str(p.jenis) || 'Lain-lain';
    var t = rec(ctx, { cabang: c, jenis: 'UANG_MASUK', ref: jenis, kategori: jenis, deskripsi: str(p.keterangan) || jenis, nominal: n,
      metode: str(p.sumber) || 'Kas Laci', teks: 'Uang Masuk (' + jenis + '): ' + (str(p.keterangan) || '') + ' ' + rp(n) });
    return { transaksi: pubTx(t, ctx) };
  } };

  A.uangKeluar = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), n = num(p.nominal);
    if (n <= 0) fail('VALID', 'Nominal harus lebih dari 0.');
    var jenis = str(p.jenis) || 'Lain-lain';
    var t = rec(ctx, { cabang: c, jenis: 'UANG_KELUAR', ref: jenis, kategori: jenis, deskripsi: str(p.keterangan) || jenis, nominal: n,
      metode: str(p.sumber) || 'Kas Laci', teks: 'Uang Keluar (' + jenis + '): ' + (str(p.keterangan) || '') + ' ' + rp(n) });
    return { transaksi: pubTx(t, ctx) };
  } };

  /* ---------- Karyawan, Kasbon, Gaji ---------- */
  A.saveKaryawan = { owner: true, write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang);
    if (!str(p.nama)) fail('VALID', 'Nama karyawan wajib diisi.');
    var k = p.id ? find('Karyawan', function (r) { return str(r.id) === str(p.id); }) : null;
    var f = { cabang: c, nama: str(p.nama), jabatan: str(p.jabatan), wa: str(p.wa), rekening: str(p.rekening),
      skema: ['Harian', 'Mingguan', 'Bulanan'].indexOf(p.skema) >= 0 ? p.skema : 'Bulanan', gajiPokok: num(p.gajiPokok),
      tunjangan: num(p.tunjangan), lemburPerJam: num(p.lemburPerJam), maksKasbon: num(p.maksKasbon), aktif: p.aktif === false ? 'FALSE' : 'TRUE' };
    if (k) { Object.keys(f).forEach(function (x) { k[x] = f[x]; }); store.save('Karyawan', k); audit(ctx.username, 'UBAH_KARYAWAN', { id: k.id, nama: f.nama }); }
    else { f.id = uid('K'); k = store.insert('Karyawan', f); audit(ctx.username, 'TAMBAH_KARYAWAN', { id: f.id, nama: f.nama }); }
    return { karyawan: pubKaryawan(k, ctx) };
  } };

  function approveKasbonRow(ctx, k) {
    var tk = str(k.tanggal) || ymd();
    var t = modeTanggal(tk, function () { return rec(ctx, { cabang: k.cabang, jenis: 'KASBON', ref: k.nama, kategori: 'Kasbon', deskripsi: 'Kasbon ' + k.nama + (k.alasan ? ' — ' + k.alasan : ''),
      nominal: num(k.nominal), metode: k.sumber || 'Kas Laci', detail: { kasbonId: k.id, karyawanId: k.karyawanId }, teks: 'Kasbon Karyawan: ' + k.nama + ' ' + rp(k.nominal) }); });
    k.status = 'Disetujui'; k.transaksiId = t.id; store.save('Kasbon', k);
    return t;
  }

  A.kasbon = { write: true, fn: function (ctx, p) {
    var kar = find('Karyawan', function (r) { return str(r.id) === str(p.karyawanId); });
    if (!kar) fail('VALID', 'Pilih karyawan terlebih dahulu.');
    checkCab(ctx, kar.cabang);
    var n = num(p.nominal); if (n <= 0) fail('VALID', 'Nominal kasbon harus lebih dari 0.');
    var aktif = filter('Kasbon', function (x) { return str(x.karyawanId) === str(kar.id) && ['Disetujui', 'Menunggu'].indexOf(str(x.status)) >= 0; })
      .reduce(function (s, x) { return s + (str(x.status) === 'Menunggu' ? num(x.nominal) : num(x.sisa)); }, 0);
    var maks = num(kar.maksKasbon);
    if (maks > 0 && aktif + n > maks) fail('LIMIT', 'Melebihi batas kasbon ' + kar.nama + '. Sisa hak kasbon: ' + rp(Math.max(0, maks - aktif)) + '.');
    var k = store.insert('Kasbon', { id: uid('B'), waktu: iso(), cabang: kar.cabang, karyawanId: kar.id, nama: kar.nama, nominal: n, sisa: n,
      alasan: str(p.alasan), sumber: str(p.sumber) || 'Kas Laci', status: 'Menunggu', user: ctx.username, transaksiId: '', tanggal: hariIni() });
    if (isOwner(ctx)) approveKasbonRow(ctx, k);
    else {
      activity(ctx, kar.cabang, 'KASBON', 'Pengajuan kasbon: ' + kar.nama + ' ' + rp(n) + ' (menunggu persetujuan Owner)', n, false, k.id);
      notif('KASBON', kar.cabang, '🙋 Pengajuan kasbon — Cabang ' + kar.cabang + '\nKaryawan: ' + kar.nama + '\nNominal: ' + rp(n) + (p.alasan ? '\nAlasan: ' + p.alasan : '') + '\nDiajukan: ' + ctx.nama + '\nSetujui di menu Gaji & Kasbon.');
    }
    return { kasbon: { id: k.id, status: k.status, nama: k.nama, nominal: n } };
  } };

  A.approveKasbon = { owner: true, write: true, fn: function (ctx, p) {
    var k = find('Kasbon', function (r) { return str(r.id) === str(p.id); });
    if (!k || str(k.status) !== 'Menunggu') fail('VALID', 'Pengajuan kasbon tidak ditemukan / sudah diproses.');
    if (p.setuju === false) {
      k.status = 'Ditolak'; k.sisa = 0; store.save('Kasbon', k);
      activity(ctx, k.cabang, 'KASBON', 'Kasbon ' + k.nama + ' ditolak Owner', null, false, k.id);
    } else approveKasbonRow(ctx, k);
    audit(ctx.username, p.setuju === false ? 'TOLAK_KASBON' : 'SETUJUI_KASBON', { id: k.id, nama: k.nama, nominal: num(k.nominal) });
    return { status: k.status };
  } };

  A.hitungGaji = { owner: true, fn: function (ctx, p) { return computeGaji(p); } };
  function tglKasbon(x) { return str(x.tanggal) || ymd(new Date(str(x.waktu))); }
  /* v1.6.0: cegah gaji dobel: karyawan & periode sama, atau sudah diketik sebagai Pengeluaran "Gaji <nama>" dalam 31 hari terakhir */
  function cekGajiDobel(k, periode, tgl, kecuali) {
    var nama = lc(k.nama), dari = addDays(tgl, -31), sampai = addDays(tgl, 31);
    var t = find('Transaksi', function (x) {
      if (!live(x) || str(x.cabang) !== str(k.cabang) || (kecuali && str(x.id) === str(kecuali))) return false;
      if (x.jenis === 'GAJI') { var d = json(x.detail, {}); return str(d.karyawanId) === str(k.id) && lc(d.slip && d.slip.periode) === lc(periode); }
      return x.jenis === 'PENGELUARAN' && str(x.tanggal) >= dari && str(x.tanggal) <= sampai && /\bgaji\b/.test(lc(x.deskripsi)) && lc(x.deskripsi).indexOf(nama) >= 0;
    });
    if (t) fail('GAJI_DOBEL', t.jenis === 'GAJI' ? 'Gaji ' + k.nama + ' periode ' + periode + ' sudah dicatat ' + rp(t.nominal) + ' pada ' + str(t.tanggal) + '.'
      : 'Sudah ada Pengeluaran "' + str(t.deskripsi) + '" ' + rp(t.nominal) + ' pada ' + str(t.tanggal) + '.');
  }
  function computeGaji(p) {
    var k = find('Karyawan', function (r) { return str(r.id) === str(p.karyawanId); });
    if (!k) fail('VALID', 'Karyawan tidak ditemukan.');
    var hari = num(p.hariKerja) || (k.skema === 'Harian' ? 1 : 0);
    var pokok = k.skema === 'Harian' ? num(k.gajiPokok) * hari : num(k.gajiPokok);
    var tunj = num(k.tunjangan) * (k.skema === 'Harian' ? hari : 1);
    var lembur = num(p.jamLembur) * num(k.lemburPerJam);
    var bonus = num(p.bonus);
    var kotor = pokok + tunj + lembur + bonus;
    var kas = filter('Kasbon', function (x) { return str(x.karyawanId) === str(k.id) && str(x.status) === 'Disetujui' && num(x.sisa) > 0 && (!p.tanggal || tglKasbon(x) <= str(p.tanggal)); });
    var sisaKasbon = kas.reduce(function (s, x) { return s + num(x.sisa); }, 0);
    var potong = p.potongKasbon === undefined || p.potongKasbon === null || p.potongKasbon === '' ? sisaKasbon : num(p.potongKasbon);
    potong = Math.max(0, Math.min(potong, sisaKasbon, kotor));
    return { karyawan: k, kasbonRows: kas, hari: hari, pokok: pokok, tunjangan: tunj, lembur: lembur, bonus: bonus, kotor: kotor,
      sisaKasbon: sisaKasbon, potong: potong, bersih: kotor - potong, sisaKasbonSetelah: sisaKasbon - potong,
      preview: { nama: k.nama, jabatan: k.jabatan, skema: k.skema, hari: hari, pokok: pokok, tunjangan: tunj, lembur: lembur, bonus: bonus,
        kotor: kotor, sisaKasbon: sisaKasbon, potong: potong, bersih: kotor - potong, sisaKasbonSetelah: sisaKasbon - potong } };
  }
  A.hitungGaji.fn = function (ctx, p) { return computeGaji(p).preview; };

  A.prosesGaji = { owner: true, write: true, fn: function (ctx, p) {
    var g = computeGaji(p), k = g.karyawan, sisaPotong = g.potong, potList = [], periode = str(p.periode) || hariIni().slice(0, 7);
    if (g.kotor <= 0) fail('VALID', 'Gaji ' + k.nama + ' masih 0. Isi gaji pokoknya dulu di Gaji & Kasbon.');
    if (!p.yakin) cekGajiDobel(k, periode, hariIni());
    g.kasbonRows.forEach(function (x) {
      if (sisaPotong <= 0) return;
      var amb = Math.min(num(x.sisa), sisaPotong);
      x.sisa = num(x.sisa) - amb; sisaPotong -= amb;
      if (x.sisa <= 0) x.status = 'Lunas';
      store.save('Kasbon', x); potList.push({ id: x.id, jumlah: amb });
    });
    var slip = g.preview; slip.periode = periode; slip.cabang = k.cabang; slip.tanggal = hariIni(); slip.jamLembur = num(p.jamLembur);
    var t = rec(ctx, { cabang: k.cabang, jenis: 'GAJI', ref: k.nama, kategori: 'Gaji', deskripsi: 'Gaji ' + k.nama + ' periode ' + periode,
      nominal: g.bersih, metode: str(p.sumber) || 'Rekening/QRIS', detail: { slip: slip, potonganKasbon: potList, karyawanId: k.id },
      teks: 'Pembayaran gaji: ' + k.nama + ' (periode ' + periode + ')', sensitif: true });
    audit(ctx.username, 'PROSES_GAJI', { karyawan: k.nama, periode: periode, bersih: g.bersih, potongKasbon: g.potong });
    var teks = '*SLIP GAJI DIGITAL — DocUsaha*\nCabang ' + k.cabang + ' · Periode ' + periode + '\n\nNama: ' + k.nama + '\nJabatan: ' + (k.jabatan || '-') +
      '\nSkema: ' + k.skema + (k.skema === 'Harian' ? ' (' + g.hari + ' hari)' : '') +
      '\n\nGaji Pokok: ' + rp(g.pokok) + '\nTunjangan/Uang Makan: ' + rp(g.tunjangan) + '\nLembur: ' + rp(g.lembur) + '\nBonus: ' + rp(g.bonus) +
      '\n*Total Kotor: ' + rp(g.kotor) + '*\nPotongan Kasbon: -' + rp(g.potong) + '\n\n*GAJI BERSIH: ' + rp(g.bersih) + '*\nSisa kasbon: ' + rp(g.sisaKasbonSetelah) +
      '\n\nDibayar: ' + (hariIni() === ymd() ? ymd() + ' ' + hm() + ' WITA' : hariIni());
    return { slip: slip, teks: teks, wa: k.wa, transaksi: pubTx(t, ctx) };
  } };

  /* ---------- Piutang ---------- */
  function bayarPiutang(ctx, x, n, sumber, foto, isDp) {
    x.terbayar = num(x.terbayar) + n; x.sisa = num(x.sisa) - n;
    var r = json(x.riwayat, []); r.push({ waktu: iso(), tanggal: hariIni(), nominal: n, user: ctx.username, sumber: sumber, dp: !!isDp, foto: foto || '' });
    x.riwayat = JSON.stringify(r);
    var lunas = x.sisa <= 0;
    x.status = lunas ? 'Lunas' : 'Dicicil'; /* v1.4: langsung lunas, tanpa konfirmasi Owner */
    store.save('Piutang', x);
    var t = rec(ctx, { cabang: x.cabang, jenis: 'CICILAN', ref: x.nama, kategori: isDp ? 'DP Kredit' : 'Piutang',
      deskripsi: (isDp ? 'DP kredit ' : 'Cicilan kredit ') + x.nama + ' (sisa ' + rp(x.sisa) + ')', nominal: n, metode: sumber, foto: foto || '',
      detail: { piutangId: x.id, dp: !!isDp, tanggalKredit: ymd(new Date(str(x.waktu))) }, teks: (isDp ? 'DP kredit dari ' : 'Cicilan kredit dari ') + x.nama + ' ' + rp(n) });
    if (lunas) finishPiutang(ctx, x);
    return t;
  }
  A.cicilan = { write: true, fn: function (ctx, p) {
    var x = find('Piutang', function (r) { return str(r.id) === str(p.piutangId); });
    if (!x || !openPiutang(x)) fail('VALID', 'Data kredit tidak ditemukan / sudah lunas.');
    checkCab(ctx, x.cabang);
    var n = num(p.nominal);
    if (n <= 0) fail('VALID', 'Nominal cicilan harus lebih dari 0.');
    if (n > num(x.sisa)) fail('VALID', 'Cicilan melebihi sisa tagihan (' + rp(x.sisa) + ').');
    var t = bayarPiutang(ctx, x, n, str(p.sumber) || 'Kas Laci', saveFoto(x.cabang, p.foto, p.fotoUrl), false);
    return { piutang: pubPiutang(x), transaksi: pubTx(t, ctx) };
  } };
  function finishPiutang(ctx, x) {
    x.status = 'Lunas'; store.save('Piutang', x);
    var t = find('Transaksi', function (r) { return str(r.id) === str(x.transaksiId); });
    if (t) { t.status = 'Lunas (Kredit)'; store.save('Transaksi', t); }
    activity(ctx, x.cabang, 'PELUNASAN', 'Pelunasan Kredit oleh ' + x.nama + ' ' + rp(x.total), x.total, false, x.id);
    audit(ctx.username, 'KREDIT_LUNAS', { id: x.id, nama: x.nama, total: num(x.total) });
  }
  A.konfirmasiLunas = { owner: true, write: true, fn: function (ctx, p) {
    var x = find('Piutang', function (r) { return str(r.id) === str(p.piutangId); });
    if (!x || !openPiutang(x)) fail('VALID', 'Data kredit tidak ditemukan / sudah lunas.');
    if (num(x.sisa) > 0) return A.cicilan.fn(ctx, { piutangId: x.id, nominal: x.sisa, sumber: p.sumber });
    finishPiutang(ctx, x);
    return { piutang: pubPiutang(x) };
  } };
  A.daftarPiutang = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang);
    return { piutang: filter('Piutang', function (x) { return inCab(x.cabang, cab) && str(x.status) !== 'Batal' && (p.semua || openPiutang(x)); }).reverse().map(function (x) {
      var o = pubPiutang(x), t = str(x.transaksiId) && find('Transaksi', function (r) { return str(r.id) === str(x.transaksiId); });
      o.barang = t ? str(t.deskripsi) : o.catatan || 'Kredit lama'; return o; }) };
  } };

  /* ---------- Token & Pengguna (Owner) ---------- */
  A.listToken = { owner: true, write: true, fn: function () {
    return { tokens: [OWNER_SCOPE].concat(DOCU_CABANG).map(function (s) { return tokenInfo(currentToken(s, true)); }) };
  } };
  A.resetToken = { owner: true, write: true, fn: function (ctx, p) {
    var scopes = str(p.scope) === 'SEMUA' ? DOCU_CABANG.slice() : [str(p.scope)];
    scopes.forEach(function (s) {
      if (s !== OWNER_SCOPE && DOCU_CABANG.indexOf(s) < 0) fail('VALID', 'Cakupan token tidak dikenal: ' + s);
      var t = currentToken(s, true), lama = t.token;
      var baru = rand(6); while (baru === lama) baru = rand(6);
      t.token = baru; t.versi = num(t.versi) + 1; t.dibuat = iso(); t.oleh = ctx.username;
      store.save('Token', t);
      audit(ctx.username, 'RESET_TOKEN', { scope: s, versi: t.versi });
      if (s !== OWNER_SCOPE) activity(ctx, s, 'TOKEN', 'Token Cabang ' + s + ' di-reset oleh Owner (sesi Admin diputus)', null, false, '');
    });
    return { tokens: [OWNER_SCOPE].concat(DOCU_CABANG).map(function (s) { return tokenInfo(currentToken(s, true)); }) };
  } };
  A.listUser = { owner: true, fn: function () {
    return { users: rows('Pengguna').map(function (u) {
      return { username: u.username, nama: u.nama, role: u.role, cabang: u.cabang, aktif: truthy(u.aktif), dibuat: u.dibuat,
        sesiAktif: filter('Sesi', function (s) { return lc(s.username) === lc(u.username) && str(s.token); }).length };
    }) };
  } };
  A.saveUser = { owner: true, write: true, fn: function (ctx, p) {
    var un = lc(p.username);
    if (!/^[a-z0-9._-]{3,30}$/.test(un)) fail('VALID', 'Username 3-30 karakter (huruf kecil, angka, titik, minus).');
    var role = p.role === 'owner' ? 'owner' : 'admin';
    var cab = role === 'owner' ? 'SEMUA' : str(p.cabang);
    if (role === 'admin' && DOCU_CABANG.indexOf(cab) < 0) fail('VALID', 'Admin wajib terikat pada satu cabang.');
    var u = find('Pengguna', function (r) { return lc(r.username) === un; });
    if (u && lc(u.username) === lc(ctx.username) && p.aktif === false) fail('VALID', 'Tidak bisa menonaktifkan akun sendiri.');
    if (!u) {
      if (str(p.password).length < 6) fail('VALID', 'Password minimal 6 karakter.');
      var salt = rand(12);
      store.insert('Pengguna', { username: un, salt: salt, hash: hash(salt, str(p.password)), nama: str(p.nama) || un, role: role, cabang: cab, aktif: p.aktif === false ? 'FALSE' : 'TRUE', dibuat: iso() });
      audit(ctx.username, 'TAMBAH_PENGGUNA', { username: un, role: role, cabang: cab });
    } else {
      u.nama = str(p.nama) || u.nama; u.role = role; u.cabang = cab; u.aktif = p.aktif === false ? 'FALSE' : 'TRUE';
      if (str(p.password)) { if (str(p.password).length < 6) fail('VALID', 'Password minimal 6 karakter.'); u.salt = rand(12); u.hash = hash(u.salt, str(p.password)); }
      store.save('Pengguna', u);
      audit(ctx.username, 'UBAH_PENGGUNA', { username: un, role: role, cabang: cab, aktif: u.aktif });
    }
    return A.listUser.fn(ctx);
  } };
  A.listAudit = { owner: true, fn: function (ctx, p) {
    return { audit: rows('Audit').slice(-(num(p.limit) || 200)).reverse().map(function (a) { return { waktu: a.waktu, user: a.user, namaUser: namaUser(a.user), aksi: a.aksi, detail: a.detail }; }) };
  } };

  /* ---------- Riwayat, Edit, Hapus ---------- */
  function urutWaktu(list) { return list.map(function (t, i) { return [str(t.waktu), i, t]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]; }).map(function (x) { return x[2]; }); }
  A.riwayat = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang), q = lc(p.q), jenis = str(p.jenis), dari = str(p.dari), sampai = str(p.sampai);
    var list = rows('Transaksi').filter(function (t) {
      if (!inCab(t.cabang, cab)) return false;
      if (!p.termasukDihapus && !live(t)) return false;
      if (jenis && t.jenis !== jenis) return false;
      if (dari && str(t.tanggal) < dari) return false;
      if (sampai && str(t.tanggal) > sampai) return false;
      if (q && (lc(t.ref) + ' ' + lc(t.deskripsi) + ' ' + lc(t.kategori) + ' ' + lc(t.id) + ' ' + lc(t.user)).indexOf(q) < 0) return false;
      return true;
    });
    list = urutWaktu(list); /* v1.4: laporan tanggal lama tampil di tanggalnya */
    var off = Math.max(0, num(p.offset)), lim = Math.max(1, Math.min(1000, num(p.limit) || 300)), n = list.length;
    var potong = off >= n ? [] : list.slice(Math.max(0, n - off - lim), n - off).reverse();
    return { transaksi: potong.map(function (t) { return pubTx(t, ctx); }), total: n, offset: off, adaLagi: off + lim < n };
  } };

  A.ajukanHapus = { write: true, fn: function (ctx, p) {
    var t = find('Transaksi', function (r) { return str(r.id) === str(p.id); });
    if (!t || !live(t)) fail('VALID', 'Transaksi tidak ditemukan.');
    checkCab(ctx, t.cabang);
    t.status = 'Minta Hapus: ' + (str(p.alasan) || '-') + ' (' + ctx.username + ')'; store.save('Transaksi', t);
    activity(ctx, t.cabang, 'PERMINTAAN', 'Permintaan hapus transaksi ' + t.jenis + ' (' + t.ref + ') menunggu Owner', null, false, t.id);
    notif('HAPUS', t.cabang, '🗑 Permintaan hapus transaksi — Cabang ' + t.cabang + '\n' + t.jenis + ' · ' + t.ref + ' · ' + rp(t.nominal) + '\nAlasan: ' + (str(p.alasan) || '-') + '\nOleh: ' + ctx.nama);
    return { ok: true };
  } };

  A.editTransaksi = { owner: true, write: true, fn: function (ctx, p) {
    var t = find('Transaksi', function (r) { return str(r.id) === str(p.id); });
    if (!t || !live(t)) fail('VALID', 'Transaksi tidak ditemukan.');
    if (['PENGELUARAN', 'UANG_MASUK', 'UANG_KELUAR'].indexOf(t.jenis) < 0) fail('VALID', 'Transaksi jenis ini tidak bisa diedit. Hapus lalu input ulang.');
    var before = { nominal: num(t.nominal), deskripsi: t.deskripsi, kategori: t.kategori, metode: t.metode };
    if (p.nominal !== undefined) t.nominal = round(p.nominal);
    if (p.deskripsi !== undefined) t.deskripsi = str(p.deskripsi);
    if (p.kategori !== undefined) { t.kategori = str(p.kategori); t.ref = t.kategori; }
    if (p.metode !== undefined) t.metode = str(p.metode);
    store.save('Transaksi', t);
    audit(ctx.username, 'EDIT_TRANSAKSI', { id: t.id, sebelum: before, sesudah: { nominal: t.nominal, deskripsi: t.deskripsi, kategori: t.kategori, metode: t.metode } });
    return { transaksi: pubTx(t, ctx) };
  } };

  A.hapusTransaksi = { owner: true, write: true, fn: function (ctx, p) {
    var t = find('Transaksi', function (r) { return str(r.id) === str(p.id); }), simpan = lewatiBuku;
    lewatiBuku = !!(t && json(t.detail, {}).tanpaBuku);
    try { return hapusTx(ctx, p); } finally { lewatiBuku = simpan; }
  } };
  function hapusTx(ctx, p) {
    var t = find('Transaksi', function (r) { return str(r.id) === str(p.id); });
    if (!t || !live(t)) fail('VALID', 'Transaksi tidak ditemukan / sudah dihapus.');
    var d = json(t.detail, {}), tgl = str(t.tanggal), ikut = [], info = {};
    var tandaiHapus = function (x, ket) { x.dihapus = iso(); x.status = 'Dihapus: ' + ket; store.save('Transaksi', x); ikut.push(x.id); };
    if (t.jenis === 'PENJUALAN') {
      (d.lines || []).forEach(function (l) {
        var b = findBarang(t.cabang, l.sku);
        if (b) { b.stok = num(b.stok) + num(l.qty); b.terjual = Math.max(0, num(b.terjual) - num(l.qty)); b.diperbarui = iso(); store.save('Barang', b); moveStock(t.cabang, b, -num(l.qty), 'KELUAR', tgl); }
      });
      /* v1.2: DP & cicilan kredit ikut dibatalkan supaya kas tidak tetap bertambah */
      var pi = find('Piutang', function (r) { return str(r.transaksiId) === str(t.id); });
      if (pi) {
        pi.status = 'Batal'; store.save('Piutang', pi);
        filter('Transaksi', function (x) { return x.jenis === 'CICILAN' && live(x) && str(json(x.detail, {}).piutangId) === str(pi.id); })
          .forEach(function (x) { tandaiHapus(x, 'ikut penjualan ' + t.id + ' yang dihapus'); });
      }
      /* v1.2: penjualan dari pesanan → pesanan aktif lagi (status Siap Diambil, DP tetap) */
      if (d.pesananId) {
        var ps = find('Pesanan', function (r) { return str(r.id) === str(d.pesananId); });
        if (ps && str(ps.status) === 'Selesai' && str(ps.transaksiId) === str(t.id)) {
          ps.status = 'Siap Diambil'; ps.transaksiId = ''; logPesanan(ctx, ps, 'Siap Diambil', 'Penjualan ' + t.id + ' dihapus — pesanan aktif kembali'); store.save('Pesanan', ps);
          info.pesananAktifLagi = ps.nama;
        }
      }
      var pl = str(t.ref) && find('Pelanggan', function (r) { return lc(r.nama) === lc(t.ref); });
      if (pl) { pl.totalBelanja = Math.max(0, num(pl.totalBelanja) - num(t.nominal)); pl.jumlahTransaksi = Math.max(0, num(pl.jumlahTransaksi) - 1); store.save('Pelanggan', pl); }
    } else if (t.jenis === 'BARANG_MASUK') {
      var b = findBarang(t.cabang, d.sku);
      if (b) {
        b.stok = num(b.stok) - num(d.qty);
        if (d.hppSebelum !== undefined && num(b.hpp) === num(d.hppSesudah)) b.hpp = num(d.hppSebelum);
        b.diperbarui = iso(); store.save('Barang', b); moveStock(t.cabang, b, -num(d.qty), 'MASUK', tgl);
      }
    } else if (t.jenis === 'KASBON') {
      var k = find('Kasbon', function (r) { return str(r.transaksiId) === str(t.id); }); if (k) { k.status = 'Batal'; k.sisa = 0; store.save('Kasbon', k); }
    } else if (t.jenis === 'CICILAN') {
      var x = find('Piutang', function (r) { return str(r.id) === str(d.piutangId); });
      if (x) {
        x.terbayar = num(x.terbayar) - num(t.nominal); x.sisa = num(x.sisa) + num(t.nominal); if (d.dp) x.dp = Math.max(0, num(x.dp) - num(t.nominal));
        if (str(x.status) !== 'Batal') x.status = x.terbayar > 0 ? 'Dicicil' : 'Belum Lunas';
        store.save('Piutang', x);
        var tj = find('Transaksi', function (r) { return str(r.id) === str(x.transaksiId); });
        if (tj && /^Lunas/.test(str(tj.status)) && x.sisa > 0) { tj.status = 'Kredit'; store.save('Transaksi', tj); }
      }
    } else if (t.jenis === 'GAJI') {
      (d.potonganKasbon || []).forEach(function (pk) { var k2 = find('Kasbon', function (r) { return str(r.id) === str(pk.id); }); if (k2) { k2.sisa = num(k2.sisa) + num(pk.jumlah); k2.status = 'Disetujui'; store.save('Kasbon', k2); } });
    } else if (t.jenis === 'MUTASI') {
      var a1 = findBarang(d.dari, d.sku), b1 = findBarang(d.ke, d.sku);
      if (a1 && b1) {
        a1.stok = num(a1.stok) + num(d.qty); b1.stok = num(b1.stok) - num(d.qty); store.save('Barang', a1); store.save('Barang', b1);
        moveStock(d.dari, a1, -num(d.qty), 'KELUAR', tgl); moveStock(d.ke, b1, -num(d.qty), 'MASUK', tgl);
      }
    } else if (t.jenis === 'RUSAK') {
      var b3 = findBarang(t.cabang, d.sku); if (b3) { b3.stok = num(b3.stok) + num(d.qty); store.save('Barang', b3); }
    } else if (t.jenis === 'DP_PESANAN') {
      fail('VALID', 'DP pesanan tidak bisa dihapus langsung. Batalkan pesanannya (pilih kembalikan DP) di menu Pesanan.');
    } else if (t.jenis === 'PENYESUAIAN') {
      var b2 = findBarang(t.cabang, d.sku); if (b2) { b2.stok = num(b2.stok) - (num(d.ke) - num(d.dari)); store.save('Barang', b2); }
    } else if (t.jenis === 'SALDO_AWAL') {
      fail('VALID', 'Saldo awal diubah dari menu Laporan Harian → Data awal.');
    }
    t.dihapus = iso(); t.status = 'Dihapus: ' + (str(p.alasan) || '-'); store.save('Transaksi', t);
    audit(ctx.username, 'HAPUS_TRANSAKSI', { id: t.id, jenis: t.jenis, ref: t.ref, nominal: num(t.nominal), alasan: str(p.alasan), ikutDihapus: ikut });
    activity(ctx, t.cabang, 'HAPUS', 'Transaksi ' + t.jenis + ' (' + t.ref + ') dihapus ' + (isOwner(ctx) ? 'Owner' : ctx.nama) + (ikut.length ? ' · ' + ikut.length + ' pembayaran DP/cicilan ikut dibatalkan' : '') + (info.pesananAktifLagi ? ' · pesanan ' + info.pesananAktifLagi + ' aktif lagi' : ''), null, false, t.id);
    return { ok: true, ikutDihapus: ikut.length, pesananAktifLagi: info.pesananAktifLagi || '' };
  }

  /* ---------- v1.2: Edit penjualan (Owner) ---------- */
  A.editPenjualan = { owner: true, write: true, fn: function (ctx, p) {
    var t = find('Transaksi', function (r) { return str(r.id) === str(p.id); });
    if (!t || !live(t) || t.jenis !== 'PENJUALAN') fail('VALID', 'Penjualan tidak ditemukan.');
    var d = json(t.detail, {}), c = str(t.cabang), sebelum = { nominal: num(t.nominal), deskripsi: t.deskripsi, metode: t.metode, ref: t.ref };
    if (str(t.metode) === 'Kredit' || find('Piutang', function (r) { return str(r.transaksiId) === str(t.id) && str(r.status) !== 'Batal'; }))
      fail('VALID', 'Penjualan kredit tidak bisa diedit karena sudah terhubung ke piutang/cicilan. Hapus lalu input ulang.');
    var pm = p.pemesan || d.pemesan || {}, nama = str(pm.nama);
    var metode = ['Tunai', 'Transfer', 'QRIS'].indexOf(str(p.metode)) >= 0 ? str(p.metode) : str(t.metode);
    var lama = {}; (d.lines || []).forEach(function (l) { lama[l.sku] = (lama[l.sku] || 0) + num(l.qty); });
    var items = p.items || (d.lines || []).map(function (l) { return { sku: l.sku, qty: l.qty, tier: l.tier, harga: l.harga, ket: l.ket }; });
    var h = hitungItems(c, items, true, { tambahan: lama, kecualiPesanan: d.pesananId, ambilStokPesanan: !!p.ambilStokPesanan || !!d.ambilStokPesanan });
    var diskon = Math.min(Math.max(0, p.diskon !== undefined ? num(p.diskon) : num(d.diskon)), h.subtotal), total = h.subtotal - diskon;
    if (total < num(d.dpPesanan)) fail('VALID', 'Total baru (' + rp(total) + ') lebih kecil dari DP pesanan yang sudah dibayar (' + rp(d.dpPesanan) + ').');
    var baru = {}; h.lines.forEach(function (l) { baru[l.sku] = (baru[l.sku] || 0) + num(l.qty); });
    Object.keys(lama).concat(Object.keys(baru)).forEach(function (sku, i, arr) {
      if (arr.indexOf(sku) !== i) return;
      var delta = num(baru[sku]) - num(lama[sku]); if (!delta) return;
      var b = findBarang(c, sku); if (!b) return;
      var sb = num(b.stok); b.stok = sb - delta; b.terjual = Math.max(0, num(b.terjual) + delta); b.diperbarui = iso(); store.save('Barang', b);
      moveStock(c, b, delta, 'KELUAR', str(t.tanggal)); if (delta > 0) cekStokNotif(c, b, sb);
    });
    var pl = find('Pelanggan', function (r) { return lc(r.nama) === lc(t.ref); });
    if (pl && lc(t.ref) === lc(nama)) { pl.totalBelanja = Math.max(0, num(pl.totalBelanja) + total - num(t.nominal)); store.save('Pelanggan', pl); }
    t.nominal = round(total); t.hpp = round(h.hpp); t.metode = metode; t.ref = nama || 'Pelanggan Umum';
    t.deskripsi = h.lines.map(function (l) { return l.nama + ' ×' + l.qty; }).join(', ');
    d.lines = h.lines; d.subtotal = h.subtotal; d.diskon = diskon; d.pemesan = { nama: nama, wa: str(pm.wa), catatan: str(pm.catatan) };
    d.diedit = (d.diedit || []).concat([{ waktu: iso(), user: ctx.username, sebelum: sebelum }]).slice(-10);
    t.detail = JSON.stringify(d); store.save('Transaksi', t);
    audit(ctx.username, 'EDIT_PENJUALAN', { id: t.id, sebelum: sebelum, sesudah: { nominal: num(t.nominal), deskripsi: t.deskripsi, metode: t.metode, ref: t.ref } });
    activity(ctx, c, 'PENJUALAN', 'Penjualan ' + t.id + ' diedit Owner: ' + rp(sebelum.nominal) + ' → ' + rp(t.nominal), null, false, t.id);
    return { transaksi: pubTx(t, ctx) };
  } };

  /* ---------- v1.2: Hitung ulang HPP penjualan yang dulu tersimpan tanpa harga modal ---------- */
  A.hitungUlangHpp = { owner: true, write: true, fn: function (ctx, p) {
    var n = 0, tambah = 0, cab = viewCab(ctx, p.cabang);
    rows('Transaksi').forEach(function (t) {
      if (t.jenis !== 'PENJUALAN' || !live(t) || !inCab(t.cabang, cab)) return;
      var d = json(t.detail, {}), lines = d.lines || []; if (!lines.length) return;
      var legacy = !lines.some(function (l) { return l.hpp !== undefined; });
      if (legacy && num(t.hpp) > 0) return;
      var ubah = false, total = 0;
      lines.forEach(function (l) {
        if (!(num(l.hpp) > 0)) { var b = findBarang(str(t.cabang), l.sku); if (b && num(b.hpp) > 0) { l.hpp = num(b.hpp); ubah = true; } else if (l.hpp === undefined) l.hpp = 0; }
        total += num(l.qty) * num(l.hpp);
      });
      if (!ubah) return;
      tambah += total - num(t.hpp); t.hpp = round(total); t.detail = JSON.stringify(d); store.save('Transaksi', t); n++;
    });
    audit(ctx.username, 'HITUNG_ULANG_HPP', { cabang: cab, transaksi: n, tambahanHpp: tambah });
    return { diperbarui: n, tambahanHpp: tambah };
  } };

  /* ---------- Laporan ---------- */
  A.laporan = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang), periode = ['harian', 'mingguan', 'bulanan'].indexOf(p.periode) >= 0 ? p.periode : 'harian';
    var r = periodeRange(periode, str(p.tanggal) || ymd());
    var cur = aggregate(cab, r.start, r.end, ctx), prev = aggregate(cab, r.pStart, r.pEnd, { role: 'owner' });
    if (periode === 'harian') cur.series = aggregate(cab, addDays(r.end, -6), r.end, ctx).series;
    var out = { cabang: cab, periode: periode, start: r.start, end: r.end, data: cur,
      pertumbuhan: { omzet: growth(cur.omzet, prev.omzet), pengeluaran: growth(cur.pengeluaran, prev.pengeluaran) },
      dibuat: ymd() + ' ' + hm() + ' WITA', oleh: ctx.nama };
    if (isOwner(ctx)) {
      out.pertumbuhan.labaBersih = growth(cur.labaBersih, prev.labaBersih);
      out.perCabang = DOCU_CABANG.map(function (c) {
        var a = aggregate(c, r.start, r.end, ctx), b = aggregate(c, r.pStart, r.pEnd, ctx), s = summary(c, ctx);
        return { cabang: c, omzet: a.omzet, pengeluaran: a.pengeluaran, gaji: a.gaji, kasbon: a.kasbon, uangKeluar: a.uangKeluar,
          labaBersih: a.labaBersih, piutang: s.piutang, kasbonAktif: s.kasbonAktif, stokMenipis: s.stokMenipis + s.stokHabis,
          pertumbuhan: growth(a.omzet, b.omzet), top: a.top.slice(0, 3), transaksi: a.jumlahPenjualan };
      });
    }
    return out;
  } };

  /* ==========================================================================
   * v1.1 — Batas stok, Pesanan, Barang rusak, Kas kecil, Saran kulakan,
   *        Notifikasi WA, Keamanan & perangkat, Scan laporan AI
   * ========================================================================== */
  function pubPesanan(x) {
    var st = str(x.status);
    return { id: x.id, waktu: x.waktu, cabang: x.cabang, nama: x.nama, wa: x.wa, catatan: x.catatan, items: json(x.items, []), total: num(x.total),
      dp: num(x.dp), sisa: num(x.total) - num(x.dp), metodeDp: x.metodeDp, jadwalAmbil: str(x.jadwalAmbil), status: st, user: x.user,
      namaUser: namaUser(x.user), transaksiId: x.transaksiId, riwayat: json(x.riwayat, []), foto: x.foto,
      terlambat: ['Selesai', 'Batal'].indexOf(st) < 0 && !!str(x.jadwalAmbil) && str(x.jadwalAmbil).slice(0, 10) < ymd() };
  }
  function logPesanan(ctx, x, status, ket) { var r = json(x.riwayat, []); r.push({ waktu: iso(), status: status, user: ctx.username, ket: ket || '' }); x.riwayat = JSON.stringify(r); }
  function findPesanan(ctx, id) {
    var x = find('Pesanan', function (r) { return str(r.id) === str(id); });
    if (!x) fail('VALID', 'Pesanan tidak ditemukan.');
    checkCab(ctx, x.cabang);
    return x;
  }

  A.saveBatasStok = { owner: true, write: true, fn: function (ctx, p) {
    var targets = str(p.cabang) === 'SEMUA' ? DOCU_CABANG : [writeCab(ctx, p.cabang)], n = 0;
    (p.items || []).forEach(function (it) {
      var mn = num(it.minStok), am = num(it.batasAman);
      if (am && am <= mn) fail('VALID', 'Batas aman ' + it.sku + ' harus lebih besar dari batas menipis.');
      targets.forEach(function (c) {
        var b = findBarang(c, it.sku); if (!b) return;
        if (num(b.minStok) === mn && num(b.batasAman) === am) return;
        b.minStok = mn; b.batasAman = am; b.diperbarui = iso(); store.save('Barang', b); n++;
      });
    });
    audit(ctx.username, 'ATUR_BATAS_STOK', { cabang: p.cabang, diubah: n });
    return { diubah: n };
  } };

  A.buatPesanan = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), pm = p.pemesan || {}, nama = str(pm.nama);
    if (!nama) fail('VALID', 'Nama Pemesan wajib diisi untuk pesanan.');
    if (!str(p.jadwalAmbil)) fail('VALID', 'Isi jadwal pengambilan / pengiriman.');
    var h = hitungItems(c, p.items, false);
    var diskon = Math.min(Math.max(0, num(p.diskon)), h.subtotal), total = h.subtotal - diskon;
    var dp = Math.min(Math.max(0, num(p.dp)), total), foto = saveFoto(c, p.foto, p.fotoUrl);
    var x = store.insert('Pesanan', { id: uid('O'), waktu: iso(), cabang: c, nama: nama, wa: str(pm.wa), catatan: str(pm.catatan), items: JSON.stringify(h.lines),
      total: total, dp: dp, metodeDp: dp ? (str(p.sumberDp) || 'Kas Laci') : '', jadwalAmbil: str(p.jadwalAmbil), status: 'Baru', user: ctx.username,
      transaksiId: '', riwayat: '[]', foto: foto });
    logPesanan(ctx, x, 'Baru', 'Pesanan dibuat'); store.save('Pesanan', x);
    activity(ctx, c, 'PESANAN', 'Pesanan baru: ' + nama + ' - ' + h.qty + ' item, ambil ' + str(p.jadwalAmbil).replace('T', ' '), total, false, x.id);
    if (dp > 0) rec(ctx, { cabang: c, jenis: 'DP_PESANAN', ref: nama, kategori: 'DP Pesanan', deskripsi: 'DP pesanan ' + nama, nominal: dp, metode: x.metodeDp, foto: foto,
      detail: { pesananId: x.id }, teks: 'DP pesanan dari ' + nama + ' ' + rp(dp) });
    var warn = [];
    h.lines.forEach(function (l) { var b = findBarang(c, l.sku); var tersedia = num(b.stok) - reserved(c, l.sku) + l.qty; if (tersedia < l.qty) warn.push(b.nama + ': tersedia ' + tersedia + ', dipesan ' + l.qty); });
    return { pesanan: pubPesanan(x), peringatan: warn };
  } };
  A.ubahStatusPesanan = { write: true, fn: function (ctx, p) {
    var x = findPesanan(ctx, p.id), st = str(p.status);
    if (['Baru', 'Disiapkan', 'Siap Diambil'].indexOf(st) < 0) fail('VALID', 'Status tidak valid.');
    if (['Selesai', 'Batal'].indexOf(str(x.status)) >= 0) fail('VALID', 'Pesanan sudah ' + x.status + '.');
    x.status = st; logPesanan(ctx, x, st, str(p.ket)); store.save('Pesanan', x);
    activity(ctx, x.cabang, 'PESANAN', 'Pesanan ' + x.nama + ' → ' + st, null, false, x.id);
    return { pesanan: pubPesanan(x) };
  } };
  A.selesaikanPesanan = { write: true, fn: function (ctx, p) {
    var x = findPesanan(ctx, p.id);
    if (['Selesai', 'Batal'].indexOf(str(x.status)) >= 0) fail('VALID', 'Pesanan sudah ' + x.status + '.');
    var items = json(x.items, []), sub = items.reduce(function (s, l) { return s + num(l.sub); }, 0);
    var res = jual(ctx, str(x.cabang), { items: items.map(function (l) { return { sku: l.sku, qty: l.qty, tier: l.tier, harga: l.harga }; }), diskon: sub - num(x.total),
      pemesan: { nama: x.nama, wa: x.wa, catatan: x.catatan }, metode: p.metode, foto: p.foto, fotoUrl: p.fotoUrl, dp: p.dp, sumberDp: p.sumberDp,
      termin: p.termin, interval: p.interval, jatuhTempo: p.jatuhTempo, ambilStokPesanan: !!p.ambilStokPesanan }, { dpPesanan: num(x.dp), kategori: 'Pesanan', pesananId: x.id });
    x.status = 'Selesai'; x.transaksiId = res.transaksi.id; logPesanan(ctx, x, 'Selesai', 'Dibayar ' + str(p.metode)); store.save('Pesanan', x);
    return { pesanan: pubPesanan(x), transaksi: res.transaksi, piutang: res.piutang };
  } };
  A.batalPesanan = { write: true, fn: function (ctx, p) {
    var x = findPesanan(ctx, p.id);
    if (['Selesai', 'Batal'].indexOf(str(x.status)) >= 0) fail('VALID', 'Pesanan sudah ' + x.status + '.');
    if (p.kembalikanDp && num(x.dp) > 0) rec(ctx, { cabang: x.cabang, jenis: 'REFUND_DP', ref: x.nama, kategori: 'Pengembalian DP', deskripsi: 'DP pesanan ' + x.nama + ' dikembalikan',
      nominal: num(x.dp), metode: str(p.sumber) || x.metodeDp || 'Kas Laci', detail: { pesananId: x.id }, teks: 'Pengembalian DP pesanan ' + x.nama + ' ' + rp(x.dp) });
    x.status = 'Batal'; logPesanan(ctx, x, 'Batal', str(p.alasan)); store.save('Pesanan', x);
    activity(ctx, x.cabang, 'PESANAN', 'Pesanan ' + x.nama + ' dibatalkan' + (p.alasan ? ' (' + p.alasan + ')' : ''), null, false, x.id);
    return { pesanan: pubPesanan(x) };
  } };
  /* v1.2: edit pesanan yang belum selesai (barang, jumlah, harga, diskon, jadwal, data pemesan). DP tidak diubah di sini. */
  A.editPesanan = { write: true, fn: function (ctx, p) {
    var x = findPesanan(ctx, p.id);
    if (['Selesai', 'Batal'].indexOf(str(x.status)) >= 0) fail('VALID', 'Pesanan sudah ' + x.status + ' dan tidak bisa diedit.');
    var c = str(x.cabang), pm = p.pemesan || { nama: x.nama, wa: x.wa, catatan: x.catatan }, nama = str(pm.nama);
    if (!nama) fail('VALID', 'Nama Pemesan wajib diisi.');
    var lamaItems = json(x.items, []), lamaSub = lamaItems.reduce(function (s0, l) { return s0 + num(l.sub); }, 0);
    var h = hitungItems(c, p.items || lamaItems, false);
    var diskon = Math.min(Math.max(0, p.diskon !== undefined ? num(p.diskon) : lamaSub - num(x.total)), h.subtotal), total = h.subtotal - diskon;
    if (total < num(x.dp)) fail('VALID', 'Total baru (' + rp(total) + ') lebih kecil dari DP yang sudah dibayar (' + rp(x.dp) + '). Batalkan pesanan & kembalikan DP jika perlu.');
    var sebelum = { total: num(x.total), items: lamaItems.map(function (l) { return l.nama + ' ×' + l.qty; }).join(', '), jadwalAmbil: str(x.jadwalAmbil), nama: x.nama };
    x.items = JSON.stringify(h.lines); x.total = total; x.nama = nama; x.wa = str(pm.wa); x.catatan = str(pm.catatan);
    if (str(p.jadwalAmbil)) x.jadwalAmbil = str(p.jadwalAmbil);
    logPesanan(ctx, x, str(x.status), 'Diedit: ' + sebelum.items + ' (' + rp(sebelum.total) + ') → ' + h.lines.map(function (l) { return l.nama + ' ×' + l.qty; }).join(', ') + ' (' + rp(total) + ')');
    store.save('Pesanan', x);
    audit(ctx.username, 'EDIT_PESANAN', { id: x.id, sebelum: sebelum, sesudah: { total: total, jadwalAmbil: str(x.jadwalAmbil), nama: nama } });
    activity(ctx, c, 'PESANAN', 'Pesanan ' + nama + ' diedit: ' + rp(sebelum.total) + ' → ' + rp(total), null, false, x.id);
    var warn = [];
    h.lines.forEach(function (l) { var b = findBarang(c, l.sku); var bebas = num(b.stok) - reserved(c, l.sku, x.id); if (bebas < l.qty) warn.push(b.nama + ': tersedia ' + bebas + ', dipesan ' + l.qty); });
    return { pesanan: pubPesanan(x), peringatan: warn };
  } };
  A.daftarPesanan = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang);
    return { pesanan: filter('Pesanan', function (x) { return inCab(x.cabang, cab) && (p.semua || ['Selesai', 'Batal'].indexOf(str(x.status)) < 0); }).reverse().slice(0, 300).map(pubPesanan) };
  } };

  A.barangRusak = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), b = findBarang(c, p.sku), q = num(p.qty);
    if (!b) fail('VALID', 'Pilih barang terlebih dahulu.');
    if (q <= 0) fail('VALID', 'Jumlah barang rusak harus lebih dari 0.');
    if (q > num(b.stok)) fail('STOK', 'Jumlah rusak melebihi stok ' + b.nama + ' (' + num(b.stok) + ').');
    var sebab = DOCU_PENYEBAB_RUSAK.indexOf(str(p.penyebab)) >= 0 ? str(p.penyebab) : 'Lainnya', sebelum = num(b.stok);
    b.stok = sebelum - q; b.diperbarui = iso(); store.save('Barang', b); cekStokNotif(c, b, sebelum);
    var t = rec(ctx, { cabang: c, jenis: 'RUSAK', ref: b.nama, kategori: sebab, deskripsi: b.nama + ' ×' + q + ' — ' + sebab + (p.keterangan ? ' · ' + p.keterangan : ''),
      nominal: q * num(b.hpp), foto: saveFoto(c, p.foto, p.fotoUrl), detail: { sku: b.sku, nama: b.nama, qty: q, penyebab: sebab, keterangan: str(p.keterangan) },
      teks: 'Barang rusak: ' + b.nama + ' ×' + q + ' (' + sebab + ')', sensitif: true });
    return { transaksi: pubTx(t, ctx), barang: pubBarang(b, ctx) };
  } };
  A.daftarRusak = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang), bulan = str(p.bulan) || ym(), perSebab = {}, perBarang = {}, qty = 0, rugi = 0;
    var list = filter('Transaksi', function (t) { return t.jenis === 'RUSAK' && live(t) && inCab(t.cabang, cab) && str(t.tanggal).slice(0, 7) === bulan; });
    list.forEach(function (t) {
      var d = json(t.detail, {}); qty += num(d.qty); rugi += num(t.nominal);
      perSebab[t.kategori] = (perSebab[t.kategori] || 0) + num(d.qty);
      var k = d.nama || t.ref; if (!perBarang[k]) perBarang[k] = { nama: k, qty: 0, rugi: 0 }; perBarang[k].qty += num(d.qty); perBarang[k].rugi += num(t.nominal);
    });
    var out = { bulan: bulan, qty: qty, perSebab: perSebab, perBarang: Object.keys(perBarang).map(function (k) { return perBarang[k]; }).sort(function (a, b) { return b.qty - a.qty; }),
      transaksi: list.reverse().map(function (t) { return pubTx(t, ctx); }) };
    if (isOwner(ctx)) out.kerugian = rugi; else out.perBarang.forEach(function (x) { delete x.rugi; });
    return out;
  } };

  A.transferKas = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), n = num(p.nominal), isi = p.arah !== 'setor';
    if (n <= 0) fail('VALID', 'Nominal harus lebih dari 0.');
    if (!isi && !laporanAktif && n > saldo(c).laci) fail('VALID', 'Saldo kas laci tidak cukup (' + rp(saldo(c).laci) + ').');
    var kat = isi ? 'Isi Kas Kecil' : 'Setor ke Rekening';
    var t = rec(ctx, { cabang: c, jenis: 'TRANSFER_KAS', ref: kat, kategori: kat, deskripsi: str(p.keterangan) || kat, nominal: n,
      metode: isi ? 'Rekening/QRIS → Kas Laci' : 'Kas Laci → Rekening/QRIS', foto: saveFoto(c, p.foto, p.fotoUrl), teks: kat + ' Cabang ' + c + ' ' + rp(n) });
    return { transaksi: pubTx(t, ctx), saldo: saldo(c) };
  } };
  A.opnameKas = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), fisik = num(p.fisik), sis = saldo(c).laci, sel = fisik - sis;
    var kat = sel === 0 ? 'Cocok' : (sel > 0 ? 'Lebih' : 'Kurang');
    rec(ctx, { cabang: c, jenis: 'OPNAME_KAS', ref: 'Hitung Kas Laci', kategori: kat, deskripsi: 'Hitung kas laci: fisik ' + rp(fisik) + ' · sistem ' + rp(sis) + (sel ? ' · selisih ' + (sel > 0 ? '+' : '') + rp(sel) : ' · cocok'),
      nominal: Math.abs(sel), metode: 'Kas Laci', detail: { sistem: sis, fisik: fisik, selisih: sel, rincian: p.rincian || {}, keterangan: str(p.keterangan) },
      teks: 'Hitung kas laci ' + (sel === 0 ? 'cocok ✓' : (sel > 0 ? 'lebih ' : 'kurang ') + rp(Math.abs(sel))) });
    audit(ctx.username, 'HITUNG_KAS', { cabang: c, sistem: sis, fisik: fisik, selisih: sel });
    return { sistem: sis, fisik: fisik, selisih: sel };
  } };
  A.aturKasKecil = { owner: true, write: true, fn: function (ctx, p) {
    var all = cfg('kasKecil', {}), targets = str(p.cabang) === 'SEMUA' ? DOCU_CABANG : [writeCab(ctx, p.cabang)];
    if (num(p.minimum) > num(p.plafon)) fail('VALID', 'Saldo minimum tidak boleh melebihi plafon.');
    targets.forEach(function (c) { all[c] = { plafon: num(p.plafon), minimum: num(p.minimum) }; });
    setCfg('kasKecil', all); audit(ctx.username, 'ATUR_KAS_KECIL', { cabang: p.cabang, plafon: num(p.plafon), minimum: num(p.minimum) });
    return { ok: true };
  } };
  A.kasKecil = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang), cabs = cab === 'SEMUA' ? DOCU_CABANG : [cab], today = ymd(), all = cfg('kasKecil', {});
    var per = {}; cabs.forEach(function (c) { var k = all[c] || KAS_DEF; per[c] = { cabang: c, saldo: 0, plafon: num(k.plafon), minimum: num(k.minimum), masukHariIni: 0, keluarHariIni: 0 }; });
    var mut = [];
    urutWaktu(rows('Transaksi')).forEach(function (t) {
      if (!live(t) || !inCab(t.cabang, cab)) return;
      var e = kasEfek(t); if (!e || !e.laci) return;
      var r = per[t.cabang]; if (!r) return;
      r.saldo += e.laci;
      if (str(t.tanggal) === today) { if (e.laci > 0) r.masukHariIni += e.laci; else r.keluarHariIni -= e.laci; }
      mut.push({ id: t.id, waktu: t.waktu, tanggal: t.tanggal, jam: t.jam, cabang: t.cabang, jenis: t.jenis, ref: t.ref, deskripsi: t.deskripsi, jumlah: e.laci, saldo: r.saldo, namaUser: namaUser(t.user) });
    });
    var list = cabs.map(function (c) { var r = per[c]; r.kurang = r.saldo < r.minimum; r.perluIsi = Math.max(0, r.plafon - r.saldo); return r; });
    return { perCabang: list, total: list.reduce(function (s, r) { return s + r.saldo; }, 0), plafon: list.reduce(function (s, r) { return s + r.plafon; }, 0),
      masukHariIni: list.reduce(function (s, r) { return s + r.masukHariIni; }, 0), keluarHariIni: list.reduce(function (s, r) { return s + r.keluarHariIni; }, 0),
      mutasi: mut.slice(-200).reverse() };
  } };

  A.saranKulakan = { fn: function (ctx, p) {
    var cab = viewCab(ctx, p.cabang), hari = Math.max(3, Math.min(60, num(p.hari) || 14)), cover = Math.max(1, Math.min(90, num(p.cover) || 14));
    var start = addDays(ymd(), -(hari - 1)), sold = {};
    rows('Transaksi').forEach(function (t) {
      if (t.jenis !== 'PENJUALAN' || !live(t) || !inCab(t.cabang, cab) || str(t.tanggal) < start) return;
      (json(t.detail, {}).lines || []).forEach(function (l) { var k = t.cabang + '|' + l.sku; sold[k] = (sold[k] || 0) + num(l.qty); });
    });
    var rank = { habis: 0, kritis: 1, segera: 2, aman: 3 };
    var list = filter('Barang', function (b) { return inCab(b.cabang, cab) && aktifBrg(b); }).map(function (b) {
      var c = str(b.cabang), terjual = sold[c + '|' + b.sku] || 0, avg = terjual / hari, stok = num(b.stok), dip = reserved(c, str(b.sku));
      var sisaHari = avg > 0 ? Math.round((stok - dip) / avg * 10) / 10 : null;
      var target = Math.max(num(b.batasAman), Math.ceil(avg * cover));
      var saran = Math.max(0, target + dip - stok);
      var urg = stok - dip <= 0 ? 'habis' : (sisaHari !== null && sisaHari <= 3) ? 'kritis' : (stok <= num(b.minStok) || (sisaHari !== null && sisaHari <= 7)) ? 'segera' : 'aman';
      var o = { sku: str(b.sku), cabang: c, nama: str(b.nama), ukuran: str(b.ukuran), satuan: str(b.satuan) || 'pcs', stok: stok, dipesan: dip, terjual: terjual,
        rataHarian: Math.round(avg * 10) / 10, sisaHari: sisaHari, target: target, saran: saran, urgensi: urg, minStok: num(b.minStok), batasAman: num(b.batasAman) };
      if (isOwner(ctx)) o.biaya = saran * num(b.hpp);
      return o;
    }).filter(function (x) { return p.semua || x.saran > 0; }).sort(function (a, b) { return rank[a.urgensi] - rank[b.urgensi] || (a.sisaHari === null ? 999 : a.sisaHari) - (b.sisaHari === null ? 999 : b.sisaHari); });
    var out = { hari: hari, cover: cover, list: list };
    if (isOwner(ctx)) out.totalBiaya = list.reduce(function (s, x) { return s + (x.biaya || 0); }, 0);
    return out;
  } };

  /* ---------- Notifikasi WA ---------- */
  function ringkasanTeks() {
    var today = ymd(), w = '*Ringkasan Harian DocUsaha*\n' + today + ' · ' + hm() + ' WITA\n';
    var tot = { o: 0, p: 0, k: 0 };
    DOCU_CABANG.forEach(function (c) {
      var s = summary(c, { role: 'owner' });
      tot.o += s.omzetHariIni; tot.p += s.pengeluaranHariIni; tot.k += s.kasLaci;
      w += '\n*Cabang ' + c + '*\nOmzet ' + rp(s.omzetHariIni) + ' (' + s.transaksiHariIni + ' trx) · Pengeluaran ' + rp(s.pengeluaranHariIni) +
        '\nKas laci ' + rp(s.kasLaci) + ' · Laba est. ' + rp(s.labaHariIni) +
        (s.stokHabis ? '\n⚠️ ' + s.stokHabis + ' stok habis' : '') + (s.stokMenipis ? ' · ' + s.stokMenipis + ' menipis' : '') +
        (s.piutangJatuhTempo ? '\n⏰ ' + s.piutangJatuhTempo + ' piutang jatuh tempo' : '') + (s.kasbonMenunggu ? '\n🙋 ' + s.kasbonMenunggu + ' kasbon menunggu' : '') +
        (s.pesananHariIni ? '\n📦 ' + s.pesananHariIni + ' pesanan jadwal hari ini' : '') + '\n';
    });
    return w + '\n*TOTAL* Omzet ' + rp(tot.o) + ' · Pengeluaran ' + rp(tot.p) + ' · Kas laci ' + rp(tot.k);
  }
  function kirimRingkasanNow(manual) {
    var c = cfgNotif();
    var n = notif('RINGKASAN', 'SEMUA', ringkasanTeks());
    if (!manual) { c.terakhirRingkasan = ymd(); setCfg('notif', c); }
    return n || { status: 'Ringkasan harian dimatikan di pengaturan notifikasi' };
  }
  function jadwalRingkasan() {
    var c = cfgNotif();
    if (!c.aktif || !c.ringkasan || c.terakhirRingkasan === ymd()) return false;
    if (Number(hm().slice(0, 2)) < num(c.jamRingkasan)) return false;
    kirimRingkasanNow(false); return true;
  }
  A.getNotif = { owner: true, fn: function () { var c = cfgNotif(); c.tokenTersimpan = !!getSecret('WA_TOKEN'); c.gatewayTersedia = !!env.sendWa; return c; } };
  A.saveNotif = { owner: true, write: true, fn: function (ctx, p) {
    var c = cfgNotif();
    ['aktif', 'stokHabis', 'stokMenipis', 'transaksiBesar', 'kasbon', 'ringkasan', 'perangkatBaru', 'mintaHapus'].forEach(function (k) { if (p[k] !== undefined) c[k] = !!p[k]; });
    if (p.provider) c.provider = ['fonnte', 'callmebot'].indexOf(p.provider) >= 0 ? p.provider : 'fonnte';
    if (p.nomor !== undefined) c.nomor = str(p.nomor).replace(/[^0-9+]/g, '');
    if (p.batasBesar !== undefined) c.batasBesar = num(p.batasBesar);
    if (p.jamRingkasan !== undefined) c.jamRingkasan = Math.max(0, Math.min(23, num(p.jamRingkasan)));
    if (str(p.token)) setSecret('WA_TOKEN', str(p.token));
    setCfg('notif', c); audit(ctx.username, 'ATUR_NOTIFIKASI', { aktif: c.aktif, provider: c.provider });
    return A.getNotif.fn(ctx);
  } };
  A.tesNotif = { owner: true, write: true, fn: function () { return notif('TES', '-', '✅ Tes notifikasi DocUsaha berhasil.\n' + ymd() + ' ' + hm() + ' WITA'); } };
  A.kirimRingkasan = { owner: true, write: true, fn: function () { return kirimRingkasanNow(true); } };
  A.listNotifikasi = { owner: true, fn: function () { return { notifikasi: rows('Notifikasi').slice(-100).reverse() }; } };
  A.ulangNotif = { owner: true, write: true, fn: function () { if (!env.sendWa) fail('VALID', 'Mode demo tidak mengirim WA.'); return ulangNotif(true); } };

  /* ---------- Keamanan & perangkat ---------- */
  A.getKeamanan = { owner: true, fn: function () { return cfg('keamanan', KEAMANAN_DEF); } };
  A.saveKeamanan = { owner: true, write: true, fn: function (ctx, p) {
    var k = { wajibPin: !!p.wajibPin, pinMenit: Math.max(1, Math.min(120, num(p.pinMenit) || 5)), maksPerangkat: Math.max(0, Math.min(10, num(p.maksPerangkat))),
      sesiHari: Math.max(1, Math.min(31, num(p.sesiHari) || 7)), pinSemua: !!p.pinSemua,
      maksGagal: Math.max(3, Math.min(10, num(p.maksGagal) || 5)), kunciMenit: Math.max(5, Math.min(120, num(p.kunciMenit) || 15)) };
    setCfg('keamanan', k); audit(ctx.username, 'ATUR_KEAMANAN', k); return k;
  } };
  function sesiValid(s) {
    if (!str(s.token)) return false;
    var idle = Math.max(1, num(cfg('keamanan', KEAMANAN_DEF).sesiHari) || 7);
    if (str(s.terakhir) && (now() - new Date(str(s.terakhir))) > idle * 86400000) return false;
    var t = currentToken(str(s.scope), false); return !!t && str(t.token).toUpperCase() === str(s.token).toUpperCase();
  }
  A.listPerangkat = { owner: true, fn: function (ctx) {
    var map = {};
    rows('Perangkat').forEach(function (d) {
      map[d.deviceId] = { deviceId: d.deviceId, nama: d.nama, platform: d.platform, username: d.username, namaUser: namaUser(d.username), diblokir: truthy(d.diblokir),
        pertama: d.pertama, terakhir: d.terakhir, sesi: [] };
    });
    rows('Sesi').forEach(function (s) {
      if (!sesiValid(s)) return;
      var key = str(s.deviceId) || ('sesi:' + s.sid);
      if (!map[key]) map[key] = { deviceId: key, nama: str(s.perangkat) || 'Perangkat lama', platform: str(s.platform), username: s.username, namaUser: namaUser(s.username), diblokir: false, pertama: s.dibuat, terakhir: s.terakhir, sesi: [] };
      map[key].sesi.push({ sid: s.sid, username: s.username, role: s.role, cabang: s.cabang, dibuat: s.dibuat, terakhir: s.terakhir, ini: s.sid === ctx.sid,
        versi: str(s.versi), terikat: !!str(s.kunciHash) });
      if (str(s.terakhir) > str(map[key].terakhir)) map[key].terakhir = s.terakhir;
    });
    var list = Object.keys(map).map(function (k) { var d = map[k]; d.aktif = d.sesi.length > 0; d.ini = d.sesi.some(function (x) { return x.ini; }); return d; })
      .sort(function (a, b) { return (b.aktif - a.aktif) || (str(b.terakhir) > str(a.terakhir) ? 1 : -1); });
    var dikunci = cfg('loginGagal', {}), tNow = now().getTime();
    return { perangkat: list, keamanan: cfg('keamanan', KEAMANAN_DEF), versiServer: DOCU_VERSION,
      loginDikunci: Object.keys(dikunci).filter(function (k) { return num(dikunci[k].sampai) > tNow; }).map(function (k) { return { username: k, sampai: new Date(num(dikunci[k].sampai)).toISOString() }; }) };
  } };
  A.bukaKunciLogin = { owner: true, write: true, fn: function (ctx, p) {
    resetGagalLogin(lc(p.username)); audit(ctx.username, 'BUKA_KUNCI_LOGIN', { username: lc(p.username) });
    return { ok: true };
  } };
  A.keluarkanSesi = { owner: true, write: true, fn: function (ctx, p) {
    if (str(p.sid) === str(ctx.sid)) fail('VALID', 'Gunakan tombol Keluar untuk sesi Anda sendiri.');
    var s = find('Sesi', function (r) { return str(r.sid) === str(p.sid); });
    if (s) { s.token = ''; store.save('Sesi', s); audit(ctx.username, 'KELUARKAN_SESI', { username: s.username, perangkat: s.perangkat }); }
    return { ok: true };
  } };
  A.aturPerangkat = { owner: true, write: true, fn: function (ctx, p) {
    var id = str(p.deviceId), n = 0;
    var mine = find('Sesi', function (r) { return str(r.sid) === str(ctx.sid); });
    if (mine && str(mine.deviceId) === id && (p.blokir || p.keluarkan)) fail('VALID', 'Tidak bisa mengeluarkan / memblokir perangkat yang sedang Anda pakai.');
    if (p.blokir || p.keluarkan) filter('Sesi', function (r) { return str(r.deviceId) === id && str(r.token); }).forEach(function (s) { s.token = ''; store.save('Sesi', s); n++; });
    var d = find('Perangkat', function (r) { return str(r.deviceId) === id; });
    if (d && p.blokir !== undefined) { d.diblokir = p.blokir ? 'Ya' : ''; store.save('Perangkat', d); }
    audit(ctx.username, p.blokir ? 'BLOKIR_PERANGKAT' : (p.blokir === false ? 'BUKA_BLOKIR_PERANGKAT' : 'KELUARKAN_PERANGKAT'), { deviceId: id, nama: d ? d.nama : '', sesi: n });
    return { sesiDiputus: n };
  } };
  A.keluarkanSemua = { owner: true, write: true, fn: function (ctx, p) {
    var n = 0;
    filter('Sesi', function (r) { return lc(r.username) === lc(p.username) && str(r.token) && str(r.sid) !== str(ctx.sid); }).forEach(function (s) { s.token = ''; store.save('Sesi', s); n++; });
    audit(ctx.username, 'KELUARKAN_SEMUA_PERANGKAT', { username: p.username, sesi: n });
    return { sesiDiputus: n };
  } };
  A.infoServer = { owner: true, fn: function () { return { sheetUrl: env.sheetUrl ? env.sheetUrl() : '', versi: DOCU_VERSION }; } };

  /* ---------- Scan laporan harian dengan AI ---------- */
  function normKey(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function cocokBarang(list, nama) {
    var n = normKey(nama); if (!n) return null;
    var best = null;
    list.forEach(function (b) {
      var keys = [normKey(b.sku), normKey(b.nama), normKey(b.kolomBuku), normKey(b.nama + b.ukuran)].filter(Boolean), skor = 0;
      keys.forEach(function (k) {
        if (k === n) skor = Math.max(skor, 1);
        else if (k.length >= 3 && (n.indexOf(k) >= 0 || k.indexOf(n) >= 0)) skor = Math.max(skor, 0.6 + 0.3 * Math.min(k.length, n.length) / Math.max(k.length, n.length));
      });
      if (skor < 0.6) {
        var dn = (String(nama).match(/\d+/g) || []).join('-'), db = (String(b.nama).match(/\d+/g) || []).join('-');
        if (dn && dn === db) { var huruf = n.replace(/\d/g, ''), hb = normKey(b.nama).replace(/\d/g, ''); skor = Math.max(skor, 0.55 + (huruf && hb && (huruf.indexOf(hb) >= 0 || hb.indexOf(huruf) >= 0) ? 0.25 : 0)); }
      }
      if (skor > 0 && (!best || skor > best.skor)) best = { sku: str(b.sku), nama: str(b.nama), skor: Math.round(skor * 100) / 100 };
    });
    return best && best.skor >= 0.55 ? best : null;
  }
  function katPengeluaran(k, ket) {
    var s = lc(k + ' ' + ket);
    if (DOCU_KATEGORI_PENGELUARAN.indexOf(str(k)) >= 0) return str(k);
    if (/ongkir|ekspedisi|bbm|bensin|solar|pertalite|kirim/.test(s)) return 'Ongkir/Ekspedisi & BBM';
    if (/plastik|lakban|packing|tali|kardus/.test(s)) return 'Plastik & Lakban Packing';
    if (/makan|minum|galon|konsumsi|kopi|snack|nasi/.test(s)) return 'Konsumsi & Air Minum';
    if (/listrik|pln|air|pdam|internet|wifi|pulsa|token/.test(s)) return 'Listrik/Air/Internet';
    if (/servis|perbaik|rawat|sapu|cat |lampu|rak/.test(s)) return 'Perawatan Toko';
    return 'Lain-lain';
  }
  function parseJsonLoose(t) {
    if (t && typeof t === 'object') return t;
    t = String(t || '').replace(/```json|```/g, '');
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
  }
  function promptScan(list) {
    return 'Kamu asisten pembukuan toko gabus (styrofoam box) dan lembaran di Indonesia. Baca FOTO LAPORAN HARIAN sebuah cabang ' +
      '(bisa tulisan tangan, buku stok, nota, atau rekap kas) lalu ubah menjadi JSON.\n\nSkema balasan (HANYA JSON, tanpa penjelasan):\n' +
      '{"tanggal":"YYYY-MM-DD atau kosong","penjualan":[{"pemesan":"","metode":"Tunai|Transfer|QRIS|Kredit","items":[{"nama":"","qty":0,"harga":null}]}],' +
      '"pengeluaran":[{"kategori":"","keterangan":"","nominal":0}],"barangMasuk":[{"nama":"","qty":0,"supplier":""}],' +
      '"uangMasuk":[{"keterangan":"","nominal":0}],"totalPenjualan":0,"totalPengeluaran":0,"catatan":""}\n\nAturan:\n' +
      '- Jika laporan berupa tabel buku stok dengan baris "KELUAR" per kolom barang, setiap angka di baris KELUAR adalah penjualan: buat SATU entri penjualan tanpa nama pemesan (metode Tunai) berisi semua barang itu. Baris "STOK" abaikan.\n' +
      '- Pakai nama barang persis dari daftar ini jika cocok (format: SKU = nama / judul kolom):\n' +
      list.map(function (b) { return '  ' + b.sku + ' = ' + b.nama + (b.ukuran ? ' (' + b.ukuran + ')' : '') + ' / ' + b.kolomBuku; }).join('\n') + '\n' +
      '- Kategori pengeluaran pilih salah satu: ' + DOCU_KATEGORI_PENGELUARAN.join(', ') + '.\n' +
      '- Semua angka rupiah ditulis sebagai bilangan bulat tanpa titik/koma (45.000 → 45000; "45rb" → 45000). harga = harga satuan bila tertulis, selain itu null.\n' +
      '- Pemesan yang tertulis "utang", "bon", "tempo", atau "kredit" → metode Kredit.\n' +
      '- JANGAN mengarang. Bagian yang tidak terbaca dikosongkan dan sebutkan keraguanmu di "catatan" (bahasa Indonesia).';
  }
  A.getAI = { owner: true, fn: function () { var c = cfg('ai', { provider: 'gemini', model: '' }); c.kunciTersimpan = !!getSecret('AI_KEY'); c.tersedia = !!env.aiExtract; c.demo = !!env.aiDemo; return c; } };
  A.saveAI = { owner: true, write: true, fn: function (ctx, p) {
    var c = { provider: p.provider === 'anthropic' ? 'anthropic' : 'gemini', model: str(p.model) };
    if (str(p.apiKey)) setSecret('AI_KEY', str(p.apiKey));
    setCfg('ai', c); audit(ctx.username, 'ATUR_AI', { provider: c.provider, model: c.model });
    return A.getAI.fn(ctx);
  } };
  A.scanLaporan = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang);
    if (!p.foto || !p.foto.data) fail('VALID', 'Ambil / pilih foto laporan terlebih dahulu.');
    if (!env.aiExtract) fail('AI', 'Fitur AI belum tersedia di server ini.');
    var ac = cfg('ai', { provider: 'gemini', model: '' }), key = getSecret('AI_KEY');
    if (!key && !env.aiDemo) fail('AI', 'API key AI belum diisi. Owner: buka Scan Laporan AI → Pengaturan AI.');
    var list = filter('Barang', function (b) { return str(b.cabang) === c && aktifBrg(b); }).map(function (b) { return { sku: str(b.sku), nama: str(b.nama), ukuran: str(b.ukuran), kolomBuku: str(b.kolomBuku) }; });
    var raw;
    try { raw = env.aiExtract({ provider: ac.provider, model: ac.model, apiKey: key, prompt: promptScan(list), image: p.foto, barang: list }); }
    catch (e) { fail('AI', 'Gagal memanggil AI: ' + (e && e.message || e)); }
    var d = parseJsonLoose(raw);
    if (!d) fail('AI', 'AI tidak mengembalikan data yang bisa dibaca. Coba foto lebih jelas / terang.');
    var foto = saveFoto(c, p.foto, '');
    var mapItems = function (arr) {
      return (arr || []).map(function (it) {
        var m = cocokBarang(list, it.nama);
        return { namaAI: str(it.nama), sku: m ? m.sku : '', skor: m ? m.skor : 0, qty: num(it.qty), harga: it.harga === null || it.harga === undefined || it.harga === '' ? null : num(it.harga), supplier: str(it.supplier) };
      }).filter(function (x) { return x.namaAI || x.qty; });
    };
    var metodeOk = function (m) { m = lc(m); return m.indexOf('kredit') >= 0 || m.indexOf('utang') >= 0 || m.indexOf('tempo') >= 0 ? 'Kredit' : m.indexOf('qris') >= 0 ? 'QRIS' : m.indexOf('transfer') >= 0 || m.indexOf('tf') === 0 ? 'Transfer' : 'Tunai'; };
    var tgl = /^\d{4}-\d{2}-\d{2}$/.test(str(d.tanggal)) ? str(d.tanggal) : ymd();
    audit(ctx.username, 'SCAN_LAPORAN_AI', { cabang: c, provider: ac.provider });
    return { cabang: c, tanggal: tgl, foto: foto, provider: env.aiDemo ? 'demo' : ac.provider,
      penjualan: (d.penjualan || []).map(function (e) { return { pemesan: str(e.pemesan), metode: metodeOk(e.metode), items: mapItems(e.items) }; }).filter(function (e) { return e.items.length; }),
      pengeluaran: (d.pengeluaran || []).map(function (e) { return { kategori: katPengeluaran(e.kategori, e.keterangan), keterangan: str(e.keterangan), nominal: num(e.nominal) }; }).filter(function (e) { return e.nominal > 0; }),
      barangMasuk: mapItems(d.barangMasuk),
      uangMasuk: (d.uangMasuk || []).map(function (e) { return { keterangan: str(e.keterangan), nominal: num(e.nominal) }; }).filter(function (e) { return e.nominal > 0; }),
      totalAI: { penjualan: num(d.totalPenjualan), pengeluaran: num(d.totalPengeluaran) }, catatan: str(d.catatan) };
  } };
  A.simpanScan = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), hasil = [], tgl = str(p.tanggal);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || tgl > ymd() || tgl < (dataAwal(c) ? str(dataAwal(c).tanggal) : addDays(ymd(), -31))) tgl = ymd();
    var catat = function (jenis, ket, fn) { try { var r = fn(); hasil.push({ ok: true, jenis: jenis, ket: ket, nominal: r && r.transaksi ? r.transaksi.nominal : null }); } catch (e) { hasil.push({ ok: false, jenis: jenis, ket: ket, pesan: e.message }); } };
    tglOverride = tgl;
    try {
      (p.penjualan || []).forEach(function (e) {
        var items = (e.items || []).filter(function (i) { return i.sku && num(i.qty) > 0; });
        if (!items.length) return;
        catat('Penjualan', (e.pemesan || 'Tanpa nama') + ' · ' + items.length + ' barang', function () {
          return jual(ctx, c, { items: items.map(function (i) { return { sku: i.sku, qty: num(i.qty), tier: i.tier || 'Eceran', harga: i.harga }; }), metode: e.metode || 'Tunai',
            pemesan: { nama: str(e.pemesan) }, fotoUrl: p.foto, jatuhTempo: e.jatuhTempo }, { izinkanMinus: true, sumber: 'scan', kategori: 'Scan' });
        });
      });
      (p.pengeluaran || []).forEach(function (e) { if (num(e.nominal) > 0) catat('Pengeluaran', e.keterangan || e.kategori, function () { return A.pengeluaran.fn(ctx, { cabang: c, kategori: e.kategori, nominal: e.nominal, keterangan: e.keterangan, sumber: e.sumber || 'Kas Laci', fotoUrl: p.foto }); }); });
      (p.barangMasuk || []).forEach(function (e) { if (e.sku && num(e.qty) > 0) catat('Barang Masuk', e.namaAI || e.sku, function () { return A.barangMasuk.fn(ctx, { cabang: c, sku: e.sku, qty: e.qty, supplier: e.supplier, bayar: 'Belum Dibayar' }); }); });
      (p.uangMasuk || []).forEach(function (e) { if (num(e.nominal) > 0) catat('Uang Masuk', e.keterangan, function () { return A.uangMasuk.fn(ctx, { cabang: c, jenis: 'Lain-lain', nominal: e.nominal, keterangan: e.keterangan, sumber: 'Kas Laci' }); }); });
    } finally { tglOverride = null; }
    var ok = hasil.filter(function (h) { return h.ok; }).length;
    activity(ctx, c, 'SCAN', 'Laporan harian ' + tgl + ' hasil scan AI disimpan: ' + ok + ' transaksi' + (hasil.length - ok ? ', ' + (hasil.length - ok) + ' gagal' : ''), null, false, '');
    return { hasil: hasil, tanggal: tgl };
  } };

  /* ==========================================================================
   * v1.4: LAPORAN HARIAN
   * Laporan satu tanggal dihitung dari transaksi yang sama dengan Kasir, Kredit, dan Kas Kecil,
   * jadi tidak ada data ganda dan perubahan di tanggal lama otomatis mengalir ke hari berikutnya.
   * ========================================================================== */
  /* urutan barang Berau sama dengan laporan Word */
  /* Tarakan: nilai 'T25' = daftar 25 barang v1.5.0; nilai true dari v1.4.2 (daftar 13 barang Berau) dianggap belum dipasang, supaya bisa diganti */
  function daftarTerpasang(c) { var s = cfg('barangLaporan', {})[c]; return c === 'Tarakan' ? s === 'T25' : !!s; }
  function urutBarang(list) {
    var u = {}; DOCU_CABANG_BARANG.forEach(function (c) { if (daftarTerpasang(c)) DOCU_DAFTAR_BARANG[c].forEach(function (x, i) { u[c + '|' + x[0]] = i; }); });
    var set = {}; DOCU_CABANG_BARANG.forEach(function (c) { set[c] = daftarTerpasang(c); });
    return list.map(function (b, i) { return [set[str(b.cabang)] ? (u[str(b.cabang) + '|' + str(b.sku)] === undefined ? 100 : u[str(b.cabang) + '|' + str(b.sku)]) : 0, i, b]; }).sort(function (a, b) { return str(a[2].cabang) !== str(b[2].cabang) ? a[1] - b[1] : a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  }
  function dataAwal(c) { return cfg('laporanAwal', {})[c] || null; }
  function modeTanggal(tgl, fn) { var lama = tglOverride; tglOverride = tgl; try { return fn(); } finally { tglOverride = lama; } }
  function cekTanggal(c, tgl) {
    tgl = str(tgl);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) fail('VALID', 'Tanggal laporan tidak valid.');
    if (tgl > ymd()) fail('VALID', 'Tanggal laporan belum terjadi.');
    var a = dataAwal(c), min = a ? str(a.tanggal) : addDays(ymd(), -31);
    if (tgl < min) fail('VALID', a ? 'Laporan cabang ini dimulai ' + min + '. Ubah tanggal mulai di Data awal.' : 'Isi Data awal dulu untuk mengetik laporan sebelum ' + min + '.');
    return tgl;
  }
  /* pergerakan stok satu transaksi: [{ cabang, sku, masuk, keluar }] */
  function stokEfek(t) {
    var d = json(t.detail, {}), q = num(d.qty), c = str(t.cabang);
    if (t.jenis === 'PENJUALAN') return (d.lines || []).map(function (l) { return { cabang: c, sku: str(l.sku), masuk: 0, keluar: num(l.qty) }; });
    if (t.jenis === 'BARANG_MASUK') return [{ cabang: c, sku: str(d.sku), masuk: q, keluar: 0 }];
    if (t.jenis === 'RUSAK') return [{ cabang: c, sku: str(d.sku), masuk: 0, keluar: q }];
    if (t.jenis === 'MUTASI') return [{ cabang: str(d.dari), sku: str(d.sku), masuk: 0, keluar: q }, { cabang: str(d.ke), sku: str(d.sku), masuk: q, keluar: 0 }];
    if (t.jenis === 'PENYESUAIAN') { var x = num(d.ke) - num(d.dari); return [{ cabang: c, sku: str(d.sku), masuk: x > 0 ? x : 0, keluar: x < 0 ? -x : 0 }]; }
    return [];
  }
  function opnameLaporan(t) { return t.jenis === 'OPNAME_KAS' && json(t.detail, {}).laporan === true; }
  function barisLaporan(c, tgl) { return find('Laporan', function (r) { return str(r.cabang) === c && str(r.tanggal) === tgl; }); }
  function pubLaporan(r) {
    return r ? { tanggal: str(r.tanggal), status: str(r.status), kasSistem: num(r.kasSistem), kasFisik: num(r.kasFisik), selisih: num(r.selisih), alasan: str(r.alasan),
      keluar: num(r.keluar), disimpan: str(r.disimpan), namaUser: namaUser(r.user), riwayat: json(r.riwayat, []) } : null;
  }
  function statusLaporan(r, kasSistem, keluar) {
    if (!r) return 'Belum';
    var s = str(r.status);
    if (s === 'Tersimpan' && (num(r.kasSistem) !== kasSistem || num(r.keluar) !== keluar)) return 'Cek ulang';
    return s;
  }
  function logLaporan(r, ctx, ket, alasan) {
    var h = json(r.riwayat, []); h.push({ waktu: iso(), user: ctx.nama, ket: ket, alasan: str(alasan) });
    r.riwayat = JSON.stringify(h.slice(-60));
  }
  function hitungLaporan(c, tgl) {
    var day = {}, sesudah = {}, kas = { awal: 0, penjualan: 0, kreditDibayar: 0, uangMasuk: 0, isiKas: 0, pengeluaran: 0, kasbon: 0, gaji: 0, keluarLain: 0, setor: 0, hitungLaci: 0 };
    var r = { tanggal: tgl, transfer: 0, kreditBaru: 0, keluar: 0, tx: [] };
    rows('Transaksi').forEach(function (t) {
      if (!live(t)) return;
      var d = str(t.tanggal);
      if (d >= tgl) stokEfek(t).forEach(function (e) {
        if (e.cabang !== c) return;
        sesudah[e.sku] = (sesudah[e.sku] || 0) + e.masuk - e.keluar;
        if (d === tgl) { if (!day[e.sku]) day[e.sku] = { masuk: 0, keluar: 0 }; day[e.sku].masuk += e.masuk; day[e.sku].keluar += e.keluar; }
      });
      if (str(t.cabang) !== c || d > tgl) return;
      var k = kasEfek(t);
      if (d < tgl) { if (k) kas.awal += k.laci; return; }
      r.tx.push(t);
      if (t.jenis === 'PENJUALAN') { stokEfek(t).forEach(function (e) { r.keluar += e.keluar; }); if (str(t.metode) === 'Kredit') r.kreditBaru += num(t.nominal); }
      if (!k) return;
      if (['PENJUALAN', 'CICILAN', 'UANG_MASUK', 'DP_PESANAN'].indexOf(t.jenis) >= 0) r.transfer += k.rek;
      var kolom = { PENJUALAN: 'penjualan', CICILAN: 'kreditDibayar', UANG_MASUK: 'uangMasuk', DP_PESANAN: 'uangMasuk', PENGELUARAN: 'pengeluaran', KASBON: 'kasbon', GAJI: 'gaji',
        UANG_KELUAR: 'keluarLain', BARANG_MASUK: 'keluarLain', REFUND_DP: 'keluarLain', OPNAME_KAS: 'hitungLaci' }[t.jenis];
      if (t.jenis === 'TRANSFER_KAS') kolom = k.laci > 0 ? 'isiKas' : 'setor';
      if (kolom && !opnameLaporan(t)) kas[kolom] += k.laci;
    });
    kas.akhir = Object.keys(kas).reduce(function (s, k) { return s + kas[k]; }, 0);
    r.kas = kas;
    r.stok = urutBarang(filter('Barang', function (b) { return str(b.cabang) === c && (aktifBrg(b) || day[str(b.sku)]); })).map(function (b) {
      var s = str(b.sku), awal = num(b.stok) - (sesudah[s] || 0), m = day[s] || { masuk: 0, keluar: 0 };
      return { sku: s, nama: str(b.nama), kategori: str(b.kategori), awal: awal, masuk: m.masuk, keluar: m.keluar, sisa: awal + m.masuk - m.keluar };
    });
    return r;
  }
  /* ringkasan status per tanggal, sekali jalan */
  function daftarHari(c) {
    var a = dataAwal(c), today = ymd(), mulai = a ? str(a.tanggal) : addDays(today, -13);
    var per = {}, awal = 0;
    rows('Transaksi').forEach(function (t) {
      if (!live(t) || str(t.cabang) !== c) return;
      var d = str(t.tanggal), k = kasEfek(t), l = k ? k.laci : 0;
      if (d < mulai) { awal += l; return; }
      var p = per[d] || (per[d] = { n: 0, laci: 0, opname: 0, keluar: 0 });
      if (opnameLaporan(t)) p.opname += l; else { p.laci += l; p.n++; }
      if (t.jenis === 'PENJUALAN') stokEfek(t).forEach(function (e) { p.keluar += e.keluar; });
    });
    var lap = {}; rows('Laporan').forEach(function (r) { if (str(r.cabang) === c) lap[str(r.tanggal)] = r; });
    var out = [], d = mulai, guard = 0;
    while (d <= today && guard++ < 800) {
      var p = per[d] || { n: 0, laci: 0, opname: 0, keluar: 0 }, sistem = awal + p.laci;
      out.push({ tanggal: d, status: statusLaporan(lap[d], sistem, p.keluar), transaksi: p.n, keluar: p.keluar, kas: sistem + p.opname, selisih: lap[d] ? num(lap[d].selisih) : 0 });
      awal = sistem + p.opname; d = addDays(d, 1);
    }
    return out;
  }
  A.daftarLaporan = { fn: function (ctx, p) { var c = writeCab(ctx, p.cabang); return { cabang: c, awal: dataAwal(c), hari: daftarHari(c).reverse() }; } };

  A.laporanHarian = { fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), tgl = cekTanggal(c, p.tanggal || ymd()), h = hitungLaporan(c, tgl), row = barisLaporan(c, tgl), a = dataAwal(c);
    var kemarin = addDays(tgl, -1);
    return { cabang: c, tanggal: tgl, awal: a, status: statusLaporan(row, h.kas.akhir, h.keluar), laporan: pubLaporan(row), stok: h.stok, kas: h.kas, transfer: h.transfer,
      kreditBaru: h.kreditBaru, keluar: h.keluar, kemarinBelum: !!a && kemarin >= str(a.tanggal) && !barisLaporan(c, kemarin),
      transaksi: h.tx.filter(function (t) { return !opnameLaporan(t); }).map(function (t) { return pubTx(t, ctx); }),
      kasbonMenunggu: filter('Kasbon', function (k) { return str(k.cabang) === c && str(k.status) === 'Menunggu' && str(k.tanggal) === tgl; }).map(function (k) { return { id: k.id, nama: k.nama, nominal: num(k.nominal) }; }),
      piutang: filter('Piutang', function (x) { return str(x.cabang) === c && openPiutang(x) && num(x.sisa) > 0; }).map(pubPiutang).filter(function (x) { return x.tanggal <= tgl; }) };
  } };

  /* ---------- Data awal ---------- */
  function usulBarang(c) {
    var sudah = daftarTerpasang(c), list = urutBarang(filter('Barang', function (b) { return str(b.cabang) === c && aktifBrg(b); }));
    if (DOCU_CABANG_BARANG.indexOf(c) < 0 || sudah) return list.map(function (b) { return { sku: str(b.sku), nama: str(b.nama), stok: num(b.stok) }; });
    var pakai = barangTerpakai(c), ada = {};
    var out = DOCU_DAFTAR_BARANG[c].map(function (x) { ada[x[0]] = 1; var b = findBarang(c, x[0]); return { sku: x[0], nama: x[1], stok: b ? num(b.stok) : 0 }; });
    return out.concat(list.filter(function (b) { return !ada[str(b.sku)] && (num(b.stok) !== 0 || pakai[str(b.sku)]); }).map(function (b) { return { sku: str(b.sku), nama: str(b.nama), stok: num(b.stok) }; }));
  }
  function barangTerpakai(c) {
    var m = {};
    rows('Transaksi').forEach(function (t) { if (live(t)) stokEfek(t).forEach(function (e) { if (e.cabang === c) m[e.sku] = 1; }); });
    rows('Pesanan').forEach(function (x) { if (str(x.cabang) === c) (json(x.items, []) || []).forEach(function (l) { m[str(l.sku)] = 1; }); });
    return m;
  }
  /* nama barang Berau mengikuti laporan Word Berau (huruf kapital). Barang bawaan yang tidak dipakai disembunyikan, bukan dihapus. */
  function pasangBarangLaporan(ctx, c) {
    var s = cfg('barangLaporan', {}); if (DOCU_CABANG_BARANG.indexOf(c) < 0 || daftarTerpasang(c)) return;
    var pakai = barangTerpakai(c), ada = {};
    DOCU_DAFTAR_BARANG[c].forEach(function (x) {
      ada[x[0]] = 1; var b = findBarang(c, x[0]), cm = x[2] === 'Lembaran';
      if (!b) b = store.insert('Barang', { sku: x[0], cabang: c, stok: 0, terjual: 0, hpp: 0, minStok: cm ? 0 : 20, batasAman: cm ? 0 : 80, kolomBuku: x[1], hargaGrosir: 0, hargaEceran: 0, nonaktif: '' });
      b.nama = x[1]; b.kategori = x[2]; b.ukuran = ''; b.satuan = b.satuan || (cm ? 'lembar' : 'pcs'); b.nonaktif = ''; if (cm) { b.minStok = 0; b.batasAman = 0; }
      if (!num(b.hargaGrosir)) b.hargaGrosir = x[3]; if (!num(b.hargaEceran)) b.hargaEceran = x[4];
      b.diperbarui = iso(); store.save('Barang', b);
    });
    filter('Barang', function (b) { return str(b.cabang) === c && !ada[str(b.sku)] && num(b.stok) === 0 && !pakai[str(b.sku)]; }).forEach(function (b) { b.nonaktif = 'Ya'; store.save('Barang', b); });
    s[c] = c === 'Tarakan' ? 'T25' : true; setCfg('barangLaporan', s); audit(ctx.username, 'NAMA_BARANG_' + c.toUpperCase(), 'Pilihan barang ' + c + ' memakai daftar ' + DOCU_DAFTAR_BARANG[c].length + ' barang laporan');
  }
  A.pakaiBarangLaporan = { owner: true, write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang); if (DOCU_CABANG_BARANG.indexOf(c) < 0) fail('VALID', 'Daftar barang ini hanya untuk ' + DOCU_CABANG_BARANG.join(' dan ') + '.');
    pasangBarangLaporan(ctx, c); return { cabang: c };
  } };
  A.getDataAwal = { fn: function (ctx, p) { var c = writeCab(ctx, p.cabang); return { cabang: c, awal: dataAwal(c), barang: usulBarang(c), kas: saldo(c).laci }; } };
  A.simpanDataAwal = { owner: true, write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), tgl = str(p.tanggal), kas = round(p.kas), stok = p.stok || {}, all = cfg('laporanAwal', {}), lama = all[c] || null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || tgl > ymd() || tgl < addDays(ymd(), -400)) fail('VALID', 'Tanggal mulai tidak valid.');
    if (kas < 0) fail('VALID', 'Uang di laci tidak boleh minus.');
    if (rows('Laporan').some(function (r) { return str(r.cabang) === c && str(r.tanggal) < tgl; })) fail('VALID', 'Sudah ada laporan sebelum ' + tgl + '. Tanggal mulai tidak bisa dimajukan.');
    pasangBarangLaporan(ctx, c);
    var net = {}, sebelum = 0;
    rows('Transaksi').forEach(function (t) {
      if (!live(t)) return;
      if (str(t.tanggal) >= tgl) stokEfek(t).forEach(function (e) { if (e.cabang === c) net[e.sku] = (net[e.sku] || 0) + e.masuk - e.keluar; });
      else if (str(t.cabang) === c && t.jenis !== 'SALDO_AWAL') { var k = kasEfek(t); if (k) sebelum += k.laci; }
    });
    var simpan = {};
    filter('Barang', function (b) { return str(b.cabang) === c && aktifBrg(b); }).forEach(function (b) {
      var s = str(b.sku); if (stok[s] === undefined || stok[s] === null) return;
      simpan[s] = num(stok[s]); b.stok = simpan[s] + (net[s] || 0); b.diperbarui = iso(); store.save('Barang', b);
    });
    filter('Transaksi', function (t) { return live(t) && t.jenis === 'SALDO_AWAL' && str(t.cabang) === c; }).forEach(function (t) { t.dihapus = iso(); t.status = 'Diganti data awal baru'; store.save('Transaksi', t); });
    modeTanggal(addDays(tgl, -1), function () {
      rec(ctx, { cabang: c, jenis: 'SALDO_AWAL', ref: 'Data awal', kategori: 'Saldo awal', deskripsi: 'Uang di laci saat mulai ' + tgl + ': ' + rp(kas), nominal: kas - sebelum, metode: 'Kas Laci', detail: { kas: kas }, teks: 'Data awal laporan disimpan, mulai ' + tgl });
    });
    all[c] = { tanggal: tgl, kas: kas, stok: simpan }; setCfg('laporanAwal', all);
    audit(ctx.username, 'DATA_AWAL', { cabang: c, sebelum: lama, sesudah: all[c] });
    return { cabang: c, awal: all[c] };
  } };

  /* ---------- Isi laporan: tambah / ubah / hapus untuk satu tanggal ---------- */
  var BISA_DIUBAH = ['GAJI', 'PENJUALAN', 'BARANG_MASUK', 'CICILAN', 'PENGELUARAN', 'UANG_MASUK', 'UANG_KELUAR', 'KASBON', 'TRANSFER_KAS'];
  function potret(c) {
    var m = {}; rows('Barang').forEach(function (b) { if (str(b.cabang) === c) m[str(b.sku)] = { nama: str(b.nama), stok: num(b.stok) }; });
    return { kas: saldo(c).laci, stok: m };
  }
  function txLaporan(c, tgl, id) {
    var t = find('Transaksi', function (r) { return str(r.id) === str(id); });
    if (!t || !live(t) || str(t.cabang) !== c || str(t.tanggal) !== tgl) fail('VALID', 'Catatan tidak ditemukan di laporan ini. Muat ulang lalu coba lagi.');
    if (BISA_DIUBAH.indexOf(t.jenis) < 0) fail('VALID', 'Catatan jenis ini diubah dari menunya sendiri, bukan dari Laporan Harian.');
    var d = json(t.detail, {});
    if (d.pesananId) fail('VALID', 'Penjualan ini berasal dari Pesanan. Ubah dari menu Pesanan / Riwayat.');
    if (t.jenis === 'PENJUALAN') {
      var pi = find('Piutang', function (r) { return str(r.transaksiId) === str(t.id) && str(r.status) !== 'Batal'; });
      if (pi && num(pi.terbayar) > 0) fail('VALID', 'Kredit ' + pi.nama + ' sudah ada pembayarannya. Hapus pembayarannya dulu, baru ubah penjualannya.');
      if ((d.jadwal || []).length) fail('VALID', 'Penjualan ini memakai jadwal cicilan. Ubah lewat Riwayat dan Kasir.');
    }
    return t;
  }
  /* harga jauh di luar harga grosir / eceran biasanya salah ketik (kurang atau lebih nol) */
  function hargaAneh(b, h) {
    var g = num(b.hargaGrosir), e = num(b.hargaEceran), lo = Math.min(g || e, e || g), hi = Math.max(g, e);
    return hi > 0 && (h < lo * 0.6 || h > hi * 1.6);
  }
  function isiLaporan(ctx, c, tgl, jenis, d, lama) {
    var n = num(d.nominal), ld = lama ? json(lama.detail, {}) : {};
    var nominalWajib = function () { if (n <= 0) fail('VALID', 'Jumlah uang harus lebih dari 0.'); };
    var ganti = function () { if (lama) A.hapusTransaksi.fn(ctx, { id: lama.id, alasan: 'diganti dari Laporan Harian' }); };
    if (jenis === 'penjualan') {
      var tambah = {}; if (lama) (ld.lines || []).forEach(function (l) { tambah[l.sku] = (tambah[l.sku] || 0) + num(l.qty); });
      var aneh = [];
      (d.items || []).forEach(function (i) {
        if (num(i.harga) <= 0) fail('VALID', 'Harga barang belum diisi.');
        var hb = findBarang(c, i.sku); /* keterangan kondisi barang sudah menjelaskan harganya */
        if (hb && !str(i.ket) && hargaAneh(hb, num(i.harga))) aneh.push(str(hb.nama) + ' ' + rp(i.harga));
      });
      if (aneh.length && !str(d.alasanHarga)) fail('HARGA', 'Harga tidak seperti biasanya: ' + aneh.join(', ') + '. Periksa lagi, atau isi alasannya.');
      if (str(d.metode) === 'Kredit' && !str(d.nama)) fail('VALID', 'Nama pembeli wajib diisi untuk penjualan kredit.');
      hitungItems(c, d.items, true, { tambahan: tambah, ambilStokPesanan: true });
      ganti();
      var hj = jual(ctx, c, { items: d.items, metode: d.metode, diskon: d.diskon, pemesan: { nama: str(d.nama), wa: str(d.wa) }, fotoUrl: lama ? lama.foto : '', ambilStokPesanan: true }, { sumber: 'laporan' });
      if (aneh.length) { var tj = find('Transaksi', function (r) { return str(r.id) === str(hj.transaksi.id); }), dj = json(tj.detail, {}); dj.alasanHarga = str(d.alasanHarga); tj.detail = JSON.stringify(dj); store.save('Transaksi', tj); hj.transaksi.detail.alasanHarga = dj.alasanHarga; }
      return hj;
    }
    if (jenis === 'masuk') {
      if (!findBarang(c, d.sku) || num(d.qty) <= 0) fail('VALID', 'Pilih barang dan isi jumlahnya.');
      if (lama) { var bl = findBarang(c, ld.sku), sisa = num(bl && bl.stok) - num(ld.qty) + (str(ld.sku) === str(d.sku) ? num(d.qty) : 0); if (sisa < 0) fail('STOK', 'Stok ' + bl.nama + ' menjadi minus (' + sisa + ').'); }
      ganti();
      return A.barangMasuk.fn(ctx, { cabang: c, sku: d.sku, qty: d.qty, supplier: d.supplier, hargaBeli: lama && str(ld.sku) === str(d.sku) ? ld.hargaBeli : 0, bayar: lama ? lama.metode : 'Belum Dibayar' });
    }
    if (jenis === 'gaji') {
      if (!isOwner(ctx)) fail('FORBIDDEN', 'Gaji hanya bisa diisi oleh Owner.');
      var kg = find('Karyawan', function (r) { return str(r.id) === str(d.karyawanId); });
      if (!kg || str(kg.cabang) !== c) fail('VALID', 'Pilih karyawan cabang ini dulu.');
      var pg = { karyawanId: kg.id, periode: str(d.periode) || tgl.slice(0, 7), hariKerja: d.hariKerja, jamLembur: d.jamLembur, bonus: d.bonus, potongKasbon: d.potongKasbon, sumber: str(d.sumber) === 'Kas Laci' ? 'Kas Laci' : 'Rekening/QRIS', tanggal: tgl, yakin: true };
      if (computeGaji(pg).kotor <= 0) fail('VALID', 'Gaji ' + kg.nama + ' masih 0. Isi gaji pokoknya dulu di Gaji & Kasbon.');
      if (!d.yakin) cekGajiDobel(kg, pg.periode, tgl, lama && lama.id);
      ganti(); return A.prosesGaji.fn(ctx, pg);
    }
    nominalWajib();
    if (jenis === 'bayarKredit') {
      var x = find('Piutang', function (r) { return str(r.id) === str(d.piutangId); });
      if (!x || str(x.cabang) !== c || str(x.status) === 'Batal') fail('VALID', 'Pilih kredit yang dibayar.');
      if (pubPiutang(x).tanggal > tgl) fail('VALID', 'Kredit ' + x.nama + ' dibuat setelah tanggal laporan ini.');
      var boleh = num(x.sisa) + (lama && str(ld.piutangId) === str(x.id) ? num(lama.nominal) : 0);
      if (n > boleh) fail('VALID', 'Lebih ' + rp(n - boleh) + ' dari sisa kredit ' + x.nama + ' (' + rp(boleh) + ').');
      ganti();
      return A.cicilan.fn(ctx, { piutangId: x.id, nominal: n, sumber: d.sumber, foto: d.foto, fotoUrl: d.fotoUrl || (lama ? lama.foto : '') });
    }
    if (jenis === 'kasbon') { ganti(); return A.kasbon.fn(ctx, { karyawanId: d.karyawanId, nominal: n, sumber: 'Kas Laci', alasan: d.keterangan }); }
    if (jenis === 'setor') { ganti(); return A.transferKas.fn(ctx, { cabang: c, nominal: n, arah: 'setor', keterangan: str(d.keterangan) ? 'Setor ' + str(d.keterangan).replace(/^setor\s+/i, '') : '', foto: d.foto, fotoUrl: d.fotoUrl || (lama ? lama.foto : '') }); }
    if (jenis === 'uangMasuk') { ganti(); return A.uangMasuk.fn(ctx, { cabang: c, nominal: n, jenis: 'Lain-lain', keterangan: d.keterangan, sumber: d.sumber }); }
    if (jenis === 'pengeluaran') { ganti(); return A.pengeluaran.fn(ctx, { cabang: c, nominal: n, kategori: d.kategori, keterangan: d.keterangan, sumber: d.sumber, foto: d.foto, fotoUrl: d.fotoUrl || (lama ? lama.foto : '') }); }
    fail('VALID', 'Jenis catatan tidak dikenal.');
  }
  A.laporanTx = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), tgl = cekTanggal(c, p.tanggal), row = barisLaporan(c, tgl);
    if (row && str(row.status) !== 'Dibuka') fail('TERKUNCI', 'Laporan ' + tgl + ' sudah disimpan. ' + (isOwner(ctx) ? 'Tekan "Ubah laporan" dulu.' : 'Ajukan perubahan ke Owner dulu.'));
    var a = potret(c), lama = p.id ? txLaporan(c, tgl, p.id) : null, hasil, ket;
    if (lama && lama.jenis === 'GAJI' && !isOwner(ctx)) fail('FORBIDDEN', 'Gaji hanya bisa diubah oleh Owner.');
    /* riwayat laporan bisa dilihat Admin, jadi jumlah gaji tidak ditulis di sana */
    var jml = function (t) { return t.jenis === 'GAJI' ? '' : ' (' + rp(t.nominal) + ')'; };
    /* buku stok di Sheet hanya diisi untuk laporan hari ini; tanggal lama dilewati supaya angka yang sudah diketik di sana tidak dobel */
    var bukuLama = lama && !json(lama.detail, {}).tanpaBuku;
    laporanAktif = true; lewatiBuku = tgl < ymd() && !bukuLama;
    try {
      hasil = modeTanggal(tgl, function () {
        if (p.aksi === 'hapus') {
          if (!lama) fail('VALID', 'Catatan tidak ditemukan.');
          if (lama.jenis === 'BARANG_MASUK') { var ld = json(lama.detail, {}), b = findBarang(c, ld.sku); if (b && num(b.stok) < num(ld.qty)) fail('STOK', 'Barang masuk ini sudah terjual sebagian, stok ' + b.nama + ' akan minus.'); }
          return A.hapusTransaksi.fn(ctx, { id: lama.id, alasan: str(p.alasan) || 'dihapus dari Laporan Harian' });
        }
        return isiLaporan(ctx, c, tgl, str(p.jenis), p.data || {}, lama);
      });
    } finally { laporanAktif = false; lewatiBuku = false; }
    var z = potret(c), dampak = { kas: z.kas - a.kas, stok: [] };
    Object.keys(z.stok).forEach(function (s) { var dl = z.stok[s].stok - (a.stok[s] ? a.stok[s].stok : 0); if (dl) dampak.stok.push({ nama: z.stok[s].nama, delta: dl }); });
    if (row) {
      ket = (p.aksi === 'hapus' ? 'Hapus ' : lama ? 'Ubah ' : 'Tambah ') + (lama ? lama.ref + ': ' + lama.deskripsi + jml(lama) : '') +
        (hasil && hasil.transaksi ? (lama ? ' menjadi ' : '') + hasil.transaksi.ref + ': ' + hasil.transaksi.deskripsi + jml(hasil.transaksi) : '');
      logLaporan(row, ctx, ket, ''); store.save('Laporan', row);
    }
    return { transaksi: hasil && hasil.transaksi, piutang: hasil && hasil.piutang, kasbon: hasil && hasil.kasbon, gaji: hasil && hasil.slip ? { slip: hasil.slip, teks: hasil.teks, wa: hasil.wa } : undefined, dampak: dampak, dibuka: !!row, isi: A.laporanHarian.fn(ctx, { cabang: c, tanggal: tgl }) };
  } };

  A.simpanLaporan = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), tgl = cekTanggal(c, p.tanggal), row = barisLaporan(c, tgl), h = hitungLaporan(c, tgl);
    if (row && str(row.status) === 'Tersimpan' && statusLaporan(row, h.kas.akhir, h.keluar) === 'Tersimpan') fail('TERKUNCI', 'Laporan ini sudah disimpan.');
    if (p.fisik === undefined || p.fisik === null || p.fisik === '') fail('VALID', 'Isi dulu uang di laci.');
    var minus = h.stok.filter(function (s) { return s.sisa < 0; });
    if (minus.length) fail('STOK', 'Stok minus: ' + minus.map(function (s) { return s.nama + ' (' + s.sisa + ')'; }).join(', ') + '. Periksa barang keluar dan barang masuk.');
    if (h.kas.akhir < 0) fail('VALID', 'Saldo kas laci minus ' + rp(-h.kas.akhir) + '. Periksa uang keluar dan setoran.');
    var fisik = round(p.fisik), sel = fisik - h.kas.akhir, alasan = str(p.alasan);
    if (fisik < 0) fail('VALID', 'Uang di laci tidak boleh minus.');
    if (sel && !alasan) fail('SELISIH', 'Uang di laci ' + (sel < 0 ? 'kurang ' : 'lebih ') + rp(Math.abs(sel)) + '. Isi alasannya dulu.');
    filter('Transaksi', function (t) { return live(t) && str(t.cabang) === c && str(t.tanggal) === tgl && opnameLaporan(t); })
      .forEach(function (t) { t.dihapus = iso(); t.status = 'Diganti hitungan laporan baru'; store.save('Transaksi', t); });
    if (sel) modeTanggal(tgl, function () {
      rec(ctx, { cabang: c, jenis: 'OPNAME_KAS', ref: 'Laporan Harian', kategori: sel > 0 ? 'Lebih' : 'Kurang', deskripsi: 'Selisih laci: ' + (sel > 0 ? 'lebih ' : 'kurang ') + rp(Math.abs(sel)) + ' (' + alasan + ')',
        nominal: Math.abs(sel), metode: 'Kas Laci', detail: { laporan: true, sistem: h.kas.akhir, fisik: fisik, selisih: sel, keterangan: alasan }, teks: 'Laporan ' + tgl + ': uang di laci ' + (sel > 0 ? 'lebih ' : 'kurang ') + rp(Math.abs(sel)) });
    });
    var baru = !row;
    if (baru) row = { id: uid('L'), cabang: c, tanggal: tgl, riwayat: '[]' };
    row.status = 'Tersimpan'; row.kasSistem = h.kas.akhir; row.kasFisik = fisik; row.selisih = sel; row.alasan = alasan; row.keluar = h.keluar; row.disimpan = iso(); row.user = ctx.username;
    logLaporan(row, ctx, baru ? 'Laporan disimpan' : 'Laporan disimpan ulang', alasan);
    if (baru) store.insert('Laporan', row); else store.save('Laporan', row);
    activity(ctx, c, 'LAPORAN', 'Laporan harian ' + tgl + (baru ? ' disimpan' : ' disimpan ulang'), fisik, false, row.id);
    audit(ctx.username, 'SIMPAN_LAPORAN', { cabang: c, tanggal: tgl, sistem: h.kas.akhir, fisik: fisik, selisih: sel, alasan: alasan });
    return { laporan: pubLaporan(row), isi: A.laporanHarian.fn(ctx, { cabang: c, tanggal: tgl }) };
  } };
  A.bukaLaporan = { owner: true, write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), row = barisLaporan(c, str(p.tanggal)); if (!row) fail('VALID', 'Laporan belum disimpan.');
    if (p.tolak) { if (!/^Minta/.test(str(row.status))) fail('VALID', 'Tidak ada permintaan perubahan.'); row.status = 'Tersimpan'; logLaporan(row, ctx, 'Permintaan perubahan ditolak', p.alasan); store.save('Laporan', row); return { laporan: pubLaporan(row) }; }
    if (!str(p.alasan)) fail('VALID', 'Alasan perubahan wajib diisi.');
    row.status = 'Dibuka'; logLaporan(row, ctx, 'Laporan dibuka untuk diubah', p.alasan); store.save('Laporan', row);
    activity(ctx, c, 'LAPORAN', 'Laporan ' + row.tanggal + ' dibuka untuk diubah: ' + str(p.alasan), null, false, row.id);
    audit(ctx.username, 'BUKA_LAPORAN', { cabang: c, tanggal: row.tanggal, alasan: str(p.alasan) });
    return { laporan: pubLaporan(row) };
  } };
  A.ajukanUbahLaporan = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), row = barisLaporan(c, str(p.tanggal)); if (!row || str(row.status) !== 'Tersimpan') fail('VALID', 'Laporan ini tidak perlu diajukan.');
    if (!str(p.alasan)) fail('VALID', 'Alasan perubahan wajib diisi.');
    row.status = 'Minta diubah'; logLaporan(row, ctx, 'Minta perubahan ke Owner', p.alasan); store.save('Laporan', row);
    activity(ctx, c, 'PERMINTAAN', 'Minta mengubah laporan ' + row.tanggal + ': ' + str(p.alasan), null, false, row.id);
    notif('HAPUS', c, '📝 Permintaan ubah laporan ' + row.tanggal + ' — Cabang ' + c + '\nAlasan: ' + str(p.alasan) + '\nOleh: ' + ctx.nama);
    return { laporan: pubLaporan(row) };
  } };

  /* ---------- Kredit lama (sebelum memakai Laporan Harian): tidak menyentuh stok & kas ---------- */
  A.kreditLama = { write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), nama = str(p.nama), tgl = str(p.tanggal), total = round(p.total), bayar = round(p.terbayar);
    if (!nama) fail('VALID', 'Nama pelanggan wajib diisi.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || tgl > ymd()) fail('VALID', 'Tanggal kredit tidak valid.');
    if (total <= 0) fail('VALID', 'Jumlah kredit harus lebih dari 0.');
    if (bayar < 0 || bayar >= total) fail('VALID', 'Yang sudah dibayar harus lebih kecil dari jumlah kredit.');
    if (find('Piutang', function (x) { return str(x.cabang) === c && str(x.status) !== 'Batal' && lc(x.nama) === lc(nama) && num(x.total) === total && pubPiutang(x).tanggal === tgl; })) fail('VALID', 'Kredit ' + nama + ' tanggal ' + tgl + ' dengan jumlah yang sama sudah ada.');
    var w = waktuPada(tgl);
    var x = store.insert('Piutang', { id: uid('P'), waktu: w, cabang: c, transaksiId: '', nama: nama, wa: str(p.wa), total: total, terbayar: bayar, sisa: total - bayar, jatuhTempo: '',
      status: bayar ? 'Dicicil' : 'Belum Lunas', riwayat: JSON.stringify(bayar ? [{ waktu: w, tanggal: tgl, nominal: bayar, user: ctx.username, sumber: 'Sebelum Laporan Harian', lama: true }] : []), dp: 0, jadwal: '[]', lama: 'Ya', catatan: str(p.catatan) });
    if (!find('Pelanggan', function (r) { return lc(r.nama) === lc(nama); })) store.insert('Pelanggan', { id: uid('C'), nama: nama, wa: str(p.wa), catatan: '', cabang: c, totalBelanja: 0, jumlahTransaksi: 0, terakhir: iso() });
    activity(ctx, c, 'KREDIT_LAMA', 'Kredit lama ' + nama + ' (' + tgl + '), sisa ' + rp(x.sisa), x.sisa, false, x.id);
    audit(ctx.username, 'KREDIT_LAMA', { id: x.id, cabang: c, nama: nama, tanggal: tgl, total: total, terbayar: bayar });
    return { piutang: pubPiutang(x) };
  } };
  /* v1.4.3: betulkan salah ketik. Pembayaran yang sudah tercatat di laporan tidak disentuh. */
  A.ubahKreditLama = { write: true, fn: function (ctx, p) {
    var x = find('Piutang', function (r) { return str(r.id) === str(p.id); });
    if (!x || !truthy(x.lama) || str(x.status) === 'Batal') fail('VALID', 'Kredit lama tidak ditemukan.');
    checkCab(ctx, x.cabang);
    var lama = pubPiutang(x), nama = str(p.nama), tgl = str(p.tanggal), total = round(p.total), awal = round(p.terbayar);
    var dibayar = filter('Transaksi', function (t) { return t.jenis === 'CICILAN' && live(t) && str(json(t.detail, {}).piutangId) === str(x.id); }).reduce(function (a, t) { return a + num(t.nominal); }, 0);
    if (!nama) fail('VALID', 'Nama pelanggan wajib diisi.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || tgl > ymd()) fail('VALID', 'Tanggal kredit tidak valid.');
    if (total <= 0) fail('VALID', 'Jumlah kredit harus lebih dari 0.');
    if (dibayar && (nama !== str(x.nama) || tgl !== lama.tanggal)) fail('VALID', 'Nama dan tanggal tidak bisa diubah karena kredit ini sudah ada pembayarannya di laporan.');
    if (dibayar && awal >= 0 && awal + dibayar > total) fail('VALID', 'Jumlah kredit lebih kecil dari yang sudah dibayar (' + rp(awal + dibayar) + ').');
    if (awal < 0 || (!dibayar && awal >= total)) fail('VALID', 'Yang sudah dibayar harus lebih kecil dari jumlah kredit.');
    if (find('Piutang', function (r) { return str(r.id) !== str(x.id) && str(r.cabang) === str(x.cabang) && str(r.status) !== 'Batal' && lc(r.nama) === lc(nama) && num(r.total) === total && pubPiutang(r).tanggal === tgl; })) fail('VALID', 'Kredit ' + nama + ' tanggal ' + tgl + ' dengan jumlah yang sama sudah ada.');
    var w = tgl === lama.tanggal ? x.waktu : waktuPada(tgl), r = lama.riwayat.filter(function (z) { return !z.lama; });
    if (awal) r.unshift({ waktu: w, tanggal: tgl, nominal: awal, user: ctx.username, sumber: 'Sebelum Laporan Harian', lama: true });
    x.nama = nama; x.waktu = w; x.total = total; x.terbayar = awal + dibayar; x.sisa = total - x.terbayar; x.catatan = str(p.catatan); x.riwayat = JSON.stringify(r);
    x.status = x.sisa <= 0 ? 'Lunas' : x.terbayar ? 'Dicicil' : 'Belum Lunas'; store.save('Piutang', x);
    if (!find('Pelanggan', function (c) { return lc(c.nama) === lc(nama); })) store.insert('Pelanggan', { id: uid('C'), nama: nama, wa: str(x.wa), catatan: '', cabang: x.cabang, totalBelanja: 0, jumlahTransaksi: 0, terakhir: iso() });
    audit(ctx.username, 'UBAH_KREDIT_LAMA', { id: x.id, cabang: x.cabang, dari: { nama: lama.nama, tanggal: lama.tanggal, total: lama.total, terbayar: lama.terbayar, catatan: lama.catatan }, ke: { nama: nama, tanggal: tgl, total: total, terbayar: x.terbayar, catatan: x.catatan } });
    activity(ctx, x.cabang, 'KREDIT_LAMA', 'Kredit lama ' + nama + ' (' + tgl + ') diubah' + (total !== lama.total ? ' dari ' + rp(lama.total) + ' menjadi ' + rp(total) : '') + ', sisa ' + rp(x.sisa), x.sisa, false, x.id);
    return { piutang: pubPiutang(x) };
  } };
  A.hapusKreditLama = { write: true, fn: function (ctx, p) {
    var x = find('Piutang', function (r) { return str(r.id) === str(p.id); });
    if (!x || !truthy(x.lama) || str(x.status) === 'Batal') fail('VALID', 'Kredit lama tidak ditemukan.');
    checkCab(ctx, x.cabang);
    if (find('Transaksi', function (t) { return t.jenis === 'CICILAN' && live(t) && str(json(t.detail, {}).piutangId) === str(x.id); })) fail('VALID', 'Kredit ini sudah ada pembayarannya di laporan. Hapus pembayarannya dulu.');
    x.status = 'Batal'; store.save('Piutang', x); audit(ctx.username, 'HAPUS_KREDIT_LAMA', { id: x.id, nama: x.nama, total: num(x.total) });
    activity(ctx, x.cabang, 'HAPUS', 'Kredit lama ' + x.nama + ' ' + rp(x.total) + ' dihapus', null, false, x.id);
    return { ok: true };
  } };

  /* v1.6.2: keterangan barang yang terlanjur ditulis "rusak" menjadi "cacat", sekali saja. Hanya tulisannya; menu Barang Rusak tidak disentuh. */
  function cacat(s) { return str(s).replace(/\brusak\b/gi, function (x) { return x === 'RUSAK' ? 'CACAT' : x.charAt(0) === 'R' ? 'Cacat' : 'cacat'; }); }
  A.rapikanCacat = { owner: true, write: true, fn: function (ctx) {
    if (cfg('ketCacat', {}).selesai) return { jumlah: 0 };
    var id = [];
    filter('Transaksi', function (t) { return t.jenis === 'PENJUALAN' && /rusak/i.test(str(t.detail)); }).forEach(function (t) {
      var d = json(t.detail, {}), ubah = false;
      (d.lines || []).forEach(function (l) {
        var b = cacat(l.ket); if (!l.ket || b === str(l.ket)) return;
        t.deskripsi = str(t.deskripsi).split(' (' + l.ket + ')').join(' (' + b + ')'); l.ket = b; ubah = true;
      });
      if (d.alasanHarga && cacat(d.alasanHarga) !== str(d.alasanHarga)) { d.alasanHarga = cacat(d.alasanHarga); ubah = true; }
      if (ubah) { t.detail = JSON.stringify(d); store.save('Transaksi', t); id.push(t.id); }
    });
    setCfg('ketCacat', { selesai: true });
    if (id.length) audit(ctx.username, 'RAPIKAN_CACAT', JSON.stringify({ jumlah: id.length, transaksi: id }).slice(0, 45000));
    return { jumlah: id.length };
  } };

  /* v1.6.2: satu toko tertulis dengan dua nama. Hanya nama yang berpindah; nominal, stok, kas, dan tanggal tidak disentuh. */
  A.gabungNama = { owner: true, write: true, fn: function (ctx, p) {
    var c = writeCab(ctx, p.cabang), dari = str(p.dari), ke = str(p.ke), ld = lc(dari), lk = lc(ke), id = { kredit: [], transaksi: [], pesanan: [] };
    if (!ld || !lk) fail('VALID', 'Pilih kedua namanya dulu.');
    if (ld === lk) fail('VALID', 'Kedua nama sama. Pilih dua nama yang berbeda.');
    if (ld === 'pelanggan umum' || lk === 'pelanggan umum') fail('VALID', 'Pelanggan Umum tidak bisa digabung.');
    function diCab(r) { return str(r.cabang) === c; }
    function punya(l) { return function (r) { return lc(r.nama) === l; }; }
    function cabPl(r) { return str(r.cabang).split(',').map(str).filter(Boolean); }
    var JN = ['PENJUALAN', 'CICILAN', 'DP_PESANAN'];
    var pk = find('Pelanggan', punya(lk)), pd = find('Pelanggan', punya(ld));
    var ada = (pk && cabPl(pk).indexOf(c) >= 0 && pk) || find('Piutang', function (r) { return diCab(r) && lc(r.nama) === lk; });
    if (!ada) fail('VALID', 'Nama ' + ke + ' tidak ditemukan di cabang ' + c + '.');
    ke = str(ada.nama);
    filter('Piutang', function (r) { return diCab(r) && lc(r.nama) === ld; }).forEach(function (x) { x.nama = ke; store.save('Piutang', x); id.kredit.push(x.id); });
    var belanja = 0, kali = 0;
    filter('Transaksi', function (t) { return diCab(t) && JN.indexOf(str(t.jenis)) >= 0 && lc(t.ref) === ld; }).forEach(function (t) {
      var lama = str(t.ref), d = json(t.detail, {}), awalan = ['Cicilan kredit ', 'DP kredit ', 'DP pesanan '].filter(function (a) { return str(t.deskripsi).indexOf(a + lama) === 0; })[0];
      if (awalan) t.deskripsi = awalan + ke + str(t.deskripsi).slice((awalan + lama).length);
      if (d.pemesan && lc(d.pemesan.nama) === ld) { d.pemesan.nama = ke; t.detail = JSON.stringify(d); }
      t.ref = ke; store.save('Transaksi', t); id.transaksi.push(t.id);
      if (t.jenis === 'PENJUALAN' && live(t)) { belanja += num(t.nominal); kali++; }
    });
    filter('Pesanan', function (r) { return diCab(r) && lc(r.nama) === ld; }).forEach(function (x) { x.nama = ke; store.save('Pesanan', x); id.pesanan.push(x.id); });
    if (!id.kredit.length && !id.transaksi.length && !id.pesanan.length && !(pd && cabPl(pd).indexOf(c) >= 0)) fail('VALID', 'Nama ' + dari + ' tidak ditemukan di cabang ' + c + '.');
    /* daftar pelanggan dipakai bersama semua cabang: nama lama hanya dilepas dari cabang ini */
    if (pd) {
      var sisa = cabPl(pd).filter(function (x) { return x !== c; });
      ['Piutang', 'Pesanan', 'Transaksi'].forEach(function (tb) { filter(tb, function (r) { return lc(tb === 'Transaksi' ? r.ref : r.nama) === ld; }).forEach(function (r) { if (sisa.indexOf(str(r.cabang)) < 0) sisa.push(str(r.cabang)); }); });
      if (!sisa.length) { belanja = Math.max(belanja, num(pd.totalBelanja)); kali = Math.max(kali, num(pd.jumlahTransaksi)); }
      if (pk) {
        if (!str(pk.wa)) pk.wa = str(pd.wa);
        if (!str(pk.catatan)) pk.catatan = str(pd.catatan);
        if (str(pd.terakhir) > str(pk.terakhir)) pk.terakhir = pd.terakhir;
        pk.totalBelanja = round(num(pk.totalBelanja) + belanja); pk.jumlahTransaksi = num(pk.jumlahTransaksi) + kali;
      }
      if (sisa.length) { pd.cabang = sisa.join(','); pd.totalBelanja = Math.max(0, num(pd.totalBelanja) - belanja); pd.jumlahTransaksi = Math.max(0, num(pd.jumlahTransaksi) - kali); }
      else if (pk) { pd.nama = ''; pd.cabang = ''; pd.totalBelanja = 0; pd.jumlahTransaksi = 0; pd.catatan = 'Digabung ke ' + ke; }
      else pd.nama = ke;
      store.save('Pelanggan', pd);
    }
    if (pk) { var ck = cabPl(pk); if (ck.indexOf(c) < 0) { ck.push(c); pk.cabang = ck.join(','); } store.save('Pelanggan', pk); }
    /* kredit yang sama persis mungkin tercatat dua kali, sekali untuk tiap nama */
    var lihat = {}, kembar = [], buka = filter('Piutang', function (r) { return diCab(r) && lc(r.nama) === lk && str(r.status) !== 'Batal'; }).map(pubPiutang);
    buka.forEach(function (x) { var k = x.tanggal + '|' + x.total; if (lihat[k]) kembar.push({ tanggal: x.tanggal, total: x.total }); lihat[k] = 1; });
    var n = { kredit: id.kredit.length, transaksi: id.transaksi.length, pesanan: id.pesanan.length };
    audit(ctx.username, 'GABUNG_NAMA', JSON.stringify({ cabang: c, dari: dari, ke: ke, jumlah: n, kredit: id.kredit, pesanan: id.pesanan, transaksi: id.transaksi }).slice(0, 45000));
    activity(ctx, c, 'GABUNG_NAMA', 'Nama ' + dari + ' digabung ke ' + ke + ' (' + n.kredit + ' kredit, ' + n.transaksi + ' transaksi)', null, false, '');
    return { nama: ke, jumlah: n, sisa: buka.reduce(function (a, x) { return a + x.sisa; }, 0), kembar: kembar };
  } };

  /* ---------- Antrean offline (beberapa aksi sekaligus) ---------- */
  A.batch = { write: true, fn: function (ctx, p, meta) {
    return (p.ops || []).map(function (op) {
      var def = A[op.action];
      if (!def || !def.write || op.action === 'batch' || def.auth === false) return { ok: false, message: 'Aksi tidak diizinkan' };
      if (def.owner && !isOwner(ctx)) return { ok: false, message: 'Khusus Owner' };
      try { return { ok: true, data: jalankan(ctx, op.action, def, op.payload || {}, meta) }; }
      catch (e) { return { ok: false, code: e.code, message: e.message }; }
    });
  } };

  /* v1.2: setiap transaksi dari plugin membawa kode unik (_opId). Jika kode yang sama terkirim dua kali
     (mis. sinyal putus saat antrean offline dikirim), server tidak mencatatnya dua kali. */
  function jalankan(ctx, action, def, payload, meta) {
    var opId = def.write && payload && payload._opId ? str(payload._opId).slice(0, 64) : '';
    if (opId) {
      var ada = store.cariOperasi ? store.cariOperasi(opId) : find('Operasi', function (r) { return str(r.opId) === opId; });
      if (ada) { var lama = json(ada.hasil, null); if (!lama || typeof lama !== 'object') lama = {}; lama.duplikat = true; return lama; }
    }
    var hasil = def.fn(ctx, payload, meta);
    if (opId) {
      var teks = ''; try { teks = JSON.stringify(hasil === undefined ? {} : hasil, function (k, v) { return k === 'isi' ? undefined : v; }); } catch (e) { teks = '{}'; }
      if (teks.length > 45000) teks = '{"ringkas":true}';
      store.insert('Operasi', { opId: opId, waktu: iso(), user: ctx ? ctx.username : '-', action: action, hasil: teks });
    }
    return hasil;
  }

  /* ==========================================================================
   * Handler utama
   * ========================================================================== */
  function handle(action, payload, sid, meta) {
    try {
      var def = A[action];
      if (!def) fail('BAD', 'Aksi tidak dikenal: ' + action);
      var ctx = null, run = function () {
        memo = {};
        ctx = def.auth === false ? null : auth(sid, meta || {});
        if (def.owner && !isOwner(ctx)) fail('FORBIDDEN', 'Fitur ini khusus akun Owner.');
        return jalankan(ctx, action, def, payload || {}, meta || {});
      };
      var data = def.write && store.lock ? store.lock(run) : run();
      if (store.flush) store.flush();
      var balas = { ok: true, data: data, serverTime: iso(), versi: DOCU_VERSION };
      /* v1.5.1: setelah menyimpan, data layar terbaru ikut dikirim supaya plugin tidak perlu memanggil server dua kali */
      if (def.write && ctx && meta && meta.muat) { try { memo = {}; balas.muat = { cabang: str(meta.muat), isi: A.bootstrap.fn(ctx, { cabang: meta.muat }) }; } catch (x) { /* plugin memuat sendiri */ } }
      return balas;
    } catch (e) {
      if (store.flush) { try { store.flush(); } catch (x) { /* abaikan */ } }
      if (e && e.docuError) return { ok: false, code: e.code, message: e.message, versi: DOCU_VERSION };
      return { ok: false, code: 'ERROR', message: String(e && e.message || e), versi: DOCU_VERSION };
    }
  }
  /* dipanggil pemicu tiap jam di Apps Script: ringkasan harian + kirim ulang WA yang gagal */
  function tugasTerjadwal() {
    var run = function () { memo = {}; var r = { ringkasan: jadwalRingkasan(), ulang: ulangNotif(false) }; return r; };
    var r = store.lock ? store.lock(run) : run();
    if (store.flush) store.flush();
    return r;
  }

  return { handle: handle, actions: A, seedBarang: seedBarang, jadwalRingkasan: function () { return jadwalRingkasan(); }, tugasTerjadwal: tugasTerjadwal,
    ulangNotif: ulangNotif, util: { ymd: ymd, hm: hm, ym: ym, addDays: addDays, rp: rp, rand: rand, hash: hash, sidHash: sidHash } };
}


const VIEW_TYPE = 'docusaha-view';
const DEFAULTS = {
  serverKode: '', demo: false, session: null, refreshDetik: 60, sembunyikanNominal: false,
  folderEkspor: 'DocUsaha', simpanFotoKeVault: true, cabangTerakhir: 'SEMUA', antrean: [], demoDb: null,
  zonaLabel: 'WITA', tzOffset: 480, tema: 'terang', deviceId: '', deviceNama: '', pinAktif: false, pinHash: '', pinMenit: 5, pinGagal: 0, antreanGagal: [], tampilan: 'otomatis', layarPenuh: true, namaBeda: [],
  wajibFotoNonTunai: false, struk: { nama: 'DocUsaha', alamat: '', telp: '', footer: 'Terima kasih atas kepercayaan Anda', kertas: '58' }
};
/* Alamat server disimpan tersamar (bukan teks biasa) & tidak ditampilkan ke Admin */
function kodeDariUrl(u) { u = String(u || '').trim(); return u ? 'DOCU1-' + btoa(unescape(encodeURIComponent(u.split('').reverse().join('')))).replace(/=+$/, '') : ''; }
function urlDariKode(k) {
  k = String(k || '').trim(); if (!k) return '';
  if (/^https?:\/\//i.test(k)) return k;
  try { const b = k.replace(/^DOCU1-/, ''); return decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4)))).split('').reverse().join(''); } catch (e) { return ''; }
}
/* ---------- v1.2: kunci perangkat & sandi penyimpanan lokal ----------
 * Kunci acak disimpan di penyimpanan aplikasi Obsidian (localStorage), BUKAN di folder vault.
 * Kode sesi login & antrean offline di data.json disandikan dengan kunci ini, dan server
 * mengikat sesi ke kunci yang sama. Jadi menyalin folder .obsidian ke perangkat lain
 * tidak bisa dipakai untuk masuk ke DocUsaha. */
function kunciPerangkat(appId) {
  const key = 'docusaha-kunci-' + (appId || 'vault');
  let k = null;
  try { k = window.localStorage.getItem(key); } catch (e) { /* tidak tersedia */ }
  if (!k || k.length < 32) {
    const a = new Uint8Array(24);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    k = Array.from(a).map((x) => (x < 16 ? '0' : '') + x.toString(16)).join('');
    try { window.localStorage.setItem(key, k); } catch (e) { /* abaikan */ }
  }
  return k;
}
function u8ToB64(u) { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function b64ToU8(b) { const s = atob(b); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
const Sandi = {
  async aes(k) {
    if (this._k !== k) {
      const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('docu-aes|' + k));
      this._aes = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); this._k = k;
    }
    return this._aes;
  },
  xor(k, nonce, u) {
    const out = new Uint8Array(u.length);
    for (let i = 0, blk = 0; i < u.length; blk++) {
      const h = docuSha256(k + ':' + nonce + ':' + blk);
      for (let j = 0; j < 32 && i < u.length; j++, i++) out[i] = u[i] ^ parseInt(h.substr(j * 2, 2), 16);
    }
    return out;
  },
  async enc(k, teks) {
    const data = new TextEncoder().encode(String(teks));
    if (window.crypto && crypto.subtle) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await this.aes(k), data));
      return 'A1:' + u8ToB64(iv) + ':' + u8ToB64(ct);
    }
    const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2);
    return 'X1:' + nonce + ':' + docuSha256(k + '|' + teks).slice(0, 12) + ':' + u8ToB64(this.xor(k, nonce, data));
  },
  async dec(k, s) {
    try {
      const p = String(s || '').split(':');
      if (p[0] === 'A1' && window.crypto && crypto.subtle) {
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToU8(p[1]) }, await this.aes(k), b64ToU8(p[2]));
        return new TextDecoder().decode(pt);
      }
      if (p[0] === 'X1') {
        const teks = new TextDecoder().decode(this.xor(k, p[1], b64ToU8(p[3])));
        return docuSha256(k + '|' + teks).slice(0, 12) === p[2] ? teks : null;
      }
    } catch (e) { /* kunci salah / data rusak */ }
    return null;
  }
};
/* versi server (Code.gs) minimal yang dibutuhkan plugin ini */
const SERVER_MIN = '1.6.2';
function bandingVersi(a, b) {
  const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}
const OPEN_MODALS = new Set();
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const ICON_ALT = {
  'triangle-alert': ['triangle-alert', 'alert-triangle'], 'chart-column': ['chart-column', 'bar-chart-3', 'bar-chart'],
  'ellipsis': ['ellipsis', 'more-horizontal'], 'key-round': ['key-round', 'key'], 'layout-grid': ['layout-grid', 'grid'],
  'circle-arrow-down': ['circle-arrow-down', 'arrow-down-circle'], 'circle-arrow-up': ['circle-arrow-up', 'arrow-up-circle'],
  'badge-check': ['badge-check', 'check-circle'], 'hand-coins': ['hand-coins', 'coins'], 'scroll-text': ['scroll-text', 'scroll'],
  'store': ['store', 'shopping-bag'], 'home': ['home', 'house'], 'package-x': ['package-x', 'package-minus', 'package'], 'scan-line': ['scan-line', 'scan', 'camera'],
  'undo-2': ['undo-2', 'undo'], 'calculator': ['calculator', 'hash'], 'bell-ring': ['bell-ring', 'bell'], 'smartphone': ['smartphone', 'tablet'], 'piggy-bank': ['piggy-bank', 'wallet'],
  'lightbulb': ['lightbulb', 'sparkles'], 'shield-check': ['shield-check', 'shield'], 'sliders-horizontal': ['sliders-horizontal', 'sliders', 'settings'], 'sparkles': ['sparkles', 'star'], 'sheet': ['sheet', 'table'], 'wifi-off': ['wifi-off', 'cloud-off'], 'boxes': ['boxes', 'package']
};
const JENIS = {
  PENJUALAN: { label: 'Penjualan', icon: 'shopping-cart', warna: 'green' },
  BARANG_MASUK: { label: 'Barang Masuk', icon: 'package-plus', warna: 'blue' },
  PENGELUARAN: { label: 'Pengeluaran Harian', icon: 'receipt', warna: 'orange' },
  UANG_MASUK: { label: 'Uang Masuk', icon: 'circle-arrow-down', warna: 'teal' },
  UANG_KELUAR: { label: 'Uang Keluar', icon: 'circle-arrow-up', warna: 'red' },
  KASBON: { label: 'Kasbon', icon: 'hand-coins', warna: 'purple' },
  GAJI: { label: 'Gaji', icon: 'banknote', warna: 'purple' },
  CICILAN: { label: 'Cicilan Kredit', icon: 'credit-card', warna: 'teal' },
  PELUNASAN: { label: 'Pelunasan', icon: 'badge-check', warna: 'green' },
  PENYESUAIAN: { label: 'Stok Opname', icon: 'clipboard-list', warna: 'gray' },
  MUTASI: { label: 'Mutasi Stok', icon: 'arrow-left-right', warna: 'blue' },
  TOKEN: { label: 'Token', icon: 'key-round', warna: 'gray' },
  HAPUS: { label: 'Hapus', icon: 'trash-2', warna: 'red' },
  PERMINTAAN: { label: 'Permintaan', icon: 'info', warna: 'orange' },
  DP_PESANAN: { label: 'DP Pesanan', icon: 'clipboard-list', warna: 'teal' },
  REFUND_DP: { label: 'Pengembalian DP', icon: 'undo-2', warna: 'red' },
  RUSAK: { label: 'Barang Rusak', icon: 'package-x', warna: 'red' },
  TRANSFER_KAS: { label: 'Transfer Kas', icon: 'arrow-left-right', warna: 'teal' },
  OPNAME_KAS: { label: 'Hitung Kas Laci', icon: 'calculator', warna: 'gray' },
  PESANAN: { label: 'Pesanan', icon: 'clipboard-list', warna: 'blue' },
  SALDO_AWAL: { label: 'Data Awal', icon: 'sliders-horizontal', warna: 'gray' },
  LAPORAN: { label: 'Laporan Harian', icon: 'file-text', warna: 'green' },
  KREDIT_LAMA: { label: 'Kredit Lama', icon: 'credit-card', warna: 'teal' },
  SCAN: { label: 'Scan AI', icon: 'scan-line', warna: 'purple' }
};
const SUMBER = ['Kas Laci', 'Rekening/QRIS'];
const CHIPS = [
  ['semua', 'Semua Item'], ['menipis', 'Stok Menipis'], ['terlaris', 'Barang Terlaris'], ['pesanan', 'Pesanan Hari Ini'],
  ['pengeluaran', 'Pengeluaran Hari Ini'], ['kasbon', 'Kasbon Aktif'], ['jatuhtempo', 'Kredit Belum Lunas']
];

/* ---------------- util ---------------- */
const pad = (n) => (n < 10 ? '0' : '') + n;
function rp(n) {
  if (n === null || n === undefined) return '••••';
  n = Math.round(Number(n) || 0);
  return (n < 0 ? '-Rp' : 'Rp') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
/* gaji dibuka lewat formulir sendiri, hanya untuk Owner */
const JENIS_GAJI = [['gaji', 'Gaji karyawan'], ['gajiTf', 'Gaji lewat transfer']];
const JENIS_UANG = [['pengeluaran', 'Pengeluaran'], ['pengeluaranTf', 'Pengeluaran lewat transfer'], ['kasbon', 'Kasbon'], ['setor', 'Setor bank'], ['uangMasuk', 'Uang masuk lain'], ['uangMasukTf', 'Uang masuk lewat transfer']];
function kodeOp() { return 'OP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 10).toUpperCase(); }
function tglAngka(s) { const p = String(s || '').split('-'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : '-'; }
function tglPanjang(s) { const p = String(s || '').split('-'); if (p.length < 3) return ''; return HARI[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()] + ', ' + p[2] + ' ' + BULAN[+p[1] - 1] + ' ' + p[0]; }
/* laporan jadi di kertas A4 */
function cetakLaporan(html, judul) {
  const css = "@page{size:A4;margin:14mm}body{font-family:Inter,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;color:#0F172A;margin:0}h1{font-size:22px;margin:0}.s{color:#475569;margin:2px 0 16px}.k{display:flex;gap:32px;align-items:flex-start}.k>div{flex:1;min-width:0}h2{font-size:15px;margin:0 0 6px}.k>div:last-child h2:not(:first-child){margin-top:18px}table{width:100%;border-collapse:collapse}td{padding:4px 0;vertical-align:top}.g td{border-bottom:1px solid #E5E9EE;padding:6px 0}.r{text-align:right;white-space:nowrap;padding-left:10px}.m{color:#475569}.akhir td{border-top:1px solid #94A3B8;font-weight:700}.tebal td{font-weight:700}.hijau td{color:#0A5A2E;font-weight:700}";
  const f = document.createElement('iframe'); f.setAttribute('style', 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'); document.body.appendChild(f);
  const d = f.contentWindow.document; d.open(); d.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>' + css + '</style></head><body>' + html + '</body></html>'); d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { new Notice('Dialog cetak tidak tersedia di perangkat ini. Pakai Kirim WA atau Salin.', 7000); } setTimeout(() => f.remove(), 60000); }, 350);
}
/* ---------- v1.5.0: PDF laporan jadi, dibuat langsung di perangkat (tanpa internet & tanpa pustaka luar) ---------- */
const PDF_W = [[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
  [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]];
const PDF_GANTI = { '\u2013': '-', '\u2014': '-', '\u2212': '-', '\u2018': "'", '\u2019': "'", '\u201C': '"', '\u201D': '"', '\u2022': '-', '\u2026': '...', '\u00A0': ' ' };
function pdfTeks(s) { return Array.from(String(s === undefined || s === null ? '' : s)).map((c) => PDF_GANTI[c] || (c.charCodeAt(0) < 32 ? ' ' : c.length > 1 || c.charCodeAt(0) > 255 ? '' : c)).join('').replace(/ {2,}/g, ' ').trim(); }
function pdfLebar(s, pt, tebal) { let n = 0; for (const c of s) n += PDF_W[tebal ? 1 : 0][c.charCodeAt(0) - 32] || 556; return n * pt / 1000; }
function pdfBungkus(s, pt, tebal, maks) {
  const out = []; let b = '';
  pdfTeks(s).split(' ').forEach((k) => {
    while (pdfLebar(k, pt, tebal) > maks) { let i = k.length - 1; while (i > 1 && pdfLebar(k.slice(0, i), pt, tebal) > maks) i--; if (b) { out.push(b); b = ''; } out.push(k.slice(0, i)); k = k.slice(i); }
    const t = b ? b + ' ' + k : k; if (pdfLebar(t, pt, tebal) > maks) { out.push(b); b = k; } else b = t;
  });
  if (b || !out.length) out.push(b); return out;
}
/* x: { judul, sub, stok: [[nama, hitungan, sisa]], keluar, bag: [[judul, [[teks, nilai, gaya]]]] } -> ArrayBuffer (A4) */
function buatPdf(x) {
  const H = 842, M = 42, BAWAH = 54, KOL = [[M, 236], [M + 236 + 28, 247]], hal = [], warna = { hitam: '0.06 0.09 0.16', abu: '0.28 0.33 0.41', hijau: '0.09 0.40 0.20' };
  const halaman = (i) => { while (hal.length <= i) hal.push([]); return hal[i]; };
  const tulis = (i, px, y, s, pt, tebal, w) => { if (s) halaman(i).push('BT /F' + (tebal ? 2 : 1) + ' ' + pt + ' Tf ' + warna[w || 'hitam'] + ' rg ' + px.toFixed(2) + ' ' + y.toFixed(2) + ' Td (' + s.replace(/([\\()])/g, '\\$1') + ') Tj ET'); };
  const kanan = (i, tepi, y, s, pt, tebal, w) => tulis(i, tepi - pdfLebar(s, pt, tebal), y, s, pt, tebal, w);
  const garis = (i, a, b, y, g) => halaman(i).push((g || '0.90 0.91 0.93') + ' RG 0.6 w ' + a.toFixed(2) + ' ' + y.toFixed(2) + ' m ' + b.toFixed(2) + ' ' + y.toFixed(2) + ' l S');
  tulis(0, M, H - 58, pdfTeks(x.judul), 19, true); tulis(0, M, H - 75, pdfTeks(x.sub), 10, false, 'abu');
  const kolom = (k) => { const c = { i: 0, y: H - 108, a: KOL[k][0], b: KOL[k][0] + KOL[k][1] }; c.muat = (t) => { if (c.y - t < BAWAH) { c.i++; c.y = H - 54; halaman(c.i); } }; return c; };
  const L = kolom(0); tulis(L.i, L.a, L.y, 'Stok barang', 12, true); L.y -= 20;
  x.stok.forEach((s) => { L.muat(12); tulis(L.i, L.a, L.y, pdfTeks(s[0]), 10.5, true); kanan(L.i, L.a + 166, L.y, pdfTeks(s[1]), 10, false, 'abu'); kanan(L.i, L.b, L.y, pdfTeks(s[2]), 10.5, true); garis(L.i, L.a, L.b, L.y - 6.5); L.y -= 20; });
  L.muat(12); tulis(L.i, L.a, L.y, 'Total keluar ' + x.keluar, 10.5, true);
  const R = kolom(1);
  x.bag.forEach((q, n) => {
    if (n) R.y -= 12; R.muat(40); tulis(R.i, R.a, R.y, pdfTeks(q[0]), 12, true); R.y -= 18;
    q[1].forEach((r) => {
      const akhir = r[2] === 'akhir', tb = akhir || r[2] === 'tebal' || r[2] === 'hijau', w = r[2] === 'hijau' ? 'hijau' : 'hitam', pt = akhir ? 13 : 10;
      const nilai = pdfBungkus(typeof r[1] === 'number' ? angkaMin(r[1]) : r[1], pt, tb, 150), ln = Math.max.apply(null, nilai.map((v) => pdfLebar(v, pt, tb))), isi = pdfBungkus(r[0], pt, tb, R.b - R.a - ln - 12), baris = Math.max(isi.length, nilai.length);
      R.muat((baris - 1) * 13 + (akhir ? 12 : 4)); if (akhir) { garis(R.i, R.a, R.b, R.y + 7, '0.58 0.64 0.72'); R.y -= 8; }
      for (let j = 0; j < baris; j++) { tulis(R.i, R.a, R.y - j * 13, isi[j], pt, tb, w); if (nilai[j]) kanan(R.i, R.b, R.y - j * 13, nilai[j], pt, tb, w); }
      R.y -= (baris - 1) * 13 + 17;
    });
  });
  hal.forEach((_, i) => { tulis(i, M, 30, 'DocUsaha', 8.5, false, 'abu'); kanan(i, 595 - M, 30, 'Halaman ' + (i + 1) + ' dari ' + hal.length, 8.5, false, 'abu'); if (i) tulis(i, M, H - 30, pdfTeks(x.judul) + ', lanjutan', 8.5, false, 'abu'); });
  const obj = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [' + hal.map((_, i) => (6 + i * 2) + ' 0 R').join(' ') + '] /Count ' + hal.length + ' >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Title (' + pdfTeks(x.judul).replace(/([\\()])/g, '\\$1') + ') /Producer (DocUsaha) >>'];
  hal.forEach((h, i) => { const s = h.join('\n'); obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (7 + i * 2) + ' 0 R >>', '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream'); });
  let o = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const pos = obj.map((v, i) => { const p = o.length; o += (i + 1) + ' 0 obj\n' + v + '\nendobj\n'; return p; }), xr = o.length;
  o += 'xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n' + pos.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + (obj.length + 1) + ' /Root 1 0 R /Info 5 0 R >>\nstartxref\n' + xr + '\n%%EOF\n';
  const u = new Uint8Array(o.length); for (let i = 0; i < o.length; i++) u[i] = o.charCodeAt(i); return u.buffer;
}
/* "75T 1 (cacat)" */
function teksBarang(l) { return l.nama + ' ' + l.qty + (l.ket ? ' (' + l.ket + ')' : ''); }
function angkaMin(n) { return (n < 0 ? '-' : '') + angka(Math.abs(n)); }
/* v1.6.2: "TK. Mutiara Jaya" dan "mutiara jaya" -> kunci yang sama. "Bu" sengaja tidak dibuang: Pak Renta bukan Bu Renta. */
function kunciNama(s) {
  const k = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' '), buang = ['tk', 'toko', 'tb', 'ud', 'cv', 'pt', 'pak', 'bapak', 'bpk', 'h', 'hj', 'haji']; let i = 0;
  while (i < k.length - 1 && buang.indexOf(k[i]) >= 0) i++;
  return k.slice(i).join('');
}
/* sama setelah sapaan dan tanda baca dibuang, atau beda satu huruf pada nama yang cukup panjang */
function namaSerupa(a, b) {
  const x = kunciNama(a), y = kunciNama(b); if (!x || !y) return false; if (x === y) return true;
  if (Math.min(x.length, y.length) < 6 || Math.abs(x.length - y.length) > 1 || x.replace(/\D/g, '') !== y.replace(/\D/g, '')) return false;
  let i = 0; while (i < x.length && x[i] === y[i]) i++;
  return x.length === y.length ? x.slice(i + 1) === y.slice(i + 1) : x.length > y.length ? x.slice(i + 1) === y.slice(i) : x.slice(i) === y.slice(i + 1);
}
function tglPendek(s) { const p = String(s || '').split('-'); return p.length === 3 ? p[2] + '-' + p[1] : '-'; }
/* harga jauh di luar grosir/eceran, biasanya kurang atau lebih nol (aturan sama dengan server) */
function hargaAneh(b, h) { const g = Number(b.hargaGrosir) || 0, e = Number(b.hargaEceran) || 0, lo = Math.min(g || e, e || g), hi = Math.max(g, e); return hi > 0 && (h < lo * 0.6 || h > hi * 1.6); }
function tebakKategori(t, list) {
  const k = [[/pertal|bensin|solar|bbm|ongkir|jalan|parkir|ekspedisi|kirim/i, /ongkir/i], [/makan|minum|galon|gelas|kopi|ayam|beras|telur|roti|rawon|pasar|nasi|gas\b|buras/i, /konsumsi/i], [/listrik|token|pulsa|internet|wifi|pdam|\bair\b/i, /listrik/i], [/plastik|lakban|tali|karung/i, /plastik/i], [/servis|cuci|perbaik|ganti|cat\b|lampu/i, /perawatan/i]].find((x) => x[0].test(t || ''));
  return (k && list.find((x) => k[1].test(x))) || 'Lain-lain';
}
function rpPendek(n) {
  n = Number(n) || 0; const a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 1e9) return s + 'Rp' + (a / 1e9).toFixed(1).replace('.', ',') + ' M';
  if (a >= 1e6) return s + 'Rp' + (a / 1e6).toFixed(1).replace('.', ',') + ' jt';
  if (a >= 1e3) return s + 'Rp' + Math.round(a / 1e3) + ' rb';
  return rp(n);
}
function angka(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function parseAngka(s) { const n = Number(String(s || '').replace(/[^0-9-]/g, '')); return isFinite(n) ? n : 0; }
function waktu(off, d) {
  const x = new Date((d ? d.getTime() : Date.now()) + off * 60000);
  return { jam: pad(x.getUTCHours()) + ':' + pad(x.getUTCMinutes()), detik: pad(x.getUTCSeconds()), hari: HARI[x.getUTCDay()],
    tgl: pad(x.getUTCDate()), bulan: BULAN[x.getUTCMonth()], tahun: x.getUTCFullYear(),
    ymd: x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()) };
}
function fmtWaktu(isoStr, off, opt) {
  if (!isoStr) return '-';
  const d = new Date(isoStr); if (isNaN(d)) return String(isoStr);
  const w = waktu(off, d);
  if (opt === 'jam') return w.jam;
  return w.hari.slice(0, 3) + ', ' + w.tgl + ' ' + w.bulan.slice(0, 3) + ' ' + w.tahun + ' · ' + w.jam;
}
function fmtYmd(s) {
  if (!s) return '-'; const p = String(s).split('-'); if (p.length < 3) return s;
  const d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  return HARI[d.getUTCDay()].slice(0, 3) + ', ' + p[2] + ' ' + BULAN[+p[1] - 1].slice(0, 3) + ' ' + p[0];
}
function addDays(s, n) { const p = s.split('-'); const x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); }
function ic(el, name) {
  const list = ICON_ALT[name] || [name];
  for (const n of list) { try { setIcon(el, n); } catch (e) { /* ikon tidak ada */ } if (el.querySelector('svg')) return el; }
  return el;
}
function debounce(fn, ms) { let t; return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); }; }
function waNomor(no) { let n = String(no || '').replace(/[^0-9]/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); return n; }
function bukaWA(no, teks) { window.open('https://wa.me/' + waNomor(no) + '?text=' + encodeURIComponent(teks)); }
async function salin(teks) {
  try { await navigator.clipboard.writeText(teks); new Notice('Disalin ke clipboard'); }
  catch (e) { new Notice('Gagal menyalin. Salin manual: ' + teks, 8000); }
}
function kompresGambar(file, maks) {
  maks = maks || 1280;
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('Gagal membaca file'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ name: file.name, mime: file.type || 'image/jpeg', data: String(fr.result).split(',')[1], url: fr.result });
      img.onload = () => {
        const sk = Math.min(1, maks / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL('image/jpeg', 0.72);
        resolve({ name: (file.name || 'nota').replace(/\.[^.]+$/, '') + '.jpg', mime: 'image/jpeg', data: url.split(',')[1], url: url });
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function b64ToBuf(b64) { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function dokumenNota(html, kertas, judul) {
  const lebar = kertas === '80' ? '72mm' : kertas === 'A5' ? '138mm' : '48mm';
  const css = '@page{size:' + (kertas === 'A5' ? 'A5' : (kertas === '80' ? '80mm' : '58mm') + ' auto') + ';margin:3mm}' +
    "body{font-family:'Courier New',monospace;font-size:" + (kertas === 'A5' ? '12.5px' : '11px') + ';width:' + lebar + ';margin:0 auto;color:#000}' +
    '.c{text-align:center}.b{font-weight:bold}.r{text-align:right}.big{font-size:1.35em}table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:1px 0}hr{border:none;border-top:1px dashed #000;margin:5px 0}' +
    '@media screen{body{padding:12px;box-shadow:0 0 0 1px #ddd;margin:16px auto}}';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(judul || 'Nota') + '</title><style>' + css + '</style></head><body>' + html + '</body></html>';
}
/* v1.2: nota teks lebar tetap (32 kolom = 58 mm, 48 kolom = 80 mm) untuk aplikasi printer Bluetooth di HP (RawBT, dll.) */
function lebarKolom(kertas) { return kertas === '58' || !kertas ? 32 : 48; }
function baris2(kiri, kanan, w) {
  kiri = String(kiri); kanan = String(kanan);
  const sp = w - kiri.length - kanan.length;
  return sp >= 1 ? kiri + ' '.repeat(sp) + kanan : kiri + '\n' + ' '.repeat(Math.max(0, w - kanan.length)) + kanan;
}
function tengah(t, w) { t = String(t); if (t.length > w) return bungkus(t, w).split('\n').map((x) => (x.length > w ? x : tengah(x, w))).join('\n'); return ' '.repeat(Math.floor((w - t.length) / 2)) + t; }
function bungkus(t, w) { const out = []; String(t).split(' ').forEach((k) => { if (out.length && (out[out.length - 1] + ' ' + k).length <= w) out[out.length - 1] += ' ' + k; else out.push(k); }); return out.join('\n'); }
function cetakHTML(html, kertas) {
  const ifr = document.createElement('iframe');
  ifr.setAttribute('style', 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden');
  document.body.appendChild(ifr);
  const d = ifr.contentWindow.document;
  d.open(); d.write(dokumenNota(html, kertas)); d.close();
  setTimeout(() => {
    try { ifr.contentWindow.focus(); ifr.contentWindow.print(); }
    catch (e) { new Notice('Dialog cetak tidak tersedia di perangkat ini. Gunakan tombol Bagikan ke aplikasi printer.', 7000); }
    setTimeout(() => ifr.remove(), 60000);
  }, 350);
}
async function bagikan(teks, judul) {
  if (navigator.share) { try { await navigator.share({ title: judul || 'DocUsaha', text: teks }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  salin(teks);
}
/* Komponen pilih / ambil foto (kamera HP) */
function fotoPicker(parent, label, onSet, opt) {
  opt = opt || {};
  const w = parent.createDiv({ cls: 'docu-file' + (opt.compact ? ' is-compact' : '') });
  if (label) w.createEl('label', { cls: 'docu-file-label', text: label });
  const inp = w.createEl('input', { type: 'file', attr: { accept: 'image/*', capture: 'environment' } });
  const btn = w.createEl('button', { cls: 'docu-file-btn' }); ic(btn.createSpan(), 'camera'); const bt = btn.createSpan({ text: opt.placeholder || 'Ambil / pilih foto' });
  const prev = w.createDiv({ cls: 'docu-file-prev' });
  const show = (img) => { prev.empty(); if (!img) return; prev.createEl('img', { attr: { src: img.url } }); prev.createSpan({ text: img.name + ' · ' + Math.round(img.data.length * 0.75 / 1024) + ' KB' });
    const x = prev.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Hapus foto' } }); ic(x, 'x'); x.onclick = (e) => { e.preventDefault(); onSet(null); show(null); bt.setText(opt.placeholder || 'Ambil / pilih foto'); inp.value = ''; }; };
  if (opt.value) { show(opt.value); bt.setText('Ganti foto'); }
  btn.onclick = (e) => { e.preventDefault(); inp.click(); };
  inp.onchange = async () => {
    const file = inp.files && inp.files[0]; if (!file) return;
    bt.setText('Memproses…');
    try { const img = await kompresGambar(file, opt.maks); onSet(img); show(img); bt.setText('Ganti foto'); }
    catch (err) { new Notice(err.message); bt.setText(opt.placeholder || 'Ambil / pilih foto'); }
  };
  return w;
}
class DocUError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

/* ==========================================================================
 * Backend demo (data lokal di vault, logika sama persis dengan server)
 * ========================================================================== */
class DemoBackend {
  constructor(plugin) { this.p = plugin; this.engine = null; this.dirty = false; this.clock = null; }
  ensure() {
    if (this.engine) return;
    let db = this.p.settings.demoDb; const baru = !db;
    if (!db) { db = {}; this.p.settings.demoDb = db; }
    this.db = db;
    const store = {
      rows: (t) => (db[t] = db[t] || []),
      insert: (t, o) => { (db[t] = db[t] || []).push(o); this.dirty = true; return o; },
      save: () => { this.dirty = true; }
    };
    this.engine = createDocUEngine(store, {
      now: () => (this.clock ? new Date(this.clock) : new Date()), tzOffset: this.p.settings.tzOffset,
      uuid: () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)),
      aiDemo: true, aiExtract: (o) => this.contohScan(o)
    });
    if (baru) this.seed();
  }
  async persist() { if (this.dirty) { this.dirty = false; await this.p.saveSettings(); } }
  reset() { this.p.settings.demoDb = null; this.engine = null; this.ensure(); this.dirty = true; }
  contohScan() {
    return { tanggal: waktu(this.p.settings.tzOffset).ymd, totalPenjualan: 0, totalPengeluaran: 107000,
      penjualan: [
        { pemesan: 'Toko Berkah', metode: 'Tunai', items: [{ nama: 'AG 150 (100 KG)', qty: 12, harga: null }, { nama: '75 T S1', qty: 8, harga: null }, { nama: 'lembaran 3cm', qty: 30, harga: null }] },
        { pemesan: '', metode: 'Tunai', items: [{ nama: 'Tanggung 5kg', qty: 15, harga: null }, { nama: 'wawan', qty: 20, harga: 14000 }] },
        { pemesan: 'Pak Udin (bon)', metode: 'Kredit', items: [{ nama: 'AG 120', qty: 4, harga: 150000 }, { nama: 'Gabus 60 kotak', qty: 2, harga: null }] }
      ],
      pengeluaran: [{ kategori: 'Plastik & Lakban Packing', keterangan: 'Lakban 6 roll', nominal: 45000 }, { kategori: '', keterangan: 'Galon 2', nominal: 12000 }, { kategori: '', keterangan: 'Bensin pikap antar', nominal: 50000 }],
      barangMasuk: [{ nama: '50 S1', qty: 40, supplier: 'CV Sumber Gabus' }], uangMasuk: [],
      catatan: 'CONTOH (mode demo tidak memanggil AI sungguhan). Baris "Gabus 60 kotak" tidak ada di daftar barang — periksa manual.' };
  }
  tokens() { this.ensure(); const ym = waktu(this.p.settings.tzOffset).ymd.slice(0, 7); const o = {}; (this.db.Token || []).forEach((t) => { if (t.bulan === ym) o[t.scope] = t.token; }); return o; }
  seed() {
    const E = this.engine; let s = 20261204;
    const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const pick = (a) => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const now = Date.now(), DAY = 86400000;
    this.clock = now - 16 * DAY;
    const st = E.handle('setupOwner', { username: 'owner', password: 'owner123', nama: 'Rahman Hakim' }).data;
    const tok = {}; st.tokens.forEach((t) => { tok[t.scope] = t.token; });
    const own = E.handle('login', { username: 'owner', password: 'owner123', token: tok.OWNER }, null, { device: 'Demo' }).data;
    const call = (sid, a, p) => { const r = E.handle(a, p, sid); if (!r.ok) (this.seedErr = this.seedErr || []).push(a + ': ' + r.message); return r.ok ? r.data : null; };
    const H = (a, p) => call(own.sid, a, p);
    const admin = {};
    DOCU_CABANG.forEach((c, i) => {
      H('saveUser', { username: 'admin.' + c.toLowerCase(), password: 'admin123', nama: 'Admin ' + (i + 1), role: 'admin', cabang: c });
      admin[c] = E.handle('login', { username: 'admin.' + c.toLowerCase(), password: 'admin123', token: tok[c] }, null, {}).data.sid;
    });
    let bulanSesi = E.util.ym();
    const segarkanSesi = () => {
      if (E.util.ym() === bulanSesi) return;
      bulanSesi = E.util.ym();
      const t2 = {}; E.actions.listToken.fn(null, {}).tokens.forEach((t) => { t2[t.scope] = t.token; });
      own.sid = E.handle('login', { username: 'owner', password: 'owner123', token: t2.OWNER }, null, {}).data.sid;
      DOCU_CABANG.forEach((c) => { admin[c] = E.handle('login', { username: 'admin.' + c.toLowerCase(), password: 'admin123', token: t2[c] }, null, {}).data.sid; });
    };
    const HARGA = { AG150: [175000, 190000, 148000], AG120: [140000, 155000, 118000], '75TS1': [92000, 100000, 76000], '75PS1': [78000, 85000, 64000],
      '75CPR': [70000, 78000, 58000], '50NW': [58000, 64000, 47000], '50S1': [52000, 58000, 42000], '35S1': [41000, 46000, 33000], '35S2': [36000, 40000, 29000],
      '50CPR': [50000, 56000, 41000], '30K': [30000, 34000, 24000], '10KPROFIL': [28000, 32000, 22000], TANGGUNG: [19000, 22000, 15000],
      '5KGPROFIL': [17000, 20000, 13500], WAWAN: [12000, 14000, 9500], TUTUPAG75: [15000, 18000, 11000], LBR1CM: [4500, 5500, 3200],
      LBR2CM: [8500, 10000, 6200], LBR3CM: [12500, 14500, 9300], LBR4CM: [16500, 19000, 12400], LBR5CM: [20500, 23500, 15500], LBR7CM: [28500, 32500, 21700],
      LBR8CM: [32500, 37000, 24800], LBR10CM: [40500, 46000, 31000], LBR50CM: [195000, 215000, 155000] };
    DOCU_PRODUK.forEach((p) => {
      const h = HARGA[p[0]] || [10000, 12000, 8000];
      H('saveBarang', { sku: p[0], cabang: 'SEMUA', nama: p[1], kategori: p[2], ukuran: p[3], satuan: p[4], kolomBuku: p[5],
        minStok: p[2] === 'Gabus' ? 25 : 40, batasAman: p[2] === 'Gabus' ? 90 : 140, hargaGrosir: h[0], hargaEceran: h[1], hpp: h[2] });
    });
    H('saveNotif', { aktif: true, provider: 'fonnte', nomor: '081200000000', batasBesar: 5000000 });
    H('aturKasKecil', { cabang: 'SEMUA', plafon: 3000000, minimum: 500000 });
    const SUP = ['CV Sumber Gabus', 'PT Styro Makmur', 'UD Foam Jaya', 'CV Borneo Packindo'];
    DOCU_CABANG.forEach((c) => DOCU_PRODUK.forEach((p) => H('barangMasuk', { cabang: c, sku: p[0], qty: p[2] === 'Gabus' ? ri(120, 260) : ri(160, 340),
      supplier: pick(SUP), faktur: 'FK-' + ri(1000, 9999), hargaBeli: (HARGA[p[0]] || [0, 0, 8000])[2], bayar: 'Belum Dibayar' })));
    DOCU_CABANG.forEach((c) => { H('uangMasuk', { cabang: c, jenis: 'Tambahan Modal', nominal: 5000000, sumber: 'Kas Laci', keterangan: 'Modal awal kas laci' }); H('uangMasuk', { cabang: c, jenis: 'Tambahan Modal', nominal: 25000000, sumber: 'Rekening/QRIS', keterangan: 'Modal awal rekening' }); });
    const KAR = { Berau: [['Rian', 'Kurir & Gudang'], ['Siti', 'Kasir']], Tarakan: [['Andi', 'Gudang'], ['Dewi', 'Kasir']],
      Samarinda: [['Fajar', 'Sopir'], ['Nita', 'Kasir']], Palu: [['Yusuf', 'Gudang'], ['Rahma', 'Kasir']] };
    const karId = {};
    DOCU_CABANG.forEach((c) => { karId[c] = KAR[c].map((k, i) => H('saveKaryawan', { cabang: c, nama: k[0], jabatan: k[1], wa: '0812' + ri(10000000, 99999999),
      skema: i === 0 ? 'Mingguan' : 'Bulanan', gajiPokok: i === 0 ? 900000 : 3200000, tunjangan: i === 0 ? 150000 : 400000, lemburPerJam: 20000,
      maksKasbon: i === 0 ? 600000 : 1500000, rekening: 'BRI ' + ri(1000, 9999) + '-xx' }).karyawan.id); });
    const PEL = ['Toko Berkah', 'UD Sinar Laut', 'CV Mitra Ikan', 'Pak Budi', 'Bu Rina', 'Toko Makmur Jaya', 'Kapal Pak Hasan', 'RM Seafood Bahari',
      'Pengepul Ikan Haji Darto', 'Toko Sumber Rezeki', 'Pak Udin Nelayan', 'Koperasi Nelayan Maju'];
    const LARIS = ['AG150', 'AG120', '75TS1', '75PS1', '50S1', '35S1', '30K', 'TANGGUNG', 'WAWAN', 'LBR2CM', 'LBR3CM', 'LBR5CM'];
    for (let d = 15; d >= 0; d--) {
      this.clock = now - d * DAY - 10 * 3600000; segarkanSesi();
      DOCU_CABANG.forEach((c, ci) => {
        const sid = admin[c];
        const nSales = d === 0 ? ri(3, 5) : ri(3, 7) + (ci === 1 ? 1 : 0);
        for (let i = 0; i < nSales; i++) {
          this.clock = now - d * DAY - ri(1, 9) * 3600000 - ri(0, 59) * 60000;
          const items = []; const n = ri(1, 3);
          for (let j = 0; j < n; j++) { const sku = R() < 0.75 ? pick(LARIS) : pick(DOCU_PRODUK)[0]; if (!items.find((x) => x.sku === sku)) items.push({ sku: sku, qty: sku.indexOf('LBR') === 0 ? ri(5, 40) : ri(2, 22), tier: R() < 0.55 ? 'Grosir' : 'Eceran' }); }
          const r = R(), metode = r < 0.58 ? 'Tunai' : r < 0.73 ? 'Transfer' : r < 0.85 ? 'QRIS' : 'Kredit';
          const nama = metode === 'Kredit' || R() < 0.7 ? pick(PEL) : '';
          call(R() < 0.85 ? sid : own.sid, 'penjualan', { cabang: c, items: items, metode: metode, pemesan: { nama: nama, wa: nama ? '0813' + ri(10000000, 99999999) : '', catatan: R() < 0.3 ? 'Ambil sore' : '' },
            diskon: R() < 0.2 ? 5000 : 0, jatuhTempo: addDays(waktu(480, new Date(this.clock)).ymd, ri(7, 30)) });
        }
        const nEx = ri(1, 2);
        for (let i = 0; i < nEx; i++) {
          this.clock = now - d * DAY - ri(1, 8) * 3600000;
          const kat = pick(DOCU_KATEGORI_PENGELUARAN);
          const ket = { 'Ongkir/Ekspedisi & BBM': 'BBM pickup antar', 'Plastik & Lakban Packing': 'Lakban & plastik', 'Konsumsi & Air Minum': 'Galon & makan siang',
            'Listrik/Air/Internet': 'Token listrik', 'Perawatan Toko': 'Sapu & perbaikan rak', 'Lain-lain': 'Fotokopi nota' }[kat];
          call(sid, 'pengeluaran', { cabang: c, kategori: kat, nominal: pick([15000, 25000, 35000, 45000, 50000, 75000, 100000, 150000]), sumber: R() < 0.8 ? 'Kas Laci' : 'Rekening/QRIS', keterangan: ket });
        }
        if (R() < 0.25) { this.clock = now - d * DAY - ri(1, 8) * 3600000; call(own.sid, 'kasbon', { karyawanId: pick(karId[c]), nominal: pick([50000, 100000, 150000]), alasan: pick(['Keperluan keluarga', 'Berobat', 'Bayar kos']), sumber: 'Kas Laci' }); }
        if (R() < 0.6) {
          const open = (this.db.Piutang || []).filter((p) => p.cabang === c && ['Belum Lunas', 'Dicicil'].indexOf(p.status) >= 0);
          if (open.length) { const pi = pick(open); this.clock = now - d * DAY - ri(1, 6) * 3600000; call(R() < 0.5 ? sid : own.sid, 'cicilan', { piutangId: pi.id, nominal: Math.min(pi.sisa, Math.ceil(pi.sisa / 2 / 1000) * 1000), sumber: 'Kas Laci' }); }
        }
        if (d % 5 === 2) { this.clock = now - d * DAY - 2 * 3600000; call(own.sid, 'uangKeluar', { cabang: c, jenis: 'Bayar Supplier / Kulakan', nominal: pick([1500000, 2250000, 3000000]), sumber: 'Rekening/QRIS', keterangan: 'Pelunasan faktur ' + pick(SUP) }); }
        if (d === 3) { this.clock = now - d * DAY - 4 * 3600000; karId[c].forEach((id) => call(own.sid, 'prosesGaji', { karyawanId: id, periode: 'Nov 2026', jamLembur: ri(0, 8), bonus: pick([0, 50000, 100000]), potongKasbon: '', sumber: 'Rekening/QRIS' })); }
        if (d === 9) { this.clock = now - d * DAY - 3 * 3600000; call(own.sid, 'uangMasuk', { cabang: c, jenis: 'Tambahan Modal', nominal: 2000000, sumber: 'Kas Laci', keterangan: 'Modal kas laci' }); }
        if (d > 0) {
          this.clock = now - d * DAY - 20 * 60000;
          const kk = call(sid, 'kasKecil', { cabang: c });
          if (kk && kk.total > 3000000) call(sid, 'transferKas', { cabang: c, arah: 'setor', nominal: Math.floor((kk.total - 2000000) / 100000) * 100000, keterangan: 'Setor harian ke rekening' });
        }
        (this.db.Barang || []).filter((b) => b.cabang === c && b.stok < b.minStok && LARIS.indexOf(b.sku) >= 0 && R() < 0.4 && d > 2).forEach((b) => {
          this.clock = now - d * DAY - 9 * 3600000;
          call(own.sid, 'barangMasuk', { cabang: c, sku: b.sku, qty: ri(60, 120), supplier: pick(SUP), faktur: 'FK-' + ri(1000, 9999), hargaBeli: b.hpp, bayar: 'Belum Dibayar' });
        });
      });
    }
    this.clock = now - 2 * 3600000; segarkanSesi();
    const b = (this.db.Barang || []).find((x) => x.cabang === 'Berau' && x.sku === 'WAWAN'); if (b) b.stok = 0;
    const b2 = (this.db.Barang || []).find((x) => x.cabang === 'Berau' && x.sku === '50NW'); if (b2) b2.stok = 9;
    call(admin.Berau, 'kasbon', { karyawanId: karId.Berau[0], nominal: 100000, alasan: 'Uang bensin pulang kampung', sumber: 'Kas Laci' });
    // v1.1: kredit DP + cicilan, pesanan, barang rusak, kas kecil
    this.clock = now - 5 * 3600000;
    call(admin.Berau, 'penjualan', { cabang: 'Berau', items: [{ sku: 'AG150', qty: 15, tier: 'Grosir' }, { sku: 'AG120', qty: 10, tier: 'Grosir' }], metode: 'Kredit', dp: 1000000, sumberDp: 'Kas Laci', termin: 3, interval: 'mingguan', pemesan: { nama: 'Koperasi Nelayan Maju', wa: '081377712345' } });
    this.clock = now - 4 * 3600000;
    call(admin.Berau, 'buatPesanan', { cabang: 'Berau', items: [{ sku: 'AG150', qty: 25, tier: 'Grosir' }, { sku: 'LBR5CM', qty: 40, tier: 'Grosir' }], pemesan: { nama: 'CV Mitra Ikan', wa: '081255566677', catatan: 'Kirim ke gudang pelabuhan' }, jadwalAmbil: addDays(waktu(480).ymd, 1) + 'T08:00', dp: 1500000, sumberDp: 'Rekening/QRIS' });
    call(admin.Berau, 'buatPesanan', { cabang: 'Berau', items: [{ sku: '50S1', qty: 30, tier: 'Eceran' }], pemesan: { nama: 'Bu Rina', wa: '081299988877' }, jadwalAmbil: waktu(480).ymd + 'T17:00', dp: 0 });
    call(admin.Tarakan, 'buatPesanan', { cabang: 'Tarakan', items: [{ sku: 'AG120', qty: 20, tier: 'Grosir' }], pemesan: { nama: 'Kapal Pak Hasan' }, jadwalAmbil: addDays(waktu(480).ymd, 2) + 'T07:00', dp: 500000, sumberDp: 'Kas Laci' });
    const pes = (this.db.Pesanan || []).find((x) => x.nama === 'Bu Rina'); if (pes) call(admin.Berau, 'ubahStatusPesanan', { id: pes.id, status: 'Siap Diambil' });
    call(admin.Berau, 'barangRusak', { cabang: 'Berau', sku: '35S2', qty: 3, penyebab: 'Pecah saat bongkar muat', keterangan: 'Sudut retak' });
    call(admin.Samarinda, 'barangRusak', { cabang: 'Samarinda', sku: 'LBR2CM', qty: 6, penyebab: 'Rusak di gudang' });
    this.clock = now - 3 * 3600000;
    const kb = call(admin.Berau, 'kasKecil', { cabang: 'Berau' });
    if (kb) call(admin.Berau, 'opnameKas', { cabang: 'Berau', fisik: kb.total - 15000, rincian: {}, keterangan: 'Uang receh kurang' });
    this.clock = now - 40 * 60000;
    call(admin.Berau, 'penjualan', { cabang: 'Berau', items: [{ sku: 'AG150', qty: 30, tier: 'Grosir' }, { sku: '75TS1', qty: 20, tier: 'Grosir' }], metode: 'Transfer', pemesan: { nama: 'Toko Berkah', wa: '081345678901', catatan: 'Diambil jam 5 sore' } });
    this.clock = now - 25 * 60000;
    call(admin.Berau, 'pengeluaran', { cabang: 'Berau', kategori: 'Plastik & Lakban Packing', nominal: 45000, sumber: 'Kas Laci', keterangan: 'Lakban & Plastik' });
    this.clock = null; E.actions.listToken.fn(null, {});
    this.db.Sesi = []; this.dirty = true;
  }
}

/* ==========================================================================
 * API: server Apps Script (laptop & HP) atau backend demo
 * ========================================================================== */
class Api {
  constructor(plugin) { this.p = plugin; }
  device() {
    const st = this.p.settings;
    const ua = navigator.userAgent || '';
    const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : '';
    return { id: st.deviceId, nama: st.deviceNama || ((Platform.isMobile ? 'HP' : 'Laptop') + (os ? ' ' + os : '')), platform: (Platform.isMobile ? 'HP' : 'Laptop') + (os ? ' · ' + os : '') + ' · Obsidian', k: this.p.kunciDev };
  }
  async raw(action, payload, sid) {
    const st = this.p.settings;
    if (st.demo) {
      this.p.demo.ensure();
      const r = this.p.demo.engine.handle(action, payload || {}, sid, { device: this.device(), versi: this.p.manifest.version });
      await this.p.demo.persist();
      if (r && r.versi) this.p.versiServer = r.versi;
      return r;
    }
    const url = this.p.serverUrl();
    if (!url) throw new DocUError('CONFIG', 'Server belum dihubungkan. Masukkan kode koneksi / URL dari Owner.');
    let resp;
    try {
      resp = await requestUrl({ url: url, method: 'POST', contentType: 'text/plain;charset=utf-8',
        body: JSON.stringify({ action: action, payload: payload || {}, sid: sid, device: this.device(), versi: this.p.manifest.version, muat: this.p.cabMuat || undefined }), throw: false });
    } catch (e) { throw new DocUError('NETWORK', 'Tidak dapat terhubung ke server (' + (e.message || e) + ').'); }
    if (resp.status >= 400) throw new DocUError(resp.status >= 500 ? 'NETWORK' : 'HTTP', 'Server membalas HTTP ' + resp.status + '. Periksa URL Web App.');
    let r;
    try { r = JSON.parse(resp.text); }
    catch (e) { throw new DocUError('HTTP', 'Balasan server bukan JSON. Pastikan Web App di-deploy dengan akses "Anyone" dan URL berakhiran /exec.'); }
    if (r && r.ok && r.muat) this.p.muatBaru = { cabang: r.muat.cabang, isi: r.muat.isi, t: Date.now() };
    this.p.versiServer = (r && r.versi) || (r && r.data && r.data.versi && action === 'ping' ? r.data.versi : this.p.versiServer || '1.1.0');
    return r;
  }
  async call(action, payload) {
    const r = await this.raw(action, payload, this.p.settings.session && this.p.settings.session.sid);
    if (!r.ok) {
      if (r.code === 'AUTH') this.p.forceLogout(r.message);
      throw new DocUError(r.code, r.message);
    }
    return r.data;
  }
  async write(action, payload, label) {
    /* v1.2: kode unik per transaksi → server menolak pencatatan ganda saat antrean dikirim ulang */
    payload = Object.assign({}, payload || {});
    if (!payload._opId) payload._opId = 'OP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 10).toUpperCase();
    try { return await this.call(action, payload); }
    catch (e) {
      if (e.code === 'NETWORK' && !this.p.settings.demo && ['penjualan', 'pengeluaran', 'barangMasuk', 'uangMasuk', 'uangKeluar', 'kasbon', 'cicilan', 'buatPesanan', 'barangRusak', 'transferKas'].indexOf(action) >= 0) {
        this.p.settings.antrean.push({ action: action, payload: payload, label: label || action, waktu: new Date().toISOString() });
        await this.p.saveSettings();
        new Notice('📶 Offline — "' + (label || action) + '" disimpan di antrean dan dikirim otomatis saat online.', 7000);
        this.p.refreshViews(false);
        return { antre: true };
      }
      throw e;
    }
  }
  async kirimAntrean() {
    const q = this.p.settings.antrean;
    if (!q.length || !this.p.settings.session) return 0;
    const ops = q.slice();
    const res = await this.call('batch', { ops: ops });
    const gagal = [], gagalRinci = [];
    res.forEach((r, i) => { if (!r.ok) { gagal.push(ops[i].label + ': ' + r.message); gagalRinci.push({ label: ops[i].label, waktu: ops[i].waktu, pesan: r.message }); } });
    this.p.settings.antrean = this.p.settings.antrean.slice(ops.length);
    if (gagalRinci.length) this.p.settings.antreanGagal = (this.p.settings.antreanGagal || []).concat(gagalRinci).slice(-50);
    await this.p.saveSettings();
    new Notice('Antrean offline terkirim: ' + (ops.length - gagal.length) + ' berhasil' + (gagal.length ? ', ' + gagal.length + ' gagal\n' + gagal.join('\n') : ''), 8000);
    return ops.length;
  }
}

/* ==========================================================================
 * Modal formulir generik
 * ========================================================================== */
class DocModal extends Modal {
  open() { OPEN_MODALS.add(this); super.open(); }
  close() { OPEN_MODALS.delete(this); super.close(); }
}
class FormModal extends DocModal {
  constructor(app, opt) { super(app); this.opt = opt; this.vals = Object.assign({}, opt.values || {}); this.inputs = {}; }
  onOpen() {
    const o = this.opt;
    this.modalEl.addClass('docu-modal');
    this.titleEl.empty();
    const t = this.titleEl.createDiv({ cls: 'docu-modal-title' });
    ic(t.createSpan({ cls: 'docu-modal-icon' }), o.icon || 'file-text');
    t.createSpan({ text: o.title });
    const c = this.contentEl; c.empty(); c.addClass('docu-form');
    if (o.intro) c.createDiv({ cls: 'docu-form-intro', text: o.intro });
    this.fieldsEl = c.createDiv({ cls: 'docu-form-grid' });
    o.fields.forEach((f) => this.field(f));
    this.extraEl = c.createDiv();
    if (o.extra) o.extra(this.extraEl, this);
    this.errEl = c.createDiv({ cls: 'docu-form-err' });
    const bar = c.createDiv({ cls: 'docu-form-actions' });
    bar.createEl('button', { text: 'Batal' }).onclick = () => this.close();
    this.btn = bar.createEl('button', { cls: 'mod-cta docu-btn-primary', text: o.submit || 'Simpan' });
    this.btn.onclick = () => this.submit();
    this.refreshVis();
  }
  field(f) {
    const row = this.fieldsEl.createDiv({ cls: 'docu-field' + (f.full ? ' is-full' : '') });
    row.dataset.key = f.key || '';
    f._row = row;
    if (f.type === 'info') { row.addClass('is-full'); row.createDiv({ cls: 'docu-field-info', text: f.text }); return; }
    const lab = row.createEl('label', { text: f.label + (f.required ? ' *' : '') });
    let el;
    const v = this.vals[f.key] !== undefined ? this.vals[f.key] : (f.default !== undefined ? f.default : '');
    this.vals[f.key] = v;
    const set = (val) => { this.vals[f.key] = val; if (f.onChange) f.onChange(val, this); this.refreshVis(); };
    if (f.type === 'select') {
      el = row.createEl('select', { cls: 'dropdown' });
      (typeof f.options === 'function' ? f.options(this) : f.options).forEach((op) => {
        const val = Array.isArray(op) ? op[0] : op, lb = Array.isArray(op) ? op[1] : op;
        const oe = el.createEl('option', { text: lb }); oe.value = val;
      });
      el.value = v; if (!el.value && el.options.length) { el.selectedIndex = 0; this.vals[f.key] = el.value; }
      el.onchange = () => set(el.value);
    } else if (f.type === 'pills') {
      el = row.createDiv({ cls: 'docu-pills' + (f.grid ? ' is-grid' : '') });
      const draw = () => {
        el.empty();
        f.options.forEach((op) => {
          const val = Array.isArray(op) ? op[0] : op, lb = Array.isArray(op) ? op[1] : op;
          const b = el.createEl('button', { cls: 'docu-pill' + (this.vals[f.key] === val ? ' is-active' : '') });
          if (f.icons && f.icons[val]) ic(b.createSpan({ cls: 'docu-pill-ic' }), f.icons[val]);
          b.createSpan({ text: lb });
          b.onclick = (e) => { e.preventDefault(); set(val); draw(); };
        });
      };
      if (!v && f.options.length) this.vals[f.key] = Array.isArray(f.options[0]) ? f.options[0][0] : f.options[0];
      draw();
    } else if (f.type === 'textarea') {
      el = row.createEl('textarea', { attr: { rows: 2, placeholder: f.placeholder || '' } }); el.value = v;
      el.oninput = () => set(el.value);
    } else if (f.type === 'money') {
      const w = row.createDiv({ cls: 'docu-money' }); w.createSpan({ text: 'Rp' });
      el = w.createEl('input', { type: 'text', attr: { inputmode: 'numeric', placeholder: f.placeholder || '0' } });
      el.value = v ? angka(v) : '';
      el.oninput = () => { const n = parseAngka(el.value); el.value = n ? angka(n) : ''; set(n); };
    } else if (f.type === 'file') {
      row.querySelector('label').remove();
      el = fotoPicker(row, f.label + (f.required ? ' *' : ''), (img) => set(img), { placeholder: f.placeholder || 'Ambil / pilih foto' });
    } else {
      el = row.createEl('input', { type: f.type || 'text', attr: { placeholder: f.placeholder || '' } });
      if (f.type === 'number') { el.setAttr('inputmode', 'numeric'); el.setAttr('min', '0'); }
      if (f.maxlength) el.setAttr('maxlength', String(f.maxlength));
      el.value = v;
      if (f.datalist) {
        const id = 'docu-dl-' + Math.random().toString(36).slice(2);
        const dl = row.createEl('datalist'); dl.id = id; el.setAttr('list', id);
        f.datalist.forEach((d) => { const op = dl.createEl('option'); op.value = d; });
      }
      el.oninput = () => set(f.type === 'number' ? Number(el.value) : el.value);
    }
    if (f.hint) row.createDiv({ cls: 'docu-field-hint', text: f.hint });
    this.inputs[f.key] = el;
  }
  setVal(key, val) { this.vals[key] = val; const el = this.inputs[key]; if (el && el.tagName !== 'DIV') el.value = (el.parentElement && el.parentElement.hasClass && el.parentElement.hasClass('docu-money')) ? (val ? angka(val) : '') : val; }
  refreshVis() { this.opt.fields.forEach((f) => { if (f._row && f.show) f._row.toggleClass('is-hidden', !f.show(this.vals)); }); if (this.opt.onUpdate) this.opt.onUpdate(this); }
  async submit() {
    this.errEl.setText('');
    for (const f of this.opt.fields) {
      if (f.required && (!f.show || f.show(this.vals)) && (this.vals[f.key] === '' || this.vals[f.key] === undefined || this.vals[f.key] === 0)) {
        this.errEl.setText(f.label + ' wajib diisi.'); return;
      }
    }
    this.btn.disabled = true; const t = this.btn.textContent; this.btn.setText('Menyimpan…');
    try { const ok = await this.opt.onSubmit(this.vals, this); if (ok !== false) this.close(); }
    catch (e) { this.errEl.setText(e.message || String(e)); }
    finally { this.btn.disabled = false; this.btn.setText(t); }
  }
}

class ConfirmModal extends DocModal {
  constructor(app, title, msg, okText, onOk, danger, withReason) { super(app); Object.assign(this, { t: title, m: msg, ok: okText, fn: onOk, danger: danger, withReason: withReason }); }
  onOpen() {
    this.modalEl.addClass('docu-modal');
    this.titleEl.setText(this.t);
    this.contentEl.createDiv({ cls: 'docu-form-intro', text: this.m });
    let reason = null;
    if (this.withReason) { reason = this.contentEl.createEl('input', { type: 'text', cls: 'docu-reason', attr: { placeholder: 'Alasan (wajib dicatat di jejak audit)' } }); }
    const bar = this.contentEl.createDiv({ cls: 'docu-form-actions' });
    bar.createEl('button', { text: 'Batal' }).onclick = () => this.close();
    const b = bar.createEl('button', { cls: this.danger ? 'mod-warning' : 'mod-cta docu-btn-primary', text: this.ok });
    b.onclick = async () => {
      if (reason && !reason.value.trim()) { reason.focus(); new Notice('Isi alasan terlebih dahulu'); return; }
      b.disabled = true;
      try { await this.fn(reason ? reason.value.trim() : undefined); this.close(); } catch (e) { new Notice(e.message, 6000); b.disabled = false; }
    };
  }
}

class TextModal extends DocModal {
  constructor(app, title, teks, actions) { super(app); this.t = title; this.x = teks; this.actions = actions || []; }
  onOpen() {
    this.modalEl.addClass('docu-modal');
    this.titleEl.setText(this.t);
    this.contentEl.createEl('pre', { cls: 'docu-slip', text: this.x.replace(/\*/g, '') });
    const bar = this.contentEl.createDiv({ cls: 'docu-form-actions' + (this.actions.length >= 3 ? ' is-wrap' : '') });
    this.actions.forEach((a) => { const b = bar.createEl('button', { cls: a.cta ? 'mod-cta docu-btn-primary' : '' }); ic(b.createSpan({ cls: 'docu-btn-ic' }), a.icon); b.createSpan({ text: a.text }); b.onclick = () => a.fn(this); });
    bar.createEl('button', { text: 'Tutup' }).onclick = () => this.close();
  }
}

/* ==========================================================================
 * Modal Kasir (Penjualan)
 * ========================================================================== */
class KasirModal extends DocModal {
  constructor(app, view, preset) { super(app); this.v = view; this.preset = preset || {}; }
  onOpen() {
    const v = this.v, d = v.s.data, owner = v.isOwner();
    this.cab = owner ? (v.s.cabang !== 'SEMUA' ? v.s.cabang : d.cabangList[0]) : d.user.cabang;
    this.mode = this.preset.mode === 'pesanan' ? 'pesanan' : 'jual';
    this.lines = this.preset.sku ? [{ sku: this.preset.sku, qty: 1, tier: 'Eceran', harga: null }] : [{ sku: '', qty: 1, tier: 'Eceran', harga: null }];
    this.metode = 'Tunai'; this.diskon = 0; this.pm = Object.assign({ nama: '', wa: '', catatan: '' }, this.preset.pemesan || {});
    const today = waktu(v.off()).ymd;
    this.dp = 0; this.sumberDp = 'Kas Laci'; this.skema = 'sekali'; this.termin = 2; this.interval = 'mingguan';
    this.jadwalAmbil = addDays(today, 1) + 'T09:00'; this.foto = null;
    /* v1.2: mode edit penjualan (Owner) / edit pesanan */
    const ed = this.preset.edit;
    if (ed && ed.jenis === 'penjualan') {
      const t = ed.t, dd = t.detail || {};
      this.edit = 'penjualan'; this.mode = 'jual'; this.cab = t.cabang; this.metode = t.metode; this.diskon = dd.diskon || 0;
      this.lines = (dd.lines || []).map((l) => ({ sku: l.sku, qty: l.qty, tier: l.tier || 'Eceran', harga: l.harga, ket: l.ket }));
      this.pm = Object.assign({ nama: '', wa: '', catatan: '' }, dd.pemesan || {}, { nama: (dd.pemesan && dd.pemesan.nama) || (t.ref === 'Pelanggan Umum' ? '' : t.ref) });
      this.asal = {}; this.lines.forEach((l) => { this.asal[l.sku] = (this.asal[l.sku] || 0) + Number(l.qty); });
    } else if (ed && ed.jenis === 'pesanan') {
      const x = ed.x, sub = x.items.reduce((a, l) => a + (Number(l.sub) || 0), 0);
      this.edit = 'pesanan'; this.mode = 'pesanan'; this.cab = x.cabang; this.diskon = Math.max(0, sub - x.total); this.dp = x.dp;
      this.lines = x.items.map((l) => ({ sku: l.sku, qty: l.qty, tier: l.tier || 'Eceran', harga: l.harga, ket: l.ket }));
      this.pm = { nama: x.nama, wa: x.wa || '', catatan: x.catatan || '' }; this.jadwalAmbil = String(x.jadwalAmbil || '').slice(0, 16);
    }
    if (!this.edit && this.v.simple() && !this.preset.sku && this.mode === 'jual') this.lines = [];
    this.modalEl.addClass('docu-modal', 'docu-kasir');
    this.draw();
  }
  barang() { return this.v.s.data.barang.filter((b) => b.cabang === this.cab); }
  harga(l) { const b = this.barang().find((x) => x.sku === l.sku); if (!b) return 0; return l.harga != null ? l.harga : (l.tier === 'Grosir' ? b.hargaGrosir : b.hargaEceran); }
  total() { const sub = this.lines.reduce((s, l) => s + this.harga(l) * (Number(l.qty) || 0), 0); return { sub: sub, tot: Math.max(0, sub - (this.diskon || 0)) }; }
  jadwal() {
    const t = this.total().tot, sisa = Math.max(0, t - (this.dp || 0)), n = Math.max(2, Math.min(24, Number(this.termin) || 2));
    const per = Math.floor(sisa / n / 100) * 100, out = []; let tot = 0; const start = waktu(this.v.off()).ymd;
    for (let i = 0; i < n; i++) {
      const nom = i === n - 1 ? sisa - tot : per; tot += nom;
      let tgl;
      if (this.interval === 'bulanan') { const p = start.split('-'); const x = new Date(Date.UTC(+p[0], +p[1] - 1 + i + 1, 1)); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(+p[2], last)); tgl = x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); }
      else tgl = addDays(start, ({ harian: 1, mingguan: 7, '2mingguan': 14 }[this.interval] || 30) * (i + 1));
      out.push({ ke: i + 1, tanggal: tgl, nominal: nom });
    }
    return out;
  }
  draw() {
    if (this.v.simple() && this.mode === 'jual' && !this.edit && !this.lengkap) return this.drawSederhana();
    this.modalEl.removeClass('docu-kasir-s');
    if (!this.lines.length) this.lines.push({ sku: '', qty: 1, tier: 'Eceran', harga: null });
    const c = this.contentEl; c.empty(); c.addClass('docu-form');
    const v = this.v, d = v.s.data, pesanan = this.mode === 'pesanan';
    this.titleEl.empty();
    const tt = this.titleEl.createDiv({ cls: 'docu-modal-title' }); ic(tt.createSpan({ cls: 'docu-modal-icon' }), this.edit ? 'pencil' : pesanan ? 'clipboard-list' : 'shopping-cart');
    tt.createSpan({ text: this.edit === 'penjualan' ? 'Edit Penjualan · ' + this.preset.edit.t.id : this.edit === 'pesanan' ? 'Edit Pesanan · ' + this.preset.edit.x.id : pesanan ? 'Pesanan Baru (Pre-order)' : 'Kasir Penjualan' });
    if (this.v.simple() && !this.edit) {
      const bk = c.createEl('a', { cls: 'docu-ks-back', text: '← Kembali ke kasir cepat' });
      bk.onclick = () => { this.lengkap = false; this.mode = 'jual'; this.lines = this.lines.filter((l) => l.sku); this.draw(); };
    }
    if (this.edit) {
      c.createDiv({ cls: 'docu-field-info', text: this.edit === 'penjualan' ? 'Cabang ' + this.cab + ' · Perubahan jumlah barang otomatis mengoreksi stok & buku stok. Sebelum/sesudah tercatat di jejak audit.' : 'Cabang ' + this.cab + ' · DP ' + rp(this.dp) + ' tidak berubah. Stok belum dipotong sampai pesanan diselesaikan.' });
    } else {
      const modeSeg = c.createDiv({ cls: 'docu-seg is-lg is-block' });
      [['jual', 'Jual sekarang'], ['pesanan', 'Pesanan / Pre-order']].forEach((m) => { const b = modeSeg.createEl('button', { text: m[1], cls: this.mode === m[0] ? 'is-active' : '' }); b.onclick = () => { this.mode = m[0]; this.draw(); }; });
    }
    if (v.isOwner() && !this.edit) {
      const r = c.createDiv({ cls: 'docu-field' }); r.createEl('label', { text: 'Cabang' });
      const sel = r.createEl('select', { cls: 'dropdown' }); (v.s.cabang === 'SEMUA' ? d.cabangList : [v.s.cabang]).forEach((x) => { const o = sel.createEl('option', { text: 'Cabang ' + x }); o.value = x; });
      sel.value = this.cab; sel.onchange = () => { this.cab = sel.value; this.lines = [{ sku: '', qty: 1, tier: 'Eceran', harga: null }]; this.draw(); };
    }
    const sec1 = c.createDiv({ cls: 'docu-section' });
    sec1.createDiv({ cls: 'docu-section-title', text: 'Nama Pemesanan' });
    const g = sec1.createDiv({ cls: 'docu-form-grid' });
    const wajibNama = pesanan || this.metode === 'Kredit';
    const f1 = g.createDiv({ cls: 'docu-field docu-rel' }); f1.createEl('label', { text: 'Nama pelanggan / toko / instansi' + (wajibNama ? ' *' : '') });
    const nm = f1.createEl('input', { type: 'text', attr: { placeholder: 'Ketik beberapa huruf…', autocomplete: 'off' } }); nm.value = this.pm.nama;
    const sug = f1.createDiv({ cls: 'docu-suggest' });
    const cekNm = v.infoNama(f1, () => this.cab, (x) => { this.pm.nama = x; nm.value = x; });
    const f2 = g.createDiv({ cls: 'docu-field' }); f2.createEl('label', { text: 'No. WhatsApp' });
    const wa = f2.createEl('input', { type: 'tel', attr: { placeholder: '08xx' } }); wa.value = this.pm.wa;
    const f3 = g.createDiv({ cls: 'docu-field is-full' }); f3.createEl('label', { text: 'Catatan pesanan (jadwal ambil / alamat kirim)' });
    const ct = f3.createEl('input', { type: 'text' }); ct.value = this.pm.catatan;
    wa.oninput = () => { this.pm.wa = wa.value; }; ct.oninput = () => { this.pm.catatan = ct.value; };
    nm.oninput = () => {
      this.pm.nama = nm.value; sug.empty(); cekNm(nm.value); const q = nm.value.trim().toLowerCase(); if (q.length < 1) return;
      d.pelanggan.filter((p) => p.nama.toLowerCase().indexOf(q) >= 0).slice(0, 6).forEach((p) => {
        const it = sug.createDiv({ cls: 'docu-suggest-item' }); it.createSpan({ cls: 'docu-suggest-name', text: p.nama }); it.createSpan({ cls: 'docu-muted', text: (p.wa || '') + ' · ' + p.jumlahTransaksi + 'x belanja' });
        it.onmousedown = (e) => { e.preventDefault(); this.pm = { nama: p.nama, wa: p.wa || '', catatan: p.catatan || '' }; nm.value = p.nama; wa.value = this.pm.wa; ct.value = this.pm.catatan; sug.empty(); cekNm(p.nama); };
      });
    };
    nm.onblur = () => setTimeout(() => sug.empty(), 150);

    const sec2 = c.createDiv({ cls: 'docu-section' });
    sec2.createDiv({ cls: 'docu-section-title', text: 'Barang' });
    const list = sec2.createDiv({ cls: 'docu-cart' });
    const totalEl = createDiv({ cls: 'docu-cart-total' });
    const redrawTotal = () => {
      const t = this.total(); totalEl.empty();
      const row = (a, b, cls) => { const r = totalEl.createDiv({ cls: 'docu-row' + (cls ? ' ' + cls : '') }); r.createSpan({ text: a }); r.createSpan({ text: b }); };
      row('Subtotal', rp(t.sub)); row('Diskon', '-' + rp(this.diskon || 0)); row(pesanan ? 'Total Pesanan' : 'Total Bayar', rp(t.tot), 'is-grand');
      if (pesanan || this.metode === 'Kredit') { row(pesanan ? (this.edit ? 'DP sudah dibayar' : 'DP dibayar sekarang') : 'DP / uang muka', rp(this.dp || 0)); row(pesanan ? 'Sisa saat diambil' : 'Sisa kredit', rp(Math.max(0, t.tot - (this.dp || 0))), 'is-sub'); }
      if (this.jadwalEl) this.drawJadwal();
    };
    this.redrawTotal = redrawTotal;
    this.lines.forEach((l, i) => {
      const row = list.createDiv({ cls: 'docu-cart-line' });
      const sel = row.createEl('select', { cls: 'dropdown docu-cart-item' });
      const o0 = sel.createEl('option', { text: '— pilih barang —' }); o0.value = '';
      ['Gabus', 'Lembaran'].forEach((kat) => {
        const og = sel.createEl('optgroup'); og.label = kat;
        this.barang().filter((b) => b.kategori === kat || (kat === 'Gabus' && ['Gabus', 'Lembaran'].indexOf(b.kategori) < 0)).forEach((b) => {
          const tersedia = b.stok - (b.dipesan || 0);
          const o = og.createEl('option', { text: b.nama + (b.ukuran ? ' (' + b.ukuran + ')' : '') + ' — stok ' + b.stok + (b.dipesan ? ' (dipesan ' + b.dipesan + ')' : '') }); o.value = b.sku;
          if (!pesanan && b.stok <= 0 && !(this.asal && this.asal[b.sku])) o.disabled = true; if (tersedia <= 0 && !pesanan) o.text += ' ⚠';
        });
      });
      sel.value = l.sku;
      sel.onchange = () => { l.sku = sel.value; l.harga = null; this.draw(); };
      const tier = row.createDiv({ cls: 'docu-seg' });
      ['Eceran', 'Grosir'].forEach((tx) => { const b = tier.createEl('button', { text: tx, cls: l.tier === tx ? 'is-active' : '' }); b.onclick = () => { l.tier = tx; l.harga = null; this.draw(); }; });
      const qty = row.createDiv({ cls: 'docu-stepper' });
      const minus = qty.createEl('button'); ic(minus, 'minus');
      const qi = qty.createEl('input', { type: 'number', attr: { inputmode: 'numeric', min: '1' } }); qi.value = l.qty;
      const plus = qty.createEl('button'); ic(plus, 'plus');
      const upd = () => { subEl.setText(rp(this.harga(l) * l.qty)); redrawTotal(); };
      minus.onclick = () => { l.qty = Math.max(1, (Number(l.qty) || 1) - 1); qi.value = l.qty; upd(); };
      plus.onclick = () => { l.qty = (Number(l.qty) || 0) + 1; qi.value = l.qty; upd(); };
      qi.oninput = () => { l.qty = Number(qi.value) || 0; upd(); };
      const hw = row.createDiv({ cls: 'docu-money docu-cart-price' }); hw.createSpan({ text: '@' });
      const hi = hw.createEl('input', { type: 'text', attr: { inputmode: 'numeric' } }); hi.value = angka(this.harga(l));
      hi.oninput = () => { const n = parseAngka(hi.value); hi.value = angka(n); l.harga = n; upd(); };
      const subEl = row.createDiv({ cls: 'docu-cart-sub', text: rp(this.harga(l) * l.qty) });
      const rm = row.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Hapus baris' } }); ic(rm, 'x');
      rm.onclick = () => { this.lines.splice(i, 1); if (!this.lines.length) this.lines.push({ sku: '', qty: 1, tier: 'Eceran', harga: null }); this.draw(); };
    });
    const add = sec2.createEl('button', { cls: 'docu-add-line' }); ic(add.createSpan(), 'plus'); add.createSpan({ text: 'Tambah barang' });
    add.onclick = () => { this.lines.push({ sku: '', qty: 1, tier: this.lines[this.lines.length - 1].tier, harga: null }); this.draw(); };

    this.jadwalEl = null;
    const sec3 = c.createDiv({ cls: 'docu-section' });
    const money = (parent, label, val, set) => { const f = parent.createDiv({ cls: 'docu-field' }); f.createEl('label', { text: label }); const w = f.createDiv({ cls: 'docu-money' }); w.createSpan({ text: 'Rp' }); const i = w.createEl('input', { type: 'text', attr: { inputmode: 'numeric', placeholder: '0' } }); i.value = val ? angka(val) : ''; i.oninput = () => { const n = parseAngka(i.value); i.value = n ? angka(n) : ''; set(n); redrawTotal(); }; return f; };
    const select = (parent, label, opts, val, set) => { const f = parent.createDiv({ cls: 'docu-field' }); f.createEl('label', { text: label }); const s2 = f.createEl('select', { cls: 'dropdown' }); opts.forEach((o) => { const e = s2.createEl('option', { text: Array.isArray(o) ? o[1] : o }); e.value = Array.isArray(o) ? o[0] : o; }); s2.value = val; s2.onchange = () => set(s2.value); return s2; };
    if (pesanan) {
      sec3.createDiv({ cls: 'docu-section-title', text: this.edit ? 'Jadwal & Diskon' : 'Jadwal & Uang Muka' });
      const g2 = sec3.createDiv({ cls: 'docu-form-grid' });
      const fj = g2.createDiv({ cls: 'docu-field' }); fj.createEl('label', { text: 'Jadwal ambil / kirim *' });
      const ji = fj.createEl('input', { type: 'datetime-local' }); ji.value = this.jadwalAmbil; ji.onchange = () => { this.jadwalAmbil = ji.value; };
      money(g2, 'Diskon', this.diskon, (n) => { this.diskon = n; });
      if (!this.edit) {
        money(g2, 'DP (uang muka)', this.dp, (n) => { this.dp = n; });
        select(g2, 'DP diterima di', SUMBER, this.sumberDp, (x) => { this.sumberDp = x; });
      }
      g2.createDiv({ cls: 'docu-field-info is-full', text: 'Stok belum dipotong sampai pesanan diselesaikan, tetapi tercatat sebagai "dipesan" di katalog stok.' });
    } else {
      sec3.createDiv({ cls: 'docu-section-title', text: 'Pembayaran' });
      const pills = sec3.createDiv({ cls: 'docu-pills is-grid4' });
      [['Tunai', 'banknote'], ['Transfer', 'circle-arrow-down'], ['QRIS', 'smartphone'], ['Kredit', 'credit-card']].filter((m) => !(this.edit && m[0] === 'Kredit')).forEach((m) => {
        const b = pills.createEl('button', { cls: 'docu-pill' + (this.metode === m[0] ? ' is-active' : '') }); ic(b.createSpan({ cls: 'docu-pill-ic' }), m[1]); b.createSpan({ text: m[0] });
        b.onclick = () => { this.metode = m[0]; this.draw(); };
      });
      const g2 = sec3.createDiv({ cls: 'docu-form-grid' });
      money(g2, 'Diskon', this.diskon, (n) => { this.diskon = n; });
      if (this.metode === 'Kredit') {
        money(g2, 'DP / uang muka (opsional)', this.dp, (n) => { this.dp = n; });
        select(g2, 'DP diterima di', SUMBER, this.sumberDp, (x) => { this.sumberDp = x; });
        select(g2, 'Skema pelunasan', [['sekali', 'Sekali bayar'], ['cicil', 'Dicicil beberapa kali']], this.skema, (x) => { this.skema = x; this.draw(); });
        if (this.skema !== 'sekali') {
          select(g2, 'Jumlah cicilan', [2, 3, 4, 5, 6, 8, 10, 12].map((n) => [String(n), n + 'x' + (n === 2 ? ' (bayar setengah-setengah)' : '')]), String(this.termin), (x) => { this.termin = Number(x); this.drawJadwal(); });
          select(g2, 'Jarak tiap cicilan', [['harian', 'Harian'], ['mingguan', 'Mingguan'], ['2mingguan', '2 minggu'], ['bulanan', 'Bulanan']], this.interval, (x) => { this.interval = x; this.drawJadwal(); });
          this.jadwalEl = g2.createDiv({ cls: 'docu-field is-full docu-jadwal' });
        }
      }
    }
    if (!(this.metode === 'Kredit' && this.skema === 'cicil') || pesanan) this.jadwalEl = null;
    if (!this.edit) {
      const fot = c.createDiv({ cls: 'docu-section' });
      const lbl = pesanan ? 'Foto bukti DP (opsional)' : ({ Tunai: 'Foto bukti pembayaran tunai (uang / nota)', Transfer: 'Foto bukti transfer', QRIS: 'Foto bukti QRIS', Kredit: 'Foto nota kredit / bukti DP' }[this.metode]) + (this.wajibFoto() ? ' *' : ' (opsional)');
      fotoPicker(fot, lbl, (img) => { this.foto = img; }, { value: this.foto, placeholder: 'Ambil / pilih foto bukti' });
    }
    c.appendChild(totalEl); redrawTotal(); if (this.jadwalEl) this.drawJadwal();
    this.errEl = c.createDiv({ cls: 'docu-form-err' });
    const bar = c.createDiv({ cls: 'docu-form-actions' });
    bar.createEl('button', { text: 'Batal' }).onclick = () => this.close();
    const btn = bar.createEl('button', { cls: 'mod-cta docu-btn-primary' }); ic(btn.createSpan({ cls: 'docu-btn-ic' }), 'check'); btn.createSpan({ text: this.edit ? 'Simpan Perubahan' : pesanan ? 'Simpan Pesanan' : 'Simpan Penjualan' });
    btn.onclick = () => this.simpan(btn);
  }

  /* v1.3: kasir cepat — ketuk barang, atur jumlah, pilih cara bayar, simpan */
  drawSederhana() {
    const c = this.contentEl; c.empty(); c.addClass('docu-form');
    this.modalEl.addClass('docu-kasir-s');
    const v = this.v, d = v.s.data;
    this.titleEl.empty();
    const tt = this.titleEl.createDiv({ cls: 'docu-modal-title' }); ic(tt.createSpan({ cls: 'docu-modal-icon' }), 'shopping-cart'); tt.createSpan({ text: 'Jual' });
    if (v.isOwner() && v.s.cabang === 'SEMUA') {
      const cs = c.createDiv({ cls: 'docu-seg is-block docu-ks-cab' });
      d.cabangList.forEach((x) => { const b = cs.createEl('button', { text: x, cls: this.cab === x ? 'is-active' : '' }); b.onclick = () => { if (x !== this.cab) { this.cab = x; this.lines = []; this.draw(); } }; });
    }
    const wrap = c.createDiv({ cls: 'docu-ks' });
    const kiri = wrap.createDiv({ cls: 'docu-ks-pilih' }), kanan = wrap.createDiv({ cls: 'docu-ks-kanan' });
    const cari = kiri.createDiv({ cls: 'docu-search is-ks' }); ic(cari.createSpan({ cls: 'docu-search-ic' }), 'search');
    const qi = cari.createEl('input', { type: 'search', attr: { placeholder: 'Cari barang…' } }); qi.value = this.q || '';
    this.kat = this.kat || 'Semua';
    const kat = kiri.createDiv({ cls: 'docu-seg is-block' });
    ['Semua', 'Gabus', 'Lembaran'].forEach((x) => { const b = kat.createEl('button', { text: x, cls: this.kat === x ? 'is-active' : '' }); b.onclick = () => { this.kat = x; kat.querySelectorAll('button').forEach((e) => e.toggleClass('is-active', e.textContent === x)); gambarBarang(); }; });
    const tiles = kiri.createDiv({ cls: 'docu-ks-tiles' });
    kanan.createDiv({ cls: 'docu-stitle', text: 'Keranjang' });
    const cart = kanan.createDiv({ cls: 'docu-ks-cart' });
    const qtyDi = (sku) => this.lines.filter((l) => l.sku === sku).reduce((a, l) => a + (Number(l.qty) || 0), 0);
    const gambarBarang = () => {
      tiles.empty();
      const q = (this.q || '').trim().toLowerCase();
      const list = this.barang().filter((b) => (this.kat === 'Semua' || b.kategori === this.kat || (this.kat === 'Gabus' && ['Gabus', 'Lembaran'].indexOf(b.kategori) < 0)) &&
        (!q || (b.nama + ' ' + (b.ukuran || '') + ' ' + b.sku).toLowerCase().indexOf(q) >= 0));
      if (!list.length) { tiles.createDiv({ cls: 'docu-muted docu-ks-kosong', text: 'Barang tidak ditemukan.' }); return; }
      list.forEach((b) => {
        const n = qtyDi(b.sku), habis = b.stok <= 0;
        const t = tiles.createEl('button', { cls: 'docu-ks-tile' + (habis ? ' is-off' : '') + (n ? ' is-in' : '') + ' is-' + (b.status || 'aman') });
        t.createDiv({ cls: 'docu-ks-tile-nama', text: b.nama });
        if (b.ukuran) t.createDiv({ cls: 'docu-ks-tile-uk', text: b.ukuran });
        t.createDiv({ cls: 'docu-ks-tile-harga', text: rp(b.hargaEceran) });
        t.createDiv({ cls: 'docu-ks-tile-stok', text: habis ? 'Habis' : 'Stok ' + b.stok + (b.dipesan ? ' · dipesan ' + b.dipesan : '') });
        if (n) t.createSpan({ cls: 'docu-ks-tile-n', text: String(n) });
        t.onclick = () => {
          if (habis) { new Notice(b.nama + ' stok habis'); return; }
          const l = this.lines.find((x) => x.sku === b.sku);
          if (l) { if (Number(l.qty) + 1 > b.stok) { new Notice('Stok ' + b.nama + ' tinggal ' + b.stok); return; } l.qty = Number(l.qty) + 1; }
          else this.lines.push({ sku: b.sku, qty: 1, tier: 'Eceran', harga: null });
          gambarBarang(); gambarKeranjang();
        };
      });
    };
    const gambarKeranjang = () => {
      cart.empty();
      if (!this.lines.length) { const e = cart.createDiv({ cls: 'docu-ks-kosong' }); ic(e.createDiv(), 'hand'); e.createDiv({ text: 'Ketuk barang di atas untuk menambahkan.' }); }
      this.lines.forEach((l, i) => {
        const b = this.barang().find((x) => x.sku === l.sku); if (!b) return;
        const r = cart.createDiv({ cls: 'docu-ks-line' });
        const info = r.createDiv({ cls: 'docu-ks-line-info' });
        info.createDiv({ cls: 'docu-strong', text: b.nama + (b.ukuran ? ' · ' + b.ukuran : '') });
        const sub = info.createDiv({ cls: 'docu-ks-line-sub' });
        const tier = sub.createEl('button', { cls: 'docu-chip is-small' + (l.tier === 'Grosir' ? ' is-active' : ''), text: l.tier });
        tier.onclick = () => { l.tier = l.tier === 'Grosir' ? 'Eceran' : 'Grosir'; l.harga = null; gambarKeranjang(); };
        const hw = sub.createDiv({ cls: 'docu-money is-mini' }); hw.createSpan({ text: '@' });
        const hi = hw.createEl('input', { type: 'text', attr: { inputmode: 'numeric', 'aria-label': 'Harga satuan' } }); hi.value = angka(this.harga(l));
        hi.oninput = () => { const n = parseAngka(hi.value); hi.value = angka(n); l.harga = n; subEl.setText(rp(this.harga(l) * l.qty)); gambarTotal(); };
        const st = r.createDiv({ cls: 'docu-stepper is-big' });
        const mn = st.createEl('button', { attr: { 'aria-label': 'Kurangi' } }); ic(mn, Number(l.qty) <= 1 ? 'trash-2' : 'minus');
        const qv = st.createEl('input', { type: 'number', attr: { inputmode: 'numeric', min: '1' } }); qv.value = l.qty;
        const pl = st.createEl('button', { attr: { 'aria-label': 'Tambah' } }); ic(pl, 'plus');
        const subEl = r.createDiv({ cls: 'docu-ks-line-tot', text: rp(this.harga(l) * l.qty) });
        mn.onclick = () => { if (Number(l.qty) <= 1) this.lines.splice(i, 1); else l.qty = Number(l.qty) - 1; gambarKeranjang(); gambarBarang(); };
        pl.onclick = () => { if (Number(l.qty) + 1 > b.stok) { new Notice('Stok ' + b.nama + ' tinggal ' + b.stok); return; } l.qty = Number(l.qty) + 1; gambarKeranjang(); gambarBarang(); };
        qv.onchange = () => { l.qty = Math.max(1, Math.min(b.stok, Number(qv.value) || 1)); gambarKeranjang(); gambarBarang(); };
      });
      gambarTotal();
    };
    qi.oninput = () => { this.q = qi.value; gambarBarang(); };
    const fNama = kanan.createDiv({ cls: 'docu-field' }); fNama.createEl('label', { text: 'Nama pembeli (boleh kosong)' });
    const nm = fNama.createEl('input', { type: 'text', attr: { placeholder: 'Pelanggan umum', list: 'docu-ks-pel', autocomplete: 'off' } }); nm.value = this.pm.nama;
    const dl = fNama.createEl('datalist', { attr: { id: 'docu-ks-pel' } }); d.pelanggan.slice(0, 200).forEach((p) => { const o = dl.createEl('option'); o.value = p.nama; });
    const isiNm = () => { this.pm.nama = nm.value; const p = d.pelanggan.find((x) => x.nama === nm.value); if (p) { this.pm.wa = p.wa || ''; } }, cekNm = this.v.infoNama(fNama, () => this.cab, (x) => { nm.value = x; isiNm(); });
    nm.oninput = () => { isiNm(); cekNm(nm.value); const p = fNama.querySelector('.dz-pita'); if (p) p.scrollIntoView({ block: 'nearest' }); }; cekNm(nm.value);
    kanan.createDiv({ cls: 'docu-stitle', text: 'Cara bayar' });
    const pills = kanan.createDiv({ cls: 'docu-ks-bayar' });
    [['Tunai', 'banknote'], ['Transfer', 'circle-arrow-down'], ['QRIS', 'smartphone']].forEach((m) => {
      const b = pills.createEl('button', { cls: 'docu-pill' + (this.metode === m[0] ? ' is-active' : '') }); ic(b.createSpan({ cls: 'docu-pill-ic' }), m[1]); b.createSpan({ text: m[0] });
      b.onclick = () => { this.metode = m[0]; this.draw(); };
    });
    if (this.metode === 'Kredit') this.metode = 'Tunai';
    if (['Transfer', 'QRIS'].indexOf(this.metode) >= 0) fotoPicker(kanan, 'Foto bukti ' + this.metode + (this.wajibFoto() ? ' *' : ' (opsional)'), (img) => { this.foto = img; }, { value: this.foto, placeholder: 'Ambil foto bukti' });
    const lain = kanan.createEl('a', { cls: 'docu-ks-lain', text: 'Kredit, diskon, pesanan & catatan →' });
    lain.onclick = () => { this.lengkap = true; this.draw(); };
    this.errEl = c.createDiv({ cls: 'docu-form-err' });
    const foot = c.createDiv({ cls: 'docu-ks-foot' });
    const totEl = foot.createDiv({ cls: 'docu-ks-total' });
    const btn = foot.createEl('button', { cls: 'mod-cta docu-btn-primary docu-ks-simpan' }); ic(btn.createSpan({ cls: 'docu-btn-ic' }), 'check'); btn.createSpan({ text: 'Simpan' });
    btn.onclick = () => this.simpan(btn);
    const gambarTotal = () => {
      const t = this.total(), n = this.lines.reduce((a, l) => a + (Number(l.qty) || 0), 0);
      totEl.empty(); totEl.createDiv({ cls: 'docu-ks-total-l', text: n ? n + ' barang' : 'Total' }); totEl.createDiv({ cls: 'docu-ks-total-v', text: rp(t.tot) });
      btn.disabled = !n;
    };
    gambarBarang(); gambarKeranjang();
  }
  wajibFoto() { return !this.edit && this.mode === 'jual' && this.v.p.settings.wajibFotoNonTunai && ['Transfer', 'QRIS'].indexOf(this.metode) >= 0; }
  drawJadwal() {
    if (!this.jadwalEl) return; const el = this.jadwalEl; el.empty();
    el.createEl('label', { text: 'Jadwal cicilan (otomatis)' });
    const tb = el.createEl('table', { cls: 'docu-table is-compact' });
    const h = tb.createEl('tr'); ['Ke', 'Jatuh tempo', 'Nominal'].forEach((x) => h.createEl('th', { text: x }));
    this.jadwal().forEach((j) => { const tr = tb.createEl('tr'); tr.createEl('td', { text: String(j.ke) }); tr.createEl('td', { text: fmtYmd(j.tanggal) }); tr.createEl('td', { text: rp(j.nominal) }); });
  }
  async simpan(btn) {
    const v = this.v, pesanan = this.mode === 'pesanan';
    const items = this.lines.filter((l) => l.sku && Number(l.qty) > 0).map((l) => ({ sku: l.sku, qty: Number(l.qty), tier: l.tier, harga: this.harga(l), ket: l.ket }));
    if (!items.length) { this.errEl.setText('Pilih minimal satu barang.'); return; }
    if ((pesanan || this.metode === 'Kredit') && !this.pm.nama.trim()) { this.errEl.setText('Nama Pemesanan wajib diisi.'); return; }
    if (this.wajibFoto() && !this.foto) { this.errEl.setText('Foto bukti pembayaran wajib untuk metode ' + this.metode + '.'); return; }
    const t = this.total();
    if ((this.dp || 0) > t.tot) { this.errEl.setText('DP melebihi total.'); return; }
    btn.disabled = true;
    try {
      if (this.edit === 'penjualan') {
        const r = await v.p.api.call('editPenjualan', { id: this.preset.edit.t.id, items: items, diskon: this.diskon, metode: this.metode, pemesan: this.pm, ambilStokPesanan: !!this.ambilStokPesanan });
        this.close(); new Notice('✅ Penjualan diperbarui: ' + rp(r.transaksi.nominal)); v.refresh(); if (v.s.screen === 'riwayat') v.loadRiwayat(); return;
      }
      if (this.edit === 'pesanan') {
        const r = await v.p.api.call('editPesanan', { id: this.preset.edit.x.id, items: items, diskon: this.diskon, pemesan: this.pm, jadwalAmbil: this.jadwalAmbil });
        this.close(); new Notice('✅ Pesanan diperbarui: ' + rp(r.pesanan.total) + (r.peringatan && r.peringatan.length ? '\n⚠ ' + r.peringatan.join('\n') : ''), 7000); v.refresh(); return;
      }
      const foto = await v.p.siapkanFoto(this.foto);
      if (pesanan) {
        const r = await v.p.api.write('buatPesanan', Object.assign({ cabang: this.cab, items: items, diskon: this.diskon, pemesan: this.pm, jadwalAmbil: this.jadwalAmbil, dp: this.dp, sumberDp: this.sumberDp }, foto), 'Pesanan ' + this.pm.nama);
        this.close();
        if (r && r.pesanan) { new Notice('📦 Pesanan tersimpan: ' + r.pesanan.nama + (r.peringatan && r.peringatan.length ? '\n⚠ ' + r.peringatan.join('\n') : ''), 7000); v.go('pesanan'); }
      } else {
        const p = Object.assign({ cabang: this.cab, items: items, metode: this.metode, diskon: this.diskon, pemesan: this.pm, ambilStokPesanan: !!this.ambilStokPesanan }, foto);
        if (this.metode === 'Kredit') Object.assign(p, { dp: this.dp, sumberDp: this.sumberDp, jatuhTempo: '', termin: this.skema === 'cicil' ? this.termin : 1, interval: this.interval });
        const res = await v.p.api.write('penjualan', p, 'Penjualan ' + (this.pm.nama || ''));
        this.close();
        if (res && res.transaksi) { new Notice('✅ Penjualan tersimpan: ' + rp(res.transaksi.nominal)); v.showNota(res.transaksi, res.piutang); }
      }
      v.refresh();
    } catch (e) {
      btn.disabled = false;
      /* v1.2: stok yang tersisa sudah dipesan pelanggan lain → minta konfirmasi */
      if (e.code === 'STOK_DIPESAN' && !this.ambilStokPesanan) {
        this.errEl.setText(e.message);
        new ConfirmModal(this.app, 'Pakai stok yang sudah dipesan?', e.message + '\n\nLanjutkan hanya jika pesanan tersebut akan dipenuhi dari kulakan berikutnya. Catatan ini ikut tersimpan di transaksi.', 'Tetap Jual', async () => {
          this.ambilStokPesanan = true; await this.simpan(btn);
        }).open();
        return;
      }
      this.errEl.setText(e.message);
    }
  }
}

/* ==========================================================================
 * VIEW UTAMA
 * ========================================================================== */
class DocUView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf); this.p = plugin;
    this.s = { screen: 'beranda', cabang: plugin.settings.cabangTerakhir || 'SEMUA', data: null, loading: false, err: null, q: '',
      stokFilter: 'semua', stokKat: 'Semua', riwayatF: { jenis: '', q: '', dari: '', sampai: '' }, riwayat: null,
      laporanF: { periode: 'harian', tanggal: '' }, laporan: null, kasbonTab: 'karyawan', kreditFilter: 'semua', tokens: null, users: null,
      audit: null, login: { mode: null, msg: '' }, stack: [] };
  }
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'DocUsaha'; }
  getIcon() { return 'store'; }
  off() { return Number(this.p.settings.tzOffset) || 480; }
  sess() { return this.p.settings.session; }
  isOwner() { return !!(this.sess() && this.sess().role === 'owner'); }
  hide() { return this.p.settings.sembunyikanNominal; }
  money(n) { return this.hide() ? 'Rp ••••••' : rp(n); }

  async onOpen() {
    this.root = this.contentEl.createDiv({ cls: 'docu-root' });
    this.contentEl.addClass('docu-host');
    this.applyTheme();
    const ro = new ResizeObserver(() => { const x = this.ukurLayar(); if (x.wide !== this.wide || x.tablet !== this.tablet) { this.wide = x.wide; this.tablet = x.tablet; this.render(); } });
    ro.observe(this.contentEl); this.register(() => ro.disconnect());
    const x0 = this.ukurLayar(); this.wide = x0.wide; this.tablet = x0.tablet;
    this.registerInterval(window.setInterval(() => this.tickClock(), 1000));
    this.render();
    if (this.sess()) this.refresh(true);
    this.resetAuto();
    this.p.aturLayarPenuh();
  }
  async onClose() { this.contentEl.empty(); window.setTimeout(() => this.p.aturLayarPenuh(), 50); }
  applyTheme() { if (this.root) this.root.toggleClass('docu-dark', this.p.settings.tema === 'ikuti' && document.body.hasClass('theme-dark')); }
  resetAuto() {
    if (this.autoTimer) window.clearInterval(this.autoTimer);
    const sec = Number(this.p.settings.refreshDetik) || 0;
    if (sec > 0) { this.autoTimer = window.setInterval(() => { if (this.sess() && !document.hidden) this.refresh(false, true); }, sec * 1000); this.registerInterval(this.autoTimer); }
  }
  tickClock() {
    if (!this.root) return;
    const w = waktu(this.off());
    this.root.querySelectorAll('.docu-live-jam').forEach((e) => { e.textContent = w.jam; });
    this.root.querySelectorAll('.docu-live-detik').forEach((e) => { e.textContent = ':' + w.detik; });
    this.root.querySelectorAll('.docu-live-tgl').forEach((e) => { e.textContent = w.hari + ', ' + w.tgl + ' ' + w.bulan + ' ' + w.tahun; });
  }

  /* ---------------- data ---------------- */
  async refresh(first, silent) {
    if (!this.sess()) return;
    if (!silent) { this.s.loading = true; this.renderStatus(); }
    try {
      if (this.p.settings.antrean.length && !this.p.settings.demo) { try { await this.p.api.kirimAntrean(); } catch (e) { /* tetap offline */ } }
      /* v1.5.1: balasan simpan sudah membawa data layar terbaru, jadi tidak perlu memanggil server lagi */
      const m = this.p.muatBaru, cab = this.s.cabang; this.p.muatBaru = null; this.p.cabMuat = cab;
      const d = m && m.cabang === cab && Date.now() - m.t < 4000 ? m.isi : await this.p.api.call('bootstrap', { cabang: cab });
      if (cab !== this.s.cabang) return; /* cabang sudah diganti saat menunggu */
      this.s.data = d; this.s.err = null; this.s.offline = false;
      if (!this.isOwner()) this.s.cabang = d.cabangAktif;
      if (first || !this.shell) this.render(); else if (!(silent && this.sedangKetik())) this.renderContent(true);
      if (!silent) this.loadScreenData(this.s.screen, false);
      if (this.isOwner() && d.ketCacat === false && !this.cacatJalan) this.rapikanCacat();
    } catch (e) {
      this.s.err = e.message; this.s.offline = e.code === 'NETWORK';
      if (!silent) new Notice('DocUsaha: ' + e.message, 6000);
      if (this.sess()) this.render();
    } finally { this.s.loading = false; this.renderStatus(); }
  }
  /* v1.6.2: sekali saja setelah server diperbarui; gagal = dicoba lagi saat plugin dibuka berikutnya */
  async rapikanCacat() {
    this.cacatJalan = true;
    try { const r = await this.p.api.call('rapikanCacat', {}); if (!r.jumlah) return; new Notice('Keterangan "rusak" pada ' + r.jumlah + ' penjualan diubah menjadi "cacat".', 8000); await this.refresh(false, true); if (this.s.lap && this.s.lap.d && !this.s.lap.isian) await this.muatLaporan(false); } catch (e) { /* tidak mengganggu pemakaian */ }
  }
  async loadRiwayat(lagi) {
    const f = this.s.riwayatF, lama = lagi && this.s.riwayat && !this.s.riwayat.err ? this.s.riwayat : null;
    try {
      const r = await this.p.api.call('riwayat', { cabang: this.s.cabang, jenis: f.jenis, q: f.q, dari: f.dari, sampai: f.sampai, offset: lama ? lama.transaksi.length : 0, limit: 300 });
      if (lama) r.transaksi = lama.transaksi.concat(r.transaksi);
      this.s.riwayat = r;
    } catch (e) { if (lama) new Notice(e.message); else this.s.riwayat = { transaksi: [], err: e.message }; }
    if (this.s.screen === 'riwayat') this.renderContent(!!lama);
  }
  async loadLaporan() {
    const f = this.s.laporanF;
    try { this.s.laporan = await this.p.api.call('laporan', { cabang: this.s.cabang, periode: f.periode, tanggal: f.tanggal || waktu(this.off()).ymd }); }
    catch (e) { this.s.laporan = { err: e.message }; }
    if (this.s.screen === 'laporan') this.renderContent();
  }
  go(screen, opt) {
    opt = opt || {};
    if (screen !== this.s.screen) this.s.stack.push(this.s.screen);
    this.s.screen = screen;
    Object.keys(opt).forEach((k) => { this.s[k] = opt[k]; });
    if (screen !== 'cari') { this.s.q = ''; this.root.querySelectorAll('.docu-search input').forEach((i) => { i.value = ''; }); }
    this.loadScreenData(screen, true);
    if (this.wide) { this.renderNav(); this.renderContent(); } else this.render();
    if (this.contentArea) this.contentArea.scrollTop = 0;
  }
  loadScreenData(screen, reset) {
    const today = waktu(this.off()).ymd;
    if (screen === 'riwayat') { if (reset) this.s.riwayat = null; this.loadRiwayat(); }
    if (screen === 'laporanharian') this.muatLaporan(false);
    if (screen === 'laporanlama') { this.loadX('daftarLaporan', 'lapLama', { cabang: this.lapCab() }); this.muatLama(); }
    if (screen === 'kreditlama') this.loadKredit();
    if (screen === 'dataawal' && !(this.s.awalX && this.s.awalX.v && this.s.awalX.cabang === this.lapCab())) this.loadX('getDataAwal', 'awalX', { cabang: this.lapCab() });
    if (screen === 'kredit') this.loadKredit();
    if (screen === 'laporan') { if (reset) this.s.laporan = null; this.loadLaporan(); }
    if (screen === 'token') this.loadOwner('listToken', 'tokens');
    if (screen === 'pengguna') this.loadOwner('listUser', 'users');
    if (screen === 'audit') this.loadOwner('listAudit', 'audit');
    if (screen === 'kaskecil') this.loadX('kasKecil', 'kas', { cabang: this.s.cabang });
    if (screen === 'rusak') this.loadX('daftarRusak', 'rusak', { cabang: this.s.cabang, bulan: this.s.rusakBulan || '' });
    if (screen === 'kulakan') this.loadX('saranKulakan', 'kulakan', { cabang: this.s.cabang, hari: this.s.kulakanHari || 14, cover: this.s.kulakanCover || 14, semua: !!this.s.kulakanSemua });
    if (screen === 'pengeluaran') this.loadX('riwayat', 'pengeluaranList', { cabang: this.s.cabang, jenis: 'PENGELUARAN', dari: today.slice(0, 8) + '01', limit: 500 });
    if (screen === 'pesanan' && this.s.pesananTab === 'riwayat') this.loadX('daftarPesanan', 'pesananRiwayat', { cabang: this.s.cabang, semua: true });
    if (screen === 'notifikasi') { this.loadOwner('getNotif', 'notifCfg'); this.loadX('listNotifikasi', 'notifLog', {}); }
    if (screen === 'perangkat') this.loadOwner('listPerangkat', 'perangkat');
    if (screen === 'scan' && this.isOwner() && !this.s.aiCfg) this.loadX('getAI', 'aiCfg', {});
  }
  reloadScreen() { this.loadScreenData(this.s.screen, false); }
  back() {
    const dari = this.s.screen, prev = this.s.stack.pop() || 'beranda'; this.s.screen = prev;
    if (dari === 'isianlap' && this.s.lap) this.s.lap.isian = null;
    if (prev === 'laporanlama' && !this.s.lamaD) this.loadScreenData(prev);
    if ((prev === 'laporanharian' && !(this.s.lap && this.s.lap.d)) || (prev === 'dataawal' && !this.s.awalX) || prev === 'kredit') this.loadScreenData(prev);
    this.render(); if (this.contentArea) this.contentArea.scrollTop = 0;
  }
  async loadX(action, key, payload) {
    this.s[key] = null;
    try { this.s[key] = await this.p.api.call(action, payload || {}); } catch (e) { this.s[key] = { err: e.message }; }
    if (this.contentArea) this.renderContent(true);
  }
  async loadKredit() {
    try { this.s.kreditX = await this.p.api.call('daftarPiutang', { cabang: this.s.cabang, semua: true }); } catch (e) { this.s.kreditX = { err: e.message }; }
    if (this.contentArea && ['kredit', 'kreditlama'].indexOf(this.s.screen) >= 0) this.renderContent(true);
  }
  async loadOwner(action, key) {
    this.s[key] = null;
    try { this.s[key] = await this.p.api.call(action, {}); } catch (e) { this.s[key] = { err: e.message }; }
    if (this.contentArea) this.renderContent();
  }
  async gantiCabang(c) {
    this.s.cabang = c; this.s.lap = null; this.s.kreditX = null; this.s.lapLama = null; this.s.awalX = null; this.s.lamaTgl = ''; this.s.lamaD = null; this.s.bayarK = null; this.p.settings.cabangTerakhir = c; await this.p.saveSettings();
    this.s.data = null; this.render(); await this.refresh(true);
  }
  chip(key) {
    const today = waktu(this.off()).ymd;
    const map = {
      semua: () => this.go('stok', { stokFilter: 'semua' }), menipis: () => this.go('stok', { stokFilter: 'menipis' }),
      terlaris: () => this.go('stok', { stokFilter: 'terlaris' }),
      pesanan: () => this.go('riwayat', { riwayatF: { jenis: 'PENJUALAN', q: '', dari: today, sampai: today } }),
      pengeluaran: () => this.go('riwayat', { riwayatF: { jenis: 'PENGELUARAN', q: '', dari: today, sampai: today } }),
      kasbon: () => this.go('kasbon', { kasbonTab: 'kasbon' }), jatuhtempo: () => this.go('kredit', { kreditFilter: 'belum' })
    };
    map[key]();
  }

  /* ---------------- render utama ---------------- */
  render() {
    if (!this.root) return;
    this.applyTheme();
    this.root.empty(); this.shell = null;
    this.root.toggleClass('is-wide', !!this.wide); this.root.toggleClass('is-mobile', !this.wide);
    this.root.toggleClass('is-simple', this.simple()); this.root.toggleClass('is-layar-penuh', document.body.hasClass('docu-layar-penuh')); this.root.toggleClass('is-tablet', !this.wide && !!this.tablet);
    if (!this.sess()) return this.renderLogin();
    if (this.p.locked && this.p.settings.pinAktif) return this.renderPin('unlock');
    if (this.p.setupPin || (this.p.butuhPin(this.s.data) && !this.p.settings.pinAktif)) return this.renderPin('setup');
    if (!this.s.data) {
      const l = this.root.createDiv({ cls: 'docu-splash' });
      this.logo(l, true);
      l.createDiv({ cls: 'docu-splash-msg', text: this.s.err ? this.s.err : 'Memuat data cabang…' });
      if (this.s.err) {
        const b = l.createEl('button', { cls: 'docu-btn-primary', text: 'Coba lagi' }); b.onclick = () => this.refresh(true);
        const o = l.createEl('button', { cls: 'docu-btn-ghost', text: 'Keluar' }); o.onclick = () => this.p.logout();
      } else l.createDiv({ cls: 'docu-spinner' });
      return;
    }
    this.shell = this.root.createDiv({ cls: 'docu-shell' });
    if (this.wide) {
      this.navEl = this.shell.createDiv({ cls: 'docu-sidebar' });
      const main = this.shell.createDiv({ cls: 'docu-main' });
      this.topEl = null;
      this.contentArea = main.createDiv({ cls: 'docu-content' });
      this.renderNav();
    } else {
      this.contentArea = this.shell.createDiv({ cls: 'docu-content' });
      this.bottomEl = this.shell.createDiv({ cls: 'docu-bottomnav' });
      this.renderBottom();
    }
    this.renderContent();
    this.tickClock();
  }
  renderStatus() {
    if (!this.root) return;
    this.root.querySelectorAll('.docu-sync').forEach((el) => {
      el.empty(); el.toggleClass('is-loading', !!this.s.loading); el.toggleClass('is-offline', !!this.s.offline);
      ic(el.createSpan(), this.s.offline ? 'wifi-off' : 'refresh-cw');
      const q = this.p.settings.antrean.length;
      el.createSpan({ text: this.s.loading ? 'Sinkron…' : this.s.offline ? 'Offline' + (q ? ' (' + q + ')' : '') : (this.p.settings.demo ? 'Demo' : 'Tersinkron') });
    });
  }
  logo(el, big) {
    const l = el.createDiv({ cls: 'docu-logo' + (big ? ' is-big' : '') });
    const m = l.createDiv({ cls: 'docu-logo-mark' }); m.createSpan({ text: 'D' }); m.createSpan({ cls: 'docu-logo-u', text: 'U' });
    const t = l.createDiv({ cls: 'docu-logo-text' }); t.createDiv({ cls: 'docu-logo-name', text: 'DocUsaha' }); t.createDiv({ cls: 'docu-logo-sub', text: 'Doc-U · Monitoring Usaha' });
    return l;
  }
  clock(el, cls) {
    const w = waktu(this.off());
    const c = el.createDiv({ cls: 'docu-clock ' + (cls || '') });
    const t = c.createDiv({ cls: 'docu-clock-time' });
    t.createSpan({ cls: 'docu-live-jam', text: w.jam }); t.createSpan({ cls: 'docu-live-detik', text: ':' + w.detik }); t.createSpan({ cls: 'docu-clock-zone', text: this.p.settings.zonaLabel });
    const dt = c.createDiv({ cls: 'docu-clock-date', attr: { 'aria-label': 'Buka kalender rekap' } });
    ic(dt.createSpan({ cls: 'docu-clock-cal' }), 'calendar'); dt.createSpan({ cls: 'docu-live-tgl', text: w.hari + ', ' + w.tgl + ' ' + w.bulan + ' ' + w.tahun });
    dt.onclick = () => this.kalender();
    return c;
  }
  searchBox(el) {
    const s = el.createDiv({ cls: 'docu-search' }); ic(s.createSpan({ cls: 'docu-search-ic' }), 'search');
    const i = s.createEl('input', { type: 'search', attr: { placeholder: 'Cari barang, ukuran, SKU, pemesan, karyawan, nota, supplier…' } });
    i.value = this.s.q;
    i.oninput = debounce(() => {
      this.s.q = i.value;
      if (i.value.trim()) { if (this.s.screen !== 'cari') { this.s.stack.push(this.s.screen); this.s.screen = 'cari'; } this.renderContent(); }
      else if (this.s.screen === 'cari') { this.s.screen = this.s.stack.pop() || 'beranda'; this.renderContent(); }
    }, 180);
    i.onkeydown = (e) => { if (e.key === 'Enter' && i.value.trim()) this.go('riwayat', { riwayatF: { jenis: '', q: i.value.trim(), dari: '', sampai: '' } }); };
    return s;
  }
  chips(el) {
    const c = el.createDiv({ cls: 'docu-chips' });
    CHIPS.forEach((ch) => {
      const active = (this.s.screen === 'stok' && this.s.stokFilter === ch[0]) || (this.s.screen === 'kredit' && ch[0] === 'jatuhtempo' && this.s.kreditFilter === 'belum');
      const b = c.createEl('button', { cls: 'docu-chip' + (active ? ' is-active' : ''), text: ch[1] });
      let badge = 0; const sm = this.s.data.summary;
      if (ch[0] === 'menipis') badge = sm.stokMenipis + sm.stokHabis; if (ch[0] === 'jatuhtempo') badge = sm.piutangJatuhTempo;
      if (ch[0] === 'kasbon') badge = sm.kasbonMenunggu;
      if (badge) b.createSpan({ cls: 'docu-chip-badge', text: String(badge) });
      b.onclick = () => this.chip(ch[0]);
    });
    return c;
  }
  cabangSelect(el) {
    const d = this.s.data;
    const w = el.createDiv({ cls: 'docu-cabang-select' }); ic(w.createSpan(), 'building-2');
    const sel = w.createEl('select');
    [['SEMUA', 'Semua Cabang (Gabungan)']].concat(d.cabangList.map((c) => [c, 'Cabang ' + c])).forEach((o) => { const e = sel.createEl('option', { text: o[1] }); e.value = o[0]; });
    sel.value = this.s.cabang; sel.onchange = () => this.gantiCabang(sel.value);
  }
  menuItems() {
    const own = this.isOwner(), sm = this.s.data.summary;
    const it = [
      ['laporanharian', 'Laporan Harian', 'file-text', 'green', () => this.bukaLaporan()],
      ['stok', 'Stok Barang', 'package', 'green', () => this.go('stok')],
      ['masuk', 'Barang Masuk', 'package-plus', 'blue', () => this.formBarangMasuk()],
      ['jual', 'Penjualan', 'shopping-cart', 'green', () => new KasirModal(this.app, this).open()],
      ['keluar', 'Pengeluaran Harian', 'receipt', 'orange', () => this.formPengeluaran()],
      ['kasbon', 'Gaji & Kasbon', 'hand-coins', 'purple', () => this.go('kasbon'), sm.kasbonMenunggu],
      ['umasuk', 'Uang Masuk', 'circle-arrow-down', 'teal', () => this.formUangMasuk()],
      ['ukeluar', 'Uang Keluar', 'circle-arrow-up', 'red', () => this.formUangKeluar()],
      ['kredit', 'Kredit (Piutang)', 'credit-card', 'teal', () => this.go('kredit'), sm.piutangJatuhTempo],
      ['pelanggan', 'Nama Pemesan', 'users', 'blue', () => this.go('pelanggan')],
      ['riwayat', 'Riwayat', 'history', 'gray', () => this.go('riwayat'), sm.mintaHapus],
      ['laporan', 'Laporan', 'chart-column', 'green', () => this.go('laporan')],
      ['pesanan', 'Pesanan (Pre-order)', 'clipboard-list', 'blue', () => this.go('pesanan'), sm.pesananHariIni],
      ['kaskecil', 'Kas Kecil (Laci)', 'piggy-bank', 'teal', () => this.go('kaskecil'), sm.kasKecil && sm.kasKecil.kurang ? '!' : 0],
      ['scan', 'Scan Laporan AI', 'scan-line', 'purple', () => this.go('scan')],
      ['rusak', 'Barang Rusak', 'package-x', 'red', () => this.go('rusak')],
      ['kulakan', 'Saran Kulakan', 'lightbulb', 'orange', () => this.go('kulakan')]
    ];
    if (own) it.push(['token', 'Token 1 Bulan', 'key-round', 'orange', () => this.go('token')]);
    return it;
  }
  navItems() {
    const sm = this.s.data.summary;
    const sec = [
      ['Operasional', [['beranda', 'Beranda', 'home'], ['laporanharian', 'Laporan Harian', 'file-text'], ['stok', 'Stok Barang', 'package'], ['pesanan', 'Pesanan (Pre-order)', 'clipboard-list', sm.pesananAktif],
        ['kaskecil', 'Kas Kecil (Laci)', 'piggy-bank', sm.kasKecil && sm.kasKecil.kurang ? '!' : 0], ['pengeluaran', 'Pengeluaran Harian', 'receipt'],
        ['kasbon', 'Gaji & Kasbon', 'hand-coins', sm.kasbonMenunggu], ['kredit', 'Kredit (Piutang)', 'credit-card', sm.piutangJatuhTempo],
        ['riwayat', 'Riwayat & Aktivitas', 'history', this.isOwner() ? sm.mintaHapus : 0], ['pelanggan', 'Nama Pemesan', 'users']]],
      ['Analisis & Alat', [['laporan', 'Laporan', 'chart-column'], ['kulakan', 'Saran Kulakan', 'lightbulb'], ['scan', 'Scan Laporan AI', 'scan-line'], ['rusak', 'Barang Rusak', 'package-x']]]
    ];
    if (this.isOwner()) sec.push(['Khusus Owner', [['token', 'Token 1 Bulan', 'key-round'], ['batas', 'Batas Stok', 'sliders-horizontal'], ['pengguna', 'Pengguna', 'user-plus'],
      ['perangkat', 'Perangkat & PIN', 'shield-check'], ['notifikasi', 'Notifikasi WA', 'bell-ring'], ['audit', 'Jejak Audit', 'shield']]]);
    return sec;
  }
  renderNav() {
    if (!this.navEl) return;
    const el = this.navEl, d = this.s.data, own = this.isOwner(), gul = el.scrollTop; el.empty(); setTimeout(() => { el.scrollTop = gul; }, 0);
    const head = el.createDiv({ cls: 'dz-merek' }); head.createDiv({ cls: 'dz-merek-j', text: 'DocUsaha' });
    if (own) {
      const w = head.createDiv({ cls: 'dz-merek-c' }), s = w.createEl('select', { attr: { 'aria-label': 'Pilih cabang' } }); [['SEMUA', 'Semua Cabang, Owner']].concat(d.cabangList.map((x) => [x, 'Cabang ' + x + ', Owner'])).forEach((o) => { s.createEl('option', { text: o[1] }).value = o[0]; }); s.value = this.s.cabang; s.onchange = () => this.gantiCabang(s.value); ic(w.createSpan(), 'chevron-down');
    } else head.createDiv({ cls: 'dz-merek-c', text: 'Cabang ' + d.user.cabang + ', Admin' });
    const sm = d.summary, induk = { laporanlama: 'laporanharian', dataawal: 'laporanharian', daftarbarang: 'laporanharian', isianlap: 'laporanharian', hitunglaci: 'laporanharian', kreditlama: 'kredit' }[this.s.screen] || this.s.screen;
    const nav = el.createDiv({ cls: 'dz-nav' }), item = (n) => { const b = nav.createEl('button', { cls: 'dz-nav-i' + (induk === n[0] ? ' is-on' : ''), attr: induk === n[0] ? { 'aria-current': 'page' } : {} }); b.createSpan({ text: n[1] }); if (n[2]) b.createSpan({ cls: 'dz-nav-n', text: String(n[2]) }); b.onclick = () => (n[0] === 'laporanharian' ? this.bukaLaporan() : this.go(n[0])); };
    [['beranda', 'Beranda'], ['laporanharian', 'Laporan Harian', d.laporan && own ? d.laporan.mintaUbah.length : 0], ['stok', 'Stok Barang'], ['pesanan', 'Pesanan', sm.pesananAktif], ['kaskecil', 'Kas Kecil (Laci)'], ['pengeluaran', 'Pengeluaran Harian'], ['kasbon', 'Gaji & Kasbon', sm.kasbonMenunggu], ['kredit', 'Kredit (Piutang)'], ['riwayat', 'Riwayat & Aktivitas', own ? sm.mintaHapus : 0], ['pelanggan', 'Nama Pemesan']].forEach(item);
    const lain = [['cari', 'Cari'], ['laporan', 'Laporan bulanan'], ['kulakan', 'Saran Kulakan'], ['rusak', 'Barang Rusak'], ['scan', 'Scan Laporan AI']].concat(own ? [['token', 'Token 1 Bulan'], ['batas', 'Batas Stok'], ['pengguna', 'Pengguna'], ['perangkat', 'Perangkat & PIN'], ['notifikasi', 'Notifikasi WA'], ['audit', 'Jejak Audit']] : []);
    const buka = this.s.navLain || lain.some((x) => x[0] === induk), t = nav.createEl('button', { cls: 'dz-nav-i', attr: { 'aria-expanded': String(!!buka) } }); t.createSpan({ text: 'Menu lainnya' }); ic(t.createSpan({ cls: 'dz-nav-p' }), buka ? 'chevron-up' : 'chevron-down'); t.onclick = () => { this.s.navLain = !buka; this.renderNav(); };
    if (buka) lain.forEach(item);
    const f = el.createDiv({ cls: 'dz-kakinav' }); const u = f.createDiv({ cls: 'docu-grow' }); u.createDiv({ cls: 'dz-tebal', text: d.user.nama }); const sy = u.createEl('button', { cls: 'docu-sync' }); sy.onclick = () => this.refresh();
    const mata = f.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Tampilkan atau sembunyikan angka' } }); ic(mata, this.hide() ? 'eye-off' : 'eye'); mata.onclick = async () => { this.p.settings.sembunyikanNominal = !this.hide(); await this.p.saveSettings(); this.render(); };
    const o = f.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Keluar' } }); ic(o, 'log-out'); o.onclick = () => this.p.logout();
  }
  renderTopbar() {
    const el = this.topEl; el.empty();
    const r = el.createDiv({ cls: 'docu-topbar-row' });
    this.searchBox(r);
    const sync = r.createEl('button', { cls: 'docu-sync' }); sync.onclick = () => this.refresh();
    const eye = r.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Tampilkan / sembunyikan nominal' } }); ic(eye, this.hide() ? 'eye-off' : 'eye');
    eye.onclick = async () => { this.p.settings.sembunyikanNominal = !this.hide(); await this.p.saveSettings(); this.render(); };
    const jual = r.createEl('button', { cls: 'docu-btn-primary docu-btn-kasir' }); ic(jual.createSpan({ cls: 'docu-btn-ic' }), 'shopping-cart'); jual.createSpan({ text: 'Kasir' });
    jual.onclick = () => new KasirModal(this.app, this).open();
    this.chips(el);
    this.renderStatus();
  }
  renderBottom() {
    const el = this.bottomEl; el.empty(); el.toggleClass('is-kaki', !!this.kaki);
    if (this.kaki) { this.kaki(el); return; }
    [['beranda', 'Beranda'], ['stok', 'Stok'], ['__kasir', this.simple() ? 'Jual' : 'Kasir'], ['riwayat', 'Riwayat'], ['menu', this.simple() ? 'Menu' : 'Lainnya']].forEach((n) => {
      const b = el.createEl('button', { cls: 'dz-bn' + (this.s.screen === n[0] ? ' is-on' : ''), text: n[1] });
      b.onclick = () => { if (n[0] === '__kasir') new KasirModal(this.app, this).open(); else { this.s.stack = []; this.go(n[0]); } };
    });
  }
  /* judul halaman; sub = teks kecil di bawah judul (atau fungsi yang menggambarnya) */
  appBar(c, title, actions, sub) {
    const subIsi = (el) => { if (typeof sub === 'function') sub(el); else el.setText(sub || (this.s.cabang === 'SEMUA' ? 'Semua cabang' : 'Cabang ' + this.s.cabang)); };
    if (this.wide) {
      const h = c.createDiv({ cls: 'dz-judul' }), t = h.createDiv(); t.createEl('h1', { text: title }); subIsi(t.createDiv({ cls: 'dz-sub' }));
      const a = h.createDiv({ cls: 'dz-aksi' }); if (actions) actions(a); return h;
    }
    const bar = c.createDiv({ cls: 'docu-appbar dz-appbar' });
    const bk = bar.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Kembali' } }); ic(bk, 'chevron-left'); bk.onclick = () => this.back();
    const t = bar.createDiv({ cls: 'docu-grow' }); t.createEl('h1', { text: title }); subIsi(t.createDiv({ cls: 'dz-sub' }));
    const a = bar.createDiv({ cls: 'docu-page-actions' }); if (actions) actions(a);
    if (typeof sub !== 'function') { const sync = bar.createEl('button', { cls: 'docu-sync is-compact' }); sync.onclick = () => this.refresh(); this.renderStatus(); } return bar;
  }
  btn(el, text, icon, fn, cls) { const b = el.createEl('button', { cls: cls || 'docu-btn' }); if (icon) ic(b.createSpan({ cls: 'docu-btn-ic' }), icon); if (text) b.createSpan({ text: text }); b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; }
  empty(el, text, icon) { const e = el.createDiv({ cls: 'docu-empty' }); ic(e.createDiv({ cls: 'docu-empty-ic' }), icon || 'info'); e.createDiv({ text: text }); return e; }
  renderContent() {
    const c = this.contentArea; if (!c) return;
    const st = c.scrollTop; c.empty(); this.kaki = null;
    /* layar dilebarkan saat mengisi di tampilan HP → kembali ke halaman laporan */
    if (this.wide && ['isianlap', 'hitunglaci'].indexOf(this.s.screen) >= 0) { this.s.screen = 'laporanharian'; if (this.s.lap && this.s.lap.isian && this.s.lap.isian.sek !== 'penjualan') this.s.lap.isian = null; }
    c.toggleClass('is-home', this.s.screen === 'beranda' && !this.wide);
    const fn = { beranda: this.scrBeranda, stok: this.scrStok, cari: this.scrCari, riwayat: this.scrRiwayat, kredit: this.scrKredit, laporanharian: this.scrLaporanHarian, laporanlama: this.scrLaporanLama, dataawal: this.scrDataAwal, isianlap: this.scrIsianLap, hitunglaci: this.scrHitungLaci, daftarbarang: this.scrDaftarBarang, kreditlama: this.scrKreditLama, kasbon: this.scrKasbon,
      pelanggan: this.scrPelanggan, laporan: this.scrLaporan, token: this.scrToken, pengguna: this.scrPengguna, audit: this.scrAudit, menu: this.scrMenu,
      pengeluaran: this.scrPengeluaran, kaskecil: this.scrKasKecil, pesanan: this.scrPesanan, rusak: this.scrRusak, kulakan: this.scrKulakan, scan: this.scrScan,
      batas: this.scrBatas, notifikasi: this.scrNotifikasi, perangkat: this.scrPerangkat }[this.s.screen] || this.scrBeranda;
    try { fn.call(this, c); } catch (e) { console.error(e); this.empty(c, 'Terjadi kesalahan tampilan: ' + e.message, 'triangle-alert'); }
    if (arguments[0]) c.scrollTop = st;
    if (this.wide) { this.renderNav(); if (this.topEl) { const chips = this.topEl.querySelector('.docu-chips'); if (chips) { chips.remove(); this.chips(this.topEl); } } }
    else if (this.bottomEl) this.renderBottom();
    this.renderStatus();
  }

  /* ---------------- LOGIN ---------------- */
  renderLogin() {
    const st = this.p.settings, L = this.s.login;
    const wrap = this.root.createDiv({ cls: 'docu-login' });
    const hero = wrap.createDiv({ cls: 'docu-login-hero' });
    this.logo(hero, true);
    this.clock(hero, 'is-hero');
    hero.createDiv({ cls: 'docu-login-tag', text: 'Stok · Penjualan · Pengeluaran · Gaji & Kasbon · Piutang · Multi-Cabang' });
    const card = wrap.createDiv({ cls: 'docu-login-card' });
    if (this.p.sesiTakTerbaca && !L.msg) { L.msg = 'Demi keamanan, sesi di perangkat ini tidak bisa dibuka (kunci perangkat berubah atau data disalin dari perangkat lain). Silakan login ulang.'; this.p.sesiTakTerbaca = false; }
    if (L.msg) { const m = card.createDiv({ cls: 'docu-alert is-warn' }); ic(m.createSpan(), 'triangle-alert'); m.createSpan({ text: L.msg }); }
    if (!st.demo && !this.p.serverUrl()) {
      card.createDiv({ cls: 'docu-login-title', text: 'Hubungkan ke Server DocUsaha' });
      card.createDiv({ cls: 'docu-muted', text: 'Tempel KODE KONEKSI dari Owner (diawali DOCU1-). Owner: saat pertama kali, tempel URL Web App Apps Script (berakhiran /exec). Alamat ini disimpan tersamar dan tidak ditampilkan lagi.' });
      const i = card.createEl('input', { type: 'password', cls: 'docu-input', attr: { placeholder: 'DOCU1-… atau https://script.google.com/…/exec', autocomplete: 'off' } });
      const err0 = card.createDiv({ cls: 'docu-form-err' });
      const b = card.createEl('button', { cls: 'docu-btn-primary is-block', text: 'Simpan & Hubungkan' });
      b.onclick = async () => {
        const url = urlDariKode(i.value);
        if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) { err0.setText('Kode / URL tidak valid. Minta kode koneksi terbaru dari Owner.'); return; }
        st.serverKode = kodeDariUrl(url); await this.p.saveSettings(); this.s.login = { mode: null, msg: '' }; this.render();
      };
      const dm = card.createEl('button', { cls: 'docu-btn-ghost is-block', text: 'Coba dulu dengan Mode Demo (data contoh)' });
      dm.onclick = async () => { st.demo = true; await this.p.saveSettings(); this.render(); };
      return;
    }
    if (L.mode === null) {
      card.createDiv({ cls: 'docu-muted', text: 'Menghubungkan ke server…' });
      this.p.api.raw('setupStatus', {}).then((r) => { this.s.login.mode = r.ok && !r.data.punyaOwner ? 'setup' : 'login'; this.s.login.kunci = r.ok && r.data.butuhKunci; if (!r.ok) this.s.login.msg = r.message; this.render(); })
        .catch((e) => { this.s.login.mode = 'login'; this.s.login.msg = e.message; this.render(); });
      return;
    }
    if (L.mode === 'setup') return this.renderSetup(card);
    card.createDiv({ cls: 'docu-login-title', text: 'Masuk ke Doc-U' });
    card.createDiv({ cls: 'docu-muted', text: 'Login 3 lapis: Username, Password, dan Token Bulanan 6 digit dari Owner.' });
    const f = {};
    const field = (label, icon, type, ph, extra) => {
      const w = card.createDiv({ cls: 'docu-login-field' }); w.createEl('label', { text: label });
      const iw = w.createDiv({ cls: 'docu-input-ic' }); ic(iw.createSpan(), icon);
      const i = iw.createEl('input', { type: type, attr: Object.assign({ placeholder: ph, autocomplete: 'off' }, extra || {}) });
      return i;
    };
    f.u = field('Username', 'user', 'text', 'mis. admin.berau', { autocapitalize: 'none' });
    f.p = field('Password', 'lock', 'password', '••••••••');
    f.t = field('Token Bulanan', 'key-round', 'text', 'XXXXXX', { maxlength: '6', autocapitalize: 'characters' });
    f.t.addClass('docu-token-input');
    f.t.oninput = () => { f.t.value = f.t.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    const err = card.createDiv({ cls: 'docu-form-err' });
    const b = card.createEl('button', { cls: 'docu-btn-primary is-block' }); ic(b.createSpan({ cls: 'docu-btn-ic' }), 'log-out'); b.createSpan({ text: 'Masuk' });
    const go = async () => {
      err.setText(''); b.disabled = true;
      try {
        const r = await this.p.api.raw('login', { username: f.u.value.trim(), password: f.p.value, token: f.t.value.trim() });
        if (!r.ok) throw new Error(r.message);
        st.session = r.data; st.cabangTerakhir = r.data.role === 'owner' ? (st.cabangTerakhir || 'SEMUA') : r.data.cabang;
        this.s.cabang = st.cabangTerakhir; this.s.screen = 'beranda'; this.s.data = null; this.s.login = { mode: 'login', msg: '' };
        await this.p.saveSettings(); this.render(); this.refresh(true);
        new Notice('Selamat datang, ' + r.data.nama + '. Token berlaku s/d ' + fmtYmd(r.data.berlakuSampai));
      } catch (e) { err.setText(e.message); } finally { b.disabled = false; }
    };
    b.onclick = go; [f.u, f.p, f.t].forEach((i) => { i.onkeydown = (e) => { if (e.key === 'Enter') go(); }; });
    if (st.demo) {
      const tk = this.p.demo.tokens();
      const box = card.createDiv({ cls: 'docu-demo-box' });
      box.createDiv({ cls: 'docu-demo-title', text: 'Mode Demo — klik untuk mengisi otomatis' });
      [['owner', 'owner123', tk.OWNER, 'Owner (semua cabang)'], ['admin.berau', 'admin123', tk.Berau, 'Admin Cabang Berau'], ['admin.tarakan', 'admin123', tk.Tarakan, 'Admin Cabang Tarakan']].forEach((a) => {
        const r = box.createDiv({ cls: 'docu-demo-row' }); r.createSpan({ text: a[3] }); r.createSpan({ cls: 'docu-demo-tok', text: a[0] + ' · ' + a[2] });
        r.onclick = () => { f.u.value = a[0]; f.p.value = a[1]; f.t.value = a[2] || ''; };
      });
    }
    const foot = card.createDiv({ cls: 'docu-login-foot' });
    foot.createSpan({ text: st.demo ? 'Mode Demo (data lokal)' : 'Server DocUsaha terhubung 🔒' });
    const set = foot.createEl('a', { text: 'Pengaturan' }); set.onclick = () => this.p.openSettings();
  }
  renderSetup(card) {
    card.createDiv({ cls: 'docu-login-title', text: 'Buat Akun Owner Pertama' });
    card.createDiv({ cls: 'docu-muted', text: 'Server terhubung dan belum memiliki Owner. Akun ini memegang akses penuh & mengelola token cabang.' });
    const mk = (label, type, ph) => { const w = card.createDiv({ cls: 'docu-login-field' }); w.createEl('label', { text: label }); const i = w.createEl('input', { type: type, cls: 'docu-input', attr: { placeholder: ph } }); return i; };
    const nama = mk('Nama Owner', 'text', 'mis. Pak Haji'), un = mk('Username', 'text', 'owner'), pw = mk('Password (min. 6)', 'password', ''), key = this.s.login.kunci ? mk('Kunci Setup (lihat log fungsi setup di Apps Script)', 'text', 'ABC123') : null;
    const err = card.createDiv({ cls: 'docu-form-err' });
    const b = card.createEl('button', { cls: 'docu-btn-primary is-block', text: 'Buat Owner & Generate Token' });
    b.onclick = async () => {
      b.disabled = true; err.setText('');
      try {
        const r = await this.p.api.raw('setupOwner', { nama: nama.value, username: un.value, password: pw.value, setupKey: key ? key.value.trim() : '' });
        if (!r.ok) throw new Error(r.message);
        const teks = r.data.tokens.map((t) => (t.scope === 'OWNER' ? 'OWNER (Anda)' : 'Cabang ' + t.scope) + ': ' + t.token).join('\n');
        new TextModal(this.app, 'Token bulan ini — simpan baik-baik', 'Token berlaku sampai akhir bulan.\n\n' + teks, [{ text: 'Salin', icon: 'copy', fn: () => salin(teks) }]).open();
        this.s.login = { mode: 'login', msg: 'Owner berhasil dibuat. Silakan login dengan token OWNER.' }; this.render();
      } catch (e) { err.setText(e.message); } finally { b.disabled = false; }
    };
  }

  /* ---------------- BERANDA ---------------- */
  statCards(el, compact) {
    const sm = this.s.data.summary, own = this.isOwner();
    const cards = [
      ['Omzet Hari Ini', sm.omzetHariIni, 'trending-up', 'green', sm.transaksiHariIni + ' transaksi' + (sm.pertumbuhanOmzet != null ? ' · ' + (sm.pertumbuhanOmzet >= 0 ? '▲ ' : '▼ ') + Math.abs(sm.pertumbuhanOmzet) + '% vs kemarin' : '')],
      ['Pengeluaran Hari Ini', sm.pengeluaranHariIni, 'receipt', 'orange', 'Beban operasional harian'],
      ['Kas Kecil (Laci)', sm.kasLaci, 'piggy-bank', sm.kasKecil && sm.kasKecil.kurang ? 'red' : 'teal', (sm.kasKecil ? 'Plafon ' + (this.hide() ? '••••' : rpPendek(sm.kasKecil.plafon)) + (sm.kasKecil.kurang ? ' · ⚠ di bawah minimum' : '') : '') + ' · Rek ' + (this.hide() ? '••••' : rpPendek(sm.rekening)), () => this.go('kaskecil')],
      ['Piutang Berjalan', sm.piutang, 'credit-card', 'blue', this.s.data.piutang.length + ' belum lunas · Kasbon ' + (this.hide() ? '••••' : rpPendek(sm.kasbonAktif))]
    ];
    if (own && sm.labaHariIni !== undefined) cards.push(['Estimasi Laba Hari Ini', sm.labaHariIni, 'circle-dollar-sign', 'green', 'Owner · Nilai aset stok ' + (this.hide() ? '••••' : rpPendek(sm.nilaiAset))]);
    const g = el.createDiv({ cls: 'docu-stats' + (compact ? ' is-compact' : '') });
    cards.forEach((k) => {
      const c = g.createDiv({ cls: 'docu-stat is-' + k[3] + (k[5] ? ' is-click' : '') });
      if (k[5]) c.onclick = k[5];
      const h = c.createDiv({ cls: 'docu-stat-head' }); ic(h.createSpan({ cls: 'docu-stat-ic' }), k[2]); h.createSpan({ text: k[0] });
      c.createDiv({ cls: 'docu-stat-val', text: this.money(k[1]) });
      c.createDiv({ cls: 'docu-stat-sub', text: k[4] });
    });
  }
  mobileHeader(c) {
    const d = this.s.data, sm = d.summary;
    const h = c.createDiv({ cls: 'docu-mhead' });
    const top = h.createDiv({ cls: 'docu-mhead-top' });
    this.logo(top);
    const sync = top.createEl('button', { cls: 'docu-sync is-compact is-light' }); sync.onclick = () => this.refresh();
    this.clock(h, 'is-mobile');
    if (this.isOwner()) this.cabangSelect(h);
    else { const cb = h.createDiv({ cls: 'docu-cabang-select is-static' }); ic(cb.createSpan(), 'building-2'); cb.createSpan({ text: 'Cabang ' + d.user.cabang + ' · ' + d.user.nama }); }
    this.searchBox(h);
    const card = h.createDiv({ cls: 'docu-mcard' });
    const row = card.createDiv({ cls: 'docu-mcard-row' });
    const left = row.createDiv(); left.createDiv({ cls: 'docu-mcard-label', text: 'Omzet hari ini' });
    left.createDiv({ cls: 'docu-mcard-val', text: this.money(sm.omzetHariIni) });
    const eye = row.createEl('button', { cls: 'docu-icon-btn' }); ic(eye, this.hide() ? 'eye-off' : 'eye');
    eye.onclick = async () => { this.p.settings.sembunyikanNominal = !this.hide(); await this.p.saveSettings(); this.renderContent(); };
    const g = card.createDiv({ cls: 'docu-mcard-grid' });
    [['Pengeluaran', sm.pengeluaranHariIni, 'is-orange', 'pengeluaran'], ['Kas Kecil', sm.kasLaci, sm.kasKecil && sm.kasKecil.kurang ? 'is-red' : '', 'kaskecil'], ['Piutang', sm.piutang, 'is-blue', 'kredit']].forEach((x) => {
      const it = g.createDiv({ cls: 'docu-mcard-mini ' + x[2] }); it.createDiv({ cls: 'docu-mcard-label', text: x[0] }); it.createDiv({ cls: 'docu-mcard-minival', text: this.hide() ? '••••' : rpPendek(x[1]) });
      it.onclick = () => this.go(x[3]);
    });
  }

  /* ==========================================================================
   * v1.3: TAMPILAN SEDERHANA — untuk HP & tablet
   * Otomatis di HP/tablet, bisa dipilih manual di Menu atau Pengaturan.
   * ========================================================================== */
  simple() { const t = this.p.settings.tampilan || 'otomatis'; return t === 'sederhana' || (t === 'otomatis' && Platform.isMobile); }
  ukurLayar() { const w = this.contentEl.clientWidth; return { wide: w >= 820 && !this.simple(), tablet: w >= 600 }; }
  async ubahTampilan(t) {
    this.p.settings.tampilan = t; await this.p.saveSettings();
    const x = this.ukurLayar(); this.wide = x.wide; this.tablet = x.tablet;
    this.s.stack = []; this.s.screen = 'beranda'; this.render();
    new Notice(t === 'lengkap' ? 'Tampilan lengkap aktif' : t === 'sederhana' ? 'Tampilan sederhana aktif' : 'Tampilan otomatis (sederhana di HP & tablet)');
  }
  headSederhana(c) {
    const d = this.s.data, w = waktu(this.off());
    const h = c.createDiv({ cls: 'docu-shead' });
    const l = h.createDiv({ cls: 'docu-shead-left' });
    const mk = l.createDiv({ cls: 'docu-logo-mark is-sm' }); mk.createSpan({ text: 'D' }); mk.createSpan({ cls: 'docu-logo-u', text: 'U' });
    const tx = l.createDiv({ cls: 'docu-shead-text' });
    if (this.isOwner()) {
      const sel = tx.createEl('select', { cls: 'docu-shead-select' });
      [['SEMUA', 'Semua Cabang']].concat(d.cabangList.map((x) => [x, 'Cabang ' + x])).forEach((o) => { const e = sel.createEl('option', { text: o[1] }); e.value = o[0]; });
      sel.value = this.s.cabang; sel.onchange = () => this.gantiCabang(sel.value);
    } else tx.createDiv({ cls: 'docu-shead-title', text: 'Cabang ' + d.user.cabang });
    tx.createDiv({ cls: 'docu-shead-sub', text: w.hari + ', ' + w.tgl + ' ' + w.bulan + ' ' + w.tahun });
    const r = h.createDiv({ cls: 'docu-shead-right' });
    const eye = r.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': 'Tampilkan / sembunyikan nominal' } }); ic(eye, this.hide() ? 'eye-off' : 'eye');
    eye.onclick = async () => { this.p.settings.sembunyikanNominal = !this.hide(); await this.p.saveSettings(); this.renderContent(); };
    if (Platform.isMobile) {
      const lp = this.p.settings.layarPenuh !== false;
      const fs = r.createEl('button', { cls: 'docu-icon-btn', attr: { 'aria-label': lp ? 'Keluar layar penuh (tampilkan bar Obsidian)' : 'Layar penuh' } }); ic(fs, lp ? 'minimize-2' : 'maximize-2');
      fs.onclick = () => this.p.setLayarPenuh(!lp);
    }
    const sync = r.createEl('button', { cls: 'docu-sync is-compact' }); sync.onclick = () => this.refresh();
    return h;
  }
  berandaSederhana(c) {
    const d = this.s.data, sm = d.summary, h = this.angkaHariIni();
    this.headSederhana(c);
    const body = c.createDiv({ cls: 'dz-isi is-beranda' }), A = body.createDiv({ cls: 'dz-kol' }), B = body.createDiv({ cls: 'dz-kol' });
    const k = this.kartu(A); k.createDiv({ cls: 'dz-redup', text: this.s.cabang === 'SEMUA' && this.isOwner() ? 'Penjualan hari ini, semua cabang' : 'Penjualan hari ini' }); k.createDiv({ cls: 'dz-30', text: 'Rp' + this.nn(sm.omzetHariIni) });
    const m = k.createDiv({ cls: 'dz-duo' }); [['Kas laci', sm.kasLaci, 'kaskecil'], ['Kredit baru', h.kredit, 'kredit'], ['Pengeluaran', sm.pengeluaranHariIni, 'pengeluaran']].forEach((x) => { const e = m.createDiv(); e.createDiv({ cls: 'dz-redup', text: x[0] }); e.createDiv({ cls: 'dz-tebal', text: this.nn(x[1]) }); e.onclick = () => this.go(x[2]); });
    this.bannerLaporan(A);
    const act = A.createDiv({ cls: 'dz-empat is-besar' }); [['Jual', () => new KasirModal(this.app, this).open()], ['Pengeluaran', () => this.formPengeluaran()], ['Barang Masuk', () => this.formBarangMasuk()], ['Kredit', () => this.go('kredit')]].forEach((x) => { const b = act.createEl('button', { cls: 'dz-menu-b', text: x[0] }); b.onclick = x[1]; });
    const al = this.daftarPeringatan(); if (al.length) { const q = this.kartu(B, 'Perlu perhatian'); (this.s.semuaPeringatan ? al : al.slice(0, 3)).forEach((x) => { const r = q.createDiv({ cls: 'dz-brs is-klik' }); r.createSpan({ text: x[1] }); r.createSpan({ cls: 'dz-hj', text: 'Lihat' }); r.onclick = x[2]; }); if (al.length > 3) this.tmb(q, this.s.semuaPeringatan ? 'Lebih sedikit' : (al.length - 3) + ' lainnya', 'is-link', () => { this.s.semuaPeringatan = !this.s.semuaPeringatan; this.renderContent(true); }); }
    if (this.isOwner() && d.perCabang && this.s.cabang === 'SEMUA') { const q = this.kartu(B, 'Per cabang hari ini'); d.perCabang.forEach((pc) => { this.baris2(q, pc.cabang + (pc.stokMenipis + pc.stokHabis ? ', ' + (pc.stokMenipis + pc.stokHabis) + ' stok menipis' : ''), this.nn(pc.omzetHariIni), 'is-klik').onclick = () => this.gantiCabang(pc.cabang); }); }
    const tr = this.kartu(B), th = tr.createDiv({ cls: 'dz-kepala' }); th.createDiv({ cls: 'dz-h3', text: 'Terakhir' }); this.tmb(th, 'Semua', 'is-link', () => this.go('riwayat'));
    const ak = d.aktivitas.slice(0, this.tablet ? 8 : 5); if (!ak.length) tr.createDiv({ cls: 'dz-redup', text: 'Belum ada aktivitas.' }); ak.forEach((x) => this.baris2(tr, x.teks.replace(/^\[Laporan (\d{4})-(\d{2})-(\d{2})\]\s*/, '$3-$2, '), x.nominal === null || x.nominal === undefined || x.nominal === '' ? '' : this.nn(x.nominal)));
  }
  menuSederhana(c) {
    const d = this.s.data, own = this.isOwner(), sm = d.summary;
    this.headSederhana(c);
    const body = c.createDiv({ cls: 'docu-pad docu-sbody' });
    const u = body.createDiv({ cls: 'docu-suser' });
    u.createDiv({ cls: 'docu-avatar', text: d.user.nama.charAt(0).toUpperCase() });
    const ut = u.createDiv({ cls: 'docu-grow' }); ut.createDiv({ cls: 'docu-strong', text: d.user.nama });
    ut.createDiv({ cls: 'docu-muted', text: (own ? 'Owner · semua cabang' : 'Admin · Cabang ' + d.user.cabang) + ' · login s/d ' + fmtYmd(this.sess().berlakuSampai) });
    const grup = [
      ['Setiap hari', [['file-text', 'Laporan Harian', () => this.bukaLaporan()], ['receipt', 'Pengeluaran Harian', () => this.go('pengeluaran')], ['package-plus', 'Barang Masuk', () => this.formBarangMasuk()],
        ['clipboard-list', 'Pesanan (Pre-order)', () => this.go('pesanan'), sm.pesananAktif], ['piggy-bank', 'Kas Kecil (Laci)', () => this.go('kaskecil'), sm.kasKecil && sm.kasKecil.kurang ? '!' : 0],
        ['package-x', 'Barang Rusak', () => this.go('rusak')]]],
      ['Uang & pelanggan', [['credit-card', 'Kredit (Piutang)', () => this.go('kredit'), sm.piutangJatuhTempo], ['hand-coins', 'Gaji & Kasbon', () => this.go('kasbon'), sm.kasbonMenunggu],
        ['circle-arrow-down', 'Uang Masuk', () => this.formUangMasuk()], ['circle-arrow-up', 'Uang Keluar', () => this.formUangKeluar()], ['users', 'Nama Pemesan', () => this.go('pelanggan')]]],
      ['Laporan & alat', [['chart-column', 'Laporan', () => this.go('laporan')], ['lightbulb', 'Saran Kulakan', () => this.go('kulakan')], ['scan-line', 'Scan Laporan AI', () => this.go('scan')]]]
    ];
    if (own) grup.push(['Khusus Owner', [['key-round', 'Token 1 Bulan', () => this.go('token')], ['sliders-horizontal', 'Batas Stok', () => this.go('batas')], ['user-plus', 'Pengguna', () => this.go('pengguna')],
      ['shield-check', 'Perangkat & PIN', () => this.go('perangkat')], ['bell-ring', 'Notifikasi WA', () => this.go('notifikasi')], ['shield', 'Jejak Audit', () => this.go('audit'), sm.mintaHapus]]]);
    grup.push(['Akun', [['lock', this.p.settings.pinAktif ? 'Ubah kunci PIN' : 'Buat kunci PIN', () => this.p.mulaiSetPin()], ['key-round', 'Ganti password', () => this.formPassword()]]
      .concat(own ? [['sheet', 'Buka Google Sheet', () => this.p.bukaSheet()]] : [])
      .concat(Platform.isMobile ? [[this.p.settings.layarPenuh !== false ? 'minimize-2' : 'maximize-2', this.p.settings.layarPenuh !== false ? 'Matikan layar penuh (tampilkan bar Obsidian)' : 'Layar penuh (sembunyikan bar Obsidian)', () => this.p.setLayarPenuh(this.p.settings.layarPenuh === false)]] : [])
      .concat([['layout-dashboard', 'Pakai tampilan lengkap', () => this.ubahTampilan('lengkap')], ['settings', 'Pengaturan plugin', () => this.p.openSettings()], ['log-out', 'Keluar', () => this.p.logout()]])]);
    const wrap = body.createDiv({ cls: 'docu-smenu' });
    grup.forEach((g) => {
      const sct = wrap.createDiv({ cls: 'docu-smenu-group' });
      sct.createDiv({ cls: 'docu-stitle', text: g[0] });
      const l = sct.createDiv({ cls: 'docu-slist' });
      g[1].forEach((x) => {
        const r = l.createDiv({ cls: 'docu-slist-item' + (x[0] === 'log-out' ? ' is-danger' : '') }); ic(r.createSpan({ cls: 'docu-slist-ic' }), x[0]);
        r.createSpan({ cls: 'docu-grow', text: x[1] });
        if (x[3]) r.createSpan({ cls: 'docu-side-badge', text: String(x[3]) });
        ic(r.createSpan({ cls: 'docu-slist-go' }), 'chevron-right'); r.onclick = x[2];
      });
    });
  }

  /* v1.3: stok sederhana — satu baris per barang, angka stok besar, ketuk untuk aksi */
  stokSederhana(c) {
    const d = this.s.data, own = this.isOwner();
    this.appBar(c, 'Stok Barang', (a) => this.btn(a, 'Masuk', 'package-plus', () => this.formBarangMasuk(), 'docu-btn is-primary-soft'));
    const body = c.createDiv({ cls: 'docu-pad docu-sbody' });
    const cari = body.createDiv({ cls: 'docu-search is-ks' }); ic(cari.createSpan({ cls: 'docu-search-ic' }), 'search');
    const qi = cari.createEl('input', { type: 'search', attr: { placeholder: 'Cari barang…' } }); qi.value = this.s.stokQ || '';
    const seg = body.createDiv({ cls: 'docu-seg is-block' });
    const sm = d.summary;
    [['semua', 'Semua'], ['menipis', 'Kulakan' + (sm.stokHabis + sm.stokMenipis ? ' (' + (sm.stokHabis + sm.stokMenipis) + ')' : '')], ['terlaris', 'Terlaris']].forEach((t) => {
      const b = seg.createEl('button', { text: t[1], cls: this.s.stokFilter === t[0] ? 'is-active' : '' }); b.onclick = () => { this.s.stokFilter = t[0]; this.renderContent(); };
    });
    const listEl = body.createDiv({ cls: 'docu-slist docu-sstok' });
    const gambar = () => {
      listEl.empty();
      const q = (this.s.stokQ || '').trim().toLowerCase();
      let list = d.barang.filter((b) => !q || (b.nama + ' ' + (b.ukuran || '') + ' ' + b.sku + ' ' + b.kategori).toLowerCase().indexOf(q) >= 0);
      if (this.s.stokFilter === 'menipis') list = list.filter((b) => b.status === 'menipis' || b.status === 'habis').sort((a, b) => a.stok - b.stok);
      if (this.s.stokFilter === 'terlaris') list = list.slice().sort((a, b) => b.terjual - a.terjual);
      if (!list.length) { listEl.createDiv({ cls: 'docu-ks-kosong', text: 'Tidak ada barang.' }); return; }
      list.forEach((b) => {
        const r = listEl.createDiv({ cls: 'docu-slist-item docu-sstok-row is-' + b.status });
        r.createSpan({ cls: 'docu-sstok-dot' });
        const t = r.createDiv({ cls: 'docu-grow' });
        t.createDiv({ cls: 'docu-strong', text: b.nama + (b.ukuran ? ' · ' + b.ukuran : '') });
        t.createDiv({ cls: 'docu-muted', text: rp(b.hargaEceran) + (this.s.cabang === 'SEMUA' ? ' · ' + b.cabang : '') + (b.dipesan ? ' · dipesan ' + b.dipesan : '') });
        const n = r.createDiv({ cls: 'docu-sstok-n' });
        n.createDiv({ cls: 'docu-sstok-num', text: angka(b.stok) });
        n.createDiv({ cls: 'docu-sstok-st', text: { aman: 'Aman', cukup: 'Cukup', menipis: 'Menipis', habis: 'Habis' }[b.status] || b.satuan });
        r.onclick = () => this.aksiBarang(b);
      });
    };
    qi.oninput = () => { this.s.stokQ = qi.value; gambar(); };
    gambar();
  }
  aksiBarang(b) {
    const own = this.isOwner();
    const L = ['Stok          : ' + angka(b.stok) + ' ' + b.satuan + ' (' + ({ aman: 'aman', cukup: 'cukup', menipis: 'menipis', habis: 'habis' }[b.status] || '-') + ')',
      'Sudah dipesan : ' + (b.dipesan || 0) + ' · bebas dijual ' + Math.max(0, b.stok - (b.dipesan || 0)),
      'Harga eceran  : ' + rp(b.hargaEceran), 'Harga grosir  : ' + rp(b.hargaGrosir)];
    if (own) L.push('Harga modal   : ' + (this.hide() ? '••••' : rp(b.hpp)));
    L.push('Batas menipis : ≤ ' + b.minStok + (b.batasAman ? ' · aman ≥ ' + b.batasAman : ''), 'Terjual       : ' + angka(b.terjual), 'Kategori      : ' + b.kategori + ' · ' + b.sku + ' · Cabang ' + b.cabang);
    const acts = [], tutup = (fn) => (m) => { m.close(); fn(); };
    if (this.s.cabang !== 'SEMUA' || !own) {
      acts.push({ text: 'Jual', icon: 'shopping-cart', cta: true, fn: tutup(() => new KasirModal(this.app, this, { sku: b.sku }).open()) });
      acts.push({ text: 'Barang masuk', icon: 'package-plus', fn: tutup(() => this.formBarangMasuk(b)) });
      acts.push({ text: 'Rusak', icon: 'package-x', fn: tutup(() => this.formRusak(b)) });
    }
    if (own) { acts.push({ text: 'Edit', icon: 'pencil', fn: tutup(() => this.formBarang(b)) }); acts.push({ text: 'Opname', icon: 'clipboard-list', fn: tutup(() => this.formOpname(b)) }); }
    new TextModal(this.app, b.nama + (b.ukuran ? ' · ' + b.ukuran : ''), L.join('\n'), acts).open();
  }
  /* v1.3: riwayat sederhana — baris ringkas, ketuk untuk detail & aksi */
  riwayatSederhana(c) {
    const f = this.s.riwayatF;
    this.appBar(c, 'Riwayat', (a) => this.btn(a, '', 'download', () => this.eksporRiwayat(), 'docu-icon-btn'));
    const body = c.createDiv({ cls: 'docu-pad docu-sbody' });
    const apply = (x) => { this.s.riwayatF = Object.assign({}, this.s.riwayatF, x); this.s.riwayat = null; this.renderContent(); this.loadRiwayat(); };
    const cari = body.createDiv({ cls: 'docu-search is-ks' }); ic(cari.createSpan({ cls: 'docu-search-ic' }), 'search');
    const qi = cari.createEl('input', { type: 'search', attr: { placeholder: 'Cari nama pembeli, barang, nota…' } }); qi.value = f.q || '';
    qi.onkeydown = (e) => { if (e.key === 'Enter') apply({ q: qi.value.trim() }); };
    qi.onsearch = () => { if (!qi.value) apply({ q: '' }); };
    const ch = body.createDiv({ cls: 'docu-chips docu-schips' });
    [['', 'Semua'], ['PENJUALAN', 'Penjualan'], ['PENGELUARAN', 'Pengeluaran'], ['BARANG_MASUK', 'Barang masuk'], ['CICILAN', 'Cicilan']].forEach((x) => {
      const b = ch.createEl('button', { cls: 'docu-chip' + (f.jenis === x[0] ? ' is-active' : ''), text: x[1] }); b.onclick = () => apply({ jenis: x[0] });
    });
    const tg = body.createDiv({ cls: 'docu-stgl' });
    if (this.s.rwTgl || f.dari || f.sampai) {
      const da = tg.createEl('input', { type: 'date', cls: 'docu-input' }); da.value = f.dari;
      tg.createSpan({ text: '–' });
      const sa = tg.createEl('input', { type: 'date', cls: 'docu-input' }); sa.value = f.sampai;
      da.onchange = () => apply({ dari: da.value }); sa.onchange = () => apply({ sampai: sa.value });
      const x = tg.createEl('a', { text: 'Hapus' }); x.onclick = () => { this.s.rwTgl = false; apply({ dari: '', sampai: '' }); };
    } else { const a = tg.createEl('a', { text: '📅 Pilih tanggal' }); a.onclick = () => { this.s.rwTgl = true; this.renderContent(true); }; }
    const r = this.s.riwayat;
    if (!r) { body.createDiv({ cls: 'docu-spinner' }); return; }
    if (r.err) return this.empty(body, r.err, 'triangle-alert');
    if (!r.transaksi.length) return this.empty(body, 'Belum ada transaksi.', 'history');
    let lastDate = '', box = null;
    r.transaksi.forEach((t) => {
      if (t.tanggal !== lastDate) { lastDate = t.tanggal; body.createDiv({ cls: 'docu-stitle', text: fmtYmd(t.tanggal) }); box = body.createDiv({ cls: 'docu-slist' }); }
      const jj = JENIS[t.jenis] || { label: t.jenis, icon: 'info', warna: 'gray' };
      const row = box.createDiv({ cls: 'docu-slist-item docu-srw' + (/^Minta Hapus/.test(t.status) ? ' is-flag' : '') });
      ic(row.createDiv({ cls: 'docu-feed-ic is-' + jj.warna }), jj.icon);
      const b = row.createDiv({ cls: 'docu-grow docu-srw-body' });
      b.createDiv({ cls: 'docu-srw-title', text: t.ref && t.ref !== '-' ? t.ref : jj.label });
      b.createDiv({ cls: 'docu-muted', text: jj.label + ' · ' + t.jam + (t.metode ? ' · ' + t.metode : '') + (t.status && ['OK', 'Lunas'].indexOf(t.status) < 0 ? ' · ' + (t.status.length > 18 ? t.status.slice(0, 18) + '…' : t.status) : '') });
      row.createDiv({ cls: 'docu-srw-amt is-' + jj.warna, text: t.nominal === null ? '••••' : (t.nominal ? this.money(t.nominal) : '—') });
      row.onclick = () => this.detailTx(t);
    });
    if (r.adaLagi) { const m = body.createDiv({ cls: 'docu-load-more' }); this.btn(m, 'Muat lebih banyak', 'chevrons-down', () => this.loadRiwayat(true), 'docu-btn'); }
  }
  infoVersi(vs, vp) {
    const L = ['Versi plugin di perangkat ini : v' + vp, 'Versi server (Apps Script)     : v' + vs, 'Server minimal untuk plugin ini: v' + SERVER_MIN, ''];
    if (bandingVersi(vs, SERVER_MIN) < 0) L.push('Cara memperbarui server (Owner):', '1. Buka Google Sheet DocUsaha → Ekstensi → Apps Script.', '2. Hapus seluruh isi Code.gs, tempel Code.gs v' + SERVER_MIN + ' (atau lebih baru), lalu Simpan.', '3. Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan.', '   (URL /exec tetap sama, tidak perlu mengubah plugin.)', '4. Jalankan fungsi "setup" sekali untuk membuat tab baru DU_Operasi.');
    else L.push('Cara memperbarui plugin:', '1. Ganti file main.js, manifest.json, styles.css di folder .obsidian/plugins/docusaha dengan versi terbaru.', '2. Tutup-buka Obsidian (atau matikan-hidupkan plugin).');
    new TextModal(this.app, 'Versi DocUsaha', L.join('\n'), [{ text: 'Salin', icon: 'copy', fn: () => salin(L.join('\n')) }]).open();
  }
  bantuanHpp() {
    new ConfirmModal(this.app, 'Harga modal (HPP) belum lengkap',
      'Omzet dari barang yang HPP-nya masih 0 TIDAK dihitung sebagai laba, supaya laba tidak terlihat lebih besar dari aslinya.\n\n1) Isi HPP barang di menu Stok (ikon pensil), atau lewat Barang Masuk dengan harga beli.\n2) Setelah itu tekan "Hitung Ulang HPP" agar penjualan lama yang tersimpan tanpa HPP ikut diperbaiki.',
      'Hitung Ulang HPP', async () => { const r = await this.p.api.call('hitungUlangHpp', { cabang: this.s.cabang }); new Notice(r.diperbarui + ' penjualan diperbarui HPP-nya', 6000); this.refresh(); if (this.s.screen === 'laporan') this.loadLaporan(); }).open();
  }
  lihatAntreanGagal() {
    const g = this.p.settings.antreanGagal || [];
    const L = g.map((x, i) => (i + 1) + '. ' + x.label + ' (' + fmtWaktu(x.waktu, this.off()) + ')\n   → ' + x.pesan);
    new TextModal(this.app, 'Transaksi offline yang gagal', (L.join('\n\n') || 'Tidak ada.') + '\n\nTransaksi di atas TIDAK tersimpan di server. Input ulang bila masih diperlukan.', [
      { text: 'Salin', icon: 'copy', fn: () => salin(L.join('\n')) },
      { text: 'Hapus daftar', icon: 'trash-2', fn: async (m) => { this.p.settings.antreanGagal = []; await this.p.saveSettings(); m.close(); this.renderContent(); } }]).open();
  }
  daftarPeringatan() {
    const d = this.s.data, sm = d.summary;
    const alerts = [];
    if (sm.stokHabis + sm.stokMenipis) alerts.push(['triangle-alert', sm.stokHabis + ' barang habis & ' + sm.stokMenipis + ' menipis', () => this.chip('menipis'), 'is-warn']);
    if (this.isOwner() && d.laporan) d.laporan.mintaUbah.forEach((t) => alerts.push(['file-text', 'Admin minta mengubah laporan ' + fmtYmd(t), () => this.bukaLaporan(t), 'is-warn']));
    if (this.isOwner() && d.barangLaporan) DOCU_CABANG_BARANG.filter((x) => !d.barangLaporan[x] && [x, 'SEMUA'].indexOf(this.s.cabang) >= 0).forEach((x) => alerts.push(['package', 'Pilihan ' + DOCU_DAFTAR_BARANG[x].length + ' barang laporan untuk ' + x + ' belum dipakai', () => { this.s.lapCabang = x; this.go('daftarbarang'); }, 'is-info']));
    if (sm.piutangJatuhTempo) alerts.push(['credit-card', sm.piutangJatuhTempo + ' cicilan kredit sudah waktunya ditagih', () => this.chip('jatuhtempo'), 'is-info']);
    if (sm.kasbonMenunggu && this.isOwner()) alerts.push(['hand-coins', sm.kasbonMenunggu + ' pengajuan kasbon menunggu persetujuan', () => this.go('kasbon', { kasbonTab: 'kasbon' }), 'is-info']);
    if (sm.mintaHapus && this.isOwner()) alerts.push(['trash-2', sm.mintaHapus + ' permintaan hapus transaksi', () => this.go('riwayat'), 'is-warn']);
    if (sm.kasKecil && sm.kasKecil.kurang) alerts.push(['piggy-bank', 'Kas kecil di bawah saldo minimum (' + rp(sm.kasKecil.minimum) + ') — perlu diisi', () => this.go('kaskecil'), 'is-warn']);
    if (sm.pesananHariIni) alerts.push(['clipboard-list', sm.pesananHariIni + ' pesanan dijadwalkan hari ini / terlambat', () => this.go('pesanan'), 'is-info']);
    if (this.p.settings.antrean.length) alerts.push(['wifi-off', this.p.settings.antrean.length + ' transaksi offline menunggu dikirim', () => this.refresh(), 'is-warn']);
    if ((this.p.settings.antreanGagal || []).length) alerts.push(['triangle-alert', this.p.settings.antreanGagal.length + ' transaksi offline gagal disimpan server — periksa & input ulang', () => this.lihatAntreanGagal(), 'is-warn']);
    /* v1.2: cek versi plugin vs server */
    const vs = this.p.versiServer || d.versi, vp = this.p.manifest.version;
    if (vs && bandingVersi(vs, SERVER_MIN) < 0) alerts.push(['triangle-alert', 'Server Apps Script masih v' + vs + (this.isOwner() ? ' — perbarui Code.gs ke v' + SERVER_MIN + ' agar semua perbaikan aktif' : ' — minta Owner memperbarui server ke v' + SERVER_MIN), () => this.infoVersi(vs, vp), 'is-warn']);
    else if (vs && bandingVersi(vs, vp) > 0) alerts.push(['triangle-alert', 'Plugin di perangkat ini v' + vp + ', server sudah v' + vs + ' — perbarui plugin', () => this.infoVersi(vs, vp), 'is-warn']);
    if (this.isOwner() && sm.barangTanpaHpp) alerts.push(['circle-dollar-sign', sm.barangTanpaHpp + ' barang belum punya harga modal (HPP) — omzetnya tidak dihitung ke laba', () => this.bantuanHpp(), 'is-info']);
    return alerts;
  }
  scrBeranda(c) {
    const d = this.s.data, sm = d.summary;
    if (this.simple()) return this.berandaSederhana(c);
    if (this.wide) this.s.data && (this._bodyB = this.berandaLebar(c));
    if (!this.wide) { this.mobileHeader(c); const ch = c.createDiv({ cls: 'docu-pad' }); this.chips(ch); }
    const body = this.wide ? this._bodyB : c.createDiv({ cls: 'docu-pad' });
    if (!this.wide) {
    this.bannerLaporan(body);
    const alerts = this.daftarPeringatan();
    if (alerts.length) {
      const a = body.createDiv({ cls: 'docu-alerts' });
      alerts.forEach((x) => { const e = a.createDiv({ cls: 'docu-alert ' + x[3] }); ic(e.createSpan(), x[0]); e.createSpan({ text: x[1] }); ic(e.createSpan({ cls: 'docu-alert-go' }), 'chevron-right'); e.onclick = x[2]; });
    }
    body.createDiv({ cls: 'docu-section-title', text: 'Menu Utama' });
    const grid = body.createDiv({ cls: 'docu-menu-grid' });
    this.menuItems().forEach((m) => {
      const b = grid.createDiv({ cls: 'docu-menu-item' });
      const icw = b.createDiv({ cls: 'docu-menu-ic is-' + m[3] }); ic(icw, m[2]);
      if (m[5]) icw.createSpan({ cls: 'docu-menu-badge', text: String(m[5]) });
      b.createDiv({ cls: 'docu-menu-label', text: m[1] });
      b.onclick = m[4];
    });
    }
    if (this.isOwner() && d.perCabang && this.s.cabang === 'SEMUA') {
      const h = body.createDiv({ cls: 'docu-section-title' }); h.createSpan({ text: 'Perkembangan per Cabang (hari ini)' });
      const lk = h.createEl('a', { text: 'Bandingkan →' }); lk.onclick = () => this.go('laporan');
      const g = body.createDiv({ cls: 'docu-cab-cards' });
      const maxO = Math.max.apply(null, d.perCabang.map((x) => x.omzetHariIni).concat([1]));
      d.perCabang.forEach((pc) => {
        const k = g.createDiv({ cls: 'docu-cab-card' }); k.onclick = () => this.gantiCabang(pc.cabang);
        const hh = k.createDiv({ cls: 'docu-cab-card-head' }); hh.createSpan({ cls: 'docu-cab-name', text: 'Cabang ' + pc.cabang });
        if (pc.pertumbuhanOmzet != null) hh.createSpan({ cls: 'docu-growth ' + (pc.pertumbuhanOmzet >= 0 ? 'is-up' : 'is-down'), text: (pc.pertumbuhanOmzet >= 0 ? '▲ ' : '▼ ') + Math.abs(pc.pertumbuhanOmzet) + '%' });
        k.createDiv({ cls: 'docu-cab-val', text: this.money(pc.omzetHariIni) });
        const bar = k.createDiv({ cls: 'docu-bar' }); bar.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.round(pc.omzetHariIni / maxO * 100) + '%' } });
        const m = k.createDiv({ cls: 'docu-cab-meta' });
        [['Pengeluaran', pc.pengeluaranHariIni], ['Piutang', pc.piutang], ['Kasbon', pc.kasbonAktif], ['Laba (est.)', pc.labaHariIni]].forEach((x) => {
          const r = m.createDiv(); r.createSpan({ cls: 'docu-muted', text: x[0] }); r.createSpan({ text: this.hide() ? '••••' : rpPendek(x[1]) });
        });
        if (pc.stokMenipis + pc.stokHabis) k.createDiv({ cls: 'docu-cab-warn', text: '⚠ ' + (pc.stokMenipis + pc.stokHabis) + ' stok perlu kulakan' });
      });
    }
    const ah = body.createDiv({ cls: 'docu-section-title' }); ah.createSpan({ text: 'Aktivitas Terakhir' });
    const lk2 = ah.createEl('a', { text: 'Lihat semua →' }); lk2.onclick = () => this.go('riwayat');
    this.feed(body, d.aktivitas.slice(0, this.wide ? 12 : 10));
  }
  feed(el, list) {
    const f = el.createDiv({ cls: 'docu-feed' });
    if (!list.length) return this.empty(f, 'Belum ada aktivitas. Transaksi pertama akan muncul di sini.', 'history');
    list.forEach((a) => {
      const j = JENIS[a.jenis] || { icon: 'info', warna: 'gray' };
      const r = f.createDiv({ cls: 'docu-feed-item' });
      ic(r.createDiv({ cls: 'docu-feed-ic is-' + j.warna }), j.icon);
      const b = r.createDiv({ cls: 'docu-feed-body' });
      b.createDiv({ cls: 'docu-feed-text', text: a.teks });
      b.createDiv({ cls: 'docu-feed-meta', text: 'oleh ' + a.namaUser + ' · Cabang ' + a.cabang + ' · ' + fmtWaktu(a.waktu, this.off()) });
      if (a.nominal !== null && a.nominal !== undefined && a.nominal !== '') r.createDiv({ cls: 'docu-feed-amt is-' + j.warna, text: this.hide() ? '••••' : rp(a.nominal) });
    });
  }

  /* ---------------- STOK ---------------- */
  scrStok(c) {
    if (this.simple()) return this.stokSederhana(c);
    const d = this.s.data, own = this.isOwner();
    this.appBar(c, 'Stok Barang', (a) => {
      if (own) { this.btn(a, 'Barang Baru', 'plus', () => this.formBarang()); this.btn(a, 'Batas Stok', 'sliders-horizontal', () => this.go('batas')); this.btn(a, 'Mutasi', 'arrow-left-right', () => this.formMutasi()); }
      this.btn(a, 'Barang Masuk', 'package-plus', () => this.formBarangMasuk(), 'docu-btn is-primary-soft');
    });
    const body = c.createDiv({ cls: 'docu-pad' });
    if (!this.wide) this.searchBox(body);
    const tabs = body.createDiv({ cls: 'docu-tabs' });
    [['semua', 'Semua'], ['menipis', 'Menipis / Habis'], ['terlaris', 'Terlaris']].forEach((t) => {
      const b = tabs.createEl('button', { cls: this.s.stokFilter === t[0] ? 'is-active' : '', text: t[1] }); b.onclick = () => { this.s.stokFilter = t[0]; this.renderContent(); };
    });
    const k = tabs.createDiv({ cls: 'docu-tabs-right' });
    ['Semua', 'Gabus', 'Lembaran'].forEach((x) => { const b = k.createEl('button', { cls: 'docu-chip is-small' + (this.s.stokKat === x ? ' is-active' : ''), text: x }); b.onclick = () => { this.s.stokKat = x; this.renderContent(); }; });
    let list = d.barang.slice();
    if (this.s.stokKat !== 'Semua') list = list.filter((b) => b.kategori === this.s.stokKat);
    if (this.s.stokFilter === 'menipis') list = list.filter((b) => b.status === 'menipis' || b.status === 'habis').sort((a, b) => a.stok - b.stok);
    if (this.s.stokFilter === 'terlaris') list.sort((a, b) => b.terjual - a.terjual);
    const sumEl = body.createDiv({ cls: 'docu-stok-summary' });
    const cnt = (s) => list.filter((b) => b.status === s).length;
    [['aman', 'Aman', cnt('aman')], ['cukup', 'Cukup', cnt('cukup')], ['menipis', 'Menipis', cnt('menipis')], ['habis', 'Habis', cnt('habis')]].forEach((x) => { const e = sumEl.createDiv({ cls: 'docu-legend is-' + x[0] }); e.createSpan({ cls: 'docu-dot' }); e.createSpan({ text: x[1] + ' ' + x[2] }); });
    if (own) { const tot = list.reduce((s, b) => s + (b.nilaiAset || 0), 0); sumEl.createDiv({ cls: 'docu-legend is-aset', text: 'Nilai aset: ' + this.money(tot) }); }
    if (!list.length) return this.empty(body, 'Tidak ada barang untuk filter ini.', 'package');
    const grid = body.createDiv({ cls: 'docu-stok-grid' });
    list.forEach((b, i) => {
      const card = grid.createDiv({ cls: 'docu-stok-card is-' + b.status });
      const top = card.createDiv({ cls: 'docu-stok-top' });
      const tt = top.createDiv({ cls: 'docu-stok-title' });
      if (this.s.stokFilter === 'terlaris') tt.createSpan({ cls: 'docu-rank', text: '#' + (i + 1) });
      tt.createSpan({ cls: 'docu-stok-name', text: b.nama });
      top.createSpan({ cls: 'docu-status is-' + b.status, text: { aman: 'Aman', cukup: 'Cukup', menipis: 'Menipis', habis: 'Habis' }[b.status] });
      const meta = card.createDiv({ cls: 'docu-stok-meta' });
      if (b.ukuran) meta.createSpan({ cls: 'docu-tag', text: b.ukuran });
      meta.createSpan({ cls: 'docu-tag is-soft', text: b.kategori });
      meta.createSpan({ cls: 'docu-muted', text: b.sku + (this.s.cabang === 'SEMUA' ? ' · ' + b.cabang : '') });
      const q = card.createDiv({ cls: 'docu-stok-qty' }); q.createSpan({ cls: 'docu-stok-num', text: angka(b.stok) }); q.createSpan({ text: ' ' + b.satuan });
      q.createSpan({ cls: 'docu-muted', text: ' · menipis ≤' + b.minStok + (b.batasAman ? ' · aman ≥' + b.batasAman : '') + ' · terjual ' + angka(b.terjual) });
      if (b.dipesan) card.createDiv({ cls: 'docu-dipesan', text: '📦 ' + b.dipesan + ' ' + b.satuan + ' sudah dipesan · tersedia ' + (b.stok - b.dipesan) });
      const bar = card.createDiv({ cls: 'docu-bar is-' + b.status }); bar.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.min(100, Math.round(b.stok / Math.max(1, b.batasAman || b.minStok * 4) * 100)) + '%' } });
      const pr = card.createDiv({ cls: 'docu-stok-price' });
      const p1 = pr.createDiv(); p1.createDiv({ cls: 'docu-muted', text: 'Grosir' }); p1.createDiv({ cls: 'docu-strong', text: rp(b.hargaGrosir) });
      const p2 = pr.createDiv(); p2.createDiv({ cls: 'docu-muted', text: 'Eceran' }); p2.createDiv({ cls: 'docu-strong', text: rp(b.hargaEceran) });
      if (own) { const p3 = pr.createDiv({ cls: 'is-owner' }); p3.createDiv({ cls: 'docu-muted', text: 'HPP' }); p3.createDiv({ cls: 'docu-strong', text: this.hide() ? '••••' : rp(b.hpp) }); }
      const act = card.createDiv({ cls: 'docu-stok-act' });
      if (this.s.cabang !== 'SEMUA' || !own) {
        this.btn(act, 'Jual', 'shopping-cart', () => new KasirModal(this.app, this, { sku: b.sku }).open(), 'docu-btn is-small is-primary-soft');
        this.btn(act, 'Masuk', 'package-plus', () => this.formBarangMasuk(b), 'docu-btn is-small');
        this.btn(act, '', 'package-x', () => this.formRusak(b), 'docu-btn is-small is-icon');
      }
      if (own) { this.btn(act, '', 'pencil', () => this.formBarang(b), 'docu-btn is-small is-icon'); this.btn(act, '', 'clipboard-list', () => this.formOpname(b), 'docu-btn is-small is-icon'); }
    });
  }

  /* ---------------- CARI ---------------- */
  scrCari(c) {
    const d = this.s.data, q = this.s.q.trim().toLowerCase();
    const body = c.createDiv({ cls: 'docu-pad' });
    { this.appBar(c, 'Cari'); const sb = this.searchBox(body); const i = sb.querySelector('input'); setTimeout(() => { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 0); }
    body.createDiv({ cls: 'docu-muted', text: 'Hasil untuk "' + this.s.q + '" — tekan Enter untuk mencari di seluruh riwayat transaksi.' });
    const has = (s) => String(s || '').toLowerCase().indexOf(q) >= 0;
    const groups = [
      ['Barang', 'package', d.barang.filter((b) => has(b.nama) || has(b.sku) || has(b.ukuran) || has(b.kategori)).slice(0, 12), (b, r) => {
        r.createDiv({ cls: 'docu-strong', text: b.nama + (b.ukuran ? ' (' + b.ukuran + ')' : '') }); r.createDiv({ cls: 'docu-muted', text: b.sku + ' · Cabang ' + b.cabang + ' · stok ' + b.stok + ' ' + b.satuan + ' · ' + rp(b.hargaEceran) });
        r.onclick = () => this.go('stok', { stokFilter: 'semua' });
      }],
      ['Nama Pemesan', 'users', d.pelanggan.filter((p) => has(p.nama) || has(p.wa)).slice(0, 10), (p, r) => {
        r.createDiv({ cls: 'docu-strong', text: p.nama }); r.createDiv({ cls: 'docu-muted', text: (p.wa || '-') + ' · ' + p.jumlahTransaksi + ' transaksi · ' + this.money(p.totalBelanja) }); r.onclick = () => this.riwayatPelanggan(p);
      }],
      ['Karyawan', 'hand-coins', d.karyawan.filter((k) => has(k.nama) || has(k.jabatan)).slice(0, 10), (k, r) => {
        r.createDiv({ cls: 'docu-strong', text: k.nama }); r.createDiv({ cls: 'docu-muted', text: (k.jabatan || '-') + ' · Cabang ' + k.cabang + ' · sisa kasbon ' + rp(k.sisaKasbon) }); r.onclick = () => this.go('kasbon');
      }],
      ['Transaksi hari ini', 'receipt', d.transaksiHariIni.filter((t) => has(t.ref) || has(t.deskripsi) || has(t.id) || has(t.kategori) || has(t.namaUser)).slice(0, 15), (t, r) => {
        r.createDiv({ cls: 'docu-strong', text: (JENIS[t.jenis] || {}).label + ' · ' + t.ref }); r.createDiv({ cls: 'docu-muted', text: t.deskripsi + ' · ' + t.jam + ' · ' + t.id }); r.onclick = () => this.detailTx(t);
      }],
      ['Piutang', 'credit-card', d.piutang.filter((p) => has(p.nama)).slice(0, 10), (p, r) => {
        r.createDiv({ cls: 'docu-strong', text: p.nama + ' — sisa ' + this.money(p.sisa) }); r.createDiv({ cls: 'docu-muted', text: 'Kredit ' + fmtYmd(p.tanggal) + ' · ' + p.status }); r.onclick = () => this.go('kredit');
      }]
    ];
    let any = false;
    groups.forEach((g) => {
      if (!g[2].length) return; any = true;
      const h = body.createDiv({ cls: 'docu-section-title' }); ic(h.createSpan({ cls: 'docu-btn-ic' }), g[1]); h.createSpan({ text: g[0] + ' (' + g[2].length + ')' });
      const l = body.createDiv({ cls: 'docu-list' }); g[2].forEach((x) => g[3](x, l.createDiv({ cls: 'docu-list-item' })));
    });
    if (!any) this.empty(body, 'Tidak ada hasil di data yang dimuat. Tekan Enter untuk mencari di seluruh riwayat.', 'search');
  }

  /* ---------------- RIWAYAT ---------------- */
  scrRiwayat(c) {
    if (this.simple()) return this.riwayatSederhana(c);
    const f = this.s.riwayatF, own = this.isOwner();
    this.appBar(c, 'Riwayat & Aktivitas', (a) => { this.btn(a, 'Ekspor CSV', 'download', () => this.eksporRiwayat()); });
    const body = c.createDiv({ cls: 'docu-pad' });
    const fl = body.createDiv({ cls: 'docu-filters' });
    const q = fl.createEl('input', { type: 'search', cls: 'docu-input', attr: { placeholder: 'Cari pemesan, kategori, ID nota…' } }); q.value = f.q;
    const j = fl.createEl('select', { cls: 'dropdown' });
    [['', 'Semua jenis']].concat(Object.keys(JENIS).filter((k) => ['TOKEN', 'HAPUS', 'PERMINTAAN', 'PELUNASAN', 'PESANAN', 'SCAN'].indexOf(k) < 0).map((k) => [k, JENIS[k].label])).forEach((o) => { const e = j.createEl('option', { text: o[1] }); e.value = o[0]; });
    j.value = f.jenis;
    const da = fl.createEl('input', { type: 'date', cls: 'docu-input' }); da.value = f.dari;
    const sa = fl.createEl('input', { type: 'date', cls: 'docu-input' }); sa.value = f.sampai;
    const apply = () => { this.s.riwayatF = { q: q.value.trim(), jenis: j.value, dari: da.value, sampai: sa.value }; this.s.riwayat = null; this.renderContent(); this.loadRiwayat(); };
    q.onkeydown = (e) => { if (e.key === 'Enter') apply(); }; j.onchange = apply; da.onchange = apply; sa.onchange = apply;
    this.btn(fl, 'Reset', 'x', () => { q.value = ''; j.value = ''; da.value = ''; sa.value = ''; apply(); }, 'docu-btn is-small');
    const r = this.s.riwayat;
    if (!r) { body.createDiv({ cls: 'docu-spinner' }); return; }
    if (r.err) return this.empty(body, r.err, 'triangle-alert');
    const tot = r.transaksi.reduce((s, t) => s + (t.nominal || 0), 0);
    body.createDiv({ cls: 'docu-muted', text: r.transaksi.length + ' transaksi' + (r.total > r.transaksi.length ? ' (dari ' + r.total + ')' : '') + (f.jenis ? ' · total ' + this.money(tot) : '') });
    if (!r.transaksi.length) return this.empty(body, 'Belum ada transaksi untuk filter ini.', 'history');
    const list = body.createDiv({ cls: 'docu-tx-list' });
    let lastDate = '';
    r.transaksi.forEach((t) => {
      if (t.tanggal !== lastDate) { lastDate = t.tanggal; list.createDiv({ cls: 'docu-tx-date', text: fmtYmd(t.tanggal) }); }
      this.txRow(list, t, own);
    });
    if (r.adaLagi) {
      const m = body.createDiv({ cls: 'docu-load-more' });
      this.btn(m, 'Muat lebih banyak (' + r.transaksi.length + ' dari ' + r.total + ')', 'chevrons-down', async (ev) => { const b = ev && ev.currentTarget; if (b) b.disabled = true; await this.loadRiwayat(true); }, 'docu-btn');
    }
  }
  txRow(list, t, own) {
    const jj = JENIS[t.jenis] || { label: t.jenis, icon: 'info', warna: 'gray' };
    const row = list.createDiv({ cls: 'docu-tx' + (/^Minta Hapus/.test(t.status) ? ' is-flag' : '') });
    ic(row.createDiv({ cls: 'docu-feed-ic is-' + jj.warna }), jj.icon);
    const b = row.createDiv({ cls: 'docu-tx-body' });
    const l1 = b.createDiv({ cls: 'docu-tx-l1' }); l1.createSpan({ cls: 'docu-strong', text: jj.label + ' · ' + t.ref });
    if (t.status && ['OK', 'Lunas'].indexOf(t.status) < 0) l1.createSpan({ cls: 'docu-badge' + (/Hapus/.test(t.status) ? ' is-red' : t.status === 'Kredit' ? ' is-blue' : ''), text: t.status.length > 28 ? t.status.slice(0, 28) + '…' : t.status });
    b.createDiv({ cls: 'docu-tx-desc', text: t.deskripsi });
    b.createDiv({ cls: 'docu-feed-meta', text: t.jam + ' WITA · ' + t.namaUser + ' · Cabang ' + t.cabang + (t.metode ? ' · ' + t.metode : '') + ' · ' + t.id });
    const right = row.createDiv({ cls: 'docu-tx-right' });
    right.createDiv({ cls: 'docu-tx-amt is-' + jj.warna, text: t.nominal === null ? '••••' : (t.nominal ? this.money(t.nominal) : '—') });
    const act = right.createDiv({ cls: 'docu-tx-act' });
    this.aksiTx(t, own).forEach((x) => this.btn(act, '', x.icon, x.fn, 'docu-icon-btn' + (x.bahaya ? ' is-danger' : '')));
    row.onclick = () => this.detailTx(t);
  }
  /* daftar tombol aksi satu transaksi (dipakai baris riwayat & detail) */
  aksiTx(t, own) {
    const jj = JENIS[t.jenis] || { label: t.jenis, icon: 'info', warna: 'gray' }, A = [];
    if (t.foto) A.push({ text: 'Foto', icon: 'camera', fn: () => this.bukaFoto(t.foto) });
    if (t.jenis === 'PENJUALAN') A.push({ text: 'Nota', icon: 'printer', fn: () => this.showNota(t) });
    if (own && ['PENGELUARAN', 'UANG_MASUK', 'UANG_KELUAR'].indexOf(t.jenis) >= 0) A.push({ text: 'Edit', icon: 'pencil', fn: () => this.formEditTx(t) });
    if (own && t.jenis === 'PENJUALAN' && t.metode !== 'Kredit' && !/^Lunas \(Kredit/.test(t.status)) A.push({ text: 'Edit', icon: 'pencil', fn: () => new KasirModal(this.app, this, { edit: { jenis: 'penjualan', t: t } }).open() });
    if (own) A.push({ text: 'Hapus', icon: 'trash-2', bahaya: true, fn: () => new ConfirmModal(this.app, 'Hapus transaksi?', 'Transaksi ' + jj.label + ' "' + t.ref + '" (' + rp(t.nominal) + ') akan dihapus. Efek stok, buku stok, kas & piutang dibalik otomatis dan tercatat di jejak audit.' +
      (t.jenis === 'PENJUALAN' && t.metode === 'Kredit' ? '\n\nDP & cicilan kredit ini ikut dibatalkan (uangnya dianggap dikembalikan).' : '') + (t.jenis === 'PENJUALAN' && t.detail && t.detail.pesananId ? '\n\nPesanan asalnya akan aktif kembali (status Siap Diambil, DP tetap).' : ''), 'Hapus', async (al) => {
      const r = await this.p.api.call('hapusTransaksi', { id: t.id, alasan: al });
      new Notice('Transaksi dihapus' + (r.ikutDihapus ? ' · ' + r.ikutDihapus + ' pembayaran DP/cicilan ikut dibatalkan' : '') + (r.pesananAktifLagi ? ' · pesanan ' + r.pesananAktifLagi + ' aktif lagi' : ''), 7000); this.refresh(); this.loadRiwayat();
    }, true, true).open() });
    else if (!/^Minta Hapus/.test(t.status)) A.push({ text: 'Ajukan hapus', icon: 'trash-2', fn: () => new ConfirmModal(this.app, 'Ajukan hapus ke Owner?', 'Admin tidak dapat menghapus langsung. Permintaan akan dikirim ke Owner untuk disetujui.', 'Ajukan', async (al) => {
      await this.p.api.call('ajukanHapus', { id: t.id, alasan: al }); new Notice('Permintaan hapus dikirim ke Owner'); this.loadRiwayat();
    }, false, true).open() });
    return A;
  }
  detailTx(t) {
    const jj = JENIS[t.jenis] || { label: t.jenis };
    const L = ['Jenis      : ' + jj.label, 'ID         : ' + t.id, 'Waktu      : ' + fmtWaktu(t.waktu, this.off()) + ' ' + this.p.settings.zonaLabel, 'Cabang     : ' + t.cabang,
      'Referensi  : ' + t.ref, 'Keterangan : ' + t.deskripsi, 'Nominal    : ' + (t.nominal === null ? '(disembunyikan)' : rp(t.nominal)), 'Metode     : ' + (t.metode || '-'),
      'Status     : ' + t.status, 'Diinput    : ' + t.namaUser];
    const d = t.detail || {};
    if (d.lines) { L.push('', 'Rincian:'); d.lines.forEach((l) => L.push('  ' + l.nama + ' ×' + l.qty + ' (' + l.tier + ') @' + rp(l.harga) + ' = ' + rp(l.sub))); if (d.diskon) L.push('  Diskon -' + rp(d.diskon)); }
    if (d.pemesan && (d.pemesan.wa || d.pemesan.catatan)) L.push('', 'WA pemesan : ' + (d.pemesan.wa || '-'), 'Catatan    : ' + (d.pemesan.catatan || '-'));
    if (this.isOwner() && t.hpp) L.push('', 'HPP total  : ' + rp(t.hpp) + ' · Margin ' + rp(t.nominal - t.hpp));
    if (t.foto) L.push('', 'Foto nota  : ' + t.foto);
    if (d.diinputPada) L.push('', 'Laporan tgl: ' + fmtYmd(d.tanggalLaporan || t.tanggal) + ' (diinput ' + fmtWaktu(d.diinputPada, this.off()) + ')');
    if (d.diedit && d.diedit.length) { L.push('', 'Riwayat edit:'); d.diedit.forEach((e) => L.push('  ' + fmtWaktu(e.waktu, this.off()) + ' · ' + e.user + ' · sebelumnya ' + rp(e.sebelum.nominal) + ' (' + e.sebelum.deskripsi + ')')); }
    const acts = [{ text: 'Salin', icon: 'copy', fn: () => salin(L.join('\n')) }];
    if (t.foto) acts.push({ text: 'Buka Foto', icon: 'camera', fn: () => this.bukaFoto(t.foto) });
    if (this.simple()) this.aksiTx(t, this.isOwner()).filter((x) => x.icon !== 'camera').forEach((x) => acts.push({ text: x.text, icon: x.icon, fn: (m) => { if (m && m.close) m.close(); x.fn(); } }));
    new TextModal(this.app, 'Detail Transaksi', L.join('\n'), acts).open();
  }
  bukaFoto(url) {
    if (/^https?:/.test(url)) { window.open(url); return; }
    const f = this.app.vault.getAbstractFileByPath(url); if (f) this.app.workspace.getLeaf(true).openFile(f); else new Notice('File foto tidak ditemukan: ' + url);
  }
  showNota(t) {
    const d = t.detail || {}, w = fmtWaktu(t.waktu, this.off()), st = this.p.settings.struk || {};
    const toko = (st.nama || 'DocUsaha') + ' · Cabang ' + t.cabang;
    const L = ['*' + toko + '*'];
    if (st.alamat) L.push(st.alamat); if (st.telp) L.push('Telp/WA ' + st.telp);
    L.push('Nota ' + t.id, w + ' ' + this.p.settings.zonaLabel, 'Kasir: ' + t.namaUser, '', 'Pemesan: ' + t.ref);
    if (d.pemesan && d.pemesan.catatan) L.push('Catatan: ' + d.pemesan.catatan);
    L.push('--------------------------------');
    (d.lines || []).forEach((l) => { L.push(l.nama + ' (' + l.tier + ')'); L.push('  ' + l.qty + ' ' + (l.satuan || 'pcs') + ' x ' + rp(l.harga) + ' = ' + rp(l.sub)); });
    L.push('--------------------------------');
    if (d.diskon) L.push('Subtotal: ' + rp(d.subtotal), 'Diskon  : -' + rp(d.diskon));
    L.push('*TOTAL   : ' + rp(t.nominal) + '*');
    if (d.dpPesanan) L.push('DP pesanan: -' + rp(d.dpPesanan));
    L.push('Bayar   : ' + t.metode);
    if (t.metode === 'Kredit') {
      if (d.dp) L.push('DP      : ' + rp(d.dp));
      const sisa = t.nominal - (d.dpPesanan || 0) - (d.dp || 0);
      L.push('Sisa    : ' + rp(sisa));
      if (d.jadwal && d.jadwal.length) { L.push('Jadwal cicilan:'); d.jadwal.forEach((j) => L.push('  ' + j.ke + '. ' + fmtYmd(j.tanggal) + '  ' + rp(j.nominal))); }
      else if (d.jatuhTempo) L.push('Jatuh tempo: ' + fmtYmd(d.jatuhTempo));
    }
    L.push('', st.footer || 'Terima kasih 🙏');
    const teks = L.join('\n'), wa = d.pemesan && d.pemesan.wa;
    new TextModal(this.app, 'Nota Penjualan', teks, [
      { text: 'Cetak', icon: 'printer', cta: true, fn: () => this.cetakNota(t) },
      { text: 'Kirim WA', icon: 'message-circle', fn: () => bukaWA(wa || '', teks) },
      { text: 'Bagikan', icon: 'send', fn: () => bagikan(teks.replace(/\*/g, ''), 'Nota ' + t.id) },
      { text: 'Salin', icon: 'copy', fn: () => salin(teks.replace(/\*/g, '')) }
    ]).open();
  }
  cetakNota(t) {
    const d = t.detail || {}, st = this.p.settings.struk || {}, w = fmtWaktu(t.waktu, this.off());
    const row = (a, b, cls) => '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + a + '</td><td class="r">' + b + '</td></tr>';
    let h = '<div class="c b big">' + esc(st.nama || 'DocUsaha') + '</div><div class="c">Cabang ' + esc(t.cabang) + '</div>';
    if (st.alamat) h += '<div class="c">' + esc(st.alamat) + '</div>';
    if (st.telp) h += '<div class="c">Telp/WA ' + esc(st.telp) + '</div>';
    h += '<hr><table>' + row('No', esc(t.id)) + row('Waktu', esc(w)) + row('Kasir', esc(t.namaUser)) + row('Pemesan', esc(t.ref)) + '</table><hr><table>';
    (d.lines || []).forEach((l) => { h += '<tr><td colspan="2">' + esc(l.nama) + ' <small>(' + esc(l.tier) + ')</small></td></tr>' + row('&nbsp;' + l.qty + ' x ' + angka(l.harga), angka(l.sub)); });
    h += '</table><hr><table>';
    if (d.diskon) h += row('Subtotal', angka(d.subtotal)) + row('Diskon', '-' + angka(d.diskon));
    h += row('<b>TOTAL</b>', '<b>' + rp(t.nominal) + '</b>', 'big');
    if (d.dpPesanan) h += row('DP pesanan', '-' + angka(d.dpPesanan));
    h += row('Bayar', esc(t.metode));
    if (t.metode === 'Kredit') {
      if (d.dp) h += row('DP', angka(d.dp));
      h += row('Sisa', rp(t.nominal - (d.dpPesanan || 0) - (d.dp || 0)));
      if (d.jadwal && d.jadwal.length) { h += '</table><div class="b">Jadwal cicilan</div><table>'; d.jadwal.forEach((j) => { h += row(j.ke + '. ' + fmtYmd(j.tanggal), angka(j.nominal)); }); }
      else if (d.jatuhTempo) h += row('Jatuh tempo', fmtYmd(d.jatuhTempo));
    }
    h += '</table><hr><div class="c">' + esc(st.footer || 'Terima kasih') + '</div><div class="c"><small>DocUsaha · ' + esc(this.p.settings.zonaLabel) + '</small></div>';
    this.cetak(h, this.notaThermal(t), 'Nota ' + t.id);
  }
  notaThermal(t) {
    const d = t.detail || {}, st = this.p.settings.struk || {}, w = lebarKolom(st.kertas), garis = '-'.repeat(w), L = [];
    L.push(tengah((st.nama || 'DocUsaha').toUpperCase(), w), tengah('Cabang ' + t.cabang, w));
    if (st.alamat) L.push(tengah(st.alamat, w)); if (st.telp) L.push(tengah('Telp/WA ' + st.telp, w));
    L.push(garis, baris2('No', t.id, w), baris2('Waktu', fmtWaktu(t.waktu, this.off()), w), baris2('Kasir', t.namaUser || '-', w), baris2('Pemesan', t.ref, w), garis);
    (d.lines || []).forEach((l) => { L.push(bungkus(l.nama + ' (' + l.tier + ')', w)); L.push(baris2('  ' + l.qty + ' x ' + angka(l.harga), angka(l.sub), w)); });
    L.push(garis);
    if (d.diskon) L.push(baris2('Subtotal', angka(d.subtotal), w), baris2('Diskon', '-' + angka(d.diskon), w));
    L.push(baris2('TOTAL', rp(t.nominal), w));
    if (d.dpPesanan) L.push(baris2('DP pesanan', '-' + angka(d.dpPesanan), w));
    L.push(baris2('Bayar', t.metode, w));
    if (t.metode === 'Kredit') {
      if (d.dp) L.push(baris2('DP', angka(d.dp), w));
      L.push(baris2('Sisa', rp(t.nominal - (d.dpPesanan || 0) - (d.dp || 0)), w));
      if (d.jadwal && d.jadwal.length) { L.push('Jadwal cicilan:'); d.jadwal.forEach((j) => L.push(baris2(' ' + j.ke + '. ' + j.tanggal, angka(j.nominal), w))); }
      else if (d.jatuhTempo) L.push(baris2('Jatuh tempo', d.jatuhTempo, w));
    }
    L.push(garis, tengah(st.footer || 'Terima kasih', w), '', '');
    return L.join('\n');
  }
  /* v1.2: di laptop langsung dialog cetak; di HP pilihan kirim ke aplikasi printer Bluetooth / simpan file */
  cetak(html, teks, judul) {
    const st = this.p.settings.struk || {};
    if (!Platform.isMobile) { cetakHTML(html, st.kertas || '58'); return; }
    new TextModal(this.app, judul, teks, [
      { text: 'Kirim ke aplikasi printer', icon: 'printer', cta: true, fn: () => bagikan(teks, judul) },
      { text: 'Simpan file nota', icon: 'download', fn: async () => {
        try { const path = await this.p.tulisFile('Nota', judul.replace(/[^\w\- ]/g, '') + '.html', dokumenNota(html, st.kertas || '58', judul)); new Notice('Nota disimpan di vault: ' + path + '\nBuka file ini dengan browser HP, lalu pilih Cetak / Simpan sebagai PDF.', 9000); }
        catch (e) { new Notice('Gagal menyimpan: ' + e.message); } } },
      { text: 'Dialog cetak', icon: 'printer', fn: () => cetakHTML(html, st.kertas || '58') },
      { text: 'Salin', icon: 'copy', fn: () => salin(teks) }]).open();
  }
  cetakPesanan(x) {
    const st = this.p.settings.struk || {};
    let h = '<div class="c b big">' + esc(st.nama || 'DocUsaha') + '</div><div class="c">TANDA PESANAN · Cabang ' + esc(x.cabang) + '</div><hr>' +
      '<table><tr><td>No</td><td class="r">' + esc(x.id) + '</td></tr><tr><td>Pemesan</td><td class="r">' + esc(x.nama) + '</td></tr><tr><td>Ambil</td><td class="r">' + esc(String(x.jadwalAmbil).replace('T', ' ')) + '</td></tr></table><hr><table>';
    x.items.forEach((l) => { h += '<tr><td>' + esc(l.nama) + ' x' + l.qty + '</td><td class="r">' + angka(l.sub) + '</td></tr>'; });
    h += '</table><hr><table><tr class="big"><td><b>TOTAL</b></td><td class="r"><b>' + rp(x.total) + '</b></td></tr><tr><td>DP</td><td class="r">' + rp(x.dp) + '</td></tr><tr><td>Sisa</td><td class="r">' + rp(x.sisa) + '</td></tr></table><hr><div class="c">Tunjukkan tanda ini saat mengambil pesanan</div>';
    const w = lebarKolom(st.kertas), g = '-'.repeat(w);
    const T = [tengah((st.nama || 'DocUsaha').toUpperCase(), w), tengah('TANDA PESANAN', w), tengah('Cabang ' + x.cabang, w), g, baris2('No', x.id, w), baris2('Pemesan', x.nama, w), baris2('Ambil', String(x.jadwalAmbil).replace('T', ' '), w), g];
    x.items.forEach((l) => { T.push(bungkus(l.nama, w)); T.push(baris2('  ' + l.qty + ' x ' + angka(l.harga), angka(l.sub), w)); });
    T.push(g, baris2('TOTAL', rp(x.total), w), baris2('DP', rp(x.dp), w), baris2('Sisa', rp(x.sisa), w), g, bungkus('Tunjukkan tanda ini saat mengambil pesanan', w), '', '');
    this.cetak(h, T.join('\n'), 'Pesanan ' + x.id);
  }

  /* ---------------- LAPORAN HARIAN — tampilan mengikuti rancangan "DocUsaha 1.4" ---------------- */
  lapCab() { const d = this.s.data; return this.s.cabang !== 'SEMUA' ? this.s.cabang : this.s.lapCabang || d.cabangList[0]; }
  lapHari() { return waktu(this.off()).ymd; }
  bukaLaporan(tgl) { this.s.lap = null; this.s.lapTgl = tgl || this.lapHari(); this.go('laporanharian'); }
  /* true bila ada isian terbuka → penyegaran otomatis tidak menggambar ulang supaya ketikan tidak hilang */
  sedangKetik() {
    if (['laporanharian', 'isianlap', 'hitunglaci', 'dataawal', 'kreditlama', 'daftarbarang'].indexOf(this.s.screen) >= 0) return true;
    const a = document.activeElement;
    return !!(a && this.contentArea && this.contentArea.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName));
  }
  async muatLaporan(reset) {
    const cab = this.lapCab(), tgl = this.s.lapTgl || this.lapHari();
    if (reset || !this.s.lap || this.s.lap.cab !== cab || this.s.lap.tgl !== tgl) this.s.lap = { cab: cab, tgl: tgl, d: null, isian: null, fisik: '', alasan: '', baris: {} };
    const L = this.s.lap;
    try { const d = await this.p.api.call('laporanHarian', { cabang: cab, tanggal: tgl }); if (this.s.lap === L) this.terimaLaporan(d); }
    catch (e) { if (this.s.lap === L) L.err = e.message; }
    if (this.contentArea && ['laporanharian', 'hitunglaci'].indexOf(this.s.screen) >= 0) this.renderContent(true);
  }
  terimaLaporan(d) {
    const L = this.s.lap; L.d = d; L.err = null;
    if (L.fisik === '' && d.laporan) { L.fisik = d.laporan.kasFisik; L.alasan = d.laporan.alasan || ''; }
    this.sinkronBaris(L);
  }
  lapTerkunci(d) { return !!(d.laporan && d.laporan.status !== 'Dibuka'); }

  /* ---------- potongan tampilan ---------- */
  nn(n) { return this.hide() ? '••••••' : angkaMin(n); }
  kartu(el, judul, cls) { const p = el.createDiv({ cls: 'dz-kartu' + (cls ? ' ' + cls : '') }); if (judul) p.createDiv({ cls: 'dz-h2', text: judul }); return p; }
  baris2(el, a, b, cls) { const r = el.createDiv({ cls: 'dz-brs' + (cls ? ' ' + cls : '') }); r.createSpan({ text: a }); r.createSpan({ text: b }); return r; }
  tmb(el, teks, cls, fn) { const b = el.createEl('button', { cls: 'dz-b ' + cls, text: teks, attr: { type: 'button' } }); b.onclick = (e) => { e.stopPropagation(); fn(b); }; return b; }
  label(el, teks, cls) { const l = el.createEl('label', { cls: 'dz-lab' + (cls ? ' ' + cls : '') }); l.createSpan({ text: teks }); return l; }
  inTeks(el, nilai, ubah, opt) {
    opt = opt || {}; const i = el.createEl('input', { cls: 'dz-in' + (opt.cls ? ' ' + opt.cls : ''), type: opt.type || 'text', attr: { placeholder: opt.ph || '' } }); if (opt.aria) i.setAttr('aria-label', opt.aria);
    i.value = nilai === undefined || nilai === null ? '' : nilai;
    if (opt.saran) { const dl = el.createEl('datalist'); dl.id = 'dz' + Math.random().toString(36).slice(2, 9); i.setAttr('list', dl.id); opt.saran.forEach((x) => { dl.createEl('option').value = x; }); }
    i.oninput = () => ubah(i.value); return i;
  }
  /* angka dengan titik ribuan; '' = belum diisi */
  inAngka(el, nilai, ubah, opt) {
    opt = opt || {}; const i = el.createEl('input', { cls: 'dz-in' + (opt.cls ? ' ' + opt.cls : ''), type: 'text', attr: { inputmode: 'numeric', placeholder: opt.ph === undefined ? '0' : opt.ph } }); if (opt.aria) i.setAttr('aria-label', opt.aria);
    if (opt.saran && opt.saran.length) { const dl = el.createEl('datalist'); dl.id = 'dz' + Math.random().toString(36).slice(2, 9); i.setAttr('list', dl.id); opt.saran.forEach((x) => { const o = dl.createEl('option', { text: x[0] }); o.value = angka(x[1]); }); }
    i.value = nilai === '' || nilai === undefined || nilai === null || (!nilai && !opt.nol) ? '' : angka(nilai);
    i.oninput = () => { const a = i.value.replace(/\D/g, ''), n = a === '' ? '' : Number(a); i.value = a === '' ? '' : angka(n); ubah(n); }; return i;
  }
  inPilih(el, ops, nilai, ubah, opt) { opt = opt || {}; const s = el.createEl('select', { cls: 'dz-in dropdown' + (opt.cls ? ' ' + opt.cls : '') }); if (opt.aria) s.setAttr('aria-label', opt.aria); ops.forEach((o) => { const e = s.createEl('option', { text: Array.isArray(o) ? o[1] : o }); e.value = Array.isArray(o) ? o[0] : o; }); s.value = nilai === undefined || nilai === null ? '' : nilai; s.onchange = () => ubah(s.value); return s; }
  lencana(el, st) { const m = { Tersimpan: ['ok', 'Tersimpan'], Belum: ['kuning', 'Belum disimpan'], Dibuka: ['biru', 'Sedang diubah'], 'Minta diubah': ['kuning', 'Minta diubah'], 'Cek ulang': ['merah', 'Cek ulang'], Lunas: ['ok', 'Lunas'], 'Belum lunas': ['kuning', 'Belum lunas'] }[st] || ['kuning', st]; return el.createSpan({ cls: 'dz-lencana is-' + m[0], text: m[1] }); }
  tunggu(body, x) { if (!x) { body.createDiv({ cls: 'docu-spinner' }); return true; } if (x.err) { this.empty(body, x.err, 'triangle-alert'); return true; } return false; }

  /* ---------- beranda ---------- */
  bannerLaporan(el) {
    const d = this.s.data, l = d.laporan; if (!l) return;
    const today = d.tanggalServer || this.lapHari(), hi = l.hari.find((x) => x.tanggal === today) || { status: 'Belum', transaksi: 0 }, own = this.isOwner();
    const b = el.createDiv({ cls: 'dz-hijau' }), t = b.createDiv();
    const isi = !l.awal && own ? ['Laporan Harian belum dimulai', 'Isi tanggal mulai, uang di laci, dan stok awal dulu.', 'Isi data awal', () => this.go('dataawal')]
      : !l.awal ? ['Laporan Harian', 'Data awal belum diisi oleh Owner.', 'Buka laporan', () => this.bukaLaporan()]
        : [hi.status === 'Tersimpan' ? 'Laporan hari ini sudah disimpan' : 'Laporan hari ini belum disimpan', (hi.transaksi ? hi.transaksi + ' catatan sudah masuk.' : 'Belum ada catatan hari ini.') + (l.belum ? ' ' + l.belum + ' hari sebelumnya belum disimpan.' : hi.status !== 'Tersimpan' && hi.transaksi ? ' Tinggal hitung uang di laci.' : ''), this.wide ? 'Buka Laporan Harian' : 'Buka laporan', () => this.bukaLaporan()];
    t.createDiv({ cls: 'dz-hijau-j', text: isi[0] }); t.createDiv({ text: isi[1] }); this.tmb(b, isi[2], 'is-putih', isi[3]);
  }
  angkaHariIni() {
    const d = this.s.data, tx = (d.transaksiHariIni || []), pj = tx.filter((t) => t.jenis === 'PENJUALAN'), kr = pj.filter((t) => t.metode === 'Kredit'), jml = (l) => l.reduce((a, t) => a + (t.nominal || 0), 0);
    const st = tx.filter((t) => t.jenis === 'TRANSFER_KAS' && t.kategori === 'Setor ke Rekening'), kb = tx.filter((t) => t.jenis === 'KASBON');
    return { pcs: pj.reduce((a, t) => a + ((t.detail && t.detail.lines) || []).reduce((x, l) => x + Number(l.qty), 0), 0), kredit: jml(kr), orang: new Set(kr.map((t) => t.ref)).size, setor: jml(st), kasbon: jml(kb) };
  }
  berandaLebar(c) {
    const d = this.s.data, sm = d.summary, h = this.angkaHariIni();
    this.appBar(c, 'Beranda', (a) => this.tmb(a, 'Kasir', 'is-utama', () => new KasirModal(this.app, this).open()), tglPanjang(d.tanggalServer || this.lapHari()));
    const body = c.createDiv({ cls: 'dz-isi' });
    this.bannerLaporan(body);
    const g = body.createDiv({ cls: 'dz-angka' });
    [['Penjualan hari ini', sm.omzetHariIni, h.pcs + ' barang', () => this.chip('pesanan')], ['Kas laci', sm.kasLaci, h.setor ? 'Setelah setor ' + this.nn(h.setor) : 'Uang tunai di laci', () => this.go('kaskecil')],
      ['Kredit baru', h.kredit, h.orang + ' pelanggan', () => this.go('kredit')], ['Pengeluaran', sm.pengeluaranHariIni, h.kasbon ? 'Belum termasuk kasbon ' + this.nn(h.kasbon) : 'Hari ini', () => this.go('pengeluaran')]].forEach((x) => {
      const k = g.createDiv({ cls: 'dz-kartu is-klik' }); k.createDiv({ cls: 'dz-redup', text: x[0] }); k.createDiv({ cls: 'dz-besar', text: this.nn(x[1]) }); k.createDiv({ cls: 'dz-kecil', text: x[2] }); k.onclick = x[3];
    });
    if (d.laporan) {
      const k = this.kartu(body, 'Laporan 7 hari terakhir'), r = k.createDiv({ cls: 'dz-7' });
      d.laporan.hari.forEach((x) => { const b = r.createEl('button', { cls: 'dz-hari is-' + (x.status === 'Tersimpan' ? 'ok' : x.status === 'Cek ulang' ? 'merah' : 'kuning') }); b.createDiv({ cls: 'dz-tebal', text: tglPendek(x.tanggal) }); b.createDiv({ cls: 'dz-kecil', text: x.status }); b.onclick = () => this.bukaLaporan(x.tanggal); });
    }
    const al = this.daftarPeringatan();
    if (al.length) { const k = this.kartu(body, 'Perlu perhatian'); al.forEach((x) => { const r = k.createDiv({ cls: 'dz-brs is-klik' }); r.createSpan({ text: x[1] }); r.createSpan({ cls: 'dz-hj', text: 'Lihat' }); r.onclick = x[2]; }); }
    const m = body.createDiv(); m.createDiv({ cls: 'dz-h2', text: 'Menu utama' }); const mg = m.createDiv({ cls: 'dz-menu' });
    [['Laporan Harian', () => this.bukaLaporan()], ['Penjualan', () => new KasirModal(this.app, this).open()], ['Barang Masuk', () => this.formBarangMasuk()], ['Pengeluaran Harian', () => this.go('pengeluaran')], ['Kredit (Piutang)', () => this.go('kredit')], ['Kas Kecil (Laci)', () => this.go('kaskecil')], ['Stok Barang', () => this.go('stok')], ['Riwayat', () => this.go('riwayat')]]
      .forEach((x, i) => { const b = mg.createEl('button', { cls: 'dz-menu-b' + (i ? '' : ' is-hijau'), text: x[0] }); b.onclick = x[1]; });
    return body;
  }

  /* ---------- laporan harian ---------- */
  subTanggal(el) {
    const tgl = this.s.lapTgl || this.lapHari(), pindah = (t) => { if (t && t <= this.lapHari()) { this.s.lapTgl = t; this.s.lap = null; this.renderContent(); this.muatLaporan(true); } };
    const w = el.createDiv({ cls: 'dz-tgl' });
    const p = w.createEl('button', { cls: 'dz-pn', attr: { 'aria-label': 'Hari sebelumnya' } }); ic(p, 'chevron-left'); p.onclick = () => pindah(addDays(tgl, -1));
    const t = w.createEl('label', { cls: 'dz-tgl-t' }); t.createSpan({ text: tglPanjang(tgl) });
    const i = t.createEl('input', { type: 'date', attr: { max: this.lapHari(), 'aria-label': 'Pilih tanggal laporan' } }); i.value = tgl; i.onchange = () => pindah(i.value); t.onclick = () => { try { i.showPicker(); } catch (e) { /* perangkat lama */ } };
    const n = w.createEl('button', { cls: 'dz-pn', attr: { 'aria-label': 'Hari berikutnya' } }); ic(n, 'chevron-right'); n.disabled = tgl >= this.lapHari(); n.onclick = () => pindah(addDays(tgl, 1));
    if (this.isOwner() && this.s.cabang === 'SEMUA') this.inPilih(w, this.s.data.cabangList.map((x) => [x, 'Cabang ' + x]), this.lapCab(), (x) => { this.s.lapCabang = x; this.s.lap = null; this.renderContent(); this.muatLaporan(true); }, { aria: 'Cabang', cls: 'is-pendek' });
  }
  scrLaporanHarian(c) {
    const L = this.s.lap, siap = L && L.d;
    this.appBar(c, 'Laporan Harian', (a) => {
      if (this.wide) {
        this.tmb(a, 'Laporan lama', 'is-biasa', () => this.go('laporanlama', { lamaTgl: this.s.lapTgl })); this.tmb(a, 'Daftar barang', 'is-biasa', () => this.go('daftarbarang')); this.tmb(a, 'Lihat laporan jadi', 'is-biasa', () => { if (siap) this.laporanJadi(this.s.lap.d); });
        if (siap && (!this.lapTerkunci(L.d) || L.d.status === 'Cek ulang')) this.tmb(a, L.d.laporan ? 'Simpan ulang laporan' : 'Simpan laporan', 'is-utama', (b) => this.simpanLap(b));
      } else { this.btn(a, '', 'history', () => this.go('laporanlama', { lamaTgl: '' }), 'docu-icon-btn'); this.btn(a, '', 'printer', () => { if (siap) this.laporanJadi(this.s.lap.d); }, 'docu-icon-btn'); }
    }, (el) => this.subTanggal(el));
    const body = c.createDiv({ cls: 'dz-isi' });
    if (this.tunggu(body, L && (L.d || L.err) ? (L.err ? { err: L.err } : L.d) : null)) return;
    const d = L.d; this.pesanLaporan(body, L);
    if (!this.wide) { this.laporanHP(body, L); return; }
    const k = body.createDiv({ cls: 'dz-kolom' }), kiri = k.createDiv({ cls: 'dz-kol' }); L.kanan = k.createDiv({ cls: 'dz-kol' });
    const kunci = this.lapTerkunci(d), awal = L.baris;
    /* penjualan */
    const pj = this.kartu(kiri), ph = pj.createDiv({ cls: 'dz-kepala' }); ph.createDiv({ cls: 'dz-h2', text: 'Penjualan' }); const tk = ph.createDiv({ cls: 'dz-15' }); tk.createSpan({ text: 'Total keluar ' }); tk.createEl('strong', { text: d.keluar + ' barang' });
    const list = d.transaksi.filter((t) => t.jenis === 'PENJUALAN');
    list.forEach((t) => {
      const D = L.isian && L.isian.id === t.id ? L.isian : null, b = this.barisLap(t), w = pj.createDiv({ cls: 'dz-jual' }), r = w.createDiv({ cls: 'dz-jual-r' });
      const x = r.createDiv({ cls: 'docu-grow' }); x.createDiv({ cls: 'dz-15 dz-tebal', text: b[0] }); x.createDiv({ cls: 'dz-redup', text: b[1] }); r.createDiv({ cls: 'dz-15 dz-tebal dz-num', text: this.nn(t.nominal) });
      if (kunci || (t.detail || {}).pesananId) this.tmb(r, 'Lihat', 'is-link', () => this.detailTx(t)); else this.tmb(r, D ? 'Tutup' : 'Ubah', 'is-link', () => { if (D) this.tutupIsian(); else this.bukaIsian('penjualan', t); });
      if (D) this.formJual(w.createDiv({ cls: 'dz-abu' }), D);
    });
    if (!list.length && !(L.isian && !L.isian.id)) pj.createDiv({ cls: 'dz-redup', text: 'Belum ada penjualan.' });
    if (L.isian && !L.isian.id && L.isian.sek === 'penjualan') this.formJual(pj.createDiv({ cls: 'dz-abu' }), L.isian);
    else if (!kunci) this.tmb(pj.createDiv(), 'Tambah penjualan', 'is-lembut', () => this.bukaIsian('penjualan')).dataset.sek = 'penjualan';
    /* baris isian langsung */
    const tambah = (p, sek, teks) => { if (!kunci) this.tmb(p, teks, 'is-lembut', () => { const r = { sek: sek, id: '', v: this.isianKosong(sek) }; awal[sek].push(r); this.renderContent(true); const e = r.el && r.el.querySelector('select,input'); if (e) e.focus(); }).dataset.sek = sek; };
    const by = this.kartu(kiri, 'Pembayaran kredit', 'is-10'); if (!awal.bayarKredit.length) by.createDiv({ cls: 'dz-redup', text: 'Belum ada pembayaran kredit.' }); awal.bayarKredit.forEach((r) => this.barisIsian(by, L, r, kunci)); tambah(by.createDiv(), 'bayarKredit', 'Tambah pembayaran kredit');
    const ms = this.kartu(kiri, '', 'is-10'), mh = ms.createDiv({ cls: 'dz-kepala' }); mh.createDiv({ cls: 'dz-h2', text: 'Barang masuk' }); tambah(mh, 'masuk', 'Tambah barang masuk'); if (!awal.masuk.length) ms.createDiv({ cls: 'dz-redup', text: 'Tidak ada barang masuk.' }); awal.masuk.forEach((r) => this.barisIsian(ms, L, r, kunci));
    const ug = this.kartu(kiri, 'Uang keluar dan setor bank', 'is-8'); awal.uang.forEach((r) => this.barisIsian(ug, L, r, kunci));
    this.uangLain(ug, d); if (!awal.uang.length && !d.transaksi.some((t) => t.jenis === 'GAJI')) ug.createDiv({ cls: 'dz-redup', text: 'Belum ada uang keluar.' }); tambah(ug.createDiv(), 'uang', 'Tambah uang keluar atau setoran');
    this.stokLain(kiri, d);
    this.gambarKanan(L);
  }
  uangLain(el, d) {
    const L = this.s.lap, bolehGaji = this.isOwner() && L && L.d === d && !this.lapTerkunci(d);
    d.transaksi.filter((t) => t.jenis === 'GAJI').forEach((t) => {
      const k = this.s.data.karyawan.find((x) => x.id === (t.detail || {}).karyawanId), r = el.createDiv({ cls: 'dz-gaji' }), x = r.createDiv({ cls: 'docu-grow is-klik' }); x.createDiv({ cls: 'dz-tebal', text: t.deskripsi }); x.createDiv({ cls: 'dz-redup', text: (t.metode === 'Kas Laci' ? 'Dari kas laci' : 'Lewat transfer') + ((t.detail.slip || {}).potong ? ', kasbon dipotong ' + this.nn(t.detail.slip.potong) : '') }); x.onclick = () => this.detailTx(t);
      r.createDiv({ cls: 'dz-tebal dz-num', text: t.nominal === null ? '••••' : this.nn(t.nominal) });
      if (bolehGaji) { if (k) this.tmb(r, 'Ubah', 'is-link', () => this.formGaji(k, { L: L, tx: t })); this.tmb(r, 'Hapus', 'is-teks', () => this.hapusGaji(L, t)); }
    });
    d.transaksi.filter((t) => ['UANG_KELUAR', 'DP_PESANAN', 'REFUND_DP', 'OPNAME_KAS'].indexOf(t.jenis) >= 0 || (t.jenis === 'TRANSFER_KAS' && t.kategori !== 'Setor ke Rekening')).forEach((t) => { const b = this.barisLap(t); this.baris2(el, b[0] + (b[1] && b[1] !== b[0] ? ', ' + b[1] : ''), b[2] === null ? '••••' : this.nn(b[2]), 'is-klik').onclick = () => this.detailTx(t); });
    d.kasbonMenunggu.forEach((k) => { const r = this.baris2(el, 'Kasbon ' + k.nama + ', menunggu persetujuan Owner', this.nn(k.nominal)); if (this.isOwner()) { r.addClass('is-klik'); r.onclick = () => this.go('kasbon', { kasbonTab: 'kasbon' }); } });
  }
  stokLain(el, d) { const l = d.transaksi.filter((t) => ['RUSAK', 'MUTASI', 'PENYESUAIAN'].indexOf(t.jenis) >= 0); if (!l.length) return; const k = this.kartu(el, 'Perubahan stok lain'); l.forEach((t) => { this.baris2(k, t.deskripsi, (JENIS[t.jenis] || {}).label, 'is-klik').onclick = () => this.detailTx(t); }); }
  pesanLaporan(el, L) {
    const d = L.d, own = this.isOwner(), st = d.laporan && d.laporan.status, tp = tglPendek(d.tanggal);
    const kotak = (cls, teks, tombol) => { const b = el.createDiv({ cls: 'dz-pesan is-' + cls }); b.createDiv({ cls: 'docu-grow', text: teks }); (tombol || []).forEach((t) => this.tmb(b, t[0], t[2] || 'is-biasa', t[1])); };
    const ubah = [own ? 'Ubah laporan' : 'Ajukan perubahan', () => this.go('laporanlama', { lamaTgl: d.tanggal })];
    if (!d.awal) kotak('kuning', own ? 'Data awal belum diisi. Isi tanggal mulai, uang di laci, dan stok supaya hitungannya benar.' : 'Data awal belum diisi oleh Owner, jadi saldo dan stok bisa belum benar.', own ? [['Isi data awal', () => this.go('dataawal'), 'is-utama']] : []);
    if (d.status === 'Cek ulang') kotak('kuning', 'Hitungan laporan ini berubah sejak disimpan. Saldo sekarang ' + this.nn(d.kas.akhir) + ', waktu disimpan ' + this.nn(d.laporan.kasSistem) + '. Periksa, lalu simpan ulang.', [ubah]);
    else if (st === 'Tersimpan') kotak('ok', 'Tersimpan oleh ' + d.laporan.namaUser + ', ' + fmtWaktu(d.laporan.disimpan, this.off()) + '.', [ubah]);
    else if (st === 'Minta diubah') kotak('kuning', 'Admin minta mengubah laporan ini.', [[own ? 'Lihat permintaan' : 'Lihat', () => this.go('laporanlama', { lamaTgl: d.tanggal })]]);
    else if (st === 'Dibuka') kotak('biru', 'Laporan ' + tp + ' sedang diubah. ' + (L.dampak || 'Hari berikutnya ikut dihitung ulang.') + ' Setelah selesai, simpan ulang laporan ini.');
    else if (d.kemarinBelum) kotak('kuning', 'Laporan hari sebelumnya belum disimpan.', [['Buka ' + tglPendek(addDays(d.tanggal, -1)), () => this.bukaLaporan(addDays(d.tanggal, -1))]]);
    else if (d.awal && this.wide) el.createDiv({ cls: 'dz-status', text: d.tanggal === d.awal.tanggal ? 'Stok awal dan saldo awal terisi dari data awal.' : 'Stok awal dan saldo awal terisi dari laporan ' + tglPendek(addDays(d.tanggal, -1)) + '.' });
  }
  /* isi satu baris catatan: judul, rincian, jumlah */
  barisLap(t) {
    const x = t.detail || {}, m = String(t.metode || '');
    if (t.jenis === 'PENJUALAN') return [(t.ref && t.ref !== 'Pelanggan Umum' ? t.ref : 'Umum') + ', ' + m.toLowerCase(), (x.lines || []).map(teksBarang).join(', ') + (x.alasanHarga ? '. Harga khusus: ' + x.alasanHarga : ''), t.nominal];
    if (t.jenis === 'CICILAN') return [t.ref + ', ' + (m === 'Kas Laci' ? 'tunai' : 'transfer'), x.tanggalKredit ? 'Kredit ' + tglPendek(x.tanggalKredit) : '', t.nominal];
    if (t.jenis === 'BARANG_MASUK') return [x.nama || t.deskripsi, x.supplier || 'Barang masuk', null, x.qty];
    if (['RUSAK', 'MUTASI', 'PENYESUAIAN'].indexOf(t.jenis) >= 0) return [(JENIS[t.jenis] || {}).label, t.deskripsi, null];
    const plus = ['UANG_MASUK', 'DP_PESANAN'].indexOf(t.jenis) >= 0 || (t.jenis === 'TRANSFER_KAS' && t.kategori !== 'Setor ke Rekening') || (t.jenis === 'OPNAME_KAS' && t.kategori === 'Lebih');
    const lab = t.jenis === 'TRANSFER_KAS' ? (plus ? 'Isi kas laci' : 'Setor bank') : (JENIS[t.jenis] || {}).label.replace(' Harian', '');
    return [t.deskripsi || lab, lab + (m && m !== 'Kas Laci' && t.jenis !== 'TRANSFER_KAS' ? ', lewat rekening' : ''), t.nominal === null ? null : plus ? t.nominal : -t.nominal];
  }

  /* ---------- baris yang langsung tersimpan (laptop) ---------- */
  isianKosong(sek) { return sek === 'bayarKredit' ? { piutangId: '', nominal: '', sumber: 'Rekening/QRIS' } : sek === 'masuk' ? { sku: '', qty: '', supplier: '' } : { j: 'pengeluaran', keterangan: '', karyawanId: '', nominal: '', kategori: '' }; }
  isianDari(t) {
    const x = t.detail || {}, tf = t.metode === 'Rekening/QRIS';
    if (t.jenis === 'CICILAN') return { piutangId: x.piutangId, nominal: t.nominal, sumber: t.metode };
    if (t.jenis === 'BARANG_MASUK') return { sku: x.sku, qty: x.qty, supplier: x.supplier || '' };
    const j = t.jenis === 'KASBON' ? 'kasbon' : t.jenis === 'TRANSFER_KAS' ? 'setor' : t.jenis === 'UANG_MASUK' ? (tf ? 'uangMasukTf' : 'uangMasuk') : tf ? 'pengeluaranTf' : 'pengeluaran';
    return { j: j, keterangan: j === 'setor' ? String(t.deskripsi || '').replace(/^Setor (ke Rekening)?\s*/i, '') : j === 'kasbon' ? '' : t.deskripsi, karyawanId: x.karyawanId || '', nominal: t.nominal, kategori: t.jenis === 'PENGELUARAN' ? t.kategori : '' };
  }
  sekDari(t) { return t.jenis === 'CICILAN' ? 'bayarKredit' : t.jenis === 'BARANG_MASUK' ? 'masuk' : ['PENGELUARAN', 'KASBON', 'UANG_MASUK'].indexOf(t.jenis) >= 0 || (t.jenis === 'TRANSFER_KAS' && t.kategori === 'Setor ke Rekening') ? 'uang' : ''; }
  sinkronBaris(L) {
    const B = L.baris = L.baris || {}; ['bayarKredit', 'masuk', 'uang'].forEach((s) => {
      const tx = L.d.transaksi.filter((t) => this.sekDari(t) === s), lama = B[s] || [];
      B[s] = lama.filter((r) => !r.id || tx.some((t) => t.id === r.id)); tx.forEach((t) => { const r = B[s].find((y) => y.id === t.id); if (r) r.tx = t; else { const v = this.isianDari(t); B[s].push({ sek: s, id: t.id, tx: t, v: v, simpan: JSON.stringify(v) }); } });
    });
  }
  /* bentuk yang dikirim ke server */
  dataIsian(r) {
    const v = r.v; if (r.sek !== 'uang') return { jenis: r.sek, data: v };
    const tf = /Tf$/.test(v.j), j = v.j.replace('Tf', '');
    return { jenis: j, data: { keterangan: v.keterangan, karyawanId: v.karyawanId, nominal: v.nominal, sumber: tf ? 'Rekening/QRIS' : 'Kas Laci', kategori: j === 'pengeluaran' ? v.kategori || tebakKategori(v.keterangan, this.s.data.kategoriPengeluaran) : '' } };
  }
  opsiKredit(L, r) {
    const sen = r.tx && r.tx.detail ? r.tx.detail.piutangId : '';
    const l = L.d.piutang.map((x) => ({ id: x.id, nama: x.nama, tanggal: x.tanggal, lama: x.lama, sisa: x.sisa + (sen === x.id ? r.tx.nominal : 0) }));
    if (sen && !l.some((x) => x.id === sen)) l.push({ id: sen, nama: r.tx.ref, tanggal: r.tx.detail.tanggalKredit || '', sisa: r.tx.nominal });
    return l.sort((a, b) => a.nama.localeCompare(b.nama) || (a.tanggal > b.tanggal ? 1 : -1));
  }
  barisIsian(p, L, r, kunci) {
    const w = p.createDiv(), b = w.createDiv({ cls: 'dz-baris' }), v = r.v, st = w.createDiv({ cls: 'dz-st' }); r.el = b;
    const simpan = () => { if (r.hapus) return; /* jeda singkat: tulisan status tidak boleh menggeser tombol yang sedang diklik */ L.antre = (L.antre || Promise.resolve()).then(() => new Promise((f) => setTimeout(f, 200))).then(() => this.simpanBaris(L, r)); };
    r.tampil = () => { st.setText(r.err || r.st || ''); st.className = 'dz-st' + (r.err ? ' is-bad' : r.proses ? ' is-redup' : ''); };
    const lebar = (e, f) => { e.style.flex = f; return e; };
    if (r.sek === 'bayarKredit') {
      const l = this.opsiKredit(L, r), nama = (x) => x.nama + ', ' + (x.lama ? 'kredit lama ' : '') + tglPendek(x.tanggal) + ', sisa ' + angka(x.sisa); let nom;
      const s = lebar(this.inPilih(b, [['', l.length ? 'Pilih kredit yang dibayar' : 'Tidak ada kredit yang belum lunas']].concat(l.map((x) => [x.id, nama(x)]), [['+', '+ Tambah kredit lama']]), v.piutangId, (x) => { if (x === '+') { s.value = v.piutangId; this.go('kreditlama'); return; } v.piutangId = x; const k = l.find((y) => y.id === x); if (k) { v.nominal = k.sisa; nom.value = angka(k.sisa); } simpan(); }, { aria: 'Kredit yang dibayar' }), '4 1 260px');
      nom = lebar(this.inAngka(b, v.nominal, (n) => { v.nominal = n; }, { aria: 'Jumlah dibayar' }), '1 1 100px');
      lebar(this.inPilih(b, [['Rekening/QRIS', 'Transfer'], ['Kas Laci', 'Tunai']], v.sumber, (x) => { v.sumber = x; simpan(); }, { aria: 'Diterima lewat' }), '1 1 112px');
    } else if (r.sek === 'masuk') {
      lebar(this.inPilih(b, [['', 'Pilih barang']].concat(this.s.data.barang.filter((x) => x.cabang === L.cab).map((x) => [x.sku, x.nama])), v.sku, (x) => { v.sku = x; simpan(); }, { aria: 'Barang masuk' }), '1.4 1 130px');
      lebar(this.inAngka(b, v.qty, (n) => { v.qty = n; }, { aria: 'Jumlah masuk', ph: 'Jumlah' }), '1 1 90px'); lebar(this.inTeks(b, v.supplier, (x) => { v.supplier = x; }, { aria: 'Supplier', ph: 'Supplier, boleh kosong' }), '1.8 1 150px');
    } else {
      lebar(this.inPilih(b, this.isOwner() ? JENIS_UANG.concat(JENIS_GAJI) : JENIS_UANG, v.j, (x) => { if (/^gaji/.test(x)) { if (!r.id) L.baris[r.sek] = L.baris[r.sek].filter((y) => y !== r); this.renderContent(true); this.mulaiGaji(L, x === 'gajiTf' ? 'Rekening/QRIS' : 'Kas Laci'); return; } v.j = x; this.renderContent(true); simpan(); }, { aria: 'Jenis' }), '1 1 130px');
      const kar = this.s.data.karyawan.filter((k) => k.cabang === L.cab);
      if (v.j === 'kasbon') lebar(this.inPilih(b, [['', kar.length ? 'Pilih karyawan' : 'Belum ada karyawan']].concat(kar.map((k) => [k.id, k.nama])), v.karyawanId, (x) => { v.karyawanId = x; simpan(); }, { aria: 'Karyawan' }), '1.6 1 140px');
      else lebar(this.inTeks(b, v.keterangan, (x) => { v.keterangan = x; v.kategori = ''; }, { aria: 'Keterangan', ph: v.j === 'setor' ? 'Bank, mis. BRI' : 'Keterangan', saran: v.j === 'setor' ? ['BRI', 'BNI', 'BCA', 'Mandiri'] : null }), '1.6 1 140px');
      lebar(this.inAngka(b, v.nominal, (n) => { v.nominal = n; }, { aria: 'Jumlah uang' }), '1 1 100px');
    }
    b.querySelectorAll('input').forEach((i) => { i.onblur = simpan; i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); }; });
    if (kunci) b.querySelectorAll('input,select').forEach((i) => { i.disabled = true; });
    else this.tmb(b, 'Hapus', 'is-teks', () => this.hapusBaris(L, r));
    if (r.sek === 'bayarKredit' && r.tx) { const s = L.d.piutang.find((x) => x.id === v.piutangId); r.st = s ? 'Sisa setelah dibayar ' + angka(s.sisa) + '.' : 'Lunas.'; }
    r.tampil();
  }
  async simpanBaris(L, r) {
    const kunci = JSON.stringify(r.v); if (r.hapus || kunci === r.simpan) return;
    const k = this.dataIsian(r), salah = this.cekIsian({ jenis: k.jenis, v: k.data });
    r.err = r.id && salah ? salah : ''; if (salah) { r.tampil(); return; }
    if (!r.opId) r.opId = kodeOp(); r.proses = true; r.st = 'Menyimpan…'; r.tampil();
    try {
      const x = await this.p.api.write('laporanTx', { cabang: L.cab, tanggal: L.tgl, jenis: k.jenis, aksi: r.id ? 'ubah' : 'tambah', id: r.id, data: k.data, _opId: r.opId }, 'Laporan ' + L.tgl);
      r.proses = false; r.opId = null; r.simpan = kunci; r.st = 'Tersimpan.';
      if (!x.transaksi) { r.hapus = true; L.baris[r.sek] = L.baris[r.sek].filter((y) => y !== r); if (this.s.lap === L) await this.muatLaporan(false); return; }
      r.id = x.transaksi.id; r.tx = x.transaksi; this.catatDampak(L, x);
      if (this.s.lap !== L) return;
      if (x.isi) this.terimaLaporan(x.isi); if (r.sek === 'bayarKredit' && x.piutang) r.st = x.piutang.sisa ? 'Sisa setelah dibayar ' + angka(x.piutang.sisa) + '.' : 'Lunas.';
      r.tampil(); this.gambarKanan(L); this.refresh(false, true);
    } catch (e) { r.proses = false; r.st = ''; r.err = e.message || String(e); if (e.code !== 'NETWORK') r.opId = null; r.tampil(); }
  }
  hapusBaris(L, r) {
    const buang = () => { r.hapus = true; L.baris[r.sek] = L.baris[r.sek].filter((y) => y !== r); };
    if (!r.id && !r.proses) { buang(); this.renderContent(true); return; }
    new ConfirmModal(this.app, 'Hapus catatan ini?', 'Stok, kas, dan kredit dikembalikan seperti sebelum catatan ini.', 'Hapus', async () => {
      await (L.antre || Promise.resolve()); const x = await this.p.api.write('laporanTx', { cabang: L.cab, tanggal: L.tgl, aksi: 'hapus', id: r.id }, 'Laporan ' + L.tgl); buang(); this.catatDampak(L, x);
      if (x.isi) this.terimaLaporan(x.isi); this.renderContent(true); this.refresh(false, true);
    }, true).open();
  }
  catatDampak(L, x) {
    if (!x.dibuka || !x.dampak) return; const S = this.s.dampakUbah = this.s.dampakUbah || {}, k = L.cab + '|' + L.tgl, a = S[k] = S[k] || {};
    x.dampak.stok.forEach((s) => { a[s.nama] = (a[s.nama] || 0) + s.delta; if (!a[s.nama]) delete a[s.nama]; });
    const t = Object.keys(a).map((n) => 'stok ' + n + (a[n] > 0 ? ' naik ' : ' turun ') + Math.abs(a[n])), kd = x.isi ? x.isi.kas.akhir - x.isi.laporan.kasSistem : 0; if (kd) t.push('kas' + (kd > 0 ? ' naik ' : ' turun ') + angka(Math.abs(kd)));
    L.dampak = t.length ? 'Yang ikut berubah sampai hari ini: ' + t.join(', ') + '.' : '';
  }

  /* ---------- kas, pemeriksaan, stok ---------- */
  gambarKanan(L) {
    if (!L.kanan || !L.kanan.isConnected) return; const el = L.kanan, d = L.d, fokus = document.activeElement && document.activeElement.id === 'dz-laci'; el.empty();
    const k = this.kartu(el, 'Kas laci', 'is-6'); this.rincianKas(k, d);
    const lb = k.createEl('label', { cls: 'dz-laci' }); lb.createSpan({ text: 'Uang di laci' }); const cek = this.kotakCek(el, L), i = this.inAngka(lb, L.fisik, (n) => { L.fisik = n; cek(); }, { nol: true, ph: 'Hitung dulu' }); i.id = 'dz-laci'; i.disabled = this.lapTerkunci(d) && d.status !== 'Cek ulang'; if (fokus) i.focus();
    const s = this.kartu(el, 'Stok, dihitung otomatis'), t = s.createEl('table', { cls: 'dz-tabel' }), h = t.createEl('thead').createEl('tr'); ['Barang', 'Awal', 'Masuk', 'Keluar', 'Sisa'].forEach((x) => h.createEl('th', { text: x }));
    const b = t.createEl('tbody'); d.stok.forEach((x) => { const r = b.createEl('tr', { cls: x.masuk || x.keluar ? 'is-gerak' : '' }); [x.nama, x.awal, x.masuk || '', x.keluar || '', x.sisa === 0 ? 'Habis' : x.sisa].forEach((y, n) => r.createEl('td', { cls: n === 4 && x.sisa < 0 ? 'is-bad' : '', text: String(y) })); });
  }
  rincianKas(el, d) {
    const k = d.kas; [['Saldo awal', k.awal], ['Penjualan tunai', k.penjualan], ['Kredit dibayar tunai', k.kreditDibayar], ['Uang masuk lain', k.uangMasuk], ['Pengeluaran', k.pengeluaran], ['Kasbon', k.kasbon], ['Setor bank', k.setor]].forEach((x) => this.baris2(el, x[0], this.nn(x[1]), 'is-polos'));
    [['Diisi dari rekening', k.isiKas], ['Gaji', k.gaji], ['Uang keluar lain', k.keluarLain], ['Selisih hitung laci', k.hitungLaci]].forEach((x) => { if (x[1]) this.baris2(el, x[0], this.nn(x[1]), 'is-polos'); });
    this.baris2(el, 'Saldo akhir', this.nn(k.akhir), 'is-akhir'); this.baris2(el, 'Masuk lewat transfer', this.nn(d.transfer), 'is-polos is-redup'); this.baris2(el, 'Kredit baru', this.nn(d.kreditBaru), 'is-polos is-redup');
  }
  /* kotak hijau "Semua cocok" / kuning "perlu diperiksa" */
  kotakCek(el, L) {
    const w = el.createDiv({ cls: 'dz-cek', attr: { 'aria-live': 'polite' } });
    const gambar = () => {
      const d = L.d, minus = d.stok.filter((s) => s.sisa < 0), x = L.fisik === '' ? 0 : L.fisik - d.kas.akhir, a = []; w.empty();
      if (this.lapTerkunci(d) && d.status !== 'Cek ulang') { w.className = 'dz-cek is-ok'; w.createDiv({ cls: 'dz-h2', text: 'Laporan tersimpan' }); w.createDiv({ text: d.laporan.selisih ? 'Uang di laci ' + (d.laporan.selisih < 0 ? 'kurang ' : 'lebih ') + angka(Math.abs(d.laporan.selisih)) + ': ' + d.laporan.alasan : 'Uang di laci sama dengan saldo.' }); return; }
      if (minus.length) a.push('Stok minus: ' + minus.map((s) => s.nama + ' ' + s.sisa).join(', ') + '. Perbaiki dulu.'); if (d.kas.akhir < 0) a.push('Saldo kas minus. Periksa uang keluar dan setoran.');
      if (L.fisik === '') a.push('Uang di laci belum diisi.'); if (x) a.push('Uang di laci ' + (x < 0 ? 'kurang ' : 'lebih ') + angka(Math.abs(x)) + ' dari saldo.');
      w.className = 'dz-cek is-' + (a.length ? 'kuning' : 'ok'); w.createDiv({ cls: 'dz-h2', text: a.length ? a.length + ' perlu diperiksa' : 'Semua cocok' }); (a.length ? a : ['Stok cukup, dan uang di laci sama dengan saldo.']).forEach((t) => w.createDiv({ text: t }));
      if (x && !minus.length && d.kas.akhir >= 0) { const l = this.label(w, 'Alasan, kalau memang benar begitu'); this.inTeks(l, L.alasan, (t) => { L.alasan = t; }, { ph: 'mis. salah kembalian' }); if (this.wide) this.tmb(w, 'Simpan dengan alasan', 'is-utama', (b) => this.simpanLap(b)); }
      if (L.galat) w.createDiv({ cls: 'dz-galat', text: L.galat, attr: { role: 'alert' } });
    };
    L.cekUlang = gambar; gambar(); return () => { L.galat = ''; gambar(); };
  }
  async simpanLap(b) {
    const L = this.s.lap, galat = (t) => { L.galat = t; if (L.cekUlang) L.cekUlang(); new Notice(t, 6000); };
    b.disabled = true;
    try {
      await new Promise((r) => setTimeout(r, 0)); await (L.antre || Promise.resolve()); const d = L.d;
      const kurang = [].concat.apply([], Object.values(L.baris)).filter((r) => JSON.stringify(r.v) !== r.simpan && JSON.stringify(r.v) !== JSON.stringify(this.isianKosong(r.sek)));
      if (L.isian) return galat('Masih ada penjualan yang belum disimpan. Simpan atau tutup dulu.');
      if (kurang.length) { kurang.forEach((r) => { const k = this.dataIsian(r); r.err = r.err || this.cekIsian({ jenis: k.jenis, v: k.data }); if (r.tampil) r.tampil(); }); return galat('Ada baris yang belum lengkap. Lengkapi atau hapus dulu.'); }
      if (L.fisik === '') { const i = this.contentArea.querySelector('#dz-laci'); galat('Isi dulu uang di laci.'); if (i) i.focus(); return; }
      if (L.fisik !== d.kas.akhir && !String(L.alasan || '').trim()) return galat('Uang di laci tidak sama dengan saldo. Isi alasannya dulu.');
      const r = await this.p.api.write('simpanLaporan', { cabang: L.cab, tanggal: L.tgl, fisik: L.fisik, alasan: L.fisik !== d.kas.akhir ? L.alasan : '' }, 'Laporan ' + L.tgl);
      L.dampak = ''; L.galat = ''; if (this.s.dampakUbah) delete this.s.dampakUbah[L.cab + '|' + L.tgl]; new Notice('Laporan ' + tglPendek(L.tgl) + ' tersimpan'); this.refresh(false, true);
      if (r.isi) this.terimaLaporan(r.isi); else await this.muatLaporan(false);
      if (this.s.screen === 'hitunglaci') this.back(); else this.renderContent(true);
    } catch (e) { galat(e.message || String(e)); } finally { b.disabled = false; }
  }

  /* ---------- laporan di HP ---------- */
  laporanHP(body, L) {
    const d = L.d, kunci = this.lapTerkunci(d), bag = (judul, sek, list) => {
      const k = this.kartu(body, '', 'is-hp'), h = k.createDiv({ cls: 'dz-kepala' }); h.createDiv({ cls: 'dz-h3', text: judul }); if (!kunci) this.tmb(h, 'Tambah', 'is-link', () => this.bukaIsian(sek)).dataset.sek = sek;
      list.forEach((t) => { const b = this.barisLap(t), r = k.createDiv({ cls: 'dz-hpb' }), x = r.createDiv({ cls: 'docu-grow' }); x.createDiv({ cls: 'dz-tebal', text: b[0] }); if (b[1]) x.createDiv({ cls: 'dz-redup', text: b[1] }); r.createDiv({ cls: 'dz-tebal dz-num', text: b[3] !== undefined ? String(b[3]) : b[2] === null ? '' : this.nn(sek === 'uang' && this.sekDari(t) === 'uang' && t.jenis !== 'UANG_MASUK' ? Math.abs(b[2]) : b[2]) }); r.onclick = () => (kunci || !(sek === 'penjualan' ? !(t.detail || {}).pesananId : this.sekDari(t)) ? this.detailTx(t) : this.bukaIsian(sek, t)); });
      return k;
    };
    bag('Penjualan, ' + d.keluar + ' barang', 'penjualan', d.transaksi.filter((t) => t.jenis === 'PENJUALAN')); bag('Pembayaran kredit', 'bayarKredit', d.transaksi.filter((t) => t.jenis === 'CICILAN')); bag('Barang masuk', 'masuk', d.transaksi.filter((t) => t.jenis === 'BARANG_MASUK'));
    const u = bag('Uang keluar, setor', 'uang', d.transaksi.filter((t) => this.sekDari(t) === 'uang')); this.uangLain(u, d); this.stokLain(body, d);
    this.kaki = (el) => { const r = el.createDiv({ cls: 'dz-kaki-r' }), x = r.createDiv(); x.createDiv({ cls: 'dz-redup', text: 'Saldo kas laci' }); x.createDiv({ cls: 'dz-besar', text: this.nn(L.d.kas.akhir) }); this.tmb(r, kunci && d.status !== 'Cek ulang' ? 'Lihat kas dan stok' : 'Hitung laci', 'is-utama is-tinggi', () => this.go('hitunglaci')); };
  }
  scrHitungLaci(c) {
    const L = this.s.lap; this.appBar(c, 'Hitung laci', null, L ? 'Laporan ' + tglAngka(L.tgl) : '');
    const body = c.createDiv({ cls: 'dz-isi' }); if (this.tunggu(body, L && L.d)) return;
    const d = L.d, kunci = this.lapTerkunci(d) && d.status !== 'Cek ulang', k = this.kartu(body); this.baris2(k, 'Saldo menurut laporan', this.nn(d.kas.akhir), 'is-polos'); const l = this.label(k, 'Uang di laci'), cek = this.kotakCek(body, L), i = this.inAngka(l, L.fisik, (n) => { L.fisik = n; cek(); }, { nol: true, ph: 'Hitung lalu ketik di sini', cls: 'is-tinggi' }); i.id = 'dz-laci'; i.disabled = kunci;
    const s = this.kartu(body, 'Sisa stok'), g = s.createDiv({ cls: 'dz-dua' }); d.stok.forEach((x) => { const r = this.baris2(g, x.nama, x.sisa === 0 ? 'Habis' : String(x.sisa)); if (x.sisa < 0) r.addClass('is-bad'); });
    this.rincianKas(this.kartu(body, 'Rincian kas'), d);
    this.kaki = (el) => { if (kunci) this.tmb(el, 'Lihat laporan jadi', 'is-lembut is-penuh', () => this.laporanJadi(d)); else this.tmb(el, d.laporan ? 'Simpan ulang laporan' : 'Simpan laporan', 'is-utama is-penuh is-tinggi', (b) => this.simpanLap(b)); };
  }

  /* ---------- isian penjualan (laptop & HP) dan isian HP ---------- */
  tutupIsian() { if (this.s.lap) this.s.lap.isian = null; if (this.s.screen === 'isianlap') this.back(); else this.renderContent(true); }
  bukaIsian(sek, t) {
    const L = this.s.lap, x = t ? t.detail || {} : {}, D = { sek: sek, id: t ? t.id : '', tx: t || null, v: t && sek !== 'penjualan' ? this.isianDari(t) : sek !== 'penjualan' ? this.isianKosong(sek) : null };
    if (sek === 'penjualan') D.v = t ? { nama: (x.pemesan && x.pemesan.nama) || (t.ref === 'Pelanggan Umum' ? '' : t.ref), wa: (x.pemesan && x.pemesan.wa) || '', metode: t.metode, diskon: x.diskon || 0, items: (x.lines || []).map((l) => ({ sku: l.sku, qty: l.qty, harga: l.harga, ket: l.ket || '' })), alasanHarga: x.alasanHarga || '' } : { nama: '', metode: 'Tunai', diskon: 0, items: [{ sku: '', qty: '', harga: '' }], alasanHarga: '' };
    L.isian = D; L.galat = '';
    if (!this.wide) { this.go('isianlap'); return; }
    this.renderContent(true); const e = this.contentArea.querySelector('.dz-abu input'); if (e) e.focus();
  }
  formJual(el, D, hp) {
    const L = this.s.lap, v = D.v, barang = this.s.data.barang.filter((b) => b.cabang === L.cab), ulang = () => this.renderContent(true);
    const sisaTgl = (sku) => { const s = L.d.stok.find((x) => x.sku === sku); let n = s ? s.sisa : 0; if (D.tx) (D.tx.detail.lines || []).forEach((l) => { if (l.sku === sku) n += Number(l.qty); }); return n; };
    const A = hp ? this.kartu(el) : el.createDiv({ cls: 'dz-nama' }), T = hp ? 'is-tinggi' : '';
    const nmJ = this.inTeks(this.label(A, 'Nama pembeli', 'is-2'), v.nama, (x) => { v.nama = x; hitung(); }, { ph: 'Umum', cls: T, saran: this.s.data.pelanggan.map((x) => x.nama) });
    this.inPilih(this.label(A, 'Bayar'), ['Tunai', 'Transfer', 'QRIS', 'Kredit'], v.metode, (x) => { v.metode = x; hitung(); }, { cls: T });
    const cekNm = this.infoNama(hp ? A : el, () => L.cab, (x) => { v.nama = x; nmJ.value = x; hitung(); }); nmJ.addEventListener('input', () => cekNm(v.nama)); cekNm(v.nama);
    const B = hp ? this.kartu(el, 'Barang') : el.createDiv({ cls: 'dz-items' }), h = B.createDiv({ cls: 'dz-item is-judul' }); ['Barang', 'Jumlah', 'Harga', 'Total', ''].forEach((x) => h.createSpan({ text: x }));
    const cek = []; v.items.forEach((l, i) => {
      const r = B.createDiv({ cls: 'dz-item' }), b = barang.find((x) => x.sku === l.sku);
      this.inPilih(r, [['', 'Pilih']].concat(barang.map((x) => [x.sku, x.nama])), l.sku, (x) => { l.sku = x; const n = barang.find((y) => y.sku === x); l.harga = n ? n.hargaEceran || n.hargaGrosir || '' : ''; ulang(); const f = this.contentArea.querySelectorAll('.dz-item:not(.is-judul)')[i]; if (f) f.querySelector('input').focus(); }, { aria: 'Barang ' + (i + 1), cls: T });
      this.inAngka(r, l.qty, (n) => { l.qty = n; hitung(); }, { aria: 'Jumlah ' + (i + 1), cls: T });
      const hg = this.inAngka(r, l.harga, (n) => { l.harga = n; hitung(); }, { aria: 'Harga ' + (i + 1), cls: T }); if (b) hg.title = 'Eceran ' + angka(b.hargaEceran) + ', grosir ' + angka(b.hargaGrosir);
      const tot = r.createDiv({ cls: 'dz-tebal dz-num dz-tot' }); this.tmb(r, 'Hapus', 'is-teks', () => { v.items.splice(i, 1); if (!v.items.length) v.items.push({ sku: '', qty: '', harga: '' }); ulang(); }).setAttr('aria-label', 'Hapus barang ' + (i + 1));
      const ps = B.createDiv({ cls: 'dz-item-p' }), gr = b && b.hargaGrosir && b.hargaGrosir !== b.hargaEceran ? this.tmb(ps, '', 'is-link is-kecil', () => { l.harga = l.harga === b.hargaGrosir ? b.hargaEceran : b.hargaGrosir; hg.value = angka(l.harga); hitung(); }) : null, wr = ps.createSpan({ cls: 'dz-bad' }); r.addEventListener('focusin', () => { B.querySelectorAll('.dz-item-p').forEach((e) => e.toggleClass('is-on', e === ps)); });
      this.inTeks(B.createDiv({ cls: 'dz-item-k' }), l.ket, (x) => { l.ket = x; hitung(); }, { aria: 'Keterangan kondisi barang ' + (i + 1), ph: 'Keterangan cacat, boleh kosong', cls: T });
      cek.push(() => {
        tot.setText(l.sku && l.qty && l.harga ? angka(l.qty * l.harga) : ''); if (!b) return false; const pakai = v.items.filter((y) => y.sku === l.sku).reduce((a, y) => a + (Number(y.qty) || 0), 0), sisa = sisaTgl(l.sku), aneh = !!l.harga && !String(l.ket || '').trim() && hargaAneh(b, l.harga);
        if (gr) gr.setText(l.harga === b.hargaGrosir ? 'Pakai harga eceran ' + angka(b.hargaEceran) : 'Pakai harga grosir ' + angka(b.hargaGrosir));
        wr.setText([pakai > sisa ? 'Stok tanggal ini tinggal ' + sisa : '', aneh ? 'Harga tidak seperti biasanya' : ''].filter(Boolean).join('. ')); return aneh;
      });
    });
    const tb = () => { v.items.push({ sku: '', qty: '', harga: '' }); ulang(); const f = this.contentArea.querySelectorAll('.dz-item:not(.is-judul) select'); if (f.length) f[f.length - 1].focus(); };
    const alW = el.createDiv(), al = this.label(alW, 'Alasan harga tidak biasa'); this.inTeks(al, v.alasanHarga, (x) => { v.alasanHarga = x; }, { ph: 'mis. harga khusus', cls: T });
    const kr = el.createDiv({ cls: 'dz-kuning' }), err = el.createDiv({ cls: 'dz-galat', attr: { role: 'alert' } }); let jm, tt;
    const simpan = async (b) => { const s = this.cekIsian({ jenis: 'penjualan', v: v }); if (s) { err.setText(s); return; } b.disabled = true; err.setText(''); try { await this.kirimLap(D, false); } catch (e) { err.setText(e.message || String(e)); b.disabled = false; if (e.code !== 'NETWORK') D.opId = null; } };
    const hapus = () => new ConfirmModal(this.app, 'Hapus penjualan ini?', 'Stok, kas, dan kredit dikembalikan seperti sebelum penjualan ini.', 'Hapus', () => this.kirimLap(D, true), true).open();
    const hitung = () => { let aneh = false; cek.forEach((f) => { if (f()) aneh = true; }); alW.toggleClass('is-hidden', !aneh); const n = v.items.reduce((a, l) => a + (Number(l.qty) || 0), 0), t = v.items.reduce((a, l) => a + (Number(l.qty) || 0) * (l.harga || 0), 0) - (v.diskon || 0); kr.toggleClass('is-hidden', v.metode !== 'Kredit' || (!hp && !!v.nama)); kr.setText(v.nama ? 'Masuk ke daftar kredit atas nama ' + v.nama + '.' : 'Isi nama pembeli, supaya masuk ke daftar kreditnya.'); if (jm) { jm.setText(n + ' barang'); tt.setText('Rp' + angka(Math.max(0, t))); } };
    if (hp) {
      this.tmb(B, 'Tambah barang', 'is-lembut is-penuh', tb); if (D.id) this.tmb(el, 'Hapus penjualan ini', 'is-teks', hapus);
      this.kaki = (k) => { const r = k.createDiv({ cls: 'dz-kaki-r' }); jm = r.createSpan(); tt = r.createSpan({ cls: 'dz-19' }); this.tmb(k, 'Simpan penjualan', 'is-utama is-penuh is-tinggi', simpan); hitung(); };
    } else {
      const r = el.createDiv({ cls: 'dz-kepala' }), a = r.createDiv({ cls: 'dz-kelompok' }); this.tmb(a, 'Tambah barang', 'is-lembut', tb); this.tmb(a, 'Simpan penjualan', 'is-utama', simpan); const k = r.createDiv({ cls: 'dz-kelompok' }); if (!D.id) { jm = k.createSpan({ cls: 'dz-redup' }); tt = k.createSpan({ cls: 'dz-15 dz-tebal' }); } this.tmb(k, D.id ? 'Hapus penjualan ini' : 'Batal', 'is-teks', () => (D.id ? hapus() : this.tutupIsian()));
    }
    hitung();
  }
  scrIsianLap(c) {
    const L = this.s.lap, D = L && L.isian; if (!D) { this.appBar(c, 'Laporan Harian'); this.empty(c.createDiv({ cls: 'dz-isi' }), 'Isian sudah ditutup. Kembali ke laporan.', 'info'); return; }
    this.appBar(c, { penjualan: D.id ? 'Ubah penjualan' : 'Tambah penjualan', bayarKredit: 'Pembayaran kredit', masuk: 'Barang masuk', uang: 'Uang keluar dan setor' }[D.sek], null, 'Laporan ' + tglAngka(L.tgl));
    const el = c.createDiv({ cls: 'dz-isi' }), v = D.v, T = 'is-tinggi', ulang = () => this.renderContent(true); if (D.sek === 'penjualan') { this.formJual(el, D, true); return; }
    const err = createDiv({ cls: 'dz-galat', attr: { role: 'alert' } }); let nama = 'Simpan', hitung = null;
    if (D.sek === 'bayarKredit') {
      nama = 'Simpan pembayaran'; const l = this.opsiKredit(L, D), k = this.kartu(el); let nom;
      this.inPilih(this.label(k, 'Kredit yang dibayar'), [['', l.length ? 'Pilih nama' : 'Tidak ada kredit yang belum lunas']].concat(l.map((x) => [x.id, x.nama + ', ' + (x.lama ? 'kredit lama ' : '') + tglPendek(x.tanggal) + ', sisa ' + angka(x.sisa)])), v.piutangId, (x) => { v.piutangId = x; const y = l.find((z) => z.id === x); if (y) v.nominal = y.sisa; ulang(); }, { cls: T });
      nom = this.inAngka(this.label(k, 'Jumlah'), v.nominal, (n) => { v.nominal = n; hitung(); }, { cls: T }); this.inPilih(this.label(k, 'Diterima lewat'), [['Rekening/QRIS', 'Transfer'], ['Kas Laci', 'Tunai']], v.sumber, (x) => { v.sumber = x; }, { cls: T });
      const w = k.createDiv(); hitung = () => { const x = l.find((y) => y.id === v.piutangId), s = x ? x.sisa - (v.nominal || 0) : 0; w.empty(); w.className = !x ? 'is-hidden' : 'dz-cek is-' + (s < 0 ? 'kuning' : s ? 'biru' : 'ok'); this.baris2(w, s < 0 ? 'Lebih dari sisa kredit' : 'Sisa setelah dibayar', angka(Math.abs(s)), 'is-polos'); if (!s) w.createDiv({ cls: 'dz-h2', text: 'Lunas' }); }; hitung();
      const lain = l.filter((x) => x.id !== v.piutangId); if (lain.length) { const q = this.kartu(el, 'Belum lunas yang lain'); lain.forEach((x) => { this.baris2(q, x.nama + ', ' + tglPendek(x.tanggal), angka(x.sisa), 'is-klik').onclick = () => { v.piutangId = x.id; v.nominal = x.sisa; ulang(); }; }); }
      this.tmb(el, 'Tambah kredit lama', 'is-lembut is-penuh', () => this.go('kreditlama'));
    } else if (D.sek === 'masuk') {
      nama = 'Simpan barang masuk'; const k = this.kartu(el); this.inPilih(this.label(k, 'Barang'), [['', 'Pilih barang']].concat(this.s.data.barang.filter((b) => b.cabang === L.cab).map((b) => [b.sku, b.nama])), v.sku, (x) => { v.sku = x; }, { cls: T }); this.inAngka(this.label(k, 'Jumlah masuk'), v.qty, (n) => { v.qty = n; }, { cls: T }); this.inTeks(this.label(k, 'Supplier, boleh kosong'), v.supplier, (x) => { v.supplier = x; }, { cls: T });
    } else {
      const dasar = v.j.replace('Tf', ''), g = el.createDiv({ cls: 'dz-empat' }); [['pengeluaran', 'Pengeluaran'], ['kasbon', 'Kasbon'], ['setor', 'Setor bank'], ['uangMasuk', 'Uang masuk lain']].forEach((x) => { this.tmb(g, x[1], dasar === x[0] ? 'is-utama' : 'is-biasa', () => { v.j = x[0]; ulang(); }).setAttr('aria-pressed', String(dasar === x[0])); });
      if (this.isOwner() && !D.id) this.tmb(g, 'Gaji karyawan', 'is-biasa', () => { this.tutupIsian(); this.mulaiGaji(L); });
      nama = { setor: 'Simpan setoran', kasbon: 'Simpan kasbon', uangMasuk: 'Simpan uang masuk', pengeluaran: 'Simpan pengeluaran' }[dasar]; const k = this.kartu(el), kar = this.s.data.karyawan.filter((x) => x.cabang === L.cab);
      if (dasar === 'kasbon') this.inPilih(this.label(k, 'Karyawan'), [['', kar.length ? 'Pilih karyawan' : 'Belum ada karyawan']].concat(kar.map((x) => [x.id, x.nama])), v.karyawanId, (x) => { v.karyawanId = x; }, { cls: T }); else this.inTeks(this.label(k, dasar === 'setor' ? 'Bank' : 'Keterangan'), v.keterangan, (x) => { v.keterangan = x; v.kategori = ''; }, { cls: T, ph: dasar === 'setor' ? 'mis. BRI' : dasar === 'uangMasuk' ? 'mis. tambahan modal' : 'mis. pertalit', saran: dasar === 'setor' ? ['BRI', 'BNI', 'BCA', 'Mandiri'] : null });
      this.inAngka(this.label(k, 'Jumlah'), v.nominal, (n) => { v.nominal = n; if (hitung) hitung(); }, { cls: T });
      if (dasar === 'pengeluaran' || dasar === 'uangMasuk') this.inPilih(this.label(k, dasar === 'pengeluaran' ? 'Dibayar dari' : 'Masuk ke'), [['', 'Laci'], ['Tf', 'Rekening']], /Tf$/.test(v.j) ? 'Tf' : '', (x) => { v.j = dasar + x; ulang(); }, { cls: T });
      if (dasar === 'pengeluaran' || dasar === 'setor') fotoPicker(k, '', (img) => { D.foto = img; }, { value: D.foto, placeholder: dasar === 'setor' ? 'Ambil foto bukti setor' : 'Ambil foto nota', compact: true });
      if (!/Tf$/.test(v.j)) { const w = this.kartu(el), awal = L.d.kas.akhir + (D.tx ? (D.tx.jenis === 'UANG_MASUK' ? -1 : 1) * (D.tx.metode === 'Rekening/QRIS' ? 0 : D.tx.nominal) : 0), tanda = dasar === 'uangMasuk' ? 1 : -1; hitung = () => { w.empty(); this.baris2(w, 'Saldo sebelumnya', this.nn(awal)); this.baris2(w, { setor: 'Setor bank', kasbon: 'Kasbon', uangMasuk: 'Uang masuk', pengeluaran: 'Pengeluaran' }[dasar], this.nn(tanda * (v.nominal || 0))); this.baris2(w, 'Sisa di laci', this.nn(awal + tanda * (v.nominal || 0)), 'dz-tebal'); }; hitung(); }
      if (dasar === 'setor') el.createDiv({ cls: 'dz-redup', text: 'Setoran memindahkan uang ke rekening, jadi tidak dihitung sebagai pengeluaran.' }); if (dasar === 'kasbon' && !this.isOwner()) el.createDiv({ cls: 'dz-redup', text: 'Kasbon dari Admin mengurangi kas setelah disetujui Owner.' });
    }
    el.appendChild(err); if (D.id) this.tmb(el, 'Hapus catatan ini', 'is-teks', () => new ConfirmModal(this.app, 'Hapus catatan ini?', 'Stok, kas, dan kredit dikembalikan seperti sebelum catatan ini.', 'Hapus', () => this.kirimLap(D, true), true).open());
    this.kaki = (k) => this.tmb(k, nama, 'is-utama is-penuh is-tinggi', async (b) => { const x = this.dataIsian(D), s = this.cekIsian({ jenis: x.jenis, v: x.data }); if (s) { err.setText(s); err.scrollIntoView({ block: 'nearest' }); return; } b.disabled = true; try { await this.kirimLap(D, false); } catch (e) { err.setText(e.message || String(e)); b.disabled = false; if (e.code !== 'NETWORK') D.opId = null; } });
  }
  cekIsian(D) {
    const v = D.v;
    if (D.jenis === 'penjualan') {
      const it = v.items.filter((l) => l.sku || l.qty || l.harga); if (!it.length) return 'Pilih barang dulu.';
      for (const l of it) { if (!l.sku) return 'Ada baris yang barangnya belum dipilih.'; if (!(l.qty > 0)) return 'Jumlah barang belum diisi.'; if (!(l.harga > 0)) return 'Harga barang belum diisi.'; }
      if (v.metode === 'Kredit' && !String(v.nama || '').trim()) return 'Nama pembeli wajib diisi untuk penjualan kredit.'; return '';
    }
    if (D.jenis === 'masuk') return !v.sku ? 'Pilih barang dulu.' : !(v.qty > 0) ? 'Jumlah masuk belum diisi.' : '';
    if (D.jenis === 'bayarKredit' && !v.piutangId) return 'Pilih kredit yang dibayar.';
    if (D.jenis === 'kasbon' && !v.karyawanId) return 'Pilih karyawan dulu.';
    if (D.jenis === 'pengeluaran' && !String(v.keterangan || '').trim()) return 'Keterangan belum diisi.';
    return v.nominal > 0 ? '' : 'Jumlah uang belum diisi.';
  }
  async kirimLap(D, hapus) {
    const L = this.s.lap, k = D.sek === 'penjualan' ? { jenis: 'penjualan', data: Object.assign({}, D.v, { items: D.v.items.filter((l) => l.sku) }) } : this.dataIsian(D); if (!D.opId) D.opId = kodeOp();
    const data = Object.assign({}, k.data); if (D.foto && !hapus) Object.assign(data, await this.p.siapkanFoto(D.foto));
    const r = await this.p.api.write('laporanTx', { cabang: L.cab, tanggal: L.tgl, jenis: k.jenis, aksi: hapus ? 'hapus' : D.id ? 'ubah' : 'tambah', id: D.id, data: data, _opId: hapus ? undefined : D.opId }, 'Laporan ' + L.tgl);
    if (this.s.lap !== L) return;
    this.catatDampak(L, r); L.isian = null; if (r.isi) this.terimaLaporan(r.isi); else await this.muatLaporan(false);
    new Notice(hapus ? 'Catatan dihapus' : 'Tersimpan'); this.tutupIsian(); this.refresh(false, true);
  }

  async jalankanPdf(b, fn) { b.disabled = true; try { await fn(); } catch (e) { console.error(e); new Notice('PDF gagal dibuat: ' + (e.message || e), 7000); } b.disabled = false; }
  /* ---------- laporan jadi: dilihat, dicetak, atau dikirim ---------- */
  laporanJadi(d) {
    const tx = (j) => d.transaksi.filter((t) => t.jenis === j), k = d.kas, isi = (t) => (t.detail.lines || []).map(teksBarang).join(', '), nama = (t) => (t.ref && t.ref !== 'Pelanggan Umum' ? t.ref + ': ' : '');
    const kas = [['Saldo awal', k.awal]]; if (k.penjualan) kas.push(['Penjualan tunai', k.penjualan]);
    tx('CICILAN').filter((t) => t.metode === 'Kas Laci').forEach((t) => kas.push([t.ref + ', bayar kredit', t.nominal]));
    d.transaksi.filter((t) => ['PENGELUARAN', 'KASBON', 'TRANSFER_KAS', 'UANG_MASUK', 'UANG_KELUAR', 'DP_PESANAN', 'REFUND_DP', 'OPNAME_KAS'].indexOf(t.jenis) >= 0 && (t.metode === 'Kas Laci' || t.jenis === 'TRANSFER_KAS')).forEach((t) => { const b = this.barisLap(t); if (b[2]) kas.push([b[0], b[2]]); });
    if (k.gaji) kas.push(['Gaji karyawan', k.gaji]); /* tanpa nama, supaya gaji tiap orang tidak tersebar */
    const rinci = kas.reduce((a, x) => a + x[1], 0); if (rinci !== k.akhir) kas.push(['Lain-lain', k.akhir - rinci]); kas.push(['Saldo akhir', k.akhir, 'akhir']);
    if (d.laporan) kas.push(d.laporan.selisih ? ['Uang di laci', angka(d.laporan.kasFisik) + ' (' + (d.laporan.selisih < 0 ? 'kurang ' : 'lebih ') + angka(Math.abs(d.laporan.selisih)) + ')', 'tebal'] : ['Uang di laci', 'Cocok', 'hijau']); if (d.laporan && d.laporan.selisih) kas.push(['Alasan', d.laporan.alasan]);
    const trf = tx('PENJUALAN').filter((t) => ['Transfer', 'QRIS'].indexOf(t.metode) >= 0).map((t) => [nama(t) + isi(t), t.nominal]).concat(tx('CICILAN').filter((t) => t.metode !== 'Kas Laci').map((t) => [t.ref + ', bayar kredit', t.nominal]), tx('UANG_MASUK').concat(tx('DP_PESANAN')).filter((t) => t.metode !== 'Kas Laci').map((t) => [t.deskripsi, t.nominal])); if (trf.length) trf.push(['Total lewat transfer', trf.reduce((a, x) => a + x[1], 0), 'tebal']);
    const kr = tx('PENJUALAN').filter((t) => t.metode === 'Kredit').map((t) => [nama(t) + isi(t), t.nominal]); if (kr.length > 1) kr.push(['Total', d.kreditBaru, 'tebal']);
    const lns = tx('CICILAN').map((t) => { const s = d.piutang.find((x) => x.id === t.detail.piutangId); return [t.ref + (t.detail.tanggalKredit ? ', kredit ' + tglPendek(t.detail.tanggalKredit) : '') + ', ' + (t.metode === 'Kas Laci' ? 'tunai' : 'transfer') + (s ? ', sisa ' + angka(s.sisa) : ', lunas'), t.nominal, s ? '' : 'hijau']; }); if (lns.length) lns.push(['Total kredit dibayar', lns.reduce((a, x) => a + x[1], 0), 'tebal']);
    const stok = d.stok.map((s) => { const a = s.awal + s.masuk; return [s.nama, (s.masuk ? s.awal + '+' + s.masuk : a) + (s.keluar ? '-' + s.keluar : ''), s.sisa ? String(s.sisa) : 'habis', s.masuk || s.keluar]; });
    const bag = [['Kas laci', kas], ['Lewat transfer', trf], ['Kredit baru', kr], ['Kredit dibayar', lns]].filter((x) => x[1].length), f = (y) => (typeof y === 'number' ? angkaMin(y) : y), judul = 'Laporan ' + d.cabang + ', ' + tglAngka(d.tanggal), sub = tglPanjang(d.tanggal).split(',')[0] + ', dibuat otomatis oleh DocUsaha' + (d.status === 'Tersimpan' ? '' : ' (belum disimpan)');
    const T = ['*' + judul + '*', '', '*Stok barang*']; stok.forEach((s) => T.push(s[0] + ': ' + (s[3] ? s[1] + ' = ' : '') + s[2])); T.push('Total keluar ' + d.keluar); bag.forEach((g) => { T.push('', '*' + g[0] + '*'); g[1].forEach((x) => T.push(x[0] + ': ' + f(x[1]))); }); const teks = T.join('\n');
    const html = '<h1>' + esc(judul) + '</h1><div class="s">' + esc(sub) + '</div><div class="k"><div><h2>Stok barang</h2><table class="g">' + stok.map((s) => '<tr><td><b>' + esc(s[0]) + '</b></td><td class="r m">' + (s[3] ? esc(s[1]) : '') + '</td><td class="r"><b>' + esc(s[2]) + '</b></td></tr>').join('') + '</table><p><b>Total keluar ' + d.keluar + '</b></p></div><div>' + bag.map((g) => '<h2>' + g[0] + '</h2><table>' + g[1].map((x) => '<tr class="' + (x[2] || '') + '"><td>' + esc(x[0]) + '</td><td class="r">' + esc(f(x[1])) + '</td></tr>').join('') + '</table>').join('') + '</div></div>';
    const m = new DocModal(this.app), v = this;
    m.onOpen = function () {
      m.modalEl.addClass('docu-modal', 'dz-jadi'); m.titleEl.setText(judul); const w = m.contentEl; w.createDiv({ cls: 'dz-redup', text: sub }); const g = w.createDiv({ cls: 'dz-jadi-g' }), a = g.createDiv(), b = g.createDiv();
      a.createDiv({ cls: 'dz-h2', text: 'Stok barang' }); stok.forEach((s) => { const r = a.createDiv({ cls: 'dz-jadi-s' }); r.createSpan({ cls: 'dz-tebal', text: s[0] }); r.createSpan({ cls: 'dz-redup', text: s[3] ? String(s[1]) : '' }); r.createSpan({ cls: 'dz-tebal', text: s[2] }); }); a.createDiv({ cls: 'dz-tebal dz-jarak', text: 'Total keluar ' + d.keluar });
      bag.forEach((q) => { const p = b.createDiv({ cls: 'dz-jadi-b' }); p.createDiv({ cls: 'dz-h2', text: q[0] }); q[1].forEach((x) => v.baris2(p, x[0], typeof x[1] === 'number' ? v.nn(x[1]) : x[1], 'is-polos' + (x[2] ? ' is-' + x[2] : ''))); });
      const k2 = m.contentEl.createDiv({ cls: 'dz-kelompok dz-jarak' }); const namaPdf = judul.replace(',', '') + '.pdf', pdf = () => buatPdf({ judul: judul, sub: sub, stok: stok.map((s) => [s[0], s[3] ? String(s[1]) : '', s[2]]), keluar: d.keluar, bag: bag }); v.tmb(k2, 'Unduh PDF', 'is-utama', (b) => v.jalankanPdf(b, () => v.p.unduhPdf(namaPdf, pdf()))); v.tmb(k2, 'Bagikan PDF', 'is-biasa', (b) => v.jalankanPdf(b, () => v.p.bagikanPdf(namaPdf, pdf()))); v.tmb(k2, 'Cetak', 'is-biasa', () => cetakLaporan(html, judul)); v.tmb(k2, 'Kirim WA', 'is-biasa', () => bukaWA('', teks)); v.tmb(k2, 'Salin', 'is-biasa', () => salin(teks.replace(/\*/g, '')));
    }; m.open();
  }

  /* ---------- ubah laporan lama ---------- */
  async muatLama() {
    const t = this.s.lamaTgl; this.s.lamaD = null; if (!t) return;
    try { const d = await this.p.api.call('laporanHarian', { cabang: this.lapCab(), tanggal: t }); if (this.s.lamaTgl === t) this.s.lamaD = d; } catch (e) { this.s.lamaD = { err: e.message }; }
    if (this.s.screen === 'laporanlama') this.renderContent(true);
  }
  async aksiLama(aksi, p) {
    await this.p.api.call(aksi, Object.assign({ cabang: this.lapCab(), tanggal: this.s.lamaTgl }, p)); this.s.lap = null; this.s.lamaAlasan = ''; this.loadX('daftarLaporan', 'lapLama', { cabang: this.lapCab() }); this.muatLama(); this.refresh(false, true);
  }
  scrLaporanLama(c) {
    const x = this.s.lapLama, own = this.isOwner(), t = this.s.lamaTgl, hpRinci = !this.wide && t;
    this.appBar(c, 'Ubah laporan lama', (a) => { if (this.wide && own) this.tmb(a, 'Data awal', 'is-biasa', () => this.go('dataawal')); }, t ? 'Laporan ' + tglAngka(t) : 'Pilih tanggal laporannya');
    const body = c.createDiv({ cls: 'dz-isi' }); if (this.tunggu(body, x)) return;
    const g = body.createDiv({ cls: 'dz-kolom is-lama' });
    if (!hpRinci) {
      const k = this.kartu(g, 'Pilih tanggal'), l = k.createDiv({ cls: 'dz-gulir' });
      x.hari.forEach((h) => { const r = l.createDiv({ cls: 'dz-pilih' + (h.tanggal === t ? ' is-on' : ''), attr: { role: 'button', tabindex: '0' } }); r.createSpan({ cls: 'dz-15 dz-tebal', text: tglPendek(h.tanggal) + (h.tanggal.slice(0, 4) !== this.lapHari().slice(0, 4) ? '-' + h.tanggal.slice(0, 4) : '') }); this.lencana(r, h.status); r.onclick = () => { this.s.lamaTgl = h.tanggal; this.s.lamaAlasan = ''; this.renderContent(true); this.muatLama(); }; r.onkeydown = (e) => { if (e.key === 'Enter') r.onclick(); }; });
      if (!this.wide && own) this.kaki = (el) => this.tmb(el, 'Data awal', 'is-lembut is-penuh', () => this.go('dataawal'));
      if (!this.wide) return;
    }
    const R = g.createDiv({ cls: 'dz-kol' }), d = this.s.lamaD; if (!t) { this.kartu(R).createDiv({ cls: 'dz-redup', text: 'Pilih tanggal di sebelah kiri untuk melihat atau mengubah laporannya.' }); return; }
    if (this.tunggu(R, d)) return;
    const lp = d.laporan, st = lp ? lp.status : 'Belum', tp = tglPendek(t), k = this.kartu(R, st === 'Dibuka' ? 'Laporan ' + tp + ' sedang diubah' : 'Laporan ' + tp), buka = () => this.bukaLaporan(t);
    if (!lp) { k.createDiv({ cls: 'dz-redup', text: 'Laporan ini belum pernah disimpan, jadi bisa langsung diisi.' }); this.tmb(k.createDiv(), 'Buka laporan', 'is-utama', buka); return; }
    const tb = k.createEl('table', { cls: 'dz-tabel is-ubah' }), h = tb.createEl('thead').createEl('tr'); ['Yang ikut berubah', 'Waktu disimpan', 'Sekarang'].forEach((y) => h.createEl('th', { text: y })); const b = tb.createEl('tbody'), brs = (...y) => { const r = b.createEl('tr'); y.forEach((z) => r.createEl('td', { text: z })); };
    brs('Total keluar ' + tp, String(lp.keluar), String(d.keluar)); brs('Saldo kas ' + tp, this.nn(lp.kasSistem), this.nn(d.kas.akhir)); const beda = d.kas.akhir - lp.kasSistem; if (beda) brs('Saldo kas sampai hari ini', '', (beda > 0 ? 'Naik ' : 'Turun ') + this.nn(Math.abs(beda)));
    const da = (this.s.dampakUbah || {})[this.lapCab() + '|' + t] || {}; Object.keys(da).forEach((n) => brs('Sisa ' + n + ' sampai hari ini', '', (da[n] > 0 ? 'Naik ' : 'Turun ') + Math.abs(da[n])));
    const jalan = (fn) => async (bt) => { bt.disabled = true; try { await fn(); } catch (e) { new Notice(e.message, 7000); bt.disabled = false; } }, tombol = [];
    if (st === 'Dibuka') tombol.push(['Lanjut ke laporan', 'is-utama', buka]);
    else if (st === 'Minta diubah') { const q = lp.riwayat[lp.riwayat.length - 1] || {}; k.createDiv({ cls: 'dz-kuning', text: (q.user || 'Admin') + ' minta mengubah laporan ini: ' + (q.alasan || '-') }); if (own) tombol.push(['Izinkan', 'is-utama', jalan(() => this.aksiLama('bukaLaporan', { alasan: q.alasan }))], ['Tolak', 'is-biasa', jalan(() => this.aksiLama('bukaLaporan', { tolak: true }))]); else k.createDiv({ cls: 'dz-redup', text: 'Menunggu izin Owner.' }); }
    else { this.inTeks(this.label(k, 'Alasan perubahan, wajib diisi'), this.s.lamaAlasan, (y) => { this.s.lamaAlasan = y; }, { ph: 'mis. salah ketik jumlah', cls: this.wide ? '' : 'is-tinggi' }); tombol.push([own ? 'Buka untuk diubah' : 'Ajukan perubahan', 'is-utama', jalan(async () => { if (!String(this.s.lamaAlasan || '').trim()) throw new Error('Isi alasan perubahan dulu.'); const al = this.s.lamaAlasan; await this.aksiLama(own ? 'bukaLaporan' : 'ajukanUbahLaporan', { alasan: al }); if (own) buka(); else new Notice('Permintaan dikirim ke Owner'); })]); }
    if (this.wide) { const w = k.createDiv({ cls: 'dz-kelompok' }); tombol.forEach((y) => this.tmb(w, y[0], y[1], y[2])); if (st !== 'Dibuka') this.tmb(w, 'Lihat laporan', 'is-biasa', buka); } else { if (st !== 'Dibuka') this.tmb(R, 'Lihat laporan', 'is-lembut is-penuh', buka); if (tombol.length) this.kaki = (el) => tombol.forEach((y) => this.tmb(el, y[0], y[1] + ' is-penuh is-tinggi', y[2])); }
    const cp = this.kartu(R, 'Catatan perubahan'); lp.riwayat.slice().reverse().forEach((y) => { const r = cp.createDiv({ cls: 'dz-catat' }), a = r.createDiv({ cls: 'docu-grow' }); a.createDiv({ text: y.ket }); if (y.alasan) a.createDiv({ cls: 'dz-redup', text: y.alasan }); const q = r.createDiv({ cls: 'dz-num' }); q.createDiv({ text: y.user }); q.createDiv({ cls: 'dz-redup', text: fmtWaktu(y.waktu, this.off()).replace(/^\w+, /, '').replace(/ \d{4} ·/, ',') }); });
    cp.createDiv({ cls: 'dz-redup', text: 'Admin hanya bisa mengajukan perubahan. Owner yang menyetujui.' });
  }

  /* ---------- data awal ---------- */
  scrDataAwal(c) {
    const x = this.s.awalX, own = this.isOwner(), siap = x && !x.err && own; let simpan; const T = this.wide ? '' : 'is-tinggi', nama = siap && x.awal ? 'Simpan perubahan' : 'Simpan dan mulai';
    this.appBar(c, 'Isi data awal', (a) => { if (this.wide && siap) this.tmb(a, nama, 'is-utama', (b) => simpan(b)); }, x && x.awal ? 'Mengubahnya akan menghitung ulang semua laporan.' : 'Diisi sekali, sebelum laporan pertama.');
    const body = c.createDiv({ cls: 'dz-isi' }); if (this.tunggu(body, x)) return; if (!own) { this.empty(body, 'Data awal hanya bisa diisi oleh Owner.', 'lock'); return; }
    const v = x.v || (x.v = { tanggal: x.awal ? x.awal.tanggal : this.lapHari(), kas: x.awal ? x.awal.kas : '', stok: Object.fromEntries(x.barang.map((b) => [b.sku, x.awal && x.awal.stok && x.awal.stok[b.sku] !== undefined ? x.awal.stok[b.sku] : x.awal ? '' : b.stok || ''])) });
    if (this.s.cabang === 'SEMUA') this.inPilih(this.label(this.kartu(body), 'Cabang'), this.s.data.cabangList, this.lapCab(), (n) => { this.s.lapCabang = n; this.loadX('getDataAwal', 'awalX', { cabang: n }); }, { cls: T });
    const err = body.createDiv({ cls: 'dz-galat', attr: { role: 'alert' } }), g = body.createDiv({ cls: 'dz-kolom is-awal' }), A = this.kartu(g, 'Mulai dari');
    const ti = this.inTeks(this.label(A, 'Tanggal laporan pertama'), v.tanggal, (y) => { v.tanggal = y; }, { type: 'date', cls: T }); ti.setAttr('max', this.lapHari());
    this.inAngka(this.label(A, 'Uang di laci saat mulai'), v.kas, (n) => { v.kas = n; }, { cls: T, nol: true });
    A.createDiv({ cls: 'dz-hijau-muda', text: 'Angka ini menjadi stok awal dan saldo awal hari pertama. Hari berikutnya terisi sendiri.' });
    A.createDiv({ cls: 'dz-h3 dz-jarak', text: 'Kredit lama' }); A.createDiv({ cls: 'dz-redup', text: 'Boleh diisi sekarang atau nanti dari halaman Kredit.' }); this.tmb(A.createDiv(), 'Tambah kredit lama', 'is-lembut', () => this.go('kreditlama'));
    const B = this.kartu(g, 'Stok awal barang'), s = B.createDiv({ cls: 'dz-stokawal' }); x.barang.forEach((b) => { const r = s.createEl('label'); r.createSpan({ cls: 'dz-15 dz-tebal', text: b.nama }); this.inAngka(r, v.stok[b.sku], (n) => { v.stok[b.sku] = n; }, { nol: true, cls: 'is-kanan' }); });
    const lk = B.createEl('a', { cls: 'dz-tautan', text: 'Barangnya belum ada di sini? Tambah barang' }); lk.onclick = () => this.go('daftarbarang');
    simpan = (b) => {
      const salah = !v.tanggal ? 'Tanggal laporan pertama belum diisi.' : v.kas === '' ? 'Uang di laci belum diisi. Ketik 0 kalau memang kosong.' : ''; err.setText(salah); if (salah) { new Notice(salah); return; }
      const kirim = async () => { b.disabled = true; try { const stok = {}; x.barang.forEach((y) => { stok[y.sku] = Number(v.stok[y.sku]) || 0; }); await this.p.api.call('simpanDataAwal', { cabang: x.cabang, tanggal: v.tanggal, kas: v.kas, stok: stok }); new Notice('Data awal tersimpan'); await this.refresh(false, true); this.s.stack = []; this.bukaLaporan(v.tanggal); } catch (e) { err.setText(e.message); new Notice(e.message, 7000); b.disabled = false; } };
      if (x.awal) new ConfirmModal(this.app, 'Ubah data awal?', 'Saldo dan stok semua hari sejak ' + tglAngka(v.tanggal) + ' dihitung ulang. Laporan yang sudah disimpan akan ditandai "Cek ulang".', 'Simpan perubahan', kirim).open(); else kirim();
    };
    this.kaki = (el) => this.tmb(el, nama, 'is-utama is-penuh is-tinggi', (b) => simpan(b));
  }

  /* ---------- daftar barang ---------- */
  scrDaftarBarang(c) {
    const cab = this.lapCab(), own = this.isOwner(), pakai = !!(this.s.data.barangLaporan || {})[cab], T = this.wide ? '' : 'is-tinggi', list = this.s.data.barang.filter((b) => b.cabang === cab), bh = (n) => (n ? this.nn(n) : 'Belum diisi');
    this.appBar(c, 'Daftar barang ' + cab, null, pakai ? 'Nama barang mengikuti laporan, semua huruf kapital.' : 'Barang di Cabang ' + cab + '.');
    const body = c.createDiv({ cls: 'dz-isi' });
    if (own && !pakai && DOCU_CABANG_BARANG.indexOf(cab) >= 0) {
      const q = body.createDiv({ cls: 'dz-pesan is-kuning' }); q.createDiv({ cls: 'docu-grow', text: 'Pakai pilihan barang laporan di ' + cab + ': ' + DOCU_DAFTAR_BARANG[cab].map((x) => x[1]).join(', ') + '. Barang lama yang stoknya 0 dan belum pernah dipakai disembunyikan.' });
      this.tmb(q, 'Pakai daftar ini', 'is-utama', async (bt) => { bt.disabled = true; try { await this.p.api.call('pakaiBarangLaporan', { cabang: cab }); this.s.awalX = null; new Notice('Pilihan barang ' + cab + ' sudah diganti'); await this.refresh(false, true); this.renderContent(true); } catch (e) { new Notice(e.message, 7000); bt.disabled = false; } });
    }
    const g = body.createDiv({ cls: 'dz-kolom is-barang' }), k = this.kartu(g), t = k.createDiv({ cls: 'dz-gulir-x' }).createEl('table', { cls: 'dz-tabel is-barang' }), h = t.createEl('thead').createEl('tr'); ['Barang', 'Kelompok', 'Harga grosir', 'Harga eceran', 'Stok'].forEach((x) => h.createEl('th', { text: x }));
    const b = t.createEl('tbody'); list.forEach((x) => { const r = b.createEl('tr', { cls: own ? 'is-klik' : '' }); [x.nama, x.kategori, bh(x.hargaGrosir), bh(x.hargaEceran), x.stok ? String(x.stok) : 'Habis'].forEach((y) => r.createEl('td', { text: y })); if (own) r.onclick = () => this.formBarang(x); }); if (!own) return;
    k.createDiv({ cls: 'dz-redup', text: 'Tekan barangnya untuk mengubah harga atau nama.' });
    const v = this.s.barangBaru || (this.s.barangBaru = { nama: '', kategori: 'Gabus', hargaGrosir: '', hargaEceran: '', stokAwal: '' }), f = this.kartu(g, 'Tambah barang');
    this.inTeks(this.label(f, 'Nama barang'), v.nama, (x) => { v.nama = x; }, { ph: pakai ? 'Otomatis huruf kapital' : '', cls: T + (pakai ? ' is-kapital' : '') }); this.inPilih(this.label(f, 'Kelompok'), ['Gabus', 'Lembaran'], v.kategori, (x) => { v.kategori = x; }, { cls: T });
    const dua = f.createDiv({ cls: 'dz-duakol' }); this.inAngka(this.label(dua, 'Harga grosir'), v.hargaGrosir, (n) => { v.hargaGrosir = n; }, { cls: T }); this.inAngka(this.label(dua, 'Harga eceran'), v.hargaEceran, (n) => { v.hargaEceran = n; }, { cls: T }); this.inAngka(this.label(f, 'Stok sekarang'), v.stokAwal, (n) => { v.stokAwal = n; }, { cls: T });
    f.createDiv({ cls: 'dz-redup', text: 'Harga dipakai untuk menandai harga yang salah ketik.' }); const err = f.createDiv({ cls: 'dz-galat', attr: { role: 'alert' } });
    this.tmb(f, 'Simpan barang', 'is-utama is-penuh', async (bt) => {
      const nm = v.nama.trim(); if (!nm) { err.setText('Nama barang belum diisi.'); return; } if (list.some((x) => x.nama.trim().toUpperCase() === nm.toUpperCase())) { err.setText('Barang ' + nm.toUpperCase() + ' sudah ada.'); return; }
      bt.disabled = true; try { await this.p.api.call('saveBarang', { cabang: cab, sku: nm.toUpperCase().replace(/[^A-Z0-9]/g, ''), nama: pakai ? nm.toUpperCase() : nm, kategori: v.kategori, satuan: v.kategori === 'Lembaran' ? 'lembar' : 'pcs', hargaGrosir: v.hargaGrosir || 0, hargaEceran: v.hargaEceran || 0, stokAwal: v.stokAwal || 0 }); this.s.barangBaru = null; new Notice('Barang tersimpan'); await this.refresh(false, true); this.renderContent(true); } catch (e) { err.setText(e.message); bt.disabled = false; }
    });
  }

  /* ---------- tambah kredit lama ---------- */
  scrKreditLama(c) {
    const cab = this.lapCab(), T = this.wide ? '' : 'is-tinggi', v = this.s.klBaru || (this.s.klBaru = { nama: '', tanggal: '', total: '', terbayar: '', catatan: '' }), K = this.s.kreditX;
    this.appBar(c, 'Tambah kredit lama', null, this.wide ? 'Untuk kredit yang sudah ada sebelum memakai Laporan Harian.' : 'Tidak mengubah stok dan kas');
    const body = c.createDiv({ cls: 'dz-isi' }), g = body.createDiv({ cls: 'dz-kolom is-kl' }), k = this.kartu(g);
    if (this.s.cabang === 'SEMUA') this.inPilih(this.label(k, 'Cabang'), this.s.data.cabangList, cab, (x) => { this.s.lapCabang = x; }, { cls: T });
    const nm = this.inTeks(this.label(k, 'Nama pelanggan'), v.nama, (x) => { v.nama = x; }, { cls: T, saran: this.s.data.pelanggan.map((x) => x.nama) }); const cekNm = this.infoNama(k, () => this.lapCab(), (x) => { v.nama = x; nm.value = x; }); nm.addEventListener('input', () => cekNm(v.nama)); cekNm(v.nama); const q = k.createDiv({ cls: 'dz-tiga' }), sisa = () => sv.setText(angka((v.total || 0) - (v.terbayar || 0)));
    this.inTeks(this.label(q, 'Tanggal kredit', 'is-tgl'), v.tanggal, (x) => { v.tanggal = x; }, { type: 'date', cls: T }).setAttr('max', this.lapHari()); this.inAngka(this.label(q, 'Jumlah kredit'), v.total, (n) => { v.total = n; sisa(); }, { cls: T }); this.inAngka(this.label(q, 'Sudah dibayar'), v.terbayar, (n) => { v.terbayar = n; sisa(); }, { cls: T });
    this.inTeks(this.label(k, 'Catatan, boleh kosong'), v.catatan, (x) => { v.catatan = x; }, { ph: 'Misalnya nama barangnya', cls: T }); const sb = k.createDiv({ cls: 'dz-biru' }); sb.createSpan({ text: 'Sisa kredit' }); const sv = sb.createSpan({ cls: 'dz-19' }); sisa();
    const err = k.createDiv({ cls: 'dz-galat', attr: { role: 'alert' } }), simpan = (lagi) => async (b) => {
      const s = !v.nama.trim() ? 'Nama pelanggan belum diisi.' : !v.tanggal ? 'Tanggal kredit belum diisi.' : !v.total ? 'Jumlah kredit belum diisi.' : ''; if (s) { err.setText(s); return; } b.disabled = true; err.setText('');
      try { await this.p.api.write('kreditLama', { cabang: this.lapCab(), nama: v.nama, tanggal: v.tanggal, total: v.total, terbayar: v.terbayar || 0, catatan: v.catatan }, 'Kredit lama ' + v.nama); new Notice('Kredit ' + v.nama + ' tersimpan'); this.s.klBaru = null; this.refresh(false, true); const L = this.s.lap; if (L && L.d) { const d = await this.p.api.call('laporanHarian', { cabang: L.cab, tanggal: L.tgl }); this.terimaLaporan(d); } if (lagi) { await this.loadKredit(); this.renderContent(); } else this.back(); } catch (e) { err.setText(e.message); b.disabled = false; }
    };
    if (this.wide) { const w = k.createDiv({ cls: 'dz-kelompok' }); this.tmb(w, 'Simpan dan tambah lagi', 'is-utama', simpan(true)); this.tmb(w, 'Simpan', 'is-biasa', simpan(false)); setTimeout(() => nm.focus(), 0); } else { this.tmb(g, 'Simpan dan tambah lagi', 'is-lembut is-penuh', simpan(true)); this.kaki = (el) => this.tmb(el, 'Simpan', 'is-utama is-penuh is-tinggi', simpan(false)); }
    const r = this.kartu(g, 'Tidak mengubah stok dan kas'); r.createDiv({ cls: 'dz-redup', text: 'Barangnya sudah keluar sebelum laporan pertama, jadi yang dicatat hanya sisa tagihannya. Pembayaran setelah ini masuk ke laporan seperti biasa.' });
    const l = K && !K.err ? K.piutang.filter((x) => x.lama && x.cabang === cab) : []; if (l.length) { r.createDiv({ cls: 'dz-h2 dz-jarak', text: 'Sudah dimasukkan' }); l.sort((a, b) => (a.tanggal > b.tanggal ? 1 : -1)).forEach((x) => { const z = r.createDiv({ cls: 'dz-brs' }), y = z.createSpan(); y.createEl('strong', { text: x.nama }); y.appendText ? y.appendText(', ' + tglPendek(x.tanggal)) : y.append(', ' + tglPendek(x.tanggal)); const n = z.createSpan({ text: this.nn(x.total) }); this.tmb(n, 'Ubah', 'is-link is-kecil dz-ubah', () => this.formUbahKredit(x)).setAttr('aria-label', 'Ubah kredit ' + x.nama + ' ' + tglPendek(x.tanggal)); }); this.baris2(r, 'Total', this.nn(l.reduce((a, x) => a + x.total, 0)), 'dz-tebal'); }
  }

  /* ---------------- KREDIT: per nama, lunas & belum lunas ---------------- */
  scrKredit(c) {
    const K = this.s.kreditX, siap = K && !K.err, m = {};
    if (siap) K.piutang.forEach((p) => { const k = p.cabang + '|' + p.nama.toLowerCase(); (m[k] = m[k] || { k: k, nama: p.nama, cabang: p.cabang, wa: '', list: [], sisa: 0 }).list.push(p); m[k].sisa += p.sisa; m[k].wa = m[k].wa || p.wa; });
    const semua = Object.values(m).map((g) => { g.list.sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1)); const buka = g.list.filter((p) => ['Lunas', 'Batal'].indexOf(p.status) < 0); g.lunas = !buka.length; g.tua = buka.length ? buka[buka.length - 1] : null; const by = [].concat.apply([], g.list.map((p) => p.riwayat.map((x) => x.tanggal))).sort(); g.akhir = by[by.length - 1] || ''; return g; })
      .sort((a, b) => a.lunas - b.lunas || (a.lunas ? (a.akhir < b.akhir ? 1 : -1) : (a.tua.tanggal > b.tua.tanggal ? 1 : -1)));
    const blm = semua.filter((g) => !g.lunas), f = this.s.kreditFilter, total = blm.reduce((a, g) => a + g.sisa, 0), T = this.wide ? '' : 'is-tinggi', baru = () => this.go('kreditlama');
    this.appBar(c, 'Kredit (Piutang)', (a) => { if (!this.wide) return; this.tmb(a, 'Tambah kredit lama', 'is-lembut', baru); const t = a.createDiv({ cls: 'dz-total' }); t.createDiv({ cls: 'dz-redup', text: 'Total belum dibayar' }); t.createDiv({ cls: 'dz-24', text: 'Rp' + this.nn(total) }); }, this.wide ? (this.s.cabang === 'SEMUA' ? 'Semua cabang' : 'Cabang ' + this.s.cabang) + ', ' + blm.length + ' nama belum lunas' : 'Belum dibayar Rp' + this.nn(total));
    if (!this.wide) this.kaki = (el) => this.tmb(el, 'Tambah kredit lama', 'is-lembut is-penuh', baru);
    const body = c.createDiv({ cls: 'dz-isi' }); if (this.tunggu(body, K)) return; this.pitaNama(body);
    const g = body.createDiv({ cls: 'dz-kolom is-kredit' }), kiri = this.wide ? g.createDiv({ cls: 'dz-kartu is-rapat' }) : g.createDiv({ cls: 'dz-kol' }), atas = kiri.createDiv({ cls: 'dz-atas' });
    const q = this.inTeks(atas, this.s.kreditQ, (x) => { this.s.kreditQ = x; gambar(); }, { ph: 'Cari nama', aria: 'Cari nama', cls: T }); q.type = 'search';
    const tb = atas.createDiv({ cls: 'dz-kelompok is-tab' }); [['semua', 'Semua', semua.length], ['belum', 'Belum lunas', blm.length], ['lunas', 'Lunas', semua.length - blm.length]].forEach((t) => this.tmb(tb, t[1] + ' (' + t[2] + ')', f === t[0] ? 'is-utama' : 'is-biasa', () => { this.s.kreditFilter = t[0]; this.renderContent(true); }));
    const daftar = kiri.createDiv({ cls: this.wide ? '' : 'dz-kartu is-rapat' }), kanan = this.wide ? g.createDiv({ cls: 'dz-kol' }) : null;
    const gambar = () => {
      daftar.empty(); if (kanan) kanan.empty(); const s = (this.s.kreditQ || '').trim().toLowerCase(), list = semua.filter((x) => (f === 'semua' || (f === 'lunas') === x.lunas) && (!s || x.nama.toLowerCase().indexOf(s) >= 0));
      if (!list.length) { daftar.createDiv({ cls: 'dz-kosong', text: s ? 'Nama tidak ditemukan.' : f === 'lunas' ? 'Belum ada kredit yang lunas.' : 'Tidak ada kredit yang belum lunas.' }); return; }
      if (this.wide && !list.some((x) => x.k === this.s.kreditNama)) this.s.kreditNama = list[0].k;
      list.forEach((x) => { const on = this.s.kreditNama === x.k, r = daftar.createDiv({ cls: 'dz-nm' + (on ? ' is-on' : ''), attr: { role: 'button', tabindex: '0' } }), a = r.createDiv({ cls: 'docu-grow' }); a.createDiv({ cls: 'dz-15 dz-tebal', text: x.nama + (this.s.cabang === 'SEMUA' ? ', ' + x.cabang : '') }); a.createDiv({ cls: 'dz-kecil', text: x.lunas ? 'Terakhir bayar ' + (x.akhir ? tglPendek(x.akhir) : '-') : 'Sejak ' + tglPendek(x.tua.tanggal) + ', ' + x.tua.umurHari + ' hari' }); const b = r.createDiv({ cls: 'dz-num' }); b.createDiv({ cls: 'dz-15 dz-tebal', text: this.nn(x.sisa) }); b.createDiv({ cls: x.lunas ? 'dz-lunas' : 'dz-belum', text: x.lunas ? 'Lunas' : 'Belum lunas' }); r.onclick = () => { this.s.kreditNama = on && !this.wide ? '' : x.k; this.s.bayarK = null; gambar(); }; r.onkeydown = (e) => { if (e.key === 'Enter') r.onclick(); }; if (on && !this.wide) this.rincianKredit(daftar.createDiv({ cls: 'dz-rinci' }), x); });
      if (kanan) this.rincianKredit(this.kartu(kanan, '', 'is-20'), semua.find((x) => x.k === this.s.kreditNama));
    }; gambar();
  }
  rincianKredit(el, g) {
    const own = this.isOwner(), T = this.wide ? '' : 'is-tinggi'; if (this.wide) { const h = el.createDiv({ cls: 'dz-kepala' }); h.createDiv({ cls: 'dz-21', text: g.nama }); this.lencana(h, g.lunas ? 'Lunas' : 'Belum lunas'); }
    const n = el.createDiv({ cls: 'dz-tiga is-tetap' }); [['Total kredit', g.list.reduce((a, p) => a + p.total, 0)], ['Sudah dibayar', g.list.reduce((a, p) => a + p.terbayar, 0)], ['Sisa', g.sisa]].forEach((x) => { const e = n.createDiv(); e.createDiv({ cls: 'dz-kecil', text: x[0] }); e.createDiv({ cls: 'dz-19', text: this.nn(x[1]) }); });
    if (own) this.tmb(el, 'Gabungkan dengan nama lain', 'is-link is-kecil dz-kiri dz-gabung', () => this.formGabung(g.cabang, g.nama, ''));
    el.createDiv({ cls: 'dz-h3 dz-jarak', text: 'Catatan kredit' });
    g.list.forEach((p) => {
      const r = el.createDiv({ cls: 'dz-kr' }); r.createDiv({ cls: 'dz-tebal', text: tglPendek(p.tanggal) }); const a = r.createDiv({ cls: 'docu-grow' }); a.createDiv({ text: p.lama ? p.catatan || 'Kredit lama' : String(p.barang).replace(/ ×/g, ' ') });
      if (!p.riwayat.length) a.createDiv({ cls: 'dz-kecil', text: 'Belum ada pembayaran' }); p.riwayat.forEach((z) => { const y = a.createDiv({ cls: 'dz-kecil', text: 'Dibayar ' + tglPendek(z.tanggal) + ', ' + angka(z.nominal) + (z.dp ? ' (DP)' : '') + (z.lama ? ', sebelum Laporan Harian' : z.sumber === 'Kas Laci' ? ', tunai' : ', transfer') }); if (z.foto) { const f = y.createEl('a', { text: ' Lihat bukti' }); f.onclick = () => this.bukaFoto(z.foto); } });
      if (p.jadwal.length && p.sisa > 0) a.createDiv({ cls: 'dz-kecil', text: 'Cicilan ke-' + p.terminKe + ' dari ' + p.terminDari + ', ' + angka(p.tagihanBerikut) + ', ' + tglPendek(p.jatuhTempoBerikut) });
      if (p.lama) this.tmb(a, 'Ubah', 'is-link is-kecil dz-kiri', () => this.formUbahKredit(p));
      if (p.lama && !p.riwayat.some((z) => !z.lama)) this.tmb(a, 'Hapus kredit lama', 'is-teks is-kecil', () => new ConfirmModal(this.app, 'Hapus kredit lama ' + p.nama + '?', tglAngka(p.tanggal) + ', ' + rp(p.total) + '. Stok dan kas tidak berubah.', 'Hapus', async () => { await this.p.api.call('hapusKreditLama', { id: p.id }); new Notice('Kredit lama dihapus'); this.loadKredit(); this.refresh(false, true); }, true).open());
      const b = r.createDiv({ cls: 'dz-num' }); b.createDiv({ cls: 'dz-tebal', text: this.nn(p.total) }); const ok = p.status === 'Lunas'; b.createDiv({ cls: ok ? 'dz-lunas' : 'dz-belum', text: ok ? 'Lunas' : p.terbayar && p.sisa ? 'Sisa ' + this.nn(p.sisa) : p.sisa ? 'Belum lunas' : p.status }); if (!ok && !p.sisa && own) this.tmb(b, 'Tandai lunas', 'is-link', () => this.konfirmasiLunas(p));
    });
    const buka = g.list.filter((p) => p.sisa > 0).reverse(); if (!buka.length) return;
    const V = this.s.bayarK && this.s.bayarK.k === g.k && buka.some((p) => p.id === this.s.bayarK.id) ? this.s.bayarK : (this.s.bayarK = { k: g.k, id: buka[0].id, n: '', s: 'Kas Laci', t: this.lapHari() }), w = el.createDiv({ cls: 'dz-abu is-bayar' }); w.createDiv({ cls: 'dz-h3', text: 'Catat pembayaran' }); const b = w.createDiv({ cls: 'dz-bayar' }); let nom;
    this.inPilih(this.label(b, 'Kredit tanggal', 'is-2'), buka.map((p) => [p.id, tglPendek(p.tanggal) + ', sisa ' + angka(p.sisa)]), V.id, (x) => { V.id = x; }, { cls: T }); this.inAngka(this.label(b, 'Jumlah'), V.n, (x) => { V.n = x; ket(); }, { cls: T }); this.inPilih(this.label(b, 'Cara bayar'), [['Kas Laci', 'Tunai'], ['Rekening/QRIS', 'Transfer']], V.s, (x) => { V.s = x; }, { cls: T });
    this.inTeks(this.label(b, 'Tanggal bayar'), V.t, (x) => { V.t = x; ket(); }, { type: 'date', cls: T }).setAttr('max', this.lapHari());
    const err = w.createDiv({ cls: 'dz-galat', attr: { role: 'alert' } }), r = w.createDiv({ cls: 'dz-kelompok' });
    this.tmb(r, 'Simpan pembayaran', 'is-utama', async (bt) => {
      const p = buka.find((x) => x.id === V.id); if (!(V.n > 0)) { err.setText('Jumlah pembayaran belum diisi.'); return; } if (V.n > p.sisa) { err.setText('Lebih ' + angka(V.n - p.sisa) + ' dari sisa kredit ini.'); return; } bt.disabled = true; err.setText('');
      try { const isi = { piutangId: p.id, nominal: V.n, sumber: V.s }, x = V.t === this.lapHari() ? await this.p.api.write('cicilan', isi, 'Bayar kredit ' + p.nama) : await this.p.api.write('laporanTx', { cabang: p.cabang, tanggal: V.t, jenis: 'bayarKredit', data: isi }, 'Bayar kredit ' + p.nama); this.s.bayarK = null; if (x && x.piutang) new Notice(x.piutang.status === 'Lunas' ? 'Kredit ' + p.nama + ' lunas' : 'Tersimpan, sisa ' + angka(x.piutang.sisa)); await this.loadKredit(); this.refresh(false, true); } catch (e) { err.setText(e.message); bt.disabled = false; }
    });
    this.tmb(r, 'Isi lunas', 'is-biasa', () => { V.n = buka.find((x) => x.id === V.id).sisa; const i = b.querySelector('input[inputmode]'); i.value = angka(V.n); }); this.tmb(r, 'Tagih WA', 'is-biasa', () => bukaWA(g.wa, 'Halo ' + g.nama + ',\nIni pengingat tagihan dari *DocUsaha Cabang ' + g.cabang + '*.\n\n' + buka.map((p) => '• ' + tglAngka(p.tanggal) + ': ' + (p.lama ? '' : p.barang + ', ') + 'sisa ' + rp(p.sisa)).join('\n') + '\n\n*Total sisa: ' + rp(g.sisa) + '*\n\nTerima kasih 🙏'));
    const kt = w.createDiv({ cls: 'dz-redup' }), ket = () => kt.setText('Otomatis masuk ke laporan ' + (V.t === this.lapHari() ? 'hari ini' : tglPendek(V.t)) + '.'); ket();
  }

  /* ---------------- v1.6.2: NAMA SAMA ATAU MIRIP ---------------- */
  /* [{ nama, sisa }] satu cabang, tanpa dobel huruf besar/kecil */
  daftarNama(cab) {
    const m = {}, K = this.s.kreditX, tambah = (n) => { n = String(n || '').trim(); const k = n.toLowerCase(); if (n && k !== 'pelanggan umum') m[k] = m[k] || { nama: n, sisa: 0 }; return m[k]; };
    (this.s.data.pelanggan || []).forEach((p) => { if (String(p.cabang).split(',').some((x) => x.trim() === cab)) tambah(p.nama); });
    const kr = K && !K.err && K.piutang ? K.piutang : this.s.data.piutang || []; kr.forEach((p) => { if (p.cabang !== cab || p.status === 'Batal') return; const x = tambah(p.nama); if (x) x.sisa += p.sisa; });
    return Object.values(m).sort((a, b) => a.nama.localeCompare(b.nama));
  }
  /* pemberitahuan di bawah kolom nama */
  infoNama(el, cab, pakai) {
    const w = el.createDiv({ cls: 'dz-info-nama', attr: { role: 'status' } });
    const cek = (teks) => {
      w.empty(); const s = String(teks || '').trim(), l = s.toLowerCase(); if (!s) return; const semua = this.daftarNama(cab()), pas = semua.find((x) => x.nama.toLowerCase() === l), utang = (x) => (x.sisa > 0 ? ', kredit belum lunas ' + angka(x.sisa) : '');
      if (pas) w.createDiv({ cls: 'dz-hijau-muda', text: 'Nama ini sudah ada di daftar' + utang(pas) + '.' });
      semua.filter((x) => x !== pas && namaSerupa(x.nama, s) && !this.sudahBeda(cab(), x.nama, s)).slice(0, 3).forEach((x) => {
        const r = w.createDiv({ cls: 'dz-kuning dz-pita' }); r.createSpan({ text: 'Mungkin toko yang sama: ' + x.nama + utang(x) + '.' }); this.tmb(r, 'Pakai ' + x.nama, 'is-biasa is-kecil', () => { pakai(x.nama); cek(x.nama); });
      });
    };
    return cek;
  }
  kunciBeda(cab, a, b) { return [cab].concat([a, b].map((x) => x.trim().toLowerCase()).sort()).join('|'); }
  sudahBeda(cab, a, b) { return (this.p.settings.namaBeda || []).indexOf(this.kunciBeda(cab, a, b)) >= 0; }
  /* pita di halaman Kredit dan Nama Pemesan, khusus Owner karena hanya Owner yang bisa menggabung */
  pitaNama(body) {
    if (!this.isOwner()) return; const L = [];
    (this.s.cabang === 'SEMUA' ? this.s.data.cabangList : [this.s.cabang]).forEach((cab) => { const n = this.daftarNama(cab); n.forEach((a, i) => n.slice(i + 1).forEach((b) => { if (namaSerupa(a.nama, b.nama) && !this.sudahBeda(cab, a.nama, b.nama)) L.push([cab, a, b]); })); });
    if (!L.length) return; const k = body.createDiv({ cls: 'dz-kuning dz-pita-nama' }); k.createDiv({ cls: 'dz-tebal', text: L.length + ' pasang nama mungkin toko yang sama' });
    L.slice(0, 5).forEach((x) => {
      const r = k.createDiv({ cls: 'dz-pita' }), t = r.createSpan(); t.createEl('strong', { text: x[1].nama }); t.createSpan({ text: ' dan ' }); t.createEl('strong', { text: x[2].nama }); if (this.s.cabang === 'SEMUA') t.createSpan({ text: ', ' + x[0] });
      const b = r.createDiv({ cls: 'dz-kelompok' }); this.tmb(b, 'Gabungkan', 'is-utama is-kecil', () => this.formGabung(x[0], x[1].nama, x[2].nama));
      this.tmb(b, 'Toko berbeda', 'is-biasa is-kecil', async () => { const s = this.p.settings; s.namaBeda = (s.namaBeda || []).concat(this.kunciBeda(x[0], x[1].nama, x[2].nama)); await this.p.saveSettings(); this.renderContent(true); });
    });
    if (L.length > 5) k.createDiv({ text: 'Masih ada ' + (L.length - 5) + ' pasang lagi setelah ini.' });
  }
  formGabung(cab, a, b) {
    const N = this.daftarNama(cab), op = N.map((x) => [x.nama, x.nama + (x.sisa > 0 ? ', belum lunas ' + angka(x.sisa) : '')]), ada = (n) => (N.find((x) => x.nama.toLowerCase() === String(n || '').toLowerCase()) || {}), B = b || (N.find((x) => x.nama !== ada(a).nama && namaSerupa(x.nama, a)) || {}).nama || '';
    new FormModal(this.app, { title: 'Gabungkan nama', icon: 'users', submit: 'Gabungkan',
      intro: 'Cabang ' + cab + '. Semua penjualan, kredit, pembayaran, dan pesanan dari nama yang dihapus pindah ke nama yang dipakai. Jumlah uang, stok, dan tanggal tidak berubah. Setelah digabung, tidak bisa dipisah lagi lewat tombol.',
      values: { ke: ada(a).nama || '', dari: ada(B).nama || '' },
      fields: [{ key: 'ke', label: 'Nama yang dipakai', type: 'select', options: op, required: true, full: true }, { key: 'dari', label: 'Nama yang dihapus', type: 'select', options: [['', 'Pilih nama']].concat(op), required: true, full: true }],
      extra: (el) => { el.addClass('dz-biru'); el.createSpan({ text: 'Kredit belum lunas setelah digabung' }); el.createSpan({ cls: 'dz-19' }); },
      onUpdate: (m) => { if (m.extraEl && m.extraEl.lastElementChild) m.extraEl.lastElementChild.setText(angka((ada(m.vals.ke).sisa || 0) + (m.vals.dari && m.vals.dari !== m.vals.ke ? ada(m.vals.dari).sisa || 0 : 0))); },
      onSubmit: async (v) => {
        if (v.dari === v.ke) throw new Error('Kedua nama sama. Pilih dua nama yang berbeda.');
        let r; try { r = await this.p.api.call('gabungNama', { cabang: cab, dari: v.dari, ke: v.ke }); }
        catch (e) { throw /Aksi tidak dikenal/.test(e.message) ? new Error('Server belum diperbarui. Pasang Code.gs v' + SERVER_MIN + ' dulu.') : e; }
        new Notice(v.dari + ' digabung ke ' + r.nama + (r.sisa > 0 ? ', kredit belum lunas ' + angka(r.sisa) : ''));
        if (r.kembar.length) new Notice('Periksa kredit ' + r.nama + ': ' + r.kembar.map((x) => tglPendek(x.tanggal) + ' ' + angka(x.total)).join(', ') + ' tercatat dua kali.', 15000);
        this.s.bayarK = null; this.s.kreditNama = cab + '|' + r.nama.toLowerCase();
        await this.loadKredit(); this.refresh(false, true); const L = this.s.lap; if (L && L.d && L.cab === cab) { try { this.terimaLaporan(await this.p.api.call('laporanHarian', { cabang: L.cab, tanggal: L.tgl })); } catch (e) { /* dimuat lagi saat halaman dibuka */ } }
      }
    }).open();
  }

  /* v1.4.3: betulkan kredit lama yang salah ketik */
  formUbahKredit(p) {
    const awal = p.riwayat.filter((z) => z.lama).reduce((a, z) => a + z.nominal, 0), dibayar = p.terbayar - awal, kunci = dibayar > 0;
    new FormModal(this.app, { title: 'Ubah kredit lama', icon: 'pencil', submit: 'Simpan perubahan',
      intro: kunci ? p.nama + ', ' + tglAngka(p.tanggal) + '. Sudah dibayar ' + rp(dibayar) + ' lewat laporan, jadi nama dan tanggalnya tidak bisa diubah.' : 'Stok dan kas tidak berubah.',
      values: { nama: p.nama, tanggal: p.tanggal, total: p.total, terbayar: awal, catatan: p.catatan },
      fields: (kunci ? [] : [{ key: 'nama', label: 'Nama pelanggan', required: true, datalist: this.s.data.pelanggan.map((x) => x.nama) }, { key: 'tanggal', label: 'Tanggal kredit', type: 'date', required: true }]).concat([
        { key: 'total', label: 'Jumlah kredit', type: 'money', required: true }, { key: 'terbayar', label: 'Dibayar sebelum Laporan Harian', type: 'money' }, { key: 'catatan', label: 'Catatan, boleh kosong', full: true }]),
      extra: (el) => { el.addClass('dz-biru'); el.createSpan({ text: 'Sisa kredit' }); el.createSpan({ cls: 'dz-19' }); },
      onUpdate: (m) => { if (m.extraEl && m.extraEl.lastElementChild) m.extraEl.lastElementChild.setText(angkaMin((m.vals.total || 0) - (m.vals.terbayar || 0) - dibayar)); },
      onSubmit: async (v) => {
        let r; try { r = await this.p.api.call('ubahKreditLama', { id: p.id, nama: String(v.nama).trim(), tanggal: v.tanggal, total: v.total, terbayar: v.terbayar || 0, catatan: v.catatan }); }
        catch (e) { throw /Aksi tidak dikenal/.test(e.message) ? new Error('Server belum diperbarui. Pasang Code.gs v' + SERVER_MIN + ' dulu.') : e; }
        new Notice('Kredit ' + r.piutang.nama + ' diubah, sisa ' + angka(r.piutang.sisa)); this.s.bayarK = null; this.s.kreditNama = r.piutang.cabang + '|' + r.piutang.nama.toLowerCase();
        /* perubahan sudah tersimpan: gagal memuat ulang tidak boleh terlihat sebagai gagal simpan */
        await this.loadKredit(); this.refresh(false, true); const L = this.s.lap; if (L && L.d) { try { this.terimaLaporan(await this.p.api.call('laporanHarian', { cabang: L.cab, tanggal: L.tgl })); } catch (e) { /* dimuat lagi saat halaman dibuka */ } }
      }
    }).open();
  }

  konfirmasiLunas(p) {
    if (p.sisa > 0) return this.formLunasi(p);
    new ConfirmModal(this.app, 'Konfirmasi pelunasan', p.nama + ' telah membayar penuh ' + rp(p.total) + '. Tandai sebagai LUNAS?', 'Konfirmasi Lunas', async () => {
      await this.p.api.call('konfirmasiLunas', { piutangId: p.id }); new Notice('Piutang ' + p.nama + ' lunas ✅'); this.refresh();
    }).open();
  }

  /* ---------------- GAJI & KASBON ---------------- */
  scrKasbon(c) {
    const d = this.s.data, own = this.isOwner();
    this.appBar(c, 'Gaji & Kasbon', (a) => { if (own) this.btn(a, 'Karyawan Baru', 'user-plus', () => this.formKaryawan()); this.btn(a, 'Catat Kasbon', 'hand-coins', () => this.formKasbon(), 'docu-btn is-primary-soft'); });
    const body = c.createDiv({ cls: 'docu-pad' });
    const tabs = body.createDiv({ cls: 'docu-tabs' });
    const pend = d.kasbon.filter((k) => k.status === 'Menunggu').length;
    [['karyawan', 'Karyawan (' + d.karyawan.length + ')'], ['kasbon', 'Kasbon Aktif' + (pend ? ' · ' + pend + ' menunggu' : '')]].concat(own ? [['gaji', 'Gaji dibayar']] : []).forEach((t) => { const b = tabs.createEl('button', { cls: this.s.kasbonTab === t[0] ? 'is-active' : '', text: t[1] }); b.onclick = () => { this.s.kasbonTab = t[0]; this.renderContent(); }; });
    const gj = d.gajiDibayar || [];
    if (own && this.s.kasbonTab === 'gaji') {
      if (!gj.length) return this.empty(body, 'Belum ada gaji yang dibayar.', 'banknote');
      const q = this.kartu(body); gj.forEach((t) => { const r = q.createDiv({ cls: 'dz-gaji is-klik' }), x = r.createDiv({ cls: 'docu-grow' }), s = (t.detail || {}).slip || {}; x.createDiv({ cls: 'dz-tebal', text: t.ref + ', periode ' + (s.periode || '-') }); x.createDiv({ cls: 'dz-redup', text: 'Dibayar ' + tglAngka(t.tanggal) + (t.metode === 'Kas Laci' ? ' dari kas laci' : ' lewat transfer') + (s.potong ? ', kasbon dipotong ' + this.nn(s.potong) : '') }); r.createDiv({ cls: 'dz-tebal dz-num', text: this.nn(t.nominal) }); r.onclick = () => this.detailTx(t); });
      return;
    }
    if (this.s.kasbonTab === 'karyawan') {
      if (!d.karyawan.length) return this.empty(body, own ? 'Belum ada karyawan. Tambahkan karyawan per cabang.' : 'Belum ada data karyawan di cabang ini.', 'users');
      const g = body.createDiv({ cls: 'docu-card-list' });
      d.karyawan.forEach((k) => {
        const card = g.createDiv({ cls: 'docu-kar-card' });
        const h = card.createDiv({ cls: 'docu-pi-head' });
        const left = h.createDiv({ cls: 'docu-user' }); left.createDiv({ cls: 'docu-avatar is-purple', text: k.nama.charAt(0) });
        const tx = left.createDiv(); tx.createDiv({ cls: 'docu-strong', text: k.nama }); tx.createDiv({ cls: 'docu-muted', text: (k.jabatan || '-') + ' · Cabang ' + k.cabang });
        h.createSpan({ cls: 'docu-badge', text: k.skema });
        if (own) { const n = card.createDiv({ cls: 'docu-pi-nums' }); [['Gaji pokok', k.gajiPokok], ['Tunjangan', k.tunjangan], ['Lembur/jam', k.lemburPerJam]].forEach((x) => { const e = n.createDiv(); e.createDiv({ cls: 'docu-muted', text: x[0] }); e.createDiv({ cls: 'docu-strong', text: this.money(x[1]) }); }); }
        const gt = gj.find((t) => (t.detail || {}).karyawanId === k.id); if (own) card.createDiv({ cls: 'docu-muted', text: gt ? 'Gaji terakhir: periode ' + ((gt.detail.slip || {}).periode || '-') + ', dibayar ' + tglAngka(gt.tanggal) : 'Gaji belum pernah dicatat' });
        const kb = card.createDiv({ cls: 'docu-kasbon-meter' });
        kb.createDiv({ cls: 'docu-row' }).append(createSpanText('Sisa kasbon', 'docu-muted'), createSpanText(rp(k.sisaKasbon) + (k.maksKasbon ? ' / maks ' + rp(k.maksKasbon) : ''), 'docu-strong'));
        const bar = kb.createDiv({ cls: 'docu-bar is-purple' }); bar.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + (k.maksKasbon ? Math.min(100, Math.round(k.sisaKasbon / k.maksKasbon * 100)) : 0) + '%' } });
        const a = card.createDiv({ cls: 'docu-stok-act' });
        this.btn(a, 'Kasbon', 'hand-coins', () => this.formKasbon(k), 'docu-btn is-small');
        if (own) { this.btn(a, 'Proses Gaji', 'banknote', () => this.formGaji(k), 'docu-btn is-small is-primary-soft'); this.btn(a, '', 'pencil', () => this.formKaryawan(k), 'docu-btn is-small is-icon'); }
        if (k.wa) this.btn(a, '', 'message-circle', () => bukaWA(k.wa, 'Halo ' + k.nama + ', '), 'docu-btn is-small is-icon');
      });
    } else {
      if (!d.kasbon.length) return this.empty(body, 'Tidak ada kasbon aktif.', 'badge-check');
      const l = body.createDiv({ cls: 'docu-tx-list' });
      d.kasbon.forEach((k) => {
        const row = l.createDiv({ cls: 'docu-tx' + (k.status === 'Menunggu' ? ' is-flag' : '') });
        ic(row.createDiv({ cls: 'docu-feed-ic is-purple' }), 'hand-coins');
        const b = row.createDiv({ cls: 'docu-tx-body' });
        const l1 = b.createDiv({ cls: 'docu-tx-l1' }); l1.createSpan({ cls: 'docu-strong', text: k.nama }); l1.createSpan({ cls: 'docu-badge ' + (k.status === 'Menunggu' ? 'is-orange' : 'is-purple'), text: k.status });
        b.createDiv({ cls: 'docu-tx-desc', text: (k.alasan || 'Tanpa catatan') + ' · ' + k.sumber });
        b.createDiv({ cls: 'docu-feed-meta', text: fmtWaktu(k.waktu, this.off()) + ' · Cabang ' + k.cabang + ' · dicatat ' + k.user });
        const r = row.createDiv({ cls: 'docu-tx-right' });
        r.createDiv({ cls: 'docu-tx-amt is-purple', text: rp(k.status === 'Menunggu' ? k.nominal : k.sisa) });
        if (k.status !== 'Menunggu') r.createDiv({ cls: 'docu-muted', text: 'dari ' + rp(k.nominal) });
        if (own && k.status === 'Menunggu') {
          const a = r.createDiv({ cls: 'docu-tx-act' });
          this.btn(a, 'Setujui', 'check', async () => { await this.p.api.call('approveKasbon', { id: k.id, setuju: true }); new Notice('Kasbon disetujui'); this.refresh(); }, 'docu-btn is-small is-primary');
          this.btn(a, '', 'x', async () => { await this.p.api.call('approveKasbon', { id: k.id, setuju: false }); new Notice('Kasbon ditolak'); this.refresh(); }, 'docu-btn is-small is-icon');
        }
      });
    }
  }

  /* ---------------- PELANGGAN ---------------- */
  scrPelanggan(c) {
    const d = this.s.data;
    this.appBar(c, 'Nama Pemesan / Pelanggan');
    const body = c.createDiv({ cls: 'docu-pad' }); this.pitaNama(body);
    const q = body.createEl('input', { type: 'search', cls: 'docu-input', attr: { placeholder: 'Cari nama pemesan atau nomor WA…' } });
    const l = body.createDiv({ cls: 'docu-list' });
    const draw = () => {
      l.empty(); const s = q.value.trim().toLowerCase();
      const list = d.pelanggan.filter((p) => !s || p.nama.toLowerCase().indexOf(s) >= 0 || String(p.wa).indexOf(s) >= 0).sort((a, b) => (b.terakhir > a.terakhir ? 1 : -1));
      if (!list.length) { this.empty(l, 'Belum ada pemesan. Nama pemesan tersimpan otomatis saat penjualan.', 'users'); return; }
      list.forEach((p) => {
        const r = l.createDiv({ cls: 'docu-list-item is-row' });
        r.createDiv({ cls: 'docu-avatar is-blue', text: p.nama.charAt(0).toUpperCase() });
        const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: p.nama });
        t.createDiv({ cls: 'docu-muted', text: (p.wa || 'Tanpa WA') + ' · ' + p.jumlahTransaksi + ' transaksi · terakhir ' + fmtWaktu(p.terakhir, this.off()) });
        const pi = d.piutang.filter((x) => x.nama === p.nama).reduce((s, x) => s + x.sisa, 0);
        const rr = r.createDiv({ cls: 'docu-tx-right' }); rr.createDiv({ cls: 'docu-strong', text: this.money(p.totalBelanja) });
        if (pi) rr.createDiv({ cls: 'docu-badge is-red', text: 'Utang ' + rpPendek(pi) });
        r.onclick = () => this.riwayatPelanggan(p);
      });
    };
    q.oninput = draw; draw();
  }
  async riwayatPelanggan(p) {
    try {
      const r = await this.p.api.call('riwayatPelanggan', { nama: p.nama, cabang: this.s.cabang });
      const L = [p.nama, 'WA: ' + (p.wa || '-'), 'Catatan: ' + (p.catatan || '-'), 'Total belanja: ' + rp(p.totalBelanja) + ' (' + p.jumlahTransaksi + ' transaksi)', ''];
      const open = r.piutang.filter((x) => ['Lunas', 'Batal'].indexOf(x.status) < 0);
      if (open.length) { L.push('PIUTANG BERJALAN:'); open.forEach((x) => L.push('• Sisa ' + rp(x.sisa) + ' · sejak ' + fmtYmd(x.tanggal) + ' · ' + x.status)); L.push(''); }
      L.push('RIWAYAT PEMBELIAN:');
      r.transaksi.slice(0, 25).forEach((t) => L.push('• ' + fmtYmd(t.tanggal) + ' ' + t.jam + ' · ' + (JENIS[t.jenis] || {}).label + ' · ' + t.deskripsi + ' · ' + rp(t.nominal) + ' (' + t.metode + ')'));
      new TextModal(this.app, 'Riwayat Pemesan', L.join('\n'), [
        { text: 'Jual lagi', icon: 'shopping-cart', cta: true, fn: (m) => { m.close(); const k = new KasirModal(this.app, this); k.open(); k.pm = { nama: p.nama, wa: p.wa || '', catatan: p.catatan || '' }; k.draw(); } },
        { text: 'WhatsApp', icon: 'message-circle', fn: () => bukaWA(p.wa, 'Halo ' + p.nama + ', ') }
      ].concat(this.isOwner() ? [{ text: 'Gabungkan nama', icon: 'users', fn: (m) => { m.close(); this.formGabung(this.s.cabang === 'SEMUA' ? String(p.cabang).split(',')[0].trim() : this.s.cabang, p.nama, ''); } }] : [])).open();
    } catch (e) { new Notice(e.message); }
  }

  /* ---------------- LAPORAN ---------------- */
  scrLaporan(c) {
    const own = this.isOwner(), f = this.s.laporanF;
    this.appBar(c, !this.wide ? 'Laporan' : own ? 'Laporan & Perbandingan Cabang' : 'Rekap Shift Cabang', (a) => {
      this.btn(a, 'Simpan ke Catatan', 'file-text', () => this.eksporLaporanNote());
      this.btn(a, 'PDF', 'printer', () => this.eksporLaporanNote(true));
      this.btn(a, 'Excel (CSV)', 'download', () => this.eksporLaporanCsv());
    });
    const body = c.createDiv({ cls: 'docu-pad' });
    const fl = body.createDiv({ cls: 'docu-filters' });
    const tabs = fl.createDiv({ cls: 'docu-seg is-lg' });
    [['harian', 'Harian'], ['mingguan', 'Mingguan'], ['bulanan', 'Bulanan']].forEach((p) => { const b = tabs.createEl('button', { cls: f.periode === p[0] ? 'is-active' : '', text: p[1] }); b.onclick = () => { f.periode = p[0]; this.s.laporan = null; this.renderContent(); this.loadLaporan(); }; });
    const dt = fl.createEl('input', { type: 'date', cls: 'docu-input' }); dt.value = f.tanggal || waktu(this.off()).ymd;
    dt.onchange = () => { f.tanggal = dt.value; this.s.laporan = null; this.renderContent(); this.loadLaporan(); };
    if (own && !this.wide) this.cabangSelect(fl);
    const L = this.s.laporan;
    if (!L) { body.createDiv({ cls: 'docu-spinner' }); return; }
    if (L.err) return this.empty(body, L.err, 'triangle-alert');
    const D = L.data;
    body.createDiv({ cls: 'docu-muted', text: (L.cabang === 'SEMUA' ? 'Semua cabang (konsolidasi)' : 'Cabang ' + L.cabang) + ' · ' + fmtYmd(L.start) + (L.start !== L.end ? ' — ' + fmtYmd(L.end) : '') + ' · dibuat ' + L.dibuat });
    const g = body.createDiv({ cls: 'docu-stats' });
    const gr = (v) => (v === undefined ? '' : (v >= 0 ? '▲ ' : '▼ ') + Math.abs(v) + '% vs periode lalu');
    const cards = [['Omzet Penjualan', D.omzet, 'trending-up', 'green', D.jumlahPenjualan + ' transaksi · ' + gr(L.pertumbuhan.omzet)],
      ['Uang Masuk, Cicilan & DP', D.uangMasuk + D.cicilan + (D.dpPesanan || 0), 'circle-arrow-down', 'teal', 'DP pesanan ' + this.money(D.dpPesanan || 0) + ' · di luar omzet baru'],
      ['Pengeluaran Harian', D.pengeluaran, 'receipt', 'orange', gr(L.pertumbuhan.pengeluaran)],
      ['Uang Keluar (Non-rutin)', D.uangKeluar, 'circle-arrow-up', 'red', 'Kulakan, tarik tunai, aset'],
      ['Kasbon Dicairkan', D.kasbon, 'hand-coins', 'purple', own ? 'Gaji dibayar ' + this.money(D.gaji) : 'Kasbon karyawan cabang']];
    if (own) cards.push(['Barang Rusak (kerugian)', D.rusak || 0, 'package-x', 'red', 'Nilai HPP barang rusak/pecah']);
    if (own) cards.push(['Laba Bersih (est.)', D.labaBersih, 'circle-dollar-sign', 'green', 'Laba kotor ' + this.money(D.labaKotor) + ' · ' + gr(L.pertumbuhan.labaBersih)]);
    cards.forEach((k) => { const e = g.createDiv({ cls: 'docu-stat is-' + k[3] }); const h = e.createDiv({ cls: 'docu-stat-head' }); ic(h.createSpan({ cls: 'docu-stat-ic' }), k[2]); h.createSpan({ text: k[0] }); e.createDiv({ cls: 'docu-stat-val', text: this.money(k[1]) }); e.createDiv({ cls: 'docu-stat-sub', text: k[4] }); });
    if (own && D.omzetTanpaHpp > 0) {
      const w = body.createDiv({ cls: 'docu-alert is-warn docu-mt' }); ic(w.createSpan(), 'triangle-alert');
      w.createSpan({ text: 'Omzet ' + this.money(D.omzetTanpaHpp) + ' dari ' + D.trxTanpaHpp + ' penjualan belum punya harga modal (HPP) sehingga tidak dihitung ke laba. Isi HPP lalu tekan di sini untuk menghitung ulang.' });
      ic(w.createSpan({ cls: 'docu-alert-go' }), 'chevron-right'); w.onclick = () => this.bantuanHpp();
    }
    const row = body.createDiv({ cls: 'docu-two-col' });
    const ch = row.createDiv({ cls: 'docu-panel' });
    ch.createDiv({ cls: 'docu-panel-title', text: 'Tren Uang Masuk vs Pengeluaran' });
    this.chartBars(ch, D.series);
    const kp = row.createDiv({ cls: 'docu-panel' });
    kp.createDiv({ cls: 'docu-panel-title', text: 'Pengeluaran per Kategori' });
    const kats = Object.keys(D.perKategori).map((k) => [k, D.perKategori[k]]).sort((a, b) => b[1] - a[1]);
    if (!kats.length) this.empty(kp, 'Belum ada pengeluaran.', 'receipt');
    const maxK = Math.max.apply(null, kats.map((k) => k[1]).concat([1]));
    kats.forEach((k) => { const r = kp.createDiv({ cls: 'docu-hbar' }); const t = r.createDiv({ cls: 'docu-row' }); t.createSpan({ text: k[0] }); t.createSpan({ cls: 'docu-strong', text: this.money(k[1]) }); const b = r.createDiv({ cls: 'docu-bar is-orange' }); b.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.round(k[1] / maxK * 100) + '%' } }); });
    if (own && L.perCabang && L.cabang === 'SEMUA') {
      const p = body.createDiv({ cls: 'docu-panel' });
      p.createDiv({ cls: 'docu-panel-title', text: 'Tabel Perbandingan Antar-Cabang' });
      const wrap = p.createDiv({ cls: 'docu-table-wrap' });
      const tb = wrap.createEl('table', { cls: 'docu-table' });
      const hr = tb.createEl('thead').createEl('tr'); hr.createEl('th', { text: 'Aspek' }); L.perCabang.forEach((x) => hr.createEl('th', { text: x.cabang }));
      const best = L.perCabang.slice().sort((a, b) => b.omzet - a.omzet)[0];
      const tbody = tb.createEl('tbody');
      [['Omzet', 'omzet'], ['Pertumbuhan omzet', 'pertumbuhan', (v) => (v >= 0 ? '▲ ' : '▼ ') + Math.abs(v) + '%'], ['Transaksi', 'transaksi', (v) => String(v)], ['Pengeluaran harian', 'pengeluaran'], ['Gaji dibayar', 'gaji'],
        ['Kasbon aktif', 'kasbonAktif'], ['Piutang berjalan', 'piutang'], ['Uang keluar', 'uangKeluar'], ['Laba bersih (est.)', 'labaBersih'], ['Stok perlu kulakan', 'stokMenipis', (v) => v + ' item'],
        ['Barang terlaris', 'top', (v) => (v[0] ? v[0].nama + ' (' + v[0].qty + ')' : '-')]].forEach((r) => {
        const tr = tbody.createEl('tr'); tr.createEl('td', { cls: 'docu-strong', text: r[0] });
        L.perCabang.forEach((x) => { const v = x[r[1]]; const td = tr.createEl('td', { text: r[2] ? r[2](v) : this.money(v) }); if (r[1] === 'omzet' && x === best) td.addClass('is-best'); if (r[1] === 'pertumbuhan') td.addClass(v >= 0 ? 'is-up' : 'is-down'); });
      });
      const cmp = body.createDiv({ cls: 'docu-panel' });
      cmp.createDiv({ cls: 'docu-panel-title', text: 'Peringkat Performa Cabang (Omzet vs Pengeluaran vs Laba)' });
      this.chartCabang(cmp, L.perCabang);
    }
    const tp = body.createDiv({ cls: 'docu-panel' });
    tp.createDiv({ cls: 'docu-panel-title', text: '10 Barang Paling Laris' });
    if (!D.top.length) this.empty(tp, 'Belum ada penjualan pada periode ini.', 'package');
    else {
      const tb = tp.createDiv({ cls: 'docu-table-wrap' }).createEl('table', { cls: 'docu-table' });
      const h = tb.createEl('thead').createEl('tr'); ['#', 'Barang', 'Terjual', 'Omzet'].forEach((x) => h.createEl('th', { text: x }));
      const bd = tb.createEl('tbody'); const mx = D.top[0].qty || 1;
      D.top.forEach((t, i) => { const tr = bd.createEl('tr'); tr.createEl('td', { text: String(i + 1) }); const td = tr.createEl('td'); td.createDiv({ text: t.nama }); const bb = td.createDiv({ cls: 'docu-bar is-green is-thin' }); bb.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.round(t.qty / mx * 100) + '%' } }); tr.createEl('td', { text: angka(t.qty) }); tr.createEl('td', { text: this.money(t.omzet) }); });
    }
    const mp = body.createDiv({ cls: 'docu-panel' }); mp.createDiv({ cls: 'docu-panel-title', text: 'Omzet per Metode Bayar' });
    const ms = mp.createDiv({ cls: 'docu-chips' }); Object.keys(D.perMetode).forEach((k) => ms.createSpan({ cls: 'docu-chip is-static', text: k + ': ' + this.money(D.perMetode[k]) }));
  }
  chartBars(el, series) {
    const W = 640, H = 220, P = 34, n = series.length || 1;
    const mx = Math.max.apply(null, series.map((s) => Math.max(s.omzet + s.masuk, s.pengeluaran)).concat([1]));
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'docu-chart');
    const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); Object.keys(a).forEach((k) => e.setAttribute(k, a[k])); (parent || svg).appendChild(e); return e; };
    for (let i = 0; i <= 4; i++) { const y = P / 2 + (H - P * 1.5) * i / 4; mk('line', { x1: P + 20, x2: W - 6, y1: y, y2: y, class: 'docu-grid' }); const t = mk('text', { x: P + 14, y: y + 4, class: 'docu-axis', 'text-anchor': 'end' }); t.textContent = rpPendek(mx * (1 - i / 4)).replace('Rp', ''); }
    const cw = (W - P - 26) / n, bw = Math.max(3, Math.min(16, cw / 3));
    series.forEach((s, i) => {
      const x = P + 22 + i * cw + cw / 2, base = H - P;
      const h1 = (s.omzet + s.masuk) / mx * (H - P * 1.5), h2 = s.pengeluaran / mx * (H - P * 1.5);
      const r1 = mk('rect', { x: x - bw - 1, y: base - h1, width: bw, height: Math.max(0, h1), rx: 3, class: 'docu-b1' }); const t1 = mk('title', {}, r1); t1.textContent = fmtYmd(s.tanggal) + ' · Masuk ' + rp(s.omzet + s.masuk);
      const r2 = mk('rect', { x: x + 1, y: base - h2, width: bw, height: Math.max(0, h2), rx: 3, class: 'docu-b2' }); const t2 = mk('title', {}, r2); t2.textContent = fmtYmd(s.tanggal) + ' · Pengeluaran ' + rp(s.pengeluaran);
      if (n <= 16 || i % Math.ceil(n / 12) === 0) { const t = mk('text', { x: x, y: H - P + 16, class: 'docu-axis', 'text-anchor': 'middle' }); t.textContent = s.tanggal.slice(8) + '/' + s.tanggal.slice(5, 7); }
    });
    el.appendChild(svg);
    const lg = el.createDiv({ cls: 'docu-chart-legend' }); lg.createSpan({ cls: 'is-b1', text: 'Omzet + uang masuk' }); lg.createSpan({ cls: 'is-b2', text: 'Pengeluaran harian' });
  }
  chartCabang(el, list) {
    const mx = Math.max.apply(null, list.map((x) => Math.max(x.omzet, x.pengeluaran + x.gaji, Math.abs(x.labaBersih))).concat([1]));
    const sorted = list.slice().sort((a, b) => b.omzet - a.omzet);
    sorted.forEach((x, i) => {
      const r = el.createDiv({ cls: 'docu-cmp-row' });
      const h = r.createDiv({ cls: 'docu-row' }); h.createSpan({ cls: 'docu-strong', text: (i + 1) + '. Cabang ' + x.cabang });
      h.createSpan({ cls: 'docu-growth ' + (x.pertumbuhan >= 0 ? 'is-up' : 'is-down'), text: (x.pertumbuhan >= 0 ? '▲ ' : '▼ ') + Math.abs(x.pertumbuhan) + '%' });
      [['Omzet', x.omzet, 'is-green'], ['Biaya (pengeluaran + gaji)', x.pengeluaran + x.gaji, 'is-orange'], ['Laba bersih', x.labaBersih, x.labaBersih >= 0 ? 'is-teal' : 'is-red']].forEach((b) => {
        const line = r.createDiv({ cls: 'docu-cmp-line' }); line.createSpan({ cls: 'docu-cmp-label', text: b[0] });
        const bar = line.createDiv({ cls: 'docu-bar ' + b[2] }); bar.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.round(Math.abs(b[1]) / mx * 100) + '%' } });
        line.createSpan({ cls: 'docu-cmp-val', text: this.hide() ? '••••' : rpPendek(b[1]) });
      });
    });
  }
  laporanMarkdown() {
    const L = this.s.laporan, D = L.data, own = this.isOwner();
    const m = ['---', 'docusaha: laporan', 'cabang: ' + L.cabang, 'periode: ' + L.periode, 'mulai: ' + L.start, 'sampai: ' + L.end, 'dibuat: ' + L.dibuat, '---', '',
      '# Laporan ' + L.periode.charAt(0).toUpperCase() + L.periode.slice(1) + ' — ' + (L.cabang === 'SEMUA' ? 'Semua Cabang' : 'Cabang ' + L.cabang), '',
      '> ' + fmtYmd(L.start) + (L.start !== L.end ? ' s/d ' + fmtYmd(L.end) : '') + ' · dibuat ' + L.dibuat + ' oleh ' + L.oleh, '', '## Ringkasan', '', '| Indikator | Nilai |', '|---|---:|',
      '| Omzet penjualan | ' + rp(D.omzet) + ' |', '| Jumlah transaksi | ' + D.jumlahPenjualan + ' |', '| Uang masuk + cicilan | ' + rp(D.uangMasuk + D.cicilan) + ' |',
      '| Pengeluaran harian | ' + rp(D.pengeluaran) + ' |', '| Kasbon dicairkan | ' + rp(D.kasbon) + ' |', '| Uang keluar (non-rutin) | ' + rp(D.uangKeluar) + ' |'];
    m.push('| DP pesanan diterima | ' + rp(D.dpPesanan || 0) + ' |');
    if (own) m.push('| Gaji dibayar | ' + rp(D.gaji) + ' |', '| Barang rusak (HPP) | ' + rp(D.rusak || 0) + ' |', '| HPP | ' + rp(D.hpp) + ' |', '| Laba kotor | ' + rp(D.labaKotor) + ' |', '| **Laba bersih (est.)** | **' + rp(D.labaBersih) + '** |');
    m.push('', '## Pengeluaran per Kategori', '', '| Kategori | Nominal |', '|---|---:|');
    Object.keys(D.perKategori).forEach((k) => m.push('| ' + k + ' | ' + rp(D.perKategori[k]) + ' |'));
    m.push('', '## 10 Barang Terlaris', '', '| # | Barang | Terjual | Omzet |', '|---|---|---:|---:|');
    D.top.forEach((t, i) => m.push('| ' + (i + 1) + ' | ' + t.nama + ' | ' + t.qty + ' | ' + rp(t.omzet) + ' |'));
    if (own && L.perCabang && L.cabang === 'SEMUA') {
      m.push('', '## Perbandingan Antar-Cabang', '', '| Aspek | ' + L.perCabang.map((x) => x.cabang).join(' | ') + ' |', '|---|' + L.perCabang.map(() => '---:').join('|') + '|');
      [['Omzet', 'omzet'], ['Pengeluaran', 'pengeluaran'], ['Gaji', 'gaji'], ['Kasbon aktif', 'kasbonAktif'], ['Piutang', 'piutang'], ['Laba bersih', 'labaBersih']].forEach((r) => m.push('| ' + r[0] + ' | ' + L.perCabang.map((x) => rp(x[r[1]])).join(' | ') + ' |'));
      m.push('| Pertumbuhan omzet | ' + L.perCabang.map((x) => x.pertumbuhan + '%').join(' | ') + ' |');
    }
    m.push('', '## Harian', '', '| Tanggal | Omzet | Uang masuk | Pengeluaran |', '|---|---:|---:|---:|');
    D.series.forEach((s) => m.push('| ' + fmtYmd(s.tanggal) + ' | ' + rp(s.omzet) + ' | ' + rp(s.masuk) + ' | ' + rp(s.pengeluaran) + ' |'));
    m.push('', '*Dibuat otomatis oleh plugin DocUsaha (Doc-U).*');
    return m.join('\n');
  }
  async eksporLaporanNote(pdf) {
    if (!this.s.laporan || this.s.laporan.err) return new Notice('Laporan belum dimuat');
    const L = this.s.laporan;
    const path = await this.p.tulisFile('Laporan', 'Laporan ' + L.periode + ' ' + L.start + (L.start !== L.end ? ' sd ' + L.end : '') + ' - ' + (L.cabang === 'SEMUA' ? 'Semua Cabang' : L.cabang) + '.md', this.laporanMarkdown());
    const f = this.app.vault.getAbstractFileByPath(path);
    if (f) { const leaf = this.app.workspace.getLeaf(true); await leaf.openFile(f); }
    if (pdf) {
      setTimeout(() => { const ok = this.app.commands && this.app.commands.executeCommandById && this.app.commands.executeCommandById('workspace:export-pdf'); if (!ok) new Notice('Catatan dibuka. Gunakan menu ⋮ → "Export to PDF" untuk menyimpan PDF.', 8000); }, 600);
    } else new Notice('Laporan disimpan: ' + path);
  }
  async eksporLaporanCsv() {
    const L = this.s.laporan; if (!L || L.err) return new Notice('Laporan belum dimuat');
    const rows = [['Tanggal', 'Omzet', 'Uang Masuk', 'Pengeluaran']].concat(L.data.series.map((s) => [s.tanggal, s.omzet, s.masuk, s.pengeluaran]));
    rows.push([], ['Kategori Pengeluaran', 'Nominal']); Object.keys(L.data.perKategori).forEach((k) => rows.push([k, L.data.perKategori[k]]));
    rows.push([], ['Barang Terlaris', 'Qty', 'Omzet']); L.data.top.forEach((t) => rows.push([t.nama, t.qty, t.omzet]));
    if (L.perCabang) { rows.push([], ['Cabang', 'Omzet', 'Pengeluaran', 'Gaji', 'Kasbon Aktif', 'Piutang', 'Laba Bersih', 'Pertumbuhan %']); L.perCabang.forEach((x) => rows.push([x.cabang, x.omzet, x.pengeluaran, x.gaji, x.kasbonAktif, x.piutang, x.labaBersih, x.pertumbuhan])); }
    await this.p.tulisCsv('Laporan ' + L.periode + ' ' + L.start + ' - ' + L.cabang + '.csv', rows);
  }
  async eksporRiwayat() {
    const r = this.s.riwayat; if (!r || !r.transaksi) return;
    const rows = [['ID', 'Tanggal', 'Jam', 'Cabang', 'Jenis', 'Referensi', 'Keterangan', 'Nominal', 'Metode', 'Kategori', 'Status', 'User', 'Foto']]
      .concat(r.transaksi.map((t) => [t.id, t.tanggal, t.jam, t.cabang, t.jenis, t.ref, t.deskripsi, t.nominal === null ? '' : t.nominal, t.metode, t.kategori, t.status, t.namaUser, t.foto]));
    await this.p.tulisCsv('Riwayat ' + (this.s.cabang) + ' ' + waktu(this.off()).ymd + '.csv', rows);
  }

  /* ---------------- TOKEN / PENGGUNA / AUDIT (Owner) ---------------- */
  scrToken(c) {
    this.appBar(c, 'Manajemen Token 1 Bulan', (a) => this.btn(a, 'Reset Serentak Semua Cabang', 'refresh-cw', () => this.resetToken('SEMUA'), 'docu-btn is-danger-soft'));
    const body = c.createDiv({ cls: 'docu-pad' });
    const info = body.createDiv({ cls: 'docu-alert is-info' }); ic(info.createSpan(), 'info');
    info.createSpan({ text: 'Token berlaku 1 bulan kalender & otomatis kedaluwarsa tanggal 1 pukul 00.00. Reset token memutus semua sesi Admin cabang tersebut (force logout).' });
    const T = this.s.tokens;
    if (!T) { body.createDiv({ cls: 'docu-spinner' }); return; }
    if (T.err) return this.empty(body, T.err, 'triangle-alert');
    const g = body.createDiv({ cls: 'docu-token-grid' });
    T.tokens.forEach((t) => {
      const k = g.createDiv({ cls: 'docu-token-card' + (t.scope === 'OWNER' ? ' is-owner' : '') });
      const h = k.createDiv({ cls: 'docu-pi-head' });
      const tt = h.createDiv(); tt.createDiv({ cls: 'docu-strong', text: t.scope === 'OWNER' ? 'Token Owner' : 'Cabang ' + t.scope });
      tt.createDiv({ cls: 'docu-muted', text: 'Periode ' + t.bulan + ' · versi ' + t.versi });
      h.createSpan({ cls: 'docu-badge is-green', text: t.sesiAktif + ' sesi aktif' });
      const code = k.createDiv({ cls: 'docu-token-code' }); t.token.split('').forEach((ch) => code.createSpan({ text: ch }));
      k.createDiv({ cls: 'docu-muted', text: 'Berlaku s/d ' + t.berlakuSampai + ' ' + this.p.settings.zonaLabel + ' · dibuat ' + fmtWaktu(t.dibuat, this.off()) + ' oleh ' + t.oleh });
      const a = k.createDiv({ cls: 'docu-stok-act' });
      const teks = 'Token DocUsaha ' + (t.scope === 'OWNER' ? 'Owner' : 'Cabang ' + t.scope) + ' periode ' + t.bulan + ':\n\n*' + t.token + '*\n\nBerlaku s/d ' + t.berlakuSampai + ' ' + this.p.settings.zonaLabel + '. Jangan dibagikan ke orang lain.';
      this.btn(a, 'Salin', 'copy', () => salin(t.token), 'docu-btn is-small');
      if (t.scope !== 'OWNER') this.btn(a, 'Kirim WA', 'send', () => bukaWA('', teks), 'docu-btn is-small is-primary-soft');
      this.btn(a, 'Generate / Reset', 'refresh-cw', () => this.resetToken(t.scope), 'docu-btn is-small is-danger-soft');
    });
  }
  resetToken(scope) {
    const msg = scope === 'SEMUA' ? 'Semua token cabang (Berau, Tarakan, Samarinda, Palu) akan diganti. Seluruh Admin yang sedang login akan otomatis keluar.' :
      scope === 'OWNER' ? 'Token Owner akan diganti dan Anda harus login ulang dengan token baru (catat token baru sebelum keluar).' : 'Token Cabang ' + scope + ' akan diganti. Admin cabang ini yang sedang login otomatis keluar.';
    new ConfirmModal(this.app, 'Generate / Reset token?', msg, 'Reset Token', async () => {
      this.s.tokens = await this.p.api.call('resetToken', { scope: scope });
      new Notice('Token baru dibuat. Kirim ke Admin terkait.'); this.renderContent();
    }, true).open();
  }
  scrPengguna(c) {
    this.appBar(c, 'Pengguna & Hak Akses', (a) => this.btn(a, 'Tambah Pengguna', 'user-plus', () => this.formUser(), 'docu-btn is-primary-soft'));
    const body = c.createDiv({ cls: 'docu-pad' });
    const U = this.s.users;
    if (!U) { body.createDiv({ cls: 'docu-spinner' }); return; }
    if (U.err) return this.empty(body, U.err, 'triangle-alert');
    const l = body.createDiv({ cls: 'docu-list' });
    U.users.forEach((u) => {
      const r = l.createDiv({ cls: 'docu-list-item is-row' });
      r.createDiv({ cls: 'docu-avatar' + (u.role === 'owner' ? '' : ' is-blue'), text: (u.nama || u.username).charAt(0).toUpperCase() });
      const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: u.nama + ' (' + u.username + ')' });
      t.createDiv({ cls: 'docu-muted', text: (u.role === 'owner' ? 'Owner · semua cabang' : 'Admin / Kasir · Cabang ' + u.cabang) + ' · ' + u.sesiAktif + ' sesi aktif' });
      r.createSpan({ cls: 'docu-badge ' + (u.aktif ? 'is-green' : 'is-red'), text: u.aktif ? 'Aktif' : 'Nonaktif' });
      this.btn(r, '', 'pencil', () => this.formUser(u), 'docu-icon-btn');
    });
    const m = body.createDiv({ cls: 'docu-panel' }); m.createDiv({ cls: 'docu-panel-title', text: 'Matriks Hak Akses' });
    const tb = m.createDiv({ cls: 'docu-table-wrap' }).createEl('table', { cls: 'docu-table' });
    const h = tb.createEl('thead').createEl('tr'); ['Fitur', 'Owner', 'Admin / Kasir'].forEach((x) => h.createEl('th', { text: x }));
    const bd = tb.createEl('tbody');
    [['Pantau & bandingkan semua cabang', 'Ya', 'Cabang sendiri'], ['Generate / reset / kirim token', 'Ya', 'Tidak'], ['Input stok, jual, kas, kredit', 'Semua cabang', 'Cabang sendiri'],
      ['Pengeluaran + foto nota', 'Ya', 'Ya'], ['Kasbon karyawan', 'Setujui & catat', 'Ajukan (butuh izin)'], ['Master data & pencairan gaji', 'Ya', 'Disembunyikan'],
      ['Lihat HPP & laba bersih', 'Ya', 'Disembunyikan'], ['Edit / hapus riwayat', 'Bebas', 'Ajukan ke Owner'], ['Terima pembayaran kredit (langsung lunas)', 'Ya', 'Ya'], ['Isi laporan harian', 'Ya', 'Ya'], ['Data awal & ubah laporan tersimpan', 'Ya', 'Ajukan ke Owner'],
      ['Jejak audit sensitif', 'Ya', 'Tidak'], ['Ekspor laporan', 'Per cabang / konsolidasi', 'Rekap shift cabang']].forEach((r) => { const tr = bd.createEl('tr'); r.forEach((x, i) => tr.createEl('td', { text: x, cls: i === 0 ? 'docu-strong' : '' })); });
  }
  scrAudit(c) {
    this.appBar(c, 'Jejak Audit Sensitif');
    const body = c.createDiv({ cls: 'docu-pad' });
    const A = this.s.audit;
    if (!A) { body.createDiv({ cls: 'docu-spinner' }); return; }
    if (A.err) return this.empty(body, A.err, 'triangle-alert');
    const l = body.createDiv({ cls: 'docu-tx-list' });
    A.audit.forEach((a) => {
      const r = l.createDiv({ cls: 'docu-tx' });
      ic(r.createDiv({ cls: 'docu-feed-ic is-' + (/HAPUS|GAGAL|RESET/.test(a.aksi) ? 'red' : /GAJI|HPP/.test(a.aksi) ? 'purple' : 'gray') }), 'shield');
      const b = r.createDiv({ cls: 'docu-tx-body' }); b.createDiv({ cls: 'docu-strong', text: a.aksi.replace(/_/g, ' ') });
      b.createDiv({ cls: 'docu-tx-desc', text: String(a.detail).slice(0, 220) });
      b.createDiv({ cls: 'docu-feed-meta', text: a.namaUser + ' · ' + fmtWaktu(a.waktu, this.off()) });
    });
  }
  scrMenu(c) {
    if (this.simple()) return this.menuSederhana(c);
    const d = this.s.data;
    const h = c.createDiv({ cls: 'docu-mhead is-short' }); this.logo(h); this.clock(h, 'is-mobile');
    const body = c.createDiv({ cls: 'docu-pad' });
    const u = body.createDiv({ cls: 'docu-panel docu-user' });
    u.createDiv({ cls: 'docu-avatar', text: d.user.nama.charAt(0) });
    const ut = u.createDiv({ cls: 'docu-grow' }); ut.createDiv({ cls: 'docu-strong', text: d.user.nama }); ut.createDiv({ cls: 'docu-muted', text: (this.isOwner() ? 'Owner · semua cabang' : 'Admin · Cabang ' + d.user.cabang) + ' · token s/d ' + fmtYmd(this.sess().berlakuSampai) });
    body.createDiv({ cls: 'docu-section-title', text: 'Semua Menu' });
    const g = body.createDiv({ cls: 'docu-menu-grid' });
    this.menuItems().concat([['pengeluaranScr', 'Daftar Pengeluaran', 'receipt', 'orange', () => this.go('pengeluaran')]]).concat(this.isOwner() ? [['batas', 'Batas Stok', 'sliders-horizontal', 'green', () => this.go('batas')], ['pengguna', 'Pengguna', 'user-plus', 'blue', () => this.go('pengguna')],
      ['perangkat', 'Perangkat & PIN', 'shield-check', 'purple', () => this.go('perangkat')], ['notifikasi', 'Notifikasi WA', 'bell-ring', 'orange', () => this.go('notifikasi')], ['audit', 'Jejak Audit', 'shield', 'gray', () => this.go('audit')]] : []).forEach((m) => {
      const b = g.createDiv({ cls: 'docu-menu-item' }); ic(b.createDiv({ cls: 'docu-menu-ic is-' + m[3] }), m[2]); b.createDiv({ cls: 'docu-menu-label', text: m[1] }); b.onclick = m[4];
    });
    body.createDiv({ cls: 'docu-section-title', text: 'Akun & Aplikasi' });
    const l = body.createDiv({ cls: 'docu-list' });
    [['lock', this.p.settings.pinAktif ? 'Ubah kunci PIN' : 'Buat kunci PIN', () => this.p.mulaiSetPin()], ['key-round', 'Ganti password', () => this.formPassword()]]
      .concat(this.isOwner() ? [['sheet', 'Buka Google Sheet (Owner)', () => this.p.bukaSheet()]] : [])
      .concat(Platform.isMobile ? [[this.p.settings.layarPenuh !== false ? 'minimize-2' : 'maximize-2', this.p.settings.layarPenuh !== false ? 'Matikan layar penuh' : 'Layar penuh (sembunyikan bar Obsidian)', () => this.p.setLayarPenuh(this.p.settings.layarPenuh === false)]] : [])
      .concat([['smartphone', 'Tampilan sederhana (HP & tablet)', () => this.ubahTampilan('sederhana')], ['settings', 'Pengaturan plugin', () => this.p.openSettings()], ['log-out', 'Keluar', () => this.p.logout()]]).forEach((x) => {
      const r = l.createDiv({ cls: 'docu-list-item is-row' }); ic(r.createSpan({ cls: 'docu-btn-ic' }), x[0]); r.createSpan({ cls: 'docu-grow', text: x[1] }); ic(r.createSpan(), 'chevron-right'); r.onclick = x[2];
    });
  }

  /* ==========================================================================
   * LAYAR v1.1
   * ========================================================================== */
  spin(el, x) { if (!x) { el.createDiv({ cls: 'docu-spinner' }); return true; } if (x.err) { this.empty(el, x.err, 'triangle-alert'); return true; } return false; }
  statRow(el, items, compact) {
    const g = el.createDiv({ cls: 'docu-stats' + (compact ? ' is-compact' : '') });
    items.forEach((k) => { const e = g.createDiv({ cls: 'docu-stat is-' + (k[2] || 'green') }); const h = e.createDiv({ cls: 'docu-stat-head' }); if (k[3]) ic(h.createSpan({ cls: 'docu-stat-ic' }), k[3]); h.createSpan({ text: k[0] }); e.createDiv({ cls: 'docu-stat-val', text: k[1] }); if (k[4]) e.createDiv({ cls: 'docu-stat-sub', text: k[4] }); });
    return g;
  }

  /* ---------- Pengeluaran Harian ---------- */
  scrPengeluaran(c) {
    this.appBar(c, 'Pengeluaran Harian', (a) => this.btn(a, 'Catat Pengeluaran', 'plus', () => this.formPengeluaran(), 'docu-btn is-primary-soft'));
    const body = c.createDiv({ cls: 'docu-pad' }), L = this.s.pengeluaranList;
    if (this.spin(body, L)) return;
    const today = waktu(this.off()).ymd, list = L.transaksi;
    const hariIni = list.filter((t) => t.tanggal === today), sumH = hariIni.reduce((s, t) => s + t.nominal, 0), sumB = list.reduce((s, t) => s + t.nominal, 0);
    this.statRow(body, [['Hari ini', this.money(sumH), 'orange', 'receipt', hariIni.length + ' catatan'], ['Bulan ini', this.money(sumB), 'orange', 'calendar', list.length + ' catatan'],
      ['Bernota foto', String(list.filter((t) => t.foto).length) + ' / ' + list.length, 'teal', 'camera', 'Bukti tersimpan']], true);
    const kat = {}; list.forEach((t) => { kat[t.kategori || 'Lain-lain'] = (kat[t.kategori || 'Lain-lain'] || 0) + t.nominal; });
    const kp = body.createDiv({ cls: 'docu-panel' }); kp.createDiv({ cls: 'docu-panel-title', text: 'Per kategori (bulan ini)' });
    const mx = Math.max.apply(null, Object.values(kat).concat([1]));
    Object.keys(kat).sort((a, b) => kat[b] - kat[a]).forEach((k) => { const r = kp.createDiv({ cls: 'docu-hbar' }); const t = r.createDiv({ cls: 'docu-row' }); t.createSpan({ text: k }); t.createSpan({ cls: 'docu-strong', text: this.money(kat[k]) }); const b = r.createDiv({ cls: 'docu-bar is-orange' }); b.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.round(kat[k] / mx * 100) + '%' } }); });
    if (!list.length) return this.empty(body, 'Belum ada pengeluaran bulan ini.', 'receipt');
    const tl = body.createDiv({ cls: 'docu-tx-list' }); let last = '';
    list.forEach((t) => { if (t.tanggal !== last) { last = t.tanggal; tl.createDiv({ cls: 'docu-tx-date', text: fmtYmd(t.tanggal) }); } this.txRow(tl, t, this.isOwner()); });
  }

  /* ---------- Kas Kecil ---------- */
  scrKasKecil(c) {
    const own = this.isOwner();
    this.appBar(c, 'Kas Kecil (Laci)', (a) => {
      this.btn(a, 'Isi Kas', 'circle-arrow-down', () => this.formTransferKas('isi'), 'docu-btn is-primary-soft');
      this.btn(a, 'Setor', 'circle-arrow-up', () => this.formTransferKas('setor'));
      this.btn(a, 'Hitung Kas', 'calculator', () => this.formOpnameKas());
      if (own) this.btn(a, 'Plafon', 'sliders-horizontal', () => this.formAturKas());
    });
    const body = c.createDiv({ cls: 'docu-pad' }), K = this.s.kas;
    if (this.spin(body, K)) return;
    const hero = body.createDiv({ cls: 'docu-kas-hero' + (K.perCabang.some((x) => x.kurang) ? ' is-warn' : '') });
    const hl = hero.createDiv();
    hl.createDiv({ cls: 'docu-kas-label', text: K.perCabang.length > 1 ? 'Total Kas Kecil Semua Cabang' : 'Saldo Kas Kecil · Cabang ' + K.perCabang[0].cabang });
    hl.createDiv({ cls: 'docu-kas-val', text: this.money(K.total) });
    hl.createDiv({ cls: 'docu-kas-sub', text: 'Masuk hari ini ' + this.money(K.masukHariIni) + ' · Keluar hari ini ' + this.money(K.keluarHariIni) });
    const pct = Math.min(100, Math.round(K.total / Math.max(1, K.plafon) * 100));
    const hr = hero.createDiv({ cls: 'docu-kas-meter' });
    hr.createDiv({ cls: 'docu-kas-label', text: 'Terhadap plafon ' + this.money(K.plafon) });
    const bar = hr.createDiv({ cls: 'docu-bar is-light' }); bar.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + pct + '%' } });
    hr.createDiv({ cls: 'docu-kas-sub', text: pct + '% terisi' });
    if (K.perCabang.length > 1 || own) {
      const g = body.createDiv({ cls: 'docu-cab-cards' });
      K.perCabang.forEach((r) => {
        const k = g.createDiv({ cls: 'docu-cab-card' + (r.kurang ? ' is-warn' : '') });
        const h = k.createDiv({ cls: 'docu-cab-card-head' }); h.createSpan({ cls: 'docu-cab-name', text: 'Cabang ' + r.cabang });
        h.createSpan({ cls: 'docu-badge ' + (r.kurang ? 'is-red' : r.saldo > r.plafon ? 'is-orange' : 'is-green'), text: r.kurang ? 'Di bawah minimum' : r.saldo > r.plafon ? 'Melebihi plafon' : 'Normal' });
        k.createDiv({ cls: 'docu-cab-val', text: this.money(r.saldo) });
        const b2 = k.createDiv({ cls: 'docu-bar ' + (r.kurang ? 'is-red' : 'is-teal') }); b2.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.min(100, Math.round(r.saldo / Math.max(1, r.plafon) * 100)) + '%' } });
        const m = k.createDiv({ cls: 'docu-cab-meta' });
        [['Plafon', r.plafon], ['Minimum', r.minimum], ['Masuk hari ini', r.masukHariIni], ['Keluar hari ini', r.keluarHariIni]].forEach((x) => { const e = m.createDiv(); e.createSpan({ cls: 'docu-muted', text: x[0] }); e.createSpan({ text: this.hide() ? '••••' : rpPendek(x[1]) }); });
        if (r.saldo > r.plafon) k.createDiv({ cls: 'docu-cab-warn', text: 'Saran: setor ' + rp(r.saldo - r.plafon) + ' ke rekening' });
        else if (r.perluIsi && r.kurang) k.createDiv({ cls: 'docu-cab-warn', text: 'Saran: isi ' + rp(r.perluIsi) + ' sampai plafon' });
      });
    }
    body.createDiv({ cls: 'docu-section-title', text: 'Mutasi Kas Laci' });
    if (!K.mutasi.length) return this.empty(body, 'Belum ada mutasi kas laci.', 'piggy-bank');
    const l = body.createDiv({ cls: 'docu-list' });
    K.mutasi.slice(0, 120).forEach((m) => {
      const j = JENIS[m.jenis] || { icon: 'info', warna: 'gray', label: m.jenis };
      const r = l.createDiv({ cls: 'docu-list-item is-row' });
      ic(r.createDiv({ cls: 'docu-feed-ic is-' + j.warna }), j.icon);
      const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: j.label + ' · ' + m.ref }); t.createDiv({ cls: 'docu-muted', text: m.deskripsi + ' · ' + fmtYmd(m.tanggal) + ' ' + m.jam + ' · ' + m.namaUser + (K.perCabang.length > 1 ? ' · ' + m.cabang : '') });
      const rr = r.createDiv({ cls: 'docu-tx-right' }); rr.createDiv({ cls: 'docu-tx-amt ' + (m.jumlah >= 0 ? 'is-green' : 'is-red'), text: (m.jumlah >= 0 ? '+' : '−') + (this.hide() ? '••••' : rp(Math.abs(m.jumlah))) });
      if (K.perCabang.length === 1) rr.createDiv({ cls: 'docu-muted', text: 'saldo ' + (this.hide() ? '••••' : rp(m.saldo)) });
    });
  }
  formTransferKas(arah) {
    const isi = arah === 'isi';
    new FormModal(this.app, { title: isi ? 'Isi Kas Kecil (dari Rekening/Owner)' : 'Setor Kas Laci ke Rekening', icon: isi ? 'circle-arrow-down' : 'circle-arrow-up', submit: 'Simpan',
      intro: isi ? 'Menambah saldo kas laci tanpa dihitung sebagai omzet. Saldo rekening berkurang.' : 'Memindahkan uang laci ke rekening (bukan pengeluaran).',
      fields: this.fields([this.cabField(), { key: 'nominal', label: 'Nominal', type: 'money', required: true }, { key: 'keterangan', label: 'Keterangan', placeholder: isi ? 'mis. Modal kembalian pagi' : 'mis. Setor ke BRI' },
        { key: 'foto', label: 'Foto bukti (opsional)', type: 'file', full: true }]),
      onSubmit: async (v) => { const f = await this.p.siapkanFoto(v.foto); await this.p.api.write('transferKas', Object.assign({ cabang: v.cabang, arah: arah, nominal: v.nominal, keterangan: v.keterangan }, f), isi ? 'Isi kas kecil' : 'Setor kas'); new Notice('Kas kecil diperbarui'); this.refresh(); }
    }).open();
  }
  formOpnameKas() {
    const K = this.s.kas, own = this.isOwner();
    const pecahan = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];
    const m = new FormModal(this.app, { title: 'Hitung Kas Laci (Tutup Kasir)', icon: 'calculator', submit: 'Simpan Hasil Hitung',
      intro: 'Hitung uang fisik di laci per pecahan. Selisih dengan catatan sistem tercatat otomatis dan muncul di jejak audit.',
      fields: this.fields([this.cabField()]),
      extra: (el, mm) => {
        const tb = el.createDiv({ cls: 'docu-pecahan' }); mm.jumlah = {};
        const out = el.createDiv({ cls: 'docu-slip-prev' });
        const upd = () => {
          const cab = mm.vals.cabang || (own ? '' : this.s.data.user.cabang);
          const sis = K && K.perCabang ? (K.perCabang.find((x) => x.cabang === cab) || K.perCabang[0] || { saldo: 0 }).saldo : 0;
          const fis = pecahan.reduce((s, p) => s + p * (mm.jumlah[p] || 0), 0); mm.fisik = fis; out.empty();
          [['Uang fisik dihitung', rp(fis)], ['Saldo menurut sistem', rp(sis)]].forEach((x) => { const r = out.createDiv({ cls: 'docu-row' }); r.createSpan({ text: x[0] }); r.createSpan({ text: x[1] }); });
          const g = out.createDiv({ cls: 'docu-row is-grand' }); g.createSpan({ text: 'Selisih' }); g.createSpan({ text: fis - sis === 0 ? 'Cocok ✓' : (fis - sis > 0 ? '+' : '−') + rp(Math.abs(fis - sis)) });
        };
        pecahan.forEach((p) => { const r = tb.createDiv({ cls: 'docu-pecahan-row' }); r.createSpan({ text: rp(p) }); r.createSpan({ cls: 'docu-muted', text: '×' });
          const i = r.createEl('input', { type: 'number', attr: { min: '0', inputmode: 'numeric', placeholder: '0' } }); const sub = r.createSpan({ cls: 'docu-strong', text: rp(0) });
          i.oninput = () => { mm.jumlah[p] = Number(i.value) || 0; sub.setText(rp(p * mm.jumlah[p])); upd(); }; });
        mm.opt.onUpdate = upd; upd();
      },
      onSubmit: async (v, mm) => { const r = await this.p.api.call('opnameKas', { cabang: v.cabang, fisik: mm.fisik, rincian: mm.jumlah }); new Notice(r.selisih === 0 ? 'Kas cocok ✓' : 'Selisih ' + rp(r.selisih) + ' tercatat'); this.refresh(); }
    });
    m.open();
  }
  formAturKas() {
    new FormModal(this.app, { title: 'Plafon & Saldo Minimum Kas Kecil', icon: 'sliders-horizontal', submit: 'Simpan',
      intro: 'Plafon = saldo ideal kas laci. Saldo minimum = batas peringatan "perlu diisi".',
      fields: [{ key: 'cabang', label: 'Berlaku untuk', type: 'select', options: [['SEMUA', 'Semua cabang']].concat(this.s.data.cabangList.map((c) => [c, 'Cabang ' + c])) },
        { key: 'plafon', label: 'Plafon kas kecil', type: 'money', required: true, default: 2000000 }, { key: 'minimum', label: 'Saldo minimum', type: 'money', default: 300000 }],
      onSubmit: async (v) => { await this.p.api.call('aturKasKecil', v); new Notice('Plafon kas kecil disimpan'); this.refresh(); }
    }).open();
  }

  /* ---------- Pesanan ---------- */
  scrPesanan(c) {
    this.appBar(c, 'Pesanan (Pre-order)', (a) => this.btn(a, 'Pesanan Baru', 'plus', () => new KasirModal(this.app, this, { mode: 'pesanan' }).open(), 'docu-btn is-primary-soft'));
    const body = c.createDiv({ cls: 'docu-pad' }), tab = this.s.pesananTab || 'aktif';
    const tabs = body.createDiv({ cls: 'docu-tabs' });
    const akt = this.s.data.pesanan;
    [['aktif', 'Aktif (' + akt.length + ')'], ['Baru', 'Baru'], ['Disiapkan', 'Disiapkan'], ['Siap Diambil', 'Siap Diambil'], ['riwayat', 'Riwayat']].forEach((t) => {
      const n = ['Baru', 'Disiapkan', 'Siap Diambil'].indexOf(t[0]) >= 0 ? ' (' + akt.filter((x) => x.status === t[0]).length + ')' : '';
      const b = tabs.createEl('button', { cls: tab === t[0] ? 'is-active' : '', text: t[1] + n }); b.onclick = () => { this.s.pesananTab = t[0]; if (t[0] === 'riwayat') this.loadX('daftarPesanan', 'pesananRiwayat', { cabang: this.s.cabang, semua: true }); this.renderContent(); };
    });
    let list;
    if (tab === 'riwayat') { if (this.spin(body, this.s.pesananRiwayat)) return; list = this.s.pesananRiwayat.pesanan; }
    else list = (tab === 'aktif' ? akt : akt.filter((x) => x.status === tab)).slice().sort((a, b) => (a.jadwalAmbil > b.jadwalAmbil ? 1 : -1));
    if (!list.length) return this.empty(body, 'Belum ada pesanan di sini. Buat dari tombol "Pesanan Baru" atau Kasir → Pesanan.', 'clipboard-list');
    const g = body.createDiv({ cls: 'docu-card-list' });
    const next = { Baru: 'Disiapkan', Disiapkan: 'Siap Diambil' };
    list.forEach((x) => {
      const k = g.createDiv({ cls: 'docu-pi-card docu-ps-card is-' + x.status.replace(/\s/g, '').toLowerCase() + (x.terlambat ? ' is-late' : '') });
      const h = k.createDiv({ cls: 'docu-pi-head' });
      const t = h.createDiv(); t.createDiv({ cls: 'docu-strong', text: x.nama }); t.createDiv({ cls: 'docu-muted', text: x.id + ' · Cabang ' + x.cabang + ' · dicatat ' + x.namaUser });
      h.createSpan({ cls: 'docu-badge ' + ({ Baru: 'is-blue', Disiapkan: 'is-orange', 'Siap Diambil': 'is-green', Selesai: 'is-teal', Batal: 'is-red' }[x.status] || ''), text: x.status });
      k.createDiv({ cls: 'docu-pi-due' + (x.terlambat ? ' is-late' : ''), text: '🗓 Ambil/kirim: ' + fmtYmd(x.jadwalAmbil.slice(0, 10)) + ' ' + x.jadwalAmbil.slice(11, 16) + (x.terlambat ? ' · terlambat' : '') });
      const it = k.createDiv({ cls: 'docu-ps-items' }); x.items.forEach((l) => { const r = it.createDiv({ cls: 'docu-row' }); r.createSpan({ text: l.nama + ' × ' + l.qty }); r.createSpan({ text: rp(l.sub) }); });
      if (x.catatan) k.createDiv({ cls: 'docu-muted', text: '📝 ' + x.catatan });
      const nums = k.createDiv({ cls: 'docu-pi-nums' }); [['Total', x.total], ['DP', x.dp], ['Sisa', x.sisa]].forEach((y) => { const e = nums.createDiv(); e.createDiv({ cls: 'docu-muted', text: y[0] }); e.createDiv({ cls: 'docu-strong', text: this.money(y[1]) }); });
      const steps = k.createDiv({ cls: 'docu-steps' }); ['Baru', 'Disiapkan', 'Siap Diambil', 'Selesai'].forEach((s0, i) => { const idx = ['Baru', 'Disiapkan', 'Siap Diambil', 'Selesai'].indexOf(x.status); steps.createDiv({ cls: 'docu-step' + (i <= idx ? ' is-done' : '') + (x.status === 'Batal' ? ' is-cancel' : ''), text: s0 }); });
      const a = k.createDiv({ cls: 'docu-stok-act' });
      if (next[x.status]) this.btn(a, '→ ' + next[x.status], 'check', async () => { await this.p.api.call('ubahStatusPesanan', { id: x.id, status: next[x.status] }); new Notice('Status: ' + next[x.status]); this.refresh(); }, 'docu-btn is-small is-primary-soft');
      if (['Selesai', 'Batal'].indexOf(x.status) < 0) {
        this.btn(a, 'Selesaikan & Bayar', 'badge-check', () => this.formSelesaikanPesanan(x), 'docu-btn is-small is-primary');
        this.btn(a, 'Edit', 'pencil', () => new KasirModal(this.app, this, { edit: { jenis: 'pesanan', x: x } }).open(), 'docu-btn is-small');
        this.btn(a, '', 'printer', () => this.cetakPesanan(x), 'docu-btn is-small is-icon');
        if (x.wa) this.btn(a, '', 'message-circle', () => bukaWA(x.wa, 'Halo ' + x.nama + ', pesanan Anda di DocUsaha Cabang ' + x.cabang + (x.status === 'Siap Diambil' ? ' *sudah siap diambil*' : ' sedang kami proses') + '.\n' + x.items.map((l) => '• ' + l.nama + ' × ' + l.qty).join('\n') + '\nTotal ' + rp(x.total) + (x.dp ? ' · DP ' + rp(x.dp) + ' · Sisa ' + rp(x.sisa) : '') + '\nJadwal: ' + x.jadwalAmbil.replace('T', ' ') + '\nTerima kasih 🙏'), 'docu-btn is-small is-icon');
        this.btn(a, '', 'x', () => this.formBatalPesanan(x), 'docu-btn is-small is-icon');
      }
    });
  }
  formSelesaikanPesanan(x) {
    new FormModal(this.app, { title: 'Selesaikan Pesanan — ' + x.nama, icon: 'badge-check', submit: 'Selesaikan & Potong Stok',
      intro: 'Total ' + rp(x.total) + (x.dp ? ' · DP sudah dibayar ' + rp(x.dp) : '') + ' · Sisa dibayar sekarang ' + rp(x.sisa) + '. Stok barang dipotong saat ini.',
      fields: [{ key: 'metode', label: 'Pembayaran sisa', type: 'pills', full: true, options: ['Tunai', 'Transfer', 'QRIS', 'Kredit'] },
        { key: 'termin', label: 'Dicicil', type: 'select', options: [['1', 'Sekali bayar'], ['2', '2x'], ['3', '3x'], ['4', '4x'], ['6', '6x']], show: (v) => v.metode === 'Kredit' },
        { key: 'interval', label: 'Jarak cicilan', type: 'select', options: [['mingguan', 'Mingguan'], ['2mingguan', '2 minggu'], ['bulanan', 'Bulanan']], show: (v) => v.metode === 'Kredit' && Number(v.termin) > 1 },
        { key: 'foto', label: 'Foto bukti pembayaran', type: 'file', full: true }],
      onSubmit: async (v, modal) => {
        const f = await this.p.siapkanFoto(v.foto);
        const kirim = async (ambil) => {
          const r = await this.p.api.call('selesaikanPesanan', Object.assign({ id: x.id, metode: v.metode, jatuhTempo: '', termin: Number(v.termin) || 1, interval: v.interval, ambilStokPesanan: ambil }, f));
          new Notice('Pesanan selesai ✅'); this.showNota(r.transaksi); this.refresh();
        };
        try { await kirim(false); }
        catch (e) {
          if (e.code !== 'STOK_DIPESAN') throw e;
          new ConfirmModal(this.app, 'Pakai stok yang dipesan pelanggan lain?', e.message, 'Tetap Selesaikan', async () => { await kirim(true); modal.close(); }).open();
          return false;
        }
      }
    }).open();
  }
  formBatalPesanan(x) {
    new FormModal(this.app, { title: 'Batalkan Pesanan — ' + x.nama, icon: 'x', submit: 'Batalkan Pesanan',
      fields: [{ key: 'alasan', label: 'Alasan', required: true, full: true }].concat(x.dp ? [{ key: 'kembali', label: 'DP ' + rp(x.dp), type: 'pills', options: [['ya', 'Dikembalikan ke pemesan'], ['tidak', 'Hangus / tidak dikembalikan']], full: true },
        { key: 'sumber', label: 'Dikembalikan dari', type: 'select', options: SUMBER, show: (v) => v.kembali === 'ya' }] : []),
      onSubmit: async (v) => { await this.p.api.call('batalPesanan', { id: x.id, alasan: v.alasan, kembalikanDp: v.kembali === 'ya', sumber: v.sumber }); new Notice('Pesanan dibatalkan'); this.refresh(); }
    }).open();
  }

  /* ---------- Barang Rusak ---------- */
  scrRusak(c) {
    const own = this.isOwner();
    this.appBar(c, 'Barang Rusak', (a) => this.btn(a, 'Catat Barang Rusak', 'plus', () => this.formRusak(), 'docu-btn is-primary-soft'));
    const body = c.createDiv({ cls: 'docu-pad' }), R = this.s.rusak;
    const fl = body.createDiv({ cls: 'docu-filters' });
    const bi = fl.createEl('input', { type: 'month', cls: 'docu-input' }); bi.value = this.s.rusakBulan || waktu(this.off()).ymd.slice(0, 7);
    bi.onchange = () => { this.s.rusakBulan = bi.value; this.reloadScreen(); };
    if (this.spin(body, R)) return;
    this.statRow(body, [['Jumlah rusak', angka(R.qty) + ' unit', 'red', 'package-x', R.transaksi.length + ' kejadian'], own ? ['Kerugian (nilai HPP)', this.money(R.kerugian), 'red', 'trending-down', 'Mengurangi laba bersih'] : null,
      ['Penyebab terbanyak', Object.keys(R.perSebab).sort((a, b) => R.perSebab[b] - R.perSebab[a])[0] || '-', 'orange', 'info']].filter(Boolean), true);
    if (!R.transaksi.length) return this.empty(body, 'Tidak ada barang rusak di bulan ini. 👍', 'badge-check');
    const row = body.createDiv({ cls: 'docu-two-col' });
    const p1 = row.createDiv({ cls: 'docu-panel' }); p1.createDiv({ cls: 'docu-panel-title', text: 'Per barang' });
    const tb = p1.createDiv({ cls: 'docu-table-wrap' }).createEl('table', { cls: 'docu-table' });
    const h = tb.createEl('tr'); ['Barang', 'Qty'].concat(own ? ['Kerugian'] : []).forEach((x) => h.createEl('th', { text: x }));
    R.perBarang.forEach((x) => { const tr = tb.createEl('tr'); tr.createEl('td', { text: x.nama }); tr.createEl('td', { text: angka(x.qty) }); if (own) tr.createEl('td', { text: this.money(x.rugi) }); });
    const p2 = row.createDiv({ cls: 'docu-panel' }); p2.createDiv({ cls: 'docu-panel-title', text: 'Per penyebab' });
    const mx = Math.max.apply(null, Object.values(R.perSebab).concat([1]));
    Object.keys(R.perSebab).forEach((k) => { const r = p2.createDiv({ cls: 'docu-hbar' }); const t = r.createDiv({ cls: 'docu-row' }); t.createSpan({ text: k }); t.createSpan({ cls: 'docu-strong', text: angka(R.perSebab[k]) }); const b = r.createDiv({ cls: 'docu-bar is-red' }); b.createDiv({ cls: 'docu-bar-fill', attr: { style: 'width:' + Math.round(R.perSebab[k] / mx * 100) + '%' } }); });
    body.createDiv({ cls: 'docu-section-title', text: 'Catatan' });
    const tl = body.createDiv({ cls: 'docu-tx-list' }); R.transaksi.forEach((t) => this.txRow(tl, t, own));
  }
  formRusak(b) {
    const d = this.s.data, cabDefault = b ? b.cabang : (this.s.cabang !== 'SEMUA' ? this.s.cabang : d.cabangList[0]);
    new FormModal(this.app, { title: 'Catat Barang Rusak', icon: 'package-x', submit: 'Simpan & Kurangi Stok', values: { cabang: cabDefault, sku: b ? b.sku : '' },
      intro: 'Stok berkurang dan nilai kerugian (HPP) tercatat untuk laporan Owner.',
      fields: this.fields([this.cabField(), { key: 'sku', label: 'Barang', type: 'select', full: true, required: true, options: (m) => d.barang.filter((x) => x.cabang === (m.vals.cabang || cabDefault)).map((x) => [x.sku, x.nama + (x.ukuran ? ' (' + x.ukuran + ')' : '') + ' — stok ' + x.stok]) },
        { key: 'qty', label: 'Jumlah rusak', type: 'number', required: true }, { key: 'penyebab', label: 'Penyebab', type: 'pills', grid: true, full: true, options: d.penyebabRusak || ['Lainnya'] },
        { key: 'keterangan', label: 'Keterangan', full: true, placeholder: 'mis. sudut retak saat diturunkan dari truk' }, { key: 'foto', label: 'Foto barang rusak', type: 'file', full: true }]),
      onSubmit: async (v) => { const f = await this.p.siapkanFoto(v.foto); const r = await this.p.api.write('barangRusak', Object.assign({ cabang: v.cabang, sku: v.sku, qty: v.qty, penyebab: v.penyebab, keterangan: v.keterangan }, f), 'Barang rusak'); if (r && r.barang) new Notice('Tercatat. Stok ' + r.barang.nama + ' → ' + r.barang.stok); this.refresh(); }
    }).open();
  }

  /* ---------- Saran Kulakan ---------- */
  scrKulakan(c) {
    const own = this.isOwner(), K = this.s.kulakan;
    this.appBar(c, 'Saran Kulakan Otomatis', (a) => { this.btn(a, 'Kirim WA', 'send', () => this.daftarBelanja('wa')); this.btn(a, 'Simpan Daftar', 'file-text', () => this.daftarBelanja('note'), 'docu-btn is-primary-soft'); });
    const body = c.createDiv({ cls: 'docu-pad' });
    const fl = body.createDiv({ cls: 'docu-filters' });
    const sel = (label, key, opts, def) => { const w = fl.createDiv({ cls: 'docu-inline' }); w.createSpan({ cls: 'docu-muted', text: label }); const s2 = w.createEl('select', { cls: 'dropdown' }); opts.forEach((o) => { const e = s2.createEl('option', { text: o[1] }); e.value = o[0]; }); s2.value = String(this.s[key] || def); s2.onchange = () => { this.s[key] = Number(s2.value); this.reloadScreen(); }; };
    sel('Rata-rata penjualan', 'kulakanHari', [['7', '7 hari terakhir'], ['14', '14 hari terakhir'], ['30', '30 hari terakhir']], 14);
    sel('Stok cukup untuk', 'kulakanCover', [['7', '7 hari'], ['14', '14 hari'], ['30', '30 hari']], 14);
    const tg = fl.createEl('label', { cls: 'docu-check' }); const cb = tg.createEl('input', { type: 'checkbox' }); cb.checked = !!this.s.kulakanSemua; tg.createSpan({ text: 'Tampilkan semua barang' });
    cb.onchange = () => { this.s.kulakanSemua = cb.checked; this.reloadScreen(); };
    if (this.spin(body, K)) return;
    body.createDiv({ cls: 'docu-form-intro', text: 'Saran = target stok − stok sekarang + barang yang sudah dipesan. Target = yang terbesar antara batas aman barang dan rata-rata penjualan × ' + K.cover + ' hari.' });
    const perlu = K.list.filter((x) => x.saran > 0);
    if (!this.s.kulakanPilih) this.s.kulakanPilih = {};
    const pilih = this.s.kulakanPilih;
    perlu.forEach((x) => { const k = x.cabang + '|' + x.sku; if (pilih[k] === undefined) pilih[k] = { on: x.urgensi !== 'aman', qty: x.saran }; });
    this.statRow(body, [['Perlu kulakan', perlu.length + ' barang', 'orange', 'lightbulb'], ['Habis / kritis', String(perlu.filter((x) => x.urgensi === 'habis' || x.urgensi === 'kritis').length), 'red', 'triangle-alert'],
      own ? ['Estimasi biaya', this.money(K.totalBiaya), 'blue', 'wallet', 'Berdasarkan HPP terakhir'] : null].filter(Boolean), true);
    if (!K.list.length) return this.empty(body, 'Semua stok masih aman untuk periode ini. 👍', 'badge-check');
    const wrap = body.createDiv({ cls: 'docu-table-wrap docu-panel' });
    const tb = wrap.createEl('table', { cls: 'docu-table' });
    const hr = tb.createEl('tr'); ['', 'Barang', 'Stok', 'Terjual/hari', 'Habis dalam', 'Target', 'Saran beli', 'Status'].concat(own ? ['Biaya'] : []).concat(['']).forEach((x) => hr.createEl('th', { text: x }));
    K.list.forEach((x) => {
      const key = x.cabang + '|' + x.sku, ps = pilih[key] || { on: false, qty: x.saran };
      const tr = tb.createEl('tr', { cls: 'is-' + x.urgensi });
      const td0 = tr.createEl('td'); if (x.saran > 0) { const ch = td0.createEl('input', { type: 'checkbox' }); ch.checked = ps.on; ch.onchange = () => { ps.on = ch.checked; pilih[key] = ps; }; }
      const tdn = tr.createEl('td'); tdn.createDiv({ cls: 'docu-strong', text: x.nama }); tdn.createDiv({ cls: 'docu-muted', text: (x.ukuran || '') + (this.s.cabang === 'SEMUA' ? ' · ' + x.cabang : '') });
      tr.createEl('td', { text: angka(x.stok) + (x.dipesan ? ' (−' + x.dipesan + ' dipesan)' : '') });
      tr.createEl('td', { text: String(x.rataHarian).replace('.', ',') });
      tr.createEl('td', { text: x.sisaHari === null ? '—' : x.sisaHari <= 0 ? 'sudah habis' : String(x.sisaHari).replace('.', ',') + ' hari' });
      tr.createEl('td', { text: angka(x.target) });
      const tdq = tr.createEl('td');
      if (x.saran > 0) { const qi = tdq.createEl('input', { type: 'number', cls: 'docu-qty-in', attr: { min: '0' } }); qi.value = ps.qty; qi.oninput = () => { ps.qty = Number(qi.value) || 0; pilih[key] = ps; }; tdq.createSpan({ cls: 'docu-muted', text: ' ' + x.satuan }); } else tdq.setText('—');
      tr.createEl('td').createSpan({ cls: 'docu-badge ' + { habis: 'is-red', kritis: 'is-red', segera: 'is-orange', aman: 'is-green' }[x.urgensi], text: { habis: 'Habis', kritis: '≤3 hari', segera: 'Segera', aman: 'Aman' }[x.urgensi] });
      if (own) tr.createEl('td', { text: x.biaya ? this.money(x.biaya) : '—' });
      const ta = tr.createEl('td'); if (x.saran > 0) this.btn(ta, '', 'package-plus', () => this.formBarangMasuk(this.s.data.barang.find((b) => b.sku === x.sku && b.cabang === x.cabang)), 'docu-icon-btn');
    });
  }
  daftarBelanja(mode) {
    const K = this.s.kulakan; if (!K || !K.list) return;
    const pilih = this.s.kulakanPilih || {};
    const items = K.list.filter((x) => { const p = pilih[x.cabang + '|' + x.sku]; return p && p.on && p.qty > 0; });
    if (!items.length) return new Notice('Centang barang yang ingin dibeli terlebih dahulu.');
    const per = {}; items.forEach((x) => { (per[x.cabang] = per[x.cabang] || []).push(x); });
    const L = ['*Daftar Belanja / PO DocUsaha*', fmtYmd(waktu(this.off()).ymd), ''];
    Object.keys(per).forEach((c) => { L.push('*Cabang ' + c + '*'); per[c].forEach((x, i) => L.push((i + 1) + '. ' + x.nama + (x.ukuran ? ' (' + x.ukuran + ')' : '') + ' — ' + pilih[x.cabang + '|' + x.sku].qty + ' ' + x.satuan)); L.push(''); });
    L.push('Mohon konfirmasi harga & jadwal kirim. Terima kasih.');
    const teks = L.join('\n');
    if (mode === 'wa') bukaWA('', teks);
    else this.p.tulisFile('Kulakan', 'Daftar Belanja ' + waktu(this.off()).ymd + '.md', teks.replace(/\*/g, '**')).then((p) => new Notice('Tersimpan: ' + p));
  }

  /* ---------- Scan Laporan AI ---------- */
  scrScan(c) {
    const own = this.isOwner(), S = this.s.scan || (this.s.scan = { foto: null, hasil: null, loading: false, simpan: null });
    this.appBar(c, 'Scan Laporan Harian (AI)', (a) => { if (own) this.btn(a, 'Pengaturan AI', 'settings', () => this.formAI()); if (S.hasil || S.simpan) this.btn(a, 'Scan baru', 'refresh-cw', () => { this.s.scan = null; this.renderContent(); }); });
    const body = c.createDiv({ cls: 'docu-pad' });
    if (own && this.s.aiCfg && !this.s.aiCfg.err && !this.s.aiCfg.kunciTersimpan && !this.s.aiCfg.demo) { const al = body.createDiv({ cls: 'docu-alert is-warn' }); ic(al.createSpan(), 'triangle-alert'); al.createSpan({ text: 'API key AI belum diisi. Klik "Pengaturan AI" (Gemini dari Google AI Studio, atau Claude).' }); al.onclick = () => this.formAI(); }
    if (S.simpan) {
      const ok = S.simpan.hasil.filter((h) => h.ok).length;
      const box = body.createDiv({ cls: 'docu-panel' }); box.createDiv({ cls: 'docu-panel-title', text: '✅ ' + ok + ' transaksi masuk ke beranda cabang (tanggal ' + fmtYmd(S.simpan.tanggal) + ')' });
      S.simpan.hasil.forEach((h) => { const r = box.createDiv({ cls: 'docu-row docu-scan-res ' + (h.ok ? 'is-ok' : 'is-fail') }); r.createSpan({ text: (h.ok ? '✓ ' : '✗ ') + h.jenis + ' · ' + h.ket }); r.createSpan({ text: h.ok ? (h.nominal != null ? rp(h.nominal) : '') : h.pesan }); });
      this.btn(body, 'Lihat Beranda', 'home', () => this.go('beranda'), 'docu-btn-primary');
      return;
    }
    if (!S.hasil) {
      const card = body.createDiv({ cls: 'docu-scan-card' });
      const il = card.createDiv({ cls: 'docu-scan-ill' }); ic(il, 'scan-line');
      card.createDiv({ cls: 'docu-login-title', text: 'Foto laporan harian → otomatis jadi transaksi' });
      card.createDiv({ cls: 'docu-muted', text: 'Bisa buku stok (baris KELUAR), nota, atau catatan kas tulisan tangan. AI membaca penjualan, pengeluaran, dan barang masuk, lalu Anda periksa dulu sebelum disimpan ke beranda cabang.' });
      if (own) { const f = card.createDiv({ cls: 'docu-field' }); f.createEl('label', { text: 'Cabang laporan' }); const sl = f.createEl('select', { cls: 'dropdown' }); this.s.data.cabangList.forEach((x) => { const o = sl.createEl('option', { text: 'Cabang ' + x }); o.value = x; }); S.cabang = S.cabang || (this.s.cabang !== 'SEMUA' ? this.s.cabang : this.s.data.cabangList[0]); sl.value = S.cabang; sl.onchange = () => { S.cabang = sl.value; }; }
      fotoPicker(card, 'Foto laporan', (img) => { S.foto = img; }, { value: S.foto, placeholder: 'Ambil foto laporan / pilih dari galeri', maks: 1800 });
      const err = card.createDiv({ cls: 'docu-form-err', text: S.err || '' });
      const b = card.createEl('button', { cls: 'docu-btn-primary is-block' }); ic(b.createSpan({ cls: 'docu-btn-ic' }), 'sparkles'); b.createSpan({ text: S.loading ? 'AI sedang membaca laporan…' : 'Baca dengan AI' }); b.disabled = !!S.loading;
      b.onclick = async () => {
        if (!S.foto) { err.setText('Ambil / pilih foto laporan dulu.'); return; }
        S.loading = true; S.err = ''; this.renderContent();
        try { S.hasil = await this.p.api.call('scanLaporan', { cabang: own ? S.cabang : this.s.data.user.cabang, foto: { name: S.foto.name, mime: S.foto.mime, data: S.foto.data } }); }
        catch (e) { S.err = e.message; }
        S.loading = false; this.renderContent();
      };
      return;
    }
    const H = S.hasil, barang = this.s.data.barang.filter((x) => x.cabang === H.cabang || this.s.cabang === H.cabang);
    const head = body.createDiv({ cls: 'docu-filters' });
    head.createDiv({ cls: 'docu-strong', text: 'Periksa hasil AI · Cabang ' + H.cabang + (H.provider === 'demo' ? ' · (contoh mode demo)' : '') });
    const ti = head.createEl('input', { type: 'date', cls: 'docu-input' }); ti.value = H.tanggal; ti.onchange = () => { H.tanggal = ti.value; };
    if (H.catatan) { const al = body.createDiv({ cls: 'docu-alert is-info' }); ic(al.createSpan(), 'info'); al.createSpan({ text: 'Catatan AI: ' + H.catatan }); }
    const optsBarang = (sel, val) => { const o0 = sel.createEl('option', { text: '— pilih barang —' }); o0.value = ''; barang.forEach((b) => { const o = sel.createEl('option', { text: b.nama + (b.ukuran ? ' (' + b.ukuran + ')' : '') }); o.value = b.sku; }); sel.value = val || ''; };
    const harga = (sku, tier) => { const b = barang.find((x) => x.sku === sku); return b ? (tier === 'Grosir' ? b.hargaGrosir : b.hargaEceran) : 0; };
    const totalEl = createDiv({ cls: 'docu-cart-total' });
    const hitung = () => {
      let tj = 0, tp = 0;
      H.penjualan.forEach((e) => { if (e.off) return; e.items.forEach((i) => { if (!i.off && i.sku) tj += (i.harga != null ? i.harga : harga(i.sku, i.tier)) * (Number(i.qty) || 0); }); });
      H.pengeluaran.forEach((e) => { if (!e.off) tp += Number(e.nominal) || 0; });
      totalEl.empty();
      const r = (a, b, c2) => { const x = totalEl.createDiv({ cls: 'docu-row' + (c2 ? ' ' + c2 : '') }); x.createSpan({ text: a }); x.createSpan({ text: b }); };
      r('Total penjualan (dihitung)', rp(tj) + (H.totalAI.penjualan ? ' · AI: ' + rp(H.totalAI.penjualan) : ''));
      r('Total pengeluaran', rp(tp) + (H.totalAI.pengeluaran ? ' · AI: ' + rp(H.totalAI.pengeluaran) : ''));
      r('Bersih', rp(tj - tp), 'is-grand');
    };
    body.createDiv({ cls: 'docu-section-title', text: 'Penjualan (' + H.penjualan.length + ')' });
    if (!H.penjualan.length) body.createDiv({ cls: 'docu-muted', text: 'Tidak ada penjualan terbaca.' });
    H.penjualan.forEach((e) => {
      const card = body.createDiv({ cls: 'docu-panel docu-scan-entry' + (e.off ? ' is-off' : '') });
      const hh = card.createDiv({ cls: 'docu-filters' });
      const on = hh.createEl('input', { type: 'checkbox' }); on.checked = !e.off; on.onchange = () => { e.off = !on.checked; card.toggleClass('is-off', !!e.off); hitung(); };
      const pi = hh.createEl('input', { type: 'text', cls: 'docu-input', attr: { placeholder: 'Nama pemesan (opsional)' } }); pi.value = e.pemesan; pi.oninput = () => { e.pemesan = pi.value; };
      const ms = hh.createEl('select', { cls: 'dropdown' }); ['Tunai', 'Transfer', 'QRIS', 'Kredit'].forEach((m) => { const o = ms.createEl('option', { text: m }); o.value = m; }); ms.value = e.metode; ms.onchange = () => { e.metode = ms.value; };
      e.items.forEach((it) => {
        it.tier = it.tier || 'Eceran';
        const r = card.createDiv({ cls: 'docu-scan-line' + (it.sku ? '' : ' is-unmatched') });
        const ch = r.createEl('input', { type: 'checkbox' }); ch.checked = !it.off; ch.onchange = () => { it.off = !ch.checked; hitung(); };
        const nm = r.createDiv({ cls: 'docu-scan-ai' }); nm.createDiv({ cls: 'docu-muted', text: 'AI: "' + it.namaAI + '"' }); nm.createSpan({ cls: 'docu-badge ' + (it.skor >= 0.9 ? 'is-green' : it.skor >= 0.6 ? 'is-orange' : 'is-red'), text: it.sku ? 'cocok ' + Math.round(it.skor * 100) + '%' : 'pilih manual' });
        const sel = r.createEl('select', { cls: 'dropdown' }); optsBarang(sel, it.sku); sel.onchange = () => { it.sku = sel.value; r.toggleClass('is-unmatched', !it.sku); hitung(); };
        const qi = r.createEl('input', { type: 'number', cls: 'docu-qty-in', attr: { min: '0' } }); qi.value = it.qty; qi.oninput = () => { it.qty = Number(qi.value) || 0; hitung(); };
        const hw = r.createDiv({ cls: 'docu-money' }); hw.createSpan({ text: '@' }); const hi = hw.createEl('input', { type: 'text', attr: { inputmode: 'numeric', placeholder: 'harga katalog' } }); hi.value = it.harga != null ? angka(it.harga) : '';
        hi.oninput = () => { const n = parseAngka(hi.value); it.harga = hi.value.trim() ? n : null; hi.value = hi.value.trim() ? angka(n) : ''; hitung(); };
      });
    });
    body.createDiv({ cls: 'docu-section-title', text: 'Pengeluaran (' + H.pengeluaran.length + ')' });
    const pl = body.createDiv({ cls: 'docu-panel' });
    if (!H.pengeluaran.length) pl.createDiv({ cls: 'docu-muted', text: 'Tidak ada pengeluaran terbaca.' });
    H.pengeluaran.forEach((e) => {
      const r = pl.createDiv({ cls: 'docu-scan-line' });
      const ch = r.createEl('input', { type: 'checkbox' }); ch.checked = !e.off; ch.onchange = () => { e.off = !ch.checked; hitung(); };
      const ks = r.createEl('select', { cls: 'dropdown' }); this.s.data.kategoriPengeluaran.forEach((k) => { const o = ks.createEl('option', { text: k }); o.value = k; }); ks.value = e.kategori; ks.onchange = () => { e.kategori = ks.value; };
      const ki = r.createEl('input', { type: 'text', cls: 'docu-input' }); ki.value = e.keterangan; ki.oninput = () => { e.keterangan = ki.value; };
      const hw = r.createDiv({ cls: 'docu-money' }); hw.createSpan({ text: 'Rp' }); const ni = hw.createEl('input', { type: 'text', attr: { inputmode: 'numeric' } }); ni.value = angka(e.nominal); ni.oninput = () => { e.nominal = parseAngka(ni.value); ni.value = angka(e.nominal); hitung(); };
    });
    if (H.barangMasuk.length) {
      body.createDiv({ cls: 'docu-section-title', text: 'Barang Masuk (' + H.barangMasuk.length + ')' });
      const bl = body.createDiv({ cls: 'docu-panel' });
      H.barangMasuk.forEach((it) => {
        const r = bl.createDiv({ cls: 'docu-scan-line' + (it.sku ? '' : ' is-unmatched') });
        const ch = r.createEl('input', { type: 'checkbox' }); ch.checked = !it.off; ch.onchange = () => { it.off = !ch.checked; };
        r.createDiv({ cls: 'docu-scan-ai docu-muted', text: 'AI: "' + it.namaAI + '"' + (it.supplier ? ' · ' + it.supplier : '') });
        const sel = r.createEl('select', { cls: 'dropdown' }); optsBarang(sel, it.sku); sel.onchange = () => { it.sku = sel.value; };
        const qi = r.createEl('input', { type: 'number', cls: 'docu-qty-in' }); qi.value = it.qty; qi.oninput = () => { it.qty = Number(qi.value) || 0; };
      });
    }
    body.appendChild(totalEl); hitung();
    if (H.foto) { const f = body.createDiv({ cls: 'docu-muted' }); f.setText('📷 Foto laporan tersimpan sebagai bukti. '); const a = f.createEl('a', { text: 'Buka' }); a.onclick = () => this.bukaFoto(H.foto); }
    const err = body.createDiv({ cls: 'docu-form-err' });
    const sb = body.createEl('button', { cls: 'docu-btn-primary is-block' }); ic(sb.createSpan({ cls: 'docu-btn-ic' }), 'check'); sb.createSpan({ text: 'Simpan ke Beranda Cabang ' + H.cabang });
    sb.onclick = async () => {
      const unm = H.penjualan.filter((e) => !e.off).some((e) => e.items.some((i) => !i.off && !i.sku));
      if (unm) { err.setText('Ada barang yang belum dicocokkan. Pilih barangnya atau hapus centangnya.'); return; }
      sb.disabled = true;
      try {
        const r = await this.p.api.call('simpanScan', { cabang: H.cabang, tanggal: H.tanggal, foto: H.foto,
          penjualan: H.penjualan.filter((e) => !e.off).map((e) => ({ pemesan: e.pemesan, metode: e.metode, items: e.items.filter((i) => !i.off) })),
          pengeluaran: H.pengeluaran.filter((e) => !e.off), barangMasuk: H.barangMasuk.filter((e) => !e.off && e.sku), uangMasuk: H.uangMasuk });
        S.simpan = r; S.hasil = null; this.refresh(); this.renderContent();
      } catch (e) { err.setText(e.message); sb.disabled = false; }
    };
  }
  formAI() {
    const A = this.s.aiCfg || {};
    new FormModal(this.app, { title: 'Pengaturan AI Pembaca Laporan', icon: 'sparkles', submit: 'Simpan', values: { provider: A.provider || 'gemini', model: A.model || '' },
      intro: 'API key disimpan aman di server (Script Properties), tidak di Google Sheet dan tidak di HP. ' + (A.kunciTersimpan ? 'Status: API key sudah tersimpan ✓' : 'Status: API key belum diisi.'),
      fields: [{ key: 'provider', label: 'Penyedia AI', type: 'pills', full: true, options: [['gemini', 'Google Gemini'], ['anthropic', 'Claude (Anthropic)']] },
        { key: 'apiKey', label: 'API key' + (A.kunciTersimpan ? ' (kosongkan jika tidak diganti)' : ''), type: 'password', full: true, hint: 'Gemini: buat di aistudio.google.com → Get API key. Claude: console.anthropic.com → API Keys.' },
        { key: 'model', label: 'Model (opsional)', full: true, placeholder: 'kosong = bawaan (gemini-3.6-flash / claude-sonnet-5-5)' }],
      onSubmit: async (v) => { this.s.aiCfg = await this.p.api.call('saveAI', v); new Notice('Pengaturan AI disimpan'); this.renderContent(); }
    }).open();
  }

  /* ---------- Batas Stok (Owner) ---------- */
  scrBatas(c) {
    const semua = this.s.cabang === 'SEMUA';
    const edits = this.s.batasEdit || (this.s.batasEdit = {});
    this.appBar(c, 'Batas Stok per Barang', (a) => this.btn(a, 'Simpan Perubahan', 'check', async () => {
      const items = Object.keys(edits).map((sku) => Object.assign({ sku: sku }, edits[sku]));
      if (!items.length) return new Notice('Belum ada perubahan.');
      try { const r = await this.p.api.call('saveBatasStok', { cabang: semua ? 'SEMUA' : this.s.cabang, items: items }); this.s.batasEdit = {}; new Notice(r.diubah + ' baris barang diperbarui'); this.refresh(); }
      catch (e) { new Notice(e.message, 6000); }
    }, 'docu-btn is-primary'));
    const body = c.createDiv({ cls: 'docu-pad' });
    body.createDiv({ cls: 'docu-form-intro', text: (semua ? 'Mode "Semua Cabang": perubahan diterapkan ke keempat cabang sekaligus. Pilih cabang di menu kiri untuk mengatur per cabang.' : 'Mengatur batas untuk Cabang ' + this.s.cabang + ' saja.') +
      ' Status: Habis (0) · Menipis (≤ batas menipis) · Cukup (di antara) · Aman (≥ batas aman).' });
    const quick = body.createDiv({ cls: 'docu-filters docu-panel' });
    quick.createSpan({ cls: 'docu-strong', text: 'Isi cepat:' });
    const qk = quick.createEl('select', { cls: 'dropdown' }); ['Gabus', 'Lembaran', 'Semua'].forEach((k) => { const o = qk.createEl('option', { text: k }); o.value = k; });
    const qm = quick.createEl('input', { type: 'number', cls: 'docu-qty-in', attr: { placeholder: 'menipis' } });
    const qa = quick.createEl('input', { type: 'number', cls: 'docu-qty-in', attr: { placeholder: 'aman' } });
    const seen = {}, list = this.s.data.barang.filter((b) => { if (seen[b.sku]) return false; seen[b.sku] = 1; return true; });
    this.btn(quick, 'Terapkan', 'check', () => { list.forEach((b) => { if (qk.value !== 'Semua' && b.kategori !== qk.value) return; edits[b.sku] = { minStok: qm.value !== '' ? Number(qm.value) : b.minStok, batasAman: qa.value !== '' ? Number(qa.value) : b.batasAman }; }); this.renderContent(); }, 'docu-btn is-small');
    const wrap = body.createDiv({ cls: 'docu-panel docu-table-wrap' });
    const tb = wrap.createEl('table', { cls: 'docu-table' });
    const h = tb.createEl('tr'); ['Barang', 'Kategori', semua ? 'Stok (contoh: ' + (list[0] && list[0].cabang) + ')' : 'Stok sekarang', 'Batas menipis ≤', 'Batas aman ≥', 'Status'].forEach((x) => h.createEl('th', { text: x }));
    list.forEach((b) => {
      const e = edits[b.sku] || { minStok: b.minStok, batasAman: b.batasAman };
      const tr = tb.createEl('tr', { cls: edits[b.sku] ? 'is-edited' : '' });
      const n = tr.createEl('td'); n.createDiv({ cls: 'docu-strong', text: b.nama }); if (b.ukuran) n.createDiv({ cls: 'docu-muted', text: b.ukuran });
      tr.createEl('td', { text: b.kategori }); tr.createEl('td', { text: angka(b.stok) + ' ' + b.satuan });
      const stEl = createSpan();
      const status = () => { const s0 = b.stok <= 0 ? 'habis' : b.stok <= e.minStok ? 'menipis' : e.batasAman && b.stok < e.batasAman ? 'cukup' : 'aman'; stEl.className = 'docu-status is-' + s0; stEl.textContent = { aman: 'Aman', cukup: 'Cukup', menipis: 'Menipis', habis: 'Habis' }[s0]; };
      [['minStok', 'is-yellow'], ['batasAman', 'is-green']].forEach((f) => { const td = tr.createEl('td'); const i = td.createEl('input', { type: 'number', cls: 'docu-qty-in ' + f[1], attr: { min: '0' } }); i.value = e[f[0]] || 0; i.oninput = () => { e[f[0]] = Number(i.value) || 0; edits[b.sku] = e; tr.addClass('is-edited'); status(); }; });
      tr.createEl('td').appendChild(stEl); status();
    });
  }

  /* ---------- Notifikasi WA (Owner) ---------- */
  scrNotifikasi(c) {
    this.appBar(c, 'Notifikasi WhatsApp Owner');
    const body = c.createDiv({ cls: 'docu-pad' }), C = this.s.notifCfg;
    if (this.spin(body, C)) return;
    const f = Object.assign({}, C);
    const panel = body.createDiv({ cls: 'docu-panel' });
    const row = (label, desc, ctl) => { const r = panel.createDiv({ cls: 'docu-set-row' }); const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: label }); if (desc) t.createDiv({ cls: 'docu-muted', text: desc }); ctl(r.createDiv({ cls: 'docu-set-ctl' })); };
    const toggle = (el, key) => { const t = el.createDiv({ cls: 'docu-toggle' + (f[key] ? ' is-on' : '') }); t.onclick = () => { f[key] = !f[key]; t.toggleClass('is-on', f[key]); }; };
    row('Aktifkan notifikasi WA', C.gatewayTersedia ? 'Pesan dikirim otomatis ke WhatsApp Owner lewat gateway.' : 'Mode demo: pesan hanya dicatat di log di bawah, tidak dikirim.', (el) => toggle(el, 'aktif'));
    row('Gateway', 'Fonnte (berbayar/bertingkat, mudah) atau CallMeBot (gratis, untuk nomor sendiri).', (el) => { const s2 = el.createEl('select', { cls: 'dropdown' }); [['fonnte', 'Fonnte'], ['callmebot', 'CallMeBot']].forEach((o) => { const e = s2.createEl('option', { text: o[1] }); e.value = o[0]; }); s2.value = f.provider; s2.onchange = () => { f.provider = s2.value; }; });
    row('Nomor WA Owner', 'Nomor yang menerima notifikasi.', (el) => { const i = el.createEl('input', { type: 'tel', cls: 'docu-input', attr: { placeholder: '08xxxxxxxxxx' } }); i.value = f.nomor || ''; i.oninput = () => { f.nomor = i.value; }; });
    row('Token / API key gateway', C.tokenTersimpan ? 'Tersimpan aman di server ✓ (isi hanya jika ingin mengganti)' : 'Fonnte: menu Device → Token. CallMeBot: apikey dari pesan aktivasi.', (el) => { const i = el.createEl('input', { type: 'password', cls: 'docu-input', attr: { placeholder: C.tokenTersimpan ? '•••••••• tersimpan' : 'tempel token' } }); i.oninput = () => { f.token = i.value; }; });
    panel.createDiv({ cls: 'docu-panel-title docu-mt', text: 'Kirim notifikasi untuk' });
    [['stokHabis', 'Stok habis', 'Saat stok barang menjadi 0'], ['stokMenipis', 'Stok menipis', 'Saat stok turun ke batas menipis'], ['transaksiBesar', 'Transaksi besar', 'Penjualan / pengeluaran / uang keluar di atas batas'],
      ['kasbon', 'Pengajuan kasbon', 'Admin mengajukan kasbon karyawan'], ['mintaHapus', 'Permintaan hapus transaksi', 'Admin meminta transaksi dihapus'], ['perangkatBaru', 'Login perangkat baru', 'Akun login dari HP/laptop yang belum dikenal'],
      ['ringkasan', 'Ringkasan harian', 'Omzet, pengeluaran, kas laci, stok & piutang semua cabang']].forEach((x) => row(x[1], x[2], (el) => toggle(el, x[0])));
    row('Batas transaksi besar', 'Nominal minimal yang dianggap transaksi besar.', (el) => { const w = el.createDiv({ cls: 'docu-money' }); w.createSpan({ text: 'Rp' }); const i = w.createEl('input', { type: 'text', attr: { inputmode: 'numeric' } }); i.value = angka(f.batasBesar); i.oninput = () => { f.batasBesar = parseAngka(i.value); i.value = angka(f.batasBesar); }; });
    row('Jam kirim ringkasan harian', 'Dikirim sekali sehari setelah jam ini (WITA).', (el) => { const s2 = el.createEl('select', { cls: 'dropdown' }); for (let h = 0; h < 24; h++) { const o = s2.createEl('option', { text: pad(h) + ':00' }); o.value = String(h); } s2.value = String(f.jamRingkasan); s2.onchange = () => { f.jamRingkasan = Number(s2.value); }; });
    const act = body.createDiv({ cls: 'docu-stok-act docu-mt' });
    this.btn(act, 'Simpan Pengaturan', 'check', async () => { try { this.s.notifCfg = await this.p.api.call('saveNotif', f); new Notice('Pengaturan notifikasi disimpan'); this.renderContent(); } catch (e) { new Notice(e.message, 6000); } }, 'docu-btn is-primary');
    this.btn(act, 'Kirim Tes', 'send', async () => { try { const n = await this.p.api.call('tesNotif', {}); new Notice('Tes: ' + n.status, 7000); this.loadX('listNotifikasi', 'notifLog', {}); } catch (e) { new Notice(e.message, 6000); } });
    this.btn(act, 'Kirim Ringkasan Sekarang', 'bell-ring', async () => { try { const n = await this.p.api.call('kirimRingkasan', {}); new Notice('Ringkasan: ' + n.status, 7000); this.loadX('listNotifikasi', 'notifLog', {}); } catch (e) { new Notice(e.message, 6000); } });
    const lh = body.createDiv({ cls: 'docu-section-title' }); lh.createSpan({ text: 'Log notifikasi' });
    const Lg = this.s.notifLog; if (this.spin(body, Lg)) return;
    const nGagal = (Lg.notifikasi || []).filter((n) => /^gagal/.test(n.status)).length;
    if (nGagal) { const a2 = lh.createEl('a', { text: 'Kirim ulang ' + nGagal + ' yang gagal' }); a2.onclick = async () => { try { const r = await this.p.api.call('ulangNotif', {}); new Notice('Dikirim ulang: ' + r.berhasil + ' dari ' + r.dicoba + ' berhasil', 6000); this.loadX('listNotifikasi', 'notifLog', {}); } catch (e) { new Notice(e.message, 6000); } }; }
    body.createDiv({ cls: 'docu-muted', text: 'Notifikasi yang gagal dikirim ulang otomatis tiap jam (maks. 3 kali dalam 24 jam).' });
    if (!Lg.notifikasi.length) return this.empty(body, 'Belum ada notifikasi.', 'bell-ring');
    const l = body.createDiv({ cls: 'docu-list' });
    Lg.notifikasi.forEach((n) => {
      const r = l.createDiv({ cls: 'docu-list-item is-row' });
      ic(r.createDiv({ cls: 'docu-feed-ic is-' + (/^terkirim/.test(n.status) ? 'green' : /^gagal/.test(n.status) ? 'red' : 'gray') }), 'bell-ring');
      const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: n.jenis.replace(/_/g, ' ') + ' · ' + (n.cabang || '-') });
      t.createDiv({ cls: 'docu-tx-desc', text: String(n.pesan).replace(/\*/g, '').split('\n').slice(0, 2).join(' · ') });
      t.createDiv({ cls: 'docu-feed-meta', text: fmtWaktu(n.waktu, this.off()) + ' · ' + n.status + (Number(n.coba) > 1 ? ' · percobaan ke-' + n.coba : '') });
    });
  }

  /* ---------- Perangkat & PIN (Owner) ---------- */
  scrPerangkat(c) {
    this.appBar(c, 'Perangkat & Kunci PIN', (a) => this.btn(a, 'Muat ulang', 'refresh-cw', () => this.reloadScreen()));
    const body = c.createDiv({ cls: 'docu-pad' }), P = this.s.perangkat;
    if (this.spin(body, P)) return;
    const k = Object.assign({}, P.keamanan);
    const panel = body.createDiv({ cls: 'docu-panel' }); panel.createDiv({ cls: 'docu-panel-title', text: 'Aturan keamanan semua pengguna' });
    const row = (label, desc, ctl) => { const r = panel.createDiv({ cls: 'docu-set-row' }); const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: label }); if (desc) t.createDiv({ cls: 'docu-muted', text: desc }); ctl(r.createDiv({ cls: 'docu-set-ctl' })); };
    const tg = (el, key) => { const t = el.createDiv({ cls: 'docu-toggle' + (k[key] ? ' is-on' : '') }); t.onclick = () => { k[key] = !k[key]; t.toggleClass('is-on', k[key]); }; };
    const pilih = (el, key, opts) => { const s2 = el.createEl('select', { cls: 'dropdown' }); opts.forEach((m) => { const o = s2.createEl('option', { text: m[1] }); o.value = String(m[0]); }); s2.value = String(k[key]); s2.onchange = () => { k[key] = Number(s2.value); }; };
    row('Wajib kunci PIN di HP', 'Admin & Owner harus membuat PIN 6 digit sebelum memakai DocUsaha di HP.', (el) => tg(el, 'wajibPin'));
    row('PIN juga wajib di laptop', 'Berlaku jika "Wajib kunci PIN" aktif. Cocok untuk laptop kasir yang dipakai bergantian.', (el) => tg(el, 'pinSemua'));
    row('Sesi berakhir jika tidak dipakai', 'Perangkat yang tidak membuka DocUsaha selama waktu ini harus login ulang (selain token yang berganti tiap bulan).', (el) => pilih(el, 'sesiHari', [[1, '1 hari'], [3, '3 hari'], [7, '7 hari'], [14, '14 hari'], [31, '31 hari']]));
    row('Kunci login setelah salah', 'Username dikunci sementara jika password/token salah berkali-kali dalam 15 menit.', (el) => pilih(el, 'maksGagal', [[3, '3x salah'], [5, '5x salah'], [10, '10x salah']]));
    row('Lama dikunci', 'Owner bisa membuka kunci lebih cepat di daftar di bawah.', (el) => pilih(el, 'kunciMenit', [[5, '5 menit'], [15, '15 menit'], [30, '30 menit'], [60, '1 jam']]));
    row('Kunci otomatis setelah', 'Tidak ada aktivitas / aplikasi ditinggal.', (el) => { const s2 = el.createEl('select', { cls: 'dropdown' }); [1, 3, 5, 10, 15, 30, 60].forEach((m) => { const o = s2.createEl('option', { text: m + ' menit' }); o.value = String(m); }); s2.value = String(k.pinMenit); s2.onchange = () => { k.pinMenit = Number(s2.value); }; });
    row('Batas perangkat per Admin', 'Login di perangkat ke-(batas+1) ditolak sampai perangkat lama dikeluarkan.', (el) => { const s2 = el.createEl('select', { cls: 'dropdown' }); [[0, 'Tanpa batas'], [1, '1 perangkat'], [2, '2 perangkat'], [3, '3 perangkat']].forEach((m) => { const o = s2.createEl('option', { text: m[1] }); o.value = String(m[0]); }); s2.value = String(k.maksPerangkat); s2.onchange = () => { k.maksPerangkat = Number(s2.value); }; });
    const pa = panel.createDiv({ cls: 'docu-stok-act docu-mt' });
    this.btn(pa, 'Simpan Aturan', 'check', async () => { try { await this.p.api.call('saveKeamanan', k); new Notice('Aturan keamanan disimpan'); this.refresh(); this.reloadScreen(); } catch (e) { new Notice(e.message); } }, 'docu-btn is-primary');
    this.btn(pa, this.p.settings.pinAktif ? 'Ubah PIN perangkat ini' : 'Buat PIN perangkat ini', 'lock', () => this.p.mulaiSetPin(), 'docu-btn');
    if (P.loginDikunci && P.loginDikunci.length) {
      body.createDiv({ cls: 'docu-section-title', text: 'Login dikunci sementara (' + P.loginDikunci.length + ')' });
      const lk = body.createDiv({ cls: 'docu-list' });
      P.loginDikunci.forEach((x) => {
        const r = lk.createDiv({ cls: 'docu-list-item is-row' }); ic(r.createDiv({ cls: 'docu-feed-ic is-red' }), 'lock');
        const t = r.createDiv({ cls: 'docu-grow' }); t.createDiv({ cls: 'docu-strong', text: x.username }); t.createDiv({ cls: 'docu-muted', text: 'Terlalu banyak salah password/token · terbuka otomatis ' + fmtWaktu(x.sampai, this.off()) });
        this.btn(r, 'Buka kunci', 'unlock', async () => { await this.p.api.call('bukaKunciLogin', { username: x.username }); new Notice('Kunci login ' + x.username + ' dibuka'); this.reloadScreen(); }, 'docu-btn is-small');
      });
    }
    body.createDiv({ cls: 'docu-section-title', text: 'Perangkat terdaftar (' + P.perangkat.length + ')' });
    const g = body.createDiv({ cls: 'docu-card-list' });
    const perUser = {};
    P.perangkat.forEach((d) => {
      perUser[d.username] = (perUser[d.username] || 0) + (d.aktif ? 1 : 0);
      const card = g.createDiv({ cls: 'docu-pi-card docu-dev-card' + (d.diblokir ? ' is-blocked' : '') + (d.aktif ? '' : ' is-idle') });
      const h = card.createDiv({ cls: 'docu-pi-head' });
      const left = h.createDiv({ cls: 'docu-user' }); ic(left.createDiv({ cls: 'docu-dev-ic' }), /HP/.test(d.platform) ? 'smartphone' : 'laptop');
      const tx = left.createDiv(); tx.createDiv({ cls: 'docu-strong', text: d.nama + (d.ini ? ' (perangkat ini)' : '') }); tx.createDiv({ cls: 'docu-muted', text: d.platform || '-' });
      h.createSpan({ cls: 'docu-badge ' + (d.diblokir ? 'is-red' : d.aktif ? 'is-green' : ''), text: d.diblokir ? 'Diblokir' : d.aktif ? d.sesi.length + ' sesi aktif' : 'Tidak aktif' });
      card.createDiv({ cls: 'docu-muted', text: '👤 ' + d.namaUser + ' (' + d.username + ')' + (d.sesi[0] ? ' · ' + (d.sesi[0].role === 'owner' ? 'Owner' : 'Cabang ' + d.sesi[0].cabang) : '') });
      card.createDiv({ cls: 'docu-muted', text: 'Terakhir aktif ' + fmtWaktu(d.terakhir, this.off()) + ' · pertama ' + fmtWaktu(d.pertama, this.off()) });
      const vv = d.sesi.map((x) => x.versi).filter(Boolean)[0];
      if (d.aktif) card.createDiv({ cls: 'docu-muted' + (vv && P.versiServer && bandingVersi(vv, P.versiServer) < 0 ? ' docu-text-warn' : ''), text: 'Plugin ' + (vv ? 'v' + vv : 'v1.1 atau lebih lama') + (vv && P.versiServer && bandingVersi(vv, P.versiServer) < 0 ? ' — perlu diperbarui' : '') + (d.sesi.some((x) => x.terikat) ? ' · 🔐 sesi terikat perangkat' : ' · ⚠ sesi belum terikat (perbarui plugin)') });
      const a = card.createDiv({ cls: 'docu-stok-act' });
      if (!d.ini) {
        if (d.aktif) this.btn(a, 'Keluarkan', 'log-out', () => new ConfirmModal(this.app, 'Keluarkan perangkat?', d.nama + ' milik ' + d.namaUser + ' akan langsung keluar (maks. 1 menit) dan harus login ulang.', 'Keluarkan', async () => {
          if (/^sesi:/.test(d.deviceId)) { for (const s0 of d.sesi) await this.p.api.call('keluarkanSesi', { sid: s0.sid }); } else await this.p.api.call('aturPerangkat', { deviceId: d.deviceId, keluarkan: true });
          new Notice('Perangkat dikeluarkan'); this.reloadScreen(); }, true).open(), 'docu-btn is-small');
        if (!/^sesi:/.test(d.deviceId)) this.btn(a, d.diblokir ? 'Buka Blokir' : 'Blokir', d.diblokir ? 'check' : 'shield', () => new ConfirmModal(this.app, d.diblokir ? 'Buka blokir?' : 'Blokir perangkat?', d.diblokir ? d.nama + ' boleh login lagi.' : d.nama + ' akan dikeluarkan dan tidak bisa login lagi sampai blokir dibuka (cocok untuk HP hilang / karyawan keluar).', d.diblokir ? 'Buka Blokir' : 'Blokir', async () => {
          await this.p.api.call('aturPerangkat', { deviceId: d.deviceId, blokir: !d.diblokir }); new Notice(d.diblokir ? 'Blokir dibuka' : 'Perangkat diblokir'); this.reloadScreen(); }, !d.diblokir).open(), 'docu-btn is-small' + (d.diblokir ? '' : ' is-danger-soft'));
        if (d.aktif && perUser[d.username] > 1) this.btn(a, 'Keluarkan semua milik ' + d.namaUser, 'users', async () => { await this.p.api.call('keluarkanSemua', { username: d.username }); new Notice('Semua sesi ' + d.namaUser + ' diputus'); this.reloadScreen(); }, 'docu-btn is-small');
      }
    });
  }

  /* ---------- Kunci PIN ---------- */
  renderPin(mode) {
    const wrap = this.root.createDiv({ cls: 'docu-login docu-pin' });
    const hero = wrap.createDiv({ cls: 'docu-login-hero' }); this.logo(hero, true); this.clock(hero, 'is-hero');
    const card = wrap.createDiv({ cls: 'docu-login-card docu-pin-card' });
    const st = this.pinState || (this.pinState = { val: '', step: mode === 'setup' ? 1 : 0, first: '' });
    const judul = mode === 'unlock' ? 'Masukkan PIN' : st.step === 1 ? 'Buat PIN 6 digit' : 'Ulangi PIN';
    card.createDiv({ cls: 'docu-login-title', text: judul });
    const s = this.sess();
    card.createDiv({ cls: 'docu-muted', text: mode === 'unlock' ? (s ? s.nama + ' · ' + (s.role === 'owner' ? 'Owner' : 'Cabang ' + s.cabang) : '') : (this.p.butuhPin(this.s.data) ? 'Owner mewajibkan kunci PIN di perangkat ini.' : 'PIN melindungi DocUsaha di perangkat ini.') });
    const dots = card.createDiv({ cls: 'docu-pin-dots' }); for (let i = 0; i < 6; i++) dots.createSpan({ cls: i < st.val.length ? 'is-on' : '' });
    const msg = card.createDiv({ cls: 'docu-form-err', text: st.msg || '' });
    const pad0 = card.createDiv({ cls: 'docu-pin-pad' });
    const tekan = async (k) => {
      if (k === 'del') st.val = st.val.slice(0, -1); else if (st.val.length < 6) st.val += k;
      st.msg = '';
      if (st.val.length === 6) {
        if (mode === 'unlock') {
          if (this.p.cekPin(st.val)) { this.pinState = null; this.p.buka(); return; }
          /* v1.2: hitungan salah PIN disimpan (tidak hilang saat Obsidian ditutup-buka) */
          this.p.settings.pinGagal = (Number(this.p.settings.pinGagal) || 0) + 1; await this.p.saveSettings();
          const gg = this.p.settings.pinGagal;
          st.msg = gg >= 5 ? 'Terlalu banyak salah. Anda dikeluarkan.' : 'PIN salah (' + gg + '/5)'; st.val = '';
          if (gg >= 5) { this.p.settings.pinGagal = 0; this.pinState = null; await this.p.lupaPin(); new Notice('🔒 5x PIN salah — sesi dihapus dari perangkat ini. Login ulang dengan password & token.', 8000); return; }
        } else if (st.step === 1) { st.first = st.val; st.val = ''; st.step = 2; }
        else if (st.val === st.first) { await this.p.simpanPin(st.val); this.pinState = null; new Notice('PIN dibuat 🔒'); this.render(); if (this.sess() && !this.s.data) this.refresh(true); return; }
        else { st.msg = 'PIN tidak sama, ulangi.'; st.val = ''; st.step = 1; st.first = ''; }
      }
      this.render();
    };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].forEach((k) => {
      const b = pad0.createEl('button', { cls: 'docu-pin-key' + (k === '' ? ' is-blank' : '') });
      if (k === 'del') ic(b, 'delete'); else b.setText(k);
      if (k !== '') b.onclick = () => tekan(k);
    });
    if (!this._pinKey) { this._pinKey = (e) => { if (!this.root || !this.root.querySelector('.docu-pin')) return; if (/^[0-9]$/.test(e.key)) tekan(e.key); else if (e.key === 'Backspace') tekan('del'); }; this.registerDomEvent(document, 'keydown', this._pinKey); }
    const foot = card.createDiv({ cls: 'docu-login-foot' });
    if (mode === 'unlock') { const a = foot.createEl('a', { text: 'Lupa PIN? Keluar & login ulang' }); a.onclick = () => this.p.lupaPin(); }
    else if (!this.p.butuhPin(this.s.data)) { const a = foot.createEl('a', { text: 'Batal' }); a.onclick = () => { this.pinState = null; this.p.setupPin = false; this.render(); }; }
    else foot.createSpan({ text: 'Wajib oleh Owner' });
  }

  /* ---------------- FORMULIR ---------------- */
  cabField() {
    const d = this.s.data;
    if (!this.isOwner()) return null;
    const list = this.s.cabang === 'SEMUA' ? d.cabangList : [this.s.cabang];
    return { key: 'cabang', label: 'Cabang', type: 'select', options: list.map((c) => [c, 'Cabang ' + c]), default: list[0], required: true };
  }
  fields(list) { return list.filter(Boolean); }
  async barangCabang(cab) {
    if (this.s.cabang === cab) return this.s.data.barang;
    if (this.s.cabang === 'SEMUA') return this.s.data.barang.filter((b) => b.cabang === cab);
    return this.s.data.barang;
  }
  formBarangMasuk(b) {
    const d = this.s.data;
    const cabDefault = b ? b.cabang : (this.s.cabang !== 'SEMUA' ? this.s.cabang : d.cabangList[0]);
    const opsBarang = (m) => d.barang.filter((x) => x.cabang === (m.vals.cabang || cabDefault)).map((x) => [x.sku, x.nama + (x.ukuran ? ' (' + x.ukuran + ')' : '') + ' — stok ' + x.stok]);
    new FormModal(this.app, { title: 'Barang Masuk dari Supplier', icon: 'package-plus', submit: 'Simpan & Tambah Stok', values: { cabang: cabDefault, sku: b ? b.sku : '' },
      intro: 'Stok aktif di katalog cabang bertambah otomatis dan riwayat kulakan tercatat.',
      fields: this.fields([this.cabField(), { key: 'sku', label: 'Barang', type: 'select', options: opsBarang, required: true, full: true },
        { key: 'qty', label: 'Jumlah masuk', type: 'number', required: true }, { key: 'supplier', label: 'Supplier', placeholder: 'mis. CV Sumber Gabus', datalist: ['CV Sumber Gabus', 'PT Styro Makmur', 'UD Foam Jaya', 'CV Borneo Packindo'] },
        { key: 'faktur', label: 'No. faktur / nota supplier' }, { key: 'hargaBeli', label: 'Harga beli terbaru / unit', type: 'money', hint: 'Memperbarui HPP (hanya terlihat Owner).' },
        { key: 'bayar', label: 'Pembayaran', type: 'pills', options: ['Belum Dibayar', 'Kas Laci', 'Rekening/QRIS'], full: true }]),
      onSubmit: async (v) => { const r = await this.p.api.write('barangMasuk', v, 'Barang masuk'); if (r && !r.antre) new Notice('Stok bertambah: ' + r.barang.nama + ' → ' + r.barang.stok); this.refresh(); }
    }).open();
  }
  formPengeluaran() {
    const icons = { 'Ongkir/Ekspedisi & BBM': 'truck', 'Plastik & Lakban Packing': 'package', 'Konsumsi & Air Minum': 'coffee', 'Listrik/Air/Internet': 'zap', 'Perawatan Toko': 'wrench', 'Lain-lain': 'ellipsis' };
    new FormModal(this.app, { title: 'Pengeluaran Harian', icon: 'receipt', submit: 'Simpan Pengeluaran',
      fields: this.fields([this.cabField(), { key: 'kategori', label: 'Kategori', type: 'pills', grid: true, options: this.s.data.kategoriPengeluaran, icons: icons, full: true },
        { key: 'nominal', label: 'Nominal', type: 'money', required: true }, { key: 'sumber', label: 'Sumber dana', type: 'select', options: SUMBER },
        { key: 'penerima', label: 'Penerima', placeholder: 'mis. Toko Plastik Jaya' }, { key: 'keterangan', label: 'Keterangan singkat', placeholder: 'mis. Lakban 6 roll + plastik' },
        { key: 'foto', label: 'Foto struk / nota (bukti)', type: 'file', full: true, hint: Platform.isMobile ? 'Kamera HP akan terbuka.' : 'Pilih file gambar nota.' }]),
      onSubmit: async (v) => {
        const p = Object.assign({}, v); delete p.foto;
        Object.assign(p, await this.p.siapkanFoto(v.foto));
        const r = await this.p.api.write('pengeluaran', p, 'Pengeluaran ' + (v.keterangan || v.kategori));
        if (r && !r.antre) new Notice('Pengeluaran tercatat: ' + rp(v.nominal)); this.refresh();
      }
    }).open();
  }
  formUangMasuk() {
    const d = this.s.data;
    new FormModal(this.app, { title: 'Uang Masuk', icon: 'circle-arrow-down', submit: 'Simpan',
      intro: 'Pemasukan di luar penjualan langsung (pelunasan piutang, tambahan modal kas, dll.). Tercatat terpisah dari omzet.',
      fields: this.fields([this.cabField(), { key: 'jenis', label: 'Jenis', type: 'pills', options: ['Pelunasan Piutang', 'Tambahan Modal', 'Lain-lain'], full: true },
        { key: 'piutangId', label: 'Piutang pemesan', type: 'select', full: true, show: (v) => v.jenis === 'Pelunasan Piutang', options: () => [['', '— pilih —']].concat(d.piutang.map((p) => [p.id, p.nama + ' · sisa ' + rp(p.sisa) + ' · Cabang ' + p.cabang])),
          onChange: (val, m) => { const p = d.piutang.find((x) => x.id === val); if (p) m.setVal('nominal', p.sisa); } },
        { key: 'nominal', label: 'Nominal', type: 'money', required: true }, { key: 'sumber', label: 'Masuk ke', type: 'select', options: SUMBER },
        { key: 'keterangan', label: 'Keterangan', full: true, show: (v) => v.jenis !== 'Pelunasan Piutang' }]),
      onSubmit: async (v) => { if (v.jenis === 'Pelunasan Piutang' && !v.piutangId) throw new Error('Pilih piutang pemesan.'); const p = Object.assign({}, v); if (v.jenis !== 'Pelunasan Piutang') delete p.piutangId; await this.p.api.write('uangMasuk', p, 'Uang masuk'); new Notice('Uang masuk tercatat'); this.refresh(); }
    }).open();
  }
  formUangKeluar() {
    new FormModal(this.app, { title: 'Uang Keluar (Non-Rutin)', icon: 'circle-arrow-up', submit: 'Simpan',
      intro: 'Pengeluaran besar di luar operasional harian. Dipisahkan dari beban operasional di laporan laba-rugi.',
      fields: this.fields([this.cabField(), { key: 'jenis', label: 'Jenis', type: 'pills', grid: true, options: ['Bayar Supplier / Kulakan', 'Tarik Tunai Owner', 'Pembelian Aset', 'Lain-lain'], full: true },
        { key: 'nominal', label: 'Nominal', type: 'money', required: true }, { key: 'sumber', label: 'Sumber dana', type: 'select', options: SUMBER }, { key: 'keterangan', label: 'Keterangan', full: true }]),
      onSubmit: async (v) => { await this.p.api.write('uangKeluar', v, 'Uang keluar'); new Notice('Uang keluar tercatat'); this.refresh(); }
    }).open();
  }
  formKasbon(k) {
    const d = this.s.data;
    if (!d.karyawan.length) return new Notice('Belum ada karyawan di cabang ini.');
    new FormModal(this.app, { title: 'Catat Kasbon Karyawan', icon: 'hand-coins', submit: this.isOwner() ? 'Setujui & Catat' : 'Ajukan ke Owner', values: { karyawanId: k ? k.id : '' },
      intro: this.isOwner() ? 'Kasbon langsung disetujui dan memotong kas.' : 'Kasbon dari Admin perlu persetujuan Owner sebelum kas dipotong.',
      fields: [{ key: 'karyawanId', label: 'Karyawan', type: 'select', full: true, options: d.karyawan.map((x) => [x.id, x.nama + ' · Cabang ' + x.cabang + ' · sisa ' + rp(x.sisaKasbon) + (x.maksKasbon ? ' / maks ' + rp(x.maksKasbon) : '')]) },
        { key: 'nominal', label: 'Nominal', type: 'money', required: true }, { key: 'sumber', label: 'Sumber kas', type: 'select', options: SUMBER }, { key: 'alasan', label: 'Alasan / catatan', full: true }],
      onSubmit: async (v) => { const r = await this.p.api.write('kasbon', v, 'Kasbon'); if (r && r.kasbon) new Notice(r.kasbon.status === 'Disetujui' ? 'Kasbon disetujui & tercatat' : 'Pengajuan kasbon dikirim ke Owner'); this.refresh(); }
    }).open();
  }
  formKaryawan(k) {
    new FormModal(this.app, { title: k ? 'Edit Karyawan' : 'Karyawan Baru', icon: 'user-plus', values: k ? Object.assign({}, k) : { skema: 'Bulanan' },
      fields: this.fields([this.cabField() ? Object.assign(this.cabField(), k ? { default: k.cabang, options: [[k.cabang, 'Cabang ' + k.cabang]] } : {}) : null, { key: 'nama', label: 'Nama', required: true }, { key: 'jabatan', label: 'Jabatan' },
        { key: 'wa', label: 'No. WhatsApp', type: 'tel' }, { key: 'rekening', label: 'No. rekening' }, { key: 'skema', label: 'Skema gaji', type: 'pills', options: ['Harian', 'Mingguan', 'Bulanan'], full: true },
        { key: 'gajiPokok', label: 'Gaji pokok (per skema)', type: 'money' }, { key: 'tunjangan', label: 'Uang makan / transport', type: 'money' },
        { key: 'lemburPerJam', label: 'Lembur per jam', type: 'money' }, { key: 'maksKasbon', label: 'Batas maksimal kasbon', type: 'money', hint: 'Kosongkan = tanpa batas' }]),
      onSubmit: async (v) => { const p = Object.assign({}, v); if (k) p.id = k.id; await this.p.api.call('saveKaryawan', p); new Notice('Data karyawan disimpan'); this.refresh(); }
    }).open();
  }
  formGaji(k, o) {
    o = o || {}; const L = o.L, tx = o.tx, d0 = (tx && tx.detail) || {}, sl = d0.slip || {}, hari = waktu(this.off()).ymd;
    /* kasbon yang bisa dipotong: yang sudah ada pada tanggal bayar, ditambah potongan catatan yang sedang diubah */
    const sisaPada = (tgl) => this.s.data.kasbon.filter((x) => x.karyawanId === k.id && x.status === 'Disetujui' && (!x.tanggal || x.tanggal <= tgl)).reduce((a, x) => a + x.sisa, 0) + (d0.potonganKasbon || []).reduce((a, x) => a + Number(x.jumlah), 0);
    const tglBayar = (v) => (L ? L.tgl : v.tanggal || hari), awalTgl = L ? L.tgl : hari;
    const prev = (v) => {
      const hr = k.skema === 'Harian' ? (Number(v.hariKerja) || 1) : 0;
      const pokok = k.skema === 'Harian' ? k.gajiPokok * hr : k.gajiPokok, tunj = k.tunjangan * (k.skema === 'Harian' ? hr : 1);
      const lembur = (Number(v.jamLembur) || 0) * k.lemburPerJam, bonus = v.bonus || 0, kotor = pokok + tunj + lembur + bonus, sisa = sisaPada(tglBayar(v));
      const pot = Math.max(0, Math.min(v.potongKasbon === '' || v.potongKasbon === undefined ? sisa : v.potongKasbon, sisa, kotor));
      return { pokok, tunj, lembur, bonus, kotor, pot, sisa, bersih: kotor - pot };
    };
    /* gaji yang dibayar di awal bulan biasanya untuk bulan sebelumnya */
    const periode = sl.periode || (Number(awalTgl.slice(8)) <= 10 ? addDays(awalTgl.slice(0, 8) + '01', -1) : awalTgl).slice(0, 7), kode = kodeOp();
    let box, opId = kode;
    const kirim = async (v, yakin) => {
      const tgl = tglBayar(v), isi = { karyawanId: k.id, periode: String(v.periode || '').trim(), hariKerja: v.hariKerja, jamLembur: v.jamLembur, bonus: v.bonus, potongKasbon: v.potongKasbon === undefined ? '' : v.potongKasbon, sumber: v.sumber, yakin: !!yakin };
      let r, x = null;
      try {
        if (L || tgl !== hari) { x = await this.p.api.write('laporanTx', { cabang: k.cabang, tanggal: tgl, jenis: 'gaji', aksi: tx ? 'ubah' : 'tambah', id: tx ? tx.id : '', data: isi, _opId: opId }, 'Gaji ' + k.nama); r = x.gaji; }
        else r = await this.p.api.call('prosesGaji', Object.assign(isi, { _opId: opId }));
      } catch (e) { if (e.code !== 'NETWORK') opId = kodeOp(); throw /Jenis catatan tidak dikenal/.test(e.message) ? new Error('Server belum diperbarui. Pasang Code.gs v' + SERVER_MIN + ' dulu.') : e; }
      if (x) this.selesaiGaji(L, x); else { this.s.lap = null; this.refresh(); }
      new Notice('Gaji ' + k.nama + ' tersimpan di laporan ' + tglAngka(tgl)); if (r && r.teks) this.slipGaji(k, r);
    };
    new FormModal(this.app, { title: (tx ? 'Ubah gaji, ' : 'Gaji ') + k.nama, icon: 'banknote', submit: tx ? 'Simpan perubahan' : 'Simpan gaji dan buat slip',
      intro: L ? 'Masuk ke laporan ' + tglAngka(L.tgl) + ' dan ke Gaji & Kasbon.' : 'Masuk ke Laporan Harian pada tanggal bayarnya.',
      values: { tanggal: hari, periode: periode, potongKasbon: tx ? sl.potong : sisaPada(awalTgl), hariKerja: k.skema === 'Harian' ? sl.hari || 6 : '', jamLembur: sl.jamLembur || '', bonus: sl.bonus || '', sumber: tx ? tx.metode : o.sumber || (L ? 'Kas Laci' : 'Rekening/QRIS') },
      fields: (L ? [] : [{ key: 'tanggal', label: 'Tanggal bayar', type: 'date', required: true }]).concat([{ key: 'periode', label: 'Gaji untuk bulan', placeholder: '2026-12 atau Minggu ke-1', required: true }, { key: 'hariKerja', label: 'Jumlah hari kerja', type: 'number', show: () => k.skema === 'Harian' },
        { key: 'jamLembur', label: 'Jam lembur', type: 'number' }, { key: 'bonus', label: 'Bonus', type: 'money' },
        { key: 'potongKasbon', label: 'Potong kasbon', type: 'money', hint: 'Ubah kalau kasbonnya dicicil.' }, { key: 'sumber', label: 'Dibayar dari', type: 'select', options: [['Kas Laci', 'Kas laci (tunai)'], ['Rekening/QRIS', 'Rekening (transfer)']] }]),
      extra: (el) => { box = el.createDiv({ cls: 'docu-slip-prev' }); },
      onUpdate: (m) => {
        if (!box) return; const p = prev(m.vals); box.empty();
        const br = (a, b, cls) => { const r = box.createDiv({ cls: 'docu-row' + (cls ? ' ' + cls : '') }); r.createSpan({ text: a }); r.createSpan({ text: b }); };
        [['Gaji pokok', p.pokok], ['Tunjangan / uang makan', p.tunj], ['Lembur', p.lembur], ['Bonus', p.bonus], ['Potong kasbon (sisa ' + rp(p.sisa) + ')', -p.pot]].forEach((x) => { if (x[1] || x[0] === 'Gaji pokok') br(x[0], rp(x[1])); });
        br('Gaji bersih', rp(p.bersih), 'is-grand');
        if (L && L.d && m.vals.sumber === 'Kas Laci') { const s = L.d.kas.akhir + (tx && tx.metode === 'Kas Laci' ? tx.nominal : 0) - p.bersih; br(s < 0 ? 'Uang di laci tidak cukup, kurang' : 'Sisa di laci', rp(Math.abs(s)), s < 0 ? 'is-bad' : ''); }
      },
      onSubmit: async (v, m) => {
        try { await kirim(v, false); }
        catch (e) {
          if (e.code !== 'GAJI_DOBEL') throw e;
          new ConfirmModal(this.app, 'Sepertinya gaji ini sudah dibayar', e.message + ' Lanjutkan hanya kalau memang dibayar lagi.', 'Tetap simpan', async () => { await kirim(v, true); m.close(); }).open(); return false;
        }
      }
    }).open();
  }
  slipGaji(k, r) {
    new TextModal(this.app, 'Slip Gaji Digital', r.teks, [{ text: 'Kirim ke WA ' + k.nama, icon: 'message-circle', cta: true, fn: () => bukaWA(r.wa, r.teks) }, { text: 'Salin', icon: 'copy', fn: () => salin(r.teks.replace(/\*/g, '')) },
      { text: 'Simpan Catatan', icon: 'file-text', fn: async () => { const pth = await this.p.tulisFile('Slip Gaji', 'Slip ' + k.nama + ' ' + r.slip.periode + '.md', r.teks.replace(/\*/g, '**')); new Notice('Tersimpan: ' + pth); } }]).open();
  }
  /* ---------------- v1.6.0: gaji dari Laporan Harian & Gaji/Kasbon memakai catatan yang sama ---------------- */
  /* L = laporan yang sedang dibuka; pilih karyawannya dulu, lalu buka formulir gaji */
  mulaiGaji(L, sumber) {
    const kar = this.s.data.karyawan.filter((k) => k.cabang === L.cab), v = this;
    if (!kar.length) { new ConfirmModal(this.app, 'Belum ada karyawan', 'Tambahkan karyawan Cabang ' + L.cab + ' dulu, lengkap dengan gaji pokoknya.', 'Buka Gaji & Kasbon', () => { this.go('kasbon', { kasbonTab: 'karyawan' }); }).open(); return; }
    if (kar.length === 1) { this.formGaji(kar[0], { L: L, sumber: sumber }); return; }
    const m = new DocModal(this.app);
    m.onOpen = function () {
      m.modalEl.addClass('docu-modal', 'dz-pilihgaji'); m.titleEl.setText('Gaji untuk siapa?');
      kar.forEach((k) => { const b = m.contentEl.createEl('button', { cls: 'dz-b is-biasa dz-gajiorang' }); b.createSpan({ cls: 'dz-tebal', text: k.nama }); b.createSpan({ cls: 'dz-redup', text: k.skema + (k.sisaKasbon ? ', kasbon ' + v.nn(k.sisaKasbon) : '') }); b.onclick = () => { m.close(); v.formGaji(k, { L: L, sumber: sumber }); }; });
    }; m.open();
  }
  hapusGaji(L, t) {
    new ConfirmModal(this.app, 'Hapus gaji ini?', t.deskripsi + ' dihapus. Uangnya kembali, dan potongan kasbonnya ikut dikembalikan.', 'Hapus', async () => {
      const x = await this.p.api.write('laporanTx', { cabang: L.cab, tanggal: L.tgl, aksi: 'hapus', id: t.id }, 'Laporan ' + L.tgl); this.selesaiGaji(L, x); new Notice('Gaji dihapus');
    }, true).open();
  }
  selesaiGaji(L, x) {
    if (L && this.s.lap === L) { this.catatDampak(L, x); if (x.isi) this.terimaLaporan(x.isi); } else if (x.isi) this.s.lap = null;
    this.renderContent(true); this.refresh(false, true);
  }
  formCicilan(p) {
    const opsi = [['penuh', 'Lunas semua (' + rp(p.sisa) + ')'], ['setengah', 'Setengah (' + rp(Math.ceil(p.sisa / 2 / 100) * 100) + ')']];
    if (p.jadwal.length && p.tagihanBerikut < p.sisa) opsi.unshift(['termin', 'Cicilan ke-' + p.terminKe + ' (' + rp(p.tagihanBerikut) + ')']);
    opsi.push(['lain', 'Nominal lain']);
    const nominalDari = (k) => ({ penuh: p.sisa, setengah: Math.ceil(p.sisa / 2 / 100) * 100, termin: p.tagihanBerikut }[k]);
    new FormModal(this.app, { title: 'Catat pembayaran, ' + p.nama, icon: 'credit-card', submit: 'Simpan pembayaran', values: { tanggal: waktu(this.off()).ymd, pilih: opsi[0][0], nominal: nominalDari(opsi[0][0]) },
      intro: 'Sisa tagihan ' + rp(p.sisa) + '. Kalau dibayar penuh, langsung lunas.',
      fields: [{ key: 'pilih', label: 'Bayar', type: 'pills', full: true, options: opsi, onChange: (v, m) => { if (v !== 'lain') m.setVal('nominal', nominalDari(v)); } },
        { key: 'nominal', label: 'Nominal dibayar', type: 'money', required: true }, { key: 'tanggal', label: 'Tanggal dibayar', type: 'date', required: true }, { key: 'sumber', label: 'Diterima di', type: 'select', options: SUMBER },
        { key: 'foto', label: 'Foto bukti pembayaran (transfer / uang / nota)', type: 'file', full: true }],
      onSubmit: async (v) => { const foto = await this.p.siapkanFoto(v.foto); const isi = Object.assign({ piutangId: p.id, nominal: v.nominal, sumber: v.sumber }, foto);
        const r = v.tanggal === waktu(this.off()).ymd ? await this.p.api.write('cicilan', isi, 'Cicilan ' + p.nama) : await this.p.api.write('laporanTx', { cabang: p.cabang, tanggal: v.tanggal, jenis: 'bayarKredit', data: isi }, 'Cicilan ' + p.nama);
        if (r && r.piutang) new Notice(r.piutang.status === 'Lunas' ? p.nama + ' lunas ✅' : 'Pembayaran tercatat, sisa ' + rp(r.piutang.sisa)); this.refresh(); if (this.s.screen === 'kredit') this.loadKredit(); }
    }).open();
  }
  formLunasi(p) {
    new FormModal(this.app, { title: 'Lunasi — ' + p.nama, icon: 'badge-check', submit: 'Terima ' + rp(p.sisa) + ' & Lunasi', intro: 'Sisa ' + rp(p.sisa) + ' dicatat sebagai pembayaran terakhir lalu piutang ditandai LUNAS.',
      fields: [{ key: 'sumber', label: 'Diterima di', type: 'select', options: SUMBER }],
      onSubmit: async (v) => { await this.p.api.call('konfirmasiLunas', { piutangId: p.id, sumber: v.sumber }); new Notice('Piutang ' + p.nama + ' lunas ✅'); this.refresh(); }
    }).open();
  }
  formBarang(b) {
    new FormModal(this.app, { title: b ? 'Edit Barang — ' + b.nama : 'Barang Baru', icon: 'package', values: b ? Object.assign({}, b) : { kategori: 'Gabus', satuan: 'pcs', cabang: this.s.cabang },
      fields: [{ key: 'cabang', label: 'Berlaku di', type: 'select', options: [['SEMUA', 'Semua cabang']].concat(this.s.data.cabangList.map((c) => [c, 'Cabang ' + c])), default: b ? b.cabang : 'SEMUA' },
        { key: 'sku', label: 'Kode SKU', required: !!b, placeholder: b ? 'AG150' : 'Kosongkan = dibuat otomatis' }, { key: 'nama', label: 'Nama barang', required: true }, { key: 'ukuran', label: 'Ukuran / kemasan', placeholder: '100 KG' },
        { key: 'kategori', label: 'Kategori', type: 'pills', options: ['Gabus', 'Lembaran', 'Lainnya'] }, { key: 'satuan', label: 'Satuan', placeholder: 'pcs / lembar' },
        { key: 'hargaGrosir', label: 'Harga grosir', type: 'money' }, { key: 'hargaEceran', label: 'Harga eceran', type: 'money' }, { key: 'hpp', label: 'Harga modal (HPP)', type: 'money' },
        { key: 'minStok', label: 'Batas menipis (≤)', type: 'number', hint: 'Stok sama atau di bawah angka ini = kuning (Menipis).' },
        { key: 'batasAman', label: 'Batas aman (≥)', type: 'number', hint: 'Stok di atas angka ini = hijau (Aman). Juga target saran kulakan.' }, { key: 'stokAwal', label: 'Stok awal (barang baru)', type: 'number', show: () => !b },
        { key: 'kolomBuku', label: 'Judul kolom di tab buku stok Sheet', placeholder: 'AG 150 (100 KG)', full: true, hint: 'Agar barang keluar ikut tercatat di tab CABANG ... milik Anda.' }],
      onSubmit: async (v) => { if (!b && this.s.data.barang.some((x) => (v.cabang === 'SEMUA' || x.cabang === v.cabang) && x.nama.trim().toUpperCase() === String(v.nama || '').trim().toUpperCase())) throw new Error('Barang ' + v.nama + ' sudah ada. Ubah dari tombol Edit.'); await this.p.api.call('saveBarang', Object.assign({}, v, { sku: v.sku || String(v.nama || '').toUpperCase().replace(/[^A-Z0-9]/g, '') })); new Notice('Barang disimpan'); this.refresh(); }
    }).open();
  }
  formOpname(b) {
    new FormModal(this.app, { title: 'Stok Opname — ' + b.nama, icon: 'clipboard-list', values: { stok: b.stok }, intro: 'Stok tercatat: ' + b.stok + ' ' + b.satuan + ' (Cabang ' + b.cabang + ')',
      fields: [{ key: 'stok', label: 'Stok fisik sebenarnya', type: 'number', required: false }, { key: 'alasan', label: 'Alasan', placeholder: 'mis. hasil hitung fisik / barang rusak', full: true }],
      onSubmit: async (v) => { await this.p.api.call('penyesuaianStok', { cabang: b.cabang, sku: b.sku, stok: v.stok, alasan: v.alasan }); new Notice('Stok disesuaikan'); this.refresh(); }
    }).open();
  }
  formMutasi() {
    const d = this.s.data;
    new FormModal(this.app, { title: 'Mutasi Stok Antar-Cabang', icon: 'arrow-left-right', submit: 'Pindahkan Stok',
      fields: [{ key: 'dari', label: 'Dari cabang', type: 'select', options: d.cabangList }, { key: 'ke', label: 'Ke cabang', type: 'select', options: d.cabangList, default: d.cabangList[1] },
        { key: 'sku', label: 'Barang', type: 'select', full: true, options: DOCU_PRODUK.map((p) => [p[0], p[1] + (p[3] ? ' (' + p[3] + ')' : '')]).concat(d.barang.filter((b) => !DOCU_PRODUK.find((p) => p[0] === b.sku)).map((b) => [b.sku, b.nama])) },
        { key: 'qty', label: 'Jumlah', type: 'number', required: true }],
      onSubmit: async (v) => { await this.p.api.call('mutasiStok', v); new Notice('Mutasi stok berhasil'); this.refresh(); }
    }).open();
  }
  formEditTx(t) {
    const kat = t.jenis === 'PENGELUARAN' ? this.s.data.kategoriPengeluaran : t.jenis === 'UANG_MASUK' ? ['Tambahan Modal', 'Lain-lain'] : ['Bayar Supplier / Kulakan', 'Tarik Tunai Owner', 'Pembelian Aset', 'Lain-lain'];
    new FormModal(this.app, { title: 'Edit ' + (JENIS[t.jenis] || {}).label, icon: 'pencil', values: { nominal: t.nominal, deskripsi: t.deskripsi, kategori: t.kategori, metode: t.metode }, intro: 'Perubahan dicatat di jejak audit (sebelum & sesudah).',
      fields: [{ key: 'kategori', label: 'Kategori', type: 'select', options: kat }, { key: 'nominal', label: 'Nominal', type: 'money', required: true }, { key: 'metode', label: 'Sumber dana', type: 'select', options: SUMBER }, { key: 'deskripsi', label: 'Keterangan', full: true }],
      onSubmit: async (v) => { await this.p.api.call('editTransaksi', Object.assign({ id: t.id }, v)); new Notice('Transaksi diperbarui'); this.refresh(); this.loadRiwayat(); }
    }).open();
  }
  formUser(u) {
    new FormModal(this.app, { title: u ? 'Edit Pengguna' : 'Tambah Pengguna', icon: 'user-plus', values: u ? Object.assign({ aktifS: u.aktif ? 'Aktif' : 'Nonaktif' }, u) : { role: 'admin', aktifS: 'Aktif' },
      fields: [{ key: 'username', label: 'Username', required: true, placeholder: 'admin.berau' }, { key: 'nama', label: 'Nama tampilan', placeholder: 'Admin 1' },
        { key: 'role', label: 'Peran', type: 'pills', options: [['admin', 'Admin / Kasir'], ['owner', 'Owner']] },
        { key: 'cabang', label: 'Cabang tugas', type: 'select', options: this.s.data.cabangList, show: (v) => v.role !== 'owner' },
        { key: 'password', label: u ? 'Password baru (kosongkan jika tetap)' : 'Password (min. 6)', type: 'password', required: !u },
        { key: 'aktifS', label: 'Status', type: 'pills', options: ['Aktif', 'Nonaktif'] }],
      onSubmit: async (v) => { this.s.users = await this.p.api.call('saveUser', Object.assign({}, v, { aktif: v.aktifS !== 'Nonaktif' })); new Notice('Pengguna disimpan'); this.renderContent(); }
    }).open();
  }
  formPassword() {
    new FormModal(this.app, { title: 'Ganti Password', icon: 'lock', fields: [{ key: 'lama', label: 'Password lama', type: 'password', required: true }, { key: 'baru', label: 'Password baru (min. 6)', type: 'password', required: true }],
      onSubmit: async (v) => { await this.p.api.call('gantiPassword', v); new Notice('Password diganti'); } }).open();
  }
  kalender() {
    const m = new Modal(this.app); m.modalEl.addClass('docu-modal');
    m.titleEl.setText('Akses Cepat Kalender');
    const w = waktu(this.off());
    m.contentEl.createDiv({ cls: 'docu-form-intro', text: 'Hari ini ' + w.hari + ', ' + w.tgl + ' ' + w.bulan + ' ' + w.tahun + '. Pilih tanggal untuk meninjau rekap atau riwayat.' });
    const i = m.contentEl.createEl('input', { type: 'date', cls: 'docu-input' }); i.value = w.ymd;
    const bar = m.contentEl.createDiv({ cls: 'docu-form-actions is-wrap' });
    [['Rekap Harian', 'harian'], ['Rekap Mingguan', 'mingguan'], ['Rekap Bulanan', 'bulanan']].forEach((x) => {
      const b = bar.createEl('button', { cls: 'mod-cta docu-btn-primary', text: x[0] }); b.onclick = () => { m.close(); this.s.laporanF = { periode: x[1], tanggal: i.value }; this.go('laporan'); };
    });
    bar.createEl('button', { text: 'Riwayat tanggal ini' }).onclick = () => { m.close(); this.go('riwayat', { riwayatF: { jenis: '', q: '', dari: i.value, sampai: i.value } }); };
    m.open();
  }
}
function createSpanText(t, cls) { const s = document.createElement('span'); s.textContent = t; if (cls) s.className = cls; return s; }

/* ==========================================================================
 * PENGATURAN
 * ========================================================================== */
class DocUSettingTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.p = plugin; }
  display() {
    const c = this.containerEl, st = this.p.settings; c.empty(); c.addClass('docu-settings');
    const hero = c.createDiv({ cls: 'docu-set-hero' });
    hero.createDiv({ cls: 'docu-set-title', text: 'DocUsaha (Doc-U) v' + this.p.manifest.version });
    hero.createDiv({ text: 'Sistem pemantauan stok, transaksi, pengeluaran, gaji & kasbon, piutang, multi-cabang & token 1 bulan — tersinkron ke Google Sheet, bisa dipakai di laptop dan HP.' });

    new Setting(c).setName('Koneksi server').setHeading();
    new Setting(c).setName('Mode demo (tanpa server)').setDesc('Gunakan data contoh lokal untuk mencoba semua fitur. Matikan untuk memakai Google Sheet.')
      .addToggle((t) => t.setValue(st.demo).onChange(async (v) => { st.demo = v; st.session = null; await this.p.saveSettings(); this.p.refreshViews(true); this.display(); }));
    if (st.demo) new Setting(c).setName('Reset data demo').setDesc('Hapus data demo & buat ulang data contoh.').addButton((b) => b.setButtonText('Reset').setWarning().onClick(async () => { this.p.demo.reset(); st.session = null; await this.p.saveSettings(); this.p.refreshViews(true); new Notice('Data demo dibuat ulang'); }));
    const sesi = st.session, admin = sesi && sesi.role !== 'owner';
    const tes = (bt) => bt.setButtonText('Tes koneksi').onClick(async () => {
      try { const r = await this.p.api.raw('ping', {}); new Notice(r.ok ? '✅ Server DocUsaha v' + r.data.versi + ' aktif · ' + r.data.tanggal + ' ' + r.data.jam + ' WITA' : '❌ ' + r.message, 7000); }
      catch (e) { new Notice('❌ ' + e.message, 8000); }
    });
    if (admin) {
      new Setting(c).setName('Server DocUsaha').setDesc(this.p.serverUrl() ? 'Terhubung 🔒 — alamat server disembunyikan. Hanya Owner yang dapat mengubahnya.' : 'Belum terhubung.').addButton(tes);
    } else {
      new Setting(c).setName('Alamat server (URL Web App atau kode koneksi)').setDesc(this.p.serverUrl() ? 'Tersimpan tersamar 🔒. Isi hanya jika ingin mengganti server.' : 'URL hasil Deploy → Web app (berakhiran /exec), atau kode DOCU1-… dari Owner.')
        .addText((t) => { t.inputEl.type = 'password'; t.setPlaceholder(this.p.serverUrl() ? '•••••••• tersimpan' : 'https://script.google.com/…/exec').setValue(''); t.inputEl.addClass('docu-wide-input');
          t.onChange(async (v) => { const u = urlDariKode(v); if (/^https:\/\/script\.google(usercontent)?\.com\//.test(u)) { st.serverKode = kodeDariUrl(u); await this.p.saveSettings(); new Notice('Server disimpan 🔒'); } }); })
        .addButton(tes);
      if (this.p.serverUrl()) new Setting(c).setName('Kode koneksi untuk Admin / HP').setDesc('Berikan kode ini (bukan URL) kepada Admin untuk menghubungkan plugin. Alamat spreadsheet tidak pernah ditampilkan di plugin.')
        .addButton((b) => b.setButtonText('Salin kode koneksi').setCta().onClick(() => salin(st.serverKode)))
        .addButton((b) => b.setButtonText('Kirim via WA').onClick(() => bukaWA('', 'Kode koneksi DocUsaha (tempel di layar "Hubungkan ke Server"):\n\n' + st.serverKode + '\n\nJangan dibagikan ke orang lain.')));
      if (sesi && sesi.role === 'owner') new Setting(c).setName('Google Sheet').setDesc('Alamat sheet diambil dari server, hanya untuk Owner.').addButton((b) => b.setButtonText('Buka Google Sheet').onClick(() => this.p.bukaSheet()));
    }

    new Setting(c).setName('Tampilan & sinkron').setHeading();
    new Setting(c).setName('Layar penuh di HP & tablet').setDesc('Sembunyikan bar navigasi & tombol Obsidian di bagian bawah selama DocUsaha dibuka, supaya tidak menutupi tombol DocUsaha.')
      .addToggle((t) => t.setValue(st.layarPenuh !== false).onChange((v) => this.p.setLayarPenuh(v)));
    new Setting(c).setName('Gaya tampilan').setDesc('Sederhana = tombol besar & menu ringkas, cocok untuk HP dan tablet. Otomatis = sederhana di HP/tablet, lengkap di laptop.')
      .addDropdown((d) => d.addOption('otomatis', 'Otomatis').addOption('sederhana', 'Selalu sederhana').addOption('lengkap', 'Selalu lengkap').setValue(st.tampilan || 'otomatis')
        .onChange(async (v) => { this.p.views().forEach((x) => x.ubahTampilan(v)); if (!this.p.views().length) { st.tampilan = v; await this.p.saveSettings(); } }));
    new Setting(c).setName('Tema').setDesc('Spesifikasi: hijau gradasi & putih bersih.').addDropdown((d) => d.addOption('terang', 'Selalu terang (hijau-putih)').addOption('ikuti', 'Ikuti tema Obsidian').setValue(st.tema).onChange(async (v) => { st.tema = v; await this.p.saveSettings(); this.p.refreshViews(true); }));
    new Setting(c).setName('Zona waktu tampilan').setDesc('Cabang Berau, Tarakan, Samarinda, Palu = WITA.').addDropdown((d) => d.addOption('420', 'WIB (UTC+7)').addOption('480', 'WITA (UTC+8)').addOption('540', 'WIT (UTC+9)').setValue(String(st.tzOffset))
      .onChange(async (v) => { st.tzOffset = Number(v); st.zonaLabel = { 420: 'WIB', 480: 'WITA', 540: 'WIT' }[v]; await this.p.saveSettings(); this.p.refreshViews(true); }));
    new Setting(c).setName('Sinkron otomatis').setDesc('Memperbarui aktivitas terakhir & mendeteksi token yang di-reset.').addDropdown((d) => d.addOption('30', 'Tiap 30 detik').addOption('60', 'Tiap 1 menit').addOption('120', 'Tiap 2 menit').addOption('300', 'Tiap 5 menit').addOption('0', 'Mati (manual)')
      .setValue(String(st.refreshDetik)).onChange(async (v) => { st.refreshDetik = Number(v); await this.p.saveSettings(); this.p.views().forEach((x) => x.resetAuto()); }));
    new Setting(c).setName('Sembunyikan nominal saat dibuka').setDesc('Sama seperti tombol ikon mata di beranda.').addToggle((t) => t.setValue(st.sembunyikanNominal).onChange(async (v) => { st.sembunyikanNominal = v; await this.p.saveSettings(); this.p.refreshViews(false); }));

    new Setting(c).setName('Ekspor & lampiran').setHeading();
    new Setting(c).setName('Folder di vault').setDesc('Laporan (.md), CSV, slip gaji, dan salinan foto nota disimpan di sini.').addText((t) => t.setValue(st.folderEkspor).onChange(async (v) => { st.folderEkspor = v.trim() || 'DocUsaha'; await this.p.saveSettings(); }));
    new Setting(c).setName('Simpan salinan foto nota di vault').setDesc('Selain diunggah ke Google Drive lewat server.').addToggle((t) => t.setValue(st.simpanFotoKeVault).onChange(async (v) => { st.simpanFotoKeVault = v; await this.p.saveSettings(); }));

    new Setting(c).setName('Perangkat & kunci PIN').setHeading();
    new Setting(c).setName('Nama perangkat ini').setDesc('Tampil di daftar Perangkat milik Owner (mis. "HP Siti" / "Laptop Kasir Berau").')
      .addText((t) => t.setPlaceholder(this.p.api.device().nama).setValue(st.deviceNama).onChange(async (v) => { st.deviceNama = v.trim(); await this.p.saveSettings(); }));
    new Setting(c).setName('Kunci PIN di perangkat ini').setDesc(st.pinAktif ? 'Aktif 🔒 · terkunci otomatis setelah ' + this.p.pinMenit() + ' menit tidak aktif.' : 'Tidak aktif.')
      .addButton((b) => b.setButtonText(st.pinAktif ? 'Ubah PIN' : 'Buat PIN').setCta().onClick(() => { this.p.mulaiSetPin(); }))
      .addButton((b) => { b.setButtonText(st.pinAktif ? 'Kunci sekarang' : '—').onClick(() => { if (st.pinAktif) this.p.kunci(); }); })
      .addButton((b) => b.setButtonText('Matikan PIN').setWarning().onClick(async () => {
        const wajib = this.p.views().some((v) => this.p.butuhPin(v.s.data));
        if (wajib) { new Notice('Owner mewajibkan PIN di HP — tidak bisa dimatikan.'); return; }
        st.pinAktif = false; st.pinHash = ''; await this.p.saveSettings(); new Notice('PIN dimatikan'); this.display();
      }));

    new Setting(c).setName('Nota & printer').setHeading();
    const sk = st.struk;
    [['nama', 'Nama toko di nota', 'DocUsaha'], ['alamat', 'Alamat', 'Jl. …'], ['telp', 'Telp / WA', '08…'], ['footer', 'Pesan di bawah nota', 'Terima kasih']].forEach((x) =>
      new Setting(c).setName(x[1]).addText((t) => t.setPlaceholder(x[2]).setValue(sk[x[0]] || '').onChange(async (v) => { sk[x[0]] = v; await this.p.saveSettings(); })));
    new Setting(c).setName('Ukuran kertas').setDesc('Printer thermal 58 mm / 80 mm, atau A5 untuk printer biasa. Di HP Android, gunakan tombol "Bagikan" ke aplikasi printer Bluetooth (mis. RawBT) jika dialog cetak tidak muncul.')
      .addDropdown((d) => d.addOption('58', 'Thermal 58 mm').addOption('80', 'Thermal 80 mm').addOption('A5', 'A5').setValue(sk.kertas || '58').onChange(async (v) => { sk.kertas = v; await this.p.saveSettings(); }));
    new Setting(c).setName('Wajib foto bukti untuk Transfer & QRIS').setDesc('Untuk Tunai dan Kredit foto tetap opsional.').addToggle((t) => t.setValue(st.wajibFotoNonTunai).onChange(async (v) => { st.wajibFotoNonTunai = v; await this.p.saveSettings(); }));

    new Setting(c).setName('Akun & antrean offline').setHeading();
    const s = st.session;
    new Setting(c).setName(s ? 'Masuk sebagai ' + s.nama + ' (' + s.username + ')' : 'Belum login').setDesc(s ? (s.role === 'owner' ? 'Owner · semua cabang' : 'Admin · Cabang ' + s.cabang) + ' · token berlaku s/d ' + s.berlakuSampai : 'Buka panel DocUsaha untuk login.')
      .addButton((b) => b.setButtonText(s ? 'Keluar' : 'Buka DocUsaha').onClick(async () => { if (s) { await this.p.logout(); this.display(); } else this.p.activate(); }));
    new Setting(c).setName('Antrean offline: ' + st.antrean.length + ' transaksi').setDesc('Transaksi yang diinput saat HP/laptop offline dan belum terkirim ke server.')
      .addButton((b) => b.setButtonText('Kirim sekarang').onClick(async () => { try { await this.p.api.kirimAntrean(); } catch (e) { new Notice(e.message); } this.display(); }))
      .addButton((b) => b.setButtonText('Kosongkan').setWarning().onClick(async () => { st.antrean = []; await this.p.saveSettings(); this.display(); }));
    if ((st.antreanGagal || []).length) new Setting(c).setName('Gagal disimpan server: ' + st.antreanGagal.length + ' transaksi').setDesc(st.antreanGagal.slice(-3).map((x) => x.label + ' → ' + x.pesan).join(' · '))
      .addButton((b) => b.setButtonText('Hapus daftar').onClick(async () => { st.antreanGagal = []; await this.p.saveSettings(); this.display(); }));
    if (st.antreanTakTerbaca) new Setting(c).setName('⚠ Antrean offline lama tidak bisa dibuka').setDesc('Kunci perangkat berubah (penyimpanan aplikasi Obsidian dihapus / data disalin dari perangkat lain). Data tetap disimpan tersandi; akan terbaca lagi jika kunci lama kembali.')
      .addButton((b) => b.setButtonText('Buang').setWarning().onClick(async () => { delete st.antreanTakTerbaca; await this.p.saveSettings(); this.display(); }));
    new Setting(c).setName('Keamanan data di perangkat ini').setDesc('Kode sesi login & antrean offline disimpan tersandi (AES) dengan kunci perangkat yang tidak ikut tersalin bersama folder vault. Sesi juga berakhir otomatis jika tidak dipakai beberapa hari (diatur Owner).');

    new Setting(c).setName('Menghubungkan Obsidian di HP').setHeading();
    const g = c.createDiv({ cls: 'docu-set-guide' });
    ['Pasang plugin di HP: lewat plugin BRAT (Beta Reviewers Auto-update Tester) dengan alamat repo GitHub DocUsaha, atau salin folder .obsidian/plugins/docusaha dari laptop.',
      'Aktifkan plugin di Settings → Community plugins.', 'Isi URL Web App yang sama seperti di laptop, lalu login dengan username, password, dan token bulanan.',
      'Semua data tersimpan di Google Sheet, jadi laptop & HP selalu melihat data yang sama. Saat sinyal hilang, transaksi masuk antrean offline.'].forEach((t, i) => { const r = g.createDiv({ cls: 'docu-set-step' }); r.createSpan({ cls: 'docu-set-num', text: String(i + 1) }); r.createSpan({ text: t }); });
  }
}

/* ==========================================================================
 * PLUGIN
 * ========================================================================== */
class DocUsahaPlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.api = new Api(this);
    this.demo = new DemoBackend(this);
    this.registerView(VIEW_TYPE, (leaf) => new DocUView(leaf, this));
    this.addRibbonIcon('store', 'DocUsaha (Doc-U)', () => this.activate());
    this.addCommand({ id: 'buka', name: 'Buka DocUsaha', callback: () => this.activate() });
    this.addCommand({ id: 'kasir', name: 'Kasir: penjualan baru', callback: () => this.withView((v) => new KasirModal(this.app, v).open()) });
    this.addCommand({ id: 'pengeluaran', name: 'Catat pengeluaran harian', callback: () => this.withView((v) => v.formPengeluaran()) });
    this.addCommand({ id: 'barang-masuk', name: 'Catat barang masuk', callback: () => this.withView((v) => v.formBarangMasuk()) });
    this.addCommand({ id: 'sinkron', name: 'Sinkron ulang dengan Google Sheet', callback: () => this.views().forEach((v) => v.refresh()) });
    this.addCommand({ id: 'laporan-harian', name: 'Simpan laporan harian ke catatan', callback: () => this.withView(async (v) => { v.s.laporanF = { periode: 'harian', tanggal: '' }; v.go('laporan'); setTimeout(() => v.eksporLaporanNote(), 1500); }) });
    this.addSettingTab(new DocUSettingTab(this.app, this));
    if (!Platform.isMobile) {
      this.statusEl = this.addStatusBarItem(); this.statusEl.addClass('docu-statusbar');
      this.statusEl.onclick = () => this.activate();
      this.registerInterval(window.setInterval(() => this.tickStatus(), 1000)); this.tickStatus();
    }
    this.registerEvent(this.app.workspace.on('css-change', () => this.views().forEach((v) => v.applyTheme())));
    /* v1.3.1: layar penuh di HP/tablet — bar navigasi & tombol Obsidian disembunyikan selama DocUsaha dibuka */
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.aturLayarPenuh()));
    this.registerEvent(this.app.workspace.on('layout-change', () => this.aturLayarPenuh()));
    if (this.app.workspace.onLayoutReady) this.app.workspace.onLayoutReady(() => this.aturLayarPenuh());
    // Kunci PIN otomatis: saat dibuka, saat tidak aktif, dan saat aplikasi ditinggal
    this.locked = !!(this.settings.pinAktif && this.settings.session);
    this.lastActive = Date.now();
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => this.registerDomEvent(document, ev, () => this.aktif(), { passive: true }));
    this.registerDomEvent(document, 'visibilitychange', () => {
      if (document.hidden) this.hiddenAt = Date.now();
      else if (this.hiddenAt && Date.now() - this.hiddenAt > this.pinMenit() * 60000) this.kunci();
    });
    this.registerInterval(window.setInterval(() => { if (Date.now() - this.lastActive > this.pinMenit() * 60000) this.kunci(); }, 15000));
  }
  onunload() { document.body.removeClass('docu-layar-penuh'); }
  docuAktif() {
    const ws = this.app.workspace;
    try { if (ws.getActiveViewOfType) return !!ws.getActiveViewOfType(DocUView); } catch (e) { /* abaikan */ }
    const l = ws.activeLeaf || (ws.getMostRecentLeaf && ws.getMostRecentLeaf());
    return !!(l && l.view instanceof DocUView);
  }
  aturLayarPenuh() {
    const on = !!(Platform.isMobile && this.settings.layarPenuh !== false && this.docuAktif());
    document.body.toggleClass('docu-layar-penuh', on);
    this.views().forEach((v) => v.root && v.root.toggleClass('is-layar-penuh', on));
  }
  async setLayarPenuh(on) {
    this.settings.layarPenuh = !!on; await this.saveSettings(); this.aturLayarPenuh();
    this.views().forEach((v) => v.renderContent(true));
    new Notice(on ? 'Layar penuh aktif — bar Obsidian disembunyikan. Matikan lewat ikon ⤡ di atas atau Menu.' : 'Layar penuh mati — bar Obsidian tampil lagi.', 5000);
  }
  tickStatus() {
    if (!this.statusEl) return;
    const w = waktu(this.settings.tzOffset), s = this.settings.session;
    this.statusEl.setText('Doc-U · ' + w.jam + ' ' + this.settings.zonaLabel + (s ? ' · ' + (s.role === 'owner' ? 'Owner' : s.cabang) : '') + (this.settings.antrean.length ? ' · ⏳' + this.settings.antrean.length : ''));
  }
  async loadSettings() {
    const raw = (await this.loadData()) || {};
    this.kunciDev = kunciPerangkat(this.app.appId || this.app.vault.getName());
    this.settings = Object.assign({}, DEFAULTS, raw);
    this.settings.struk = Object.assign({}, DEFAULTS.struk, raw.struk || {});
    if (!Array.isArray(this.settings.antrean)) this.settings.antrean = [];
    if (!Array.isArray(this.settings.antreanGagal)) this.settings.antreanGagal = [];
    let ubah = false;
    /* v1.2: buka sandi sesi & antrean offline */
    if (raw.session && raw.session.sidEnc) {
      const sid = await Sandi.dec(this.kunciDev, raw.session.sidEnc);
      if (sid) { this.settings.session = Object.assign({}, raw.session, { sid: sid }); delete this.settings.session.sidEnc; }
      else { this.settings.session = null; this.sesiTakTerbaca = true; }
    } else if (raw.session && raw.session.sid) ubah = true; // sesi v1.1 → disandikan saat disimpan
    if (raw.antreanEnc) {
      const j = await Sandi.dec(this.kunciDev, raw.antreanEnc);
      if (j) { try { this.settings.antrean = JSON.parse(j); } catch (e) { this.settings.antrean = []; } }
      else { this.settings.antrean = []; this.settings.antreanTakTerbaca = raw.antreanEnc; }
    } else if (this.settings.antrean.length) ubah = true;
    delete this.settings.antreanEnc;
    if (raw.serverUrl) { this.settings.serverKode = kodeDariUrl(raw.serverUrl); delete this.settings.serverUrl; ubah = true; }
    if ('sheetUrl' in this.settings) { delete this.settings.sheetUrl; ubah = true; }
    if (!this.settings.deviceId) { this.settings.deviceId = 'D' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 10).toUpperCase(); ubah = true; }
    if (ubah) await this.saveSettings();
  }
  serverUrl() { return urlDariKode(this.settings.serverKode); }
  async siapkanFoto(img) {
    if (!img) return {};
    const out = {};
    if (this.settings.simpanFotoKeVault || this.settings.demo) { try { out.fotoUrl = await this.simpanFoto(img); } catch (e) { console.error(e); } }
    if (!this.settings.demo) out.foto = { name: img.name, mime: img.mime, data: img.data };
    return out;
  }
  async bukaSheet() {
    try { const r = await this.api.call('infoServer', {}); if (r.sheetUrl) window.open(r.sheetUrl); else new Notice('Mode demo tidak memakai Google Sheet.'); }
    catch (e) { new Notice(e.message); }
  }
  /* ---------- Kunci PIN ---------- */
  pinMenit() { const v = this.views().find((x) => x.s.data && x.s.data.keamanan); return Number(v ? v.s.data.keamanan.pinMenit : this.settings.pinMenit) || 5; }
  butuhPin(data) { return !!(data && data.keamanan && data.keamanan.wajibPin && (Platform.isMobile || data.keamanan.pinSemua)); }
  /* v1.2: sidik PIN memakai kunci perangkat (tidak tersimpan di vault) → tidak bisa ditebak dari data.json yang disalin */
  hashPin(pin) { return docuSha256(this.kunciDev + ':' + this.settings.deviceId + ':' + pin + ':docu-pin2'); }
  cekPin(pin) {
    const st = this.settings; if (!st.pinHash) return false;
    if (this.hashPin(pin) === st.pinHash) return true;
    if (docuSha256(st.deviceId + ':' + pin + ':docu-pin') === st.pinHash) { st.pinHash = this.hashPin(pin); this.saveSettings(); return true; } // PIN v1.1
    return false;
  }
  async simpanPin(pin) { this.settings.pinHash = this.hashPin(pin); this.settings.pinAktif = true; this.setupPin = false; this.locked = false; this.lastActive = Date.now(); await this.saveSettings(); }
  mulaiSetPin() { this.setupPin = true; this.closeModals(); this.views().forEach((v) => { v.pinState = null; v.render(); }); this.activate(); }
  closeModals() { Array.from(OPEN_MODALS).forEach((m) => { try { m.close(); } catch (e) { /* abaikan */ } }); }
  kunci() {
    if (!this.settings.pinAktif || !this.settings.session || this.locked) return;
    this.locked = true; this.closeModals();
    this.views().forEach((v) => { v.pinState = null; v.render(); });
  }
  buka() { this.locked = false; if (this.settings.pinGagal) { this.settings.pinGagal = 0; this.saveSettings(); } this.lastActive = Date.now(); this.views().forEach((v) => { v.render(); if (!v.s.data) v.refresh(true); }); }
  async lupaPin() { this.settings.pinAktif = false; this.settings.pinHash = ''; this.locked = false; this.setupPin = false; await this.saveSettings(); await this.logout(); }
  aktif() { this.lastActive = Date.now(); }
  /* v1.2: kode sesi & antrean offline disimpan tersandi (AES-GCM) dengan kunci perangkat */
  async saveSettings() {
    const st = this.settings, out = Object.assign({}, st);
    if (st.session && st.session.sid) {
      const s2 = Object.assign({}, st.session); const sid = s2.sid; delete s2.sid;
      if (this._sidPlain !== sid || !this._sidEnc) { this._sidPlain = sid; this._sidEnc = await Sandi.enc(this.kunciDev, sid); }
      s2.sidEnc = this._sidEnc; out.session = s2;
    }
    if (st.antrean && st.antrean.length) {
      const j = JSON.stringify(st.antrean);
      if (this._antreanJ !== j) { this._antreanJ = j; this._antreanEnc = await Sandi.enc(this.kunciDev, j); }
      out.antreanEnc = this._antreanEnc;
    } else if (st.antreanTakTerbaca) out.antreanEnc = st.antreanTakTerbaca;
    out.antrean = [];
    delete out.antreanTakTerbaca;
    await this.saveData(out);
  }
  views() { return this.app.workspace.getLeavesOfType(VIEW_TYPE).map((l) => l.view).filter((v) => v instanceof DocUView); }
  async activate() {
    let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) { leaf = this.app.workspace.getLeaf('tab'); await leaf.setViewState({ type: VIEW_TYPE, active: true }); }
    this.app.workspace.revealLeaf(leaf);
    return leaf.view;
  }
  async withView(fn) {
    const v = await this.activate();
    if (!this.settings.session || !v.s.data) { new Notice('Login ke DocUsaha terlebih dahulu.'); return; }
    fn(v);
  }
  refreshViews(full) { this.views().forEach((v) => { if (full) { v.s.data = null; v.s.login = { mode: null, msg: '' }; v.render(); if (this.settings.session) v.refresh(true); } else v.render(); }); }
  async forceLogout(msg) {
    if (!this.settings.session) return;
    this.settings.session = null; await this.saveSettings();
    this.views().forEach((v) => { v.s.data = null; v.s.login = { mode: 'login', msg: msg }; v.render(); });
    new Notice('🔒 ' + msg, 8000);
  }
  async logout() {
    try { if (this.settings.session) await this.api.call('logout', {}); } catch (e) { /* abaikan */ }
    this.settings.session = null; this.locked = false; await this.saveSettings();
    this.closeModals();
    this.views().forEach((v) => { v.s.data = null; v.s.login = { mode: 'login', msg: '' }; v.render(); });
  }
  openSettings() { const s = this.app.setting; if (s) { s.open(); s.openTabById(this.manifest.id); } }
  async ensureFolder(path) {
    const parts = normalizePath(path).split('/'); let cur = '';
    for (const p of parts) { cur = cur ? cur + '/' + p : p; if (!(await this.app.vault.adapter.exists(cur))) await this.app.vault.createFolder(cur); }
  }
  async tulisFile(sub, name, data) {
    const dir = normalizePath(this.settings.folderEkspor + '/' + sub); await this.ensureFolder(dir);
    const path = normalizePath(dir + '/' + name.replace(/[\\/:*?"<>|]/g, '-'));
    const f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof TFile) await this.app.vault.modify(f, data); else await this.app.vault.create(path, data);
    return path;
  }
  async tulisCsv(name, rows) {
    const esc = (v) => { v = v === null || v === undefined ? '' : String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const csv = '﻿' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
    const path = await this.tulisFile('Ekspor', name, csv);
    new Notice('File Excel (CSV) disimpan: ' + path, 7000);
    if (!Platform.isMobile && this.app.openWithDefaultApp) { try { this.app.openWithDefaultApp(path); } catch (e) { /* abaikan */ } }
    return path;
  }
  /* v1.5.0: PDF laporan. Laptop: lewat unduhan biasa. HP: disimpan di vault, lalu dibagikan lewat menu Bagikan */
  async simpanPdf(nama, buf) {
    const dir = normalizePath(this.settings.folderEkspor + '/Laporan PDF'); await this.ensureFolder(dir);
    const path = normalizePath(dir + '/' + nama.replace(/[\\/:*?"<>|]/g, '-')), f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof TFile) await this.app.vault.modifyBinary(f, buf); else if (await this.app.vault.adapter.exists(path)) await this.app.vault.adapter.writeBinary(path, buf); else await this.app.vault.createBinary(path, buf);
    return path;
  }
  async unduhPdf(nama, buf) {
    if (Platform.isMobile) { const path = await this.simpanPdf(nama, buf); new Notice('PDF tersimpan di vault: ' + path + '. Untuk memindahkannya ke folder HP, tekan Bagikan PDF.', 9000); return path; }
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/pdf' })), a = document.createElement('a'); a.href = url; a.download = nama; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    return '';
  }
  async bagikanPdf(nama, buf) {
    /* menu Bagikan harus dibuka langsung dari ketukan, jadi dicoba sebelum menyimpan file */
    try {
      const f = new File([buf], nama, { type: 'application/pdf' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: nama.replace(/\.pdf$/, '') }); return 'bagikan'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'batal'; }
    const path = await this.simpanPdf(nama, buf);
    if (!Platform.isMobile) {
      try {
        const el = window.require && window.require('electron'), rm = el && el.remote, penuh = this.app.vault.adapter.getFullPath(path);
        if (rm && rm.process && rm.process.platform === 'darwin' && rm.ShareMenu) { new rm.ShareMenu({ filePaths: [penuh] }).popup({ window: rm.getCurrentWindow() }); return 'menu'; }
        const sh = (rm && rm.shell) || (el && el.shell); if (sh && sh.showItemInFolder) { sh.showItemInFolder(penuh); new Notice('Foldernya dibuka. Seret file PDF-nya ke WhatsApp atau email.', 8000); return 'folder'; }
      } catch (e) { console.error(e); }
    }
    if (this.app.openWithDefaultApp) { try { await this.app.openWithDefaultApp(path); new Notice('PDF dibuka. Bagikan dari aplikasi PDF-nya.', 7000); return 'buka'; } catch (e) { /* lanjut */ } }
    new Notice('PDF tersimpan di vault: ' + path, 9000); return path;
  }
  async simpanFoto(img) {
    const dir = normalizePath(this.settings.folderEkspor + '/Foto Nota'); await this.ensureFolder(dir);
    const w = waktu(this.settings.tzOffset);
    const path = normalizePath(dir + '/nota-' + w.ymd + '-' + w.jam.replace(':', '') + w.detik + '-' + Math.random().toString(36).slice(2, 6) + '.jpg');
    await this.app.vault.createBinary(path, b64ToBuf(img.data));
    return path;
  }
}

module.exports = DocUsahaPlugin;
