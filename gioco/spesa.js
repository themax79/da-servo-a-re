// SPESA: comprare davvero alle quattro bancarelle del villaggio. La borsa conta i soldi (venti facevano una lira);
// ogni mercante vede la livrea del palazzo e spara alto, poi si contratta: ogni frase sposta la barra del convincimento, e a ognuno piacciono frasi diverse. I mercanti e i prezzi sono inventati per il gioco.
// Un passo { t: 'spesa', lista, cosa, soldi } manda a comprare; quello che si compra per conto proprio finisce nel cesto e si regala.
const soldi = n => `${n} ${n === 1 ? 'soldo' : 'soldi'}`, CESTO_MAX = 5, SPESA_AIUTO = 8;
// merci: prezzo onesto, [il pezzo buono, quello cattivo], che cosa non va in quello cattivo
const BANCHI = {
  perrine: { qui: { x: 194, z: 30.9 }, carica: 1.45, pazienza: 3, richiama: 0.35, saluto: 'Buongiorno, bella livrea! Munto stamattina, raccolto stamattina, e stagionato quanto basta.',
    offeso: 'Oh. La mia mucca si offenderebbe, a sentire questa cifra.', no: 'Non posso, caro. Ho quattro figlie e una mucca golosa.', ultimo: 'Questo è l\'ultimo prezzo, e te lo faccio col sorriso.', torna: 'Aspetta, aspetta! Non sopporto di vederti andare via a mani vuote.', via: 'Vai pure, caro. Il latte lo beve il gatto.', si: 'Affare fatto. Tienilo dritto, mi raccomando.',
    // premurosa e golosa di chiacchiere: la commuovono i guai degli altri; guai a parlar male della sua roba o a nominare gli altri banchi
    gusti: { complimento: 17, difetto: -13, contanti: 4, altrove: -21, pieta: 22, scherzo: 12, cliente: 9 },
    dice: { complimento: 'Oh, che parole gentili! La mia mucca arrossirebbe.', difetto: 'Come sarebbe? L\'ho scelto io stamattina, uno per uno.', contanti: 'I soldi sono soldi, caro. Ma non corro dietro a nessuno.', altrove: 'Ah, sì? E allora vai da loro, se sono tanto bravi.', pieta: 'Povera creatura. Anche le mie figlie hanno sempre fame.', scherzo: 'Ma senti che lingua! Mi fai ridere, e quando rido sbaglio i conti.', cliente: 'Se torni davvero, ti tengo da parte il meglio.' },
    ripeti: 'Questo me l\'hai già detto, caro.', vinto: 'E va bene, mi hai conquistata. Al prezzo che faccio a mia sorella.', rotto: 'Adesso basta. Il prezzo è quello, e il sorriso è finito.', gaffe: 'Oh, che vergogna! Hai ragione. Prendi quest\'altro, è quello buono.',
    oggi: [['Che mattinata! Ho una gran voglia di fare due chiacchiere.', { scherzo: 8, complimento: 3 }], ['Scusami, ho una figlia con la febbre e la testa altrove.', { pieta: 6, scherzo: -20, contanti: 12 }]],
    merci: { 'latte fresco': [4, ['La brocca tiepida, con la schiuma', 'La brocca con il velo giallo'], 'Il latte è già acido'], uova: [5, ['Le uova che affondano nell\'acqua', 'Le uova che galleggiano nell\'acqua'], 'Le uova che galleggiano sono vecchie'], 'formaggio stagionato': [9, ['La forma dalla crosta asciutta', 'La forma che trasuda e si affloscia'], 'Dentro il formaggio c\'è già un inquilino'] } },
  toussaint: { qui: { x: 194, z: 35.6 }, carica: 2, pazienza: 4, richiama: 0.8, saluto: 'Ah, il palazzo! Per il Re, solo il meglio. Al prezzo di un re, naturalmente.',
    offeso: 'Mi strappi il cuore! E poi ci pianti sopra una rapa!', no: 'Così mi rovini! Però mi piaci. Dai, un passo ciascuno.', ultimo: 'Basta, mi hai sfinito. Più giù c\'è solo la terra.', torna: 'Fermo lì! Chi se ne va senza contrattare due volte mi offende.', via: 'E va bene, vai! Tanto torni. Tornano tutti.', si: 'Preso! Non dire a nessuno quanto l\'hai pagato.',
    // teatrale: per lui contrattare e' uno spettacolo, vuole battute e sfide; le lusinghe e i piagnistei lo annoiano
    gusti: { complimento: -9, difetto: 12, contanti: 3, altrove: 16, pieta: -15, scherzo: 22, cliente: 6 },
    dice: { complimento: 'Le lusinghe! Le uso io, coi clienti. Con me non attaccano.', difetto: 'Ha l\'occhio fino, il palazzo! Così mi piace, combatti!', contanti: 'Subito? E dove sarebbe il divertimento?', altrove: 'Traditore! Però rispondi bene. Vediamo, vediamo.', pieta: 'Non piangere sulle mie carote, che poi sanno di sale.', scherzo: 'Ah! Questa la racconto stasera alla locanda!', cliente: 'Tornano tutti, da Toussaint. Ma fa piacere sentirlo.' },
    ripeti: 'La stessa battuta due volte? A teatro ti fischierebbero.', vinto: 'Mi arrendo! Era da Pasqua che non mi divertivo così.', rotto: 'Il sipario è calato! Prezzo pieno, e niente bis.', gaffe: 'Mi hai scoperto! Bravo occhio. Tieni, questo è quello che mangio io.',
    oggi: [['Oggi sono in forma! Avanti, stupiscimi.', { scherzo: 5, altrove: 4 }], ['Ho mal di schiena e poca voglia di recitare.', { scherzo: -28, pieta: 24, contanti: 8 }]],
    merci: { carote: [3, ['Il mazzo con il ciuffo verde', 'Il mazzo che si piega come una corda'], 'Le carote sono molli'], cavolo: [4, ['Il cavolo sodo, che scricchiola', 'Il cavolo leggero, con i buchini'], 'Nel cavolo abita una famiglia di bruchi'], 'mele rosse': [5, ['Le mele opache, dure al tatto', 'Le mele lucidissime, un po\' molli'], 'Le mele erano lucidate per nascondere le ammaccature'] } },
  marthe: { qui: { x: 201, z: 30.9 }, carica: 1.8, pazienza: 2, richiama: 0.5, saluto: 'Pesce! Pesce fresco! Non toccare se non compri, e non annusare se non ti fidi!',
    offeso: 'Con quella cifra ti do la lisca. E devi pure ringraziare!', no: 'Più su, giovanotto. È arrivato di notte, col ghiaccio e coi cavalli di posta.', ultimo: 'Ultimo prezzo. Il pesce non ha tempo da perdere, e io nemmeno.', torna: 'E dove vai? Torna qui, testone!', via: 'Vai, vai! Mangia cavoli!', si: 'Avvolto e pagato. Il prossimo!',
    // brusca e di fretta: vuole soldi in mano e parole corte; i complimenti le sembrano una presa in giro
    gusti: { complimento: -19, difetto: 10, contanti: 23, altrove: -12, pieta: -13, scherzo: -8, cliente: 15 },
    dice: { complimento: 'Il miele tienilo per le dame. Io vendo pesce.', difetto: 'Mh. Almeno il pesce lo sai guardare.', contanti: 'Ecco, così si parla! Meno fiato e più monete.', altrove: 'E vai altrove! C\'è la fila, qui dietro.', pieta: 'Abbiamo fame tutti. Anche io.', scherzo: 'Il pesce puzza prima che tu finisca la storiella.', cliente: 'Tutte le settimane? Questo mi interessa.' },
    ripeti: 'Hai le orecchie tappate? Ho già risposto.', vinto: 'Prendilo e corri, prima che cambi idea.', rotto: 'Ho finito la pazienza! Prezzo pieno, o aria!', gaffe: 'Shh! Abbassa la voce. Prendi questo, è di stanotte.',
    oggi: [['Sbrigati, che il ghiaccio si scioglie.', { contanti: 5, scherzo: -6 }], ['Ho venduto tutte le ostriche al primo cuoco del Re. Oggi sorrido perfino io.', { scherzo: 22, complimento: 16 }]],
    merci: { sogliola: [10, ['La sogliola dall\'occhio lucido', 'La sogliola dall\'occhio opaco'], 'La sogliola è di ieri. O dell\'altro ieri'], aringhe: [5, ['Le aringhe d\'argento, sode', 'Le aringhe grigie, con la pancia aperta'], 'Le aringhe si sentono da qui a Parigi'], cozze: [6, ['Le cozze ben chiuse', 'Le cozze già aperte'], 'Le cozze aperte non si mangiano: vanno buttate'] } },
  blaise: { qui: { x: 219.5, z: 31.5 }, carica: 1.6, pazienza: 3, richiama: 0.6, saluto: 'Vasi miei, pane di mia moglie. Se si rompe qualcosa, di solito è il pane.',
    offeso: 'A quel prezzo ti vendo il buco del vaso.', no: 'Troppo poco. L\'argilla non si impasta da sola.', ultimo: 'Mia moglie mi guarda. Meno di così non posso.', torna: 'Piano, piano. Parliamone. Tanto oggi non piove.', via: 'Come vuoi. I vasi sanno aspettare.', si: 'Tuo. Trattalo come se fosse di vetro.',
    // lento e fiero del suo lavoro: si parla dei suoi vasi con rispetto, senza fretta; chi trova difetti lo ferisce
    gusti: { complimento: 18, difetto: -19, contanti: -7, altrove: -12, pieta: 8, scherzo: 5, cliente: 22 },
    dice: { complimento: 'Si vede che hai occhio. Ci ho messo tre giorni.', difetto: 'Un difetto? Quello è il segno del mio pollice.', contanti: 'Che fretta c\'è? L\'argilla mi ha insegnato ad aspettare.', altrove: 'Gli altri comprano gli stampi. Io ho le mani.', pieta: 'Lo so com\'è. Il primo inverno mangiavo dalle mie ciotole vuote.', scherzo: 'Eh. Carina. Mia moglie ne sa una meglio.', cliente: 'Un cliente che torna vale più di dieci che passano.' },
    ripeti: 'Me lo ricordo. L\'hai detto un momento fa.', vinto: 'Mi hai preso per il verso giusto. Al prezzo degli amici.', rotto: 'Mi hai offeso le mani. Adesso il prezzo è di pietra.', gaffe: 'Hai ragione, questo non doveva uscire dal forno. Tieni quello buono.',
    oggi: [['Stamattina il forno ha cotto come si deve.', { complimento: 6 }], ['Mia moglie dice che mi faccio incantare dalle belle parole. Vedremo.', { complimento: -24, contanti: 20 }]],
    merci: { 'brocca smaltata': [8, ['La brocca che suona come una campana', 'La brocca che fa un rumore sordo'], 'La brocca ha una crepa sottile sul fondo'], 'pane scuro': [4, ['La pagnotta che suona vuota, sotto', 'La pagnotta pesante e umida'], 'Il pane è crudo nel mezzo'], ciotola: [3, ['La ciotola che non balla sul tavolo', 'La ciotola che dondola'], 'La ciotola è storta e rovescia la zuppa'] } }
};
// frasi di tutti i mercanti; i prezzi cambiano ogni volta, percio' la voce dice la frase e la cifra resta scritta
const AL_BANCO = { due: 'Ne ho due. Guarda, tocca, scegli.', prezzo: 'Per te? Un prezzo di favore.', freddo: 'Ah, sei di nuovo qui. Oggi con te non contratto più.', pieno: 'E dove lo metti? Il tuo cesto è già pieno.', aiuto: 'Schiena robusta! Questi te li sei guadagnati.' }, PER_ME = 'Per me? Che cos\'è?';
// quello che puoi dire al banco: ogni volta te ne vengono in mente tre
const TRATTA = {
  complimento: ['Merce così bella non l\'ho vista nemmeno a palazzo', 'Si vede che il mestiere lo conoscete'], difetto: ['A guardarlo bene, questo non mi convince', 'Qui c\'è qualcosa che non va, guardate'],
  contanti: ['Pago subito, moneta sonante', 'Ho i soldi in mano e poco tempo'], altrove: ['A un altro banco lo fanno a meno', 'Allora do un\'occhiata dagli altri'],
  pieta: ['Ho una paga da fame, venitemi incontro', 'Se spendo tutto qui, stasera non ceno'], scherzo: ['Per questa cifra, lo cucinate anche?', 'E il Re lo sa, che costate più di lui?'],
  cliente: ['Se mi trattate bene, torno tutte le settimane', 'A palazzo parlerò bene del vostro banco']
};
const UMORI = [[0.16, 'Sta per offendersi'], [0.36, 'Non si fida'], [0.6, 'Ci sta pensando'], [0.84, 'Si sta convincendo'], [2, 'Quasi fatta']];
const bancoCon = m => Object.keys(BANCHI).find(k => BANCHI[k].merci[m]);
Object.assign(PERSONE, {
  perrine: { nome: 'Perrine', ruolo: 'lattaia del mercato', x: 193.45, z: 28.2, ry: 0, asp: { donna: true, abito: 0x5f7f9a, sotto: 0xf0e6d2, capelli: 0xb07a3c, cuffia: true, scialle: 0xf0e2c0, grembiale: 0xf2ead8, dettagli: 0xe6dcc0, viso: { eta: 0.15, pieno: 0.7, rosso: 0.8, naso: 0.9, mento: 0.9, guance: 1.1, sorriso: 1.2, bocca: 1.05 }, stazza: 1.04 }, frasi: [BANCHI.perrine.saluto] },
  toussaint: { nome: 'Toussaint', ruolo: 'ortolano del mercato', x: 194, z: 38.3, ry: S, asp: { abito: 0x5f7a45, brache: 0x5a4a3a, corti: true, capelli: 0x6a4a2c, cappello: 0xb8954a, grembiule: true, gile: 0xc9a865, dettagli: 0x8a7a5a, baffi: true, viso: { eta: 0.45, pieno: 0.7, rosso: 0.8, naso: 1.15, nasoL: 1.2, sorriso: 1.2, ciglio: 1.2, occhi: 1.26 }, stazza: 1.1 }, frasi: [BANCHI.toussaint.saluto] },
  marthe: { nome: 'Marthe', ruolo: 'pescivendola del mercato', x: 200.5, z: 28.2, ry: 0, asp: { donna: true, abito: 0x3f5f7a, sotto: 0xd8d0c0, capelli: 0x4a2f1e, cuffia: true, capo: 'corona', scialle: 0x8a3a34, grembiale: 0xb8c4c8, dettagli: 0xc8ccd2, viso: { eta: 0.4, pieno: 0.6, rosso: 0.9, naso: 1.05, nasoL: 1.08, mascella: 1.08, doppio: 0.3, bocca: 1.15, sorriso: 0.4, ciglio: 1.25, cipiglio: 0.4 }, stazza: 1.12 }, frasi: [BANCHI.marthe.saluto] },
  blaise: { nome: 'Blaise', ruolo: 'vasaio del mercato', x: 219.5, z: 28.8, ry: 0, asp: { abito: 0x8a5a3a, brache: 0x4a3a2e, corti: true, capelli: 0x9a8f80, grembiule: true, gile: 0xa8907a, dettagli: 0xb0a898, viso: { eta: 0.7, scavato: 0.4, naso: 1.1, nasoL: 1.1, sorriso: 0.6, ciglio: 1.2, ispido: 0.4, occhi: 1.22 }, stempiato: true }, frasi: [BANCHI.blaise.saluto] }
});

