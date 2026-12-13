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
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- pemutar: <audio> untuk lagu Alun dan pemutar resmi YouTube untuk lagu YouTube ----------
   `audio` meniru antarmuka <audio> supaya kode pemutar lain tidak perlu tahu sumbernya. */
let videoMode=store.get('videoMode',false)===true;
let videoCatalog,audioCatalog;
const playable=id=>TR[id]&&(videoMode||!TR[id].yt);
const YTP={player:null,ready:null,issued:'',want:''};
function ytApi(){
  if(YTP.ready)return YTP.ready;
  YTP.ready=new Promise((res,rej)=>{
    if(window.YT&&window.YT.Player){res();return}
    const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{if(typeof prev==='function')prev();res()};
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;
    s.onerror=()=>{YTP.ready=null;rej(new Error('YouTube tidak bisa dihubungi'))};document.head.appendChild(s)});
  return YTP.ready}
const audio=(()=>{
  const m=new EventTarget();let mode='el',ytSrc='',ytPaused=true,meta=false,vol=1,muted=false,rate=1,seekTo=0,poll=0,blockT=0;
  const fire=t=>m.dispatchEvent(new Event(t));
  ['play','pause','playing','canplay','waiting','loadedmetadata','ended','error'].forEach(t=>el.addEventListener(t,()=>{if(mode==='el')fire(t)}));
  const P=()=>YTP.player&&YTP.issued===YTP.want?YTP.player:null;
  const dur=()=>{const p=P();return p&&p.getDuration?(p.getDuration()||0):0};
  const checkMeta=()=>{if(!meta&&dur()>0){meta=true;fire('loadedmetadata')}};
  function win(on){
    $('#ytWin').hidden=!on || location.hash!=='#putar';
    document.body.classList.toggle('yt-on',!$('#ytWin').hidden);
  }
  function showPlayer(){
    if(location.hash!=='#putar'){
      location.hash='putar';
      route();
    }
    closeDrawer();
    main.scrollTop=0;
    win(true);
  }
  function apply(p){try{p.setVolume(Math.round(vol*100));muted?p.mute():p.unMute();p.setPlaybackRate(rate)}catch(e){}}
  function armBlock(){clearTimeout(blockT);blockT=setTimeout(()=>{const p=P();const st=p&&p.getPlayerState?p.getPlayerState():-1;
    if(mode==='yt'&&!ytPaused&&st!==1&&st!==3){ytPaused=true;fire('pause');fire('blocked')}},4000)}
  function onState(e){if(mode!=='yt'||YTP.issued!==YTP.want)return;const s=e.data;
    if(s===1){if(location.hash!=='#putar'){YTP.player.pauseVideo();return}clearTimeout(blockT);if(ytPaused){ytPaused=false;fire('play')}if(seekTo){const v=seekTo;seekTo=0;try{YTP.player.seekTo(v,true)}catch(x){}}fire('playing');checkMeta()}
    else if(s===2){if(!ytPaused){ytPaused=true;fire('pause')}}
    else if(s===3)fire('waiting');
    else if(s===5){fire('canplay');checkMeta()}
    else if(s===0){ytPaused=true;fire('pause');fire('ended')}}
  function issue(){const p=YTP.player,v=YTP.want;if(!p||!v)return;YTP.issued=v;meta=false;
    try{ytPaused?p.cueVideoById({videoId:v,startSeconds:seekTo||0}):p.loadVideoById({videoId:v,startSeconds:seekTo||0})}catch(e){}
    if(!ytPaused){seekTo=0;armBlock()}}
  function load(v){YTP.want=v;showPlayer();
    ytApi().then(()=>{
      if(!videoMode||mode!=='yt')return;
      if(YTP.player){if(YTP.player.cueVideoById)issue();return}
      YTP.player=new window.YT.Player('ytFrame',{width:'100%',height:'100%',videoId:v,
        playerVars:{playsinline:1,rel:0,modestbranding:1,origin:location.origin,autoplay:0},
        events:{onReady:()=>{YTP.issued=YTP.want;apply(YTP.player);if(YTP.want!==v)issue();else if(!ytPaused){YTP.player.playVideo();armBlock()}},
          onStateChange:onState,onError:e=>{if(mode!=='yt'||m.ytErr!==undefined)return;m.ytErr=e.data;ytPaused=true;fire('pause');fire('error')}}})})
    .catch(()=>{if(mode!=='yt')return;m.ytErr=0;fire('error')})}
  function stopYt(){clearInterval(poll);clearTimeout(blockT);ytPaused=true;YTP.want='';win(false);try{YTP.player&&YTP.player.stopVideo&&YTP.player.stopVideo()}catch(e){}}
  Object.defineProperties(m,{
    mode:{get:()=>mode},
    src:{get:()=>mode==='yt'?ytSrc:el.src,set:v=>{v=String(v||'');
      if(v.startsWith('yt:')){mode='yt';if(!el.paused)el.pause();el.removeAttribute('src');el.load();ytSrc=v;ytPaused=true;meta=false;seekTo=0;m.ytErr=undefined;
        clearInterval(poll);poll=setInterval(checkMeta,400);load(v.slice(3))}
      else{if(mode==='yt')stopYt();mode='el';ytSrc='';if(v)el.src=v;else{el.removeAttribute('src');el.load()}}}},
    paused:{get:()=>mode==='yt'?ytPaused:el.paused},
    currentTime:{get:()=>{if(mode!=='yt')return el.currentTime;const p=P();return seekTo||(p&&p.getCurrentTime?p.getCurrentTime()||0:0)},
      set:v=>{if(mode!=='yt'){el.currentTime=v;return}const p=P();if(p&&p.seekTo&&!ytPaused){p.seekTo(v,true)}else seekTo=v;if(p&&p.seekTo&&ytPaused)try{p.seekTo(v,true)}catch(e){}}},
    duration:{get:()=>mode==='yt'?dur():el.duration},
    volume:{get:()=>vol,set:v=>{vol=v;el.volume=v;const p=YTP.player;if(p&&p.setVolume)p.setVolume(Math.round(v*100))}},
    muted:{get:()=>muted,set:v=>{muted=!!v;el.muted=muted;const p=YTP.player;if(p&&p.mute)muted?p.mute():p.unMute()}},
    playbackRate:{get:()=>rate,set:v=>{rate=v;el.playbackRate=v;const p=YTP.player;if(p&&p.setPlaybackRate)p.setPlaybackRate(v)}},
    preservesPitch:{get:()=>el.preservesPitch,set:v=>{el.preservesPitch=v}}});
  m.getAttribute=n=>n==='src'&&mode==='yt'?ytSrc:el.getAttribute(n);
  m.play=()=>{if(mode!=='yt'){activateEqualizer();return el.play()}showPlayer();if(ytPaused){ytPaused=false;fire('play')}
    const p=P();if(p){try{p.playVideo()}catch(e){}armBlock()}else if(YTP.player&&YTP.player.loadVideoById&&YTP.want)issue();
    return Promise.resolve()};
  m.pause=()=>{if(mode!=='yt')return el.pause();clearTimeout(blockT);if(!ytPaused){ytPaused=true;const p=P();try{p&&p.pauseVideo()}catch(e){}fire('pause')}};
  return m})();

/* ---------- state ---------- */
const S={queue:[],base:[],qi:-1,ctxKey:'',shuffle:store.get('shuffle',false),repeat:store.get('repeat','off'),
  liked:new Set(store.get('liked',[])),playlists:store.get('playlists',[]),history:store.get('history',[]),
  vol:store.get('vol',.8),muted:false,speed:store.get('speed',1),eq:store.get('eq',[0,0,0,0,0,0]),eqPreset:store.get('eqPreset','datar'),
  sleepEnd:0,sleepAtEnd:false,sleepOpt:'off',mood:null,query:'',npTab:'q',resumeAt:0,theme:store.get('theme',null),plEdit:null,pendingAdd:null,loading:false};
let C=null,TR={},AL={},AR={};
const SPEEDS=[.75,1,1.25,1.5,2];
const SLEEPS=[{id:'off',l:'Mati'},{id:'15',l:'15 menit'},{id:'30',l:'30 menit'},{id:'60',l:'60 menit'},{id:'end',l:'Akhir lagu'}];
let toastT;
let lastLyr=-1;
const cur=()=>TR[S.queue[S.qi]]||null;
const save=()=>{store.set('liked',[...S.liked]);store.set('playlists',S.playlists);store.set('history',S.history);saveRemote()};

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
  <button class="ibtn sm" data-act="addq" aria-label="Tambah ${esc(t.title)} ke antrean"><svg aria-hidden="true"><use href="#i-addq"/></svg></button>
  ${opt.pl?`<button class="ibtn sm" data-act="rmpl" data-pl="${esc(opt.pl)}" aria-label="Hapus ${esc(t.title)} dari playlist"><svg aria-hidden="true"><use href="#i-trash"/></svg></button>`:`<button class="ibtn sm" data-act="addpl" aria-label="Tambah ${esc(t.title)} ke playlist"><svg aria-hidden="true"><use href="#i-list"/></svg></button>`}</span>
  <span class="d">${fmt(t.duration)}</span></li>`}).join('')}</ul>`}
const playIcon=key=>(S.ctxKey===key&&!audio.paused)?'i-pause':'i-play';
const bigPlay=(ids,key,label)=>`<button class="bigplay" data-act="playctx" data-ctx="${esc(ids.join(','))}" data-key="${esc(key)}" aria-label="${esc(label)}" ${ids.length?'':'disabled'}><svg aria-hidden="true"><use href="#${playIcon(key)}"/></svg></button>`;


const https=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/.test(u)?u:'';
function hash(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h}
const initials=n=>esc(String(n).split(/\s+/).filter(Boolean).slice(0,2).map(w=>[...w][0]).join('').toUpperCase());
const skelRows=n=>`<div aria-busy="true" aria-label="Memuat lagu">${Array.from({length:n},()=>`<div class="skel" style="height:50px;margin:8px 0"></div>`).join('')}</div>`;
const onHash=h=>(location.hash||'#beranda')===h;
const YT={server:location.protocol!=='file:',region:store.get('ytRegion','ID'),chart:{},search:Object.create(null),singles:Object.create(null)};
const YT_REGIONS=[{id:'ID',l:'Indonesia'},{id:'US',l:'Amerika'},{id:'KR',l:'Korea'},{id:'JP',l:'Jepang'},{id:'GB',l:'Inggris'}];
if(!YT_REGIONS.some(r=>r.id===YT.region))YT.region='ID';
const okVid=s=>/^[A-Za-z0-9_-]{11}$/.test(s||'');
const ytAvailable=()=>videoMode&&YT.server;
async function yt(path,params){
  if(!ytAvailable()){const e=new Error('nokey');e.reason='nokey';throw e}
  const r=await fetch('/api/youtube?'+new URLSearchParams({...params,resource:path}));
  let j=null;try{j=await r.json()}catch(e){}
  if(r.status===503&&j?.error?.errors?.[0]?.reason==='notConfigured')YT.server=false;
  if(!r.ok){const e=new Error('HTTP '+r.status);e.status=r.status;const er=j&&j.error&&j.error.errors&&j.error.errors[0];e.reason=er&&er.reason||'';throw e}
  return j||{}}
