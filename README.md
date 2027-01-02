# DocUsaha (Doc-U) — Plugin Obsidian

Sistem pemantauan **stok, penjualan & nama pemesan, pengeluaran harian, gaji & kasbon, piutang, aktivitas terakhir, multi-cabang (Berau, Tarakan, Samarinda, Palu), dan login token 1 bulan** — langsung di dalam Obsidian, untuk **laptop dan HP**.

Datanya disimpan di **Google Sheet DocUsaha** melalui server Google Apps Script, jadi laptop & semua HP selalu melihat data yang sama.

![Beranda Owner](docs/screenshots/02_laptop_beranda_owner.png)

| v1.2 — Edit penjualan | v1.2 — Aturan keamanan | v1.2 — Cetak nota dari HP |
|---|---|---|
| ![](docs/screenshots/43_v12_edit_penjualan.png) | ![](docs/screenshots/46_v12_perangkat_keamanan.png) | ![](docs/screenshots/49_v12_hp_cetak_nota.png) |

![Kasir kredit DP & cicilan](docs/screenshots/03_laptop_kasir_kredit_dp_cicilan.png)

| HP — Admin cabang | HP — Kasir + foto bukti | HP — Scan laporan AI |
|---|---|---|
| ![](docs/screenshots/31_hp_beranda_admin_kas_kecil.png) | ![](docs/screenshots/32_hp_kasir_foto_bukti_transfer.png) | ![](docs/screenshots/36_hp_scan_ai_periksa.png) |

## Baru di v1.6.2
- **Pemberitahuan nama sama:** saat nama toko diketik, plugin memberi tahu kalau namanya sudah ada atau mirip, misalnya "TK. Mutiara Jaya" dan "mutiara jaya", lengkap dengan tombol untuk memakai nama yang sudah ada.
- **Gabungkan nama** di halaman Kredit dan Nama Pemesan, khusus Owner. Penjualan, kredit, pembayaran, dan pesanan pindah ke satu nama. Uang, stok, dan tanggal tidak berubah, dan cabang lain tidak ikut.
- Kolom keterangan barang memakai kata **cacat**, bukan rusak. Keterangan dan alasan harga yang terlanjur ditulis "rusak" diubah menjadi "cacat" satu kali, otomatis, saat Owner membuka plugin.
- Server **Code.gs v1.6.2 wajib dipasang**.

## Baru di v1.6.1
- **Keterangan kondisi barang** di formulir penjualan, satu kolom per barang, misalnya "rusak, sudut patah". Tidak wajib diisi.
- Keterangannya muncul di daftar penjualan, laporan jadi, PDF, Cetak, dan WA, misalnya "75T 1 (rusak)".
- Kalau keterangan diisi, alasan harga tidak biasa tidak diminta lagi untuk barang itu.
- Server **Code.gs v1.6.1 wajib dipasang**.

## Baru di v1.6.0
- **Gaji karyawan di Laporan Harian**: di Uang keluar dan setor bank ada pilihan **Gaji karyawan** dan **Gaji lewat transfer** (khusus Owner). Gaji masuk ke tanggal laporan yang dibuka, memotong kasbon, dan langsung muncul di Gaji & Kasbon. Catatannya satu, jadi tidak dobel.
- **Ubah dan hapus gaji** dari laporan; potongan kasbonnya ikut dihitung ulang atau dikembalikan.
- **Peringatan gaji dobel**: karyawan dan periodenya sama, atau gajinya sudah diketik sebagai Pengeluaran.
- **Gaji & Kasbon**: tab baru Gaji dibayar, keterangan gaji terakhir, dan Tanggal bayar di Proses Gaji.
- Laporan jadi, PDF, Cetak, dan WA menulis "Gaji karyawan" dari kas laci dengan jumlahnya, tanpa nama.
- Server **Code.gs v1.6.0 wajib dipasang**.

## Baru di v1.5.1
- **Lebih cepat saat menyimpan**: server cukup dipanggil sekali (sebelumnya dua kali), karena data layar terbaru ikut dikirim bersama balasan simpan.
- **Akses Google Sheet jauh lebih sedikit**: setiap tab dibaca sekali jalan, dan semua perubahan ditulis sekaligus. Contoh: mengubah penjualan 8 barang dari 115 akses menjadi 44, memuat layar dari 42 menjadi 15.
- Tidak ada perubahan tampilan, hitungan, atau isi Sheet.
- Server **Code.gs v1.5.1 wajib dipasang**.

