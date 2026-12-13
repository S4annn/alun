# Alun

Versi ini dibuat dari file publik yang digunakan di situs Alun. Berkas `index.html`, `style.css`, `app.js`, dan `catalog.json` menjalankan aplikasi, sementara `api/youtube.js` menyediakan pencarian dan katalog YouTube melalui Vercel.

## Mencoba di Vercel

1. Ekstrak ZIP dan gunakan folder `alun` sebagai direktori utama proyek Vercel. Pilih preset **Other** dan biarkan pengaturan build serta output pada pilihan bawaan.
2. Aktifkan **YouTube Data API v3** di Google Cloud dan buat API key khusus untuk aplikasi ini. Pada API restrictions, pilih **YouTube Data API v3**. Permintaan API berasal dari server Vercel, jadi pembatasan berdasarkan alamat halaman web tidak berlaku untuk key ini.
3. Tambahkan `YOUTUBE_API_KEY` di **Settings → Environment Variables** pada proyek Vercel. Pilih environment tempat situs akan digunakan, lalu deploy ulang. Simpan key server di pengaturan Vercel.
4. Di halaman **Cari**, ketik judul atau artis, lalu pilih lagu. Coba juga menempel tautan `youtube.com`, `youtu.be`, atau `music.youtube.com` ke kolom pencarian. Tautan video dapat diputar tanpa konfigurasi API, selama YouTube mengizinkan video itu diputar di situs lain.

Beranda menampilkan lagu populer dari YouTube menurut negara. Katalog di `catalog.json` berisi pilihan video dari tiap album. Pemutaran memakai elemen audio browser. Lirik bersumber dari LRCLIB.

## Audio dan tampilan

Mode Lokal memutar instrumental di folder audio dan berkas yang ditambahkan dari perangkat. Pilih sumber di Beranda atau Cari. Mode Streaming memakai fungsi Python api/stream.py dan yt-dlp untuk meminta audio publik berdurasi hingga 20 menit. Integrasi tidak resmi ini dapat berhenti bekerja atau ditolak oleh penyedia, termasuk dari jaringan hosting. Permintaan audio memakai bandwidth dan waktu komputasi server. Pastikan penggunaan sesuai hak atas konten dan ketentuan penyedia. Alun menyimpan pilihan sumber di profil ini. Beralih sumber mengatur ulang antrean tanpa menghapus playlist.

Untuk mencocokkan lagu lokal dengan katalog, gunakan nama berkas seperti `Artis - Judul.mp3`. Alun menyimpan audio di browser. Jika nama cocok, Alun mengambil sampul dari URL katalog dan mengirim judul serta artis ke LRCLIB untuk mencari lirik.

Tema Kaca mengikuti warna sampul. Pilih Kaca, Gelap, atau Terang di Pengaturan.

## Pemutar di komputer

Pasang dependensi dengan `python -m pip install -r requirements.txt`, lalu jalankan `python local_player.py` dan buka http://127.0.0.1:8313/. Server hanya mendengarkan di loopback. Pencarian dan tangga lagu memakai endpoint publik Alun. Profil, playlist, dan file di browser terpisah untuk setiap alamat situs.

Sumber awal di localhost adalah Streaming. Di hosting publik sumber awal adalah Lokal karena permintaan audio dari server hosting dapat ditolak. Alun tidak mengirim kredensial pengguna ke layanan streaming. Jika lagu memerlukan login, pengguna dapat memilih tautan YouTube Music secara manual.
