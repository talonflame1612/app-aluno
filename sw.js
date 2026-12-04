/* Service worker: guarda os arquivos no aparelho para o app abrir sem internet.
   Ao atualizar o index.html, troque o número da versão abaixo (v1 -> v2) para forçar a atualização. */
const CACHE="area-aluno-v1";
const ARQUIVOS=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return; // fontes e outros sites seguem direto pela rede
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(cache=>{
    const rede=fetch(e.request).then(r=>{if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>cache||caches.match("./index.html"));
    return cache||rede; // abre rápido pelo cache e atualiza em segundo plano
  }));
});
