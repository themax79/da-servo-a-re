// MONDO: trasforma la mappa in geometria. Tutto cio' che sta fermo in una stanza
// viene unito in poche mesh (una per materiale) per non affaticare il telefono.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PR = {};
const MAT = {};
const OST = [];            // ostacoli per le collisioni
const GRUPPI = {};         // stanza -> THREE.Group; gli esterni sono due: 'corti' e 'giardini'
const chiaveGruppo = id => (!STANZE[id].fuori || STANZE[id].balcone ? id : STANZE[id].borgo ? 'borgo' : ['corte', 'onore', 'piazza', 'armi'].includes(id) ? 'corti' : 'giardini');
const OROC = 0xe0ad45, MARMO = 0xf1ebdd, LEGNO = 0x6b4323, NERO = 0x2a2622;
const ost = (x, z, w, d) => OST.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
const ostTondo = (x, z, rx, rz, n) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 - 1, w = 2 * rx * Math.sqrt(1 - a * a); ost(x, z + a * rz, w, 2 * rz / n); } }; // una vasca rotonda, a strisce

function preparaPrimitive() {
  const n = g => g.toNonIndexed();
  PR.box = n(new THREE.BoxGeometry(1, 1, 1));
  PR.sfera = n(new THREE.SphereGeometry(1, 12, 9));
  PR.palla = n(new THREE.SphereGeometry(1, 7, 5));
  PR.cil = n(new THREE.CylinderGeometry(1, 1, 1, 14));
  PR.asta = n(new THREE.CylinderGeometry(1, 1, 1, 6));
  PR.cono = n(new THREE.ConeGeometry(1, 1, 10));
  PR.tronco = n(new THREE.CylinderGeometry(0.72, 1, 1, 12));
  PR.toro = n(new THREE.TorusGeometry(1, 0.06, 6, 20).rotateX(Math.PI / 2));
  PR.ott = n(new THREE.OctahedronGeometry(1));
  PR.veste = n(new THREE.LatheGeometry([[0.5, 0], [0.47, 0.08], [0.36, 0.4], [0.24, 0.72], [0.15, 1]].map(p => new THREE.Vector2(p[0], p[1])), 14));
  PR.vaso = n(new THREE.LatheGeometry([[0.01, 0], [0.3, 0], [0.32, 0.08], [0.14, 0.2], [0.42, 0.55], [0.46, 0.8], [0.3, 0.92], [0.4, 1], [0.3, 1]].map(p => new THREE.Vector2(p[0], p[1])), 8));
  PR.vasca = n(new THREE.LatheGeometry([[0.9, 0], [1, 0], [1.02, 0.7], [1.04, 1], [0.92, 1], [0.92, 0.3]].map(p => new THREE.Vector2(p[0], p[1])), 40));
  PR.disco = n(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2));
}

class Lotto {
  constructor() { this.m = {}; this.base = new THREE.Matrix4(); }
  _b(mat) { return this.m[mat] || (this.m[mat] = { p: [], n: [], u: [], c: [] }); }
  add(mat, geo, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
    const T = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s)).premultiply(this.base);
    const N = new THREE.Matrix3().getNormalMatrix(T), b = this._b(mat), g = (this.fine && PR[geo + 'F']) || PR[geo], c = new THREE.Color(col), v = V(0, 0, 0);
    const P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(T); b.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z);
      b.u.push(U.getX(i), U.getY(i)); b.c.push(c.r, c.g, c.b);
    }
    return this;
  }
  // a in basso a sinistra, poi antiorario; uv = [u0, v0, u1, v1]
  quad(mat, a, b, c, d, uv = [0, 0, 1, 1], col = 0xffffff) {
    const B = this._b(mat), k = new THREE.Color(col), M = this.base;
    const [A, E, C, D] = [a, b, c, d].map(q => V(...q).applyMatrix4(M));
    const n = E.clone().sub(A).cross(D.clone().sub(A));
    if (n.lengthSq() < 1e-9) n.copy(C.clone().sub(E).cross(D.clone().sub(E)));
    n.normalize();
    const t = [[A, uv[0], uv[1]], [E, uv[2], uv[1]], [C, uv[2], uv[3]], [A, uv[0], uv[1]], [C, uv[2], uv[3]], [D, uv[0], uv[3]]];
    for (const [q, u, w] of t) { B.p.push(q.x, q.y, q.z); B.n.push(n.x, n.y, n.z); B.u.push(u, w); B.c.push(k.r, k.g, k.b); }
  }
  qui(x, y, z, ry, f) { const prima = this.base.clone(); this.base.multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); f(this); this.base.copy(prima); }
  gruppo(serie = '') { // con b.ix i vertici in comune si contano una volta sola
    const G = new THREE.Group();
    for (const k in this.m) {
      const b = this.m[k], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); if (b.ix) g.setIndex(b.ix);
      const m = new THREE.Mesh(g, MAT[serie + k] || MAT[k]); m.matrixAutoUpdate = false; G.add(m);
    }
    this.m = {};
    return G;
  }
}

const SPECCHI = { scena: null };
function preparaMateriali() {
  const L = (nome, o) => (MAT[nome] = new THREE.MeshLambertMaterial(o));
  for (const n of NOMI_TRAME) if (TRAMA[n]) L(n, { map: TRAMA[n] });
  L('tinta', { vertexColors: true });
  L('oro', { vertexColors: true, combine: THREE.MixOperation, reflectivity: 0.28, emissive: 0x3a2403 });
  MAT.luce = CANDELE.spegnibile(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), 'color.r > 0.99 && color.g > 0.5 && color.g < 0.66 && color.b < 0.2 && '); // solo il giallo delle fiamme
  MAT.specchio = new THREE.MeshBasicMaterial({ color: 0xdfe8ea });
  MAT.veduta = new THREE.MeshBasicMaterial({ map: TRAMA.veduta });
  L('finestra', { map: TRAMA.finestra, alphaToCoverage: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x332f26 });
  L('foglieTinte', { map: TRAMA.foglie, vertexColors: true });
  L('quadri', { map: TRAMA.quadri, emissive: 0x222018 });
  for (const n of NOMI_TRAME) if (n.startsWith('sof_') || n === 'volta') { MAT[n].emissive = new THREE.Color(0x4a443a); MAT[n].emissiveMap = TRAMA[n]; }
}
const MURI_VERI = { servitu: 'calce', cucina: 'calce', forno: 'calce', locanda: 'calce', prigione: 'conci', dispensa: 'conci', lavanderia: 'conci', mulino: 'conci', scuderia: 'conci' }; // la stanza resta di servizio, ma la parete ha la sua superficie
const matMuro = r => MURI_VERI[r.id] || (r.muro === 'pietra' ? 'pietraMuro' : r.muro);
const RUSTICHE = { servitu: { lato: 'n', v: [78.35, 82], w: 1.1, h: 1.7, y: 0.95, svaso: 0.08 }, cucina: { lato: 'n', v: [47.6, 55], w: 1.2, h: 1.8, y: 1.35, svaso: 0.08 }, forno: { lato: 'n', v: [59.4, 64.55], w: 1, h: 1.6, y: 1.5, svaso: 0.08 }, dispensa: { lato: 'n', v: [67, 73], w: 0.7, h: 1, y: 2, svaso: 0.08 }, locanda: { lato: 'n', v: [197.75, 204.2], w: 1.15, h: 1.5, y: 1.7, svaso: 0.08, z: 66 }, mulino: { lato: 'n', v: [244.2, 247.4], w: 0.95, h: 1.4, y: 1.9, svaso: 0.08, z: 30 }, prigione: { lato: 'n', v: [216], w: 0.7, h: 0.85, y: 1.98, svaso: 0.08, z: 66 }, scuderia: { lato: 'n', v: [125.4, 131.4, 137.4, 143.4], w: 1.7, h: 1.7, y: 3.9, svaso: 0.08, z: -14 }, lavanderia: { lato: 'n', v: [89.35], w: 1.1, h: 1.7, y: 1.1, svaso: 0.08 }, villaggio: { lato: 's', v: [232], w: 12, h: 5, y: 0, svaso: 0 } }; // finestrelle di servizio: il buco qui, il telaio in servitu.js