// ---------------- La borsa ----------------
function guadagna(n) { if (n) st.soldi += n; } // la moneta col numero compare da sola in alto: vedi GUADAGNI
// Chi manda a fare la spesa da' i soldi una volta sola; se il compito si lascia o si ricomincia, quelli avanzati tornano indietro.
function daiPaga(p) { const c = st.compito; if (c.paga === undefined) { c.paga = p.soldi; guadagna(p.soldi); } }
function rendiPaga() { const c = st.compito; if (c && c.paga) { st.soldi -= Math.min(st.soldi, c.paga); c.paga = 0; } }
const mancaSpesa = p => p.lista.filter(m => !st.compito.usati.includes(m));
const posSpesa = p => BANCHI[bancoCon((st.compito ? mancaSpesa(p)[0] : null) || p.lista[0])].qui;
const testoSpesa = p => `${p.lista.length > 1 ? ` (${st.compito.usati.length} di ${p.lista.length})` : ''}. Hai ${soldi(st.soldi)}`;
const inSpesa = () => { const p = passoOra(); return p && p.t === 'spesa' ? p : null; };
function azioniSpesa(out, p, agg) {
  const cerca = inSpesa() ? mancaSpesa(p) : [];
  for (const k in BANCHI) { // davanti al banco si compra stando vicini, ma guardando il mercante
    if (stanzaIn(PERSONE[k].x, PERSONE[k].z) !== stanzaOra) continue; const testo = `Compra da ${PERSONE[k].nome}`, f = () => IMPREVISTI.apri(k) || apriBanco(k), serve = cerca.some(m => BANCHI[k].merci[m]), d = dista(BANCHI[k].qui);
    if (d < 1.5 && guardo(PERSONE[k])) out.push({ testo, f, o: PERSONE[k], v: d - (serve ? 4.5 : 0.8) }); else agg(PERSONE[k], 4.6, testo, f, serve ? 3 : 0.6);
  }
}

