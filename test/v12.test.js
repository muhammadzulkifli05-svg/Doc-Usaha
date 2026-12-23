// Tes koreksi v1.2 — node test/v12.test.js
const fs = require('fs'); const vm = require('vm');
const code = fs.readFileSync(__dirname + '/../src/core.js', 'utf8');
const sb = {}; vm.createContext(sb); vm.runInContext(code + ';this.createDocUEngine=createDocUEngine;this.sha=docuSha256;', sb);
let pass = 0, failN = 0;
const cek = (cond, label, extra) => { if (cond) { pass++; console.log('ok  ', label); } else { failN++; console.log('FAIL', label, extra === undefined ? '' : JSON.stringify(extra)); } };
const db = {};
const moves = [];
const store = { rows: (t) => (db[t] = db[t] || []), insert: (t, o) => { (db[t] = db[t] || []).push(o); return o; }, save: () => {} };
let clock = new Date('2026-12-10T02:00:00Z');
const sent = [];
let waGagal = true;
const E = sb.createDocUEngine(store, {
  now: () => clock,
  onStockMove: (c, b, q, j, tgl, hariIni) => moves.push({ c, sku: b.sku, q, j, tgl, hariIni }),
  sendWa: (prov, no, tok, pesan) => { sent.push(pesan); return waGagal ? 'HTTP 500' : true; },
  getSecret: (k) => (k === 'WA_TOKEN' ? 'tok' : ''), setSecret: () => {}
});
const R = (a, p, sid, meta) => E.handle(a, p || {}, sid, meta || {});
const D = (r) => { if (!r.ok) throw new Error(r.message); return r.data; };

const setup = D(R('setupOwner', { username: 'owner', password: 'rahasia1' }));
const tok = Object.fromEntries(setup.tokens.map((t) => [t.scope, t.token]));
const devO = { id: 'DEV-O', nama: 'Laptop Owner', platform: 'Mac', k: 'KUNCI-RAHASIA-OWNER' };
const metaO = { device: devO, versi: '1.2.0' };
const lo = D(R('login', { username: 'owner', password: 'rahasia1', token: tok.OWNER }, null, metaO));
const O = (a, p) => R(a, p, lo.sid, metaO);

/* ===== 1. Sesi tidak disimpan apa adanya + terikat perangkat ===== */
const sesi = db.Sesi[db.Sesi.length - 1];
cek(sesi.sid !== lo.sid && sesi.sid.length === 64, '#1 sid di Sheet berupa sidik SHA-256, bukan kode asli');
cek(!!sesi.kunciHash, '#1 sesi terikat kunci perangkat');
cek(O('bootstrap').ok, '#1 sesi valid dengan kunci perangkat yang benar');
const curi = R('bootstrap', {}, lo.sid, { device: { id: 'DEV-O', k: 'kunci-palsu' } });
cek(!curi.ok && curi.code === 'AUTH', '#1 sid yang dicuri tanpa kunci perangkat ditolak', curi.message);
// login ulang (sesi lama terhapus karena dicurigai)
const lo2 = D(R('login', { username: 'owner', password: 'rahasia1', token: tok.OWNER }, null, metaO));
const O2 = (a, p) => R(a, p, lo2.sid, metaO);
cek(O2('bootstrap').ok, '#1 login ulang berhasil');
// sesi lama v1.1 (sid apa adanya) tetap jalan & diubah ke sidik
db.Sesi.push({ sid: 'LEGACYSID1234567890ABCDEFGHJKLMNP', username: 'owner', role: 'owner', cabang: 'SEMUA', scope: 'OWNER', token: tok.OWNER, dibuat: clock.toISOString(), terakhir: clock.toISOString(), perangkat: 'lama', deviceId: '', platform: '' });
cek(R('bootstrap', {}, 'LEGACYSID1234567890ABCDEFGHJKLMNP', {}).ok, '#1 sesi lama v1.1 tetap berlaku');
cek(db.Sesi[db.Sesi.length - 1].sid.length === 64, '#1 sesi lama otomatis diubah ke sidik');

