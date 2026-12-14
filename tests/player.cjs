// Run with Playwright and Chrome against a running Alun website. Uses an isolated guest profile.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const root=process.argv[2]||'http://127.0.0.1:8624';
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
p.setDefaultTimeout(12000);
const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
const go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(320)};
const click=s=>p.locator(s).first().click();
const close=()=>p.keyboard.press('Escape');
await p.goto(root,{waitUntil:'domcontentloaded'});
for(const width of [320,390,768,1440]){
 await p.setViewportSize({width,height:844});
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
}
await p.click('#locale');await p.click('#locale');
await p.locator('.album[data-slot="1"]').click();
assert.equal(await p.innerText('#title'),'Lampu Kota');
const cover=await p.locator('.cover').boundingBox();
await p.mouse.move(cover.x+50,cover.y+100);
await p.mouse.down();
await p.mouse.move(cover.x+145,cover.y+100,{steps:6});
await p.mouse.up();
assert.equal(await p.innerText('#title'),'Embun Pagi');
await click('#spin');
for(const title of ['Embun Pagi','Lampu Kota','Kopi Kedua','Lantai Dansa','Pelog Senja','Detak 8-bit']){
 await p.waitForFunction(()=>document.querySelector('#record').currentTime>0);
 assert.equal(await p.innerText('#title'),title);
 await click('#swap');
}
await click('#prev');
assert.equal(await p.innerText('#title'),'Detak 8-bit');
await p.waitForFunction(()=>document.querySelector('#record').readyState>=2);
await click('#seek');
await p.waitForFunction(()=>document.querySelector('#record').currentTime>25);
await click('#listen');
await p.waitForFunction(()=>!document.querySelector('#song').paused);
assert(await p.locator('#record').evaluate(audio=>audio.paused));
await click('#repeat');await click('#reset');await click('#listen');
for(const id of ['privasi','ketentuan']){
 await click('[data-panel='+id+']');await p.waitForSelector('#'+id+'[open]');await close();
}
await p.click('header .web');await p.waitForLoadState('domcontentloaded');
await p.fill('[name=nickname]','Test');await p.click('#enter');await p.waitForSelector('#pImg[src]',{state:'attached'});
const attrs=new Set();
for(const width of [1440,320,390]){
 await p.setViewportSize({width,height:844});
 for(const h of ['beranda','jelajah','radio','koleksi','cari','pengaturan','suka','populer','riwayat','unduhan','replay']){
 await go(h);
 if(h==='replay'){await p.waitForSelector('#yearStory');await close()}
 const issues=await p.evaluate(()=>{
 const buttons=[...document.querySelectorAll('button,a[href]')].filter(b=>!b.closest('details:not([open])')&&b.offsetWidth&&b.offsetHeight&&getComputedStyle(b).visibility==='visible');
 return {overflow:document.querySelector('#main').scrollWidth-document.querySelector('#main').clientWidth,unnamed:buttons.filter(b=>!b.title&&!b.getAttribute('aria-label')&&!b.innerText.trim()&&!b.querySelector('img[alt]:not([alt=""])')).map(b=>b.id||b.dataset.act||b.className),actions:buttons.map(b=>b.dataset.act).filter(Boolean)}
 });
 issues.actions.forEach(a=>attrs.add(a));
 assert(issues.overflow<=2,h);if(issues.unnamed.length)console.log(width,h,[...new Set(issues.unnamed)]);
 }}
console.log('actions',attrs.size);
await go('beranda');
await click('#view [data-act=studio]');await click('#againMix');await p.selectOption('#mixMinutes','10');await click('#saveMix');await close();
await go('koleksi');await click('#view [data-act=newpl]');await p.fill('#plName','QA');await click('#plSave');await p.waitForTimeout(350);
await go('unduhan');await click('[data-act=original]');
await p.waitForFunction(()=>document.querySelector('#playUse').getAttribute('href')==='#i-pause');
assert.equal(new URL(p.url()).hash,'#unduhan');
const firstTitle=await p.innerText('#pTitle');
const mini=await p.locator('.player').boundingBox();
const touch=await p.context().newCDPSession(p);
const drag=async(type,x)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:mini.y+mini.height/2}]:[]});
await drag('touchStart',210);await drag('touchMove',130);await drag('touchEnd');
await p.waitForFunction(t=>document.querySelector('#pTitle').textContent!==t,firstTitle);
assert.equal(new URL(p.url()).hash,'#unduhan');
await click('#pCover');await p.waitForSelector('#bPrev');

