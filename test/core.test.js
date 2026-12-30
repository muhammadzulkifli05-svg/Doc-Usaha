const fs=require('fs');const vm=require('vm');
const code=fs.readFileSync(__dirname+'/../src/core.js','utf8');
const sb={};vm.createContext(sb);vm.runInContext(code+';this.createDocUEngine=createDocUEngine;this.T=DOCU_TABLES;',sb);
const db={};const store={rows:t=>(db[t]=db[t]||[]),insert:(t,o)=>{(db[t]=db[t]||[]).push(o);return o;},save:()=>{}};
let clock=new Date('2026-12-04T10:00:00Z');
const E=sb.createDocUEngine(store,{now:()=>clock});
const ok=(r,label)=>{if(!r.ok){console.log('FAIL',label,r);process.exitCode=1;}else console.log('ok',label);return r.data;};
const bad=(r,label)=>{if(r.ok){console.log('SHOULD FAIL',label);process.exitCode=1;}else console.log('ok(expected fail)',label,'->',r.message);};
let st=ok(E.handle('setupStatus'),'status');
let s=ok(E.handle('setupOwner',{username:'owner',password:'rahasia1',nama:'Pak Owner'}),'setup');
const tok=Object.fromEntries(s.tokens.map(t=>[t.scope,t.token]));
bad(E.handle('login',{username:'owner',password:'x',token:tok.OWNER}),'bad pw');
let o=ok(E.handle('login',{username:'owner',password:'rahasia1',token:tok.OWNER}),'login owner');
const H=(a,p)=>E.handle(a,p,o.sid);
ok(H('saveUser',{username:'admin.berau',password:'admin123',nama:'Admin 1',role:'admin',cabang:'Berau'}),'add admin');
ok(H('saveBarang',{sku:'AG150',cabang:'SEMUA',nama:'AG 150',kategori:'Gabus',ukuran:'100 KG',hargaGrosir:85000,hargaEceran:95000,hpp:60000,minStok:10}),'barang');
ok(H('barangMasuk',{cabang:'Berau',sku:'AG150',qty:50,supplier:'CV Sumber',hargaBeli:62000,bayar:'Rekening/QRIS'}),'masuk');
let a=ok(E.handle('login',{username:'admin.berau',password:'admin123',token:tok.Berau}),'login admin');
const AD=(x,p)=>E.handle(x,p,a.sid);
let pj=ok(AD('penjualan',{items:[{sku:'AG150',qty:10,tier:'Grosir'}],pemesan:{nama:'Toko Berkah',wa:'0812'},metode:'Kredit'}),'jual kredit');
bad(AD('penjualan',{items:[{sku:'AG150',qty:100}],metode:'Tunai'}),'stok kurang');
ok(AD('penjualan',{items:[{sku:'AG150',qty:2}],metode:'Tunai',diskon:5000}),'jual tunai');
ok(AD('pengeluaran',{kategori:'Plastik & Lakban Packing',nominal:45000,keterangan:'Lakban',sumber:'Kas Laci'}),'pengeluaran');
bad(AD('resetToken',{scope:'Berau'}),'admin reset');
let k=ok(H('saveKaryawan',{cabang:'Berau',nama:'Rian',skema:'Bulanan',gajiPokok:3000000,tunjangan:300000,maksKasbon:1000000}),'karyawan');
let kb=ok(AD('kasbon',{karyawanId:k.karyawan.id,nominal:100000,alasan:'berobat'}),'kasbon admin');
console.log('status',kb.kasbon.status);
ok(H('approveKasbon',{id:kb.kasbon.id}),'approve');
bad(AD('kasbon',{karyawanId:k.karyawan.id,nominal:950000}),'limit');
ok(AD('cicilan',{piutangId:pj.piutang.id,nominal:pj.piutang.sisa}),'cicil lunas admin');
let boot=ok(AD('bootstrap',{}),'boot admin');
console.log('summary admin',JSON.stringify(boot.summary));
console.log('piutang',boot.piutang.map(p=>p.status));
bad(H("konfirmasiLunas",{piutangId:pj.piutang.id}),"sudah langsung lunas");
let g=ok(H('prosesGaji',{karyawanId:k.karyawan.id,periode:'2026-12'}),'gaji');console.log(g.teks.split('\n').slice(-4).join(' | '));
let lap=ok(H('laporan',{periode:'bulanan'}),'laporan');console.log('lap',lap.data.omzet,lap.data.labaBersih,lap.perCabang[0]);
let lapA=ok(AD('laporan',{periode:'harian'}),'lap admin');console.log('admin has laba?','labaBersih' in lapA.data);
let rw=ok(AD('riwayat',{}),'riwayat');console.log(rw.transaksi.map(t=>t.jenis+':'+t.nominal).join(', '));
// reset token -> admin forced logout
ok(H('resetToken',{scope:'Berau'}),'reset');
bad(AD('bootstrap',{}),'admin forced out');
// delete sale restores stock
let r2=ok(H('riwayat',{jenis:'PENJUALAN'}),'r2');
ok(H('hapusTransaksi',{id:r2.transaksi[0].id,alasan:'salah input'}),'hapus');
let b2=ok(H('bootstrap',{cabang:'Berau'}),'boot owner');console.log('stok AG150 berau',b2.barang.find(x=>x.sku==='AG150').stok, 'aktivitas',b2.aktivitas.length);
// new month token expiry
clock=new Date('2027-01-01T01:00:00Z');
bad(H('bootstrap',{}),'month rollover');
console.log('tables',Object.keys(db).map(t=>t+':'+db[t].length).join(' '));

