// GIOCO: comandi, regole, compiti, salvataggi.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const VEL = 4.7, ALTEZZA_OCCHI = 1.62;
let scena, camera, rend, sole, cielo, lampada, faro, modo = 'titolo', stanzaOra = null;
const GENTE = {};                 // id -> { g: Group, dati, x, z }
let ospite = null, passanti = [], mano = null, stelle = {}, getti = null;
const G = { x: 68, z: 1, yaw: S / 2, pitch: 0.02 }; // yaw: 0 = nord, PI/2 = ovest

// ---------------- Stato e salvataggi ----------------
const CHIAVE = 'da-servo-a-re';
const nuovoStato = nome => ({ v: 1, soglie: 2, mappa: 3, nome: nome || 'Jean', punti: 0, fatti: {}, conta: 0, dettagli: [], stanze: [], segreti: [], compito: null, finale: null, re: false, cuore: null, scelte: {}, amici: {}, esiti: {}, ladri: 0, balli: 0, soldi: 10, cesto: [], doni: {}, abito: 0, secondi: 0, opz: { musica: true, volume: 10, suoni: true, volSuoni: 10, sens: 1 }, pos: { x: 68, z: 1, yaw: S / 2, pitch: 0.02 }, ts: 0 });
let st = nuovoStato();
const valido = s => s && s.v === 1 && typeof s.punti === 'number' && Array.isArray(s.dettagli) && Array.isArray(s.segreti) && Array.isArray(s.stanze) && s.pos && typeof s.fatti === 'object';
function normalizza(s) { const n = Object.assign(nuovoStato(), s); if (!s.soglie) { let g = 0; SOGLIE_PRIMA.forEach((v, i) => { if ((Number(s.punti) || 0) >= v) g = i; }); n.gradoMin = g; n.soglie = 2; } if (!s.mappa) { n.pos = { ...s.pos }; if (n.pos.x >= 92 && n.pos.z >= 14) n.pos.x = Number(n.pos.x) + 90; } if ((s.mappa || 0) < 3) { n.mappa = 3; n.pos = { ...n.pos }; if (n.pos.x >= 92 && n.pos.x <= 120 && Math.abs(n.pos.z) < 14) n.pos.x = Number(n.pos.x) + 27; /* la scuderia e' piu' in la' */ } /* il villaggio si e' allontanato: chi era li' ci resta */ n.opz = Object.assign({ musica: true, sens: 1 }, s.opz); if (typeof n.opz.suoni !== 'boolean') n.opz.suoni = !!n.opz.musica; n.nome = String(n.nome).slice(0, 18); if (!CUORI[n.cuore]) n.cuore = null; impostaCuore(n.cuore); const num = (o, ...k) => k.forEach(q => (o[q] = Number(o[q]) || 0)); num(n, 'conta', 'secondi', 'ladri', 'balli', 'punti', 'soldi', 'abito'); n.abito = s.abito === undefined ? meritoDi(n.punti, n) : Math.max(0, Math.min(7, Math.round(n.abito))); n.soldi = Math.max(0, Math.round(n.soldi)); n.cesto = Array.isArray(n.cesto) ? n.cesto.filter(bancoCon).slice(0, CESTO_MAX) : []; if (!n.doni || typeof n.doni !== 'object' || Array.isArray(n.doni)) n.doni = {}; num(n.pos, 'yaw', 'pitch'); if (![0.6, 1, 1.5].includes(n.opz.sens)) n.opz.sens = 1; const vm = s.opz && s.opz.volume; n.opz.volume = Number.isFinite(vm) ? Math.max(0, Math.min(10, Math.round(vm))) : n.opz.musica ? 10 : 0; n.opz.musica = n.opz.volume > 0; const vs = s.opz && s.opz.volSuoni; n.opz.volSuoni = Number.isFinite(vs) ? Math.max(0, Math.min(10, Math.round(vs))) : n.opz.suoni ? 10 : 0; n.opz.suoni = n.opz.volSuoni > 0; for (const k in n.fatti) num(n.fatti, k);
  for (const [k, ok] of [['dettagli', DETTAGLI.map(d => d.id)], ['segreti', Object.keys(SEGRETI)], ['stanze', Object.keys(STANZE)]]) n[k] = [...new Set(n[k])].filter(v => ok.includes(v));
  for (const k of ['scelte', 'amici']) if (!n[k] || typeof n[k] !== 'object' || Array.isArray(n[k])) n[k] = {}; for (const k in n.amici) num(n.amici, k); for (const k in n.scelte) n.scelte[k] = String(n.scelte[k]);
  if (!n.esiti || typeof n.esiti !== 'object') n.esiti = {}; for (const k in n.esiti) { const e = n.esiti[k]; if (!e || typeof e !== 'object') delete n.esiti[k]; else num(e, 'persi', 'presi', 'ts'); } if (n.compito && !trovaCompito(n.compito.id)) n.compito = null; if (n.compito) { const c = n.compito, C = trovaCompito(c.id); num(c, 'passo', 'tempo', 'totale'); const p = C.passi[c.passo]; if (!p || !(c.totale > 0)) n.compito = null; else { if (!Array.isArray(c.usati)) c.usati = []; if (p.t === 'cerca') c.usati = c.usati.filter(i => i !== p.giusto); } } if (!(trovaCompito(n.finale) || {}).finale) n.finale = null; if (n.compito && !(n.compito.tempo > 0) && !n.esiti[n.compito.id]) n.compito.tempo = n.compito.totale; if (!puoStare(n.pos.x, n.pos.z, 0.34, n.segreti)) n.pos = nuovoStato().pos; return n; }
function leggi() {
  // due copie: se l'ultima e' rovinata si usa la precedente
  for (const k of [CHIAVE, CHIAVE + '-copia']) { try { const s = JSON.parse(localStorage.getItem(k)); if (valido(s)) return normalizza(s); } catch (e) { /* passa alla copia */ } }
  return null;
}
let erroreSalva = false, mia = null, altrove = false; // mia: l'ultimo salvataggio letto o scritto da questa finestra
const crudo = () => { try { return localStorage.getItem(CHIAVE); } catch (e) { return null; } };
const buono = t => { try { return !!valido(JSON.parse(t)); } catch (e) { return false; } };
// Il gioco e' aperto anche altrove (per esempio in Chrome e nell'app): non si scrive sopra ai progressi piu' nuovi.
function controllaAltrove() {
  const t = crudo(); if (modo === 'titolo' || !t || t === mia || !buono(t)) return false; if (!altrove || modo === 'gioco') mostraAltrove(); return true;
}
function mostraAltrove() {
  altrove = true; STRIGLIA.via(); if (ballo) chiudiBallo(); if (musica) chiudiMusica(); pannello('<h2>Partita aperta altrove</h2><p>Hai giocato con questa partita in un\'altra finestra. Per non perdere i progressi più nuovi, riprendi da quelli.</p><div class="opz"><button class="forte" data-ok="1">Riprendi i progressi più nuovi</button></div>', b => { if (!b.dataset.ok) return; altrove = false; mia = crudo(); st = leggi() || st; inizia(false); }, true);
}
function mettiDaParte() { const t = crudo(); mia = t; if (buono(t) && JSON.parse(t).punti > 0) try { localStorage.setItem(CHIAVE + '-prima', t); } catch (e) { /* spazio finito */ } } // la partita vecchia resta recuperabile
function salva() {
  if (modo === 'titolo' || controllaAltrove()) return;
  st.pos = { x: G.x, z: G.z, yaw: +G.yaw.toFixed(3), pitch: +G.pitch.toFixed(3) }; PASTO.fuori(st.pos); st.ts = Date.now();
  try { const prima = crudo(), ora = JSON.stringify(st); if (buono(prima)) localStorage.setItem(CHIAVE + '-copia', prima); localStorage.setItem(CHIAVE, ora); mia = ora; erroreSalva = false; }
  catch (e) { if (!erroreSalva) avviso('Il telefono non permette di salvare i progressi', 'male'); erroreSalva = true; }
}
// ---------------- Giocatori ----------------
// In CHIAVE c'e' chi sta giocando; gli altri aspettano nell'archivio, uno per nome (maiuscole e spazi non contano).
const chiaveNome = n => String(n).trim().replace(/\s+/g, ' ').toLowerCase();
function archivio() { try { const a = JSON.parse(localStorage.getItem(CHIAVE + '-giocatori')); return a && typeof a === 'object' && !Array.isArray(a) ? a : {}; } catch (e) { return {}; } }
function giocatori() { // [{ chiave, t: salvataggio, s }], prima chi gioca adesso, poi i piu' recenti
  const v = new Map(), a = archivio(), ora = [CHIAVE, CHIAVE + '-copia'].map(k => { try { return localStorage.getItem(k); } catch (e) { return null; } }).find(buono);
  if (ora) { const q = JSON.parse(ora); v.set(chiaveNome(q.nome), { t: ora, s: q }); }
  for (const t of Object.values(a).filter(buono).sort((x, y) => (JSON.parse(y).ts || 0) - (JSON.parse(x).ts || 0))) { const q = JSON.parse(t), k = chiaveNome(q.nome); if (!v.has(k)) v.set(k, { t, s: q }); }
  return [...v].map(([chiave, q]) => ({ chiave, ...q }));
}
const cercaGiocatore = nome => giocatori().find(q => q.chiave === chiaveNome(nome));
const descrivi = q => `${q.re ? 'Re di Francia' : GRADI[gradoDi(Number(q.punti) || 0, q)][0]}, ${Number(q.punti) || 0} punti`;
// Mette s al posto di chi gioca adesso, che resta in archivio. Se sostituisce un giocatore con lo stesso nome, quello vecchio resta recuperabile dal menu.
function passaA(s, sostituisce) {
  const tutti = giocatori(), v = tutti.find(q => q.chiave === chiaveNome(s.nome)), a = {}, t = JSON.stringify(s);
  try {
    for (const q of tutti) a[q.chiave] = q.t; localStorage.setItem(CHIAVE + '-giocatori', JSON.stringify(a)); // prima si mette al sicuro chi c'e' gia'
    if (sostituisce && v && v.s.punti > 0) localStorage.setItem(CHIAVE + '-prima', v.t);
    localStorage.setItem(CHIAVE, t); localStorage.setItem(CHIAVE + '-copia', t);
  } catch (e) { if (tutti.length) return false; } // nessuno da proteggere: si gioca anche senza salvare
  mia = t; st = s; return true;
}
const codifica = s => btoa(unescape(encodeURIComponent(JSON.stringify(s))));
const decodifica = c => { const s = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (!valido(s)) throw new Error('salvataggio non valido'); return normalizza(s); };

// ---------------- Gradi e punti ----------------
const trovaCompito = id => (id === 'incoronazione' ? INCORONAZIONE : COMPITI.find(c => c.id === id));
// I punti dicono il grado meritato; quello vero e' dell'abito comprato dal sarto (sarto.js). Le partite di prima hanno gia' l'abito del loro grado.
const gradoDi = (p, s = st) => (s.re ? 8 : s.abito === undefined ? meritoDi(p, s) : s.abito);
function meritoDi(p, s = st) { let g = Math.min(7, Number(s.gradoMin) || 0); for (let i = 0; i < 8; i++) if (p >= GRADI[i][1]) g = Math.max(g, i); return g; }
function punti(n, motivo, zitto) { // il numero compare in alto, sotto il punteggio (GUADAGNI); in basso resta solo il motivo, quando dice qualcosa di nuovo
  const prima = meritoDi(st.punti); st.punti = Math.max(0, st.punti + n); const dopo = meritoDi(st.punti);
  if (!zitto) avviso(maiuscola(motivo), n > 0 ? '' : 'male');
  if (dopo > prima && dopo > st.abito) setTimeout(() => { SUONI.effetto('grado'); avviso(`Ora meriti il grado di ${GRADI[dopo][0]}`, 'bene'); setTimeout(() => SARTO.prossimo() && avviso('Vai dal sarto, nel corridoio degli ospiti: ti serve l\'abito nuovo.', 'bene'), 2200); }, 900);
  else SUONI.effetto(n > 0 ? 'bene' : 'male');
  hud(); salva();
}
function avviso(t, tipo = '', resta = false) { const d = document.createElement('div'); d.textContent = t; d.className = tipo; $('avvisi').append(d); while ($('avvisi').children.length > 3) $('avvisi').firstChild.remove(); if (!resta) setTimeout(() => d.remove(), 3600); }
let tBanner; function banner(t) { $('luogo').textContent = t; $('luogo').style.opacity = 1; clearTimeout(tBanner); tBanner = setTimeout(() => ($('luogo').style.opacity = 0), 2300); }

