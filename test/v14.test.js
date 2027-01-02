// Tes Laporan Harian v1.4 — memakai buku kas & catatan stok Cabang Berau 22-11 s/d 09-12-2026 — node test/v14.test.js
const fs = require('fs'); const vm = require('vm');
const sb = {}; vm.createContext(sb); vm.runInContext(fs.readFileSync(__dirname + '/../src/core.js', 'utf8') + ';this.createDocUEngine=createDocUEngine;', sb);
let pass = 0, failN = 0;
const cek = (c, l, x) => { if (c) { pass++; console.log('ok  ', l); } else { failN++; console.log('FAIL', l, x === undefined ? '' : JSON.stringify(x)); } };
const db = {}, moves = [], wa = [];
const store = { rows: (t) => (db[t] = db[t] || []), insert: (t, o) => { (db[t] = db[t] || []).push(o); return o; }, save: () => {} };
let clock = new Date('2026-12-30T12:00:00Z');
const E = sb.createDocUEngine(store, { now: () => clock, onStockMove: (c, b, q, j, t) => moves.push([b.nama, q, j, t]), sendWa: (a, b, c, p) => { wa.push(p); return true; }, getSecret: () => 'x', setSecret: () => {} });
const R = (a, p, s) => E.handle(a, p || {}, s, {}), D = (r) => { if (!r.ok) throw new Error(r.message); return r.data; };
const tok = Object.fromEntries(D(R('setupOwner', { username: 'owner', password: 'rahasia1' })).tokens.map((t) => [t.scope, t.token]));
const so = D(R('login', { username: 'owner', password: 'rahasia1', token: tok.OWNER })).sid, O = (a, p) => R(a, Object.assign({ cabang: 'Berau' }, p), so);
D(O('saveUser', { username: 'admin.berau', password: 'admin123', nama: 'Admin', role: 'admin', cabang: 'Berau' }));
const sa = D(R('login', { username: 'admin.berau', password: 'admin123', token: tok.Berau })).sid, A = (a, p) => R(a, p, sa);
D(O('saveNotif', { aktif: true, provider: 'fonnte', nomor: '08', batasBesar: 1000000, stokHabis: true, transaksiBesar: true }));
const Y = (d) => '2026-' + d.slice(3) + '-' + d.slice(0, 2);

/* ---- data awal & nama barang ---- */
cek(!O('laporanTx', { tanggal: '2026-11-22', jenis: 'pengeluaran', data: { nominal: 1000 } }).ok, 'sebelum data awal, tanggal lebih dari 31 hari ditolak');
const usul = D(O('getDataAwal')).barang;
cek(usul.map((b) => b.nama).join() === '75T,75P,35 STD,NEW,30K,TGG,WW,120,2 CM,3 CM,5 CM,8 CM,25 CM', '13 nama barang sesuai Word Berau, huruf kapital', usul.map((b) => b.nama));
const S = {}; usul.forEach((b) => { S[b.nama] = b.sku; });
const awal = { '75T': 208, '75P': 0, '35 STD': 1, NEW: 392, '30K': 0, TGG: 0, WW: 125, 120: 18, '2 CM': 0, '3 CM': 0, '5 CM': 0, '8 CM': 1, '25 CM': 3 };
cek(!A('simpanDataAwal', { tanggal: '2026-11-22', kas: 1 }).ok, 'data awal hanya bisa diisi Owner');
D(O('simpanDataAwal', { tanggal: '2026-11-22', kas: 877000, stok: Object.fromEntries(Object.keys(awal).map((n) => [S[n], awal[n]])) }));
const bs = D(O('bootstrap')).barang;
cek(bs.length === 13, 'Stok Berau hanya menampilkan 13 barang', bs.length);
cek(D(O('bootstrap', { cabang: 'Tarakan' })).barang.length === 25, 'barang cabang lain tidak berubah');
/* daftar yang sama untuk Tarakan (v1.4.2) */
db.Barang.find((b) => b.cabang === 'Tarakan' && b.sku === 'AG150').stok = 7; db.Barang.find((b) => b.cabang === 'Tarakan' && b.sku === '75TS1').hargaEceran = 151000; const hb = JSON.stringify(db.Barang.filter((b) => b.cabang === 'Berau'));
cek(!A('pakaiBarangLaporan', { cabang: 'Tarakan' }).ok && !O('pakaiBarangLaporan', { cabang: 'Samarinda' }).ok, 'daftar barang: hanya Owner, hanya Berau & Tarakan');
D(O('pakaiBarangLaporan', { cabang: 'Tarakan' })); D(O('pakaiBarangLaporan', { cabang: 'Tarakan' }));
const bt0 = D(O('bootstrap', { cabang: 'Tarakan' })).barang;
cek(bt0.map((b) => b.nama).join() === '150,120,75T,75P,75CPR,50NW,50S1,35S1,35S2,50CPR,30K,10KG,TGG (5KG),5KG PROFIL,WWN,TTP,1 CM,2 CM,3 CM,4 CM,5 CM,7 CM,8 CM,10 CM,50 CM', 'v1.5: Tarakan memakai 25 barangnya sendiri', bt0.map((b) => b.nama));
cek(bt0[2].hargaEceran === 151000 && bt0[2].hargaGrosir === 123000 && bt0[0].stok === 7 && bt0[0].hargaEceran === 0, 'harga dan stok Tarakan yang sudah diisi tidak ditimpa');
cek(JSON.stringify(db.Barang.filter((b) => b.cabang === 'Berau')) === hb && D(O('bootstrap', { cabang: 'Samarinda' })).barang.length === 25 && D(O('bootstrap', { cabang: 'Palu' })).barang.length === 25, 'Berau, Samarinda, Palu tidak berubah');
D(O('saveKaryawan', { nama: 'Lukman', skema: 'Bulanan', gajiPokok: 0 }));
const lukman = db.Karyawan[0].id;
[['Tk. Mutiara Jaya', '31-10', 4510000], ['Tk. Mutiara Jaya', '09-11', 2896000], ['H. Akbar', '09-11', 5820000], ['Pak Renta', '13-11', 850000], ['Chandra Selor', '16-11', 4998000], ['Fortuna', '01-11', 2580000], ['H. Hamma', '30-09', 5560000]]
  .forEach((k) => D(A('kreditLama', { nama: k[0], tanggal: Y(k[1]), total: k[2], terbayar: 0 })));
