'use strict';
// SEDILI: poltrone e sgabelli del 1685. Schienale alto imbottito, braccioli a voluta, gambe a balaustro unite da una traversa a X,
// seduta bombata orlata di gallone, frangia a campanelle e chiodini. Stesse firme di sale.js: il davanti guarda verso +z.
const SEDILI = {
  FRANGIA: 0xd9a53e,
  // contorno rettangolare con gli angoli tondi, percorso da sinistra a destra sul davanti: punti [a, b, na, nb], l'ultimo uguale al primo
  anello(w, d, r, nl, nd, nc = 3) {
    const P = [], lato = (x0, z0, x1, z1, n, a) => { for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, Math.sin(a), Math.cos(a)]); }, curva = (x, z, a) => { for (let i = 0; i < nc; i++) { const g = a + i / nc * Math.PI / 2, s = Math.sin(g), c = Math.cos(g); P.push([x + s * r, z + c * r, s, c]); } }, X = w / 2 - r, Z = d / 2 - r, q = Math.PI / 2;
    lato(-X, d / 2, X, d / 2, nl, 0); curva(X, Z, 0); lato(w / 2, Z, w / 2, -Z, nd, q); curva(X, -Z, q); lato(X, -d / 2, -X, -d / 2, nl, 2 * q); curva(-X, -Z, 2 * q); lato(-w / 2, -Z, -w / 2, Z, nd, 3 * q); curva(-X, Z, 3 * q); P.push(P[0]); return P;
  },
  // una fascia che gira attorno al contorno: righe [sporgenza, altezza] dal basso in alto
  fascia(L, mat, A1, righe, col, muovi) { const n = A1.length - 1, m = righe.length - 1; L.griglia(mat, n, m, (u, v) => { const i = Math.round(u * n), j = Math.round(v * m), p = A1[i], q = righe[j]; return [p[0] + p[2] * q[0], q[1] + (muovi ? muovi(p, j, i) : 0), p[1] + p[3] * q[0]]; }, typeof col === 'function' ? (u, v) => col(Math.round(u * n), Math.round(v * m)) : col, true); },
  // cuscino teso sul telaio: gonfio, con le grinze che partono dagli angoli; y e' l'orlo di sotto, h il gonfio
  seduta(L, A1, y, h, col, punte) {
    const n = A1.length - 1, S = [[1, 0], [1.03, 0.2], [1.025, 0.45], [0.95, 0.72], [0.74, 0.9], [0.4, 0.985], [0, 1]], m = S.length - 1, piega = i => { const p = A1[i], k = Math.min(1, Math.abs(p[2] * p[3]) * 2.2); return k * (i % 2 ? 1 : -0.6); };
    L.griglia('stoffa', n, m, (u, v) => { const i = Math.round(u * n) % n, j = Math.round(v * m), p = A1[i], [s, a] = S[j], g = piega(i) * (j > 1 && j < 5 ? 0.007 : 0), onda = j === 3 || j === 4 ? 0.0015 * Math.sin(i * 2.4) : 0; return [p[0] * s - p[2] * g, y + h * a - Math.abs(g) * 0.7 + onda, p[1] * s - p[3] * g]; },
      (u, v) => { const i = Math.round(u * n) % n, j = Math.round(v * m); return scuro(col, [0.6, 0.82, 0.95, 1, 1, 0.97, 0.94][j] * (1 - 0.2 * Math.max(0, piega(i)) * (j > 0 && j < 5 ? 1 : 0)) * (j === 3 ? 0.96 + 0.04 * Math.sin(i * 2.4) : 1)); }, true);
    // gallone e frangia: le campanelle scendono a punta, una si' e una no
    SEDILI.fascia(L, 'stoffa', A1, [[0.007, y - 0.044], [0.01, y - 0.012], [0.013, y + 0.004], [0.008, y + 0.02]], (i, j) => (j === 0 && !(i % 2) ? scuro(col, 0.6) : scuro(SEDILI.FRANGIA, j < 2 ? 0.85 : 1.1)), (p, j, i) => (j === 0 && !(i % 2) ? 0.022 : 0));
    for (let i = 0; i < n; i += punte) { const p = A1[i]; if (p[3] < -0.5) continue; L.add('oro', 'ott', OROC, [p[0] + p[2] * 0.012, y + 0.008, p[1] + p[3] * 0.012], [0.0075, 0.0075, 0.0075]); }
  },
  // gambe a balaustro sfaccettate: piede a cipolla, dado dove si innesta la traversa, balaustro, capitello
  GAMBA: [[0.018, 0], [0.034, 0.035], [0.034, 0.1], [0.021, 0.17], [0.031, 0.19], [0.031, 0.34], [0.016, 0.38], [0.036, 0.68], [0.018, 0.83], [0.036, 0.88], [0.036, 1]],
  gamba(L, x, z, h, k = 1) { const P = SEDILI.GAMBA, m = P.length - 1; L.griglia('oro', 8, m, (u, v) => { const [r, y] = P[Math.round(v * m)], a = (u * 8 + 0.5) * Math.PI / 4; return [x + Math.sin(a) * r * k, y * h, z + Math.cos(a) * r * k]; }, (u, v) => scuro(OROC, [0.75, 1, 1, 0.65, 1, 1, 0.65, 1, 0.65, 1, 1][Math.round(v * m)]), true); },
  // traversa a X serpeggiante con un vasetto al centro
  traversa(L, x, z, y, n = 6) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) tuboL(L, 'oro', [[a * x, y, b * z], [a * x * 0.66, y - 0.006, b * z * 0.45], [a * x * 0.3, y + 0.018, b * z * 0.24], [0, y + 0.035, 0]], v => 0.013 + 0.004 * Math.sin(v * Math.PI), OROC, n, 5);
    const P = [[0.004, -0.004], [0.03, 0.012], [0.03, 0.05], [0.012, 0.062], [0.026, 0.092], [0.001, 0.125]]; L.griglia('oro', 8, 5, (u, v) => { const [r, h] = P[Math.round(v * 5)], a = u * 2 * Math.PI; return [Math.sin(a) * r, y + h, Math.cos(a) * r]; }, OROC, true);
  },
  // telaio dorato sotto la seduta, con una pendaglina intagliata a meta' di ogni lato
  telaio(L, A1, y0, y1, giu, W) { SEDILI.fascia(L, 'oro', A1, [[-0.022, y0], [-0.004, y0 + 0.012], [-0.012, y0 + 0.026], [-0.012, y1]], (i, j) => scuro(OROC, j === 2 ? 0.7 : 1), (p, j) => (j < 2 && Math.abs(p[3]) > 0.9 ? -giu * Math.max(0, Math.cos(Math.min(1, Math.abs(p[0]) / (W * 0.36)) * Math.PI / 2)) : 0)); },

  poltrona(L, x, y, z, ry, col) {
    L.qui(x, y, z, ry, () => {
      const A1 = SEDILI.anello(0.6, 0.55, 0.045, 10, 5);
      for (const a of [-1, 1]) for (const b of [-1, 1]) SEDILI.gamba(L, a * 0.25, b * 0.225, 0.372);
      SEDILI.traversa(L, 0.25, 0.225, 0.1); SEDILI.telaio(L, A1, 0.362, 0.43, 0.035, 0.6); SEDILI.seduta(L, A1, 0.432, 0.125, col, 2);
      for (const a of [-1, 1]) {
        tuboL(L, 'oro', [[a * 0.25, 0.755, -0.278], [a * 0.292, 0.782, -0.15], [a * 0.318, 0.765, 0.04], [a * 0.33, 0.742, 0.18], [a * 0.332, 0.705, 0.238], [a * 0.331, 0.675, 0.205], [a * 0.33, 0.69, 0.18]], v => (v > 0.96 ? 0.0008 : 0.018 + 0.007 * v), OROC, 12, 6);
        tuboL(L, 'oro', [[a * 0.27, 0.392, 0.13], [a * 0.33, 0.44, 0.17], [a * 0.336, 0.53, 0.165], [a * 0.325, 0.63, 0.085], [a * 0.322, 0.755, 0.08]], v => 0.021 - 0.005 * Math.sin(v * Math.PI), OROC, 8, 6);
        tuboL(L, 'stoffa', [[a * 0.29, 0.788, -0.17], [a * 0.303, 0.795, -0.07], [a * 0.319, 0.782, 0.06]], v => 0.006 + 0.025 * Math.pow(Math.sin(Math.max(0.02, Math.min(0.98, v)) * Math.PI), 0.5), col, 6, 6);
        tuboL(L, 'oro', [[a * 0.243, 0.375, -0.24], [a * 0.238, 0.47, -0.25], [a * 0.232, 0.57, -0.262]], 0.021, OROC, 2, 6);
      }
      L.qui(0, 0.5, -0.25, 0, () => { L.base.multiply(new THREE.Matrix4().makeRotationX(-0.1)); SEDILI.schienale(L, col); });
    });
  },
  schienale(L, col) { // nel piano x-y: cornice intagliata col capo a cappello di gendarme, imbottitura davanti e tela dietro
    const W = 0.5, y0 = 0.05, H = 0.72, cy = y0 + H / 2, arco = (x, y) => 0.06 * Math.pow(Math.max(0, Math.cos(Math.min(1, Math.abs(x) / 0.2) * Math.PI / 2)), 1.3) * Math.max(0, (y - cy) / (H / 2)), A1 = SEDILI.anello(W, H, 0.04, 8, 3, 2), n = A1.length - 1;
    const S = [[-0.022, -0.028], [0.02, -0.028], [0.03, 0], [0.016, 0.026], [-0.006, 0.02], [-0.022, 0.006], [-0.022, -0.028]], m = 6;
    L.griglia('oro', m, n, (u, v) => { const p = A1[Math.round(v * n)], [o, zz] = S[Math.round(u * m)], X = p[0], Y = cy + p[1]; return [X + p[2] * o, Y + arco(X, Y) + p[3] * o, zz]; }, u => scuro(OROC, [0.7, 0.85, 1, 1, 0.75, 0.65, 0.6][Math.round(u * m)]));
    const w = W - 0.036, h = H - 0.036, gonfio = t => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 2.6)), 0.6), largo = t => 0.5 - 0.5 * Math.cos(t * Math.PI), posa = (u, v) => { const X = (largo(u) - 0.5) * w, Y = cy + (largo(v) - 0.5) * h; return [X, Y + arco(X, Y)]; };
    L.griglia('stoffa', 8, 10, (u, v) => { const [X, Y] = posa(u, v), g = gonfio(largo(u)) * gonfio(largo(v)); return [X, Y, 0.004 + 0.066 * g + 0.004 * g * Math.sin(v * 7 + u * 2)]; }, (u, v) => scuro(col, 0.6 + 0.4 * Math.min(1, 1.5 * gonfio(largo(u)) * gonfio(largo(v))) - 0.05 * (Math.round(u * 8) % 2) * (v < 0.15 || v > 0.85 ? 1 : 0)));
    L.griglia('stoffa', 8, 1, (u, v) => { const X = (0.5 - u) * w, Y = cy + (v - 0.5) * h; return [X, Y + arco(X, Y), -0.018]; }, scuro(col, 0.6));
    // conchiglia in cima fra due foglie
    const T = y0 + H + 0.055; L.griglia('oro', 10, 2, (u, v) => { const a = (u - 0.5) * 3.7, r = [0.008, 0.045, 0.066][Math.round(v * 2)] * (Math.round(u * 10) % 2 ? 0.86 : 1); return [Math.sin(a) * r, T + Math.cos(a) * r * 0.85, [0.045, 0.043, 0.014][Math.round(v * 2)]]; }, (u, v) => scuro(OROC, Math.round(u * 10) % 2 ? 0.6 : 1));
    L.griglia('oro', 10, 1, (u, v) => { const a = (0.5 - u) * 3.7, r = v * 0.066 * (Math.round(u * 10) % 2 ? 0.86 : 1); return [Math.sin(a) * r, T + Math.cos(a) * r * 0.85, v ? 0.014 : -0.012]; }, scuro(OROC, 0.8));
    for (const a of [-1, 1]) tuboL(L, 'oro', [[a * 0.04, T - 0.01, 0.026], [a * 0.1, T - 0.01, 0.028], [a * 0.155, T - 0.045, 0.026], [a * 0.21, T - 0.03, 0.02]], v => 0.0008 + 0.017 * Math.sin(v * Math.PI), OROC, 6, 4);
  },

  // tabouret: quattro balaustri e traversa a X. Ployant: gambe incrociate che si chiudono, per gli Appartamenti
  sgabello(L, x, y, z, col) {
    L.qui(x, y, z, 0, () => {
      const A1 = SEDILI.anello(0.54, 0.41, 0.045, 6, 4), pieghevole = col === 0x9c1228 || col === 0x9c1430; SEDILI.seduta(L, A1, 0.388, 0.115, col, 2);
      if (!pieghevole) { for (const a of [-1, 1]) for (const b of [-1, 1]) SEDILI.gamba(L, a * 0.222, b * 0.158, 0.335, 0.92); SEDILI.traversa(L, 0.222, 0.158, 0.09, 5); SEDILI.telaio(L, A1, 0.325, 0.385, 0.028, 0.54); return; }
      for (const b of [-1, 1]) {
        for (const a of [-1, 1]) tuboL(L, 'oro', [[a * 0.245, 0.03, b * 0.16], [a * 0.2, 0.05, b * 0.16], [a * 0.12, 0.135, b * 0.16], [0, 0.2, b * (0.16 + a * 0.01)], [-a * 0.13, 0.265, b * 0.16], [-a * 0.225, 0.37, b * 0.16]], v => 0.018 + 0.005 * Math.cos(v * 12.566), OROC, 10, 6);
        L.griglia('oro', 10, 2, (u, v) => { const a = u * 2 * Math.PI * b, r = [0.036, 0.026, 0.001][Math.round(v * 2)] * (Math.round(u * 10) % 2 && v < 0.4 ? 0.8 : 1); return [Math.cos(a) * r, 0.2 + Math.sin(a) * r, b * [0.176, 0.194, 0.2][Math.round(v * 2)]]; }, OROC, true); // rosetta sul perno
      }
      for (const a of [-1, 1]) { L.add('oro', 'box', OROC, [a * 0.245, 0.02, 0], [0.045, 0.04, 0.38]); L.add('oro', 'box', OROC, [a * 0.225, 0.366, 0], [0.05, 0.04, 0.375]); }
      tuboL(L, 'oro', [[0, 0.2, -0.16], [0, 0.2, 0], [0, 0.2, 0.16]], v => 0.012 + 0.006 * Math.sin(v * Math.PI), OROC, 4, 6);
    });
  }
};
FINI.sedia = SEDILI.poltrona; FINI.sgabello = SEDILI.sgabello;
