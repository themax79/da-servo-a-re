// TAPPETI: la Savonnerie. Un disegno per ogni stanza (fondo nero o bruno, girali d'acanto, fiori, gigli, medaglione e bordo), spessore vero, orlo tondo e frangia.
// Tutti i disegni stanno in una sola immagine: di ognuno e' dipinto un quarto, gli altri tre sono lo specchio. Il materiale resta 'tappeto', con lo stesso programma.
const TAPPETI = (() => {
  const P2 = Math.PI * 2, LATO = 512, ORLO = 16, UTILE = LATO - 2 * ORLO, W = LATO * 4, H = LATO * 2 + 64, ALTO = 0.024, TONDO = 0.016, FRANGIA = 0.055;
  // stanza: centro x, centro z, mezza larghezza in x, mezza in z; poi i colori
  const ORI = ['#5b3a12', '#b98835', '#ecd08a'], BRONZO = ['#3d2a14', '#94703a', '#d3b677'], VERDI = ['#1c2c1c', '#4e6b3c', '#93a663'], AZZURRI = ['#14233f', '#3d5b8c', '#93acc9'];
  const ROSA = ['#6d2130', '#c5606c', '#f0b9b4'], ROSSO = ['#4c0f18', '#a82c36', '#de7a68'], BLU = ['#182c5c', '#4a6fb0', '#b3c9e4'], AVORIO = ['#7c6540', '#dccba0', '#f7efd8'], GIALLO = ['#74501a', '#d9a440', '#f5dc92'];
  const D = {
    apollo: { p: [-11.8, -36.15, 1.75, 2.25], schema: 0, fondo: '#17130f', bordo: '#7c1a25', foglie: ORI, altre: AZZURRI, fiori: [GIALLO, ROSSO, AVORIO], tondo: '#24407c', centro: 'sole' },
    mercurio: { p: [-1, -36.1, 2.2, 2.8], schema: 1, fondo: '#2a1a10', bordo: '#1f3766', foglie: ORI, altre: ROSSO, fiori: [AVORIO, ROSA, BLU], tondo: '#8a1d2a', centro: 'gigli' },
    regina: { p: [-7.5, 37, 1.9, 2.4], schema: 2, fondo: '#1a1512', bordo: '#d8c79f', foglie: AZZURRI, altre: ORI, fiori: [ROSA, AVORIO, BLU], tondo: '#d9c8a2', centro: 'rosa' },
    camera: { p: [-8.4, 0, 2, 2.6], schema: 1, fondo: '#14110f', bordo: '#26427c', foglie: ORI, altre: ROSSO, fiori: [ROSSO, AVORIO, GIALLO], tondo: '#7d1824', centro: 'sole' },
    consiglio: { p: [-10, -12.4, 2.6, 2], schema: 0, fondo: '#2b1c12', bordo: '#17130f', foglie: AZZURRI, altre: ORI, fiori: [AVORIO, GIALLO, ROSSO], tondo: '#24407c', centro: 'gigli' },
    blu: { p: [49.1, -36.8, 1.5, 1.8], schema: 2, fondo: '#1b1814', bordo: '#2b4c86', foglie: BRONZO, altre: AZZURRI, fiori: [BLU, AVORIO, GIALLO], tondo: '#d5c59c', centro: 'rosa' },
    verde: { p: [59.1, -36.8, 1.5, 1.8], schema: 0, fondo: '#2a1c12', bordo: '#2c5340', foglie: VERDI, altre: ORI, fiori: [ROSA, GIALLO, AVORIO], tondo: '#2c5340', centro: 'rosa' },
    rossa: { p: [69.1, -36.8, 1.5, 1.8], schema: 1, fondo: '#17130f', bordo: '#8a2230', foglie: BRONZO, altre: ROSSO, fiori: [ROSSO, AVORIO, ROSA], tondo: '#8a2230', centro: 'gigli' }
  }, NOMI = Object.keys(D);
  for (const k of NOMI) { const p = D[k].p; D[k].a = Math.min(p[2], p[3]); D[k].b = Math.max(p[2], p[3]); }

  // ---- il pennello: solo macchie piene di colore, come i nodi di lana ----
  const poli = (g, P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const ovale = (g, x, y, a, b, col, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r, 0, P2); g.fill(); };
  function nastro(g, S, w, col) { // striscia che segue i punti, larga w(t)
    const A = [], B = [], n = S.length - 1; S.forEach((p, i) => { const q = S[Math.max(0, i - 1)], r = S[Math.min(n, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, k = w(i / n), x = -(r[1] - q[1]) / l * k, y = (r[0] - q[0]) / l * k; A.push([p[0] + x, p[1] + y]); B.unshift([p[0] - x, p[1] - y]); }); poli(g, [...A, ...B], col);
  }
  function acanto(g, x, y, ang, l, w, T, curva = 0) { // foglia a lobi: contorno scuro, corpo, luce lungo la costa
    const S = [[x, y]], n = 20; for (let i = 0; i < n; i++) { const a = ang + curva * i / n, p = S[i]; S.push([p[0] + Math.cos(a) * l / n, p[1] + Math.sin(a) * l / n]); }
    const f = t => w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * t)), 0.8) * (0.62 + 0.38 * Math.abs(Math.sin(t * Math.PI * 3.5 + 0.5))); nastro(g, S, t => f(t) + 0.009, T[0]); nastro(g, S, f, T[1]); nastro(g, S.slice(1, 17), t => f(t) * 0.42, T[2]); nastro(g, S.slice(0, 16), t => 0.006 * (1 - t), T[0]);
  }
  function fiore(g, x, y, r, T, n = 6) { // corolla doppia
    for (let i = 0; i < n; i++) { const a = i / n * P2 + 0.3; ovale(g, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.46, r * 0.36, T[0], a); } for (let i = 0; i < n; i++) { const a = i / n * P2 + 0.3; ovale(g, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.38, r * 0.27, T[1], a); ovale(g, x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * 0.2, r * 0.13, T[2], a); }
    ovale(g, x, y, r * 0.32, r * 0.32, T[0]); ovale(g, x, y, r * 0.23, r * 0.23, T === GIALLO ? ROSSO[1] : GIALLO[1]); ovale(g, x, y, r * 0.1, r * 0.1, GIALLO[2]);
  }
  function girale(g, x, y, R, ang, verso, T, T2, fi) { // ramo a chiocciola con le foglie in fuori e un fiore nell'occhio
    const p = t => { const a = ang + verso * t * Math.PI * 2.3, r = R * (1 - 0.7 * t); return [x + Math.cos(a) * r, y + Math.sin(a) * r, a]; }, S = Array.from({ length: 41 }, (_, i) => p(i / 40)), w = t => R * 0.085 * (1 - 0.6 * t) * Math.min(1, 0.25 + t * 6), q0 = p(0);
    for (const [s, l, U] of [[-0.75, 0.62, T], [0.7, 0.5, T], [0, 0.55, T2]]) acanto(g, q0[0], q0[1], q0[2] - verso * Math.PI / 2 + s, R * l, R * 0.13, U, s * 1.2);
    for (let i = 0; i < 6; i++) { const t = 0.2 + i * 0.13, q = p(t), k = 1 - 0.75 * t; acanto(g, q[0], q[1], q[2] + Math.PI - verso * 1.1, R * 0.42 * k, R * 0.1 * k, T2, verso * 0.9); }
    for (let i = 0; i < 6; i++) { const t = 0.05 + i * 0.075, q = p(t); acanto(g, q[0], q[1], q[2] + verso * 0.8, R * (0.62 - i * 0.03), R * 0.17, i % 3 === 1 ? T2 : T, -verso * 0.7); }
    nastro(g, S, t => w(t) + 0.008, T[0]); nastro(g, S, w, T[1]); nastro(g, S, t => w(t) * 0.38, T[2]); fiore(g, x, y, R * 0.29, fi);
  }
  const gigli = (g, x, y, s, col, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); giglio(g, 0, 0, s, col); g.restore(); };
  const riquadro = (g, a, b, d, col) => { g.fillStyle = col; g.fillRect(-a + d, -b + d, 2 * (a - d), 2 * (b - d)); };
  function dipingi(g, d) { // misure in metri, dal centro
    const { a, b } = d, B = 0.32, A1 = a - B, B1 = b - B, O = ORI, m = A1 * 0.4, T = d.foglie, T2 = d.altre, F = d.fiori, quattro = f => { for (const i of [-1, 1]) for (const j of [-1, 1]) { g.save(); g.scale(i, j); f(); g.restore(); } };
    // bordo: orlo scuro, listelli d'oro, fascia con fiori e foglie, un giglio in ogni angolo
    g.fillStyle = '#120f0d'; g.fillRect(-a - 1, -b - 1, 2 * a + 2, 2 * b + 2); riquadro(g, a, b, 0.032, O[1]); riquadro(g, a, b, 0.046, O[2]); riquadro(g, a, b, 0.054, O[0]); riquadro(g, a, b, 0.062, d.bordo); riquadro(g, a, b, B - 0.062, O[0]); riquadro(g, a, b, B - 0.054, O[1]); riquadro(g, a, b, B - 0.034, O[2]); riquadro(g, a, b, B - 0.026, O[0]); riquadro(g, a, b, B - 0.016, d.fondo);
    const c = B / 2, chiaro = d.bordo === '#d8c79f', TB = chiaro ? T : O; quattro(() => {
      for (const [lun, giro] of [[a, 0], [b, 1]]) { const L = lun - B - 0.03, n = Math.max(3, Math.round(L / 0.27)), q = L / n; g.save(); if (giro) g.transform(0, 1, 1, 0, 0, 0); const Y = (giro ? a : b) - c; for (let i = 0; i <= n; i++) { const X = i * q; if (i % 2) { for (const s of [-1, 1]) { acanto(g, X, Y + 0.035, -Math.PI / 2 + s * 1.05, 0.13, 0.026, TB, s * 1.2); acanto(g, X, Y + 0.035, -Math.PI / 2 + s * 0.4, 0.115, 0.018, TB, s * 0.5); } ovale(g, X, Y + 0.035, 0.024, 0.019, chiaro ? ROSA[1] : O[2]); } else { fiore(g, X, Y, 0.066, F[(i / 2) % F.length]); } } g.restore(); }
      g.fillStyle = O[0]; g.fillRect(a - c - 0.108, b - c - 0.108, 0.216, 0.216); g.fillStyle = O[1]; g.fillRect(a - c - 0.099, b - c - 0.099, 0.198, 0.198); g.fillStyle = d.tondo === d.bordo ? d.fondo : d.tondo; g.fillRect(a - c - 0.084, b - c - 0.084, 0.168, 0.168); gigli(g, a - c, b - c, 0.07, d.tondo === '#d9c8a2' || d.tondo === '#d5c59c' ? BLU[1] : O[2], Math.PI * 0.75);
    });
    // campo, in tre maniere: girali verso gli angoli, girali verso il medaglione, ghirlande di fiori
    quattro(() => {
      const R = Math.min(A1 * 0.27, B1 * 0.2), fiori = Q => { for (const [x, y, r, k] of Q) fiore(g, A1 * x, B1 * y, r * A1 / 1.3, F[k], 5); };
      if (d.schema === 0) { acanto(g, A1 * 0.16, B1 * 0.66, -0.35, A1 * 0.42, 0.075, T2, 0.9); girale(g, A1 * 0.6, B1 * 0.46, R, Math.PI * 1.05, -1, T, T2, F[0]); girale(g, A1 * 0.7, B1 * 0.81, R * 0.6, -Math.PI * 0.55, 1, T, T2, F[1]); fiori([[0.2, 0.55, 0.05, 1], [0.12, 0.49, 0.036, 2], [0.4, 0.8, 0.045, 0], [0.93, 0.66, 0.036, 2], [0.33, 0.89, 0.04, 2]]); }
      else if (d.schema === 1) { girale(g, A1 * 0.6, B1 * 0.74, R * 1.05, Math.PI * 0.95, 1, T, T2, F[0]); girale(g, A1 * 0.74, B1 * 0.36, R * 0.62, Math.PI * 0.55, -1, T, T2, F[2]); acanto(g, A1 * 0.12, B1 * 0.6, -0.2, A1 * 0.36, 0.07, T2, -0.9); fiori([[0.27, 0.51, 0.05, 1], [0.4, 0.48, 0.036, 2], [0.94, 0.52, 0.036, 1], [0.1, 0.52, 0.036, 0], [0.94, 0.94, 0.04, 1]]); }
      else { // festoni: un ramo che gira attorno al medaglione, carico di fiori grandi e piccoli
        const p = t => { const u = 0.1 + t * 1.36; return [Math.cos(u) * A1 * 0.82, B1 * (0.1 + 0.62 * Math.pow(Math.sin(u), 1.5)) + Math.sin(t * Math.PI) * B1 * 0.12]; }, S = Array.from({ length: 31 }, (_, i) => p(i / 30)); nastro(g, S, () => 0.016, VERDI[0]); nastro(g, S, () => 0.009, VERDI[1]);
        for (let i = 0; i < 15; i++) { const a0 = p(i / 15), a1 = p((i + 1) / 15), t = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]); for (const k of [-1, 1]) acanto(g, a0[0], a0[1], t + k * 0.95, A1 * 0.12, 0.024, i % 3 ? VERDI : T, k * 0.5); } for (let i = 0; i < 8; i++) { const q = p((i + 0.4) / 8); fiore(g, q[0], q[1], A1 * [0.05, 0.075, 0.095, 0.105, 0.105, 0.09, 0.07, 0.05][i], F[i % 3], i % 2 ? 6 : 8); }
        girale(g, A1 * 0.73, B1 * 0.8, R * 0.6, -Math.PI * 0.75, 1, T, T2, F[1]); acanto(g, A1 * 0.52, B1 * 0.93, Math.PI, A1 * 0.3, 0.05, T, 0.5); fiori([[0.34, 0.86, 0.045, 2], [0.24, 0.6, 0.04, 1]]);
      }
      acanto(g, A1 * 0.95, B1 * 0.96, -2.3, 0.2, 0.05, T2, 0.7);
      for (const [t, l, c, U] of [[0.18, 1, 0.5, T], [0.75, 0.95, 0.7, T2], [1.3, 0.8, 0.5, T]]) acanto(g, A1 * 0.95, 0, Math.PI - t, A1 * 0.24 * l, A1 * 0.034, U, -c); // palmetta a meta' dei lati
    });
    for (const s of [-1, 1]) fiore(g, s * A1 * 0.95, 0, A1 * 0.06, F[1], 6);
    // in testa e in fondo una conchiglia con il giglio; ai lati una palmetta
    quattro(() => { const Y = B1 * 0.8, r = Math.min(0.2, A1 * 0.15); for (let i = 0; i < 5; i++) acanto(g, r * 0.3, Y, -Math.PI / 2 + 0.25 + i * 0.55, r * 1.75, r * 0.3, i % 2 ? T2 : O, 0.4); ovale(g, 0, Y, r * 1.05, r * 1.2, O[0]); ovale(g, 0, Y, r, r * 1.14, O[1]); ovale(g, 0, Y, r * 0.9, r * 1.03, O[2]); ovale(g, 0, Y, r * 0.84, r * 0.96, d.tondo); });
    for (const s of [-1, 1]) { const r = Math.min(0.2, A1 * 0.15); gigli(g, 0, s * B1 * 0.8, r * 0.66, d.centro === 'rosa' && d.tondo !== '#2c5340' ? BLU[1] : O[2], s > 0 ? Math.PI : 0); }
    // medaglione: corona di foglie, ghirlanda, cornice d'oro
    for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24 * P2; acanto(g, Math.cos(t) * m * 0.92, Math.sin(t) * m * 0.92, t, m * 0.42, m * 0.1, i % 2 !== (Math.floor(i / 6) % 2) ? T : T2, 0); }
    for (const [k, col] of [[1.03, O[0]], [1, O[1]], [0.95, O[2]], [0.93, O[0]], [0.91, d.fondo]]) ovale(g, 0, 0, m * k, m * k, col); for (let i = 0; i < 24; i++) { const t = i / 24 * P2, z = [0, 1, 2, 1, 0, 1, 2, 1][i % 8 > 4 ? 8 - i % 8 : i % 8]; fiore(g, Math.cos(t) * m * 0.79, Math.sin(t) * m * 0.79, m * (i % 2 ? 0.075 : 0.1), F[z], 5); }
    for (const [k, col] of [[0.67, O[0]], [0.65, O[1]], [0.61, O[2]], [0.595, d.tondo]]) ovale(g, 0, 0, m * k, m * k, col);
    if (d.centro === 'sole') { for (let i = 0; i < 16; i++) { const t = i / 16 * P2, l = m * (i % 2 ? 0.44 : 0.55), w = 0.13; poli(g, [[Math.cos(t - w) * m * 0.2, Math.sin(t - w) * m * 0.2], [Math.cos(t) * l, Math.sin(t) * l], [Math.cos(t + w) * m * 0.2, Math.sin(t + w) * m * 0.2]], i % 2 ? O[1] : O[2]); } ovale(g, 0, 0, m * 0.24, m * 0.24, O[0]); ovale(g, 0, 0, m * 0.225, m * 0.225, O[1]); ovale(g, 0, 0, m * 0.18, m * 0.18, O[2]); fiore(g, 0, 0, m * 0.15, GIALLO, 8); }
    else if (d.centro === 'gigli') { for (let i = 0; i < 4; i++) { const t = i / 4 * P2, q = t + P2 / 8; gigli(g, Math.cos(t) * m * 0.33, Math.sin(t) * m * 0.33, m * 0.2, O[2], t + Math.PI / 2); acanto(g, Math.cos(q) * m * 0.12, Math.sin(q) * m * 0.12, q, m * 0.38, m * 0.05, O, 0); } fiore(g, 0, 0, m * 0.13, AVORIO, 8); }
    else { for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * P2; acanto(g, Math.cos(t) * m * 0.2, Math.sin(t) * m * 0.2, t, m * 0.36, m * 0.075, VERDI, 0); } fiore(g, 0, 0, m * 0.4, F[0], 8); fiore(g, 0, 0, m * 0.22, F[1], 8); }
  }
  const foglio = () => tela(W, H, g => {
    g.fillStyle = '#120f0d'; g.fillRect(0, 0, W, H);
    NOMI.forEach((k, i) => { const d = D[k], x = i % 4 * LATO, y = (i >> 2) * LATO; g.save(); g.beginPath(); g.rect(x, y, LATO, LATO); g.clip(); g.translate(x + ORLO, y + ORLO); g.scale(UTILE / d.a, UTILE / d.b); dipingi(g, d); g.restore(); });
    const y = LATO * 2; g.fillStyle = '#b39f74'; g.fillRect(0, y, W, 64); for (let i = 0; i < W / 8; i++) { g.fillStyle = ['#d9c99f', '#cdbb8e', '#e2d4ae', '#c4b184'][(i * 7 + (i >> 2)) % 4]; g.fillRect(i * 8 + 1, y, 6, 64); } g.fillStyle = '#8a7448'; g.fillRect(0, y + 18, W, 3); // i fili della frangia, legati in cima
  }, { fermo: true });

  // ---- il tappeto disteso: y e' il pavimento, a e b le mezze misure in x e in z ----
  function stendi(L, k, cx, y, cz, a, b) {
    const i = Math.max(0, NOMI.indexOf(k)), px = i % 4 * LATO + ORLO, py = (i >> 2) * LATO + ORLO, gira = a > b; if (gira) [a, b] = [b, a];
    L.qui(cx, y, cz, gira ? Math.PI / 2 : 0, () => {
      const G = L._b('tappeto'), M = L.base, N = new THREE.Matrix3().getNormalMatrix(M), v = V(0, 0, 0), q1 = V(0, 0, 0), q2 = V(0, 0, 0);
      const uv = (x, z) => [(px + Math.abs(x) / a * UTILE) / W, 1 - (py + Math.abs(z) / b * UTILE) / H];
      const faccia = (Q, n, U) => { // quattro angoli [x, y, z], una normale per angolo; il verso si mette a posto da solo
        q1.set(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1], Q[1][2] - Q[0][2]); q2.set(Q[2][0] - Q[0][0], Q[2][1] - Q[0][1], Q[2][2] - Q[0][2]); q1.cross(q2); const o = q1.x * n[0][0] + q1.y * n[0][1] + q1.z * n[0][2] < 0 ? [3, 2, 1, 0] : [0, 1, 2, 3], n0 = G.p.length / 3;
        for (const j of G.ix ? o : [o[0], o[1], o[2], o[0], o[2], o[3]]) { v.set(...Q[j]).applyMatrix4(M); G.p.push(v.x, v.y, v.z); v.set(...n[j]).applyMatrix3(N).normalize(); G.n.push(v.x, v.y, v.z); G.u.push(...(U ? U[j] : uv(Q[j][0], Q[j][2]))); G.c.push(1, 1, 1); } if (G.ix) G.ix.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
      };
      const A0 = a - TONDO, B0 = b - TONDO, su = [0, 1, 0], S = [[0, ALTO, 0, 1], [0.6, ALTO * 0.86, 0.55, 0.83], [1, ALTO * 0.45, 1, 0.25], [1, 0, 1, 0]];
      for (const s of [-1, 1]) for (const t of [-1, 1]) {
        faccia([[0, ALTO, 0], [s * A0, ALTO, 0], [s * A0, ALTO, t * B0], [0, ALTO, t * B0]], [su, su, su, su]);
        for (let j = 0; j < 3; j++) { const [o, h, m, w] = S[j], [o2, h2, m2, w2] = S[j + 1], x = A0 + o * TONDO, x2 = A0 + o2 * TONDO, z = B0 + o * TONDO, z2 = B0 + o2 * TONDO;
          faccia([[s * x, h, 0], [s * x2, h2, 0], [s * x2, h2, t * z2], [s * x, h, t * z]], [[s * m, w, 0], [s * m2, w2, 0], [s * m2, w2, 0], [s * m, w, 0]]); faccia([[0, h, t * z], [0, h2, t * z2], [s * x2, h2, t * z2], [s * x, h, t * z]], [[0, w, t * m], [0, w2, t * m2], [0, w2, t * m2], [0, w, t * m]]); }
      }
      // frangia sui lati corti: fiocchetti di lana, un po' disuguali
      const n = Math.round(2 * a / (L.fine ? 0.036 : 0.25)), w = 2 * a / n, r = L.fine ? 0.33 : 0.5; for (const t of [-1, 1]) for (let j = 0; j < n; j++) { const x = -a + j * w, c = x + w / 2 + (L.fine ? Math.sin(j * 12.9 + t) * 0.004 : 0), l = FRANGIA + Math.sin(j * 7.3 + t * 2) * 0.006, u = (j * 5 % 60 * 32 + 1) / W, u2 = u + 30 / W, m = [0, 0.95, t * 0.3]; faccia([[x, 0.012, t * b], [x + w, 0.012, t * b], [c + w * r, 0.005, t * (b + l)], [c - w * r, 0.005, t * (b + l)]], [m, m, m, m], [[u, 1 - (LATO * 2 + 12) / H], [u2, 1 - (LATO * 2 + 12) / H], [u2, 1 - (H - 6) / H], [u, 1 - (H - 6) / H]]); }
    });
  }
  const posa = (L, k, y) => stendi(L, k, D[k].p[0], y, D[k].p[1], D[k].p[2], D[k].p[3]);
  // quanto alzare un'ombra di mobile perche' cada sul tappeto e non sotto
  const sotto = (id, x, z) => { const d = D[id]; return d && Math.abs(x - d.p[0]) < d.p[2] && Math.abs(z - d.p[1]) < d.p[3] ? 0.02 : 0; };

  // ---- al posto di quelli di prima ----
  RICETTE.tappeto = foglio; let lana = null;
  COMUNI.tappeto = () => { if (!lana || lana.source !== SALE.stoffa.normalMap.source) { lana = SALE.stoffa.normalMap.clone(); lana.repeat.set(24, 13); } return { opaco: true, map: TRAMA.tappeto, normalMap: lana, normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.95, metalness: 0 }; };
  for (const C of [Lotto, LottoFine]) { const prima = C.prototype.quad; C.prototype.quad = function (mat, a, b, c, d, uv, col) { // chi stendeva il vecchio rettangolo ottiene il tappeto della sua stanza
    if (mat !== 'tappeto') return prima.call(this, mat, a, b, c, d, uv, col); const x = (a[0] + c[0]) / 2, z = (a[2] + c[2]) / 2, k = NOMI.find(n => { const r = STANZE[n]; return x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && Math.abs(a[1] - r.y) < 1; }); if (k) posa(this, k, STANZE[k].y); else stendi(this, 'blu', x, a[1] - 0.02, z, Math.abs(c[0] - a[0]) / 2, Math.abs(c[2] - a[2]) / 2); }; }
  for (const k of ['camera', 'consiglio']) { const prima = ARREDI[k]; ARREDI[k] = function (L, r) { prima.call(this, L, r); posa(L, k, r.y); }; } // qui prima il pavimento era nudo
  return { D, stendi, posa, sotto, foglio, dipingi };
})();
