// CORTE: guardie di ronda, ladri, ballo e storie a capitoli (amori e intrighi).
Object.assign(PERSONE, {
  isabelle: { nome: 'Isabelle de Montreuil', ruolo: 'dama di compagnia della Delfina', x: 3.6, z: 34.7, ry: S, asp: { donna: true, ritratto: 'isabelle', abito: 0x263a68, sotto: 0xe9dfc8, risvolti: 0x1c7f84, dettagli: 0xb2562a, pettine: 'alta', ricco: 1, gemme: 0x8a1826, capelli: 0x6e3a1e, occhi: 0x4a2c18 }, frasi: ['La Delfina parla tedesco quando è triste. Io ho imparato a rispondere.', 'Al ballo tutti guardano i piedi. Io guardo le mani: dicono la verità.', 'A corte si sussurra tanto che il silenzio fa rumore.'] },
  valcourt: { nome: 'Valcourt, cavaliere del Re', ruolo: 'giovane moschettiere', x: 2.3, z: -38.8, ry: -S / 2, asp: { abito: 0x2d4f9e, capelli: 0x5a3216, cappello: 0x1c2a4a, piuma: 0xffffff, baffi: true, gile: 0xd9dde2 }, frasi: ['Meglio dieci duelli che un minuetto sbagliato.', 'Il Marchese di Rochebrune ride sempre un attimo troppo tardi.', 'Se vedi un ladro, chiama una guardia. Se sei svelto, fermalo tu.'] },
  montespan: { nome: 'Madame de Montespan', ruolo: 'marchesa, per anni la favorita del Re', x: 33.6, z: -39.4, ry: -S / 4, asp: { donna: true, ritratto: 'montespan', seno: 1, abito: 0x7a4430, sotto: 0xf0dcc0, camicia: 0xf3e4cc, dettagli: 0xe0b862, manto: 0x17392e, pettine: 'cascata', ricco: 2, gemme: 0xb01030, nastri: 0xb3202f, ventaglio: 0xb3202f, capelli: 0xb98a55, occhi: 0x3a6690 }, frasi: ['Un tempo questa sala tratteneva il fiato quando entravo io. Adesso lo trattiene per Madame de Maintenon. Ma è il fiato di chi sbadiglia.', 'Madame de Maintenon faceva la governante dei miei figli. La scelsi io. È l\'unico errore che la corte non smette di ricordarmi.', 'Sorridi sempre, a corte. Chi ti vuole male si preoccupa, e chi ti vuole bene non esiste.', 'Di me si mormora di tutto: filtri, polverine, fattucchiere. Se sapessi fare gli incantesimi, credi che sarei qui a parlare con te?', 'Il Salone di Venere porta il nome di una dea. Per anni i cortigiani hanno creduto che fosse un complimento per me. Non li ho mai corretti.'] },
  marchese: { nome: 'Rochebrune, marchese', ruolo: 'gentiluomo dai modi impeccabili', x: 42.4, z: -36.4, ry: -S / 2, asp: { abito: 0x2c4a34, capelli: 0x14100e, grande: true, baffi: true, bastone: true, dettagli: 0xc9b04a }, frasi: ['Un segreto è come il vino: vale di più se lo si tiene in cantina.', 'I guanti verdi? Un piccolo vizio. Profumano di violetta.', 'Servire è un\'arte. Farsi servire, un talento.'] }
});
PUNTI.botti = { nome: 'le botti', x: 72, z: 37, y: 1.1 };

