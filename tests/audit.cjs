const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const root=process.argv[2]||'http://127.0.0.1:8624';
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({serviceWorkers:'block'});
    page.setDefaultTimeout(10000);
    await page.route('**/api/integrations',r=>r.fulfill({json:{ALUN_SPOTIFY_CLIENT_ID:'demo'}}));
    const id='a'.repeat(22);
    await page.route('https://api.spotify.com/**',r=>{
      const url=new URL(r.request().url());
      const offset=Number(url.searchParams.get('offset'));
      const lists=url.pathname.endsWith('me/playlists');
      const items=lists?[{id,name:'Collection'}]:Array.from({length:offset?7:50},(_,i)=>({item:{
        type:'track',id:String(i+offset).padStart(22,'0'),name:'Test '+(i+offset),artists:[{name:'Singer'}],duration_ms:180000
      }}));
      url.searchParams.set('offset',50);
      return r.fulfill({json:{items,next:offset||lists?null:url.href}});
    });
    await page.goto(root+'/app');
    await page.fill('[name=nickname]','Guest');
    await page.click('#enter');
    await page.waitForSelector('#pImg[src]',{state:'attached'});
    await page.route('https://accounts.spotify.com/api/token',r=>r.fulfill({json:{access_token:'demo'}}));
    await page.evaluate(()=>sessionStorage.setItem('alunPKCE',JSON.stringify({state:'demo',code_verifier:'sample',at:Date.now()})));
    await page.goto(root+'/app?state=demo&code=sample');
    await page.waitForSelector('#providerLists button',{state:'attached'});
    await page.evaluate(()=>document.querySelector('#providerLists button:last-child').click());
    await page.waitForURL('**#spotify-playlist-'+id);
    await page.reload();
    await page.waitForSelector('[data-song]');
    assert.equal(await page.locator('[data-song]').count(),57);
    assert.match(await page.locator('[data-song]').last().innerText(),/Test 56/);
    const picks=require('../catalog.json').flatMap(a=>a.songs).slice(0,12).map(t=>'yt-'+t.vid);
    await page.evaluate(ids=>localStorage.setItem('alun:history',JSON.stringify(ids)),picks);
    await page.goto(root+'/app#radio');
    await page.reload();
    const station=await page.locator('[data-key=radio-personal]').getAttribute('data-ctx');
    assert(station.split(',').some(id=>!picks.includes(id)));
    console.log('Spotify 57 tracks persisted across reload and personal radio discovery PASS');
  }finally{await browser.close()}
})();
