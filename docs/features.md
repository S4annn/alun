# Alun 1.6.7 · Cakupan fitur

Nomor mengacu pada urutan 28 tangkapan layar pengaturan dan navigasi BitChord. Setiap baris memisahkan kemampuan yang tersedia, keterbatasan, dan pekerjaan tersisa. Fitur Android yang tercantum sudah masuk kode APK. Pengujian perangkat fisik masih diperlukan. Fitur bertanda **Konfigurasi** tidak tampil pada instalasi publik tanpa layanan terkait.

| Gambar | Menu | Yang bisa digunakan di Alun | Batas dan fitur yang belum ada |
|---|---|---|---|
| 01 | Sumber jaringan | Android bisa mengimpor salinan audio dari penyedia WebDAV atau SMB di Files. Toleransi durasi Spotify tersedia saat durasi diketahui. | Memerlukan penyedia dokumen yang terhubung ke server. Belum ada klien protokol bawaan, pemindaian berkala atau streaming langsung dari NAS. |
| 02 | Urutan sumber | Android mencoba audio YouTube dan menyegarkan alamat yang kedaluwarsa sekali saat 403. Originals memiliki sumber sendiri. | Belum ada urutan sumber yang bisa digeser, JioSaavn, katalog YouTube Music dengan akun, server addon, pergantian sumber otomatis ke kualitas lebih baik, atau lossless. |
| 03 | Akun dan integrasi | **Konfigurasi** Supabase untuk Google, Spotify dan Discord di web dan Android. Izin web terpisah untuk otorisasi Google Drive, membaca playlist YouTube, Spotify playlist serta Liked Songs. Sinkronisasi koleksi manual memakai tabel Supabase. ListenBrainz dapat dihubungkan per sesi. | Belum ada identitas Google permanen, sinkronisasi otomatis, Discord Rich Presence atau Last.fm. Impor akun membaca maksimal 200 halaman dan bergantung pada kuota layanan serta ruang lokal. Tautan publik dibatasi 500 item. |
| 04 | Dengar berdua | Tamu bisa menjadi host atau mengikuti lewat HTTPS. Sesi cepat mendukung HTTPS dan cadangan PeerJS Cloud dengan satu pemindaian QR atau kode delapan karakter. Mode manual tetap memakai dua QR. **Konfigurasi** relay WebSocket memberikan kode singkat, tampilan latensi ke server, alamat server khusus, dua peserta atau grup hingga lima orang, sambung ulang dalam 45 detik, sinkronisasi lagu, jeda dan posisi, serta usulan lagu dari tombol tambah antrean saat host punya antrean. | Belum ada grup besar, daftar identitas akun, penyuntingan antrean bersama penuh atau sinkronisasi presisi sampel. Grup memerlukan server WebSocket terpisah. |
| 05 | Wi-Fi | Android menyimpan pilihan tertinggi, mendekati 128 kbps atau paling hemat. Berlaku untuk stream baru. | Bergantung pada format sumber. Estimasi 58 MB per jam berlaku untuk 128 kbps. Belum ada lossless atau jaminan 320 kbps. |
| 06 | Data seluler | Pilihan kualitas terpisah dengan tiga tingkat yang sama. Koneksi non-Wi-Fi memakai profil ini. | Tidak mengganti stream di tengah lagu. Label koneksi menunjukkan profil stream berikutnya. Bitrate bergantung pada sumber. |
| 07 | Unduhan | Android menangani hingga dua transfer sekaligus dan mencoba memakai ulang bagian awal audio dari cache untuk URL yang sama. Android menyediakan unduhan per lagu dari menu •••, progres, hapus, dan unduhan saat disukai. Android bisa mengikat transfer file ke Wi-Fi dan mencoba ulang ketika Alun terbuka. Tombol unduh massal tersedia pada favorit dan playlist lokal. Ukuran ditampilkan. | Web terbatas pada 10 Originals. Katalog Android memerlukan sumber yang tersedia dan ukuran file yang diketahui. Kualitas unduhan baru bisa mengikuti jaringan, memilih tingkat tertinggi, mendekati 128 kbps, atau menghemat data. Belum ada ekspor audio, sinkronisasi terjadwal atau jaminan melanjutkan transfer dari byte terakhir. |
| 08 | Keluaran audio | Google Cast untuk Alun Originals dari menu lagu di web dan Android. Ketuk persentase volume untuk membuka panel keluaran Android. Android memakai jalur standar atau mengizinkan float 32-bit pada sumber kompatibel setelah mulai ulang. Preferensi DAC USB, perataan bagian keras stereo PCM 16-bit, dan syarat perangkat eksternal terhubung. | DAC perlu terhubung saat pengaturan diterapkan. Koneksi eksternal tidak memastikan rute aktif. Belum ada bit-perfect, pengukuran LUFS per lagu atau konfirmasi format keluaran DAC. Float dapat melewati pemrosesan PCM. |
| 09 | Transisi dan efek | Android mendukung lewati hening, fade 30 detik terakhir timer, pelebaran stereo jika tersedia, EQ tujuh pita dan keseimbangan kiri/kanan stereo 16-bit. | Tidak menjamin Dolby Atmos, spatial multikanal atau ambang hening satu detik. Rentang EQ mengikuti efek sistem. |
| 10 | Crossfade dan AutoMix | Android memakai dua pemutar Media3. Di web, transisi bekerja antara dua Alun Originals. Crossfade 0–12 detik atau AutoMix 2–8 detik berdasarkan durasi. | Durasi dibatasi untuk klip pendek. Tidak aktif pada IFrame. Android melewati transisi jika lagu berikutnya belum siap. Belum ada pencocokan ketukan. |
| 11 | Pemutar dan lirik | Pemutar mini tetap terbuka saat memilih lagu. Geser ke atas untuk membuka pemutar, atau ke samping untuk berpindah lagu. Pembukaan otomatis tersedia di pengaturan. Gerakan sampul statis, sembunyikan pratinjau, buramkan lirik pasif, geser waktu lirik, LRCLIB opsional, lirik katalog dan impor berkas LRC untuk sesi berjalan. | Belum ada video sampul, kontrol video seluler, Canvas, tanda tangan artis, bahasa terjemahan, urutan penyedia, lrc.red, BiniLyrics, BetterLyrics, BetterLyrics Potato, LyricsPlus, Unison, teks YouTube, YouTube Music, KuGou atau Genius sebagai penyedia lirik. |
| 12 | Tampilan | Gelap, terang, mengikuti sistem, pilihan font sistem, ukuran teks, kurangi animasi, kurangi kaca, matikan warna sampul di lirik dan sampul layar penuh atau persegi. | Belum ada refraksi Liquid Glass, koleksi font lengkap atau pematian semua efek warna di seluruh aplikasi. |
| 13 | Gaya pemutar | Sampul lebar album dan playlist, durasi total atau sisa, gaya sampul, monokrom dan sederhana. | Sampul lebar tetap mengikuti area konten. Belum ada gaya Legacy atau video sampul asli. |
| 14 | Preferensi konten | Android memutar audio. Bagian putar lagi, video cepat, sorotan, rekomendasi dan suasana bisa disembunyikan. Thumbnail video di rak bisa dibuat persegi. | Belum ada konversi otomatis versi video ke rekaman album atau prakonversi antrean. |
| 15 | Cadangan dan Recap | Cerita tahunan dengan navigasi sentuh, jeda, berbagi teks dan statistik. Lagu, artis, album jika metadata tersedia, menit dan jumlah putar. Ekspor JSON koleksi saja atau dengan riwayat, Recap dan tampilan. Impor menggabungkan koleksi dan meminta persetujuan mengganti data tambahan. **Konfigurasi** cadangan dan pemulihan Drive manual. | Belum ada klasifikasi genre via Last.fm, peringkat genre atau sinkronisasi otomatis. File audio, token, bahasa, ikon launcher, EQ dan penanda lagu tidak termasuk cadangan. |
| 16 | Performa | Mode performa mengaktifkan animasi dan blur serta meminta refresh rate tertinggi di Android. Gerakan dan efek kaca dapat dikurangi terpisah. | Sistem tetap menentukan refresh rate. Tidak ada mode yang memaksa semua animasi aktif. |
| 17 | Musik lokal | Di Android, Koleksi → Unduhan → Impor musik. Pilih sampai 50 berkas audio, masing-masing maksimal 256 MiB. Salinan identik tidak ditambahkan dua kali. | Berkas disalin ke penyimpanan privat aplikasi. Perubahan pada berkas asal tidak diikuti otomatis. |
| 18 | Penyimpanan | Android menyediakan pintasan cache, ukuran cache aktif, batas 0/64/128/256/512/1024 MB setelah mulai ulang, hapus cache audio serta cache web termasuk gambar. | Cache bergantung alamat stream. Potongan tidak dijamin lengkap. Daftar hanya menampilkan lagu yang masih dikenal. Pembersihan gambar mencakup cache WebView. |
| 19 | Kontrol tambahan | Geser kanan untuk putar berikutnya, kiri untuk antrekan, hindari pengulangan radio selama tersedia pilihan baru, hentikan saat aplikasi disapu, sembunyikan volume, pintasan berdua, sembunyikan status Android dan tampilkan 25 posisi antrean sebelumnya. Simpan lagu aktif dan sisa antrean sebagai playlist tanpa duplikat. | Gestur berlaku pada baris lagu yang didukung. Riwayat antrean mengikuti urutan antrean aktif. Penyaringan sesi tidak mencakup semua rekomendasi. |
| 20 | Bahasa bagian pertama | Inggris, Spanyol, Prancis, Jerman, Polandia, Portugis, Indonesia dan Hindi. | Terjemahan lanjutan sebagian memakai bahasa Inggris atau Indonesia. |
| 21 | Pemilih bahasa | Pemilih di profil dan Pengaturan, pilihan disimpan di perangkat. Inggris menjadi bahasa awal. | Tidak memakai halaman khusus bahasa. |
| 22 | Detail pemutar | Sembunyikan sumber, tandai momen pribadi dan lompat ke penanda lewat menu lagu. Android menampilkan MIME, bitrate, sample rate dan kanal jika tersedia. 12 ikon dengan pratinjau. | Belum ada penyelarasan waveform atau Best Part berdasarkan pengulangan pendengar lain. Ikon memakai gaya Alun. Perubahan ikon dapat mengharuskan penempatan ulang pintasan. |
| 23 | Radio | Radio berdasarkan lagu dan pilihan stasiun tersedia untuk tamu. | Belum ada radio personal dari akun YouTube Music. Membaca playlist YouTube memakai izin terpisah. |
| 24 | Jelajah suasana | Santai, perjalanan, energi, feel good, fokus, gaming, pesta, kasmaran, patah hati dan tidur tersedia sebagai campuran atau pencarian cepat. | Sebagian berupa pintasan pencarian, belum semua berupa playlist kurasi. |
| 25 | Bahasa lanjutan | Mandarin sederhana dan tradisional, Ibrani, Italia, Turki, Thai, Vietnam, Korea. Alun juga menyediakan Melayu dan Jepang. | 18 opsi keseluruhan. Dua belas bahasa tambahan mencakup 24 label umum. Tata letak kanan ke kiri belum lengkap. |
| 26 | Cari | Katalog lagu dan artis, koleksi termasuk playlist Spotify tersimpan, serta baris lirik berwaktu yang sudah dimuat. Ketuk hasil lirik untuk lompat ke waktunya. | Belum ada tab addon atau indeks lirik global. |
| 27 | Aktivitas dan genre | Workout, Afrobeats, Arab, blues, Bollywood, klasik, country dan Americana, dance, elektronik, dangdut, dekade 80-an, 90-an dan 2000-an. | Afrobeats dan Bollywood hanya mewakili sebagian ragam musik Afrika dan India. |
| 28 | Genre lanjutan | Hip-hop, indie, alternatif, pop dan rock Indonesia, J-pop, jazz, K-pop, Latin, Mandopop, Cantopop, metal, pop, R&B, soul, reggae, Karibia dan rock. | Pintasan membuka hasil pencarian katalog. Hasil bergantung layanan pencarian. |

