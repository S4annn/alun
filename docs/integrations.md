# Integrasi opsional

Alun tetap bisa dipakai sebagai tamu. Alun 1.6.7 membaca konfigurasi publik dari `/api/integrations` tanpa menunggu sebelum memutar musik. Variabel Vercel yang didukung adalah `ALUN_AUTH_ORIGIN`, `ALUN_AUTH_PUBLIC_KEY` (awalan `sb_publishable_`), `ALUN_GOOGLE_CLIENT_ID`, `ALUN_SPOTIFY_CLIENT_ID` dan `ALUN_ROOMS_URL`. Setelah mengubah variabel, deploy ulang Vercel dan buka kembali Alun. Nilai statis di `config.js` diprioritaskan jika ada. Jangan menaruh client secret, kunci privat, cookie atau token pengguna di sana. Pengguna tamu tetap dapat memutar musik tanpa layanan akun.

## Sesi berdua

Kode yang dimulai dengan angka 1 memakai POST ke `/api/duo`. Sesi HTTPS tersedia sejak 1.6.6. Gunakan 1.6.7 atau lebih baru di kedua perangkat agar pemutaran menunggu kedua pemutar siap. Saat keduanya siap, server menetapkan waktu mulai bersama 1,5 detik ke depan. Jika salah satu pemutar belum siap dalam 45 detik, host bisa mencoba lagi. Jalankan `npm ci` di root sebelum menguji fungsi Node. Pertahankan satu region Vercel untuk fungsi ini karena Runtime Cache bersifat regional. Data sesi dapat hilang jika cache terhapus. Kode berlaku lima menit sebelum tersambung. Kedua perangkat perlu mengirim pembaruan berkala selama sesi dan data aktif memiliki TTL 45 detik. Sesi memakai kuota fungsi dan cache Vercel. Pemutaran bisa terlambat beberapa detik atau terputus jika sistem menghentikan aktivitas latar belakang.

Jika pembuatan sesi gagal, aplikasi mencoba PeerJS. Kode PeerJS masih memerlukan koneksi langsung atau TURN yang berfungsi. Kode server dan kode PeerJS tidak dapat saling ditukar.

## Ruang bersama

Gunakan layanan Node yang mendukung koneksi WebSocket panjang. Folder `rooms/` terpisah dari deployment Vercel. Jalankan dari folder tersebut dengan Node 22 atau lebih baru.

```sh
npm ci --ignore-scripts
npm test
npm start
```

- `PORT` default 8787. `ORIGINS` adalah daftar origin dipisah koma tanpa spasi, misalnya `https://alun-music.vercel.app,https://localhost`. Periksa origin WebView dari build yang digunakan sebelum menambahkannya.
- Jalankan satu instans dengan TLS melalui proxy yang meneruskan Upgrade. Batasi laju koneksi dan jumlah koneksi per alamat di proxy. Matikan pencatatan isi pesan. Isi `window.ALUN_ROOMS_URL` dengan URL wss layanan.
- Di Dengar berdua, host memilih Online dan membagikan kode lewat saluran pribadi. Teman memilih Online untuk bergabung. Tidak perlu membuka akses mikrofon. Kedua pihak mengambil audio masing-masing. Pemutaran otomatis bisa perlu ketukan pertama di browser.
- Kode acak 72 bit berfungsi sebagai kunci masuk. Sesi belum memverifikasi identitas orang. Batas tunggu 5 menit, sesi 4 jam, dua koneksi per ruang biasa atau maksimal lima pada mode Grup. Versi 1.6.2 mempertahankan tempat selama 45 detik bila koneksi putus mendadak. Rahasia sambung ulang hanya ada di memori. Keluar secara eksplisit mengakhiri sesi pribadi. Gunakan relay terbaru untuk mode Grup dan sambung ulang. Restart server menutup sesi. Server melihat IP dan metadata lagu termasuk posisi pemutaran. Jangan mengklaim enkripsi ujung ke ujung.
- Tanpa server, opsi WebRTC manual tetap tersedia. Ketersediaan bergantung pada jaringan.