const ytWhy=e=>/quotaExceeded|dailyLimitExceeded|rateLimitExceeded/.test(e.reason||'')?'quota':'net';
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
  if(TR[id]?.curated)return id;
  AR[rid]=Object.assign(AR[rid]||{},{id:rid,name:artist,bio:'',img:'',imgS:'',remote:true,yt:true});
  const big=https((th.maxres||th.medium||th.high||th.default||{}).url),small=https((th.medium||th.high||th.default||{}).url);
  AL[aid]={id:aid,title,artist:rid,year:String(sn.publishedAt||'').slice(0,4),genre:'YouTube',tracks:[id],img:big||small,imgS:small||big,remote:true,single:true,yt:true};
  const old=TR[id];
  TR[id]={id,vid:v.id,title,album:aid,artist:rid,no:1,duration:d,genre:'',moods:[],remote:true,yt:true,link:'https://www.youtube.com/watch?v='+v.id,
    peaks:old&&old.peaks?old.peaks:new Array(120).fill(.28),lyrics:old?old.lyrics:undefined,plain:old?old.plain:false,lyrMiss:old?old.lyrMiss:false};
  return id}
const YT_PARTS='snippet,contentDetails,status';
function ytChart(){
  const k=YT.region;let s=YT.chart[k];
  if(!s){s=YT.chart[k]={st:'load',ids:[]};
    yt('videos',{part:YT_PARTS,chart:'mostPopular',videoCategoryId:'10',regionCode:k,maxResults:'40'})
      .then(d=>{s.ids=(d.items||[]).map(ingestYt).filter(Boolean).slice(0,25);s.st='ok'})
      .catch(e=>{s.st='err';s.err=ytWhy(e)}).finally(()=>{if(onHash('#beranda')||onHash('#populer')||onHash('#radio'))rerender()})}
  return s}
const ytErr=(why,what,id='')=>`<div class="state">
  <h3>${why==='quota'?'Batas harian YouTube tercapai':'YouTube belum bisa dihubungi'}</h3>
  <button class="btn" data-act="ytretry" data-what="${what}" data-id="${esc(id)}">Coba lagi</button></div>`;
function ytHome(){
  if(!ytAvailable())return '';
  const state=ytChart();
  if(state.st==='err')return ytErr(state.err,'chart');
  const ids=state.ids;
  const key='chart-'+YT.region;
  const expanded=location.hash==='#populer';
  const regions=YT_REGIONS.map(r=>`<option value="${r.id}" ${r.id===YT.region?'selected':''}>${r.l}</option>`).join('');
  const heading=`<div class="sec-h chart-head"><h2>Populer di YouTube</h2>
    <select id="region" aria-label="Negara tangga lagu">${regions}</select>
    ${expanded?bigPlay(ids,key,'Putar semua'):'<a href="#populer">Lihat semua</a>'}</div>`;
  let body='';
  if(state.st==='load')body='<div class="skel chart-loading"></div>';
  else if(!ids.length)body='<p>Belum ada lagu untuk negara ini.</p>';
  else if(expanded)body=rows(ids,{key,head:true});
  else body=`<div class="chart-grid" data-ctx="${ids.join(',')}">${ids.slice(0,6).map((id,i)=>{
    const track=TR[id];
    return `<button class="chart-song" data-act="chartplay" data-id="${id}" data-key="${key}" aria-label="Putar ${esc(track.title)}">
      ${img(track.album,'',96)}<span class="rank">${i+1}</span>
      <span class="song-meta"><b>${esc(track.title)}</b><small>${esc(AR[track.artist].name)}</small></span>
      <svg aria-hidden="true"><use href="#i-play"/></svg></button>`;
  }).join('')}</div>`;
  return `<section class="sec charts">${heading}${body}</section>`;
}
view.addEventListener('change',event=>{
  if(event.target.id!=='region')return;
  YT.region=event.target.value;
  store.set('ytRegion',YT.region);
  YT.search=Object.create(null);
  rerender();
});
let ytPend=null,ytTm=null;
function ytSearch(q){
  q=q.trim();if(q.length<2||q.length>100||!ytAvailable())return null;const k=q.toLowerCase();let s=YT.search[k];
  if(!s){if(ytPend&&ytPend!==k&&YT.search[ytPend]&&YT.search[ytPend].st==='wait')delete YT.search[ytPend];
    s=YT.search[k]={st:'wait',ids:[]};ytPend=k;clearTimeout(ytTm);
    ytTm=setTimeout(()=>{ytPend=null;s.st='load';
      yt('search',{part:'id',type:'video',videoCategoryId:'10',videoEmbeddable:'true',videoSyndicated:'true',maxResults:'15',regionCode:YT.region,q})
        .then(d=>{const ids=(d.items||[]).map(x=>x&&x.id&&x.id.videoId).filter(okVid);return ids.length?yt('videos',{part:YT_PARTS,id:ids.join(',')}):{items:[]}})
        .then(d=>{s.ids=(d.items||[]).map(ingestYt).filter(Boolean).slice(0,12);s.st='ok'})
        .catch(e=>{s.st='err';s.err=ytWhy(e)}).finally(()=>{if(onHash('#cari')&&S.query.trim().toLowerCase()===k)rerender()})},700)}
  return s}
function ytSearchBlock(s){
  const h='<div class="sec-h"><h2>Lagu di YouTube</h2></div>';
  if(!s)return !ytAvailable()&&S.query.trim().length>=2?`<section class="sec">${h}<p class="small">Pencarian YouTube belum tersedia. Tempel tautan video di kolom pencarian.</p></section>`:'';
  if(s.st==='wait'||s.st==='load')return `<section class="sec">${h}${skelRows(4)}</section>`;
  if(s.st==='err')return `<section class="sec">${h}${ytErr(s.err,'search',S.query.trim().toLowerCase())}</section>`;
  if(!s.ids.length)return `<section class="sec">${h}<p class="small">Tidak ada lagu YouTube yang cocok.</p></section>`;
  return `<section class="sec">${h}${rows(s.ids,{key:'yt-search',head:true})}</section>`}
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
  if(st.st==='err')return ytErr(st.err,'single',vid);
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
function parseLRC(s){const out=[];for(const line of String(s).split(/\r?\n/)){const ts=[...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];const text=line.replace(/\[[^\]]*\]/g,'').trim();
  for(const m of ts)out.push({t:+m[1]*60+parseFloat(m[2].replace(':','.')),text:text||'♪'})}return out.sort((a,b)=>a.t-b.t)}
async function loadLyrics(t){
  if(!t||(!t.remote&&!t.matched)||t.lyrics!==undefined||t.lyrLoading)return;t.lyrLoading=true;
  try{const r=await fetch('https://lrclib.net/api/search?'+new URLSearchParams({track_name:t.title,artist_name:AR[t.artist].name}));if(!r.ok)throw new Error(r.status);
    const list=(await r.json()||[]).filter(x=>x&&(!x.duration||!t.duration||Math.abs(x.duration-t.duration)<=(t.yt?25:4)));
    const pick=list.find(x=>x.syncedLyrics)||list.find(x=>x.plainLyrics)||list.find(x=>x.instrumental);
    if(!pick){t.lyrics=null;t.lyrMiss=true}
    else if(pick.syncedLyrics){t.lyrics=parseLRC(pick.syncedLyrics);t.plain=false;if(!t.lyrics.length){t.lyrics=null;t.lyrMiss=true}}
    else if(pick.plainLyrics){t.lyrics=String(pick.plainLyrics).split(/\r?\n/).filter(x=>x.trim()).map(text=>({text}));t.plain=true}
    else t.lyrics=null}
  catch(e){t.lyrics=null;t.lyrErr=true}
  finally{t.lyrLoading=false}
  if(cur()===t)refreshLyrics()}
function refreshLyrics(){const t=cur();$('#paneL').innerHTML=lyricsHTML(t,false);const bl=$('#bigLyr');if(bl)bl.innerHTML=lyricsHTML(t,true);lastLyr=-1;syncLyrics(true)}
let srT;
function saveRemote(){const ids=new Set([...S.liked,...S.playlists.flatMap(p=>p.tracks),...S.history,...S.queue].filter(id=>id.startsWith('yt-')&&TR[id]&&!TR[id].curated));
  store.set('remote',[...ids].slice(0,400).map(id=>{const t=TR[id];return {t:{...t,lyrics:undefined,lyrLoading:undefined,lyrErr:undefined,peaks:t.peaks.map(v=>Math.round(v*100)/100)},a:AL[t.album],r:AR[t.artist]}}))}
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
      TR[track.id]=track;
      album.tracks.push(track.id);
      C.tracks.push(track);
    }
  }
}

