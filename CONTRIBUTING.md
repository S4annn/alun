# Kontribusi untuk Alun

## Melaporkan masalah

Cari laporan serupa di [Issues](https://github.com/S4annn/alun/issues) sebelum membuka laporan baru. Cantumkan versi Alun, perangkat, versi Android atau browser, dan langkah paling singkat untuk mengulangi masalah. Jelaskan hasil yang diharapkan dan apa yang terjadi.

Jika satu lagu gagal diputar, sertakan judul, artis, dan apakah lagu lain bisa diputar di perangkat yang sama. Untuk masalah lirik, sertakan waktu saat lirik mulai bergeser.

Samarkan data pribadi di tangkapan layar. Jangan unggah cadangan koleksi, kode sesi Dengar berdua, token, atau API key.

## Mengirim perubahan

Buat cabang dari `main` untuk satu perbaikan. Di pull request, jelaskan masalahnya, perubahan yang dibuat, dan pengujian yang sudah dijalankan. Lampirkan tampilan sebelum dan sesudah jika antarmuka berubah.

Pilih pemeriksaan yang sesuai dengan bagian yang kamu ubah.

- **Pemutar web** — [jalankan server lokal](README.md#pengembangan), putar lagu, pindah halaman, lalu periksa apakah antrean dan posisi putar tetap sesuai. Uji tema terang dan gelap untuk perubahan visual.
- **Android** — jalankan [tes unit dan build debug](android/README.md). Untuk perubahan audio, coba tombol volume perangkat, kontrol layar kunci, dan perpindahan lagu saat aplikasi berada di latar belakang.
- **Halaman unduhan** — [buka pratinjau lokal](docs/web.md#halaman-unduhan), lalu periksa navigasi, tautan GitHub, dan unduhan di layar ponsel dan desktop.

Jalankan `git diff --check` sebelum commit. Hindari menyertakan APK hasil build lokal, folder dependensi, atau pengaturan pribadi IDE dalam pull request.
