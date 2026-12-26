// BILIARDO: il tavolo del Salone di Diana com'era sotto Luigi XIV. Panno verde teso, sei buche vere con la rete, sponde imbottite con i chiodini dorati,
// mantovana cremisi a pieghe, otto gambe a balaustro; sul panno l'archetto e il birillo d'avorio, e le mazze ricurve con la testa piatta.
const BILIARDO_VERO = {
  A: 1.385, B: 0.635, MX: 1.49, MZ: 0.74, Y: 0.88, S: 0.9375, SOTTO: 0.8, PANNO: 0x1f6440, NOCE: 0x6b3a1e, ORO: OROC, AVORIO: 0xf3e9d0, CREMISI: 0x8a1022, // mezze misure del campo e della sponda di panno, altezze
  tri(L, mat, P, T, n, col) { const b = L._b(mat), n0 = b.p.length / 3, c = tinta3(col), N = new THREE.Matrix3().getNormalMatrix(L.base); P.forEach((p, i) => { const q = V(...p).applyMatrix4(L.base), m = V(...(Array.isArray(n[0]) ? n[i] : n)).applyMatrix3(N).normalize(); b.p.push(q.x, q.y, q.z); b.n.push(m.x, m.y, m.z); b.u.push(p[0], p[2]); b.c.push(...c); }); for (const t of T) for (const i of t) b.ix.push(n0 + i); },
  piano(L, mat, C, buchi, y, su, col) { // un piano dal contorno qualsiasi, con i fori
    const V2 = q => new THREE.Vector2(q[0], q[1]), c = C.map(V2), f = buchi.map(b => b.map(V2)), T = THREE.ShapeUtils.triangulateShape(c, f), P = [...C, ...buchi.flat()].map(q => [q[0], y, q[1]]);
    BILIARDO_VERO.tri(L, mat, P, T.map(([i, j, k]) => { const a = P[i], b = P[j], d = P[k], g = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 0; return g === su ? [i, j, k] : [i, k, j]; }), [0, su ? 1 : -1, 0], col);
  },
  buche() { // ogni buca: centro, raggio, i due punti dove si apre nella sponda, e gli angoli dell'arco dietro (nella sponda) e davanti (nel panno)
    const { A: a, B: b, MX, MZ } = BILIARDO_VERO, R = [], r1 = 0.068, e1 = 0.015, h = Math.sqrt(r1 * r1 - e1 * e1) - e1, r2 = 0.066, e2 = 0.022, w = Math.sqrt(r2 * r2 - e2 * e2);
    for (const [sx, sz] of [[1, 1], [0, 1], [-1, 1], [-1, -1], [0, -1], [1, -1]]) {
      const O = sx ? [sx * (a + e1), sz * (b + e1)] : [0, sz * (b + e2)], r = sx ? r1 : r2, X = [sx * a, sz * (b - h)], Z = [sx * (a - h), sz * b], [J, K] = !sx ? [[sz * w, sz * b], [-sz * w, sz * b]] : sx * sz > 0 ? [X, Z] : [Z, X]; // in senso antiorario
      const M = sx ? (sx * sz > 0 ? [[sx * MX, J[1]], [sx * MX, sz * MZ], [K[0], sz * MZ]] : [[J[0], sz * MZ], [sx * MX, sz * MZ], [sx * MX, K[1]]]) : [[J[0], sz * MZ], [0, sz * MZ], [K[0], sz * MZ]];
      const a1 = Math.atan2(J[1] - O[1], J[0] - O[0]), a2 = Math.atan2(K[1] - O[1], K[0] - O[0]), d = ((a1 - a2) % 6.283185 + 6.283185) % 6.283185, giro = (t, k = r, dietro = true) => { const g = a1 + (dietro ? 6.283185 - d : -d) * t; return [O[0] + Math.cos(g) * k, O[1] + Math.sin(g) * k]; };
      R.push({ O, r, J, K, sx, sz, giro, fuori: t => { const i = t < 0.5 ? 0 : 1, k = t * 2 - i; return [M[i][0] + (M[i + 1][0] - M[i][0]) * k, M[i][1] + (M[i + 1][1] - M[i][1]) * k]; } });
    } return R;
  },
  campo(L) { // panno, sponde e buche
    const Q = BILIARDO_VERO, { MX, MZ, Y, S, PANNO, SOTTO } = Q, H = Q.buche(), n = 12, m = 6;
    const sponda = (nu, c, M, fondo) => { const R = [...fondo, [0, 0.912], [0.005, 0.926], [0.015, 0.9345], [0.03, S], [1, S]], k = R.length - 1; L.griglia('velluto', nu, k, (u, v) => { const [d, y] = R[Math.round(v * k)], p = c(u), q = M(u), l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = d === 1 ? 1 : d * (nu > 1 ? 1 - 0.62 * Math.min(1, 6 * Math.min(u, 1 - u)) : 1) / l; return [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t]; }, (u, v) => { const y = R[Math.round(v * k)][1]; return scuro(PANNO, y < 0.85 ? 0.12 : y < 0.9 ? 0.55 : y < 0.92 ? 0.8 : 1.06); }); };
    const orlo = [], dentro = []; H.forEach((h, i) => {
      const s = H[(i + 1) % 6], tra = (p, q) => t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; sponda(n, t => { const q = h.giro(t), [J, K] = [h.J, h.K]; return h.sx ? [h.sx * Math.max(h.sx * q[0], Math.min(h.sx * J[0], h.sx * K[0])), h.sz * Math.max(h.sz * q[1], Math.min(h.sz * J[1], h.sz * K[1]))] : [Math.max(-Math.abs(J[0]), Math.min(Math.abs(J[0]), q[0])), q[1]]; }, h.fuori, [[0, SOTTO], [0, 0.868]]); sponda(1, tra(h.K, s.J), tra(h.fuori(1), s.fuori(0)), [[0, Y - 0.004]]);
      const b = (t, k) => h.giro(t, h.r + k * Math.min(1, 6 * t * (1 - t)), false), bordo = [[0, SOTTO], [0, 0.872], [0.002, 0.8775], [0.007, Y]]; // il panno gira dentro la buca
      L.griglia('velluto', m, 3, (u, v) => { const [k, y] = bordo[Math.round(v * 3)], q = b(1 - u, k); return [q[0], y, q[1]]; }, (u, v) => scuro(PANNO, [0.12, 0.5, 0.72, 0.84][Math.round(v * 3)]));
      const G = h.r + 0.036, e = q => [q[0] * 1, q[1]]; for (let j = 0; j <= m; j++) { orlo.push(b(j / m, 0.007)); const g = h.giro(j / m, G, false), f = [Math.max(-Q.A + 0.03, Math.min(Q.A - 0.03, g[0])), Math.max(-Q.B + 0.03, Math.min(Q.B - 0.03, g[1]))]; dentro.push(e(f)); }
      const B1 = [[0.0145, S - 0.002], [0.009, 0.943], [-0.0015, 0.938], [-0.003, 0.922]]; L.griglia('oro', 8, 3, (u, v) => { const [k, y] = B1[3 - Math.round(v * 3)], q = h.giro((2 + 8 * u) / n, h.r + k); return [q[0], y, q[1]]; }, Q.ORO); for (const t of [2 / n, 10 / n]) { const P = [...B1, [0.0145, 0.922]].map(([k, y]) => { const q = h.giro(t, h.r + k); return [q[0], y, q[1]]; }), a = h.giro(t, h.r), b2 = h.giro(t < 0.5 ? t + 0.01 : t - 0.01, h.r), T = [[0, 1, 2], [0, 2, 3], [0, 3, 4]]; Q.tri(L, 'oro', P, t < 0.5 ? T.map(q => [q[0], q[2], q[1]]) : T, [a[0] - b2[0], 0, a[1] - b2[1]].map(q => q * 100), Q.ORO); } Q.rete(L, h);
    });
    const nn = orlo.length; L.griglia('velluto', nn, 1, (u, v) => { const q = (v ? dentro : orlo)[(nn - Math.round(u * nn)) % nn]; return [q[0], Y, q[1]]; }, (u, v) => scuro(PANNO, v ? 1 : 0.8), true); Q.piano(L, 'velluto', dentro, [], Y, true, PANNO); // vicino alla sponda e' piu' in ombra
    const tondi = H.map(h => Array.from({ length: 10 }, (_, i) => { const g = i * 0.628318; return [h.O[0] + Math.cos(g) * h.r, h.O[1] + Math.sin(g) * h.r]; })); Q.piano(L, 'legnoT', [[-1.52, -0.77], [1.52, -0.77], [1.52, 0.77], [-1.52, 0.77]], tondi, SOTTO, false, 0x4a2c18);
    // chiodini dorati lungo il bordo del panno
    const g = MX - 0.011, z = MZ - 0.011, chiodo = (x, w) => { if (H.some(h => Math.hypot(x - h.O[0], w - h.O[1]) < h.r + 0.024)) return; const P = [], N = [], T = []; for (let i = 0; i < 6; i++) { const a = i * 1.0472; P.push([x + Math.cos(a) * 0.0062, S - 0.0005, w + Math.sin(a) * 0.0062]); N.push([Math.cos(a), 0.35, Math.sin(a)]); T.push([i, 6, (i + 1) % 6]); } P.push([x, S + 0.0042, w]); N.push([0, 1, 0]); Q.tri(L, 'oro', P, T, N, Q.ORO); };
    for (const s of [-1, 1]) { for (let i = 0; i <= 30; i++) chiodo(-g + 2 * g * i / 30, s * z); for (let i = 1; i < 15; i++) chiodo(s * g, -z + 2 * z * i / 15); }
  },
  rete(L, h) { // sacchetto a rete: fili ritorti che s'incrociano e si raccolgono in basso
    const { SOTTO } = BILIARDO_VERO, [x, z] = h.O, P = [[SOTTO + 0.004, 0.98], [0.745, 1.02], [0.69, 0.92], [0.642, 0.62], [0.612, 0.16]].map(q => [q[0], q[1] * (h.r - 0.003)]), n = 4, F = 0xc9ab6c;
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const S = P.map(([y, r], j) => { const a = i * 1.2566 + s * j * 0.6283, c = Math.cos(a), d = Math.sin(a), w = 0.0019; return [0, 1, 2].map(k => { const g = k * 2.0944, o = Math.cos(g) * w, t = Math.sin(g) * w; return [x + c * (r + o) - d * t, y, z + d * (r + o) + c * t]; }); }); L.griglia('buccia', 3, n, (u, v) => S[Math.round(v * n)][Math.round(u * 3) % 3], (u, v) => scuro(F, 0.62 + 0.38 * v), true); }
    STRUMENTI.tornio(L, 'oro', [x, 0.616, z], [0, -1, 0], [[0, 0.004], [0.004, 0.013], [0.014, 0.012], [0.018, 0.006], [0.046, 0.012]], OROC, 6);
  },
  cornice(L) { // sponda di noce con il bordo dorato; quattro lati tagliati a 45 gradi
    const { MX, MZ, S, NOCE, ORO } = BILIARDO_VERO, giro = (mat, R, col) => { const k = R.length - 1; for (const [a, b] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) L.griglia(mat, 1, k, (u, v) => { const [d, y] = R[Math.round(v * k)], q = u ? b : a; return [q[0] * (MX + d), y, q[1] * (MZ + d)]; }, col); };
    giro('legnoT', [[0.064, 0.868], [0.064, 0.888], [0.064, 0.888], [0.069, 0.893], [0.071, 0.905], [0.071, 0.924], [0.066, 0.936], [0.056, 0.942], [0.056, 0.942], [0.006, 0.942], [0.006, 0.942], [0, 0.9385], [0, S - 0.003]], (u, v) => scuro(NOCE, v < 0.2 ? 0.75 : 1)); giro('oro', [[0.063, 0.882], [0.07, 0.8835], [0.0735, 0.888], [0.07, 0.8925], [0.064, 0.894]], ORO); giro('oro', [[0.055, 0.846], [0.064, 0.849], [0.071, 0.858], [0.071, 0.866], [0.063, 0.872]], ORO);
    for (const s of [1, -1]) { L.quad('tinta', [-s * 1.518, 0.65, s * 0.768], [-s * 1.518, 0.86, s * 0.768], [s * 1.518, 0.86, s * 0.768], [s * 1.518, 0.65, s * 0.768], undefined, 0x4a1016); L.quad('tinta', [s * 1.518, 0.65, s * 0.768], [s * 1.518, 0.86, s * 0.768], [s * 1.518, 0.86, -s * 0.768], [s * 1.518, 0.65, -s * 0.768], undefined, 0x4a1016); } // la fodera della mantovana, vista da sotto
  },
  mantovana(L) { // velluto cremisi a pieghe, gallone e frangia d'oro, in un giro solo con gli angoli tondi
    const Q = BILIARDO_VERO, X = Q.MX + 0.05, Z = Q.MZ + 0.05, r = 0.035, lx = 2 * (X - r), lz = 2 * (Z - r), q = 1.5708 * r, T = 2 * (lx + lz + 2 * q), N = 86, nu = N * 4, giro = u => { let s = (u % 1) * T; for (const [l, x, z, dx, dz] of [[lx, -X + r, Z, 1, 0], [lz, X, Z - r, 0, -1], [lx, X - r, -Z, -1, 0], [lz, -X, -Z + r, 0, 1]]) { if (s < l) return [x + dx * s, z + dz * s, -dz, dx]; s -= l; if (s < q) { const a = s / r, c = Math.cos(a), k = Math.sin(a), nx = -dz, nz = dx; return [x + dx * l - nx * r + (nx * c + dx * k) * r, z + dz * l - nz * r + (nz * c + dz * k) * r, nx * c + dx * k, nz * c + dz * k]; } s -= q; } return [-X + r, Z, 0, 1]; };
    const onda = u => 0.5 + 0.5 * Math.cos(6.283185 * N * u + 0.7 * Math.sin(u * 6.283185 * 13)), dove = (u, y, k, d) => { const [x, z, nx, nz] = giro(u), o = d + (0.021 * onda(u) - 0.0105) * k; return [x + nx * o, y, z + nz * o]; }, orlo = u => 0.004 * Math.sin(u * 6.283185 * 9) * Math.sin(u * 6.283185 * 4);
    L.griglia('velluto', nu, 1, (u, v) => dove(u, v ? 0.852 : 0.7, v ? 0.4 : 1, 0), (u, v) => scuro(Q.CREMISI, (0.4 + 0.75 * onda(u)) * (v === 1 ? 0.7 : 1)), true);
    const nf = nu * 2, ciuffo = u => Math.round(u * nf) % 2; filo = (u, v) => dove(u, v ? 0.698 : 0.65 + orlo(u), v ? 1.02 : 1.1, v ? 0.002 : 0.0035); L.griglia('seta', nf, 1, (u, v) => { if (!ciuffo(u)) return filo(u, v); const a = filo(u - 1 / nf, v), b = filo(u + 1 / nf, v); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (v ? 0 : 0.007), (a[2] + b[2]) / 2]; }, (u, v) => scuro(0xd9a53e, (0.5 + 0.55 * onda(u)) * (ciuffo(u) ? 0.5 : 1.1) * (v ? 0.85 : 1)), true); L.griglia('oro', nu, 1, (u, v) => dove(u, v ? 0.718 : 0.692, v ? 0.93 : 1.05, v ? 0.0012 : 0.0055), u => scuro(Q.ORO, 0.62 + 0.42 * onda(u)), true);
  },
  sotto(L) { // otto gambe a balaustro e le traverse
    const { NOCE, ORO } = BILIARDO_VERO, T = STRUMENTI, X = [-1.22, -0.42, 0.42, 1.22], z = 0.56, SU = [0, 1, 0];
    for (const x of X) for (const s of [-1, 1]) { const o = [x, 0, s * z];
      T.tornio(L, 'vernice', o, SU, [[0, 0.036], [0.012, 0.047], [0.035, 0.05], [0.058, 0.04], [0.07, 0.03]], NOCE, 10); L.add('legnoT', 'box', NOCE, [x, 0.112, s * z], [0.088, 0.088, 0.088]);
      T.tornio(L, 'oro', o, SU, [[0.154, 0.034], [0.162, 0.047], [0.176, 0.045], [0.184, 0.032]], ORO, 10); T.tornio(L, 'vernice', o, SU, [[0.18, 0.03], [0.21, 0.033], [0.265, 0.053], [0.33, 0.063], [0.4, 0.056], [0.48, 0.036], [0.55, 0.029], [0.6, 0.029]], (u, v) => scuro(NOCE, 0.9 + 0.2 * Math.sin(v * 3)), 10);
      T.tornio(L, 'oro', o, SU, [[0.592, 0.028], [0.607, 0.045], [0.622, 0.03]], ORO, 10); T.tornio(L, 'vernice', o, SU, [[0.62, 0.031], [0.67, 0.048], [0.801, 0.05]], NOCE, 8); }
    for (const s of [-1, 1]) L.add('legnoT', 'box', NOCE, [0, 0.112, s * z], [2.44, 0.042, 0.052]); for (const x of X) L.add('legnoT', 'box', NOCE, [x, 0.112, 0], [0.052, 0.042, 1.12]);
  },
  mazza(L, col = 0xa8662e) { // "billard": la testa piatta scivola sul panno, il manico sale ricurvo; testa nell'origine, manico verso +x
    const P = [[0, 0.011, 0.015, 0.007], [0.007, 0.013, 0.024, 0.012], [0.05, 0.014, 0.027, 0.013], [0.1, 0.0165, 0.025, 0.0135], [0.145, 0.026, 0.0165, 0.0135], [0.2, 0.0405, 0.012, 0.012], [0.36, 0.0535, 0.0105, 0.0105], [0.75, 0.0625, 0.0095, 0.0095], [1.13, 0.0745, 0.009, 0.009], [1.15, 0.075, 0.006, 0.006]], n = P.length;
    STRUMENTI.fascio(L, 'vernice', P.map(([x, y, w, h], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l, k = i < 4 ? 0.62 : 0.414; return [[1, k], [k * 1.15, 1], [-k * 1.15, 1], [-1, k], [-1, -k], [-k * 1.15, -1], [k * 1.15, -1], [1, -k]].map(([q, t]) => [x - s * t * h, y + c * t * h, q * w]).reverse(); }), (u, v) => scuro(col, v < 0.36 ? 1.05 : 0.86));
  },
  sfera(L, x, y, z, r, col, k = 12) { STRUMENTI.tornio(L, 'buccia', [x, y - r, z], [0, 1, 0], Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [r - Math.cos(a) * r, Math.sin(a) * r]; }), col, k); },
  giochi(L) { // sul panno: archetto, birillo, bilie, una mazza posata; l'altra appoggiata al bordo
    const Q = BILIARDO_VERO, T = STRUMENTI, { Y, AVORIO, PANNO } = Q, ombra = (x, z, r) => L.griglia('velluto', 12, 1, (u, v) => { const g = u * 6.28318; return [x + Math.sin(g) * r * (1 - v), Y + 0.0012, z + Math.cos(g) * r * (1 - v)]; }, (u, v) => scuro(PANNO, v ? 0.3 : 1), true);
    for (const [x, z, c] of [[-0.288, -0.303, AVORIO], [0.24, 0.17, 0xeedfbe], [0.98, -0.27, AVORIO]]) { ombra(x, z, 0.036); Q.sfera(L, x, Y + 0.027, z, 0.027, c); }
    tuboL(L, 'buccia', [[-0.62, Y, 0.068], [-0.62, Y + 0.07, 0.068], [-0.62, Y + 0.118, 0.045], [-0.62, Y + 0.136, 0], [-0.62, Y + 0.118, -0.045], [-0.62, Y + 0.07, -0.068], [-0.62, Y, -0.068]], 0.0058, AVORIO, 14, 6);
    for (const s of [-1, 1]) { ombra(-0.62, s * 0.068, 0.026); T.tornio(L, 'buccia', [-0.62, Y, s * 0.068], [0, 1, 0], [[0, 0.018], [0.005, 0.017], [0.008, 0.009], [0.016, 0.006]], AVORIO, 10); }
    ombra(0.64, 0, 0.036); T.tornio(L, 'buccia', [0.64, Y, 0], [0, 1, 0], [[0, 0.021], [0.007, 0.021], [0.012, 0.013], [0.026, 0.0085], [0.05, 0.013], [0.066, 0.0125], [0.082, 0.0065], [0.088, 0.0105], [0.093, 0.0065], [0.1, 0.0115], [0.111, 0.0125], [0.121, 0.008], [0.124, 0]], AVORIO, 12);
    L.qui(-0.34, Y, -0.31, Math.PI + 0.12, () => Q.mazza(L)); // il manico posa sulla sponda corta
    const M = L.base.clone(), giu = V(0.09, -0.973, 0.213).normalize(), z = V(1, 0, 0).addScaledVector(giu, -giu.x).normalize(), y = V(0, 0, 0).crossVectors(z, giu); L.base.multiply(new THREE.Matrix4().makeBasis(giu, y, z).setPosition(0.98, 1.1363, 0.819)); Q.mazza(L, 0x8a4e24); L.base.copy(M);
  },
  tavolo(L) { const Q = BILIARDO_VERO; Q.campo(L); Q.cornice(L); Q.mantovana(L); Q.sotto(L); Q.giochi(L); }
};
// tutto quello che la vecchia versione disegna con l'origine nel centro del tavolo lascia il posto a questo; il resto della sala ha un'altra origine
rifai('diana', (L, mat, geo, col) => { const e = L.base.elements; if (Math.abs(e[12] - 21) > 1e-3 || Math.abs(e[14] + 39.7) > 1e-3) return false; if (mat === 'tinta' && geo === 'box' && col === 0x8d1f2a) BILIARDO_VERO.tavolo(L); return true; });