// ---------------- Compiti ----------------
// Ogni personaggio offre al massimo un compito. Quelli nuovi hanno la precedenza;
// quando sono finiti si possono ripetere, cosi' non si resta mai bloccati.
function offerte() {
  const g = gradoDi(st.punti), out = {};
  if (prontoRe() && st.fatti.consiglio) { out.re = INCORONAZIONE; }
  const poss = COMPITI.filter(c => c.g <= g && (!c.dopo || [].concat(c.dopo).every(k => st.fatti[k]))), nuovi = poss.filter(c => !st.fatti[c.id]);
  if (PRIGIONE.chiusa()) { const c = nuovi.find(q => q.capitolo === 8); return c ? { [c.da]: c } : {}; } // da dietro le sbarre si segue solo la storia
  const lista = nuovi.length ? nuovi : poss.filter(c => !c.unico).sort((a, b) => (st.fatti[a.id] || 0) - (st.fatti[b.id] || 0)).slice(0, 5);
  for (const c of lista) if (!out[c.da]) out[c.da] = c;
  return out;
}
function posPasso(p) {
  if (p.luogo) return { x: p.luogo[0], z: p.luogo[1] }; if (p.t === 'origlia') return PUNTI[p.punto]; if (p.t === 'ballo') return PISTA; if (p.t === 'ladro') return null;
  if (ATTIVITA[p.t]) return PUNTI[p.punto]; if (['cerca', 'segui', 'insegui', 'corri'].includes(p.t)) return metaAvventura(p);
  if (p.t === 'prendi') return FONTI[p.fonte]; if (p.t === 'spesa') return posSpesa(p);
  if (p.t === 'consegna') return PERSONE[p.a];
  if (p.t === 'usa') { const f = st.compito ? st.compito.usati : []; const r = p.punti.filter(q => !f.includes(q)); return PUNTI[r[0] || p.punti[0]]; }
  if (siParla(p)) return p.chi === 'nessuno' ? null : p.chi.startsWith('ospite') ? { x: 69, z: 3 } : PERSONE[p.chi];
  if (p.t === 'accogli') return { x: 69, z: 3 };
  if (p.t === 'accompagna') { const r = STANZE[p.stanza]; return { x: (r.x0 + r.x1) / 2 + 1, z: -34.5 }; }
}
// Il tempo nasce dalla strada pubblica: conoscere un passaggio segreto e' un vantaggio vero.
function tempoPer(c) {
  const strada = (...a) => percorso(...a, new Set()) || percorso(...a, new Set(['pG'])); // il cunicolo del grano fa parte della storia
  let x = G.x, z = G.z, d = 0, t = 50;
  for (const p of c.passi) {
    const tappe = p.t === 'usa' ? p.punti.map(q => PUNTI[q]) : p.t === 'spesa' ? p.lista.map(m => BANCHI[bancoCon(m)].qui) : [posPasso(p)]; t += (p.piu || 0) + (p.mosse || 0) + (TEMPI[p.t] || (p.t === 'domanda' ? 10 : p.t === 'ladro' ? 100 : 9));
    for (const q of tappe) { if (!q) continue; const w = p.svela ? { x: -17.5, z: -25.2 } : q, r = strada(x, z, w.x, w.z); if (r) d += r.dist; x = w.x; z = w.z; }
    if (p.t === 'segui') { const r = percorso(x, z, ...p.fine, new Set()); if (r) t += r.dist / 1.6; [x, z] = p.fine; } if (p.t === 'insegui' || p.t === 'corri') for (const [a, b] of p.soste) { const r = percorso(x, z, a, b, new Set()); if (r) d += r.dist; x = a; z = b; }
  }
  return Math.round(t + d / VEL * (2.8 - c.g * 0.08)); // piu' sali di grado, meno tempo hai
}
// Ogni compito ha la sua riga nel registro: punti guadagnati e persi. In tutto non si perde mai piu' di meta' del premio.
const esito = id => st.esiti[id] || (st.esiti[id] = { persi: 0, presi: 0, fatto: false, ts: 0 });
function accetta(c, ancora) {
  rendiPaga();
  if (!c.speciale && (!st.esiti[c.id] || st.esiti[c.id].fatto)) st.esiti[c.id] = { persi: 0, presi: 0, fatto: false, ts: Date.now() };
  const tot = Math.round(tempoPer(c) * (ancora ? 1.25 : 1)); st.compito = { id: c.id, passo: 0, tempo: c.speciale ? 9999 : tot, totale: tot, zaino: null, usati: [], segue: false };
  preparaOspite(); chiudi(); SUONI.effetto('prendi'); avvioPasso(); hud(); salva();
}
const passoOra = () => { const c = st.compito; return c ? trovaCompito(c.id).passi[c.passo] : null; };
function avanti() {
  const c = st.compito, d = trovaCompito(c.id); c.passo++; c.usati = [];
  if (c.passo >= d.passi.length) return fineCompito(d);
  avvioPasso(); hud(); salva();
}
// Le domande senza personaggio e la fine del capitolo si aprono da sole, appena non c'e' altro sullo schermo.
let tDaSola = 0;
function finestreDaSole(dt) {
  const p = passoOra(), domanda = p && siParla(p) && p.chi === 'nessuno'; if (!domanda && !st.finale) { tDaSola = 0; return; }
  tDaSola += dt; if (tDaSola < (domanda ? 0.7 : 1.6)) return; tDaSola = 0; if (domanda) apriPasso(p); else fineCapitolo(trovaCompito(st.finale));
}
function avvioPasso() {
  const p = passoOra(); if (!p) return; if (p.apre) scopri(p.apre); if (p.portami) { G.x = p.portami[0]; G.z = p.portami[1]; G.yaw = p.portami[2] || 0; } if (p.t === 'spesa') daiPaga(p);
  if (p.t === 'accogli' && st.compito.passo > 0 && ospite && dista(ospite) < 6) { st.compito.segue = true; return avanti(); }
  if (siParla(p)) { if (p.chi === 'nessuno') { tDaSola = 0; return; } const chi = p.chi.startsWith('ospite') ? ospite : GENTE[p.chi]; if (chi && dista(chi) < 5 && alPosto(p)) { const apri = () => { if (passoOra() !== p || modo !== 'gioco') return; if (VOCI.occupata()) return void setTimeout(apri, 250); apriPasso(p); }; setTimeout(apri, 700); }; }
}
function fineCompito(d) {
  const c = st.compito; st.compito = null; st.fatti[d.id] = (st.fatti[d.id] || 0) + 1; st.conta++; aggiornaMano();
  if (ospite) { congedaOspite(); }
  if (d.speciale) return incorona();
  const veloce = c.tempo > c.totale * 0.5, e = esito(d.id); e.fatto = true; e.presi = d.premio + (veloce ? 10 : 0); e.ts = Date.now(); punti(d.premio, d.titolo, true); if (veloce) setTimeout(() => punti(10, 'per la rapidità', true), 700); guadagna(Math.round(d.premio / 12));
  if (d.finale) { st.finale = d.id; tDaSola = 0; } hud(); salva();
}
function sbaglio(t, n) {
  const c = st.compito, d = c && trovaCompito(c.id); if (d && !d.speciale) { const e = esito(c.id); n = Math.min(n, Math.floor(d.premio / 2) - e.persi, st.punti); if (n > 0) e.persi += n; }
  if (n > 0) punti(-n, t); else { avviso(t, 'male'); SUONI.effetto('male'); salva(); }
}
// Tempo finito: si perde al massimo meta' del premio, poi si sceglie se riprovare.
function scaduto() {
  const c = st.compito, d = trovaCompito(c.id), e = esito(c.id); c.tempo = 0; sbaglio(`Tempo scaduto: ${d.titolo}`, d.premio); e.ts = Date.now(); if (ladro && ladro.missione) togliLadro();
  pannello(`<h2>Il tempo è scaduto</h2><p>Non hai finito: <b>${esc(d.titolo)}</b>. ${e.persi ? `Questo compito ti è costato ${e.persi} punti, e di più non può costarti.` : 'Non hai perso punti.'}</p><p>Se riprovi riparti dall'inizio, con più tempo, e puoi ancora guadagnare ${d.premio} punti.</p><div class="opz"><button class="forte" data-rifai="1">Riprova il compito</button><button data-no="1">Lascia perdere</button></div><p class="sotto" style="margin:0">Se lo lasci, puoi rifarlo quando vuoi dal diario.</p>`, b => { if (b.dataset.rifai) accetta(d, true); if (b.dataset.no) lascia(); }, true);
}
function lascia() { rendiPaga(); st.compito = null; if (ladro && ladro.missione) togliLadro(); if (ospite) congedaOspite(true); aggiornaMano(); chiudi(); hud(); salva(); }
function abbandona() { const d = trovaCompito(st.compito.id); if (!d.speciale) { esito(d.id).ts = Date.now(); sbaglio('Compito abbandonato', 15); } lascia(); }
function prendi(nomeFonte) {
  const c = st.compito, p0 = passoOra(), f0 = FONTI[nomeFonte], f = p0 && p0.extra ? { ...f0, cose: [...f0.cose, p0.cosa] } : f0;
  const piglia = cosa => { c.zaino = cosa; SUONI.effetto('prendi'); avviso(`Hai preso: ${cosa}`); aggiornaMano(); chiudi(); avanti(); };
  if (f.cose.length === 1) return piglia(f.cose[0]);
  const m = f.cose.map((v, i) => [v, (i * 7 + st.conta * 3 + 1) % 5 + i / 10]).sort((a, b) => a[1] - b[1]).map(v => v[0]);
  pannello(`<h2>Che cosa prendi?</h2><p class="sotto">Sei davanti a: ${esc(f.nome)}. Ricorda bene la richiesta.</p><div class="opz">${m.map(v => `<button data-v="${esc(v)}">${esc(v[0].toUpperCase() + v.slice(1))}</button>`).join('')}</div>`, b => b.dataset.v && piglia(b.dataset.v));
}
// Se l'oggetto e' sbagliato si perde punti e si torna a prenderlo: mai un vicolo cieco.
function oggettoGiusto(p) {
  const c = st.compito; if (c.rubato) { avviso(`Il ladro ha ancora: ${c.rubato}. Fermalo!`, 'male'); return false; } if (!p.cosa || c.zaino === p.cosa) return true;
  const preso = c.zaino; const passi = trovaCompito(c.id).passi; let i = c.passo; while (i > 0 && !daCosa(passi[i], p.cosa)) i--;
  c.passo = i; c.zaino = null; c.usati = []; c.tempo += 40; aggiornaMano(); sbaglio(`Hai portato: ${preso}. Serviva: ${p.cosa}`, 10); hud(); salva(); return false;
}
function consegna(p) { if (!oggettoGiusto(p)) return; const n = PERSONE[p.a].nome; st.compito.zaino = null; aggiornaMano(); avanti(); if (p.r) parola(n, p.r, p.a); }
function usa(q, p) {
  const c = st.compito; if (!oggettoGiusto(p)) return;
  c.usati.push(q); SUONI.effetto('prendi');
  if (c.usati.length < p.punti.length) { avviso(`Fatto: ${PUNTI[q].nome}`); hud(); salva(); return; }
  c.zaino = null; aggiornaMano(); if (p.r) avviso(p.r); avanti();
}
function accomoda(id) {
  const p = passoOra(); if (id !== p.stanza) { st.compito.tempo += 15; return sbaglio(`Non è la ${STANZE[id].nome} quella richiesta`, 10); }
  const chi = p.ospite; parola(OSPITI[chi].nome, OSPITI[chi].frase, chi); avanti();
}
function apriDomanda(p) {
  const osp = p.chi.startsWith('ospite'), nome = p.chi === 'nessuno' ? 'Una scelta' : osp ? OSPITI[p.chi.slice(7)].nome : PERSONE[p.chi].nome;
  parlato(p.chi, nome, p.testo, p.opz.map((o, i) => risposta(o, `data-i="${i}"`, false)).join(''), b => {
    if (b.dataset.i === undefined) return; const giusto = +b.dataset.i === p.ok; chiudi();
    if (giusto) { SUONI.effetto('bene'); avviso(p.bene); } else sbaglio(p.male, 8);
    if (passoOra() === p) avanti(); if (p.chi !== 'nessuno') VOCI.di(p.chi, giusto ? p.bene : p.male);
  }, { blocca: true });
}
function incorona() {
  st.re = true; SUONI.effetto('grado'); hud(); salva();
  const min = Math.max(1, Math.round(st.secondi / 60)), amore = st.fatti.cuore3 && CUORI[st.cuore] ? ` Accanto a te c'è ${CUORI[st.cuore].breve}, come promesso.` : '';
  pannello(`<svg viewBox="0 0 120 70" style="width:150px;margin:auto" aria-hidden="true"><path d="M10 60 4 18l25 20L60 4l31 34 25-20-6 42z" fill="#f0c65c"/><path d="M10 60h100v8H10z" fill="#c4303c"/><g fill="#fdfbf4"><circle cx="4" cy="16" r="4"/><circle cx="60" cy="5" r="5"/><circle cx="116" cy="16" r="4"/></g></svg><h2 style="text-align:center">Viva ${esc(st.nome)}, Re di Francia!</h2><p>Sei entrato dalla porta di servizio con un vassoio in mano. Oggi la corte si inchina quando passi.${amore} Ci sono voluti ${min} minuti di gioco e ${st.conta} compiti.</p><p>Puoi continuare a esplorare la reggia. Dettagli ancora da scoprire: ${DETTAGLI.length - st.dettagli.length}. Passaggi segreti ancora da scoprire: ${Object.keys(SEGRETI).length - st.segreti.length}.</p><div class="opz"><button class="forte" data-ok="1">Continua da Re</button></div>`, chiudi);
}

// ---------------- Ospiti ----------------
function preparaOspite() {
  const c = st.compito; if (!c) return; const p = trovaCompito(c.id).passi.find(q => q.t === 'accogli'); if (!p) return;
  if (ospite) smonta(ospite.g); const o = OSPITI[p.ospite], g = persona(o.asp); scena.add(g);
  ospite = { g, x: 69, z: 3, ry: S / 2, dati: o, id: p.ospite, scia: [] };
  if (c.segue) { const x = G.x + Math.sin(G.yaw) * 1.4, z = G.z + Math.cos(G.yaw) * 1.4, ok = puoStare(x, z); ospite.x = ok ? x : G.x; ospite.z = ok ? z : G.z; }
}
function congedaOspite(subito) { const o = ospite; ospite = null; if (subito) return smonta(o.g); setTimeout(() => smonta(o.g), 9000); }
function muoviOspite(dt) {
  const o = ospite; if (!o) return; let fermo = true;
  if (st.compito && st.compito.segue) {
    const u = o.scia[o.scia.length - 1]; if (!u || Math.hypot(u.x - G.x, u.z - G.z) > 0.5) o.scia.push({ x: G.x, z: G.z }); if (o.scia.length > 400) o.scia.shift();
    if (dista(o) > 1.9 && o.scia.length) { const q = o.scia[0], d = Math.hypot(q.x - o.x, q.z - o.z), v = VEL * (dista(o) > 6 ? 1.5 : 0.98) * dt; if (d <= v) { o.x = q.x; o.z = q.z; o.scia.shift(); } else { o.x += (q.x - o.x) / d * v; o.z += (q.z - o.z) / d * v; o.ry = Math.atan2(q.x - o.x, q.z - o.z); } fermo = false; }
  }
  if (fermo) o.ry = Math.atan2(G.x - o.x, G.z - o.z); posa(o, dt, !fermo);
}

