const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:844},serviceWorkers:'block'});
    p.setDefaultTimeout(15000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const name='Dunia Yang Nanti',artist='Raim Laode';
    const tracks=[name,name,name+' - Solo Piano',name+' (Live)'].map((title,i)=>({
      kind:'track',name:title,artist:i===2?'Jason James':artist,seconds:202,id:String(i).padStart(22,'0')
    }));
    const videos=[name,name+' (Live)',name+' (Acoustic)'].map((title,i)=>({
      id:'abcdefghij'+i,snippet:{title,channelTitle:artist+' - Topic'},contentDetails:{duration:'PT203S'}
    }));
    await p.route('**/api/spotify?*',r=>r.fulfill({json:{items:tracks}}));
    await p.route('**/api/youtube?*',r=>r.fulfill({json:{items:r.request().url().includes('resource=search')?
      videos.map(v=>({id:{videoId:v.id}})):videos}}));
    // Short PCM fixture reaches a real ended event without relying on HTTP range support.
    const sample=Buffer.alloc(44+3*8000*2);
    sample.write('RIFF');sample.writeUInt32LE(sample.length-8,4);sample.write('WAVEfmt ',8);
    sample.writeUInt32LE(16,16);sample.writeUInt16LE(1,20);sample.writeUInt16LE(1,22);
    sample.writeUInt32LE(8000,24);sample.writeUInt32LE(16000,28);
    sample.writeUInt16LE(2,32);sample.writeUInt16LE(16,34);
    sample.write('data',36);sample.writeUInt32LE(sample.length-44,40);
    await p.route('**/api/stream?*',r=>r.fulfill({body:sample,contentType:'audio/wav'}));
    await p.goto(process.argv[2]+'/app');
    await p.fill('[name=nickname]','Listener');
    await p.click('#enter');
    await p.waitForSelector('[data-act=together]:visible');
    await p.evaluate(()=>location.hash='cari');
    await p.fill('#qInput',name);
    await p.waitForSelector('[data-song]');
    await p.waitForSelector('[data-key=yt-search]');
    const titles=await p.locator('[data-song] b,[data-key=yt-search] .tp b').allTextContents();
    assert.deepEqual(titles,[name,name+' - Solo Piano',name+' (Live)',name+' (Acoustic)']);
    await p.click('#bRep');
    await p.click('#bRep');
    await p.locator('[data-song]').first().click();
    await p.waitForFunction(name=>document.querySelector('#pTitle').textContent===name,name);
    await p.click('#bNext');
    await p.waitForFunction(name=>document.querySelector('#pTitle').textContent!==name,name);
    await p.click('#bPrev');
    assert.equal(await p.innerText('#pTitle'),name);
    await p.click('#bRep');
    await p.waitForFunction(()=>document.querySelector('#audio').readyState>=2);
    await p.waitForFunction(name=>document.querySelector('#pTitle').textContent!==name,name);
    assert.deepEqual(errors,[]);
    console.log('Distinct search editions and manual Next during repeat-one PASS');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
