// Only cache public illustrations. Never store member responses or journals.
const cacheName='eagles-art-v2';
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL('assets/',self.registration.scope).pathname)||!(/\.(gif|png|woff2)$/.test(u.pathname)))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const key=/\/growth-4\.(gif|png)$/.test(u.pathname)?u.href.split('?')[0]+'?art=two-feet-v1':event.request;
    const hit=await cache.match(key);
    if(hit)return hit;
    const response=await fetch(event.request);
    if(response.ok)await cache.put(key,response.clone());
    return response;
  })());
});
