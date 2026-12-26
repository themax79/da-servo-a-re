// SALONI: le stanze rifatte sul modello di quelle vere. Pareti di marmo a riquadri, trofei dorati, volte affrescate
// e quadri dipinti qui, uno diverso dall'altro. Ogni stanza di SALONI prende il posto del suo arredo semplice da vicino.
const SALONI = {}, DIPINTI = {};

// ---- pittura: figure in posa, con panneggi a pennellate ----
const hsl = (c, dl = 0, a = 1) => `hsla(${c[0]},${c[1]}%,${Math.max(3, Math.min(97, c[2] + dl))}%,${a})`;
const POSE = {
  piedi: { testa: [0.04, -1.02], collo: [0, -0.8], anca: [0, 0], mani: [[0.72, -0.62], [-0.45, -0.05]], ginocchia: [[0.16, 0.5], [-0.12, 0.5]], piedi: [[0.22, 1], [-0.16, 1]] },
  ginocchio: { testa: [0.18, -0.72], collo: [0.08, -0.52], anca: [-0.12, 0.22], mani: [[0.74, -0.52], [0.5, -0.12]], ginocchia: [[0.42, 0.55], [0.1, 0.8]], piedi: [[0.45, 0.95], [-0.62, 0.92]] },
  vola: { testa: [0.68, -0.42], collo: [0.48, -0.3], anca: [-0.1, 0.02], mani: [[1.16, -0.66], [0.82, 0.12]], ginocchia: [[-0.5, 0.05], [-0.42, 0.3]], piedi: [[-1.02, 0.2], [-0.92, 0.5]] },
  siede: { testa: [0.02, -0.88], collo: [0, -0.68], anca: [-0.05, 0.06], mani: [[0.62, -0.5], [-0.52, -0.1]], ginocchia: [[0.52, 0.18], [0.4, 0.3]], piedi: [[0.62, 0.86], [0.26, 0.88]] }
};
function dipingi(g, x, y, s, posa, veste, o = {}) {
  const P = POSE[posa], pelle = o.pelle || [24, 52, 72], lato1 = o.verso || 1; g.save(); g.translate(x, y); g.scale(s * lato1, s); g.rotate(o.gira || 0); g.lineCap = g.lineJoin = 'round';
  const arto = (pp, w, c) => { for (const [k, d, q] of [[1, -16, 0], [0.82, 0, 0], [0.34, 10, -0.03]]) { g.strokeStyle = hsl(c, d); g.lineWidth = w * k; g.beginPath(); pp.forEach(([a, b], i) => (i ? g.lineTo(a + q, b + q) : g.moveTo(a + q, b + q))); g.stroke(); } };
  if (o.ali) for (const k of [0, 1]) for (let i = 0; i < 7; i++) { g.strokeStyle = hsl([38, 24, 78 - i * 4 - k * 8]); g.lineWidth = 0.1; g.beginPath(); g.moveTo(P.collo[0] - 0.06, P.collo[1] + 0.1); g.quadraticCurveTo(P.collo[0] - 0.4 - k * 0.2, P.collo[1] - 0.7 + i * 0.06, P.collo[0] - 1 + i * 0.1 + k * 0.1, P.collo[1] - 0.62 + i * 0.15 + k * 0.1); g.stroke(); }
  const manto = o.manto || veste; for (let i = 0; i < 12; i++) { const t = i / 11; g.strokeStyle = hsl(manto, -20 + 26 * Math.abs(Math.sin(i * 1.9)), 0.95); g.lineWidth = 0.12; g.beginPath(); g.moveTo(P.collo[0] - 0.16, P.collo[1] + 0.16); g.bezierCurveTo(P.collo[0] - 0.75 - t * 0.2, P.collo[1] + 0.1 + t * 0.5, P.anca[0] - 0.95 + t * 0.5, P.anca[1] - 0.25 + t * 0.6, P.anca[0] - 0.95 + t * 0.75, P.anca[1] + 0.05 + t * 0.62); g.stroke(); }
  arto([[P.collo[0] - 0.14, P.collo[1] + 0.12], [(P.collo[0] + P.mani[1][0]) / 2 - 0.12, (P.collo[1] + P.mani[1][1]) / 2 + 0.12], P.mani[1]], 0.15, pelle);
  for (const k of [1, 0]) arto([P.anca, P.ginocchia[k], P.piedi[k]], 0.2, pelle);
  if (!o.nudo) for (let i = 0; i < 22; i++) { const t = i / 21, u = t < 0.5 ? P.ginocchia[1] : P.ginocchia[0], v = t < 0.5 ? P.piedi[1] : P.piedi[0], f = (t - 0.5) * 0.62; g.strokeStyle = hsl(veste, 20 * Math.sin(i * 2.1) + 8 - 22 * t); g.lineWidth = 0.1 + 0.05 * Math.sin(i * 3); g.beginPath(); g.moveTo(P.anca[0] + (t - 0.5) * 0.36, P.anca[1] - 0.12); g.bezierCurveTo(u[0] + f, u[1] - 0.2, u[0] + f * 1.1, u[1] + 0.1, v[0] + f * 0.9, v[1] - 0.06 * Math.abs(Math.sin(i * 1.7))); g.stroke(); }
  const T = o.nudo ? pelle : o.busto || veste, q = g.createLinearGradient(-0.3, 0, 0.35, 0); q.addColorStop(0, hsl(T, -18)); q.addColorStop(0.6, hsl(T, 8)); q.addColorStop(1, hsl(T, -6)); const [cx, cy] = P.collo, [ax, ay] = P.anca, nx = -(ay - cy), ny = ax - cx, m = Math.hypot(nx, ny) || 1, N = (a, b, w) => [a + nx / m * w, b + ny / m * w];
  g.fillStyle = q; g.beginPath(); g.moveTo(...N(cx, cy + 0.04, 0.24)); g.quadraticCurveTo(...N((cx + ax) / 2, (cy + ay) / 2, 0.17), ...N(ax, ay, 0.24)); g.lineTo(...N(ax, ay, -0.24)); g.quadraticCurveTo(...N((cx + ax) / 2, (cy + ay) / 2, -0.17), ...N(cx, cy + 0.04, -0.24)); g.closePath(); g.fill();
  if (!o.nudo) { g.strokeStyle = hsl(manto, 12); g.lineWidth = 0.09; g.beginPath(); g.moveTo(cx - 0.2, cy + 0.1); g.quadraticCurveTo((cx + ax) / 2, (cy + ay) / 2, ax + 0.22, ay - 0.06); g.stroke(); }
  arto([[cx, cy + 0.06], [cx + (P.testa[0] - cx) * 0.6, cy + (P.testa[1] - cy) * 0.6]], 0.13, pelle); arto([[cx + 0.14, cy + 0.12], [(cx + P.mani[0][0]) / 2 + 0.06, (cy + P.mani[0][1]) / 2 + 0.14], P.mani[0]], 0.15, pelle);
  const [hx, hy] = P.testa, cap = o.capelli || [26, 48, 24]; g.fillStyle = hsl(cap, -4); g.beginPath(); g.ellipse(hx - 0.05, hy - 0.03, 0.18, 0.2, 0, 0, 7); g.fill(); g.fillStyle = hsl(pelle, -6); g.beginPath(); g.ellipse(hx + 0.04, hy + 0.02, 0.125, 0.16, 0, 0, 7); g.fill(); g.fillStyle = hsl(pelle, 8); g.beginPath(); g.ellipse(hx + 0.07, hy, 0.08, 0.12, 0, 0, 7); g.fill();
  g.fillStyle = hsl(cap, 6); g.beginPath(); g.ellipse(hx - 0.02, hy - 0.12, 0.17, 0.09, -0.3, 0, 7); g.fill(); g.fillStyle = 'rgba(60,25,15,.75)'; for (const a of [0.04, 0.12]) { g.beginPath(); g.ellipse(hx + a, hy - 0.01, 0.018, 0.011, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(160,50,40,.7)'; g.beginPath(); g.ellipse(hx + 0.085, hy + 0.09, 0.03, 0.012, 0, 0, 7); g.fill();
  if (o.corona) { g.fillStyle = '#e9c35a'; g.fillRect(hx - 0.13, hy - 0.24, 0.26, 0.06); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(hx - 0.12 + i * 0.06, hy - 0.26, 0.026, 0, 7); g.fill(); } } if (o.ramo) { g.strokeStyle = '#5d6b2c'; g.lineWidth = 0.03; const [a, b] = P.mani[0]; g.beginPath(); g.moveTo(a - 0.05, b + 0.12); g.lineTo(a + 0.12, b - 0.4); g.stroke(); g.fillStyle = '#7f9140'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(a + 0.02 + i * 0.015 + (i % 2 ? 0.07 : -0.07), b - i * 0.06, 0.07, 0.026, i % 2 ? -0.6 : 0.6, 0, 7); g.fill(); } }
  g.restore();
}
const VESTI = { rosso: [6, 62, 40], azzurro: [214, 52, 42], ocra: [38, 66, 50], verde: [140, 28, 34], bianco: [36, 28, 78], viola: [312, 22, 38], arancio: [20, 66, 48], rosa: [8, 42, 66] };
function cieloDipinto(g, x, y, rx, ry, [luce, medio, scuro1], n = 26) { // luce al centro, nuvole a ciambella tutto attorno
  const q = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); q.addColorStop(0, luce); q.addColorStop(0.5, medio); q.addColorStop(1, scuro1); g.fillStyle = q; g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  for (let i = 0; i < n; i++) { const a = rnd(6.283), r = rnd(0.45, 1); nuvola(g, x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, Math.min(rx, ry) * rnd(0.16, 0.34), i % 3 ? 'rgba(250,240,226,.42)' : 'rgba(146,142,166,.32)'); }
}
function patina(g, x, y, w, h) { // vernice ingiallita, bordi in ombra e tela
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#faf3e4'; g.fillRect(x, y, w, h); const q = g.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.25, x + w / 2, y + h / 2, Math.max(w, h) * 0.72); q.addColorStop(0, '#fff'); q.addColorStop(1, '#a39488'); g.fillStyle = q; g.fillRect(x, y, w, h); g.restore();
}
// una volta: tondo al centro, quattro lunette, costoloni dorati sulle diagonali. s = dal bordo (1) al centro (0)
function voltaDipinta(o) {
  return telaFine(1, () => tela(1536, 1536, (g, W) => {
    const C = W / 2; g.fillStyle = o.fondo; g.fillRect(0, 0, W, W); rumore(g, W, W, 5000, ['#000', '#d9a94e'], 0.09, 8);
    for (let k = 0; k < 4; k++) { g.save(); g.translate(C, C); g.rotate(k * S / 2); const Y = C - 34, forma = m => { g.beginPath(); g.moveTo(-430 - m, Y + m); g.bezierCurveTo(-430 - m, Y - 330 - m, -240, Y - 372 - m, 0, Y - 372 - m); g.bezierCurveTo(240, Y - 372 - m, 430 + m, Y - 330 - m, 430 + m, Y + m); g.closePath(); };
      g.save(); forma(0); g.clip(); cieloDipinto(g, 0, Y - 170, 440, 220, o.cieli[k + 1] || o.cieli[0], 22); o.lunette[k](g, 0, Y - 150); patina(g, -440, Y - 380, 880, 390); g.restore(); for (const [c, w] of [[ORO_S, 34], [ORO, 24], [ORO_L, 7]]) { g.strokeStyle = c; g.lineWidth = w; forma(8); g.stroke(); }
      g.rotate(S / 4); for (const [c, w] of [[ORO_S, 92], ['#6a4414', 74], [ORO, 12]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 400); g.lineTo(0, C * 1.42); g.stroke(); } for (let i = 0; i < 9; i++) { g.save(); g.translate(0, 450 + i * 74); g.rotate(S / 4); g.fillStyle = i % 2 ? ORO : ORO_L; g.fillRect(-17, -17, 34, 34); g.fillStyle = ORO_S; g.fillRect(-7, -7, 14, 14); g.restore(); }
      g.save(); g.translate(0, 730); for (const [c, r] of [[ORO_S, 86], [ORO, 78], [ORO_L, 68], [o.medaglia || '#2f4a72', 62]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } g.rotate(S); giglio(g, 0, 0, 40, ORO_L); g.restore(); g.restore(); }
    const R = 392; g.save(); g.beginPath(); g.arc(C, C, R, 0, 7); g.clip(); cieloDipinto(g, C, C, R, R, o.cieli[0], 40); o.centro(g, C, C, R); patina(g, C - R, C - R, R * 2, R * 2); g.restore();
    for (const [c, w] of [[ORO_S, 58], [ORO, 46], ['#7a4a1c', 26]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(C, C, R + 14, 0, 7); g.stroke(); } for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; g.fillStyle = i % 2 ? ORO_L : ORO; g.beginPath(); g.ellipse(C + Math.cos(a) * (R + 14), C + Math.sin(a) * (R + 14), 16, 8, a + 0.8, 0, 7); g.fill(); }
  }, { fermo: true }));
}
// ovale o rettangolo dipinto: chi lo usa disegna la scena
const telaDipinta = (w, h, f) => telaFine(1, () => tela(w, h, (g, W, H) => { f(g, W, H); patina(g, 0, 0, W, H); }, { fermo: true }));
const tavola = k => { const c = OPERAI.tele[k]; if (!c) return DIPINTI[k](); delete OPERAI.tele[k]; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; // gia' dipinta da un operaio, o adesso
const dipinto = k => ({ map: tavola(k), roughness: 0.55, metalness: 0, emissive: 0x24201a, emissiveMap: null, side: THREE.DoubleSide });

// ---- marmi e ori ----
Object.assign(COMUNI, { bronzo: () => ({ color: 0x33261d, roughness: 0.36, metalness: 0.75 }), gFregio: () => { const m = BE.mat.gFregio; return { map: m.map, normalMap: m.normalMap, roughness: 0.34, metalness: 0.9 }; } });
for (const k of ['mBianco', 'mVerde', 'mBruno']) COMUNI[k] = () => ({ map: BE.mat[k].map, color: k === 'mVerde' ? 0xb4b2b8 : 0xffffff, vertexColors: true, roughness: BE.mat[k].roughness, metalness: 0 });
Object.assign(RIFLESSO, { mBianco: 1.1, mVerde: 1.1, mBruno: 1.1, gFregio: 1.8 });
function vasoOro(L, l, u, y, D, s) { // sopra i riquadri alti: un'anfora fra due rami
  const q = (a, h, d) => pt(l, u + a * s, y + h * s, D + d), m = (a, b, p) => (l.dx ? [a * s, b * s, p] : [p, b * s, a * s]), rz = a => (l.dx ? [0, 0, a * l.nz] : [a * -l.nx, 0, 0]);
  for (const [h, a, b, p] of [[-0.02, 0.24, 0.24, 0.08], [-0.3, 0.09, 0.1, 0.05], [-0.38, 0.17, 0.045, 0.06], [0.22, 0.13, 0.06, 0.06], [0.3, 0.2, 0.04, 0.07]]) L.add('oro', 'palla', OROC, q(0, h, 0.04), m(a, b, p)); for (let i = 0; i < 7; i++) L.add('oro', 'palla', OROC, q((i - 3) * 0.07, 0.42 - 0.025 * Math.abs(i - 3), 0.04), m(0.06, 0.09, 0.05), rz((i - 3) * -0.3));
  for (const k of [-1, 1]) { tuboL(L, 'oro', [q(k * 0.2, 0.2, 0.05), q(k * 0.42, 0.3, 0.05), q(k * 0.5, 0.02, 0.05), q(k * 0.24, -0.12, 0.05)], 0.026 * s, OROC, 10, 6); tuboL(L, 'oro', [q(k * 0.1, -0.36, 0.03), q(k * 0.5, -0.42, 0.04), q(k * 0.78, -0.14, 0.04), q(k * 0.7, 0.2, 0.03)], 0.022 * s, OROC, 10, 6); for (const [a, h, r] of [[0.36, -0.36, 0.2], [0.56, -0.32, 0.7], [0.72, -0.16, 1.2], [0.8, 0.02, 1.6], [0.72, 0.2, 2]]) L.add('oro', 'palla', OROC, q(k * a, h, 0.04), m(0.13, 0.05, 0.03), rz(k * r)); }
}
function sopraporta(L, l, u, y, w, h, D) { // cornice mossa con il pendaglio al centro
  lastra(L, l, u, y, D, w, h); for (const k of [-1, 1]) tuboL(L, 'oro', [[0, h + 0.12], [0.22 * w, h + 0.05], [0.42 * w, h + 0.1], [0.56 * w, h - 0.08], [0.53 * w, h * 0.5], [0.57 * w, 0.02], [0.44 * w, -0.05]].map(([a, b]) => pt(l, u + k * a, y + b, D + 0.045)), 0.034, OROC, 18, 7); vasoOro(L, l, u, y + h * 0.5, D, Math.min(w * 0.6, h * 0.95));
}
// i tratti di muro fra le aperture: zoccolo, riquadro verde con trofeo, fascia bruna, riquadro alto con anfora
function trattoMarmo(L, l, a, b, y, D, o = {}) {
  const w = b - a; if (w < 0.05) return; riquadro(L, 'mBianco', l, a, b, y, y + 6.4, D); zoccoloVero(L, l, a, b, y, D); blocco(L, 'mBruno', l, (a + b) / 2, y + 4.58, (D + 0.05) / 2, w, 0.11, D + 0.05); const n = o.n || Math.max(1, Math.round(w / 1.75)), p = w / n; if (w < 0.6) return;
  for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * p, W = Math.min(1.35, p - 0.36), sotto = q => (o.vuoto || []).some(v => c + W / 2 > v[0] && c - W / 2 < v[1] && v[2] > q); lastra(L, l, c, y + 1.3, D, W, 3.02); if (W > 0.55 && !sotto(0) && (n < 3 || i % 2 === 0 || o.tutti)) trofeo(L, l, c, y + 2.6, D, Math.min(1, W * 0.95) * 0.86); lastra(L, l, c, y + 4.9, D, W, 1.22); if (W > 0.55 && !sotto(5)) (o.orn || vasoOro)(L, l, c, y + 5.5, D, Math.min(0.92, W * 0.72)); }
}
function sopraMarmo(L, l, a, b, y, h, D) { riquadro(L, 'mBianco', l, a, b, y + h, y + 6.4, D); }
function voltaVera(L, r, mat, base, alto, d) { // volta a padiglione: quattro vele curve che salgono al centro
  const X = (r.x0 + r.x1) / 2, Z = (r.z0 + r.z1) / 2, A1 = (r.x1 - r.x0) / 2 - d, B = (r.z1 - r.z0) / 2 - d, n = 32; L.griglia(mat, n, n, (u, v) => { const a = u * 2 - 1, b = 1 - v * 2, s = Math.max(Math.abs(a), Math.abs(b)), k = s ? Math.sin(s * S / 2) / s : 1; return [X + a * k * A1, r.y + base + Math.cos(s * S / 2) * alto, Z - b * k * B]; }, 0xffffff);
}
function ovaleVero(L, l, u, y, rx, ry, D, mat) {
  const P = (t, k, d) => pt(l, u + Math.sin(t * 2 * S) * (rx + k), y + Math.cos(t * 2 * S) * (ry + k), D + d), n = 48; L.griglia('mBianco', n, 1, (t, v) => P(t, 0.18 + v * 0.24, 0.012), 0xffffff); const B = [[0.2, 0.012], [0.2, 0.06], [0.16, 0.09], [0.08, 0.09], [0.04, 0.05]]; for (let i = 0; i + 1 < B.length; i++) L.griglia('mBruno', n, 1, (t, v) => P(t, B[i + 1 - v][0], B[i + 1 - v][1]), 0xffffff);
  for (const [k, q, d] of [[0.02, 0.035, 0.06], [0.2, 0.02, 0.05]]) L.griglia('oro', n, 6, (t, v) => { const a = v * S * 2; return P(t, k + Math.cos(a) * q, d - Math.sin(a) * q); }, OROC);
  const b = L._b(mat), n0 = b.p.length / 3; L.griglia(mat, n, 4, (t, v) => P(t, -rx * (1 - v) * 0.999 * (1 - 0) + (v ? 0 : 0), 0.03), 0xffffff); for (let i = n0; i < b.p.length / 3; i++) { const p = [b.p[i * 3], b.p[i * 3 + 1], b.p[i * 3 + 2]], a = suLato(l, p[0], p[2]) - u; b.u[i * 2] = 0.5 + a / (2 * rx); b.u[i * 2 + 1] = 0.5 + (p[1] - y) / (2 * ry); }
}
const primaDiFinire = L => { const d = L.m.oroD; if (!d) return; delete L.m.oroD; const o = L._b('oro'), n = o.p.length / 3; for (const k of 'pnuc') for (const v of d[k]) o[k].push(v); for (const i of d.ix) o.ix.push(n + i); };

// ---- Salone della Pace: il quadro ovale, il camino verde, le due porte a specchio e la volta con la Francia in trionfo ----
DIPINTI.volta_pace = () => voltaDipinta({ fondo: '#7b5520', medaglia: '#2d4a78', cieli: [['#fff4d2', '#b9cbd8', '#5f7fa6'], ['#f4dcae', '#a9a7a4', '#56627a'], ['#ece8da', '#86a8c4', '#44618a'], ['#f8dcae', '#c79a7c', '#5f5a70'], ['#eef0e0', '#9dbab4', '#4d6f78']],
  centro: (g, x, y, R) => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3; dipingi(g, x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7, R * 0.15, i % 3 ? 'vola' : 'siede', Object.values(VESTI)[i % 8], { verso: Math.cos(a) > 0 ? -1 : 1, ali: i % 3 === 1, nudo: i % 4 === 1, gira: 0.2 * Math.sin(i * 2) }); }
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { g.fillStyle = i ? '#d8cfc4' : '#b9ada2'; g.beginPath(); g.ellipse(x + k * (70 + i * 34), y + 92 + i * 8, 54, 26, -0.25 * k, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + k * (122 + i * 34), y + 58, 14, 32, 0.6 * k, 0, 7); g.fill(); } g.fillStyle = ORO; g.beginPath(); g.ellipse(x, y + 82, 66, 26, 0, 0, 7); g.fill(); dipingi(g, x, y - 6, R * 0.25, 'siede', VESTI.bianco, { manto: VESTI.azzurro, corona: true }); dipingi(g, x + 128, y - 96, R * 0.17, 'vola', VESTI.rosa, { verso: -1, ali: true, ramo: true }); },
  lunette: [['azzurro', 'ocra', 'rosso'], ['verde', 'bianco', 'arancio'], ['viola', 'rosso', 'ocra'], ['bianco', 'azzurro', 'rosa']].map((v, k) => (g, x, y) => { dipingi(g, x, y + 6, 92, 'siede', VESTI[v[0]], { manto: VESTI[v[1]], corona: k !== 1, ramo: k % 2 === 1 }); dipingi(g, x - 190 + k * 8, y + 46, 74, k % 2 ? 'ginocchio' : 'siede', VESTI[v[1]], {}); dipingi(g, x + 196 - k * 9, y + 44, 74, k % 2 ? 'siede' : 'ginocchio', VESTI[v[2]], { verso: -1 }); dipingi(g, x + (k % 2 ? 110 : -110), y - 92, 44, 'vola', VESTI.rosa, { nudo: true, ali: true, verso: k % 2 ? -1 : 1 }); }) });
