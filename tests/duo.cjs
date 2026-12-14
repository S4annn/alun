// Opt-in live signaling test. Only synthetic profiles and the bundled demo are used.
const {chromium}=require('playwright');
const httpMode=!!process.env.ALUN_TEST_HTTPS;
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const pages=await Promise.all(['Host','Guest'].map(async name=>{
      const p=await browser.newPage({viewport:{width:360,height:740},serviceWorkers:'block'});
      p.setDefaultTimeout(22000);
      p.on('pageerror',e=>console.log(e.message));
      // Seek against a static recording with browser-native byte range support.
      await p.route('**/audio/*.mp3',async route=>{
        if(name==='Guest')await new Promise(r=>setTimeout(r,2500));
        const file=require('node:fs').readFileSync('audio/'+new URL(route.request().url()).pathname.split('/').pop());
        const start=Number(route.request().headers().range?.match(/bytes=(\d+)/)?.[1]||0);
        await route.fulfill({status:206,contentType:'audio/mpeg',headers:{
          'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${file.length-1}/${file.length}`
        },body:file.subarray(start)});
      });
      if(httpMode){
        await p.addInitScript(()=>{window.RTCPeerConnection=undefined});
        if(process.env.ALUN_TEST_HTTPS!=='live')await p.route('**/api/duo',async route=>{
          const req=route.request();
          const res={setHeader(){},status(status){this.code=status;return this},
            json(json){return route.fulfill({status:this.code,json})}};
          await require('../api/duo')({method:req.method(),body:req.postDataJSON()},res);
        });
      }else await p.route('**/api/duo',route=>route.fulfill({status:503}));
      await p.goto(process.argv[2]+'/app');
      await p.fill('[name=nickname]',name);await p.click('#enter');
      await p.locator('[data-act=together]:visible').first().click();
      return p;
    }));
    const [host,guest]=pages;
    for(const [i,method] of ['code','qr','camera'].entries()){
      await host.click('#quickHost');
      await host.waitForSelector('#inviteQR:visible');
      const code=await host.innerText('#quickCopy strong');
      assert.match(code,httpMode?/^1[A-Z2-9]{3} [A-Z2-9]{4}$/:/^[A-Z2-9]{4} [A-Z2-9]{4}$/);
      if(method==='code'){
        // Stall the first answer after signaling. A fresh connection must replace it
        // without the host generating another invitation or the guest typing again.
        if(!httpMode)await guest.evaluate(()=>{
          const rtc=RTCPeerConnection.prototype;
          const apply=rtc.setRemoteDescription;
          rtc.setRemoteDescription=function(...args){
            rtc.setRemoteDescription=apply;
            window.stalledAnswer=true;
            return new Promise(()=>{});
          };
        });
        await guest.fill('#quickInput',code.toLowerCase());await guest.click('#quickJoin');
      }else{
        const image=await host.screenshot();
        if(method==='camera')await guest.evaluate(async src=>{
          const img=new Image();img.src=src;await img.decode();
          const canvas=document.createElement('canvas');
          canvas.width=720;canvas.height=960;
          setInterval(()=>canvas.getContext('2d').drawImage(img,180,110),125);
          navigator.mediaDevices.getUserMedia=async()=>canvas.captureStream(8);
        },'data:image/png;base64,'+image.toString('base64'));
        await guest.click('#scanJoin');
        if(method==='qr')await guest.setInputFiles('#qrFile',{name:'host.png',mimeType:'image/png',buffer:image});
      }
      try{
        for(const p of pages){
          await p.waitForFunction(()=>!document.querySelector('#partyBadge').hidden);
          await p.keyboard.press('Escape');
        }
      }catch(err){
        for(const p of pages)console.log(await p.innerText('#peerStatus'),await p.innerText('#scanMessage'));
        throw err;
      }
      if(!httpMode&&method==='code')assert(await guest.evaluate(()=>window.stalledAnswer));
      await host.evaluate(()=>location.hash='unduhan');
      for(const p of pages)await p.evaluate(()=>{
        window.firstPlay=0;
        document.querySelector('#audio').addEventListener('playing',()=>window.firstPlay=Date.now(),{once:true});
      });
      await host.locator('[data-act=original]').nth(i).click();
      const title=await host.innerText('#pTitle');
      await guest.waitForFunction(title=>document.querySelector('#pTitle').textContent===title&&!document.querySelector('#audio').paused&&document.querySelector('#audio').currentTime>0,title);
      {
        await host.waitForFunction(()=>window.firstPlay);
        const times=await Promise.all(pages.map(p=>p.evaluate(()=>window.firstPlay)));
        const skew=Math.abs(times[0]-times[1]);
        console.log('first playback skew (ms)',skew);
        assert(skew<450);
      }
      await host.locator('#audio').evaluate(el=>el.currentTime=18);
      await guest.waitForFunction(()=>document.querySelector('#audio').currentTime>=17,null,{timeout:7000});
      await host.click('#bPlay');
      await guest.waitForFunction(()=>document.querySelector('#audio').paused);
      if(method==='code'){
        await host.click('#bPlay');
        for(const p of pages)await p.waitForFunction(()=>!document.querySelector('#audio').paused);
        const positions=await Promise.all(pages.map(p=>p.locator('#audio').evaluate(el=>el.currentTime)));
        assert(Math.abs(positions[0]-positions[1])<.5,JSON.stringify(positions));
        await host.click('#bPlay');
        await guest.waitForFunction(()=>document.querySelector('#audio').paused);
        console.log('resume PASS');
      }
      await host.click('#partyBadge');
      await host.click('#leaveParty');
      await guest.waitForFunction(()=>document.querySelector('#partyBadge').hidden);
      await guest.locator('[data-act=together]:visible').first().click();
      console.log(method,'connected, playback, seek, pause and leave PASS');
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