cek(D(O('laporanHarian', { tanggal: '2026-11-22' })).kas.awal === 877000, 'kredit lama tidak mengubah kas');
cek(!A('kreditLama', { nama: 'pak renta', tanggal: Y('13-11'), total: 850000 }).ok, 'kredit lama yang sama tidak bisa dobel');

/* ---- buku kas ---- J: jual [nama, metode, 'barang jumlah harga, ...'], K: bayar kredit, X: uang keluar, S: setor, B: kasbon, M: masuk ---- */
const U = (m, i) => ['J', '', m, i], N = (n, i) => ['J', n, 'Kredit', i], K = (n, t, j, s) => ['K', n, t, j, s || 'T'], X = (k, n) => ['X', k, n];
const BUKU = [
  ['22-11', [U('Tunai', '75T 3 130'), X('Beli buras', 50)], 1217, 3],
  ['23-11', [U('Transfer', 'NEW 1 90'), U('Transfer', 'WW 1 43'), X('Air gelas', 28), X('Roti', 48)], 1141, 2],
  ['24-11', [U('Tunai', '75T 4 130, NEW 5 90'), K('Pak Renta', '13-11', 850), X('Galon', 14), X('Belanja', 15), N('Pak Renta', 'NEW 10 85'), N('Saipul', '75T 20 126')], 2932, 39],
  ['25-11', [U('Tunai', '75T 1 130, NEW 4 90'), X('Belanja', 53), X('Beras', 171), K('Saipul', '24-11', 2520, 'R')], 3198, 5],
  ['26-11', [U('Tunai', '75T 1 130'), X('Minimarket', 61)], 3267, 1],
  ['27-11', [U('Transfer', '75T 1 130'), U('Tunai', '75T 1 130, WW 1 43'), X('Listrik', 504), X('Telur', 10)], 2926, 3],
  ['28-11', [U('Tunai', '75T 3 130, 75T 10 126'), K('Pak Renta', '24-11', 850), X('Pertalit', 300), X('Belanja', 42), N('Pak Renta', 'NEW 20 85')], 5084, 33],
  ['29-11', [U('Tunai', '75T 4 130'), K('Tk. Mutiara Jaya', '31-10', 4510, 'R'), K('Tk. Mutiara Jaya', '09-11', 2896, 'R'), X('Belanja', 57)], 5547, 4],
  ['30-11', [U('Tunai', '75T 3 130, NEW 1 90'), K('Pak Renta', '28-11', 1700), X('Ayam', 64), N('Pak Renta', 'NEW 15 85')], 7663, 19],
  ['01-12', [U('Tunai', 'NEW 1 90'), U('Transfer', '8 CM 1 1035'), X('Gaji Akmal', 3000)], 4753, 2],
  ['02-12', [['M', { '75T': 260, '75P': 880, '35 STD': 300, '30K': 310, TGG: 310, '2 CM': 9, '3 CM': 3, '5 CM': 9 }], U('Tunai', '75P 19 115, WW 1 46'), X('Ayam kentaki', 70), X('Ongkir setor', 15), ['S', 6000]], 899, 20],
  ['03-12', [U('Tunai', '75T 1 140, 75T 10 134, 75P 60 115, NEW 1 96, 35 STD 20 78, 30K 20 50, TGG 10 44, WW 10 43'), U('Transfer', '75P 2 122, NEW 2 96'), U('Transfer', '75T 5 134, 75P 5 115, 35 STD 5 78, 30K 10 50, TGG 10 44'),
    X('Belanja', 64), X('Pertalit', 300), N('Tk. Mutiara Jaya', '75P 60 115, 35 STD 40 78, 30K 40 50, TGG 40 44')], 12441, 351],
  ['04-12', [U('Tunai', '75T 5 140, 75P 1 122, 30K 1 55'), U('Transfer', '35 STD 1 85'), K('Fortuna', '01-11', 2580, 'R'), ['S', 12000], X('Pertalit', 60), X('Belanja', 25), ['B', 200], N('Fahri', '5 CM 3 1100, 3 CM 3 1100, 2 CM 3 1100'), N('Pak Renta', '75P 10 115')], 1033, 27],
  ['05-12', [U('Tunai', '75P 1 122, TGG 1 48, 2 CM 2 1100'), X('Uang jalan', 75), K('H. Akbar', '09-11', 5820, 'R'), N('Pak Juanda', '75T 50 140, 75P 52 121, 35 STD 60 84, 30K 54 54, TGG 54 48')], 3328, 274],
  ['06-12', [U('Tunai', '75T 20 134, 75P 5 115, 75P 4 122, 35 STD 40 78, 30K 40 50, TGG 40 44, 5 CM 6 1100'), X('Pertalit', 270), X('Rawon', 90), N('H. Akbar', '75T 20 134, 75P 20 115, NEW 24 90, 30K 20 50, TGG 20 44'), N('Pak Darman', '75P 28 115, 30K 5 53')], 20191, 292],
  ['07-12', [U('Tunai', '75T 7 140, 75P 8 122, NEW 3 96, 35 STD 3 85, 30K 1 53'), U('Transfer', '75T 2 140, 75P 3 122, NEW 1 96'), U('Transfer', '75P 17 115'), ['I', 34], ['S', 20000], X('Ongkir setor', 35), K('Chandra Selor', '16-11', 3000, 'R'), X('Uang jalan', 180), X('Pertalit', 250),
    N('Toko Fikri', '75T 44 141, 75P 66 122, 35 STD 48 85, 30K 50 55, TGG 50 49'), N('H. Usman', '75P 35 115')], 2278, 338],
  ['08-12', [U('Tunai', '75T 2 140, 75P 1 122, 35 STD 1 85'), X('Belanja', 58), X('Pulsa', 78), K('Pak Darman', '06-12', 3485, 'R'), K('Pak Juanda', '05-12', 23840, 'R'), K('H. Usman', '07-12', 4025, 'R'), X('Cuci mobil', 75)], 2554, 4],
  ['09-12', [U('Transfer', '75P 5 122'), U('Transfer', '35 STD 1 85'), U('Tunai', '35 STD 2 85'), K('H. Hamma', '30-09', 5560), X('Belanja', 45), X('Pertalit', 250), N('H. Hamma', '75T 10 134, 75P 10 115, 35 STD 30 78, 30K 30 50, TGG 30 44')], 7989, 118]
];
const items = (s) => s.split(', ').map((x) => { const m = x.match(/^(.+) (\d+) (\d+)$/); return { sku: S[m[1]], qty: +m[2], harga: +m[3] * 1000 }; });
const ketik = (F, tgl, e) => {
  const T = (jenis, data) => D(F('laporanTx', { cabang: 'Berau', tanggal: tgl, jenis, data }));
  if (e[0] === 'J') return T('penjualan', { nama: e[1], metode: e[2], items: items(e[3]) });
  if (e[0] === 'K') { const p = D(F('laporanHarian', { cabang: 'Berau', tanggal: tgl })).piutang.find((x) => x.nama === e[1] && x.tanggal === Y(e[2])); if (!p) throw new Error('kredit tidak ada: ' + e[1] + ' ' + e[2]); return T('bayarKredit', { piutangId: p.id, nominal: e[3] * 1000, sumber: e[4] === 'R' ? 'Rekening/QRIS' : 'Kas Laci' }); }
  if (e[0] === 'X') return T('pengeluaran', { keterangan: e[1], nominal: e[2] * 1000, sumber: 'Kas Laci' });
  if (e[0] === 'S') return T('setor', { nominal: e[1] * 1000, keterangan: 'BRI' });
  if (e[0] === 'I') return T('uangMasuk', { nominal: e[1] * 1000, keterangan: 'Tutup rijek', sumber: 'Rekening/QRIS' });
  if (e[0] === 'M') return Object.keys(e[1]).forEach((n) => T('masuk', { sku: S[n], qty: e[1][n] }));
  if (e[0] === 'B') { const r = F === O ? T('kasbon', { karyawanId: lukman, nominal: e[1] * 1000 }) : T('kasbon', { karyawanId: lukman, nominal: e[1] * 1000 }); if (r.kasbon.status === 'Menunggu') D(O('approveKasbon', { id: r.kasbon.id })); return r; }
};
wa.length = 0; moves.length = 0;
BUKU.forEach((h, n) => {
  const tgl = Y(h[0]), F = n % 2 ? A : O;
  h[1].forEach((e) => { try { ketik(F, tgl, e); } catch (x) { cek(false, h[0] + ' ' + JSON.stringify(e), x.message); } });
  const l = D(F('laporanHarian', { cabang: 'Berau', tanggal: tgl }));
  cek(l.kas.akhir === h[2] * 1000 && l.keluar === h[3], h[0] + ': saldo ' + h[2] + '.000 dan keluar ' + h[3] + ' cocok dengan buku kas', [l.kas, l.keluar]);
  const r = F('simpanLaporan', { cabang: 'Berau', tanggal: tgl, fisik: h[2] * 1000 }); cek(r.ok, h[0] + ': laporan tersimpan', r.message);
});
const sisa = (d) => Object.fromEntries(D(O('laporanHarian', { tanggal: Y(d) })).stok.map((s) => [s.nama, s.sisa]));
const sama = (a, b) => Object.keys(b).every((k) => a[k] === b[k]);
cek(sama(sisa('25-11'), { '75T': 180, NEW: 372, WW: 124 }), 'stok 25-11: NEW 372 (Word lama salah tulis 374)', sisa('25-11'));
cek(sama(sisa('09-12'), { '75T': 241, '75P': 468, '35 STD': 50, NEW: 304, '30K': 39, TGG: 55, WW: 112, 120: 18, '2 CM': 4, '3 CM': 0, '5 CM': 0, '8 CM': 0, '25 CM': 3 }), 'stok 09-12 sama dengan catatan Word', sisa('09-12'));
cek(wa.length === 0, 'mengetik tanggal lama tidak mengirim WA', wa.slice(0, 2)); cek(moves.length === 0, 'mengetik tanggal lama tidak menulis ke tab buku stok', moves.slice(0, 2));
cek(D(O('daftarLaporan')).hari.filter((x) => x.status === 'Tersimpan').length === 18, '18 laporan tersimpan');

