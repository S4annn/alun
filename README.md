# Alun

Versi ini dibuat dari file publik yang digunakan di situs Alun. Berkas `index.html`, `style.css`, `app.js`, dan `catalog.json` menjalankan aplikasi, sementara `api/youtube.js` menyediakan pencarian dan katalog YouTube melalui Vercel.

## Mencoba di Vercel

1. Ekstrak ZIP dan gunakan folder `alun` sebagai direktori utama proyek Vercel. Pilih preset **Other** dan biarkan pengaturan build serta output pada pilihan bawaan.
2. Aktifkan **YouTube Data API v3** di Google Cloud dan buat API key khusus untuk aplikasi ini. Pada API restrictions, pilih **YouTube Data API v3**. Permintaan API berasal dari server Vercel, jadi pembatasan berdasarkan alamat halaman web tidak berlaku untuk key ini.
3. Tambahkan `YOUTUBE_API_KEY` di **Settings → Environment Variables** pada proyek Vercel. Pilih environment tempat situs akan digunakan, lalu deploy ulang. Simpan key server di pengaturan Vercel.
4. Di halaman **Cari**, ketik judul atau artis, lalu pilih lagu. Coba juga menempel tautan `youtube.com`, `youtu.be`, atau `music.youtube.com` ke kolom pencarian. Tautan video dapat diputar tanpa konfigurasi API, selama YouTube mengizinkan video itu diputar di situs lain.

Beranda menampilkan lagu populer dari YouTube menurut negara. Katalog di `catalog.json` berisi pilihan video dari tiap album. Pada situs publik, Alun memutar video melalui YouTube IFrame Player di dalam halaman. Pemutaran tergantung izin pemilik video. Lirik bersumber dari LRCLIB jika tersedia.

### Pemutaran audio tanpa video

Untuk rekaman yang boleh disiarkan di Alun, tambahkan properti opsional `audioUrl` ke entri lagu di `catalog.json`. Gunakan URL HTTPS langsung ke audio yang didukung browser. Server audio harus mengizinkan CORS dari domain Alun dan mendukung permintaan byte range untuk geser waktu. Sesuaikan `duration` dengan rekaman tersebut. Untuk lirik yang sudah dilisensikan, properti `lrc` dapat berisi teks LRC dengan penanda waktu. Contoh entri uji dengan data fiktif

```json
{"vid":"example0001","title":"Contoh","duration":"PT3M","audioUrl":"https://media.example.org/song.mp3","lrc":"[00:01.00]Baris pertama"}
```

Alun memilih rekaman ini secara otomatis. Pemutar YouTube dilepas ketika beralih ke audio langsung. Jangan simpan kredensial atau tautan privat di katalog publik.

## Audio dan tampilan

Server lokal memakai fungsi Python api/stream.py dan yt-dlp untuk meminta audio publik berdurasi hingga 20 menit. Integrasi tidak resmi ini dapat berhenti bekerja atau ditolak oleh penyedia, termasuk dari jaringan hosting. Permintaan audio memakai bandwidth dan waktu komputasi server. Pastikan penggunaan sesuai hak atas konten dan ketentuan penyedia.

Tampilan kaca berlaku di kedua mode. Sakelar Mode terang berada di sidebar desktop dan Pengaturan. Preferensi awal mengikuti sistem. Profil dengan tema Kaca lama dibuka dalam mode gelap.

## Fitur mendengarkan

- Replay mencatat waktu putar di perangkat ini saat Simpan riwayat aktif. Statistik tahunan mulai sejak pembaruan. Penghapusan riwayat dan reset Replay terpisah.
- Dibuat untukmu muncul setelah ada favorit atau riwayat. Rekomendasi dihitung di perangkat.
- Di pengaturan pemutaran, pilih crossfade 0–12 detik atau AutoMix 2–8 detik berdasarkan durasi. Saat diaktifkan, lagu berikutnya dimuat menjelang akhir lagu ini. Fitur ini membutuhkan dukungan browser untuk dua pemutar dan pengaturan volume.
- Di antrean, geser ke kiri untuk menghapus atau ke kanan untuk memutar berikutnya. Pilih beberapa lagu untuk menghapus sekaligus. Batalkan tersedia selama notifikasi penghapusan terlihat.
- Buka panel Lirik untuk membagikan satu baris sebagai gambar PNG atau video teks animasi tanpa suara. Format video dan opsi berbagi bergantung pada browser.
- Pengaturan → Pasang Alun menawarkan instalasi PWA pada HTTPS atau localhost. Service worker hanya menyimpan antarmuka dan katalog bawaan. Audio tidak disimpan dan pemutaran membutuhkan internet.

## Login Google dan Drive opsional

Aktifkan Google Drive API pada proyek Google Cloud, siapkan layar persetujuan dan buat OAuth client bertipe Web application. Daftarkan origin persis yang digunakan, misalnya https://alun-jdku.vercel.app dan http://127.0.0.1:8313. Isi ALUN_GOOGLE_CLIENT_ID di config.js dengan Client ID publik. Jangan masukkan client secret. Tanpa Client ID, tombol Google tidak ditampilkan.

Masuk dengan Google membuat profil terpisah. Akses openid dan profile digunakan untuk identitas, drive.appdata untuk file alun-collection.json dalam folder aplikasi Drive. Playlist dan favorit disinkronkan saat masuk dan setelah perubahan. Saat dua perangkat mengubah koleksi bersamaan, Alun menggabungkan keduanya dan dapat menyimpan dua versi playlist. Profil Google menyimpan koleksi dalam penyimpanan browser. Token hanya berada di memori. Setelah akses kedaluwarsa, hubungkan kembali dari Pengaturan. Statistik Replay tidak diunggah.

## Pemutar di komputer

Pasang dependensi dengan `python -m pip install -r requirements.txt`, lalu jalankan `python local_player.py` dan buka http://127.0.0.1:8313/. Server hanya mendengarkan di loopback. Pencarian dan tangga lagu memakai endpoint publik Alun. Profil, playlist, dan file di browser terpisah untuk setiap alamat situs.

Katalog hanya berisi lagu streaming. Permintaan dari hosting publik dapat ditolak penyedia. Alun tidak mengirim kredensial pengguna ke layanan streaming. Jika lagu memerlukan login, pengguna dapat memilih tautan YouTube Music secara manual.

## Alun untuk Windows

Untuk menjalankan aplikasi lokal, gunakan Python 3.12 dengan dependensi di requirements.txt lalu jalankan `python desktop.py`. Peluncur membuka Chrome atau Edge dalam jendela aplikasi, dengan browser bawaan sebagai cadangan. Data profil disimpan terpisah dari situs Vercel. Server hanya menerima koneksi lokal pada 127.0.0.1 port 8357 dan berhenti otomatis setelah 150 detik tanpa sinyal dari halaman. Opsi `--serve` menjalankan server saja untuk pengujian.

Mode lokal memakai elemen audio dan menampilkan lirik saat tersedia, tanpa iframe. Keberhasilan streaming tetap bergantung pada jaringan dan izin penyedia. Tidak ada rekaman yang dibundel dengan aplikasi. Gunakan hanya untuk materi yang diizinkan.
