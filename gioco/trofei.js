// TROFEI: le armi dorate negli angoli della Galleria, come quelle di Coysevox: elmo con le piume, scudo del Sole, bandiere, lance, ghirlande,
// i due putti con il cesto e i gruppi sopra il cornicione. Si disegnano dritti (x lungo la parete, y in alto, z verso la sala) e poi si appendono.
const TROFEI = {
  appendi(L, l, u, y, d, s, cosa) { CANDELE.metti(L, pt(l, u, y, d)[2], Q => this.posa(Q, l, u, y, d, s, cosa)); }, // da lontano c'e' la copia semplice
  posa(L, l, u, y, d, s, cosa) { const prima = L.base.clone(), p = pt(l, u, y, d); L.base.multiply(new THREE.Matrix4().makeRotationY(Math.atan2(l.nx, l.nz)).setPosition(...p)).multiply(new THREE.Matrix4().makeScale(s, s, s)); const add = L.add; if (CANDELE.leggero) L.add = (m, g, c, p, k, r) => add.call(L, m, g === 'palla' && Math.max(...k) < 0.1 ? 'ott' : g, c, p, k, r); this[cosa](L); L.add = add; L.base.copy(prima); },
  foglia(L, x, y, z, r, w, h, alza = 0.05, nu = 2, nv = 3) { if (CANDELE.leggero) nv = 2; // una foglia o una piuma che parte da (x, y) nella direzione r (0 = in alto)
    const s = Math.sin(r), c = Math.cos(r); L.griglia('oro', nu, nv, (a, v) => { const X = (a - 0.5) * w * Math.sin(Math.PI * (0.14 + 0.84 * v)), Y = h * v; return [x + X * c + Y * s, y - X * s + Y * c, z + alza * Math.sin(v * 2.2) + 0.22 * w * (1 - Math.abs(a - 0.5) * 2)]; }, (a, v) => scuro(OROC, (0.5 + 0.5 * v) * (Math.abs(a - 0.5) > 0.4 ? 0.8 : 1)));
  },
  cupola(L, x, y, z, rx, ry, P, nu, col) { // un disco lavorato: P = [raggio, altezza, luce] dal bordo al centro
    const n = P.length - 1; L.griglia('oro', nu, n, (u, v) => { const [r, h] = P[Math.round(v * n)], a = u * 6.28318; return [x + Math.cos(a) * r * rx, y + Math.sin(a) * r * ry, z + h]; }, (u, v) => scuro(col || OROC, P[Math.round(v * n)][2] || 1), true);
  },
  scudo(L, x, y, z, rx, ry, sole = true) {
    this.cupola(L, x, y, z, rx, ry, [[1, 0, 0.5], [1.02, 0.03, 1], [0.95, 0.055, 1.05], [0.88, 0.035, 0.6], [0.84, 0.035, 0.62], [0.6, 0.075, 0.85], [0.3, 0.095, 0.85], [0, 0.1, 0.8]], 22); if (!sole) return;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; this.foglia(L, x + Math.sin(a) * rx * 0.26, y + Math.cos(a) * ry * 0.26, z + 0.095, a, 0.05, (i % 2 ? 0.34 : 0.46) * ry, -0.02, 2, 2); } // i raggi
    this.volto(L, x, y - 0.005, z + 0.09, 0.8);
  },
  volto(L, x, y, z, s, giro = 0) { const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, giro, 0)), V(s, s, s)).multiply(new THREE.Matrix4().makeTranslation(0, -1.6, -0.04)); this.teste = this.teste || {}; const q = CANDELE.leggero ? 0.05 : s > 0.5 ? 0.12 : 0.08; SCULTURE.incolla(L, 'oro', this.teste[q] = this.teste[q] || SCULTURE.testa(2, q, false), M, OROC); },
  elmo(L, x, y, z) { // di tre quarti, con la visiera alzata e il pennacchio
    L.griglia('oro', 14, 7, (u, v) => { const a = u * 6.28318, t = v * 1.5, r = Math.cos(t); return [x + Math.sin(a) * 0.15 * r, y + Math.sin(t) * 0.2, z + Math.cos(a) * 0.17 * r]; }, (u, v) => scuro(OROC, 0.7 + 0.3 * v), true);
    L.griglia('oro', 14, 3, (u, v) => { const a = u * 6.28318, r = 1 + 0.16 * Math.sin(v * 3.1) - 0.22 * v; return [x + Math.sin(a) * 0.15 * r, y - 0.19 * (1 - v), z + Math.cos(a) * 0.16 * r]; }, (u, v) => scuro(OROC, Math.abs(u - 0.5) > 0.38 && v > 0.2 ? 0.28 : 0.75), true);
    tuboL(L, 'oro', [[-0.17, 0.01, 0.02], [-0.1, 0.03, 0.15], [0, 0.04, 0.2], [0.1, 0.03, 0.15], [0.17, 0.01, 0.02]].map(q => [x + q[0], y + q[1], z + q[2]]), 0.022, OROC, 12, 6); // l'orlo
    for (const k of [-1, 1]) L.add('oro', 'palla', OROC, [x + k * 0.16, y + 0.01, z + 0.03], [0.035, 0.035, 0.03]);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36; this.foglia(L, x + Math.sin(a) * 0.05, y + 0.17, z - 0.02 + (i % 2) * 0.05, a, 0.13, 0.36 - 0.022 * Math.abs(i - 4), 0.1, 2, 4); }
  },
  bandiera(L, k, x, y, z, a, h) { // l'asta inclinata e il drappo che ricade a pieghe
    const s = Math.sin(a) * k, c = Math.cos(a), Q = (t, o, d) => [x + s * t + c * o * k, y + c * t - Math.abs(s) * o, z + d]; tuboL(L, 'oro', [Q(-h * 0.55, 0, 0), Q(0, 0, 0), Q(h * 0.55, 0, 0)], 0.017, OROC, 4, 6);
    this.foglia(L, ...Q(h * 0.53, 0, 0), a * k, 0.075, 0.2, 0, 2, 2); L.add('oro', 'palla', OROC, Q(h * 0.52, 0, 0), [0.032, 0.032, 0.032]);
    L.griglia('oro', 12, 6, (u, v) => { const o = 0.33 * (k > 0 ? 1 - u : u), t = h * 0.48 - v * 0.62 * (1 - 0.35 * o), q = Q(t, o, 0.035 + 0.045 * Math.sin(o * 38 + v * 3) * (0.35 + v)); q[1] -= o * o * 1.3 * v; return q; }, (u, v) => { const o = 0.33 * (k > 0 ? 1 - u : u); return scuro(OROC, 0.66 + 0.34 * Math.sin(o * 38 + v * 3)); });
  },
  arma(L, a, b, tipo) { // lancia, ascia o tromba fra due punti
    const r = Math.atan2(b[0] - a[0], b[1] - a[1]); tuboL(L, 'oro', [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], tipo === 'tromba' ? v => 0.012 + 0.07 * Math.pow(v, 7) : 0.015, OROC, tipo === 'tromba' ? 14 : 4, 7);
    if (tipo === 'lancia') { this.foglia(L, b[0], b[1], b[2], r, 0.085, 0.24, 0, 2, 3); L.add('oro', 'palla', OROC, b, [0.03, 0.03, 0.03]); }
    if (tipo === 'ascia') for (const k of [-1, 1]) this.foglia(L, b[0] - Math.sin(r) * 0.08, b[1] - Math.cos(r) * 0.08, b[2] + 0.01, r + k * 1.57, k > 0 ? 0.26 : 0.1, 0.17, 0, 3, 3);
  },
  ghirlanda(L, P, r, n) { // frutta e foglie lungo un festone
    const c = new THREE.CatmullRomCurve3(P.map(q => V(...q))); for (let i = 0; i <= n; i++) { const v = i / n, p = c.getPoint(v), t = c.getTangent(v), g = r * (0.55 + 0.6 * Math.sin(v * Math.PI)), a = Math.atan2(t.x, t.y); for (const k of [-1, 1]) this.foglia(L, p.x, p.y, p.z, a + k * (0.75 + 0.3 * caso2(i, 3)), g * 1.1, g * 2, 0.02, 2, 2); L.add('oro', 'palla', scuroHex(OROC, 0.85 + 0.2 * caso2(i, 5)), [p.x + (caso2(i, 7) - 0.5) * g * 0.7, p.y, p.z + g * 0.45], [g * 0.5, g * 0.5, g * 0.5]); }
  },
  fiocco(L, x, y, z, s) { for (const k of [-1, 1]) { tuboL(L, 'oro', [[0, 0], [0.12, 0.09], [0.2, 0.03], [0.12, -0.04], [0, 0]].map(([a, b]) => [x + k * a * s, y + b * s, z + 0.02]), v => (0.012 + 0.018 * Math.sin(v * 3.14)) * s, OROC, 14, 6); L.griglia('oro', 2, 7, (u, v) => { const X = k * (0.03 + 0.17 * v + 0.05 * Math.sin(v * 7)) + (0.5 - u) * 0.07; return [x + X * s, y - 0.42 * v * s, z + 0.015 + 0.03 * Math.cos(v * 9)]; }, (u, v) => scuro(OROC, 0.72 + 0.28 * Math.cos(v * 9))); } L.add('oro', 'palla', OROC, [x, y, z + 0.03], [0.04 * s, 0.045 * s, 0.035 * s]); },
  grande(L) { // un pannello intero, da -2,15 a 2,15
    this.fiocco(L, 0, 2.0, 0.02, 1); tuboL(L, 'oro', [[0, 2, 0.02], [0.02, 1.85, 0.03], [0, 1.7, 0.03]], 0.016, OROC, 5, 6);
    for (const k of [-1, 1]) { this.bandiera(L, k, k * 0.1, 0.72, 0.03, 0.36, 1.75); this.arma(L, [-k * 0.36, -0.28, 0.05], [k * 0.46, 1.42, 0.05], k > 0 ? 'lancia' : 'ascia'); this.arma(L, [k * 0.1, 0.4, 0.07], [k * 0.53, 0.02, 0.09], 'tromba'); }
    this.elmo(L, 0, 1.16, 0.12); this.scudo(L, 0, 0.42, 0.1, 0.3, 0.4);
    this.ghirlanda(L, [[-0.5, 0.5, 0.05], [-0.42, 0.08, 0.09], [0, -0.2, 0.13], [0.42, 0.08, 0.09], [0.5, 0.5, 0.05]], 0.085, 17);
    // sotto: la corazza fra la faretra e la spada, poi le palme e i nappi
    L.griglia('oro', 14, 8, (u, v) => { const a = (u - 0.5) * Math.PI, w = 0.15 + 0.075 * Math.sin(v * 2.6) + 0.02 * v; return [Math.sin(a) * w, -0.98 + v * 0.46, 0.03 + Math.cos(a) * (0.1 + 0.035 * Math.sin(v * 3)) + 0.012 * Math.cos(a * 6) * Math.sin(v * 3.14)]; }, (u, v) => scuro(OROC, 0.72 + 0.28 * Math.cos((u - 0.5) * 12) * Math.sin(v * 3.14)));
    for (let i = 0; i < 7; i++) this.foglia(L, (i - 3) * 0.055, -0.95, 0.09 - 0.008 * Math.abs(i - 3), Math.PI + (i - 3) * -0.12, 0.075, 0.2, 0.03, 2, 2); this.volto(L, 0, -0.72, 0.17, 0.52);
    for (const k of [-1, 1]) { this.arma(L, [k * 0.42, -0.4, 0.04], [-k * 0.34, -1.22, 0.04], k > 0 ? 'lancia' : 'ascia'); for (let i = 0; i < 5; i++) this.foglia(L, k * (0.3 + 0.012 * i), -0.52 + i * 0.012, 0.04, k * (0.35 + i * 0.13), 0.05, 0.3, 0.02, 2, 2); L.add('oro', 'palla', OROC, [k * 0.26, -0.6, 0.05], [0.07, 0.11, 0.05], [0, 0, -k * 0.6]);
      const P = v => [k * (0.05 + 0.2 * Math.sin(v * 2.7)), -1.18 - 0.86 * v]; tuboL(L, 'oro', [0, 0.33, 0.66, 1].map(v => [...P(v), 0.03]), 0.011, OROC, 8, 5); for (let i = 0; i < 8; i++) { const [x, y] = P(i / 8); for (const m of [-1, 1]) this.foglia(L, x, y, 0.03, Math.PI + m * 0.75 - k * 0.2, 0.06, 0.17, 0.03, 2, 2); } }
    this.fiocco(L, 0, -1.2, 0.07, 0.8); this.ghirlanda(L, [[0, -1.3, 0.04], [0.01, -1.6, 0.05], [0, -1.95, 0.04]], 0.075, 7);
  },
  putto(L, x, y, z, k, s, seduto) { // un bambino paffuto; k = da che parte guarda, l'altro braccio tiene il cesto
    const O = scuroHex(OROC, 0.95), P = (a, b, c) => [x + k * a * s, y + b * s, z + c * s], palla = (a, b, c, r, q = 0) => L.add('oro', 'palla', O, P(a, b, c), r.map(w => w * s), [0, 0, k * q]), arto = (Q, r0, r1) => { tuboL(L, 'oro', Q.map(q => P(...q)), v => (r0 + (r1 - r0) * v) * s, O, 9, 8); };
    palla(0, 0.34, 0.02, [0.125, 0.17, 0.11]); palla(0, 0.2, 0.03, [0.125, 0.115, 0.115]); palla(0, 0.47, 0.01, [0.13, 0.07, 0.085]); this.volto(L, ...P(0.02, 0.655, 0.03), 0.86 * s, k * 0.55);
    if (seduto) { arto([[0.05, 0.16, 0.05], [0.17, 0.15, 0.2], [0.21, 0, 0.23], [0.2, -0.14, 0.2]], 0.078, 0.04); arto([[-0.05, 0.15, 0.05], [0.04, 0.12, 0.24], [0.07, -0.05, 0.26], [0.11, -0.17, 0.26]], 0.078, 0.04); palla(0.23, -0.16, 0.24, [0.055, 0.03, 0.045]); palla(0.14, -0.19, 0.29, [0.05, 0.03, 0.05]); }
    else { arto([[0.05, 0.15, 0.03], [0.09, -0.02, 0.09], [0.08, -0.2, 0.03]], 0.078, 0.042); arto([[-0.05, 0.15, 0.03], [-0.09, -0.02, 0.06], [-0.17, -0.18, 0.01]], 0.078, 0.042); palla(0.11, -0.23, 0.05, [0.06, 0.03, 0.045]); palla(-0.17, -0.21, 0.03, [0.055, 0.03, 0.045]); }
    arto([[0.11, 0.46, 0.02], [0.2, 0.4, 0.09], [0.29, 0.5, 0.1]], 0.048, 0.03); palla(0.305, 0.52, 0.1, [0.035, 0.035, 0.03]); arto([[-0.11, 0.46, 0.02], [-0.2, 0.36, 0.05], [-0.16, 0.24, 0.12]], 0.048, 0.03);
    for (let i = 0; i < 4; i++) this.foglia(L, ...P(-0.05, 0.44, -0.05), k * (-0.55 - i * 0.33), 0.1 * s, (0.36 - i * 0.045) * s, -0.02, 2, 2); // le ali
  },
  putti(L) { // il riquadro in alto sulle pareti di fondo: due putti che portano il cesto di fiori
    for (const k of [-1, 1]) this.putto(L, k * -0.38, -0.1, 0.05, k, 1.0, false);
    CIBI.tornio(L, 'oro', [[0.05, 0.3], [0.11, 0.32], [0.17, 0.4], [0.2, 0.48], [0.17, 0.48]], 14, OROC, { p: [0, 0, 0.12] });
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i); L.add('oro', 'palla', scuroHex(OROC, 0.8 + 0.25 * caso2(i, 9)), [Math.cos(a) * r, 0.55 + 0.07 * (1 - r / 0.2), 0.13 + Math.sin(a) * r * 0.7], [0.052, 0.052, 0.05]); }
    for (let i = 0; i < 7; i++) this.foglia(L, (i - 3) * 0.05, 0.54, 0.1, (i - 3) * 0.36, 0.09, 0.26, 0.05, 2, 2);
    this.ghirlanda(L, [[-0.56, -0.32, 0.04], [-0.25, -0.52, 0.08], [0, -0.56, 0.1], [0.25, -0.52, 0.08], [0.56, -0.32, 0.04]], 0.075, 11); this.fiocco(L, 0, 0.98, 0.02, 0.8);
  },
  cornicione(L) { // sopra il cornicione, negli angoli: lo scudo di Francia con la corona, due putti seduti e le bandiere
    for (const k of [-1, 1]) this.bandiera(L, k, k * 0.12, 0.62, -0.06, 0.55, 1.25); this.scudo(L, 0, 0.42, 0.04, 0.27, 0.34, false);
    for (const [x, y] of [[-0.09, 0.5], [0.09, 0.5], [0, 0.31]]) { for (const a of [-0.75, 0, 0.75]) this.foglia(L, x, y - 0.03, 0.125, a, 0.05, a ? 0.085 : 0.12, 0.01, 2, 2); L.add('oro', 'palla', OROC, [x, y - 0.03, 0.135], [0.035, 0.012, 0.012]); }
    tuboL(L, 'oro', [[-0.15, 0.8, 0.06], [-0.08, 0.77, 0.14], [0.08, 0.77, 0.14], [0.15, 0.8, 0.06]], 0.025, OROC, 8, 6); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; tuboL(L, 'oro', [[Math.sin(a) * 0.15, 0.8, 0.05 + Math.cos(a) * 0.07], [Math.sin(a) * 0.17, 0.92, 0.05 + Math.cos(a) * 0.07], [0, 1.0, 0.06]], 0.013, OROC, 6, 5); } L.add('oro', 'palla', OROC, [0, 1.03, 0.06], [0.04, 0.045, 0.04]);
    for (const k of [-1, 1]) this.putto(L, -k * 0.42, 0.17, 0.02, k, 0.86, true);
  }
};
