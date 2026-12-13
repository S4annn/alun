# Alun

Versi ini dibuat dari file publik yang digunakan di situs Alun. Berkas `index.html`, `style.css`, `app.js`, dan `catalog.json` menjalankan aplikasi, sementara `api/youtube.js` menyediakan pencarian dan katalog YouTube melalui Vercel.

## Mencoba di Vercel

1. Ekstrak ZIP dan gunakan folder `alun` sebagai direktori utama proyek Vercel. Pilih preset **Other** dan biarkan pengaturan build serta output pada pilihan bawaan.
2. Aktifkan **YouTube Data API v3** di Google Cloud dan buat API key khusus untuk aplikasi ini. Pada API restrictions, pilih **YouTube Data API v3**. Permintaan API berasal dari server Vercel, jadi pembatasan berdasarkan alamat halaman web tidak berlaku untuk key ini.
3. Tambahkan `YOUTUBE_API_KEY` di **Settings → Environment Variables** pada proyek Vercel. Pilih environment tempat situs akan digunakan, lalu deploy ulang. Simpan key server di pengaturan Vercel.
4. Di halaman **Cari**, ketik judul atau artis, lalu pilih lagu. Coba juga menempel tautan `youtube.com`, `youtu.be`, atau `music.youtube.com` ke kolom pencarian. Tautan video dapat diputar tanpa konfigurasi API, selama YouTube mengizinkan video itu diputar di situs lain.

Beranda menampilkan lagu populer dari YouTube menurut negara. Katalog di `catalog.json` berisi pilihan video dari tiap album. Pemutaran memakai elemen audio browser. Lirik bersumber dari LRCLIB.

## Audio dan tampilan

Alun memakai fungsi Python api/stream.py dan yt-dlp untuk meminta audio publik berdurasi hingga 20 menit. Integrasi tidak resmi ini dapat berhenti bekerja atau ditolak oleh penyedia, termasuk dari jaringan hosting. Permintaan audio memakai bandwidth dan waktu komputasi server. Pastikan penggunaan sesuai hak atas konten dan ketentuan penyedia.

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
