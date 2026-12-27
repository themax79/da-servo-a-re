// STOVIGLIE: piatti, brocche, boccali, bottiglie e rami di cucina come quelli del Seicento. Le stanze non cambiano: ogni cosa resta dov'era.
const STOVIGLIE = {
  RAME: 0xc8703a, PELTRO: 0x9aa0a4, STAGNO: 0xc3c6c8, FERRO: 0x3b3836, COCCIO: 0xb5653a, SMALTO: 0xf1ede0, BLU: 0x2c4f98, GRES: 0xa08a6c,
  // ---- il tornio: un solo profilo [raggio, altezza, colore, spigolo] dal centro del fondo, su per l'esterno, oltre il labbro e giu' all'interno ----
  profilo(P, k) { // k passi morbidi per tratto; allo spigolo la curva si spezza
    if (k < 2) return P.map(p => p.slice(0, 3)); const Q = [];
    for (let i = 0; i + 1 < P.length; i++) { const b = P[i], c = P[i + 1], a = b[3] || !i ? b : P[i - 1], d = c[3] || i + 2 >= P.length ? c : P[i + 2]; for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, e = n => (2 * t3 - 3 * t2 + 1) * b[n] + (t3 - 2 * t2 + t) * (c[n] - a[n]) / 2 + (3 * t2 - 2 * t3) * c[n] + (t3 - t2) * (d[n] - b[n]) / 2; Q.push([Math.max(0, e(0)), e(1), misto(b[2], c[2], t)]); } }
    Q.push(P[P.length - 1].slice(0, 3)); return Q;
  },
  tornio(L, mat, P, n = 16, k = 1, o = {}) { // o.forma(giro, r, y, j) -> [r, y]; o.tinge(giro, r, y, colore, j) -> colore
    const Q = STOVIGLIE.profilo(P, k), m = Q.length - 1; L.griglia(mat, n, m, (u, v) => { const j = Math.round(v * m), g = u * 6.28318, [r, y] = o.forma ? o.forma(g, Q[j][0], Q[j][1], j) : Q[j]; return [Math.sin(g) * r, y, Math.cos(g) * r]; }, (u, v) => { const j = Math.round(v * m), q = Q[j]; return o.tinge ? o.tinge(u * 6.28318, q[0], q[1], q[2], j) : q[2]; }, true);
  },
  gira(L, rx, f) { const B = L.base.clone(); L.base.multiply(new THREE.Matrix4().makeRotationX(rx)); f(); L.base.copy(B); },
  anello(L, mat, x, y, z, r, s, col, n = 12, piano = 'y') { tuboL(L, mat, Array.from({ length: 9 }, (_, i) => { const a = i * 0.785398; return piano === 'y' ? [x + Math.sin(a) * r, y, z + Math.cos(a) * r] : [x + Math.sin(a) * r, y + Math.cos(a) * r, z]; }), s, col, n, 4); },
  manico(L, mat, Y, X, col, n = 6) { const m = n + 2; L.griglia(mat, 8, m, (u, q) => { const j = Math.round(q * m), v = Math.max(0, Math.min(1, (j - 1) / n)), K = j && j < m ? 1 : 0, g = u * 6.28318, [w, t, z] = X(v), c = Math.cos(g), s = Math.sin(g); return [Math.sign(s) * Math.sqrt(Math.abs(s)) * w * K, Y[0] + (Y[1] - Y[0]) * v, z + Math.sign(c) * Math.sqrt(Math.abs(c)) * t * K]; }, col, true); }, // ferro piatto che sale lungo y, chiuso ai capi
  punte: (r, n) => t => r * (t < 0.5 / n || t > 1 - 0.5 / n ? 0.1 : 1), // tubo che si chiude ai due capi

  // ---- da tavola ----
  piatto(L, x, y, z, r, o = {}) { // cavetto fondo e tesa larga; o.mat 'oro' = peltro, senza = maiolica; o.fregio = festoni e stella blu
    const { col = o.mat === 'oro' ? 0xc9ced4 : STOVIGLIE.SMALTO, fregio, incl = 0, ry = 0, n = 24, sotto = false } = o, w = scuro(col, 0.7), B = scuro(STOVIGLIE.BLU, 1.1), orlo = o.mat === 'oro' ? scuro(col, 1.12) : fregio ? B : col, h = r / 0.155, W = Math.round(n / 4);
    const P = [[0, 0, w], [0.56 * r, 0, w], [0.63 * r, 0.011 * h, w], [r * 0.985, 0.021 * h, w], [r, 0.0245 * h, orlo], [r * 0.985, 0.0275 * h, orlo]], Q = fregio ? [[r * 0.93, 0.0255 * h, B], [r * 0.82, 0.0229 * h, B, 1], [r * 0.815, 0.0228 * h, col, 1]] : [[r * 0.93, 0.0255 * h, scuro(col, 0.93)], [r * 0.8, 0.0225 * h, col]], R = fregio ? [[r * 0.3, 0.006 * h, col, 2], [r * 0.295, 0.006 * h, B, 2], [0, 0.006 * h, scuro(B, 1.6)]] : [[0, 0.006 * h, col]], T = [...P, ...Q, [r * 0.66, 0.0195 * h, col], [r * 0.6, 0.009 * h, scuro(col, 0.8)], [r * 0.52, 0.006 * h, col], ...R];
    L.qui(x, y, z, ry, () => STOVIGLIE.gira(L, incl, () => STOVIGLIE.tornio(L, o.mat || 'buccia', sotto ? [...P.slice(1), ...Q, [r * 0.64, 0.0185 * h, scuro(col, 0.6)], [0, 0.0185 * h, scuro(col, 0.5)]] : T, n, 1, fregio ? { forma: (g, a, b, j) => { const t = T[j][3], c = Math.cos(g * W); return t === 1 ? [a + 0.055 * r * c, b + 0.0013 * h * c] : t === 2 ? [a - 0.1 * r * (0.5 - 0.5 * c), b] : [a, b]; } } : {})));
  },
  scodella(L, x, y, z, r, o = {}) { // ciotola con il piedino
    const { col = STOVIGLIE.SMALTO, orlo = scuro(col, 0.85), mat = 'buccia', n = 18, sotto = false, h = 0.62, dentro = scuro(col, 0.82) } = o, s = scuro(col, 0.7);
    L.qui(x, y, z, 0, () => STOVIGLIE.tornio(L, mat, (P => (sotto ? P.slice(1) : P))([[0, 0.004, s], [0.42 * r, 0, s], [0.44 * r, 0.08 * r, s], [0.7 * r, 0.2 * r, scuro(col, 0.9)], [0.92 * r, h * 0.62 * r, col], [r, h * r, orlo], [0.965 * r, (h + 0.03) * r, orlo], [0.92 * r, h * 0.92 * r, dentro], [0.78 * r, 0.32 * r, dentro], [0.45 * r, 0.16 * r, dentro], [0, 0.14 * r, scuro(dentro, 0.85)]]), n, 1));
  },
  brocca(L, x, y, z, o = {}) { // panciuta, con il becco pizzicato e il manico a nastro; l'invetriatura si ferma prima del piede
    const { h = 0.3, r = 0.1, ry = 0, col = 0x4f7a3c, creta = STOVIGLIE.COCCIO, mat = 'buccia', n = 16, liquido } = o, q = 0.6 * r, d = scuro(col, 0.45), becco = g => Math.exp(-Math.pow((g - 1.5708) / 0.42, 2));
    L.qui(x, y, z, ry, () => {
      const onda = g => 0.045 * Math.sin(g * 3 + ry * 5 + x * 9) + 0.03 * Math.sin(g * 7 + ry);
      STOVIGLIE.tornio(L, mat, [[0, 0.003, creta], [0.6 * r, 0, creta], [0.64 * r, 0.03 * h, creta], [0.83 * r, 0.15 * h, creta], [0.945 * r, 0.265 * h, scuro(creta, 0.92)], [0.955 * r, 0.272 * h, scuro(col, 0.85)], [r, 0.39 * h, col], [0.96 * r, 0.51 * h, col], [0.8 * r, 0.65 * h, col], [q * 1.03, 0.77 * h, scuro(col, 0.8)], [q * 1.09, 0.79 * h, scuro(col, 1.1)], [q * 1.02, 0.815 * h, scuro(col, 0.75)], [q * 1.06, 0.89 * h, col], [q * 1.2, 0.985 * h, col], [q * 1.16, h, scuro(col, 1.15)], [q * 1.04, 0.96 * h, d], [q * 0.92, 0.8 * h, d], [0, 0.66 * h, scuro(liquido || col, 0.3)]], n, 1, {
        forma: (g, a, b, j) => { if (j === 4 || j === 5) { const w = onda(g); return [a * (1 + 0.75 * w), b + w * h]; } const k = liscia(0.76, 1, b / h) * (a > q * 0.8 ? 1 : 0), e = becco(g); return [a * (1 + 0.42 * k * e - 0.1 * k * Math.exp(-Math.pow((Math.abs(g - 1.5708) - 0.8) / 0.3, 2))), b + 0.035 * h * k * e]; } });
      tuboL(L, mat, [[-q * 1.02, 0.9 * h, 0], [-q * 1.75, 0.93 * h, 0], [-r * 1.42, 0.72 * h, 0], [-r * 1.3, 0.5 * h, 0], [-r * 0.94, 0.37 * h, 0]], t => 0.0105 * (h / 0.3) * (1.15 - 0.3 * t), scuro(col, 0.92), 10, 6);
    });
  },
  boccale(L, x, y, z, o = {}) { // da birra: peltro con il coperchio a cerniera, oppure coccio aperto
    const { h = 0.2, r = 0.056, ry = 0, coperchio = true, mat = 'oro', col = STOVIGLIE.PELTRO, n = coperchio ? 18 : 14, dentro = scuro(col, 0.4) } = o, b = scuro(col, 0.62), c1 = scuro(col, 1.15);
    L.qui(x, y, z, ry, () => {
      const base = [[0, 0.003, b], [1.16 * r, 0, b], [1.2 * r, 0.03 * h, c1], [1.08 * r, 0.06 * h, b], [1.03 * r, 0.09 * h, col], [0.985 * r, 0.36 * h, col], [1.02 * r, 0.375 * h, c1], [1.02 * r, 0.41 * h, c1], [0.965 * r, 0.425 * h, b], [0.92 * r, 0.9 * h, col], [0.98 * r, 0.93 * h, c1], [0.96 * r, 0.965 * h, c1]];
      STOVIGLIE.tornio(L, mat, coperchio ? [...base, [1.05 * r, 0.975 * h, b], [1.05 * r, h, c1], [0.9 * r, 1.015 * h, col], [0.72 * r, 1.05 * h, b], [0.4 * r, 1.085 * h, c1], [0.14 * r, 1.095 * h, col], [0.1 * r, 1.12 * h, b], [0.17 * r, 1.15 * h, c1], [0, 1.175 * h, c1]] : [...base, [0.86 * r, 0.95 * h, dentro], [0.86 * r, 0.8 * h, dentro], [0, 0.79 * h, scuro(dentro, 0.7)]], n, 1); if (o.liquido) L.griglia('buccia', n, 1, (u, v) => { const g = u * 6.28318, q = 0.85 * r * (1 - v); return [Math.sin(g) * q, 0.84 * h, Math.cos(g) * q]; }, scuro(o.liquido, 0.8), true);
      tuboL(L, mat, [[-0.88 * r, 0.9 * h, 0], [-1.55 * r, 0.93 * h, 0], [-1.95 * r, 0.7 * h, 0], [-1.7 * r, 0.38 * h, 0], [-0.97 * r, 0.2 * h, 0]], t => r * (0.15 - 0.045 * t), scuro(col, 0.95), 10, 5);
      if (coperchio) { L.add(mat, 'box', col, [-1.18 * r, 1.0 * h, 0], [0.4 * r, 0.012, 0.3 * r]); L.add(mat, 'palla', c1, [-1.3 * r, 1.1 * h, 0], [0.09 * r, 0.1 * h, 0.27 * r], [0, 0, 0.25]); }
    });
  },
  bicchiere(L, x, y, z, o = {}) { // calice con il gambo a nodo
    const { h = 0.16, r = 0.038, mat = 'vetroB', col = 0x8fae9a, vino = 0x5a1420, n = 14 } = o; L.qui(x, y, z, 0, () => STOVIGLIE.tornio(L, mat, [[0, 0.004, col], [0.95 * r, 0, col], [0.9 * r, 0.03 * h, col], [0.2 * r, 0.09 * h, col], [0.14 * r, 0.2 * h, col], [0.34 * r, 0.27 * h, col], [0.15 * r, 0.34 * h, col], [0.24 * r, 0.42 * h, col], [0.86 * r, 0.56 * h, col], [r, 0.78 * h, col], [0.95 * r, h, col], [0.86 * r, 0.99 * h, col], [0.88 * r, 0.84 * h, vino], [0, 0.83 * h, vino]], n, 1));
  },
  bottiglia(L, x, y, z, o = {}) { // vetro soffiato a cipolla: pancia larga, collo lungo, cordone sotto il labbro e tappo legato
    const { h = 0.27, r = 0.075, ry = 0, col = 0x26321c, n = 16, cera } = o, lu = scuro(col, 1.5);
    L.qui(x, y, z, ry, () => { STOVIGLIE.tornio(L, 'vetroB', [[0, 0.02, col], [0.5 * r, 0.005, col], [0.72 * r, 0, col], [0.95 * r, 0.1 * h, col], [1.01 * r, 0.2 * h, lu], [0.98 * r, 0.3 * h, col], [0.84 * r, 0.41 * h, col], [0.6 * r, 0.485 * h, col], [0.39 * r, 0.55 * h, col], [0.27 * r, 0.65 * h, col], [0.2 * r, 0.9 * h, lu], [0.29 * r, 0.915 * h, lu], [0.29 * r, 0.94 * h, col], [0.2 * r, 0.955 * h, col], [0.205 * r, 0.985 * h, lu], [0.1 * r, 0.985 * h, col]], n, 1); L.add('tinta', 'cil', cera || 0xb08a5a, [0, h * 1.02, 0], [0.155 * r, 0.1 * h, 0.155 * r]);
      if (cera) L.add('tinta', 'tronco', cera, [0, h * 0.985, 0], [0.26 * r, 0.1 * h, 0.26 * r]); else for (const s of [-1, 1]) tuboL(L, 'tinta', [[s * 0.27 * r, 0.9 * h, 0], [s * 0.24 * r, 1.0 * h, 0], [0, 1.075 * h, 0]], 0.0018, 0xcdb88c, 5, 4); });
  },
  coperta(L, r, y, k, tela = 0xe6d6ae) { // pergamena tirata sulla bocca e legata con lo spago
    const n = 18, onda = (g, m) => 1 + m * Math.sin(g * 9 + k); L.griglia('tinta', n, 4, (u, v) => { const g = u * 6.28318, R = [1.2, 1.07, 1.05, 0.93, 0][Math.round(v * 4)], H = [-0.034, -0.016, 0.0, 0.007, 0.004][Math.round(v * 4)]; return [Math.sin(g) * r * R * onda(g, v < 0.1 ? 0.07 : 0), y + H, Math.cos(g) * r * R * onda(g, v < 0.1 ? 0.07 : 0)]; }, (u, v) => scuro(tela, v < 0.1 ? 0.85 + 0.12 * Math.sin(u * 56.5 + k) : v < 0.4 ? 0.72 : 1), true);
    STOVIGLIE.anello(L, 'tinta', 0, y - 0.015, 0, r * 1.085, 0.003, 0x8a6a3c, 14); tuboL(L, 'tinta', [[r * 0.1, y - 0.014, r * 1.1], [r * 0.2, y - 0.035, r * 1.15], [r * 0.12, y - 0.065, r * 1.14]], 0.002, 0x8a6a3c, 4, 4);
  },
  albarello(L, x, y, z, o = {}) { // vaso da spezie in maiolica, stretto in vita, con le fasce blu
    const { h = 0.27, r = 0.075, ry = 0, col = STOVIGLIE.SMALTO, segno = STOVIGLIE.BLU, n = 24, k = 0, chiuso = true } = o, s = scuro(col, 0.75), d = scuro(col, 0.35), F = misto(col, segno, 0.85);
    L.qui(x, y, z, ry, () => { STOVIGLIE.tornio(L, 'buccia', (P => (chiuso ? P.slice(0, 21) : P))([[0, 0.003, s], [0.8 * r, 0, s], [0.84 * r, 0.05 * h, col], [0.98 * r, 0.11 * h, col], [0.981 * r, 0.112 * h, F], [r, 0.15 * h, F], [0.955 * r, 0.215 * h, F, 1], [0.954 * r, 0.217 * h, col, 1], [0.88 * r, 0.36 * h, col], [0.866 * r, 0.43 * h, col], [0.866 * r, 0.432 * h, F], [0.866 * r, 0.468 * h, F], [0.866 * r, 0.47 * h, col], [0.88 * r, 0.545 * h, col], [0.954 * r, 0.683 * h, col, 2], [0.955 * r, 0.685 * h, F, 2], [r, 0.75 * h, F], [0.97 * r, 0.8 * h, F], [0.965 * r, 0.803 * h, col], [0.74 * r, 0.87 * h, col], [0.72 * r, 0.94 * h, col], [0.8 * r, 0.985 * h, F], [0.76 * r, h, col], [0.66 * r, 0.96 * h, d], [0.66 * r, 0.8 * h, d], [0, 0.79 * h, scuro(col, 0.25)]]), n, 1, { forma: (g, a, b, j) => { const w = j === 6 || j === 7 ? 1 : j === 14 || j === 15 ? -1 : 0, c = w * Math.cos(g * 6); return [a * (1 - 0.018 * c * w), b + 0.035 * h * c]; } }); if (chiuso) STOVIGLIE.coperta(L, 0.78 * r, h * 0.995, k); });
  },
  orcio(L, x, y, z, o = {}) { // giara da olio con due anse e la spalla invetriata che cola
    const { h = 0.36, r = 0.115, ry = 0, col = 0x6d7a2c, creta = 0xb87a52, n = 16, tappo = true, k = 0 } = o, d = scuro(col, 0.35);
    L.qui(x, y, z, ry, () => { STOVIGLIE.tornio(L, 'buccia', [[0, 0.003, creta], [0.56 * r, 0, creta], [0.63 * r, 0.06 * h, creta], [0.82 * r, 0.22 * h, creta], [0.95 * r, 0.39 * h, creta], [r, 0.51 * h, scuro(creta, 0.92)], [r, 0.518 * h, scuro(col, 0.85)], [0.985 * r, 0.65 * h, col], [0.89 * r, 0.77 * h, col], [0.7 * r, 0.85 * h, col], [0.56 * r, 0.89 * h, scuro(col, 0.75)], [0.55 * r, 0.93 * h, col], [0.66 * r, 0.975 * h, scuro(col, 1.15)], [0.64 * r, h, col], [0.5 * r, 0.97 * h, d], [0, 0.96 * h, scuro(col, 0.2)]], n, 1, { forma: (g, a, b, j) => [a, b + (j === 5 || j === 6 ? h * (0.055 * Math.sin(g * 4 + k) + 0.04 * Math.sin(g * 9 + k * 2)) : 0)] });
      for (const s of [-1, 1]) tuboL(L, 'buccia', [[s * 0.54 * r, 0.9 * h, 0], [s * 0.98 * r, 0.93 * h, 0], [s * 1.12 * r, 0.8 * h, 0], [s * 0.93 * r, 0.68 * h, 0]], 0.0095, scuro(col, 0.9), 9, 6);
      if (tappo) { L.add('legnoT', 'tronco', 0xb98a52, [0, h * 1.01, 0], [0.55 * r, 0.05 * h, 0.55 * r], [Math.PI, 0, 0]); L.add('legnoT', 'cil', 0x9c6b38, [0, h * 1.06, 0], [0.17 * r, 0.06 * h, 0.17 * r]); } });
  },
  coccio(L, x, y, z, o = {}) { // vaso da conserva di gres grigio, sigillato
    const { h = 0.27, r = 0.1, ry = 0, col = STOVIGLIE.GRES, k = 0, n = 16 } = o, B = misto(col, 0x3a5688, 0.75), d = scuro(col, 0.4);
    L.qui(x, y, z, ry, () => { STOVIGLIE.tornio(L, 'buccia', [[0, 0.003, d], [0.8 * r, 0, scuro(col, 0.7)], [0.86 * r, 0.05 * h, scuro(col, 0.85)], [0.97 * r, 0.3 * h, col], [r, 0.52 * h, col], [0.985 * r, 0.6 * h, B], [0.975 * r, 0.64 * h, B], [0.94 * r, 0.68 * h, col], [0.74 * r, 0.84 * h, scuro(col, 0.85)], [0.7 * r, 0.9 * h, scuro(col, 0.8)], [0.8 * r, 0.96 * h, col], [0.76 * r, h, col], [0.6 * r, 0.97 * h, d], [0, 0.95 * h, d]], n, 1); for (const s of [-1, 1]) tuboL(L, 'buccia', [[s * 0.72 * r, 0.72 * h, -0.034], [s * 1.03 * r, 0.74 * h, -0.032], [s * 1.17 * r, 0.76 * h, 0], [s * 1.03 * r, 0.74 * h, 0.032], [s * 0.72 * r, 0.72 * h, 0.034]], 0.0085, scuro(col, 0.9), 9, 6); STOVIGLIE.coperta(L, 0.78 * r, h, k, [0xe6d6ae, 0xd9c49a, 0xefe4c8][k % 3]); });
  },
  zuppiera(L, x, y, z) { // terraglia bianca e blu, con il piede, il corpo a baccelli e le anse attorcigliate
    const C = STOVIGLIE.SMALTO, s = scuro(C, 0.78), B = STOVIGLIE.BLU, n = 42, bl = (g, t) => 0.5 + 0.5 * Math.cos(g * 7 + t);
    L.qui(x, y, z, 0, () => {
      STOVIGLIE.tornio(L, 'buccia', [[0, 0.008, s], [0.118, 0, s], [0.128, 0.008, B], [0.122, 0.02, C], [0.082, 0.038, C], [0.078, 0.052, s], [0.122, 0.071, C], [0.166, 0.1, C], [0.198, 0.138, C], [0.214, 0.184, C], [0.213, 0.242, C], [0.2125, 0.244, B], [0.211, 0.288, B], [0.215, 0.302, C], [0.236, 0.326, B], [0.233, 0.333, C], [0.212, 0.318, C], [0.198, 0.296, scuro(C, 0.9)], [0.19, 0.25, scuro(C, 0.7)]], n, 1, {
        forma: (g, a, b, j) => [a * (1 + (j > 5 && j < 10 ? [0.02, 0.035, 0.026, 0.008][j - 6] * Math.cos(g * 7) : 0)), b - (j === 10 || j === 11 ? 0.034 * Math.pow(bl(g, 0), 1.6) - 0.012 : 0)],
        tinge: (g, a, b, c, j) => (j > 5 && j < 9 ? scuro(c, 0.82 + 0.18 * bl(g, 0)) : c) });
      for (const e of [-1, 1]) for (const q of [0, 3.14159]) tuboL(L, 'buccia', Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = t * 3.14159, w = q + t * 15; return [e * (0.192 + 0.09 * Math.sin(a) + 0.0055 * Math.cos(w)), 0.238 + 0.0055 * Math.sin(w) + 0.02 * Math.sin(a), -0.062 * Math.cos(a)]; }), 0.0085, q ? misto(C, B, 0.55) : C, 12, 4);
      L.griglia('buccia', 20, 3, (u, v) => { const g = u * 6.28318, r = 0.2 * (1 - v); return [Math.sin(g) * r, 0.288 + 0.008 * Math.sin(g * 3 + v * 9) * v * (1 - v), Math.cos(g) * r]; }, (u, v) => scuro(0x86a83f, 0.82 + 0.2 * Math.sin(u * 19 + v * 8) * v + 0.12 * v), true);
      for (let i = 0; i < 11; i++) { const g = i * 2.4 + 0.5, r = 0.165 * Math.sqrt((i + 0.6) / 11.6), S1 = 0.0085 + 0.002 * caso2(i, 5); L.qui(Math.cos(g) * r, 0.289, Math.sin(g) * r, 0, () => STOVIGLIE.tornio(L, 'buccia', [[S1, -0.002], [S1 * 0.8, S1 * 0.55], [0, S1 * 0.95]].map(q => [...q, [0x7fae3a, 0x9cc254, 0x6d9a30][i % 3]]), 7, 1)); }
      for (let i = 0; i < 4; i++) { const g = i * 1.6 + 0.9 * caso2(i, 6), r = 0.05 + 0.08 * caso2(i, 7); L.add('tinta', 'box', [0xd9a35c, 0xc98a42, 0xe2b566][i % 3], [Math.cos(g) * r, 0.296, Math.sin(g) * r], [0.024, 0.014, 0.022], [0.15 * (caso2(i, 8) - 0.5), i * 1.3, 0.2 * (caso2(i, 9) - 0.5)]); }
      for (let i = 0; i < 4; i++) NATURA.foglia(L, [0.02 + 0.03 * Math.cos(i * 1.6), 0.293, -0.02 + 0.03 * Math.sin(i * 1.6)], i * 1.6, 0.03, 0.009, 0.25, 0x3f6b2c);
      tuboL(L, 'oro', [[0.06, 0.27, 0.06], [0.125, 0.318, 0.125], [0.185, 0.375, 0.185], [0.232, 0.41, 0.232], [0.252, 0.405, 0.252]], t => (t > 0.99 ? 0.001 : 0.0055 + 0.0035 * Math.pow(t, 3)), 0xdfe4ea, 14, 6);
    });
  },

  // ---- rami appesi ----
  gancio(L, x, y, z, alto, d) { tuboL(L, 'tinta', [[x, y, z + 0.006], [x, y - 0.012, z - 0.006], [x, y + 0.01, z - 0.012], [x, alto - 0.02, z], [x, alto + 0.02, z - d * 0.15], [x, alto + 0.038, z - d], [x, alto + 0.012, z - d * 1.85]], STOVIGLIE.punte(0.0048, 10), STOVIGLIE.FERRO, 10, 4); }, // esse di ferro a cavallo della sbarra
  padella(L, x, y, z, r, giro = 0, o = {}) { // rame battuto fuori, stagnata dentro, manico di ferro con i chiodi ribattuti; o.alto = altezza della sbarra sopra il centro
    const { alto = r + 0.36, fondo = 0.055, dietro = false, k = 0, d = 0.04 } = o, R = [STOVIGLIE.RAME, 0xb8643a, 0xd07c46][k % 3], T = STOVIGLIE.STAGNO, a = -fondo / 2, b = fondo / 2, cima = alto - 0.075;
    L.qui(x, y, z, giro + (dietro ? Math.PI : 0), () => {
      STOVIGLIE.gira(L, Math.PI / 2, () => STOVIGLIE.tornio(L, 'oro', [[0, a, R], [0.78 * r, a, scuro(R, 0.75)], [0.86 * r, a + 0.006, R], [0.965 * r, b - 0.006, R], [1.0 * r, b, scuro(R, 1.2)], [0.995 * r, b + 0.005, scuro(R, 1.2)], [0.945 * r, b, T], [0.85 * r, a + 0.014, scuro(T, 0.7)], [0.76 * r, a + 0.008, scuro(T, 0.85)], [0, a + 0.008, scuro(T, 0.75)]], 24, 1));
      STOVIGLIE.manico(L, 'tinta', [0.93 * r, cima], v => [v < 0.12 ? 0.024 : 0.0095 + 0.004 * v, 0.004, v < 0.3 ? -0.002 + v * 0.09 * (0.6 + 0.4 * v) : 0.018], STOVIGLIE.FERRO, 6);
      for (const e of [-1, 0, 1]) L.add('oro', 'ott', 0xd98a54, [Math.sin(e * 0.1) * r * 0.925, Math.cos(e * 0.1) * r * 0.925, b - 0.012], [0.0065, 0.0065, 0.0065]);
      STOVIGLIE.anello(L, 'tinta', 0, cima + 0.014, 0.018, 0.017, 0.0048, STOVIGLIE.FERRO, 9, 'z');
    });
    const e = dietro ? -1 : 1; STOVIGLIE.gancio(L, x + Math.sin(giro) * 0.018 * e, y + cima + 0.03, z + Math.cos(giro) * 0.018 * e, y + alto, d + Math.cos(giro) * 0.018 * e);
  },
  mestolo(L, x, y, z, alto, o = {}) { // coppa di rame e manico lungo che finisce a ricciolo sopra la sbarra
    const { r = 0.066, giu = 0.16, k = 0 } = o, R = k % 2 ? 0xb8643a : STOVIGLIE.RAME, T = STOVIGLIE.STAGNO, H = r * 0.95; L.qui(x, y, z, 0, () => { L.qui(0, -giu, 0, 0, () => STOVIGLIE.gira(L, Math.PI / 2 - 0.25, () => STOVIGLIE.tornio(L, 'oro', [[0, -H, scuro(R, 0.7)], [0.5 * r, -H * 0.88, R], [0.86 * r, -H * 0.5, R], [r, 0, scuro(R, 1.2)], [0.93 * r, 0.003, scuro(R, 1.15)], [0.8 * r, -H * 0.42, scuro(T, 0.8)], [0.45 * r, -H * 0.76, scuro(T, 0.65)], [0, -H * 0.86, scuro(T, 0.55)]], 18, 1))); STOVIGLIE.asta(L, r * 0.9 - giu, alto, -0.012); });
  },
  asta(L, y0, alto, z0) { STOVIGLIE.manico(L, 'tinta', [y0, alto - 0.05], v => [v < 0.13 ? 0.016 : 0.006 + 0.005 * v * v, 0.0035, z0 * (1 - liscia(0, 0.3, v))], STOVIGLIE.FERRO, 7); tuboL(L, 'tinta', [[0, alto - 0.055, 0], [0, alto - 0.01, 0.0], [0, alto + 0.028, -0.018], [0, alto + 0.03, -0.055], [0, alto + 0.005, -0.072]], STOVIGLIE.punte(0.0055, 10), STOVIGLIE.FERRO, 10, 5); },
  schiumarola(L, x, y, z, alto, o = {}) { // disco appena concavo, forato a cerchi
    const { r = 0.085, giu = 0.14, k = 0 } = o, R = k % 2 ? 0xd9a04e : STOVIGLIE.RAME; L.qui(x, y, z, 0, () => { L.qui(0, -giu, 0, 0, () => { STOVIGLIE.gira(L, Math.PI / 2, () => STOVIGLIE.tornio(L, 'oro', [[0, -0.014, scuro(R, 0.7)], [0.55 * r, -0.011, scuro(R, 0.8)], [r, 0, R], [r * 1.02, 0.004, scuro(R, 1.2)], [0.95 * r, 0.004, R], [0.55 * r, -0.005, R], [0, -0.008, scuro(R, 0.9)]], 22, 1)); for (const [n, q, h] of [[1, 0, 0.006], [6, 0.28, 0.0055], [11, 0.53, 0.0035], [16, 0.78, 0.0002]]) for (let i = 0; i < n; i++) { const a = (i + (n % 2) * 0.5) / n * 6.28318; L.add('tinta', 'ott', 0x1c1410, [Math.sin(a) * q * r, Math.cos(a) * q * r, -h], [0.0062, 0.0062, 0.003]); } }); STOVIGLIE.asta(L, r * 0.88 - giu, alto, -0.006); });
  },
  paiolo(L, x, y, z, r, alto) { // il paiolo di ghisa che sta sul fuoco: chiuso sotto, pieno di zuppa, con tre piedini; il manico e la catena lo tengono appeso a quota alto
    const F = 0x35312e, C = scuroHex(F, 0.6), D = scuroHex(F, 1.35), h = r * 1.15, Z = 0xa8642a, pezzi = [0xd9772a, 0xe3cf8e, 0x7d9a3e, 0xc9b27a];
    L.qui(x, y, z, 0, () => {
      if (L.fine) STOVIGLIE.tornio(L, 'tinta', [[0, 0, C], [0.5 * r, 0.03 * r, C], [0.86 * r, 0.26 * r, C], [r, 0.62 * r, F], [0.96 * r, 0.92 * r, F], [0.9 * r, 1.04 * r, F], [1.0 * r, 1.12 * r, D], [1.01 * r, 1.16 * r, D], [0.95 * r, 1.17 * r, D], [0.86 * r, 1.06 * r, F], [0.88 * r, 0.85 * r, C]], 28, 2);
      else { L.add('tinta', 'sfera', F, [0, 0.52 * r, 0], [r, 0.52 * r, r]); L.add('tinta', 'cil', F, [0, 0.95 * r, 0], [0.95 * r, 0.4 * r, 0.95 * r]); L.add('tinta', 'toro', D, [0, 1.15 * r, 0], [0.95 * r, r, 0.95 * r], [1.5708, 0, 0]); }
      const pelo = L.fine ? 0.9 * r : 1.16 * r; L.add('tinta', 'disco', Z, [0, pelo, 0], [0.9 * r, 1, 0.9 * r]); // la zuppa arriva quasi all'orlo: non si vede piu' cosa c'e' sotto
      for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 0.78 * r * Math.sqrt((i + 0.5) / 13), s = r * (0.055 + 0.03 * caso2(i, 5)); L.add('tinta', 'sfera', pezzi[i % 4], [Math.sin(a) * q, pelo + 0.004, Math.cos(a) * q], [s * 1.25, s * 0.55, s], [0, a, 0]); }
      for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; L.add('tinta', 'cono', C, [Math.sin(a) * 0.55 * r, 0.02 * r, Math.cos(a) * 0.55 * r], [0.08 * r, 0.3 * r, 0.08 * r], [Math.PI, 0, 0]); }
      const su = alto - y, cima = Math.min(su, h + 0.85 * r); for (const k of [-1, 1]) L.add('tinta', 'sfera', D, [k * 1.0 * r, 1.02 * r, 0], [0.07 * r, 0.11 * r, 0.09 * r]);
      const M = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [-Math.cos(a) * 1.02 * r, 1.02 * r + Math.sin(a) * (cima - 1.02 * r), 0]; }); if (L.fine) tuboL(L, 'tinta', M, 0.035 * r, D, 18, 6); else STOVIGLIE.bastoni(L, M, 0.035 * r, D);
      if (su > cima + 0.05) { const n = Math.max(1, Math.round((su - cima) / 0.075)), p = (su - cima) / n; for (let i = 0; i < n; i++) { const Y = cima + (i + 0.5) * p; if (L.fine) { const e = p * 0.62, w = 0.017, A1 = Array.from({ length: 9 }, (_, j) => { const a = j * 0.785398; return i % 2 ? [Math.sin(a) * w, Y + Math.cos(a) * e, 0] : [0, Y + Math.cos(a) * e, Math.sin(a) * w]; }); tuboL(L, 'tinta', A1, 0.0055, D, 10, 5); } else L.add('tinta', 'box', D, [0, Y, 0], [0.025, p * 0.9, 0.012]); } }
    });
  },
  bastoni(L, P, r, col) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); L.add('tinta', 'box', col, a.map((q, j) => (q + b[j]) / 2), [r * 1.8, r * 1.8, l * 1.04], [Math.atan2(-d[1], d[2]), Math.asin(d[0] / l), 0]); } },
  fuocoDaCampo(L, x, z) { // il fuoco della piazza: cerchio di sassi, brace, ciocchi a raggiera e il treppiede di pali che regge il paiolo
    L.qui(x, 0, z, 0, () => {
      L.add('tinta', 'disco', 0x2a2420, [0, 0.012, 0], [0.56, 1, 0.56]); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28318, s = 0.085 + 0.03 * caso2(i, 3); L.add('tinta', 'sfera', scuroHex(0x9a9184, 0.72 + 0.35 * caso2(i, 8)), [Math.sin(a) * 0.56, 0.05, Math.cos(a) * 0.56], [s * 1.35, s, s * 1.05], [0, a, 0]); }
      for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 0.32 * Math.sqrt((i + 0.5) / 40); L.add('luce', 'palla', [0xff5a1c, 0xd8380e, 0xb52a0a][i % 3], [Math.sin(a) * q, 0.025, Math.cos(a) * q], [0.034, 0.024, 0.03]); }
      for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.3, s = Math.sin(a), c = Math.cos(a), P = [[s * 0.5, 0.07, c * 0.5], [s * 0.27, 0.11, c * 0.27], [s * 0.05, 0.15, c * 0.05]]; if (L.fine) tuboL(L, 'tinta', P, STOVIGLIE.punte(0.046, 6), (u, v) => scuro(misto(0x6b4a30, 0x17110d, Math.min(1, v * 1.5)), 0.85 + 0.3 * caso2(Math.round(u * 8), i)), 6, 8); else STOVIGLIE.bastoni(L, P, 0.045, 0x4a3322); }
      if (L.fine) for (let i = 0; i < 5; i++) { const a = i * 1.2566; fiamma(L, Math.sin(a) * 0.17, 0.07, Math.cos(a) * 0.17, 0.42 + 0.1 * caso2(i, 2), 0.3); } else for (let i = 0; i < 3; i++) L.add('luce', 'cono', 0xff8a2c, [Math.sin(i * 2.1) * 0.15, 0.26, Math.cos(i * 2.1) * 0.15], [0.13, 0.36, 0.13]);
      for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 1.57, s = Math.sin(a), c = Math.cos(a), P = [[s * 0.86, 0, c * 0.86], [s * 0.4, 1.17, c * 0.4], [-s * 0.07, 2.36, -c * 0.07]]; if (L.fine) tuboL(L, 'legnoT', P, t => 0.036 - 0.01 * t, 0x8a6a48, 10, 8); else STOVIGLIE.bastoni(L, P, 0.034, 0x7d5b3a); }
      for (const Y of [2.13, 2.165, 2.2]) if (L.fine) STOVIGLIE.anello(L, 'tinta', 0, Y, 0, 0.066, 0.014, 0xc9b17c, 14); else L.add('tinta', 'cil', 0xc9b17c, [0, Y, 0], [0.075, 0.03, 0.075]); // la corda che lega i pali
      STOVIGLIE.paiolo(L, 0, 0.5, 0, 0.36, 2.14);
    });
  },
  calderone(L, x, y, z) { // paiolo grande della lavanderia, incastrato sul fornello, con l'orlo ribattuto e gli anelli
    const R = STOVIGLIE.RAME, n = 32, N = 0x3a2a22; L.qui(x, y, z, 0, () => {
      STOVIGLIE.tornio(L, 'oro', [[0, 0.004, N], [0.3, 0.004, N], [0.375, 0.05, N], [0.408, 0.14, scuro(R, 0.55)], [0.412, 0.26, scuro(R, 0.85)], [0.403, 0.3, R], [0.41, 0.306, scuro(R, 1.1)], [0.41, 0.33, scuro(R, 1.1)], [0.398, 0.337, scuro(R, 0.7)], [0.38, 0.45, R], [0.372, 0.53, scuro(R, 0.9)], [0.39, 0.585, R], [0.428, 0.618, scuro(R, 1.15)], [0.44, 0.632, scuro(R, 1.25)], [0.434, 0.645, scuro(R, 1.25)], [0.415, 0.638, R], [0.372, 0.59, scuro(R, 0.75)], [0.355, 0.53, scuro(R, 0.6)], [0.362, 0.44, scuro(R, 0.4)]], n, 1, { forma: (g, a, b, j) => [a * (1 + (j > 2 && j < 12 ? 0.004 * Math.sin(g * 11 + b * 40) : 0)), b] });
      L.add('acqua', 'disco', 0, [0, 0.52, 0], [0.362, 1, 0.362]); for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * 6.28318; L.qui(Math.sin(a) * 0.409, 0.318, Math.cos(a) * 0.409, a, () => STOVIGLIE.gira(L, Math.PI / 2, () => STOVIGLIE.tornio(L, 'oro', [[0.0095, -0.002, 0xd98a54], [0.007, 0.006, 0xd98a54], [0, 0.009, 0xe0935c]], 7, 1))); }
      for (const s of [-1, 1]) { L.add('tinta', 'box', STOVIGLIE.FERRO, [0, 0.5, s * 0.383], [0.17, 0.05, 0.014]); for (const e of [-1, 1]) L.add('tinta', 'box', STOVIGLIE.FERRO, [e * 0.062, 0.5, s * 0.4], [0.028, 0.036, 0.04]); tuboL(L, 'tinta', [[-0.062, 0.5, s * 0.412], [-0.082, 0.46, s * 0.435], [-0.06, 0.405, s * 0.443], [0, 0.39, s * 0.445], [0.06, 0.405, s * 0.443], [0.082, 0.46, s * 0.435], [0.062, 0.5, s * 0.412]], 0.0095, STOVIGLIE.FERRO, 18, 6); }
    });
  },

  // ---- candele ----
  candela(L, p, su, h, r, k) { // p: il piede; su: in piedi, altrimenti distesa verso +z
    const g3 = (a, b, c) => su ? [p[0] + a, p[1] + c, p[2] + b] : [p[0] + a, p[1] - b, p[2] + c]; L.griglia('tinta', 6, 4, (u, v) => { const g = u * 6.28318, j = Math.round(v * 4), q = r * [0, 1.04, 1, 0.94, 0][j], c = h * [0, 0, 0.5, 0.965, 1][j]; return g3(Math.sin(g) * q, Math.cos(g) * q, c); }, (u, v) => scuro([0xf4e3ba, 0xefdcae, 0xf8ecca][k % 3], 0.84 + 0.16 * v), true); tuboL(L, 'tinta', [g3(0, 0, h - 0.004), g3(0.001, 0.001, h + 0.01), g3(0.006, 0.003, h + 0.024)], 0.0018, 0xd8ccb0, 2, 3);
  },
  fascio(L, x, y, z, k) { // sei o sette candele legate con lo spago, in piedi o distese
    const su = k % 3 !== 2, r = 0.0135, h = 0.27 + 0.03 * caso2(k, 4); L.qui(x, y, z, (caso2(k, 2) - 0.5) * (su ? 2 : 0.35), () => {
      if (su) { for (let i = 0; i < 7; i++) { const a = i * 1.0472; STOVIGLIE.candela(L, [i < 6 ? Math.cos(a) * 0.0275 : 0, 0, i < 6 ? Math.sin(a) * 0.0275 : 0], true, h + 0.014 * caso2(k + 3, i), r, i + k); } for (const q of [0.38, 0.41]) STOVIGLIE.anello(L, 'tinta', 0, h * q, 0, 0.0425, 0.0026, 0x9a7440, 9); tuboL(L, 'tinta', [[0, h * 0.39, 0.043], [0.013, h * 0.39 - 0.02, 0.048], [0.008, h * 0.39 - 0.055, 0.046]], 0.0022, 0x9a7440, 4, 4); return; }
      const P = [[-0.041, 0], [-0.0137, 0], [0.0137, 0], [0.041, 0], [-0.0275, 1], [0, 1], [0.0275, 1], [-0.0137, 2], [0.0137, 2]]; P.forEach(([a, f], i) => STOVIGLIE.candela(L, [a, r + f * 0.0236, -h / 2 + 0.012 * (caso2(k, i + 20) - 0.5)], false, h, r, i + k));
      for (const q of [-0.05, 0.05]) tuboL(L, 'tinta', [[-0.057, 0.004, q], [-0.045, 0.034, q], [-0.017, 0.0765, q], [0.017, 0.0765, q], [0.045, 0.034, q], [0.057, 0.004, q]], 0.0026, 0x9a7440, 12, 5);
    });
  },

  // ---- cosa va su ogni mensola ----
  mensola(L, x, y, z, k) { // cucina: dodici posti, uno diverso dall'altro
    const T = STOVIGLIE, g = (caso2(k, 31) - 0.5) * 0.7, V1 = 0x4f7a3c, M = 0xb87a2c, pila = (n, r, f) => { for (let i = 0; i < n; i++) f(i, r * (1 - 0.012 * i), y + i); };
    if (k === 0) T.brocca(L, x, y, z, { h: 0.32, r: 0.098, ry: 0.35, col: V1 });
    if (k === 1) for (let i = 0; i < 5; i++) T.piatto(L, x + 0.004 * (caso2(i, 1) - 0.5), y + i * 0.0165, z, 0.13, { n: 18, sotto: i < 4, ry: i * 0.35, col: i % 3 ? T.SMALTO : 0xe6dcc0 });
    if (k === 2) T.albarello(L, x, y, z, { h: 0.28, r: 0.082, ry: g, k });
    if (k === 3) for (const [a, b, c] of [[-0.055, 0.03, 0x8a5a34], [0.07, -0.04, T.GRES]]) T.boccale(L, x + a, y, z + b, { h: 0.145, r: 0.045, ry: 0.5 + a * 9, mat: 'buccia', col: c, coperchio: false });
    if (k === 4) for (let i = 0; i < 4; i++) T.scodella(L, x + 0.006 * (caso2(i, 2) - 0.5), y + i * 0.032, z, 0.108, { sotto: i < 3, col: [T.COCCIO, 0xc27a48, 0xa85a34][i % 3], orlo: 0xe6d6ae, dentro: 0xd9b25c });
    if (k === 5) T.brocca(L, x, y, z, { h: 0.27, r: 0.105, ry: 2.7, col: M, creta: 0xc27a50 });
    if (k === 6) T.albarello(L, x, y, z, { h: 0.31, r: 0.078, ry: g, segno: 0x3f7a4a, k });
    if (k === 7) T.brocca(L, x, y, z, { h: 0.33, r: 0.1, ry: 0.2, col: 0xe9e2cc, creta: 0xe0d2b0 });
    if (k === 8) for (let i = 0; i < 3; i++) T.scodella(L, x, y + i * 0.036, z, 0.118 - 0.004 * i, { sotto: i < 2, orlo: T.BLU, col: T.SMALTO });
    if (k === 9) T.coccio(L, x, y, z, { h: 0.27, r: 0.1, ry: g, k });
    if (k === 10) { T.piatto(L, x, y + 0.129, z - 0.05, 0.13, { incl: -1.33, fregio: true }); T.boccale(L, x + 0.02, y, z + 0.045, { h: 0.2, r: 0.055, ry: 2.6, mat: 'buccia', col: 0x3f5f8c, coperchio: false }); }
    if (k === 11) T.orcio(L, x, y, z, { h: 0.31, r: 0.1, ry: g, k, col: M });
  },
  banco(L, x, y, z, k) { // locanda: brocche, boccali di peltro, vino
    const T = STOVIGLIE, P = T.PELTRO, vino = 0x5a1420;
    if (k === 0) T.brocca(L, x, y, z, { n: 22, h: 0.33, r: 0.115, ry: 2.2, col: 0xa8672c, liquido: 0xc98a2c });
    if (k === 1) { T.boccale(L, x - 0.06, y, z - 0.07, { h: 0.2, r: 0.054, ry: 2.4 }); T.boccale(L, x + 0.05, y, z + 0.06, { h: 0.225, r: 0.058, ry: 1.2 }); T.boccale(L, x - 0.11, y, z + 0.08, { h: 0.12, r: 0.042, ry: 2, coperchio: false, liquido: 0xb87a2c }); }
    if (k === 2) { T.bottiglia(L, x + 0.05, y, z - 0.06, { h: 0.3, r: 0.085 }); T.bottiglia(L, x + 0.03, y, z + 0.12, { h: 0.27, r: 0.078, col: 0x2c2a18 }); T.boccale(L, x - 0.11, y, z + 0.02, { h: 0.1, r: 0.038, ry: 1.6, coperchio: false, liquido: vino }); }
    if (k === 3) { T.brocca(L, x, y, z - 0.03, { n: 22, h: 0.3, r: 0.105, ry: 4.5, col: 0x55743a }); T.scodella(L, x - 0.1, y, z + 0.13, 0.07, { col: 0xb5653a, dentro: 0xd9b25c }); }
    if (k === 4) { T.boccale(L, x + 0.04, y, z - 0.08, { h: 0.24, r: 0.062, ry: 2.9 }); T.boccale(L, x - 0.08, y, z + 0.01, { h: 0.125, r: 0.044, ry: 1.9, coperchio: false, liquido: 0xb87a2c }); T.boccale(L, x + 0.05, y, z + 0.1, { h: 0.125, r: 0.044, ry: 0.6, coperchio: false, col: scuroHex(P, 0.9) }); }
    if (k === 5) { T.brocca(L, x, y, z, { n: 22, h: 0.34, r: 0.105, ry: 1.9, col: 0x6b2a22, creta: 0x9a5232, liquido: vino }); T.boccale(L, x - 0.12, y, z - 0.13, { h: 0.1, r: 0.038, ry: 3.6, coperchio: false, liquido: vino }); }
  },
  scaffale(L, x, y, z, i, su) { // dispensa: bottiglie tappate, orci d'olio, conserve sigillate
    const T = STOVIGLIE, k = i + (su ? 9 : 0), g = (caso2(k, 33) - 0.5) * 0.8; if (su && i % 2) return; // qui passano le forme di cacio
    if (k % 3 === 0) for (const [a, b, c] of [[-0.1, 0.05, 0], [0.058, -0.02, 1], [-0.028, -0.16, 2]]) T.bottiglia(L, x + a, y, z + b, { h: 0.28 + 0.04 * caso2(k, c), r: 0.07 + 0.008 * caso2(k, c + 5), ry: c * 2 + k, col: [0x26321c, 0x33301a, 0x1f2c20][(c + k) % 3], n: 14, cera: caso2(k, c + 9) > 0.6 ? 0x7a1f1c : 0 });
    if (k % 3 === 1) T.orcio(L, x, y, z, { h: 0.37 + 0.03 * caso2(k, 3), r: 0.112 + 0.01 * caso2(k, 4), ry: g, k, col: [0x6d7a2c, 0xa8742c, 0x4c6b34][k % 7 % 3] });
    if (k % 3 === 2) T.coccio(L, x, y, z, { h: 0.27 + 0.05 * caso2(k, 3), r: 0.112 + 0.012 * caso2(k, 4), ry: g, k, col: [STOVIGLIE.GRES, 0xb09a7c, 0x8f7a60][k % 5 % 3] });
  },
  // ---- quali cose semplici lasciano il posto ----
  vicino: (a, b, e = 0.012) => Math.abs(a - b) < e,
  cucina(L, mat, geo, col, p, s) {
    const T = STOVIGLIE, V0 = T.vicino;
    if (mat === 'tinta' && geo === 'vaso' && V0(s[0], 0.28) && V0(p[2], 41.4) && p[0] > 44.5 && p[0] < 47.2) { T.mensola(L, p[0], p[1], p[2], Math.round((p[0] - 44.9) / 0.38) + (p[1] > 1.8 ? 6 : 0)); return true; }
    if (mat === 'tinta' && geo === 'vaso' && col === 0xf3efe4 && V0(p[0], 51) && V0(p[2], 35.6)) { T.zuppiera(L, ...p); return true; }
    if (mat === 'tinta' && geo === 'disco' && col === 0x7da843 && V0(p[0], 51) && V0(p[2], 35.6)) return true;
    if (V0(p[0], 57.5) && p[2] > 27.5 && p[2] < 30.8) {
      if (mat === 'tinta' && geo === 'box' && col === 0x33312f && V0(p[1], 2.86) && V0(s[1], 0.3)) return true;
      if (mat === 'oro' && geo === 'sfera' && col === 0xc8703a && V0(p[1], 2.6)) { const i = Math.round((p[2] - 27.6) / 0.38), su = 3.02; L.qui(p[0], 0, p[2], -Math.PI / 2, () => { const y = p[1]; if (i === 1 || i === 5) T.mestolo(L, 0, y, 0, su - y, { k: i, r: i === 1 ? 0.07 : 0.056, giu: i === 1 ? 0.18 : 0.1 }); else if (i % 2) T.schiumarola(L, 0, y, 0, su - y, { k: i >> 1, r: i === 3 ? 0.095 : 0.082, giu: i === 3 ? 0.15 : 0.08 }); else { const r = [0.17, 0.205, 0.15, 0.19, 0.165][i / 2], y1 = y - 0.03 - 0.07 * caso2(i, 3); T.padella(L, 0, y1, 0, r, 0.12 * (caso2(i, 4) - 0.5), { alto: su - y1, fondo: i === 4 ? 0.11 : 0.06, dietro: i % 4 === 0, k: i / 2 }); } });
        if (!i) { tuboL(L, 'tinta', [[57.54, su, 27.36], [57.54, su, 29.1], [57.54, su, 30.84]], 0.011, T.FERRO, 3, 8); for (const z of [27.36, 30.84]) L.add('tinta', 'palla', T.FERRO, [57.54, su, z], [0.019, 0.019, 0.019]); for (const z of [27.42, 29.13, 30.78]) { tuboL(L, 'tinta', [[57.54, su - 0.008, z], [57.62, su - 0.03, z], [57.76, su - 0.03, z], [57.87, su - 0.1, z]], 0.0095, T.FERRO, 7, 6); L.add('tinta', 'box', T.FERRO, [57.852, su - 0.08, z], [0.014, 0.15, 0.05]); } } return true; }
    }
    if (V0(p[2], 40.66, 0.02) && V0(p[1], 2.725) && p[0] > 48.9 && p[0] < 53.1) { // i piatti in piedi sulla cappa
      if (geo === 'toro') return true; if (geo === 'cil' && V0(s[0], 0.155)) { const i = Math.round((p[0] - 49) / 0.66), m = i % 3 === 1, r = 0.15 + 0.012 * caso2(i, 5), y0 = 2.563; T.piatto(L, p[0], y0 + r * 0.971 + 0.004, p[2], r, { incl: -1.33, ry: 0.08 * (caso2(i, 6) - 0.5), n: 32, ...(m ? { fregio: true } : { mat: 'oro' }) });
        if (!i) { L.add('tinta', 'box', 0x6b4323, [50.98, y0 + 0.21, 40.69], [4.36, 0.022, 0.018]); for (let j = 0; j < 4; j++) L.add('tinta', 'box', 0x6b4323, [48.99 + j * 1.327, y0 + 0.11, 40.708], [0.022, 0.225, 0.018]); } return true; } }
    return false;
  },
  locanda(L, mat, geo, col, p, s) { if (mat !== 'tinta' || geo !== 'vaso' || !STOVIGLIE.vicino(p[0], 206.4) || !STOVIGLIE.vicino(p[1], 1.16) || !STOVIGLIE.vicino(s[1], 0.36)) return false; STOVIGLIE.banco(L, ...p, Math.round((p[2] - 71.4) / 0.75)); return true; },
  dispensa(L, mat, geo, col, p, s) {
    if (mat !== 'tinta' || !STOVIGLIE.vicino(p[2], 26.8) || p[0] < 68.1 || p[0] > 71.9) return false; const i = Math.round((p[0] - 68.2) / 0.44);
    if (geo === 'vaso' && STOVIGLIE.vicino(s[1], 0.42)) { STOVIGLIE.scaffale(L, p[0], p[1], p[2], i, p[1] > 2); return true; }
    if (geo === 'asta' && col === 0xfff3d8 && STOVIGLIE.vicino(p[1], 1)) { STOVIGLIE.fascio(L, p[0], 0.838, p[2] + 0.12 * (caso2(i, 8) - 0.3), i); return true; } return false;
  },
  lavanderia(L, mat, geo, col, p) { if (mat !== 'oro' || geo !== 'vaso' || col !== 0xc8703a || !STOVIGLIE.vicino(p[0], 91.2) || !STOVIGLIE.vicino(p[2], 27.4)) return false; STOVIGLIE.calderone(L, ...p); return true; }
};
for (const id of ['cucina', 'locanda', 'dispensa', 'lavanderia']) rifai(id, STOVIGLIE[id]);
COSE.padella = (L, x, y, z, r, giro) => STOVIGLIE.padella(L, x, y, z, r, giro, { k: Math.abs(Math.round(x * 7)), fondo: r > 0.18 ? 0.05 : 0.065, d: Math.abs(z - 35.6) < 0.1 ? z - 35.6 : 0.04, alto: r + 0.36, dietro: Math.abs(z - 35.6) < 0.1 && z < 35.6 });
