// MOBILIA: i mobili della cucina e della servitu' come quelli veri. Assi una per una, gambe tornite, traverse, doghe e cerchi, panni piegati.
// I piani dove poggiano le altre cose restano alla stessa altezza e della stessa misura di quelli semplici.
const MOBILIA = {
  FERRO: 0x3a3734,
  pari: (a, b, t = 0.012) => a.every((v, i) => b[i] === null || Math.abs(v - b[i]) < t),
  seme: (...p) => Math.round(p.reduce((s, v, i) => s + v * (13 + i * 24), 0)),
  onda: (x, k) => 0.5 + 0.28 * Math.sin(x * 5.1 + k * 1.7) + 0.22 * Math.sin(x * 12.7 + k * 2.9),
  // la vena corre lungo il pezzo (d) e non lungo le pareti della stanza; o e' un punto dell'asse
  vena(L, o, d, f) {
    const b = L._b('legnoT'), n0 = b.p.length / 3; f(); const O = V(...o).applyMatrix4(L.base), D = V(...d).transformDirection(L.base), e = V(0, 0, 0).crossVectors(D, Math.abs(D.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), g = V(0, 0, 0).crossVectors(D, e), q = V(0, 0, 0), k = O.x * 1.7 + O.y * 2.3 + O.z * 1.3;
    for (let i = n0; i < b.p.length / 3; i++) { q.fromArray(b.p, i * 3).sub(O); b.u[i * 2] = q.dot(D) * 0.8 + k; b.u[i * 2 + 1] = (q.dot(e) + q.dot(g)) * 0.8 + k * 1.31; }
  },
  trave(L, col, p, s, r) { const i = s.indexOf(Math.max(...s)), d = V(+(i === 0), +(i === 1), +(i === 2)); if (r) d.applyEuler(new THREE.Euler(...r)); MOBILIA.vena(L, p, d.toArray(), () => L.add('legnoT', 'box', col, p, s, r)); },
  // un'asse lungo x: spigoli consumati, vena che cambia, tagli di coltello scuri. y e' il piano di sopra
  asse(L, x0, x1, y, h, z0, z1, ...r) { MOBILIA.vena(L, [x0, y, z0], [1, 0, 0], () => MOBILIA.asse0(L, x0, x1, y, h, z0, z1, ...r)); },
  asse0(L, x0, x1, y, h, z0, z1, col, k = 0, o = {}) {
    const { usura = 0.004, c = 0.007, n = 4, tagli = [], mat = 'legnoT', gobba = 0, testa = 0.72 } = o, S = Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, 0, 0]).filter(q => tagli.every(t => Math.abs(q[0] - t) > 0.02));
    tagli.forEach((t, j) => { for (const [d, s] of [[-0.007, 0], [-0.0025, 1], [0.0025, 1], [0.007, 0]]) S.push([t + d, s * (0.45 + 0.55 * caso2(j, k + 11)), 0.011 * (caso2(j, k + 12) - 0.5)]); });
    S.sort((a, b) => a[0] - b[0]); const nv = S.length - 1, b0 = y - h, zm = z0 + (z1 - z0) * 0.34, zn = z0 + (z1 - z0) * 0.67;
    const giro = x => { const a = c + usura * MOBILIA.onda(x, k), b = c + usura * MOBILIA.onda(x + 3, k + 5); return [[z0 + a, y], [zm, y + gobba], [zn, y + gobba], [z1 - b, y], [z1, y - b], [z1, b0 + c], [z1 - c, b0], [z0 + c, b0], [z0, b0 + c], [z0, y - a], [z0 + a, y]]; };
    const tono = x => 0.88 + 0.16 * MOBILIA.onda(x * 0.7, k + 2);
    L.griglia(mat, 10, nv, (u, v) => { const [x, , o2] = S[Math.round(v * nv)], i = Math.round(u * 10), q = giro(x)[i]; return [x + (i < 4 ? o2 * (i - 1.5) : i === 10 ? o2 * -1.5 : 0), q[1], q[0]]; }, (u, v) => { const [x, t] = S[Math.round(v * nv)], i = Math.round(u * 10), su = i < 4 || i === 10; return scuro(col, tono(x) * (t && (i === 1 || i === 2) ? 1 - 0.45 * t : i === 3 || i === 4 || i === 9 || i === 10 || i === 0 ? 1.1 : su ? 1.03 : 0.9)); }, true);
    for (const e of [1, 0]) { const x = e ? x1 : x0, G = giro(x), C = [(z0 + z1) / 2, y - h / 2]; L.griglia(mat, 10, 1, (u, v) => { const q = G[Math.round(u * 10)], m = e ? v : 1 - v; return [x, q[1] + (C[1] - q[1]) * m, q[0] + (C[0] - q[0]) * m]; }, scuro(col, testa)); }
  },
  // un piano di assi accostate, lunghe secondo x, con il buio sotto le fessure
  piano(L, x, y, z, lx, lz, h, n, col, k = 0, o = {}) {
    const f = o.fessura || 0.006, W = []; let tot = 0; for (let i = 0; i < n; i++) { const w = 0.86 + 0.28 * caso2(i, k + 3); W.push(w); tot += w; } let a = z - lz / 2;
    for (let i = 0; i < n; i++) { const b = a + W[i] / tot * lz; MOBILIA.asse(L, x - lx / 2, x + lx / 2, y, h, a + (i ? f / 2 : 0), b - (i < n - 1 ? f / 2 : 0), scuro(col, 0.88 + 0.2 * caso2(i, k + 7)), k + i * 3, { ...o, usura: (o.usura || 0.004) * (i === 0 || i === n - 1 ? 2.4 : 1), tagli: o.tagli ? o.tagli(i) : [] }); a = b; }
    if (n > 1 && !o.aperto) MOBILIA.trave(L, scuro(col, 0.3), [x, y - h - 0.008, z], [lx - 0.12, 0.028, lz - 0.12]);
  },
  // legno tornito fra due punti (dal basso A all'alto B); P e' un profilo [a che punto, raggio]
  tornito(L, A1, B, ...r) { MOBILIA.vena(L, A1, B.map((v, i) => v - A1[i]), () => MOBILIA.tornito0(L, A1, B, ...r)); },
  tornito0(L, A1, B, P, col, lati = 10, mat = 'legnoT', tappo = false) {
    const d = V(B[0] - A1[0], B[1] - A1[1], B[2] - A1[2]), a = d.clone().normalize(), q = (Math.abs(a.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1)), e1 = V(0, 0, 0).crossVectors(a, q).normalize(), e2 = V(0, 0, 0).crossVectors(e1, a), n = P.length - 1;
    L.griglia(mat, lati, n, (u, v) => { const [t, r] = P[Math.round(v * n)], g = u * 6.28318, s = Math.sin(g) * r, c = Math.cos(g) * r; return [A1[0] + d.x * t + e1.x * s + e2.x * c, A1[1] + d.y * t + e1.y * s + e2.y * c, A1[2] + d.z * t + e1.z * s + e2.z * c]; }, (u, v) => { const i = Math.round(v * n), r = P[i][1], m = Math.max(P[Math.max(0, i - 1)][1], P[Math.min(n, i + 1)][1]); return scuro(col, (r < m * 0.8 ? 0.72 : 1) * (0.94 + 0.08 * Math.sin(u * 12.566 + i))); }, true);
    if (tappo) for (const e of [1, 0]) { const [t, r] = P[e ? n : 0]; L.griglia(mat, lati, 1, (u, v) => { const g = u * 6.28318, R = r * (e ? 1 - v : v), s = Math.sin(g) * R, c = Math.cos(g) * R; return [A1[0] + d.x * t + e1.x * s + e2.x * c, A1[1] + d.y * t + e1.y * s + e2.y * c, A1[2] + d.z * t + e1.z * s + e2.z * c]; }, scuro(col, 0.85)); }
  },
  BALAUSTRO: [[0, 0.62], [0.05, 0.9], [0.09, 0.6], [0.16, 0.66], [0.32, 1], [0.44, 0.96], [0.6, 0.66], [0.76, 0.5], [0.84, 0.52], [0.88, 0.86], [0.93, 0.88], [1, 0.6]],
  // gamba di tavolo: piede a cipolla, dado per la traversa, balaustro tornito, dado in alto
  gamba(L, x, z, y1, s, col, lati = 10) {
    const M = MOBILIA, d0 = y1 * 0.1, d1 = d0 + s * 1.05, d2 = y1 - s * 1.7; M.tornito(L, [x, 0, z], [x, d0 + 0.004, z], [[0, s * 0.36], [0.25, s * 0.52], [0.6, s * 0.54], [1, s * 0.34]], scuro(col, 0.85), lati);
    MOBILIA.trave(L, col, [x, (d0 + d1) / 2, z], [s, d1 - d0, s]); M.tornito(L, [x, d1, z], [x, d2, z], M.BALAUSTRO.map(([t, r]) => [t, r * s * 0.5]), col, lati); MOBILIA.trave(L, col, [x, (d2 + y1) / 2, z], [s, y1 - d2, s]);
  },
  // pannello a punta di diamante sulla faccia z = 0 (guarda verso +z), con la cornice intorno
  diamante(L, x, y, w, h, col, p = 0.022) {
    const a = w / 2, b = h / 2, C = [[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], m = Math.min(a, b) * 0.86, I = [[x - a + m, y - b + m], [x + a - m, y - b + m], [x + a - m, y + b - m], [x - a + m, y + b - m]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; L.quad('legnoT', [...C[i], 0.004], [...C[j], 0.004], [...I[j], p], [...I[i], p], undefined, scuro(col, [0.72, 0.95, 1.12, 0.95][i])); } L.quad('legnoT', ...I.map(q => [...q, p]), undefined, scuro(col, 1.05));
  },
  // una faccia intelaiata: montanti, traverse e n pannelli. Faccia verso +z, larga w, da y0 a y1
  telaio(L, w, y0, y1, n, col, m = 0.09, sp = 0.03, col2 = col) {
    for (const [y, k] of [[y0 + m / 2, 0.88], [y1 - m / 2, 1]]) MOBILIA.trave(L, scuro(col, k), [0, y, 0], [w, m, sp]); const passo = (w - m) / n; for (let i = 0; i <= n; i++) MOBILIA.trave(L, scuro(col, 0.94 + 0.1 * caso2(i, n)), [-w / 2 + m / 2 + i * passo, (y0 + y1) / 2, 0.001], [m, y1 - y0 - m * 1.9, sp]);
    for (let i = 0; i < n; i++) MOBILIA.diamante(L, -w / 2 + m / 2 + (i + 0.5) * passo, (y0 + y1) / 2, passo - m, y1 - y0 - m * 2, scuro(col2, 0.95 + 0.1 * caso2(i, n + 4)), 0.024);
  },
  serratura(L, x, y, z = 0.02) { const F = MOBILIA.FERRO; L.add('tinta', 'box', F, [x, y, z], [0.075, 0.1, 0.012]); L.add('tinta', 'box', 0x0c0a09, [x, y - 0.008, z + 0.006], [0.012, 0.034, 0.008]); L.add('tinta', 'palla', 0x55504a, [x, y + 0.034, z + 0.008], [0.009, 0.009, 0.006]); },
  anello(L, x, y, z, r = 0.03) { L.add('tinta', 'palla', MOBILIA.FERRO, [x, y, z], [0.012, 0.012, 0.012]); tuboL(L, 'tinta', Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 6.28318; return [x + Math.sin(a) * r, y - r + Math.cos(a) * r, z + 0.01]; }), 0.0045, MOBILIA.FERRO, 12, 5); },
  // mensola a parete: braccio, montante e saetta curva. (z del muro, z della punta), sotto l'asse di quota y
  reggimensola(L, x, y, zm, zp, h, col) {
    const v = Math.sign(zp - zm), zb = zm + v * 0.025; MOBILIA.trave(L, col, [x, y - h / 2, zb], [0.055, h, 0.05]); MOBILIA.trave(L, col, [x, y - 0.024, (zm + zp) / 2], [0.05, 0.048, Math.abs(zp - zm)]);
    tuboL(L, 'legnoT', [[x, y - h * 0.88, zb + v * 0.01], [x, y - h * 0.62, zm + (zp - zm) * 0.2], [x, y - h * 0.32, zm + (zp - zm) * 0.52], [x, y - 0.026, zm + (zp - zm) * 0.84]], t => 0.021 + 0.006 * Math.sin(t * Math.PI), scuro(col, 0.92), 7, 6);
  },

  tavoloCucina(L) {
    const M = MOBILIA, G = 0x7d5128, X = 51, Z = 35.6;
    M.piano(L, X, 0.92, Z, 4, 1.4, 0.12, 5, 0xb07c46, 4, { n: 12, usura: 0.012, c: 0.008, tagli: i => { const T = []; if (i === 0 || i === 4) for (let j = 0; j < 9; j++) T.push(49.55 + (i ? 1.75 : 0.2) + j * 0.062 + 0.03 * caso2(j, i)); if (i === 2) for (let j = 0; j < 6; j++) T.push(50.35 + j * 0.09 + 0.04 * caso2(j, 9)); return T; } });
    for (const a of [-1.8, 1.8]) for (const b of [-0.5, 0.5]) M.gamba(L, X + a, Z + b, 0.8, 0.16, scuro(G, 0.95 + 0.1 * caso2(a > 0 ? 1 : 0, b > 0 ? 3 : 2)), 12);
    for (const b of [-1, 1]) { MOBILIA.trave(L, scuro(G, 0.92), [X, 0.695, Z + b * 0.52], [3.46, 0.17, 0.045]); for (const c of [-0.85, 0.85]) if (b < 0 || c < 0) L.qui(X + c, 0.695, Z + b * 0.545, b > 0 ? 0 : Math.PI, () => { MOBILIA.trave(L, scuro(G, 1.14), [0, 0, 0.006], [0.72, 0.135, 0.024]); M.tornito(L, [0, 0, 0.015], [0, 0, 0.062], [[0, 0.011], [0.4, 0.012], [0.7, 0.024], [0.92, 0.019], [1, 0.0004]], 0x5d3a20, 9); }); }
    for (const a of [-1.8, 1.8]) { MOBILIA.trave(L, scuro(G, 0.92), [X + a, 0.695, Z], [0.045, 0.17, 0.86]); MOBILIA.trave(L, scuro(G, 0.88), [X + a, 0.164, Z], [0.07, 0.09, 0.86]); } M.asse(L, X - 1.78, X + 1.78, 0.2, 0.075, Z - 0.05, Z + 0.05, scuro(G, 0.9), 8, { n: 8, usura: 0.014, c: 0.008 });
  },
  mensolaCucina(L, y) { const M = MOBILIA; M.piano(L, 45.8, y + 0.03, 41.4, 2.6, 0.5, 0.06, 2, 0x855730, Math.round(y * 5), { n: 5, usura: 0.006, aperto: true }); for (const x of [44.66, 45.85, 46.98]) M.reggimensola(L, x, y - 0.031, 41.85, 41.2, 0.34, 0x6b4323); MOBILIA.trave(L, 0x6b4323, [45.8, y - 0.075, 41.832], [2.5, 0.07, 0.03]); },

  // rastrelliera del pane: montanti, pioli, tre piani d'assi, croce dietro
  rastrelliera(L) {
    const M = MOBILIA, G = 0x7d5128; for (const x of [58.7, 61.3]) { for (const z of [28.215, 28.985]) { MOBILIA.trave(L, scuro(G, 0.92 + 0.12 * caso2(Math.round(x), Math.round(z))), [x, 1.08, z], [0.085, 2.16, 0.08]); M.tornito(L, [x, 2.158, z], [x, 2.25, z], [[0, 0.022], [0.2, 0.024], [0.5, 0.036], [0.8, 0.028], [1, 0.0004]], G, 8); } for (const y of [0.28, 0.855, 1.405, 1.955]) MOBILIA.trave(L, scuro(G, 0.86), [x, y, 28.6], [0.05, 0.075, 0.66]); }
    for (const s of [-1, 1]) MOBILIA.trave(L, scuro(G, 0.8 + 0.06 * s), [60, 0.98, 28.15 - s * 0.012], [2.98, 0.07, 0.02], [0, 0, s * 0.545]); MOBILIA.trave(L, scuro(G, 0.86), [60, 0.28, 28.24], [2.52, 0.075, 0.04]);
  },
  pianoPane(L, y) { MOBILIA.piano(L, 60, y + 0.035, 28.6, 2.6, 0.8, 0.07, 3, 0xa87440, Math.round(y * 7), { n: 5, usura: 0.006, aperto: true, fessura: 0.012 }); MOBILIA.trave(L, 0x5d3a20, [60, y - 0.055, 28.6], [0.07, 0.04, 0.76]); },
  // madia: il coperchio piatto e' il piano dove si impasta, sotto c'e' la vasca svasata su quattro gambe
  madia(L) {
    const M = MOBILIA, col = 0xa5713c; L.qui(64.6, 0, 35, Math.PI / 2, () => {
      M.piano(L, 0, 0.9, 0, 2.4, 1.2, 0.1, 4, 0xc79a62, 6, { n: 8, usura: 0.01, c: 0.008, tagli: i => (i === 1 || i === 2 ? Array.from({ length: 5 }, (_, j) => -0.5 + i * 0.35 + j * 0.055 + 0.02 * caso2(j, i)) : []) });
      const A1 = [1.12, 0.53, 0.79], B = [0.86, 0.33, 0.37], P = (a, b, q) => [a * q[0], q[2], b * q[1]], F = [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]];
      M.vena(L, [0, 0.4, 0], [1, 0, 0], () => F.forEach(([a, b], f) => { const n = 3; for (let i = 0; i < n; i++) { const q = t => A1.map((v, e) => B[e] + (v - B[e]) * t), g = 0.012, u = q(i ? i / n + g : 0), w = q((i + 1) / n - g); L.quad('legnoT', P(...a, u), P(...b, u), P(...b, w), P(...a, w), undefined, scuro(col, (f % 2 ? 0.82 : 0.94) + 0.1 * caso2(i, f))); } L.quad('legnoT', P(...a, B.map((v, e) => (e < 2 ? v - 0.008 : v))), P(...b, B.map((v, e) => (e < 2 ? v - 0.008 : v))), P(...b, A1.map((v, e) => (e < 2 ? v - 0.008 : v))), P(...a, A1.map((v, e) => (e < 2 ? v - 0.008 : v))), undefined, scuro(col, 0.3)); }));
      L.quad('legnoT', P(-1, -1, B), P(1, -1, B), P(1, 1, B), P(-1, 1, B), undefined, scuro(col, 0.6));
      for (const a of [-1, 1]) { for (const b of [-1, 1]) { M.tornito(L, [a * 1.0, 0, b * 0.5], [a * 0.93, 0.8, b * 0.44], [[0, 0.034], [0.03, 0.044], [0.1, 0.03], [0.2, 0.036], [0.42, 0.05], [0.55, 0.044], [0.62, 0.034], [0.66, 0.05], [0.7, 0.05], [0.74, 0.044], [1, 0.044]], 0x7d5128, 10); M.tornito(L, P(a, b, [0.862, 0.332, 0.372]), P(a, b, [1.12, 0.53, 0.79]), [[0, 0.015], [1, 0.015]], scuro(col, 0.7), 6); } MOBILIA.trave(L, 0x7d5128, [a * 1.058, 0.66, 0], [0.05, 0.045, 0.36]); MOBILIA.trave(L, 0x7d5128, [a * 0.985, 0.17, 0], [0.05, 0.065, 0.95]); } MOBILIA.trave(L, 0x7d5128, [0, 0.17, 0], [1.96, 0.06, 0.05]);
    });
  },
  scaffaleDispensa(L) {
    const M = MOBILIA, G = 0x6b4323; for (const x of [67.92, 70.18, 72.08]) { for (const z of [26.43, 27.075]) { MOBILIA.trave(L, scuro(G, 0.95 + 0.14 * caso2(Math.round(x * 3), Math.round(z))), [x, 1.13, z], [0.062, 2.26, 0.062]); } for (const y of [0.735, 1.435, 2.135]) { MOBILIA.trave(L, scuro(G, 0.86), [x, y, 26.75], [0.05, 0.058, 0.6]); } MOBILIA.trave(L, scuro(G, 0.86), [x, 0.16, 26.75], [0.045, 0.06, 0.6]); }
    for (const [x, s] of [[67.92, 1], [72.08, -1]]) for (const y of [0.765, 1.465, 2.165]) tuboL(L, 'legnoT', [[x + s * 0.028, y - 0.26, 27.075], [x + s * 0.08, y - 0.13, 27.075], [x + s * 0.25, y + 0.018, 27.075]], 0.017, scuro(G, 1.1), 5, 5); MOBILIA.trave(L, scuro(G, 0.8), [70, 0.16, 26.43], [4.1, 0.07, 0.03]);
  },
  pianoDispensa(L, y) { MOBILIA.piano(L, 70, y + 0.035, 26.75, 4.4, 0.7, 0.07, 3, 0x8f6036, Math.round(y * 9), { n: 7, usura: 0.007, aperto: true }); },

  // ---- lavanderia ----
  tinozza(L) { // doghe, due cerchi di ferro, le doghe alte ai lati tengono il bastone per portarla
    const n = 34, S = [0, 0.05, 0.95], col = 0xa9794a, alta = i => ([7, 9, 24, 26].includes(i) ? 0.985 : 0.8), punto = i0 => { const i = i0 % 3, st = Math.floor(i0 / 3) % n; return [(Math.floor(i0 / 3) + S[i]) / n * 6.28318, i ? 1 : 0, st]; };
    const E = (a, b, g, y) => [Math.sin(g) * a, y, Math.cos(g) * b], tono = st => 0.8 + 0.3 * caso2(st, 5), R = y => 1.225 + 0.055 * y / 0.8;
    L.qui(88, 0, 37.9, 0, () => {
      const nu = n * 3; L.griglia('legnoT', nu, 3, (u, v) => { const [g, k, st] = punto(Math.round(u * nu)), y = [0, 0.3, 0.74, alta(st)][Math.round(v * 3)], r = R(y) - (k ? 0 : 0.012); return E(r, r - 0.335, g, y); }, (u, v) => { const [, k, st] = punto(Math.round(u * nu)); return scuro(col, tono(st) * (k ? 1 : 0.5) * (v < 0.2 ? 0.62 : 1)); }, true);
      L.griglia('legnoT', nu, 1, (u, v) => { const [g, , st] = punto(nu - Math.round(u * nu)), y = v ? alta(st) : 0.5, r = R(y) - 0.062; return E(r, r - 0.335, g, y); }, (u, v) => { const [, k, st] = punto(nu - Math.round(u * nu)); return scuro(col, tono(st) * (k ? 0.72 : 0.4) * (v ? 1 : 0.6)); }, true);
      L.griglia('legnoT', nu, 1, (u, v) => { const [g, k, st] = punto(Math.round(u * nu)), y = alta(st), r = R(y) - 0.062 * v - (v ? 0 : k ? 0 : 0.012); return E(r, r - 0.335, g, y); }, u => scuro(col, tono(punto(Math.round(u * nu))[2]) * 1.12), true);
      for (const y of [0.13, 0.6]) L.griglia('tinta', 44, 3, (u, v) => { const j = Math.round(v * 3), Y = y + [0, 0.006, 0.05, 0.056][j], r = R(Y) + [-0.004, 0.011, 0.011, -0.004][j], g = u * 6.28318; return E(r, r - 0.335, g, Y); }, u => scuro(0x4a4643, 0.85 + 0.3 * MOBILIA.onda(u * 9, 1)), true);
      for (const s of [-1, 1]) MOBILIA.tornito(L, [s * 1.236, 0.9, -0.29], [s * 1.236, 0.9, 0.29], [[0, 0.018], [0.02, 0.026], [0.3, 0.022], [0.5, 0.026], [0.7, 0.022], [0.98, 0.026], [1, 0.018]], 0x7d5128, 8, 'legnoT', true);
    });
  },
  bolla(L, x, y, z, r, k) { L.griglia('buccia', r > 0.02 ? 8 : 6, 2, (u, v) => { const g = u * 6.28318 + k, t = 0.5 + v * 1.07; return [x + Math.sin(g) * Math.cos(t) * r, y + (Math.sin(t) - 0.48) * r, z + Math.cos(g) * Math.cos(t) * r]; }, (u, v) => { const h = 0.03 * Math.sin(u * 6.28 + k); return [0.97 + h, 1, 1 - h]; }, true); },
  schiuma(L, x, y, z, k) { // schiuma bassa dall'orlo frastagliato, fitta di bollicine
    const a0 = k * 2.1, R = a => 0.17 + 0.03 * Math.sin(a * 2 + a0) + 0.02 * Math.sin(a * 3 + a0 * 2) + 0.012 * Math.sin(a * 7 + a0), H = 0.02 + 0.014 * caso2(k, 4); L.griglia('buccia', 24, 3, (u, v) => { const g = u * 6.28318, i = Math.round(v * 3), r = R(g) * [1.12, 0.9, 0.5, 0][i], X = Math.sin(g) * r, Z = Math.cos(g) * r * 0.86; return [x + X, y + H * [0.05, 0.62, 1, 1.1][i] + (i === 1 || i === 2 ? 0.006 * Math.sin(X * 70 + k) * Math.sin(Z * 65 + a0) : 0), z + Z]; }, (u, v) => { const c = 0.84 + 0.1 * v; return [c * 0.98, c, c]; }, true);
    for (let i = 0; i < 11; i++) { const g = i * 2.4 + k, q = i < 5 ? 0.95 : i < 9 ? 0.62 : 0.25, r = (0.014 + 0.024 * Math.pow(caso2(i, k + 6), 2)) * (i < 5 ? 0.9 : 1); MOBILIA.bolla(L, x + Math.sin(g) * R(g) * q, y + H * (i < 5 ? 0.45 : i < 9 ? 0.86 : 1.02), z + Math.cos(g) * R(g) * q * 0.86, r, i); }
  },
  // un panno piegato: il dorso della piega guarda avanti (+z), di fianco si vedono i giri della stoffa
  panno(L, x, y, z, w, h, d, col, k) {
    const c = h * 0.42, P = [[-d / 2 + c, h], [0, h * 1.02], [d / 2 - c, h], [d / 2 - c * 0.25, h * 0.82], [d / 2, h * 0.5], [d / 2 - c * 0.25, h * 0.18], [d / 2 - c, 0], [-d / 2 + c, 0], [-d / 2, h * 0.5], [-d / 2 + c, h]], n = 9, a = (caso2(k, 3) - 0.5) * 0.07;
    L.qui(x + (caso2(k, 1) - 0.5) * 0.02, y, z + (caso2(k, 2) - 0.5) * 0.025, a, () => { L.griglia('stoffaMob', n, 2, (u, v) => { const [zz, yy] = P[Math.round(u * n)]; return [(v - 0.5) * w, yy - (v === 0.5 && yy > h * 0.6 ? 0.003 : 0), zz]; }, u => { const i = Math.round(u * n); return scuro(col, i > 5 && i < 9 ? 0.6 : i === 4 ? 0.98 : 0.9); }, true); for (const e of [1, 0]) L.griglia('stoffaMob', n, 1, (u, v) => { const [zz, yy] = P[Math.round(u * n)], m = e ? v : 1 - v; return [(e ? 0.5 : -0.5) * w - (e ? 1 : -1) * 0.006 * m, yy + (h * 0.5 - yy) * m, zz + (zz > 0 ? (d * 0.3 - zz) : (-d * 0.36 - zz)) * m]; }, (u, v) => scuro(col, (e ? v : 1 - v) > 0.5 ? 0.42 : 0.92)); });
  },
  pila(L, x, y, z, w, h, d, col, k) { const n = 4 + k % 2, H = []; let t = 0; for (let i = 0; i < n; i++) { const q = 0.8 + 0.4 * caso2(i, k); H.push(q); t += q; } let yy = y; for (let i = 0; i < n; i++) { const q = H[i] / t * h; MOBILIA.panno(L, x, yy, z, w * (0.9 + 0.09 * caso2(i, k + 1)), q * 0.985, d * (0.9 + 0.09 * caso2(i, k + 2)), scuro(col, 0.93 + 0.09 * caso2(i, k + 4)), k * 7 + i); yy += q; } },
  scaffaleBiancheria(L) { const G = 0x6b4323; for (const x of [85.14, 88.06]) { for (const z of [26.34, 27.06]) MOBILIA.trave(L, scuro(G, 0.95 + 0.14 * caso2(Math.round(x), Math.round(z * 2))), [x, 0.91, z], [0.06, 1.82, 0.06]); for (const y of [0.435, 1.035, 1.635]) MOBILIA.trave(L, scuro(G, 0.86), [x, y, 26.7], [0.045, 0.058, 0.7]); MOBILIA.trave(L, scuro(G, 0.86), [x, 0.14, 26.7], [0.045, 0.06, 0.7]); } for (const s of [1, -1]) tuboL(L, 'legnoT', [[86.6 - s * 1.43, 0.2, 27.06], [86.6 - s * 1.38, 0.33, 27.06], [86.6 - s * 1.17, 0.485, 27.06]], 0.017, G, 5, 5);},
  sapone(L, z, col, k) { for (let i = 0; i < 3; i++) { const su = i === 2; L.add('buccia', 'box', scuro(col, 0.92 + 0.12 * caso2(i, k)), su ? [91.6, 1.121, z] : [91.6 + (i ? 0.056 : -0.058), 1.0755, z + 0.008 * (caso2(i, k + 1) - 0.5)], su ? [0.19, 0.078, 0.088] : [0.1, 0.08, 0.19], [0, su ? 0.25 * (caso2(k, 8) - 0.3) : 0.08 * (caso2(i, k + 3) - 0.5), 0]); } },
  corda(L, z) { const G = 0.03; tuboL(L, 'tinta', Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [84.16 + 7.68 * t, 2.31 - G * Math.sin(t * Math.PI), z]; }), 0.0085, 0xc9b284, 12, 5); for (const x of [84.18, 91.82]) tuboL(L, 'tinta', Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 6.28318; return [x, 2.31 + Math.cos(a) * 0.028, z + Math.sin(a) * 0.028]; }), 0.005, MOBILIA.FERRO, 9, 5); },
  lenzuolo(L, x, z, k) { // cade a pieghe dai due lati della corda, tenuto da tre mollette di legno
    const cy = X => 2.31 - 0.03 * Math.sin((X - 84.16) / 7.68 * Math.PI) + 0.016, V1 = [0, 0.18, 0.38, 0.58, 0.76, 0.9, 0.975, 1], n = 11, g = [0, 1, 2].map(i => caso2(i, k) * 6); L.griglia('stoffaMob', 26, n, (u, v) => { const j = Math.round(v * n), davanti = j <= 7, t = davanti ? V1[j] : [0.97, 0.82, 0.62, 0.44][j - 8], giu = 1 - t, s = davanti ? 1 : -1, X = x - 0.5 + u + 0.018 * Math.sin(v * 7 + u * 3) * giu, cade = 0.006 * Math.pow(Math.sin(u * 2 * Math.PI), 2) * (1 - giu * 0.7), onda = (0.034 + 0.05 * giu) * (Math.sin(u * 15 + g[0] + t) * 0.6 + Math.sin(u * 26 + g[1] - t * 2) * 0.3) + 0.03 * giu * Math.sin(u * 5 + g[2]), sotto2 = 0.022 * Math.sin(u * 9 + g[1]) * giu; return [X, 1.145 + t * (cy(X) - 1.145) - cade - sotto2, z + (j === 7 ? 0 : s * (0.012 + 0.03 * giu)) + onda * Math.min(1, giu * 5)]; }, (u, v) => { const j = Math.round(v * n), o = Math.sin(u * 15 + g[0]) * 0.6 + Math.sin(u * 26 + g[1]) * 0.3; return scuro(0xfaf6ea, (j > 7 ? 0.82 : 0.88) + 0.17 * o * Math.min(1, Math.abs(v - 0.636) * 6)); });
    for (const t of [0.03, 0.5, 0.97]) { const X = x - 0.5 + t, y = cy(X); for (const s of [-1, 1]) MOBILIA.trave(L, 0xc9a26a, [X, y - 0.012, z + s * 0.019], [0.014, 0.105, 0.009], [s * 0.07, 0, 0]); MOBILIA.trave(L, 0xb98a52, [X, y + 0.036, z], [0.017, 0.022, 0.034]); }
  },
  fornello(L) { // muratura a conci, bocca ad arco con la grata, piastra di ferro
    const X = 91.2, Z = 27.4, F = MOBILIA.FERRO, col = [0x8d8880, 0x7a756e, 0x989389, 0x837b70]; L.add('tinta', 'box', 0x5a544c, [X + 0.132, 0.46, Z], [0.83, 0.92, 1.15]);
    const conci = (w, faccia, bocca) => { for (let r = 0; r < 5; r++) { const y = 0.095 + r * 0.183; let a = -w / 2, i = 0; while (a < w / 2 - 0.01) { let p = a + 0.24 + 0.14 * caso2(i + r * 7, faccia + 2) - (i === 0 && r % 2 ? 0.1 : 0); if (w / 2 - p < 0.14) p = w / 2; const m = bocca && r < 4 ? (r === 3 ? 0.19 : 0.25) : 0; for (const [s, e] of m ? [[a, Math.min(p, -m)], [Math.max(a, m), p]] : [[a, p]]) if (e - s > 0.05) L.add('tinta', 'box', scuro(col[Math.floor(caso2(i + r * 5, faccia) * 4)], (r === 4 && bocca && Math.abs(s + e) < 0.5 ? 0.6 : 1) * (0.92 + 0.14 * caso2(r, i + faccia))), [(s + e) / 2, y, 0], [e - s - 0.014, 0.17, 0.034]); a = p; i++; } } };
    L.qui(X - 0.523, 0, Z, -Math.PI / 2, () => { conci(1.2, 1, true); for (const s of [-1, 1]) { L.add('tinta', 'box', 0x5a544c, [s * 0.4275, 0.46, -0.13], [0.295, 0.92, 0.22]); L.quad('tinta', [s * 0.274, 0.02, s < 0 ? -0.02 : -0.234], [s * 0.274, 0.02, s < 0 ? -0.234 : -0.02], [s * 0.274, 0.71, s < 0 ? -0.234 : -0.02], [s * 0.274, 0.71, s < 0 ? -0.02 : -0.234], undefined, 0x221a15); }
      L.add('tinta', 'box', 0x5a544c, [0, 0.815, -0.13], [0.57, 0.21, 0.22]); L.griglia('tinta', 12, 1, (u, v) => { const a = Math.PI * (1 - u), x = Math.cos(a) * 0.285; return [x, v ? 0.72 : 0.4 + Math.sin(a) * 0.285, -0.02]; }, 0x4a443d); L.quad('tinta', [-0.28, 0.02, -0.234], [0.28, 0.02, -0.234], [0.28, 0.72, -0.234], [-0.28, 0.72, -0.234], undefined, 0x140f0c); L.add('tinta', 'box', 0x2a221c, [0, 0.06, -0.125], [0.55, 0.1, 0.21]);
      L.add('luce', 'sfera', 0xff5a18, [0, 0.112, -0.125], [0.2, 0.03, 0.075]); for (const [a, b] of [[[-0.2, 0.14, -0.17], [0.15, 0.155, -0.08]], [[0.21, 0.14, -0.18], [-0.1, 0.19, -0.1]]]) MOBILIA.tornito(L, a, b, [[0, 0.028], [0.5, 0.031], [1, 0.026]], 0x3a2a20, 8, 'tinta', true); for (const [x, h, w] of [[0, 0.34, 0.24], [-0.1, 0.25, 0.18], [0.1, 0.28, 0.18]]) fiamma(L, x, 0.12, -0.12 + x * 0.2, h, w); for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9; L.add('tinta', 'box', scuro(col[i * 3 % 4], 0.86 + 0.12 * caso2(i, 9)), [Math.cos(a) * 0.3, 0.4 + Math.sin(a) * 0.3, 0.022], [0.108, i === 4 ? 0.15 : 0.125, 0.05], [0, 0, a - 1.5708]); } L.add('tinta', 'box', scuro(col[0], 0.9), [0, 0.105, 0.03], [0.62, 0.055, 0.09]); for (let i = 0; i < 6; i++) L.add('tinta', 'asta', F, [-0.19 + i * 0.076, 0.25, 0.06], [0.009, 0.24, 0.009]); for (const y of [0.17, 0.35]) L.add('tinta', 'box', F, [0, y, 0.06], [0.48, 0.018, 0.014]); });
    for (const s of [-1, 1]) L.qui(X + 0.01, 0, Z + s * 0.583, s > 0 ? 0 : Math.PI, () => conci(1.07, s + 5, false)); L.add('tinta', 'box', F, [X, 0.965, Z], [1.12, 0.07, 1.22]); L.add('tinta', 'toro', 0x55504a, [X, 1.004, Z], [0.33, 0.35, 0.33]);
  },

  // ---- locanda ----
  tavoloTondo(L, x, z) {
    const M = MOBILIA, R = 0.95, col = 0xa3703c, k = Math.round(x * 3), n = 7; M.bugia(L, x, 0.84, z, 0x9aa0a4); L.qui(x, 0, z, k * 0.7, () => {
      let a = -R + 0.004; for (let i = 0; i < n; i++) { const b = i === n - 1 ? R - 0.004 : a + 2 * R / n * (0.9 + 0.2 * caso2(i, k)), z0 = a + (i ? 0.003 : 0), z1 = b - (i < n - 1 ? 0.003 : 0), t = scuro(col, 0.86 + 0.24 * caso2(i, k + 2)); M.vena(L, [0, 0.84, z0], [1, 0, 0], () => L.griglia('legnoT', 8, 5, (u, v) => { const j = Math.round(v * 5), Z = z1 + (z0 - z1) * [0, 0.05, 0.35, 0.65, 0.95, 1][j], h = Math.sqrt(Math.max(0, (R - 0.004) ** 2 - Z * Z)); return [(u * 2 - 1) * h, 0.84 - (j % 5 ? 0 : 0.005), Z]; }, (u, v) => scuro(t, (v === 0 || v === 1 ? 0.55 : 0.94) + 0.09 * M.onda(u * 2 + v, i)))); a = b; }
      L.griglia('legnoT', 36, 4, (u, v) => { const g = u * 6.28318, j = Math.round(v * 4), r = R - [0.02, 0.004, 0, 0.004, 0.05][j]; return [Math.sin(g) * r, [0.76, 0.77, 0.83, 0.838, 0.8315][j], Math.cos(g) * r]; }, u => scuro(col, 0.84 + 0.14 * M.onda(u * 5, k)), true); L.griglia('legnoT', 36, 1, (u, v) => { const g = -u * 6.28318, r = (R - 0.02) * (1 - v); return [Math.sin(g) * r, 0.76, Math.cos(g) * r]; }, scuro(col, 0.5)); L.add('tinta', 'disco', 0x24180e, [0, 0.829, 0], [0.94, 1, 0.94]);
      L.qui(0, 0, 0, 0.4, () => { for (const a2 of [-1, 1]) { for (const b of [-1, 1]) M.gamba(L, a2 * 0.42, b * 0.42, 0.76, 0.1, scuro(0x7d5128, 0.94 + 0.1 * caso2(a2 + 2, b + k)), 10); MOBILIA.trave(L, 0x704824, [a2 * 0.42, 0.7, 0], [0.035, 0.1, 0.76]); MOBILIA.trave(L, 0x704824, [0, 0.7, a2 * 0.42], [0.76, 0.1, 0.035]); MOBILIA.trave(L, 0x67411f, [a2 * 0.42, 0.13, 0], [0.05, 0.055, 0.76]); } MOBILIA.trave(L, 0x67411f, [0, 0.13, 0], [0.8, 0.055, 0.06]); });
    });
  },
  bugia(L, x, y, z, col) { MOBILIA.tornito(L, [x, y, z], [x, y + 0.045, z], [[0, 0.07], [0.12, 0.074], [0.25, 0.066], [0.4, 0.034], [0.8, 0.036], [1, 0.04]], col, 12, 'oro', true); },
  sgabelloTondo(L, x, z) { const k = Math.abs(Math.round(x * 31 + z * 17)), col = scuro([0x8f6036, 0x7d5128, 0x9c6b38][k % 3], 0.95 + 0.12 * caso2(k, 1)); L.qui(x, 0, z, k * 1.3, () => { L.griglia('legnoT', 16, 6, (u, v) => { const g = u * 6.28318, j = Math.round(v * 6), r = [0.19, 0.217, 0.22, 0.209, 0.14, 0.06, 0.001][j] * (1 + 0.012 * Math.sin(g * 3 + k)), y = [0.41, 0.42, 0.474, 0.49, 0.484, 0.48, 0.48][j]; return [Math.sin(g) * r, y, Math.cos(g) * r]; }, (u, v) => scuro(col, (v < 0.3 ? 0.84 : v > 0.6 ? 1.1 : 1) * (0.92 + 0.14 * MOBILIA.onda(Math.sin(u * 6.28318) * 2, k))), true); L.griglia('legnoT', 16, 1, (u, v) => { const g = -u * 6.28318, r = 0.19 * (1 + 0.012 * Math.sin(g * 3 + k)) * (1 - v); return [Math.sin(g) * r, 0.41, Math.cos(g) * r]; }, scuro(col, 0.5)); for (let i = 0; i < 3; i++) { const g = i * 2.0944, s = Math.sin(g), c = Math.cos(g); MOBILIA.tornito(L, [s * 0.2, 0, c * 0.2], [s * 0.115, 0.415, c * 0.115], [[0, 0.015], [0.3, 0.023], [0.62, 0.024], [1, 0.018]], scuro(col, 0.8), 7); } }); },
  bancone(L) {
    const M = MOBILIA, G = 0x7d5128; MOBILIA.trave(L, scuro(G, 0.62), [116.4, 0.56, 73.4], [0.84, 1.04, 4.94]); L.qui(115.965, 0, 73.4, -Math.PI / 2, () => { M.telaio(L, 5, 0.08, 1.07, 6, G, 0.1, 0.03, 0x8f6036); MOBILIA.trave(L, scuro(G, 0.7), [0, 0.045, 0.012], [5.04, 0.09, 0.05]); MOBILIA.trave(L, scuro(G, 1.1), [0, 1.055, 0.022], [5.04, 0.035, 0.045]); });
    L.qui(116.835, 0, 73.4, Math.PI / 2, () => { for (const y of [0.13, 1.02]) MOBILIA.trave(L, scuro(G, 0.9), [0, y, 0], [5, 0.1, 0.03]); for (let i = 0; i < 5; i++) MOBILIA.trave(L, scuro(G, 0.9), [-2.45 + i * 1.225, 0.575, 0], [0.1, 0.8, 0.03]); }); for (const s of [-1, 1]) L.qui(116.4, 0, 73.4 + s * 2.485, s > 0 ? 0 : Math.PI, () => M.telaio(L, 0.9, 0.08, 1.07, 1, G, 0.1, 0.03, 0x8f6036));
  },
  pianoBancone(L) { L.qui(116.4, 0, 73.4, Math.PI / 2, () => MOBILIA.piano(L, 0, 1.16, 0, 5.2, 1.1, 0.08, 3, 0xa3703c, 12, { n: 10, usura: 0.011, c: 0.008, aperto: true })); },
  cassapanca(L) { // cassone da sedersi: coperchio d'assi, tre pannelli a punta di diamante, cerniere dietro e serratura
    const M = MOBILIA, G = 0x6b4323; MOBILIA.trave(L, scuro(G, 0.7), [105.2, 0.45, 68], [0.9, 0.72, 2.1]); L.qui(105.2, 0, 68, Math.PI / 2, () => { M.piano(L, 0, 0.9, 0, 2.2, 1, 0.055, 3, 0x855730, 21, { n: 6, usura: 0.009, aperto: true }); L.qui(0, 0, 0.455, 0, () => { M.telaio(L, 2.12, 0.12, 0.84, 3, 0x74492a, 0.095, 0.03, 0x855730); M.serratura(L, 0, 0.78); MOBILIA.trave(L, scuro(G, 0.8), [0, 0.1, 0.012], [2.18, 0.07, 0.05]); }); for (const s of [-1, 1]) { L.qui(s * 1.055, 0, 0, s * Math.PI / 2, () => M.telaio(L, 0.9, 0.12, 0.84, 1, 0x74492a, 0.095, 0.03, 0x855730)); for (const b of [-1, 1]) MOBILIA.trave(L, scuro(G, 0.75), [s * 1.0, 0.04, b * 0.4], [0.14, 0.08, 0.14]); L.add('tinta', 'box', M.FERRO, [s * 0.7, 0.872, -0.503], [0.05, 0.07, 0.01]); } L.add('tinta', 'box', M.FERRO, [0, 0.866, 0.504], [0.046, 0.062, 0.012]); L.add('tinta', 'box', M.FERRO, [0, 0.83, 0.496], [0.034, 0.03, 0.026]); });
  },
  carte(L, x, z, k) { // carte vere, con i semi rossi e neri, in fila davanti a chi gioca
    const n = 3, y0 = 0.8445, W = 0.031, H = 0.046; for (let i = 0; i < n; i++) L.qui(x + (i - 1) * 0.076, y0 + i * 0.0045, z + 0.05 * (caso2(i, k) - 0.5), (1 - i) * 0.12 + 0.16 * (caso2(i, k + 1) - 0.5), () => { const Q = (a, b, w, h, y, c) => L.quad('petali', [a - w, y, b + h], [a + w, y, b + h], [a + w, y, b - h], [a - w, y, b - h], undefined, c), S = (a, b, s, c) => L.quad('petali', [a, 0.004, b + s * 1.25], [a + s, 0.004, b], [a, 0.004, b - s * 1.25], [a - s, 0.004, b], undefined, c), dorso = i === 1 && k !== 1, c = (i + k) % 2 ? 0xb02828 : 0x1c1a1c; Q(0, 0, W, H, 0, 0xfbf5e4); if (dorso) { Q(0, 0, W - 0.005, H - 0.005, 0.004, 0x8c3a34); return; } const P = [[[0, 0]], [[0, -0.02], [0, 0.02]], [[-0.012, -0.024], [0.012, -0.024], [0, 0], [-0.012, 0.024], [0.012, 0.024]], [[-0.012, -0.022], [0.012, -0.022], [-0.012, 0.022], [0.012, 0.022]]][(i + k) % 4]; for (const [a, b] of P) S(a, b, P.length === 1 ? 0.014 : 0.0075, c); });
  },

  // ---- alloggi ----
  letto(L, x, z, col, k) { // branda di assi: testiera, pagliericcio, coperta che scende dai lati col lenzuolo rivoltato
    const M = MOBILIA, G = scuro(0x7d5128, 0.9 + 0.2 * caso2(k, 1)); L.qui(x, 0, z, 0, () => {
      for (const a of [-1, 1]) { for (const b of [-1, 1]) { const h = b > 0 ? 0.97 : 0.68; MOBILIA.trave(L, G, [a * 0.44, h / 2, b * 0.98], [0.075, h, 0.075]); M.tornito(L, [a * 0.44, h - 0.002, b * 0.98], [a * 0.44, h + 0.06, b * 0.98], [[0, 0.022], [0.2, 0.02], [0.55, 0.036], [0.85, 0.024], [1, 0.0004]], G, 8); } L.qui(a * 0.47, 0, 0, Math.PI / 2, () => M.asse(L, -0.95, 0.95, 0.36, 0.16, -0.02, 0.02, G, k + a, { n: 3 })); }
      M.asse(L, -0.41, 0.41, 0.62, 0.17, 0.965, 0.995, G, k + 2, { n: 3 }); M.asse(L, -0.41, 0.41, 0.84, 0.19, 0.965, 0.995, scuro(G, 1.1), k + 3, { n: 3 }); M.asse(L, -0.41, 0.41, 0.6, 0.26, -0.995, -0.965, G, k + 4, { n: 3 });
      M.asse(L, -0.455, 0.455, 0.53, 0.18, -0.95, 0.95, 0xe8dcc0, k, { mat: 'juta', c: 0.035, usura: 0.02, n: 5, gobba: 0.012, testa: 0.9 });
      const P = [[-0.53, 0.27], [-0.522, 0.36], [-0.512, 0.47], [-0.46, 0.555], [-0.3, 0.572], [-0.1, 0.565], [0.1, 0.572], [0.3, 0.57], [0.46, 0.555], [0.512, 0.47], [0.522, 0.36], [0.53, 0.27]], telo2 = (z0, z1, nv, c, su, corto) => L.griglia('stoffaMob', 22, nv, (u, v) => { const t = u * 11, i = Math.min(10, Math.floor(t)), f = t - i, X = P[i][0] + (P[i + 1][0] - P[i][0]) * f, Y = P[i][1] + (P[i + 1][1] - P[i][1]) * f, lato2 = Math.max(0, 0.5 - Y) / 0.23, Z = z0 + (z1 - z0) * v; return [X + Math.sign(X) * (su + lato2 * 0.016 * (1 + Math.sin(Z * 17 + k + (X > 0 ? 2 : 0)))), Y + su + (lato2 ? lato2 * (corto + 0.02 * Math.sin(Z * 6 + k)) : 0.01 * Math.sin(Z * 7 + X * 6 + k)), Z]; }, c);
      telo2(0.24, -0.94, 11, (u, v) => { const z2 = 0.24 - 1.18 * v, riga = Math.round(v * 11); return scuro(col, (0.86 + 0.1 * Math.sin(z2 * 17 + k + (u > 0.5 ? 2 : 0)) * (Math.abs(u - 0.5) > 0.3 ? 1 : 0.4)) * (riga === 1 || riga === 10 ? 1.35 : 1)); }, 0, 0); telo2(0.34, 0.12, 2, (u, v) => scuro(0xf4eedd, 0.9 + 0.1 * v), 0.012, 0.04);
      L.griglia('stoffaMob', 16, 8, (u, v) => { const g = u * 6.28318, t = v * Math.PI, e = q => Math.sign(q) * Math.pow(Math.abs(q), 0.62), s = Math.pow(Math.sin(t), 0.55), a = e(Math.sin(g)), b = e(Math.cos(g)), an = Math.abs(a * b); return [a * s * 0.35 * (1 + 0.05 * an), 0.605 - Math.cos(t) * 0.085 * (1 - 0.35 * an * s) * (v > 0.5 ? 1 - 0.25 * Math.exp(-(a * a + b * b) * s * 6) : 0.8), 0.72 + b * s * 0.205 * (1 + 0.05 * an)]; }, (u, v) => scuro(0xfaf6ea, 0.8 + 0.2 * v + 0.03 * Math.sin(u * 40)), true);
    });
  },
  cassetta(L, x, z, k) { const M = MOBILIA, c = scuro(0x7d5128, 0.9 + 0.2 * caso2(k, 4)); L.qui(x, 0, z, 0, () => { for (let i = 0; i < 2; i++) M.asse(L, -0.262, 0.262, 0.2 + i * 0.186, 0.18, -0.225, 0.225, scuro(c, 0.95 + 0.1 * i), k + i, { n: 2, c: 0.005 }); M.asse(L, -0.275, 0.275, 0.47, 0.075, -0.25, 0.25, scuro(c, 1.12), k + 5, { n: 4, c: 0.018, usura: 0.006, gobba: 0 }); for (const a of [-0.17, 0.17]) { L.add('tinta', 'box', M.FERRO, [a, 0.24, -0.0], [0.034, 0.395, 0.466]); L.add('tinta', 'box', M.FERRO, [a, 0.434, 0], [0.034, 0.082, 0.512]); } L.qui(0, 0, 0.225, 0, () => M.serratura(L, 0, 0.345, 0.006)); for (const s of [-1, 1]) L.qui(s * 0.262, 0.28, 0, s * Math.PI / 2, () => M.anello(L, 0, 0, 0.004, 0.032)); }); },
  // tavolo a cavalletti: assi laterali sagomate, una trave passante chiusa dai cunei
  tavolata(L) {
    const M = MOBILIA, G = 0x6b4323; M.piano(L, 79, 0.85, 33.4, 4, 1.1, 0.1, 4, 0xa3703c, 31, { n: 12, usura: 0.012, c: 0.008, tagli: i => (i === 1 ? [78.1, 78.17, 78.22, 80.3, 80.36] : []) });
    for (const a of [-1.8, 1.8]) L.qui(79 + a, 0, 33.4, 0, () => M.cavalletto(L, 0.75, 0.45, 0.1, scuro(G, 1.05))); M.asse(L, 79 - 2.02, 79 + 2.02, 0.34, 0.11, 33.375, 33.425, G, 5, { n: 6 }); for (const s of [-1, 1]) MOBILIA.trave(L, 0x8f6036, [79 + s * 1.905, 0.3, 33.4], [0.03, 0.2, 0.035], [0, 0, s * 0.08]);
  },
  cavalletto(L, h, w, sp, col) { // fianco a clessidra largo 2w, spesso sp lungo x, con il piede e la testata
    const P = [[0.09, 0.78], [0.18, 0.72], [0.34, 0.42], [0.5, 0.34], [0.68, 0.44], [0.84, 0.74], [1, 0.8]], n = P.length - 1;
    for (const [x, d, s] of [[sp / 2, 1, 1], [-sp / 2, -1, 0.96]]) L.griglia('legnoT', 1, n, (u, v) => { const [t, r] = P[Math.round(v * n)]; return [x, t * h, (0.5 - u) * 2 * d * r * w]; }, (u, v) => scuro(col, s * (0.9 + 0.12 * v))); for (const d of [1, -1]) L.griglia('legnoT', 1, n, (u, v) => { const [t, r] = P[Math.round(v * n)]; return [(u - 0.5) * d * sp, t * h, d * r * w]; }, scuro(col, 0.84));
    MOBILIA.trave(L, scuro(col, 0.85), [0, h * 0.055, 0], [sp * 1.3, h * 0.11, w * 2]); MOBILIA.trave(L, scuro(col, 0.92), [0, h - 0.035, 0], [sp * 1.2, 0.07, w * 1.9]);
  },
  ciotola(L, x, y, z, col, k) { // scodella di coccio invetriato, qualcuna con la zuppa
    const a = 0.94 + 0.08 * caso2(k, 2); MOBILIA.tornito(L, [x, y, z], [x, y + 0.062, z], [[0, 0.0004], [0, 0.06], [0.13, 0.064], [0.2, 0.074], [0.6, 0.112], [0.94, 0.129], [1, 0.126], [0.94, 0.12], [0.6, 0.102], [0.3, 0.07], [0.22, 0.0004]].map(([t, r]) => [t, r * a]), scuro(col, 0.92 + 0.16 * caso2(k, 3)), 16, 'buccia'); if (k % 4 !== 1) L.add('tinta', 'disco', scuroHex(0x9a7436, 0.85 + 0.2 * caso2(k, 5)), [x, y + 0.036, z], [0.1 * a, 1, 0.1 * a]);
  },
  panca(L, z, k) { const M = MOBILIA; M.asse(L, 77.2, 80.8, 0.455, 0.07, z - 0.15, z + 0.15, 0x8f6036, k, { n: 12, usura: 0.014, c: 0.008 }); for (const x of [-1.5, 1.5]) for (const s of [-1, 1]) M.tornito(L, [79 + x * 1.07, 0, z + s * 0.15], [79 + x, 0.392, z + s * 0.08], [[0, 0.02], [0.3, 0.028], [0.6, 0.03], [1, 0.024]], 0x6b4323, 8); for (const x of [-1.5, 1.5]) MOBILIA.trave(L, 0x6b4323, [79 + x * 1.035, 0.19, z], [0.03, 0.035, 0.235]); MOBILIA.trave(L, 0x67411f, [79, 0.19, z], [3.08, 0.035, 0.028]); },
  armadio(L) { // la battuta in mezzo chiude il buio fra le ante; armadio a due ante con le punte di diamante, zoccolo e cornicione
    const M = MOBILIA, G = 0x6b4323; MOBILIA.trave(L, scuro(G, 0.95), [76.4, 1.09, 26.7], [2.32, 1.98, 0.76]); MOBILIA.trave(L, 0x74492a, [76.4, 1.12, 27.112], [0.092, 1.86, 0.05]); for (const [y, h, a, b] of [[0.1, 0.12, 2.4, 0.84], [0.18, 0.04, 2.36, 0.81], [2.03, 0.035, 2.35, 0.8], [2.085, 0.075, 2.38, 0.83], [2.16, 0.075, 2.46, 0.89]]) MOBILIA.trave(L, scuro(G, 1.04), [76.4, y, 26.7], [a, h, b]); for (const a of [-1, 1]) for (const b of [-1, 1]) M.tornito(L, [76.4 + a * 1.08, 0, 26.7 + b * 0.32], [76.4 + a * 1.08, 0.05, 26.7 + b * 0.32], [[0, 0.05], [0.4, 0.075], [0.8, 0.07], [1, 0.05]], G, 8);
    for (const s of [-1, 1]) L.qui(76.4 + s * 1.165, 0, 26.7, s * Math.PI / 2, () => { for (const y of [0.21, 1.07]) M.telaio(L, 0.77, y, y + 0.94, 1, 0x74492a, 0.09, 0.03, 0x855730); });
  },
  anta(L, x) { const M = MOBILIA, s = Math.sign(x - 76.4), c = 0x8a5a2e; L.qui(x, 0, 27.095, 0, () => { MOBILIA.trave(L, scuro(c, 0.85), [0, 1.12, 0], [1.1, 1.84, 0.03]); for (const [y, h] of [[0.245, 0.1], [1.12, 0.1], [1.995, 0.1]]) MOBILIA.trave(L, c, [0, y, 0.017], [1.1, h, 0.034]); for (const a of [-1, 1]) MOBILIA.trave(L, c, [a * 0.5, 1.12, 0.018], [0.1, 1.85, 0.034]); for (const y of [0.682, 1.558]) L.qui(0, y, 0.015, 0, () => M.diamante(L, 0, 0, 0.88, 0.76, 0x9c6b38, 0.034)); for (const y of [0.5, 1.75]) M.tornito(L, [s * 0.553, y - 0.06, 0.036], [s * 0.553, y + 0.06, 0.036], [[0, 0.003], [0.08, 0.012], [0.92, 0.012], [1, 0.003]], M.FERRO, 7, 'tinta'); if (s > 0) M.serratura(L, -0.49, 1.0, 0.038); }); },

  // ---- mulino ----
  tavoloMulino(L, x, z, w, d, y) { const M = MOBILIA; M.piano(L, x, y, z, w, d, 0.05, 4, 0x9c6b38, 41, { n: 6, usura: 0.009 }); const H = y - 0.05; for (const a of [-1, 1]) { for (const b of [-1, 1]) M.gamba(L, x + a * (w / 2 - 0.13), z + b * (d / 2 - 0.12), H, 0.09, scuro(0x7d5128, 0.94 + 0.1 * caso2(a + 2, b + 3)), 10); MOBILIA.trave(L, 0x704824, [x + a * (w / 2 - 0.13), H - 0.06, z], [0.03, 0.12, d - 0.32]); MOBILIA.trave(L, 0x67411f, [x + a * (w / 2 - 0.13), 0.125, z], [0.045, 0.055, d - 0.32]); MOBILIA.trave(L, 0x704824, [x, H - 0.06, z + a * (d / 2 - 0.12)], [w - 0.34, 0.12, 0.03]); } MOBILIA.trave(L, 0x67411f, [x, 0.125, z], [w - 0.28, 0.05, 0.05]); L.qui(x - 0.3, H - 0.06, z - d / 2 + 0.105, Math.PI, () => { MOBILIA.trave(L, 0x8f6036, [0, 0, 0.006], [0.5, 0.09, 0.02]); M.anello(L, 0, 0.012, 0.018, 0.024); });
    MOBILIA.trave(L, 0x5d3a20, [x, y + 0.013, z], [0.76, 0.026, 0.56]); M.bugia(L, x + 0.7, y, z, OROC); },
  gradino(L, y, z, k) { MOBILIA.asse(L, 150.655, 151.745, y + 0.035, 0.07, z - 0.17, z + 0.17, scuro(0x95653a, 0.9 + 0.2 * caso2(k, 2)), k, { n: 6, usura: 0.016, c: 0.008 }); },
  scalaMulino(L) { const G = 0x6b4323, a = Math.atan2(0.45, 0.24), M = MOBILIA; for (const x of [150.627, 151.773]) MOBILIA.trave(L, scuro(G, 1.05), [x, 2.25, 31.96], [0.055, 0.35, 5.06], [a, 0, 0]);
    for (const y of [0.18, 2.4, 4.2]) { const zz = 33.16 - y * 0.24 / 0.45; MOBILIA.trave(L, G, [151.83, y + 0.42, zz], [0.055, 0.98, 0.055]); } tuboL(L, 'legnoT', [[151.83, 1.0, 33.1], [151.83, 2.9, 32.09], [151.83, 5.05, 30.94]], 0.03, 0x8f6036, 6, 8); M.tornito(L, [151.83, 0.98, 33.1], [151.83, 1.12, 33.1], [[0, 0.03], [0.2, 0.026], [0.6, 0.046], [0.9, 0.028], [1, 0.0004]], 0x8f6036, 8); }
};