// ---- Muri, pavimenti, soffitti ----
const FINESTRE = {
  galleria: { o: { v: [-25.2, -21, -16.8, -12.6, -8.4, -4.2, 4.2, 8.4, 12.6, 16.8, 21, 25.2], w: 2.4, h: 5.7, y: 0.5 } },
  guerra: { o: { v: [-39.4, -34], w: 2.2, h: 5, y: 0.7 } }, pace: { o: { v: [33, 38.4], w: 2.2, h: 5, y: 0.7 } },
  camera: { e: { v: [-3.7, 3.7], w: 2, h: 4.6, y: 0.5 } }, consiglio: { e: { v: [-15, -9], w: 2, h: 4.2, y: 0.5 } }, anticamera: { e: { v: [9, 15], w: 2, h: 4.2, y: 0.5 } }
};
const FINTE = {
  apollo: ['n', [-13.6, -8.4]], mercurio: ['n', [-3.6, 1.6]], marte: ['n', [6.4, 13.6]], diana: ['n', [18.4, 23.6]], venere: ['n', [28.4, 33.6]], abbondanza: ['n', [38]], ercole: ['n', [43, 49, 55]],
  regina: ['s', [-13.4, -10]], nobili: ['s', [-1.6, 3.6]], couvert: ['s', [8.4, 12, 15.6]], guardie: ['s', [20.4, 25.6]],
  blu: ['n', [46.6, 51.4]], verde: ['n', [56.6, 61.4]], rossa: ['n', [66.6, 71.4]], corridoio: ['s', [47, 52.5, 65.5, 71]]
};
const suLato = (l, x, z) => (x - l.ox) * l.dx + (z - l.oz) * l.dz;
const pt = (l, u, y, d) => [l.ox + l.dx * u + l.nx * d, y, l.oz + l.dz * u + l.nz * d];
const quote = r => { const q = r.rampa; const a = q ? Math.min(q.y0, q.y1) : r.y, b = q ? Math.max(q.y0, q.y1) : r.y; return { yb: r.fuori ? 0 : a, yt: r.fuori ? r.h : b + r.h }; };
function infoParete(r, e) {
  const l = lato(r, e), { yb, yt } = quote(r), rip = Math.max(1, Math.round(l.len / 4));
  const tipo = r.fuori ? r.bordi[e] : matMuro(r);
  return { l, yb, yt, passo: l.len / rip, mat: tipo, d: r.fuori ? 0 : 0.15 };
}
function tratto(L, I, u0, u1, y0, y1) {
  if (u1 - u0 < 0.001 || y1 - y0 < 0.001) return;
  const v = y => (y - I.yb) / (I.yt - I.yb);
  L.quad(I.mat, pt(I.l, u0, y0, I.d), pt(I.l, u1, y0, I.d), pt(I.l, u1, y1, I.d), pt(I.l, u0, y1, I.d), [u0 / I.passo, v(y0), u1 / I.passo, v(y1)]);
}
// finestre ad arco con telaio e aste veri: un'immagine ritagliata avrebbe i bordi seghettati, e nel visore tremano
function vetrata(L, l, u, y0, w, h, d, col) {
  const R = w / 2, yA = y0 + h - R, n = 12, s = 0.1, q = (a, b, c, e, z, k) => L.quad('tinta', pt(l, u + a[0], a[1], z), pt(l, u + b[0], b[1], z), pt(l, u + c[0], c[1], z), pt(l, u + e[0], e[1], z), undefined, k);
  const asta = (x0, x1, y1, y2, p) => { const z = d + p, lati = [[x0, x1, z, z], [x1, x1, z, d - p], [x1, x0, d - p, d - p], [x0, x0, d - p, z]]; lati.forEach(([a, b, za, zb], i) => L.quad('tinta', pt(l, u + a, y1, za), pt(l, u + b, y1, zb), pt(l, u + b, y2, zb), pt(l, u + a, y2, za), undefined, i % 2 ? scuroHex(col, 0.78) : col)); for (const [y, k] of [[y1, -1], [y2, 1]]) L.quad('tinta', ...[pt(l, u + x0, y, d + p * k), pt(l, u + x1, y, d + p * k), pt(l, u + x1, y, d - p * k), pt(l, u + x0, y, d - p * k)].slice(0, 4), undefined, scuroHex(col, 0.85)); };
  for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n), P = (t, r) => [Math.cos(t) * r, yA + Math.sin(t) * r]; q(P(a, R - s), P(b, R - s), P(b, R), P(a, R), d + 0.03, col); q(P(b, R - s), P(a, R - s), P(a, R), P(b, R), d - 0.03, col); q(P(a, R), P(b, R), [P(b, R)[0], y0 + h], [P(a, R)[0], y0 + h], d + 0.01, col); q(P(b, R), P(a, R), [P(a, R)[0], y0 + h], [P(b, R)[0], y0 + h], d - 0.01, col); }
  for (const k of [-1, 1]) asta(k < 0 ? -R : R - s, k < 0 ? s - R : R, y0, yA, 0.03); asta(-R + s, R - s, y0, y0 + s, 0.03); asta(-0.05, 0.05, y0 + s, yA + R - s, 0.036);
  for (const k of [-1, 1]) asta(k * R / 2 - 0.024, k * R / 2 + 0.024, y0 + s, yA + Math.sqrt((R - s) ** 2 - R * R / 4), 0.026);
  const m = Math.max(2, Math.round((yA - y0) / 0.72)); for (let i = 1; i <= m; i++) { const y = y0 + (yA - y0) * i / m, t = i === m ? 0.045 : 0.024; asta(-R + s, R - s, y - t, y + t, i === m ? 0.036 : 0.026); }
}
// Ogni finestra sta in fondo a una nicchia nel muro: spallette svasate con le imposte, davanzale di marmo, telaio e chiusura.
const VANO = { largo: 0.12, su: 0.1, vetro: -0.27 }; // quanto si allarga verso la stanza, e dove sta il vetro
const vetroA = id => (id === 'corridoio' ? -0.2 : FINESTRE[id] ? -0.17 : VANO.vetro);
function vanoFinestra(L, l, u, y, w, h, d1, col) {
  const d0 = 0.15, b = w / 2, a = b + VANO.largo, yt = y + h + VANO.su, C = 0xf2ebdc, P = (x, Y, d) => pt(l, u + x, Y, d), Q = (p, c) => L.quad('tinta', ...p, undefined, c);
  Q([P(-a, y, d0), P(-b, y, d1), P(-b, y + h, d1), P(-a, yt, d0)], scuroHex(C, 0.86)); Q([P(b, y, d1), P(a, y, d0), P(a, yt, d0), P(b, y + h, d1)], scuroHex(C, 0.93)); Q([P(-b, y + h, d1), P(b, y + h, d1), P(a, yt, d0), P(-a, yt, d0)], scuroHex(C, 0.74)); Q([P(-a, y, d0), P(a, y, d0), P(b, y, d1), P(-b, y, d1)], C);
  vetrata(L, l, u, y, w, h, d1 + 0.04, col); if (!L.fine) return;
  // davanzale di marmo con il bordo tondo
  const X = !!l.dx, fuori = d1 > VANO.vetro && d1 !== -0.2 ? 0.24 : 0.185, S1 = (Y, d, k, s) => L.add('marmoT', 'box', 0xe9e1d2, P(0, Y, d), X ? [k, s, 0.2] : [0.2, s, k]); S1(y - 0.02, fuori - 0.1, 2 * a + 0.24, 0.05); L.add('marmoT', 'asta', 0xe9e1d2, P(0, y - 0.02, fuori), [0.025, 2 * a + 0.24, 0.025], X ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]); S1(y - 0.075, fuori - 0.12, 2 * a + 0.1, 0.06);
  // le imposte ripiegate nella spalletta: tre specchiature per lato, con il filetto d'oro
  const prof = [[0, -0.012], [0.008, 0.004], [0.022, 0.006], [0.03, 0]], fasce = [[0.05, 0.27], [0.3, 0.66], [0.69, 0.965]];
  for (const k of [-1, 1]) { const dove = (s, t, q) => { const v = k < 0 ? s : 1 - s, m = a + (b - a) * v - q; return P(k * m, y + t * (h + VANO.su * (1 - v)), d0 + (d1 - d0) * v); }; for (const [t0, t1] of fasce) { const H = h, D = d0 - d1, f = (s, t, q) => dove(s / D, t / H, q + 0.002); corniceF(L, D * 0.2, D * 0.8, t0 * H, t1 * H, prof, OROC, f); } }
  // la mostra dorata attorno al vano
  corniceF(L, u - a, u + a, y, yt, [[-0.004, -0.02], [0.012, 0.022], [0.045, 0.03], [0.07, 0.018], [0.09, 0.04], [0.105, 0]], OROC, (p, q, d) => pt(l, p, q, d0 + d));
  // chiusura: l'asta con le guide e il pomello
  const z = d1 + 0.095, yc = y + Math.min(1.35, h * 0.32); L.add('oro', 'asta', OROC, P(0, y + (h - b) / 2 + 0.05, z), [0.009, h - b - 0.1, 0.009]); for (const t of [0.15, 0.5, 0.85]) L.add('oro', 'cil', OROC, P(0, y + (h - b) * t, z - 0.006), [0.018, 0.05, 0.018]); L.add('oro', 'palla', OROC, P(0, yc, z + 0.012), [0.03, 0.04, 0.03]); L.add('oro', 'palla', OROC, P(0.05, yc, z + 0.02), X ? [0.05, 0.014, 0.014] : [0.014, 0.014, 0.05]);
}
function parete(L, r, e) {
  const I = infoParete(r, e), buchi = [];
  for (const p of porteSulLato(r, e)) { const u = suLato(I.l, p.x, p.z), y = altezza(STANZE[p.a].fuori ? STANZE[p.b] : STANZE[p.a], p.x, p.z); buchi.push({ a: u - p.w / 2, b: u + p.w / 2, y0: y, y1: y + p.h }); }
  if (r.id === 'corte' && e === 'o') { const p = BALCONE.porta, u = suLato(I.l, p.x, p.z); buchi.push({ a: u - p.w / 2, b: u + p.w / 2, y0: BALCONE.Y, y1: BALCONE.Y + p.h }); }
  const f = FINESTRE[r.id] && FINESTRE[r.id][e];
  if (f) for (const v of f.v) {
    const u = suLato(I.l, e === 'n' || e === 's' ? v : r.x0, e === 'n' || e === 's' ? r.z0 : v), y0 = r.y + f.y;
    if (e === 'e') { buchi.push({ a: u - f.w / 2 - VANO.largo, b: u + f.w / 2 + VANO.largo, y0, y1: y0 + f.h + VANO.su }); vanoFinestra(L, I.l, u, y0, f.w, f.h, vetroA(r.id), 0xf3ecdb); continue; }
    buchi.push({ a: u - f.w / 2, b: u + f.w / 2, y0, y1: y0 + f.h });
    vetrata(L, I.l, u, y0, f.w, f.h, 0.12, r.id === 'galleria' ? 0xcfa758 : 0xf3ecdb);
  }
  const g = FINTE[r.id]; if (g && g[0] === e) for (const x of g[1]) { const u = suLato(I.l, x, 0), y0 = r.y + 0.7; buchi.push({ a: u - 1 - VANO.largo, b: u + 1 + VANO.largo, y0, y1: y0 + Math.min(4.8, r.h - 1.4) + VANO.su }); }
  const q = RUSTICHE[r.id]; if (q && q.lato === e) for (const x of q.v) { const u = suLato(I.l, x, r.z0); buchi.push({ a: u - q.w / 2 - q.svaso, b: u + q.w / 2 + q.svaso, y0: r.y + q.y, y1: r.y + q.y + q.h + q.svaso }); }
  buchi.sort((a, b) => a.a - b.a);
  let c = 0;
  for (const b of buchi) { tratto(L, I, c, b.a, I.yb, I.yt); tratto(L, I, b.a, b.b, I.yb, b.y0); tratto(L, I, b.a, b.b, b.y1, I.yt); c = b.b; }
  tratto(L, I, c, I.l.len, I.yb, I.yt);
  return I;
}
const rotLato = l => Math.atan2(l.nx, l.nz);
function piano(L, mat, x0, x1, z0, z1, y, t) { L.quad(mat, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], t ? [x0 / t, -z1 / t, x1 / t, -z0 / t] : [0, 0, 1, 1]); }
const PASSO = { parquet: 2, marmo: 4, corteMarmo: 4, ciottoli: 4, ghiaia: 3, prato: 4, terra: 3, cotto: 3, assi: 2, tavole: 2.4, cottoV: 2.4, lastre: 3.2 };
function pavimento(L, r) {
  const q = r.rampa, t = PASSO[r.pav];
  if (!q) return piano(L, r.pav, r.x0, r.x1, r.z0, r.z1, r.y, t);
  if (q.gradini) { // pochi scalini larghi all'aperto: bordo e pedate di pietra
    const n = q.gradini, dx = (q.da - q.al) / (n - 1), dy = q.y1 / n, m = L.reggia ? 'pietraT' : 'tinta', c = 0xe9dcc0, zm = (r.z0 + r.z1) / 2, w = r.z1 - r.z0; piano(L, r.pav, q.al, r.x1, r.z0, r.z1, 0, t);
    for (let i = 0; i < n; i++) { const a = i ? q.al + (i - 1) * dx : q.al - 0.42, b = q.al + i * dx, y = q.y1 - i * dy; L.quad(m, [a, y, r.z1], [b, y, r.z1], [b, y, r.z0], [a, y, r.z0], undefined, c); L.quad(m, [b - 0.03, y - dy, r.z1], [b - 0.03, y - dy, r.z0], [b - 0.03, y, r.z0], [b - 0.03, y, r.z1], undefined, scuroHex(c, 0.8)); L.add(m, 'box', 0xf4ead0, [b, y - 0.025, zm], [0.07, 0.05, w]); }
    return;
  }
  const X = q.asse === 'x', lo = X ? r.x0 : r.z0, hi = X ? r.x1 : r.z1, verso = Math.sign(q.al - q.da), n = 20;
  const striscia = (a, b, y) => { const m = Math.min(a, b), M = Math.max(a, b); X ? piano(L, r.pav, m, M, r.z0, r.z1, y, t) : piano(L, r.pav, r.x0, r.x1, m, M, y, t); };
  striscia(verso > 0 ? lo : hi, q.da, q.y0); striscia(q.al, verso > 0 ? hi : lo, q.y1);
  const col = r.segreta ? 0x5d4630 : 0xe5dac2;
  for (let i = 0; i < n; i++) {
    const a = q.da + (q.al - q.da) * i / n, b = q.da + (q.al - q.da) * (i + 1) / n, dy = (q.y1 - q.y0) / n, y = q.y0 + dy * (i + (dy > 0 ? 1 : 0));
    if (r.segreta || !L.sala) striscia(a, b, y); else X ? L.quad('marmoT', [Math.min(a, b), y, r.z1], [Math.max(a, b), y, r.z1], [Math.max(a, b), y, r.z0], [Math.min(a, b), y, r.z0], undefined, 0xe2d6c0) : L.quad('marmoT', [r.x0, y, Math.max(a, b)], [r.x1, y, Math.max(a, b)], [r.x1, y, Math.min(a, b)], [r.x0, y, Math.min(a, b)], undefined, 0xe2d6c0); // pedate di pietra chiara
    const yy = q.y0 + dy * (i + 0.5), alz = dy > 0 ? a : b, w = X ? r.z1 - r.z0 : r.x1 - r.x0, m = X ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2;
    L.add('tinta', 'box', col, X ? [alz, yy, m] : [m, yy, alz], X ? [0.05, Math.abs(dy), w] : [w, Math.abs(dy), 0.05]);
  }
}
function interno(L, r) {
  pavimento(L, r);
  const { yt } = quote(r);
  for (const e of 'nsoe') {
    const I = parete(L, r, e), l = I.l;
    if (!L.sala && !r.segreta && r.muro !== 'intonaco' && r.muro !== 'pietra') {
      const c = pt(l, l.len / 2, yt - 0.12, 0.3), X = !!l.dx;
      L.add('oro', 'box', OROC, c, X ? [l.len, 0.12, 0.3] : [0.3, 0.12, l.len]);
      c[1] = yt - 0.32; L.add('tinta', 'box', MARMO, pt(l, l.len / 2, yt - 0.3, 0.24), X ? [l.len, 0.24, 0.18] : [0.18, 0.24, l.len]);
    }
  }
  if (r.volta) {
    const n = 12, cx = (r.x0 + r.x1) / 2, a = (r.x1 - r.x0) / 2, rip = 3, P = i => { const t = Math.PI * i / n; return [cx - Math.cos(t) * a, yt + Math.sin(t) * r.volta]; };
    for (let i = 0; i < n; i++) { const [xa, ya] = P(i), [xb, yb] = P(i + 1); L.quad('volta', [xa, ya, r.z0], [xb, yb, r.z0], [xb, yb, r.z1], [xa, ya, r.z1], [i / n, 0, (i + 1) / n, rip]); }
    for (const [z, s] of [[r.z0 + 0.14, 1], [r.z1 - 0.14, -1]]) for (let i = 0; i < n; i++) { const [xa, ya] = P(i), [xb, yb] = P(i + 1); const A = [xa, yt, z], B = [xb, yt, z], C = [xb, yb, z], D = [xa, ya, z]; s > 0 ? L.quad('tinta', A, B, C, D, undefined, 0xd9c08a) : L.quad('tinta', B, A, D, C, undefined, 0xd9c08a); }
  } else {
    const t = r.sof === 'travi' ? [0, 0, (r.x1 - r.x0) / 5, (r.z1 - r.z0) / 5] : [0, 0, 1, 1];
    L.quad(r.sof === 'travi' ? 'travi' : 'sof_' + r.sof, [r.x0, yt, r.z0], [r.x1, yt, r.z0], [r.x1, yt, r.z1], [r.x0, yt, r.z1], t);
  }
  const f = FINTE[r.id];
  if (f) { const l = lato(r, f[0]), h = Math.min(4.8, r.h - 1.4); for (const x of f[1]) { const u = suLato(l, x, 0) - (l.dz ? 0 : 0), w = 2, y = r.y + 0.7, d = vetroA(r.id), z = d - 0.03; L.quad('veduta', pt(l, u - w / 2, y, z), pt(l, u + w / 2, y, z), pt(l, u + w / 2, y + h, z), pt(l, u - w / 2, y + h, z)); vanoFinestra(L, l, u, y, w, h, d, 0xf3ecdb); tende(L, l, u, y, w, h, TENDE[r.id] || 0x8e1c27); } }
}
const TENDE = { blu: 0x2b4c9c, verde: 0x2f6a4c, diana: 0x2c5a43, regina: 0xd9b46a, abbondanza: 0x2f6a4c, nobili: 0x2f6a4c, ercole: 0x8e1c27, corridoio: 0x2b4c9c };
function tende(L, l, u, y, w, h, col) {
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) L.add('tinta', 'asta', col, pt(l, u + k * (w / 2 + 0.05 + i * 0.12), y + h / 2 - 0.1, 0.3), [0.09, h + 0.7, 0.09]);
  L.add('oro', 'box', OROC, pt(l, u, y + h + 0.25, 0.34), l.dx ? [w + 0.9, 0.16, 0.2] : [0.2, 0.16, w + 0.9]);
}

// Salone di Apollo: torciere [x, z, verso] e sgabelli, uguali da lontano e da vicino
const ARREDO_APOLLO = { torce: [[-14.5, -33.1, Math.PI], [-9.1, -33.1, Math.PI], [-15.3, -41.3, 0.8], [-6.7, -41.3, -0.8]], sgabelli: [[-15.45, -39.5], [-15.45, -40.3], [-6.55, -39.5], [-6.55, -40.3]] };

