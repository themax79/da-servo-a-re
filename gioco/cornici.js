// CORNICI: i listelli dorati delle pareti, modellati sopra quelli dipinti. Un orlo dipinto e' piu' sottile di un punto dello
// schermo e, muovendosi, si spezza a zigzag; uno modellato resta dritto. Misure in punti dei disegni di PARETI (512 x 1024).
const ORLI = { damascoApollo: [], damasco: [[8, 118, 496, 716, 13], [22, 872, 212, 104, 7], [278, 872, 212, 104, 7]], marmo: [[60, 140, 392, 210, 11], [60, 380, 392, 420, 11]], boiserie: [[24, 130, 208, 690, 10], [280, 130, 208, 690, 10], [44, 156, 168, 638, 4], [300, 156, 168, 638, 4], [22, 872, 212, 104, 7], [278, 872, 212, 104, 7]] };
const PROFILO_ORLO = [[-1, 0], [-0.62, 0.55], [-0.1, 0.75], [0.2, 0.42], [0.55, 1], [1, 0]];
const orliDi = r => { const m = matMuro(r), k = Object.keys(ORLI).find(q => m.startsWith(q)); return k ? ORLI[k] : null; };
// un listello dritto da a a b; dove c'e' un'apertura si interrompe, agli angoli si taglia a 45 gradi
function listello(L, dove, vert, fisso, a, b, verso, s, vuoti, solo) {
  let pezzi = [[a, b, true, true]]; const lo = fisso - s, hi = fisso + s, taglia = (p, x, y) => p.flatMap(([m, n, i, j]) => (y <= m || x >= n ? [[m, n, i, j]] : [...(x > m ? [[m, x, i, false]] : []), ...(y < n ? [[y, n, false, j]] : [])]));
  if (solo) { const [x0, x1, y0, y1] = solo, [f0, f1, t0, t1] = vert ? [x0, x1, y0, y1] : [y0, y1, x0, x1]; if (lo < f0 || hi > f1) return; pezzi = a >= t1 || b <= t0 ? [] : [[Math.max(a, t0), Math.min(b, t1), a >= t0, b <= t1]]; }
  for (const v of vuoti) { const [f0, f1, t0, t1] = vert ? [v.a, v.b, v.y0, v.y1] : [v.y0, v.y1, v.a, v.b]; if (hi > f0 && lo < f1) pezzi = taglia(pezzi, t0, t1); }
  const P = (t, o, d) => (vert ? dove(fisso + o * verso, t, d) : dove(t, fisso + o * verso, d));
  for (const [m, n, i, j] of pezzi) if (n - m > 0.02) for (let k = 0; k + 1 < PROFILO_ORLO.length; k++) { const [o0, d0] = PROFILO_ORLO[k], [o1, d1] = PROFILO_ORLO[k + 1], A1 = o => (i ? m - o * s : m), B = o => (j ? n + o * s : n), H = 0.15 + 0.004, q = [P(A1(o0), o0 * s, H + d0 * 0.026), P(B(o0), o0 * s, H + d0 * 0.026), P(B(o1), o1 * s, H + d1 * 0.026), P(A1(o1), o1 * s, H + d1 * 0.026)]; (vert ? verso > 0 : verso < 0) ? L.quad('oro', q[1], q[0], q[3], q[2], undefined, OROC) : L.quad('oro', q[0], q[1], q[2], q[3], undefined, OROC); }
}
function orliParete(L, r, e, dove, solo) {
  const orli = orliDi(r), I = infoParete(r, e), H = I.yt - I.yb, k = I.passo / 512, vuoti = [], Y = y => I.yb + (1 - y / 1024) * H; if (!orli) return;
  if (!solo) { for (const p of porteSulLato(r, e)) { const u = suLato(I.l, p.x, p.z), y = altezza(STANZE[p.a].fuori ? STANZE[p.b] : STANZE[p.a], p.x, p.z), m = p.seg ? -0.002 : 0.17; vuoti.push({ a: u - p.w / 2 - m, b: u + p.w / 2 + m, y0: y - 0.1, y1: y + p.h + m }); }
    const f = FINESTRE[r.id] && FINESTRE[r.id][e], g = FINTE[r.id]; if (f) for (const v of f.v) { const u = suLato(I.l, e === 'n' || e === 's' ? v : r.x0, e === 'n' || e === 's' ? r.z0 : v); { const m = e === 'e' ? VANO.largo + 0.1 : 0; vuoti.push({ a: u - f.w / 2 - m, b: u + f.w / 2 + m, y0: r.y + f.y - (m ? 0.1 : 0), y1: r.y + f.y + f.h + (m ? VANO.su + 0.1 : 0) }); }; } if (g && g[0] === e) for (const x of g[1]) { const u = suLato(I.l, x, 0); vuoti.push({ a: u - 1.22, b: u + 1.22, y0: r.y + 0.6, y1: r.y + 0.9 + Math.min(4.8, r.h - 1.4) }); } }
  for (let i = 0; i * I.passo < I.l.len - 0.1; i++) for (const [x, y, w, h, s] of orli) { const a = (i * 512 + x) * k, b = (i * 512 + x + w) * k, y0 = Y(y + h), y1 = Y(y), S1 = Math.max(0.018, s * k * 0.68); listello(L, dove, false, y0, a, b, -1, S1, vuoti, solo); listello(L, dove, false, y1, a, b, 1, S1, vuoti, solo); listello(L, dove, true, a, y0, y1, -1, S1, vuoti, solo); listello(L, dove, true, b, y0, y1, 1, S1, vuoti, solo); }
  const yf = Y(850.5), sf = Math.max(0.02, 4.5 * H / 1024); if (!solo) { const pieni = [[0.15, I.l.len - 0.15]]; for (const [a, b] of pieni) for (const [v, o] of [[yf, 1]]) listello(L, dove, false, v, a, b, o, sf * 1.15, vuoti); } else listello(L, dove, false, yf, solo[0] - 1, solo[1] + 1, 1, sf * 1.15, [], solo);
}
function orliSala(L, r) {
  if (r.rampa || r.fuori || r.segreta || !orliDi(r)) return; for (const e of 'nsoe') { const l = lato(r, e); orliParete(L, r, e, (u, y, d) => pt(l, u, y, d)); }
}
// i pannelli segreti portano con se' il loro pezzo di listello, cosi' la parete chiusa non tradisce nulla
function orliSegreti(id) {
  const r = STANZE[id]; if (r.segreta || r.fuori || r.rampa || !orliDi(r) || !MAT['s_' + id + '_oro']) return;
  for (const p of r.porte) if (p.seg && !p.specchio && p.ante[0]) { const e = 'nsoe'.split('').find(q => porteSulLato(r, q).includes(p)), I = infoParete(r, e), u = suLato(I.l, p.x, p.z), w = p.w - 0.006, y = altezza(r, p.x, p.z), L = new LottoFine(); if (id === 'guardie') { marmoSegreto(L, p, id); continue; } orliParete(L, r, e, (a, b, d) => [a - u + w / 2 + 0.012, b - y, d - 0.12], [u - w / 2, u + w / 2, y, y + p.h - 0.004]); if (!L.m.oro) continue; const m = L.gruppo('s_' + id + '_').children[0]; p.ante[0].o.add(m); SALE.decori.push(m); }
}
// Riflessi piu' larghi dove il rilievo cambia troppo in fretta: senza questo ori, selciati e tegole sfarfallano muovendosi.
// Da lontano il rilievo e' la media di tanti rilievi: piu' la media si accorcia, piu' la superficie va resa opaca.
THREE.ShaderChunk.normal_fragment_begin = 'float sparso = 0.0;\n' + THREE.ShaderChunk.normal_fragment_begin;
THREE.ShaderChunk.normal_fragment_maps = THREE.ShaderChunk.normal_fragment_maps.replace(/mapN\.xy \*= normalScale;/, 'sparso = clamp( 1.0 - length( mapN ) - 0.012, 0.0, 0.5 ); mapN.xy *= normalScale;');
THREE.ShaderChunk.lights_physical_fragment = THREE.ShaderChunk.lights_physical_fragment.replace('float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );', 'vec3 dxyR = max( abs( dFdx( normal ) ), abs( dFdy( normal ) ) ); float geometryRoughness = max( max( max( dxy.x, dxy.y ), dxy.z ), min( 0.7, max( 0.9 * max( max( dxyR.x, dxyR.y ), dxyR.z ), 1.5 * sqrt( sparso ) ) ) );');
// Ringhiere, balaustre e foglie sono ritagliate da un disegno: il bordo si sfuma invece di finire a scalini
THREE.ShaderChunk.alphatest_fragment = '#ifdef USE_ALPHATEST\n float bordoA = clamp( ( diffuseColor.a - alphaTest ) / max( fwidth( diffuseColor.a ), 0.0001 ) + 0.5, 0.0, 1.0 ); if ( bordoA < 0.02 ) discard; diffuseColor.a = bordoA;\n#endif';
THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace('#ifdef OPAQUE', '#if defined( OPAQUE ) && ! defined( USE_ALPHATEST )');
