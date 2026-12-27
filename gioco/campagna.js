// CAMPAGNA: i campi di grano, i covoni, il carro di Grimaud e l'esterno del mulino a vento, visti da vicino.
// Da caricare dopo fuori.js e prima di gioco.js. borgo.js chiama campi, carro e mulino solo nella grafica Bella; le pale valgono per tutte e due.
const CAMPAGNA = (() => {
  const FERRO = 0x55565a, QUERCIA = 0x8a6a48, GRIGIO = 0x9a8a74, SCURO = 0x5b3d24, ORO1 = 0xe2be5e, ORO2 = 0xc4923c, VERDINO = 0xb0a256;
  const M4 = (x, y, z, rx, ry, rz) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
  const posa = (L, p, r, f) => { const prima = L.base.clone(); L.base.multiply(M4(...p, ...r)); f(); L.base.copy(prima); };
  // un'asse di legno da un punto all'altro: w di spessore, h di altezza
  const asse = (L, mat, col, a, b, w, h) => { const X = V(...b).sub(V(...a)), l = X.length(); X.normalize(); const Z = X.clone().cross(Math.abs(X.y) > 0.99 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), Y = Z.clone().cross(X), e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); L.add(mat, 'box', col, a.map((v, i) => (v + b[i]) / 2), [l, h, w], [e.x, e.y, e.z]); };
  const tornio = (L, mat, P, lati, col, storto = 0) => L.griglia(mat, lati, P.length - 1, (u, v) => { const [r, y] = P[Math.round(v * (P.length - 1))], a = u * 6.28318, i = Math.round(u * lati) % lati, k = 1 + storto * (caso2(i, Math.round(y * 50)) - 0.5); return [Math.sin(a) * r * k, y, Math.cos(a) * r * k]; }, col, true);
  const punto = (L, b, p, n, c) => { const v = V(...p).applyMatrix4(L.base), e = L.base.elements; b.p.push(v.x, v.y, v.z); b.n.push(e[0] * n[0] + e[4] * n[1] + e[8] * n[2], e[1] * n[0] + e[5] * n[1] + e[9] * n[2], e[2] * n[0] + e[6] * n[1] + e[10] * n[2]); b.u.push(0, 0); b.c.push(c[0], c[1], c[2]); };
  // un filo di paglia: due triangoli che si stringono verso la punta
  const filo = (L, a, m, z, w, giro, col) => { const b = L._b('tinta'), n0 = b.p.length / 3, X = Math.cos(giro) * w, Z = Math.sin(giro) * w, N = [-Math.sin(giro) * 0.5, 0.85, Math.cos(giro) * 0.5], c = tinta3(col), s = scuro(c, 0.62); punto(L, b, [a[0] - X, a[1], a[2] - Z], N, s); punto(L, b, [a[0] + X, a[1], a[2] + Z], N, s); punto(L, b, [m[0] + X, m[1], m[2] + Z], N, c); punto(L, b, [m[0] - X, m[1], m[2] - Z], N, c); punto(L, b, z, N, c); b.ix.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3, n0 + 3, n0 + 2, n0 + 4); };
  // la spiga: quattro giri di chicchi sfalsati e tre reste
  const spiga = (L, p, d, l, col, k) => {
    const b = L._b('tinta'), n0 = b.p.length / 3, D = V(...d).normalize(), T = V(D.y, -D.x, 0.2).cross(D).normalize(), S = D.clone().cross(T), c = tinta3(col), R = [0.35, 1, 0.85, 0.1], r = l * 0.12;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const a = (i + (j % 2) * 0.5) * 1.5708 + k, C = Math.cos(a), G = Math.sin(a), q = [0, 1, 2].map(e => p[e] + D.getComponent(e) * l * j / 3 + (T.getComponent(e) * C + S.getComponent(e) * G) * r * R[j]); punto(L, b, q, [0, 1, 2].map(e => T.getComponent(e) * C + S.getComponent(e) * G), scuro(c, 0.78 + 0.13 * j)); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const g = n0 + j * 4, i2 = (i + 1) % 4; if (j % 2) b.ix.push(g + i, g + 4 + i, g + i2, g + i2, g + 4 + i, g + 4 + i2); else b.ix.push(g + i, g + 4 + i, g + i2, g + i2, g + 4 + i, g + 4 + i2); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + k, C = Math.cos(a) * r, G = Math.sin(a) * r, q = (h, w) => [0, 1, 2].map(e => p[e] + D.getComponent(e) * h + (T.getComponent(e) * C + S.getComponent(e) * G) * w), n1 = b.p.length / 3; for (const v of [q(l * 0.5, 0.7), q(l * 0.62, 0.7), q(l * 1.45, 2.6)]) punto(L, b, v, [0, 1, 0], c); b.ix.push(n1, n1 + 1, n1 + 2); }
  };
  const oro = (x, z, i) => misto(misto(ORO2, ORO1, nebula(x * 0.8 + 3, z * 0.8)), VERDINO, Math.max(0, nebula(x * 0.45, z * 0.45 + 9) - 0.62) * 1.6).map(v => v * (0.86 + 0.26 * caso2(i, 3)));

  function covone(L, p, r, k) { // un fascio di spighe legato in vita
    posa(L, p, r, () => {
      const R = [0.24, 0.2, 0.155, 0.125, 0.135, 0.19, 0.24, 0.02], H = [0, 0.18, 0.38, 0.5, 0.58, 0.76, 0.92, 0.86], n = 26;
      L.griglia('tinta', n, 7, (u, v) => { const j = Math.round(v * 7), i = Math.round(u * n) % n, a = u * 6.28318, q = R[j] * (1 + (i % 2 ? 0.1 : -0.06) + 0.1 * (caso2(i, k) - 0.5)); return [Math.sin(a) * q, H[j] + (j === 6 ? 0.07 * (caso2(i, k + 1) - 0.5) : 0), Math.cos(a) * q]; }, (u, v) => scuro(misto(ORO2, ORO1, caso2(Math.round(u * n) % n, k + 2)), (Math.round(u * n) % 2 ? 0.98 : 0.66) * (v > 0.95 ? 0.5 : 0.78 + 0.25 * v)), true);
      for (const h of [0.49, 0.525]) L.griglia('tinta', 14, 4, (u, v) => { const a = u * 6.28318, g = v * 6.28318, q = 0.142 + Math.cos(g) * 0.016; return [Math.sin(a) * q, h + Math.sin(g) * 0.016 + 0.01 * Math.sin(a), Math.cos(a) * q]; }, 0xa9813f, true); // il legaccio, anche lui di paglia
      for (let i = 0; i < 24; i++) { const a = i * 2.4, q = 0.05 + 0.19 * Math.sqrt((i + 0.5) / 24), X = Math.sin(a), Z = Math.cos(a), h = 0.93 + 0.08 * caso2(i, k + 5), g = 0.35 + q * 2.6; spiga(L, [X * q, h, Z * q], [X * g, 1, Z * g], 0.11, misto(ORO2, 0xf0d583, caso2(i, k + 6)), i); }
      for (let i = 0; i < 12; i++) { const a = i * 2.4 + k, X = Math.sin(a), Z = Math.cos(a), q = 0.3 + 0.1 * caso2(i, k + 7); filo(L, [X * 0.17, 0.3, Z * 0.17], [X * 0.235, 0.14, Z * 0.235], [X * q, 0.015, Z * q], 0.005, a, ORO1); }
    });
  }
  function papavero(L, x, y, z, k) { const g = k * 1.9, dx = 0.05 * Math.cos(g), dz = 0.05 * Math.sin(g), h = 0.55 + 0.25 * caso2(k, 41); filo(L, [x, y, z], [x + dx * 0.4, y + h * 0.7, z + dz * 0.4], [x + dx, y + h, z + dz], 0.005, g, 0x6f8a45);
    L.griglia('tinta', 12, 2, (u, v) => { const a = u * 6.28318, i = Math.round(u * 12) % 12, r = [0.004, 0.034, 0.055][Math.round(v * 2)] * (v > 0.9 && i % 3 === 0 ? 0.78 : 1); return [x + dx + Math.sin(a) * r, y + h + [0, 0.008, 0.036 + (i % 2) * 0.008][Math.round(v * 2)], z + dz + Math.cos(a) * r]; }, (u, v) => (v < 0.2 ? [0.02, 0.012, 0.015] : misto(0xb81f1a, 0xe23a25, v)), true); }
  function fiordaliso(L, x, y, z, k) { const g = k * 2.3, h = 0.5 + 0.25 * caso2(k, 43); filo(L, [x, y, z], [x + 0.02, y + h * 0.7, z], [x + 0.03, y + h, z + 0.01], 0.004, g, 0x7f9460); L.griglia('tinta', 14, 1, (u, v) => { const a = u * 6.28318, r = v ? (Math.round(u * 14) % 2 ? 0.014 : 0.036) : 0.003; return [x + 0.03 + Math.sin(a) * r, y + h + v * 0.016, z + 0.01 + Math.cos(a) * r]; }, (u, v) => tinta3(v ? 0x4a63c8 : 0x3a2f7a), true); }

  function staccionata(L, x, z, w, d) { // pali appuntiti e due stanghe spaccate; a ponente un cancelletto di rami
    const X = w / 2 - 0.08, Z = d / 2 - 0.08, giro = [[-X, 0.65], [-X, Z], [X, Z], [X, -Z], [-X, -Z], [-X, -0.65]]; let k = 0;
    const palo = (a, b) => { const i = k++, h = 1.12 + 0.12 * caso2(i, 51), s = 0.05 * (caso2(i, 52) - 0.5); tuboL(L, 'legnoT', [[a, -0.05, b], [a + s * 0.5, h * 0.55, b - s], [a + s, h, b + s]], t => (t > 0.99 ? 0.012 : t > 0.86 ? 0.045 : 0.058), misto(GRIGIO, QUERCIA, caso2(i, 53)), 8, 7); };
    palo(x + giro[0][0], z + giro[0][1]);
    for (let j = 0; j < 5; j++) { const [a, b] = giro[j], [c, e] = giro[j + 1], l = Math.hypot(c - a, e - b), n = Math.max(1, Math.round(l / 1.75)), nx = Math.sign(b - e) * (Math.abs(b - e) > 0.1 ? 1 : 0), nz = Math.sign(c - a) * (Math.abs(c - a) > 0.1 ? 1 : 0);
      for (let i = 0; i < n; i++) { const A1 = [x + a + (c - a) * i / n, z + b + (e - b) * i / n], B1 = [x + a + (c - a) * (i + 1) / n, z + b + (e - b) * (i + 1) / n]; palo(B1[0], B1[1]); for (const h of [0.45, 0.86]) { const o = 0.035, q = m => h + 0.07 * (caso2(k * 3 + m, 54 + Math.round(h * 9)) - 0.5); tuboL(L, 'legnoT', [[A1[0] - nx * o, q(0), A1[1] - nz * o], [(A1[0] + B1[0]) / 2 - nx * o, q(1) - 0.02, (A1[1] + B1[1]) / 2 - nz * o], [B1[0] - nx * o, q(2), B1[1] - nz * o]], 0.03, misto(GRIGIO, 0xb39a74, caso2(k, 56)), 4, 6); } } }
    for (const q of [-0.5, 0.5]) tuboL(L, 'legnoT', [[x - X, 0.08, z + q], [x - X, 0.6, z + q], [x - X, 1.06, z + q]], 0.026, QUERCIA, 4, 6); for (const h of [0.2, 0.46, 0.72, 0.98]) tuboL(L, 'legnoT', [[x - X - 0.03, h, z - 0.6], [x - X - 0.045, h + 0.01, z], [x - X - 0.03, h, z + 0.6]], 0.02, GRIGIO, 4, 5); tuboL(L, 'legnoT', [[x - X + 0.035, 0.2, z - 0.5], [x - X + 0.035, 0.58, z], [x - X + 0.035, 0.98, z + 0.5]], 0.018, GRIGIO, 4, 5);
  }

  function campo(L, x, z, w, d, k) {
    const passo = 0.36, nz = Math.round((d - 1) / passo), Z0 = z - (nz - 1) * passo / 2, solco = b => 0.035 + 0.075 * Math.abs(Math.cos((b - Z0) / passo * Math.PI)), taglio = b => x - w / 2 + 2.7 + 0.9 * (nebula(b * 0.7 + k, k) - 0.5) + 0.25 * (nebula(b * 3, k + 4) - 0.5), fine = b => x + w / 2 - 0.62 + 0.4 * (nebula(b * 1.3, k + 8) - 0.5);
    // la terra a solchi: ai bordi scende sotto il selciato con un orlo irregolare
    const T = L._b('terra'), n0 = T.p.length / 3, nv = nz * 2 + 2, nu = 14; L.griglia('terra', nu, nv, (u, v) => { const i = Math.round(u * nu), j = Math.round(v * nv), orlo = i === 0 || j === 0 || i === nu || j === nv, X = x + (u - 0.5) * (w - 0.24), b = orlo && (j === 0 || j === nv) ? z + (v - 0.5) * (d - 0.24) : Z0 + ((j - 1) / 2 - 0.5 + 0.5) * passo; return [X, orlo ? -0.04 : solco(b) + 0.03 * nebula(X * 2, b * 2), Math.max(z - d / 2 + 0.12, Math.min(z + d / 2 - 0.12, b))]; }, 0xffffff);
    for (let i = n0; i < T.p.length / 3; i++) { if (T.n[i * 3 + 1] < 0) for (let e = 0; e < 3; e++) T.n[i * 3 + e] *= -1; T.u[i * 2] = T.p[i * 3] / 3; T.u[i * 2 + 1] = -T.p[i * 3 + 2] / 3; } T.ix.splice(T.ix.length - nu * nv * 6, nu * nv * 6, ...giraSu(T, n0, nu, nv));
    // dentro il grano una massa scura: fra le spighe non si vede il selciato
    L.griglia('tinta', 12, 8, (u, v) => { const b = z + (0.5 - v) * (nz * passo - 0.5), a = taglio(b) + 0.35, X = a + (fine(b) - 0.3 - a) * u, o = u < 0.01 || u > 0.99 || v < 0.01 || v > 0.99; return [X, o ? 0.06 : 0.5 + 0.18 * nebula(X * 2, b * 2), b]; }, (u, v, q) => scuro(ORO2, q[1] < 0.1 ? 0.22 : 0.42));
    // le file: mazzi di steli incrociati, piu' scuri al piede, con altezza, colore e piega che cambiano a chiazze
    const B = L._b('grano'); let s = 0, orli = [];
    for (let j = 0; j < nz; j++) { const b0 = Z0 + j * passo, a = taglio(b0), e = fine(b0), n = Math.round((e - a) / 0.43); orli.push([a, b0, -1], [e, b0, 1]);
      for (let i = 0; i <= n; i++, s++) { const X = a + (e - a) * i / n + 0.12 * (caso2(s, 1) - 0.5), b = b0 + 0.12 * (caso2(s, 2) - 0.5) + 0.07 * Math.sin(X * 1.7 + k), alto = 0.92 + 0.3 * nebula(X * 0.9 + k, b * 0.9) + 0.1 * caso2(s, 4), piega = 0.5 * Math.max(0, nebula(X * 0.6 + 7, b * 0.6 + k) - 0.55) + 0.06, dir = 0.8 + 1.2 * nebula(X * 0.3, b * 0.3), c = oro(X, b, s), giu = scuro(misto(c, 0x8a7a3a, 0.35), 0.5);
        for (let t = 0; t < 2; t++) { const g = caso2(s, 5) * 3.14 + t * 1.5, l = 0.31 + 0.05 * caso2(s, 6 + t), C = Math.cos(g) * l, S1 = Math.sin(g) * l, m0 = B.p.length / 3; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { B.p.push(X + C * u + v * piega * Math.cos(dir), 0.04 + v * alto, b + S1 * u + v * piega * Math.sin(dir)); B.n.push(0, 1, 0); B.u.push(t ? (1 - u) / 2 : (u + 1) / 2, v); const q = v ? c : giu; B.c.push(q[0], q[1], q[2]); } B.ix.push(m0, m0 + 1, m0 + 2, m0, m0 + 2, m0 + 3); } } }
    // sull'orlo steli e spighe veri, uno per uno
    const stelo = (X, b, nx, nz2, i) => { const h = 0.78 + 0.32 * caso2(i, 11), f = 0.05 + 0.13 * caso2(i, 12), g = caso2(i, 13) * 6.28, dx = nx * f + 0.05 * Math.cos(g), dz = nz2 * f + 0.05 * Math.sin(g), c = misto(oro(X, b, i), 0xf0d583, 0.25); filo(L, [X, 0.05, b], [X + dx * 0.45, h * 0.65, b + dz * 0.45], [X + dx, h, b + dz], 0.0045, g, c); spiga(L, [X + dx, h - 0.01, b + dz], [dx * 3.4, 0.5 + 0.4 * caso2(i, 14), dz * 3.4], 0.085 + 0.03 * caso2(i, 15), c, g); };
    let i = k * 1000; for (const [a, b, v] of orli) for (let t = 0; t < (v < 0 ? 7 : 3); t++, i++) stelo(a + v * (0.16 - 0.3 * caso2(i, 16)), b + passo * (caso2(i, 17) - 0.5), v, 0, i);
    for (const v of [-1, 1]) { const b = v > 0 ? Z0 + (nz - 1) * passo : Z0, a = taglio(b), e = fine(b); for (let t = 0; t < 85; t++, i++) stelo(a + (e - a) * caso2(i, 16), b + v * (0.2 - 0.25 * caso2(i, 17)), 0, v, i); }
    for (let t = 0; t < 15; t++) { const q = caso2(t, k + 21), b = Z0 + caso2(t, k + 22) * (nz - 1) * passo, v = t % 3, X = v === 2 ? taglio(b) - 0.16 - 0.1 * q : taglio(z) + 0.3 + q * (w - 4.2), Y = v === 2 ? b : v ? Z0 + (nz - 1) * passo + 0.27 : Z0 - 0.27; (t % 5 < 3 ? papavero : fiordaliso)(L, X, 0.05, Y, t + k * 7); }
    // la parte gia' mietuta: stoppie in fila, qualche filo caduto e i covoni in piedi
    for (let j = 0; j < nz; j++) for (let t = 0; t < 9; t++) { const b = Z0 + j * passo + 0.06 * (caso2(j, t) - 0.5), X = x - w / 2 + 0.45 + t * 0.25 + 0.12 * (caso2(t, j + 9) - 0.5); if (X > taglio(b) - 0.2) continue; const h = 0.13 + 0.08 * caso2(j * 9 + t, 31), g = caso2(j * 9 + t, 32) * 3.14; filo(L, [X, 0.05, b], [X + 0.01, h, b], [X + 0.02, h + 0.05, b + 0.01], 0.008, g, 0xd2b468); filo(L, [X + 0.03, 0.05, b + 0.02], [X + 0.035, h * 0.8, b + 0.03], [X + 0.04, h + 0.02, b + 0.04], 0.007, g + 1.4, 0xb8954a); }
    const cx = x - w / 2 + 1.35; for (const [m, u] of [[-1, 0.42], [1, 0.42]]) { const b = z + m * (d / 2 - 1.45); for (let t = 0; t < 4; t++) { const a = t * 1.5708 + 0.6; covone(L, [cx + Math.cos(a) * 0.3, 0.06, b + Math.sin(a) * 0.3], [-0.24 * Math.sin(a), 0, 0.24 * Math.cos(a)], t + k * 10 + m * 5 + 20); } void u; } covone(L, [cx - 0.1, 0.3, z - 0.55], [1.5, 0.5, 0], k + 60);
    staccionata(L, x, z, w, d);
  }
  // la terra va guardata da sopra: riscrive i triangoli dell'ultima griglia nel verso giusto
  const giraSu = (b, n0, nu, nv) => { const R = [], w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = n0 + j * w + i; R.push(k, k + w + 1, k + 1, k, k + w, k + w + 1); } return R; };

  // ruota da carro nel piano xy, asse lungo z: quarti di legno, cerchione di ferro, mozzo e razze
  function ruota(L, R, raggi, fango = 0) {
    const n = 28, s = 0.042, col = (c, r) => u => { const y = -Math.cos(u * 6.28318) * r, m = fango * Math.max(0, Math.min(1, (-y / R - 0.25) * 1.6)); return misto(scuro(c, 0.86 + 0.2 * caso2(Math.floor(u * 7), 3)), 0x8a3a20, m); }, cer = (r1, z1, r2, z2) => (u, v) => { const a = u * 6.28318, r = r1 + (r2 - r1) * v, y = z1 + (z2 - z1) * v; return [Math.sin(a) * r, -Math.cos(a) * r, y]; }, r = R - 0.105;
    L.griglia('legnoT', n, 1, cer(R - 0.012, s, r, s), col(QUERCIA, R), true); L.griglia('legnoT', n, 1, cer(r, -s, R - 0.012, -s), col(QUERCIA, R), true); L.griglia('legnoT', n, 1, cer(r, s, r, -s), col(SCURO, r), true);
    L.griglia('oro', n, 3, (u, v) => { const j = Math.round(v * 3); return cer(R - (j % 3 ? 0 : 0.014), [-s - 0.004, -s - 0.002, s + 0.002, s + 0.004][j], 0, 0)(u, 0); }, col(FERRO, R), true);
    for (let i = 0; i < raggi; i++) { const a = (i + 0.5) / raggi * 6.28318, S1 = Math.sin(a), C = Math.cos(a); tuboL(L, 'legnoT', [[S1 * 0.06, C * 0.06, 0], [S1 * R * 0.5, C * R * 0.5, 0], [S1 * (r + 0.01), C * (r + 0.01), 0]], t => 0.027 - 0.007 * Math.sin(t * 3.14), QUERCIA, 4, 6); }
    const P = [[0.001, -0.13], [0.055, -0.13], [0.06, -0.06], [0.09, -0.04], [0.09, 0.04], [0.06, 0.07], [0.05, 0.15], [0.001, 0.155]]; L.griglia('legnoT', 12, 7, (u, v) => { const [q, h] = P[Math.round(v * 7)], a = u * 6.28318; return [Math.sin(a) * q, -Math.cos(a) * q, h]; }, (u, v) => tinta3(v > 0.8 ? 0x3a3430 : SCURO), true);
  }

  function carro(L) { // quattro ruote, sponde a rastrelliera, sacchi, panca del carrettiere e stanghe alzate
    L.qui(217.6, 0, 22, 0, () => {
      const W = 'legnoT', b = (c, p, s, r) => L.add(W, 'box', c, p, s, r);
      for (let i = 0; i < 6; i++) b(misto(QUERCIA, GRIGIO, caso2(i, 91)), [0.01 * (caso2(i, 92) - 0.5), 1, -0.71 + i * 0.284], [3.76, 0.05, 0.274]);
      for (const k of [-0.55, 0.55]) b(SCURO, [0, 0.905, k], [3.7, 0.13, 0.11]); for (const x of [-1.75, 0, 1.75]) b(SCURO, [x, 0.95, 0], [0.1, 0.045, 1.62]);
      for (const [x, R] of [[-1.2, 0.6], [1.2, 0.5]]) { b(SCURO, [x, R, 0], [0.13, 0.13, 1.72]); b(QUERCIA, [x, (R + 0.065 + 0.84) / 2, 0], [0.17, 0.775 - R, 1.3]); for (const k of [-1, 1]) posa(L, [x, R, k * 0.97], [0, k < 0 ? Math.PI : 0, 0], () => ruota(L, R, x < 0 ? 12 : 10, x < 0 ? 0.85 : 0.5)); }
      tuboL(L, W, [[-1.2, 0.68, 0], [0, 0.66, 0], [1.2, 0.62, 0]], 0.045, SCURO, 4, 7);
      for (const k of [-1, 1]) { const z = h => k * (0.8 + (h - 1) * 0.13); for (let i = 0; i < 7; i++) { const x = -1.74 + i * 0.58; asse(L, W, SCURO, [x, 0.93, z(0.93)], [x, 1.58, z(1.58)], 0.045, 0.055); } b(misto(QUERCIA, GRIGIO, 0.4), [0, 1.13, z(1.13) - k * 0.042], [3.74, 0.17, 0.028]); b(misto(QUERCIA, GRIGIO, 0.8), [0, 1.33, z(1.33) - k * 0.042], [3.74, 0.13, 0.028]); tuboL(L, W, [[-1.86, 1.6, z(1.6)], [0, 1.585, z(1.6)], [1.86, 1.6, z(1.6)]], 0.036, QUERCIA, 6, 7); }
      b(QUERCIA, [-1.86, 1.2, 0], [0.035, 0.32, 1.58]); b(QUERCIA, [1.86, 1.2, 0], [0.035, 0.32, 1.58]); for (const k of [-0.6, 0.6]) L.add('oro', 'box', FERRO, [-1.885, 1.2, k], [0.012, 0.34, 0.05]); L.add('tinta', 'box', 0x2c4a34, [0, 1.25, 0.905], [0.46, 0.36, 0.025], [-0.13, 0, 0]);
      for (let i = 0; i < 7; i++) A.sacco(L, -1.4 + (i % 4) * 0.85, 1.03, i > 3 ? 0.4 : -0.35);
      // panca con la coperta e la mezza salsiccia
      b(misto(QUERCIA, GRIGIO, 0.5), [1.62, 1.68, 0], [0.36, 0.045, 1.8]); for (const k of [-0.86, 0.86]) b(SCURO, [1.62, 1.635, k], [0.3, 0.045, 0.06]);
      L.griglia('stoffa', 10, 8, (u, v) => { const t = u * 1.02, x = t < 0.24 ? 1.425 : t < 0.7 ? 1.425 + (t - 0.24) * 0.85 : 1.816 + 0.012, y = t < 0.24 ? 1.45 + t * 1.12 : t < 0.7 ? 1.719 + 0.006 * Math.sin(v * 9) : 1.719 - (t - 0.7) * 1.1; return [x, y, 0.62 - v * 0.62 + 0.012 * Math.sin(u * 9)]; }, (u, v) => (Math.round(v * 8) % 4 === 1 ? tinta3(0xd8c49a) : tinta3(0x7a3b34)));
      tuboL(L, 'tinta', [[1.55, 1.728, -0.42], [1.62, 1.728, -0.36], [1.7, 1.728, -0.37]], t => (t < 0.02 ? 0.006 : t > 0.98 ? 0.02 : 0.024), u => tinta3(0x8a3a28), 8, 7);
      for (const k of [-0.36, 0.36]) tuboL(L, W, [[1.3, 0.56, k], [1.93, 0.66, k * 1.05], [2.05, 1.4, k * 1.1], [2.16, 2.5, k * 1.05]], t => 0.042 - 0.012 * t, QUERCIA, 12, 7); tuboL(L, W, [[2.04, 1.3, -0.41], [2.04, 1.3, 0], [2.04, 1.3, 0.41]], 0.026, SCURO, 3, 6);
      for (let i = 0; i < 110; i++) { const f = i < 22, x = f ? -1.9 - 0.05 * caso2(i, 95) : (caso2(i, 95) - 0.5) * 3.5, z = (caso2(i, 96) - 0.5) * 1.45, y = f ? 1.39 : 1.03, g = caso2(i, 97) * 6.28, l = 0.1 + 0.1 * caso2(i, 98); if (f) filo(L, [x + 0.08, y - 0.01, z], [x, y + 0.02, z + 0.02], [x - 0.05, y - l, z + 0.05 * Math.cos(g)], 0.004, 1.57, ORO1); else filo(L, [x, y, z], [x + Math.cos(g) * l * 0.6, y + 0.04, z + Math.sin(g) * l * 0.6], [x + Math.cos(g) * l, y + 0.02, z + Math.sin(g) * l], 0.004, g + 1.57, ORO1); }
    });
  }

  function mulino(L) { // la torre sopra il muro, il cappello girevole, l'albero delle pale, il ballatoio con la scala
    const CX = 246, CZ = 37, raggio = y => 5.95 - (y - 4.95) * 0.183, su = (t, r, y) => [CX - Math.cos(t) * r, y, CZ + Math.sin(t) * r], verso = t => Math.atan2(-Math.cos(t), Math.sin(t)), W = 'legnoT';
    L.qui(CX, 0, CZ, 0, () => {
      tornio(L, 'pietraT', [4.95, 6.5, 8, 9.5, 11, 12.5, 13.75].map(y => [raggio(y), y]), 36, (u, v) => scuro(0xd8ccb0, 0.84 + 0.2 * nebula(u * 22, v * 7) - (v > 0.95 ? 0.3 : 0)));
      for (const y of [5.12, 9.3]) { const r = raggio(y); tornio(L, 'pietraT', [[r - 0.05, y - 0.13], [r + 0.1, y - 0.1], [r + 0.1, y + 0.08], [r - 0.05, y + 0.14]], 36, 0xcfc2a2); }
      tornio(L, W, [[raggio(13.6) - 0.1, 13.5], [4.62, 13.52], [4.66, 13.86], [4.4, 13.9]], 36, SCURO); tornio(L, W, [[4.4, 13.93], [4.92, 13.86]], 36, SCURO); // il cordolo su cui ruota il cappello e il sotto della gronda
      const n = 9; for (let i = 0; i < n; i++) { const r = 5.02 - i * 0.55, y = 13.84 + i * 0.49; tornio(L, 'tegole', [[r - 0.1, y], [r + 0.02, y + 0.02], [Math.max(0.03, r - 0.56), y + 0.53]], 36, (u, v) => scuro(0x6b4a32, (0.86 + 0.3 * caso2(Math.round(u * 36) % 36, i)) * (v < 0.3 ? 0.6 : 1)), 0.012); }
      L.add('oro', 'cil', FERRO, [0, 18.7, 0], [0.03, 1.1, 0.03]); L.add('oro', 'palla', OROC, [0, 18.5, 0], [0.13, 0.13, 0.13]); posa(L, [0, 19.05, 0], [0, 0.5, 0], () => { L.add('oro', 'box', FERRO, [0, 0, 0], [0.9, 0.035, 0.02]); L.add('oro', 'box', FERRO, [0.42, 0, 0], [0.26, 0.24, 0.016]); L.add('oro', 'cono', FERRO, [-0.52, 0, 0], [0.08, 0.2, 0.03], [0, 0, 1.5708]); });
    });
    // finestre con cornice di pietra e scuri
    for (const [t, y] of [[0.3, 8.1], [-0.28, 10.9], [0.62, 11.2], [-0.75, 8]]) posa(L, su(t, raggio(y) - 0.02, y), [-0.18, verso(t), 0], () => { L.add('tinta', 'box', 0x33465c, [0, 0, 0], [0.62, 0.92, 0.12]); for (const k of [-1, 1]) { L.add('pietraT', 'box', 0xe5dac2, [k * 0.39, 0, 0.02], [0.16, 1.16, 0.28]); L.add('pietraT', 'box', 0xe5dac2, [0, k * 0.54, 0.02 + (k < 0 ? 0.04 : 0)], [0.94, 0.16, k < 0 ? 0.36 : 0.28]); posa(L, [k * 0.7, 0, 0.17], [0, 0, 0], () => { for (const q of [-0.14, 0, 0.14]) L.add(W, 'box', 0x6f7f70, [q, 0, 0], [0.132, 0.98, 0.03]); for (const q of [-0.32, 0.32]) L.add(W, 'box', 0x5f6f60, [0, q, 0.026], [0.42, 0.07, 0.022]); }); } L.add(W, 'box', 0xe2d6bc, [0, 0, 0.075], [0.045, 0.9, 0.03]); L.add(W, 'box', 0xe2d6bc, [0, 0.1, 0.075], [0.62, 0.045, 0.028]); });
    // l'abbaino di assi da cui esce l'albero
    for (const k of [-1, 1]) { for (let i = 0; i < 4; i++) L.add(W, 'box', misto(QUERCIA, GRIGIO, caso2(i, 81 + k)), [241.1, 12.36 + i * 0.4, CZ + k * 0.62], [1.7, 0.385, 0.05]); L.quad('tegole', ...(k > 0 ? [[240.1, 13.75, CZ + 0.85], [242.6, 13.75, CZ + 0.85], [242.6, 14.6, CZ], [240.1, 14.6, CZ]] : [[242.6, 13.75, CZ - 0.85], [240.1, 13.75, CZ - 0.85], [240.1, 14.6, CZ], [242.6, 14.6, CZ]]), undefined, 0x6b4a32); L.quad(W, ...(k > 0 ? [[240.1, 14.56, CZ], [242.6, 14.56, CZ], [242.6, 13.71, CZ + 0.85], [240.1, 13.71, CZ + 0.85]] : [[242.6, 14.56, CZ], [240.1, 14.56, CZ], [240.1, 13.71, CZ - 0.85], [242.6, 13.71, CZ - 0.85]]), undefined, SCURO); asse(L, W, SCURO, [240.4, 12.2, CZ + k * 0.5], [241.55, 11.2, CZ + k * 0.5], 0.12, 0.14); asse(L, W, SCURO, [240.12, 13.72, CZ + k * 0.87], [240.12, 14.6, CZ + k * 0.005], 0.05, 0.12); }
    for (let i = 0; i < 6; i++) { const z = -0.5 + i * 0.2, h = 14.45 - Math.abs(z) - 12.15; L.add(W, 'box', misto(QUERCIA, GRIGIO, caso2(i, 85)), [240.3, 12.15 + h / 2, CZ + z], [0.05, h, 0.19]); } L.add(W, 'box', SCURO, [241, 12.13, CZ], [1.5, 0.08, 1.2]);
    tuboL(L, W, [[241.2, 13, CZ], [240, 13, CZ], [238.72, 13, CZ]], 0.21, 0x7a5a3a, 4, 12); for (const x of [240.05, 239.1]) tuboL(L, 'oro', [[x + 0.05, 13, CZ], [x, 13, CZ], [x - 0.05, 13, CZ]], 0.222, FERRO, 4, 12); L.add('pietraT', 'box', 0xb5a78a, [240.2, 12.7, CZ], [0.2, 0.2, 0.6]);
    // la ruota di manovra che gira il cappello, con la sua fune
    { const t = 0.86, p = su(t, 5.05, 13.05); posa(L, p, [0, verso(t), 0], () => ruota(L, 0.62, 8)); tuboL(L, W, [su(t, 4.3, 13.05), su(t, 4.7, 13.05), su(t, 5.0, 13.05)], 0.05, SCURO, 4, 7); for (const k of [-1, 1]) { const o = [Math.sin(t) * k * 0.62, 0, Math.cos(t) * k * 0.62], q = (r, y, f) => su(t, r, y).map((v, i) => v + o[i] * f); tuboL(L, 'tinta', [q(5.05, 13.05, 1), q(5.6, 9, 0.8), q(6.15, 5.3, 0.25)], 0.014, 0xb59a68, 6, 4); } }
    // il ballatoio: assi, mensole, parapetto e scala a pioli verso la finestra
    { const x0 = 238.98, x1 = 239.92, y = 5.3, z0 = 34.1, z1 = 39.9; for (let i = 0; i < 20; i++) L.add(W, 'box', misto(QUERCIA, GRIGIO, caso2(i, 86)), [(x0 + x1) / 2, y, z0 + 0.145 + i * 0.29], [x1 - x0, 0.05, 0.28]); for (const x of [x0 + 0.1, x1 - 0.12]) L.add(W, 'box', SCURO, [x, y - 0.085, (z0 + z1) / 2], [0.12, 0.12, z1 - z0]);
      for (let i = 0; i < 4; i++) { const z = z0 + 0.25 + i * (z1 - z0 - 0.5) / 3; L.add(W, 'box', SCURO, [(x0 + x1) / 2, y - 0.21, z], [x1 - x0, 0.13, 0.13]); asse(L, W, SCURO, [x0 + 0.12, y - 0.27, z], [239.86, y - 1.05, z], 0.1, 0.11); L.add(W, 'box', SCURO, [239.88, y - 0.72, z], [0.1, 0.95, 0.13]); }
      for (let i = 0; i < 8; i++) L.add(W, 'box', SCURO, [x0 + 0.05, y + 0.41, z0 + 0.05 + i * (z1 - z0 - 0.1) / 7], [0.07, 0.78, 0.07]); for (const h of [0.42, 0.8]) L.add(W, 'box', QUERCIA, [x0 + 0.05, y + h, (z0 + z1) / 2], [h > 0.5 ? 0.1 : 0.04, 0.05, z1 - z0 - 0.02]); for (const z of [z0 + 0.05, z1 - 0.05]) L.add(W, 'box', QUERCIA, [(x0 + x1) / 2, y + 0.8, z], [x1 - x0 - 0.12, 0.05, 0.08]);
      for (let i = 0; i < 4; i++) L.add(W, 'box', misto(QUERCIA, SCURO, caso2(i, 88)), [239.88, y + 1.02, 35.6 + i * 0.235], [0.05, 1.96, 0.225]); for (const h of [0.45, 1.6]) L.add('oro', 'box', FERRO, [239.848, y + h, 35.93], [0.014, 0.06, 0.8]); for (const k of [-1, 1]) L.add(W, 'box', SCURO, [239.88, y + 1.04, 35.95 + k * 0.54], [0.12, 2.02, 0.13]); L.add(W, 'box', SCURO, [239.88, y + 2.1, 35.95], [0.13, 0.13, 1.24]);
      const A1 = [239.5, y + 0.03, 38.0], B1 = [240.72, 8.15, 38.35]; const s = t => A1.map((v, i) => v + (B1[i] - v) * t); for (const k of [-0.24, 0.24]) tuboL(L, W, [0, 0.5, 1].map(t => { const q = s(t); return [q[0], q[1], q[2] + k]; }), 0.032, GRIGIO, 4, 6); for (let i = 1; i < 10; i++) { const q = s(i / 10); tuboL(L, W, [[q[0], q[1], q[2] - 0.24], [q[0], q[1], q[2]], [q[0], q[1], q[2] + 0.24]], 0.019, QUERCIA, 4, 5); } }
  }

  // le quattro pale: stanga, listelli, regoli e tela tesa dal vento. Girano attorno a x come prima
  function pale1() {
    const L = new Lotto(), G = new THREE.Group(), T = 'tinta', sv = (y, z) => z * (0.3 - 0.034 * y); // la pala e' un po' svirgolata: piu' inclinata vicino al mozzo
    tuboL(L, T, [[0.25, 0, 0], [0, 0, 0], [-0.34, 0, 0]], 0.3, 0x4a3320, 4, 12); tuboL(L, T, [[-0.3, 0, 0], [-0.4, 0, 0], [-0.47, 0, 0]], t => 0.24 * (1 - t * 0.98), 0x55565a, 4, 12);
    for (let i = 0; i < 4; i++) posa(L, [0, 0, 0], [Math.PI / 2 - i * Math.PI / 2 - 0.4, 0, 0], () => {
      L.add(T, 'box', 0x6b4a2c, [0, 1.75, 0], [0.24, 3.5, 0.26]); L.add(T, 'box', 0x7d5a38, [0, 4.9, 0], [0.15, 3.1, 0.17]); for (const y of [0.75, 2.9, 3.35]) L.add(T, 'box', 0x45464a, [0, y, 0], [0.27, 0.08, 0.29]);
      for (let k = 0; k < 13; k++) { const y = 1.35 + k * 0.415; asse(L, T, 0x8a6a48, [sv(y, -0.3), y, -0.3], [sv(y, 1.26), y, 1.26], 0.035, 0.05); }
      for (const z of [-0.29, 0.45, 0.85, 1.24]) for (let k = 0; k < 3; k++) { const a = 1.28 + k * 1.7, b = a + 1.7; asse(L, T, 0x9a7a54, [sv(a, z) + 0.035, a, z], [sv(b, z) + 0.035, b, z], 0.04, 0.03); }
      const tela1 = (u, v, d) => { const z = 0.16 + u * 1.06, y = 1.4 + v * 4.86; return [sv(y, z) + d + 0.022 * Math.sin(v * 37.7) * Math.sin(u * 3.14) - 0.02 * Math.sin(u * 3.14), y, z]; }, c = (u, v) => scuro(0xf2e8d0, 0.8 + 0.22 * nebula(u * 4 + i * 9, v * 9) - (u > 0.98 || v < 0.02 ? 0.1 : 0)); L.griglia(T, 5, 24, (u, v) => tela1(u, v, -0.07), c); L.griglia(T, 5, 24, (u, v) => tela1(1 - u, v, -0.055), (u, v) => scuro(c(1 - u, v), 0.8));
      for (const y of [1.6, 3.2, 4.8, 6.2]) asse(L, T, 0xb59a68, [-0.12, y, -0.12], [sv(y, 0.2) - 0.085, y, 0.2], 0.02, 0.02); if (i === 1) L.griglia(T, 2, 2, (u, v) => { const q = tela1(0.45 + u * 0.35, 0.42 + v * 0.12, -0.086); return q; }, 0xc9b088); // una toppa
    });
    G.add(L.gruppo()); G.position.set(238.5, 13, 37); return G;
  }
  return { campi: L => { campo(L, 233.5, 26.5, 9.6, 6, 1); campo(L, 234, 48, 9, 6.6, 2); }, carro, mulino, pale: pale1, covone, ruota };
})();