// ---- Arredi (origine a terra, fronte verso +z) ----
const A = {
  lampadario(L, x, y, z, s = 1, su = 1.4) {
    L.qui(x, y, z, 0, () => {
      const o = (g, c, p, q, r) => L.add('oro', g, c, p.map(v => v * s), q.map(v => v * s), r);
      L.add('oro', 'asta', OROC, [0, su / 2 + 0.3 * s, 0], [0.025, su, 0.025]);
      o('palla', OROC, [0, 0.35, 0], [0.13, 0.17, 0.13]); o('palla', OROC, [0, 0, 0], [0.17, 0.17, 0.17]); o('palla', OROC, [0, -0.32, 0], [0.1, 0.16, 0.1]);
      o('toro', OROC, [0, 0.02, 0], [0.62, 1, 0.62]); o('toro', OROC, [0, 0.42, 0], [0.34, 1, 0.34]);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, c = Math.cos(a), d = Math.sin(a);
        o('box', OROC, [c * 0.31, 0.02, d * 0.31], [0.6, 0.035, 0.035], [0, -a, 0]);
        L.add('luce', 'asta', 0xfff3d8, [c * 0.62 * s, 0.15 * s, d * 0.62 * s], [0.025 * s, 0.2 * s, 0.025 * s]);
        L.add('luce', 'ott', 0xffc95a, [c * 0.62 * s, 0.31 * s, d * 0.62 * s], [0.028 * s, 0.065 * s, 0.028 * s]);
        L.add('luce', 'ott', 0xe9f3f7, [c * 0.5 * s, -0.12 * s, d * 0.5 * s], [0.03 * s, 0.08 * s, 0.03 * s]);
        L.add('luce', 'ott', 0xf6fbff, [c * 0.3 * s, -0.24 * s, d * 0.3 * s], [0.03 * s, 0.08 * s, 0.03 * s]);
      }
    });
  },
  torciera(L, x, y, z, accesa = true) {
    ost(x, z, 0.5, 0.5);
    L.qui(x, y, z, 0, () => {
      L.add('oro', 'cil', OROC, [0, 0.08, 0], [0.28, 0.16, 0.28]); L.add('oro', 'veste', OROC, [0, 0.16, 0], [0.42, 0.75, 0.42]);
      L.add('oro', 'sfera', OROC, [0, 0.98, 0], [0.11, 0.2, 0.1]); L.add('oro', 'palla', OROC, [0, 1.25, 0], [0.09, 0.11, 0.09]);
      L.add('oro', 'cil', OROC, [0, 1.42, 0], [0.24, 0.05, 0.24]);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566, r = i ? 0.17 : 0; const X = Math.cos(a) * r, Z = Math.sin(a) * r; L.add('luce', 'asta', 0xfff3d8, [X, 1.56 + (i ? 0 : 0.12), Z], [0.022, 0.24, 0.022]); if (accesa) L.add('luce', 'ott', 0xffc95a, [X, 1.73 + (i ? 0 : 0.12), Z], [0.026, 0.06, 0.026]); }
    });
  },
  tavolo(L, x, y, z, w, d, ry = 0, col = 0x7b2f23, h = 0.8, tov) {
    const g = Math.abs(Math.sin(ry)) > 0.5; ost(x, z, g ? d : w, g ? w : d);
    L.qui(x, y, z, ry, () => {
      if (tov) { L.add('tinta', 'box', tov, [0, h / 2 + 0.05, 0], [w, h - 0.06, d]); L.add('oro', 'box', OROC, [0, 0.1, 0], [w + 0.02, 0.05, d + 0.02]); }
      else for (const a of [-1, 1]) for (const b of [-1, 1]) { L.add('oro', 'tronco', OROC, [a * (w / 2 - 0.09), h / 2, b * (d / 2 - 0.09)], [0.06, h, 0.06], [Math.PI, 0, 0]); }
      L.add(tov ? 'tinta' : 'oro', 'box', tov || OROC, [0, h - 0.07, 0], [w - 0.06, 0.12, d - 0.06]); L.add('tinta', 'box', tov ? 0xf7f2e6 : col, [0, h, 0], [w, 0.05, d]);
    });
  },
  sedia(L, x, y, z, ry, col = 0xa32433) {
    ost(x, z, 0.55, 0.55);
    L.qui(x, y, z, ry, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) L.add('oro', 'box', OROC, [a * 0.24, 0.22, b * 0.24], [0.05, 0.44, 0.05]);
      L.add('tinta', 'box', col, [0, 0.48, 0], [0.56, 0.12, 0.54]); L.add('tinta', 'box', col, [0, 0.92, -0.25], [0.5, 0.72, 0.07]);
      L.add('oro', 'box', OROC, [0, 1.3, -0.25], [0.58, 0.07, 0.09]); for (const a of [-1, 1]) L.add('oro', 'box', OROC, [a * 0.27, 0.9, -0.25], [0.05, 0.85, 0.09]);
    });
  },
  sgabello(L, x, y, z, col = 0xa32433) { ost(x, z, 0.5, 0.5); L.add('tinta', 'box', col, [x, y + 0.42, z], [0.55, 0.14, 0.42]); L.add('oro', 'box', OROC, [x, y + 0.33, z], [0.57, 0.05, 0.44]); for (const a of [-1, 1]) L.add('oro', 'box', OROC, [x + a * 0.22, y + 0.16, z], [0.05, 0.32, 0.36]); },
  letto(L, x, y, z, ry, col, col2 = OROC, w = 2, l = 2.4) {
    const g = Math.abs(Math.sin(ry)) > 0.5; ost(x, z, g ? l : w, g ? w : l);
    L.qui(x, y, z, ry, () => {
      L.add('tinta', 'box', col, [0, 0.35, 0], [w, 0.7, l]); L.add('tinta', 'box', 0xf8f3e8, [0, 0.73, -l / 2 + 0.4], [w - 0.2, 0.18, 0.5]); L.add('oro', 'box', OROC, [0, 0.5, l / 2 + 0.01], [w - 0.3, 0.12, 0.03]);
      for (const a of [-1, 1]) { for (const b of [-1, 1]) L.add('oro', 'asta', OROC, [a * (w / 2 + 0.02), 1.6, b * (l / 2)], [0.05, 3.2, 0.05]); for (let i = 0; i < 4; i++) L.add('tinta', 'asta', col, [a * (w / 2 + 0.02), 1.6, -l / 2 + 0.1 + i * 0.12], [0.08, 3, 0.08]); for (const b of [-1, 1]) { L.add('tinta', 'palla', 0xffffff, [a * w / 2, 3.62, b * l / 2], [0.17, 0.3, 0.17]); } }
      L.add('tinta', 'box', col, [0, 1.7, -l / 2 - 0.02], [w, 3, 0.06]); L.add('oro', 'sfera', OROC, [0, 2.2, -l / 2 + 0.04], [0.45, 0.35, 0.05]);
      L.add('tinta', 'box', col, [0, 3.22, 0], [w + 0.2, 0.28, l + 0.2]); L.add('oro', 'box', col2, [0, 3.38, 0], [w + 0.28, 0.07, l + 0.28]); L.add('oro', 'box', col2, [0, 3.08, 0], [w + 0.24, 0.05, l + 0.24]);
    });
  },
  camino(L, r, e, x, z, conSpecchio = true) {
    const l = lato(r, e), u = suLato(l, x, z), [X, , Z] = pt(l, u, 0, 0.42), y = r.y; ost(X, Z, l.dx ? 2 : 0.7, l.dx ? 0.7 : 2);
    L.qui(X, y, Z, rotLato(l), () => {
      for (const a of [-1, 1]) L.add('tinta', 'box', 0x8c4a40, [a * 0.8, 0.6, 0], [0.3, 1.2, 0.5]);
      L.add('tinta', 'box', 0x8c4a40, [0, 1.15, 0], [1.9, 0.3, 0.52]); L.add('tinta', 'box', MARMO, [0, 1.33, 0.02], [2.1, 0.08, 0.62]);
      L.add('tinta', 'box', 0x1a1412, [0, 0.55, -0.12], [1.4, 1.1, 0.2]); L.add('luce', 'cono', 0xff8a2c, [0, 0.32, 0.08], [0.3, 0.5, 0.1]); L.add('luce', 'cono', 0xffd368, [0.05, 0.25, 0.12], [0.17, 0.34, 0.07]); L.add('tinta', 'asta', LEGNO, [0, 0.1, 0.1], [0.07, 0.9, 0.07], [0, 0, 1.57]);
      if (conSpecchio) { L.quad('specchio', [-0.75, 1.5, -0.2], [0.75, 1.5, -0.2], [0.75, 3.6, -0.2], [-0.75, 3.6, -0.2]); for (const a of [-1, 1]) L.add('oro', 'box', OROC, [a * 0.8, 2.55, -0.2], [0.12, 2.2, 0.1]); for (const b of [1.46, 3.66]) L.add('oro', 'box', OROC, [0, b, -0.2], [1.72, 0.12, 0.1]); }
      L.add('oro', 'box', OROC, [conSpecchio ? 0.72 : 0, 1.55, 0.1], [0.3, 0.4, 0.16]); L.add('tinta', 'cil', 0xfaf6ea, [conSpecchio ? 0.72 : 0, 1.58, 0.19], [0.1, 0.02, 0.1], [1.57, 0, 0]);
    });
  },
  quadro(L, r, e, x, z, y, w, h, n) {
    const l = lato(r, e), u = suLato(l, x, z), c = n % 4 / 4, v = n < 4 ? 0.5 : 0, X = !!l.dx;
    L.quad('quadri', pt(l, u - w / 2, y, 0.24), pt(l, u + w / 2, y, 0.24), pt(l, u + w / 2, y + h, 0.24), pt(l, u - w / 2, y + h, 0.24), [c + 0.004, v + 0.004, c + 0.246, v + 0.496]);
    for (const b of [y, y + h]) L.add('oro', 'box', OROC, pt(l, u, b, 0.22), X ? [w + 0.24, 0.14, 0.14] : [0.14, 0.14, w + 0.24]);
    for (const a of [-1, 1]) L.add('oro', 'box', OROC, pt(l, u + a * w / 2, y + h / 2, 0.22), X ? [0.14, h, 0.14] : [0.14, h, 0.14]);
  },
  statua(L, x, y, z, ry = 0, col = MARMO, s = 1, base = 1.1, mat = 'tinta') {
    if (mat !== 'fontana') ost(x, z, 0.9 * s, 0.9 * s); const m = mat === 'fontana' ? 'oro' : mat;
    L.qui(x, y, z, ry, () => {
      if (base) { L.add('tinta', 'box', 0xddd2ba, [0, base / 2, 0], [0.8 * s, base, 0.8 * s]); L.add('tinta', 'box', MARMO, [0, base, 0], [0.92 * s, 0.1, 0.92 * s]); }
      const p = (g, q, t, r) => L.add(m, g, col, [q[0] * s, base + q[1] * s, q[2] * s], t.map(v => v * s), r);
      p('veste', [0, 0, 0], [0.62, 1.05, 0.55]); p('sfera', [0, 1.2, 0], [0.21, 0.32, 0.15]); p('sfera', [0, 1.66, 0.01], [0.11, 0.14, 0.12]); p('palla', [0, 1.72, -0.03], [0.13, 0.12, 0.13]); p('asta', [0, 1.5, 0], [0.055, 0.16, 0.055]);
      p('asta', [0.3, 1.52, 0.05], [0.05, 0.42, 0.05], [0, 0, -0.95]); p('asta', [0.52, 1.78, 0.08], [0.042, 0.34, 0.042], [0.2, 0, -0.25]); p('asta', [-0.24, 1.12, 0.08], [0.05, 0.46, 0.05], [-0.3, 0, -0.18]); p('sfera', [-0.12, 0.85, 0.14], [0.2, 0.42, 0.1], [0, 0, 0.5]);
    });
  },
  busto(L, x, y, z, ry, colB = 0x5d3a33) {
    ost(x, z, 0.6, 0.6);
    L.qui(x, y, z, ry, () => {
      L.add('tinta', 'tronco', colB, [0, 0.6, 0], [0.24, 1.2, 0.24]); L.add('oro', 'box', OROC, [0, 1.22, 0], [0.46, 0.06, 0.46]); L.add('oro', 'box', OROC, [0, 0.05, 0], [0.54, 0.1, 0.54]);
      L.add('tinta', 'cil', MARMO, [0, 1.32, 0], [0.12, 0.16, 0.12]); L.add('tinta', 'sfera', MARMO, [0, 1.58, 0], [0.34, 0.24, 0.17]); L.add('tinta', 'sfera', MARMO, [0, 1.98, 0.02], [0.115, 0.155, 0.125]);
      for (let i = 0; i < 9; i++) { const a = Math.PI * (0.02 + i / 8 * 0.96); L.add('tinta', 'palla', MARMO, [Math.cos(a) * 0.16, 1.92 + Math.sin(a) * 0.2, -0.04], [0.09, 0.1, 0.1]); } for (const k of [-1, 1]) L.add('tinta', 'sfera', MARMO, [k * 0.17, 1.76, 0], [0.08, 0.2, 0.09]);
      L.add('tinta', 'cono', MARMO, [0, 1.96, 0.15], [0.02, 0.06, 0.03]);
    });
  },
  vaso(L, x, y, z, s = 1, col = 0x2c55a0, fiori) { L.add('tinta', 'vaso', col, [x, y, z], [0.32 * s, 0.6 * s, 0.32 * s]); L.add('oro', 'toro', OROC, [x, y + 0.56 * s, z], [0.13 * s, s, 0.13 * s]); if (fiori) for (let i = 0; i < 16; i++) L.add('tinta', 'palla', i % 3 ? fiori : 0x4a7a38, [x + rnd(-0.22, 0.22) * s, y + rnd(0.62, 0.98) * s, z + rnd(-0.22, 0.22) * s], [0.07 * s, 0.07 * s, 0.07 * s]); },
  arancio(L, x, y, z, argento) {
    ost(x, z, 0.8, 0.8); L.add('tinta', 'box', argento ? 0xc9ced4 : 0xf0ead8, [x, y + 0.35, z], [0.7, 0.7, 0.7]); for (const b of [0.05, 0.68]) L.add(argento ? 'oro' : 'tinta', 'box', argento ? 0xdfe4ea : 0x3f6b46, [x, y + b, z], [0.78, 0.08, 0.78]);
    L.add('tinta', 'asta', LEGNO, [x, y + 1.1, z], [0.05, 0.9, 0.05]); L.add('foglie', 'sfera', 0, [x, y + 1.95, z], [0.62, 0.62, 0.62]); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -0.4 + i * 0.1, q = Math.sqrt(1 - h * h) * 0.61; L.add('tinta', 'palla', 0xf0861c, [x + Math.cos(a) * q, y + 1.95 + h * 0.61, z + Math.sin(a) * q], [0.075, 0.075, 0.075]); }
  },
  cavallo(L, x, y, z, ry, col = 0x7a4a26, crin = 0x2b1a10, conOst = true) {
    const g = Math.abs(Math.sin(ry)) > 0.5; if (conOst) ost(x, z, g ? 2.2 : 0.9, g ? 0.9 : 2.2);
    L.qui(x, y, z, ry, () => {
      const p = (m, c, q, t, r) => L.add('tinta', m, c, q, t, r);
      p('sfera', col, [0, 1.15, -0.1], [0.33, 0.37, 0.8]); p('sfera', col, [0, 1.2, -0.68], [0.34, 0.38, 0.36]); p('sfera', col, [0, 1.2, 0.5], [0.29, 0.37, 0.33]);
      p('tronco', col, [0, 1.62, 0.78], [0.21, 0.85, 0.27], [0.62, 0, 0]); p('sfera', col, [0, 2.0, 1.12], [0.14, 0.19, 0.27], [0.5, 0, 0]); p('sfera', col, [0, 1.85, 1.33], [0.1, 0.12, 0.17], [0.7, 0, 0]); p('palla', 0x2a1a14, [0, 1.79, 1.45], [0.085, 0.075, 0.07]);
      for (const k of [-1, 1]) { p('cono', col, [k * 0.08, 2.23, 0.98], [0.045, 0.16, 0.035]); p('palla', 0x15100c, [k * 0.125, 2.04, 1.17], [0.025, 0.03, 0.03]); for (const b of [-0.72, 0.48]) { p('tronco', col, [k * 0.17, 0.82, b], [0.12, 0.6, 0.13], [Math.PI, 0, 0]); p('asta', col, [k * 0.17, 0.35, b], [0.055, 0.6, 0.06]); p('tronco', 0x1d1611, [k * 0.17, 0.06, b + 0.02], [0.09, 0.12, 0.1]); } }
      for (let i = 0; i < 7; i++) p('palla', crin, [0, 2.12 - i * 0.1, 0.84 - i * 0.075], [0.055, 0.13, 0.12]); p('sfera', crin, [0, 0.95, -1.06], [0.09, 0.45, 0.1], [0.15, 0, 0]);
    });
  },
  botte(L, x, y, z, r = 0.45) { ost(x, z, r * 2, r * 2); L.add('tinta', 'cil', 0x8a5a2e, [x, y + 0.55, z], [r, 1.1, r]); for (const b of [0.15, 0.55, 0.95]) L.add('tinta', 'cil', 0x33312f, [x, y + b, z], [r + 0.02, 0.06, r + 0.02]); },
  sacco(L, x, y, z) { L.add('tinta', 'sfera', 0xd8c49a, [x, y + 0.35, z], [0.3, 0.42, 0.28]); L.add('tinta', 'cono', 0xc9b284, [x, y + 0.8, z], [0.13, 0.2, 0.13], [Math.PI, 0, 0]); },
  // la carrozza con i suoi cavalli: due ai lati del timone, oppure uno solo fra due stanghe
  tiro(L, x, y, z, ry, lontano, cavalli) {
    const tubo = (P, r, c) => { if (L instanceof LottoFine) return tuboL(L, 'legnoT', P, r, c, 12, 8); for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); L.add('tinta', 'box', c, [0, 1, 2].map(j => (a[j] + b[j]) / 2), [r * 2, r * 2, l], [Math.atan2(-d[1], d[2]), Math.asin(d[0] / l), 0]); } }, legno = 0x8a5a2e, fine = L instanceof LottoFine, solo = cavalli.length === 1, B = 2.22, YB = 0.76;
    A.carrozza(L, x, y, z, ry); const s = Math.sin(ry), c = Math.cos(ry), sc = lontano - B;
    cavalli.forEach(([dx, col, crin]) => A.cavallo(L, x + dx * c + lontano * s, y, z - dx * s + lontano * c, ry, col, crin, undefined, { largo: 0.36, dietro: [0.34, YB, -sc], redini: [-dx * 0.75, 1.45, 1.6 - lontano] }));
    L.qui(x, y, z, ry, () => {
      if (solo) for (const k of [-1, 1]) { tubo([[k * 0.46, 0.6, 1.4], [k * 0.47, 0.74, 2.3], [k * 0.46, 1.02, 3.1], [k * 0.45, 1.16, lontano + 0.1], [k * 0.4, 1.2, lontano + 0.62]], 0.034, legno); L.add('oro', 'sfera', OROC, [k * 0.4, 1.2, lontano + 0.63], [0.045, 0.045, 0.05]); L.add('tinta', 'box', 0x7a2320, [k * 0.43, 1.27, lontano + 0.2], [0.05, 0.26, 0.07]); } // le stanghe, appese al sellino
      else { tubo([[0, 0.62, 1.4], [0, 0.74, 2.4], [0, 0.92, lontano], [0, 1.0, lontano + 0.98]], 0.045, legno); L.add('oro', 'sfera', OROC, [0, 1.0, lontano + 1], [0.06, 0.06, 0.075]); for (const [dx] of cavalli) { const k = Math.sign(dx); tubo([[dx * 0.9, 1.17, lontano + 0.72], [dx * 0.45, 1.02, lontano + 0.86], [k * 0.03, 1.0, lontano + 0.94]], 0.016, 0x7a2320); } tubo([[-0.75, 0.7, B - 0.12], [0.75, 0.7, B - 0.12]], 0.04, legno); } // il timone, legato ai pettorali; la bilancia porta i bilancini
      for (const [dx] of cavalli) { tubo([[dx - 0.38, YB, B], [dx + 0.38, YB, B]], 0.032, legno); L.add('oro', 'box', OROC, [dx, YB - 0.03, B - 0.05], [0.06, 0.06, 0.14]); for (const k of [-1, 1]) { L.add('oro', 'sfera', OROC, [dx + k * 0.36, YB, B], [0.045, 0.045, 0.045]); if (!fine) tubo([[dx + k * 0.34, YB, B], [dx + k * 0.33, 1.18, lontano + 0.45]], 0.018, 0x7a2320); } } if (!fine) for (const [dx] of cavalli) L.add('tinta', 'box', 0x7a2320, [dx, 1.2, lontano + 0.5], [0.66, 0.09, 0.62]);
      if (solo) tubo([[0, 0.66, 1.6], [0, 0.72, B]], 0.045, legno);
    });
  },
  carrozza(L, x, y, z, ry) {
    ost(x, z, 4.4, 2.2);
    L.qui(x, y, z, ry, () => {
      L.add('tinta', 'box', 0x8d1f2a, [0, 1.35, 0], [1.5, 1.1, 1.9]); L.add('tinta', 'box', 0x3b1418, [0, 1.98, 0], [1.62, 0.16, 2.05]); L.add('oro', 'box', OROC, [0, 2.08, 0], [1.4, 0.06, 1.8]); L.add('oro', 'box', OROC, [0, 0.82, 0], [1.56, 0.08, 1.96]);
      for (const a of [-1, 1]) { L.add('tinta', 'box', 0xa9c4d6, [a * 0.76, 1.55, 0], [0.02, 0.5, 0.8]); L.add('oro', 'box', OROC, [a * 0.77, 1.1, 0], [0.02, 0.3, 0.9]); for (const b of [-1.2, 1.3]) { const R = b < 0 ? 0.62 : 0.45; L.add('oro', 'toro', 0xc58a32, [a * 0.85, R, b], [R, 1.4, R], [0, 0, 1.57]); for (let i = 0; i < 4; i++) L.add('oro', 'box', OROC, [a * 0.85, R, b], [0.04, R * 2, 0.05], [i * 0.785, 0, 0]); } for (const b of [-1, 1]) L.add('oro', 'palla', OROC, [a * 0.7, 2.2, b * 0.9], [0.09, 0.16, 0.09]); }
      L.add('tinta', 'box', LEGNO, [0, 0.7, 0], [0.2, 0.12, 3]); L.add('tinta', 'box', 0x5a1a20, [0, 1.3, 1.45], [1, 0.14, 0.5]);
    });
  }
};
// parete della Galleria: arcate di specchi
function specchioArco(L, l, u, y, w, h, soloSopra = 0) {
  const d = 0.19, R = w / 2, yA = y + h - R, y0 = y + soloSopra;
  L.quad('specchio', pt(l, u - R, y0, d), pt(l, u + R, y0, d), pt(l, u + R, yA, d), pt(l, u - R, yA, d));
  for (let i = 0; i < 10; i++) { const a = Math.PI * i / 10, b = Math.PI * (i + 1) / 10; L.quad('specchio', pt(l, u, yA, d), pt(l, u + Math.cos(a) * R, yA + Math.sin(a) * R, d), pt(l, u + Math.cos(b) * R, yA + Math.sin(b) * R, d), pt(l, u, yA, d)); if (!L.fine) L.add('oro', 'box', OROC, pt(l, u + Math.cos((a + b) / 2) * R, yA + Math.sin((a + b) / 2) * R, d), [0.12, 0.42, 0.12], [l.nx ? (l.nx > 0 ? 1 : -1) * -((a + b) / 2) : 0, 0, 0]); }
  if (L.fine) PEZZI.arco(L, l, u, yA, R, d); graticcio(L, l, u, y0, yA, w, d);
}
function graticcio(L, l, u, y0, y1, w, d) {
  const oro = L.listelli || 'oro', X = !!l.dx, R = w / 2;
  for (const k of [-R, -R / 3, R / 3, R]) { const s = Math.abs(k) === R ? (L.fine ? 0.04 : 0.12) : 0.035; L.add(oro, 'box', OROC, pt(l, u + k, (y0 + y1) / 2, d), X ? [s, y1 - y0, s] : [s, y1 - y0, s]); }
  for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 0.8))) L.add(oro, 'box', OROC, pt(l, u, y, d), X ? [w, 0.035, 0.035] : [0.035, 0.035, w]);
}

