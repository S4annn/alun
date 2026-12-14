{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtLong=s=>{s=Math.round(s);const m=Math.floor(s/60),d=s%60;return m?`${m} mnt ${d} dtk`:`${d} dtk`};
const profile=profiles.active;
const store=profile.store;
const el=$('#audio'),view=$('#view'),main=$('#main');
el.crossOrigin='anonymous';
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
let reduce=systemMotion.matches;
const prefs=store.get('display110',{});
const homeParts={hero:'Sorotan album',charts:'Spotify Top 50',custom:'Dibuat untukmu',community:'Playlist Spotify',albums:'Pilihan album',global:'Tangga lagu kedua',moods:'Suasana',artists:'Artis',videos:'Putar cepat',recent:'Putar lagi'};
function applyDisplay(){
  const root=document.documentElement;
  reduce=systemMotion.matches||!!prefs.still;
  for(const flag of ['solid','square','systemFont','quiet','squareVideo','remaining','large','hideVolume','hidePreview','hideSource','blurLyrics','motionArt','wideCover','stats','partyShortcut'])root.classList.toggle(flag,!!prefs[flag]);
  root.classList.toggle('fast',!!prefs.fast);root.classList.toggle('motionArt',!!prefs.motionArt||!!prefs.fast);root.classList.toggle('still',reduce);root.dataset.visual=prefs.visual||'default';
}
systemMotion.addEventListener('change',applyDisplay);
applyDisplay();

const playable=id=>!!(TR[id]?.yt||TR[id]?.original||TR[id]?.personal);
// Keep one visible IFrame player mounted while Alun changes views.
class EmbeddedDeck extends EventTarget{
  paused=true;ended=false;src='';duration=0;position=0;level=1;silent=false;rate=1;
  buffered={length:0};
  emit(type){this.dispatchEvent(new Event(type))}
  get currentTime(){return this.ready?this.player.getCurrentTime()||0:this.position}
  set currentTime(v){
    this.position=v;
    this.emit('seeking');
    if(this.ready){
      this.player.seekTo(v,true);
      if(this.paused)setTimeout(()=>{if(this.ready&&this.paused)this.tick()},300);
    }
  }
  get playbackRate(){return this.rate}
  set playbackRate(v){this.rate=v;if(this.ready)this.player.setPlaybackRate(v)}
  get volume(){return this.level}
  set volume(v){this.level=v;if(this.ready)this.player.setVolume(v*100)}
  get muted(){return this.silent}
  set muted(v){this.silent=v;if(this.ready)this.player[v?'mute':'unMute']()}
  pause(){this.requested=false;if(this.ready)this.player.pauseVideo()}
  async play(){
    this.requested=true;
    if(this.ready)this.player.playVideo();
    else if(!this.player)this.mount();
  }
  load(id,at,autoplay=true){
    this.autoplay=autoplay;this.src=id;this.position=at;this.duration=0;this.error=null;
    this.ended=false;this.paused=true;this.requested=true;
    clearInterval(this.clock);
    $('#videoStage').hidden=false;
    if(this.ready)this.start();
    else if(!this.player)this.mount();
  }
  start(){
    const cue={videoId:this.src,startSeconds:this.position};
    if(this.autoplay)this.player.loadVideoById(cue);
    else this.player.cueVideoById(cue);
    this.volume=this.level;this.muted=this.silent;
  }
  mount(){
    if(window.YT?.Player){
      clearTimeout(this.timeout);
      this.player=new window.YT.Player('videoHost',{
        width:'100%',height:'100%',
        playerVars:{playsinline:1,origin:location.origin,controls:0},
        events:{
          onReady:()=>{clearTimeout(this.timeout);this.ready=true;if(this.requested)this.start()},
          onStateChange:e=>this.change(e.data),
          onError:e=>this.fail(e.data),
          onAutoplayBlocked:()=>{this.paused=true;setLoading(false);updatePlay()}
        }
      });
      this.timeout=setTimeout(()=>this.fail(0),15000);
    }else if(!this.script){
      window.onYouTubeIframeAPIReady=()=>{if(!this.player)this.mount()};
      this.script=document.createElement('script');
      this.script.src='https://www.youtube.com/iframe_api';
      this.script.onerror=()=>this.fail(0);
      document.head.append(this.script);
      this.timeout=setTimeout(()=>this.fail(0),15000);
    }
  }
  fail(code){
    clearTimeout(this.timeout);clearInterval(this.clock);
    if(!this.ready){
      this.script?.remove();this.script=null;
      this.player?.destroy();this.player=null;
      $('#videoFrame').innerHTML='<div id="videoHost"></div>';
      $('#videoStage').hidden=true;
    }
    this.error={code};this.paused=true;this.requested=false;
    setLoading(false);updatePlay();
    toast([101,150,100].includes(code)?'Lagu ini tidak bisa diputar di Alun.':'Pemutar YouTube gagal dimuat. Tekan putar untuk mencoba lagi.');
  }
  tick(){
    const duration=this.player.getDuration();
    if(duration&&duration!==this.duration){this.duration=duration;this.emit('loadedmetadata')}
    const end=this.player.getVideoLoadedFraction()*duration;
    this.buffered={length:1,start:()=>0,end:()=>end};
    this.emit('progress');this.emit('timeupdate');
  }
  change(state){
    if(!this.ready||audio!==this)return;
    const videoId=this.player.getVideoData()?.video_id;
    if(videoId&&videoId!==this.src)return;
    if(state===3){this.emit('waiting');return}
    if(state===-1||state===5){setLoading(false);return}
    clearInterval(this.clock);
    this.ended=state===0;this.paused=state!==1;
    this.tick();setLoading(false);
    if(state===1){
      this.error=null;this.requested=true;this.playbackRate=S.speed;
      this.emit('play');this.emit('playing');
      this.clock=setInterval(()=>this.tick(),350);
    }else if(state===2)this.emit('pause');
    else if(this.ended){updatePlay();this.emit('ended')}
  }
}
const android=window.Capacitor?.getPlatform?.()==='android';
const nativeAudio=android?window.Capacitor.Plugins.AlunAudio:null;
const apiHost=android?'https://alun-music.vercel.app':'';

// Media3 owns the queue so it can continue while the WebView is suspended.
class AndroidDeck extends EventTarget{
  src='';paused=true;ended=false;duration=0;pos=0;level=1;silent=false;rate=1;
  buffered={length:0};revision=0;queueKey='';
  emit(type){this.dispatchEvent(new Event(type))}
  get currentTime(){return this.pos}
  set currentTime(v){this.pos=v;this.emit('seeking');this.send('seek',v*1000)}
  get playbackRate(){return this.rate}
  set playbackRate(v){this.rate=v;this.send('speed',v)}
  get volume(){return this.level}
  set volume(v){this.level=v;this.send('volume',this.silent?0:v)}
  get muted(){return this.silent}
  set muted(v){this.silent=v;this.volume=this.level}
  async send(action,value,extra={}){
    if(!this.src)return;
    try{await nativeAudio.command({action,value,...extra})}
    catch{this.fail()}
  }
  pause(){return this.send('pause')}
  play(){return this.send('play')}
  fail(code=0){
    if(this.error)return;
    this.error=true;this.paused=true;clearInterval(this.clock);
    setLoading(false);updatePlay();
    const reason=code>=2000&&code<3000
      ?label('Audio gagal dimuat. Periksa koneksi lalu coba lagi.','Audio could not load. Check your connection and retry.')
      :label('Pemutar audio bermasalah. Ketuk putar untuk mencoba lagi.','Playback failed. Tap play to retry.');
    toast(reason+(code?' ('+code+')':''));
  }
  async load(id,at,autoplay=true){
    this.prepared=false;this.src=id;this.pos=at;this.paused=true;this.ended=false;this.duration=0;this.error=false;
    this.queueKey='';
    await this.syncQueue(autoplay);
    if(this.src!==id)return;
    this.playbackRate=S.speed;
    applyEqualizer();
    clearInterval(this.clock);
    if(!this.error){
      this.poll();
      this.clock=setInterval(()=>this.poll(),300);
    }
  }
  async reconnect(){
    try{
      const state=await nativeAudio.status();
      if(this.src)return;
      if(state.timerEnd>Date.now()){
        S.sleepEnd=state.timerEnd;S.sleepOpt=state.timerMode;updateSleep();
      }
      if(!state.vid||state.ended||state.error||TR[S.queue[state.index]]?.vid!==state.vid){
        if(cur()?.vid&&!cur().personal&&!cur().audioUrl&&!downloaded.has(cur().vid))await nativeAudio.command({action:'warm',vid:cur().vid});
        return;
      }
      this.src=state.vid;this.queueKey=JSON.stringify(S.queue);
      await this.poll();
      this.clock=setInterval(()=>this.poll(),400);
    }catch{}
  }
  async syncQueue(autoplay=true){
    if(!this.src||this.src!==cur()?.vid)return;
    const queue=S.sleepAtEnd?S.queue.slice(0,S.qi+1):S.queue;
    const key=JSON.stringify(queue);
    if(key===this.queueKey)return;
    const tracks=queue.map(id=>{
      const t=TR[id];
      return {vid:t.vid,title:t.title,artist:AR[t.artist].name,audioUrl:t.audioUrl};
    });
    const action=this.queueKey?'edit':'load';
    this.queueKey=key;
    this.revision++;
    await this.send(action,this.pos*1000,{tracks,index:S.qi,autoplay});
    this.send('repeat',0,{mode:S.sleepAtEnd?'off':S.repeat});
  }
  async poll(){
    if(this.pending||document.hidden)return;
    const rev=this.revision;
    this.pending=true;
    try{
      const s=await nativeAudio.status();
      if(rev!==this.revision||!s.vid)return;
      if(s.error){
        if(TR[S.queue[s.index]]?.vid===s.vid)this.fail(s.errorCode);
        return;
      }
      if(this.equalizer!==s.equalizer){
        this.equalizer=s.equalizer;
        if($('#dlgSound').open)renderEqualizer();
      }
      if(TR[S.queue[s.index]]?.vid!==s.vid)return;
      if(s.index!==S.qi){
        S.qi=s.index;this.src=s.vid;this.duration=0;this.paused=true;
        if(party?.connected&&party.sync&&party.host&&s.playWhenReady&&!cur()?.personal){
          this.pause();
          prepareStart(party,s.vid,s.position/1000);
        }
        resetListening();renderNow();if(onHash('#putar'))route();
      }
      this.prepared=s.ready;
      if(!seeking)this.pos=s.position/1000;
      if(s.duration&&this.duration!==s.duration/1000){
        this.duration=s.duration/1000;this.emit('loadedmetadata');
      }
      this.buffered={length:1,start:()=>0,end:()=>s.buffered/1000};
      setLoading(s.loading);if(prefs.stats&&s.format)$('#audioMeta').textContent=s.format;
      if(!s.loading&&this.paused===s.playing){
        this.paused=!s.playing;
        this.emit(s.playing?'play':'pause');
        if(s.playing)this.emit('playing');
      }
      const finished=s.ended&&!this.ended&&!S.sleepAtEnd;
      if(s.ended&&!this.ended&&S.sleepAtEnd){
        S.sleepAtEnd=false;S.sleepOpt='off';updateSleep();
        toast('Timer tidur selesai, musik dijeda');
      }
      this.ended=s.ended;
      if(finished)next(true);
      this.emit('progress');this.emit('timeupdate');
    }catch{this.fail()}finally{this.pending=false}
  }
}
const deviceDeck=android?new AndroidDeck():null;

const embedded=!['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const videoDeck=new EmbeddedDeck();
let audio=deviceDeck||(embedded?videoDeck:el);
function chooseDeck(track){
  if(android)return;
  const nextDeck=embedded&&!track.audioUrl?videoDeck:audio===deckB?deckB:el;
  if(nextDeck===audio||(!embedded&&!track.audioUrl))return;
  const muted=audio.muted;
  audio.pause();
  if(audio===videoDeck){
    clearInterval(videoDeck.clock);
    clearTimeout(videoDeck.timeout);
    videoDeck.player?.destroy();
    videoDeck.player=null;videoDeck.ready=false;videoDeck.src='';
    videoDeck.script?.remove();videoDeck.script=null;
    window.onYouTubeIframeAPIReady=()=>{};
    $('#videoFrame').innerHTML='<div id="videoHost"></div>';
    $('#videoStage').hidden=true;
  }
  audio=nextDeck;
  if(!android){audio.volume=S.vol;audio.muted=muted;}
  $('#dlgSound .snd').hidden=audio===videoDeck;
}
if(!android&&embedded){
  $('#dlgSound .snd').hidden=true;
  $('#quickSound').lastChild.textContent='Kecepatan putar';
  $('#bEq').setAttribute('aria-label','Kecepatan putar');
}


const deckB=new Audio();
deckB.crossOrigin='anonymous';
document.body.append(deckB);
function playAudio(){
  if(!android&&audio!==videoDeck)activateEqualizer();
  return audio.play();
}

/* ---------- state ---------- */
const S={queue:[],base:[],qi:-1,ctxKey:'',shuffle:store.get('shuffle',false),repeat:store.get('repeat','off'),
  liked:new Set(store.get('liked',[])),playlists:store.get('playlists',[]),history:store.get('history',[]),
  vol:store.get('vol',.8),muted:false,speed:store.get('speed',1),eq:store.get('eq',[]).concat(Array(7).fill(0)).slice(0,7),eqPreset:store.get('eqPreset','datar'),
  sleepEnd:0,sleepAtEnd:false,sleepOpt:'off',mood:null,query:'',npTab:'q',resumeAt:0,theme:store.get('theme',null),plEdit:null,pendingAdd:null,loading:false};
let C=null,TR={},AL={},AR={};
const SPEEDS=[.75,1,1.25,1.5,2];
const SLEEPS=[{id:'off',l:'Mati'},{id:'5',l:'5 menit'},{id:'15',l:'15 menit'},{id:'30',l:'30 menit'},{id:'45',l:'45 menit'},{id:'60',l:'60 menit'},{id:'end',l:'Akhir lagu'}];
let toastT;
let lastLyr=-1;
const cur=()=>TR[S.queue[S.qi]]||null;
const save=()=>{store.set('liked',[...S.liked]);store.set('playlists',S.playlists);store.set('history',S.history);saveRemote()};

document.addEventListener('error',e=>{
  const im=e.target;
  if(im instanceof HTMLImageElement&&im.src.startsWith('https://i.ytimg.com/')&&im.src.endsWith('/maxresdefault.jpg')){
    im.src=im.src.replace('maxresdefault','hqdefault');
  }
},true);
const cover=aid=>AL[aid]?.img||'';
const coverS=aid=>AL[aid]?.imgS||cover(aid);
const img=(aid,cls='',w=42)=>`<img src="${esc(w<=96?coverS(aid):cover(aid))}" alt="" width="${w}" height="${w}" ${cls?`class="${cls}"`:''} loading="lazy">`;
function toast(msg,action){const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${action?`<button type="button">${esc(action.label)}</button>`:''}`;
  if(action)t.querySelector('button').onclick=()=>{t.classList.remove('on');action.fn()};
  t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),action?6000:3200)}

/* ---------- track rows ---------- */
function rows(ids,opt={}){
  if(!ids.length)return'';
  const key=opt.key||ids.join(',');
  return `${opt.head?`<div class="tl-h" aria-hidden="true"><span>#</span><span>Judul</span><span>Album</span><span></span><span>Durasi</span></div>`:''}
  <ul class="tl" data-ctx="${esc(ids.join(','))}" data-key="${esc(key)}">${ids.map((id,i)=>{const t=TR[id];if(!t)return'';const a=AL[t.album],on=cur()&&cur().id===id;
  return `<li class="tr${on?' on':''}" data-id="${esc(id)}"><span class="n"><span class="num">${opt.albumNo?t.no:i+1}</span><span class="eqbars" aria-hidden="true"><i></i><i></i><i></i></span></span>
  <button class="tp" data-act="play" aria-label="Putar ${esc(t.title)}">${img(t.album)}<span><b>${esc(t.title)}</b><span>${esc(AR[t.artist].name)}</span></span></button>
  <a class="al" href="#album-${esc(a.id)}">${a.single?'YouTube':esc(a.title)}</a>
  <span class="acts"><button class="ibtn sm heart" data-act="like" data-like="${esc(id)}" aria-pressed="${S.liked.has(id)}" aria-label="Sukai ${esc(t.title)}"><svg aria-hidden="true"><use href="#i-heart"/></svg></button>
  ${android?`<button class="ibtn sm" data-act="songMenu" data-id="${esc(id)}" aria-label="Menu · ${esc(t.title)}">•••</button>`:`<button class="ibtn sm" data-act="addq" aria-label="Tambah ${esc(t.title)} ke antrean"><svg aria-hidden="true"><use href="#i-addq"/></svg></button>`}
  ${opt.pl?`<button class="ibtn sm" data-act="rmpl" data-pl="${esc(opt.pl)}" aria-label="Hapus ${esc(t.title)} dari playlist"><svg aria-hidden="true"><use href="#i-trash"/></svg></button>`:`<button class="ibtn sm" data-act="addpl" aria-label="Tambah ${esc(t.title)} ke playlist"><svg aria-hidden="true"><use href="#i-list"/></svg></button>`}</span>
  <span class="d">${fmt(t.duration)}</span></li>`}).join('')}</ul>`}
const playIcon=key=>(S.ctxKey===key&&!audio.paused)?'i-pause':'i-play';
const bigPlay=(ids,key,label)=>`<button class="bigplay" data-act="playctx" data-ctx="${esc(ids.join(','))}" data-key="${esc(key)}" aria-label="${esc(label)}" ${ids.length?'':'disabled'}><svg aria-hidden="true"><use href="#${playIcon(key)}"/></svg></button>`;


const https=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/.test(u)?u:'';
function hash(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h}
const initials=n=>esc(String(n).split(/\s+/).filter(Boolean).slice(0,2).map(w=>[...w][0]).join('').toUpperCase());
const skelRows=n=>`<div aria-busy="true" aria-label="Memuat lagu">${Array.from({length:n},()=>`<div class="skel" style="height:50px;margin:8px 0"></div>`).join('')}</div>`;
const onHash=h=>(location.hash||'#beranda')===h;
const YT={server:location.protocol!=='file:',region:store.get('ytRegion','ID'),search:Object.create(null),singles:Object.create(null)};
const YT_REGIONS=[{id:'ID',l:'Indonesia'},{id:'US',l:'Amerika'},{id:'KR',l:'Korea'},{id:'JP',l:'Jepang'},{id:'GB',l:'Inggris'}];
if(!YT_REGIONS.some(r=>r.id===YT.region))YT.region='ID';
const okVid=s=>/^[A-Za-z0-9_-]{11}$/.test(s||'');
const ytAvailable=()=>YT.server;
let searchBackoff;
async function yt(path,params){
  if(path==='search'&&searchBackoff?.until>Date.now())throw searchBackoff.error;
  if(!ytAvailable()){const e=new Error('nokey');e.reason='nokey';throw e}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
  let r,j;
  try{
    r=await fetch(apiHost+'/api/youtube?'+new URLSearchParams({...params,resource:path}),{signal:controller.signal});
    j=await r.json().catch(error=>{if(r.ok)throw error;return null});
  }finally{clearTimeout(timer)}
  if(r.status===503&&j?.error?.errors?.[0]?.reason==='notConfigured')YT.server=false;
  if(!r.ok){const e=new Error('HTTP '+r.status);e.status=r.status;const er=j&&j.error&&j.error.errors&&j.error.errors[0];e.reason=er&&er.reason||'';
    if((path==='search'||path==='videos')&&ytWhy(e)!=='net'){
      const retry=Number(r.headers.get('Retry-After'));
      searchBackoff={error:e,until:Date.now()+1000*(retry>0?retry:ytWhy(e)==='quota'?300:30)};
    }
    throw e}
  return j||{}}
const ytWhy=e=>/quotaExceeded|dailyLimitExceeded/i.test(e.reason||'')?'quota':e.status===429||/rateLimitExceeded/i.test(e.reason||'')?'rate':'net';
const isoDur=s=>{const m=/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(s||'');return m?(+m[1]||0)*86400+(+m[2]||0)*3600+(+m[3]||0)*60+(+m[4]||0):0};
/* judul video musik biasanya "Artis - Judul (Official Video)": pisahkan artis dan judul, buang label videonya */
const YT_TAG=/\s*[(\[【][^)\]】]*\b(official|lyrics?|lirik|audio|video|mv|m\/v|visuali[sz]er|hd|4k|performance)\b[^)\]】]*[)\]】]/gi;
function ytMeta(sn){
  let ch=String(sn.channelTitle||'YouTube'),title=String(sn.title||'Tanpa judul');
  const topic=/ - Topic$/.test(ch);ch=ch.replace(/ - Topic$/,'').replace(/VEVO$/i,'').replace(/\s+Official$/i,'').trim()||ch;
  title=title.replace(/\s*[(\[]\s*(?:official|live music|live dangdut|live performance)\b.*$/i,'').replace(YT_TAG,'').replace(/\s*\|.*$/,'').replace(/\s+(official\s+(music\s+)?video|official\s+audio|lyrics?\s+video|video\s+lirik)\s*$/i,'').trim();
  let artist=ch;
  if(!topic){const m=/^(.+?)\s+[-–—]\s+(.+)$/.exec(title);if(m){
    const left=m[1].trim(),right=m[2].trim();
    const artistLast=right.toLowerCase().startsWith(ch.toLowerCase())||
      (/\b(?:feat|ft)\b/i.test(right)&&!left.toLowerCase().startsWith(ch.toLowerCase()));
    artist=artistLast?right:left;
    title=artistLast?left:right;
  }}
  title=title.replace(/^["“](.+)["”]$/,'$1').trim();
  if(title.length>5&&title===title.toUpperCase()){
    title=title.toLowerCase().replace(/(^|\s)\p{L}/gu,x=>x.toUpperCase());
  }
  return {artist:artist||ch,title:title||String(sn.title||'Tanpa judul')}}
function ingestYt(v){
  if(!v||!okVid(v.id)||!v.snippet)return null;
  if(v.status&&v.status.embeddable===false)return null;
  if(v.snippet.liveBroadcastContent&&v.snippet.liveBroadcastContent!=='none')return null;
  const d=isoDur(v.contentDetails&&v.contentDetails.duration);if(d&&(d<45||d>900))return null;
  const sn=v.snippet,th=sn.thumbnails||{},{artist,title}=ytMeta(sn);
  const rid='yta-'+hash(artist.toLowerCase()).toString(36),aid='yts-'+v.id,id='yt-'+v.id;
  if(TR[id]?.curated||TR[id]?.spotifyId)return id;
  AR[rid]=Object.assign(AR[rid]||{},{id:rid,name:artist,bio:'',img:'',imgS:'',remote:true,yt:true});
  const big=https((th.maxres||th.standard||th.high||th.medium||th.default||{}).url),small=https((th.medium||th.high||th.default||{}).url);
  AL[aid]={id:aid,title,artist:rid,year:String(sn.publishedAt||'').slice(0,4),genre:'YouTube',tracks:[id],img:big||small,imgS:small||big,remote:true,single:true,yt:true};
  const old=TR[id];
  TR[id]={id,vid:v.id,title,sourceTitle:sn.title,sourceChannel:sn.channelTitle,album:aid,artist:rid,no:1,duration:d,genre:'',moods:[],remote:true,yt:true,link:'https://www.youtube.com/watch?v='+v.id,
    peaks:old&&old.peaks?old.peaks:new Array(120).fill(.28),lyrics:old?old.lyrics:undefined,plain:old?old.plain:false,lyrMiss:old?old.lyrMiss:false};
  return id}
const YT_PARTS='snippet,contentDetails,status';
const chartRegions=[...YT_REGIONS,{id:'WW',l:'Global'}];
const chartLists={ID:'37i9dQZEVXbObFQZ3JLcXt',WW:'37i9dQZEVXbMDoHDwVN2tF',
  US:'37i9dQZEVXbLRQDuF5jeBp',KR:'37i9dQZEVXbNxXF4SkHj9F',
  JP:'37i9dQZEVXbKXQ4mDTEBXq',GB:'37i9dQZEVXbLnolsZ8PSNw'};
let chartRegion=store.get('chartRegion',YT.region);
if(!Object.prototype.hasOwnProperty.call(chartLists,chartRegion))chartRegion='ID';
const charts=new Map();
function spotifyChart(region){
  const old=charts.get(region);
  if(old&&(old.pending||Date.now()-old.at<900000))return old;
  const key='spotify50-'+region;
  const saved=store.get(key,null);
  const state={items:saved?.items||[],at:saved?.at||0,pending:true};
  charts.set(region,state);
  if(Date.now()-state.at<900000){state.pending=false;return state}
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),11000);
  spFetch('playlist',chartLists[region],abort.signal).then(data=>{
    const items=data.items.filter(t=>t.kind==='track'&&t.name&&t.artist).slice(0,50);
    if(!items.length)throw Error();
    state.items=items;state.at=Date.now();
    store.set(key,{items,at:state.at});
  }).catch(()=>{state.failed=true;state.at=Date.now()}).finally(()=>{
    clearTimeout(timer);state.pending=false;
    if(charts.get(region)!==state)return;
    const host=view.querySelector('.charts');
    if(host&&region===chartRegion)host.outerHTML=spotifyHome();
    const other=view.querySelector('#latest');
    if(other&&region!==chartRegion)other.innerHTML=globalShelf();
  });
  return state;
}
const ytErr=(what,id='')=>`<div class="state">
  <h3>YouTube belum bisa dihubungi</h3>
  <button class="btn" data-act="ytretry" data-what="${what}" data-id="${esc(id)}">Coba lagi</button></div>`;
function spotifyHome(){
  const {items,failed,pending}=spotifyChart(chartRegion);
  if(items.length)planWarmup();
  const expanded=onHash('#populer');

  const header=`<div class="sec-h chart-head"><h2>Lagu populer</h2>
    ${choiceButton('region',chartRegions.find(r=>r.id===chartRegion).l)}
    ${expanded?'': '<a href="#populer">Lihat semua</a>'}</div>`;
  const nav=!expanded&&items.length>4?`<button data-act="pageHits" data-dir="-1" aria-label="Peringkat sebelumnya">‹</button>
    <button data-act="pageHits" data-dir="1" aria-label="Peringkat berikutnya">›</button>`:'';
  const sourceLine=`<div class="chart-source">${nav}<a target="_blank" rel="noopener" href="${spLink('playlist',chartLists[chartRegion])}">Spotify · Top 50 ↗</a>
    ${failed?' <button class="retryChart" data-act="chartRetry">'+label('Muat ulang','Reload')+'</button>':''}${failed&&items.length?label(' · Tersimpan',' · Saved'):''}</div>`;
  const songs=(expanded?items:items.slice(0,20)).map((t,i)=>`<div class="hit">
    <button data-act="spHit" data-region="${chartRegion}" data-rank="${i}" aria-label="Putar ${esc(t.name)}">
      <span class="place">${i+1}</span><img loading="lazy" width="56" height="56" alt="" src="${esc(https(t.image)||'icon192.png')}">
      <span><b>${esc(t.name)}</b><small>${esc(t.artist)}</small></span>
    </button>
    ${expanded?`<time>${fmt(t.seconds)}</time>`:''}
    <button data-act="spMenu" data-region="${chartRegion}" data-rank="${i}" aria-label="Menu ${esc(t.name)}">•••</button>
  </div>`).join('');
  const filter=expanded&&items.length?`<input id="filterHits" class="field" type="search" placeholder="Cari judul atau artis di Top 50" aria-label="Cari di Top 50"><p id="noHits" hidden>Tidak ada lagu yang cocok.</p>`:'';
  return `<section class="sec charts">${header}${sourceLine}${filter}${items.length?`<div class="${expanded?'allHits':'hits'}">${songs}</div>`:pending?skelRows(4):'<p>Spotify belum bisa dihubungi.</p>'}</section>`;
}
view.addEventListener('input',event=>{
  if(event.target.id!=='filterHits')return;
  const query=normalizeSong(event.target.value);
  const rows=view.querySelectorAll('.allHits .hit');
  for(const row of rows)row.hidden=!normalizeSong(row.querySelector('span:last-child').textContent).includes(query);
  $('#noHits').hidden=!!view.querySelector('.allHits .hit:not([hidden])');
});
view.addEventListener('change',event=>{
  if(event.target.id!=='region')return;
  chartRegion=event.target.value;
  store.set('chartRegion',chartRegion);
  rerender();
});
let ytPend=null,ytTm=null;
function cancelPendingSearch(){
  clearTimeout(ytTm);
  if(ytPend)delete YT.search[ytPend];
  ytPend=null;
}
function ytSearch(q){
  q=q.trim();if(q.length<2||q.length>100||(!android&&!ytAvailable()))return null;const k=q.toLowerCase();let s=YT.search[k];
  if(s?.until<=Date.now())s=null;
  if(ytPend&&ytPend!==k)cancelPendingSearch();
  if(!s){
    const keys=Object.keys(YT.search);
    if(keys.length>=24)delete YT.search[keys[0]];
    s=YT.search[k]={st:'wait',ids:[]};ytPend=k;clearTimeout(ytTm);
    ytTm=setTimeout(()=>{ytPend=null;s.st='load';
      const lookup=android?musicSearch(q).catch(()=>catalogVersions(q,'')):catalogVersions(q,'');
      lookup.then(videos=>{
        s.videos=videos;s.ids=videos.map(ingestYt).filter(Boolean).slice(0,12);
        s.st='ok';s.until=Date.now()+180000;
        prepareSearchResult();
      }).catch(e=>{
        s.st='err';s.err=ytWhy(e);s.until=Math.max(Date.now()+15000,searchBackoff?.until||0);
      }).finally(()=>{if(onHash('#cari')&&S.query.trim().toLowerCase()===k)rerender()})},android?350:700)}
  return s}
function ytSearchBlock(s,hasResults){
  if(hasResults&&!s?.ids.length)return '';
  if(s?.st==='err'&&(s.err==='rate'||s.err==='quota')){
    return `<p class="small" role="status">${label('Pencarian terbatas. Tempel tautan YouTube atau coba lagi nanti.','Search is limited. Paste a YouTube link or try later.')}</p>`;
  }

  if(!s)return !ytAvailable()&&S.query.trim().length>=2?`<section class="sec"><p class="small">Pencarian YouTube belum tersedia. Tempel tautan video di kolom pencarian.</p></section>`:'';
  if(s.st==='wait'||s.st==='load')return `<section class="sec">${skelRows(4)}</section>`;
  if(s.st==='err')return `<section class="sec">${ytErr('search',S.query.trim().toLowerCase())}</section>`;
  if(!s.ids.length)return `<section class="sec"><p class="small">Tidak ada lagu YouTube yang cocok.</p></section>`;
  return `<section class="sec">${rows(s.ids,{key:'yt-search',head:true})}</section>`}
function vYtSingle(vid){
  if(!okVid(vid))return notFound('Lagu');
  if(TR['yt-'+vid]?.curated)return vAlbum(TR['yt-'+vid].album);
  if(!ytAvailable()){
    ingestYtLink(vid);
    return vAlbum('yts-'+vid);
  }
  let st=YT.singles[vid];
  if(!st){st=YT.singles[vid]={st:'load'};
    yt('videos',{part:YT_PARTS,id:vid}).then(d=>{st.st=ingestYt((d.items||[])[0])?'ok':'none'}).catch(e=>{st.st='err';st.err=ytWhy(e)}).finally(()=>{if(onHash('#album-yts-'+vid))rerender()})}
  if(st.st==='err'&&(st.err==='rate'||st.err==='quota')){
    ingestYtLink(vid);
    return vAlbum('yts-'+vid);
  }
  if(st.st==='err')return ytErr('single',vid);
  if(st.st==='none')return notFound('Lagu');
  return `<div class="skel" style="height:220px;margin-top:10px"></div>${skelRows(1)}`}
function vYtArtist(id){
  const ar=AR[id];if(!ar)return notFound('Artis');
  const ids=Object.values(TR).filter(t=>t.artist===id).map(t=>t.id);
  return header({art:`<span class="mono" aria-hidden="true">${initials(ar.name)}</span>`,round:true,type:'Artis · YouTube',title:ar.name,
    meta:`${ids.length} lagu ${esc(ar.name)} yang sudah muncul di Alun.`,
    acts:bigPlay(ids,'artist-'+id,'Putar lagu '+ar.name)+`<button class="btn ghost" data-act="q" data-q="${esc(ar.name)}">Cari lagu lainnya</button>`})
    +`<section class="sec"><div class="sec-h"><h2>Lagu</h2></div>${rows(ids,{key:'artist-'+id,head:true})}</section>`}
const srcName=()=> 'YouTube';

/* lirik dari LRCLIB */
function parseLRC(s){
  const out=[];
  const stamp=(m,sec)=>Number(m)*60+Number(sec.replace(':','.'));
  for(const line of String(s).split(/\r?\n/)){
    const times=[...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    if(!times.length)continue;
    const raw=line.replace(/\[[^\]]*\]/g,'').trim();
    const marks=[...raw.matchAll(/<(\d+):(\d+(?:[.:]\d+)?)>/g)];
    const first=stamp(times[0][1],times[0][2]);
    const segments=[];
    if(marks.length){
      if(marks[0].index)segments.push({t:first,text:raw.slice(0,marks[0].index)});
      marks.forEach((tag,i)=>{
        const text=raw.slice(tag.index+tag[0].length,marks[i+1]?.index);
        if(text)segments.push({t:stamp(tag[1],tag[2]),text});
      });
    }
    const text=marks.length?segments.map(w=>w.text).join(''):raw;
    for(const [,m,sec] of times){
      const t=stamp(m,sec);
      if(!Number.isFinite(t))continue;
      const entry={t,text:text||'♪'};
      if(segments.length&&segments.every((w,i)=>Number.isFinite(w.t)&&(!i||w.t>=segments[i-1].t))){
        entry.words=segments.map(w=>({t:w.t-first+t,text:w.text}));
      }
      out.push(entry);
    }
  }
  const rows=[];
  for(const entry of out.sort((a,b)=>a.t-b.t)){
    const prev=rows.at(-1);
    if(prev?.t===entry.t){
      if(prev.text==='♪')rows[rows.length-1]=entry;
      else if(entry.text!==prev.text&&entry.text!=='♪')prev.translation=entry.text;
    }else rows.push(entry);
  }
  return rows;
}
function lyricContent(line){
  const main=line.words?line.words.map(word=>'<span class="timed-word">'+esc(word.text)+'</span>').join(''):esc(line.text);
  return line.translation?main+'<small class="lyric-translation">'+esc(line.translation)+'</small>':main;
}
function atTime(rows,time){
  let lo=0,hi=rows.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(rows[mid].t<=time)lo=mid+1;else hi=mid;
  }
  return lo-1;
}
function followWords(line,index,time){
  if(!line.words)return;
  const word=atTime(line.words,time);
  for(const box of [$('#bigLyr'),$('#paneL')]){
    if(!box||box.hidden)continue;
    const row=box.querySelector('.lyrics button[data-i="'+index+'"]');
    if(!row||row.dataset.word===String(word))continue;
    row.querySelector('.accent-word')?.classList.remove('accent-word');
    if(word>=0)row.children[word]?.classList.add('accent-word');
    row.dataset.word=word;
  }
}
async function loadLyrics(t){
  if(prefs.noLyrics||!t||!t.remote||t.lyrics!==undefined||t.lyrLoading)return;t.lyrLoading=true;
  t.lyrErr=t.lyrMiss=false;
  try{
    const full=(t.catalogArtist||AR[t.artist].name).normalize('NFC');
    const lead=full.split(/, | (?:feat\.?|ft\.?|&) /i)[0];
    let pick;
    for(const artist of new Set([lead,full])){
      if(prefs.noLyrics||t.customLrc)return;
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),8500);
      let data;
      try{
        const r=await fetch('https://lrclib.net/api/search?'+new URLSearchParams({track_name:t.title.normalize('NFC'),artist_name:artist}),{signal:controller.signal});
        if(!r.ok)throw new Error(r.status);
        data=await r.json();
      }finally{clearTimeout(timer)}
      if(prefs.noLyrics||t.customLrc)return;
      const distance=x=>x.duration&&t.duration?Math.abs(x.duration-t.duration):Infinity;
      const list=data.filter(x=>x&&(distance(x)===Infinity||distance(x)<=(t.yt?25:4)))
        .sort((a,b)=>distance(a)-distance(b));
      pick=list.find(x=>x.syncedLyrics)||list.find(x=>x.plainLyrics)||pick||list.find(x=>x.instrumental);
      if(pick?.syncedLyrics||pick?.plainLyrics)break;
    }
    if(!pick){t.lyrics=null;t.lyrMiss=true}
    else if(pick.syncedLyrics){t.lyrics=parseLRC(pick.syncedLyrics);t.plain=false;if(!t.lyrics.length){t.lyrics=null;t.lyrMiss=true}}
    else if(pick.plainLyrics){t.lyrics=String(pick.plainLyrics).split(/\r?\n/).filter(x=>x.trim()).map(text=>({text}));t.plain=true}
    else t.lyrics=null}
  catch(e){if(!t.customLrc){t.lyrics=null;t.lyrErr=true}}
  finally{t.lyrLoading=false}
  if(cur()===t)refreshLyrics()}
function refreshLyrics(){const t=cur();$('#shareLine').hidden=S.npTab!=='l'||!t.lyrics?.length;$('#paneL').innerHTML=lyricsHTML(t,false);const bl=$('#bigLyr');if(bl)bl.innerHTML=lyricsHTML(t,true);lastLyr=-1;syncLyrics(true)}
let srT;
function saveRemote(){const ids=new Set([...[...pendingWifi].map(v=>'yt-'+v),...[...downloaded].map(v=>'yt-'+v),...S.liked,...S.playlists.flatMap(p=>p.tracks),...S.history,...S.queue].filter(id=>id.startsWith('yt-')&&TR[id]&&!TR[id].personal&&!TR[id].curated));
  store.set('remote',[...ids].slice(0,1200).map(id=>{const t=TR[id];return {t:{...t,customLrc:undefined,lyrics:undefined,lyrLoading:undefined,lyrErr:undefined,peaks:undefined},a:AL[t.album],r:AR[t.artist]}}))}
const saveRemoteSoon=()=>{if(!srT)srT=setTimeout(()=>{srT=null;saveRemote()},1500)};
function hydrateRemote(){for(const e of store.get('remote',[])){
  if(e&&e.t&&e.a&&e.r&&/^yt-/.test(e.t.id)){
    if(TR[e.t.id]?.curated||!okVid(e.t.vid)||e.t.id!=='yt-'+e.t.vid||e.a.id!=='yts-'+e.t.vid||!/^yta-[a-z0-9]+$/.test(e.r.id))continue;
    for(const f of ['img','imgS'])e.a[f]=https(e.a[f]);e.r.img=e.r.imgS='';e.t.link='https://www.youtube.com/watch?v='+e.t.vid;
    if(!Array.isArray(e.t.peaks))e.t.peaks=new Array(120).fill(.28);
    AR[e.r.id]=AR[e.r.id]||e.r;AL[e.a.id]=e.a;TR[e.t.id]=e.t;continue}
}}
function loadCatalog(albums){
  C={albums:[],artists:[],tracks:[]};
  for(const entry of albums){
    const artist={id:entry.id,name:entry.name};
    const album={
      id:entry.id,title:entry.title,artist:artist.id,year:entry.year,tracks:[],
      img:`https://i.ytimg.com/vi/${entry.cover}/maxresdefault.jpg`,
      banner:`https://i.ytimg.com/vi/${entry.songs[0].vid}/maxresdefault.jpg`
    };
    AR[artist.id]=artist;
    AL[album.id]=album;
    C.artists.push(artist);
    C.albums.push(album);
    for(const song of entry.songs){
      const track={
        id:'yt-'+song.vid,vid:song.vid,title:song.title,artist:artist.id,album:album.id,
        duration:isoDur(song.duration),no:album.tracks.length+1,remote:true,yt:true,curated:true,
        link:'https://www.youtube.com/watch?v='+song.vid,peaks:new Array(120).fill(.18)
      };
      // The trusted album catalog can supply a licensed browser-playable recording.
      const recording=https(song.audioUrl);
      if(recording){
        track.audioUrl=recording;
        track.link='';
        if(typeof song.lrc==='string'&&song.lrc.trim()){
          const lines=parseLRC(song.lrc);
          if(lines.length){track.lyrics=lines;track.catalogLyrics=true}
        }
      }
      TR[track.id]=track;
      album.tracks.push(track.id);
      C.tracks.push(track);
    }
  }
}

