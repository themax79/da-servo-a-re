// MUSICISTA: suonare davvero il clavicembalo e il violino. Le note scendono verso di te: al clavicembalo si abbassano i tasti, al violino si tira l'archetto.
// Nel visore si suona con le mani: le dita sui tasti, oppure violino nella sinistra e archetto nella destra. Sul telefono con le dita.
// "Au clair de la lune" e' tradizionale; il minuetto e La laguna sono i brani del gioco.
const SPARTITI = {
  luna: { nome: 'Au clair de la lune', livello: 'Facile', lully: 55, bpm: 96, q: 4, unita: 1, acc: 'G G G G G G G G D D A D G G G G', mel: 'G4 G4 G4 A4|B4 . A4 .|G4 B4 A4 A4|G4 . . .|G4 G4 G4 A4|B4 . A4 .|G4 B4 A4 A4|G4 . . .|A4 A4 A4 A4|E4 . E4 .|A4 G4 F#4 E4|D4 . . .|G4 G4 G4 A4|B4 . A4 .|G4 B4 A4 A4|G4 . . .' },
  minuetto: { nome: 'Il minuetto del Re', livello: 'Medio', lully: 65, bpm: 112, q: 3, unita: 1, acc: 'G G C G C D D G G G C G C D D G', mel: 'G5 F#5 G5|D5 B4 D5|E5 D5 C5|B4 . .|C5 D5 E5|F#5 E5 F#5|G5 D5 F#5|G5 . .|G5 F#5 G5|D5 B4 D5|E5 D5 C5|B4 . .|C5 D5 E5|F#5 E5 F#5|G5 D5 F#5|G5 . .' },
  laguna: { nome: 'La laguna', livello: 'Difficile', lully: 75, bpm: 86, q: 8, unita: 0.5, acc: 'Dm Gm C F Bb Gm A A Dm Bb F C Gm Dm A Dm', mel: 'D5 . A5 . F5 . E5 D5|Bb5 . . A5 G5 . F5 G5|E5 . G5 . C6 . Bb5 G5|A5 . . G5 F5 . C5 F5|D5 . F5 . Bb5 . A5 F5|G5 . . F5 E5 . D5 E5|C#5 . E5 . A5 . G5 E5|A5 . . . A4 B4 C#5 E5|F5 E5 F5 A5 D6 . C6 A5|Bb5 A5 Bb5 D6 F6 . D6 Bb5|A5 G5 A5 C6 F6 . C6 A5|G5 F5 G5 Bb5 E6 . C6 G5|D6 . Bb5 . G5 . Bb5 D6|A5 . F5 . D5 . F5 A5|G5 F5 E5 D5 C#5 . E5 A5|D5 . . . D5 . . .' }
};
const ARCATE = ['#5ba6e0', '#f0a03c'], COLORI_T = ['#5ba6e0', '#b48be0'];
const LULLY = { cembalo: 'Suoni il clavicembalo? Vediamo se sai fare meglio di me.', violino: 'Suoni il violino? Vediamo se sai fare meglio di me.', vinto: 'Per tutti i bastoni di Francia! Dove hai imparato?', quasi: 'Non male, per un inserviente. Ancora una volta?', perso: 'Coraggio: anch\'io ho cominciato lavando pentole.', foglio: 'Le dita le muovono tutti. Ma sai leggere la musica?', dura: 'La testa dura è metà del mestiere.', tutto: 'Un servo che legge la musica. Ora ho visto tutto.' }, lully = k => { VOCI.di('lully', LULLY[k]); return `«${esc(LULLY[k])}»`; }; // quello che dice, scritto e a voce
const VIAGGIO = 2.4, NOME_M = { cembalo: 'il clavicembalo', violino: 'il violino' }; // secondi che una nota impiega ad arrivare
let musica = null;

// ---------------- Lo spartito diventa una sfida ----------------
// Una tastiera vera di otto tasti bianchi con i suoi neri. Le note troppo alte o troppo basse si suonano sullo stesso tasto, un'ottava piu' in la'.
const DA_TASTO = { luna: 60, minuetto: 71, laguna: 72 }, LARGO_T = 0.686, BIANCO = LARGO_T / 8, LUNGO_T = 0.245;
const FILA_B = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'], FILA_N = ['', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'];
function tastiera(id) { const out = []; let k = 0; for (let m = DA_TASTO[id]; m <= DA_TASTO[id] + 12; m++) { const nero = [1, 3, 6, 8, 10].includes(m % 12); out.push({ m, nero, u: nero ? k : k + 0.5, largo: nero ? 0.56 : 1, codice: nero ? FILA_N[k] : FILA_B[k] }); if (!nero) k++; } return out; }
const qualeTasto = (id, m) => { const s = DA_TASTO[id]; while (m < s) m += 12; while (m > s + 12) m -= 12; return m - s; };
function tastoSotto(a, u, q) { if (u < 0 || u >= 8) return -1; if (q < 0.62) { const n = a.tastiera.findIndex(k => k.nero && Math.abs(k.u - u) < k.largo / 2 + 0.03); if (n >= 0) return n; } return a.tastiera.findIndex(k => !k.nero && Math.floor(k.u) === Math.floor(u)); } // u: tasti bianchi da sinistra; q: 0 in fondo, 1 davanti
function tastieraVera(a) { // avorio ed ebano, da vicino: bordi smussati, listello di legno, feltro rosso e filo d'oro
  const g = new THREE.Group(), mat = (c, ru, me = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: ru, metalness: me }), pezzo = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; }, verde = mat(0x1f4a38, 0.4), oro = mat(0xd9a840, 0.3, 0.7);
  const smussa = (w, h, d, b, stretto) => { const f = new THREE.Shape(), W = w / 2 - b, T = W - stretto; f.moveTo(-W, 0); f.lineTo(W, 0); f.lineTo(T, h - 2 * b); f.lineTo(-T, h - 2 * b); f.closePath(); const G1 = new THREE.ExtrudeGeometry(f, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 1 }); G1.translate(0, b, b); return G1; }; // da z = 0 (in fondo) a z = d (davanti)
  const gb = smussa(BIANCO - 0.003, 0.03, LUNGO_T, 0.0032, 0), gn = smussa(BIANCO * 0.56, 0.024, LUNGO_T * 0.62, 0.003, 0.004), z0 = -LUNGO_T / 2;
  g.pezzi = a.tastiera.map(k => { const m = mat(k.nero ? 0x14100e : 0xf5eedf, k.nero ? 0.22 : 0.3); m.emissive.set(k.nero ? 0xd99a20 : 0xf0b030); m.emissiveIntensity = 0; const o = new THREE.Mesh(k.nero ? gn : gb, m); o.position.set((k.u - 4) * BIANCO, k.nero ? -0.004 : -0.03, z0); o.userData.y = o.position.y; g.add(o); return o; });
  pezzo(LARGO_T, 0.09, LUNGO_T - 0.012, 0, -0.077, -0.004, mat(0x2a1810, 0.7)); pezzo(LARGO_T + 0.006, 0.085, 0.014, 0, -0.079, -z0 + 0.004, verde); pezzo(LARGO_T + 0.006, 0.005, 0.016, 0, -0.0345, -z0 + 0.004, oro); pezzo(LARGO_T, 0.016, 0.007, 0, 0.004, z0 - 0.003, mat(0x8c1a26, 0.95)); g.traverse(o => { o.frustumCulled = false; }); return g;
}
function muoviTastiera(a) { a.board.pezzi.forEach((o, i) => { const v = a.colpi[i]; o.rotation.x = v * 0.045; o.material.emissiveIntensity = v * 0.75; }); } // il tasto affonda davanti e si accende d'oro
const viaTastiera = b => { if (b.parent) b.parent.remove(b); b.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); };
function componi(id, tipo) {
  const B = SPARTITI[id], u = 60 / B.bpm * B.unita, note = []; let t = 0;
  B.mel.split('|').forEach(b => b.split(' ').forEach(x => { if (x === '.') { if (note.length) note[note.length - 1].d += u; } else if (x !== '-') note.push({ t, d: u, m: midi(x) }); t += u; }));
  const out = []; let q = null;
  if (tipo === 'violino') { // un'arcata puo' legare piu' note: mai piu' corta di sei decimi
    for (const n of note) { if (q && q.d < 0.58) { q.suona.push([n.t - q.t, n.m, n.d]); q.d += n.d; } else out.push(q = { t: n.t, d: n.d, suona: [[0, n.m, n.d]] }); } if (out.length > 1 && q.d < 0.58) { const p = out[out.length - 2]; q.suona.forEach(([a, m, d]) => p.suona.push([a + q.t - p.t, m, d])); p.d += q.d; out.pop(); }
    out.forEach((n, i) => { n.c = i % 2 ? 0 : 1; }); // 1 = giu', verso destra; 0 = su, verso sinistra
  } else for (const n of note) out.push({ t: n.t, d: n.d, m: n.m, c: qualeTasto(id, n.m), suona: [[0, n.m, n.d]] });
  const acc = B.acc.split(' ').map(a => { const m = a.endsWith('m'), r = SEMITONI[m ? a.slice(0, -1) : a]; return [r, r + (m ? 3 : 4), r + 7]; });
  return { note: out, acc, u, battuta: u * B.q, q: B.q, fine: t };
}

