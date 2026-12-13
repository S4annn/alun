// The original library remains available to the guest on this device.
const profiles = (() => {
  const form = document.querySelector('#welcomeForm');
  const nameField = form.elements.nickname;
  const password = form.elements.password;
  const notice = document.querySelector('#loginError');
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const bytes = size => crypto.getRandomValues(new Uint8Array(size));
  const encode = array => {
    let binary = '';
    for (let i = 0; i < array.length; i += 8192) {
      binary += String.fromCharCode(...array.subarray(i, i + 8192));
    }
    return btoa(binary);
  };
  const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
  let mode = 'guest';
  let pending = Promise.resolve();
  let failed = false;
  let current;

  function choose(next) {
    mode = next;
    const guest = mode === 'guest';
    const login = mode === 'login';
    document.querySelector('#welcomeTitle').textContent = login ? 'Selamat datang kembali' : guest ? 'Mau dipanggil siapa?' : 'Buat akun Alun';
    document.querySelector('#welcomeNote').textContent = guest
      ? 'Gunakan nama panggilan untuk mulai mendengarkan.'
      : 'Akun dan koleksi tersimpan di browser ini. Gunakan perangkat yang sama saat masuk.';
    document.querySelector('#enter').textContent = guest ? 'Mulai mendengarkan' : login ? 'Masuk' : 'Daftar';
    form.querySelectorAll('[data-mode]').forEach(button => button.hidden = button.dataset.mode === mode);
    password.closest('label').hidden = guest;
    password.disabled = guest;
    password.autocomplete = login ? 'current-password' : 'new-password';
    password.value = '';
    notice.textContent = '';
  }

  async function derive(secret, salt) {
    const material = await crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      {name:'PBKDF2', hash:'SHA-256', iterations:600000, salt},
      material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']
    );
  }

  async function seal(key, value, field) {
    const iv = bytes(12);
    const encrypted = await crypto.subtle.encrypt(
      {name:'AES-GCM', iv, additionalData:encoder.encode(field)}, key, encoder.encode(JSON.stringify(value))
    );
    return {iv:encode(iv), data:encode(new Uint8Array(encrypted))};
  }

  async function openValue(key, record, field) {
    const data = await crypto.subtle.decrypt(
      {name:'AES-GCM', iv:decode(record.iv), additionalData:encoder.encode(field)}, key, decode(record.data)
    );
    return JSON.parse(decoder.decode(data));
  }

  function storageError() {
    failed = true;
    document.querySelector('#storageError').hidden = false;
  }

  function guestProfile(name) {
    return {name, id:'guest', store:{
      get(field, fallback) {
        try {return JSON.parse(localStorage.getItem('alun:'+field)) ?? fallback}
        catch {return fallback}
      },
      set(field, value) {
        try {localStorage.setItem('alun:'+field, JSON.stringify(value))}
        catch {storageError()}
      }
    }};
  }

  async function account(name, secret, register) {
    const handle = 'alun-profile:'+name.normalize('NFKC').toLowerCase();
    const record = JSON.parse(localStorage.getItem(handle));
    if(register && record)throw Error('Nama sudah digunakan di browser ini. Pilih Masuk.');
    if(!register && !record)throw Error('Periksa nama dan kata sandi di browser ini.');
    const salt = record ? decode(record.salt) : bytes(16);
    const key = await derive(secret,salt);
    const identity = register
      ? {id:crypto.randomUUID(),name}
      : await openValue(key,record.identity,handle);
    if(register){
      const sealed = await seal(key,identity,handle);
      if(localStorage.getItem(handle))throw Error('Nama sudah digunakan.');
      localStorage.setItem(handle,JSON.stringify({salt:encode(salt),identity:sealed}));
    }
    const prefix = 'alun-data:'+identity.id+':';
    const cache = new Map();
    for(const item of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
      const field = item.slice(prefix.length);
      const value = await openValue(key,JSON.parse(localStorage.getItem(item)),field);
      cache.set(field,JSON.stringify(value));
    }
    return {...identity,store:{
      get(field,fallback){return cache.has(field) ? JSON.parse(cache.get(field)) : fallback},
      set(field,value){
        const raw = JSON.stringify(value);
        if(cache.get(field)===raw)return;
        cache.set(field,raw);
        pending = pending.then(async()=>{
          const encrypted = await seal(key,JSON.parse(raw),field);
          localStorage.setItem(prefix+field,JSON.stringify(encrypted));
        }).catch(storageError);
      }
    }};
  }

  function start(profile) {
    current = profile;
    form.reset();
    document.querySelector('#welcome').hidden = true;
    document.querySelector('#app').hidden = false;
    const script = document.createElement('script');
    script.src = 'app.js?v=12';
    script.onerror = () => {document.querySelector('#welcome').hidden=false;notice.textContent='Alun gagal dimuat. Muat ulang halaman.'};
    document.body.append(script);
  }

  form.addEventListener('click',event=>{
    const button=event.target.closest('[data-mode]');
    if(button)choose(button.dataset.mode);
  });
  form.onsubmit=async event=>{
    event.preventDefault();
    const name=nameField.value.trim();
    if(!name){notice.textContent='Isi nama panggilan dulu.';return}
    const submitMode=mode;
    form.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
      if(submitMode==='guest'){
        localStorage.setItem('alun-guest',name);
        start(guestProfile(name));
      }else{
        const profile=await account(name,password.value,submitMode==='register');
        localStorage.removeItem('alun-guest');
        localStorage.setItem('alun-last',profile.name);
        start(profile);
      }
    }catch(error){
      notice.textContent=error.name==='OperationError'?'Periksa nama dan kata sandi.':
        error.name==='Error'?error.message:'Penyimpanan browser tidak tersedia.';
    }finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}
  };
  function init(){
    let appearance;
    try{appearance=localStorage.getItem('alun-appearance')}catch{}
    document.documentElement.dataset.theme=appearance==='light'||(!appearance&&matchMedia('(prefers-color-scheme:light)').matches)?'light':'dark';
    if(window.ALUN_GOOGLE_CLIENT_ID){
      const googleButton=document.querySelector('#googleLogin');
      const script=document.createElement('script');
      script.src='https://accounts.google.com/gsi/client';
      script.onload=()=>googleButton.hidden=false;
      document.head.append(script);
      googleButton.onclick=async()=>{
        googleButton.disabled=true;
        try{
          const identity=await alunCloud.login();
          const prefix='alun-google:'+identity.id+':';
          localStorage.removeItem('alun-guest');
          start({...identity,google:true,store:{
            get(field,fallback){
              try{return JSON.parse(localStorage.getItem(prefix+field))??fallback}catch{return fallback}
            },
            set(field,value){try{localStorage.setItem(prefix+field,JSON.stringify(value))}catch{storageError()}}
          }});
        }catch(error){notice.textContent=error.message}
        finally{googleButton.disabled=false}
      };
    }
    const guest=localStorage.getItem('alun-guest');
    if(guest){start(guestProfile(guest));return}
    const previous=localStorage.getItem('alun-last');
    choose(previous?'login':'guest');
    nameField.value=previous||'';
  }
  async function logout(){
    await pending;
    if(failed && !confirm('Sebagian perubahan belum tersimpan. Tetap keluar?'))return;
    localStorage.removeItem('alun-guest');
    history.replaceState(null,'',location.pathname+location.search);
    location.reload();
  }
  return {init,logout,get active(){return current}};
})();
profiles.init();