function buildAudioCatalog(){
  const artist={id:'alun',name:'Alun'};
  AR.alun=artist;
  const tracks=[];
  const albums=[
    ['Senja di Kota','senja',['senja-malioboro','lampu-kota','tol-tengah-malam','pulang']],
    ['Teras Sore','teras-sore',['embun-pagi','kopi-kedua','hujan-desember']],
    ['Getar Lantai','getar-lantai',['lantai-dansa','pelog-senja','detak-8bit']]
  ].map(([title,photo,ids])=>{
    const id='alun-'+photo;
    const img='art/'+photo+'.jpg';
    AL[id]={id,title,artist:'alun',img,banner:img,tracks:ids};
    ids.forEach((key,index)=>{
      const title=key.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
      const duration=audioDurations[key];
      TR[key]={id:key,album:id,artist:'alun',title,no:index+1,duration,src:'audio/'+key+'.mp3',peaks:new Array(120).fill(.25)};
      tracks.push(TR[key]);
    });
    return AL[id];
  });
  return {tracks,albums,artists:[artist]};
}
function changeSource(useVideo){
  if(videoMode===useVideo)return;
  audio.pause();
  audio.src='';
  videoMode=useVideo;
  store.set('videoMode',useVideo);
  C=videoMode?videoCatalog:audioCatalog;
  featuredIndex=0;
  S.queue=C.albums[0].tracks.slice();
  S.base=S.queue.slice();
  S.qi=0;
  S.ctxKey='album-'+C.albums[0].id;
  S.resumeAt=0;
  $('#seek').value=0;
  $('#tCur').textContent='0:00';
  setLoading(false);
  closeDrawer();
  renderNow();updatePlay();saveSession();route();
}
function sourceChoice(){
  return `<div class="sources" role="group" aria-label="Sumber musik">
    <button data-act="audioSource" aria-pressed="${!videoMode}">Audio</button>
    <button data-act="videoSource" aria-pressed="${videoMode}">YouTube</button>
  </div>`;
}
const audioDurations={"detak-8bit": 71, "embun-pagi": 114, "hujan-desember": 109, "kopi-kedua": 93, "lampu-kota": 79, "lantai-dansa": 81, "pelog-senja": 93, "pulang": 76, "senja-malioboro": 100, "tol-tengah-malam": 81};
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
  const recent=S.history.filter(playable).slice(0,5);
  if(!videoMode){
    const files=localIds();
    return `<div class="home-head"><h1 class="hello">Hai, ${esc(profile.name)}</h1>${sourceChoice()}</div>`
      +featuredAlbum()+mixShelf()+
      `<section class="sec"><div class="sec-h"><h2><a href="#lokal">Musik lokal</a></h2><button class="mix" data-act="chooseFiles">${icon('plus')} Tambah lagu</button></div>
      ${files.length?rows(files.slice(-5).reverse(),{key:'files'}):'<p class="small">Tambahkan lagu dari perangkat untuk memutarnya di Alun.</p>'}</section>`
      +albumShelf(C.albums)+`<section class="sec"><h2>Instrumental Alun</h2>${rows(C.tracks.map(t=>t.id),{key:'instrumentals'})}</section>`;
  }
  return `<div class="home-head"><h1 class="hello">Hai, ${esc(profile.name)}</h1>${sourceChoice()}</div>`+featuredAlbum()+mixShelf()+ytHome()+albumShelf(C.albums)+videoShelf()+(recent.length?
    `<section class="sec"><div class="sec-h"><h2>Putar lagi</h2><a href="#riwayat">Riwayat</a></div>${rows(recent,{key:'recent'})}</section>`:'');
}
const card=a=>`<a class="card" href="#album-${esc(a.id)}"><div class="art">${img(a.id,'',184)}</div><b>${esc(a.title)}</b><span>${esc(AR[a.artist].name)}${a.year?' · '+a.year:''}</span></a>`;
function header({art,round,type,title,meta,acts,wave}){
  return `<div class="phead"><div class="art${round?' round':''}">${art}</div><div><span class="type">${type}</span><h1>${esc(title)}</h1><p class="meta">${meta}</p></div></div>
  ${wave?`<div class="album-wave" aria-hidden="true">${wave}</div>`:''}<div class="pacts">${acts}</div>`}
const total=ids=>ids.reduce((s,id)=>s+(TR[id]?TR[id].duration:0),0);
function vAlbum(id){
  if(TR[id]?.local)return localView();
  const a=AL[id];if(!a)return id.startsWith('yts-')?vYtSingle(id.slice(4)):notFound('Album');const ids=a.tracks,ar=AR[a.artist];
  const t0=TR[ids[0]];
  return header({art:img(a.id,'',220),type:a.single?'Video · YouTube':'Pilihan album',title:a.title,
    meta:`<a href="#artis-${esc(ar.id)}">${esc(ar.name)}</a>${a.year?' · '+esc(a.year):''} · ${ids.length} lagu, ${fmtLong(total(ids))}${a.remote&&t0.link?` · <a href="${esc(t0.link)}" target="_blank" rel="noopener">Buka di ${srcName(a)}</a>`:''}`,

    acts:bigPlay(ids,'album-'+id,'Putar '+a.title)+`<button class="ibtn" data-act="shufctx" data-ctx="${esc(ids.join(','))}" data-key="album-${esc(id)}" aria-label="Putar acak album ini"><svg aria-hidden="true"><use href="#i-shuffle"/></svg></button>`})
    +rows(ids,{head:true,albumNo:true,key:'album-'+id})}
function vArtist(id){
  if(id==='device')return localView();

  if(id.startsWith('yta-'))return vYtArtist(id);
  const ar=AR[id];if(!ar)return notFound('Artis');
  const source=id==='alun'?audioCatalog:videoCatalog;
  const als=source.albums.filter(a=>a.artist===id),ids=source.tracks.filter(t=>t.artist===id).map(t=>t.id);
  return header({art:img(als[0].id,'',220),round:true,type:'Artis',title:ar.name,meta:`${ids.length} lagu pilihan`,
    acts:bigPlay(ids,'artist-'+id,'Putar semua lagu '+ar.name)})
    +`<section class="sec"><div class="sec-h"><h2>Lagu</h2></div>${rows(ids,{key:'artist-'+id})}</section>
    <section class="sec"><div class="sec-h"><h2>Album</h2></div><div class="scroller">${als.map(card).join('')}</div></section>`}
function vPlaylist(id){
  const p=S.playlists.find(x=>x.id===id);if(!p)return notFound('Playlist');const ids=p.tracks.filter(t=>TR[t]);
  return header({art:ids.length?img(TR[ids[0]].album,'',220):'<svg aria-hidden="true"><use href="#i-list"/></svg>',type:'Playlist',title:p.name,
    meta:ids.length?`${ids.length} lagu, ${fmtLong(total(ids))}`:'Belum ada lagu',
    acts:bigPlay(ids,'pl-'+id,'Putar playlist '+p.name)+`<button class="ibtn" data-act="shufctx" data-ctx="${esc(ids.join(','))}" data-key="pl-${esc(id)}" aria-label="Putar acak playlist ini" ${ids.length?'':'disabled'}><svg aria-hidden="true"><use href="#i-shuffle"/></svg></button>
      ${ids.length>1?`<button class="btn" data-act="sortPlaylist" data-pl="${esc(id)}" aria-label="Urutkan playlist berdasarkan judul">A–Z</button>`:''}
      <button class="ibtn" data-act="renpl" data-pl="${esc(id)}" aria-label="Ganti nama playlist"><svg aria-hidden="true"><use href="#i-edit"/></svg></button>
      <button class="ibtn" data-act="delpl" data-pl="${esc(id)}" aria-label="Hapus playlist"><svg aria-hidden="true"><use href="#i-trash"/></svg></button>`})
    +(ids.length?rows(ids,{head:true,pl:id,key:'pl-'+id}):`<div class="state"><h3>Playlist ini masih kosong</h3><p>Cari lagu, lalu tekan tombol tambah ke playlist di baris lagunya.</p><a class="btn" href="#cari">Cari lagu</a></div>`)}
function vLiked(){
  const ids=[...S.liked].filter(id=>TR[id]);
  return header({art:'<svg aria-hidden="true" style="color:var(--hot)"><use href="#i-heart"/></svg>',type:'Koleksi',title:'Lagu disukai',meta:ids.length?`${ids.length} lagu, ${fmtLong(total(ids))}`:'Belum ada lagu',
    acts:bigPlay(ids,'liked','Putar lagu disukai')})
    +(ids.length?rows(ids,{head:true,key:'liked'}):`<div class="state"><h3>Belum ada lagu yang kamu sukai</h3><p>Tekan ikon hati di lagu mana pun, nanti semuanya terkumpul di sini.</p><a class="btn" href="#beranda">Kembali ke beranda</a></div>`)}
