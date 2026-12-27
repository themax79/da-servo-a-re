// CAVALCARE: andare a cavallo all'aperto. DESTRIERO e' il cavallo che si muove (lo usa anche la carrozza), PALI i posti dove si prende e si lascia,
// SELLA chi lo monta. Si guida con la stessa leva di quando si cammina, al passo o al trotto; oppure segue la strada da solo.
const DESTRIERO = (() => {
  const { sin, cos, PI, min, max, abs, floor } = Math, PEZZI = {}; // un modello per ogni finimento: le copie hanno in comune la forma
  // le ossa: [padre, y, z]; le zampe in ordine: davanti sinistra e destra, dietro sinistra e destra
  const ZAMPE = [[1, 1], [-1, 1], [1, -1], [-1, -1]], GIU = { 1: [[1.0, 0.46], [0.5, 0.52], [0.18, 0.5]], '-1': [[1.0, -0.5], [0.57, -0.785], [0.2, -0.742]] };
  const OSSI = [[-1, 0, 0]]; for (const [, d] of ZAMPE) GIU[d].forEach(([y, z], i) => OSSI.push([i ? OSSI.length - 1 : 0, y, z])); OSSI.push([0, 1.45, 0.58], [0, 1.44, -0.88]); const COLLO = 13, CODA = 14;
  const uno = m => ({ oro: 'tinta', legnoT: 'tinta', stoffa: 'tinta', luce: 'tinta', vernice: 'tinta' }[m] || m);
  function lotto() { if (!PR.sferaF) primitiveFini(); const L = new LottoFuori(), b = L._b; L._b = m => b.call(L, uno(m)); return L; } // tutto in un materiale solo: un disegno per cavallo
  function materia() { if (!MAT.destriero) MAT.destriero = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); return MAT.destriero; }
  function pesa(x, y, z, coda) { // quali ossa muovono questo punto
    if (coda) { const w = liscia(1.44, 1.05, y); return [0, 1 - w, CODA, w]; }
    if (y > 1.16) { const w = liscia(0.02, 0.72, (y - 1.42) * 0.75 + (z - 0.5) * 0.65); return [0, 1 - w, COLLO, w]; }
    const d = z > 0 ? 1 : -1, n = d > 0 ? (x > 0 ? 0 : 1) : x > 0 ? 2 : 3, o = 1 + n * 3, zona = d > 0 ? liscia(0.2, 0.34, z) : liscia(-0.24, -0.4, z), su = liscia(1.14, 0.8, y) * zona * liscia(0.015, 0.07, abs(x)) * liscia(0.34, 0.29, abs(x)); if (su < 0.001) return [0, 1];
    const medio = d > 0 ? liscia(0.57, 0.43, y) : liscia(0.67, 0.49, y), basso = d > 0 ? liscia(0.23, 0.15, y) : liscia(0.26, 0.15, y); return [0, 1 - su, o, su * (1 - medio), o + 1, su * medio * (1 - basso), o + 2, su * medio * basso];
  }
  function forma(chi, col, crin, tiro) {
    const k = chi + (GRAFICA.bella ? 1 : 0); if (PEZZI[k]) return PEZZI[k]; const L = lotto(); if (chi === 'sella' && GRAFICA.bella) L.q = 1; /* e' sempre sotto gli occhi di chi lo monta */ let n0 = 1e9; FINI.cavallo(L, 0, 0, 0, 0, col, crin, { ...tiro, dritto: true, segna: q => (n0 = q._b('tinta').p.length / 3) });
    const g = L.gruppo('').children[0].geometry, P = g.attributes.position, S1 = new Uint16Array(P.count * 4), W1 = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) { const w = pesa(P.getX(i), P.getY(i), P.getZ(i), i >= n0); for (let j = 0; j < w.length; j += 2) { S1[i * 4 + j / 2] = w[j]; W1[i * 4 + j / 2] = w[j + 1]; } }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(S1, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W1, 4)); g.boundingSphere = new THREE.Sphere(V(0, 1.1, 0.2), 2.2); return (PEZZI[k] = g);
  }
  function crea(chi, col, crin, tiro) {
    const g = forma(chi, col, crin, tiro), G1 = new THREE.Group(), O = OSSI.map(() => new THREE.Bone()); OSSI.forEach(([p, y, z], i) => { const [, a, b] = p < 0 ? [0, 0, 0] : OSSI[p]; O[i].position.set(0, y - (p < 0 ? 0 : a), z - (p < 0 ? 0 : b)); if (p >= 0) O[p].add(O[i]); }); G1.add(O[0]); G1.updateMatrixWorld(true);
    const m = new THREE.SkinnedMesh(g, materia()); m.boundingSphere = g.boundingSphere; G1.add(m); m.bind(new THREE.Skeleton(O), new THREE.Matrix4()); return { g: G1, m, O, fase: Math.random(), and: 0, amp: 0, t: Math.random() * 9, cenno: 0, giro: 0, suono: [0, 0, 0, 0] };
  }
  // v: velocita' vera; svolta: di quanto guarda di lato. Passo: le zampe battono una alla volta; trotto: a coppie in diagonale
  function muovi(c, dt, v, svolta = 0, batte) {
    const { O } = c, a = abs(v); c.t += dt; c.amp += (min(1, a / 0.7) - c.amp) * min(1, dt * 6); c.and += (liscia(2.7, 3.7, a) - c.and) * min(1, dt * 4); const T1 = c.and, A1 = 0.42 + 0.1 * T1, duro = 0.64 - 0.26 * T1, giri = min(2.3, max(0.35, a * duro / (1.86 * sin(A1)))) * (a > 0.05 ? 1 : 0); c.fase = (c.fase + dt * giri * (v < 0 ? -1 : 1) + 1) % 1;
    const inizi = [0.25 + 0.25 * T1, 0.75 + 0.25 * T1, 0, 0.5]; // davanti sinistra, davanti destra, dietro sinistra, dietro destra
    for (let i = 0; i < 4; i++) {
      const f = (c.fase + 1 - inizi[i] % 1) % 1, d = ZAMPE[i][1], o = 1 + i * 3, posa1 = f < duro; let s, piega = 0; if (posa1) { s = 1 - 2 * f / duro; } else { const u = (f - duro) / (1 - duro); s = -cos(PI * u); piega = sin(PI * min(1, u * 1.12)); }
      const M = c.amp; O[o].rotation.x = -s * A1 * M * (d > 0 ? 0.86 : 0.8) - piega * M * (d > 0 ? 0.25 + 0.2 * T1 : 0.2 + 0.15 * T1);
      if (d > 0) { O[o + 1].rotation.x = piega * M * (0.95 + 0.45 * T1); O[o + 2].rotation.x = piega * M * 0.7 - (posa1 ? 0.16 * M * sin(PI * f / duro) : 0); } else { O[o + 1].rotation.x = piega * M * (0.72 + 0.3 * T1) + (posa1 ? 0.1 * M * sin(PI * f / duro) : 0); O[o + 2].rotation.x = -(piega * M * 0.35) + (posa1 ? -0.12 * M * sin(PI * f / duro) : piega * M * 0.8); }
      if (posa1 && !c.suono[i] && a > 0.3 && batte) batte(i, T1); c.suono[i] = posa1 ? 1 : 0;
    }
    c.su = c.amp * (T1 * 0.045 * (0.5 - 0.5 * cos(c.fase * 4 * PI)) + (1 - T1) * 0.012 * sin(c.fase * 4 * PI)); O[0].position.y = c.su; O[0].rotation.z = c.amp * (1 - T1) * 0.014 * sin(c.fase * 2 * PI);
    c.giro += (max(-0.5, min(0.5, svolta)) - c.giro) * min(1, dt * 3); const q = 1 - c.amp, ozio = q * (0.09 * sin(c.t * 0.43) * sin(c.t * 0.19 + 1)); O[COLLO].rotation.set(c.amp * ((1 - T1) * 0.045 * sin(c.fase * 4 * PI + 0.6) - 0.05 * T1) + q * 0.05 * sin(c.t * 0.31) + (c.cenno || 0), c.giro + ozio, 0);
    O[CODA].rotation.set(0.05 * sin(c.t * 0.9) - 0.12 * T1 * c.amp, 0, 0.09 * sin(c.t * 1.3) * (0.5 + 0.5 * sin(c.t * 0.37)) + 0.05 * c.amp * sin(c.fase * 2 * PI));
  }
  // ---- i suoni: zoccoli sull'acciottolato ----
  let rumore = null; const pronto1 = () => { const c = SUONI.ctx; return c && c.state === 'running' && SUONI.effetti && !SUONI.zitto && SUONI.uscita && modo !== 'titolo' ? c : null; };
  function soffio(c) { if (!rumore) { rumore = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = rumore.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return rumore; }
  function zoccolo(vol, i = 0) { const c = pronto1(); if (!c || vol < 0.02) return; const t = c.currentTime + 0.005, k = 0.92 + 0.16 * Math.random() + (i > 1 ? -0.1 : 0.05); for (const [f, q, g, dur] of [[1250 * k, 5, 0.5, 0.045], [620 * k, 4, 0.55, 0.06], [170 * k, 1.5, 0.6, 0.075]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = soffio(c); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.setValueAtTime(g * vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(b); b.connect(v); v.connect(SUONI.uscita); s.start(t, Math.random() * 0.8, dur + 0.02); } }
  // chi sta sulla strada si scosta; se non fa in tempo si aspetta. a: [x, z, verso, meta' larghezza, dietro, davanti]. Dice quanto spazio c'e' davanti
  function sgombra([x, z, ry, l, da, a], dt, giocatore) {
    const s = sin(ry), c = cos(ry); let libero = 9; const chi = (o, r, spinta) => { const dx = o.x - x, dz = o.z - z, av = dx * s + dz * c, la = dx * c - dz * s; if (av < da - r || av > a + 3.2 || abs(la) > l + r) return; if (av > a - 0.4) libero = min(libero, max(0, av - a - r)); if (!spinta) return; const k = la < 0 ? -1 : 1, dentro1 = av < a, m = min(l + r - abs(la) + 0.02, dt * (dentro1 ? 9 : 1.9)); for (const w of [k, -k]) { const X = o.x + c * w * m, Z = o.z - s * w * m; if (spinta(X, Z)) { o.x = X; o.z = Z; if ('devia' in o || o.g) o.devia = true; return; } } };
    for (const p of [...passanti, ...ronda]) if (p.g && p.g.visible) chi(p, 0.35, (X, Z) => puoStare(X, Z, 0.3)); for (const p of COMPARSE.vive.values()) if (p.g.visible) chi(p, 0.35); for (const q of ANIMALI.vivi) if (q.g && q.g.visible) chi(q, q.r || 0.25, (X, Z) => puoStare(X, Z, 0.15));
    const E = EVO.E; if (E.g && E.g.visible && E.stato !== 'pancia') { const l = libero; chi(E, 0.22, (X, Z) => puoStare(X, Z, 0.12)); libero = l; } /* si scansa da solo: non ferma mai il cavallo */ if (giocatore) chi(G, 0.45); return libero;
  }
  return { crea, muovi, zoccolo, soffio, pronto: pronto1, sgombra, lotto, materia, COLLO };
})();

// ---- dove si prende e si lascia il cavallo: davanti alla Grande Scuderia, in piazza, al villaggio e al mulino. Mai davanti a una porta ----
const PALI = {
  LISTA: [
    { id: 'scuderia', nome: 'Grande Scuderia', x: 115.5, z: -10, ry: Math.PI / 2 }, { id: 'piazza', nome: "Piazza d'Armi, al cancello", x: 81.4, z: -11, ry: -Math.PI / 2 },
    { id: 'villaggio', nome: 'Villaggio, alla locanda', x: 211.5, z: 58.6, ry: 0 }, { id: 'mulino', nome: 'Mulino', x: 237, z: 32.8, ry: Math.PI }
  ],
  gruppi: {}, disegna() { // due pali torniti e la traversa con gli anelli; un disegno solo, che segue la zona dove sta
    const F = {}; for (const p of this.LISTA) { const k = chiaveGruppo(stanzaIn(p.x, p.z).id), L = F[k] || (F[k] = DESTRIERO.lotto()), s = Math.sin(p.ry), c = Math.cos(p.ry), X = p.x + s * 1.95, Z = p.z + c * 1.95; ost(X, Z, Math.abs(c) > 0.5 ? 2.2 : 0.2, Math.abs(c) > 0.5 ? 0.2 : 2.2);
      L.qui(X, 0, Z, p.ry, () => { for (const m of [-1, 1]) { L.griglia('tinta', 10, 7, (u, v) => { const j = Math.round(v * 7), [r, y] = [[0.075, 0], [0.075, 0.1], [0.055, 0.16], [0.06, 0.9], [0.05, 1.12], [0.085, 1.19], [0.06, 1.27], [0.001, 1.31]][j], g = u * 6.28318; return [m * 0.95 + Math.sin(g) * r, y, Math.cos(g) * r]; }, (u, v) => scuro(v > 0.7 ? 0x2d5a86 : 0x7d5128, 0.8 + 0.25 * caso2(Math.round(u * 10), 3)), true); } L.add('tinta', 'box', 0x8a5a2e, [0, 1.0, 0], [1.86, 0.09, 0.075]); for (const m of [-0.5, 0, 0.5]) L.add('tinta', 'toro', 0x3a3836, [m, 0.9, 0], [0.05, 0.35, 0.05], [1.5708, 0, 0]); });
    }
    for (const k in F) { const g = F[k].gruppo(''); g.children.forEach(m => (m.material = DESTRIERO.materia())); this.gruppi[k] = g; scena.add(g); }
  },
  passo() { for (const k in this.gruppi) this.gruppi[k].visible = GRUPPI[k].visible && modo !== 'titolo'; },
  segni(g, X, Z, k) { // sulla mappa: un ferro di cavallo dove sta il cavallo, una ruota dove sta la carrozza
    const tondo = (o, c, f) => { g.save(); g.translate(X(o.x), Z(o.z)); g.scale(k, k); g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.stroke(); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); f(); g.stroke(); g.restore(); };
    if (SELLA.sbloccato() && !SELLA.su) tondo(SELLA, '#7a4a22', () => { g.arc(0, -1, 5, 2.3, 0.85); }); if (CARROZZA.sbloccata() && !CARROZZA.dentro) tondo(CARROZZA, '#8a1c2e', () => { g.lineWidth = 2; g.arc(0, 0, 6, 0, 7); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.moveTo(-6 * Math.cos(a), -6 * Math.sin(a)); g.lineTo(6 * Math.cos(a), 6 * Math.sin(a)); } });
  },
  vicino(x, z, r = 3.4) { return this.LISTA.find(p => Math.hypot(p.x - x, p.z - z) < r) || null; }
};

