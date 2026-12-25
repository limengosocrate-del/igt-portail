const CACHE_NAME='igt-portal-assets-v32'; // Cache persistant conservé lors des mises à jour du script.
const SHELL_PATHS=new Set(['/igt-portail/','/igt-portail/index.html','/igt-portail']);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>(k.startsWith('igt-portal-images-')||k.startsWith('igt-portal-assets-'))&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 const path=url.pathname.toLowerCase();
 const isImage=req.destination==='image'||/\.(?:png|jpe?g|webp|gif|avif|svg)$/i.test(path);
 const isNewsImage=path.endsWith('/assets/images/communique-officiel-jours-feries-2026-2027.jpg')||path.endsWith('/assets/images/mission-terrain-sensibilisation-igt-rdc.jpg');
 if(url.origin!==self.location.origin&&!isImage)return;
 const isShell=req.mode==='navigate'&&url.origin===self.location.origin&&SHELL_PATHS.has(path);
 const isVideo=path.endsWith('/assets/videos/presentation-igt.mp4');
 const isPdf=/\/assets\/document-pdf\/.*\.pdf$/i.test(url.pathname);
 const isMap=path.endsWith('/assets/igt-rdc-map.webp.b64');
 const isStatic=/\.(?:css|js|mjs|woff2?|ttf|otf)$/i.test(path);
 if(!isShell&&!isImage&&!isVideo&&!isPdf&&!isMap&&!isStatic)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const cacheUrl=isImage&&!isNewsImage?new URL(url.origin+url.pathname):new URL(url.href);
  const key=new Request(cacheUrl.href,{method:'GET'});
  const cached=await cache.match(key);
  const makePartial=(blob,headers,range)=>{
   const m=/bytes=(\d*)-(\d*)/i.exec(range||'');
   if(!m)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   const start=m[1]?Number(m[1]):Math.max(0,blob.size-Number(m[2]));
   const end=m[2]?Math.min(Number(m[2]),blob.size-1):blob.size-1;
   if(start>end||start>=blob.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
   const h=new Headers(headers);h.set('Accept-Ranges','bytes');h.set('Content-Range','bytes '+start+'-'+end+'/'+blob.size);h.set('Content-Length',String(end-start+1));
   return new Response(blob.slice(start,end+1),{status:206,statusText:'Partial Content',headers:h});
  };
  const range=req.headers.get('range');
  if(isPdf||isVideo){
   // Cache-first : une vidéo complète déjà enregistrée n'est plus téléchargée à chaque actualisation.
   if(cached){if(range)return makePartial(await cached.clone().blob(),cached.headers,range);return cached}
   try{
    const headers=new Headers(req.headers);headers.delete('range');
    const response=await fetch(new Request(req,{headers,cache:'default'}));
    if(response.ok&&response.status===200){
     try{await cache.put(key,response.clone())}
     catch(error){console.warn(isVideo?'Mise en cache vidéo impossible':'Cache document indisponible',error)}
    }
    if(!response.ok||!range)return response;
    return makePartial(await response.clone().blob(),response.headers,range);
   }catch(error){return cached||Response.error()}
  }
  // Les deux images d’actualité sont toujours vérifiées sur le réseau avant d’utiliser une copie en cache.
  if(isNewsImage){
   try{
    const response=await fetch(new Request(req,{cache:'no-store'}));
    if((response.ok&&response.status===200)||response.type==='opaque'){
     try{await cache.put(key,response.clone())}catch(error){console.warn('Cache image actualité indisponible',error)}
    }
    return response;
   }catch(error){return cached||Response.error()}
  }
  // La page HTML est toujours vérifiée sur le réseau : une ancienne version ne peut pas remplacer la dernière publication.
  if(isShell){
   try{
    const response=await fetch(new Request(req,{cache:'no-store'}));
    if(response.ok){try{await cache.put(key,response.clone())}catch(error){console.warn('Cache portail indisponible',error)}}
    return response;
   }catch(error){return cached||Response.error()}
  }
  // Cache-first pour les ressources statiques et les images, avec récupération réseau si absentes.
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if((response.ok&&response.status===200)|| (isImage&&response.type==='opaque')){try{await cache.put(key,response.clone())}catch(error){console.warn('Cache ressource indisponible',error)}}
   return response;
  }catch(error){return Response.error()}
 })());
});