// ---------------- Finestre di dialogo ----------------
let azioneP = null, bloccato = false, apertoA = 0, fattaA = 0;
function pannello(html, su, blocca) { lasciaDialogo(); libro = null; SUONI.silenzio(false); $('pannello').className = ''; $('pannello').onkeydown = null; $('pannello').removeAttribute('aria-label'); $('pannello').innerHTML = html; azioneP = su; bloccato = !!blocca; apertoA = performance.now(); $('velo').hidden = false; $('pannello').scrollTop = 0; if (modo === 'gioco') modo = 'pausa'; ferma(); $('pannello').focus({ preventScroll: true }); }
function chiudi() { lasciaDialogo(); libro = null; SUONI.silenzio(false); const f = $('pannello').querySelector('iframe'); if (f) f.remove(); $('velo').hidden = true; azioneP = null; bloccato = false; if (modo === 'pausa') modo = 'gioco'; }
const CHIUDI = '<button class="chiudi" data-chiudi="1">Chiudi</button>';
function parola(nome, t, chi) { // chi parla mentre cammini: anche qui una riga alla volta, al passo della voce
  let d = null, turno = 0; const basso = innerWidth > innerHeight && innerHeight <= 520, corpo = basso ? 15 : 16, largo = VR.attiva ? 420 : Math.min(480, innerWidth - (basso ? 260 : 32)) - 26, R = SOTTOTITOLI.frasi(`${nome}: ${t}`).flatMap(f => SOTTOTITOLI.righe(f, largo, corpo)), tot = R.reduce((a, r) => a + r.length, 0);
  const scrivi = durata => { const mio = ++turno; if (!d) { avviso(R[0].trim(), 'detto', true); d = $('avvisi').lastChild; } let i = 0; const riga = () => { if (mio !== turno) return; if (i >= R.length) return void d.remove(); const r = R[i++]; d.textContent = r.trim(); setTimeout(riga, 1000 * (durata ? durata * r.length / tot : Math.max(1.3, r.length / 15)) + (i === R.length ? 1200 : 0)); }; riga(); };
  const muta = SOTTOTITOLI.muta(chi, t); if (!muta) scrivi(); if (chi) VOCI.di(chi, t).then(ok => { if (!ok) { if (muta) scrivi(); } else if (!muta && VOCI.suona && VOCI.suona.a) scrivi(VOCI.suona.a.duration); });
}
function parla(id) {
  if (id === 'sarto') return SARTO.apri();
  const p = PERSONE[id], passo = passoOra(); if (IMPREVISTI.apri(id)) return; if (BANCHI[id]) return apriBanco(id);
  if (passo && alPosto(passo)) {
    if (passo.t === 'consegna' && passo.a === id) return consegna(passo);
    if (siParla(passo) && passo.chi === id) return apriPasso(passo);
  }
  const off = st.compito ? null : offerte()[id], frase = p.frasi[(st.conta + st.stanze.length) % p.frasi.length];
  const saluto = st.re && id !== 're' ? 'Maestà! ' : '';
  const nome = p.nome.split(',')[0];
  if (off) parlato(id, nome, saluto + off.testo, risposta(off.speciale ? 'Accetto la corona' : 'Ci penso io') + risposta('Adesso no', 'data-chiudi="1"', false), b => b.dataset.ok && accetta(off), { voce: off.testo });
  else parlato(id, nome, saluto + frase, risposta('A presto', 'data-chiudi="1"') + puoRegalare(id), b => b.dataset.dono && apriDono(id), { voce: frase, nota: st.compito ? `Hai già un compito in corso: ${esc(trovaCompito(st.compito.id).titolo)}` : esc(p.ruolo) });
}
// Foto vera (se la scheda ce l'ha): foto: { file, l, a, testo, autore, licenza }
const fotoScheda = f => f ? `<figure class="foto"><img src="foto/${f.file}" width="${f.l}" height="${f.a}" alt="${esc(f.testo)}"><figcaption>${esc(f.testo)}. Foto: ${esc(f.autore)}, ${esc(f.licenza)}</figcaption></figure>` : '';
function apriDettaglio(d, pagina) { // pagina: quella del diario da cui si arriva
  const nuovo = !st.dettagli.includes(d.id); if (nuovo) { st.dettagli.push(d.id); punti(5, `Hai scoperto: ${d.nome}`); aggiornaStelle(); }
  salva(); // il video apre un'altra app: prima si mette al sicuro la partita
  const cerca = 'https://www.youtube.com/results?search_query=' + encodeURIComponent('Versailles ' + d.nome.replace(/[«»]/g, '') + ' italiano');
  pannello(`<h2>${esc(d.nome)}</h2>${fotoScheda(d.foto)}<p>${esc(d.testo)}</p>${d.video ? `<button class="forte" data-video="1">Guarda il video</button><p class="sotto" style="margin:0">${esc(d.video[1])} (${esc(d.video[2])}). ${VR.attiva ? 'Si apre nel browser: esci dalla VR, poi premi «Torna in VR».' : 'Il gioco resta in pausa.'}</p>` : ''}<a class="tasto" target="_blank" rel="noopener" href="${cerca}">Cerca ${d.video ? 'altri video' : 'un video'}</a>${pagina === undefined ? '' : '<button data-diario="1">Torna al diario</button>'}${CHIUDI}`, b => { if (b.dataset.diario) apriDiario(pagina); if (b.dataset.video) apriVideo(d, pagina); });
  const img = $('pannello').querySelector('.foto img'); if (img) { img.onload = () => { VR.sporca = true; }; img.onerror = () => img.parentElement.remove(); }
}
// Il video si guarda dentro il gioco; il collegamento a YouTube resta per chi lo preferisce o se l'autore cambia i permessi.
function apriVideo(d, pagina) {
  if (VR.attiva) return videoVR(d, pagina);
  const [id, titolo, lingua] = d.video, rete = navigator.onLine !== false;
  pannello(`<h2>${esc(d.nome)}</h2>${rete ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&hl=it&cc_load_policy=1&cc_lang_pref=it" title="${esc(titolo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : '<p>Per vedere il video serve la connessione a internet. Il resto del gioco funziona anche senza.</p>'}<p class="sotto" style="margin:0">${esc(titolo)} (${esc(lingua)})</p><div class="fila"><button data-scheda="1">Torna alla scheda</button><a class="tasto" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${id}">Apri su YouTube</a></div>${CHIUDI}`, b => b.dataset.scheda && apriDettaglio(d, pagina));
  $('pannello').className = 'conVideo'; SUONI.silenzio(rete);
}
const tempoTesto = s => `${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, '0')}`;
// ---------------- Versione ----------------
// Tre numeri: storia completa (1), capitoli pubblicati, piccoli aggiornamenti dopo l'ultimo capitolo. Lo stesso di VERSIONE in sw.js.
const VERSIONE_GIOCO = '1.10.18';
// Aggiornamenti: si controlla quando si entra. Gioco installato: si chiede. Gioco nel browser: si aggiorna da solo. Mai a partita in corso: li' resta il pulsante nel menu.
const AGG = {
  installato: matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)').matches || navigator.standalone === true, // letto all'avvio, prima che lo schermo intero del browser possa confondere
  nuova: '', rimandata: '', parte: false, attivo: 'serviceWorker' in navigator && location.protocol.startsWith('http') && !location.search.includes('prova'),
  chiedi(cosa) { return new Promise(ok => { const w = navigator.serviceWorker.controller; if (!w) return ok(null); const c = new MessageChannel(), t = setTimeout(() => ok(null), 8000); c.port1.onmessage = e => { clearTimeout(t); ok(e.data); }; w.postMessage(cosa, [c.port2]); }); },
  async guarda() { // c'e' una versione scaricata e non ancora usata?
    const r = await this.chiedi('stato'); this.nuova = r && r.nuova !== r.usata ? r.nuova : ''; mostraVersione(''); if (!this.nuova || this.parte || modo !== 'titolo') return;
    if (this.installato) { if (this.rimandata !== this.nuova) this.domanda(); } else if (!$('nome').value.trim()) this.usa(); // chi sta scrivendo il nome non lo perde
  },
  async cerca() { if (!this.attivo) return; try { const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await this.guarda(); await r.update(); } catch (e) { console.warn('Aggiornamenti non controllati', e); } },
  domanda() { $('aggTesto').textContent = `È pronta la versione ${this.nuova}. Tu hai la ${VERSIONE_GIOCO}. Vuoi aggiornare adesso? I tuoi progressi restano.`; $('agg').hidden = false; $('aggSi').focus(); },
  async usa() {
    if (this.parte) return; this.parte = true; $('aggTesto').textContent = 'Aggiorno il gioco. Ci vuole un momento.'; $('aggTasti').hidden = true; $('agg').hidden = false; if (modo !== 'titolo') salva();
    const r = await this.chiedi('usa'); if (r && r.usata === r.nuova) return location.reload();
    this.parte = false; this.rimandata = this.nuova; $('aggTasti').hidden = false; $('agg').hidden = true; // non riuscito: si gioca con questa e si riprova al prossimo ingresso
  },
  dopo() { this.rimandata = this.nuova; $('agg').hidden = true; }
};
function mostraVersione(t) { const e = $('versione'); if (e) e.innerHTML = `<b>Versione ${VERSIONE_GIOCO}</b>. ${AGG.nuova ? `È pronta la ${esc(AGG.nuova)}.` : t}`; const b = $('pannello').querySelector('[data-m="aggiorna"]'); if (b) b.hidden = !AGG.nuova; }
async function controllaVersione() {
  if (AGG.nuova) return mostraVersione(''); mostraVersione('Controllo se ce n\'è una più nuova.');
  try { const r = await navigator.serviceWorker.getRegistration(); if (!r) return mostraVersione(''); await r.update(); mostraVersione(r.installing || r.waiting ? 'Sto scaricando quella più nuova.' : 'È la più recente.'); } catch (e) { mostraVersione('Serve internet per sapere se è la più recente.'); }
}
if (AGG.attivo) {
  $('aggSi').onclick = () => AGG.usa(); $('aggNo').onclick = () => AGG.dopo();
  navigator.serviceWorker.addEventListener('controllerchange', () => AGG.guarda()); // finito di scaricare
  if (navigator.serviceWorker.controller) setTimeout(() => AGG.cerca(), 0); // chi ha gia' giocato: si controlla subito, mentre il gioco si prepara
  document.addEventListener('visibilitychange', () => { if (!document.hidden && modo === 'titolo') AGG.cerca(); });
}
const ICONE = Object.fromEntries(Object.entries({ mappa: 'M5 6h14v12H5zM4 3h16v3H4zM4 18h16v3H4zM8 14q3-4 6-1M15 9.500l2.500 2.500M17.500 9.500 15 12', libro: 'M7 3h12v18H7q-2 0-2-2V5q0-2 2-2zM8.500 3v18M12 7h4v6h-4z', sottotitoli: 'M3 5h18v14H3zM6 12h5M13 12h5M6 15.500h8M16 15.500h2',
  grafica: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16.500 9v.1',
  aggiorna: 'M12 4v11m-5-5 5 5 5-5M5 20h14', suoni: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', senzaMusica: 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM3 3l18 18', musica: 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z', muto: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
  sguardo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', aiuto: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .8-1 1.700M12 16.800v.1', copia: 'M9 9h11v11H9zM15 9V4H4v11h5',
  voci: 'M4 5h16v11h-8l-5 4v-4H4zM8 9h8M8 12h5',
  apri: 'M3 19V5h6l2 3h10v11zM12 17v-6m-3 3 3-3 3 3',
  casa: 'M3 11l9-7 9 7M6 9v11h12V9M10 20v-6h4v6', installa: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 7v7m-3-3 3 3 3-3M11 19h2', nuova: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5', vr: 'M3 8h18v9h-6l-1.500-2.500h-3L9 17H3zM7 5h10', esci: 'M14 4H5v16h9M10 12h11m-4-4 4 4-4 4'
}).map(([k, d]) => [k, `<svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));
function tornaCasa() { G.x = 68; G.z = 1; G.yaw = S / 2; if (ospite && st.compito && st.compito.segue) { ospite.x = 69; ospite.z = 2; ospite.scia = []; } chiudi(); salva(); }
const tetto = () => (GRAFICA.ora === 'media' ? Math.max(1, QUALITA * 0.85) : QUALITA); // la nitidezza piu' alta che si puo' usare
function troppoLento() { CALO.scende(); }
// se il telefono fatica la grafica scende di un gradino (Bella, Media, Leggera), e quando torna fluido risale. La scelta del menu non cambia mai: e' il massimo a cui si puo' arrivare
const CALO = {
  t: 0, attesa: 45, cadute: 0, detto: false,
  nuova() { this.t = 0; this.attesa = 45; this.cadute = 0; media = 16; contaF = 0; },
  scende() { const N = GRAFICA.NOMI, i = N.indexOf(GRAFICA.ora); if (i < 1) return; this.t = 0; if (this.cadute++) this.attesa = Math.min(1200, this.attesa * 3); impostaGrafica(N[i - 1]); if (i === 1 && !this.detto) { this.detto = true; avviso('Il gioco rallentava: per ora i dettagli sono di meno.'); } },
  passo(dt) { // solo quando le immagini scorrono bene da un pezzo; ogni nuova caduta triplica l'attesa, cosi' non va su e giu'
    const N = GRAFICA.NOMI, i = N.indexOf(GRAFICA.ora); if (i >= N.indexOf(GRAFICA.scelta)) return; if (media < 19) this.t += dt; else this.t = Math.max(0, this.t - dt * 2); if (this.t < this.attesa || (!i && $('velo').hidden)) return; this.t = 0; contaF = 0; impostaGrafica(N[i + 1]); // dalla Leggera si risale mentre e' aperta una finestra, che copre il cambio
  }
};
// i volumi della musica e dei suoni: dieci tacche da toccare o da scorrere col dito, piu' i tasti meno e piu'; nel visore si punta e si preme. Zero = spento
const VOLUME = {
  TIPI: { musica: ['volume', 'Musica', 'musica', 'senzaMusica', 'spenta', 'della musica'], suoni: ['volSuoni', 'Suoni', 'suoni', 'muto', 'spenti', 'dei suoni'] },
  riga(k) { const T = this.TIPI[k], v = st.opz[T[0]]; return `<div class="regola" data-che="${k}" role="group" aria-label="Volume ${T[5]}"><span class="che">${this.testo(k)}</span><button data-vol="-" aria-label="Abbassa: ${T[1]}"${v ? '' : ' disabled'}>−</button><span class="barre">${Array.from({ length: 10 }, (_, i) => `<button data-vol="${i + 1}" tabindex="-1" aria-label="${T[1]} a ${i + 1} su 10"${i < v ? ' class="piena"' : ''}><i></i></button>`).join('')}</span><button data-vol="+" aria-label="Alza: ${T[1]}"${v < 10 ? '' : ' disabled'}>+</button></div>`; },
  testo(k) { const T = this.TIPI[k], v = st.opz[T[0]]; return `${ICONE[v ? T[2] : T[3]]}${T[1]}: <b>${v || T[4]}</b>`; },
  applica() { const o = st.opz; SUONI.imposta(o.musica, o.suoni, forzaMusica(o.volume), forzaMusica(o.volSuoni)); },
  metti(k, v) {
    v = Math.max(0, Math.min(10, v)); const T = this.TIPI[k], o = st.opz; if (v === o[T[0]]) return; o[T[0]] = v; o[k] = v > 0; this.applica(); if (k === 'suoni') { clearTimeout(this.s); this.s = setTimeout(() => SUONI.effetto('prendi'), 120); } // un tocco per sentire quanto e' forte
    const e = $('pannello').querySelector(`.regola[data-che="${k}"]`); if (e) { e.querySelector('.che').innerHTML = this.testo(k); [...e.querySelector('.barre').children].forEach((b, i) => b.classList.toggle('piena', i < v)); e.querySelector('[data-vol="-"]').disabled = !v; e.querySelector('[data-vol="+"]').disabled = v === 10; } clearTimeout(this.t); this.t = setTimeout(salva, 400);
  },
  tocca(b) { const q = b.dataset.vol, k = b.closest('.regola').dataset.che, v = st.opz[this.TIPI[k][0]]; this.metti(k, q === '-' ? v - 1 : q === '+' ? v + 1 : +q); },
  scorri() { for (const r1 of $('pannello').querySelectorAll('.regola')) { const e = r1.querySelector('.barre'), qui = x => { const r = e.getBoundingClientRect(); this.metti(r1.dataset.che, Math.ceil((x - r.left) / r.width * 10)); }; e.onpointerdown = p => { if (!p.isTrusted) return; e.setPointerCapture(p.pointerId); qui(p.clientX); }; e.onpointermove = p => { if (e.hasPointerCapture(p.pointerId)) qui(p.clientX); }; } }
};
const forzaMusica = v => (v / 10) ** 1.6; // l'orecchio sente cosi' tacche tutte uguali
function apriMenu() {
  pannello(`<h2>Menu</h2><p class="sotto">La partita si salva da sola, anche se chiudi il gioco.</p><p id="versione" role="status"></p><div class="opz"><button class="forte" data-m="aggiorna" hidden>${ICONE.aggiorna}Aggiorna adesso</button>
  ${VOLUME.riga('musica')}${VOLUME.riga('suoni')}<button data-m="voci">${ICONE.voci}Voci: ${VOCI.accese() ? 'accese' : 'spente'}</button>${SOTTOTITOLI.tasto('data-m')}<button data-m="grafica">${ICONE.grafica}Grafica: ${GRAFICA.scelta}</button><button data-m="sens">${ICONE.sguardo}Velocità dello sguardo: ${{ 0.6: 'lenta', 1: 'normale', 1.5: 'veloce' }[st.opz.sens]}</button>
  <button data-m="aiuto">${ICONE.aiuto}Come si gioca</button><button data-m="copia">${ICONE.copia}Copia di sicurezza dei progressi</button><button data-m="casa">${ICONE.casa}Torna al cancello d'ingresso</button>${installa ? '<button data-m="installa">' + ICONE.installa + 'Installa sul telefono</button>' : ''}${VR.supportata ? `<button data-m="vr">${ICONE.vr}Entra in VR</button>` : ''}<button data-m="nuova">${ICONE.nuova}Ricomincia da capo</button><button data-m="esci" class="rosso">${ICONE.esci}Esci dal gioco</button></div>${CHIUDI}`, b => {
    const m = b.dataset.m; if (b.dataset.vol) VOLUME.tocca(b);
    if (m === 'voci') { st.opz.voci = !VOCI.accese(); VOCI.scarica(); salva(); apriMenu(); }
    if (m === 'sottotitoli') { SOTTOTITOLI.cambia(); apriMenu(); }
    if (m === 'grafica') { scegliGrafica(); apriMenu(); }
    if (m === 'sens') { st.opz.sens = { 0.6: 1, 1: 1.5, 1.5: 0.6 }[st.opz.sens]; salva(); apriMenu(); }
    if (m === 'esci') lasciaGioco(); if (m === 'vr') entraInVR(); if (m === 'aggiorna') AGG.usa();
    if (m === 'aiuto') aiuto(); if (m === 'copia') apriCopia(); if (m === 'installa') chiediInstalla();
    if (m === 'casa') tornaCasa();
    if (m === 'nuova') pannello(`<h2>Ricominciare da capo?</h2><p>Perdi ${st.punti} punti, il grado di ${GRADI[gradoDi(st.punti)][0]} e tutte le scoperte. Non si può annullare.</p><div class="opz"><button data-si="1" style="background:var(--rosso)">Cancella e ricomincia</button>${CHIUDI}</div>`, q => q.dataset.si && (mettiDaParte(), st = Object.assign(nuovoStato(st.nome), { opz: st.opz }), inizia(true)));
  });
  VOLUME.scorri(); controllaVersione();
}
// Salva, ferma tutto e chiude. Se il telefono non lascia chiudere l'app da qui, resta la schermata iniziale e basta un Indietro.
function lasciaGioco() {
  salva(); if (altrove) return; chiudi(); ferma(); modo = 'titolo'; faro.visible = false; $('hud').hidden = true; $('titolo').hidden = false; AGG.cerca(); if (SUONI.ctx) SUONI.ctx.suspend();
  schermataIniziale(st); $('salvata').textContent = `${erroreSalva ? 'Attenzione: il telefono non ha salvato gli ultimi progressi.' : 'Partita salvata.'} Per chiudere il gioco, torna indietro con il tasto o il gesto del telefono.`; $('salvata').hidden = false; window.close(); setTimeout(() => { if (modo === 'titolo') history.back(); }, 300);
}
function aiuto() {
  pannello(`<h2>Come si gioca</h2><ul><li><b>Cammina e corri</b>Trascina il cerchio in basso a sinistra: poco per andare piano, di più per andare svelto. Tienilo in fondo e corri.</li><li><b>Al ladro!</b>Quando qualcuno ruba e scappa, rincorrilo e fermalo. Oppure di' «Evo, bloccalo!»: Evo gli salta al braccio e lo tiene finché non arrivi. Intanto il tempo del compito si ferma.</li><li><b>Guardati intorno</b>Trascina il dito in qualsiasi altro punto.</li><li><b>Che cosa devi fare</b>Lo leggi in alto a sinistra. Dopo qualche secondo restano solo la freccia, i metri e il tempo: tocca lì per rileggerlo.</li><li><b>Parla e lavora</b>Il pulsante dorato appare quando puoi fare qualcosa. Chi ha un compito per te ha un punto esclamativo sulla testa.</li><li><b>Osserva</b>Tocca le stelle dorate: ogni dettaglio ha la sua storia. Se al centro c'è il simbolo ▶ rosso, c'è anche un video.</li><li><b>Cavallo e carrozza</b>Da Valletto puoi montare a cavallo ai pali, davanti alla scuderia, in piazza, al villaggio e al mulino. Da Cavaliere una carrozza ti porta dove vuoi.</li><li><b>Fai attenzione</b>Oggetti sbagliati, risposte scortesi e tempo scaduto tolgono punti, ma mai più della metà del premio. Quando la musica accelera, sbrigati! I compiti non riusciti si possono rifare dal diario.</li><li><b>Guardie e ladri</b>Nessuno ti avvisa: se vedi uno che si guarda troppo intorno, tienilo d'occhio. A palazzo puoi anche chiamare una guardia. Occhio a quello che porti.</li><li><b>Mestieri</b>Impasti il pane, cucini, pesi i sacchi, giochi a carte e leggi i registri: le istruzioni compaiono ogni volta.</li><li><b>Cerca i segreti</b>I passaggi nascosti accorciano la strada e ti fanno guadagnare tempo.</li></ul><button class="forte" data-chiudi="1">Ho capito</button>`);
}
function apriCopia() {
  salva(); if (altrove) return;
  const prima = localStorage.getItem(CHIAVE + '-prima'), riga = q => `${esc(q.nome)}, ${descrivi(q)}`, NO = 'Il telefono non ha spazio per salvare: non ho cambiato niente.';
  const chiedi = q => { const v = cercaGiocatore(q.nome); pannello(`<h2>Ripristinare questa partita?</h2><p>Nel file: <b>${riga(q)}</b>.</p><p>${v ? `Prende il posto di: ${riga(v.s)}. Se cambi idea, puoi tornare alla partita precedente da questa stessa pagina.` : `Si aggiunge ai giocatori salvati. ${esc(st.nome)} resta salvato.`}</p><div class="opz"><button class="forte" data-si="1">Ripristina</button>${CHIUDI}</div>`, b => { if (!b.dataset.si) return; if (!passaA(q, true)) { chiudi(); return avviso(NO, 'male'); } inizia(false); avviso('Progressi ripristinati', 'bene'); }); };
  pannello(`<h2>Copia di sicurezza</h2><p>I progressi stanno su questo telefono e si perdono se cancelli i dati del browser. Salva un file per poterli recuperare, anche su un altro telefono.</p><div class="opz"><button class="forte" data-c="salva">${ICONE.aggiorna}Salva il file</button><button data-c="apri">${ICONE.apri}Ripristina da un file</button>${buono(prima) ? `<button data-c="prima">${ICONE.nuova}Torna alla partita precedente (${esc(JSON.parse(prima).nome)}, ${Number(JSON.parse(prima).punti)} punti)</button>` : ''}</div><input type="file" id="fileCopia" accept=".txt,text/plain" hidden><p id="esito" role="status"></p>${CHIUDI}`, b => {
    const k = b.dataset.c;
    if (k === 'salva') { const a = document.createElement('a'), d = new Date(), n = v => String(v).padStart(2, '0'); a.href = URL.createObjectURL(new Blob([codifica(st)], { type: 'text/plain' })); a.download = `da-servo-a-re-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('esito').textContent = `Cerca ${a.download} nella cartella Download.`; }
    if (k === 'apri') $('fileCopia').click();
    if (k === 'prima') { const q = normalizza(JSON.parse(prima)); if (!passaA(q, true)) { impostaCuore(st.cuore); $('esito').textContent = NO; return; } inizia(false); }
  });
  $('fileCopia').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { if (f.size > 2e6) throw new Error('file troppo grande'); const q = decodifica(await f.text()); impostaCuore(st.cuore); salva(); if (altrove) return; chiedi(q); } catch (x) { impostaCuore(st.cuore); if ($('esito')) $('esito').textContent = 'Questo file non contiene i progressi del gioco. Scegli quello che inizia con "da-servo-a-re".'; } };
}
// La mappa si ridisegna a ogni ingrandimento, cosi' resta nitida. s: punti dello schermo per metro; x, z: il punto al centro.
const MAPPA = { s: 0, x: 0, z: 0, MAX: 30, dita: new Map(), chiesto: 0, LUOGO: [-132, -64, 254, 84] };
MAPPA.misura = function () { const c = $('cm'); if (VR.attiva) { this.w = 1128; this.h = 520; } else { const b = $('mappa'); this.w = b.clientWidth; this.h = b.clientHeight; } const d = VR.attiva ? 1 : Math.min(2, devicePixelRatio || 1); c.width = Math.round(this.w * d); c.height = Math.round(this.h * d); c.style.width = this.w + 'px'; c.style.height = this.h + 'px'; this.d = d; const [x0, z0, x1, z1] = this.LUOGO; this.min = Math.min(this.w / (x1 - x0), this.h / (z1 - z0)); };
MAPPA.dentro = function () { this.s = Math.max(this.min, Math.min(this.MAX, this.s)); const [x0, z0, x1, z1] = this.LUOGO, f = (v, a, b, l) => (b - a <= l ? (a + b) / 2 : Math.max(a + l / 2, Math.min(b - l / 2, v))); this.x = f(this.x, x0, x1, this.w / this.s); this.z = f(this.z, z0, z1, this.h / this.s); };
MAPPA.zoom = function (q, px = this.w / 2, py = this.h / 2) { // il punto sotto le dita resta dov'e'
  const x = this.x + (px - this.w / 2) / this.s, z = this.z + (py - this.h / 2) / this.s; this.s = Math.max(this.min, Math.min(this.MAX, this.s * q)); this.x = x - (px - this.w / 2) / this.s; this.z = z - (py - this.h / 2) / this.s; this.presto(); };
MAPPA.presto = function () { this.dentro(); if (VR.attiva) return this.disegna(); if (!this.chiesto) this.chiesto = requestAnimationFrame(() => { this.chiesto = 0; if ($('cm')) this.disegna(); }); };
MAPPA.disegna = function () {
  const g = $('cm').getContext('2d'), k = this.s, X = x => (x - this.x) * k + this.w / 2, Z = z => (z - this.z) * k + this.h / 2, segno = Math.max(0.75, Math.min(1.25, k / 7)); g.setTransform(this.d, 0, 0, this.d, 0, 0);
  PERGAMENA.dipingi(g, this); g.textAlign = 'center'; g.textBaseline = 'middle';
  const off = st.compito ? {} : offerte(); for (const id in off) { const p = PERSONE[id]; g.fillStyle = '#f0c65c'; g.beginPath(); g.arc(X(p.x), Z(p.z), 11 * segno, 0, 7); g.fill(); g.strokeStyle = '#4a2812'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#22180a'; g.font = `800 ${17 * segno}px Alegreya, sans-serif`; g.fillText('!', X(p.x), Z(p.z) + 1); }
  if (this.meta) { const m = this.meta, r = this.via; g.strokeStyle = '#b3202c'; g.lineWidth = 2.6 * segno; g.setLineDash([5 * segno, 6 * segno]); if (r) { g.beginPath(); g.moveTo(X(G.x), Z(G.z)); for (const q of r.punti) g.lineTo(X(q.x), Z(q.z)); g.stroke(); } g.setLineDash([]); g.lineWidth = 4.5 * segno; g.beginPath(); const e = 8 * segno; g.moveTo(X(m.x) - e, Z(m.z) - e); g.lineTo(X(m.x) + e, Z(m.z) + e); g.moveTo(X(m.x) + e, Z(m.z) - e); g.lineTo(X(m.x) - e, Z(m.z) + e); g.stroke(); } // una croce rossa, come sulle mappe
  for (const [o, c] of [...ronda.map(q => [q, '#2f62b8']), ...(ladroInFuga() ? [[ladro, '#000']] : [])]) { g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 2.5 * segno; g.beginPath(); g.arc(X(o.x), Z(o.z), 7 * segno, 0, 7); g.fill(); g.stroke(); }
  PALI.segni(g, X, Z, segno);
  g.save(); g.translate(X(G.x), Z(G.z)); g.rotate(-G.yaw); g.scale(segno, segno); g.fillStyle = '#b3202c'; g.strokeStyle = '#fff4d6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -16); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.fill(); g.stroke(); g.restore();
  if (VR.attiva) { g.save(); g.globalCompositeOperation = 'destination-out'; const b = 20, W = this.w, H = this.h; for (const [x0, y0, x1, y1] of [[0, 0, b, 0], [W, 0, W - b, 0], [0, 0, 0, b], [0, H, 0, H - b]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.restore(); } // nel visore il disegno sfuma nella pergamena; sul telefono ci pensa la pagina
};
MAPPA.comandi = function () { // un dito sposta, due dita ingrandiscono e rimpiccioliscono
  const c = $('cm'), D = this.dita, qui = e => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.x, y: e.clientY - b.y }; }; D.clear();
  c.addEventListener('pointerdown', e => { if (D.size > 1) return; D.set(e.pointerId, qui(e)); try { c.setPointerCapture(e.pointerId); } catch (x) { /* dito gia' alzato */ } });
  c.addEventListener('pointermove', e => {
    if (!D.has(e.pointerId)) return; const p = [...D.values()], m0 = { x: (p[0].x + p[p.length - 1].x) / 2, y: (p[0].y + p[p.length - 1].y) / 2 }, d0 = p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; D.set(e.pointerId, qui(e));
    const q = [...D.values()], m1 = { x: (q[0].x + q[q.length - 1].x) / 2, y: (q[0].y + q[q.length - 1].y) / 2 }; this.x -= (m1.x - m0.x) / this.s; this.z -= (m1.y - m0.y) / this.s; if (d0 > 8) this.zoom(Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) / d0, m1.x, m1.y); else this.presto();
  });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(k, e => D.delete(e.pointerId));
  c.addEventListener('wheel', e => { e.preventDefault(); const p = qui(e); this.zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0022), p.x, p.y); }, { passive: false });
};
function apriMappa() {
  pannello(`<div ${VR.attiva ? 'class="foglioVR"' : 'class="foglioMappa"'}><h2>Mappa della reggia</h2><p class="sotto">${esc(stanzaOra ? stanzaOra.nome : '')}. ${VR.attiva ? '' : 'Trascina, oppure allarga con due dita. '}In blu le guardie.</p><div id="mappa"><canvas id="cm"></canvas><div id="mTasti"><button data-z="1" aria-label="Ingrandisci">+</button><button data-z="-1" aria-label="Rimpicciolisci">−</button></div></div>${VR.attiva ? '' : '<i class="pieghe"></i><i class="angolo"></i>'}</div>${CHIUDI}`, b => { if (!b.dataset.z) return; if (VR.attiva) { MAPPA.x = G.x; MAPPA.z = G.z; } MAPPA.zoom(b.dataset.z === '1' ? 1.5 : 1 / 1.5); });
  ANTICO.prepara(); MAPPA.misura(); if (!MAPPA.s) MAPPA.s = VR.attiva ? MAPPA.min : 7; MAPPA.x = G.x; MAPPA.z = G.z; MAPPA.meta = meta(); MAPPA.via = MAPPA.meta && percorso(G.x, G.z, MAPPA.meta.x, MAPPA.meta.z, new Set(st.segreti)); MAPPA.dentro(); MAPPA.disegna(); if (!VR.attiva) MAPPA.comandi();
}

// ---------------- Movimento e collisioni ----------------
function puoStare(x, z, r = 0.34, noti = st.segreti, tranne = null) { // tranne: la persona a cui ci si puo' avvicinare (Evo che fa festa)
  let ok = false;
  for (const id in STANZE) { const q = STANZE[id], m = r + 0.15; if (x > q.x0 + m && x < q.x1 - m && z > q.z0 + m && z < q.z1 - m) { ok = true; break; } }
  if (!ok) for (const p of PORTE) {
    if (p.seg && !noti.includes(p.seg) || (p.b === 'prigione' && PRIGIONE.chiusa())) continue;
    const l = p.w / 2 - r, a = p.asse === 'x' ? Math.abs(x - p.x) : Math.abs(z - p.z), b = p.asse === 'x' ? Math.abs(z - p.z) : Math.abs(x - p.x);
    if (a <= r + 0.35 && b <= l) { ok = true; break; }
  }
  if (!ok) return false;
  for (const o of OST) if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) return false;
  for (const id in PERSONE) { const p = PERSONE[id]; if (id !== tranne && Math.abs(x - p.x) < 0.6 && Math.abs(z - p.z) < 0.6) return false; }
  return true;
}
const dista = o => Math.hypot(o.x - G.x, o.z - G.z);
// L'andatura: poca leva passo lento, molta leva passo svelto; se la tieni in fondo, dopo mezzo secondo si corre
const ANDATURA = { passo: 3.5, corsa: 6.2, k: 0, tieni: 0, dopo(n, dt) { this.tieni = n > 0.93 ? this.tieni + dt : 0; const v = this.tieni > 0.45 ? 1 : 0; this.k = v ? Math.min(1, this.k + dt * 1.7) : Math.max(0, this.k - dt * 4); return this.k; } };
const leva = { id: null, x: 0, y: 0 }, tasti = {}; let sguardo = null, passoSuono = 0;
function sposta(dx, dz) {
  if ((dx || dz) && !puoStare(G.x, G.z)) { let m = null; for (let r = 0.06; r < 2.4 && !m; r += 0.06) for (let i = 0; i < 16; i++) { const x = G.x + Math.sin(i * Math.PI / 8) * r, z = G.z + Math.cos(i * Math.PI / 8) * r; if (puoStare(x, z)) { m = [x, z]; break; } } if (m) [G.x, G.z] = m; } // finito dentro qualcosa (un'anta, una carrozza che si ferma)? Si esce dal lato piu' vicino
  // passi brevi, un asse alla volta: si scivola lungo i muri
  const k = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.12);
  for (let i = 0; i < k; i++) { if (puoStare(G.x + dx / k, G.z) && permesso(dx / k, 0)) G.x += dx / k; if (puoStare(G.x, G.z + dz / k) && permesso(0, dz / k)) G.z += dz / k; }
}
// non si attraversa la gente: chi sta in mezzo si scosta di lato, o arretra se di lato non c'e' posto
function permesso(dx, dz) {
  if (!dx && !dz) return true; const x = G.x + dx, z = G.z + dz, tutti = [...passanti, ...ronda, ...COMPARSE.vive.values()].filter(p => p.g.visible);
  for (const p of tutti) {
    const d = Math.hypot(p.x - x, p.z - z); if (d >= 0.5 || d >= Math.hypot(p.x - G.x, p.z - G.z)) continue;
    if (p.e && !['fermo', 'brinda'].includes(p.e.posa)) return false; // chi suona o sta seduto non si sposta
    const s = Math.hypot(dx, dz), ux = dx / s, uz = dz / s, k = (p.x - G.x) * -uz + (p.z - G.z) * ux < 0 ? -1 : 1; let fatto = false;
    for (const [a, b] of [[-uz * k, ux * k], [uz * k, -ux * k], [ux, uz]]) { const X = p.x + a * s * 1.3, Z = p.z + b * s * 1.3; if (Math.hypot(X - x, Z - z) >= d && puoStare(X, Z, 0.3) && !tutti.some(q => q !== p && Math.hypot(q.x - X, q.z - Z) < 0.45 && Math.hypot(q.x - X, q.z - Z) < Math.hypot(q.x - p.x, q.z - p.z))) { p.x = X; p.z = Z; p.devia = true; fatto = true; break; } }
    if (!fatto || Math.hypot(p.x - x, p.z - z) < 0.42) return false;
  }
  return true;
}
function muovi(dt) {
  let mx = leva.x, my = leva.y; // my positivo = avanti
  if (tasti.KeyW || tasti.ArrowUp) my += 1; if (tasti.KeyS || tasti.ArrowDown) my -= 1; if (tasti.KeyA) mx -= 1; if (tasti.KeyD) mx += 1; if (tasti.ArrowLeft) G.yaw += 2 * dt; if (tasti.ArrowRight) G.yaw -= 2 * dt;
  if (CARROZZA.dentro) return 0; if (SELLA.su) { const t = tasti.KeyW || tasti.ArrowUp; SELLA.guida(dt, Math.max(-1, Math.min(1, mx)), Math.max(-1, Math.min(1, my)) * (t && !tasti.ShiftLeft && !tasti.ShiftRight ? 0.7 : 1), !!t && !!(tasti.ShiftLeft || tasti.ShiftRight)); return 0; }
  const n = Math.hypot(mx, my), corsa = ANDATURA.dopo(n, dt); $('leva').classList.toggle('corsa', corsa > 0.5); if (n < 0.08) return 0; if (n > 1) { mx /= n; my /= n; }
  const s = Math.sin(G.yaw), c = Math.cos(G.yaw), v = (ANDATURA.passo + (ANDATURA.corsa - ANDATURA.passo) * corsa) * dt; const dx = (-s * my + c * mx) * v, dz = (-c * my - s * mx) * v;
  sposta(dx, dz);
  return Math.min(1, n) * v / dt / VEL;
}
function ferma() { leva.id = null; leva.x = leva.y = 0; $('leva').firstElementChild.style.transform = ''; $('leva').className = ''; sguardo = null; for (const k in tasti) tasti[k] = false; }

// ---------------- Azioni possibili qui e ora ----------------
function azioni() {
  if (CARROZZA.dentro) return CARROZZA.azioniDentro(); if (SELLA.su) return SELLA.azioniSu();
  const out = [], p = passoOra(), sx = -Math.sin(G.yaw), sz = -Math.cos(G.yaw);
  const agg = (o, max, testo, f, peso = 0) => { const d = dista(o); if (d > max || (eGente(o) && !guardo(o))) return; const dir = d < 0.6 ? 1 : ((o.x - G.x) * sx + (o.z - G.z) * sz) / d; if (dir < 0.1) return; out.push({ testo, f, o, v: d - dir * 1.5 - peso }); };
  if (p) {
    if (p.t === 'prendi') { const f = FONTI[p.fonte]; agg(f, 3, 'Prendi', () => prendi(p.fonte), 3); }
    if (p.t === 'usa') for (const q of p.punti) if (!st.compito.usati.includes(q)) agg(PUNTI[q], 2.9, p.azione || (p.cosa ? `Usa ${PUNTI[q].nome}` : 'Sali al trono'), () => usa(q, p), 3);
    if (p.t === 'accompagna' && stanzaOra && stanzaOra.ospiti && ospite && dista(ospite) < 6) out.push({ testo: 'Fai accomodare qui', f: () => accomoda(stanzaOra.id), v: -4 });
    if (ospite && (p.t === 'accogli' || (p.t === 'domanda' && p.chi.startsWith('ospite')))) agg(ospite, 3.4, 'Accogli l\'ospite', () => { if (p.t === 'domanda') apriDomanda(p); else { st.compito.segue = true; avviso(`${ospite.dati.nome} ti segue`); avanti(); } }, 3);
  }
  for (const id in PERSONE) if (!BANCHI[id] && stanzaIn(PERSONE[id].x, PERSONE[id].z) === stanzaOra) agg(PERSONE[id], 3.2, (p && p.t === 'consegna' && p.a === id && alPosto(p) ? (/^A/.test(PERSONE[id].nome) ? 'Consegna ad ' : 'Consegna a ') : 'Parla con ') + PERSONE[id].nome.split(',')[0], () => parla(id), p && ((p.t === 'consegna' && p.a === id) || (siParla(p) && p.chi === id)) ? 3 : 0.6);
  if (!VR.attiva) passanti.forEach((q, i) => { const a = PASSANTI[i].asp; const f = follaDi(a); if (stanzaIn(q.x, q.z) === stanzaOra) agg(q, 3, { dama: 'Parla con una dama di corte', signore: 'Parla con un cortigiano', paesana: 'Parla con una donna del villaggio', paesano: 'Parla con un uomo del villaggio' }[f], () => chiacchiera(q, f), -0.4); });
  for (const q of PORTE) if (q.seg && !st.segreti.includes(q.seg) && (STANZE[q.a] === stanzaOra || STANZE[q.b] === stanzaOra)) agg(q, 2.4, q.specchio ? 'Esamina lo specchio' : 'Esamina la parete', () => scopri(q.seg), 0.4);
  for (const d of DETTAGLI) if (stessoSpazio(d)) agg(d, d.r || 5.5, 'Osserva: ' + d.nome + (d.video ? VIDEO : ''), () => apriDettaglio(d), (st.dettagli.includes(d.id) ? -3 : 0) + (d.r ? d.r - 5.5 : 0));
  azioniSpesa(out, p, agg); azioniCorte(out, p, agg); FALCONIERE.azioni(out); PASTO.azioni(out); SELLA.azioni(out); CARROZZA.azioni(out); EVO.azioni(out); return out.sort((a, b) => a.v - b.v);
}
// per parlare con qualcuno bisogna guardarlo: dev'essere quasi al centro dello sguardo, non solo vicino
const eGente = o => !!(o.g && o.g.userData && o.g.userData.fig) || Object.values(PERSONE).includes(o);
function guardo(o) {
  if (!o.g) for (const id in PERSONE) if (PERSONE[id] === o && GENTE[id]) { o = GENTE[id]; break; }
  const dx = o.x - G.x, dz = o.z - G.z, sx = -Math.sin(G.yaw), sz = -Math.cos(G.yaw), av = dx * sx + dz * sz, lato = Math.abs(dx * sz - dz * sx); if (av <= 0) return false;
  if (lato > Math.max(0.35, av * (VR.attiva ? 0.36 : Math.min(0.36, 0.7 * Math.tan(camera.fov * S / 360) * camera.aspect)))) return false; if (VR.attiva || !o.g) return true;
  const y = o.g.position.y - (G.y === undefined ? altezza(stanzaOra, G.x, G.z) : G.y) - ALTEZZA_OCCHI, k = (o.g.userData.fig && o.g.userData.fig.o.scala) || 1; return G.pitch > Math.atan2(y + 0.6 * k, av) - 0.15 && G.pitch < Math.atan2(y + 1.8 * k, av) + (k < 0.85 ? 0.42 : 0.25); // ne' il cielo ne' i piedi
}
// INVITO: nessuno si volta solo perche' passi. Si gira verso di te chi vuoi fermare: gli stai vicino e lo guardi per un momento, oppure ci stai gia' parlando.
// Chi cammina o chiacchiera con un altro (f.impegno) bada a te solo se gli arrivi proprio accanto. Se ti allontani o guardi altrove torna alle sue cose.
const INVITO = { libero: 2.4, preso: 1.5, lascia: 0.7, dopo: 0.35, chi: { x: 0, z: 0, g: null },
  passo(g, f, d, dt) {
    if ((dialogo && dialogo.o && dialogo.o.g === g) || (VR.con && VR.con.g === g) || (parlante && parlante.g === g && tempoTot < parlante.fine)) { f.voglia = 1; return (f.invita = d < 7); }
    const max = (f.impegno || f.amp > 0.3 ? this.preso : this.libero) + (f.invita ? this.lascia : 0); if (d > max) { f.voglia = 0; return (f.invita = false); }
    const c = this.chi; c.x = g.position.x; c.z = g.position.z; c.g = g; f.voglia = Math.max(0, Math.min(1, (f.voglia || 0) + (guardo(c) ? dt : -dt * 0.5))); return (f.invita = f.invita ? f.voglia > 0 : f.voglia > this.dopo);
  } };
function stessoSpazio(o) { const r = stanzaIn(o.x, o.z); return r && stanzaOra && (r === stanzaOra || (r.fuori && chiaveGruppo(r.id) === chiaveGruppo(stanzaOra.id))); }
function scopri(id) { if (st.segreti.includes(id)) return; st.segreti.push(id); SUONI.effetto('segreto'); banner(SEGRETI[id][0]); punti(30, 'Passaggio segreto scoperto'); }
let azioneOra = null;

// ---------------- Meta e indicazioni ----------------
function meta() {
  const p = passoOra(); if (!p) return null;
  if (p.svela && !st.segreti.includes(p.svela)) return { x: -21, z: -20, vago: true };
  if (p.t === 'ladro') return ladroVivo() ? ladro : null; { const q = metaAvventura(p); if (q) return q; }
  if (p.t === 'accompagna') return { x: 59, z: -30, vago: true };
  if (p.t === 'usa') { const r = p.punti.filter(q => !st.compito.usati.includes(q)).map(q => PUNTI[q]).sort((a, b) => dista(a) - dista(b)); return r[0]; }
  if ((p.t === 'domanda' && p.chi.startsWith('ospite')) || p.t === 'accogli') return ospite;
  return posPasso(p);
}
// GUADAGNI: punti e monete appena presi o spesi compaiono per un attimo sotto il punteggio ("+40", "+20" con la moneta), poi si sommano al totale.
// Guarda solo i totali: qualsiasi cosa li cambi si vede da se'. Se c'e' una finestra aperta aspetta che si chiuda.
const MONETA = '<svg class="moneta" viewBox="0 0 24 24" role="img" aria-label="monete"><path fill="#f0c65c" stroke="#8a6414" stroke-width="1.6" d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"/><path fill="none" stroke="#8a6414" stroke-width="1.8" stroke-linecap="round" d="M17.5 12a5.500 5.500 0 1 1-11 0 5.500 5.500 0 0 1 11 0zM12 9.500v5"/></svg>';
const GUADAGNI = {
  s: null, v: { punti: 0, soldi: 0 }, vivi: {},
  passo(dt) {
    if (this.s !== st) { this.s = st; this.v = { punti: st.punti, soldi: st.soldi }; for (const k in this.vivi) this.vivi[k].e.remove(); this.vivi = {}; contiHud(); }
    if (modo !== 'gioco' || !$('velo').hidden) return;
    for (const k in this.v) {
      let c = this.vivi[k]; const d = st[k] - this.v[k]; if (!d && !c) continue;
      if (!c) { c = this.vivi[k] = { e: document.createElement('div'), t: 0, d: 0, da: 0 }; $('piu').append(c.e); }
      if (c.t < 1.5 ? c.d !== d : st[k] !== c.a) { c.d = d; c.a = st[k]; c.t = Math.min(c.t, 0.4); c.e.className = d < 0 ? 'meno' : ''; c.e.innerHTML = (k === 'soldi' ? MONETA : '') + `${d < 0 ? '−' : '+'}${Math.abs(d)}${k === 'punti' ? (Math.abs(d) === 1 ? ' punto' : ' punti') : ''}`; }
      if (c.t < 1.5) { c.t += dt; c.da = this.v[k]; continue; }
      c.t += dt; c.e.classList.add('sale'); const q = Math.min(1, (c.t - 1.5) / 0.6); this.v[k] = q < 1 ? Math.round(c.da + (c.a - c.da) * q) : c.a; contiHud(); if (q === 1) { c.e.remove(); delete this.vivi[k]; }
    }
    $('alto').classList.toggle('piu', $('piu').children.length > 0);
  },
  righe() { return Object.entries(this.vivi).map(([k, c]) => [`${c.d < 0 ? '−' : '+'}${Math.abs(c.d)} ${k === 'punti' ? 'punti' : 'monete'}`, c.d < 0 ? 'male' : 'bene']); } // nel visore
};
function contiHud() { // il riquadro in alto: grado, punti, monete
  const g = gradoDi(st.punti), su = GRADI[Math.min(8, g + 1)][1], giu = GRADI[g][1], n = GUADAGNI.s === st ? GUADAGNI.v.punti : st.punti, m = GUADAGNI.s === st ? GUADAGNI.v.soldi : st.soldi, abN = SARTO.prossimo(), abC = SARTO.PREZZI[abN], miei = Math.max(0, SARTO.miei() - (st.soldi - m)), manca = quotaCorona() - compitiFatti();
  $('gNome').textContent = GRADI[g][0]; $('gPunti').textContent = abN || st.re || prontoRe() || (st.punti >= GRADI[8][1] && manca < 1) ? `${n} punti` : st.punti >= GRADI[8][1] ? `${n}, ${manca === 1 ? 'manca 1 compito' : `mancano ${manca} compiti`}` : `${n} di ${su}`;
  $('gSoldi').textContent = abN ? `${Math.min(abC, miei)} di ${abC} per l'abito` : m; $('gBarra').style.width = (abN ? Math.min(100, miei / abC * 100) : st.re ? 100 : Math.min(100, Math.max(0, (n - giu) / (su - giu)) * 100)) + '%';
}
function hud() {
  contiHud(); const pronto = prontoRe();
  const p = passoOra(), off = offerte(), k = Object.keys(off);
  if (p) { const n = p.t === 'usa' && p.punti.length > 1 ? ` (${st.compito.usati.length} di ${p.punti.length})` : p.t === 'spesa' ? testoSpesa(p) : ''; $('mTesto').textContent = (p.testoBreve ? p.testoBreve : p.luogo && p.t === 'domanda' ? 'Resta alla fontana di Latona' : p.testo && p.t !== 'domanda' && p.t !== 'scelta' ? p.testo : p.t === 'segui' ? `Segui ${chiParla(p.chi)} senza farti vedere` : p.chi === 'nessuno' ? 'Decidi che cosa fare' : p.chi && PERSONE[p.chi] ? `Parla con ${PERSONE[p.chi].nome.split(',')[0]}` : p.t === 'domanda' ? "Accogli l'ospite al cancello d'onore" : '') + n; }
  else if (SARTO.pronto()) $('mTesto').textContent = `Fabrice, il sarto, ha il tuo abito da ${GRADI[SARTO.prossimo()][0]}`;
  else if (pronto) $('mTesto').textContent = off.re === INCORONAZIONE ? 'Il Re ti aspetta per la corona' : 'Il Re vuole metterti alla prova';
  else $('mTesto').textContent = k.length === 1 ? `${PERSONE[k[0]].nome.split(',')[0]} ti sta cercando` : `${k.length} persone ti stanno cercando`;
  if ($('mTesto').textContent !== testoVisto) { testoVisto = $('mTesto').textContent; allarga(); }
  $('tempo').hidden = !p || trovaCompito(st.compito.id).speciale;
  for (const id in GENTE) GENTE[id].punto.visible = (!p && (id === 'sarto' ? SARTO.pronto() : !!off[id])) || !!IMPREVISTI.di(id);
}
// 0 = c'e' tempo; sale fino a 1 quando sta per scadere. La musica segue questo valore.
const affanno = () => { const c = st.compito; if (!c || trovaCompito(c.id).speciale) return 0; const s = Math.max(30, c.totale * 0.25); return c.tempo < s ? Math.min(1, 1 - c.tempo / s + 0.01) : 0; };
function clima() { if (modo !== 'titolo' && stanzaOra) SUONI.dove(stanzaOra.id, tempoTot); const a = modo === 'titolo' ? 0 : affanno(), l = modo !== 'titolo' && ladroInFuga(); SUONI.ansia = Math.max(a, l ? 0.3 : 0); SUONI.clima = a || l ? 'fretta' : buio > 0.5 ? 'notte' : 'giorno'; }
let tHud = 0, testoVisto = '', tLarga = 0; // la striscia del compito si riduce da sola a freccia, metri e tempo
function allarga() { tLarga = 6; $('missione').classList.remove('stretta'); }
function guida(dt) {
  tHud -= dt; if (tHud > 0) return; tHud = 0.15; allarme(); if (tLarga > 0) tLarga -= 0.15;
  let m = meta();
  if (!m && !st.compito) { let b = Infinity; for (const k in SARTO.pronto() ? { sarto: 1 } : !st.conta ? { bontemps: 1 } : prontoRe() ? { re: 1 } : offerte()) { const r = percorso(G.x, G.z, PERSONE[k].x, PERSONE[k].z, new Set(st.segreti)); if (r && r.dist < b) { b = r.dist; m = Object.assign({ persona: PERSONE[k].nome }, PERSONE[k]); } } }
  faro.visible = false; $('freccia').style.visibility = m ? 'visible' : 'hidden';
  if (st.compito) { const q = corsaPane && corsaPane.t !== null ? corsaPane : null, t = st.compito.tempo; $('tempo').textContent = q ? `${Math.max(0, Math.ceil(q.t))} s` : tempoTesto(t); $('tempo').className = q || affanno() > 0 ? 'tardi' : ''; }
  if (tLarga <= 0 && m) $('missione').classList.add('stretta'); if (!m) { $('mChi').textContent = $('mDist').textContent = ''; $('missione').classList.remove('stretta'); return; }
  const r = percorso(G.x, G.z, m.x, m.z, new Set(st.segreti)); if (!r) return;
  let q = r.punti[0]; if (r.punti.length > 1 && dista(q) < 1.6) q = r.punti[1];
  const a = Math.atan2(-(q.x - G.x), -(q.z - G.z)); $('freccia').style.transform = `rotate(${-(a - G.yaw)}rad)`;
  $('mChi').textContent = m.persona ? m.persona.split(',')[0] + ', ' : ''; $('mDist').textContent = m.vago ? 'cerca qui' : Math.round(r.dist) + ' m';
  if (!m.vago && !(st.compito && passoOra().luogo && dista(m) < 5) && !(m.nome && PERSONE[Object.keys(PERSONE).find(k => PERSONE[k].x === m.x)] && dista(m) < 4)) { const w = stanzaIn(q.x, q.z); if (w) { faro.visible = true; faro.position.set(q.x, altezza(w, q.x, q.z), q.z); } }
}
function orologio(dt) {
  st.secondi += dt; const c = st.compito; if (!c || trovaCompito(c.id).speciale || ladroInFuga() || (ladro && ladro.missione)) return; /* mentre insegui un ladro il tempo del compito aspetta */ c.tempo -= dt * (VR.attiva ? VR_TEMPO : 1);
  if (c.tempo <= 0) scaduto();
}

// ---------------- Scena ----------------
function posa(o, dt, cammina) {
  if (o.x !== o.qx || o.z !== o.qz) { o.qx = o.x; o.qz = o.z; o.qr = stanzaIn(o.x, o.z); o.qy = o.qr ? altezza(o.qr, o.x, o.z) : 0; } const r = o.qr; o.t = // chi sta fermo resta nella sua stanza: si ricalcola solo se si muove
    (o.t || Math.random() * 6) + dt * (cammina ? 9 : 1.6);
  // il corpo segue la sua strada con dolcezza: parte, rallenta, si ferma e si volta senza strappi (se salta altrove, ci va subito)
  const M = o.passoMorbido || (o.passoMorbido = { x: o.x, z: o.z, r: 0, v: {} }), lon = Math.hypot(o.x - M.x, o.z - M.z); if (lon > 1.2 || !o.g.visible) { M.x = o.x; M.z = o.z; M.v = {}; } else { const w = 9 + 6 * Math.hypot(M.v.x || 0, M.v.z || 0); molla(M, M.v, 'x', o.x, w, dt); molla(M, M.v, 'z', o.z, w, dt); }
  o.g.position.set(M.x, o.qy, M.z);
  let d = o.ry - o.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); M.r = o.g.rotation.y; molla(M, M.v, 'r', M.r + d, 6.5, dt); o.g.rotation.y = M.r; o.g.visible = !r || gruppoVisibile(r); o.g.userData.fig.siede = !!o.siede; animaFigura(o.g, dt, o.chino || 0); void cammina;
}
const gruppoVisibile = r => { const g = GRUPPI[chiaveGruppo(r.id)]; return g && g.visible; };
// QUIETE: durante un'animazione da vicino (carezza, pasto, strumento) il gioco lavora solo per quella. Si fermano i lavori preparati in anticipo e tutto cio' che non e' nello sguardo;
// chi si vede continua a muoversi, altrimenti sembrerebbe una statua. Per un'animazione nuova basta aggiungere qui il suo motivo.
const QUIETE = {
  si: false, x: 0, z: 0, motivi: [() => EVO.coccole() || (EVO.E.stato === 'vieni' && EVO.E.coccola), () => PASTO.attivo, () => modo === 'musica', () => STRIGLIA.attiva],
  passo() { this.si = (modo === 'gioco' || modo === 'musica' || modo === 'striglia') && this.motivi.some(f => f()) && !affanno() && !ladroInFuga(); this.x = -Math.sin(G.yaw); this.z = -Math.cos(G.yaw); if (VR.attiva) { const v = VR.attiva.sguardo || 0, a = VR.corredo.carro.rotation.y + v; this.x = -Math.sin(a); this.z = -Math.cos(a); } },
  ferma(x, z) { if (!this.si) return false; const dx = x - G.x, dz = z - G.z, d = Math.hypot(dx, dz); return d > 3 && (dx * this.x + dz * this.z) / d < 0.1; } // fuori dallo sguardo
};
function muoviGente(dt) {
  QUIETE.passo();
  figureNuove = 0; passoBella(); COMPARSE.passo(dt); if (PRIGIONE.chiusa() && !(G.z > 65.6 && G.x > 211.5 && G.x < 226.5)) [G.x, G.z] = PRIGIONE.dentro; // chi riapre la partita da un altro posto
  for (const id in GENTE) { const n = GENTE[id], d = dista(n); if (attore && attore.suo && attore.g === n.g || QUIETE.ferma(n.x, n.z)) continue; n.siede = SERVITU.posto(id, n); n.ry = n.siede ? n.siede.ry : n.g.userData.fig.invita ? Math.atan2(G.x - n.x, G.z - n.z) : n.dati.ry; posa(n, dt, false); SERVITU.anima(id, n); if (n.punto.visible) n.punto.position.y = 2.35 + Math.sin(tempoTot * 3) * 0.06; }
  for (const p of passanti) { if (QUIETE.ferma(p.x, p.z)) continue;
    if (ballo && stanzaIn(p.x, p.z) === STANZE.galleria) { p.g.visible = false; continue; }
    if (p.g.visible && dista(p) > 62 || (p.qr && !gruppoVisibile(p.qr))) { if (p.con) PASSEGGIO.lascia(p); posa(p, dt, false); continue; } // lontano o in una stanza chiusa: aspetta li'
    posa(p, dt, PASSEGGIO.passo(p, dt)); SEDUTI.corpo(p);
  }
}
const CON_VISTA = new Set(Object.keys(FINESTRE));
function porteEVista(dt) {
  for (const p of PORTE) {
    if (p.aperto) continue; const noto = (!p.seg || st.segreti.includes(p.seg)) && !(p.b === 'prigione' && PRIGIONE.chiusa()), d = Math.hypot(p.x - G.x, p.z - G.z), qui = stanzaOra && (stanzaOra.id === p.a || stanzaOra.id === p.b), ap = CARROZZA.apre(p) || noto && qui && (d < (EVO.trattiene(p) || 2.6 + p.w / 2) || (!p.seg && (girovaghi().some(o => Math.hypot(p.x - o.x, p.z - o.z) < 1.8) || EVO.E.stato === 'caccia' && Math.hypot(p.x - EVO.E.x, p.z - EVO.E.z) < 1.8)));
    if (ap && p.apertura === 0) { const v = p.asse === 'x' ? Math.sign(G.x - p.x) : Math.sign(p.z - G.z); p.verso = (p.asse === 'x' ? -v : v) >= 0 ? -1 : 1; if (p.asse === 'x') p.verso = G.x < p.x ? 1 : -1; else p.verso = G.z < p.z ? 1 : -1; SUONI.effetto('porta'); }
    const t = ap ? 1 : 0; if (p.apertura !== t) muoviPorta(p, Math.abs(p.apertura - t) < dt * 2.6 ? t : p.apertura + Math.sign(t - p.apertura) * dt * 2.6);
  }
  const vis = new Set(); if (!stanzaOra) return; const coda = [[stanzaOra.id, 0]]; vis.add(chiaveGruppo(stanzaOra.id));
  while (coda.length) { const [id, k] = coda.shift(); if (CON_VISTA.has(id)) { vis.add(FINESTRE[id].e ? 'corti' : 'giardini'); if (FINESTRE[id].e) vis.add('balcone'); } if (id === 'balcone') vis.add('corti'); if (k > 3) continue; for (const p of STANZE[id].porte) if (p.apertura > 0) { const o = altraStanza(p, id); if (!vis.has(chiaveGruppo(o)) || (STANZE[o].fuori && k === 0)) { vis.add(chiaveGruppo(o)); coda.push([o, k + 1]); } } if (STANZE[id].fuori && k === 0) for (const r of ESTERNE) if (chiaveGruppo(r.id) === chiaveGruppo(id)) for (const p of r.porte) if (p.apertura > 0) vis.add(chiaveGruppo(altraStanza(p, r.id))); }
  for (const k in GRUPPI) GRUPPI[k].matrixWorldAutoUpdate = GRUPPI[k].visible = vis.has(k); // le stanze nascoste non si ricalcolano
  PIAZZA.passo(vis); BALCONE.passo(); for (const p of PORTE) if (p.gruppo) p.gruppo.matrixWorldAutoUpdate = p.gruppo.visible = (vis.has(chiaveGruppo(p.a)) || vis.has(chiaveGruppo(p.b))) && !(p.seg === 'pG' && stanzaOra.id === 'viale'); // dalla strada la porta segreta non si vede
}
let ESTERNE = [], tempoTot = 0;
function luci(dt) {
  const r = stanzaOra; if (!r) return; const f = r.fuori ? 1 : 0; luci.f = luci.f === undefined ? f : luci.f + (f - luci.f) * Math.min(1, dt * 3);
  const k = luci.f, seg = r.segreta ? 1 : 0; luci.s = (luci.s || 0) + (seg - (luci.s || 0)) * Math.min(1, dt * 4);
  luci.emi.intensity = (1.75 + k * 0.45) * (1 - luci.s * 0.74); sole.intensity = 0.75 + k * 1.85 - luci.s * 0.62; lampada.intensity = (1 - k) * (r.segreta ? 11 : 34);
  if (!r.fuori && !SERVITU.luce(r)) { const lx = Math.max(r.x0 + 1.5, Math.min(r.x1 - 1.5, (r.x0 + r.x1) / 2)), lz = r.id === 'galleria' ? Math.max(-26, Math.min(26, G.z)) : (r.z0 + r.z1) / 2; const h = r.segreta ? altezza(r, G.x, G.z) : r.rampa ? 4 : r.y; lampada.position.lerp(V(r.segreta ? G.x : lx, h + (r.h < 5.5 ? 2.7 : Math.min(r.h - 1.2, 4.6)), r.segreta ? G.z : lz), Math.min(1, dt * 6)); }
}
function acque() { FONTANE.passo(getti); if (GRUPPI.giardini.visible) { TRAMA.acqua.offset.x = tempoTot * 0.02 % 1; TRAMA.acqua.offset.y = Math.sin(tempoTot * 0.4) * 0.03; } }
function creaGetti() { getti = FONTANE.crea(); scena.add(getti); }
function aggiornaStelle() { for (const d of DETTAGLI) { const s = stelle[d.id], visto = st.dettagli.includes(d.id); s.material = d.video ? (visto ? MAT.stellaVideoVista : MAT.stellaVideo) : visto ? MAT.stellaVista : MAT.stella; } }
const CATEGORIE = [[/pane|brioche/, 'pane'], [/fagiano|zuppa|torta/, 'vassoio'], [/vino|aceto|olio/, 'bottiglia'], [/candele/, 'candele'], [/fieno|avena|paglia/, 'fieno'], [/secchio/, 'secchio'], [/legna|carbone/, 'legna'], [/farina|crusca|gesso/, 'sacco'], [/arance|limoni|fichi/, 'frutta'], [/gelsomini|tuberose|tulipani/, 'fiori'], [/lettera|mappa|ventaglio|biglietto/, 'lettera'], [/mantello|parrucca|abito|livrea|lenzuola|coperte|tovaglie|grembiule/, 'stoffa'], [/timo|salvia|prezzemolo/, 'fiori'], [/sapone|sacchetto|cenere|amido|lievito|sidro|birra/, 'secchio'], [/formaggio|uova|miele|cesto/, 'frutta'], [/violino|flauto|tiorba/, 'violino'], [/spazzola|scopa/, 'spazzola']];
// come si tiene ogni cosa: [mano (1 sinistra, -1 destra), dita, dove, verso delle dita, verso del palmo o dell'asta, presa]
const sotto = (x, y, z = 0.03) => [1, -1].map(s => [s, [0.35, 0.45], [-s * x, y, z], [s * 0.75, 0, -0.65], [0, 1, 0], 'palmo']);
const PRESE = { spazzola: sotto(0.1, -0.03), vassoio: sotto(0.195, -0.024), pane: sotto(0.195, -0.024), frutta: sotto(0.12, -0.035), sacco: sotto(0.15, -0.075), stoffa: sotto(0.185, -0.052), legna: sotto(0.205, -0.055), fieno: sotto(0.13, -0.05),
  lettera: [1, -1].map(s => [s, [0.25, 0.3], [-s * 0.114, -0.01, 0.002], [s * 0.45, 0.74, -0.5], [0, 0.56, 0.83], 'palmo']),
  bottiglia: [[-1, [1.05, 1.1], [0, 0.03, 0], [-0.3, 0.1, -1], [0, 1, 0], 0.055], [1, [0.35, 0.45], [-0.02, -0.042, 0.03], [0.75, 0, -0.65], [0, 1, 0], 'palmo']],
  candele: [[-1, [1.45, 1.5], [0, 0.0, 0], [-0.3, 0.1, -1], [0, 1, 0], 0.033]], fiori: [[-1, [1.6, 1.7], [0, -0.055, 0], [-0.3, 0.1, -1], [0, 1, 0], 0.024]],
  secchio: [[-1, [1.8, 1.85], [0, 0.218, 0], [-1, 0.22, -0.1], [0, 0, 1], 0.013]], violino: [[-1, [1.7, 1.75], [0.215, 0.045, 0], [0, 0.1, -1], [1, 0, 0], 0.013], [1, [0.35, 0.45], [-0.09, 0.0, 0.03], [0.75, 0, -0.65], [0, 1, 0], 'palmo']] };
function manoCheTiene(s, dita, dove, verso, asse, presa, braccio) { // 'palmo': la cosa poggia sul palmo; un numero: raggio dell'asta stretta nel pugno
  const q = tuaMano(s, dita, braccio), y = new THREE.Vector3(...verso).normalize().negate(), k = new THREE.Vector3(...asse).normalize(), x = new THREE.Vector3(), z = new THREE.Vector3(), P = new THREE.Vector3(...dove), M = new THREE.Matrix4();
  if (presa === 'palmo') { x.copy(k).addScaledVector(y, -k.dot(y)).normalize().multiplyScalar(-s); z.crossVectors(x, y); } else { z.copy(k).addScaledVector(y, -k.dot(y)).normalize(); x.crossVectors(y, z); }
  M.makeBasis(x, y, z); q.quaternion.setFromRotationMatrix(M); q.position.copy(P).sub((presa === 'palmo' ? new THREE.Vector3(-s * 0.0145, -0.075, 0) : new THREE.Vector3(-s * (0.016 + presa), presa > 0.04 ? -0.07 : -0.092, 0)).applyMatrix4(M)); return q;
}
function aggiornaMano() {
  if (mano) { mano.parent.remove(mano); mano.traverse(o => { if (o.geometry) o.geometry.dispose(); }); mano = null; } const z = st.compito && st.compito.zaino; if (!z) return;
  const c = (CATEGORIE.find(q => q[0].test(z)) || [0, 'lettera'])[1], vera = oggettoInMano(c, z), L = new Lotto(), t = (g, col, p, s, r) => L.add('tinta', g, col, p, s, r), vass = () => { L.add('oro', 'cil', 0xe2e6ea, [0, 0, 0], [0.24, 0.015, 0.18]); L.add('oro', 'toro', OROC, [0, 0.01, 0], [0.24, 0.25, 0.18]); };
  if (!vera) ({
    spazzola() { t('box', 0x8a5228, [0, 0.02, 0], [0.17, 0.022, 0.075]); t('box', 0x3a2a1c, [0, -0.005, 0], [0.155, 0.03, 0.066]); },
    pane() { vass(); const k = /bianco/.test(z) ? 0xe2b566 : /segale/.test(z) ? 0x7a4a22 : 0xd8923a; for (const x of [-0.08, 0.07]) t('sfera', k, [x, 0.06, 0], [0.1, 0.055, 0.075]); },
    vassoio() { vass(); if (/fagiano/.test(z)) { t('sfera', 0xa8622c, [0, 0.07, 0], [0.13, 0.075, 0.09]); t('asta', 0xa8622c, [-0.12, 0.1, 0.03], [0.018, 0.1, 0.018], [0, 0, 1]); } else if (/zuppa/.test(z)) { t('vaso', 0xf3efe4, [0, 0.01, 0], [0.24, 0.15, 0.24]); t('disco', 0x7da843, [0, 0.15, 0], [0.08, 1, 0.08]); } else { t('cil', 0xd8a04c, [0, 0.04, 0], [0.14, 0.06, 0.13]); t('disco', 0xc4622a, [0, 0.075, 0], [0.12, 1, 0.11]); } },
    bottiglia() { t('cil', /Champagne/.test(z) ? 0x3f6b3a : 0x5a1a20, [0, 0.06, 0], [0.055, 0.2, 0.055]); t('asta', 0x2f3a2c, [0, 0.21, 0], [0.02, 0.12, 0.02]); t('box', 0xf6eed8, [0, 0.06, 0.055], [0.07, 0.08, 0.005]); }, candele() { for (let i = 0; i < 7; i++) t('asta', 0xfff3d8, i < 6 ? [Math.cos(i * 1.047) * 0.0225, 0.07 + i % 3 * 0.008, Math.sin(i * 1.047) * 0.0225] : [0, 0.085, 0], [0.0112, 0.3, 0.0112]); t('cil', 0xb3202f, [0, 0.1, 0], [0.036, 0.022, 0.036]); },
    fieno() { for (let i = 0; i < 16; i++) t('asta', i % 2 ? 0xe2c35c : 0xb99a3c, [rnd(-0.1, 0.1), rnd(0, 0.1), rnd(-0.06, 0.06)], [0.012, 0.42, 0.012], [rnd(-0.5, 0.5), 0, 1.57 + rnd(-0.6, 0.6)]); }, secchio() { t('tronco', 0x8a5a2e, [0, 0, 0], [0.13, 0.2, 0.13], [S, 0, 0]); t('disco', 0x6fb0c8, [0, 0.085, 0], [0.12, 1, 0.12]); L.add('oro', 'toro', 0x55565a, [0, 0.1, 0], [0.12, 0.13, 0.125], [0, 0, 1.57]); },
    legna() { const k = /verde/.test(z) ? 0x7a8a4a : /carbone/.test(z) ? 0x25221f : 0x8a5a2e; for (const [x, y] of [[-0.06, 0], [0.06, 0], [0, 0.09]]) t('asta', k, [0, y, x], [0.05, 0.42, 0.05], [0, 0, 1.57]); }, frutta() { t('vaso', 0xc9a26a, [0, -0.06, 0], [0.36, 0.14, 0.32]); const k = /arance/.test(z) ? 0xf0861c : /limoni/.test(z) ? 0xf0d23c : 0x5a3a5c; for (let i = 0; i < 7; i++) t('palla', k, [Math.cos(i) * 0.08 * (i < 6), 0.09 + (i > 5) * 0.05, Math.sin(i) * 0.07 * (i < 6)], [0.045, 0.045, 0.045]); },
    fiori() { const k = /tulipani/.test(z) ? 0xd43d51 : /tuberose/.test(z) ? 0xf7d9dc : 0xffffff; for (let i = 0; i < 9; i++) { const x = Math.cos(i * 2.4) * 0.08, y = Math.sin(i * 2.4) * 0.05; t('asta', 0x4a7a38, [x / 2, 0, y / 2], [0.006, 0.26, 0.006], [y * 3, 0, -x * 3]); t('palla', k, [x, 0.15, y], [0.034, 0.03, 0.034]); } }, lettera() { t('box', 0xf6eed8, [0, 0.04, 0], [0.24, 0.16, 0.008], [-0.6, 0, 0.1]); t('cil', /rosso/.test(z) ? 0xb3202f : /blu/.test(z) ? 0x23408f : 0x1c1a1a, [0, 0.045, 0.012], [0.025, 0.01, 0.025], [0.97, 0, 0]); },
    stoffa() { t('box', /lana/.test(z) ? 0x7a5a3a : /parrucca/.test(z) ? 0x4a2c18 : 0x23408f, [0, 0, 0], [0.36, 0.09, 0.2]); t('box', /ermellino/.test(z) ? 0xf8f5ec : 0x5a4028, [0, 0.055, 0.02], [0.37, 0.035, 0.17]); }, violino() { t('sfera', 0x8a4a1e, [-0.07, 0.03, 0], [0.1, 0.03, 0.075]); t('sfera', 0x8a4a1e, [0.05, 0.03, 0], [0.08, 0.03, 0.06]); t('box', 0x2a1a10, [0.2, 0.045, 0], [0.2, 0.018, 0.022]); }
    , sacco() { t('sfera', 0xd8c49a, [0, 0.02, 0], [0.17, 0.16, 0.13]); t('cono', 0xc9b284, [0, 0.19, 0], [0.07, 0.1, 0.06], [S, 0, 0]); t('disco', /gesso|crusca/.test(z) ? 0xe6e2d6 : 0xffffff, [0, 0.19, 0], [0.07, 1, 0.06]); }
  })[c]();
  mano = vera || L.gruppo(); if (!VR.attiva) for (const [s, ...m] of (PRESE[c] || PRESE.vassoio)) mano.add(manoCheTiene(s, ...m)); mano.position.set(0, -0.4, -0.72); mano.scale.setScalar(0.8); mano.children.forEach(m => (m.renderOrder = 5)); (VR.attiva ? VR.corredo.corpo : camera).add(mano);
}
function stellaTex(col, video) { return tela(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 30); q.addColorStop(0, col); q.addColorStop(1, 'rgba(255,220,120,0)'); g.globalAlpha = 0.6; g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.globalAlpha = 1; g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 26; g.lineTo(32 + Math.sin(a) * r, 32 - Math.cos(a) * r); } g.fill(); g.strokeStyle = 'rgba(90,50,0,.7)'; g.lineWidth = 1.5; g.stroke(); if (video) { g.fillStyle = '#b3202f'; g.beginPath(); g.arc(32, 32, 17, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(27, 23); g.lineTo(42, 32); g.lineTo(27, 41); g.fill(); } }, { fermo: true }); }

