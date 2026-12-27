// BORGO: il villaggio oltre la Piazza d'Armi, il mulino, la locanda e il cunicolo del grano.
let pale = null; // le pale del mulino, che girano
function casa(L, x, z, w, d, h, ry, col, tetto, opz = {}) {
  const g = Math.abs(Math.sin(ry)) > 0.5; ost(x, z, g ? d : w, g ? w : d);
  L.qui(x, 0, z, ry, () => {
    const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), trave = 0x5b3d24, f = d / 2, rh = opz.punta || d * 0.62, o = 0.35, g0 = h - rh * o / f + 0.04;
    B(col, [0, h / 2, 0], [w, h, d]); B(0xb5a78a, [0, 0.35, 0], [w + 0.12, 0.7, d + 0.12]);
    if (!opz.pietra) { for (const y of [h * 0.52, h - 0.1]) B(trave, [0, y, f], [w + 0.06, 0.2, 0.12]); for (let i = 0; i <= 4; i++) B(trave, [(i / 4 - 0.5) * (w - 0.15), h / 2 + 0.35, f], [0.18, h - 0.7, 0.12]); for (const k of [-1, 1]) B(trave, [k * w * 0.37, h * 0.76, f + 0.01], [0.14, h * 0.5, 0.1], [0, 0, k * 0.7]); }
    const p = opz.porta === undefined ? 0 : opz.porta; B(0x4a2f1a, [p, 1.15, f + 0.04], [1.15, 2.3, 0.1]); B(0x7d5128, [p, 1.1, f + 0.08], [0.95, 2.1, 0.08]); L.add('oro', 'palla', 0x55565a, [p + 0.33, 1.1, f + 0.15], [0.05, 0.05, 0.05]);
    for (const y of h > 4.2 ? [1.5, h * 0.75] : [1.5]) for (const q of [-w * 0.31, w * 0.31]) { if (y < 2 && Math.abs(q - p) < 1.1) continue; B(0xf0e8d4, [q, y, f + 0.05], [0.95, 1.15, 0.08]); B(0x33465c, [q, y, f + 0.09], [0.75, 0.95, 0.05]); B(0xf0e8d4, [q, y, f + 0.12], [0.06, 0.95, 0.04]); for (const k of [-1, 1]) B(opz.scuri || 0x5c7a6a, [q + k * 0.7, y, f + 0.08], [0.4, 1.15, 0.06]); if (y > 2) { B(0x8a5a2e, [q, y - 0.68, f + 0.22], [1, 0.2, 0.28]); for (let i = 0; i < 5; i++) L.add('tinta', 'palla', i % 2 ? 0xd43d51 : 0x5c8a45, [q - 0.4 + i * 0.2, y - 0.5, f + 0.24], [0.12, 0.12, 0.12]); } }
    L.quad('tinta', [-w / 2 - o, g0, f + o], [w / 2 + o, g0, f + o], [w / 2 + o, h + rh, 0], [-w / 2 - o, h + rh, 0], undefined, tetto); L.quad('tinta', [w / 2 + o, g0, -f - o], [-w / 2 - o, g0, -f - o], [-w / 2 - o, h + rh, 0], [w / 2 + o, h + rh, 0], undefined, tetto);
    L.quad('tinta', [w / 2, h, f], [w / 2, h, -f], [w / 2, h + rh - 0.1, 0], [w / 2, h + rh - 0.1, 0], undefined, col); L.quad('tinta', [-w / 2, h, -f], [-w / 2, h, f], [-w / 2, h + rh - 0.1, 0], [-w / 2, h + rh - 0.1, 0], undefined, col);
    B(0xa06a4c, [w * 0.28, h + rh * 0.8, -0.3], [0.6, 1.6, 0.6]); if (opz.insegna) { B(0x33312f, [p + 1, 3.1, f + 0.5], [0.05, 0.05, 1]); B(opz.insegna, [p + 1, 2.65, f + 0.65], [0.07, 0.7, 0.7]); }
  });
}
function bancarella(L, x, z, tenda, cose) {
  ost(x, z, 3, 1.5); const B = (c, p, s, r) => L.add('tinta', 'box', c, [x + p[0], p[1], z + p[2]], s, r); B(0x9c6b38, [0, 0.85, 0], [3, 0.1, 1.4]); for (const a of [-1.35, 1.35]) for (const b of [-0.6, 0.6]) B(LEGNO, [a, 1.2, b], [0.09, 2.4, 0.09]);
  for (let i = 0; i < 6; i++) B(i % 2 ? 0xf6eed8 : tenda, [-1.3 + i * 0.52, 2.5, 0.1], [0.52, 0.06, 2], [0.18, 0, 0]);
  for (let i = 0; i < 18; i++) L.add('tinta', 'sfera', cose[i % cose.length], [x - 1.25 + (i % 6) * 0.5, 1 + (i % 2) * 0.03, z - 0.4 + Math.floor(i / 6) * 0.4], [0.17, 0.13, 0.15]);
}
function tavolata(L, x, z, w = 4.6) { ost(x, z, w, 1); L.add('tinta', 'box', 0x9c6b38, [x, 0.78, z], [w, 0.09, 1]); for (const a of [-1, 1]) { L.add('tinta', 'box', LEGNO, [x + a * (w / 2 - 0.3), 0.38, z], [0.12, 0.76, 0.8]); ost(x, z + a * 0.95, w - 0.4, 0.3); L.add('tinta', 'box', 0x7d5128, [x, 0.42, z + a * 0.95], [w - 0.4, 0.07, 0.3]); for (const b of [-1, 1]) L.add('tinta', 'box', LEGNO, [x + b * (w / 2 - 0.6), 0.2, z + a * 0.95], [0.1, 0.4, 0.26]); } }
function barile(L, x, z) { A.botte(L, x, 0, z, 0.42); }

