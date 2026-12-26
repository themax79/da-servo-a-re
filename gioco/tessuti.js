// TESSUTI: tende, letti e mantovane di seta damascata. Le pieghe nascono fitte in alto, si stringono nel cordone e si riaprono fino a terra;
// il disegno della seta segue la stoffa, e nel fondo delle pieghe c'e' ombra: e' quello che la fa sembrare stoffa e non plastica.
const TESSUTI = {
  onda: (f, c = 0.62) => { const t = f - Math.floor(f), a = 0.5 + 0.5 * Math.cos(6.28318 * t); return Math.pow(a, c); }, // cresta larga e tonda, fondo stretto
  // stende una griglia di seta: dove(u, v) da' punto e luce [x, y, z, luce]; m e' la misura vera della stoffa, per il disegno
  stendi(L, nu, nv, dove, col, m) {
    const b = L._b('seta'), n0 = b.p.length / 3, luci = new Map(), chiave = (u, v) => Math.round(u * nu) + Math.round(v * nv) * 1000; L.griglia('seta', nu, nv, (u, v) => { const q = dove(u, v); luci.set(chiave(u, v), q[3]); return [q[0], q[1], q[2]]; }, (u, v) => { const k = luci.get(chiave(u, v)); return typeof col === 'function' ? col(u, v, k) : scuro(col, k); });
    for (let i = n0; i < b.p.length / 3; i++) { const j = i - n0; b.u[i * 2] = j % (nu + 1) / nu * m[0] / 0.62; b.u[i * 2 + 1] = Math.floor(j / (nu + 1)) / nv * m[1] / 0.62; }
  },
  // la frangia d'oro: fili ritorti sotto un gallone, lungo un orlo orlo(t) = [x, y, z] con la direzione in cui pende
  frangia(L, n, orlo, lung, giu = [0, -1, 0]) {
    TESSUTI.stendi(L, n, 3, (u, v) => { const p = orlo(u), k = (1 - v), z = 0.5 + 0.5 * Math.sin(u * n * 2.2); return [p[0] + giu[0] * lung * k, p[1] + giu[1] * lung * k * (0.94 + 0.06 * z), p[2] + giu[2] * lung * k + 0.004, v > 0.6 ? 1.05 : 0.62 + 0.38 * z]; }, 0xd9a53e, [n * 0.012, lung]);
  },
  fiocco(L, x, y, z, s = 1) { // nappa: pallina, colletto e gonnella di fili
    L.add('oro', 'palla', OROC, [x, y, z], [0.028 * s, 0.032 * s, 0.028 * s]); L.add('oro', 'toro', OROC, [x, y - 0.034 * s, z], [0.022 * s, 0.5 * s, 0.022 * s]); L.griglia('seta', 26, 3, (u, v) => { const a = u * 6.28318, r = (0.02 + 0.016 * (1 - v) + 0.003 * Math.sin(a * 13)) * s; return [x + Math.sin(a) * r, y - (0.04 + 0.12 * (1 - v)) * s, z + Math.cos(a) * r]; }, (u, v) => scuro(0xd9a53e, 0.62 + 0.38 * Math.abs(Math.sin(u * 41))), true);
  },
  cordone(L, P, r = 0.013) { const C = new THREE.CatmullRomCurve3(P.map(p => V(...p))), n = Math.max(14, Math.round(C.getLength() * 60)); for (const f of [0, 2.094, 4.189]) { const Q = []; for (let i = 0; i <= n; i++) { const t = i / n, c = C.getPoint(t), d = C.getTangent(t), l = V(0, 1, 0).cross(d); if (l.length() < 0.2) l.set(1, 0, 0); l.normalize(); const s = d.clone().cross(l), a = f + t * n * 0.55; Q.push([c.x + (l.x * Math.cos(a) + s.x * Math.sin(a)) * r * 0.7, c.y + (l.y * Math.cos(a) + s.y * Math.sin(a)) * r * 0.7, c.z + (l.z * Math.cos(a) + s.z * Math.sin(a)) * r * 0.7]); } tuboL(L, 'seta', Q, r * 0.72, 0xe0ac44, n, 5); } }
};
{ const prima = trameSala; trameSala = function () { // la seta: disegno tono su tono, piu' lucido del fondo
  const fatte = !!SALE.legno; prima(); if (fatte) return; const t = tela(512, 512, (g, w, h) => { g.fillStyle = '#d3d3d3'; g.fillRect(0, 0, w, h); for (let r = -1; r < 4; r++) for (let c = -1; c < 4; c++) motivoFine(g, c * 256 + (r % 2 ? 128 : 0), r * 256, 246, 500, '#ffffff'); for (let y = 0; y < h; y += 2) { g.fillStyle = y % 4 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.fillRect(0, y, w, 1); } }), r = rilievo(t.image, { w: 512, h: 512, luce: 0.5, forza: 0.9, ruvido: 0.93, vario: 0.25 }); SALE.seta = { map: t, normalMap: r.normalMap, roughnessMap: r.roughnessMap }; }; }
