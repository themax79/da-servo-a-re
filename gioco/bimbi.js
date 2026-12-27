// BIMBI: i tre bambini vicino allo stagno del villaggio. Prima erano statue: ora chiacchierano guardandosi intorno, vanno a vedere le papere, si rincorrono e fanno il girotondo.
// Restano nel loro angolo di piazza, lontani dalle porte; quando devi portargli il pane ti aspettano insieme. Va caricato dopo comparse.js.
const BIMBI = (() => {
  const { sin, cos, PI, hypot, atan2, random, min, max, abs, floor } = Math, a1 = a => atan2(sin(a), cos(a)), fra = (a, b) => a + (b - a) * random();
  const CASA = [189, 60], ZONA = [184.6, 58.5, 194.4, 63.2], RAGGIO = 0.22, vivi = []; let gioco = 'insieme', t = 9, capo = 0, giro = 0;
  function nasce() {
    [[188.2, 60.3, 0x8a6a4a, false], [189, 60.9, 0x6a7a8a, true], [189.8, 60.2, 0x7a5a3a, false]].forEach(([x, z, abito, donna], i) => { const g = persona({ abito, donna, corti: true, capelli: donna ? 0xb58a52 : 0x5a3a20, cuffia: donna, capo: donna ? 'trecce' : undefined, scala: donna ? 0.62 : 0.68, sotto: 0xe6dcc0, dettagli: 0xb0a898 }); scena.add(g); g.rotation.y = PI; vivi.push({ i, g, x, z, ry: PI, vuole: PI, meta: null, vel: 0, tg: 2 + i, gesto: null, forza: 0, sguardo: 1 + i * 1.3, tm: 0 }); });
  }
  const libero = (x, z, u) => puoStare(x, z, RAGGIO) && hypot(x - G.x, z - G.z) > 0.55 && !passanti.some(p => hypot(p.x - x, p.z - z) < 0.6) && !vivi.some(o => o !== u && hypot(o.x - x, o.z - z) < 0.42 && hypot(o.x - x, o.z - z) < hypot(o.x - u.x, o.z - u.z)) && !ANIMALI.occupa(x, z, 0.15);
  const dritto = (u, x, z) => { const l = hypot(x - u.x, z - u.z), n = max(1, Math.ceil(l / 0.2)); for (let k = 1; k <= n; k++) if (!puoStare(u.x + (x - u.x) * k / n, u.z + (z - u.z) * k / n, RAGGIO)) return false; return true; };
  function punto(u, prova) { for (let k = 0; k < 24; k++) { const [x, z] = prova(k); if (x > ZONA[0] && x < ZONA[2] && z > ZONA[1] && z < ZONA[3] && puoStare(x, z, 0.3) && ANIMALI.portaLibera(x, z, 1.7) && dritto(u, x, z)) { u.meta = [x, z]; return true; } } u.meta = null; return false; }
  const attorno = (u, r) => punto(u, k => { const a = u.i * 2.094 + 0.5 + k * 0.26; return [CASA[0] + sin(a) * r, CASA[1] + 0.3 + cos(a) * r]; });
  const compito = () => { const p = passoOra(); return !!(p && p.t === 'usa' && p.punti && p.punti.includes('bimbi')); };
  function cambia(forza) {
    const notte1 = buio > 0.6, q = random(); if (notte1 || compito()) { gioco = 'insieme'; t = 12; } else if (gioco !== 'insieme') { gioco = 'insieme'; t = fra(9, 18); } else { gioco = q < 0.36 ? 'papere' : q < 0.7 ? 'rincorsa' : 'girotondo'; t = gioco === 'papere' ? fra(10, 17) : fra(8, 13); }
    if (forza) { gioco = forza; t = 12; } capo = floor(random() * 3); giro = 0; for (const u of vivi) { u.meta = null; u.tm = 0; if (gioco === 'insieme' || gioco === 'girotondo') attorno(u, 0.72); if (gioco === 'papere') punto(u, k => [190 + (u.i - 1) * 0.95 + (k % 5 - 2) * 0.3, 58.6 + floor(k / 5) * 0.25]); }
  }
  function verso(u, dt) { // cammina fino alla meta, girando piano
    if (!u.meta) { u.vel = max(0, u.vel - dt * 4); return false; } const dx = u.meta[0] - u.x, dz = u.meta[1] - u.z, d = hypot(dx, dz); if (d < 0.12) { u.meta = null; return false; }
    const corre = gioco === 'rincorsa', v = corre ? (u.i === capo ? 1.75 : 1.6) : 0.75; u.vuole = atan2(dx, dz); const e = abs(a1(u.vuole - u.ry)); u.vel += ((e > 1 ? 0.2 : 1) * min(v, d * 2.5 + 0.2) - u.vel) * min(1, dt * 5);
    const x = u.x + dx / d * u.vel * dt, z = u.z + dz / d * u.vel * dt; if (libero(x, z, u)) { u.x = x; u.z = z; u.tm = 0; } else { u.vel *= 0.5; if ((u.tm += dt) > 0.5) { u.meta = null; u.tm = 0; } } return true;
  }
  function guarda(u, dt) { // da fermi: gli amici, le papere, la piazza, chi passa; mai il muro
    if ((u.sguardo -= dt) > 0) return; u.sguardo = fra(1.8, 5); const q = random(), o = vivi[(u.i + (random() < 0.5 ? 1 : 2)) % 3], chi = passanti.filter(p => hypot(p.x - u.x, p.z - u.z) < 9)[0];
    u.vuole = q < 0.4 ? atan2(o.x - u.x, o.z - u.z) : q < 0.6 && chi ? atan2(chi.x - u.x, chi.z - u.z) : q < 0.8 ? atan2(191 - u.x, 54.4 - u.z) : PI + fra(-1.1, 1.1); if (!u.gesto && random() < 0.55) { u.gesto = ['indica', 'saluta', 'racconta', 'saltella'][floor(random() * 4)]; u.tg = fra(1.4, 2.8); if (buio > 0.6 && u.gesto === 'saltella') u.gesto = 'racconta'; }
  }
  function braccia(u, dt) { // i gesti si aggiungono a poco a poco a come sta gia' il corpo
    if (u.gesto && (u.tg -= dt) < 0) u.gesto = null; const mani = gioco === 'girotondo' && giro > 0; u.forza += ((u.gesto || mani ? 1 : 0) - u.forza) * min(1, dt * 6); if (u.gesto || mani) u.fatto = mani ? 'mani' : u.gesto; if (u.forza < 0.02 || !u.fatto || !u.g.visible) return;
    const B = u.g.userData.fig.ossa, T = tempoTot, w = u.forza, mette = (s, x, y, z, g) => { const i = s > 0 ? OS.spallaS : OS.spallaD, r = B[i].rotation, q = B[i + 1].rotation; r.x += (x - r.x) * w; r.y += (y - r.y) * w; r.z += (z - r.z) * w; q.x += (g - q.x) * w; };
    if (u.fatto === 'indica') mette(-1, -1.35, 0, -0.12, -0.08); else if (u.fatto === 'saluta') mette(-1, -2.5, 0, -0.35 + 0.28 * sin(T * 9), -0.35); else if (u.fatto === 'racconta') { mette(1, -0.7 + 0.18 * sin(T * 3.1 + u.i), 0, 0.25, -0.95 + 0.2 * sin(T * 4)); mette(-1, -0.6 + 0.2 * sin(T * 3.7 + 1), 0, -0.25, -0.9 + 0.25 * sin(T * 3.3)); } else if (u.fatto === 'saltella') { u.g.position.y += w * 0.09 * abs(sin(T * 8)); mette(1, -0.5, 0, 0.5, -0.5); mette(-1, -0.5, 0, -0.5, -0.5); } else { mette(1, -0.45, 0, 0.95, -0.12); mette(-1, -0.45, 0, -0.95, -0.12); }
  }
  function passo(dt) {
    if (!vivi.length) { if (!GRUPPI.borgo || modo === 'titolo') return; nasce(); } const si = GRUPPI.borgo.visible && hypot(G.x - CASA[0], G.z - CASA[1]) < 62; if (!si) { for (const u of vivi) posa(u, 0, false); return; } if (QUIETE.ferma(...CASA)) return; const d1 = min(dt, 0.1);
    if (d1 > 0) {
      const fermi = compito(); if ((t -= d1) < 0 || (fermi && gioco !== 'insieme')) cambia(); const arrivati = vivi.every(u => !u.meta);
      if (gioco === 'girotondo' && arrivati) { const via = u => { const a = u.i * 2.094 + 0.5; return hypot(CASA[0] + sin(a) * 0.72 - u.x, CASA[1] + 0.3 + cos(a) * 0.72 - u.z) > 0.3; }; if (giro || !vivi.some(via)) giro += d1; else for (const u of vivi) if (via(u)) attorno(u, 0.72); } for (const u of vivi) {
        if (gioco === 'girotondo' && giro > 0) { const a = u.i * 2.094 + 0.5 + giro * 0.95, x = CASA[0] + sin(a) * 0.72, z = CASA[1] + 0.3 + cos(a) * 0.72; if (puoStare(x, z, RAGGIO) && hypot(x - G.x, z - G.z) > 0.5) { u.x += (x - u.x) * min(1, d1 * 6); u.z += (z - u.z) * min(1, d1 * 6); u.vuole = a + PI + 0.75; /* di tre quarti: verso gli amici e verso dove va */ } else { gioco = 'insieme'; t = 8; giro = 0; } }
        else if (gioco === 'rincorsa') { const p = vivi[capo]; if (!u.meta) { if (u === p) punto(u, () => [fra(ZONA[0], ZONA[2]), fra(ZONA[1], ZONA[3])]); else punto(u, () => [p.x + fra(-0.9, 0.9), p.z + fra(-0.9, 0.9)]); } if (!verso(u, d1)) guarda(u, d1); }
        else if (!verso(u, d1)) { if (gioco === 'papere' && random() < d1 * 0.6) { const p = PAPERE.U[floor(random() * 6)]; u.vuole = atan2(p.x - u.x, p.z - u.z); u.sguardo = 2.5; if (!u.gesto && random() < 0.5) { u.gesto = 'indica'; u.tg = 1.8; } } guarda(u, d1); }
        const e = a1(u.vuole - u.ry); u.ry = a1(u.ry + max(-4 * d1, min(4 * d1, e * min(1, d1 * 5))));
      }
    }
    for (const u of vivi) { posa(u, dt, false); braccia(u, d1); }
  }
  { const prima = COMPARSE.passo; COMPARSE.passo = function (dt) { prima.call(this, dt); passo(dt); }; }
  return { vivi, passo, get gioco() { return gioco; }, prova: cambia };
})();