/* ===== 2. Batas percobaan login ===== */
D(O2('saveUser', { username: 'admin.berau', password: 'admin123', nama: 'Siti', role: 'admin', cabang: 'Berau' }));
let pesan = '';
for (let i = 0; i < 5; i++) pesan = R('login', { username: 'admin.berau', password: 'salah' + i, token: tok.Berau }, null, { device: { id: 'X', nama: 'HP asing' } }).message;
cek(/dikunci/.test(pesan), '#2 akun dikunci setelah 5x salah', pesan);
const benar = R('login', { username: 'admin.berau', password: 'admin123', token: tok.Berau }, null, {});
cek(!benar.ok && /dikunci/.test(benar.message), '#2 password benar pun ditolak selama dikunci', benar.message);
const lp = D(O2('listPerangkat'));
cek(lp.loginDikunci.some((x) => x.username === 'admin.berau'), '#2 Owner melihat akun yang dikunci');
D(O2('bukaKunciLogin', { username: 'admin.berau' }));
const devA = { id: 'DEV-A', nama: 'HP Siti', platform: 'Android', k: 'KUNCI-SITI' };
const la = D(R('login', { username: 'admin.berau', password: 'admin123', token: tok.Berau }, null, { device: devA }));
const A = (a, p) => R(a, p, la.sid, { device: devA });
cek(!!la.sid, '#2 setelah dibuka Owner, admin bisa login');
// kunci otomatis habis setelah 15 menit
for (let i = 0; i < 5; i++) R('login', { username: 'tamu', password: 'x' }, null, {});
cek(/dikunci/.test(R('login', { username: 'tamu', password: 'x' }, null, {}).message), '#2 username tak dikenal juga dibatasi');

/* ===== 3. Sesi kedaluwarsa jika tidak aktif ===== */
D(O2('saveKeamanan', { sesiHari: 3, pinMenit: 5 }));
const t0 = clock; clock = new Date(t0.getTime() + 4 * 86400000);
const exp = A('bootstrap');
cek(!exp.ok && /tidak dipakai lebih dari 3 hari/.test(exp.message), '#3 sesi admin berakhir setelah 3 hari tidak aktif', exp.message);
const la2 = D(R('login', { username: 'admin.berau', password: 'admin123', token: tok.Berau }, null, { device: devA }));
const A2 = (a, p) => R(a, p, la2.sid, { device: devA });
const lo3 = D(R('login', { username: 'owner', password: 'rahasia1', token: tok.OWNER }, null, metaO));
const OW = (a, p) => R(a, p, lo3.sid, metaO);

/* ===== 4. PIN semua perangkat (pengaturan tersimpan) ===== */
D(OW('saveKeamanan', { wajibPin: true, pinSemua: true, sesiHari: 7 }));
cek(D(A2('bootstrap')).keamanan.pinSemua === true, '#4 aturan PIN semua perangkat dikirim ke plugin');

/* ===== 5. Laba tidak terlalu besar saat HPP kosong ===== */
D(OW('saveBarang', { sku: 'AG150', cabang: 'SEMUA', nama: 'AG 150', kategori: 'Gabus', hargaGrosir: 85000, hargaEceran: 95000, hpp: 60000, minStok: 10, batasAman: 50, kolomBuku: 'AG 150 (100 KG)' }));
D(OW('saveBarang', { sku: 'WAWAN', cabang: 'SEMUA', nama: 'WAWAN', kategori: 'Gabus', hargaGrosir: 14000, hargaEceran: 15000, hpp: 0, minStok: 5, batasAman: 30 }));
D(OW('penyesuaianStok', { cabang: 'Berau', sku: 'AG150', stok: 100 }));
D(OW('penyesuaianStok', { cabang: 'Berau', sku: 'WAWAN', stok: 100 }));
D(A2('penjualan', { items: [{ sku: 'AG150', qty: 2, harga: 100000 }, { sku: 'WAWAN', qty: 10, harga: 10000 }], metode: 'Tunai' }));
let lap = D(OW('laporan', { cabang: 'Berau', periode: 'harian' })).data;
cek(lap.omzetTanpaHpp === 100000 && lap.labaKotor === 200000 - 120000, '#5 omzet tanpa HPP tidak dihitung laba (laba kotor 80.000)', { tanpa: lap.omzetTanpaHpp, lk: lap.labaKotor });
cek(D(OW('bootstrap', { cabang: 'Berau' })).summary.barangTanpaHpp >= 1, '#5 dasbor Owner diberi tahu barang tanpa HPP');
D(OW('saveBarang', { sku: 'WAWAN', cabang: 'SEMUA', nama: 'WAWAN', kategori: 'Gabus', hargaGrosir: 14000, hargaEceran: 15000, hpp: 7000, minStok: 5, batasAman: 30 }));
const hu = D(OW('hitungUlangHpp', { cabang: 'Berau' }));
lap = D(OW('laporan', { cabang: 'Berau', periode: 'harian' })).data;
cek(hu.diperbarui === 1 && lap.omzetTanpaHpp === 0 && lap.labaKotor === 300000 - 190000, '#5 hitung ulang HPP memperbaiki laba lama', { hu, lk: lap.labaKotor });
const adminLap = D(A2('laporan', { periode: 'harian' })).data;
cek(!('omzetTanpaHpp' in adminLap) && !('labaKotor' in adminLap), '#5 admin tetap tidak melihat HPP/laba');

