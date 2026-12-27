// VECCHIO registratore, con gli strumenti sintetici: node strumenti/musica.js registra solo i brani che mancano e non tocca gli altri. Le musiche del gioco si fanno con strumenti/orchestra. Serve Chrome e ffmpeg.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { spawn, execFileSync } = require('child_process');
const G = path.join(__dirname, '../gioco/'), OUT = G + 'musica/', porta = 9871, W = ms => new Promise(r => setTimeout(r, ms)), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'musica-'));
const ch = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + porta, '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const suona = async (nome, ansia, ciclo) => { // gira nella pagina; il riverbero usa sempre lo stesso caso, cosi' gli stessi brani danno gli stessi file
  const d0 = nome === 'minuetto' ? 0 : 60 / BRANI[nome].bpm / 2 * (BRANI[nome].terzine ? 0.86 : 1) / (nome === 'fuga' ? 1 + ansia * 0.28 : 1), L = nome === 'minuetto' ? 24 * 0.42 : d0 * BRANI[nome].q * BRANI[nome].acc.length;
  const sr = 24000, c = new OfflineAudioContext(2, Math.ceil(sr * (2 * L + 2.5)), sr), U = Object.create(SUONI); { let q = 7; const m = Math.random; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; U.monta(c); U.sala(); Math.random = m; } U.ansia = ansia; U.scegli = () => nome; U.prossimo = 0.1;
  if (nome === 'minuetto') for (let i = 0; i < 54; i++) U.minuetto(i + 24, 0.1 + i * 0.42); else { U.attacca(nome); if (ciclo) U.giro = 1; const n = 2 * BRANI[nome].q * BRANI[nome].acc.length + (ciclo ? 5 : 0); for (let i = 0; i < n; i++) U.ottavo(); }
  const b = await c.startRendering(), da = Math.round((ciclo ? 0.05 + L : 0.05) * sr), len = Math.round((ciclo ? L + 0.4 : 2 * L + 1.6) * sr), x = new Int16Array(len * 2); let picco = 0; const forza = (BRANI[nome] || {}).forza || 1;
  for (let k = 0; k < 2; k++) { const s = b.getChannelData(k); for (let i = 0; i < len; i++) { const v = s[da + i] || 0; picco = Math.max(picco, Math.abs(v)); x[i * 2 + k] = Math.max(-1, Math.min(1, v * 0.8 * forza)) * 32767; } }
  const y = new Uint8Array(x.buffer); let t = ''; for (let i = 0; i < y.length; i += 32768) t += String.fromCharCode(...y.subarray(i, i + 32768)); return { L: ciclo ? L : 0, picco, pcm: btoa(t) };
};
(async () => {
  try {
    let t; for (let i = 0; i < 40 && !t; i++) { await W(250); try { t = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x => x.type === 'page'); } catch (e) { /* non ancora aperto */ } }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r)); let n = 0; const att = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (att[d.id]) att[d.id](d); };
    const E = x => new Promise((ok, no) => { const id = ++n; att[id] = d => d.result.exceptionDetails ? no(new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 600))) : ok(d.result.result.value); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); });
    await E(fs.readFileSync(G + 'suoni.js', 'utf8') + ';0'); await E('window.suona = ' + suona + ';0');
    fs.mkdirSync(OUT, { recursive: true }); const vecchi = fs.readdirSync(OUT).filter(f => f.endsWith('.ogg')), D = JSON.parse(fs.readFileSync(G + 'suoni.js', 'utf8').match(/const DISCHI = (\{.*?\});/)[1]);
    await Promise.all([['laguna', 'laguna', 0, 0], ['maschere', 'maschere', 0, 0], ['gondole', 'gondole', 0, 0], ['boschetto', 'boschetto', 0, 0], ['sagra', 'sagra', 0, 0], ['zoccoli', 'zoccoli', 0, 0], ['fornelli', 'fornelli', 0, 0], ['corale', 'corale', 0, 1], ['segrete', 'segrete', 0, 1], ['ombre', 'ombre', 0, 1], ['notturno', 'notturno', 0, 1], ['fuga0', 'fuga', 0.1, 1], ['fuga1', 'fuga', 0.5, 1], ['fuga2', 'fuga', 1, 1], ['minuetto', 'minuetto', 0, 1]].filter(([n]) => !D[n]).map(async ([n, brano, ansia, ciclo]) => { // tutti insieme
      const r = await E(`suona('${brano}', ${ansia}, ${ciclo})`), ogg = execFileSync('ffmpeg', ['-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '2', '-i', '-', '-c:a', 'libopus', '-b:a', '56k', '-map_metadata', '-1', '-fflags', '+bitexact', '-f', 'ogg', '-'], { input: Buffer.from(r.pcm, 'base64'), maxBuffer: 1 << 26 });
      const f = n + '-' + crypto.createHash('md5').update(r.pcm).digest('hex').slice(0, 8) + '.ogg'; fs.writeFileSync(OUT + f, ogg); D[n] = [f, +r.L.toFixed(6)]; console.log(f, Math.round(ogg.length / 1024) + ' KB', 'ciclo', r.L.toFixed(2), 'picco', r.picco.toFixed(2));
    }));
    for (const f of vecchi) if (D[f.replace(/-\w+\.ogg$/, '')] && !Object.values(D).some(d => d[0] === f)) /* solo i brani: l'abbaio di Evo sta qui ma non si tocca */ fs.unlinkSync(OUT + f);
    const s = fs.readFileSync(G + 'suoni.js', 'utf8'), k = s.replace(/const DISCHI = \{.*?\};/, () => 'const DISCHI = ' + JSON.stringify(D) + ';'); fs.writeFileSync(G + 'suoni.js', k); await E('1');
  } catch (e) { console.log('KO', e); process.exitCode = 1; } finally { ch.kill(); await W(500); process.exit(); }
})();
