/* 離線用：網頁本身「先抓網路、失敗用快取」，照片「先用快取」 */
const SHELL="trip-shell-v1",PHOTO="trip-photos-v1";
const FILES=["./","index.html","config.js","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==PHOTO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  if(u.hostname==="upload.wikimedia.org"){
    e.respondWith(caches.open(PHOTO).then(c=>c.match(r.url).then(hit=>hit||fetch(r.url,{mode:"cors"}).then(res=>{if(res.ok)c.put(r.url,res.clone());return res}).catch(()=>fetch(r)))));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(SHELL).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));
  }
});
