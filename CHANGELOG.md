# Catatan perubahan DocUsaha (Doc-U)

## 1.6.2 — 2 Januari 2027
- **Pemberitahuan nama sama:** saat nama toko diketik, plugin memberi tahu kalau namanya sudah ada atau mirip, misalnya "TK. Mutiara Jaya" dan "mutiara jaya", lengkap dengan tombol untuk memakai nama yang sudah ada.
- **Gabungkan nama** di halaman Kredit dan Nama Pemesan, khusus Owner. Penjualan, kredit, pembayaran, dan pesanan pindah ke satu nama. Uang, stok, dan tanggal tidak berubah, dan cabang lain tidak ikut.
- Kolom keterangan barang memakai kata **cacat**, bukan rusak. Keterangan dan alasan harga yang terlanjur ditulis "rusak" diubah menjadi "cacat" satu kali, otomatis, saat Owner membuka plugin.
- Server **Code.gs v1.6.2 wajib dipasang**.

## 1.6.1 — 2 Januari 2027
- **Keterangan kondisi barang** di formulir penjualan, satu kolom per barang, misalnya "rusak, sudut patah". Tidak wajib diisi.
- Keterangannya muncul di daftar penjualan, laporan jadi, PDF, Cetak, dan WA, misalnya "75T 1 (rusak)".
- Kalau keterangan diisi, alasan harga tidak biasa tidak diminta lagi untuk barang itu.
- Server **Code.gs v1.6.1 wajib dipasang**.

## 1.6.0 — 2 Januari 2027
- **Gaji karyawan di Laporan Harian**: di Uang keluar dan setor bank ada pilihan **Gaji karyawan** dan **Gaji lewat transfer** (khusus Owner). Gaji masuk ke tanggal laporan yang dibuka, memotong kasbon, dan langsung muncul di Gaji & Kasbon. Catatannya satu, jadi tidak dobel.
- **Ubah dan hapus gaji** dari laporan; potongan kasbonnya ikut dihitung ulang atau dikembalikan.
- **Peringatan gaji dobel**: karyawan dan periodenya sama, atau gajinya sudah diketik sebagai Pengeluaran.
- **Gaji & Kasbon**: tab baru Gaji dibayar, keterangan gaji terakhir, dan Tanggal bayar di Proses Gaji.
- Laporan jadi, PDF, Cetak, dan WA menulis "Gaji karyawan" dari kas laci dengan jumlahnya, tanpa nama.
- Server **Code.gs v1.6.0 wajib dipasang**.

## 1.5.1 — 1 Januari 2027
- **Lebih cepat saat menyimpan**: server cukup dipanggil sekali (sebelumnya dua kali), karena data layar terbaru ikut dikirim bersama balasan simpan.
- **Akses Google Sheet jauh lebih sedikit**: setiap tab dibaca sekali jalan, dan semua perubahan ditulis sekaligus. Contoh: mengubah penjualan 8 barang dari 115 akses menjadi 44, memuat layar dari 42 menjadi 15.
- Tidak ada perubahan tampilan, hitungan, atau isi Sheet.
- Server **Code.gs v1.5.1 wajib dipasang**.

## 1.5.0 — 1 Januari 2027
- **PDF di Lihat laporan jadi**: tombol **Unduh PDF** dan **Bagikan PDF**, ukuran A4, dibuat langsung di perangkat tanpa internet. Di HP, Unduh PDF menyimpan ke folder `DocUsaha/Laporan PDF` di vault.
- **Lewat transfer** sekarang ada totalnya, dan **Kredit dibayar** menampilkan jumlah yang dibayar, tunai atau transfer, sisa atau lunas, dan totalnya. Berlaku di layar, PDF, Cetak, Kirim WA, dan Salin.
- **Cabang Tarakan memakai 25 barangnya sendiri**: 150, 120, 75T, 75P, 75CPR, 50NW, 50S1, 35S1, 35S2, 50CPR, 30K, 10KG, TGG (5KG), 5KG PROFIL, WWN, TTP, dan lembaran 1 sampai 50 CM. Daftar 13 barang dari v1.4.2 diganti saat Owner menekan "Pakai daftar ini" atau menyimpan Data awal. Harga dan stok yang sudah diisi tidak ditimpa.
- Berau, Samarinda, dan Palu tidak berubah daftar barangnya.
- Server **Code.gs v1.5.0 wajib dipasang**.

## 1.4.3 — 31 Desember 2026
- **Kredit lama bisa diubah**: tombol "Ubah" di halaman Kredit dan di daftar "Sudah dimasukkan" pada Tambah kredit lama, di laptop dan HP. Nama, tanggal, jumlah, yang sudah dibayar, dan catatan bisa dibetulkan.
- Kalau kredit sudah ada pembayarannya di laporan, nama dan tanggal dikunci, dan jumlahnya tidak boleh lebih kecil dari yang sudah dibayar.
- Stok dan kas tidak berubah. Angka sebelum dan sesudahnya tercatat di jejak audit.
- Server **Code.gs v1.4.3 wajib dipasang**.

