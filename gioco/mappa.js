// MAPPA: unica fonte per muri, collisioni, minimappa e percorsi.
// Assi: x cresce verso est (citta'), z cresce verso sud. Unita' = metri.
// Lati di una stanza: n (z0), s (z1), o (x0), e (x1).
const STANZE = {};
const PORTE = [];

function stanza(id, nome, x0, x1, z0, z1, opz) {
  STANZE[id] = Object.assign({ id, nome, x0, x1, z0, z1, y: 0, h: 6, porte: [] }, opz);
}
// asse 'x': la parete sta a x costante; asse 'z': la parete sta a z costante
function porta(a, b, x, z, asse, w, h, opz) {
  const p = Object.assign({ i: PORTE.length, a, b, x, z, asse, w, h, apertura: 0 }, opz);
  PORTE.push(p);
  STANZE[a].porte.push(p);
  STANZE[b].porte.push(p);
}

// ---- Piano nobile (pavimento a 3 metri) ----
const PN = { y: 3 };
stanza('galleria', 'Galleria degli Specchi', -26, -16, -30, 30, { ...PN, h: 7, muro: 'marmoBianco', pav: 'parquet', volta: 3.2 });
stanza('guerra', 'Salone della Guerra', -26, -16, -42, -30, { ...PN, h: 8, muro: 'marmoVerde', pav: 'parquet', sof: 'guerra' });
stanza('pace', 'Salone della Pace', -26, -16, 30, 42, { ...PN, h: 8, muro: 'marmoBianco', pav: 'parquet', sof: 'pace' });
stanza('apollo', 'Salone di Apollo, sala del trono', -16, -6, -42, -32, { ...PN, h: 7.5, muro: 'damascoApollo', pav: 'parquet', sof: 'apollo' });
stanza('mercurio', 'Salone di Mercurio', -6, 4, -42, -32, { ...PN, h: 7.5, muro: 'damascoCremisi', pav: 'parquet', sof: 'mercurio' });
stanza('marte', 'Salone di Marte', 4, 16, -42, -32, { ...PN, h: 7.5, muro: 'damascoMarte', pav: 'parquet', sof: 'marte' });
stanza('diana', 'Salone di Diana', 16, 26, -42, -32, { ...PN, h: 7.5, muro: 'marmoVerde', pav: 'marmo', sof: 'diana' });
stanza('venere', 'Salone di Venere', 26, 36, -42, -32, { ...PN, h: 7.5, muro: 'marmoRosso', pav: 'marmo', sof: 'venere' });
stanza('abbondanza', "Salone dell'Abbondanza", 36, 44, -42, -32, { ...PN, h: 7, muro: 'damascoVelluto', pav: 'parquet', sof: 'abbondanza' });
stanza('ercole', "Salone d'Ercole", 40, 58, -56, -42, { ...PN, h: 8, muro: 'marmoRosso', pav: 'parquet', sof: 'diana' });
stanza('regina', 'Camera della Regina', -16, -4, 32, 42, { ...PN, h: 7, muro: 'damascoFiori', pav: 'parquet', sof: 'regina' });
stanza('nobili', 'Salone dei Nobili', -4, 6, 32, 42, { ...PN, h: 7, muro: 'damascoNobili', pav: 'parquet', sof: 'mercurio' });
stanza('couvert', 'Sala del Gran Coperto', 6, 18, 32, 42, { ...PN, h: 7, muro: 'damascoCoperto', pav: 'parquet', sof: 'marte' });
stanza('guardie', 'Sala delle Guardie', 18, 28, 32, 42, { ...PN, h: 7, muro: 'marmoBianco', pav: 'marmo', sof: 'guerra' });
stanza('camera', 'Camera del Re', -16, -4, -6, 6, { ...PN, h: 7, muro: 'boiserieOro', pav: 'parquet', sof: 'semplice' });
stanza('consiglio', 'Gabinetto del Consiglio', -16, -4, -18, -6, { ...PN, h: 6, muro: 'boiserie', pav: 'parquet', sof: 'semplice' });
stanza('anticamera', 'Anticamera del Re', -16, -4, 6, 18, { ...PN, h: 6, muro: 'boiserie', pav: 'parquet', sof: 'semplice' });

