// VIALE: il Viale di Parigi, la strada alberata di sessantatre metri fra la Piazza d'Armi e il villaggio. A nord il fianco della Grande Scuderia, poi campi da una parte e dall'altra.
// Sta nello stesso gruppo del villaggio. Da caricare dopo campagna.js e profili.js.
const VIALE = {
  X0: 119, X1: 182, Z0: 14, Z1: 28, N1: 147, // N1: dove finisce la scuderia
  finta: (x0, x1, z0, z1) => ({ ...STANZE.viale, id: '_', porte: [], x0, x1, z0, z1, bordi: { n: 'conci', s: 'conci', o: 'conci', e: 'conci' } }), // una stanza che non c'e', per avere un muro liscio dove serve
  muretto(L, x0, x1, z) { // pietra bassa con la copertina, vista dai due lati
    const c = (x0 + x1) / 2, w = x1 - x0, B = (col, y, h, d) => L.add('tinta', 'box', col, [c, y, z], [w, h, d]); B(0xc9b697, 0.38, 0.76, 0.4); B(0xb5a78a, 0.06, 0.12, 0.5); B(0xd8ccb0, 0.82, 0.13, 0.54);
    for (let x = x0 + 0.4; x < x1; x += 7) { L.add('tinta', 'box', 0xcfc2a2, [x, 0.5, z], [0.62, 1, 0.62]); L.add('tinta', 'box', 0xd8ccb0, [x, 1.05, z], [0.74, 0.12, 0.74]); }
  },
  panca(L, x, z) { ost(x, z, 1.9, 0.6); L.add('tinta', 'box', 0xd8ccb0, [x, 0.46, z], [1.8, 0.11, 0.5]); for (const k of [-0.65, 0.65]) L.add('tinta', 'box', 0xb5a78a, [x + k, 0.2, z], [0.2, 0.42, 0.42]); },
  disegna(L) {
    const r = STANZE.viale, { X0, X1, Z0, Z1, N1 } = this, F = this.finta; pavimento(L, r); parete(L, r, 'o'); parete(L, r, 'e');
    parete(L, F(X0, N1, Z0, Z1), 'n'); parete(L, F(N1, N1 + 9, -14, Z0), 'o'); // la scuderia fin dove tocca terra
    parete(L, F(X1 - 9, X1, Z1, 40), 'e'); parete(L, F(X1 - 9, X1, 48, 66), 'e'); /* fra 40 e 48 c'e' l'uscita del cunicolo: quel pezzo lo mette profili.js */ parete(L, F(X1 - 9, X1, 4, Z0), 'e'); // il muro del paese visto da fuori
    this.muretto(L, N1, X1, Z0 + 0.1); this.muretto(L, X0, X1, Z1 - 0.1);
    // doppia fila di olmi, lontano dalle due porte
    for (let i = 0; i < 8; i++) for (const z of [16, 26]) { PIAZZA.olmo(L, i, z); rnd(); rnd(); }
    for (const x of [135, 149, 170]) this.panca(L, x, 26.4); for (const x of [156, 170]) this.panca(L, x, 15.6);
    // i pilastri della porta del villaggio
    for (const k of [-1, 1]) { const z = 20 + k * 2.85; ost(X1 - 0.45, z, 1, 1); L.add('tinta', 'box', 0xcfc2a2, [X1 - 0.4, 2.75, z], [0.9, 5.5, 0.9]); L.add('tinta', 'box', 0xb5a78a, [X1 - 0.4, 0.3, z], [1.06, 0.6, 1.06]); L.add('tinta', 'box', 0xd8ccb0, [X1 - 0.4, 5.58, z], [1.16, 0.22, 1.16]); L.add('tinta', 'palla', 0xcfc2a2, [X1 - 0.4, 6.05, z], [0.4, 0.4, 0.4]); }
    // campi oltre i muretti: strisce di terra, erba e grano fino all'orizzonte
    const striscia = (x0, x1, z0, z1, col) => L.quad('tinta', [x0, -0.06, z1], [x1, -0.06, z1], [x1, -0.06, z0], [x0, -0.06, z0], undefined, col);
    [[126, 139, 46, 64, 0xc2a552], [141, 153, 33, 64, 0x7f8f4a], [155, 167, 46, 64, 0xb99a4a], [169, 180, 33, 64, 0x8b7048]].forEach(q => striscia(...q)); [[149, 151, -30, 8, 0x8b7048], [152, 164, -30, 10, 0x7f8f4a], [167, 179, -30, 6, 0xc2a552]].forEach(q => striscia(...q));
    const lontano = (x, z, s) => { if (!PIAZZA.suViale(x, z)) albero(L, x, z, s, true); }; for (let i = 0; i < 9; i++) lontano(123 + i * 6.6, 69 + rnd(0, 7), rnd(1.2, 1.8)); for (let i = 0; i < 13; i++) lontano(152 + i * 7, -34 - rnd(0, 12), rnd(1.3, 2)); PIAZZA.viali(L);
  }
};
