// Uso offline. A ogni aggiornamento del gioco cambia VERSIONE: i progressi non vengono toccati.
const VERSIONE = 'versailles-1.2.17';
const FILE = ['./', 'index.html', 'mappa.js', 'trame.js', 'mondo.js', 'figure.js', 'volti.js', 'bella.js', 'sale.js', 'galleria.js', 'cornici.js', 'saloni.js', 'volta.js', 'fuori.js', 'fiamme.js', 'reggia.js', 'sculture.js', 'giardino.js', 'io.js', 'dati.js', 'diario.js', 'corte.js', 'avventura.js', 'capitolo1.js', 'capitolo2.js', 'borgo.js', 'attivita.js', 'suoni.js', 'vrpagine.js', 'vr.js', 'gioco.js', 'manifest.webmanifest', 'lib/three.min.js', 'lib/fell.woff2', 'lib/alegreya-500.woff2', 'lib/alegreya-800.woff2', 'icone/icona-192.png', 'icone/icona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('versailles-') && n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open(VERSIONE).then(c => c.put(e.request, k)); } return n; })));
});
