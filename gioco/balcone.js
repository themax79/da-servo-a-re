// BALCONE DEL RE: dalla porta-finestra della Camera si esce davvero, sopra la Corte di Marmo.
// Dentro la reggia il piano nobile sta a 3 metri, mentre la facciata vista dalla corte ha il balcone piu' in alto: per questo chi e' sul balcone
// vede una sua facciata, scesa alla quota giusta, e quella della corte sparisce. Dal basso non cambia niente.
const BALCONE = {
  Y: 3, FUORI: -1.42, MEZZO: 7, GIU: -2.44, vecchio: null, facciata: null, base: null, bella: null, get porta() { return PORTE.find(p => p.balcone); },
  ostacoli() { for (const k of [-1, 1]) { ost(-3.725, k * 3.98, 0.55, 6.04); ost(-2.6, k * 7, 2.6, 0.16); } ost(-1.52, 0, 0.16, 14.2); },
  // ---- la ringhiera di ferro dorato: montanti, anelli e volute, con il sole al centro ----
  ringhiera(L, fine) {
    const y = this.Y, x = -1.52, H = 1.02, asta = (p, s) => L.add('oro', fine ? 'cil' : 'box', OROC, p, s), M = this.MEZZO - 0.05;
    for (const [h, t, w] of [[0.1, 0.035, 0.05], [0.86, 0.022, 0.035], [H, 0.05, 0.085]]) { L.add('oro', 'box', OROC, [x, y + h, 0], [w, t, 2 * M + 0.06]); for (const k of [-1, 1]) L.add('oro', 'box', OROC, [(x - 3.45) / 2, y + h, k * M], [-3.45 - x < 0 ? x + 3.45 : 1.9, t, w]); }
    const riga = (n, dove, giro) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n, larga = i % 4 === 1; const p = dove(a); if (i % 4 === 3) asta([p[0], y + 0.54, p[1]], [fine ? 0.026 : 0.045, H - 0.1, fine ? 0.026 : 0.045]); else if (!larga) asta([p[0], y + 0.48, p[1]], [fine ? 0.013 : 0.024, 0.76, fine ? 0.013 : 0.024]);
        if (larga && fine) { L.add('oro', 'toro', OROC, [p[0], y + 0.48, p[1]], [0.13, 0.13, 0.13], [0, giro, 0]); L.add('oro', 'palla', OROC, [p[0], y + 0.48, p[1]], [0.035, 0.035, 0.035]); for (const s of [-1, 1]) { const P = Array.from({ length: 15 }, (_, j) => { const g = j / 14 * 5.4, r = 0.085 * (1 - j / 19), u = Math.sin(g) * r, v = s * (0.135 + 0.095 + Math.cos(g) * -0.085 * (1 - j / 19)); return giro ? [p[0], y + 0.48 + v, p[1] + u] : [p[0] + u, y + 0.48 + v, p[1]]; }); tuboL(L, 'oro', P, 0.011, OROC, 18, 5); } } else if (larga) asta([p[0], y + 0.48, p[1]], [0.05, 0.76, 0.05]); } };
    riga(88, a => [x, -M + a * 2 * M], Math.PI / 2); for (const k of [-1, 1]) riga(12, a => [-3.42 + a * (x + 3.42), k * M], 0);
    if (fine) { L.add('oro', 'sfera', OROC, [x + 0.02, y + 0.5, 0], [0.05, 0.19, 0.19]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28318; L.add('oro', 'cono', OROC, [x + 0.01, y + 0.5 + Math.cos(a) * 0.26, Math.sin(a) * 0.26], [0.022, i % 2 ? 0.1 : 0.17, 0.022], [a, 0, 0]); } }
  },
  piano(L, fine) {
    const m = fine ? 'pietraT' : 'tinta', y = this.Y, B = (x0, x1, y0, y1, w, c) => L.add(m, 'box', c, [(x0 + x1) / 2, (y0 + y1) / 2, 0], [x1 - x0, y1 - y0, w]); B(-4, this.FUORI + 0.04, y - 0.12, y - 0.012, 14.24, 0xe6d9ba); B(-4, this.FUORI - 0.04, y - 0.3, y - 0.12, 14.08, 0xd8c8a2); B(-4, this.FUORI - 0.16, y - 0.42, y - 0.3, 13.84, 0xe6d9ba);
    const n = 14; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const z0 = -7 + i, x0 = [-3.98, -3.12, -2.28][j], x1 = [-3.13, -2.29, this.FUORI][j], c = [0xeadfc4, 0xe2d4b4, 0xefe5cc][(i * 2 + j * 5 + (i * j) % 3) % 3]; L.quad(m, [x0, y, z0 + 0.995], [x1, y, z0 + 0.995], [x1, y, z0 + 0.005], [x0, y, z0 + 0.005], undefined, c); }
  },
  // ---- la grafica leggera: il balcone visto dalla corte e il pezzo di muro che chiude la porta ----
  semplice() {
    const B = new Lotto(); this.piano(B); this.ringhiera(B); const g = new THREE.Group(); this.base = B.gruppo(); g.add(this.base); GRUPPI.balcone = g; scena.add(g);
    const V1 = new Lotto(); for (const z of [-6.3, -2.1, 2.1, 6.3]) for (const k of [-0.42, 0.42]) V1.add('tinta', 'cil', 0x94473b, [-2.45, 2.4, z + k], [0.27, 4.8, 0.27]); V1.add('tinta', 'box', 0xf4ead0, [-3, 5.1, 0], [2, 0.4, 14]); V1.add('oro', 'box', OROC, [-2.1, 6.2, 0], [0.06, 0.08, 14]); for (let i = 0; i < 29; i++) V1.add('oro', 'box', OROC, [-2.1, 5.75, -7 + i * 0.5], [0.04, 0.9, 0.04]);
    const I = infoParete(STANZE.corte, 'o'), p = this.porta, u = suLato(I.l, -4, 0); tratto(V1, I, u - p.w / 2, u + p.w / 2, this.Y, this.Y + p.h); this.vecchio = V1.gruppo(); scena.add(this.vecchio);
  },
  // ---- la grafica bella ----
  fuori(G1) {
    const L = new LottoFuori(), F = new LottoFuori(), l = lato(STANZE.corte, 'o'), busto = REGGIA.busto; this.piano(L, true); this.ringhiera(L, true);
    REGGIA.busto = () => {}; REGGIA.base = 0; try { REGGIA.centro(F, l, new LottoFuori(), [{ u: l.len / 2, w: this.porta.w, h: this.Y - this.GIU + this.porta.h }]); } finally { REGGIA.busto = busto; }
    for (const Q of [L, F]) for (const k of Object.keys(Q.m)) materiaFuori(G1, k); this.bella = L.gruppo(G1.serie); this.facciata = F.gruppo(G1.serie); this.facciata.position.y = this.GIU; GRUPPI.balcone.add(this.bella, this.facciata);
  },
  // ---- la porta-finestra: due battenti a vetri che si aprono verso la stanza, e sopra la lunetta ----
  costruisci(p, G2) { // nel gruppo: x lungo la porta, z verso la corte
    const L = new Lotto(), w = p.w, h = p.h, C = 0xf3ecdb, S1 = 0xe9e0cc, Y = 3.4, q = w / 2; L.fine = true; G2.position.set(p.x, p.y, p.z); G2.rotation.y = Math.PI / 2;
    for (const k of [-1, 1]) { L.add('tinta', 'box', S1, [k * (q + 0.06), h / 2, 0.2], [0.12, h, 0.7]); for (const [a, b] of [[0.12, 0.95], [1.05, 2.3], [2.4, 3.3]]) { L.add('oro', 'box', OROC, [k * (q - 0.003), (a + b) / 2, 0.3], [0.012, b - a, 0.34]); L.add('tinta', 'box', C, [k * (q - 0.006), (a + b) / 2, 0.3], [0.012, b - a - 0.05, 0.29]); } L.add('oro', 'box', OROC, [k * (q + 0.07), h / 2 + 0.05, -0.17], [0.13, h + 0.1, 0.05]); }
    L.add('tinta', 'box', S1, [0, h + 0.05, 0.2], [w + 0.24, 0.1, 0.7]); L.add('oro', 'box', OROC, [0, h + 0.07, -0.17], [w + 0.27, 0.13, 0.05]); L.add('tinta', 'box', 0xe9e1d2, [0, 0.006, 0.2], [w, 0.014, 0.72]);
    vetrata(L, { ox: 0, oz: 0, dx: 1, dz: 0, nx: 0, nz: 1 }, 0, Y + 0.02, w, h - Y - 0.02, -0.02, C); L.add('tinta', 'box', C, [0, Y - 0.02, -0.02], [w, 0.09, 0.1]); L.add('oro', 'box', OROC, [0, Y - 0.02, -0.075], [w, 0.03, 0.015]); G2.add(L.gruppo());
    for (const k of [-1, 1]) { const B = new Lotto(), W = q - 0.008, H = Y - 0.075, T = (x0, x1, y0, y1, t = 0.05, m = 'tinta', c = C, z = 0) => B.add(m, 'box', c, [-k * (x0 + x1) / 2, (y0 + y1) / 2, z], [x1 - x0, y1 - y0, t]);
      T(0, 0.09, 0.02, H); T(W - 0.075, W, 0.02, H); T(0.09, W - 0.075, 0.02, 0.17); T(0.09, W - 0.075, 0.82, 0.93); T(0.09, W - 0.075, H - 0.09, H); T(0.09, W - 0.075, 0.17, 0.82, 0.022); T(0.15, W - 0.135, 0.23, 0.76, 0.04); for (const s of [-1, 1]) for (const [a, b, c, d] of [[0.13, W - 0.115, 0.2, 0.215], [0.13, W - 0.115, 0.775, 0.79], [0.13, 0.145, 0.2, 0.79], [W - 0.13, W - 0.115, 0.2, 0.79]]) T(a, b, c, d, 0.012, 'oro', OROC, s * 0.018);
      const m = 0.09 + (W - 0.165) / 2; T(m - 0.013, m + 0.013, 0.93, H - 0.09, 0.034); for (let i = 1; i < 4; i++) { const y = 0.93 + (H - 1.02) * i / 4; T(0.09, W - 0.075, y - 0.013, y + 0.013, 0.034); }
      T(W - 0.045, W - 0.03, 0.3, H - 0.3, 0.016, 'oro', OROC, -0.034); B.add('oro', 'palla', OROC, [-k * (W - 0.037), 1.22, -0.06], [0.036, 0.036, 0.036]); B.add('oro', 'box', OROC, [-k * (W - 0.1), 1.22, -0.055], [0.14, 0.022, 0.018]);
      const g = new THREE.Group(); g.position.set(k * q, 0, -0.06); g.add(B.gruppo()); G2.add(g); p.ante.push({ o: g, s: k > 0 ? -1 : 1 }); }
    const F = new Lotto(); F.quad('tinta', [-q, 0, 0.02], [q, 0, 0.02], [q, h, 0.02], [-q, h, 0.02], undefined, 0x2a2622); p.fondo = F.gruppo(); G2.add(p.fondo); return G2; // da fuori, a porta chiusa, vetri scuri
  },
  passo() {
    const sopra = !!stanzaOra && stanzaOra.id === 'balcone', dentro = G.x < -4 && !sopra, b = GRAFICA.bella && !!this.bella; this.base.visible = !b; if (this.bella) { this.bella.visible = b; this.facciata.visible = b && sopra; const q = FUORI.gruppi.corti; if (q && q.centro) { q.centro.visible = !dentro && !sopra; if (b) q.ovest.visible = !dentro; } }
    this.vecchio.visible = !b && !sopra && !dentro && GRUPPI.corti.visible;
  }
};

