// Oyunu cihazda saklar, internetsiz açar. Bu dosya sürüme göre değişmez: sayfa her açılışta internetten denetlenir, veri paketleri adları aynı kaldıkça yeniden indirilmez
const S='babaanne-sabit',P='bab-paket',EK=['manifest.json','simge-192.png','simge-512.png'];
const im=r=>r.headers.get('etag')||r.headers.get('last-modified')||Math.random();
const kisa=u=>{u=new URL(u);return u.pathname.split('/').pop()+u.search};
// sayfanın yeni hâlini al, değiştiyse sakla ve artık kullanılmayan paketleri sil
async function sayfa(){const c=await caches.open(S),o=await c.match('./'),y=await fetch(new Request('./',{cache:'no-cache'}));if(!y.ok)throw new Error('sayfa '+y.status);if(!o||im(o)!==im(y)){const k=y.clone(),m=await y.clone().text();await c.put('./',k);const p=await caches.open(P);for(const q of await p.keys())if(!m.includes(kisa(q.url)))await p.delete(q)}return y}
self.addEventListener('install',e=>e.waitUntil(caches.open(S).then(async c=>{await c.addAll(EK.map(u=>new Request(u,{cache:'reload'})));await sayfa()}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const r=await(await caches.open(S)).match('./'),m=r?await r.text():'',p=await caches.open(P);for(const n of await caches.keys())if(n.startsWith('babaanne-')&&n!==S){const c=await caches.open(n);for(const q of await c.keys())if(q.url.includes('.bin')&&m.includes(kisa(q.url))&&!await p.match(q))await p.put(q,await c.match(q)).catch(()=>{});await caches.delete(n)}await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('/index.html')){const g=sayfa();e.waitUntil(g.catch(()=>{}));e.respondWith((async()=>{const o=await(await caches.open(S)).match('./');if(!o)return g;return Promise.race([g.catch(()=>o),new Promise(r=>setTimeout(()=>r(o),6000))])})());return}
  if(u.pathname.endsWith('.bin')){e.respondWith((async()=>{const p=await caches.open(P),r=await p.match(e.request);if(r)return r;const y=await fetch(e.request);if(y.ok)e.waitUntil(p.put(e.request,y.clone()).catch(()=>{}));return y})());return}
  if(EK.some(f=>u.pathname.endsWith('/'+f)))e.respondWith(caches.open(S).then(async c=>await c.match(e.request)||fetch(e.request)))});
