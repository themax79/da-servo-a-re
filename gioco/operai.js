// OPERAI: affida i conti lunghi ad altri fili del processore (operaio.js). All'avvio ne lavorano fino a tre insieme, poi ne resta uno per le persone.
// Senza Worker, o se un operaio si ferma, chi chiede riceve null e fa il lavoro da solo.
const OPERAI = {
  squadra: [], n: 0, attesa: new Map(), avvio: false, lavori: [], fatti: 0, tele: {},
  assumi(k) { try { for (let i = 0; i < k; i++) { const w = new Worker('operaio.js'), o = { w, carico: 0, miei: new Set() }; w.onmessage = e => this.torna(o, e.data); w.onerror = () => this.licenzia(o); this.squadra.push(o); } } catch (e) { /* niente operai: si fa come sempre */ } },
  torna(o, { n, esito }) { const f = this.attesa.get(n); this.attesa.delete(n); o.miei.delete(n); o.carico--; if (esito) this.fatti++; if (f) f(esito || null); },
  licenzia(o) { this.squadra = this.squadra.filter(x => x !== o); o.w.terminate(); for (const n of [...o.miei]) this.torna(o, { n }); },
  riposa() { for (const o of this.squadra.slice(1)) if (!o.miei.size) this.licenzia(o); },
  chiedi(lavoro, dati, passa = []) { // una promessa con il risultato, o null
    const o = this.squadra.reduce((a, b) => (!a || b.carico < a.carico ? b : a), null); if (!o) return null; const n = ++this.n; try { o.w.postMessage({ n, lavoro, dati }, passa); } catch (e) { return null; }
    o.carico++; o.miei.add(n); return new Promise(r => this.attesa.set(n, r));
  },
  async attendi() { await Promise.all(this.lavori); this.lavori = []; this.avvio = false; },
  // una figura dettagliata: null finche' non e' pronta. c ricorda a che punto e'
  figura(c) {
    if (c.esito) { const e = c.esito, g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(e.ix, 1)); for (const k in e.a) g.setAttribute(k, new THREE.BufferAttribute(...e.a[k])); g.boundingSphere = new THREE.Sphere(V(0, 1.05, 0), 1.6); if (e.mani) { g.userData.mani = e.mani; maniF(g, false); } return g; }
    if (c.daSolo) return tappaF(c); if (c.chiesto) return null; const p = this.chiedi('figura', { o: c.o, q: c.L.q, senzaTesta: c.senzaTesta }); if (!p) { c.daSolo = true; return null; } c.chiesto = true; p.then(e => { if (e) c.esito = e; else c.daSolo = true; }); return null;
  },
  async anticipa(passo) { // dipinge subito le superfici che hanno un rilievo: gli operai lo calcolano mentre qui si arredano le stanze
    this.avvio = this.squadra.length > 0; if (!this.avvio) return;
    for (const nome in DIPINTI) { const p = this.chiedi('dipinto', { nome }); if (p) this.lavori.push(p.then(e => { if (!e) return; const c = document.createElement('canvas'); c.width = e.w; c.height = e.h; c.getContext('2d', { willReadFrequently: true }).putImageData(new ImageData(e.D, e.w, e.h), 0, 0); this.tele[nome] = c; })); }
    const s0 = seme; trameFuori(); await passo('Dipingo soffitti e pareti'); seme = 11; trameSala(); legnoGalleria(); await passo(); for (const k of ['damascoRosso', 'damascoApollo', 'damascoCremisi', 'damascoMarte', 'damascoVelluto', 'damascoNobili', 'damascoCoperto', 'damascoVerde', 'damascoBlu', 'damascoFiori', 'marmoBianco', 'marmoVerde', 'marmoRosso', 'marmoScala']) if (TRAMA[k]) rilievoSala(k); seme = s0;
  }
};
