// ATTIVITA': mestieri e rompicapi arrivati con il capitolo 2. Ogni passo ha un tipo (t):
// impasto = pane a tempo, carte = ventuno, bilancia = trova il sacco leggero, registro = trova la riga falsa,
// indizi = metti insieme le prove, corri = consegna prima che il pane si raffreddi.
const caso = n => Math.floor(Math.random() * n);

// ---------------- Impastare ----------------
const MOSSE = { piega: 'Piega', premi: 'Premi', gira: 'Gira' }; let impasto = null;
function apriImpasto(p) {
  pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.spiega || 'Segui la voce di Margot: premi il pulsante che ti dice, prima che la barra arrivi in fondo.')}</p><button class="forte" data-ok="1">Mani nella farina!</button>`, b => {
    if (!b.dataset.ok) return; impasto = { p, i: 0, n: p.mosse || 9, errori: 0 };
    pannello(`<h2>${esc(p.titolo)}</h2><p id="iStato" aria-live="polite"></p><p id="iMossa" class="mossa"></p><div class="fuoco"><b id="iCorsa"></b></div><div class="opz tre">${Object.keys(MOSSE).map(k => `<button data-m="${k}">${MOSSE[k]}</button>`).join('')}</div>`, q => q.dataset.m && manoImpasto(q.dataset.m), true);
    prossimaMossa(700);
  }, true);
}
function prossimaMossa(attesa = 0) {
  const c = impasto, k = Object.keys(MOSSE).filter(m => m !== c.mossa); c.mossa = k[caso(k.length)]; c.t0 = performance.now() + attesa; c.durata = (2300 - c.i * 90) * (VR.attiva ? 1.3 : 1);
  $('iStato').textContent = `Mossa ${c.i + 1} di ${c.n}. Errori: ${c.errori}${VR.attiva ? '. Levetta: a sinistra piega, giù premi, a destra gira' : ''}`; $('iMossa').textContent = MOSSE[c.mossa] + '!'; const giro = c.i;
  const muovi = () => { const e = $('iCorsa'); if (!e || impasto !== c || c.i !== giro) return; const q = (performance.now() - c.t0) / c.durata; e.style.left = Math.max(0, Math.min(1, q)) * 100 + '%'; if (q >= 1) return manoImpasto(null); prossima(muovi); }; muovi();
}
function manoImpasto(m) {
  const c = impasto; if (!c) return; if (m === c.mossa) SUONI.effetto('prendi'); else { c.errori++; SUONI.effetto('male'); }
  if (++c.i < c.n) return prossimaMossa(); impasto = null; chiudi(); const p = c.p; if (passoOra() !== p) return;
  if (c.errori <= 2) avviso(p.r || 'Impasto liscio come seta', 'bene'); else sbaglio('L\'impasto è pieno di grumi', 6);
  st.compito.zaino = p.cosa; aggiornaMano(); avanti();
}

// ---------------- Ventuno ----------------
let mazzo = null; const SEMI = ['♥', '♦', '♣', '♠'], NOMIC = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const carta = () => { const c = mazzo.carte.pop(); return c; }, vale = m => { let s = m.reduce((a, c) => a + Math.min(10, c.n + 1), 0); if (m.some(c => c.n === 0) && s + 10 <= 21) s += 10; return s; };
const dise = (m, coperta) => m.map((c, i) => (coperta && i ? '<span class="carta dorso">?</span>' : `<span class="carta${c.s < 2 ? ' rossa' : ''}">${NOMIC[c.n]}<br>${SEMI[c.s]}\uFE0E</span>`)).join('');
function apriCarte(p) {
  const chi = chiParla(p.chi);
  pannello(`<h2>Una partita a ventuno</h2><p>Vince chi si avvicina di più a 21 senza superarlo. Le figure valgono 10, l'asso 1 oppure 11. ${esc(chi)} si ferma quando arriva a 17. Si gioca per dei fagioli secchi: vince chi prende due mani.</p><button class="forte" data-ok="1">Dai le carte</button>`, b => {
    if (!b.dataset.ok) return; mazzo = { p, mie: 0, sue: 0, carte: [] }; pannello(`<h2>Ventuno contro ${esc(chi)}</h2><div id="tavoloC"></div>`, giocaCarte, true); nuovaMano();
  }, true);
}
function nuovaMano() { const m = mazzo; m.carte = []; for (let n = 0; n < 13; n++) for (let s = 0; s < 4; s++) m.carte.push({ n, s }); for (let i = 51; i > 0; i--) { const j = caso(i + 1);[m.carte[i], m.carte[j]] = [m.carte[j], m.carte[i]]; } m.tu = [carta(), carta()]; m.lei = [carta(), carta()]; m.fine = null; disegnaCarte(); }
function disegnaCarte() {
  const m = mazzo, chi = chiParla(m.p.chi); $('tavoloC').innerHTML = `<p class="sotto">Mani vinte: tu ${m.mie}, ${esc(chi)} ${m.sue}</p><p><b>${esc(chi)}</b>${m.fine ? `: ${vale(m.lei)}` : ''}</p><div class="carte">${dise(m.lei, !m.fine)}</div><p><b>Tu</b>: ${vale(m.tu)}</p><div class="carte">${dise(m.tu)}</div>${m.fine ? `<p role="status">${esc(m.fine)}</p><button class="forte" data-c="ancora">${m.mie > 1 || m.sue > 1 ? 'Alzati dal tavolo' : 'Prossima mano'}</button>` : '<div class="fila"><button data-c="carta">Un\'altra carta</button><button class="forte" data-c="sto">Mi fermo</button></div>'}`;
}
const PERDENTE = 'Giochi male, ma con allegria. Va bene, parliamo.';
function giocaCarte(b) {
  const m = mazzo, k = b.dataset.c; if (!m || !k) return;
  if (k === 'ancora' && m.fine) {
    if (m.mie < 2 && m.sue < 2) return nuovaMano(); const vinto = m.mie > 1, p = m.p; mazzo = null; chiudi(); if (passoOra() !== p) return;
    if (vinto) { avviso(p.r || 'Hai vinto la partita', 'bene'); return avanti(); } st.compito.usati.push('persa'); sbaglio('Hai perso la partita', 5);
    if (st.compito.usati.length > 1) { parola(chiParla(p.chi), PERDENTE, p.chi); avanti(); } return;
  }
  if (m.fine) return; SUONI.effetto('pagina'); if (k === 'carta') { m.tu.push(carta()); if (vale(m.tu) > 21) { m.sue++; m.fine = 'Hai superato 21: la mano è persa.'; SUONI.effetto('male'); } return disegnaCarte(); }
  while (vale(m.lei) < 17) m.lei.push(carta()); const a = vale(m.tu), c = vale(m.lei); if (c > 21 || a > c) { m.mie++; m.fine = c > 21 ? 'Ha superato 21: la mano è tua!' : 'La mano è tua!'; SUONI.effetto('bene'); } else if (a === c) m.fine = 'Pari: nessuno vince la mano.'; else { m.sue++; m.fine = 'Questa volta ha ragione il banco.'; SUONI.effetto('male'); } disegnaCarte();
}