// ---------------- Storie ----------------
const seg = p => Object.assign(p, { nascosto: true }), extra = p => Object.assign(p, { extra: true });
const NOTTE = { luogo: [-50.5, -6], notte: true }; // appuntamento vicino alla fontana di Latona
COMPITI.push(
  { id: 'danza', g: 1, da: 'delfina', dopo: 'c3_7', titolo: 'Il ballo di corte', premio: 70, testo: 'Stasera si balla nella Galleria degli Specchi, e manca un cavaliere. Tocca a te! Prendi un abito da ballo nell\'armadio dell\'Anticamera del Re, poi raggiungi le coppie al centro della Galleria.', passi: [extra(pr('guardaroba', 'abito da ballo', "Prendi l'abito nell'Anticamera del Re")), { t: 'ballo', testo: 'Raggiungi le coppie al centro della Galleria' }] },

  { id: 'amore1', g: 0, da: 'etienne', dopo: 'cavalli', unico: true, titolo: 'Tulipani per Margot', premio: 50, testo: 'Ti confesso una cosa: ogni mattina compro al forno del pane che non mi serve. È per vedere Margot. Portale dei tulipani, stanno nell\'aiuola a nord dei giardini. Ma non dirle chi li manda!', passi: [pr('aiuola', 'tulipani', "Cogli i fiori nell'aiuola dei giardini, a nord"), dom('margot', 'Margot arrossisce: «E questi, chi li manda?»', ['«Étienne! Lo sanno anche i cavalli»', '«Qualcuno che trova buonissimo il tuo pane»', '«Li ho trovati per terra»'], 1, 'Margot sorride e guarda verso le scuderie.', 'Margot ci resta male. Étienne ti aveva chiesto di fare attenzione.'), co('margot', 'tulipani', 'Dai i fiori a Margot, al forno', 'Tulipani! Li metto vicino al pane, così profumano insieme.')] },
  { id: 'amore2', g: 1, da: 'margot', dopo: 'amore1', unico: true, titolo: 'La risposta è una brioche', premio: 60, testo: 'So benissimo chi mi ha mandato quei tulipani: aveva il fieno nei capelli. Portagli una brioche da parte mia. È sullo scaffale. Lui capirà. Forse.', passi: [pr('forno', 'brioche', 'Prendi il dono sullo scaffale del forno'), co('etienne', 'brioche', 'Porta il dono a Étienne, alla scuderia', 'È ancora calda. E ha la forma di un cuore!'), dom('etienne', 'Étienne si gratta la testa: «Secondo te, che cosa vuol dire?»', ['«Che hai l\'aria affamata»', '«Che ti aspetta quando finisci il lavoro»', '«Che ha sbagliato indirizzo»'], 1, 'Étienne lancia in aria il cappello. I cavalli applaudono, a modo loro.', 'Étienne si intristisce. Per fortuna Margot si affaccia e lo chiama.')] },
  { id: 'amore3', g: 3, da: 'etienne', dopo: 'amore2', unico: true, titolo: 'Il permesso del Re', premio: 85, testo: 'Voglio sposare Margot! Ma noi serviamo la casa reale e ci vuole il permesso del Re. Io balbetto davanti ai marchesi, figurati davanti a lui. Parlaci tu, e poi porta a Margot un vino di Borgogna per brindare.', passi: [dom('re', 'Il Re ti ascolta: «E perché dovrei occuparmi delle nozze di un palafreniere?»', ['«Perché altrimenti restate senza pane»', '«Perché lo fanno tutti»', '«Perché chi è felice vi serve meglio, Maestà»'], 2, 'Il Re sorride: «Permesso accordato. E mandate loro una torta».', 'Il Re sospira: «Permesso accordato. Ma impara a chiedere».'), pr('vini', 'vino di Borgogna', 'Prendi il vino in cantina'), co('margot', 'vino di Borgogna', 'Porta il vino e la notizia a Margot', 'Ci sposiamo domenica! Il primo pane della festa è per te.')] },

  { id: 'congiura1', g: 1, da: 'maintenon', dopo: 'c3_8', unico: true, titolo: 'Voci in cantina', premio: 75, testo: 'Qualcuno trama contro il Re. Questa sera due uomini si incontrano nella cantina dietro la dispensa. Nasconditi vicino alle botti, ascolta tutto e torna a riferirmi. Ogni parola conta.', passi: [{ t: 'origlia', punto: 'botti', testo: 'Nasconditi vicino alle botti, in cantina', scena: [['Una voce', 'Il Marchese paga bene. La lettera falsa deve arrivare a Monsieur.'], ['Un\'altra voce', 'E se il Re la scopre?'], ['Una voce', 'Daremo la colpa a un inserviente. Chi crederebbe a un servo?'], ['Un\'altra voce', 'D\'accordo. Domani sera, alla scuderia. Porta il sacco.']] }, dom('maintenon', 'Madame de Maintenon abbassa la voce: «Chi paga, e dove si rivedono?»', ['«Paga Monsieur, si rivedono alla scuderia»', '«Paga il Marchese, si rivedono alla scuderia»', '«Paga il Marchese, si rivedono alla fontana»'], 1, '«Il Marchese. Lo sospettavo. Hai buone orecchie.»', '«Ne sei sicuro? Le mie spie dicono: il Marchese, alla scuderia.»')] },
  { id: 'congiura2', g: 1, da: 'marchese', dopo: ['congiura1', 'c5_8'], unico: true, titolo: 'La borsa del Marchese', premio: 90, testo: 'Tu sei sveglio, ragazzo. Questa borsa d\'oro è tua. Devi solo prendere sul tavolo del Consiglio la lettera con il sigillo nero e portarla a Monsieur. Niente domande.', passi: [pr('scrivania', 'lettera con sigillo nero', 'Prendi la lettera nel Gabinetto del Consiglio'), dom('nessuno', 'È la lettera falsa! Se Monsieur la legge, i due fratelli diventano nemici. Che cosa fai?', ['La porto al Re e gli racconto tutto', 'La consegno a Monsieur e tengo l\'oro', 'La brucio e faccio finta di niente'], 0, 'L\'oro pesa meno della coscienza.', 'Fai due passi, poi la coscienza ti ferma. Meglio portarla al Re.'), seg(co('re', 'lettera con sigillo nero', 'Porta la lettera al Re senza farti vedere dalle guardie', 'Una lettera falsa, con la mia firma! Ti devo molto.'))] },
  { id: 'congiura3', g: 1, da: 're', dopo: ['congiura2', 'c9_8'], unico: true, titolo: 'Il complice in fuga', premio: 100, testo: 'Il complice del Marchese è ancora a palazzo, con un sacco pieno di prove. Trovalo e fermalo prima che esca. Le mie guardie ti aiuteranno: basta chiamarle.', passi: [{ t: 'ladro', testo: 'Ferma il complice prima che scappi', r: 'Nel sacco c\'è un guanto verde che profuma di violetta' }, dom('re', 'Il Re osserva il sacco: «Che cosa ci hai trovato?»', ['«Un guanto verde che profuma di violetta»', '«Un guanto rosso che profuma di rosa»', '«Niente di interessante»'], 0, '«Un guanto da gentiluomo. Tienilo: ci servirà.»', '«Guarda meglio: è un guanto verde, e sa di violetta.»')] },
  { id: 'congiura4', g: 1, da: 'maintenon', dopo: 'congiura3', unico: true, titolo: 'La maschera cade', premio: 130, testo: 'È il momento. Fai vedere il guanto a Le Brun: nessuno conosce i colori come lui. Poi chiedi al cavaliere di Valcourt che cosa ha visto. Infine vai dal Re, e fai un nome solo.', passi: [dom('lebrun', 'Le Brun studia il guanto alla luce. Che cosa gli chiedi?', ['«Vi piace?»', '«Quanto costa?»', '«Chi porta questo verde, a corte?»'], 2, '«Un verde raro. L\'ho visto solo nel Salone dell\'Abbondanza.»', '«Sciocchezze. Chiedimi chi lo porta: qualcuno, nel Salone dell\'Abbondanza.»'), dom('valcourt', 'Valcourt si guarda intorno. Che cosa gli dici?', ['«In nome del Re: chi avete visto con il ladro?»', '«Bel cappello»', '«Siete voi il traditore!»'], 0, '«Un uomo con il bastone e i guanti verdi. Rideva.»', '«Piano! Io ho visto un uomo con il bastone e i guanti verdi.»'), dom('re', 'La corte trattiene il fiato. Il Re chiede: «Chi è il traditore?»', ['«Monsieur, vostro fratello»', '«Mastro Gaspard»', '«Il marchese di Rochebrune»'], 2, 'Le guardie portano via il Marchese. La corte applaude te.', 'Il Re guarda il guanto e scuote la testa: «No. È il Marchese». Le guardie lo portano via.')] }
);
// La tua storia d'amore: comincia con chi inviti al primo ballo.
const CUORI = {
  isabelle: { breve: 'Isabelle', o: 'a', dove: 'nel Salone dei Nobili', c1: 'Da quando abbiamo ballato perdo il filo di ogni conversazione. Portami dei gelsomini alla fontana di Latona, quando fa buio. Lì nessuno ci ascolta.', r1: 'Li metterò tra i capelli. Così domani saprai di chi sono.', c2: 'Che disastro! Ti avevo scritto un biglietto e l\'ho dimenticato sul tavolo del Consiglio. Se le guardie lo leggono è uno scandalo. Riportamelo senza farti vedere.', r2: 'Allora l\'hai letto? No? Peccato. C\'era scritto che mi manchi.' },
  valcourt: { breve: 'Valcourt', o: 'o', dove: 'nel Salone di Mercurio', c1: 'Ho affrontato eserciti, ma quel ballo con te mi ha tolto il sonno. Portami dei gelsomini alla fontana di Latona, quando fa buio. Lì nessuno ci ascolta.', r1: 'Ne terrò uno sotto l\'uniforme, dalla parte del cuore.', c2: 'Ho fatto una sciocchezza. Ti avevo scritto un biglietto e l\'ho lasciato sul tavolo del Consiglio. Se le altre guardie lo leggono, addio reputazione. Riportamelo senza farti vedere.', r2: 'L\'hai letto? No? Peccato. C\'era scritto che mi manchi.' }
};
function impostaCuore(chi) {
  for (let i = COMPITI.length - 1; i >= 0; i--) if (COMPITI[i].cuore) COMPITI.splice(i, 1);
  const k = CUORI[chi]; if (!k) return; const v = (p, q) => Object.assign(p, q), c = { da: chi, cuore: true, unico: true };
  COMPITI.push(
    { id: 'cuore1', g: 1, dopo: 'danza', titolo: 'Un incontro al chiaro di luna', premio: 75, testo: k.c1, ...c, passi: [pr('aiuola', 'gelsomini', "Cogli i fiori nell'aiuola dei giardini, a nord"), v(co(chi, 'gelsomini', `Porta i fiori a ${k.breve}, alla fontana di Latona`, k.r1), NOTTE), v(dom(chi, `Le stelle si specchiano nella fontana. ${k.breve} ti chiede: «A che cosa pensi?»`, ['«Che domani devo pulire l\'argento»', '«Che vorrei fermare gli orologi»', '«Che fa un po\' freddo»'], 1, 'Restate ad ascoltare l\'acqua, vicini.', `${k.breve} ride: «Sei senza speranza». Ma non se ne va.`), NOTTE)] },
    { id: 'cuore2', g: 2, dopo: 'cuore1', titolo: 'Il biglietto smarrito', premio: 80, testo: k.c2, ...c, passi: [extra(pr('scrivania', 'biglietto profumato', 'Recupera il biglietto nel Gabinetto del Consiglio')), seg(co(chi, 'biglietto profumato', `Riporta il biglietto a ${k.breve}, ${k.dove}, evitando le guardie`, k.r2))] },
    { id: 'cuore3', g: 4, dopo: 'cuore2', titolo: 'La promessa', premio: 110, testo: 'Questa sera, alla fontana, vorrei che mi dicessi una cosa importante. Passa prima da Monsieur: ha i gioielli migliori di Francia, e un debole per le storie d\'amore.', ...c, passi: [dom('monsieur', 'Monsieur apre lo scrigno: «Quale anello, per un cuore sincero?»', ['«Il più grosso che avete»', '«Quello semplice, con una piccola perla»', '«Uno finto, tanto non se ne accorge»'], 1, '«Hai gusto! Te lo regalo, ma voglio un posto in prima fila.»', '«Che orrore! Prendi quello con la perla, dammi retta.»'), v(dom(chi, `${k.breve} ti aspetta sotto la luna. Hai l'anello in mano. Che cosa dici?`, ['«Ho trovato questo, è tuo?»', '«Non ho un titolo, ma ho una promessa: resto con te»', '«Quando sarò re, ci penserò»'], 1, `${k.breve} ti abbraccia: «Mi basta la promessa». Le fontane sembrano applaudire.`, `${k.breve} ti prende l'anello di mano: «La risposta è sì, ma le parole le scegliamo insieme».`), { ...NOTTE, testoBreve: `Raggiungi ${k.breve} alla fontana di Latona` })] }
  );
}
// Cosa racconta il diario: [compito, frase]
const STORIE = [
  { nome: 'Il tuo cuore', inizio: 'Tutto può cominciare con un ballo.', cap: [['danza', () => `Al ballo hai invitato ${st.cuore ? CUORI[st.cuore].breve : 'qualcuno'}, e la musica è sembrata troppo corta.`], ['cuore1', () => 'Vi siete incontrati alla fontana di Latona, al chiaro di luna.'], ['cuore2', () => 'Hai salvato un biglietto che nessuno doveva leggere.'], ['cuore3', () => `Tu e ${CUORI[st.cuore] ? CUORI[st.cuore].breve : 'il tuo amore'} vi siete scambiati una promessa.`]] },
  { nome: 'Margot ed Étienne', inizio: 'Alla scuderia qualcuno sospira.', cap: [['amore1', () => 'Étienne ha mandato dei tulipani a Margot, senza dire il suo nome.'], ['amore2', () => 'Margot ha risposto con una brioche a forma di cuore.'], ['amore3', () => 'Il Re ha dato il permesso: domenica si sposano.']] },
  { nome: 'La congiura', inizio: 'Madame de Maintenon ha dei sospetti.', cap: [['congiura1', () => 'In cantina hai sentito due uomini parlare di una lettera falsa, pagata dal Marchese.'], ['congiura2', () => 'Il Marchese ha provato a comprarti. La lettera falsa è finita al Re.'], ['congiura3', () => 'Il complice aveva nel sacco un guanto verde che profuma di violetta.'], ['congiura4', () => 'Il marchese di Rochebrune è stato arrestato davanti a tutta la corte.']] }
];
function capitoloStorie() {
  const out = ['<h2>La tua storia</h2>'];
  for (const s of STORIE) { const f = s.cap.filter(c => st.fatti[c[0]]); if (s.cap.length > 5) { out.push(`<h3>${esc(s.nome)}</h3>`, ...(f.length ? f.map(c => `<div class="voce">${esc(c[1]())}</div>`) : [`<p>${esc(s.inizio)}</p>`]), ...(f.length && f.length < s.cap.length ? ['<p><i>Continua...</i></p>'] : [])); continue; } out.push(`<div class="voce"><b>${esc(s.nome)}</b>${f.length ? '' : esc(s.inizio)}${f.map(c => esc(c[1]())).join('<br>')}${f.length && f.length < s.cap.length ? '<br><i>Continua...</i>' : ''}</div>`); }
  out.push(`<div class="voce"><b>Guardie e ladri</b>${st.ladri ? `Ladri fermati: ${st.ladri}.` : 'Se vedi un ladro, fermalo o chiama una guardia.'}${st.balli ? ` Balli: ${st.balli}.` : ''}</div>`);
  const am = Object.keys(st.amici).filter(k => PERSONE[k] && st.amici[k]); if (am.length) out.push(`<div class="voce"><b>Amicizie</b>${am.map(k => `${esc(chiParla(k))}: ${st.amici[k] > 1 ? 'si fida di te' : st.amici[k] > 0 ? 'ti ha in simpatia' : 'è ancora in freddo con te'}`).join('<br>')}</div>`);
  return out;
}