function vCollection(){
  return `<div class="library-links">
    <a href="#lokal">${icon('lib')} Musik lokal <small>${localIds().length} lagu</small></a>
    <button data-act="importList">${icon('list')} Impor playlist YouTube</button>
    <a href="#riwayat">${icon('history')} Riwayat <small>${S.history.length} lagu</small></a>
    <a href="#pengaturan">${icon('settings')} Pengaturan <small>Cadangan</small></a>
  </div><div class="sec-h"><h2>Playlist</h2><button class="mix" data-act="newpl">${icon('plus')} Buat playlist</button></div><div class="coll">
  <a class="liked-card" href="#suka"><svg aria-hidden="true"><use href="#i-heart"/></svg><b>Lagu disukai</b><span>${S.liked.size} lagu</span></a>
  ${S.playlists.map(p=>{const f=p.tracks.find(t=>TR[t]);return `<a class="card" href="#daftar-${esc(p.id)}"><div class="art" style="display:grid;place-items:center">${f?img(TR[f].album,'',184):'<svg aria-hidden="true" style="width:40px;height:40px;color:var(--muted)"><use href="#i-list"/></svg>'}</div><b>${esc(p.name)}</b><span>${p.tracks.length} lagu</span></a>`}).join('')}
  </div>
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
function vSearch(){
  const linkId=videoMode&&youtubeLinkId(S.query);
  if(linkId){
    const id=ingestYtLink(linkId);
    return `<h1 style="margin:6px 0 20px">Tautan YouTube</h1>
      <section class="sec">${rows([id],{key:'yt-link',head:true})}</section>`;
  }
  const query=S.query.trim().toLowerCase();
  if(!videoMode){
    const matches=[...localIds(),...C.tracks.map(t=>t.id)].filter(id=>
      [TR[id].title,AR[TR[id].artist].name,AL[TR[id].album].title].some(text=>text.toLowerCase().includes(query)));
    return `<section class="sec"><div class="sec-h"><h2>Audio</h2><button class="mix" data-act="chooseFiles">${icon('plus')} Tambah lagu</button></div>
      ${rows(matches,{key:'audio-search'})||'<p>Belum ada audio yang cocok. Tambahkan file lagu atau pilih YouTube untuk mencari video.</p>'}</section>`;
  }
  if(!query)return `<div class="sec-h"><h2>Cari berdasarkan artis</h2></div>
    <div class="moods">${C.artists.map(a=>`<button class="chip" data-act="q" data-q="${esc(a.name)}">${esc(a.name)}</button>`).join('')}</div>${albumShelf(C.albums)}`;
  const albums=C.albums.filter(a=>[a.title,AR[a.artist].name].some(x=>x.toLowerCase().includes(query)));
  const tracks=[...C.tracks,...localIds().map(id=>TR[id])].filter(t=>t.title.toLowerCase().includes(query)).map(t=>t.id);
  const search=ytSearch(S.query);
  const local=tracks.filter(id=>!search?.ids.includes(id));
  return `${albumShelf(albums)}${local.length?rows(local,{key:'matches'}):''}${ytSearchBlock(search)}`;
}
function lyricsHTML(t,big){
  if(t?.local&&!t.matched)return '<p class="lyr-note">Lirik tidak tersedia untuk berkas lokal.</p>';
  if(!t)return `<p class="lyr-note">Putar lagu untuk melihat liriknya di sini.</p>`;
  if(t.remote||t.matched){
    if(t.lyrics===undefined)return `<p class="lyr-note">Mencari lirik ${esc(t.title)}…</p>`;
    if(!t.lyrics)return `<div class="instr"><b>${t.lyrErr?'Lirik gagal dimuat':t.lyrMiss?'Lirik belum tersedia':'Lagu instrumental'}</b><p class="lyr-note" style="margin:0">${t.lyrErr?'LRCLIB tidak bisa dihubungi saat ini.':t.lyrMiss?`Lirik ${esc(t.title)} belum ada di LRCLIB, basis data lirik terbuka.`:`LRCLIB mencatat ${esc(t.title)} sebagai lagu tanpa lirik.`}</p></div>`;
    if(t.plain)return `<div class="lyrics plain">${t.lyrics.map(l=>`<p>${esc(l.text)}</p>`).join('')}</div><p class="lyr-note">Lirik ini tanpa penanda waktu, jadi tidak berjalan mengikuti lagu. Sumber: LRCLIB.</p>`;
    return `<div class="lyrics">${t.lyrics.map((l,i)=>`<button data-act="seek" data-t="${l.t}" data-i="${i}">${esc(l.text)}</button>`).join('')}</div><p class="lyr-note">${big?'Ketuk baris lirik untuk lompat ke bagian itu. ':''}Sumber lirik: LRCLIB.</p>`}
  if(t.src)return '<p class="lyr-note">Instrumental · Tanpa vokal</p>';
  if(!t.lyrics)return `<div class="instr"><b>Lagu instrumental</b><p class="lyr-note" style="margin:0">${esc(t.title)} tidak punya lirik. ${big?'Visualizer di sebelah kiri mengikuti suaranya.':'Buka tampilan penuh untuk melihat visualizer.'}</p></div>`;
  return `<div class="lyrics">${t.lyrics.map((l,i)=>`<button data-act="seek" data-t="${l.t}" data-i="${i}">${esc(l.text)}</button>`).join('')}</div>${big?'<p class="lyr-note">Ketuk baris lirik untuk lompat ke bagian itu.</p>':''}`}
function vNow(){
  const t=cur();
  if(!t)return `<div class="state"><h3>Belum ada lagu yang diputar</h3><p>Pilih lagu di beranda untuk mulai mendengarkan.</p><a class="btn" href="#beranda">Ke beranda</a></div>`;
  const a=AL[t.album];
  return `<div class="npv"><div class="npv-art"><div class="cov">${img(a.id,'',440)}</div><div><span class="small">${esc(a.title)}</span><h1>${esc(t.title)}</h1><a class="by" href="#artis-${esc(t.artist)}">${esc(AR[t.artist].name)}</a>${t.remote&&t.link?`<a class="src" href="${esc(t.link)}" target="_blank" rel="noopener">Diputar dari ${srcName(t)}</a>`:''}</div>
  <div class="track-tools">
    <button class="btn" data-act="currentPlaylist">${icon('list')} Playlist</button>
    <button class="ibtn heart" data-act="like" data-like="${esc(t.id)}" aria-pressed="${S.liked.has(t.id)}" aria-label="Sukai lagu ini">${icon('heart')}</button>
    <button class="ibtn" data-act="playback" aria-label="Equalizer dan timer">${icon('eq')}</button>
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
function videoShelf(){
  const ids=C.albums.map(a=>a.tracks[0]);
  return `<section class="sec"><div class="sec-h"><h2>Video musik</h2></div>
    <div class="video-strip" data-ctx="${ids.join(',')}">${ids.map(id=>{
      const t=TR[id];
      return `<button data-act="chartplay" data-id="${id}" data-key="videos">
        <img loading="lazy" alt="" src="https://i.ytimg.com/vi/${t.vid}/mqdefault.jpg">
        <b>${esc(t.title)}</b><small>${esc(AR[t.artist].name)} · ${fmt(t.duration)}</small></button>`;
    }).join('')}</div></section>`;
}
function exploreView(){
  if(!videoMode)return '<h2>Suasana & aktivitas</h2><div class="mood-grid">'+moods.map(moodTile).join('')+'</div>'+albumShelf(C.albums);
  const genres=['Pop Indonesia','Indie Indonesia','R&B','K-pop','Jazz','Rock','Dangdut','Hip-hop','Elektronik','Akustik'];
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
  if(!videoMode)return '<h2>Radio Alun</h2><div class="stations">'+
    station('Semua audio',[...localIds(),...C.tracks.map(t=>t.id)],'art/kota-tanpa-tidur.jpg','audio','Musik lokal dan instrumental')+
    C.albums.map(a=>station(a.title,a.tracks,a.img,a.id,'Putar acak')).join('')+'</div>';
  const picks=[...new Set([...S.liked,...S.history])].filter(id=>TR[id]);
  const artists=new Set(picks.map(id=>TR[id].artist));
  const related=C.tracks.filter(t=>artists.has(t.artist)).map(t=>t.id);
  const all=C.tracks.map(t=>t.id);
  const custom=[...new Set([...picks,...related,...all])].slice(0,Math.max(10,picks.length));
  const chart=ytAvailable()?ytChart().ids:[];
  return `<div class="sec-h"><h2>Stasiun pilihan</h2></div><div class="stations">
    ${station(picks.length?'Radio kamu':'Radio Alun',picks.length?custom:all,'art/kota-tanpa-tidur.jpg','personal',picks.length?'Dari favorit dan riwayatmu':'Pilihan lintas artis')}
    ${chart.length?station('Populer · '+YT.region,chart,'art/getar-lantai.jpg','chart','Dari tangga lagu YouTube'):''}
    ${station('Suara Indonesia',C.tracks.filter(t=>['tulus','hindia'].includes(t.artist)).map(t=>t.id),'art/senja.jpg','indo','Tulus dan Hindia')}
    </div><section class="sec"><div class="sec-h"><h2>Radio artis</h2></div><div class="stations">
    ${C.albums.map(a=>station(AR[a.artist].name,a.tracks,a.banner,a.id,a.tracks.length+' lagu · putar acak')).join('')}</div></section>`;
}

let rememberHistory=store.get('remember',true);
function settingsView(){
  return `<div class="preferences">
    <input class="field" id="findSetting" type="search" placeholder="Cari pengaturan" aria-label="Cari pengaturan">
    <section><h2>Akun di perangkat ini</h2>
      <p class="account-name">${esc(profile.name)} · ${profile.id==='guest'?'Tamu':'Akun lokal'}</p>
      <button data-act="logout">${icon('back')} ${profile.id==='guest'?'Ganti nama atau masuk':'Keluar'}</button>
    </section>
    <section><h2>Pengalaman mendengarkan</h2>
      <button data-act="playback">${icon('play')} Equalizer, kecepatan dan timer <small>${S.speed}×</small></button>
      <label>${icon('chart')} Negara tangga lagu<select id="region" aria-label="Negara tangga lagu">${YT_REGIONS.map(r=>`<option value="${r.id}" ${r.id===YT.region?'selected':''}>${r.l}</option>`).join('')}</select></label>
      <label>${icon('moon')} Tema<select id="themeChoice">${Object.entries(themes).map(([key,label])=>`<option value="${key}" ${key===S.theme?'selected':''}>${label}</option>`).join('')}</select></label>
      <label>${icon('history')} Simpan riwayat<input id="remember" type="checkbox" ${rememberHistory?'checked':''}></label>
      <button data-act="clearHistory" ${S.history.length?'':'disabled'}>${icon('trash')} Kosongkan riwayat <small>${S.history.length} lagu</small></button>
    </section>
    <section><h2>Koleksi dan penyimpanan</h2>
      <a href="#lokal">${icon('lib')} Musik lokal <small>${localIds().length} lagu</small></a>
      <button data-act="backup">${icon('list')} Ekspor playlist dan favorit</button>
      <button data-act="restore">${icon('plus')} Impor cadangan Alun</button>
      <p class="small">Cadangan JSON berisi daftar lagu. Berkas audio lokal tersimpan di browser ini.</p>
    </section><p hidden id="noSettings">Pengaturan tidak ditemukan.</p></div>`;
}
view.addEventListener('input',event=>{
  const field=event.target;
  if(field.id==='themeChoice')toggleTheme(field.value);
  if(field.id==='remember'){
    rememberHistory=field.checked;
    store.set('remember',rememberHistory);
  }
  if(field.id!=='findSetting')return;
  const query=field.value.trim().toLowerCase();
  let found=false;
  for(const section of $$('.preferences section')){
    const items=[...section.querySelectorAll('button,a,label')];
    for(const item of items)item.hidden=!item.textContent.toLowerCase().includes(query);
    section.hidden=items.every(item=>item.hidden);
    found ||= !section.hidden;
  }
  $('#noSettings').hidden=found;
});
$('#importPlaylist').onsubmit=async event=>{
  event.preventDefault();
  const submit=event.target.querySelector('button[type=submit]');
  const status=$('#importStatus');
  const url=new URL($('#listUrl').value);
  const playlistId=url.searchParams.get('list');
  const name=$('#listName').value.trim();
  if(!name||!['www.youtube.com','youtube.com','music.youtube.com','m.youtube.com','youtu.be'].includes(url.hostname)||!/^PL[\w-]{8,64}$/.test(playlistId)){
    status.textContent='Isi nama dan tautan playlist YouTube publik dengan ID berawalan PL.';
    return;
  }
  submit.disabled=true;
  status.textContent='Memuat playlist…';
  try{
    const {items}=await yt('playlistItems',{playlistId});
    if(!$('#importDialog').open)return;
    const ids=[...new Set(items.map(item=>item.snippet?.resourceId?.videoId).filter(okVid))];
    const missing=ids.filter(id=>!TR['yt-'+id]?.duration);
    if(missing.length){
      const videos=await yt('videos',{id:missing.join(',')});
      if(!$('#importDialog').open)return;
      videos.items.forEach(ingestYt);
    }
    const tracks=ids.map(id=>'yt-'+id).filter(id=>TR[id]?.duration);
    if(!tracks.length)throw Error();
    const playlist={id:crypto.randomUUID(),name,tracks};
    S.playlists.push(playlist);
    save();saveRemote();renderSide();
    $('#importDialog').close();
    event.target.reset();
    status.textContent='';
    location.hash='daftar-'+playlist.id;
    toast(tracks.length+' video diimpor');
  }catch{status.textContent='Playlist belum bisa diimpor. Periksa tautan dan akses publiknya.'}
  finally{submit.disabled=false}
};
function exportLibrary(){
  const ids=new Set([...S.liked,...S.playlists.flatMap(p=>p.tracks)]);
  const videos=[...ids].map(id=>TR[id]).filter(t=>t?.yt&&!t.curated)
    .map(t=>({vid:t.vid,title:t.title,artist:AR[t.artist].name,duration:t.duration}));
  const data={format:'alun-1',liked:[...S.liked],playlists:S.playlists,videos};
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
    save();saveRemote();renderSide();location.hash='koleksi';
    toast(missing.size?`${missing.size} lagu tidak tersedia di perangkat ini`:'Koleksi berhasil digabungkan');
  }catch{toast('Cadangan Alun tidak dapat dibaca')}
};

