import {relay} from './server.js';
import {WebSocket} from 'ws';
import {once} from 'node:events';
import {test} from 'node:test';
import assert from 'node:assert/strict';
test('Private pair, host updates, guest suggestion, cleanup',async t=>{
 const server=relay(0,['https://localhost']);
 t.after(()=>{for(const c of server.clients)c.terminate();server.close()});
 const open=async()=>{
   const s=new WebSocket('ws://127.0.0.1:'+server.address().port,{origin:'https://localhost'});
   await once(s,'open');return s;
 };
 const read=async s=>JSON.parse((await once(s,'message'))[0]);
 const a=await open(),b=await open();
 a.send('{"create":true}');
 const {code}=await read(a);
 a.send('{"ping":42}');
 assert.deepEqual(await read(a),{pong:42});
 const ready=Promise.all([read(a),read(b)]);
 b.send(JSON.stringify({join:code}));
 assert.deepEqual(await ready,[{ready:true},{ready:true}]);
 const c=await open();
 c.send(JSON.stringify({join:code}));
 assert.equal((await once(c,'close'))[0],1008);
 a.send('{"id":"abcdefghijk"}');
 assert.equal((await read(b)).id,'abcdefghijk');
 b.send('{"suggest":"abcdefghijk"}');
 assert.equal((await read(a)).suggest,'abcdefghijk');
 a.close();await once(b,'close');
});
test('Group capacity, private reconnect, removal and host shutdown',{timeout:6000},async t=>{
  const server=relay(0,['https://localhost'],500);
  t.after(()=>{for(const c of server.clients)c.terminate();server.close()});
  async function connect(message,expectClose=false){
    const s=new WebSocket('ws://127.0.0.1:'+server.address().port,{origin:'https://localhost'});
    await once(s,'open');
    const result=once(s,expectClose?'close':'message');
    s.send(JSON.stringify(message));
    const [frame]=await result;
    if(expectClose){assert.equal(frame,1008);return}
    return {s,...JSON.parse(frame)};
  }
  const host=await connect({create:true,capacity:5,reconnect:true});
  const join={join:host.code,reconnect:true};
  const guests=[];
  for(let i=0;i<4;i++)guests.push(await connect(join));
  assert.equal(new Set(guests.map(g=>g.resume)).size,4);
  await connect(join,true);
  guests[0].s.terminate();
  await connect({...join,resume:'wrong'},true);
  const back=await connect({...join,resume:guests[0].resume});
  const update=new Promise(resolve=>back.s.on('message',raw=>{
    if(JSON.parse(raw).id==='abcdefghijk')resolve();
  }));
  host.s.send('{"id":"abcdefghijk"}');
  await update;
  const gone=once(guests[1].s,'close');
  guests[1].s.close(1000);await gone;
  const replacement=await connect(join);
  const closed=once(replacement.s,'close');
  host.s.close(1000);await closed;
});
