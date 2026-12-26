// Prepara le voci per il gioco: node strumenti/voci.js [cartella di chatterbox]
// Prende le registrazioni (wav), le porta allo stesso volume, le comprime in mp3 e le raccoglie in un file per capitolo, con un indice.
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), crypto = require('crypto');
const Q = process.argv[2] || 'C:/ai.project/chatterbox', R = path.join(Q, 'registrate'), OUT = path.join(__dirname, '../gioco/voci');
const impronta = t => { let h = 2166136261; for (const c of Buffer.from(t, 'utf8')) { h ^= c; h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }; // la stessa di dialoghi.js
const G = path.join(__dirname, '../gioco/'), testi = Object.fromEntries(['capitolo1', 'capitolo2', 'mercato'].map(k => [k, fs.readFileSync(G + (k === 'mercato' ? 'spesa' : k) + '.js', 'utf8').replace(/\\(['"`])/g, '$1')]));
const gruppo = t => { const s = t.split('{nome}')[0].slice(0, 60); return testi.capitolo1.includes(s) ? 'capitolo1' : testi.capitolo2.includes(s) ? 'capitolo2' : testi.mercato.includes(s) ? 'mercato' : 'base'; };
const mp3 = f => new Promise((ok, no) => execFile('ffmpeg', ['-v', 'error', '-i', f, '-af', 'loudnorm=I=-18:TP=-2:LRA=9', '-ac', '1', '-ar', '24000', '-b:a', '40k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], { encoding: 'buffer', maxBuffer: 1 << 26 }, (e, o) => (e ? no(e) : ok(o))));
(async () => {
  const righe = []; for (const chi of fs.readdirSync(R)) { const p = path.join(R, chi, 'elenco.json'); if (!fs.existsSync(p)) continue; const E = JSON.parse(fs.readFileSync(p, 'utf8')); for (const t in E) righe.push({ chi, t, f: path.join(R, chi, E[t].file), g: gruppo(t) }); }
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < righe.length) { const r = righe[i++]; const c = r.f.replace(/\.wav$/, '.gioco.mp3'); if (fs.existsSync(c) && fs.statSync(c).mtimeMs > fs.statSync(r.f).mtimeMs) { r.b = fs.readFileSync(c); continue; } r.b = await mp3(r.f); fs.writeFileSync(c, r.b); /* le gia' convertite si tengono */ } }));
  fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) if (/\.bin$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  const ind = { pacchi: {}, righe: {} }; for (const g of ['base', 'capitolo1', 'capitolo2', 'mercato']) { const A = righe.filter(r => r.g === g); if (!A.length) continue; let o = 0; for (const r of A) { const k = r.chi + '|' + impronta(r.t); if (ind.righe[k]) throw new Error('impronta doppia ' + r.chi + ' ' + r.t); ind.righe[k] = [g, o, r.b.length]; o += r.b.length; } const b = Buffer.concat(A.map(r => r.b)), n = `${g}-${crypto.createHash('sha1').update(b).digest('hex').slice(0, 8)}.bin`; fs.writeFileSync(path.join(OUT, n), b); ind.pacchi[g] = n; console.log(g, A.length, 'battute', Math.round(b.length / 1024), 'KB'); }
  fs.writeFileSync(path.join(OUT, 'indice.json'), JSON.stringify(ind)); console.log('totale', righe.length);
})();
