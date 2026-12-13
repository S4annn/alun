// Indonesian is the source language. Keep the original labels for instant switching.
const languageUI=(()=>{
  const en={
    'Judul dan artis':'Title and artist','Salin judul dan artis':'Copy title and artist',
    'Tersalin':'Copied','Salin teks yang dipilih.':'Copy the selected text.',
    'Untuk mode gratis, salin judul dan artis lalu tempel di pencarian YouTube Music dalam Square.':'For free playback, copy the title and artist and paste them into YouTube Music search in Square.',
    'Tautan ini mengalihkan Square ke mode Spotify. Perlu akun Premium.':'This link switches Square to Spotify mode. Premium is required.',
    'Buka di Square ↗':'Open in Square ↗','Square untuk Android ↗':'Square for Android ↗',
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
    'Impor playlist':'Import playlist','Impor hingga 50 video pertama dari playlist publik YouTube atau YouTube Music.':'Import the first 50 videos from a public YouTube or YouTube Music playlist.',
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
    'Mulai putar lagu untuk mengisi Replay.':'Start listening to build your Replay.','Aktifkan riwayat untuk mencatat Replay.':'Enable history to start tracking Replay.',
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
    [/^Artis teratas · (.+) · (\d+) lagu$/,(_,artist,n)=>'Top artist · '+artist+' · '+n+(n==='1'?' track':' tracks')],
    [/^Radio dimulai · (\d+) lagu$/,'Radio started · $1 tracks'],
    [/^(.+?)[\s\u00a0]+·[\s\u00a0]+(\d+) lagu pilihan$/,'$1 · $2 featured songs'],
    [/^Unduh /,'Download '],[/^Berhenti dalam /,'Stops in '],[/^Tidur /,'Sleep '],
    [/^Hai, (.+)$/,'Hi, $1'],[/^(.+) · Tamu$/,'$1 · Guest'],[/^(.+) · Akun lokal$/,'$1 · Local account'],
    [/^Berikutnya · (\d+) lagu( · acak)?$/,(_,n,shuffle)=>'Up next · '+n+' tracks'+(shuffle?' · shuffle':'')],
    [/^(\d+) lagu dihapus$/,'$1 tracks removed'],[/^Hapus \((\d+)\)$/,'Remove ($1)'],
    [/^(.+ · )?(\d+) lagu( pilihan)?( · putar acak)?(, .*)?$/,(_,prefix,n,picks,mix,time)=>(prefix||'')+n+(picks?' featured':'')+(n==='1'?' song':' songs')+(mix?' · shuffle':'')+(time||'').replace('mnt','min').replace('dtk','sec')],
    [/^(\d+) (dtk|detik)$/,'$1 sec'],[/^(\d+) (mnt|menit)$/,'$1 min'],[/^Populer · /,'Popular · '],
    [/^Mencari lirik /,'Looking up lyrics for '],[/^Sukai /,'Like '],[/^Putar /,'Play '],
    [/^(.+) · (\d+) kali$/,'$1 · $2 plays'],[/^(.+) masuk antrean$/,'$1 added to queue'],[/^(.+) dibuat$/,'$1 created']
  ];
  function translate(value){
    const text=value.trim();
    if(!text)return value;
    let output=Object.hasOwn(en,text)?en[text]:text;
    if(output===text)for(const [pattern,replacement] of rules){
      if(pattern.test(text)){output=text.replace(pattern,replacement);break}
    }
    return output===text?value:value.replace(text,()=>output);
  }

  let locale='id';
  try{if(localStorage.getItem('alun-language')==='en')locale='en'}catch{}
  const attributes=['aria-label','title','placeholder'];
  const originals=new WeakMap();
  const ignore='script,style,svg,.lyrics,[data-original-lyrics],#lineChoice,#pTitle,#pArtist,#playingFrom,#profileLabel,#profileBtn,.tp,.song-meta,.card,.by,.np-t b,.video-strip b,.npv-art h1,.phead h1,.pl-list a[href^="#daftar-"],#addList,#addWhat,#tCur,#remaining,#tDur';
  function update(node,field){
    const isText=field==='text';
    const current=isText?node.data:node.getAttribute(field);
    if(!current)return;
    const saved=originals.get(node)||{};
    const original=saved[field]?.output===current?saved[field].original:current;
    const output=locale==='en'?translate(original):original;
    if(current===output)return;
    if(locale==='en')saved[field]={original,output};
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
    document.querySelector('.language-code').textContent=locale.toUpperCase();
    visit(document.body);
    document.querySelectorAll('[data-language]').forEach(select=>select.value=locale);
    if(locale==='en')observer.observe(document.body,{subtree:true,childList:true,attributeFilter:attributes});
  }
  document.addEventListener('change',event=>{
    if(!event.target.matches('[data-language]'))return;
    locale=event.target.value==='en'?'en':'id';
    try{localStorage.setItem('alun-language',locale)}catch{}
    apply();
    const filter=document.querySelector('#findSetting');
    if(filter){filter.value='';filter.dispatchEvent(new Event('input',{bubbles:true}))}
  });
  apply();
  return {text:value=>locale==='en'?translate(value):value};
})();


