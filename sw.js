const V='jt-v7',CORE=['./','app.html','legal.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok?c.put(u,r):null).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('admin.html')||u.pathname.startsWith('/api/'))return;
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
self.addEventListener('push',e=>{
 let d={title:'JEE Tracker',body:'You have a new update.',url:'/app.html'};
 try{ if(e.data) d=Object.assign(d, e.data.json()); }catch(err){ if(e.data) d.body=e.data.text(); }
 e.waitUntil(self.registration.showNotification(d.title,{
  body:d.body, icon:'icon-192.png', badge:'icon-192.png', data:{url:d.url||'/app.html'}, vibrate:[150,80,150]
 }));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const target=(e.notification.data&&e.notification.data.url)||'/app.html';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const c of list){ if(c.url.includes('app.html')&&'focus' in c) return c.focus(); }
  return clients.openWindow(target);
 }));
});