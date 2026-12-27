// Server per provare il gioco sul telefono, sulla stessa rete Wi-Fi. Uso: node strumenti/server-telefono.js <indirizzo del PC> <cartella dei risultati> [cartella della versione online]
// Serve solo le due cartelle del gioco, in lettura; accetta soltanto i numeri della misura. Si spegne da solo dopo tre ore.
const http = require('http'), fs = require('fs'), path = require('path'), [, , IP, ESITI, PRIMA] = process.argv, R = path.join(__dirname, '..', 'gioco'), VECCHIA = PRIMA && path.resolve(PRIMA);
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
http.createServer((q, s) => {
  if (q.method === 'POST') { if (q.url !== '/__misura') { s.writeHead(404); return s.end(); } let t = ''; q.on('data', d => { t += d; if (t.length > 60000) q.destroy(); }); q.on('end', () => { try { const e = JSON.parse(t), f = path.join(ESITI, 'misura-' + Date.now() + '.json'); fs.writeFileSync(f, JSON.stringify(e, null, 1)); console.log('arrivata', f); s.end('ok'); } catch (x) { s.writeHead(400); s.end(); } }); return; }
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch (e) { s.writeHead(400); return s.end(); } let base = R;
  if (VECCHIA && u.startsWith('/prima/')) { u = u.slice(6); if (!u.startsWith('/prova/fluidita')) base = VECCHIA; } const f = path.join(base, u.replace(/\/$/, '/index.html'));
  if (!f.startsWith(base + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'text/plain', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s);
}).listen(8126, IP, () => console.log('pronto su http://' + IP + ':8126/prova/fluidita.html')); setTimeout(() => process.exit(), 3 * 3600e3);
