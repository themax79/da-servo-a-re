// LAMPADARI: cristallo nei saloni, legno e ferro nelle stanze di servizio.
// Va caricato dopo borgo.js e capitolo1.js (veste anche le loro stanze) e prima di gioco.js.
const LAMPADARI = {
  FERRO: 0x34302d, SEGO: 0xeadcb2, CORDA: 0xa08a5e, LEGNO: 0x50351d,
  // ---- gemme: pochi triangoli, vertici in comune; le facce piane le fa il materiale ----
  convesso(P, F) { // le facce guardano sempre in fuori
    const c = [0, 1, 2].map(i => P.reduce((a, p) => a + p[i], 0) / P.length), o = { p: [], n: [], u: [], ix: [] };
    for (const p of P) { const d = V(p[0] - c[0], p[1] - c[1], p[2] - c[2]).normalize(); o.p.push(...p); o.n.push(d.x, d.y, d.z); o.u.push(0, 0); }
    for (const [a, b, d] of F) { const A1 = V(...P[a]), n = V(...P[b]).sub(A1).cross(V(...P[d]).sub(A1)); o.ix.push(...(n.dot(A1.sub(V(...c))) > 0 ? [a, b, d] : [a, d, b])); }
    return o;
  },
  giri(R, n, sfasa = 0) { // solido a strati: [raggio, altezza]; raggio 0 = punta
    const P = [], F = [], S1 = R.map(([r, y], j) => { const i0 = P.length, m = r ? n : 1; for (let i = 0; i < m; i++) { const a = (i + (j % 2) * sfasa) / n * 6.28318; P.push([Math.sin(a) * r, y, Math.cos(a) * r]); } return [i0, m]; });
    for (let j = 0; j + 1 < S1.length; j++) { const [a, m] = S1[j], [b, q] = S1[j + 1]; for (let i = 0; i < n; i++) { const k = (i + 1) % n; if (q > 1) F.push([a + (m > 1 ? i : 0), b + i, b + k]); if (m > 1) F.push([a + i, a + k, b + (q > 1 ? k : 0)]); } }
    return LAMPADARI.convesso(P, F);
  },
  forme: null,
  gemma(L, tipo, p, s, r) {
    const M = LAMPADARI, G = M.forme || (M.forme = {
      oliva: M.giri([[0, 0.5], [0.5, 0], [0, -0.5]], 4), goccia: M.giri([[0, 0], [0.5, -0.68], [0, -1]], 4), pera: M.giri([[0, 0], [0.5, -0.7], [0, -1]], 6),
      mandorla: M.convesso([[0, 0, 0], [0.34, -0.26, 0], [0.5, -0.6, 0], [0, -1, 0], [-0.5, -0.6, 0], [-0.34, -0.26, 0], [0, -0.56, 0.5], [0, -0.56, -0.5]], [0, 1, 2, 3, 4, 5].flatMap(i => [[i, (i + 1) % 6, 6], [i, (i + 1) % 6, 7]])),
      guglia: M.giri([[0.5, 0], [0.2, 0.86], [0, 1]], 4), piatto: M.giri([[0, -0.45], [1, 0], [0, 0.1]], 8), sfera: M.giri([[0, 1], [0.6, 0.8], [0.97, 0.25], [0.87, -0.5], [0, -1]], 8, 0.5) });
    L.forma(L._b('cristallo'), G[tipo], 0xffffff, p, s, r || [0, 0, 0]);
  },
  // una fila di perle che si toccano lungo la curva f(t) = [raggio, altezza], nel piano x = 0
  filo(L, f, n, grossa) {
    const N = 40, Q = Array.from({ length: N + 1 }, (_, i) => f(i / N)), l = [0]; for (let i = 1; i <= N; i++) l.push(l[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    const W = Array.from({ length: n }, (_, i) => grossa((i + 0.5) / n)), tot = W.reduce((a, b) => a + b, 0), a = d => { let i = 1; while (i < N && l[i] < d) i++; const k = (d - l[i - 1]) / (l[i] - l[i - 1] || 1); return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * k, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * k]; };
    let d = 0; for (const w of W) { const e = w / tot * l[N], A1 = a(d), B = a(d + e), h = Math.hypot(B[0] - A1[0], B[1] - A1[1]); LAMPADARI.gemma(L, 'oliva', [0, (A1[1] + B[1]) / 2, (A1[0] + B[0]) / 2], [e * 0.62, h * 1.06, e * 0.62], [Math.atan2(B[0] - A1[0], B[1] - A1[1]), 0, 0]); d += e; }
  },
  // ---- ferri, corde, catene ----
  anello(L, mat, p, r, h, filo, col, ry = 0, n = 10, k = 5, e = 1) { // e < 1: quasi rettangolare, come una corda stretta attorno a una trave
    const Q = v => { const a = v * 6.28318, c = Math.sin(a), d = Math.cos(a); return [Math.sign(c) * Math.pow(Math.abs(c), e) * r, Math.sign(d) * Math.pow(Math.abs(d), e) * h, c / r, d / h]; };
    L.qui(p[0], p[1], p[2], ry, () => L.griglia(mat, k, n, (u, v) => { const [x, y, nx, ny] = Q(v % 1), l = Math.hypot(nx, ny), b = u * 6.28318, m = Math.cos(b) * filo; return [x + nx / l * m, y + ny / l * m, Math.sin(b) * filo]; }, col, true));
  },
  lungo(L, a, b, f) { // f lavora fra l'origine e [0, d, 0]; il pezzo va da a a b
    const A1 = V(...a), d = V(...b).sub(A1), l = d.length(), prima = L.base.clone(); L.base.multiply(new THREE.Matrix4().compose(A1, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); f(l); L.base.copy(prima);
  },
  catena(L, a, b, passo = 0.075, filo = 0.0045, col = LAMPADARI.FERRO, mat = 'tinta') { LAMPADARI.lungo(L, a, b, l => { const n = Math.max(1, Math.round(l / passo)), p = l / n; for (let i = 0; i < n; i++) LAMPADARI.anello(L, mat, [0, (i + 0.5) * p, 0], p * 0.27, p * 0.5 + filo * 1.1, filo, col, i % 2 * 1.5708, 8, 4); }); },
  corda(L, a, b, r = 0.009) { LAMPADARI.lungo(L, a, b, l => { const n = Math.max(4, Math.round(l * 34)); L.griglia('tinta', 9, n, (u, v) => { const g = u * 6.28318, k = r * (0.84 + 0.2 * Math.abs(Math.cos(1.5 * (g - v * l * 60)))); return [Math.sin(g) * k, v * l, Math.cos(g) * k]; }, (u, v) => scuro(LAMPADARI.CORDA, 0.62 + 0.42 * Math.abs(Math.cos(1.5 * (u * 6.28318 - v * l * 60)))), true); }); },
  tirante(L, y0, y1) { // bacchette di ferro agganciate una all'altra, fino al gancio nel soffitto
    const F = LAMPADARI.FERRO, n = Math.max(1, Math.round((y1 - y0) / 0.8)), p = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = y0 + i * p, q = i % 2 * 1.5708; tuboL(L, 'tinta', [[0, a + 0.045, 0], [0.0015, a + p / 2, 0], [0, a + p - 0.045, 0]], 0.0095, scuro(F, 0.95 + 0.1 * (i % 2)), 3, 6); for (const [y, g] of [[a + 0.022, q], [a + p - 0.022, q + 1.5708]]) LAMPADARI.anello(L, 'tinta', [0, y, 0], 0.02, 0.029, 0.0065, F, g, 9, 5); }
  },
  gancio(L, y) { const F = LAMPADARI.FERRO; CIBI.tornio(L, 'tinta', [[0, -0.03], [0.012, -0.026], [0.016, -0.014], [0.046, -0.009], [0.05, 0]], 10, F, { p: [0, y, 0] }); LAMPADARI.anello(L, 'tinta', [0, y - 0.04, 0], 0.018, 0.022, 0.006, F, 0, 9, 5); },
  // una candela di sego sul suo spuntone: piattello di ferro, cera colata, goccia che pende
  sego(L, x, y, z, h, k) {
    const M = LAMPADARI, r = 0.0165, c = (a, b) => caso2(a + k * 13, b + Math.round(x * 10 + z * 17)), T = i => c(i, 5) * 6.28;
    CIBI.tornio(L, 'tinta', [[0.012, -0.028], [0.017, -0.004], [0.042, 0.004], [0.052, 0.016], [0.049, 0.017], [0.038, 0.008], [0, 0.008]], 9, (g, i) => scuro(M.FERRO, i > 3 ? 0.85 : 1.05), { p: [x, y, z] });
    CIBI.tornio(L, 'tinta', [[0.041, 0.0095], [0.036, 0.014], [0.023, 0.02], [r * 1.12, 0.045], [r * 1.08, h * 0.45], [r * 1.02, h * 0.74], [r, h], [0, h - 0.003]], 9, (g, i) => scuro(misto(M.SEGO, 0xc9b27a, i < 3 ? 0.45 : 0), 0.94 + 0.08 * c(i, Math.round(g * 3))), { p: [x, y, z], onda: (g, i) => (i > 6 ? 1 : 1 + (i < 3 ? 0.16 : 0.3 - i * 0.02) * Math.pow(Math.max(0, Math.cos((g - T(1)) * (1 + k % 2))), 4) + 0.18 * Math.pow(Math.max(0, Math.cos(g - T(2))), 8)) });
    for (let i = 0; i < 2; i++) { const g = T(3 + i), l = 0.01 + 0.018 * c(i, 9), q = 0.05; CIBI.tornio(L, 'tinta', [[0, -l], [0.0042, -l + 0.004], [0.003, -l * 0.4], [0.0046, 0.004], [0, 0.009]], 4, scuro(M.SEGO, 0.92), { p: [x + Math.sin(g) * q, y + 0.013, z + Math.cos(g) * q] }); }
    L.add('luce', 'asta', 0xfff3d8, [x, y + h - 0.006, z], [r * 0.93, 0.016, r * 0.93]); L.add('luce', 'ott', 0xffc95a, [x, y + h + 0.042, z], [0.016, 0.042, 0.016]);
  },
  cerchio(L, mat, ri, ro, y0, y1, n, col) { for (const P of [[[ri, y0], [ro, y0]], [[ro, y0], [ro, y1]], [[ro, y1], [ri, y1]], [[ri, y1], [ri, y0]]]) CIBI.tornio(L, mat, P, n, col); } // anello a sezione quadrata, spigoli vivi
};

// ---- cristallo: la gabbia di perle nasconde quasi tutta la doratura ----
FINI.lampadario = function (L, x, y, z, s, su) {
  const M = LAMPADARI, G = M.gemma, ricco = s >= 1.45, nb = ricco ? 12 : 8, na = ricco ? 6 : 4, nf = nb * 2, giro = 6.28318, R = 0.47, rifai1 = L.rifai; L.rifai = null;
  const q = (r, h) => [0, h * s, r * s], g = (t, p, d, r) => G(L, t, p.map(v => v * s), d.map(v => v * s), r), settore = (n, k, f) => { for (let i = 0; i < n; i++) L.qui(0, 0, 0, (i + k) * giro / n, () => f(i)); }, tornio = (mat, P, n, col) => CIBI.tornio(L, mat, P.map(p => p.map(v => v * s)), n, col);
  L.qui(x, y, z, 0, () => {
    L.segna(L.lumi, [0, 0.2 * s, 0]);
    // sospensione: anello, catena, nappa e fodera di velluto arricciata fino al soffitto
    const y0 = 0.98 * s, y1 = y0 + 0.17 * s, y2 = su + 0.4 * s + 0.3, sp = y2 - y1, ng = Math.max(2, Math.round(sp / 0.7)); M.catena(L, [0, y0 - 0.01 * s, 0], [0, y1 + 0.02, 0], 0.062 * s, 0.0055 * s, OROC, 'oro');
    if (sp > 0.05) { L.griglia('tinta', 7, ng * 4, (u, v) => { const a = u * giro, k = (0.019 + 0.017 * Math.pow(Math.abs(Math.sin(v * ng * Math.PI)), 0.7)) * s; return [Math.sin(a) * k, y1 + 0.05 * s + v * (sp - 0.05 * s), Math.cos(a) * k]; }, (u, v) => scuro(0x8d1f2a, 0.62 + 0.4 * Math.abs(Math.sin(v * ng * Math.PI))), true);
      tornio('oro', [[0, y1 / s - 0.03], [0.04, y1 / s - 0.045], [0.028, y1 / s + 0.02], [0.036, y1 / s + 0.035], [0.02, y1 / s + 0.06]], 8, (a, i) => scuro(OROC, i < 2 ? 0.8 : 1.05)); }
    // fusto di vetro tornito e corona
    tornio('cristallo', [[0.02, -0.5], [0.075, -0.4], [0.05, -0.28], [0.1, -0.16], [0.045, 0.02], [0.085, 0.16], [0.035, 0.32], [0.06, 0.5], [0.03, 0.7], [0.05, 0.84]], ricco ? 8 : 6, 0xffffff);
    tornio('oro', [[0, 0.85], [0.128, 0.85], [0.135, 0.875], [0.122, 0.89], [0.05, 0.915], [0.03, 0.94], [0.022, 0.985]], ricco ? 14 : 10, OROC);
    settore(8, 0.5, () => { g('mandorla', [0, 1.0, 0.185], [0.062, 0.14, 0.02], [0.42, 0, 0]); g('goccia', [0, 0.855, 0.132], [0.022, 0.07, 0.022]); });
    // cerchio dei bracci, sottile
    tornio('oro', [[R - 0.007, 0.05], [R + 0.007, 0.05], [R + 0.01, 0.07], [R - 0.005, 0.077], [R - 0.007, 0.05]], nf, OROC);
    // gabbia: dalla corona al cerchio, poi il cesto
    const sopra = t => [0.128 + (R - 0.128) * Math.pow(t, 1.75), 0.855 - 0.77 * (1 - Math.pow(1 - t, 1.2))], sotto = t => { const a = t * 1.42; return [R * Math.cos(a), 0.05 - 0.6 * Math.sin(a)]; };
    settore(nf, 0.5, i => { const f = i % 2; L.qui(0, 0, 0, 0, () => { M.filo(L, t => sopra(t).map(v => v * s), ricco ? 12 : 9, t => 0.7 + 0.9 * t); M.filo(L, t => sotto(t).map(v => v * s), ricco ? 10 : 7, t => 1.25 - 0.55 * t); }); g(f ? 'pera' : 'mandorla', [0, 0.045, R + 0.012], f ? [0.036, 0.11, 0.036] : [0.062, 0.145, 0.028]); if (ricco) { const [r, h] = sotto(0.42); g('mandorla', [0, h, r + 0.012], [0.042, 0.1, 0.02]); } });
    settore(ricco ? 12 : 8, 0, () => { const [r, h] = sotto(0.68); g('mandorla', [0, h - 0.005, r + 0.02], [0.075, 0.17, 0.034]); }); settore(6, 0.5, () => g('pera', [0, -0.53, 0.075], [0.036, 0.11, 0.036]));
    // in fondo la coppetta dorata, la sfera sfaccettata e l'ultima goccia
    tornio('oro', [[0, -0.575], [0.09, -0.555], [0.1, -0.535], [0.02, -0.52]], 9, OROC); g('sfera', [0, -0.655, 0], [0.083, 0.083, 0.083]); g('pera', [0, -0.73, 0], [0.04, 0.1, 0.04]);
    // un braccio: vetro sfaccettato, bocciolo d'ottone, piattello con le gocce, candela
    const braccio = (P, r, h, k) => {
      tuboL(L, 'cristallo', P.map(p => q(...p)), t => (0.0165 - 0.006 * t) * k * s, 0xffffff, ricco ? 8 : 6, 4); L.qui(0, 0, r * s, 0, () => { const c = t => t.map(p => [p[0] * k, p[1]]); g('piatto', [0, h + 0.012, 0], [0.072 * k, 0.06, 0.072 * k]); tornio('oro', c([[0.014, h + 0.01], [0.031, h + 0.034], [0.026, h + 0.062], [0.014, h + 0.066]]), 6, OROC);
        for (let i = 0, e = ricco ? 6 : 5; i < e; i++) L.qui(0, 0, 0, i * giro / e, () => g('goccia', [0, h + 0.012, 0.064 * k], [0.02, i % 2 ? 0.075 : 0.058, 0.02])); g('mandorla', [0, h - 0.02, 0], [0.036, 0.1, 0.03]); });
      L.add('luce', 'asta', 0xfff3d8, q(r, h + 0.135), [0.0165 * s, 0.16 * s, 0.0165 * s]); L.add('luce', 'ott', 0xffc95a, q(r, h + 0.265), [0.02 * s, 0.052 * s, 0.02 * s]); };
    settore(nb, 0, () => braccio([[0.06, -0.17], [0.2, -0.235], [0.38, -0.2], [0.52, -0.1], [0.625, -0.075], [0.65, 0.03]], 0.65, 0.04, 1));
    settore(na, 0.25 * nb / na, () => braccio([[0.03, 0.3], [0.13, 0.215], [0.26, 0.22], [0.335, 0.26], [0.35, 0.35]], 0.35, 0.36, 0.9));
    // guglie di cristallo sul cerchio, fra un braccio e l'altro
    settore(nb, 0.5, () => { g('oliva', [0, 0.106, R], [0.064, 0.064, 0.064]); g('guglia', [0, 0.106, R], [0.04, 0.26, 0.04]); });
  }); L.rifai = rifai1;
};

// ---- luoghi poveri: 'ruota', 'croce', 'lanterna', 'olio'. y = altezza del corpo, su = distanza fino al soffitto ----
A.lampadarioPovero = function (L, x, y, z, tipo = 'croce', su = 1) {
  const M = LAMPADARI, F = M.FERRO, W = M.LEGNO, giro = 6.28318;
  if (!L.fine) { // da lontano bastano la sagoma e le fiamme
    L.qui(x, y, z, 0, () => {
      const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), lume = (r, h, a) => { const c = Math.sin(a) * r, d = Math.cos(a) * r; L.add('luce', 'asta', 0xfff3d8, [c, h + 0.05, d], [0.018, 0.1, 0.018]); L.add('luce', 'ott', 0xffc95a, [c, h + 0.14, d], [0.018, 0.045, 0.018]); }, da = { ruota: 0.72, croce: 0.55, lanterna: 0.3, olio: 0.25 }[tipo]; B(F, [0, (su + da) / 2, 0], [0.02, su - da, 0.02]);
      if (tipo === 'ruota') { L.add('tinta', 'toro', W, [0, 0, 0], [0.52, 0.8, 0.52]); for (let i = 0; i < 3; i++) { const a = i * giro / 3; B(W, [0, 0, 0], [0.05, 0.04, 1.02], [0, a, 0]); L.qui(0, 0, 0, a, () => B(F, [0, 0.36, 0.25], [0.012, 0.88, 0.012], [-0.605, 0, 0])); } for (let i = 0; i < 6; i++) lume(0.52, 0.04, (i + 0.5) * giro / 6); }
      else if (tipo === 'croce') { B(W, [0, 0, 0], [1.24, 0.07, 0.08]); B(W, [0, -0.012, 0], [0.08, 0.058, 1.24]); for (let i = 0; i < 4; i++) { L.qui(0, 0, 0, i * giro / 4, () => B(M.CORDA, [0, 0.29, 0.2], [0.016, 0.66, 0.016], [-0.63, 0, 0])); lume(0.55, 0.05, i * giro / 4); } }
      else if (tipo === 'lanterna') { for (const h of [-0.17, 0.13]) B(F, [0, h, 0], [0.23, 0.02, 0.23]); for (const a of [-0.1, 0.1]) for (const b of [-0.1, 0.1]) B(F, [a, -0.02, b], [0.014, 0.3, 0.014]); L.add('tinta', 'cono', F, [0, 0.2, 0], [0.15, 0.14, 0.15]); lume(0, -0.15, 0); }
      else { L.add('tinta', 'palla', F, [0, 0, 0.02], [0.06, 0.02, 0.09]); L.add('luce', 'ott', 0xffc95a, [0, 0.05, 0.11], [0.014, 0.035, 0.014]); B(F, [0, 0.12, -0.06], [0.014, 0.26, 0.014]); }
    }); return;
  }
  const rifai1 = L.rifai; L.rifai = null;
  const tono = (g, i) => scuro(W, 0.82 + 0.3 * caso2(Math.floor((g + 0.01) / giro * 6), 3) + 0.08 * caso2(Math.round(g * 6), i)), B = (mat, c, p, s, r) => L.add(mat, 'box', c, p, s, r);
  L.qui(x, y, z, 0.35 + caso2(Math.round(x * 3), Math.round(z * 3)) * 0.6, () => {
    M.gancio(L, su);
    if (tipo === 'ruota') { // una vecchia ruota di carro: quarti, razze, mozzo e cerchione di ferro
      const R = 0.56; L.segna(L.lumi, [0, 0.2, 0]); M.cerchio(L, 'legnoT', R - 0.085, R, -0.034, 0.034, 36, tono); M.cerchio(L, 'tinta', R - 0.004, R + 0.007, -0.028, 0.028, 36, g => scuro(F, 0.9 + 0.2 * caso2(Math.round(g * 5), 8)));
      CIBI.tornio(L, 'legnoT', [[0, -0.1], [0.05, -0.1], [0.062, -0.085], [0.066, -0.05], [0.088, -0.035], [0.088, 0.035], [0.066, 0.05], [0.062, 0.085], [0.05, 0.1], [0, 0.1]], 14, tono); for (const h of [-0.07, 0.07]) M.cerchio(L, 'tinta', 0.055, 0.07, h - 0.009, h + 0.009, 12, F);
      for (let i = 0; i < 6; i++) L.qui(0, 0, 0, i * giro / 6, () => { B('legnoT', scuroHex(W, 0.85 + 0.3 * caso2(i, 4)), [0, 0, 0.28], [0.042, 0.036, 0.42]); L.add('tinta', 'palla', scuro(F, 1.3), [0, 0, R + 0.007], [0.009, 0.009, 0.005]); if (i % 2) return; // tre occhielli e tre catene
        L.add('tinta', 'box', F, [0, 0.038, R - 0.042], [0.05, 0.008, 0.07]); M.anello(L, 'tinta', [0, 0.062, R - 0.042], 0.018, 0.024, 0.0055, F, 0, 9, 5); M.catena(L, [0, 0.072, R - 0.044], [0, 0.735, 0.02], 0.098, 0.005); });
      M.anello(L, 'tinta', [0, 0.76, 0], 0.042, 0.042, 0.0075, F, 0.5, 12, 6); M.tirante(L, 0.795, su - 0.045); for (let i = 0; i < 6; i++) { const a = (i + 0.5) * giro / 6; M.sego(L, Math.sin(a) * (R - 0.042), 0.062, Math.cos(a) * (R - 0.042), 0.085 + 0.05 * caso2(i, Math.round(x)), i); }
    } else if (tipo === 'croce') { // due assi incastrate, legate con la corda
      L.segna(L.lumi, [0, 0.2, 0]); B('legnoT', scuroHex(W, 1.05), [0, 0, 0], [1.26, 0.07, 0.082]); B('legnoT', scuroHex(W, 0.9), [0, -0.012, 0], [0.078, 0.058, 1.24]); B('tinta', F, [0, -0.045, 0], [0.13, 0.01, 0.13], [0, 0.785, 0]); L.add('tinta', 'palla', scuro(F, 1.25), [0, -0.05, 0], [0.018, 0.012, 0.018]); B('tinta', F, [0, 0.04, 0], [0.1, 0.01, 0.1], [0, 0.785, 0]);
      for (let i = 0; i < 4; i++) L.qui(0, 0, 0, i * giro / 4, () => { const k = i % 2 ? [0.047, 0.041, 0] : [0.045, 0.035, -0.012], [w, h, c] = k; for (const d of [0, 0.017]) M.anello(L, 'tinta', [0, c, 0.39 + d], w, h, 0.0088, scuro(M.CORDA, d ? 0.85 : 0.98), 0, 16, 5, 0.3);
        M.corda(L, [0, c + h - 0.004, 0.398], [0, 0.545, 0.022]); M.sego(L, 0, 0.055 + (i % 2 ? 0.007 : -0.011), 0.555, 0.09 + 0.05 * caso2(i, Math.round(z)), i); });
      M.anello(L, 'tinta', [0, 0.565, 0], 0.038, 0.038, 0.007, F, 0.4, 12, 6); L.add('tinta', 'toro', M.CORDA, [0, 0.535, 0], [0.026, 0.16, 0.026]); M.tirante(L, 0.595, su - 0.045);
    } else if (tipo === 'lanterna') { // ferro e lastre di corno: la fiamma resta chiusa, lontano dal fieno
      const a = 0.105; L.segna(L.lumi, [0, 0, 0]); B('tinta', F, [0, -0.186, 0], [0.245, 0.016, 0.245]); B('tinta', scuroHex(F, 0.85), [0, -0.172, 0], [0.222, 0.014, 0.222]); for (const e of [-1, 1]) for (const b of [-1, 1]) { B('tinta', F, [e * a, -0.02, b * a], [0.015, 0.3, 0.015]); L.add('tinta', 'palla', F, [e * 0.1, -0.2, b * 0.1], [0.012, 0.012, 0.012]); }
      for (let i = 0; i < 4; i++) L.qui(0, 0, 0, i * giro / 4, () => { // un lato: telaio, corno in basso, tre bacchette in alto
        B('tinta', F, [0, 0.125, a], [0.2, 0.014, 0.013]); B('tinta', F, [0, -0.045, a], [0.2, 0.01, 0.011]); for (const e of [-0.048, 0, 0.048]) L.add('tinta', 'asta', F, [e, 0.04, a], [0.0032, 0.165, 0.0032]); const corno = d => (u, v) => { const k = 1 - Math.hypot((u - 0.5) * 1.5, (1 - v) * 0.9); return scuro(misto(0x8a5520, 0xf0c070, Math.max(0, k)), (d ? 1 : 0.9) * (0.92 + 0.12 * Math.sin(u * 9 + v * 5 + i))); };
        L.griglia('luce', 5, 4, (u, v) => [-0.1 + 0.2 * u, -0.166 + v * 0.118, a + 0.001 + 0.004 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)], corno(1)); L.griglia('luce', 5, 4, (u, v) => [0.1 - 0.2 * u, -0.166 + v * 0.118, a - 0.003], corno(0));
        L.quad('tinta', [-0.135, 0.13, 0.135], [0.135, 0.13, 0.135], [0.04, 0.215, 0.04], [-0.04, 0.215, 0.04], undefined, scuro(F, 1.12)); L.quad('tinta', [0.135, 0.128, 0.135], [-0.135, 0.128, 0.135], [0, 0.128, 0], [0, 0.128, 0], undefined, scuro(F, 0.6)); B('tinta', F, [0, 0.129, 0.133], [0.272, 0.012, 0.01]);
        if (!i) { for (const h of [-0.1, 0.06]) L.add('tinta', 'asta', scuro(F, 1.2), [a + 0.004, h, a + 0.008], [0.008, 0.035, 0.008]); M.anello(L, 'tinta', [-a, -0.03, a + 0.014], 0.012, 0.015, 0.0032, scuro(F, 1.25), 0, 8, 4); } });
      CIBI.tornio(L, 'tinta', [[0.036, 0.212], [0.036, 0.25]], 10, scuro(F, 0.75)); for (let i = 0; i < 8; i++) L.qui(0, 0, 0, i * giro / 8, () => B('tinta', scuroHex(F, 1.2), [0, 0.232, 0.037], [0.011, 0.04, 0.006])); CIBI.tornio(L, 'tinta', [[0.03, 0.248], [0.058, 0.246], [0.06, 0.251], [0.022, 0.276], [0.008, 0.285], [0, 0.285]], 12, scuro(F, 1.08)); M.anello(L, 'tinta', [0, 0.313, 0], 0.03, 0.032, 0.0055, F, 0.6, 12, 5);
      M.tirante(L, 0.335, su - 0.045); M.sego(L, 0, -0.158, 0, 0.13, 3);
    } else { // lume a olio: due vaschette a foglia battute, una sotto l'altra, appese al gancio
      L.segna(L.lumi, [0, 0.05, 0.1]); const orlo = (g, k) => k * (0.052 + 0.062 * Math.exp(-Math.pow(Math.atan2(Math.sin(g), Math.cos(g)) / 0.42, 2))), vasca = (y0, k, z0) => { L.griglia('tinta', 26, 8, (u, v) => { const g = u * giro, [r, h] = [[0, 0], [0.55, 0.0], [0.86, 0.009], [1, 0.027], [1.02, 0.03], [0.97, 0.03], [0.9, 0.018], [0.8, 0.012], [0, 0.01]][Math.round(v * 8)], e = orlo(g, k) * r; return [Math.sin(g) * e, y0 + h + 0.007 * r * Math.max(0, Math.cos(g)) ** 6, z0 + Math.cos(g) * e]; }, (u, v) => scuro(F, 0.85 + 0.35 * caso2(Math.round(u * 26) % 26, Math.round(v * 8)) + (v > 0.5 && v < 0.7 ? 0.25 : 0)), true); };
      vasca(0, 1.15, 0.01); vasca(-0.085, 1, 0.005); L.griglia('vernice', 26, 1, (u, v) => { const e = orlo(u * giro, 1.15) * 0.93 * (1 - v); return [Math.sin(u * giro) * e, 0.021 + 0.004 * (1 - v) * Math.max(0, Math.cos(u * giro)) ** 6, 0.01 + Math.cos(u * giro) * e]; }, 0x6b4312, true);
      tuboL(L, 'tinta', [[0, -0.07, -0.05], [0, -0.05, -0.066], [0, 0.03, -0.066], [0, 0.13, -0.06], [0, 0.2, -0.035], [0, 0.222, 0], [0, 0.205, 0.022], [0, 0.185, 0.018]], t => 0.0068 - 0.0025 * t, F, 18, 6); for (const [h, d, r] of [[-0.072, -0.049, 0.0075], [0.185, 0.018, 0.0052]]) L.add('tinta', 'palla', F, [0, h, d], [r, r, r]); L.add('tinta', 'palla', scuro(F, 1.2), [0, 0.03, -0.064], [0.011, 0.011, 0.007]);
      tuboL(L, 'juta', [[0, 0.024, 0.03], [0.004, 0.027, 0.08], [0, 0.034, 0.128], [0, 0.043, 0.139]], 0.0055, (u, v) => scuro(v > 0.8 ? 0x2a2018 : 0xcdbb90, 0.9), 7, 5); L.add('luce', 'ott', 0xffc95a, [0, 0.076, 0.14], [0.014, 0.034, 0.014]);
      M.anello(L, 'tinta', [0, 0.243, 0], 0.016, 0.026, 0.005, F, 1.5708, 9, 5); M.tirante(L, 0.262, su - 0.045);
    }
  }); L.rifai = rifai1;
};

// ---- le stanze di servizio nate in altri file: via la doratura, dentro il lume giusto ----
for (const [id, ...lumi] of [['servitu', [79, 3, 33.4, 'croce', 1.5]], ['lavanderia', [89.7, 2.85, 31, 'lanterna', 1.65]], ['mulino', [154.6, 3, 34, 'lanterna', 4]], ['locanda', [109.4, 2.9, 72, 'ruota', 1.6]]]) {
  const prima = ARREDI[id]; ARREDI[id] = function (L, ...r) { const l = A.lampadario; A.lampadario = () => {}; try { prima.call(this, L, ...r); } finally { A.lampadario = l; } for (const [x, y, z, t, su] of lumi) A.lampadarioPovero(L, x, y, z, t, su); };
}