// ---------------- La bilancia ----------------
let pesata = null;
function apriBilancia(p, ancora) {
  if (!ancora) return pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.spiega)}</p><button class="forte" data-ok="1">Vado alla bilancia</button>`, b => b.dataset.ok && apriBilancia(p, true), true);
  pesata = { p, falso: caso(8), su: Array(8).fill(0), fatte: 0, note: [] }; pannello(`<h2>${esc(p.titolo)}</h2><div id="pesi"></div>`, toccaPesi, true); disegnaPesi();
}
function disegnaPesi() {
  const q = pesata, nome = k => q.su.map((v, i) => (v === k ? i + 1 : 0)).filter(Boolean).join(', ') || 'vuoto';
  $('pesi').innerHTML = q.scegli ? `<p>Qual è il sacco più leggero?</p><div class="opz otto">${q.su.map((v, i) => `<button data-q="${i}">${i + 1}</button>`).join('')}</div>${q.fatte < 3 ? '<button data-indietro="1">Torno a pesare</button>' : ''}`
    : `<p>Tocca un sacco per metterlo sul piatto sinistro, ancora per il destro, ancora per toglierlo.</p><div class="opz otto">${q.su.map((v, i) => `<button data-s="${i}" class="${['', 'sin', 'des'][v]}" aria-label="Sacco ${i + 1}, ${['a terra', 'a sinistra', 'a destra'][v]}">${i + 1}<small>${['', 'sin.', 'des.'][v]}</small></button>`).join('')}</div><p class="sotto" style="margin:0">Sinistra: ${nome(1)}. Destra: ${nome(2)}.</p>${q.note.map(n => `<p role="status">${esc(n)}</p>`).join('')}<div class="fila"><button data-pesa="1"${q.fatte > 2 ? ' disabled' : ''}>Pesa (${3 - q.fatte} rimaste)</button><button class="forte" data-so="1">So qual è</button></div>`;
}
function toccaPesi(b) {
  const q = pesata, d = b.dataset; if (!q || b.disabled) return;
  if (d.s !== undefined) { q.su[d.s] = (q.su[d.s] + 1) % 3; return disegnaPesi(); }
  if (d.pesa) { const n = k => q.su.filter(v => v === k).length, s = n(1), t = n(2); if (!s || !t) { q.note[q.fatte] = 'Metti almeno un sacco su ogni piatto.'; return disegnaPesi(); } q.fatte++; const dove = k => q.su.map((v, i) => (v === k ? i + 1 : 0)).filter(Boolean).join(', '), ps = s * 10 - (q.su[q.falso] === 1 ? 1 : 0), pt = t * 10 - (q.su[q.falso] === 2 ? 1 : 0); q.note[q.fatte - 1] = `${q.fatte}. ${dove(1)} contro ${dove(2)}: ${ps === pt ? 'pari' : ps > pt ? 'pesa di più la sinistra' : 'pesa di più la destra'}.`; q.su.fill(0); SUONI.effetto('prendi'); return disegnaPesi(); }
  if (d.so) { q.scegli = true; return disegnaPesi(); } if (d.indietro) { q.scegli = false; return disegnaPesi(); }
  if (d.q !== undefined) { const p = q.p, giusto = +d.q === q.falso; pesata = null; if (!giusto) { sbaglio('Quel sacco pesa giusto: si ricomincia', 6); return apriBilancia(p, true); } chiudi(); SUONI.effetto('bene'); if (p.r) avviso(p.r, 'bene'); if (passoOra() === p) avanti(); }
}

// ---------------- Il registro ----------------
function apriRegistro(p) {
  pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.spiega)}</p><div class="opz righe">${p.righe.map((r, i) => `<button data-r="${i}"><b>${esc(r[0])}</b>${esc(r[1])}</button>`).join('')}</div>${CHIUDI}`, b => {
    if (b.dataset.r === undefined) return; if (+b.dataset.r !== p.giusta) { sbaglio(p.male || 'Quella riga è a posto', 5); return apriRegistro(p); }
    SUONI.effetto('segreto'); pannello(`<h2>${esc(p.trovato[0])}</h2><p>${esc(p.trovato[1])}</p><button class="forte" data-ok="1">Continua</button>`, q => { if (q.dataset.ok) { chiudi(); if (passoOra() === p) avanti(); } }, true);
  });
}