// ---------------- La voce degli strumenti ----------------
const CORDE = {
  esce: null, buf: new Map(), arco: null,
  accendi() { SUONI.avvia(); const c = SUONI.ctx; if (!c) return; if (c.state === 'suspended') c.resume(); if (!this.esce) { this.esce = c.createGain(); const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; this.esce.connect(k); k.connect(c.destination); } this.esce.gain.value = st.opz.musica || st.opz.suoni ? 0.75 : 0; },
  // corda pizzicata: un soffio di rumore che gira nella corda e si spegne, come nel clavicembalo vero
  pizzico(m) {
    if (this.buf.has(m)) return this.buf.get(m); const c = SUONI.ctx, R = c.sampleRate, n = Math.floor(R * 1.7), b = c.createBuffer(1, n, R), d = b.getChannelData(0);
    for (const [oct, vol] of [[0, 1], [12, 0.45]]) { const P = R / (440 * Math.pow(2, (m + oct - 69) / 12)) - 0.5, N = Math.floor(P), f = P - N, k = new Float32Array(N + 1); let s = m * 7919 + oct; for (let i = 0; i <= N; i++) { s = (s * 16807 + 11) % 2147483647; k[i] = s / 1073741823 - 1; } const p = Math.max(1, Math.floor(N * 0.12)), e = k.slice(); for (let i = 0; i <= N; i++) k[i] = e[i] - 0.8 * e[(i + N + 1 - p) % (N + 1)]; let j = 0; const cala = Math.pow(0.001, 1 / (440 * Math.pow(2, (m - 69) / 12) * 2.1)); for (let i = 0; i < n; i++) { const a = k[j], z = k[(j + 1) % (N + 1)]; d[i] += a * vol; k[j] = (a * (1 - f * 0.5) + z * f * 0.5) * cala * 0.72 + z * 0.28 * cala; j = (j + 1) % (N + 1); } }
    let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.9 / mx * Math.min(1, (n - i) / 2000); this.buf.set(m, b); return b;
  },
  tasto(m, fra = 0, vol = 0.5) { const c = SUONI.ctx; if (!c || !this.esce) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.pizzico(m); g.gain.value = vol; s.connect(g); g.connect(this.esce); s.start(c.currentTime + Math.max(0, fra)); },
  // il violino: una voce sola che resta accesa e respira con l'archetto
  prepara() {
    const c = SUONI.ctx; if (!c || this.arco) return; const g = c.createGain(), a = c.createBiquadFilter(), b = c.createBiquadFilter(), l = c.createBiquadFilter(); g.gain.value = 0; a.type = b.type = 'peaking'; a.frequency.value = 480; a.gain.value = 5; b.frequency.value = 2700; b.gain.value = 6; b.Q.value = 1.3; l.type = 'lowpass'; l.frequency.value = 5200; a.connect(b); b.connect(l); l.connect(g); g.connect(this.esce);
    const v = c.createOscillator(), q = c.createGain(); v.frequency.value = 5.7; q.gain.value = 11; v.connect(q); v.start(); const o = [-3, 3].map(d => { const x = c.createOscillator(); x.type = 'sawtooth'; x.detune.value = d; q.connect(x.detune); x.connect(a); x.start(); return x; }); this.arco = { g, o, v };
  },
  nota(m, fra = 0) { const a = this.arco, t = SUONI.ctx.currentTime + Math.max(0, fra); if (a) a.o.forEach(o => o.frequency.setTargetAtTime(440 * Math.pow(2, (m - 69) / 12), t, 0.008)); },
  forza(v) { const a = this.arco; if (a) a.g.gain.setTargetAtTime(v * 0.2, SUONI.ctx.currentTime, 0.035); },
  spegni() { const a = this.arco, e = this.esce; this.arco = this.esce = null; if (e) { e.gain.setTargetAtTime(0, SUONI.ctx.currentTime, 0.1); setTimeout(() => e.disconnect(), 800); } if (a) { a.g.gain.setTargetAtTime(0, SUONI.ctx.currentTime, 0.04); [...a.o, a.v].forEach(o => o.stop(SUONI.ctx.currentTime + 0.4)); } this.buf.clear(); }
};