// ================= v1.1 =================
console.log('--- v1.1 ---');
clock=new Date('2027-01-02T02:00:00Z');
const tk2=Object.fromEntries(E.actions.listToken.fn(null,{}).tokens.map(t=>[t.scope,t.token]));
let o2=ok(E.handle('login',{username:'owner',password:'rahasia1',token:tk2.OWNER},null,{device:{id:'DEV-OWNER',nama:'Laptop Owner',platform:'Windows'}}),'login owner dev');
const O=(a,p)=>E.handle(a,p,o2.sid);
let a2=ok(E.handle('login',{username:'admin.berau',password:'admin123',token:tk2.Berau},null,{device:{id:'DEV-HP1',nama:'HP Siti',platform:'Android'}}),'login admin dev');
const A2=(a,p)=>E.handle(a,p,a2.sid);
ok(O('barangMasuk',{cabang:'Berau',sku:'AG150',qty:100,hargaBeli:62000,bayar:'Belum Dibayar'}),'restock');
// batas stok
ok(O('saveBatasStok',{cabang:'SEMUA',items:[{sku:'AG150',minStok:20,batasAman:200}]}),'batas');
let bb=ok(O('bootstrap',{cabang:'Berau'}),'boot');console.log('status AG150', bb.barang.find(x=>x.sku==='AG150').status,'(expect cukup)');
bad(O('saveBatasStok',{cabang:'Berau',items:[{sku:'AG150',minStok:50,batasAman:40}]}),'batas invalid');
// kredit with DP + 3x cicilan + foto
let pk=ok(A2('penjualan',{items:[{sku:'AG150',qty:10,tier:'Grosir',harga:85000}],pemesan:{nama:'Pak Udin'},metode:'Kredit',dp:250000,sumberDp:'Kas Laci',termin:3,interval:'bulanan',foto:{data:'xx'}}),'kredit dp');
console.log('piutang', pk.piutang.total, pk.piutang.terbayar, pk.piutang.sisa, pk.piutang.jadwal.map(j=>j.tanggal+':'+j.nominal).join(' '), 'next', pk.piutang.jatuhTempoBerikut, pk.piutang.tagihanBerikut);
let ci=ok(A2('cicilan',{piutangId:pk.piutang.id,nominal:200000,sumber:'Rekening/QRIS'}),'cicil');console.log('next after cicil',ci.piutang.jatuhTempoBerikut,ci.piutang.tagihanBerikut,ci.piutang.status);
// pesanan
let ps=ok(A2('buatPesanan',{items:[{sku:'AG150',qty:5,tier:'Eceran',harga:95000}],pemesan:{nama:'RM Bahari',wa:'0812'},jadwalAmbil:'2027-01-03T17:00',dp:100000,sumberDp:'Kas Laci'}),'pesanan');
let bb2=ok(A2('bootstrap',{}),'boot2');console.log('dipesan', bb2.barang.find(x=>x.sku==='AG150').dipesan, 'pesanan aktif', bb2.pesanan.length);
ok(A2('ubahStatusPesanan',{id:ps.pesanan.id,status:'Siap Diambil'}),'status pesanan');
const kasBefore=ok(A2('kasKecil',{}),'kas').total;
let sp=ok(A2('selesaikanPesanan',{id:ps.pesanan.id,metode:'Tunai'}),'selesai pesanan');
const kasAfter=ok(A2('kasKecil',{}),'kas2').total;console.log('kas laci delta after selesai (expect 375000):',kasAfter-kasBefore);
// rusak
ok(A2('barangRusak',{sku:'AG150',qty:2,penyebab:'Pecah saat bongkar muat'}),'rusak');
let dr=ok(O('daftarRusak',{cabang:'Berau'}),'daftar rusak');console.log('rusak qty',dr.qty,'rugi',dr.kerugian);
// kas kecil
ok(O('aturKasKecil',{cabang:'Berau',plafon:1500000,minimum:200000}),'atur kas');
ok(A2('transferKas',{arah:'isi',nominal:300000}),'isi kas');
bad(A2('transferKas',{arah:'setor',nominal:999999999}),'setor > saldo');
let op=ok(A2('opnameKas',{fisik:kasAfter+300000-50000}),'opname');console.log('selisih',op.selisih);
let kk=ok(A2('kasKecil',{}),'kas3');console.log('kas total',kk.total,'mutasi',kk.mutasi.length, kk.perCabang[0]);
// saran kulakan
let sk=ok(O('saranKulakan',{cabang:'Berau'}),'saran');console.log('saran',sk.list.slice(0,3).map(x=>x.nama+':'+x.urgensi+':'+x.saran));
// notifikasi & keamanan & perangkat
ok(O('saveNotif',{aktif:true,nomor:'0812',token:'abc',batasBesar:500000}),'notif cfg');
ok(A2('penjualan',{items:[{sku:'AG150',qty:8,harga:90000}],metode:'Tunai'}),'trx besar');
let nl=ok(O('listNotifikasi',{}),'notif list');console.log('notif',nl.notifikasi.map(n=>n.jenis+':'+n.status.slice(0,20)).join(' | '));
ok(O('saveKeamanan',{wajibPin:true,pinMenit:3,maksPerangkat:1}),'keamanan');
bad(E.handle('login',{username:'admin.berau',password:'admin123',token:tk2.Berau},null,{device:{id:'DEV-HP2',nama:'HP lain',platform:'Android'}}),'maks perangkat');
let lp=ok(O('listPerangkat',{}),'perangkat');console.log('perangkat',lp.perangkat.map(d=>d.nama+(d.aktif?'*':'')).join(', '));
ok(O('aturPerangkat',{deviceId:'DEV-HP1',blokir:true}),'blokir');
bad(A2('bootstrap',{}),'admin blocked');
bad(E.handle('login',{username:'admin.berau',password:'admin123',token:tk2.Berau},null,{device:{id:'DEV-HP1',nama:'HP Siti'}}),'login blocked dev');
// scan AI (fake env) — new engine with aiExtract
const E2=sb.createDocUEngine(store,{now:()=>clock,aiExtract:()=>'```json {"tanggal":"2027-01-01","penjualan":[{"pemesan":"","metode":"Tunai","items":[{"nama":"AG 150 (100 KG)","qty":3},{"nama":"75T S1","qty":2}]}],"pengeluaran":[{"keterangan":"bensin pickup","nominal":"50000"}],"catatan":"ok"}```',getSecret:()=> 'k'});
let o3=E2.handle('login',{username:'owner',password:'rahasia1',token:tk2.OWNER},null,{}).data;
let sc=ok(E2.handle('scanLaporan',{cabang:'Berau',foto:{data:'x'}},o3.sid),'scan');console.log('scan',JSON.stringify(sc.penjualan),JSON.stringify(sc.pengeluaran));
let ss=ok(E2.handle('simpanScan',{cabang:'Berau',tanggal:sc.tanggal,penjualan:sc.penjualan,pengeluaran:sc.pengeluaran},o3.sid),'simpan scan');console.log('hasil',JSON.stringify(ss.hasil));
let rwS=ok(E2.handle('riwayat',{cabang:'Berau',dari:'2027-01-01',sampai:'2027-01-01'},o3.sid),'riwayat tgl scan');console.log('trx tgl 2027-01-01:',rwS.transaksi.map(t=>t.jenis).join(','));
console.log(E2.jadwalRingkasan());
