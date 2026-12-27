// DIARIO: un libro da sfogliare. Le pagine si riempiono misurando lo spazio vero, cosi' vanno bene su ogni schermo.
let libro = null; // il diario aperto in questo momento, se c'e'
const VIDEO = ' \u25B6\uFE0E';

// La storia capitolo per capitolo: i titoli si leggono subito, il riassunto solo quando il capitolo e' finito (la missione con il finale).
const RIASSUNTI = [
  "Arrivi a Versailles con un pezzo di pane per il Re, e Madame Colette ti dà un letto e una livrea. I dodici cucchiai spariti li aveva presi una gazza: nel suo nido c'era anche un bottone con lo stemma dei Rochebrune. Toinette ti consegna mezzo medaglione di tua madre, Marianne, e alla cena degli invisibili ricevi una spilla d'argento.",
  "Il pane del Re è grigio: nella farina c'è del gesso. Al villaggio conosci Pierrot, Jeanne e il mugnaio Anselme, e scopri il cunicolo che porta alla dispensa. Una trappola di farina smaschera Grimaud, che finisce in cella. Durante la festa arriva una lettera firmata con l'altra metà del tuo sole.",
  "Con l'abito di un visconte entri nella serata del Re. Qualcuno taglia le corde al violino di Lully e ti prepara un bicchiere che sa di violetta: non lo bevi. Balli nella Galleria degli Specchi e incontri l'uomo con la maschera d'argento. È il tuo padrino.",
  "Il fantasma della Regina ha gli stivali e cammina dietro i muri. La ninna nanna di Marianne apre uno specchio della Galleria, e un vecchio baule racconta il suo matrimonio con un certo Philippe. Trovi la pietra di tua madre accanto al grano. L'uomo con la maschera ti dà la sua metà del sole.",
  "Prima della caccia scopri che la sella del Re è stata tagliata. Nel Labirinto trovi una lama con tre stelle, e poi una lista di persone comprate: accanto al tuo nome c'è scritto che non ti vendi. Di notte, sul Canale, salvi il Re da una gondola che doveva affondare.",
  "Madame de Montespan viene avvelenata, e la salvi con la polvere di carbone. Il veleno era nel sale: mandorle amare, una firma falsa e un inchiostro che macchia le dita di verde. Al Gran Coperto Rochebrune deve togliersi i guanti, e tutti vedono le sue dita.",
  "Arrivano gli ambasciatori del Siam, e Kosa Pan conta ogni cosa. Davanti al trono, però, lo scrigno è vuoto: la lettera d'oro è stata scambiata nel Passaggio del Consiglio. La trovano sotto il tuo materasso, e finisci in prigione.",
  "In cella Grimaud ti parla di un doppio fondo nella carrozza di Rochebrune, e Colombe ti insegna ad ascoltare le serrature. Undici firme ti fanno uscire. La prova è a un palmo, ma devi lasciarla lì. Il Re ti caccia davanti a tutti e, a bassa voce, ti dà tre giorni.",
  "Nel doppio fondo trovi la matrice del sigillo falso. L'uomo con la maschera ti dice la verità: è tuo padre, ed è il fratello del Re. Al ballo in maschera la cera smaschera Rochebrune. Il Re ritrova suo fratello e ti chiama nipote.",
  "Il Re viene operato, e tu gli dici la verità. Decidi la sorte di Rochebrune, porti il pane al villaggio e trovi il tuo cognome nel registro della chiesa. Tuo padre cammina al sole senza maschera. Tu impari che cosa promette un re, e la tua prima legge è un piatto di lenticchie calde."
];
function capitoliStoria() {
  const nomi = STORIE.map(s => /^Capitolo (\d+): (.+)$/.exec(s.nome)).filter(Boolean), finito = n => COMPITI.some(c => c.capitolo === n && c.finale && st.fatti[c.id]);
  return ['<h2>I capitoli</h2>', `<p>Ne hai finiti ${nomi.filter(m => finito(+m[1])).length} di ${nomi.length}.</p>`, ...nomi.flatMap(m => {
    const b = `<b>${m[1]}. ${esc(m[2])}</b>`; if (!finito(+m[1])) return [`<div class="voce">${b}<i>? ... da scoprire</i></div>`];
    const t = RIASSUNTI[m[1] - 1], k = t.indexOf('. ') + 1; return [`<div class="voce" style="border:0;padding:0">${b}${esc(t.slice(0, k))}</div>`, `<div class="voce">${esc(t.slice(k + 1))}</div>`]; // in due pezzi: sui telefoni bassi continua alla pagina dopo
  })];
}

