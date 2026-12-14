const $=selector=>document.querySelector(selector);
const translations={
  "Pilihan musik":"Music selection","Cuplikan ↗":"Preview ↗",
  "Memuat lagu viral…":"Loading viral tracks…",
  "Cuplikan tidak tersedia. Pilih lagu lain.":"Preview unavailable. Choose another track.",
  "Lagu viral belum tersedia. Coba lagi.":"Viral tracks unavailable. Try again.",
  "Lagu sebelumnya":"Previous track","Lagu berikutnya":"Next track",
  "Putar lagu":"Play track","Jeda lagu":"Pause track","Posisi lagu":"Seek",
  "Gagal memutar lagu. Coba lagi.":"Playback failed. Try again.",
  "ListenBrainz hanya menerima judul, artis, dan waktu putar jika kamu menghubungkannya. Riwayat tersebut bisa terlihat publik. Saat layanan diaktifkan, ruang online meneruskan metadata dan posisi lagu melalui server. Impor akun dan cadangan Drive memerlukan izin terpisah.": "ListenBrainz receives titles, artists and listening times only if you connect it. Those listens may be public. When configured, online rooms relay song metadata and playback position through a server. Account imports and Drive backups require separate permissions.",
  "Sinkronisasi manual menggabungkan favorit dan playlist dengan akun terhubung. Cast mengirim judul dan alamat rekaman Alun Originals ke penerima. Salinan musik dari Files tetap di perangkat.": "Manual sync merges likes and playlists with your connected account. Cast sends the title and URL of an Alun Originals recording to the receiver. Audio copied from Files stays on your device.",
  "Apa yang bisa diunduh?": "What can I download?",
  "Di Android, pilih ••• lalu Unduh pada lagu yang tersedia. Buka Koleksi → Unduhan untuk memutarnya tanpa internet. Di web, unduhan terbatas pada 10 Alun Originals. Impor playlist hanya menyimpan daftar lagu.": "On Android, choose ••• then Download on an available track. Open Library → Downloads to play offline. Web downloads are limited to 10 Alun Originals. Playlist imports only save the track list.",
  "Lewati navigasi": "Skip navigation",
  "Fitur": "Features",
  "Cara pasang": "Install",
  "Buka web": "Open web",
  "Musikmu,": "Your music,",
  "ritmemu.": "your rhythm.",
  "Unduh APK": "Download APK",
  "14,0 MB": "14.0 MB",
  "Versi uji": "Test build",
  "Lihat Beranda": "Show home",
  "Putar": "On",
  "lagi.": "repeat.",
  "Geser A dan B untuk mengulang bagian favoritmu.": "Drag A and B to loop your favorite part.",
  "Ulang A–B": "Loop A–B",
  "Atur ulang": "Reset",
  "Mix durasi": "Timed mix",
  "Tentukan durasi, Alun yang menyusun lagunya.": "Choose a duration. Alun builds the mix.",
  "Beranda pilihanmu": "Your home screen",
  "Atur urutan album, playlist, dan tangga lagu.": "Reorder albums, playlists and charts.",
  "Lirik yang mengikuti lagu": "Synced lyrics",
  "Ikuti tiap baris atau sesuaikan waktunya.": "Follow each line or fine-tune the timing.",
  "Pengulangan A–B": "A–B loop",
  "Ulangi satu bagian lagu untuk latihan.": "Repeat a section while you practice.",
  "Dengar berdua": "Listen together",
  "Bagikan kode untuk mendengarkan lagu bersama.": "Share a code to listen together.",
  "Pasang": "Install",
  "Bagaimana cara memasangnya?": "How do I install it?",
  "Unduh dan buka Alun-1.6.6.apk. Jika diminta, izinkan pemasangan dari browser yang kamu gunakan. Pilih Pasang atau Perbarui. Izin pemasangan bisa dimatikan kembali setelah selesai.": "Download and open Alun-1.6.6.apk. If prompted, allow installs from your browser. Choose Install or Update. You can turn that permission off afterwards.",
  "Bagaimana dengan playlist lama?": "What happens to my playlists?",
  "Perbarui langsung tanpa menghapus Alun. Untuk cadangan, buka Pengaturan, lalu pilih Ekspor playlist dan favorit. Data tamu disimpan di perangkat.": "Update without uninstalling Alun. For a backup, open Settings and export your playlists and favorites. Guest data stays on your device.",
  "Dari mana musiknya?": "Where does the music come from?",
  "Spotify menyediakan peringkat dan informasi katalog. Pemutar Android mencocokkan lagu dengan sumber audio yang tersedia. Versi lagu dapat berbeda. Alun adalah aplikasi independen dan memerlukan koneksi internet.": "Spotify provides charts and catalog information. The Android player matches tracks to available sources, so versions may differ. Alun is independent and needs an internet connection.",
  "Detail file dan verifikasi": "File details and verification",
  "Alun 1.6.6 · APK debug · id.alun.player · 13.959.135 byte": "Alun 1.6.6 · Debug APK · id.alun.player · 13,959,135 bytes",
  "Salin SHA-256": "Copy SHA-256",
  "Pemutar web": "Web player",
  "Dokumentasi": "Documentation",
  "Laporkan bug": "Report a bug",
  "Privasi": "Privacy",
  "Ketentuan penggunaan": "Terms of use",
  "Alun tidak berafiliasi dengan YouTube, Google, atau Spotify. Hak atas rekaman, sampul album, dan lirik tetap pada pemiliknya masing-masing.": "Alun is not affiliated with YouTube, Google, or Spotify. Recordings, album artwork, and lyrics belong to their respective rights holders.",
  "Dirancang dan dikembangkan oleh": "Designed and developed by",
  "Ke atas ↑": "Back to top ↑",
  "Di perangkatmu": "On your device",
  "Nama panggilan, playlist, favorit, dan riwayat tamu tersimpan di aplikasi atau profil browser. Matikan Simpan riwayat di Pengaturan untuk menghentikan pencatatan baru. Ekspor koleksi sebelum menghapus data aplikasi atau situs.": "Your nickname, playlists, favorites, and guest history live in the app or browser profile. Turn off Save history in Settings to stop new entries. Export your library before clearing app or site data.",
  "Saat terhubung ke internet": "When online",
  "Pencarian dan pemutaran dapat mengirim kata kunci, judul, artis, atau ID lagu ke server Alun dan penyedia seperti Spotify, YouTube, dan LRCLIB. Penyedia hosting dan layanan eksternal seperti Google Fonts dapat menerima alamat IP serta informasi browser saat memuat halaman.": "Search and playback may send queries, titles, artists, or track IDs to Alun servers and providers such as Spotify, YouTube, and LRCLIB. Hosting providers and external services such as Google Fonts may receive your IP address and browser information when loading this page.",
  "Fitur pilihan": "Optional features",
  "Sesi berdua menyimpan sementara kode sesi, ID lagu, judul, artis, posisi dan status putar di server Alun. Jika server tidak tersedia, koneksi langsung lewat PeerJS Cloud dapat memperlihatkan alamat IP ke teman sesi. Bagikan kode sesi hanya kepada teman tepercaya. Cadangan koleksi disimpan sebagai file JSON di lokasi pilihanmu.": "Duo sessions temporarily store session codes, track IDs, titles, artists, positions and playback status on Alun servers. If the server is unavailable, direct connections through PeerJS Cloud can reveal your IP address to your listening partner. Only share your code with a trusted friend. Library backups are saved as JSON files in the location you choose.",
  "Musik dan hak cipta": "Music and copyright",
  "Gunakan Alun untuk konten yang boleh kamu akses dan ikuti ketentuan masing-masing penyedia. Mengunduh aplikasi tidak memberi hak untuk menyalin atau menyebarkan rekaman, gambar, atau lirik.": "Only use Alun for content you may access. Follow each provider’s terms. Downloading the app does not grant rights to copy or distribute recordings, artwork, or lyrics.",
  "Ketersediaan lagu": "Track availability",
  "Spotify menyediakan data katalog dan peringkat. Audio dapat berasal dari sumber lain sehingga versi lagu bisa berbeda. Integrasi Android dengan YouTube bersifat tidak resmi dan dapat berhenti berfungsi.": "Spotify supplies catalog data and rankings. Audio may come from other sources, so track versions can differ. The Android integration with YouTube is unofficial and may stop working.",
  "APK ini ditandatangani dengan kunci debug. Periksa berkas melalui Detail file dan verifikasi di bagian Cara pasang. Cadangkan koleksi sebelum mengganti perangkat atau memasang ulang aplikasi.": "This APK uses a debug signing key. Check the file under File details and verification in the Install section. Back up your library before switching devices or reinstalling.",
  "Pratinjau Alun": "Alun preview",
  "Tampilkan Beranda di depan": "Bring home screen forward",
  "Beranda Alun dengan tangga lagu Spotify Indonesia": "Alun home with Spotify Indonesia charts",
  "Tampilkan pemutar di depan": "Bring player forward",
  "Pemutar Alun menampilkan lagu Backburner": "Alun playing Backburner",
  "Putar demo": "Play demo",
  "Jeda demo": "Pause demo",
  "Awal bagian": "Start of loop",
  "Akhir bagian": "End of loop",
  "Mix durasi 15 menit": "15-minute mix",
  "Alun, kembali ke atas": "Alun, back to top",
  "Tutup": "Close",
  "Lihat pemutar": "Show player",
  "Lagu penuh": "Full track",
  "Demo belum bisa diputar. Coba lagi.": "Could not play the demo. Try again.",
  "SHA-256 tersalin": "SHA-256 copied",
  "Pilih Salin di perangkatmu": "Choose Copy on your device"
};
const originals=new Map(Object.entries(translations).map(([key,value])=>[value,key]));
let downloadCount=0;
let english=true;
try{english=localStorage.getItem('alun-site-language')!=='id'}catch{}
function tr(text){
  const key=text.trim();
  const value=english?translations[key]:originals.get(key);
  return value?text.replace(key,value):text;
}
function renderLanguage(){
  document.documentElement.lang=english?'en':'id';
  const toggle=$('#locale');
  toggle.textContent=english?'ID':'EN';
  toggle.lang=english?'id':'en';
  toggle.setAttribute('aria-label',english?'Ganti ke Bahasa Indonesia':'Switch to English');
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
    const node=walk.currentNode;
    if(node.parentElement.closest('script,svg,code,#locale'))continue;
    node.data=tr(node.data);
  }
  for(const el of document.querySelectorAll('[aria-label],img[alt]')){
    const attr=el.hasAttribute('aria-label')?'aria-label':'alt';
    el.setAttribute(attr,tr(el.getAttribute(attr)));
  }
}
$('#locale').onclick=()=>{
  english=!english;
  try{
    localStorage.setItem('alun-site-language',english?'en':'id');
    localStorage.setItem('alun-language',english?'en':'id');
  }catch{}
  renderLanguage();
  renderCount();
  update();
};
renderLanguage();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function menu(open){
  $('#menu').setAttribute('aria-expanded',open);
  $('#nav').classList.toggle('open',open);
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);$('#menu').focus()}});