// Chi ha un appuntamento si sposta quando non lo vedi; il Marchese sparisce dopo l'arresto.
function sistemaGente() {
  const p = passoOra(), chi = p && p.luogo ? p.a || p.chi : null, via = p && p.t === 'segui' && attore ? p.chi : null;
  for (const id in PERSONE) {
    const q = PERSONE[id]; q.casa = q.casa || [q.x, q.z];
    const [x, z] = id === chi ? p.luogo : id === via ? [9999, 9999] : id === 'marchese' && st.fatti.congiura4 ? (haScelto('c10_3', 'lavoro') || haScelto('c10_3', 'esilio') ? [9999, 9999] : [223.4, 72.6]) : q.dove ? q.dove() : q.casa; if (q.x === x && q.z === z) continue;
    if (Math.hypot(G.x - q.x, G.z - q.z) < 14 && GENTE[id] && GENTE[id].g.visible || Math.hypot(G.x - x, G.z - z) < 1.2) continue;
    q.x = x; q.z = z; if (GENTE[id]) { GENTE[id].x = x; GENTE[id].z = z; }
  }
}
const alPosto = p => { const q = PERSONE[p.a || p.chi]; return !p.luogo || (q && q.x === p.luogo[0] && q.z === p.luogo[1]); };

// ---------------- Camminare senza attraversare i mobili ----------------
function libera(ax, az, bx, bz, r = 0.3) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.3); for (let i = 1; i < n; i++) if (!puoStare(ax + (bx - ax) * i / n, az + (bz - az) * i / n, r)) return false; return true; }
function strada(o, q, r0 = o.raggio || 0.3) {
  if (libera(o.x, o.z, q.x, q.z, r0)) return [q]; const mezzo = stanzaIn((o.x + q.x) / 2, (o.z + q.z) / 2), sta = (r, p) => p.x > r.x0 - 0.6 && p.x < r.x1 + 0.6 && p.z > r.z0 - 0.6 && p.z < r.z1 + 0.6;
  // fra due porte sullo stesso lato il punto di mezzo puo' cadere nella stanza accanto: si prova in tutte quelle che contengono partenza e arrivo
  for (const r of new Set([mezzo, ...Object.values(STANZE).filter(r => sta(r, o) && sta(r, q))])) { const v = r && stradaIn(r, o, q, r0); if (v) return v; }
  return r0 > 0.3 ? strada(o, q, 0.3) : [q];
}
function stradaIn(r, o, q, r0) {
  const p = r.fuori ? 1 : 0.5, W = Math.floor((r.x1 - r.x0) / p) + 1, H = Math.floor((r.z1 - r.z0) / p) + 1, X = i => r.x0 + i * p, Z = j => r.z0 + j * p, prima = new Int32Array(W * H).fill(-2), coda = [];
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (Math.hypot(X(i) - o.x, Z(j) - o.z) < p * 1.5 && puoStare(X(i), Z(j), r0) && libera(o.x, o.z, X(i), Z(j), 0.1)) { prima[j * W + i] = -1; coda.push(j * W + i); }
  for (let h = 0; h < coda.length; h++) {
    const n = coda[h], i = n % W, j = (n - i) / W;
    if (Math.hypot(X(i) - q.x, Z(j) - q.z) < p * 1.5 && libera(X(i), Z(j), q.x, q.z, 0.1)) {
      const via = []; for (let k = n; k >= 0; k = prima[k]) via.unshift({ x: X(k % W), z: Z(Math.floor(k / W)) }); via.push(q);
      const corta = []; let a = o; for (let k = 0; k < via.length; k++) if (k === via.length - 1 || !libera(a.x, a.z, via[k + 1].x, via[k + 1].z, r0)) { corta.push(via[k]); a = via[k]; } return corta;
    }
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + u, b = j + v, m = b * W + a; if (a >= 0 && b >= 0 && a < W && b < H && prima[m] === -2 && puoStare(X(a), Z(b), r0) && (p < 1 || puoStare(X(i) + u / 2, Z(j) + v / 2, r0))) { /* si guarda anche a meta' del passo: una siepe o un'anta sottile non si salta */ prima[m] = n; coda.push(m); } }
  }
  return null;
}
function mandaA(o, x, z) { o.fine = [x, z]; const r = percorso(o.x, o.z, x, z, new Set()); o.tappe = r ? r.punti.slice() : []; o.via = []; return r ? r.dist : Infinity; }
function passoVerso(o, vel, dt) {
  if (!o.via.length) { if (!o.tappe.length) return false; o.via = strada(o, o.tappe.shift()); }
  let q = o.via[0], d = Math.hypot(q.x - o.x, q.z - o.z); if (d <= vel * dt) { o.x = q.x; o.z = q.z; o.via.shift(); return true; }
  let ux = (q.x - o.x) / d, uz = (q.z - o.z) / d; const s = vel < 3 && !(o.tira > 0) ? scansa(o, ux, uz) : null; // chi corre dietro a un ladro non si ferma a fare complimenti
  if (s) {
    if (s.fermo && o !== attore) { o.attesa = (o.attesa || 0) + dt; o.ry = Math.atan2(ux, uz); if (o.attesa > 3) { o.attesa = 0; o.via = []; o.tappe = []; return false; } return true; } // strada chiusa: torna indietro
    if (!s.fermo) { [ux, uz] = s; o.devia = true; }
  } else if (o.devia) { o.devia = false; o.via.splice(0, 1, ...strada(o, q)); q = o.via[0]; d = Math.hypot(q.x - o.x, q.z - o.z) || 1; ux = (q.x - o.x) / d; uz = (q.z - o.z) / d; }
  o.attesa = 0; o.ry = Math.atan2(ux, uz); if (o.solido) return passoSolido(o, ux * vel * dt, uz * vel * dt, dt); o.x += ux * vel * dt; o.z += uz * vel * dt; return true;
}
// chi corre (ladro, guardie) ha un corpo: non entra mai in siepi, muri, ante o mobili. Se urta scivola di lato, e se non passa cerca un'altra strada
const cisiSta = (x, z) => puoStare(x, z, 0.14);
function passoSolido(o, dx, dz, dt) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1)), x0 = o.x, z0 = o.z; let urta = false;
  for (let i = 0; i < n; i++) { const a = o.x + dx / n, b = o.z + dz / n; if (cisiSta(a, b)) { o.x = a; o.z = b; } else if (!cisiSta(o.x, o.z)) { const m = postoVicino(o.x, o.z); if (m) [o.x, o.z] = m; urta = true; break; } else { urta = true; if (cisiSta(a, o.z)) o.x = a; else if (cisiSta(o.x, b)) o.z = b; } }
  o.urto = urta && Math.hypot(o.x - x0, o.z - z0) < 0.4 * Math.hypot(dx, dz) ? (o.urto || 0) + dt : 0;
  if (o.urto > 0.3) { o.urto = 0; o.urti = (o.urti || 0) + 1; if (o.fine) mandaA(o, ...o.fine); } return true;
}
function postoVicino(x, z) { for (let r = 0.08; r < 2.4; r += 0.08) for (let i = 0; i < 16; i++) { const a = x + Math.sin(i * Math.PI / 8) * r, b = z + Math.cos(i * Math.PI / 8) * r; if (cisiSta(a, b)) return [a, b]; } return null; }
// se davanti c'e' qualcuno ci si fa da parte, ognuno alla propria destra; se non c'e' posto si aspetta
function* altraGente(o) { yield G; for (const g of [passanti, ronda, Object.values(GENTE), [ospite, attore, ladro]]) for (const a of g) if (a && a !== o && a !== o.con) yield a; }
function scansa(o, ux, uz) {
  // chi sta fermo al suo posto e' gia' aggirato dalla strada: si scansa solo chi e' proprio davanti
  let v = null, D = 1.7; for (const a of altraGente(o)) { const x = a.x - o.x, z = a.z - o.z; if (Math.abs(x) > D || Math.abs(z) > D) continue; const d = Math.hypot(x, z); if (d < D && x * ux + z * uz > 0 && Math.abs(x * uz - z * ux) < (Object.values(GENTE).includes(a) ? 0.5 : 0.95)) { D = d; v = { x, z }; } }
  if (!v) return null; const dx = -uz, dz = ux, lat = v.x * dx + v.z * dz, avanti = D < 0.95 ? 0 : 0.55;
  for (const k of lat > 0.12 ? [-1, 1] : [1, -1]) { const x = ux * avanti + dx * k, z = uz * avanti + dz * k, n = Math.hypot(x, z); if (puoStare(o.x + x / n * 0.35, o.z + z / n * 0.35, 0.3)) return [x / n, z / n]; } return { fermo: true };
}
const girovaghi = () => [...ronda, ...passanti, ...(ladro ? [ladro] : []), ...(attore && attore.via ? [attore] : [])]; // aprono le porte anche loro
function smonta(g) { smontaFigura(g); g.traverse(o => o.geometry && o.geometry.dispose()); scena.remove(g); }