## Baru di v1.5.0
- **PDF di Lihat laporan jadi**: tombol **Unduh PDF** dan **Bagikan PDF**, ukuran A4, dibuat langsung di perangkat tanpa internet. Di HP, Unduh PDF menyimpan ke folder `DocUsaha/Laporan PDF` di vault.
- **Lewat transfer** sekarang ada totalnya, dan **Kredit dibayar** menampilkan jumlah yang dibayar, tunai atau transfer, sisa atau lunas, dan totalnya. Berlaku di layar, PDF, Cetak, Kirim WA, dan Salin.
- **Cabang Tarakan memakai 25 barangnya sendiri**: 150, 120, 75T, 75P, 75CPR, 50NW, 50S1, 35S1, 35S2, 50CPR, 30K, 10KG, TGG (5KG), 5KG PROFIL, WWN, TTP, dan lembaran 1 sampai 50 CM. Daftar 13 barang dari v1.4.2 diganti saat Owner menekan "Pakai daftar ini" atau menyimpan Data awal. Harga dan stok yang sudah diisi tidak ditimpa.
- Berau, Samarinda, dan Palu tidak berubah daftar barangnya.
- Server **Code.gs v1.5.0 wajib dipasang**.

## Baru di v1.4.3
- **Kredit lama bisa diubah**: tombol "Ubah" di halaman Kredit dan di daftar "Sudah dimasukkan" pada Tambah kredit lama, di laptop dan HP. Nama, tanggal, jumlah, yang sudah dibayar, dan catatan bisa dibetulkan.
- Kalau kredit sudah ada pembayarannya di laporan, nama dan tanggal dikunci, dan jumlahnya tidak boleh lebih kecil dari yang sudah dibayar.
- Stok dan kas tidak berubah. Angka sebelum dan sesudahnya tercatat di jejak audit.
- Server **Code.gs v1.4.3 wajib dipasang**.

## Baru di v1.4.2
- Cabang **Tarakan** memakai pilihan barang yang sama dengan Berau: 75T, 75P, 35 STD, NEW, 30K, TGG, WW, 120, 2 CM, 3 CM, 5 CM, 8 CM, 25 CM. Harga Tarakan tidak diambil dari Berau.
- Owner bisa langsung memakainya lewat Laporan Harian > Daftar barang > Pakai daftar ini, tanpa menunggu Data awal.
- Samarinda dan Palu tidak berubah.
- Server **Code.gs v1.4.2 wajib dipasang**.

## Baru di v1.4.1
Tampilan disamakan dengan rancangan "DocUsaha 1.4", di laptop dan HP. Server tetap **Code.gs v1.4.0**, tidak perlu diganti lagi.
- Menu samping, beranda, Laporan Harian, Kredit, Data awal, Tambah kredit lama, Daftar barang, Ubah laporan lama, dan Laporan jadi mengikuti gambar rancangan.
- Laptop: pembayaran kredit, barang masuk, dan uang keluar diketik langsung di barisnya dan tersimpan sendiri.
- HP: setiap isian satu halaman penuh dengan tombol simpan di bawah, dan halaman Hitung laci sendiri.
- Menu yang tidak ada di rancangan (Scan AI, Token, Pengguna, dan lainnya) dipindah ke "Menu lainnya".

## Baru di v1.4 — Laporan Harian

Menu baru **Laporan Harian**: semua catatan satu hari di satu halaman, memakai data yang sama dengan Kasir, Kredit, dan Kas Kecil (tidak ada yang dicatat dua kali).
- **Laporan Harian**: ketik penjualan, pembayaran kredit, barang masuk, uang keluar, kasbon, dan setor bank. Stok dan saldo kas dihitung sendiri. Uang di laci yang selisih hanya bisa disimpan dengan alasan; stok minus tidak bisa disimpan; harga yang tidak seperti biasanya diminta alasannya.
- **Data awal**: tentukan tanggal mulai (boleh tanggal yang sudah lewat), uang di laci, dan stok awal.
- **Ubah laporan lama**: Owner membuka dengan alasan, Admin mengajukan dulu. Hari berikutnya dihitung ulang dan ditandai "Cek ulang". Semua perubahan dicatat.
- **Kredit**: daftar per nama, tab Belum lunas / Lunas, umur kredit dalam hari, tambah kredit lama. Tanpa jatuh tempo. Dibayar penuh langsung lunas, oleh Admin maupun Owner.
- **Laporan jadi**: dilihat, dicetak, disalin, atau dikirim lewat WA.
- **Nama barang Berau**: 75T, 75P, 35 STD, NEW, 30K, TGG, WW, 120, 2 CM, 3 CM, 5 CM, 8 CM, 25 CM. Berlaku setelah Data awal Berau disimpan; barang bawaan yang tidak dipakai disembunyikan, cabang lain tidak berubah.
- Laporan untuk tanggal yang sudah lewat tidak mengirim WA dan tidak menulis ke tab buku stok lama.
- Server **Code.gs v1.4.0 wajib dipasang**. Tab baru `DU_Laporan` dan kolom baru dibuat otomatis.