for(const card of document.querySelectorAll('.choices details')){
  card.addEventListener('toggle',()=>{
    if(!card.open)return;
    for(const other of document.querySelectorAll('.choices details'))if(other!==card)other.open=false;
    const photo=card.dataset.photo;
    $('.sample').classList.toggle('full',['player','home'].includes(photo));
    const preview=$('#featureImage');
    preview.src='/download/'+photo+'.png';
    if(!motion.matches)preview.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    $('#featureImage').alt=card.querySelector('summary').textContent;
  });
}

const song=$('#song'),wave=$('#wave'),a=$('#start input'),b=$('#end input');
const data=[81,61,46,34,27,28,23,26,65,34,22,12,67,69,54,36,26,28,24,20,62,44,31,20,7,96,61,53,43,35,34,27,26,66,36,25,13,62,69,51,40,30,26,24,22,54,42,28,18,7,83,63,50,37,28,28,24,26,65,34,23,13,63,67,51,35,25,26,22,20,60,41,31,23,7,85,61,44,33,26,28,23,24,67,36,23,13,80,69,54,50,36,36,30,22,60,43,31,19,8];
const bars=data.map(height=>{
  const bar=document.createElement('i');
  bar.style.height=height+'%';
  $('#bars').append(bar);
  return bar;
});
let loop=true,tick;
function progress(){
  if(loop&&!song.paused&&song.currentTime>=+b.value)song.currentTime=+a.value;
  $('#needle').style.left=Math.min(song.currentTime*5,100)+'%';
  if(!song.paused)tick=requestAnimationFrame(progress);
}
function update(){
  wave.style.setProperty('--a',a.value*5+'%');wave.style.setProperty('--b',b.value*5+'%');
  $('#range').textContent=loop?a.value+' – '+b.value+(english?' seconds':' detik'):tr('Lagu penuh');
  for(const [i,bar] of bars.entries())bar.classList.toggle('active',!loop||(i/data.length*20>=+a.value&&i/data.length*20<+b.value));
  if(song.readyState&&loop&&(song.currentTime<+a.value||song.currentTime>=+b.value))song.currentTime=+a.value;
  $('#repeat').setAttribute('aria-pressed',loop);
  $('#section').hidden=!loop;
  $('#needle').style.left=song.currentTime*5+'%';
}
function adjust(input){
  const gap=Math.max(1,Math.ceil(44/wave.clientWidth*200)/10);
  if(input===a)a.value=Math.min(+a.value,+b.value-gap);
  else b.value=Math.max(+b.value,+a.value+gap);
  loop=true;update();
}
for(const input of [a,b]){
  const handle=input.parentElement;
  input.oninput=()=>adjust(input);
  handle.onpointerdown=e=>{
    e.preventDefault();input.focus({preventScroll:true});
    handle.setPointerCapture(e.pointerId);
  };
  handle.onpointermove=e=>{
    if(!handle.hasPointerCapture(e.pointerId))return;
    const rect=wave.getBoundingClientRect();
    input.value=20*(e.clientX-rect.left)/rect.width;
    adjust(input);
  };
}
$('#reset').onclick=()=>{a.value=2.5;b.value=12.5;loop=true;song.currentTime=2.5;update()};
$('#repeat').onclick=()=>{loop=!loop;update()};
$('#listen').onclick=async()=>{
  if(!song.paused)return song.pause();
  $('#error').textContent='';
  const btn=$('#listen');
  btn.disabled=true;
  try{
    if(!song.src){
      const file=await fetch(song.dataset.src);
      if(!file.ok)throw Error();
      song.src=URL.createObjectURL(await file.blob());
    }
    if(loop&&(song.currentTime<+a.value||song.currentTime>=+b.value))song.currentTime=+a.value;
    record.pause();
    await song.play();
  }catch{$('#error').textContent='Demo belum bisa diputar. Coba lagi.'}
  finally{btn.disabled=false}
};
song.addEventListener('loadedmetadata',update);
function playback(){
  $('#listen use').setAttribute('href',song.paused?'#play':'#pause');
  $('#listen').setAttribute('aria-label',tr(song.paused?'Putar demo':'Jeda demo'));
  cancelAnimationFrame(tick);progress();
}
song.addEventListener('play',playback);song.addEventListener('pause',playback);
song.addEventListener('ended',()=>{if(loop){song.currentTime=+a.value;song.play().catch(playback)}});
update();

