const V='jt-v6',CORE=['./','app.html','legal.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok?c.put(u,r):null).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('admin.html'))return;
 const isHtml=r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname==='/';
 e.respondWith(fetch(isHtml?new Request(r,{cache:'no-cache'}):r).then(res=>{
  if(res.status===200){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{});}
  return res;
 }).catch(()=>caches.match(r).then(m=>{
  if(m)return m;
  if(r.mode==='navigate')return caches.match(u.pathname.endsWith('app.html')?'app.html':u.pathname.endsWith('legal.html')?'legal.html':'./');
  return Response.error();
 })));
});
```
