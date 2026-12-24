// GALLERIA: le pareti della Galleria degli Specchi come quelle vere. Marmo bianco venato e riquadri verdi, pilastri bruni
// con base e capitello dorati, archi di marmo, finestre incassate con le rosette e un cornicione d'oro tutto intorno.
const GAL = { E: 0.27, O: 0.55, N: 0.17, passo: 4.2, bianco: 0xffffff, sotto: 0xe4ddd2, R: 1.2 }; // quanto sporge ogni parete e raggio degli archi
Object.assign(PASSO_FINE, { mBianco: 0.42, mVerde: 0.5, mBruno: 0.55 });
function trameGalleria() {
  const macchie = (g, w, h, n, col, a, r0, r1) => { for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h), r = rnd(r0, r1), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col[i % col.length]); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = q; for (const a1 of [-w, 0, w]) for (const b1 of [-h, 0, h]) { g.save(); g.translate(a1, b1); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } } g.globalAlpha = 1; };
  const vena = (g, w, h, n, cols, larghe, a) => { for (let i = 0; i < n; i++) { let x = rnd(w), y = rnd(h), d = rnd(-0.9, 0.9) + (rnd() < 0.5 ? 0.7 : 2.3); g.strokeStyle = cols[i % cols.length]; for (let k = 0; k < 9; k++) { const X = x + Math.cos(d) * rnd(12, 40), Y = y + Math.sin(d) * rnd(12, 40); g.lineWidth = rnd(0.4, larghe); g.globalAlpha = rnd(a * 0.4, a); for (const a1 of [-w, 0, w]) for (const b1 of [-h, 0, h]) { g.beginPath(); g.moveTo(x + a1, y + b1); g.lineTo(X + a1, Y + b1); g.stroke(); } x = X; y = Y; d += rnd(-0.55, 0.55); } } g.globalAlpha = 1; };
  return {
    bianco: tela(512, 512, (g, w, h) => { g.fillStyle = '#ebe6de'; g.fillRect(0, 0, w, h); macchie(g, w, h, 40, ['#cfc8c4', '#d9cfc6', '#bdb8ba'], 0.4, 30, 110); vena(g, w, h, 46, ['#8d8890', '#a59c9c', '#77747f', '#c2ab98'], 2.4, 0.5); }),
    verde: tela(512, 512, (g, w, h) => { g.fillStyle = '#7f958c'; g.fillRect(0, 0, w, h); macchie(g, w, h, 46, ['#566f69', '#9db1a8', '#6b827c', '#48605c'], 0.5, 30, 100); vena(g, w, h, 90, ['#dfe8e2', '#c4d2cb', '#f2f5f0', '#3f5650'], 3, 0.62); }),
    bruno: tela(512, 512, (g, w, h) => { g.fillStyle = '#5b3833'; g.fillRect(0, 0, w, h); macchie(g, w, h, 60, ['#7a4e46', '#40241f', '#8a6058', '#38201e'], 0.55, 20, 80); vena(g, w, h, 80, ['#c9b3aa', '#a07d74', '#2c1614', '#8f8a8c', '#e0d2ca'], 2.6, 0.5); rumore(g, w, h, 1500, ['#d8c4ba', '#2c1614'], 0.16, 4); }),
    fregio: tela(1024, 256, (g, w, h) => { // girali d'acanto dorati con gigli e corone
      g.fillStyle = '#7a5418'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2; k++) { const x0 = k * 512; g.lineCap = 'round';
        for (const s of [-1, 1]) for (const [c, l] of [[ORO_S, 26], [ORO, 18], [ORO_L, 6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x0 + 256 + s * 40, 200); g.bezierCurveTo(x0 + 256 + s * 110, 220, x0 + 256 + s * 120, 50, x0 + 256 + s * 170, 60); g.bezierCurveTo(x0 + 256 + s * 236, 70, x0 + 256 + s * 226, 180, x0 + 256 + s * 170, 172); g.bezierCurveTo(x0 + 256 + s * 134, 166, x0 + 256 + s * 146, 110, x0 + 256 + s * 176, 118); g.stroke(); }
        for (const s of [-1, 1]) for (const [a, b, r] of [[74, 120, 26], [104, 176, 20], [150, 210, 18], [214, 60, 18], [228, 190, 16]]) { g.fillStyle = ORO; g.beginPath(); g.ellipse(x0 + 256 + s * a, b, r, r * 0.5, s * (a / 60), 0, 7); g.fill(); g.fillStyle = ORO_L; g.beginPath(); g.ellipse(x0 + 256 + s * a, b - 3, r * 0.6, r * 0.2, s * (a / 60), 0, 7); g.fill(); }
        giglio(g, x0 + 256, 128, 78, ORO_L); g.fillStyle = ORO; g.beginPath(); g.arc(x0, 128, 46, 0, 7); g.arc(x0 + 512, 128, 46, 0, 7); g.fill(); g.fillStyle = ORO_L; for (const c of [0, 512]) for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(x0 + c + Math.cos(i * 0.5236) * 30, 128 + Math.sin(i * 0.5236) * 30, 8, 0, 7); g.fill(); } }
    })
  };
}
function materialiGalleria() {
  const T = trameGalleria(); for (const [n, t, r] of [['mBianco', T.bianco, 0.3], ['mVerde', T.verde, 0.24], ['mBruno', T.bruno, 0.24]]) materiaB(n, { map: t, vertexColors: true, roughness: r, metalness: 0 }, 1.15);
  const q = rilievo(T.fregio.image, { w: 512, h: 128, oro: 1, luce: 0.7, forza: 3.2, ruvido: 0.4, ruvidoOro: 0.3 }); materiaB('gFregio', { map: T.fregio, normalMap: q.normalMap, roughness: 0.34, metalness: 0.9 }, 1.8);
}
// il contorno di un arco: su per lo stipite sinistro, sopra, giu' per il destro. o = quanto si allarga
const ARCHI = 16;
function contorno(l, u, R, yA, y0) { return (t, o, d) => { const i = Math.round(t * (ARCHI + 2)); if (i === 0) return pt(l, u - R - o, y0, d); if (i === ARCHI + 2) return pt(l, u + R + o, y0, d); const a = Math.PI * (1 - (i - 1) / ARCHI); return pt(l, u + Math.cos(a) * (R + o), yA + Math.sin(a) * (R + o), d); }; }
const riquadro = (L, m, l, u0, u1, y0, y1, d, col = GAL.bianco) => L.quad(m, pt(l, u0, y0, d), pt(l, u1, y0, d), pt(l, u1, y1, d), pt(l, u0, y1, d), undefined, col);
const lastra = (L, l, u, y, D, w, h, col) => { riquadro(L, 'mBruno', l, u - w / 2 - 0.035, u + w / 2 + 0.035, y - 0.035, y + h + 0.035, D + 0.003); riquadro(L, 'mVerde', l, u - w / 2, u + w / 2, y, y + h, D + 0.006, col); };
const blocco = (L, m, l, u, y, d, w, h, p, col) => L.add(m, 'box', col === undefined ? (m === 'oro' ? OROC : GAL.bianco) : col, pt(l, u, y, d), l.dx ? [w, h, p] : [p, h, w]); // larghezza lungo la parete, sporgenza p
function foglia(L, l, u, y, w, h, d, sbalzo) { // una foglia d'acanto che si piega in avanti
  L.griglia('oro', 4, 5, (a, v) => { const x = (a - 0.5) * 2, k = w / 2 * (1 - 0.55 * v * v * v) * (1 + 0.14 * Math.sin(v * 17)); return pt(l, u + x * k, y + h * (v - 0.16 * Math.pow(v, 6)), d + 0.035 * (1 - x * x) + sbalzo * v * v * v); }, (a, v) => scuro(OROC, 0.38 + 0.62 * v + (Math.abs(a - 0.5) < 0.1 ? 0.16 : 0)));
}
function pilastroVero(L, l, u, y, D) {
  // piedistallo di marmo con la lastra verde, base di bronzo dorato, fusto bruno, capitello di foglie
  blocco(L, 'mBruno', l, u, y + 0.08, (D + 0.24) / 2, 0.94, 0.16, D + 0.24); blocco(L, 'mBianco', l, u, y + 0.56, (D + 0.18) / 2, 0.86, 0.82, D + 0.18); lastra(L, l, u, y + 0.3, D + 0.18, 0.52, 0.52); blocco(L, 'mBruno', l, u, y + 1, (D + 0.22) / 2, 0.92, 0.08, D + 0.22);
  const w = 0.34, f = D + 0.13, y0 = y + 1.38, y1 = y + 5.74, F = (a, b, da, db, k) => L.quad('mBruno', pt(l, a, y0, da), pt(l, b, y0, db), pt(l, b, y1, db), pt(l, a, y1, da), undefined, k); F(u - w, u + w, f, f, 0xffffff); F(u - w, u - w, D - 0.02, f, 0xb8b0ac); F(u + w, u + w, f, D - 0.02, 0xb8b0ac);
  const Q = [[0.1, 0], [0.1, 0.07], [0.08, 0.08], [0.11, 0.1], [0.122, 0.13], [0.11, 0.16], [0.08, 0.175], [0.05, 0.2], [0.045, 0.24], [0.07, 0.26], [0.08, 0.285], [0.07, 0.31], [0.03, 0.325], [0, 0.36]]; for (let i = 0; i + 1 < Q.length; i++) { const [a, h] = Q[i], [b, k] = Q[i + 1], g = [[[-1, 0], [-1, 1]], [[-1, 1], [1, 1]], [[1, 1], [1, 0]]], v = ([s, z], o, q) => pt(l, u + s * (w + o), y + 1.04 + q, z ? f + o : D); for (const [m, n] of g) L.quad('oro', v(m, a, h), v(n, a, h), v(n, b, k), v(m, b, k), undefined, OROC); }
  const yc = y + 5.74; blocco(L, 'oro', l, u, yc + 0.02, (f + 0.03) / 2, 0.74, 0.05, f + 0.03); blocco(L, 'oro', l, u, yc + 0.3, f / 2, 0.66, 0.54, f, scuroHex(OROC, 0.36));
  for (const x of [-0.22, 0, 0.22]) foglia(L, l, u + x, yc + 0.04, 0.23, 0.3, f + 0.02, 0.06); for (const x of [-0.33, -0.11, 0.11, 0.33]) foglia(L, l, u + x, yc + 0.1, 0.2, 0.46, f - 0.005, 0.1);
  for (const k of [-1, 1]) { const c = pt(l, u + k * 0.35, yc + 0.5, f + 0.09); L.add('oro', 'cil', OROC, c, [0.075, 0.1, 0.075], l.dx ? [S / 2, 0, 0] : [0, 0, S / 2]); L.add('oro', 'palla', OROC, pt(l, u + k * 0.35, yc + 0.5, f + 0.15), [0.03, 0.03, 0.03]); } L.add('oro', 'palla', OROC, pt(l, u, yc + 0.52, f + 0.1), [0.075, 0.085, 0.075]);
  blocco(L, 'oro', l, u, yc + 0.6, (f + 0.16) / 2, 0.92, 0.07, f + 0.16);
}
function trofeo(L, l, u, y, D, s = 1) { // armi, scudo e nastri dorati appesi al marmo
  const q = (a, h, d) => pt(l, u + a * s, y + h * s, D + d), rz = a => (l.dx ? [0, 0, a * l.nz] : [a * -l.nx, 0, 0]), piatto = (a, b, p) => (l.dx ? [a * s, b * s, p] : [p, b * s, a * s]);
  tuboL(L, 'oro', [q(0, 1.75, 0.03), q(0.05, 1.2, 0.05), q(-0.05, 0.6, 0.05), q(0.04, 0, 0.05), q(-0.04, -0.7, 0.05), q(0, -1.3, 0.03)], 0.02 * s, OROC, 12, 6);
  for (const k of [-1, 1]) { L.add('oro', 'asta', OROC, q(0, 0.15, 0.05), [0.017 * s, 1.5 * s, 0.017 * s], rz(k * 0.42)); L.add('oro', 'cono', OROC, q(-k * 0.34, 0.92, 0.05), [0.045 * s, 0.17 * s, 0.045 * s], rz(k * 0.42)); for (const [h, a] of [[1.45, 0.13], [1.25, 0.17], [-0.55, 0.19], [-0.75, 0.15], [-0.95, 0.1]]) L.add('oro', 'palla', OROC, q(k * a, h, 0.04), piatto(0.1, 0.045, 0.03), rz(k * 0.6)); }
  L.add('oro', 'sfera', OROC, q(0, 0.2, 0.05), piatto(0.25, 0.33, 0.06)); L.add('oro', 'palla', OROC, q(0, 0.22, 0.11), piatto(0.1, 0.14, 0.04)); for (let i = 0; i < 12; i++) L.add('oro', 'palla', OROC, q(Math.cos(i * 0.5236) * 0.24, 0.2 + Math.sin(i * 0.5236) * 0.32, 0.08), piatto(0.03, 0.03, 0.025));
  L.add('oro', 'sfera', OROC, q(0, 0.78, 0.07), piatto(0.13, 0.16, 0.09)); for (let i = 0; i < 5; i++) L.add('oro', 'palla', OROC, q((i - 2) * 0.055, 1 + 0.03 * (2 - Math.abs(i - 2)), 0.06), piatto(0.035, 0.1, 0.035), rz((i - 2) * -0.25)); L.add('oro', 'palla', OROC, q(0, 1.78, 0.04), piatto(0.09, 0.06, 0.035));
}
function campataVera(L, l, u, y, o) { // un arco con il muro attorno, da pilastro a pilastro
  const { D, R, yA, alto } = o, H = GAL.passo / 2, yT = y + 6.4, C = contorno(l, u, R, y + yA, y);
  for (const s of [-1, 1]) riquadro(L, 'mBianco', l, s < 0 ? u - H : u + R, s < 0 ? u - R : u + H, y, yT, D);
  L.griglia('mBianco', ARCHI, 1, (a, v) => { const t = Math.PI * (1 - a), x = u + Math.cos(t) * R; return pt(l, x, v ? yT : y + yA + Math.sin(t) * R, D); }, GAL.bianco);
  // ghiera di marmo bruno con il filetto d'oro
  const P = [[0.012, D - 0.01], [0.012, D + 0.035], [0.05, D + 0.05], [0.13, D + 0.05], [0.16, D + 0.03], [0.17, D]]; for (let j = 0; j + 1 < P.length; j++) L.griglia('mBruno', ARCHI + 2, 1, (t, v) => C(t, P[j + v][0], P[j + v][1]), j === 0 ? 0xcfc8c4 : GAL.bianco); L.griglia('oro', ARCHI + 2, 4, (t, v) => { const g = (v - 0.5) * Math.PI; return C(t, 0.012 - 0.016 * Math.sin(g) * 1, D + 0.02 + 0.03 * Math.cos(g)); }, OROC);
  if (o.fondo === undefined) L.griglia('mBruno', ARCHI + 2, 1, (t, v) => C(t, 0.002, 0.14 + (D - 0.14) * v), 0xcfc8c4);
  else { // spessore del muro: marmo chiaro, lastre verdi e rosette dorate sotto l'arco
    const m = (o.fondo + D) / 2, p = (D - o.fondo) / 2 - 0.07; L.griglia('mBianco', ARCHI + 2, 1, (t, v) => C(t, 0, o.fondo + (D - o.fondo) * v), (t, v) => scuro(GAL.bianco, 0.72 + 0.28 * v));
    for (const s of [-1, 1]) for (const [a, b] of [[0.62, 1.1], [1.28, yA - 0.25]]) { const x = u + s * (R - 0.005), A = pt(l, x, y + a, s < 0 ? m + p : m - p), B = pt(l, x, y + a, s < 0 ? m - p : m + p), Ay = pt(l, x, y + b, s < 0 ? m + p : m - p), By = pt(l, x, y + b, s < 0 ? m - p : m + p); s < 0 ? L.quad('mVerde', A, B, By, Ay) : L.quad('mVerde', A, B, By, Ay); }
    for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8, q = pt(l, u + Math.cos(a) * (R - 0.02), y + yA + Math.sin(a) * (R - 0.02), m), giro = l.dx ? [0, 0, a - S / 2] : [Math.atan2(Math.cos(a) * l.dz, Math.sin(a)), 0, 0]; L.add('mBruno', 'box', 0xffffff, q, l.dx ? [0.27, 0.012, 0.27] : [0.27, 0.012, 0.27], giro); L.add('oroD', 'palla', scuroHex(OROC, 0.8), q, [0.115, 0.03, 0.115], giro); L.add('oroD', 'palla', OROC, q, [0.055, 0.06, 0.055], giro); }
    if (!o.porta) { riquadro(L, 'mBianco', l, u - R, u + R, y, y + 0.5, o.fondo + 0.03, GAL.sotto); lastra(L, l, u, y + 0.12, o.fondo + 0.03, R * 1.5, 0.26); blocco(L, 'mBianco', l, u, y + 0.5, o.fondo + 0.05, R * 2, 0.05, 0.14); }
  }
  // chiave dell'arco con la conchiglia e i festoni fino ai capitelli
  const yk = y + yA + R + 0.12; L.add('oro', 'sfera', OROC, pt(l, u, yk, D + 0.09), l.dx ? [0.15, 0.19, 0.08] : [0.08, 0.19, 0.15]); for (let i = 0; i < 5; i++) foglia(L, l, u + (i - 2) * 0.09, yk - 0.04, 0.1, 0.24 - Math.abs(i - 2) * 0.04, D + 0.09, 0.05);
  for (const s of [-1, 1]) { const V0 = [[0.16, yk + 0.04], [0.55, yk - 0.06], [1.0, yk - 0.33], [1.32, yk - 0.42], [1.6, yk - 0.2]].map(([a, h]) => pt(l, u + s * a, h, D + 0.07)); tuboL(L, 'oro', V0, 0.026, OROC, 14, 6); const c = new THREE.CatmullRomCurve3(V0.map(q => V(...q))); for (let i = 1; i < 10; i++) { const q = c.getPointAt(i / 10), k = i % 2 ? 1 : -1; L.add('oroD', 'palla', OROC, [q.x + l.nx * 0.025, q.y + k * 0.03, q.z + l.nz * 0.025], l.dx ? [0.075, 0.034, 0.03] : [0.03, 0.034, 0.075], l.dx ? [0, 0, s * k * 0.6] : [s * k * 0.6, 0, 0]); } }
  void alto;
}
function zoccoloVero(L, l, u0, u1, y, D) { // la fascia bassa di marmo fra pilastro e arco
  const u = (u0 + u1) / 2, w = u1 - u0; blocco(L, 'mBruno', l, u, y + 0.08, (D + 0.05) / 2, w, 0.16, D + 0.05); blocco(L, 'mBruno', l, u, y + 1, (D + 0.04) / 2, w, 0.07, D + 0.04); if (w > 0.4) lastra(L, l, u, y + 0.3, D, w - 0.22, 0.52);
}
const CORNICIONE = [[0, 6.38, 'oro'], [0.06, 6.39, 'mBianco'], [0.06, 6.45, 'oro'], [0.09, 6.48, 'oro'], [0.09, 6.52, 'oro'], [0.05, 6.55, 'gFregio'], [0.05, 6.78, 'oro'], [0.1, 6.81, 'mBianco'], [0.1, 6.88, 'oro'], [0.36, 6.94, 'oro'], [0.38, 6.99, 'mBianco'], [0.38, 7.02, 'oro'], [0.46, 7.09, 'oro'], [0.46, 7.12, 'oro'], [0, 7.16]];
function cornicioneVero(L, l, y, D, angoli) {
  for (let i = 0; i + 1 < CORNICIONE.length; i++) { const [d0, h0, m] = CORNICIONE[i], [d1, h1] = CORNICIONE[i + 1], a = d => (angoli ? D + d : 0), n = l.len / 2.1; L.quad(m, pt(l, a(d0), y + h0, D + d0), pt(l, l.len - a(d0), y + h0, D + d0), pt(l, l.len - a(d1), y + h1, D + d1), pt(l, a(d1), y + h1, D + d1), m === 'gFregio' ? [0, 0, n, 1] : undefined, m === 'oro' ? OROC : GAL.bianco); }
  for (let u = 0.35; u < l.len - 0.2; u += 0.42) { blocco(L, 'oro', l, u, y + 6.875, D + 0.21, 0.11, 0.1, 0.24); L.add('oroD', 'ott', OROC, pt(l, u + 0.21, y + 6.9, D + 0.16), [0.05, 0.05, 0.05]); }
}
function paretiGalleria(L, r) {
  const y = r.y, E = lato(r, 'e'), O = lato(r, 'o');
  for (const [l, D] of [[E, GAL.E], [O, GAL.O]]) {
    const est = l === E;
    for (let k = -6; k <= 6; k++) {
      const z = k * GAL.passo, u = suLato(l, 0, z), porta = est && Math.abs(Math.abs(z) - 12.6) < 0.1, segreto = est && Math.abs(z + 25.2) < 0.1, terrazza = !est && k === 0;
      campataVera(L, l, u, y, est ? { D, R: GAL.R, yA: 4.9 } : terrazza ? { D, R: 1.5, yA: 4.7, fondo: 0.13, porta: true } : { D, R: GAL.R, yA: 5, fondo: 0.11 });
      if (porta) { specchioArco(L, l, u, y, 2.4, 6.1, 3.5); for (const s of [-1, 1]) riquadro(L, 'mBruno', l, s < 0 ? u - 1.2 : u + 0.9, s < 0 ? u - 0.9 : u + 1.2, y, y + 3.52, 0.17); riquadro(L, 'mBruno', l, u - 0.95, u + 0.95, y + 3.3, y + 3.52, 0.17); }
      if (segreto) for (const s of [-1, 1]) riquadro(L, 'specchio', l, s < 0 ? u - 1.2 : u + 0.95, s < 0 ? u - 0.95 : u + 1.2, y, y + 3.21, 0.15);
      if (terrazza) { for (const s of [-1, 1]) riquadro(L, 'mBruno', l, s < 0 ? u - 1.5 : u + 1.4, s < 0 ? u - 1.4 : u + 1.5, y, y + 5, 0.16); L.griglia('mVerde', ARCHI, 1, (a, v) => { const t = Math.PI * (1 - a), x = u + Math.cos(t) * 1.5; return pt(l, x, v ? Math.max(y + 5, y + 4.7 + Math.sin(t) * 1.5) : y + 5, 0.16); }, GAL.bianco); }
      const m = terrazza ? 1.5 : GAL.R; for (const s of [-1, 1]) zoccoloVero(L, l, s < 0 ? u - 1.66 : u + m + 0.18, s < 0 ? u - m - 0.18 : u + 1.66, y, D);
    }
    for (let k = -7; k < 7; k++) pilastroVero(L, l, suLato(l, 0, 2.1 + k * GAL.passo), y, D);
    for (const s of [-1, 1]) { const a = suLato(l, 0, s * 27.3), b = suLato(l, 0, s * 30), u0 = Math.min(a, b), u1 = Math.max(a, b), c = suLato(l, 0, s * 28.85); riquadro(L, 'mBianco', l, u0, u1, y, y + 6.4, D); lastra(L, l, c, y + 1.35, D, 1.3, 4.6); trofeo(L, l, c, y + 3.5, D, 1.15); zoccoloVero(L, l, Math.min(suLato(l, 0, s * 27.76), b), Math.max(suLato(l, 0, s * 27.76), b), y, D); }
    cornicioneVero(L, l, y, D, false);
  }
  for (const e of 'ns') { // le due pareti di fondo, con la porta al centro
    const l = lato(r, e), D = GAL.N, c = l.len / 2; for (const s of [-1, 1]) { const x = s < 0 ? 0 : c + 1.5; riquadro(L, 'mBianco', l, x, x + c - 1.5, y, y + 6.4, D); pilastroVero(L, l, c + s * 2.2, y, D); lastra(L, l, c + s * 3.5, y + 1.35, D, 1.2, 4.6); trofeo(L, l, c + s * 3.5, y + 3.5, D, 1.1); zoccoloVero(L, l, s < 0 ? c - 4.4 : c + 2.68, s < 0 ? c - 2.68 : c + 4.4, y, D); }
    riquadro(L, 'mBianco', l, c - 1.5, c + 1.5, y + 4.4, y + 6.4, D); lastra(L, l, c, y + 5.35, D, 2.6, 0.8); for (const s of [-1, 1]) { const q = [[0.36, 5.78], [0.62, 5.6], [0.9, 5.66], [1.18, 5.95]].map(([a, h]) => pt(l, c + s * a, y + h, D + 0.05)); tuboL(L, 'oro', q, 0.03, OROC, 12, 6); const k = new THREE.CatmullRomCurve3(q.map(p => V(...p))); for (let i = 1; i < 9; i++) { const p = k.getPointAt(i / 9); L.add('oro', 'palla', OROC, [p.x, p.y + (i % 2 ? 0.045 : -0.045), p.z + l.nz * 0.02], [0.085, 0.04, 0.03], [0, 0, s * (i % 2 ? 0.7 : -0.7)]); } } L.add('oro', 'sfera', OROC, pt(l, c, y + 5.75, D + 0.05), [0.34, 0.27, 0.07]); cornicioneVero(L, l, y, D, true);
  }
}