/* ---- kredit ---- */
const pi = D(O('daftarPiutang', { semua: true })).piutang;
cek(pi.filter((x) => x.nama === 'Pak Darman')[0].status === 'Lunas', 'dibayar penuh lewat Admin langsung Lunas');
cek(pi.filter((x) => x.nama === 'Chandra Selor')[0].sisa === 1998000, 'Chandra Selor sisa 1.998.000 (sama dengan buku kas)');
cek(D(O('bootstrap')).summary.piutangJatuhTempo === 0, 'tidak ada jatuh tempo');
const mj = pi.find((x) => x.nama === 'Tk. Mutiara Jaya' && x.tanggal === '2026-12-03'); cek(/75P ×60/.test(mj.barang) && mj.umurHari === 27, 'daftar kredit menampilkan barang dan umur', mj);

/* ---- laporan terkunci, ubah, dampak ---- */
const t25 = D(O('laporanHarian', { tanggal: '2026-11-25' })), j25 = t25.transaksi.find((t) => t.jenis === 'PENJUALAN');
cek(O('laporanTx', { tanggal: '2026-11-25', aksi: 'hapus', id: j25.id }).code === 'TERKUNCI', 'laporan tersimpan terkunci');
cek(!A('bukaLaporan', { tanggal: '2026-11-25', alasan: 'x' }).ok, 'Admin tidak bisa membuka laporan lama');
D(A('ajukanUbahLaporan', { tanggal: '2026-11-25', alasan: 'NEW salah' })); cek(D(O('bootstrap')).laporan.mintaUbah[0] === '2026-11-25', 'permintaan Admin terlihat Owner');
cek(!O('bukaLaporan', { tanggal: '2026-11-25' }).ok, 'membuka laporan lama wajib alasan');
D(O('bukaLaporan', { tanggal: '2026-11-25', alasan: 'NEW salah' }));
const nx = db.Transaksi.length, bad = A('laporanTx', { tanggal: '2026-11-25', id: j25.id, jenis: 'penjualan', data: { metode: 'Tunai', items: items('NEW 9999 90') } });
cek(!bad.ok && db.Transaksi.length === nx && !j25.dihapus && D(O('laporanHarian', { tanggal: '2026-11-25' })).transaksi.some((t) => t.id === j25.id), 'ubah yang gagal tidak merusak catatan lama', bad.message);
const ub = D(A('laporanTx', { tanggal: '2026-11-25', id: j25.id, jenis: 'penjualan', data: { metode: 'Tunai', items: items('75T 1 130, NEW 5 90') } }));
cek(ub.dampak.kas === 90000 && ub.dampak.stok.length === 1 && ub.dampak.stok[0].delta === -1, 'dampak perubahan: NEW turun 1, kas naik 90.000', ub.dampak);
cek(sisa('09-12').NEW === 303 && D(O('laporanHarian', { tanggal: '2026-12-09' })).status === 'Cek ulang', 'hari berikutnya dihitung ulang dan ditandai');
D(A('laporanTx', { tanggal: '2026-11-25', id: ub.transaksi.id, jenis: 'penjualan', data: { metode: 'Tunai', items: items('75T 1 130, NEW 4 90') } }));
D(A('simpanLaporan', { tanggal: '2026-11-25', fisik: 3198000 }));
const d9 = D(O('laporanHarian', { tanggal: '2026-12-09' })); cek(d9.status === 'Tersimpan' && d9.kas.akhir === 7989000, 'setelah dikembalikan, semua hari cocok lagi', [d9.status, d9.kas.akhir]);
cek(D(O('laporanHarian', { tanggal: '2026-11-25' })).laporan.riwayat.length === 6, 'catatan perubahan lengkap', D(O('laporanHarian', { tanggal: '2026-11-25' })).laporan.riwayat);

