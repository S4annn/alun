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

## Perbandingan pengaturan dan pengalaman pemakai

Nomor gambar merujuk pada 28 tangkapan layar BitChord yang digunakan saat peninjauan. Status di bawah mengacu pada Alun 1.2.0. Opsi yang terlihat di BitChord belum tentu tersedia pada setiap perangkat.

| Gambar | Kelompok | Dukungan Alun | Yang belum tersedia |
| --- | --- | --- | --- |
| 1–2 | Sumber musik | Rekaman langsung, katalog YouTube, dan pencocokan judul, artis, serta durasi | Urutan sumber pilihan pengguna, WebDAV, SMB, JioSaavn, add-on, dan toleransi durasi yang dapat diatur |
| 3 | Akun | Profil tamu, salinan playlist publik Spotify dan YouTube | Koneksi akun Google dan Spotify, playlist privat, Discord, Last.fm, ListenBrainz |
| 4 | Sesi bersama | Dua pengguna, kode undangan dan balasan, sinkronisasi putar dan jeda tanpa akun | Ruang multipengguna, kode pendek, antrean kolaboratif, pemulihan sesi melalui server |
| 5–6 | Wi-Fi dan seluler | Kualitas mengikuti sumber audio | Profil bitrate per jaringan, estimasi pemakaian data, verifikasi lossless |
| 7 | Unduhan | Pilih, simpan, verifikasi ukuran dan hash, putar, hapus, serta lihat pemakaian ruang untuk Alun Originals | Unduhan khusus Wi-Fi, antrean persisten, pembaruan otomatis playlist, unduh otomatis favorit, ekspor media |
| 8–10 | Pemutaran | Kecepatan, timer, A–B, equalizer Android enam kontrol jika perangkat mendukung. Crossfade dan AutoMix terbatas pada pemutar lokal di komputer | Crossfade native, normalisasi volume, lewati hening, audio spasial, keluaran bit-perfect, pilihan USB DAC dan presisi keluaran |
| 11–13 | Tampilan dan lirik | Terang dan gelap, font sistem, ukuran teks, pengurangan animasi dan efek kaca, bentuk sampul, waktu tersisa, fokus dan koreksi waktu lirik | Canvas, sampul video, tanda tangan artis, pemilihan penyedia lirik, terjemahan lirik, variasi tata letak pemutar |
| 14 | Isi Beranda | Tampilkan atau sembunyikan bagian dan tentukan bagian pertama. Thumbnail persegi tersedia | Konversi otomatis versi video ke rekaman studio |
| 15 | Cadangan | Data koleksi JSON dan Recap lokal | Cadangan lengkap pengaturan, riwayat, Recap dan pemulihan lintas perangkat via Drive |
| 16 | Performa | Kurangi animasi dan efek kaca | Permintaan refresh rate tinggi dan profil performa terukur |
| 17 | Musik lokal | Tidak disertakan sesuai pilihan produk Alun | Pemindaian folder dan filter rekaman suara |
| 18 | Penyimpanan | Hapus unduhan per lagu dan lihat total ukuran | Batas cache terpisah untuk audio dan gambar, hapus massal, pemisahan cache sementara dan unduhan |
| 19, 22 | Kontrol lain | Antrean, riwayat, pintasan sesi, ikon adaptif Android | Aksi geser yang bisa dipilih, kebijakan saat aplikasi ditutup, tombol bagian favorit, pencocokan gelombang, statistik codec, pilihan ikon manual |
| 20–21, 25 | Bahasa | Inggris, Indonesia, Melayu, Spanyol, Jepang, Korea. Situs pengenalan memakai Inggris dan Indonesia | Kesetaraan terjemahan untuk seluruh pesan, terutama opsi baru di luar Inggris dan Indonesia |
| 23 | Radio | Radio berdasarkan favorit dan riwayat, stasiun artis serta katalog pilihan, tanpa akun | Sinkronisasi stasiun dari akun penyedia |
| 24, 27–28 | Jelajah | Delapan suasana dan sepuluh genre | Katalog berdasarkan dekade, wilayah, dan cakupan genre lebih luas |
| 26 | Pencarian | Pencarian katalog, saran, serta tautan Spotify dan YouTube | Tab khusus pencarian koleksi yang dapat dipakai offline dan pencarian berdasarkan lirik |

## Hasil verifikasi

- Chrome pada situs publik berhasil membuka halaman pengenalan, masuk sebagai tamu, mengimpor 50 judul dari playlist Spotify Indonesia, memuat ulang daftar, lalu memutar dan menghapus satu Alun Original setelah jaringan dimatikan. Navigasi diuji untuk sembilan halaman pemutar.
- Halaman pengenalan diuji pada lebar 320, 390, 820, dan 1440 piksel, termasuk pemilihan bahasa, panel informasi, dan nilai checksum.
- Build debug Android selesai. Empat pengujian unit lulus. Satu pengujian jaringan opsional dilewati. Lint melaporkan tiga peringatan pembaruan dependensi AppCompat dan Media3 tanpa error. Sertifikat penandatanganan sesuai versi 1.1.1.
- Belum diuji di HP fisik untuk unduhan native, perpindahan Bluetooth, pembaruan di atas versi lama, dan jaringan seluler berbeda. Pengujian web memakai simulasi offline di Chrome.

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
