// LADRO: nessuno ti avverte. Sta fra la gente, si guarda intorno, gira, spia: sei tu che devi accorgertene. Se lo osservi un po' ruba davvero (una collana, una borsa, la merce di un banco, quello che porti) e scappa.
// Solo allora partono la musica e le indicazioni. Evo lo rincorre abbaiando; con «Evo, bloccalo!» gli salta al braccio. Quando lo fermi arrivano due guardie e lo portano in prigione. Va caricato dopo corte.js e prigione.js.
let ladro = null, tLadro = 150 + Math.random() * 150;
const ladroVivo = () => ladro && ladro.stato !== 'preso', ladroInFuga = () => !!ladro && (ladro.stato === 'fuga' || ladro.stato === 'bloccato');
const COVI = [[-21, -36], [-1, -37.5], [30, -37], [-10, 37.5], [12, 38.5], [-21, 38], [-21, 14], [70, 31], [49, -36.5], [69, -36.5], [26, -24], [23, 22], [40, -37]], FUGA = 100; // prima di FUGA secondi non sparisce mai: cambia strada
function chiamaGuardia() { const o = ronda.filter(q => !q.caccia).sort((a, b) => dista(a) - dista(b))[0]; if (!o || !ladroVivo()) return; o.caccia = true; o.ricalcola = 0; parola('Guardia', 'Al ladro! Ci penso io!', 'guardia2'); SUONI.effetto('prendi'); }

Object.assign(COMPARSE.FORME, { // la refurtiva, nella mano di chi scappa
  rCollana(L) { for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, x = Math.sin(a) * 0.045, y = -0.085 + Math.cos(a) * 0.085; L.add('tinta', 'sfera', 0xf6efe2, [x, y, 0.004 * Math.sin(i * 2)], [0.0075, 0.0075, 0.0075]); } L.add('oro', 'sfera', OROC, [0, -0.182, 0], [0.014, 0.018, 0.008]); L.add('tinta', 'sfera', 0xa01830, [0, -0.182, 0.006], [0.009, 0.012, 0.006]); },
  rBorsa(L) { L.add('tinta', 'sfera', 0x6a3a22, [0, -0.085, 0], [0.055, 0.06, 0.048]); L.add('tinta', 'cil', 0x5a2f1a, [0, -0.02, 0], [0.026, 0.05, 0.026]); L.add('oro', 'toro', OROC, [0, -0.032, 0], [0.028, 0.05, 0.028], [1.57, 0, 0]); },
  rCacio(L) { L.add('tinta', 'cil', 0xd8b04a, [0, -0.05, 0.05], [0.095, 0.07, 0.095], [1.57, 0, 0]); L.add('tinta', 'cil', 0xf0dc98, [0, -0.05, 0.05], [0.088, 0.074, 0.088], [1.57, 0, 0]); },
  rCavolo(L) { L.add('tinta', 'sfera', 0x7fa058, [0, -0.08, 0.02], [0.095, 0.085, 0.095]); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; L.add('tinta', 'sfera', i % 2 ? 0x6a8c48 : 0x90b068, [Math.sin(a) * 0.05, -0.1, 0.02 + Math.cos(a) * 0.05], [0.062, 0.058, 0.02], [0.5, a, 0]); } },
  rPesce(L) { L.add('tinta', 'sfera', 0x9fb0ba, [0, -0.15, 0], [0.034, 0.15, 0.02]); L.add('tinta', 'sfera', 0xd8dfe2, [0, -0.15, 0.006], [0.024, 0.13, 0.018]); for (const k of [-1, 1]) L.add('tinta', 'box', 0x7d8e98, [k * 0.02, -0.02, 0], [0.018, 0.075, 0.004], [0, 0, k * -0.5]); L.add('tinta', 'sfera', 0x1a1a1a, [0.012, -0.265, 0.014], [0.005, 0.005, 0.004]); },
  rPane(L) { L.add('tinta', 'sfera', 0x8a5426, [0, -0.06, 0.02], [0.075, 0.055, 0.14]); for (const k of [-1, 0, 1]) L.add('tinta', 'box', 0xe2bd86, [0, -0.008, 0.02 + k * 0.05], [0.08, 0.008, 0.012], [0, 0.5, 0]); }
});