// Ogni capitolo e' una lista di blocchi; un capitolo comincia sempre su una pagina nuova.
function capitoli() {
  const c = st.compito, d = c && trovaCompito(c.id), off = offerte(), visti = DETTAGLI.filter(q => st.dettagli.includes(q.id));
  const voce = (t, s) => `<div class="voce"><b>${esc(t)}</b>${esc(s)}</div>`;
  return {
    titolo: [`<div class="frontespizio"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 60 4 18l25 20L60 4l31 34 25-20-6 42zM10 62h100v6H10z"/></svg><h2>Diario di ${esc(st.nome)}</h2><p>${esc(GRADI[gradoDi(st.punti)][0])} a Versailles</p><p>${st.punti} punti, compiti svolti: ${st.conta}</p></div>`],
    compiti: d
      ? ['<h2>Compito in corso</h2>', corona(), ...borsaDiario(), `<h3>${esc(d.titolo)}</h3>`, `<p>${esc(PERSONE[d.da].nome.split(',')[0])} ti ha detto: «${esc(d.testo)}»</p>`, `<button data-lascia="1">Abbandona il compito</button>`, ...registro()]
      : ['<h2>Chi ti sta cercando</h2>', corona(), ...borsaDiario(), ...Object.keys(off).map(k => voce(PERSONE[k].nome, `${off[k].titolo}. ${stanzaIn(PERSONE[k].x, PERSONE[k].z).nome}`)), ...registro()],
    trama: capitoliStoria(),
    storie: capitoloStorie(),
    segreti: [`<h2>Passaggi segreti</h2>`, `<p>Ne hai scoperti ${st.segreti.length} di ${Object.keys(SEGRETI).length}.</p>`, ...Object.keys(SEGRETI).map(k => voce(st.segreti.includes(k) ? SEGRETI[k][0] : 'Da scoprire', SEGRETI[k][1]))],
    dettagli: [`<h2>Dettagli osservati</h2>`, `<p>${st.dettagli.length} di ${DETTAGLI.length}. ${visti.length ? `Toccane uno per rileggerlo: il simbolo${VIDEO} indica che c'è un video.` : `Cerca le stelle dorate nelle stanze e toccale: quelle con il simbolo${VIDEO} hanno anche un video.`}</p>`,
      ...visti.map(q => `<button data-d="${q.id}">${esc(q.nome)}${q.video ? VIDEO : ''}</button>`)]
  };
}

const corona = () => (st.re ? '' : `<p><b>Compiti per la corona: ${compitiFatti()} di ${quotaCorona()}</b><br>Servono anche ${GRADI[8][1]} punti, l'ultima cena del capitolo 10 e il Consiglio del Re.</p>`);
// Il registro dei compiti: riusciti e no, punti presi e persi, e la possibilita' di rifarli
function registro() {
  const ora = st.compito && st.compito.id, righe = Object.keys(st.esiti).filter(id => id !== ora && trovaCompito(id)).map(id => ({ ...st.esiti[id], d: trovaCompito(id) })).sort((a, b) => a.fatto - b.fatto || b.ts - a.ts);
  if (!righe.length) return [];
  return ['<h3 class="registro">Registro dei compiti</h3>', ...righe.map(r => `<div class="voce esito"><span><b>${esc(r.d.titolo)}</b><i class="${r.fatto ? 'si' : 'no'}">${r.fatto ? 'Riuscito' : 'Non riuscito'}</i>${r.presi ? ' <em class="si">+' + r.presi + '</em>' : ''}${r.persi ? ' <em class="no">−' + r.persi + '</em>' : ''}${r.presi || r.persi ? ' punti' : ''}</span>${!ora && (!r.fatto || !r.d.unico) ? `<button data-rifai="${r.d.id}">Rifai</button>` : ''}</div>`)];
}

function apriDiario(pagina = 1) {
  pannello(`<div class="segnalibri"><button data-cap="compiti">Compiti</button><button data-cap="trama">Capitoli</button><button data-cap="storie">Storie</button><button data-cap="segreti">Segreti</button><button data-cap="dettagli">Dettagli</button></div>
  <button class="gira" data-gira="-1" aria-label="Pagina precedente"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><div id="libro"></div><button class="gira" data-gira="1" aria-label="Pagina successiva"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg></button>${CHIUDI}`, b => {
    if (b.dataset.lascia) return abbandona();
    if (b.dataset.rifai) { const d = trovaCompito(b.dataset.rifai); if (d && !st.compito) accetta(d, !st.esiti[d.id].fatto); return; }
    if (b.dataset.d) return apriDettaglio(DETTAGLI.find(q => q.id === b.dataset.d), libro.i);
    if (b.dataset.cap) return giraA(libro.inizio[b.dataset.cap]);
    if (b.dataset.gira) giraA(paginaOra() + b.dataset.gira * libro.per);
  });
  $('pannello').className = 'libro'; $('pannello').setAttribute('aria-label', 'Diario');
  $('pannello').onkeydown = e => { const v = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (v && libro) { e.preventDefault(); giraA(paginaOra() + v * libro.per); } };
  libro = { i: 0, per: 1, pagine: [], inizio: {}, foglio: null }; impagina(pagina); apriCopertina(); sfoglia($('libro'));
}

