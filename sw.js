// Lets the app be installed and open without a connection. It always tries the network first,
// so a new deploy shows up straight away. Live tournaments still need a connection.
const CACHE = 'padel-v1';
const SHELL = ['./', 'style.css', 'config.js', 'themes.js', 'avatars.js', 'rally.js', 'schedule.js', 'store.js', 'app.js', 'qrcode.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'fonts/figtree-latin.woff2', 'fonts/lilita-one-latin.woff2'];

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('padel-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const { request: r } = e;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy))); }
    return res;
  }).catch(async () => (await caches.match(r)) || Response.error()));
});