for(const link of document.querySelectorAll('[data-panel]')){
  link.onclick=()=>document.getElementById(link.dataset.panel).showModal();
}
$('#salin').onclick=async function(){
  try{
    await navigator.clipboard.writeText($('#checksum').textContent);
    this.textContent=tr('SHA-256 tersalin');
  }catch{
    window.getSelection().selectAllChildren($('#checksum'));
    this.textContent=tr('Pilih Salin di perangkatmu');
  }
};

function renderCount(){
  const node=$('#downloads');
  node.hidden=!(downloadCount>0);
  node.textContent=downloadCount.toLocaleString(english?'en-US':'id-ID')+
    (english?(downloadCount===1?' APK download':' APK downloads'):' unduhan APK')+' · GitHub';
}
// Keep direct local links if GitHub is unavailable or publication is pending.
fetch('/api/downloads').then(r=>r.json()).then(({total,files})=>{
  for(const a of document.querySelectorAll('a[download][href$=".apk"]')){
    const name=a.pathname.split('/').pop();
    const url=files[name];
    if(url?.startsWith('https://github.com/S4annn/alun/releases/download/')&&url.endsWith('/'+name))a.href=url;
  }
  if(Number.isSafeInteger(total)){downloadCount=total;renderCount()}
}).catch(()=>{});

