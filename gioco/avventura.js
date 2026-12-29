// AVVENTURA: attivita' nuove per la storia a capitoli. Ogni passo ha un tipo (t):
// scena = dialogo, scelta = decisione con conseguenze, ordine = memoria, cuoco = cucina,
// cerca = indagine in una zona, segui = pedinamento, insegui = la gazza.
const testoDi = t => (typeof t === 'function' ? t() : t);
const sc = (chi, battute, opz) => ({ t: 'scena', chi, battute, ...opz });
const scelta = (chi, testo, opz, altro) => ({ t: 'scelta', chi, testo, opz, ...altro }); // opz: [risposta, reazione, nome della scelta, { amico: punti }]
const siParla = p => p && ['domanda', 'scena', 'scelta'].includes(p.t);
// i passi che danno un oggetto: da qui si riparte se lo si sbaglia o lo si perde
const daCosa = (q, cosa) => { const v = ['prendi', 'cuoco', 'impasto', 'spesa'].includes(q.t) ? q.cosa : q.t === 'scena' || q.t === 'cerca' ? q.zaino : null; return v && (cosa === undefined || v === cosa); };
const amico = id => (st.amici[id] || 0);
const haScelto = (id, k) => st.scelte[id] === k;

// ---------------- Corona ----------------
// Servono quasi tutti i compiti (diversi: le ripetizioni non contano), i punti e il Consiglio del Re.
const compitiTotali = () => COMPITI.filter(c => !c.cuore).length + 3; // i tre del cuore esistono solo dopo il primo ballo
const quotaCorona = () => Math.floor(compitiTotali() * 0.75);
const compitiFatti = () => COMPITI.filter(c => st.fatti[c.id]).length;
const prontoRe = () => !st.re && st.abito >= 7 && st.punti >= GRADI[8][1] && compitiFatti() >= quotaCorona() && !!st.fatti.c10_8;

// ---------------- Dialoghi ----------------
function apriPasso(p) { return p.t === 'scena' ? apriScena(p) : p.t === 'scelta' ? apriScelta(p) : apriDomanda(p); }
const chiParla = id => (id === 'tu' ? st.nome : PERSONE[id] ? PERSONE[id].nome.split(',')[0] : id);
function apriScena(p) {
  const B = p.battute.filter(b => !b[2] || b[2]()); let i = 0;
  const fine = () => { chiudi(); if (passoOra() !== p) return; if (p.zaino) { st.compito.zaino = p.zaino; aggiornaMano(); avviso(`Hai ricevuto: ${p.zaino}`); } avanti(); };
  // la tua battuta non si legge: e' il pulsante che premi per rispondere
  const mostra = () => { const [chi, t] = B[i], tua = chi !== 'tu' && B[i + 1] && B[i + 1][0] === 'tu', salto = tua ? 2 : 1, poi = i + salto;
    parlato(chi, chiParla(chi), testoDi(t), risposta(tua ? testoDi(B[i + 1][1]) : poi < B.length ? 'Continua' : p.fine || 'Va bene'), b => { if (!b.dataset.ok) return; i = poi; if (i < B.length) mostra(); else fine(); }, { blocca: true, di: chi === 'tu' ? p.chi : chi }); }; mostra();
}
function apriScelta(p) {
  const nessuno = p.chi === 'nessuno', nome = nessuno ? 'Una scelta' : chiParla(p.chi);
  parlato(p.chi, nome, testoDi(p.testo), p.opz.map((o, i) => risposta(o[0], `data-i="${i}"`, false)).join(''), b => {
    if (b.dataset.i === undefined) return; const o = p.opz[b.dataset.i], id = st.compito.id; st.scelte[p.chiave || id] = o[2]; // chiave: quando un compito ha due scelte
    const k = Object.keys(o[3] || {})[0], segno = k ? `${esc(chiParla(k))} ${o[3][k] > 0 ? 'si fida un po\' di più di te.' : 'se ne ricorderà.'}` : '';
    parlato(p.chi, nessuno ? 'Hai deciso' : nome, o[1], risposta('Continua'), q => { if (!q.dataset.ok) return; chiudi(); if (passoOra() !== p) return; for (const a in o[3] || {}) st.amici[a] = amico(a) + o[3][a]; avanti(); }, { blocca: true, nota: segno });
  }, { blocca: true, nota: 'Non c\'è una risposta giusta: la storia ricorderà.' });
}

