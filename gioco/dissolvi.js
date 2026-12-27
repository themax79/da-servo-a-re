// DISSOLVI: nessun oggetto cambia mai di colpo. Quando ci si avvicina o ci si allontana, la versione semplice e quella ricca si danno il cambio
// punto per punto: dove ne sparisce uno compare l'altro, quindi non ci sono buchi ne' trasparenze. Regola per tutto quello che ha piu' finezze.
// Due modi. A distanza (copie ripetute con InstancedMesh): attrezza(materiale), poi pesi() e metti(). A tempo (oggetti singoli): scegli(q, 'versione').
const DISSOLVI = {
  MEDIA: 1.8, cala: 1, DURA: 1.1, attivi: new Set(), note: new Set(), gemelli: new Map(), prima: 0, dove: null, salto: true, n: 0, // salto: chi gioca e' stato spostato di colpo, tutto si mette subito a posto
  // aSf: 0 = intero; da 0 a 1 = sta entrando; da 0 a -1 = sta uscendo, nei punti lasciati dall'altro
  inietta(s) {
    s.vertexShader = 'attribute float aSf; varying float vSf;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSf = aSf;');
    s.fragmentShader = 'varying float vSf;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (abs(vSf) > 0.0008) { float nSf = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (vSf > 0.0 ? nSf >= vSf : nSf < -vSf) discard; }');
  },
  attrezza(m) { if (m.userData.sf) return m; m.userData.sf = true; const c = m.onBeforeCompile, k = m.customProgramCacheKey.call(m); m.onBeforeCompile = function (s, r) { c.call(m, s, r); DISSOLVI.inietta(s); }; m.customProgramCacheKey = () => 'sf' + k; m.needsUpdate = true; return m; },
  // ---- a distanza ----
  prepara(m) { // ogni gruppo di copie ha il suo peso per copia
    const g = m.geometry, q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; const a = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count), 1); a.setUsage(THREE.DynamicDrawUsage); q.setAttribute('aSf', a); m.geometry = q; return m;
  },
  // quanto e' piccolo lo schermo: su un telefono la stessa cosa si vede piu' piccola, e il dettaglio serve solo piu' da vicino. sul visore, che riempie gli occhi, un po' piu' da lontano
  piccolo: null, get schermo() { if (VR.attiva) return 0.85 * this.cala; if (this.piccolo === null) this.piccolo = Math.min(innerWidth, innerHeight) < 520; return (this.piccolo ? 1.45 : 1) * this.cala; }, // misurare la finestra costa: solo quando cambia
  pesi(d, D, largo = 0.22) { // quali finezze si vedono a distanza d, e quanto: attorno a ogni soglia D[i] c'e' una fascia di passaggio
    d *= DISSOLVI.schermo;
    for (let i = 0; i < D.length; i++) { const b = D[i] * largo, a = D[i] - b, c = D[i] + b; if (d <= a) return [[i, 0]]; if (d < c) { const v = Math.min(0.997, Math.max(0.003, (d - a) / (c - a))); return [[i, -v], [i + 1, v]]; } } return [[D.length, 0]];
  },
  metti(m, M, colore, v) { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, M); if (colore) m.setColorAt(m.count, colore); m.geometry.attributes.aSf.setX(m.count++, v); },
  chiudi(m) { if (m.userData.vista) DISSOLVI.ricorda(m); m.visible = m.count > 0; if (!m.visible) return; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.geometry.attributes.aSf.needsUpdate = true; },
  // ---- solo cio' che e' nello sguardo: una fila di copie (cancellata, alberi, busti) si disegnerebbe tutta anche se se ne vede una ----
  file: new Set(), tronco: new THREE.Frustum(), palla: new THREE.Sphere(), occhio: new THREE.Matrix4(), vecchio: new THREE.Matrix4(),
  ricorda(m) { // l'elenco intero, cosi' come l'ha scritto posa()
    const u = m.userData, n = m.count, k = m.instanceMatrix.count, t = u.tutte || (u.tutte = { M: new Float32Array(k * 16), s: new Float32Array(k), c: null, si: new Uint8Array(k), n: 0 }), a = m.geometry.attributes.aSf;
    t.M.set(m.instanceMatrix.array.subarray(0, n * 16)); t.s.set(a.array.subarray(0, n)); if (m.instanceColor) (t.c = t.c || new Float32Array(k * 3)).set(m.instanceColor.array.subarray(0, n * 3)); t.n = n; t.si.fill(1); t.nuova = true; t.a = a; DISSOLVI.file.add(m);
  },
  tieni(m, si) { // si(i): la copia i si vede? Riscrive l'elenco solo se cambia qualcosa
    const t = m.userData.tutte; let cambia = false; for (let i = 0; i < t.n; i++) { const v = si(i) ? 1 : 0; if (v !== t.si[i]) { t.si[i] = v; cambia = true; } } if (!cambia) return;
    let n = 0; for (let i = 0; i < t.n; i++) if (t.si[i]) { m.instanceMatrix.array.set(t.M.subarray(i * 16, i * 16 + 16), n * 16); t.a.array[n] = t.s[i]; if (t.c) m.instanceColor.array.set(t.c.subarray(i * 3, i * 3 + 3), n * 3); n++; }
    m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = t.a.needsUpdate = true; if (t.c) m.instanceColor.needsUpdate = true; }
  },
  intere() { for (const m of this.file) this.tieni(m, () => true); this.vecchio.elements[0] = NaN; }, // per le fotografie dei riflessi e per il visore, che guarda con due occhi
  vista(camera) { // un attimo prima di disegnare
    if (VR.attiva) { if (!this.tutto) this.intere(); this.tutto = true; for (const m of this.file) m.userData.tutte.nuova = false; return; } this.tutto = false;
    camera.updateMatrixWorld(); const P = this.occhio.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), fermo = P.equals(this.vecchio); if (!fermo) { this.vecchio.copy(P); this.tronco.setFromProjectionMatrix(P); }
    for (const m of this.file) { const t = m.userData.tutte; if (fermo && !t.nuova) continue; t.nuova = false; const g = m.geometry; if (!t.palla) { const b = new THREE.Box3().setFromBufferAttribute(g.attributes.position); t.palla = b.getBoundingSphere(new THREE.Sphere()); t.palla.radius += 0.3; } this.tieni(m, i => { _M.fromArray(t.M, i * 16); return this.tronco.intersectsSphere(this.palla.copy(t.palla).applyMatrix4(_M)); }); }
  },
  // ---- a tempo ----
  gemello(m) { // lo stesso materiale, capace di dissolversi; quello di partenza resta com'e' e non costa niente in piu'
    if (Array.isArray(m) || m.isShaderMaterial || m.isPointsMaterial || m.isSpriteMaterial) return null; if (m.userData.sf) return m; let q = this.gemelli.get(m);
    if (!q) { q = m.clone(); q.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); DISSOLVI.inietta(s); }; q.customProgramCacheKey = () => 'sf' + m.customProgramCacheKey(); this.gemelli.set(m, q); }
    if (!q.envMap !== !m.envMap) q.needsUpdate = true; q.envMap = m.envMap; for (const k of ['envMapIntensity', 'emissiveIntensity', 'opacity', 'map']) if (m[k] !== undefined) q[k] = m[k]; if (m.color) q.color.copy(m.color); return q;
  },
  pesa(o, v) { // v = null: torna intero
    const u = o.userData; if (v === null) { if (u.sfO) { if (o.material === u.sfO[1]) o.material = u.sfO[0]; if (o.geometry === u.sfO[3]) o.geometry = u.sfO[2]; u.sfO = null; } o.layers.mask = 1; return; }
    if (!u.sfO) { const q = o.isMesh && this.gemello(o.material); if (!q) { o.layers.mask = v > 0 ? +(v > 0.5) : +(v > -0.5); return; } const g = o.geometry, n = o.isInstancedMesh ? o.instanceMatrix.count : 1; if (!u.sfG || u.sfG[0] !== g) { const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(g.index); c.boundingSphere = g.boundingSphere; c.boundingBox = g.boundingBox; c.setAttribute('aSf', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); c.drawRange = g.drawRange; u.sfG = [g, c]; } u.sfO = [o.material, q, g, u.sfG[1]]; o.geometry = u.sfG[1]; o.material = q; }
    else this.gemello(u.sfO[0]); const a = o.geometry.attributes.aSf; a.array.fill(v); a.needsUpdate = true;
  },
  pezzi(q, n) { const c = q.pezzi || (q.pezzi = {}); if (!c[n]) { c[n] = []; for (const g of q.v[n]) g.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) c[n].push(o); }); } return c[n]; },
  mostra(q, n, si) { for (const g of q.v[n]) g.visible = si; },
  // q = { v: { nome: [oggetti], ... } }: mostra la versione scelta, passando piano da quella di prima. Una versione puo' essere vuota: l'oggetto compare o svanisce
  scegli(q, nome, subito) {
    subito = subito || this.salto; q.vuole = nome; if (q.ora === undefined) this.note.add(q); if (q.ora === undefined || (subito && q.ora !== nome)) { this.ferma(q); for (const n in q.v) this.mostra(q, n, n === nome); q.ora = nome; return; } if (q.da !== undefined || q.ora === nome) return;
    q.da = q.ora; q.ora = nome; q.t = 0; this.mostra(q, nome, true); this.stendi(q); this.attivi.add(q);
  },
  stendi(q) { const e = Math.min(0.997, Math.max(0.003, q.t)); for (const o of this.pezzi(q, q.ora)) this.pesa(o, e); for (const o of this.pezzi(q, q.da)) this.pesa(o, -e); },
  ferma(q) { if (q.da === undefined) return; for (const n of [q.ora, q.da]) for (const o of this.pezzi(q, n)) this.pesa(o, null); this.mostra(q, q.da, false); q.da = undefined; this.attivi.delete(q); },
  // una cosa della storia che c'e' o non c'e' (subito), in versione semplice o ricca (piano). c.q ricorda a che punto e'; fa(q) la costruisce
  pezzo(c, g, si, bella, fa) {
    const q = c.q || (c.q = { v: { 0: [], 1: [], no: [] }, ora: 'no' }), n = si ? +bella : 'no'; if (si && !q.v[n].length) { const o = fa(!!n); if (o) { q.v[n].push(o); o.visible = false; q.pezzi = null; } }
    for (const k of [0, 1]) for (const o of q.v[k]) if (o.parent !== g) g.add(o); this.scegli(q, String(n), !si || q.ora === 'no');
  },
  tutti() { for (const q of [...this.attivi]) { this.ferma(q); q.ora = undefined; } }, // prima di cambiare grafica: ogni cosa torna intera
  busti(lista, livelli) { // i busti nello stesso posto, uno per finezza: livelli = [[nome, distanza], ...] dal piu' vicino
    const M = new Map(); for (const b of lista) { const [x, z, fine] = b.userData.busto, k = x.toFixed(2) + '|' + z.toFixed(2); if (!M.has(k)) M.set(k, { x, z, v: { fine: [], poca: [], rada: [], niente: [] } }); M.get(k).v[b.userData.rada ? 'rada' : fine ? 'fine' : 'poca'].push(b); } return [...M.values()].map(q => Object.assign(q, { livelli: livelli.filter(l => l[0] === 'niente' || q.v[l[0]].length) }));
  },
  guarda(Q) { for (const q of Q) { const d = Math.hypot(G.x - q.x, G.z - q.z) * this.cala; let n = null; for (const [k, D] of q.livelli) if (d < D * (q.ora === k ? 1.08 : 1)) { n = k; break; } this.scegli(q, n || q.livelli[q.livelli.length - 1][0]); } },
  passo() { this.n++; this.salto = !this.dove || Math.hypot(G.x - this.dove[0], G.z - this.dove[1]) > 2.5; this.dove = [G.x, G.z]; const dt = Math.min(0.1, Math.max(0, tempoTot - this.prima)); this.prima = tempoTot; { const v = GRAFICA.ora === 'media' ? this.MEDIA : 1; this.cala += Math.max(-dt * 0.12, Math.min(dt * 0.12, v - this.cala)); } /* da Bella a Media in sette secondi: le finezze lontane si ritirano piano */ for (const q of [...this.attivi]) { q.t += dt / (q.dura || this.DURA); if (q.t >= 1) { this.ferma(q); if (q.vuole !== q.ora) this.scegli(q, q.vuole); } else this.stendi(q); } }
};
if (typeof document !== 'undefined' && self.addEventListener) addEventListener('resize', () => { DISSOLVI.piccolo = null; });
