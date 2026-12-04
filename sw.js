'use strict';
const PREFIX='kmbtr-shell-',CACHE=PREFIX+'dbf79ea5ef98';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png?v=2','./icons/icon-512.png?v=2','./icons/maskable-512.png?v=2','./icons/apple-touch-icon.png?v=2'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url),base=new URL(self.registration.scope);
 if(request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const allowed=new Set(ASSETS.map(path=>new URL(path,base).pathname));
 if(!allowed.has(url.pathname))return;
 // Only the app shell is cached. Live transport APIs always use the network.
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;}catch{const cached=await cache.match(request,{ignoreSearch:true});if(cached)return cached;if(request.mode==='navigate')return (await cache.match(new URL('./index.html',base).href))||Response.error();return Response.error();}})());
});
