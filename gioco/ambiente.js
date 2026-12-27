// AMBIENTE: i suoni del posto, tutti sintetizzati: passi sul legno, brusio lontano, fontane oltre le finestre, candele che scoppiettano.
// Seguono l'interruttore "Suoni" e si fanno da parte quando qualcuno parla. Ogni stanza dice in POSTI quanto si sente di ogni cosa (da 0 a 1).
const AMBIENTE = {
  POSTI: {
    ...Object.fromEntries(['terrazza', 'giardino', 'gN', 'gS'].map(k => [k, { fontane: () => Math.min(3.2, 3.2 * liscia(26, 7.5, Math.hypot(G.x + 60, G.z)) + 3.2 * liscia(30, 9, Math.hypot(G.x + 115, G.z))) }])), villaggio: { fontane: () => 1.3 * liscia(11, 2.4, Math.hypot(G.x - 210, G.z - 38)) },
    galleria: { brusio: () => 1, fontane: () => liscia(7.5, 0.5, G.x + 26) * (1 - 0.6 * buio), candele: () => CANDELE.luce * liscia(0.3, 0.9, buio) },
    cucina: { fuoco: () => 0.4 + 0.6 * liscia(11, 2, Math.hypot(G.x - 51, G.z - 41)), candele: () => 2 * liscia(9, 2, Math.hypot(G.x - 51, G.z - 41)) }, forno: { fuoco: () => 0.4 + 0.6 * liscia(9, 1.5, Math.hypot(G.x - 62, G.z - 40)), candele: () => 1.6 * liscia(8, 1.5, Math.hypot(G.x - 62, G.z - 40)) }, lavanderia: { fuoco: () => 0.5 * liscia(7, 1, Math.hypot(G.x - 91, G.z - 27.4)), fontane: () => 0.18 * liscia(6, 1, Math.hypot(G.x - 88, G.z - 37.9)) },
    servitu: { fuoco: () => 0.35 + 0.65 * liscia(8, 1.2, Math.hypot(G.x - 74.6, G.z - 35.2)), candele: () => 2.4 * liscia(10, 1.2, Math.hypot(G.x - 74.6, G.z - 35.2)), brusio: () => 0.4 * liscia(9, 1, Math.hypot(G.x - 84, G.z - 34)) * (1 - 0.7 * buio), assi: () => 1 }
  },
  ECO: { servitu: 0.05, cucina: 0.12, forno: 0.08, dispensa: 0.2, lavanderia: 0.18, locanda: 0.05, prigione: 0.26, chiesa: 0.62 }, LEGNI: ['parquet', 'tavole'], cigolio: 0,
  VOLUMI: { fuoco: 0.2, brusio: 0.075, fontane: 0.1, candele: 1, passi: 1 }, piano: 1, passoDa: 0, scoppio: 0,
  monta() {
    const c = this.c = SUONI.ctx; this.tutto = c.createGain(); this.tutto.gain.value = 0; this.tutto.connect(SUONI.uscita); this.strati = {};
    const n = Math.floor(c.sampleRate * 1.3), eco = c.createBuffer(1, n, c.sampleRate), d = eco.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4); // la coda di una sala grande
    const sala = c.createConvolver(), quanto = c.createGain(); sala.buffer = eco; quanto.gain.value = 0.3; this.coda = quanto; this.vicino = c.createGain(); this.vicino.connect(this.tutto); this.vicino.connect(sala); sala.connect(quanto); quanto.connect(this.tutto);
    this.strato('fontane', this.acqua(), 1100); this.strato('fuoco', this.brace(), 620); this.folla().then(b => this.strato('brusio', b, 900));
  },
  strato(nome, buffer, taglio) { const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buffer; s.loop = true; f.type = 'lowpass'; f.frequency.value = taglio; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.tutto); s.start(); this.strati[nome] = g; },
  cuci(b, n, k) { const o = new Float32Array(n - k); for (let i = 0; i < n - k; i++) o[i] = i < k ? b[i] * Math.sqrt(i / k) + b[n - k + i] * Math.sqrt(1 - i / k) : b[i]; const q = this.c.createBuffer(1, n - k, this.HZ); q.getChannelData(0).set(o); return q; }, // la fine si fonde con l'inizio: il giro non si sente
  HZ: 22050,
  acqua() { // scroscio lontano, che va e viene piano
    const n = this.HZ * 7, b = new Float32Array(n); let l = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / this.HZ, r = Math.random() * 2 - 1; l += (r - l) * 0.16; h += (l - h) * 0.02; b[i] = (l - h) * 1.6 * (0.8 + 0.12 * Math.sin(t * 2.1) + 0.08 * Math.sin(t * 5.3 + 1)); } return this.cuci(b, n, this.HZ);
  },
  brace() { // il fuoco che tira: un soffio basso che ondeggia
    const n = this.HZ * 6, b = new Float32Array(n); let l = 0, m = 0, w = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; l += (r - l) * 0.05; m += (l - m) * 0.01; w += ((Math.random() * 2 - 1) - w) * 0.0009; b[i] = (l - m) * 4 * (0.7 + 14 * Math.abs(w)); } return this.cuci(b, n, this.HZ);
  },
  cigola(v) { // un'asse che scricchiola: tanti piccoli scatti che salgono di tono
    const c = this.c, t = c.currentTime + 0.02, dur = 0.16 + 0.22 * Math.random(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), hz = 55 + 40 * Math.random(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * (1.2 + 0.5 * Math.random()), t + dur); f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(700 + 500 * Math.random(), t); f.frequency.linearRampToValueAtTime(1100 + 500 * Math.random(), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); o.connect(f); f.connect(g); g.connect(this.vicino); o.start(t); o.stop(t + dur + 0.02);
  },
  async folla() { // dieci voci che chiacchierano nelle sale vicine: si sente che parlano, non che cosa dicono
    const H = this.HZ, n = H * 10, b = new Float32Array(n), V1 = [[700, 1150], [450, 1850], [310, 2100], [480, 900], [340, 750]];
    for (let v = 0; v < 10; v++) {
      const f0 = v % 2 ? 175 + 13 * v : 98 + 5 * v; let i = Math.floor(Math.random() * H * 1.5), fase = 0, a1 = 0, a2 = 0, c1 = 0, c2 = 0; const vol = 0.35 + 0.65 * Math.random();
      while (i < n) { // una frase, poi una pausa
        const sill = 4 + Math.floor(Math.random() * 11), tono = 0.92 + 0.2 * Math.random();
        for (let s = 0; s < sill && i < n; s++) {
          const m = Math.floor(H * (0.1 + 0.11 * Math.random())), [F1, F2] = V1[Math.floor(Math.random() * 5)], r1 = 0.985, r2 = 0.975, k1 = 2 * r1 * Math.cos(6.28318 * F1 / H), k2 = 2 * r2 * Math.cos(6.28318 * F2 / H), alto = f0 * tono * (1.1 - 0.22 * s / sill + 0.08 * Math.random());
          for (let j = 0; j < m && i < n; j++, i++) { fase += alto / H; let x = 0; if (fase >= 1) { fase -= 1; x = 1; } x += (Math.random() - 0.5) * 0.05; const y = x + k1 * a1 - r1 * r1 * a2; a2 = a1; a1 = y; const z = x + k2 * c1 - r2 * r2 * c2; c2 = c1; c1 = z; b[i] += (y + 0.5 * z) * Math.sin(Math.PI * j / m) * vol; }
        } i += Math.floor(H * (0.3 + 1.6 * Math.random()));
      } await new Promise(r => setTimeout(r, 30)); // una voce alla volta, senza fermare il gioco
    }
    let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(b[i])); for (let i = 0; i < n; i++) b[i] /= p || 1; return this.cuci(b, n, H);
  },
  passo1() { // il tacco e poi la suola sul parquet
    const c = this.c, t = c.currentTime + 0.005, v = Math.min(1, 0.45 + (G.ampiezza || 0) * 0.12) * (0.8 + 0.3 * Math.random()), legno = 0.92 + 0.18 * Math.random(); this.piede = !this.piede;
    const colpo = (t, hz, q, vol, dur) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = SUONI.rumore; f.type = 'bandpass'; f.frequency.value = hz * legno; f.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); s.connect(f); f.connect(g); g.connect(this.vicino); s.start(t, Math.random() * 0.3, dur + 0.02); };
    colpo(t, this.piede ? 950 : 880, 1.6, 0.34, 0.035); colpo(t, 230, 3.5, 0.6, 0.09); colpo(t + 0.055, 420, 1.2, 0.13, 0.06);
    const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(125 * legno, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.07); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.1); o.connect(g); g.connect(this.vicino); o.start(t); o.stop(t + 0.12);
  },
  crepita(q) { // uno scoppiettio di candela, qua e la'
    const c = this.c, n = 1 + Math.floor(Math.random() * 3); let t = c.currentTime + 0.01; for (let i = 0; i < n; i++) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), d = 0.004 + 0.008 * Math.random(); s.buffer = SUONI.rumore; f.type = 'bandpass'; f.frequency.value = 2200 + 3000 * Math.random(); f.Q.value = 1; g.gain.setValueAtTime(0.09 * q * (0.3 + 0.7 * Math.random()), t); g.gain.exponentialRampToValueAtTime(0.0002, t + d); s.connect(f); f.connect(g); g.connect(this.vicino); s.start(t, Math.random() * 0.4, d + 0.01); t += 0.02 + 0.07 * Math.random(); }
  },
  aggiorna() {
    const c = SUONI.ctx; if (!c || c.state !== 'running' || SUONI.registrata === null) return; if (!this.c) this.monta(); const t = c.currentTime, si = SUONI.effetti && !SUONI.zitto && modo !== 'titolo' && !musica, r = stanzaOra, P = si && r && this.POSTI[r.id] || {};
    this.tutto.gain.setTargetAtTime(si ? this.piano : 0, t, 0.15); for (const k in this.strati) this.strati[k].gain.setTargetAtTime(P[k] && !ballo ? P[k]() * this.VOLUMI[k] : 0, t, 0.5);
    const n = Math.floor((G.passo || 0) / 6.28318); if (n !== this.passoDa) { this.passoDa = n; if (si && !ballo && modo === 'gioco' && r && this.LEGNI.includes(r.pav) && (G.ampiezza || 0) > 0.4) { this.passo1(); if (P.assi && Math.random() < 0.16) this.cigola(1); } }
    if (r) this.coda.gain.setTargetAtTime(this.ECO[r.id] === undefined ? 0.3 : this.ECO[r.id], t, 0.3); if (P.assi && !ballo && this.cigolio < t) { if (this.cigolio) this.cigola(0.45); this.cigolio = t + 9 + 16 * Math.random(); }
    if (P.candele && !ballo) { const q = P.candele(); if (this.scoppio < t) { if (this.scoppio && q > 0.05) this.crepita(q); this.scoppio = t + 0.25 + 1.3 * Math.random(); } }
  }
};
{ const aggiorna = SUONI.aggiorna, abbassa = SUONI.abbassa; SUONI.aggiorna = function () { aggiorna.call(this); AMBIENTE.aggiorna(); }; SUONI.abbassa = function (v) { abbassa.call(this, v); AMBIENTE.piano = v ? 0.3 : 1; }; }