const localIds=()=>Object.keys(TR).filter(id=>TR[id].local);
let musicDB;
function musicTransaction(action){
  return new Promise((resolve,reject)=>{
    const tx=musicDB.transaction('tracks',action?'readwrite':'readonly');
    const tracks=tx.objectStore('tracks');
    const request=action?action(tracks):tracks.getAll();
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  });
}
function registerMusic({id,title,file,duration}){
  const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]/g,'');
  const match=videoCatalog.tracks.find(track=>{
    const artist=AR[track.artist].name;
    return [artist+track.title,track.title+artist].some(label=>normalize(label)===normalize(title));
  });
  if(match){
    AL[id]={...AL[match.album],id,tracks:[id]};
    TR[id]={id,title:match.title,duration,local:true,matched:true,album:id,artist:match.artist,src:URL.createObjectURL(file),peaks:new Array(120).fill(.2)};
    return;
  }
  AR.device={id:'device',name:'Musik lokal'};
  AL[id]={id,title:'Musik lokal',artist:'device',img:'art/teras-sore.jpg',tracks:[id]};
  TR[id]={id,title,duration,local:true,album:id,artist:'device',src:URL.createObjectURL(file),peaks:new Array(120).fill(.2)};
}
async function restoreMusic(){
  try{
    musicDB=await new Promise((resolve,reject)=>{
      const request=indexedDB.open(profile.id==='guest'?'alun-music':'alun-music-'+profile.id,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('tracks',{keyPath:'id'});
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    (await musicTransaction()).forEach(registerMusic);
  }catch{musicDB=null}
}
async function removeLocal(id){
  const track=TR[id];
  if(!track?.local||!confirm('Hapus salinan '+track.title+' dari Alun dan playlist di browser ini?'))return;
  try{
    if(musicDB)await musicTransaction(store=>store.delete(id));
  }catch{toast('Salinan belum bisa dihapus');return}
  const wasCurrent=cur()?.id===id;
  const keep=item=>item!==id;
  S.qi=S.queue.slice(0,S.qi).filter(keep).length;
  S.queue=S.queue.filter(keep);
  S.base=S.base.filter(keep);
  S.history=S.history.filter(keep);
  S.liked.delete(id);
  for(const playlist of S.playlists)playlist.tracks=playlist.tracks.filter(keep);
  if(wasCurrent){
    audio.pause();
    el.removeAttribute('src');
    el.load();
    S.resumeAt=0;
    if(!S.queue.length){
      S.queue=C.albums[0].tracks.slice();
      S.base=S.queue.slice();
    }
    S.qi=Math.min(S.qi,S.queue.length-1);
    S.ctxKey='';
  }
  URL.revokeObjectURL(track.src);
  delete TR[id];
  delete AL[id];
  save();saveSession();renderSide();renderNow();rerender();
}
function localView(){
  const ids=localIds();
  return `<div class="sec-h"><h2>Di perangkat ini</h2><button class="btn acc" data-act="chooseFiles">${icon('plus')} Tambah</button></div>
    <p class="small">Gunakan nama file “Artis - Judul” agar Alun dapat mencocokkan sampul dan lirik dengan katalog. ${musicDB?'Alun menyimpan salinannya di browser ini.':'Penyimpanan lokal tidak tersedia. File hanya aktif selama tab ini terbuka.'}</p>
    ${ids.length?bigPlay(ids,'local','Putar musik lokal')+rows(ids,{key:'local'})+
    `<details><summary>Kelola penyimpanan</summary>${ids.map(id=>`<button class="sbtn" data-act="removeLocal" data-track="${id}">${icon('trash')} Hapus ${esc(TR[id].title)}</button>`).join('')}</details>`:''}`;
}
function readDuration(file){
  return new Promise((resolve,reject)=>{
    const probe=new Audio();
    const url=URL.createObjectURL(file);
    const timer=setTimeout(()=>finish(false),10000);
    function finish(ok){
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      if(ok&&Number.isFinite(probe.duration))resolve(probe.duration);
      else reject(Error());
    }
    probe.onloadedmetadata=()=>finish(true);
    probe.onerror=()=>finish(false);
    probe.preload='metadata';
    probe.src=url;
  });
}
$('#musicFiles').onchange=async event=>{
  const files=[...event.target.files];
  event.target.value='';
  let added=0;
  for(const file of files){
    const id='local-'+hash(file.name+'-'+file.size+'-'+file.lastModified).toString(36);
    if(TR[id])continue;
    try{
      const record={file,id,title:file.name.replace(/\.[^.]+$/,''),duration:await readDuration(file)};
      if(musicDB)await musicTransaction(store=>store.put(record));
      registerMusic(record);
      added++;
    }catch{continue}
  }
  rerender();
  toast(`${added} lagu ditambahkan · ${files.length-added} dilewati`);
};


/* ---------- router ---------- */
let returnPage='beranda';
const mobilePlayer=matchMedia('(max-width:760px)');
function route(){
  const h=location.hash.slice(1)||'beranda';
  if(!C||!C.albums){return}
  let html,nav=h;
  if(h!=='putar')returnPage=h;
  document.body.dataset.page=h;
  document.body.classList.toggle('full-player',h==='putar'&&!!cur());
  if(h!=='putar'&&audio.mode==='yt'&&!audio.paused)audio.pause();
  const showingVideo=h==='putar'&&audio.mode==='yt';
  $('#ytWin').hidden=!showingVideo;
  document.body.classList.toggle('yt-on',showingVideo);
  if(h==='beranda')html=vHome();
  else if(h==='jelajah')html=exploreView();
  else if(h==='radio')html=radioView();
  else if(h==='pengaturan')html=settingsView();
  else if(h==='lokal'){html=localView();nav='koleksi'}
  else if(h.startsWith('mix-')){html=mixView(h.slice(4));nav='jelajah'}
  else if(h==='populer'&&!videoMode)html=sourceChoice()+albumShelf(C.albums);
  else if(h==='populer')html=ytHome()||'<p>Tangga lagu belum tersedia.</p>';
  else if(h==='cari')html=sourceChoice()+vSearch();
  else if(h==='riwayat')html=historyView();
  else if(h==='koleksi')html=vCollection();
  else if(h==='suka'){html=vLiked();nav='koleksi'}
  else if(h==='putar')html=vNow();
  else if(h.startsWith('album-'))html=vAlbum(h.slice(6));
  else if(h.startsWith('artis-'))html=vArtist(h.slice(6));
  else if(h.startsWith('daftar-'))html=vPlaylist(h.slice(7));

  else{html=vHome();nav='beranda'}
  $('#pageName').textContent=({jelajah:'Jelajah',radio:'Radio',pengaturan:'Pengaturan',beranda:'Beranda',populer:'Tangga lagu',cari:'Cari',riwayat:'Riwayat',koleksi:'Koleksi',putar:'Sedang diputar'})[nav]||'Alun';
  view.innerHTML=html;
  if(h==='lokal')$('#pageName').textContent='Musik lokal';
  if(h.startsWith('album-'))$('#pageName').textContent='Album';
  if(h.startsWith('artis-'))$('#pageName').textContent='Artis';
  if(h.startsWith('daftar-'))$('#pageName').textContent='Playlist';
  if(h==='cari'&&!S.query&&document.activeElement!==$('#qInput'))$('#qInput').focus();
  $$('[data-nav]').forEach(a=>a.dataset.nav===nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $$('#sidePl a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('#backBtn').hidden=h==='beranda';
  $('#bLyr').setAttribute('aria-pressed',h==='putar'&&!mobilePlayer.matches);
  if(h==='putar'){lastLyr=-1;syncLyrics(true)}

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
  $('#app').style.setProperty('--art','url('+JSON.stringify(cover(a.id))+')');
  $('#playingFrom').textContent=a.title||t.title;
  $('#lyricLine').textContent='Lihat lirik';
  $('#tDur').textContent=fmt(t.duration);$('#pImg').src=coverS(a.id);$('#pTitle').textContent=t.title;$('#pArtist').textContent=AR[t.artist].name;
  $('#pLike').setAttribute('aria-pressed',S.liked.has(t.id));$('#pLike').dataset.like=t.id;$('#pLike').setAttribute('aria-label','Sukai '+t.title);
  $('#npBody').innerHTML=`<button class="np-cov" data-act="gonow" aria-label="Buka tampilan penuh ${esc(t.title)}">${img(a.id,'',300)}</button>
  <div class="np-t" style="margin-top:12px"><div><b>${esc(t.title)}</b><a href="#artis-${esc(t.artist)}">${esc(AR[t.artist].name)}</a>${t.remote&&t.link?`<a class="src" href="${esc(t.link)}" target="_blank" rel="noopener">Buka di ${srcName(t)}</a>`:''}</div>
  <button class="ibtn sm heart" data-act="like" data-like="${esc(t.id)}" aria-pressed="${S.liked.has(t.id)}" aria-label="Sukai ${esc(t.title)}"><svg aria-hidden="true"><use href="#i-heart"/></svg></button></div>`;
  $('#paneL').innerHTML=lyricsHTML(t,false);lastLyr=-1;if(t.remote||t.matched)loadLyrics(t);
  drawWave();renderQueue();markRows();
  $('#tDur').textContent=fmt(t.duration);
  document.title=t.title+' · '+AR[t.artist].name+' · Alun';
  if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:AR[t.artist].name,album:a.title,...(a.img?{artwork:[{src:a.img,sizes:'480x480'}]}:{})})}catch(e){}}
}
let dragFrom=null;
function renderQueue(){
  const el=$('#paneQ'),t=cur();
  if(!t){el.innerHTML=`<p class="small">Antrean kosong.</p>`;return}
  const next=S.queue.slice(S.qi+1);
  const item=(id,i,isCur)=>{const x=TR[id];return `<li class="qi${isCur?' cur':''}" ${isCur?'':`draggable="true" data-qi="${i}"`}><button class="tp" data-act="${isCur?'gonow':'jump'}" data-qi="${i}" aria-label="${isCur?'Sedang diputar: ':'Putar '}${esc(x.title)}">${img(x.album,'',40)}<span><b>${esc(x.title)}</b><span>${esc(AR[x.artist].name)}</span></span></button>
   ${isCur?'':`<span class="qa"><button class="ibtn" data-act="qup" data-qi="${i}" aria-label="Naikkan ${esc(x.title)}" ${i===S.qi+1?'disabled':''}><svg aria-hidden="true"><use href="#i-up"/></svg></button><button class="ibtn" data-act="qdown" data-qi="${i}" aria-label="Turunkan ${esc(x.title)}" ${i===S.queue.length-1?'disabled':''}><svg aria-hidden="true"><use href="#i-down"/></svg></button><button class="ibtn" data-act="qrm" data-qi="${i}" aria-label="Hapus ${esc(x.title)} dari antrean"><svg aria-hidden="true"><use href="#i-x"/></svg></button></span>`}</li>`};
  el.innerHTML=`<ul class="tl">${item(t.id,S.qi,true)}</ul><div class="q-h"><span>Berikutnya · ${next.length} lagu${S.shuffle?' · acak':''}</span>${next.length?'<button data-act="qclear">Kosongkan</button>':''}</div>
  ${next.length?`<ul class="tl" id="qList">${next.map((id,k)=>item(id,S.qi+1+k,false)).join('')}</ul>`:`<p class="small">Tidak ada lagu berikutnya${S.repeat==='all'?', antrean akan diulang dari awal':''}. Tambahkan dari daftar lagu mana pun.</p>`}`;
}
function markRows(){const id=cur()?.id;$$('.tr').forEach(r=>r.classList.toggle('on',r.dataset.id===id));
  $$('[data-act=playctx]').forEach(b=>{const u=b.querySelector('use');if(u)u.setAttribute('href','#'+playIcon(b.dataset.key));
    if(b.closest('.feature-actions'))b.querySelector('span').textContent=playIcon(b.dataset.key)==='i-play'?'Putar':'Jeda'})}

/* ---------- audio graph ---------- */
const bands=[60,170,600,1800,5000,12000];
const presets={
  Datar:[0,0,0,0,0,0],
  Bas:[6,4,1,0,-1,0],
  Vokal:[-2,-1,2,4,2,0],
  Jernih:[-1,-1,0,2,3,4],
  Hangat:[3,2,1,0,-1,-2]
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
      applyEqualizer();
    }
    if(graph.context.state==='suspended')graph.context.resume().catch(()=>toast('Ketuk putar untuk mengaktifkan audio'));
  }catch{toast('Equalizer belum didukung oleh browser ini')}
}
function applyEqualizer(){
  if(!graph)return;
  const time=graph.context.currentTime;
  graph.filters.forEach((node,i)=>node.gain.setTargetAtTime(S.eq[i],time,.015));
  graph.gain.gain.setTargetAtTime(10**(-Math.max(0,...S.eq)/20),time,.015);
}
function renderEqualizer(){
  $('#eqNote').textContent=cur()?.src?'Aktif untuk audio · dB':'Pengaturan ini berlaku saat memutar musik lokal. Audio YouTube dikontrol pemutar YouTube.';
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

function setLoading(v){S.loading=v;$('#bPlay').classList.toggle('loading',v)}
async function loadIndex(i,auto=true,at=0){
  const id=S.queue[i];if(!playable(id))return;S.qi=i;const t=TR[id];
  setLoading(true);renderNow();updatePlay();
  audio.src=t.yt?'yt:'+t.vid:t.src;
  if(onHash('#putar'))route();
  audio.playbackRate=S.speed;audio.preservesPitch=true;
  if(at)audio.addEventListener('loadedmetadata',()=>{if(cur()?.id===id)audio.currentTime=at},{once:true});
  saveRemoteSoon();saveSession();
  if(auto){try{await audio.play()}catch(e){if(e.name!=='AbortError'){setLoading(false);toast('Browser menahan pemutaran otomatis. Tekan tombol putar.')}}}
  else setLoading(false);
}
function pushHistory(id){if(!rememberHistory)return;S.history=[id,...S.history.filter(x=>x!==id)].slice(0,20);save();if(location.hash==='#riwayat')rerender()}

/* ---------- queue ops ---------- */
const shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function playList(ids,startId,key,forceShuffle){
  ids=ids.filter(playable);
  if(!ids.length||(startId&&!playable(startId)))return toast('Lagu ini hanya tersedia di mode YouTube.',{label:'Beranda',fn:()=>location.hash='beranda'});
  if(forceShuffle&&!S.shuffle)setShuffle(true,true);
  S.base=ids.slice();S.ctxKey=key||'';
  const start=startId||(S.shuffle?ids[Math.floor(Math.random()*ids.length)]:ids[0]);
  S.queue=S.shuffle?[start,...shuffled(ids.filter((_,index)=>index!==ids.indexOf(start)))]:ids.slice();
  loadIndex(S.queue.indexOf(start));
}
function setShuffle(v,silent){
  S.shuffle=v;store.set('shuffle',v);const b=$('#bShuf');b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'Acak: nyala':'Acak: mati');
  const t=cur();
  if(t&&S.base.length){S.queue=v?[t.id,...shuffled(S.queue.filter((_,index)=>index!==S.qi))]:(S.base.includes(t.id)?S.base.slice():S.queue);S.qi=S.queue.indexOf(t.id);renderQueue();saveSession()}
  if(!silent)toast(v?'Acak menyala':'Acak dimatikan')}
