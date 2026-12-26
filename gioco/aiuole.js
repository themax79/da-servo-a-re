// AIUOLE: i parterre de broderie come quelli veri (volute di bosso basse su ghiaia rossa), i vasi di marmo, i tassi potati a cono e a palla,
// la scalinata e il parapetto della terrazza, i bordi tondi delle vasche. I quattro parterre sono uguali: si modella uno e si ripete quattro volte.
const AIUOLE = {
  PIETRA: 0xf4ead0, POSTI: [[-74, -25], [-52, -25], [-74, 25], [-52, 25]],
  // ---- forme ----
  tornio(L, mat, col, P, lati, p, s = [1, 1, 1]) { const b = L._b(mat), n0 = b.p.length / 3; L.forma(b, unita(new THREE.LatheGeometry(P.map(q => new THREE.Vector2(q[0], q[1])), lati).toNonIndexed()), col, p, s, [0, 0, 0]); if (PASSO_FINE[mat]) L.stendi(b, n0, PASSO_FINE[mat]); },
  // una sezione [distanza, altezza, da terra] che corre lungo una linea di punti: un pezzo solo, senza scalini ne' giunte
  corri(L, mat, col, P, S, X) {
    const q = (a, s) => X ? [a[0], (s[2] ? 0 : a[1]) + s[1], a[2] + s[0]] : [a[0] + s[0], (s[2] ? 0 : a[1]) + s[1], a[2]], n = S.length, cd = S.reduce((k, s) => k + s[0], 0) / n, ch = S.reduce((k, s) => k + s[1], 0) / n;
    const posa = (a, b, c, d, f) => { const N = V(...b).sub(V(...a)).cross(V(...d).sub(V(...a))); N.dot(V(...f)) >= 0 ? L.quad(mat, a, b, c, d, undefined, col) : L.quad(mat, a, d, c, b, undefined, col); };
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < n; j++) { const s = S[j], t = S[j + 1], md = (s[0] + t[0]) / 2 - cd, mh = (s[1] + t[1]) / 2 - ch, piatta = Math.abs(s[1] - t[1]) < 1e-6 && !!s[2] === !!t[2]; posa(q(P[i], s), q(P[i + 1], s), q(P[i + 1], t), q(P[i], t), piatta ? [0, Math.sign(mh), 0] : X ? [0, mh * 0.2, md] : [md, mh * 0.2, 0]); }
  },
  // ---- la terrazza: gradini di pietra con il labbro tondo e parapetto che segue la discesa ----
  scalinata(L, r) {
    const q = r.rampa, n = 20, dx = (q.al - q.da) / n, dy = (q.y1 - q.y0) / n;
    for (let i = 0; i < n; i++) { const a = q.da + dx * i, b = a + dx, y = q.y0 + dy * i, P = [[a, y], [b - 0.02, y], [b - 0.04, y - 0.015], [b - 0.04, y - 0.045], [b, y - 0.06], [b, y + dy]]; for (let j = 0; j < 5; j++) { const p = P[j], t = P[j + 1]; L.quad('pietraT', [t[0], t[1], r.z1], [p[0], p[1], r.z1], [p[0], p[1], r.z0], [t[0], t[1], r.z0], undefined, j === 0 ? 0xe2d3b0 : j === 4 ? 0xcdbb94 : 0xeadcba); } }
  },
  balaustra(L, r, l) {
    const X = !!l.dx, c = AIUOLE.PIETRA, st = [0, l.len]; if (X && r.rampa) for (const x of [r.rampa.da, r.rampa.al]) st.push(suLato(l, x, l.oz)); st.sort((a, b) => a - b);
    const P = st.map(u => { const p = pt(l, u, 0, 0); return [p[0], altezza(r, p[0], p[2]), p[2]]; }), k = (X ? l.nz : l.nx) * 0.1, Y = u => { const p = pt(l, u, 0, 0); return altezza(r, p[0], p[2]); };
    AIUOLE.corri(L, 'pietraT', 0xeadfc2, P, [[k - 0.23, 0, 1], [k - 0.23, 0.1], [k - 0.19, 0.14], [k + 0.19, 0.14], [k + 0.23, 0.1], [k + 0.23, 0, 1]], X);
    AIUOLE.corri(L, 'pietraT', c, P, [[k - 0.13, 0.8], [k - 0.13, 0.84], [k - 0.2, 0.88], [k - 0.2, 0.95], [k - 0.16, 0.99], [k + 0.16, 0.99], [k + 0.2, 0.95], [k + 0.2, 0.88], [k + 0.13, 0.84], [k + 0.13, 0.8], [k - 0.13, 0.8]], X);
    const passo = 8, pil = []; for (let i = 0; i + 1 < st.length; i++) { const m = Math.max(1, Math.round((st[i + 1] - st[i]) / passo)); for (let j = 0; j < m; j++) pil.push(st[i] + (st[i + 1] - st[i]) * j / m); } pil.push(l.len);
    pil.forEach((u, i) => { const v = Math.min(l.len - 0.24, Math.max(0.24, u)), y = Y(v), p = pt(l, v, 0, 0.1), b = X ? y : 0; L.add('tinta', 'box', c, [p[0], (y + 1.02) / 2, p[2]], [0.5, y + 1.02, 0.5]); L.add('tinta', 'box', c, [p[0], y + 1.06, p[2]], [0.6, 0.1, 0.6]); if (!X && i % 2 && Math.abs(p[2]) > 14) AIUOLE.vaso(L, p[0], y + 1.11, p[2], 0.8); void b; });
    for (let u = 0.25; u < l.len; u += 0.5) { if (pil.some(q => Math.abs(Math.min(l.len - 0.24, Math.max(0.24, q)) - u) < 0.34)) continue; const p = pt(l, u, 0, 0.1), y = Y(u); L.add('tinta', 'vaso', c, [p[0], y + 0.12, p[2]], [0.3, 0.7, 0.3]); }
  },
  // ---- Latona: i gradoni di marmo con l'orlo tondo e l'acqua dentro, piu' bassa del bordo ----
  gradone(L, x, h, q, col) { AIUOLE.tornio(L, 'marmoT', col, [[q - 0.06, h - 0.86], [q - 0.06, h - 0.2], [q - 0.02, h - 0.12], [q + 0.02, h - 0.06], [q + 0.03, h], [q, h + 0.045], [q - 0.06, h + 0.06], [q - 0.12, h + 0.045], [q - 0.15, h], [q - 0.15, h - 0.08]], 56, [x, 0, 0]); L.add('acqua', 'disco', 0, [x, h - 0.02, 0], [q - 0.13, 1, q - 0.13]); },
  // ---- vaso di marmo alla Medici: coppa baccellata, orlo rovesciato, due manici a voluta ----
  vaso(L, x, y, z, s = 1) {
    const c = 0xf1ece0, m = 'marmoT', P = [[0.01, 0], [0.2, 0], [0.2, 0.05], [0.15, 0.08], [0.075, 0.14], [0.07, 0.19], [0.13, 0.23], [0.24, 0.29], [0.29, 0.38], [0.27, 0.46], [0.245, 0.54], [0.25, 0.68], [0.29, 0.78], [0.36, 0.84], [0.37, 0.87], [0.33, 0.88], [0.26, 0.8], [0.01, 0.76]];
    AIUOLE.tornio(L, m, c, P, 14, [x, y, z], [s, s, s]); for (const k of [-1, 1]) tuboL(L, m, [[x + k * 0.26 * s, y + 0.4 * s, z], [x + k * 0.38 * s, y + 0.42 * s, z], [x + k * 0.41 * s, y + 0.55 * s, z], [x + k * 0.33 * s, y + 0.66 * s, z], [x + k * 0.24 * s, y + 0.62 * s, z]], 0.022 * s, c, 12, 7);
  },
  piedistallo(L, x, z, s = 1) { const c = 0xf4ead0; L.add('tinta', 'box', c, [x, 0.12, z], [0.74 * s, 0.24, 0.74 * s]); L.add('tinta', 'box', c, [x, 0.5, z], [0.56 * s, 0.56, 0.56 * s]); L.add('tinta', 'box', c, [x, 0.82, z], [0.7 * s, 0.1, 0.7 * s]); AIUOLE.vaso(L, x, 0.87, z, s * 1.15); },
  // ---- bosso: un nastro basso dal dorso tondo; sx e sz lo ripetono allo specchio con le facce girate giuste ----
  nastro(L, P, w, h, sx = 1, sz = 1) {
    const b = L._b('foglieF'), n0 = b.p.length / 3, n = P.length - 1, S = [[-1, 0, -1, 0.15, 0.55], [-0.94, 0.72, -0.8, 0.6, 0.85], [0, 1, 0, 1, 1.08], [0.94, 0.72, 0.8, 0.6, 0.85], [1, 0, 1, 0.15, 0.55]], v = V(0, 0, 0), M = new THREE.Matrix3().getNormalMatrix(L.base); let s = 0;
    for (let i = 0; i <= n; i++) {
      const p = P[i], a = P[Math.max(0, i - 1)], c = P[Math.min(n, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / d, nz = (c[0] - a[0]) / d, W = typeof w === 'function' ? w(i / n) : w; if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
      S.forEach(([k, y, na, ny, l], j) => { v.set((p[0] + nx * k * W) * sx, y * h * (y === 1 ? 0.95 + 0.1 * nebula(p[0] * 5, p[1] * 5) : 1), (p[1] + nz * k * W) * sz).applyMatrix4(L.base); b.p.push(v.x, v.y, v.z); v.set(nx * na * sx, ny, nz * na * sz).applyMatrix3(M).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(s * 1.1, j * 0.11); const g = l * (0.92 + 0.16 * nebula(p[0] * 3 + 9, p[1] * 3)); b.c.push(g, g, g * 0.95); });
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = n0 + i * 5 + j, q = a + 5; sx * sz > 0 ? b.ix.push(a, a + 1, q, a + 1, q + 1, q) : b.ix.push(a, q, a + 1, a + 1, q, q + 1); }
  },
  bezier(a, b, c, d, n) { return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); }); },
  // uno stelo che parte da a in direzione da e si arrotola attorno a c
  voluta(a, da, c, R, inizio, verso, giri, n = 26) { const f = t => { const g = inizio + verso * giri * 6.2832 * t, r = R * (1 - 0.84 * Math.pow(t, 0.9)); return [c[0] + Math.cos(g) * r, c[1] + Math.sin(g) * r]; }, s = f(0), e = f(0.02), l = Math.hypot(e[0] - s[0], e[1] - s[1]), d = Math.hypot(s[0] - a[0], s[1] - a[1]) * 0.42; return AIUOLE.bezier(a, [a[0] + Math.cos(da) * d, a[1] + Math.sin(da) * d], [s[0] - (e[0] - s[0]) / l * d, s[1] - (e[1] - s[1]) / l * d], s, 10).concat(Array.from({ length: n }, (_, i) => f((i + 1) / n))); },
  foglia(L, x, z, a, l, w, piega, h, sx, sz) { const e = [x + Math.cos(a) * l, z + Math.sin(a) * l], k = [-Math.sin(a) * piega * l, Math.cos(a) * piega * l]; AIUOLE.nastro(L, AIUOLE.bezier([x, z], [x + (e[0] - x) * 0.35 + k[0], z + (e[1] - z) * 0.35 + k[1]], [x + (e[0] - x) * 0.7 + k[0], z + (e[1] - z) * 0.7 + k[1]], e, 7), t => 0.015 + w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8), h, sx, sz); },
  anello(L, r, w, h, n) { AIUOLE.nastro(L, Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [Math.cos(a) * r, Math.sin(a) * r]; }), w, h); },
  riquadro(L, x, z, w, h) { const r = 0.5, P = []; for (const [i, j, g] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 4; k++) { const a = (g + k / 4) * Math.PI / 2; P.push([i * (x - r) + Math.cos(a) * r, j * (z - r) + Math.sin(a) * r]); } P.push(P[0]); AIUOLE.nastro(L, P, w, h); },
  // ---- un parterre intero, centrato in zero ----
  ricamo(L) {
    const A = AIUOLE, st = (k = 1) => t => (0.13 - 0.07 * t) * k * Math.min(1, 0.45 + t * 8);
    A.riquadro(L, 5.88, 6.68, 0.09, 0.24); A.riquadro(L, 7.28, 8.18, 0.09, 0.24); A.anello(L, 1.62, 0.09, 0.26, 40); A.anello(L, 2.02, 0.05, 0.18, 40);
    const V1 = [A.voluta([0.28, 6.2], -0.5, [4.2, 4.75], 1.28, 2.2, -1, 1.75, 30), A.voluta([0.3, 5.5], -1.25, [2.0, 3.35], 0.82, 3.3, 1, 1.6, 24), A.voluta([5.45, 0.3], 2.5, [4.05, 1.75], 1.15, -0.9, 1, 1.7, 28), A.voluta([5.5, 2.9], 1.7, [5.0, 3.05], 0.3, 0.1, 1, 0.01, 2)];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      V1.slice(0, 3).forEach((P, i) => A.nastro(L, P, st([1, 0.85, 0.95][i]), 0.2 + i * 0.012, sx, sz));
      // foglie d'acanto lungo gli steli e palmette sugli assi
      for (const [x, z, a, l, w, p] of [[0.12, 5.9, -1.5, 1.15, 0.13, 0.12], [0.45, 6.25, -0.02, 1.2, 0.11, 0.14], [2.15, 6.05, 0.25, 0.9, 0.1, 0.16], [2.2, 5.45, -0.75, 0.85, 0.11, -0.15], [0.35, 4.55, -1.35, 1.1, 0.11, 0.15], [5.6, 0.12, 3.14, 1.2, 0.12, 0.1], [5.6, 0.85, 1.75, 1.25, 0.11, 0.14], [2.75, 0.45, 2.9, 0.65, 0.1, 0.15], [3.05, 2.95, 2.5, 0.6, 0.09, 0.2], [5.55, 3.35, 2.0, 0.6, 0.09, 0.15], [5.5, 6.25, -1.5, 0.85, 0.1, -0.15], [5.35, 6.35, 3.2, 0.85, 0.1, 0.15]]) A.foglia(L, x, z, a, l, w, p, 0.17, sx, sz);
    }
  },
  arredo(L) { // nella fascia dei fiori: vasi a meta' dei lati, palle agli angoli, coni fra gli uni e le altre
    const A = AIUOLE; for (const k of [-1, 1]) { A.piedistallo(L, k * 6.58, 0); A.piedistallo(L, 0, k * 7.43); for (const j of [-1, 1]) { VERDE.tondo(L, [k * 6.5, 0.62, j * 7.35], [0.52, 0.52, 0.52]); L.add('tinta', 'asta', 0x5b3d24, [k * 6.5, 0.1, j * 7.35], [0.06, 0.24, 0.06]); VERDE.cono(L, [k * 6.58, 0.72, j * 3.6], [0.4, 1.4, 0.4]); VERDE.cono(L, [k * 3.4, 0.72, j * 7.43], [0.4, 1.4, 0.4]); } }
  },
  // il fondo: ghiaia rossa sotto il ricamo, terra sotto i fiori, prato attorno alla statua
  terreno(L, x, z) {
    const X = 5.88, Z = 6.68, X2 = 7.28, Z2 = 8.18, q = (m, a, b, c, d, y) => L.quad(m, [x + a, y, z + d], [x + b, y, z + d], [x + b, y, z + c], [x + a, y, z + c], [(x + a) / 3, -(z + d) / 3, (x + b) / 3, -(z + c) / 3], m === 'ghiaiaR' ? 0xd98a62 : 0xffffff);
    q('ghiaiaR', -X, X, -Z, Z, 0.03); q('terra', -X2, X2, -Z2, -Z, 0.045); q('terra', -X2, X2, Z, Z2, 0.045); q('terra', -X2, -X, -Z, Z, 0.045); q('terra', X, X2, -Z, Z, 0.045); L.add('prato', 'disco', 0xffffff, [x, 0.05, z], [1.62, 1, 1.62]);
  },
  monta(G1) { // quattro copie di un disegno solo: poca memoria e tre chiamate in tutto
    const L = new LottoFuori(); L.giardino = true; AIUOLE.ricamo(L); AIUOLE.arredo(L); for (const k of Object.keys(L.m)) materiaFuori(G1, k);
    for (const o of L.gruppo(G1.serie).children) { const m = new THREE.InstancedMesh(o.geometry, o.material, 4); AIUOLE.POSTI.forEach(([x, z], i) => m.setMatrixAt(i, _M.makeTranslation(x, 0, z))); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); G1.bella.add(m); }
  }
};
// il bordo delle vasche: zoccolo, gola e orlo tondo al posto dello spigolo vivo
PR.vascaF = new THREE.LatheGeometry([[1, 0], [1, 0.12], [0.985, 0.18], [0.98, 0.62], [1, 0.7], [1.024, 0.77], [1.03, 0.86], [1.02, 0.94], [1, 0.985], [0.97, 1], [0.94, 0.985], [0.92, 0.94], [0.912, 0.86], [0.91, 0.72], [0.91, 0.3]].map(q => new THREE.Vector2(q[0], q[1])), 72).toNonIndexed();
RICETTE_FUORI.ghiaiaR = T => ({ ...T.ghiaia, vertexColors: true }); TERRENI.add('ghiaiaR');
{ const prima = GIARDINO.monta; GIARDINO.monta = function (G1) { prima.call(GIARDINO, G1); AIUOLE.monta(G1); }; }
