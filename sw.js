// Soska Zal — offline keş
const CACHE = 'soskazal-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png', './fonts.css',
  './fonts/rubik-400-latin-ext.woff2', './fonts/rubik-400-latin.woff2', './fonts/rubik-500-latin-ext.woff2', './fonts/rubik-500-latin.woff2', './fonts/rubik-600-latin-ext.woff2', './fonts/rubik-600-latin.woff2', './fonts/rubik-700-latin-ext.woff2', './fonts/rubik-700-latin.woff2', './fonts/unbounded-500-latin-ext.woff2', './fonts/unbounded-500-latin.woff2', './fonts/unbounded-700-latin-ext.woff2', './fonts/unbounded-700-latin.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'no-cache'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(e.request, {cache: 'no-cache'}).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
  } else {
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => new Response('', {status: 408})))
    );
  }
});
