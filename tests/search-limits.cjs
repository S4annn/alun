const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const reason of ['rateLimitExceeded','quotaExceeded']){
      const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
      p.setDefaultTimeout(15000);
      let calls=0;
      const video={id:'abcdefghij1',snippet:{title:'Komang',channelTitle:'Raim Laode - Topic'},contentDetails:{duration:'PT222S'}};
      await p.route('**/api/stream?*',route=>route.fulfill({path:'audio/embun-pagi.mp3',contentType:'audio/mpeg'}));
      await p.route('**/api/youtube?*',route=>{
        const params=new URL(route.request().url()).searchParams;
        if(params.get('q')==='Raim Laode')return route.fulfill({json:{items:[{id:{videoId:video.id}}]}});
        if(params.get('resource')==='videos')return route.fulfill({json:{items:[video]}});
        calls++;
        return route.fulfill({status:403,json:{error:{errors:[{reason}]}}});
      });
      await p.route('**/api/spotify?*',route=>route.fulfill({json:{items:new URL(route.request().url()).searchParams.get('q')?.startsWith('Komang')?[
        {kind:'track',name:'Komang',artist:'Raim Laode',seconds:222,id:'track'}
      ]:[]}}));
      await p.goto(process.argv[2]+'/app');
      await p.fill('[name=nickname]','Listener');
      await p.click('#enter');
      await p.waitForSelector('[data-act=together]:visible');
      await p.evaluate(()=>location.hash='cari');
      await p.fill('#qInput','Raim Laode');
      await p.waitForSelector('[data-key=yt-search]');
      await p.fill('#qInput','cancelled');
      await p.fill('#qInput','');
      await p.waitForTimeout(850);
      assert.equal(calls,0);
      await p.fill('#qInput','zxq-nothing');
      await p.getByText('Search is limited.',{exact:false}).waitFor();
      assert.equal(calls,1);
      for(const query of ['Komang','Komang Raim']){
        await p.fill('#qInput',query);
        await p.waitForSelector('[data-song]');
        await p.waitForTimeout(850);
        assert.equal(await p.getByText(/Daily YouTube limit|search is busy|search quota reached|Search is limited/i).count(),0);
        assert.equal(await p.locator('[data-song]').count(),1);
      }
      await p.click('[data-song]');
      await p.waitForFunction(()=>document.querySelector('#audio').currentTime>0);
      assert.equal(await p.innerText('#pTitle'),'Komang');
      assert.equal(calls,1);
      await p.close();
    }
    console.log('Search cooldown and catalog fallback PASS');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
