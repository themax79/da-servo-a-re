// BOT di prova: gioca davvero, camminando con la levetta e premendo i pulsanti.
window.bot = async (opz = {}) => {
  ciclo = () => {}; localStorage.clear(); mia = null; st = nuovoStato('Bot'); if (opz.partenza) opz.partenza(st); inizia(false); const reg = [], err = [], DT = 1 / 20;
  const attesa = ms => new Promise(r => setTimeout(r, ms));
  const passi = n => { for (let i = 0; i < n; i++) if (modo === 'gioco') { passoGioco(DT); porteEVista(DT); } };
  const P = .3, X0 = -131, Z0 = -63, W = 1000, H = 475; let griglia, chiave;
  const mappaG = () => { const k = st.segreti.join() + Object.values(PERSONE).map(q => q.x).join(); if (k === chiave) return; chiave = k; griglia = new Int8Array(W * H).fill(-1); };
  const libero = (i, j) => { if (i < 0 || j < 0 || i >= W || j >= H) return 0; const n = j * W + i; if (griglia[n] < 0) griglia[n] = puoStare(X0 + i * P, Z0 + j * P, .4) ? 1 : 0; return griglia[n]; };
  const conta = { guardie: 0, ladri: 0, balli: [] };
  const guardia = () => { if (modo === 'pausa' && $('pannello').textContent.includes('Guardia di ronda')) { conta.guardie++; $('pannello').querySelector('[data-i="0"]').click(); return true; } return false; };
  const vai = (o, r, stessa) => {
    if (Math.hypot(o.x - G.x, o.z - G.z) < r && stanzaIn(o.x, o.z) === stanzaIn(G.x, G.z)) { G.yaw = Math.atan2(-(o.x - G.x), -(o.z - G.z)); passi(1); guardia(); return true; }
    mappaG(); const a = Math.round((G.x - X0) / P), b = Math.round((G.z - Z0) / P); let s0 = -1; for (let d = 0; d < 4 && s0 < 0; d++) for (let u = -d; u <= d; u++) for (let v = -d; v <= d; v++) if (s0 < 0 && libero(a + u, b + v)) s0 = (b + v) * W + a + u;
    const prec = new Int32Array(W * H).fill(-2), q = [s0]; prec[s0] = -1; let fine = -1; const meta = stanzaIn(o.x, o.z);
    for (let h = 0; h < q.length; h++) { const n = q[h], i = n % W, j = (n - i) / W, x = X0 + i * P, z = Z0 + j * P; if (Math.hypot(x - o.x, z - o.z) < r && (!stessa || stanzaIn(x, z) === meta)) { fine = n; break; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = (j + v) * W + i + u; if (libero(i + u, j + v) && (!u || !v || (libero(i + u, j) && libero(i, j + v))) && prec[m] === -2) { prec[m] = n; q.push(m); } } }
    if (fine < 0) { err.push('strada mancante verso ' + o.x + ',' + o.z); return false; }
    const via = []; for (let n = fine; n >= 0; n = prec[n]) via.unshift([X0 + (n % W) * P, Z0 + Math.floor(n / W) * P]);
    let blocco = 0; for (const [x, z] of via) { let k = 0; while (Math.hypot(x - G.x, z - G.z) > .22 && k++ < 60) { G.yaw = Math.atan2(-(x - G.x), -(z - G.z)); leva.y = 1; if (modo !== 'gioco' && !guardia()) break; leva.y = 1; const px = G.x, pz = G.z; passi(1); if (Math.hypot(G.x - px, G.z - pz) < .001) { blocco++; break; } } } leva.y = 0;
    G.yaw = Math.atan2(-(o.x - G.x), -(o.z - G.z)); passi(1); return true;
  };
  const premi = t => { passi(1); const a = azioni(); if (!a[0] || !a[0].testo.includes(t)) { err.push(`atteso "${t}", trovato "${a.map(q => q.testo).join(' | ')}" in ${stanzaOra.id} ${G.x.toFixed(1)},${G.z.toFixed(1)} per ${st.compito ? st.compito.id + ' ' + st.compito.passo : ''}`); const b = a.find(q => q.testo.includes(t)); if (b) b.f(); return !!b; } a[0].f(); return true; };
  const clic = sel => { const b = $('pannello').querySelector(sel); if (!b) { err.push('manca ' + sel + ' in: ' + $('pannello').textContent.slice(0, 60)); return; } b.click(); };
  const t0 = performance.now(); let giri = 0;
  while (!st.re && giri++ < (opz.max || 40) && performance.now() - t0 < (opz.ms || 50000)) {
    if (st.finale) { passi(40); conta.finali = (conta.finali || 0) + 1; clic('[data-ok]'); } if (!$('velo').hidden) chiudi(); passi(3); const off = offerte(), chi = off.re && off.re.speciale ? 're' : Object.keys(off).sort((a, b) => (off[b].id.startsWith(opz.prima || '-') - off[a].id.startsWith(opz.prima || '-')) || off[a].g - off[b].g)[0]; if (!chi) { err.push('nessuna offerta'); break; }
    if (opz.solo && !opz.solo.includes(off[chi].id)) opz.solo = null;
    if (!vai(PERSONE[chi], 1.6, true) || !premi('Parla con')) break; clic('[data-ok]'); if (!st.compito) { err.push('compito non accettato ' + off[chi].id); break; }
    const id = st.compito.id, tot = st.compito.totale; let n = 0, ultimoTempo = 0, sbagliato = false;
    while (st.compito && st.compito.id === id && n++ < 60) {
      const p = passoOra(); ultimoTempo = st.compito.tempo;
      if (guardia()) continue; if (st.compito.rubato) { passi(40); continue; }
      if (p.luogo && p.t !== 'prendi' && !alPosto(p)) { vai({ x: p.luogo[0], z: p.luogo[1] + 3 }, 1); passi(5); continue; }
      if (p.t === 'scena' || p.t === 'scelta') {
        if ($('velo').hidden) { if (p.chi === 'nessuno') { passi(20); if ($('velo').hidden) break; continue; } const o = PERSONE[p.chi]; if (dista(o) < 5) { await attesa(800); } if ($('velo').hidden) { vai(o, 1.6, true); premi('Parla'); } }
        let g = 0; while (!$('velo').hidden && g++ < 12) { const b = $('pannello').querySelector('[data-ok]') || $('pannello').querySelector(`[data-i="${opz.scelta || 0}"]`); if (!b) break; b.click(); } continue; }
      if (p.t === 'ordine') { vai(PUNTI[p.punto], 2.2, true); premi(p.azione); clic('[data-ok]'); for (const v of p.cose) [...$('pannello').querySelectorAll('[data-v]')].find(b => b.dataset.v === v).click(); continue; }
      if (p.t === 'impasto') { vai(PUNTI[p.punto], 2.2, true); premi(p.azione || 'Impasta'); clic('[data-ok]'); let k = 0; while (impasto && k++ < 30) clic(`[data-m="${impasto.mossa}"]`); continue; }
      if (p.t === 'carte') { vai(PUNTI[p.punto], 2.2, true); premi(p.azione || 'Gioca'); clic('[data-ok]'); let k = 0; while (mazzo && k++ < 200) clic(mazzo.fine ? '[data-c="ancora"]' : vale(mazzo.tu) < 17 ? '[data-c="carta"]' : '[data-c="sto"]'); continue; }
      if (p.t === 'bilancia') { vai(PUNTI[p.punto], 2.2, true); premi(p.azione || 'bilancia'); clic('[data-ok]'); let c = [0, 1, 2, 3, 4, 5, 6, 7]; while (c.length > 1) { const k = Math.ceil(c.length / 3), a = c.slice(0, k), b = c.slice(k, 2 * k); a.forEach(i => clic(`[data-s="${i}"]`)); b.forEach(i => { clic(`[data-s="${i}"]`); clic(`[data-s="${i}"]`); }); clic('[data-pesa]'); const n = pesata.note[pesata.fatte - 1]; c = n.includes('pari') ? c.slice(2 * k) : n.includes('la destra') ? a : b; } clic('[data-so]'); clic(`[data-q="${c[0]}"]`); continue; }
      if (p.t === 'registro') { vai(PUNTI[p.punto], 2.2, true); premi(p.azione || 'registro'); clic(`[data-r="${p.giusta}"]`); clic('[data-ok]'); continue; }
      if (p.t === 'indizi') { vai(PUNTI[p.punto], 2.2, true); premi(p.azione || 'indizi'); p.domande.forEach((q, i) => clic(`[data-d="${i}"][data-j="${q[2]}"]`)); clic('[data-ok]'); continue; }
      if (p.t === 'corri') { let k = 0; while (passoOra() === p && k++ < 40) { const i = corsaPane && corsaPane.p === p ? corsaPane.i : 0; if (!vai({ x: p.soste[i][0], z: p.soste[i][1] }, 2.3, true)) break; if (corsaPane && corsaPane.t !== null) (conta.corsa = conta.corsa || []).push(id + ':' + i + ':' + Math.round(corsaPane.t)); passi(2); } continue; }
      if (p.t === 'cuoco') { vai(PUNTI[p.punto], 2.2, true); premi('Cucina'); clic('[data-ok]'); for (const v of p.giusti) clic(`[data-v="${v}"]`); clic('[data-ok]'); for (let k = 0; k < 3; k++) mestolo(.5); continue; }
      if (p.t === 'cerca') { const i = [...p.posti.keys()].find(k => !st.compito.usati.includes(k) && (k !== p.giusto || st.compito.usati.length === p.posti.length - 1)); vai(p.posti[i], 2.1, true); if (premi('Cerca')) { if (!$('velo').hidden) clic('[data-ok]'); } else break; continue; }
      if (p.t === 'insegui') { let g = 0; while (passoOra() === p && g++ < 200) { if (!attore) passi(1); if (attore && attore.volo >= 1) { if (!vai({ x: p.soste[attore.i][0], z: p.soste[attore.i][1] }, 4.5)) break; passi(1); } else passi(5); } continue; }
      if (p.t === 'segui') { let g = 0; if (!attore) { vai({ x: PERSONE[p.chi].casa[0], z: PERSONE[p.chi].casa[1] }, 6, true); passi(2); } while (passoOra() === p && attore && g++ < 6000) { if (attore.voltato > 0 || dista(attore) < 9) { passi(1); continue; } const io = { x: G.x, z: G.z, ry: 0 }; mandaA(io, attore.x, attore.z); for (let k = 0; k < 6 && attore && attore.voltato <= 0; k++) { passoVerso(io, 3.4, DT); G.x = io.x; G.z = io.z; passi(1); } } if (passoOra() === p) { conta.persi = (conta.persi || 0) + 1; passi(80); } continue; }
      if (p.t === 'origlia' && $('velo').hidden) { vai(PUNTI[p.punto], 2.4, true); premi('Origlia'); clic('[data-ok]'); continue; }
      if (p.t === 'ballo') { vai(PISTA, 3, true); premi('Apri le danze'); clic(`[data-chi="${opz.cuore || 'isabelle'}"]`); clic('[data-ok]'); let g = 0; while (ballo && g++ < 2000) { const b = ballo; if (b.k >= 0 && b.k < b.n && !b.dato && (b.t - b.inizio) / durata(b.k) > .6) rispondi(b.figura); if (b.k >= b.n) conta.balli.push(b.voto); fotogramma(DT); } conta.balli = [...new Set(conta.balli)]; continue; }
      if (p.t === 'ladro') { let g = 0; while (passoOra() === p && g++ < 400 && modo === 'gioco') { if (ladroVivo()) { const io = { x: G.x, z: G.z, ry: 0 }; mandaA(io, ladro.x, ladro.z); for (let k = 0; k < 12 && ladroVivo(); k++) { passoVerso(io, VEL, DT); G.x = io.x; G.z = io.z; passi(1); } const a = azioni().find(q => q.testo.startsWith('Ferma')); if (a) { a.f(); conta.ladri++; } } else passi(20); } continue; }
      if (!$('velo').hidden) { if (p.t === 'domanda') clic(`[data-i="${p.ok}"]`); else chiudi(); continue; }
      if (p.t === 'prendi') { const f = FONTI[p.fonte]; if (p.svela && !st.segreti.includes(p.svela)) { const s = PORTE.find(q => q.seg === p.svela); vai({ x: s.x - .8, z: s.z }, 1.2, true); G.yaw = -S / 2; premi('Esamina'); } vai(f, 2, true); premi('Prendi'); if (!$('velo').hidden) { const v = opz.sbaglia === id && !sbagliato ? f.cose.find(c => c !== p.cosa) : p.cosa; sbagliato = true; clic(`[data-v="${v}"]`); } }
      else if (p.t === 'consegna') { vai(PERSONE[p.a], 1.6, true); premi('Consegna'); }
      else if (p.t === 'usa') { const q = p.punti.find(k => !st.compito.usati.includes(k)); vai(PUNTI[q], 1.9, true); premi(p.azione || (p.cosa ? 'Usa' : 'trono')); }
      else if (p.t === 'accogli') { vai(ospite, 2, true); premi('Accogli'); }
      else if (p.t === 'accompagna') { const r = STANZE[p.stanza]; vai({ x: r.x0 + 5, z: -34 }, 1, true); passi(50); premi('accomodare'); }
      else if (p.t === 'domanda') { if (p.chi === 'nessuno') { passi(20); if ($('velo').hidden) break; continue; } const o = p.chi.startsWith('ospite') ? ospite : PERSONE[p.chi]; if (dista(o) < 5) { await attesa(800); if (!$('velo').hidden) continue; } vai(o, 1.6, true); if ($('velo').hidden) premi(p.chi.startsWith('ospite') ? 'Accogli' : 'Parla'); }
    }
    if (st.compito) { err.push('compito bloccato ' + id + ' passo ' + st.compito.passo); break; }
    reg.push(`${id} ${Math.round(tot - ultimoTempo)}/${tot}s ${st.punti}p`); if (opz.capitolo && st.fatti[opz.capitolo]) break; await attesa(0);
  }
  return { corona: [compitiFatti(), quotaCorona(), compitiTotali()], amici: st.amici, scelte: st.scelte, conta, cuore: st.cuore, storie: Object.keys(st.fatti).filter(k => /amore|cuore|congiura|danza/.test(k)), re: st.re, punti: st.punti, minutiDiCammino: +(st.secondi / 60).toFixed(1), msReali: Math.round(performance.now() - t0), err, reg };
};
