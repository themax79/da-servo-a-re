// Raccoglie le frasi che ogni personaggio dice nel gioco. Uso: node strumenti/battute.js cartella -> un file <personaggio>.json per ognuno
const fs = require('fs'), vm = require('vm'), path = require('path');
const finto = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : finto(), apply: () => finto(), construct: () => finto(), set: () => true });
const G = path.join(__dirname, '../gioco/'), html = fs.readFileSync(G + 'index.html', 'utf8'), file = [...html.matchAll(/<script[^>]*src="([\w]+\.js)[^"]*"/g)].map(m => m[1]).filter(f => ['trame.js', 'mappa.js', 'dati.js', 'corte.js', 'avventura.js', 'capitolo1.js', 'capitolo2.js', 'borgo.js', 'attivita.js'].includes(f));
let C; const mancano = new Set(); // cio' che serve solo alla grafica viene sostituito da un oggetto vuoto
for (let giro = 0, ok = false; !ok && giro < 60; giro++) {
  ok = true; C = vm.createContext({ THREE: finto(), document: finto(), localStorage: finto(), navigator: finto(), addEventListener() {}, matchMedia: finto(), performance, console, setTimeout, Math }); C.window = C; for (const n of mancano) C[n] = n === 'S' ? Math.PI : finto();
  for (const f of file) try { vm.runInContext(fs.readFileSync(G + f, 'utf8'), C, { filename: f }); } catch (e) { const m = /^(\w+) is not defined/.exec(e.message); if (m && !mancano.has(m[1])) { mancano.add(m[1]); ok = false; break; } console.log('saltato', f, e.message.slice(0, 120)); }
}
const v = n => { try { return vm.runInContext(n, C); } catch (e) { return null; } };
const PERSONE = v('PERSONE') || {}, D = {}, dubbi = [], narr = {};
const frase = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;
const dice = (chi, t, dove, voce) => { if (!t || !PERSONE[chi]) return; if (typeof t === 'function') { for (const m of t.toString().matchAll(frase)) { const x = (m[1] ?? m[2] ?? m[3]).replace(/\\(['"`])/g, '$1'); if (x.length > 14 && x.includes(' ')) dice(chi, x, dove); } return; } t = String(t).trim(); if (t.includes('${')) { dubbi.push([chi, dove, t]); return; } (D[chi] = D[chi] || new Map()).set(t, voce || t); };
const racconto = (chi, t, dove) => { if (typeof t === 'function') return dice(chi, t, dove); if (!t) return; const q = [...String(t).matchAll(/«([^»]+)»/g)].map(m => m[1]); if (q.length) { dice(chi, t, dove, q.join(' ')); if (!/^«[^»]+»$/.test(t.trim())) (narr[chi] = narr[chi] || []).push(t); } else (narr.solo = narr.solo || []).push(t); };
for (const id in PERSONE) for (const f of PERSONE[id].frasi || []) dice(id, f, 'frasi');
const passo = (p, dove) => { if (!p) return; if (p.t === 'scena') for (const [c, t] of p.battute || []) dice(c, t, dove); if (p.t === 'consegna') dice(p.a, p.r, dove); if (p.t === 'domanda') for (const k of ['testo', 'bene', 'male']) racconto(p.chi, p[k], dove); if (p.t === 'scelta') racconto(p.chi, p.testo, dove); };
const visti = new Set(), giro = (o, dove, n = 0) => { if (!o || typeof o !== 'object' || visti.has(o) || n > 9) return; visti.add(o); if (o.id && o.da && o.testo) dice(o.da, o.testo, o.id); if (typeof o.t === 'string') passo(o, dove); for (const k in o) giro(o[k], o.id || dove, n + 1); };
for (const n of ['COMPITI', 'STORIE', 'CAPITOLI', 'CAPITOLO1', 'CAPITOLO2', 'AVVENTURA', 'AMORI', 'INTRIGHI', 'GUARDIE', 'LADRI']) giro(v(n), n);
const S = process.argv[2]; if (S) { fs.mkdirSync(S, { recursive: true }); for (const k in D) fs.writeFileSync(path.join(S, k + '.json'), JSON.stringify([...D[k]].map(([testo, voce]) => ({ testo, voce })), null, 1)); }
console.log(Object.keys(D).map(k => `${k} ${D[k].size}/${[...D[k].values()].join('').length}`).join(', ')); console.log('totale', Object.values(D).reduce((a, s) => a + s.size, 0), 'miste con racconto', Object.entries(narr).map(([k, a]) => k + ' ' + a.length).join(', ')); if (process.argv[3]) for (const k of process.argv[3].split(',')) for (const t of narr[k] || []) console.log(k, '|', t);
console.log('con parti variabili', JSON.stringify(dubbi).slice(0, 1500));
