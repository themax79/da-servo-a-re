// PROGRAMMI: prepara in anticipo i programmi della scheda grafica. Il gioco li chiederebbe uno alla volta, fermandosi ad aspettare ognuno (blocchi di un secondo
// entrando in una stanza). Qui l'elenco scritto da strumenti/programmi.js parte tutto insieme all'avvio: il browser li prepara in parallelo mentre si costruisce il palazzo.
// Se l'elenco manca o un programma e' cambiato, si fa come sempre: niente si rompe.
const PROGRAMMI = {
  visti: window.REGISTRA_PROGRAMMI ? [] : null, usati: 0, mancati: 0, pronti: new Map(), // visti: l'elenco che si registra solo con strumenti/programmi.js
  chiave: (v, f, l) => v + '\u0001' + f + '\u0001' + l.join(),
  async carica() { try { const r = await fetch('programmi.json'); if (r.ok) this.elenco = await r.json(); } catch (e) { /* senza elenco: uno alla volta */ } },
  monta(gl, subito) {
    const V0 = {}, testo = new WeakMap(), pezzi = new WeakMap(), nomi = new WeakMap(), vero = new WeakMap(), P = this;
    for (const k of ['shaderSource', 'compileShader', 'attachShader', 'bindAttribLocation', 'linkProgram', 'useProgram', 'deleteProgram']) V0[k] = gl[k].bind(gl);
    const lega = (p, v, f, l, S) => { S = S || [gl.createShader(gl.VERTEX_SHADER), gl.createShader(gl.FRAGMENT_SHADER)]; [v, f].forEach((t, i) => { V0.shaderSource(S[i], t); V0.compileShader(S[i]); V0.attachShader(p, S[i]); }); for (let i = 0; i < l.length; i += 2) V0.bindAttribLocation(p, l[i], l[i + 1]); V0.linkProgram(p); return S; };
    // three.js consegna i testi un pezzo alla volta: si aspetta di averli tutti, poi si guarda se il programma c'e' gia'
    gl.shaderSource = (s, t) => { testo.set(s, t); }; gl.compileShader = () => {};
    gl.attachShader = (p, s) => { pezzi.set(p, [...(pezzi.get(p) || []), s]); }; gl.bindAttribLocation = (p, i, n) => { nomi.set(p, [...(nomi.get(p) || []), i, n]); };
    gl.linkProgram = p => {
      const S = pezzi.get(p), [v, f] = S.map(s => testo.get(s)), l = nomi.get(p) || [], k = P.chiave(v, f, l), q = P.pronti.get(k); if (P.visti) P.visti.push([v, f, l]);
      if (q && q.length) { vero.set(p, q.shift()); P.usati++; } else { lega(p, v, f, l, S); P.mancati++; }
    };
    let ultimoP = null, ultimoV = null; gl.useProgram = p => { if (p !== ultimoP) { ultimoP = p; ultimoV = p && vero.get(p) || p; } V0.useProgram(ultimoV); };
    gl.deleteProgram = p => { const q = vero.get(p); if (q) V0.deleteProgram(q); V0.deleteProgram(p); if (p === ultimoP) ultimoP = ultimoV = null; };
    for (const k of ['getProgramParameter', 'getProgramInfoLog', 'getUniformLocation', 'getAttribLocation', 'getActiveUniform', 'getActiveAttrib', 'getUniformBlockIndex', 'uniformBlockBinding', 'getActiveUniformBlockParameter', 'getActiveUniformBlockName', 'getActiveUniforms', 'getFragDataLocation']) { if (!gl[k]) continue; const o = gl[k].bind(gl); gl[k] = (p, ...a) => o(vero.get(p) || p, ...a); }
    gl.canvas.addEventListener('webglcontextlost', () => { P.pronti.clear(); ultimoP = ultimoV = null; });
    gl.canvas.addEventListener('webglcontextrestored', () => { try { if (!$('carica').hidden && !sessionStorage.getItem('ricaricata')) { sessionStorage.setItem('ricaricata', '1'); location.reload(); } } catch (e) { /* si continua cosi' */ } }); // perso durante il caricamento: riflessi e ombre gia' fatti sono vuoti, si ricomincia una volta sola
    if (subito && this.elenco) for (const [a, b, l] of this.elenco.prog) { const [v, f] = [a, b].map(q => q.map(i => this.elenco.righe[i]).join('\n')), k = this.chiave(v, f, l), p = gl.createProgram(); lega(p, v, f, l).forEach(s => gl.deleteShader(s)); if (!this.pronti.has(k)) this.pronti.set(k, []); this.pronti.get(k).push(p); }
    this.elenco = null;
  }
};
// CARICO: porta alla scheda grafica le stanze vicine prima che si aprano le porte, un pezzo ogni due immagini, nascosto dietro i muri (un solo triangolo).
const CARICO = {
  coda: [], fatti: new WeakSet(), stanza: null, n: 0, ora: null,
  cambia() { // le stanze dietro le porte vicine, poi quelle dopo
    this.stanza = stanzaOra; const C = [], visti = new Set([chiaveGruppo(stanzaOra.id)]); let giro = [stanzaOra.id];
    for (let k = 0; k < 2; k++) { const poi = []; for (const id of giro) for (const p of STANZE[id].porte) { const o = altraStanza(p, id), q = chiaveGruppo(o); if (!visti.has(q)) { visti.add(q); C.push(q); } poi.push(o); } giro = poi; } this.coda = C;
  },
  immagini() { // le immagini grandi si caricano mentre e' aperto il menu, una alla volta: non pesano sull'avvio ne' alla prima occhiata
    const T = new Set(), visti = new Set(); for (const B of [BE.gruppo, ...Object.values(SALE.fatte).map(s => s.bella), ...Object.values(FUORI.gruppi).map(g => g.bella)]) if (B) B.traverse(o => { const m = o.material; if (!m || visti.has(m)) return; visti.add(m); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) if (m[k] && m[k].image) T.add(m[k]); }); return [...T];
  },
  verso() { // la porta a cui ti stai avvicinando: quella stanza passa davanti alle altre, e finche' non e' pronta si carica un pezzo a ogni immagine
    let m = null, dm = 9; const fx = -Math.sin(G.yaw), fz = -Math.cos(G.yaw); for (const id of [stanzaOra.id]) for (const p of STANZE[id].porte) { const dx = p.x - G.x, dz = p.z - G.z, d = Math.hypot(dx, dz); if (d < dm && (d < 2.5 || (dx * fx + dz * fz) / d > 0.5)) { dm = d; m = chiaveGruppo(altraStanza(p, id)); } }
    const i = m ? this.coda.indexOf(m) : -1; if (i > 0) { this.coda.splice(i, 1); this.coda.unshift(m); } return i >= 0;
  },
  prossimo(g) { const S = [g]; while (S.length) { const o = S.pop(); if (o !== g && !o.visible) continue; if (o.geometry && !this.fatti.has(o)) return o; S.push(...o.children); } return null; },
  // Quello che e' nel luogo aperto ma alle tue spalle: senza questo arriva tutto insieme appena ti giri. Un poco per immagine lo si disegna anche se e' fuori dalla vista.
  mano: null, dietro: { coda: [], n: 0, ora: [] },
  peso(o) { const g = o.geometry; let b = g.index ? g.index.array.byteLength : 0; for (const k in g.attributes) { const a = g.attributes[k]; b += (a.data || a).array.byteLength; } return b; },
  alleSpalle() {
    const D = this.dietro; if (!D.coda.length) { if (D.n-- > 0) return; D.n = 30; scena.traverseVisible(o => { if (o.geometry && o.material && o.frustumCulled && !this.fatti.has(o)) D.coda.push(o); }); }
    let resto = 6e5; while (D.coda.length && resto > 0) { const o = D.coda.pop(); if (this.fatti.has(o)) continue; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } if (!v) continue; this.fatti.add(o); if (!o.frustumCulled) continue; o.frustumCulled = false; D.ora.push(o); resto -= this.peso(o); }
  },
  prima() {
    if (QUIETE.si) return; // durante un'animazione da vicino non si carica niente in anticipo
    if (modo !== 'ballo') this.alleSpalle();
    if ((modo === 'gioco' || modo === 'pausa') && !this.mano && MANO_PRONTA.grado !== gradoDi(st.punti) && (MANO_PRONTA.grado < 0 || !$('velo').hidden)) { const g = MANO_PRONTA.prepara(); if (g) { g.position.set(G.x, -60, G.z); scena.add(g); this.mano = g; } }
    if (modo === 'titolo' && GRAFICA.bella && ++this.n % 3 === 0) { this.album = this.album || this.immagini(); if (this.album.length) rend.initTexture(this.album.pop()); }
    if (!stanzaOra || modo !== 'gioco') return; if (stanzaOra !== this.stanza) this.cambia(); const fretta = this.verso(); if (!this.coda.length || (++this.n % 2 && !fretta)) return;
    const g = GRUPPI[this.coda[0]], o = g && !g.visible && this.prossimo(g); if (!o) { this.coda.shift(); return; } this.fatti.add(o);
    const spenti = []; g.traverse(q => { if (q !== o && q.visible && (q.geometry || q.isLight)) { let p = o, sopra = false; while (p) { if (p === q) sopra = true; p = p.parent; } if (!sopra) { q.visible = false; spenti.push(q); } } });
    const r = o.geometry.drawRange, s = [r.start, r.count]; o.geometry.setDrawRange(0, 3); this.ora = { g, o, spenti, s, cull: o.frustumCulled }; o.frustumCulled = false; g.visible = g.matrixWorldAutoUpdate = true;
  },
  dopo() { for (const o of this.dietro.ora) o.frustumCulled = true; this.dietro.ora.length = 0; if (this.mano) { if (this.mano.parent === scena) scena.remove(this.mano); this.mano = null; } const a = this.ora; if (!a) return; this.ora = null; a.o.geometry.setDrawRange(...a.s); a.o.frustumCulled = a.cull; a.g.visible = a.g.matrixWorldAutoUpdate = false; for (const q of a.spenti) q.visible = true; }
};
function disegnaScena() { SETTORI.passo(); CARICO.prima(); DISSOLVI.vista(camera); rend.render(scena, camera); CARICO.dopo(); }
