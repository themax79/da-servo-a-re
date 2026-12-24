// GRAFICA BELLA: materiali con rilievo e riflessi, ombre gia' calcolate, raggi di sole e luce di candela.
// Qui la Galleria degli Specchi; le altre stanze sono in sale.js. La scelta Leggera/Bella vale per il dispositivo, non per il giocatore.
const GRAFICA = { bella: true, fatta: false };
try { GRAFICA.bella = localStorage.getItem('da-servo-a-re-grafica') !== 'leggera'; } catch (e) { /* resta Bella */ }
const BE = { mat: {}, uni: { notte: { value: 0 }, giorno: { value: null }, sera: { value: null } }, probe: [-21, 5.7, 4.2] };

// ---- rilievo: dalle superfici dipinte ricava dove c'e' oro (metallo in rilievo) e dove c'e' una fuga ----
function rilievo(sorgente, o) {
  const w = o.w, h = o.h, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(sorgente, 0, 0, w, h); const D = g.getImageData(0, 0, w, h).data, n = w * h, A = new Float32Array(n), M = new Float32Array(n), nn = g.createImageData(w, h), om = g.createImageData(w, h);
  for (let i = 0; i < n; i++) { const r = D[i * 4], v = D[i * 4 + 1], b = D[i * 4 + 2], mx = Math.max(r, v, b), sat = mx ? (mx - Math.min(r, v, b)) / mx : 0, tono = r > b ? (v - b) / Math.max(1, r - b) : 0; M[i] = o.oro && r >= v && v > b ? liscia(0.36, 0.5, sat) * liscia(0.42, 0.52, tono) * liscia(0.9, 0.8, tono) : 0; A[i] = M[i] * (o.oro || 0) * (0.55 + 0.45 * mx / 255) + (r + v + b) / 765 * (o.luce || 0); }
  const at = (x, y) => A[((y + h) % h) * w + (x + w) % w]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, dx = (at(x - 1, y) - at(x + 1, y)) * o.forza, dy = (at(x, y + 1) - at(x, y - 1)) * o.forza, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), k = i / 4, lum = (D[i] + D[i + 1] + D[i + 2]) / 765; nn.data[i] = (dx * l * 0.5 + 0.5) * 255; nn.data[i + 1] = (dy * l * 0.5 + 0.5) * 255; nn.data[i + 2] = (l * 0.5 + 0.5) * 255; nn.data[i + 3] = 255; om.data[i] = 255; om.data[i + 1] = Math.max(0, Math.min(1, o.ruvido + (0.5 - lum) * (o.vario || 0) + M[k] * (o.ruvidoOro - o.ruvido))) * 255; om.data[i + 2] = M[k] * 255; om.data[i + 3] = 255; }
  const trama = d => { const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').putImageData(d, 0, 0); const t = new THREE.CanvasTexture(q); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }; return { normalMap: trama(nn), roughnessMap: trama(om) };
}
// Il riflesso segue le pareti vere della stanza: la fotografia a 360 gradi viene proiettata su una scatola grande come la Galleria.
const SCATOLA = 'uniform vec3 uMin, uMax, uPosto; varying vec3 vMondo; vec3 scatola(vec3 r) { vec3 a = (uMax - vMondo) / r, b = (uMin - vMondo) / r, m = max(a, b); return vMondo + r * min(min(m.x, m.y), m.z) - uPosto; }';
const SCATOLA_GALLERIA = { uMin: { value: V(-25.8, 3, -29.8) }, uMax: { value: V(-16.2, 11.6, 29.8) }, uPosto: { value: V(...BE.probe) } };
function materiaScatola(o, riflesso, uni) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...o }); m.userData.riflesso = riflesso;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = 'varying vec3 vMondo;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vMondo = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', SCATOLA + '\n' + THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = scatola(inverseTransformDirection( reflectVec, viewMatrix ));')); };
  m.customProgramCacheKey = () => 'scatola'; return m;
}
const materiaB = (nome, o, riflesso = 1) => (MAT['b_' + nome] = BE.mat[nome] = materiaScatola(o, riflesso, SCATOLA_GALLERIA));
function primitiveFini() {
  const n = g => g.toNonIndexed(), tornio = (p, k) => n(new THREE.LatheGeometry(new THREE.SplineCurve(p.map(q => new THREE.Vector2(q[0], q[1]))).getPoints(k), 16));
  PR.sferaF = n(new THREE.SphereGeometry(1, 12, 9)); PR.pallaF = n(new THREE.SphereGeometry(1, 8, 6)); PR.cilF = n(new THREE.CylinderGeometry(1, 1, 1, 20)); PR.astaF = n(new THREE.CylinderGeometry(1, 1, 1, 7)); PR.conoF = n(new THREE.ConeGeometry(1, 1, 12)); PR.troncoF = n(new THREE.CylinderGeometry(0.72, 1, 1, 20)); PR.toroF = n(new THREE.TorusGeometry(1, 0.06, 6, 24).rotateX(Math.PI / 2)); PR.vesteF = tornio([[0.5, 0], [0.47, 0.05], [0.34, 0.12], [0.3, 0.2], [0.34, 0.3], [0.3, 0.46], [0.19, 0.62], [0.15, 0.8], [0.2, 0.9], [0.16, 1]], 18);
}
function telaFine(k, f) { const s = seme; seme = 11; tela.scala = k; let t; try { t = f(); } finally { tela.scala = 1; seme = s; } return t; }

