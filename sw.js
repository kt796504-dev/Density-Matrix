const root=self.registration.scope
const key='the-destiny-v1-'+root
const assets=['./','site.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,root).href)
const index=new URL('index.html',root).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(assets)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.hash=''
 if(req.mode==='navigate')url.search=''
 const target=url.href===index?root:url.href
 if(!assets.includes(target))return
 event.respondWith((async()=>{
 const cache=await caches.open(key)
 try{
   const res=await fetch(req)
   if(res.ok&&!res.redirected)await cache.put(target,res.clone()).catch(()=>{})
   if(res.status>=500)return await cache.match(target)||res
   return res
 }catch(e){const saved=await cache.match(target);if(saved)return saved;throw e}
 })())
})