/* ---- selisih laci, validasi, tanggal 10-12 ---- */
const t10 = '2026-12-10';
D(A('laporanTx', { tanggal: t10, jenis: 'penjualan', data: { metode: 'Tunai', items: items('75P 2 122') } }));
cek(A('simpanLaporan', { tanggal: t10, fisik: 8200000 }).code === 'SELISIH', 'selisih tanpa alasan ditolak');
D(A('simpanLaporan', { tanggal: t10, fisik: 8200000, alasan: 'uang kembalian' }));
cek(D(O('laporanHarian', { tanggal: '2026-12-11' })).kas.awal === 8200000, 'hari berikutnya mulai dari uang yang benar-benar ada di laci');
cek(D(O('laporanHarian', { tanggal: t10 })).status === 'Tersimpan', 'laporan dengan selisih tetap berstatus tersimpan');
const t11 = '2026-12-11', T11 = (jenis, data) => A('laporanTx', { tanggal: t11, jenis, data });
cek(!T11('penjualan', { metode: 'Kredit', items: items('75P 1 115') }).ok, 'kredit tanpa nama ditolak');
cek(!T11('penjualan', { metode: 'Tunai', items: items('30K 999 50') }).ok, 'stok kurang ditolak');
cek(!T11('bayarKredit', { piutangId: mj.id, nominal: 99000000, sumber: 'Kas Laci' }).ok, 'bayar melebihi sisa ditolak');
cek(T11('penjualan', { metode: 'Tunai', items: items('75P 1 12') }).code === 'HARGA', 'harga salah ketik (12.000) ditolak tanpa alasan');
const kr = D(T11('penjualan', { nama: 'Uji', metode: 'Kredit', items: items('75P 1 115') }));
const by = D(T11('bayarKredit', { piutangId: kr.piutang.id, nominal: 50000, sumber: 'Kas Laci' })); cek(by.piutang.status === 'Dicicil', 'bayar sebagian = Dicicil');
cek(!A('laporanTx', { tanggal: t11, aksi: 'hapus', id: kr.transaksi.id }).ok, 'kredit yang sudah dicicil tidak bisa dihapus langsung');
const b2 = D(A('laporanTx', { tanggal: t11, id: by.transaksi.id, jenis: 'bayarKredit', data: { piutangId: kr.piutang.id, nominal: 115000, sumber: 'Rekening/QRIS' } })); cek(b2.piutang.status === 'Lunas', 'ubah pembayaran menjadi penuh = Lunas');
D(A('laporanTx', { tanggal: t11, aksi: 'hapus', id: b2.transaksi.id })); D(A('laporanTx', { tanggal: t11, aksi: 'hapus', id: kr.transaksi.id }));
const k11 = D(O('laporanHarian', { tanggal: t11 })); cek(k11.kas.akhir === 8200000 && k11.keluar === 0 && k11.transaksi.length === 0, 'tambah lalu hapus mengembalikan keadaan', k11.kas);
cek(!A('laporanTx', { tanggal: '2026-11-21', jenis: 'pengeluaran', data: { nominal: 1 } }).ok, 'sebelum tanggal mulai ditolak'); cek(!A('laporanHarian', { tanggal: '2027-01-01' }).ok, 'tanggal yang belum terjadi ditolak');

