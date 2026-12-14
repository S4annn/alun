const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const reason of ['rateLimitExceeded','quotaExceeded']){
      const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
      p.setDefaultTimeout(15000);
      let calls=0;
      await p.route('**/api/youtube?*',route=>{
        calls++;
        return route.fulfill({status:403,json:{error:{errors:[{reason}]}}});
      });
      await p.route('**/api/spotify?*',route=>route.fulfill({json:{items:[
        {kind:'track',name:'Komang',artist:'Raim Laode',seconds:222,id:'track'}
      ]}}));
      await p.goto(process.argv[2]+'/app');
      await p.fill('[name=nickname]','Listener');
      await p.click('#enter');
      await p.waitForSelector('[data-act=together]:visible');
      await p.evaluate(()=>location.hash='cari');
      const message=reason==='rateLimitExceeded'?'YouTube search is busy':'YouTube search quota reached';
      for(const query of ['Komang','Komang Raim']){
        await p.fill('#qInput',query);
        await p.getByText(message).first().waitFor();
        await p.waitForSelector('[data-song]');
        assert.equal(await p.getByText('Daily YouTube limit reached').count(),0);
      }
      assert.equal(calls,1);
      await p.close();
    }
    console.log('Search cooldown and catalog fallback PASS');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