## Baru di v1.3 — tampilan sederhana untuk HP & tablet

| HP — Beranda | HP — Jual (kasir cepat) | HP — Stok |
|---|---|---|
| ![](docs/screenshots/v13_50_hp_1_beranda_admin.png) | ![](docs/screenshots/v13_50_hp_2_kasir_cepat.png) | ![](docs/screenshots/v13_50_hp_4_stok.png) |

![Tablet mendatar — kasir](docs/screenshots/v13_70_tabletL_2_kasir_cepat.png)

- **Otomatis aktif di HP & tablet**, laptop tetap memakai tampilan lengkap. Bisa diganti di *Menu → Pakai tampilan lengkap* atau *Pengaturan → Gaya tampilan* (Otomatis / Selalu sederhana / Selalu lengkap).
- **Beranda**: satu angka besar (penjualan hari ini), kas laci & pengeluaran, 4 tombol besar (Jual, Pengeluaran, Barang Masuk, Pesanan), maksimal 3 peringatan, 5 aktivitas terakhir.
- **Jual (kasir cepat)**: ketuk ubin barang untuk menambah, tombol +/− besar, pilih Tunai/Transfer/QRIS, Simpan. Kredit, diskon, pesanan & catatan lewat tautan *"Kredit, diskon, pesanan & catatan →"*.
- **Stok**: satu baris per barang dengan angka stok besar & warna status; ketuk untuk Jual / Barang masuk / Rusak / Edit.
- **Riwayat**: baris ringkas + filter cepat (Penjualan, Pengeluaran, Barang masuk, Cicilan); ketuk untuk detail, nota, edit, hapus.
- **Menu**: daftar berkelompok (Setiap hari, Uang & pelanggan, Laporan & alat, Khusus Owner, Akun) menggantikan grid 16 ikon.
- **Tablet**: beranda & menu dua kolom, kasir dengan ubin barang di kiri dan keranjang di kanan.
- **Layar penuh (v1.3.1):** di HP & tablet, bar navigasi & tombol Obsidian di bagian bawah disembunyikan selama DocUsaha dibuka. Ikon ⤡ di header / Menu / Pengaturan untuk mematikan (mis. saat ingin kembali ke catatan Obsidian; bisa juga geser dari tepi kiri layar).
- Server tidak berubah: v1.3 memakai **Code.gs v1.2** (tidak perlu deploy ulang jika v1.2 sudah terpasang).

## Baru di v1.2 — 22 koreksi keamanan & kebenaran data

**Keamanan**

| # | Masalah di v1.1 | Perbaikan v1.2 |
|---|---|---|
| 1 | Kode sesi login tersimpan apa adanya di `data.json` & di Sheet | Di Sheet hanya disimpan **sidik SHA-256**. Di perangkat, kode sesi & antrean offline **disandikan AES-GCM** dengan *kunci perangkat* yang disimpan di penyimpanan aplikasi Obsidian (tidak ikut tersalin bersama folder vault). Server **mengikat sesi ke kunci perangkat**, jadi `data.json` yang dicuri/disalin tidak bisa dipakai login. |
| 2 | Login bisa dicoba tanpa batas | Setelah **5x salah** password/token dalam 15 menit, username dikunci **15 menit** (bisa diatur 3/5/10x & 5–60 menit). Owner mendapat notif WA dan bisa **membuka kunci** di menu *Perangkat & PIN*. |
| 3 | Sesi tidak pernah habis | Sesi berakhir jika perangkat **tidak dipakai 7 hari** (1–31 hari, diatur Owner), selain token yang berganti tiap bulan. |
| 4 | PIN hanya menutup tampilan | Sidik PIN memakai kunci perangkat (tidak bisa ditebak dari `data.json`), hitungan salah PIN tetap tersimpan walau Obsidian ditutup, 5x salah = sesi dihapus. Owner bisa mewajibkan **PIN juga di laptop**. |

**Kebenaran data**

