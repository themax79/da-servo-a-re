// FONTANE: l'acqua viva. Getti ad arco che si sfrangiano in gocce, veli che traboccano dai gradini, pulviscolo, e una superficie che riflette il cielo
// e si increspa dove l'acqua cade. Tutto il movimento lo calcola la scheda grafica: al processore non costa niente.
const FONTANE = {
  uni: { uT: { value: 0 }, uNotte: { value: 0 }, uFoto: { value: 0 }, foto: { value: null } }, parti: {}, G: 9.8,
  // ---- raccolta: ogni luogo ha i suoi getti e i suoi specchi d'acqua ----
  nuovo() { return { getti: { o: [], v: [], q: [], u: [], ix: [] }, gocce: { o: [], v: [], q: [], u: [], ix: [] }, veli: { p: [], u: [], ix: [] }, specchi: [] }; },
  // o = da dove parte, v = velocita', fino = quota a cui cade, w = larghezza alla partenza
  getto(P, o, v, fino, w, forza = 1) {
    const vita = (v[1] + Math.sqrt(Math.max(0.01, v[1] * v[1] + 2 * this.G * (o[1] - fino)))) / this.G, N = 26, B = P.getti, fili = forza > 1.5 ? 5 : 2;
    for (let f = 0; f < fili; f++) { const s = Math.random(), a = f ? 0.035 * Math.min(2, forza) : 0, V1 = [v[0] + (Math.random() - 0.5) * a * v[1] * 1.6, v[1] * (1 - (f ? Math.random() * 0.09 : 0)), v[2] + (Math.random() - 0.5) * a * v[1] * 1.6], n0 = B.o.length / 3, L = (V1[1] + Math.sqrt(Math.max(0.01, V1[1] * V1[1] + 2 * this.G * (o[1] - fino)))) / this.G;
      for (let i = 0; i <= N; i++) for (const k of [0, 1]) { B.o.push(...o); B.v.push(...V1); B.q.push(L, s, w * (f ? 1.5 : 1)); B.u.push(k, i / N); }
      for (let i = 0; i < N; i++) { const a0 = n0 + i * 2; B.ix.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); } }
    const n = Math.round(26 * vita * forza); for (let i = 0; i < n; i++) { const j = 0.055, V1 = [v[0] + (Math.random() - 0.5) * j * v[1] * 1.5, v[1] * (0.93 + Math.random() * 0.09), v[2] + (Math.random() - 0.5) * j * v[1] * 1.5], L = (V1[1] + Math.sqrt(Math.max(0.01, V1[1] * V1[1] + 2 * this.G * (o[1] - fino)))) / this.G; this.goccia(P, o, V1, L, 0.012 + Math.random() * 0.02, 0); }
    const giu = [o[0] + v[0] * vita, fino, o[2] + v[2] * vita]; this.tonfo(P, giu, Math.round(12 * forza), 0.55 + 0.5 * forza, 0.12 * forza); return giu;
  },
  tonfo(P, c, n, su, r) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = su * (0.5 + Math.random()), y = 0.9 + Math.random() * 1.5 * su, d = Math.random() * r; this.goccia(P, [c[0] + Math.cos(a) * d, c[1] + 0.01, c[2] + Math.sin(a) * d], [Math.cos(a) * k * 0.6, y, Math.sin(a) * k * 0.6], 2 * y / this.G, 0.007 + Math.random() * 0.012, 0); } for (let i = 0; i < Math.max(2, n / 5); i++) this.goccia(P, [c[0], c[1] + 0.05, c[2]], [(Math.random() - 0.5) * 0.5, 0.35 + Math.random() * 0.3, (Math.random() - 0.5) * 0.5], 1.1 + Math.random(), 0.28 + 0.3 * su, 1); },
  goccia(P, o, v, vita, w, tipo) { const B = P.gocce, n0 = B.o.length / 3, s = Math.random() + (tipo ? 2 : 0); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { B.o.push(...o); B.v.push(...v); B.q.push(vita, s, w); B.u.push(x, y); } B.ix.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3); },
  velo(P, cx, cz, r0, y0, y1, fuori, n = 72) { // il velo che trabocca da un orlo tondo
    const B = P.veli, n0 = B.p.length / 3, m = 7; for (let j = 0; j <= m; j++) { const t = j / m, y = y0 + (y1 - y0) * t * t * (j ? 1 : 0), r = r0 + fuori * Math.pow(t, 0.6); for (let i = 0; i <= n; i++) { const a = i / n * 6.28318; B.p.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); B.u.push(a * r0, (y0 - y)); } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = n0 + j * (n + 1) + i; B.ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    for (let i = 0; i < n * 1.4; i++) { const a = Math.random() * 6.283, r = r0 + fuori + 0.03; const y = 0.5 + Math.random() * 0.9; this.goccia(P, [cx + Math.cos(a) * r, y1 + 0.01, cz + Math.sin(a) * r], [Math.cos(a) * 0.35 * Math.random(), y, Math.sin(a) * 0.35 * Math.random()], 2 * y / this.G, 0.006 + Math.random() * 0.009, 0); }
  },
  // colpi: fino a tre gruppi [raggio, quanti, angolo del primo, forza]; velo: raggio dove cade il velo (0 = niente); dentro: raggio di quello che sta in mezzo
  specchio(P, x, y, z, rx, rz, colpi = [], velo = 0) { P.specchi.push({ x, y, z, rx, rz, colpi, velo }); },

  // ---- le bestie di piombo dorato ----
  rana(L, x, y, z, ry, k = 1) { // accovacciata, il muso in su, le zampe di dietro piegate
    L.qui(x, y, z, ry, () => { const S = [[-0.17, 0.012, 0.05, 0.02], [-0.15, 0.06, 0.07, 0.05], [-0.08, 0.105, 0.105, 0.075], [0, 0.112, 0.145, 0.085], [0.07, 0.1, 0.19, 0.075], [0.13, 0.092, 0.215, 0.055], [0.18, 0.07, 0.213, 0.035], [0.215, 0.035, 0.205, 0.016], [0.225, 0.003, 0.203, 0.002]], m = S.length - 1; // [avanti, larghezza, altezza del centro, spessore]
      const giu = t => { const i = Math.min(m - 1, Math.floor(t * m)), f = t * m - i; return S[i].map((q, j) => q + (S[i + 1][j] - q) * f); };
      L.griglia('oro', 14, 12, (u, v) => { const [f, w, c, h] = giu(v), a = u * 6.28318; return [Math.cos(a) * w * k, (c + Math.sin(a) * h * (Math.sin(a) > 0 ? 1 : 1.15)) * k, f * k]; }, OROC, true); const P = q => q.map(p => p.map(w => w * k));
      for (const s of [-1, 1]) { L.add('oro', 'palla', OROC, [s * 0.058 * k, 0.262 * k, 0.125 * k], [0.034 * k, 0.034 * k, 0.034 * k]); tuboL(L, 'oro', P([[s * 0.06, 0.07, -0.12], [s * 0.13, 0.1, -0.04], [s * 0.155, 0.11, 0.05], [s * 0.15, 0.06, -0.02], [s * 0.14, 0.018, -0.1], [s * 0.17, 0.012, -0.02], [s * 0.2, 0.01, 0.06]]), v => k * (v < 0.45 ? 0.045 : 0.045 - 0.05 * Math.min(0.55, v - 0.45)), OROC, 14, 7); tuboL(L, 'oro', P([[s * 0.07, 0.15, 0.09], [s * 0.125, 0.09, 0.09], [s * 0.115, 0.03, 0.14], [s * 0.13, 0.01, 0.2]]), v => k * (0.03 - 0.013 * v), OROC, 9, 6); } });
  },
  delfino(L, x, y, z, ry) { // esce dall'acqua ad arco, con la coda per aria
    L.qui(x, y, z, ry, () => { const C = [[0, 0.36, 1.3], [0, 0.4, 1.12], [0, 0.5, 0.75], [0, 0.44, 0.1], [0, 0.1, -0.45], [0, 0.12, -0.85], [0, 0.55, -1.05], [0, 0.95, -0.95]]; tuboL(L, 'oro', C, v => v < 0.07 ? 0.03 + v * 1.1 : v < 0.2 ? 0.107 + 0.19 * Math.sin((v - 0.07) / 0.13 * 1.5708) : 0.045 + 0.252 * Math.pow(Math.max(0, 1 - (v - 0.2) / 0.8), 0.75), OROC, 34, 14);
      const pinna = f => { L.griglia('oro', 5, 6, f, OROC); L.griglia('oro', 5, 6, (u, v) => f(1 - u, v), OROC); }; // due facce for (const s of [-1, 1]) { pinna((u, v) => [s * v * 0.34, 0.95 + 0.14 * v + (u - 0.5) * 0.24 * (1 - v * 0.75) + 0.1 * v * v, -0.95 + 0.05 * Math.sin(v * 3)]); pinna((u, v) => [s * (0.2 + v * 0.32), 0.42 - v * 0.24, 0.52 - u * 0.24 * (1 - v * 0.8) - v * 0.18]); L.add('oro', 'palla', OROC, [s * 0.2, 0.52, 0.86], [0.05, 0.05, 0.05]); }
      pinna((u, v) => [0, 0.68 + v * 0.26, 0.42 - u * 0.44 * (1 - v * 0.85) - v * 0.3]); });
  },

  // ---- i luoghi ----
  latona() {
    const P = this.nuovo(), x = -60, T = [[5.2, 0.9], [3.8, 1.6], [2.5, 2.3]], quota = r => { for (let i = 2; i >= 0; i--) if (r < T[i][0]) return T[i][1] + 0.02; return 0.52; };
    const cade = (r, y, vr, vy) => { let t = vy / this.G; for (; t < 4; t += 0.005) { const R = Math.abs(r + vr * t), Y = y + vy * t - this.G / 2 * t * t; if (Y <= quota(R)) return [quota(R), R]; } return [0.52, r]; };
    let R1 = 0; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28318, [q, R] = cade(7, 0.6, -2.4, 6.6); R1 = R; this.getto(P, [x + Math.cos(a) * 7, 0.6, Math.sin(a) * 7], [-Math.cos(a) * 2.4, 6.6, -Math.sin(a) * 2.4], q, 0.026); }
    let R2 = 0; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.28318, [q, R] = cade(4.7, 1.2, 1.5, 4.4); R2 = R; this.getto(P, [x + Math.cos(a) * 4.7, 1.2, Math.sin(a) * 4.7], [Math.cos(a) * 1.5, 4.4, Math.sin(a) * 1.5], q, 0.028, 0.8); }
    this.velo(P, x, 0, 5.24, 0.965, 0.53, 0.14, 96); this.velo(P, x, 0, 3.84, 1.665, 0.93, 0.16, 80); this.velo(P, x, 0, 2.54, 2.365, 1.63, 0.16, 60);
    this.specchio(P, x, 0.52, 0, 7.5, 7.5, [[R2, 8, Math.PI / 8, 1]], 5.4); const su = [[], [], []]; for (let i = 0; i < 3; i++) if (R1 < T[i][0] && (i === 2 || R1 > T[i + 1][0])) su[i].push([R1, 14, 0, 1]);
    T.forEach(([r, h], i) => { this.specchio(P, x, h, 0, r - 0.13, r - 0.13, su[i], i < 2 ? T[i + 1][0] + 0.2 : 0); P.specchi[P.specchi.length - 1].su = 0.07; }); return P;
  },
  apollo() { const P = this.nuovo(); this.getto(P, [-112, 0.5, 0], [0, 12, 0], 0.48, 0.09, 3); for (const k of [-1, 1]) this.getto(P, [-113, 0.5, k * 3.4], [0.5, 9.5, k * 0.476], 0.48, 0.07, 2.2); this.specchio(P, -117, 0.475, 0, 7.9, 9.4, [[5, 1, 0, 2.2], [5.6, 1, 0.72, 1.6], [5.6, 1, -0.72, 1.6]]); return P; },
  piazza() { const P = this.nuovo(); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785, c = Math.cos(a), s = Math.sin(a); this.getto(P, [210 + c * 0.78, 2.18, 38 + s * 0.78], [c * 0.75, 0.25, s * 0.75], 0.62, 0.03, 0.8); } this.specchio(P, 210, 0.615, 38, 2, 2, [[1.26, 4, 0.785, 0.8]]); return P; },

  // ---- i materiali ----
  GLSL: `float caso(vec2 p) { p = mod(p, 289.0); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nube(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(caso(i), caso(i + vec2(1.0, 0.0)), f.x), mix(caso(i + vec2(0.0, 1.0)), caso(i + vec2(1.0, 1.0)), f.x), f.y); }`,
  FINE: `\n  #include <tonemapping_fragment>\n  #include <colorspace_fragment>\n`,
  materie() {
    if (this.mat) return this.mat; const base = { uniforms: this.uni, transparent: true, depthWrite: false, side: THREE.DoubleSide }, luce = `uniform float uNotte; vec3 bianco(float k) { return mix(vec3(0.62, 0.74, 0.8), vec3(1.0), k) * mix(1.0, 0.2, uNotte) * mix(vec3(1.0), vec3(0.75, 0.88, 1.25), uNotte); }\n`;
    const getti = new THREE.ShaderMaterial({ ...base, vertexShader: `attribute vec3 aV, aQ; uniform float uT; varying vec2 vU; varying vec4 vK;
void main() { float t = uv.y * aQ.x; vec3 v = aV + vec3(0.0, -9.8 * t, 0.0), p = position + aV * t + vec3(0.0, -4.9 * t * t, 0.0); vec3 d = normalize(v + vec3(1e-4, 1e-3, 0.0)), g = cameraPosition - p; vec3 s = cross(d, normalize(g)); s /= max(length(s), 0.15);
  float w = aQ.z * (1.0 + 3.2 * uv.y * uv.y); w = max(w, length(g) * 0.0011); p += s * (uv.x - 0.5) * 2.0 * w; vU = uv; vK = vec4(t, aQ.y, aQ.x, aQ.z / w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: luce + `uniform float uT; varying vec2 vU; varying vec4 vK;\n` + this.GLSL + `
void main() { float x = vU.x * 2.0 - 1.0, e = vU.y, u = uT - vK.x, k = vK.y * 57.0; // u e' il momento in cui quest'acqua e' uscita: il disegno viaggia con lei
  float n = nube(vec2(x * 1.6 + k, u * 13.0)), m = nube(vec2(x * 4.0 - k, u * 34.0)), orlo = 1.0 - smoothstep(0.45 - 0.25 * e, 1.0, abs(x + (n - 0.5) * 0.7 * e));
  float rotto = smoothstep(0.12, 0.75, e), corpo = mix(0.62 + 0.3 * m, smoothstep(0.34, 0.72, n * 0.6 + m * 0.5), rotto), a = orlo * corpo * mix(0.72, 0.5, e) * smoothstep(1.0, 0.94, e);
  float riga = smoothstep(0.5, 0.0, abs(x + 0.3)) * (0.4 + 0.6 * m); if (a < 0.01) discard; gl_FragColor = vec4(bianco(0.35 + 0.65 * max(riga, rotto * m)), a);` + this.FINE + `}` });
    const gocce = new THREE.ShaderMaterial({ ...base, vertexShader: `attribute vec3 aV, aQ; uniform float uT; varying vec2 vU; varying vec3 vK;
void main() { float neb = step(1.5, aQ.y), s0 = fract(aQ.y * 7.31), f = fract(uT / aQ.x + s0), t = f * aQ.x, g = 1.0 - neb * 0.93; vec3 v = aV - vec3(0.0, 9.8 * g * t, 0.0), p = position + aV * t - vec3(0.0, 4.9 * g * t * t, 0.0), q = cameraPosition - p, d, s; float l = length(q), w = max(aQ.z, l * 0.0009 * (1.0 - neb));
  if (neb > 0.5) { d = vec3(0.0, 1.0, 0.0); s = normalize(cross(d, q)); w *= 0.6 + 1.2 * f; p += (s * (uv.x - 0.5) + d * (uv.y - 0.5)) * 2.0 * w; } else { d = normalize(v + vec3(1e-4, 1e-3, 0.0)); s = cross(d, q / l); s /= max(length(s), 0.2); p += s * (uv.x - 0.5) * 2.0 * w + d * (uv.y - 0.5) * 2.0 * w * (1.0 + min(3.0, length(v) * 0.45)); }
  vU = uv * 2.0 - 1.0; vK = vec3(neb, f, aQ.z / w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: luce + `varying vec2 vU; varying vec3 vK;
void main() { float r = dot(vU, vU), a = vK.x > 0.5 ? exp(-r * 3.0) * 0.1 * smoothstep(0.0, 0.2, vK.y) * smoothstep(1.0, 0.4, vK.y) * step(r, 1.0) : smoothstep(1.0, 0.35, r) * 0.7 * mix(0.35, 1.0, vK.z); if (a < 0.004) discard;
  float luccica = smoothstep(0.5, 0.0, length(vU - vec2(-0.25, 0.35))); gl_FragColor = vec4(bianco(vK.x > 0.5 ? 0.9 : 0.35 + 0.65 * luccica), a);` + this.FINE + `}` });
    const veli = new THREE.ShaderMaterial({ ...base, vertexShader: `varying vec2 vU; varying vec3 vP; void main() { vU = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: luce + `uniform float uT; varying vec2 vU; varying vec3 vP;\n` + this.GLSL + `
void main() { float t = sqrt(max(vU.y, 0.0) / 4.9), u = uT - t, g = clamp(vU.y / 0.45, 0.0, 1.0); // il filo d'acqua si allunga mentre cade
  float fili = nube(vec2(vU.x * 9.0, u * 1.3)), fini = nube(vec2(vU.x * 38.0 + fili * 2.0, u * 9.0)), buchi = nube(vec2(vU.x * 3.1 + 7.0, u * 0.7));
  float a = smoothstep(0.22 + 0.3 * g, 0.85, fili * 0.55 + fini * 0.35 + buchi * 0.3) * mix(0.35, 0.8, g) + 0.1; gl_FragColor = vec4(bianco(0.25 + 0.75 * fini * (0.5 + 0.5 * g)), a);` + this.FINE + `}` });
    return (this.mat = { getti, gocce, veli });
  },
  materiaSpecchio(s) {
    const c = [0, 1, 2].map(i => new THREE.Vector4(...(s.colpi[i] || [0, 0, 0, 0]))); return new THREE.ShaderMaterial({ uniforms: { ...this.uni, uC: { value: new THREE.Vector3(s.x, s.y, s.z) }, uColpi: { value: c }, uVelo: { value: s.velo } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      vertexShader: `varying vec3 vM; varying float vB; uniform vec3 uC; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vM = p.xyz; vB = uv.x; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `uniform samplerCube foto; uniform float uT, uNotte, uFoto, uVelo; uniform vec3 uC; uniform vec4 uColpi[3]; varying vec3 vM; varying float vB;\n` + this.GLSL + `
vec2 onda(vec2 q) { float e = 0.07, a = nube(q); return vec2(nube(q + vec2(e, 0.0)) - a, nube(q + vec2(0.0, e)) - a) / e; }
void main() {
  vec3 E = cameraPosition - vM; float l = length(E); E /= l; vec2 c = vM.xz - uC.xz, n = 0.05 * onda(vM.xz * 1.7 + vec2(uT * 0.35, uT * 0.22)) + 0.045 * onda(vM.xz * 4.3 - vec2(uT * 0.5, -uT * 0.62)); float s = 0.0, r = length(c), an = atan(c.y, c.x);
  for (int i = 0; i < 3; i++) { vec4 k = uColpi[i]; if (k.y < 0.5) continue; float g = 6.28318 / k.y, a = mod(an - k.z + g * 0.5, g) - g * 0.5; vec2 d = r * vec2(cos(a), sin(a)) - vec2(k.x, 0.0); float D = length(d) + 0.001; // tutti i colpi uguali attorno al centro costano come uno solo
    vec2 dir = d / D; float b = a - an; dir = vec2(cos(b) * dir.x + sin(b) * dir.y, -sin(b) * dir.x + cos(b) * dir.y); float f = k.w * 0.16 * exp(-D * 0.95 / k.w); n += dir * f * (cos(D * 17.0 - uT * 11.0) + 0.5 * cos(D * 29.0 - uT * 17.0 + 1.3)); s += exp(-D * D * 3.4 / (k.w * k.w)); }
  if (uVelo > 0.0) { float D = r - uVelo; vec2 dir = c / max(r, 0.01); n += dir * 0.075 * exp(-max(D, 0.0) * 2.2) * cos(D * 24.0 - uT * 9.0 + 2.0 * nube(c * 3.0)); s += 0.75 * exp(-D * D * 42.0); }
  float lon = 1.0 / (1.0 + l * 0.035); vec3 N = normalize(vec3(-n.x * lon, 1.0, -n.y * lon)); vec3 R = reflect(-E, N); R.y = abs(R.y) + 0.02; R = normalize(R); float co = clamp(dot(E, N), 0.0, 1.0), F = 0.03 + 0.97 * pow(1.0 - co, 5.0);
  vec3 cielo = mix(vec3(0.62, 0.76, 0.9), vec3(0.16, 0.36, 0.72), smoothstep(0.0, 0.7, R.y)); if (uFoto > 0.5) cielo = textureCube(foto, R).rgb; cielo *= mix(vec3(1.0), vec3(0.07, 0.1, 0.22), uNotte);
  float fondo = nube(vM.xz * 0.9 + N.xz * 2.0), cau = pow(1.0 - abs(2.0 * nube(vM.xz * 3.2 + N.xz * 3.0 + uT * 0.3) - 1.0), 6.0); vec3 giu = mix(vec3(0.025, 0.075, 0.07), vec3(0.06, 0.14, 0.12), fondo) + vec3(0.05, 0.075, 0.055) * cau; giu *= mix(1.0, 0.16, uNotte);
  vec3 col = mix(giu, cielo, clamp(F * 1.25, 0.0, 0.92)); vec3 sole = normalize(vec3(-0.5714, 1.0, 0.7857)); col += vec3(1.0, 0.93, 0.78) * pow(max(dot(R, sole), 0.0), 420.0) * 3.0 * (1.0 - uNotte);
  float sch = nube(vM.xz * 7.0 + vec2(uT * 0.9, -uT * 0.7)) * 0.6 + nube(vM.xz * 21.0 - uT * 1.7) * 0.5, sp = clamp(s, 0.0, 1.0) * smoothstep(0.75 - 0.6 * clamp(s, 0.0, 1.0), 0.95, sch); col = mix(col, vec3(0.86, 0.92, 0.94) * mix(1.0, 0.18, uNotte), sp * 0.85);
  col *= mix(1.0, 0.72, smoothstep(0.93, 1.0, vB)); gl_FragColor = vec4(col, 1.0);` + this.FINE + `}` });
  },
  // ---- costruzione e movimento ----
  monta(P) {
    const g = new THREE.Group(), M = this.materie(), F = (a, n) => new THREE.Float32BufferAttribute(new Float32Array(a), n), metti = (geo, m, ordine) => { const o = new THREE.Mesh(geo, m); geo.computeBoundingSphere(); geo.boundingSphere.radius += 9; o.renderOrder = ordine; g.add(o); return o; };
    for (const k of ['getti', 'gocce']) if (P[k].ix.length) { const B = P[k], q = new THREE.BufferGeometry(); q.setAttribute('position', F(B.o, 3)); q.setAttribute('aV', F(B.v, 3)); q.setAttribute('aQ', F(B.q, 3)); q.setAttribute('uv', F(B.u, 2)); q.setIndex(B.ix); metti(q, M[k], k === 'getti' ? 3 : 4); }
    if (P.veli.ix.length) { const q = new THREE.BufferGeometry(); q.setAttribute('position', F(P.veli.p, 3)); q.setAttribute('uv', F(P.veli.u, 2)); q.setIndex(P.veli.ix); metti(q, M.veli, 2); }
    for (const s of P.specchi) { const q = new THREE.CircleGeometry(1, 64); q.rotateX(-Math.PI / 2); const u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) u.setX(i, Math.hypot(p.getX(i), p.getZ(i))); const o = new THREE.Mesh(q, this.materiaSpecchio(s)); o.position.set(s.x, s.y + 0.018, s.z); o.scale.set(s.rx, 1, s.rz); o.userData.su = s.su || 0; o.userData.y = o.position.y; g.add(o); }
    return g;
  },
  crea() { const g = new THREE.Group(); for (const [k, dove] of [['latona', 'giardini'], ['apollo', 'giardini'], ['piazza', 'borgo']]) { const q = this.monta(this[k]()); q.userData.dove = dove; g.add(q); } return g; },
  passo(getti) {
    this.uni.uT.value = tempoTot % 1000; this.uni.uNotte.value = typeof buio === 'number' ? buio : 0; const f = GRAFICA.bella && FUORI.fotoRT; this.uni.foto.value = f ? FUORI.fotoRT.texture : null; this.uni.uFoto.value = f ? 1 : 0;
    let si = false; for (const q of getti.children) { q.visible = !!(GRUPPI[q.userData.dove] && GRUPPI[q.userData.dove].visible); si = si || q.visible; if (q.visible) for (const o of q.children) if (o.userData.su) o.position.y = o.userData.y + (GRAFICA.bella ? 0 : o.userData.su); } getti.visible = si; // nella grafica leggera i gradini sono pieni, l'acqua sta piu' su
  }
};
