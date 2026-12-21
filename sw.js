const version='lexis-pages-v9-0'
const files=["./", "./192.png", "./512.png", "./app.js", "./chunks.js", "./dictionary.js", "./app.webmanifest", "./apple.png", "./audio.json", "./fsrs-license.txt", "./fsrs.mjs", "./guide.html", "./index.html", "./lessons.json", "./offline.html", "./offline.js", "./sound.js", "./state.js", "./style.css"]
const urls=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(urls.map(u=>new Request(u,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith('lexis-pages-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url);u.search=''
 if(e.request.method!=='GET'||!urls.includes(u.href))return
 e.respondWith((async()=> (await (await caches.open(version)).match(u.href))||fetch(e.request))())
})
