'use strict';
// Cache only this app's public, self-contained wheel page. Never auth or records.
const PREFIX='alexithymia-wheel-shell-',CACHE=PREFIX+'20261229-v1';
const HOME=new URL('./',self.registration.scope),INDEX=new URL('index.html',HOME);
const isShell=url=>url.origin===HOME.origin&&(url.pathname===HOME.pathname||url.pathname===INDEX.pathname);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const response=await fetch(HOME.href,{cache:'reload',credentials:'omit'});if(!response.ok||!isShell(new URL(response.url)))throw Error('Shell unavailable');const cache=await caches.open(CACHE);await cache.put(HOME.href,response);await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||event.request.mode!=='navigate'||!isShell(url))return;event.respondWith((async()=>{try{const response=await fetch(event.request);if(response.ok&&isShell(new URL(response.url))){try{const cache=await caches.open(CACHE);await cache.put(HOME.href,response.clone())}catch{}return response}if(response.status<500)return response}catch{}const cache=await caches.open(CACHE),saved=await cache.match(HOME.href);return saved||new Response('Alexithymia precisa ser aberto com internet pelo menos uma vez.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})})())});
