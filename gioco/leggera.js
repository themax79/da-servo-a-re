// LEGGERA: la reggia nella grafica Leggera ha la stessa forma di quella Bella. Le misure sono le stesse, perche' la disegnano le stesse funzioni di reggia.js, giardino.js e profili.js:
// cambia solo il lotto, che e' "povero": poche facce, una tinta sola al posto di marmi e pietre, finestre dipinte sul muro con la mostra che sporge, statue e fregi appena abbozzati.
// Va caricato dopo finestre.js.
class LottoPovero extends LottoFine {
  constructor() { super(); this.fine = false; this.povero = true; this.q = 0.5; }
  altro() { return new LottoPovero(); }
  _b(mat) { return super._b(LottoPovero.TINTE.has(mat) ? 'tinta' : mat); }
  inclina() {}
  stendi() {}
  griglia(mat, nu, nv, ...r) { return Lotto.prototype.griglia.call(this, mat, nu > 5 ? Math.max(6, Math.round(nu / 2)) : nu, nv > 3 ? Math.max(3, Math.round(nv * 0.4)) : nv, ...r); }
  pezzo(mat, ...r) { return Lotto.prototype.griglia.call(this, mat, ...r); } // con le facce che si chiedono, senza sconti
  add(mat, geo, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) { if (geo === 'sfera') geo = 'palla'; else if (geo === 'cil' && Math.max(s[0], s[2]) < 0.4) geo = 'asta'; this.forma(this._b(mat), unita(PR[geo]), mat === 'vetroF' ? 0x33465c : col, p, s, r); return this; }
  gruppo() { return Lotto.prototype.gruppo.call(this); }
}
LottoPovero.TINTE = new Set(['pietraT', 'marmoT', 'intonacoT', 'legnoT', 'ardesia', 'vetroF', 'statua']);

// ---- le facciate dipinte: lo stesso disegno della Bella a meta' misura, con le finestre dentro ----
{
  const finestre = (g, tipo) => { // al posto degli scuri chiusi: vetro, telaio e l'ombra del vano
    let n = 0; const P = INFISSI.PIANI[tipo]; return (R, x, y, W, H2) => { const i = P[n++][1], t = INFISSI.TIPI[i], M = 128, h = g.canvas.height / (tela.scala || 1); g.save(); g.translate((x + W / 2) * M, h - y * M); g.scale(M * W / t.w, -M * H2 / t.h); INFISSI.uno(g, t, i, 'colore'); const k = g.createLinearGradient(0, t.h, 0, t.h - 0.7); k.addColorStop(0, 'rgba(24,18,10,.6)'); k.addColorStop(1, 'rgba(24,18,10,0)'); g.fillStyle = k; g.fillRect(-t.w / 2, t.h - 0.7, t.w, 0.7); g.fillStyle = 'rgba(24,18,10,.3)'; g.fillRect(-t.w / 2, 0, 0.1, t.h); g.restore(); };
  };
  const dipinta = (tipo, H, f, tiri) => () => { const scuri = REGGIA.scuri, t = telaFine(0.5, () => tela(512, Math.round(H * 128), g => { REGGIA.scuri = finestre(g, tipo); try { f(g); } finally { REGGIA.scuri = scuri; } })); for (let i = 0; i < tiri; i++) rnd(); return t; }; // i tiri di dado di prima: il resto del mondo resta dov'era
  RICETTE.mattoni = dipinta('mattoni', REGGIA.H, g => REGGIA.dipingi(g, false, 'colore'), 2904); RICETTE.pietra = dipinta('pietra', GIARDINO.H, g => GIARDINO.dipingi(g, 'colore'), 30); RICETTE.centro = dipinta('centro', REGGIA.HC, g => REGGIA.dipingi(g, true, 'colore'), 0);
  { const prima = RICETTE.corteMarmo; RICETTE.corteMarmo = () => { prima(); return telaFine(1, () => tela(512, 512, (g, w) => { // i rombi concentrici della Corte di Marmo, come nella Bella
    const c = w / 2, p = w / 8, R = r => { g.moveTo(c + r, c); g.lineTo(c, c + r); g.lineTo(c - r, c); g.lineTo(c, c - r); g.closePath(); }; g.fillStyle = '#e4e0d6'; g.fillRect(0, 0, w, w); g.fillStyle = '#3b3d42'; g.beginPath(); for (const k of [6, 4, 2, 0]) { R((k + 1) * p); if (k) R(k * p); } g.fill('evenodd'); g.strokeStyle = 'rgba(30,26,20,.4)'; for (let i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(i * p, 0); g.lineTo(i * p + w, w); g.moveTo(i * p + w, 0); g.lineTo(i * p, w); g.stroke(); } rumore(g, w, w, 1500, ['#fff', '#6a6458'], 0.12, 6); })); }; }
  let T = null; const traforo = k => () => { if (!T) { T = {}; telaFine(0.5, () => REGGIA.trafori(T)); } return T[k]; }; for (const k of ['ringhiera', 'balaustra', 'cresta', 'orologio']) RICETTE[k] = traforo(k); for (const k of ['centro', 'ringhiera', 'balaustra', 'cresta', 'orologio']) if (!NOMI_TRAME.includes(k)) NOMI_TRAME.push(k);
  const prima = preparaMateriali; preparaMateriali = function () { prima(); for (const k of ['ringhiera', 'balaustra', 'cresta']) MAT[k] = new THREE.MeshLambertMaterial({ map: TRAMA[k], alphaToCoverage: true, alphaTest: 0.45, side: THREE.DoubleSide, emissive: k === 'cresta' ? 0x2a1a02 : 0 }); MAT.tintaP = MAT.tinta; MAT.oroP = MAT.oro; };
}

