const cacheName='alun-shell-12b';
const shell=['/','/style.css?v=12','/app.js?v=12','/profile.js?v=12','/config.js?v=12','/cloud.js?v=12','/catalog.json?v=3','/manifest.webmanifest','/icon192.png','/icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('alun-shell-')&&key!==cacheName).map(key=>caches.delete(key))))));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin||!shell.includes(url.pathname+url.search))return;
  e.respondWith(fetch(e.request).then(response=>{
    if(!response.ok)throw Error('Unavailable');
    return response;
  }).catch(()=>caches.match(e.request)));
});