// ---- a cavallo ----
const SELLA = (() => {
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math, a1 = a => atan2(sin(a), cos(a)), SU = 0.68, PR1 = 40, DOVE = new Set(['onore', 'piazza', 'armi', 'viale', 'villaggio']), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  let c = null, redini = null, mani = null, palo = null, blocco = null, tDove = 0, avviso1 = 0; const S1 = { su: false, x: 0, z: 0, ry: 0, v: 0, alza: 0, via: null, trotto: false };
  const sbloccato = () => st.re || st.punti >= GRADI[1][1] || !!st.fatti.c2_12;
  const occupato = () => !!ospite || (st.compito && passoOra() && ['ladro', 'segui'].includes(passoOra().t));

  // ---- il cavallo e i suoi finimenti ----
  function prepara() {
    if (c && c.bella === GRAFICA.bella) return; if (c) scena.remove(c.g); c = DESTRIERO.crea('sella', 0x6b3a1c, 0x1c120c, { sella: true }); c.bella = GRAFICA.bella; scena.add(c.g);
    if (!redini) { const g = new THREE.BufferGeometry(), n = 2 * PR1 * 2; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.6), 3)); const ix = []; for (let r = 0; r < 2; r++) for (let i = 0; i < PR1 - 1; i++) { const o = (r * PR1 + i) * 2; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } g.setIndex(ix); redini = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x5a3219, side: THREE.DoubleSide })); redini.frustumCulled = false; }
    c.g.add(redini); S1.c = c;
  }
  // i pugni chiusi: la striscia di cuoio entra sopra, dal lato del pollice, attraversa la mano ed esce sotto
  function pezzo(f) { if (!MAT.figuraL) preparaFigure(); const L = new Figura(1); L.mia = true; f(L); const m = new THREE.Mesh(montaF(L), GRAFICA.bella ? MAT.figuraB : MAT.figuraL); m.geometry.boundingSphere = new THREE.Sphere(V(0, 0, 0), 0.5); return m; }
  const pugno = s => pezzo(L => GUANTI_IO.metti(L, s, [1.85, 1.85], 'mano')), manopola = s => pezzo(L => GUANTI_IO.metti(L, s, null, 'manopola'));
  // ---- infilarsi i guanti: una mano aperta riceve, l'altra tira la manopola. Per toglierli la stessa scena va all'indietro ----
  const DURA = 1.5, APERTA = [0.12, 0.25], TIRA = [1.5, 1.6]; let scenetta = null;
  const nudaF = (L, s, d) => L.con(0, FIN.pelle, () => { manoF(L, s, 0xdfa987, d); L.tubo([[-0.008, 0.021, 0.026], [0.05, 0.026, 0.029]], 12, 6, 0xdfa987); });
  const conManica = (s, d, g) => { GUANTI_IO.su = g; const m = tuaMano(s, d, 0.62); GUANTI_IO.su = false; m.rotation.set(0, 0, 0); return m; };
  const GUARDAROBA = { chi: '', f: null, prepara(tutto) { // un pezzo per immagine mentre ti avvicini al cavallo: cosi' salendo non si ferma niente
    const vr = !!VR.attiva, chi = [vr, GRAFICA.bella, gradoDi(st.punti)].join(); if (chi !== this.chi) { if (this.f) for (const m of Object.values(this.f)) m.geometry.dispose(); this.chi = chi; this.f = {}; } const F = this.f, M = {};
    for (const s of [1, -1]) { M['a' + s] = () => (vr ? pezzo(L => nudaF(L, s, APERTA)) : conManica(s, APERTA, false)); M['g' + s] = () => pezzo(L => GUANTI_IO.metti(L, s, APERTA)); } M.t1 = () => (vr ? pezzo(L => nudaF(L, -1, TIRA)) : conManica(-1, TIRA, false)); M.t2 = () => (vr ? pezzo(L => GUANTI_IO.metti(L, 1, TIRA)) : conManica(1, TIRA, true));
    for (const k in M) if (!F[k]) { F[k] = M[k](); F[k].frustumCulled = false; if (!tutto) return false; } return true;
  } };
  function vestiti(verso, poi) { // verso 1: si mettono; -1: si tolgono
    GUARDAROBA.prepara(true); const g = new THREE.Group(); g.rotation.y = PI; c.g.add(g); scenetta = { g, t: 0, verso, poi, F: GUARDAROBA.f, vr: !!VR.attiva, pitch: G.pitch }; for (const k in scenetta.F) { scenetta.F[k].visible = false; if (k[0] !== 'g') g.add(scenetta.F[k]); } for (const s of [1, -1]) { const a = scenetta.F['a' + s], p = a.geometry.attributes.position; a.add(scenetta.F['g' + s]); a.userData.P = a.userData.P || p.array.slice(); }
    SUONI.effetto('prendi');
  }
  function basi(q, verso, asse) { const y = verso.clone().normalize().negate(), z = asse.clone().addScaledVector(y, -asse.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); q.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
  function dentroGuanto(a, d) { // la parte di mano gia' entrata nella manopola non si disegna: sta dentro il cuoio
    const p = a.geometry.attributes.position, P = a.userData.P, q = 0.105 - d; if (a.userData.q === q) return; a.userData.q = q; for (let i = 0; i < P.length; i += 3) { const y = P[i + 1], dentro = y < q; p.array[i] = dentro ? P[i] * 0.5 : P[i]; p.array[i + 1] = dentro ? q : y; p.array[i + 2] = dentro ? P[i + 2] * 0.5 : P[i + 2]; } p.needsUpdate = true;
  }
  const bersaglio = new THREE.Object3D(), va = new THREE.Vector3(), vb = new THREE.Vector3();
  function scenaGuanti(dt) {
    const a = scenetta; if (!a) return; a.t += dt; const tot = DURA * 2, T = max(0, min(tot - 0.001, a.verso > 0 ? a.t : tot - a.t)), k = floor(T / DURA), u = T - k * DURA, s = k ? -1 : 1, su = liscia(0, 0.34, u) * liscia(DURA, DURA - 0.32, u), d = 0.31 * (1 - liscia(0.36, 1.0, u)) - 0.012 * sin(PI * liscia(1.0, 1.16, u)), F = a.F; for (const n in F) F[n].visible = false;
    const r = F['a' + s], g = F['g' + s], t = F[k ? 't2' : 't1'], giu1 = -0.62 * (1 - su); r.visible = g.visible = t.visible = true; basi(r, V(s * 0.62, 0.3, -0.72), V(0, 1, 0.25)); r.position.set(-s * (0.13 + 0.42 * (1 - su)), 1.97 + giu1 * 0.6, -0.46 + 0.34 * (1 - su)); /* scende di lato, lontano dal collo del cavallo */ g.position.set(0, -max(0, d), 0); if (d < 0) r.position.addScaledVector(V(0, 1, 0).applyQuaternion(r.quaternion), d); dentroGuanto(r, max(0, d));
    basi(t, V(-s * 0.72, -0.1, -0.5), V(0, 0.75, 0.5)); r.updateMatrix(); va.set(-s * 0.02, 0.085 - max(0, d), 0.062).applyMatrix4(r.matrix); vb.set(s * 0.03, -0.1, 0.012).applyQuaternion(t.quaternion); t.position.copy(va).sub(vb);
    if (a.vr && IO.g && IO.g.visible) for (const [m, l] of [[r, s], [t, -s]]) { m.updateWorldMatrix(true, false); m.getWorldPosition(va); m.getWorldQuaternion(bersaglio.quaternion); bersaglio.position.copy(va); bersaglio.updateMatrixWorld(true); bersaglio.position.sub(bersaglio.localToWorld(vb.set(0, -0.012, 0.1)).sub(va)); bersaglio.updateMatrixWorld(true); ioBraccio(l, bersaglio, IO.k); const O = IO.g.userData.fig.ossa[l > 0 ? OS.manoS : OS.manoD]; O.scale.setScalar(0.001); O.updateMatrixWorld(true); }
    if (a.vr) for (const m of VR.corredo.mani) { if (m.nuda) m.nuda.visible = false; m.raggio.visible = m.punto.visible = false; } else { G.pitch += (-0.3 - G.pitch) * min(1, dt * 5); }
    if (a.t >= tot) { const poi = a.poi; finisci(); poi(); }
  }
  function finisci() { if (!scenetta) return; for (const s of [1, -1]) scenetta.F['a' + s].remove(scenetta.F['g' + s]); scenetta.g.parent && scenetta.g.parent.remove(scenetta.g); scenetta = null; }
  function faiMani() {
    togliMani(); mani = new THREE.Group(); mani.vr = !!VR.attiva; mani.s = []; if (!MAT.figuraL) preparaFigure(); GUANTI_IO.su = true; /* a cavallo si portano i guanti */
    for (const s of [1, -1]) { let q; if (mani.vr) { q = pugno(s); q.visible = false; q.userData.m = manopola(s); mani.add(q.userData.m); } else q = manoCheTiene(s, [1.85, 1.85], [-s * 0.075, 1.83, -0.36], [s * 0.24, -0.4, -0.88], [s * 0.12, 0.8, -0.58], 0.008); mani.s.push([s, q]); mani.add(q); }
    GUANTI_IO.su = false;
    if (mani.vr) scena.add(mani); else { mani.rotation.y = PI; c.g.add(mani); }
  }
  function togliMani() { if (!mani) return; mani.parent && mani.parent.remove(mani); mani.traverse(o => o.geometry && o.geometry.dispose()); mani = null; }
  const giroV = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0.35, 0.94).normalize(), V(0, 0.94, -0.35).normalize())), qa = new THREE.Quaternion(), ga = new THREE.Vector3(), gb = new THREE.Vector3();
  function strette(m, s) { // nel visore: il pugno al posto della mano del corpo (o di quella vera), stesso polso e stesso verso
    const q = mani.s.find(k => k[0] === s)[1]; q.visible = false; if (!m.src || !IO.g || !IO.g.visible) return null; const nuda = m.nuda && m.nuda.visible, o = nuda ? m.nuda.polso : m.m; if (!nuda && !m.m.visible) return null; const O = IO.g.userData.fig.ossa[s > 0 ? OS.manoS : OS.manoD]; if (nuda) m.nuda.visible = false; O.updateWorldMatrix(true, false); q.position.setFromMatrixPosition(O.matrixWorld);
    m.m.getWorldQuaternion(qa); if (nuda) o.getWorldQuaternion(qa); q.quaternion.copy(qa).multiply(nuda ? polsi[s > 0 ? 0 : 1] : giroV); q.visible = true; { const w = q.userData.m, E = IO.g.userData.fig.ossa[(s > 0 ? OS.spallaS : OS.spallaD) + 1]; w.visible = true; w.position.copy(q.position); ga.setFromMatrixPosition(E.matrixWorld).sub(q.position).normalize(); w.quaternion.setFromUnitVectors(gb.set(0, 1, 0), ga); w.updateMatrixWorld(true); } O.scale.setScalar(0.001); O.updateMatrixWorld(true); q.updateMatrixWorld(true); if (m.raggio && modo === 'gioco') m.raggio.visible = m.punto.visible = false; return q;
  }
  const polsi = [1, -1].map(s => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, s, 0), V(0, 0, 1), V(s, 0, 0)))); // con le mani nude il visore da' il polso col dorso in su
  function tendi() { // le redini vanno dal morso ai pugni; se nessuno le tiene stanno appoggiate sul collo
    const P = redini.geometry.attributes.position, O = c.O[DESTRIERO.COLLO]; O.updateWorldMatrix(true, false); c.g.updateWorldMatrix(true, true);
    for (const k of [0, 1]) {
      const s = k ? -1 : 1; v1.set(s * 0.062, 1.735 - 1.45, 1.4 - 0.58).applyMatrix4(O.matrixWorld); c.g.worldToLocal(v1); let q = null; if (S1.su && mani && !scenetta) q = mani.vr ? (VR.attiva ? VR.corredo.mani.filter(m => m.src && (m.src.handedness === 'left' ? 1 : -1) === s).map(m => strette(m, s))[0] : null) : mani.s[k][1];
      const T = []; if (q) { q.updateWorldMatrix(true, false); q.localToWorld(ga.set(-s * 0.024, -0.092, 0)); q.localToWorld(gb.set(-s * 0.024, -0.092, 1)); c.g.worldToLocal(ga); c.g.worldToLocal(gb); gb.sub(ga).normalize(); if (gb.y < 0) gb.negate(); if (ga.distanceTo(v2.set(0, 1.8, 0.4)) > 1.1) q = null; }
      if (q) { const d = v2.copy(v1).sub(ga), l = d.length(), su = gb.clone(); T.push(v1.clone()); for (const u of [0.25, 0.5, 0.75]) T.push(ga.clone().addScaledVector(su, 0.075).lerp(v1, 1 - u).add(V(s * 0.1 * sin(PI * u) * (l > 0.5 ? 1 : 0.3), -0.05 * sin(PI * u), 0))); T.push(ga.clone().addScaledVector(su, 0.05), ga.clone(), ga.clone().addScaledVector(su, -0.055), ga.clone().addScaledVector(su, -0.1).add(V(s * 0.012, -0.035, 0)), ga.clone().addScaledVector(su, -0.1).add(V(s * 0.02, -0.16, 0.02)), ga.clone().addScaledVector(su, -0.1).add(V(s * 0.018, -0.27, 0.025))); }
      else T.push(v1.clone(), V(s * 0.17, 1.66, 1.1), V(s * 0.17, 1.62, 0.85), V(s * 0.15, 1.66, 0.65), V(s * 0.09, 1.7, 0.5), V(s * 0.03, 1.72, 0.42));
      const C1 = new THREE.CatmullRomCurve3(T, false, 'centripetal'); for (let i = 0; i < PR1; i++) { const u = i / (PR1 - 1), p = C1.getPoint(u), t = C1.getTangent(u), w = 0.009 / (hypot(t.y, t.z) || 1), o = (k * PR1 + i) * 2; P.setXYZ(o, p.x, p.y + t.z * w, p.z - t.y * w); P.setXYZ(o + 1, p.x, p.y - t.z * w, p.z + t.y * w); }
    } P.needsUpdate = true;
  }
  function dopo(dt = 0.016) { // quando corpo e mani sono al loro posto
    if (!c || !c.g.visible || modo === 'titolo') return; if (S1.su && (!mani || mani.vr !== !!VR.attiva)) faiMani(); if (mani && mani.vr) for (const [, q] of mani.s) q.visible = q.userData.m.visible = false; if (mani && !mani.vr) mani.visible = !scenetta; if (!S1.su && !scenetta && sbloccato() && hypot(S1.x - G.x, S1.z - G.z) < 6) GUARDAROBA.prepara(false); if (scenetta && S1.su) scenaGuanti(dt); if (S1.su || hypot(S1.x - G.x, S1.z - G.z) < 25) tendi();
  }
  // ---- fermo al palo ----
  function lega(p) { palo = p; st.mezzi = st.mezzi || {}; st.mezzi.cavallo = p.id; Object.assign(S1, { x: p.x, z: p.z, ry: p.ry, v: 0, via: null }); if (!blocco) OST.push((blocco = { x0: 0, x1: 0, z0: 0, z1: 0 })); const n = abs(sin(p.ry)) > 0.5; Object.assign(blocco, n ? { x0: p.x - 1.05, x1: p.x + 1.3, z0: p.z - 0.36, z1: p.z + 0.36 } : { x0: p.x - 0.36, x1: p.x + 0.36, z0: p.z - 1.05, z1: p.z + 1.3 }); }
  function slega() { if (blocco) Object.assign(blocco, { x0: 1e6, x1: 1e6, z0: 1e6, z1: 1e6 }); palo = null; }
  const visto = p => { const r = stanzaIn(p.x, p.z); return r && gruppoVisibile(r); };
  function garzone() { // quando non lo vedi, un garzone lo porta al palo piu' vicino a te
    if (!palo || S1.su) return; let m = null, d = 1e9; for (const p of PALI.LISTA) { const q = hypot(p.x - G.x, p.z - G.z); if (q < d) { d = q; m = p; } } if (m === palo || d > hypot(palo.x - G.x, palo.z - G.z) - 6) return; const lontano = p => !visto(p) || hypot(p.x - G.x, p.z - G.z) > 70; if (lontano(palo) && lontano(m)) lega(m);
  }

  // ---- salire e scendere ----
  function sali() {
    if (!sbloccato()) return void avviso(`Per montare a cavallo devi diventare ${GRADI[1][0]} (${GRADI[1][1]} punti), oppure portare il pane a Étienne in scuderia nel capitolo 2`); if (occupato()) return void avviso('Prima finisci quello che stai facendo: non puoi andare a cavallo adesso');
    prepara(); slega(); EVO.chiudiMenu(); ferma(); Object.assign(S1, { su: true, v: 0, via: null, partito: false, da: 0, alza: SU }); G.x = S1.x; G.z = S1.z; G.yaw = S1.ry + PI; G.pitch = -0.08; faiMani(); MONTA.sede = null; SUONI.effetto('prendi'); ANIMALI.verso('sbuffo', S1, 0.6); if (mano) mano.visible = false; vestiti(1, () => chiedi(true));
  }
  function scendi(dove, zitto, nudo) { // si scende a sinistra, dove c'e' posto
    if (!S1.su) return; if (!zitto && !nudo) { if (!scenetta) { S1.v = 0; vestiti(-1, () => scendi(dove, false, true)); } return; } finisci(); S1.su = false; S1.alza = 0; togliMani(); IO.gambe = false; const p = dove || PALI.vicino(S1.x, S1.z, 4.2); if (zitto) { lega(PALI.LISTA.find(q => q.id === (st.mezzi || {}).cavallo) || PALI.LISTA[0]); G.passo = 0; MONTA.fine(); return; }
    lega(p || PALI.LISTA[0]); const s = sin(palo.ry), k = cos(palo.ry); for (const [l, d] of [[1.05, 0], [-1.05, 0], [1.4, -0.6], [-1.4, -0.6], [0, -2]]) { const x = palo.x + k * l + s * d, z = palo.z - s * l + k * d; if (!puoStare(x, z)) continue; G.x = x; G.z = z; G.yaw = atan2(-(palo.x + s * 0.5 - x), -(palo.z + k * 0.5 - z)); break; }
    G.pitch = -0.05; MONTA.fine(); SUONI.effetto('prendi'); EVO.accanto(); aggiornaMano(); salva();
  }
  function via() { if (S1.su) scendi(null, true); if (c) { scena.remove(c.g); c = null; } palo = null; const k = (st.mezzi || {}).cavallo; lega(PALI.LISTA.find(p => p.id === k) || PALI.LISTA[0]); prepara(); }
  function chiedi(prima) {
    const qui1 = PALI.vicino(S1.x, S1.z, 4.2); pannello(`<h2>Dove andiamo?</h2><p>${VR.attiva ? 'Guidi con la leva sinistra: il cavallo va dove guardi. Il pulsante laterale lo mette al trotto.' : 'Guidi con la stessa leva di quando cammini: poco per il passo, fino in fondo per il trotto.'} Oppure segue la strada da solo.</p><div class="opz"><button class="forte" data-d="io">Guido io</button>${PALI.LISTA.filter(p => p !== qui1).map(p => `<button data-d="${p.id}">Da solo: ${p.nome}</button>`).join('')}${qui1 ? `<button data-d="giu">${prima ? 'Resto a terra' : 'Scendi da cavallo'}</button>` : ''}</div>`, b => {
      const d = b.dataset.d; if (!d) return; chiudi(); if (!S1.su) return; if (d === 'giu') return scendi(qui1); S1.via = null; if (d !== 'io') daSolo(PALI.LISTA.find(p => p.id === d));
    });
  }
  function daSolo(p) { const P = strada(p); if (!P) return void avviso('Da qui il cavallo non trova la strada: guidalo tu'); S1.via = { p, P, i: 0, t: 0, fermo: 0 }; avviso(`Il cavallo va da solo: ${p.nome}. Prendi la leva per fermarlo e guidare tu`); }

  // ---- la strada: una griglia di passi da un metro, calcolata solo dove serve ----
  const CELLE = new Map(); function aperta(i, j, largo) { const k = i * 1000 + j + (largo ? 0.5 : 0); let v = CELLE.get(k); if (v === undefined) { const x = 44 + i, z = -42 + j, r = stanzaIn(x, z); v = ((r && DOVE.has(r.id)) || (!r && puoStare(x, z, 0.6))) && puoStare(x, z, largo ? 1.15 : 0.55); CELLE.set(k, v); } return v; }
  function strada(p) {
    CELLE.clear(); const N = 200, da = [Math.round(S1.x - 44), Math.round(S1.z + 42)], fx = p.x - sin(p.ry) * 2.2, fz = p.z - cos(p.ry) * 2.2, a = [Math.round(fx - 44), Math.round(fz + 42)], C1 = new Map(), coda = [[0, da[0], da[1]]], k = (i, j) => i * N + j; C1.set(k(...da), { g: 0, p: -1, i: da[0], j: da[1] }); let fine1 = null, giri = 0;
    const su = q => { coda.push(q); let i = coda.length - 1; while (i) { const m = (i - 1) >> 1; if (coda[m][0] <= coda[i][0]) break; [coda[m], coda[i]] = [coda[i], coda[m]]; i = m; } }, prendi1 = () => { const q = coda[0], u = coda.pop(); if (coda.length) { coda[0] = u; let i = 0; for (;;) { let m = i; for (const s of [i * 2 + 1, i * 2 + 2]) if (s < coda.length && coda[s][0] < coda[m][0]) m = s; if (m === i) break; [coda[m], coda[i]] = [coda[i], coda[m]]; i = m; } } return q; };
    while (coda.length && giri++ < 40000) { const [, i, j] = prendi1(), q = C1.get(k(i, j)); if (q.ok) continue; q.ok = true; if (abs(i - a[0]) + abs(j - a[1]) < 2) { fine1 = q; break; } for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) { if (!di && !dj) continue; const I = i + di, J = j + dj; if (I < 0 || J < 0 || I > 197 || J > 106 || !aperta(I, J)) continue; if (di && dj && (!aperta(I, j) || !aperta(i, J))) continue; const g = q.g + hypot(di, dj) * (aperta(I, J, true) ? 1 : 3), K1 = k(I, J), o = C1.get(K1); if (o && o.g <= g) continue; C1.set(K1, { g, p: k(i, j), i: I, j: J }); su([g + hypot(I - a[0], J - a[1]), I, J]); } }
    if (!fine1) return null; const R = []; for (let q = fine1; q; q = C1.get(q.p)) R.push([44 + q.i, -42 + q.j]); R.reverse(); // poi si tolgono gli spigoli: si va dritti finche' si vede libero
    const vede = (u, w) => { const n = Math.ceil(hypot(w[0] - u[0], w[1] - u[1]) / 0.5); for (let i = 1; i < n; i++) if (!puoStare(u[0] + (w[0] - u[0]) * i / n, u[1] + (w[1] - u[1]) * i / n, 1.0)) return false; return true; }, F = [R[0]]; for (let i = 0; i < R.length - 1;) { let j = min(R.length - 1, i + 26); while (j > i + 1 && !vede(R[i], R[j])) j--; F.push(R[j]); i = j; } F.push([fx, fz], [p.x, p.z]); return F;
  }

  // ---- andare ----
  const sta = (x, z, ry) => { const s = sin(ry), k = cos(ry), r = stanzaIn(x, z); return (!r || DOVE.has(r.id)) && puoStare(x, z, 0.5) && puoStare(x + s * 1.15, z + k * 1.15, 0.3) && puoStare(x - s * 0.75, z - k * 0.75, 0.32) && fuoriPorta(x + s * 1.15, z + k * 1.15); };
  const fuoriPorta = (x, z) => { const r = stanzaIn(x, z); if (r) return DOVE.has(r.id); return PORTE.some(p => !p.seg && DOVE.has(p.a) && DOVE.has(p.b) && abs(x - p.x) < 2 && abs(z - p.z) < p.w / 2 + 0.6); }; // le porte delle stanze non si passano a cavallo
  const davantiPorta = () => PORTE.find(p => !p.aperto && !p.seg && (p.asse === 'x' ? abs(S1.x - p.x) < 4.3 && abs(S1.z - p.z) < p.w / 2 + 0.4 : abs(S1.z - p.z) < 4.3 && abs(S1.x - p.x) < p.w / 2 + 0.4));
  function batte(i, tr) { DESTRIERO.zoccolo(0.26 + 0.1 * tr, i); }
  function guida(dt, mx, my, forte) { // mx, my: la leva; restituisce quanto si muove, da 0 a 1
    if (!S1.su) return 0; prepara(); if (scenetta) { S1.v = 0; if (mano) mano.visible = false; DESTRIERO.muovi(c, dt, 0, 0, batte); return 0; } if (mano) mano.visible = false; const n = min(1, hypot(mx, my)), vr = !!VR.attiva; let vuole = 0, gira = 0, dir = null;
    if (S1.via && n > 0.35) { S1.via = null; avviso('Adesso guidi tu'); }
    if (S1.via) { const w = S1.via; let q = w.P[w.i + 1]; if (!q) { arrivato(); return 0; } while (w.i < w.P.length - 2 && hypot(q[0] - S1.x, q[1] - S1.z) < 1.7) { w.i++; q = w.P[w.i + 1]; } const d = hypot(q[0] - S1.x, q[1] - S1.z), ultimo1 = w.i === w.P.length - 2; let resta = d; for (let i = w.i + 1; i < w.P.length - 1; i++) resta += hypot(w.P[i + 1][0] - w.P[i][0], w.P[i + 1][1] - w.P[i][1]); if (ultimo1 && d < 0.45) { arrivato(); return 0; } dir = atan2(q[0] - S1.x, q[1] - S1.z); vuole = min(vr ? 4.6 : 6.2, 0.55 + resta * 0.8) * max(0.12, cos(min(1.5, abs(a1(dir - S1.ry)) * 1.25))); if (d < 5 && !ultimo1) { const r2 = w.P[w.i + 2], g2 = abs(a1(atan2(r2[0] - q[0], r2[1] - q[1]) - dir)); vuole = min(vuole, 2 + (6.2 - 2) * max(0, 1 - g2) + d * 0.35); } S1.trotto = vuole > 3; }
    else if (n > 0.12) { S1.trotto = vr ? !!forte : forte || n > 0.8; const passo1 = vr ? 2.2 : 2.3, trotto1 = vr ? 5.2 : 6.6; if (vr) { dir = G.yaw + PI - atan2(mx, my); if (my < -0.55 && abs(mx) < 0.5) { dir = null; vuole = -0.8 * n; } else vuole = S1.trotto ? trotto1 : passo1 * min(1, 0.4 + n); } else { gira = -mx * (1.9 - 0.7 * min(1, S1.v / 6)); if (my < -0.3) vuole = -0.9; else if (my > 0.12) { vuole = S1.trotto ? trotto1 : passo1 * min(1, 0.4 + my); dir = G.yaw + PI; } } if (dir !== null) vuole *= max(0.15, cos(min(1.5, abs(a1(dir - S1.ry)) * 1.2))); }
    else { S1.trotto = false; const p = davantiPorta(); if (p) { const s = sin(S1.ry) * (S1.x - p.x) + cos(S1.ry) * (S1.z - p.z); vuole = s < -1.6 ? -0.9 : 1.5; if (vuole > 0 && !sta(S1.x + sin(S1.ry) * 0.4, S1.z + cos(S1.ry) * 0.4, S1.ry)) vuole = -0.9; } } // davanti a una porta non si resta: fa ancora qualche passo
    if (!vr && gira) { const g = gira * dt; G.yaw += g; if (my <= 0.12) dir = G.yaw + PI; }
    let dg = 0; if (dir !== null) { const e = a1(dir - S1.ry), m = (S1.via ? 1.7 : 1.9) * (vr ? 0.62 : 1) * dt * (0.45 + 0.55 * min(1, abs(e) * 2)); dg = max(-m, min(m, e * min(1, dt * 7))); if (abs(e) < 0.01) dg = 0; }
    const spazio = DESTRIERO.sgombra([S1.x, S1.z, S1.ry, 0.42, -1.1, 1.5], dt); if (vuole > 0 && spazio < 1.4) vuole = min(vuole, max(0, (spazio - 0.25) * 2.2));
    let scosta = false; const acc = (vuole > S1.v ? 3 : 5) * (vr ? 0.6 : 1); S1.v += max(-acc * dt, min(acc * dt, vuole - S1.v)); const k1 = Math.max(1, Math.ceil(abs(S1.v) * dt / 0.12)); let fatto = 0, x0 = S1.x, z0 = S1.z;
    if (dg || !sta(S1.x, S1.z, S1.ry)) { // se girando toccherebbe qualcosa si scosta di qualche passo, senza mai restare incastrato
      const r = S1.ry + dg; if (sta(S1.x, S1.z, r)) S1.ry = r; else { let m = null; for (let d = 0.08; d < 1.7 && !m; d += 0.12) for (let i = 0; i < 12; i++) { const a = S1.ry + i * PI / 6, X = S1.x + sin(a) * d, Z = S1.z + cos(a) * d; if (sta(X, Z, r) && puoStare((X + S1.x) / 2, (Z + S1.z) / 2, 0.3)) { m = [X, Z, d]; break; } } if (m) { const q = min(1, 1.5 * dt / m[2]); S1.x += (m[0] - S1.x) * q; S1.z += (m[1] - S1.z) * q; S1.ry += dg * (q >= 1 ? 1 : 0.35); if (q < 1) dg *= 0.35; scosta = true; } else dg = 0; }
    }
    for (let i = 0; i < k1; i++) { const p = S1.v * dt / k1, X = S1.x + sin(S1.ry) * p, Z = S1.z + cos(S1.ry) * p; if (sta(X, Z, S1.ry) || (!sta(S1.x, S1.z, S1.ry) && puoStare(X, Z, 0.4) && p < 0)) { S1.x = X; S1.z = Z; fatto += abs(p); } else { let ok = false; for (const l of [0.7, -0.7, 1.3, -1.3]) { const r = S1.ry + l, X2 = S1.x + sin(r) * p * 0.7, Z2 = S1.z + cos(r) * p * 0.7; if (sta(X2, Z2, S1.ry)) { S1.x = X2; S1.z = Z2; fatto += abs(p) * 0.7; ok = true; break; } } if (!ok) { S1.v *= 0.6; if (n > 0.3 && S1.v > 0 && tempoTot - avviso1 > 9) { const r = stanzaIn(S1.x + sin(S1.ry) * 1.9, S1.z + cos(S1.ry) * 1.9); if (r && !DOVE.has(r.id)) { avviso1 = tempoTot; avviso(r.fuori ? 'In questo cortile si entra solo a piedi' : 'A cavallo non si entra nelle stanze'); } } break; } } }
    if (S1.via) { const w = S1.via; w.fermo = hypot(S1.x - x0, S1.z - z0) < 0.1 * dt ? w.fermo + dt : 0; if (w.fermo > 2.5) { const P = w.rif > 2 ? null : strada(w.p); if (P) S1.via = { p: w.p, P, i: 0, fermo: 0, rif: (w.rif || 0) + 1 }; else { S1.via = null; avviso('La strada è bloccata: guidalo tu', 'male'); } } MONTA.giro += dg; }
    if (!vr && S1.via) { G.yaw += dg; const e = a1(S1.ry + PI - G.yaw); if (!sguardo && dt) G.yaw += e * min(1, dt * 0.7); } if (hypot(S1.x - x0, S1.z - z0) > 0.001) S1.partito = true;
    G.x = S1.x; G.z = S1.z; DESTRIERO.muovi(c, dt, scosta && abs(S1.v) < 0.8 ? 0.8 : S1.v * (fatto > 0.0001 || abs(S1.v) < 0.3 ? 1 : 0.2), dg / max(dt, 0.001) * 0.25, batte); return min(1, abs(S1.v) / 6);
  }
  function arrivato() { const p = S1.via.p; S1.via = null; S1.v = 0; lega(p); slega(); avviso(`Siamo arrivati: ${p.nome}`, 'bene'); S1.x = p.x; S1.z = p.z; G.x = S1.x; G.z = S1.z; DESTRIERO.muovi(c, 0.016, 0); }
  function azioni1() { if (scenetta) return []; const p = PALI.vicino(S1.x, S1.z, 4.2); if (p && abs(S1.v) < 1.2 && !S1.via) return [{ testo: 'Scendi da cavallo', v: 0, f: () => scendi(p) }]; return S1.via ? [{ testo: 'Guido io', v: 0, f: () => { S1.via = null; } }] : [{ testo: 'Dove andiamo?', v: 0, f: () => chiedi(false) }]; }
  function azioni(out) { if (S1.su || !palo) return; const d = hypot(S1.x - G.x, S1.z - G.z); if (d > 2.6) return; const dir = ((S1.x - G.x) * -sin(G.yaw) + (S1.z - G.z) * -cos(G.yaw)) / (d || 1); if (dir < 0.1) return; out.push({ testo: 'Sali a cavallo', v: d - dir * 1.5, f: sali }); }

  // ---- ogni immagine, qualunque cosa si stia facendo ----
  function passo(dt) {
    PALI.passo(); if (modo === 'titolo') { if (c) c.g.visible = false; return; } if (!palo && !S1.su) via(); prepara(); if (S1.su && (hypot(G.x - S1.x, G.z - S1.z) > 1.5 || ballo || musica)) { const x = G.x, z = G.z, y = G.yaw; scendi(null, true); G.x = x; G.z = z; G.yaw = y; aggiornaMano(); } // qualcosa lo ha portato altrove
    c.g.visible = S1.su || visto(S1); if (!c.g.visible) { tDove += dt; if (tDove > 1.5) { tDove = 0; garzone(); } return; } tDove += dt; if (tDove > 1.5) { tDove = 0; garzone(); st.mezzi = st.mezzi || {}; if (!st.mezzi.dettoC && sbloccato() && modo === 'gioco') { st.mezzi.dettoC = 1; avviso('Adesso puoi andare a cavallo: lo trovi sellato ai pali, davanti alla scuderia e in piazza', 'bene'); } }
    if (!S1.su || modo !== 'gioco') { if (hypot(S1.x - G.x, S1.z - G.z) < 40) DESTRIERO.muovi(c, dt, 0, 0); } const r = stanzaIn(S1.x, S1.z); c.g.position.set(S1.x, r ? altezza(r, S1.x, S1.z) : 0, S1.z); c.g.rotation.y = S1.ry; if (!S1.su && mani) togliMani();
  }
  function posa1(g, O) { // le tue gambe stanno a cavalcioni, i piedi nelle staffe
    O[OS.bacino].position.set(0, 0.94, 0); O[OS.bacino].rotation.set(0, 0, 0); for (const [i, s] of [[OS.cosciaS, 1], [OS.cosciaD, -1]]) { O[i].rotation.set(-0.82, s * 0.35, s * 0.5); O[i + 1].rotation.set(0.95, 0, -s * 0.42); O[i + 2].rotation.set(-0.12, 0, 0); } if (O[OS.gonna]) O[OS.gonna].rotation.set(-0.5, 0, 0);
  }
  return Object.assign(S1, { S1, sbloccato, sali, scendi, azzera: via, chiedi, guida, passo, dopo, mani: () => mani, veste: () => scenetta, azioni, azioniSu: azioni1, posa: posa1, strada, daSolo, sta, get palo() { return palo; }, cavallo: () => c });
})();
// quel che vale per il cavallo e per la carrozza: dove sta la testa di chi viaggia
const MONTA = {
  sede: null, giro: 0, si: () => SELLA.su || CARROZZA.dentro, get alza() { return SELLA.su ? SELLA.alza : CARROZZA.dentro ? CARROZZA.ALZA : 0; },
  onda() { return SELLA.su && SELLA.c ? SELLA.c.su * 0.7 : CARROZZA.dentro ? Math.min(1, CARROZZA.v / 5) * 0.006 * Math.sin(tempoTot * 7.3) : 0; }, // sullo schermo un dondolio leggero; nel visore niente
  fine() { this.sede = null; this.giro = 0; if (VR.attiva) VR.attiva.allinea = true; },
  // nel visore: la sella o il sedile stanno sotto la testa, com'era quando sei salito. La stanza gira solo con le curve della strada, piano
  vr(p, locale) {
    const a = VR.attiva, carro = VR.corredo.carro; if (!this.sede) { this.sede = { x: p.x, y: p.y, z: p.z }; carro.rotation.y = G.yaw - locale; this.giro = 0; } carro.rotation.y += this.giro; this.giro = 0; const s = this.sede, [sx, sz] = vrGira(carro.rotation.y, s.x, s.z); carro.position.set(G.x - sx, G.y + ALTEZZA_OCCHI + this.alza - s.y, G.z - sz); a.g = [G.x, G.z]; a.allinea = false; if (a.corpoYaw === undefined) a.corpoYaw = locale; return vrGira(carro.rotation.y, p.x, p.z);
  }
};