const LEGGERA = {
  gruppi: {},
  // la mostra di pietra attorno a ogni finestra e il davanzale: cosi' il vetro dipinto resta in fondo. Dove passa una porta il muro si richiude attorno
  mostre(L, l, mat, a, b, y0, y1, d, buchi, U) {
    const W = L.ovest && (l.nx === -1 || (l.ox === -4 && l.nx === 1)) ? L.ovest : L, C = 0xefdfb6, { F, via } = INFISSI.vani(l, mat, a, b, y0, y1, d, buchi, U);
    for (const f of F) {
      const w = f.hw + 0.08, P = (x, y, z) => pt(l, f.u + x, f.y + y, z), A = (p, q) => INFISSI.asta(W, 'tinta', C, P, p, q, 0.09, d, d + 0.14), dr = f.arco ? f.h - f.hw : f.h + 0.09;
      A([w, 0], [w, dr]); A([-w, dr], [-w, 0]); if (f.arco) { const n = 6, q = i => [Math.cos(Math.PI * i / n) * w, dr + Math.sin(Math.PI * i / n) * w]; for (let i = 0; i < n; i++) A(q(i), q(i + 1)); } else A([w, dr], [-w, dr]);
      if (f.sill) REGGIA.scatola(W, l, 'tinta', 0xf2e4c0, f.u, f.y - 0.07, d + 0.12, 2 * f.hw + 0.6, 0.14, 0.24);
    }
    for (const v of via) { // la finestra dipinta che la porta taglia a meta' si copre con la pietra; attorno ai passaggi segreti no, o si vedrebbero
      const B = v.buco; if (B.seg) continue; const x0 = Math.max(a, v.u - v.hw - 0.26), x1 = Math.min(b, v.u + v.hw + 0.26), p0 = B.u - B.w / 2, p1 = B.u + B.w / 2, su = v.y + v.h + 0.28, z = d + 0.012, q = (u0, u1, h0, h1) => { if (u1 - u0 > 0.01 && h1 - h0 > 0.01) L.quad('tinta', pt(l, u0, h0, z), pt(l, u1, h0, z), pt(l, u1, h1, z), pt(l, u0, h1, z), undefined, 0xd9c493); };
      q(x0, Math.min(x1, p0), v.y, su); q(Math.max(x0, p1), x1, v.y, su); q(Math.max(x0, p0), Math.min(x1, p1), B.h, su);
    }
  },
  // il pannello di un passaggio segreto copia il pezzo di facciata che nasconde: stesse formule di REGGIA.segreto
  pannello(r, l, u, w, h) { const pietra = r.id === 'gS', m = u < l.len / 2 ? 5 : l.len - 5, U = pietra ? q => q / l.len * 13 : q => (q - m) / 4 + 0.5; return [U(u - w / 2), 0, U(u + w / 2), h / (pietra ? GIARDINO.H : REGGIA.H)]; },
  tornio(L, col, P, n, p) { L.pezzo('tinta', n, P.length - 1, (u, v) => { const [r, y] = P[Math.round(v * (P.length - 1))], a = u * 6.28318; return [p[0] + Math.sin(a) * r, p[1] + y, p[2] + Math.cos(a) * r]; }, col, true); },
  busto(L, l, u, y, d = 0) { const c = 0xe2d3b0, b = 0xeae2d0; L.qui(...pt(l, u, y - 0.2, d), rotLato(l), () => { const n0 = L._b('tinta').p.length / 3; L.add('tinta', 'box', c, [0, -0.05, 0.22], [0.56, 0.12, 0.44]); L.add('tinta', 'ott', c, [0, -0.3, 0.06], [0.22, 0.66, 0.3]); this.tornio(L, b, [[0.1, 0], [0.29, 0.34], [0.09, 0.5], [0.15, 0.7], [0.13, 0.86], [0.01, 0.96]], 6, [0, 0, 0.23]); SCULTURE.patina(L._b('tinta'), n0, 0.9); }); },
  vaso(L, p) { const n0 = L._b('tinta').p.length / 3; this.tornio(L, REGGIA.VASO, [[0.2, 0], [0.09, 0.14], [0.24, 0.32], [0.31, 0.55], [0.2, 0.8], [0.25, 0.88], [0.01, 1.34]], 6, p); SCULTURE.patina(L._b('tinta'), n0, 0.9); },
  trofeo(L, p, ry) { const c = REGGIA.VASO, n0 = L._b('tinta').p.length / 3; L.qui(...p, ry, () => { this.tornio(L, c, [[0.25, 0], [0.19, 0.24], [0.27, 0.58], [0.1, 0.74], [0.16, 0.88], [0.01, 1.12]], 6, [0, 0, 0]); for (const s of [-1, 1]) { L.add('tinta', 'box', c, [s * 0.36, 0.66, -0.11], [0.035, 1.24, 0.035], [0, 0, -s * 0.43]); L.add('tinta', 'ott', c, [s * 0.65, 1.29, -0.12], [0.04, 0.1, 0.03]); L.add('tinta', 'box', c, [s * 0.62, 0.72, -0.1], [0.36, 0.5, 0.04], [0, 0, -s * 0.5]); } }); SCULTURE.patina(L._b('tinta'), n0, 1); },
  abbaino(L, l, u, y, d, k = 1) {
    L.qui(...pt(l, u, y, d), rotLato(l), () => {
      const c = OROC, anello = [[0.7, 0.88, 0], [0.54, 0.72, 0.17], [0.42, 0.59, 0.05]]; L.add('ardesia', 'box', REGGIA.ARD, [0, 0, -0.75 * k], [1.24 * k, 1.5 * k, 1.5 * k]); L.pezzo('oro', 10, 2, (a, v) => { const g = -a * 6.28318, [x, z, h] = anello[Math.round(v * 2)]; return [Math.sin(g) * x * k, Math.cos(g) * z * k, h]; }, c, true); L.pezzo('tinta', 10, 1, (a, v) => { const g = -a * 6.28318; return [Math.sin(g) * 0.44 * k * (1 - v), Math.cos(g) * 0.61 * k * (1 - v), 0.06]; }, 0x33465c, true);
      L.add('oro', 'box', c, [0, 0, 0.09], [0.045 * k, 1.2 * k, 0.03]); L.add('oro', 'box', c, [0, 0, 0.09], [0.86 * k, 0.045 * k, 0.03]); for (const s of [-1, 1]) L.add('oro', 'ott', c, [s * 0.58 * k, -0.7 * k, 0.03], [0.32 * k, 0.32 * k, 0.09], [0, 0, s * 0.5]); L.add('oro', 'ott', c, [0, 1.04 * k, 0.05], [0.24 * k, 0.26 * k, 0.09]); L.add('oro', 'ott', c, [0, -1.02 * k, 0.03], [0.2 * k, 0.34 * k, 0.08]);
    });
  },
  // la cornice del quadrante, Ercole e Marte seduti ai lati e i due stemmi in fondo
  orologio(L) {
    const c = 0xe0d4b6, m = 'tinta', n0 = L._b(m).p.length / 3, tubo = (P, r, k = 6) => tuboL(L, m, P, r, c, 8, k * 2); L.add(m, 'cil', c, [0, 1.5, -0.05], [1.44, 0.5, 1.56], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; L.add(m, 'ott', c, [Math.sin(a) * 1.5, 1.5 + Math.cos(a) * 1.48, 0.14], [0.22, 0.42, 0.14], [0, 0, -a]); } L.add(m, 'palla', c, [0, 2.88, 0.34], [0.3, 0.32, 0.24]); L.add(m, 'palla', c, [0, 0.12, 0.3], [1.25, 0.16, 0.16]);
    for (const k of [-1, 1]) {
      const P = (x, y, z) => [k * (3.15 + x * 2.05), 0.8 + y * 2.05, 0.3 + z * 2.05], palla = (q, r) => L.add(m, 'palla', c, P(...q), r.map(x => x * 2.05)); L.add(m, 'palla', c, [k * 1.42, 0.5, 0.2], [0.4, 0.42, 0.2]); L.add(m, 'palla', c, [k * 1.12, 2.6, 0.16], [0.32, 0.32, 0.18]);
      tubo([P(0.02, -0.06, 0), P(-0.07, 0.22, 0.02), P(-0.17, 0.38, 0.02), P(-0.23, 0.5, 0.03)], v => 0.33 + 0.08 * Math.sin(v * 2.2)); palla([-0.24, 0.66, 0.05], [0.085, 0.115, 0.1]); // busto e testa
      tubo([P(-0.04, 0, 0.05), P(0.33, 0.23, 0.15), P(0.41, 0.03, 0.15), P(0.47, -0.19, 0.14)], v => 0.17 - 0.06 * v, 5); tubo([P(0.07, 0, 0), P(0.48, 0.06, 0.1), P(0.9, -0.12, 0.09), P(1.02, -0.12, 0.14)], v => 0.17 - 0.07 * v, 5); // gambe
      tubo([P(-0.38, 0.42, 0.03), P(-0.64, 0.42, 0.12), P(-0.79, 0.63, 0.08)], v => 0.11 - 0.03 * v, 4); tubo([P(-0.02, 0.45, 0.04), P(0.16, 0.25, 0.14), P(0.27, 0.42, 0.22)], v => 0.11 - 0.03 * v, 4); palla([0.02, -0.02, 0.1], [0.24, 0.12, 0.13]); // braccia e panno
      if (k > 0) L.add(m, 'box', c, P(0.305, 0.4, 0.21), [0.06, 2.5, 0.06]); else tubo([P(0.2, 0.3, 0.25), P(0.42, 0.78, 0.22), P(0.47, 0.88, 0.21)], v => 0.05 + 0.08 * v, 4);
      L.pezzo(m, 8, 3, (u, v) => { u = k > 0 ? u : 1 - u; const x = 1.3 + 4.75 * u, a = v * 1.94, h = 0.86 - 0.72 * liscia(0.25, 0.95, u), r = 1 + 0.12 * Math.sin(x * 4.3 + v * 4); return [k * x, 0.02 + h * Math.sin(Math.min(a, 1.6)) * r, 0.02 + 0.56 * Math.cos(a) * r]; }, c); // la roccia
      L.add(m, 'palla', c, [k * 4.72, 0.62, 0.5], [0.42, 0.48, 0.12]); for (const [x, y, e] of [[5.3, 0.95, 0.75], [4.55, 1.2, 0.42]]) L.add(m, 'box', c, [k * x, y, -0.05], [0.07, 1.7, 0.07], [0, 0, -k * e]); L.add(m, 'box', c, [k * 5.35, 0.95, 0], [0.7, 0.6, 0.08], [0, 0, -k * 0.6]);
      const X = k * 6.42; L.add(m, 'box', c, [X, 0.08, 0], [1.15, 0.2, 0.66]); L.add(m, 'cil', c, [X, 0.86, 0.05], [0.52, 0.26, 0.68], [Math.PI / 2, 0, 0]); L.add(m, 'palla', c, [X, 1.68, 0.02], [0.24, 0.24, 0.2]); L.add('oro', 'ott', OROC, [X, 0.92, 0.2], [0.16, 0.26, 0.06]);
    }
    SCULTURE.patina(L._b(m), n0, 0.5);
  },
  capitello(L, l, u, y, d, r) { const c = 0xf0e2bd, S1 = REGGIA.scatola; S1(L, l, 'tinta', c, u, y + 0.3, d, r * 2.7, 0.1, r * 2.7); S1(L, l, 'tinta', c, u, y + 0.14, d, r * 2.9, 0.2, r * 2.1); },
  mascherone(L, l, u, y, d) { L.qui(...pt(l, u, y, d), rotLato(l), () => { const n0 = L._b('tinta').p.length / 3; L.add('tinta', 'box', 0xeadbb4, [0, 0.02, 0.04], [0.36, 0.62, 0.14]); L.add('tinta', 'palla', 0xeadbb4, [0, 0.02, 0.1], [0.19, 0.27, 0.15]); SCULTURE.patina(L._b('tinta'), n0, 1.1); }); },
  statua(L, { p, ry }) { // in piedi, con la veste e un braccio alzato
    const c = 0xeadfc6, n = Math.abs(Math.round(p[2])) % 3, s = n % 2 ? -1 : 1, n0 = L._b('tinta').p.length / 3; L.qui(p[0], p[1] + 0.09, p[2], ry + 0.2 * s, () => { L.add('tinta', 'box', c, [0, -0.04, 0], [0.8, 0.1, 0.72]); this.tornio(L, c, [[0.36, 0], [0.3, 0.5], [0.25, 1.05], [0.2, 1.36], [0.27, 1.72], [0.1, 1.95], [0.08, 2.06]], 7, [0, 0, 0]); L.add('tinta', 'palla', c, [0, 2.22, 0.02], [0.13, 0.18, 0.15]); const su = [2.2, 1.2, 1.35][n]; L.add('tinta', 'ott', c, [s * 0.36, (1.75 + su) / 2, 0.06], [0.13, Math.abs(su - 1.75) / 2 + 0.22, 0.12], [0, 0, su > 1.75 ? -s * 0.6 : s * 0.5]); L.add('tinta', 'ott', c, [-s * 0.3, 1.5, 0.08], [0.12, 0.36, 0.12], [0, 0, -s * 0.35]); }); SCULTURE.patina(L._b('tinta'), n0, 1);
  },
  rana(L, x, y, z, ry) { L.qui(x, y, z, ry, () => { const o = OROC, p = (g, q, s, r) => L.add('oro', g, o, q, s, r); p('palla', [0, 0.2, -0.04], [0.2, 0.16, 0.3], [-0.45, 0, 0]); p('palla', [0, 0.34, 0.2], [0.15, 0.1, 0.17]); for (const k of [-1, 1]) { p('ott', [k * 0.08, 0.44, 0.18], [0.05, 0.05, 0.05]); p('ott', [k * 0.24, 0.12, -0.12], [0.1, 0.13, 0.24], [0, k * 0.5, 0]); p('ott', [k * 0.17, 0.1, 0.2], [0.05, 0.15, 0.06]); } }); },
  // il lotto povero entra in quello di sempre: stessi materiali, qualche disegno in piu'
  unisci(L) { const P = L.povera; for (const k in P.m) L.m[L.m[k] ? k + 'P' : k] = P.m[k]; P.m = {}; for (const [k, Q] of [['ovest', P.ovest], ['centro', P.centro]]) if (Q) { const g = Q.gruppo(); g.visible = false; scena.add(g); (this.gruppi[L.nome] = this.gruppi[L.nome] || {})[k] = g; } L.povera = null; },
  passo() { // quello che sta davanti alle finestre delle stanze si vede solo da fuori
    const b = GRAFICA.bella && FUORI.fatti, { corti: C, giardini: D, borgo: B } = this.gruppi, sopra = !!stanzaOra && stanzaOra.id === 'balcone', V1 = !b && GRUPPI.corti.visible; if (C) { C.ovest.visible = V1 && (G.x > -4 || sopra); C.centro.visible = V1 && G.x > -4 && !sopra; } if (D) D.ovest.visible = !b && GRUPPI.giardini.visible && G.x < -25.8; if (B) B.ovest.visible = !b && GRUPPI.borgo.visible && G.x > 119 && !(stanzaOra && stanzaOra.segreta);
  }
};
{ // le stesse chiamate, il pezzo giusto per ogni lotto
  const scambia = (dove, nome, k) => { const prima = dove[nome]; dove[nome] = function (L, ...r) { return L.povero ? LEGGERA[k](L, ...r) : prima.call(this, L, ...r); }; };
  scambia(SCULTURE, 'busto', 'bustoBasso'); LEGGERA.bustoBasso = (L, l, u, y, d) => LEGGERA.busto(L, l, u, y + 0.2, d); scambia(SCULTURE, 'vaso', 'vaso'); scambia(REGGIA, 'trofeo', 'trofeo'); scambia(REGGIA, 'abbaino', 'abbaino'); scambia(SCULTURE, 'orologio', 'orologio'); scambia(GIARDINO, 'capitello', 'capitello'); scambia(GIARDINO, 'mascherone', 'mascherone');
  { const prima = esterni; esterni = function (LC, LG) { const si = !(LC instanceof LottoFuori); if (si) { LC.povera = new LottoPovero(); LC.nome = 'corti'; LG.povera = new LottoPovero(); LG.nome = 'giardini'; } prima(LC, LG); if (si) { LEGGERA.unisci(LC); LEGGERA.unisci(LG); } }; }
  { const prima = PROFILI.sfondo; PROFILI.sfondo = function (L) { const si = !(L instanceof LottoFuori); if (si) { L.povera = new LottoPovero(); L.nome = 'borgo'; } prima(L); if (si) LEGGERA.unisci(L); }; }
  { const prima = BALCONE.passo; BALCONE.passo = function () { prima.call(this); LEGGERA.passo(); }; }
}
