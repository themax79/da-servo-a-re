// PAGINE IN VR: ridisegna su una tela le finestre HTML del gioco (testi, pulsanti, icone, mappa), cosi' in VR si vedono e si premono
// le stesse identiche finestre del telefono. Restituisce i pulsanti trovati, con la loro posizione.
const vrMisura = document.createElement('canvas').getContext('2d');
const vrFont = cs => `${cs.fontStyle === 'italic' ? 'italic ' : ''}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
function vrTondo(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const vrTrasparente = c => !c || c === 'transparent' || /, 0\)$/.test(c);
function vrSvg(g, svg, X, Y) {
  const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; if (!r.width || !v || !v.width) return; const k = Math.min(r.width / v.width, r.height / v.height);
  const css = getComputedStyle(svg), px = parseFloat(css.paddingLeft) || 0, kk = px ? (r.width - px * 2) / v.width : k; g.save(); g.translate(r.left - X + (r.width - v.width * kk) / 2, r.top - Y + (r.height - v.height * kk) / 2); g.scale(kk, kk);
  for (const e of svg.querySelectorAll('path,circle')) {
    const c = getComputedStyle(e), p = new Path2D(e.tagName === 'path' ? e.getAttribute('d') : undefined); if (e.tagName === 'circle') p.arc(+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('r'), 0, 7);
    if (c.fill !== 'none') { g.fillStyle = c.fill; g.fill(p); } if (c.stroke !== 'none') { g.strokeStyle = c.stroke; g.lineWidth = parseFloat(c.strokeWidth) || 1; g.lineCap = c.strokeLinecap; g.lineJoin = c.strokeLinejoin; g.stroke(p); }
  } g.restore();
}
function vrTesto(g, nodo, cs, X, Y) {
  const t = nodo.data, re = /\S+/g, R = document.createRange(); let m; g.font = vrFont(cs); g.fillStyle = cs.color; g.textBaseline = 'alphabetic'; const tratto = parseFloat(cs.webkitTextStrokeWidth) || 0; g.lineWidth = tratto; g.strokeStyle = cs.color; g.lineJoin = 'round'; const scrivi = (q, x, y) => { g.fillText(q, x, y); if (tratto) g.strokeText(q, x, y); }; const f = g.measureText('Hg'), su = f.fontBoundingBoxAscent, alto = su + f.fontBoundingBoxDescent;
  while ((m = re.exec(t))) {
    R.setStart(nodo, m.index); R.setEnd(nodo, m.index + m[0].length); const q = R.getClientRects(); if (!q.length) continue;
    if (q.length === 1) { scrivi(m[0], q[0].left - X, q[0].top - Y + (q[0].height - alto) / 2 + su); continue; }
    for (let i = 0; i < m[0].length; i++) { R.setStart(nodo, m.index + i); R.setEnd(nodo, m.index + i + 1); const u = R.getClientRects()[0]; if (u) scrivi(m[0][i], u.left - X, u.top - Y + (u.height - alto) / 2 + su); } // parola spezzata su due righe
  }
}
function vrElemento(g, e, X, Y, out, radice) {
  const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return; const o = parseFloat(cs.opacity); if (!o) return;
  const r = e.getBoundingClientRect(), x = r.left - X, y = r.top - Y, w = r.width, h = r.height, a0 = g.globalAlpha; g.globalAlpha = a0 * o;
  if (e.tagName === 'svg') { vrSvg(g, e, X, Y); g.globalAlpha = a0; return; }
  if (e.tagName === 'CANVAS' || e.tagName === 'IMG') { try { g.drawImage(e, x, y, w, h); } catch (q) { /* tela vuota */ } g.globalAlpha = a0; return; }
  if (e.matches('.fuoco b,#bCorsa')) { g.globalAlpha = a0; return; } // il segno che corre e' un oggetto a parte, vedi vr.js
  if (!radice && w && h) {
    const rag = parseFloat(cs.borderTopLeftRadius) || 0; if (!vrTrasparente(cs.backgroundColor)) { vrTondo(g, x, y, w, h, rag); g.fillStyle = cs.backgroundColor; g.fill(); }
    const b = parseFloat(cs.borderTopWidth) || 0; if (b && cs.borderTopStyle !== 'none') { vrTondo(g, x + b / 2, y + b / 2, w - b, h - b, rag); g.lineWidth = b; g.strokeStyle = cs.borderTopColor; g.stroke(); }
    const s = parseFloat(cs.borderBottomWidth) || 0; if (s && !b) { g.fillStyle = cs.borderBottomColor; g.fillRect(x, y + h - s, w, s); }
  }
  if (e.tagName === 'BUTTON' && !e.disabled) out.pulsanti.push({ e, x, y, w, h });
  if (e.classList.contains('fuoco') || e.id === 'bBarra') out.barra = { e, x, y, w, h };
  if (e.tagName === 'LI' && e.parentElement.tagName === 'OL') { g.font = vrFont(cs); g.fillStyle = cs.color; g.textBaseline = 'top'; g.textAlign = 'right'; g.fillText([...e.parentElement.children].indexOf(e) + 1 + '.', x - 6, y + 2); g.textAlign = 'left'; }
  for (const f of e.childNodes) if (f.nodeType === 3) { if (f.data.trim()) vrTesto(g, f, cs, X, Y); } else if (f.nodeType === 1) vrElemento(g, f, X, Y, out);
  g.globalAlpha = a0;
}
// Una pagina: tela, trama e pulsanti. fondo(g, w, h) dipinge lo sfondo.
function nuovaPaginaVR() { const c = document.createElement('canvas'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, t, w: 1, h: 1, pulsanti: [], barra: null }; }
function dipingiVR(pag, el, fondo, k = 1.7) {
  const r = el.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)); k = Math.min(k, 2048 / Math.max(w, h));
  const W = Math.round(w * k), H = Math.round(h * k); if (pag.c.width !== W || pag.c.height !== H) { pag.c.width = W; pag.c.height = H; pag.t.dispose(); }
  const g = pag.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.setTransform(W / w, 0, 0, H / h, 0, 0); if (fondo) fondo(g, w, h);
  pag.w = w; pag.h = h; pag.pulsanti = []; pag.barra = null; vrElemento(g, el, r.left, r.top, pag, true); pag.t.needsUpdate = true; return pag;
}
const fondoBlu = (g, w, h) => { vrTondo(g, 1.5, 1.5, w - 3, h - 3, 18); g.fillStyle = 'rgba(12,14,24,.72)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(240,198,92,.55)'; g.stroke(); };
// la mappa nel visore: lo stesso foglio di pergamena steso del telefono. L'orlo si calcola una volta per misura
function orloFoglio(g, w, h, m) { const n = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return (v - Math.floor(v)) * 9 + m; }, A = 58; g.beginPath(); for (let i = 0; i <= 26; i++) g.lineTo(m + (w - m * 2) * i / 26, n(i)); for (let i = 1; i < 14; i++) g.lineTo(w - n(i + 50), (h - A) * i / 14); g.lineTo(w - m - 2, h - A); g.lineTo(w - A, h - m - 2); for (let i = 24; i >= 0; i--) g.lineTo(m + (w - A - m) * i / 25, h - n(i + 90)); for (let i = 14; i > 0; i--) g.lineTo(n(i + 130), h * i / 15); g.closePath(); }
const fondoFoglio = (g, w, h) => {
  orloFoglio(g, w, h, 1); g.fillStyle = '#5a3214'; g.fill(); g.save(); orloFoglio(g, w, h, 3.5); g.clip(); g.drawImage(ANTICO.carta, 0, 0, w, h); g.restore();
  const A = 58, q = g.createLinearGradient(w - A, h - A, w - A / 2, h - A / 2); q.addColorStop(0, '#b9935a'); q.addColorStop(0.9, '#e6cd94'); q.addColorStop(1, '#cfae70'); g.beginPath(); g.moveTo(w - 4, h - A); g.quadraticCurveTo(w - A * 0.55, h - A * 0.9, w - A * 0.95, h - A * 0.95); g.quadraticCurveTo(w - A * 0.9, h - A * 0.5, w - A, h - 4); g.closePath(); g.fillStyle = q; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#5a3214'; g.stroke();
};
function pieghePagina(pag) { // le pieghe della carta passano sopra il disegno
  const g = pag.c.getContext('2d'), k = pag.c.width / pag.w, { w, h } = pag; g.save(); g.setTransform(k, 0, 0, k, 0, 0); const riga = (x, y, a, b) => { const q = a > b ? g.createLinearGradient(0, y, 0, y + b) : g.createLinearGradient(x, 0, x + a, 0); q.addColorStop(0, 'rgba(90,50,20,0)'); q.addColorStop(0.45, 'rgba(90,50,20,.22)'); q.addColorStop(0.55, 'rgba(255,248,222,.42)'); q.addColorStop(1, 'rgba(255,248,222,0)'); g.fillStyle = q; g.fillRect(x, y, a, b); };
  for (const t of [1 / 3, 2 / 3]) riga(w * t - 6, 12, 12, h - 24); riga(12, h / 2 - 6, w - 24, 12); g.restore(); pag.t.needsUpdate = true;
}
const fondoFrase = (g, w, h) => { vrTondo(g, 0, 0, w, h, 16); g.fillStyle = 'rgba(12,14,24,.5)'; g.fill(); };
const fondoCarta = destra => (g, w, h) => { g.drawImage(ANTICO.carta, 0, 0, w, h); const q = g.createLinearGradient(destra ? 0 : w, 0, destra ? w : 0, 0); q.addColorStop(0, 'rgba(80,45,15,.45)'); q.addColorStop(0.06, 'rgba(80,45,15,.1)'); q.addColorStop(0.16, 'rgba(80,45,15,0)'); q.addColorStop(0.92, 'rgba(120,80,30,0)'); q.addColorStop(1, 'rgba(120,80,30,.14)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };

// ---------------- Il diario: un libro vero, da tenere davanti ----------------
const VRL = { w: 0.37, h: 0.482, alto: 0.05 }; // misure di una pagina, in metri
function libroVR() {
  const g = new THREE.Group(), b = { g, pag: [0, 1, 2, 3].map(nuovaPaginaVR), i: -1, volta: null, apre: 0, stato: 'chiuso', el: null }, { w, h } = VRL, L = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const cuoio = new THREE.MeshLambertMaterial({ map: tela(300, 400, q => q.drawImage(ANTICO.cuoio, 0, 0), { fermo: true }) }), righe = tela(8, 64, q => { q.fillStyle = '#e6d3a0'; q.fillRect(0, 0, 8, 64); q.fillStyle = '#94743f'; for (let y = 0; y < 64; y += 4) q.fillRect(0, y, 8, 1); }), taglio = new THREE.MeshLambertMaterial({ map: righe });
  const scatola = m => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m), pagina = m => new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-S / 2), m);
  b.dorso = scatola(cuoio); b.dorso.scale.set(0.05, 0.008, h + 0.03); b.dorso.position.y = -0.006; b.piattoD = scatola(cuoio); b.piattoD.scale.set(w + 0.02, 0.008, h + 0.03); b.piattoD.position.set((w + 0.02) / 2, -0.005, 0);
  b.bloccoD = scatola(taglio); b.bloccoS = scatola(taglio); const foglio = () => new THREE.MeshBasicMaterial({ fog: false });
  b.destra = pagina(foglio()); b.sinistra = pagina(foglio()); b.destra.position.x = w / 2; b.sinistra.position.x = -w / 2; b.destra.userData.lato = 1; b.sinistra.userData.lato = 0;
  // il foglio che gira si incurva: due facce sulla stessa griglia
  const geo = new THREE.PlaneGeometry(w, h, 14, 1).rotateX(-S / 2), geo2 = geo.clone(), uv = geo2.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k));
  b.fronte = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.FrontSide, fog: false })); b.retro = new THREE.Mesh(geo2, new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false })); b.fronte.frustumCulled = b.retro.frustumCulled = false; b.x0 = Array.from({ length: geo.attributes.position.count }, (_, k) => geo.attributes.position.getX(k) + w / 2);
  // copertina
  b.cop = new THREE.Group(); b.piattoS = scatola([cuoio, cuoio, new THREE.MeshLambertMaterial({ map: null }), cuoio, cuoio, cuoio]); b.piattoS.scale.copy(b.piattoD.scale); b.piattoS.position.set((w + 0.02) / 2, 0, 0); b.cop.add(b.piattoS);
  b.linguette = nuovaPaginaVR(); b.barraL = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: b.linguette.t, transparent: true, fog: false })); b.barraL.userData.linguette = true;
  g.add(b.dorso, b.piattoD, b.bloccoD, b.bloccoS, b.destra, b.sinistra, b.fronte, b.retro, b.cop, b.barraL); g.visible = false; return b;
}
function copertinaVR(b) {
  const m = b.piattoS.material[2]; if (m.map) m.map.dispose(); m.map = tela(512, 640, (g, w, h) => { g.drawImage(ANTICO.piatto, 0, 0, w, h); g.fillStyle = '#e0b356'; g.save(); g.translate(w / 2 - 66, 190); g.scale(1.1, 1.1); g.fill(new Path2D('M10 60 4 18l25 20L60 4l31 34 25-20-6 42zM10 62h100v6H10z')); g.restore(); g.textAlign = 'center'; g.font = '400 84px Fell, Georgia, serif'; g.fillText('Diario', w / 2, 380); g.font = '500 40px Alegreya, sans-serif'; g.fillText(st.nome || '', w / 2, 440, w - 90); }, { fermo: true }); m.needsUpdate = true;
}
function piegaVR(b, a) { // a: 0 = a destra, 1 = a sinistra
  const { w } = VRL, th = a * Math.PI, base = Math.max(b.hd, b.hs) + 0.002, n = 14, X = [0], Y = [0]; let x = 0, y = 0;
  for (let k = 0; k < n; k++) { const t = th + Math.sin(th) * 0.75 * (0.5 - (k + 0.5) / n) * (b.volta && b.volta.avanti ? -1 : 1), u = Math.max(0, Math.min(Math.PI, t)); x += Math.cos(u) * w / n; y += Math.sin(u) * w / n; X.push(x); Y.push(y); }
  for (const m of [b.fronte, b.retro]) { const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const c = Math.round(b.x0[k] / w * n); p.setX(k, X[c]); p.setY(k, base + Y[c]); } p.needsUpdate = true; }
}
function spessoriVR(b) { const { w, h, alto } = VRL, n = libro && libro.pagine.length > 1 ? Math.max(0, Math.min(1, (b.volta ? b.volta.j : b.i) / (libro.pagine.length - 1))) : b.lette || 0; b.lette = n; b.hd = 0.006 + (1 - n) * alto; b.hs = 0.006 + n * alto; b.bloccoD.scale.set(w - 0.002, b.hd, h - 0.004); b.bloccoD.position.set(w / 2, b.hd / 2, 0); b.bloccoS.scale.set(w - 0.002, b.hs, h - 0.004); b.bloccoS.position.set(-w / 2, b.hs / 2, 0); b.destra.position.y = b.hd + 0.0012; b.sinistra.position.y = b.hs + 0.0012; }
function leggiPagineVR(b, a, c) { const P = $('libro').querySelectorAll('.strato>.pagina'); dipingiVR(b.pag[a], P[0], fondoCarta(false), 1.9); dipingiVR(b.pag[c], P[1] || P[0], fondoCarta(true), 1.9); }
const metteVR = (m, p) => { m.material.map = p.t; m.material.needsUpdate = true; m.userData.pag = p; };
function diarioVR(dt, nuovo) { // nuovo: il contenuto HTML e' cambiato
  const b = VR.corredo.libro, qui = !!libro && !$('velo').hidden;
  if (qui && b.el !== libro) { b.el = libro; b.i = libro.i; b.volta = null; b.stato = 'apre'; b.apre = 0; copertinaVR(b); leggiPagineVR(b, 0, 1); metteVR(b.sinistra, b.pag[0]); metteVR(b.destra, b.pag[1]); b.g.visible = true; b.posa = true; nuovo = false; linguetteVR(b); }
  if (!qui && b.el) { b.el = null; if (!$('velo').hidden || !VR.attiva) { b.g.visible = false; b.stato = 'chiuso'; } else { b.stato = 'chiude'; b.volta = null; SUONI.effetto('pagina'); } }
  if (!b.g.visible) return;
  if (qui && nuovo && !b.volta) {
    if (libro.i === b.i) leggiPagineVR(b, b.pag.indexOf(b.sinistra.userData.pag), b.pag.indexOf(b.destra.userData.pag));
    else { // pagine nuove nelle due tele libere, poi il foglio gira
      const s = b.pag.indexOf(b.sinistra.userData.pag), d = b.pag.indexOf(b.destra.userData.pag), [ns, nd] = [0, 1, 2, 3].filter(k => k !== s && k !== d), avanti = libro.i > b.i; leggiPagineVR(b, ns, nd); b.volta = { t: 0, avanti, j: libro.i, ns, nd }; SUONI.effetto('pagina');
      metteVR(b.fronte, b.pag[avanti ? d : nd]); metteVR(b.retro, b.pag[avanti ? ns : s]); if (avanti) metteVR(b.destra, b.pag[nd]); else metteVR(b.sinistra, b.pag[ns]);
    } linguetteVR(b);
  }
  if (b.volta) { const v = b.volta; v.t = Math.min(1, v.t + dt / 1.15); const e = v.t * v.t * (3 - 2 * v.t); spessoriVR(b); piegaVR(b, v.avanti ? e : 1 - e); if (v.t >= 1) { metteVR(b.sinistra, b.pag[v.ns]); metteVR(b.destra, b.pag[v.nd]); b.i = v.j; b.volta = null; } } else spessoriVR(b);
  if (b.stato === 'apre') { b.apre = Math.min(1, b.apre + dt / 0.8); if (b.apre >= 1) b.stato = 'aperto'; } if (b.stato === 'chiude') { b.apre = Math.max(0, b.apre - dt / 0.7); if (b.apre <= 0) { b.stato = 'chiuso'; b.fermo = 0.35; SUONI.effetto('porta'); } } if (b.stato === 'chiuso' && b.fermo > 0) { b.fermo -= dt; if (b.fermo <= 0) b.g.visible = false; }
  const e = b.apre * b.apre * (3 - 2 * b.apre), aperto = b.apre >= 0.98; b.cop.rotation.z = e * Math.PI; b.cop.position.y = (b.hd + 0.008) * (1 - e) - 0.005 * e; b.sinistra.visible = b.bloccoS.visible = aperto; b.fronte.visible = b.retro.visible = !!b.volta; b.barraL.visible = aperto && qui; b.g.children.forEach(m => (m.renderOrder = 0));
}
function linguetteVR(b) { const e = $('pannello').querySelector('.segnalibri'); if (!e) return; dipingiVR(b.linguette, e); b.barraL.scale.set(VRL.w * 1.9, VRL.w * 1.9 * b.linguette.h / b.linguette.w, 1); b.barraL.position.set(0, 0.07, -VRL.h / 2 - 0.035); b.barraL.rotation.x = -0.35; b.barraL.userData.pag = b.linguette; }
