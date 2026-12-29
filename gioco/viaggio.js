// VIAGGIO: la carrozza da passeggero. Baptiste, il cocchiere, chiede «Dove vi porto?» e ci va davvero, mentre si guarda dal finestrino.
// I cavalli tirano il timone, il timone gira le ruote davanti, quelle dietro seguono: cosi' in curva la carrozza piega come una vera.
const CARROZZA = (() => {
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor, sqrt } = Math, a1 = a => atan2(sin(a), cos(a)), ASSE = 1.35, PASSO1 = 2.6, TIRO = 2.85, LONTANO = 4.2, SEDE = -0.52;
  const TAPPE = [
    { id: 'onore', nome: "Corte d'Onore", a: "alla Corte d'Onore", x: 59.5, z: -13, ry: PI / 2 }, { id: 'armi', nome: "Piazza d'Armi", a: "in Piazza d'Armi", x: 100, z: -14, ry: PI / 2 },
    { id: 'villaggio', nome: 'Villaggio', a: 'al villaggio', x: 201, z: 33.1, ry: -PI / 2 }, { id: 'mulino', nome: 'Mulino', a: 'al mulino', x: 226, z: 43, ry: PI / 2 }
  ];
  // i pezzi di strada, dalla partenza all'arrivo (il punto e' sempre quello delle ruote davanti)
  const FUORI_O = [[63.6, -12.5], [65.5, -9.6], [65.8, -5.6], [67.2, -1.9], [71, 0], [76.5, 0]], DENTRO_O = [[76, 0], [69, 0.1], [61, -0.4], [54, -2], [49.8, -5.6], [50.3, -10.2], [54.4, -12.8]], VIALE = [[119.5, 20], [128, 20.3], [150, 20.3], [172, 20.3], [182, 20]], ELAIV = [...VIALE].reverse();
  const FUORI_A = [[106, -13.5], [110.5, -10], [111.5, -4]], DENTRO_V = [[190, 20.2], [203, 20.7], [210, 22.8], [213.4, 27.2], [211.5, 31.5], [206.5, 33.1]], FUORI_V = [[196, 33.2], [191.4, 33], [189.2, 30.4], [189.9, 26.4], [190.3, 23.6]], DENTRO_M = [[190, 20.2], [203, 20.7], [210.5, 23], [214.4, 28.5], [215.8, 35.5], [217.6, 41], [222, 43]], FUORI_M = [[230.8, 42.2], [233.4, 38.6], [232.4, 34], [228, 31]];
  const VIE = {
    'onore>armi': [...FUORI_O, [84, -0.6], [88.6, -4.5], [91, -11.4], [96.4, -13.9]], 'onore>villaggio': [...FUORI_O, [84, 0.2], [97, 3], [106, 10], [109, 16.6], [113.2, 19.6], ...VIALE, ...DENTRO_V], 'onore>mulino': [...FUORI_O, [84, 0.2], [97, 3], [106, 10], [109, 16.6], [113.2, 19.6], ...VIALE, ...DENTRO_M],
    'armi>onore': [...FUORI_A, [107, 0.5], [98, 1], [86, 0.2], ...DENTRO_O], 'armi>villaggio': [...FUORI_A, [110.6, 6], [110.6, 14.5], [113.2, 19], ...VIALE, ...DENTRO_V], 'armi>mulino': [...FUORI_A, [110.6, 6], [110.6, 14.5], [113.2, 19], ...VIALE, ...DENTRO_M],
    'villaggio>onore': [...FUORI_V, [188.4, 20.9], ...ELAIV, [112, 18], [101, 7], [90, 0.8], ...DENTRO_O], 'villaggio>armi': [...FUORI_V, [188.4, 20.9], ...ELAIV, [111, 18.4], [99, 10], [92.6, 0], [90.8, -7], [91.6, -12.2], [96.4, -13.9]], 'villaggio>mulino': [...FUORI_V, [193.2, 21], [200, 20.3], [206, 21], [210.8, 23.6], [214.4, 28.5], [215.8, 35.5], [217.6, 41], [222, 43]],
    'mulino>onore': [...FUORI_M, [222, 26.4], [214.5, 24.6], [207, 21], [198, 20.2], ...ELAIV, [112, 18], [101, 7], [90, 0.8], ...DENTRO_O], 'mulino>armi': [...FUORI_M, [222, 26.4], [214.5, 24.6], [207, 21], [198, 20.2], ...ELAIV, [111, 18.4], [99, 10], [92.6, 0], [90.8, -7], [91.6, -12.2], [96.4, -13.9]], 'mulino>villaggio': [...FUORI_M, [222, 32.6], [214, 33], [207, 33.1]]
  };
  const C = { dentro: false, ALZA: 0.22, x: 0, z: 0, ry: 0, rh: 0, v: 0, via: null, fermata: null }; let P = null, blocchi = null, tCtrl = 0, buio = null, rumore = null;
  const sbloccata = () => st.re || st.punti >= GRADI[4][1] || (COMPITI.some(c => c.capitolo === 6) && COMPITI.filter(c => c.capitolo === 6).every(c => st.fatti[c.id]));

  // ---- com'e' fatta ----
  const monta = (f, dove) => { const L = DESTRIERO.lotto(); f(L); const g = L.gruppo(''); for (const m of g.children) if (m.material !== MAT.acqua && m.material !== MAT.oro) m.material = DESTRIERO.materia(); dove.add(g); return g; };
  function ruota(L, R) { const n = R > 0.6 ? 12 : 10; L.add('tinta', 'toro', 0x8a5a2e, [0, 0, 0], [R - 0.05, 1, R - 0.05], [0, 0, 1.5708]); L.add('tinta', 'toro', 0x3a3836, [0, 0, 0], [R - 0.012, 0.42, R - 0.012], [0, 0, 1.5708]); for (let i = 0; i < n / 2; i++) L.add('tinta', 'box', 0xb98a3c, [0, 0, 0], [0.036, (R - 0.05) * 2, 0.05], [i * 2 * PI / n, 0, 0]); L.add('tinta', 'cil', 0xc58a32, [0, 0, 0], [0.085, 0.22, 0.085], [0, 0, 1.5708]); L.add('tinta', 'sfera', 0xd9a73e, [0, 0, 0], [0.13, 0.05, 0.05]); }
  function interno1(L) { // l'abitacolo visto da dentro: velluto, legno dorato, tendine legate; i finestrini sono aperti davvero
    const B = (c, p, s, r) => L.add('tinta', 'box', c, p, s, r), VEL = 0x7a1a2a, VEL2 = 0x8f2436, OR = 0xd2a040, LEG = 0x5b3420, X = 0.7, trapunta = (cx, cy, cz, w, h, asse) => { // velluto imbottito a rombi, con i bottoni dorati negli incroci
      const v = asse === 'x' ? -Math.sign(cx) : Math.sign(-cz), M = 0.17, nu = Math.max(4, Math.round(w / M) * 8), nv = Math.max(4, Math.round(h / M) * 8), a = (u, k) => [u * w / M, k * h / M], alto = (u, k) => { const [p, q] = a(u, k), r = abs(sin((p + q) * PI / 2) * sin((p - q) * PI / 2)), orlo = min(1, min(u, 1 - u) * w * 22, min(k, 1 - k) * h * 22); return 0.034 * r ** 0.45 * orlo; };
      L.griglia('tinta', nu, nv, (u, k) => { const d = v * alto(u, k), s = (u - 0.5) * w; return asse === 'x' ? [cx + d, cy + (k - 0.5) * h, cz + s] : [cx + s, cy + (k - 0.5) * h, cz + d]; }, (u, k) => scuro(VEL2, 0.6 + 0.5 * min(1, alto(u, k) / 0.03)));
      for (let p = 1; p < w / M - 0.4; p++) for (let q = 1; q < h / M - 0.4; q++) if ((p + q) % 2 === 0) { const s = p * M - w / 2, y = cy + q * M - h / 2; L.add('tinta', 'sfera', OR, asse === 'x' ? [cx + v * 0.006, y, cz + s] : [cx + s, y, cz + v * 0.006], [0.011, 0.011, 0.011]); } };
    B(LEG, [0, 0.64, 0], [1.44, 0.04, 1.86]); B(0x3a4a6a, [0, 0.665, 0.02], [1.0, 0.014, 0.9]); B(OR, [0, 0.668, 0.02], [0.9, 0.014, 0.8]); B(0x7a1a2a, [0, 0.671, 0.02], [0.84, 0.014, 0.74]); B(0x4a1420, [0, 2.12, 0], [1.44, 0.04, 1.86]); L.add('tinta', 'sfera', OR, [0, 2.1, 0], [0.13, 0.025, 0.13]); L.griglia('tinta', 40, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, k = 1 + 0.045 * cos(b); return [sin(a) * 0.5 * k, 2.097 + 0.014 * sin(b), cos(a) * 0.68 * k]; }, OR, true); // la cornice ovale del soffitto
    for (const k of [-1, 1]) {
      B(VEL, [k * X, 0.95, 0], [0.05, 0.62, 1.86]); B(VEL, [k * X, 2.065, 0], [0.05, 0.1, 1.86]); trapunta(k * (X - 0.02), 0.97, 0, 1.0, 0.51, 'x'); for (const [z, w] of [[-0.77, 0.34], [0.74, 0.4]]) { B(VEL, [k * X, 1.64, z], [0.05, 0.78, w]); trapunta(k * (X - 0.02), 1.64, z, w - 0.05, 0.68, 'x'); }
      for (const z of [-0.6, 0.54]) B(OR, [k * (X - 0.01), 1.64, z], [0.07, 0.8, 0.035]); for (const y of [1.25, 2.02]) B(OR, [k * (X - 0.01), y, -0.03], [0.07, 0.035, 1.17]); B(LEG, [k * (X - 0.03), 1.225, -0.03], [0.13, 0.03, 1.14]); // la cornice dorata e il davanzale
      for (const [z, v] of [[-0.6, 1], [0.54, -1]]) { L.griglia('tinta', 14, 10, (u, w) => { const y = 2.0 - w * 0.72, stretta = 0.045 + 0.13 * (1 - Math.exp(-(((w - 0.68) / 0.2) ** 2))) * (w < 0.68 ? 1 - 0.35 * w : 0.8), a = u * stretta; return [k * (X - 0.045 - 0.022 * sin(u * 22) * (0.5 + 0.5 * w)), y, z + v * (0.01 + a)]; }, (u, w) => scuro(0x9a2a3c, 0.72 + 0.4 * abs(sin(u * 11)))); L.add('tinta', 'toro', OR, [k * (X - 0.05), 1.51, z + v * 0.035], [0.035, 0.5, 0.04]); L.add('tinta', 'cono', OR, [k * (X - 0.05), 1.43, z + v * 0.035], [0.02, 0.07, 0.02]); }
    }
    B(VEL, [0, 1.36, -0.92], [1.4, 1.5, 0.05]); trapunta(0, 1.5, -0.9, 1.36, 1.02, 'z'); B(VEL, [0, 1.0, 0.92], [1.4, 0.72, 0.05]); B(VEL, [0, 2.06, 0.92], [1.4, 0.12, 0.05]); for (const k of [-1, 1]) B(VEL, [k * 0.61, 1.68, 0.92], [0.18, 0.66, 0.05]); trapunta(0, 1.2, 0.9, 1.19, 0.34, 'z'); for (const y of [1.37, 1.99]) B(OR, [0, y, 0.9], [1.08, 0.035, 0.06]); for (const k of [-1, 1]) B(OR, [k * 0.53, 1.68, 0.9], [0.035, 0.65, 0.06]); // davanti: il finestrino da cui si vede il cocchiere
    for (const [z, d] of [[-0.62, 0.56], [0.7, 0.38]]) { B(LEG, [0, 0.83, z], [1.38, 0.36, d]); for (const k of [-1, 0, 1]) L.add('tinta', 'cuscino', VEL2, [k * 0.45, 1.06, z], [0.45, 0.16, d]); B(OR, [0, 0.985, z + (z < 0 ? d / 2 : -d / 2)], [1.38, 0.03, 0.02]); }
  }
  function prepara() {
    if (P && P.bella === GRAFICA.bella) return; if (P) scena.remove(P.g, P.tiro, P.uomo); const g = new THREE.Group(), tiro = new THREE.Group(); P = { bella: GRAFICA.bella, g, tiro, giro: 0, ruote: [], r2: [], cav: [], cassa: new THREE.Group(), telaio: null, interno: monta(interno1, g) }; P.q = { v: { fine: [], poca: [] } }; g.add(P.cassa); const ricca = (f, dove, q) => { const L = GALA.lotto(); f(L); const h = L.gruppo('v_'); dove.add(h); P.q.v[q].push(h); return h; }, FIN1 = [['fine', 1], ['poca', 0.45]]; if (P.bella) for (const [n, q] of FIN1) { ricca(L => GALA.fai(L, q, 'cassa'), P.cassa, n); ricca(L => GALA.fai(L, q, 'telaio'), g, n); } else { monta(L => FINI.carrozza(L, 0, 0, 0, 0, 'cassa'), P.cassa); monta(L => FINI.carrozza(L, 0, 0, 0, 0, 'telaio'), g); }
    const giri = P.bella && [0.66, 0.48].map(R => FIN1.map(([n, q]) => { const L = GALA.lotto(); GALA.ruota(L, R, q); return [n, L.gruppo('v_')]; })); let G1 = null; for (const [R, z] of [[0.66, -1.25], [0.48, ASSE]]) for (const k of [-1, 1]) { const h = new THREE.Group(); h.position.set(k * 0.88, R, z); if (giri) for (const [n, o] of giri[R > 0.6 ? 0 : 1]) { const w = new THREE.Group(); for (const m of o.children) { const c = new THREE.Mesh(m.geometry, m.material); w.add(c); } h.add(w); P.q.v[n].push(w); } else if (k < 0) G1 = monta(L => ruota(L, R), h); else { const q = G1.children[0]; const m = new THREE.Mesh(q.geometry, q.material); h.add(m); } h.rotation.order = 'YXZ'; g.add(h); (z > 0 ? P.r2 : P.ruote).push([h, R]); }
    // il timone con i cavalli: gira attorno alle ruote davanti; qui z = 0 e' l'assale
    monta(L => { const l = LONTANO - ASSE, leg = 0x8a5a2e, B = 2.22 - ASSE; tuboL(L, 'tinta', [[0, 0.56, -0.1], [0, 0.74, 1.05], [0, 0.92, l], [0, 1.0, l + 0.98]], 0.045, leg, 12, 8); L.add('tinta', 'sfera', 0xd9a73e, [0, 1.0, l + 1], [0.06, 0.06, 0.075]); tuboL(L, 'tinta', [[-0.75, 0.7, B - 0.12], [0.75, 0.7, B - 0.12]], 0.04, leg, 4, 8); for (const dx of [-0.7, 0.7]) { const k = Math.sign(dx); tuboL(L, 'tinta', [[dx * 0.9, 1.17, l + 0.72], [dx * 0.45, 1.02, l + 0.86], [k * 0.03, 1.0, l + 0.94]], 0.016, 0x7a2320, 8, 6); tuboL(L, 'tinta', [[dx - 0.38, 0.76, B], [dx + 0.38, 0.76, B]], 0.032, leg, 4, 8); L.add('tinta', 'box', 0xd9a73e, [dx, 0.73, B - 0.05], [0.06, 0.06, 0.14]); for (const m of [-1, 1]) L.add('tinta', 'sfera', 0xd9a73e, [dx + m * 0.36, 0.76, B], [0.045, 0.045, 0.045]); } }, tiro);
    for (const dx of [-0.7, 0.7]) { const c = DESTRIERO.crea('tiro' + dx, 0xe9e4da, 0xcfc4ae, { largo: 0.36, dietro: [0.34, 0.76, 2.22 - LONTANO], redini: [-dx * 0.75, 1.63, 2.75 - LONTANO] }); c.g.position.set(dx, 0, LONTANO - ASSE); c.fase = dx > 0 ? 0.13 : 0.62; tiro.add(c.g); P.cav.push(c); }
    P.uomo = P.uomo || persona({ abito: 0x23408f, brache: 0x1c2c5a, dettagli: 0xd9a73e, gile: 0xb9202f, capelli: 0x4a3524, cappello: 0x1c1a1e, piuma: 0xf4f0e4, baffi: true, calze: 0xf2ede0, mani: [1.85, 1.85] }); P.cocchiere = { g: P.uomo, x: 0, z: 0, dati: { nome: 'Baptiste, il cocchiere' }, grado: ['serv', 'Cocchiere'] }; P.redini = faiRedini(); g.add(P.redini); scena.add(g, tiro, P.uomo); P.interno.visible = false; metti(0);
  }
  function cocchiere(dt) { // seduto a cassetta, con le redini in mano
    const g = P.uomo, f = g.userData.fig, B = f.ossa, k = f.o.scala || 1, s = sin(C.ry), c = cos(C.ry); g.position.set(C.x + s * 1.42, P.g.position.y + 0.99, C.z + c * 1.42); g.rotation.y = C.ry; P.cocchiere.x = g.position.x; P.cocchiere.z = g.position.z; f.t += dt; f.x = null; f.siede = true; f.bada = C.dentro || C.v > 0.3; animaFigura(g, 0, 0, dt); if (!g.visible) return; const t = f.t, tira = C.v > 0.2 ? 0.03 * sin(t * 6) : 0;
    B[OS.bacino].position.set(0, 0.55 / k, 0); B[OS.bacino].rotation.set(0, 0, 0); for (const [i, l] of [[OS.cosciaS, 1], [OS.cosciaD, -1]]) { B[i].rotation.set(-1.28, 0, l * 0.13); B[i + 1].rotation.set(1.02, 0, 0); B[i + 2].rotation.set(0.1, l * 0.14, 0); } if (B[OS.gonna]) B[OS.gonna].rotation.set(-0.7, 0, 0); for (const l of [1, -1]) SERVITU.braccio(B, l, -0.55 + tira, 0, l * 0.12, -1.05 - tira, -l * 0.35);
  }
  // le redini: due per mano, dai cavalli ai pugni, e il capo che avanza pende. Si muovono con le braccia e con il timone
  const NR = 18, LR = 4, p1 = V(0, 0, 0), p2 = V(0, 0, 0), p3 = V(0, 0, 0), t1 = V(0, 0, 0), n1 = V(0, 0, 0), SU = V(0, 1, 0);
  function faiRedini() {
    const g = new THREE.BufferGeometry(), n = 4 * NR * LR; for (const k of ['position', 'normal']) { const a = new THREE.BufferAttribute(new Float32Array(n * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } const ix = []; for (let r = 0; r < 4; r++) for (let i = 0; i < NR - 1; i++) for (let j = 0; j < LR; j++) { const a = (r * NR + i) * LR + j, b = (r * NR + i) * LR + (j + 1) % LR; ix.push(a, a + LR, b, b, a + LR, b + LR); } g.setIndex(ix);
    const m = new THREE.Mesh(g, MAT.redini || (MAT.redini = new THREE.MeshLambertMaterial({ color: 0x7a2320, side: THREE.DoubleSide }))); m.frustumCulled = false; return m;
  }
  function tendi() {
    const A1 = P.redini.geometry.attributes, X = P.redini, B = P.uomo.userData.fig.ossa; P.g.updateWorldMatrix(true, false); P.tiro.updateWorldMatrix(true, false); P.uomo.updateMatrixWorld(true); let r = 0;
    for (const s of [1, -1]) { const O = B[s > 0 ? OS.manoS : OS.manoD]; O.localToWorld(p2.set(-s * 0.024, -0.092, 0)); O.localToWorld(p3.set(-s * 0.024, -0.092, 1)); X.worldToLocal(p2); X.worldToLocal(p3); p3.sub(p2).normalize(); if (p3.y < 0) p3.negate();
      for (const k of [1, -1]) { // il capo che viene dal cavallo finisce a 0.175 dal mezzo, 1.4 metri davanti all'assale (cavalli.js, redini)
        P.tiro.localToWorld(p1.set(s * 0.175 + k * 0.06, 1.63, 2.75 - ASSE)); X.worldToLocal(p1); const d = k * 0.006, su = (l, y = 0, z = 0) => p2.clone().addScaledVector(p3, l).add(V(d, y, z)), a = su(0.055), T = [p1.clone(), p1.clone().lerp(a, 0.35).add(V(0, -0.02, 0)), p1.clone().lerp(a, 0.75).add(V(0, -0.012, 0)), a, su(0), su(-0.055), su(-0.09, -0.05, 0.012 * k), su(-0.09, -0.16, 0.02 * k), su(-0.09, -0.27, 0.025 * k)], cu = new THREE.CatmullRomCurve3(T, false, 'centripetal');
        for (let i = 0; i < NR; i++) { cu.getPoint(i / (NR - 1), v0); cu.getTangent(i / (NR - 1), t1); n1.crossVectors(t1, abs(t1.y) > 0.9 ? V(0, 0, 1) : SU).normalize(); const b = V(0, 0, 0).crossVectors(n1, t1); for (let j = 0; j < LR; j++) { const u = [1, 1, -1, -1][j] * 0.003, w = [1, -1, -1, 1][j] * 0.011, o = (r * NR + i) * LR + j; A1.position.setXYZ(o, v0.x + n1.x * u + b.x * w, v0.y + n1.y * u + b.y * w, v0.z + n1.z * u + b.z * w); A1.normal.setXYZ(o, n1.x * Math.sign(u), n1.y * Math.sign(u) + 0.4, n1.z * Math.sign(u)); } } r++;
      } }
    A1.position.needsUpdate = A1.normal.needsUpdate = true;
  }
  const v0 = V(0, 0, 0);
  function metti(dt) { // tutto al suo posto secondo C
    const r = stanzaIn(C.x, C.z), y = r ? altezza(r, C.x, C.z) : 0, s = sin(C.ry), c = cos(C.ry); P.g.position.set(C.x, y, C.z); P.g.rotation.y = C.ry; P.tiro.position.set(C.x + s * ASSE, y, C.z + c * ASSE); P.tiro.rotation.y = C.rh; const d = P.giro; for (const [h, R] of P.ruote) h.rotation.x = d / R; const st1 = max(-0.6, min(0.6, a1(C.rh - C.ry))); for (const [h, R] of P.r2) h.rotation.set(d / R, st1, 0); cocchiere(dt); const via1 = hypot(C.x - G.x, C.z - G.z); if (P.bella && P.g.visible) { GALA.luci(); DISSOLVI.scegli(P.q, via1 * DISSOLVI.schermo < (P.q.ora === 'fine' ? 17 : 15) ? 'fine' : 'poca'); } P.redini.visible = via1 < 45; if (P.uomo.visible && P.redini.visible) tendi();
  }

  // ---- la strada: una curva morbida, misurata ----
  function traccia(da, a) {
    const s = sin(C.ry), c = cos(C.ry), F0 = [C.x + s * ASSE, C.z + c * ASSE], s1 = sin(a.ry), c1 = cos(a.ry), F1 = [a.x + s1 * ASSE, a.z + c1 * ASSE], W = [F0, ...VIE[da.id + '>' + a.id], F1, [F1[0] + s1 * 3.6, F1[1] + c1 * 3.6]], cu = new THREE.CatmullRomCurve3(W.map(p => V(p[0], 0, p[1])), false, 'centripetal'), tot = cu.getLength(), n = Math.ceil(tot / 0.4), Q = cu.getSpacedPoints(n), D = [0]; for (let i = 1; i <= n; i++) D.push(D[i - 1] + Q[i].distanceTo(Q[i - 1]));
    let fine1 = D[n], m = 1e9; for (let i = floor(n * 0.6); i <= n; i++) { const q = hypot(Q[i].x - F1[0], Q[i].z - F1[1]); if (q < m) { m = q; fine1 = D[i]; } } const K = Q.map((q, i) => { const j = max(0, i - 4), k = min(n, i + 4), A1 = atan2(q.x - Q[j].x, q.z - Q[j].z), B1 = atan2(Q[k].x - q.x, Q[k].z - q.z); return i && i < n ? abs(a1(B1 - A1)) / max(0.4, (D[k] - D[j]) / 2) : 0; }); return { da, a, Q, D, K, s: 0, fine: fine1, n };
  }
  const punto = (w, s) => { const u = max(0, min(w.D[w.n], s)) / w.D[w.n] * w.n, i = min(w.n - 1, floor(u)), f = u - i; return [w.Q[i].x + (w.Q[i + 1].x - w.Q[i].x) * f, w.Q[i].z + (w.Q[i + 1].z - w.Q[i].z) * f]; };
  function corri(dt) {
    const w = C.via, vr = VR.attiva && C.dentro, acc = vr ? 0.9 : 1.5, VM = vr ? 6 : 7.2, lato = vr ? 1.5 : 2.4; let lim = VM; const passo1 = w.D[w.n] / w.n; for (let l = 0; l < 24; l += 0.8) { const i = min(w.n, floor((w.s + l) / passo1)); lim = min(lim, sqrt(lato / max(0.02, w.K[i]) + 2 * acc * l)); } lim = min(lim, sqrt(max(0, 2 * acc * 0.8 * (w.fine - w.s))) + 0.08);
    const sh = sin(C.rh), ch = cos(C.rh), F = punto(w, w.s), lib = DESTRIERO.sgombra([F[0] + sh * TIRO, F[1] + ch * TIRO, C.rh, 1.15, -1.4, 1.7], dt, !C.dentro); DESTRIERO.sgombra([C.x, C.z, C.ry, 1.0, -1.9, 1.9], dt); if (lib < 2.4) lim = min(lim, max(0, (lib - 0.3) * 2)); const cv = SELLA.S1; { const dx = cv.x - F[0] - sh * TIRO, dz = cv.z - F[1] - ch * TIRO, av = dx * sh + dz * ch; if (SELLA.su && av > 0 && av < 6 && abs(dx * ch - dz * sh) < 1.7) lim = 0; }
    C.v += max(-3.2 * dt, min(acc * dt, lim - C.v)); if (C.v < 0) C.v = 0; const ds = C.v * dt, ry0 = C.ry; w.s = min(w.fine, w.s + ds); P.giro += ds; const A = punto(w, w.s), H = punto(w, w.s + TIRO), b = [C.x - sin(C.ry) * (PASSO1 - ASSE), C.z - cos(C.ry) * (PASSO1 - ASSE)]; C.rh = atan2(H[0] - A[0], H[1] - A[1]); if (ds > 0) { const ry = atan2(A[0] - b[0], A[1] - b[1]); C.svolta = a1(ry - C.ry) / max(dt, 0.001); C.ry = ry; } C.x = A[0] - sin(C.ry) * ASSE; C.z = A[1] - cos(C.ry) * ASSE;
    if (C.dentro) { const dg = a1(C.ry - ry0); if (vr) MONTA.giro += dg; else G.yaw += dg; siedi(); } if (w.s >= w.fine - 0.03 && C.v < 0.4) arrivata();
  }
  function siedi() { G.x = C.x + sin(C.ry) * SEDE; G.z = C.z + cos(C.ry) * SEDE; }
  function posaA(f) { C.fermata = f; st.mezzi = st.mezzi || {}; st.mezzi.carrozza = f.id; Object.assign(C, { x: f.x, z: f.z, ry: f.ry, rh: f.ry, v: 0, via: null }); if (P) metti(0); chiuso(true); }
  function chiuso(si) { if (!blocchi) { blocchi = [{}, {}]; OST.push(...blocchi); } if (!si) return blocchi.forEach(b => Object.assign(b, { x0: 1e6, x1: 1e6, z0: 1e6, z1: 1e6 })); const s = sin(C.ry), c = cos(C.ry); [[-2.1, 1.7, 1.05], [2.3, 6, 1.2]].forEach(([da, a, l], i) => { const p = [[da, l], [da, -l], [a, l], [a, -l]].map(([u, v]) => [C.x + s * u + c * v, C.z + c * u - s * v]); Object.assign(blocchi[i], { x0: min(...p.map(q => q[0])), x1: max(...p.map(q => q[0])), z0: min(...p.map(q => q[1])), z1: max(...p.map(q => q[1])) }); }); }

  // ---- salire, viaggiare, scendere ----
  const dice = t => VOCI.di('cocchiere', t, P.cocchiere);
  function dove() {
    if (!sbloccata()) return void avviso(`Per viaggiare in carrozza devi diventare ${GRADI[4][0]} (${GRADI[4][1]} punti), oppure arrivare al capitolo 7: allora il Re te ne presta una`); if (ospite || (st.compito && passoOra() && ['ladro', 'segui'].includes(passoOra().t))) return void avviso('Prima finisci quello che stai facendo: non puoi partire adesso');
    ferma(); parlato('cocchiere', 'Baptiste, il cocchiere', 'Dove vi porto?', TAPPE.filter(f => f !== C.fermata).map(f => risposta(f.nome, `data-t="${f.id}"`, false)).join('') + risposta('Resto qui', 'data-chiudi="1"', false), b => { const t = b.dataset.t; if (!t) return; chiudi(); parti(TAPPE.find(f => f.id === t)); }, { di: P.cocchiere });
  }
  function parti(a) {
    prepara(); chiuso(false); EVO.chiudiMenu(); C.via = traccia(C.fermata, a); C.v = 0; Object.assign(C, { dentro: true, fermata: null }); P.interno.visible = true; P.cassa.visible = false; siedi(); G.y = undefined; G.yaw = C.ry + PI - 0.7; G.pitch = -0.03; MONTA.sede = null; MONTA.giro = 0; MONTA.dentroA = tempoTot; if (mano) mano.visible = false; SUONI.effetto('porta'); banner(`In viaggio: ${a.nome}`); dice('Subito! Tenetevi forte, si parte.');
  }
  function chiama(f) { if (!sbloccata()) return dove(); prepara(); chiuso(false); C.via = traccia(C.fermata, f); C.fermata = null; C.v = 0; avviso('La carrozza sta arrivando', 'bene'); }
  function subito() { // il tasto per arrivare subito: si fa buio un attimo
    if (!C.dentro || !C.via || C.salta) return; C.salta = true; const f = C.via.a, fai = () => { C.salta = false; if (!C.dentro || !C.via) return; posaA(f); C.fermata = null; arrivata(f); }; if (VR.attiva) return fai(); if (!buio) { buio = document.createElement('div'); buio.style.cssText = 'position:fixed;inset:0;background:#0a0806;opacity:0;pointer-events:none;transition:opacity .3s;z-index:2'; document.body.append(buio); } buio.style.opacity = 1; setTimeout(() => { fai(); setTimeout(() => (buio.style.opacity = 0), 180); }, 330);
  }
  function arrivata(f) {
    f = f || C.via.a; const era = C.dentro; C.via = null; C.v = 0; C.fermata = f; st.mezzi = st.mezzi || {}; st.mezzi.carrozza = f.id; chiuso(true); if (!era) return; esci(); dice(`Eccoci arrivati ${f.a}. Badate al gradino!`); banner(f.nome); EVO.accanto(); salva();
  }
  function esci() {
    C.dentro = false; P.interno.visible = false; P.cassa.visible = true; const s = sin(C.ry), c = cos(C.ry); for (const [l, d] of [[1.75, 0], [-1.75, 0], [2.3, 0], [-2.3, 0], [1.9, -1.6], [-1.9, -1.6], [0, -3.2]]) { const x = C.x + c * l + s * d, z = C.z - s * l + c * d; if (!puoStare(x, z)) continue; G.x = x; G.z = z; G.yaw = atan2(-(c * l + s * 2.5), -(-s * l + c * 2.5)); break; }
    G.y = undefined; G.pitch = 0; MONTA.fine(); SUONI.effetto('porta'); aggiornaMano();
  }
  function via() { if (C.dentro) { C.dentro = false; if (P) { P.interno.visible = false; P.cassa.visible = true; } MONTA.fine(); } C.salta = false; const k = (st.mezzi || {}).carrozza; prepara(); posaA(TAPPE.find(f => f.id === k) || TAPPE[0]); }
  function azioni(out) {
    if (SELLA.su || C.dentro) return; const sx = -sin(G.yaw), sz = -cos(G.yaw), verso = (x, z) => { const d = hypot(x - G.x, z - G.z); return ((x - G.x) * sx + (z - G.z) * sz) / (d || 1); };
    if (C.fermata) { const dx = G.x - C.x, dz = G.z - C.z, av = dx * sin(C.ry) + dz * cos(C.ry), la = abs(dx * cos(C.ry) - dz * sin(C.ry)); if (la < 3.4 && av > -2.4 && av < 2.8 && verso(C.x, C.z) > 0.25) out.push({ testo: 'Sali in carrozza', v: la - 1.4 - 1.5 * verso(C.x, C.z), f: dove }); }
    const f = TAPPE.find(q => q !== C.fermata && hypot(q.x - G.x, q.z - G.z) < 6); if (f && !C.via && sbloccata()) out.push({ testo: 'Chiama la carrozza', v: 1.5, f: () => chiama(f) });
  }
  const azioniDentro = () => [{ testo: 'Arriva subito', v: 0, f: subito }];
  const visto = p => { const r = stanzaIn(p.x, p.z); return r && gruppoVisibile(r); };
  function vicina() { // quando non la vedi, Baptiste la porta alla fermata piu' vicina a te
    if (!C.fermata || C.dentro) return; let m = null, d = 1e9; for (const f of TAPPE) { const q = hypot(f.x - G.x, f.z - G.z); if (q < d) { d = q; m = f; } } if (m === C.fermata || d > hypot(C.x - G.x, C.z - G.z) - 6) return; const lontana = p => !visto(p) || hypot(p.x - G.x, p.z - G.z) > 75; if (lontana(C) && lontana(m)) posaA(m);
  }
  function passo(dt) { // solo mentre si gioca
    if (!C.fermata && !C.via) via(); prepara(); if (C.dentro && (hypot(G.x - C.x, G.z - C.z) > 2.5 || ballo || musica)) { const q = C.via; C.dentro = false; P.interno.visible = false; P.cassa.visible = true; MONTA.fine(); aggiornaMano(); if (q) posaA(q.a); } if (C.via) corri(dt); if (C.dentro && mano) mano.visible = false;
    if ((tCtrl += dt) > 1.7) { tCtrl = 0; vicina(); st.mezzi = st.mezzi || {}; if (!st.mezzi.dettoV && sbloccata()) { st.mezzi.dettoV = 1; avviso("Una carrozza ti aspetta nella Corte d'Onore: Baptiste ti porta dove vuoi", 'bene'); } }
  }
  function mostra(dt) { // ogni immagine
    if (modo === 'titolo') { if (P) P.g.visible = P.tiro.visible = P.uomo.visible = false; fruscio(0); return; } prepara(); if (!C.fermata && !C.via) via(); const v = visto(C) || C.dentro, d = hypot(C.x - G.x, C.z - G.z); P.g.visible = P.tiro.visible = P.uomo.visible = v; if (!v) return fruscio(0); if (modo === 'gioco' || !C.via) for (const c of P.cav) if (C.v > 0.02 || d < 45) DESTRIERO.muovi(c, dt, C.v, a1(C.rh - C.ry) * 0.3, (i, t) => DESTRIERO.zoccolo((C.dentro ? 0.13 : 0.2 * max(0, 1 - d / 34)) * (1 + 0.3 * t), i)); metti(dt); fruscio(modo === 'gioco' ? C.v / 7 * (C.dentro ? 1 : max(0, 1 - d / 30)) : 0);
  }
  function fruscio(k) { // le ruote sull'acciottolato: un brontolio basso che segue la velocita'
    const c = DESTRIERO.pronto(); if (!c) return; if (!rumore) { if (k < 0.02) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = DESTRIERO.soffio(c); s.loop = true; s.playbackRate.value = 0.5; b.type = 'lowpass'; b.frequency.value = 260; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(SUONI.uscita); s.start(); rumore = { g, b, c }; } rumore.g.gain.setTargetAtTime(k * 0.42, c.currentTime, 0.12); rumore.b.frequency.setTargetAtTime(170 + 190 * k, c.currentTime, 0.2);
  }
  // le porte sulla strada si aprono in tempo per i cavalli
  const apre = p => { if (p.seg || (!C.via)) return false; const s = sin(C.rh), c = cos(C.rh), hx = C.x + sin(C.ry) * ASSE + s * TIRO, hz = C.z + cos(C.ry) * ASSE + c * TIRO; return p.w > 4 && (hypot(p.x - hx, p.z - hz) < 6.5 || hypot(p.x - C.x, p.z - C.z) < 5.5); };
  // Evo viaggia sul sedile di fronte
  const postoEvo = () => ({ x: C.x + sin(C.ry) * 0.62 - cos(C.ry) * 0.3, z: C.z + cos(C.ry) * 0.62 + sin(C.ry) * 0.3, y: P.g.position.y + 1.13, ry: C.ry + PI + 0.35 });
  function posa1(g, O) { O[OS.bacino].position.set(0, 0.94, 0); O[OS.bacino].rotation.set(0, 0, 0); for (const [i, s] of [[OS.cosciaS, 1], [OS.cosciaD, -1]]) { O[i].rotation.set(-1.5, 0, s * 0.1); O[i + 1].rotation.set(1.45, 0, 0); O[i + 2].rotation.set(0.05, 0, 0); } if (O[OS.gonna]) O[OS.gonna].rotation.set(-1.0, 0, 0); }
  return Object.assign(C, { C, TAPPE, VIE, traccia, punto, sbloccata, dove, parti, chiama, subito, azzera: via, azioni, azioniDentro, passo, passoProva: corri, blocca: chiuso, mostra, apre, postoEvo, posa: posa1, posaA, P: () => P });
})();