| # | Masalah di v1.1 | Perbaikan v1.2 |
|---|---|---|
| 5 | Barang dengan HPP 0 membuat laba terlihat terlalu besar | Omzet dari barang tanpa HPP **tidak dihitung ke laba** dan ditampilkan sebagai peringatan. Tombol **Hitung Ulang HPP** memperbaiki penjualan lama setelah HPP diisi. |
| 6 | Hapus penjualan kredit → DP & cicilan tetap menambah kas | DP & semua cicilan piutang itu **ikut dibatalkan**. |
| 7 | Hapus penjualan dari pesanan → pesanan tetap "Selesai" | Pesanan **aktif kembali** (Siap Diambil), DP tetap tercatat. |
| 8 | Scan AI untuk tanggal lampau menulis KELUAR ke baris hari ini | Buku stok ditulis ke **kelompok baris tanggal laporan**. Baris STOK tanggal lampau tidak ditimpa. |
| 9 | Hapus transaksi tidak membalik buku stok | Hapus/edit penjualan, barang masuk & mutasi **mengoreksi baris KELUAR/MASUK** di tanggal transaksinya. |
| 10 | Stok yang sudah dipesan bisa terjual | Kasir menolak jika stok bebas tidak cukup, dengan pilihan **"Tetap Jual"** yang tercatat di transaksi. Pesanan sendiri tetap bisa diselesaikan. |
| 11 | Antrean offline bisa tercatat dua kali | Setiap transaksi membawa **kode unik**; kiriman ulang dengan kode yang sama tidak dicatat lagi. Transaksi offline yang ditolak server ditampilkan di beranda. |
| 12 | HPP memakai harga beli terakhir | HPP = **rata-rata tertimbang** (stok lama × HPP lama + barang baru × harga beli). Menghapus barang masuk mengembalikan HPP lama. |
| 13 | Notif WA yang gagal hilang | **Dikirim ulang otomatis** tiap jam (maks. 3x dalam 24 jam) + tombol *Kirim ulang* di log. |

**Perbaikan kecil & bersih-bersih**

| # | Perbaikan |
|---|---|
| 14 | Server lebih cepat: stok dipesan & nama pengguna dihitung sekali per permintaan, judul kolom buku stok dibaca sekali; pembersihan harian otomatis (sesi lama, kode anti-dobel > 30 hari, notifikasi > 90 hari, aktivitas > 180 hari — **transaksi & audit tidak pernah dihapus**). |
| 15 | Riwayat: tombol **Muat lebih banyak** (tidak lagi berhenti di 300 transaksi). |
| 16 | **Cek versi** plugin vs server di beranda + versi plugin tiap perangkat di menu Perangkat. |
| 17 | Transaksi dari scan tanggal lampau dicatat pukul 12:00 tanggal itu, waktu input aslinya disimpan, aktivitas diberi label *[Laporan tgl]*. |
| 18 | **Edit penjualan** (Owner, non-kredit: barang, jumlah, harga, diskon, metode — stok & buku stok ikut dikoreksi) dan **edit pesanan** (barang, jadwal, data pemesan; DP tetap). Riwayat edit tersimpan. |
| 19 | Mutasi stok yang menghabiskan stok mengirim notif **STOK HABIS**. |
| 20 | Cetak dari HP: **Kirim ke aplikasi printer** (nota teks 32/48 kolom untuk RawBT/printer Bluetooth), **Simpan file nota** (.html, buka di browser lalu cetak/PDF). |
| 21 | Folder sementara `DocUsaha-Plugin-Laptop` di laptop boleh dihapus setelah plugin terpasang. |
| 22 | Repo GitHub ini **tidak berisi ID/alamat spreadsheet**. Jika dulu paket v1.0 pernah diunggah ke GitHub publik, hapus repo itu (riwayat commit lama masih menyimpan ID) lalu unggah ulang paket ini. |

### Memperbarui dari v1.1 ke v1.2
1. **Server dulu:** Google Sheet → **Ekstensi → Apps Script** → hapus seluruh isi `Code.gs`, tempel `server/Code.gs` v1.2 → **Simpan**.
2. **Terapkan → Kelola deployment → ✏️ (edit) → Versi: *Versi baru* → Terapkan.** URL `/exec` tetap sama.
3. (Opsional) jalankan fungsi **`setup`** sekali untuk langsung membuat tab baru `DU_Operasi` (kalau tidak, dibuat otomatis).
4. **Plugin:** ganti `main.js`, `manifest.json`, `styles.css` di `.obsidian/plugins/docusaha` di laptop & semua HP → tutup-buka Obsidian.
5. Login lama tetap berlaku; setelah dibuka pertama kali dengan v1.2, sesi otomatis **terikat ke perangkat**. Perangkat yang belum diperbarui ditandai di menu *Perangkat & PIN*.

---

## Baru di v1.1