// ---------------- Scegliere e cominciare ----------------
const POSTI_M = { cembalo: { x: 12.6, z: -33.1 }, violino: { x: 1, z: 40.4 } };
function azioniMusica(out, p, agg) { // i compiti vengono prima: se qui c'e' qualcosa da fare o la persona cercata, non si suona
  if (p) { const chi = PERSONE[p.chi] || PERSONE[p.a]; if (p.t === 'accompagna' || (chi && dista(chi) < 4) || out.some(a => !/^(Osserva|Parla|Esamina)/.test(a.testo))) return; }
  agg(POSTI_M.cembalo, 2.6, 'Suona il clavicembalo', () => scegliBrano('cembalo'), 0.8); agg(POSTI_M.violino, 2.6, 'Suona il violino', () => scegliBrano('violino'), 0.8);
}
function scegliBrano(tipo) {
  const R = st.musica || {}, vr = VR.attiva, spiega = tipo === 'cembalo'
    ? vr ? 'Suona con le dita: quando una nota arriva al suo tasto, abbassa l\'indice e premilo. Se posi i controller puoi usare le tue mani, con tutte le dita. Le note sono azzurre sui bianchi, viola sui neri.' : 'Quando una nota arriva in fondo, tocca il tasto su cui cade: azzurra sui bianchi, viola sui neri. Sul computer i bianchi sono i tasti da A a K, i neri quelli della fila sopra.'
    : vr ? 'Il violino è nella mano sinistra, l\'archetto nella destra. Appoggialo alle corde: con la freccia arancione tira verso destra, con quella azzurra spingi verso sinistra. Nelle note lunghe continua a muoverlo.' : 'Trascina il dito come un archetto: a destra con la freccia arancione, a sinistra con quella azzurra. Nelle note lunghe non staccare il dito. Sul computer usa le frecce.';
  pannello(`<h2>Sfida al maestro Lully</h2><p>${lully(tipo)}</p><p>${spiega}</p><div class="opz">${Object.entries(SPARTITI).map(([k, b]) => { const v = R[tipo + '_' + k]; return `<button data-b="${k}">${esc(b.nome)}. ${b.livello}, Lully fa ${b.lully} su 100${v ? `. Il tuo record: ${v}` : ''}</button>`; }).join('')}<button data-a="luna">Prima fammi sentire come si fa</button>${tipo === 'cembalo' ? '<button data-f="1">La sfida dello spartito: leggi e suona</button>' : ''}</div>${CHIUDI}`, b => { if (b.dataset.f) return scegliFoglio(); const k = b.dataset.b || b.dataset.a; if (k) avviaMusica(tipo, k, !!b.dataset.a); });
}
function strumentoM(f, s) { // lo strumento da tenere in mano, con i materiali degli oggetti veri
  const L = new LottoFine(); f(L); for (const k in L.m) if (!MAT['m_' + k]) { let o = null; try { o = SALE.legno && COMUNI[k] ? COMUNI[k]() : null; } catch (e) { /* si usa la tinta */ } if (o) { delete o.opaco; delete o.asciutto; } MAT['m_' + k] = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, ...(o || { vertexColors: true }) }); MAT['m_' + k].side = THREE.DoubleSide; }
  const g = L.gruppo('m_'); g.scale.setScalar(s); g.traverse(o => { o.frustumCulled = false; }); return g;
}
function avviaMusica(tipo, brano, prova, foglio) {
  if (musica) chiudiMusica(); chiudi(); ferma(); CORDE.accendi(); const c = componi(brano, tipo), a = musica = { tipo, brano, prova, ...c, i: 0, T: -3, voto: 0, stecche: 0, serie: 0, colpi: Array(13).fill(0), battuta0: -1, scritta: prova ? 'Ascolta e guarda' : 'Preparati', tScritta: 2.6, verso: 0, arco: 0, vArco: 0, tocca: null }; a.N = tipo === 'violino' ? 2 : 8; if (foglio) Object.assign(a, componiFoglio(brano), { foglio: true, sbagli: 0, sporco: true, scritta: 'Leggi e suona' }); if (tipo === 'cembalo') { a.tastiera = tastiera(brano); a.board = tastieraVera(a); }
  if (SUONI.ctx) { if (tipo === 'violino') CORDE.prepara(); else [...new Set([...c.note, ...a.tastiera].map(n => n.m))].forEach(m => CORDE.pizzico(m)); [...new Set(c.acc.flatMap(([r]) => [36 + r]))].forEach(m => CORDE.pizzico(m)); }
  if (tipo === 'cembalo') { G.x = POSTI_M.cembalo.x; G.z = VR.attiva ? -32.87 : -32.7; G.yaw = 0; } G.pitch = tipo === 'cembalo' ? -0.34 : -0.05; a.posto = [G.x, G.z]; modo = 'musica'; SUONI.silenzio(true); $('hud').hidden = true; faro.visible = false; if (mano) mano.visible = false;
  if (VR.attiva) scenaMusicaVR(); else { $('musica').hidden = false; if (a.board) { a.board.position.set(SEDIA.x, SEDIA.y + ALTO_T, SEDIA.z + 0.9625); scena.add(a.board); } if (tipo === 'violino') { a.g = new THREE.Group(); a.viol = strumentoM(L => STRUMENTI.violino(L), 1); a.archetto = strumentoM(L => STRUMENTI.arco(L), 1); a.viol.quaternion.setFromRotationMatrix(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); a.g.add(a.viol, a.archetto); camera.add(a.g); } }
  cartaMusica();
}
function chiudiMusica() {
  const a = musica; if (!a) return null; musica = null; CORDE.spegni(); if (a.g) { a.g.parent && a.g.parent.remove(a.g); a.g.traverse(o => o.geometry && o.geometry.dispose()); } if (a.board) viaTastiera(a.board); if (a.scena) smontaMusicaVR(a);
  $('musica').hidden = true; $('hud').hidden = false; SUONI.silenzio(false); G.pitch = 0.02; if (a.tipo === 'cembalo') { G.z = -32.7; if (VR.attiva) G.yaw = VR.corredo.carro.rotation.y + (VR.attiva.sguardo || 0); } modo = 'gioco'; if (mano) mano.visible = true; aggiornaMano(); if (a.finito > 0 && !altrove) { const k = 'foglio_' + a.brano, R = st.musica = st.musica || {}; if (!R[k]) { R[k] = 1; punti(FOGLI[a.brano].premio, 'Hai letto lo spartito fino in fondo'); } } return a;
}
const votoMusica = a => Math.max(0, Math.round((a.voto - a.stecche * 0.5) / (a.note.length * 2) * 100));
function fineMusica() {
  const a = chiudiMusica(), B = SPARTITI[a.brano]; if (a.prova) return scegliBrano(a.tipo); const v = votoMusica(a), k = a.tipo + '_' + a.brano, R = st.musica = st.musica || {}, prima = R[k] || 0, vince = v > B.lully; R[k] = Math.max(prima, v);
  if (vince && prima <= B.lully) punti({ Facile: 10, Medio: 20, Difficile: 35 }[B.livello], 'Hai battuto il maestro Lully'); SUONI.effetto(vince ? 'grado' : v > 30 ? 'bene' : 'male'); salva();
  pannello(`<h2>${vince ? 'Hai battuto Lully!' : v >= B.lully - 15 ? 'Ci sei quasi' : 'Lully sorride sotto i baffi'}</h2><p>Tu <b>${v}</b>, Lully <b>${B.lully}</b>.${v > prima ? ' È il tuo nuovo record.' : ` Il tuo record è ${prima}.`}</p><p>${lully(vince ? 'vinto' : v >= B.lully - 15 ? 'quasi' : 'perso')}</p><div class="opz"><button class="forte" data-r="1">Suona ancora</button><button data-r="2">Cambia brano</button></div>${CHIUDI}`, b => { if (b.dataset.r === '1') avviaMusica(a.tipo, a.brano); if (b.dataset.r === '2') scegliBrano(a.tipo); });
}

