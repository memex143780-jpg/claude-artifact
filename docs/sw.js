// يخزّن كل ملفات التطبيق ليعمل بدون إنترنت. بعد أي تعديل في docs شغّل: node tools/sw-version.js
const VERSION = '72443d6649f3';
const PREFIX = 'talab-ilm-', CACHE = PREFIX+VERSION;
const FILES = ['./','index.html','app.css','core.js','app.js','manifest.webmanifest','fonts/ar400.woff2','fonts/ar700.woff2','fonts/la400.woff2','fonts/la700.woff2','icons/180.png','icons/192.png','icons/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f,{cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PREFIX) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request,{ignoreSearch:true})).then(r => r || fetch(e.request)));
});
