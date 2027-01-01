// Offline cache: app shell is precached; the photo textures (tex/) live in their own cache so an update does not download them again.
const VER = 'grit-trail-v11';
const TEXC = 'grit-tex-1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './vendor/three.min.js', './install.js', './shots/1.jpg', './shots/2.jpg', './shots/3.jpg', './shots/4.jpg', './shots/5.jpg', './shots/s1.jpg', './shots/s2.jpg', './shots/s3.jpg', './shots/s4.jpg', './shots/s5.jpg', './shots/s6.jpg', './shots/s7.jpg', './shots/s8.jpg', './shots/s9.jpg', './shots/s10.jpg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VER).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^grit-/.test(k) && k !== VER && k !== TEXC).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  if (!sameOrigin) return;
  const box = url.pathname.indexOf('/tex/') >= 0 ? TEXC : VER;
  if (req.mode === 'navigate' || (sameOrigin && url.pathname.endsWith('index.html'))) {
    // network first so updates arrive, cache as fallback
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VER).then((c) => c.put('./index.html', cp)); return r; })
      .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r && r.ok) { const cp = r.clone(); caches.open(box).then((c) => c.put(req, cp)); }
    return r;
  })));
});
