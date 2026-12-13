# Alun

Versi ini dibuat dari file publik yang digunakan di situs Alun. Berkas `index.html`, `style.css`, `app.js`, dan `catalog.json` menjalankan aplikasi, sementara `api/youtube.js` menyediakan pencarian dan katalog YouTube melalui Vercel.

## Mencoba di Vercel

1. Ekstrak ZIP dan gunakan folder `alun` sebagai direktori utama proyek Vercel. Pilih preset **Other** dan biarkan pengaturan build serta output pada pilihan bawaan.
2. Aktifkan **YouTube Data API v3** di Google Cloud dan buat API key khusus untuk aplikasi ini. Pada API restrictions, pilih **YouTube Data API v3**. Permintaan API berasal dari server Vercel, jadi pembatasan berdasarkan alamat halaman web tidak berlaku untuk key ini.
3. Tambahkan `YOUTUBE_API_KEY` di **Settings → Environment Variables** pada proyek Vercel. Pilih environment tempat situs akan digunakan, lalu deploy ulang. Simpan key server di pengaturan Vercel.
4. Di halaman **Cari**, ketik judul atau artis, lalu pilih lagu. Coba juga menempel tautan `youtube.com`, `youtu.be`, atau `music.youtube.com` ke kolom pencarian. Tautan video dapat diputar tanpa konfigurasi API, selama YouTube mengizinkan video itu diputar di situs lain.

Jika situs meminta memasukkan API key di Beranda, periksa apakah fungsi `/api/youtube` sudah ikut ter-deploy dan environment variable telah tersedia. Untuk menjalankan situs secara lokal, gunakan server HTTP. Gunakan Vercel CLI jika ingin menguji fungsi API bersama situs.

Lagu dari Audius dan katalog Alun menggunakan pemutar audio Alun. Lagu dari YouTube menggunakan pemutar resmi dengan video yang terlihat. Ketersediaan lagu bergantung pada wilayah dan izin embed. Pencarian dan daftar populer memakai kuota YouTube Data API dari proyek Google Cloud.
