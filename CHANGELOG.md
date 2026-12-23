# Catatan perubahan DocUsaha (Doc-U)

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