// ---- Scale ----
stanza('scala', 'Scala degli Ambasciatori', 18, 34, -32, -16, { y: 0, h: 11, muro: 'marmoScala', pav: 'marmo', sof: 'diana', rampa: { asse: 'z', da: -18, al: -28, y0: 0, y1: 3 } });
stanza('scalaRegina', 'Scala della Regina', 18, 28, 16, 32, { y: 0, h: 10, muro: 'marmoScala', pav: 'marmo', sof: 'semplice', rampa: { asse: 'z', da: 18, al: 28, y0: 0, y1: 3 } });

// ---- Esterni ----
const EST = { fuori: true, h: 15 };
// la parte di marmo sta piu' in alto: cinque gradini fra x 12 e x 13.6
stanza('balcone', 'Balcone del Re', -4, -1.5, -7, 7, { ...EST, y: 3, balcone: true }); // sta sopra la corte: va scritto prima, cosi' chi e' qui non risulta di sotto
stanza('corte', 'Corte di Marmo', -4, 44, -16, 16, { ...EST, rampa: { asse: 'x', da: 13.6, al: 12, y0: 0, y1: 0.6, gradini: 5 }, pav: 'ciottoli', bordi: { n: 'mattoni', s: 'mattoni', o: 'mattoni', e: 'niente' } });
stanza('onore', "Corte d'Onore", 44, 74, -26, 26, { ...EST, pav: 'ciottoli', bordi: { n: 'mattoni', s: 'mattoni', o: 'mattoni', e: 'cancello' } });
stanza('piazza', "Piazza d'Armi", 74, 92, -26, 26, { ...EST, pav: 'ghiaia', bordi: { n: 'siepe', s: 'niente', o: 'cancello', e: 'niente' } });
stanza('armi', "Piazza d'Armi", 92, 119, -42, 42, { ...EST, pav: 'ghiaia', bordi: { n: 'siepe', s: 'siepe', o: 'niente', e: 'niente' } }); // la piazza si allarga verso le scuderie, come nella pianta: i lati li disegna armi.js
stanza('terrazza', 'Terrazza sui giardini', -40, -26, -12, 12, { ...EST, pav: 'ghiaia', bordi: { n: 'balaustra', s: 'balaustra', o: 'niente', e: 'pietra' }, rampa: { asse: 'x', da: -30, al: -38, y0: 3, y1: 0 } });
stanza('gN', 'Giardini, lato nord', -40, -26, -62, -12, { ...EST, pav: 'ghiaia', bordi: { n: 'siepe', s: 'muretto', o: 'niente', e: 'pietra' } });
stanza('gS', 'Giardini, lato sud', -40, -26, 12, 62, { ...EST, pav: 'ghiaia', bordi: { n: 'muretto', s: 'siepe', o: 'niente', e: 'pietra' } });
stanza('giardino', 'Giardini di Le Nôtre', -130, -40, -62, 62, { ...EST, pav: 'ghiaia', bordi: { n: 'siepe', s: 'siepe', o: 'balaustra', e: 'niente' } });