DIPINTI.ovale_pace = () => telaDipinta(768, 1080, (g, w, h) => {
  cieloDipinto(g, w * 0.62, h * 0.24, w, h, ['#f3e6c0', '#93a0a6', '#2f3740'], 34); g.fillStyle = 'rgba(48,40,36,.85)'; g.fillRect(0, h * 0.12, w * 0.2, h * 0.7); g.fillStyle = 'rgba(120,100,80,.35)'; for (let i = 0; i < 4; i++) g.fillRect(14 + i * 36, h * 0.12, 12, h * 0.7);
  const q = g.createLinearGradient(0, h * 0.7, 0, h); q.addColorStop(0, 'rgba(70,48,34,0)'); q.addColorStop(0.4, '#5a4030'); q.addColorStop(1, '#2b1d16'); g.fillStyle = q; g.fillRect(0, h * 0.7, w, h * 0.3);
  dipingi(g, w * 0.7, h * 0.2, 104, 'vola', VESTI.arancio, { verso: -1, ali: true, ramo: true }); dipingi(g, w * 0.3, h * 0.17, 62, 'vola', VESTI.rosa, { nudo: true, ali: true }); dipingi(g, w * 0.53, h * 0.1, 54, 'vola', VESTI.rosa, { nudo: true, ali: true, verso: -1, gira: 0.4 });
  dipingi(g, w * 0.82, h * 0.6, 140, 'siede', VESTI.bianco, { verso: -1, manto: VESTI.ocra }); dipingi(g, w * 0.24, h * 0.62, 150, 'piedi', VESTI.ocra, { manto: VESTI.viola }); dipingi(g, w * 0.48, h * 0.54, 186, 'piedi', VESTI.azzurro, { manto: VESTI.rosso, busto: [34, 30, 52], corona: true, ramo: true }); dipingi(g, w * 0.72, h * 0.78, 128, 'ginocchio', VESTI.rosa, { verso: -1, manto: VESTI.verde }); for (const [a, b, v] of [[0.3, 0.84, 1], [0.46, 0.86, -1]]) dipingi(g, w * a, h * b, 72, 'siede', VESTI.rosa, { nudo: true, verso: v });
});
for (const k of ['volta_pace', 'ovale_pace']) COMUNI[k] = () => { const o = dipinto(k); o.emissiveMap = o.map; return o; };
// i due saloni agli angoli sono gemelli: stessa porta verso la Galleria (sul lato eG), stesso lato di levante, stesse finestre
function salaGemella(L, r, eG, orn, zE) {
  const y = r.y, D = GAL.N, W = 0.4, n = lato(r, 'n'), s = lato(r, 's'), e = lato(r, 'e'), o = lato(r, 'o'), q = lato(r, eG);
  // verso la Galleria: la grande porta con un riquadro sopra
  { const c = suLato(q, -21, 0); trattoMarmo(L, q, 0, c - 1.66, y, D, { n: 2, tutti: true, orn }); trattoMarmo(L, q, c + 1.66, q.len, y, D, { n: 2, tutti: true, orn }); sopraMarmo(L, q, c - 1.66, c + 1.66, y, 4.4, D); lastra(L, q, c, y + 5.2, D, 2.7, 0.95); orn(L, q, c, y + 5.68, D, 0.82); for (const k of [-1, 1]) riquadro(L, 'mBianco', q, Math.min(c + k * 1.5, c + k * 1.66), Math.max(c + k * 1.5, c + k * 1.66), y, y + 4.4, D); }
  // verso la camera della Regina
  { const c = suLato(e, 0, zE), H = 3.4; trattoMarmo(L, e, 0, c - 1.12, y, D, { orn }); trattoMarmo(L, e, c + 1.12, e.len, y, D, { orn }); for (const k of [-1, 1]) riquadro(L, 'mBianco', e, Math.min(c + k * 0.95, c + k * 1.12), Math.max(c + k * 0.95, c + k * 1.12), y, y + H, D); sopraMarmo(L, e, c - 1.12, c + 1.12, y, H, D); blocco(L, 'mBruno', e, c, y + 4.58, (D + 0.05) / 2, 2.24, 0.11, D + 0.05); lastra(L, e, c, y + 4.9, D, 1.7, 1.22); orn(L, e, c, y + 5.5, D, 0.92); }
  // le finestre incassate nel marmo
  { const U = FINESTRE[r.id].o.v.map(z => suLato(o, 0, z)).sort((a, b) => a - b); for (const u of U) campataVera(L, o, u, y, { D: W, R: 1.1, yA: 4.6, fondo: 0.13, sotto: 0.7 }); const T = [[0, U[0] - 1.28], [U[0] + 1.28, U[1] - 1.28], [U[1] + 1.28, o.len]]; for (const [a, b] of [[0, U[0] - 2.1], [U[0] + 2.1, U[1] - 2.1], [U[1] + 2.1, o.len]]) riquadro(L, 'mBianco', o, a, b, y, y + 6.4, W); for (const [a, b] of T) { const c = (a + b) / 2, w = Math.min(1.5, b - a - 0.5); zoccoloVero(L, o, a, b, y, W); lastra(L, o, c, y + 1.35, W, w, 3.5); trofeo(L, o, c, y + 3, W, Math.min(1.15, w * 0.95)); } }
  for (const [l, d] of [[n, D], [s, D], [e, D], [o, W]]) cornicioneVero(L, l, y, d, false);
}
function portaSpecchio(L, s, u, y, D, k, segreta, orn) { const w = 0.6, H = 2.5; for (const [a, b, h0, h1] of [[u - w, u + w, H, 6.4]]) riquadro(L, 'mBianco', s, a, b, y + h0, y + h1, D); for (const j of [-1, 1]) blocco(L, 'mVerde', s, u + j * (w + 0.09), y + H / 2 + 0.06, D / 2 + 0.05, 0.18, H + 0.12, D + 0.1); blocco(L, 'mVerde', s, u, y + H + 0.1, D / 2 + 0.05, w * 2 + 0.36, 0.2, D + 0.1); blocco(L, 'mBruno', s, u, y + H + 0.24, D / 2 + 0.08, w * 2 + 0.5, 0.08, D + 0.16);
      if (!segreta) { riquadro(L, 'specchio', s, u - w, u + w, y, y + H, D); for (const j of [-1, -1 / 3, 1 / 3, 1]) blocco(L, 'oro', s, u + j * (w - 0.03), y + H / 2, D + 0.015, Math.abs(j) === 1 ? 0.08 : 0.035, H, 0.035); for (let i = 0; i < 5; i++) blocco(L, 'oro', s, u, y + H * i / 4, D + 0.015, w * 2, 0.035, 0.035); }
      sopraporta(L, s, u, y + 3.05, 1.05, 1.15, D); blocco(L, 'mBruno', s, u, y + 4.58, (D + 0.05) / 2, 1.25, 0.11, D + 0.05); lastra(L, s, u, y + 4.9, D, 1.1, 1.22); orn(L, s, u, y + 5.5, D, 0.76); const a = k < 0 ? 0 : u + w, b = k < 0 ? u - w : s.len; trattoMarmo(L, s, a, b, y, D, { orn }); }