function borgo(L) {
  VIALE.disegna(L);
  const r = STANZE.villaggio; pavimento(L, r); for (const e of 'nsoe') parete(L, r, e);
  // oltre i muri: la reggia a ovest, le scuderie a nord, campi e alberi
  PROFILI.sfondo(L);
  piano(L, 'prato', 60, 410, 66, 300, -0.12, 9); piano(L, 'prato', 240, 410, -160, 66, -0.12, 9); piano(L, 'prato', 120, 240, -160, 14, -0.12, 9); piano(L, 'prato', 92, 182, 28, 66, -0.12, 9); piano(L, 'prato', 60, 92, 44, 66, -0.12, 9);
  for (let i = 0; i < 34; i++) { const a = i / 34; albero(L, i < 14 ? 260 + rnd(0, 26) : 182 + (i - 14) * 4.6, i < 14 ? -20 + i * 8 : 84 + rnd(0, 18), rnd(1.3, 2), true); void a; }
  // case
  casa(L, 192, 16.3, 7, 4, 5.4, 0, 0xeadfc4, 0x8a4a34, { porta: -1.6, insegna: 0x23408f }); casa(L, 201, 16.3, 7, 4, 4.6, 0, 0xe2cba0, 0x7a5a48, { porta: 1.5, scuri: 0x8a3a34 }); casa(L, 211, 16.3, 7, 4, 5.6, 0, 0xf0e6d2, 0x8a4a34, { porta: 0, scuri: 0x3f5f8a, insegna: 0xc79a35 });
  casa(L, 221, 16.3, 10, 4, 5, 0, 0xc9b697, 0x5f5a58, { porta: 0, pietra: true, scuri: 0x4a3a34 }); casa(L, 232, 16.3, 7, 4, 4.8, 0, 0xe6d3ae, 0x8a4a34, { porta: 1.2 });
  casa(L, 184.4, 32, 8, 3.8, 5.2, Math.PI / 2, 0xe9dcc0, 0x7a5a48, { porta: 1.5, scuri: 0x8a3a34 }); casa(L, 187, 63.8, 8, 4, 4.8, Math.PI, 0xe2cba0, 0x8a4a34, { porta: -1.5 }); casa(L, 214, 63.8, 7, 4, 5.4, Math.PI, 0xf0e6d2, 0x7a5a48, { porta: 1.4, scuri: 0x5c7a6a });
  // la locanda: facciata e insegna del cavallo bianco
  for (const k of [-1, 1]) L.add('tinta', 'box', 0xeadfc4, [201 + k * 4, 2.6, 65.9], [6, 5.2, 0.12]); L.add('tinta', 'box', 0xeadfc4, [201, 4, 65.9], [2.4, 2.4, 0.12]); L.add('tinta', 'box', 0xeadfc4, [201, 6.4, 67], [14, 2.8, 2.2]); for (let i = 0; i < 8; i++) L.add('tinta', 'box', 0x5b3d24, [194.2 + i * 1.94, 6.4, 65.86], [0.2, 2.8, 0.1]); for (const y of [5, 7.7]) L.add('tinta', 'box', 0x5b3d24, [201, y, 65.84], [14.2, 0.22, 0.14]);
  PROFILI.locanda(L); PAESE.locandaFuori(L); PAESE.cucinaFuori(L); PRIGIONE.fuori(L);
  L.add('tinta', 'box', 0x33312f, [203, 3.9, 65.2], [0.06, 0.06, 1.4]); L.add('tinta', 'box', 0x23408f, [203, 3.3, 64.9], [0.08, 1, 1]); L.add('tinta', 'sfera', 0xffffff, [202.94, 3.25, 64.9], [0.05, 0.2, 0.32]); L.add('tinta', 'sfera', 0xffffff, [202.94, 3.5, 64.66], [0.05, 0.16, 0.1]); torcia(L, 199.2, 2.4, 65.7, 0); barile(L, 204.6, 65); barile(L, 205.6, 65.1);
  // la chiesa nuova, ancora con i ponteggi
  CHIESA.fuori(L);
  L.add('tinta', 'cil', LEGNO, [229, 0.6, 56], [0.08, 1.2, 0.08]); L.add('tinta', 'box', 0x7d5128, [229, 1.25, 55.95], [0.75, 0.06, 0.55], [-0.4, 0, 0]); L.add('tinta', 'box', 0xf6eed8, [229, 1.31, 55.93], [0.6, 0.05, 0.42], [-0.4, 0, 0]); ost(229, 56.1, 0.5, 0.6); // leggio con il libro dei battesimi
  // fontana e mercato
  ostTondo(210, 38, 2.27, 2.27, 12); L.add('tinta', 'vasca', 0xcfc2a2, [210, 0, 38], [2.2, 0.85, 2.2]); L.add('acqua', 'disco', 0, [210, 0.6, 38], [2, 1, 2]); L.add('tinta', 'cil', 0xcfc2a2, [210, 1.2, 38], [0.3, 2.2, 0.3]); L.add('tinta', 'vasca', 0xcfc2a2, [210, 2, 38], [0.8, 0.3, 0.8]); L.add('tinta', 'vaso', 0xcfc2a2, [210, 2.2, 38], [0.8, 0.9, 0.8]); // l'acqua che cade: fontane.js
  bancarella(L, 194, 29.4, 0xb3202f, [0xf2d679, 0xf6efdc, 0xe0b04a]); bancarella(L, 194, 37, 0x2f6a4c, [0xf0861c, 0x7da843, 0xb3303c]); bancarella(L, 201, 29.4, 0x23408f, [0x9fb0ba, 0xc7d0d4]); bancarella(L, 219.5, 30, 0x8a5a2e, [0xb5653a, 0x7a4a22, 0xc9b284]);
  tavolata(L, 203, 48.5); tavolata(L, 212, 48.5);
  // stagno con le anatre
  ostTondo(191, 54.4, 3.95, 2.72, 10); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; ost(191 + Math.cos(a) * 4, 54.4 + Math.sin(a) * 2.8, 0.74, 0.66); } L.add('acqua', 'disco', 0, [191, 0.05, 54.4], [4, 1, 2.8]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; L.add('tinta', 'palla', [0x9a9384, 0xb5ac98][i % 2], [191 + Math.cos(a) * 4, 0.12, 54.4 + Math.sin(a) * 2.8], [0.45, 0.25, 0.4]); } for (const [x, z, q] of [[190, 54, 0.4], [192, 55.2, 2], [191.6, 53.6, 4]]) { L.add('tinta', 'sfera', 0xf6f4ee, [x, 0.2, z], [0.17, 0.13, 0.27], [0, q, 0]); L.add('tinta', 'palla', 0x2f6a4c, [x + Math.sin(q) * 0.24, 0.42, z + Math.cos(q) * 0.24], [0.08, 0.09, 0.09]); L.add('tinta', 'cono', 0xe0a030, [x + Math.sin(q) * 0.36, 0.41, z + Math.cos(q) * 0.36], [0.03, 0.1, 0.03], [1.57, 0, -q]); }
  // campi di grano, carro di Grimaud, alberi
  const vero = L instanceof LottoFuori; if (vero) { CAMPAGNA.campi(L); CAMPAGNA.carro(L); } else for (const [x, z, w, d] of [[233.5, 26.5, 9.6, 6], [234, 48, 9, 6.6]]) { ost(x, z, w, d); L.add('tinta', 'box', 0xcfa544, [x, 0.42, z], [w, 0.84, d]); for (let i = 0; i < 90; i++) L.add('tinta', 'cono', [0xe6c35c, 0xd8b04a, 0xf0d27a][i % 3], [x + rnd(-w / 2, w / 2), 0.95 + rnd(0, 0.15), z + rnd(-d / 2, d / 2)], [0.12, 0.55, 0.12]); for (let i = 0; i < 6; i++) L.add('tinta', 'palla', 0xd43d2c, [x + rnd(-w / 2, w / 2), 1.1, z + d / 2 - 0.1], [0.09, 0.07, 0.09]); }
  ost(217.6, 22, 4, 2); if (!vero) L.qui(217.6, 0, 22, 0, () => { L.add('tinta', 'box', 0x7d5128, [0, 0.95, 0], [3.8, 0.12, 1.7]); for (const k of [-0.85, 0.85]) L.add('tinta', 'box', 0x5b3d24, [0, 1.25, k], [3.8, 0.5, 0.08]); for (const k of [-1, 1]) for (const b of [-1.2, 1.2]) { L.add('oro', 'toro', 0x4a3a2a, [b, 0.6, k * 0.98], [0.58, 1.6, 0.58], [1.57, 0, 0]); for (let i = 0; i < 4; i++) L.add('tinta', 'box', 0x5b3d24, [b, 0.6, k * 0.98], [1.1, 0.06, 0.06], [0, 0, i * 0.785]); } for (let i = 0; i < 7; i++) A.sacco(L, -1.4 + (i % 4) * 0.85, 1, i > 3 ? 0.4 : -0.35); L.add('tinta', 'box', 0x2c4a34, [0, 1.25, 0.9], [0.5, 0.4, 0.03]); });
  for (const [x, z, s] of [[198, 43.6, 0.9], [221, 38, 1], [206, 57.5, 1], [220, 53, 1.1], [188, 24, 0.8], [236, 38, 0.9]]) albero(L, x, z, s); for (const [x, z] of [[238.9, 34.6], [238.9, 33.9], [238.8, 39.6], [238.9, 40.3]]) A.sacco(L, x, 0, z);
  // il mulino: torre di pietra sopra il muro
  if (vero) { CAMPAGNA.mulino(L); return; }
  L.add('tinta', 'tronco', 0xd8ccb0, [246, 9.5, 37], [6, 9, 6]); L.add('tinta', 'cono', 0x6b4a32, [246, 16, 37], [5, 4.2, 5]); for (const y of [8, 11]) L.add('tinta', 'box', 0x33465c, [240.9 + (y - 8) * 0.17, y, 38.6], [0.3, 1.1, 0.8]); L.add('tinta', 'asta', LEGNO, [240.2, 13, 37], [0.2, 3.4, 0.2], [0, 0, 1.57]);
  // i bambini dello stagno
}
function costruisciPale() {
  const L = new Lotto(), G = new THREE.Group(); L.add('tinta', 'palla', 0x3b2414, [0, 0, 0], [0.4, 0.4, 0.4]);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, c = Math.cos(a), s = Math.sin(a); L.add('tinta', 'box', LEGNO, [0, s * 3.2, c * 3.2], [0.16, 6.4, 0.18], [Math.PI / 2 - a, 0, 0]); L.add('tinta', 'box', 0xf6eed8, [-0.06, s * 3.7 + c * 0.6, c * 3.7 - s * 0.6], [0.05, 5, 1.15], [Math.PI / 2 - a, 0, 0]); for (let k = 0; k < 6; k++) { const q = 1.5 + k * 0.9; L.add('tinta', 'box', 0x8a5a2e, [-0.1, s * q + c * 0.6, c * q - s * 0.6], [0.05, 0.07, 1.2], [Math.PI / 2 - a, 0, 0]); } }
  G.add(L.gruppo()); G.position.set(238.5, 13, 37); return G;
}
function costruisciBorgo() {
  const L = new Lotto(); borgo(L); const g = L.gruppo(); GRUPPI.borgo = g; pale = CAMPAGNA.pale(); g.add(pale);
  for (const [x, z, ry, abito, donna] of [[187.4, 60.2, 1.2, 0x8a6a4a, false], [189, 60.8, 0, 0x6a7a8a, true], [190.6, 60.1, -1.2, 0x7a5a3a, false]]) { const p = persona({ abito, donna, corti: true, capelli: donna ? 0xb58a52 : 0x5a3a20, cuffia: donna, capo: donna ? 'trecce' : undefined, scala: donna ? 0.62 : 0.68, sotto: 0xe6dcc0, dettagli: 0xb0a898 }); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); }
  scena.add(g);
}