// Previous must change tracks even when playback has passed the old restart threshold.
const secondTitle=await p.innerText('#pTitle');
await p.waitForFunction(()=>document.querySelector('#audio').readyState>=2);
await p.locator('#audio').evaluate(el=>el.currentTime=6);
await click('#bPrev');
assert.equal(await p.innerText('#pTitle'),firstTitle);
await click('#bNext');
assert.equal(await p.innerText('#pTitle'),secondTitle);
await click('#bPrev');
await p.waitForFunction(()=>document.querySelector('#audio').readyState>=2);
await p.locator('#audio').evaluate(el=>el.currentTime=el.duration-.3);
await p.waitForFunction(t=>document.querySelector('#pTitle').textContent===t,secondTitle);
for(const sel of ['#bPlay','#bPlay','#bShuf','#bShuf','#bRep','#bRep','#bRep','#pLike','#pLike'])await click(sel);
console.log('transport OK');
await click('#bTimer');await click('[data-sleep="5"]');assert(!await p.locator('#dlgTimer[open]').count());await click('#bTimer');await click('[data-sleep=off]');assert(!await p.locator('#dlgTimer[open]').count());
await click('#bEq');await click('[data-speed="1.25"]');await close();
await click('#bQueue');await click('[data-act=qselect]');await click('[data-act=qall]');await click('[data-act=qdelete]');assert.equal(await p.locator('#qList li').count(),0);await click('#npClose');
console.log('queue OK');
await click('#saveTrack');await click('[data-option=playlist]');await click('[data-addto]');
await go('pengaturan');
for(const summary of await p.locator('.preferences summary').all()){await summary.click();await p.waitForTimeout(150);assert(await summary.evaluate(el=>el.parentElement.open))}
const auto=p.locator('[data-display=autoExpand]');
await auto.evaluate(el=>el.closest('details').open=true);
await auto.click();
await go('unduhan');await click('[data-act=original]');
await p.waitForURL('**#putar');
// Mock only the external catalogs so version selection is reproducible.
const videos=[
 ['2fp2ruVaILQ','Dunia Bernyanyi','Sesi Potret - enau ft Ari Lesmana KARAOKE VERSION','PT4M3S'],
 ['dApdrJprc34','1001 LYRICS','Sesi Potret - enau ft Ari Lesmana','PT4M3S'],
 ['CSKr9seKdgI','Aku eńau','eńau feat. Ari Lesmana - Sesi Potret (Official Lyric Video)','PT4M2S']
].map(([id,channelTitle,title,duration])=>({id,snippet:{channelTitle,title},contentDetails:{duration}}));
await p.route('**/api/youtube?*',r=>r.fulfill({json:{items:new URL(r.request().url()).searchParams.get('resource')==='search'?videos.map(v=>({id:{videoId:v.id}})):videos}}));
const track={name:'Sesi Potret',artist:'eńau, Ari Lesmana',seconds:243,kind:'track',id:'4xoY4lZNoTjEuHsSmhgF1G'};
let fail=true;
await p.route('**/api/spotify?*',r=>fail?r.abort():r.fulfill({json:{items:[track]}}));
await p.evaluate(t=>localStorage.setItem('alun:spotify50-ID',JSON.stringify({items:[t],at:0})),track);
await go('populer');
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForSelector('.retryChart');
fail=false;
await click('.retryChart');
await p.waitForSelector('.retryChart',{state:'hidden'});
await click('[data-act=spMenu]');
await p.waitForSelector('#songSheet[open]');
assert.match(await p.innerText('.sheetIntro'),/4:02/);
await click('[data-option=versions]');
await p.waitForSelector('[data-pick]');
assert.match(await p.locator('[data-pick]').first().innerText(),/1001 LYRICS/);
await close();
console.log('chart retry and recording selection OK');
assert.deepEqual(errors,[]);
console.log('PASS');
}finally{await browser.close()}
})();