let featuredIndex = 0;
let swipeStart;
view.addEventListener('touchstart',event=>{
  swipeStart=event.target.closest('.spotlight') && event.touches.length===1 ? event.touches[0] : null;
},{passive:true});
view.addEventListener('touchend',event=>{
  if(!swipeStart)return;
  const end=event.changedTouches[0];
  const dx=end.clientX-swipeStart.clientX;
  const dy=end.clientY-swipeStart.clientY;
  swipeStart=null;
  if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy)){
    view.querySelector(`[data-step="${dx<0?1:-1}"]`)?.click();
  }
},{passive:true});
function featuredAlbum(){
  const album = C.albums[featuredIndex];
  const key = 'album-' + album.id;
  const photo = album.banner;
  const paused = playIcon(key) === 'i-play';
  return `<section class="spotlight" aria-labelledby="heroT">
    <img class="landscape" src="${esc(photo)}" alt="" fetchpriority="high">
    <div class="feature-copy">
      <div class="feature-label"><span class="signal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>Sorotan album</div>
      <h1 id="heroT"><a href="#album-${album.id}">${esc(album.title)}</a></h1>
      <p>${esc(AR[album.artist].name)} &nbsp;·&nbsp; ${album.year?album.year+' &nbsp;·&nbsp;':''} ${album.tracks.length} lagu pilihan</p>
      <div class="feature-actions">
        <button class="btn acc" data-act="playctx" data-key="${key}" data-ctx="${album.tracks.join(',')}"><svg aria-hidden="true"><use href="#${playIcon(key)}"/></svg><span>${paused?'Putar':'Jeda'}</span></button>
        <button class="ibtn" data-act="queueAlbum" aria-label="Tambahkan album ke antrean" title="Tambahkan album ke antrean"><svg aria-hidden="true"><use href="#i-list"/></svg></button>
      </div>
    </div>
    <div class="slide-controls">
      <button class="ibtn" data-act="slide" data-step="-1" aria-label="Album sebelumnya"><svg aria-hidden="true"><use href="#i-back"/></svg></button>
      <button class="ibtn" data-act="slide" data-step="1" aria-label="Album berikutnya"><svg aria-hidden="true"><use href="#i-back"/></svg></button>
    </div>
  </section>`;
}
function historyView(){
  const ids=S.history.filter(id=>TR[id]);
  if(!ids.length)return '<div class="state"><h2>Belum ada riwayat</h2><a class="btn acc" href="#beranda">Pilih lagu</a></div>';
  return `<div class="sec-h"><h2>Terakhir diputar</h2>${bigPlay(ids,'history','Putar riwayat')}</div>${rows(ids,{head:true,key:'history'})}`;
}
function albumShelf(albums){
  if(!albums.length)return '';
  return `<section class="sec library-strip">
    <div class="sec-h"><h2>Pilihan album</h2>
    <button class="mix" data-act="shufctx" data-key="mix-${albums.map(a=>a.id).join('-')}" data-ctx="${albums.flatMap(a=>a.tracks).join(',')}"><svg aria-hidden="true"><use href="#i-shuffle"/></svg>Acak semua</button></div>
    <div class="scroller">${albums.map(card).join('')}</div></section>`;
}
function vHome(){
  const recent=S.history.filter(playable).slice(0,6);
  const section={
    hero:featuredAlbum,charts:spotifyHome,custom:personalShelf,community:communityShelf,albums:()=>albumShelf(C.albums),
    global:()=>`<div id="latest">${globalShelf()}</div>`,moods:mixShelf,artists:artistRail,videos:videoShelf,
    recent:()=>recent.length?`<section class="sec"><div class="sec-h"><h2>Putar lagi</h2><a href="#riwayat">Riwayat</a></div>${rows(recent,{key:'recent'})}</section>`:''
  };
  const keys=Object.keys(section).filter(k=>prefs[k]!==false);
  if(prefs.first&&keys.includes(prefs.first))keys.unshift(...keys.splice(keys.indexOf(prefs.first),1));
  return `<div class="greeting"><h1 class="hello">Hai, ${esc(profile.name)}</h1><a href="#replay">${icon('chart')} Recap ${new Date().getFullYear()}</a></div>
    <nav class="shortcuts" aria-label="Pintasan musik">
      <button data-act="studio">${icon('shuffle')} Mix durasi</button>
      <button data-act="together">${icon('radio')} Dengar berdua</button>
      <a href="#suka">${icon('heart')} Disukai</a>
      <a href="#pengaturan">${icon('settings')} Atur beranda</a>
    </nav>`+keys.map(key=>section[key]()).join('');
}
const card=a=>`<a class="card" href="#album-${esc(a.id)}"><div class="art">${img(a.id,'',184)}</div><b>${esc(a.title)}</b><span>${esc(AR[a.artist].name)}${a.year?' · '+a.year:''}</span></a>`;
function header({art,round,type,title,meta,acts,wave}){
  return `<div class="phead"><div class="art${round?' round':''}">${art}</div><div><span class="type">${type}</span><h1>${esc(title)}</h1><p class="meta">${meta}</p></div></div>
  ${wave?`<div class="album-wave" aria-hidden="true">${wave}</div>`:''}<div class="pacts">${acts}</div>`}
const total=ids=>ids.reduce((s,id)=>s+(TR[id]?TR[id].duration:0),0);
function vAlbum(id){
  const a=AL[id];if(!a)return id.startsWith('yts-')?vYtSingle(id.slice(4)):notFound('Album');const ids=a.tracks,ar=AR[a.artist];
  const t0=TR[ids[0]];
  return header({art:img(a.id,'',220),type:a.single?'Video · YouTube':'Pilihan album',title:a.title,
    meta:`<a href="#artis-${esc(ar.id)}">${esc(ar.name)}</a>${a.year?' · '+esc(a.year):''} · ${ids.length} lagu, ${fmtLong(total(ids))}${a.remote&&t0.link?` · <a href="${esc(t0.link)}" target="_blank" rel="noopener">Buka di ${srcName(a)}</a>`:''}`,

    acts:bigPlay(ids,'album-'+id,'Putar '+a.title)+`<button class="ibtn" data-act="shufctx" data-ctx="${esc(ids.join(','))}" data-key="album-${esc(id)}" aria-label="Putar acak album ini"><svg aria-hidden="true"><use href="#i-shuffle"/></svg></button>`})
    +rows(ids,{head:true,albumNo:true,key:'album-'+id})}
function vArtist(id){

  if(id==='alun-originals')return offlineView();
  if(id.startsWith('yta-'))return vYtArtist(id);
  const ar=AR[id];if(!ar)return notFound('Artis');
  const source=C;
  const als=source.albums.filter(a=>a.artist===id),ids=source.tracks.filter(t=>t.artist===id).map(t=>t.id);
  return header({art:img(als[0].id,'',220),round:true,type:'Artis',title:ar.name,meta:`${ids.length} lagu pilihan`,
    acts:bigPlay(ids,'artist-'+id,'Putar semua lagu '+ar.name)})
    +`<section class="sec"><div class="sec-h"><h2>Lagu</h2></div>${rows(ids,{key:'artist-'+id})}</section>
    <section class="sec"><div class="sec-h"><h2>Album</h2></div><div class="scroller">${als.map(card).join('')}</div></section>`}
function downloadCollection(ids){
  if(!android)return '';
  const remaining=[...new Set(ids)].filter(id=>okVid(TR[id]?.vid)&&!downloaded.has(TR[id].vid));
  if(!remaining.length&&!downloadingAll)return '';
  return '<button class="chip" data-act="downloadCollection" data-ctx="'+esc(remaining.join(','))+'">'+
    icon('download')+(downloadingAll?label('Batalkan','Cancel'):label('Unduh ','Download ')+remaining.length)+'</button>';
}
function vPlaylist(id){
  const p=S.playlists.find(x=>x.id===id);if(!p)return notFound('Playlist');const ids=p.tracks.filter(t=>TR[t]);
  return header({art:ids.length?img(TR[ids[0]].album,'',220):'<svg aria-hidden="true"><use href="#i-list"/></svg>',type:'Playlist',title:p.name,
    meta:ids.length?`${ids.length} lagu, ${fmtLong(total(ids))}`:'Belum ada lagu',
    acts:bigPlay(ids,'pl-'+id,'Putar playlist '+p.name)+`<button class="ibtn" data-act="shufctx" data-ctx="${esc(ids.join(','))}" data-key="pl-${esc(id)}" aria-label="Putar acak playlist ini" ${ids.length?'':'disabled'}><svg aria-hidden="true"><use href="#i-shuffle"/></svg></button>
      ${ids.length>1?`<button class="btn" data-act="sortPlaylist" data-pl="${esc(id)}" aria-label="Urutkan playlist berdasarkan judul">A–Z</button>`:''}
      <button class="ibtn" data-act="renpl" data-pl="${esc(id)}" aria-label="Ganti nama playlist"><svg aria-hidden="true"><use href="#i-edit"/></svg></button>
      <button class="ibtn" data-act="delpl" data-pl="${esc(id)}" aria-label="Hapus playlist"><svg aria-hidden="true"><use href="#i-trash"/></svg></button>`})
    +downloadCollection(ids)+(ids.length?rows(ids,{head:true,pl:id,key:'pl-'+id}):`<div class="state"><h3>Playlist ini masih kosong</h3><p>Cari lagu, lalu tekan tombol tambah ke playlist di baris lagunya.</p><a class="btn" href="#cari">Cari lagu</a></div>`)}
function vLiked(){
  const ids=[...S.liked].filter(id=>TR[id]);
  return header({art:'<svg aria-hidden="true" style="color:var(--hot)"><use href="#i-heart"/></svg>',type:'Koleksi',title:'Lagu disukai',meta:ids.length?`${ids.length} lagu, ${fmtLong(total(ids))}`:'Belum ada lagu',
    acts:bigPlay(ids,'liked','Putar lagu disukai')})
    +downloadCollection(ids)+(ids.length?rows(ids,{head:true,key:'liked'}):`<div class="state"><h3>Belum ada lagu yang kamu sukai</h3><p>Tekan ikon hati di lagu mana pun, nanti semuanya terkumpul di sini.</p><a class="btn" href="#beranda">Kembali ke beranda</a></div>`)}
function favoriteCard(){
  const best=Object.entries(replay[yearKey()]||{}).sort((a,b)=>b[1].seconds-a[1].seconds)[0];
  if(!best)return '';
  const [id,v]=best;
  return `<a class="topListen" href="#replay">${TR[id]?img(TR[id].album,'',112):''}
    <span><small>${label('PALING LAMA DIDENGAR','MOST LISTENED TO')} · ${yearKey()}</small><b>${esc(v.title)}</b>${esc(v.artist)} · ${fmt(v.seconds)}</span>${icon('chart')}</a>`;
}
// Stable IDs keep the bundled catalog playable after a restart or library restore.
const originals=[
  {"vid":"AlunMix0001","file":"detak-8bit.mp3","title":"Detak 8-bit","duration":71,"art":"level-satu","size":1130204,"hash":"78ff37c9e66a6eaf76c21d19dc56fa16c910232084485be1fb82a7667a4f327e"},
  {"vid":"AlunMix0002","file":"embun-pagi.mp3","title":"Embun Pagi","duration":114,"art":"senja","size":1825270,"hash":"1475b8c82251425f32c30112e71ac1b29cd76b5a877e0df381df69d47871ccf8"},
  {"vid":"AlunMix0003","file":"hujan-desember.mp3","title":"Hujan Desember","duration":109,"art":"teras-sore","size":1739589,"hash":"3efca9f3126d8cd1910005e62bffb87feaca10d64a27ef51e1585357b189ef31"},
  {"vid":"AlunMix0004","file":"kopi-kedua.mp3","title":"Kopi Kedua","duration":93,"art":"teras-sore","size":1495918,"hash":"5def769837d3541a7351c6ade6e3fe1e9c33db58a25f068ede8e0b880b8ddcf7"},
  {"vid":"AlunMix0005","file":"lampu-kota.mp3","title":"Lampu Kota","duration":79,"art":"kota-tanpa-tidur","size":1261861,"hash":"c813fab010e18ba4b5ae8ed5fb8e0360846518ccb8208100caf0ab4c613a5b0e"},
  {"vid":"AlunMix0006","file":"lantai-dansa.mp3","title":"Lantai Dansa","duration":81,"art":"getar-lantai","size":1291954,"hash":"686c50a4259f35e9af0db187290e8b5ebfb568e48ed984635c2c4a0b0fa6f009"},
  {"vid":"AlunMix0007","file":"pelog-senja.mp3","title":"Pelog Senja","duration":93,"art":"gending-elektronik","size":1495918,"hash":"43f05a51eeecd2b3a11a2b26bca6112e824d49bbc0f33e997871f454d8ffafd3"},
  {"vid":"AlunMix0008","file":"pulang.mp3","title":"Pulang","duration":76,"art":"senja","size":1224663,"hash":"0cf25023fb3c9ded71aa5ca6430432f74298fd879b5cfdf31681c9ecc7dccc98"},
  {"vid":"AlunMix0009","file":"senja-malioboro.mp3","title":"Senja Malioboro","duration":100,"art":"senja","size":1608350,"hash":"382241114324a81a39c60a5e811695a36c482e9d097b881a0612631dbab35c80"},
  {"vid":"AlunMix0010","file":"tol-tengah-malam.mp3","title":"Tol Tengah Malam","duration":81,"art":"kota-tanpa-tidur","size":1289865,"hash":"f8c331bf1ee01a402b27d5e73d4aed802ea2afde7f048c7a271ab659ad0fad06"}
];
const downloaded=new Set(),pendingDownloads=new Set(),downloadProgress=new Map();
if(android&&nativeAudio.addListener)nativeAudio.addListener('downloadProgress',({id,percent})=>{
  if(!pendingDownloads.has(id))return;
  downloadProgress.set(id,percent);
  for(const el of $$('[data-progress]'))if(el.dataset.progress===id)el.textContent=percent+'%';
});
const musicCache='alun-music-1';
function addOriginals(){
  const artist='alun-originals';
  AR[artist]={id:artist,name:'Alun'};
  for(const song of originals){
    const id='yt-'+song.vid;
    AL[id]={id,title:song.title,artist,tracks:[id],img:'art/'+song.art+'.jpg'};
    TR[id]={...song,id,artist,album:id,no:1,curated:true,original:true,peaks:Array(120).fill(.3),
      audioUrl:apiHost+'/audio/'+song.file};
  }
}
function useDownload(song,blob){
  const t=TR['yt-'+song.vid];
  if(t.audioUrl.startsWith('blob:'))URL.revokeObjectURL(t.audioUrl);
  t.audioUrl=blob?URL.createObjectURL(blob):'/audio/'+song.file;
  if(blob)downloaded.add(song.vid);else downloaded.delete(song.vid);
}
async function nativeDownloads(action,id){
  const song=TR['yt-'+id];
  const result=await nativeAudio.downloads({action,id,...(song?{title:song.title,artist:AR[song.artist].name,duration:song.duration}:{})});
  for(const meta of result.tracks||[]){
    if(/^file-[a-f0-9]{32}$/.test(meta.vid)){
      const id='yt-'+meta.vid;
      AR[id]={id,name:meta.artist};
      AL[id]={id,title:meta.title,artist:id,tracks:[id],img:'icon512.png',single:true};
      TR[id]={...meta,id,artist:id,album:id,no:1,personal:true,peaks:Array(120).fill(.3)};
      continue;
    }
    if(!okVid(meta.vid))continue;
    const key='yt-'+meta.vid;
    if(!TR[key])ingestYt({id:meta.vid,snippet:{title:meta.title,channelTitle:meta.artist+' - Topic',thumbnails:{medium:{url:'https://i.ytimg.com/vi/'+meta.vid+'/mqdefault.jpg'}}}});
    const t=TR[key];
    if(t){t.size=meta.size;t.duration=t.duration||meta.duration;if(!t.curated)t.title=meta.title}
  }
  // Two transfers may finish out of order. Apply only the requested change.
  if(action==='list'){
    downloaded.clear();
    for(const vid of result.ids)downloaded.add(vid);
  }else if(result.ids.includes(id))downloaded.add(id);
  else downloaded.delete(id);
}
async function restoreDownloads(){
  try{
    if(android)await nativeDownloads('list');
    else{
      const cache=await caches.open(musicCache);
      for(const t of originals){
        const response=await cache.match('/audio/'+t.file);
        if(response)useDownload(t,await response.blob());
      }
    }
  }catch{}
}
const waitingDownloads=store.get('pendingWifi',[]);
const pendingWifi=new Set(Array.isArray(waitingDownloads)?waitingDownloads.filter(okVid):[]);
function rememberWifi(vid,waiting){
  if(waiting)pendingWifi.add(vid);else pendingWifi.delete(vid);
  store.set('pendingWifi',[...pendingWifi]);
}
let retryingWifi=false;
async function resumeWifi(){
  if(!android||!C||!pendingWifi.size||retryingWifi||document.hidden||downloadingAll)return;
  retryingWifi=true;
  try{
    if(prefs.wifiOnly&&!(await nativeAudio.networkInfo()).wifi)return;
    for(const id of [...pendingWifi]){
      if(!pendingWifi.has(id)||pendingDownloads.has(id))continue;
      if(downloaded.has(id)||!TR['yt-'+id]){rememberWifi(id,false);continue}
      if(prefs.wifiOnly&&!(await nativeAudio.networkInfo()).wifi)break;
      if(!pendingWifi.has(id)||downloaded.has(id)||pendingDownloads.has(id))continue;
      await changeDownload(id);
    }
  }catch{}finally{retryingWifi=false}
}
if(android){
  setInterval(resumeWifi,30000);
  window.addEventListener('online',resumeWifi);
  document.addEventListener('visibilitychange',resumeWifi);
}
async function changeDownload(vid){
  const song=android?TR['yt-'+vid]:originals.find(t=>t.vid===vid);
  if(!song||pendingDownloads.has(vid))return;
  const remove=downloaded.has(vid);
  if(pendingWifi.has(vid))rememberWifi(vid,false);
  if(song.personal&&S.queue.includes(song.id))return toast(label('Ganti antrean sebelum menghapus berkas ini.','Change the queue before removing this file.'));
  pendingDownloads.add(vid);
  if(onHash('#unduhan'))rerender();
  try{
    if(android){
      if(song.personal&&!remove)return;
      if(!remove)toast(label('Mengunduh ','Downloading ')+song.title+'…');
      await nativeDownloads(remove?'remove':'save',vid);
      if(!remove&&!downloaded.has(vid))throw Error();
      if(remove&&song.personal){
        const keep=id=>id!==song.id;
        S.history=S.history.filter(keep);S.liked.delete(song.id);
        delete TR[song.id];delete AL[song.id];delete AR[song.id];
        S.playlists.forEach(p=>p.tracks=p.tracks.filter(keep));
        save();
      }
      saveRemoteSoon();
    }
    else{
      const cache=await caches.open(musicCache),url='/audio/'+song.file;
      if(remove){
        await cache.delete(url);useDownload(song,null);
      }else{
        const response=await fetch(url);
        if(!response.ok)throw Error();
        const blob=await response.blob();
        if(blob.size!==song.size)throw Error();
        const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
        if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==song.hash)throw Error();
        await cache.put(url,new Response(blob,{headers:{'Content-Type':'audio/mpeg'}}));
        useDownload(song,blob);
      }
    }
    toast(remove?'Unduhan dihapus':'Tersedia offline');
  }catch(err){
    if(android&&!remove&&prefs.wifiOnly&&(err.message==='Wi-Fi required'||!(await nativeAudio.networkInfo().catch(()=>({wifi:true}))).wifi)){
      rememberWifi(vid,true);
      saveRemote();
      toast(label('Menunggu Wi-Fi','Waiting for Wi-Fi'));
    }else toast(err.message==='Wi-Fi required'?label('Sambungkan ke Wi-Fi untuk mengunduh','Connect to Wi-Fi to download'):'Periksa koneksi dan ruang penyimpanan.')}
  finally{pendingDownloads.delete(vid);downloadProgress.delete(vid);if(onHash('#unduhan')||onHash('#koleksi')||onHash('#pengaturan'))rerender()}
}
async function importMusic(button){
  button.disabled=true;
  try{
    const result=await nativeAudio.pickMusic();
    if(result?.added===undefined)return;
    await nativeDownloads('list');
    rerender();
    toast(label('Diimpor','Imported')+' · '+result.added+' / '+label('Gagal','Failed')+' · '+result.failed);
  }catch{toast(label('Pilih maksimal 50 berkas audio.','Choose up to 50 audio files.'))}
  finally{button.disabled=false}
}
function offlineView(){
  const saved=[...downloaded].map(v=>TR['yt-'+v]).filter(Boolean);
  const available=(android?[...new Set([...S.liked,...S.history,...S.queue,...[...pendingDownloads].map(v=>'yt-'+v)])].filter(playable).map(id=>TR[id]):originals).filter(t=>!t.personal&&!downloaded.has(t.vid));
  const more=android?originals.filter(t=>!downloaded.has(t.vid)&&!available.some(x=>x.vid===t.vid)):[];
  const titleCounts=new Map();
  for(const song of [...saved,...available]){
    const name=normalizeSong(song.title);
    titleCounts.set(name,(titleCounts.get(name)||0)+1);
  }
  const size=(saved.reduce((sum,t)=>sum+t.size,0)/1e6).toFixed(1);
  function list(items){
    const ids=items.map(t=>'yt-'+t.vid);
    return items.map((t,i)=>{
      const busy=pendingDownloads.has(t.vid),remove=downloaded.has(t.vid);
      const action=remove?'Hapus unduhan':'Unduh';
      return `<div class="offline-row">
        <button data-act="original" data-ctx="${ids.join(',')}" data-track="${ids[i]}">${img(TR[ids[i]].album,'',52)}
        <span><b>${esc(t.title)}${titleCounts.get(normalizeSong(t.title))>1&&t.duration?' · '+fmt(t.duration):''}</b><small>${esc(AR[TR[ids[i]].artist].name)}${t.size?' · '+(t.size/1e6).toFixed(1)+' MB':titleCounts.get(normalizeSong(t.title))>1?'':' · '+fmt(t.duration)}</small></span></button>
        <button class="ibtn" data-act="download" data-vid="${t.vid}" aria-label="${action}" title="${action}" ${busy?'disabled':''}>${busy?`<small data-progress="${t.vid}">${downloadProgress.get(t.vid)||0}%</small>`:icon(remove?'trash':'download')}</button>
      </div>`;
    }).join('');
  }
  return `<div class="sec-h"><h2>Unduhan</h2><small>${saved.length} · ${size} MB</small></div>
    ${android&&pendingWifi.size?`<button class="chip" data-act="cancelWifi">${pendingWifi.size} · ${label('Menunggu Wi-Fi · Batalkan','Waiting for Wi-Fi · Cancel')}</button>`:''}
    ${android?`<button class="btn" data-act="pickMusic">${icon('plus')} ${label('Impor musik','Import music')}</button>
      <p class="small">${label('Pilih dari perangkat atau penyedia WebDAV / SMB di aplikasi Files. Alun menyimpan salinan offline.','Choose from your device or a WebDAV / SMB provider in Files. Alun saves an offline copy.')} · 50 ${label('berkas','files')} · 256 MB/${label('berkas','file')}</p>`:''}
    ${available.length&&!android?`<button class="btn" data-act="batchDownloads">${downloadingAll?label("Batalkan","Cancel"):label("Unduh semua","Download all")+" · "+(available.reduce((n,t)=>n+t.size,0)/1e6).toFixed(1)+" MB"}</button>`:""}${android?'<p class="small">'+label('Ketuk ••• pada lagu lalu pilih Unduh. Simpan hanya musik yang boleh kamu unduh.','Open ••• on a song and tap Download. Save only music you have permission to download.')+'</p>':'<p class="small">Hanya audio Alun di bawah ini yang bisa diunduh. Lagu Spotify dan YouTube tetap membutuhkan internet.</p>'}
    ${saved.length?`<section class="sec"><div class="sec-h"><h2>Di perangkat ini</h2>
    <button class="mix" data-act="playctx" data-ctx="${saved.map(t=>'yt-'+t.vid).join(',')}">${icon('play')} Putar semua</button></div>${list(saved)}</section>`:''}
    ${available.length?`<section class="sec"><div class="sec-h"><h2>${android?label('Dari koleksi dan antrean','From your library and queue'):'Alun Originals'}</h2></div>${list(available)}</section>`:''}
    ${more.length?`<section class="sec"><div class="sec-h"><h2>Alun Originals</h2></div>${list(more)}</section>`:''}`;
}

function vCollection(){
  return favoriteCard()+`<div class="library-links">
    <a href="#unduhan">${icon('download')} Unduhan <small>${downloaded.size}</small></a>
    ${android&&prefs.showCache?'<button data-act="cacheList">Cache</button><div id="cacheList"></div>':''}
    <button data-act="importList" data-provider="spotify">${icon('list')} Impor playlist Spotify</button>
    <button data-act="importList">${icon('list')} Impor playlist YouTube</button>
    <a href="#replay">${icon('chart')} Alun Recap</a>
    <a href="#riwayat">${icon('history')} Riwayat <small>${S.history.length} lagu</small></a>
    <a href="#pengaturan">${icon('settings')} Pengaturan <small>Cadangan</small></a>
  </div><div class="sec-h"><h2>Playlist</h2><button class="mix" data-act="newpl">${icon('plus')} Buat playlist</button></div><div class="coll">
  <a class="liked-card" href="#suka"><svg aria-hidden="true"><use href="#i-heart"/></svg><b>Lagu disukai</b><span>${S.liked.size} lagu</span></a>
  ${S.playlists.map(p=>{const f=p.tracks.find(t=>TR[t]);return `<a class="card" href="#daftar-${esc(p.id)}"><div class="art" style="display:grid;place-items:center">${f?img(TR[f].album,'',184):'<svg aria-hidden="true" style="width:40px;height:40px;color:var(--muted)"><use href="#i-list"/></svg>'}</div><b>${esc(p.name)}</b><span>${p.tracks.length} lagu</span></a>`}).join('')}
  </div>
  ${pinned.length?`<section class="sec"><div class="sec-h"><h2>Spotify tersimpan</h2></div>${spotifyCards(pinned)}</section>`:''}
  <section class="sec"><div class="sec-h"><h2>Album pilihan</h2></div><div class="scroller">${C.albums.map(card).join('')}</div></section>`}
function youtubeLinkId(value){
  let url;
  try{url=new URL(value.trim())}catch(e){return null}
  if(url.protocol!=='https:'&&url.protocol!=='http:')return null;
  const host=url.hostname.toLowerCase();
  const [,kind,segment]=url.pathname.split('/');
  let id;
  if(host==='youtu.be')id=kind;
  if(['www.youtube.com','youtube.com','m.youtube.com','music.youtube.com'].includes(host)){
    id=kind==='watch'?url.searchParams.get('v'):['shorts','live','embed'].includes(kind)?segment:null;
  }
  return okVid(id)?id:null;
}
function ingestYtLink(vid){
  return TR['yt-'+vid]?.id||ingestYt({
    id:vid,
    snippet:{title:'Video YouTube',channelTitle:'YouTube',
      thumbnails:{medium:{url:`https://i.ytimg.com/vi/${vid}/mqdefault.jpg`}}}
  });
}
// Public Spotify discovery, kept separate from full-track queues.
const spKinds={track:'Lagu',album:'Album',artist:'Artis',playlist:'Playlist',show:'Podcast',episode:'Episode'};
const spCache=new Map();
let spTimer,spController,spTab='track',spQuery='';

