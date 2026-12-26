// STORIA: gli attrezzi comuni ai capitoli dal 3 al 10, e l'uomo con la maschera. Va caricato dopo comparse.js e prima di capitolo3.js.
const missione = n => (id, dopo, da, titolo, premio, testo, passi, altro) => ({ id, g: 0, dopo, da, unico: true, capitolo: n, titolo, premio, testo, passi, ...altro });
// di notte un personaggio puo' aspettarti altrove: dove(passo, x, z, testo breve)
const dove = (p, x, z, testoBreve, notte = true) => ({ ...p, luogo: [x, z], notte, testoBreve });
function aggiungiCapitolo(n, nome, inizio, missioni, diario) {
  const i = COMPITI.reduce((a, c, k) => (c.capitolo ? k : a), -1) + 1; COMPITI.splice(i, 0, ...missioni);
  STORIE.splice(n - 1, 0, { nome: `Capitolo ${n}: ${nome}`, inizio, cap: diario.map(([id, t]) => [id, typeof t === 'string' ? () => t : t]) });
}
const inStoria = (id, extra) => { const c = st.compito; return !!c && c.id === id && (!extra || extra(passoOra(), c.passo)); };
// L'uomo con la maschera: argento a mezzo volto. La leggenda della maschera di ferro e' vera come leggenda; il resto e' inventato.
PERSONE.maschera = { nome: "L'uomo con la maschera", ruolo: 'nessuno sa il suo nome', x: -23.4, z: 20, ry: S / 2, dove: VIA, asp: { tipo: 'gemello', abito: 0x1f2430, capelli: 0x2a1a10, grande: true, gile: 0x3a3f4e, dettagli: 0xcfd4da, mantello: false, argento: true, scala: 1.04 }, frasi: ['Chi porta una maschera, almeno, sa di portarla.'] };
const co2p = (chi, t) => sc(chi, [[chi, t.replace(/[«»]/g, '')]]); // una battuta sola
