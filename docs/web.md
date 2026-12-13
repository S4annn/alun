# Web dan desktop

[Alun](../README.md) menggunakan HTML, CSS, dan JavaScript tanpa tahap kompilasi untuk web. Pemutar berada di direktori utama. Halaman unduhan berada di [download/](../download/).

## Server lokal

Ikuti [langkah instalasi Python](../README.md#pengembangan). Jalankan perintah dari direktori utama dengan lingkungan virtual aktif.

| Perintah | Hasil |
| --- | --- |
| `python local_player.py` | Pemutar di `http://127.0.0.1:8313/` |
| `python desktop.py` | Jendela aplikasi Windows melalui Chrome atau Edge, dengan browser bawaan sebagai cadangan |
| `python desktop.py --serve` | Server desktop di port 8357 tanpa membuka jendela |

Penyimpanan browser terpisah untuk setiap alamat dan port. Jika koleksi di satu alamat terlihat kosong, buka alamat asal dan ekspor dari **Pengaturan → Ekspor playlist dan favorit**. Di alamat tujuan, pilih **Impor cadangan Alun**. Cadangan berisi playlist, favorit, dan tautan Spotify tersimpan.

Server lokal meneruskan permintaan metadata YouTube ke API Alun di Vercel. Jalur audio lokal menggunakan [api/stream.py](../api/stream.py) dan yt-dlp. Integrasi ini tidak resmi dan permintaan bisa ditolak oleh penyedia. Gunakan hanya untuk materi yang diizinkan. Crossfade dan AutoMix memerlukan dua pemutar audio yang dapat dikontrol bersamaan. Keduanya tidak aktif pada pemutar YouTube di web publik atau Media3 di Android.

## Halaman unduhan

Untuk memeriksa tata letak, gambar, dan tombol unduhan secara terpisah, jalankan server statis dari direktori utama.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory download
```

Buka [127.0.0.1:8000](http://127.0.0.1:8000/). Pratinjau ini hanya menyajikan isi folder `download`. Tautan menuju pemutar di akar situs perlu diuji pada deployment lengkap.

## Deployment Vercel

1. Impor repositori dengan direktori utama sebagai root dan preset **Other**. Biarkan perintah build dan direktori output mengikuti pengaturan bawaan.
2. Aktifkan YouTube Data API v3 di Google Cloud. Buat API key khusus dan batasi penggunaannya ke API tersebut.
3. Simpan key sebagai `YOUTUBE_API_KEY` di environment Vercel yang dipakai, lalu deploy ulang. [api/youtube.js](../api/youtube.js) membacanya di server. Jangan menaruh key di JavaScript publik.
4. Uji pencarian berdasarkan judul dan tautan video, lalu buka `/download/#pasang` untuk memeriksa panduan pemasangan.

Web publik menggunakan YouTube IFrame untuk video yang diizinkan pemiliknya. Instalasi PWA menyimpan antarmuka dan katalog melalui [service worker](../sw.js). Streaming tetap memerlukan koneksi internet.

## Rekaman dan lirik

Untuk rekaman yang boleh disiarkan, tambahkan `audioUrl` pada entri lagu di [catalog.json](../catalog.json). Contoh berikut memakai data fiktif.

```json
{
  "vid": "example0001",
  "title": "Contoh",
  "duration": "PT3M",
  "audioUrl": "https://media.example.org/song.mp3",
  "lrc": "[00:01.00]Baris pertama"
}
```

Gunakan URL HTTPS langsung dan durasi rekaman yang sesuai. Server audio perlu mengizinkan CORS dari origin aplikasi dan mendukung permintaan byte range agar pengguna bisa menggeser posisi putar. Kolom `lrc` opsional untuk lirik berpenanda waktu yang boleh digunakan. Seluruh katalog dapat dibaca publik.

## Google Drive opsional

Aktifkan Google Drive API, siapkan layar persetujuan OAuth, lalu buat client bertipe **Web application**. Daftarkan origin yang digunakan, termasuk port untuk pengujian lokal, misalnya `http://127.0.0.1:8313`. Isi `ALUN_GOOGLE_CLIENT_ID` di [config.js](../config.js) dengan ID publik. Simpan client secret di luar repositori dan aplikasi browser.

[cloud.js](../cloud.js) memakai `openid` dan `profile` untuk identitas serta `drive.appdata` untuk koleksi di folder aplikasi Drive. Sinkronisasi meliputi playlist dan favorit. Statistik Alun Recap tetap di perangkat. Jika dua perangkat mengubah playlist yang sama, periksa kedua versi setelah sinkronisasi. Hubungkan kembali dari Pengaturan saat akses kedaluwarsa.
