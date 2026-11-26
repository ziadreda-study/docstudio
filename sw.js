const V='docstudio-29592b73';
const FILES=['./','index.html','app.js','style.css','manifest.webmanifest','icon-192.png','icon-512.png','lib/pdf-lib.min.js','lib/pptxgen.bundle.js','lib/jszip.min.js','fonts/cairo.ttf','fonts/tajawal-r.ttf','fonts/tajawal-b.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