/* ===== 6. Hapus penjualan kredit → DP & cicilan ikut batal ===== */
const kasAwal = D(OW('kasKecil', { cabang: 'Berau' })).total;
const kr = D(A2('penjualan', { items: [{ sku: 'AG150', qty: 5, harga: 100000 }], metode: 'Kredit', pemesan: { nama: 'Pak Udin' }, dp: 100000, sumberDp: 'Kas Laci', termin: 2, interval: 'mingguan' }));
D(A2('cicilan', { piutangId: kr.piutang.id, nominal: 50000, sumber: 'Kas Laci' }));
cek(D(OW('kasKecil', { cabang: 'Berau' })).total === kasAwal + 150000, '#6 DP + cicilan masuk kas laci');
const hp = D(OW('hapusTransaksi', { id: kr.transaksi.id, alasan: 'batal' }));
cek(hp.ikutDihapus === 2, '#6 dua pembayaran (DP & cicilan) ikut dibatalkan', hp);
cek(D(OW('kasKecil', { cabang: 'Berau' })).total === kasAwal, '#6 kas laci kembali seperti sebelum penjualan kredit');
cek(db.Piutang.find((p) => p.id === kr.piutang.id).status === 'Batal', '#6 piutang berstatus Batal');

/* ===== 7. Hapus penjualan dari pesanan → pesanan aktif lagi ===== */
const ps = D(A2('buatPesanan', { items: [{ sku: 'AG150', qty: 4, harga: 95000 }], pemesan: { nama: 'RM Bahari' }, jadwalAmbil: '2026-12-15T10:00', dp: 50000, sumberDp: 'Kas Laci' }));
const sel = D(A2('selesaikanPesanan', { id: ps.pesanan.id, metode: 'Tunai' }));
const hp2 = D(OW('hapusTransaksi', { id: sel.transaksi.id, alasan: 'salah' }));
const psRow = db.Pesanan.find((x) => x.id === ps.pesanan.id);
cek(psRow.status === 'Siap Diambil' && !psRow.transaksiId && hp2.pesananAktifLagi === 'RM Bahari', '#7 pesanan kembali aktif (Siap Diambil), DP tetap', psRow.status);

/* ===== 8. Scan tanggal lampau → buku stok di baris tanggal itu ===== */
moves.length = 0;
const E2 = sb.createDocUEngine(store, { now: () => clock, onStockMove: (c, b, q, j, tgl, hi) => moves.push({ c, sku: b.sku, q, j, tgl, hi }),
  aiExtract: () => '{"tanggal":"2026-12-12","penjualan":[{"pemesan":"","metode":"Tunai","items":[{"nama":"AG 150","qty":3}]}]}', getSecret: () => 'k' });
const sidS = E2.handle('login', { username: 'owner', password: 'rahasia1', token: tok.OWNER }, null, metaO).data.sid;
const sc = E2.handle('scanLaporan', { cabang: 'Berau', foto: { data: 'x' } }, sidS, metaO).data;
E2.handle('simpanScan', { cabang: 'Berau', tanggal: '2026-12-12', penjualan: sc.penjualan }, sidS, metaO);
const mv = moves.find((m) => m.j === 'KELUAR');
cek(mv && mv.tgl === '2026-12-12' && mv.hi !== '2026-12-12', '#8 KELUAR ditulis ke tanggal laporan (12 Des), bukan hari ini', mv);
const txScan = db.Transaksi.filter((t) => t.tanggal === '2026-12-12' && t.jenis === 'PENJUALAN').pop();
cek(txScan && txScan.jam === '12:00' && JSON.parse(txScan.detail).diinputPada, '#17 transaksi tanggal lampau jam 12:00 + waktu input asli disimpan', txScan && txScan.jam);
cek(/\[Laporan 2026-12-12\]/.test(db.Aktivitas[db.Aktivitas.length - 2].teks + db.Aktivitas[db.Aktivitas.length - 1].teks), '#17 aktivitas diberi label tanggal laporan');

