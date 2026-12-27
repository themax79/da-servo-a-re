// Scrive gioco/programmi.json, l'elenco dei programmi della scheda grafica da preparare all'avvio. Uso, con il gioco acceso da strumenti/server.js: node strumenti/programmi.js
// Va rilanciato quando cambiano i materiali; se si dimentica il gioco funziona lo stesso, solo con qualche attesa in piu'.
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms));
const porta = 9873, OUT = path.join(__dirname, '../gioco/programmi.json'), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'programmi-'));
const ch = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=' + porta, '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
const giro = async () => { // gira nella pagina: visita tutte le stanze, con le porte aperte, la gente vicina, il ballo e la sera
  const A = ms => new Promise(r => setTimeout(r, ms)); st = nuovoStato('P'); inizia(false); await A(300); chiudi(); for (let i = 0; i < 400 && !(ANIMALI.pronto && SETTORI.fatto && SETTORI.lista.every(s => s.stato === 'pronto' || s.stato === 'no')); i++) { fotogramma(0.016); await A(60); } // animali e riquadri lontani arrivano dopo, dagli operai
  const tutto = async () => { for (const id in STANZE) { const r = STANZE[id]; Object.assign(G, { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, pitch: 0, y: undefined }); stanzaOra = r; for (const y of [0, 1.57, 3.14, 4.71]) { G.yaw = y; fotogramma(0.016); } await A(0); } };
  await tutto(); for (const id in GENTE) { const n = GENTE[id]; Object.assign(G, { x: n.x + 1.3, z: n.z, yaw: Math.PI / 2, y: undefined }); stanzaOra = stanzaIn(G.x, G.z) || stanzaOra; for (let i = 0; i < 12; i++) fotogramma(0.016); await A(0); }
  scena.traverse(o => { o.userData.cullV = o.frustumCulled; o.frustumCulled = false; }); await tutto();
  // i passaggi graduali fra una finezza e l'altra (dissolvi.js) usano materiali gemelli: si preparano anche quelli
  for (const q of DISSOLVI.note) for (const n in q.v) { DISSOLVI.mostra(q, n, true); for (const o of DISSOLVI.pezzi(q, n)) DISSOLVI.pesa(o, 0.5); } await tutto(); return true;
};
(async () => {
  try {
    let t; for (let i = 0; i < 40 && !t; i++) { await W(250); try { t = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x => x.type === 'page'); } catch (e) { /* non ancora aperto */ } }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r)); let n = 0; const att = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (att[d.id]) att[d.id](d); };
    const C = (method, params = {}) => new Promise(r => { const id = ++n; att[id] = r; ws.send(JSON.stringify({ id, method, params })); }), E = async x => { const r = (await C('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; };
    await C('Page.enable'); await C('Page.addScriptToEvaluateOnNewDocument', { source: 'window.REGISTRA_PROGRAMMI = true;' }); await C('Page.navigate', { url: 'http://127.0.0.1:8123/?prova=' + process.pid });
    for (let i = 0; i < 160; i++) { await W(400); if (await E("typeof $ === 'function' && !$('avvio').hidden")) break; } await E('(' + giro + ')()');
    const L = await E('PROGRAMMI.visti'), dove = new Map(), righe = [], num = t => t.split('\n').map(r => { if (!dove.has(r)) { dove.set(r, righe.length); righe.push(r); } return dove.get(r); });
    fs.writeFileSync(OUT, JSON.stringify({ righe, prog: L.map(([v, f, l]) => [num(v), num(f), l]) })); console.log(L.length, 'programmi', Math.round(fs.statSync(OUT).size / 1024), 'KB');
  } catch (e) { console.log('KO', e); process.exitCode = 1; } finally { ch.kill(); await W(300); process.exit(); }
})();