// ---------------- Memoria ----------------
const mescola = (a, n) => a.map((v, i) => [v, ((i + 1) * 7919 + n * 104729) % 9973]).sort((x, y) => x[1] - y[1]).map(v => v[0]);
function apriOrdine(p) {
  pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.spiega)}</p><ol class="ordine">${p.cose.map(c => `<li>${esc(c)}</li>`).join('')}</ol><button class="forte" data-ok="1">Lo so a memoria</button>`, b => {
    if (!b.dataset.ok) return; let i = 0; const M = mescola(p.cose, st.conta + Math.round(st.secondi));
    pannello(`<h2>${esc(p.titolo)}</h2><p id="oStato" aria-live="polite">Tocca nell'ordine giusto: 0 di ${p.cose.length}</p><div class="opz">${M.map(c => `<button data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`, q => {
      if (!q.dataset.v || q.disabled) return;
      if (q.dataset.v !== p.cose[i]) { sbaglio('Ordine sbagliato: ripassa e riprova', 5); return apriOrdine(p); }
      q.disabled = true; SUONI.effetto('prendi'); $('oStato').textContent = `Tocca nell'ordine giusto: ${++i} di ${p.cose.length}`;
      if (i === p.cose.length) { chiudi(); SUONI.effetto('bene'); if (p.r) avviso(p.r, 'bene'); if (passoOra() === p) avanti(); }
    }, true);
  }, true);
}

// ---------------- Cucina ----------------
let cottura = null; // { t0, giro, buone, p }
const GIRI = ['Gira il mestolo', 'Aggiungi il sale', 'Togli dal fuoco'], corsa = () => { const q = ((performance.now() - cottura.t0) / cottura.durata) % 2; return q > 1 ? 2 - q : q; };
function apriCucina(p) {
  pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.ricetta)}</p><button class="forte" data-ok="1">Comincio a cucinare</button>`, b => {
    if (!b.dataset.ok) return; const presi = new Set(), M = mescola([...p.giusti, ...p.altri], st.conta + 3);
    pannello(`<h2>Che cosa metti in pentola?</h2><p>Scegli ${p.giusti.length} ingredienti, come nella ricetta.</p><div class="opz due">${M.map(c => `<button data-v="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div><button class="forte" data-ok="1">Accendo il fuoco</button><button data-rileggi="1">Rileggo la ricetta</button>`, q => {
      if (q.dataset.rileggi) return apriCucina(p);
      if (q.dataset.v) { const v = q.dataset.v; presi.has(v) ? presi.delete(v) : presi.add(v); q.setAttribute('aria-pressed', presi.has(v)); return; }
      if (!q.dataset.ok) return;
      if (presi.size !== p.giusti.length || !p.giusti.every(v => presi.has(v))) { sbaglio('' + (p.assaggia || 'Gaspard') + ' assaggia e fa una smorfia: non è la ricetta', 6); return apriCucina(p); }
      cottura = { t0: performance.now(), durata: 1700, giro: 0, buone: 0, p }; fornello();
    }, true);
  }, true);
}
function fornello() {
  const c = cottura; c.t0 = performance.now(); c.durata = 1700 - c.giro * 250;
  pannello(`<h2>${GIRI[c.giro]}</h2><p id="cStato">Tocca quando il segno è nella zona dorata. Passaggio ${c.giro + 1} di 3.</p><div class="fuoco"><i></i><b id="cCorsa"></b></div><button class="forte" data-tocca="1">Adesso!</button>`, b => { if (b.dataset.tocca) mestolo(corsa()); }, true);
  const muovi = () => { const e = $('cCorsa'); if (!e || cottura !== c) return; e.style.left = corsa() * 100 + '%'; prossima(muovi); }; muovi();
}
function mestolo(q) {
  const c = cottura; if (!c) return; const bene = q > 0.38 && q < 0.62; if (bene) c.buone++; SUONI.effetto(bene ? 'bene' : 'male');
  if (++c.giro < 3) return fornello(); cottura = null; chiudi(); const p = c.p; if (passoOra() !== p) return;
  if (c.buone >= 2) avviso(`${p.cosa[0].toUpperCase() + p.cosa.slice(1)}: perfetta!`, 'bene'); else sbaglio('Si è attaccata un po\' al fondo', 6);
  st.compito.zaino = p.cosa; aggiornaMano(); avanti();
}