| # | Fitur | Keterangan |
|---|---|---|
| 1 | **Foto bukti pembayaran** | Di kasir untuk Tunai, Transfer, QRIS, dan Kredit, juga di cicilan, DP, pesanan, isi/setor kas, barang rusak. Foto masuk ke Google Drive (folder *DocUsaha - Foto Nota*) + salinan di vault. Opsi wajib foto untuk Transfer/QRIS. |
| 2 | **Kredit dengan DP & cicilan** | DP/uang muka, lalu pilih *sekali bayar* atau *dicicil 2x–12x* (harian/mingguan/2 minggu/bulanan). Jadwal dibuat otomatis, kartu piutang menampilkan termin yang sudah/belum dibayar, tombol cepat "bayar setengah". |
| 3 | **Cetak nota ke printer** | Tombol **Cetak** di nota (thermal 58 mm / 80 mm / A5), dan cetak tanda pesanan. Di HP: tombol **Bagikan** ke aplikasi printer Bluetooth. Nama toko, alamat, footer diatur di Pengaturan. |
| 4 | **Batas stok per barang (Owner)** | Batas menipis (≤) dan batas aman (≥) per barang, per cabang atau semua cabang sekaligus, plus isi cepat per kategori. Status: Habis · Menipis · Cukup · Aman. |
| 5 | **Pengeluaran Harian di menu kiri** | Tepat di atas Gaji & Kasbon: rekap hari ini & bulan ini, per kategori, daftar dengan foto nota. |
| 6–7 | **Kas Kecil (Laci)** | Saldo kas laci per cabang & total semua cabang, plafon & saldo minimum, isi kas / setor ke rekening, **hitung kas per pecahan** (selisih otomatis tercatat), mutasi dengan saldo berjalan. Kartu kas kecil tampil di beranda. |
| 8 | **URL spreadsheet disembunyikan** | Tidak ada lagi alamat sheet di plugin/GitHub. Alamat server disimpan tersamar; Admin menghubungkan dengan **kode koneksi** dan tidak bisa melihat/mengubahnya. Tombol "Buka Google Sheet" hanya untuk Owner (alamat diambil dari server). |
| 9 | **Scan laporan harian dengan AI** | Foto buku stok / nota / catatan kas → AI (Google Gemini atau Claude) membaca penjualan, pengeluaran, barang masuk → Anda periksa & cocokkan barang → disimpan ke beranda cabang dengan tanggal laporan. |
| 10 | **Pesanan (pre-order)** | Status Baru → Disiapkan → Siap Diambil → Selesai/Batal, jadwal ambil/kirim, DP, stok "dipesan" terlihat di katalog, selesaikan = potong stok + bayar sisa (bisa kredit), batal dengan opsi kembalikan DP. |
| 11 | **Barang rusak** | Penyebab, jumlah, foto; stok berkurang, kerugian (nilai HPP) masuk laporan laba Owner. |
| 12 | **Saran kulakan otomatis** | Dari rata-rata penjualan 7/14/30 hari, stok, barang dipesan, dan batas aman → saran jumlah beli, urgensi, estimasi biaya; kirim daftar belanja ke supplier via WA / simpan catatan. |
| 13 | **Notifikasi WA otomatis ke Owner** | Stok habis/menipis, transaksi besar, pengajuan kasbon, permintaan hapus, login perangkat baru, ringkasan harian pada jam yang dipilih. Lewat gateway **Fonnte** atau **CallMeBot**. |
| 14 | **Kunci PIN & kontrol perangkat** | PIN 6 digit per perangkat (kunci otomatis saat tidak aktif/aplikasi ditinggal, 5x salah = keluar). Owner bisa mewajibkan PIN di HP, membatasi jumlah perangkat per Admin, melihat semua perangkat, **mengeluarkan** atau **memblokir** perangkat dari jarak jauh. |

### Mengaktifkan AI pembaca laporan
1. Buat API key: **Gemini** di aistudio.google.com → *Get API key* (ada kuota gratis), atau **Claude** di console.anthropic.com → *API Keys*.
2. Plugin → **Scan Laporan AI → Pengaturan AI** (Owner) → pilih penyedia, tempel API key → Simpan. Key disimpan di *Script Properties* server, tidak di Sheet dan tidak di HP.
3. Hasil AI selalu ditinjau dulu sebelum disimpan; barang yang tidak cocok ditandai merah.

### Mengaktifkan notifikasi WhatsApp
- **Fonnte** (fonnte.com): daftar, sambungkan nomor WA pengirim dengan scan QR, salin **token** dari menu Device.
- **CallMeBot** (gratis, hanya ke nomor sendiri): ikuti aktivasi di callmebot.com untuk mendapat **apikey**.
- Plugin → **Notifikasi WA** (Owner) → aktifkan, pilih gateway, isi nomor WA Owner & token → **Kirim Tes**.