// ---- pezzi della Galleria che esistono solo nella versione bella ----
const PEZZI = {
  arco(L, l, u, y, R, d) { L.griglia('oro', 28, 8, (a, b) => { const t = Math.PI * a, g = b * 2 * Math.PI, r = R + 0.03 + Math.cos(g) * 0.075, p = pt(l, u + Math.cos(t) * r * (l.dx + l.dz > 0 ? 1 : 1), y + Math.sin(t) * r, d + Math.sin(g) * 0.07); return p; }, OROC); },
  capitello(L, l, u, y) {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5 - r; i++) L.add('oro', 'pallaF', OROC, pt(l, u + (i - (4 - r) / 2) * 0.23, y - 0.2 + r * 0.2, 0.33 + r * 0.05), l.dx ? [0.085, 0.15, 0.05] : [0.05, 0.15, 0.085], l.dx ? [0.35 * l.nz, 0, 0] : [0, 0, -0.35 * l.nx]);
    for (const k of [-1, 1]) L.add('oro', 'pallaF', OROC, pt(l, u + k * 0.46, y + 0.22, 0.4), [0.1, 0.05, 0.1], l.dx ? [S, 0, 0] : [0, 0, S]); L.add('oro', 'box', OROC, pt(l, u, y + 0.36, 0.33), l.dx ? [1.16, 0.09, 0.42] : [0.42, 0.09, 1.16]); L.add('oro', 'box', OROC, pt(l, u, y - 0.38, 0.27), l.dx ? [1.02, 0.07, 0.3] : [0.3, 0.07, 1.02]);
  },
  pilastro(L, l, u, y) {
    const w = 0.475, d = 0.31, y0 = y + 0.42, y1 = y + 6.05, F = (a, b, da, db, uv) => L.quad('rosso', pt(l, a, y0, da), pt(l, b, y0, db), pt(l, b, y1, db), pt(l, a, y1, da), uv); F(u - w, u + w, d, d, [0, 0, 1, 3]); F(u - w, u - w, 0.12, d, [0, 0, 0.2, 3]); F(u + w, u + w, d, 0.12, [0, 0, 0.2, 3]);
    for (const [h, a, s] of [[0.09, 0.18, 0.44], [0.24, 0.14, 0.38], [0.35, 0.08, 0.34]]) L.add(h < 0.2 ? 'rosso' : 'oro', 'box', h < 0.2 ? 0xffffff : OROC, pt(l, u, y + h, 0.16 + s / 4), l.dx ? [0.98 + s * 0.35, a, s] : [s, a, 0.98 + s * 0.35]); PEZZI.capitello(L, l, u, y + 6.4);
  },
  cristalli(L, x, y, z, s) { L.qui(x, y, z, 0, () => { for (const [r, h, n, k] of [[0.62, -0.1, 16, 1], [0.5, -0.24, 14, 1.1], [0.34, -0.38, 10, 1.2], [0.34, 0.33, 10, 0.8], [0.16, -0.52, 6, 1.2], [0, -0.64, 1, 2]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI + h; L.add('cristallo', 'ott', 0xffffff, [Math.cos(a) * r * s, h * s, Math.sin(a) * r * s], [0.02 * k * s, 0.055 * k * s, 0.02 * k * s]); } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let j = 1; j < 6; j++) { const t = j / 6, r = 0.62 * (1 - t) + 0.12 * t; L.add('cristallo', 'ott', 0xffffff, [Math.cos(a) * r * s, (0.02 + 0.6 * t - 0.5 * t * (1 - t)) * s, Math.sin(a) * r * s], [0.012 * s, 0.024 * s, 0.012 * s]); } } }); }
};

