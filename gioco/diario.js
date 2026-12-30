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
// Il diario ha tre parti: Adesso (il capitolo che stai vivendo), Capitoli (gli altri, e le storie), Cosa manca (quel che resta da scoprire).
const capFinito = n => COMPITI.some(c => c.capitolo === n && c.finale && st.fatti[c.id]);
const nomiCapitoli = () => STORIE.map(s => /^Capitolo (\d+): (.+)$/.exec(s.nome)).filter(Boolean).map(m => ({ n: +m[1], nome: m[2] }));
const capitoloOra = () => nomiCapitoli().find(q => !capFinito(q.n)) || null;
const SI = '<div class="riga si"><i>\u2713</i>', NO = '<div class="riga"><i>\u25CB</i>'; // fatto e da fare: segni veri, cosi' li dipinge anche il visore
const voceD = (t, s, cl = '') => `<div class="voce ${cl}"><b>${esc(t)}</b>${esc(s)}</div>`;
const luogoDi = o => { const r = o && stanzaIn(o.x, o.z); return r ? r.nome.split(',')[0] : ''; };
const nomeBreve = id => PERSONE[id].nome.split(',')[0];
function comeProseguire(c) { // che cosa serve per far andare avanti la storia: sempre una frase sola
  const prima = [].concat(c.dopo || []).filter(k => !st.fatti[k] && trovaCompito(k)).map(k => trovaCompito(k)).find(q => q.capitolo !== c.capitolo);
  if (prima) return `Prima finisci il compito «${prima.titolo}»: te lo dà ${nomeBreve(prima.da)}.`;
  if (c.g > gradoDi(st.punti)) return meritoDi(st.punti) > gradoDi(st.punti) ? `Per continuare ti serve un abito nuovo: vai da Fabrice, il sarto.` : `Per continuare devi diventare ${GRADI[c.g][0]}: ti mancano ${Math.max(0, GRADI[c.g][1] - st.punti)} punti. Fai i compiti che trovi qui sotto.`;
  const o = offerte()[c.da], d = luogoDi(PERSONE[c.da]); return `Vai da ${nomeBreve(c.da)}${d ? ` (${d})` : ''}.${o && o.id !== c.id ? ` Prima ti chiederà un altro compito: «${o.titolo}».` : ''}`;
}
function paginaAdesso() {
  const q = capitoloOra(), C = q ? COMPITI.filter(c => c.capitolo === q.n) : [], fatti = C.filter(c => st.fatti[c.id]), resta = C.filter(c => !st.fatti[c.id]), poi = resta[0], d = st.compito && trovaCompito(st.compito.id), off = offerte(), out = [];
  out.push(q ? `<h2>${esc(q.nome)}</h2>` : `<h2>${st.re ? 'Il tuo regno' : 'La corona'}</h2>`, ...(q ? [`<p class="quale">Capitolo ${q.n}</p>`] : []), '<h3>Che cosa devo fare</h3>');
  if (d) { let dove = ''; try { dove = luogoDi(posPasso(passoOra())); } catch (e) { /* passo senza un luogo */ }
    out.push(voceD($('mTesto').textContent || d.titolo, dove ? `Dove: ${dove}.` : '', 'ora'), `<p>Compito: ${esc(d.titolo)}. ${esc(nomeBreve(d.da))} ti ha detto: «${esc(d.testo)}»</p>`, '<button data-lascia="1">Abbandona il compito</button>'); }
  else if (poi) out.push(voceD(poi.titolo, comeProseguire(poi), 'ora'));
  else if (st.re) out.push('<p>Sei il Re: la storia è finita. Puoi rifare i compiti e cercare quello che manca.</p>');
  else out.push(voceD('Diventa Re', prontoRe() && off.re === INCORONAZIONE ? 'Il Re ti aspetta.' : 'I capitoli sono finiti. Guarda in «Cosa manca» che cosa serve per la corona.', 'ora'));
  if (q) {
    out.push(`<h3>Già fatto: ${fatti.length} di ${C.length}</h3>`, ...(fatti.length ? fatti.map(c => `${SI}${esc(c.titolo)}</div>`) : ['<p>Il capitolo comincia adesso.</p>']));
    const dopo = resta.filter(c => c !== poi && c !== d).length + (d && poi && d !== poi ? 1 : 0); if (dopo) out.push('<h3>Mi manca</h3>', `<p>${dopo === 1 ? 'Ancora un compito' : `Ancora ${dopo} compiti`} per finire il capitolo. ${dopo === 1 ? 'Lo scoprirai' : 'Li scoprirai'} andando avanti.</p>`);
  }
  const primaDi = poi && [].concat(poi.dopo || []), altri = d ? [] : Object.keys(off).filter(k => off[k] !== INCORONAZIONE && !off[k].capitolo && !(poi && (k === poi.da || primaDi.includes(off[k].id)))); /* quello che serve alla storia e' gia' scritto sopra */ if (altri.length) out.push('<h3>Se vuoi, intanto</h3>', '<p>Compiti fuori dalla storia: portano punti e monete.</p>', ...altri.map(k => `${NO}${esc(off[k].titolo)}: ${esc(nomeBreve(k))}, ${esc(luogoDi(PERSONE[k]))}</div>`));
  out.push(...borsaDiario()); return out;
}
function paginaCapitoli() {
  const N = nomiCapitoli(), ora = capitoloOra(), F = N.filter(q => capFinito(q.n)), resta = N.filter(q => !capFinito(q.n) && q !== ora && (!ora || q.n !== ora.n)), altre = capitoloStorie(true);
  return [`<h2>I capitoli</h2>`, `<p>Finiti: ${F.length} di ${N.length}.</p>`, ...(ora ? [`<div class="voce ora"><b>${ora.n}. ${esc(ora.nome)}</b>È il capitolo di adesso.</div>`] : []),
    ...(F.length ? ['<h3>Capitoli finiti</h3>', ...F.flatMap(q => { const t = RIASSUNTI[q.n - 1], k = t.indexOf('. ') + 1; return [`<div class="voce" style="border:0;padding:0"><b>${q.n}. ${esc(q.nome)}</b>${esc(t.slice(0, k))}</div>`, `<div class="voce">${esc(t.slice(k + 1))}</div>`]; })] : []), // in due pezzi: sui telefoni bassi continua alla pagina dopo
    ...(resta.length ? ['<h3>Capitoli da scoprire</h3>', ...resta.map(q => `${NO}${q.n}. ${esc(q.nome)}</div>`)] : []), ...altre, ...registro()];
}
function paginaManca() {
  const N = nomiCapitoli(), F = N.filter(q => capFinito(q.n)).length, S = STORIE.filter(s => s.cap.length && !/^Capitolo/.test(s.nome)), fin = S.filter(s => s.cap.every(c => st.fatti[c[0]])), visti = DETTAGLI.filter(q => st.dettagli.includes(q.id)), nS = Object.keys(SEGRETI).length, dove = {};
  for (const q of DETTAGLI) if (!st.dettagli.includes(q.id)) { const k = luogoDi(q) || 'Altri luoghi'; dove[k] = (dove[k] || 0) + 1; }
  const conto = (t, a, b) => `${a >= b ? SI : NO}${t}: ${a} di ${b}</div>`;
  return ['<h2>Cosa manca</h2>', conto('Capitoli', F, N.length), conto('Altre storie', fin.length, S.length), conto('Passaggi segreti', st.segreti.length, nS), conto('Dettagli', visti.length, DETTAGLI.length),
    ...(st.re ? [] : ['<h3>Per diventare Re</h3>', conto('Compiti', Math.min(compitiFatti(), quotaCorona()), quotaCorona()), conto('Punti', Math.min(st.punti, GRADI[8][1]), GRADI[8][1]), `${st.abito >= 7 ? SI : NO}L'abito da ${GRADI[7][0]}</div>`, `${st.fatti.c10_8 ? SI : NO}L'ultima cena del capitolo 10</div>`, `${st.fatti.consiglio ? SI : NO}Il Consiglio del Re</div>`]),
    ...(fin.length < S.length ? ['<h3>Storie da finire</h3>', ...S.filter(s => !fin.includes(s)).map(s => voceD(s.nome, s.cap.some(c => st.fatti[c[0]]) ? 'È cominciata: continua.' : s.inizio))] : []),
    ...(st.segreti.length < nS ? ['<h3>Passaggi da scoprire</h3>', ...Object.keys(SEGRETI).filter(k => !st.segreti.includes(k)).map(k => `${NO}${esc(SEGRETI[k][1])}</div>`)] : []),
    ...(st.segreti.length ? ['<h3>Passaggi trovati</h3>', ...Object.keys(SEGRETI).filter(k => st.segreti.includes(k)).map(k => `${SI}${esc(SEGRETI[k][0])}</div>`)] : []),
    ...(visti.length < DETTAGLI.length ? ['<h3>Dettagli da trovare</h3>', '<p>Cerca le stelle dorate in questi luoghi.</p>', ...Object.keys(dove).map(k => `${NO}${esc(k)}: ${dove[k]}</div>`)] : []),
    ...(visti.length ? ['<h3>Dettagli trovati</h3>', `<p>Toccane uno per rileggerlo. Il simbolo${VIDEO} indica un video.</p>`, ...visti.map(q => `<button data-d="${q.id}">${esc(q.nome)}${q.video ? VIDEO : ''}</button>`)] : [])];
}

