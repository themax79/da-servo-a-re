// ARREDI DELLA GALLERIA: torciere dorate con le figure che reggono un candelabro di cristallo, sgabelli lungo le pareti
// e la fila di mezzo dei lampadari. Va caricato dopo lampadari.js e prima di gioco.js.
const ARREDI_GALLERIA = {
  // sgabelli a coppie sotto specchi e finestre, lontani da porte e aranci: centro della campata
  CAMPATE: { e: [-21, -8.4, 8.4, 21], o: [-21, -8.4, 8.4, 21] }, POSTO: { e: 0.78, o: 1.06 },
  LUMI: [-24, -16, -8, 0, 8, 16, 24], modelli: [],
  dentro: (x, z) => x > -26 && x < -16 && Math.abs(z) < 30,
  // ---- la torciera: base a tre lati, donna panneggiata, corno con il candelabro. Costruita una volta, poi copiata ----
  base(L) {
    const O = OROC, giro = 6.28318, tri = (P, col) => L.griglia('oro', 18, P.length - 1, (u, v) => { // pianta a triangolo con gli angoli tagliati e i lati rientranti
      const [r, y] = P[Math.round(v * (P.length - 1))], a = u * giro, k = 0.85 + 0.15 * Math.cos(a * 3); return [Math.sin(a) * r * k, y, Math.cos(a) * r * k]; }, col, true);
    tri([[0, 0.05], [0.3, 0.05], [0.31, 0.07], [0.3, 0.1], [0.25, 0.12], [0.215, 0.17], [0.2, 0.27], [0.215, 0.33], [0.265, 0.36], [0.275, 0.39], [0.26, 0.41], [0, 0.41]], (u, v) => scuro(O, v > 0.36 && v < 0.62 ? 0.72 : 1));
    for (let i = 0; i < 3; i++) L.qui(0, 0, 0, i * giro / 3, () => { // zampa, voluta e foglia su ogni angolo
      CIBI.tornio(L, 'oro', [[0, 0], [0.034, 0.004], [0.048, 0.03], [0.03, 0.066], [0, 0.075]], 6, O, { p: [0, 0, 0.27] }); tuboL(L, 'oro', [[0, 0.07, 0.29], [0, 0.15, 0.27], [0, 0.24, 0.215], [0, 0.31, 0.225], [0, 0.35, 0.215]], t => 0.032 - 0.012 * t, O, 7, 5);
      L.qui(0, 0, 0, giro / 6, () => { L.griglia('oro', 4, 4, (u, v) => { const x = (u - 0.5) * 2, w = 0.085 * Math.sin(0.35 + v * 2.5); return [x * w, 0.155 + 0.17 * v, 0.137 + 0.034 * (1 - x * x) + 0.01 * v]; }, (u, v) => scuro(O, 0.75 + 0.3 * (1 - Math.abs(u - 0.5) * 2))); }); });
  },
  figura(L, n) { // alta un metro e trenta sopra la base; le braccia alzate reggono il piatto del candelabro
    const s = 0.8, y0 = 0.4, O = OROC, T = q => [q[0] * s, y0 + q[1] * s, q[2] * s];
    L.griglia('oro', 28, 20, (u, v) => T(SCULTURE.veste(u * 6.28318 - 3.14159, 1.54 * v, n)), (u, v) => scuro(O, 0.55 + 0.45 * SCULTURE.veste(u * 6.28318 - 3.14159, 1.54 * v, n)[3]), true);
    L.griglia('oro', 5, 18, (u, v) => { const g = -1.5 + v * 3.35, Y = 1.38 - v * 0.52 - u * 0.15, p = SCULTURE.veste(g, Y, n), l = Math.hypot(p[0], p[2]) || 1, e = (0.002 + 0.028 * Math.sin(Math.PI * u)) * Math.min(1, Math.sin(Math.PI * v) * 5) - 0.006; return T([p[0] * (1 + e / l), Y, p[2] * (1 + e / l)]); }, (u, v) => scuro(O, 0.7 + 0.3 * Math.cos(u * 9 + v * 3) ** 2)); // la sciarpa di traverso
    L.griglia('oro', 8, 5, (u, v) => { const a = u * 6.28318, e = (v - 0.5) * 3.14159; return T([Math.sin(a) * Math.cos(e) * 0.088, 1.638 + Math.sin(e) * 0.118, -0.034 + Math.cos(a) * Math.cos(e) * 0.096]); }, (u, v) => scuro(O, 0.72 + 0.28 * v), true); // i capelli raccolti sulla nuca
    for (const k of [-1, 1]) { // spalla, gomito in fuori, mano sotto il piatto
      tuboL(L, 'oro', [[k * 0.085, 1.355, -0.012], [k * 0.17, 1.385, -0.004], [k * 0.25, 1.445, 0.018], [k * 0.305, 1.505, 0.036], [k * 0.302, 1.565, 0.04], [k * 0.262, 1.66, 0.034], [k * 0.218, 1.755, 0.022], [k * 0.182, 1.838, 0.01]].map(T), t => (t < 0.45 ? 0.05 - 0.028 * t : 0.0375 + 0.006 * Math.sin((t - 0.45) * 5.2) - 0.024 * (t - 0.45)) * s, O, 20, 8);
      L.griglia('oro', 14, 6, (u, v) => { const a = u * 6.28318 * k, r = (0.058 + 0.013 * Math.sin(v * 3.14159) + 0.005 * Math.sin(a * 5) * v) * s, c = T([k * (0.105 + 0.115 * v), 1.362 + 0.052 * v, -0.008 + 0.012 * v]), n1 = [k * 0.42 * Math.cos(a) * -1, 0.9 * Math.cos(a), Math.sin(a)]; return [c[0] + n1[0] * r, c[1] + n1[1] * r, c[2] + n1[2] * r]; }, (u, v) => scuro(O, 0.72 + 0.28 * Math.sin(u * 31.4 + 1.6) ** 2), true); // la manica corta, arricciata
      const M1 = [[0.13, 1.846], [0.182, 1.866], [0.213, 1.895], [0.207, 1.926], [0.18, 1.922]]; L.griglia('oro', 8, 4, (u, v) => { const [r, h] = M1[Math.round(v * 4)], i = Math.round(u * 8), a = k * 1.5 + (u - 0.5) * 0.36, e = i % 2 ? 0.007 : i % 8 ? 0 : -0.034, h1 = h + (i % 8 ? e * 0.6 : v < 0.6 ? 0.014 : -0.012); return [Math.sin(a) * (r + e), h1, Math.cos(a) * (r + e)]; }, (u) => scuro(O, Math.round(u * 8) % 2 ? 1.05 : 0.7)); } // le dita sull'orlo
    const M = new THREE.Matrix4().compose(V(0, y0 - 0.048 * s, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, n ? 0.12 : -0.12, 0)), V(s, s, s)); SCULTURE.incolla(L, 'oro', SCULTURE.testa(2, CANDELE.leggero ? 0.1 : 0.16, false), M, O);
  },
  candelabro(L) { // piatto dorato, fusto di cristallo, sei bracci con le gocce e una candela in cima
    const O = OROC, G = LAMPADARI.gemma, giro = 6.28318, y = 1.88, t = (m, P, n, c) => CIBI.tornio(L, m, P.map(([r, h]) => [r, y + h]), n, c);
    t('oro', [[0, -0.1], [0.06, -0.09], [0.1, -0.04], [0.17, 0], [0.2, 0.025], [0.185, 0.04], [0.05, 0.035], [0.035, 0.07]], 14, O);
    t('cristallo', [[0.03, 0.06], [0.065, 0.12], [0.03, 0.19], [0.05, 0.27], [0.022, 0.36], [0.04, 0.45], [0.018, 0.53]], 7, 0xffffff); t('oro', [[0.012, 0.52], [0.045, 0.545], [0.04, 0.56], [0.018, 0.565]], 8, O);
    const candela = (r, h) => { L.add('luce', 'asta', 0xfff3d8, [0, h + 0.075, r], [0.013, 0.15, 0.013]); L.add('luce', 'ott', 0xffc95a, [0, h + 0.185, r], [0.015, 0.04, 0.015]); }; candela(0, y + 0.555);
    for (let i = 0; i < 6; i++) L.qui(0, 0, 0, i * giro / 6, () => {
      tuboL(L, 'oro', [[0, y + 0.15, 0.04], [0, y + 0.1, 0.12], [0, y + 0.14, 0.2], [0, y + 0.25, 0.225]], 0.008, O, 7, 4); CIBI.tornio(L, 'oro', [[0.008, -0.01], [0.034, 0.005], [0.036, 0.015], [0.016, 0.02], [0.018, 0.045], [0, 0.045]], 6, O, { p: [0, y + 0.25, 0.225] }); candela(0.225, y + 0.29);
      for (const [a, l] of [[0, 0.085], [2.1, 0.065], [4.2, 0.065]]) G(L, a ? 'goccia' : 'mandorla', [Math.sin(a) * 0.03, y + 0.247, 0.225 + Math.cos(a) * 0.03], [a ? 0.02 : 0.034, l, a ? 0.02 : 0.018]);
      L.qui(0, 0, 0, giro / 12, () => { for (let j = 0; j < 4; j++) { const q = j / 3; G(L, 'oliva', [0, y + 0.5 - 0.2 * q - 0.05 * Math.sin(q * 3.1), 0.045 + 0.13 * q], [0.022, 0.06, 0.022], [-0.6, 0, 0]); } G(L, 'pera', [0, y + 0.275, 0.18], [0.03, 0.09, 0.03]); });
    });
  },
  modello(n) {
    const k = n + (CANDELE.leggero ? 2 : 0); if (!this.modelli[k]) { const L = new LottoFine(); if (k > 1) { const g = L.griglia; L.griglia = (m, a, b, ...o) => g.call(L, m, a > 9 ? Math.round(a * 0.5) : a, b > 13 ? Math.round(b * 0.5) : b, ...o); } this.base(L); this.figura(L, n); this.candelabro(L); this.modelli[k] = L.m; } return this.modelli[k];
  },
  copia(L, m) { // il modello gia' fatto entra nel lotto, nel punto in cui il lotto si trova
    const T = L.base, N = new THREE.Matrix3().getNormalMatrix(T), v = V(0, 0, 0);
    for (const k in m) { const a = m[k], b = L._b(k), n0 = b.p.length / 3; for (let i = 0; i < a.p.length; i += 3) { v.fromArray(a.p, i).applyMatrix4(T); b.p.push(v.x, v.y, v.z); v.fromArray(a.n, i).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z); b.c.push(a.c[i], a.c[i + 1], k === 'fuoco' ? Math.abs(a.c[i + 2] + T.elements[12] * 0.37 + T.elements[14] * 0.61) % 1 : a.c[i + 2]); } for (const u of a.u) b.u.push(u); for (const i of a.ix) b.ix.push(n0 + i); } // ogni fiamma trema per conto suo
  },
  torciera(L, x, y, z) {
    const n = Math.abs(Math.round((z - 2.1) / 4.2) >> 1) % 2, est = x > -21; L.qui(x, y, z, est ? -Math.PI / 2 : Math.PI / 2, () => {
      this.copia(L, this.modello(n)); L.segna(L.fiamme, [0, 2.62, 0]); for (let i = 0; i < 6; i++) { const a = i * 1.0472; L.segna(L.fiamme, [Math.sin(a) * 0.225, 2.355, Math.cos(a) * 0.225]); } });
  },
  torcieraSemplice(L, x, y, z) { // grafica leggera e lontananza nel ballo: stessa sagoma, fiamme alla stessa altezza
    ost(x, z, 0.5, 0.5); L.qui(x, y, z, x > -21 ? -Math.PI / 2 : Math.PI / 2, () => {
      const o = (g, p, s, r) => L.add('oro', g, OROC, p, s, r); o('cil', [0, 0.2, 0], [0.24, 0.4, 0.24]); o('veste', [0, 0.4, 0], [0.24, 0.85, 0.2]); o('ott', [0, 1.36, 0], [0.13, 0.2, 0.1]); o('ott', [0, 1.65, 0], [0.075, 0.11, 0.08]);
      for (const k of [-1, 1]) { o('box', [k * 0.185, 1.58, 0.01], [0.055, 0.24, 0.055], [0, 0, -k * 0.6]); o('box', [k * 0.19, 1.77, 0.01], [0.045, 0.24, 0.045], [0, 0, k * 0.5]); }
      o('cil', [0, 1.89, 0], [0.19, 0.05, 0.19]); o('box', [0, 2.16, 0], [0.04, 0.5, 0.04]);
      for (let i = 0; i < 7; i++) { const a = i * 1.0472, r = i < 6 ? 0.225 : 0, h = i < 6 ? 2.17 : 2.435, X = Math.sin(a) * r, Z = Math.cos(a) * r; L.add('luce', 'box', 0xfff3d8, [X, h + 0.075, Z], [0.024, 0.15, 0.024]); L.add('luce', 'ott', 0xffc95a, [X, h + 0.185, Z], [0.015, 0.04, 0.015]); }
      for (const a of [0, 1.0472, 2.0944]) o('box', [0, 2.13, 0], [0.018, 0.018, 0.45], [0, a, 0]);
    });
  },
  // ---- sgabello dorato con il cuscino cremisi e la frangia: gambe tornite e traversa a croce ----
  sgabello(L, x, y, z) {
    ost(x, z, 0.44, 0.52); L.qui(x, y, z, Math.PI / 2, () => {
      if (!L.fine) { L.add('tinta', 'box', 0x9c1430, [0, 0.43, 0], [0.48, 0.1, 0.38]); L.add('oro', 'box', OROC, [0, 0.35, 0], [0.5, 0.06, 0.4]); for (const a of [-1, 1]) L.add('oro', 'box', OROC, [a * 0.2, 0.16, 0], [0.05, 0.32, 0.34]); return; }
      for (const a of [-1, 1]) for (const b of [-1, 1]) CIBI.tornio(L, 'oro', [[0, 0], [0.026, 0.012], [0.024, 0.04], [0.014, 0.055], [0.025, 0.16], [0.03, 0.24], [0.014, 0.275], [0.03, 0.3], [0.03, 0.325]], 6, OROC, { p: [a * 0.205, 0, b * 0.15] });
      for (const k of [-1, 1]) L.add('oro', 'box', OROC, [0, 0.105 + k * 0.001, 0], [0.5, 0.022, 0.026], [0, k * 0.63, 0]); L.add('oro', 'ott', OROC, [0, 0.135, 0], [0.032, 0.04, 0.032]);
      L.add('oro', 'box', OROC, [0, 0.345, 0], [0.48, 0.055, 0.37]); const g = (u, h, e) => { const a = u * 6.28318, c = Math.cos(a), s = Math.sin(a), q = 0.4; return [Math.sign(c) * Math.pow(Math.abs(c), q) * (0.238 + e), h, -Math.sign(s) * Math.pow(Math.abs(s), q) * (0.183 + e)]; };
      const P = [[0.012, 0.372], [0.016, 0.4], [0.014, 0.44], [-0.03, 0.468], [-0.1, 0.482]]; L.griglia('stoffa', 24, 4, (u, v) => { const [e, h] = P[Math.round(v * 4)]; return g(u, h, e); }, (u, v) => scuro(0x9c1430, 0.7 + 0.35 * v), true);
      L.quad('stoffa', [-0.138, 0.482, 0.083], [0.138, 0.482, 0.083], [0.138, 0.482, -0.083], [-0.138, 0.482, -0.083], undefined, 0x9c1430);
    });
  },
  // ---- lampadario di mezzo: corona, gabbia di perle, otto bracci. Piu' leggero dei due filari ai lati ----
  lampadario(L, x, y, z, su) {
    const O = OROC, G = LAMPADARI.gemma, giro = 6.28318, s = 1.5, R = 0.5; L.qui(x, y, z, 0, () => {
      if (!L.fine) { const o = (g, p, q, r) => L.add('oro', g, O, p, q, r); o('box', [0, su / 2 + 0.2, 0], [0.025, su - 0.4, 0.025]); o('ott', [0, 0.1, 0], [0.14, 0.75, 0.14]); for (let i = 0; i < 4; i++) o('box', [0, 0.02, 0], [0.035, 0.035, 1.9], [0, i * 0.7854, 0]); this.fiamme(L, 0.95, 0.06); return; }
      L.segna(L.lumi, [0, 0.2 * s, 0]);
      const t = (m, P, n, c) => CIBI.tornio(L, m, P.map(p => p.map(v => v * s)), n, c), q = (r, h) => [0, h * s, r * s];
      CIBI.tornio(L, 'tinta', Array.from({ length: 13 }, (_, i) => [i % 2 ? 0.042 : 0.022, 0.96 * s + (su - 0.96 * s) * i / 12]), 6, (g, i) => scuro(0x8d1f2a, i % 2 ? 1 : 0.65)); t('oro', [[0, 0.84], [0.13, 0.85], [0.135, 0.875], [0.05, 0.915], [0.02, 0.98]], 12, O); t('oro', [[R - 0.01, 0.05], [R + 0.01, 0.05], [R + 0.01, 0.075], [R - 0.01, 0.075], [R - 0.01, 0.05]], 16, O);
      t('cristallo', [[0, -0.54], [0.08, -0.38], [0.05, -0.25], [0.1, -0.12], [0.045, 0.1], [0.085, 0.3], [0.035, 0.55], [0.05, 0.84]], 6, 0xffffff); G(L, 'sfera', q(0, -0.6), [0.12, 0.12, 0.12]); G(L, 'pera', q(0, -0.68), [0.06, 0.16, 0.06]);
      const filo = (f, n) => { for (let i = 0; i < n; i++) { const A1 = f(i / n), B = f((i + 1) / n), dr = B[0] - A1[0], dh = B[1] - A1[1]; G(L, 'oliva', q((A1[0] + B[0]) / 2, (A1[1] + B[1]) / 2), [0.036 * s, Math.hypot(dr, dh) * s * 1.04, 0.036 * s], [Math.atan2(dr, dh), 0, 0]); } };
      for (let i = 0; i < 16; i++) L.qui(0, 0, 0, (i + 0.5) * giro / 16, () => { filo(k => [0.13 + (R - 0.13) * Math.pow(k, 1.75), 0.855 - 0.77 * (1 - Math.pow(1 - k, 1.2))], 6); filo(k => [R * Math.cos(k * 1.4), 0.05 - 0.58 * Math.sin(k * 1.4)], 5); G(L, i % 2 ? 'goccia' : 'mandorla', q(R + 0.02, 0.04), i % 2 ? [0.05, 0.17, 0.05] : [0.09, 0.22, 0.04]); });
      for (let i = 0; i < 8; i++) L.qui(0, 0, 0, i * giro / 8, () => { tuboL(L, 'cristallo', [q(0.06, -0.15), q(0.22, -0.22), q(0.44, -0.17), q(0.6, -0.08), q(0.633, 0.03)], 0.019, 0xffffff, 7, 5); CIBI.tornio(L, 'oro', [[0.012, 0], [0.07, 0.012], [0.072, 0.025], [0.028, 0.03], [0.03, 0.07], [0, 0.07]], 7, O, { p: q(0.633, 0.03) }); for (const k of [-1, 0, 1]) G(L, 'goccia', [k * 0.055, 0.05, (0.633 + (k ? 0 : 0.045)) * s], [0.03, k ? 0.1 : 0.13, 0.03]); L.qui(0, 0, 0, giro / 16, () => { G(L, 'guglia', q(R, 0.075), [0.06, 0.34, 0.06]); G(L, 'oliva', q(R, 0.085), [0.09, 0.09, 0.09]); }); });
      this.fiamme(L, 0.95, 0.11);
    });
  },
  fiamme(L, r, h) { for (let i = 0; i < 8; i++) { const a = i * 0.7854, X = Math.sin(a) * r, Z = Math.cos(a) * r; L.add('luce', L.fine ? 'asta' : 'box', 0xfff3d8, [X, h + 0.11, Z], [0.022, 0.22, 0.022]); L.add('luce', 'ott', 0xffc95a, [X, h + 0.27, Z], [0.026, 0.07, 0.026]); } },
  sostituisci() { // le torciere di mondo.js restano dove sono, ma in Galleria diventano queste
    const G = this, prima = A.torciera, arredi = ARREDI.galleria;
    A.torciera = function (L, x, y, z) { if (!G.dentro(x, z)) return prima.apply(A, arguments); return L instanceof LottoFine ? G.torciera(L, x, y, z) : G.torcieraSemplice(L, x, y, z); };
    ARREDI.galleria = function (L, r) {
      const veri = [A.lampadario, A.torciera]; if (L.fine) { A.lampadario = (Q, x, y, z, ...a) => CANDELE.metti(Q, z, q => veri[0].call(A, q, x, y, z, ...a)); A.torciera = (Q, x, y, z, ...a) => CANDELE.metti(Q, z, q => veri[1].call(A, q, x, y, z, ...a)); }
      try { arredi.call(this, L, r); } finally { [A.lampadario, A.torciera] = veri; } for (const l of ['e', 'o']) for (const z of G.CAMPATE[l]) for (const k of [-1, 1]) G.sgabello(L, l === 'e' ? -16 - G.POSTO.e : -26 + G.POSTO.o, r.y, z + k * 0.42);
      for (const z of G.LUMI) { const f = q => G.lampadario(q, -21, r.y + 4.8, z, 5.7); if (L.fine) CANDELE.metti(L, z, f); else f(L); }
    };
  }
};
ARREDI_GALLERIA.sostituisci();