// ---------------- Suonare ----------------
const LARGO = () => (VR.attiva ? [0.17, 0.36] : [0.12, 0.28]); // quanto si puo' sbagliare il tempo: perfetto, buono
function dici(t, bene) { const a = musica; a.scritta = t; a.tScritta = 0.9; a.bene = bene; cartaMusica(); }
// ---------------- La sfida dello spartito ----------------
// Senza fretta: si leggono le note sul foglio e si suonano. Quelle giuste si accendono, al primo sbaglio si ricomincia da capo.
const FOGLI = { luna: { righe: [[0, 4], [8, 12]], premio: 15 }, minuetto: { righe: [[0, 4], [4, 8]], premio: 25 }, laguna: { righe: [[0, 2], [2, 4]], premio: 40 } };
const gradoNota = x => 'CDEFGAB'.indexOf(x[0]) + 7 * +x.slice(-1);
function componiFoglio(id) {
  const B = SPARTITI[id], bat = B.mel.split('|'), acc = B.acc.split(' '), note = []; FOGLI[id].righe.forEach(([da, a], riga) => { for (let k = da; k < a; k++) bat[k].split(' ').forEach((x, i) => { if (x === '.' || x === '-') { if (i) note[note.length - 1].l++; return; } note.push({ x, m: midi(x), l: 1, riga, capo: i === 0, prima: k === da && !i, acc: SEMITONI[acc[k].replace('m', '')] }); }); });
  note.forEach(n => { n.c = qualeTasto(id, n.m); n.t = n.d = 0; }); return { note, unita: B.unita };
}
function scegliFoglio() {
  const R = st.musica || {}; pannello(`<h2>La sfida dello spartito</h2><p>${lully('foglio')}</p><p>Sul foglio c'è scritto quali note suonare, una dopo l'altra. Trova tu il tasto giusto sulla tastiera. Non c'è fretta. La nota giusta si illumina, ma se sbagli ricominci da capo.</p><div class="opz">${Object.keys(FOGLI).map(k => `<button data-b="${k}">${esc(SPARTITI[k].nome)}. ${SPARTITI[k].livello}, ${componiFoglio(k).note.length} note${R['foglio_' + k] ? '. Già riuscito' : ''}</button>`).join('')}</div>${CHIUDI}`, b => { if (b.dataset.b) avviaMusica('cembalo', b.dataset.b, false, true); });
}
function premiFoglio(c) {
  const a = musica; if (a.finito) return true; a.colpi[c] = 1; const n = a.note[a.i], m = a.tastiera[c].m; CORDE.tasto(m, 0, 0.62); a.sporco = true;
  if (c !== n.c) { a.sbagli++; a.i = 0; a.rosso = 0.7; dici('Nota sbagliata. Da capo!', false); a.tScritta = 1.6; return false; }
  if (n.capo) { CORDE.tasto(36 + n.acc, 0, 0.3); CORDE.tasto(48 + n.acc, 0.02, 0.12); } a.i++; if (a.i === a.note.length) { a.finito = 1.8; dici('Bravissimo!', true); a.tScritta = 3; } else { a.scritta = ''; cartaMusica(); } return true;
}
function fineFoglio() {
  const a = chiudiMusica(), k = 'foglio_' + a.brano, R = st.musica = st.musica || {}, nuovo = !R[k]; R[k] = 1; if (nuovo) punti(FOGLI[a.brano].premio, 'Hai letto lo spartito fino in fondo'); SUONI.effetto('grado'); salva();
  pannello(`<h2>Spartito completato</h2><p>${a.sbagli ? `Sei arrivato in fondo dopo ${a.sbagli === 1 ? 'una ripartenza' : a.sbagli + ' ripartenze'}.` : 'Tutto giusto al primo tentativo!'}</p><p>${lully(a.sbagli ? 'dura' : 'tutto')}</p><div class="opz"><button class="forte" data-r="1">Suona ancora</button><button data-r="2">Cambia spartito</button></div>${CHIUDI}`, b => { if (b.dataset.r === '1') avviaMusica('cembalo', a.brano, false, true); if (b.dataset.r === '2') scegliFoglio(); });
}
// il foglio: due pentagrammi veri; le note suonate sono d'oro, quella da suonare e' cerchiata
function disegnaFoglio(g, x0, y0, w, h, a) {
  const carta = g.createLinearGradient(0, y0, 0, y0 + h); carta.addColorStop(0, '#fbf3dc'); carta.addColorStop(1, '#efe0ba'); g.fillStyle = carta; g.strokeStyle = a.rosso > 0 ? '#c4303c' : '#a8842e'; g.lineWidth = a.rosso > 0 ? 5 : 2; g.beginPath(); g.roundRect(x0, y0, w, h, 8); g.fill(); g.stroke(); const s = Math.min(h / 26, w / 46); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let r = 0; r < 2; r++) {
    const y = y0 + h * (0.27 + r * 0.48), xa = x0 + s * 1.2, xb = x0 + w - s * 1.2, N = a.note.filter(n => n.riga === r), tot = N.reduce((q, n) => q + n.l + 1.2, 0), xi = xa + s * 4.6, passo = (xb - xi) / tot; let p = 0; g.strokeStyle = '#5a4630'; g.lineWidth = Math.max(0.8, s * 0.1);
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(xa, y + i * s); g.lineTo(xb, y + i * s); g.stroke(); } g.fillStyle = '#2a1d12'; g.font = `${s * 6.4}px "Segoe UI Symbol","Noto Music",serif`; chiaveSol(g, xa + s * 1.7, y, s);
    for (const n of N) {
      const i = a.note.indexOf(n), fatta = i < a.i, ora = i === a.i && !a.finito, x = xi + (p + 0.9) * passo, k = gradoNota(n.x) - 34, Y = y - k * s / 2, u = n.l * a.unita, col = fatta ? '#d99a10' : '#2a1d12'; if (n.capo && !n.prima) { g.strokeStyle = '#5a4630'; g.lineWidth = Math.max(0.8, s * 0.1); g.beginPath(); g.moveTo(xi + p * passo, y - 2 * s); g.lineTo(xi + p * passo, y + 2 * s); g.stroke(); } p += n.l + 1.2;
      g.strokeStyle = '#5a4630'; g.lineWidth = Math.max(0.8, s * 0.1); for (let q = 6; q <= k; q += 2) { g.beginPath(); g.moveTo(x - s, y - q * s / 2); g.lineTo(x + s, y - q * s / 2); g.stroke(); } for (let q = -6; q >= k; q -= 2) { g.beginPath(); g.moveTo(x - s, y - q * s / 2); g.lineTo(x + s, y - q * s / 2); g.stroke(); }
      if (fatta) { const l = g.createRadialGradient(x, Y, 0, x, Y, s * 2.1); l.addColorStop(0, 'rgba(255,200,40,.95)'); l.addColorStop(1, 'rgba(255,200,40,0)'); g.fillStyle = l; g.fillRect(x - s * 2.1, Y - s * 2.1, s * 4.2, s * 4.2); }
      if (ora) { g.strokeStyle = '#2f62c4'; g.lineWidth = s * 0.34; g.beginPath(); g.arc(x, Y, s * 1.35, 0, 7); g.stroke(); }
      g.fillStyle = g.strokeStyle = col; g.lineWidth = s * 0.2; g.beginPath(); g.ellipse(x, Y, s * 0.66, s * 0.47, -0.35, 0, 7); if (u >= 2) g.stroke(); else g.fill(); if (u < 4) { const su = k < 0, X = x + (su ? 1 : -1) * s * 0.6, F = Y + (su ? -3.3 : 3.3) * s; g.lineWidth = s * 0.17; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, F); if (u < 1) g.quadraticCurveTo(X + s * 0.3, F + (su ? 1 : -1) * s, X + s, F + (su ? 1.7 : -1.7) * s); g.stroke(); } if (u === 3 || u === 1.5) { g.beginPath(); g.arc(x + s * 1.2, Y - s * 0.25, s * 0.18, 0, 7); g.fill(); }
      if (n.x[1] === '#' || n.x[1] === 'b') { g.font = `700 ${s * 2}px serif`; g.fillText(n.x[1] === '#' ? '♯' : '♭', x - s * 1.4, Y); }
    }
  } g.textAlign = 'left';
}
function chiaveSol(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = '#2a1d12'; g.lineWidth = 0.27; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.1, 0.5); g.bezierCurveTo(0.8, 0.5, 0.8, 1.6, 0, 1.6); g.bezierCurveTo(-1.2, 1.6, -1.2, 0, 0, 0); g.moveTo(0, 0); g.bezierCurveTo(1.6, 0, 1.6, 2, 0, 2); g.bezierCurveTo(-2.1, 2, -1.8, -0.4, -0.5, -1.4); g.bezierCurveTo(0.9, -2.5, 0.8, -3.7, 0.4, -3.8); g.bezierCurveTo(-0.3, -3.7, -0.3, -2.2, -0.1, -1); g.lineTo(0.4, 2.8); g.bezierCurveTo(0.4, 3.7, -0.8, 3.7, -0.9, 3); g.stroke(); g.beginPath(); g.arc(-0.65, 2.95, 0.3, 0, 7); g.fill(); g.restore(); }

