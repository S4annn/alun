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
  return {login,read,write,get connected(){return Date.now()<expires}};
})();
addEventListener('beforeinstallprompt',event=>{event.preventDefault();window.alunInstall=event});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});

