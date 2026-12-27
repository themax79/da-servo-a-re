// PRIGIONE: il carcere del villaggio. Una stanza di pietra con tre celle, il tavolo del carceriere e una finestrella con le sbarre.
// Va caricato dopo paese.js. Chi ci finisce nella storia non puo' uscire finche' la storia non apre la porta.
const PRIGIONE = {
  chiusa: () => !!(st && st.fatti.c7_8 && !st.fatti.c8_5), dentro: [219, 73.4],
  uni: { foto: { value: null }, uNotte: { value: 0 } },
  sbarre(L, x0, x1, z) { const F = 0x3a3836; for (const y of [0.12, 1.25, 2.5]) L.add('oro', 'box', F, [(x0 + x1) / 2, y, z], [x1 - x0, 0.055, 0.03]); const n = Math.round((x1 - x0) / 0.15); for (let i = 0; i <= n; i++) L.add('oro', 'asta', scuroHex(F, 0.85 + 0.3 * caso2(i, x0)), [x0 + (x1 - x0) * i / n, 1.3, z], [0.014, 2.6, 0.014]); },
  fianco(L, x) { const F = 0x3a3836; for (const y of [0.12, 1.25, 2.5]) L.add('oro', 'box', F, [x, y, 73.75], [0.03, 0.055, 4.4]); for (let i = 0; i <= 28; i++) L.add('oro', 'asta', F, [x, 1.3, 71.6 + i * 0.155], [0.014, 2.6, 0.014]); ost(x, 73.8, 0.12, 4.4); },
  giaciglio(L, x, z, ry) { L.qui(x, 0, z, ry, () => { const W = 0x6b4a2c; for (const k of [-1, 1]) L.add('tinta', 'box', W, [0, 0.2, k * 0.86], [0.8, 0.4, 0.07]); L.add('tinta', 'box', 0x7d5b3a, [0, 0.36, 0], [0.8, 0.05, 1.76]); SERVITU.tela(L, 10, 16, (u, v) => { const a = (u - 0.5) * 2; return [a * 0.4, 0.39 + 0.12 * Math.sqrt(Math.max(0, 1 - a * a * a * a)) + 0.012 * Math.sin(v * 17 + a * 5), (v - 0.5) * 1.72]; }, 0xbfae84); SERVITU.tela(L, 10, 12, (u, v) => { const a = (u - 0.5) * 2; return [a * 0.44, 0.42 + 0.13 * Math.sqrt(Math.max(0, 1 - a * a * a * a)) + 0.02 * Math.sin(v * 9 + a * 3) - 0.1 * Math.max(0, Math.abs(a) - 0.9), 0.05 + v * 0.8]; }, 0x6a6660); }); ost(x, z, Math.abs(Math.sin(ry)) > 0.5 ? 1.8 : 0.85, Math.abs(Math.sin(ry)) > 0.5 ? 0.85 : 1.8); },
  arreda(L) {
    const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), W = 0x6b4a2c;
    // tre celle in fondo: quella di mezzo ha il cancello aperto
    this.sbarre(L, 212.15, 216.6, 71.6); this.sbarre(L, 216.6, 218.1, 71.6); this.sbarre(L, 219.5, 221.4, 71.6); this.sbarre(L, 221.4, 225.85, 71.6); this.fianco(L, 216.6); this.fianco(L, 221.4);
    ost(215.1, 71.6, 6, 0.12); ost(222.7, 71.6, 6.4, 0.12); L.qui(219.5, 0, 71.6, 1.25, () => { const F = 0x3a3836; for (const y of [0.12, 1.25, 2.4]) L.add('oro', 'box', F, [0.68, y, 0], [1.36, 0.05, 0.028]); for (let i = 0; i <= 9; i++) L.add('oro', 'asta', F, [0.02 + i * 0.148, 1.26, 0], [0.013, 2.4, 0.013]); L.add('oro', 'box', 0x55565a, [1.24, 1.2, 0], [0.16, 0.22, 0.07]); });
    this.giaciglio(L, 212.75, 74.6, 0); this.giaciglio(L, 217.25, 74.7, 0); this.giaciglio(L, 225.2, 74.6, 0);
    for (const [x, z] of [[216, 75.4], [220.8, 75.4], [222, 75.4]]) { L.add('tinta', 'vasca', 0x7d5128, [x, 0, z], [0.17, 0.3, 0.17]); L.add('acqua', 'disco', 0, [x, 0.24, z], [0.15, 1, 0.15]); }
    // paglia sul pavimento
    const pag = [0xc9ac5a, 0xb0924a, 0xd8c078]; for (let i = 0; i < (L.fine ? 420 : 90); i++) { const c = i % 3, x = [214.4, 219, 223.6][c] + (caso2(i, 1) - 0.5) * 3.8, z = 73.9 + (caso2(i, 2) - 0.5) * 3.4; L.add('tinta', 'box', pag[(i * 7) % 3], [x, 0.008 + 0.012 * caso2(i, 3), z], [0.012, 0.008, 0.16 + 0.16 * caso2(i, 4)], [0, caso2(i, 5) * 6.28, 0]); }
    // segni sul muro: i giorni contati
    for (let g = 0; g < 9; g++) for (let i = 0; i < 5; i++) { const x = 218.2 + g * 0.27, y = 1.7 - Math.floor(g / 5) * 0.3 * 1; const X = x - (g > 4 ? 1.35 : 0); L.add('tinta', 'box', 0xe8e0cc, i < 4 ? [X + i * 0.035, y, 75.84] : [X + 0.05, y, 75.838], i < 4 ? [0.008, 0.16, 0.004] : [0.2, 0.008, 0.004], [0, 0, i < 4 ? 0.04 * (caso2(g, i) - 0.5) : 0.35]); }
    // il tavolo del carceriere: registro, scodella, chiavi, candela
    B(0x8f6b45, [214.6, 0.78, 68.2], [1.7, 0.07, 0.85]); for (const a of [-0.72, 0.72]) for (const b of [-0.32, 0.32]) B(W, [214.6 + a, 0.38, 68.2 + b], [0.08, 0.76, 0.08]); ost(214.6, 68.2, 1.7, 0.85);
    B(0x5a2a20, [214.4, 0.825, 68.25], [0.52, 0.02, 0.36]); B(0xf1e6c8, [214.4, 0.845, 68.25], [0.48, 0.026, 0.32]); L.add('oro', 'toro', 0x8a8478, [215.1, 0.825, 68.4], [0.07, 0.2, 0.07], [1.57, 0, 0]); for (let i = 0; i < 4; i++) L.add('oro', 'asta', 0x8a8478, [215.1 + Math.cos(i) * 0.13, 0.825, 68.4 + Math.sin(i) * 0.13], [0.006, 0.13, 0.006], [1.57, 0, -i]);
    SERVITU.applique(L, 212.15, 1.9, 69.6, Math.PI / 2); SERVITU.applique(L, 225.85, 1.9, 69.4, -Math.PI / 2); SERVITU.finestra(L, 216, [], 'prigione', 'vistaP'); const F = 0x2f2d2b; for (let i = 0; i < 5; i++) L.add('oro', 'asta', F, [215.7 + i * 0.15, 2.4, 66.12], [0.015, 0.86, 0.015]); for (const y of [2.2, 2.6]) L.add('oro', 'box', F, [216, y, 66.12], [0.72, 0.03, 0.03]);
    // panca, ceppi appesi, armadio dei sequestri
    B(0x7d5b3a, [223.7, 0.45, 66.5], [2.4, 0.07, 0.36]); for (const k of [-1, 1]) B(W, [223.7 + k * 1, 0.21, 66.5], [0.07, 0.42, 0.3]); ost(223.7, 66.5, 2.4, 0.4); B(0x5e4128, [225.45, 0.95, 68], [0.6, 1.9, 1.2]); for (const k of [-0.29, 0.29]) B(0x70502f, [225.13, 0.95, 68 + k], [0.04, 1.74, 0.54]); L.add('oro', 'box', 0x55565a, [225.09, 1, 68], [0.04, 0.14, 0.1]); ost(225.45, 68, 0.62, 1.2);
    for (const z of [70.4, 71]) { L.add('oro', 'palla', 0x3a3836, [212.18, 1.9, z], [0.03, 0.03, 0.03]); for (let i = 0; i < 6; i++) L.add('oro', 'toro', 0x4a4846, [212.2, 1.85 - i * 0.075, z], [0.026, 0.12, 0.034], [0, i % 2 ? 0 : 1.57, 0]); L.add('oro', 'toro', 0x4a4846, [212.2, 1.34, z], [0.07, 0.24, 0.07], [0, 1.57, 0]); }
    A.lampadarioPovero(L, 219, 2.55, 69, 'lanterna', 1);
  },
  fuori(L) { // sulla piazza: stipiti di pietra, inferriata, la scritta
    const B = (c, p, s) => L.add('tinta', 'box', c, p, s), Q = 0xb5a78a; for (const k of [-1, 1]) for (let i = 0; i < 7; i++) B(scuroHex(Q, 0.86 + 0.14 * (i % 2)), [220.5 + k * (1.12 + 0.05 * (i % 2)), 0.22 + i * 0.44, 65.84], [0.42 + 0.1 * (i % 2), 0.42, 0.2]); B(Q, [220.5, 3.14, 65.82], [2.9, 0.36, 0.26]); B(0xcfc2a2, [220.5, 3.38, 65.8], [3.1, 0.12, 0.34]);
    L.add('oro', 'toro', 0x3a3836, [219.05, 1.6, 65.76], [0.09, 0.24, 0.09], [1.57, 0, 0]); torcia(L, 222.2, 2.3, 65.7, 0); B(0x8f8676, [236.4, 0.06, 42.6], [0.95, 0.12, 0.6]); B(0xa39a88, [236.4, 0.13, 42.6], [0.86, 0.04, 0.52]); // la pietra di Marianne, accanto al grano, con il sole inciso
    L.add('oro', 'disco', OROC, [236.4, 0.153, 42.6], [0.09, 1, 0.09]); for (let i = 0; i < 16; i++) L.add('oro', 'box', OROC, [236.4 + Math.cos(i * 0.3927) * 0.15, 0.153, 42.6 + Math.sin(i * 0.3927) * 0.15], [0.07, 0.006, 0.012], [0, -i * 0.3927, 0]);
  }
};
MAT.vistaP = materiaVista(PRIGIONE.uni);
ARREDI.prigione = L => PRIGIONE.arreda(L);
SERVITU.LUMI.prigione = [219, 69.4, 215, 69.4];
{ const prima = SERVITU.fotoPiazza; SERVITU.fotoPiazza = function () { prima.call(SERVITU); SERVITU.fotografa('fotoP', PRIGIONE.uni, [219, 1.9, 60], ['borgo']); }; const passo = SERVITU.pezziSale; SERVITU.pezziSale = function () { PRIGIONE.uni.uNotte.value = buio; passo.call(SERVITU); }; }