// ---------------- A passeggio: piano, con soste e chiacchiere ----------------
// Ognuno fa pochi passi, si ferma, si guarda intorno; se vicino c'e' un altro libero gli va incontro, si salutano e parlano a turno. Chi e' fuori vista non viene calcolato.
const PASSEGGIO = {
  fra: (a, b) => a + Math.random() * (b - a),
  andatura(o, dt, piano) { // parte e si ferma a poco a poco; prima si gira, poi cammina
    if (o.lena === undefined) o.lena = 0; let e = o.ry - o.g.rotation.y; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); const u = o.via.length === 1 && !o.tappe.length ? Math.min(1, 0.3 + Math.hypot(o.via[0].x - o.x, o.via[0].z - o.z) * 0.9) : 1;
    o.lena += ((e > 1.2 ? 0.12 : 1 - 0.55 * e) * u - o.lena) * Math.min(1, dt * 2.6); return piano * Math.max(0.1, o.lena);
  },
  ferma(o, t) { o.fa = 'sosta'; o.pausa = t; o.via = []; o.tappe = []; o.lena = 0; o.occhi = null; o.guardo = 0; },
  meta(o) { // un posto vicino, davanti se si puo': non si torna subito indietro
    const r = stanzaIn(o.x, o.z); if (!r) return false; const [x0, z0] = [Math.min(o.a[0], o.b[0]), Math.min(o.a[1], o.b[1])], [x1, z1] = [Math.max(o.a[0], o.b[0]), Math.max(o.a[1], o.b[1])], L = r.fuori ? 3.2 : 1.6; let m = null, voto = -9;
    for (let i = 0; i < 9; i++) { const a = o.ry + (Math.random() + Math.random() - 1) * (i < 6 ? 1.5 : 3.1), l = this.fra(3.5, r.fuori ? 13 : 9), x = o.x + Math.sin(a) * l, z = o.z + Math.cos(a) * l; if (x < x0 - L || x > x1 + L || z < z0 - L || z > z1 + L || stanzaIn(x, z) !== r || !puoStare(x, z, o.raggio + 0.15) || !ANIMALI.portaLibera(x, z) || Object.values(PERSONE).some(p => Math.hypot(p.x - x, p.z - z) < 1.7) || !libera(o.x, o.z, x, z, o.raggio)) continue; const v = Math.random() + (Math.hypot(x - G.x, z - G.z) < 2 ? -2 : 0) - Math.abs(a - o.ry) * 0.3; if (v > voto) { voto = v; m = { x, z }; } }
    if (m) { o.via = [m]; o.tappe = []; } else { o.verso = !o.verso; mandaA(o, ...(o.verso ? o.b : o.a)); } o.fa = 'va'; o.eta = 0; return true;
  },
  amico(o) { const r = stanzaIn(o.x, o.z); let m = null, D = r && r.fuori ? 24 : 14; for (const q of passanti) { if (q === o || q.con || !q.g.visible || (q.sazio || 0) > tempoTot || (dialogo && dialogo.o === q) || VR.con === q || stanzaIn(q.x, q.z) !== r) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if (d < D && ANIMALI.portaLibera(q.x, q.z) && libera(o.x, o.z, q.x, q.z, 0.3)) { D = d; m = q; } } return m; },
  lascia(o) { const q = o.con; for (const p of [o, q]) if (p) { p.con = null; p.occhi = null; p.sazio = tempoTot + this.fra(35, 80); p.g.userData.fig.discorre = p.g.userData.fig.annuisce = 0; if (p.fa !== 'sosta') this.ferma(p, this.fra(0.6, 2.5)); } },
  incontra(o) { // si avvicina, si ferma a un passo e saluta
    const q = this.amico(o); if (!q) return false; const d = Math.hypot(q.x - o.x, q.z - o.z) || 1, s = 0.5 + o.raggio + q.raggio, x = q.x + (o.x - q.x) / d * s, z = q.z + (o.z - q.z) / d * s; if (d > s && !puoStare(x, z, o.raggio)) return false;
    this.ferma(q, 99); q.fa = 'aspetta'; q.con = o; q.occhi = o; o.con = q; o.occhi = q; o.via = d > s ? [{ x, z }] : []; o.tappe = []; o.fa = 'incontro'; o.eta = 0; return true;
  },
  volta: (o, q) => { o.ry = Math.atan2(q.x - o.x, q.z - o.z); },
  passo(o, dt) {
    const tu = dista(o), f = o.g.userData.fig, parli = VR.con === o || (dialogo && dialogo.o === o); f.occhi = tu < 1.9 || parli ? null : o.occhi; o.chino = 0;
    if (o.saluta > 0) { o.saluta = Math.max(0, o.saluta - dt); o.chino = 0.24 * Math.sin(Math.PI * (1 - o.saluta / 1.5)); }
    if (parli || (tu < 1.7 && !o.con)) { this.volta(o, G); o.lena = 0; f.discorre = 0; return false; }
    if (o.fa === 'parla') { const c = o.disc, q = o.con; if (!q || q.con !== o || c.fine < tempoTot) { this.lascia(o); return false; } this.volta(o, q); if (c.turno < tempoTot) { c.turno = tempoTot + this.fra(2.2, 6.5); c.chi = c.chi === o ? q : o; } f.discorre = c.chi === o && c.turno - tempoTot > 0.7 ? 1 : 0; f.annuisce = c.chi === o ? 0 : 1; return false; }
    if (o.fa === 'aspetta') { if (!o.con || o.con.con !== o) { this.ferma(o, 1); return false; } if (Math.hypot(o.con.x - o.x, o.con.z - o.z) < 5) this.volta(o, o.con); return false; }
    if (o.fa === 'incontro') {
      const q = o.con; o.eta += dt; if (!q || o.eta > 40) { this.lascia(o); return false; } if (o.via.length && passoVerso(o, this.andatura(o, dt, o.piano), dt) && o.via.length) return true;
      if (Math.hypot(q.x - o.x, q.z - o.z) > 2.2) { this.lascia(o); return false; } o.via = []; o.lena = 0; o.fa = q.fa = 'parla'; o.disc = q.disc = { fine: tempoTot + this.fra(18, 45), turno: tempoTot + 1.6, chi: q }; o.saluta = q.saluta = 1.5; return false;
    }
    if (o.fa === 'va') { o.eta += dt; if (o.eta < 45 && passoVerso(o, this.andatura(o, dt, o.piano), dt) && (o.via.length || o.tappe.length)) return !o.attesa; this.ferma(o, this.fra(5, 16)); return false; }
    // in sosta: guarda qua e la', a volte si gira; poi va da qualcuno, oppure riprende a passeggiare
    if ((o.guardo = (o.guardo || 0) - dt) <= 0) { o.guardo = this.fra(2.5, 6); if (Math.random() < 0.35) o.ry += this.fra(-0.8, 0.8); const a = o.ry + this.fra(-0.9, 0.9); o.occhi = Math.random() < 0.7 ? { x: o.x + Math.sin(a) * 5, z: o.z + Math.cos(a) * 5 } : null; }
    if ((o.pausa -= dt) <= 0) { o.occhi = null; if (!((o.sazio || 0) < tempoTot && Math.random() < 0.8 && this.incontra(o))) this.meta(o); } return false;
  }
};

