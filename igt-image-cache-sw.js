const CACHE_NAME='igt-portal-assets-v6';
const SHELL_PATHS=new Set(['/igt-portail/','/igt-portail/index.html','/igt-portail']);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>(k.startsWith('igt-portal-images-')||k.startsWith('igt-portal-assets-'))&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==self.location.origin)return;
 const path=url.pathname.toLowerCase();
 const isShell=req.mode==='navigate'&&SHELL_PATHS.has(path);
 const isImage=req.destination==='image'||/\\.(?:png|jpe?g|webp|gif|avif|svg)$/i.test(path);
 const isVideo=path.endsWith('/assets/videos/presentation-igt.mp4');
 const isPdf=/\\/assets\\/document-pdf\\/.*\\.pdf$/i.test(url.pathname);
 const isMap=path.endsWith('/assets/igt-rdc-map.webp.b64');
 const isStatic=/\\.(?:css|js|mjs|woff2?|ttf|otf)$/i.test(path);
 if(!isShell&&!isImage&&!isVideo&&!isPdf&&!isMap&&!isStatic)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const key=new Request(url.origin+url.pathname,{method:'GET'});
  const cached=await cache.match(key);
  const refresh=async()=>{
   try{const response=await fetch(req,{cache:'no-cache'});if(response.ok&&response.status===200)await cache.put(key,response.clone());return response}catch(error){return null}
  };
  const makePartial=(blob,headers,range)=>{
   const m=/bytes=(\\d*)-(\\d*)/i.exec(range||'');
   if(!m)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   const start=m[1]?Number(m[1]):Math.max(0,blob.size-Number(m[2]));
   const end=m[2]?Math.min(Number(m[2]),blob.size-1):blob.size-1;
   if(start>end||start>=blob.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   const h=new Headers(headers);h.set('Accept-Ranges','bytes');h.set('Content-Range','bytes '+start+'-'+end+'/'+blob.size);h.set('Content-Length',String(end-start+1));
   return new Response(blob.slice(start,end+1),{status:206,statusText:'Partial Content',headers:h});
  };
  const range=req.headers.get('range');
  if(isPdf||isVideo){
   if(cached){if(range)return makePartial(await cached.clone().blob(),cached.headers,range);return cached}
   try{
    const headers=new Headers(req.headers);headers.delete('range');
    const response=await fetch(new Request(req,{headers,cache:'no-cache'}));
    if(response.ok&&response.status===200){try{await cache.put(key,response.clone())}catch(error){console.warn('Cache document indisponible',error)}}
    if(!response.ok||!range)return response;
    return makePartial(await response.clone().blob(),response.headers,range);
   }catch(error){return cached||Response.error()}
  }
  // Le portail et les ressources locales sont conservés. Au retour, le cache
  // répond immédiatement et une mise à jour discrète se fait en arrière-plan.
  if(cached){event.waitUntil(refresh());return cached}
  const response=await refresh();return response||Response.error();
 })());
});
