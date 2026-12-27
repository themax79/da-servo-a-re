// ARMI: la Piazza d'Armi larga, davanti alle scuderie, e i due viali obliqui che partono a ventaglio come nella pianta del 1746 (verso Saint-Cloud e verso Sceaux).
// I due viali si guardano soltanto: una sbarra li chiude. Va caricato dopo viale.js e profili.js; la parte stretta della piazza, al cancello, resta in mondo.js.
const PIAZZA = {
  X: 119, Z: 34.2, W: 11.6, // dove sta il lato delle scuderie; il centro e la larghezza delle due aperture
  RAMI: [{ m: -1, a: 0.56 }, { m: 1, a: 0.72 }], LUNGO: 150, // verso e pendenza di ogni viale
  punto(q, s, d) { const c = Math.cos(q.a), n = Math.sin(q.a) * q.m; return [this.X + c * s - n * d, this.Z * q.m + n * s + c * d]; }, // s lungo il viale, d di lato
  suViale(x, z, largo = 8) { return this.RAMI.some(q => { const X = x - this.X, Y = z - this.Z * q.m, c = Math.cos(q.a), n = Math.sin(q.a) * q.m, s = X * c + Y * n; return s > -4 && s < this.LUNGO + 6 && Math.abs(Y * c - X * n) < largo; }); },
  viali(L) { const s = seme; seme = 7; this.disegnaViali(L); seme = s; for (let i = 0; i < 68; i++) rnd(3); }, // disegnati nella piazza e nel viale: identici
  disegnaViali(L) { // ghiaia, erba ai lati e doppia fila di olmi, fino all'orizzonte
    for (const q of this.RAMI) {
      const P = (s, d, y) => { const p = this.punto(q, s, d); return [p[0], y, p[1]]; }, nastro = (mat, s0, s1, d0, d1, y, uv, col) => L.quad(mat, P(s0, d1, y), P(s1, d1, y), P(s1, d0, y), P(s0, d0, y), uv, col), t = PASSO.ghiaia;
      nastro('ghiaia', -9, this.LUNGO, -4, 4, -0.02, [0, 0, (this.LUNGO + 9) / t, 8 / t]);
      for (let i = 0; i < 17; i++) for (const k of [-1, 1]) { const p = this.punto(q, 9 + i * 8.2, k * 5.4); albero(L, p[0], p[1], 1.1 + 0.2 * caso2(i, k + 5), i > 1); }
    }
  },
  pilastro(L, x, z) { ost(x, z, 1, 1); const B = (c, y, a, h) => L.add('tinta', 'box', c, [x, y, z], [a, h, a]); B(0xcfc2a2, 2.75, 0.9, 5.5); B(0xb5a78a, 0.3, 1.06, 0.6); B(0xd8ccb0, 5.58, 1.16, 0.22); L.add('tinta', 'palla', 0xcfc2a2, [x, 6.05, z], [0.4, 0.4, 0.4]); },
  sbarra(L, x, z, w) { // cancelletto basso di ferro, con i montanti grossi: da lontano resta intero
    const F = 0x2b2a2c; for (const y of [0.42, 1.02]) L.add('tinta', 'box', F, [x, y, z], [0.09, 0.09, w]); const n = 6; for (let i = 0; i <= n; i++) L.add('tinta', 'box', F, [x, 0.6, z - w / 2 + w * i / n], [0.12, 1.2, 0.12]); for (let i = 0; i <= n; i += 2) L.add('oro', 'palla', OROC, [x, 1.28, z - w / 2 + w * i / n], [0.09, 0.11, 0.09]);
  },
  // Il fondale: quello che dalla piazza si intravede verso levante quando il viale vero e' spento. Appena il viale si accende il fondale sparisce, altrimenti coprirebbe la porta del villaggio.
  olmo(L, i, z, lontano) { albero(L, 124.5 + i * 7, z + 0.3 * caso2(i, z) - 0.15, 1.05 + 0.2 * caso2(z, i), lontano); }, // gli stessi olmi nel viale e nel fondale
  fondale(F, campo) {
    campo(this.X, 330, -28, 28, 0x7f8f4a, -0.16, F); const B = (c, p, s) => F.add('tinta', 'box', c, p, s); B(0xcfc2a2, [150.5, 0.5, 27.9], [63, 1, 0.36]); B(0xd8ccb0, [150.5, 1.05, 27.9], [63, 0.12, 0.5]); B(0xb5a78a, [182, 2.5, 40], [0.5, 5, 52]);
    for (let i = 0; i < 8; i++) for (const z of [16, 26]) this.olmo(F, i, z, true);
  },
  monta(L, G1) { // G1: la versione ricca; senza, quella leggera
    if (!G1) { this.semplice = L.fondale.gruppo(); return this.semplice; }
    const F = L.fondale; for (const k of Object.keys(F.m)) materiaFuori(G1, k); const g = this.ricco = F.gruppo(G1.serie), m = new THREE.InstancedMesh(FUORI.chiome[2], MAT[G1.serie + 'chioma'], F.alberi.length); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); DISSOLVI.prepara(m); F.alberi.forEach(a => posaAlbero(m, { ...a, giro: giroAlbero(a) })); DISSOLVI.chiudi(m); m.instanceMatrix.needsUpdate = true; g.add(m); G1.bella.add(g);
  },
  passo(vis) { const si = !vis.has('borgo'); if (this.ricco) this.ricco.visible = si; if (this.semplice) this.semplice.visible = si && !(GRAFICA.bella && this.ricco); },
  disegna(L) { // nel gruppo delle corti
    const { X, Z, W } = this, F = VIALE.finta, A1 = STANZE.armi, porta = id => A1.porte.filter(p => p.b === id || p.a === id), z0 = Z - W / 2, z1 = Z + W / 2;
    // la facciata della Grande Scuderia, con i suoi fianchi
    const R = { ...A1, id: 'piazza', z0: -14, z1: 14, porte: porta('scuderia'), bordi: { ...A1.bordi, e: 'mattoni' } }, l = lato(R, 'e');
    if (L.reggia) REGGIA.parete(L, R, 'e', l); else { parete(L, R, 'e'); const D = (h, d) => [d, h, l.len]; L.add('tinta', 'box', 0xf4ead0, pt(l, 14, 14.9, 0.2), D(0.5, 0.7)); L.add('tinta', 'box', 0xf4ead0, pt(l, 14, 10.6, 0.1), D(0.3, 0.4)); L.quad('tinta', pt(l, 0, 15.1, 0.2), pt(l, 28, 15.1, 0.2), pt(l, 25, 19, -3), pt(l, 3, 19, -3), undefined, 0x56677c); }
    PROFILI.palazzo(L, { ox: X, oz: 13.96, dx: 1, dz: 0, nx: 0, nz: 1, len: 28 }, 7, 5); PROFILI.palazzo(L, { ox: X + 28, oz: -13.96, dx: -1, dz: 0, nx: 0, nz: -1, len: 28 }, 7, 5); parete(L, F(X, X + 28, -23, -14), 's');
    // il muro con la porta del Viale di Parigi e quelli accanto alle due aperture
    parete(L, { ...F(X - 9, X, 14, z0), porte: porta('viale') }, 'e'); parete(L, F(X - 9, X, -z0, -14), 'e'); for (const m of [-1, 1]) parete(L, m < 0 ? F(X - 9, X, -42, -z1) : F(X - 9, X, z1, 42), 'e');
    for (const [a, b] of [[14, z0], [-z0, -14], [-42, -z1], [z1, 42]]) { L.add('tinta', 'box', 0xc9b697, [X, 5.03, (a + b) / 2], [0.56, 0.14, b - a]); L.add('tinta', 'box', 0xd8ccb0, [X, 5.14, (a + b) / 2], [0.42, 0.1, b - a]); }
    for (const m of [-1, 1]) { for (const z of [z0, z1]) this.pilastro(L, X - 0.4, m * z); this.sbarra(L, X - 0.4, m * Z, W - 0.9); }
    for (const k of [-1, 1]) this.pilastro(L, X - 0.4, 20 + k * 2.85);
    // l'ala dei servizi a sud, vista da nord e da levante
    parete(L, F(92, 101, 26, 44), 'o'); parete(L, F(74, 92, 17, 26), 's'); PROFILI.palazzo(L, { ox: 91.98, oz: 44, dx: 0, dz: -1, nx: 1, nz: 0, len: 18 }, 5, 3); PROFILI.palazzo(L, { ox: 91.98, oz: 25.98, dx: -1, dz: 0, nx: 0, nz: -1, len: 17.98 }, 5, 3);
    // a nord la siepe gira l'angolo, con gli alberi dietro
    L.add('foglie', 'box', 0, [91.4, 2.4, -34.7], [1.4, 4.8, 16]); for (let i = 0; i < 4; i++) L.add('foglieTinte', 'sfera', [0xffffff, 0xdfe8c0, 0xb8d0a8][i % 3], [88 - (i % 2) * 2, 7 + i % 3 * 0.7, -39 + i * 3.6], [2.9, 3.6, 2.9]);
    for (const m of [-1, 1]) for (let i = 0; i < 4; i++) albero(L, 96 + i * 5.6, m * 38.4, 1.1 + 0.05 * i);
    // fuori: erba e campi, poi i viali
    const campo = (x0, x1, a, b, col, y, Q = L) => Q.quad('tinta', [x0, y, b], [x1, y, b], [x1, y, a], [x0, y, a], undefined, col); for (const m of [-1, 1]) { const o = (a, b) => (m < 0 ? [-b, -a] : [a, b]); campo(X, 330, ...o(28, 190), 0x7f8f4a, -0.16); for (const [x0, x1, a, b, c] of [[122, 134, 52, 82, 0xb99a4a], [150, 172, 34, 50, 0xc2a552], [138, 156, 78, 120, 0x8b7048], [184, 214, 86, 100, 0xb99a4a], [170, 200, 118, 150, 0xc2a552]]) if (m < 0 || x1 < 135 || a > 80) campo(x0, x1, ...o(a, b), c, -0.1); }
    { const s = seme; this.fondale(L.fondale = L.reggia ? new LottoFuori() : new Lotto(), campo); seme = s; for (let i = 0; i < 15; i++) rnd(3); }
    this.viali(L);
  }
};
