// Busca sempre a versão nova; sem internet, usa a última guardada.
const CACHE = 'fast-post';
const BASE = ['./', 'estilo.css', 'js/app.js', 'js/arte.js', 'js/texto.js', 'js/tema.js', 'js/nichos.js', 'js/perfis.js', 'js/fotos.js', 'js/sugestoes.json', 'fontes/archivo.woff2', 'fontes/league-gothic.woff2', 'fontes/young-serif.woff2', 'icones/marca.svg', 'app.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
