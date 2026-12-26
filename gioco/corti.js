// CORTI: il cancello d'oro fra la Corte d'Onore e la Piazza d'Armi, con lance, gigli e lo stemma di Francia; garitte delle guardie, paracarri e lanterne.
// Dentro L.qui x corre lungo il cancello e z guarda la piazza. I ferri sono grossi almeno 5 cm: da lontano restano interi.
const CORTI = {
  X: 74, VARCO: 4.9, FINE: 25.9, S: Math.PI / 2, ORO2: 0xffd66b, FERRO: 0x2b2a2c, BLU: 0x23408f, SASSO: 0xf4ead0,
  garitte: [[75.75, -7.6], [75.75, 7.6]], pali: [[72.9, -12.65], [72.9, 12.65], [72.9, -17.75], [72.9, 17.75]],
  paracarri: [[74.9, -4.95], [74.9, 4.95], [75.6, -11.4], [75.6, 11.4], [75.6, -14.2], [75.6, 14.2], [75.6, -17], [75.6, 17]],

  // ---- pezzi ----
  tornio(L, mat, P, n, col, x, y, z, kx = 1, kz = 1) { const m = P.length - 1; L.griglia(mat, n, m, (u, v) => { const [r, h] = P[Math.round(v * m)], g = u * 6.28318; return [x + Math.sin(g) * r * kx, y + h, z + Math.cos(g) * r * kz]; }, col, true); },
  tubo(L, P, r, n, col = OROC) { const q = L.q; L.q = 0; tuboL(L, 'oro', P, t => (t < 0.001 || t > 0.999 ? 0.002 : typeof r === 'function' ? r(t) : r), col, n, 5); L.q = q; }, // punte chiuse, lati contati da noi
  cassa(L, mat, col, p, s) { L.add(mat, 'box', col, p, s); },
  lancia(L, x, y0, y1) { CORTI.tornio(L, 'oro', [[0.028, 0], [0.028, y1 - y0], [0.055, y1 - y0 + 0.04], [0.026, y1 - y0 + 0.1], [0.07, y1 - y0 + 0.2], [0.001, y1 - y0 + 0.48]], 6, OROC, x, y0, 0); }, // sbarra, nodo e ferro della lancia
  sagoma() { // il giglio modellato con pochi triangoli: cinque pezzi con il bordo smussato
    if (PR.giglioC) return; const lato2 = k => [[0.14, -0.14], [0.26, 0.24], [0.46, 0.54], [0.72, 0.58], [0.9, 0.36], [0.84, 0.1], [0.66, 0.1], [0.68, 0.32], [0.52, 0.26], [0.38, -0.14]].map(q => [q[0] * k, q[1]]), forme = [[[0, 1], [-0.2, 0.62], [-0.25, 0.28], [-0.11, -0.14], [0.11, -0.14], [0.25, 0.28], [0.2, 0.62]], lato2(1), lato2(-1), [[-0.46, -0.3], [0.46, -0.3], [0.46, -0.13], [-0.46, -0.13]], [[-0.12, -0.32], [0, -0.92], [0.12, -0.32]], ...[1, -1].map(k => [[0.18 * k, -0.32], [0.24 * k, -0.5], [0.46 * k, -0.6], [0.36 * k, -0.32]])].map(P => new THREE.Shape(P.map(q => new THREE.Vector2(...q))));
    const g = new THREE.ExtrudeGeometry(forme, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.04, bevelOffset: -0.02, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -0.03); PR.giglioC = g.index ? g.toNonIndexed() : g;
  },
  giglio(L, x, y, z, s) { CORTI.sagoma(); for (const k of z ? [1, -1] : [1]) L.add('oro', 'giglioC', CORTI.ORO2, [x, y, z * k], [s, s, s * 0.7], [0, k > 0 ? 0 : Math.PI, 0]); }, // z = 0: uno solo, bello dai due lati
  voluta(L, x, y, r, verso, alto = 1, f = 0.03) { const P = []; for (let i = 0; i <= 9; i++) { const t = i / 9, a = t * 7.4, q = r * (1 - 0.78 * t); P.push([x + verso * (Math.cos(a) * q - r), y + alto * Math.sin(a) * q, 0]); } CORTI.tubo(L, P, t => f * (1 - 0.3 * t), 14); },

  anello(L, x, y, r, f) { L.griglia('oro', 12, 4, (u, v) => { const g = -u * 6.28318, t = v * 6.28318, q = r + f * Math.cos(t); return [x + Math.sin(g) * q, y + Math.cos(g) * q, f * Math.sin(t)]; }, OROC, true); },

  // ---- garitta: casotto di legno azzurro con l'arco, tetto a cupola di ardesia e giglio ----
  garitta(L, x, z) {
    L.qui(x, 0, z, CORTI.S, () => {
      const { cassa, SASSO } = CORTI, B = 0x3a5a9c, D = 0x24345c, W = 0.62, H = 2.35, R = 0.4; cassa(L, 'pietraT', SASSO, [0, 0.08, 0], [1.5, 0.16, 1.5]);
      cassa(L, 'tinta', B, [0, H / 2 + 0.16, -0.58], [1.24, H, 0.08]); for (const k of [-1, 1]) { cassa(L, 'tinta', B, [k * 0.58, H / 2 + 0.16, 0.02], [0.08, H, 1.12]); cassa(L, 'tinta', B, [k * 0.51, H / 2 + 0.16, 0.6], [0.22, H, 0.06]); for (const j of [-0.6, 0.64]) cassa(L, 'tinta', SASSO, [k * 0.62, H / 2 + 0.16, j], [0.1, H, 0.1]); }
      const arco = (zz, verso) => L.griglia('tinta', 12, 1, (u, v) => { const g = Math.PI * u, X = -Math.cos(g) * R * verso, q = 1.95 + Math.sin(g) * R; return [X, v ? H + 0.17 : q, zz]; }, B); arco(0.63, 1); arco(0.57, -1); L.griglia('tinta', 12, 1, (u, v) => { const a = Math.PI * (1 - u); return [Math.cos(a) * R, 1.95 + Math.sin(a) * R, v ? 0.63 : 0.57]; }, D);
      CORTI.tubo(L, [[-R - 0.03, 0.2, 0.65], [-R - 0.03, 1.1, 0.65], [-R - 0.03, 1.95, 0.65], [-0.3, 2.26, 0.65], [0, 2.38, 0.65], [0.3, 2.26, 0.65], [R + 0.03, 1.95, 0.65], [R + 0.03, 1.1, 0.65], [R + 0.03, 0.2, 0.65]], 0.028, 20);
      cassa(L, 'tinta', SASSO, [0, H + 0.24, 0.02], [1.46, 0.14, 1.46]); cassa(L, 'oro', OROC, [0, H + 0.34, 0.02], [1.54, 0.06, 1.54]); const P = [[0.74, 0], [0.7, 0.16], [0.58, 0.4], [0.36, 0.6], [0.16, 0.72], [0.1, 0.9]];
      L.griglia('ardesia', 4, 5, (u, v) => { const [r, h] = P[Math.round(v * 5)], a = (Math.round(u * 4) + 0.5) * CORTI.S; return [Math.sin(a) * r * 1.414, H + 0.37 + h, 0.02 + Math.cos(a) * r * 1.414]; }, REGGIA.ARD);
      CORTI.tornio(L, 'oro', [[0.15, 0], [0.17, 0.05], [0.07, 0.1], [0.11, 0.2], [0.001, 0.28]], 10, OROC, 0, H + 1.24, 0.02); CORTI.giglio(L, 0, H + 1.66, 0, 0.2); for (const k of [-1, 1]) L.add('oro', 'giglioC', OROC, [k * 0.632, 1.6, 0.02], [0.2, 0.2, 0.14], [0, k * CORTI.S, 0]);
    });
  },
  paracarro(L, x, z) { CORTI.tornio(L, 'pietraT', [[0.24, 0], [0.25, 0.14], [0.2, 0.2], [0.16, 0.66], [0.21, 0.7], [0.21, 0.76], [0.15, 0.86], [0.001, 0.92]], 12, CORTI.SASSO, x, 0, z); },
  // lanterna di ferro a sei lati con la fiamma dentro: y e' il fondo
  lanterna(L, x, y, z) {
    const F = CORTI.FERRO; CORTI.tornio(L, 'tinta', [[0.001, -0.1], [0.05, -0.05], [0.15, 0], [0.15, 0.05], [0.001, 0.05]], 6, F, x, y, z); for (let i = 0; i < 6; i++) { const a = i * 1.0472; L.add('tinta', 'asta', F, [x + Math.sin(a) * 0.165, y + 0.24, z + Math.cos(a) * 0.165], [0.018, 0.42, 0.018], [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12]); }
    CORTI.tornio(L, 'tinta', [[0.001, 0.44], [0.24, 0.44], [0.24, 0.48], [0.14, 0.62], [0.07, 0.66], [0.07, 0.72], [0.001, 0.75]], 6, F, x, y, z); L.add('oro', 'palla', OROC, [x, y + 0.79, z], [0.045, 0.06, 0.045]); L.add('tinta', 'asta', 0xfff3d8, [x, y + 0.13, z], [0.03, 0.16, 0.03]); L.add('luce', 'ott', 0xffc95a, [x, y + 0.29, z], [0.035, 0.09, 0.035]);
  },
  palo(L, x, z) { CORTI.tornio(L, 'pietraT', [[0.27, 0], [0.27, 0.3], [0.2, 0.36], [0.001, 0.37]], 8, CORTI.SASSO, x, 0, z); CORTI.tornio(L, 'tinta', [[0.1, 0.34], [0.12, 0.42], [0.06, 0.54], [0.045, 1.5], [0.08, 1.56], [0.045, 1.62], [0.04, 2.5], [0.1, 2.58], [0.05, 2.68]], 8, CORTI.FERRO, x, 0, z); CORTI.lanterna(L, x, 2.76, z); },

  tutto(L) {
    CORTI.sagoma(); // la cancellata e' in cancello.js
    for (const q of CORTI.garitte) CORTI.garitta(L, ...q); for (const q of CORTI.paracarri) CORTI.paracarro(L, ...q); for (const q of CORTI.pali) CORTI.palo(L, ...q);
  },
  // la prima costruzione (grafica semplice) segna gli ostacoli per tutte e due: forme povere negli stessi posti
  semplice(L) {
    for (const [x, z] of CORTI.garitte) { ost(x, z, 1.5, 1.5); L.add('tinta', 'box', 0x3a5a9c, [x, 1.25, z], [1.3, 2.5, 1.3]); L.add('tinta', 'cono', 0x56677c, [x, 3, z], [0.9, 1, 0.9]); }
    for (const [x, z] of CORTI.paracarri) { ost(x, z, 0.5, 0.5); L.add('tinta', 'tronco', CORTI.SASSO, [x, 0.45, z], [0.24, 0.9, 0.24]); }
    for (const [x, z] of CORTI.pali) { ost(x, z, 0.5, 0.5); L.add('tinta', 'asta', CORTI.FERRO, [x, 1.4, z], [0.05, 2.8, 0.05]); L.add('luce', 'ott', 0xffc95a, [x, 3, z], [0.1, 0.2, 0.1]); }
  }
};
