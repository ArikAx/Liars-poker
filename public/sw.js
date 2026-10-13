/* Only public, non-personal offline assets enter this cache. Never cache
   game state, authenticated HTML, sign-in redirects, or mutations. */
const CACHE = 'liars-poker-offline-v1';
const OFFLINE = '/offline.html';
const ASSETS = [OFFLINE, '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async url => {
      const response = await fetch(new Request(url, {cache: 'reload', credentials: 'same-origin'}));
      const mime = response.headers.get('content-type') || '';
      if (!response.ok || response.redirected || (url.endsWith('.png') && !mime.startsWith('image/'))) throw new Error('Offline asset unavailable');
      await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('liars-poker-offline-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE)) || new Response('Offline. Please reconnect to play.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then(cached => cached || fetch(request)));
  }
});