// Il volume e' un vero solido 3D: piatti di cuoio, blocchi di pagine alti quanto le pagine che restano, copertina girevole.
const ALTO = 46;
function impagina(pagina) {
  const L = $('libro'); if (!libro || !L || libro.chiude) return;
  clearTimeout(libro.timer); libro.foglio = null; const due = L.clientWidth > 560 && L.clientWidth > L.clientHeight; libro.per = due ? 2 : 1; L.className = due ? 'doppio' : '';
  L.innerHTML = `<div class="volume">${due ? '<div class="piatto sin"></div>' : ''}<div class="piatto des"></div><div class="blocchi">${due ? '<i class="taglio sin"></i><i class="base sin"></i>' : ''}<i class="taglio des"></i><i class="base des"></i></div><div class="strato"></div>
  <div class="copertina"><div class="fronte"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 60 4 18l25 20L60 4l31 34 25-20-6 42zM10 62h100v6H10z"/></svg><b>Diario</b><span>${esc(st.nome)}</span></div><div class="risguardo"></div></div></div>`;
  libro.volume = L.firstChild; libro.strato = L.querySelector('.strato');
  const prova = document.createElement('div'); prova.className = 'pagina destra'; prova.style.visibility = 'hidden'; prova.innerHTML = '<div class="corpo"></div>'; libro.strato.append(prova);
  const corpo = prova.firstChild, cap = capitoli(); libro.pagine = [];
  for (const k in cap) {
    libro.inizio[k] = libro.pagine.length; let tieni = []; corpo.innerHTML = '';
    for (const b of cap[k]) {
      corpo.innerHTML = tieni.concat(b).join('');
      if (tieni.length && corpo.scrollHeight > corpo.clientHeight + 1) { libro.pagine.push(tieni.join('')); tieni = []; }
      tieni.push(b);
    }
    libro.pagine.push(tieni.join(''));
  }
  libro.i = posto(pagina); disegna();
}
const posto = p => { const q = Math.max(0, Math.min(libro.pagine.length - 1, p)); return q - q % libro.per; };
const faccia = (n, lato) => `<div class="pagina ${lato}">${n !== null && libro.pagine[n] !== undefined ? `<div class="corpo">${libro.pagine[n]}</div><span class="num">${n + 1}</span>` : ''}</div>`;
// le pagine gia' lette passano dal mucchio di destra a quello di sinistra
function spessore(i) {
  const lette = i / Math.max(1, libro.pagine.length - 1), v = libro.volume.style, hd = 8 + (1 - lette) * ALTO, hs = 8 + lette * ALTO;
  v.setProperty('--hd', hd + 'px'); v.setProperty('--hs', hs + 'px'); v.setProperty('--hm', Math.max(hd, libro.per === 2 ? hs : 0) + 3 + 'px');
}

function disegna() {
  const { i, per } = libro; libro.strato.innerHTML = per === 2 ? faccia(i, 'sinistra') + faccia(i + 1, 'destra') : faccia(i, 'destra'); spessore(i);
  $('libro').setAttribute('aria-label', `Pagina ${i + 1} di ${libro.pagine.length}`);
  const [prima, dopo] = document.querySelectorAll('.gira'); prima.disabled = i === 0; dopo.disabled = i + per >= libro.pagine.length;
  const capOra = Object.keys(libro.inizio).filter(k => libro.inizio[k] < i + per).pop();
  document.querySelectorAll('[data-cap]').forEach(b => b.classList.toggle('ora', b.dataset.cap === capOra));
}

// Copertina: si apre all'inizio e si richiude prima di tornare al gioco
const fermoImmagine = () => !!VR.attiva || matchMedia('(prefers-reduced-motion:reduce)').matches;
function apriCopertina() {
  const v = libro.volume; if (fermoImmagine()) return v.classList.add('aperto'); v.classList.add('chiuso'); v.getBoundingClientRect();
  const L = libro; L.mossa = true; setTimeout(() => { if (libro === L) L.volume.classList.replace('chiuso', 'apre'); }, 260); setTimeout(() => { if (libro === L) { L.mossa = false; L.volume.classList.remove('apre'); L.volume.classList.add('aperto'); if (L.attesa !== undefined) { const p = L.attesa; L.attesa = undefined; giraA(p); } } }, 960); SUONI.effetto('pagina');
}
function chiudiDiario() {
  const L = libro; if (L.chiude) return; if (fermoImmagine()) return chiudi();
  clearTimeout(L.timer); if (L.foglio) { L.foglio = null; disegna(); } L.chiude = true; $('pannello').classList.add('saluta');
  const v = L.volume; if (L.per === 2) v.querySelector('.risguardo').innerHTML = faccia(L.i, 'sinistra');
  v.classList.remove('aperto', 'chiuso', 'apre'); v.classList.add('gira-copertina'); v.getBoundingClientRect(); v.classList.add('chiude'); spessore(0); SUONI.effetto('pagina');
  setTimeout(() => libro === L && SUONI.effetto('porta'), 680); setTimeout(() => libro === L && chiudi(), 1150);
}
const esci = () => (libro ? chiudiDiario() : chiudi());

