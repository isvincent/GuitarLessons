'use strict';

const RELEASE='pwa-v1.0.0';
const SCOPE=new URL(self.registration.scope);
const CACHE_PREFIX='guitar-lab::'+SCOPE.href+'::';
const CACHE_NAME=CACHE_PREFIX+RELEASE;
const absolute=path=>new URL(path,SCOPE).href;
const APP_PAGE=absolute('./index.html');
const APP_PATH=new URL(APP_PAGE).pathname;
const FILES=new Set([
  APP_PAGE,
  absolute('./assets/styles.css'),
  absolute('./assets/three.js'),
  absolute('./assets/app.js'),
  absolute('./assets/pwa.js'),
  absolute('./manifest.webmanifest'),
  absolute('./assets/icons/icon-192.png'),
  absolute('./assets/icons/icon-512.png'),
  absolute('./assets/icons/icon-maskable-512.png'),
  absolute('./assets/icons/apple-touch-icon.png')
]);

async function primeOfflineCache(){
  // 先驗證所有回應，登入頁、錯誤頁或部分資源下載都不能取代上一個版本。
  const files=await Promise.all([...FILES].map(async url=>{
    const response=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
    const canonicalHome=url===APP_PAGE&&response.url===SCOPE.href;
    if(!response.ok||(response.url!==url&&!canonicalHome)) throw new Error('無法快取 '+url);
    if(url===APP_PAGE&&!(await response.clone().text()).includes('name="guitar-lab-app" content="guitar-lab"')){
      throw new Error('首頁內容不符');
    }
    if(url!==APP_PAGE&&response.headers.get('content-type')?.includes('text/html')){
      throw new Error('資源內容不符 '+url);
    }
    return [url,response];
  }));
  const cache=await caches.open(CACHE_NAME);
  try{
    await Promise.all(files.map(([url,response])=>cache.put(url,response)));
  }catch(error){
    await caches.delete(CACHE_NAME);
    throw error;
  }
}
self.addEventListener('install',event=>{
  event.waitUntil(primeOfflineCache().then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith(CACHE_PREFIX)&&name!==CACHE_NAME).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});

async function networkOrOffline(request,fallback){
  try{
    const response=await fetch(request);
    // 401、403 和重新導向仍交給網站處理。
    if(response.status<500||response.redirected) return response;
    const cache=await caches.open(CACHE_NAME);
    return await cache.match(fallback)??response;
  }catch(error){
    const cache=await caches.open(CACHE_NAME);
    return await cache.match(fallback)??new Response('首次使用請先連線開啟吉他練習室。',{
      status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
    });
  }
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  if(url.origin!==SCOPE.origin) return;
  const navigation=request.mode==='navigate';
  if(navigation&&(url.pathname===SCOPE.pathname||url.pathname===APP_PATH)){
    event.respondWith(networkOrOffline(request,APP_PAGE));
  }else if(!navigation&&FILES.has(url.href)){
    event.respondWith(networkOrOffline(request,url.href));
  }
});
