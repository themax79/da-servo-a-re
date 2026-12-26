// CASE: le case del villaggio viste da vicino. Graticcio di travi storte, zoccolo a conci, finestre incassate con i piombi, scuri, porta ad assi, tetto con spessore, comignolo, grondaia e insegna.
// Stessi muri, stesse misure e stessi ostacoli di casa() in borgo.js, che resta la versione semplice. Da caricare dopo borgo.js e fuori.js.
const CASE = (() => {
  const semplice = casa, FERRO = 0x2e2c2b, PIOMBO = 0x5f666a, PASSO_TEG = 1 / (0.55 * 12); // le file della trama delle tegole
  let S0 = 1; const caso = i => caso2(i, S0), storto = (i, k) => (caso(i) - 0.5) * 2 * k, tono = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
  // una faccia sola, con la trama messa in metri: niente cambi di materiale per colore
  function faccia(L, mat, a, b, c, d, col, uv) { LottoFine.prototype.quad.call(L, mat, a, b, c, d, undefined, col); if (uv) { const u = L._b(mat).u, n = u.length - 8; for (let i = 0; i < 8; i++) u[n + i] = uv[i]; } }
  // una trave, un'asse o un concio: va da A a B sul piano del muro, larga w, da z0 sporge di sp, con gli spigoli smussati e i bordi un po' storti
  function trave(L, mat, col, A, B, w, z0, sp, o = {}) {
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), t = [dx / len, dy / len], q = [-t[1], t[0]], st = o.st || 0, n = st ? Math.max(2, Math.round(len / 0.8)) : 1, c = Math.min(o.c === undefined ? 0.016 : o.c, w * 0.3, sp * 0.6), i0 = o.i || Math.round(A[0] * 31 + A[1] * 57 + B[0] * 13), R = [], z1 = z0 + sp, W = [];
    for (let j = 0; j <= n; j++) { const s = j / n * len, l = -w / 2 + storto(i0 + j * 2, st), r = w / 2 + storto(i0 + j * 2 + 1, st), P = (e, z) => [A[0] + t[0] * s + q[0] * e, A[1] + t[1] * s + q[1] * e, z]; R.push(c ? [P(l, z0), P(l, z1 - c), P(l + c, z1), P(r - c, z1), P(r, z1 - c), P(r, z0)] : [P(l, z0), P(l, z1), P(r, z1), P(r, z0)]); W.push(s); }
    const m = R[0].length, g = [0]; for (let k = 1; k < m; k++) g.push(g[k - 1] + Math.hypot(...R[0][k].map((v, i) => v - R[0][k - 1][i]))); const p = PASSO_FINE[mat], g0 = caso(i0 + 90) * 3;
    for (let j = 0; j < n; j++) for (let k = 0; k < m - 1; k++) { const x0 = (g0 + g[k]) * p, x1 = (g0 + g[k + 1]) * p, y0 = W[j] * p, y1 = W[j + 1] * p; faccia(L, mat, R[j][k], R[j + 1][k], R[j + 1][k + 1], R[j][k + 1], col, mat === 'legnoT' ? CASE.vena ? [y0, x0, y1, x0, y1, x1, y0, x1] : [x0, y0, x0, y1, x1, y1, x1, y0] : undefined); }
    const X = R[0], Y = R[n]; if (c) { faccia(L, mat, X[0], X[1], X[4], X[5], col); faccia(L, mat, X[1], X[2], X[3], X[4], col); faccia(L, mat, Y[5], Y[4], Y[1], Y[0], col); faccia(L, mat, Y[4], Y[3], Y[2], Y[1], col); } else { faccia(L, mat, X[0], X[1], X[2], X[3], col); faccia(L, mat, Y[3], Y[2], Y[1], Y[0], col); }
  }
  const legno = (L, a, b, w, z, sp, i = 0) => trave(L, 'legnoT', tono(0x5b3d24, 0.88 + 0.26 * caso(i + 7)), a, b, w, z, sp, { st: 0.017, i: i * 11 + 3 });
  const asse = (L, mat, col, x0, x1, y0, y1, z, sp, c = 0.008) => (x1 - x0 > y1 - y0 ? trave(L, mat, col, [x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2], y1 - y0, z, sp, { c }) : trave(L, mat, col, [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1], x1 - x0, z, sp, { c }));
  const tubo = (L, mat, P, r, col, n, k) => { const q = L.q; L.q = 0; tuboL(L, mat, P, r, col, n, k); L.q = q; };

  // il muro con i vani veri di porte e finestre
  function muro(L, mat, col, W, y0, y1, f, vani) {
    const X = [...new Set([-W / 2, W / 2, ...vani.flatMap(v => [v[0], v[1]])])].sort((a, b) => a - b), Y = [...new Set([y0, y1, ...vani.flatMap(v => [v[2], v[3]])])].filter(y => y >= y0).sort((a, b) => a - b);
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const x = (X[i] + X[i + 1]) / 2, y = (Y[j] + Y[j + 1]) / 2; if (vani.some(v => x > v[0] && x < v[1] && y > v[2] && y < v[3])) continue; faccia(L, mat, [X[i], Y[j], f], [X[i + 1], Y[j], f], [X[i + 1], Y[j + 1], f], [X[i], Y[j + 1], f], col); }
    for (const [a, b, c, d, p] of vani) { const z = f - p; faccia(L, mat, [a, c, f], [a, c, z], [a, d, z], [a, d, f], tono(col, 0.8)); faccia(L, mat, [b, c, z], [b, c, f], [b, d, f], [b, d, z], tono(col, 0.8)); faccia(L, mat, [a, d, z], [b, d, z], [b, d, f], [a, d, f], tono(col, 0.6)); faccia(L, mat, [a, c, f], [b, c, f], [b, c, z], [a, c, z], tono(col, 0.9)); }
  }
  // due file di conci irregolari; "via" e' il tratto della porta
  function zoccolo(L, W, f, fuori, via) {
    for (const [a, b] of via ? [[-W / 2 - fuori, via[0]], [via[1], W / 2 + fuori]] : [[-W / 2, W / 2]]) { faccia(L, 'pietraT', [a, 0, f + 0.035], [b, 0, f + 0.035], [b, 0.69, f + 0.035], [a, 0.69, f + 0.035], 0x857a64); faccia(L, 'pietraT', [a, 0.69, f + 0.035], [b, 0.69, f + 0.035], [b, 0.72, f], [a, 0.72, f], 0x857a64);
      for (let r = 0; r < 2; r++) { const n = Math.max(1, Math.round((b - a) / (0.56 + 0.12 * r))), X = [a]; for (let i = 1; i < n; i++) X.push(a + (b - a) * (i + (caso(i * 5 + r * 40 + Math.round(a * 9)) - 0.5) * 0.5) / n); X.push(b); for (let i = 0; i < n; i++) { const k = i * 7 + r * 60 + Math.round(a * 11); asse(L, 'pietraT', tono(0xb5a78a, 0.86 + 0.26 * caso(k)), X[i] + (i ? 0.012 : 0), X[i + 1] - (i < n - 1 ? 0.012 : 0), r ? 0.352 : 0, r ? 0.69 : 0.332, f, 0.058 + 0.02 * caso(k + 1), 0.014); } } }
  }
  function finestra(L, q, y, f, scuri, pietra, fiori) {
    const a = q - 0.4, b = q + 0.4, c = y - 0.5, d = y + 0.5, z = f - 0.13, bianco = 0xe9e0cc; // il vano e' gia' nel muro
    INFISSI.vetroCasa(L, [a, c, z], [b, c, z], [b, d, z], [a, d, z]);
    for (const [x0, x1] of [[a + 0.045, q - 0.03], [q + 0.03, b - 0.045]]) { // i piombi a losanga, appena piu' chiari del vetro
      const y0 = c + 0.045, y1 = d - 0.045, k = 1.35, passo = 0.228, w = 0.009; for (const s of [-1, 1]) for (let e = -2; e < 8; e++) { const g = y0 + e * passo + 0.05, h0 = x => (s > 0 ? g + (x - x0) * k : g + (x1 - x) * k), xe = v => (s > 0 ? x0 + (v - g) / k : x1 - (v - g) / k); let P = [x0, x1].map(x => [x, h0(x)]); P = P.map(([x, v]) => (v < y0 ? [xe(y0), y0] : v > y1 ? [xe(y1), y1] : [x, v])); if (P[0][0] < x0 - 1e-6 || P[1][0] > x1 + 1e-6 || P[1][0] - P[0][0] < 0.02) continue; const [A, B] = P; faccia(L, 'tinta', [A[0], A[1] - w, z + 0.01], [B[0], B[1] - w, z + 0.01], [B[0], B[1] + w, z + 0.01], [A[0], A[1] + w, z + 0.01], 0x4d5c6c); } }
    for (const [x0, x1, y0, y1, p] of [[a, a + 0.045, c, d, 0.05], [b - 0.045, b, c, d, 0.05], [a + 0.045, b - 0.045, c, c + 0.045, 0.045], [a + 0.045, b - 0.045, d - 0.045, d, 0.045], [q - 0.03, q + 0.03, c + 0.045, d - 0.045, 0.06]]) asse(L, 'tinta', bianco, x0, x1, y0, y1, z, p, 0.01);
    if (pietra) { for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const w = i % 2 ? 0.11 : 0.15; asse(L, 'pietraT', tono(0xe5dac2, 0.92 + 0.12 * caso(i + 3 * k + 20)), k < 0 ? a - w : b, k < 0 ? a : b + w, c + i / 3 + 0.004, c + (i + 1) / 3 - 0.004, f, 0.05, 0.012); } asse(L, 'pietraT', 0xe5dac2, a - 0.2, b + 0.2, d, d + 0.2, f, 0.06, 0.014); asse(L, 'pietraT', 0xe5dac2, a - 0.2, b + 0.2, c - 0.12, c, f, 0.12, 0.016); }
    else { trave(L, 'legnoT', 0x5b3d24, [a - 0.12, d + 0.065], [b + 0.12, d + 0.065], 0.13, f, 0.105, { st: 0.008 }); trave(L, 'legnoT', 0x664629, [a - 0.12, c - 0.055], [b + 0.12, c - 0.055], 0.11, f, 0.118, { st: 0.006 }); }
    for (const k of [-1, 1]) { const x0 = q + (k < 0 ? -0.915 : 0.515), zS = f + 0.125; for (const [a0, a1, b0, b1] of [[0, 0.055, -0.02, 1.02], [0.342, 0.397, -0.02, 1.02], [0.055, 0.342, -0.02, 0.045], [0.055, 0.342, 0.955, 1.02]]) asse(L, 'tinta', tono(scuri, 0.94 + 0.1 * caso(Math.round(a0 * 90 + b0 * 40 + q * 7))), x0 + a0, x0 + a1, c + b0, c + b1, zS, 0.036, 0.007); // persiane aperte: telaio, stecche inclinate, traverse, bandelle e cardini
      for (let i = 0; i < 11; i++) { const v = c + 0.05 + i * 0.083, g = tono(scuri, 0.9 + 0.16 * caso(i + k * 9 + Math.round(q * 7 + y * 5))), X0 = x0 + 0.05, X1 = x0 + 0.347; faccia(L, 'tinta', [X0, v, zS + 0.03], [X1, v, zS + 0.03], [X1, v + 0.088, zS + 0.006], [X0, v + 0.088, zS + 0.006], g); faccia(L, 'tinta', [X0, v - 0.012, zS + 0.024], [X1, v - 0.012, zS + 0.024], [X1, v, zS + 0.03], [X0, v, zS + 0.03], tono(g, 0.55)); }
      for (const v of [c + 0.17, d - 0.17]) L.add('tinta', 'asta', FERRO, [k < 0 ? x0 + 0.412 : x0 - 0.014, v, zS + 0.03], [0.014, 0.1, 0.014]);
      for (const v of [c + 0.17, d - 0.17]) { asse(L, 'tinta', tono(scuri, 0.86), x0 + 0.02, x0 + 0.38, v - 0.045, v + 0.045, zS + 0.03, 0.026, 0.007); asse(L, 'tinta', FERRO, k < 0 ? x0 + 0.1 : x0 - 0.03, k < 0 ? x0 + 0.43 : x0 + 0.3, v - 0.014, v + 0.014, zS + 0.054, 0.014, 0.004); }
      faccia(L, 'tinta', [x0 + 0.397, c - 0.02, zS], [x0, c - 0.02, zS], [x0, d + 0.02, zS], [x0 + 0.397, d + 0.02, zS], tono(scuri, 0.6)); }
    if (fiori) { const yb = c - 0.13; asse(L, 'legnoT', 0x8a5a2e, q - 0.5, q + 0.5, yb - 0.2, yb - 0.01, f + 0.115, 0.24, 0.012); for (const k of [-1, 1]) asse(L, 'tinta', FERRO, q + k * 0.36 - 0.015, q + k * 0.36 + 0.015, yb - 0.215, yb + 0.005, f + 0.118, 0.25, 0.004); // cassetta di gerani
      for (let i = 0; i < 6; i++) L.add('tinta', 'ott', i % 2 ? 0x4c7a38 : 0x5c8a45, [q - 0.41 + i * 0.165, yb + 0.03 + 0.02 * caso(i + 70), f + 0.24], [0.13, 0.11 + 0.04 * caso(i + 71), 0.12], [0.3, caso(i) * 3, storto(i, 0.4)]);
      for (let i = 0; i < 16; i++) { const g = caso(i + 30), r = 0.036 + 0.016 * caso(i + 31); L.add('tinta', 'ott', [0xd43d51, 0xc22b3c, 0xe2607a][i % 3], [q - 0.44 + (i + 0.5) / 16 * 0.88, yb + 0.07 + g * 0.1, f + 0.2 + caso(i + 50) * 0.17], [r, r * 0.8, r], [g, g * 5, 0]); } }
  }
  function porta(L, p, f, pietra) {
    const a = p - 0.5, z = f - 0.12, n = 5, w = 1 / n; for (let i = 0; i < n; i++) asse(L, 'legnoT', tono(0x7d5128, 0.82 + 0.3 * caso(i + 200)), a + i * w + 0.003, a + (i + 1) * w - 0.003, 0.09, 2.2, z, 0.045, 0.012);
    faccia(L, 'tinta', [a, 0.09, z], [a + 1, 0.09, z], [a + 1, 2.2, z], [a, 2.2, z], 0x1c120b); asse(L, 'pietraT', 0xb9ab8b, a, a + 1, 0, 0.09, z, 0.2, 0.014); // soglia
    const v = z + 0.045; for (const y of [0.5, 1.8]) { trave(L, 'tinta', FERRO, [a + 0.01, y], [a + 0.72, y], 0.05, v, 0.012, { c: 0.004 }); L.add('tinta', 'ott', FERRO, [a + 0.75, y, v + 0.006], [0.05, 0.05, 0.012]); for (let i = 0; i < 5; i++) L.add('tinta', 'ott', 0x4a4744, [a + 0.08 + i * 0.145, y, v + 0.013], [0.015, 0.015, 0.012]); }
    asse(L, 'tinta', FERRO, a + 0.8, a + 0.92, 0.96, 1.18, v, 0.012, 0.004); tubo(L, 'oro', Array.from({ length: 9 }, (_, i) => [a + 0.86 + Math.sin(i * Math.PI / 4) * 0.045, 1.08 - Math.cos(i * Math.PI / 4) * 0.045, v + 0.026]), 0.008, 0x55565a, 10, 5);
    if (pietra) { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const s = i % 2 ? 0.16 : 0.24, y = i * 0.44; asse(L, 'pietraT', tono(0xe5dac2, 0.9 + 0.14 * caso(i + k * 5 + 30)), k < 0 ? a - s : a + 1, k < 0 ? a : a + 1 + s, y, y + 0.432, f, 0.085, 0.014); } for (let i = 0; i < 5; i++) asse(L, 'pietraT', i === 2 ? 0xf0e6d0 : 0xe0d4ba, a - 0.24 + i * 0.296 + 0.004, a - 0.24 + (i + 1) * 0.296 - 0.004, 2.2, i === 2 ? 2.53 : 2.47, f, i === 2 ? 0.12 : 0.09, 0.014); }
    else { for (const k of [-1, 1]) legno(L, [p + k * 0.575, 0], [p + k * 0.575, 2.3], 0.15, f, 0.1, 40 + k); trave(L, 'legnoT', 0x5b3d24, [p - 0.76, 2.3], [p + 0.76, 2.3], 0.2, f, 0.13, { st: 0.012 }); }
  }
  // riempie un riquadro libero del graticcio: croce, spina, montanti o gambe storte
  function riquadro(L, x0, x1, y0, y1, f, tipo, i) {
    const w = x1 - x0, m = (x0 + x1) / 2, z = 0.066, q = (a, b, l, s, k) => legno(L, a, b, l, f, s, i + k); if (w < 0.32) return; if (w < 0.75) { q([m, y0], [m, y1], 0.15, 0.085, 1); return; }
    if (w > 2) { q([m, y0], [m, y1], 0.18, 0.09, 1); riquadro(L, x0, m - 0.09, y0, y1, f, tipo === 0 ? 1 : tipo, i + 10); riquadro(L, m + 0.09, x1, y0, y1, f, tipo === 0 ? 2 : tipo === 1 ? 2 : tipo === 2 ? 1 : tipo, i + 20); return; }
    if (tipo === 0) { q([x0 + 0.1, y0], [x1 - 0.1, y1], 0.14, z, 2); q([x1 - 0.1, y0], [x0 + 0.1, y1], 0.14, z - 0.014, 3); }
    else if (tipo === 1) { q([x0 + 0.08, y0], [x1 - 0.12, y1], 0.14, z, 2); q([x0 + w * 0.5, (y0 + y1) / 2], [x0 + 0.08 + w * 0.12, y1], 0.11, z - 0.014, 4); }
    else if (tipo === 2) { q([x1 - 0.08, y0], [x0 + 0.12, y1], 0.14, z, 2); q([x1 - w * 0.5, (y0 + y1) / 2], [x1 - 0.08 - w * 0.12, y1], 0.11, z - 0.014, 4); }
    else { for (const k of [0.25, 0.75]) q([x0 + w * k, y0], [x0 + w * k + storto(i + 5, 0.04), y1], 0.13, z + 0.014, k * 4); q([x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2 + storto(i, 0.05)], 0.11, z - 0.01, 5); }
  }

  function tetto(L, w, h, f, rh, o, col) {
    const g0 = h - rh * o / f + 0.04, X = w / 2 + o, dz = f + o, dy = h + rh - g0, S = Math.hypot(dz, dy), cz = dz / S, cy = dy / S, mat = COLORI_FUORI.get(col) || 'tegole', k = 0.55, T = PASSO_TEG, lunga = PASSO_FINE[mat];
    const P = (x, s, n, sag = 0) => [x, g0 + s * cy + n * cz - sag, dz - s * cz + n * cy], uv = (x0, x1, s0, s1) => [x0 * k, s0 * k, x1 * k, s0 * k, x1 * k, s1 * k, x0 * k, s1 * k], cede = (x, s) => 0.045 * Math.sin((x / X + 1) * Math.PI / 2) * Math.sin(Math.min(1, s / S) * Math.PI) + 0.014 * Math.sin(x * 2.1 + S0) * Math.sin(s / S * Math.PI); void lunga;
    // le prime due file, tegola per tegola
    faccia(L, mat, P(-X, 0, 0), P(X, 0, 0), P(X, 2 * T, 0), P(-X, 2 * T, 0), tono(col, 0.45)); const tegola = (x0, x1, s0, s1, l, c) => { const a = P(x0, s0, l), b = P(x1, s0, l), e = P(x1, s1, l * 0.4), d = P(x0, s1, l * 0.4); faccia(L, mat, a, b, e, d, c, uv(x0, x1, s0 + 0.004, s1)); faccia(L, mat, P(x0, s0, 0), P(x1, s0, 0), b, a, tono(c, 0.7)); faccia(L, mat, P(x0, s1, 0), P(x0, s0, 0), a, d, tono(c, 0.7)); faccia(L, mat, P(x1, s0, 0), P(x1, s1, 0), e, b, tono(c, 0.7)); };
    for (let r = 0; r < 2; r++) for (let x = -Math.ceil(X / T) * T - r * T / 2, i = 0; x < X; x += T, i++) { const a = Math.max(-X, x + 0.003), b = Math.min(X, x + T - 0.003); if (b - a < 0.03) continue; const q = i + r * 77; tegola(a, b, r * T - 0.012 + storto(q, 0.01), (r + 1) * T, 0.026 + 0.016 * caso(q + 300) + r * 0.004, tono(col, 0.86 + 0.26 * caso(q + 400))); }
    // il resto a gradini, con la falda che cede un poco
    const n = Math.ceil((S - 2 * T) / (2 * T)), nx = 7; for (let j = 0; j < n; j++) { const s0 = 2 * T * (j + 1), s1 = Math.min(S, s0 + 2 * T); for (let i = 0; i < nx; i++) { const x0 = -X + 2 * X * i / nx, x1 = -X + 2 * X * (i + 1) / nx, c = tono(col, 0.92 + 0.15 * caso(i + j * 9 + 500)), p = (x, s, l) => P(x, s, l, cede(x, s)); faccia(L, mat, p(x0, s0, 0.034), p(x1, s0, 0.034), p(x1, s1, 0), p(x0, s1, 0), c, uv(x0, x1, s0, s1)); faccia(L, mat, p(x0, s0, -0.004), p(x1, s0, -0.004), p(x1, s0, 0.034), p(x0, s0, 0.034), tono(col, 0.6)); } }
    for (let i = 0; i < 14; i++) { const r = 4 + Math.floor(caso(i + 600) * (S / T - 7)), m = r % 2 ? 0.5 : 0, x = (Math.floor(storto(i + 640, X - 0.3) / T) + m) * T, s = r * T, g = cede(x, s); const s2 = s + 0.006; faccia(L, mat, P(x, s2 - 0.02, 0.05, g), P(x + T, s2 - 0.02, 0.056, g), P(x + T, s2 + T, 0.036, g), P(x, s2 + T, 0.036, g), tono(col, 0.78 + 0.4 * caso(i + 660)), uv(x, x + T, s, s + T)); faccia(L, mat, P(x, s2 - 0.02, 0.01, g), P(x + T, s2 - 0.02, 0.01, g), P(x + T, s2 - 0.02, 0.056, g), P(x, s2 - 0.02, 0.05, g), tono(col, 0.6)); } // qualche tegola smossa
    // falda di dietro, sottotetto, testate
    const D = (x, s, l) => { const q = P(x, s, l); return [q[0], q[1], -q[2]]; }; faccia(L, mat, D(X, 0, 0.02), D(-X, 0, 0.02), D(-X, S, 0.02), D(X, S, 0.02), col, uv(0, 2 * X, 0, S)); const t = -0.09, scuro1 = 0x4a3320;
    faccia(L, 'legnoT', P(-X, S, t), P(X, S, t), P(X, 0, t), P(-X, 0, t), scuro1); faccia(L, 'legnoT', D(X, S, t), D(-X, S, t), D(-X, 0, t), D(X, 0, t), scuro1); faccia(L, 'legnoT', P(-X, 0, t), P(X, 0, t), P(X, 0, 0), P(-X, 0, 0), scuro1); faccia(L, 'legnoT', D(X, 0, t), D(-X, 0, t), D(-X, 0, 0.02), D(X, 0, 0.02), scuro1);
    const a = Math.atan2(cy, cz), nt = Math.round(w / 0.56); for (let i = 0; i <= nt; i++) { const q = P(-w / 2 + 0.06 + (w - 0.12) * i / nt, 0.27, t - 0.05); punta2(L, 0x5b3d24, q, [0.085, 0.1, 0.46], [a, 0, 0]); } // le teste dei travetti
    for (const s of [-1, 1]) L.qui(s * X, 0, 0, s * Math.PI / 2, () => { for (const e of [-1, 1]) { const A = [e * dz, g0 - 0.07], B = [0, h + rh - 0.07]; trave(L, 'legnoT', tono(0x5b3d24, 1.1), e < 0 ? A : B, e < 0 ? B : A, 0.17, -0.035, 0.045, { c: 0.008 }); const u = 0.14; faccia(L, 'legnoT', [e < 0 ? 0 : A[0], (e < 0 ? B : A)[1] - u, -0.035], [e < 0 ? A[0] : 0, (e < 0 ? A : B)[1] - u, -0.035], [e < 0 ? A[0] : 0, (e < 0 ? A : B)[1] + 0.06, -0.035], [e < 0 ? 0 : A[0], (e < 0 ? B : A)[1] + 0.06, -0.035], scuro1); } }); // mantovane
    // il colmo: coppi mezzi tondi infilati uno nell'altro
    const ny = h + rh - 0.045, nc = Math.round(2 * X / 0.37), K = mat === 'ardesia' ? PIOMBO : tono(col, 1.06), lati = 7, L2 = 2 * X + 0.06; for (let i = 0; i < nc; i++) { const x0 = -L2 / 2 + L2 * i / nc, x1 = x0 + L2 / nc, r0 = 0.125, r1 = 0.148, c = tono(K, 0.86 + 0.26 * caso(i + 700)), y = ny - (Math.abs(x0) < X - 0.3 ? 0.02 : 0) * (1 - Math.abs(x0) / X), A = j => { const g = -0.35 + (Math.PI + 0.7) * j / lati; return [Math.sin(g), Math.cos(g)]; };
      for (let j = 0; j < lati; j++) { const [s, q] = A(j), [s2, q2] = A(j + 1); faccia(L, 'tinta', [x0, y + s2 * r0, q2 * r0], [x0, y + s * r0, q * r0], [x1, y + s * r1, q * r1], [x1, y + s2 * r1, q2 * r1], c); faccia(L, 'tinta', [x1, y + s2 * r1, q2 * r1], [x1, y + s * r1, q * r1], [x1, y + s * r0 * 0.8, q * r0 * 0.8], [x1, y + s2 * r0 * 0.8, q2 * r0 * 0.8], tono(c, 0.6)); } }
    const [y9, r9] = [ny, 0.125]; for (const s of [-1, 1]) for (let j = 0; j < lati; j++) { const g = -0.35 + (Math.PI + 0.7) * j / lati, g2 = -0.35 + (Math.PI + 0.7) * (j + 1) / lati, x = s * (L2 / 2 - 0.02), A = [x, y9 + Math.sin(g) * r9, Math.cos(g) * r9], B = [x, y9 + Math.sin(g2) * r9, Math.cos(g2) * r9], C = [x, y9, 0]; faccia(L, 'tinta', ...(s > 0 ? [C, A, B, B] : [C, B, A, A]), tono(K, 0.5)); }
    return { P, X, g0, dz };
  }
  const punta2 = (L, col, p, s, r) => { const b = L._b('legnoT'), n0 = b.p.length / 3; L.forma(b, unita(PR.box), col, p, s, r); L.stendi(b, n0, PASSO_FINE.legnoT); };

  function comignolo(L, x, z, y0, y1) { // mattoni uno per uno, due corsi sporgenti, lastra su quattro pilastrini
    const l = 0.58, m = l / 2; for (let k = 0; k < 4; k++) L.qui(x, 0, z, k * Math.PI / 2, () => { faccia(L, 'tinta', [-m, y0, m], [m, y0, m], [m, y1, m], [-m, y1, m], 0xa39a88);
      const righe = Math.floor((y1 - y0) / 0.085); for (let r = 0; r < righe; r++) { const alto = r > righe - 3 ? 0.04 : 0.012, sfasa = (r + k) % 2, X = sfasa ? [-m, 0.02, m] : [-m, -m + 0.15, m - 0.15, m]; if (k === 2 && r < righe - 4) continue; for (let i = 0; i < X.length - 1; i++) { const e = i ? 0.006 : alto > 0.02 ? -0.04 : -0.012, g = i < X.length - 2 ? 0.006 : 0, q = caso(r * 13 + i * 5 + k * 101); trave(L, 'tinta', tono([0xa0563c, 0x8f4a34, 0xb0674a][Math.floor(q * 3)], 0.88 + q * 0.2), [X[i] + e, y0 + r * 0.085 + 0.0425], [X[i + 1] - g, y0 + r * 0.085 + 0.0425], 0.073, m, alto, { c: 0 }); } } });
    const y = y1; asseBox(L, 0xb5a78a, [x, y + 0.03, z], [0.7, 0.06, 0.7]); for (const a of [-1, 1]) for (const b of [-1, 1]) asseBox(L, 0x9c5a42, [x + a * 0.23, y + 0.14, z + b * 0.23], [0.14, 0.16, 0.14]); asseBox(L, 0x14100e, [x, y + 0.075, z], [0.34, 0.03, 0.34]); asseBox(L, 0xb5a78a, [x, y + 0.25, z], [0.76, 0.06, 0.76]); asseBox(L, 0xa89a7e, [x, y + 0.3, z], [0.5, 0.05, 0.5]);
  }
  const asseBox = (L, col, p, s) => L.forma(L._b('tinta'), unita(PR.box), col, p, s, [0, 0, 0]);

  function grondaia(L, w, f, T, lato) { // canale mezzo tondo di piombo, staffe di ferro e tubo sul cantone
    const z = T.dz + 0.075, y = T.g0 - 0.035, r = 0.072, X = T.X, n = 6, pend = 0.03, A = (j, R) => { const g = Math.PI + Math.PI * j / n; return [Math.cos(g) * R, Math.sin(g) * R]; }, yy = x => y - pend * (x * lato / X + 1) / 2;
    for (let j = 0; j < n; j++) { const [c, s] = A(j, r), [c2, s2] = A(j + 1, r), [d, t] = A(j, r - 0.012), [d2, t2] = A(j + 1, r - 0.012), F = (x, a, b) => [x, yy(x) + b, z + a]; faccia(L, 'tinta', F(-X, c, s), F(X, c, s), F(X, c2, s2), F(-X, c2, s2), PIOMBO); faccia(L, 'tinta', F(X, d, t), F(-X, d, t), F(-X, d2, t2), F(X, d2, t2), 0x474d50); }
    for (const s of [-1, 1]) for (let j = 0; j < n; j++) { const [c, q] = A(j, r), [c2, q2] = A(j + 1, r), x = s * X, C = [x, yy(x), z], a = [x, yy(x) + q, z + c], b = [x, yy(x) + q2, z + c2]; faccia(L, 'tinta', ...(s < 0 ? [C, a, b, b] : [C, b, a, a]), PIOMBO); }
    faccia(L, 'tinta', [-X, yy(-X), z + r - 0.012], [X, yy(X), z + r - 0.012], [X, yy(X) + 0.012, z + r + 0.004], [-X, yy(-X) + 0.012, z + r + 0.004], tono(PIOMBO, 1.25));
    const m = Math.round(w / 1.4); for (let i = 0; i <= m; i++) { const x = -w / 2 + 0.15 + (w - 0.3) * i / m, R = r + 0.012; for (let j = 0; j < n; j++) { const [c, s] = A(j, R), [c2, s2] = A(j + 1, R); faccia(L, 'tinta', [x - 0.016, yy(x) + s, z + c], [x + 0.016, yy(x) + s, z + c], [x + 0.016, yy(x) + s2, z + c2], [x - 0.016, yy(x) + s2, z + c2], FERRO); } }
    const x = lato * (w / 2 - 0.13), q = f + 0.165, Y = yy(x) - r; tubo(L, 'tinta', [[x, Y + 0.02, z], [x, Y - 0.08, z], [x, Y - 0.2, z - 0.1], [x, Y - 0.32, q + 0.02], [x, Y - 0.46, q], [x, Y - 0.7, q], [x, (Y + 0.3) / 2, q], [x, 0.42, q], [x, 0.22, q], [x, 0.12, q + 0.1]], 0.042, PIOMBO, 22, 8);
    for (const v of [0.9, Y * 0.5, Y - 0.6]) { L.add('tinta', 'asta', tono(PIOMBO, 0.8), [x, v, q], [0.052, 0.05, 0.052]); asse(L, 'tinta', FERRO, x - 0.012, x + 0.012, v - 0.06, v - 0.03, f + 0.08, 0.05, 0.004); }
  }

  function insegna(L, x, y, f, col) { // braccio di ferro battuto con il ricciolo, tavola dipinta sulle due facce
    const F = 0x33312f, B = (c, p, s) => asseBox(L, c, p, s); B(F, [x, y - 0.12, f + 0.12], [0.07, 0.5, 0.02]); B(F, [x, y, f + 0.6], [0.028, 0.034, 0.96]); L.add('tinta', 'ott', F, [x, y, f + 1.12], [0.03, 0.05, 0.07]);
    const R = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 7.2, r = 0.09 - i * 0.0052; R.push([x, y + 0.12 + Math.cos(a) * r, f + 0.72 - Math.sin(a) * r]); } tubo(L, 'tinta', [[x, y + 0.03, f + 0.14], [x, y + 0.12, f + 0.24], [x, y + 0.21, f + 0.5], ...R], 0.011, F, 30, 5); tubo(L, 'tinta', [[x, y - 0.34, f + 0.13], [x, y - 0.26, f + 0.17], [x, y - 0.12, f + 0.2], [x, y - 0.02, f + 0.27]], 0.013, F, 7, 5);
    for (const k of [-1, 1]) tubo(L, 'tinta', [[x, y, f + 0.65 + k * 0.26], [x, y - 0.06, f + 0.65 + k * 0.26], [x, y - 0.12, f + 0.65 + k * 0.26]], 0.009, F, 2, 5);
    const c = y - 0.45, z = f + 0.65; B(tono(col, 1.001), [x, c, z], [0.036, 0.6, 0.62]); for (const k of [-1, 1]) { B(0x6d4a28, [x, c + k * 0.32, z], [0.062, 0.05, 0.72]); B(0x6d4a28, [x, c, z + k * 0.335], [0.056, 0.59, 0.05]); }
    const oro = col === 0x23408f; for (const s of [-1, 1]) L.qui(x + s * 0.018, 0, z, s * Math.PI / 2, () => { if (oro) { // la chiave del fabbro
        tubo(L, 'tinta', Array.from({ length: 13 }, (_, i) => [Math.sin(i * Math.PI / 6) * 0.085, c + 0.14 + Math.cos(i * Math.PI / 6) * 0.085, 0.012]), 0.018, 0xe0b04a, 14, 5); asse(L, 'tinta', 0xe0b04a, -0.02, 0.02, c - 0.22, c + 0.06, 0, 0.022, 0.006); for (const v of [-0.2, -0.12]) asse(L, 'tinta', 0xe0b04a, 0.022, 0.1, c + v, c + v + 0.045, 0, 0.018, 0.005);
      } else { // il grappolo dell'oste
        for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) L.add('tinta', 'ott', (i + r) % 2 ? 0x5a2348 : 0x6d3059, [(i - (3 - r) / 2) * 0.095, c + 0.07 - r * 0.082, 0.012], [0.056, 0.056, 0.03], [0, 0, r * 0.4]); for (const k of [-1, 1]) L.add('tinta', 'ott', 0x3f6a34, [k * 0.08, c + 0.17, 0.01], [0.1, 0.06, 0.02], [0, 0, k * 0.4]); asse(L, 'tinta', 0x5b3d24, -0.01, 0.01, c + 0.14, c + 0.26, 0, 0.018, 0.005); } });
  }

  function bella(L, x, z, w, d, h, ry, col, colT, opz = {}) {
    const g = Math.abs(Math.sin(ry)) > 0.5; ost(x, z, g ? d : w, g ? w : d); S0 = Math.round(x * 3 + z * 7) + 11;
    L.qui(x, 0, z, ry, () => {
      const f = d / 2, rh = opz.punta || d * 0.62, o = 0.35, p = opz.porta === undefined ? 0 : opz.porta, mat = COLORI_FUORI.get(col) || 'intonacoT', pietra = !!opz.pietra, scuri = opz.scuri || 0x5c7a6a, ym = Math.max(h * 0.52, 2.62), yt = h - 0.37, tipo = S0 % 4;
      const F = []; for (const y of h > 4.2 ? [1.5, h * 0.75] : [1.5]) for (const q of [-w * 0.31, w * 0.31]) if (y > 2 || Math.abs(q - p) >= 1.1) F.push([q, y]);
      muro(L, mat, col, w, 0, h, f, [...F.map(([q, y]) => [q - 0.4, q + 0.4, y - 0.5, y + 0.5, 0.13]), [p - 0.5, p + 0.5, 0, 2.2, 0.12]]); zoccolo(L, w, f, 0.06, [p - (pietra ? 0.74 : 0.65), p + (pietra ? 0.74 : 0.65)]);
      for (const [q, y] of F) finestra(L, q, y, f, scuri, pietra, y > 2); porta(L, p, f, pietra);
      if (pietra) { // cantonali, fascia e conci sparsi
        for (const k of [-1, 1]) for (let i = 0, y = 0.72; y < h - 0.25; i++, y += 0.36) { const s = i % 2 ? 0.34 : 0.56, a = k * w / 2 + k * 0.05, b = k * w / 2 - k * s; if (Math.abs(y + 0.18 - ym) > 0.05) asse(L, 'pietraT', tono(0xe0d4ba, 0.88 + 0.18 * caso(i + k * 40 + 800)), Math.min(a, b), Math.max(a, b), y + 0.005, Math.min(h - 0.2, y + 0.355), f, 0.05, 0.014); }
        asse(L, 'pietraT', 0xe5dac2, -w / 2 - 0.09, w / 2 + 0.09, ym - 0.09, ym + 0.09, f, 0.09, 0.03); for (let i = 0; i < 46; i++) { const a = storto(i + 900, w / 2 - 1.2), y = 0.95 + Math.floor(caso(i + 950) * (h - 1.6) / 0.24) * 0.24, s = 0.2 + 0.18 * caso(i + 970); if (Math.abs(y + 0.1 - ym) < 0.24 || (y < 2.6 && Math.abs(a - p) < 1.1) || F.some(([q, v]) => Math.abs(a - q) < 1.2 && Math.abs(y + 0.1 - v) < 0.9)) continue; asse(L, 'pietraT', tono(col, 0.85 + 0.26 * caso(i + 990)), a - s, a + s, y, y + 0.2, f, 0.012 + 0.016 * caso(i + 995), 0.012); }
      } else {
        const m = w / 2; for (const [a, b] of [[-m - 0.1, p - 0.65], [p + 0.65, m + 0.1]]) legno(L, [a, 0.79], [b, 0.79], 0.17, f, 0.112, 1); legno(L, [-m - 0.1, ym], [m + 0.1, ym], 0.21, f, 0.115, 2); legno(L, [-m - 0.1, yt], [m + 0.1, yt], 0.19, f, 0.112, 3);
        for (const k of [-1, 1]) { legno(L, [k * (m - 0.07), 0.86], [k * (m - 0.07), ym - 0.1], 0.31, f, 0.092, 4 + k); legno(L, [k * (m - 0.07), ym + 0.1], [k * (m - 0.07), yt - 0.08], 0.31, f, 0.092, 7 + k); }
        [[0.87, ym - 0.1, F.filter(q => q[1] < 2), true], [ym + 0.1, yt - 0.09, F.filter(q => q[1] > 2), false]].forEach(([a, b, V1, basso], j) => { for (const [q] of V1) for (const k of [-1, 1]) legno(L, [q + k * 0.46, a], [q + k * 0.46, b], 0.12, f, 0.088, 12 + k + j * 5 + Math.round(q)); // stipiti da trave a trave
          const X = [[-m, -m + 0.23], ...V1.map(([q]) => [q - 0.52, q + 0.52]), ...(basso ? [[p - 0.65, p + 0.65]] : []), [m - 0.23, m]].sort((s, t) => s[0] - t[0]); for (let i = 0; i < X.length - 1; i++) riquadro(L, X[i][1], X[i + 1][0], a, b, f, (tipo + j * 2 + i) % 4, 30 + i * 40 + j * 170); });
      }
      for (const s of [-1, 1]) L.qui(s * w / 2, 0, 0, s * Math.PI / 2, () => { // i fianchi con il timpano
        const yB = h - 0.12, yC = h + rh - 0.12, cima = y => f * (1 - (y - yB) / rh); faccia(L, mat, [-f, 0, 0], [f, 0, 0], [f, yB, 0], [-f, yB, 0], col); faccia(L, mat, [-f, yB, 0], [f, yB, 0], [0, yC, 0], [0, yC, 0], col); zoccolo(L, d, 0, 0);
        if (pietra) { for (let i = 0, y = 0.72; y < h - 0.25; i++, y += 0.36) for (const k of [-1, 1]) { const q = i % 2 ? 0.56 : 0.34; asse(L, 'pietraT', tono(0xe0d4ba, 0.88 + 0.18 * caso(i + k * 40 + 830)), k < 0 ? -f : f - q, k < 0 ? -f + q : f, y + 0.005, y + 0.355, 0, 0.05, 0.014); } }
        else { const t = (a, b, l, sp, i) => legno(L, a, b, l, 0, sp, i + 500 + s * 100); t([-f, 0.79], [f, 0.79], 0.17, 0.1, 1); t([-f, ym], [f, ym], 0.21, 0.1, 2); t([-f, yt], [f, yt], 0.19, 0.1, 3); for (const k of [-1, 1]) { t([k * (f - 0.12), 0.87], [k * (f - 0.12), ym - 0.1], 0.24, 0.086, 5 + k); t([k * (f - 0.12), ym + 0.1], [k * (f - 0.12), yt - 0.09], 0.24, 0.086, 9 + k); }
          riquadro(L, -f + 0.24, f - 0.24, 0.87, ym - 0.1, 0, (tipo + 1) % 4, 540 + s * 200); riquadro(L, -f + 0.24, f - 0.24, ym + 0.1, yt - 0.09, 0, (tipo + 3) % 4, 640 + s * 200);
          const yc = h + rh * 0.5; for (const k of [-1, 1]) { t([k * (f - 0.1), h - 0.14], [k * 0.03, yC - 0.17], 0.16, 0.07 + (k + 1) * 0.006, 13 + k); t([k * 0.62, yt + 0.09], [k * 0.62, yc - 0.07], 0.12, 0.056, 17 + k); } t([-cima(yc) + 0.1, yc], [cima(yc) - 0.1, yc], 0.14, 0.095, 20); t([0, yc + 0.07], [0, yC - 0.2], 0.13, 0.056, 21); }
        const y = h + rh * 0.19; for (let i = 0; i < 4; i++) asse(L, 'tinta', tono(scuri, 0.84 + 0.2 * caso(i + 40)), -0.36 + i * 0.18 + 0.003, -0.18 + i * 0.18 - 0.003, y - 0.32, y + 0.32, 0, 0.045, 0.008); for (const v of [-0.2, 0.2]) asse(L, 'tinta', FERRO, -0.355, 0.2, y + v - 0.016, y + v + 0.016, 0.045, 0.012, 0.004); }); // sportello del fienile
      faccia(L, mat, [w / 2, 0, -f], [-w / 2, 0, -f], [-w / 2, h, -f], [w / 2, h, -f], col);
      const T = tetto(L, w, h, f, rh, o, colT); comignolo(L, w * 0.28, -0.3, h + rh * 0.8 - 0.6, h + rh * 0.8 + 1.05 + 0.2 * caso(77)); grondaia(L, w, f, T, p > 0 ? -1 : 1); if (opz.insegna) insegna(L, p + 1, 3.1, f, opz.insegna);
    });
  }
  // da qui in poi casa() fa la versione bella per il Lotto degli esterni, quella di sempre per gli altri
  casa = function (L, ...r) { return L instanceof LottoFuori ? bella(L, ...r) : semplice(L, ...r); };
  return { bella, semplice, tetto, comignolo, vena: false };
})();
