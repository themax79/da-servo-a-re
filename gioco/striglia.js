// STRIGLIA: spazzolare Perla, la cavalla bianca della Grande Scuderia. La polvere e' uno strato steso sul fianco: sparisce solo dove passa la spazzola,
// e viene via bene se si segue il verso del pelo, dalla testa alla coda. Sul telefono si trascina il dito, sul PC anche con le frecce, nel visore si muove la mano.
// Il rilievo del fianco si calcola una volta sola, mentre si legge il pannello: durante il gesto non ci sono conti pesanti.
const STRIGLIA = (() => {
  const { sin, cos, PI, min, max, abs, hypot, round, floor, exp } = Math, C = { x: 131.7, z: -10.6 }, POSTO = { x: 130.7, z: -10.5 };
  const ZA = -0.94, ZB = 0.6, YA = 0.9, YB = 1.64, NU = 84, NV = 42, NN = (NU + 1) * (NV + 1), PUNTA = 0.052, PALMO = 0.0165, v3 = (x, y, z) => new THREE.Vector3(x, y, z); // nel posto del cavallo: z verso la testa, x verso chi spazzola
  let a = null, rilievo = null, barra = null; const tasti1 = {}, n1 = v3(), p1 = v3(), aa = v3(), bb = v3(), cc = v3(), dd = v3(), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), Q5 = new THREE.Quaternion();
  const zDi = i => ZA + (ZB - ZA) * i / NU, yDi = j => YA + (YB - YA) * j / NV, stretto = (v, da, al) => max(da, min(al, v));

  // ---- il fianco: per ogni punto, quanto sporge la pelle vera ----
  function misura() {
    if (rilievo && rilievo.bella === GRAFICA.bella) return rilievo; const H = new Float32Array(NN).fill(-1), L = GRAFICA.bella ? new LottoFine() : new Lotto(); A.cavallo(L, C.x, 0, C.z, PI, 0xe9e4da, 0xd8cfbd, false); const b = L.m.tinta, n = b.ix ? b.ix.length : b.p.length / 3, k = i => (b.ix ? b.ix[i] : i) * 3, du = (ZB - ZA) / NU, dv = (YB - YA) / NV;
    for (let t = 0; t < n; t += 3) {
      const i0 = k(t), i1 = k(t + 1), i2 = k(t + 2), z0 = C.z - b.p[i0 + 2], z1 = C.z - b.p[i1 + 2], z2 = C.z - b.p[i2 + 2], y0 = b.p[i0 + 1], y1 = b.p[i1 + 1], y2 = b.p[i2 + 1]; if (max(z0, z1, z2) < ZA || min(z0, z1, z2) > ZB || max(y0, y1, y2) < YA || min(y0, y1, y2) > YB) continue;
      const D = (z1 - z0) * (y2 - y0) - (z2 - z0) * (y1 - y0); if (abs(D) < 1e-10) continue; const x0 = C.x - b.p[i0], x1 = C.x - b.p[i1], x2 = C.x - b.p[i2];
      for (let j = max(0, Math.ceil((min(y0, y1, y2) - YA) / dv)); j <= min(NV, floor((max(y0, y1, y2) - YA) / dv)); j++) for (let i = max(0, Math.ceil((min(z0, z1, z2) - ZA) / du)); i <= min(NU, floor((max(z0, z1, z2) - ZA) / du)); i++) {
        const z = zDi(i), y = yDi(j), u = ((z - z0) * (y2 - y0) - (z2 - z0) * (y - y0)) / D, v = ((z1 - z0) * (y - y0) - (z - z0) * (y1 - y0)) / D; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; const x = x0 + u * (x1 - x0) + v * (x2 - x0), o = j * (NU + 1) + i; if (x > H[o]) H[o] = x; }
    }
    const N = new Float32Array(NN * 3), K = new Float32Array(NN), qui = (i, j) => H[stretto(j, 0, NV) * (NU + 1) + stretto(i, 0, NU)];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const o = j * (NU + 1) + i, gz = (qui(i + 1, j) - qui(i - 1, j)) / ((min(NU, i + 1) - max(0, i - 1)) * du), gy = (qui(i, j + 1) - qui(i, j - 1)) / ((min(NV, j + 1) - max(0, j - 1)) * dv), l = hypot(1, gz, gy); N[o * 3] = 1 / l; N[o * 3 + 1] = -gy / l; N[o * 3 + 2] = -gz / l; K[o] = H[o] < 0.05 ? 0 : liscia(0.3, 0.62, 1 / l) * liscia(0, 5, i) * liscia(0, 7, NU - i) * liscia(0, 4, j) * liscia(0, 3, NV - j); } // K: dove puo' stare la polvere, sfumata ai bordi
    return (rilievo = { bella: GRAFICA.bella, H, N, K });
  }
  function leggi(z, y, n) { // sporgenza e direzione della pelle in un punto qualsiasi
    const { H, N } = rilievo, u = stretto((z - ZA) / (ZB - ZA) * NU, 0, NU - 0.001), v = stretto((y - YA) / (YB - YA) * NV, 0, NV - 0.001), i = floor(u), j = floor(v), f = u - i, g = v - j, o = j * (NU + 1) + i, P = [o, o + 1, o + NU + 1, o + NU + 2], W = [(1 - f) * (1 - g), f * (1 - g), (1 - f) * g, f * g]; let h = 0; if (n) n.set(0, 0, 0); P.forEach((q, k) => { h += H[q] * W[k]; if (n) { n.x += N[q * 3] * W[k]; n.y += N[q * 3 + 1] * W[k]; n.z += N[q * 3 + 2] * W[k]; } }); if (n) n.normalize(); return h;
  }

  // ---- la polvere, la spazzola, i granelli che cadono ----
  function polvere() {
    const { H, N, K } = rilievo, P = new Float32Array(NN * 3), M = new Float32Array(NN * 3), U = new Float32Array(NN * 2), T = new Float32Array(NN * 4), S = new Float32Array(NN), ix = [], chiaro = tinta3(0xa58455), cupo = tinta3(0x6b4c2c);
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const o = j * (NU + 1) + i, z = zDi(i), y = yDi(j), m = nebula(z * 7 + 31, y * 7 + 12), f = nebula(z * 23 + 5, y * 23 + 40), e = 0.004; P.set([C.x - H[o] - N[o * 3] * e, y + N[o * 3 + 1] * e, C.z - z - N[o * 3 + 2] * e], o * 3); M.set([-N[o * 3], N[o * 3 + 1], -N[o * 3 + 2]], o * 3); U.set([z * 5, y * 5], o * 2); for (let c = 0; c < 3; c++) T[o * 4 + c] = chiaro[c] + (cupo[c] - chiaro[c]) * liscia(0.35, 0.75, m * 0.6 + f * 0.4); S[o] = K[o] * (0.6 + 0.4 * liscia(0.25, 0.6, m)); T[o * 4 + 3] = S[o] * 0.92; if (i < NU && j < NV && K[o] + K[o + 1] + K[o + NU + 1] + K[o + NU + 2] > 0) ix.push(o, o + NU + 1, o + 1, o + 1, o + NU + 1, o + NU + 2); }
    if (!MAT.polvere) { const t = tela(128, 128, g => { const D = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const f = caso2(i % 128, floor(i / 128) + 300), k = 226 + 29 * f; D.data[i * 4] = k; D.data[i * 4 + 1] = k; D.data[i * 4 + 2] = k; D.data[i * 4 + 3] = 178 + 52 * caso2(i % 128 + 200, floor(i / 128)); } g.putImageData(D, 0, 0); }); MAT.polvere = new THREE.MeshLambertMaterial({ vertexColors: true, map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); const c = new THREE.BufferAttribute(T, 4); c.setUsage(THREE.DynamicDrawUsage); g.setAttribute('color', c); g.setIndex(ix); const m = new THREE.Mesh(g, MAT.polvere); m.renderOrder = 2; let tot = 0; for (const s of S) tot += s; return { m, S, tot, resta: tot };
  }
  function disegna(L) { // dorso di legno, crini e cinghia di cuoio. Dorso nel palmo (x = 0), crini verso +x, lunga lungo y
    const ov = (g, w, l) => [Math.sign(cos(g)) * Math.pow(abs(cos(g)), 0.75) * l, Math.sign(sin(g)) * Math.pow(abs(sin(g)), 0.75) * w], D = [[0, 0, 0], [0, 0.03, 0.078], [0.004, 0.036, 0.086], [0.017, 0.037, 0.087], [0.022, 0.034, 0.083], [0.022, 0, 0]];
    L.griglia('tinta', 28, 5, (u, v) => { const [x, w, l] = D[round(v * 5)], [y, z] = ov(u * 6.28318, w, l); return [x, y, z]; }, (u, v) => scuro(0x8a5228, 0.8 + 0.3 * nebula(sin(u * 6.28) * 2 + 4, v * 3)), true);
    for (let i = -6; i <= 6; i++) for (let j = -2; j <= 2; j++) { if ((i / 6.8) ** 2 + (j / 2.7) ** 2 > 1) continue; const k = caso2(i + 9, j + 5); L.add('tinta', 'box', scuroHex(0x3a2a1c, 0.8 + 0.7 * k), [0.0365, i * 0.0122, j * 0.0128], [0.0305, 0.0098, 0.0104], [0, (k - 0.5) * 0.14 - j * 0.03, i * 0.02]); }
    L.griglia('tinta', 1, 12, (u, v) => { const g = PI * v; return [0.008 - 0.052 * sin(g), (u - 0.5) * 0.034, cos(g) * 0.041]; }, () => tinta3(0x5a3219)); L.griglia('tinta', 1, 12, (u, v) => { const g = PI * v; return [0.008 - 0.055 * sin(g), (0.5 - u) * 0.034, cos(g) * 0.043]; }, () => tinta3(0x6d4022));
  }
  function cassetta(L, x, z) { // su uno sgabello contro la mangiatoia: le spazzole di Étienne
    ost(x, z, 0.56, 0.4); const B = (c, p, s) => L.add('tinta', 'box', c, p, s), W = 0x8a5a32, K = 0x6b4323; L.qui(x, 0, z, 0, () => {
      B(K, [0, 0.5, 0], [0.56, 0.045, 0.36]); for (const i of [-1, 1]) for (const j of [-1, 1]) B(K, [i * 0.23, 0.24, j * 0.13], [0.05, 0.48, 0.05]); B(W, [0, 0.535, 0], [0.46, 0.02, 0.28]); for (const j of [-1, 1]) B(W, [0, 0.59, j * 0.135], [0.46, 0.12, 0.016]); for (const i of [-1, 1]) B(W, [i * 0.225, 0.59, 0], [0.016, 0.12, 0.27]);
      for (const [px, rz] of [[-0.12, 0.08], [0.02, -0.1]]) if (L.griglia) { const b = L.base.clone(); L.base.multiply(M4.makeTranslation(px, 0.665, 0)).multiply(new THREE.Matrix4().makeRotationZ(-PI / 2 + rz)).multiply(new THREE.Matrix4().makeRotationX(PI / 2)); disegna(L); L.base.copy(b); } else { B(0x8a5228, [px, 0.655, 0], [0.075, 0.022, 0.17]); B(0x3a2a1c, [px, 0.63, 0], [0.066, 0.03, 0.155]); }
      B(0xc9a45c, [0.15, 0.62, 0], [0.06, 0.12, 0.2]); });
  }
  function spazzola() { if (!MAT.striglia_tinta) MAT.striglia_tinta = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); const L = new LottoFine(); disegna(L); const g = L.gruppo('striglia_'); g.traverse(o => { o.frustumCulled = false; }); return g; }
  function granelli() { const n = 70, g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3).fill(-50), 3); g.setAttribute('position', p); if (!MAT.granelli) MAT.granelli = new THREE.PointsMaterial({ color: 0x9a7a50, size: 0.011, transparent: true, opacity: 0.75, depthWrite: false }); const m = new THREE.Points(g, MAT.granelli); m.frustumCulled = false; return { m, p, v: Array.from({ length: n }, () => [0, 0, 0, 0]), i: 0 }; }

  // ---- cominciare e finire ----
  function apri(p) {
    if (!oggettoGiusto(p)) return; const vr = !!VR.attiva; pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.spiega)}</p><p>${vr ? 'Appoggia la spazzola sul fianco e muovi la mano. Il pulsante B smette.' : 'Trascina il dito, o il mouse, per muovere la spazzola. Vanno bene anche le frecce.'}</p><button class="forte" data-ok="1">Comincio</button>`, b => { if (b.dataset.ok) comincia(p); });
    setTimeout(() => { if (passoOra() === p) prepara(p); }, 60); // i conti si fanno mentre si legge
  }
  function prepara(p) { misura(); if (a && a.p === p && a.bella === GRAFICA.bella) return; via(); a = { p, bella: GRAFICA.bella, ...polvere(), gr: granelli(), sp: spazzola() }; a.sp.visible = false; scena.add(a.m, a.gr.m, a.sp); MANO_PRONTA.prepara(); }
  function comincia(p) {
    chiudi(); if (passoOra() !== p || modo !== 'gioco') return; prepara(p); EVO.chiudiMenu(); ferma(); Object.assign(a, { attiva: true, t: 0, z: 0.3, y: 1.38, vz: 0.3, vy: 1.38, da: { x: G.x, z: G.z, yaw: G.yaw, pitch: G.pitch }, fine: 0, suona: 0, consiglio: 0, contro: 0, mossa: 0, dito: null });
    modo = 'striglia'; $('hud').hidden = true; faro.visible = false; if (mano) mano.visible = false; a.sp.visible = true; for (const k in tasti1) delete tasti1[k];
    if (VR.attiva) { G.x = 130.55; G.z = C.z + 0.1; G.yaw = -PI / 2; avviso('Appoggia la spazzola sul fianco di Perla'); } else mostra();
    a.mano = manoCarezzevole(); a.mano.visible = false; a.mano.children[1].visible = !VR.attiva; scena.add(a.mano); a.sp.position.set(PALMO, -0.088, 0); a.sp.rotation.set(0, 0, 0); a.mano.children[0].add(a.sp);
    SUONI.effetto('prendi');
  }
  function smetti() { // si puo' riprendere da dove si era
    if (!a || !a.attiva) return; a.attiva = false; a.sp.visible = false; scena.add(a.sp); if (a.mano) { scena.remove(a.mano); a.mano.visible = a.mano.children[1].visible = true; a.mano.children[0].scale.z = 1; if (!MANO_PRONTA.g) { MANO_PRONTA.g = a.mano; MANO_PRONTA.grado = gradoDi(st.punti); MANO_PRONTA.bella = GRAFICA.bella; } a.mano = null; }
    if (barra) barra.hidden = true, barra.style.display = 'none'; $('hud').hidden = false; if (modo === 'striglia') modo = 'gioco'; if (!VR.attiva) G.pitch = 0; if (mano) mano.visible = true; aggiornaMano(); hud();
  }
  function via() { if (!a) return; smetti(); scena.remove(a.m, a.gr.m, a.sp); a.m.geometry.dispose(); a.gr.m.geometry.dispose(); a.sp.traverse(o => o.geometry && o.geometry.dispose()); a = null; }
  function finito() { const p = a.p; via(); if (passoOra() !== p) return; st.compito.zaino = null; aggiornaMano(); SUONI.effetto('bene'); if (p.r) avviso(p.r, 'bene'); avanti(); }

  // ---- sullo schermo ----
  function mostra() {
    if (!barra) {
      barra = document.createElement('div'); barra.id = 'striglia'; barra.style.cssText = 'position:fixed;inset:0;z-index:4;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none';
      barra.innerHTML = '<div style="position:absolute;left:50%;top:calc(14px + var(--t,0px));transform:translateX(-50%);width:min(420px,calc(100% - 150px));padding:10px 14px;border-radius:14px;background:rgba(20,35,90,.88);color:#fff;font-size:17px;text-align:center;pointer-events:none"><span id="strTesto" aria-live="polite"></span><div id="strBarra" role="progressbar" aria-label="Quanto è pulita Perla" aria-valuemin="0" aria-valuemax="100" style="height:10px;margin-top:8px;border-radius:5px;background:rgba(255,255,255,.22);overflow:hidden"><b style="display:block;height:100%;width:0;background:var(--oro)"></b></div></div><button id="strVia" style="position:absolute;right:calc(14px + var(--r,0px));bottom:calc(22px + var(--b,0px));min-height:48px;padding:8px 18px;font-size:17px">Smetti</button>';
      document.body.append(barra); $('strVia').addEventListener('click', smetti);
      barra.addEventListener('pointerdown', e => { if (e.target.id === 'strVia' || !a || a.dito) return; a.dito = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { barra.setPointerCapture(e.pointerId); } catch (x) { /* dito gia' alzato */ } });
      barra.addEventListener('pointermove', e => { const d = a && a.dito; if (!d || d.id !== e.pointerId) return; const k = 2 * tanFov() * 0.95 / innerHeight; spingi(-(e.clientX - d.x) * k, -(e.clientY - d.y) * k); d.x = e.clientX; d.y = e.clientY; }); // destra dello schermo = verso la coda
      for (const k of ['pointerup', 'pointercancel']) barra.addEventListener(k, e => { if (a && a.dito && a.dito.id === e.pointerId) a.dito = null; });
    }
    barra.hidden = false; barra.style.display = 'block'; scrivi('Dalla testa verso la coda, seguendo il pelo');
  }
  const tanFov = () => Math.tan(camera.fov * PI / 360), scrivi = t => { const e = $('strTesto'); if (e && e.textContent !== t) e.textContent = t; };
  const spingi = (dz, dy) => { a.vz = stretto(a.vz + dz, ZA + 0.05, ZB - 0.08); a.vy = stretto(a.vy + dy, YA + 0.07, YB - 0.06); };
  addEventListener('keydown', e => { if (modo !== 'striglia' || VR.attiva) return; if (e.code === 'Escape') { e.preventDefault(); return void smetti(); } if (/^Arrow/.test(e.code)) { e.preventDefault(); tasti1[e.code] = true; } }); addEventListener('keyup', e => { delete tasti1[e.code]; });

  // ---- la spazzola passa: la polvere viene via sotto i crini ----
  function strofina(z0, y0, z1, y1) {
    const l = hypot(z1 - z0, y1 - y0); if (l < 0.0015) return 0; const { S, m } = a, K = rilievo.K, verso = ((z0 - z1) + max(0, y0 - y1) * 0.8) / l, forza = 6.5 * (verso > 0.1 ? 1 : 0.28), passi = Math.ceil(l / 0.03), T = m.geometry.attributes.color; let tolta = 0, da = NN, al = 0; a.contro += verso > 0.1 ? -l : l; a.contro = stretto(a.contro, 0, 2.4);
    for (let q = 1; q <= passi; q++) { const z = z0 + (z1 - z0) * q / passi, y = y0 + (y1 - y0) * q / passi, i0 = max(0, floor((z - 0.13 - ZA) / (ZB - ZA) * NU)), i1 = min(NU, i0 + round(0.26 / (ZB - ZA) * NU) + 1), j0 = max(0, floor((y - 0.14 - YA) / (YB - YA) * NV)), j1 = min(NV, j0 + round(0.28 / (YB - YA) * NV) + 1);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = j * (NU + 1) + i; if (!S[o]) continue; const w = liscia(1, 0.55, hypot((zDi(i) - z) / 0.125, (yDi(j) - y) / 0.135)), v = min(S[o], w * forza * l / passi * (K[o] || 1)); if (v <= 0) continue; S[o] -= v; if (S[o] < 0.012) S[o] = 0; tolta += v; T.array[o * 4 + 3] = S[o] * 0.92; if (o < da) da = o; if (o > al) al = o; } }
    if (al >= da) { T.clearUpdateRanges(); T.addUpdateRange(da * 4, (al - da + 1) * 4); T.needsUpdate = true; a.resta = max(0, a.resta - tolta); } return tolta;
  }
  function cadono(dt, z, y, h, quanti) {
    const { p, v, m } = a.gr; for (let q = 0; q < quanti; q++) { const i = a.gr.i = (a.gr.i + 1) % v.length; p.setXYZ(i, C.x - h - 0.015, y + (Math.random() - 0.5) * 0.15, C.z - z + (Math.random() - 0.5) * 0.12); v[i] = [-0.1 - Math.random() * 0.25, 0.1 + Math.random() * 0.2, (Math.random() - 0.5) * 0.35, 0.9]; }
    for (let i = 0; i < v.length; i++) { const w = v[i]; if (w[3] <= 0) continue; w[3] -= dt; w[1] -= 1.7 * dt; if (w[3] <= 0) { p.setY(i, -50); continue; } p.setXYZ(i, p.getX(i) + w[0] * dt, max(0.02, p.getY(i) + w[1] * dt), p.getZ(i) + w[2] * dt); } p.needsUpdate = true; void m;
  }
  function posaMano(z, y, dt) { // la mano sta sul dorso della spazzola, il gomito in basso a destra: si vede solo un pezzo di braccio
    const h = leggi(z, y, n1); p1.set(C.x - h, y, C.z - z); aa.set(-n1.x, n1.y, -n1.z); const [palmo, manica] = a.mano.children, s = sin(G.yaw), c = cos(G.yaw); dd.set(G.x + c * 0.3 + s * 0.05, G.y + ALTEZZA_OCCHI - 0.5, G.z - s * 0.3 + c * 0.05); bb.copy(p1).sub(dd); bb.y += 0.12; bb.addScaledVector(aa, -bb.dot(aa)).normalize(); // bb: le dita
    cc.copy(aa).negate(); bb.negate(); M4.makeBasis(cc, bb, n1.crossVectors(cc, bb)); Q4.setFromRotationMatrix(M4); p1.addScaledVector(aa, PALMO + PUNTA + (a.su || 0)).addScaledVector(bb, 0.088); const k = a.mano.visible ? min(1, dt * 14) : 1; palmo.quaternion.slerp(Q4, k); palmo.position.copy(p1); a.mano.visible = true;
    bb.copy(dd).sub(p1).normalize(); cc.set(1, 0, 0).applyQuaternion(palmo.quaternion); cc.addScaledVector(bb, -cc.dot(bb)).normalize(); manica.quaternion.setFromRotationMatrix(M4.makeBasis(cc, bb, n1.crossVectors(cc, bb))); manica.position.copy(p1); return h;
  }
  const MANOV = new THREE.Matrix4().set(0, 0, -1, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1), braccioV = new THREE.Object3D(); // dal controller alla mano: palmo in giu', dita in avanti
  function posaVisore() { // la mano con la spazzola segue quella vera; vicino al fianco si appoggia al pelo e non ci entra
    const M = VR.corredo.mani.filter(m => m.src), m = M.find(m => m.src.handedness === 'right') || M[0], palmo = a.mano.children[0]; a.mano.visible = !!m; a.chi = m || null; if (!m) return null; const nuda = m.src.hand && m.nuda, o = nuda ? m.nuda.polso : m.m; o.updateWorldMatrix(true, false); o.localToWorld(aa.set(0, -0.03, nuda ? -0.09 : -0.05)); o.getWorldQuaternion(Q4).multiply(Q5.setFromRotationMatrix(MANOV));
    const x = C.x - aa.x, y = aa.y - altezza(stanzaOra, G.x, G.z), z = C.z - aa.z, dentro = z > ZA && z < ZB && y > YA && y < YB, h = dentro ? leggi(z, y, n1) : -1, l = x - h - PUNTA; let tocca = null;
    if (dentro && h > 0.05 && l < 0.12 && l > -0.3) { cc.set(n1.x, -n1.y, n1.z); /* verso la pelle, nel mondo */ bb.set(0, 1, 0).applyQuaternion(Q4); const T = VR.attiva.testa, lato = m.src.handedness === 'left' ? -0.27 : 0.27; p1.set(T.x + cos(G.yaw) * lato - aa.x, T.y - 0.5 - aa.y, T.z - sin(G.yaw) * lato - aa.z).normalize(); bb.multiplyScalar(0.35).addScaledVector(p1, 0.65); bb.addScaledVector(cc, -bb.dot(cc)).normalize(); Q5.setFromRotationMatrix(M4.makeBasis(cc, bb, dd.crossVectors(cc, bb))); Q4.slerp(Q5, liscia(0.12, 0.02, l)); if (l < 0.03) { aa.set(C.x - h, aa.y, C.z - z).addScaledVector(cc, -PUNTA); tocca = { z, y, h, m }; } }
    palmo.scale.z = m.src.handedness === 'left' ? -1 : 1; palmo.quaternion.copy(Q4); palmo.position.copy(aa).sub(p1.set(PALMO, -0.088, 0).applyQuaternion(Q4)); return tocca;
  }
  function vestiVisore() { // la manica del corpo arriva a questo polso, e la mano di prima si nasconde
    posaVisore(); a.mano.updateMatrixWorld(true); const m = a.chi; if (!m) return; m.raggio.visible = m.punto.visible = false; if (!IO.g || !IO.g.visible) return; const s = m.src.handedness === 'left' ? 1 : -1; braccioV.position.copy(a.mano.children[0].position).add(p1.set(0, -0.028, 0).applyQuaternion(Q4)); braccioV.position.y += 0.012; braccioV.position.z -= 0.1; braccioV.updateMatrixWorld(true); ioBraccio(s, braccioV, IO.k); const O = IO.g.userData.fig.ossa[s > 0 ? OS.manoS : OS.manoD]; O.scale.setScalar(0.001); O.updateMatrixWorld(true); if (m.nuda) m.nuda.visible = false;
  }
  function passo(dt) {
    if (!a || !a.attiva) return; if (passoOra() !== a.p) return void via(); a.t += dt; const vr = !!VR.attiva, z0 = a.z, y0 = a.y; let l = 0, tolta = 0, h = 0;
    if (vr) { const c = posaVisore(); if (c) { if (a.toccava) { l = hypot(c.z - z0, c.y - y0); if (l < 0.25) tolta = strofina(z0, y0, c.z, c.y); } a.z = c.z; a.y = c.y; h = c.h; if (tolta > 0.05 && (a.scossa = (a.scossa || 0) - dt) <= 0) { a.scossa = 0.07; vibraVR(c.m, 0.16, 30); } } a.toccava = !!c; }
    else {
      const v = 0.75 * dt; if (!a.fine) spingi(((tasti1.ArrowLeft ? 1 : 0) - (tasti1.ArrowRight ? 1 : 0)) * v, ((tasti1.ArrowUp ? 1 : 0) - (tasti1.ArrowDown ? 1 : 0)) * v); const k = min(1, dt * 16); a.z += (a.vz - a.z) * k; a.y += (a.vy - a.y) * k;
      const e = liscia(0, 0.8, a.t), qz = C.z - stretto(a.z, -0.75, 0.42) * 0.8; G.x = a.da.x + (POSTO.x - a.da.x) * e; G.z = a.t < 0.8 ? a.da.z + (qz - a.da.z) * e : G.z + (qz - G.z) * min(1, dt * 3.5); const d = Math.atan2(sin(-PI / 2 - G.yaw), cos(-PI / 2 - G.yaw)); G.yaw += d * (a.t < 0.8 ? min(1, dt * 7) : min(1, dt * 12)); G.pitch += (-0.42 - G.pitch) * min(1, dt * 6); a.su = 0.12 * (1 - liscia(0.6, 1, a.t));
      if (a.t > 0.95) { l = hypot(a.z - z0, a.y - y0); tolta = strofina(z0, y0, a.z, a.y); } h = leggi(a.z, a.y); }
    cadono(dt, a.z, a.y, h, tolta > 0.02 ? min(4, Math.ceil(tolta * 2.5)) : 0); a.suona -= dt; if (l / max(dt, 0.001) > 0.12 && a.suona <= 0) { a.suona = 0.2; ANIMALI.verso('spazzola', C, 1); }
    const q = 1 - a.resta / a.tot, pc = min(100, round(q / 0.88 * 100)); if (pc !== a.pc) { a.pc = pc; if (!vr && barra) { $('strBarra').firstChild.style.width = pc + '%'; $('strBarra').setAttribute('aria-valuenow', pc); } if (vr) for (const s of [50, 80]) if (pc >= s && (a.detto || 0) < s) { a.detto = s; avviso(s === 50 ? 'Perla è pulita a metà' : 'Manca poco: guarda i bordi'); } }
    if (!a.fine) { a.consiglio -= dt; if (a.contro > 1.9 && a.consiglio <= 0) { a.consiglio = 5; a.contro = 0; vr ? avviso('Segui il pelo: dalla testa verso la coda') : scrivi('Così è contropelo: vai verso la coda'); } else if (!vr && a.consiglio <= 0) scrivi(pc > 75 ? 'Manca poco: guarda i bordi' : 'Dalla testa verso la coda, seguendo il pelo'); if (q >= 0.88) { a.fine = 0.001; ANIMALI.verso('sbuffo', C, 1); if (!vr) scrivi('Perla sbuffa, contenta'); } }
    else { a.fine += dt; const T = a.m.geometry.attributes.color, f = max(0, 1 - a.fine / 0.7); for (let i = 0; i < NN; i++) T.array[i * 4 + 3] = a.S[i] * 0.92 * f; T.clearUpdateRanges(); T.needsUpdate = true; if (a.fine > 1.5) return void finito(); }
  }
  function dopo(dt) { if (a && a.attiva && a.mano && VR.attiva) vestiVisore(); else if (a && a.attiva && a.mano) { posaMano(a.z, a.y, dt); a.mano.updateMatrixWorld(true); } } // dopo che la vista si e' mossa
  return { cassetta, apri, passo, dopo, smetti, via, disegna, get attiva() { return !!(a && a.attiva); }, get stato() { return a; }, spingi };
})();
ATTIVITA.striglia = ['Spazzola Perla', STRIGLIA.apri]; TEMPI.striglia = 60;
OGGETTI.spazzola = L => { const B = L.base.clone(); L.base.multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(-0.07, 0, 0)); STRIGLIA.disegna(L); L.base.copy(B); };
