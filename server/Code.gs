/* DocUsaha (Doc-U) — server Apps Script v1.6.2 — dibuat otomatis oleh build.mjs dari folder src/. */
/* ==========================================================================
 * CARA MEMASANG / MEMPERBARUI (server v1.6.2)
 * 1. Buka Google Sheet DocUsaha → Ekstensi → Apps Script.
 * 2. Hapus SELURUH isi Code.gs, tempel seluruh file ini, klik Simpan (ikon disket).
 * 3. Pasang baru  : jalankan fungsi "setup" (pilih di atas → Jalankan), lalu
 *                   Terapkan → Deployment baru → Aplikasi web (Jalankan sebagai: Saya, Akses: Siapa saja).
 *    Memperbarui  : Terapkan → Kelola deployment → ✏️ → Versi: "Versi baru" → Terapkan.
 *                   URL /exec tetap sama, plugin tidak perlu diubah.
 * 4. Jangan menulis ID / alamat spreadsheet di file ini.
 * ========================================================================== */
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


/* ==========================================================================
 * DocUsaha (Doc-U) — SERVER GOOGLE APPS SCRIPT
 * Penyimpanan: Google Sheet DocUsaha (tab berawalan DU_)
 * Tab lama Anda (CABANG TARAKAN, CABANG BERAU, dst.) TIDAK diubah strukturnya;
 * jika SINKRON_BUKU_STOK = true, jumlah barang keluar ikut ditambahkan ke baris
 * "KELUAR" pada tanggal yang sama di tab cabang terkait.
 * ========================================================================== */

// Kosongkan jika skrip dibuat dari menu Ekstensi → Apps Script di dalam Sheet (disarankan).
// ID tidak perlu ditulis di sini agar alamat spreadsheet tidak tersebar.
var SPREADSHEET_ID = '';
var PREFIX = 'DU_';
var SINKRON_BUKU_STOK = true;
var FOLDER_NOTA = 'DocUsaha - Foto Nota';
var HEADER_BG = '#0D7A3E';

/* ---------------- akses spreadsheet ---------------- */
function docuSS_() {
  if (docuSS_.c) return docuSS_.c;
  var ss = null;
  if (SPREADSHEET_ID) { try { ss = SpreadsheetApp.openById(SPREADSHEET_ID); } catch (e) { ss = null; } }
  if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) { var id = PropertiesService.getScriptProperties().getProperty('DOCU_SHEET_ID'); if (id) ss = SpreadsheetApp.openById(id); }
  if (!ss) throw new Error('Spreadsheet tidak ditemukan. Buat skrip dari menu Ekstensi → Apps Script di Sheet DocUsaha.');
  docuSS_.c = ss;
  return ss;
}