/* ---- kasir hari ini tersambung ---- */
D(A('penjualan', { metode: 'Tunai', items: [{ sku: S['75T'], qty: 2, harga: 140000 }] }));
const hi = D(A('laporanHarian', {})); cek(hi.tanggal === '2026-12-30' && hi.keluar === 2 && hi.kas.penjualan === 280000, 'penjualan dari Kasir otomatis muncul di laporan');
cek(moves.length === 1 && moves[0][3] === '2026-12-30', 'penjualan hari ini tetap masuk tab buku stok', moves);
const bt = D(O('bootstrap')).barang.find((b) => b.nama === '75T').stok; cek(bt === hi.stok.find((s) => s.nama === '75T').sisa, 'stok di menu Stok = sisa di laporan');
cek(D(O('kasKecil')).perCabang[0].saldo === hi.kas.akhir, 'Kas Kecil = saldo laporan');
/* data awal diubah: semuanya ikut */
D(O('simpanDataAwal', { tanggal: '2026-11-22', kas: 977000, stok: { [S.WW]: 126 } }));
cek(D(O('laporanHarian', { tanggal: '2026-11-22' })).kas.akhir === 1317000 && sisa('09-12').WW === 113, 'mengubah data awal menghitung ulang semua hari');
/* ---- v1.4.3: ubah kredit lama yang salah ketik ---- */
{
  const kas0 = JSON.stringify(D(O('laporanHarian', { tanggal: '2026-11-22' })).kas), stok0 = JSON.stringify(db.Barang), ntx = db.Transaksi.length;
  const k = D(A('kreditLama', { nama: 'Toko fortuna', tanggal: Y('01-11'), total: 258000 })).piutang, ub = (p, f) => (f || A)('ubahKreditLama', Object.assign({ id: k.id, nama: 'Toko fortuna', tanggal: Y('01-11'), total: 2580000, terbayar: 0 }, p));
  let u = D(ub()).piutang;
  cek(u.id === k.id && u.total === 2580000 && u.sisa === 2580000 && u.status === 'Belum Lunas' && u.tanggal === '2026-11-01', 'ubah 258.000 menjadi 2.580.000', u);
  cek(JSON.stringify(D(O('laporanHarian', { tanggal: '2026-11-22' })).kas) === kas0 && JSON.stringify(db.Barang) === stok0 && db.Transaksi.length === ntx, 'ubah kredit lama tidak mengubah stok, kas, dan transaksi');
  cek(/258000/.test(JSON.stringify(db.Audit.filter((a) => a.aksi === 'UBAH_KREDIT_LAMA'))) , 'angka lama tercatat di jejak audit', Object.keys(db));
  u = D(ub({ terbayar: 80000, tanggal: Y('02-11') })).piutang; cek(u.sisa === 2500000 && u.status === 'Dicicil' && u.riwayat.length === 1 && u.tanggal === '2026-11-02', 'ubah tanggal dan yang sudah dibayar', u);
  u = D(ub()).piutang; cek(u.sisa === 2580000 && !u.riwayat.length && u.status === 'Belum Lunas', 'yang sudah dibayar bisa dikosongkan lagi');
  cek(!ub({ total: 0 }).ok && !ub({ nama: '' }).ok && !ub({ terbayar: 2580000 }).ok && !ub({ terbayar: -1 }).ok && !ub({ tanggal: '2027-01-05' }).ok && !ub({ id: 'x' }).ok, 'isian yang salah ditolak');
  cek(!ub({ nama: 'H. Hamma', tanggal: Y('30-09'), total: 5560000 }).ok, 'tidak bisa diubah menjadi kredit yang sudah ada');
  D(O('saveUser', { username: 'admin.palu', password: 'admin123', nama: 'AP', role: 'admin', cabang: 'Palu' }));
  const sp = D(R('login', { username: 'admin.palu', password: 'admin123', token: tok.Palu })).sid; cek(!ub({}, (a, p) => R(a, p, sp)).ok, 'admin cabang lain ditolak');
  D(ub({ total: 258000 })); D(A('cicilan', { piutangId: k.id, nominal: 258000, sumber: 'Rekening/QRIS' })); u = D(ub()).piutang;
  cek(u.status === 'Dicicil' && u.terbayar === 258000 && u.sisa === 2322000 && u.riwayat.length === 1, 'sudah lunas dengan angka salah: jumlah dibetulkan, pembayaran tetap', u);
  cek(!ub({ total: 200000 }).ok && !ub({ nama: 'Lain' }).ok && !ub({ tanggal: Y('02-11') }).ok, 'setelah ada pembayaran: nama & tanggal dikunci, jumlah tidak boleh di bawah yang dibayar');
  u = D(ub({ total: 258000 })).piutang; cek(u.status === 'Lunas' && u.sisa === 0, 'jumlah sama dengan yang dibayar = lunas');
}

/* ---- v1.5.0: Tarakan yang terlanjur memakai daftar 13 barang Berau, lalu laporan 26-11 ---- */
{
  const T = (a, p) => O(a, Object.assign({ cabang: 'Tarakan' }, p)), tr = () => db.Barang.filter((b) => b.cabang === 'Tarakan');
  const c = db.Pengaturan.find((x) => x.kunci === 'barangLaporan'), n = JSON.parse(c.nilai); n.Tarakan = true; c.nilai = JSON.stringify(n);
  tr().forEach((b) => { b.stok = 0; if (['AG150', '75CPR', '50NW', '50S1', '35S1', '35S2'].indexOf(b.sku) >= 0) b.nonaktif = 'Ya'; });
  [['35STD', '35 STD'], ['NEW', 'NEW'], ['LBR25CM', '25 CM']].forEach((x) => { if (!tr().some((b) => b.sku === x[0])) db.Barang.push({ sku: x[0], cabang: 'Tarakan', nama: x[1], kategori: 'Gabus', stok: 0, nonaktif: '' }); });
  cek(D(T('bootstrap')).barangLaporan.Tarakan === false && D(T('bootstrap')).barangLaporan.Berau === true, 'daftar lama Tarakan ditawarkan untuk diganti, Berau tidak');
  const aw = { AG150: 4, AG120: 21, '75TS1': 424, '75PS1': 1010, '75CPR': 14, '50NW': 970, '50S1': 109, '35S1': 298, '35S2': 679, '50CPR': 2, '30K': 762, '10KPROFIL': 49, TANGGUNG: 247, '5KGPROFIL': 97, WAWAN: 20, TUTUPAG75: 24, LBR1CM: 8, LBR2CM: 6, LBR3CM: 5, LBR4CM: 4, LBR5CM: 6, LBR7CM: 1, LBR8CM: 2, LBR10CM: 1, LBR50CM: 0 };
  cek(D(T('getDataAwal')).barang.length === 25, 'Data awal Tarakan menampilkan 25 barang');
  const brSebelum = JSON.stringify(db.Barang.filter((b) => b.cabang === 'Berau'));
  D(T('simpanDataAwal', { tanggal: '2026-11-26', kas: 40457000, stok: aw }));
  const bt = D(T('bootstrap')).barang; cek(bt.length === 25 && bt[0].nama === '150' && bt[12].nama === 'TGG (5KG)' && !bt.some((b) => b.nama === 'NEW'), 'menyimpan data awal otomatis memasang 25 barang', bt.map((b) => b.nama));
  const I = (s) => s.split(',').map((x) => { const q = x.split(' '); return { sku: q[0], qty: +q[1], harga: q[2] * 1000 }; }), tx = (j, d) => D(T('laporanTx', { tanggal: '2026-11-26', jenis: j, data: d })), JL = (n, m, s, a) => tx('penjualan', { nama: n, metode: m, items: I(s), alasanHarga: a });
  cek(!T('laporanTx', { tanggal: '2026-11-26', jenis: 'penjualan', data: { metode: 'Tunai', items: I('75TS1 1 70') } }).ok, '75T rusak 70.000 diminta alasannya');
  JL('', 'Tunai', '75TS1 1 70,75TS1 10 123,35S2 13 57,30K 25 48,TANGGUNG 1 45,TANGGUNG 5 40,LBR4CM 1 1045,LBR1CM 1 1045', 'rusak');
  JL('', 'Transfer', '75TS1 43 123,AG120 2 197'); JL('Toko Afu', 'Transfer', '75TS1 20 123'); JL('', 'Transfer', '75PS1 36 115,35S1 80 76,35S2 1 65,TANGGUNG 2 45,LBR1CM 1 1045');
  JL('Toko Gunawan', 'Kredit', '75TS1 10 123,75PS1 15 112,35S2 30 57,30K 15 48'); JL('Toko Afu', 'Kredit', '75TS1 50 123,35S2 30 57,30K 30 48,TANGGUNG 30 40');
  JL('Toko Sinar Wahyu', 'Kredit', '75TS1 50 123,75PS1 30 112,50S1 10 79,50NW 10 84,35S1 10 76,35S2 15 57,30K 10 48,TANGGUNG 15 40'); JL('Pak Asril', 'Kredit', '75PS1 36 112'); JL('Fahri', 'Kredit', 'LBR5CM 3 1045,LBR3CM 3 1045,LBR2CM 3 1045');
  const k = D(T('kreditLama', { nama: 'Toko Afu', tanggal: '2026-11-25', total: 6150000 })); tx('bayarKredit', { piutangId: k.piutang.id, nominal: 6150000, sumber: 'Rekening/QRIS' });
  tx('pengeluaran', { nominal: 160000, keterangan: 'Mangga', sumber: 'Kas Laci' }); tx('pengeluaran', { nominal: 540000, keterangan: 'Ongkos mobil', sumber: 'Kas Laci' });
  const h = D(T('laporanHarian', { tanggal: '2026-11-26' })), ss = {}; h.stok.forEach((x) => { ss[x.sku] = x.sisa; });
  cek(h.kas.akhir === 45333000 && h.transfer === 25713000 && h.keluar === 647, 'laporan Tarakan 26-11 = buku kas', [h.kas.akhir, h.transfer, h.keluar]);
  cek([ss['75TS1'], ss['75PS1'], ss['50NW'], ss['50S1'], ss['35S1'], ss['35S2'], ss['30K'], ss.TANGGUNG, ss.AG120, ss.LBR1CM].join() === '240,893,960,99,208,590,682,194,19,6', 'sisa stok Tarakan 26-11 = catatan stok', ss);
  D(T('simpanLaporan', { tanggal: '2026-11-26', fisik: 45333000 }));
  cek(JSON.stringify(db.Barang.filter((b) => b.cabang === 'Berau')) === brSebelum, 'Berau tidak berubah');
}