// ---- Servizi e ospiti (piano terra) ----
stanza('scuderia', 'Grande Scuderia', 119, 147, -14, 14, { h: 7, muro: 'pietra', pav: 'terra', sof: 'travi' });
stanza('cucina', 'Cucine reali', 44, 58, 26, 42, { h: 5, muro: 'intonaco', pav: 'cottoV', sof: 'travi' });
stanza('forno', 'Forno del pane', 58, 66, 26, 42, { h: 5, muro: 'intonaco', pav: 'cottoV', sof: 'travi' });
stanza('dispensa', 'Dispensa e cantina', 66, 74, 26, 42, { h: 4.5, muro: 'pietra', pav: 'lastre', sof: 'travi' });
stanza('servitu', 'Alloggi della servitù', 74, 84, 26, 42, { h: 4.5, muro: 'intonaco', pav: 'tavole', sof: 'travi' });
stanza('lavanderia', 'Lavanderia', 84, 92, 26, 42, { h: 4.5, muro: 'pietra', pav: 'lastre', sof: 'travi' });
stanza('chiesa', 'Chiesa di Notre-Dame', 226, 238, 57, 82, { h: 8.6, muro: 'pietra', pav: 'lastre', sof: 'travi', rampa: { asse: 'z', da: 74.9, al: 75.7, y0: 0, y1: 0.32 } }); // sta in parte dentro il villaggio: va registrata prima, cosi' stanzaIn trova lei
stanza('viale', 'Viale di Parigi', 119, 182, 14, 28, { fuori: true, h: 5, borgo: true, pav: 'ghiaia', bordi: { n: 'muretto', s: 'muretto', o: 'conci', e: 'conci' } });
stanza('villaggio', 'Villaggio di Versailles', 182, 240, 14, 66, { fuori: true, h: 5, borgo: true, pav: 'ciottoli', bordi: { n: 'conci', s: 'conci', o: 'conci', e: 'conci' } });
stanza('mulino', 'Mulino a vento', 240, 252, 30, 44, { h: 7, muro: 'pietra', pav: 'tavole', sof: 'travi' });
stanza('locanda', 'Locanda del Cavallo Bianco', 194, 208, 66, 78, { h: 4.5, muro: 'intonaco', pav: 'cottoV', sof: 'travi' });
stanza('prigione', 'Prigione del villaggio', 212, 226, 66, 76, { h: 3.7, muro: 'pietra', pav: 'terraNuda', sof: 'travi' });
stanza('corridoio', 'Corridoio degli ospiti', 44, 74, -32, -26, { h: 5, muro: 'boiserie', pav: 'marmo', sof: 'semplice' });
stanza('blu', 'Stanza Blu', 44, 54, -42, -32, { h: 5, muro: 'damascoBlu', pav: 'parquet', sof: 'semplice', ospiti: true });
stanza('verde', 'Stanza Verde', 54, 64, -42, -32, { h: 5, muro: 'damascoVerde', pav: 'parquet', sof: 'semplice', ospiti: true });
stanza('rossa', 'Stanza Rossa', 64, 74, -42, -32, { h: 5, muro: 'damascoRosso', pav: 'parquet', sof: 'semplice', ospiti: true });

// ---- Passaggi segreti ----
const SEG = { segreta: true, h: 3, muro: 'pietra', pav: 'assi', sof: 'travi' };
stanza('pA', 'Passaggio del Consiglio', -9, -6.5, -32, -18, { ...SEG, y: 3 });
stanza('pB', 'Passaggio del Re', -11, -8.5, 18, 32, { ...SEG, y: 3 });
stanza('pC', 'Scaletta dei cortigiani', 38, 44, -32, -20, { ...SEG, rampa: { asse: 'z', da: -23.5, al: -30.5, y0: 0, y1: 3 } });
stanza('pD', 'Passaggio dei servitori', 28, 44, 34, 36.5, { ...SEG, rampa: { asse: 'x', da: 42, al: 30, y0: 0, y1: 3 } });
stanza('pE', 'Gabinetto segreto', -16, -10, -30, -20, { ...SEG, y: 3, h: 3.6, muro: 'boiserieOro' });
stanza('pF', "Cunicolo dell'Orangerie", -26, -22, 42, 62, { ...SEG, rampa: { asse: 'z', da: 56, al: 44, y0: 0, y1: 3 } });
stanza('pG', 'Cunicolo del grano', 68, 182, 42, 44.5, { ...SEG });