let respirato = 0; const respiro = () => (performance.now() - respirato < 60 ? null : new Promise(r => setTimeout(() => { respirato = performance.now(); r(); }, 0))); // si ferma solo quando serve a muovere la barra
async function costruisci() {
  const st0 = $('stato'), barra = $('barra').firstElementChild, tot = NOMI_TRAME.length + Object.keys(STANZE).length + 7 + (GRAFICA.bella ? 2 : 0) + (GRAFICA.bella ? saleDaFare().length : 0); let n = 0; const passo = async t => { n++; barra.style.width = Math.round(n / tot * 100) + '%'; if (t) st0.textContent = t; if (n % 2 === 0) await respiro(); };
  OPERAI.assumi(GRAFICA.bella ? Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1)) : 1);
  { await PROGRAMMI.carica(); const o = { alpha: true, depth: true, antialias: true, stencil: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }, gl = $('scena').getContext('webgl2', o); if (gl) PROGRAMMI.monta(gl, GRAFICA.bella); }
  rend = new THREE.WebGLRenderer({ canvas: $('scena'), antialias: true, stencil: true, powerPreference: 'high-performance' }); rend.debug.checkShaderErrors = !!PROGRAMMI.visti; scena = new THREE.Scene(); scena.matrixAutoUpdate = false; /* sta ferma nell'origine: cosi' non obbliga a ricalcolare le stanze e le persone nascoste (matrixWorldAutoUpdate) */ camera = new THREE.PerspectiveCamera(70, 1, 0.08, 700); camera.rotation.order = 'YXZ'; scena.add(camera); scena.fog = new THREE.Fog(0xe4e6dc, 90, 460); adatta();
  for (const k of NOMI_TRAME) { TRAMA[k] = RICETTE[k](); await passo('Dipingo soffitti e pareti'); }
  if (GRAFICA.bella) await OPERAI.anticipa(passo);
  preparaPrimitive(); preparaMateriali(); MAT.ombra = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.28, depthWrite: false }); MAT.stella = new THREE.SpriteMaterial({ map: stellaTex('#ffe89a'), depthWrite: false }); MAT.stellaVista = new THREE.SpriteMaterial({ map: stellaTex('#d8e0ff'), depthWrite: false, opacity: 0.45 }); MAT.stellaVideo = new THREE.SpriteMaterial({ map: stellaTex('#ffe89a', true), depthWrite: false }); MAT.stellaVideoVista = new THREE.SpriteMaterial({ map: stellaTex('#d8e0ff', true), depthWrite: false, opacity: 0.6 });
  luci.emi = new THREE.HemisphereLight(0xfff6e4, 0xb79c74, 1.9); sole = new THREE.DirectionalLight(0xfff0cc, 1.8); sole.position.set(-40, 70, 55); lampada = new THREE.PointLight(0xffc987, 34, 26, 1.6); scena.add(luci.emi, sole, lampada);
  cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 28, 16), new THREE.MeshBasicMaterial({ map: TRAMA.cielo, side: THREE.BackSide, fog: false, depthWrite: false })); cielo.renderOrder = -1; scena.add(cielo);
  ESTERNE = Object.values(STANZE).filter(r => r.fuori);
  for (const id in STANZE) { const r = STANZE[id]; if (!r.fuori) { const L = new Lotto(); interno(L, r); if (ARREDI[id]) ARREDI[id](L, r); GRUPPI[id] = L.gruppo(); scena.add(GRUPPI[id]); } await passo('Arredo i saloni'); }
  { const C = new Lotto(), D = new Lotto(); esterni(C, D); GRUPPI.corti = C.gruppo(); GRUPPI.corti.add(PIAZZA.monta(C)); GRUPPI.giardini = D.gruppo(); scena.add(GRUPPI.corti, GRUPPI.giardini); costruisciBorgo(); PALI.disegna(); BALCONE.semplice(); } await passo('Pianto i giardini');
  for (const p of PORTE) scena.add(costruisciPorta(p)); await passo('Monto le porte');
  const punto = new Lotto(); punto.add('luce', 'cono', 0xffc93c, [0, 0.24, 0], [0.075, 0.36, 0.075], [S, 0, 0]); punto.add('luce', 'palla', 0xffc93c, [0, -0.05, 0], [0.06, 0.06, 0.06]); const modello = punto.gruppo();
  for (const id in PERSONE) { const d = PERSONE[id], g = persona(d.asp); g.rotation.y = d.ry; const q = modello.clone(); q.position.y = 2.35; g.add(q); scena.add(g); GENTE[id] = { g, dati: d, x: d.x, z: d.z, ry: d.ry, punto: q }; } await passo('Vesto i cortigiani');
  for (const p of PASSANTI) { const g = persona(p.asp.donna && !p.asp.cuffia && Math.random() < 0.6 ? { ...p.asp, guanti: GUANTI[Math.floor(Math.random() * 4)] } : p.asp); /* a passeggio le nobili a volte portano i guanti */ scena.add(g); const m = [p.a[0] + (p.b[0] - p.a[0]) * 0.4, p.a[1] + (p.b[1] - p.a[1]) * 0.4], [x, z] = puoStare(...m, 0.45) ? m : p.a; passanti.push({ g, a: p.a, b: p.b, x, z, ry: 0, verso: false, tappe: [], via: [], pausa: Math.random() * 6, piano: (p.asp.bastone ? 0.42 : p.asp.donna ? 0.54 : 0.62) * (0.92 + 0.16 * Math.random()), raggio: p.asp.donna ? 0.5 : 0.38 }); }
  for (const d of DETTAGLI) { const s = new THREE.Sprite(d.video ? MAT.stellaVideo : MAT.stella); s.position.set(d.x, d.y, d.z); s.scale.setScalar(0.5); scena.add(s); stelle[d.id] = s; } creaGetti(); creaGuardie();
  faro = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 2.6, 18, 1, true), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, map: tela(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,214,90,0)'); q.addColorStop(1, 'rgba(255,214,90,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }, { fermo: true }) })); faro.geometry.translate(0, 1.3, 0); scena.add(faro);
  await passo('Lucido gli specchi');
  { const g = new THREE.Group(); scena.remove(GRUPPI.galleria); g.add(GRUPPI.galleria); GRUPPI.galleria = g; scena.add(g); }
  riflessi(); await passo('Accendo le candele'); trovaSpecchi(); await OPERAI.attendi(); impostaGrafica(GRAFICA.ora); if (GRAFICA.bella) for (const id of saleDaFare()) { costruisciSala(id); await passo('Lucido marmi e dorature'); } $('scena').addEventListener('webglcontextrestored', () => setTimeout(() => { riflessi(); ripristinaFuori(); if (BE.gruppo) { fotografaGalleria(); rifotografa(); } mostraFuori(GRAFICA.bella); }, 50));
  await passo(); barra.style.width = '100%'; OPERAI.riposa();
}
// un'unica fotografia a 360 gradi della Galleria fa da riflesso per specchi e dorature
function riflessi() {
  const viste = Object.keys(GRUPPI).filter(k => GRUPPI[k].visible); for (const k in GRUPPI) GRUPPI[k].visible = k === 'galleria' || k === 'giardini'; faro.visible = getti.visible = false; const cubo = fotoCubo([-21.6, 5.2, 0], 512, {}, 0.3, 1500);
  MAT.oro.envMap = cubo.texture; MAT.oro.needsUpdate = true; MAT.specchio.envMap = cubo.texture; MAT.specchio.needsUpdate = true; for (const k in GRUPPI) GRUPPI[k].visible = viste.includes(k); SERVITU.fotoPiazza();
}
const QUALITA = Math.min(window.devicePixelRatio || 1, 1.75); let qualita = QUALITA, risalite = 0;
function adatta() { if (VR.attiva) return; const w = innerWidth, h = innerHeight; rend.setPixelRatio(qualita); rend.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 76 : 60; camera.updateProjectionMatrix(); }