/* ---- v1.6.0: gaji dari Laporan Harian = catatan yang sama dengan Gaji & Kasbon ---- */
{
  const TG = '2026-12-02', G = (d, x, f) => (f || O)('laporanTx', Object.assign({ cabang: 'Berau', tanggal: TG, jenis: 'gaji', data: d }, x));
['2026-12-01', TG, '2026-12-03'].forEach((t) => { const row = db.Laporan.find((r) => r.cabang === 'Berau' && r.tanggal === t); if (row && row.status !== 'Dibuka') D(O('bukaLaporan', { tanggal: t, alasan: 'uji gaji' })); });
  const kar = D(O('saveKaryawan', { cabang: 'Berau', nama: 'Budi Uji', skema: 'Bulanan', gajiPokok: 3000000 })).karyawan;
  const sisa = () => db.Kasbon.filter((x) => x.karyawanId === kar.id).map((x) => x.sisa).join(), lap = () => D(O('laporanHarian', { tanggal: TG })), k0 = lap().kas.akhir;
  D(O('laporanTx', { tanggal: '2026-12-01', jenis: 'kasbon', data: { karyawanId: kar.id, nominal: 500000 } })); D(O('laporanTx', { tanggal: '2026-12-03', jenis: 'kasbon', data: { karyawanId: kar.id, nominal: 200000 } }));
  const k1 = lap().kas.akhir; cek(k1 === k0 - 500000 && sisa() === '500000,200000', 'kasbon uji siap', [k0, k1, sisa()]);
  const g = D(G({ karyawanId: kar.id, periode: '2026-11', sumber: 'Kas Laci' }));
  cek(g.transaksi.tanggal === TG && g.transaksi.nominal === 2500000 && g.isi.kas.gaji === -2500000 && g.isi.kas.akhir === k1 - 2500000, 'gaji masuk ke tanggal laporan, bukan hari ini', g.transaksi);
  cek(sisa() === '0,200000' && /Dibayar: 2026-12-02/.test(g.gaji.teks), 'kasbon sebelum tanggal bayar terpotong, kasbon sesudahnya tidak', sisa());
  cek(D(O('bootstrap', { cabang: 'Berau' })).gajiDibayar.some((t) => t.id === g.transaksi.id) && D(A('bootstrap')).gajiDibayar === undefined, 'muncul di Gaji & Kasbon, hanya untuk Owner');
  const dbl = G({ karyawanId: kar.id, periode: '2026-11', sumber: 'Kas Laci' }), dbl2 = O('prosesGaji', { karyawanId: kar.id, periode: '2026-11' });
  cek(dbl.code === 'GAJI_DOBEL' && dbl2.code === 'GAJI_DOBEL' && sisa() === '0,200000', 'gaji periode yang sama ditolak dulu', [dbl, dbl2]);
  cek(!G({ karyawanId: kar.id, periode: '2026-10' }, {}, A).ok && !A('laporanTx', { tanggal: TG, aksi: 'hapus', id: g.transaksi.id }).ok && !A('laporanTx', { tanggal: TG, jenis: 'pengeluaran', id: g.transaksi.id, aksi: 'ubah', data: { nominal: 1, keterangan: 'x' } }).ok, 'Admin tidak bisa mengisi, mengubah, atau menghapus gaji');
  const at = D(A('laporanHarian', { tanggal: TG })); cek(at.transaksi.find((t) => t.id === g.transaksi.id).nominal === null && !/2\.500\.000/.test(JSON.stringify(at.laporan || {})), 'jumlah gaji per orang tidak terlihat Admin');
  const u = D(G({ karyawanId: kar.id, periode: '2026-11', bonus: 100000, potongKasbon: 300000, sumber: 'Rekening/QRIS' }, { aksi: 'ubah', id: g.transaksi.id }));
  cek(u.transaksi.nominal === 2800000 && sisa() === '200000,200000' && u.isi.kas.akhir === k1 && u.isi.transaksi.filter((t) => t.jenis === 'GAJI').length === 1, 'ubah gaji: kasbon dihitung ulang, tidak dobel', [u.transaksi.nominal, sisa()]);
  const h = D(O('laporanTx', { tanggal: TG, aksi: 'hapus', id: u.transaksi.id })); cek(sisa() === '500000,200000' && h.isi.kas.akhir === k1, 'hapus gaji mengembalikan kasbon dan kas', sisa());
  D(O('laporanTx', { tanggal: '2026-12-01', jenis: 'pengeluaran', data: { nominal: 3000000, keterangan: 'Gaji Budi Uji', sumber: 'Kas Laci' } }));
  cek(G({ karyawanId: kar.id, periode: '2026-11' }).code === 'GAJI_DOBEL' && G({ karyawanId: kar.id, periode: '2026-11', yakin: true }).ok, 'gaji yang pernah diketik sebagai Pengeluaran ikut diperingatkan, tetap bisa dilanjutkan');
  const nol = D(O('saveKaryawan', { cabang: 'Berau', nama: 'Tanpa Gaji', skema: 'Bulanan' })).karyawan; cek(!G({ karyawanId: nol.id, periode: '2026-11' }).ok && !G({ karyawanId: 'x' }).ok, 'gaji 0 dan karyawan kosong ditolak');
}