// ---- Arredamento stanza per stanza ----
// mobili uguali nella versione semplice e in quella dettagliata
const CEMBALO = (L, r) => { const fine = L instanceof LottoFine, y = r.y - (fine ? 0 : 0.09), V1 = fine ? 0x2f5e44 : 0x1f4030; /* da lontano basso e scuro come quello vero */ ost(12.6, -34.2, 1.1, 2.3); L.qui(12.6, y, -34.2, 0, () => { L.add('tinta', 'box', V1, [0, 0.85, 0], [1, 0.24, 2.2]); L.add('oro', 'box', OROC, [0, 0.98, 0], [1.04, 0.04, 2.24]); L.add('tinta', 'box', V1, [0.75, 1.5, 0], [0.05, 1, 2.2], [0, 0, -0.45]); L.add('tinta', 'box', 0x1a1410, [-0.1, 0.985, 1], [0.7, 0.03, 0.2]); for (let i = 0; i < 14; i++) { const x = -0.425 + i * 0.05; L.add('tinta', 'box', 0xf5f0e0, [x, 0.993, 1], [0.045, 0.034, 0.198]); if (i && i % 7 !== 0 && i % 7 !== 3) L.add('tinta', 'box', 0x1a1410, [x - 0.025, 1.016, 0.957], [0.026, 0.024, 0.112]); } /* tasti separati anche da lontano */ for (const a of [-1, 1]) for (const b of [-1, 1]) L.add('oro', 'asta', OROC, [a * 0.4, 0.38, b * 0.95], [0.05, 0.76, 0.05]); }); };
const BILIARDO = (L, r) => { const y = r.y; ost(21, -39.7, 3.2, 1.7); L.qui(21, y, -39.7, 0, () => { L.add('tinta', 'box', 0x8d1f2a, [0, 0.45, 0], [3, 0.8, 1.5]); L.add('tinta', 'box', 0x2f7a4a, [0, 0.88, 0], [3, 0.06, 1.5]); for (const b of [-1, 1]) L.add('tinta', 'box', LEGNO, [0, 0.93, b * 0.78], [3.2, 0.14, 0.1]); for (const b of [-1, 1]) L.add('tinta', 'box', LEGNO, [b * 1.55, 0.93, 0], [0.1, 0.14, 1.5]); L.add('oro', 'box', OROC, [0, 0.1, 0], [3.04, 0.1, 1.54]); for (const [a, b, c] of [[-0.6, 0.2, 0xfaf4e0], [0.5, -0.3, 0xb3342a], [0.9, 0.3, 0xfaf4e0]]) L.add('tinta', 'palla', c, [a, 0.95, b], [0.045, 0.045, 0.045]); L.add('tinta', 'asta', 0xc9a26a, [-0.2, 0.96, -0.1], [0.015, 1.3, 0.015], [0, 0.4, 1.5]); }); };
const RINFRESCO = (L, r) => { const y = r.y; A.tavolo(L, 38.2, y, -40.9, 2.9, 1, 0, 0, 0.9, 0x2f6a4c); for (const [x, c, g] of [[37.2, 0xf0861c, 'palla'], [37.9, 0xb3342a, 'palla'], [38.6, 0x8a4bb0, 'palla'], [39.2, 0xe8c23a, 'palla']]) { L.add('oro', 'cil', 0xe2e6ea, [x, y + 0.98, -40.9], [0.26, 0.06, 0.26]); for (let i = 0; i < 8; i++) L.add('tinta', g, c, [x + Math.cos(i * 0.9) * 0.13 * (i < 6 ? 1 : 0.3), y + (i < 6 ? 1.07 : 1.18), -40.9 + Math.sin(i * 0.9) * 0.13 * (i < 6 ? 1 : 0.3)], [0.07, 0.07, 0.07]); } };
const ARREDI = {
  galleria(L, r) {
    const E = lato(r, 'e'), O = lato(r, 'o'), y = r.y;
    for (let k = -6; k <= 6; k++) {
      const z = k * 4.2, u = suLato(E, 0, z), portaVera = Math.abs(Math.abs(z) - 12.6) < 0.1, seg = Math.abs(z + 25.2) < 0.1;
      if (!portaVera) specchioArco(L, E, u, y, 2.4, 6.1, seg ? 3.2 : 0);
      if (seg) graticcio(L, E, u, y, y + 0.01, 2.4, 0.19);
    }
    for (let k = -7; k < 7; k++) {
      const z = 2.1 + k * 4.2; if (Math.abs(z) > 29) continue;
      for (const l of [E, O]) {
        const u = suLato(l, 0, z);
        const s = l === O ? 0.4 : 0; // verso le finestre il muro e' piu' profondo
        if (!L.fine) { L.add('tinta', 'box', MARMO, pt(l, u, y + 3.3, 0.06 + s / 2), [0.24 + s, 6.4, 1.5]); L.add('tinta', 'box', 0x5d3a33, pt(l, u, y + 3.3, 0.22 + s / 2), [0.18 + s, 5.8, 0.72]); L.add('oro', 'box', OROC, pt(l, u, y + 6.1, 0.25 + s / 2), [0.26 + s, 0.6, 0.86]); L.add('oro', 'box', OROC, pt(l, u, y + 1.15, 0.25 + s / 2), [0.26 + s, 0.3, 0.84]); L.add('tinta', 'box', MARMO, pt(l, u, y + 0.5, 0.25 + s / 2), [0.26 + s, 1, 0.86]); L.add('oro', 'sfera', OROC, pt(l, u, y + 6.15, 0.4 + s), [0.12, 0.2, 0.2]); }
        if (s) ost(pt(l, u, 0, 0.375)[0], z, 0.75, k === -1 || k === 0 ? 1.36 : 1.8);
        const [X, , Z] = pt(l, u, 0, 1.05 + s);
        if (k % 2) A.torciera(L, X, y, Z); else A.busto(L, pt(l, u, 0, 0.85 + s)[0], y, Z, rotLato(l));
      }
    }
    for (let i = -3; i <= 3; i++) for (const x of [-23, -19]) A.lampadario(L, x, y + 4.35, i * 8, 1.35, 5.05); // corde lunghe: il soffitto e' alto, le candele stanno a meta' delle finestre
    for (const z of [-19, 19]) for (const x of [-22.6, -19.4]) A.arancio(L, x, y, z, true);
  },
  guerra(L, r) {
    const l = lato(r, 'n'), y = r.y, u = suLato(l, -21, 0);
    // medaglione di Coysevox: Luigi XIV a cavallo
    L.qui(-21, y + 4, r.z0 + 0.3, 0, () => {
      L.add('tinta', 'cil', 0xe9e0cc, [0, 0, 0], [1.75, 0.2, 2.35], [1.57, 0, 0]); L.add('oro', 'toro', OROC, [0, 0, 0.08], [1.8, 2.4, 2.4], [1.57, 0, 0]);
      const b = (g, p, s, q) => L.add('tinta', g, 0xfbf6ea, p, s, q);
      b('sfera', [0, -0.35, 0.14], [0.85, 0.4, 0.2]); b('sfera', [0.8, 0.35, 0.14], [0.3, 0.6, 0.16], [0, 0, -0.6]); b('sfera', [1.15, 0.8, 0.16], [0.34, 0.17, 0.13], [0, 0, -0.4]);
      b('asta', [0.75, -0.9, 0.16], [0.09, 0.9, 0.09], [0, 0, 0.9]); b('asta', [0.35, -1.15, 0.16], [0.09, 0.9, 0.09], [0, 0, 0.4]); b('asta', [-0.6, -1.2, 0.16], [0.11, 1.1, 0.1], [0, 0, -0.2]); b('asta', [-0.35, -1.25, 0.14], [0.1, 1, 0.1], [0, 0, 0.3]);
      b('sfera', [-0.1, 0.45, 0.2], [0.27, 0.5, 0.16]); b('sfera', [0, 1.12, 0.22], [0.16, 0.2, 0.14]); b('palla', [-0.08, 1.2, 0.2], [0.24, 0.24, 0.14]); b('asta', [-0.45, 0.8, 0.2], [0.07, 0.75, 0.07], [0, 0, 0.9]); b('sfera', [-0.9, 0.05, 0.12], [0.5, 0.7, 0.08], [0, 0, 0.6]);
    });
    L.add('tinta', 'box', 0x4c7560, [-21, y + 0.72, r.z0 + 0.4], [2.4, 1.44, 0.5]); L.add('oro', 'box', OROC, [-21, y + 0.76, r.z0 + 0.66], [1.6, 0.84, 0.04]); ost(-21, r.z0 + 0.45, 2.6, 0.7);
    A.lampadario(L, -21, y + 5.6, -36, 1.6, 2.4); for (const [x, z] of [[-17, -31.2], [-25, -31.2]]) A.busto(L, x, y, z, Math.PI);
    void l; void u;
  },
  pace(L, r) {
    const y = r.y; A.camino(L, r, 's', -21, 0, false); A.quadro(L, r, 's', -21, 0, y + 1.9, 2.6, 3.6, 5); { const l = lato(r, 's'), u = suLato(l, -18, 0); L.quad('specchio', pt(l, u - 0.6, y, 0.17), pt(l, u + 0.6, y, 0.17), pt(l, u + 0.6, y + 2.5, 0.17), pt(l, u - 0.6, y + 2.5, 0.17)); for (const k of [-0.58, -0.2, 0.2, 0.58]) L.add('oro', 'box', OROC, pt(l, u + k, y + 1.25, 0.19), [Math.abs(k) > 0.5 ? 0.1 : 0.035, 2.5, 0.035]); for (let k = 0; k < 5; k++) L.add('oro', 'box', OROC, pt(l, u, y + k * 0.62, 0.19), [1.2, 0.035, 0.035]); } A.lampadario(L, -21, y + 5.6, 36, 1.6, 2.4); A.torciera(L, -16.8, y, 31.2); A.busto(L, -25, y, 31.2, 0);
  },
  apollo(L, r) {
    const y = r.y, x = -11.8, z = -32.9;
    piano(L, 'tappeto', x - 2, x + 2, -36.4, -32.2, y + 0.02); ost(x, z, 3, 1.5);
    for (let i = 0; i < 3; i++) L.add('tinta', 'box', i % 2 ? 0x8d1f2a : 0x9c2734, [x, y + 0.1 + i * 0.16, z + i * 0.12], [3 - i * 0.4, 0.18, 1.7 - i * 0.24]);
    L.qui(x, y + 0.5, z + 0.1, Math.PI, () => { // trono d'argento
      const S = 0xe7ebf0; L.add('tinta', 'box', 0x23408f, [0, 0.5, 0], [0.86, 0.16, 0.7]); L.add('oro', 'box', S, [0, 0.36, 0], [0.96, 0.14, 0.8]); for (const a of [-1, 1]) { for (const b of [-1, 1]) L.add('oro', 'box', S, [a * 0.42, 0.15, b * 0.33], [0.1, 0.32, 0.1]); L.add('oro', 'box', S, [a * 0.46, 0.8, 0.02], [0.1, 0.1, 0.66]); L.add('oro', 'palla', S, [a * 0.46, 0.84, 0.36], [0.09, 0.09, 0.09]); L.add('oro', 'box', S, [a * 0.44, 1.2, -0.33], [0.1, 1.5, 0.1]); }
      L.add('tinta', 'box', 0x23408f, [0, 1.2, -0.34], [0.8, 1.3, 0.08]); L.add('oro', 'sfera', OROC, [0, 2.05, -0.33], [0.3, 0.3, 0.06]); for (let i = 0; i < 12; i++) L.add('oro', 'box', OROC, [Math.cos(i * 0.5236) * 0.38, 2.05 + Math.sin(i * 0.5236) * 0.38, -0.33], [0.24, 0.03, 0.03], [0, 0, i * 0.5236]);
    });
    L.quad('tinta', [x + 1.6, y, -32.18], [x - 1.6, y, -32.18], [x - 1.6, y + 5.2, -32.18], [x + 1.6, y + 5.2, -32.18], undefined, 0x8f1226);
    L.add('tinta', 'box', 0x8d1f2a, [x, y + 5.3, -33], [3.6, 0.45, 1.8]); L.add('oro', 'box', OROC, [x, y + 5.08, -33], [3.7, 0.08, 1.9]); L.add('oro', 'box', OROC, [x, y + 5.55, -33], [3.7, 0.1, 1.9]); for (const a of [-1, 1]) { L.add('tinta', 'palla', 0xffffff, [x + a * 1.7, y + 5.85, -33.8], [0.2, 0.35, 0.2]); for (let i = 0; i < 4; i++) L.add('tinta', 'asta', 0x8d1f2a, [x + a * (1.6 + i * 0.07), y + 2.6, -32.35 - i * 0.05], [0.1, 5, 0.1]); }
    for (const [X, Z] of ARREDO_APOLLO.torce) A.torciera(L, X, y, Z); for (const [X, Z] of ARREDO_APOLLO.sgabelli) A.sgabello(L, X, y, Z); A.lampadario(L, -11, y + 5.2, -37, 1.6, 2.3); A.busto(L, -11, y, -41.4, 0);
    A.camino(L, r, 'e', -6, -34.1, false); A.quadro(L, r, 'e', -6, -34.1, y + 1.78, 1.75, 3.7, 1); A.tavolo(L, -15.45, y, -34.1, 1.9, 0.62, Math.PI / 2, 0x7b2f23, 0.92); A.quadro(L, r, 'o', -16, -34.1, y + 1.78, 1.75, 3.7, 3);
  },
  mercurio(L, r) { const y = r.y; A.letto(L, -1, y, -33.6, Math.PI, 0x9c1430, OROC, 2.2, 2.4); for (const x of [-5.35, 3.35]) A.torciera(L, x, y, -33.1); A.lampadario(L, -1, y + 5.2, -37, 1.5, 2.3); A.quadro(L, r, 'n', -1, 0, y + 1.8, 1.5, 3.2, 2); A.tavolo(L, -1, y, -41.2, 1.6, 0.7); A.busto(L, -5.3, y, -41.2, 0.6); ost(3.45, -40.4, 0.6, 0.9); L.add('tinta', 'box', 0x23150f, [3.45, y + 1.2, -40.4], [0.42, 2.4, 0.75]); L.add('oro', 'cil', 0xf6f0e2, [3.2, y + 1.8, -40.4], [0.4, 0.04, 0.4], [0, 0, 1.57]); },
  marte(L, r) {
    const y = r.y; A.lampadario(L, 10, y + 5.2, -37, 1.7, 2.3); A.quadro(L, r, 'n', 10, 0, y + 1.6, 2, 3.4, 5); A.camino(L, r, 's', 10, 0, false, 0x3f5148); A.quadro(L, r, 's', 6.55, 0, y + 1.75, 3, 2, 7); A.quadro(L, r, 's', 13.45, 0, y + 1.75, 3, 2, 4);
    CEMBALO(L, r); for (const x of [5, 15]) A.torciera(L, x, y, -41.2); for (const x of [6, 7.4]) A.sgabello(L, x, y, -32.75, 0x9c1430); A.tavolo(L, 10, y, -41.25, 1.9, 0.66, 0, 0x3f5148);
  },
  diana(L, r) {
    const y = r.y; A.lampadario(L, 21, y + 5.2, -37, 1.6, 2.3); BILIARDO(L, r); A.busto(L, 17.95, y, -32.62, Math.PI, 0xded6ca); A.camino(L, r, 's', 24.05, 0, false, 0x7a3f34); A.quadro(L, r, 's', 24.05, 0, y + 1.78, 2, 2.25, 6); A.quadro(L, r, 'n', 21, 0, y + 1.75, 1.75, 2.4, 6);
    for (const x of [17, 25]) A.torciera(L, x, y, -41.2); for (const [x, q] of [[16.75, Math.PI / 2], [25.25, -Math.PI / 2]]) A.busto(L, x, y, -34, q);
  },
  venere(L, r) { const y = r.y; A.lampadario(L, 31, y + 5.2, -37, 1.6, 2.3); A.statua(L, 28, y, -33, Math.PI, MARMO, 1.25, 1.2); for (const x of [26.38, 29.62, 32.36, 35.64]) L.add('tinta', 'cil', 0x94473b, [x, y + 3.1, -32.3], [0.34, 6.2, 0.34]); A.tavolo(L, 31, y, -41.2, 2.2, 0.8, 0, 0x4c7560); A.vaso(L, 30.4, y + 0.83, -41.2, 0.9, 0xd9dde2, 0xf3c0c8); A.vaso(L, 31.6, y + 0.83, -41.2, 0.9, 0xd9dde2, 0xf7efe0); for (const x of [27, 35]) A.torciera(L, x, y, -41.2); },
  abbondanza(L, r) {
    const y = r.y; A.lampadario(L, 40, y + 4.8, -37, 1.3, 2.2); RINFRESCO(L, r); A.torciera(L, 37, y, -33.1); ost(43.55, -37, 0.65, 2); L.add('tinta', 'box', 0x3a2015, [43.55, y + 0.6, -37], [0.55, 1.2, 1.9]); for (const [k, z, i] of [['o', -39.9, 0], ['o', -34.1, 3], ['e', -39.7, 5], ['e', -34.3, 0]]) A.quadro(L, r, k, 0, z, y + 1.62, 1.42, 3.2, i);
  },
  ercole(L, r) {
    const y = r.y; for (const x of [45, 53]) A.lampadario(L, x, y + 5.2, -49, 1.9, 2.8); A.camino(L, r, 'e', 58, -49, false, 0x4a2a26); A.quadro(L, r, 'o', 0, -49, y + 1.65, 8.4, 3.6, 7); A.quadro(L, r, 'e', 0, -49, y + 1.95, 2.9, 1.7, 5);
    for (const x of [46, 52]) A.tavolo(L, x, y, -55.2, 1.8, 0.7, 0, 0x7b3a30); for (const z of [-53.6, -44.4]) A.torciera(L, 57, y, z); for (const x of [47.5, 49.5, 51.5]) A.sgabello(L, x, y, -42.9, 0x9c1430); for (const z of [-54.6, -43.4]) A.busto(L, 40.6, y, z, Math.PI / 2);
  },
  scala(L, r) {
    // fontana con busto del re tra le due porte; colonne e balaustre
    L.qui(26, 3, -31.6, 0, () => { ost(26, -31.3, 3.4, 1.2); L.add('tinta', 'box', 0xa8674f, [0, 0.35, 0.2], [3.2, 0.7, 0.9]); L.add('acqua', 'disco', 0, [0, 0.72, 0.25], [1.4, 1, 0.36]); L.add('tinta', 'box', MARMO, [0, 2.2, -0.1], [2, 3, 0.3]); L.add('oro', 'cil', OROC, [0, 2.6, 0.08], [0.8, 0.06, 1], [1.57, 0, 0]); L.add('tinta', 'sfera', MARMO, [0, 2.3, 0.2], [0.42, 0.3, 0.18]); L.add('tinta', 'sfera', MARMO, [0, 2.8, 0.24], [0.14, 0.18, 0.15]); for (let i = 0; i < 8; i++) L.add('tinta', 'palla', MARMO, [Math.cos(i * 0.45) * 0.2, 2.75 + Math.sin(i * 0.45) * 0.22, 0.15], [0.11, 0.12, 0.11]); });
    for (const x of [18.8, 33.2]) { for (let i = 0; i < 16; i++) { const z = -17.5 - i * 0.75, h = altezza(r, x, z); L.add('oro', 'vaso', OROC, [x, h, z], [0.28, 0.8, 0.28]); } for (const z of [-17.2, -23, -29]) L.add('tinta', 'cil', 0x94473b, [x - Math.sign(x - 26) * -0.35, altezza(r, x, z) + 3, z], [0.24, 6, 0.24]); ost(x, -23.2, 0.7, 13); }
    for (const z of [-20, -27]) A.lampadario(L, 26, 9.4, z, 1.9, 4); for (const x of [20, 32]) A.quadro(L, r, x < 26 ? 'o' : 'e', 0, -24, 6, 4, 4, x < 26 ? 5 : 7);
  },
  scalaRegina(L, r) { A.lampadario(L, 23, 9, -0 + 23, 1.6, 4); for (const x of [18.8, 27.2]) { for (let i = 0; i < 14; i++) { const z = 17.6 + i * 0.8; L.add('oro', 'vaso', OROC, [x, altezza(r, x, z), z], [0.26, 0.8, 0.26]); } ost(x, 23, 0.6, 12); } A.statua(L, 19.4, 3, 30.9, 0.4, MARMO, 1, 0.8); A.statua(L, 26.6, 3, 30.9, -0.4, MARMO, 1, 0.8); },
  camera(L, r) {
    const y = r.y; A.letto(L, -14.4, y, 0, Math.PI / 2, 0xb3202f, OROC, 2.4, 2.5); L.add('tinta', 'box', 0xb98a2c, [-15.8, y + 3.4, 0], [0.12, 5.2, 4.4]); if (L.sala) { for (let i = 0; i < 21; i++) { const a = i / 20 * Math.PI; L.add('oro', 'palla', OROC, [-15.7, y + 4.9 + Math.sin(a) * 0.62, Math.cos(a) * 0.95], [0.04, i % 2 ? 0.05 : 0.075, i % 2 ? 0.3 : 0.42], [-a, 0, 0]); } L.add('oro', 'sfera', OROC, [-15.68, y + 4.95, 0], [0.1, 0.4, 0.5]); for (const [a, b] of [[0, 0.12], [0.16, -0.1], [-0.16, -0.1]]) L.add('oro', 'ott', 0xf3d684, [-15.57, y + 4.95 + b, a], [0.03, 0.12, 0.07]); } else L.add('oro', 'sfera', OROC, [-15.7, y + 5.2, 0], [0.12, 0.6, 1.1]);
    for (let z = -5.6; z <= 5.7; z += 0.28) L.add('oro', 'vaso', OROC, [-12, y + 0.08, z], [0.18, 0.78, 0.18]); L.add('oro', 'box', OROC, [-12, y + 0.9, 0], [0.26, 0.09, 11.6]); L.add('oro', 'box', OROC, [-12, y + 0.04, 0], [0.26, 0.08, 11.6]); ost(-12, 0, 0.3, 11.7);
    A.camino(L, r, 'n', -6.6, 0); A.camino(L, r, 's', -6.6, 0); A.lampadario(L, -10, y + 4.6, 0, 1.6, 2.4); A.tavolo(L, -8.4, y, 0, 1.4, 1, Math.PI / 2, 0x4c7560); A.sedia(L, -9.6, y, 0, Math.PI / 2, 0xb3202f); for (const z of [-4.6, 4.6]) A.quadro(L, r, 'o', 0, z, y + 1.8, 1.4, 1.9, z < 0 ? 0 : 3); for (const z of [-1.9, 1.9]) A.torciera(L, -4.9, y, z);
  },
  consiglio(L, r) { const y = r.y; A.tavolo(L, -10, y, -12.4, 3, 1.4, 0, 0, 0.82, 0x23408f); for (const x of [-11, -10, -9]) { A.sedia(L, x, y, -11.1, Math.PI, 0x23408f); A.sedia(L, x, y, -13.7, 0, 0x23408f); } for (const [x, c] of [[-10.7, 0xf6eed8], [-10.1, 0xefe2c2], [-9.4, 0xf6eed8]]) { L.add('tinta', 'box', c, [x, y + 0.86, -12.4], [0.34, 0.02, 0.24], [0, x, 0]); L.add('tinta', 'cil', [0xb3202f, 0x23408f, 0x1c1a1a][Math.round((x + 10.7) / 0.65)], [x, y + 0.875, -12.3], [0.035, 0.01, 0.035]); } A.lampadario(L, -10, y + 4, -12.4, 1.4, 2); A.camino(L, r, 'n', -12.8, 0); A.busto(L, -5, y, -17.1, -0.8); A.tavolo(L, -5, y, -12, 1.6, 0.8, Math.PI / 2, 0x7b2f23); A.busto(L, -15.1, y, -6.9, 2.4); A.torciera(L, -15.2, y, -17.2); },
  anticamera(L, r) { const y = r.y; ost(-13.4, 17.4, 2.4, 0.9); L.qui(-13.4, y, 17.4, Math.PI, () => { L.add('tinta', 'box', LEGNO, [0, 1.3, 0], [2.2, 2.6, 0.7]); L.add('oro', 'box', OROC, [0, 2.64, 0], [2.36, 0.12, 0.8]); for (const a of [-0.55, 0.55]) { L.add('oro', 'box', OROC, [a, 1.35, 0.36], [0.86, 2.1, 0.02]); L.add('tinta', 'box', 0x8a5a2e, [a, 1.35, 0.37], [0.74, 1.96, 0.02]); } }); A.lampadario(L, -10, y + 4, 12.4, 1.4, 2); A.camino(L, r, 'n', -13.4, 0); A.quadro(L, r, 's', -6.5, 0, y + 1.7, 1.7, 2.2, 3); for (const z of [8.2, 16.4]) A.sgabello(L, -15.3, y, z, 0x2b4c9c); A.torciera(L, -4.8, y, 17.2); A.torciera(L, -4.8, y, 6.9); },
  regina(L, r) { const y = r.y; A.letto(L, -13.4, y, 33.6, 0, 0xe9d9b4, OROC, 2.4, 2.4); for (let x = -15.6; x <= -11.4; x += 0.28) L.add('oro', 'vaso', OROC, [x, y + 0.05, 35.5], [0.18, 0.75, 0.18]); L.add('oro', 'box', OROC, [-13.5, y + 0.84, 35.5], [4.4, 0.08, 0.24]); ost(-13.5, 35.5, 4.5, 0.3); A.camino(L, r, 's', -6.6, 0); A.lampadario(L, -10, y + 4.8, 37, 1.5, 2.2); A.tavolo(L, -10, y, 41.2, 1.8, 0.8, 0, 0xb98a8a); A.vaso(L, -10, y + 0.83, 41.2, 0.8, 0xf3efe4); A.sedia(L, -5.2, y, 33.2, -0.7, 0xd08a8a); A.torciera(L, -15.2, y, 41.2); },
  nobili(L, r) { const y = r.y; A.lampadario(L, 1, y + 4.8, 37, 1.5, 2.2); A.tavolo(L, 1, y, 41, 2.6, 0.9, 0, 0, 0.85, 0x2f6a4c); for (const [x, c] of [[0.2, 0x8a4a1e], [1.7, 0xb06a2c]]) { L.add('tinta', 'sfera', c, [x, y + 0.95, 41], [0.14, 0.05, 0.2]); L.add('tinta', 'box', 0x2a1a10, [x, y + 0.95, 40.72], [0.035, 0.03, 0.4]); } L.add('tinta', 'asta', 0xe0c890, [1, y + 0.93, 41], [0.02, 0.6, 0.02], [1.4, 0, 0.5]); for (let i = 0; i < 4; i++) A.sedia(L, -2.4 + i * 2.2, y, 32.9, 0, 0x2f6a4c); A.quadro(L, r, 'n', 1, 0, y + 1.9, 2.2, 2.8, 2); A.torciera(L, -3.2, y, 41.2); A.torciera(L, 5.2, y, 41.2); },
  couvert(L, r) {
    const y = r.y; A.tavolo(L, 12, y, 34.4, 3.8, 1.3, 0, 0, 0.82, 0xf7f2e6); for (const x of [11.2, 12.8]) A.sedia(L, x, y, 33.3, 0, 0xb3202f); A.camino(L, r, 'n', 12, 0);
    for (const x of [10.7, 12, 13.3]) L.add('oro', 'cil', 0xf0f2f4, [x, y + 0.86, 34.5], [0.24, 0.03, 0.24]); for (const x of [11.35, 12.65]) { L.add('oro', 'asta', OROC, [x, y + 1.02, 34.3], [0.03, 0.34, 0.03]); L.add('luce', 'ott', 0xffc95a, [x, y + 1.27, 34.3], [0.03, 0.07, 0.03]); }
    for (let i = 0; i < 6; i++) A.sgabello(L, 8.2 + i * 1.5, y, 40.2); A.lampadario(L, 12, y + 4.8, 37, 1.7, 2.2); for (const x of [7, 17]) A.torciera(L, x, y, 32.9);
  },
  guardie(L, r) { const y = r.y; for (const x of [19.6, 26.6]) { ost(x, 41.4, 1.8, 0.8); L.add('tinta', 'box', LEGNO, [x, y + 0.7, 41.5], [1.7, 0.1, 0.5]); for (let i = 0; i < 6; i++) { L.add('tinta', 'asta', 0x8a5a2e, [x - 0.7 + i * 0.28, y + 1.1, 41.45], [0.025, 2.2, 0.025], [0.08, 0, 0]); L.add('oro', 'cono', 0xc9ced4, [x - 0.7 + i * 0.28, y + 2.35, 41.55], [0.06, 0.4, 0.03]); } } A.lampadario(L, 23, y + 4.8, 37, 1.5, 2.2); A.tavolo(L, 19.4, y, 34, 1.5, 0.9, 0, 0x8a5a2e); A.sgabello(L, 19.4, y, 33, 0x2b4c9c); A.quadro(L, r, 'e', 0, 39.2, y + 2, 2.6, 2.6, 7); },
  scuderia(L, r) {
    const colori = [0x7a4a26, 0xe9e4da, 0x3b2618, 0x9a6b3a, 0xcfc8bd, 0x54301a];
    for (let i = 0; i < 6; i++) { const nord = i < 3, x = 125 + (i % 3) * 6, z = nord ? -10.6 : 10.6, m = nord ? -1 : 1; A.cavallo(L, x + 0.7, 0, z, nord ? Math.PI : 0, colori[i], [0x2b1a10, 0xd8cfbd, 0x15100c][i % 3]); ost(x, m * 13.2, 3.4, 1); L.add('tinta', 'box', LEGNO, [x, 0.75, m * 13.2], [3.4, 0.3, 0.8]); L.add('tinta', 'box', 0x3b2414, [x, 0.92, m * 13.2], [3.2, 0.06, 0.6]); for (const a of [-1.5, 1.5]) L.add('tinta', 'box', LEGNO, [x + a, 0.35, m * 13.2], [0.15, 0.7, 0.6]); }
    for (let i = 0; i < 4; i++) for (const m of [-1, 1]) { const x = 122.4 + i * 6; L.add('tinta', 'box', 0x7d5128, [x, 0.8, m * 11.3], [0.14, 1.6, 5]); ost(x, m * 11.3, 0.3, 5); L.add('tinta', 'cil', 0xd9cba8, [x, 3.5, m * 8.6], [0.24, 7, 0.24]); ost(x, m * 8.6, 0.5, 0.5); L.add('oro', 'palla', OROC, [x, 1.72, m * 8.8], [0.13, 0.13, 0.13]); }
    STRIGLIA.cassetta(L, 129.1, -11.9);
    ost(145.2, 9, 3, 6);
    for (const z of [5, 4]) A.sacco(L, 145.8, 0, z - 1); ost(141, 0, 1.2, 3.4); L.add('tinta', 'box', 0xb9ab8b, [141, 0.4, 0], [1.2, 0.8, 3.4]); L.add('acqua', 'box', 0, [141, 0.79, 0], [0.9, 0.06, 3.1]);
    for (const x of [127, 136]) A.lampadarioPovero(L, x, 3.2, 0, 'lanterna', 3.8);
  },
  cucina(L, r) {
    const l = lato(r, 's'); ost(51, 41.2, 4.6, 1.4);
    L.add('tinta', 'box', 0x8a5a44, [51, 2.5, 41.7], [4.6, 5, 0.6]); L.add('tinta', 'box', 0x1c1512, [51, 1, 41.38], [3.4, 2, 0.1]); for (const x of [49, 53]) L.add('tinta', 'box', 0xa87858, [x, 1.1, 41.1], [0.5, 2.2, 0.9]); L.add('tinta', 'box', LEGNO, [51, 2.3, 41.1], [4.8, 0.3, 1]); for (const x of [50.2, 51, 51.8]) { L.add('luce', 'cono', 0xff8a2c, [x, 0.55, 41], [0.32, 0.9, 0.2]); L.add('luce', 'cono', 0xffd368, [x, 0.4, 40.9], [0.18, 0.55, 0.12]); } L.add('tinta', 'asta', 0x33312f, [51, 1.2, 40.8], [0.03, 3.4, 0.03], [0, 0, 1.57]); for (const x of [50.3, 51.7]) L.add('tinta', 'sfera', 0xa8622c, [x, 1.2, 40.8], [0.32, 0.2, 0.2]);
    ost(51, 35.6, 4, 1.4); L.add('tinta', 'box', 0x9c6b38, [51, 0.86, 35.6], [4, 0.12, 1.4]); for (const a of [-1.8, 1.8]) for (const b of [-0.5, 0.5]) L.add('tinta', 'box', LEGNO, [51 + a, 0.4, 35.6 + b], [0.16, 0.8, 0.16]);
    // fagiano, zuppiera, torta
    L.add('oro', 'cil', 0xd9dde2, [49.8, 0.95, 35.6], [0.42, 0.04, 0.3]); L.add('tinta', 'sfera', 0xa8622c, [49.8, 1.08, 35.6], [0.27, 0.16, 0.18]); for (const k of [-1, 1]) L.add('tinta', 'asta', 0xa8622c, [49.55, 1.13, 35.6 + k * 0.1], [0.04, 0.22, 0.04], [0, 0, 1]);
    L.add('tinta', 'vaso', 0xf3efe4, [51, 0.92, 35.6], [0.5, 0.34, 0.5]); L.add('tinta', 'disco', 0x7da843, [51, 1.24, 35.6], [0.17, 1, 0.17]); L.add('tinta', 'cil', 0xd8a04c, [52.2, 0.98, 35.6], [0.28, 0.12, 0.28]); L.add('tinta', 'disco', 0xc4622a, [52.2, 1.05, 35.6], [0.23, 1, 0.23]);
    for (let i = 0; i < 9; i++) { L.add('oro', 'sfera', 0xc8703a, [57.5, 2.6, 27.6 + i * 0.38], [0.05, 0.15 + i % 3 * 0.03, 0.15 + i % 3 * 0.03]); L.add('tinta', 'box', 0x33312f, [57.5, 2.86, 27.6 + i * 0.38], [0.03, 0.3, 0.03]); } for (const y of [1.4, 2]) { L.add('tinta', 'box', LEGNO, [45.8, y, 41.4], [2.6, 0.06, 0.5]); for (let i = 0; i < 6; i++) L.add('tinta', 'vaso', [0xb5653a, 0x2c55a0, 0xe6dcc0][i % 3], [44.9 + i * 0.38, y + 0.03, 41.4], [0.28, 0.34, 0.28]); } ost(45.8, 41.4, 2.6, 0.8); for (let i = 0; i < 3; i++) { A.sacco(L, 45 + i * 0.6, 0, 27); } ost(45.6, 27, 2, 0.8); A.lampadarioPovero(L, 47, 3, 31, 'ruota', 2); A.lampadarioPovero(L, 54.8, 3, 36.6, 'croce', 2); void l;
  },
  forno(L) {
    ost(62, 41, 4.4, 2); L.add('tinta', 'box', 0xb87a58, [62, 1.2, 41], [4.4, 2.4, 2]); L.add('tinta', 'sfera', 0xb87a58, [62, 2.4, 41], [2.1, 1.1, 0.95]); L.add('tinta', 'box', 0x1c1210, [62, 1.3, 39.98], [1.4, 0.8, 0.06]); L.add('luce', 'sfera', 0xff8a2c, [62, 1.15, 39.95], [0.55, 0.26, 0.05]); L.add('luce', 'sfera', 0xffd368, [62, 1.08, 39.92], [0.32, 0.15, 0.05]);
    ost(60, 28.6, 2.6, 0.9); for (const y of [0.9, 1.45, 2]) { L.add('tinta', 'box', 0x9c6b38, [60, y, 28.6], [2.6, 0.07, 0.8]); for (let i = 0; i < 6; i++) { const t = y < 1 ? [0xe2b566, 0.2] : y < 1.6 ? [0x7a4a22, 0.18] : [0xd8923a, 0.13]; L.add('tinta', 'sfera', t[0], [58.95 + i * 0.42, y + 0.12, 28.6], [t[1], 0.1, t[1] * 1.3]); } } for (const x of [58.7, 61.3]) L.add('tinta', 'box', LEGNO, [x, 1.1, 28.6], [0.1, 2.2, 0.8]);
    ost(64.6, 35, 1.2, 2.4); L.add('tinta', 'box', 0xb98a52, [64.6, 0.85, 35], [1.2, 0.1, 2.4]); for (const z of [34, 36]) L.add('tinta', 'box', LEGNO, [64.6, 0.4, z], [1, 0.8, 0.12]); for (let i = 0; i < 4; i++) L.add('tinta', 'sfera', 0xf1e3c4, [64.5, 0.96, 34.2 + i * 0.5], [0.18, 0.1, 0.2]); A.sacco(L, 58.8, 0, 38); A.sacco(L, 59.2, 0, 38.7); ost(59, 38.3, 0.9, 1.3); A.lampadarioPovero(L, 62, 3, 35.4, 'croce', 2);
  },
  dispensa(L) { for (let i = 0; i < 4; i++) A.botte(L, 73.2, 0, 34.6 + i * 1.3, 0.55); for (let i = 0; i < 4; i++) A.botte(L, 67.2 + i * 1.3, 0, 41.2, 0.5); ost(70, 26.8, 4.4, 0.9); for (const y of [0.8, 1.5, 2.2]) { L.add('tinta', 'box', 0x7d5128, [70, y, 26.75], [4.4, 0.07, 0.7]); for (let i = 0; i < 9; i++) y < 1 ? L.add('tinta', 'asta', 0xfff3d8, [68.2 + i * 0.44, y + 0.2, 26.8], [0.045, 0.34, 0.045]) : L.add('tinta', 'vaso', [0x2f4f2c, 0x5a1a20, 0xb5653a][i % 3], [68.2 + i * 0.44, y + 0.04, 26.8], [0.28, 0.42, 0.28]); } A.lampadarioPovero(L, 70, 2.9, 34.4, 'lanterna', 1.6); A.lampadarioPovero(L, 70, 2.75, 28.6, 'olio', 1.75); for (let i = 0; i < 3; i++) L.add('tinta', 'sfera', 0xb5653a, [67 + i * 0.6, 3.8, 38], [0.12, 0.34, 0.12]); },
  corridoio(L, r) { for (const x of [49, 59, 69]) A.lampadario(L, x, 3.7, -29, 0.9, 1.2); for (const [x, n] of [[46.2, 0], [54, 4], [64, 6], [72, 1]]) A.quadro(L, r, 'n', x, 0, 1.5, 1.4, 1.8, n); for (const x of [56, 62]) A.busto(L, x, 0, -26.7, Math.PI); },
  blu: (L, r) => stanzaOspite(L, r, 0x2b4c9c, 4), verde: (L, r) => stanzaOspite(L, r, 0x2f6a4c, 6), rossa: (L, r) => stanzaOspite(L, r, 0xa32433, 5),
  pA(L) { for (const z of [-21, -29]) torcia(L, -8.7, 4.7, z, 1); L.add('tinta', 'box', LEGNO, [-6.9, 3.3, -25], [0.5, 0.6, 1.2]); ost(-6.8, -25, 0.5, 1.2); },
  pB(L) { for (const z of [21, 29]) torcia(L, -10.7, 4.7, z, 1); },
  pC(L) { for (const z of [-23, -30]) torcia(L, 38.3, z < -25 ? 4.7 : 2, z, 1); for (let i = 0; i < 2; i++) A.botte(L, 38.8, 0, -20.8 - i, 0.4); },
  pD(L) { for (const x of [31, 41]) torcia(L, x, x < 35 ? 4.6 : 1.9, 34.3, 0); },
  pF(L) { torcia(L, -25.7, 4.7, 44.5, 1); torcia(L, -25.7, 2, 57, 1); for (let i = 0; i < 3; i++) A.sacco(L, -22.5, 0, 57.5 + i * 0.7); ost(-22.5, 58.2, 0.6, 2.2); },
  pE(L, r) { const y = r.y; A.lampadarioPovero(L, -12.6, y + 2.55, -23.2, 'lanterna', 1.05); A.tavolo(L, -13, y, -21.2, 2, 0.8, 0, 0x4c7560); L.add('tinta', 'box', 0xf6eed8, [-13.3, y + 0.86, -21.2], [0.36, 0.02, 0.26]); L.add('tinta', 'cil', 0x1c1a1a, [-13.3, y + 0.875, -21.15], [0.04, 0.012, 0.04]); ost(-11, -29.2, 1.4, 0.9); L.qui(-11, y, -29.2, 0, () => { L.add('tinta', 'box', 0x6b3a1e, [0, 0.3, 0], [1.2, 0.6, 0.7]); L.add('tinta', 'cil', 0x6b3a1e, [0, 0.62, 0], [0.35, 1.2, 0.35], [0, 0, 1.57]); for (const a of [-0.5, 0, 0.5]) L.add('oro', 'box', OROC, [a, 0.45, 0], [0.08, 0.95, 0.74]); }); A.quadro(L, r, 'e', 0, -25, y + 1, 1.5, 1.9, 0); A.sedia(L, -14.8, y, -28.8, 0.6, 0x23408f); A.torciera(L, -10.8, y, -20.8); }
};
function torcia(L, x, y, z, k) { L.add('tinta', 'asta', LEGNO, [x, y, z], [0.04, 0.5, 0.04], k ? [0, 0, -0.4] : [0.4, 0, 0]); L.add('luce', 'cono', 0xff9a3c, [x + (k ? 0.1 : 0), y + 0.4, z + (k ? 0 : 0.1)], [0.1, 0.32, 0.1]); L.add('luce', 'cono', 0xffe08a, [x + (k ? 0.1 : 0), y + 0.35, z + (k ? 0 : 0.1)], [0.055, 0.2, 0.055]); }
function stanzaOspite(L, r, col, n) { const x = r.x0, y = r.y; A.letto(L, x + 2, y, -40.4, 0, col, OROC, 2, 2.4); A.tavolo(L, x + 8, y, -40.6, 1.4, 0.8, 0, 0x7b2f23); A.vaso(L, x + 8, y + 0.83, -40.6, 0.7, 0xf3efe4, [0xd43d51, 0xf3c53c, 0xf7efe0][n - 4]); A.sedia(L, x + 8, y, -39.6, Math.PI, col); A.camino(L, r, 'e', 0, -36); A.lampadario(L, x + 5, y + 3.5, -37, 1, 1.4); A.quadro(L, r, 'o', 0, -35, y + 1.6, 1.6, 1.8, n); L.quad('tappeto', [x + 3.6, y + 0.02, -35], [x + 6.6, y + 0.02, -35], [x + 6.6, y + 0.02, -38.6], [x + 3.6, y + 0.02, -38.6]); }