// ---------------- Ciclo ----------------
let ultimo = 0, media = 16, contaF = 0, tSalva = 0, lavoro = 5, provaQ = null; // lavoro: quanto ci mette il processore per immagine; provaQ: com'era prima di abbassare la nitidezza
function passoGioco(dt) {
  CARROZZA.passo(dt);
  const v = VR.attiva ? VR.attiva.v : muovi(dt); const r = stanzaIn(G.x, G.z) || stanzaOra;
  if (r !== stanzaOra) { if (!stanzaOra || stanzaOra.nome !== r.nome) banner(r.nome); stanzaOra = r; if (!st.stanze.includes(r.id)) { const nuovo = !st.stanze.some(q => STANZE[q] && STANZE[q].nome === r.nome); st.stanze.push(r.id); if (!r.segreta && nuovo) punti(3, 'Nuovo luogo visitato'); } }
  if (v) { passoSuono += dt * v; } G.passo = (G.passo || 0) + dt * v * 9.5; G.ampiezza = (G.ampiezza || 0) + (v - (G.ampiezza || 0)) * Math.min(1, dt * 8);
  orologio(dt); muoviOspite(dt); passoCorte(VR.attiva ? dt * 0.85 : dt); if (modo === 'gioco') finestreDaSole(dt); if (modo === 'gioco') guida(dt); tSalva += dt; if (tSalva > 8) { tSalva = 0; salva(); }
  const a = modo === 'gioco' ? azioni()[0] : null; azioneOra = a || null; const b = $('azione'), cane = !!a && a.testo === 'Evo' && !VR.attiva; b.hidden = !a || cane || EVO.scelta(); const bE = $('bEvo'), siE = modo === 'gioco' && EVO.pronto(); if (bE.hidden === siE) bE.hidden = !siE; if (a && b.textContent !== a.testo) b.textContent = a.testo;
}
// stelle, mulino e raggio di luce che indica la strada
function vita(dt) {
  for (const d of DETTAGLI) { const s = stelle[d.id], r = stanzaIn(d.x, d.z), di = dista(d); s.visible = modo !== 'titolo' && modo !== 'striglia' && modo !== 'musica' && modo !== 'ballo' && di < 45 && gruppoVisibile(r); s.scale.setScalar(liscia(45, 38, di) * Math.max(0.36, di * 0.032) * (1 + Math.sin(tempoTot * 3 + d.x) * 0.1)); }
  if (pale && GRUPPI.borgo.visible) pale.rotation.x -= dt * 0.55;
  if (faro.visible) { faro.visible = modo !== 'titolo'; faro.material.opacity = 0.38 + Math.sin(tempoTot * 4) * 0.12; }
}
function fotogramma(dt) {
  tempoTot += dt;
  if (modo === 'gioco') passoGioco(dt); else if (modo === 'ballo') passoBallo(dt); else if (modo === 'musica') passoMusica(dt); else if (modo === 'striglia') STRIGLIA.passo(dt);
  if (modo === 'titolo') { const t = tempoTot * 0.05; stanzaOra = STANZE.galleria; G.x = -21; G.z = 22 - (Math.sin(t - 1.57) * 0.5 + 0.5) * 34; G.yaw = Math.sin(t * 1.7) * 0.35; G.pitch = 0.06; }
  seguiDialogo(dt); GUADAGNI.passo(dt); LIVELLI.passo(dt); porteEVista(dt); luci(dt); notte(dt); PRIGIONE.tetra(dt); muoviGente(dt); acque(dt); SELLA.passo(dt); CARROZZA.mostra(dt);
  const y = altezza(stanzaOra, G.x, G.z); G.y = G.y === undefined || Math.abs(G.y - y) > 1.2 ? y : G.y + (y - G.y) * Math.min(1, dt * 12);
  const av = EVO.avanti || 0; camera.position.set(G.x - Math.sin(G.yaw) * av, G.y + ALTEZZA_OCCHI + MONTA.alza + MONTA.onda() - (ballo ? ballo.giu || 0 : musica ? musica.seduto || 0 : PASTO.giu + EVO.giu) + Math.sin(G.passo || 0) * 0.028 * (G.ampiezza || 0), G.z - Math.cos(G.yaw) * av); camera.rotation.set(G.pitch, G.yaw, 0); cielo.position.copy(camera.position);
  if (mano) mano.position.z = camera.aspect < 1 ? -0.95 : -0.72, mano.position.y = (camera.aspect < 1 ? -0.6 : -0.36) + Math.sin((G.passo || 0) * 0.5) * 0.012 * (G.ampiezza || 0);
  vita(dt); passoIo(dt); SERVITU.passo(); ANIMALI.passo(dt); EVO.inquadra(dt); SARTO.passo(dt); STRIGLIA.dopo(dt); SELLA.dopo(dt);
  disegnaScena();
}
function ciclo(t) {
  requestAnimationFrame(ciclo); const ms = Math.min(100, t - ultimo); ultimo = t; if (document.hidden || VR.attiva) return;
  const t0 = performance.now(); fotogramma(ms / 1000); clima(); SUONI.aggiorna(); lavoro += (Math.min(50, performance.now() - t0) - lavoro) * 0.02;
  // se la scheda grafica fatica si abbassa la nitidezza, un gradino piccolo alla volta. Se a faticare e' il processore non servirebbe; e se dopo due gradini non va meglio si torna nitidi
  if (QUIETE.si) { contaF = Math.min(contaF, 60); return; } CALO.passo(ms / 1000); // cambiare nitidezza ferma l'immagine: mai durante un'animazione da vicino
  media += (Math.min(ms, 50) - media) * 0.02; if (++contaF > 110 && media > 23 && qualita > 0.8 && lavoro < media * 0.7 && !(provaQ && provaQ.inutile)) { provaQ = provaQ || { q: qualita, m: media, n: 0 }; if (provaQ.n === 2 && media > provaQ.m * 0.93) { qualita = provaQ.q; provaQ.inutile = true; } else { if (provaQ.n === 2) provaQ = { q: qualita, m: media, n: 0 }; provaQ.n++; qualita = Math.max(0.75, qualita - 0.15); } contaF = 0; media = 20; adatta(); }
  else if (GRAFICA.bella && (GRAFICA.ora === 'bella' ? contaF > 200 && media > 28 : contaF > 400 && media > 36)) { contaF = 0; media = 20; troppoLento(); }
  else if (contaF > 600 && media < 19 && risalite < 3 && qualita < tetto()) { risalite++; qualita = Math.min(tetto(), qualita + 0.15); contaF = 0; provaQ = null; adatta(); }
}