/* ---- v1.6.1: keterangan kondisi barang di penjualan, tidak wajib ---- */
{
  const TG = '2026-12-02', J = (it, x) => O('laporanTx', Object.assign({ tanggal: TG, jenis: 'penjualan', data: { metode: 'Tunai', items: it } }, x)), sku = '75PS1';
  D(O('laporanTx', { tanggal: TG, jenis: 'masuk', data: { sku: sku, qty: 10 } }));
  const a = D(J([{ sku: sku, qty: 1, harga: 122000 }])); cek(a.transaksi.detail.lines[0].ket === undefined, 'keterangan kosong: penjualan tetap tersimpan');
  cek(!J([{ sku: sku, qty: 1, harga: 50000 }]).ok, 'harga jauh di bawah biasa tanpa keterangan tetap diminta alasannya');
  const b = D(J([{ sku: sku, qty: 1, harga: 50000, ket: ' rusak sudut ' }, { sku: sku, qty: 2, harga: 122000 }]));
  cek(b.transaksi.detail.lines[0].ket === 'rusak sudut' && !b.transaksi.detail.lines[1].ket && /×1 \(rusak sudut\)/.test(b.transaksi.deskripsi), 'keterangan tersimpan per barang dan cukup sebagai alasan harga', b.transaksi);
  const c = D(O('laporanTx', { tanggal: TG, jenis: 'penjualan', aksi: 'ubah', id: b.transaksi.id, data: { metode: 'Tunai', items: [{ sku: sku, qty: 1, harga: 122000, ket: '' }] } })); cek(!c.transaksi.detail.lines[0].ket, 'keterangan bisa dikosongkan lagi');
}