const spLink=(kind,id)=>`https://open.spotify.com/${kind}/${id}`;
const spRoute=(kind,id)=>`#spotify-${kind}-${id}`;
async function spFetch(kind,q,signal,importing=false){
  const params=new URLSearchParams({kind,q,lang:document.documentElement.lang});
  if(importing)params.set('import','1');
  const response=await fetch(apiHost+'/api/spotify?'+params,{signal});
  if(!response.ok)throw Error('Spotify');
  return response.json();
}
// Collapse duplicate releases in search only. Keep alternate editions and playlist order.
function sameRecording(a,b){
  if(!a.artist||!b.artist||!a.seconds||!b.seconds||Math.abs(a.seconds-b.seconds)>5)return false;
  return normalizeSong(cleanTitle(a.name))===normalizeSong(cleanTitle(b.name))&&
    normalizeSong(a.artist.replace(/ - Topic$/i,''))===normalizeSong(b.artist.replace(/ - Topic$/i,''));
}
function distinctResults(items,seen=[]){
  return items.filter(t=>{
    if(t.kind!=='track')return true;
    if(seen.some(other=>sameRecording(t,other)))return false;
    seen.push(t);
    return true;
  });
}
function spShelf(kind,q){
  const key=JSON.stringify([kind,q,document.documentElement.lang]);
  if(key!==spQuery){
    spQuery=key;spTab='track';
    clearTimeout(spTimer);spTimer=null;spController?.abort();spController=null;
  }
  const snapshot=kind==='playlist'&&pinned.find(x=>x.id===q&&x.items?.length);
  if(snapshot)spCache.set(key,{title:snapshot.name,items:snapshot.items,until:Infinity});
  const entry=spCache.get(key);
  if(!entry||entry.until<Date.now()){
    if(!spController&&!spTimer)spTimer=setTimeout(async()=>{
      spTimer=null;
      const controller=spController=new AbortController();
      let data;
      try{data=await spFetch(kind,q,controller.signal)}
      catch{data={error:true}}
      if(controller.signal.aborted)return;
      spController=null;
      if(spCache.size>=24)spCache.delete(spCache.keys().next().value);
      if(kind==='search'&&data.items)data.items=distinctResults(data.items);
      spCache.set(key,{...data,until:Date.now()+180000});
      if(key===spQuery&&$('#spResults')){rerender();prepareSearchResult()}
    },kind==='search'?550:0);
    return '<section class="sec" id="spResults"><p role="status">Memuat…</p></section>';
  }
  const title=entry.title||'Spotify';
  const header=kind==='search'?'<section class="sec" id="spResults">':`<section class="sec" id="spResults"><div class="sec-h"><h2>${esc(title)}</h2>
    ${q==='0000000000000000000000'?'':`<a href="${esc(spLink(kind,q))}" target="_blank" rel="noopener">Spotify ↗</a>`}</div>`;
  if(entry.error)return header+'<p>Spotify belum bisa dihubungi.</p><button class="chip" data-sp-retry>Coba lagi</button></section>';
  const tabs=Object.keys(spKinds).filter(k=>entry.items.some(i=>i.kind===k));
  if(!tabs.length)return header+'<p>Hasil Spotify kosong.</p></section>';
  if(!tabs.includes(spTab))spTab=tabs[0];
  const chips=tabs.length>1?`<div class="moods">${tabs.map(k=>`<button class="chip" aria-pressed="${k===spTab}" data-sp-tab="${k}">${spKinds[k]}</button>`).join('')}</div>`:'';
  const inLibrary=pinned.some(x=>x.id===q);
  const pin=['artist','playlist','album'].includes(kind)?`<button class="chip pinSpotify" data-act="pinSpotify" data-kind="${kind}" data-id="${q}" data-title="${esc(title)}" data-cover="${esc(https(entry.items[0]?.image))}">${inLibrary?'Hapus dari koleksi':'+ Simpan ke koleksi'}</button>`:'';
  const importButton=kind==='playlist'&&!snapshot?`<button class="chip" data-act="importList" data-provider="spotify" data-source="${q}">${icon('list')} Impor playlist Spotify</button>`:'';
  return header+pin+importButton+(snapshot?'<p class="small">'+snapshot.items.length+' · '+languageUI.text('Salinan playlist')+'</p>':'')+chips+entry.items.filter(i=>i.kind===spTab).map(i=>{
    const media=['track','episode'].includes(i.kind);
    const url=spLink(i.kind,i.id);
    return `<div class="sp-row">
      <img loading="lazy" width="46" height="46" alt="" src="${esc(https(i.image)||'/icon192.png')}">
      ${i.kind==='track'?`<button class="sp-song" data-song data-cover="${esc(https(i.image))}" data-title="${esc(i.name)}" data-artist="${esc(i.artist)}" data-seconds="${i.seconds}"><span><b>${esc(i.name)}</b><small>${esc(i.artist)} · ${fmt(i.seconds)}</small></span>${android?'<span class="chip" data-sp-menu>•••</span>':'<span class="chip">Putar</span>'}</button>`:
        `<a href="${esc(media?url:spRoute(i.kind,i.id))}" ${media?'target="_blank" rel="noopener"':''}><b>${esc(i.name)}</b><small>${esc(i.artist||spKinds[i.kind])}</small></a><a class="chip" href="${esc(media?url:spRoute(i.kind,i.id))}">Buka</a>`}
    </div>`;
  }).join('')+'</section>';
}
let matchRequest=0,chartQueue=null;
const matches=new Map();
const normalizeSong=s=>String(s).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
// Keep version labels from the source separate from the title shown in the catalog.
function sourceScore(v,name,artist,seconds,tolerance){
  const sn=v.snippet;
  if(!sn||v.status?.embeddable===false||(sn.liveBroadcastContent&&sn.liveBroadcastContent!=='none'))return -Infinity;
  const title=normalizeSong(matchTitle(name,artist));
  const by=normalizeSong(artist.split(', ')[0]);
  const channel=normalizeSong(sn.channelTitle);
  const raw=sn.title+' '+sn.channelTitle;
  const length=isoDur(v.contentDetails?.duration);
  const diff=+seconds?Math.abs(length-seconds):0;
  if(!title||!by||!normalizeSong(sn.title).includes(title)||!normalizeSong(raw).includes(by)
    ||length<45||length>900||diff>tolerance)return -Infinity;
  const editions=[/\b(?:karaoke|karoke|instrumental|minus\s*(?:one|1)|backing track|tanpa vokal|no vocals?|vocals? removed|sing along|karaok[eé]|instrumentalia|backing vocals only|minus vokal|without vocals?|no voice)\b/i,
    /\b(?:cover|tribute)\b/i,/\b(?:sped up|slowed|reverb|nightcore|8d)\b/i,
    /\b(?:remix|mashup)\b/i,/\b(?:live|concert)\b/i,/\b(?:acoustic|akustik)\b/i];
  if(editions.some(re=>re.test(raw)&&!re.test(name+' '+artist)))return -Infinity;
  const artistChannel=channel.includes(by);
  const topic=/ - Topic$/i.test(sn.channelTitle);
  const official=/\bofficial (audio|lyric|lyrics|visualizer)/i.test(sn.title);
  return (artistChannel?65:0)+(topic?45:0)+(official?25:0)+(normalizeSong(sn.title)===title?8:0)-diff*2;
}
async function catalogVersions(name,artist){
  const q=(name+' '+artist).trim().slice(0,100);
  const data=await yt('search',{part:'id',type:'video',videoCategoryId:'10',videoEmbeddable:'true',videoSyndicated:'true',maxResults:'15',regionCode:YT.region,q});
  const ids=data.items.map(x=>x.id?.videoId).filter(okVid);
  if(!ids.length)return [];
  const videos=await yt('videos',{part:YT_PARTS,id:ids.join(',')});
  return videos.items||[];
}
const cleanTitle=name=>name.replace(/\s*[(\[](?:feat\.?|ft\.?|featuring|with)\s+[^)\]]*[)\]]/gi,'').trim();
function matchTitle(name,artist){
  const title=cleanTitle(name);
  const parts=title.split(/\s+[-–—]\s+/);
  if(parts.length===2&&(normalizeSong(parts[0])===normalizeSong(parts[1])||
      normalizeSong(parts[0])===normalizeSong(artist.split(', ')[0])))return parts[1];
  return title;
}
const pendingMusic=new Map();
function musicSearch(query){
  const key=query.trim().toLowerCase().slice(0,100);
  if(!pendingMusic.has(key)){
    pendingMusic.set(key,fetchMusic(query).finally(()=>pendingMusic.delete(key)));
  }
  return pendingMusic.get(key);
}
async function fetchMusic(query){
  const result=await nativeAudio.recordings({query:query.slice(0,100)});
  return result.items.filter(v=>okVid(v.id)&&v.name&&v.artist).map(v=>({
    id:v.id,snippet:{title:v.name,channelTitle:v.artist,thumbnails:{high:{url:v.image}}},
    contentDetails:{duration:'PT'+v.seconds+'S'}
  }));
}
async function versions(name,artist,seconds,tolerance){
  let songs=[];
  if(android){
    try{
      const title=matchTitle(name,artist);
      const primary=artist.split(', ')[0];
      const matched=()=>songs.some(v=>Number.isFinite(sourceScore(v,name,artist,seconds,tolerance??60)));
      songs=await musicSearch(title+' '+primary);
      if(matched())return songs;
      // Some releases are indexed by title only. Recheck artist, edition and duration.
      const extra=await musicSearch(title);
      songs=[...songs,...extra.filter(v=>!songs.some(song=>song.id===v.id))];
      if(matched())return songs;
    }catch{ /* Older APKs and temporary search errors use the server catalog. */ }
  }
  try{
    const other=await catalogVersions(matchTitle(name,artist),artist);
    return [...songs,...other.filter(v=>!songs.some(song=>song.id===v.id))];
  }catch(error){
    if(songs.length)return songs;
    throw error;
  }
}
async function resolveTrack({name,artist,seconds,image,id:key}){
  const title=normalizeSong(matchTitle(name,artist)),by=normalizeSong(artist.split(', ')[0]);
  if(!title||!by)throw Error();
  const choice=key&&store.get('recordingChoices',{})[key];
  if(choice&&okVid(choice.id)){
    const preferred=TR['yt-'+choice.id]?.id||ingestYt(choice);
    if(preferred){Object.assign(TR[preferred],{spotifyId:key,catalogTitle:name,catalogArtist:artist});return preferred}
  }
  const tolerance=Number(prefs.tolerance||30);
  const candidates=Object.values(TR).filter(t=>(t.curated||(key&&t.spotifyId===key&&t.matchVersion===2))&&
    normalizeSong(cleanTitle(t.title))===title&&normalizeSong((t.catalogArtist||AR[t.artist].name).split(', ')[0])===by&&
    (!seconds||!t.duration||Math.abs(t.duration-seconds)<=tolerance));
  const known=candidates.find(t=>downloaded.has(t.vid))||candidates[0];
  if(known)return known.id;
  const cached=searchMatches({name,artist,seconds});
  const choices=cached.length?cached:await versions(name,artist,seconds,tolerance);
  const ranked=choices.map(v=>({v,score:sourceScore(v,name,artist,seconds,tolerance)}))
    .filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score);
  const best=ranked[0]?.v;
  const id=ingestYt(best);
  if(!id){
    const wanted=normalizeSong(matchTitle(name,artist));
    const alternatives=choices.filter(v=>wanted&&normalizeSong(v.snippet?.title||'').includes(wanted));
    throw Object.assign(Error(),{reason:'noMatch',choices:alternatives});
  }
  if(!TR[id].curated){
    const album=AL[TR[id].album];
    if(https(image))album.img=album.imgS=image;
    TR[id].title=name;
    album.title=name;
    TR[id].matchVersion=2;
    TR[id].catalogArtist=artist;
    if(key)TR[id].spotifyId=key;
  }
  return id;
}
function matchSong(t){
  const key=t.id||JSON.stringify([t.name,t.artist,t.seconds]);
  if(!matches.has(key))matches.set(key,resolveTrack(t).catch(e=>{matches.delete(key);throw e}));
  return matches.get(key);
}
function warmRecording(id,prime=false){
  const song=TR[id];
  if(!android||!song||song.personal||song.audioUrl||downloaded.has(song.vid)||document.hidden)return;
  return nativeAudio.command({action:prime?'prime':'warm',vid:song.vid}).then(()=>true,()=>false);
}
// Only reuse a catalog hit when the recording identity and duration agree.
function searchMatches({name,artist,seconds}){
  if(!seconds||!onHash('#cari'))return [];
  const key=S.query.trim().toLowerCase();
  const result=YT.search[key];
  // Reuse a fresh recording across spelling changes without repeating the provider lookup.
  const videos=new Map();
  for(const entry of [result,...Object.values(YT.search)]){
    if(!entry?.videos||entry.until<=Date.now())continue;
    for(const v of entry.videos)if(v.snippet&&!videos.has(v.id))videos.set(v.id,v);
  }
  const title=normalizeSong(matchTitle(name,artist)),by=normalizeSong(artist.split(', ')[0]);
  return [...videos.values()].filter(v=>{
    const meta=ytMeta(v.snippet);
    return normalizeSong(cleanTitle(meta.title))===title&&normalizeSong(meta.artist.split(', ')[0])===by&&
      Number.isFinite(sourceScore(v,name,artist,seconds,Math.min(5,Number(prefs.tolerance||30))));
  });
}
async function prepareSearchResult(){
  const key=spQuery;
  const ready=()=>android&&key&&key===spQuery&&onHash('#cari')&&!document.hidden&&!S.loading&&
    prefs.warmChart!==false&&rememberHistory&&!navigator.connection?.saveData;
  if(!ready())return;
  const [kind,q]=JSON.parse(key);
  if(kind!=='search'||q!==S.query.trim())return;
  const first=spCache.get(key)?.items?.find(t=>t.kind==='track');
  if(!first||!searchMatches(first).length)return;
  try{
    if(!(await nativeAudio.networkInfo()).unmeteredWifi||!ready())return;
    const id=await matchSong(first);
    if(ready())await warmRecording(id,true);
  }catch{ /* Playback can still resolve the track on tap. */ }
}
// Prime one stream per chart in the temporary playback cache, skipping offline files.
const warmedCharts=new Set();
let warmTimer;
function planWarmup(){
  clearTimeout(warmTimer);
  if(!android||prefs.warmChart===false||!rememberHistory||navigator.connection?.saveData)return;
  warmTimer=setTimeout(async()=>{
    const region=chartRegion,tracks=charts.get(region)?.items;
    const key=region+'-'+tracks?.[0]?.id;
    if(!tracks?.length||warmedCharts.has(key)||document.hidden||S.loading||!rememberHistory||
       !['beranda','populer'].includes(document.body.dataset.page)||originLayer)return;
    try{
      if(!(await nativeAudio.networkInfo()).unmeteredWifi||prefs.warmChart===false)return;
      for(const track of tracks.slice(0,3)){
        if(region!==chartRegion||document.hidden||S.loading||!rememberHistory||prefs.warmChart===false)return;
        let id;
        try{id=await matchSong(track)}catch{continue}
        if(downloaded.has(TR[id]?.vid))continue;
        if(region!==chartRegion||document.hidden||S.loading||!rememberHistory||prefs.warmChart===false)return;
        if(!await warmRecording(id,true))continue;
        warmedCharts.add(key);
        break;
      }
    }catch{ /* A failed warmup never blocks a tap. */ }
  },900);
}
// Start matching on touch. The click reuses the same promise, and only it can start playback.
view.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  const song=e.target.closest('[data-song]');
  if(android&&song){
    const index=[...view.querySelectorAll('[data-song]')].indexOf(song);
    const track=spCache.get(spQuery)?.items.filter(t=>t.kind==='track')[index];
    if(track)matchSong(track).then(warmRecording).catch(()=>{});
    return;
  }
  const b=e.target.closest('[data-act=spHit],[data-act=spMenu]');
  if(!b){
    const row=e.target.closest('[data-act=play],[data-act=playctx],[data-act=original],[data-act=chartplay]');
    if(row)warmRecording(row.dataset.track||row.dataset.id||row.dataset.ctx?.split(',')[0]);
    return;
  }
  const track=charts.get(b.dataset.region)?.items?.[b.dataset.rank];
  if(track)matchSong(track).then(warmRecording).catch(()=>{});
},{passive:true});
function handleChart(button,menu){
  const {region,rank}=button.dataset,items=charts.get(region)?.items;
  if(items?.[rank])playCatalogSong(button,items[rank],menu,items.slice(+rank+1));
}
async function playCatalogSong(button,track,menu=false,remaining=[]){
  const {title,artist,seconds,cover}=button.dataset;
  const token=++matchRequest;
  button.disabled=true;button.setAttribute('aria-busy','true');
  if(!menu)setLoading(true);
  try{
    const id=await matchSong(track||{name:title,artist,seconds,image:cover});
    if(token!==matchRequest)return;
    if(menu){songMenu(TR[id]);return}
    playList([id],id,'spotify-match');
    chartQueue={remaining,queue:S.queue};
    if(!android)prepareChartNext();
  }catch(error){
    if(token===matchRequest&&error.reason!=='noMatch'){
      toast(ytWhy(error)==='quota'?label('Batas pencarian tercapai. Coba lagi nanti.','Search limit reached. Try again later.'):
        label('Pencarian audio gagal. Coba lagi.','Audio search unavailable. Please retry.'),
        {label:label('Coba lagi','Retry'),fn:()=>playCatalogSong(button,track,menu,remaining)});
    }else if(token===matchRequest){
      const target={spotifyId:track?.id,title:track?.name||title,catalogArtist:track?.artist||artist,duration:track?.seconds||seconds,remaining};
      if(error.choices?.length)chooseRecording(target,error.choices);
      else toast(label('Rekaman belum tersedia.','Recording unavailable.'),{
        label:label('Cari ulang','Search again'),fn:()=>{S.query=target.title;$('#qInput').value=S.query;location.hash='#cari';rerender()}
      });
    }
  }finally{
    if(token===matchRequest&&!menu)setLoading(false);
    button.disabled=false;button.removeAttribute('aria-busy');
  }
}
// Resolve playlist entries before extending a queue with similar music.
let pendingNext;
const artistOf=t=>normalizeSong((t.catalogArtist||AR[t.artist]?.name||'').split(', ')[0]);
function canContinue(manual=false){
  if(S.ctxKey==='studio'||S.ctxKey==='together'||(party?.connected&&!party.host))return false;
  if(manual)return S.repeat!=='all'||S.queue.length===1;
  return !S.sleepAtEnd&&S.repeat==='off'&&!party?.connected;
}
async function relatedTracks(seed,valid){
  const artist=artistOf(seed),genre=AL[seed.album]?.genre;
  const seen=new Set(S.queue.map(id=>normalizeSong(TR[id]?.title)));
  const fresh=t=>playable(t.id)&&!seen.has(normalizeSong(t.title))&&
    (!prefs.avoidRepeat||!heardSession.has(t.id))&&!!t.personal===!!seed.personal&&!!t.original===!!seed.original;
  const local=Object.values(TR).filter(fresh);
  const same=shuffled(local.filter(t=>artist&&artistOf(t)===artist));
  if(!same.length&&android&&seed.yt&&!seed.personal&&!seed.original&&artist&&navigator.onLine){
    const results=await musicSearch((seed.catalogArtist||AR[seed.artist].name).split(', ')[0]).catch(()=>[]);
    if(!valid())return [];
    for(const v of shuffled(results)){
      if(normalizeSong(v.snippet.channelTitle.split(', ')[0])!==artist||
         seen.has(normalizeSong(v.snippet.title))||/\b(karaoke|instrumental|cover|tribute)\b/i.test(v.snippet.title))continue;
      const id=ingestYt(v);
      if(id&&fresh(TR[id]))same.push(TR[id]);
      if(same.length===4)break;
    }
  }
  const pool=shuffled(local.filter(t=>t.curated||t.personal||t.original||downloaded.has(t.vid)||t.spotifyId));
  const picks=[];
  for(const t of [...same,...pool.filter(t=>genre&&AL[t.album]?.genre===genre),...pool]){
    if(!fresh(t))continue;
    seen.add(normalizeSong(t.title));picks.push(t.id);
    if(picks.length===4)break;
  }
  return picks;
}
function prepareChartNext(manual=false){
  const queue=S.queue,index=S.qi,seed=cur();
  if(!seed||index!==queue.length-1||!canContinue(manual))return;
  if(pendingNext?.queue===queue&&pendingNext.index===index){
    if(manual)pendingNext.manual=true;
    return pendingNext.task;
  }
  const request={queue,index,manual};
  const allowRadio=()=>canContinue(request.manual)&&(request.manual||prefs.continueMusic!==false);
  const context=chartQueue?.queue===queue?chartQueue:null;
  const valid=()=>S.queue===queue&&S.qi===index&&index===queue.length-1&&cur()===seed;
  const task=(async()=>{
    let ids=[];
    for(let i=0;i<4&&context?.remaining.length;i++){
      const id=await matchSong(context.remaining[0]).catch(()=>null);
      if(!valid())return;
      context.remaining.shift();
      if(id&&!queue.includes(id)){ids=[id];break}
    }
    if(!ids.length){
      if(!allowRadio())return;
      ids=await relatedTracks(seed,valid);
      if(!allowRadio())return;
    }
    if(!valid()||!canContinue(request.manual)||!ids.length)return;
    queue.push(...ids);S.base.push(...ids);
    renderQueue();saveSession();saveRemoteSoon();
    if(rememberHistory&&prefs.warmChart!==false&&!navigator.connection?.saveData)warmRecording(ids[0],true);
  })().finally(()=>{if(pendingNext?.task===task)pendingNext=null});
  request.task=task;pendingNext=request;
  return task;
}

document.addEventListener('error',e=>{
  if(e.target.complete&&e.target.matches?.('.offline-row img,.np-cov img,.qi img,.tp img,.sp-row img')&&!e.target.src.endsWith('/icon192.png'))e.target.src='icon192.png';
},true);
view.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-sp-retry')){spCache.delete(spQuery);rerender()}
  if(b.dataset.spTab){spTab=b.dataset.spTab;rerender()}
  if(b.hasAttribute("data-song")){
    const tracks=spCache.get(spQuery)?.items.filter(t=>t.kind==='track')||[];
    const idx=[...view.querySelectorAll('[data-song]')].indexOf(b);
    playCatalogSong(b,tracks[idx],!!e.target.closest('[data-sp-menu]'),spQuery&&JSON.parse(spQuery)[0]==='search'?[]:tracks.slice(idx+1));
  }
});


