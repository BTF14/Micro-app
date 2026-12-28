const CACHE_NAME="micro-app-shell-v1";
const MAX_HASHED_ASSETS=40;
const pruneHashedAssets=async cache=>{
 try{
  const keys=await cache.keys();
  const assetKeys=keys.filter(entry=>new URL(entry.url).pathname.startsWith("/assets/"));
  if(assetKeys.length>MAX_HASHED_ASSETS)await Promise.all(assetKeys.slice(0,assetKeys.length-MAX_HASHED_ASSETS).map(entry=>cache.delete(entry)));
 }catch{/* ignore quota/cleanup errors */}
};
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);try{const response=await fetch("/index.html",{cache:"no-cache"});if(response.ok)await cache.put("/index.html",response);}catch{/* fallback will be populated on next successful install */}await self.skipWaiting();})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith("micro-app-shell-")&&n!==CACHE_NAME).map(n=>caches.delete(n)));await self.clients.claim();})()));
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin||url.searchParams.has("auth_error")||/^\/(?:api|auth)(?:\/|$)/.test(url.pathname))return;
 if(request.mode==="navigate"){event.respondWith((async()=>{try{return await fetch(request);}catch{const cached=await caches.match("/index.html",{cacheName:CACHE_NAME});return cached||Response.error();}})());return;}
 const hashedAsset=url.pathname.startsWith("/assets/");
 const staleWhileRevalidate=url.pathname==="/manifest.webmanifest"||url.pathname==="/favicon.svg"||/^\/icon-[^/]+\.png$/.test(url.pathname)||url.pathname==="/apple-touch-icon.png";
 if(!hashedAsset&&!staleWhileRevalidate)return;
 const cachePromise=caches.open(CACHE_NAME);
 const update=()=>fetch(request).then(async response=>{if(response.ok&&response.type==="basic")await(await cachePromise).put(request,response.clone());return response;});
 if(hashedAsset){
  let pruned;
  const responsePromise=cachePromise.then(async cache=>{
   const hit=await cache.match(request);
   if(hit)return hit;
   const response=await fetch(request);
   if(response.ok&&response.type==="basic"){
    await cache.put(request,response.clone());
    pruned=pruneHashedAssets(cache);
   }
   return response;
  });
  event.waitUntil(responsePromise.then(()=>pruned).catch(()=>undefined));
  event.respondWith(responsePromise.catch(()=>Response.error()));
  return;
 }
 const refresh=update();
 const cached=cachePromise.then(cache=>cache.match(request));
 event.waitUntil(refresh.then(()=>undefined).catch(()=>undefined));
 event.respondWith(cached.then(hit=>hit||refresh).catch(()=>Response.error()));
});