// ---- ombre posate e raggi di sole ----
function veloOmbre() { // triangoli neri sfumati: angoli, basi delle colonne, sotto il cornicione
  const p = [], c = [], q = (a, b, d, e, k) => { for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...[a, b, d, e][i]); c.push(0.05, 0.025, 0.01, k[i]); } }, r = STANZE.galleria, y = r.y, yt = r.y + r.h;
  for (const e of 'nsoe') { const l = lato(r, e), n = l.len; q(pt(l, 0, y + 0.012, 0.1), pt(l, n, y + 0.012, 0.1), pt(l, n, y + 0.012, 1.5), pt(l, 0, y + 0.012, 1.5), [0.5, 0.5, 0, 0]); q(pt(l, 0, yt - 1.3, 0.172), pt(l, n, yt - 1.3, 0.172), pt(l, n, yt - 0.42, 0.172), pt(l, 0, yt - 0.42, 0.172), [0, 0, 0.42, 0.42]); q(pt(l, 0, y, 0.172), pt(l, n, y, 0.172), pt(l, n, y + 0.5, 0.172), pt(l, 0, y + 0.5, 0.172), [0.45, 0.45, 0, 0]); }
  for (let k = -7; k < 7; k++) { const z = 2.1 + k * 4.2; if (Math.abs(z) > 29) continue; for (const e of 'oe') { const l = lato(r, e), u = suLato(l, 0, z); for (const s of [-1, 1]) q(pt(l, u + s * 0.47, y, 0.173), pt(l, u + s * 0.8, y, 0.173), pt(l, u + s * 0.8, yt - 0.4, 0.173), pt(l, u + s * 0.47, yt - 0.4, 0.173), [0.5, 0, 0, 0.5]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.renderOrder = 1; return m;
}
function macchieOmbra() { // un'ombra morbida sotto ogni cosa che sta in piedi
  const p = [], u = [], y = STANZE.galleria.y + 0.016, q = (x, z, a, b) => { for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { p.push(x + (i * 2 - 1) * a, y, z + (j * 2 - 1) * b); u.push(i, 1 - j); } };
  for (const o of OST) if (o.x0 > -26 && o.x1 < -16 && o.z0 > -30 && o.z1 < 30) { const a = (o.x1 - o.x0) / 2, b = (o.z1 - o.z0) / 2; q((o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2, a * 1.9 + 0.12, b * 1.9 + 0.12); q((o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2, a * 1.25, b * 1.25); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); const m = new THREE.Mesh(g, ombraFigura()); m.renderOrder = 1; return m;
}
function raggiSole() { // il sole entra da ponente e disegna le finestre sul parquet
  const p = [], u = [], c = [], y0 = STANZE.galleria.y, d = [40 / 70, -55 / 70], cade = (z, y) => [-25.7 + d[0] * (y - y0), y0 + 0.02, z + d[1] * (y - y0)];
  for (const [z, w, yb, yt] of [...FINESTRE.galleria.o.v.map(z => [z, 1.2, y0 + 0.5, y0 + 6.2]), [0, 1.4, y0, y0 + 5]]) { const Q = [cade(z + w, yb), cade(z - w, yb), cade(z - w, yt), cade(z + w, yt)], U = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...Q[i]); u.push(...U[i]); } }
  const t = tela(96, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe3ad'; g.beginPath(); g.moveTo(8, h - 4); g.lineTo(8, 48); g.arc(48, 48, 40, Math.PI, 0); g.lineTo(88, h - 4); g.fill(); g.fillStyle = 'rgba(0,0,0,.62)'; for (const x of [26, 46, 66]) g.fillRect(x, 0, 4, h); for (let y = 48; y < h; y += 27) g.fillRect(0, y, w, 4); }, { fermo: true });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.3 })); m.renderOrder = 2; void c; return m;
}
function aloni(punti, misura) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(punti.flat(), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: BE.alone, size: misura, color: 0xffb45c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 4; m.frustumCulled = false; return m; }

// ---- costruzione ----
function costruisciBella() {
  if (GRAFICA.fatta) return; GRAFICA.fatta = true; if (!PR.sferaF) primitiveFini(); const r = STANZE.galleria, base = GRUPPI.galleria, B = new THREE.Group();
  const muro = telaFine(2, () => PARETI.marmo('#e6decf', ['#bfae92', '#9d8d78', '#d8c8ac'], '#b9c8b8', ['#5f8a73', '#7d9c88', '#e6ece2'])), legno = telaFine(2, () => RICETTE.parquet()), volta = telaFine(1.5, () => RICETTE.volta()), rosso = tela(512, 1024, (g, w, h) => { venature(g, 0, 0, w, h, '#7d3a31', ['#c9907c', '#4c1a16', '#a35a4c', '#e3c4b0'], 150); rumore(g, w, h, 2500, ['#4c1a16', '#d9a594'], 0.16, 7); }), statua = tela(512, 512, (g, w, h) => venature(g, 0, 0, w, h, '#f0ebe0', ['#cfc6b6', '#ddd5c6'], 34));
  materiaB('muro', { map: muro, ...rilievo(muro.image, { w: 512, h: 1024, oro: 1, luce: 0.1, forza: 2.4, ruvido: 0.36, ruvidoOro: 0.34, vario: 0.1 }) }); BE.mat.muro.metalnessMap = BE.mat.muro.roughnessMap; BE.mat.muro.metalness = 0.8;
  materiaB('parquet', { map: legno, metalness: 0, color: 0xb9b2a4, ...rilievo(legno.image, { w: 1024, h: 1024, luce: 1, forza: 0.8, ruvido: 0.42, vario: 0.3 }) }, 1.15); materiaB('volta', { map: volta, emissive: 0x3a352d, emissiveMap: volta, ...rilievo(volta.image, { w: 768, h: 768, oro: 1, forza: 2.2, ruvido: 0.75, ruvidoOro: 0.36 }) }); BE.mat.volta.metalnessMap = BE.mat.volta.roughnessMap;
  materiaB('rosso', { map: rosso, roughness: 0.42, metalness: 0 }); materiaB('oro', COMUNI.oro(), 2); materiaB('statua', { map: statua, vertexColors: true, roughness: 0.42, metalness: 0 }); materiaB('tinta', { vertexColors: true, roughness: 0.55, metalness: 0 }); materiaB('cristallo', { color: 0xeaf2f6, roughness: 0.05, metalness: 0.75, flatShading: true }, 2.4);
  materiaB('foglie', { map: TRAMA.foglie, roughness: 0.62, metalness: 0, color: 0xc9d2b8 }, 0.7);
  MAT.b_specchio = new THREE.ShaderMaterial({ uniforms: { uNotte: BE.uni.notte, giorno: BE.uni.giorno, sera: BE.uni.sera }, vertexShader: 'varying vec3 vMondo, vN; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vMondo = p.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * p; }',
    // le campate si ripetono ogni 4,2 metri: ogni specchio usa la fotografia come se fosse nella sua, e il riflesso resta nitido ovunque
    fragmentShader: `uniform samplerCube giorno, sera; uniform float uNotte; varying vec3 vMondo, vN; void main() { vec3 m = vMondo; m.z -= floor((m.z - 4.2) / 4.2 + 0.5) * 4.2; vec3 n = normalize(vN), o = vec3(sin(m.y * 5.0 + m.z * 3.0), sin(m.z * 6.0 + m.y * 2.0), 0.0) * 0.0008, r = reflect(normalize(vMondo - cameraPosition), normalize(n + o)), a = (vec3(-16.2, 11.6, 29.8) - m) / r, b = (vec3(-25.8, 3.0, -29.8) - m) / r, k = max(a, b); vec3 q = m + r * min(min(k.x, k.y), k.z) - vec3(${BE.probe.map(x => x.toFixed(2)).join(',')}); vec3 c = mix(textureCube(giorno, q).rgb, textureCube(sera, q).rgb, uNotte); float t = 0.86 - 0.05 * sin(vMondo.y * 1.7 + vMondo.z * 2.3); gl_FragColor = vec4(c * vec3(0.93, 0.97, 0.95) * t + 0.006, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  if (!PR.cuscino) primitiveSale(); trameSala(); for (const k of ['legnoT', 'stoffa', 'marmoT']) materiaB(k, COMUNI[k](), RIFLESSO[k] || 1);
  const L = new LottoFine(), quanti = OST.length; L.q = 0.65; interno(L, r); ARREDI.galleria(L, r); L.m.muro = L.m[matMuro(r)]; delete L.m[matMuro(r)];
  { const y = r.y; let n = 0; for (let k = -7; k < 7; k++) { const z = 2.1 + k * 4.2; if (Math.abs(z) > 29) continue; for (const e of 'eo') { const l = lato(r, e), u = suLato(l, 0, z); PEZZI.pilastro(L, l, u, y); } } for (const e of 'oe') { const l = lato(r, e); for (let u = 0.3; u < l.len; u += 0.6) L.add('oro', 'box', OROC, pt(l, u, y + r.h - 0.24, 0.36), [0.2, 0.13, 0.16]); } }
  B.add(L.gruppo('b_')); BE.busti = montaTeste(L, 'b_'); B.add(...BE.busti); OST.length = quanti;
  BE.ombre = [veloOmbre(), macchieOmbra()]; BE.raggi = raggiSole(); BE.alone = tela(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.12, 'rgba(255,240,210,.55)'); q.addColorStop(0.4, 'rgba(255,220,160,.13)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, { fermo: true });
  BE.mVelo = BE.ombre[0].material; BE.fiamme = aloni(L.fiamme, 0.5); BE.lumi = aloni(L.lumi, 3.2); B.add(...BE.ombre, BE.raggi, BE.fiamme, BE.lumi); base.add(B); BE.gruppo = B; fotografaGalleria();
}
// due fotografie a 360 gradi, di giorno e con le candele: servono a specchi, ori e parquet
function fotografaGalleria() {
  const viste = Object.keys(GRUPPI).filter(k => GRUPPI[k].visible), nascosti = scena.children.filter(o => o.visible && (o.userData.corpo || o.isSprite || o === faro || o === getti)), eB = BE.gruppo.visible, specchi = []; for (const k in GRUPPI) GRUPPI[k].visible = k === 'galleria' || k === 'giardini'; nascosti.forEach(o => (o.visible = false)); mostraGalleria(true);
  const finto = new THREE.MeshBasicMaterial({ color: 0x8f9896 }); BE.gruppo.traverse(o => { if (o.material === MAT.b_specchio) { specchi.push(o); o.material = finto; } }); for (const k in BE.mat) { BE.mat[k].envMap = null; BE.mat[k].needsUpdate = true; } if (MAT.figuraB) MAT.figuraB.envMap = MAT.figuraBs.envMap = null;
  const lp = lampada.position.clone(), xr = rend.xr.enabled, tm = rend.toneMapping; rend.xr.enabled = false; rend.toneMapping = THREE.NoToneMapping; lampada.position.set(-21, 7.4, 4.2); const bui = buio, foto = (n, lato2) => {
    BE.uni.notte.value = n; luciGalleria(n, 0); cielo.material.color.lerpColors(GIORNO.cielo, LUNA.cielo, n); scena.fog.color.lerpColors(GIORNO.nebbia, LUNA.nebbia, n); sole.color.lerpColors(GIORNO.sole, LUNA.sole, n); luci.emi.intensity = 1.75 * (1 - n * 0.6); sole.intensity = 0.75 * (1 - n * 0.72); lampada.intensity = 34 * (1 + n * 0.7);
    const c = new THREE.WebGLCubeRenderTarget(lato2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.SRGBColorSpace }), cc = new THREE.CubeCamera(0.2, 900, c); cc.position.set(...BE.probe); scena.add(cc); cc.update(rend, scena); scena.remove(cc); return c;
  }, a = foto(0, 512), b = foto(1, 512), pm = new THREE.PMREMGenerator(rend); BE.uni.giorno.value = a.texture; BE.uni.sera.value = b.texture; BE.env = [pm.fromCubemap(a.texture).texture, pm.fromCubemap(b.texture).texture]; pm.dispose();
  specchi.forEach(o => (o.material = MAT.b_specchio)); rend.xr.enabled = xr; rend.toneMapping = tm; lampada.position.copy(lp); nascosti.forEach(o => (o.visible = true)); for (const k in GRUPPI) GRUPPI[k].visible = viste.includes(k); void bui; BE.quale = -1; mostraGalleria(eB); finto.dispose();
}
function mostraGalleria(si) { const g = GRUPPI.galleria; g.children.forEach(o => (o.visible = o === BE.gruppo ? si : !si)); }
function luciGalleria(n, tremola) {
  const f = 0.93 + 0.07 * Math.sin(tremola * 9) * Math.sin(tremola * 5.3 + 1); BE.raggi.material.opacity = 0.34 * (1 - n); BE.fiamme.material.opacity = (0.55 + 0.4 * n) * f; BE.lumi.material.opacity = (0.1 + 0.34 * n) * f;
}
// ---- il ballo in VR: quello che e' lontano o fuori dalle finestre diventa semplice, chi e' vicino o guardato resta fine ----
function soloParte(g, tieni) { const P = g.attributes.position.array, I = g.index ? g.index.array : Array.from({ length: P.length / 3 }, (_, i) => i), ix = []; for (let i = 0; i < I.length; i += 3) if (tieni((P[I[i] * 3 + 2] + P[I[i + 1] * 3 + 2] + P[I[i + 2] * 3 + 2]) / 3, (P[I[i] * 3] + P[I[i + 1] * 3] + P[I[i + 2] * 3]) / 3)) ix.push(I[i], I[i + 1], I[i + 2]); const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(ix); return q; }
function balloLeggero(si) {
  BE.ballo = si; const giardino = FUORI.gruppi && FUORI.gruppi.giardini; if (giardino && GRAFICA.bella) { giardino.bella.visible = !si; giardino.base.visible = si; }
  if (!BE.leggeri) { // le dorature lontane usano quelle della grafica leggera, nello stesso posto
    BE.leggeri = []; const mesh = (g, m) => { let r; g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.material === m) r = r || o; }); return r; }, fine = mesh(BE.gruppo, MAT.b_oro), base = GRUPPI.galleria.children.map(o => o !== BE.gruppo && mesh(o, MAT.oro)).find(Boolean), qui = z => Math.abs(z - PISTA.z) < 10.5;
    if (fine && base) { const lontane = new THREE.Mesh(soloParte(base.geometry, z => !qui(z)), MAT.b_oro); lontane.visible = false; lontane.position.copy(base.position); BE.gruppo.add(lontane); BE.leggeri.push({ fine, piena: fine.geometry, poca: soloParte(fine.geometry, qui), lontane }); }
    if (giardino) giardino.base.traverse(o => { if (o.isMesh && !o.isInstancedMesh && [MAT.tinta, MAT.oro].includes(o.material)) BE.leggeri.push({ fine: o, piena: o.geometry, poca: soloParte(o.geometry, (z, x) => x > -41 && Math.abs(z) < 26) }); }); // di sera, dalle finestre, si vede solo la terrazza
  }
  for (const q of BE.leggeri) { q.fine.geometry = si ? q.poca : q.piena; if (q.lontane) q.lontane.visible = si; }
}
function passoBella() { // ogni immagine: sera e giorno, tremolio delle candele
  if (!BE.gruppo) return; { const si = !!(ballo && VR.attiva && GRAFICA.bella); if (si !== !!BE.ballo) balloLeggero(si); } passoSale(); if (!GRAFICA.bella) return; BE.uni.notte.value = buio; passoFuori(); const quale = buio > 0.5 ? 1 : 0; if (quale !== BE.quale) { BE.quale = quale; for (const m of [...Object.values(BE.mat), MAT.figuraB, MAT.figuraBs]) if (m) { const c = m.envMap === null || m.envMap === undefined; m.envMap = BE.env[quale]; if (c) m.needsUpdate = true; } }
  const k = 0.62; for (const n in BE.mat) BE.mat[n].envMapIntensity = k * BE.mat[n].userData.riflesso; if (MAT.figuraB) MAT.figuraB.envMapIntensity = MAT.figuraBs.envMapIntensity = 0.3 + 0.25 * (1 - buio); luciGalleria(buio, tempoTot); if (GRUPPI.galleria.visible) { for (const g of BE.busti) { const [x, z, fine] = g.userData.busto; g.visible = fine === Math.hypot(G.x - x, G.z - z) < SALE.BUSTO; } }
}
function impostaGrafica(bella) {
  GRAFICA.bella = bella; try { localStorage.setItem('da-servo-a-re-grafica', bella ? 'bella' : 'leggera'); } catch (e) { /* spazio finito */ }
  if (bella) { costruisciFuori(); costruisciBella(); } mostraFuori(bella); if (BE.gruppo) { mostraGalleria(bella); porteBelle(bella); } if (rend) { rend.toneMapping = THREE.NoToneMapping; }
}
