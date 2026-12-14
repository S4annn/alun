import {randomBytes} from 'node:crypto';
import {WebSocketServer} from 'ws';

export function relay(port, origins, grace=45000){
  const rooms=new Map();
  const server=new WebSocketServer({port,maxPayload:4096,perMessageDeflate:false,
    verifyClient:({origin})=>origins.includes(origin)&&server.clients.size<500});
  server.on('connection',socket=>{
    let room,member,count=0,alive=true;
    const idle=setTimeout(()=>socket.close(1008),15000);
    const expiry=setTimeout(()=>socket.close(1000),4*3600000);
    const tick=setInterval(()=>{count=0},1000);
    const ping=setInterval(()=>{
      if(!alive)return socket.terminate();
      alive=false;socket.ping();
    },30000);
    socket.on('pong',()=>{alive=true});
    socket.on('error',()=>socket.terminate());
    const send=(s,data)=>{if(s?.readyState===1&&s.bufferedAmount<8192)s.send(JSON.stringify(data))};
    function end(){
      rooms.delete(room.code);
      clearTimeout(room.wait);
      clearTimeout(room.expiry);
      for(const m of room.members){
        clearTimeout(m.timer);
        m.socket?.close(1000);
      }
      room.members.clear();
    }
    function presence(){
      const online=[...room.members].filter(m=>m.socket?.readyState===1);
      for(const m of online)if(m.token)send(m.socket,{online:online.length,capacity:room.capacity});
    }
    function remove(){
      if(member===room.host||room.capacity===2)return end();
      room.members.delete(member);
      presence();
    }
    socket.on('close',code=>{
      clearTimeout(idle);clearTimeout(expiry);clearInterval(tick);clearInterval(ping);
      if(!member||member.socket!==socket||!room.members.has(member))return;
      member.socket=null;
      if(!member.token||code===1000||code===1008)return remove();
      member.timer=setTimeout(remove,grace);
      member.timer.unref();
      presence();
    });
    socket.on('message',(raw,binary)=>{
      if(binary||++count>6)return socket.close(1008);
      let msg;
      try{msg=JSON.parse(raw)}catch{return socket.close(1008)}
      if(room&&Number.isSafeInteger(msg?.ping)){
        socket.send(JSON.stringify({pong:msg.ping}));
        return;
      }
      if(!room){
        if(msg?.create===true){
          const code=randomBytes(9).toString('base64url');
          room={code,members:new Set(),capacity:msg.capacity===5?5:2};
          rooms.set(code,room);
          room.wait=setTimeout(end,300000);
          room.expiry=setTimeout(end,4*3600000);
          room.wait.unref();room.expiry.unref();
        }else{
          room=rooms.get(msg?.join);
          if(!room)return socket.close(1008);
          if(typeof msg.resume==='string'){
            member=[...room.members].find(m=>m.token&&m.token===msg.resume);
            if(!member)return socket.close(1008);
            clearTimeout(member.timer);
            const previous=member.socket;
            member.socket=socket;
            previous?.close(1000);
          }else if(room.members.size>=room.capacity||room.host.socket?.readyState!==1)return socket.close(1008);
        }
        clearTimeout(idle);
        if(!member){
          member={socket,token:msg.reconnect===true?randomBytes(24).toString('base64url'):null};
          room.members.add(member);
          if(!room.host)room.host=member;
        }
        if(member.token||member===room.host)send(socket,{code:room.code,...(member.token?{resume:member.token}:{}),capacity:room.capacity});
        if(room.members.size>=2){
          clearTimeout(room.wait);
          for(const m of room.members)send(m.socket,{ready:true});
          presence();
        }
        return;
      }
      if(!member||member.socket!==socket)return;
      if(msg?.leave===true)return socket.close(1000);
      if(member!==room.host){
        if(typeof msg?.suggest==='string'&&/^[\w-]{11}$/.test(msg.suggest))send(room.host.socket,{suggest:msg.suggest});
        return;
      }
      if(typeof msg?.id==='string'&&/^[\w-]{11}$/.test(msg.id))
        for(const m of room.members)if(m!==member)send(m.socket,{id:msg.id,title:msg.title,artist:msg.artist,time:msg.time,paused:msg.paused});
    });
  });
  return server;
}
if(process.argv[1]&&import.meta.url===(await import('node:url')).pathToFileURL(process.argv[1]).href)
  relay(Number(process.env.PORT||8787),(process.env.ORIGINS||'https://alun-music.vercel.app,https://localhost').split(','));