// ---------------- Guardie ----------------
const RONDE = [[[-12, -37], [39, -37]], [[1, 10], [41, -9]], [[47, -12], [87, 12]], [[-13, 37.4], [26, 37.4]]], ronda = [];
const FERMI = [
  ['La guardia ti sbarra la strada: «Alt! Che cosa nascondi?»', ['«Niente! Cioè, qualcosa. Cioè, niente!»', '«Servizio del Re, è urgente»', '«E a te che importa?»'], 1],
  ['La guardia ti squadra: «Dove corri così?»', ['«Mi aspettano, e nessuno ama aspettare»', '«Scappo!»', '«Non sto correndo, sei tu che sei lento»'], 0],
  ['La guardia allunga la mano: «Fammi vedere»', ['«Mai!»', '«È una spia, inseguitela!»', '«Se vedi il sigillo, poi devi spiegarlo al Re»'], 2]
];
function creaGuardie() { for (const r of RONDE) { const g = persona({ ...PERSONE.guardia.asp, tipo: 'ronda' + RONDE.indexOf(r), capelli: [0x9a7a4a, 0x3a2414, 0x6b4a2c, 0x1c120c][RONDE.indexOf(r) % 4], abito: r[0][1] < -30 || r[0][1] > 30 ? 0x23408f : 0xb3202f, brache: r[0][1] < -30 || r[0][1] > 30 ? 0xb3202f : 0x23408f }); scena.add(g); ronda.push({ g, x: r[0][0], z: r[0][1], ry: 0, giro: r, verso: 0, tappe: [], via: [], pausa: 0, vista: 0, riposo: 0 }); } }
function muoviGuardie(dt) {
  const p = passoOra();
  for (const o of ronda) {
    const d = dista(o); let va = false; o.riposo -= dt; o.pausa -= dt;
    if (o.caccia) {
      o.solido = true; if (!ladro || ladro.stato === 'preso') { o.caccia = o.solido = false; o.tappe = []; o.via = []; o.pausa = 2; }
      else { o.ricalcola = (o.ricalcola || 0) - dt; if (o.ricalcola <= 0) { o.ricalcola = 0.8; mandaA(o, ladro.x, ladro.z); } va = passoVerso(o, 5.4, dt); if (Math.hypot(o.x - ladro.x, o.z - ladro.z) < 1.5) prendiLadro(false); }
    } else if (d < (VR.con === o ? 6 : 1.7)) o.ry = Math.atan2(G.x - o.x, G.z - o.z);
    else if (o.pausa <= 0) { // la ronda va piano, e ogni tanto si ferma a guardare
      if ((o.tratto = (o.tratto === undefined ? PASSEGGIO.fra(6, 20) : o.tratto) - dt) < 0 && ANIMALI.portaLibera(o.x, o.z)) { o.tratto = PASSEGGIO.fra(14, 30); o.pausa = PASSEGGIO.fra(4, 9); o.lena = 0; }
      else { va = passoVerso(o, PASSEGGIO.andatura(o, dt, 0.8), dt); if (!va) { o.verso = 1 - o.verso; mandaA(o, ...o.giro[o.verso]); o.pausa = PASSEGGIO.fra(5, 12); o.lena = 0; } } }
    // chi porta qualcosa di nascosto deve evitare lo sguardo delle guardie
    if (p && p.nascosto && st.compito.zaino && !o.caccia && o.riposo <= 0 && modo === 'gioco' && d < 7 && stanzaIn(o.x, o.z) === stanzaOra && ((G.x - o.x) * Math.sin(o.ry) + (G.z - o.z) * Math.cos(o.ry)) / (d || 1) > 0.35) { o.vista += dt; if (o.vista > 0.9) fermato(o); } else o.vista = Math.max(0, o.vista - dt);
    posa(o, dt, va);
  }
}
function fermato(o) {
  o.vista = 0; o.riposo = 45; const [t, opz, ok] = FERMI[(st.conta + ronda.indexOf(o)) % FERMI.length];
  pannello(`<h2>Guardia di ronda</h2><p>${esc(t)}</p><div class="opz">${opz.map((q, i) => `<button data-i="${i}">${esc(q)}</button>`).join('')}</div>`, b => { if (b.dataset.i === undefined) return; chiudi(); if (+b.dataset.i === ok) { SUONI.effetto('bene'); avviso('«Passa pure.»', 'bene'); } else sbaglio('La guardia ti perquisisce, poi ti lascia andare', 8); }, true);
}
const ladroVivo = () => ladro && ladro.stato !== 'preso';
function chiamaGuardia() { const o = ronda.filter(q => !q.caccia).sort((a, b) => dista(a) - dista(b))[0]; if (!o || !ladroVivo()) return; o.caccia = true; o.ricalcola = 0; avviso('Guardia: «Al ladro! Ci penso io!»'); SUONI.effetto('prendi'); }

