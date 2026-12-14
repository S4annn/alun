const assert=require('node:assert/strict');
const test=require('node:test');
const duo=require('../api/duo');

test('a transient cache miss on the first join does not invalidate the invite',async t=>{
  let reads=0;
  const cache={get:async()=>++reads===1?null:{updated:42}};
  const result=await duo.readSession(cache,'1ABCDEFG');
  assert.equal(result.updated,42);
  assert.equal(reads,2);
});

test('HTTPS duo handles joins, pause, late polls, departure and stale invitations',async t=>{
  const clock=Date.now();
  let elapsed=0;
  t.mock.method(Date,'now',()=>clock+elapsed);
  const host='a'.repeat(32),guest='b'.repeat(32),third='c'.repeat(32);
  let code;
  const send=async(op,token,state,status=200)=>{
    const res={setHeader(){},status(n){assert.equal(n,status);return this},json(v){return v}};
    return duo({method:'POST',body:{op,token,state,code}},res);
  };
  code=(await send('create',host)).code;
  assert.match(code,/^1[A-HJ-NP-Z2-9]{7}$/);
  assert.equal((await send('guest',guest)).connected,false);
  const track={id:'abcdefghijk',artist:'Example',title:'Example',time:1,paused:false};
  assert.equal((await send('host',host,track)).connected,true);
  elapsed+=8000;
  assert.equal((await send('guest',guest)).state.time,9);
  await send('guest',third,null,409);
  await send('host',host,{...track,paused:true,time:20});
  elapsed+=7000;
  assert.equal((await send('guest',guest)).state.time,20);
  await send('leave',guest);
  await send('host',host,track,404);
  code=(await send('create',host)).code;
  for(let i=0;i<10;i++){
    elapsed+=29000;
    await send('host',host);
  }
  elapsed+=11000;
  await send('guest',guest,null,404);
  code=(await send('create',host)).code;
  elapsed+=46000;
  await send('guest',guest,null,404);
});

test('both decks must be ready for the current round and share one deadline',async()=>{
  let code;
  const send=async(op,extra={})=>duo({method:'POST',body:{
    op,code,token:(op==='guest'?'d':'e').repeat(32),sync:true,...extra
  }},{setHeader(){},status(n){assert.equal(n,200);return this},json(x){return x}});
  code=(await send('create')).code;
  await send('guest');
  const state={id:'abcdefghijk',title:'Example',artist:'A',time:0,paused:true,round:'a'.repeat(16),ready:false};
  assert.equal((await send('host',{state})).startAt,null);
  await send('guest',{ready:state.round});
  assert.equal((await send('host',{state})).startAt,null);
  state.ready=true;
  const {startAt,now}=await send('host',{state});
  assert(startAt>now+1000);
  assert.equal((await send('guest',{ready:state.round})).startAt,startAt);
  assert.equal((await send('host',{state})).startAt,startAt);
  state.round='b'.repeat(16);
  assert.equal((await send('host',{state})).startAt,null);
  await send('leave');
});