/* ===== 9. Hapus transaksi membalik buku stok ===== */
moves.length = 0;
D(OW('hapusTransaksi', { id: txScan.id, alasan: 'dobel' }));
cek(moves.some((m) => m.j === 'KELUAR' && m.q === -3 && m.tgl === '2026-12-12'), '#9 hapus penjualan mengurangi KELUAR di tanggal transaksinya', moves);

/* ===== 10. Stok yang dipesan tidak bisa dijual sembarangan ===== */
D(A2('batalPesanan', { id: ps.pesanan.id, alasan: 'tes', kembalikanDp: true }));
D(OW('penyesuaianStok', { cabang: 'Berau', sku: 'AG150', stok: 10 }));
const ps2 = D(A2('buatPesanan', { items: [{ sku: 'AG150', qty: 8, harga: 95000 }], pemesan: { nama: 'Toko Jaya' }, jadwalAmbil: '2026-12-20T10:00' }));
const jualDip = A2('penjualan', { items: [{ sku: 'AG150', qty: 5 }], metode: 'Tunai' });
cek(!jualDip.ok && jualDip.code === 'STOK_DIPESAN', '#10 jual 5 ditolak: 8 dari 10 sudah dipesan', jualDip.message);
cek(A2('penjualan', { items: [{ sku: 'AG150', qty: 2 }], metode: 'Tunai' }).ok, '#10 jual 2 (stok bebas) boleh');
cek(A2('penjualan', { items: [{ sku: 'AG150', qty: 1 }], metode: 'Tunai', ambilStokPesanan: true }).ok, '#10 boleh jika dikonfirmasi memakai stok pesanan');
cek(A2('selesaikanPesanan', { id: ps2.pesanan.id, metode: 'Tunai' }).ok === false, '#10 (stok kini 7 < 8, pesanan tak bisa diselesaikan — benar)');
D(OW('penyesuaianStok', { cabang: 'Berau', sku: 'AG150', stok: 30 }));
cek(A2('selesaikanPesanan', { id: ps2.pesanan.id, metode: 'Tunai' }).ok, '#10 pesanan sendiri boleh memakai stok yang dipesannya');

/* ===== 11. Antrean offline tidak dobel ===== */
const nTx = db.Transaksi.length;
const op = { _opId: 'OP-123-ABC', items: [{ sku: 'AG150', qty: 1 }], metode: 'Tunai' };
const r1 = D(A2('penjualan', op));
const r2 = D(A2('batch', { ops: [{ action: 'penjualan', payload: op }] }));
cek(db.Transaksi.length === nTx + 1 && r2[0].ok && r2[0].data.duplikat && r2[0].data.transaksi.id === r1.transaksi.id, '#11 kiriman ulang dengan kode sama tidak dicatat dua kali');

/* ===== 12. HPP rata-rata tertimbang ===== */
D(OW('saveBarang', { sku: '50S1', cabang: 'SEMUA', nama: '50 S1', kategori: 'Gabus', hargaGrosir: 30000, hargaEceran: 35000, hpp: 20000 }));
D(OW('penyesuaianStok', { cabang: 'Berau', sku: '50S1', stok: 10 }));
const bm = D(OW('barangMasuk', { cabang: 'Berau', sku: '50S1', qty: 10, hargaBeli: 26000, bayar: 'Belum Dibayar' }));
cek(bm.barang.hpp === 23000, '#12 HPP = (10×20.000 + 10×26.000) ÷ 20 = 23.000', bm.barang.hpp);
D(OW('hapusTransaksi', { id: bm.transaksi.id, alasan: 'salah' }));
cek(db.Barang.find((b) => b.cabang === 'Berau' && b.sku === '50S1').hpp === 20000, '#12 hapus barang masuk mengembalikan HPP lama');

