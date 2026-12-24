// Uso offline. A ogni aggiornamento del gioco cambia VERSIONE: i progressi non vengono toccati.
const VERSIONE = 'versailles-1.2.18';
const FILE = ['./', 'index.html', 'mappa.js', 'trame.js', 'mondo.js', 'figure.js', 'volti.js', 'bella.js', 'sale.js', 'galleria.js', 'cornici.js', 'saloni.js', 'volta.js', 'guerra.js', 'fuori.js', 'natura.js', 'stoviglie.js', 'cibi.js', 'mobilia.js', 'strumenti.js', 'fiamme.js', 'reggia.js', 'sculture.js', 'giardino.js', 'io.js', 'dati.js', 'diario.js', 'corte.js', 'avventura.js', 'capitolo1.js', 'capitolo2.js', 'borgo.js', 'attivita.js', 'suoni.js', 'dialoghi.js', 'vrpagine.js', 'vr.js', 'gioco.js', 'manifest.webmanifest', 'lib/three.min.js', 'lib/fell.woff2', 'lib/alegreya-500.woff2', 'lib/alegreya-800.woff2', 'icone/icona-192.png', 'icone/icona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('versailles-') && n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/voci\/[\w-]+\.bin$/.test(e.request.url)) { e.respondWith(caches.open('voci-reggia').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; })))); return; } // le voci non si riscaricano a ogni versione
  if (/\/voci\/indice\.json$/.test(e.request.url)) { e.respondWith(fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open('voci-reggia').then(c => c.put(e.request, k)); } return n; }).catch(() => caches.open('voci-reggia').then(c => c.match(e.request)).then(r => r || Response.error()))); return; }
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open(VERSIONE).then(c => c.put(e.request, k)); } return n; })));
});