// ---------------- Ladri ----------------
let ladro = null, tLadro = 110;
const COVI = [[-21, -36], [-1, -37.5], [30, -37], [-10, 37.5], [12, 38.5], [-21, 38], [-21, 14], [70, 31], [49, -36.5], [69, -36.5], [26, -24], [23, 22], [40, -37]];
function creaLadro(tipo, missione) {
  const vicini = tipo === 'borsa' ? 12 : 22, posti = COVI.filter(([x, z]) => { const r = stanzaIn(x, z); if (r === stanzaOra || gruppoVisibile(r) || !puoStare(x, z)) return false; const q = percorso(G.x, G.z, x, z, new Set()); return q && q.dist > vicini && q.dist < 95; }), qui = posti.filter(([x, z]) => percorso(G.x, G.z, x, z, new Set()).dist < 55);
  if (qui.length) posti.splice(0, 99, ...qui); if (!posti.length) return; const [x, z] = posti[Math.floor(Math.random() * posti.length)];
  const g = persona({ tipo: 'ladro', abito: missione ? 0x3a2c3c : 0x2e2a26, brache: 0x1c1a18, corti: true, capelli: 0x15100c, calze: 0x3a342c, cappello: 0x15100c, piuma: 0x3a342c, gile: 0x3a342c, dettagli: 0x6b5a3a, maschera: true, sacco: true }); scena.add(g);
  ladro = { g, x, z, ry: 0, tappe: [], via: [], stato: 'agguato', tipo, eta: 0, visto: 0, missione, solido: true, fiato: 7 };
  const w = stanzaIn(x, z), dove = w ? w.nome.split(',')[0] : 'qui vicino'; avviso(missione ? `Qualcuno si nasconde: ${dove}. Segui la freccia rossa e trovalo` : `Un tipo sospetto si aggira: ${dove}. Va' a vedere`, 'male');
  SUONI.effetto('male');
}
// Scappa davvero solo se ti ha alle spalle: lontano da te va piano e si guarda intorno, e ogni tanto si ferma a riprendere fiato. Prima di FUGA secondi non esce dalla reggia: cambia strada.
const FUGA = 100;
function fuggi() { ladro.stato = 'fuga'; ladro.eta = 0; ladro.urti = 0; mandaA(ladro, 87, ladro.z < 0 ? -21 : 21); }
// Prima si aggira piano dove si e' nascosto: niente succede finche' non lo hai trovato e guardato. Poi si accorge di te, esita, e solo allora agisce
function passoAgguato(l, dt) {
  const d = dista(l), r = stanzaIn(l.x, l.z), a = Math.atan2(-(l.x - G.x), -(l.z - G.z)) - G.yaw, visto = l.g.visible && d < 13 && Math.cos(a) > 0.75 && (stanzaIn(G.x, G.z) === r || d < 6) && libera(G.x, G.z, l.x, l.z, 0.02);
  if (l.scoperto) { l.ry = Math.atan2(G.x - l.x, G.z - l.z); if ((l.scoperto -= dt) > 0) return false; l.eta = 0; const c = st.compito; if (l.tipo === 'borsa' && c && c.zaino) { l.stato = 'insegue'; avviso('Punta a quello che porti: fermalo prima che ti tocchi', 'male'); } else { fuggi(); avviso(l.missione ? 'Scappa! Rincorrilo' : "Scappa con l'argenteria! Rincorrilo", 'male'); } SUONI.effetto('male'); return false; }
  if (visto) l.visto += dt; if (l.visto > 1.6 || (visto && d < 3.5 && l.visto > 0.5)) { l.scoperto = 3; l.via = []; l.tappe = []; avviso(l.missione ? 'Eccolo! Ti ha visto' : 'È un ladro! Ti ha visto', 'male'); return false; }
  if (!l.missione && l.eta > 150 && !l.g.visible) { togliLadro(); tLadro = 150; return false; } // non l'hai cercato: se ne va senza fare danni
  if (l.via.length) return passoVerso(l, 0.7, dt); l.tappe = []; if ((l.sosta = (l.sosta || 0) - dt) > 0) { l.ry += Math.sin(l.eta * 0.9) * dt * 0.9; return false; } l.sosta = 2 + Math.random() * 4;
  for (let i = 0; i < 12; i++) { const b = Math.random() * 6.28, s = 1 + Math.random() * 2.2, x = l.x + Math.sin(b) * s, z = l.z + Math.cos(b) * s; if (stanzaIn(x, z) === r && puoStare(x, z, 0.35) && libera(l.x, l.z, x, z, 0.3)) { l.via = [{ x, z }]; break; } } return false;
}
function passoFuga(l, dt) {
  const d = dista(l), addosso = d < 9 && Math.abs(stanzaOra && stanzaOra.y || 0) < 9; l.scatto = Math.max(0, (l.scatto || 0) - dt); l.fiato -= dt * (d < 9 ? 1 : 0.4); if (l.fiato < -1.8) l.fiato = 7 + Math.random() * 4;
  const morso = EVO.E.stato === 'caccia' && Math.hypot(EVO.E.x - l.x, EVO.E.z - l.z) < 2.4 ? 0.8 : 1, vuole = l.scatto ? 5 : l.fiato < 0 ? 1.1 : (addosso ? 3.7 : d < 18 ? 2.7 : 1.9) * morso; l.corre = (l.corre || 0) + (vuole - (l.corre || 0)) * Math.min(1, dt * 4);
  if (passoVerso(l, Math.max(0.3, l.corre), dt)) { if (l.urti > 5) { l.urti = 0; mandaA(l, 87, l.fine && l.fine[1] < 0 ? 21 : -21); } return true; }
  if (l.eta < FUGA) { mandaA(l, l.x > 80 && Math.random() < 0.5 ? 100 : 87, l.fine && l.fine[1] < 0 ? 21 : -21); return l.tappe.length > 0; } return false;
}
function togliLadro() { if (ladro) smonta(ladro.g); ladro = null; }
// La refurtiva persa si va a riprendere dove si era presa: mai un vicolo cieco.
function rimediaFurto() {
  const c = st.compito; if (!c || !c.rubato) return; const passi = trovaCompito(c.id).passi, cosa = c.rubato; let i = c.passo; while (i > 0 && !daCosa(passi[i])) i--;
  c.rubato = null; c.passo = i; c.usati = []; if (passi[i].t === 'spesa') { rendiPaga(); delete c.paga; daiPaga(passi[i]); } c.tempo += 40; avviso(`Devi andare a riprendere: ${cosa}`); hud(); salva();
}
function prendiLadro(tu) {
  const l = ladro; if (!l || l.stato === 'preso') return; l.stato = 'preso'; l.eta = 0; st.ladri = (st.ladri || 0) + 1; const c = st.compito;
  if (c && c.rubato) { c.zaino = c.rubato; c.rubato = null; aggiornaMano(); avviso(`Hai recuperato: ${c.zaino}`, 'bene'); }
  if (c) c.tempo += 20; punti(tu ? 35 : 20, tu ? 'Hai fermato il ladro' : 'La guardia ha preso il ladro');
  const p = passoOra(); if (l.missione && p && p.t === 'ladro') { avviso(p.r); avanti(); } tLadro = 170 + Math.random() * 110; salva();
}
function muoviLadro(dt) {
  const p = passoOra(), c = st.compito, missione = p && p.t === 'ladro';
  if (!ladro) {
    if (c && c.rubato) return rimediaFurto(); tLadro -= dt; if (missione) { if (tLadro > 4) tLadro = 4; } else if (st.conta < 2 || (p && (p.t !== 'prendi' && p.t !== 'consegna' && p.t !== 'usa' || p.nascosto || p.luogo)) || (c && trovaCompito(c.id).speciale)) { tLadro = Math.max(tLadro, 12); return; }
    if (tLadro <= 0) { tLadro = 15; creaLadro(!missione && c && c.zaino ? 'borsa' : 'fuga', missione); } return;
  }
  const l = ladro; l.eta += dt; let va = false;
  if (l.missione && !missione && l.stato !== 'preso') return togliLadro();
  if (l.stato === 'preso') { l.ry = Math.atan2(G.x - l.x, G.z - l.z); if (l.eta > 5 || (l.eta > 1 && !l.g.visible)) return togliLadro(); }
  else if (l.stato === 'agguato') { va = passoAgguato(l, dt); if (!ladro) return; }
  else if (l.stato === 'bloccato') { if (EVO.E.stato !== 'caccia') fuggi(); else l.ry = Math.atan2(EVO.E.x - l.x, EVO.E.z - l.z); }
  else if (l.stato === 'insegue') {
    if (!c || !c.zaino || l.eta > 40) { if (!l.g.visible) return togliLadro(); fuggi(); }
    else { l.ricalcola = (l.ricalcola || 0) - dt; if (l.ricalcola <= 0) { l.ricalcola = 0.5; mandaA(l, G.x, G.z); } va = passoVerso(l, 3.9, dt); if (dista(l) < 0.95) { c.rubato = c.zaino; c.zaino = null; aggiornaMano(); avviso(`Ti hanno rubato: ${c.rubato}. Riprendilo!`, 'male'); SUONI.effetto('male'); fuggi(); hud(); salva(); l.scatto = 1.2; } }
  } else {
    va = passoFuga(l, dt);
    if (!va) { avviso(l.missione ? 'Il complice è sfuggito, ma è ancora nei paraggi' : 'Il ladro è scappato', 'male'); togliLadro(); if (c && c.rubato) rimediaFurto(); tLadro = missione ? 5 : 150; return; }
  }
  posa(l, dt, va);
}
function allarme() {
  const e = $('allarme'), l = ladro; e.hidden = !ladroVivo(); if (e.hidden) return; const r = percorso(G.x, G.z, l.x, l.z, new Set(st.segreti)), w = stanzaIn(l.x, l.z); if (!r) return;
  let q = r.punti[0]; if (r.punti.length > 1 && dista(q) < 1.6) q = r.punti[1]; e.querySelector('svg').style.transform = `rotate(${-(Math.atan2(-(q.x - G.x), -(q.z - G.z)) - G.yaw)}rad)`;
  e.lastElementChild.textContent = l.stato === 'bloccato' ? `Evo ha bloccato il ladro: ${w ? w.nome.split(',')[0] : ''}, ${Math.round(r.dist)} metri` : `${l.stato === 'agguato' ? (l.missione ? 'Si nasconde' : 'Tipo sospetto') : l.stato === 'insegue' ? 'Borseggiatore' : l.missione ? 'Il complice' : 'Ladro in fuga'}: ${w ? w.nome.split(',')[0] : ''}, ${Math.round(r.dist)} metri`;
}
function azioniCorte(out, p, agg) {
  if (ladroVivo() && dista(ladro) < 2.7 && (ladro.stato !== 'agguato' || ladro.scoperto)) out.push({ testo: 'Ferma il ladro!', f: () => prendiLadro(true), v: -30 });
  const libere = ronda.some(o => !o.caccia); for (const o of [...ronda.filter(q => !q.caccia), PERSONE.guardia, PERSONE.guardia2]) if (stanzaIn(o.x, o.z) === stanzaOra) { if (ladroVivo() && libere && dista(o) < 4.5) out.push({ testo: 'Chiama la guardia', f: chiamaGuardia, v: -1.2 }); else if (ronda.includes(o)) agg(o, 2.4, 'Saluta la guardia', () => avviso(['Guardia: «Tutto tranquillo.»', 'Guardia: «Se vedi un ladro, chiamami.»', 'Guardia: «Buon servizio.»'][st.conta % 3]), -3); }
  azioniAvventura(out, p, agg); azioniMusica(out, p, agg); if (!p) return;
  if (p.t === 'origlia') agg(PUNTI[p.punto], 3.2, 'Origlia', () => origlia(p), 4);
  if (p.t === 'ballo' && dista(PISTA) < 6) out.push({ testo: 'Apri le danze', f: invita, v: -8 });
}
function origlia(p, i = 0) { // una battuta alla volta: chi si nasconde vede poco e ascolta
  if (!i) SUONI.effetto('segreto'); const [chi, testo] = p.scena[i], ultima = i === p.scena.length - 1;
  parlato(NASCOSTI[chi], chi, testo, risposta(ultima ? 'Ho sentito abbastanza' : 'Ascolta ancora') + (ultima ? risposta('Ripensa a tutto', 'data-da="1"', false) : ''), b => { if (b.dataset.da) return origlia(p); if (!b.dataset.ok) return; if (!ultima) return origlia(p, i + 1); chiudi(); if (passoOra() === p) avanti(); }, { blocca: true, di: null, nota: 'Trattieni il respiro' });
}