const LADRO = {
  // non e' sempre lo stesso uomo, e finche' non ruba e' vestito come tanti
  ASPETTI: [
    { tipo: 'ladro', abito: 0x4a3f34, brache: 0x2c2620, corti: true, capelli: 0x15100c, calze: 0x5a5042, cappello: 0x241c16, gile: 0x5a4a34, dettagli: 0x6b5a3a },
    { tipo: 'ladro', abito: 0x3c4a44, brache: 0x34302a, corti: true, capelli: 0x7a4a22, calze: 0x8a7f6a, gile: 0x7a5a3a, dettagli: 0x6b5a3a, baffi: true },
    { tipo: 'ladro', abito: 0x5a2f38, brache: 0x2a2430, capelli: 0x2a1c14, cappello: 0x1c1618, piuma: 0x6a6258, gile: 0x8a7a5a, dettagli: 0x8a7440 },
    { tipo: 'detenuto', abito: 0x5c4e3e, brache: 0x3c342a, corti: true, capelli: 0x8a8074, cappello: 0x4a3c2a, gile: 0x4a4236, dettagli: 0x5a4c38 }
  ],
  // chi puo' essere derubato, che cosa perde e che cosa grida
  DAMA: ['La mia collana! Al ladro!', 'Aiuto! Mi ha strappato la collana!'], SIGNORE: ['La mia borsa! Fermate quel furfante!', 'Al ladro! I miei luigi d\'oro!'],
  NOTI: { montespan: ['rCollana', 'Le mie perle! Fermatelo subito!'], sevigne: ['rCollana', 'Mi hanno derubata! Ah, che lettera ne verrà fuori!'], isabelle: ['rCollana', 'La mia collana! Vi prego, rincorretelo!'], delfina: ['rCollana', 'La collana di mia madre! Fermatelo!'], monsieur: ['rBorsa', 'La mia borsa! E il nastro era nuovo!'] },
  BANCO: { perrine: ['rCacio', 'Il mio formaggio! Al ladro!', 'il formaggio di Perrine'], toussaint: ['rCavolo', 'Il mio cavolo più bello! Fermatelo!', 'il cavolo di Toussaint'], marthe: ['rPesce', 'Molla quel pesce, brigante!', 'il pesce di Marthe'], blaise: ['rPane', 'Il pane di mia moglie! Al ladro!', 'il pane di Blaise'] },
  RESA: ['Va bene, va bene! Mi arrendo!', 'Accidenti. Di solito corro di più.'], MORSO: 'Ahi! Toglietemi questo cane!',
  ARRESTO: ['In nome del Re, sei in arresto!', 'Ti conosco, furfante. Andiamo!'], GRAZIE: { dama: 'La mia collana! Siete il mio eroe.', signore: 'La mia borsa! Vi devo un favore.' },
  fra: (a, b) => a + Math.random() * (b - a), uno: l => l[Math.floor(Math.random() * l.length)],
  davanti: (x, z) => { const d = Math.hypot(x - G.x, z - G.z) || 1, y = VR.attiva && VR.attiva.testa ? VR.corredo.carro.rotation.y + (VR.attiva.locale || 0) : G.yaw; return ((x - G.x) * -Math.sin(y) + (z - G.z) * -Math.cos(y)) / d; }, // 1: dritto davanti a te
  nascosto(x, z) { const r = stanzaIn(x, z); return !!r && (!gruppoVisibile(r) || (Math.hypot(x - G.x, z - G.z) > 16 && (this.davanti(x, z) < 0.1 || !libera(G.x, G.z, x, z, 0.02)))); },
  visto(l) { const d = dista(l), r = stanzaIn(l.x, l.z); return l.g.visible && d < 16 && this.davanti(l.x, l.z) > 0.72 && (stanzaOra === r || d < 7) && libera(G.x, G.z, l.x, l.z, 0.02); },
  // ---- chi, e dove: mai dove lo stai guardando, mai uguale alle ultime volte ----
  vittime() {
    const V = [], c = st.compito; passanti.forEach((o, i) => { const a = PASSANTI[i].asp; if (a.ricco) V.push({ k: 'p' + i, o, che: 'dama', b: 'rCollana', cosa: 'la collana', nome: 'Una dama di corte', voce: 'dama', grido: this.uno(this.DAMA) }); else if (!a.donna && !a.corti) V.push({ k: 'p' + i, o, che: 'signore', b: 'rBorsa', cosa: 'la borsa', nome: 'Un cortigiano', voce: 'signore', grido: this.uno(this.SIGNORE) }); });
    for (const id in this.NOTI) if (GENTE[id]) { const [b, grido] = this.NOTI[id]; V.push({ k: id, o: GENTE[id], b, cosa: b === 'rBorsa' ? 'la borsa' : 'la collana', nome: PERSONE[id].nome.split(',')[0], voce: id, grido }); }
    for (const id in this.BANCO) if (GENTE[id] && BANCHI[id]) { const [b, grido, cosa] = this.BANCO[id]; V.push({ k: id, o: BANCHI[id].qui, banco: GENTE[id], b, cosa, nome: PERSONE[id].nome, voce: id, grido }); }
    if (c && c.zaino && Math.random() < 0.3) V.push({ k: 'tu', o: G, tu: true });
    const gia = st.furti || []; return V.filter(v => !gia.includes(v.k)).sort(() => Math.random() - 0.5);
  },
  posto(v) { const r = stanzaIn(v.o.x, v.o.z); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, d = v.tu ? this.fra(17, 30) : v.banco ? this.fra(4, 13) : this.fra(3.5, 8), x = v.o.x + Math.sin(a) * d, z = v.o.z + Math.cos(a) * d, q = stanzaIn(x, z); if (q && !q.segreta && (v.tu || q === r) && puoStare(x, z, 0.32) && ANIMALI.portaLibera(x, z) && this.nascosto(x, z)) return [x, z]; } return null; },
  crea(missione) {
    let v = null, p = null; if (missione) { const L = COVI.filter(([x, z]) => { const r = stanzaIn(x, z); if (r === stanzaOra || gruppoVisibile(r) || !puoStare(x, z)) return false; const q = percorso(G.x, G.z, x, z, new Set()); return q && q.dist > 22 && q.dist < 95; }), qui = L.filter(([x, z]) => percorso(G.x, G.z, x, z, new Set()).dist < 55); p = this.uno(qui.length ? qui : L); }
    else for (const q of this.vittime()) { if (Math.hypot(q.o.x - G.x, q.o.z - G.z) > 60) continue; const s = percorso(G.x, G.z, q.o.x, q.o.z, new Set()); if (!s || s.dist > 75 || !(p = this.posto(q))) continue; v = q; break; }
    if (!p) return null; const i = Math.floor(Math.random() * this.ASPETTI.length), g = persona(missione ? { tipo: 'ladro', abito: 0x3a2c3c, brache: 0x1c1a18, corti: true, capelli: 0x15100c, calze: 0x3a342c, cappello: 0x15100c, piuma: 0x3a342c, gile: 0x3a342c, dettagli: 0x6b5a3a, maschera: true, sacco: true } : this.ASPETTI[i]); scena.add(g);
    ladro = { g, asp: i, x: p[0], z: p[1], ry: Math.random() * 6, tappe: [], via: [], stato: 'agguato', v, casa: p, eta: 0, visto: 0, pazienza: missione ? 3 : this.fra(15, 24), missione: !!missione, solido: true, fiato: 7, sosta: 0, tf: 0 }; g.userData.fig.bada = true;
    if (v) st.furti = [...(st.furti || []), v.k].slice(-2); if (missione) { const w = stanzaIn(...p); avviso(`Qualcuno si nasconde: ${w ? w.nome.split(',')[0] : 'qui vicino'}. Va' a cercarlo`); } return ladro;
  },
  guarda(l, a, lontano = 4) { l.g.userData.fig.occhi = { x: l.x + Math.sin(a) * lontano, z: l.z + Math.cos(a) * lontano }; },
  volta: (l, o) => { l.ry = Math.atan2(o.x - l.x, o.z - l.z); },
  // ---- il modo di fare sospetto: due passi, un'occhiata di qua e di la', finge di niente, spia la vittima ----
  agguato(l, dt) {
    const V = l.v ? l.v.o : { x: l.casa[0], z: l.casa[1] }, d = dista(l), ti = this.visto(l); if (ti) l.visto += dt; l.eta += 0;
    if (!l.missione && l.eta > 260 && this.nascosto(l.x, l.z) && d > 14) { togliLadro(); tLadro = this.fra(60, 160); return false; } // non l'hai notato: se ne va e non succede niente
    if (l.visto > l.pazienza && (ti || l.visto > l.pazienza + 6)) { l.via = []; l.tappe = []; if (l.missione) { fuggi(); avviso('Scappa! Rincorrilo', 'male'); SUONI.effetto('male'); return false; } if (d > 2 || l.v.tu) { l.stato = 'colpo'; l.t0 = l.eta; l.calcola = 0; return false; } }
    if (ti && !l.colto && !l.missione && d < 11 && tempoTot > (l.calmo || 0)) { l.colto = true; l.calmo = tempoTot + this.fra(5, 8); l.via = []; l.tappe = []; l.gesto = 'colto'; l.sosta = l.durata = 2.6; } if (!ti) l.colto = false; else if (tempoTot > (l.calmo || 0)) l.colto = false; // si accorge che lo guardi: resta di sasso, poi si volta e si nasconde sotto il cappello
    if ((l.scatta = (l.scatta || 0) - dt) < 0) { l.scatta = this.fra(0.7, 1.8); l.lato = l.lato > 0 ? -1 : 1; } // la testa gira a scatti, una volta di qua e una di la'
    if (l.via.length || l.tappe.length) { // cammina curvo, in punta di piedi; ogni due o tre passi si ferma di colpo e guarda alle spalle
      if ((l.passi = (l.passi === undefined ? this.fra(1.2, 2.4) : l.passi) - dt) < 0) { this.guarda(l, l.ry + l.lato * 1.7); if (l.passi < -1.1) l.passi = this.fra(1.2, 2.6); return false; }
      this.guarda(l, l.ry + l.lato * 0.9); if (passoVerso(l, l.svelto ? 1.25 : 0.72, dt)) return true; l.via = []; l.tappe = []; l.sosta = 0.4; }
    if (d < 2.3 && !l.missione && (l.disagio = (l.disagio || 0) - dt) <= 0) { l.disagio = 6; l.sosta = 0; l.svelto = true; l.gesto = 'via'; } // troppo vicino: si allontana con aria distratta
    if ((l.sosta -= dt) > 0) {
      if (l.gesto === 'colto') { if (l.sosta > 1.9) l.g.userData.fig.occhi = G; else { l.ry = Math.atan2(l.x - G.x, l.z - G.z) + 0.5 * l.lato; this.guarda(l, l.ry, 3); } return false; }
      if (l.gesto === 'spia') { if (ti && l.sosta < l.durata - 0.7) this.guarda(l, l.ry + l.lato * 1.3); else { this.volta(l, V); l.g.userData.fig.occhi = V; } }
      else if (l.gesto === 'finge') { this.guarda(l, l.ry + 0.25 * l.lato, 2); } else this.guarda(l, l.ry + l.lato * 1.25); return false;
    }
    const via = l.gesto === 'via', r = stanzaIn(V.x, V.z);
    if (via || l.cammina) { l.cammina = false; let m = null, voto = -1e9; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, s = this.fra(2.4, l.v && l.v.banco ? 6.5 : 5), x = V.x + Math.sin(a) * s, z = V.z + Math.cos(a) * s, q = stanzaIn(x, z); if (q !== r || !puoStare(x, z, 0.32) || !ANIMALI.portaLibera(x, z)) continue; const e = Math.hypot(x - l.x, z - l.z), t = Math.random() * 2 + (via ? Math.hypot(x - G.x, z - G.z) : -Math.abs(e - 2)) + (libera(l.x, l.z, x, z, 0.3) ? 2 : 0); if (e > 0.8 && t > voto) { voto = t; m = [x, z]; } } l.gesto = null; if (m) { l.svelto = via; mandaA(l, ...m); return false; } }
    l.cammina = true; l.svelto = false; let g; do g = this.uno(['guarda', 'spia', 'spia', 'finge', 'cappello', 'mani']); while (g === l.gesto); l.gesto = g; l.sosta = l.durata = this.fra(1.8, 3.4); if (g === 'finge') l.ry = Math.atan2(l.x - G.x, l.z - G.z) + this.fra(-0.6, 0.6); else if (g !== 'spia') l.ry += this.fra(-1, 1); return false;
  },
  // ---- si avvicina alle spalle e allunga la mano ----
  colpo(l, dt) {
    const v = l.v, o = v.o, D = Math.hypot(o.x - l.x, o.z - l.z), f = l.g.userData.fig; f.occhi = o; l.con = v.tu ? null : o;
    if (v.tu && (!st.compito || !st.compito.zaino)) return this.rinuncia(l); if (l.eta - l.t0 > 24) return this.rinuncia(l);
    if (!v.banco && !v.tu && D < 3.2 && passanti.includes(o) && o.fa !== 'sosta') { if (o.con) PASSEGGIO.lascia(o); PASSEGGIO.ferma(o, 9); }
    if (v.tu && D < 2.6 && this.davanti(l.x, l.z) > 0.9 && (l.scoperto = (l.scoperto || 0) + dt) > 1.1) return this.rinuncia(l); // lo guardi in faccia: ci ripensa
    if (D < (v.banco ? 0.75 : 1.02)) { l.stato = 'furto'; l.tf = 0; l.via = []; l.tappe = []; return false; }
    if ((l.calcola -= dt) <= 0) { l.calcola = 0.6; const a = v.banco || v.tu ? 0 : o.ry + Math.PI, x = o.x + (a ? Math.sin(a) * 0.8 : 0), z = o.z + (a ? Math.cos(a) * 0.8 : 0); if (libera(l.x, l.z, x, z, 0.28)) { l.tappe = []; l.via = [{ x, z }]; } else mandaA(l, x, z); }
    const va = passoVerso(l, v.tu ? 1.9 : 1.15, dt); if (!va && D < 1.5) { l.stato = 'furto'; l.tf = 0; } return va;
  },
  rinuncia(l) { l.con = null; if ((l.rinunce = (l.rinunce || 0) + 1) > 2) { l.eta = 999; l.pazienza = 1e9; } l.stato = 'agguato'; l.visto = l.pazienza - this.fra(4, 8); l.scoperto = 0; l.gesto = 'via'; l.sosta = 0; l.via = []; l.tappe = []; return false; },
  furto(l, dt) {
    const v = l.v, c = st.compito, prima = l.tf; l.tf += dt; this.volta(l, v.banco || v.o); l.g.userData.fig.occhi = null;
    if (prima < 0.5 && l.tf >= 0.5) {
      if (v.tu) { if (c && c.zaino) { c.rubato = c.zaino; c.zaino = null; aggiornaMano(); avviso(`Ti hanno rubato: ${c.rubato}. Riprendilo!`, 'male'); hud(); salva(); l.b = COMPARSE.forma('rBorsa'); } }
      else { l.b = COMPARSE.forma(v.b); parola(v.nome, v.grido, null); VOCI.di(v.voce, v.grido, passanti.includes(v.o) ? v.o : null); const o = v.banco || v.o; if (passanti.includes(o)) { PASSEGGIO.ferma(o, 12); o.derubato = tempoTot + 10; } o.g.userData.fig.occhi = l; l.spavento = [o, tempoTot + 7]; avviso(`Ha rubato ${v.cosa}! Rincorrilo`, 'male'); }
      if (l.b) l.g.add(l.b); SUONI.effetto('male');
    }
    if (l.tf > 0.8) { l.con = null; fuggi(); l.scatto = 1; } return false;
  },
  // ---- le braccia, dopo che la figura ha preso la sua posa ----
  // le pieghe si aggiungono alla posa: prima della prossima si tolgono, altrimenti quando la figura salta un aggiornamento si sommano
  PIEGHE: ['busto', 'testa', 'bacino', 'cosciaS', 'cosciaD'].flatMap(n => (n.startsWith('coscia') ? [0, 1, 2].map(i => [n, i]) : [[n, 0]])),
  spiega(l) { if (l.base) for (const [o, x, y, z, h] of l.base) { o.rotation.set(x, y, z); o.position.y = h; } l.base = null; },
  gesti(l) {
    if (!l.g.visible) return; const B = l.g.userData.fig.ossa; l.base = this.PIEGHE.map(([n, i]) => { const o = B[OS[n] + i]; return [o, o.rotation.x, o.rotation.y, o.rotation.z, o.position.y]; }); const t = tempoTot, b = (...a) => SERVITU.braccio(B, ...a), fermo = !l.via.length;
    if (l.stato === 'agguato' || l.stato === 'colpo') { // tutto il corpo: curvo, le spalle che seguono la testa, le mani raccolte davanti
      const q = (n, v) => (l[n] = (l[n] || 0) + (v - (l[n] || 0)) * 0.09), va = !fermo && !(l.passi < 0) || l.stato === 'colpo', c = q('curvo', l.gesto === 'finge' && fermo ? -0.04 : va ? 0.5 : l.gesto === 'colto' && l.sosta > 1.9 ? 0.08 : l.gesto === 'spia' ? 0.42 : 0.26), w = q('storce', l.gesto === 'finge' || l.gesto === 'colto' ? 0 : (l.lato || 0) * 0.42), z = q('spunta', fermo && l.gesto === 'spia' ? (l.lato || 1) * 0.36 : 0), m = q('raccolte', va || !fermo ? 1 : 0);
      B[OS.busto].rotation.x += c; B[OS.busto].rotation.y += w; B[OS.busto].rotation.z += z; B[OS.testa].rotation.x -= c * 0.75; B[OS.testa].rotation.z -= z * 0.6;
      { const g = Math.max(0, c) * 0.85; B[OS.bacino].position.y -= 0.84 * (1 - Math.cos(g)); for (const i of [OS.cosciaS, OS.cosciaD]) { B[i].rotation.x -= g; B[i + 1].rotation.x += 2 * g; B[i + 2].rotation.x -= g; } } // le ginocchia piegate, i piedi restano a terra
      if (m > 0.02) { const p = Math.sin(t * 5) * 0.07; b(1, (-0.55 + p) * m, 0, 0.06, -1.55 * m, -0.5 * m); b(-1, (-0.55 - p) * m, 0, -0.06, -1.55 * m, 0.5 * m); }
    }
    if (l.stato === 'agguato' && fermo && l.sosta > 0) { const k = Math.min(1, l.sosta * 3, (l.durata - l.sosta) * 3); if (l.gesto === 'guarda') b(-1, -1.95 * k, 0, -0.25 * k, -1.95 * k, 0.5 * k); if (l.gesto === 'colto' && l.sosta < 1.9) { B[OS.testa].rotation.x += 0.3 * k; b(1, 0.42 * k, 0, 0.1, -0.5 * k, -0.75 * k); } if (l.gesto === 'cappello' || (l.gesto === 'colto' && l.sosta < 1.9)) b(-1, -2.35 * k, 0, -0.12 * k, -1.75 * k, 0.25 * k); if (l.gesto === 'mani') { const w = Math.sin(t * 6) * 0.06; b(1, -0.62 * k, 0, 0.05, -1.25 * k, -0.62 * k + w); b(-1, -0.62 * k, 0, -0.05, -1.25 * k, 0.62 * k - w); } if (l.gesto === 'finge') { b(1, 0.42 * k, 0, 0.1, -0.5 * k, -0.75 * k); b(-1, 0.42 * k, 0, -0.1, -0.5 * k, 0.75 * k); } }
    if (l.stato === 'furto') { const k = Math.sin(Math.min(1, l.tf / 0.8) * Math.PI); b(-1, -0.2 - 1.25 * k, 0, 0.12 * k, -0.35 * (1 - k) - 0.1, 0.1); }
    if (l.stato === 'bloccato') { b(-1, -0.72 + 0.1 * Math.sin(t * 9), 0, -0.3, -0.22, 0); b(1, -1.7 + 0.4 * Math.sin(t * 5.3), 0, 0.55, -0.7 + 0.2 * Math.sin(t * 7), 0); B[OS.busto].rotation.x += 0.26; }
    if (l.stato === 'preso') { const k = l.mani = Math.min(1, (l.mani || 0) + 0.06), g = SCORTA.presi ? 1 : 0; l.dietro = (l.dietro || 0) + (g - (l.dietro || 0)) * 0.06; const s = (1 - l.dietro) * k, q = l.dietro; for (const e of [1, -1]) b(e, -2.5 * s + 0.5 * q, 0, e * (0.35 * s + 0.08 * q), -0.85 * s - 0.42 * q, e * (0.1 * s - 0.72 * q)); B[OS.testa].rotation.x += 0.22 * q; }
    if (l.b) { const m = B[l.altra ? OS.manoS : OS.manoD]; m.updateWorldMatrix(true, false); l.b.position.copy(l.g.worldToLocal(m.localToWorld(this.v3.set(0, -0.075, 0.012)))); l.b.rotation.z = 0.12 * Math.sin(t * 7); }
  },
  v3: new THREE.Vector3(),
  polso(v) { const m = ladro.g.userData.fig.ossa[OS.manoD]; m.updateWorldMatrix(true, false); return m.localToWorld(v.set(0, 0.03, 0)); }, // dove morde Evo
  azzanna() { const l = ladro; l.stato = 'bloccato'; l.via = []; l.tappe = []; l.tenuto = 0; l.altra = true; avviso('Evo gli ha morso il braccio! Corri a fermarlo', 'bene'); SUONI.effetto('bene'); VOCI.di('comparsa2', this.MORSO, l); }
};
function togliLadro() { if (ladro) { if (ladro.spavento) ladro.spavento[0].g.userData.fig.occhi = null; smonta(ladro.g); } ladro = null; SCORTA.via(); }
function cambiaStrada(l) { const q = stanzaIn(l.x, l.z), paese = q && q.borgo || l.x > 118, M = (paese ? [[236, 50], [186, 18], [122, 21], [186, 50], [214, 63], [236, 18]] : [[87, -21], [87, 21], [100, 21], [100, -21]]).filter(m => puoStare(m[0], m[1], 0.3) && Math.hypot(m[0] - l.x, m[1] - l.z) > 9 && !(l.fine && m[0] === l.fine[0] && m[1] === l.fine[1])); const voto = m => Math.hypot(m[0] - G.x, m[1] - G.z) - Math.hypot(m[0] - l.x, m[1] - l.z) * 0.8 + Math.random() * 14; M.sort((a, b) => voto(b) - voto(a)); l.urti = 0; if (M[0]) mandaA(l, ...M[0]); }
function fuggi() { const l = ladro; l.stato = 'fuga'; l.eta = 0; l.fine = null; l.g.userData.fig.occhi = null; cambiaStrada(l); }
// Scappa davvero solo se gli sei addosso: lontano da te rallenta e riprende fiato
function passoFuga(l, dt) {
  const d = dista(l), addosso = d < 9 && Math.abs(stanzaOra && stanzaOra.y || 0) < 9; l.scatto = Math.max(0, (l.scatto || 0) - dt); l.fiato -= dt * (d < 9 ? 1 : 0.4); if (l.fiato < -1.8) l.fiato = 7 + Math.random() * 4;
  const morso = EVO.E.stato === 'caccia' && Math.hypot(EVO.E.x - l.x, EVO.E.z - l.z) < 2.4 ? 0.8 : 1, vuole = l.scatto ? 5 : l.fiato < 0 ? 1.1 : (addosso ? 3.7 : d < 18 ? 2.7 : 1.9) * morso; l.corre = (l.corre || 0) + (vuole - (l.corre || 0)) * Math.min(1, dt * 4);
  if (passoVerso(l, Math.max(0.3, l.corre), dt)) { if (l.urti > 5) cambiaStrada(l); return true; }
  if (l.eta > FUGA && (d > 24 || LADRO.nascosto(l.x, l.z))) return false; if ((l.riprova = (l.riprova || 0) - dt) < 0) { l.riprova = 0.4; cambiaStrada(l); } return true;
}
// La refurtiva persa si va a riprendere dove si era presa: mai un vicolo cieco.
function rimediaFurto() {
  const c = st.compito; if (!c || !c.rubato) return; const passi = trovaCompito(c.id).passi, cosa = c.rubato; let i = c.passo; while (i > 0 && !daCosa(passi[i])) i--;
  c.rubato = null; c.passo = i; c.usati = []; if (passi[i].t === 'spesa') { rendiPaga(); delete c.paga; daiPaga(passi[i]); } c.tempo += 40; avviso(`Devi andare a riprendere: ${cosa}`); hud(); salva();
}
function prendiLadro(tu) {
  const l = ladro; if (!l || l.stato === 'preso') return; l.stato = 'preso'; l.eta = 0; l.via = []; l.tappe = []; st.ladri = (st.ladri || 0) + 1; const c = st.compito, v = l.v, f = l.g.userData.fig; f.occhi = null;
  if (c && c.rubato) { c.zaino = c.rubato; c.rubato = null; aggiornaMano(); avviso(`Hai recuperato: ${c.zaino}`, 'bene'); } else if (v && l.b) avviso(`Hai recuperato ${v.cosa}`, 'bene'); if (l.b) { l.g.remove(l.b); l.b = null; }
  if (c) c.tempo += 20; punti(tu ? 35 : 20, tu ? 'Hai fermato il ladro' : 'La guardia ha preso il ladro');
  const p = passoOra(); if (l.missione && p && p.t === 'ladro') { avviso(p.r); avanti(); } tLadro = LADRO.fra(420, 1100); VOCI.di('comparsa2', LADRO.uno(LADRO.RESA), l); SCORTA.chiama(l); salva();
}
function muoviLadro(dt) {
  const p = passoOra(), c = st.compito, missione = p && p.t === 'ladro'; if (missione && ladro && !ladro.missione) togliLadro();
  if (!ladro) {
    if (c && c.rubato) return rimediaFurto(); tLadro -= dt; if (missione) { if (tLadro > 4) tLadro = 4; } else if (st.conta < 2 || ballo || CARROZZA.dentro || (p && (p.nascosto || p.luogo || !['prendi', 'consegna', 'usa'].includes(p.t))) || (c && trovaCompito(c.id).speciale)) { tLadro = Math.max(tLadro, 12); return; }
    if (tLadro <= 0) { tLadro = missione ? 3 : 25; LADRO.crea(missione); } return;
  }
  const l = ladro; l.eta += dt; let va = false; if (l.missione && !missione && l.stato !== 'preso') return togliLadro();
  if (l.spavento) { const [o, fino] = l.spavento; if (tempoTot > fino) { o.g.userData.fig.occhi = null; l.spavento = null; } else if (passanti.includes(o)) o.ry = Math.atan2(l.x - o.x, l.z - o.z); }
  if (l.stato === 'preso') { va = SCORTA.passo(l, dt); if (!ladro) return; }
  else if (l.stato === 'agguato') { va = LADRO.agguato(l, dt); if (!ladro) return; }
  else if (l.stato === 'colpo') va = LADRO.colpo(l, dt); else if (l.stato === 'furto') LADRO.furto(l, dt);
  else if (l.stato === 'bloccato') { l.tenuto += dt; l.ry += Math.sin(tempoTot * 1.7) * dt * 1.1; if (EVO.E.stato !== 'caccia' || l.tenuto > 45) { if (EVO.E.stato === 'caccia') { EVO.E.ordine = false; avviso('Il ladro si è liberato!', 'male'); } fuggi(); l.scatto = 1; } }
  else {
    va = passoFuga(l, dt);
    if (!va) { avviso(l.missione ? 'Il complice è sfuggito, ma è ancora nei paraggi' : 'Il ladro è scappato', 'male'); togliLadro(); if (c && c.rubato) rimediaFurto(); tLadro = missione ? 5 : LADRO.fra(300, 800); return; }
  }
  LADRO.spiega(l); posa(l, dt, va); LADRO.gesti(l);
}
function allarme() { // solo mentre scappa
  const e = $('allarme'), l = ladro; e.hidden = !ladroInFuga(); if (e.hidden) return; const r = percorso(G.x, G.z, l.x, l.z, new Set(st.segreti)), w = stanzaIn(l.x, l.z); if (!r) return;
  let q = r.punti[0]; if (r.punti.length > 1 && dista(q) < 1.6) q = r.punti[1]; e.querySelector('svg').style.transform = `rotate(${-(Math.atan2(-(q.x - G.x), -(q.z - G.z)) - G.yaw)}rad)`;
  e.lastElementChild.textContent = `${l.stato === 'bloccato' ? 'Evo tiene il ladro' : l.missione ? 'Il complice' : 'Ladro in fuga'}: ${w ? w.nome.split(',')[0] : ''}, ${Math.round(r.dist)} metri`;
}