// ---------------- Indagine ----------------
function esamina(p, i) {
  const q = p.posti[i]; if (i !== p.giusto) st.compito.usati.push(i); // quello giusto resta, se l'app si chiude mentre si legge
  if (i === p.giusto) { SUONI.effetto('segreto'); return pannello(`<h2>${esc(p.trovato[0])}</h2><p>${esc(p.trovato[1])}</p><button class="forte" data-ok="1">Continua</button>`, b => { if (b.dataset.ok) { chiudi(); if (passoOra() === p) { if (p.zaino) { st.compito.zaino = p.zaino; aggiornaMano(); } if (p.apre) scopri(p.apre); avanti(); } } }, true); }
  SUONI.effetto('prendi'); avviso(q.testo); hud(); salva();
}

// ---------------- Personaggi in movimento ----------------
let attore = null;
function togliAttore() { corsaPane = null; if (attore && !attore.suo) smonta(attore.g); else if (attore) { const n = GENTE[attore.p.chi]; Object.assign(n, { x: attore.x, z: attore.z, passoMorbido: attore.passoMorbido }); } /* resta dov'e' arrivato, senza sparire nemmeno per un'immagine */ attore = null; }
function modelloGazza() {
  const g = new THREE.Group(), L = new Lotto(), n = 0x15161c, b = 0xf6f4ee;
  L.add('tinta', 'sfera', n, [0, 0.16, 0], [0.09, 0.09, 0.17]); L.add('tinta', 'sfera', b, [0, 0.13, 0.05], [0.085, 0.075, 0.11]); L.add('tinta', 'palla', n, [0, 0.27, 0.16], [0.065, 0.065, 0.07]); L.add('tinta', 'cono', 0x2a2622, [0, 0.265, 0.26], [0.022, 0.09, 0.022], [1.57, 0, 0]); L.add('tinta', 'box', 0x1f3a5c, [0, 0.17, -0.28], [0.07, 0.02, 0.3]);
  for (const k of [-1, 1]) L.add('tinta', 'asta', 0x2a2622, [k * 0.035, 0.05, 0.02], [0.008, 0.1, 0.008]); L.add('luce', 'ott', 0xf4f7ff, [0, 0.25, 0.32], [0.05, 0.02, 0.02]);
  g.add(L.gruppo()); g.ali = [-1, 1].map(k => { const A = new Lotto(), w = new THREE.Group(); A.add('tinta', 'box', n, [k * 0.14, 0, 0], [0.26, 0.015, 0.16]); A.add('tinta', 'box', b, [k * 0.2, 0.004, 0.02], [0.12, 0.015, 0.07]); w.add(A.gruppo()); w.position.y = 0.2; g.add(w); return w; }); g.scale.setScalar(1.6); return g;
}
function iniziaSegui(p) {
  togliAttore(); const q = PERSONE[p.chi], c = q.casa || [q.x, q.z], n = GENTE[p.chi], suo = !!n, g = suo ? n.g : persona(q.asp); /* cammina lui, non una copia: se no alla partenza e all'arrivo lo si vedrebbe sdoppiato */ if (!suo) scena.add(g); attore = { p, g, suo, x: c[0], z: c[1], ry: q.ry, tappe: [], via: [], eta: 0, voltato: 0, vista: 0, prossima: 7 };
  q.x = q.z = 9999; if (GENTE[p.chi]) GENTE[p.chi].x = GENTE[p.chi].z = 9999; mandaA(attore, ...p.fine); avviso(`${chiParla(p.chi)} si muove: seguilo da lontano`);
}
function perso(t) { togliAttore(); sbaglio(t, 8); if (st.compito) st.compito.tempo += 40; attesaAttore = 3; hud(); }
let attesaAttore = 0;
function muoviAttore(dt) {
  const p = passoOra(); if (attore && attore.p !== p) togliAttore(); if (!p || modo !== 'gioco') return; attesaAttore -= dt;
  if (p.t === 'corri') return muoviCorsa(p, dt);
  if (p.t === 'segui') {
    if (!attore) { const q = PERSONE[p.chi], c = q.casa || [q.x, q.z]; if (attesaAttore <= 0 && Math.hypot(G.x - c[0], G.z - c[1]) < 11) iniziaSegui(p); return; }
    const o = attore, d = dista(o); o.eta += dt; let va = false; const fermoTu = VR.attiva ? !VR.attiva.v : Math.hypot(G.x - (o.px || G.x), G.z - (o.pz || G.z)) < 0.4 * dt; o.px = G.x; o.pz = G.z;
    if (o.voltato > 0) { o.voltato -= dt; o.ry = Math.atan2(G.x - o.x, G.z - o.z); if (o.voltato < 1.5 && !fermoTu && d < 14 && stanzaIn(o.x, o.z) === stanzaOra) { o.vista += dt; if (o.vista > 0.35) return perso('Ti ha visto. Aspetta che torni e riprova'); } if (o.voltato <= 0) o.prossima = o.eta + 6 + Math.random() * 4; }
    else { o.tira = (o.tira || 0) - dt; o.conto = (o.conto || 0) + dt; if (o.conto > 1.5) { if (o.qx !== undefined && Math.hypot(o.x - o.qx, o.z - o.qz) < 0.8) { o.tira = 1.2; o.via = o.via.slice(-1); } o.conto = 0; o.qx = o.x; o.qz = o.z; } /* se balla sul posto tira dritto, cosi' non resta mai incastrato */ va = passoVerso(o, 2.1, dt); /* svelto, ma non di corsa */ if (o.eta > o.prossima) { o.voltato = 2.4; o.vista = 0; avviso('Si sta voltando: fermati!', 'male'); } else if (!va) { if (d < 30) { togliAttore(); avviso('È arrivato. Avvicinati', 'bene'); return avanti(); } return perso('Lo hai perso di vista'); } }
    if (d < 2.4 && o.eta > 7) return perso('Troppo vicino: ti ha sentito'); if (d > 38) return perso('Lo hai perso di vista'); posa(o, dt, va);
  } else if (p.t === 'insegui') {
    if (!attore) { const g = modelloGazza(), s = p.soste[0]; scena.add(g); attore = { p, g, i: 0, x: s[0], z: s[1], y: s[2], ry: 0, volo: 1, t: 0 }; }
    const o = attore, s = p.soste[o.i], r = stanzaIn(o.x, o.z); o.t += dt;
    if (o.volo < 1) { const a = p.soste[o.i - 1], l = Math.hypot(s[0] - a[0], s[1] - a[1]); o.volo = Math.min(1, o.volo + dt * 10 / l); o.x = a[0] + (s[0] - a[0]) * o.volo; o.z = a[1] + (s[1] - a[1]) * o.volo; o.y = a[2] + (s[2] - a[2]) * o.volo + Math.sin(o.volo * Math.PI) * Math.min(22, l * 0.4); o.ry = Math.atan2(s[0] - a[0], s[1] - a[1]); }
    else if (dista(o) < 6) { if (o.i < p.soste.length - 1) { o.i++; o.volo = 0; SUONI.effetto('pagina'); } else { togliAttore(); return avanti(); } }
    o.g.position.set(o.x, o.y + (o.volo < 1 ? 0 : Math.abs(Math.sin(o.t * 4)) * 0.04), o.z); o.g.rotation.y = o.ry; const a = o.volo < 1 ? Math.sin(o.t * 22) * 0.9 : 1.35; o.g.ali[0].rotation.z = a; o.g.ali[1].rotation.z = -a; o.g.visible = o.volo < 1 || !r || gruppoVisibile(r);
  }
}
function metaAvventura(p) {
  if (p.t === 'segui' || p.t === 'insegui') { if (attore) return stanzaIn(attore.x, attore.z) ? attore : { x: p.soste[attore.i][0], z: p.soste[attore.i][1] }; const q = p.soste ? p.soste[0] : PERSONE[p.chi].casa || [PERSONE[p.chi].x, PERSONE[p.chi].z]; return { x: q[0], z: q[1] }; }
  if (p.t === 'corri') { const q = p.soste[corsaPane && corsaPane.p === p ? corsaPane.i : 0]; return { x: q[0], z: q[1] }; }
  if (p.t === 'cerca') return { x: p.centro[0], z: p.centro[1], vago: true };
  return null;
}
function azioniAvventura(out, p, agg) {
  if (!p) return;
  const q = ATTIVITA[p.t]; if (q) agg(PUNTI[p.punto], 3.2, p.azione || q[0], () => q[1](p), 4);
  if (p.t === 'cerca') p.posti.forEach((q, i) => { if (!st.compito.usati.includes(i)) agg(q, 2.9, `Cerca: ${q.nome}`, () => esamina(p, i), 3); });
}
const TEMPI = { scena: 6, scelta: 6, ordine: 25, cuoco: 25, cerca: 75, segui: 130, insegui: 70, impasto: 20, carte: 20, bilancia: 20, registro: 15, indizi: 15, corri: 40 }; // secondi in piu' per ogni attivita'