/* ---- v1.6.2: gabungkan nama ---- */
{
  const src = fs.readFileSync(__dirname + '/../src/client.js', 'utf8'), a = src.indexOf('function kunciNama'), b = src.indexOf('function tglPendek(s)'), sama = new Function(src.slice(a, b) + ';return namaSerupa;')();
  cek(sama('TK. Mutiara Jaya', 'mutiara jaya') && sama('Toko Fortuna', 'fortuna') && sama('Mutiara Jaya', 'Mutiar Jaya') && sama('H. Akbar', 'akbar') && sama('Chandra Selor', 'Candra Selor'), 'nama yang sama dikenali walau ditulis berbeda');
  cek(!sama('Pak Renta', 'Bu Renta') && !sama('Toko Afu', 'Toko Ali') && !sama('Mutiara Jaya', 'Mutiara') && !sama('Cabang Jaya 1', 'Cabang Jaya 2') && !sama('Toko', 'H.') && !sama('', ''), 'nama yang berbeda tidak dianggap sama');
  const TG = '2026-12-03', sku = '75PS1', T = (j, d, x) => D(O('laporanTx', Object.assign({ tanggal: TG, jenis: j, data: d }, x))), P = (n) => D(O('daftarPiutang', { semua: true })).piutang.filter((x) => x.nama.toLowerCase() === n.toLowerCase());
  T('masuk', { sku: sku, qty: 20 }); D(O('kreditLama', { nama: 'sumber rejeki', tanggal: '2026-11-10', total: 1000000 }));
  const j = T('penjualan', { nama: 'TK. Sumber Rejeki', metode: 'Kredit', items: [{ sku: sku, qty: 4, harga: 122000 }] }), pi = P('tk. sumber rejeki')[0]; T('bayarKredit', { piutangId: pi.id, nominal: 88000, sumber: 'Kas Laci' });
  T('penjualan', { nama: 'TK. Sumber Rejeki', metode: 'Tunai', items: [{ sku: sku, qty: 1, harga: 122000 }] });
  D(R('kreditLama', { cabang: 'Tarakan', nama: 'TK. Sumber Rejeki', tanggal: '2026-11-10', total: 777000 }, so));
  const potret = () => { const l = D(O('laporanHarian', { tanggal: TG })); return JSON.stringify([l.kas, l.stok, l.transfer, l.kreditBaru, db.Barang.map((x) => x.stok), db.Transaksi.map((t) => [t.id, t.nominal, t.tanggal, t.metode]), db.Piutang.map((x) => [x.id, x.total, x.terbayar, x.sisa, x.status, x.waktu])]); }, seb = potret();
  cek(!A('gabungNama', { dari: 'TK. Sumber Rejeki', ke: 'sumber rejeki' }).ok, 'gabung nama hanya untuk Owner');
  cek(!O('gabungNama', { dari: 'sumber rejeki', ke: 'SUMBER REJEKI' }).ok && !O('gabungNama', { dari: 'tidak ada', ke: 'sumber rejeki' }).ok && !O('gabungNama', { dari: 'sumber rejeki', ke: 'tidak ada' }).ok && !O('gabungNama', { dari: '', ke: 'x' }).ok, 'nama kosong, sama, atau tidak ada ditolak'); cek(potret() === seb && P('sumber rejeki').length === 1, 'penolakan tidak mengubah apa pun');
  const g = D(O('gabungNama', { dari: 'tk. sumber rejeki', ke: 'Sumber Rejeki' }));
  cek(g.nama === 'sumber rejeki' && g.jumlah.kredit === 1 && g.jumlah.transaksi === 3 && g.sisa === 1000000 + 488000 - 88000 && !g.kembar.length, 'kredit, penjualan, dan pembayaran pindah ke satu nama', g);
  cek(potret() === seb, 'uang, stok, kas, dan tanggal sama persis setelah digabung');
  const tx = db.Transaksi.filter((t) => t.ref === 'sumber rejeki'); cek(tx.length === 3 && tx.some((t) => /^Cicilan kredit sumber rejeki \(sisa/.test(t.deskripsi)) && !db.Transaksi.some((t) => t.cabang === 'Berau' && /tk\. sumber/i.test(JSON.stringify(t))), 'nama lama tidak tersisa di transaksi Berau');
  cek(D(R('daftarPiutang', { cabang: 'Tarakan', semua: true }, so)).piutang.some((x) => x.nama === 'TK. Sumber Rejeki' && x.total === 777000) && D(O('bootstrap', { cabang: 'Tarakan' })).pelanggan.some((x) => x.nama === 'TK. Sumber Rejeki'), 'nama yang sama di cabang lain tidak ikut berubah');
  const pl = D(O('bootstrap')).pelanggan; cek(!pl.some((x) => /tk\. sumber/i.test(x.nama)) && pl.find((x) => x.nama === 'sumber rejeki').totalBelanja === 610000, 'daftar pelanggan Berau tinggal satu nama', pl.filter((x) => /sumber/i.test(x.nama)));
  T('bayarKredit', { piutangId: pi.id, nominal: 400000, sumber: 'Kas Laci' }); cek(P('sumber rejeki').find((x) => x.id === pi.id).status === 'Lunas', 'kredit hasil gabungan tetap bisa dibayar');
  T('penjualan', { nama: 'sumber rejeki', metode: 'Tunai', items: [{ sku: sku, qty: 1, harga: 122000 }] }, { aksi: 'ubah', id: tx.find((t) => t.metode === 'Tunai' && t.jenis === 'PENJUALAN').id });
  D(O('kreditLama', { nama: 'UD Sumber Rejeki', tanggal: '2026-11-10', total: 1000000 })); const g2 = D(O('gabungNama', { dari: 'UD Sumber Rejeki', ke: 'sumber rejeki' })); cek(g2.kembar.length === 1 && g2.kembar[0].total === 1000000, 'kredit yang tercatat dua kali diberitahukan', g2); cek(!D(O('bootstrap', { cabang: 'SEMUA' })).pelanggan.some((x) => !x.nama || /^UD/.test(x.nama)), 'nama yang sudah digabung hilang dari daftar');
}

/* ---- v1.6.2: keterangan rusak menjadi cacat ---- */
{
  const TG = '2026-12-28', sku = '75PS1', J = (it, al) => D(O('laporanTx', { tanggal: TG, jenis: 'penjualan', data: { metode: 'Tunai', alasanHarga: al || '', items: it } })).transaksi.id, TX = (i) => db.Transaksi.find((t) => t.id === i);
  D(O('laporanTx', { tanggal: TG, jenis: 'masuk', data: { sku: sku, qty: 9 } }));
  const a = J([{ sku: sku, qty: 1, harga: 50000, ket: 'rusak' }, { sku: sku, qty: 1, harga: 50000, ket: 'Rusak sudut' }, { sku: sku, qty: 1, harga: 122000 }]), b = J([{ sku: sku, qty: 1, harga: 50000 }], '75P RUSAK'), c = J([{ sku: sku, qty: 1, harga: 122000, ket: 'pengrusakan' }]);
  const nama = JSON.stringify(db.Transaksi.filter((t) => t.jenis === 'RUSAK')), uang = () => JSON.stringify([db.Transaksi.map((t) => [t.nominal, t.hpp]), db.Barang.map((x) => x.stok), D(O('laporanHarian', { tanggal: TG })).kas]), u = uang();
  cek(D(O('bootstrap')).ketCacat === false && !A('rapikanCacat', {}).ok, 'ubah rusak ke cacat: ditandai belum, hanya Owner'); const r = D(O('rapikanCacat', {})), L = JSON.parse(TX(a).detail).lines;
  cek(L[0].ket === 'cacat' && L[1].ket === 'Cacat sudut' && !L[2].ket && /\(cacat\).*\(Cacat sudut\)/.test(TX(a).deskripsi) && !/rusak/i.test(TX(a).deskripsi) && JSON.parse(TX(b).detail).alasanHarga === '75P CACAT', 'keterangan dan alasan yang terlanjur ditulis rusak menjadi cacat', TX(a));
  cek(JSON.parse(TX(c).detail).lines[0].ket === 'pengrusakan' && JSON.stringify(db.Transaksi.filter((t) => t.jenis === 'RUSAK')) === nama && uang() === u, 'kata lain, menu Barang Rusak, uang, dan stok tidak berubah');
  cek(r.jumlah >= 2 && D(O('bootstrap')).ketCacat === true && D(O('rapikanCacat', {})).jumlah === 0, 'pengubahan berjalan sekali saja', r);
}

/* ---- v1.5.0: PDF laporan jadi ---- */
{
  const src = fs.readFileSync(__dirname + '/../src/client.js', 'utf8'), a = src.indexOf('const PDF_W'), b = src.indexOf('function angkaMin(n)'), g = src.match(/function angka\(n\).*\n/)[0], m = src.match(/function angkaMin\(n\).*\n/)[0];
  const buat = new Function(g + m + src.slice(a, b) + ';return buatPdf;')(), baris = (n) => Array.from({ length: n }, (_, i) => ['Toko (uji) \\ ' + i + ' \u2014 75T 10, 35S2 20, 30K 15, TGG (5KG) 20 \uD83D\uDE4F', 1234000, '']);
  const cekPdf = (n) => { const s = Buffer.from(buat({ judul: 'Laporan Uji, 01-01-2027', sub: 'x', stok: [['75T', '10-2', '8']], keluar: 2, bag: [['Kas laci', [['Saldo akhir', -5000, 'akhir']]], ['Kredit baru', baris(n)], ['Kosong', [['Uang di laci', 'Cocok', 'hijau'], ['', '', '']]]] })).toString('latin1'); const x = Number(s.match(/startxref\n(\d+)/)[1]); const off = s.slice(x).match(/^\d{10} 00000 n/gm).map((z) => parseInt(z, 10)); return { ok: s.slice(0, 8) === '%PDF-1.4' && s.slice(x, x + 4) === 'xref' && off.every((o, i) => s.slice(o).indexOf((i + 1) + ' 0 obj') === 0), hal: Number(s.match(/\/Count (\d+)/)[1]) }; };
  const p1 = cekPdf(3), p2 = cekPdf(60); cek(p1.ok && p1.hal === 1, 'PDF satu halaman sah', p1); cek(p2.ok && p2.hal > 1, 'PDF panjang otomatis berlanjut ke halaman berikutnya', p2);
}

console.log('\n' + pass + ' lolos, ' + failN + ' gagal'); process.exit(failN ? 1 : 0);
