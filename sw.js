const V='buscador-v12';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',"p/blancos.jpg","p/china.jpg","p/dacor.jpg","p/despiece.jpg","p/export2.jpg","p/export3.jpg","p/pulido.jpg","p/rojos.jpg","p/sangrado.jpg","p/zl.jpg"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
// Red primero; la copia guardada solo si no hay conexión o la red falla.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const r=await fetch(e.request,{cache:'no-cache'});
      if(r&&r.ok){
        const c=await caches.open(V);
        c.put(e.request,r.clone()).catch(()=>{});
      }
      return r;
    }catch(err){
      const c=await caches.match(e.request,{ignoreSearch:true});
      if(c)return c;
      if(e.request.mode==='navigate'){
        const i=await caches.match('index.html');
        if(i)return i;
      }
      return Response.error();
    }
  })());
});
