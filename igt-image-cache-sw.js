const CACHE_NAME='igt-portal-images-v1';
self.addEventListener('install',event=>{self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('igt-portal-images-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 const isImage=req.destination==='image'||/\.(?:png|jpe?g|webp|gif|avif|svg)(?:$|\?)/i.test(url.pathname+url.search);
 if(!isImage)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const cached=await cache.match(req,{ignoreSearch:false});
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if(response.ok||response.type==='opaque'){try{await cache.put(req,response.clone())}catch(e){}}
   return response;
  }catch(error){return cached||Response.error()}
 })())
});