## Interaksi di layar sentuh

| Bagian | Alur yang bisa diuji | Yang masih perlu dikerjakan |
| --- | --- | --- |
| Pemutar | Tarik sampul ke bawah. Halaman asal terlihat mengikuti jarak tarikan. Lepas sebelum 30% untuk kembali atau kibaskan untuk menutup. Menggeser ke atas saat melepas membatalkan penutupan. | Tarik mini player ke atas untuk membuka. Lepaskan lebih awal untuk membatalkan. Pengujian kelancaran pada berbagai perangkat masih diperlukan. |
| Antrean | Tarik pegangan untuk mengubah urutan. Geser baris ke kiri untuk menghapus, atau ke kanan untuk memutar setelah lagu aktif. Gunakan Batalkan setelah menghapus. | Perlu uji daftar panjang pada ponsel fisik. Antrean lintas perangkat belum tersedia. |
| Lirik | Gulir sendiri untuk membaca bagian lain. Sorotan tetap bergerak. Pemusatan otomatis berlanjut 4,5 detik setelah gerakan terakhir. Ketuk baris untuk langsung kembali mengikuti lagu. | Sorotan per kata membutuhkan Enhanced LRC. Baris terjemahan harus ada dalam file di waktu yang sama. Belum ada penerjemahan otomatis. |
| Panel | Tarik judul pilihan genre, tangga lagu, antrean, lirik, menu lagu, timer, pengaturan audio atau keluaran audio. Mengubah volume dan posisi lagu tidak memicu gestur tutup. | Dialog formulir tetap memakai tombol tutup agar masukan tidak terhapus karena tarikan. |
| Aksesibilitas | Aktifkan Kurangi animasi. Gestur tetap bekerja tanpa pergeseran visual. Escape menutup lapisan aktif terlebih dahulu. | Perlu pengujian TalkBack, ukuran teks besar dan refresh rate tinggi di perangkat fisik. |