function docuEnsureSheet_(ss, t) {
  var name = PREFIX + t, sh = ss.getSheetByName(name), cols = DOCU_TABLES[t];
  if (!sh) sh = ss.insertSheet(name);
  var head = sh.getRange(1, 1, 1, cols.length);
  head.setValues([cols]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground(HEADER_BG);
  sh.setFrozenRows(1);
  return sh;
}

function docuFmtDate_(v) {
  return Utilities.formatDate(v, Session.getScriptTimeZone() || 'Asia/Makassar', "yyyy-MM-dd'T'HH:mm:ss");
}

function docuToCell_(k, v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') v = JSON.stringify(v);
  if (DOCU_TEXT_COLS.indexOf(k) >= 0 && v !== '') return "'" + String(v);
  return v;
}

/* ---------------- store berbasis Sheet ----------------
 * v1.5.1 (lebih cepat): satu tab dibaca dengan satu panggilan, tab yang hanya ditambah barisnya tidak dibaca,
 * dan semua perubahan dalam satu permintaan dikumpulkan lalu ditulis sekaligus sebelum kunci dilepas. */
function DocuSheetStore_() {
  var ss = docuSS_(), cache = {}, lembar = {}, tunda = {}, terkunci = false, self = {};
  function sheet(t) { return lembar[t] || (lembar[t] = ss.getSheetByName(PREFIX + t) || docuEnsureSheet_(ss, t)); }
  function antre(t) { return tunda[t] || (tunda[t] = { baru: [], ubah: {} }); }
  function load(t) {
    if (cache[t]) return cache[t];
    var sh = sheet(t), cols = DOCU_TABLES[t], out = [], vals = sh.getDataRange().getValues();
    if (vals[0].length < cols.length) docuEnsureSheet_(ss, t); // kolom baru versi terbaru
    for (var i = 1; i < vals.length; i++) {
      var o = { __row: i + 1 }, empty = true;
      for (var j = 0; j < cols.length; j++) {
        var v = vals[i][j]; if (v === undefined) v = '';
        if (v instanceof Date) v = docuFmtDate_(v);
        o[cols[j]] = v;
        if (v !== '' && v !== null) empty = false;
      }
      if (!empty) out.push(o);
    }
    if (tunda[t]) tunda[t].baru.forEach(function (b) { out.push(b.obj); });
    cache[t] = { rows: out };
    return cache[t];
  }
  function rowValues(t, obj) { return DOCU_TABLES[t].map(function (k) { return docuToCell_(k, obj[k]); }); }
  self.rows = function (t) { return load(t).rows; };
  self.insert = function (t, obj) {
    DOCU_TABLES[t].forEach(function (k) { if (obj[k] === undefined || obj[k] === null) obj[k] = ''; });
    if (terkunci) { var a = antre(t); obj.__baru = a.baru.length; a.baru.push({ obj: obj, vals: rowValues(t, obj) }); }
    else { var sh = sheet(t); sh.appendRow(rowValues(t, obj)); obj.__row = sh.getLastRow(); }
    if (cache[t]) cache[t].rows.push(obj);
    return obj;
  };
  self.save = function (t, obj) {
    if (obj.__baru !== undefined) { antre(t).baru[obj.__baru].vals = rowValues(t, obj); return obj; }
    if (!obj.__row) return self.insert(t, obj);
    if (terkunci) antre(t).ubah[obj.__row] = rowValues(t, obj);
    else sheet(t).getRange(obj.__row, 1, 1, DOCU_TABLES[t].length).setValues([rowValues(t, obj)]);
    return obj;
  };
  /* tulis semua perubahan: baris yang berurutan digabung menjadi satu panggilan */
  function tulis() {
    var semua = tunda; tunda = {};
    Object.keys(semua).forEach(function (t) {
      var a = semua[t], sh = sheet(t), lebar = DOCU_TABLES[t].length, no = Object.keys(a.ubah).map(Number).sort(function (x, y) { return x - y; });
      for (var i = 0; i < no.length;) {
        var k = i + 1; while (k < no.length && no[k] === no[k - 1] + 1) k++;
        sh.getRange(no[i], 1, k - i, lebar).setValues(no.slice(i, k).map(function (r) { return a.ubah[r]; })); i = k;
      }
      var n = a.baru.length; if (!n) return;
      var mulai = sh.getLastRow() + 1;
      if (n === 1) sh.appendRow(a.baru[0].vals);
      else {
        var muat = sh.getMaxRows(); if (mulai + n - 1 > muat) sh.insertRowsAfter(muat, mulai + n - 1 - muat);
        sh.getRange(mulai, 1, n, lebar).setValues(a.baru.map(function (b) { return b.vals; }));
      }
      a.baru.forEach(function (b, x) { delete b.obj.__baru; b.obj.__row = mulai + x; });
    });
  }
  /* cari kode transaksi tanpa membaca seluruh tab DU_Operasi (isinya besar) */
  self.cariOperasi = function (opId) {
    var a = tunda.Operasi, cocok = a && a.baru.filter(function (b) { return String(b.obj.opId) === opId; })[0]; if (cocok) return cocok.obj;
    var sh = sheet('Operasi'), last = sh.getLastRow(); if (last < 2) return null;
    var ids = sh.getRange(2, 1, last - 1, 1).getValues(), cols = DOCU_TABLES.Operasi;
    for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === opId) { var v = sh.getRange(i + 2, 1, 1, cols.length).getValues()[0], o = { __row: i + 2 }; cols.forEach(function (k, j) { o[k] = v[j]; }); return o; }
    return null;
  };
  self.rewrite = function (t, list) {
    var sh = sheet(t), cols = DOCU_TABLES[t], last = sh.getLastRow();
    if (last >= 2) sh.getRange(2, 1, last - 1, cols.length).clearContent();
    if (list.length) sh.getRange(2, 1, list.length, cols.length).setValues(list.map(function (o) { return rowValues(t, o); }));
    delete cache[t];
  };
  self.lock = function (fn) {
    var l = LockService.getScriptLock();
    l.waitLock(25000);
    cache = {}; tunda = {}; terkunci = true;
    try { return fn(); }
    finally { terkunci = false; try { tulis(); SpreadsheetApp.flush(); } finally { l.releaseLock(); } }
  };
  self.flush = function () { SpreadsheetApp.flush(); };
  return self;
}

