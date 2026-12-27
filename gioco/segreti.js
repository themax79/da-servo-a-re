'use strict';
// I passaggi segreti: conci che sporgono, centine, ragnatele, mensole con le candele, topi, botti; libri e strumenti nel Gabinetto.
// Il nome SEGRETI e' gia' preso dal diario (dati.js): qui tutto sta in CUNICOLI.
const CUNICOLI = {
  occupati: [], FERRO: 0x33312f, PIETRA: 0x8f8168, TELA: 0xa39c90,
  // un posto lungo la parete e: c e' la coordinata che corre, h l'altezza dal pavimento; +z guarda la stanza
  su(L, r, e, c, h, f, d = 0.15) { const l = lato(r, e), X = !!l.dx, u = X ? (c - l.ox) * l.dx : (c - l.oz) * l.dz, p = pt(l, u, 0, d); L.qui(p[0], altezza(r, X ? c : p[0], X ? p[2] : c) + h, p[2], Math.atan2(l.nx, l.nz), f); },
  segna(L, r, e, c, h, w, t) { const v = altezza(r, 'ns'.includes(e) ? c : (r.x0 + r.x1) / 2, 'ns'.includes(e) ? (r.z0 + r.z1) / 2 : c) + h; CUNICOLI.occupati.push([e, c, w, v, t]); }, // qui niente conci: c'e' gia' qualcosa
  anello(L, mat, col, p, R, s, rot, n = 24, k = 5) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)); L.griglia(mat, k, n, (u, v) => { const a = v * 6.28318, b = u * 6.28318, q = R + Math.cos(b) * s, w = V(Math.cos(a) * q, Math.sin(b) * s, Math.sin(a) * q).applyMatrix4(m); return [p[0] + w.x, p[1] + w.y, p[2] + w.z]; }, col, true); },
  // ---- muri: un concio della parete esce di qualche centimetro, con la stessa pietra dipinta ----
  conci(L, r, e, quanti, n0) {
    const C = CUNICOLI, I = infoParete(r, e), l = I.l, H = I.yt - I.yb, passo = I.passo, b = L._b('pietraMuro'), porte = porteSulLato(r, e).map(p => [suLato(l, p.x, p.z), p.w]), usati = {};
    for (let i = 0, fatti = 0; i < quanti * 5 && fatti < quanti; i++) {
      const riga = 1 + Math.floor(caso2(i, n0) * 14), c = Math.floor(caso2(i, n0 + 1) * l.len / passo * 4), a = (c + (riga % 2 ? 0.5 : 0) + 0.024) * passo / 4, z = a + passo / 4 * 0.952, y1 = I.yt - H * (riga + 0.047) / 16, y0 = y1 - H * 0.906 / 16, m = (a + z) / 2, q = pt(l, m, 0, 0.3), fl = altezza(r, q[0], q[2]);
      if (a < 0.2 || z > l.len - 0.2 || usati[riga + '_' + c] || y0 < fl + 0.25 || y1 > fl + 2.75 && y1 > I.yt - 0.2 || C.occupati.some(o => o[0] === e && Math.abs(o[1] - (l.dx ? q[0] : q[2])) < o[2] + (z - a) / 2 && Math.abs(o[3] - (y0 + y1) / 2) < o[4] + (y1 - y0) / 2) || porte.some(p => z > p[0] - p[1] / 2 - 0.3 && a < p[0] + p[1] / 2 + 0.3)) continue;
      usati[riga + '_' + c] = 1; fatti++; const X = !!l.dx, k = 0.03 + 0.04 * caso2(i, n0 + 2), w = z - a, h = y1 - y0, v0 = b.p.length / 3;
      L.add('pietraMuro', 'box', 0xffffff, pt(l, m, (y0 + y1) / 2, 0.15 + k / 2 - 0.03), X ? [w, h, k + 0.06] : [k + 0.06, h, w]);
      for (let j = v0; j < b.p.length / 3; j++) { b.u[j * 2] = suLato(l, b.p[j * 3], b.p[j * 3 + 2]) / passo; b.u[j * 2 + 1] = (b.p[j * 3 + 1] - I.yb) / H; }
    }
  },
  // manca una pietra: il vuoto scuro col bordo sbrecciato, e i pezzi in terra
  breccia(L, r, e, c, h, w = 0.42, t = 0.24) {
    const C = CUNICOLI, k = Math.round(Math.abs(c) * 7); C.segna(L, r, e, c, h, w * 0.7, t * 0.7); C.su(L, r, e, c, h, () => {
      const f = (g, i) => { const m = 0.86 + 0.3 * caso2(i, k), a = Math.cos(g), b = Math.sin(g), q = 1 / Math.pow(Math.pow(Math.abs(a), 5) + Math.pow(Math.abs(b), 5), 0.2); return [a * q * w / 2 * m, b * q * t / 2 * m]; };
      L.griglia('tinta', 18, 2, (u, v) => { const i = Math.round(u * 18) % 18, p = f(u * 6.28318, i), j = Math.round(v * 2), m = [1.16, 1.04, 0.86][j]; return [p[0] * m, p[1] * m, [0.002, 0.03, 0.012][j]]; }, (u, v) => scuro(C.PIETRA, (v < 0.3 ? 0.95 : v < 0.7 ? 1.12 : 0.4) * (0.9 + 0.2 * caso2(Math.round(u * 18), k + 1))), true);
      L.griglia('tinta', 18, 1, (u, v) => { const p = f(u * 6.28318, Math.round(u * 18) % 18), m = v ? 0.001 : 0.88; return [p[0] * m, p[1] * m, 0.012]; }, (u, v) => scuro(0x2a231a, v ? 0.7 : 1.2), true);
    });
    C.su(L, r, e, c, 0, () => { for (let i = 0; i < 6; i++) { const s = 0.035 + 0.07 * caso2(i, k + 3); L.add('tinta', i ? 'palla' : 'box', scuroHex(C.PIETRA, 0.85 + 0.25 * caso2(i, k + 4)), [(caso2(i, k + 5) - 0.5) * 0.7, s * 0.45, 0.1 + 0.16 * caso2(i, k + 6)], i ? [s, s * 0.6, s * 0.8] : [0.19, 0.1, 0.13], [0, i * 1.3, i ? 0.2 : 0.04]); } });
  },
  // ---- centina: due ritti, il cappello e le saette, con i cunei ----
  centina(L, r, c, soloCappello) {
    const X = r.x1 - r.x0 > r.z1 - r.z0, [a, b] = X ? ['n', 's'] : ['o', 'e'], w = (X ? r.z1 - r.z0 : r.x1 - r.x0) - 0.3, m = X ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2, col = 0x5d4630, g = w > 3 ? 0.22 : 0.17, C = CUNICOLI, giu = r.rampa ? 0.2 : 0;
    const y = X ? altezza(r, c, m) : altezza(r, m, c), T = 2.95 - g / 2; L.add('tinta', 'box', LEGNO, X ? [c, y + T, m] : [m, y + T, c], X ? [g, g, w - 0.02] : [w - 0.02, g, g], [0, 0.004, 0]);
    for (const e of [a, b]) C.su(L, r, e, c, 0, () => {
      if (!soloCappello) { const h = 2.95 - g; L.add('tinta', 'box', col, [0, (h - giu) / 2, 0.095], [0.15, h + giu, 0.15]); L.add('tinta', 'box', LEGNO, [0, h - 0.03, 0.13], [0.26, 0.055, 0.24]); }
      const s = w > 3 ? 1.0 : 0.5, z0 = 0.14, h1 = 2.95 - g + 0.03, q = s * 1.414; L.add('tinta', 'box', col, [0, h1 - s / 2, z0 + s / 2], [0.1, q, 0.09], [Math.PI / 4, 0, 0]);
      for (const k of [-0.03, 0.03]) L.add('tinta', 'palla', C.FERRO, [k, h1 - s * 0.82, z0 + s * 0.18 + 0.055], [0.013, 0.013, 0.013]);
    });
  },
  // ---- ragnatela tesa nell'angolo in alto: e la parete di testa, e2 quella lunga ----
  tela(L, P, Q, G, n0 = 1) { // tre punti d'attacco
    const [A, B, C1] = [P, Q, G].map(q => V(...q)), O = A.clone().add(B).add(C1).multiplyScalar(1 / 3), N = B.clone().sub(A).cross(C1.clone().sub(A)).normalize(), col = CUNICOLI.TELA, giro = [], n = 4, w = 0.0022;
    for (const [p, q] of [[A, B], [B, C1], [C1, A]]) for (let i = 0; i < n; i++) giro.push(p.clone().lerp(q, i / n).lerp(O, 0.2 * Math.sin(i / n * Math.PI)));
    const filo = (p, q, s = w) => { const k = q.clone().sub(p).cross(N).normalize().multiplyScalar(s), f = (a, t) => a.clone().addScaledVector(k, t).toArray(); L.quad('tinta', f(p, 1), f(q, 1), f(q, -1), f(p, -1), undefined, col); };
    giro.forEach((p, i) => { const q = giro[(i + 1) % giro.length]; filo(O, p); filo(p, q, 0.003); for (const t of [0.2, 0.36, 0.52, 0.68, 0.84]) { const k = t + 0.05 * (caso2(i % 3, n0) - 0.5); filo(O.clone().lerp(p, k), O.clone().lerp(q, k)); } });
  },
  angolo(L, r, e, e2, s = 0.5) { // l'angolo fra una parete corta e una lunga, sotto il soffitto
    const x = e2 === 'o' || e === 'o' ? r.x0 + 0.17 : r.x1 - 0.17, z = e2 === 'n' || e === 'n' ? r.z0 + 0.17 : r.z1 - 0.17, sx = x < (r.x0 + r.x1) / 2 ? 1 : -1, sz = z < (r.z0 + r.z1) / 2 ? 1 : -1, y = quote(r).yt - 0.06, k = e === 'n' || e === 's' ? [s * 0.8, s * 1.3] : [s * 1.3, s * 0.8];
    CUNICOLI.tela(L, [x + sx * k[0], y, z], [x, y, z + sz * k[1]], [x, y - s * 1.2, z], Math.round(Math.abs(x + z)));
  },
  // ---- mensola di legno su due staffe, con le candele colate ----
  candela(L, x, y, z, h, r = 0.021) {
    L.griglia('tinta', 10, 5, (u, v) => { const a = u * 6.28318, j = Math.round(v * 5), k = [2.1, 1.5, 1.08, 1, 0.55, 0][j] * (j < 2 ? 1 + 0.25 * Math.sin(a * 3 + x * 40) : 1); return [x + Math.sin(a) * r * k, y + [0, 0.009, 0.03, h, h - 0.004, h - 0.006][j], z + Math.cos(a) * r * k]; }, (u, v) => scuro(0xe9dcb8, 0.85 + 0.2 * v), true);
    L.add('luce', 'ott', 0xffc95a, [x, y + h + 0.045, z], [0.015, 0.042, 0.015]);
  },
  mensola(L, r, e, c, h = 1.5, w = 0.6, candele = [[-0.14, 0.15], [0.02, 0.09]]) {
    const C = CUNICOLI; C.segna(L, r, e, c, h, w / 2 + 0.04, 0.28); C.su(L, r, e, c, h, () => {
      L.add('tinta', 'box', LEGNO, [0, 0, 0.12], [w, 0.035, 0.24]);
      for (const a of [-1, 1]) { const x = a * (w / 2 - 0.09); L.add('tinta', 'box', C.FERRO, [x, -0.11, 0.012], [0.03, 0.18, 0.016]); tuboL(L, 'tinta', [[x, -0.18, 0.018], [x, -0.15, 0.09], [x, -0.075, 0.13], [x, -0.022, 0.205]], 0.008, C.FERRO, 8, 5); }
      for (const [x, k] of candele) C.candela(L, x, 0.018, 0.12, k); L.add('tinta', 'cil', 0x8a6a3c, [w / 2 - 0.1, 0.05, 0.12], [0.045, 0.062, 0.045]);
    });
  },
  // staffa di ferro per le fiaccole di sempre, che altrimenti stanno sospese
  staffa(L, r, e, c, y) { const C = CUNICOLI; C.su(L, r, e, c, 0, () => { const h = y - L.base.elements[13]; L.add('tinta', 'box', C.FERRO, [0, h - 0.12, 0.01], [0.07, 0.26, 0.018]); tuboL(L, 'tinta', [[0, h - 0.18, 0.015], [0, h - 0.2, 0.07], [0, h - 0.14, 0.12]], 0.01, C.FERRO, 6, 5); C.anello(L, 'tinta', C.FERRO, [0, h - 0.1, 0.14], 0.05, 0.009, [0, 0, 0], 14, 5); }); },
  // ---- topo: il muso verso +z ----
  topo(L, x, y, z, ry, col = 0x5b5046) {
    L.qui(x, y, z, ry, () => {
      const R = [0.004, 0.024, 0.034, 0.03, 0.022, 0.014, 0.002], Z = [-0.075, -0.06, -0.02, 0.022, 0.05, 0.075, 0.09], H = [0.022, 0.028, 0.036, 0.034, 0.033, 0.026, 0.022];
      L.griglia('tinta', 10, 6, (u, v) => { const a = -u * 6.28318, j = Math.round(v * 6); return [Math.sin(a) * R[j] * 0.86, Math.max(0.003, H[j] + Math.cos(a) * R[j]), Z[j]]; }, (u, v) => scuro(col, v > 0.95 ? 1.5 : 0.75 + 0.35 * Math.cos(u * 6.28318)), true);
      for (const s of [-1, 1]) { L.add('tinta', 'palla', 0x9a7a70, [s * 0.017, 0.058, 0.042], [0.013, 0.014, 0.005], [0, s * 0.4, 0]); L.add('tinta', 'palla', 0x0d0a08, [s * 0.0125, 0.037, 0.067], [0.0035, 0.0035, 0.0035]); for (const q of [-0.035, 0.035]) L.add('tinta', 'palla', 0xa8877c, [s * 0.018, 0.005, q], [0.007, 0.005, 0.013]); }
      tuboL(L, 'tinta', [[0, 0.02, -0.07], [0.012, 0.008, -0.105], [-0.012, 0.006, -0.15], [0.02, 0.006, -0.2]], t => 0.0045 - 0.003 * t, 0x9a7a70, 10, 5);
    });
  },
  // ---- vecchio quadro senza oro, posato in terra e appoggiato al muro ----
  tavola(L, r, e, c, w, h, n) {
    CUNICOLI.segna(L, r, e, c, h / 2, w / 2 + 0.05, h / 2 + 0.05); CUNICOLI.su(L, r, e, c, 0, () => { const t = 0.2, S = Math.sin(t), K = Math.cos(t), z0 = h * S + 0.075, P = (x, y, d) => [x, 0.035 + y * K + d * S, z0 - y * S + d * K], u = n % 4 / 4, v = n < 4 ? 0.5 : 0, b = 0.07, a = w / 2;
      L.quad('quadri', P(-a + 0.05, 0.05, 0.004), P(a - 0.05, 0.05, 0.004), P(a - 0.05, h - 0.05, 0.004), P(-a + 0.05, h - 0.05, 0.004), [u + 0.006, v + 0.006, u + 0.244, v + 0.494]);
      for (const y of [0.03, h - 0.03]) L.add('tinta', 'box', 0x3b2414, P(0, y, 0), [w + 0.02, b, 0.045], [-t, 0, 0]); for (const s of [-1, 1]) L.add('tinta', 'box', 0x3b2414, P(s * (a - 0.03), h / 2, 0), [b, h - 0.12, 0.04], [-t, 0, 0]); });
  },
  // quadro appeso, con una cornice semplice dall'oro annerito
  appeso(L, r, e, c, h, w, t, n) { CUNICOLI.su(L, r, e, c, h, () => { const u = n % 4 / 4, v = n < 4 ? 0.5 : 0, a = w / 2, b = t / 2, S = 0xa9803a; L.quad('quadri', [-a, -b, 0.075], [a, -b, 0.075], [a, b, 0.075], [-a, b, 0.075], [u + 0.006, v + 0.006, u + 0.244, v + 0.494]);
    for (const [q, d, g, z] of [[0.045, 0.1, 0.05, 0.075], [0.07, 0.045, 0.03, 0.105], [0.0, 0.03, 0.025, 0.083]]) { for (const s of [-1, 1]) { L.add('oro', 'box', S, [0, s * (b + q), z], [w + 2 * q + d, d, g]); L.add('oro', 'box', S, [s * (a + q), 0, z], [d, t + 2 * q - d, g]); } } }); },
  // ---- Gabinetto: scaffale con i libri, uno diverso dall'altro ----
  libro(L, x, y, z, w, h, d, col, piega = 0) { // il dorso guarda +z; piega: quanto s'inclina
    const S = Math.sin(piega), K = Math.cos(piega), P = (a, b, c) => [x + a * K + b * S, y + b * K - a * S + (piega > 0 ? w / 2 : -w / 2) * S, z + c], a = w / 2 - 0.0008;
    L.griglia('tinta', 4, 1, (u, v) => { const g = (u - 0.5) * 2; return P(g * a, v * h, d / 2 - 0.007 * g * g); }, (u, v) => scuro(col, 0.8 + 0.3 * Math.sin(u * Math.PI)));
    L.quad('tinta', P(-a, h - 0.006, d / 2 - 0.007), P(a, h - 0.006, d / 2 - 0.007), P(a, h - 0.006, -d / 2), P(-a, h - 0.006, -d / 2), undefined, 0xd9c9a0);
    for (const s of [-1, 1]) { const q = [P(s * a, 0, d / 2 - 0.007), P(s * a, 0, -d / 2), P(s * a, h, -d / 2), P(s * a, h, d / 2 - 0.007)]; L.quad('tinta', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), undefined, scuroHex(col, 0.72)); }
    for (const t of [0.2, 0.78]) L.griglia('oro', 2, 1, (u, v) => { const g = (u - 0.5) * 1.8; return P(g * a, h * t + v * 0.011, d / 2 - 0.007 * g * g + 0.0035); }, OROC);
  },
  scaffale(L, r, e, c, w, H, n0) {
    CUNICOLI.su(L, r, e, c, 0, () => {
      const C = CUNICOLI, D = 0.3, z = 0.05 + D / 2, righe = 5, B = 0.14, passo = (H - B - 0.06) / righe, colori = [0x6e2420, 0x4a2c18, 0x2b3d2c, 0x7a5a30, 0x26324f, 0x8a7350, 0x3a2018];
      for (const s of [-1, 1]) L.add('tinta', 'box', 0x5d4630, [s * (w / 2 - 0.025), H / 2, z], [0.05, H, D]); L.quad('tinta', [-w / 2 + 0.04, 0.02, 0.07], [w / 2 - 0.04, 0.02, 0.07], [w / 2 - 0.04, H - 0.02, 0.07], [-w / 2 + 0.04, H - 0.02, 0.07], undefined, 0x2c1c10);
      L.add('tinta', 'box', LEGNO, [0, H + 0.03, z + 0.015], [w + 0.1, 0.06, D + 0.06]); L.add('tinta', 'box', LEGNO, [0, B / 2, z], [w - 0.09, B, D - 0.03]);
      for (let i = 0; i < righe; i++) {
        const y = B + i * passo; if (i) L.add('tinta', 'box', 0x5d4630, [0, y - 0.0125, z], [w - 0.09, 0.025, D - 0.02]);
        const fine = w / 2 - 0.07, vuoto = (caso2(i, n0) - 0.5) * (w - 0.9); let x = -fine, k = 0;
        while (x < fine - 0.06) { const g = 0.026 + 0.034 * caso2(k, n0 + i * 7), h = (passo - 0.05) * (0.7 + 0.28 * caso2(k, n0 + i * 7 + 1)), d = 0.17 + 0.05 * caso2(k, n0 + i * 7 + 2); k++; if (x > vuoto && x < vuoto + 0.3 && i) { if (x < vuoto + 0.07) { C.libro(L, x + 0.05, y, z + 0.02, g, h * 0.94, d, colori[(k + i) % 7], -0.22); x = vuoto + 0.31; if (i % 2) { C.libro(L, x - 0.1, y, z + 0.02, 0.05, h * 0.5, d, colori[(k + 3) % 7]); } } else x += g; continue; } C.libro(L, x + g / 2, y, z + 0.02, g, h, d, colori[Math.floor(caso2(k, n0 + i * 7 + 3) * 7)]); x += g + 0.001; }
      }
    });
  },
  pila(L, x, y, z, ry, n) { L.qui(x, y, z, ry, () => { let h = 0; for (let i = 0; i < n; i++) { const g = 0.032 + 0.018 * caso2(i, 71), w = 0.2 - i * 0.012, d = 0.27 - i * 0.02, c = [0x6e2420, 0x26324f, 0x7a5a30, 0x2b3d2c][i % 4], r = [0, (caso2(i, 72) - 0.5) * 0.5, 0]; for (const k of [0.0035, g - 0.0035]) L.add('tinta', 'box', c, [0, h + k, 0], [w, 0.007, d], r); L.add('tinta', 'box', 0xd9c9a0, [0, h + g / 2, 0], [w - 0.016, g - 0.01, d - 0.016], r); h += g + 0.001; } }); },
  armillare(L, x, y, z, s = 1) { // la sfera del cielo, coi cerchi e la fascia dello zodiaco
    const C = CUNICOLI; L.qui(x, y, z, 0.5, () => { L.griglia('oro', 16, 8, (u, v) => { const a = u * 6.28318, j = Math.round(v * 8), R = [0.075, 0.075, 0.05, 0.018, 0.026, 0.026, 0.012, 0.012, 0.018][j] * s; return [Math.sin(a) * R, [0, 0.012, 0.022, 0.04, 0.06, 0.075, 0.09, 0.13, 0.15][j] * s, Math.cos(a) * R]; }, OROC, true); const p = [0, 0.29 * s, 0], R = 0.14 * s;
      C.anello(L, 'oro', OROC, p, R, 0.005 * s, [Math.PI / 2, 0, 0]); C.anello(L, 'oro', OROC, p, R * 0.95, 0.004 * s, [Math.PI / 2, 0, Math.PI / 2]); C.anello(L, 'oro', OROC, p, R * 1.08, 0.006 * s, [0, 0, 0]); C.anello(L, 'oro', OROC, p, R * 0.9, 0.004 * s, [0.41, 0, 0]);
      for (const k of [-1, 1]) C.anello(L, 'oro', OROC, [0, 0.29 * s + k * R * 0.42, 0], R * 0.82, 0.003 * s, [0, 0, 0], 20, 4); L.add('tinta', 'palla', 0x2c4c7c, p, [0.028 * s, 0.028 * s, 0.028 * s]); L.add('oro', 'asta', OROC, p, [0.003 * s, R * 2, 0.003 * s]); });
  },
  clessidra(L, x, y, z) { for (const h of [0.006, 0.184]) L.add('tinta', 'cil', LEGNO, [x, y + h, z], [0.045, 0.012, 0.045]); for (let i = 0; i < 3; i++) L.add('oro', 'asta', OROC, [x + Math.cos(i * 2.094) * 0.037, y + 0.095, z + Math.sin(i * 2.094) * 0.037], [0.0035, 0.17, 0.0035]); L.griglia('tinta', 12, 8, (u, v) => { const a = u * 6.28318, R = 0.004 + 0.024 * Math.pow(Math.abs(Math.sin(v * Math.PI * 2)), 0.7) * (v === 0 || v === 1 ? 0 : 1); return [x + Math.sin(a) * R, y + 0.013 + v * 0.164, z + Math.cos(a) * R]; }, (u, v) => (v < 0.3 ? tinta3(0xc9a26a) : tinta3(0xb9c6c2)), true); },
  globo(L, x, y, z) { // mappamondo sul suo treppiede tornito
    const C = CUNICOLI, R = 0.23, Y = 0.92; ost(x, z, 0.62, 0.62); if (!L.fine) return; L.qui(x, y, z, 0.4, () => {
      for (let i = 0; i < 3; i++) { const a = i * 2.0944, c = Math.cos(a) * 0.26, s = Math.sin(a) * 0.26; L.add('legnoT', 'gamba', LEGNO, [c, 0, s], [0.026, Y - 0.02, 0.026]); L.add('tinta', 'box', LEGNO, [c / 2, 0.2, s / 2], [0.27, 0.03, 0.035], [0, -a, 0]); }
      L.griglia('legnoT', 28, 5, (u, v) => { const a = u * 6.28318, [q, h] = [[0.25, -0.022], [0.305, -0.022], [0.312, 0], [0.3, 0.014], [0.25, 0.014], [0.25, -0.022]][Math.round(v * 5)]; return [Math.sin(a) * q, Y + h, Math.cos(a) * q]; }, LEGNO, true);
      L.griglia('tinta', 28, 16, (u, v) => { const a = u * 6.28318, b = (v - 0.5) * Math.PI * 0.998; return [Math.sin(a) * Math.cos(b) * R, Y + Math.sin(b) * R, Math.cos(a) * Math.cos(b) * R]; }, (u, v) => { const t = Math.sin(u * 12.566 + 1 + Math.sin(v * 9)) + Math.sin(v * 11 + Math.sin(u * 6.28318) * 2) * 0.9; return scuro(t > 0.45 ? 0xb58d4e : 0x6d8a83, 0.85 + 0.12 * Math.sin(v * 3.14)); }, true);
      C.anello(L, 'oro', OROC, [0, Y, 0], R + 0.013, 0.006, [Math.PI / 2, 0, 0], 32, 5); });
  },
  cannocchiale(L, x, y, z, ry) { ost(x, z, 0.7, 0.7); if (!L.fine) return; L.qui(x, y, z, ry, () => {
    for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5, p = [Math.cos(a) * 0.36, 0.01, Math.sin(a) * 0.36], q = [Math.cos(a) * 0.035, 1.13, Math.sin(a) * 0.035]; tuboL(L, 'legnoT', [p, [(p[0] + q[0]) / 2, 0.57, (p[2] + q[2]) / 2], q], t => 0.013 + 0.006 * t, LEGNO, 4, 7); L.add('oro', 'palla', OROC, p, [0.018, 0.012, 0.018]); }
    L.add('oro', 'cil', OROC, [0, 1.15, 0], [0.045, 0.06, 0.045]); L.add('oro', 'asta', OROC, [0, 1.21, 0], [0.012, 0.08, 0.012]);
    const t = 0.42, K = Math.cos(t), S = Math.sin(t), P = [[-0.55, 0.0], [-0.55, 0.026], [-0.5, 0.026], [-0.49, 0.02], [-0.2, 0.02], [-0.195, 0.028], [-0.17, 0.028], [-0.165, 0.025], [0.2, 0.025], [0.205, 0.034], [0.23, 0.034], [0.235, 0.031], [0.62, 0.031], [0.625, 0.041], [0.67, 0.041], [0.67, 0.032], [0.655, 0.0]], n = P.length - 1;
    const f = (mat, i0, i1, col) => L.griglia(mat, 14, i1 - i0, (u, v) => { const a = -u * 6.28318, [d, R] = P[i0 + Math.round(v * (i1 - i0))], q = Math.cos(a) * R; return [Math.sin(a) * R, 1.27 + d * S + q * K, d * K - q * S]; }, col, true); f('oro', 0, 3, OROC); f('tinta', 3, 4, 0x6e2420); f('oro', 4, 7, OROC); f('tinta', 7, 8, 0x6e2420); f('oro', 8, 11, OROC); f('tinta', 11, 12, 0x6e2420); f('oro', 12, 15, OROC); f('tinta', 15, n, 0x23302f); }); },
  // ---- che cosa sta in ogni passaggio ----
  dove: {
    pA(L, r, C) { C.centina(L, r, -19.6); C.centina(L, r, -23); C.centina(L, r, -27); C.centina(L, r, -30.6); C.mensola(L, r, 'e', -21.2); C.mensola(L, r, 'o', -25, 1.55, 0.5, [[-0.08, 0.12]]); C.breccia(L, r, 'e', -28.6, 1.1); C.breccia(L, r, 'o', -22, 0.62, 0.36, 0.2); C.tavola(L, r, 'o', -24, 0.62, 0.8, 2); C.topo(L, -8.6, 3, -27.6, 0.5); C.topo(L, -6.86, 3.607, -25.1, 2.4, 0x6b5a48); },
    pB(L, r, C) { C.centina(L, r, 19.5); C.centina(L, r, 23.2); C.centina(L, r, 27); C.centina(L, r, 30.6); C.mensola(L, r, 'e', 21.4); C.mensola(L, r, 'e', 28.7, 1.55, 0.5, [[-0.08, 0.14]]); C.breccia(L, r, 'o', 25.4, 1.2); C.breccia(L, r, 'e', 25, 0.7, 0.36, 0.2); C.tavola(L, r, 'o', 22.2, 0.6, 0.78, 5); C.topo(L, -10.6, 3, 28, 2.6); },
    pC(L, r, C) { C.centina(L, r, -20.6); C.centina(L, r, -24.2); C.centina(L, r, -27.4); C.centina(L, r, -30.9); C.mensola(L, r, 'e', -23.2); C.mensola(L, r, 'o', -26, 1.6); C.mensola(L, r, 'e', -29); C.breccia(L, r, 'e', -25.6, 1.2, 0.6, 0.3); C.breccia(L, r, 'o', -28.8, 1.3, 0.6, 0.3); C.topo(L, 39.8, 0, -21, 1.2); C.topo(L, 43.3, 0, -22.9, -2.4, 0x6b5a48); },
    pD(L, r, C) { C.centina(L, r, 29.4); C.centina(L, r, 33.2); C.centina(L, r, 37); C.centina(L, r, 40.2); C.mensola(L, r, 's', 35); C.mensola(L, r, 'n', 38.6, 1.55, 0.5, [[-0.08, 0.13]]); C.breccia(L, r, 's', 39, 1.2, 0.6, 0.3); C.breccia(L, r, 'n', 32, 0.9, 0.5, 0.28); C.topo(L, 42.4, 0, 34.42, 1.7); },
    pF(L, r, C) { C.centina(L, r, 43.4); C.centina(L, r, 47); C.centina(L, r, 50.6); C.centina(L, r, 54.2); C.centina(L, r, 60.3); C.mensola(L, r, 'e', 48.8); C.mensola(L, r, 'o', 52.4); C.mensola(L, r, 'e', 56.4); C.breccia(L, r, 'o', 48.6, 1.2, 0.6, 0.3); C.breccia(L, r, 'e', 52.6, 1.1, 0.6, 0.3); C.topo(L, -22.95, 0, 57.2, -1.9); C.topo(L, -24.9, 0, 60.7, 2.2, 0x6b5a48); },
    pG(L, r, C) { for (const x of [71.4, 76, 84, 88, 94, 102, 110, 118, 126, 134, 142, 150, 158, 166, 174, 179.5]) C.centina(L, r, x, true); for (const x of [98, 106, 114, 122, 130, 138, 146, 154, 162, 170]) C.centina(L, r, x); C.breccia(L, r, 's', 104, 1, 0.4, 0.2); C.breccia(L, r, 'n', 121, 0.9); C.breccia(L, r, 's', 139, 0.8, 0.36, 0.2); C.topo(L, 112.6, 0, 44, -1.4); C.centina(L, r, 79.2); C.mensola(L, r, 's', 78); C.mensola(L, r, 'n', 85.8); C.mensola(L, r, 's', 90, 1.5, 0.5, [[-0.08, 0.12]]); C.breccia(L, r, 'n', 80.4, 1.1); C.breccia(L, r, 's', 87, 0.8, 0.36, 0.2); C.topo(L, 83.4, 0, 44, -1.8); C.topo(L, 77.2, 0, 42.4, 1.4, 0x6b5a48); for (let i = 0; i < 26; i++) L.add('tinta', 'palla', 0xc9a24e, [83 + caso2(i, 5) * 0.9, 0.004, 43.75 + caso2(i, 6) * 0.45], [0.007, 0.004, 0.004], [0, i, 0]); },
    pE(L, r, C) { const y = r.y; C.scaffale(L, r, 'e', -22.8, 1.7, 2.35, 11); C.scaffale(L, r, 'o', -22.3, 1.8, 2.35, 47); C.armillare(L, -12.35, y + 0.852, -21.25); C.pila(L, -13.75, y + 0.852, -21.25, 0.3, 3); C.clessidra(L, -12.75, y + 0.852, -21.0); C.pila(L, -14.95, y, -27.2, 0.7, 4); C.appeso(L, r, 'n', -13.5, 1.9, 0.75, 1, 6); C.appeso(L, r, 'e', -27.3, 1.9, 0.75, 1, 3); C.appeso(L, r, 's', -13, 2.0, 1, 1.3, 1); }
  },
  botti: { pA: [[-6.95, 3, -22.1, 0.26]], pB: [[-8.95, 3, 24.1, 0.26], [-8.95, 3, 30.0, 0.26]], pC: [[39.7, 0, -20.75, 0.36]], pD: [[42.6, 0, 36.07, 0.25]], pF: [[-25.4, 0, 61.35, 0.36], [-24.6, 0, 61.4, 0.33]], pG: [[74.4, 0, 44.04, 0.28], [75.02, 0, 44.04, 0.28]] },
  torce: { pA: ['o', [-21, -29], 4.7], pB: ['o', [21, 29], 4.7], pC: ['o', [-23, -30], [2, 4.7]], pD: ['n', [31, 41], [4.6, 1.9]], pF: ['o', [44.5, 57], [4.7, 2]], pG: ['n', [75, 82, 89, 98, 107, 116, 125, 134, 143, 152, 161, 170], 1.9] },
  arreda(id, L, r) {
    const C = CUNICOLI; for (const b of C.botti[id] || []) { A.botte(L, ...b); if (L.fine) L.griglia('tinta', 24, 2, (u, v) => { const a = u * 6.28318, j = Math.round(v * 2), k = b[3] * [0.85, 0.79, 0.785][j]; return [b[0] + Math.sin(a) * k, b[1] + [1.1, 1.1, 1.05][j], b[2] + Math.cos(a) * k]; }, 0x6b4a28, true); } // l'orlo delle doghe
    if (id === 'pE') { ost(-10.35, -22.8, 0.5, 1.8); ost(-15.65, -22.3, 0.5, 1.9); ost(-14.95, -27.2, 0.3, 0.3); C.globo(L, -15.25, r.y, -20.65); C.cannocchiale(L, -12.45, r.y, -29.25, -2.4); }
    if (id === 'pA') ost(-8.7, -24, 0.3, 0.64); if (id === 'pB') ost(-10.7, 22.2, 0.3, 0.62);
    if (id === 'pE' && !L.fine) for (const [x, z, w] of [[-10.35, -22.8, 1.7], [-15.65, -22.3, 1.8]]) L.add('tinta', 'box', 0x5d4630, [x, r.y + 1.2, z], [0.32, 2.4, w]);
    if (!L.fine) return; C.occupati = []; const [e, dove, y] = C.torce[id] || ['', []]; dove.forEach((c, i) => { const h = y.length ? y[i] : y; C.occupati.push([e, c, 0.12, h, 0.35]); C.staffa(L, r, e, c, h); }); C.dove[id](L, r, C); if (id === 'pE') return;
    const X = r.x1 - r.x0 > r.z1 - r.z0, [a, b] = X ? ['n', 's'] : ['o', 'e'], t = X ? ['o', 'e'] : ['n', 's']; C.conci(L, r, a, 14, 31); C.conci(L, r, b, 14, 57);
    C.angolo(L, r, t[0], a); C.angolo(L, r, t[1], b);
  }
};
for (const id of ['pA', 'pB', 'pC', 'pD', 'pE', 'pF', 'pG']) { const prima = ARREDI[id]; ARREDI[id] = function (L, r, ...x) { if (prima) prima.call(this, L, r, ...x); CUNICOLI.arreda(id, L, r || STANZE[id]); }; }
