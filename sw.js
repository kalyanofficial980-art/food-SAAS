'use strict';
const CACHE='life-desk-assets-v1';
const ASSETS=['./','./index.html','./styles.css','./model.js','./app.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('life-desk-assets-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;const base=new URL(self.registration.scope);const allowed=ASSETS.map(p=>new URL(p,base).href);if(!allowed.includes(e.request.url)&&e.request.mode!=='navigate')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{})}return r}).catch(async()=>{const cached=await caches.match(e.request);if(cached)return cached;if(e.request.mode==='navigate'){const home=await caches.match(new URL('./index.html',base).href);if(home)return home}return Response.error()}))});
