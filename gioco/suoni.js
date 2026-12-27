// SUONI: la musica e' registrata in anticipo da strumenti/musica.js (cartella musica) e suona da sola, anche se il disegno si ferma un attimo.
// Gli effetti, e la musica se i file mancano, sono sintetizzati. Una piccola orchestra barocca con ritmica leggera:
// archi, violino solista, oboe, clavicembalo, basso e batteria. I brani sono originali e si alternano.
const BRANI = {
  laguna: { bpm: 112, acc: 'Dm Gm C F Bb Gm A A Dm Bb F C Gm Dm A Dm', mel: 'D5 . A5 . F5 . E5 D5|Bb5 . . A5 G5 . F5 G5|E5 . G5 . C6 . Bb5 G5|A5 . . G5 F5 . C5 F5|D5 . F5 . Bb5 . A5 F5|G5 . . F5 E5 . D5 E5|C#5 . E5 . A5 . G5 E5|A5 . . . A4 B4 C#5 E5|F5 E5 F5 A5 D6 . C6 A5|Bb5 A5 Bb5 D6 F6 . D6 Bb5|A5 G5 A5 C6 F6 . C6 A5|G5 F5 G5 Bb5 E6 . C6 G5|D6 . Bb5 . G5 . Bb5 D6|A5 . F5 . D5 . F5 A5|G5 F5 E5 D5 C#5 . E5 A5|D5 . . . D5 . - -' },
  maschere: { bpm: 128, acc: 'G D Em Bm C G Am D G D Em B C Am D G', mel: 'G5 D5 B4 D5 G5 A5 B5 G5|A5 F#5 D5 F#5 A5 B5 C6 A5|B5 G5 E5 G5 B5 C6 D6 B5|F#5 . D5 . F#5 . B5 .|C6 B5 A5 G5 E5 . G5 .|B5 A5 G5 D5 B4 . D5 .|C5 D5 E5 G5 A5 . C6 .|B5 . A5 . F#5 . D5 .|D6 . B5 D6 G6 . D6 B5|A5 . F#5 A5 D6 . A5 F#5|G5 . E5 G5 B5 . G5 E5|F#5 . D#5 F#5 B5 . A5 F#5|E5 G5 C6 G5 E6 D6 C6 B5|A5 C6 E6 C6 A5 G5 F#5 E5|D5 F#5 A5 C6 B5 A5 G5 F#5|G5 . . . G5 . - -' },
  corteo: { bpm: 94, acc: 'C F G C Am Dm G G C E Am F C G G C', mel: 'C5 . . E5 G5 . . E5|A5 . . G5 F5 . A5 .|G5 . . F5 D5 . G5 .|E5 . . D5 C5 . - G4|A4 . . C5 E5 . . C5|F5 . . E5 D5 . F5 .|E5 . D5 . B4 . D5 .|G5 . . . G4 A4 B4 D5|C6 . . B5 G5 . . E5|B5 . . A5 G#5 . E5 .|C6 . . B5 A5 . . E5|A5 . . G5 F5 . C5 .|E5 . G5 . C6 . E6 .|D6 . . C6 B5 . G5 .|F5 E5 D5 C5 B4 . D5 .|C5 . . . C5 . - -' },
  gondole: { bpm: 104, terzine: true, acc: 'Am E Am Dm G C F E Am Dm G C F Dm E Am', mel: 'E5 . A5 C6 . B5|B5 . G#5 E5 . .|A5 . C6 E6 . D6|D6 . A5 F5 . .|G5 . B5 D6 . C6|C6 . G5 E5 . .|F5 . A5 C6 . A5|B5 . G#5 E5 . E5|C6 B5 A5 E5 . A5|F5 . A5 D6 . A5|B5 A5 G5 D5 . G5|E5 . G5 C6 . G5|A5 G5 F5 C5 . F5|D5 . F5 A5 . F5|E5 . G#5 B5 . D6|A5 . . A5 - -' },
  notturno: { bpm: 68, dolce: true, acc: 'F C Dm Bb F Gm C F', mel: 'A5 . . . F5 . . .|G5 . . . E5 . C5 .|F5 . . . A5 . D5 .|D5 . . . F5 . Bb5 .|A5 . . . C6 . A5 .|Bb5 . . . G5 . D5 .|E5 . . . G5 . Bb5 .|A5 . . . . . - -' },
  fuga: { bpm: 142, acc: 'Em Em C D Em Am B B', mel: 'E5 E5 G5 E5 B5 . G5 .|E5 E5 G5 E5 C6 . B5 .|E5 E5 G5 E5 C6 B5 A5 G5|F#5 F#5 A5 F#5 D6 . A5 .|G5 G5 B5 G5 E6 . B5 .|A5 A5 C6 A5 E6 . C6 .|B5 A5 G5 F#5 D#5 . F#5 .|B5 . D#6 . F#6 . D#6 B5' }
};
const MELODIA = [79, 78, 79, 74, 71, 74, 76, 74, 72, 71, 0, 0, 72, 74, 76, 78, 76, 78, 79, 74, 78, 79, 0, 0], BASSI = [43, 47, 48, 43, 48, 50, 50, 43];
const DISCHI = {"minuetto":["minuetto-94561c54.ogg",10.08],"notturno":["notturno-9afc6cb9.ogg",28.235294],"fuga2":["fuga2-6bdddaf7.ogg",10.56338],"fuga1":["fuga1-35ead922.ogg",11.860638],"fuga0":["fuga0-85e50e14.ogg",13.152847],"gondole":["gondole-a4813a51.ogg",0],"maschere":["maschere-555faa22.ogg",0],"laguna":["laguna-9719f2b5.ogg",0],"corteo":["corteo-b3a576a1.ogg",0]}; // brano -> [file, secondi del ciclo, 0 se finisce]: lo scrive strumenti/musica.js
const SCALETTA = ['laguna', 'maschere', 'gondole', 'corteo'];
const SEMITONI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
const midi = n => { const m = n.match(/^([A-G][#b]?)(\d)$/); return SEMITONI[m[1]] + 12 * (+m[2] + 1); };
for (const k in BRANI) { const b = BRANI[k]; b.q = b.terzine ? 6 : 8; b.acc = b.acc.split(' ').map(a => { const m = a.endsWith('m'), r = SEMITONI[m ? a.slice(0, -1) : a]; return [r, r + (m ? 3 : 4), r + 7]; }); b.mel = b.mel.split('|').map(x => x.split(' ')); }

const SUONI = {
  ctx: null, acceso: true, volume: 1, volumeSuoni: 1, piano: false, effetti: true, zitto: false, // acceso = musica, effetti = suoni del gioco
  prossimo: 0, passo: 0, brano: null, giro: 0, indice: Math.floor(Math.random() * SCALETTA.length), clima: 'giorno', ansia: 0, balla: false,
  avvia() {
    if (this.ctx) { this.ctx.resume(); return; }
    try { this.monta(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { return; }
    this.imposta(this.acceso, this.effetti); this.prepara();
  },
  monta(ctx) {
    const c = this.ctx = ctx, via = () => { const g = c.createGain(), limite = c.createDynamicsCompressor(); g.gain.value = 0.5; limite.threshold.value = -16; limite.ratio.value = 5; g.connect(limite); limite.connect(c.destination); return g; };
    this.uscita = via(); this.parole = via(); this.banda = via(); this.uscita.gain.value = 0.5 * this.volumeSuoni; // tre strade separate: suoni (passi, animali, Evo, ambiente), voci, musica dal vivo. Alzare o spegnere l'una non tocca le altre
    this.orchestra = c.createGain(); this.orchestra.gain.value = 1.7; this.orchestra.connect(this.banda);
    this.musica = c.createGain(); this.musica.gain.value = this.volume; this.musica.connect(c.destination);
    this.rumore = c.createBuffer(1, c.sampleRate / 2, c.sampleRate); const r = this.rumore.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    this.prossimo = c.currentTime + 0.3;
  },
  // riverbero di una sala grande: serve solo quando si suona dal vivo
  sala() {
    const c = this.ctx, n = Math.floor(c.sampleRate * 1.5), eco = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = eco.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    const sala = c.createConvolver(), quanto = c.createGain(); sala.buffer = eco; quanto.gain.value = 0.22; this.orchestra.connect(sala); sala.connect(quanto); quanto.connect(this.banda);
  },
  // ---- i brani registrati ----
  registrata: null, dati: {}, pronti: {}, disco: null, vuole: null, volta: 0,
  async prepara() {
    try { const N = Object.keys(DISCHI); if (!N.length) throw 0; await Promise.all(N.map(async n => { const r = await fetch('musica/' + DISCHI[n][0]); if (!r.ok) throw 0; this.dati[n] = await r.arrayBuffer(); })); this.registrata = true; } catch (e) { this.registrata = false; this.sala(); }
  },
  async apri(n) { // solo i brani corti restano aperti in memoria
    if (this.pronti[n]) return this.pronti[n]; const b = await new OfflineAudioContext(2, 1, 24000).decodeAudioData(this.dati[n].slice(0)); if (DISCHI[n][1] && DISCHI[n][1] < 20) this.pronti[n] = b; return b;
  },
  quale() { return !this.acceso || this.zitto ? null : this.balla ? 'minuetto' : this.clima === 'fretta' ? 'fuga' + (this.ansia < 0.34 ? 0 : this.ansia < 0.7 ? 1 : 2) : this.scegli(); },
  async cambia(n) {
    this.vuole = n; const volta = ++this.volta, c = this.ctx; let b = null; if (n) { try { b = await this.apri(n); } catch (e) { if (volta === this.volta) { this.registrata = false; this.sala(); } } if (volta !== this.volta) return; }
    const t = c.currentTime, v = this.disco, svelto = !n || n.startsWith('fuga'), k = svelto ? 0.08 : 0.35; if (v) { v.s.onended = null; v.g.gain.setTargetAtTime(0, t, k); v.s.stop(t + k * 6); } this.disco = null; if (!b) return;
    const s = c.createBufferSource(), g = c.createGain(), giro = DISCHI[n][1]; s.buffer = b; if (giro) { s.loop = true; s.loopStart = 0.05; s.loopEnd = 0.05 + giro; } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (svelto || !v ? 0.05 : 0.6)); s.connect(g); g.connect(this.musica); s.start(t); this.disco = { s, g };
    s.onended = () => { if (volta !== this.volta) return; this.disco = null; this.vuole = null; this.indice++; };
  },
  // clavicembalo: attacco secco e coda breve. Serve anche per gli effetti.
  nota(m, t, dur = 0.9, vol = 0.06, tipo = 'sawtooth', dove) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = tipo; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    f.type = 'lowpass'; f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(700, t + dur);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    o.connect(f); f.connect(g); g.connect(dove || this.uscita); o.start(t); o.stop(t + dur + 0.05);
  },
  // archi, violino e oboe: suoni tenuti, con vibrato
  tenuta(m, t, dur, vol, { attacco = 0.05, taglio = 2400, scorda = 6, vibra = 0, tipo = 'sawtooth' } = {}) {
    const c = this.ctx, g = c.createGain(), f = c.createBiquadFilter(), fine = t + dur; f.type = 'lowpass'; f.frequency.value = taglio; f.Q.value = 0.6;
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(attacco, dur * 0.4)); g.gain.setValueAtTime(vol, Math.max(t + attacco, fine - 0.06)); g.gain.linearRampToValueAtTime(0, fine + 0.09); f.connect(g); g.connect(this.orchestra);
    let v; if (vibra) { v = c.createOscillator(); const q = c.createGain(); v.frequency.value = 5.6; q.gain.value = 0; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(vibra, t + Math.min(0.3, dur)); v.connect(q); v.start(t); v.stop(fine + 0.1); v = q; }
    for (const d of scorda ? [-scorda, scorda] : [0]) { const o = c.createOscillator(); o.type = tipo; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); o.detune.value = d; if (v) v.connect(o.detune); o.connect(f); o.start(t); o.stop(fine + 0.1); }
  },
  colpo(tipo, t, vol) {
    const c = this.ctx, g = c.createGain(); g.gain.value = 0; g.connect(this.orchestra); // muto prima dell'attacco: niente clic
    if (tipo === 'cassa') { const o = c.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.22); o.connect(g); o.start(t); o.stop(t + 0.25); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), d = tipo === 'piatto' ? 0.05 : 0.14; s.buffer = this.rumore; f.type = 'highpass'; f.frequency.value = tipo === 'piatto' ? 7500 : 1500; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0004, t + d); s.connect(f); f.connect(g); s.start(t); s.stop(t + d + 0.02);
  },
  // quale brano serve adesso: notturno al chiaro di luna, fuga quando bisogna correre, altrimenti la scaletta
  scegli() { return this.clima === 'fretta' ? 'fuga' : this.clima === 'notte' ? 'notturno' : SCALETTA[this.indice % SCALETTA.length]; },
  attacca(nome) { this.brano = nome; this.passo = 0; this.giro = 0; },
  // chiamato a ogni fotogramma: con i brani registrati guarda solo se bisogna cambiare; dal vivo programma le note del prossimo secondo e mezzo
  aggiorna() { if (!this.ctx || this.registrata === null) return; if (this.registrata) { if (this.ctx.state === 'running') { const n = this.quale(); if (n !== this.vuole) this.cambia(n); } return; } if ( !this.acceso || this.balla || this.zitto || this.ctx.state !== 'running') return; if (this.prossimo < this.ctx.currentTime) this.prossimo = this.ctx.currentTime + 0.1; while (this.prossimo < this.ctx.currentTime + 1.5) this.ottavo(); },
  ottavo() {
    if (!this.brano) this.attacca(this.scegli());
    let b = BRANI[this.brano]; const inBattuta = this.passo % b.q;
    // il cambio di clima si sente subito, al movimento successivo; il ritorno alla calma aspetta la fine della battuta
    const vuole = this.scegli(), urgente = vuole === 'fuga' || this.brano === 'fuga' || vuole === 'notturno' || this.brano === 'notturno';
    if (vuole !== this.brano && urgente && (vuole === 'fuga' ? inBattuta % 2 === 0 : inBattuta === 0)) { this.attacca(vuole); b = BRANI[vuole]; this.colpo('cassa', this.prossimo, 0.3); }
    const q = this.passo % b.q, bat = Math.floor(this.passo / b.q), t = this.prossimo, a = b.acc[bat], d = 60 / (b.bpm * (this.brano === 'fuga' ? 1 + this.ansia * 0.28 : 1)) / 2 * (b.terzine ? 0.86 : 1), parte = (this.giro * 2 + (bat >= b.acc.length / 2 ? 1 : 0)), fuga = this.brano === 'fuga', o = this.orchestra;
    // basso e clavicembalo
    const basso = 36 + a[0]; if (q === 0 || q === b.q / 2 || (fuga && q % 2 === 0)) this.tenuta(basso + (q && !fuga ? (q === b.q / 2 ? 7 - (basso > 42 ? 12 : 0) : 0) : 0), t, d * (b.dolce ? 3.4 : 1.6), 0.13, { attacco: 0.015, taglio: 620, scorda: 0 });
    const arp = [0, 1, 2, 1][q % 4]; if (!b.dolce || q % 2 === 0) this.nota(60 + a[arp] - (a[arp] > 7 ? 12 : 0) + (q % 4 === 3 ? 12 : 0), t, 0.5, b.dolce ? 0.03 : 0.026, 'sawtooth', o);
    if (fuga || parte === 3) this.nota(72 + a[(q + 1) % 3] - (a[(q + 1) % 3] > 7 ? 12 : 0), t + d / 2, 0.25, 0.014, 'sawtooth', o);
    // tappeto di archi, a ogni accordo; nelle parti piene battono gli ottavi
    if (q === 0 && (parte !== 0 || b.dolce)) for (const n of a) this.tenuta(55 + (n + 5) % 12, t, d * b.q * 0.96, 0.02, { attacco: b.dolce ? 0.35 : 0.12, taglio: 1700, scorda: 9 });
    if ((parte >= 2 && !b.dolce || fuga) && q % (b.terzine ? 3 : 2) !== 0) for (const n of a) this.tenuta(55 + (n + 5) % 12, t, d * 0.5, 0.016, { attacco: 0.01, taglio: 2600, scorda: 7 });
    // melodia: violino, poi oboe, poi tutti e due
    const s = b.mel[bat], x = s[q]; if (x !== '.' && x !== '-') {
      let lun = 1; while (q + lun < b.q && s[q + lun] === '.') lun++; const m = midi(x), dur = d * lun * (lun === 1 ? 0.86 : 0.96), oboe = parte === 1 || parte === 2 || b.dolce;
      if (!oboe || parte === 2 || fuga) this.tenuta(m, t, dur, 0.05, { attacco: 0.025, taglio: 3600, scorda: 5, vibra: lun > 1 ? 14 : 0 });
      if (oboe) this.tenuta(m - (parte === 2 && m > 76 ? 12 : 0), t, dur, 0.036, { attacco: 0.03, taglio: 2100, scorda: 0, vibra: lun > 1 ? 9 : 0, tipo: 'square' });
      if (parte === 3 && !b.dolce) { const terza = a.map(n => { let k = n + 60; while (k + 12 < m) k += 12; return k; }).sort((u, v) => v - u)[0]; this.tenuta(terza, t, dur, 0.026, { attacco: 0.03, taglio: 3000, scorda: 6 }); this.tenuta(m, t, dur, 0.045, { attacco: 0.025, taglio: 3600, scorda: 6, vibra: lun > 1 ? 14 : 0 }); }
    }
    // batteria leggera, solo quando l'orchestra e' al completo
    if (!b.dolce && (parte >= 1 || fuga)) { const forte = fuga ? 1 : parte === 1 ? 0.55 : 0.85; if (q === 0 || (fuga && q % 2 === 0)) this.colpo('cassa', t, 0.24 * forte); if (q === b.q / 2 || (fuga && q % 4 === 2)) this.colpo('rullante', t, 0.05 * forte); if (q % 2 === 0 || fuga) this.colpo('piatto', t, 0.018 * forte); }
    this.prossimo += d; this.passo++;
    if (this.passo >= b.q * b.acc.length) { this.passo = 0; this.giro++; if (this.giro > 1) { this.giro = fuga || b.dolce ? 1 : 0; if (!fuga && !b.dolce) { this.indice++; this.brano = null; this.prossimo += d * 2; } } }
  },
  // il minuetto del ballo, un tempo alla volta
  minuetto(nota, t) { const O = this.orchestra, n = nota % 24, B = BASSI[Math.floor(n / 3)]; if (MELODIA[n]) this.tenuta(MELODIA[n], t, 0.42 * 0.9, 0.05, { attacco: 0.03, taglio: 3400, vibra: 10 }); if (n % 3 === 0) { for (const u of [12, 16, 19]) this.tenuta(B + u, t, 0.42 * 2.9, 0.018, { attacco: 0.1, taglio: 1700, scorda: 9 }); if (nota >= 24) this.colpo('cassa', t, 0.12); } else if (nota >= 24) this.colpo('piatto', t, 0.012); if (n % 3 === 0) this.nota(B, t, 1.1, 0.07, undefined, O); else for (const u of [16, 19]) this.nota(B + u, t, 0.4, 0.022, undefined, O); if (MELODIA[n]) this.nota(MELODIA[n], t, 0.7, 0.06, undefined, O); if (MELODIA[n] && n % 3 === 2) this.nota(MELODIA[n] - 2 + n % 2, t + 0.42 / 2, 0.4, 0.035, undefined, O); },
  effetto(tipo) {
    if (!this.ctx || !this.effetti) return;
    if (tipo === 'pagina') return this.fruscio();
    const t = this.ctx.currentTime, s = { bene: [74, 78, 81, 86], male: [58, 53, 49], prendi: [81, 86], segreto: [62, 65, 68, 71, 74, 77], grado: [62, 66, 69, 74, 78, 81, 86], porta: [38] }[tipo] || [];
    s.forEach((n, i) => this.nota(n, t + i * 0.09, tipo === 'porta' ? 0.25 : 0.8, tipo === 'porta' ? 0.05 : 0.11, tipo === 'male' ? 'square' : 'triangle'));
  },
  fruscio() { // carta che gira
    const c = this.ctx, n = Math.floor(c.sampleRate * 0.34), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), t = c.currentTime;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI) ** 2;
    const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); q.buffer = b; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(4200, t + 0.3); g.gain.value = 0.22;
    q.connect(f); f.connect(g); g.connect(this.uscita); q.start(t);
  },
  abbassa(v) { this.piano = !!v; if (!this.ctx) return; this.musica.gain.setTargetAtTime((v ? 0.3 : 1) * this.volume, this.ctx.currentTime, v ? 0.08 : 0.5); this.orchestra.gain.setTargetAtTime(!this.acceso ? 0 : (v ? 0.5 : 1.7) * this.volume, this.ctx.currentTime, v ? 0.08 : 0.5); }, // la musica si fa da parte quando qualcuno parla
  silenzio(v) { this.zitto = v; if (this.uscita) { this.uscita.gain.value = v ? 0 : 0.5 * this.volumeSuoni; this.parole.gain.value = this.banda.gain.value = v ? 0 : 0.5; } }, // durante i video
  imposta(musica, effetti, volume = this.volume, suoni = this.volumeSuoni) { // volumi: da 0 a 1, quelli scelti nel menu
    this.acceso = musica; this.effetti = effetti; this.volume = volume; this.volumeSuoni = suoni; if (!this.ctx) return; const t = this.ctx.currentTime, k = this.piano ? 0.3 : 1; if (!this.zitto) this.uscita.gain.setTargetAtTime(0.5 * suoni, t, 0.04); this.musica.gain.setTargetAtTime(k * volume, t, 0.04); this.orchestra.gain.setTargetAtTime(musica ? 1.7 * k * volume : 0, t, 0.04); if ((musica || effetti) && this.ctx.state === 'suspended') this.ctx.resume();
  }
};
