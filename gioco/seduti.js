// SEDUTI: chi sta seduto e chi va a sedersi. Giocatori di carte nel Salone di Mercurio e alla locanda, clienti che mangiano,
// e chi passeggia che ogni tanto si siede su uno sgabello, si riposa e si rialza. Va caricato dopo comparse.js, i capitoli e pasto.js, prima di gioco.js.
const SEDUTI = (() => {
  const { sin, cos, PI, min, max, hypot, atan2 } = Math, fra = (a, b) => a + Math.random() * (b - a), GAMBA = 0.43;
  // ---- i posti liberi dove chi passeggia puo' sedersi: [stanza, x, z, dove si guarda, altezza] ----
  const POSTI = [];
  for (const l of ['e', 'o']) for (const z of ARREDI_GALLERIA.CAMPATE[l]) for (const k of [-1, 1]) POSTI.push({ r: 'galleria', x: l === 'e' ? -16 - ARREDI_GALLERIA.POSTO.e : -26 + ARREDI_GALLERIA.POSTO.o, z: z + k * 0.42, ry: l === 'e' ? -PI / 2 : PI / 2 });
  const PANCA = { x: 197.85, z: 66.5 }; for (const k of [-0.42, 0.42]) POSTI.push({ r: 'locanda', x: PANCA.x + k, z: PANCA.z, ry: 0 });
  const davanti = (s, d) => ({ x: s.x + sin(s.ry) * d, z: s.z + cos(s.ry) * d });
  // ---- il tavolo da gioco del Salone di Mercurio ----
  const GIOCO = { x: -3.3, z: -39.4 };
  function tavoloGioco(L, r) {
    A.tavolo(L, GIOCO.x, r.y, GIOCO.z, 1, 1, 0, 0x2f6a4c); const y = r.y + 0.828;
    for (const [x, z, a, c] of [[-0.06, 0.02, 0.3, 0xf6f0e0], [0.05, -0.05, -0.4, 0xf1e8d2], [0.09, 0.09, 1.1, 0xf6f0e0], [-0.13, -0.12, 0.9, 0xf1e8d2]]) L.add('tinta', 'box', c, [GIOCO.x + x, y + 0.001 + x * 0.003, GIOCO.z + z], [0.056, 0.002, 0.088], [0, a, 0]);
    L.add('tinta', 'box', 0x7a2430, [GIOCO.x + 0.2, y + 0.012, GIOCO.z - 0.2], [0.058, 0.024, 0.09], [0, 0.2, 0]); for (let i = 0; i < 9; i++) L.add('oro', 'cil', OROC, [GIOCO.x + [-0.24, 0.27, 0.02][i % 3] + 0.012 * sin(i * 3), y + 0.003 + (i / 3 | 0) * 0.005, GIOCO.z + [0.22, 0.2, -0.29][i % 3] + 0.01 * cos(i * 5)], [0.014, 0.004, 0.014]);
  }
  for (const T of [ARREDI, SALONI]) { const prima = T.mercurio; T.mercurio = Object.assign(function (L, r) { prima.apply(this, arguments); tavoloGioco(L, r); }, prima); }
  // ---- la locanda: la panca sotto la finestra e i piatti di chi mangia ----
  const TAV = [201.4, 71.4], CARTE = [197, 73.4], posto = ([cx, cz], i, d) => { const a = i * 1.57 + 0.78; return { x: cx + cos(a) * d, z: cz + sin(a) * d, ry: atan2(-cos(a), -sin(a)) }; };
  { const prima = ARREDI.locanda; ARREDI.locanda = Object.assign(function (L, r) {
    prima.apply(this, arguments); ost(PANCA.x, PANCA.z, 1.8, 0.4); const T = (c, p, s) => (L.fine ? MOBILIA.trave(L, c, p, s) : L.add('tinta', 'box', c, p, s));
    T(0x8f6036, [PANCA.x, 0.465, PANCA.z], [1.8, 0.05, 0.38]); for (const k of [-0.72, 0.72]) T(0x6b4526, [PANCA.x + k, 0.22, PANCA.z], [0.07, 0.44, 0.32]); T(0x6b4526, [PANCA.x, 0.16, PANCA.z], [1.42, 0.07, 0.04]);
    for (const i of [1, 2]) { const p = posto(TAV, i, 0.68), q = { x: p.x + cos(p.ry) * 0.2, z: p.z - sin(p.ry) * 0.2 }, b = { x: p.x - cos(p.ry) * 0.2 + sin(p.ry) * 0.08, z: p.z + sin(p.ry) * 0.2 + cos(p.ry) * 0.08 };
      if (L.fine) { STOVIGLIE.scodella(L, p.x, 0.843, p.z, 0.095, { col: 0xb9803c, n: 18 }); CIBI.pane(L, q.x, 0.845, q.z, i, { r: 0.055, h: 0.05, lungo: 1.2, tono: 0x9a6430, farina: 0.4, k: i + 5, nu: 14, nv: 7 }); STOVIGLIE.boccale(L, b.x, 0.845, b.z, { ry: i * 2 }); }
      else { L.add('tinta', 'vaso', 0xb9803c, [p.x, 0.843, p.z], [0.19, 0.06, 0.19]); L.add('tinta', 'sfera', 0x9a6430, [q.x, 0.865, q.z], [0.065, 0.03, 0.055]); L.add('tinta', 'vaso', 0x9aa0a4, [b.x, 0.845, b.z], [0.1, 0.13, 0.1]); }
      L.add('tinta', 'disco', 0xa8702e, [p.x, 0.886, p.z], [0.078, 1, 0.078]); }
  }, prima); }
  // ---- le comparse sedute ----
  COMPARSE.FORME.nulla = () => {}; COMPARSE.FORME.cucchiaio = L => { L.add('tinta', 'box', 0x8f6b45, [0.075, 0, 0], [0.15, 0.007, 0.009]); L.add('tinta', 'sfera', 0x8f6b45, [0.165, 0, 0], [0.024, 0.007, 0.017]); };
  Object.assign(COMPARSE.POSE, { seduto: { siede: 'nulla' }, mangia: { o: ['cucchiaio'], siede: 'nulla' }, carteL: { o: ['carte'], siede: 'nulla' } });
  const crea = COMPARSE.crea; COMPARSE.crea = function (e) { const n = crea.call(this, e); if (e.posa === 'carteL') n.e = { ...e, posa: 'carte' }; return n; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), inGrembo = (B, k, t) => { for (const s of [1, -1]) SERVITU.braccio(B, s, -0.42 * k + 0.012 * sin(t * 1.5), 0, s * 0.02, -0.82 * k, -s * 0.3 * k, 0.1 * k); };
  // le donne: il bacino scende sul sedile e la gonna si accorcia e viene avanti, sulle ginocchia; l'orlo resta a terra
  function grembo(B, k, s = 1, stretta = false) { const o = B[OS.gonna], b = B[OS.bacino]; if (!o.userData.casa) o.userData.casa = o.position.clone(); const c = o.userData.casa; o.position.set(c.x, c.y, c.z + (stretta ? -0.06 : 0.13) * k); if (k > 0) b.position.y = 0.94 + (0.53 / s - 0.94) * k; const y = b.position.y + c.y; o.scale.set(1 + 0.04 * k, k > 0 ? (y - 0.012) / (0.928 + c.y) : 1, 1 + (stretta ? -0.4 : 0.16) * k); }
  const animaS = SERVITU.anima; SERVITU.anima = function (id, n) { animaS.call(this, id, n); if (!n.g.visible) return; const f = n.g.userData.fig; if (!f || !f.o.donna) return; if (n.siede) grembo(f.ossa, 1, f.o.scala); else if (f.ossa[OS.gonna].userData.casa) grembo(f.ossa, 0); };
  const anima = COMPARSE.anima; COMPARSE.anima = function (n, dt) {
    anima.call(this, n, dt); const e = n.e, g = n.g, f = g.userData.fig, B = f.ossa; if (!g.visible) return; if (n.siede && f.o.donna) grembo(B, 1, f.o.scala, e.posa === 'siede'); // fra i banchi della chiesa la gonna resta raccolta
    if (e.posa === 'seduto' || e.posa === 'siede') inGrembo(B, 1, n.t); // chi sta seduto tiene le mani in grembo, mai dietro la schiena
    else if (e.posa === 'mangia') { // il cucchiaio va dalla scodella alla bocca, poi una pausa
      const su = liscia(0.35, 0.95, sin(n.t * 0.8)); SERVITU.braccio(B, 1, -0.95, 0, 0.12, -0.62, -0.5); const [x0, z0, g0, x1, z1] = f.o.donna ? [-1.4, -0.1, -0.5, -1.4, 0.05] : [-1.1, -0.25, -1.8, -1.3, -0.4]; SERVITU.braccio(B, -1, x0 + (x1 - x0) * su, 0, z0 + (z1 - z0) * su, g0 + (-2.3 - g0) * su, 1, 0.1); /* misurato: la punta del cucchiaio arriva alla scodella e alla bocca */ B[OS.busto].rotation.x = 0.2 - 0.06 * su; B[OS.testa].rotation.x += f.o.donna ? 0.16 * (1 - su) : 0.16 + 0.1 * su;
      const m = B[OS.manoD]; m.updateWorldMatrix(true, false); const a = g.worldToLocal(m.localToWorld(V(0, -0.07, 0.01))), t = B[OS.testa]; t.updateWorldMatrix(true, false); const bocca = g.worldToLocal(t.localToWorld(V(0, MENTO + 0.05 - OSSA[OS.testa][3], 0.135))), giu = V(0, 0.9, f.o.donna ? 0.67 : 0.59); this.punta(n.o[0], a, giu.lerp(bocca, su), V(0, 1, 0));
    }
  };
  const uomo = (tipo, abito, capelli, piu = {}) => ({ tipo, abito, capelli, grande: true, gile: 0xe4dcc8, ...piu }), popolo = (abito, capelli, piu = {}) => ({ abito, brache: 0x4a3e30, corti: true, capelli, gile: 0x6a5a44, ...piu });
  COMPARSE.metti(() => true, [
    ...[uomo('finanziere', 0x5a3a24, 0x2a1a10), { donna: true, abito: 0x3a6a8c, sotto: 0xfaf0dc, pettine: 'ricciolini', ricco: 1, capelli: 0xb5905a }, uomo('conte', 0x2c5a4a, 0x7a5230), uomo('visconte', 0x6a2430, 0x15100c)].map((asp, i) => { const a = i * PI / 2, d = asp.donna ? 0.98 : 0.84; return { asp, x: GIOCO.x + sin(a) * d, z: GIOCO.z + cos(a) * d, ry: a + PI, posa: 'carte' }; }),
    ...[1, 2].map(i => ({ asp: i === 1 ? popolo(0x4a5a3a, 0x5a3a20, { tipo: 'carrettiere' }) : { donna: true, abito: 0x6a4a5c, sotto: 0xd8ccb0, capelli: 0x4a3018, cuffia: true, grembiale: 0xb0a48c }, ...posto(TAV, i, i === 1 ? 1.27 : 1.35), posa: 'mangia' })),
    ...[1, 2, 3].map(i => ({ asp: [popolo(0x5a4a38, 0x9a9080, { tipo: 'nonno' }), popolo(0x6a3a2a, 0x2a1a10, { tipo: 'contadino' }), popolo(0x3a4a5a, 0x7a5230, { tipo: 'valletto' })][i - 1], ...posto(CARTE, i, 1.27), posa: 'carteL' }))
  ]);
  // chi entra ed esce dalla panca della locanda e' un passante come gli altri
  PASSANTI.push({ asp: { tipo: 'garzone', abito: 0x6a5238, brache: 0x4a4238, corti: true, capelli: 0x3a2414 }, a: [199.4, 68.4], b: [203.6, 75] });
  // ---- andare a sedersi: ci si volta davanti al posto, ci si abbassa coi piedi fermi, si sta un po' e ci si rialza ----
  function cerca(o) {
    if ((o.riposa === undefined ? (o.riposa = tempoTot + fra(8, 50)) : o.riposa) > tempoTot || o.con) return false; const r = stanzaIn(o.x, o.z); let m = null, D = 18;
    for (const s of POSTI) { if (s.di || !r || s.r !== r.id) continue; const p = davanti(s, GAMBA + 0.03), d = hypot(p.x - o.x, p.z - o.z) + Math.random() * 3; if (d < D && hypot(s.x - G.x, s.z - G.z) > 1.3 && cisiSta(p.x, p.z)) { D = d; m = s; } }
    if (!m) { o.riposa = tempoTot + 12; return false; } m.di = o; o.sedia = m; o.giu = 0; o.fa = 'siede'; o.fase = 'va'; o.eta = 0; o.occhi = null; o.via = strada(o, davanti(m, GAMBA + 0.03), 0.2); o.tappe = []; return true;
  }
  function via(o) { if (o.g.userData.fig.o.donna && o.giu !== undefined) grembo(o.g.userData.fig.ossa, 0); o.sedia.di = null; o.sedia = null; o.giu = 0; o.g.userData.fig.bada = false; o.siede = false; o.riposa = tempoTot + fra(20, 65); PASSEGGIO.ferma(o, fra(0.5, 1.5)); }
  function passo(o, dt) {
    const s = o.sedia, p = davanti(s, GAMBA + 0.03), f = o.g.userData.fig; o.eta += dt; f.discorre = f.annuisce = 0;
    if (o.fase === 'va') { if (dista(o) < 1.1) { o.lena = 0; return false; } if (o.eta > 60 || (o.via.length && !passoVerso(o, PASSEGGIO.andatura(o, dt, o.piano), dt))) { via(o); return false; } if (o.via.length) return true; if (hypot(p.x - o.x, p.z - o.z) > 0.12) { via(o); return false; } o.fase = 'gira'; o.eta = 0; return false; }
    o.ry = s.ry; o.siede = true; f.occhi = null;
    if (o.fase === 'gira') { const e = o.ry - o.g.rotation.y; if (Math.abs(atan2(sin(e), cos(e))) < 0.06 && f.amp < 0.05) { o.fase = 'giu'; o.eta = 0; o.resta = fra(25, 55); } return false; }
    if (o.fase === 'giu') { o.giu = min(1, o.giu + dt / 1.5); if (o.giu === 1) { o.fase = 'sta'; o.eta = 0; } }
    else if (o.fase === 'sta') { if (o.eta > o.resta && dista(o) > 1.2 && !(dialogo && dialogo.o === o) && VR.con !== o) { o.fase = 'su'; } }
    else { o.giu = max(0, o.giu - dt / 1.6); if (o.giu === 0) { o.x = p.x; o.z = p.z; via(o); return false; } }
    const k = o.giu * o.giu * (3 - 2 * o.giu), q = davanti(s, 0.03 + GAMBA * (1 - sin(1.5 * k) / sin(1.5))); o.x = q.x; o.z = q.z; return false;
  }
  function corpo(o) { // dopo l'animazione normale: valori assoluti, cosi' non si sommano da un fotogramma all'altro
    if (!o.sedia || !o.giu || !o.g.visible) return; const f = o.g.userData.fig, B = f.ossa, s = f.o.scala || 1, k = o.giu * o.giu * (3 - 2 * o.giu), a = 1.5 * k, c = (1 - cos(a)) / (1 - cos(1.5));
    B[OS.bacino].position.y = 0.94 + (0.52 / s - 0.94) * c; if (f.o.donna) grembo(B, c, s); B[OS.bacino].position.x *= 1 - k; B[OS.busto].rotation.x = 0.03 + 0.42 * sin(PI * k);
    if (!f.o.donna) for (const [i, l] of [[OS.cosciaS, 1], [OS.cosciaD, -1]]) { B[i].rotation.set(-a, 0, l * 0.1 * k); B[i + 1].rotation.set(a, 0, 0); B[i + 2].rotation.set(0, l * 0.12 * k, 0); }
    inGrembo(B, k, f.t);
  }
  return { POSTI, GIOCO, cerca, passo, corpo };
})();