function suggestions(query){
  const q=normalizeSong(query);
  const tracks=[...(charts.get(chartRegion)?.items||[]),...C.tracks.map(t=>({name:t.title,artist:AR[t.artist].name})),...S.history.map(id=>TR[id]).filter(Boolean).map(t=>({name:t.title,artist:AR[t.artist].name}))];
  const names=[...new Set(tracks.flatMap(t=>[t.name,t.artist]).filter(Boolean))];
  const options=q?names.filter(n=>normalizeSong(n).startsWith(q)&&normalizeSong(n)!==q).slice(0,4):S.history.map(id=>TR[id]?.title).filter(Boolean).slice(0,4);
  if(!options.length)return '';
  return `<div class="suggest">${!query?'<h2>Terakhir diputar</h2>':''}${options.map(n=>`<button data-act="q" data-q="${esc(n)}">${icon('search')}<span>${esc(n)}</span>${icon('up')}</button>`).join('')}</div>`;
}
function vSearch(){
  const spotify=S.query.trim().match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|playlist|album|artist|show|episode)\/([a-zA-Z0-9]{22})(?:[?#/]|$)/);
  if(spotify)return spShelf(spotify[1],spotify[2]);
  const linkId=youtubeLinkId(S.query);
  if(linkId){
    const id=ingestYtLink(linkId);
    return `<h1 style="margin:6px 0 20px">Tautan YouTube</h1>
      <section class="sec">${rows([id],{key:'yt-link',head:true})}</section>`;
  }
  const query=S.query.trim().toLowerCase();
  if(!query)return suggestions('')+`<section class="sec">
    <div class="moods"><a class="chip" href="#spotify-playlist-37i9dQZEVXbObFQZ3JLcXt">Top 50 Indonesia</a>
    <a class="chip" href="#spotify-playlist-37i9dQZEVXbMDoHDwVN2tF">Top 50 Global</a>
    <a class="chip" href="#spotify-playlist-37i9dQZF1DXcBWIGoYBM5M">Today's Top Hits</a></div></section>
    <div class="sec-h"><h2>Cari berdasarkan artis</h2></div>
    <div class="moods">${C.artists.map(a=>`<button class="chip" data-act="q" data-q="${esc(a.name)}">${esc(a.name)}</button>`).join('')}</div>${albumShelf(C.albums)}`;
  const albums=C.albums.filter(a=>[a.title,AR[a.artist].name].some(x=>x.toLowerCase().includes(query)));
  const tracks=C.tracks.filter(t=>t.title.toLowerCase().includes(query)).map(t=>t.id);
  const search=ytSearch(S.query);
  const shelf=query.length>=2&&query.length<=100?spShelf('search',S.query.trim()):'';
  const catalog=shelf?spCache.get(spQuery):null;
  const seen=spTab==='track'?(catalog?.items||[]).filter(t=>t.kind==='track'):[];
  const unique=ids=>distinctResults(ids.map(id=>{
    const t=TR[id];
    return {kind:'track',id,name:t.title,artist:t.catalogArtist||AR[t.artist]?.name,seconds:t.duration};
  }),seen).map(t=>t.id);
  if(search?.st==='err'){
    const needle=normalizeSong(query);
    if(needle)for(const t of Object.values(TR)){
      if(!t.yt||t.curated||!playable(t.id))continue;
      const artist=t.catalogArtist||AR[t.artist]?.name||'';
      if(normalizeSong(t.title+' '+artist).includes(needle)||normalizeSong(artist+' '+t.title).includes(needle))tracks.push(t.id);
      if(tracks.length>=16)break;
    }
  }
  const local=unique(tracks);
  const results=search&&{...search,ids:unique(search.ids)};
  const hasResults=local.length||albums.length||catalog?.items?.length;
  const pending=shelf&&(!catalog||catalog.until<Date.now());
  const hideEmptyShelf=!pending&&catalog&&!catalog.items?.length&&(hasResults||results?.ids.length||search?.st==='err');
  const extra=pending&&results?.st==='err'?'':ytSearchBlock(results,hasResults);
  return suggestions(query)+`${hideEmptyShelf?'':shelf}${albumShelf(albums)}${local.length?rows(local,{key:'matches'}):''}${extra}`;
}
function lyricsHTML(t,big){
  if(!t)return `<p class="lyr-note">Putar lagu untuk melihat liriknya di sini.</p>`;
  if(t.personal&&!t.lyrics)return '<p class="lyr-note">'+label('Pilih berkas .lrc dari menu lagu.','Load an .lrc file from the song menu.')+'</p>';
  if(t.remote){
    if(prefs.noLyrics&&t.lyrics===undefined)return '<p class="lyr-note">'+label('LRCLIB dinonaktifkan. Muat .lrc dari menu lagu.','LRCLIB disabled. Load .lrc from the song menu.')+'</p>';
    if(t.lyrics===undefined)return `<div class="lyr-loading" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="lyr-note">Mencari lirik ${esc(t.title)}…</p>`;
    if(!t.lyrics)return `<div class="instr"><b>${t.lyrErr?'Lirik gagal dimuat':t.lyrMiss?'Lirik belum tersedia':'Lagu instrumental'}</b><p class="lyr-note" style="margin:0">${t.lyrErr?'LRCLIB tidak bisa dihubungi saat ini.':t.lyrMiss?`Lirik ${esc(t.title)} belum ada di LRCLIB, basis data lirik terbuka.`:`LRCLIB mencatat ${esc(t.title)} sebagai lagu tanpa lirik.`}</p>${prefs.noLyrics?'':'<button class="btn" data-act="retryLyrics">'+label('Coba lagi','Retry lyrics')+'</button>'}</div>`;
    if(t.plain)return `<div class="lyrics plain">${t.lyrics.map(l=>`<p>${esc(l.text)}</p>`).join('')}</div><p class="lyr-note">Lirik ini tanpa penanda waktu, jadi tidak berjalan mengikuti lagu. Sumber: LRCLIB.</p>`;
    return `<div class="lyrics">${t.lyrics.map((l,i)=>`<button data-act="seek" data-t="${l.t}" data-i="${i}">${lyricContent(l)}</button>`).join('')}</div><p class="lyr-note">${big?'Ketuk baris lirik untuk lompat ke bagian itu. ':''}Sumber lirik: ${t.customLrc?'LRC':t.catalogLyrics?'Alun':'LRCLIB'}.</p>`}
  if(!t.lyrics)return `<div class="instr"><b>Lagu instrumental</b><p class="lyr-note" style="margin:0">${esc(t.title)} tidak punya lirik. ${big?'Visualizer di sebelah kiri mengikuti suaranya.':'Buka tampilan penuh untuk melihat visualizer.'}</p></div>`;
  return `<div class="lyrics">${t.lyrics.map((l,i)=>`<button data-act="seek" data-t="${l.t}" data-i="${i}">${lyricContent(l)}</button>`).join('')}</div>${big?'<p class="lyr-note">Ketuk baris lirik untuk lompat ke bagian itu.</p>':''}`}
function vNow(){
  const t=cur();
  if(!t)return `<div class="state"><h3>Belum ada lagu yang diputar</h3><p>Pilih lagu di beranda untuk mulai mendengarkan.</p><a class="btn" href="#beranda">Ke beranda</a></div>`;
  const a=AL[t.album];
  return `<div class="npv"><div class="npv-art"><div class="cov">${img(a.id,'',440)}</div><div><span class="small">${esc(a.title)}</span><h1>${esc(t.title)}</h1><a class="by" href="#artis-${esc(t.artist)}">${esc(AR[t.artist].name)}</a>${t.remote&&t.link?`<a class="src" href="${esc(t.link)}" target="_blank" rel="noopener">Diputar dari ${srcName(t)}</a>`:''}</div>
  <div class="track-tools">
    <button class="btn" data-act="story" title="Bagikan lirik">${icon('mic')} Lirik</button>
    <button class="btn" data-act="songMenu">Menu lagu</button>
    <button class="ibtn heart" data-act="like" data-like="${esc(t.id)}" aria-pressed="${S.liked.has(t.id)}" aria-label="Sukai lagu ini">${icon('heart')}</button>
    <button class="ibtn" data-act="playback" aria-label="${embedded?'Kecepatan putar':'Equalizer dan kecepatan'}">${icon('eq')}</button>
  </div></div><div id="bigLyr">${lyricsHTML(t,true)}</div></div>`}
const notFound=k=>`<div class="state"><h3>${k} tidak ditemukan</h3><p>Mungkin sudah dihapus atau tautannya keliru.</p><a class="btn" href="#beranda">Ke beranda</a></div>`;

const icon=name=>`<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const moods=[
  ['Senja','senja',[6,1,3,5,14,8]],
  ['Jalan malam','kota-tanpa-tidur',[15,9,16,11,13,12]],
  ['Santai','teras-sore',[4,6,7,2,10,3]],
  ['Penuh energi','getar-lantai',[8,13,11,16,9]],
  ['Fokus','gending-elektronik',[3,12,7,9,1,14]],
  ['Nostalgia','level-satu',[8,5,4,10,0,6]],
  ['Kasmaran','teras-sore',[6,4,1,11,3]],
  ['Patah hati','senja',[0,5,2,10,15,14]]
];
function moodTile([label,photo],index){
  return `<a class="mood-tile tone-${index}" href="#mix-${index}">
    <img src="art/${photo}.jpg" alt="" loading="lazy"><span>${label}</span>${icon('play')}</a>`;
}
function mixShelf(){
  return `<section class="sec"><div class="sec-h"><h2>Pilih suasana</h2><a href="#jelajah">Lihat semua</a></div>
    <div class="mood-strip">${moods.slice(0,5).map(moodTile).join('')}</div></section>`;
}
// Session messages carry playback state. Each device loads its own audio.
const label=(id,en)=>document.documentElement.lang==='id'?id:en;
let party=null;
// Local QR exchange. Never send SDP, images or camera frames to a QR service.
let codecPromise,scannerId=0,cameraStream,scanTimer;
function qrCodec(){
  if(!codecPromise)codecPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='qr-codec.js?v=3';
    script.onload=()=>resolve(window.AlunQR);
    script.onerror=()=>{codecPromise=null;script.remove();reject(Error())};
    document.head.append(script);
  });
  return codecPromise;
}
async function showInviteQR(session,code){
  const canvas=$('#inviteQR');
  canvas.hidden=true;
  try{
    const qr=await qrCodec();
    if(session!==party||session.connected||code!==$('#localCode').value)return;
    await qr.draw(canvas,code);
    if(session!==party||session.connected)return;
    // The encoder sets an inline pixel size. Keep its full bitmap for scanning.
    canvas.style.removeProperty('width');
    canvas.style.removeProperty('height');
    canvas.hidden=false;
    $('#qrHint').textContent=session.quick||session.relay?label('Pindai untuk bergabung','Scan to join'):
      session.host?label('1 · Minta teman memindai QR ini','1 · Ask your friend to scan this'):
        label('2 · Tunjukkan QR balasan ini ke pembuat sesi','2 · Show this reply to the host');
    $('#scanReply').hidden=session.quick||!session.host||session.relay;
    $('#inviteDetails').open=session.relay;
    $('#together').scrollTop=0;
  }catch{
    $('#inviteDetails').open=!session.quick;
    $('#qrHint').textContent=label('Gunakan kode teks di bawah.','Use the text code below.');
  }
}
function stopScan(){
  ++scannerId;clearTimeout(scanTimer);
  cameraStream?.getTracks().forEach(track=>track.stop());
  cameraStream=null;
  $('#qrCamera').srcObject=null;
}
const qrDialog=$('#qrDialog');
qrDialog.onclose=stopScan;
$('#cancelScan').onclick=()=>qrDialog.close();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&qrDialog.open){
    stopScan();
    $('#scanMessage').textContent=label('Buka ulang pemindai untuk memakai kamera atau pilih gambar.','Reopen the scanner to resume the camera or choose an image.');
  }
});
async function openScan(){
  stopScan();
  const token=scannerId,session=party,video=$('#qrCamera'),message=$('#scanMessage');
  const frame=document.createElement('canvas'),ctx=frame.getContext('2d',{willReadFrequently:true});
  qrDialog.showModal();
  const active=()=>qrDialog.open&&session===party&&!session?.connected&&$('#qrFile').onchange===readFile;
  const guide=label('Arahkan kamera ke QR Alun atau pilih gambar.','Point at an Alun QR or choose an image.');
  const invalid=label('QR tidak sesuai. Pilih undangan Alun yang benar.','Wrong QR. Choose the correct Alun invitation.');
  message.textContent=guide;
  function accept(code){
    if(!active())return;
    if(!session&&quickPattern.test(code)){
      qrDialog.close();
      startQuick(code);
      return;
    }
    if(/^[\w-]{12}$/.test(code)){
      if(session)throw Error();
      if(!$('#joinRoom')){
        message.textContent=label('Server ruang online belum diatur.','Online rooms are not configured.');return;
      }
      qrDialog.close();openRoom(false,2,code);return;
    }
    const desc=JSON.parse(atob(code.slice(6)));
    if(desc?.type!==(session?'answer':'offer')||typeof desc.sdp!=='string'||
       !desc.sdp.includes('m=application ')||/m=(audio|video) /.test(desc.sdp))throw Error();
    if(!session)$('#joinOffer').click();
    qrDialog.close();
    if(!party)return;
    $('#remoteCode').value=code;
    $('#acceptCode').click();
  }
  function decode(qr,image,w,h,max){
    const ratio=Math.min(1,max/Math.max(w,h));
    frame.width=Math.round(w*ratio);frame.height=Math.round(h*ratio);
    ctx.drawImage(image,0,0,frame.width,frame.height);
    return qr.read(ctx.getImageData(0,0,frame.width,frame.height));
  }
  $('#qrFile').onchange=readFile;
  async function readFile(e){
    const file=e.target.files[0];e.target.value='';
    if(!file||!active())return;
    let image;
    try{
      if(file.size>16*1024*1024)throw Error();
      image=await createImageBitmap(file);
      const qr=await qrCodec();
      const size=Math.min(1800,Math.max(image.width,image.height));
      let code;
      for(const factor of [1,.9,.76,.61]){
        code=decode(qr,image,image.width,image.height,size*factor);
        if(code)break;
      }
      if(!code)throw Error();
      accept(code);
    }catch{message.textContent=invalid}
    finally{image?.close()}
  };
  try{
    const qr=await qrCodec();
    if(token!==scannerId||!active())return;
    const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280}}});
    if(token!==scannerId||!active()){stream.getTracks().forEach(t=>t.stop());return}
    cameraStream=stream;
    video.srcObject=stream;
    await video.play();
    let sample=0;
    function scan(){
      if(token!==scannerId||!active())return;
      try{
        if(video.readyState>=2){
          // Vary the sampling grid so dense SDP codes don't stay aligned with the same pixels.
          const size=Math.min(1280,Math.max(video.videoWidth,video.videoHeight));
          const code=decode(qr,video,video.videoWidth,video.videoHeight,size*[1,.9,.76,.61][sample++%4]);
          if(code)accept(code);
        }
      }catch{message.textContent=invalid}
      if(active())scanTimer=setTimeout(scan,260);
    }
    scan();
  }catch{
    if(token===scannerId){stopScan();message.textContent=label('Kamera tidak tersedia. Pilih gambar QR.','Camera unavailable. Choose a QR image.')}
  }
}
$('#scanJoin').onclick=$('#scanReply').onclick=$('#scanOffer').onclick=openScan;
$('#scanJoin').textContent=$('#scanOffer').textContent=label('Pindai QR','Scan QR');
$('#scanReply').textContent=label('Pindai QR balasan','Scan reply QR');
$('#qrHeading').textContent=label('Pindai QR Alun','Scan Alun QR');
$('#pickImage').textContent=label('Pilih gambar QR','Choose QR image');
$('#pickImage').onclick=()=>$('#qrFile').click();
$('#inviteDetails summary').textContent=label('Kode teks','Text code');


const peerStatus=text=>{$('#peerStatus').textContent=text};
function setWaiting(){
  $('#offerActions').hidden=$('#duetNote').hidden=$('#together .duet').hidden=true;
  $('#leaveParty').hidden=false;
  $('#together').scrollTop=0;
}
function leaveParty(reason){
  const prev=party;
  if(prev)cancelStart(prev);
  party=null;
  $('#roomLatency').hidden=true;
  if(android&&prev?.connected)sendOptions();
  if(prev){clearInterval(prev.ping);clearInterval(prev.clock);clearTimeout(prev.timeout);clearTimeout(prev.retry);if(prev.relay)prev.pc.close(1000);else prev.pc.close()}
  $('#quickInvite').hidden=true;$('#quickCopy strong').textContent='';
  $('#inviteDetails').hidden=false;
  $('#duetNote').hidden=$('#together .duet').hidden=false;
  $('#offerActions').hidden=false;$('#copyCode').textContent='Salin kode';$('#partyBadge').hidden=true;
  for(const el of ['localInvite','remoteInvite','leaveParty'])$('#'+el).hidden=true;
  if(qrDialog.open)qrDialog.close();
  $('#inviteQR').hidden=$('#scanReply').hidden=true;
  $('#localCode').value=$('#remoteCode').value='';
  peerStatus(reason);
  if(prev?.personal&&S.ctxKey==='together'){
    const {queue,base,qi,key,at}=prev.personal;
    S.queue=queue;S.base=base;S.ctxKey=key;
    loadIndex(qi,false,at);
  }
}

// The eight-character alias is registered only while waiting for a single guest.
const quickAlphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const quickPattern=/^[1A-HJ-NP-Z2-9][A-HJ-NP-Z2-9]{7}$/;
const quickId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>quickAlphabet[b%32]).join('');
$('#quickHost').textContent=label('Buat sesi','Create session');
$('#quickJoin').textContent=label('Gabung','Join');
$('#quickForm label').textContent=label('Atau masukkan kode teman','Or enter a friend’s code');
$('#advancedRooms summary').textContent=label('Cara lain untuk terhubung','Other ways to connect');
$('#makeOffer').textContent=label('Buat manual','Manual host');
$('#joinOffer').textContent=label('Gabung manual','Manual join');
$('#duetNote').textContent=label('Buat sesi lalu bagikan kode atau QR. Kedua perangkat perlu internet.','Create a session and share the code or QR. Both devices need internet.');
$('#directNote').textContent=label('Mode manual perlu dua kali pindai. Kode panjang bisa memuat alamat IP.','Manual mode needs two scans. Long codes can contain IP addresses.');
const quickNote=label('Sesi memakai server Alun atau PeerJS Cloud. Bagikan kode hanya ke teman tepercaya.','Sessions use Alun servers or PeerJS Cloud. Only share codes with a trusted friend.');
peerStatus(quickNote);
$('#quickHost').onclick=()=>startQuick();
$('#quickForm').onsubmit=e=>{
  e.preventDefault();
  const code=$('#quickInput').value.toUpperCase().replace(/[\s-]/g,'');
  if(!quickPattern.test(code)){
    peerStatus(label('Periksa 8 karakter kode teman.','Check your friend’s 8-character code.'));
    $('#quickInput').focus();return;
  }
  startQuick(code);
};
$('#quickCopy').onclick=async()=>{
  if(!party?.quick||!party.host)return;
  try{
    await navigator.clipboard.writeText(party.code);
    $('#quickCopy span').textContent=label('Tersalin','Copied');
  }catch{peerStatus(label('Ketik kode di perangkat teman.','Enter this code on the other device.'))}
};
function displayInvite(session,code){
  $('#localCode').value=code;
  $('#quickCopy strong').textContent=code.slice(0,4)+' '+code.slice(4);
  $('#quickCopy span').textContent=label('Salin kode','Copy code');
  $('#quickInvite').hidden=$('#localInvite').hidden=false;
  peerStatus(code.startsWith('1')?
    label('Lewat server · kode berlaku 5 menit','Via server · code expires in 5 minutes'):
    label('Koneksi langsung · kode berlaku 5 menit','Direct connection · code expires in 5 minutes'));
  showInviteQR(session,code);
}

// The server schedules a start only after both decks have loaded this exact round.
function prepared(session){
  const pending=session.pending;
  if(!pending||pending.id!==cur()?.vid||audio.error)return false;
  if(android)return !!audio.prepared;
  if(audio===videoDeck)return audio.ready&&[2,5].includes(audio.player?.getPlayerState())&&audio.player.getVideoData()?.video_id===pending.id;
  return audio.readyState>=3&&!audio.seeking;
}
function cancelStart(session){
  if(!session.pending)return;
  clearTimeout(session.pending.timer);
  clearTimeout(session.pending.expiry);
  session.pending=null;
  $('#partyBadge').removeAttribute('aria-busy');
}
function prepareStart(session,id,time,round){
  cancelStart(session);
  const pending=session.pending={id,time,round:round||Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')};
  const msg=label('Menunggu kedua pemutar siap…','Waiting for both players…');
  peerStatus(msg);
  $('#partyBadge').setAttribute('aria-busy','true');
  if(session.host)toast(msg);
  pending.expiry=setTimeout(()=>{
    if(party!==session||session.pending!==pending)return;
    cancelStart(session);
    const retry=label('Lagu belum siap. Host bisa menekan putar lagi.','Track not ready. The host can press play to retry.');
    peerStatus(retry);toast(retry);
  },45000);
}
function scheduleStart(session,round,startAt,serverTime,lag){
  const pending=session.pending;
  if(!pending||pending.round!==round||pending.timer||!startAt||!Number.isFinite(serverTime))return;
  const wait=startAt-serverTime-lag;
  const target=performance.now()+wait;
  pending.timer=setTimeout(()=>{
    if(party!==session||session.pending!==pending||cur()?.vid!==pending.id)return;
    cancelStart(session);
    session.started=round;
    peerStatus(label('Terhubung · Dengar berdua','Connected · Listening together'));
    const late=performance.now()-target;
    if(late>150)audio.currentTime=pending.time+late/1000;
    playAudio().catch(()=>toast(label('Ketuk putar untuk mulai.','Tap play to start.')));
  },Math.max(0,wait));
}
// Codes starting with 1 use HTTPS. Older eight-character codes still use PeerJS.
async function startQuick(join){
  if(party)return;
  if(join&&!join.startsWith('1'))return startDirect(join);
  const host=!join;
  const endpoint=apiHost+'/api/duo';
  const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let state=null,failures=0,nextPoll,controller;
  const session=party={host,https:true,quick:true,code:join,pc:{close(){
    clearTimeout(nextPoll);
    controller?.abort();
    if(session.code)send('leave').catch(()=>{});
  }}};
  const channel={label:'alun',get readyState(){return party===session?'open':'closed'},
    bufferedAmount:0,send:data=>{state=JSON.parse(data)},close:()=>session.pc.close()};
  bindChannel(session,channel);
  setWaiting();
  $('#inviteDetails').hidden=true;
  peerStatus(label('Menghubungkan…','Connecting…'));
  async function send(op){
    if(op==='host')session.broadcast?.();
    const request=controller=new AbortController();
    const timer=setTimeout(()=>request.abort(),5000);
    try{
      const response=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',
        keepalive:op==='leave',signal:request.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({op,code:session.code,token,sync:true,ready:prepared(session)?session.pending.round:null,
          state:op==='host'?state:undefined})});
      if(!response.ok)throw Object.assign(Error(),{status:response.status});
      return await response.json();
    }finally{clearTimeout(timer)}
  }
  const started=Date.now();
  async function poll(){
    if(session!==party)return;
    try{
      const sent=performance.now();
      const data=await send(!session.code?'create':host?'host':'guest');
      if(session!==party)return;
      if(!session.code){
        if(!/^1[A-HJ-NP-Z2-9]{7}$/.test(data.code))throw Error();
        session.code=data.code;
        displayInvite(session,data.code);
      }else if(typeof data.connected!=='boolean')throw Error();
      if(data.connected){
        const lag=Math.min(750,(performance.now()-sent)/2);
        session.sync=host?data.sync===true:true;
        if(!session.connected)channel.onopen();
        else if(failures)peerStatus(label('Terhubung kembali','Reconnected'));
        if(!host&&data.state){
          if(!data.state.paused)data.state.time+=lag/1000;
          channel.onmessage({data:JSON.stringify(data.state)});
        }
        scheduleStart(session,host?data.round:data.state?.round,data.startAt,data.now,lag);
      }else if(!host){
        peerStatus(label('Menunggu perangkat teman…','Waiting for your friend’s device…'));
      }
      failures=0;
    }catch(error){
      if(session!==party)return;
      if(!session.code){
        leaveParty('');
        return startDirect();
      }
      if([403,404,409,410].includes(error.status)||++failures>=4){
        const reason=error.status===409?label('Sesi sudah penuh.','Session is full.'):
          error.status===404||error.status===410?label('Sesi berakhir atau kode tidak ditemukan.','Session ended or code not found.'):
          label('Server sesi tidak merespons. Periksa internet dan coba lagi.','Session server unavailable. Check your internet and try again.');
        leaveParty(reason);
        if(join)$('#quickInput').value=join;
        return;
      }
      peerStatus(label('Menyambung kembali…','Reconnecting…'));
    }
    if(!session.connected&&Date.now()-started>(host?300000:30000)){
      leaveParty(label('Minta kode baru dan pastikan kedua perangkat membuka Alun.','Get a new code and keep Alun open on both devices.'));
      if(join)$('#quickInput').value=join;
      return;
    }
    nextPoll=setTimeout(poll,session.pending?350:session.connected?1200:host?2200:1000);
  }
  poll();
}
async function startDirect(join){
  if(party)return;
  const host=!join,code=join||quickId();
  const session=party={host,code,quick:true,pc:{}};
  $('#quickInput').value='';
  setWaiting();
  $('#inviteDetails').hidden=true;
  peerStatus(label('Menghubungkan…','Connecting…'));
  const fail=reason=>{
    if(party!==session)return;
    leaveParty(reason);
    if(join)$('#quickInput').value=join;
  };
  const serviceError=label('Layanan sesi tidak merespons. Periksa internet lalu coba lagi.','Session service unavailable. Check your internet and try again.');
  const directError=label('Koneksi langsung gagal. Coba satu Wi-Fi atau gunakan ruang Online jika tersedia.','Direct connection failed. Try the same Wi-Fi or use an Online room if available.');
  const missing=label('Sesi tidak ditemukan. Pastikan teman masih membuka sesi dan periksa kodenya.','Session not found. Ask your friend to keep the session open and check the code.');
  const expired=label('Kode kedaluwarsa. Buat sesi baru.','Code expired. Create a new session.');
  const room='alun-duo-'+code;
  let attempts=0;
  session.pc.close=()=>{
    clearTimeout(session.handshake);
    session.peer?.destroy();
  };
  function retry(reason){
    if(session!==party||session.connected||session.retry)return;
    if(++attempts>=3)return fail(reason);
    clearTimeout(session.handshake);
    clearTimeout(session.timeout);
    const old=session.peer;
    session.peer=null;session.channel=null;
    old?.destroy();
    peerStatus(label('Menyambung kembali…','Reconnecting…')+' ('+(attempts+1)+'/3)');
    session.retry=setTimeout(()=>{session.retry=null;connect()},attempts*800);
  }
  async function connect(){
    if(session!==party)return;
    if(session.expires&&Date.now()>=session.expires)return fail(expired);
    session.timeout=setTimeout(()=>retry(serviceError),10000);
    let peer;
    try{
      const {Peer}=await qrCodec();
      if(party!==session||session.retry||session.peer)return;
      peer=session.peer=new Peer(host?room:'alun-guest-'+quickId()+quickId(),{secure:true,debug:0});
    }catch{
      return fail(label('Pemutar tidak dapat membuka WebRTC. Perbarui browser atau Android System WebView.','Cannot start WebRTC. Update your browser or Android System WebView.'));
    }
    const current=()=>session===party&&session.peer===peer;
    function resetPending(){
      clearTimeout(session.handshake);
      const pending=session.channel;
      session.channel=null;
      pending?.close();
      peerStatus(label('Menunggu teman. Coba lagi dengan kode yang sama.','Waiting for a friend. Try again with the same code.'));
    }
    function attach(conn){
      if(!current()||session.connected||conn.label!=='alun'||conn.serialization!=='raw'){
        conn.close();return;
      }
      // Replace a stalled handshake without invalidating the host's invitation.
      if(session.channel)resetPending();
      const channel={
        label:'alun',get readyState(){return conn.open?'open':'closed'},
        get bufferedAmount(){return conn.dataChannel?.bufferedAmount||0},
        close:()=>conn.close(),send:data=>conn.send(data)
      };
      bindChannel(session,channel);
      const active=()=>current()&&session.channel===channel;
      const dropped=()=>{
        if(!active())return;
        if(session.connected)return channel.onclose();
        if(host)resetPending();else retry(directError);
      };
      peerStatus(label('Menghubungkan perangkat…','Connecting devices…'));
      session.handshake=setTimeout(dropped,host?10000:12000);
      conn.on('data',data=>{if(active())channel.onmessage?.({data})});
      conn.on('close',dropped);
      conn.on('error',dropped);
      conn.on('open',()=>{
        if(!active()||session.connected)return;
        clearTimeout(session.handshake);
        channel.onopen();
        peer.disconnect();
      });
    }
    peer.on('error',err=>{
      if(!current()||session.connected)return;
      if(err.type==='peer-unavailable')return retry(missing);
      if(err.type==='webrtc'&&host)return resetPending();
      retry(err.type==='webrtc'?directError:serviceError);
    });
    peer.on('disconnected',()=>{if(current()&&!session.connected)retry(serviceError)});
    peer.on('connection',conn=>host?attach(conn):conn.close());
    peer.on('open',()=>{
      if(!current())return;
      clearTimeout(session.timeout);
      if(!host){
        try{attach(peer.connect(room,{label:'alun',serialization:'raw',reliable:true}))}
        catch{retry(directError)}
        return;
      }
      session.expires??=Date.now()+300000;
      session.timeout=setTimeout(()=>fail(expired),Math.max(0,session.expires-Date.now()));
      displayInvite(session,code);
    });
  }
  connect();
}
let relayUrl='';
function configureRelay(){
  const actions=$('#roomOptions');
  const saved=store.get('customRelay','');
  relayUrl=saved||window.ALUN_ROOMS_URL;
  for(const button of actions.querySelectorAll('[data-relay]'))button.remove();
  if(/^wss:\/\//.test(relayUrl)||(/^ws:\/\/127\.0\.0\.1:/.test(relayUrl)&&location.hostname==='127.0.0.1')){
    actions.insertAdjacentHTML('beforeend','<button class="btn" data-relay id="onlineRoom">Online · '+label('Buat','Host')+'</button><button class="btn" data-relay id="joinRoom">Online · '+label('Gabung','Join')+'</button>');
    actions.insertAdjacentHTML('beforeend','<button class="chip" data-relay id="groupRoom">'+label('Grup · 5 orang','Group · 5 people')+'</button>');
    $('#groupRoom').onclick=()=>openRoom(true,5);
    $('#onlineRoom').onclick=()=>openRoom(true);
    $('#joinRoom').onclick=()=>openRoom(false);
  }
  const custom=document.createElement('button');
  custom.className='chip';custom.dataset.relay='';
  custom.textContent=saved?new URL(saved).host:label('Server sendiri','Custom server');
  custom.onclick=()=>{
    const input=prompt(label('Alamat wss:// server Alun tepercaya. Kosongkan untuk mereset.','Trusted Alun server address (wss://). Leave blank to reset.'),saved);
    if(input===null)return;
    const value=input.trim();
    if(value)try{
      const url=new URL(value);
      if(url.protocol!=='wss:'||url.username||url.password||url.search||url.hash)throw Error();
    }catch{return peerStatus(label('Alamat server tidak valid.','Invalid server address.'))}
    store.set('customRelay',value);
    configureRelay();
    peerStatus(label('Gunakan server yang sama di kedua perangkat.','Use the same server on both devices.'));
  };
  actions.append(custom);
}
window.alunSettings.then(configureRelay);
function openRoom(host,capacity=2,scanned){
  if(party)return;
  const join=host?'':scanned??prompt(label('Kode ruangan','Room code'))?.trim();
  if(!host&&!/^[\w-]{12}$/.test(join||''))return join&&peerStatus(label('Periksa kode 12 karakter.','Check the 12-character code.'));
  let pc;
  try{pc=new WebSocket(relayUrl)}catch{return peerStatus('Invalid room URL')}
  const session=party={host,pc,relay:true};
  setWaiting();
  peerStatus(label('Menghubungkan…','Connecting…'));
  session.timeout=setTimeout(()=>{if(session===party)leaveParty('Room expired')},300000);
  const channel={label:'alun',get readyState(){return pc.readyState===1?'open':'closed'},
    get bufferedAmount(){return pc.bufferedAmount},send:data=>pc.send(data),close:()=>pc.close()};
  bindChannel(session,channel);
  function connect(socket){
  pc=session.pc=socket;
  socket.onclose=e=>{
    if(session!==party||socket!==pc)return;
    clearInterval(session.ping);
    if(!session.resume||[1000,1008].includes(e.code)||Date.now()-(session.lostAt||Date.now())>=42000)return channel.onclose();
    session.lostAt??=Date.now();
    peerStatus(label('Menyambung kembali…','Reconnecting…'));
    $('#roomLatency').textContent='…';
    session.retry=setTimeout(()=>{
      if(session!==party)return;
      try{connect(new WebSocket(relayUrl))}catch{channel.onclose()}
    },Math.min(4000,500*2**(session.attempts=(session.attempts||0)+1)));
  };
  pc.onopen=()=>{
    pc.send(JSON.stringify(session.resume?{join:session.code,resume:session.resume}:host?{create:true,reconnect:true,capacity}:{join,reconnect:true}));
    const ping=()=>{if(pc.readyState===1)pc.send(JSON.stringify({ping:Math.round(performance.now())}))};
    ping();session.ping=setInterval(ping,15000);
  };
  pc.onmessage=e=>{
    if(session!==party||typeof e.data!=='string'||e.data.length>4096)return;
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(socket!==pc)return;
    if(typeof m?.resume==='string'&&/^[\w-]{32}$/.test(m.resume)){
      session.resume=m.resume;session.code=m.code;
      session.lostAt=null;session.attempts=0;
      if(!host||session.connected)return;
    }
    if(Number.isInteger(m?.online)){
      session.last=null;
      session.presence=m.online+' / '+m.capacity;
      peerStatus(label('Terhubung · ','Connected · ')+session.presence);
      return;
    }
    if(Number.isSafeInteger(m?.pong)){
      const latency=$('#roomLatency');
      latency.hidden=false;
      latency.textContent=(session.presence?session.presence+' · ':'')+Math.max(0,Math.round(performance.now()-m.pong))+' ms';
      return;
    }
    if(!session.connected){
      if(host&&/^[\w-]{12}$/.test(m?.code||'')){
        $('#localInvite').hidden=false;$('#localCode').value=m.code;showInviteQR(session,m.code);
        peerStatus(label('Kirim kode ini ke teman.','Send this code to a friend.'));
      }
      if(m?.ready===true)channel.onopen();
      return;
    }
    if(m?.ready===true)return;
    if(!host)return channel.onmessage(e);
    if(okVid(m?.suggest)&&S.queue.length<300&&S.queue.length)addQueue(ingestYtLink(m.suggest));
  };
  }
  connect(pc);
}
$('#leaveParty').onclick=()=>leaveParty('Sesi berakhir.');
function prepareParty(host){
  if(!window.RTCPeerConnection)return peerStatus('Perangkat ini belum mendukung sesi bersama.');
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const session=party={pc,host};
  session.timeout=setTimeout(()=>{if(session===party&&!session.connected)leaveParty('Kode kedaluwarsa. Buat sesi baru.')},300000);
  setWaiting();
  pc.onconnectionstatechange=()=>{
    if(session!==party)return;
    if(['failed','closed'].includes(pc.connectionState))leaveParty('Koneksi langsung gagal. Coba jaringan lain atau gunakan Wi-Fi yang sama.');
  };
  if(host)bindChannel(session,pc.createDataChannel('alun'));
  else pc.ondatachannel=e=>bindChannel(session,e.channel);
  return session;
}
function bindChannel(session,channel){
  if(session!==party||session.channel||channel.label!=='alun'){channel.close();return}
  session.channel=channel;
  const direct=!session.https&&!session.relay;
  if(direct&&session.host)channel.onmessage=e=>{
    if(session!==party||typeof e.data!=='string'||e.data.length>100)return;
    if(e.data==='sync-v1'){session.sync=true;return}
    const pending=session.pending;
    if(pending&&!pending.timer&&e.data==='ready:'+pending.round&&prepared(session)){
      channel.send('start:'+pending.round);
      scheduleStart(session,pending.round,600,0,0);
    }
  };
  channel.onclose=()=>{if(session===party)leaveParty('Teman meninggalkan sesi.')};
  channel.onopen=()=>{
    if(party!==session)return;
    $('#together .duet').hidden=false;
    $('#quickInvite').hidden=$('#remoteInvite').hidden=$('#localInvite').hidden=true;
    if(!session.host&&cur())session.personal={queue:S.queue.slice(),base:S.base.slice(),qi:S.qi,key:S.ctxKey,at:audio.currentTime||0};
    if(qrDialog.open)qrDialog.close();
    session.connected=true;clearTimeout(session.timeout);
    if(direct&&!session.host){
      session.sync=true;
      channel.send('sync-v1');
      session.clock=setInterval(()=>{
        if(channel.readyState==='open'&&prepared(session)&&!session.pending.timer)
          channel.send('ready:'+session.pending.round);
      },300);
    }
    if(android)sendOptions();
    $('#partyBadge').hidden=false;
    peerStatus(session.host?'Terhubung · Putar lagu untuk memimpin sesi.':'Terhubung · Mengikuti pemutaran teman. Akhiri sesi untuk kembali mandiri.');
    if(session.host){
      if(session.sync&&cur()?.vid&&!cur().personal&&!audio.paused){
        audio.pause();
        prepareStart(session,cur().vid,audio.currentTime);
      }
      const broadcast=session.broadcast=()=>{
        const t=cur();
        if(session!==party||channel.readyState!=='open'||channel.bufferedAmount>4096)return;
        if(!t?.vid||t.personal){
          if(!session.localOnly)peerStatus(label('Pilih lagu katalog. File pribadi tidak dibagikan.','Choose a catalog track. Private files are not shared.'));
          if(session.lastShared&&!session.lastShared.paused){
            session.lastShared.paused=true;
            channel.send(JSON.stringify(session.lastShared));
          }
          session.localOnly=true;
          return;
        }
        if(session.localOnly){session.localOnly=false;peerStatus(label('Terhubung · Memimpin sesi','Connected · Hosting'))}
        const pending=session.pending;
        session.lastShared={id:t.vid,title:t.title,artist:AR[t.artist].name,
          time:pending?pending.time:audio.currentTime,paused:!!pending||audio.paused,
          round:pending?.round,ready:prepared(session)};
        channel.send(JSON.stringify(session.lastShared));
      };
      broadcast();
      session.clock=setInterval(broadcast,1000);
    }
  };
  if(!session.host)channel.onmessage=e=>{
    if(session!==party||typeof e.data!=='string'||e.data.length>4096)return;
    if(direct&&session.pending&&e.data==='start:'+session.pending.round){
      scheduleStart(session,session.pending.round,600,0,0);return;
    }
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(!m||typeof m.id!=='string'||!okVid(m.id)||typeof m.paused!=='boolean'||
       !Number.isFinite(m.time)||m.time<0||m.time>86400||typeof m.title!=='string'||typeof m.artist!=='string')return;
    const prepare=session.sync&&m.round&&m.paused;
    if(prepare&&(session.pending?.round===m.round||session.started===m.round))return;
    if(session.pending){
      cancelStart(session);
      peerStatus(label('Terhubung · Dengar berdua','Connected · Listening together'));
    }
    if(prepare&&cur()?.vid===m.id&&S.ctxKey==='together'&&audio.src&&!audio.error&&!audio.ended){
      audio.pause();
      if(Math.abs(audio.currentTime-m.time)>.08)audio.currentTime=m.time;
      prepareStart(session,m.id,m.time,m.round);
      return;
    }
    if(prepare||cur()?.vid!==m.id||!audio.src||S.ctxKey!=='together'){
      if(m.paused&&!prepare){if(!audio.paused)audio.pause();return}
      if(!prepare&&session.last===m.id&&S.loading)return;
      session.last=m.id;
      const id=TR['yt-'+m.id]?.id||ingestYt({id:m.id,snippet:{
        title:m.title.slice(0,140),channelTitle:m.artist.slice(0,100),
        thumbnails:{high:{url:'https://i.ytimg.com/vi/'+m.id+'/hqdefault.jpg'}}}});
      if(id){
        if(prepare)prepareStart(session,m.id,m.time,m.round);
        playList([id],id,'together',false,m.time);
      }
      return;
    }
    session.last=null;
    if(m.paused){if(!audio.paused)audio.pause();return}
    if(sectionLoop)clearSection();
    if(S.loading||audio.error)return;
    if(audio.paused)audio.play()?.catch(()=>peerStatus('Ketuk Putar untuk memulai.'));
    if(audio.duration&&Math.abs(audio.currentTime-m.time)>(session.sync?0.48:1.2))audio.currentTime=Math.min(audio.duration,m.time);
  };
}
async function invite(session,offer){
  const pc=session.pc;
  await pc.setLocalDescription(offer?await pc.createOffer():await pc.createAnswer());
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
    const timer=setTimeout(resolve,7000);
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve()}};
  });
  if(session!==party||session.channel?.readyState==='open')return;
  if(!pc.localDescription.sdp.includes('a=candidate:'))throw Error();
  $('#localCode').value='ALUN1.'+btoa(JSON.stringify(pc.localDescription));
  showInviteQR(session,$('#localCode').value);
  $('#localInvite').hidden=false;$('#remoteInvite').hidden=!offer;
  $('#acceptCode').textContent='Hubungkan';
  peerStatus(offer?'Kirim kode ini ke teman, lalu tempel kode balasannya.':'Kirim kode balasan ini ke pembuat sesi. Lagu dan posisi putar akan mengikuti teman.');
}
$('#makeOffer').onclick=async()=>{
  try{const session=prepareParty(true);if(session){peerStatus('Menyiapkan kode…');await invite(session,true)}}
  catch{leaveParty('Kode tidak tersedia. Periksa koneksi internet.')}
};
$('#joinOffer').onclick=()=>{
  try{if(!prepareParty(false))return}catch{return leaveParty('Koneksi tidak tersedia.')}
  $('#remoteInvite').hidden=false;$('#acceptCode').textContent='Buat balasan';
  peerStatus('Tempel undangan untuk mengikuti lagu, jeda, dan posisi putar teman. Antrean saat ini akan diganti.');
};
$('#acceptCode').onclick=async()=>{
  const session=party;
  if(!session)return;
  try{
    const code=$('#remoteCode').value.trim();
    if(!code.startsWith('ALUN1.'))throw Error();
    const desc=JSON.parse(atob(code.slice(6)));
    if(desc.type!==(session.host?'answer':'offer')||typeof desc.sdp!=='string'||
       !desc.sdp.includes('m=application ')||/m=(audio|video) /.test(desc.sdp))throw Error();
    await session.pc.setRemoteDescription(desc);
    if(party!==session)return;
    $('#remoteInvite').hidden=true;peerStatus('Menghubungkan kedua perangkat…');
    if(!session.host)await invite(session,false);
  }catch{peerStatus('Kode tidak cocok. Periksa kembali undangan dan balasannya.')}
};
$('#copyCode').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#localCode').value);$('#copyCode').textContent='Tersalin'}
  catch{$('#localCode').select();peerStatus('Salin teks yang dipilih.')}
};
// Find the closest set of complete tracks. One entry per reachable second.
function timedTracks(pool,goal){
  const choices=new Map([[0,[]]]);
  for(const id of shuffled([...new Set(pool)]).slice(0,60)){
    const length=Math.round(TR[id]?.duration);
    if(!playable(id)||!(length>0))continue;
    for(const [sum,list] of [...choices]){
      const next=sum+length;
      if(next>goal+600||choices.has(next))continue;
      choices.set(next,[...list,id]);
    }
    if(choices.has(goal))break;
  }
  choices.delete(0);
  const best=[...choices.keys()].sort((a,b)=>Math.abs(goal-a)-Math.abs(goal-b))[0];
  return choices.get(best)||[];
}
function openStudio(){
  const d=$('#studio');
  const pools=[['Pilihan Alun',C.tracks.map(t=>t.id)],['Lagu disukai',[...S.liked]],['Riwayat',S.history],
    ...moods.map(([name,,positions])=>[name,positions.map(i=>C.tracks[i].id)]),
    ...S.playlists.map(p=>[p.name,p.tracks])].filter(([,ids])=>ids.some(playable));
  d.innerHTML=`<div class="dlg-h"><h2 id="studioTitle">Mix durasi</h2><button class="ibtn" data-close aria-label="Tutup">${icon('x')}</button></div>
    <div class="mixInputs"><label>Sumber<select class="field" id="mixPool">${pools.map(([name],i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label>
    <label>Target<select class="field" id="mixMinutes">${[5,10,15,20,25,30,45,60].map(n=>`<option value="${n}" ${n===15?'selected':''}>${n} menit</option>`).join('')}</select></label></div>
    <div class="sec-h"><b id="mixResult" aria-live="polite"></b><button class="mix" id="againMix">${icon('shuffle')} Acak</button></div>
    <div id="mixTracks"></div><div class="dlg-a"><button class="btn" id="saveMix">Simpan playlist</button><button class="btn acc" id="playMix">${icon('play')} Putar</button></div>`;
  let ids;
  function refresh(){
    ids=timedTracks(pools[+$('#mixPool').value][1],+$('#mixMinutes').value*60);
    $('#mixResult').textContent=ids.length+' lagu · '+fmtLong(total(ids));
    $('#playMix').disabled=$('#saveMix').disabled=!ids.length;
    $('#mixTracks').innerHTML=ids.map(id=>{
      const t=TR[id];
      return `<div>${img(t.album)}<span><b>${esc(t.title)}</b><small>${esc(AR[t.artist].name)}</small></span>${fmt(t.duration)}</div>`;
    }).join('');
  }
  $('#mixPool').onchange=$('#mixMinutes').onchange=$('#againMix').onclick=refresh;
  $('#playMix').onclick=()=>{d.close();playList(ids,ids[0],'studio')};
  $('#saveMix').onclick=()=>{
    const playlist={id:crypto.randomUUID(),name:'Mix '+fmtLong(total(ids))+' · '+pools[+$('#mixPool').value][0],tracks:ids};
    S.playlists.push(playlist);save();saveRemote();renderSide();d.close();location.hash='daftar-'+playlist.id;
  };
  refresh();d.showModal();
}
function mixView(index){
  if(!/^[0-7]$/.test(index))return notFound('Mix');
  const [title,photo,positions]=moods[index];
  const ids=[...new Set(positions.map(i=>C.tracks[i%C.tracks.length].id))];
  const key='mix-'+index;
  return header({type:'Mix Alun',title,art:`<img alt="" src="art/${photo}.jpg">`,
    meta:`${ids.length} lagu · ${fmtLong(total(ids))}`,
    acts:bigPlay(ids,key,'Putar '+title)+`<button class="btn" data-act="station" data-key="radio-${key}" data-ctx="${ids.join(',')}">${icon('shuffle')} Acak</button>`})
    +rows(ids,{key,head:true});
}
const genres=['Pop Indonesia','Indie Indonesia','R&B','K-pop','Jazz','Rock','Dangdut','Hip-hop','Elektronik','Akustik','Workout','Afrobeats','Arabic','Blues','Bollywood','Klasik','Country Americana','Dance','Hits 80s','Hits 90s','Hits 2000s','Alternative','Rock Indonesia','J-pop','Latin','Mandopop','Cantopop','Metal','Pop','Soul','Reggae','Caribbean','Chill','Commute','Feel good','Gaming','Party','Sleep'];
const genresForHome=[...new Set(['Indie Indonesia','Pop Indonesia','Lagu galau','K-pop','Jazz','Lofi','R&B','Dangdut',...genres])];
let playlistGenre=store.get('playlistGenre',genresForHome[0]);
if(!genresForHome.includes(playlistGenre))playlistGenre=genresForHome[0];
const discovering=new Set();
let pinned=store.get('pinnedSpotify',[]);
function spotifyCards(items){
  return `<div class="scroller">${items.map(t=>`<a class="card" href="${spRoute(t.kind,t.id)}">
    <div class="art"><img loading="lazy" decoding="async" src="${esc(https(t.image)||'icon192.png')}" alt=""></div>
    <b>${esc(t.name)}</b><span>${esc(t.artist||spKinds[t.kind])}</span></a>`).join('')}</div>`;
}
function communityShelf(){
  const q=playlistGenre,key='discover-'+q;
  const entry=store.get(key,{items:[],at:0});
  if(Date.now()-entry.at>21600000&&!discovering.has(q)){
    discovering.add(q);
    spFetch('search',q).then(({items})=>{
      const cards=items.filter(t=>['album','playlist'].includes(t.kind)&&t.image&&/^[a-zA-Z0-9]{22}$/.test(t.id));
      if(cards.length)store.set(key,{items:cards,at:Date.now()});
    }).catch(()=>{}).finally(()=>{
      const active=$('#community');
      if(q===playlistGenre&&active)active.outerHTML=communityShelf();
    });
  }
  const lists=entry.items.filter(t=>t.kind==='playlist'),albums=entry.items.filter(t=>t.kind==='album');
  return `<section class="sec" id="community"><div class="sec-h"><h2>Playlist Spotify</h2>
    ${choiceButton('discoveryGenre',q)}</div>
    ${lists.length?spotifyCards(lists):`<button class="chip" data-act="q" data-q="${esc(q)}">Cari ${esc(q)}</button>`}
    ${albums.length?`<div class="sec-h"><h2>Album & single</h2></div>${spotifyCards(albums)}`:''}</section>`;
}
function choiceButton(id,name){
  return `<button id="${id}" class="pickTrigger" aria-haspopup="dialog"><span>${esc(name)}</span>${icon('down')}</button>`;
}
function openMusicPicker(id){
  const genre=id==='discoveryGenre';
  const items=genre?genresForHome.map(l=>({id:l,l})):chartRegions;
  const current=genre?playlistGenre:chartRegion;
  const dialog=document.createElement('dialog');
  dialog.id='musicPicker';
  dialog.className='dlg';
  dialog.setAttribute('aria-labelledby','pickerTitle');
  const colors=['#ff91ac','#ffba76','#b7a1ff','#86d9ff','#95e6c4','#ef9ce2','#f5db85','#95b5ff'];
  dialog.innerHTML=`<div class="dlg-h"><h2 id="pickerTitle">${genre?label('Genre playlist','Playlist genre'):label('Tangga lagu','Charts by region')}</h2>
    <button class="ibtn" data-close aria-label="${label('Tutup','Close')}" autofocus>${icon('x')}</button></div>
    ${genre?`<label class="pickFind">${icon('search')}<input type="search" placeholder="${label('Cari genre','Search genres')}" aria-label="${label('Cari genre','Search genres')}"></label>`:''}
    <div class="pickList">${items.map((item,i)=>`<button data-pick="${i}" aria-pressed="${item.id===current}">
      <i aria-hidden="true" style="--tone:${colors[i%colors.length]}">${genre?icon(['eq','radio','heart','mic','list','moon','vol','chart'][i%8]):item.id}</i>
      <span>${esc(item.l)}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`).join('')}</div><p hidden role="status">${label('Genre tidak ditemukan','No matching genre')}</p>`;
  const list=dialog.querySelector('.pickList');
  dialog.oninput=e=>{
    const q=e.target.value.trim().toLowerCase();
    for(const row of list.children)row.hidden=!row.textContent.toLowerCase().includes(q);
    list.scrollTop=0;
    dialog.querySelector('p').hidden=!!list.querySelector('button:not([hidden])');
  };
  dialog.onclick=e=>{
    const row=e.target.closest('[data-pick]');
    if(!row)return;
    const value=items[row.dataset.pick].id;
    dialog.close();
    if(value===current)return;
    if(genre){
      playlistGenre=value;store.set('playlistGenre',value);
      const shelf=$('#community');
      if(shelf)shelf.outerHTML=communityShelf();
    }else{
      chartRegion=value;store.set('chartRegion',value);rerender();
    }
    $('#'+id)?.focus({preventScroll:true});
  };
  dialog.onclose=()=>dialog.remove();
  sheetGestures(dialog,'.dlg-h',()=>dialog.open,()=>dialog.close());
  document.body.append(dialog);
  dialog.showModal();
  const selected=list.querySelector('[aria-pressed=true]');
  if(selected)list.scrollTop=Math.max(0,selected.offsetTop-list.clientHeight/2);
}
view.addEventListener('click',event=>{
  const trigger=event.target.closest('.pickTrigger');
  if(trigger)openMusicPicker(trigger.id);
});
function globalShelf(){
  const region=chartRegion==='WW'?'ID':'WW';
  const {items}=spotifyChart(region);
  if(!items.length)return '';
  return `<section class="sec"><div class="sec-h"><h2>Spotify · ${region==='WW'?'Global':'Indonesia'}</h2>
    <a href="${spRoute('playlist',chartLists[region])}">Lihat semua</a></div>
    <div class="scroller">${items.slice(0,10).map((t,i)=>`<button class="card globalPick" data-act="spHit" data-region="${region}" data-rank="${i}">
      <div class="art"><img loading="lazy" alt="" src="${esc(https(t.image)||'icon192.png')}"></div>
      <b>${esc(t.name)}</b><span>${esc(t.artist)}</span></button>`).join('')}</div></section>`;
}
function artistRail(){
  return `<section class="sec"><div class="sec-h"><h2>Kenali artis</h2></div>
    <div class="artistsRow">${C.albums.map(a=>`<a href="#artis-${a.artist}"><img loading="lazy" src="${esc(a.banner)}" alt="">${esc(AR[a.artist].name)}</a>`).join('')}</div></section>`;
}
function videoShelf(){
  const ids=C.albums.map(a=>a.tracks[1]||a.tracks[0]);
  return `<section class="sec"><div class="sec-h"><h2>Putar cepat</h2></div>
    <div class="video-strip" data-ctx="${ids.join(',')}">${ids.map(id=>{
      const t=TR[id];
      return `<button data-act="chartplay" data-id="${id}" data-key="videos">
        <img loading="lazy" alt="" src="https://i.ytimg.com/vi/${t.vid}/maxresdefault.jpg">
        <b>${esc(t.title)}</b><small>${esc(AR[t.artist].name)} · ${fmt(t.duration)}</small></button>`;
    }).join('')}</div></section>`;
}
function exploreView(){
  return `<div class="sec-h"><h2>Suasana & aktivitas</h2><a href="#populer">Populer</a></div>
    <div class="mood-grid">${moods.map(moodTile).join('')}</div>
    <section class="sec"><div class="sec-h"><h2>Genre</h2></div><div class="moods">${genres.map(g=>
    `<button class="chip" data-act="q" data-q="${g}">${g}</button>`).join('')}</div></section>${videoShelf()}${albumShelf(C.albums)}`;
}
function station(label,ids,photo,key,caption){
  return `<button class="station" data-act="station" data-ctx="${ids.join(',')}" data-key="radio-${key}">
    <img src="${esc(photo)}" alt=""><span>${icon('radio')}<b>${esc(label)}</b><small>${esc(caption)}</small></span>
    <i>${icon('play')}</i></button>`;
}
function radioView(){
  const picks=[...new Set([...S.liked,...S.history])].filter(id=>TR[id]);
  const artists=new Set(picks.map(id=>TR[id].artist));
  const related=C.tracks.filter(t=>artists.has(t.artist)).map(t=>t.id);
  const all=C.tracks.map(t=>t.id);
  const known=new Set(picks);
  const fresh=shuffled([...new Set([...related,...all])].filter(id=>!known.has(id)&&playable(id)));
  const custom=[];
  for(let i=0;i<picks.length;i++){
    custom.push(picks[i]);
    if(i%2===1&&fresh.length)custom.push(fresh.shift());
  }
  custom.push(...fresh.slice(0,Math.max(0,10-custom.length)));

  return `<div class="sec-h"><h2>Stasiun pilihan</h2></div><div class="stations">
    ${station(picks.length?'Radio kamu':'Radio Alun',picks.length?custom:all,'art/kota-tanpa-tidur.jpg','personal',picks.length?'Dari favorit dan riwayatmu':'Pilihan lintas artis')}
    <a class="station" href="#populer"><img src="art/getar-lantai.jpg" alt=""><span>Spotify Top 50<small>Lagu populer</small></span>${icon('chart')}</a>
    ${station('Suara Indonesia',C.tracks.filter(t=>['tulus','hindia'].includes(t.artist)).map(t=>t.id),'art/senja.jpg','indo','Tulus dan Hindia')}
    </div><section class="sec"><div class="sec-h"><h2>Radio artis</h2></div><div class="stations">
    ${C.albums.map(a=>station(AR[a.artist].name,a.tracks,a.banner,a.id,a.tracks.length+' lagu · putar acak')).join('')}</div></section>`;
}

let rememberHistory=store.get('remember',true);
function preference(key,label,initial=false){
  return `<label>${label}<input type="checkbox" role="switch" data-display="${key}" ${(prefs[key]??initial)?'checked':''}></label>`;
}

let searchSpace='catalog';
function searchView(){
  const tabs=[['catalog','Katalog','Catalog'],['library','Koleksi','Library'],['lyrics','Lirik','Lyrics']];
  const nav='<div class="scope">'+tabs.map(([key,id,en])=>`<button data-act="scope" data-scope="${key}" aria-pressed="${searchSpace===key}">${label(id,en)}</button>`).join('')+'</div>';
  if(searchSpace==='catalog')return nav+vSearch();
  const q=normalizeSong(S.query);
  const library=[...new Set([...downloaded].map(vid=>'yt-'+vid).concat([...S.liked],S.playlists.flatMap(p=>p.tracks),S.history))].filter(playable);
  if(searchSpace==='lyrics'){
    const hits=[];
    if(q)for(const t of Object.values(TR)){
      if(!Array.isArray(t.lyrics))continue;
      const line=t.lyrics.find(x=>Number.isFinite(x.t)&&normalizeSong(x.text).includes(q));
      if(line)hits.push(`<button class="lineHit" data-act="fromLine" data-track="${esc(t.id)}" data-time="${Math.max(0,line.t+lyricShift(t))}"><b>${esc(t.title)} · ${esc(AR[t.artist].name)}</b><span>${esc(line.text)}</span></button>`);
    }
    return nav+hits.join('')+`<p class="small">${label('Cari di lirik yang sudah dimuat di sesi ini.','Search lyrics loaded in this session.')}</p>`;
  }
  const ids=library.filter(id=>[TR[id].title,AR[TR[id].artist].name,AL[TR[id].album].title].some(x=>normalizeSong(x).includes(q)));
  const lists=S.playlists.filter(p=>normalizeSong(p.name).includes(q));
  const sp=pinned.filter(p=>normalizeSong(p.name).includes(q)||p.items?.some(t=>normalizeSong(t.name+' '+t.artist).includes(q)));
  return nav+lists.map(p=>`<a class="lineHit" href="#daftar-${esc(p.id)}">${icon('list')} ${esc(p.name)}</a>`).join('')+
    (sp.length?spotifyCards(sp):'')+(ids.length?rows(ids,{key:'library-search'}):(!lists.length&&!sp.length?'<p class="small">'+label('Tidak ada hasil di koleksi.','No library matches.')+'</p>':''));
}
function pick(key,id,en,values,initial){
  return `<label>${label(id,en)}<select data-display="${key}">${values.map(([v,a,b])=>`<option value="${v}" ${String(prefs[key]??initial)===v?'selected':''}>${label(a,b)}</option>`).join('')}</select></label>`;
}
async function viewCache(clear=false){
  if(clear&&!confirm(label('Hapus cache audio?','Clear audio cache?')))return;
  try{
    const info=await nativeAudio.cacheInfo({clear});
    const box=$('#cacheList');
    if(!box)return;
    const ids=info.ids.map(v=>'yt-'+v).filter(playable);
    box.innerHTML='<p class="small">'+(info.size/1e6).toFixed(1)+' MB · '+label('Potongan sementara, belum tentu lengkap','Temporary fragments, may be incomplete')+'</p>'+(ids.length?rows(ids,{key:'cache'}):'');
  }catch{toast('Cache unavailable')}
}
let listenToken='';
function toggleListen(){
  if(listenToken){listenToken='';return rerender()}
  const dialog=document.createElement('dialog');
  dialog.innerHTML='<form method="dialog"><h2>ListenBrainz</h2><p></p><input type="password" class="field" placeholder="User token" autocomplete="off" required><button class="btn acc" value="ok">Connect</button><button class="btn" formnovalidate value="cancel">Cancel</button></form>';
  dialog.querySelector('p').textContent=label('Kirim judul, artis dan waktu putar setelah 30 detik. Riwayat dapat dilihat publik. Token hanya untuk sesi ini.','Send title, artist and listening time after 30 seconds. Listens may be public. Token stays in memory for this session.');
  dialog.onclose=()=>{
    if(dialog.returnValue==='ok')listenToken=dialog.querySelector('input').value.trim();
    dialog.remove();rerender();
  };
  document.body.append(dialog);dialog.showModal();
}
async function submitListen(t){
  try{
    const result=await fetch('https://api.listenbrainz.org/1/submit-listens',{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Token '+listenToken,'Content-Type':'application/json'},
      body:JSON.stringify({listen_type:'single',payload:[{listened_at:Math.floor(Date.now()/1000)-30,track_metadata:{artist_name:AR[t.artist].name,track_name:t.title}}]})});
    if(!result.ok)throw Error();
  }catch{toast('ListenBrainz · '+label('Gagal mengirim','Submission failed'))}
}
function advancedSettings(){
  const q=[['best','Tertinggi','Highest'],['medium','128 kbps · ±58 MB/jam','128 kbps · ~58 MB/h'],['low','Hemat data','Data saver']];
  const flag=(k,id,en)=>preference(k,label(id,en));
  return `<section><h2>${label('Sumber & kualitas','Sources & quality')}</h2>
    ${pick('tolerance','Selisih durasi Spotify','Spotify match tolerance',[5,10,15,30,60].map(n=>[String(n),n+' s',n+' s']),'30')}
    ${android?'<p class="small" id="currentNetwork"></p>'+pick('wifi','Wi-Fi','Wi-Fi',q,'best')+pick('mobile','Data seluler','Mobile data',q,'best')+
    '<p class="small">'+label('Untuk stream baru, sesuai format yang tersedia.','Applies to new streams, subject to format availability.')+'</p>':''}
    ${flag('avoidRepeat','Hindari lagu berulang di radio','Avoid repeats on radio')}
    ${flag('historyQueue','Riwayat di antrean','Queue history')}
    ${flag('swipeNext','Geser kanan untuk putar berikutnya','Swipe right to play next')}
    ${flag('swipeEnd','Geser kiri untuk tambah ke antrean','Swipe left to queue')}
  </section>
  ${android?`<section><h2>${label('Audio Android','Android audio')}</h2>
    ${pick('balance','Keseimbangan stereo','Stereo balance',Array.from({length:21},(_,i)=>{const v=(i-10)*10,s=v<0?'L '+(-v):v>0?'R '+v:'L = R';return [String(v),s,s]}),'0')}
    ${flag('level','Ratakan volume stereo 16-bit','Level loud stereo passages (16-bit)')}
    ${flag('externalOnly','Hanya saat perangkat audio eksternal tersambung','Only with an external output connected')}
    ${flag('skip','Lewati hening','Skip silence')}
    ${flag('fade','Redupkan 30 detik sebelum timer','Fade over the last 30 seconds of a timed sleep')}
    ${flag('usb','Utamakan DAC USB saat terhubung','Prefer connected USB DAC')}
    ${flag('spatial','Perlebar stereo jika didukung','Stereo widening when supported')}
    ${flag('floatOutput','Izinkan float 32-bit untuk audio resolusi tinggi saat mulai ulang','Allow 32-bit float for high-resolution audio on restart')}
    ${flag('stopClose','Hentikan saat aplikasi ditutup','Stop when dismissed from Recents')}
    ${flag('hideBars','Sembunyikan status di pemutar','Hide status bar in player')}
  </section><section><h2>Cache</h2>
    ${pick('cacheMB','Cache audio setelah mulai ulang','Audio cache after restart',[0,64,128,256,512,1024].map(n=>[String(n),n+' MB',n+' MB']),'128')}
    ${flag('showCache','Pintasan cache di koleksi','Cache shortcut in library')}
    <button data-act="cacheList">${label('Lihat cache audio','View audio cache')}</button>
    <button data-act="cacheClear">${label('Hapus cache audio','Clear audio cache')}</button>
    <button data-act="webClear">${label('Hapus cache web dan gambar','Clear web and image cache')}</button>
    <div id="cacheList"></div>
  </section>`:''}
  <section><h2>${label('Pemutar & lirik','Player & lyrics')}</h2>
    ${preference('continueMusic',label('Putar lagu serupa setelah antrean habis','Play similar music when the queue ends'),true)}
    ${flag('autoExpand','Buka pemutar otomatis saat memilih lagu','Open player when selecting a song')}
    ${flag('hidePreview','Sembunyikan pratinjau lirik','Hide lyric preview')}
    ${flag('blurLyrics','Buramkan baris lirik lain','Blur inactive lyrics')}
    ${flag('hideVolume','Sembunyikan volume','Hide volume bar')}
    ${flag('hideSource','Sembunyikan asal pemutaran','Hide playing source')}
    ${flag('partyShortcut','Pintasan Dengar berdua','Listen together shortcut')}
    ${flag('stats','Detail sumber audio','Audio details')}
    ${flag('noLyrics','Matikan pencarian LRCLIB','Disable LRCLIB lookup')}
  </section>
  <section><h2>${label('Unduhan','Downloads')}</h2>
    <a href="#unduhan">${icon('download')} ${label('Lihat unduhan','View downloads')} <small>${downloaded.size}</small></a>
    ${android?pick('downloadQuality','Kualitas unduhan','Download quality',[['network','Ikuti jaringan','Match streaming'],...q],'network')+
      '<p class="small">'+label('Untuk unduhan katalog baru. Berkas lama tidak berubah.','For new catalog downloads. Existing files stay unchanged.')+'</p>':''}
    ${android?flag('wifiOnly','Unduh hanya lewat Wi-Fi','Download over Wi-Fi only'):''}
    ${android?flag('autoLike','Unduh lagu yang baru disukai','Download newly liked songs'):flag('autoLike','Unduh favorit Alun Originals baru','Download newly liked Alun Originals')}
    <button data-act="clearDownloads" ${[...downloaded].some(okVid)?'':'disabled'}>${icon('trash')} ${label('Hapus semua unduhan','Remove all downloads')}</button>
  </section>`;
}
async function currentNetwork(){
  const el=$('#currentNetwork');
  if(!el||!nativeAudio?.networkInfo)return;
  try{
    const info=await nativeAudio.networkInfo();
    const quality=prefs[info.wifi?'wifi':'mobile']||'best';
    const mode={low:label('Hemat data','Data saver'),medium:'~128 kbps',best:label('Tertinggi','Highest')};
    el.textContent=info.online?(info.wifi?'Wi-Fi':label('Non-Wi-Fi','Non-Wi-Fi'))+' · '+mode[quality]+' · '+label('stream berikutnya','next stream'):'Offline';
  }catch{el.hidden=true}
}
navigator.connection?.addEventListener?.('change',currentNetwork);
function sendOptions(update=true){
  if(update)currentNetwork();
  if(!android||!nativeAudio.options)return;
  nativeAudio.options({expanded:onHash('#putar'),...(update?{settings:{...prefs,mixSeconds:party?.connected?0:fadeSeconds,autoMix:!party?.connected&&autoMix}}:{})}).then(info=>{
    if(update&&prefs.spatial&&!info.spatial&&audio?.src)toast(label('Efek stereo belum tersedia','Stereo effect unavailable'));
    if(info.format&&prefs.stats)$('#audioMeta').textContent=info.format;
  }).catch(()=>toast(label('Opsi perangkat tidak tersedia','Device option unavailable')));
}
let downloadingAll=false, stopBatch=false;
async function batchDownloads(remove=false,collection=null){
  if(downloadingAll){stopBatch=true;return}
  if(remove&&!confirm(label('Hapus seluruh unduhan Alun?','Remove all Alun downloads?')))return;
  downloadingAll=true;stopBatch=false;
  if(collection)rerender();
  try{
    if(remove){pendingWifi.clear();store.set('pendingWifi',[])}
    const jobs=(remove?[...downloaded].filter(okVid).map(vid=>({vid})):(collection||originals)).filter(t=>t&&!t.personal&&downloaded.has(t.vid)===remove);
    async function run(){
      while(!stopBatch&&jobs.length){
        const {vid}=jobs.shift();
        if(downloaded.has(vid)!==remove||pendingDownloads.has(vid))continue;
        if(!remove&&android&&prefs.wifiOnly&&!(await nativeAudio.networkInfo().catch(()=>({wifi:false}))).wifi){
          for(const entry of [{vid},...jobs.splice(0)])if(!downloaded.has(entry.vid)&&!pendingDownloads.has(entry.vid))pendingWifi.add(entry.vid);
          store.set('pendingWifi',[...pendingWifi]);saveRemote();
          toast(label('Menunggu Wi-Fi','Waiting for Wi-Fi'));
          return;
        }
        if(stopBatch||downloaded.has(vid)!==remove||pendingDownloads.has(vid))continue;
        await changeDownload(vid);
        if(downloaded.has(vid)===remove&&!pendingWifi.has(vid))stopBatch=true;
      }
    }
    await Promise.all(Array.from({length:remove?1:2},run));
  }finally{
    downloadingAll=false;
    if(collection)rerender();
    else if(onHash('#unduhan')||onHash('#pengaturan'))rerender();
  }
}
let rowSwipe;
view.addEventListener('touchstart',e=>{
  const row=e.target.closest('.tr');
  rowSwipe=row&&e.touches.length===1?{id:row.dataset.id,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
view.addEventListener('touchend',e=>{
  const from=rowSwipe;rowSwipe=null;
  if(!from||!playable(from.id))return;
  const dx=e.changedTouches[0].clientX-from.x;
  if(Math.abs(dx)<85||Math.abs(e.changedTouches[0].clientY-from.y)>32)return;
  if(dx<0&&prefs.swipeEnd)addQueue(from.id);
  if(dx>0&&prefs.swipeNext){
    if(!cur())return addQueue(from.id);
    S.queue.splice(S.qi+1,0,from.id);commitQueueEdit();toast('Diputar berikutnya');
  }
},{passive:true});

const iconStyles=[["Default","#FF8799","#100B19","#492F45"],["Mono","#FFFFFF","#101010","#101010"],["Pearl","#94264E","#F7CDD9","#FFFFFF"],["Ruby","#FFF1F5","#580E35","#EE4169"],["Dusk","#FFCBAC","#28164B","#C23860"],["Lagoon","#C5FFF6","#002D48","#00A596"],["Lilac","#392564","#B897FF","#FFE9FA"],["Solar","#402307","#FC8E33","#FFE68F"],["Ink","#FFFFFF","#00142E","#4776F0"],["Forest","#E2FFB0","#102517","#5F894E"],["Ice","#164864","#8CD6FF","#EEFFFB"],["Coral","#5A1626","#FC6579","#FFD3B0"]];
function iconChooser(){
  if(!android)return '';
  return '<h3>'+label('Ikon aplikasi','App icon')+'</h3><div class="iconOptions">'+iconStyles.map(([name,ink,start,end])=>
    `<button data-act="appIcon" data-style="${name}" aria-pressed="${(prefs.launcher||'Default')===name}">
      <svg viewBox="0 0 72 72" style="background:linear-gradient(45deg,${start},${end})" aria-hidden="true"><path d="M12 32v8 M24 19v34 M36 11v50 M48 23v26 M60 31v10" stroke="${ink}" stroke-width="7" stroke-linecap="round"/></svg>${name}</button>`).join('')+'</div>';
}
function languageSettings(){
  const langs=[...document.querySelector('select[data-language]').options];
  const current=document.documentElement.lang;
  return '<section><h2>'+label('Bahasa','Language')+'</h2><div class="languageOptions">'+langs.map(({value,text})=>
    `<button data-act="language" data-code="${value}" aria-pressed="${current===value}"><span>${value.split('-')[0].toUpperCase()}</span><b lang="${value}" dir="auto">${esc(text)}</b></button>`).join('')+'</div></section>';
}
function performanceSettings(){
  return `<section><h2>${label('Performa','Performance')}</h2>
    ${preference('fast',label('Performa tinggi','High performance'))}
    ${android?preference('warmChart',label('Siapkan hasil teratas, lagu populer, dan antrean lewat Wi-Fi','Prepare top search results, charts and queue on Wi-Fi'),true):''}
    <p class="small">${label('Animasi penuh dan efek kaca lebih kuat.','Full animations and stronger glass blur.')}
    ${android?label('Meminta refresh rate tertinggi yang tersedia.','Requests the highest available refresh rate.'):label('Refresh rate mengikuti browser.','Refresh rate follows your browser.')}
    ${label('Bisa meningkatkan penggunaan baterai.','May use more battery.')}</p>
    ${preference('still','Kurangi animasi')}
    ${preference('solid','Kurangi efek kaca')}
    </section>`;
}
function themePicker(){
  const active=prefs.followTheme?'system':S.theme;
  return '<div class="themeOptions">'+[['system','Sistem','System'],['light','Terang','Light'],['dark','Gelap','Dark']].map(([mode,id,en])=>
    `<button data-act="setTheme" data-mode="${mode}" aria-pressed="${active===mode}"><span></span>${label(id,en)}</button>`).join('')+'</div>';
}
function displaySettings(){
  const flag=(k,id,en)=>preference(k,label(id,en));
  return `<section><h2>Tampilan</h2>
    ${themePicker()}${iconChooser()}
    ${pick('visual','Gaya pemutar','Player style',[['default','Sampul','Artwork'],['mono','Monokrom','Monochrome'],['simple','Sederhana','Simple']],'default')}
    ${flag('motionArt','Gerakan sampul','Cover motion')}
    ${flag('wideCover','Sampul album dan playlist lebar','Wide album and playlist covers')}

    ${preference('systemFont','Font sistem')}
    ${preference('large','Perbesar tulisan lagu')}
    ${preference('quiet','Nonaktifkan warna sampul di lirik')}
    ${preference('square','Sampul persegi di pemutar')}
    ${preference('squareVideo','Gambar persegi di Putar cepat')}
    ${preference('remaining','Tampilkan durasi total di pemutar')}
    </section><section><h2>Atur Beranda</h2>
      <label>Bagian teratas<select data-display="first"><option value="">Otomatis</option>
      ${Object.entries(homeParts).map(([k,l])=>`<option value="${k}" ${prefs.first===k?'selected':''}>${l}</option>`).join('')}</select></label>
      ${Object.entries(homeParts).map(([k,l])=>preference(k,l,true)).join('')}
      <button data-act="resetDisplay">${icon('history')} Kembalikan tampilan awal</button>
    </section>`;
}
view.addEventListener('change',e=>{
  const key=e.target.dataset.display;
  if(!key)return;
  prefs[key]=e.target.type==='checkbox'?e.target.checked:e.target.value;
  if(key==='noLyrics'&&cur()?.remote){
    refreshLyrics();
    if(!prefs.noLyrics)loadLyrics(cur());
  }
  if(key==='fast'&&prefs.fast){prefs.solid=false;prefs.still=false}
  if((key==='solid'||key==='still')&&prefs[key])prefs.fast=false;
  for(const k of ['fast','still','solid']){
    const toggle=view.querySelector('[data-display="'+k+'"]');if(toggle)toggle.checked=!!prefs[k];
  }
  if(key==='first'&&prefs.first){
    prefs[prefs.first]=true;
    view.querySelector('[data-display="'+prefs.first+'"]').checked=true;
  }
  if(key===prefs.first&&!prefs[key]){
    prefs.first='';view.querySelector('[data-display=first]').value='';
  }
  store.set('display110',prefs);applyDisplay();applyTheme();drawProgress();sendOptions();if(key==='tolerance')matches.clear();if(key==='historyQueue')renderQueue();
});
let settingsOpen='',settingsFilter='';
function groupSettings(){
  const groups=[
    ['key','Akun, layanan musik dan privasi','Profiles and music services'],
    ['play','Timer, kecepatan dan riwayat','Timer, speed and history'],
    ['radio',android?'Kualitas jaringan, radio dan antrean':'Radio, antrean dan gestur',android?'Network quality, radio and queue':'Radio, queue and gestures'],
    ...(android?[['eq','Stereo, DAC dan efek audio','Stereo, DAC and audio effects'],['history','Ruang penyimpanan sementara','Temporary audio and images']]:[]),
    ['mic','Lirik, volume dan kontrol','Lyrics, volume and controls'],
    ['download','Kelola musik offline','Manage offline music'],
    ['moon',android?'Tema, ikon aplikasi dan sampul':'Tema, font dan sampul',android?'Theme, app icon and artwork':'Theme, fonts and artwork'],
    ['home','Konten dan urutan','Content and order'],
    ['chart','Animasi dan efek kaca','Motion and glass effects'],
    ['globe',document.querySelector('select[data-language]').selectedOptions[0].text,document.querySelector('select[data-language]').selectedOptions[0].text],
    ['lib','Ekspor dan pulihkan data','Export and restore data']
  ];
  const field=$('#findSetting');
  field.value=settingsFilter;
  $$('.preferences > section').forEach((section,i)=>{
    const [glyph,id,en]=groups[i];
    const panel=document.createElement('details'),heading=section.querySelector('h2');
    panel.name='preferences';panel.open=settingsOpen===glyph;
    const summary=document.createElement('summary');
    summary.innerHTML=icon(glyph)+'<span><strong></strong><small>'+esc(label(id,en))+'</small></span>'+icon('back');
    summary.querySelector('strong').textContent=heading.textContent;
    heading.remove();
    section.replaceWith(panel);panel.append(summary,section);
    summary.onclick=e=>{
      if(field.value.trim())return;
      e.preventDefault();
      const before=summary.getBoundingClientRect().top;
      settingsOpen=panel.open?'':glyph;
      for(const other of $$('.preferences details'))other.open=other===panel&&!!settingsOpen;
      if(panel.open&&(summary.getBoundingClientRect().top<64||before>innerHeight*.45))panel.scrollIntoView({block:'start'});
    };
  });
  if(settingsFilter)queueMicrotask(()=>{if(field.isConnected)field.dispatchEvent(new Event('input',{bubbles:true}))});
}
function settingsView(){
  return `<div class="preferences">
    <input class="field" id="findSetting" type="search" placeholder="Cari pengaturan" aria-label="Cari pengaturan">
    <section><h2>${label('Akun & integrasi','Account & integrations')}</h2>
      ${accountButtons()}
      ${cloudControls()}
      <button data-act="listenBrainz">ListenBrainz <small>${listenToken?label("Putuskan","Disconnect"):label("Hubungkan","Connect")}</small></button>
      <p class="account-name">${esc(profile.name)} · ${account?label('Terhubung','Connected'):label('Tamu','Guest')}</p>
      <button data-act="together">${icon('radio')} Dengar berdua <small>Beta</small></button>
      <button data-act="logout">${icon('back')} Ganti nama panggilan</button>
    </section>
    <section><h2>Pengalaman mendengarkan</h2>
      <button data-act="studio">${icon('shuffle')} Mix durasi</button>
      <button data-act="playback">${icon('play')} ${embedded?'Kecepatan putar':'Equalizer dan kecepatan'} <small>${S.speed}×</small></button>
      <button data-act="timer">${icon('timer')} Timer tidur</button>
      <label>${icon('chart')} Negara tangga lagu<select id="region" aria-label="Negara tangga lagu">${chartRegions.map(r=>`<option value="${r.id}" ${r.id===chartRegion?'selected':''}>${r.l}</option>`).join('')}</select></label>
      ${android?'':`<button data-act="install" id="installApp">${icon('plus')} Pasang Alun</button>
      <p class="small" id="installHint" hidden></p>`}
      <label>${icon('history')} Simpan riwayat<input id="remember" type="checkbox" ${rememberHistory?'checked':''}></label>
      <button data-act="clearHistory" ${S.history.length?'':'disabled'}>${icon('trash')} Kosongkan riwayat <small>${S.history.length} lagu</small></button>
    </section>
    ${advancedSettings()}${displaySettings()}${performanceSettings()}${languageSettings()}<section><h2>Koleksi dan penyimpanan</h2>
      <button data-act="backupAll">${icon("history")} ${label("Ekspor koleksi, riwayat, Recap dan tampilan","Export library, history, Recap and appearance")}</button><button data-act="backup">${icon('list')} Ekspor playlist dan favorit</button>
      <button data-act="restore">${icon('plus')} Impor cadangan Alun</button>
      <p class="small">Cadangan JSON berisi playlist, lagu disukai, dan tautan Spotify tersimpan.</p>
    </section><p hidden id="noSettings">Pengaturan tidak ditemukan.</p></div>`;
}
view.addEventListener('input',event=>{
  const field=event.target;

  if(field.id==='remember'){
    rememberHistory=field.checked;
    store.set('remember',rememberHistory);
  }
  if(field.id!=='findSetting')return;
  const query=field.value.trim().toLowerCase();
  let found=false;
  settingsFilter=field.value;
  for(const section of $$('.preferences details > section')){
    const panel=section.parentElement;
    const items=[...section.querySelectorAll('button,a,label,h3,p:not([id])')];
    const group=panel.querySelector('summary strong').textContent.toLowerCase().includes(query);
    for(const item of items)item.hidden=!group&&!item.textContent.toLowerCase().includes(query);
    panel.hidden=!group&&items.every(item=>item.hidden);
    panel.name=query?'':'preferences';
    panel.open=query?!panel.hidden:panel.querySelector('use').getAttribute('href')==='#i-'+settingsOpen;
    found ||= !panel.hidden;
  }
  $('#noSettings').hidden=found;
});
let importSession=0;
function openImport(provider){
  const spotify=provider==='spotify';
  const form=$('#importPlaylist');
  form.reset();
  form.dataset.provider=spotify?'spotify':'youtube';
  form.querySelector('[type=submit]').disabled=false;
  $('#importStatus').textContent='';
  $('#importTitle').textContent=spotify?'Impor playlist Spotify':'Impor dari YouTube';
  form.querySelector('p.small').textContent=spotify
    ?'Tempel tautan playlist publik Spotify. Hingga 500 lagu akan disimpan sebagai daftar. Impor ulang untuk memperbarui.'
    :'Impor hingga 500 video pertama dari playlist publik YouTube atau YouTube Music.';
  $('#listUrl').placeholder=spotify?'https://open.spotify.com/playlist/…':'https://music.youtube.com/playlist?list=…';
  $('#listName').required=!spotify;
  $('#listName').parentElement.hidden=spotify;
  ++importSession;
  $('#importDialog').showModal();
}
function snapshotTracks(items){
  if(!Array.isArray(items))return [];
  return items.filter(t=>t?.kind==='track'&&/^[a-zA-Z0-9]{22}$/.test(t.id)&&
    typeof t.name==='string'&&typeof t.artist==='string').map(t=>({
      kind:'track',id:t.id,name:t.name.slice(0,180),artist:t.artist.slice(0,180),
      seconds:Number(t.seconds)||0,image:https(t.image).startsWith('https://i.scdn.co/')?t.image:''
    }));
}
async function importSpotify(url,submit,status,session){
  const match=url.pathname.match(/^\/(?:intl-[a-z-]+\/)?playlist\/([a-zA-Z0-9]{22})\/?$/i);
  if(url.origin!=='https://open.spotify.com'||!match){
    status.textContent='Gunakan tautan playlist publik dari open.spotify.com.';return;
  }
  const id=match[1];
  submit.disabled=true;
  status.textContent='Memuat playlist…';
  try{
    const data=await spFetch('playlist',id,undefined,true);
    if(!$('#importDialog').open||session!==importSession)return;
    const items=snapshotTracks(data.items);
    if(!items.length)throw Error();
    const entry={id,kind:'playlist',name:String(data.title||'Spotify').slice(0,180),image:items[0].image,items};
    const next=[entry,...pinned.filter(x=>x.id!==id)];
    store.set('pinnedSpotify',next);
    if(JSON.stringify(store.get('pinnedSpotify',[]))!==JSON.stringify(next)){
      status.textContent='Penyimpanan penuh. Ekspor koleksi di Pengaturan.';return;
    }
    pinned=next;
    $('#importDialog').close();
    location.hash='spotify-playlist-'+id;
    toast(languageUI.text('Playlist diimpor')+' · '+items.length);
  }catch{status.textContent='Playlist belum bisa diimpor. Periksa tautan dan akses publiknya.'}
  finally{if(session===importSession)submit.disabled=false}
}
$('#importPlaylist').onsubmit=async event=>{
  event.preventDefault();
  const submit=event.target.querySelector('button[type=submit]');
  const status=$('#importStatus');
  const url=new URL($('#listUrl').value);
  const session=importSession;
  if(event.target.dataset.provider==='spotify')return importSpotify(url,submit,status,session);
  const playlistId=url.searchParams.get('list');
  const name=$('#listName').value.trim();
  if(!name||!['www.youtube.com','youtube.com','music.youtube.com','m.youtube.com','youtu.be'].includes(url.hostname)||!/^PL[\w-]{8,64}$/.test(playlistId)){
    status.textContent='Isi nama dan tautan playlist YouTube publik dengan ID berawalan PL.';
    return;
  }
  submit.disabled=true;
  status.textContent='Memuat playlist…';
  try{
    const items=[],seen=new Set();
    let pageToken;
    do{
      const page=await yt('playlistItems',{playlistId,...(pageToken?{pageToken}:{})});
      if(!$('#importDialog').open||session!==importSession)return;
      items.push(...page.items);
      status.textContent=label('Memeriksa ','Checking ')+items.length+'…';
      pageToken=page.nextPageToken;
      if(seen.has(pageToken))throw Error();
      seen.add(pageToken);
    }while(pageToken&&items.length<500&&seen.size<10);
    if(!$('#importDialog').open||session!==importSession)return;
    const ids=[...new Set(items.map(item=>item.snippet?.resourceId?.videoId).filter(okVid))];
    const missing=ids.filter(id=>!TR['yt-'+id]?.duration);
    for(let i=0;i<missing.length;i+=50){
      const videos=await yt('videos',{id:missing.slice(i,i+50).join(',')});
      if(!$('#importDialog').open||session!==importSession)return;
      videos.items.forEach(ingestYt);
    }
    const tracks=ids.map(id=>'yt-'+id).filter(id=>TR[id]?.duration);
    if(!tracks.length)throw Error();
    if(!fitsLibrary(tracks)){status.textContent=label('Kapasitas koleksi terlampaui.','Library capacity exceeded.');return}
    const playlist={id:crypto.randomUUID(),name,tracks};
    S.playlists.push(playlist);
    save();saveRemote();renderSide();
    $('#importDialog').close();
    event.target.reset();
    status.textContent='';
    location.hash='daftar-'+playlist.id;
    toast(tracks.length+' video diimpor');
  }catch{if(session===importSession)status.textContent='Playlist belum bisa diimpor. Periksa tautan dan akses publiknya.'}
  finally{if(session===importSession)submit.disabled=false}
};
function libraryData(full=false){
  const ids=new Set([...(full?S.history:[]),...S.liked,...S.playlists.flatMap(p=>p.tracks)]);
  const videos=[...ids].map(id=>TR[id]).filter(t=>t?.yt&&!t.curated)
    .map(t=>({vid:t.vid,title:t.title,artist:AR[t.artist].name,duration:t.duration}));
  return {format:'alun-1',liked:[...S.liked],playlists:S.playlists,videos,pinned};
}
function fullBackup(){
  flushReplay();
  return {...libraryData(true),full:{history:S.history,display:prefs,replay,theme:S.theme}};
}
function restoreExtras(data){
  const f=data.full;
  if(!f||!confirm(label('Ganti riwayat, Recap dan tampilan di perangkat ini?','Replace history, Recap and appearance on this device?')))return;
  if(Array.isArray(f.history))S.history=f.history.filter(x=>typeof x==='string'&&playable(x)).slice(0,20);
  const clean={};
  for(const [year,rows] of Object.entries(f.replay||{})){
    if(!/^\d{4}$/.test(year))continue;
    clean[year]=Object.create(null);
    for(const [id,row] of Object.entries(rows||{})){
      if(!/^[\w-]{1,64}$/.test(id)||Object.hasOwn(Object.prototype,id)||typeof row?.title!=='string'||typeof row.artist!=='string')continue;
      if(!Number.isFinite(row.seconds)||row.seconds>32000000||!Number.isSafeInteger(row.plays)||row.seconds<0||row.plays<0)continue;
      clean[year][id]={artist:row.artist.slice(0,150),title:row.title.slice(0,200),seconds:row.seconds,plays:row.plays};
    }
  }
  for(const key of Object.keys(replay))delete replay[key];
  Object.assign(replay,clean);store.set('replayV1',replay);
  const form=document.createElement('template');
  form.innerHTML=advancedSettings()+displaySettings();
  for(const el of form.content.querySelectorAll('[data-display]')){
    const key=el.dataset.display,v=f.display?.[key];
    if(key==="launcher")continue;
    if(el.type==='checkbox'?typeof v==='boolean':[...el.options].some(o=>o.value===v))prefs[key]=v;
  }
  if(['dark','light'].includes(f.theme)){S.theme=f.theme;store.set('theme',S.theme);applyTheme()}
  store.set('display110',prefs);applyDisplay();sendOptions();save();saveRemote();
}
async function exportLibrary(full=false){
  const data=full?fullBackup():libraryData();
  if(android){
    try{
      const result=await nativeAudio.saveLibrary({content:JSON.stringify(data)});
      if(result?.saved)toast('Cadangan tersimpan');
    }catch{toast('Gagal menyimpan cadangan')}
    return;
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download='koleksi-alun.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('#restoreFile').onchange=async event=>{
  const file=event.target.files[0];
  event.target.value='';
  if(!file)return;
  try{
    if(file.size>5000000)throw Error();
    const data=JSON.parse(await file.text());
    const missing=mergeLibrary(data);restoreExtras(data);
    save();saveRemote();renderSide();location.hash='koleksi';
    toast(missing.size?`${missing.size} lagu tidak tersedia di perangkat ini`:'Koleksi berhasil digabungkan');
  }catch{toast('Cadangan Alun tidak dapat dibaca')}
};
function mergeLibrary(data){
    if(data.format!=='alun-1'||![data.liked,data.playlists,data.videos].every(Array.isArray))throw Error();
    if(!data.playlists.every(p=>typeof p.name==='string'&&Array.isArray(p.tracks)))throw Error();
    for(const v of data.videos){
      if(typeof v.vid!=='string'||!okVid(v.vid)||TR['yt-'+v.vid])continue;
      const id=ingestYt({id:v.vid,snippet:{title:String(v.title),channelTitle:String(v.artist)+' - Topic',
        thumbnails:{medium:{url:`https://i.ytimg.com/vi/${v.vid}/mqdefault.jpg`}}}});
      TR[id].duration=Number(v.duration)||0;
    }
    const available=id=>typeof id==='string'&&Object.hasOwn(TR,id);
    const missing=new Set([...data.liked,...data.playlists.flatMap(p=>p.tracks)].filter(id=>!available(id)));
    data.liked.filter(available).forEach(id=>S.liked.add(id));
    for(const playlist of data.playlists){
      const tracks=playlist.tracks.filter(available);
      const name=playlist.name.slice(0,40);
      if(!S.playlists.some(p=>p.name===name&&p.tracks.join()===tracks.join())){
        S.playlists.push({id:crypto.randomUUID(),name,tracks});
      }
    }
    if(Array.isArray(data.pinned)){
      for(const x of data.pinned.slice(0,500)){
        if(!x||!['album','playlist','artist'].includes(x.kind)||typeof x.id!=='string'||
          !/^[a-zA-Z0-9]{22}$/.test(x.id)||pinned.some(t=>t.id===x.id))continue;
        const image=https(x.image);
        pinned.push({id:x.id,items:x.kind==='playlist'?snapshotTracks(x.items):[],name:String(x.name).slice(0,180),kind:x.kind,
          image:image.startsWith('https://i.scdn.co/')?image:''});
      }
      store.set('pinnedSpotify',pinned);
    }
    return missing;
}

/* ---------- router ---------- */
let returnPage='beranda', returnScroll=0, restoringPage=false;
const mobilePlayer=matchMedia('(max-width:760px)');
function route(){
  const h=location.hash.slice(1)||'beranda';
  if(!C||!C.albums){return}
  if(h==='replay'&&document.body.dataset.page!=='replay')openYearStory();
  else if(h!=='replay')$('#yearStory')?.close();
  let html,nav=h;
  if(h!=='putar')returnPage=h;
  const changed=document.body.dataset.page!==h;
  if(!originLayer)document.body.dataset.page=h;
  document.body.classList.toggle('full-player',h==='putar'&&!!cur());if(android)sendOptions(false);
  if(h==='putar'&&originLayer){
    syncLyrics(true);
    $('#bLyr').setAttribute('aria-pressed','false');
    drawProgress();return;
  }
  if(h==='beranda')html=vHome();
  else if(h==='jelajah')html=exploreView();
  else if(h==='radio')html=radioView();
  else if(h==='pengaturan')html=settingsView();
  else if(h.startsWith('mix-')){html=mixView(h.slice(4));nav='jelajah'}
  else if(h==='populer')html=spotifyHome()||'<p>Tangga lagu belum tersedia.</p>';
  else if(h==='cari')html=searchView();
  else if(/^spotify-(album|playlist|show|artist)-[a-zA-Z0-9]{22}$/.test(h)){
    nav='cari';const [,kind,id]=h.split('-');html=spShelf(kind,id);
  }
  else if(h==='replay')html=replayView();
  else if(h==='riwayat')html=historyView();
  else if(h==='koleksi')html=vCollection();
  else if(h==='unduhan'){html=offlineView();nav='koleksi'}
  else if(h==='suka'){html=vLiked();nav='koleksi'}
  else if(h==='putar')html=vNow();
  else if(h.startsWith('album-'))html=vAlbum(h.slice(6));
  else if(h.startsWith('artis-'))html=vArtist(h.slice(6));
  else if(h.startsWith('daftar-'))html=vPlaylist(h.slice(7));

  else{html=vHome();nav='beranda'}
  $('#pageName').textContent=({replay:'Alun Recap',jelajah:'Jelajah',radio:'Radio',pengaturan:'Pengaturan',beranda:'Beranda',populer:'Tangga lagu',cari:'Cari',riwayat:'Riwayat',koleksi:'Koleksi',putar:'Sedang diputar'})[nav]||'Alun';
  if(ytPend&&(nav!=='cari'||S.query.trim().toLowerCase()!==ytPend||searchSpace!=='catalog'))cancelPendingSearch();
  if(!html.includes('id="spResults"')){
    clearTimeout(spTimer);spTimer=null;spController?.abort();spController=null;spQuery='';
  }
  view.innerHTML=html;
  if(changed&&view.animate&&!reduce&&!restoringPage){
    view.animate([{opacity:.6,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:230,easing:'cubic-bezier(.2,.75,.24,1)'});
  }
  if(h==='pengaturan'){groupSettings();currentNetwork()}else settingsFilter=settingsOpen='';
  if(h.startsWith('album-'))$('#pageName').textContent='Album';
  if(h.startsWith('artis-'))$('#pageName').textContent='Artis';
  if(h.startsWith('daftar-'))$('#pageName').textContent='Playlist';
  if(!restoringPage&&h==='cari'&&!S.query&&document.activeElement!==$('#qInput'))$('#qInput').focus();
  $$('[data-nav]').forEach(a=>a.dataset.nav===nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $$('#sidePl a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('#backBtn').hidden=h==='beranda';
  $('#bLyr').setAttribute('aria-pressed',h==='putar'&&!mobilePlayer.matches);
  if(h==='putar'){lastLyr=-1;syncLyrics(true);drawProgress()}

}
function rerender(){const st=main.scrollTop;route();main.scrollTop=st}

/* ---------- sidebar ---------- */
function renderSide(){
  const el=$('#sidePl');
  el.innerHTML=`<li><a href="#suka"><span class="mini" style="background:var(--hot)"><svg aria-hidden="true" style="color:#fff;width:16px"><use href="#i-heart"/></svg></span>Lagu disukai</a></li>`+
  S.playlists.map(p=>{const f=p.tracks.find(t=>TR[t]);return `<li><a href="#daftar-${esc(p.id)}"><span class="mini">${f?img(TR[f].album,'',34):'<svg aria-hidden="true" style="width:16px"><use href="#i-list"/></svg>'}</span>${esc(p.name)}</a></li>`}).join('')+
  `<li><button class="sbtn" data-act="newpl"><svg aria-hidden="true"><use href="#i-plus"/></svg>Buat playlist</button></li>`}

/* ---------- now playing panel ---------- */
function renderNow(){
  const t=cur();
  $('#pLike').disabled=!t;
  if(!t){$('#npBody').innerHTML=`<div class="state" style="margin:0;padding:20px"><h3>Belum ada lagu</h3><p>Pilih lagu dari beranda untuk mulai.</p></div>`;renderQueue();return}
  const a=AL[t.album];
  const artwork='url('+JSON.stringify(cover(a.id))+')';
  $('#app').style.setProperty('--art',artwork);
  $('#np').style.setProperty('--lyricArt',artwork);
  styleLyrics();
  $('#playingFrom').textContent=a.title||t.title;$('#audioMeta').textContent=downloaded.has(t.vid)?'Offline':t.original?'Alun Originals · MP3':'YouTube';
  $('#lyricLine').removeAttribute('data-original-lyrics');
  $('#lyricLine').textContent='Lihat lirik';
  $('#tDur').textContent=fmt(t.duration);$('#pImg').src=coverS(a.id);$('#pTitle').textContent=t.title;$('#pArtist').textContent=AR[t.artist].name;
  $('#pLike').setAttribute('aria-pressed',S.liked.has(t.id));$('#pLike').dataset.like=t.id;$('#pLike').setAttribute('aria-label','Sukai '+t.title);
  $('#npBody').innerHTML=`<button class="np-cov" data-act="gonow" aria-label="Buka tampilan penuh ${esc(t.title)}">${img(a.id,'',300)}</button>
  <div class="np-t" style="margin-top:12px"><div><b>${esc(t.title)}</b><a href="#artis-${esc(t.artist)}">${esc(AR[t.artist].name)}</a>${t.remote&&t.link?`<a class="src" href="${esc(t.link)}" target="_blank" rel="noopener">Buka di ${srcName(t)}</a>`:''}</div>
  <button class="ibtn sm heart" data-act="like" data-like="${esc(t.id)}" aria-pressed="${S.liked.has(t.id)}" aria-label="Sukai ${esc(t.title)}"><svg aria-hidden="true"><use href="#i-heart"/></svg></button></div>`;
  $('#shareLine').hidden=S.npTab!=='l'||!t.lyrics?.length;
  $('#paneL').innerHTML=lyricsHTML(t,false);lastLyr=-1;if(t.remote)loadLyrics(t);
  drawProgress();renderQueue();markRows();
  $('#tDur').textContent=fmt(t.duration);
  document.title=t.title+' · '+AR[t.artist].name+' · Alun';
  if(!android&&'mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:AR[t.artist].name,album:a.title,...(a.img?{artwork:[{src:a.img,sizes:'480x480'}]}:{})})}catch(e){}}
}
let dragFrom=null;
const selected=new Set();
function renderQueue(){
  if(android)deviceDeck.syncQueue();
  selected.clear();
  const el=$('#paneQ'),t=cur();
  if(!t){el.innerHTML=`<p class="small">Antrean kosong.</p>`;return}
  const next=S.queue.slice(S.qi+1);
  const item=(id,i,isCur)=>{const x=TR[id];return `<li class="qi${isCur?' cur':''}" ${isCur?'':`draggable="true" data-qi="${i}"`}><button class="tp" data-act="${isCur?'gonow':'jump'}" data-qi="${i}" aria-label="${isCur?'Sedang diputar: ':'Putar '}${esc(x.title)}">${img(x.album,'',40)}<span><b>${esc(x.title)}</b><span>${esc(AR[x.artist].name)}</span></span></button>
   ${isCur?'':`<span class="qa"><span class="queue-grip" aria-hidden="true"></span><button class="ibtn" data-act="qup" data-qi="${i}" aria-label="Naikkan ${esc(x.title)}" ${i===S.qi+1?'disabled':''}><svg aria-hidden="true"><use href="#i-up"/></svg></button><button class="ibtn" data-act="qdown" data-qi="${i}" aria-label="Turunkan ${esc(x.title)}" ${i===S.queue.length-1?'disabled':''}><svg aria-hidden="true"><use href="#i-down"/></svg></button><button class="ibtn" data-act="qrm" data-qi="${i}" aria-label="Hapus ${esc(x.title)} dari antrean"><svg aria-hidden="true"><use href="#i-x"/></svg></button></span>`}</li>`};
  const previous=prefs.historyQueue?S.queue.slice(Math.max(0,S.qi-25),S.qi):[];
  const historyRows=previous.map((id,i)=>`<button class="lineHit" data-act="jump" data-qi="${S.qi-previous.length+i}">${esc(TR[id]?.title||id)}</button>`).join('');
  el.innerHTML=`${historyRows?'<details><summary>'+label('Sebelumnya','Previously queued')+'</summary>'+historyRows+'</details>':''}<ul class="tl">${item(t.id,S.qi,true)}</ul><div class="q-h"><span>Berikutnya · ${next.length} lagu${S.shuffle?' · acak':''}</span><button data-act="qsave">${label("Simpan","Save")}</button>${next.length?'<button data-act="qselect">Pilih</button><button data-act="qclear">Kosongkan</button>':''}</div>
  ${next.length?`<div id="batch" hidden><button data-act="qall">Semua</button><button data-act="qdelete" disabled>Hapus</button></div><ul class="tl" id="qList">${next.map((id,k)=>item(id,S.qi+1+k,false)).join('')}</ul>`:`<p class="small">Tidak ada lagu berikutnya${S.repeat==='all'?', antrean akan diulang dari awal':''}. Tambahkan dari daftar lagu mana pun.</p>`}`;
}
function markRows(){const id=cur()?.id;$$('.tr').forEach(r=>r.classList.toggle('on',r.dataset.id===id));
  $$('[data-act=playctx]').forEach(b=>{const u=b.querySelector('use');if(u)u.setAttribute('href','#'+playIcon(b.dataset.key));
    if(b.closest('.feature-actions'))b.querySelector('span').textContent=playIcon(b.dataset.key)==='i-play'?'Putar':'Jeda'})}

/* ---------- audio graph ---------- */
const bands=[60,170,600,1800,5000,12000,16000];
const presets={
  Datar:[0,0,0,0,0,0,0],
  Bas:[6,4,1,0,-1,0,0],
  Vokal:[-2,-1,2,4,2,0,0],
  Jernih:[-1,-1,0,2,3,4,3],
  Hangat:[3,2,1,0,-1,-2,-2]
};
let graph;
function activateEqualizer(){
  try{
    if(!graph){
      const context=new AudioContext();
      const filters=bands.map((hz,i)=>{
        const node=context.createBiquadFilter();
        node.type=i===0?'lowshelf':i===bands.length-1?'highshelf':'peaking';
        node.frequency.value=hz;
        node.Q.value=1;
        return node;
      });
      const gain=context.createGain();
      const source=context.createMediaElementSource(el);
      filters.reduce((previous,node)=>previous.connect(node),source).connect(gain).connect(context.destination);
      graph={context,filters,gain};
      context.createMediaElementSource(deckB).connect(filters[0]);
      applyEqualizer();
    }
    if(graph.context.state==='suspended')graph.context.resume().catch(()=>toast('Ketuk putar untuk mengaktifkan audio'));
  }catch{toast('Equalizer belum didukung oleh browser ini')}
}
function applyEqualizer(){
  if(android){deviceDeck.send('eq',0,{levels:S.eq});return}
  if(!graph)return;
  const time=graph.context.currentTime;
  graph.filters.forEach((node,i)=>node.gain.setTargetAtTime(S.eq[i],time,.015));
  graph.gain.gain.setTargetAtTime(10**(-Math.max(0,...S.eq)/20),time,.015);
}
function renderEqualizer(){
  const unsupported=android&&deviceDeck.equalizer==='unsupported';
  $('#eqPresets').hidden=unsupported;
  $('.eq-wrap').hidden=unsupported;
  $('#eqNote').textContent=unsupported?'Equalizer tidak tersedia di perangkat ini.':
    android&&deviceDeck.equalizer!=='ready'?'Putar lagu untuk mengaktifkan equalizer.':'Aktif untuk semua sumber audio · dB';
  $('#eqPresets').innerHTML=Object.keys(presets).map(name=>
    `<button data-eq="${name}" aria-pressed="${presets[name].every((v,i)=>v===S.eq[i])}">${name}</button>`).join('');
  $('#eqBands').innerHTML=bands.map((hz,i)=>`<label><output>${S.eq[i]}</output>
    <input type="range" min="-12" max="12" step="1" value="${S.eq[i]}" data-band="${i}" aria-label="${hz} Hz">
    ${hz>=1000?hz/1000+'k':hz}</label>`).join('');
}
$('#eqBands').oninput=event=>{
  const input=event.target;
  S.eq[Number(input.dataset.band)]=Number(input.value);
  input.previousElementSibling.textContent=input.value;
  store.set('eq',S.eq);
  applyEqualizer();
  $$('#eqPresets button').forEach(b=>b.setAttribute('aria-pressed',presets[b.dataset.eq].every((v,i)=>v===S.eq[i])));
};
$('#eqPresets').onclick=event=>{
  const preset=presets[event.target.dataset.eq];
  if(!preset)return;
  S.eq=preset.slice();
  store.set('eq',S.eq);
  applyEqualizer();
  renderEqualizer();
};

function setLoading(v){
  if(S.loading===v)return;
  S.loading=v;
  $('#bPlay').classList.toggle('loading',v);
  $('#bPlay').setAttribute('aria-busy',String(v));
}

async function loadIndex(i,auto=true,at=0){
  const id=S.queue[i];if(!playable(id))return;S.qi=i;const t=TR[id];
  if(sectionLoop)clearSection();

  matchRequest++;hideFailure();S.resumeAt=at;cancelMix();chooseDeck(t);resetListening();setLoading(true);
  seeking=false;
  seek.value=t.duration?Math.round(at/t.duration*1000):0;
  $('#tCur').textContent=fmt(at);
  wave.style.setProperty('--loaded','0%');
  if(party?.connected&&party.sync){
    if(party.host){
      cancelStart(party);
      if(auto&&okVid(t.vid)&&!t.personal)prepareStart(party,t.vid,at);
    }
    if(party.pending)auto=false;
  }
  // Start the media request before the artwork, queue and lyric rendering work.
  if(android||audio===videoDeck){
    if(android)warmRecording(id);
    audio.load(t.vid,at,auto);
    renderNow();
    updatePlay();
    if(onHash('#putar'))route();
    saveRemoteSoon();saveSession();return;
  }
  audio.src=t.audioUrl||'/api/stream?id='+encodeURIComponent(t.vid);
  renderNow();updatePlay();
  if(onHash('#putar'))route();
  audio.playbackRate=S.speed;audio.preservesPitch=true;
  if(at)audio.addEventListener('loadedmetadata',()=>{if(cur()?.id===id)audio.currentTime=at},{once:true});
  saveRemoteSoon();saveSession();
  if(auto){try{await playAudio()}catch(e){if(e.name!=='AbortError'&&!audio.error){setLoading(false);toast('Browser menahan pemutaran otomatis. Tekan tombol putar.')}}}
  else setLoading(false);
}
const heardSession=new Set();
function pushHistory(id){heardSession.add(id);if(!rememberHistory)return;S.history=[id,...S.history.filter(x=>x!==id)].slice(0,20);save();if(location.hash==='#riwayat')rerender()}

/* ---------- queue ops ---------- */
const shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function playList(ids,startId,key,forceShuffle,at=0){
  ids=ids.filter(playable);
  if(!ids.length||(startId&&!playable(startId)))return toast('Lagu ini tidak tersedia.',{label:'Beranda',fn:()=>location.hash='beranda'});
  if(forceShuffle&&!S.shuffle)setShuffle(true,true);
  S.base=ids.slice();S.ctxKey=key||'';
  const start=startId||(S.shuffle?ids[Math.floor(Math.random()*ids.length)]:ids[0]);
  S.queue=S.shuffle?[start,...shuffled(ids.filter((_,index)=>index!==ids.indexOf(start)))]:ids.slice();
  loadIndex(S.queue.indexOf(start),true,at);
  if(prefs.autoExpand&&key!=='together'&&!onHash('#putar'))expandPlayer();
}
function setShuffle(v,silent){
  S.shuffle=v;store.set('shuffle',v);const b=$('#bShuf');b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'Acak: nyala':'Acak: mati');
  const t=cur();
  if(t&&S.base.length){S.queue=v?[t.id,...shuffled(S.queue.filter((_,index)=>index!==S.qi))]:(S.base.includes(t.id)?S.base.slice():S.queue);S.qi=S.queue.indexOf(t.id);renderQueue();saveSession()}
  if(!silent)toast(v?'Acak menyala':'Acak dimatikan')}
function setRepeat(v){S.repeat=v;deviceDeck?.send('repeat',0,{mode:S.sleepAtEnd?'off':v});store.set('repeat',v);const b=$('#bRep');
  b.setAttribute('aria-pressed',v!=='off');b.setAttribute('aria-label',{off:'Ulangi: mati',all:'Ulangi: semua',one:'Ulangi: satu lagu'}[v]);$('#repUse').setAttribute('href',v==='one'?'#i-repeat1':'#i-repeat');renderQueue()}
async function next(auto){
  if(!S.queue.length)return;
  if(auto&&S.repeat==='one'){audio.currentTime=0;audio.play();return}
  if(S.qi===S.queue.length-1&&canContinue(!auto)){
    const queue=S.queue,index=S.qi;
    await prepareChartNext(!auto);
    if(queue!==S.queue||index!==S.qi||(auto&&S.sleepAtEnd))return;
  }
  if(S.qi<S.queue.length-1)return loadIndex(S.qi+1);
  if(auto?S.repeat==='all':S.queue.length>1)return loadIndex(0);
  if(!auto){
    if(party?.connected&&!party.host)return toast(label('Pemutaran mengikuti host.','The host controls playback.'));
    return toast(label('Tidak ada lagu lain di antrean.','No other songs in this queue.'),{
      label:label('Cari lagu','Find music'),fn:()=>location.hash='cari'
    });
  }
  if(!android){audio.currentTime=0;audio.pause()}
}
function prev(){
  if(!S.queue.length)return;
  if(S.qi>0)return loadIndex(S.qi-1);
  if(S.repeat==='all'&&S.queue.length>1)return loadIndex(S.queue.length-1);
  const previous=S.history.find(id=>id!==cur()?.id&&playable(id));
  if(previous&&S.ctxKey!=='together'){
    S.queue.unshift(previous);S.base.unshift(previous);
    return loadIndex(0);
  }
  audio.currentTime=0;
  if(audio.paused)togglePlay();
  toast(label('Kembali ke awal lagu','Restarted first track'));
}
function togglePlay(){
  if(party?.pending){
    if(party.host){
      cancelStart(party);audio.pause();party.broadcast?.();
      const paused=label('Dijeda','Paused');peerStatus(paused);toast(paused);
    }
    else toast(label('Menunggu host','Waiting for the host'));
    return;
  }
  matchRequest++;
  if(!cur()){if(C)playList(AL[C.albums[Math.floor(Date.now()/864e5)%C.albums.length].id].tracks,null,'album-'+C.albums[Math.floor(Date.now()/864e5)%C.albums.length].id);return}
  if(!audio.src||audio.error||(android&&audio.ended)){loadIndex(S.qi,true,audio.ended?0:S.resumeAt);return}
  if(audio.paused&&party?.host&&party.connected&&party.sync&&okVid(cur().vid)&&!cur().personal){
    prepareStart(party,cur().vid,audio.currentTime);
    return;
  }
  if(audio.paused)playAudio().catch(e=>{if(e.name!=='AbortError')toast('Lagu belum bisa diputar. Coba lagi.')});else audio.pause()}
function lyricShift(t){return t.shiftSeconds??=(Number(store.get('lyricShift-'+t.id,0))||0)}
let sectionLoop=null;
function clearSection(){
  sectionLoop=null;$('#loopActive').hidden=true;
  if(android)deviceDeck.send('section',0,{end:0});
}
function openSection(){
  if(party?.connected&&!party.host)return toast('Akhiri sesi bersama sebelum mengulang bagian lagu');
  if(!cur()||!audio.src)return toast('Putar lagu terlebih dahulu');
  const d=$('#studio'),track=cur(),duration=Math.floor(audio.duration||track.duration);
  if(duration<3)return toast('Durasi belum tersedia');
  const start=sectionLoop?.from??Math.min(duration-3,Math.floor(audio.currentTime));
  const end=sectionLoop?.to??Math.min(duration-1,start+15);
  const marker=(label,id,value)=>`<label class="marker">${label}<output></output>
    <input type="range" id="${id}" min="0" max="${duration-1}" value="${value}"></label>`;
  d.innerHTML=`<div class="dlg-h"><h2 id="studioTitle">Ulang bagian A–B</h2><button class="ibtn" data-close aria-label="Tutup">${icon('x')}</button></div>
    <p>${esc(track.title)}</p>${marker('Mulai · A','loopA',start)}${marker('Akhir · B','loopB',end)}
    <p id="loopNote"></p><div class="dlg-a"><button class="btn" id="stopAB">Matikan</button><button class="btn acc" id="goAB">Ulangi</button></div>`;
  const a=$('#loopA'),b=$('#loopB');
  function update(){
    for(const input of [a,b])input.previousElementSibling.textContent=fmt(+input.value);
    const diff=b.value-a.value;
    $('#goAB').disabled=diff<2;
    $('#loopNote').textContent=diff<2?'Titik B minimal 2 detik setelah A.':'Durasi bagian · '+fmt(diff);
  }
  a.oninput=b.oninput=update;update();
  $('#stopAB').onclick=()=>{clearSection();d.close()};
  $('#goAB').onclick=async()=>{
    if(cur()!==track){d.close();return toast('Lagu sudah berganti')}
    const from=+a.value,to=+b.value;
    if(android)try{await nativeAudio.command({action:'section',value:from*1000,end:to*1000,vid:track.vid})}
    catch{return toast('Belum bisa mengulang bagian ini')}
    sectionLoop={id:track.id,from,to};
    $('#loopActive').hidden=false;
    d.close();audio.currentTime=from;if(audio.paused)togglePlay();
  };
  d.showModal();
}
async function chooseRecording(t,available){
  const d=document.createElement('dialog');
  d.className='dlg recordings';
  d.innerHTML='<div class="dlg-h"><h2>'+label('Pilih versi','Choose version')+'</h2><button class="ibtn" data-close aria-label="Close">'+icon('x')+'</button></div><section aria-live="polite">…</section>';
  document.body.append(d);
  d.onclose=()=>d.remove();
  d.showModal();
  const section=d.querySelector('section');
  try{
    const artist=t.catalogArtist||AR[t.artist]?.name||'';
    const origin=document.createElement('p');
    origin.className='small';
    origin.textContent=label('Sumber aktif · ','Current source · ')+[t.sourceTitle||t.title,t.sourceChannel||artist].join(' · ');
    section.before(origin);
    const vs=available||await versions(t.catalogTitle||t.title,artist);
    if(!d.open)return;
    const candidates=vs.filter(v=>okVid(v.id)&&v.id!==t.vid&&v.status?.embeddable!==false&&isoDur(v.contentDetails?.duration)>=45&&isoDur(v.contentDetails.duration)<=900);
    const score=v=>sourceScore(v,t.catalogTitle||t.title,artist,t.duration,60);
    candidates.sort((a,b)=>score(b)-score(a));
    if(!candidates.length)throw Error();
    section.innerHTML=candidates.map((v,i)=>'<button data-pick="'+i+'"><b>'+esc(v.snippet.title)+'</b><small>'+esc(v.snippet.channelTitle)+' · '+fmt(isoDur(v.contentDetails.duration))+'</small></button>').join('');
    section.onclick=e=>{
      const button=e.target.closest('[data-pick]');
      if(!button)return;
      const id=ingestYt(candidates[button.dataset.pick]);
      if(!id){button.disabled=true;return}
      if(t.spotifyId){
        const v=candidates[button.dataset.pick];
        const choices=store.get('recordingChoices',{});
        delete choices[t.spotifyId];
        choices[t.spotifyId]={id:v.id,snippet:{title:v.snippet.title,channelTitle:v.snippet.channelTitle,
          thumbnails:{high:v.snippet.thumbnails?.high}},contentDetails:{duration:v.contentDetails.duration}};
        store.set('recordingChoices',Object.fromEntries(Object.entries(choices).slice(-200)));
        Object.assign(TR[id],{spotifyId:t.spotifyId,catalogTitle:t.catalogTitle||t.title,catalogArtist:artist});
        matches.set(t.spotifyId,Promise.resolve(id));
      }
      d.close();
      if(cur()===t){
        S.queue[S.qi]=id;
        commitQueueEdit();
        loadIndex(S.qi);
      }else{
        playList([id],id,'alternative');
        if(t.remaining?.length)chartQueue={remaining:t.remaining,queue:S.queue};
      }
    };
  }catch{section.textContent=label('Versi lain belum tersedia.','No other versions available.')}
}
function songMenu(t){
  if(!t)return;
  const d=$('#songSheet'),a=AL[t.album],artist=AR[t.artist].name;
  const item=(cmd,glyph,label)=>`<button data-option="${cmd}">${icon(glyph)}${label}</button>`;
  d.innerHTML=`<div class="sheetIntro">${img(t.album,'',64)}
    <span><b id="sheetTitle">${esc(t.title)}</b><small>${esc(artist)} · ${fmt(t.duration)}</small></span>
    <button class="ibtn" data-close aria-label="Tutup">${icon('x')}</button></div>
    <div class="sheetGroup">
      ${cur()===t?item('lrc','mic',label('Muat lirik .lrc','Load .lrc lyrics'))+item('mark','heart',label('Tandai bagian ini','Bookmark this moment')):''}
      ${cur()===t&&Number.isFinite(store.get('cue-'+t.id,null))?item('cue','play',label('Ke penanda','Go to bookmark')+' · '+fmt(store.get('cue-'+t.id,0))):''}
      ${t.vid&&!t.original&&!t.personal?item('versions','search',label('Pilih versi lain','Choose another version')):''}
      ${item('next','next','Putar berikutnya')}
      ${item('append','addq','Tambah ke antrean')}
      ${item('playlist','list','Tambah ke playlist')}
      ${android||t.original?item('download',downloaded.has(t.vid)?'trash':'download',pendingDownloads.has(t.vid)?label('Mengunduh ','Downloading ')+(downloadProgress.get(t.vid)||0)+'%':downloaded.has(t.vid)?label('Hapus unduhan','Remove download'):label('Unduh','Download')):''}
      ${!t.original&&!t.personal?item('radio','radio','Mulai radio lagu'):''}
    </div>
    <div class="sheetGroup">
      ${!a.single&&!t.original?`<a href="#album-${esc(a.id)}">${icon('lib')}Album · ${esc(a.title)}</a>`:''}
      ${!t.original&&!t.personal?`<a href="#artis-${esc(t.artist)}">${icon('mic')}${label('Artis','Artist')} · ${esc(artist)}</a>`:''}
      ${t.original&&(android||isSecureContext)?item('cast','radio',castSession()?'Cast · '+label('Kontrol','Controls'):'Chromecast'):''}
      ${t.link?item('share','up',navigator.share?label('Bagikan lagu','Share song'):label('Salin tautan lagu','Copy song link')):''}
      ${t===cur()?item('ab','repeat','Ulang bagian A–B'):''}
      ${item('timer','timer','Timer tidur')}
    </div>
    <label class="shift">Waktu lirik <output></output>
      <input type="range" min="-5" max="5" step="0.25" value="${lyricShift(t)}" aria-label="Waktu lirik">
      <small>Lebih awal</small><small>Lebih lambat</small></label>`;
  const range=d.querySelector('input'),value=d.querySelector('output');
  value.textContent=range.value+' dtk';
  range.oninput=()=>{
    value.textContent=range.value+' dtk';
    t.shiftSeconds=+range.value;
    store.set('lyricShift-'+t.id,t.shiftSeconds);
    if(cur()===t)syncLyrics(true);
  };
  d.onclick=async e=>{
    if(e.target.closest('a')){d.close();closeDrawer();return}
    const option=e.target.closest('[data-option]')?.dataset.option;
    if(!option)return;
    d.close();
    if(['lrc','mark','cue'].includes(option)&&cur()!==t)return;
    if(option==='cast')return showCast(t);
    if(option==='versions')return chooseRecording(t);
    if(option==='mark'){store.set('cue-'+t.id,audio.currentTime);return toast('✓ '+fmt(audio.currentTime))}
    if(option==='cue'){audio.currentTime=store.get('cue-'+t.id,0);return}
    if(option==='lrc'){
      const input=document.createElement('input');input.type='file';input.accept='.lrc,text/plain';
      input.onchange=async()=>{
        try{
          const file=input.files[0];
          if(!file||file.size>250000)throw Error();
          const lines=parseLRC(await file.text());
          if(!lines.length||lines.length>2500)throw Error();
          t.lyrics=lines;t.plain=false;t.customLrc=true;t.lyrMiss=t.lyrErr=false;
          if(cur()===t)refreshLyrics();
        }catch{toast('Invalid LRC')}
      };
      input.click();return
    }
    if(option==='download'&&(android||t.original))return changeDownload(t.vid);
    if(option==='next'){
      if(!S.queue.length)return addQueue(t.id);
      S.queue.splice(S.qi+1,0,t.id);
      commitQueueEdit();toast('Berikutnya · '+t.title);
    }
    if(option==='append')addQueue(t.id);
    if(option==='playlist')openAdd(t.id);
    if(option==='timer')openTimer();
    if(option==='ab')openSection();
    if(option==='radio'){
      const pool=[...C.tracks.map(x=>x.id),...S.history].filter(playable);
      const choices=prefs.avoidRepeat?pool.filter(id=>!heardSession.has(id)):pool;
      const ids=[...new Set([t.id,...choices.filter(id=>TR[id].artist===t.artist),...shuffled(choices)])].slice(0,15);
      playList(ids,t.id,'seed-'+t.id,false);
      toast('Radio lagu · '+ids.length+' lagu');
    }
    if(option==='share'){
      const link=t.spotifyId?spLink('track',t.spotifyId):t.link;
      try{
        if(navigator.share)await navigator.share({title:t.title,url:link});
        else {await navigator.clipboard.writeText(link);toast('Tautan disalin')}
      }catch(err){if(err.name!=='AbortError')toast('Tautan belum bisa dibagikan')}
    }
  };
  d.showModal();
}
function commitQueueEdit(){
  S.base=S.queue.slice();
  renderQueue();
  saveSession();
  saveRemoteSoon();
}
function addQueue(id){if(!playable(id))return toast('Lagu ini tidak tersedia.');if(!S.queue.length){playList([id],id,'');return}S.queue.push(id);S.base.push(id);renderQueue();saveSession();saveRemoteSoon();toast(`${TR[id].title} masuk antrean`)}
function updatePlay(){const p=!audio.paused;$('#playUse').setAttribute('href',p?'#i-pause':'#i-play');$('#bPlay').setAttribute('aria-label',p?'Jeda':'Putar');document.body.classList.toggle('playing',p);markRows();
  if(!android&&'mediaSession' in navigator)navigator.mediaSession.playbackState=p?'playing':'paused'}
function saveSession(){if(!cur()||(party?.personal&&S.ctxKey==='together'))return;store.set('session',{queue:S.queue,base:S.base,qi:S.qi,key:S.ctxKey,t:audio.currentTime||S.resumeAt||0})}

/* ---------- likes & playlists ---------- */
// Load the web sender only on request. Cast receivers need a public HTTPS URL.
function castSession(){
  return window.cast?.framework?.CastContext?.getInstance().getCurrentSession();
}
let castReady;
function enableCast(){
  if(castReady)return castReady;
  castReady=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const timer=setTimeout(reject,12000);
    window.__onGCastApiAvailable=ready=>{
      clearTimeout(timer);
      if(!ready||!window.cast?.framework)return reject();
      const ctx=cast.framework.CastContext.getInstance();
      ctx.setOptions({receiverApplicationId:chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
        autoJoinPolicy:chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED});
      resolve(ctx);
    };
    script.onerror=()=>{clearTimeout(timer);reject()};
    script.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
    document.head.append(script);
  });
  return castReady;
}
async function showCast(track){
  const song=originals.find(item=>item.vid===track.vid);
  if(!song)return;
  if(android){
    try{
      const result=await nativeAudio.castOriginal({vid:song.vid,title:song.title,
        position:cur()===track?audio.currentTime*1000:0,indonesian:document.documentElement.lang==='id'});
      if(result?.playing&&cur()===track)audio.pause();
    }catch{toast(label('Google Cast tidak tersedia. Periksa Google Play Services.','Google Cast unavailable. Check Google Play Services.'))}
    return;
  }
  const d=document.createElement('dialog');
  d.className='dlg';
  d.innerHTML=`<div class="dlg-h"><h2>Chromecast</h2><button class="ibtn" data-close aria-label="${label('Tutup','Close')}">${icon('x')}</button></div>
    <strong>${esc(song.title)}</strong><p role="status">Google Cast…</p>
    <button class="btn acc" disabled>${label('Putar di perangkat','Play on device')}</button>
    <button class="btn" hidden>${label('Hentikan Cast','Stop casting')}</button>`;
  d.onclose=()=>d.remove();
  document.body.append(d);d.showModal();
  const [play,stop]=d.querySelectorAll('.btn'),status=d.querySelector('p');
  let ctx;
  try{ctx=await enableCast()}
  catch{castReady=null;status.textContent=label('Google Cast tidak tersedia di browser ini.','Google Cast is unavailable in this browser.');return}
  const update=()=>{
    play.disabled=false;
    stop.hidden=!castSession();
    status.textContent=castSession()?.getCastDevice()?.friendlyName||label('Pilih penerima di jaringan yang sama.','Choose a receiver on the same network.');
  };
  update();
  stop.onclick=()=>{ctx.endCurrentSession(true);d.close()};
  play.onclick=async()=>{
    play.disabled=true;
    try{
      if(!castSession())await ctx.requestSession();
      const info=new chrome.cast.media.MediaInfo('https://alun-music.vercel.app/audio/'+song.file,'audio/mpeg');
      info.metadata=new chrome.cast.media.MusicTrackMediaMetadata();
      info.metadata.title=song.title;info.metadata.artist='Alun';
      const request=new chrome.cast.media.LoadRequest(info);
      if(cur()===track)request.currentTime=audio.currentTime;
      await castSession().loadMedia(request);
      if(cur()===track)audio.pause();
      update();
    }catch{update();status.textContent=label('Cast dibatalkan atau gagal.','Casting canceled or unavailable.')}
  };
}
function toggleLike(id){const on=!S.liked.has(id);on?S.liked.add(id):S.liked.delete(id);save();if(on&&prefs.autoLike&&(android||TR[id]?.original)&&!downloaded.has(TR[id].vid))changeDownload(TR[id].vid);
  $$(`[data-like="${CSS.escape(id)}"]`).forEach(b=>b.setAttribute('aria-pressed',on));
  toast(on?`${TR[id].title} disukai`:`${TR[id].title} dihapus dari lagu disukai`);
  if(location.hash==='#suka'||location.hash==='#koleksi')rerender()}
function openPlDialog(editId){S.plEdit=editId||null;const d=$('#dlgPl');$('#dpT').textContent=editId?'Ganti nama playlist':'Playlist baru';
  $('#plSave').textContent=editId?'Simpan nama':'Simpan playlist';$('#plName').value=editId?S.playlists.find(p=>p.id===editId).name:'';$('#plErr').hidden=true;d.showModal();$('#plName').focus()}
function openAdd(id){S.pendingAdd=id;$('#addWhat').textContent=`Pilih playlist untuk ${TR[id].title}.`;
  $('#addList').innerHTML=S.playlists.length?S.playlists.map(p=>{const has=p.tracks.includes(id);return `<li><button data-addto="${esc(p.id)}" ${has?'disabled':''}><span>${esc(p.name)}</span><span class="small">${has?'Sudah ada':p.tracks.length+' lagu'}</span></button></li>`}).join(''):'<li><p class="small">Belum ada playlist. Buat dulu, lagunya langsung masuk.</p></li>';
  $('#dlgAdd').showModal()}

/* Playback progress and pointer time preview */
const wave=$('.wave'),tip=$('#seekTip');
let seeking=false;
function drawProgress(){
  const duration=audio.duration||cur()?.duration||0;
  const position=Number(seek.value)/1000;
  wave.style.setProperty('--fill',position*100+'%');
  $('.miniLine i').style.transform='scaleX('+position+')';
  seek.setAttribute('aria-valuetext',fmt(duration*position)+' / '+fmt(duration));
  const remaining=prefs.remaining?fmt(duration):'−'+fmt(duration*(1-position));
  if($('#remaining').textContent!==remaining)$('#remaining').textContent=remaining;
}
function updateBuffer(){
  const duration=audio.duration;
  let loaded=0;
  if(Number.isFinite(duration)&&duration>0){
    for(let i=0;i<audio.buffered.length;i++){
      if(audio.buffered.start(i)<=audio.currentTime+.1&&audio.buffered.end(i)>=audio.currentTime){
        loaded=audio.buffered.end(i)/duration;break;
      }
    }
  }
  wave.style.setProperty('--loaded',loaded*100+'%');
}
onDeck('progress',updateBuffer);
onDeck('seeked',updateBuffer);
function previewTime(event){
  const duration=audio.duration||cur()?.duration;
  if(!duration)return;
  const bounds=seek.getBoundingClientRect();
  const x=Math.min(bounds.width,Math.max(0,event.clientX-bounds.left));
  tip.textContent=fmt(duration*x/bounds.width);
  tip.style.left=Math.max(24,Math.min(bounds.width-24,x))+'px';
  wave.classList.add('preview');
}
// Let listeners read ahead without pulling them back on the next lyric.
let readingBox,readingTimer;
function resumeFollowing(){
  clearTimeout(readingTimer);
  readingBox=null;
}
function browseLyrics(e){
  const box=e.target.closest('#paneL,#bigLyr');
  if(!box||box.scrollHeight<=box.clientHeight)return;
  readingBox=box;
  clearTimeout(readingTimer);
  readingTimer=setTimeout(()=>{
    readingBox=null;
    if(box.isConnected&&box.offsetHeight)syncLyrics(true);
  },4500);
}
for(const name of ['touchmove','wheel'])document.addEventListener(name,browseLyrics,{passive:true});
function syncLyrics(force){
  const t=cur();if(!t||!t.lyrics||t.plain){
    if(force)$('#lyricLine').textContent=t?.lyrMiss?'Lirik belum tersedia':'Lihat lirik';
    return;
  }
  if(!force&&!onHash('#putar')&&!$('#np').classList.contains('open')&&!$('#paneL').offsetWidth)return;
  if(!t.lyrics.length)return;
  const ct=audio.currentTime-lyricShift(t),i=Math.max(0,atTime(t.lyrics,ct+.15));
  followWords(t.lyrics[i],i,ct);
  if(i===lastLyr&&!force)return;lastLyr=i;
  $('#lyricLine').toggleAttribute('data-original-lyrics',!!t.lyrics[i]?.text);$('#lyricLine').textContent=t.lyrics[i]?.text||'Lihat lirik';
  for(const box of [$('#bigLyr'),$('#paneL')]){if(!box)continue;const bs=box.querySelectorAll('.lyrics button');
    bs.forEach((b,k)=>{b.classList.toggle('cur',k===i);b.classList.toggle('past',k<i)});
    const visible=box.id==='bigLyr'||(S.npTab==='l'&&box.offsetParent);
    if(visible&&box!==readingBox&&bs[i]&&(force||!audio.paused)){
      const offset=bs[i].getBoundingClientRect().top-box.getBoundingClientRect().top;
      box.scrollTo({top:box.scrollTop+offset-box.clientHeight*.35,behavior:reduce?'auto':'smooth'});
    }
  }
}
// The browser already schedules progress events, including after seeking.
onDeck('timeupdate',()=>{
  if(sectionLoop){
    if(cur()?.id!==sectionLoop.id)clearSection();
    else if(!android&&audio.currentTime>=sectionLoop.to)audio.currentTime=sectionLoop.from;
  }
  trackListening();if(!sectionLoop)checkMix();
  if(!cur()||seeking)return;
  const elapsed=fmt(audio.currentTime);
  if($('#tCur').textContent!==elapsed)$('#tCur').textContent=elapsed;
  $('#seek').value=audio.duration?Math.round(audio.currentTime/audio.duration*1000):0;
  drawProgress();
  syncLyrics(false);
});


/* ---------- sound dialog ---------- */
function renderSound(){
  updateMixControls();
  renderEqualizer();
  $('#speedSeg').innerHTML=SPEEDS.map(s=>`<button data-speed="${s}" aria-pressed="${S.speed===s}">${String(s).replace('.',',')}×</button>`).join('');
}
function openTimer(){
  updateSleep();
  $('#dlgTimer').showModal();
  $('#sleepSeg').innerHTML=SLEEPS.map(s=>`<button data-sleep="${s.id}" aria-pressed="${S.sleepOpt===s.id}">${s.l}</button>`).join('');
}
function setSpeed(s){S.speed=s;audio.playbackRate=s;audio.preservesPitch=true;store.set('speed',s);const b=$('#bSpeed');b.textContent=String(s).replace('.',',')+'×';b.setAttribute('aria-label',`Kecepatan putar ${String(s).replace('.',',')} kali`);b.setAttribute('aria-pressed',s!==1)}
function setSleep(id){S.sleepOpt=id;S.sleepAtEnd=id==='end';deviceDeck?.syncQueue();deviceDeck?.send('repeat',0,{mode:S.sleepAtEnd?'off':S.repeat});S.sleepEnd=/^\d+$/.test(id)?Date.now()+(+id)*60000:0;
  if(android)nativeAudio.command({action:'timer',value:S.sleepEnd,mode:id}).catch(()=>toast('Timer gagal diaktifkan.'));
  updateSleep();
  if(id!=='off')toast(id==='end'?'Musik berhenti setelah lagu ini selesai':`Musik berhenti dalam ${id} menit`);
  $$('#sleepSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sleep===id))}
function updateSleep(){const ch=$('#sleepChip');
  $('#bTimer').setAttribute('aria-pressed',S.sleepOpt!=='off');
  $$('#sleepSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sleep===S.sleepOpt));
  if(S.sleepEnd){const r=Math.max(0,(S.sleepEnd-Date.now())/1000);ch.hidden=false;ch.textContent=fmt(r);$('#sleepHint').textContent=`Berhenti dalam ${fmt(r)}.`}
  else if(S.sleepAtEnd){ch.hidden=false;ch.textContent='Akhir lagu';$('#sleepHint').textContent='Berhenti saat lagu ini selesai.'}
  else{ch.hidden=true;$('#sleepHint').textContent='Pilih kapan musik dijeda.'}}
setInterval(()=>{if(S.sleepEnd){if(Date.now()>=S.sleepEnd){S.sleepEnd=0;S.sleepOpt='off';if(!android)fadeStop()}updateSleep()}if(!audio.paused)saveSession()},1000);
function fadeStop(){const v0=audio.volume;let k=0;const id=setInterval(()=>{k++;audio.volume=Math.max(0,v0*(1-k/20));if(k>=20){clearInterval(id);audio.pause();audio.volume=v0;toast('Timer tidur selesai, musik dijeda')}},150)}

/* ---------- theme ---------- */
const colorMode=matchMedia('(prefers-color-scheme:light)');
colorMode.addEventListener('change',()=>{if(prefs.followTheme)applyTheme()});
function applyTheme(){
  if(prefs.followTheme)S.theme=colorMode.matches?'light':'dark';
  if(!['dark','light'].includes(S.theme))S.theme=S.theme==='glass'?'dark':(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark');
  const light=S.theme==='light';
  document.documentElement.dataset.theme=S.theme;
  try{localStorage.setItem('alun-appearance',S.theme)}catch{}
  $('meta[name="theme-color"]').content=light?'#fafafa':'#000000';
  for(const button of $$('#themeChoice,#themeBtnM')){
    button.setAttribute('aria-checked',String(light));
    button.querySelector('use').setAttribute('href',light?'#i-sun':'#i-moon');
  }
  $('#themeBtnM').title=light?'Pakai tema gelap':'Pakai tema terang';
}
function toggleTheme(){
  prefs.followTheme=false;store.set('display110',prefs);
  S.theme=S.theme==='light'?'dark':'light';
  store.set('theme',S.theme);
  applyTheme();drawProgress();
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(e.target.closest('[data-close]')){e.target.closest('dialog').close();return}
  if(!b)return;
  const act=b.dataset.act,row=b.closest('.tr'),id=row?.dataset.id;
  const ctx=()=>(b.dataset.ctx||b.closest('[data-ctx]')?.dataset.ctx||'').split(',').filter(Boolean);
  switch(act){
    case 'pinSpotify':{
      const {id,kind,title,cover}=b.dataset;
      const exists=pinned.some(x=>x.id===id);
      if(exists){pinned=pinned.filter(x=>x.id!==id);for(const [key,value] of spCache)if(value.until===Infinity&&JSON.parse(key)[1]===id)spCache.delete(key)}
      else pinned.unshift({id,kind,name:title,image:cover});
      store.set('pinnedSpotify',pinned);
      b.textContent=exists?'+ Simpan ke koleksi':'Hapus dari koleksi';
      if(exists)rerender();
      toast(exists?'Dihapus dari koleksi':'Tersimpan di Koleksi');break;
    }
    case 'appIcon':{
      const name=b.dataset.style;
      if(android&&iconStyles.some(x=>x[0]===name))nativeAudio.changeIcon({name}).then(()=>{
        prefs.launcher=name;store.set('display110',prefs);
        for(const item of $$('.iconOptions button'))item.setAttribute('aria-pressed',String(item.dataset.style===name));
      }).catch(()=>toast('Icon unavailable'));
      break;
    }
    case 'setTheme':
      prefs.followTheme=b.dataset.mode==='system';
      if(!prefs.followTheme){S.theme=b.dataset.mode;store.set('theme',S.theme)}
      store.set('display110',prefs);applyTheme();drawProgress();rerender();break;
    case 'language':{
      const select=document.querySelector('select[data-language]');
      select.value=b.dataset.code;select.dispatchEvent(new Event('change',{bubbles:true}));rerender();break;
    }
    case 'resetDisplay':
      for(const key of [...Object.keys(homeParts),'first'])delete prefs[key];
      store.set('display110',prefs);applyDisplay();rerender();break;
    case 'ab':openSection();break;
    case 'together':$('#together').showModal();break;
    case 'studio':openStudio();break;
    case 'station': {
      const all=shuffled(ctx()),fresh=all.filter(id=>!heardSession.has(id));
      const ids=prefs.avoidRepeat&&fresh.length?fresh:all;
      playList(ids,ids[0],b.dataset.key);
      toast('Radio dimulai · '+ids.length+' lagu');
      break;
    }
    case 'scope':searchSpace=b.dataset.scope;rerender();break;
    case 'fromLine':{const t=b.dataset.track;if(playable(t)){S.base=[t];S.queue=[t];S.ctxKey='lyrics-search';loadIndex(0,true,+b.dataset.time)}break}
    case 'cancelWifi':stopBatch=true;pendingWifi.clear();store.set('pendingWifi',[]);rerender();break;
    case 'downloadCollection':batchDownloads(false,ctx().map(id=>TR[id]));break;
    case 'batchDownloads':batchDownloads();break;
    case 'clearDownloads':batchDownloads(true);break;
    case 'original': playList(ctx(),b.dataset.track,'originals');break;
    case 'pickMusic': importMusic(b);break;
    case 'download': changeDownload(b.dataset.vid);break;
    case 'importList':
      openImport(b.dataset.provider);
      if(b.dataset.source)$('#listUrl').value=spLink('playlist',b.dataset.source);
      break;
    case 'story': openStory();break;
    case 'retryLyrics':{
      const t=cur();
      if(t?.remote&&!t.customLrc&&!t.lyrLoading){t.lyrics=undefined;refreshLyrics();loadLyrics(t)}
      break;
    }
    case 'yearStory':openYearStory();break;
    case 'resetReplay':if(confirm(languageUI.text('Hapus statistik tahun ini?'))){delete replay[yearKey()];dirtyReplay=true;resetListening();rerender()}break;
    case 'spotifyLogin':alunCloud.spotifyLogin().catch(()=>toast('Spotify login failed'));break;
    case 'youtubeLists':accountLists('youtube');break;
    case 'cacheList':viewCache();break;
    case 'cacheClear':viewCache(true);break;
    case 'webClear':nativeAudio.clearWebCache().then(()=>toast('Cache ✓')).catch(()=>toast('Cache unavailable'));break;
    case 'oauth':connectProvider(b.dataset.provider).catch(authError);break;
    case 'syncLibrary':syncLibrary(b);break;
    case 'signOut':authClient.signOut({scope:'local'}).then(({error})=>{if(error)return authError();account=null;rerender()}).catch(authError);break;
    case 'listenBrainz':toggleListen();break;
    case 'driveBackup':driveAction(true);break;
    case 'driveRestore':driveAction(false);break;
    case 'backupAll':exportLibrary(true);break;
    case 'backup': exportLibrary();break;
    case 'restore': $('#restoreFile').click();break;
    case 'sortPlaylist': {
      const list=S.playlists.find(item=>item.id===b.dataset.pl);
      if(!list)break;
      const original=list.tracks.slice();
      list.tracks.sort((a,b)=>TR[a].title.localeCompare(TR[b].title,'id',{numeric:true}));
      save();renderSide();rerender();
      toast('Playlist diurutkan A–Z',{label:'Batalkan',fn:()=>{
        list.tracks=original;
        save();renderSide();rerender();
      }});
      break;
    }
    case 'songMenu':songMenu(b.dataset.id?TR[b.dataset.id]:cur());break;
    case 'currentPlaylist': if(cur())openAdd(cur().id);break;
    case 'logout':
      audio.pause();
      saveSession();
      saveRemote();
      flushReplay();
      profiles.logout();
      break;
    case 'timer': $('#bTimer').click();break;
    case 'playback': $('#bEq').click();break;
    case 'theme': toggleTheme();break;
    case 'install': installApp();break;
    case 'clearHistory': {
      const previous=S.history;
      S.history=[];
      save();rerender();
      toast('Riwayat dikosongkan',{label:'Batalkan',fn:()=>{
        S.history=[...new Set([...S.history,...previous])].slice(0,20);
        save();rerender();
      }});
      break;
    }
    case 'chartRetry':charts.delete(chartRegion);rerender();break;
    case 'spHit':case 'spMenu':handleChart(b,act==='spMenu');break;
    case 'pageHits': {
      const rail=view.querySelector('.hits');
      rail.scrollBy({left:+b.dataset.dir*(rail.children[4].offsetLeft-rail.children[0].offsetLeft),behavior:reduce?'instant':'smooth'});
      break;
    }
    case 'chartplay':
      playList(ctx(),b.dataset.id,b.dataset.key);
      break;
    case 'slide': {
      featuredIndex=(featuredIndex+Number(b.dataset.step)+C.albums.length)%C.albums.length;
      const spotlight=b.closest('.spotlight');
      spotlight.outerHTML=featuredAlbum();
      document.querySelector(`[data-step="${b.dataset.step}"]`).focus({preventScroll:true});
      break;
    }
    case 'queueAlbum': {
      const album=C.albums[featuredIndex];
      S.queue.push(...album.tracks);
      S.base.push(...album.tracks);
      renderQueue();
      saveSession();
      toast(album.title+' masuk antrean');
      break;
    }
    case'play':{const ul=b.closest('ul');if(cur()&&cur().id===id&&S.ctxKey===ul.dataset.key){togglePlay();break}playList(ul.dataset.ctx.split(','),id,ul.dataset.key);break}
    case'playctx':{const ids=ctx();if(S.ctxKey&&S.ctxKey===b.dataset.key&&cur()){togglePlay();break}playList(ids,null,b.dataset.key);break}
    case'shufctx':playList(ctx(),null,b.dataset.key,true);break;
    case'like':toggleLike(b.dataset.like);break;
    case'addq':
      if(party?.relay&&party.connected&&!party.host&&party.pc.readyState===1&&okVid(TR[id]?.vid)){
        party.channel.send(JSON.stringify({suggest:TR[id].vid}));toast(label('Usulan terkirim','Suggestion sent'));
      }else addQueue(id);
      break;
    case'addpl':openAdd(id);break;
    case'rmpl':{const p=S.playlists.find(x=>x.id===b.dataset.pl);const index=p.tracks.indexOf(id);p.tracks=p.tracks.filter(x=>x!==id);save();rerender();renderSide();toast(`${TR[id].title} dihapus dari ${p.name}`,{label:'Batalkan',fn:()=>{p.tracks.splice(index,0,id);save();rerender();renderSide()}});break}
    case'newpl':openPlDialog();break;
    case'renpl':openPlDialog(b.dataset.pl);break;
    case'delpl':{const p=S.playlists.find(x=>x.id===b.dataset.pl);$('#dcMsg').textContent=`“${p.name}” beserta ${p.tracks.length} lagunya akan dihapus dari koleksimu.`;$('#dcOk').dataset.pl=p.id;$('#dlgConfirm').showModal();break}

    case'q':searchSpace='catalog';S.query=b.dataset.q;$('#qInput').value=S.query;location.hash==='#cari'?rerender():location.hash='cari';break;
    case'scroll':{const el=document.getElementById(b.dataset.target);el.scrollBy({left:(+b.dataset.dir)*el.clientWidth*.8,behavior:reduce?'auto':'smooth'});break}
    case'seek':{resumeFollowing();const pos=Math.max(0,+b.dataset.t+lyricShift(cur()));if(!audio.src){S.resumeAt=pos;togglePlay();break}audio.currentTime=pos;lastLyr=-1;syncLyrics(true);if(audio.paused)togglePlay();break}
    case'gonow':location.hash='putar';closeDrawer();break;
    case'jump':loadIndex(+b.dataset.qi);break;
    case'qup':case'qdown':{const i=+b.dataset.qi,j=act==='qup'?i-1:i+1;if(j<=S.qi||j>=S.queue.length)break;[S.queue[i],S.queue[j]]=[S.queue[j],S.queue[i]];commitQueueEdit();$(`[data-act="${act}"][data-qi="${j}"]`)?.focus();break}
    case'qrm':{removeSelected([+b.dataset.qi]);break}
    case'qsave':
      S.pendingQueue=[...new Set(S.queue.slice(S.qi))];
      openPlDialog();
      $('#dpT').textContent=label('Simpan antrean','Save queue as playlist');
      $('#plName').value=(cur()?.title||'Mix').slice(0,40);
      $('#plName').select();
      break;
    case'qselect':toggleSelection(b);break;
    case'qall':selectAll();break;
    case'qdelete':removeSelected([...selected]);break;
    case'qclear':removeSelected(S.queue.map((_,i)=>i).slice(S.qi+1));break;
    case'retry':boot();break;
    case'ytretry':{const w=b.dataset.what,i=b.dataset.id;
      if(w==='search')delete YT.search[i];else if(w==='single')delete YT.singles[i];
      rerender();break}
  }
});
$('#bPlay').onclick=togglePlay;$('#bNext').onclick=()=>next(false);$('#bPrev').onclick=prev;
$('#bShuf').onclick=()=>setShuffle(!S.shuffle);
$('#bRep').onclick=()=>setRepeat({off:'all',all:'one',one:'off'}[S.repeat]);
$('#bSpeed').onclick=()=>{const i=SPEEDS.indexOf(S.speed);setSpeed(SPEEDS[(i+1)%SPEEDS.length])};
// Keep the actual browse surface behind Now Playing. This preserves scroll,
// search results and horizontal shelves without cloning controls or media.
const playerShell=$('#app');
let originLayer,originFocus,playerMotion,closingPlayer=false;
let keyboardNavigation=false;
document.addEventListener('keydown',e=>{if(['Tab','Enter',' '].includes(e.key))keyboardNavigation=true},true);
document.addEventListener('pointerdown',()=>{keyboardNavigation=false},true);
function parkBrowse(){
  if(originLayer||!mobilePlayer.matches||!cur()||!document.body.dataset.page||document.body.dataset.page==='putar')return;
  originFocus=document.activeElement;
  originLayer=document.createElement('div');
  originLayer.className='browse-behind';
  originLayer.inert=true;
  originLayer.setAttribute('aria-hidden','true');
  playerShell.before(originLayer);
  originLayer.append(headerBar,view);
  originLayer.scrollTop=returnScroll;
}
function restoreBrowse(){
  if(!originLayer)return;
  main.prepend(headerBar);
  main.append(view);
  originLayer.remove();
  originLayer=null;
}
let motionFrame=0, pendingY=0;
function movePlayer(y){
  pendingY=y;
  if(motionFrame)return;
  motionFrame=requestAnimationFrame(()=>{
    motionFrame=0;
    playerShell.style.transform='translate3d(0,'+pendingY+'px,0)';
  });
}
function resetPlayerMotion(){
  cancelAnimationFrame(motionFrame);motionFrame=0;
  playerMotion?.cancel();
  playerMotion=null;
  closingPlayer=false;
  playerShell.classList.remove('moving-player');
  playerShell.style.removeProperty('transform');

}
function settlePlayer(from,to,duration,done){
  cancelAnimationFrame(motionFrame);motionFrame=0;
  playerMotion?.cancel();
  if(reduce||!mobilePlayer.matches||!playerShell.animate){resetPlayerMotion();done?.();return}
  playerShell.classList.add('moving-player');
  const frame=y=>({transform:'translate3d(0,'+y+'px,0)'});
  playerMotion=playerShell.animate([frame(from),frame(to)],{
    duration,fill:'both',easing:to?'cubic-bezier(.3,0,.62,.98)':'cubic-bezier(.16,.88,.29,1)'
  });
  playerMotion.onfinish=()=>{if(done)done();else resetPlayerMotion()};
}
function minimizePlayer(offset=0){
  if(!onHash('#putar')||closingPlayer)return;
  closingPlayer=true;
  const from=typeof offset==='number'?offset:0;
  settlePlayer(from,innerHeight,Math.max(115,245*(1-from/innerHeight)),()=>{
    if(!onHash('#putar'))return resetPlayerMotion();
    if((originLayer||android)&&history.length>1)history.back();
    else location.hash=returnPage;
  });
}
// Touch movement only changes composition. Navigation happens once on release.
function pullDown(surface,panel,allowed,finish){
  let drag;
  function cancel(){
    if(drag?.active)finish(drag.distance,false);
    drag=null;
  }
  surface.addEventListener('touchstart',e=>{
    cancel();
    if(!mobilePlayer.matches||e.touches.length!==1||!allowed(e.target))return;
    const {clientX:x,clientY:y}=e.touches[0];
    drag={x,y,samples:[],time:e.timeStamp,speed:0,distance:0,height:panel.clientHeight};
  },{passive:true});
  surface.addEventListener('touchmove',e=>{
    if(!drag)return;
    if(e.touches.length!==1)return cancel();
    const {clientX:x,clientY:y}=e.touches[0],dy=y-drag.y;
    if(!drag.active){
      if(Math.max(Math.abs(dy),Math.abs(x-drag.x))<6)return;
      if(dy<=Math.abs(x-drag.x)||!allowed(e.target)){drag=null;return}
      drag.active=true;
      if(panel===playerShell){
        drag.offset=playerMotion?Math.max(0,panel.getBoundingClientRect().top):0;
        resetPlayerMotion();panel.classList.add('moving-player');
      }
    }
    if(e.cancelable)e.preventDefault();
    const samples=drag.samples;
    if(!samples.length)samples.push([drag.time,drag.y]);
    samples.push([e.timeStamp,y]);
    while(samples.length>2&&samples[0][0]<e.timeStamp-75)samples.shift();
    drag.speed=(y-samples[0][1])/Math.max(8,e.timeStamp-samples[0][0]);
    drag.time=e.timeStamp;
    drag.distance=Math.min(drag.height,Math.max(0,dy+(drag.offset||0)));
    if(reduce)return;
    if(panel===playerShell)movePlayer(drag.distance);
    else panel.style.translate='0 '+drag.distance+'px';
  },{passive:false});
  surface.addEventListener('touchend',e=>{
    const d=drag;drag=null;
    if(!d?.active)return;
    if(e.cancelable)e.preventDefault();
    const speed=e.timeStamp-d.time<85?d.speed:0;
    finish(d.distance,speed>-.35&&(d.distance>d.height*.30||(d.distance>38&&speed>.7)));
  },{passive:false});
  surface.addEventListener('touchcancel',cancel,{passive:true});
}
pullDown(main,playerShell,target=>onHash('#putar')&&!closingPlayer&&!playerShell.scrollTop&&
  !$('#np').classList.contains('open')&&!target.closest('input,a,button:not(#collapsePlayer)'),
  (y,dismiss)=>{if(!onHash('#putar'))return resetPlayerMotion();if(dismiss)minimizePlayer(y);else settlePlayer(y,0,260)});
const drawer=$('#np');
function sheetGestures(sheet,handle,isOpen,close){
  let slide;
  const reset=()=>{
    slide?.cancel();slide=null;
    sheet.style.removeProperty('translate');
  };
  sheet.addEventListener('close',reset);
  pullDown(sheet,sheet,target=>isOpen()&&!slide&&
    !!target.closest(handle)&&!target.closest('button,a,input,select'),(y,dismiss)=>{
    reset();
    if(!isOpen())return;
    if(reduce||!sheet.animate){if(dismiss)close();return}
    const distance=innerHeight-sheet.getBoundingClientRect().top;
    slide=sheet.animate([{translate:'0 '+y+'px'},{translate:'0 '+(dismiss?distance:0)+'px'}],
      {duration:195,easing:'ease-out'});
    slide.onfinish=()=>{slide=null;if(dismiss&&isOpen())close()};
  });
}
sheetGestures(drawer,'.np-head,#npBody',()=>drawer.classList.contains('open'),closeDrawer);
for(const sheet of $$('#songSheet,#dlgTimer,#dlgSound,#audioPanel')){
  sheetGestures(sheet,'.sheetIntro,.dlg-h',()=>sheet.open,()=>sheet.close());
}
mobilePlayer.addEventListener('change',()=>{
  resetPlayerMotion();
  openingFrom=null;
  if(!mobilePlayer.matches&&originLayer){restoreBrowse();route()}
});
function expandPlayer(){
  if(cur())location.hash='putar';
}
$('#collapsePlayer').onclick=minimizePlayer;
$('#pTitle').onclick=$('#pCover').onclick=$('#pArtist').onclick=expandPlayer;
$('#bLyr').onclick=$('#lyricLine').onclick=()=>{
  if(location.hash!=='#putar')return expandPlayer();
  if(!mobilePlayer.matches)return minimizePlayer();
  if(!$('#np').classList.contains('open'))$('#bQueue').click();
  setTab('l');
  $('#tabL').focus({preventScroll:true});
};
// Preview the live player while dragging up. Commit navigation only on release.
let openingFrom=null;
function miniGestures(element){
  let start;
  function finish(commit){
    const g=start;start=null;
    if(!g?.active||!originLayer||onHash('#putar'))return;
    cancelAnimationFrame(motionFrame);motionFrame=0;
    if(commit){
      openingFrom=g.top;
      expandPlayer();
    }else{
      settlePlayer(g.top,g.height,180,()=>{
        resetPlayerMotion();
        restoreBrowse();
        document.body.classList.remove('full-player');
        main.scrollTop=returnScroll;
        originFocus=null;
      });
    }
  }
  element.addEventListener('touchstart',event=>{
    if(start)finish(false);
    if(!mobilePlayer.matches||onHash('#putar')||originLayer||!cur()||event.touches.length!==1)return;
    const point=event.touches[0];
    start={x:point.clientX,y:point.clientY,height:innerHeight};
  },{passive:true});
  element.addEventListener('touchmove',event=>{
    if(!start)return;
    if(start.active&&!originLayer){start=null;return}
    if(event.touches.length!==1||onHash('#putar'))return finish(false);
    const point=event.touches[0],dy=start.y-point.clientY,dx=point.clientX-start.x;
    if(!start.active){
      if(Math.abs(dx)>12&&Math.abs(dx)>dy)start.horizontal=true;
      if(start.horizontal||dy<9||dy<Math.abs(dx)*1.3||reduce)return;
      returnScroll=main.scrollTop;
      parkBrowse();
      if(!originLayer)return;
      start.active=true;
      document.body.classList.add('full-player');
      playerShell.classList.add('moving-player');
      originLayer.scrollTop=returnScroll;
    }
    if(event.cancelable)event.preventDefault();
    start.top=Math.max(0,Math.min(start.height,point.clientY));
    movePlayer(start.top);
  },{passive:false});
  element.addEventListener('touchend',event=>{
    if(!start)return;
    const end=event.changedTouches[0],dx=end.clientX-start.x,dy=start.y-end.clientY;
    if(start.active){
      if(event.cancelable)event.preventDefault();
      finish(dy>Math.min(125,start.height*.18));
      return;
    }
    start=null;
    if(onHash('#putar'))return;
    if(S.queue.length>1&&Math.abs(dx)>Math.max(54,Math.abs(dy)*1.6)){
      if(event.cancelable)event.preventDefault();
      dx<0?next(false):prev();
      if(!reduce&&element.animate)element.animate([{translate:(dx<0?14:-14)+'px 0',opacity:.78},{translate:'0 0'}],{duration:225,easing:'ease-out'});
    }else if(dy>55&&dy>Math.abs(dx)*1.5)expandPlayer();
  },{passive:false});
  element.addEventListener('touchcancel',()=>finish(false),{passive:true});
}
const miniPlayer=$('.player');
miniGestures(miniPlayer);
miniPlayer.addEventListener('click',event=>{
  if(!mobilePlayer.matches||onHash('#putar')||originLayer||event.defaultPrevented)return;
  if(event.target.closest('button,input,a,[data-act]'))return;
  expandPlayer();
});
$('#pLike').onclick=()=>cur()&&toggleLike(cur().id);
function closeDrawer(){$('#np').classList.remove('open');$('#np').dispatchEvent(new Event('close'));$('#bQueue').setAttribute('aria-pressed','false')}
$('#bQueue').onclick=()=>{setTab('q');
  const open=!$('#np').classList.contains('open');$('#np').classList.toggle('open',open);$('#bQueue').setAttribute('aria-pressed',open);if(open)$('#tabQ').focus({preventScroll:true})};
$('#npClose').onclick=()=>{
  closeDrawer();
  (mobilePlayer.matches&&location.hash!=='#putar'?$('#pCover'):$('#bQueue')).focus();
};
let focusLyrics=store.get('focusLyrics',false);
function styleLyrics(){
  const active=S.npTab==='l';
  $('#focusLyrics').hidden=!active;
  $('#focusLyrics').setAttribute('aria-pressed',String(focusLyrics));
  $('#np').classList.toggle('immersive',active&&focusLyrics);
  $('#np').classList.toggle('reading',active);
}
$('#focusLyrics').onclick=()=>{
  focusLyrics=!focusLyrics;
  store.set('focusLyrics',focusLyrics);
  styleLyrics();syncLyrics(true);
};
function setTab(t){
  const changed=t!==S.npTab;
  resumeFollowing();
  $('#shareLine').hidden=t!=='l'||!cur()?.lyrics?.length;S.npTab=t;styleLyrics();$('#tabQ').setAttribute('aria-selected',t==='q');$('#tabL').setAttribute('aria-selected',t==='l');$('#paneQ').hidden=t!=='q';$('#paneL').hidden=t!=='l';if(t==='l'){lastLyr=-1;syncLyrics(true)}
  const pane=t==='l'?$('#paneL'):$('#paneQ');
  if(changed&&!reduce&&pane.animate)pane.animate([{opacity:.35,translate:(t==='l'?10:-10)+'px 0'},{opacity:1,translate:'0 0'}],{duration:185,easing:'ease-out'});
}
$('#tabQ').onclick=()=>setTab('q');$('#tabL').onclick=()=>setTab('l');
$('.tabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const t=S.npTab==='q'?'l':'q';setTab(t);$(t==='q'?'#tabQ':'#tabL').focus({preventScroll:true})}});
$('#bTimer').onclick=openTimer;
$('#sleepSeg').onclick=event=>{
  const target=event.target.closest('[data-sleep]');
  if(target){setSleep(target.dataset.sleep);$('#dlgTimer').close()}
};
$('#quickSound').onclick=$('#bEq').onclick=()=>{renderSound();$('#dlgSound').showModal()};
// In the APK the slider changes Android media steps, never the player gain.
let phoneLevel=0,phoneMax=0,phoneMin=0,restoreLevel=0,volumeRevision=0,readingLevel=false;
async function syncVolume(level){
  if(level===undefined&&(document.hidden||readingLevel))return;
  const revision=++volumeRevision;
  readingLevel=true;
  try{
    const v=await nativeAudio.mediaVolume(level===undefined?{}:{level});
    if(revision!==volumeRevision)return;
    if(level===undefined&&phoneMax>0&&phoneLevel===v.level&&phoneMax===v.max&&phoneMin===v.min&&$('#vol').disabled===v.fixed)return;
    const slider=$('#vol'),mute=$('#bMute'),label=$('#mediaLevel');
    phoneMax=v.max;phoneMin=v.min;phoneLevel=v.level;
    if(v.level>v.min)restoreLevel=v.level;
    const pct=Math.round(100*(v.level-v.min)/Math.max(1,v.max-v.min));
    slider.min=v.min;slider.max=v.max;slider.value=v.level;
    slider.disabled=mute.disabled=v.fixed;
    if(panel.open)reflectVolume();
    slider.style.setProperty('--fill',pct+'%');
    label.hidden=false;
    if(label.textContent!==pct+'%')label.textContent=pct+'%';
    slider.setAttribute('aria-valuetext',v.level+' dari '+v.max);
    $('#volUse').setAttribute('href',pct?'#i-vol':'#i-mute');
    mute.setAttribute('aria-label',pct?'Bisukan media HP':'Bunyikan media HP');
  }catch{
    if(level!==undefined)toast('Gunakan tombol volume HP');
  }finally{if(revision===volumeRevision)readingLevel=false}
}
function toggleVolume(){
  if(android)syncVolume(phoneLevel>phoneMin?phoneMin:Math.min(phoneMax,restoreLevel||phoneMin+1));
  else setMute(!audio.muted);
}
$('#bMute').onclick=toggleVolume;
const panel=$('#audioPanel'),outputSlider=$('#outputSlider');
function reflectVolume(){
  outputSlider.min=phoneMin;outputSlider.max=phoneMax;outputSlider.value=phoneLevel;
  outputSlider.disabled=$('#vol').disabled;
}
async function showRoute(open=false){
  try{const result=await nativeAudio.outputPanel({open});$('#outputName').textContent=result.name||'Android'}
  catch{$('#outputName').textContent=label('Output tidak tersedia','Output unavailable')}
}
$('#mediaLevel').onclick=()=>{
  $('#audioTitle').textContent=label('Keluaran audio','Audio output');
  $('#outputHint').textContent=label('Buka panel suara Android','Open Android sound panel');
  reflectVolume();panel.showModal();showRoute();
};
$('#castSystem small').textContent=label('Buka pengaturan Cast Android','Open Android Cast settings');
$('#castSystem').onclick=async()=>{
  try{await nativeAudio.castSettings()}
  catch{toast(label('Cast tidak tersedia di perangkat ini.','Casting is unavailable on this device.'))}
};
$('#outputSystem').onclick=()=>showRoute(true);
$('#outputEq').onclick=()=>{panel.close();$('#bEq').click()};
outputSlider.oninput=()=>syncVolume(+outputSlider.value);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&panel.open)showRoute()});
function setMute(m){audio.muted=m;$('#volUse').setAttribute('href',m||audio.volume===0?'#i-mute':'#i-vol');$('#bMute').setAttribute('aria-label',m?'Bunyikan':'Bisukan')}
function setVol(v){$('#vol').style.setProperty('--fill',v*100+'%');audio.volume=v;S.vol=v;if(mix)checkMix();store.set('vol',v);$('#vol').value=Math.round(v*100);if(audio.muted&&v>0)setMute(false);else setMute(audio.muted)}
$('#vol').oninput=e=>android?syncVolume(+e.target.value):setVol(e.target.value/100);
const seek=$('#seek');
seek.addEventListener('pointermove',previewTime);
seek.addEventListener('pointerdown',previewTime);
for(const event of ['pointerleave','pointerup','pointercancel','blur']){
  seek.addEventListener(event,()=>wave.classList.remove('preview'));
}
seek.addEventListener('pointercancel',()=>{seeking=false});
seek.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
  const d=audio.duration||cur()?.duration;
  if(!d)return;
  event.preventDefault();
  seek.value=Number(seek.value)+(['ArrowLeft','ArrowDown'].includes(event.key)?-1:1)*5000/d;
  seek.dispatchEvent(new Event('input'));
  seek.dispatchEvent(new Event('change'));
});
seek.addEventListener('input',()=>{seeking=true;const t=cur();if(!t)return;const d=audio.duration||t.duration;$('#tCur').textContent=fmt(seek.value/1000*d);drawProgress()});
seek.addEventListener('change',()=>{const t=cur();seeking=false;if(!t)return;const d=audio.duration||t.duration,v=seek.value/1000*d;if(!audio.src||audio.error){S.resumeAt=v;togglePlay();return}audio.currentTime=v;lastLyr=-1;syncLyrics(true);drawProgress()});
function backInApp(){
  const dialog=document.activeElement?.closest('dialog[open]')||$$('dialog[open]').pop();
  if(dialog){dialog.close();return true}
  if(!profilePanel.hidden){setProfileOpen(false);return true}
  if($('#np').classList.contains('open')){closeDrawer();return true}
  if(location.hash==='#putar'){minimizePlayer();return true}
  if(location.hash&&location.hash!=='#beranda'){
    if(history.length>1)history.back();else location.hash='beranda';
    return true;
  }
  return false;
}
if(android)window.alunBack=backInApp;
$('#backBtn').onclick=()=>android?backInApp():history.length>1?history.back():(location.hash='beranda');
/* Floating header */
const headerBar=$('.top'),profilePanel=$('#profilePanel'),profileBtn=$('#profileBtn');
$('#profileLabel').textContent=profile.name;
profileBtn.textContent=profile.name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toLocaleUpperCase('id');
profileBtn.title=profile.name+' · Profil dan pengaturan';
function setProfileOpen(open){
  profilePanel.hidden=!open;
  profileBtn.setAttribute('aria-expanded',String(open));
  if(open)headerBar.classList.remove('retracted');
}
profileBtn.onclick=()=>setProfileOpen(profilePanel.hidden);
document.addEventListener('click',event=>{
  if(!profilePanel.hidden&&!profileBtn.contains(event.target))setProfileOpen(false);
});
document.addEventListener('focusin',event=>{
  if(!profilePanel.hidden&&event.target!==profileBtn&&!profilePanel.contains(event.target))setProfileOpen(false);
});
headerBar.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!profilePanel.hidden){setProfileOpen(false);profileBtn.focus()}
});
let anchorY=0;
function revealHeader(){
  headerBar.classList.remove('retracted');
  anchorY=Math.max(0,main.scrollTop);
}
headerBar.addEventListener('focusin',revealHeader);
mobilePlayer.addEventListener('change',revealHeader);
main.addEventListener('scroll',()=>{
  if(!mobilePlayer.matches||onHash('#putar'))return;
  const y=Math.max(0,Math.min(main.scrollTop,main.scrollHeight-main.clientHeight));
  if(y<=60||document.activeElement===$('#qInput')||!profilePanel.hidden||headerBar.contains(document.activeElement)){
    revealHeader();return;
  }
  const delta=y-anchorY;
  if(Math.abs(delta)<12)return;
  headerBar.classList.toggle('retracted',delta>0);
  anchorY=y;
},{passive:true});
$('#themeBtnM').onclick=toggleTheme;
$('#keysBtn').onclick=()=>$('#dlgKeys').showModal();

