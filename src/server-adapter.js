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
