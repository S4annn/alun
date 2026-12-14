// Start a local site before running this two-browser relay test.
const {chromium}=require('playwright');
const {once}=require('node:events');
const assert=require('node:assert/strict');
(async()=>{
  const {relay}=await import('../rooms/server.js');
  const site=process.argv[2]||'http://127.0.0.1:8624';
  const server=relay(0,[site]);
  await once(server,'listening');
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const pages=await Promise.all(['Host','Guest'].map(async name=>{
      const p=await browser.newPage({serviceWorkers:'block'});
      p.setDefaultTimeout(15000);
      await p.route('**/api/integrations',r=>r.fulfill({json:{ALUN_ROOMS_URL:'ws://127.0.0.1:'+server.address().port}}));
      await p.goto(site+'/app');
      await p.fill('[name=nickname]',name);
      await p.click('#enter');
      await p.locator('[data-act=together]:visible').first().click();
      return p;
    }));
    const [host,guest]=pages;
    await host.click('#advancedRooms summary');
    await host.click('#onlineRoom');
    await host.waitForSelector('#localCode');
    const code=await host.inputValue('#localCode');
    assert.equal(code.length,12);
    if(process.env.ALUN_TEST_QR){
      await host.waitForSelector('#inviteQR:visible');
      const buffer=Buffer.from(await host.locator('#inviteQR').evaluate(c=>c.toDataURL().split(',')[1]),'base64');
      await guest.click('#scanJoin');
      await guest.setInputFiles('#qrFile',{name:'room.png',mimeType:'image/png',buffer});
    }else{
      await guest.click('#advancedRooms summary');
      guest.once('dialog',d=>d.accept(code));
      await guest.click('#joinRoom');
    }
    for(const p of pages){
      await p.waitForSelector('#roomLatency');
      await p.waitForSelector('#localInvite',{state:'hidden'});
      await p.keyboard.press('Escape');
    }
    await host.evaluate(()=>location.hash='unduhan');
    await host.click('[data-act=original]');
    const title=await host.innerText('#pTitle');
    await guest.waitForFunction(title=>document.querySelector('#pTitle').textContent===title,title);
    const before=new Set(server.clients);
    const rejoined=once(server,'connection');
    [...server.clients][1].terminate();
    const [resumed]=await rejoined;
    assert(!before.has(resumed));
    await guest.waitForFunction(()=>document.querySelector('#roomLatency').textContent.includes('ms'));
    await host.click('#bPlay');
    await guest.waitForFunction(()=>document.querySelector('audio#audio').paused);
    console.log('Two-party relay, latency, track, reconnection and pause PASS');
  }finally{
    await browser.close();
    for(const c of server.clients)c.terminate();
    server.close();
  }
})();