$('#qsearch').addEventListener('submit',e=>{e.preventDefault()});
$('#qInput').addEventListener('input',e=>{S.query=e.target.value;if(location.hash!=='#cari')location.hash='cari';else rerender()});
$('#qInput').addEventListener('focus',()=>{if(location.hash!=='#cari'&&S.query)location.hash='cari'});
$('#plForm').addEventListener('submit',e=>{e.preventDefault();const n=$('#plName').value.trim();if(!n){$('#plErr').hidden=false;$('#plName').focus();return}
  if(S.plEdit){S.playlists.find(p=>p.id===S.plEdit).name=n;toast('Nama playlist diganti')}
  else{const p={id:'p'+Date.now().toString(36),name:n,tracks:S.pendingQueue||(S.pendingAdd?[S.pendingAdd]:[])};S.playlists.push(p);toast(S.pendingAdd?`${TR[S.pendingAdd].title} masuk ke ${n}`:`Playlist ${n} dibuat`);if(S.pendingQueue)saveRemoteSoon();else if(!S.pendingAdd)location.hash='daftar-'+p.id;S.pendingAdd=null}
  save();renderSide();rerender();$('#dlgPl').close()});
$('#dlgPl').addEventListener('close',()=>{S.pendingAdd=null;S.pendingQueue=null});
$('#addList').addEventListener('click',e=>{const b=e.target.closest('[data-addto]');if(!b)return;const p=S.playlists.find(x=>x.id===b.dataset.addto);if(!S.pendingAdd||p.tracks.includes(S.pendingAdd))return;p.tracks.push(S.pendingAdd);save();renderSide();toast(`${TR[S.pendingAdd].title} masuk ke ${p.name}`);S.pendingAdd=null;$('#dlgAdd').close();rerender()});
$('#addNew').onclick=()=>{const id=S.pendingAdd;$('#dlgAdd').close();openPlDialog();S.pendingAdd=id};
$('#dcOk').onclick=()=>{const id=$('#dcOk').dataset.pl,p=S.playlists.find(x=>x.id===id);S.playlists=S.playlists.filter(x=>x.id!==id);save();renderSide();$('#dlgConfirm').close();toast(`Playlist ${p.name} dihapus`);location.hash='koleksi'};
$('#dlgSound').addEventListener('click',e=>{
  const sp=e.target.closest('[data-speed]');
  if(sp){setSpeed(+sp.dataset.speed);$$('#speedSeg button').forEach(x=>x.setAttribute('aria-pressed',x===sp))}
});
/* drag reorder in queue */
$('#paneQ').addEventListener('dragstart',e=>{const li=e.target.closest('.qi[data-qi]');if(!li)return;dragFrom=+li.dataset.qi;li.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragFrom))});
$('#paneQ').addEventListener('dragover',e=>{const li=e.target.closest('.qi[data-qi]');if(dragFrom==null||!li)return;e.preventDefault();$$('.qi.over').forEach(x=>x.classList.remove('over'));li.classList.add('over')});
$('#paneQ').addEventListener('drop',e=>{const li=e.target.closest('.qi[data-qi]');if(dragFrom==null||!li)return;e.preventDefault();const to=+li.dataset.qi;const [m]=S.queue.splice(dragFrom,1);S.queue.splice(to,0,m);dragFrom=null;commitQueueEdit()});
$('#paneQ').addEventListener('dragend',()=>{dragFrom=null;$$('.qi').forEach(x=>x.classList.remove('drag','over'))});

