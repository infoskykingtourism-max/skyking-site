/* Dr. Mahdi: sayfa ağdan, internet yoksa önbellekten açılır. Google istekleri önbelleğe girmez. */
const CACHE='mahdi-v37';
const SHELL=['./','index.html','app.js','hatir.js','vardiya.js','eczane.js','kur.js','zxing.js','lang.js','tr.js','jspdf.js','shilan/index.html','shilan/icon-192.png','shilan.png','lg-women.svg','lg-sonar.svg','lg-lab.svg','lg-nurse.svg','lg-other.svg','s/duzen.html','s/pub.js','style.css','manifest.webmanifest','dr.jpg','o2.jpg','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mahdi-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
/* 37: vardiya adlari */
