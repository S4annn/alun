import {randomBytes} from 'node:crypto';
import {WebSocketServer} from 'ws';

export function relay(port, origins){
  const rooms=new Map();
  const server=new WebSocketServer({port,maxPayload:4096,perMessageDeflate:false,
    verifyClient:({origin})=>origins.includes(origin)&&server.clients.size<500});
  server.on('connection',socket=>{
    let room,count=0,alive=true;
    const idle=setTimeout(()=>socket.close(1008),15000);
    const expiry=setTimeout(()=>socket.close(1000),4*3600000);
    const tick=setInterval(()=>{count=0},1000);
    const ping=setInterval(()=>{
      if(!alive)return socket.terminate();
      alive=false;socket.ping();
    },30000);
    socket.on('pong',()=>{alive=true});
    socket.on('error',()=>socket.terminate());
    socket.on('close',()=>{
      clearTimeout(idle);clearTimeout(expiry);clearInterval(tick);clearInterval(ping);
      if(!room)return;
      rooms.delete(room.code);
      for(const other of [room.host,room.guest])if(other&&other!==socket)other.close();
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
          room={code,host:socket};rooms.set(code,room);
          socket.send(JSON.stringify({code}));
          clearTimeout(idle);
          const wait=setTimeout(()=>{if(!room.guest)socket.close()},300000);
          socket.once('close',()=>clearTimeout(wait));
          return;
        }
        const match=rooms.get(msg?.join);
        if(!match||match.guest||match.host.readyState!==1)return socket.close(1008);
        clearTimeout(idle);
        room=match;room.guest=socket;
        for(const s of [socket,room.host])s.send('{"ready":true}');
        return;
      }
      if(!room.guest)return;
      if(socket===room.guest){
        if(typeof msg?.suggest==='string'&&/^[\w-]{11}$/.test(msg.suggest))room.host.send(JSON.stringify({suggest:msg.suggest}));
        return;
      }
      if(typeof msg?.id==='string'&&/^[\w-]{11}$/.test(msg.id)&&room.guest.bufferedAmount<8192)
        room.guest.send(raw.toString());
    });
  });
  return server;
}
if(process.argv[1]&&import.meta.url===(await import('node:url')).pathToFileURL(process.argv[1]).href)
  relay(Number(process.env.PORT||8787),(process.env.ORIGINS||'https://alun-music.vercel.app,https://localhost').split(','));