onDeck('play',updatePlay);
onDeck('pause',()=>{if(audio.ended)return;cancelMix();updatePlay();saveSession();flushReplay()});
onDeck('playing',()=>{
  prepareChartNext();
  setLoading(false);
  if(cur()&&S.history[0]!==cur().id)pushHistory(cur().id);
});
onDeck('canplay',()=>setLoading(false));
onDeck('waiting',()=>setLoading(true));
onDeck('loadedmetadata',()=>{$('#tDur').textContent=fmt(audio.duration);drawProgress()});
onDeck('ended',()=>{if(!S.sleepAtEnd&&finishMix())return;cancelMix();if(S.sleepAtEnd){S.sleepAtEnd=false;S.sleepOpt='off';updateSleep();toast('Timer tidur selesai, musik dijeda');return}next(true)});
// The media element does not expose HTTP status directly. Use the existing
// timing entry when supported, otherwise check only the headers after failure.
let failureVersion=0;
function hideFailure(){
  failureVersion++;
  $('#playError').hidden=true;
}
$('#dismissError').onclick=hideFailure;
$('#skipAudio').onclick=()=>next(false);
onDeck('playing',()=>{S.resumeAt=0;hideFailure()});
onDeck('error',async()=>{
  if(android)return;
  if(!audio.getAttribute('src')||!audio.error||!cur())return;
  const track=cur(),url=audio.src,version=++failureVersion;
  const resume=audio.currentTime||S.resumeAt||0;
  S.resumeAt=resume;
  cancelMix();setLoading(false);updatePlay();
  let status=performance.getEntriesByName(url,'resource').at(-1)?.responseStatus;
  if(!status&&navigator.onLine){
    try{
      const check=await fetch(url,{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(4500)});
      status=check.status;
    }catch{}
  }
  if(version!==failureVersion||cur()!==track||!audio.error)return;
  const permanent=[403,404,422].includes(status);
  const reason=!navigator.onLine?'Koneksi terputus. Periksa internet lalu coba lagi.':
    status===403&&track.audioUrl?'Akses ke rekaman ini ditolak.':
    status===403?'YouTube meminta login untuk pemutaran dari server ini.':
    status===404?'Lagu ini tidak tersedia atau bersifat pribadi.':
    status===422?'Format atau durasi lagu ini belum didukung.':
    status===429?'Terlalu banyak permintaan. Coba lagi nanti.':
    status>=500?'Layanan audio sedang bermasalah. Coba lagi nanti.':
    'Audio gagal dimuat. Periksa koneksi lalu coba lagi.';
  $('#failureMessage').textContent=reason;
  $('#retryAudio').hidden=permanent;
  $('#retryAudio').onclick=()=>loadIndex(S.qi,true,resume);
  $('#playError').hidden=false;
});
if(!android&&'mediaSession' in navigator){const ms=navigator.mediaSession;
  [['play',()=>togglePlay()],['pause',()=>audio.pause()],['nexttrack',()=>next(false)],['previoustrack',prev],['seekto',d=>{audio.currentTime=d.seekTime}]].forEach(([a,f])=>{try{ms.setActionHandler(a,f)}catch(e){}})}
