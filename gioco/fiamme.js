// FIAMME: ogni fiamma e' un rettangolo che guarda sempre chi gioca; la forma, i colori e il tremolio li disegna la scheda grafica.
// Una candela costa due triangoli: meno di prima. Il colore del vertice porta altezza, larghezza e un numero a caso.
function materiaFuoco() {
  if (MAT.fuoco) return;
  MAT.fuoco = new THREE.ShaderMaterial({ uniforms: { uT: FUORI.uni.uT, cZ: CANDELE.uni.cZ, cR: CANDELE.uni.cR }, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: CANDELE.GLSL + `varying vec2 vU; varying vec3 vF;
void main() {
  vU = uv; vF = color * vec3(4.0, 4.0, 1.0); vec4 c = modelMatrix * vec4(position, 1.0);
  vec3 a = normalize(cameraPosition - c.xyz), d = normalize(vec3(a.z, 0.0, -a.x) + vec3(1e-5, 0.0, 0.0)), s = normalize(mix(vec3(0.0, 1.0, 0.0), cross(a, d), 0.45));
  c.xyz += d * (uv.x - 0.5) * vF.y + s * uv.y * vF.x;
  gl_Position = accesa(c.xyz) < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * c;
}`,
    fragmentShader: `uniform float uT; varying vec2 vU; varying vec3 vF;
float caso(vec2 p) { p = mod(p, 97.0); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nube(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(caso(i), caso(i + vec2(1.0, 0.0)), f.x), mix(caso(i + vec2(0.0, 1.0)), caso(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  float x = vU.x * 2.0 - 1.0, y = vU.y, k = vF.z * 40.0; vec3 c; float a;
  if (vF.x < 0.3) { // candela: goccia con il cuore chiaro, l'orlo arancio e la base azzurra
    float alta = 0.9 + 0.06 * sin(uT * 5.1 + k) + 0.04 * sin(uT * 11.7 + k * 2.0); y /= alta; x += (0.16 * sin(uT * 2.3 + k) + 0.07 * sin(uT * 6.1 + k * 3.0)) * y * y;
    float r = 1.02 * pow(max(y, 0.0), 0.55) * pow(max(1.0 - y, 0.0), 0.85), d = abs(x) / max(r, 0.001), corpo = smoothstep(1.0, 0.62, d) * step(y, 1.0), cuore = smoothstep(0.85, 0.1, d) * smoothstep(0.1, 0.36, y) * smoothstep(1.0, 0.6, y);
    float basso = smoothstep(0.3, 0.04, y); c = mix(vec3(1.0, 0.4, 0.06), vec3(1.0, 0.82, 0.42), cuore) * (1.1 + 1.0 * cuore); c = mix(c, vec3(0.1, 0.22, 0.85), basso * 0.85);
    float stoppino = smoothstep(0.1, 0.03, abs(x)) * smoothstep(0.24, 0.16, y); c = mix(c, vec3(0.1, 0.04, 0.02), stoppino); a = corpo * mix(0.94, 0.42, basso); a = max(a, stoppino * 0.9 * step(0.01, y));
  } else { // fuoco di legna: lingue che salgono, si staccano e si spengono in alto
    float s = vF.x / max(vF.y, 0.05), n = 0.55 * nube(vec2(x * 1.7 + k, y * 1.8 * s - uT * 1.7)) + 0.3 * nube(vec2(x * 3.9 - k, y * 3.9 * s - uT * 2.9)) + 0.15 * nube(vec2(x * 8.0 + k, y * 8.0 * s - uT * 4.3));
    float q = x + (n - 0.5) * 0.8 * y + 0.12 * sin(uT * 1.7 + k + y * 3.0) * y, f = (1.0 - abs(q) / (0.9 - 0.45 * y)) * 0.95 - y * 1.05 + (n - 0.42) * 2.1 * smoothstep(0.0, 0.5, y); f *= smoothstep(1.0, 0.7, abs(x)) * smoothstep(1.0, 0.7, y);
    float h = clamp(f, 0.0, 1.0); c = mix(vec3(0.5, 0.05, 0.0), vec3(0.95, 0.24, 0.015), smoothstep(0.02, 0.25, h)); c = mix(c, vec3(1.0, 0.5, 0.07), smoothstep(0.22, 0.5, h)); c = mix(c, vec3(1.0, 0.78, 0.32), smoothstep(0.52, 0.95, h)); c *= 0.95 + 0.35 * h;
    a = smoothstep(0.02, 0.26, h) * 0.88 * smoothstep(0.0, 0.07, y);
  }
  if (a < 0.01) discard; gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * 0.85);
}` });
}
function fiamma(L, x, y, z, h, w) {
  materiaFuoco(); const b = L._b('fuoco'), n0 = b.p.length / 3, q = V(x, y, z).applyMatrix4(L.base), c = Math.abs(Math.sin(q.x * 12.9 + q.z * 78.2 + q.y * 3.7) * 43758.5) % 1;
  for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { b.p.push(q.x, q.y, q.z); b.n.push(0, 1, 0); b.u.push(u, v); b.c.push(h / 4, w / 4, c); } b.ix.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
}
{ const prima = LottoFine.prototype.add; LottoFine.prototype.add = function (mat, geo, col, p, s, r) {
  if (mat === 'luce' && geo === 'cono' && [0xff8a2c, 0xff9a3c, 0xffd368, 0xffe08a].includes(col)) { if (col === 0xffd368 || col === 0xffe08a) { this.segna(this.fuochi, p); return this; } const w = Math.max(s[0], s[2]) * 3.6, h = Math.max(0.36, s[1] * 1.7); fiamma(this, p[0], p[1] - s[1] * 0.54, p[2], h, w); fiamma(this, p[0] + w * 0.12, p[1] - s[1] * 0.54, p[2] + w * 0.08, h * 0.72, w * 0.7); return this; }
  if (mat === 'luce' && geo === 'sfera' && s[0] > 0.3 && s[1] > 0.1) { for (const [k, q, z] of [[-0.42, 0.8, 0], [0.38, 0.9, 0.02], [0, 1.15, -0.04]]) fiamma(this, p[0] + k * s[0], p[1] - s[1], p[2] + z, s[1] * 2.2 * q, s[0] * 1.15); return this; } // la bocca di un forno
  if (mat === 'luce' && geo === 'ott' && col === 0xffc95a) { this.segna(this.fiamme, p); fiamma(this, p[0], p[1] - s[1] * 1.05, p[2], Math.min(0.28, s[1] * 2.7), s[1] * 1.25); return this; }
  return prima.call(this, mat, geo, col, p, s, r); }; }
