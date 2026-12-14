// A local desktop process stays alive while its app window is open.
if(location.origin==='http://127.0.0.1:8357'){
  const heartbeat=()=>fetch('/desktop-active',{cache:'no-store'}).catch(()=>{});
  heartbeat();
  setInterval(heartbeat,25000);
}
// Indonesian is the source language. Keep the original labels for instant switching.
if(window.Capacitor?.getPlatform?.()==='android'||location.protocol==='file:'){
  document.querySelectorAll('.apkWelcome').forEach(el=>el.remove());
}
const languageUI=(()=>{
  const en={
    'Unduhan':'Downloads','Unduh':'Download','Hapus unduhan':'Remove download','Di perangkat ini':'On this device',
    'Unduhan dihapus':'Download removed','Tersedia offline':'Available offline',
    'Hanya audio Alun di bawah ini yang bisa diunduh. Lagu Spotify dan YouTube tetap membutuhkan internet.':'Only the Alun recordings below can be downloaded. Spotify and YouTube tracks still need internet access.',
    'Periksa koneksi dan ruang penyimpanan.':'Check your connection and storage space.',
    'Spotify tersimpan':'Saved from Spotify','Impor playlist Spotify':'Import Spotify playlist','Playlist diimpor':'Playlist imported','Salinan playlist':'Playlist snapshot',
    'Gunakan tautan playlist publik dari open.spotify.com.':'Use a public playlist link from open.spotify.com.',
    'Tempel tautan playlist publik Spotify. Hingga 500 lagu akan disimpan sebagai daftar. Impor ulang untuk memperbarui.':'Paste a public Spotify playlist link. Save up to 500 track listings. Import again to refresh.',
    'Playlist belum bisa diimpor. Periksa tautan dan akses publiknya.':'Import failed. Check the link and make sure the playlist is public.',
    'Memuat playlist…':'Loading playlist…',
    'Isi nama dan tautan playlist YouTube publik dengan ID berawalan PL.':'Enter a name and a public YouTube playlist URL with an ID starting with PL.',
    'Lagu galau':'Heartbreak songs',
    'Dengar berdua · Beta':'Listen together · Beta',
    'Kelola sesi dengar berdua':'Manage listening session',
    'Coba dari jaringan berbeda atau Wi-Fi yang sama. Biarkan Alun terbuka. Setiap perangkat memutar audionya sendiri.':'Try different networks or the same Wi-Fi. Keep Alun open. Each device loads its own audio.',
    'Tukar kode hanya dengan teman tepercaya. Kode bisa memuat alamat IP. Alun memakai Google STUN untuk mencari koneksi langsung.':'Only share codes with a trusted friend. Codes may contain your IP address. Alun uses Google STUN to find a direct connection.',
    'Sesi berakhir.':'Session ended.',
    'Perangkat ini belum mendukung sesi bersama.':'This device does not support shared listening.',
    'Kode kedaluwarsa. Buat sesi baru.':'Code expired. Start a new session.',
    'Koneksi langsung gagal. Coba jaringan lain atau gunakan Wi-Fi yang sama.':'Direct connection failed. Try another network or use the same Wi-Fi.',
    'Teman meninggalkan sesi.':'Your friend left the session.',
    'Terhubung · Putar lagu untuk memimpin sesi.':'Connected · Play a song to lead the session.',
    'Terhubung · Mengikuti pemutaran teman. Akhiri sesi untuk kembali mandiri.':'Connected · Following your friend. End the session to listen on your own.',
    'Ketuk Putar untuk memulai.':'Tap Play to start.',
    'Kirim kode ini ke teman, lalu tempel kode balasannya.':'Send this code to your friend, then paste their reply code.',
    'Kirim kode balasan ini ke pembuat sesi. Lagu dan posisi putar akan mengikuti teman.':'Send this reply code to the host to follow their playback.',
    'Menyiapkan kode…':'Preparing code…',
    'Kode tidak tersedia. Periksa koneksi internet.':'Could not create a code. Check your connection.',
    'Koneksi tidak tersedia.':'Connection unavailable.',
    'Buat balasan':'Create reply',
    'Tempel undangan untuk mengikuti lagu, jeda, dan posisi putar teman. Antrean saat ini akan diganti.':'Paste the invite to follow playback. This will replace your current queue.',
    'Menghubungkan kedua perangkat…':'Connecting devices…',
    'Kode tidak cocok. Periksa kembali undangan dan balasannya.':'Code mismatch. Check the invitation and reply.',
    'Salin teks yang dipilih.':'Copy the selected text.',
    'Kode untuk teman':'Code to share','Kode dari teman':'Code from friend','Salin kode':'Copy code','Hubungkan':'Connect',
    'Unduh aplikasi Android ↗':'Download Android app ↗',
    'Isi nama panggilan dulu.':'Enter a nickname first.',
    'Kamu masuk sebagai tamu. Koleksimu tersimpan di perangkat ini.':'You are listening as a guest. Your library stays on this device.',
    'Ganti nama panggilan':'Change nickname','Equalizer dan kecepatan':'Equalizer and speed','45 menit':'45 minutes','5 menit':'5 minutes',
    'Pilih kapan musik dijeda.':'Choose when playback pauses.',
    'Kecepatan dan timer':'Speed and timer',
    'Versi yang cocok belum ditemukan di YouTube.':'No matching version found on YouTube.',
    'Lagu ini tidak bisa diputar di Alun.':'This song cannot be played in Alun.',
    'Pemutar YouTube gagal dimuat. Tekan putar untuk mencoba lagi.':'YouTube could not load. Press play to retry.',
    'Cuplikan':'Preview','Cuplikan Spotify':'Spotify preview','Buka':'Open','Memuat Spotify…':'Loading Spotify…',
    'Cuplikan tidak tersedia.':'Preview unavailable.','Hasil Spotify kosong.':'No results on Spotify.',
    'Spotify belum bisa dihubungi.':'Unable to reach Spotify.',
    'Hapus statistik tahun ini?':'Clear this year’s statistics?','Radio dimulai':'Radio started',
    'Playlist diurutkan A–Z':'Playlist sorted A–Z','Riwayat dikosongkan':'History cleared','Nama playlist diganti':'Playlist renamed',
    'Antrean sudah berubah':'Queue has changed','Berhenti saat lagu ini selesai.':'Stops at the end of this track.',
    'Timer tidur selesai, musik dijeda':'Sleep timer finished. Playback paused.','Tidur: akhir lagu':'Sleep: end of track',
    'Acak menyala':'Shuffle on','Acak dimatikan':'Shuffle off','Musik berhenti setelah lagu ini selesai':'Playback stops after this song',
    'Masuk dengan Google dari layar awal untuk menyinkronkan playlist dan favorit.':'Sign in with Google on the welcome screen to sync playlists and favorites.',
    'Sinkronkan Google Drive':'Sync Google Drive','Sinkronisasi gagal. Coba hubungkan lagi.':'Sync failed. Try reconnecting.',
    'Alun sudah terpasang.':'Alun is already installed.','Pemasangan dimulai.':'Installation started.','Pemasangan dibatalkan.':'Installation cancelled.',
    'Di Safari, pilih Bagikan lalu Tambah ke Layar Utama.':'In Safari, choose Share, then Add to Home Screen.',
    'Pada menu browser, pilih Instal aplikasi atau Tambahkan ke layar utama jika tersedia.':'From your browser menu, choose Install app or Add to Home Screen if available.',
    'Pemutaran bermasalah':'Playback issue','Lewati':'Skip',
    'YouTube meminta login untuk pemutaran dari server ini.':'YouTube requires sign-in for playback from this server.',
    'Lagu ini tidak tersedia atau bersifat pribadi.':'This track is unavailable or private.',
    'Format atau durasi lagu ini belum didukung.':'This format or track length is unsupported.',
    'Koneksi terputus. Periksa internet lalu coba lagi.':'You are offline. Check your connection and try again.',
    'Terlalu banyak permintaan. Coba lagi nanti.':'Too many requests. Try again later.',
    'Layanan audio sedang bermasalah. Coba lagi nanti.':'Audio service unavailable. Try again later.',
    'Audio gagal dimuat. Periksa koneksi lalu coba lagi.':'Could not load audio. Check your connection and try again.',
    'Bahasa':'Language','Beranda':'Home','Jelajah':'Explore','Koleksi':'Library','Cari':'Search','Populer':'Popular','Riwayat':'History',
    'Playlist kamu':'Your playlists','Lagu disukai':'Liked songs','Buat playlist':'Create playlist','Pintasan keyboard':'Keyboard shortcuts',
    'Navigasi utama':'Main navigation','Menu bawah':'Bottom navigation','Kembali':'Back','Pengaturan':'Settings',
    'Profil dan pengaturan':'Profile and settings','Mode terang':'Light mode','Pakai tema gelap':'Switch to dark mode','Pakai tema terang':'Switch to light mode',
    'Cari lagu atau artis':'Search songs or artists','Cari lagu, album, atau artis':'Search songs, albums or artists','Cari berdasarkan artis':'Browse by artist',
    'Sorotan album':'Featured album','Album sebelumnya':'Previous album','Album berikutnya':'Next album','Tambahkan album ke antrean':'Add album to queue',
    'Pilih suasana':'Pick a mood','Lihat semua':'See all','Populer di YouTube':'Trending on YouTube','Tangga lagu':'Charts',
    'Pilihan album':'Album picks','Album pilihan':'Featured albums','Pilihan artis':'Artist picks','Dibuat untukmu':'Made for you',
    'Putar lagi':'Play again','Acak semua':'Shuffle all','Putar semua':'Play all','Putar':'Play','Jeda':'Pause','Acak':'Shuffle',
    'Senja':'Sunset','Santai':'Chill','Jalan malam':'Night drive','Penuh energi':'Energy','Fokus':'Focus','Kasmaran':'In love','Patah hati':'Heartbreak',
    'Suasana & aktivitas':'Moods & activities','Pop Indonesia':'Indonesian pop','Indie Indonesia':'Indonesian indie','Akustik':'Acoustic','Elektronik':'Electronic',
    'Stasiun pilihan':'Featured stations','Radio kamu':'Your radio','Pilihan lintas artis':'A mix of artists','Dari favorit dan riwayatmu':'From your likes and history',
    'Dari tangga lagu YouTube':'From YouTube charts','Suara Indonesia':'Sounds of Indonesia','Tulus dan Hindia':'Tulus and Hindia','Radio artis':'Artist radio',
    'Judul':'Title','Durasi':'Duration','Lagu':'Songs','Artis':'Artist','Lagu di YouTube':'Songs on YouTube','Tautan YouTube':'YouTube link',
    'Impor playlist YouTube':'Import YouTube playlist','Impor dari YouTube':'Import from YouTube','Tautan playlist':'Playlist link','Nama playlist':'Playlist name',
    'Impor playlist':'Import playlist','Impor hingga 500 video pertama dari playlist publik YouTube atau YouTube Music.':'Import the first 500 videos from a public YouTube or YouTube Music playlist.',
    'Cadangan':'Backup','Playlist baru':'New playlist','Simpan playlist':'Save playlist','Simpan':'Save','Batal':'Cancel','Batalkan':'Undo',
    'Hapus':'Delete','Hapus playlist?':'Delete playlist?','Ganti nama playlist':'Rename playlist','Tambah ke playlist':'Add to playlist',
    'Tambahkan ke playlist':'Add to playlist','Belum ada lagu':'No songs yet','Playlist ini masih kosong':'This playlist is empty','Cari lagu':'Find songs',
    'Cari lagu, lalu tekan tombol tambah ke playlist di baris lagunya.':'Find a song and use the add to playlist button next to it.',
    'Belum ada lagu yang kamu sukai':'No liked songs yet','Tekan ikon hati di lagu mana pun, nanti semuanya terkumpul di sini.':'Tap the heart on a song to save it here.',
    'Belum ada riwayat':'No listening history yet','Terakhir diputar':'Recently played','Pilih lagu':'Choose a song','Kembali ke beranda':'Back to home',
    'Sedang diputar':'Now playing','Buka antrean':'Open queue','Antrean':'Queue','Lirik':'Lyrics','Lihat lirik':'View lyrics','Bagikan lirik':'Share lyrics',
    'Lirik belum tersedia':'Lyrics unavailable','Pilih baris':'Select a line','Gambar':'Image','Video 6 detik':'6-second video','Bagikan':'Share',
    'Satu baris lirik · tanpa audio':'One lyric line · no audio','Membuat video…':'Creating video…','Tampilan lirik':'Lyrics view',
    'Ketuk baris lirik untuk lompat ke bagian itu.':'Tap a lyric to jump to that part.','Sumber lirik: LRCLIB.':'Lyrics by LRCLIB.',
    'Kosongkan':'Clear','Pilih':'Select','Semua':'All','Selesai':'Done','Tutup':'Close','Tutup panel':'Close panel','Kecilkan pemutar':'Minimize player',
    'Lagu sebelumnya':'Previous track','Lagu berikutnya':'Next track','Posisi lagu':'Playback position','Bisukan':'Mute','Bunyikan':'Unmute',
    'Ulangi: mati':'Repeat: off','Ulangi: semua':'Repeat: all','Ulangi: satu lagu':'Repeat: one','Acak: nyala':'Shuffle on','Acak: mati':'Shuffle off',
    'Spasi':'Space','Putar atau jeda':'Play or pause','Mundur atau maju 5 detik':'Skip back or forward 5 seconds','Lagu sebelumnya atau berikutnya':'Previous or next song',
    'Volume naik atau turun':'Volume up or down','Buka lirik':'Open lyrics','Daftar pintasan ini':'Show shortcuts',
    'Cari pengaturan':'Search settings','Akun dan sinkronisasi':'Account and sync','Sinkronisasi Google Drive belum dikonfigurasi.':'Google Drive sync is not configured yet.',
    'Ganti nama atau masuk':'Change name or sign in','Keluar':'Sign out','Pengalaman mendengarkan':'Listening preferences','Equalizer, kecepatan dan timer':'Equalizer, speed and timer',
    'Equalizer dan timer':'Equalizer and timer','Negara tangga lagu':'Chart region','Amerika':'United States','Inggris':'United Kingdom','Jepang':'Japan',
    'Pasang Alun':'Install Alun','Simpan riwayat':'Save listening history','Kosongkan riwayat':'Clear history','Koleksi dan penyimpanan':'Library and storage',
    'Ekspor playlist dan favorit':'Export playlists and favorites','Impor cadangan Alun':'Import Alun backup','Cadangan JSON berisi daftar lagu.':'JSON backups contain track lists.',
    'Pengaturan tidak ditemukan.':'No matching settings.','Pengaturan pemutaran':'Playback settings','Transisi lagu':'Track transitions','Mati':'Off',
    'AutoMix sesuai durasi lagu':'AutoMix based on track length','Aktif untuk semua sumber audio · dB':'Active for all audio sources · dB',
    'Datar':'Flat','Bas':'Bass','Vokal':'Vocals','Jernih':'Clear','Hangat':'Warm','Kecepatan putar':'Playback speed','Timer tidur':'Sleep timer',
    'Nada tetap sama saat dipercepat.':'Pitch stays the same at higher speeds.','Musik berhenti sendiri sesuai pilihanmu.':'Music stops at your chosen time.',
    'Akhir lagu':'End of song','Otomatis · 2–8 dtk':'Automatic · 2–8 sec','Paling lama didengarkan':'Most listened to',
    'Mulai putar lagu untuk mengisi Recap.':'Start listening to build your Recap.','Aktifkan riwayat untuk mencatat Recap.':'Enable history to start tracking Recap.',
    'Hapus statistik tahun ini':'Clear this year’s stats','Pemutaran dihitung setelah 5 detik. Statistik tersimpan di perangkat ini.':'Plays count after 5 seconds. Stats are stored on this device.',
    'Masuk':'Sign in','Masuk dengan Google':'Sign in with Google','Daftar':'Sign up','Buat akun lokal':'Create local account','Buat akun Alun':'Create an Alun account',
    'Gunakan mode tamu':'Continue as guest','Selamat datang kembali':'Welcome back','Mau dipanggil siapa?':'What should we call you?',
    'Gunakan nama panggilan untuk mulai mendengarkan.':'Enter a nickname to start listening.','Nama panggilan':'Nickname','Nama kamu':'Your name','Kata sandi':'Password',
    'Minimal 8 karakter':'At least 8 characters','Mulai mendengarkan':'Start listening','Akun dan koleksi tersimpan di browser ini. Gunakan perangkat yang sama saat masuk.':'Your account and library are stored in this browser. Sign in on the same device.',
    'Memuat katalog…':'Loading catalog…','Coba lagi':'Try again','Audio tidak tersedia di server ini.':'Audio is unavailable on this server.',
    'Batas harian YouTube tercapai':'Daily YouTube limit reached','YouTube belum bisa dihubungi':'YouTube is unavailable','Belum ada lagu untuk negara ini.':'No tracks available for this region.',
    'Diputar dari YouTube':'Playing from YouTube','Buka di YouTube':'Open on YouTube','Belum ada lagu yang diputar':'Nothing playing yet',
    'Pilih lagu untuk mulai':'Choose a song to start','Pilih lagu dari beranda untuk mulai mendengarkan.':'Choose a song from Home to start listening.',
    'Putar riwayat':'Play history','Putar lagu disukai':'Play liked songs','Lirik gagal dimuat':'Could not load lyrics','Sukai lagu ini':'Like this song',
    'Tidak ada lagu berikutnya. Tambahkan dari daftar lagu mana pun.':'Your queue is empty. Add a song to keep listening.',
    'Antrean dikosongkan':'Queue cleared','Diputar berikutnya':'Playing next','Ke beranda':'Go home','Nama tidak boleh kosong.':'Name cannot be empty.'
  };
  const rules=[
    [/^Cari (Indie Indonesia|Pop Indonesia|Lagu galau|K-pop|Jazz|Lofi|R&B|Dangdut)$/,(_,genre)=>'Search '+(en[genre]||genre)],
    [/^Artis teratas · (.+) · (\d+) lagu$/,(_,artist,n)=>'Top artist · '+artist+' · '+n+(n==='1'?' track':' tracks')],
    [/^Radio dimulai · (\d+) lagu$/,'Radio started · $1 tracks'],
    [/^(.+?)[\s\u00a0]+·[\s\u00a0]+(\d+) lagu pilihan$/,'$1 · $2 featured songs'],
    [/^Unduh /,'Download '],[/^Berhenti dalam /,'Stops in '],[/^Tidur /,'Sleep '],
    [/^Hai, (.+)$/,'Hi, $1'],[/^(.+) · Tamu$/,'$1 · Guest'],[/^(.+) · Akun lokal$/,'$1 · Local account'],
    [/^Berikutnya · (\d+) lagu( · acak)?$/,(_,n,shuffle)=>'Up next · '+n+(n==='1'?' track':' tracks')+(shuffle?' · shuffle':'')],
    [/^(\d+) lagu dihapus$/,'$1 tracks removed'],[/^Hapus \((\d+)\)$/,'Remove ($1)'],
    [/^(.+ · )?(\d+) lagu( pilihan)?( · putar acak)?(, .*)?$/,(_,prefix,n,picks,mix,time)=>(prefix||'')+n+(picks?' featured':'')+(n==='1'?' song':' songs')+(mix?' · shuffle':'')+(time||'').replace('mnt','min').replace('dtk','sec')],
    [/^(\d+) (dtk|detik)$/,'$1 sec'],[/^(\d+) (mnt|menit)$/,'$1 min'],[/^Populer · /,'Popular · '],
    [/^Mencari lirik /,'Looking up lyrics for '],[/^Sukai /,'Like '],[/^Putar /,'Play '],
    [/^(.+) · (\d+) kali$/,'$1 · $2 plays'],[/^(.+) masuk antrean$/,'$1 added to queue'],[/^(.+) dibuat$/,'$1 created']
  ];
  const languages=['id','en','ms','es','ja','ko'];
  const words={en,ms:{},es:{},ja:{},ko:{}};
  const labels=`Beranda|Home|Utama|Inicio|ホーム|홈
Jelajah|Explore|Teroka|Explorar|見つける|둘러보기
Koleksi|Library|Pustaka|Biblioteca|ライブラリ|보관함
Cari|Search|Cari|Buscar|検索|검색
Radio|Radio|Radio|Radio|ラジオ|라디오
Bahasa|Language|Bahasa|Idioma|言語|언어
Populer|Popular|Popular|Popular|人気|인기
Riwayat|History|Sejarah|Historial|履歴|기록
Pengaturan|Settings|Tetapan|Ajustes|設定|설정
Cari pengaturan|Search settings|Cari tetapan|Buscar ajustes|設定を検索|설정 검색
Cari lagu atau artis|Search songs or artists|Cari lagu atau artis|Buscar canción o artista|曲やアーティストを検索|곡 또는 아티스트 검색
Hai|Hi|Hai|Hola|こんにちは|안녕하세요
Sorotan album|Featured album|Album pilihan|Álbum destacado|注目のアルバム|추천 앨범
Putar|Play|Main|Reproducir|再生|재생
Jeda|Pause|Jeda|Pausa|一時停止|일시정지
Tutup|Close|Tutup|Cerrar|閉じる|닫기
Lagu populer|Popular songs|Lagu popular|Éxitos|人気曲|인기곡
Lihat semua|See all|Lihat semua|Ver todo|すべて見る|모두 보기
Disukai|Liked|Disukai|Favoritos|お気に入り|좋아요
Lagu disukai|Liked songs|Lagu disukai|Canciones favoritas|お気に入りの曲|좋아요 표시한 곡
Dibuat untukmu|Made for you|Untuk anda|Para ti|あなたにおすすめ|맞춤 추천
Pilihan album|Featured albums|Album pilihan|Álbumes destacados|おすすめアルバム|추천 앨범
Pilih suasana|Pick a mood|Pilih suasana|Elige tu ambiente|気分で選ぶ|분위기 선택
Suasana & aktivitas|Moods & activities|Suasana dan aktiviti|Ambientes y actividades|気分とアクティビティ|분위기 및 활동
Kenali artis|Discover artists|Kenali artis|Descubre artistas|アーティストを探す|아티스트 찾기
Putar cepat|Quick picks|Pilihan pantas|Selección rápida|クイック選曲|빠른 선곡
Putar lagi|Play again|Main lagi|Volver a escuchar|もう一度聴く|다시 듣기
Terakhir diputar|Recently played|Baru dimainkan|Escuchado recientemente|最近再生した曲|최근 재생
Acak semua|Shuffle all|Rawak semua|Mezclar todo|すべてシャッフル|모두 셔플
Playlist Spotify|Spotify playlists|Senarai main Spotify|Listas de Spotify|Spotify プレイリスト|Spotify 플레이리스트
Album & single|Albums & singles|Album dan single|Álbumes y sencillos|アルバムとシングル|앨범 및 싱글
Album pilihan|Selected albums|Album pilihan|Selección de álbumes|厳選アルバム|엄선한 앨범
Profil|Profile|Profil|Perfil|プロフィール|프로필
Tampilan|Appearance|Paparan|Apariencia|外観|화면 설정
Pengalaman mendengarkan|Listening|Pendengaran|Reproducción|再生設定|재생 설정
Atur Beranda|Customize home|Sesuaikan halaman utama|Personalizar inicio|ホームを編集|홈 맞춤설정
Atur beranda|Customize home|Sesuaikan halaman utama|Personalizar inicio|ホームを編集|홈 맞춤설정
Bagian teratas|First section|Bahagian pertama|Primera sección|最初のセクション|첫 번째 섹션
Otomatis|Automatic|Automatik|Automático|自動|자동
Font sistem|System font|Fon sistem|Fuente del sistema|システムフォント|시스템 글꼴
Perbesar tulisan lagu|Larger song text|Besarkan teks lagu|Texto más grande|曲名を拡大|곡 이름 크게
Kurangi animasi|Reduce motion|Kurangkan animasi|Reducir movimiento|動きを減らす|동작 줄이기
Kurangi efek kaca|Reduce transparency|Kurangkan ketelusan|Reducir transparencia|透明度を下げる|투명도 줄이기
Nonaktifkan warna sampul di lirik|Disable artwork tint in lyrics|Matikan warna kulit album pada lirik|Quitar color de carátula en letras|歌詞の背景色をオフ|가사 배경색 끄기
Sampul persegi di pemutar|Square player artwork|Kulit album segi empat|Portada cuadrada|正方形のジャケット|정사각형 앨범 커버
Gambar persegi di Putar cepat|Square quick picks|Imej segi empat|Miniaturas cuadradas|正方形のサムネイル|정사각형 썸네일
Tampilkan durasi total di pemutar|Show total duration|Tunjuk tempoh penuh|Mostrar duración total|合計時間を表示|총 재생 시간 표시
Kembalikan tampilan awal|Reset appearance|Tetapkan semula paparan|Restablecer apariencia|外観をリセット|화면 설정 초기화
Ganti nama panggilan|Change nickname|Tukar nama panggilan|Cambiar apodo|ニックネームを変更|닉네임 변경
Mode terang|Light mode|Mod cerah|Modo claro|ライトモード|라이트 모드
Negara tangga lagu|Chart region|Wilayah carta|Región de listas|チャートの地域|차트 지역
Tangga lagu|Charts|Carta|Listas|チャート|차트
Simpan riwayat|Save history|Simpan sejarah|Guardar historial|履歴を保存|기록 저장
Kosongkan riwayat|Clear history|Padam sejarah|Borrar historial|履歴を消去|기록 지우기
Koleksi dan penyimpanan|Library and storage|Pustaka dan storan|Biblioteca y almacenamiento|ライブラリとストレージ|보관함 및 저장공간
Ekspor playlist dan favorit|Export library|Eksport pustaka|Exportar biblioteca|ライブラリを書き出す|보관함 내보내기
Impor cadangan Alun|Import Alun backup|Import sandaran Alun|Importar copia de Alun|バックアップを読み込む|백업 가져오기
Mix durasi|Timed mix|Mix mengikut masa|Mix por duración|時間指定ミックス|시간 맞춤 믹스
Dengar berdua|Listen together|Dengar bersama|Escuchar juntos|一緒に聴く|함께 듣기
Sumber|Source|Sumber|Fuente|ソース|소스
Target|Target|Sasaran|Objetivo|目標|목표
Acak|Shuffle|Rawak|Aleatorio|シャッフル|셔플
Simpan playlist|Save playlist|Simpan senarai|Guardar lista|リストを保存|목록 저장
Pilihan Alun|Alun picks|Pilihan Alun|Selección de Alun|Alun セレクト|Alun 추천
Ulang bagian A–B|Loop A–B|Ulang A–B|Repetir A–B|A–B リピート|A–B 반복
Ulangi|Repeat|Ulang|Repetir|リピート|반복
Matikan|Turn off|Matikan|Desactivar|オフ|끄기
Lirik|Lyrics|Lirik|Letra|歌詞|가사
Lihat lirik|View lyrics|Lihat lirik|Ver letra|歌詞を見る|가사 보기
Antrean|Queue|Giliran|Cola|再生待ち|대기열
Sedang diputar|Now playing|Sedang dimainkan|En reproducción|再生中|지금 재생 중
Bagikan lirik|Share lyrics|Kongsi lirik|Compartir letra|歌詞を共有|가사 공유
Timer tidur|Sleep timer|Pemasa tidur|Temporizador|スリープタイマー|수면 타이머
Equalizer dan kecepatan|Equalizer and speed|Penyama dan kelajuan|Ecualizador y velocidad|音質と速度|이퀄라이저 및 속도
Kecepatan putar|Playback speed|Kelajuan main balik|Velocidad|再生速度|재생 속도
Menu lagu|Song menu|Menu lagu|Menú de canción|曲のメニュー|곡 메뉴
Putar berikutnya|Play next|Main seterusnya|Reproducir después|次に再生|다음에 재생
Tambah ke antrean|Add to queue|Tambah ke giliran|Añadir a la cola|キューに追加|대기열에 추가
Tambah ke playlist|Add to playlist|Tambah ke senarai|Añadir a lista|リストに追加|목록에 추가
Mulai radio lagu|Start song radio|Mulakan radio|Iniciar radio|ラジオを開始|라디오 시작
Salin tautan lagu|Copy song link|Salin pautan lagu|Copiar enlace|リンクをコピー|링크 복사
Waktu lirik|Lyrics timing|Masa lirik|Sincronización|歌詞のタイミング|가사 타이밍
Lebih awal|Earlier|Lebih awal|Antes|早く|앞으로
Lebih lambat|Later|Lebih lewat|Después|遅く|뒤로
Buat playlist|Create playlist|Buat senarai|Crear lista|リストを作成|목록 만들기
Buat sesi|Create session|Buat sesi|Crear sesión|セッションを作成|세션 시작
Gabung|Join|Sertai|Unirme|参加|참여
Akhiri sesi|End session|Tamatkan sesi|Finalizar sesión|終了|세션 종료
Mau dipanggil siapa?|What should we call you?|Nak dipanggil apa?|¿Cómo te llamamos?|お名前は？|어떻게 불러드릴까요?
Nama panggilan|Nickname|Nama panggilan|Apodo|ニックネーム|닉네임
Nama kamu|Your name|Nama anda|Tu nombre|名前|이름
Mulai mendengarkan|Start listening|Mula mendengar|Empezar a escuchar|聴き始める|듣기 시작
lagu|songs|lagu|canciones|曲|곡
menit|min|minit|min|分|분`;
  for(const line of labels.split('\n')){
    const [key,...values]=line.split('|');
    values.forEach((v,i)=>words[languages[i+1]][key]=v);
  }
  const common='Beranda|Jelajah|Koleksi|Cari|Bahasa|Populer|Riwayat|Pengaturan|Hai|Putar|Jeda|Tutup|Disukai|Lirik|Antrean|Unduhan|lagu|menit|Tampilan|Profil|Album|Artis|Berikutnya|Sebelumnya'.split('|');
  for(const row of `fr|Français|Accueil|Explorer|Bibliothèque|Rechercher|Langue|Populaire|Historique|Paramètres|Bonjour|Lire|Pause|Fermer|Favoris|Paroles|File d’attente|Téléchargements|Titres|minutes|Apparence|Profil|Albums|Artistes|Suivant|Précédent
de|Deutsch|Start|Entdecken|Bibliothek|Suche|Sprache|Beliebt|Verlauf|Einstellungen|Hallo|Abspielen|Pause|Schließen|Favoriten|Songtext|Warteschlange|Downloads|Titel|Minuten|Darstellung|Profil|Alben|Künstler|Weiter|Zurück
pl|Polski|Start|Odkrywaj|Biblioteka|Szukaj|Język|Popularne|Historia|Ustawienia|Cześć|Odtwórz|Pauza|Zamknij|Polubione|Tekst|Kolejka|Pobrane|utwory|minuty|Wygląd|Profil|Albumy|Wykonawcy|Dalej|Wstecz
pt|Português|Início|Explorar|Biblioteca|Buscar|Idioma|Popular|Histórico|Configurações|Olá|Reproduzir|Pausar|Fechar|Curtidas|Letra|Fila|Downloads|músicas|minutos|Aparência|Perfil|Álbuns|Artistas|Próxima|Anterior
hi|हिन्दी|होम|खोजें|लाइब्रेरी|खोज|भाषा|लोकप्रिय|इतिहास|सेटिंग्स|नमस्ते|चलाएँ|रोकें|बंद करें|पसंदीदा|बोल|कतार|डाउनलोड|गाने|मिनट|दिखावट|प्रोफ़ाइल|एल्बम|कलाकार|अगला|पिछला
zh-Hans|简体中文|首页|探索|音乐库|搜索|语言|热门|历史|设置|你好|播放|暂停|关闭|喜欢|歌词|播放队列|下载|首歌曲|分钟|外观|个人资料|专辑|艺人|下一首|上一首
zh-Hant|繁體中文|首頁|探索|音樂庫|搜尋|語言|熱門|歷史|設定|你好|播放|暫停|關閉|喜歡|歌詞|播放佇列|下載|首歌曲|分鐘|外觀|個人資料|專輯|藝人|下一首|上一首
he|עברית|בית|גילוי|ספרייה|חיפוש|שפה|פופולרי|היסטוריה|הגדרות|שלום|נגן|השהה|סגור|אהבתי|מילים|תור|הורדות|שירים|דקות|מראה|פרופיל|אלבומים|אמנים|הבא|הקודם
it|Italiano|Home|Esplora|Libreria|Cerca|Lingua|Popolari|Cronologia|Impostazioni|Ciao|Riproduci|Pausa|Chiudi|Preferiti|Testo|Coda|Download|brani|minuti|Aspetto|Profilo|Album|Artisti|Successivo|Precedente
tr|Türkçe|Ana sayfa|Keşfet|Kitaplık|Ara|Dil|Popüler|Geçmiş|Ayarlar|Merhaba|Oynat|Duraklat|Kapat|Beğenilenler|Şarkı sözleri|Sıra|İndirilenler|şarkı|dakika|Görünüm|Profil|Albümler|Sanatçılar|Sonraki|Önceki
th|ไทย|หน้าหลัก|สำรวจ|คลังเพลง|ค้นหา|ภาษา|ยอดนิยม|ประวัติ|การตั้งค่า|สวัสดี|เล่น|หยุดชั่วคราว|ปิด|ถูกใจ|เนื้อเพลง|คิว|ดาวน์โหลด|เพลง|นาที|รูปลักษณ์|โปรไฟล์|อัลบั้ม|ศิลปิน|ถัดไป|ก่อนหน้า
vi|Tiếng Việt|Trang chủ|Khám phá|Thư viện|Tìm kiếm|Ngôn ngữ|Phổ biến|Lịch sử|Cài đặt|Xin chào|Phát|Tạm dừng|Đóng|Yêu thích|Lời bài hát|Hàng đợi|Tải xuống|bài hát|phút|Giao diện|Hồ sơ|Album|Nghệ sĩ|Tiếp theo|Trước`.split('\n')){
    const [code,,...translated]=row.split('|');
    languages.push(code);
    words[code]=Object.fromEntries(common.map((k,i)=>[k,translated[i]]));
  }
  function translate(value){
    const text=value.trim();
    if(!text)return value;
    if(locale!=='en'){
      const dict=words[locale];
      let out=Object.prototype.hasOwnProperty.call(dict,text)?dict[text]:text;
      if(out===text)out=text.replace(/^Hai, /,dict.Hai+', ').replace(/(\d+) lagu( pilihan)?/g,'$1 '+dict.lagu).replace(/(\d+) menit/g,'$1 '+dict.menit);
      if(out===text&&Object.hasOwn(en,text))out=en[text];
      return value.replace(text,()=>out);
    }
    let output=Object.prototype.hasOwnProperty.call(en,text)?en[text]:text;
    if(output===text)for(const [pattern,replacement] of rules){
      if(pattern.test(text)){output=text.replace(pattern,replacement);break}
    }
    return output===text?value:value.replace(text,()=>output);
  }

  let locale='en';
  try{const saved=localStorage.getItem('alun-language');if(languages.includes(saved))locale=saved}catch{}
  const attributes=['aria-label','title','placeholder'];
  const originals=new WeakMap();
  const ignore='script,style,svg,[data-language],.hit,.sp-row,.suggest span,#mixTracks,#sheetTitle,.artistsRow,.lyrics,[data-original-lyrics],#lineChoice,#pTitle,#pArtist,#playingFrom,#profileLabel,#profileBtn,.tp,.song-meta,.card,.by,.np-t b,.video-strip b,.npv-art h1,.phead h1,.pl-list a[href^="#daftar-"],#addList,#addWhat,#tCur,#remaining,#tDur';
  function update(node,field){
    const isText=field==='text';
    const current=isText?node.data:node.getAttribute(field);
    if(!current)return;
    const saved=originals.get(node)||{};
    const original=saved[field]?.output===current?saved[field].original:current;
    const output=locale!=='id'?translate(original):original;
    if(current===output)return;
    if(locale!=='id')saved[field]={original,output};
    else delete saved[field];
    originals.set(node,saved);
    if(isText)node.data=output;else node.setAttribute(field,output);
  }
  function visit(node){
    if(node.nodeType===Node.TEXT_NODE){
      if(node.data.trim()&&!node.parentElement?.closest(ignore))update(node,'text');
      return;
    }
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    if(node.matches('[data-language]'))node.value=locale;
    for(const attr of attributes)if(node.hasAttribute(attr))update(node,attr);
    if(node.matches(ignore))return;
    for(const child of node.childNodes)visit(child);
  }
  const observer=new MutationObserver(records=>{
    for(const change of records){
      if(change.type==='attributes')update(change.target,change.attributeName);
      else for(const node of change.addedNodes)visit(node);
    }
  });
  function apply(){
    observer.disconnect();
    document.documentElement.lang=locale;
    document.querySelector('.language-code').textContent=locale.split('-')[0].toUpperCase();
    visit(document.body);
    document.querySelectorAll('[data-language]').forEach(select=>select.value=locale);
    if(locale!=='id')observer.observe(document.body,{subtree:true,childList:true,attributeFilter:attributes});
  }
  document.addEventListener('change',event=>{
    if(!event.target.matches('[data-language]'))return;
    locale=languages.includes(event.target.value)?event.target.value:'id';
    try{localStorage.setItem('alun-language',locale)}catch{}
    apply();
    const filter=document.querySelector('#findSetting');
    if(filter){filter.value='';filter.dispatchEvent(new Event('input',{bubbles:true}))}
  });
  apply();
  return {text:value=>locale!=='id'?translate(value):value};
})();