/* ---------------- foto nota -> Google Drive ---------------- */
function docuFolder_() {
  var it = DriveApp.getFoldersByName(FOLDER_NOTA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NOTA);
}
function docuSaveFile_(cabang, f) {
  var data = String(f.data || '').replace(/^data:[^,]+,/, '');
  if (!data) return '';
  var name = (f.name || ('nota-' + Date.now() + '.jpg')).replace(/[^\w.\- ]/g, '_');
  var blob = Utilities.newBlob(Utilities.base64Decode(data), f.mime || 'image/jpeg', cabang + ' - ' + name);
  var file = docuFolder_().createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* kebijakan domain */ }
  return file.getUrl();
}

/* ---------------- sinkron ke tab buku stok cabang ---------------- */
/* v1.2:
 *  - ditulis ke kelompok baris TANGGAL TRANSAKSI (scan laporan hari lalu tidak lagi masuk ke baris hari ini)
 *  - mendukung baris KELUAR dan MASUK (MASUK hanya jika barisnya sudah ada di tab Anda)
 *  - qty negatif = membatalkan (saat transaksi dihapus / diedit)
 *  - baris STOK hanya diisi untuk hari ini (stok tanggal lampau tidak ditimpa angka stok sekarang)
 *  - judul kolom dibaca sekali per permintaan (lebih cepat) */
