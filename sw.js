const FILES = ["index.html", "app.js", "style.css", "strokes.json", "KleeOne-Regular.ttf", "manifest.json", "icon.png", "icon512.png", "KanjiVG.txt", "KanjiVG-LICENSE.txt", "OFL.txt"];

const PREFIX = 'kanji-app:' + self.registration.scope + ':';
const CACHE = PREFIX + '2c33985e105356f9';
const urls = new Set(FILES.map(file => new URL(file, self.registration.scope).href));
const index = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'}))))));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const nav = request.mode === 'navigate' && (url.pathname === new URL(self.registration.scope).pathname || url.pathname === new URL(index).pathname);
  if (!nav && !urls.has(request.url)) return;
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(nav ? index : request)) || fetch(request)));
});