// ---- chi prende il posto di chi: si riconoscono forma, colore, misura e luogo ----
{
  const M = MOBILIA, P = M.pari, legno = 0x6b4323;
  rifai('cucina', (L, mat, geo, col, p, s) => {
    if (mat !== 'tinta' || geo !== 'box') return false;
    if (col === 0x9c6b38 && P(p, [51, 0.86, 35.6]) && P(s, [4, 0.12, 1.4])) { M.tavoloCucina(L); return true; }
    if (col === legno && P(s, [0.16, 0.8, 0.16]) && P(p, [null, 0.4, null])) return Math.abs(Math.abs(p[0] - 51) - 1.8) < 0.01 && Math.abs(Math.abs(p[2] - 35.6) - 0.5) < 0.01;
    if (col === legno && P(p, [45.8, null, 41.4]) && P(s, [2.6, 0.06, 0.5])) { M.mensolaCucina(L, p[1]); return true; } return false;
  });
  rifai('forno', (L, mat, geo, col, p, s) => {
    if (mat !== 'tinta' || geo !== 'box') return false;
    if (col === 0x9c6b38 && P(p, [60, null, 28.6]) && P(s, [2.6, 0.07, 0.8])) { M.pianoPane(L, p[1]); return true; }
    if (col === legno && P(s, [0.1, 2.2, 0.8]) && P(p, [null, 1.1, 28.6])) { if (p[0] < 60) M.rastrelliera(L); return true; }
    if (col === 0xb98a52 && P(p, [64.6, 0.85, 35]) && P(s, [1.2, 0.1, 2.4])) { M.madia(L); return true; } return col === legno && P(p, [64.6, 0.4, null]) && P(s, [1, 0.8, 0.12]);
  });
  rifai('dispensa', (L, mat, geo, col, p, s) => { if (mat !== 'tinta' || geo !== 'box' || col !== 0x7d5128 || !P(p, [70, null, 26.75]) || !P(s, [4.4, 0.07, 0.7])) return false; if (p[1] < 1) M.scaffaleDispensa(L); M.pianoDispensa(L, p[1]); return true; });
  rifai('lavanderia', (L, mat, geo, col, p, s) => {
    if (geo === 'vasca' && P(p, [88, 0, 37.9])) { M.tinozza(L); return true; }
    if (mat === 'acqua' && geo === 'disco' && P(p, [88, 0.62, 37.9])) { L.add('acqua', 'disco', col, p, [1.208, 1, 0.873]); return true; }
    if (mat === 'luce' && geo === 'sfera' && P(p, [90.63, 0.4, 27.4])) { return true; }
    if (mat !== 'tinta') return false;
    if (geo === 'palla' && col === 0xffffff && P(p, [null, 0.67, null]) && P(s, [0.13, 0.08, 0.12])) { M.schiuma(L, p[0], 0.622, p[2], Math.round(p[0] * 10 + p[2] * 7)); return true; }
    if (geo === 'asta' && col === 0xc9b284 && P(p, [86, 2.3, null]) && P(s, [0.015, 3.6, 0.015])) { M.corda(L, p[2]); return true; }
    if (geo !== 'box') return false;
    if (col === 0x7d5128 && P(p, [86.6, null, 26.7]) && P(s, [3, 0.07, 0.8])) { if (p[1] < 1) M.scaffaleBiancheria(L); M.piano(L, 86.6, p[1] + 0.035, 26.7, 3, 0.8, 0.07, 3, 0x8f6036, Math.round(p[1] * 6), { n: 5, usura: 0.006, aperto: true }); return true; }
    if (P(p, [null, null, 26.7]) && P(s, [0.44, 0.24, 0.6])) { M.pila(L, p[0], p[1] - 0.124, 26.7, 0.44, 0.235, 0.6, col, Math.round((p[0] - 85) * 7 + p[1] * 20)); return true; }
    if (col === legno && P(p, [91.6, 1, 38]) && P(s, [0.5, 0.07, 2])) { L.qui(91.6, 0, 38, Math.PI / 2, () => M.piano(L, 0, 1.035, 0, 2, 0.5, 0.07, 2, 0x8f6036, 17, { n: 5, usura: 0.008, aperto: true })); for (const z of [37.15, 38.85]) L.qui(91.6, 0, z, Math.PI / 2, () => M.reggimensola(L, 0, 0.964, 0.25, -0.2, 0.34, legno)); return true; }
    if (P(p, [91.6, 1.12, null]) && P(s, [0.24, 0.16, 0.2])) { M.sapone(L, p[2], col, Math.round(p[2] * 10)); return true; }
    if (col === 0xfaf6ea && P(p, [null, 1.72, 39.3]) && P(s, [1, 1.15, 0.03])) { M.lenzuolo(L, p[0], 39.3, Math.round(p[0] * 5)); return true; }
    if (col === 0x5d5a58 && P(p, [91.2, 0.5, 27.4])) { M.fornello(L); return true; } return false;
  });
  rifai('locanda', (L, mat, geo, col, p, s) => {
    if (mat !== 'tinta') return false;
    if (geo === 'cil') {
      if (col === 0x9c6b38 && P(p, [null, 0.8, null]) && P(s, [0.95, 0.08, 0.95])) { M.tavoloTondo(L, p[0], p[2]); return true; } if (col === legno && P(p, [null, 0.4, null]) && P(s, [0.14, 0.8, 0.14])) return true;
      if (col === 0x7d5128 && P(p, [null, 0.45, null]) && P(s, [0.22, 0.08, 0.22])) { M.sgabelloTondo(L, p[0], p[2]); return true; } return col === legno && P(p, [null, 0.22, null]) && P(s, [0.06, 0.44, 0.06]);
    }
    if (geo !== 'box') return false;
    if (col === 0x7d5128 && P(p, [116.4, 0.55, 73.4]) && P(s, [0.9, 1.1, 5])) { M.bancone(L); return true; } if (col === 0x9c6b38 && P(p, [116.4, 1.12, 73.4]) && P(s, [1.1, 0.08, 5.2])) { M.pianoBancone(L); return true; }
    if (col === 0x5b3d24 && P(p, [105.2, 0.45, 68]) && P(s, [1, 0.9, 2.2])) { M.cassapanca(L); return true; } if (col === 0xfdfbf4 && P(p, [null, 0.86, null]) && P(s, [0.16, 0.012, 0.24], 0.004)) { M.carte(L, p[0], p[2], Math.round((p[0] - 106.5) * 4)); return true; } return false;
  });
  const LETTI = [75.6, 77.6, 79.6, 81.6], letto = p => LETTI.findIndex(x => Math.abs(p[0] - x) < 0.46 && Math.abs(p[2] - 40.7) < 1.06);
  rifai('servitu', (L, mat, geo, col, p, s) => {
    if (mat === 'oro' && geo === 'palla' && P(p, [null, 1.1, 27.18]) && P(s, [0.05, 0.05, 0.05])) { L.add('oro', 'palla', 0xb08a40, [p[0] < 76.4 ? 76.33 : 76.47, 1.1, 27.142], [0.018, 0.018, 0.018]); return true; }
    if (mat !== 'tinta') return false; const i = letto(p);
    if (i >= 0) { if (geo === 'box' && P(s, [0.96, 0.14, 1.25])) { M.letto(L, LETTI[i], 40.7, col, i * 5); return true; } return geo === 'sfera' && P(s, [0.34, 0.1, 0.2]) || geo === 'box' && (P(s, [1, 0.16, 2.1]) || P(s, [0.09, null, 0.09]) || P(s, [0.92, 0.18, 1.96])); }
    if (geo === 'cil' && col === 0xb5653a && P(p, [null, 0.88, null]) && P(s, [0.13, 0.06, 0.13])) { M.ciotola(L, p[0], 0.85, p[2], col, Math.round(p[0] * 3 + p[2] * 5)); return true; }
    if (geo !== 'box') return false;
    if (col === 0x7d5128 && P(p, [null, 0.24, 41.4]) && P(s, [0.55, 0.46, 0.5])) { M.cassetta(L, p[0], 41.4, Math.round(p[0] * 3)); return true; }
    if (col === 0x9c6b38 && P(p, [79, 0.8, 33.4]) && P(s, [4, 0.1, 1.1])) { M.tavolata(L); M.bugia(L, 79, 0.85, 33.4, 0x9aa0a4); return true; } if (col === legno && P(p, [null, 0.38, 33.4]) && P(s, [0.14, 0.76, 0.9])) return true;
    if (col === legno && P(p, [79, 0.42, null]) && P(s, [3.6, 0.07, 0.3])) { M.panca(L, p[2], Math.round(p[2])); return true; }
    if (col === legno && P(p, [76.4, 1.1, 26.7]) && P(s, [2.4, 2.2, 0.8])) { M.armadio(L); return true; } if (col === 0x8a5a2e && P(p, [null, 1.12, 27.12]) && P(s, [1.1, 1.95, 0.05])) { M.anta(L, p[0]); return true; } return false;
  });
  rifai('mulino', (L, mat, geo, col, p, s) => { if (mat !== 'tinta' || geo !== 'box' || col !== 0x8a5a2e || !P(s, [1.1, 0.07, 0.34]) || !P(p, [151.2, null, null])) return false; const i = Math.round((p[1] - 0.3) / 0.45); if (!i) M.scalaMulino(L); M.gradino(L, p[1], p[2], i); return true; });
  // il tavolo del mulino passa dalla versione dorata di palazzo: qui torna un tavolo da mugnaio
  const prima = FINI.tavolo; FINI.tavolo = function (L, x, y, z, w, d, ...r) { if (Math.abs(x - 160) > 0.01 || Math.abs(z - 31) > 0.01 || y) return prima.call(this, L, x, y, z, w, d, ...r); const R = L.rifai; L.rifai = null; M.tavoloMulino(L, x, z, w, d, 0.8225); L.rifai = R; };
}
// tela grezza di lino e lana: niente fiori, a differenza della stoffa di palazzo
COMUNI.stoffaMob = () => ({ opaco: true, vertexColors: true, roughness: 0.94, metalness: 0, side: THREE.DoubleSide }); RIFLESSO.stoffaMob = 0.35;
