// يخزّن كل ملفات التطبيق ليعمل بدون إنترنت. بعد أي تعديل في docs شغّل: node tools/sw-version.js
const VERSION = 'c8a0a3b49df0';
const PREFIX = 'talab-ilm-', CACHE = PREFIX+VERSION;
const FILES = ['./','index.html','app.css','core.js','hilm.js','soul.js','app.js','manifest.webmanifest','fonts/ar400.woff2','fonts/ar700.woff2','fonts/la400.woff2','fonts/la700.woff2','icons/book-180.png','icons/book-192.png','icons/book-512.png','icons/book-mask.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f,{cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PREFIX) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request,{ignoreSearch:true})).then(r => r || fetch(e.request)));
});