Pembanding interaksi meliputi [antrean Spotify](https://support.spotify.com/us/article/play-queue/), [Now Playing](https://support.spotify.com/us/article/now-playing/), [Jam](https://support.spotify.com/us/article/jam/) serta tangkapan layar [BitChord](https://github.com/kushagrasinghx/BitChord). Kontrol perangkat jarak jauh seperti Connect dan kontrol peserta grup masih memerlukan pekerjaan terpisah.

## Perubahan terbaru

- 1.6.7 menunggu kedua pemutar siap sebelum memulai lagu bersama dan mengoreksi selisih posisi selama pemutaran.
- 1.6.6 memakai HTTPS untuk sesi lintas jaringan dan mencoba ulang koneksi langsung yang macet.
- 1.6.5 menambahkan sesi berdua lewat satu QR atau kode delapan karakter. Undangan berlaku lima menit.
- 1.6.4 menggabungkan hasil pencarian ganda dan memakai kembali rekaman yang cocok saat pencarian dibatasi. Tombol berikutnya bisa berpindah lagu saat mode ulang satu lagu aktif.
- 1.6.2 mencari rekaman lewat katalog musik di Android dan menggunakan pencarian server sebagai cadangan. Tombol sebelumnya kembali ke lagu terdahulu. Setelah antrean habis, Alun mengutamakan lagu lain dari artis yang sama, lalu genre dan pilihan katalog. Pemutaran lanjutan bisa dimatikan di pengaturan. Mix berdurasi dan ruang bersama tetap mengikuti antrean sendiri.
- 1.6.1 menambahkan widget Android untuk membuka aplikasi, menjeda, melanjutkan dan melewati lagu saat antrean aktif. Berkas impor lokal tidak lagi ikut dihapus oleh tombol hapus semua unduhan.
- Pilih Grup saat relay tersedia untuk membuka ruang hingga lima orang. Koneksi yang putus sementara dapat tersambung lagi dalam 45 detik selama aplikasi tetap berjalan. Saat tamu meninggalkan sesi, antrean sebelumnya dimuat dalam keadaan jeda.
- Radio pribadi menyisipkan lagu di luar favorit dan riwayat jika katalog memiliki pilihan lain. Saat pencocokan gagal, pemanasan mencoba kandidat chart berikutnya.

- 1.6.0 menggabungkan gerakan sentuh per frame dan hanya menggeser posisi layar saat ditarik. Tombol judul tidak lagi bergaris bawah dan fokus keyboard dipertahankan.
- Android bisa menyiapkan kecocokan, alamat stream dan 96 KiB awal audio dalam cache sementara untuk satu lagu teratas yang belum diunduh serta lagu berikutnya saat memutar tangga lagu. Aktif secara bawaan pada Wi-Fi tanpa batas kuota yang terdeteksi saat riwayat aktif. Matikan di Performa jika ingin menghindari permintaan tambahan. Ini menggunakan jaringan dan tidak menyimpan file lagu offline.
- Lirik mendukung penanda kata seperti `[00:01.00]<00:01.00>Langit <00:02.00>biru`. Untuk baris pendamping, tambahkan misalnya `[00:01.00]Blue sky` pada baris baru.
- Crossfade dan AutoMix web bekerja untuk dua Originals berurutan. Gunakan timer akhir lagu untuk menghentikan pemutaran tanpa memulai transisi.


- 1.6.0 mempertahankan halaman aktif saat memilih lagu. Ketuk sampul, judul, artis atau ruang kosong pada pemutar mini untuk memperbesarnya. Tombol putar dan lanjut tetap terpisah. Uji geser kiri dan kanan, lalu aktifkan pembukaan otomatis di Pemutar dan lirik untuk menguji kedua mode.
- Di Android, daftar putar yang sama bisa dipakai kembali saat melewati lagu. Batas awal buffer berubah dari 500 ke 300 ms. Waktu mencari rekaman dan membuka koneksi tetap bergantung pada penyedia.
- Saat mengunduh, aplikasi memeriksa cache untuk URL yang sama. Jika server tidak mendukung kelanjutan transfer, aplikasi memakai respons lengkap. Rekaman dengan judul sama menampilkan durasi di dekat judul di daftar unduhan.


- Pencocokan Spotify mempertimbangkan kanal artis, penanda versi dan durasi. Karaoke, instrumental, cover dan remix tidak dipilih otomatis kecuali diminta dalam metadata. Hasil bergantung pada judul dan deskripsi kanal. Alun tidak mendeteksi vokal lewat analisis gelombang audio.
- Menu lagu menampilkan judul sumber dan menyimpan hingga 200 pilihan versi per ID Spotify di perangkat. File lama dan playlist tersimpan tidak diganti otomatis.
- Pencarian lirik mencoba nama penyanyi utama dan nama kolaborasi. Panel lirik menyediakan tombol coba lagi saat pencarian gagal.
- Tombol Kembali di Android menutup dialog atau panel sebelum berpindah halaman.

## Pilihan di beranda

Ketuk nama genre di samping Playlist Spotify untuk mencari di antara 40 pilihan. Genre terakhir disimpan dalam profil lokal. Pilihan wilayah di samping Lagu populer mengubah tangga lagu secara terpisah.

## Prioritas pengujian

1. Perbarui dari APK 1.2.0 sambil mempertahankan koleksi. Coba ikon, layar kunci, tutup dari aplikasi terbaru dan timer saat layar mati.
2. Uji headphone, Bluetooth, speaker dan DAC. Bandingkan efek pada PCM dan float. Cek volume media sebelum dan sesudah timer.
3. Uji koneksi berganti saat transfer, penyimpanan penuh, cache setelah proses dimulai ulang dan penghapusan cache saat musik diputar.
4. Setelah konfigurasi, uji OAuth dengan akun penguji, pencabutan akses dan pembatalan izin. Uji relay melalui satu koneksi seluler dan satu Wi-Fi.

Lihat [konfigurasi integrasi](integrations.md) untuk kebutuhan server dan akun.