// ---------------- Interni ----------------
ARREDI.mulino = L => {
  ost(247.4, 38, 3.6, 3.6); L.add('tinta', 'cil', 0x8f8674, [247.4, 0.5, 38], [1.75, 1, 1.75]); L.add('tinta', 'cil', 0xb9b09a, [247.4, 1.2, 38], [1.45, 0.4, 1.45]); L.add('tinta', 'cil', 0x6b4323, [247.4, 3.8, 38], [0.18, 5, 0.18]); L.add('tinta', 'tronco', 0x9c6b38, [247.4, 2.4, 38], [0.8, 0.9, 0.8], [Math.PI, 0, 0]); L.add('tinta', 'cil', 0x7d5128, [247.4, 5.4, 38], [1.7, 0.25, 1.7]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; L.add('tinta', 'box', 0x5b3d24, [247.4 + Math.cos(a) * 1.8, 5.4, 38 + Math.sin(a) * 1.8], [0.35, 0.3, 0.16], [0, -a, 0]); L.add('tinta', 'sfera', 0xfaf6ea, [247.4 + Math.cos(a) * 1.6, 0.05, 38 + Math.sin(a) * 1.6], [0.5, 0.06, 0.5]); }
  ost(250.9, 42.6, 1.8, 2.2); for (let i = 0; i < 8; i++) A.sacco(L, 250.4 + (i % 3) * 0.55, i > 5 ? 0.62 : 0, 42 + Math.floor(i / 3) % 2 * 0.7);
  ost(243, 42.8, 3, 1.2); L.add('tinta', 'box', LEGNO, [243, 0.45, 42.9], [3, 0.9, 1]); L.add('oro', 'asta', OROC, [243, 1.6, 42.9], [0.05, 1.4, 0.05]); L.add('oro', 'box', OROC, [243, 2.25, 42.9], [1.9, 0.07, 0.07]); for (const k of [-0.9, 0.9]) { L.add('tinta', 'asta', 0x33312f, [243 + k, 1.75, 42.9], [0.012, 1, 0.012]); L.add('oro', 'cil', 0xc8703a, [243 + k, 1.25, 42.9], [0.42, 0.06, 0.42]); }
  A.tavolo(L, 250, 0, 31, 1.8, 0.9, 0, 0x8a5a2e); L.add('tinta', 'box', 0xf6eed8, [250, 0.88, 31], [0.7, 0.06, 0.5]); L.add('luce', 'asta', 0xfff3d8, [250.7, 0.98, 31], [0.03, 0.24, 0.03]); L.add('luce', 'ott', 0xffc95a, [250.7, 1.15, 31], [0.03, 0.07, 0.03]);
  for (let i = 0; i < 10; i++) L.add('tinta', 'box', 0x8a5a2e, [241.2, 0.3 + i * 0.45, 32.6 - i * 0.24 + 0.4], [1.1, 0.07, 0.34]); ost(241.2, 31.8, 1.4, 3); A.lampadario(L, 245, 4.4, 34, 0.7, 2.4);
};
ARREDI.locanda = L => {
  ost(206.4, 73.4, 1, 5); L.add('tinta', 'box', 0x7d5128, [206.4, 0.55, 73.4], [0.9, 1.1, 5]); L.add('tinta', 'box', 0x9c6b38, [206.4, 1.12, 73.4], [1.1, 0.08, 5.2]); for (let i = 0; i < 6; i++) L.add('tinta', 'vaso', [0xb5653a, 0x7a8a9a, 0x5a1a20][i % 3], [206.4, 1.16, 71.4 + i * 0.75], [0.3, 0.36, 0.3]);
  for (const [x, z] of [[197, 73.4], [201.4, 71.4]]) { ost(x, z, 1.9, 1.9); L.add('tinta', 'cil', 0x9c6b38, [x, 0.8, z], [0.95, 0.08, 0.95]); L.add('tinta', 'cil', LEGNO, [x, 0.4, z], [0.14, 0.8, 0.14]); L.add('luce', 'asta', 0xfff3d8, [x, 0.95, z], [0.03, 0.2, 0.03]); L.add('luce', 'ott', 0xffc95a, [x, 1.1, z], [0.03, 0.07, 0.03]); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78, X = x + Math.cos(a) * 1.35, Z = z + Math.sin(a) * 1.35; ost(X, Z, 0.42, 0.42); L.add('tinta', 'cil', 0x7d5128, [X, 0.45, Z], [0.22, 0.08, 0.22]); L.add('tinta', 'cil', LEGNO, [X, 0.22, Z], [0.06, 0.44, 0.06]); } }
  for (const [a, b] of [[-0.35, 0.1], [0.3, -0.2], [0.05, 0.4]]) L.add('tinta', 'box', 0xfdfbf4, [197 + a, 0.86, 73.4 + b], [0.16, 0.012, 0.24], [0, a * 3, 0]); for (let i = 0; i < 3; i++) A.botte(L, 194.9, 0, 75.4 + i * 0.95 - 0.4, 0.42); ost(195.2, 68, 1, 2.2); L.add('tinta', 'box', 0x5b3d24, [195.2, 0.45, 68], [1, 0.9, 2.2]); A.lampadario(L, 200, 3.2, 72, 0.8, 1);
};
ARREDI.pG = L => { for (const x of [75, 82, 89, 98, 107, 116, 125, 134, 143, 152, 161, 170]) torcia(L, x, 1.9, 42.35, 0); for (let i = 0; i < 6; i++) A.sacco(L, 79.6 + i * 0.6, 0, 44.05); L.add('tinta', 'box', 0x6b4323, [85.6, 0.3, 44.05], [1, 0.6, 0.6]); for (const x of [71.4, 76, 84, 88, 94, 102, 110, 118, 126, 134, 142, 150, 158, 166, 174, 179.5]) for (const z of [42.25, 44.25]) L.add('tinta', 'box', 0x5b3d24, [x, 1.5, z], [0.18, 3, 0.18]); };