/* ===== 13. Kirim ulang WA yang gagal ===== */
D(OW('saveNotif', { aktif: true, nomor: '0812', stokHabis: true }));
D(OW('tesNotif'));
const gagal = db.Notifikasi.filter((n) => /^gagal/.test(n.status)).length;
waGagal = false;
const ul = E.tugasTerjadwal();
cek(gagal > 0 && ul.ulang.berhasil === gagal && db.Notifikasi.every((n) => !/^gagal/.test(n.status)), '#13 notifikasi gagal terkirim ulang otomatis', { gagal, ul });

/* ===== 15. Riwayat bisa dimuat bertahap ===== */
const h1 = D(OW('riwayat', { cabang: 'Berau', limit: 3 }));
const h2 = D(OW('riwayat', { cabang: 'Berau', limit: 3, offset: 3 }));
cek(h1.transaksi.length === 3 && h1.adaLagi && h2.transaksi[0].id !== h1.transaksi[0].id && h2.offset === 3, '#15 riwayat per halaman (muat lebih banyak)');
cek(D(OW('riwayat', { cabang: 'Berau', offset: 99999 })).transaksi.length === 0, '#15 halaman di luar batas = kosong');

/* ===== 16. Versi server di setiap balasan ===== */
cek(OW('bootstrap').versi === '1.2.0', '#16 balasan server membawa nomor versi');
cek(db.Sesi.find((s) => s.sid === sb.sha('sid|' + lo3.sid)).versi === '1.2.0', '#16 versi plugin tiap perangkat tercatat');

/* ===== 18. Edit penjualan & pesanan ===== */
D(OW('penyesuaianStok', { cabang: 'Berau', sku: 'AG150', stok: 50 }));
const pj = D(A2('penjualan', { items: [{ sku: 'AG150', qty: 5, harga: 90000 }], metode: 'Tunai', pemesan: { nama: 'Toko A' } }));
const stokSebelum = db.Barang.find((b) => b.cabang === 'Berau' && b.sku === 'AG150').stok;
moves.length = 0;
const ed = D(OW('editPenjualan', { id: pj.transaksi.id, items: [{ sku: 'AG150', qty: 3, harga: 90000 }], metode: 'Transfer', pemesan: { nama: 'Toko A' } }));
const stokSesudah = db.Barang.find((b) => b.cabang === 'Berau' && b.sku === 'AG150').stok;
cek(ed.transaksi.nominal === 270000 && ed.transaksi.metode === 'Transfer' && stokSesudah === stokSebelum + 2, '#18 edit penjualan: total, metode & stok ikut berubah', { n: ed.transaksi.nominal, s0: stokSebelum, s1: stokSesudah });
cek(moves.some((m) => m.q === -2 && m.j === 'KELUAR'), '#18 buku stok ikut dikoreksi');
cek(!A2('editPenjualan', { id: pj.transaksi.id }).ok, '#18 admin tidak bisa edit penjualan (khusus Owner)');
const ps3 = D(A2('buatPesanan', { items: [{ sku: 'AG150', qty: 2, harga: 95000 }], pemesan: { nama: 'Bu Rina' }, jadwalAmbil: '2026-12-22T10:00', dp: 50000 }));
const ep = D(A2('editPesanan', { id: ps3.pesanan.id, items: [{ sku: 'AG150', qty: 4, harga: 95000 }], jadwalAmbil: '2026-12-23T15:00' }));
cek(ep.pesanan.total === 380000 && ep.pesanan.jadwalAmbil === '2026-12-23T15:00' && ep.pesanan.dp === 50000, '#18 edit pesanan (barang & jadwal), DP tetap');
cek(!A2('editPesanan', { id: ps3.pesanan.id, items: [{ sku: 'AG150', qty: 1, harga: 10000 }] }).ok, '#18 total di bawah DP ditolak');

/* ===== 19. Mutasi memicu notif stok habis ===== */
D(OW('saveBarang', { sku: '35S1', cabang: 'SEMUA', nama: '35 S1', kategori: 'Gabus', hpp: 5000 }));
D(OW('penyesuaianStok', { cabang: 'Berau', sku: '35S1', stok: 4 }));
const nN = db.Notifikasi.length;
D(OW('mutasiStok', { dari: 'Berau', ke: 'Tarakan', sku: '35S1', qty: 4 }));
cek(db.Notifikasi.slice(nN).some((n) => n.jenis === 'STOK_HABIS'), '#19 mutasi yang menghabiskan stok mengirim notif STOK HABIS');

console.log('\n' + pass + ' lolos, ' + failN + ' gagal');
if (failN) process.exitCode = 1;