var docuBukuCache_ = {};
function docuNorm_(s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); }
function docuSameDay_(v, tanggal) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone() || 'Asia/Makassar', 'yyyy-MM-dd') === tanggal;
  var s = String(v || '').trim(); if (!s) return false;
  var p = tanggal.split('-'), y = +p[0], m = +p[1], d = +p[2];
  var q = s.split(/[\/\-.]/).map(Number);
  if (q.length !== 3) return false;
  if (q[2] < 100) q[2] += 2000;
  return (q[2] === y && ((q[0] === m && q[1] === d) || (q[0] === d && q[1] === m))) || (q[0] === y && q[1] === m && q[2] === d);
}
function docuBukuSheet_(cabang) {
  var key = 'sh:' + cabang;
  if (key in docuBukuCache_) return docuBukuCache_[key];
  var ss = docuSS_(), up = cabang.toUpperCase(), sh = null;
  ['CABANG ' + up, up, 'Cabang ' + cabang, cabang].some(function (n) { sh = ss.getSheetByName(n); return !!sh; });
  docuBukuCache_[key] = sh;
  return sh;
}
function docuBukuStok_(cabang, barang, qty, jenis, tanggal, hariIni) {
  if (!SINKRON_BUKU_STOK || (jenis !== 'KELUAR' && jenis !== 'MASUK') || !Number(qty)) return;
  var sh = docuBukuSheet_(cabang); if (!sh) return;
  var lastCol = sh.getLastColumn(), lastRow = Math.max(sh.getLastRow(), 3);
  var ck = 'col:' + cabang, cols = docuBukuCache_[ck];
  if (!cols) {
    cols = {};
    var head = sh.getRange(1, 1, 3, lastCol).getDisplayValues();
    for (var r = 0; r < 3; r++) for (var j = 0; j < lastCol; j++) { var k = docuNorm_(head[r][j]); if (k && !cols[k]) cols[k] = j + 1; }
    docuBukuCache_[ck] = cols;
  }
  var col = cols[docuNorm_(barang.kolomBuku || barang.nama)];
  if (!col) return;
  var ab = sh.getRange(1, 1, lastRow, 2).getValues(), mulai = -1, row = -1, stokRow = -1;
  for (var i = 0; i < ab.length; i++) if (docuSameDay_(ab[i][0], tanggal)) { mulai = i; break; }
  if (mulai >= 0) {
    for (var x = mulai; x < ab.length; x++) {
      if (x > mulai && String(ab[x][0]).trim() !== '') break; // kelompok tanggal berikutnya
      var lab = String(ab[x][1]).trim().toUpperCase();
      if (lab === jenis && row < 0) row = x + 1;
      if (lab === 'STOK' && stokRow < 0) stokRow = x + 1;
    }
  }
  if (row < 0) {
    if (mulai >= 0 || jenis !== 'KELUAR' || tanggal !== hariIni || qty < 0) {
      if (tanggal !== hariIni || mulai >= 0) Logger.log('Buku stok ' + cabang + ': baris ' + jenis + ' tanggal ' + tanggal + ' tidak ditemukan — dilewati (' + barang.nama + ' ' + qty + ')');
      return;
    }
    var p = tanggal.split('-');
    sh.appendRow([new Date(+p[0], +p[1] - 1, +p[2]), 'KELUAR']);
    row = sh.getLastRow();
    sh.appendRow(['', 'STOK']);
    stokRow = row + 1;
  }
  var cell = sh.getRange(row, col);
  if (!cell.getFormula()) { var nilai = (Number(cell.getValue()) || 0) + Number(qty); cell.setValue(nilai > 0 ? nilai : ''); }
  if (stokRow > 0 && tanggal === hariIni) {
    var stokCell = sh.getRange(stokRow, col);
    if (!stokCell.getFormula()) stokCell.setValue(Number(barang.stok) || 0);
  }
}

/* ---------------- engine ---------------- */
/* ---------------- rahasia (token WA, API key AI) di Script Properties, bukan di Sheet ---------------- */
function docuGetSecret_(k) { return PropertiesService.getScriptProperties().getProperty('DOCU_SECRET_' + k) || ''; }
function docuSetSecret_(k, v) { PropertiesService.getScriptProperties().setProperty('DOCU_SECRET_' + k, String(v)); }

/* ---------------- WhatsApp gateway ---------------- */
function docuSendWa_(provider, nomor, token, pesan) {
  var no = String(nomor).replace(/[^0-9]/g, ''); if (no.indexOf('0') === 0) no = '62' + no.slice(1);
  var r;
  if (provider === 'callmebot') {
    r = UrlFetchApp.fetch('https://api.callmebot.com/whatsapp.php?phone=' + no + '&text=' + encodeURIComponent(pesan) + '&apikey=' + encodeURIComponent(token), { muteHttpExceptions: true });
    return r.getResponseCode() < 300 ? true : 'HTTP ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 120);
  }
  r = UrlFetchApp.fetch('https://api.fonnte.com/send', { method: 'post', headers: { Authorization: token },
    payload: { target: no, message: pesan, countryCode: '62' }, muteHttpExceptions: true });
  var body = r.getContentText();
  try { var j = JSON.parse(body); return j.status === true ? true : (j.reason || body.slice(0, 120)); } catch (e) { return r.getResponseCode() < 300 ? true : 'HTTP ' + r.getResponseCode(); }
}

