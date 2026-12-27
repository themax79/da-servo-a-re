// OPERAIO: il secondo filo del gioco. Qui si modellano le persone dettagliate, si dipingono gli affreschi e si calcolano i rilievi dei materiali, mentre il filo principale continua a disegnare.
// Riceve { n, lavoro, dati } e risponde { n, esito }. Se qualcosa manca, la pagina fa da sola come sempre.
self.window = self; self.document = { createElement: () => new OffscreenCanvas(1, 1) }; // le tele di un operaio non stanno nella pagina
const LAVORI = {
  figura({ o, q, senzaTesta }) {
    const c = { L: new Figura(q), o, k: 0, senzaTesta }; let g; do g = tappaF(c); while (!g);
    const esito = { ix: g.index.array, mani: g.userData.mani, a: {} }, passa = [esito.ix.buffer]; for (const k in g.attributes) { const b = g.attributes[k]; esito.a[k] = [b.array, b.itemSize, b.normalized]; passa.push(b.array.buffer); } return [esito, passa];
  },
  settori(d) { const e = calcolaSettori(d); return [e, [e.celle.buffer, ...e.livelli.flatMap(l => [l.ix.buffer, l.da.buffer])]]; },
  mantello({ chi }) { // i colori della pelle di un animale: si fa la strada di sempre e ci si ferma appena la tela e' pronta
    if (!self.OPERAIO) { self.OPERAIO = true; for (const f of ['animali.js', 'falconiere.js']) try { importScripts(f); } catch (x) { /* la parte che vive nella pagina qui non serve */ } }
    const g = chi === 'falco' ? FALCO3D.prepara() : BESTIE.VARI[chi] ? BESTIE.prepara(chi) : STORMI.prepara(chi, 1, null); try { while (!g.next().done); } catch (e) { if (!e.D) throw e; return [{ D: e.D }, [e.D.buffer]]; } throw new Error('niente tela');
  },
  dipinto({ nome }) { const c = DIPINTI[nome]().image, D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return [{ w: c.width, h: c.height, D }, [D.buffer]]; },
  rilievo({ pixel, o }) { const e = calcolaRilievo(pixel, o); return [e, [e.normali.buffer, e.ruvidi.buffer]]; }
};
importScripts('lib/three.min.js', 'mappa.js', 'trame.js', 'mondo.js', 'figure.js', 'uomini.js', 'mani.js', 'acconciature.js', 'dame.js', 'candele.js', 'bella.js', 'sale.js', 'galleria.js', 'cornici.js', 'saloni.js', 'volta.js', 'guerra.js', 'apollo.js', 'parata.js', 'regie.js', 'scale.js', 'fuori.js', 'settori.js', 'tessuti.js', 'natura.js', 'dati.js');
preparaPrimitive(); primitiveFini();
self.onmessage = e => { const { n, lavoro, dati } = e.data; try { const [esito, passa] = LAVORI[lavoro](dati); self.postMessage({ n, esito }, passa); } catch (x) { self.postMessage({ n, errore: String(x) }); } };
