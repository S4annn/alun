# Catatan tinjauan Alun 1.2

Ruang lingkup mencakup halaman unduhan, pemutar web, penyimpanan browser, API katalog, dan proyek Android. Perbandingan menggunakan [kode BitChord pada revisi 06b6585](https://github.com/kushagrasinghx/BitChord/tree/06b658585891248bb7dafa117000b22540a96673) dan [catatan rilisnya](https://github.com/kushagrasinghx/BitChord/releases). Tinjauan berfokus pada alur pengguna dan modul terkait. Hasil ini tidak mencakup seluruh baris kode, perangkat, atau layanan pihak ketiga.

## Yang bisa dipakai

| Alur | Alun 1.2 | Batas penggunaan |
| --- | --- | --- |
| Membuka situs | Halaman pengenalan di `/`, pemutar di `/app` | Profil situs lama tetap berada pada origin lama. Ekspor JSON sebelum berpindah. |
| Impor Spotify | Koleksi → Impor playlist Spotify, atau buka playlist lewat Cari | Menyalin metadata hingga 50 lagu publik. Impor ulang memperbarui salinan. Pencocokan audio berjalan saat pemutaran. |
| Impor YouTube | Koleksi → Impor playlist YouTube | Hingga 50 video pertama untuk ID playlist publik berawalan PL. Memerlukan layanan katalog. |
| Unduhan | Koleksi → Unduhan, atau menu lagu Alun Originals | Sepuluh rekaman bawaan. Web memakai Cache Storage, Android memakai penyimpanan internal. Penghapusan data aplikasi menghapus unduhan. |
| Dengar berdua | WebRTC dengan pertukaran kode dan Google STUN | Jaringan tertentu tidak mendukung koneksi langsung. Bagikan kode hanya ke teman tepercaya. |
| Cadangan | Ekspor dan impor JSON dari Pengaturan | Berisi daftar dan metadata. File audio harus diunduh lagi. |
| Akun | Nama panggilan dan profil tamu | Modul Drive belum terhubung ke proses masuk. |

## Prioritas berikutnya

1. **Keandalan unduhan.** Uji pergantian jaringan, ruang hampir penuh, dan penghentian proses pada perangkat fisik. Tambahkan antrean persisten dan pemulihan transfer seperti [DownloadRecoveryWorker](https://github.com/kushagrasinghx/BitChord/blob/06b658585891248bb7dafa117000b22540a96673/app/src/main/java/com/music/bitchord/download/DownloadRecoveryWorker.kt). Perlu izin untuk memperluas katalog offline.
2. **Impor yang lebih lengkap.** Tambahkan pratinjau, laporan lagu yang gagal dicocokkan, penyuntingan salinan, dan dukungan halaman berikutnya jika sumber menyediakan data. Bandingkan dengan [impor BitChord](https://github.com/kushagrasinghx/BitChord/blob/06b658585891248bb7dafa117000b22540a96673/app/src/main/java/com/music/bitchord/ui/components/SpotifyImportAlert.kt).
3. **Sinkronisasi lintas perangkat.** Pertahankan mode tamu. Tawarkan Google hanya ketika pengguna ingin menyinkronkan koleksi. Pisahkan persetujuan akses Drive dari identitas pengguna. Login YouTube tidak menyelesaikan pembatasan pemutaran.
4. **Ruang dengar bersama.** Untuk jaringan yang tidak dapat terhubung langsung, evaluasi layanan ruang dan sinkronisasi waktu. [Backend BitChord](https://github.com/kushagrasinghx/BitChord/tree/06b658585891248bb7dafa117000b22540a96673/backend/party) menyimpan status sesi di server. Operasional layanan perlu anggaran dan batas pemakaian.
5. **Android.** Widget layar utama, Android Auto, dan pengiriman riwayat ke Last.fm atau ListenBrainz belum tersedia. Prioritaskan kontrol pemutar serta pengujian Bluetooth dan layar kunci sebelum integrasi tambahan.

## Pemeliharaan rilis

- Jalankan `python scripts/verify_release.py` setelah memperbarui APK, README, dan halaman unduhan. Skrip membandingkan hash, aset dalam APK, katalog offline, dan referensi cache web.
- Jalankan tes unit dan Android Lint sesuai [panduan Android](../android/README.md). Periksa tanda tangan dengan apksigner sebelum menerbitkan APK. Build debug masih dipakai untuk menjaga kompatibilitas pembaruan penguji.
- Pisahkan modul pemutar, tampilan, dan penyimpanan dari `app.js` secara bertahap. Berkas APK versi lama masih dipertahankan untuk tautan lama. Pertimbangkan memindahkan rilis berikutnya ke GitHub Releases.
- Jaga konfigurasi server di lingkungan deployment. Kode browser, metadata, dan APK dapat dibaca publik. Tinjauan berkas aktif tidak membuktikan tidak adanya kebocoran di seluruh riwayat Git, log, atau konfigurasi hosting.
