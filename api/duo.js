// Short-lived two-device playback snapshots. Only the host writes playback state.
// Keep this function in a single region so both clients use the same regional cache.
const {getCache}=require('@vercel/functions');
const {randomBytes}=require('node:crypto');
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode=()=>'1'+Array.from(randomBytes(7),b=>alphabet[b%32]).join('');
const lifetime=300000;
const ttl=45;

// A fresh invitation can be scanned before the first cache write is visible.
async function readSession(cache,key){
  let value=await cache.get(key);
  for(const delay of [150,450]){
    if(value)break;
    await new Promise(resolve=>setTimeout(resolve,delay));
    value=await cache.get(key);
  }
  return value;
}

function snapshot(data){
  if(!data||typeof data.id!=='string'||!/^[\w-]{11}$/.test(data.id)||
     typeof data.title!=='string'||typeof data.artist!=='string'||
     typeof data.paused!=='boolean'||!Number.isFinite(data.time)||data.time<0||data.time>86400)return null;
  const round=typeof data.round==='string'&&/^[a-f0-9]{16}$/.test(data.round)&&data.paused?data.round:null;
  return {round,id:data.id,title:data.title.slice(0,140),artist:data.artist.slice(0,100),
    paused:data.paused,time:data.time};
}

module.exports=async function duo(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  if(req.method==='OPTIONS')return res.status(204).end();
  const reply=(status,data={})=>res.status(status).json(data);
  if(req.method!=='POST')return reply(405);
  const {op,code,token,state,ready,sync}=req.body||{};
  if(typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token))return reply(400);
  try{
    const cache=getCache({namespace:'alun-duo-v1'});
    const now=Date.now();
    if(op==='create'){
      const id=makeCode();
      if(await cache.get(id))return reply(409);
      await cache.set(id,{host:token,expires:now+lifetime,updated:now},{ttl});
      if((await readSession(cache,id))?.host!==token)return reply(503);
      return reply(200,{code:id});
    }
    if(typeof code!=='string'||!/^1[A-HJ-NP-Z2-9]{7}$/.test(code))return reply(400);
    const room=await readSession(cache,code);
    if(!room||now-room.updated>ttl*1000||(!room.guest&&now>room.expires))return reply(404);
    const guestKey=code+'-guest';
    if(op==='leave'){
      if(token===room.host||token===room.guest)await cache.delete(code);
      return reply(200);
    }
    if(op==='host'&&token===room.host){
      const guest=room.guest?await readSession(cache,guestKey):await cache.get(guestKey);
      if(room.guest&&(!guest||room.guest!==guest.token||now-guest.seen>ttl*1000))return reply(410);
      const next=snapshot(state);
      const prev=room.state;
      // One deadline per track load. Repeated host polls cannot move it forward.
      const startAt=next?.round&&guest?.ready===next.round&&state.ready===true?
        (prev?.round===next.round&&room.startAt||Date.now()+1500):null;
      const expected=prev?prev.time+(prev.paused?0:(now-room.updated)/1000):0;
      if(next?.round!==prev?.round||startAt!==room.startAt||now-room.updated>12000||(!room.guest&&guest)||next?.id!==prev?.id||
          next?.paused!==prev?.paused||(next&&Math.abs(next.time-expected)>0.7)){
        await cache.set(code,{...room,startAt,guest:guest?.token||null,state:next,updated:now},{ttl});
      }
      return reply(200,{connected:!!guest,sync:!!guest?.sync,round:next?.round,startAt,now:Date.now()});
    }
    if(op!=='guest'||room.host===token)return reply(403);
    const guest=await cache.get(guestKey);
    if((room.guest&&room.guest!==token)||(guest&&guest.token!==token))return reply(409);
    const prepared=ready&&ready===room.state?.round?ready:null;
    if(!guest||now-guest.seen>12000||guest.ready!==prepared)
      await cache.set(guestKey,{token,seen:now,ready:prepared,sync:sync===true},{ttl});
    if(!room.guest)return reply(200,{connected:false});
    const current=room.state?{...room.state}:null;
    const sent=Date.now();
    if(current&&!current.paused)current.time+=(sent-room.updated)/1000;
    return reply(200,{connected:true,state:current,startAt:room.startAt,now:sent});
  }catch{return reply(503)}
};
module.exports.readSession=readSession;