// Ogni parte e' una lista di blocchi; una parte comincia sempre su una pagina nuova.
function capitoli() {
  return {
    titolo: [`<div class="frontespizio"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 60 4 18l25 20L60 4l31 34 25-20-6 42zM10 62h100v6H10z"/></svg><h2>Diario di ${esc(st.nome)}</h2><p>${esc(GRADI[gradoDi(st.punti)][0])} a Versailles</p><p>${st.punti} punti</p></div>`],
    adesso: paginaAdesso(), trama: paginaCapitoli(), manca: paginaManca()
  };
}

// Il registro dei compiti: riusciti e no, punti presi e persi, e la possibilita' di rifarli
function registro() {
  const ora = st.compito && st.compito.id, righe = Object.keys(st.esiti).filter(id => id !== ora && trovaCompito(id)).map(id => ({ ...st.esiti[id], d: trovaCompito(id) })).sort((a, b) => a.fatto - b.fatto || b.ts - a.ts);
  if (!righe.length) return [];
  return ['<h3 class="registro">Compiti fatti e da rifare</h3>', ...righe.map(r => `<div class="voce esito"><span><b>${esc(r.d.titolo)}</b><i class="${r.fatto ? 'si' : 'no'}">${r.fatto ? 'Riuscito' : 'Non riuscito'}</i>${r.presi ? ' <em class="si">+' + r.presi + '</em>' : ''}${r.persi ? ' <em class="no">−' + r.persi + '</em>' : ''}${r.presi || r.persi ? ' punti' : ''}</span>${!ora && (!r.fatto || !r.d.unico) ? `<button data-rifai="${r.d.id}">Rifai</button>` : ''}</div>`)];
}