Object.assign(COMUNI, { seta: () => ({ opaco: true, ...SALE.seta, normalScale: new THREE.Vector2(0.22, 0.22), vertexColors: true, metalness: 0, side: THREE.DoubleSide }) }); RIFLESSO.seta = 0.36; PASSO_FINE.seta = 1.6;

// un telo che cade da un'asta o da un letto: stessa chiamata di prima, pieghe tutte diverse
telo = function (L, bordi, y0, y1, pieghe, prof, col, dove = (x, y, z) => [x, y, z], nv = 9) {
  if (!(L instanceof LottoFine)) { const nu0 = Math.max(6, Math.round(pieghe * 6)); L.griglia('stoffa', nu0, nv, (u, v) => { const [a, b, z = 0] = bordi(v); return dove(a + (b - a) * u, y0 + (y1 - y0) * v, z + Math.sin(u * pieghe * 6.28318 + v * 0.5) * prof); }, u => scuro(col, 0.74 + 0.26 * Math.sin(u * pieghe * 6.28318 + 0.2))); return; }
  const nu = Math.round(pieghe * 13), righe = Math.max(nv, 20), s = (y0 * 7.3 + bordi(0.5)[0] * 3.1) % 6; TESSUTI.stendi(L, nu, righe, (u, v) => { const [a, b, z = 0] = bordi(v), f = pieghe * u + 0.2 * Math.sin(u * 7 + s) + 0.07 * Math.sin(v * 5 + u * 9 + s), k = TESSUTI.onda(f), p = dove(a + (b - a) * u, y0 + (y1 - y0) * v, z + prof * (0.75 + 0.55 * (1 - v)) * (2 * k - 1)); return [p[0], p[1], p[2], 0.5 + 0.5 * k]; }, col, [Math.abs(bordi(0.9)[1] - bordi(0.9)[0]) * 1.7, y1 - y0]);
};
FINI.tende = function (L, l, u, y, w, h, col) {
  const D = (a, b, d) => pt(l, a, b, 0.29 + d), W = w / 2, X = !!l.dx, Y0 = y - 0.692, Y1 = y + h + 0.3, H = Y1 - Y0, vl = 0.34, s0 = (u * 5.7 + y) % 6; // vl: dove sta il cordone
  for (const k of [-1, 1]) {
    const dentro = v => { const su = Math.max(0, (v - vl) / (1 - vl)), giu = Math.max(0, (vl - v) / vl); return W + 0.13 - 0.66 * Math.pow(su, 0.62) - 0.24 * Math.pow(giu, 0.55); }, fuori = v => W + 0.42 + 0.05 * Math.max(0, (vl - v) / vl), stretto = v => 1 - 0.62 * campana(v, vl, 0.1);
    TESSUTI.stendi(L, 84, 46, (a, v) => { const q = k > 0 ? a : 1 - a, su = Math.max(0, v - vl), f = 6.2 * q + 0.24 * Math.sin(q * 8 + s0 + k) + 0.1 * Math.sin(v * 4 + q * 7 + k) , c = TESSUTI.onda(f), A1 = (0.026 + 0.03 * (1 - v)) * stretto(v) + 0.004, x = dentro(v) + (fuori(v) - dentro(v)) * q, tira = 0.016 * Math.sin((v - vl) * 34 - (1 - q) * 5.5) * campana(v, vl + 0.17, 0.12) * (1 - q), terra = v < 0.02 ? 0.05 : 0; // tira: le pieghe oblique dove il cordone tende la stoffa
      return [...D(u + k * x, Y0 + H * v - 0.05 * (1 - q) * campana(v, vl + 0.12, 0.12), A1 * (2 * c - 1) + tira + terra + 0.05 * Math.sin(Math.PI * q) * stretto(v) + 0.03 * su * 0), (0.42 + 0.58 * c) * (1 - 0.22 * campana(v, vl, 0.045))]; }, col, [1.35, H]);
    // gallone e frangia lungo l'orlo interno
    TESSUTI.stendi(L, 2, 64, (a, v) => { const f = 0.24 * Math.sin(s0 + k) + 0.1 * Math.sin(v * 4 + k), A1 = (0.026 + 0.03 * (1 - v)) * stretto(v) + 0.004, t = 0.016 * Math.sin((v - vl) * 34 - 5.5) * campana(v, vl + 0.17, 0.12), q = D(u + k * (dentro(v) - 0.034 + 0.05 * a), Y0 + H * v - 0.05 * campana(v, vl + 0.12, 0.12), A1 * (2 * TESSUTI.onda(f) - 1) + t + 0.012); return [...q, a > 0.6 ? 1.05 : 0.6 + 0.4 * Math.abs(Math.sin(v * 210))]; }, 0xd9a53e, [0.05, H]);
    // il cordone ritorto che la stringe, agganciato al muro, con la nappa
    const xm = u + k * (W + 0.275), yc = Y0 + H * vl, P = []; for (let i = 0; i <= 12; i++) { const a = -0.25 + i / 12 * 3.64; P.push(D(xm - k * Math.cos(a) * 0.17, yc + 0.055 * Math.cos(a) * -1, Math.sin(a) * 0.105 - 0.03)); } TESSUTI.cordone(L, P); const g = D(u + k * (W + 0.45), yc + 0.055, -0.06); L.add('oro', 'palla', OROC, g, [0.035, 0.035, 0.035]);
    const n1 = D(xm + k * 0.03, yc - 0.02, 0.085); TESSUTI.cordone(L, [D(xm + k * 0.06, yc + 0.02, 0.075), D(xm + k * 0.035, yc - 0.06, 0.098), D(xm + k * 0.03, yc - 0.15, 0.088)], 0.008); void n1; TESSUTI.fiocco(L, ...D(xm + k * 0.03, yc - 0.175, 0.088), 1.25);
  }
  // mantovana: tre festoni che pendono in pieghe a catenella, e due code ai lati
  const lun = w + 0.98, n = 3, p = (lun - 0.3) / n, y2 = y + h + 0.3, giu = a => 0.13 + 0.33 * Math.pow(Math.sin(Math.PI * a), 0.8);
  for (let j = 0; j < n; j++) { const x0 = u - lun / 2 + 0.15 + j * p, fest = (a, v) => { const t = 1 - v, f = t * 4.3 + 0.12 * Math.sin(a * 5 + j * 2), c = TESSUTI.onda(f + 0.5), g = giu(a); return [x0 + p * a, y2 - g * t, 0.075 + 0.045 * Math.sin(Math.PI * a) + (0.012 + 0.026 * Math.sin(Math.PI * a)) * c * liscia(0, 0.12, t), 0.48 + 0.52 * c]; };
    TESSUTI.stendi(L, 30, 34, (a, v) => { const q = fest(a, v); return [...D(q[0], q[1], q[2]), q[3]]; }, col, [p * 1.2, 0.6]); TESSUTI.frangia(L, 72, a => { const q = fest(a, 0); return D(q[0], q[1] + 0.012, q[2] + 0.006); }, 0.062); }
  for (let j = 0; j <= n; j++) { const est = j === 0 || j === n, x0 = u - lun / 2 + 0.15 + j * p, L1 = est ? 0.17 : 0.085, basso = a => (est ? 0.78 - 0.34 * Math.abs(a * 2 - 1) : 0.34 - 0.1 * Math.abs(a * 2 - 1)), coda = (a, v) => { const c = TESSUTI.onda(a * (est ? 4 : 2) + 0.5, 0.8), k1 = 0.55 + 0.45 * (1 - v); return [x0 + (a - 0.5) * 2 * L1 * k1, y2 - basso(a) * (1 - v), 0.125 + 0.03 * c, 0.45 + 0.55 * c]; };
    TESSUTI.stendi(L, est ? 32 : 18, 8, (a, v) => { const q = coda(a, v); return [...D(q[0], q[1], q[2]), q[3]]; }, col, [L1 * 4, 0.7]); TESSUTI.frangia(L, est ? 48 : 26, a => { const q = coda(a, 0); return D(q[0], q[1] + 0.012, q[2] + 0.004); }, 0.055); if (!est) TESSUTI.fiocco(L, ...D(x0, y2 - 0.13, 0.17), 1); }
  for (const [a, b, d] of [[0.27, 0.05, 0.27], [0.33, 0.07, 0.33], [0.39, 0.05, 0.37]]) L.add('oro', 'box', OROC, pt(l, u, y + h + a, 0.15 + d / 2), X ? [lun + 0.06 + b, b, d] : [d, b, lun + 0.06 + b]); L.add('oro', 'sfera', OROC, pt(l, u, y + h + 0.49, 0.42), X ? [0.24, 0.13, 0.05] : [0.05, 0.13, 0.24]); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) L.add('oro', 'palla', OROC, pt(l, u + k * (0.27 + i * 0.13), y + h + 0.46 - i * 0.012, 0.42), X ? [0.085, 0.034, 0.03] : [0.03, 0.034, 0.085], X ? [0, 0, k * (i % 2 ? 0.6 : -0.4)] : [k * (i % 2 ? 0.6 : -0.4), 0, 0]);
};