// ---------------- Comandi ----------------
function comandi() {
  const c = $('scena'), hudEl = $('leva'), pomo = hudEl.firstElementChild;
  const suLeva = e => { const b = hudEl.getBoundingClientRect(); return Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2) < 86; }; // si prende anche toccando un po' fuori dal cerchio
  $('missione').addEventListener('click', () => { $('missione').blur(); if ($('missione').classList.contains('stretta')) allarga(); else tLarga = 0; });
  const muoviLeva = e => { const b = hudEl.getBoundingClientRect(), R = b.width * 0.42; let x = e.clientX - b.x - b.width / 2, y = e.clientY - b.y - b.height / 2; const n = Math.hypot(x, y); if (n > R) { x *= R / n; y *= R / n; } leva.x = x / R; leva.y = -y / R; pomo.style.transform = `translate(${x}px,${y}px)`; };
  c.addEventListener('pointerdown', e => { if (modo !== 'gioco') return; SUONI.avvia(); try { c.setPointerCapture(e.pointerId); } catch (x) { /* puntatore gia' rilasciato */ } if (leva.id === null && suLeva(e)) { leva.id = e.pointerId; hudEl.className = 'attiva'; muoviLeva(e); } else if (!sguardo) sguardo = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mosso: false }; });
  c.addEventListener('pointermove', e => {
    if (e.pointerId === leva.id) return muoviLeva(e); if (!sguardo || e.pointerId !== sguardo.id) return;
    if (!sguardo.mosso && Math.hypot(e.clientX - sguardo.x0, e.clientY - sguardo.y0) < 9) return; sguardo.mosso = true;
    const k = 0.0052 * st.opz.sens; G.yaw += (e.clientX - sguardo.x) * k; G.pitch = Math.max(-1.2, Math.min(1.35, G.pitch + (e.clientY - sguardo.y) * k)); sguardo.x = e.clientX; sguardo.y = e.clientY;
  });
  const su = e => { if (e.pointerId === leva.id) { leva.id = null; leva.x = leva.y = 0; pomo.style.transform = ''; hudEl.className = ''; } else if (sguardo && e.pointerId === sguardo.id) { const q = sguardo; sguardo = null; if (e.type === 'pointerup' && !q.mosso && performance.now() - q.t < 500) tocco(e.clientX, e.clientY); } };
  c.addEventListener('pointerup', su); c.addEventListener('pointercancel', su);
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === 'Escape' && !$('velo').hidden && !bloccato) return esci(); if (SOTTOTITOLI.attende() && !e.repeat && performance.now() - apertoA > 400 && ['KeyE', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); return SOTTOTITOLI.subito(); } if (modo !== 'gioco') return; tasti[e.code] = true; if ((e.code === 'KeyE' || e.code === 'Enter') && azioneOra && !e.repeat && e.target.tagName !== 'BUTTON') { e.preventDefault(); azioneOra.f(); } if (e.code === 'KeyM') apriMappa(); });
  addEventListener('keyup', e => (tasti[e.code] = false)); addEventListener('blur', ferma); addEventListener('resize', () => { adatta(); if (libro && !libro.chiude) { impagina(libro.i); libro.volume.classList.add('aperto'); } });
  // touchstart: cosi' i pulsanti rispondono anche mentre l'altro pollice tiene la levetta
  const tasto = (id, f) => { const v = e => { if (e.type === 'touchstart') e.preventDefault(); if (modo === 'gioco') f(); }; $(id).addEventListener('touchstart', v, { passive: false }); $(id).addEventListener('click', v); };
  tasto('azione', () => { if (!azioneOra || performance.now() - fattaA < 400) return; fattaA = performance.now(); azioneOra.f(); }); tasto('bMappa', apriMappa); tasto('bEvo', () => { if (performance.now() - fattaA < 400) return; fattaA = performance.now(); EVO.pulsante(); }); tasto('bDiario', () => apriDiario()); tasto('grado', () => apriDiario()); tasto('bMenu', apriMenu);
  $('velo').addEventListener('click', e => { if (e.isTrusted && e.timeStamp - apertoA < 400) { e.preventDefault(); return; } // il tocco che ha aperto la finestra non deve anche premerla
    if (SOTTOTITOLI.attende()) return SOTTOTITOLI.subito(); if (e.target === $('velo') && !bloccato) return esci(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.chiudi) return esci(); if (libro && libro.chiude) return; if (azioneP) azioneP(b); });
  // uscire dal gioco (per esempio per un video) salva e ferma il tempo
  document.addEventListener('visibilitychange', () => { if (VR.attiva) return; if (document.hidden) { salva(); ferma(); if (SUONI.ctx) SUONI.ctx.suspend(); } else { controllaAltrove(); if (SUONI.ctx && (st.opz.musica || st.opz.suoni || VOCI.accese()) && modo !== 'titolo') SUONI.ctx.resume(); } }); addEventListener('pagehide', salva);
  // il tasto Indietro di Android chiude la finestra aperta, non il gioco
  addEventListener('popstate', () => { if (modo === 'titolo') return; history.pushState(1, ''); if (ballo) return void chiudiBallo(); if (musica) return void chiudiMusica(); if (STRIGLIA.attiva) return void STRIGLIA.smetti(); if (!$('velo').hidden) { if (!bloccato) esci(); } else apriMenu(); });
}
function tocco(x, y) {
  const v = V(0, 0, 0), prova = (o, h) => { v.set(o.x, h, o.z).project(camera); return v.z > 1 ? Infinity : Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); };
  let best = null, bd = 58;
  for (const d of DETTAGLI) if (stelle[d.id].visible && dista(d) < 30) { const q = prova(d, d.y); if (q < bd) { bd = q; best = () => apriDettaglio(d); } }
  for (const id in GENTE) { const n = GENTE[id]; if (!n.g.visible || dista(n) > 20) continue; const y0 = n.g.position.y, k = Math.min(...[1.6, 1.3, 1, 0.7, 0.4].map(h => prova(n, y0 + h))) * Math.min(1, dista(n) / 3.5); if (k < bd) { bd = k; best = () => (dista(n) < 5 ? parla(id) : avviso(`Avvicinati ${/^A/.test(n.dati.nome) ? 'ad' : 'a'} ${n.dati.nome.split(',')[0]} per parlare`)); } }
  best = best || EVO.tocca(prova, bd); if (best) best();
}