function premiNota(c, daSola) { // un tasto del clavicembalo, oppure un'arcata del violino (0 su, 1 giu')
  const a = musica; if (!a || (a.prova && !daSola)) return false; if (a.foglio) return premiFoglio(c); const [F, M] = LARGO(); a.colpi[c] = 1; let n = null, altra = false; for (let i = a.i; i < a.note.length && a.note[i].t < a.T + M; i++) { const q = a.note[i]; if (q.dato || Math.abs(q.t - a.T) > M) continue; if (q.c === c) { n = q; break; } altra = true; }
  if (!n) { if (a.T < -M || (a.tipo === 'violino' && !altra)) return false; a.stecche++; a.serie = 0; if (a.tipo === 'cembalo') CORDE.tasto(a.tastiera[c].m, 0, 0.2); dici(altra ? (a.tipo === 'cembalo' ? 'Tasto sbagliato' : 'Dall\'altra parte') : 'Fuori tempo', false); return false; }
  const e = Math.abs(n.t - a.T), oro = e <= F; n.dato = oro ? 2 : 1; a.serie++; if (a.tipo === 'cembalo') { a.voto += n.dato; for (const [q, m] of n.suona) CORDE.tasto(m, q, 0.62); } else { const p = a.tiene; if (p) a.voto += p.dato * (0.5 + 0.5 * Math.min(1, p.arco / Math.max(0.1, p.d * 0.8))); a.tiene = n; n.arco = 0; for (const [q, m] of n.suona) CORDE.nota(m, n.t + q - a.T); }
  dici(oro ? (a.serie > 4 ? `Perfetto! ${a.serie} di fila` : 'Perfetto!') : n.t > a.T ? 'Bene, un po\' presto' : 'Bene, un po\' tardi', true); return true;
}
function passoMusica(dt) {
  const a = musica; if (!a) return; const M = LARGO()[1]; a.T += dt; a.tScritta -= dt; if (a.tScritta < 0 && a.scritta) { a.scritta = ''; cartaMusica(); }
  for (let i = 0; i < 13; i++) a.colpi[i] = Math.max(0, a.colpi[i] - dt * 5);
  if (a.foglio) { if (a.rosso > 0 && (a.rosso -= dt) <= 0) a.sporco = true; if (a.finito && (a.finito -= dt) <= 0) return fineFoglio(); if (a.scena) scenaVR(a, dt); else tavolaMusica(a); return; }
  { const k = Math.floor((a.T + 0.12) / a.battuta); if (k > a.battuta0 && k >= 0 && k < a.acc.length) { a.battuta0 = k; const [r, x, y] = a.acc[k], s = k * a.battuta - a.T, passo = a.battuta / (a.q === 3 ? 3 : 4); CORDE.tasto(36 + r, s, 0.34); [x, y, 12 + r, y].slice(0, a.q === 3 ? 2 : 3).forEach((m, i) => CORDE.tasto(48 + m, s + passo * (i + 1), 0.13)); } } // il basso e gli accordi li suona Lully
  if (a.prova) for (const n of a.note) if (!n.dato && n.t <= a.T) { premiNota(n.c, true); a.verso = n.c ? 1 : -1; a.tocca = true; }
  if (a.tipo === 'violino') { const n = a.tiene, vivo = a.prova || (VR.attiva ? a.appoggia && Math.abs(a.vArco) > 0.1 : a.tocca !== null); if (n) { if (a.T < n.t + n.d - 0.03) { if (vivo) n.arco += dt; CORDE.forza(vivo ? (VR.attiva ? Math.min(1, 0.45 + Math.abs(a.vArco) * 0.8) : 0.85) : 0); } else { a.voto += n.dato * (0.5 + 0.5 * Math.min(1, n.arco / Math.max(0.1, n.d * 0.8))); a.tiene = null; const q = a.note[a.i]; if (!q || q.dato || q.t > a.T + 0.1) CORDE.forza(0); cartaMusica(); } } else if (a.T > 0) CORDE.forza(0); a.arco += ((a.tiene ? a.verso * 0.5 : 0) - a.arco) * Math.min(1, dt * 2.6); }
  while (a.i < a.note.length && (a.note[a.i].dato || a.note[a.i].t < a.T - M)) { if (!a.note[a.i].dato) { a.serie = 0; dici('Persa', false); } a.i++; }
  if (a.T > a.fine + 1.4) return fineMusica(); if (a.scena) scenaVR(a, dt); else tavolaMusica(a);
}
function cartaMusica() { const a = musica; if (!a) return; const t = SPARTITI[a.brano].nome, v = votoMusica(a); $('mTitolo').textContent = t; $('mVoto').textContent = a.foglio ? `${a.i} note su ${a.note.length}` : a.prova ? 'Prova' : `${v} su 100`; $('mDice').textContent = a.scritta; $('mDice').className = a.bene === false ? 'male' : ''; if (a.carta) scriviVR(a.carta, [[a.scritta || t, 52, a.bene === false && a.scritta ? '#ff9a92' : '#f0c65c'], [a.foglio ? `${a.i} note su ${a.note.length}` : a.prova ? 'Lully ti fa vedere. Tasto B: esci' : `Tu ${v}, Lully ${SPARTITI[a.brano].lully}`, 36, '#fff']]); }

