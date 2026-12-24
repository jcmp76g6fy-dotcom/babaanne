// oyunu cihazda saklar, internetsiz açar
const V='babaanne-e01c82bc8b';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./','manifest.json','simge-192.png','simge-512.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('babaanne-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const s=e.request.mode==='navigate'||u.pathname.endsWith('/index.html')?'./':e.request;e.respondWith(caches.open(V).then(c=>c.match(s)).then(r=>r||fetch(e.request)))});