document.addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key;
  if(k==='Escape'){if(onHash('#putar')&&!$('#np').classList.contains('open'))minimizePlayer();else closeDrawer();hideFailure()}
  if(k===' '&&!e.target.closest('button,a')){e.preventDefault();togglePlay()}
  else if(k==='ArrowRight'&&e.shiftKey)next(false);else if(k==='ArrowLeft'&&e.shiftKey)prev();
  else if(k==='ArrowRight'&&audio.src)audio.currentTime=Math.min(audio.duration||0,audio.currentTime+5);
  else if(k==='ArrowLeft'&&audio.src)audio.currentTime=Math.max(0,audio.currentTime-5);
  else if(android&&['+','=','-'].includes(k))syncVolume(phoneLevel+(k==='-'?-1:1));
  else if(k==='+'||k==='=')setVol(Math.min(1,audio.volume+.05));else if(k==='-')setVol(Math.max(0,audio.volume-.05));
  else if(k==='m'||k==='M')toggleVolume();
  else if(k==='l'||k==='L')$('#bLyr').click();
  else if(k==='s'||k==='S')setShuffle(!S.shuffle);
  else if(k==='/'){e.preventDefault();if(mobilePlayer.matches)location.hash='cari';else $('#qInput').focus()}
  else if(k==='?')$('#dlgKeys').showModal();
});
window.addEventListener('hashchange',()=>{
  setProfileOpen(false);
  const page=location.hash.slice(1)||'beranda';
  if(page!=='putar'&&!originLayer)revealHeader();
  const parked=!!originLayer;
  const returning=(parked||document.body.dataset.page==='putar')&&page===returnPage;
  resetPlayerMotion();
  if(page==='putar'){
    if(!parked)returnScroll=main.scrollTop;
    parkBrowse();
  }else restoreBrowse();
  restoringPage=returning;
  if(returning&&parked&&
     ['cari','beranda','jelajah','populer','pengaturan'].includes(page)){
    document.body.dataset.page=page;
    document.body.classList.remove('full-player');
    markRows();
    if(android)sendOptions(false);
  }else route();
  restoringPage=false;
  if(page==='putar'&&originLayer){
    originLayer.scrollTop=returnScroll;
    settlePlayer(openingFrom??innerHeight,0,openingFrom===null?375:205);
    if(keyboardNavigation)$('#collapsePlayer').focus({preventScroll:true});
  }else if(keyboardNavigation&&returning&&originFocus?.isConnected&&!originFocus.matches('input,textarea')){
    originFocus.focus({preventScroll:true});
  }
  openingFrom=null;
  if(page!=='putar')originFocus=null;
  main.scrollTop=returning?returnScroll:0;
  $('#app').scrollTop=0;
  closeDrawer();
});
addEventListener('pagehide',()=>{saveSession();clearTimeout(srT);srT=null;saveRemote()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);

/* ---------- boot ---------- */
async function boot(){
  view.innerHTML=`<div class="skel" style="height:40px;width:40%;margin:10px 0 20px"></div><div class="skel" style="height:300px"></div><div class="skel" style="height:44px;width:60%;margin-top:30px"></div><p class="small" style="margin-top:14px">Memuat katalog…</p>`;
  try{const r=await fetch('catalog.json?v=3');if(!r.ok)throw new Error(r.status);C=await r.json()}
  catch(e){view.innerHTML=`<div class="state"><h3>Katalog gagal dimuat</h3><p>Periksa koneksi lalu coba lagi.</p><button class="btn" data-act="retry">Coba lagi</button></div>`;return}
  const catalog=C;
  C=null;
  loadCatalog(catalog);
  addOriginals();
  hydrateRemote();
  await restoreDownloads();sendOptions();if(android)setTimeout(resumeWifi,1500);

  S.history=S.history.filter(id=>TR[id]);
  S.playlists.forEach(p=>p.tracks=p.tracks.filter(id=>TR[id]));
  S.liked=new Set([...S.liked].filter(id=>TR[id]));
  const ses=store.get('session',null);
  if(ses&&ses.queue&&ses.queue.every(playable)&&ses.queue[ses.qi]){S.queue=ses.queue;S.base=(ses.base||ses.queue).filter(playable);S.qi=ses.qi;S.ctxKey=ses.key||'';S.resumeAt=Number.isFinite(ses.t)&&ses.t>0&&(!cur().duration||ses.t<cur().duration-1)?ses.t:0;$('#tCur').textContent=fmt(S.resumeAt)}
  if(!cur()){
    S.queue=C.albums[0].tracks.slice();
    S.base=S.queue.slice();
    S.qi=0;
    S.ctxKey='album-'+C.albums[0].id;
  }
  renderSide();renderNow();route();
  if(android){nativeAudio.command({action:'section',end:0}).catch(()=>{});deviceDeck.reconnect()}
  if(cur()){const t=cur();$('#seek').value=t.duration?Math.round(S.resumeAt/t.duration*1000):0;drawProgress()}
}
/* Replay: count elapsed listening, never the distance of a seek. */
const replay=store.get('replayV1',{});
const yearKey=()=>String(new Date().getFullYear());
let heard=0,lastSample=0,lastClock=0,dirtyReplay=false;
function flushReplay(){
  if(!dirtyReplay)return;
  store.set('replayV1',replay);
  dirtyReplay=false;
}
onDeck('seeking',()=>{lastSample=audio.currentTime;lastClock=performance.now()});
function resetListening(){
  resumeFollowing();
  flushReplay();heard=0;lastSample=0;lastClock=0;
}
function trackListening(){
  const t=cur(),now=performance.now(),position=audio.currentTime;
  const elapsed=(now-lastClock)/1000,played=(position-lastSample)/audio.playbackRate;
  lastClock=now;lastSample=position;
  if(!t||!rememberHistory||audio.paused||audio.seeking||played<=0||elapsed>4||played>elapsed+.45)return;
  const year=replay[yearKey()]??={};
  const row=year[t.id]??={title:t.title,artist:AR[t.artist].name,seconds:0,plays:0};
  const prior=heard;
  heard+=Math.min(played,elapsed+.05);
  row.seconds+=heard-prior;
  if(prior<5&&heard>=5)row.plays++;
  if(listenToken&&prior<30&&heard>=30)submitListen(t);
  dirtyReplay=true;
}
setInterval(flushReplay,15000);
addEventListener('pagehide',flushReplay);
// Recap is a snapshot. Keep the existing detail view available under the story.
function openYearStory(){
  if($('#yearStory'))return;
  flushReplay();
  const year=yearKey();
  const tracks=Object.entries(replay[year]||{}).sort((a,b)=>b[1].seconds-a[1].seconds);
  const total=tracks.reduce((n,[,v])=>n+v.seconds,0);
  const artists=new Map();
  for(const [,v] of tracks)artists.set(v.artist,(artists.get(v.artist)||0)+v.seconds);
  const top=[...artists].sort((a,b)=>b[1]-a[1])[0];
  const time=n=>Math.floor(n<60?n:n/60).toLocaleString(document.documentElement.lang);
  const unit=n=>n<60?label('detik','seconds'):label('menit','minutes');
  const art=id=>cover(TR[id]?.album)||'icon192.png';
  const images=[...new Set(tracks.map(([id])=>art(id)).filter(src=>src!=='icon192.png'))].slice(0,8);
  const mosaic=images.length?'<div class="rFilm">'+Array.from({length:15},(_,i)=>'<img alt="" src="'+esc(images[i%images.length])+'">').join('')+'</div>':'<div class="rDisc"></div>';
  const cards=[{title:label('Tahunmu di Alun','Your year in Alun'),body:'<strong>'+year+'</strong>'+mosaic,caption:profile.name}];
  if(top){
    const [id,song]=tracks[0];
    const artistTrack=tracks.find(([,v])=>v.artist===top[0])[0];
    cards.push(
      {title:label('Waktu mendengarkan','Time spent listening'),body:'<div class="rDisc"></div><strong>'+time(total)+'</strong><em>'+unit(total)+'</em>',caption:label('Bersama ','Across ')+tracks.length+label(' lagu',tracks.length===1?' song':' songs')},
      {title:label('Artis teratas','Your top artist'),body:'<img class="rArt round" alt="" src="'+esc(art(artistTrack))+'"><h3>'+esc(top[0])+'</h3>',caption:time(top[1])+' '+unit(top[1])},
      {title:label('Lagu teratas','Your top song'),body:'<img class="rArt" alt="" src="'+esc(art(id))+'"><h3>'+esc(song.title)+'</h3>',caption:song.artist+' · '+time(song.seconds)+' '+unit(song.seconds)},
      {title:label('Paling lama didengar','On repeat'),body:'<ol>'+tracks.slice(0,5).map(([key,v],i)=>'<li>'+(i+1)+'<img alt="" src="'+esc(art(key))+'"><div><b>'+esc(v.title)+'</b><small>'+esc(v.artist)+'</small></div></li>').join('')+'</ol>',caption:time(total)+' '+unit(total)+' · '+artists.size+label(' artis',artists.size===1?' artist':' artists')}
    );
  }else cards[0].caption=rememberHistory?label('Putar lagu untuk memulai Recap.','Play a song to start your Recap.'):label('Aktifkan riwayat untuk memulai Recap.','Enable history to start your Recap.');
  const d=document.createElement('dialog');
  d.id='yearStory';d.setAttribute('aria-label','Alun Recap '+year);
  d.innerHTML='<div class="rSteps">'+cards.map(()=>'<i></i>').join('')+'</div>'+
    '<header><b>alun</b> Recap '+year+'<button data-r="pause"></button><button data-r="close" aria-label="'+label('Tutup','Close')+'">×</button></header>'+
    '<article aria-live="polite"></article><footer><button data-r="prev" aria-label="'+label('Sebelumnya','Previous')+'">‹</button><button data-r="stats">'+label('Statistik','Stats')+'</button>'+
    (top?'<button data-r="share">'+label('Bagikan','Share')+'</button>':'')+'<button data-r="next" aria-label="'+label('Berikutnya','Next')+'">›</button></footer>';
  document.body.append(d);
  const article=d.querySelector('article'),steps=[...d.querySelectorAll('i')],pause=d.querySelector('[data-r=pause]');
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches||!!prefs.still;
  pause.hidden=still;
  let index=0,paused=still,point;
  function sync(){
    d.classList.toggle('rHold',paused||document.hidden);
    pause.textContent=paused?'▶':'Ⅱ';
    pause.setAttribute('aria-label',paused?label('Lanjut','Resume'):label('Jeda','Pause'));
  }
  function show(n){
    if(n>=cards.length)return d.close();
    index=Math.max(0,n);
    d.dataset.card=index;
    const card=cards[index];
    article.innerHTML='<h2>'+card.title+'</h2>'+card.body+'<p>'+esc(card.caption)+'</p>';
    const number=article.querySelector('strong');
    if(number&&number.textContent.length>5)number.style.fontSize='min(16vw,10vh,74px)';
    steps.forEach((s,i)=>s.className=i<index?'done':i===index?'run':'');
    d.querySelector('[data-r=prev]').disabled=index===0;
    sync();
  }
  d.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.src.endsWith('/icon192.png'))e.target.src='icon192.png'},true);
  d.addEventListener('animationend',e=>{if(e.animationName==='recapTime'&&e.target===steps[index])show(index+1)});
  d.onkeydown=e=>{
    if(e.key==='ArrowRight')show(index+1);
    if(e.key==='ArrowLeft')show(index-1);
    if(!still&&e.key===' '&&e.target===d){e.preventDefault();paused=!paused;sync()}
  };
  article.ontouchstart=e=>point=e.touches[0].clientX;
  article.ontouchend=e=>{
    const dx=e.changedTouches[0].clientX-point;
    if(Math.abs(dx)>42){if(e.cancelable)e.preventDefault();show(index+(dx<0?1:-1))}
  };
  d.onclick=async e=>{
    const action=e.target.closest('button')?.dataset.r;
    if(action==='pause'&&!still){paused=!paused;sync()}
    else if(action==='close'||action==='stats')d.close();
    else if(action==='prev')show(index-1);
    else if(action==='next')show(index+1);
    else if(action==='share'){
      paused=true;sync();
      const text='Alun Recap '+year+' · '+time(total)+' '+unit(total)+'\n#1 '+tracks[0][1].title+' — '+tracks[0][1].artist+'\nhttps://alun-music.vercel.app/';
      try{
        if(navigator.share)await navigator.share({text});
        else{await navigator.clipboard.writeText(text);e.target.textContent=label('Disalin','Copied')}
      }catch(err){if(err.name!=='AbortError')prompt(label('Salin Recap','Copy Recap'),text)}
    }else if(article.contains(e.target))show(index+(e.clientX<innerWidth*.33?-1:1));
  };
  document.addEventListener('visibilitychange',sync);
  d.onclose=()=>{document.removeEventListener('visibilitychange',sync);d.remove()};
  show(0);d.showModal();
}
function replayView(){
  const list=Object.entries(replay[yearKey()]||{}).sort((a,b)=>b[1].seconds-a[1].seconds);
  const total=list.reduce((sum,[,v])=>sum+v.seconds,0);
  const artists=new Map();
  for(const [,v] of list)artists.set(v.artist,(artists.get(v.artist)||0)+v.seconds);
  const top=[...artists].sort((a,b)=>b[1]-a[1])[0];
  const albums=new Map();
  for(const [id,v] of list){
    const title=AL[TR[id]?.album]?.title;
    if(title&&title!==v.title)albums.set(title,(albums.get(title)||0)+v.seconds);
  }
  const ranking=(name,map)=>map.size?'<h2>'+name+'</h2>'+[...map].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,t])=>'<p>'+esc(n)+' · '+fmt(t)+'</p>').join(''):'';
  const ids=list.map(([id])=>id).filter(playable);
  const duration=total<60?Math.floor(total)+' detik':Math.floor(total/60).toLocaleString('id-ID')+' menit';
  return `<section class="replay"><button class="btn" data-act="yearStory">▶ ${label("Lihat Recap","Watch Recap")}</button><p>ALUN RECAP · ${yearKey()}</p>
    <h1>${duration}</h1>
    <p>${top?'Artis teratas · '+esc(top[0])+' · '+list.length+' lagu':rememberHistory?'Mulai putar lagu untuk mengisi Recap.':'Aktifkan riwayat untuk mencatat Recap.'}</p>
    ${ids.length?bigPlay(ids,'replay','Putar lagu teratas'):''}</section>
    ${ranking(label('Artis teratas','Top artists'),artists)}${ranking(label('Album teratas','Top albums'),albums)}
    <h2>Paling lama didengarkan</h2>
    ${list.slice(0,20).map(([id,v],i)=>`<button class="replay-row" data-act="playctx" data-key="replay-${i}" data-ctx="${esc(id)}" ${playable(id)?'':'disabled'}><span>${i+1}</span><b>${esc(v.title)}<small>${esc(v.artist)} · ${v.plays} kali</small></b><span>${fmt(v.seconds)}</span></button>`).join('')}
    <p class="small">Pemutaran dihitung setelah 5 detik. Statistik tersimpan di perangkat ini. <a href="#pengaturan">Pengaturan</a></p>
    ${list.length?'<button class="btn" data-act="resetReplay">Hapus statistik tahun ini</button>':''}`;
}
function personalShelf(){
  const stats=replay[yearKey()]||{};
  const seeds=[...new Set([...S.liked,...S.history,...Object.keys(stats)])].filter(playable);
  if(!seeds.length)return '';
  const weights=new Map();
  for(const id of seeds){
    const artist=TR[id].artist;
    weights.set(artist,(weights.get(artist)||0)+(S.liked.has(id)?3:1)+Math.log1p(stats[id]?.seconds||0));
  }
  const ranked=C.tracks.filter(t=>!seeds.includes(t.id)).sort((a,b)=>(weights.get(b.artist)||0)-(weights.get(a.artist)||0));
  const ids=[...new Set([...ranked.slice(0,4).map(t=>t.id),...seeds])].slice(0,6);
  return `<section class="sec"><div class="sec-h"><h2>Dibuat untukmu</h2>${bigPlay(ids,'personal','Putar pilihanmu')}</div>${rows(ids,{key:'personal'})}</section>`;
}