// ---------------- Al banco ----------------
let tratta = null;
const maiuscola = t => t[0].toUpperCase() + t.slice(1);
function apriBanco(id, testo) {
  const B = BANCHI[id], p = inSpesa(); if (p) daiPaga(p); const manca = p ? mancaSpesa(p) : [];
  const merci = Object.keys(B.merci).filter(m => !(m === 'pane scuro' && st.compito && st.compito.id === 'c2_14')); // quel giorno il pane al mercato non c'e'
  parlato(id, PERSONE[id].nome, testo || B.saluto, merci.map(m => risposta(maiuscola(m) + (manca.includes(m) ? ' (in lista)' : ''), `data-m="${esc(m)}"`, manca.includes(m))).join('') + risposta('A presto', 'data-chiudi="1"', false), b => {
    if (!b.dataset.m) return; if (!manca.includes(b.dataset.m) && st.cesto.length >= CESTO_MAX) return apriBanco(id, AL_BANCO.pieno); scegliPezzo(id, b.dataset.m);
  }, { nota: `Hai ${MONETA}${st.soldi}` });
}
const ricordo = id => { if (!st.mercanti || typeof st.mercanti !== 'object') st.mercanti = {}; return Math.max(-2, Math.min(2, Number(st.mercanti[id]) || 0)); }; // come vi siete lasciati l'ultima volta
const ricorda = (id, n) => { const v = ricordo(id) + n; st.mercanti[id] = Math.max(-2, Math.min(2, v)); };
function scegliPezzo(id, m) { // prima si guarda la merce: uno dei due pezzi non va bene
  const B = BANCHI[id], [prezzo, pezzi] = B.merci[m], giro = caso(2);
  parlato(id, PERSONE[id].nome, AL_BANCO.due, [giro, 1 - giro].map(i => risposta(pezzi[i], `data-z="${i}"`, false)).join('') + risposta('Fammi vedere altro', 'data-su="1"', false), b => {
    if (b.dataset.su) return apriBanco(id); if (b.dataset.z === undefined) return;
    const minimo = Math.max(1, Math.round(prezzo * (0.8 + Math.random() * 0.25))), freddo = (B.freddo || 0) > tempoTot; if (!B.giorno || B.giorno.fino < tempoTot) B.giorno = { q: B.oggi[caso(B.oggi.length)], fino: tempoTot + 420 }; // l'umore del giorno
    tratta = { id, m, buono: b.dataset.z === '0', minimo, alto: Math.max(minimo + 2, Math.round(prezzo * B.carica)), umore: 0.5 + 0.06 * ricordo(id), prima: null, dette: [], giri: 0, offerte: 0, fermo: freddo, tirato: freddo };
    contratta(freddo ? AL_BANCO.freddo : B.giorno.q[0]);
  }, { nota: 'Scegli bene: quello che compri non si cambia' });
}
const prezzoOra = t => Math.min(t.tetto || 1e9, Math.round(t.minimo + (t.alto - t.minimo) * Math.max(0, Math.min(1, (1 - t.umore) / 0.5))));
function barraTratta(t) { // da rossa a verde; accanto, a parole, che cosa gli passa per la testa
  const n = Math.max(0, Math.min(12, Math.round(t.umore * 12))), k = t.umore < 0.36 ? 'r' : t.umore < 0.64 ? 'g' : 'v', d = t.prima === null ? 0 : t.umore - t.prima, testo = t.rotto ? 'Si è offeso' : t.vinto ? 'Convinto' : UMORI.find(u => t.umore < u[0])[1]; // il segno vale anche per chi non distingue i colori
  return `<span class="umore ${k}" role="img" aria-label="${testo}">${Array.from({ length: 12 }, (_, i) => `<i${i < n ? ' class="p"' : ''}></i>`).join('')}</span><span class="pensa">${testo.replace('offeso', PERSONE[t.id].asp.donna ? 'offesa' : 'offeso').replace('Convinto', PERSONE[t.id].asp.donna ? 'Convinta' : 'Convinto')}${Math.abs(d) > 0.004 ? (d > 0 ? ' ▲' : ' ▼') : ''}</span>`;
}
function treFrasi(t) { // una che gli va a genio, una che lo irrita, una qualsiasi: mai le stesse di un momento fa, se si puo'
  const B = BANCHI[t.id], P = k => B.gusti[k] + (B.giorno.q[1][k] || 0), nuove = Object.keys(TRATTA).filter(k => !t.dette.includes(k)), base = nuove.length > 2 ? nuove : Object.keys(TRATTA).filter(k => k !== t.dette[t.dette.length - 1]), M = base.sort(() => Math.random() - 0.5), out = [M.find(k => P(k) > 8), M.find(k => P(k) < 0)].filter(Boolean);
  for (const k of M) if (out.length < 3 && !out.includes(k)) out.push(k); return out.sort(() => Math.random() - 0.5);
}
function contratta(voce) { // la frase del mercante, il prezzo di adesso, la barra e quello che puoi dire
  const t = tratta, c = (t.chiede = prezzoOra(t)), corto = st.soldi < c, n = Math.max(1, Math.round(c * 0.62)), aiuta = corto && inSpesa();
  if (!t.fermo && !t.frasi) t.frasi = treFrasi(t).map(k => [k, TRATTA[k][caso(2)]]);
  parlato(t.id, PERSONE[t.id].nome, `${voce} ${maiuscola(soldi(c)).replace(' ', '\u00a0')}.`, (t.fermo ? '' : t.frasi.map(([k, q]) => risposta(q, `data-f="${k}"`, false)).join('')) + (corto ? '' : risposta(`Pago ${c}`, `data-o="${c}" aria-label="Pago ${soldi(c)}"`)) + (!t.fermo && n < c && n <= st.soldi ? risposta(`Offro ${n}`, `data-o="${n}" aria-label="Offro ${soldi(n)}"`, false) : '') + (aiuta ? risposta('Ti aiuto a scaricare', 'data-aiuta="1"', t.fermo) : '') + risposta(t.fermo ? 'Lascio' : 'Vado via', 'data-via="1"', false), b => {
    if (b.dataset.aiuta) { st.soldi += SPESA_AIUTO; st.compito.tempo = Math.max(15, st.compito.tempo - 20); SUONI.effetto('prendi'); hud(); salva(); return contratta(AL_BANCO.aiuto); }
    if (b.dataset.f) return convinci(b.dataset.f); if (b.dataset.via) return meNeVado(); if (b.dataset.o) offri(+b.dataset.o);
  }, { voce, testa: barraTratta(t), nota: `<span class="giu">${barraTratta(t)}</span>${maiuscola(t.m)}. Hai ${MONETA}${st.soldi}` }); $('pannello').classList.add('tratta');
}
function muoviUmore(d, voce) { // d: di quanto si convince (o si irrita)
  const t = tratta, B = BANCHI[t.id], fig = GENTE[t.id] && GENTE[t.id].g.userData.fig; t.prima = t.umore; t.umore = Math.max(0, Math.min(1, t.umore + d)); t.giri++; t.frasi = null; if (fig) fig.cenno = { si: d > 0, t: 0 }; SUONI.effetto(d > 0 ? 'prendi' : 'male');
  if (t.umore <= 0.02) { t.umore = 0; t.fermo = t.tirato = t.rotto = true; t.tetto = 0; ricorda(t.id, -1); B.freddo = tempoTot + 40; voce = B.rotto; }
  else if (t.umore >= 0.98) { t.umore = 1; t.fermo = t.tirato = t.vinto = true; ricorda(t.id, 1); SUONI.effetto('bene'); voce = B.vinto; }
  else if (t.giri >= B.pazienza + 3) { t.fermo = t.tirato = true; voce = B.ultimo; }
  salva(); contratta(voce);
}
function convinci(k) {
  const t = tratta, B = BANCHI[t.id], gia = t.dette.includes(k); t.dette.push(k);
  if (k === 'difetto' && !t.buono) { t.buono = true; return muoviUmore(0.26, B.gaffe); } // il pezzo era davvero cattivo: lo cambia, e si vergogna
  const q = B.gusti[k] + (B.giorno.q[1][k] || 0) + (Math.random() * 6 - 3); if (gia) return muoviUmore(Math.min(0, q / 200) - 0.07, B.ripeti); muoviUmore(q < 0 ? q / 72 : q / 100, B.dice[k]); // un passo falso pesa piu' di uno buono
}
function offri(n) {
  const t = tratta, B = BANCHI[t.id]; if (n >= t.chiede || (n >= t.minimo && t.umore >= 0.6)) return compra(n);
  t.offerte++; if (n < t.minimo * 0.72) return muoviUmore(-0.19, B.offeso); t.tetto = Math.max(t.minimo + 1, Math.round((t.chiede + Math.max(n, t.minimo)) / 2)); muoviUmore((n >= t.minimo ? 0.06 : -0.03) - 0.07 * (t.offerte - 1), B.no); // un'offerta seria piace, insistere no
}
function meNeVado() { // il vecchio trucco: piu' e' convinto, piu' facilmente ti richiama
  const t = tratta, B = BANCHI[t.id]; if (t.fermo || t.tirato) { tratta = null; chiudi(); return; }
  t.tirato = true; if (Math.random() < B.richiama * (0.5 + t.umore)) return muoviUmore(0.14, B.torna);
  B.freddo = tempoTot + 40; tratta = null; chiudi(); parola(PERSONE[t.id].nome, B.via, t.id);
}
function compra(n) {
  const t = tratta, B = BANCHI[t.id], p = inSpesa(), lista = p && mancaSpesa(p).includes(t.m), paga = (p && st.compito.paga) || 0;
  if (!lista && n > st.soldi - paga) { avviso(`Gli altri soldi sono per la spesa. Di tuo hai ${soldi(st.soldi - paga)}`, 'male'); return contratta(AL_BANCO.prezzo); }
  tratta = null; st.soldi -= n; if (lista) st.compito.paga = Math.max(0, paga - n); chiudi();
  if (!t.buono) { sbaglio(B.merci[t.m][2], st.compito ? 6 : 0); hud(); salva(); return; }
  SUONI.effetto('bene'); parola(PERSONE[t.id].nome, B.si, t.id); const giusto = B.merci[t.m][0]; if (n <= giusto) avviso(`Buon affare: ${t.m} per ${soldi(n)}`, 'bene');
  if (p && mancaSpesa(p).includes(t.m)) {
    const c = st.compito; c.usati.push(t.m); if (!mancaSpesa(p).length) { c.zaino = p.cosa; if (c.paga) avviso(`Il resto è tuo: ${soldi(c.paga)}`, 'bene'); aggiornaMano(); return avanti(); }
    avviso(`Manca ancora: ${mancaSpesa(p).join(', ')}`);
  } else { st.cesto.push(t.m); avviso(`Nel tuo cesto: ${t.m}`); }
  hud(); salva();
}