/* ---------------- AI pembaca foto laporan (Gemini / Claude) ---------------- */
function docuAiExtract_(o) {
  var img = o.image || {}, data = String(img.data || '').replace(/^data:[^,]+,/, ''), mime = img.mime || 'image/jpeg', r, j;
  if (o.provider === 'anthropic') {
    r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-api-key': o.apiKey, 'anthropic-version': '2023-06-01' },
      payload: JSON.stringify({ model: o.model || 'claude-sonnet-5-5', max_tokens: 4000,
        messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: mime, data: data } }, { type: 'text', text: o.prompt }] }] }) });
    j = JSON.parse(r.getContentText());
    if (r.getResponseCode() >= 300) throw new Error((j.error && j.error.message) || ('HTTP ' + r.getResponseCode()));
    return (j.content || []).map(function (c) { return c.text || ''; }).join('');
  }
  var model = o.model || 'gemini-3.6-flash';
  r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': o.apiKey },
    payload: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: mime, data: data } }, { text: o.prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } }) });
  j = JSON.parse(r.getContentText());
  if (r.getResponseCode() >= 300) throw new Error((j.error && j.error.message) || ('HTTP ' + r.getResponseCode()));
  var parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  return parts.map(function (p) { return p.text || ''; }).join('');
}

function docuEngine_() {
  return createDocUEngine(DocuSheetStore_(), {
    tzOffset: 480,
    uuid: function () { return Utilities.getUuid(); },
    setupKey: PropertiesService.getScriptProperties().getProperty('DOCU_SETUP_KEY'),
    saveFile: docuSaveFile_,
    onStockMove: docuBukuStok_,
    getSecret: docuGetSecret_,
    setSecret: docuSetSecret_,
    sendWa: docuSendWa_,
    aiExtract: docuAiExtract_,
    sheetUrl: function () { return docuSS_().getUrl(); }
  });
}

function docuJson_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* Endpoint utama yang dipanggil plugin Obsidian (laptop & HP) */
function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return docuJson_({ ok: false, code: 'BAD', message: 'Body bukan JSON' }); }
  return docuJson_(docuEngine_().handle(body.action, body.payload, body.sid, { device: body.device, versi: body.versi, muat: body.muat }));
}

/* Buka URL Web App di browser untuk mengecek server hidup */
function doGet() {
  return docuJson_(docuEngine_().handle('ping', {}, null, {}));
}

/* ==========================================================================
 * FUNGSI UNTUK OWNER (jalankan dari editor Apps Script / menu DocUsaha)
 * ========================================================================== */