// ---------------- Sul telefono ----------------
// Al clavicembalo ci si siede davanti: le note corrono sulle corde e finiscono sui tasti veri dello strumento. Misure prese dal modello, dal suo centro.
const OCCHIO_M = new THREE.PerspectiveCamera(), SEDIA = { x: 12.6, y: STANZE.marte.y, z: -34.2, largo: LARGO_T, occhi: 1.36 }, ALTO_T = 0.822, RAGGIO_M = new THREE.Raycaster(), vmP = new THREE.Vector3();
function siediti(a, w, h) { const v = w / h, p = v < 1 ? 0.25 : 0.5, d = 0.36 / (Math.tan(camera.fov * PIG / 360) * v); G.x = SEDIA.x; G.yaw = 0; G.pitch = -p; G.z = SEDIA.z + 1.09 + Math.max(0.6, Math.min(0.95, (d - 0.54 * Math.sin(p)) / Math.cos(p))); a.seduto = ALTEZZA_OCCHI - SEDIA.occhi; const o = OCCHIO_M; o.fov = camera.fov; o.aspect = v; o.near = 0.08; o.far = 60; o.updateProjectionMatrix(); o.rotation.order = 'YXZ'; o.position.set(G.x, SEDIA.y + SEDIA.occhi, G.z); o.rotation.set(G.pitch, 0, 0); o.updateMatrixWorld(true); }
function tavolaMusica(a) {
  const c = $('mTela'), k = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return; if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
  const viol = a.tipo === 'violino', N = a.N, W = Math.min(w - 12, viol ? Math.min(380, h * 0.62) : Math.min(660, h * 1.15)), y1 = h * 0.64, y0 = h * (h < 480 ? 0.2 : 0.24); if (!viol) siediti(a, w, h);
  const vero = (u, y, z) => { vmP.set(SEDIA.x + (u - 0.5) * SEDIA.largo, SEDIA.y + y, SEDIA.z + z).project(OCCHIO_M); return [(vmP.x + 1) / 2 * w, (1 - vmP.y) / 2 * h]; }, via = (u, q) => vero(u, 1.06 - 0.222 * q, -0.8 + 1.64 * q); // un punto dello strumento sullo schermo
  const X = viol ? (u, q) => w / 2 + (u - 0.5) * W * (0.42 + 0.58 * q) : (u, q) => via(u, q)[0], Q = s => Math.pow(Math.max(0, 1 - s / VIAGGIO), viol ? 1.5 : 1), Y = viol ? q => y0 + (y1 - y0) * q : q => via(0.5, q)[1]; if (viol) a.tela = { x: w / 2 - W / 2, W }; else { const s = vero(0, ALTO_T, 1.04)[0]; a.tela = { x: s, W: vero(1, ALTO_T, 1.04)[0] - s }; }
  const quad = (u0, u1, q0, q1) => { g.beginPath(); g.moveTo(X(u0, q0), Y(q0)); g.lineTo(X(u1, q0), Y(q0)); g.lineTo(X(u1, q1), Y(q1)); g.lineTo(X(u0, q1), Y(q1)); g.closePath(); };
  if (!a.foglio) { quad(0, 1, 0, 1); const f = g.createLinearGradient(0, Y(0), 0, Y(1)); f.addColorStop(0, 'rgba(14,24,66,0)'); f.addColorStop(0.25, `rgba(14,24,66,${viol ? 0.6 : 0.32})`); f.addColorStop(1, `rgba(14,24,66,${viol ? 0.86 : 0.55})`); g.fillStyle = f; g.fill(); g.strokeStyle = 'rgba(240,198,92,.35)'; g.lineWidth = 1; for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(X(i / N, 0), Y(0)); g.lineTo(X(i / N, 1), Y(1)); g.stroke(); } }
  const freccia = (x, y, r, su) => { const s = su ? -1 : 1; g.beginPath(); g.moveTo(x + s * r, y); g.lineTo(x, y - r * 0.8); g.lineTo(x, y - r * 0.3); g.lineTo(x - s * r, y - r * 0.3); g.lineTo(x - s * r, y + r * 0.3); g.lineTo(x, y + r * 0.3); g.lineTo(x, y + r * 0.8); g.closePath(); g.fill(); };
  if (!a.foglio) for (let i = a.note.length - 1; i >= 0; i--) { const n = a.note[i], s = n.t - a.T; if (s > VIAGGIO || (n.dato && n !== a.tiene) || s < -0.36 && n !== a.tiene) continue; const K = viol ? null : a.tastiera[n.c], u0 = viol ? n.c / N : (K.u - K.largo / 2) / 8, u1 = viol ? (n.c + 1) / N : (K.u + K.largo / 2) / 8, m = 0.07 / N, q1 = Math.min(1.04, s < 0 ? 1 - s * 0.12 : Q(s)); if (viol) { const z = Q(Math.max(0, n.t + n.d * 0.82 - a.T)); g.globalAlpha = 0.42; g.fillStyle = ARCATE[n.c]; quad(u0 + 0.13, u1 - 0.13, z, q1); g.fill(); g.globalAlpha = 1; } if (n === a.tiene) continue; const q0 = Math.max(0, q1 - 0.028 - 0.055 * q1); g.globalAlpha = Math.min(1, q1 * 5 + 0.15) * (s < -0.12 ? 0.45 : 1); g.fillStyle = viol ? ARCATE[n.c] : COLORI_T[+K.nero]; quad(u0 + m, u1 - m, q0, q1); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1 + q1; g.stroke(); if (viol && q1 > 0.1) { g.fillStyle = '#14235a'; freccia((X(u0, q1) + X(u1, q1)) / 2, (Y(q0) + Y(q1)) / 2, (Y(q1) - Y(q0)) * 0.42, !n.c); } g.globalAlpha = 1; }
  g.fillStyle = '#f0c65c'; g.fillRect(X(0, 1), Y(1) - 2, X(1, 1) - X(0, 1), 4);
  if (a.foglio) { if (w > h) disegnaFoglio(g, 215, 8, w - 290, h * 0.5, a); else disegnaFoglio(g, 8, h * 0.15, w - 16, Math.min(h * 0.42, w * 0.78), a); }
  if (!viol) muoviTastiera(a);
  else { g.fillStyle = ARCATE[0]; freccia(w / 2 - W * 0.25, y1 + 24, 15, true); g.fillStyle = ARCATE[1]; freccia(w / 2 + W * 0.25, y1 + 24, 15, false); const D = 0.5, H = 2 * Math.tan(camera.fov * PIG / 360) * D; a.g.scale.setScalar(H * 1.32); a.g.position.set(0, -0.32 * H, -D); a.g.rotation.x = -0.3; a.archetto.position.set(-0.3 + a.arco * 0.4, -0.05, 0.088); a.archetto.rotation.set(-0.4, 0, 0.09 + a.arco * 0.06); } // il violino in piedi davanti a te, l'archetto segue il dito
}
function tastoToccato(a, x, y) { // dove cade il dito sulla tastiera; sotto o sopra i tasti vale il piu' vicino
  RAGGIO_M.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, OCCHIO_M); const r = RAGGIO_M.ray, k = r.direction.y < -0.01 ? (SEDIA.y + ALTO_T - r.origin.y) / r.direction.y : -1; if (k < 0) return -1; const z = r.origin.z + r.direction.z * k - SEDIA.z, q = (z - 0.84) / LUNGO_T; if (q < -0.5) return -1;
  const X = q > 1 ? (x - a.tela.x) / a.tela.W : (r.origin.x + r.direction.x * k - SEDIA.x) / LARGO_T + 0.5; return tastoSotto(a, X * 8, q);
}
function comandiMusica() {
  const T = $('mTela'), giu = new Map(); $('mEsci').addEventListener('click', () => chiudiMusica());
  T.addEventListener('pointerdown', e => { e.preventDefault(); const a = musica; if (!a || !a.tela) return; try { T.setPointerCapture(e.pointerId); } catch (x) { /* puntatore gia' alzato */ } if (a.tipo === 'cembalo') { const c = tastoToccato(a, e.clientX, e.clientY); if (c >= 0) premiNota(c); } else { giu.set(e.pointerId, { x: e.clientX, v: 0 }); a.tocca = e.pointerId; } });
  T.addEventListener('pointermove', e => { const a = musica, q = giu.get(e.pointerId); if (!a || !q) return; const d = e.clientX - q.x; if (Math.sign(d) === q.v) { q.x = e.clientX; return; } if (Math.abs(d) < 12) return; q.v = Math.sign(d); q.x = e.clientX; arcata(q.v); }); // si riparte a contare quando il dito cambia verso
  const su = e => { giu.delete(e.pointerId); if (musica && musica.tocca === e.pointerId) musica.tocca = [...giu.keys()].filter(i => T.hasPointerCapture(i)).pop() ?? null; }; T.addEventListener('pointerup', su); T.addEventListener('pointercancel', su);
  addEventListener('keydown', e => { const a = musica; if (!a || VR.attiva) return; if (e.code === 'Escape') { e.preventDefault(); return void chiudiMusica(); } if (e.repeat) return; const c = a.tastiera ? a.tastiera.findIndex(k => k.codice === e.code) : -1, v = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (a.tipo === 'cembalo' && c >= 0) { e.preventDefault(); premiNota(c); } if (a.tipo === 'violino' && v) { e.preventDefault(); a.tocca = 'tasti' + v; arcata(v); } });
  addEventListener('keyup', e => { const v = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (musica && v && musica.tocca === 'tasti' + v) musica.tocca = null; });
}
function arcata(v) { const a = musica; if (!a || a.prova) return false; a.verso = v; return premiNota(v > 0 ? 1 : 0); }

