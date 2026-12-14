// Browser configuration is public. Keep provider secrets in server environment variables.

window.ALUN_GOOGLE_CLIENT_ID = "";
window.ALUN_ROOMS_URL = "";
window.ALUN_SPOTIFY_CLIENT_ID = "";
window.ALUN_AUTH_ORIGIN = "";
window.ALUN_AUTH_PUBLIC_KEY = "";

// Load deployment settings in parallel with the catalog. Offline guest mode needs none.
window.alunSettings=(async()=>{
  const host=window.Capacitor?.getPlatform?.()==='android'?'https://alun-music.vercel.app':'';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),6000);
  try{
    const response=await fetch(host+'/api/integrations',{credentials:'omit',signal:controller.signal});
    if(!response.ok)return;
    const settings=await response.json();
    for(const name of ['ALUN_GOOGLE_CLIENT_ID','ALUN_SPOTIFY_CLIENT_ID','ALUN_AUTH_ORIGIN','ALUN_AUTH_PUBLIC_KEY','ALUN_ROOMS_URL']){
      if(!window[name]&&typeof settings[name]==='string')window[name]=settings[name];
    }
  }catch{}finally{clearTimeout(timer)}
})();