/* Upcoming tracks only. Positions distinguish repeated entries. */
function toggleSelection(button){
  const active=$('#batch').hidden;
  $('#batch').hidden=!active;
  button.textContent=active?'Selesai':'Pilih';
  selected.clear();
  $('#qList').classList.toggle('selecting',active);
  for(const row of $$('#qList .qi')){
    row.draggable=!active;
    row.querySelector('.tp').setAttribute('aria-pressed','false');
  }
  showCount();
}
function showCount(){
  const b=$('[data-act=qdelete]');
  b.disabled=!selected.size;b.textContent='Hapus ('+selected.size+')';
  for(const row of $$('#qList .qi'))row.querySelector('.tp').setAttribute('aria-pressed',String(selected.has(+row.dataset.qi)));
}
function selectAll(){
  const all=$$('#qList .qi');
  if(selected.size===all.length)selected.clear();
  else all.forEach(row=>selected.add(+row.dataset.qi));
  showCount();
}
function removeSelected(indices){
  const old=S.queue.slice(),removed=new Set(indices.filter(i=>i>S.qi&&i<old.length));
  if(!removed.size)return;
  S.queue=old.filter((id,i)=>!removed.has(i));
  const after=S.queue.join(',');
  commitQueueEdit();
  toast(removed.size+' lagu dihapus',{label:'Batalkan',fn:()=>{
    if(S.queue.join(',')!==after||Math.min(...removed)<=S.qi)return toast('Antrean sudah berubah');
    S.queue=old;commitQueueEdit();
  }});
}
const queuePane=$('#paneQ');
queuePane.addEventListener('click',event=>{
  const row=event.target.closest('#qList.selecting .qi');
  if(!row)return;
  event.stopPropagation();
  const i=+row.dataset.qi;
  if(selected.has(i))selected.delete(i);else selected.add(i);
  showCount();
},true);
// Touch reorder is limited to the grip so a vertical scroll never edits the queue.
let reorder;
queuePane.addEventListener('pointerdown',event=>{
  const grip=event.target.closest('.queue-grip');
  if(!grip||!event.isPrimary||event.button!==0)return;
  const row=grip.closest('.qi');
  event.preventDefault();
  grip.setPointerCapture(event.pointerId);
  reorder={row,from:+row.dataset.qi,to:+row.dataset.qi,start:event.clientY,pointer:event.pointerId,
    scroll:queuePane.scrollTop,rows:[...row.parentElement.children]};
  row.classList.add('lifted');
});
queuePane.addEventListener('pointermove',event=>{
  if(!reorder||event.pointerId!==reorder.pointer)return;
  const r=reorder,box=queuePane.getBoundingClientRect(),y=event.clientY;
  if(y<box.top+28)queuePane.scrollTop-=12;
  else if(y>box.bottom-28)queuePane.scrollTop+=12;
  const dy=y-r.start+queuePane.scrollTop-r.scroll,height=r.row.offsetHeight;
  r.to=Math.min(S.queue.length-1,Math.max(S.qi+1,r.from+Math.round(dy/height)));
  for(const item of r.rows){
    const i=+item.dataset.qi;
    const shift=i>r.from&&i<=r.to?-height:i<r.from&&i>=r.to?height:0;
    item.style.transform='translateY('+(item===r.row?dy:shift)+'px)';
  }
});
function finishReorder(event){
  if(!reorder||event.pointerId!==reorder.pointer)return;
  const {from,to,rows,row}=reorder;reorder=null;
  row.classList.remove('lifted');
  for(const item of rows)item.style.removeProperty('transform');
  if(event.type!=='pointerup'||!row.isConnected||from===to)return;
  S.queue.splice(to,0,S.queue.splice(from,1)[0]);
  const scroll=queuePane.scrollTop;
  commitQueueEdit();
  queuePane.scrollTop=scroll;
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])queuePane.addEventListener(name,finishReorder);
let swipe;
queuePane.addEventListener('touchstart',e=>{
  const row=e.target.closest('#qList:not(.selecting) .qi');
  swipe=row&&!e.target.closest('.queue-grip,button.ibtn')&&e.touches.length===1?{row,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
function releaseRow(row){
  row.style.removeProperty('transform');
  row.classList.remove('queue-drag','queue-remove','queue-next');
}
queuePane.addEventListener('touchcancel',()=>{if(swipe)releaseRow(swipe.row);swipe=null});
queuePane.addEventListener('touchmove',event=>{
  if(!swipe)return;
  const {row,x,y}=swipe;
  const point=event.touches[0],dx=point.clientX-x,dy=point.clientY-y;
  if(event.touches.length!==1||Math.abs(dy)>Math.max(9,Math.abs(dx))){
    releaseRow(row);swipe=null;return;
  }
  if(Math.abs(dx)<6&&!row.classList.contains('queue-drag'))return;
  if(event.cancelable)event.preventDefault();
  const right=+row.dataset.qi>S.qi+1;
  row.classList.add('queue-drag');
  row.classList.toggle('queue-remove',dx< -60);
  row.classList.toggle('queue-next',right&&dx>60);
  if(!reduce)row.style.transform='translateX('+Math.max(-90,Math.min(right?90:14,dx))+'px)';
},{passive:false});
queuePane.addEventListener('touchend',e=>{
  if(!swipe||!swipe.row.isConnected)return;
  const {x,y,row}=swipe;swipe=null;
  releaseRow(row);
  const tip=e.changedTouches[0],dx=tip.clientX-x;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(tip.clientY-y)*1.6)return;
  if(e.cancelable)e.preventDefault();
  const i=+row.dataset.qi;
  if(dx<0)removeSelected([i]);
  else if(i>S.qi+1){
    S.queue.splice(S.qi+1,0,S.queue.splice(i,1)[0]);
    commitQueueEdit();toast('Diputar berikutnya');
  }
},{passive:false});

/* Both decks feed the same EQ. Preload only near the end when enabled. */
function onDeck(name,listener){
  for(const deck of [deviceDeck,videoDeck,el,deckB].filter(Boolean))deck.addEventListener(name,event=>{
    if(deck===audio)listener(event);
  });
}
let fadeSeconds=Number(store.get('crossfade',0)),autoMix=store.get('automix',false),mix=null;
function updateMixControls(){
  $('#crossfade').value=fadeSeconds;
  $('#crossfade').disabled=autoMix;
  $('#autoMix').checked=autoMix;
  $('#fadeValue').textContent=autoMix?label('Otomatis · 2–8 dtk','Auto · 2–8 s'):fadeSeconds?fadeSeconds+label(' dtk',' s'):label('Mati','Off');
}
$('#crossfade').oninput=e=>{cancelMix();fadeSeconds=+e.target.value;store.set('crossfade',fadeSeconds);updateMixControls();if(android)sendOptions()};
$('#autoMix').onchange=e=>{cancelMix();autoMix=e.target.checked;store.set('automix',autoMix);updateMixControls();if(android)sendOptions()};
function cancelMix(){
  if(!mix)return;
  const {deck}=mix;mix=null;
  deck.pause();deck.removeAttribute('src');deck.load();audio.volume=S.vol;
}
function checkMix(){
  if(android||audio===videoDeck||audio.ended)return;
  const upcoming=TR[S.queue[S.qi+1]];
  const localMix=cur()?.original&&upcoming?.original;
  if(!localMix&&(embedded||cur()?.audioUrl||upcoming?.audioUrl))return cancelMix();
  const id=S.queue[S.qi+1],remaining=audio.duration-audio.currentTime;
  if(!id||party?.connected||audio.paused||S.repeat==='one'||S.sleepAtEnd||(!autoMix&&!fadeSeconds)||!Number.isFinite(remaining))return cancelMix();
  const seconds=autoMix?Math.max(2,Math.min(8,Math.round(Math.min(audio.duration,TR[id].duration||180)/35))):fadeSeconds;
  if(remaining>seconds+7||mix&&mix.id!==id)return cancelMix();
  if(mix?.started&&remaining>seconds+.5)return cancelMix();
  if(!mix){
    const deck=audio===el?deckB:el;
    mix={id,deck,started:false};
    deck.volume=0;deck.src=localMix?upcoming.audioUrl:'/api/stream?id='+encodeURIComponent(TR[id].vid);
    deck.preload='auto';deck.load();
  }
  const {deck}=mix;
  if(remaining>seconds)return;
  if(deck.readyState<2||deck.error){audio.volume=S.vol;return}
  deck.muted=audio.muted;deck.playbackRate=audio.playbackRate;
  if(!mix.started){
    mix.started=true;
    const pending=mix;
    deck.play().catch(()=>{if(mix===pending)cancelMix()});
  }
  if(deck.paused||!deck.currentTime)return;
  const progress=Math.min(1,Math.max(0,1-remaining/seconds));
  audio.volume=S.vol*Math.cos(progress*Math.PI/2);
  deck.volume=S.vol*Math.sin(progress*Math.PI/2);
}
function finishMix(){
  if(!mix?.started||!mix.deck.currentTime||mix.deck.paused||mix.id!==S.queue[S.qi+1]||S.repeat==='one')return false;
  const old=audio;
  audio=mix.deck;mix=null;
  old.removeAttribute('id');audio.id='audio';
  old.removeAttribute('src');old.load();audio.volume=S.vol;
  S.qi++;resetListening();updateBuffer();renderNow();updatePlay();pushHistory(cur().id);saveSession();
  $('#tDur').textContent=fmt(audio.duration);
  if(onHash('#putar'))route();
  if(!reduce)for(const art of $$('#pImg,.npv-art .cov,.full-player .main'))art.animate([{opacity:.3},{opacity:1}],{duration:550});
  return true;
}
onDeck('seeking',cancelMix);
onDeck('volumechange',()=>{if(mix)mix.deck.muted=audio.muted});


/* Short animated lyric cards, rendered locally. */
const story=$('#story'),canvas=$('#storyCanvas'),pen=canvas.getContext('2d');
let storyTrack,storyFrame,recording,storyURL;
function paintStory(ms){
  const progress=ms/6000;
  const bg=pen.createLinearGradient(0,0,540,960);
  bg.addColorStop(0,'#262449');bg.addColorStop(1,'#902f5d');
  pen.fillStyle=bg;pen.fillRect(0,0,540,960);
  const x=230+Math.sin(progress*6.28)*180;
  const glow=pen.createRadialGradient(x,650,0,x,650,470);
  glow.addColorStop(0,'#fc997469');glow.addColorStop(1,'#fc997400');
  pen.fillStyle=glow;pen.fillRect(0,0,540,960);
  pen.fillStyle='#fff';pen.font='bold 34px sans-serif';pen.fillText('alun',44,85);
  pen.font='bold 42px sans-serif';
  const lines=[''];
  for(const word of storyTrack.lyrics[+$('#lineChoice').value].text.split(/\s+/)){
    const part=lines.at(-1)+' '+word;
    if(pen.measureText(part).width>440&&lines.at(-1))lines.push(word);
    else lines[lines.length-1]=part.trim();
  }
  lines.slice(0,9).forEach((line,i)=>{
    const fraction=Math.min(1,Math.max(0,(progress*6-i*.24)*2));
    pen.globalAlpha=.22+.78*fraction;
    pen.fillText(line,44,460-Math.min(9,lines.length)*26+i*54+(1-fraction)*16,450);
  });
  pen.globalAlpha=1;pen.font='bold 26px sans-serif';pen.fillText(storyTrack.title,44,820,450);
  pen.font='24px sans-serif';pen.fillText(AR[storyTrack.artist].name,44,859,450);
  pen.font='17px sans-serif';pen.fillText('Lirik · LRCLIB',44,912);
}
function openStory(){
  storyTrack=cur();
  if(!storyTrack?.lyrics?.length)return toast('Lirik belum tersedia');
  $('#lineChoice').innerHTML=storyTrack.lyrics.map((l,i)=>`<option value="${i}">${esc(l.text)}</option>`).join('');
  $('#lineChoice').value=String(Math.max(0,lastLyr));
  $('#recordStory').disabled=!window.MediaRecorder||!canvas.captureStream;
  $('#storyStatus').textContent=$('#recordStory').disabled?'Video tidak didukung di browser ini.':'Satu baris lirik · tanpa audio';
  story.showModal();
  const start=performance.now();
  function animate(now){
    if(!recording)paintStory(reduce?5500:(now-start)%6000);
    storyFrame=requestAnimationFrame(animate);
  }
  animate(start);
}
$('#shareLine').onclick=openStory;
function storyFile(blob,name){
  if(!blob)return;
  URL.revokeObjectURL(storyURL);
  const link=document.createElement('a');
  link.href=storyURL=URL.createObjectURL(blob);link.download=name;link.textContent='Unduh '+name;
  $('#storyStatus').replaceChildren(link);
  const file=new File([blob],name,{type:blob.type});
  if(navigator.canShare?.({files:[file]})){
    const button=document.createElement('button');
    button.className='btn';button.textContent='Bagikan';
    button.onclick=()=>navigator.share({files:[file]}).catch(()=>{});
    $('#storyStatus').append(' ',button);
  }
}
$('#poster').onclick=()=>{paintStory(5800);canvas.toBlob(b=>storyFile(b,'alun.png'))};
$('#recordStory').onclick=()=>{
  if(recording)return;
  const stream=canvas.captureStream(24);
  try{
    const rec=new MediaRecorder(stream),chunks=[];
    recording=rec;
    $('#lineChoice').disabled=$('#recordStory').disabled=$('#poster').disabled=true;
    $('#storyStatus').textContent='Membuat video…';
    rec.ondataavailable=e=>chunks.push(e.data);
    rec.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      recording=null;
      $('#lineChoice').disabled=$('#recordStory').disabled=$('#poster').disabled=false;
      if(story.open)storyFile(new Blob(chunks,{type:rec.mimeType}),'alun.'+(rec.mimeType.includes('mp4')?'mp4':'webm'));
    };
    rec.start();
    const start=performance.now();
    const frame=()=>{
      if(rec.state!=='recording')return;
      const ms=performance.now()-start;
      paintStory(Math.min(ms,6000));
      if(ms>=6000)rec.stop();else requestAnimationFrame(frame);
    };
    frame();
  }catch{
    stream.getTracks().forEach(t=>t.stop());recording=null;
    $('#lineChoice').disabled=$('#poster').disabled=false;
    $('#storyStatus').textContent='Video tidak tersedia di browser ini.';
  }
};
story.onclose=()=>{
  cancelAnimationFrame(storyFrame);
  if(recording?.state==='recording')recording.stop();
  URL.revokeObjectURL(storyURL);
};
const providerNames={google:'Google',spotify:'Spotify',discord:'Discord'};
let authOrigin='',authReady=false;
window.alunSettings.then(async()=>{
  authOrigin=window.ALUN_AUTH_ORIGIN||'';
  authReady=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(authOrigin)&&!!window.ALUN_AUTH_PUBLIC_KEY;
  await initAccounts();
  if(C&&onHash('#pengaturan'))rerender();
}).catch(authError);
let authClient,account,connecting=false;
function accountButtons(){
  const attached=new Set(account?.identities?.map(i=>i.provider));
  return Object.entries(providerNames).map(([id,name])=>{
    const title=id==='google'?label('Masuk dengan Google','Sign in with Google'):label('Hubungkan ','Connect ')+name;
    const state=!authReady?label('Belum aktif','Not configured'):attached.has(id)?label('Terhubung','Connected'):'↗';
    return `<button data-act="oauth" data-provider="${id}" ${!authReady||attached.has(id)?'disabled':''}><span class="serviceLogo ${id}">${name[0]}</span>${attached.has(id)?name:title}<small>${state}</small></button>`;
  }).join('')+(account?'<button data-act="syncLibrary">'+icon('lib')+label('Gabungkan koleksi antarperangkat','Sync library across devices')+'</button><button data-act="signOut">'+label('Keluar dari akun','Sign out')+'</button>':'')+
    (!authReady?'<p class="small">'+label('Layanan akun belum diaktifkan. Koleksi tamu tetap tersimpan di perangkat.','Account services are not configured yet. Your guest library stays on this device.')+'</p>':'');
}
async function finishAuth(code){
  if(!code||Date.now()-Number(sessionStorage.getItem('authStarted')||0)>600000)throw Error();
  sessionStorage.removeItem('authStarted');
  const {data,error}=await authClient.exchangeCodeForSession(code);
  if(error)throw error;
  account=data.user;
  if(onHash('#pengaturan'))rerender();else location.hash='pengaturan';
}
async function initAccounts(){
  if(!authReady)return;
  const {AuthClient}=await import('./auth-client.js');
  authClient=new AuthClient({url:authOrigin+'/auth/v1',headers:{apikey:window.ALUN_AUTH_PUBLIC_KEY},
    flowType:'pkce',storage:sessionStorage,storageKey:'alun-oauth',detectSessionInUrl:false});
  account=(await authClient.getSession()).data.session?.user;
  const url=new URL(location.href);
  if(!android&&url.searchParams.has('account')){
    const code=url.searchParams.get('code');history.replaceState(null,'','/app#pengaturan');
    await finishAuth(code);
  }
  if(android){
    const receive=async()=>{
      if(!sessionStorage.getItem('authStarted'))return;
      const {code}=await nativeAudio.accountCode();
      if(code)await finishAuth(code);
    };
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)receive().catch(authError)});
    await receive();
  }
  if(onHash('#pengaturan'))rerender();
}
function authError(){toast(label('Gagal menghubungkan akun. Coba lagi.','Could not connect account. Please retry.'))}
async function connectProvider(provider){
  if(!authReady||!authClient||!Object.hasOwn(providerNames,provider)||connecting)return;
  connecting=true;
  try{
    const redirectTo=android?'id.alun.player://login/complete':location.origin+'/app?account=1';
    const options={provider,options:{redirectTo,skipBrowserRedirect:true}};
    const {data,error}=account?await authClient.linkIdentity(options):await authClient.signInWithOAuth(options);
    if(error||new URL(data.url).origin!==authOrigin)throw Error();
    sessionStorage.setItem('authStarted',String(Date.now()));
    if(android)await nativeAudio.openAccount({url:data.url});else location.assign(data.url);
  }finally{connecting=false}
}


// Merge on demand. A revision check prevents concurrent uploads from silently winning.
async function syncLibrary(button){
  if(!account||!confirm(label('Gabungkan favorit dan playlist dengan akun ini? Lagu yang dihapus dapat muncul kembali.','Merge likes and playlists with this account? Deleted songs may return.')))return;
  button.disabled=true;
  try{
    const {data:{session}}=await authClient.getSession();
    if(session?.user?.id!==account.id)throw Error();
    const endpoint=authOrigin+'/rest/v1/alun_library';
    const headers={apikey:window.ALUN_AUTH_PUBLIC_KEY,Authorization:'Bearer '+session.access_token};
    const filter='?owner=eq.'+encodeURIComponent(account.id);
    const read=await fetch(endpoint+filter+'&select=revision,library',{headers,cache:'no-store'});
    if(!read.ok)throw Error();
    const [row]=await read.json();
    if(row)mergeLibrary(row.library);
    save();saveRemote();renderSide();
    const library=libraryData();
    const portable=id=>!id.startsWith('yt-file-');
    library.liked=library.liked.filter(portable);
    library.playlists=library.playlists.map(({name,tracks})=>({name,tracks:tracks.filter(portable)}));
    const body=JSON.stringify({owner:account.id,revision:(row?.revision||0)+1,library});
    if(new Blob([body]).size>5000000)throw Error();
    const response=await fetch(endpoint+(row?filter+'&revision=eq.'+row.revision:''),
      {method:row?'PATCH':'POST',headers:{...headers,'Content-Type':'application/json',Prefer:'return=representation'},body});
    if(!response.ok||(await response.json()).length!==1)throw Error();
    toast(label('Koleksi digabungkan','Library synced'));
  }catch{toast(label('Sinkronisasi gagal. Coba lagi atau cek konfigurasi akun.','Sync failed. Retry or check account setup.'))}
  finally{button.disabled=false}
}
function cloudControls(){
  if(android)return '';
  const google=window.ALUN_GOOGLE_CLIENT_ID,sp=window.ALUN_SPOTIFY_CLIENT_ID;
  if(!google&&!sp)return '';
  const body=google?`<button data-act="driveBackup">Google Drive · ${label('Cadangkan','Back up')}</button>
    <button data-act="driveRestore">Google Drive · ${label('Pulihkan','Restore')}</button>
    <button data-act="youtubeLists">YouTube · ${label('Pilih playlist','Choose playlist')}</button>`:'';
  return body+(sp?'<button data-act="spotifyLogin">Spotify · Connect</button>':'')+'<div id="providerLists"></div>';
}
async function driveAction(write){
  try{
    const user=await alunCloud.login();
    if(!confirm(user.name+' · '+(write?label('Ganti cadangan Drive?','Replace Drive backup?'):label('Impor koleksi Drive?','Import Drive library?'))))return;
    const data=await alunCloud.read();
    if(write)await alunCloud.write(fullBackup());
    else{
      if(!data)return toast('No backup');
      mergeLibrary(data);restoreExtras(data);rerender();
    }
    toast('Google Drive ✓');
  }catch{toast('Google Drive · '+label('Gagal terhubung','Connection failed'))}
}
function fitsLibrary(tracks){
  return new Set([...tracks,...S.playlists.flatMap(p=>p.tracks),...S.liked,...[...downloaded,...pendingWifi].map(v=>'yt-'+v)]
    .filter(id=>!TR[id]?.curated&&!TR[id]?.personal)).size<=1200;
}
async function accountLists(provider){
  try{
    const rows=await (provider==='spotify'?alunCloud.spotifyLists():alunCloud.youtubeLists());
    const box=$('#providerLists');
    if(!box)return;
    box.replaceChildren();
    for(const row of rows){
      const b=document.createElement('button');
      b.textContent=row.name;
      b.onclick=async()=>{
        b.disabled=true;
        try{
          if(provider==='spotify'){
            const items=snapshotTracks(await alunCloud.spotifyTracks(row.id));
            if(!items.length)throw Error();
            const entry={id:row.id,name:row.name,kind:'playlist',image:items[0].image,items};
            const next=[entry,...pinned.filter(x=>x.id!==row.id)];
            store.set('pinnedSpotify',next);
            if(JSON.stringify(store.get('pinnedSpotify',[]))!==JSON.stringify(next))throw Error();
            pinned=next;location.hash='spotify-playlist-'+row.id;
          }else{
            const tracks=(await alunCloud.youtubeTracks(row.id)).filter(t=>okVid(t.id)).map(t=>ingestYt(t)).filter(playable);
            if(!fitsLibrary(tracks))return toast(label('Kapasitas koleksi terlampaui.','Library capacity exceeded.'));
            if(!tracks.length)throw Error();
            const id=crypto.randomUUID();
            S.playlists.push({id,name:row.name.slice(0,40),tracks});save();renderSide();location.hash='daftar-'+id;
          }
        }catch{toast('Import failed')}finally{b.disabled=false}
      };
      box.append(b);
    }
    if(!rows.length)box.textContent='No playlists';
  }catch{toast('Connection failed')}
}
window.alunSettings.then(()=>{
if(!android&&window.ALUN_SPOTIFY_CLIENT_ID&&new URLSearchParams(location.search).has('state')&&!new URLSearchParams(location.search).has('account')){
  alunCloud.finishSpotify().then(async()=>{
    location.hash='pengaturan';await new Promise(resolve=>setTimeout(resolve,150));await accountLists('spotify');
  }).catch(()=>toast('Spotify login failed'));
}
});
async function installApp(){
  const hint=$('#installHint');hint.hidden=false;
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){hint.textContent=label('Alun sudah terpasang.','Alun is already installed.');return}
  if(window.alunInstall){
    const event=window.alunInstall;window.alunInstall=null;
    try{
      await event.prompt();
      hint.textContent=(await event.userChoice).outcome==='accepted'?label('Pemasangan dimulai.','Installation started.'):label('Pemasangan dibatalkan.','Installation cancelled.');
    }catch{hint.textContent=label('Coba pasang dari menu browser.','Try installing from the browser menu.')}
  }else hint.textContent=/iPhone|iPad/.test(navigator.userAgent)?label('Di Safari, pilih Bagikan lalu Tambah ke Layar Utama.','In Safari, choose Share, then Add to Home Screen.'):label('Pada menu browser, pilih Instal aplikasi atau Tambahkan ke layar utama jika tersedia.','Open your browser menu and select Install app or Add to Home Screen if available.');
}


if(android){
  S.vol=1;
  $('#vol').disabled=$('#bMute').disabled=true;
  syncVolume();
  document.addEventListener('visibilitychange',()=>syncVolume());
  setInterval(()=>{if(panel.open||$('#vol').offsetWidth)syncVolume()},350);
}else setVol(S.vol);
setSpeed(S.speed);setRepeat(S.repeat);setShuffle(S.shuffle,true);applyTheme();boot();
}