// ---------------- Nel visore ----------------
const vmA = new THREE.Vector3(), vmB = new THREE.Vector3(), vmC = new THREE.Vector3(), vmD = new THREE.Vector3();
function scenaMusicaVR() {
  const a = musica, viol = a.tipo === 'violino', q = VR.corredo, s = a.scena = new THREE.Group(), N = a.N, L = viol ? 0.62 : LARGO_T, tinta = (c, o) => new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...o }), cubo = new THREE.BoxGeometry(1, 1, 1), lastra = (w, h, d, m) => { const x = new THREE.Mesh(cubo, m); x.scale.set(w, h, d); x.frustumCulled = false; return x; };
  const sopra = viol ? {} : { depthTest: false, depthWrite: false, transparent: true }; s.visible = false; a.posa = true; a.via = new THREE.Group(); s.add(a.via); a.lungo = viol ? 2.7 : 2.3; const oro = tinta(0xf0c65c), oroP = tinta(0xf0c65c, sopra), fondo = tinta(0x14204e, { ...sopra, transparent: true, opacity: 0.8, depthWrite: false }), P = lastra(L, 0.004, a.lungo, fondo); P.renderOrder = 55; P.position.set(0, -0.012, -a.lungo / 2); a.via.add(P); for (let i = 0; i <= N; i++) { const l = lastra(0.005, 0.005, a.lungo, oroP); l.renderOrder = 56; l.position.set((i / N - 0.5) * L, -0.004, -a.lungo / 2); a.via.add(l); } const riga = lastra(L, 0.012, 0.016, oroP); riga.renderOrder = 58; a.via.add(riga);
  a.via.position.set(0, viol ? -0.24 : -0.557, viol ? -0.95 : -0.503); a.via.rotation.x = viol ? 0.17 : 0.24;
  a.via.visible = !a.foglio; const colori = viol ? ARCATE : COLORI_T; a.mat = colori.map(c => tinta(c, sopra)); a.matT = colori.map(c => tinta(c)); a.pezzi = Array.from({ length: 22 }, () => { const g = new THREE.Group(), n = lastra(L / N * 0.84, viol ? 0.03 : 0.026, 0.07, a.mat[0]); n.renderOrder = 57; g.add(n); g.n = n; if (viol) { g.coda = lastra(L / N * 0.4, 0.012, 1, a.mat[0]); const f = new THREE.Shape(); [[1, 0], [0, 0.8], [0, 0.3], [-1, 0.3], [-1, -0.3], [0, -0.3], [0, -0.8]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); g.f = new THREE.Mesh(new THREE.ShapeGeometry(f), tinta(0xffffff, { side: THREE.DoubleSide })); g.f.scale.setScalar(0.075); g.f.position.set(0, 0.075, 0.02); g.add(g.coda, g.f); } g.visible = false; a.via.add(g); return g; });
  if (!viol) { a.board.position.set(0, -0.578, -0.375); s.add(a.board); a.targhe = ['Esci', 'Rimetti davanti'].map((x, i) => { const b = lastraVR(0.13, 0.075, 260, 59); scriviVR(b, [[x, i ? 38 : 46, '#fff']]); b.visible = true; b.rotation.x = -PIG / 2 + 0.3; b.position.set(i ? -0.48 : 0.48, -0.55, -0.4); b.userData.esci = !i; s.add(b); return b; }); }
  a.carta = lastraVR(0.74, 0.24, 720); a.carta.visible = true; a.carta.position.set(0, viol ? 0.36 : 0.3, -1.7); s.add(a.carta); if (a.foglio) { a.carta.position.set(0, 0.32, -1.3); a.leggio = lastraVR(0.86, 0.5, 1204, 58); a.leggio.visible = true; a.leggio.position.set(0, -0.1, -0.95); a.leggio.rotation.x = -0.12; s.add(a.leggio); } q.carro.add(s);
  a.mani = q.mani.map(m => { const g = new THREE.Group(); m.m.add(g); return { m, g, y: null, su: true }; });
  if (viol) { a.viol = strumentoM(L => STRUMENTI.violino(L), 1.28); a.viol.rotation.y = PIG / 2; a.viol.position.set(0, -0.03, 0.27); a.archetto = strumentoM(L => STRUMENTI.arco(L), 1.02); a.archetto.rotation.y = PIG / 2; a.viol.visible = a.archetto.visible = false; }
}
// Un dito che scende su un tasto o su una delle due targhette. Con le mani vere conta solo un colpo deciso: le dita appoggiate non suonano
function toccaCon(a, h, d, v, dt, nuda) {
  const y = v.y, prima = d.y; d.y = y; for (const b of a.targhe) if (Math.abs(v.x - b.position.x) < 0.065 && Math.abs(v.z - b.position.z) < 0.045 && prima !== null && prima > b.position.y && y <= b.position.y) { if (b.userData.esci) return void chiudiMusica(); a.posa = true; return; }
  const c = tastoSotto(a, v.x / BIANCO + 4, (v.z + 0.4975) / LUNGO_T), alto = -0.572 + (c >= 0 && a.tastiera[c].nero ? 0.02 : 0); if (y > alto + 0.012) { d.su = true; return; }
  if (c < 0 || v.z < -0.52 || v.z > -0.22 || !d.su || prima === null || y > alto || y < alto - 0.2) return; d.su = false; if (nuda && (prima - y) / Math.max(0.004, dt) < 0.1) return;
  if (nuda && a.TT !== undefined && performance.now() - a.TT < 160 && !attesaNota(a, c)) return; // un altro dito che scende insieme a quello giusto non e' un errore
  const ok = premiNota(c); if (ok) a.TT = performance.now(); if (musica) vibraVR(h.m, ok ? 0.45 : 0.9, ok ? 35 : 90);
}
const attesaNota = (a, c) => (a.foglio ? !a.finito && a.note[a.i].c === c : a.note.some(n => !n.dato && n.c === c && Math.abs(n.t - a.T) < 0.36));
function manoVera(a, h) { // le cinque punte delle dita vere, viste dalla tastiera
  const P = manoNuda(h.m); if (!P) return null; const C = VR.corredo.carro; C.updateWorldMatrix(true, false); return P.map((p, n) => { const v = C.localToWorld(p.clone()); a.scena.worldToLocal(v); v.y -= n ? 0.004 : 0.006; return v; }); // il polpastrello sta un poco sotto la punta
}
// Al clavicembalo la mano si gira con il palmo in giu' e l'indice verso i tasti. s: 1 sinistra, -1 destra
const MANO_S = [1, -1].map(s => new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, -s * 1.3, 'XYZ'))), MANO_F = new THREE.Quaternion();
const manoSuona = s => (musica && musica.tipo === 'cembalo' ? MANO_S[s > 0 ? 0 : 1] : MANO_F);
const puntaDito = (v, s) => v.set(s * 0.036, -0.092, -0.036); // misurata sulla mano del giocatore, gia' girata, dal controller
function smontaMusicaVR(a) { a.scena.traverse(x => { if (x.userData.t) { x.userData.t.dispose(); x.material.dispose(); } }); a.scena.parent && a.scena.parent.remove(a.scena); const via = o => o.traverse(x => { if (x.geometry) x.geometry.dispose(); }); via(a.scena); for (const m of a.mani) { m.m.m.remove(m.g); via(m.g); m.m.raggio.visible = true; } for (const o of [a.viol, a.archetto]) if (o) via(o); }
function posaMusicaVR(p, locale) { const a = musica; if (!a || !a.scena || !a.posa || VR.attiva.allinea) return; if (a.aspetta === undefined) a.aspetta = 2; if (a.aspetta-- > 0) return; a.aspetta = undefined; a.posa = false; if (a.tipo === 'cembalo') a.seduto = Math.max(0, p.y - 1.4); // chi e' in piedi si ritrova all'altezza della tastiera
  a.scena.position.set(p.x, p.y, p.z); a.scena.rotation.y = locale; a.scena.visible = true; }
