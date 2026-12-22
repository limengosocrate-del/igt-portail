const CACHE_NAME='igt-portal-assets-v4'; // Conserve les images déjà mises en cache.
self.addEventListener('install',event=>{self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>(k.startsWith('igt-portal-images-')||k.startsWith('igt-portal-assets-'))&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);
 const isImage=req.destination==='image'||/\.(?:png|jpe?g|webp|gif|avif|svg)(?:$|\?)/i.test(url.pathname+url.search);
 const isVideo=url.pathname.endsWith('/assets/videos/presentation-igt.mp4');if(!isImage&&!isVideo)return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);const key=new Request(url.href,{method:'GET'});let cached=await cache.match(key);
  const partial=(blob,headers,range)=>{const m=/bytes=(\d*)-(\d*)/i.exec(range||'');if(!m)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});const start=m[1]?Number(m[1]):Math.max(0,blob.size-Number(m[2]));const end=m[2]?Math.min(Number(m[2]),blob.size-1):blob.size-1;if(start>end||start>=blob.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});const h=new Headers(headers);h.set('Accept-Ranges','bytes');h.set('Content-Range','bytes '+start+'-'+end+'/'+blob.size);h.set('Content-Length',String(end-start+1));return new Response(blob.slice(start,end+1),{status:206,statusText:'Partial Content',headers:h});};
  if(cached){if(!isVideo)return cached;const range=req.headers.get('range');if(!range)return cached;return partial(await cached.blob(),cached.headers,range);}
  try{if(isVideo){const range=req.headers.get('range');const h=new Headers(req.headers);h.delete('range');const response=await fetch(new Request(req,{headers:h,cache:'no-store'}));if(response.ok&&response.status===200){try{await cache.put(key,response.clone())}catch(e){}}if(!response.ok||!range)return response;return partial(await response.clone().blob(),response.headers,range);}
   const response=await fetch(req);if(response.ok||response.type==='opaque'){try{await cache.put(key,response.clone())}catch(e){}}return response;
  }catch(error){return cached||Response.error();}
 })());
});