// The access token stays in memory for the current Google session.
window.alunCloud=(()=>{
  let access,expires=0,fileId;
  const scope='openid profile https://www.googleapis.com/auth/drive.appdata';
  async function request(url,options={}){
    const result=await fetch(url,{signal:AbortSignal.timeout(10000),...options,headers:{...options.headers,Authorization:'Bearer '+access}});
    if(!result.ok){if(result.status===401)expires=0;throw Error('Google Drive tidak dapat diakses.')}
    return result.json();
  }
  async function login(expected){
    if(!window.google?.accounts?.oauth2)throw Error('Google belum tersedia. Coba lagi.');
    const auth=await new Promise((resolve,reject)=>{
      const client=google.accounts.oauth2.initTokenClient({
        client_id:window.ALUN_GOOGLE_CLIENT_ID,scope,
        callback:data=>data.error?reject(Error('Akses Google belum diberikan.')):resolve(data),
        error_callback:()=>reject(Error('Login Google dibatalkan.'))
      });
      client.requestAccessToken();
    });
    access=auth.access_token;expires=0;
    const user=await request('https://openidconnect.googleapis.com/v1/userinfo');
    if(!user.sub||expected&&expected!==user.sub)throw Error('Pilih akun Google yang sama.');
    expires=Date.now()+(Number(auth.expires_in)-60)*1000;
    return {name:user.name||'Pendengar',id:user.sub};
  }
  const drive='https://www.googleapis.com/drive/v3/files';
  const name='alun-collection.json';
  async function read(){
    const params=new URLSearchParams({spaces:'appDataFolder',q:"name = '"+name+"' and trashed = false",fields:'files(id)',orderBy:'modifiedTime desc'});
    const {files}=await request(drive+'?'+params);
    fileId=files[0]?.id;
    return fileId?request(drive+'/'+encodeURIComponent(fileId)+'?alt=media'):null;
  }
  async function write(data){
    const metadata=fileId?{name}:{name,parents:['appDataFolder']};
    const url='https://www.googleapis.com/upload/drive/v3/files'+(fileId?'/'+encodeURIComponent(fileId):'')+'?uploadType=multipart';
    // Drive uses multipart/related, not multipart/form-data.
    const boundary='alun'+crypto.randomUUID();
    const parts=[];
    for(const part of [metadata,data])parts.push('--'+boundary+'\r\nContent-Type: application/json\r\n\r\n',JSON.stringify(part),'\r\n');
    parts.push('--'+boundary+'--');
    const result=await request(url,{method:fileId?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:new Blob(parts)});
    fileId=result.id;
  }
    let youtubeToken,spotifyToken;
  async function providerJSON(url,token){
    const r=await fetch(url,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(12000),redirect:'error'});
    if(!r.ok)throw Error();
    return r.json();
  }
  // Keep credentials on the original endpoint even when a provider returns a next URL.
  async function pages(endpoint,token){
    const url=new URL(endpoint),seen=new Set(),items=[];
    for(;;){
      if(seen.has(url.href)||seen.size>=200)throw Error('Pagination limit');
      seen.add(url.href);
      const data=await providerJSON(url.href,token);
      if(!Array.isArray(data.items))throw Error('Invalid page');
      items.push(...data.items);
      if(data.nextPageToken)url.searchParams.set('pageToken',data.nextPageToken);
      else if(data.next){
        const next=new URL(data.next);
        const offset=next.searchParams.get('offset');
        if(next.origin!==url.origin||next.pathname!==url.pathname||!/^\d+$/.test(offset))throw Error('Invalid page');
        url.searchParams.set('offset',offset);
      }else return {items};
    }
  }
  async function youtubeLists(){
    youtubeToken=await new Promise((resolve,reject)=>{
      google.accounts.oauth2.initTokenClient({client_id:window.ALUN_GOOGLE_CLIENT_ID,
        scope:'https://www.googleapis.com/auth/youtube.readonly',include_granted_scopes:false,
        callback:r=>r.access_token?resolve(r.access_token):reject(Error()),error_callback:reject}).requestAccessToken();
    });
    const result=await pages('https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50',youtubeToken);
    return result.items.map(p=>({id:p.id,name:p.snippet.title}));
  }
  async function youtubeTracks(id){
    const result=await pages('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId='+encodeURIComponent(id),youtubeToken);
    return result.items.filter(r=>r?.snippet?.resourceId?.videoId).map(({snippet:s})=>({id:s.resourceId.videoId,snippet:{...s,channelTitle:s.videoOwnerChannelTitle||s.channelTitle}}));
  }
  const base64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const redirect_uri=location.origin+'/app';
  async function spotifyLogin(){
    const client_id=window.ALUN_SPOTIFY_CLIENT_ID;
    const code_verifier=base64(crypto.getRandomValues(new Uint8Array(48))),state=crypto.randomUUID();
    const code_challenge=base64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code_verifier))));
    sessionStorage.setItem('alunPKCE',JSON.stringify({state,code_verifier,at:Date.now()}));
    location.assign('https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id,redirect_uri,state,code_challenge,code_challenge_method:'S256',response_type:'code',scope:'playlist-read-private playlist-read-collaborative user-library-read'}));
  }
  async function finishSpotify(){
    const client_id=window.ALUN_SPOTIFY_CLIENT_ID;
    const q=new URLSearchParams(location.search),saved=JSON.parse(sessionStorage.getItem('alunPKCE'));
    sessionStorage.removeItem('alunPKCE');history.replaceState(null,'',redirect_uri);
    if(!saved||saved.state!==q.get('state')||Date.now()-saved.at>600000||!q.get('code'))throw Error();
    const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({
      client_id,redirect_uri,code:q.get('code'),grant_type:'authorization_code',code_verifier:saved.code_verifier})});
    if(!r.ok)throw Error();
    spotifyToken=(await r.json()).access_token;
  }
  async function spotifyLists(){
    const result=await pages('https://api.spotify.com/v1/me/playlists?limit=50',spotifyToken);
    return [{name:'Liked Songs',id:'0000000000000000000000'},...result.items.filter(p=>p&&/^[a-zA-Z0-9]{22}$/.test(p.id))];
  }
  async function spotifyTracks(id){
    const path=id==='0000000000000000000000'?'me/tracks':'playlists/'+encodeURIComponent(id)+'/items';
    const data=await pages('https://api.spotify.com/v1/'+path+'?limit=50',spotifyToken);
    return data.items.map(row=>row?.item||row?.track).filter(t=>t?.type==='track'&&Array.isArray(t.artists)).map(t=>({
      kind:'track',id:t.id,name:t.name,artist:t.artists.map(a=>a.name).join(', '),seconds:t.duration_ms/1000,image:t.album?.images?.[0]?.url
    }));
  }
  return {youtubeLists,youtubeTracks,spotifyLogin,finishSpotify,spotifyLists,spotifyTracks,login,read,write,get connected(){return Date.now()<expires}};
})();
addEventListener('beforeinstallprompt',event=>{event.preventDefault();window.alunInstall=event});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});


window.alunSettings.then(()=>{
if(window.ALUN_GOOGLE_CLIENT_ID&&window.Capacitor?.getPlatform?.()!=='android'){
  const script=document.createElement('script');
  script.src='https://accounts.google.com/gsi/client';script.async=true;document.head.append(script);
}
});