// ---------------- Avvio e installazione ----------------
let installa = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installa = e; if ($('bInstalla')) $('bInstalla').hidden = false; });
addEventListener('appinstalled', () => { installa = null; $('bInstalla').hidden = true; });
async function chiediInstalla() { if (!installa) return; installa.prompt(); await installa.userChoice; installa = null; $('bInstalla').hidden = true; }
function inizia(nuova) {
  impostaCuore(st.cuore); STRIGLIA.via(); SELLA.azzera(); CARROZZA.azzera(); if (ballo) chiudiBallo(); if (musica) chiudiMusica(); togliLadro(); togliAttore(); if (ospite) congedaOspite(true); if (!stanzaIn(st.pos.x, st.pos.z)) st.pos = nuovoStato(st.nome).pos; /* salvata dove adesso c'e' un muro: si riparte dall'inizio della strada */ Object.assign(G, st.pos, { y: undefined }); stanzaOra = stanzaIn(G.x, G.z); if (!st.stanze.includes(stanzaOra.id)) st.stanze.push(stanzaOra.id); banner(stanzaOra.nome); $('titolo').hidden = true; $('hud').hidden = false; modo = 'gioco'; chiudi(); ferma();
  preparaOspite(); aggiornaMano(); aggiornaStelle(); SUONI.avvia(); VOLUME.applica(); VOCI.prepara(); hud(); document.fonts.load('italic 18px Corsivo').catch(() => {}); if (nuova) { apreCapitolo(1); if (VR.attiva) aiuto(); else { const s = st; setTimeout(() => { if (st === s && modo === 'gioco' && !st.compito) aiuto(); }, 4700); } } else tDaSola = 0; salva();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
// Tre viste: chi continua, il nome del nuovo giocatore, l'elenco dei giocatori.
function vistaTitolo(v) { for (const k of ['vContinua', 'vNome', 'vElenco']) $(k).hidden = k !== v; $('salvata').hidden = true; $('nAvviso').textContent = $('eAvviso').textContent = ''; $('bSovrascrivi').hidden = true; }
function schermataIniziale(s) {
  $('salvata').hidden = true; $('nome').value = ''; $('bAnnulla').hidden = !s; if (!s) return vistaTitolo('vNome');
  vistaTitolo('vContinua'); $('bContinua').innerHTML = `<span>Continua con <b>${esc(s.nome)}</b><small>${descrivi(s)}</small></span>`;
}
function elencoGiocatori() {
  vistaTitolo('vElenco'); $('elenco').innerHTML = giocatori().map((q, i) => `<button data-g="${esc(q.chiave)}"${i ? '' : ' class="forte"'}><span><b>${esc(q.s.nome)}</b><small>${descrivi(q.s)}</small></span></button>`).join('');
}
function entra(nuova) { history.pushState(1, ''); inizia(nuova); }
let chiestoA = 0;
function nuovoGiocatore(sicuro) {
  const nome = $('nome').value.trim().replace(/\s+/g, ' '), v = nome && cercaGiocatore(nome); $('bSovrascrivi').hidden = true;
  if (!nome) { $('nAvviso').textContent = 'Scrivi il nome del giocatore.'; return $('nome').focus(); }
  if (v && !sicuro) { $('nAvviso').textContent = `${v.s.nome} esiste già: ${descrivi(v.s)}. Vuoi sovrascriverlo? Altrimenti cambia nome.`; $('bSovrascrivi').hidden = false; chiestoA = performance.now(); return; }
  if (!passaA(Object.assign(nuovoStato(nome), { opz: { ...st.opz } }), true)) { $('nAvviso').textContent = 'Il telefono non ha spazio per salvare un altro giocatore.'; return; } $('nome').blur(); entra(true);
}
async function avvia() {
  try { await costruisci(); } catch (e) { console.error(e); $('stato').textContent = 'Il telefono non riesce ad avviare la grafica 3D. Chiudi le altre app e ricarica la pagina.'; return; }
  comandi(); comandiBallo(); comandiMusica(); const s = leggi(); $('carica').hidden = true; $('avvio').hidden = false; $('vedute').classList.add('via'); setTimeout(() => $('vedute').remove(), 1100);
  if (s) st = s; schermataIniziale(s);
  $('bVR').onclick = vrDaTitolo; cercaVisore(); $('bInstalla').onclick = chiediInstalla; $('bContinua').onclick = () => { mia = crudo(); st = leggi() || st; entra(false); };
  $('bNuova').onclick = () => { vistaTitolo('vNome'); $('nome').focus(); }; $('bCambia').onclick = elencoGiocatori; $('bAnnulla').onclick = $('bIndietro').onclick = () => schermataIniziale(leggi());
  $('bInizia').onclick = () => nuovoGiocatore(false); $('bSovrascrivi').onclick = () => performance.now() - chiestoA > 600 && nuovoGiocatore(true); // un doppio tocco non deve sovrascrivere
  $('nome').addEventListener('input', () => { $('nAvviso').textContent = ''; $('bSovrascrivi').hidden = true; }); $('nome').addEventListener('keydown', e => { if (e.key === 'Enter') nuovoGiocatore(false); });
  $('elenco').onclick = e => { const b = e.target.closest('button'), g = b && giocatori().find(x => x.chiave === b.dataset.g); if (!g) return; if (passaA(normalizza(JSON.parse(g.t)), false)) entra(false); else $('eAvviso').textContent = 'Il telefono non ha spazio per cambiare giocatore.'; };
  requestAnimationFrame(t => { ultimo = t; ciclo(t); });
  if (AGG.attivo && !navigator.serviceWorker.controller) AGG.cerca(); // prima visita: si scarica per giocare anche senza rete
}
avvia();
