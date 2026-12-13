const $=selector=>document.querySelector(selector);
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
    $('#swap span').textContent=$('.front').dataset.screen==='player'?'Lihat Beranda':'Lihat pemutar';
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
    $('#featureImage').src=photo+'.png';
    $('#featureImage').alt=card.querySelector('summary').textContent;
  });
}

// Draw two bundles of fine, intertwined sound waves once per viewport size.
function ribbon(){
  const c=$('#ribbon'),w=c.clientWidth,h=c.clientHeight,ratio=Math.min(2,devicePixelRatio);
  c.width=w*ratio;c.height=h*ratio;
  const ctx=c.getContext('2d');
  ctx.scale(ratio,ratio);
  const small=w<=800;
  const fade=ctx.createLinearGradient(0,0,w,0);
  for(const [x,color] of [[0,'#f991a4'],[.14,'#8f284b'],[.32,'#b52e58'],[.54,'#ff819b'],[.67,'#ffd5aa'],[.83,'#ff5669'],[1,'#ff97d3']])fade.addColorStop(x,color);
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=fade;
  for(let group=0;group<2;group++){
    for(let i=0;i<=66;i++){
      const v=i/66;
      ctx.beginPath();
      for(let x=-4;x<w+6;x+=3){
        const t=x/w;
        const base=small ? .731 : .58;
        const y=group===0?
          base+.15*Math.cos(t*6.7-1.17+v*.68)+.085*Math.sin(12*t+v*2.25)+.14*(v-.5):
          base+.124*Math.sin(8.3*t-.8+v*1.45)+.18*(v-.36)*Math.cos(t*9.2)+.06;
        const pos=small ? .729+(y-.73)*.58 : y+.148*(1-Math.min(1,t*1.6));
        ctx.lineTo(x,h*pos);
      }
      ctx.globalAlpha=(group ? .21 : .36)*(.22+.78*Math.pow(v,2));
      ctx.lineWidth=.72;
      ctx.stroke();
      if(i===66){
        ctx.shadowColor='#ff446a';ctx.shadowBlur=14;ctx.lineWidth=2;ctx.globalAlpha=.4;ctx.stroke();ctx.shadowBlur=0;
      }
    }
  }
  let seed=731;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  ctx.fillStyle='#ffc2b7';
  for(let i=0;i<w*.24;i++){
    const x=rand()*w,y=rand()*h;
    if((x<w*.47&&y<h*.64)||(small&&y<h*.46))continue;
    ctx.globalAlpha=rand()*.55;
    ctx.beginPath();ctx.arc(x,y,rand()*1.18,0,Math.PI*2);ctx.fill();
  }
}
const hero=$('.hero');
hero.addEventListener('pointermove',event=>{
  if(motion.matches||event.pointerType!=='mouse')return;
  const rect=hero.getBoundingClientRect();
  $('.stage').style.transform='translate('+((event.clientX-rect.left)/rect.width-.5)*18+'px,'+((event.clientY-rect.top)/rect.height-.5)*14+'px)';
});
hero.addEventListener('pointerleave',()=>$('.stage').style.transform='');
let resized;
window.addEventListener('resize',()=>{clearTimeout(resized);resized=setTimeout(ribbon,160)});
ribbon();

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
  $('#range').textContent=loop?a.value+' – '+b.value+' detik':'Lagu penuh';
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
  $('#listen').setAttribute('aria-label',song.paused?'Putar demo':'Jeda demo');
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
    this.textContent='SHA-256 tersalin';
  }catch{
    window.getSelection().selectAllChildren($('#checksum'));
    this.textContent='Pilih Salin di perangkatmu';
  }
};
