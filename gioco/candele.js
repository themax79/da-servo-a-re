// CANDELE: la sera nella Galleria degli Specchi. Le fiamme si spengono e si riaccendono davvero durante i compiti delle candele,
// la luce viene da lampadari e torciere, e quello che e' lontano si disegna piu' semplice.
// Va caricato dopo bella.js, sale.js, fiamme.js e prima di arredi_galleria.js.
const CANDELE = {
  PUNTI: ['luce1', 'luce2', 'luce3', 'luce4'], TUTTE: 80, VICINO: 4.3,
  // quattro cerchi di luce che si allargano lungo la Galleria: dove (z) e quanto larghi (raggio)
  uni: { cZ: { value: new THREE.Vector4(0, 0, 0, 0) }, cR: { value: new THREE.Vector4(80, 80, 80, 80) }, uLuce: { value: 1 } }, luce: 1, dentro: 1, festa: 0, quante: 0,
  GLSL: 'uniform vec4 cZ, cR;\nfloat cerchio(float z) { vec4 d = cR - abs(vec4(z) - cZ); return max(max(d.x, d.y), max(d.z, d.w)); }\nfloat accesa(vec3 p) { return p.x < -26.0 || p.x > -16.0 || abs(p.z) > 30.0 || cerchio(p.z) > 0.0 ? 1.0 : 0.0; }\n',
  // una fiamma spenta finisce fuori dallo schermo
  spegnibile(m, quale = '') {
    m.onBeforeCompile = s => { s.uniforms.cZ = this.uni.cZ; s.uniforms.cR = this.uni.cR; s.vertexShader = this.GLSL + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n if (${quale}accesa((modelMatrix * vec4(transformed, 1.0)).xyz) < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`); };
    m.customProgramCacheKey = () => 'candele' + quale; return m;
  },
  // la luce delle candele su muri e pavimento: i lampadari piu' vicini e la torciera della propria parete
  LUME: `uniform vec4 cZ, cR; uniform float uNotte;
float cerchio(float z) { vec4 d = cR - abs(vec4(z) - cZ); return smoothstep(0.0, 1.6, max(max(d.x, d.y), max(d.z, d.w))); }
float lume(vec3 l, vec3 p, vec3 n) { vec3 d = l - p; float q = dot(d, d); return cerchio(l.z) * max(0.0, 0.75 * dot(n, d) * inversesqrt(q) + 0.25) / (q + 1.4); }
`,
  LUME_CORPO: `
 if (uNotte > 0.01) { vec3 nM = inverseTransformDirection(normal, viewMatrix); float z0 = clamp(floor(vMondo.z / 8.0 + 0.5) * 8.0, -24.0, 24.0), z1 = clamp(z0 + (vMondo.z > z0 ? 8.0 : -8.0), -24.0, 24.0), zt = clamp(floor((vMondo.z - 6.3) / 8.4 + 0.5) * 8.4 + 6.3, -27.3, 23.1);
  float f = 26.0 * (lume(vec3(-21.0, 7.6, z0), vMondo, nM) + lume(vec3(-21.0, 7.6, z1), vMondo, nM)) + 4.2 * lume(vec3(vMondo.x > -21.0 ? -17.05 : -24.4, 5.5, zt), vMondo, nM);
  reflectedLight.directDiffuse += vec3(1.0, 0.66, 0.36) * f * uNotte * BRDF_Lambert(material.diffuseColor); }
`,
  // quali candelabri sono accesi adesso: null = tutta la Galleria
  accesi() {
    const c = modo !== 'titolo' && !ballo && st && st.compito; if (!c) return null; const P = trovaCompito(c.id).passi, i = P.findIndex(p => p.t === 'usa' && p.punti.includes('luce1'));
    return i < 0 || c.passo > i ? null : c.passo === i ? c.usati : [];
  },
  passo(dt) {
    const A1 = this.accesi(), R = this.uni.cR.value, Z = this.uni.cZ.value, subito = this.prima === undefined || (A1 && !this.prima); this.prima = !!A1;
    this.festa = Math.max(0, this.festa - dt); if (A1) this.quante = A1.length; else { if (this.quante === 3) this.festa = 12; this.quante = 0; } // dopo l'ultimo candelabro resta sera ancora un po', per godersi la Galleria
    this.PUNTI.forEach((k, i) => { Z.setComponent(i, PUNTI[k].z); const r = R.getComponent(i), meta = !A1 ? this.TUTTE : A1.includes(k) ? this.VICINO : -1; R.setComponent(i, subito || meta < r ? meta : Math.min(meta, Math.max(0.5, r) + dt * (A1 ? 1.3 : 16))); });
    let n = 0; for (let z = -24; z <= 24; z += 8) if (Math.max(...[0, 1, 2, 3].map(i => R.getComponent(i) - Math.abs(z - Z.getComponent(i)))) > 0) n++;
    this.luce += (n / 7 - this.luce) * (subito ? 1 : Math.min(1, dt * 1.5)); this.uni.uLuce.value = this.luce;
    this.dentro += ((stanzaOra === STANZE.galleria ? 1 : 0) - this.dentro) * Math.min(1, dt * 2.5);
    const [e, l] = this.sera(buio * this.dentro * (GRAFICA.bella ? 1 : 1 - 0.6 * this.luce)); if (MAT.specchio && MAT.specchio.color) MAT.specchio.color.setHex(0xdfe8ea).multiplyScalar(1 - buio * (0.8 - 0.25 * this.luce)); luci.emi.intensity *= e; lampada.intensity *= l; // di sera comandano le candele
    if (BE.mat.voltaG) for (const k of ['voltaG', 'lunette']) BE.mat[k].emissiveIntensity = 1 - buio * (0.8 - 0.3 * this.luce);
  },
  sera(n) { return [1 - n * (0.72 - 0.17 * this.luce), 1 - n * (0.82 - 0.17 * this.luce)]; },

  // ---- da lontano: ogni lampadario e ogni torciera ha una copia piu' semplice ----
  stazioni: null, leggero: false, SOGLIA: 6,
  metti(L, z, f) { if (!this.stazioni) return f(L); // f costruisce l'oggetto in un lotto: una volta intero, una volta semplice
    const k = Math.round(z / 8), S1 = this.stazioni[k] = this.stazioni[k] || { a: z, b: z, vicino: new LottoFine(), lontano: new LottoFine() }; S1.a = Math.min(S1.a, z); S1.b = Math.max(S1.b, z);
    for (const q of [S1.vicino, S1.lontano]) { q.q = L.q; q.base.copy(L.base); }
    f(S1.vicino); this.semplice(S1.lontano, () => f(S1.lontano));
  },
  semplice(Q, f) { // un cristallo su tre, piu' grande; meta' delle facce per tubi e torniti
    const M = LAMPADARI, gemma = M.gemma, tornio = CIBI.tornio, tubo = tuboL; let n = 0; this.leggero = true;
    M.gemma = (L, t, p, s, r) => { if (n++ % 3 === 0) gemma.call(M, L, t === 'mandorla' || t === 'pera' ? 'goccia' : t, p, s.map((x, i) => x * (i === 1 ? 1.35 : 1.75)), r); };
    CIBI.tornio = (L, mat, P, nu, ...o) => tornio.call(CIBI, L, mat, P.length > 6 ? P.filter((_, i) => i % 2 === 0 || i === P.length - 1) : P, Math.max(4, Math.round(nu * 0.5)), ...o);
    tuboL = (L, mat, P, r, col, a = 10, b = 6) => tubo(L, mat, P, r, col, Math.max(3, Math.round(a * 0.55)), Math.max(3, Math.round(b * 0.5)));
    try { f(); } finally { M.gemma = gemma; CIBI.tornio = tornio; tuboL = tubo; this.leggero = false; }
  },
  monta(L, B) { // le stazioni entrano nella Galleria; fiamme e aloni si contano una volta sola
    BE.stazioni = []; for (const S1 of Object.values(this.stazioni)) { L.fiamme.push(...S1.vicino.fiamme); L.lumi.push(...S1.vicino.lumi); L.busti.push(...S1.vicino.busti); const v = S1.vicino.gruppo('b_'), l = S1.lontano.gruppo('b_'); l.visible = false; for (const o of l.children) if (o.isMesh && o.material === MAT.b_oro && o.geometry.index && o.geometry.index.count > 60000) o.geometry = sfoltisci(o.geometry, 0.018, () => false, true); B.add(v, l); BE.stazioni.push({ a: S1.a, b: S1.b, v, l }); } this.stazioni = null;
  },
  // i busti lontani hanno meno triangoli; il salone accanto, quando gli volti le spalle, non si disegna
  busti() { const F = new Map(), R = BE.busti.filter(b => !b.userData.busto[2]).map(b => { const g = b.geometry; if (!F.has(g)) F.set(g, g.index ? sfoltisci(g, 0.034, () => false, true) : g); const m = new THREE.Mesh(F.get(g), b.material); m.matrixAutoUpdate = false; m.matrix.copy(b.matrix); m.userData.busto = b.userData.busto; m.userData.rada = true; b.parent.add(m); return m; }); BE.rade = DISSOLVI.busti([...BE.busti, ...R], [['fine', SALE.BUSTO], ['poca', 9], ['rada', 1e9]]); },
  occhio: new THREE.Vector3(), verso: new THREE.Vector3(),
  dietro() {
    if (!SALE.fatte.guerra && !SALE.fatte.pace) return; const p = camera.getWorldPosition(this.occhio), v = camera.getWorldDirection(this.verso);
    for (const id of ['guerra', 'pace']) { const s = SALE.fatte[id]; if (!s) continue; if (!s.grandi) { s.grandi = []; s.bella.traverse(m => { if (m.isMesh && m.geometry.index && m.geometry.index.count > 9000 && !m.userData.busto) s.grandi.push(m); }); }
      const r = STANZE[id]; let davanti = stanzaOra !== STANZE.galleria; for (const x of [r.x0 - 1, r.x1 + 1]) for (const z of [r.z0, r.z1]) for (const y of [r.y, r.y + r.h + 4]) if ((x - p.x) * v.x + (y - p.y) * v.y + (z - p.z) * v.z > -0.3) davanti = true; for (const m of s.grandi) m.visible = davanti; }
  },
  distanza() { if (!BE.rade) this.busti(); DISSOLVI.guarda(BE.rade); for (const s of BE.stazioni) { const d = Math.max(s.a - G.z, G.z - s.b), vicino = d * DISSOLVI.cala < this.SOGLIA + (s.q && s.q.ora === 'v' ? 0.6 : 0); DISSOLVI.scegli(s.q || (s.q = { v: { v: [s.v], l: [s.l] } }), vicino ? 'v' : 'l'); } }
};
