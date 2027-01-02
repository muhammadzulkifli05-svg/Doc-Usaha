// Simulasi Google Apps Script untuk menguji server/Code.gs — node test/gas-sim.js
const fs = require('fs'); const vm = require('vm'); const crypto = require('crypto');
let pass = 0, failN = 0;
const cek = (c, l, x) => { if (c) { pass++; console.log('ok  ', l); } else { failN++; console.log('FAIL', l, x === undefined ? '' : JSON.stringify(x)); } };

function Sheet(name) {
  this.name = name; this.data = []; this.formulas = {};
}
Sheet.prototype = {
  getName() { return this.name; },
  getLastRow() { for (let i = this.data.length - 1; i >= 0; i--) if ((this.data[i] || []).some((v) => v !== '' && v != null)) return i + 1; return 0; },
  getLastColumn() { return Math.max(0, ...this.data.map((r) => { let n = 0; (r || []).forEach((v, j) => { if (v !== '' && v != null) n = j + 1; }); return n; })); },
  cell(r, c) { const row = this.data[r - 1] || []; const v = row[c - 1]; return v === undefined ? '' : v; },
  put(r, c, v) { while (this.data.length < r) this.data.push([]); const row = this.data[r - 1]; while (row.length < c) row.push(''); if (typeof v === 'string' && v.charAt(0) === "'") v = v.slice(1); row[c - 1] = v; },
  getRange(r, c, nr, nc) { const sh = this; nr = nr || 1; nc = nc || 1; return {
    getValues() { const o = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push(sh.cell(r + i, c + j)); o.push(row); } return o; },
    getDisplayValues() { return this.getValues().map((rw) => rw.map((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v)))); },
    setValues(v) { if (sh.name.indexOf('DU_') === 0 && r + nr - 1 > sh.getMaxRows()) throw new Error('di luar batas baris ' + sh.name); if (v.length !== nr || v[0].length !== nc) throw new Error('ukuran tidak cocok'); v.forEach((rw, i) => rw.forEach((x, j) => sh.put(r + i, c + j, x))); return this; },
    getValue() { return sh.cell(r, c); }, setValue(v) { sh.put(r, c, v); return this; },
    getFormula() { return sh.formulas[r + ':' + c] || ''; },
    clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) sh.put(r + i, c + j, ''); return this; },
    setFontWeight() { return this; }, setFontColor() { return this; }, setBackground() { return this; }
  }; },
  appendRow(v) { const r = this.getLastRow() + 1; v.forEach((x, j) => this.put(r, j + 1, x)); },
  setFrozenRows() {},
  maks: 12, getMaxRows() { return Math.max(this.maks, this.getLastRow()); }, insertRowsAfter(r, n) { this.maks = this.getMaxRows() + n; },
  getDataRange() { return this.getRange(1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn())); }
};
const sheets = {};
const ss = { getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = new Sheet(n)), getId: () => 'SIM', getUrl: () => 'https://docs.google.com/spreadsheets/d/SIM' };
const props = {};
let nowMs = Date.parse('2026-12-10T02:00:00Z');
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { if (a.length === 0) super(nowMs); else super(...a); } static now() { return nowMs; } }
const logs = [];
const sb = {
  Date: FakeDate, Math, JSON, console,
  SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, flush() {}, getUi: () => { throw new Error('no ui'); } },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
  Utilities: { getUuid: () => crypto.randomUUID(), formatDate: (d, tz, f) => { const x = new RealDate(d.getTime() + 8 * 3600000); const p = (n) => String(n).padStart(2, '0'); const ymd = x.getUTCFullYear() + '-' + p(x.getUTCMonth() + 1) + '-' + p(x.getUTCDate()); return f === 'yyyy-MM-dd' ? ymd : ymd + 'T' + p(x.getUTCHours()) + ':' + p(x.getUTCMinutes()) + ':' + p(x.getUTCSeconds()); },
    base64Decode: (s) => Buffer.from(s, 'base64'), newBlob: () => ({}) },
  Session: { getScriptTimeZone: () => 'Asia/Makassar', getEffectiveUser: () => ({ getEmail: () => 'x@y' }) },
  ContentService: { createTextOutput: (t) => ({ t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
  Logger: { log: (m) => logs.push(String(m)) },
  ScriptApp: { getProjectTriggers: () => [], deleteTrigger() {}, newTrigger: () => { const b = { timeBased: () => b, everyHours: () => b, everyDays: () => b, atHour: () => b, onMonthDay: () => b, nearMinute: () => b, create: () => b }; return b; } },
  DriveApp: { getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({ createFile: () => ({ setSharing() {}, getUrl: () => 'https://drive/x' }) }), Access: {}, Permission: {} },
  UrlFetchApp: { fetch: () => ({ getResponseCode: () => 500, getContentText: () => '{"status":false,"reason":"sim"}' }) },
  MailApp: { sendEmail() {} }
};
vm.createContext(sb);
vm.runInContext(fs.readFileSync(__dirname + '/../server/Code.gs', 'utf8'), sb);
const post = (body) => JSON.parse(sb.doPost({ postData: { contents: JSON.stringify(body) } }).t);

// tab buku stok cabang milik user (format: tanggal di baris KELUAR, lalu STOK, lalu MASUK)
const bk = sheets['CABANG BERAU'] = new Sheet('CABANG BERAU');
bk.data = [
  ['TANGGAL', 'KET', 'AG 150 (100 KG)', '50 S1 (20 KG)'],
  ['', '', '', ''],
  ['', '', '', ''],
  [new FakeDate(2026, 11, 8), 'KELUAR', 2, ''], ['', 'STOK', 40, 30], ['', 'MASUK', '', ''],
  [new FakeDate(2026, 11, 9), 'KELUAR', '', ''], ['', 'STOK', 40, 30], ['', 'MASUK', '', ''],
  [new FakeDate(2026, 11, 10), 'KELUAR', '', ''], ['', 'STOK', '', ''], ['', 'MASUK', '', '']
];

const msg = sb.setup();
cek(/KUNCI SETUP/.test(msg) && sheets.DU_Operasi && sheets.DU_Sesi.data[0].indexOf('kunciHash') >= 0, 'setup membuat tab DU_ (termasuk DU_Operasi & kolom baru)');
const key = props.DOCU_SETUP_KEY;
const st = post({ action: 'setupOwner', payload: { username: 'owner', password: 'rahasia1', setupKey: key } });
cek(st.ok && st.versi === '1.6.2', 'buat Owner lewat doPost, balasan membawa versi 1.6.2', st.message);
const tok = Object.fromEntries(st.data.tokens.map((t) => [t.scope, t.token]));
const dev = { id: 'D1', nama: 'Laptop', platform: 'Mac', k: 'kunci-laptop-123' };
const lg = post({ action: 'login', payload: { username: 'owner', password: 'rahasia1', token: tok.OWNER }, device: dev, versi: '1.2.0' });
cek(lg.ok, 'login Owner', lg.message);
const sid = lg.data.sid;
const sesiRow = sheets.DU_Sesi.data[1];
cek(sesiRow[0] !== sid && String(sesiRow[0]).length === 64, 'kolom sid di DU_Sesi berisi sidik, bukan kode asli');
const H = (action, payload) => post({ action, payload, sid, device: dev, versi: '1.2.0' });
cek(!post({ action: 'bootstrap', payload: {}, sid, device: { id: 'D1', k: 'salah' } }).ok, 'sid tanpa kunci perangkat ditolak');
const lg2 = post({ action: 'login', payload: { username: 'owner', password: 'rahasia1', token: tok.OWNER }, device: dev, versi: '1.2.0' });
const H2 = (action, payload) => post({ action, payload, sid: lg2.data.sid, device: dev, versi: '1.2.0' });
cek(H2('saveBarang', { sku: 'AG150', cabang: 'SEMUA', nama: 'AG 150', kategori: 'Gabus', ukuran: '100 KG', hargaGrosir: 85000, hargaEceran: 95000, hpp: 60000, kolomBuku: 'AG 150 (100 KG)' }).ok, 'simpan barang');
cek(H2('penyesuaianStok', { cabang: 'Berau', sku: 'AG150', stok: 50 }).ok, 'stok opname 50');
// penjualan hari ini (10 Des) → KELUAR baris 10 Des + STOK
const pj = H2('penjualan', { cabang: 'Berau', items: [{ sku: 'AG150', qty: 5 }], metode: 'Tunai', _opId: 'OP-A' });
cek(pj.ok, 'penjualan tunai', pj.message);
cek(bk.cell(10, 3) === 5 && bk.cell(11, 3) === 45, 'buku stok: KELUAR 10 Des = 5, STOK = 45', [bk.cell(10, 3), bk.cell(11, 3)]);
// kirim ulang opId sama
const pj2 = H2('penjualan', { cabang: 'Berau', items: [{ sku: 'AG150', qty: 5 }], metode: 'Tunai', _opId: 'OP-A' });
cek(pj2.ok && pj2.data.duplikat && bk.cell(10, 3) === 5, 'kiriman ulang (opId sama) tidak dobel di transaksi & buku stok');
// scan laporan 8 Des (tanggal lampau) lewat simpanScan
const sc = H2('simpanScan', { cabang: 'Berau', tanggal: '2026-12-08', penjualan: [{ pemesan: '', metode: 'Tunai', items: [{ sku: 'AG150', qty: 3 }] }] });
cek(sc.ok && sc.data.hasil[0].ok, 'simpan scan tanggal 8 Des', sc.message || sc.data);
cek(bk.cell(4, 3) === 5 && bk.cell(5, 3) === 40 && bk.cell(10, 3) === 5, 'buku stok: KELUAR 8 Des 2→5, STOK 8 Des tidak ditimpa, baris hari ini tetap', [bk.cell(4, 3), bk.cell(5, 3), bk.cell(10, 3)]);
// barang masuk → baris MASUK hari ini
cek(H2('barangMasuk', { cabang: 'Berau', sku: 'AG150', qty: 20, hargaBeli: 66000, bayar: 'Belum Dibayar' }).ok, 'barang masuk 20');
cek(bk.cell(12, 3) === 20, 'buku stok: MASUK 10 Des = 20', bk.cell(12, 3));
// hapus penjualan hari ini → KELUAR berkurang
const rw = H2('riwayat', { cabang: 'Berau', jenis: 'PENJUALAN' }).data.transaksi;
const hariIni = rw.find((t) => t.tanggal === '2026-12-10');
cek(H2('hapusTransaksi', { id: hariIni.id, alasan: 'uji' }).ok, 'hapus penjualan hari ini');
cek(bk.cell(10, 3) === '' && bk.cell(11, 3) === 67, 'buku stok: KELUAR 10 Des kembali kosong, STOK = 67 (50−5−3+20+5)', [bk.cell(10, 3), bk.cell(11, 3)]);
// v1.4: Sheet lama (tanpa kolom & tab baru) langsung bisa dipakai, laporan mulai 22-11
const potong = (tab, kolom) => { const sh = sheets['DU_' + tab], n = kolom.length; sh.data = sh.data.map((r) => r.slice(0, sh.data[0].length - n)); };
potong('Barang', ['nonaktif']); potong('Piutang', ['lama', 'catatan']); potong('Kasbon', ['tanggal']); delete sheets.DU_Laporan;
const da = H2('simpanDataAwal', { cabang: 'Berau', tanggal: '2026-11-22', kas: 877000, stok: { '75TS1': 208, NEW: 392 } });
cek(da.ok && sheets.DU_Barang.data[0].indexOf('nonaktif') > 0, 'data awal 22-11 tersimpan, kolom baru dibuat sendiri', da.message);
const bkSebelum = JSON.stringify(bk.data);
const jl = H2('laporanTx', { cabang: 'Berau', tanggal: '2026-11-22', jenis: 'penjualan', _opId: 'OP-L', data: { metode: 'Tunai', items: [{ sku: '75TS1', qty: 3, harga: 130000 }] } });
cek(jl.ok && jl.data.isi.kas.akhir === 1267000, 'penjualan 22-11 lewat laporan', jl.message || jl.data.isi.kas);
const jl2 = H2('laporanTx', { cabang: 'Berau', tanggal: '2026-11-22', jenis: 'penjualan', _opId: 'OP-L', data: { metode: 'Tunai', items: [{ sku: '75TS1', qty: 3, harga: 130000 }] } });
cek(jl2.ok && jl2.data.duplikat && H2('laporanHarian', { cabang: 'Berau', tanggal: '2026-11-22' }).data.keluar === 3, 'kiriman ulang laporan tidak dobel');
cek(JSON.stringify(bk.data) === bkSebelum, 'tab buku stok lama tidak diubah oleh laporan tanggal lama');
const kl = H2('kreditLama', { cabang: 'Berau', nama: 'Pak Renta', tanggal: '2026-11-13', total: 850000 });
const uk = H2('ubahKreditLama', { id: kl.data.piutang.id, nama: 'Pak Renta', tanggal: '2026-11-13', total: 8500000 }), bp = sheets.DU_Piutang.data;
cek(uk.ok && bp.some((r) => r[bp[0].indexOf('id')] === kl.data.piutang.id && Number(r[bp[0].indexOf('total')]) === 8500000 && Number(r[bp[0].indexOf('sisa')]) === 8500000), 'v1.4.3: ubah kredit lama tersimpan di Sheet', uk.message);
H2('ubahKreditLama', { id: kl.data.piutang.id, nama: 'Pak Renta', tanggal: '2026-11-13', total: 850000 });
const by = H2('laporanTx', { cabang: 'Berau', tanggal: '2026-11-22', jenis: 'bayarKredit', data: { piutangId: kl.data.piutang.id, nominal: 850000, sumber: 'Kas Laci' } });
cek(by.ok && by.data.piutang.status === 'Lunas', 'kredit lama dibayar penuh = lunas', by.message);
H2('kreditLama', { cabang: 'Berau', nama: 'Tk. Renta', tanggal: '2026-11-12', total: 500000 });
const gn = H2('gabungNama', { cabang: 'Berau', dari: 'Pak Renta', ke: 'tk. renta' }), dt = sheets.DU_Transaksi.data, dl = sheets.DU_Pelanggan.data, nmP = bp.map((r) => r[bp[0].indexOf('nama')]);
cek(gn.ok && nmP.filter((x) => x === 'Tk. Renta').length === 2 && nmP.indexOf('Pak Renta') < 0 && dt.some((r) => r[dt[0].indexOf('ref')] === 'Tk. Renta') && !dt.some((r) => r[dt[0].indexOf('ref')] === 'Pak Renta') && !dl.some((r) => r[dl[0].indexOf('nama')] === 'Pak Renta'), 'v1.6.2: gabung nama tersimpan di Sheet', gn.message || nmP);
const sl = H2('simpanLaporan', { cabang: 'Berau', tanggal: '2026-11-22', fisik: 2117000 });
cek(sl.ok && H2('laporanHarian', { cabang: 'Berau', tanggal: '2026-11-22' }).data.status === 'Tersimpan' && sheets.DU_Laporan.getLastRow() === 2, 'laporan tersimpan di tab DU_Laporan', sl.message);
cek(H2('laporanHarian', { cabang: 'Berau', tanggal: '2026-11-23' }).data.kas.awal === 2117000, 'saldo 23-11 melanjutkan 22-11');
// v1.5.1: balasan simpan membawa data layar yang sama persis dengan bootstrap, dan akses Sheet tetap hemat
const mt = (action, payload) => post({ action, payload, sid: lg2.data.sid, device: dev, versi: '1.2.0', muat: 'Berau' }), boot = () => JSON.stringify(H2('bootstrap', { cabang: 'Berau' }).data);
[['uangMasuk', { cabang: 'Berau', nominal: 5000, keterangan: 'uji', sumber: 'Kas Laci' }], ['barangMasuk', { cabang: 'Berau', sku: 'NEW', qty: 4, bayar: 'Belum Dibayar' }], ['laporanTx', { cabang: 'Berau', tanggal: '2026-12-09', jenis: 'penjualan', _opId: 'MT1', data: { nama: 'Toko Muat', metode: 'Kredit', items: [{ sku: '75TS1', qty: 2, harga: 130000 }, { sku: 'NEW', qty: 3, harga: 90000 }] } }]]
  .forEach((x) => { const r = mt(x[0], x[1]); cek(r.ok && r.muat && r.muat.cabang === 'Berau' && JSON.stringify(r.muat.isi) === boot(), 'v1.5.1: data layar setelah ' + x[0] + ' = bootstrap', r.message); });
cek(!mt('bootstrap', { cabang: 'Berau' }).muat && !mt('uangMasuk', { cabang: 'Berau', nominal: -1 }).muat, 'v1.5.1: hanya dikirim setelah berhasil menyimpan');
const setSebelum = JSON.stringify(sheets.DU_Operasi.data), dup = mt('laporanTx', { cabang: 'Berau', tanggal: '2026-12-09', jenis: 'penjualan', _opId: 'MT1', data: {} });
cek(dup.ok && dup.data.duplikat && JSON.stringify(sheets.DU_Operasi.data) === setSebelum, 'v1.5.1: kode transaksi yang sama tetap tidak dobel');
// batas login
let m = '';
for (let i = 0; i < 5; i++) m = post({ action: 'login', payload: { username: 'owner', password: 'x', token: tok.OWNER } }).message;
cek(/dikunci/.test(m), 'login dikunci setelah 5x salah (lewat Code.gs)', m);
// notif gagal + tugas terjadwal + bersihkan
H2('saveNotif', { aktif: true, nomor: '0812', token: 't' });
H2('tesNotif', {});
sb.notifTerjadwal();
const nf = sheets.DU_Notifikasi.data.slice(1).filter((r) => r[0]);
cek(nf.length && String(nf[nf.length - 1][7]) === '2', 'notifTerjadwal mencoba ulang WA yang gagal (coba = 2)', nf.map((r) => r[7]));
nowMs += 45 * 86400000;
const bersih = sb.bersihkanSesi();
cek(Array.isArray(bersih) && bersih.some((x) => /Sesi/.test(x)) && bersih.some((x) => /Operasi/.test(x)), 'bersihkanSesi membersihkan sesi lama & kode anti-dobel lama', bersih);
cek(sheets.DU_Transaksi.getLastRow() > 3, 'transaksi tidak ikut dihapus');
cek(JSON.parse(sb.doGet().t).data.versi === '1.6.2', 'doGet (cek server) = versi 1.6.2');
console.log('\n' + pass + ' lolos, ' + failN + ' gagal');
if (failN) process.exitCode = 1;
