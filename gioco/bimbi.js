// BIMBI: i tre bambini vicino allo stagno del villaggio. Prima erano statue: ora chiacchierano guardandosi intorno, vanno a vedere le papere, si rincorrono, fanno il girotondo, spingono il cerchio col bastoncino e fanno girare la trottola.
// Girano tutta la piazza attorno allo stagno, cambiano posto a caso, si inseguono e non si fermano mai davanti a una porta; quando devi portargli il pane ti aspettano insieme. Va caricato dopo comparse.js.
const BIMBI = (() => {
  const { sin, cos, PI, hypot, atan2, random, min, max, abs, floor } = Math, a1 = a => atan2(sin(a), cos(a)), fra = (a, b) => a + (b - a) * random();
  const FULCRO = [191.6, 59.6], CASA = [...FULCRO], ZONA = [183.2, 49, 203.6, 61.2], POSTI = [[186, 58.8], FULCRO, [195.2, 59.3], [200.2, 58.6], [184.8, 54], [200.6, 53.2]], // CASA: dove si ritrovano, ogni volta un posto diverso
    USCIO = (x, z) => abs(x - 188.5) < 1.7 && z > 58.9, RAGGIO = 0.22, vivi = []; let gioco = 'insieme', t = 9, capo = 0, giro = 0;
  function nasce() {
    [[190.8, 59.6, 0x8a6a4a, false], [191.6, 60.2, 0x6a7a8a, true], [192.4, 59.5, 0x7a5a3a, false]].forEach(([x, z, abito, donna], i) => { const g = persona({ abito, donna, corti: true, capelli: donna ? 0xb58a52 : 0x5a3a20, cuffia: donna, capo: donna ? 'trecce' : undefined, scala: donna ? 0.62 : 0.68, sotto: 0xe6dcc0, dettagli: 0xb0a898 }); scena.add(g); g.rotation.y = PI; vivi.push({ i, g, x, z, ry: PI, vuole: PI, meta: null, vel: 0, tg: 2 + i, gesto: null, forza: 0, sguardo: 1 + i * 1.3, tm: 0 }); });
  }
  const libero = (x, z, u) => puoStare(x, z, RAGGIO) && hypot(x - G.x, z - G.z) > 0.55 && !passanti.some(p => hypot(p.x - x, p.z - z) < 0.6) && !vivi.some(o => o !== u && hypot(o.x - x, o.z - z) < 0.42 && hypot(o.x - x, o.z - z) < hypot(o.x - u.x, o.z - u.z)) && !ANIMALI.occupa(x, z, 0.15);
  const dritto = (u, x, z) => { const l = hypot(x - u.x, z - u.z), n = max(1, Math.ceil(l / 0.2)); for (let k = 1; k <= n; k++) if (!puoStare(u.x + (x - u.x) * k / n, u.z + (z - u.z) * k / n, RAGGIO)) return false; return true; };
  let NODI = null; // da un posto all'altro girando intorno allo stagno
  function vai1(u, x, z) {
    u.via = []; u.fine = [x, z]; if (dritto(u, x, z)) { u.meta = [x, z]; return true; }
    if (!NODI) NODI = POSTI.map(p => POSTI.map((q, j) => (dritto({ x: p[0], z: p[1] }, q[0], q[1]) ? j : -1)).filter(j => j >= 0 && POSTI[j] !== p));
    const fila = POSTI.map((p, i) => i).filter(i => dritto(u, ...POSTI[i])).sort((i, j) => hypot(POSTI[i][0] - x, POSTI[i][1] - z) - hypot(POSTI[j][0] - x, POSTI[j][1] - z)), da = {}; fila.forEach(i => (da[i] = -1));
    for (let k = 0; k < fila.length; k++) { const i = fila[k]; if (dritto({ x: POSTI[i][0], z: POSTI[i][1] }, x, z)) { const v = [[x, z]]; for (let j = i; j >= 0; j = da[j]) v.unshift(POSTI[j].slice()); u.meta = v.shift(); u.via = v; return true; } for (const j of NODI[i]) if (da[j] === undefined) { da[j] = i; fila.push(j); } }
    u.meta = null; return false;
  }
  function punto(u, prova) { let n = 0; for (let k = 0; k < 24 && n < 4; k++) { const [x, z] = prova(k); if (x > ZONA[0] && x < ZONA[2] && z > ZONA[1] && z < ZONA[3] && !USCIO(x, z) && puoStare(x, z, 0.3) && ANIMALI.portaLibera(x, z, 1.7)) { n++; if (vai1(u, x, z)) return true; } } u.meta = null; u.via = []; return false; }
  const attorno = (u, r) => punto(u, k => { const a = u.i * 2.094 + 0.5 + k * 0.26; return [CASA[0] + sin(a) * r, CASA[1] + 0.3 + cos(a) * r]; });
  const compito = () => { const p = passoOra(); return !!(p && p.t === 'usa' && p.punti && p.punti.includes('bimbi')); };
  function cambia(forza) {
    const notte1 = buio > 0.6, q = random(); if (notte1 || compito()) { gioco = 'insieme'; t = 12; CASA.splice(0, 2, ...FULCRO); } else if (gioco !== 'insieme') { gioco = 'insieme'; t = fra(6, 13); CASA.splice(0, 2, ...POSTI[floor(random() * POSTI.length)]); } else { gioco = q < 0.12 ? 'papere' : q < 0.5 ? 'rincorsa' : q < 0.6 ? 'girotondo' : q < 0.82 ? 'cerchio' : 'trottola'; t = gioco === 'papere' ? fra(12, 20) : gioco === 'rincorsa' ? fra(14, 26) : fra(12, 17); }
    if (forza) { gioco = forza; t = 12; } capo = floor(random() * 3); giro = 0; fase = ''; for (const u of vivi) { u.meta = null; u.via = []; u.tm = 0; u.giuV = 0; u.pausa = fra(1, 4); u.scatto = random() < 0.45; u.mossa = null; if (gioco === 'insieme' || gioco === 'girotondo') attorno(u, 0.72); if (gioco === 'papere') punto(u, k => [190 + (u.i - 1) * 0.95 + (k % 5 - 2) * 0.3, 58.6 + floor(k / 5) * 0.25]); }
    if (gioco === 'cerchio' || gioco === 'trottola') { t = 45; inizia1(gioco); }
  }
  // ---- il cerchio, il bastoncino e la trottola: stanno sempre in piazza. A terra quando nessuno li usa; un bambino si abbassa, li prende, e alla fine ricadono dove sono ----
  const RC = 0.3, AVANTI = 0.56, PISTA = { x: 193.8, z: 59.5, rx: 3.9, rz: 1.35 }, C = { x: 191.3, z: 60.8, ry: 0, piega: PI / 2, gira: 0, cade: 0, lato: 1 }, S1 = { w: 0, x: 190.8, z: 60.6, ry: 1.1 }, T1 = { x: 186.2, z: 58.8, piega: 1.07, prec: 0.6, gira: 0, vel: 0, t: 0 }; let fase = '', tf = 0, senso = 1;
  Object.assign(COMPARSE.FORME, {
    cerchio(L) { L.griglia('tinta', 40, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, q = RC - 0.006 + 0.006 * cos(b); return [0.012 * sin(b), sin(a) * q, cos(a) * q]; }, u => scuro(0xa8703a, u < 0.03 || u > 0.97 ? 0.5 : 0.9 + 0.12 * sin(u * 37)), true); },
    bastoncino(L) { L.add('tinta', 'asta', 0x7a5230, [0, 0, 0.1], [0.008, 0.4, 0.008], [PI / 2, 0, 0]); },
    trottola(L) { const P = [[0, 0], [0.005, 0.004], [0.007, 0.022], [0.026, 0.045], [0.05, 0.076], [0.055, 0.09], [0.05, 0.1], [0.02, 0.106], [0.008, 0.11], [0.0075, 0.14], [0, 0.143]]; L.griglia('tinta', 18, P.length - 1, (u, v) => { const [q, y] = P[Math.round(v * (P.length - 1))], a = u * 2 * PI; return [sin(a) * q, y, cos(a) * q]; }, (u, v) => (v > 0.75 || v < 0.25 ? 0x8a5a2e : Math.floor(u * 6) % 2 ? 0xb3302c : 0xe8cf8a), true); }
  });
  function giocattoli() { const b = GRUPPI.borgo; C.g = COMPARSE.forma('cerchio'); C.g.rotation.order = 'YZX'; S1.g = COMPARSE.forma('bastoncino'); T1.m = COMPARSE.forma('trottola'); T1.g = new THREE.Group(); T1.g.rotation.order = 'YZX'; T1.g.add(T1.m); b.add(C.g, S1.g, T1.g); }
  const gx = u => u.x + sin(u.ry) * AVANTI, gz = u => u.z + cos(u.ry) * AVANTI;
  function basta() { fase = ''; gioco = 'insieme'; t = fra(5, 10); for (const u of vivi) { u.giuV = 0; u.mossa = null; u.meta = null; u.via = []; u.pausa = fra(0.5, 2.5); u.scatto = random() < 0.5; } CASA.splice(0, 2, ...POSTI[floor(random() * POSTI.length)]); }
  function vicino(u, o, d) { return punto(u, k => { const a = atan2(u.x - o.x, u.z - o.z) + (k % 2 ? 1 : -1) * (k * 0.13 + (u.prove || 0) * 0.55); return [o.x + sin(a) * d, o.z + cos(a) * d]; }); }
  function inizia1(q) { const O = q === 'cerchio' ? C : T1; capo = random() < 0.5 ? 0 : 2; const u = vivi[capo]; fase = 'va'; tf = 0; u.prove = 0; if (!vicino(u, O, q === 'cerchio' ? AVANTI : 0.42)) return basta(); u.arriva = u.fine.slice(); for (const o of vivi) o.scatto = true;
    vivi.filter(o => o !== u).forEach((o, i) => { if (q === 'cerchio') punto(o, k => { const x = PISTA.x + (i ? 0.5 : -0.5) * (1 + k * 0.25), z = PISTA.z + 0.12 * (k % 5 - 2); return hypot(x - O.x, z - O.z) > 0.9 && hypot(x - u.arriva[0], z - u.arriva[1]) > 0.8 ? [x, z] : [0, 0]; }); else punto(o, k => { const a = atan2(u.arriva[0] - O.x, u.arriva[1] - O.z) + (i ? 2.1 : -2.1) + 0.12 * k * (k % 2 ? 1 : -1); return [O.x + sin(a) * 0.72, O.z + cos(a) * 0.72]; }); }); }
  function giocaCon(u, dt) { // chi tiene il cerchio o lancia la trottola; ritorna true se ha gia' pensato lui a muoversi
    const O = gioco === 'cerchio' ? C : T1; tf += dt;
    if (fase === 'va') { if (tf > 26) { basta(); return true; } if (verso(u, dt)) return true; if (hypot(u.arriva[0] - u.x, u.arriva[1] - u.z) > 0.25) { u.prove = (u.prove || 0) + 1; if (vicino(u, O, gioco === 'cerchio' ? AVANTI : 0.42)) u.arriva = u.fine.slice(); else basta(); return true; } u.vuole = atan2(O.x - u.x, O.z - u.z); if (abs(a1(u.vuole - u.ry)) < 0.08) { fase = 'prende'; tf = 0; u.giuV = 1; u.mossa = 'raccoglie'; } return true; }
    if (fase === 'prende') {
      if (gioco === 'cerchio') { if (tf > 0.9) { S1.su = true; u.giuV = 0; u.mossa = 'spinge'; if (C.piega === PI / 2 && !C.preso) { C.ry = u.ry; C.preso = u; } } if (tf > 1.9) { fase = 'corre'; tf = 0; C.dura = fra(13, 20); const d = sin(u.ry) * (u.z - PISTA.z) / PISTA.rz - cos(u.ry) * (u.x - PISTA.x) / PISTA.rx; senso = d >= 0 ? 1 : -1; u.fermoDa = 0; } }
      else if (tf > 0.85 && !T1.t) { T1.t = 0.001; T1.dura = fra(9, 13); T1.cx = T1.x; T1.cz = T1.z; T1.a0 = random() * 6.28; for (const o of vivi) if (o !== u) { o.gesto = 'saltella'; o.tg = 1.6; } } else if (tf > 1.8) { u.giuV = 0; u.mossa = null; fase = 'guarda'; tf = 0; }
      return true;
    }
    if (fase === 'guarda') { u.vel = max(0, u.vel - dt * 4); u.vuole = atan2(O.x - u.x, O.z - u.z); if (!T1.t && tf > 3) basta(); return true; }
    if (fase === 'corre') { // si insegue un punto della pista poco piu' avanti; il cerchio sta sempre davanti a chi lo spinge
      const a = atan2((u.x - PISTA.x) / PISTA.rx, (u.z - PISTA.z) / PISTA.rz) + senso * 0.62; u.meta = [PISTA.x + sin(a) * PISTA.rx, PISTA.z + cos(a) * PISTA.rz]; const d = u.vel * dt, x = gx(u) + sin(u.ry) * (d + 0.12), z = gz(u) + cos(u.ry) * (d + 0.12);
      const ok = puoStare(x, z, 0.16) && hypot(x - G.x, z - G.z) > 0.6 && !passanti.some(p => hypot(p.x - x, p.z - z) < 0.6) && !vivi.some(o => o !== u && hypot(o.x - x, o.z - z) < 0.42) && !ANIMALI.occupa(x, z, 0.2); if (ok) { verso(u, dt); u.fermoDa = u.vel < 0.2 ? u.fermoDa + dt : 0; } else { u.vel = max(0, u.vel - dt * 6); u.vuole = atan2(u.meta[0] - u.x, u.meta[1] - u.z); u.fermoDa += dt; }
      if (tf > C.dura || u.fermoDa > 3) { C.perche = u.fermoDa > 3 ? [+u.x.toFixed(1), +u.z.toFixed(1), +x.toFixed(1), +z.toFixed(1), puoStare(x, z, 0.16), ANIMALI.occupa(x, z, 0.2)] : 0; C.lato = random() < 0.5 ? 1 : -1; basta(); for (const o of vivi) if (o !== u && random() < 0.6) { o.gesto = 'saltella'; o.tg = 1.4; } } return true;
    } return false;
  }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _e = new THREE.Euler();
  function oggetti(dt) {
    const y = altezza(STANZE.villaggio, C.x, C.z), u = C.preso;
    if (u && u.mossa !== 'spinge') { C.preso = null; C.cade = 0.05; C.vel = u.vel; S1.su = false; S1.x = u.x - cos(u.ry) * 0.3 + sin(u.ry) * 0.15; S1.z = u.z + sin(u.ry) * 0.3 + cos(u.ry) * 0.15; S1.ry = u.ry + 0.5; }
    if (C.preso) { C.piega = max(0, C.piega - dt * 2.2); const x = gx(u), z = gz(u), d = hypot(x - C.x, z - C.z); if (fase === 'corre' || C.piega < 0.1) C.gira += d * (u.vel > 0.05 ? 1 : 0) / RC; C.x = x; C.z = z; C.ry = u.ry; }
    else if (C.piega < PI / 2) { C.cade += dt; C.vel = max(0, (C.vel || 0) - dt * 1.2); const x = C.x + sin(C.ry) * C.vel * dt, z = C.z + cos(C.ry) * C.vel * dt; if (puoStare(x, z, 0.16)) { C.gira += C.vel * dt / RC; C.x = x; C.z = z; } else C.vel = 0; C.ry -= C.lato * dt * C.cade * 1.2; C.piega = min(PI / 2, C.piega + dt * (0.15 + C.cade * C.cade * 3.2)); } // rallenta, si inclina e si sdraia
    const ond = C.preso && u.vel > 0.3 ? 0.05 * sin(tempoTot * 5) : 0; C.g.position.set(C.x, y + RC * cos(C.piega) + 0.013, C.z); C.g.rotation.set(C.gira, C.ry, C.lato * C.piega + ond);
    S1.w = max(0, min(1, S1.w + (S1.su ? 1 : -1) * dt * 2.6)); const w = S1.w * S1.w * (3 - 2 * S1.w); _a.set(S1.x, y + 0.01, S1.z); _q.setFromEuler(_e.set(0, S1.ry, 0));
    if (w > 0) { const p = vivi[capo], m = p.g.userData.fig.ossa[OS.manoD]; m.updateWorldMatrix(true, false); _b.set(0, -0.07, 0.01); m.localToWorld(_b); const dx = C.x - sin(C.ry) * RC * 0.88 - _b.x, dz = C.z - cos(C.ry) * RC * 0.88 - _b.z, dy = y + RC * 1.5 - _b.y; _q2.setFromUnitVectors(_z, _a.clone().set(dx, dy, dz).normalize()); _a.set(S1.x, y + 0.01, S1.z).lerp(_b, w); _q.slerp(_q2, w); } S1.g.position.copy(_a); S1.g.quaternion.copy(_q);
    if (T1.t) { T1.t += dt; const k = T1.t / T1.dura, su = liscia(0, 0.35, T1.t), fine = liscia(0.72, 1, k); T1.vel = 34 * (1 - 0.75 * k); T1.prec += dt * (2 + 5 * fine); T1.piega = 1.07 * (1 - su) + su * (0.05 + 0.3 * fine * fine + 0.72 * liscia(0.965, 1, k)); const a = T1.a0 + T1.t * 0.9, q = 0.1 * liscia(0, 3, T1.t); T1.x = T1.cx + (cos(a) - cos(T1.a0)) * q; T1.z = T1.cz + (sin(a) - sin(T1.a0)) * q; if (k >= 1) { T1.t = 0; T1.piega = 1.07; T1.vel = 6; } } else T1.vel = max(0, T1.vel - dt * 6);
    T1.gira += T1.vel * dt; if (!T1.t && T1.vel > 0) T1.prec += T1.vel * dt * 0.45; T1.g.position.set(T1.x, y + 0.002, T1.z); T1.g.rotation.set(0, T1.prec, T1.piega); T1.m.rotation.y = T1.gira;
  }
  function abbassa(u, dt) { // accovacciarsi coi piedi fermi: valori assoluti, dopo la posa normale
    u.giu = max(0, min(1, (u.giu || 0) + ((u.giuV ? 1 : 0) > (u.giu || 0) ? 1 : -1) * dt / 0.75)); if (!u.giu || !u.g.visible) return; const k = u.giu * u.giu * (3 - 2 * u.giu), a = 1.22 * k, B = u.g.userData.fig.ossa; B[OS.bacino].position.y = 0.94 - 0.835 * (1 - cos(a)); B[OS.busto].rotation.x = 0.03 + 0.72 * k; for (const i of [OS.cosciaS, OS.cosciaD]) { B[i].rotation.set(-a, 0, (i === OS.cosciaS ? 1 : -1) * 0.12 * k); B[i + 1].rotation.set(2 * a, 0, 0); B[i + 2].rotation.set(-a, 0, 0); }
  }
  function verso(u, dt) { // cammina fino alla meta, girando piano
    if (!u.meta) { u.vel = max(0, u.vel - dt * 4); return false; } const dx = u.meta[0] - u.x, dz = u.meta[1] - u.z, d = hypot(dx, dz); if (d < 0.12) { u.meta = u.via && u.via.length ? u.via.shift() : null; if (!u.meta) { u.scatto = false; return false; } return true; }
    const corre = gioco === 'rincorsa', v = corre ? (u.i === capo ? 1.8 : 1.72) : u.scatto && fase !== 'corre' ? 1.55 : fase === 'corre' ? (u.i === capo ? 1.3 : 1.45) : 0.75; u.vuole = atan2(dx, dz); const e = abs(a1(u.vuole - u.ry)); u.vel += ((e > 1 ? 0.2 : 1) * min(v, d * 2.5 + 0.2) - u.vel) * min(1, dt * 5);
    const x = u.x + dx / d * u.vel * dt, z = u.z + dz / d * u.vel * dt; if (libero(x, z, u)) { u.x = x; u.z = z; u.tm = 0; } else { const w = atan2(dx, dz), l = max(u.vel, 0.45) * dt; for (const k of [0.8, -0.8, 1.4, -1.4]) { const q = w + k * (u.parte || 1), X = u.x + sin(q) * l, Z = u.z + cos(q) * l; if (libero(X, Z, u)) { u.x = X; u.z = Z; if (k < 0) u.parte = -(u.parte || 1); break; } } /* un amico in mezzo: gli si gira intorno */ u.vel = max(u.vel * 0.96, 0.3); if ((u.tm += dt) > 1.6) { u.meta = null; u.via = []; u.tm = 0; } } return true;
  }
  function guarda(u, dt) { // da fermi: gli amici, le papere, la piazza, chi passa; mai il muro
    if ((u.sguardo -= dt) > 0) return; u.sguardo = fra(1.8, 5); const q = random(), o = vivi[(u.i + (random() < 0.5 ? 1 : 2)) % 3], chi = passanti.filter(p => hypot(p.x - u.x, p.z - u.z) < 9)[0];
    u.vuole = q < 0.4 ? atan2(o.x - u.x, o.z - u.z) : q < 0.6 && chi ? atan2(chi.x - u.x, chi.z - u.z) : q < 0.8 ? atan2(191 - u.x, 54.4 - u.z) : PI + fra(-1.1, 1.1); if (!u.gesto && random() < 0.55) { u.gesto = ['indica', 'saluta', 'racconta', 'saltella'][floor(random() * 4)]; u.tg = fra(1.4, 2.8); if (buio > 0.6 && u.gesto === 'saltella') u.gesto = 'racconta'; }
  }
  function braccia(u, dt) { // i gesti si aggiungono a poco a poco a come sta gia' il corpo
    if (u.gesto && (u.tg -= dt) < 0) u.gesto = null; const mani = gioco === 'girotondo' && giro > 0; if (u.mossa) u.gesto = null; u.forza += ((u.gesto || mani || u.mossa ? 1 : 0) - u.forza) * min(1, dt * 6); if (u.gesto || mani || u.mossa) u.fatto = mani ? 'mani' : u.mossa || u.gesto; if (u.forza < 0.02 || !u.fatto || !u.g.visible) return;
    const B = u.g.userData.fig.ossa, T = tempoTot, w = u.forza, mette = (s, x, y, z, g) => { const i = s > 0 ? OS.spallaS : OS.spallaD, r = B[i].rotation, q = B[i + 1].rotation; r.x += (x - r.x) * w; r.y += (y - r.y) * w; r.z += (z - r.z) * w; q.x += (g - q.x) * w; };
    if (u.fatto === 'spinge') mette(-1, -0.62 + 0.07 * sin(T * 7), 0, -0.06, -0.5); else if (u.fatto === 'raccoglie') { mette(-1, -1.15, 0, 0.1, -0.1); mette(1, -0.7, 0, 0.1, -0.9); } else if (u.fatto === 'indica') mette(-1, -1.35, 0, -0.12, -0.08); else if (u.fatto === 'saluta') mette(-1, -2.5, 0, -0.35 + 0.28 * sin(T * 9), -0.35); else if (u.fatto === 'racconta') { mette(1, -0.7 + 0.18 * sin(T * 3.1 + u.i), 0, 0.25, -0.95 + 0.2 * sin(T * 4)); mette(-1, -0.6 + 0.2 * sin(T * 3.7 + 1), 0, -0.25, -0.9 + 0.25 * sin(T * 3.3)); } else if (u.fatto === 'saltella') { u.g.position.y += w * 0.09 * abs(sin(T * 8)); mette(1, -0.5, 0, 0.5, -0.5); mette(-1, -0.5, 0, -0.5, -0.5); } else { mette(1, -0.45, 0, 0.95, -0.12); mette(-1, -0.45, 0, -0.95, -0.12); }
  }
  function passo(dt) {
    if (!vivi.length) { if (!GRUPPI.borgo || modo === 'titolo') return; nasce(); giocattoli(); } const si = GRUPPI.borgo.visible && hypot(G.x - FULCRO[0], G.z - FULCRO[1]) < 62; if (!si) { for (const u of vivi) posa(u, 0, false); return; } if (QUIETE.ferma(...FULCRO)) return; const d1 = min(dt, 0.1);
    if (d1 > 0) {
      const fermi = compito(); if ((t -= d1) < 0 || (fermi && gioco !== 'insieme')) cambia(); const arrivati = vivi.every(u => !u.meta);
      if (gioco === 'girotondo' && arrivati) { const via = u => { const a = u.i * 2.094 + 0.5; return hypot(CASA[0] + sin(a) * 0.72 - u.x, CASA[1] + 0.3 + cos(a) * 0.72 - u.z) > 0.3; }; if (giro || !vivi.some(via)) giro += d1; else for (const u of vivi) if (via(u)) attorno(u, 0.72); } for (const u of vivi) {
        if (gioco === 'girotondo' && giro > 0) { const a = u.i * 2.094 + 0.5 + giro * 0.95, x = CASA[0] + sin(a) * 0.72, z = CASA[1] + 0.3 + cos(a) * 0.72; if (puoStare(x, z, RAGGIO) && hypot(x - G.x, z - G.z) > 0.5) { u.x += (x - u.x) * min(1, d1 * 6); u.z += (z - u.z) * min(1, d1 * 6); u.vuole = a + PI + 0.75; /* di tre quarti: verso gli amici e verso dove va */ } else { gioco = 'insieme'; t = 8; giro = 0; } }
        else if (fase && u.i === capo) giocaCon(u, d1);
        else if (fase) { if (fase === 'corre' && tf > 0.8 && (u.mira = (u.mira || 0) - d1) < 0) { const p = vivi[capo], l = (u.i + 3 - capo) % 3 === 1 ? 0.95 : 1.6; u.mira = fra(0.3, 0.6); if (hypot(p.x - u.x, p.z - u.z) > l) { u.scatto = false; punto(u, k => [p.x - sin(p.ry) * l + fra(-0.15, 0.15) * k, p.z - cos(p.ry) * l + fra(-0.15, 0.15) * k]); } } // gli altri corrono dietro al cerchio
          if (!verso(u, d1)) { const O = gioco === 'cerchio' ? C : T1; u.vuole = atan2(O.x - u.x, O.z - u.z); if (fase === 'corre' && !u.gesto && random() < d1 * 0.12) { u.gesto = random() < 0.5 ? 'indica' : 'saltella'; u.tg = 1.6; } } }
        else if (gioco === 'rincorsa') { // chi scappa cerca un punto lontano da chi lo insegue; chi lo tocca... tocca a un altro scappare
          const p = vivi[capo]; if (u === p) { if (!u.meta) { let m = null, b = -1; for (let k = 0; k < 6; k++) { const x = fra(ZONA[0], ZONA[2]), z = fra(ZONA[1], ZONA[3]), c = min(...vivi.filter(o => o !== u).map(o => hypot(o.x - x, o.z - z))) - hypot(u.x - x, u.z - z) * 0.35; if (c > b) { b = c; m = [x, z]; } } if (m) punto(u, k => [m[0] + fra(-0.3, 0.3) * k, m[1] + fra(-0.3, 0.3) * k]); } }
          else if ((u.mira = (u.mira || 0) - d1) < 0 || !u.meta) { u.mira = fra(0.35, 0.6); punto(u, k => [p.x + sin(p.ry) * 0.4 + fra(-0.1, 0.1) * k, p.z + cos(p.ry) * 0.4 + fra(-0.1, 0.1) * k]); if (hypot(p.x - u.x, p.z - u.z) < 0.62 && tempoTot > (p.salvo || 0)) { u.gesto = 'indica'; u.tg = 0.7; p.gesto = 'saltella'; p.tg = 1.2; capo = (u.i + (random() < 0.6 ? 0 : p.i === (u.i + 1) % 3 ? 2 : 1)) % 3; vivi[capo].salvo = tempoTot + 4; for (const o of vivi) { o.meta = null; o.via = []; } } }
          if (!verso(u, d1)) guarda(u, d1); }
        else if (!verso(u, d1)) { if (gioco === 'papere' && random() < d1 * 0.6) { const p = PAPERE.U[floor(random() * 6)]; u.vuole = atan2(p.x - u.x, p.z - u.z); u.sguardo = 2.5; if (!u.gesto && random() < 0.5) { u.gesto = 'indica'; u.tg = 1.8; } }
          else if (/insieme|papere/.test(gioco) && !fermi && buio < 0.6 && (u.pausa -= d1) < 0) { u.pausa = fra(1.5, 5); u.scatto = random() < 0.4; const l = random() < 0.3 ? 5 : 2.2; punto(u, () => { const a = random() * 6.28, q = fra(0.7, l); return gioco === 'papere' ? [fra(189, 194), fra(58.3, 59)] : [CASA[0] + sin(a) * q, CASA[1] + cos(a) * q]; }); } // nessuno sta fermo a lungo
          guarda(u, d1); }
        const e = a1(u.vuole - u.ry); u.ry = a1(u.ry + max(-4 * d1, min(4 * d1, e * min(1, d1 * 5))));
      }
    }
    for (const u of vivi) { posa(u, dt, false); abbassa(u, d1); braccia(u, d1); } oggetti(d1);
  }
  { const prima = COMPARSE.passo; COMPARSE.passo = function (dt) { prima.call(this, dt); passo(dt); }; }
  return { vivi, passo, C, T1, S1, get fase() { return fase; }, get gioco() { return gioco; }, prova: cambia };
})();
