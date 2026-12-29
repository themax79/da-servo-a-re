// COMPARSE: chi riempie le scene della storia. Musicisti che suonano, invitati, giocatori, detenuti: ci sono solo quando la storia lo vuole.
// Ogni comparsa: { asp, x, z, ry, posa, quando }. Va caricato dopo dialoghi.js e servitu.js, prima dei capitoli dal 3 in poi.
const passoIn = (id, a = 0, b = 99) => { const c = st.compito; return !!c && c.id === id && c.passo >= a && c.passo <= b; };
const COMPARSE = {
  lista: [], vive: new Map(), forme: {},
  metti(quando, elenco) { for (const e of elenco) this.lista.push({ quando, posa: 'fermo', ry: 0, ...e }); },
  // ---- oggetti in mano ----
  FORME: {
    violino(L) { STRUMENTI.violino(COMPARSE.povero(L)); }, arco(L) { STRUMENTI.arco(COMPARSE.povero(L)); },
    flauto(L) { for (const [h, r, c] of [[0, 0.013, 0xf3e9d0], [0.04, 0.012, 0x8a5226], [0.2, 0.015, 0xf3e9d0], [0.23, 0.011, 0x8a5226], [0.42, 0.014, 0xf3e9d0], [0.45, 0.0105, 0x8a5226]]) L.add('tinta', 'cil', c, [h + 0.09, 0, 0], [r, 0.19, r], [0, 0, 1.5708]); L.add('tinta', 'cil', 0xf3e9d0, [0.6, 0, 0], [0.02, 0.05, 0.02], [0, 0, 1.5708]); },
    tiorba(L) { const C = 0xc98a48; L.griglia('tinta', 18, 10, (u, v) => { const a = u * 3.1416, x = v * 0.46, w = 0.17 * Math.sqrt(Math.max(0, Math.sin(Math.min(1, v * 0.62 + 0.0) * 3.1416))) * (1 - 0.55 * v * v); return [x, -Math.sin(a) * w * 0.85, Math.cos(a) * w]; }, (u) => scuro(Math.round(u * 18) % 2 ? 0x8a4a20 : 0xb06a34, 1), true); L.griglia('tinta', 1, 10, (u, v) => { const w = 0.17 * Math.sqrt(Math.max(0, Math.sin(v * 0.62 * 3.1416))) * (1 - 0.55 * v * v); return [v * 0.46, 0.002, (u - 0.5) * 2 * w]; }, C, true); L.add('tinta', 'disco', 0x3a2010, [0.27, 0.004, 0], [0.042, 1, 0.042]); L.add('tinta', 'box', 0x2a1810, [0.8, 0.004, 0], [0.86, 0.022, 0.05]); L.add('tinta', 'box', 0x6b4226, [1.3, 0.004, 0.02], [0.2, 0.03, 0.07]); L.add('tinta', 'box', 0x3a2010, [0.09, 0.012, 0], [0.02, 0.016, 0.14]); for (let i = 0; i < 6; i++) L.add('tinta', 'box', 0xf0e6cc, [0.72, 0.02, -0.016 + i * 0.0064], [1.26, 0.0016, 0.0016]); },
    calice(L) { L.add('oro', 'cil', 0xe2e6ea, [0, -0.05, 0], [0.032, 0.008, 0.032]); L.add('oro', 'cil', 0xe2e6ea, [0, -0.01, 0], [0.006, 0.08, 0.006]); L.add('oro', 'vaso', 0xe2e6ea, [0, 0.02, 0], [0.075, 0.085, 0.075]); L.add('tinta', 'disco', 0x6a1424, [0, 0.095, 0], [0.03, 1, 0.03]); },
    carte(L) { for (let i = 0; i < 5; i++) L.add('tinta', 'box', i % 2 ? 0xf6f0e0 : 0xe8dcc4, [(i - 2) * 0.017, 0.05 - Math.abs(i - 2) * 0.004, i * 0.0015], [0.052, 0.085, 0.0012], [0, 0, (2 - i) * 0.16]); },
    libro(L) { for (const k of [-1, 1]) { L.add('tinta', 'box', 0x6a2a20, [k * 0.075, 0, 0], [0.15, 0.012, 0.21], [0, 0, k * 0.2]); L.add('tinta', 'box', 0xf1e6c8, [k * 0.072, 0.012, 0], [0.136, 0.014, 0.195], [0, 0, k * 0.2]); } },
    sgabello(L) { L.add('tinta', 'box', 0x9c1430, [0, 0.47, 0], [0.46, 0.09, 0.4]); L.add('oro', 'box', OROC, [0, 0.415, 0], [0.48, 0.035, 0.42]); for (const a of [-0.2, 0.2]) for (const b of [-0.17, 0.17]) L.add('oro', 'vaso', OROC, [a, 0, b], [0.055, 0.41, 0.055]); },
    panca(L) { L.add('tinta', 'box', 0x5e4128, [0, 0.45, 0], [0.62, 0.07, 0.36]); for (const a of [-0.24, 0.24]) L.add('tinta', 'box', 0x4a321e, [a, 0.21, 0], [0.07, 0.42, 0.3]); },
    catena(L) { for (let i = 0; i < 7; i++) L.add('oro', 'toro', 0x55565a, [(i - 3) * 0.05, -0.05 * Math.cos((i - 3) * 0.45), 0], [0.03, 0.12, 0.03], [i % 2 ? 1.57 : 0, 0, 0]); },
    torcia(L) { L.add('tinta', 'asta', 0x5b3d24, [0, 0.12, 0], [0.018, 0.5, 0.018]); L.add('luce', 'sfera', 0xffb347, [0, 0.45, 0], [0.05, 0.11, 0.05]); L.add('luce', 'sfera', 0xfff0b0, [0, 0.42, 0], [0.026, 0.06, 0.026]); }
  },
  povero: L => new Proxy(L, { get: (t, k) => (k === 'griglia' ? (m, ...a) => t.griglia(m === 'oro' ? 'oro' : 'tinta', ...a) : k === 'quad' ? (m, ...a) => t.quad('tinta', ...a) : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) }),
  forma(k) { if (!this.forme[k]) { const s0 = seme, L = new Lotto(); this.FORME[k](L); this.forme[k] = L.gruppo(); seme = s0; } return this.forme[k].clone(); },
  POSE: { // oggetti in mano, e se si sta seduti
    violino: { o: ['violino', 'arco'] }, violone: { o: ['violino', 'arco'], siede: 'sgabello' }, flauto: { o: ['flauto'] }, tiorba: { o: ['tiorba'], siede: 'sgabello' }, brinda: { o: ['calice'] }, carte: { o: ['carte'], siede: 'sgabello' }, legge: { o: ['libro'] }, detenuto: { o: ['catena'], siede: 'panca' }, siede: { siede: 'sgabello' }, torcia: { o: ['torcia'] }, applaude: {}, fermo: {}, zappa: {}
  },
  crea(e) {
    const g = persona(e.asp), P = this.POSE[e.posa] || {}, n = { g, x: e.x, z: e.z, ry: e.ry, e, o: (P.o || []).map(k => this.forma(k)), t: caso2(e.x * 7, e.z * 3) * 9 }; g.rotation.y = e.ry; scena.add(g); if (e.posa === 'violone') n.o[0].scale.setScalar(3.1); for (const o of n.o) g.add(o);
    if (P.siede && !e.asp.donna) { const s = this.forma(P.siede); s.position.z = -0.06; g.add(s); } n.siede = !!P.siede; if (n.o.length) g.userData.fig.dita = 0.25; /* chi ha qualcosa in mano non apre le dita */ return n;
  },
  togli(e) { const n = this.vive.get(e); if (!n) return; smonta(n.g); this.vive.delete(e); },
  // l'oggetto o va da a (origine) verso b, con la faccia verso su
  punta(o, a, b, su) { const X = b.clone().sub(a).normalize(), Z = X.clone().cross(su).normalize(), Y = Z.clone().cross(X); this.M = this.M || new THREE.Matrix4(); this.M.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(this.M); o.position.copy(a); },
  suona: false,
  passo(dt) {
    let nate = QUIETE.si ? 1 : 0, musica1 = false; const m = modo !== 'titolo';
    for (const e of this.lista) {
      const r = e.x === e.qx && e.z === e.qz ? e.qr : (e.qx = e.x, e.qz = e.z, e.qr = stanzaIn(e.x, e.z)), vis = !r || gruppoVisibile(r), si = m && e.quando(); let n = this.vive.get(e);
      if (!si) { if (n && (!vis || dista(n) > 16 || e.subito)) this.togli(e); else if (n) this.anima(n, dt); continue; }
      if (!n) { if (!vis || nate++ > 0) continue; n = this.crea(e); this.vive.set(e, n); } else if (!vis) { n.g.visible = false; if ((n.via = (n.via || 0) + dt) > 20) this.togli(e); continue; }
      n.via = 0; if (/viol|flauto|tiorba/.test(e.posa) && r === stanzaOra) musica1 = true; if (!QUIETE.ferma(e.x, e.z)) this.anima(n, dt);
    }
    if (musica1 !== this.suona) { this.suona = musica1; if (!ballo) SUONI.balla = musica1; } else if (musica1 && !ballo) SUONI.balla = true;
  },
  anima(n, dt) {
    const e = n.e, g = n.g, f = g.userData.fig, B = f.ossa, k = f.o.scala || 1, b = (a, s, x, y, z, G1, gy, p) => SERVITU.braccio(B, s, x, y, z, G1, gy, p); posa(n, dt, false); if (!g.visible) return; n.t += dt; const t = n.t;
    if (n.siede) { if (f.o.donna) { B[OS.bacino].position.y = 0.6; g.position.y -= 0; } else { B[OS.bacino].position.y = 0.52 / k; B[OS.bacino].position.x = 0; for (const [i, s] of [[OS.cosciaS, 1], [OS.cosciaD, -1]]) { B[i].rotation.set(-1.5, 0, s * (e.posa === 'violone' ? 0.42 : 0.1)); B[i + 1].rotation.set(1.5, 0, 0); B[i + 2].rotation.set(0, s * 0.12, 0); } } }
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), mano = s => { const o = B[s > 0 ? OS.manoS : OS.manoD]; o.updateWorldMatrix(true, false); return g.worldToLocal(o.localToWorld(V3(0, -0.07, 0.01))); }, su = V3(0, 1, 0);
    const w = Math.sin(t * 3.74), w2 = Math.sin(t * 7.48);
    if (e.posa === 'violino') { b(0, 1, -1.0, 0, 0.3, -1.05 + 0.02 * w2, 0.15); b(0, -1, -0.95 + 0.1 * w, 0, -0.42 - 0.12 * w, -1.35 + 0.42 * w, 0.35); B[OS.testa].rotation.set(0.14, 0.42, -0.16); B[OS.busto].rotation.z += 0.03 * Math.sin(t * 1.87); const a = V3(0.1, 1.4 * k, 0.13), m1 = mano(1); this.punta(n.o[0], a.clone().lerp(m1, 0.42), m1, V3(0.25, 1, -0.1)); const corda = a.clone().lerp(m1, 0.46).add(V3(0, 0.055, 0)), m2 = mano(-1); this.punta(n.o[1], m2, corda, su); }
    else if (e.posa === 'violone') { b(0, 1, -1.25, 0, 0.25, -1.45 + 0.03 * w2, -0.35); b(0, -1, -0.62, 0, -0.35 - 0.16 * w, -0.72 + 0.12 * w, 0.25 + 0.3 * w); const giu = V3(0.0, 0.62, 0.42), alto = V3(0.09, 1.38, 0.16); this.punta(n.o[0], giu, alto, V3(0, 0.25, 1)); const corda = V3(0.0, 0.62, 0.6), m2 = mano(-1); this.punta(n.o[1], m2, corda, su); }
    else if (e.posa === 'flauto') { b(0, 1, -0.86, 0, 0.02, -1.35 + 0.015 * w2, -0.42); b(0, -1, -0.7, 0, -0.02, -1.2 - 0.015 * w2, 0.42); B[OS.testa].rotation.set(0.12 + 0.03 * w, 0, 0); this.punta(n.o[0], V3(0, 1.535 * k, 0.12), V3(0, 1.12 * k, 0.46), V3(0, 0.6, 1)); }
    else if (e.posa === 'tiorba') { b(0, 1, -0.5, 0, 0.5, -1.4 + 0.03 * w2, 0.1); b(0, -1, -0.62, 0, -0.3, -1.05 + 0.05 * w2, 0.95 + 0.06 * w); const m1 = mano(1); m1.x -= 0.01; m1.z += 0.02; this.punta(n.o[0], V3(-0.24, 0.62, 0.27), m1, V3(0, 0.25, 1)); } // il manico passa nella mano sinistra, la destra pizzica davanti alla rosa
    else if (e.posa === 'brinda') { const c = liscia(0.55, 0.95, Math.sin(t * 0.6)); b(0, -1, -0.5 - 0.5 * c, 0, -0.14, -1.2 - 0.65 * c, 0.3 * c, 0.1); n.o[0].position.copy(mano(-1)).add(V3(0, 0.02, 0.02)); }
    else if (e.posa === 'carte') { b(0, 1, -0.72, 0, 0.1, -1.05, -0.35); const c = liscia(0.8, 0.97, Math.sin(t * 0.7)); b(0, -1, -0.65 - 0.3 * c, 0, -0.1, -0.95 + 0.4 * c, 0.3); n.o[0].position.copy(mano(1)).add(V3(0, 0.03, 0.02)); n.o[0].rotation.set(-0.3, Math.PI, 0); }
    else if (e.posa === 'legge') { b(0, 1, -0.6, 0, 0.1, -1.15, -0.3); b(0, -1, -0.6, 0, -0.1, -1.15, 0.3); n.o[0].position.copy(mano(1)).lerp(mano(-1), 0.5).add(V3(0, 0.04, 0.03)); n.o[0].rotation.set(0.6, 0, 0); B[OS.testa].rotation.x += 0.28; }
    else if (e.posa === 'detenuto') { b(0, 1, -0.75, 0, 0.05, -0.7, -0.35); b(0, -1, -0.75, 0, -0.05, -0.7, 0.35); B[OS.busto].rotation.x += 0.28; n.o[0].position.copy(mano(1)).lerp(mano(-1), 0.5); }
    else if (e.posa === 'applaude') { const c = Math.abs(Math.sin(t * 7)); b(0, 1, -0.8, 0, 0.05, -1.15, -0.62 + 0.3 * c); b(0, -1, -0.8, 0, -0.05, -1.15, 0.62 - 0.3 * c); }
    else if (e.posa === 'torcia') { b(0, -1, -0.9, 0, -0.2, -1.2, 0); n.o[0].position.copy(mano(-1)); }
  }
};
// ---- l'orchestra di Lully ----
const MUSICI = [
  { tipo: 'violino1', abito: 0x5a2432, capelli: 0x2a1a10, grande: true, gile: 0xd8c49a }, { tipo: 'violino2', abito: 0x2c4468, capelli: 0x7a5230, grande: true, gile: 0xe4dcc8 }, { tipo: 'flauto', abito: 0x5a2432, capelli: 0x15100c, gile: 0xd8c49a }, { tipo: 'violone', abito: 0x2c4468, capelli: 0x9a8a78, grande: true, gile: 0xe4dcc8 },
  { tipo: 'tiorba', abito: 0x3f5a3c, capelli: 0x4a3018, gile: 0xd8c49a, baffi: true }, { tipo: 'violino3', abito: 0x6a4a24, capelli: 0x1c120c, grande: true, gile: 0xe4dcc8 }, { tipo: 'violino4', abito: 0x5a2432, capelli: 0xb8ab98, gile: 0xd8c49a }
];
const orchestra = (cx, cz, verso, passo = 1) => [['violino', -2.4, 0.5], ['violino', -1.5, 0.1], ['flauto', -0.55, -0.15], ['violone', 0.45, -0.2], ['tiorba', 1.45, 0.05], ['violino', 2.35, 0.5]].map(([posa, u, v], i) => { const c = Math.cos(verso), s = Math.sin(verso); return { asp: MUSICI[i], posa, x: cx + (u * c + v * s) * passo, z: cz + (-u * s + v * c) * passo, ry: verso - u * 0.12 }; });
COMPARSE.metti(() => { const p = passoOra(); return !!ballo || (!!p && p.t === 'ballo'); }, orchestra(-21, -5.2, 0, 1.05));