// ---------------- Il ballo ----------------
const PISTA = { x: -21, z: 1.5 }, FIGURE = { sinistra: 'Passo a sinistra', destra: 'Passo a destra', inchino: 'Inchino', giro: 'Giro' };
const BATTUTA = 0.42;
let ballo = null;
function invita() { pannello(`<h2>Con chi balli?</h2><p>Le candele sono accese, la corte aspetta. Due persone ti guardano.</p><div class="opz"><button data-chi="isabelle">Isabelle de Montreuil, dama di compagnia</button><button data-chi="valcourt">Il cavaliere di Valcourt, moschettiere</button></div>${CHIUDI}`, b => { if (b.dataset.chi) { const chi = b.dataset.chi; pannello(`<h2>Il minuetto</h2><p>Il maestro di ballo annuncia un passo alla volta. ${VR.attiva ? 'Rispondi con la levetta (sinistra, destra, giù per l\'inchino, su per il giro) oppure muovendoti davvero, prima che la barra finisca:' : 'Premi il pulsante giusto prima che la barra finisca:'} nella <b>zona dorata</b> sei perfettamente a tempo.</p><button class="forte" data-ok="1">Musica!</button>`, q => { if (q.dataset.ok) { chiudi(); avviaBallo(chi); } }, true); } }); }
function avviaBallo(chi) {
  if (!st.cuore) { st.cuore = chi; impostaCuore(chi); }
  const abiti = [0x8a4bb0, 0xc4506a, 0x3a7a9c, 0xd9a03a], uomini = [0x7a2430, 0x2c5a4a, 0x4a3a7a, 0x8a5a2a], coppie = [5.2, 8.6, 12.5, 16.5].map((z, i) => ({ z, x: -21 + (i % 2 ? 1.5 : -1.5), fase: i * 1.7, d: [persona({ donna: true, guanti: GUANTI[i], pettine: ['cascata', 'perle', 'fontange', 'ricciolini'][i], fiori: i < 2 ? [0xf2b8c4, 0xfaf4ea] : undefined, ricco: 1, abito: abiti[i], sotto: 0xfaf0dc, capelli: [0x3a2414, 0xb5905a, 0x6a3a1c, 0x1c120c][i] }), persona({ tipo: ['cavaliere', 'poeta', 'paggio', 'barone'][i], abito: uomini[i], capelli: [0x2a1a10, 0x7a5230, 0x15100c, 0x9a8a78][i], grande: i % 2 === 0 })] }));
  const asp = PERSONE[chi].asp, partner = persona(asp.donna && !asp.cuffia ? { ...asp, guanti: GUANTI[0] } : asp); scena.add(partner); coppie.forEach(c => scena.add(...c.d)); if (st.compito) st.compito.zaino = null; aggiornaMano();
  ballo = { chi, t: 0, k: -1, inizio: 2.6, voto: 0, ang: 0, coppie, partner, prossima: 0.2, nota: 0, mossa: null, n: 12 }; ferma(); modo = 'ballo'; faro.visible = false; $('hud').hidden = true; $('ballo').hidden = false; $('bFigura').textContent = 'Inchinati al pubblico'; $('bEsito').textContent = 'Preparati'; $('bCorsa').style.width = '0'; SUONI.balla = true;
}
const durata = k => (k < 4 ? 2.6 : k < 8 ? 2.2 : 1.9);
function rispondi(id) {
  const b = ballo; if (!b || b.k < 0 || b.k >= b.n || b.dato) return; b.dato = true; const q = (b.t - b.inizio) / durata(b.k), a = b.figura;
  if (id !== a) { $('bEsito').textContent = 'Ahi, un piede!'; b.scossa = 0.4; SUONI.effetto('male'); return; }
  const oro = q > 0.45 && q < 0.85; b.voto += oro ? 2 : 1; $('bEsito').textContent = oro ? 'Perfetto!' : 'Bene, ma troppo presto'; if (!oro && q >= 0.85) $('bEsito').textContent = 'Bene, ma un po\' tardi'; b.mossa = { id, t: 0, d: 1.3, a0: b.ang };
}
function passoBallo(dt) {
  const b = ballo; b.t += dt; b.dtFigure = dt; stanzaOra = STANZE.galleria;
  while (b.t > b.prossima) { // il minuetto segue il ballo, non l'orologio
    if (SUONI.registrata === false && SUONI.ctx && SUONI.acceso && SUONI.ctx.state === 'running') SUONI.minuetto(b.nota, SUONI.ctx.currentTime + 0.02); // solo se manca il minuetto registrato
    b.nota++; b.prossima += BATTUTA;
  }
  const T = b.k < 0 ? b.inizio : durata(b.k), q = b.k < 0 ? 0 : (b.t - b.inizio) / T;
  if (b.k < 0 ? b.t >= b.inizio : b.k < b.n && q >= 1) {
    if (b.k >= 0) { if (!b.dato) { $('bEsito').textContent = 'Troppo tardi'; b.scossa = 0.25; } b.inizio += T; }
    b.k++; b.dato = false; if (b.k < b.n) { const k = Object.keys(FIGURE).filter(f => f !== b.figura); b.figura = k[Math.floor(Math.random() * k.length)]; $('bFigura').textContent = FIGURE[b.figura]; } else { b.fine = b.t + 2.2; b.figura = 'inchino'; b.mossa = { id: 'inchino', t: 0, d: 2, a0: b.ang }; $('bFigura').textContent = b.voto >= 17 ? 'La corte applaude!' : b.voto >= 9 ? 'Un bel ballo' : 'Che fatica, il minuetto'; }
  }
  $('bCorsa').style.width = (b.k >= 0 && b.k < b.n ? Math.min(100, (b.t - b.inizio) / durata(b.k) * 100) : 0) + '%'; if (b.fine && b.t > b.fine) return fineBallo();
  const m = b.mossa; let lato = 0, giu = 0; if (m) { m.t = Math.min(1, m.t + dt / m.d); const s = Math.sin(m.t * Math.PI), e = m.t * m.t * (3 - 2 * m.t); if (m.id === 'giro') b.ang = m.a0 + e * Math.PI * 2; if (m.id === 'sinistra') lato = -s; if (m.id === 'destra') lato = s; if (m.id === 'inchino') giu = s; if (m.t >= 1) b.mossa = null; }
  b.scossa = Math.max(0, (b.scossa || 0) - dt); const fermo = !!VR.attiva, a = fermo ? 0 : b.ang + Math.sin(b.t * 0.5) * 0.12, sx = Math.sin(a), sz = Math.cos(a), px = -sz, pz = sx, trema = b.scossa * Math.sin(b.t * 40) * 0.05; // px,pz = la tua destra
  if (fermo) { if (!b.posto) { b.posto = true; G.x = PISTA.x; G.z = PISTA.z - 1.05; G.yaw = Math.PI; } } else { G.x = PISTA.x - sx * 1.05 + px * lato * 0.8; G.z = PISTA.z - sz * 1.05 + pz * lato * 0.8; G.yaw = a + Math.PI + trema; G.pitch = -0.06 - giu * 0.3; b.giu = giu * 0.22; G.passo = b.t * 5; G.ampiezza = 0.5; } // in VR chi gioca sta fermo e la dama gira: la testa ringrazia
  const metti = (g, x, z, ry, chino) => { g.visible = true; g.position.set(x, 3 + Math.abs(Math.sin(b.t * 7.5)) * 0.03, z); g.rotation.y = ry; animaFigura(g, b.dtFigure, chino); };
  metti(b.partner, PISTA.x + sx * 1.35 + px * lato * 0.8, PISTA.z + sz * 1.35 + pz * lato * 0.8, a + Math.PI + (fermo ? b.ang : 0), giu);
  for (const c of b.coppie) { const w = b.t * 0.9 + c.fase, u = Math.sin(w), v = Math.cos(w), r = 0.62 + giu * 0.25; metti(c.d[0], c.x + u * r, c.z + v * r, w + Math.PI, giu); metti(c.d[1], c.x - u * r, c.z - v * r, w, giu); }
}
function chiudiBallo() { const b = ballo; if (!b) return; ballo = null; smonta(b.partner); b.coppie.forEach(c => c.d.forEach(smonta)); SUONI.balla = false; $('ballo').hidden = true; $('hud').hidden = false; modo = 'gioco'; G.x = PISTA.x; G.z = 0.4; G.pitch = 0.02; return b; }
function fineBallo() {
  const { voto } = chiudiBallo(); st.balli = (st.balli || 0) + 1; const p = passoOra();
  if (voto >= 17) punti(25, 'Hai danzato alla perfezione'); else if (voto < 9) sbaglio('Hai pestato i piedi a mezza corte', 8); if (p && p.t === 'ballo') avanti(); else salva();
}

