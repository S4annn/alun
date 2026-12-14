# Alun untuk Android

[Unduh APK 1.6.5](https://alun-music.vercel.app/download/Alun-1.6.5.apk) · [Panduan pemasangan](https://alun-music.vercel.app/#pasang) · [Kembali ke Alun](../README.md)

Saat build, tugas Gradle `syncAlun` menyalin antarmuka web dari direktori utama ke aset aplikasi. Edit berkas sumber di direktori utama, lalu buat ulang APK untuk melihat perubahan. Capacitor 7 menghubungkan antarmuka ke layanan pemutar Media3.

## Menyiapkan proyek

Siapkan JDK 21, Node.js dengan npm, Android SDK Platform 35, dan Build Tools 34.0.0. Arahkan `ANDROID_HOME` ke direktori SDK. Dari direktori utama repositori, jalankan perintah berikut.

```sh
cd android
npm ci
```

## Tes dan build debug

Di Windows dengan PowerShell gunakan Gradle Wrapper berikut.

```powershell
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug
```

Di macOS atau Linux jalankan perintah berikut.

```sh
./gradlew :app:testDebugUnitTest :app:assembleDebug
```

APK tersedia di `app/build/outputs/apk/debug/app-debug.apk` dari direktori Android. Jika `ALUN_BUILD` diatur, direktori build modul berubah menjadi `$ALUN_BUILD/app`.

Tes jaringan bersifat opsional. Atur `ALUN_LIVE_TEST=1` dan tambahkan `--rerun-tasks` ke perintah Gradle untuk memeriksa status HTTP, tipe media, dan isi respons pada satu rekaman publik.

Jalankan `./gradlew :app:lintDebug` untuk memeriksa proyek. Di PowerShell gunakan `.\gradlew.bat :app:lintDebug`.

## Sumber audio

Pencarian Spotify dan metadata YouTube menggunakan API Alun di Vercel. Untuk lagu katalog dan Alun Originals, pemutar mengutamakan berkas yang sudah diunduh dan diverifikasi. Pemutar memuat `audioUrl` jika tersedia. Untuk ID YouTube publik, [AudioSource](app/src/main/java/id/alun/player/AudioSource.kt) menggunakan NewPipeExtractor di perangkat. Audio tidak melewati `/api/stream` di Vercel. Integrasi ini tidak resmi dan akses dapat dibatasi oleh penyedia. Gunakan hanya untuk rekaman yang diizinkan.

## Batasan

Android 8 atau lebih baru dengan WebView yang diperbarui. Aplikasi ini memakai kunci debug, bukan kunci untuk rilis Play Store. Profil, playlist, dan riwayat tersimpan di perangkat. Equalizer native memakai efek Android bila tersedia. Crossfade Web Audio tidak aktif pada pemutar native. Ketersediaan lagu dan lirik dapat berubah.

## Dependensi utama

- [Capacitor](https://github.com/ionic-team/capacitor) MIT
- [AndroidX Media3](https://github.com/androidx/media) Apache-2.0
- [OkHttp](https://github.com/square/okhttp) Apache-2.0
- [NewPipeExtractor](https://github.com/TeamNewPipe/NewPipeExtractor/tree/v0.26.3) GPL-3.0. Perhatikan kewajiban lisensi GPL untuk kode sumber dan distribusi aplikasi sebelum menerbitkan versi Android.

- [Google Cast SDK](https://developers.google.com/cast/docs/android_sender/integrate) menggunakan Default Media Receiver untuk Alun Originals. Uji di perangkat yang memiliki Google Play Services dan penerima Cast pada jaringan yang sama. Menu Cast di panel audio membuka pengaturan sistem secara terpisah.

Crossfade memakai pemutar kedua menjelang akhir lagu. Periksa pengulangan satu lagu, loop A–B, timer, sesi bersama, perpindahan keluaran dan pembatalan saat lagu dilewati. AutoMix memakai durasi, tanpa analisis ketukan.