/* 1x di awal: membuat semua tab DU_, daftar barang, kunci setup, & pemicu otomatis */
function setup() {
  var ss = docuSS_();
  Object.keys(DOCU_TABLES).forEach(function (t) { docuEnsureSheet_(ss, t); });
  var props = PropertiesService.getScriptProperties();
  props.setProperty('DOCU_SHEET_ID', ss.getId());
  var key = props.getProperty('DOCU_SETUP_KEY');
  if (!key) { key = Math.random().toString(36).slice(2, 8).toUpperCase(); props.setProperty('DOCU_SETUP_KEY', key); }
  var store = DocuSheetStore_();
  var n = createDocUEngine(store, { tzOffset: 480 }).seedBarang();
  ScriptApp.getProjectTriggers().forEach(function (tr) {
    if (['rotasiTokenBulanan', 'bersihkanSesi', 'notifTerjadwal'].indexOf(tr.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(tr);
  });
  ScriptApp.newTrigger('notifTerjadwal').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('rotasiTokenBulanan').timeBased().onMonthDay(1).atHour(0).nearMinute(5).create();
  ScriptApp.newTrigger('bersihkanSesi').timeBased().everyDays(1).atHour(3).create();
  var msg = 'DocUsaha siap.\n\nKUNCI SETUP: ' + key + '\n\nBarang awal dibuat: ' + n +
    '\nLangkah berikut: Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone),\n' +
    'salin URL /exec ke pengaturan plugin Obsidian, lalu buat akun Owner pertama memakai kunci setup di atas.';
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* dijalankan dari editor */ }
  return msg;
}

/* Pemicu tanggal 1 pukul 00.05: buat token bulan baru & kirim ke email Owner */
function rotasiTokenBulanan() {
  var eng = createDocUEngine(DocuSheetStore_(), { tzOffset: 480 });
  var list = eng.actions.listToken.fn(null, {}).tokens;
  var body = 'Token DocUsaha bulan ' + list[0].bulan + ':\n\n' + list.map(function (t) { return (t.scope === 'OWNER' ? 'OWNER (Anda)' : 'Cabang ' + t.scope) + ' : ' + t.token; }).join('\n') +
    '\n\nToken berlaku sampai akhir bulan. Kirim token cabang ke Admin masing-masing melalui menu Token di plugin.';
  try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Token DocUsaha ' + list[0].bulan, body); } catch (e) { Logger.log(e); }
  Logger.log(body);
}

/* Pemicu tiap jam: kirim ringkasan harian ke WA Owner pada jam yang diatur */
function notifTerjadwal() {
  try { Logger.log(JSON.stringify(docuEngine_().tugasTerjadwal())); } catch (e) { Logger.log(e); }
}

function lihatTokenBulanIni() {
  var eng = createDocUEngine(DocuSheetStore_(), { tzOffset: 480 });
  var list = eng.actions.listToken.fn(null, {}).tokens;
  var msg = list.map(function (t) { return t.scope + ' : ' + t.token + ' (berlaku s/d ' + t.berlakuSampai + ')'; }).join('\n');
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert('Token bulan ini\n\n' + msg); } catch (e) { /* editor */ }
  return msg;
}

/* Pemicu harian 03.00 — v1.2: bersihkan data lama agar Sheet tetap ringan & cepat
 *  - Sesi: yang sudah keluar / tidak aktif > 40 hari
 *  - Operasi (kode anti-dobel): > 30 hari
 *  - Notifikasi: > 90 hari
 *  - Aktivitas (umpan beranda): > 180 hari   (Transaksi & Audit TIDAK pernah dihapus) */
function bersihkanSesi() {
  var l = LockService.getScriptLock(); l.waitLock(25000);
  try {
    var store = DocuSheetStore_(), now = Date.now();
    var iso = function (hari) { return new Date(now - hari * 86400000).toISOString(); };
    var info = [];
    var ringkas = function (t, fn) { var all = store.rows(t), keep = all.filter(fn); if (keep.length < all.length) { store.rewrite(t, keep); info.push(t + ': ' + (all.length - keep.length) + ' baris dihapus'); } };
    ringkas('Sesi', function (s) { return String(s.token) && String(s.terakhir) >= iso(40); });
    ringkas('Operasi', function (o) { return String(o.waktu) >= iso(30); });
    ringkas('Notifikasi', function (n) { return String(n.waktu) >= iso(90); });
    ringkas('Aktivitas', function (a) { return String(a.waktu) >= iso(180); });
    Logger.log(info.join('\n') || 'Tidak ada data lama.');
    return info;
  } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('DocUsaha')
      .addItem('1. Setup awal', 'setup')
      .addItem('Lihat token bulan ini', 'lihatTokenBulanIni')
      .addItem('Bersihkan data lama (sesi, log)', 'bersihkanSesi')
      .addToUi();
  } catch (e) { /* bukan skrip terikat */ }
}