// ---------------- I regali: a ognuno piace qualcosa ----------------
const GUSTI = {
  pierrot: ['mele rosse', 'Tutte per me? No, aspetta. Una per me. Le altre le nascondo.'], liselotte: ['cavolo', 'Un cavolo! Finalmente qualcosa che sa di casa. Qui mangiano solo cose piccole e tristi.'], gaspard: ['sogliola', 'Occhio lucido, carne soda. Chi ti ha insegnato a scegliere il pesce?'],
  colette: ['brocca smaltata', 'Suona come una campana. La metto dove non la tocca nessuno. Nemmeno tu.'], etienne: ['carote', 'Per i cavalli? Ti vogliono già più bene che a me.'], margot: ['uova', 'Affondano tutte! Domani brioche.'], anselme: ['formaggio stagionato', 'Questo si mangia in silenzio, guardando le pale.'],
  curato: ['pane scuro', 'Lo divido subito. Tu prendi il pezzo più grande.'], jeanne: ['ciotola', 'A Chartres ne avevo una uguale. Questa però non dondola.'], odette: ['cozze', 'Stasera zuppa. Per te, a metà prezzo. Quasi.'], toinette: ['latte fresco', 'Ancora tiepido! Con le mani sempre nell\'acqua fredda, questo vale oro.'], basile: ['aringhe', 'Aringhe! Non dire a Gaspard che le ho finite prima di cuocerle.']
};
const puoRegalare = id => !BANCHI[id] && st.cesto.length ? risposta('Ho un regalo per te', 'data-dono="1"', false) : '';
function apriDono(id) {
  parlato(id, PERSONE[id].nome.split(',')[0], PER_ME, [...new Set(st.cesto)].map(m => risposta(maiuscola(m), `data-r="${esc(m)}"`, false)).join('') + risposta('Niente, scusa', 'data-chiudi="1"', false), b => {
    const m = b.dataset.r; if (!m) return; const G0 = GUSTI[id]; chiudi(); if (!G0 || G0[0] !== m) return parola(PERSONE[id].nome.split(',')[0], 'Sei gentile, ma tienilo tu. A qualcuno piacerà più che a me.', id);
    st.cesto.splice(st.cesto.indexOf(m), 1); parola(PERSONE[id].nome.split(',')[0], G0[1], id); if (st.doni[id]) { SUONI.effetto('bene'); salva(); } else { st.doni[id] = 1; st.amici[id] = (st.amici[id] || 0) + 1; punti(10, `Il regalo giusto per ${PERSONE[id].nome.split(',')[0]}`); }
  });
}
const borsaDiario = () => [`<p><b>Nella borsa: ${soldi(st.soldi)}</b>${SARTO.prossimo() ? `<br>Il sarto ha il tuo abito da ${GRADI[SARTO.prossimo()][0]}: ${soldi(SARTO.PREZZI[SARTO.prossimo()])}.` : ''}${st.cesto.length ? `<br>Nel cesto: ${esc(st.cesto.join(', '))}. Regalali a chi li desidera.` : ''}</p>`];