// ---- Porte ----
porta('guerra', 'galleria', -21, -30, 'z', 3, 4.4);
porta('galleria', 'pace', -21, 30, 'z', 3, 4.4);
porta('guerra', 'apollo', -16, -37, 'x', 1.9, 3.4);
porta('apollo', 'mercurio', -6, -37, 'x', 1.9, 3.4);
porta('mercurio', 'marte', 4, -37, 'x', 1.9, 3.4);
porta('marte', 'diana', 16, -37, 'x', 1.9, 3.4);
porta('diana', 'venere', 26, -37, 'x', 1.9, 3.4);
porta('venere', 'abbondanza', 36, -37, 'x', 1.9, 3.4);
porta('scala', 'diana', 21, -32, 'z', 2, 3.4);
porta('scala', 'venere', 31, -32, 'z', 2, 3.4);
porta('scala', 'corte', 26, -16, 'z', 3.4, 4.2);
porta('pace', 'regina', -16, 37, 'x', 1.9, 3.4);
porta('regina', 'nobili', -4, 37, 'x', 1.9, 3.4);
porta('nobili', 'couvert', 6, 37, 'x', 1.9, 3.4);
porta('couvert', 'guardie', 18, 38.5, 'x', 1.9, 3.4);
porta('scalaRegina', 'guardie', 23, 32, 'z', 2.4, 3.4);
porta('scalaRegina', 'corte', 23, 16, 'z', 3, 4);
porta('galleria', 'consiglio', -16, -12.6, 'x', 1.8, 3.3);
porta('galleria', 'anticamera', -16, 12.6, 'x', 1.8, 3.3);
porta('consiglio', 'camera', -10, -6, 'z', 1.8, 3.2);
porta('camera', 'anticamera', -10, 6, 'z', 1.8, 3.2);
porta('camera', 'balcone', -4, 0, 'x', 1.9, 4.5, { balcone: true });
porta('galleria', 'terrazza', -26, 0, 'x', 2.8, 5);
porta('corte', 'onore', 44, 0, 'x', 32, 15, { aperto: true });
porta('onore', 'piazza', 74, 0, 'x', 9, 7, { aperto: true });
porta('piazza', 'armi', 92, 0, 'x', 52, 15, { aperto: true });
porta('armi', 'scuderia', 119, 0, 'x', 4.4, 5);
porta('armi', 'viale', 119, 20, 'x', 4.4, 4.6);
porta('viale', 'villaggio', 182, 20, 'x', 4.4, 4.6);
porta('villaggio', 'mulino', 240, 37, 'x', 2.2, 3);
porta('villaggio', 'chiesa', 232, 57, 'z', 2.4, 3.4);
porta('villaggio', 'locanda', 201, 66, 'z', 2.2, 3);
porta('villaggio', 'prigione', 220.5, 66, 'z', 1.9, 2.9);
porta('onore', 'cucina', 51, 26, 'z', 2.2, 3.2);
porta('onore', 'forno', 62, 26, 'z', 2, 3.2);
porta('cucina', 'forno', 58, 32, 'x', 1.8, 2.8);
porta('forno', 'dispensa', 66, 32, 'x', 1.8, 2.8);
porta('dispensa', 'servitu', 74, 30.5, 'x', 1.8, 2.8);
porta('servitu', 'lavanderia', 84, 34, 'x', 1.8, 2.8);
porta('onore', 'corridoio', 59, -26, 'z', 2.6, 3.6);
porta('corridoio', 'blu', 49, -32, 'z', 1.7, 3);
porta('corridoio', 'verde', 59, -32, 'z', 1.7, 3);
porta('corridoio', 'rossa', 69, -32, 'z', 1.7, 3);
porta('terrazza', 'giardino', -40, 0, 'x', 24, 15, { aperto: true });
porta('gN', 'giardino', -40, -37, 'x', 50, 15, { aperto: true });
porta('gS', 'giardino', -40, 37, 'x', 50, 15, { aperto: true });
// Porte segrete: "seg" e' il passaggio che svelano, "lato" la stanza da cui sono nascoste
porta('consiglio', 'pA', -7.75, -18, 'z', 1.2, 2.5, { seg: 'pA' });
porta('apollo', 'pA', -7.75, -32, 'z', 1.2, 2.5, { seg: 'pA' });
porta('anticamera', 'pB', -9.75, 18, 'z', 1.2, 2.5, { seg: 'pB' });
porta('regina', 'pB', -9.75, 32, 'z', 1.2, 2.5, { seg: 'pB' });
porta('abbondanza', 'pC', 41, -32, 'z', 1.2, 2.5, { seg: 'pC' });
porta('onore', 'pC', 44, -21.5, 'x', 1.2, 2.5, { seg: 'pC' });
porta('guardie', 'pD', 28, 35.2, 'x', 1.2, 2.5, { seg: 'pD' });
porta('cucina', 'pD', 44, 35.2, 'x', 1.2, 2.5, { seg: 'pD' });
porta('galleria', 'pE', -16, -25.2, 'x', 1.9, 3.2, { seg: 'pE', specchio: true });
porta('pace', 'pF', -24, 42, 'z', 1.2, 2.5, { seg: 'pF', specchio: true });
porta('gS', 'pF', -26, 59, 'x', 1.2, 2.5, { seg: 'pF' });
porta('dispensa', 'pG', 72.6, 42, 'z', 1.2, 2.5, { seg: 'pG' });
porta('villaggio', 'pG', 182, 43.4, 'x', 1.2, 2.5, { seg: 'pG' });