// The original library remains available to the guest on this device.
const profiles = (() => {
  const form = document.querySelector('#welcomeForm');
  const nameField = form.elements.nickname;
  const password = form.elements.password;
  const notice = document.querySelector('#loginError');
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const bytes = size => crypto.getRandomValues(new Uint8Array(size));
  const encode = array => {
    let binary = '';
    for (let i = 0; i < array.length; i += 8192) {
      binary += String.fromCharCode(...array.subarray(i, i + 8192));
    }
    return btoa(binary);
  };
  const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
  let mode = 'guest';
  let pending = Promise.resolve();
  let failed = false;
  let current;

  function choose(next) {
    mode = next;
    const guest = mode === 'guest';
    const login = mode === 'login';
    document.querySelector('#welcomeTitle').textContent = login ? 'Selamat datang kembali' : guest ? 'Mau dipanggil siapa?' : 'Buat akun Alun';
    document.querySelector('#welcomeNote').textContent = guest
      ? 'Gunakan nama panggilan untuk mulai mendengarkan.'
      : 'Akun dan koleksi tersimpan di browser ini. Gunakan perangkat yang sama saat masuk.';
    document.querySelector('#enter').textContent = guest ? 'Mulai mendengarkan' : login ? 'Masuk' : 'Daftar';
    form.querySelectorAll('[data-mode]').forEach(button => button.hidden = button.dataset.mode === mode);
    password.closest('label').hidden = guest;
    password.disabled = guest;
    password.autocomplete = login ? 'current-password' : 'new-password';
    password.value = '';
    notice.textContent = '';
  }

  async function derive(secret, salt) {
    const material = await crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      {name:'PBKDF2', hash:'SHA-256', iterations:600000, salt},
      material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']
    );
  }

  async function seal(key, value, field) {
    const iv = bytes(12);
    const encrypted = await crypto.subtle.encrypt(
      {name:'AES-GCM', iv, additionalData:encoder.encode(field)}, key, encoder.encode(JSON.stringify(value))
    );
    return {iv:encode(iv), data:encode(new Uint8Array(encrypted))};
  }

  async function openValue(key, record, field) {
    const data = await crypto.subtle.decrypt(
      {name:'AES-GCM', iv:decode(record.iv), additionalData:encoder.encode(field)}, key, decode(record.data)
    );
    return JSON.parse(decoder.decode(data));
  }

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

  async function account(name, secret, register) {
    const handle = 'alun-profile:'+name.normalize('NFKC').toLowerCase();
    const record = JSON.parse(localStorage.getItem(handle));
    if(register && record)throw Error('Nama sudah digunakan di browser ini. Pilih Masuk.');
    if(!register && !record)throw Error('Periksa nama dan kata sandi di browser ini.');
    const salt = record ? decode(record.salt) : bytes(16);
    const key = await derive(secret,salt);
    const identity = register
      ? {id:crypto.randomUUID(),name}
      : await openValue(key,record.identity,handle);
    if(register){
      const sealed = await seal(key,identity,handle);
      if(localStorage.getItem(handle))throw Error('Nama sudah digunakan.');
      localStorage.setItem(handle,JSON.stringify({salt:encode(salt),identity:sealed}));
    }
    const prefix = 'alun-data:'+identity.id+':';
    const cache = new Map();
    for(const item of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
      const field = item.slice(prefix.length);
      const value = await openValue(key,JSON.parse(localStorage.getItem(item)),field);
      cache.set(field,JSON.stringify(value));
    }
    return {...identity,store:{
      get(field,fallback){return cache.has(field) ? JSON.parse(cache.get(field)) : fallback},
      set(field,value){
        const raw = JSON.stringify(value);
        if(cache.get(field)===raw)return;
        cache.set(field,raw);
        pending = pending.then(async()=>{
          const encrypted = await seal(key,JSON.parse(raw),field);
          localStorage.setItem(prefix+field,JSON.stringify(encrypted));
        }).catch(storageError);
      }
    }};
  }

  function start(profile) {
    current = profile;
    form.reset();
    document.querySelector('#welcome').hidden = true;
    document.querySelector('#app').hidden = false;
    const script = document.createElement('script');
    script.src = 'app.js?v=17';
    script.onerror = () => {document.querySelector('#welcome').hidden=false;notice.textContent='Alun gagal dimuat. Muat ulang halaman.'};
    document.body.append(script);
  }

  form.addEventListener('click',event=>{
    const button=event.target.closest('[data-mode]');
    if(button)choose(button.dataset.mode);
  });
  form.onsubmit=async event=>{
    event.preventDefault();
    const name=nameField.value.trim();
    if(!name){notice.textContent='Isi nama panggilan dulu.';return}
    const submitMode=mode;
    form.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
      if(submitMode==='guest'){
        localStorage.setItem('alun-guest',name);
        start(guestProfile(name));
      }else{
        const profile=await account(name,password.value,submitMode==='register');
        localStorage.removeItem('alun-guest');
        localStorage.setItem('alun-last',profile.name);
        start(profile);
      }
    }catch(error){
      notice.textContent=error.name==='OperationError'?'Periksa nama dan kata sandi.':
        error.name==='Error'?error.message:'Penyimpanan browser tidak tersedia.';
    }finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}
  };
  function init(){
    let appearance;
    try{appearance=localStorage.getItem('alun-appearance')}catch{}
    document.documentElement.dataset.theme=appearance==='light'||(!appearance&&matchMedia('(prefers-color-scheme:light)').matches)?'light':'dark';
    if(window.ALUN_GOOGLE_CLIENT_ID){
      const googleButton=document.querySelector('#googleLogin');
      const script=document.createElement('script');
      script.src='https://accounts.google.com/gsi/client';
      script.onload=()=>googleButton.hidden=false;
      document.head.append(script);
      googleButton.onclick=async()=>{
        googleButton.disabled=true;
        try{
          const identity=await alunCloud.login();
          const prefix='alun-google:'+identity.id+':';
          localStorage.removeItem('alun-guest');
          start({...identity,google:true,store:{
            get(field,fallback){
              try{return JSON.parse(localStorage.getItem(prefix+field))??fallback}catch{return fallback}
            },
            set(field,value){try{localStorage.setItem(prefix+field,JSON.stringify(value))}catch{storageError()}}
          }});
        }catch(error){notice.textContent=error.message}
        finally{googleButton.disabled=false}
      };
    }
    const guest=localStorage.getItem('alun-guest');
    if(guest){start(guestProfile(guest));return}
    const previous=localStorage.getItem('alun-last');
    choose(previous?'login':'guest');
    nameField.value=previous||'';
  }
  async function logout(){
    await pending;
    if(failed && !confirm('Sebagian perubahan belum tersimpan. Tetap keluar?'))return;
    localStorage.removeItem('alun-guest');
    history.replaceState(null,'',location.pathname+location.search);
    location.reload();
  }
  return {init,logout,get active(){return current}};
})();
profiles.init();