function scenaVR(a, dt) {
  if (a.leggio && a.sporco) { a.sporco = false; const { c, t } = a.leggio.userData, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); disegnaFoglio(g, 6, 6, c.width - 12, c.height - 12, a); t.needsUpdate = true; }
  const viol = a.tipo === 'violino', N = a.N, L = viol ? 0.62 : LARGO_T, Z = s => -s / VIAGGIO * a.lungo; let k = 0;
  if (!a.foglio) for (let i = Math.max(0, a.i - 3); i < a.note.length && k < a.pezzi.length; i++) { const n = a.note[i], s = n.t - a.T, tiene = n === a.tiene; if (s > VIAGGIO) break; if (!tiene && (n.dato || s < -0.4)) continue; const g = a.pezzi[k++], z = Z(tiene ? 0 : s); g.visible = true; const K = viol ? null : a.tastiera[n.c]; if (K) g.n.scale.x = BIANCO * K.largo * 0.9; g.position.set(((K ? K.u : n.c + 0.5) / N - 0.5) * L, 0.014, Math.min(z, 0.12)); g.n.material = a.mat[K ? +K.nero : n.c]; g.n.visible = !tiene; if (viol) { const f = Math.max(-a.lungo, Z(Math.max(0, n.t + n.d * 0.85 - a.T))), l = Math.max(0.001, z - f); g.coda.material = a.mat[n.c]; g.coda.scale.z = l; g.coda.position.z = -l / 2; g.f.rotation.z = n.c ? 0 : PIG; g.f.visible = !tiene; } }
  for (; k < a.pezzi.length; k++) a.pezzi[k].visible = false;
  if (a.board) muoviTastiera(a);
  if (!a.scena.visible) return; a.scena.updateWorldMatrix(true, false);
  if (!viol) { // la punta dell'indice scende nel tasto
    for (const h of a.mani) {
      h.m.raggio.visible = false; h.g.visible = !!h.m.src; const nuda = !!(h.m.src && h.m.src.hand); if (!h.m.src) { h.dita = null; continue; }
      if (h.nuda !== nuda) { h.nuda = nuda; h.dita = null; } if (!h.dita) h.dita = Array.from({ length: nuda ? 5 : 1 }, () => ({ y: null, su: false }));
      if (nuda) { const P = h.punte = manoVera(a, h); if (!P) { h.dita = null; continue; } for (let i = 0; i < 5; i++) { toccaCon(a, h, h.dita[i], vmA.copy(P[i]), dt, true); if (!musica) return; } }
      else { h.g.updateWorldMatrix(true, false); a.scena.worldToLocal(puntaDito(vmA, h.m.src.handedness === 'left' ? 1 : -1).applyMatrix4(h.g.matrixWorld)); toccaCon(a, h, h.dita[0], vmA, dt, false); if (!musica) return; }
    }
    return;
  }
  const sin = a.mani.find(h => h.m.src && h.m.src.handedness === 'left'), des = a.mani.find(h => h.m.src && h.m.src.handedness === 'right'); a.mani.forEach(h => { h.m.raggio.visible = false; }); a.viol.visible = !!sin; a.archetto.visible = !!des; a.appoggia = false; if ((sin && sin.m.src.hand) || (des && des.m.src.hand)) { a.viol.visible = a.archetto.visible = false; if (a.scritta !== 'Prendi i controller') { dici('Prendi i controller', false); a.tScritta = 2; } return; } if (!sin || !des) return;
  if (a.viol.parent !== sin.g) sin.g.add(a.viol); if (a.archetto.parent !== des.g) des.g.add(a.archetto); a.viol.updateWorldMatrix(true, false); a.archetto.updateWorldMatrix(true, false);
  vmA.set(-0.05, 0.07, 0).applyMatrix4(a.viol.matrixWorld); vmB.set(0, 0, 0).applyMatrix4(a.archetto.matrixWorld); vmC.set(0.68, 0, 0).applyMatrix4(a.archetto.matrixWorld).sub(vmB); const l = vmC.length(); vmC.divideScalar(l); const u = vmD.copy(vmA).sub(vmB).dot(vmC), lungo = Math.max(0, Math.min(l, u)); a.appoggia = vmD.copy(vmB).addScaledVector(vmC, lungo).distanceTo(vmA) < 0.17; // u: quanto archetto c'e' fra la mano e il ponticello
  if (a.u0 !== undefined && dt > 0) { const v = (u - a.u0) / dt; if (Math.abs(v) < 6) a.vArco += (v - a.vArco) * Math.min(1, dt * 30); } a.u0 = u; if (a.prova) return;
  const v = a.vArco; if (Math.abs(v) < 0.09) a.versoVR = 0; else if (Math.abs(v) > 0.22 && a.appoggia && Math.sign(v) !== a.versoVR) { a.versoVR = Math.sign(v); const ok = arcata(a.versoVR); if (!musica) return; vibraVR(des.m, ok ? 0.35 : 0.8, ok ? 45 : 100); }
  if (a.tiene && a.appoggia) { a.tv = (a.tv || 0) - dt; if (a.tv <= 0) { a.tv = 0.06; vibraVR(des.m, 0.1 + Math.min(0.2, Math.abs(v) * 0.15), 50); } } else if (!a.appoggia && a.T > -2 && a.T < 0 && !a.avvisato) { a.avvisato = true; dici('Appoggia l\'archetto', true); a.tScritta = 2; }
}