// ---------------- Compiti ----------------
const spesa = (lista, cosa, paga, testo) => ({ t: 'spesa', lista, cosa, soldi: paga, testo, piu: 45 * lista.length });
COMPITI.push(
  { id: 'spesaGaspard', g: 1, dopo: 'c2_2', da: 'gaspard', titolo: 'La spesa di Mastro Gaspard', premio: 75, testo: 'Mi servono una sogliola, le carote e le uova. Al mercato del villaggio, e roba fresca! Eccoti ventiquattro soldi. Ti chiederanno il doppio, con quella livrea: tu contratta. Il resto è tuo.', passi: [spesa(['sogliola', 'carote', 'uova'], 'cesto della spesa', 24, 'Compra sogliola, carote e uova al mercato'), co('gaspard', 'cesto della spesa', 'Porta la spesa a Mastro Gaspard, in cucina', 'Occhio lucido, ciuffo verde, uova pesanti. Tu impari in fretta.')] },
  { id: 'spesaLiselotte', g: 1, dopo: 'c2_2', da: 'liselotte', titolo: 'Il cavolo di Madame', premio: 70, testo: 'Sai che cosa mi manca del Palatinato? I crauti! Qui li guardano come se fossero veleno. Comprami un bel cavolo e una brocca per farlo riposare, al mercato del villaggio. E non dirlo a mio marito.', passi: [spesa(['cavolo', 'brocca smaltata'], 'cesto della spesa', 16, 'Compra un cavolo e una brocca smaltata al mercato'), co('liselotte', 'cesto della spesa', 'Porta tutto a Liselotte, nel Salone di Diana', 'Senti come scricchiola! Stasera ceno da regina.')] }
);
