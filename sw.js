const CACHE_NAME="mygoals-v1";
const ASSETS=["./","./index.html","./manifest.json"];
self.addEventListener("install",e=>{
e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
if(e.request.method!=="GET")return;
e.respondWith(caches.match(e.request).then(cached=>{
if(cached)return cached;
return fetch(e.request).then(res=>{
if(res&&res.status===200&&res.type==="basic"){
const clone=res.clone();
caches.open(CACHE_NAME).then(c=>c.put(e.request,clone));
}
return res;
}).catch(()=>{if(e.request.mode==="navigate")return caches.match("./index.html")});
}));
});
self.addEventListener("notificationclick",e=>{
e.notification.close();
e.waitUntil(clients.matchAll({type:"window"}).then(list=>{
for(const c of list)if("focus" in c)return c.focus();
if(clients.openWindow)return clients.openWindow("./index.html");
}));
});