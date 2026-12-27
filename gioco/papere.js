// PAPERE: le anatre dello stagno del villaggio. Due germani, due femmine brune e due bianche di cortile, con le stesse forme degli uccelli di animali.js.
// Nuotano piano verso un punto dello specchio d'acqua, si fermano, si lisciano le piume, mettono il becco sott'acqua, sbattono le ali; di notte dormono. Non si attraversano mai.
const PAPERE = (() => {
  const { sin, cos, PI, hypot, atan2, random, min, max, abs, exp } = Math, a1 = a => atan2(sin(a), cos(a)), fra = (a, b) => a + (b - a) * random();
  const X = 191, Z = 54.4, A = 3.1, B = 1.95, Y = 0.05, LARGO = 0.6, SPECIE = ['germano', 'anatra', 'papera']; // l'ellisse dove nuotano resta dentro i sassi della riva
  const U = [[-1.2, -0.5], [1.3, 0.6], [0.2, -0.9], [-0.4, 0.8], [2, -0.3], [-2.1, 0.3]].map(([x, z], i) => ({ i, k: SPECIE[i % 3], x: X + x, z: Z + z, y: Y, ry: i * 1.7, vel: 0, gira: 0, stato: 'sosta', t: 1 + i, da: 0, s: [1.04, 0.95, 1.08][i % 3] * (i > 2 ? 0.97 : 1), fase: i * 1.3, aperto: 0, giu: 0, lato: 0, px: 0, scia: 0, mx: X, mz: Z }));
  const dentro = (x, z, k = 1) => ((x - X) / (A * k)) ** 2 + ((z - Z) / (B * k)) ** 2;
  let onde = null, tQua = 5;
  function meta(u) { // un punto libero, meglio se davanti: le giravolte sono rare
    let m = null, b = 1e9; for (let i = 0; i < 14; i++) { const a = random() * 2 * PI, r = Math.sqrt(random()) * 0.94, x = X + cos(a) * A * r, z = Z + sin(a) * B * r, d = hypot(x - u.x, z - u.z); if (d < 0.9) continue; let c = abs(a1(atan2(x - u.x, z - u.z) - u.ry)) + random(); for (const o of U) if (o !== u) c += 2.5 * exp(-((hypot(o.x - x, o.z - z) / 0.7) ** 2)); const g = hypot(G.x - x, G.z - z); if (g < 1.6) c += 2; if (c < b) { b = c; m = [x, z]; } }
    if (m) { u.mx = m[0]; u.mz = m[1]; }
  }
  function cambia(u) {
    const q = random(); u.da = 0; if (buio > 0.6) { u.stato = 'dorme'; u.t = fra(20, 60); return; } if (u.stato !== 'nuota' && q < 0.8) { u.stato = 'nuota'; u.t = fra(6, 16); u.passo = fra(0.13, 0.27); meta(u); return; }
    [u.stato, u.t] = q < 0.4 ? ['sosta', fra(2, 6)] : q < 0.64 ? ['pesca', fra(2.5, 5)] : q < 0.88 ? ['liscia', fra(3, 7)] : ['sbatte', 1.7]; u.verso = random() < 0.5 ? -1 : 1;
  }
  // il segno che lasciano sull'acqua: due righe chiare che si aprono dietro la coda, e il bordo attorno al petto
  function prepara() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); g.lineCap = 'round';
    for (let r = 0; r < 4; r++) for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const t = i / 40; g.strokeStyle = `rgba(225,240,245,${(0.5 - r * 0.1) * (1 - t) ** 1.5 * min(1, i / 3)})`; g.lineWidth = 2.5 + 3 * t; const f = q => [64 + s * (13 + 46 * q - r * 9 * q), 36 + r * 26 + (212 - r * 26) * q]; g.beginPath(); g.moveTo(...f(t)); g.lineTo(...f(t + 0.028)); g.stroke(); }
    g.strokeStyle = 'rgba(225,240,245,.4)'; g.lineWidth = 3; g.beginPath(); g.ellipse(64, 62, 17, 42, 0, PI, 2 * PI); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = new THREE.PlaneGeometry(0.8, 1.6); p.rotateX(-PI / 2); p.rotateY(PI); p.translate(0, 0, -0.42);
    onde = new THREE.InstancedMesh(p, new THREE.MeshBasicMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), U.length); onde.frustumCulled = false; onde.renderOrder = 2; onde.setColorAt(0, new THREE.Color(1, 1, 1)); scena.add(onde);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  function nuota(u, dt) {
    u.da += dt; if ((u.t -= dt) <= 0 || (u.stato === 'nuota' && hypot(u.mx - u.x, u.mz - u.z) < 0.35)) cambia(u);
    let vuole = 0, dir = u.ry; const nu = u.stato === 'nuota'; if (nu) { dir = atan2(u.mx - u.x, u.mz - u.z); vuole = u.passo; }
    const g = hypot(G.x - u.x, G.z - u.z); if (g < 1.5 && u.stato !== 'nuota' && u.stato !== 'sbatte') { u.stato = 'nuota'; u.t = 5; u.passo = 0.34; meta(u); } // chi arriva alla riva le fa allontanare
    // chi ha davanti un'altra le gira attorno o rallenta
    if (nu) for (const o of U) if (o !== u) { const dx = o.x - u.x, dz = o.z - u.z, d = hypot(dx, dz); if (d > 1.15) continue; const a = a1(atan2(dx, dz) - u.ry); if (abs(a) > 1.5) continue; dir += (a > 0 ? -1 : 1) * 1.5 * (1.15 - d) / 0.55; vuole *= max(0.25, min(1, (d - LARGO) / 0.4)); }
    const e = a1(dir - u.ry), giro = nu ? max(-0.85, min(0.85, e * 1.4)) : 0; u.gira += (giro - u.gira) * min(1, dt * 2.5); u.ry += u.gira * dt; if (abs(e) > 1.2) vuole *= 0.5;
    const spinta = 1 + 0.22 * sin(tempoTot * 5.2 + u.fase); u.vel += (vuole * spinta - u.vel) * min(1, dt * (vuole > u.vel ? 1.6 : 0.8)); u.x += sin(u.ry) * u.vel * dt; u.z += cos(u.ry) * u.vel * dt; // le zampe spingono a colpetti
    const q = dentro(u.x, u.z); if (q > 1) { const k = 1 / Math.sqrt(q); u.x += ((X + (u.x - X) * k) - u.x) * min(1, dt * 4); u.z += ((Z + (u.z - Z) * k) - u.z) * min(1, dt * 4); if (nu && u.da > 1.5) { u.da = 0; meta(u); } }
    const V = { aperto: 0, giu: 0.05 * sin(tempoTot * 0.7 + u.fase), lato: 0.35 * sin(tempoTot * 0.37 + u.fase * 2), px: 0 }, s = u.stato;
    if (nu) { V.lato = u.gira * 0.5; V.giu = 0.06 * sin(tempoTot * 5.2 + u.fase); } else if (s === 'pesca') { V.giu = 1.25 + 0.12 * sin(tempoTot * 7); V.px = 0.13; V.lato = 0; } else if (s === 'liscia') { V.lato = u.verso * (2 + 0.16 * sin(tempoTot * 6)); V.giu = 0.55 + 0.1 * sin(tempoTot * 8.5); } else if (s === 'dorme') { V.lato = 2.5 * (u.i % 2 ? 1 : -1); V.giu = 0.62; } else if (s === 'sbatte') { V.aperto = min(1, min(u.da * 3, max(0, u.t) * 3)); V.px = -0.42 * V.aperto; }
    for (const k in V) u[k] += (V[k] - u[k]) * min(1, dt * (k === 'aperto' ? 9 : s === 'dorme' ? 1.2 : 3.5)); if (u.aperto < 0.02) u.aperto = 0;
    u.batte = u.aperto ? 0.25 + 0.75 * sin(tempoTot * 24) : 0; u.y = Y + 0.006 * sin(tempoTot * 1.7 + u.fase * 3) + 0.05 * u.aperto - 0.015 * max(0, u.px) * 4; u.rz = 0.03 * sin(tempoTot * 1.3 + u.fase) - 0.06 * u.gira;
  }
  function scosta() { for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const a = U[i], b = U[j], dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz) || 0.01, m = (LARGO - d) / 2; if (m > 0) { a.x -= dx / d * m; a.z -= dz / d * m; b.x += dx / d * m; b.z += dz / d * m; } } }
  function passo(dt, no) {
    const d = hypot(G.x - X, G.z - Z), si = !no && GRUPPI.borgo.visible && d < 58; for (const k of SPECIE) STORMI.apri(k); if (si) {
      if (!onde) prepara(); if (dt > 0 && !(modo === 'pausa' && !dialogo && !VR.attiva)) { const t = min(dt, 0.1); for (const u of U) nuota(u, t); scosta(); if ((tQua -= t) < 0) { tQua = fra(9, 26); if (buio < 0.6) ANIMALI.verso('qua', U[Math.floor(random() * U.length)], 0.7); } }
      const sf = max(0, min(1, (d - 48) / 10)); U.forEach((u, i) => { STORMI.metti(u.k, u, sf); u.scia += (min(1, u.vel / 0.22) - u.scia) * 0.05; E.set(0, u.ry, 0); M.compose(P.set(u.x, Y + 0.012, u.z), Q.setFromEuler(E), S1); onde.setMatrixAt(i, M); onde.setColorAt(i, C.setScalar(0.55 * u.scia * (1 - sf) * (1 - 0.75 * buio))); }); onde.instanceMatrix.needsUpdate = onde.instanceColor.needsUpdate = true;
    } if (onde) onde.visible = si; for (const k of SPECIE) STORMI.chiudi(k);
  }
  return { U, SPECIE, passo, dentro, LARGO };
})();