function apriDiario(pagina = 1) {
  ANTICO.prepara(); if (!document.fonts.check('italic 18px Corsivo')) document.fonts.load('italic 18px Corsivo').then(() => { if (libro && !libro.chiude && !libro.mossa && !libro.foglio) { const i = libro.i; impagina(i); if (libro.volume) libro.volume.classList.add('aperto'); } }).catch(() => {}); // se la scrittura arriva dopo, si rimisurano le pagine
  pannello(`<div class="segnalibri"><button data-cap="adesso">Adesso</button><button data-cap="trama">Capitoli</button><button data-cap="manca">Cosa manca</button></div>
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
  L.innerHTML = `<div class="volume"><div class="piatto sin"></div><div class="piatto des"></div><div class="blocchi"><i class="taglio sin"></i><i class="base sin"></i><i class="taglio des"></i><i class="base des"></i></div><div class="strato"></div><i class="nastro"></i>
  <div class="copertina"><div class="fronte"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 60 4 18l25 20L60 4l31 34 25-20-6 42zM10 62h100v6H10z"/></svg><b>Diario</b><span>${esc(st.nome)}</span></div><div class="risguardo">${faccia(null, 'sinistra')}</div></div></div>`;
  libro.volume = L.firstChild; libro.strato = L.querySelector('.strato');
  const prova = document.createElement('div'); prova.className = 'pagina destra'; prova.style.visibility = 'hidden'; prova.innerHTML = '<div class="corpo"></div>'; libro.strato.append(prova);
  const corpo = prova.firstChild, cap = capitoli(); libro.pagine = [];
  for (const k in cap) { cap[k] = cap[k].map(b => ANTICO.adorna(b));
    libro.inizio[k] = libro.pagine.length; let tieni = []; corpo.innerHTML = '';
    for (const b of cap[k]) {
      corpo.innerHTML = tieni.concat(b).join('');
      if (tieni.length && corpo.scrollHeight > corpo.clientHeight + 1) { const solo = tieni.length > 1 && /^<h3/.test(tieni[tieni.length - 1]) ? [tieni.pop()] : []; libro.pagine.push(tieni.join('')); tieni = solo; } // un titolo non resta mai solo in fondo alla pagina
      tieni.push(b);
    }
    libro.pagine.push(tieni.join(''));
  }
  libro.i = posto(pagina); disegna(); if (due) L.querySelector('.risguardo').innerHTML = faccia(libro.i, 'sinistra'); /* la copertina, aprendosi, porta gia' la pagina di sinistra */
}
const posto = p => { const q = Math.max(0, Math.min(libro.pagine.length - 1, p)); return q - q % libro.per; };
const faccia = (n, lato) => `<div class="pagina ${lato}">${n !== null && libro.pagine[n] !== undefined ? `<div class="corpo">${libro.pagine[n]}</div><span class="num">${n + 1}</span>` : ''}</div>`;
// le pagine gia' lette passano dal mucchio di destra a quello di sinistra
const mucchi = i => { const lette = i / Math.max(1, libro.pagine.length - 1); const h = libro.per === 2 ? 8 + ALTO / 2 : 8 + (1 - lette) * ALTO; return [h, h]; }; // i due mucchi sono alti uguali, se no sul dorso le pagine sembrano staccate
function spessore(i) {
  const v = libro.volume.style, [hd, hs] = mucchi(i);
  v.setProperty('--hd', hd + 'px'); v.setProperty('--hs', hs + 'px'); v.setProperty('--hm', Math.max(hd, hs) + 3 + 'px');
}

function disegna() {
  const { i, per } = libro; libro.strato.innerHTML = per === 2 ? faccia(i, 'sinistra') + faccia(i + 1, 'destra') : faccia(null, 'sinistra') + faccia(i, 'destra'); spessore(i);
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
  libro.strato.innerHTML = (due ? faccia(avanti ? i : j, 'sinistra') + faccia(avanti ? j + 1 : i + 1, 'destra') : faccia(null, 'sinistra') + faccia(avanti ? j : i, 'destra'))
    + `<div class="foglio">${faccia(due ? (avanti ? i + 1 : j + 1) : avanti ? i : j, 'destra')}${faccia(due ? (avanti ? j : i) : null, 'sinistra')}</div>`;
  libro.foglio = { el: libro.strato.lastChild, j, avanti, des: Math.max(mucchi(i)[0], mucchi(j)[0]) + 3, sin: Math.max(mucchi(i)[1], mucchi(j)[1]) + 3 }; piega(0);
}
function piega(p) { const f = libro.foglio, q = f.avanti ? p : 1 - p; f.p = p; f.el.style.transform = `translateZ(${f.des * (1 - q) + f.sin * q}px) rotateY(${-180 * q}deg)`; } // parte dal mucchio di destra e si posa su quello di sinistra. Altezze in numeri: con --hd e --hs, che cambiano intanto, il movimento ripartiva a ogni immagine e poi scattava
const GIRO = 1100; // quanto dura una pagina che gira: abbastanza da vedere il foglio alzarsi, voltarsi e posarsi. Lasciata a meta' col dito fa solo la strada che manca
function posaFoglio(gira) {
  const f = libro.foglio, L = libro, dura = Math.round(Math.max(260, GIRO * (gira ? 1 - f.p : f.p))); f.el.style.setProperty('--gira', dura + 'ms'); f.el.getBoundingClientRect(); f.el.classList.add('scorre'); piega(gira ? 1 : 0); f.chiude = true; f.gira = gira;
  f.fine = () => { clearTimeout(L.timer); if (libro !== L || L.foglio !== f) return; if (gira) L.i = f.j; L.foglio = null; disegna(); }; L.timer = setTimeout(f.fine, dura + 20);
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