// ---------------- Notte ----------------
let buio = 0; const GIORNO = { cielo: new THREE.Color(0xffffff), nebbia: new THREE.Color(0xe4e6dc), sole: new THREE.Color(0xfff0cc) }, LUNA = { cielo: new THREE.Color(0x1d2a5c), nebbia: new THREE.Color(0x141d42), sole: new THREE.Color(0x9fb8ff) };
function notte(dt) {
  const p = passoOra(), v = modo !== 'titolo' && (ballo || CANDELE.festa > 0 || (p && (p.notte || p.t === 'ballo'))) ? 1 : 0; buio += (v - buio) * Math.min(1, dt * 1.2); if (Math.abs(v - buio) < 0.004) buio = v;
  cielo.material.color.lerpColors(GIORNO.cielo, LUNA.cielo, buio); scena.fog.color.lerpColors(GIORNO.nebbia, LUNA.nebbia, buio); sole.color.lerpColors(GIORNO.sole, LUNA.sole, buio);
  luci.emi.intensity *= 1 - buio * 0.6; sole.intensity *= 1 - buio * 0.72; lampada.intensity *= 1 + buio * 0.7; CANDELE.passo(dt);
}
function passoCorte(dt) { sistemaGente(); muoviGuardie(dt); muoviLadro(dt); muoviAttore(dt); }
function comandiBallo() {
  for (const b of $('ballo').querySelectorAll('[data-f]')) { b.addEventListener('pointerdown', e => { e.preventDefault(); rispondi(b.dataset.f); }); b.addEventListener('click', e => { if (e.detail === 0) rispondi(b.dataset.f); }); }
  addEventListener('keydown', e => { const f = { ArrowLeft: 'sinistra', KeyA: 'sinistra', ArrowRight: 'destra', KeyD: 'destra', ArrowDown: 'inchino', KeyS: 'inchino', ArrowUp: 'giro', KeyW: 'giro' }[e.code]; if (ballo && f && !e.repeat) { e.preventDefault(); rispondi(f); } });
}
