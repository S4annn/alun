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