Untuk Docker, gunakan `docker build -t alun-rooms rooms` dan `docker run --rm -p 127.0.0.1:8787:8787 alun-rooms`. Tempatkan di belakang proxy WSS. Masukkan alamat di Dengar berdua → Server sendiri pada kedua perangkat atau publikasikan lewat variabel Vercel. Angka ms mengukur perjalanan bolak-balik ke relay, bukan selisih pemutaran antarpendengar.

## OAuth web

1. Buat OAuth client web di Google Cloud, gunakan origin HTTPS situs dan aktifkan Drive API serta YouTube Data API v3. Isi `window.ALUN_GOOGLE_CLIENT_ID`. Daftarkan akun uji saat consent screen masih dibatasi.
2. Pengguna memilih aksi di Pengaturan. Drive meminta profil dan `drive.appdata` untuk berkas privat aplikasi. Playlist YouTube meminta `youtube.readonly` secara terpisah. Otorisasi berlaku untuk layanan terkait. Profil tamu tetap tersimpan lokal. [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) dan [playlist YouTube](https://developers.google.com/youtube/v3/docs/playlists/list).
3. Daftarkan redirect Spotify persis `https://alun-music.vercel.app/app`. Isi `window.ALUN_SPOTIFY_CLIENT_ID`. Alun memakai [Authorization Code dengan PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow), memeriksa state satu kali dan menyimpan verifier sementara di sessionStorage. Izin baca playlist privat, kolaboratif serta koleksi digunakan untuk impor. Ketersediaan item bergantung izin akun dan aplikasi.
4. Uji pembatalan, penolakan, token kedaluwarsa, akun berbeda, playlist kosong dan pembatasan kuota sebelum membuka akses publik. Token akses hanya di memori halaman. Sebagian metadata hasil impor dapat masuk ke cadangan. OAuth tidak diaktifkan di WebView Android.

## ListenBrainz

Di Pengaturan, sambungkan token pribadi untuk satu sesi. Pengiriman memakai [submit-listens](https://listenbrainz.readthedocs.io/en/latest/users/api/core.html) setelah 30 detik pemutaran yang tercatat. Mematikan riwayat juga menghentikan pengiriman. Jangan memasukkan token ke repositori. Riwayat yang dikirim dapat terlihat publik di ListenBrainz.

## Account & integrations

Untuk login opsional, buat proyek Supabase Auth dan aktifkan Google, Discord serta Spotify. Daftarkan URL callback dari dasbor Supabase di setiap penyedia. Aktifkan manual identity linking untuk menghubungkan akun tambahan.

Tambahkan kedua alamat ini ke daftar redirect Supabase.

- `https://alun-music.vercel.app/app?account=1`
- `id.alun.player://login/complete`

Isi `ALUN_AUTH_ORIGIN` dengan https://PROJECT.supabase.co dan `ALUN_AUTH_PUBLIC_KEY` dengan publishable key di config.js. Simpan rahasia penyedia di dasbor Supabase. Untuk memakai konfigurasi Vercel, biarkan isian statis kosong. Jalankan [library.sql](library.sql) satu kali di Supabase untuk mengaktifkan sinkronisasi. Setelah login, pilih Sync library across devices di masing-masing perangkat. Koleksi digabung berdasarkan isi. Lagu yang dihapus di satu perangkat dapat muncul kembali. Audio tidak diunggah. Jika dua perangkat menyimpan bersamaan, pilih sinkronisasi lagi pada perangkat yang gagal.

Alun memakai PKCE dan menyimpan sesi di sessionStorage. Masuk dengan satu penyedia lalu hubungkan identitas lain di sesi yang sama. Login tidak memberikan akses otomatis ke Drive, daftar lagu pribadi atau Discord Rich Presence. Akses data web diatur terpisah. Pengguna tamu tetap bisa mendengarkan bersama melalui pertukaran kode manual.