function setRepeat(v){S.repeat=v;store.set('repeat',v);const b=$('#bRep');
  b.setAttribute('aria-pressed',v!=='off');b.setAttribute('aria-label',{off:'Ulangi: mati',all:'Ulangi: semua',one:'Ulangi: satu lagu'}[v]);$('#repUse').setAttribute('href',v==='one'?'#i-repeat1':'#i-repeat');renderQueue()}
function next(auto){
  if(!S.queue.length)return;
  if(auto&&S.repeat==='one'){audio.currentTime=0;audio.play();return}
  if(S.qi<S.queue.length-1)loadIndex(S.qi+1);
  else if(S.repeat==='all'||!auto)loadIndex(0,S.repeat==='all'||!auto);
  else{audio.currentTime=0;audio.pause()}}
function prev(){if(!S.queue.length)return;if(audio.currentTime>3||S.qi===0){audio.currentTime=0;if(audio.paused)togglePlay();return}loadIndex(S.qi-1)}
function togglePlay(){
  if(!cur()){if(C)playList(AL[C.albums[Math.floor(Date.now()/864e5)%C.albums.length].id].tracks,null,'album-'+C.albums[Math.floor(Date.now()/864e5)%C.albums.length].id);return}
  if(!audio.src){loadIndex(S.qi,true,S.resumeAt);S.resumeAt=0;return}
  if(audio.paused)audio.play().catch(e=>{if(e.name!=='AbortError')toast('Lagu belum bisa diputar. Coba lagi.')});else audio.pause()}
function commitQueueEdit(){
  S.base=S.queue.slice();
  renderQueue();
  saveSession();
  saveRemoteSoon();
}
function addQueue(id){if(!playable(id))return toast('Pilih mode YouTube untuk menambahkan video.');if(!S.queue.length){playList([id],id,'');return}S.queue.push(id);S.base.push(id);renderQueue();saveSession();saveRemoteSoon();toast(`${TR[id].title} masuk antrean`)}
function updatePlay(){const p=!audio.paused;$('#playUse').setAttribute('href',p?'#i-pause':'#i-play');$('#bPlay').setAttribute('aria-label',p?'Jeda':'Putar');document.body.classList.toggle('playing',p);markRows();
  if('mediaSession' in navigator)navigator.mediaSession.playbackState=p?'playing':'paused'}
function saveSession(){if(!cur())return;store.set('session',{queue:S.queue,base:S.base,qi:S.qi,key:S.ctxKey,t:audio.currentTime||S.resumeAt||0})}

/* ---------- likes & playlists ---------- */
function toggleLike(id){const on=!S.liked.has(id);on?S.liked.add(id):S.liked.delete(id);save();
  $$(`[data-like="${CSS.escape(id)}"]`).forEach(b=>b.setAttribute('aria-pressed',on));
  toast(on?`${TR[id].title} disukai`:`${TR[id].title} dihapus dari lagu disukai`);
  if(location.hash==='#suka'||location.hash==='#koleksi')rerender()}
function openPlDialog(editId){S.plEdit=editId||null;const d=$('#dlgPl');$('#dpT').textContent=editId?'Ganti nama playlist':'Playlist baru';
  $('#plSave').textContent=editId?'Simpan nama':'Simpan playlist';$('#plName').value=editId?S.playlists.find(p=>p.id===editId).name:'';$('#plErr').hidden=true;d.showModal();$('#plName').focus()}
function openAdd(id){S.pendingAdd=id;$('#addWhat').textContent=`Pilih playlist untuk ${TR[id].title}.`;
  $('#addList').innerHTML=S.playlists.length?S.playlists.map(p=>{const has=p.tracks.includes(id);return `<li><button data-addto="${esc(p.id)}" ${has?'disabled':''}><span>${esc(p.name)}</span><span class="small">${has?'Sudah ada':p.tracks.length+' lagu'}</span></button></li>`}).join(''):'<li><p class="small">Belum ada playlist. Buat dulu, lagunya langsung masuk.</p></li>';
  $('#dlgAdd').showModal()}

