const CACHE_NAME = 'ft-mobile-shell-v1';
const APP_ROOT = '/free-time-mobile/';
const APP_FILES = [APP_ROOT, APP_ROOT + 'index.html', APP_ROOT + 'manifest.json', APP_ROOT + 'icons/icon-192.png', APP_ROOT + 'icons/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(APP_ROOT + 'index.html', copy));
      return response;
    }).catch(() => caches.match(APP_ROOT + 'index.html')));
    return;
  }
  if (new URL(request.url).pathname.startsWith(APP_ROOT)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