porta('abbondanza', 'ercole', 42, -42, 'z', 1.9, 3.4);

// ---- Funzioni geometriche ----
function altezza(r, x, z) {
  const q = r.rampa;
  if (!q) return r.y;
  const v = q.asse === 'x' ? x : z;
  const t = Math.min(1, Math.max(0, (v - q.da) / (q.al - q.da)));
  return q.y0 + (q.y1 - q.y0) * t;
}
function stanzaIn(x, z) {
  for (const id in STANZE) {
    const r = STANZE[id];
    if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r;
  }
  return null;
}
function lato(r, e) {
  const w = r.x1 - r.x0, d = r.z1 - r.z0;
  return {
    n: { ox: r.x0, oz: r.z0, dx: 1, dz: 0, nx: 0, nz: 1, len: w },
    s: { ox: r.x1, oz: r.z1, dx: -1, dz: 0, nx: 0, nz: -1, len: w },
    o: { ox: r.x0, oz: r.z1, dx: 0, dz: -1, nx: 1, nz: 0, len: d },
    e: { ox: r.x1, oz: r.z0, dx: 0, dz: 1, nx: -1, nz: 0, len: d }
  }[e];
}
function porteSulLato(r, e) {
  const k = { n: ['z', r.z0], s: ['z', r.z1], o: ['x', r.x0], e: ['x', r.x1] }[e];
  return r.porte.filter(p => p.asse === k[0] && Math.abs((k[0] === 'x' ? p.x : p.z) - k[1]) < 0.01);
}
const altraStanza = (p, id) => (p.a === id ? p.b : p.a);

// Percorso piu' breve attraverso le porte (Dijkstra). "scoperti" = passaggi segreti noti.
function percorso(x, z, tx, tz, scoperti) {
  const a = stanzaIn(x, z), b = stanzaIn(tx, tz);
  if (!a || !b) return null;
  if (a === b) return { dist: Math.hypot(tx - x, tz - z), punti: [{ x: tx, z: tz }] };
  const dist = PORTE.map(() => Infinity), prec = PORTE.map(() => -1), fatto = new Set();
  const ok = p => !p.seg || scoperti.has(p.seg) || p.a === a.id || p.b === a.id && a.segreta;
  // per le grandi aperture si passa dal punto piu' vicino, non dal centro
  const punto = (p, dx, dz) => {
    if (!p.aperto) return { x: p.x, z: p.z };
    const m = p.w / 2 - 1.5;
    return p.asse === 'x' ? { x: p.x, z: Math.max(p.z - m, Math.min(p.z + m, dz)) } : { x: Math.max(p.x - m, Math.min(p.x + m, dx)), z: p.z };
  };
  const pos = PORTE.map(() => null);
  for (const p of a.porte) if (ok(p)) { pos[p.i] = punto(p, x, z); dist[p.i] = Math.hypot(pos[p.i].x - x, pos[p.i].z - z); }
  for (;;) {
    let m = -1;
    for (const p of PORTE) if (!fatto.has(p.i) && dist[p.i] < Infinity && (m < 0 || dist[p.i] < dist[m])) m = p.i;
    if (m < 0) break;
    fatto.add(m);
    for (const s of [PORTE[m].a, PORTE[m].b]) for (const p of STANZE[s].porte) {
      if (!ok(p) || fatto.has(p.i)) continue;
      const q = punto(p, pos[m].x, pos[m].z), d = dist[m] + Math.hypot(q.x - pos[m].x, q.z - pos[m].z);
      if (d < dist[p.i]) { dist[p.i] = d; prec[p.i] = m; pos[p.i] = q; }
    }
  }
  let best = -1, bd = Infinity;
  for (const p of b.porte) if (ok(p) && pos[p.i]) {
    const d = dist[p.i] + Math.hypot(tx - pos[p.i].x, tz - pos[p.i].z);
    if (d < bd) { bd = d; best = p.i; }
  }
  if (best < 0) return null;
  const punti = [{ x: tx, z: tz }];
  for (let i = best; i >= 0; i = prec[i]) punti.unshift(pos[i]);
  return { dist: bd, punti };
}
