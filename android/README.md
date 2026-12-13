# Alun Android

Aplikasi Android untuk pengujian pribadi. Antarmuka Alun disalin dari direktori utama saat build. Capacitor 7 menghubungkannya ke layanan Media3 di perangkat. Katalog dan lirik membutuhkan internet. Pencarian Spotify dan metadata YouTube masih memakai API Alun di Vercel. Audio tidak melewati endpoint /api/stream di Vercel.

Pemutar memakai rekaman langsung dari audioUrl jika ada. Untuk ID YouTube publik, AudioSource menggunakan NewPipeExtractor 0.26.3, salah satu dependensi BitChord. Aplikasi ini tidak menyertakan kode BitChord, InnerTubeX, akun YouTube, cookie atau proxy. Pembatasan ketersediaan dari penyedia tetap berlaku. Gunakan hanya untuk rekaman yang boleh diputar dengan cara ini.

## Build

Gunakan JDK 21, Node.js, Android SDK platform 35, build-tools 34.0.0 dan ANDROID_HOME. Jalankan perintah berikut dari folder android.

    npm ci
    ./gradlew :app:testDebugUnitTest :app:assembleDebug

Di Windows gunakan gradlew.bat. APK debug berada di app/build/outputs/apk/debug/app-debug.apk. Jika variabel ALUN_BUILD disetel, lokasi folder build berubah menjadi ALUN_BUILD/app. Untuk mengaktifkan tes jaringan pada satu rekaman publik, setel ALUN_LIVE_TEST=1 dan gunakan --rerun-tasks. Tes jaringan memeriksa status HTTP, tipe media dan isi respons.

## Batasan

Android 8 atau lebih baru dengan WebView yang diperbarui. Aplikasi ini memakai kunci debug, bukan kunci untuk rilis Play Store. Profil, playlist, dan riwayat tersimpan di perangkat. Equalizer native memakai efek Android bila tersedia. Crossfade Web Audio tidak aktif pada pemutar native. Ketersediaan lagu dan lirik dapat berubah.

## Dependensi utama

- [Capacitor](https://github.com/ionic-team/capacitor) MIT
- [AndroidX Media3](https://github.com/androidx/media) Apache-2.0
- [OkHttp](https://github.com/square/okhttp) Apache-2.0
- [NewPipeExtractor](https://github.com/TeamNewPipe/NewPipeExtractor/tree/v0.26.3) GPL-3.0. Perhatikan kewajiban lisensi GPL untuk kode sumber dan distribusi aplikasi sebelum menerbitkan versi Android.