/* ---------- waveform & visuals ---------- */
const wc=$('#waveC');let seeking=false;
function sizeCanvas(c){const r=c.getBoundingClientRect(),d=devicePixelRatio||1;const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return [w,h,d]}
function drawWave(){
  const duration=audio.duration||cur()?.duration||0;
  const position=+$('#seek').value/1000;
  $('#seek').style.setProperty('--fill',position*100+'%');
  const remaining='−'+fmt(duration*(1-position));
  if($('#remaining').textContent!==remaining)$('#remaining').textContent=remaining;
  if(mobilePlayer.matches)return;
  const t=cur(),[W,H,d]=sizeCanvas(wc),g=wc.getContext('2d');g.clearRect(0,0,W,H);
  const peaks=t?t.peaks:new Array(120).fill(.15),dur=t?(audio.duration||t.duration):1;
  const p=t?Math.min(1,(seeking?(+$('#seek').value/1000*dur):audio.currentTime)/dur):0;
  const n=Math.min(peaks.length,Math.floor(W/(4*d))),bw=W/n,gap=Math.max(1,bw*.35);
  for(let i=0;i<n;i++){const v=peaks[Math.floor(i/n*peaks.length)],h=Math.max(2*d,v*H*.92);
    g.fillStyle=(i+.5)/n<=p?'#ff626f':'rgba(243,240,234,.32)';g.beginPath();g.roundRect?g.roundRect(i*bw,(H-h)/2,bw-gap,h,1.5*d):g.rect(i*bw,(H-h)/2,bw-gap,h);g.fill()}
}
function syncLyrics(force){
  const t=cur();if(!t||!t.lyrics||t.plain){
    if(force)$('#lyricLine').textContent=t?.src&&!t.local?'Instrumental':t?.lyrMiss||t?.local&&!t.matched?'Lirik belum tersedia':'Lihat lirik';
    return;
  }
  const ct=audio.currentTime;let i=0;
  for(let k=0;k<t.lyrics.length;k++)if(t.lyrics[k].t<=ct+.15)i=k;
  if(i===lastLyr&&!force)return;lastLyr=i;
  $('#lyricLine').textContent=t.lyrics[i]?.text||'Lihat lirik';
  for(const box of [$('#bigLyr'),$('#paneL')]){if(!box)continue;const bs=box.querySelectorAll('.lyrics button');
    bs.forEach((b,k)=>{b.classList.toggle('cur',k===i);b.classList.toggle('past',k<i)});
    const visible=box.id==='bigLyr'||(S.npTab==='l'&&box.offsetParent);
    if(visible&&bs[i]&&(force||!audio.paused)){
      const offset=bs[i].getBoundingClientRect().top-box.getBoundingClientRect().top;
      box.scrollTo({top:box.scrollTop+offset-box.clientHeight*.35,behavior:reduce?'auto':'smooth'});
    }
  }
}
function loop(){
  if(cur()&&!seeking){$('#tCur').textContent=fmt(audio.currentTime);$('#seek').value=audio.duration?Math.round(audio.currentTime/audio.duration*1000):0}
  drawWave();syncLyrics(false);
  if(!audio.paused)requestAnimationFrame(loop)}
new ResizeObserver(()=>{drawWave();}).observe(wc);

/* ---------- sound dialog ---------- */
function renderSound(){
  renderEqualizer();
  $('#speedSeg').innerHTML=SPEEDS.map(s=>`<button data-speed="${s}" aria-pressed="${S.speed===s}">${String(s).replace('.',',')}×</button>`).join('');
  $('#sleepSeg').innerHTML=SLEEPS.map(s=>`<button data-sleep="${s.id}" aria-pressed="${S.sleepOpt===s.id}">${s.l}</button>`).join('');
}
function setSpeed(s){S.speed=s;audio.playbackRate=s;audio.preservesPitch=true;store.set('speed',s);const b=$('#bSpeed');b.textContent=String(s).replace('.',',')+'×';b.setAttribute('aria-label',`Kecepatan putar ${String(s).replace('.',',')} kali`);b.setAttribute('aria-pressed',s!==1)}
function setSleep(id){S.sleepOpt=id;S.sleepAtEnd=id==='end';S.sleepEnd=/^\d+$/.test(id)?Date.now()+(+id)*60000:0;updateSleep();
  if(id!=='off')toast(id==='end'?'Musik berhenti setelah lagu ini selesai':`Musik berhenti dalam ${id} menit`);
  $$('#sleepSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sleep===id))}
function updateSleep(){const ch=$('#sleepChip');
  if(S.sleepEnd){const r=Math.max(0,(S.sleepEnd-Date.now())/1000);ch.hidden=false;ch.textContent='Tidur '+fmt(r);$('#sleepHint').textContent=`Berhenti dalam ${fmt(r)}.`}
  else if(S.sleepAtEnd){ch.hidden=false;ch.textContent='Tidur: akhir lagu';$('#sleepHint').textContent='Berhenti saat lagu ini selesai.'}
  else{ch.hidden=true;$('#sleepHint').textContent='Musik berhenti sendiri sesuai pilihanmu.'}}
setInterval(()=>{if(S.sleepEnd){if(Date.now()>=S.sleepEnd){S.sleepEnd=0;S.sleepOpt='off';fadeStop()}updateSleep()}if(!audio.paused)saveSession()},1000);
function fadeStop(){const v0=audio.volume;let k=0;const id=setInterval(()=>{k++;audio.volume=Math.max(0,v0*(1-k/20));if(k>=20){clearInterval(id);audio.pause();audio.volume=v0;toast('Timer tidur selesai, musik dijeda')}},150)}

/* ---------- theme ---------- */
const themes={glass:'Kaca',dark:'Gelap',light:'Terang'};
function applyTheme(){
  if(!Object.hasOwn(themes,S.theme))S.theme='glass';
  document.documentElement.dataset.theme=S.theme;
  const next=Object.keys(themes)[(Object.keys(themes).indexOf(S.theme)+1)%3];
  $('#themeBtn span').textContent='Tema '+themes[S.theme];
  $('#themeBtnM').setAttribute('aria-label','Pakai tema '+themes[next]);
  $('#themeBtn').title='Pakai tema '+themes[next];
  if($('#themeChoice'))$('#themeChoice').value=S.theme;
}
function toggleTheme(theme){
  const keys=Object.keys(themes);
  S.theme=keys.includes(theme)?theme:keys[(keys.indexOf(S.theme)+1)%keys.length];
  store.set('theme',S.theme);
  applyTheme();
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(e.target.closest('[data-close]')){e.target.closest('dialog').close();return}
  if(!b)return;
  const act=b.dataset.act,row=b.closest('.tr'),id=row?.dataset.id;
  const ctx=()=>(b.dataset.ctx||b.closest('[data-ctx]')?.dataset.ctx||'').split(',').filter(Boolean);
  switch(act){
    case 'station': {
      const ids=shuffled(ctx());
      playList(ids,ids[0],b.dataset.key);
      toast('Radio dimulai · '+ids.length+' lagu');
      break;
    }
    case 'importList': $('#importDialog').showModal();break;
    case 'removeLocal': removeLocal(b.dataset.track);break;
    case 'audioSource':changeSource(false);break;
    case 'videoSource':changeSource(true);break;
    case 'chooseFiles': $('#musicFiles').click();break;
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
    case 'currentPlaylist': if(cur())openAdd(cur().id);break;
    case 'logout':
      audio.pause();
      saveSession();
      saveRemote();
      profiles.logout();
      break;
    case 'playback': $('#bEq').click();break;
    case 'theme': toggleTheme();rerender();break;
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
    case'addq':addQueue(id);break;
    case'addpl':openAdd(id);break;
    case'rmpl':{const p=S.playlists.find(x=>x.id===b.dataset.pl);const index=p.tracks.indexOf(id);p.tracks=p.tracks.filter(x=>x!==id);save();rerender();renderSide();toast(`${TR[id].title} dihapus dari ${p.name}`,{label:'Batalkan',fn:()=>{p.tracks.splice(index,0,id);save();rerender();renderSide()}});break}
    case'newpl':openPlDialog();break;
    case'renpl':openPlDialog(b.dataset.pl);break;
    case'delpl':{const p=S.playlists.find(x=>x.id===b.dataset.pl);$('#dcMsg').textContent=`“${p.name}” beserta ${p.tracks.length} lagunya akan dihapus dari koleksimu.`;$('#dcOk').dataset.pl=p.id;$('#dlgConfirm').showModal();break}

    case'q':S.query=b.dataset.q;$('#qInput').value=S.query;location.hash==='#cari'?rerender():location.hash='cari';break;
    case'scroll':{const el=document.getElementById(b.dataset.target);el.scrollBy({left:(+b.dataset.dir)*el.clientWidth*.8,behavior:reduce?'auto':'smooth'});break}
    case'seek':{if(!audio.src){S.resumeAt=+b.dataset.t;togglePlay();break}audio.currentTime=+b.dataset.t;lastLyr=-1;syncLyrics(true);if(audio.paused)togglePlay();break}
    case'gonow':location.hash='putar';closeDrawer();break;
    case'jump':loadIndex(+b.dataset.qi);break;
    case'qup':case'qdown':{const i=+b.dataset.qi,j=act==='qup'?i-1:i+1;if(j<=S.qi||j>=S.queue.length)break;[S.queue[i],S.queue[j]]=[S.queue[j],S.queue[i]];commitQueueEdit();$(`[data-act="${act}"][data-qi="${j}"]`)?.focus();break}
    case'qrm':{const i=+b.dataset.qi,rid=S.queue[i];S.queue.splice(i,1);commitQueueEdit();toast(`${TR[rid].title} dihapus dari antrean`,{label:'Batalkan',fn:()=>{S.queue.splice(Math.max(i,S.qi+1),0,rid);commitQueueEdit()}});break}
    case'qclear':{const old=S.queue.slice(S.qi+1);S.queue=S.queue.slice(0,S.qi+1);commitQueueEdit();toast('Antrean dikosongkan',{label:'Batalkan',fn:()=>{S.queue.push(...old);commitQueueEdit()}});break}
    case'retry':boot();break;
    case'ytretry':{const w=b.dataset.what,i=b.dataset.id;
      if(w==='chart')delete YT.chart[YT.region];else if(w==='search')delete YT.search[i];else if(w==='single')delete YT.singles[i];
      rerender();break}
  }
});
$('#bPlay').onclick=togglePlay;$('#bNext').onclick=()=>next(false);$('#bPrev').onclick=prev;
$('#bShuf').onclick=()=>setShuffle(!S.shuffle);
$('#bRep').onclick=()=>setRepeat({off:'all',all:'one',one:'off'}[S.repeat]);
$('#bSpeed').onclick=()=>{const i=SPEEDS.indexOf(S.speed);setSpeed(SPEEDS[(i+1)%SPEEDS.length])};
function minimizePlayer(){
  if(location.hash==='#putar')location.hash=returnPage;
}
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
  $('#tabL').focus();
};
function swipePlayer(element,direction,action){
  let start;
  element.addEventListener('touchstart',event=>{
    start=event.touches.length===1&&mobilePlayer.matches&&!event.target.closest('input')?event.touches[0]:null;
  },{passive:true});
  element.addEventListener('touchend',event=>{
    if(!start)return;
    const end=event.changedTouches[0];
    const travel=direction*(end.clientY-start.clientY);
    if(travel>55&&travel>Math.abs(end.clientX-start.clientX)*1.5)action();
    start=null;
  });
}
swipePlayer($('.player'),-1,expandPlayer);
swipePlayer(main,1,()=>{if(!$('#app').scrollTop)minimizePlayer()});
$('#pLike').onclick=()=>cur()&&toggleLike(cur().id);
$('#quickQueue').onclick=()=>$('#bQueue').click();
function closeDrawer(){$('#np').classList.remove('open');$('#bQueue').setAttribute('aria-pressed','false');$('#quickQueue').setAttribute('aria-expanded','false')}
$('#bQueue').onclick=()=>{setTab('q');
  const open=!$('#np').classList.contains('open');$('#np').classList.toggle('open',open);$('#bQueue').setAttribute('aria-pressed',open);$('#quickQueue').setAttribute('aria-expanded',open);if(open)$('#tabQ').focus()};