### Memperbarui dari v1.0
1. Ganti isi `Code.gs` di Apps Script dengan `server/Code.gs` versi baru → jalankan **`setup`** sekali lagi (menambah tab & kolom baru, data lama aman) → **Deploy → Manage deployments → ✏️ → New version**.
2. Ganti `main.js`, `manifest.json`, `styles.css` di folder plugin (laptop), atau biarkan BRAT memperbarui di HP.
3. Owner: buka **Pengaturan → Salin kode koneksi** dan kirim ke Admin bila perlu menghubungkan ulang.

---

## Fitur (sesuai PRD v1.8)

| Modul | Isi |
|---|---|
| **Login 3 lapis** | Username + password + token bulanan 6 digit. Token berlaku 1 bulan kalender, kedaluwarsa otomatis tanggal 1 pukul 00.00. |
| **Manajemen Token (Owner)** | Generate/reset per cabang atau serentak, salin, kirim via WhatsApp. Reset token = semua sesi Admin cabang itu otomatis keluar (force logout). |
| **Tampilan depan** | Jam 24 jam + zona (WITA) & tanggal lengkap (mis. *Jumat, 04 Desember 2026*), diperbarui tiap detik. Tanggal bisa diklik untuk membuka kalender rekap. |
| **Multi-cabang** | Admin terkunci di cabangnya. Owner bisa pindah cabang atau melihat **Semua Cabang (Gabungan)**, kartu perkembangan per cabang, tabel perbandingan, peringkat performa. |
| **Stok Barang** | Katalog per cabang, status warna Hijau/Kuning/Merah, harga Grosir & Eceran, HPP & nilai aset (khusus Owner), stok opname, mutasi antar-cabang. Daftar barang awal diambil dari header Sheet Anda (AG 150, AG 120, 75T S1 … 50CM). |
| **Barang Masuk** | Supplier, no. faktur, harga beli terbaru (memperbarui HPP), status bayar. Stok otomatis bertambah. |
| **Penjualan (Kasir)** | Nama Pemesanan dengan auto-complete pelanggan tetap, WA, catatan, multi-barang, tier harga, diskon, Tunai/Transfer/QRIS/Kredit, nota bisa dikirim ke WA. Stok otomatis berkurang. |
| **Pengeluaran Harian** | 6 kategori siap pakai, sumber dana (Kas Laci / Rekening-QRIS), penerima, **foto nota dari kamera HP** (diunggah ke Google Drive + salinan di vault). |
| **Gaji & Kasbon** | Data karyawan per cabang, skema Harian/Mingguan/Bulanan, batas maksimal kasbon, kasbon dari Admin butuh persetujuan Owner, proses gaji memotong kasbon otomatis, **slip gaji digital ke WA**. |
| **Uang Masuk / Uang Keluar** | Pemasukan di luar penjualan & pengeluaran non-rutin (kulakan, tarik tunai, aset) — dipisah dari beban operasional. |
| **Kredit (Piutang)** | Daftar per nama, lunas dan belum lunas, umur kredit, kredit lama, tombol tagih WA. Dibayar penuh langsung lunas. |
| **Aktivitas Terakhir** | Linimasa bersama Owner & Admin, lengkap dengan penginput, cabang, jam & tanggal. Nominal gaji/HPP disembunyikan dari Admin. |
| **Riwayat** | Filter jenis/tanggal/kata kunci. Owner: edit & hapus (efek stok/kas dibalik otomatis, tercatat audit). Admin: ajukan hapus ke Owner. |
| **Laporan** | Harian/Mingguan/Bulanan, per cabang & konsolidasi, grafik uang masuk vs pengeluaran, pengeluaran per kategori, 10 barang terlaris, laba bersih (Owner). Ekspor ke **catatan Obsidian (.md)**, **PDF** (Export to PDF Obsidian), dan **Excel (.csv)**. |
| **Pencarian global & chip filter** | Satu kotak cari: barang, ukuran, SKU, pemesan, karyawan, nota, supplier. Chip: Semua Item, Stok Menipis, Barang Terlaris, Pesanan Hari Ini, Pengeluaran Hari Ini, Kasbon Aktif, Piutang Jatuh Tempo. |
| **Jejak audit** | Login, reset token, ubah HPP, gaji, edit/hapus transaksi, perubahan pengguna. |
| **Offline** | Saat sinyal hilang, transaksi masuk antrean dan dikirim otomatis saat online. |
| **Mode Demo** | Coba semua fitur tanpa server dengan data contoh. |

---

## Isi repo

