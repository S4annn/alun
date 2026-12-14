const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const [host,guest]=await Promise.all(['Host','Guest'].map(async name=>{
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 p.setDefaultTimeout(20000);p.on('pageerror',e=>console.log(e.message));
 await p.goto(process.argv[2]+'/app');
 await p.fill('[name=nickname]',name);await p.click('#enter');
 await p.locator('[data-act=together]:visible').first().click();
 return p;
 }));
 const transfer=async(from,to,btn)=>{
 await from.waitForSelector('#inviteQR:visible');
 const box=await from.locator('#inviteQR').boundingBox();
 assert(box.width<=232&&box.width>=140&&Math.abs(box.height-box.width)<1);
 assert(box.x>=0&&box.x+box.width<=from.viewportSize().width);
 const buffer=Buffer.from(await from.locator('#inviteQR').evaluate(c=>c.toDataURL().split(',')[1]),'base64');
 if(btn==='#scanJoin'){
   await to.evaluate(async src=>{
     const img=new Image();img.src=src;await img.decode();
     const c=document.createElement('canvas');
     c.width=c.height=720;
     setInterval(()=>c.getContext('2d').drawImage(img,0,0,720,720),125);
     navigator.mediaDevices.getUserMedia=async()=>window.testFeed=c.captureStream(8);
   },'data:image/png;base64,'+buffer.toString('base64'));
   await to.click(btn);
 }else{
   await to.click(btn);
   await to.setInputFiles('#qrFile',{name:'invite.png',mimeType:'image/png',buffer});
 }
 await to.waitForSelector('#qrDialog',{state:'hidden'});
 };
 await host.click('#advancedRooms summary');
 await host.click('#makeOffer');
 await transfer(host,guest,'#scanJoin');
 await transfer(guest,host,'#scanReply');
 for(const p of [host,guest])await p.waitForFunction(()=>!document.querySelector('#partyBadge').hidden);
 assert(await guest.evaluate(()=>window.testFeed.getTracks().every(t=>t.readyState==='ended')));
 console.log('Direct WebRTC QR invitation and response PASS');
 }finally{await browser.close()}
})();
