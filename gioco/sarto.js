// SARTO: i punti fanno meritare un grado, l'abito comprato con le monete lo fa ottenere. Un abito alla volta, nell'ordine di GRADI.
// Chi ha comprato un abito non lo perde piu', anche se poi perde dei punti. L'abito del Re non si compra: arriva con la corona.
PERSONE.sarto = {
  nome: 'Fabrice, il sarto', ruolo: 'sarto di corte, cuce gli abiti di ogni grado', x: 71.9, z: -29.2, ry: -S / 2,
  asp: { tipo: 'sarto', abito: 0x4a3a52, brache: 0x2e2a34, capelli: 0x6a625a, corti: true, gile: 0xc8b48a, dettagli: 0xb08a4a, calze: 0xe8e0d0 },
  frasi: ['A corte prima si guarda il bottone, poi la faccia. E la faccia spesso delude.', 'Il velluto non mente: si vede subito chi si è seduto sul burro.', 'Il Re cambia abito più volte al giorno. Io cambio aghi.']
};
const SARTO = {
  PREZZI: [0, 40, 60, 75, 80, 85, 90, 95], ORO: 0xb98a3a,
  DICE: {
    vieni: 'Ho sentito parlare bene di te. Ma la corte crede agli occhi, non alle orecchie. Ti serve l\'abito giusto.',
    corto: 'La stoffa c\'è, il filo anche. Mancano solo le monete. Finisci un compito e torna con la paga.',
    fatto: 'Fermo, un\'ultima piega. Ecco. Adesso cammina piano: è l\'abito che deve arrivare per primo.',
    presto: 'Per un abito nuovo è presto. Fatti stimare ancora un poco, poi le misure le prendo io.',
    basta: 'Più di così posso solo cucirti una corona. E quella, ragazzo, non si compra.',
    re: 'Maestà! Non respirate, ho ancora due spilli in bocca.'
  },
  prossimo: () => (!st.re && st.abito < 7 && meritoDi(st.punti) > st.abito ? st.abito + 1 : 0), // 0 = nessun abito da comprare
  miei: () => Math.max(0, st.soldi - ((st.compito && st.compito.paga) || 0)), // i soldi della spesa non sono suoi
  pronto() { const g = this.prossimo(); return !!g && this.miei() >= this.PREZZI[g] && !PRIGIONE.chiusa(); },
  apri() {
    const g = this.prossimo(), D = this.DICE, no = risposta('A presto', 'data-chiudi="1"', !g);
    if (!g) { const v = st.re ? D.re : st.abito > 6 ? D.basta : D.presto; return parlato('sarto', 'Fabrice', v, no, () => {}, { nota: st.re || st.abito > 6 ? '' : `Il prossimo abito è da ${GRADI[st.abito + 1][0]}: servono ${GRADI[st.abito + 1][1]} punti, ne hai ${st.punti}` }); }
    const c = this.PREZZI[g], ok = this.miei() >= c;
    parlato('sarto', 'Fabrice', ok ? D.vieni : D.corto, (ok ? risposta(`Compro l'abito: ${soldi(c)}`, 'data-abito="1"') : '') + no, b => b.dataset.abito && this.compra(g), { nota: `${maiuscola(ABITI[g].nome)}. Grado: ${GRADI[g][0]}. Costa ${soldi(c)}, di tuo hai ${soldi(this.miei())}` });
  },
  compra(g) {
    if (g !== this.prossimo() || this.miei() < this.PREZZI[g]) return; chiudi(); st.soldi -= this.PREZZI[g]; st.abito = g; SUONI.effetto('grado'); banner(GRADI[g][0]);
    avviso(`Nuovo grado: ${GRADI[g][0]}`, 'bene'); parola('Fabrice', this.DICE.fatto, 'sarto'); if (mano) aggiornaMano(); hud(); salva(); setTimeout(() => avviso('Guardati in uno specchio.', 'bene'), 2600);
  },
  // ---- l'angolo del sarto, in fondo al corridoio degli ospiti ----
  arreda(L) {
    const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), W = 0x7a5636;
    B(0x96704a, [73.3, 0.86, -29.2], [0.95, 0.06, 2.6]); B(W, [73.3, 0.77, -29.2], [0.84, 0.12, 2.46]); for (const a of [-0.36, 0.36]) for (const b of [-1.16, 1.16]) B(W, [73.3 + a, 0.36, -29.2 + b], [0.08, 0.72, 0.08]); ost(73.3, -29.2, 0.95, 2.6);
    [[0x8e1f2c, 0], [0x1f3a6a, 1], [0x5a2f6e, 2], [0x2f5a44, 0.5], [0xe4dccb, 1.5]].forEach(([c, i], k) => { const z = -30.28 + (i % 1 ? i : i) * 0.17, y = k > 2 ? 1.09 : 0.965; L.add('tinta', 'asta', c, [73.45, y, z], [0.075, 0.62, 0.075], [0, 0, Math.PI / 2]); L.add('tinta', 'asta', 0xc9ab7a, [73.45, y, z], [0.018, 0.7, 0.018], [0, 0, Math.PI / 2]); });
    B(0x8e1f2c, [73.2, 0.896, -29.1], [0.6, 0.012, 0.72], [0, 0.12, 0]); B(0xf0e6cc, [73.25, 0.904, -28.42], [0.4, 0.004, 0.3], [0, -0.3, 0]); // il taglio sul tavolo e il cartamodello
    for (const s of [-1, 1]) { L.add('oro', 'asta', 0x9a9890, [73.02, 0.912, -28.9], [0.007, 0.24, 0.007], [Math.PI / 2, 0, s * 0.22]); L.add('oro', 'toro', 0x4a4846, [73.02 + s * 0.035, 0.912, -28.76], [0.03, 0.045, 0.03], [Math.PI / 2, 0, 0]); }
    [0xb3202f, 0xe0ad45, 0x2b4c9c, 0xf4efe0].forEach((c, i) => { L.add('tinta', 'asta', c, [73.5, 0.93, -28.3 + i * 0.075], [0.024, 0.07, 0.024]); for (const y of [0.894, 0.968]) L.add('tinta', 'asta', 0xc9ab7a, [73.5, y, -28.3 + i * 0.075], [0.03, 0.008, 0.03]); });
    for (const [x, z, c] of [[73.72, -31.3, 0x4a86c8], [73.7, -31.05, 0xb3202f], [73.72, -30.82, 0xd9b46a]]) L.add('tinta', 'asta', c, [x, 0.72, z], [0.085, 1.42, 0.085], [0, 0, -0.07]); ost(73.7, -31.05, 0.4, 0.8);
    L.add('tinta', 'asta', W, [72.9, 0.42, -27.1], [0.025, 0.84, 0.025]); for (let i = 0; i < 3; i++) B(W, [72.9 + Math.cos(i * 2.094) * 0.14, 0.05, -27.1 + Math.sin(i * 2.094) * 0.14], [0.32, 0.05, 0.05], [0, -i * 2.094, 0]); ost(72.9, -27.1, 0.6, 0.6); // il piede del manichino
  },
  manichino: null, colore: null,
  crea() { // il manichino porta sempre il prossimo abito da comprare
    const m = () => new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), M = { abito: m(), gile: m(), dettagli: m() }, g = new THREE.Group(), mesh = (geo, k, p, s, r) => { const q = new THREE.Mesh(geo, M[k]); q.position.set(...p); q.scale.set(...s); if (r) q.rotation.set(...r); g.add(q); return q; };
    const curva = (P, da = 0, giro = Math.PI * 2) => new THREE.LatheGeometry(new THREE.SplineCurve(P.map(q => new THREE.Vector2(...q))).getPoints(26), 30, da, giro);
    mesh(curva([[0.17, 0.93], [0.185, 1.05], [0.2, 1.2], [0.205, 1.32], [0.17, 1.42], [0.075, 1.47], [0.058, 1.53]]), 'gile', [0, 0, 0], [0.93, 1, 0.7]);
    mesh(curva([[0.33, 0.52], [0.29, 0.68], [0.225, 0.88], [0.2, 1.02], [0.218, 1.2], [0.226, 1.33], [0.19, 1.43], [0.08, 1.485]], 0.34, Math.PI * 2 - 0.68), 'abito', [0, 0, 0], [0.98, 1, 0.76]);
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.19, 1.39, 0], [0.265, 1.24, 0], [0.285, 1.06, 0.03], [0.285, 0.9, 0.08]].map(p => new THREE.Vector3(p[0] * s, p[1], p[2]))); mesh(new THREE.TubeGeometry(c, 14, 0.058, 12), 'abito', [0, 0, 0], [1, 1, 1]); mesh(new THREE.SphereGeometry(0.066, 16, 12), 'abito', [0.186 * s, 1.385, 0], [1.05, 0.9, 1]); const q = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.13, 16, 1, true), 'dettagli', [0.285 * s, 0.93, 0.072], [1, 1, 1], [-0.3, 0, 0]); q.name = 'polso'; for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.012, 8, 6), 'dettagli', [s * (0.086 + 0.03 * Math.max(0, i - 3) / 3), 1.36 - i * 0.1, [0.13, 0.15, 0.147, 0.142, 0.148, 0.168, 0.192][i]], [1, 1, 0.6]); }
    mesh(new THREE.SphereGeometry(0.06, 14, 10), 'dettagli', [0, 1.55, 0], [1, 0.75, 1]); g.position.set(72.9, 0, -27.1); g.rotation.y = -Math.PI / 2 - 0.35; this.manichino = g; this.M = M; scena.add(g);
  },
  passo(dt) {
    const vicino = Math.hypot(G.x - 72.9, G.z + 27.1) < 45; if (!this.manichino) { if (!vicino) return; this.crea(); } this.manichino.visible = vicino; if (!vicino) return;
    const a = ABITI[Math.min(7, st.abito + 1)], k = this.colore === null ? 1 : Math.min(1, dt * 1.6); this.colore = 1; // la stoffa cambia tinta piano
    for (const n in this.M) this.M[n].color.lerp(_colS.set(a[n] ?? { gile: 0xe8dcc0, dettagli: 0xd9b04c }[n]), k);
  }
};
const _colS = new THREE.Color();
{ const prima = ARREDI.corridoio; ARREDI.corridoio = function (L, r) { prima.call(this, L, r); SARTO.arreda(L); }; }