## 1.4.2 — 30 Desember 2026
- Cabang **Tarakan** memakai pilihan barang yang sama dengan Berau: 75T, 75P, 35 STD, NEW, 30K, TGG, WW, 120, 2 CM, 3 CM, 5 CM, 8 CM, 25 CM. Harga Tarakan tidak diambil dari Berau.
- Owner bisa langsung memakainya lewat Laporan Harian > Daftar barang > Pakai daftar ini, tanpa menunggu Data awal.
- Samarinda dan Palu tidak berubah.
- Server **Code.gs v1.4.2 wajib dipasang**.

## 1.4.1 — 30 Desember 2026
Tampilan disamakan dengan rancangan "DocUsaha 1.4", di laptop dan HP. Server tetap **Code.gs v1.4.0**, tidak perlu diganti lagi.
- Menu samping, beranda, Laporan Harian, Kredit, Data awal, Tambah kredit lama, Daftar barang, Ubah laporan lama, dan Laporan jadi mengikuti gambar rancangan.
- Laptop: pembayaran kredit, barang masuk, dan uang keluar diketik langsung di barisnya dan tersimpan sendiri.
- HP: setiap isian satu halaman penuh dengan tombol simpan di bawah, dan halaman Hitung laci sendiri.
- Menu yang tidak ada di rancangan (Scan AI, Token, Pengguna, dan lainnya) dipindah ke "Menu lainnya".

## 1.4.0 — 30 Desember 2026
Menu baru **Laporan Harian**: semua catatan satu hari di satu halaman, memakai data yang sama dengan Kasir, Kredit, dan Kas Kecil (tidak ada yang dicatat dua kali).
- **Laporan Harian**: ketik penjualan, pembayaran kredit, barang masuk, uang keluar, kasbon, dan setor bank. Stok dan saldo kas dihitung sendiri. Uang di laci yang selisih hanya bisa disimpan dengan alasan; stok minus tidak bisa disimpan; harga yang tidak seperti biasanya diminta alasannya.
- **Data awal**: tentukan tanggal mulai (boleh tanggal yang sudah lewat), uang di laci, dan stok awal.
- **Ubah laporan lama**: Owner membuka dengan alasan, Admin mengajukan dulu. Hari berikutnya dihitung ulang dan ditandai "Cek ulang". Semua perubahan dicatat.
- **Kredit**: daftar per nama, tab Belum lunas / Lunas, umur kredit dalam hari, tambah kredit lama. Tanpa jatuh tempo. Dibayar penuh langsung lunas, oleh Admin maupun Owner.
- **Laporan jadi**: dilihat, dicetak, disalin, atau dikirim lewat WA.
- **Nama barang Berau**: 75T, 75P, 35 STD, NEW, 30K, TGG, WW, 120, 2 CM, 3 CM, 5 CM, 8 CM, 25 CM. Berlaku setelah Data awal Berau disimpan; barang bawaan yang tidak dipakai disembunyikan, cabang lain tidak berubah.
- Laporan untuk tanggal yang sudah lewat tidak mengirim WA dan tidak menulis ke tab buku stok lama.
- Server **Code.gs v1.4.0 wajib dipasang**. Tab baru `DU_Laporan` dan kolom baru dibuat otomatis.

## 1.3.1 — 23 Desember 2026
Mode **layar penuh** di Obsidian HP & tablet: bar navigasi bawah, toolbar, tombol mengambang & judul tab Obsidian disembunyikan selama DocUsaha dibuka sehingga tidak lagi menutupi tombol bawah DocUsaha. Aktif otomatis; matikan/nyalakan lewat ikon ⤡ di header, Menu, atau Pengaturan → Layar penuh.

## 1.3.0 — 23 Desember 2026
Tampilan sederhana untuk HP & tablet (beranda ringkas, kasir cepat dengan ubin barang, stok & riwayat satu baris, menu daftar, tata letak tablet dua kolom). Pilihan Gaya tampilan: Otomatis / Sederhana / Lengkap. Server tetap Code.gs v1.2.

## 1.2.0 — 13 Desember 2026
22 koreksi dari audit v1.1 (rincian di README → "Baru di v1.2"):
- Keamanan: sidik sesi di Sheet, sesi & antrean offline tersandi AES-GCM + terikat kunci perangkat, batas percobaan login, sesi kedaluwarsa, PIN diperkuat (+ opsi wajib di laptop).
- Data: laba tidak lagi terhitung dari barang tanpa HPP (+ hitung ulang HPP), hapus penjualan kredit membatalkan DP & cicilan, hapus penjualan pesanan mengaktifkan pesanan lagi, buku stok sesuai tanggal transaksi & ikut dibalik saat hapus/edit, stok dipesan dilindungi, anti-dobel antrean offline, HPP rata-rata tertimbang, kirim ulang WA gagal.
- Lainnya: edit penjualan & pesanan, riwayat muat lebih banyak, cek versi, notif stok habis saat mutasi, cetak nota dari HP, pembersihan data otomatis.
- Tab baru: `DU_Operasi`. Kolom baru: `DU_Sesi.kunciHash, versi`, `DU_Notifikasi.id, coba` (ditambahkan otomatis).

## 1.1.0 — 5 Desember 2026
14 fitur tambahan (foto bukti, kredit DP & cicilan, cetak nota, batas stok, pengeluaran harian, kas kecil, URL tersembunyi, scan AI, pesanan, barang rusak, saran kulakan, notifikasi WA, PIN & perangkat).

## 1.0.0 — 4 Desember 2026
Rilis pertama sesuai PRD v1.8.
