// FINESTRE viste da fuori: il muro ha il vano vero, il vetro sta in fondo e riflette il cielo, telaio e bacchette sporgono, attorno gira la mostra di pietra.
// Va caricato dopo profili.js. Le trame delle facciate non dipingono piu' le finestre: la' dove una porta occupa il posto di un vano resta una finestra con gli scuri chiusi.
const INFISSI = (() => {
  const BIANCO = 0xf1ead8, GIALLO = 0xdda022, MOSTRA = 0xefdfb6, CELLE = 9, vero = L => L instanceof LottoFuori;
  // ogni tipo: larghezza, altezza, arco, colore, pannello in basso, passo delle bacchette
  const TIPI = [{ w: 1.56, h: 3.95, col: GIALLO, pan: 0.7, passo: 0.4 }, { w: 1.56, h: 4.3, col: BIANCO, passo: 0.4 }, { w: 1.56, h: 4.35, col: GIALLO, pan: 1, passo: 0.4 }, { w: 1.7, h: 4.35, arco: true, col: BIANCO, passo: 0.44, tende: true }, { w: 1.56, h: 2.45, col: GIALLO, passo: 0.4 },
    { w: 1.8, h: 4.15, arco: true, col: BIANCO, passo: 0.44 }, { w: 1.7, h: 4.1, arco: true, col: BIANCO, passo: 0.44, tende: true }, { w: 1.5, h: 2.15, col: BIANCO, passo: 0.44 }, { w: 0.8, h: 1, casa: true }];
  // dove cade ogni finestra nella campata: [quota, tipo, davanzale]
  const PIANI = { mattoni: [[0.42, 0, 1], [5.6, 1, 0]], centro: [[0, 2, 0], [5.6, 3, 0], [12.3, 4, 0]], pietra: [[0.3, 5, 1], [5.75, 6, 1], [11.85, 7, 0]] };
  // le aste del telaio: [da, a, meta' larghezza, quanto sporge dal vetro]. Le stesse per il disegno sul vetro e per quelle in rilievo
  function aste(t) {
    if (t.aste) return t.aste; const R = t.w / 2, r = t.arco ? R : 0, dr = t.h - r, A = [], q = (a, b, m, s) => A.push([a, b, m, s]); if (t.casa) return (t.aste = A);
    const y0 = t.pan || 0; for (let y = y0 + t.passo; y < dr - 0.12; y += t.passo) q([-R, y], [R, y], 0.018, 0.03); for (const x of [-R / 2, R / 2]) q([x, y0], [x, dr], 0.018, 0.032); q([0, y0], [0, t.arco ? dr : t.h], 0.058, 0.055); for (const k of [-1, 1]) q([k * (R - 0.035), 0], [k * (R - 0.035), dr], 0.035, 0.06);
    if (t.pan) { q([-R, t.pan / 2], [R, t.pan / 2], t.pan / 2, 0.028); for (const k of [-1, 1]) q([k * R / 2 - R * 0.33, t.pan / 2], [k * R / 2 + R * 0.33, t.pan / 2], t.pan / 2 - 0.12, 0.05); } else q([-R, 0.045], [R, 0.045], 0.045, 0.06);
    if (!t.arco) q([-R, t.h - 0.045], [R, t.h - 0.045], 0.045, 0.06); else { q([-R, dr], [R, dr], 0.05, 0.06); const P = (a, k) => [Math.cos(a) * k, dr + Math.sin(a) * k], n = 10; for (let i = 0; i < n; i++) q(P(Math.PI * i / n, R - 0.035), P(Math.PI * (i + 1) / n, R - 0.035), 0.036, 0.06); for (let i = 0; i < 6; i++) q(P(Math.PI * i / 6, R * 0.36), P(Math.PI * (i + 1) / 6, R * 0.36), 0.018, 0.034); for (const a of [0.2, 0.4, 0.6, 0.8]) q(P(a * Math.PI, R * 0.36), P(a * Math.PI, R - 0.05), 0.018, 0.032); }
    return (t.aste = A);
  }
  // ---- le trame dei vetri: colore, lastre appena storte (ognuna riflette un altro pezzo di cielo), opaco del telaio, luce della sera ----
  function uno(g, t, i, modo) { // una finestra sola: x dal centro, y dal davanzale, in metri
      const R = t.w / 2, F = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
      if (modo === 'luce') { const q = g.createLinearGradient(0, 0, 0, t.h); q.addColorStop(0, '#d9973f'); q.addColorStop(0.45, '#ffd48c'); q.addColorStop(1, '#8a5c24'); g.fillStyle = q; g.fillRect(-R, 0, t.w, t.h); for (const k of [-1, 1]) for (let j = 0; j < 4; j++) F('rgba(120,62,16,.28)', k > 0 ? R * (0.62 + j * 0.1) : -R * (0.72 + j * 0.1), 0, R * 0.1, t.h); }
      else if (modo === 'pelle') F('rgb(0,16,190)', -R, 0, t.w, t.h); // verde = ruvido, blu = metallo: qui il vetro
      else if (modo === 'verso') { const px = t.casa ? 0.114 : t.w / 4, py = t.casa ? 0.154 : t.passo; for (let x = -R, a = 0; x < R - 0.01; x += px, a++) for (let y = t.pan || 0, b = 0; y < t.h; y += py, b++) { const s = caso2(a + i * 7, b + 3) - 0.5, v = caso2(a + i * 7, b + 40) - 0.5, q = g.createLinearGradient(x, y, x + px, y + py), n = (k, z) => `rgb(${Math.round(128 + 11 * s + k)},${Math.round(128 + 9 * v + z)},254)`; q.addColorStop(0, n(-4, 3)); q.addColorStop(0.5, n(2, -2)); q.addColorStop(1, n(5, 2)); g.fillStyle = q; g.fillRect(x, y, px + 0.01, py + 0.01); } }
      else { const q = g.createLinearGradient(-R, t.h, R, 0);['#7d98a8', '#566d7c', '#33434f'].forEach((c, k) => q.addColorStop(k / 2, c)); g.fillStyle = q; g.fillRect(-R, 0, t.w, t.h); if (!t.casa) for (const k of [-1, 1]) for (let j = 0; j < 5; j++) F(t.tende ? `rgba(${214 - j * 16},${190 - j * 14},${140 - j * 12},.5)` : `rgba(${200 - j * 14},${194 - j * 14},${174 - j * 12},.4)`, k > 0 ? R - 0.1 * (j + 1) : -R + 0.1 * j, 0, 0.09, t.h); }
      if (modo !== 'verso') for (const [a, b, m] of aste(t)) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * m, ny = (b[0] - a[0]) / l * m; g.fillStyle = modo === 'luce' ? '#000' : modo === 'pelle' ? 'rgb(0,170,0)' : '#' + new THREE.Color(t.col).getHexString(); g.beginPath(); g.moveTo(a[0] + nx, a[1] + ny); g.lineTo(b[0] + nx, b[1] + ny); g.lineTo(b[0] - nx, b[1] - ny); g.lineTo(a[0] - nx, a[1] - ny); g.fill(); }
  }
  function dipingi(g, W, H, modo) {
    const cw = W / CELLE; TIPI.forEach((t, i) => {
      g.save(); g.beginPath(); g.rect(i * cw, 0, cw, H); g.clip(); g.translate((i + 0.5) * cw, H); g.scale(cw * 0.99 / t.w, -H * 0.995 / t.h); uno(g, t, i, modo); g.restore(); });
  }
  { const prima = REGGIA.trame; REGGIA.trame = function (T, con) { prima.call(this, T, con); const W = CELLE * 128, f = (m, k) => { const t = tela(W * k, 512 * k, g => dipingi(g, W * k, 512 * k, m)); if (m === 'verso' || m === 'pelle') t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; }, p = f('pelle', 1); T.vetri = { map: f('colore', 2), normalMap: f('verso', 1), roughnessMap: p, metalnessMap: p, emissiveMap: f('luce', 1) }; }; }
  RICETTE_FUORI.vetri = T => ({ ...T.vetri, metalness: 1, emissive: 0xffb45e, emissiveIntensity: 0 }); RIFLESSO_FUORI.vetri = 2.3;

  let conta = 0;
  // un poligono con le sue coordinate di trama
  function poli(L, mat, P, U, n, col) { const b = L._b(mat), n0 = b.p.length / 3, k = tinta3(col); P.forEach((p, i) => { const q = V(...p).applyMatrix4(L.base); b.p.push(q.x, q.y, q.z); b.n.push(...n); b.u.push(...U[i]); b.c.push(k[0], k[1], k[2]); }); for (let i = 2; i < P.length; i++) b.ix.push(n0, n0 + i - 1, n0 + i); }
  // un'asta da A a B sul piano della finestra: davanti e due fianchi, da d0 a d1
  function asta(L, mat, col, F, A, B, m, d0, d1) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, x = -(B[1] - A[1]) / l * m, y = (B[0] - A[0]) / l * m, a = [A[0] + x, A[1] + y], b = [B[0] + x, B[1] + y], c = [B[0] - x, B[1] - y], e = [A[0] - x, A[1] - y], s = scuroHex(col, 0.72); L.quad(mat, F(...e, d1), F(...c, d1), F(...b, d1), F(...a, d1), undefined, col); L.quad(mat, F(...a, d1), F(...b, d1), F(...b, d0), F(...a, d0), undefined, s); L.quad(mat, F(...e, d0), F(...c, d0), F(...c, d1), F(...e, d1), undefined, s); }
  // la finestra intera: f = { u, y, k (scala in largo), h, t (tipo), sill }
  function finestra(L, l, f, d, fondo) {
    const t = TIPI[f.t], sx = f.k, sy = f.h / t.h, R = t.w / 2, r = t.arco ? R : 0, dr = t.h - r, F = (x, y, z) => pt(l, f.u + x * sx, f.y + y * sy, z), dv = d - fondo, m = 'pietraT', n = 10, arc = (i, k) => [Math.cos(Math.PI * i / n) * k, dr + Math.sin(Math.PI * i / n) * k], N = [l.nx, 0, l.nz], id = conta++, uv = ([x, y]) => [id + (f.t + 0.5 + x / t.w * 0.99) / CELLE, Math.min(0.9985, y / t.h * 0.995)];
    const vetro = P => poli(L, 'vetri', P.map(p => F(...p, dv)), P.map(uv), N, 0xffffff); vetro([[-R, 0.002], [R, 0.002], [R, dr], [-R, dr]]); if (r) vetro([[0, dr], ...Array.from({ length: n + 1 }, (_, i) => arc(i, R))]);
    for (const [a, b, w, s] of aste(t)) asta(L, 'tinta', t.col, F, a, b, w, dv, dv + s);
    // la mostra: un bordino che sporge e una fascia piu' larga, tutt'uno con la spalletta fino al vetro
    const giro = (r0, r1, z, dentro, col) => { const faccia = (a, b, c, e) => { L.quad(m, F(...a, z), F(...b, z), F(...c, z), F(...e, z), undefined, col); L.quad(m, F(...b, d), F(...c, d), F(...c, z), F(...b, z), undefined, scuroHex(col, 0.8)); if (dentro) L.quad(m, F(...a, z), F(...e, z), F(...e, dv), F(...a, dv), undefined, scuroHex(col, 0.74)); };
      const y0 = f.sill ? 0 : -0.02; faccia([R + r0, y0], [R + r1, y0], [R + r1, dr], [R + r0, dr]); for (const [a, b, c, e] of [[[-R - r0, dr], [-R - r1, dr], [-R - r1, y0], [-R - r0, y0]]]) faccia(a, b, c, e);
      if (r) for (let i = 0; i < n; i++) faccia(arc(i, R + r0), arc(i, R + r1), arc(i + 1, R + r1), arc(i + 1, R + r0)); else { const h = t.h; faccia([R + r0, h + r0], [R + r1, h + r1], [-R - r1, h + r1], [-R - r0, h + r0]); if (r0 || r1) { for (const k of [-1, 1]) { const A = [k * (R + r0), h], B = [k * (R + r1), h], C = [k * (R + r1), h + r1], E1 = [k * (R + r0), h + r0]; k > 0 ? L.quad(m, F(...A, z), F(...B, z), F(...C, z), F(...E1, z), undefined, col) : L.quad(m, F(...B, z), F(...A, z), F(...E1, z), F(...C, z), undefined, col); k > 0 ? L.quad(m, F(...B, d), F(...C, d), F(...C, z), F(...B, z), undefined, scuroHex(col, 0.8)) : L.quad(m, F(...C, d), F(...B, d), F(...B, z), F(...C, z), undefined, scuroHex(col, 0.8)); } } } };
    giro(0, 0.075, d + 0.1, true, MOSTRA); giro(0.075, 0.2, d + 0.055, false, 0xe8d6a8);
    L.quad(m, F(-R, 0, d), F(R, 0, d), F(R, 0, dv), F(-R, 0, dv), undefined, MOSTRA); if (f.sill) { const S = (y, h, w, p) => REGGIA.scatola(L, l, m, 0xf2e4c0, f.u, f.y + y, d + p / 2, w * sx, h, p); S(-0.055, 0.11, t.w + 0.62, 0.22); S(-0.17, 0.12, t.w + 0.44, 0.1); }
  }
  const coperta = (l, u) => { if (l.nx !== -1 || l.len < 20) return false; if (l.len < 30) { const q = Math.abs(u - 12); return q > 2.5 && q < 2.5 + 19 / 3; } const p = l.len / 13, k = Math.floor(u / p); return (k > 1 && k < 5) || (k > 7 && k < 11); }; // dietro gli avancorpi dei giardini
  function vani(l, mat, a, b, y0, y1, d, buchi, U) { // dove cadono le finestre; via: quelle che lasciano il posto a una porta
    const base = REGGIA.base && !buchi.some(f => f.u > a && f.u < b) ? REGGIA.base : 0, Z = 4.8, su = y => (base && y < Z ? base + y * (Z - base) / Z : y), al = (U(b) - U(a)) / (b - a), giu = U(a), F = [], via = [];
    for (let k = Math.floor(Math.min(giu, U(b))) - 1; k <= Math.max(giu, U(b)) + 1; k++) { const u = a + (k + 0.5 - giu) / al, s = 1 / Math.abs(al) / 4; for (const [y, t, sill] of PIANI[mat]) { const T = TIPI[t], hw = T.w / 2 * s, Y = su(y), Y1 = su(y + T.h); if (u - hw < a + 0.02 || u + hw > b - 0.02 || Y < y0 - 0.01 || Y1 > y1) continue; { const f = buchi.find(f => Math.abs(f.u - u) < f.w / 2 + hw && Y < f.h); if (f) { via.push({ u, y: Y, h: Y1 - Y, hw, buco: f }); continue; } } if (mat === 'pietra' && d === 0 && y < 5 && coperta(l, u)) continue; F.push({ u, y: Y, h: Y1 - Y, k: s, t, sill, hw, arco: T.arco }); } }
    return { F, via, base, Z };
  }
  // il muro fra a e b, da y0 a y1, con porte e finestre; W prende le finestre quando da dentro la reggia non si devono vedere
  function facciata(L, W, l, mat, a, b, y0, y1, H, d, buchi, U, fondo = 0.1) {
    const { F, base, Z } = vani(l, mat, a, b, y0, y1, d, buchi, U), spazi = [...F.map(f => ({ a: f.u - f.hw, b: f.u + f.hw, y0: f.y, y1: f.y + f.h })), ...buchi.filter(f => f.u > a && f.u < b).map(f => ({ a: Math.max(a, f.u - f.w / 2), b: Math.min(b, f.u + f.w / 2), y0: 0, y1: f.h }))], N = [l.nx, 0, l.nz], bz = REGGIA.base || 0, inizio = Math.max(y0, base), v = y => (base && y < Z ? (y - base) * Z / (Z - base) : y) / H, P = (u, y) => pt(l, u, y, d);
    const pezzo = Q => poli(L, mat, Q.map(q => P(...q)), Q.map(q => [U(q[0]), v(q[1])]), N, 0xffffff); void bz;
    const X = [...new Set([a, b, ...spazi.flatMap(f => [f.a, f.b])].map(x => Math.round(x * 1e5) / 1e5))].sort((p, q) => p - q); for (let i = 0; i < X.length - 1; i++) { const m = (X[i] + X[i + 1]) / 2; if (X[i + 1] - X[i] < 1e-3) continue; let y = inizio; const T = (p, q) => { if (q - p < 0.005) return; if (base && p < Z - 0.01 && q > Z + 0.01) { T(p, Z); T(Z, q); return; } pezzo([[X[i], p], [X[i + 1], p], [X[i + 1], q], [X[i], q]]); }; for (const f of spazi.filter(f => f.a < m && f.b > m).sort((p, q) => p.y0 - q.y0)) { T(y, f.y0); y = Math.max(y, f.y1); } T(y, y1); }
    for (const f of F) { if (f.arco) { const t = TIPI[f.t], R = t.w / 2, sy = f.h / t.h, dr = t.h - R, n = 10, A = i => [f.u + Math.cos(Math.PI * i / n) * R * f.k, f.y + (dr + Math.sin(Math.PI * i / n) * R) * sy], su1 = f.y + f.h; for (let i = 0; i < n; i++) { const p = A(i), q = A(i + 1); pezzo([p, [p[0], su1], [q[0], su1], q]); } } finestra(W, l, f, d, fondo); }
  }
  const liscio = REGGIA.muro, zoccolo = GIARDINO.zoccolo; // nella Leggera il muro e' un foglio dipinto: leggera.js
  REGGIA.muro = function (L, l, mat, a, b, H, d, buchi, U) { if (L.povero) { liscio.call(REGGIA, L, l, mat, a, b, H, d, buchi, U); LEGGERA.mostre(L, l, mat, a, b, 0, H, d, buchi, U); return; } const W = L.ovest && (l.nx === -1 || (l.ox === -4 && l.nx === 1)) ? L.ovest : L; facciata(L, W, l, mat, a, b, 0, H, H, d, buchi, U, d > 0.3 ? 0.2 : 0.1); };
  GIARDINO.zoccolo = function (L, l, a, b, n) { if (L.povero) { zoccolo.call(GIARDINO, L, l, a, b, n); LEGGERA.mostre(L, l, 'pietra', a, b, 0, GIARDINO.A, GIARDINO.FUORI, [], u => (u - a) / (b - a) * n); return; } const D = GIARDINO.FUORI, A1 = GIARDINO.A, v = A1 / GIARDINO.H; facciata(L, L, l, 'pietra', a, b, 0, A1, GIARDINO.H, D, [], u => (u - a) / (b - a) * n, 0.16); L.quad('pietra', pt(l, a, 0, 0), pt(l, a, 0, D), pt(l, a, A1, D), pt(l, a, A1, 0), [-0.1, 0, 0.1, v]); L.quad('pietra', pt(l, b, 0, D), pt(l, b, 0, 0), pt(l, b, A1, 0), pt(l, b, A1, D), [-0.1, 0, 0.1, v]); for (let i = 0; i < n; i++) GIARDINO.mascherone(L, l, a + (i + 0.5) * (b - a) / n, 4.66, D); };

  // ---- le case: il vetro a losanghe riflette, e di sera qualcuno accende il lume ----
  function vetroCasa(L, a, b, c, d) { const id = conta++, u = x => id + (8.5 + x * 0.99) / CELLE, e = [b[0] - a[0], 0, b[2] - a[2]], n = V(-e[2], 0, e[0]).normalize().transformDirection(L.base); poli(L, 'vetri', [a, b, c, d], [[u(-0.5), 0.002], [u(0.5), 0.002], [u(0.5), 0.995], [u(-0.5), 0.995]], [n.x, n.y, n.z], 0xffffff); }

  return { facciata, finestra, vetroCasa, vani, uno, asta, aste, TIPI, PIANI };
})();
