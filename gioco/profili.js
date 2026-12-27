// PROFILI: i palazzi e le case visti di fianco e da dietro. Testate, tetti chiusi che girano l'angolo, comignoli, cornicioni e gronde con il loro spessore.
// Va caricato dopo reggia.js, giardino.js, case.js e paese.js: riprende le loro funzioni e aggiunge quello che manca, nella Bella e nella Leggera.
const PROFILI = (() => {
  const ARD = 0x56677c, PIETRA = 0xe5dac2, CHIARA = 0xf4ead0, VETRO = 0x33465c, MATTONE = 0x96604c, vero = L => L instanceof LottoFuori;
  // gli spigoli dei palazzi: 1 rientrante, -1 sporgente. Li' i tetti si tagliano a quarantacinque gradi e si incontrano
  const SPIGOLI = [[-4, 16, 1], [-4, -16, 1], [44, 26, 1], [44, -26, 1], ...[[44, 16], [44, -16], [74, 26], [74, -26], [74, 42], [74, -42], [92, 26], [92, -26], [147, 14], [147, -14], [119, 14], [119, -14], [92, 44], [74, 44], [-26, 62], [-26, -62]].map(q => [...q, -1])];
  const spigolo = p => { const s = SPIGOLI.find(q => Math.abs(q[0] - p[0]) < 0.15 && Math.abs(q[1] - p[2]) < 0.15); return s ? s[2] : 0; };
  const scatola = (L, l, mat, col, u, y, d, w, h, p) => L.add(mat, 'box', col, pt(l, u, y, d), l.dx ? [w, h, p] : [p, h, w]);
  // una faccia che guarda sempre verso n
  function faccia(L, mat, a, b, c, d, n, col) { const e = [0, 1, 2].map(i => b[i] - a[i]), f = [0, 1, 2].map(i => c[i] - a[i]), k = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; k >= 0 ? L.quad(mat, a, b, c, d, undefined, col) : L.quad(mat, b, a, d, c, undefined, col); }
  // una falda fra due profondita', tagliata agli spigoli: d0 e d1 sono negative verso il retro
  function falda(L, l, a, b, y0, d0, y1, d1, col, mat = 'tinta') { const ea = spigolo(pt(l, a, 0, 0)), eb = spigolo(pt(l, b, 0, 0)); L.quad(mat, pt(l, a + ea * d0, y0, d0), pt(l, b - eb * d0, y0, d0), pt(l, b - eb * d1, y1, d1), pt(l, a + ea * d1, y1, d1), undefined, col); if (mat === 'ardesia') L.inclina(L._b(mat), PASSO_FINE.ardesia); return [a + ea * d1, b - eb * d1]; }

  // canna di mattoni con le fasce di pietra e i vasi di cotto
  function camino(L, x, z, y0, h, w = 1.7, p = 0.9) {
    const m = vero(L) ? 'pietraT' : 'tinta', B = (c, y, a, b, d, X = 0, Z = 0) => L.add(m, 'box', c, [x + X, y, z + Z], [a, b, d]); B(MATTONE, y0 + h / 2, w, h, p); B(PIETRA, y0 + h * 0.42, w + 0.12, 0.16, p + 0.12); B(PIETRA, y0 + h - 0.05, w + 0.2, 0.2, p + 0.2); B(CHIARA, y0 + h + 0.1, w + 0.36, 0.12, p + 0.36);
    for (const k of w > p ? [-1, 0, 1] : [0]) B(0x9a5a44, y0 + h + 0.38, 0.3, 0.46, 0.3, k * w * 0.32); if (p > w) for (const k of [-1, 1]) B(0x9a5a44, y0 + h + 0.38, 0.3, 0.46, 0.3, 0, k * p * 0.32);
  }
  // abbaino di pietra con il vetro in fondo e il suo tettino; y e d dicono dove sta il davanzale
  function lucarna(L, l, u, y, d) {
    const S = (c, a, b, e, w, h, p) => scatola(L, l, 'tinta', c, u + a, y + b, d + e, w, h, p), P = (a, b, e) => pt(l, u + a, y + b, d + e), n = [l.nx, 0, l.nz]; S(ARD, 0, 0.9, -0.98, 1.3, 1.8, 1.6); S(VETRO, 0, 0.82, -0.17, 0.96, 1.4, 0.06);
    for (const k of [-1, 1]) S(CHIARA, k * 0.57, 0.8, 0, 0.24, 1.6, 0.4); S(CHIARA, 0, 0.06, 0.05, 1.5, 0.14, 0.5); S(CHIARA, 0, 1.6, 0.03, 1.52, 0.18, 0.5); S(0xf0e8d4, 0, 0.82, -0.1, 0.07, 1.4, 0.06); S(0xf0e8d4, 0, 0.95, -0.1, 0.96, 0.06, 0.06);
    faccia(L, 'tinta', P(-0.8, 1.68, 0.26), P(0.8, 1.68, 0.26), P(0, 2.2, 0.26), P(0, 2.2, 0.26), n, CHIARA); for (const k of [-1, 1]) faccia(L, 'tinta', P(k * 0.86, 1.66, 0.32), P(k * 0.86, 1.66, -1.9), P(0, 2.24, -1.9), P(0, 2.24, 0.32), [l.dx * k, 1, l.dz * k], ARD);
  }

  // ---- i tetti delle corti: la mansarda ora si chiude in cima e gira gli angoli senza lasciare vedere il cielo ----
  REGGIA.tetto = function (L, l, a, b, y, n, oro, k = 1) {
    const alto = 5.2; const [a1, b1] = falda(L, l, a, b, y, -0.55, y + alto, -3.15, REGGIA.ARD, 'ardesia'); falda(L, l, a, b, y + alto, -3.15, y + alto + 0.9, -7, REGGIA.ARD, 'ardesia');
    if (!oro) { L.quad('pietraT', pt(l, a1, y + alto - 0.08, -3), pt(l, b1, y + alto - 0.08, -3), pt(l, b1, y + alto + 0.18, -3), pt(l, a1, y + alto + 0.18, -3), undefined, REGGIA.PIETRA); return; } // il colmo della scuderia si vede solo dalla piazza
    REGGIA.scatola(L, l, 'oro', OROC, (a1 + b1) / 2, y + alto + 0.06, -3.12, b1 - a1, 0.22, 0.24);
    const H = 1.35; L.quad('cresta', pt(l, a1, y + alto + 0.12, -3.08), pt(l, b1, y + alto + 0.12, -3.08), pt(l, b1, y + alto + 0.12 + H, -3.08), pt(l, a1, y + alto + 0.12 + H, -3.08), [0, 0.01, Math.max(1, Math.round((b1 - a1) / 2.7)), 0.985]);
    L.quad('cresta', pt(l, a1, y + alto - 0.62, -2.72), pt(l, b1, y + alto - 0.62, -2.72), pt(l, b1, y + alto - 0.05, -3.0), pt(l, a1, y + alto - 0.05, -3.0), [0, 0.6, Math.max(1, Math.round((b1 - a1) / 2)), 0.01]);
    for (let i = 0; i < n; i++) REGGIA.abbaino(L, l, a + (i + 0.5) * (b - a) / n, y + 2.75, -1.42, k);
    const m = Math.round((b - a) / 15); for (let i = 0; i < m; i++) { const q = pt(l, a + (b - a) * (i + 0.5) / m, 0, -4.7); camino(L, q[0], q[2], y + alto, 2.9, l.dx ? 1.7 : 0.9, l.dx ? 0.9 : 1.7); }
  };

  // ---- le ali della Corte d'Onore finiscono al cancello: qui la loro testata, larga come le stanze che ci stanno dentro ----
  const TESTATE = [{ ox: 74, oz: -26, dx: 0, dz: -1, nx: 1, nz: 0, len: 16 }, { ox: 74, oz: 42, dx: 0, dz: -1, nx: 1, nz: 0, len: 16 }];
  function corti(L) {
    for (const l of TESTATE) if (vero(L)) {
      REGGIA.muro(L, l, 'mattoni', 0, 16, REGGIA.H, 0, [], u => u / 4); REGGIA.ala(L, l, 0, 16, 4, [], { senzaBusti: () => true }); for (const u of [0.32, 15.68]) REGGIA.scatola(L, l, 'pietraT', REGGIA.PIETRA, u, REGGIA.H / 2, 0.05, 0.64, REGGIA.H, 0.12);
      const f = l.oz < 0 ? lato(STANZE.onore, 'n') : lato(STANZE.onore, 's'); REGGIA.scatola(L, f, 'pietraT', REGGIA.PIETRA, suLato(f, 74, 0) + (l.oz < 0 ? -0.32 : 0.32), REGGIA.H / 2, 0.05, 0.64, REGGIA.H, 0.12);
    } else {
      L.quad('mattoni', pt(l, 0, 0, 0), pt(l, 16, 0, 0), pt(l, 16, 15, 0), pt(l, 0, 15, 0), [0, 0, 4, 1]); for (const [y, h, d, p] of [[14.9, 0.5, 0.2, 0.7], [10.6, 0.3, 0.1, 0.4]]) scatola(L, l, 'tinta', CHIARA, 8, y, d, 16, h, p);
      L.quad('tinta', pt(l, -0.2, 15.1, 0), pt(l, 16.2, 15.1, 0), pt(l, 13, 19, 0), pt(l, 3, 19, 0), undefined, CHIARA); scatola(L, l, 'tinta', PIETRA, 8, 19.05, -0.15, 10.3, 0.3, 0.5); scatola(L, l, 'tinta', CHIARA, 8, 16.8, 0.05, 1.7, 2, 0.24); scatola(L, l, 'tinta', VETRO, 8, 16.8, 0.15, 1.1, 1.4, 0.1); // timpano tronco che chiude il tetto
      camino(L, l.ox - 5, l.oz - 8, 19, 2.4, 0.9, 1.7);
    }
    if (vero(L)) return; for (const [x, z] of [[-4, 1], [44, 1], [-4, -1], [44, -1]]) { const w = z * (x < 0 ? 16 : 26), A = [x + 0.2, 15.1, w - z * 0.2], C = [x - 3, 19, w + z * 3], e = [x, 19, w + z * 3], o = [x - 3, 19, w]; faccia(L, 'tinta', A, e, C, C, [0, 1, -z], ARD); faccia(L, 'tinta', A, o, C, C, [1, 1, 0], ARD); } // gli angoli rientranti: le due falde si toccano
    for (const [x, z, s] of [[8, -20, 1], [30, -20, 1], [8, 20, 1], [30, 20, 1], [59, -30.5, 1], [59, 30.5, 1], [-8, -9, 0], [-8, 9, 0]]) camino(L, x, z, 18.9, 2.4, s ? 1.7 : 0.9, s ? 0.9 : 1.7);
  }

  // ---- verso i giardini: il tetto basso dietro la balaustra, i comignoli e i due fianchi ----
  function giardini(L) {
    const F = vero(L), W = F ? L.ovest : L, l = { ox: -26, oz: 62, dx: 0, dz: -1, nx: -1, nz: 0, len: 124 }, q = { ox: -26, oz: -62, dx: 0, dz: 1, nx: -1, nz: 0, len: 124 }; void l; falda(W, q, 0, 124, 15.02, -2.4, 17.3, -6.2, ARD); for (const z of [-55, -41, -24, -10, 10, 24, 41, 55]) camino(W, -31 + 10.6, z, 16.4, 2.9, 0.9, 1.9);
    for (const s of [-1, 1]) { const f = { ox: s < 0 ? -26 : -14, oz: s * 62, dx: -s, dz: 0, nx: 0, nz: s, len: 12 }; if (s < 0) { f.ox = -14; f.dx = -1; } else { f.ox = -26; f.dx = 1; }
      W.quad('pietra', pt(f, 0, 0, 0), pt(f, 12, 0, 0), pt(f, 12, 15, 0), pt(f, 0, 15, 0), [0, 0, 3, 1]); if (F) { REGGIA.cornice(W, f, 0, 12, GIARDINO.H - 0.02); REGGIA.balaustrata(W, f, 0, 12, 2, GIARDINO.H); } else { scatola(W, f, 'tinta', CHIARA, 6, 14.9, 0.2, 12, 0.5, 0.7); scatola(W, f, 'tinta', CHIARA, 6, 16.3, 0.1, 12, 0.2, 0.4); for (let u = 0.5; u < 12; u += 1) W.add('tinta', 'asta', CHIARA, pt(f, u, 15.7, 0.1), [0.14, 1.1, 0.14]); } }
  }

  // ---- dal villaggio: la Grande Scuderia a nord e l'ala dei servizi a ovest, con i fianchi e il tetto che gira ----
  function palazzo(L, l, n, finestre) { // una facciata sopra il muro del villaggio; il resto, piu' in basso, non si vede
    const F = vero(L), H = F ? REGGIA.H : 15, w = l.len, y0 = 4.9, P = (u, y, d) => pt(l, u, y, d), c = F ? REGGIA.PIETRA : CHIARA; if (F) INFISSI.facciata(L, L, l, 'mattoni', 0, w, y0, H, H, 0, [], u => u / w * n); else { L.quad('mattoni', P(0, y0, 0), P(w, y0, 0), P(w, H, 0), P(0, H, 0), [0, y0 / H, n, 1]); INFISSI.leggere(L, l, 0, w, [], y0, w / n); }
    const ea = spigolo(P(0, 0, 0)), eb = spigolo(P(w, 0, 0)), giro = (y, h, p, col = c, m = F ? 'pietraT' : 'tinta') => { const a = ea * p, b = w - eb * p, y1 = y + h / 2, y2 = y - h / 2; L.quad(m, P(a, y2, p), P(b, y2, p), P(b, y1, p), P(a, y1, p), undefined, col); L.quad(m, P(0, y2, 0), P(w, y2, 0), P(b, y2, p), P(a, y2, p), undefined, F ? col : scuroHex(col, 0.7)); L.quad(m, P(a, y1, p), P(b, y1, p), P(w, y1, 0), P(0, y1, 0), undefined, col); }; // cornici che girano l'angolo
    const S = (col, u, y, d, a, b, p) => scatola(L, l, F ? 'pietraT' : 'tinta', col, u, y, d, a, b, p);
    if (!F) { giro(14.86, 0.5, 0.55); giro(10.6, 0.3, 0.3); falda(L, l, 0, w, 15.1, 0.3, 19, -3, ARD); falda(L, l, 0, w, 19, -3, 19.7, -7, ARD); const e = falda(L, l, 0, w, 19, -2.98, 19.22, -3, PIETRA); void e; for (let i = 0; i < finestre; i++) lucarna(L, l, (i + 0.5) * w / finestre, 15.75, -0.35); return; }
    giro(5.31, 0.2, 0.16); giro(H - 0.48, 0.16, 0.16); giro(H - 0.22, 0.2, 0.3); giro(H - 0.04, 0.16, 0.5); giro(H + 0.13, 0.18, 0.24); giro(H + 1.07, 0.14, 0.22); const y = H + 0.2;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) * w / n; S(c, u, 5.5, 0.17, 1.95, 0.13, 0.34); S(c, u, 10.12, 0.06, 0.26, 0.4, 0.14); } if (ea < 0) S(c, 0.32, 8.1, 0.05, 0.64, 6.2, 0.12); if (eb < 0) S(c, w - 0.32, 8.1, 0.05, 0.64, 6.2, 0.12);
    const g = 0.1; L.quad('balaustra', P(ea * g, y, g), P(w - eb * g, y, g), P(w - eb * g, y + 0.8, g), P(ea * g, y + 0.8, g), [0, 0, w, 1]); const m = Math.round(w / 4); for (let i = 0; i <= m; i++) { if ((i === 0 && ea > 0) || (i === m && eb > 0)) continue; const u = i === 0 ? 0.22 : i === m ? w - 0.22 : i * w / m; S(c, u, H + 0.62, 0.02, 0.56, 1.1, 0.5); S(CHIARA, u, H + 1.2, 0.02, 0.66, 0.1, 0.6); if (i % 2) SCULTURE.vaso(L, P(u, H + 1.25, 0.02)); }
    REGGIA.tetto(L, l, 0, w, H + 0.1, 0, false); for (let i = 0; i < finestre; i++) lucarna(L, l, (i + 0.5) * w / finestre, H + 0.95, -0.75);
  }
  function sfondo(L) {
    const F = vero(L), z = 13.98, su = F ? 17 : 19.2; palazzo(L, { ox: 119, oz: z, dx: 1, dz: 0, nx: 0, nz: 1, len: 28 }, 7, 5); palazzo(L, { ox: 147, oz: z, dx: 0, dz: -1, nx: 1, nz: 0, len: 28 }, 7, 5);
    for (const [x, q] of [[126, 8.6], [133, 8.6], [140, 8.6]]) camino(L, x, q, su - 0.4, 3); for (const q of [2, -6]) camino(L, 141.6, q, su - 0.4, 3, 0.9, 1.7);
    const W = F ? (L.ovest = new LottoFuori()) : L; parete(W, VIALE.finta(92, 101, 26, 44), 'o'); parete(W, VIALE.finta(74, 92, 44, 53), 'n'); if (F) parete(W, VIALE.finta(173, 182, 40, 48), 'e'); palazzo(W, { ox: 91.98, oz: 44, dx: 0, dz: -1, nx: 1, nz: 0, len: 18 }, 5, 3); palazzo(W, { ox: 74, oz: 44, dx: 1, dz: 0, nx: 0, nz: 1, len: 17.98 }, 4, 3); if (F) for (const q of [31, 38]) camino(W, 86.8, q, su - 0.4, 3, 0.9, 1.7);
    // la copertina sul muro di cinta, dove non ci sono palazzi: senza, il bordo sembra di carta
    const m = 'tinta', C = (x, zz, w, d) => { L.add(m, 'box', 0xc9b697, [x, 5.03, zz], [w, 0.14, d]); L.add(m, 'box', 0xd8ccb0, [x, 5.14, zz], [w - (w < 1 ? 0.14 : 0), 0.1, d - (d < 1 ? 0.14 : 0)]); }; C(182, 40, 0.56, 52); C(211, 14, 58, 0.56); C(240, 40, 0.56, 52); C(188, 66, 12, 0.56); C(210, 66, 4, 0.56); C(239.1, 66, 1.8, 0.56);
    // la prigione, bassa e di pietra, con le finestrelle a sbarre
    const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), P = 0xb5a78a; B(P, [217.8, 5.95, 71], [11.4, 2.1, 9.9]); B(0xcfc2a2, [217.8, 5.03, 66], [11.7, 0.18, 0.4]); B(0xcfc2a2, [217.8, 6.95, 66.02], [11.7, 0.2, 0.36]); for (const x of [213.6, 219, 221.8]) { B(0x14181c, [x, 6, 66.04], [0.8, 0.8, 0.06]); for (const k of [-1, 1]) { B(0xcfc2a2, [x + k * 0.5, 6, 65.98], [0.2, 1.1, 0.22]); B(0xcfc2a2, [x, 6 + k * 0.5, 65.98], [1.2, 0.2, 0.24]); } for (const k of [-0.22, 0, 0.22]) B(0x2f2c2a, [x + k, 6, 65.96], [0.05, 0.8, 0.05]); }
    coperto(L, 217.8, 71, Math.PI, 11.4, 5, 7, 3.4, 0.4, 0x5f5a58, false);
  }
  // tetto a due falde con timpani: nella Bella quello delle case, tegola per tegola; nella Leggera liscio ma con il suo spessore
  function liscio(L, w, h, f, rh, o, col) { // stessa forma di tetto() in case.js
    const g0 = h - rh * o / f + 0.04, X = w / 2 + o, Z = f + o, y1 = h + rh, t = 0.16; for (const s of [-1, 1]) { faccia(L, 'tinta', [-X, g0 - t, s * Z], [X, g0 - t, s * Z], [X, g0, s * Z], [-X, g0, s * Z], [0, 0, s], scuroHex(col, 0.6)); faccia(L, 'tinta', [-X, g0 - t, s * Z], [X, g0 - t, s * Z], [X, y1 - t, 0], [-X, y1 - t, 0], [0, -1, 0], 0x4a3320); for (const e of [-1, 1]) faccia(L, 'tinta', [e * X, g0 - t, s * Z], [e * X, g0, s * Z], [e * X, y1, 0], [e * X, y1 - t, 0], [e, 0, 0], 0x5b3d24); }
  }
  function coperto(L, x, z, ry, w, f, h, rh, o, col, travi) {
    L.qui(x, 0, z, ry, () => {
      const F = vero(L), pieno = travi ? 0xeadfc4 : 0xb5a78a; if (F) CASE.tetto(L, w, h, f, rh, o, col); else { const g0 = h - rh * o / f + 0.04, X = w / 2 + o; for (const s of [-1, 1]) faccia(L, 'tinta', [-X, g0, s * (f + o)], [X, g0, s * (f + o)], [X, h + rh, 0], [-X, h + rh, 0], [0, 1, s], col); liscio(L, w, h, f, rh, o, col); }
      for (const s of [-1, 1]) { const X = s * w / 2; faccia(L, 'tinta', [X, h - 0.1, -f], [X, h - 0.1, f], [X, h + rh - 0.12, 0], [X, h + rh - 0.12, 0], [s, 0, 0], pieno); if (travi) frontone(L, X, s, f, h, rh, 0.2); }
      const c = w * 0.3; if (travi) for (const k of [-1, 1]) F ? CASE.comignolo(L, k * c, -0.8, h + rh * 0.7, h + rh + 1.1) : L.add('tinta', 'box', 0xa06a4c, [k * c, h + rh * 0.95, -0.8], [0.7, 1.9, 0.7]);
    });
  }
  // il graticcio del timpano: puntoni, catena e colonnello, tutti incastrati l'uno nell'altro
  function frontone(L, X, s, f, h, rh, w) { const B = (a, b, l) => { const dz = b[0] - a[0], dy = b[1] - a[1]; L.add('tinta', 'box', 0x5b3d24, [X + s * 0.03, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], [0.1, l, Math.hypot(dz, dy)], [-Math.atan2(dy, dz), 0, 0]); }, m = h + rh * 0.5; for (const k of [-1, 1]) { B([k * (f - 0.05), h - 0.22], [0, h + rh - 0.34], w); B([k * f * 0.26, h], [k * f * 0.26, m], w * 0.8); } B([-f, h - 0.02], [f, h - 0.02], w); B([-f * 0.5, m], [f * 0.5, m], w * 0.9); B([0, m], [0, h + rh - 0.2], w * 0.8); }
  function locanda(L) { // il Cavallo Bianco: profondo come la sala che c'e' dentro, con timpani, due falde e comignoli
    const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r); B(0xeadfc4, [201, 6.45, 73], [13.98, 3.1, 9.9]); B(0x5b3d24, [201, 7.9, 65.92], [14.1, 0.22, 0.16]); B(0xeadfc4, [201, 7.85, 67], [13.98, 0.3, 2.1]);
    for (const s of [-1, 1]) { const x = 201 + s * 7.02; for (const z of [66.02, 69, 72, 75, 77.9]) B(0x5b3d24, [x, 6.4, z], [0.1, 2.8, 0.2]); B(0x5b3d24, [x, 5, 72], [0.12, 0.22, 12.1]); for (const [z, k] of [[67.5, 1], [76.45, -1]]) B(0x5b3d24, [x, 6.42, z], [0.08, 0.16, 3.85], [k * 0.75, 0, 0]);
      for (const z of [70.5, 73.5]) { const X = x + s * 0.0; B(0x1f2c38, [X, 6.4, z], [0.03, 1.2, 0.86]); for (const k of [-1, 1]) { B(0x5b3d24, [X, 6.4, z + k * 0.49], [0.18, 1.4, 0.13]); B(0x5b3d24, [X, 6.4 + k * 0.66, z], [0.2, 0.14, 1.1]); B(0x3f5f8a, [X + s * 0.05, 6.4, z + k * 0.78], [0.06, 1.24, 0.42]); } B(0xefe6d0, [X, 6.4, z], [0.07, 1.2, 0.06]); B(0xefe6d0, [X, 6.55, z], [0.07, 0.06, 0.86]); } }
    coperto(L, 201, 71.95, Math.PI, 14, 6.05, 8, 5, 0.5, 0x8a4a34, true);
  }

  // ---- le case del villaggio nella grafica Leggera: fianchi a graticcio, gronde con spessore, finestre e porte infossate ----
  function casaLeggera(L, x, z, w, d, h, ry, col, tetto, o = {}) {
    L.qui(x, 0, z, ry, () => {
      const f = d / 2, rh = o.punta || d * 0.62, B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), T = 0x5b3d24, p = o.porta === undefined ? 0 : o.porta, ym = h * 0.52, q = o.pietra ? 0xe0d4ba : T; liscio(L, w, h, f, rh, 0.35, tetto);
      for (const s of [-1, 1]) { const X = s * (w / 2 + 0.02); if (o.pietra) for (const k of [-1, 1]) for (let y = 0.9, i = 0; y < h - 0.2; y += 0.42, i++) B(q, [X, y, k * (f - (i % 2 ? 0.2 : 0.3))], [0.08, 0.38, i % 2 ? 0.44 : 0.64]); else {
        for (const y of [ym, h - 0.1]) B(T, [X, y, 0], [0.1, 0.2, d + 0.1]); for (const k of [-1, 0, 1]) B(T, [X, h / 2 + 0.35, k * (f - 0.08)], [0.1, h - 0.7, 0.18]); for (const k of [-1, 1]) { const a = [k * 0.09, 0.72], b = [k * (f - 0.17), ym - 0.1], u = Math.hypot(b[0] - a[0], b[1] - a[1]); B(T, [X, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], [0.08, 0.15, u], [-Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 0]); } frontone(L, s * w / 2, s, f, h, rh, 0.17); }
        B(o.scuri || 0x5c7a6a, [X + s * 0.02, h + rh * 0.24, 0], [0.09, 0.6, 0.66]); }
      for (const y of h > 4.2 ? [1.5, h * 0.75] : [1.5]) for (const u of [-w * 0.31, w * 0.31]) { if (y < 2 && Math.abs(u - p) < 1.1) continue; for (const k of [-1, 1]) { B(q, [u + k * 0.45, y, f + 0.12], [0.13, 1.3, 0.24]); B(q, [u, y + k * 0.62, f + 0.13], [1.03, 0.14, 0.26]); } } // mostre sporgenti: il vetro resta in fondo
      for (const k of [-1, 1]) B(q, [p + k * 0.62, 1.2, f + 0.12], [0.16, 2.4, 0.24]); B(q, [p, 2.4, f + 0.13], [1.46, 0.18, 0.28]);
    });
  }
  { const prima = casa; casa = function (L, ...r) { prima(L, ...r); if (!vero(L)) casaLeggera(L, ...r); }; }
  { const prima = esterni; esterni = function (LC, LG) { prima(LC, LG); corti(LC); giardini(LG); }; }
  // l'ala a ovest sta sopra la Piazza d'Armi: si mostra solo a chi e' nel villaggio
  { const prima = passoFuori; passoFuori = function () { prima(); const q = FUORI.gruppi.borgo; if (q && q.ovest) q.ovest.visible = G.x > 119 && !(stanzaOra && stanzaOra.segreta); /* il muro di fuori non chiude l'uscita del cunicolo */ }; const s = REGGIA.segreto; REGGIA.segreto = G1 => { if (G1.nome !== 'borgo') s.call(REGGIA, G1); }; }
  return { TESTATE, sfondo, palazzo, locanda, camino, lucarna, spigolo };
})();
