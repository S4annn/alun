<p align="center">
  <a href="https://alun-music.vercel.app/"><img src="docs/media/alun.jpg" width="100%" alt="Alun di Android, dikelilingi sampul lagu Alun Originals"></a>
</p>

<h1 align="center">Alun</h1>

<p align="center">
  <strong>Musikmu, ritmemu.</strong> Putar musik di Android dan web tanpa perlu akun.
</p>

<p align="center">
  <a href="https://alun-music.vercel.app/download/Alun-1.6.7.apk"><img alt="Unduh APK" src="https://img.shields.io/badge/Unduh-APK-ff98af?style=for-the-badge&amp;labelColor=17141b"></a>
  <a href="https://github.com/S4annn/alun/blob/main/docs/features.md"><img alt="Rilis 1.6.7" src="https://img.shields.io/badge/Rilis-v1.6.7-ff98af?style=for-the-badge&amp;labelColor=17141b"></a>
  <a href="https://alun-music.vercel.app/#pasang"><img alt="Android 8.0 atau lebih baru" src="https://img.shields.io/badge/Android-8.0%2B-ff98af?style=for-the-badge&amp;labelColor=17141b"></a>
  <a href="android/README.md"><img alt="Build uji" src="https://img.shields.io/badge/Build-Debug-ff98af?style=for-the-badge&amp;labelColor=17141b"></a>
</p>

<p align="center">
  <a href="https://alun-music.vercel.app/app#beranda">Buka pemutar web</a> &nbsp;·&nbsp;
  <a href="https://alun-music.vercel.app/#pasang">Cara pasang</a> &nbsp;·&nbsp;
  <a href="docs/features.md">Fitur</a> &nbsp;·&nbsp;
  <a href="docs/integrations.md">Integrasi</a>
</p>

## Mulai mendengarkan

Pakai nama panggilan untuk masuk sebagai tamu. Kamu bisa langsung menyimpan lagu dan membuat playlist tanpa akun. Koleksi tersimpan di perangkat. Sebelum berpindah perangkat atau menghapus data aplikasi, buka **Pengaturan → Ekspor playlist dan favorit** untuk membuat cadangan JSON.

**Punya waktu 15 menit?** Buka **Mix durasi** di Beranda, pilih sumber lagu dan target waktu. Alun mencari kombinasi lagu utuh yang durasinya mendekati target. Kalau cocok, simpan sebagai playlist.

**Mau latihan satu bagian lagu?** Buka menu lagu yang sedang diputar, pilih **Ulang bagian A–B**, lalu tandai awal dan akhir bagian yang ingin dilatih. Kalau liriknya punya penanda waktu, ketuk satu baris untuk langsung menuju bagian itu.

**Mau dengar bareng?** Buka **Dengar berdua** di dua perangkat. Pilih **Buat sesi** di satu perangkat. Temanmu cukup memindai QR sekali atau mengetik delapan karakter dan memilih **Gabung**. Undangan berlaku lima menit. Sesi cepat memakai HTTPS untuk menyinkronkan posisi dan status pemutaran antarjaringan. Setiap perangkat memuat audionya sendiri. Bila server tidak tersedia saat membuat sesi, Alun mencoba koneksi langsung lewat PeerJS Cloud dan WebRTC. Bagikan undangan hanya ke teman tepercaya. Mode manual memakai dua QR dan kodenya dapat memuat alamat IP. Jika koneksi gagal, coba Wi-Fi yang sama.

<p align="center">
  <img src="download/home.png" width="30%" alt="Beranda dengan pilihan album dan tangga lagu Indonesia">
  &nbsp;
  <img src="download/player.png" width="30%" alt="Pemutar layar penuh dengan sampul album Nicole">
  &nbsp;
  <img src="download/mix.png" width="30%" alt="Mix durasi untuk perjalanan 15 menit">
</p>

## Membawa koleksi