$('#npClose').onclick=()=>{
  closeDrawer();
  (mobilePlayer.matches&&location.hash!=='#putar'?$('#quickQueue'):$('#bQueue')).focus();
};
function setTab(t){S.npTab=t;$('#tabQ').setAttribute('aria-selected',t==='q');$('#tabL').setAttribute('aria-selected',t==='l');$('#paneQ').hidden=t!=='q';$('#paneL').hidden=t!=='l';if(t==='l'){lastLyr=-1;syncLyrics(true)}}
$('#tabQ').onclick=()=>setTab('q');$('#tabL').onclick=()=>setTab('l');
$('.tabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const t=S.npTab==='q'?'l':'q';setTab(t);$(t==='q'?'#tabQ':'#tabL').focus()}});
$('#quickSound').onclick=$('#bEq').onclick=()=>{renderSound();$('#dlgSound').showModal()};
$('#bMute').onclick=()=>setMute(!audio.muted);
function setMute(m){audio.muted=m;$('#volUse').setAttribute('href',m||audio.volume===0?'#i-mute':'#i-vol');$('#bMute').setAttribute('aria-label',m?'Bunyikan':'Bisukan')}
function setVol(v){$('#vol').style.setProperty('--fill',v*100+'%');audio.volume=v;S.vol=v;store.set('vol',v);$('#vol').value=Math.round(v*100);if(audio.muted&&v>0)setMute(false);else setMute(audio.muted)}
$('#vol').oninput=e=>setVol(e.target.value/100);
const seek=$('#seek');
seek.addEventListener('input',()=>{seeking=true;const t=cur();if(!t)return;const d=audio.duration||t.duration;$('#tCur').textContent=fmt(seek.value/1000*d);drawWave()});
seek.addEventListener('change',()=>{const t=cur();seeking=false;if(!t)return;const d=audio.duration||t.duration,v=seek.value/1000*d;if(!audio.src){S.resumeAt=v;togglePlay();return}audio.currentTime=v;lastLyr=-1;syncLyrics(true);drawWave()});
$('#backBtn').onclick=()=>history.length>1?history.back():(location.hash='beranda');
$('#themeBtn').onclick=$('#themeBtnM').onclick=toggleTheme;
$('#keysBtn').onclick=()=>$('#dlgKeys').showModal();

$('#qsearch').addEventListener('submit',e=>{e.preventDefault()});
$('#qInput').addEventListener('input',e=>{S.query=e.target.value;if(location.hash!=='#cari')location.hash='cari';else rerender()});
$('#qInput').addEventListener('focus',()=>{if(location.hash!=='#cari'&&S.query)location.hash='cari'});
$('#plForm').addEventListener('submit',e=>{e.preventDefault();const n=$('#plName').value.trim();if(!n){$('#plErr').hidden=false;$('#plName').focus();return}
  if(S.plEdit){S.playlists.find(p=>p.id===S.plEdit).name=n;toast('Nama playlist diganti')}
  else{const p={id:'p'+Date.now().toString(36),name:n,tracks:S.pendingAdd?[S.pendingAdd]:[]};S.playlists.push(p);toast(S.pendingAdd?`${TR[S.pendingAdd].title} masuk ke ${n}`:`Playlist ${n} dibuat`);if(!S.pendingAdd)location.hash='daftar-'+p.id;S.pendingAdd=null}
  save();renderSide();rerender();$('#dlgPl').close()});
$('#dlgPl').addEventListener('close',()=>{S.pendingAdd=null});
$('#addList').addEventListener('click',e=>{const b=e.target.closest('[data-addto]');if(!b)return;const p=S.playlists.find(x=>x.id===b.dataset.addto);if(!S.pendingAdd||p.tracks.includes(S.pendingAdd))return;p.tracks.push(S.pendingAdd);save();renderSide();toast(`${TR[S.pendingAdd].title} masuk ke ${p.name}`);S.pendingAdd=null;$('#dlgAdd').close();rerender()});
$('#addNew').onclick=()=>{const id=S.pendingAdd;$('#dlgAdd').close();openPlDialog();S.pendingAdd=id};
$('#dcOk').onclick=()=>{const id=$('#dcOk').dataset.pl,p=S.playlists.find(x=>x.id===id);S.playlists=S.playlists.filter(x=>x.id!==id);save();renderSide();$('#dlgConfirm').close();toast(`Playlist ${p.name} dihapus`);location.hash='koleksi'};
$('#dlgSound').addEventListener('click',e=>{
  const sp=e.target.closest('[data-speed]'),sl=e.target.closest('[data-sleep]');
  if(sp){setSpeed(+sp.dataset.speed);$$('#speedSeg button').forEach(x=>x.setAttribute('aria-pressed',x===sp))}
  if(sl)setSleep(sl.dataset.sleep)});
/* drag reorder in queue */
$('#paneQ').addEventListener('dragstart',e=>{const li=e.target.closest('.qi[data-qi]');if(!li)return;dragFrom=+li.dataset.qi;li.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragFrom))});
$('#paneQ').addEventListener('dragover',e=>{const li=e.target.closest('.qi[data-qi]');if(dragFrom==null||!li)return;e.preventDefault();$$('.qi.over').forEach(x=>x.classList.remove('over'));li.classList.add('over')});
$('#paneQ').addEventListener('drop',e=>{const li=e.target.closest('.qi[data-qi]');if(dragFrom==null||!li)return;e.preventDefault();const to=+li.dataset.qi;const [m]=S.queue.splice(dragFrom,1);S.queue.splice(to,0,m);dragFrom=null;commitQueueEdit()});
$('#paneQ').addEventListener('dragend',()=>{dragFrom=null;$$('.qi').forEach(x=>x.classList.remove('drag','over'))});

audio.addEventListener('play',()=>{updatePlay();requestAnimationFrame(loop)});
audio.addEventListener('pause',()=>{updatePlay();saveSession();});
audio.addEventListener('playing',()=>{
  setLoading(false);
  if(cur()&&S.history[0]!==cur().id)pushHistory(cur().id);
});
audio.addEventListener('canplay',()=>setLoading(false));
audio.addEventListener('waiting',()=>setLoading(true));
audio.addEventListener('loadedmetadata',()=>{$('#tDur').textContent=fmt(audio.duration);drawWave()});
audio.addEventListener('ended',()=>{if(S.sleepAtEnd){S.sleepAtEnd=false;S.sleepOpt='off';updateSleep();toast('Timer tidur selesai, musik dijeda');return}next(true)});
audio.addEventListener('blocked',()=>{setLoading(false);toast('Tekan tombol putar untuk memulai lagu YouTube ini')});
audio.addEventListener('error',()=>{if(!audio.getAttribute('src'))return;setLoading(false);const t=cur();
  if(audio.mode==='yt'&&[100,101,150].includes(audio.ytErr)){toast('Video ini tidak tersedia di Alun.',{label:'Lewati',fn:()=>next(false)});return}toast(`${t?t.title:'Lagu ini'} gagal dimuat`,{label:'Lewati',fn:()=>next(false)})});
if('mediaSession' in navigator){const ms=navigator.mediaSession;
  [['play',()=>togglePlay()],['pause',()=>audio.pause()],['nexttrack',()=>next(false)],['previoustrack',prev],['seekto',d=>{audio.currentTime=d.seekTime}]].forEach(([a,f])=>{try{ms.setActionHandler(a,f)}catch(e){}})}
document.addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key;
  if(k==='Escape')closeDrawer();
  if(k===' '&&!e.target.closest('button,a')){e.preventDefault();togglePlay()}
  else if(k==='ArrowRight'&&e.shiftKey)next(false);else if(k==='ArrowLeft'&&e.shiftKey)prev();
  else if(k==='ArrowRight'&&audio.src)audio.currentTime=Math.min(audio.duration||0,audio.currentTime+5);
  else if(k==='ArrowLeft'&&audio.src)audio.currentTime=Math.max(0,audio.currentTime-5);
  else if(k==='+'||k==='=')setVol(Math.min(1,audio.volume+.05));else if(k==='-')setVol(Math.max(0,audio.volume-.05));
  else if(k==='m'||k==='M')setMute(!audio.muted);
  else if(k==='l'||k==='L')$('#bLyr').click();
  else if(k==='s'||k==='S')setShuffle(!S.shuffle);
  else if(k==='/'){e.preventDefault();$('#qInput').focus()}
  else if(k==='?')$('#dlgKeys').showModal();
});
window.addEventListener('hashchange',()=>{route();main.scrollTop=0;$('#app').scrollTop=0;closeDrawer()});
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
  videoCatalog=C;
  audioCatalog=buildAudioCatalog();
  if(!videoMode)C=audioCatalog;
  await restoreMusic();
  hydrateRemote();
  S.history=S.history.filter(id=>TR[id]);
  S.playlists.forEach(p=>p.tracks=p.tracks.filter(id=>TR[id]));
  S.liked=new Set([...S.liked].filter(id=>TR[id]));
  const ses=store.get('session',null);
  if(ses&&ses.queue&&ses.queue.every(playable)&&ses.queue[ses.qi]){S.queue=ses.queue;S.base=(ses.base||ses.queue).filter(playable);S.qi=ses.qi;S.ctxKey=ses.key||'';S.resumeAt=ses.t||0;$('#tCur').textContent=fmt(S.resumeAt)}
  if(!cur()){
    S.queue=C.albums[0].tracks.slice();
    S.base=S.queue.slice();
    S.qi=0;
    S.ctxKey='album-'+C.albums[0].id;
  }
  renderSide();renderNow();route();
  if(cur()){const t=cur();$('#seek').value=t.duration?Math.round(S.resumeAt/t.duration*1000):0;drawWave()}
}
setVol(S.vol);setSpeed(S.speed);setRepeat(S.repeat);setShuffle(S.shuffle,true);applyTheme();boot();
}