// ---- Esterni ----
const davantiGalleria = p => p[0] < -25 && p[0] > -27 && Math.abs(p[2]) < 41; // qui dietro ci sono le finestre vere: niente colonne che coprono la vista
function esterni(LC, LG) {
  let L;
  for (const id in STANZE) {
    const r = STANZE[id]; if (!r.fuori || r.borgo || r.balcone) continue; L = chiaveGruppo(id) === 'corti' ? LC : LG;
    pavimento(L, r);
    for (const e of 'nsoe') {
      const tipo = r.bordi[e], l = lato(r, e);
      if (tipo === 'mattoni' && L.reggia) REGGIA.parete(L, r, e, l);
      else if (tipo === 'pietra' && L.giardino) GIARDINO.parete(L, r, e, l);
      else if (tipo === 'mattoni' || tipo === 'pietra') {
        parete(L, r, e); const X = !!l.dx, m = l.len / 2, D = (w, h, d) => (X ? [w, h, d] : [d, h, w]);
        const varco = porteSulLato(r, e).find(p => p.aperto);
        if (varco) { // la facciata si interrompe dove le due corti si aprono l'una sull'altra
          const lato1 = (l.len - varco.w) / 2; for (const c of [lato1 / 2, l.len - lato1 / 2]) { L.add('tinta', 'box', 0xf4ead0, pt(l, c, 14.9, 0.2), D(lato1, 0.5, 0.7)); L.add('tinta', 'box', 0xf4ead0, pt(l, c, 10.6, 0.1), D(lato1, 0.3, 0.4)); const a = c - lato1 / 2, b = c + lato1 / 2, primo = c < l.len / 2; L.quad('tinta', pt(l, a, 15.1, 0.2), pt(l, b, 15.1, 0.2), pt(l, b - (primo ? 3 : 0), 19, -3), pt(l, a + (primo ? 0 : 3), 19, -3), undefined, 0x56677c); }
          continue;
        }
        L.add('tinta', 'box', 0xf4ead0, pt(l, m, 14.9, 0.2), D(l.len, 0.5, 0.7)); L.add('tinta', 'box', 0xf4ead0, pt(l, m, 10.6, 0.1), D(l.len, 0.3, 0.4));
        if (tipo === 'mattoni') { const s0 = id === 'corte' && e === 's' ? 3 : 0, s1 = id === 'corte' && e === 'n' ? 3 : 0; L.quad('tinta', pt(l, 0, 15.1, 0.2), pt(l, l.len, 15.1, 0.2), pt(l, l.len - s1, 19, -3), pt(l, s0, 19, -3), undefined, 0x56677c); L.add('oro', 'box', OROC, pt(l, (s0 + l.len - s1) / 2, 19.05, -3), D(l.len - s0 - s1, 0.3, 0.3)); for (let u = 4; u < l.len - 2; u += 8) { L.add('tinta', 'box', 0xf4ead0, pt(l, u, 16.5, -0.6), D(1.6, 2, 1)); L.add('tinta', 'box', 0x3a4c62, pt(l, u, 16.5, -0.08), D(0.9, 1.3, 0.05)); L.add('oro', 'palla', OROC, pt(l, u, 17.7, -0.4), [0.3, 0.3, 0.3]); } }
        else { for (let u = 1; u < l.len; u += 1) L.add('tinta', 'asta', 0xf4ead0, pt(l, u, 15.7, 0.1), [0.14, 1.1, 0.14]); L.add('tinta', 'box', 0xf4ead0, pt(l, m, 16.3, 0.1), D(l.len, 0.2, 0.4)); for (let u = 4; u < l.len; u += 8) L.add('tinta', 'vaso', 0xf4ead0, pt(l, u, 16.4, 0.1), [0.9, 1.7, 0.9]); for (let u = 6; u < l.len; u += 12) for (const k of [-1.2, 1.2]) { const p = pt(l, u + k, 7.6, 0.35); if (!davantiGalleria(p)) L.add('tinta', 'cil', 0xf4ead0, p, [0.3, 5.6, 0.3]); } }
      } else if (tipo === 'siepe') {
        const X = !!l.dx; L.add('foglie', 'box', 0, pt(l, l.len / 2, 2.4, -0.6), X ? [l.len, 4.8, 1.4] : [1.4, 4.8, l.len]);
        for (let u = 2; u < l.len; u += 4) { const p = pt(l, u, rnd(6.5, 9), rnd(-6, -3)); L.add('foglieTinte', 'sfera', [0xffffff, 0xdfe8c0, 0xb8d0a8][u % 3], p, [rnd(2.4, 3.4), rnd(3, 4.4), rnd(2.4, 3.4)]); }
      } else if (tipo === 'balaustra') {
        for (let u = 0.25; u < l.len; u += 0.5) { const p = pt(l, u, 0, 0.1), y = altezza(r, p[0], p[2]); L.add('tinta', 'vaso', 0xf4ead0, [p[0], y, p[2]], [0.3, 0.85, 0.3]); L.add('tinta', 'box', 0xf4ead0, [p[0], y + 0.92, p[2]], [l.dx ? 0.54 : 0.36, 0.16, l.dx ? 0.36 : 0.54]); if (y > 0.05 && l.dx) L.add('tinta', 'box', 0xe0d2ac, [p[0], y / 2, l.oz], [0.52, y, 0.3]); }
      } else if (tipo === 'cancello' && id === 'onore') {
        if (L.reggia) { CORTI.tutto(L); CANCELLO.base(L); continue; } CANCELLO.semplice(L); CORTI.semplice(L); // cancello.js
      }
    }
  }
  // corti
  L = LC;
  piano(L, 'corteMarmo', -4, 11.6, -16, 16, 0.6, 4); BALCONE.ostacoli();
  for (const m of [-1, 1]) { for (const k of [-2.2, 2.2]) { ost(45, m * 21 + k, 0.8, 1.6); if (!L.reggia) for (const j of [-0.42, 0.42]) L.add('tinta', 'cil', 0x94473b, [45, 2.4, m * 21 + k + j], [0.27, 4.8, 0.27]); } if (!L.reggia) L.add('tinta', 'box', 0xf4ead0, [44.7, 5.1, m * 21], [1.5, 0.4, 6.2]); }
  if (!L.reggia) { 
  L.add('oro', 'cil', OROC, [-3.8, 12.6, 0], [1.2, 0.2, 1.2], [0, 0, 1.57]); L.add('tinta', 'cil', 0xfaf6ea, [-3.68, 12.6, 0], [0.95, 0.12, 0.95], [0, 0, 1.57]); L.add('tinta', 'box', NERO, [-3.58, 12.85, 0], [0.04, 0.6, 0.08]); L.add('tinta', 'box', NERO, [-3.58, 12.6, 0.2], [0.04, 0.08, 0.45]); }
  for (let i = 0; i < 6; i++) for (const m of [-1, 1]) A.busto(L, [3, 9.5, 16, 29.2, 33, 38.5][i], i < 2 ? 0.6 : 0, m * 15.3, m > 0 ? Math.PI : 0, 0xddd2ba);
  A.botte(L, 34, 0, 10, 0.01); ost(34, 10, 2, 2); L.add('tinta', 'vasca', 0xcfc2a2, [34, 0, 10], [1, 0.9, 1]); L.add('acqua', 'disco', 0, [34, 0.6, 10], [0.92, 1, 0.92]); for (const k of [-1, 1]) L.add('tinta', 'box', LEGNO, [34 + k * 0.95, 1.4, 10], [0.14, 2.8, 0.14]); L.add('tinta', 'asta', LEGNO, [34, 2.5, 10], [0.09, 2, 0.09], [0, 0, 1.57]); L.add('tinta', 'asta', 0xc9b284, [34, 1.8, 10], [0.02, 1.4, 0.02]); L.add('tinta', 'tronco', 0x8a5a2e, [34, 1.05, 10], [0.2, 0.32, 0.2], [Math.PI, 0, 0]);
  ost(38, -14.4, 3.4, 1.6); for (let r = 0; r < 5; r++) for (let i = 0; i < 9 - r; i++) L.add('tinta', 'asta', [0x8a5a2e, 0x6b4323, 0x9c6b38][(i + r) % 3], [36.6 + i * 0.36 + r * 0.18, 0.17 + r * 0.3, -14.6], [0.17, 1.5, 0.17], [1.57, 0, 0]);
  /* la carrozza a due cavalli della corte e' quella vera che viaggia: viaggio.js */ A.tiro(L, 84, 0, 16, -Math.PI / 2, 4, [[0, 0x3b2618]]);
  for (const z of [-18, 18]) for (let i = 0; i < 3; i++) albero(L, 77 + i * 5.5, z + Math.sign(z) * 4); for (const z of [-20, 20]) A.statua(L, 49, 0, z, z > 0 ? Math.PI : 0, MARMO, 1.6, 2);
  PIAZZA.disegna(L); // armi.js
  // giardini
  L = LG;
  for (const [z, w, y] of [[-48.54, 11.6, 0], [-25.46, 11.6, 0], [-5.67, 6.35, 3], [5.67, 6.35, 3], [25.46, 11.6, 0], [48.54, 11.6, 0]]) { ost(-26.57, z, 1.15, w); if (!L.giardino) L.add('tinta', 'box', 0xe5dac2, [-26.57, y + 0.2, z], [1.15, 0.4, w]); } // gli zoccoli degli avancorpi
  const tasso = (x, z, h = 2.6) => { ost(x, z, 1, 1); L.add('foglie', 'cono', 0, [x, h / 2, z], [0.75, h, 0.75]); L.add('foglie', 'palla', 0, [x, h + 0.1, z], [0.28, 0.28, 0.28]); };
  for (const m of [-1, 1]) {
    for (const x of [-74, -52]) { const z0 = m * 25, a = x, w = 8, d = 9; piano(L, 'parterre', a - w, a + w, z0 - d, z0 + d, 0.03); for (const k of [-1, 1]) { L.add('foglie', 'box', 0, [a, 0.25, z0 + k * d], [w * 2, 0.5, 0.5]); L.add('foglie', 'box', 0, [a + k * w, 0.25, z0], [0.5, 0.5, d * 2]); for (const j of [-1, 1]) tasso(a + k * w, z0 + j * d); } ost(a, z0, w * 2, d * 2); A.statua(L, a, 0, z0, 0, MARMO, 1.3, 1.2); }
    for (let i = 0; i < 9; i++) { const x = -76 - i * 3.6 - 1; i % 2 ? tasso(x, m * 9, 3) : A.statua(L, x, 0, m * 9, m > 0 ? Math.PI : 0, MARMO, 1.15, 1.3); }
    // boschetti
    const bx = -106, bz = m * 38; for (const [x, z, w, d] of [[-100, m * 28, 30, 1.4], [-86, m * 40, 1.4, 22], [-100, m * 51, 30, 1.4]]) { L.add('foglie', 'box', 0, [x, 2, z], [w, 4, d]); ost(x, z, w, d); } for (let i = 0; i < 16; i++) albero(L, bx + (i % 4) * 5.6, bz - 7 + Math.floor(i / 4) * 5, 1.15); A.vaso(L, -92, 0, bz, 3, 0xf4ead0, 0xd43d51); ost(-92, bz, 1.2, 1.2);
    for (let i = 0; i < 5; i++) tasso(-29, m * (17 + i * 9), 2.4); for (const x of [-42, -45]) A.vaso(L, x, 0, m * 13.4, 2.2, 0xf4ead0, 0xe86a8a);
  }
  piano(L, 'prato', -108, -76, -6.5, 6.5, 0.03, 4); piano(L, 'prato', -40, -28.5, -60, -13, 0.03, 4); piano(L, 'prato', -40, -28.5, 13, 56, 0.03, 4); piano(L, 'ghiaia', -36, -32, -60, -13, 0.05, 3); piano(L, 'ghiaia', -36, -32, 13, 60, 0.05, 3);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) A.arancio(L, -76 + i * 5, 0, 45 + j * 5); for (let i = 0; i < 60; i++) L.add('tinta', 'palla', [0xffffff, 0xf7efe0, 0xf3c53c, 0xd43d51, 0x8a4bb0][i % 5], [-52 + rnd(-3, 3), 0.4 + rnd(0.2), -46 + rnd(-1.4, 1.4)], [0.13, 0.13, 0.13]); L.add('foglie', 'box', 0, [-52, 0.2, -46], [6.6, 0.4, 3.2]); ost(-52, -46, 6.6, 3.2);
  // Latona
  const lx = -60; ostTondo(lx, 0, 8.25, 8.25, 24); L.add('tinta', 'vasca', 0xe5dac2, [lx, 0, 0], [8, 0.7, 8]); L.add('acqua', 'disco', 0, [lx, 0.5, 0], [7.5, 1, 7.5]);
  [[5.2, 0.9], [3.8, 1.6], [2.5, 2.3]].forEach(([q, h], i) => { const marmo = [0xb98a7a, 0xd8c3ae, 0xb98a7a][i]; if (L.giardino) AIUOLE.gradone(L, lx, h, q, marmo); else { L.add('tinta', 'cil', marmo, [lx, h - 0.4, 0], [q, 0.9, q]); L.add('acqua', 'disco', 0, [lx, h + 0.06, 0], [q - 0.1, 1, q - 0.1]); } const n = 14 - i * 3; for (let k = 0; k < n; k++) { const a = k / n * 6.283, X = lx + Math.cos(a) * (q - 0.45), Z = Math.sin(a) * (q - 0.45); if (L.giardino) { FONTANE.rana(L, X, h - 0.03, Z, Math.PI / 2 - a + 0.5 * Math.sin(k * 2.4 + i), 1.45 + 0.2 * Math.sin(k * 1.7)); continue; } L.add('oro', 'sfera', OROC, [X, h + 0.25, Z], [0.32, 0.24, 0.28]); L.add('oro', 'palla', OROC, [X + Math.cos(a) * 0.24, h + 0.4, Z + Math.sin(a) * 0.24], [0.17, 0.13, 0.15]); } });
  A.statua(L, lx, 2.6, 0, -Math.PI / 2, MARMO, 1.5, 0.5, 'tinta'); for (const k of [-1, 1]) A.statua(L, lx + 0.7, 2.6, k * 0.9, -Math.PI / 2, MARMO, 0.75, 0.3, 'tinta');
  // Apollo
  const ax = -117; ostTondo(ax, 0, 8.66, 10.31, 28); L.add('tinta', 'vasca', 0xe5dac2, [ax, 0, 0], [8.4, 0.6, 10]); L.add('acqua', 'disco', 0, [ax, 0.45, 0], [7.9, 1, 9.4]);
  L.qui(ax - 1, 0.1, 0, Math.PI / 2, () => { const o = OROC; L.add('oro', 'tronco', o, [0, 0.9, -0.6], [1.1, 1.2, 1]); L.add('oro', 'sfera', o, [0, 1.5, -1.2], [1, 0.8, 0.3]); L.add('oro', 'toro', o, [1.15, 0.8, -0.7], [0.75, 1.6, 0.75], [0, 0, 1.57]); L.add('oro', 'toro', o, [-1.15, 0.8, -0.7], [0.75, 1.6, 0.75], [0, 0, 1.57]); });
  A.statua(L, ax - 1.4, 1.5, 0, Math.PI / 2, OROC, 1.35, 0, 'fontana'); { const T = new L.constructor(); T.base.copy(L.base); for (const [k, x] of [[-2.6, 1.6], [-0.95, 2.6], [0.95, 2.6], [2.6, 1.6]]) A.cavallo(T, ax + x, -0.45, k, Math.PI / 2 - k * 0.14, OROC, OROC, false); const b = L._b('oro'), t = T._b('tinta'), n0 = b.p.length / 3; for (const q of 'pnuc') for (const v of t[q]) b[q].push(v); if (b.ix) for (const i of t.ix) b.ix.push(n0 + i); }
  for (const [x, z] of [[-6, 4], [-6, -4], [5.5, 5], [5.5, -5]]) if (L.giardino) FONTANE.delfino(L, ax + x, 0.45, z, z > 0 ? Math.PI : 0); else L.add('oro', 'sfera', OROC, [ax + x, 0.6, z], [0.7, 0.45, 0.4]);
  // Gran Canale e orizzonte
  piano(L, 'prato', -620, -130.2, -300, 300, -0.12, 9); piano(L, 'acqua', -620, -140, -13, 13, 0, 9); piano(L, 'acqua', -330, -300, -110, 110, 0.01, 9); for (const m of [-1, 1]) { L.add('tinta', 'box', 0xe5dac2, [-380, 0.05, m * 13.3], [480, 0.3, 0.6]); for (let i = 0; i < 46; i++) albero(L, -142 - i * 7, m * rnd(27, 46), rnd(1.3, 2.1), true); }
  piano(L, 'prato', -130, 200, 62.5, 300, -0.12, 9); piano(L, 'prato', -130, 200, -300, -62.5, -0.12, 9);
  L.add('tinta', 'box', 0x6b3a1e, [-160, 0.4, 3], [5, 0.7, 1.5]); L.add('oro', 'box', OROC, [-160, 0.8, 3], [5.1, 0.1, 1.6]); L.add('tinta', 'asta', LEGNO, [-160, 3, 3], [0.08, 5, 0.08]); L.add('tinta', 'box', 0xf7f2e6, [-160, 3.4, 3], [2.6, 2.6, 0.05]);
}
function albero(L, x, z, s = 1, lontano) { if (!lontano) ost(x, z, 0.8, 0.8); L.add('tinta', 'asta', 0x5b4128, [x, 1.6 * s, z], [0.17 * s, 3.2 * s, 0.17 * s]); L.add('foglieTinte', lontano ? 'palla' : 'sfera', [0xffffff, 0xe6ecc4, 0xbfd6b0][Math.floor(rnd(3))], [x, 4.6 * s, z], [1.9 * s, 2.3 * s, 1.9 * s]); }