SALONI.pace = function (L, r) {
  const y = r.y, D = GAL.N, s = lato(r, 's'); salaGemella(L, r, 'n', vasoOro, 37);
  // il camino, l'ovale e le porte a specchio: quella verso ponente nasconde il cunicolo
  { const c = suLato(s, -21, 0), M = 2.05; riquadro(L, 'mBianco', s, c - M - 0.35, c + M + 0.35, y, y + 6.4, D); lastra(L, s, c, y + 1.6, D, M * 2, 4.55); for (const k of [-1, 1]) lastra(L, s, c + k * 1.68, y + 0.3, D, 0.75, 0.75); ovaleVero(L, s, c, y + 3.86, 1.36, 1.84, D + 0.012, 'ovale_pace');
    for (const k of [-1, 1]) { const u = c + k * 3; portaSpecchio(L, s, u, y, D, k, Math.abs(u - suLato(s, -24, 0)) < 0.1, vasoOro); }
    A.camino(L, r, 's', -21, 0, false, 0x4e6a5f); const [X, , Z] = pt(s, c, 0, 0.42); L.qui(X, y, Z, rotLato(s), () => { for (const k of [-1, 1]) PEZZI.testa(L, [k * 0.78, 0.346, 0.02], 0.9, 'bronzo', k < 0 ? 0 : 2); for (const [h, a, b] of [[1.41, 0.08, 0.04], [1.5, 0.05, 0.08], [1.62, 0.13, 0.12], [1.75, 0.1, 0.03]]) L.add('mBruno', 'palla', 0xffffff, [0, h, 0.04], [a, b, a]); }); }
  voltaVera(L, r, 'volta_pace', 7.1, 2.9, 0.3); A.lampadario(L, -21, y + 6.4, 36, 1.7, 3); A.torciera(L, -16.8, y, 31.2); A.busto(L, -25, y, 31.2, 0);
};
