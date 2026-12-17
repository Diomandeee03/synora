// Populate atomically before switching. Each deployment path owns its caches.
const prefix='synora-'+self.registration.scope+'-'
const cacheName=prefix+'0.12.0'
const files=[
  "./index.html",
  "./manifest.webmanifest",
  "./synora-clean-loop.wav",
  "./synora-menu-015.webp",
  "./synora-gameplay-018.webp",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./src/camera.js",
  "./src/compat.js",
  "./src/game.js",
  "./src/profile.js",
  "./src/puzzle.js",
  "./src/render.js",
  "./src/sound.js",
  "./src/style.css",
  "./src/textures.js",
  "./src/words.js",
  "./assets/OFL.txt",
  "./assets/Outfit.ttf",
  "./assets/arrow.png",
  "./assets/cross.png",
  "./assets/end.png",
  "./assets/flow.wav",
  "./assets/fork.png",
  "./assets/impulse.wav",
  "./assets/linked0.png",
  "./assets/linked1.png",
  "./assets/linked2.png",
  "./assets/pierce.wav",
  "./assets/portal.png",
  "./assets/rotate.wav",
  "./assets/slide.png",
  "./assets/source.png",
  "./assets/tap.wav",
  "./assets/vortex0.webp",
  "./assets/vortex1.webp",
  "./assets/vortex2.webp",
  "./assets/vortex3.webp",
  "./assets/vortex4.webp",
  "./assets/vortex5.webp",
  "./assets/vortex6.webp",
  "./assets/vortex7.webp",
  "./assets/vortex8.webp",
  "./assets/wall.png"
]
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(files))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const target=req.mode==='navigate'?'./index.html':req
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(target,{ignoreSearch:true}))||fetch(req)))
})
