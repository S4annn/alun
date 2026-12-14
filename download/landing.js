const $=selector=>document.querySelector(selector);
const translations={
  "ListenBrainz hanya menerima judul, artis, dan waktu putar jika kamu menghubungkannya. Riwayat tersebut bisa terlihat publik. Saat layanan diaktifkan, ruang online meneruskan metadata dan posisi lagu melalui server. Impor akun dan cadangan Drive memerlukan izin terpisah.": "ListenBrainz receives titles, artists and listening times only if you connect it. Those listens may be public. When configured, online rooms relay song metadata and playback position through a server. Account imports and Drive backups require separate permissions.",
  "Sinkronisasi manual menggabungkan favorit dan playlist dengan akun terhubung. Cast mengirim judul dan alamat rekaman Alun Originals ke penerima. Salinan musik dari Files tetap di perangkat.": "Manual sync merges likes and playlists with your connected account. Cast sends the title and URL of an Alun Originals recording to the receiver. Audio copied from Files stays on your device.",
  "Apa yang bisa diunduh?": "What can I download?",
  "Di Android, pilih ••• lalu Unduh pada lagu yang tersedia. Buka Koleksi → Unduhan untuk memutarnya tanpa internet. Di web, unduhan terbatas pada 10 Alun Originals. Impor playlist hanya menyimpan daftar lagu.": "On Android, choose ••• then Download on an available track. Open Library → Downloads to play offline. Web downloads are limited to 10 Alun Originals. Playlist imports only save the track list.",
  "Lewati navigasi": "Skip navigation",
  "Fitur": "Features",
  "Cara pasang": "Install",
  "Tentang": "About",
  "Buka web": "Open web",
  "Musikmu,": "Your music,",
  "ritmemu.": "your rhythm.",
  "Susun mix, ikuti lirik, dan dengarkan lagu bareng teman tanpa perlu akun.": "Build a mix, follow the lyrics, and listen with friends. No account required.",
  "Unduh APK": "Download APK",
  "16,3 MB": "16.3 MB",
  "Versi uji": "Test build",
  "Lihat Beranda": "Show home",
  "01   /   DEMO INTERAKTIF": "01  /  INTERACTIVE DEMO",
  "Bagian favorit?": "Favorite part?",
  "Putar lagi.": "Play it again.",
  "Geser titik A dan B untuk memilih potongan musik. Tekan putar dan dengarkan bagian itu berulang.": "Move A and B to select a passage. Press play to hear it on repeat.",
  "Ulang A–B": "Loop A–B",
  "Atur ulang": "Reset",
  "02   /   FITUR ALUN": "02  /  FEATURES",
  "Di balik": "Behind the",
  "layar.": "screen.",
  "Mix durasi": "Timed mix",
  "Waktu perjalananmu 15 menit? Pilih sumber dan durasinya. Alun menyusun lagu utuh yang paling mendekati target. Simpan hasilnya sebagai playlist.": "Taking a 15-minute ride? Pick a source and duration. Alun finds whole songs that fit your time. Save the mix as a playlist.",
  "Beranda pilihanmu": "Your home screen",
  "Pilih bagian yang tampil paling atas, telusuri Spotify Top 50 dari enam wilayah, dan simpan album atau playlist favorit di Koleksi.": "Choose what comes first, browse Spotify Top 50 across six regions, and save albums or playlists to your library.",
  "Lirik yang mengikuti lagu": "Synced lyrics",
  "Buka mode Fokus Lirik untuk memperbesar teks. Kalau waktunya kurang pas, atur kapan baris lirik muncul untuk setiap lagu yang mendukungnya.": "Open Lyrics Focus for larger text. Adjust the timing for each track with synced lyrics.",
  "Pengulangan A–B": "A–B loop",
  "Tandai bagian yang ingin kamu latih dari menu lagu. Di Android, musik bisa mengulang bagian itu saat Alun berjalan di latar belakang.": "Mark the section you want to practice in the track menu. On Android, the loop keeps playing in the background.",
  "Dengar berdua": "Listen together",
  "Tukar kode dengan teman tepercaya. Coba jaringan berbeda jika koneksi langsung tersedia, atau gunakan Wi-Fi yang sama. Biarkan Alun terbuka di kedua perangkat dan pastikan keduanya terhubung ke internet.": "Exchange codes with a trusted friend. Try different networks if a direct connection is possible, or use the same Wi-Fi. Keep Alun open and both devices online.",
  "Pasang": "Install",
  "Bagaimana cara memasangnya?": "How do I install it?",
  "Unduh dan buka Alun-1.6.0.apk. Jika diminta, izinkan pemasangan dari browser yang kamu gunakan. Pilih Pasang atau Perbarui. Izin pemasangan bisa dimatikan kembali setelah selesai.": "Download and open Alun-1.6.0.apk. If prompted, allow installs from your browser. Choose Install or Update. You can turn that permission off afterwards.",
  "Bagaimana dengan playlist lama?": "What happens to my playlists?",
  "Perbarui langsung tanpa menghapus Alun. Untuk cadangan, buka Pengaturan, lalu pilih Ekspor playlist dan favorit. Data tamu disimpan di perangkat.": "Update without uninstalling Alun. For a backup, open Settings and export your playlists and favorites. Guest data stays on your device.",
  "Dari mana musiknya?": "Where does the music come from?",
  "Spotify menyediakan peringkat dan informasi katalog. Pemutar Android mencocokkan lagu dengan sumber audio yang tersedia. Versi lagu dapat berbeda. Alun adalah aplikasi independen dan memerlukan koneksi internet.": "Spotify provides charts and catalog information. The Android player matches tracks to available sources, so versions may differ. Alun is independent and needs an internet connection.",
  "Detail file dan verifikasi": "File details and verification",
  "Alun 1.6.0 · APK debug · id.alun.player · 16.304.457 byte": "Alun 1.6.0 · Debug APK · id.alun.player · 16,304,457 bytes",
  "Salin SHA-256": "Copy SHA-256",
  "Satu lagu": "One more",
  "lagi?": "song?",
  "Alun adalah pemutar musik independen untuk Android dan web. Mulai dengan nama panggilan, tanpa perlu daftar.": "Alun is an independent music player for Android and the web. Start with a nickname. No sign-up required.",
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
  "Dengar berdua memakai Google STUN untuk mencari koneksi langsung. Kode sesi dapat memuat alamat IP. Bagikan kode sesi hanya kepada teman tepercaya. Cadangan koleksi disimpan sebagai file JSON di lokasi pilihanmu.": "Listen together uses Google STUN to find a direct connection. Session codes can contain your IP address. Share them only with a trusted friend. Library backups are saved as JSON files in the location you choose.",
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
  "Gulir ke demo": "Scroll to demo",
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

function swap(){
  const stage=$('.stage');
  if(stage.classList.contains('turning'))return;
  stage.classList.add('turning');
  setTimeout(()=>{
    for(const phone of document.querySelectorAll('.phone')){
      const front=phone.classList.toggle('front');
      phone.classList.toggle('back',!front);
      phone.setAttribute('aria-pressed',front);
    }
    $('#swap span').textContent=tr($('.front').dataset.screen==='player'?'Lihat Beranda':'Lihat pemutar');
    stage.classList.remove('turning');
  },motion.matches?0:330);
}
for(const button of document.querySelectorAll('.phone,#swap'))button.onclick=swap;
for(const card of document.querySelectorAll('.choices details')){
  card.addEventListener('toggle',()=>{
    if(!card.open)return;
    for(const other of document.querySelectorAll('.choices details'))if(other!==card)other.open=false;
    const photo=card.dataset.photo;
    $('.sample').classList.toggle('full',['player','home'].includes(photo));
    $('#featureImage').src='/download/'+photo+'.png';
    $('#featureImage').alt=card.querySelector('summary').textContent;
  });
}

// Sample the curves at fixed intervals, then interpolate between samples.
const ribbon=$('#ribbon'),ctx=ribbon.getContext('2d');
let width,height,fade,stars,frame=0,elapsed=0,last=null,inView=false;
function sizeRibbon(){
  width=ribbon.clientWidth;height=ribbon.clientHeight;
  const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2600000/(width*height)));
  ribbon.width=Math.round(width*ratio);ribbon.height=Math.round(height*ratio);
  ctx.scale(ratio,ratio);
  fade=ctx.createLinearGradient(0,0,width,0);
  for(const [x,color] of [[0,'#f991a4'],[.14,'#8f284b'],[.32,'#b52e58'],[.54,'#ff819b'],[.67,'#ffd5aa'],[.83,'#ff5669'],[1,'#ff97d3']])fade.addColorStop(x,color);
  let seed=731;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  stars=Array.from({length:Math.ceil(width*.23)},()=>({
    x:rand()*width,y:rand()*height,phase:rand()*6.28,r:.35+rand(),speed:.25+rand()*.45
  })).filter(p=>!(p.x<width*.47&&p.y<height*.64)&&!(width<=800&&p.y<height*.46));
  drawRibbon(elapsed);
}
function drawRibbon(time){
  const small=width<=800,lines=small?30:44,steps=48;
  ctx.clearRect(0,0,width,height);
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=fade;
  for(let group=0;group<2;group++){
    const sway=Math.sin(time*.55+group*2)*.65;
    for(let i=0;i<=lines;i++){
      const v=i/lines;
      ctx.beginPath();
      let px,py;
      for(let j=-1;j<=steps+1;j++){
        const t=j/steps,x=t*width;
        const y=group===0?
          .15*Math.cos(t*6.7-1.17+v*.68+sway)+.085*Math.sin(12*t+v*2.25-time*.65)+.14*(v-.5):
          .124*Math.sin(8.3*t-.8+v*1.45-sway)+.18*(v-.36)*Math.cos(t*9.2+time*.48)+.06;
        const pos=height*(small ? .73+y*.58:.58+y+.148*(1-Math.min(1,t*1.6)));
        if(j===-1)ctx.moveTo(x,pos);
        else ctx.quadraticCurveTo(px,py,(x+px)/2,(pos+py)/2);
        px=x;py=pos;
      }
      ctx.globalAlpha=(group ? .29:.46)*(.22+.78*v*v);
      ctx.lineWidth=.8;ctx.stroke();
      if(i===lines){
        ctx.lineWidth=7;ctx.globalAlpha=.055;ctx.stroke();
        ctx.lineWidth=1.5;ctx.globalAlpha=.38;ctx.stroke();
      }
    }
  }
  ctx.fillStyle='#ffc2b7';
  for(const p of stars){
    const a=p.phase+time*p.speed;
    ctx.globalAlpha=.3+.23*Math.sin(a);
    ctx.beginPath();ctx.arc(p.x+9*Math.cos(a),p.y+15*Math.sin(a),p.r,0,Math.PI*2);ctx.fill();
  }
}
function animateRibbon(now){
  if(last===null)last=now;
  if(now-last>=1000/30-1){
    elapsed+=Math.min(now-last,80)/1000;
    last=now;
    drawRibbon(elapsed);
  }
  frame=requestAnimationFrame(animateRibbon);
}
function updateRibbon(){
  cancelAnimationFrame(frame);
  last=null;
  if(motion.matches)drawRibbon(0);
  else if(inView&&!document.hidden)frame=requestAnimationFrame(animateRibbon);
}
const hero=$('.hero');
hero.addEventListener('pointermove',event=>{
  if(motion.matches||event.pointerType!=='mouse')return;
  const rect=hero.getBoundingClientRect();
  $('.stage').style.transform='translate('+((event.clientX-rect.left)/rect.width-.5)*18+'px,'+((event.clientY-rect.top)/rect.height-.5)*14+'px)';
});
hero.addEventListener('pointerleave',()=>$('.stage').style.transform='');
if(ctx){
  new ResizeObserver(()=>{
    if(width!==ribbon.clientWidth||height!==ribbon.clientHeight)sizeRibbon();
  }).observe(ribbon);
  sizeRibbon();
  motion.addEventListener('change',updateRibbon);
  document.addEventListener('visibilitychange',updateRibbon);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    updateRibbon();
  }).observe(ribbon);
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