// ---------------- Mettere insieme gli indizi ----------------
function apriIndizi(p, scelte = []) {
  pannello(`<h2>${esc(p.titolo)}</h2><p>${esc(p.spiega)}</p>${p.domande.map((q, i) => `<h3>${esc(q[0])}</h3><div class="opz">${q[1].map((o, j) => `<button data-d="${i}" data-j="${j}" aria-pressed="${scelte[i] === j}">${esc(o)}</button>`).join('')}</div>`).join('')}<button class="forte" data-ok="1">Ecco che cosa è successo</button>`, b => {
    if (b.dataset.d !== undefined) { scelte[b.dataset.d] = +b.dataset.j; for (const e of $('pannello').querySelectorAll(`[data-d="${b.dataset.d}"]`)) e.setAttribute('aria-pressed', e === b); return; }
    if (!b.dataset.ok) return; const n = p.domande.filter((q, i) => scelte[i] === q[2]).length; if (n < p.domande.length) { sbaglio(`Non torna: ${n} su ${p.domande.length}`, 6); return apriIndizi(p, scelte); }
    chiudi(); SUONI.effetto('segreto'); if (p.r) avviso(p.r, 'bene'); if (passoOra() === p) avanti();
  }, true);
}

// ---------------- Correre con il pane caldo ----------------
let corsaPane = null; // { p, i, t, extra }
function muoviCorsa(p, dt) {
  if (!corsaPane || corsaPane.p !== p) corsaPane = { p, i: 0, t: null, extra: 1 };
  const c = corsaPane, q = p.soste[c.i];
  if (Math.hypot(G.x - q[0], G.z - q[1]) < 2.8 && stanzaIn(q[0], q[1]) === stanzaOra) {
    c.i++; if (c.i === p.soste.length) { corsaPane = null; avviso(p.r || 'Arrivato in tempo!', 'bene'); return avanti(); }
    if (c.i === 1) { let d = 0; for (let k = 1; k < p.soste.length; k++) { const r = percorso(...p.soste[k - 1], ...p.soste[k], new Set()); if (r) d += r.dist; } c.t = d / VEL * 1.55 * c.extra + 5; avviso(`${(p.via || ['Via! Il pane resta caldo'])[0]} ${Math.ceil(c.t)} ${(p.via || ['', 'secondi'])[1]}`); } else { SUONI.effetto('prendi'); avviso('Avanti così!', 'bene'); }
  }
  if (c.t === null) return; c.t -= dt * (VR.attiva ? 0.75 : 1); // i secondi si vedono nella striscia in alto
  if (c.t <= 0) { const e = c.extra + 0.3; corsaPane = { p, i: 0, t: null, extra: e }; if (st.compito) st.compito.tempo += 60; sbaglio(p.perso || 'Il pane si è raffreddato: torna alla partenza', 6); hud(); }
}

const ATTIVITA = { ordine: ['Comincia', apriOrdine], cuoco: ['Cucina', apriCucina], impasto: ['Impasta', apriImpasto], carte: ['Gioca a carte', apriCarte], bilancia: ['Usa la bilancia', apriBilancia], registro: ['Leggi il registro', apriRegistro], indizi: ['Metti insieme gli indizi', apriIndizi] };
