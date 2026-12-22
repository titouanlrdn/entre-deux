const PREFIXE = 'entre-deux-';
const VERSION = PREFIXE + '5';
const FICHIERS = ['./', 'index.html', 'sync.js', 'cadeau.js', 'supabase.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// Chrono partage la même adresse : ne supprimer que nos propres caches
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXE) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Réseau d'abord (toujours la dernière version), copie locale si pas de connexion ou trop lent
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json')) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const cle = e.request.mode === 'navigate' ? 'index.html' : e.request;
    const reseau = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(cle, r.clone()); return r; });
    const local = await c.match(cle);
    if (!local) return reseau;
    return Promise.race([reseau.catch(() => local), new Promise(ok => setTimeout(() => ok(local), 3000))]);
  })());
});