// ---- Porte ----
function costruisciPorta(p) {
  const G = new THREE.Group(), L = new Lotto(), X = p.asse === 'x';
  const pub = p.seg ? (STANZE[p.a].segreta ? STANZE[p.b] : STANZE[p.a]) : STANZE[p.a], y = altezza(STANZE[p.a].fuori ? STANZE[p.b] : STANZE[p.a], p.x, p.z);
  p.y = y; p.gruppo = G; p.ante = [];
  if (p.aperto) return G; if (p.balcone) return BALCONE.costruisci(p, G);
  G.position.set(p.x, y, p.z); G.rotation.y = X ? Math.PI / 2 : 0;           // nel gruppo: larghezza lungo x
  const serv = [p.a, p.b].some(i => STANZE[i].fuori || ['intonaco', 'pietra'].includes(STANZE[i].muro));
  if (p.seg) {
    const e = 'nsoe'.split('').find(q => porteSulLato(pub, q).includes(p)), I = infoParete(pub, e), zc = pub.fuori ? -(X ? I.l.nx : I.l.nz) * 0.15 : 0; // all'aperto la cornice arretra, o svela il segreto
    for (const k of [-1, 1]) L.add('tinta', 'box', pub.fuori ? 0x3d3024 : 0x8b7657, [k * (p.w / 2 + 0.012), p.h / 2, zc], [0.028, p.h, 0.28]); L.add('tinta', 'box', pub.fuori ? 0x3d3024 : 0x8b7657, [0, p.h + 0.012, zc], [p.w, 0.028, 0.28]);
    const u = suLato(I.l, p.x, p.z), v = q => (q - I.yb) / (I.yt - I.yb);
    const verso = I.l.nx + I.l.nz, anta = new THREE.Group(), A2 = new Lotto();
    // il pannello copia esattamente la porzione di parete che nasconde
    const copre = !pub.fuori && !p.specchio ? 0.012 : 0, h = p.h - 0.004 + copre * 1.4, w = p.w - 0.006 + copre * 2, m = p.specchio ? 'specchio' : I.mat, uv = [(u - w / 2) / I.passo, v(y), (u + w / 2) / I.passo, v(y + h)];
    A2.quad(m, [0, 0, 0.03], [w, 0, 0.03], [w, h, 0.03], [0, h, 0.03], uv); A2.quad('assi', [w, 0, -0.04], [0, 0, -0.04], [0, h, -0.04], [w, h, -0.04]); A2.add('tinta', 'box', 0x4a331e, [w / 2, h / 2, -0.005], [w, h, 0.05]);
    if (p.specchio) { for (const k of [0.03, w / 3, 2 * w / 3, w - 0.03]) A2.add('oro', 'box', OROC, [k, h / 2, 0.04], [k < 0.1 || k > w - 0.1 ? 0.1 : 0.035, h, 0.035]); for (let q = 0; q <= h; q += h / 4) A2.add('oro', 'box', OROC, [w / 2, q, 0.04], [w, 0.035, 0.035]); }
    anta.add(A2.gruppo());
    // orientamento: la faccia dipinta guarda la stanza pubblica
    const guscio = new THREE.Group(), n = X ? I.l.nx : I.l.nz; guscio.rotation.y = n > 0 ? 0 : Math.PI; const dist = I.d + (pub.fuori ? -0.025 : copre ? -0.027 : -0.03);
    anta.position.set(-w / 2, 0, dist); guscio.add(anta); G.add(guscio); p.ante.push({ o: anta, s: 1 }); void verso;
  } else {
    const gal = p.a === 'galleria' && p.b === 'terrazza', oroC = serv && !gal ? 0xe5dac2 : OROC, m = serv && !gal ? 'tinta' : 'oro';
    for (const k of [-1, 1]) L.add(m, 'box', oroC, [k * (p.w / 2 + 0.07), p.h / 2, 0], [0.18, p.h, 0.56]); L.add(m, 'box', oroC, [0, p.h + 0.09, 0], [p.w + 0.32, 0.2, 0.56]);
    if (!serv) for (const k of [-1, 1]) { L.add('oro', 'sfera', OROC, [0, p.h + 0.42, k * 0.22], [0.32, 0.26, 0.08]); for (const j of [-1, 1]) L.add('oro', 'sfera', OROC, [j * 0.5, p.h + 0.3, k * 0.22], [0.34, 0.1, 0.06]); }
    const w = p.w / 2, tex = gal ? 'finestra' : serv ? 'portaLegno' : 'porta';
    for (const k of [-1, 1]) { const B = new Lotto(); if (!gal) { B.quad(tex, [0, 0, 0.035], [w, 0, 0.035], [w, p.h, 0.035], [0, p.h, 0.035]); B.quad(tex, [w, 0, -0.035], [0, 0, -0.035], [0, p.h, -0.035], [w, p.h, -0.035]); B.add('tinta', 'box', serv ? LEGNO : 0xefe8d8, [w / 2, p.h / 2, 0], [w, p.h, 0.06]); } else vetrata(B, { ox: 0, oz: 0, dx: 1, dz: 0, nx: 0, nz: 1 }, w / 2, 0, w, p.h, 0, 0xcfa758); for (const j of [-1, 1]) B.add('oro', 'palla', OROC, [w - 0.1, 1.05, j * 0.07], [0.05, 0.05, 0.05]); const anta = B.gruppo(), g = new THREE.Group(); g.add(anta); if (k > 0) { g.position.x = p.w / 2; anta.rotation.y = Math.PI; } else g.position.x = -p.w / 2; G.add(g); p.ante.push({ o: g, s: k > 0 ? -1 : 1 }); }
    if (gal) { const F = new Lotto(); F.quad('tinta', [w, 0, 0.03], [-w, 0, 0.03], [-w, p.h, 0.03], [w, p.h, 0.03], undefined, 0x2a2622); p.fondo = F.gruppo(); G.add(p.fondo); } // da fuori, a porta chiusa, vetri scuri
  }
  const telaio = L.gruppo(); G.add(telaio); if (!p.seg && ![p.a, p.b].some(i => STANZE[i].fuori || ['intonaco', 'pietra'].includes(STANZE[i].muro))) p.telaio = telaio;
  return G;
}
function muoviPorta(p, a) { p.apertura = a; if (p.fondo) p.fondo.visible = a === 0; const t = a * a * (3 - 2 * a); for (const q of p.ante) q.o.rotation.y = q.s * t * 1.75 * (p.seg || p.balcone ? 1 : p.verso || 1); }

// ---- Persone ----