- **Playlist publik** — buka Koleksi dan pilih impor Spotify atau YouTube. Untuk Spotify, tempel tautan dari open.spotify.com. Alun menyimpan hingga 500 judul dan mencocokkan sumber audio saat lagu diputar. Impor ulang tautan untuk memperbarui daftar.
- **Recap tahunan** — ketuk Recap di Beranda untuk membuka cerita yang menampilkan waktu dengar, artis dan lagu teratas dari riwayat perangkat. Gunakan Statistik untuk melihat rinciannya.
- **Musik offline** — di Android pilih menu ••• pada lagu lalu Unduh. Di web, Koleksi → Unduhan menyediakan sepuluh Alun Originals. Setelah tersimpan, lagu dapat diputar tanpa jaringan. Unduhan tidak ikut dalam cadangan JSON.
- **Pindah domain** — buka Pengaturan di situs lama untuk mengekspor koleksi, lalu pilih Impor cadangan Alun di [pemutar baru](https://alun-music.vercel.app/app#pengaturan).

## Transisi dan perangkat

- Tambahkan widget Alun dari layar utama Android untuk mengontrol musik yang sedang diputar.
- Ketuk Unduh di favorit atau playlist lokal Android untuk menyimpan lagu yang tersedia. Jika Wi-Fi wajib dan terputus, buka kembali Alun saat Wi-Fi tersedia agar aplikasi mencoba lagi.
- Dengan [relay yang dikonfigurasi](docs/integrations.md), pilih Grup untuk mendengarkan bersama hingga lima orang.

- Buka pengaturan pemutaran di Android untuk mengatur Crossfade sampai 12 detik. AutoMix memilih durasi berdasarkan panjang lagu. Matikan keduanya untuk memutar tanpa tumpang tindih.
- Buka Koleksi → Unduhan → Impor musik untuk memilih audio di Files, termasuk dari penyedia WebDAV dan SMB yang terpasang. Salinan offline memakai ruang di perangkat.
- Putar salah satu Alun Originals dari Unduhan dan buka menu lagu → Chromecast. Penerima memerlukan akses internet. Berkas pribadi tidak dikirim ke penerima.

## Android dan web

[Cakupan fitur 1.6.7](docs/features.md) · [Menyiapkan ruang bersama dan akun](docs/integrations.md)

Di Android, Alun dapat menyiapkan bagian awal lagu populer dan lagu berikutnya di cache sementara melalui Wi-Fi yang terdeteksi tanpa batas kuota. Opsi ini aktif secara bawaan jika riwayat aktif. Untuk membatasi penggunaan data, nonaktifkan **Prepare chart and next tracks on Wi-Fi** di **Settings → Performance**.

APK **1.6.7** adalah versi uji yang ditandatangani dengan kunci debug. Gunakan Android 8.0 atau lebih baru dan perbarui Android System WebView.

| | Android | Web publik |
| --- | --- | --- |
| Pemutar | Media3 dengan kontrol di layar kunci | YouTube IFrame atau audio langsung dari katalog |
| Pemasangan | [APK](https://alun-music.vercel.app/download/Alun-1.6.7.apk) | Buka di browser atau pasang sebagai PWA |
| Koleksi tamu | Di dalam aplikasi | Di profil browser untuk alamat situs tersebut |

Spotify menyediakan data tangga lagu dan playlist. Lirik berasal dari [LRCLIB](https://lrclib.net/) atau katalog Alun. Streaming membutuhkan internet dan ketersediaan tiap lagu bergantung pada penyedia.

<details>
<summary>Verifikasi berkas APK dengan SHA-256</summary>

Bandingkan hasil `Get-FileHash .\Alun-1.6.7.apk` di PowerShell atau `sha256sum Alun-1.6.7.apk` di Linux dengan nilai berikut.

```text
DDE2CB666978C7099888806DDCE840A4FEC56060ABECF314301EE2B30ED52611
```

</details>

[Catatan pengujian, batasan, dan rencana pengembangan](docs/review-1.2.md)

## Pengembangan

Untuk menjalankan pemutar lokal dengan Python 3.12, mulai dari terminal di folder proyek.

```sh
python -m venv .venv
```

Aktifkan lingkungan dengan `.\.venv\Scripts\Activate.ps1` di PowerShell atau `source .venv/bin/activate` di macOS dan Linux.

```sh
python -m pip install -r requirements.txt
python local_player.py
```

Buka [127.0.0.1:8313](http://127.0.0.1:8313/). Server ini hanya melayani pemutar. Untuk mengubah halaman unduhan, lihat [panduan web](docs/web.md).

- [Android](android/README.md) — persiapan SDK, pengujian, pembuatan APK, dan lisensi dependensi.
- [Web dan desktop](docs/web.md) — katalog, pemutar Windows, Vercel, dan Google Drive.
- [Kontribusi](CONTRIBUTING.md) — cara melaporkan masalah dan menguji perubahan.

Dikembangkan oleh [Sandy](https://github.com/S4annn).

## Uji antarmuka

Jalankan `node tests/gestures.cjs https://alun-music.vercel.app` untuk memeriksa tarik dua arah, posisi gulir, pengurutan antrean, lirik per kata dan crossfade Originals dalam profil Chrome sementara.

Jalankan `node tests/player.cjs https://alun-music.vercel.app` dengan Playwright dan Google Chrome terpasang. Skrip membuka profil tamu sementara, memeriksa navigasi dan pemutar, lalu menyimulasikan gangguan tangga lagu serta pilihan rekaman dengan durasi serupa. Untuk menguji versi pengembangan, ganti URL dengan alamat server lokal yang menyajikan situs di / dan pemutar di /app.

## Penghitung unduhan

Situs membaca jumlah unduhan APK dari 100 rilis GitHub terbaru melalui `/api/downloads`. Jumlah ini tidak menunjukkan pengguna unik atau instalasi. Unduhan langsung dari Vercel dan versi lama di luar GitHub Releases tidak termasuk. Jika data belum tersedia, tombol tetap mengarah ke APK di Vercel.