// ---------------- Fine di un capitolo ----------------
function fineCapitolo(d) {
  const min = Math.max(1, Math.round(st.secondi / 60));
  pannello(`<h2>Fine del ${esc(d.finale[0])}</h2>${d.finale[1].map(t => `<p>${esc(testoDi(t))}</p>`).join('')}<p class="sotto" style="margin:0">Tempo passato a muoverti nella reggia: ${min} minuti. Compiti per la corona: ${compitiFatti()} di ${quotaCorona()}.</p><button class="forte" data-ok="1">Continua</button>`, b => { if (b.dataset.ok) { st.finale = null; chiudi(); salva(); apreCapitolo(d.capitolo + 1); } }, true);
}
// Il titolo del capitolo che comincia: riempie lo schermo e svanisce in dissolvenza. Non ferma il gioco e non prende i tocchi.
function apreCapitolo(n) {
  const s = STORIE.find(q => q.nome.startsWith(`Capitolo ${n}: `)); if (!s) return; const nome = s.nome.slice(s.nome.indexOf(': ') + 2);
  if (VR.attiva) return banner(s.nome); // nel visore la pagina non si vede: il titolo compare davanti a te
  const v = $('nuovoCapitolo'); if (v) v.remove(); const e = document.createElement('div'); e.id = 'nuovoCapitolo'; e.setAttribute('role', 'status');
  e.innerHTML = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 60 4 18l25 20L60 4l31 34 25-20-6 42zM10 62h100v6H10z"/></svg><p>Capitolo ${n}</p><h2>${esc(nome)}</h2><hr>`; document.body.append(e); SUONI.effetto('pagina'); setTimeout(() => e.remove(), 5400);
}