// The original library remains available to the guest on this device.
const profiles = (() => {
  const form = document.querySelector('#welcomeForm');
  const nameField = form.elements.nickname;
  const notice=document.querySelector('#loginError');
  let failed=false,current;
  function storageError() {
    failed = true;
    document.querySelector('#storageError').hidden = false;
  }

  function guestProfile(name) {
    return {name, id:'guest', store:{
      get(field, fallback) {
        try {return JSON.parse(localStorage.getItem('alun:'+field)) ?? fallback}
        catch {return fallback}
      },
      set(field, value) {
        try {localStorage.setItem('alun:'+field, JSON.stringify(value))}
        catch {storageError()}
      }
    }};
  }

  function start(profile) {
    current = profile;
    form.reset();
    document.querySelector('#welcome').hidden = true;
    document.querySelector('#app').hidden = false;
    const script = document.createElement('script');
    script.src = 'app.js?v=46';
    script.onerror = () => {document.querySelector('#welcome').hidden=false;notice.textContent='Alun gagal dimuat. Muat ulang halaman.'};
    document.body.append(script);
  }

  form.onsubmit=event=>{
    event.preventDefault();
    const name=nameField.value.trim();
    if(!name){notice.textContent='Isi nama panggilan dulu.';return}
    try{localStorage.setItem('alun-guest',name)}catch{storageError()}
    start(guestProfile(name));
  };
  function init(){
    let guest,appearance;
    try{
      guest=localStorage.getItem('alun-guest');
      appearance=localStorage.getItem('alun-appearance');
    }catch{}
    document.documentElement.dataset.theme=appearance==='light'||(!appearance&&matchMedia('(prefers-color-scheme:light)').matches)?'light':'dark';
    if(guest)start(guestProfile(guest));
  }
  async function logout(){

    if(failed && !confirm('Sebagian perubahan belum tersimpan. Tetap keluar?'))return;
    localStorage.removeItem('alun-guest');
    history.replaceState(null,'',location.pathname+location.search);
    location.reload();
  }
  return {init,logout,get active(){return current}};
})();
profiles.init();