```
main.js            ← plugin Obsidian (hasil build, siap pakai)
manifest.json
styles.css
versions.json
server/Code.gs     ← server Google Apps Script (hasil build)
server/appsscript.json
src/core.js        ← logika bisnis (dipakai server & mode demo, jadi perilakunya sama)
src/client.js      ← tampilan plugin
src/server-adapter.js ← penyimpanan Google Sheet, foto ke Drive, sinkron buku stok
build.mjs          ← node build.mjs  → membuat main.js & server/Code.gs
test/core.test.js  ← node test/core.test.js
.github/workflows/release.yml ← membuat GitHub Release saat push tag
docs/screenshots/
```

Plugin ditulis dalam JavaScript biasa tanpa dependensi npm: cukup `node build.mjs` (Node 18+).

---

## 1. Siapkan server (Google Sheet + Apps Script) — sekali saja

1. Buka Google Sheet DocUsaha Anda dengan akun Google **pemilik** sheet.
   **Penting:** klik **Bagikan → Akses umum → Dibatasi (Restricted)**. Server tetap jalan karena Apps Script berjalan sebagai akun Anda; tidak ada yang perlu link sheet.
2. Menu **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs`, lalu tempel seluruh isi **`server/Code.gs`**. Simpan.
   (Skrip harus dibuat dari menu Ekstensi di dalam Sheet, supaya ID/URL spreadsheet tidak perlu ditulis di kode.)
4. (Opsional) ⚙️ Project Settings → centang *Show "appsscript.json"* → tempel isi `server/appsscript.json` (zona waktu Asia/Makassar).
5. Pilih fungsi **`setup`** di toolbar → **Run** → izinkan akses (Sheets, Drive, email, trigger).
   Hasilnya:
   - tab baru `DU_Pengguna, DU_Token, DU_Sesi, DU_Barang, DU_Transaksi, DU_Pelanggan, DU_Karyawan, DU_Kasbon, DU_Piutang, DU_Aktivitas, DU_Audit`;
   - daftar barang awal untuk 4 cabang;
   - **KUNCI SETUP** 6 huruf di log (View → Logs) — catat;
   - pemicu otomatis: token baru tiap tanggal 1 pukul 00.05 dikirim ke email Anda, pembersihan sesi harian, dan pengecekan ringkasan WA tiap jam.
6. **Deploy → New deployment → ⚙️ Web app**
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
   → **Deploy** → salin **URL Web app** (berakhiran `/exec`).
7. Uji: buka URL itu di browser → muncul JSON `{"ok":true,...,"app":"DocUsaha"}`.

> Tab lama Anda (`CABANG TARAKAN`, `CABANG BERAU`, dst.) **tidak diubah strukturnya**. Jika `SINKRON_BUKU_STOK = true` (default), jumlah barang terjual ikut ditambahkan ke baris **KELUAR** tanggal yang sama pada tab cabang, di kolom yang judulnya cocok dengan "Judul kolom di tab buku stok" barang (bisa diubah Owner di menu Stok → ✏️). Sel berisi rumus tidak ditimpa.
>
> Setiap kali `Code.gs` diperbarui: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy** (URL tetap sama).

## 2. Pasang plugin di laptop (Windows / Mac / Linux)

1. Ekstrak **DocUsaha-Plugin-Laptop.zip** → hasilnya folder `docusaha` berisi `main.js`, `manifest.json`, `styles.css`.
2. Salin folder `docusaha` ke `<vault Anda>/.obsidian/plugins/` (folder `.obsidian` tersembunyi; di Windows aktifkan *Hidden items*, di Mac tekan `Cmd+Shift+.`).
3. Obsidian → **Settings → Community plugins** → matikan *Restricted mode* jika perlu → **Reload** → aktifkan **DocUsaha (Doc-U)**.
4. Klik ikon 🏪 di ribbon kiri (atau Command palette: *DocUsaha: Buka DocUsaha*).
5. Tempel URL Web App → **Simpan & Hubungkan** (alamat langsung disimpan tersamar) → isi **Buat Akun Owner Pertama** (nama, username, password, kunci setup) → catat token yang muncul → login dengan token **OWNER**.
6. Menu **Pengguna** → tambah akun Admin per cabang. Menu **Token 1 Bulan** → kirim token cabang ke Admin via WA.

## 3. Pasang plugin di HP (Android / iPhone)

**Cara A — BRAT dari GitHub (disarankan, update otomatis)**
1. Unggah repo ini ke GitHub Anda (lihat bagian 4) dan buat release `1.0.0`.
2. Di Obsidian HP: Community plugins → cari & pasang **BRAT** (Obsidian42 - BRAT) → aktifkan.
3. BRAT → **Add Beta plugin** → isi `NAMA-AKUN-GITHUB/docusaha-obsidian` → Add.
4. Aktifkan **DocUsaha (Doc-U)** → tempel **kode koneksi** (DOCU1-…) dari Owner → login.

**Cara B — salin folder**: jika vault laptop & HP disinkronkan (Obsidian Sync / Syncthing / iCloud), folder `.obsidian/plugins/docusaha` ikut tersalin; tinggal aktifkan pluginnya di HP.

Di HP tampilan otomatis berubah ke tata letak ponsel: header hijau dengan jam, kartu omzet + ikon mata, grid menu, aktivitas terakhir, dan tombol **Kasir** di tengah navigasi bawah. Tombol foto nota membuka kamera.

## 4. Unggah ke GitHub & buat rilis

**Cara A — lewat terminal (rilis dibuat otomatis):**

```bash
cd DocUsaha-GitHub            # folder repo ini (sudah berisi commit & tag 1.6.2)
git remote add origin https://github.com/NAMA-AKUN/docusaha-obsidian.git
git push -u origin main
git push origin 1.6.2         # memicu GitHub Actions → GitHub Release otomatis
```

**Cara B — lewat situs GitHub (tanpa terminal):**
1. github.com → **New repository** → nama `docusaha-obsidian` → *Create repository*.
2. **uploading an existing file** → seret semua isi folder repo ini (kecuali folder `.git`) → *Commit changes*.
3. **Releases → Draft a new release** → *Choose a tag*: ketik `1.6.2` → *Create new tag*.
4. Judul `DocUsaha 1.6.2`, tempel isi `RELEASE-NOTES-1.6.2.md`.
5. Lampirkan file dari folder rilis: `main.js`, `manifest.json`, `styles.css`, `Code.gs`, `docusaha-1.6.2.zip` → **Publish release**.

Aturan Obsidian/BRAT: tag rilis **harus sama persis** dengan `version` di `manifest.json` (tanpa awalan `v`), dan `main.js`, `manifest.json`, `styles.css` harus dilampirkan sebagai file terpisah di rilis.

**Versi berikutnya:** ubah `version` di `manifest.json`, tambahkan baris di `versions.json` & bagian baru di `CHANGELOG.md`, jalankan `npm test`, commit, lalu `git tag X.Y.Z && git push origin X.Y.Z`.

**Pasang di HP lewat BRAT:** Obsidian HP → Community plugins → cari **BRAT** → pasang & aktifkan → BRAT → *Add beta plugin* → isi `NAMA-AKUN/docusaha-obsidian` → aktifkan DocUsaha. BRAT memperbarui otomatis setiap ada rilis baru.

> Jadikan repo **Private** jika tidak ingin kodenya dilihat orang lain (BRAT bisa membaca repo private dengan token GitHub). Repo ini tidak berisi alamat spreadsheet, URL server, token, atau password.

## Akun Mode Demo

Settings → DocUsaha → aktifkan **Mode demo**. Token demo ditampilkan di layar login (klik untuk mengisi).

| Peran | Username | Password |
|---|---|---|
| Owner | `owner` | `owner123` |
| Admin Berau / Tarakan / Samarinda / Palu | `admin.berau`, `admin.tarakan`, `admin.samarinda`, `admin.palu` | `admin123` |

## Catatan keamanan & batasan

- Password disimpan sebagai hash SHA-256 bergaram; token & sesi divalidasi server di setiap permintaan.
- URL Web App harus bisa diakses tanpa login Google agar HP bisa terhubung. Plugin menyimpannya tersamar dan Admin hanya menerima kode koneksi, tetapi orang yang paham teknis tetap bisa membongkar kode itu dari file data plugin. Ini tidak membuka data: setiap permintaan tetap butuh username + password + token bulanan yang benar.
- **Atur berbagi Google Sheet menjadi "Dibatasi"** — ini yang benar-benar menyembunyikan spreadsheet. Tab `DU_*` bisa dibaca siapa pun yang punya akses ke Sheet.
- Token WA & API key AI disimpan di Script Properties (tidak terlihat di Sheet).
- Kunci PIN melindungi dari orang yang meminjam HP; jika HP hilang, Owner memblokir perangkat itu di menu **Perangkat & PIN**.
- v1.2: sesi di Sheet hanya berupa sidik SHA-256, sesi & antrean offline di perangkat disandikan AES-GCM dengan kunci perangkat, login dibatasi 5x salah, sesi kedaluwarsa bila tidak dipakai.
- Google Apps Script butuh ±1–3 detik per permintaan dan cocok untuk ribuan transaksi per bulan. Untuk volume sangat besar, arsipkan `DU_Transaksi` per tahun.
- Ekspor Excel berupa **.csv** (pemisah titik koma, langsung terbuka di Excel Indonesia). PDF dibuat lewat fitur *Export to PDF* bawaan Obsidian dari catatan laporan.
