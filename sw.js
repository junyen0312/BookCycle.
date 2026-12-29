const base=new URL('./',self.location.href)
const version='bookcycle-pages-v1'
const files=['./','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'].map(f=>new URL(f,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('bookcycle-pages-')&&name!==version)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url)
 if(event.request.method!=='GET'||u.origin!==base.origin)return
 const url=u.pathname===base.pathname+'index.html'?base.href:u.origin+u.pathname
 if(!files.includes(url))return
 event.respondWith((async()=>{
  const c=await caches.open(version)
  const cached=await c.match(url)
  if(cached&&url!==base.href)return cached
  try{
   const r=await fetch(event.request,{cache:'no-cache',signal:AbortSignal.timeout(6000)})
   if(r.ok&&!r.redirected){await c.put(url,r.clone());return r}
   return cached||r
  }catch(e){return cached||Response.error()}
 })())
})