// Un foglio che gira: davanti e dietro hanno le pagine giuste, sotto si vedono gia' quelle di arrivo.
function alza(j) {
  const { i, per } = libro, avanti = j > i, due = per === 2;
  libro.strato.innerHTML = (due ? faccia(avanti ? i : j, 'sinistra') + faccia(avanti ? j + 1 : i + 1, 'destra') : faccia(avanti ? j : i, 'destra'))
    + `<div class="foglio">${faccia(due ? (avanti ? i + 1 : j + 1) : avanti ? i : j, 'destra')}${faccia(due ? (avanti ? j : i) : null, 'sinistra')}</div>`;
  libro.foglio = { el: libro.strato.lastChild, j, avanti }; piega(0);
}
function piega(p) { const f = libro.foglio; f.p = p; f.el.style.transform = `translateZ(var(--hm)) rotateY(${-180 * (f.avanti ? p : 1 - p)}deg)`; }
function posaFoglio(gira) {
  const f = libro.foglio, L = libro; f.el.getBoundingClientRect(); f.el.classList.add('scorre'); piega(gira ? 1 : 0); f.chiude = true; f.gira = gira;
  f.fine = () => { clearTimeout(L.timer); if (libro !== L || L.foglio !== f) return; if (gira) L.i = f.j; L.foglio = null; disegna(); }; L.timer = setTimeout(f.fine, 430);
  if (gira) { SUONI.effetto('pagina'); spessore(f.j); }
}
// chi sfoglia in fretta non aspetta: la pagina che sta ancora girando arriva subito a posto
const paginaOra = () => (libro.mossa && libro.attesa !== undefined ? posto(libro.attesa) : libro.foglio && libro.foglio.chiude && libro.foglio.gira ? libro.foglio.j : libro.i);
function finisciFoglio() { const f = libro.foglio; if (!f) return; if (!f.chiude) posaFoglio(false); f.fine(); }
function giraA(p) {
  if (!libro || libro.chiude) return; if (libro.mossa) { libro.attesa = p; return; } // la copertina si sta aprendo: si gira appena ha finito
  finisciFoglio(); const j = posto(p); if (j === libro.i) return;
  if (fermoImmagine()) { libro.i = j; return disegna(); }
  alza(j); posaFoglio(true);
}
function sfoglia(L) {
  let t = null, mosso = false;
  L.addEventListener('pointerdown', e => { if (!libro || libro.chiude || (t && !e.isPrimary)) return; mosso = false; t = // un tocco nuovo vince sempre: se il dito di prima si e' perso fuori dal libro non blocca piu' niente
    { id: e.pointerId, x: e.clientX, y: e.clientY, ora: performance.now() }; });
  L.addEventListener('pointermove', e => {
    if (!t || e.pointerId !== t.id || !libro || libro.chiude) return; if (e.pointerType === 'mouse' && !e.buttons) return su(e); const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (libro.mossa) return; if (!libro.foglio || !t.preso) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return; finisciFoglio();
      const j = posto(libro.i + (dx < 0 ? libro.per : -libro.per)); mosso = true; if (j === libro.i) return;
      try { L.setPointerCapture(e.pointerId); } catch (x) { /* dito gia' sollevato */ } alza(j); t.preso = true;
    }
    const f = libro.foglio; if (!f.chiude) piega(Math.max(0, Math.min(1, (f.avanti ? -dx : dx) / (L.clientWidth * 0.85))));
  });
  const su = e => {
    if (!t || e.pointerId !== t.id) return; const veloce = performance.now() - t.ora < 350, preso = t.preso; t = null; const f = libro && libro.foglio;
    if (f && preso && !f.chiude) posaFoglio(e.type === 'pointerup' && (f.p > 0.35 || (veloce && f.p > 0.06)));
  };
  L.addEventListener('pointerup', su); L.addEventListener('pointercancel', su); L.addEventListener('lostpointercapture', e => { if (e.target === L) su(e); });
  L.addEventListener('click', e => { if (mosso) { e.stopPropagation(); e.preventDefault(); mosso = false; } }, true); // un trascinamento non preme i pulsanti
}
