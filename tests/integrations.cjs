// Browser contracts for services that need an external project or a physical receiver.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {publicConfig}=require('../api/integrations.js');
const config=publicConfig({ALUN_AUTH_ORIGIN:'https://example.supabase.co',
  ALUN_AUTH_PUBLIC_KEY:'sb_publishable_examplevalue',ALUN_ROOMS_URL:'wss://rooms.example.org'});
assert.equal(Object.keys(config).length,3);
assert.deepEqual(publicConfig({ALUN_AUTH_PUBLIC_KEY:'invalid',ALUN_ROOMS_URL:'http://localhost'}),{});
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
    p.setDefaultTimeout(12000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/api/integrations',r=>r.fulfill({json:config}));
    await p.route('**/auth-client.js',r=>r.fulfill({contentType:'text/javascript',body:
      'export class AuthClient {async getSession(){return {data:{session:{user:{id:"sample",identities:[]}}}}}}'}));
    let uploads=0;
    await p.route('https://example.supabase.co/**',r=>{
      const req=r.request();
      if(req.method()==='GET')return r.fulfill({json:[{revision:3,library:{
        format:'alun-1',liked:['yt-AlunMix0001'],videos:[],playlists:[]}}]});
      assert.equal(req.method(),'PATCH');
      const data=req.postDataJSON();
      assert.equal(data.revision,4);
      assert(data.library.liked.includes('yt-AlunMix0001'));
      assert(!data.library.full);
      uploads++;
      return r.fulfill({json:[data]});
    });
    await p.route('**/cast_sender.js*',r=>r.fulfill({contentType:'text/javascript',body:`
      class MediaInfo { constructor(url){this.url=url} }
      const session={getCastDevice:()=>({friendlyName:'Example speaker'}),loadMedia:async req=>{window.castFile=req.url}};
      const ctx={setOptions(){},getCurrentSession:()=>session,endCurrentSession(){}};
      window.chrome.cast={media:{MediaInfo,MusicTrackMediaMetadata:class {},LoadRequest:class {constructor(media){this.url=media.url}}},
        AutoJoinPolicy:{ORIGIN_SCOPED:1}};
      window.cast={framework:{CastContext:{getInstance:()=>ctx}}};
      window.__onGCastApiAvailable(true);`}));
    await p.goto((process.argv[2]||'http://127.0.0.1:8624')+'/app');
    await p.fill('[name=nickname]','Test');await p.click('#enter');
    await p.waitForSelector('#pImg[src]',{state:'attached'});
    await p.evaluate(()=>location.hash='pengaturan');
    await p.waitForSelector('[data-act=syncLibrary]',{state:'attached'});
    p.once('dialog',d=>d.accept());
    await p.locator('[data-act=syncLibrary]').evaluate(b=>b.click());
    await p.waitForFunction(()=>!document.querySelector('[data-act=syncLibrary]').disabled);
    assert.equal(uploads,1);
    await p.evaluate(()=>location.hash='unduhan');
    await p.click('[data-act=original]');await p.click('#pCover');
    await p.click('#saveTrack');await p.click('[data-option=cast]');
    await p.click('dialog[open] button.acc');
    await p.waitForFunction(()=>window.castFile);
    assert.equal(await p.evaluate(()=>window.castFile),'https://alun-music.vercel.app/audio/detak-8bit.mp3');
    assert.deepEqual(errors,[]);
    console.log('Config validation, library merge and Cast sender (simulated services) PASS');
  }finally{await browser.close()}
})();