// ---- la scrivania del Re: calamaio con la penna, polverino, carta da lettere, ceralacca, sigillo e lettere legate ----
function scrittoio(L, x, y, z, ry) { // y = piano del tavolo; davanti a chi scrive sta +z
  const box = (m, c, p, s, r) => L.add(m, 'box', c, p, s, r);
  L.qui(x, y, z, ry, () => {
    if (!L.sala) { // grafica leggera
      box('tinta', 0xf5ecd6, [-0.02, 0.006, 0.2], [0.24, 0.008, 0.33], [0, 0.08, 0]); box('tinta', 0x4a3a2c, [-0.02, 0.011, 0.14], [0.16, 0.002, 0.012], [0, 0.08, 0]); box('tinta', 0x4a3a2c, [-0.02, 0.011, 0.18], [0.16, 0.002, 0.012], [0, 0.08, 0]); L.add('oro', 'cil', OROC, [0.22, 0.012, -0.14], [0.18, 0.02, 0.1]); L.add('tinta', 'cil', 0x26343c, [0.16, 0.05, -0.14], [0.035, 0.07, 0.035]); L.add('oro', 'cil', OROC, [0.29, 0.05, -0.14], [0.028, 0.08, 0.028]); L.add('tinta', 'cono', 0xf4f0e6, [0.19, 0.2, -0.15], [0.016, 0.28, 0.006], [0.15, 0, -0.4]);
      box('tinta', 0xf1e4c4, [-0.42, 0.03, -0.12], [0.2, 0.055, 0.28], [0, 0.2, 0]); box('tinta', 0xb0141f, [-0.42, 0.031, -0.12], [0.205, 0.058, 0.02], [0, 0.2, 0]); box('tinta', 0xb0141f, [0.42, 0.012, 0.16], [0.018, 0.018, 0.13], [0, 0.5, 0]); L.add('oro', 'cil', OROC, [0.5, 0.035, 0.06], [0.016, 0.07, 0.016]); return;
    }
    const giu = (p, a, f) => L.qui(...p, a, () => CIBI.dentro(L, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, f)), onda = (X, Y) => 0.0035 + 0.007 * (X / 0.12) ** 2 * (Y > 0 ? 1 : 0.4);
    // la carta: un foglio scritto a meta' e sotto altri due, bianchi
    for (const [dx, a, h] of [[0.05, -0.1, 0.0008], [-0.035, 0.16, 0.0018]]) giu([dx, h, 0.19], a, () => CIBI.foglio(L, 0.225, 0.32, () => 0.001, 0xeee2c6, 4, 4));
    giu([-0.01, 0.003, 0.2], 0.05, () => { CIBI.foglio(L, 0.225, 0.32, onda, 0xf6eedb, 10, 10); CIBI.parola(L, -0.085, 0.125, 0.075, 4, onda, 0x33261c, 0.009); for (let i = 0; i < 6; i++) { let X = -0.09; for (let j = 0; X < (i === 5 ? 0 : 0.055); j++) { const w = 0.022 + 0.026 * caso2(i, j + 20); CIBI.parola(L, X, 0.088 - i * 0.022, w, 2 + Math.round(w * 60), onda, 0x3a2a1e, 0.0055); X += w + 0.009; } } });
    // il vassoio d'argento dorato con calamaio, polverino e penna d'oca
    const T = (p, m, P, col, n = 22) => CIBI.dentro(L, p, [0, 0, 0], 1, () => CIBI.tornio(L, m, P, n, col)); L.griglia('oro', 40, 5, (u, v) => { const a = u * 6.28318, [r, h] = [[0, 0.007], [0.72, 0.007], [0.88, 0.008], [0.97, 0.018], [1, 0.022], [0.96, 0.003]][Math.round(v * 5)], k = 1 + 0.03 * Math.cos(a * 8) * (r > 0.8 ? 1 : 0); return [0.23 + Math.cos(a) * 0.19 * r * k, h, -0.15 + Math.sin(a) * 0.1 * r * k]; }, OROC, true);
    T([0.15, 0.007, -0.15], 'vetroB', [[0.036, 0], [0.042, 0.008], [0.042, 0.036], [0.022, 0.05], [0.019, 0.06]], 0x26343c); T([0.15, 0.007, -0.15], 'oro', [[0.021, 0.056], [0.027, 0.06], [0.027, 0.066], [0.016, 0.067], [0.014, 0.058]], OROC); T([0.15, 0.007, -0.15], 'tinta', [[0.017, 0.056], [0, 0.056]], 0x0c0d14);
    T([0.31, 0.007, -0.15], 'oro', [[0.026, 0], [0.028, 0.006], [0.018, 0.014], [0.03, 0.034], [0.031, 0.056], [0.024, 0.066], [0.03, 0.071], [0.022, 0.078], [0, 0.08]], OROC); for (let i = 0; i < 9; i++) L.add('tinta', 'palla', 0x2a1c10, [0.31 + Math.cos(i * 2.4) * 0.0045 * Math.sqrt(i), 0.0865, -0.15 + Math.sin(i * 2.4) * 0.0045 * Math.sqrt(i)], [0.0014, 0.0014, 0.0014]);
    const A0 = [0.15, 0.05, -0.15], A1 = [0.265, 0.315, -0.225], asse = v => A0.map((q, i) => q + (A1[i] - q) * v + (i === 0 ? 0.03 : 0) * v * v); tuboL(L, 'tinta', [0, 0.35, 0.7, 1].map(asse), v => 0.0026 - 0.0018 * v, 0xeee4cc, 10, 6);
    for (const s of [-1, 1]) L.griglia('petali', 3, 16, (u, v) => { const t = 0.28 + 0.72 * v, p = asse(t), w = u * (s > 0 ? 0.036 : 0.02) * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.06 + v * 0.92)), 0.6) * (1 + 0.07 * Math.sin(v * 70)); return [p[0] + s * w * 0.86, p[1] - s * w * 0.36 + w * 0.5, p[2] + s * w * 0.12 + w * 0.25]; }, (u, v) => scuro(0xf6f2e8, 0.8 + 0.2 * u + 0.04 * Math.sin(v * 70)));
    // lettere legate con il nastro, una lettera chiusa, il bastoncino di ceralacca, il sigillo e la candelina per scioglierla
    for (let i = 0; i < 6; i++) L.qui(-0.43, 0.005 + i * 0.009, -0.13, 0.24 + 0.09 * Math.sin(i * 4.1), () => box('tinta', [0xf1e4c4, 0xeadbb6, 0xf5ecd6][i % 3], [0, 0, 0], [0.16, 0.0075, 0.235])); L.qui(-0.43, 0.028, -0.13, 0.24, () => { box('stoffa', 0xa8121f, [0, 0, 0], [0.172, 0.057, 0.014]); box('stoffa', 0xa8121f, [0, 0, 0], [0.014, 0.0575, 0.247]); for (const s of [-1, 1]) { tuboL(L, 'stoffa', [[0, 0.03, 0], [s * 0.022, 0.048, 0.012], [s * 0.045, 0.04, 0.014], [s * 0.026, 0.031, 0.004], [0, 0.03, 0]], 0.0045, 0xb81826, 12, 5); tuboL(L, 'stoffa', [[0, 0.03, 0], [s * 0.02, 0.032, 0.028], [s * 0.03, 0.03, 0.06]], 0.004, 0xa8121f, 8, 5); } });
    giu([-0.4, 0.001, 0.2], -0.35, () => CIBI.piegata(L, 0.17, 0.115, 0xf4e9cf, 0xb0141f, { r: 0.019, tipo: 'sole', nastro: null }));
    L.qui(0.43, 0.0085, 0.2, 0.6, () => { L.add('tinta', 'cil', 0xb0141f, [0, 0, 0], [0.0085, 0.13, 0.0085], [1.5708, 0, 0]); L.add('tinta', 'palla', 0x6a0a12, [0, 0, 0.066], [0.0085, 0.0085, 0.006]); });
    T([0.49, 0, 0.06], 'oro', [[0.02, 0], [0.021, 0.006], [0.012, 0.014], [0.0095, 0.02]], OROC); T([0.49, 0, 0.06], 'tinta', [[0.0095, 0.02], [0.014, 0.034], [0.015, 0.05], [0.01, 0.062], [0.013, 0.072], [0.009, 0.082], [0, 0.085]], 0x3a1d12);
    T([0.52, 0, -0.17], 'oro', [[0.045, 0], [0.047, 0.006], [0.038, 0.01], [0.012, 0.014], [0.009, 0.045], [0.017, 0.052], [0.016, 0.062], [0.0095, 0.062]], OROC); L.add('tinta', 'cil', 0xf4ecd8, [0.52, 0.1, -0.17], [0.009, 0.08, 0.009]); L.add('luce', 'ott', 0xffc95a, [0.52, 0.153, -0.17], [0.0085, 0.02, 0.0085]);
  });
}
{ const prima = ARREDI.camera; ARREDI.camera = function (L, r) { prima.call(this, L, r); scrittoio(L, -8.4, r.y + 0.835, 0, -Math.PI / 2); }; }