// The landing player shares audio focus with the loop sampler below.
const localRecords=[
  ['Embun Pagi','embun-pagi','senja',114],
  ['Lampu Kota','lampu-kota','kota-tanpa-tidur',79],
  ['Kopi Kedua','kopi-kedua','teras-sore',93],
  ['Lantai Dansa','lantai-dansa','getar-lantai',81],
  ['Pelog Senja','pelog-senja','gending-elektronik',93],
  ['Detak 8-bit','detak-8bit','level-satu',71]
];
let records=localRecords,viralRecords,deckRequest=0;
const previews=new Map();
async function catalog(kind,id){
  const response=await fetch('/api/spotify?kind='+kind+'&q='+encodeURIComponent(id),{signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error();
  return (await response.json()).items;
}
function preview(id){
  if(!previews.has(id))previews.set(id,catalog('track',id).then(items=>{
    const url=new URL(items[0].preview);
    if(url.origin!=='https://p.scdn.co')throw Error();
    return url.href;
  }).catch(error=>{previews.delete(id);throw error}));
  return previews.get(id);
}
async function chooseDeck(viral){
  const request=++deckRequest;
  const notice=$('.notice');
  notice.textContent='';
  if(viral&&!viralRecords){
    notice.textContent=tr('Memuat lagu viral…');
    try{
      const items=await catalog('playlist','1csc5cFLf4k7BXQivOu0dX');
      if(request!==deckRequest)return;
      const tracks=items.filter(t=>t.kind==='track'&&/^[a-zA-Z0-9]{22}$/.test(t.id)&&
        /^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(t.image));
      if(tracks.length<5)throw Error();
      viralRecords=tracks.slice(0,12).map(t=>[t.name,t.id,t.image,30,t.artist]);
    }catch{
      if(request===deckRequest)notice.textContent=tr('Lagu viral belum tersedia. Coba lagi.');
      return;
    }
  }
  const next=viral?viralRecords:localRecords;
  if(records===next)return;
  $('#originalMode').setAttribute('aria-pressed',String(!viral));
  $('#viralMode').setAttribute('aria-pressed',String(viral));
  records=next;
  side=0;
  buildSleeves();
  changeRecord(0);
}
$('#originalMode').onclick=()=>chooseDeck(false);
$('#viralMode').onclick=()=>chooseDeck(true);
const record=$('#record'), seek=$('#seek');
let side=0;
function stamp(sec){
  return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
}
function syncTime(){
  const total=Number.isFinite(record.duration)?record.duration:records[side][3];
  seek.max=total;
  seek.value=record.currentTime;
  seek.style.setProperty('--played',100*record.currentTime/total+'%');
  $('#elapsed').textContent=stamp(record.currentTime);
  $('#length').textContent=records!==localRecords&&!Number.isFinite(record.duration)?'–:––':stamp(total);
}
function spin(){
  const playing=!record.paused;
  $('.turntable').classList.toggle('playing',playing);
  $('#spin use').setAttribute('href',playing?'#pause':'#play');
  $('#spin').setAttribute('aria-label',tr(playing?'Jeda lagu':'Putar lagu'));
}
async function playRecord(){
  song.pause();
  $('.notice').textContent='';
  if(record.error)record.load();
  try{await record.play()}
  catch(err){
    if(err.name!=='AbortError')$('.notice').textContent=tr('Gagal memutar lagu. Coba lagi.');
    spin();
  }
}
// Keep each sleeve attached to its song while moving it around the player.
let sleeves;
function artwork(art){return records===localRecords?'/art/'+art+'.jpg':art}
function buildSleeves(){
  $('.shelf').replaceChildren();
  sleeves=records.map(([name,,art],index)=>{
  const button=document.createElement('button');
  button.className='album';
  button.setAttribute('aria-label',name);
  button.innerHTML='<img alt=""><span></span>';
  button.querySelector('img').src=artwork(art);
  button.querySelector('span').textContent=name;
  button.onclick=()=>changeRecord(index-side);
  $('.shelf').append(button);
  return button;
});
}
buildSleeves();
function arrangeSleeves(){
  sleeves.forEach((button,index)=>{
    const slot=(index-side+records.length+2)%records.length-2;
    button.dataset.slot=slot;
    button.inert=slot===0||slot>2;
    button.tabIndex=button.inert?-1:0;
  });
}
for(let i=0;i<32;i++){
  const line=document.createElementNS('http://www.w3.org/2000/svg','path');
  line.setAttribute('d','M-30 '+(90+i*6)+' C260 '+(780-i*13)+' 520 '+(-260+i*16)+' 730 240 S1150 '+(620-i*14)+' 1430 '+(90+i*6));
  $('.soundlines').append(line);
}
let selection=0;
async function changeRecord(delta){
  const current=++selection;
  const resume=!record.paused||record.ended;
  side=(side+delta+records.length)%records.length;
  const [title,file,cover]=records[side];
  const image=artwork(cover);
  const viral=records!==localRecords;
  $('#performer').textContent=viral?records[side][4]:'Alun Originals';
  $('#clip').hidden=!viral;
  if(viral)$('#clip').href='https://open.spotify.com/track/'+file;
  $('#title').textContent=title;
  arrangeSleeves();
  $('.cover img').src=image;
  $('.hero').style.setProperty('--art','url("'+image+'")');
  $('.notice').textContent='';
  record.pause();
  record.preload=viral?'metadata':'none';
  record.removeAttribute('src');
  record.load();
  spin();
  seek.disabled=$('#spin').disabled=viral;
  syncTime();
  if(delta&&!motion.matches) $('.cover').animate([{opacity:.6,transform:'translateX(-4%)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
  if(viral){
    try{
      const url=await preview(file);
      if(current!==selection)return;
      record.src=url;
    }catch{
      if(current===selection)$('.notice').textContent=tr('Cuplikan tidak tersedia. Pilih lagu lain.');
      return;
    }
  }else record.src='/audio/'+file+'.mp3';
  seek.disabled=$('#spin').disabled=false;
  if(resume)playRecord();
}
$('#spin').onclick=()=>record.paused?playRecord():record.pause();
$('#prev').onclick=()=>changeRecord(-1);
$('#swap').onclick=()=>changeRecord(1);
seek.oninput=()=>{record.currentTime=Number(seek.value);syncTime()};
record.onloadedmetadata=record.ontimeupdate=syncTime;
record.onplay=record.onpause=spin;
record.onended=()=>changeRecord(1);
changeRecord(0);

const coverSurface=$('.cover');
let swipeStart;
coverSurface.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  swipeStart=e.clientX;
  coverSurface.setPointerCapture(e.pointerId);
};
coverSurface.onpointercancel=()=>{swipeStart=null};
coverSurface.onpointerup=e=>{
  if(!e.isPrimary||swipeStart==null)return;
  const distance=e.clientX-swipeStart;
  swipeStart=null;
  if(Math.abs(distance)>42)changeRecord(distance<0?1:-1);
};