// ---- Le guardie che lo portano via: arrivano di corsa da dove non le vedi, lo prendono per le braccia e vanno verso la prigione del villaggio ----
const SCORTA = {
  g: [], presi: false,
  chiama(l) {
    this.via(); let p = null, meglio = 1e9, prove = 0; for (let i = 0; i < 90 && prove < 8; i++) { const a = Math.random() * 6.283, d = LADRO.fra(9, 30), x = l.x + Math.sin(a) * d, z = l.z + Math.cos(a) * d, r = stanzaIn(x, z); if (!r || r.segreta || !puoStare(x, z, 0.4) || !LADRO.nascosto(x, z)) continue; prove++; const s = percorso(x, z, l.x, l.z, new Set()); if (s && s.dist > 8 && s.dist < meglio) { meglio = s.dist; p = [x, z]; } }
    if (!p) for (let i = 0; i < 60 && !p; i++) { const a = G.yaw + LADRO.fra(-0.9, 0.9), d = LADRO.fra(5, 14), x = G.x + Math.sin(a) * d, z = G.z + Math.cos(a) * d; if (stanzaIn(x, z) && puoStare(x, z, 0.4) && percorso(x, z, l.x, l.z, new Set())) p = [x, z]; } // alle tue spalle
    this.t = 0; this.fase = 'arrivo'; if (!p) return; const { alabarda, ...asp } = PERSONE.guardia.asp; void alabarda;
    for (const i of [0, 1]) { const g = persona({ ...asp, tipo: 'ronda' + (1 + i * 2), capelli: [0x3a2414, 0x9a7a4a][i], abito: 0x23408f, brache: 0xb3202f }); g.userData.fig.bada = true; scena.add(g); const x = p[0] + (puoStare(p[0] + 0.7, p[1], 0.3) ? 0.7 * i : 0); this.g.push({ g, x, z: p[1] - (x === p[0] ? 0 : 0.2 * i), ry: 0, tappe: [], via: [], solido: true, lato: i ? 1 : -1, calcola: i * 0.2 }); }
  },
  via() { for (const o of this.g) smonta(o.g); this.g = []; this.presi = false; this.fase = null; },
  fianco(l, o, k = 0.62) { const x = l.x + Math.cos(l.ry) * k * o.lato, z = l.z - Math.sin(l.ry) * k * o.lato; return puoStare(x, z, 0.12) ? { x, z } : { x: l.x - Math.sin(l.ry) * 0.75 + Math.cos(l.ry) * 0.22 * o.lato, z: l.z - Math.cos(l.ry) * 0.75 - Math.sin(l.ry) * 0.22 * o.lato }; }, // nelle porte strette gli stanno dietro
  passo(l, dt) {
    this.t += dt; const f = l.g.userData.fig, v = l.v; let va = false;
    if (this.fase === 'arrivo') {
      if (l.eta < 6) LADRO.volta(l, G); f.occhi = G; let qui = 0;
      // un gradino o una siepe in mezzo: arriva da un'altra parte
      for (const o of this.g) { const m = this.fianco(l, o), d = Math.hypot(m.x - o.x, m.z - o.z); o.presso = Math.hypot(l.x - o.x, l.z - o.z) < 1.5 ? (o.presso || 0) + dt : 0; if (d < 0.35 || o.presso > 1.2 || o.qui) { o.qui = true; qui++; o.x += (m.x - o.x) * Math.min(1, dt * 5); o.z += (m.z - o.z) * Math.min(1, dt * 5); o.ry = Math.atan2(l.x - o.x, l.z - o.z); posa(o, dt, false); continue; } if (d < 2.4 && libera(o.x, o.z, m.x, m.z, 0.14)) { o.tappe = []; o.via = [m]; } else if ((o.calcola -= dt) < 0) { o.calcola = 1.2; let q = m; if (d < 5 && (o.giri = (o.giri || 0) + 1) > 1) for (let i = 0; i < 16; i++) { const a = i * 0.3927, x = l.x + Math.sin(a) * 0.8, z = l.z + Math.cos(a) * 0.8; if (puoStare(x, z, 0.3) && libera(o.x, o.z, x, z, 0.2)) { q = { x, z }; break; } } mandaA(o, q.x, q.z); } posa(o, dt, passoVerso(o, d < 3 ? 2.4 : 4.6, dt)); }
      if (this.g.length && qui === 2 || (qui && this.t > 11) || this.t > 26) { if (!qui) return this.fine(l); for (const o of this.g) if (!o.qui) smonta(o.g); this.g = this.g.filter(o => o.qui); this.fase = 'presa'; this.t = 0; this.presi = true; const t = LADRO.uno(LADRO.ARRESTO); parola('Guardia', t, null); VOCI.di('guardia2', t, this.g[0]); }
      return false;
    }
    if (this.fase === 'presa') { f.occhi = null; for (const o of this.g) { const m = this.fianco(l, o, 0.5); o.x += (m.x - o.x) * Math.min(1, dt * 4); o.z += (m.z - o.z) * Math.min(1, dt * 4); o.ry = l.ry; posa(o, dt, false); } this.tieni(l); if (this.t > 2.6) { this.fase = 'porta'; this.t = 0; mandaA(l, 219, 69.8); if (!l.missione) { avviso('Le guardie lo portano nella prigione del villaggio'); if (v && !v.tu && (v.voce === 'dama' || v.voce === 'signore') && dista(v.o) < 25) { parola(v.nome, LADRO.GRAZIE[v.voce], null); VOCI.di(v.voce, LADRO.GRAZIE[v.voce], v.o); } } } return false; }
    va = passoVerso(l, 1.3, dt); const x = l.x - 219, z = l.z - 69.8; if (!va && Math.hypot(x, z) > 1 && (this.riprova = (this.riprova || 0) - dt) < 0) { this.riprova = 1; mandaA(l, 219, 69.8); }
    for (const o of this.g) { const m = this.fianco(l, o, 0.5); o.x += (m.x - o.x) * Math.min(1, dt * 7); o.z += (m.z - o.z) * Math.min(1, dt * 7); o.ry = l.ry; posa(o, dt, va); } this.tieni(l);
    if (Math.hypot(x, z) < 1 || (this.t > 3 && (LADRO.nascosto(l.x, l.z) || dista(l) > 45))) return this.fine(l); return va;
  },
  tieni(l) { for (const o of this.g) if (o.g.visible) SERVITU.braccio(o.g.userData.fig.ossa, -o.lato, -0.5, 0, -o.lato * 0.12, -0.75, o.lato * 0.75); void l; }, // la mano verso il prigioniero
  fine(l) { st.cella = { i: l.missione ? 0 : l.asp, fino: st.secondi + 2400 }; togliLadro(); salva(); return false; }
};
// in cella ci trovi proprio lui, finche' non lo lasciano andare
LADRO.ASPETTI.forEach((a, i) => { const { cappello, piuma, ...asp } = a; void cappello; void piuma; COMPARSE.metti(() => !!st && !!st.cella && st.cella.i === i && st.secondi < st.cella.fino, [{ asp, x: 214.5, z: 74.3, ry: Math.PI, posa: 'detenuto' }]); });
