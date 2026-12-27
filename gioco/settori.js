// SETTORI: le cose lontane si disegnano semplici. Giardini, cortili e villaggio sono pochi oggetti enormi: qui si dividono in riquadri di otto metri, e ogni riquadro
// ha cinque finezze (gli stessi punti, sempre meno triangoli). Quale si usa dipende dalla distanza e dallo schermo (DISSOLVI.schermo). Due copie si danno il cambio
// e l'una sfuma nell'altra, cosi' il passaggio non si vede. I conti lunghi li fa un operaio; finche' non sono pronti si vede tutto intero, come prima.
function calcolaSettori({ P, N, I }) { // -> per ogni finezza l'elenco dei triangoli, riquadro per riquadro
  const LATO = 8, n = P.length / 3; if (!I) { I = new Uint32Array(n); for (let i = 0; i < n; i++) I[i] = i; } const nt = I.length / 3, chi = new Map(), C = [], di = new Uint16Array(nt);
  for (let t = 0; t < nt; t++) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, x = Math.floor((P[a] + P[b] + P[c]) / 3 / LATO), z = Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / LATO), k = (x + 500) * 1000 + z + 500; let q = chi.get(k); if (q === undefined) { chi.set(k, q = C.length); C.push([x * LATO, z * LATO]); } di[t] = q; }
  // le due facce di una cosa sottile restano separate, altrimenti sparirebbe; e le facce piane restano separate dagli smussi, altrimenti pietre e cornici sembrerebbero gonfie
  const piana = new Uint8Array(n); for (let t = 0; t < nt; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], u = (p, q) => N[p * 3] * N[q * 3] + N[p * 3 + 1] * N[q * 3 + 1] + N[p * 3 + 2] * N[q * 3 + 2] > 0.998, l = (p, q) => Math.hypot(P[p * 3] - P[q * 3], P[p * 3 + 1] - P[q * 3 + 1], P[p * 3 + 2] - P[q * 3 + 2]); if (u(a, b) && u(b, c) && Math.max(l(a, b), l(b, c), l(c, a)) > 0.22) piana[a] = piana[b] = piana[c] = 1; }
  const verso = (i, passo) => { const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2]; if (passo < 0.1) return piana[i] ? 8 + Math.round(x * 2) * 25 + Math.round(y * 2) * 5 + Math.round(z * 2) + 62 : (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 4 : 0); const X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z), a = Y > X && Y > Z ? 1 : X > Z ? 0 : 2; return a * 2 + ((a === 1 ? y : a ? z : x) > 0 ? 1 : 0); };
  const celle = new Float32Array(C.flat()), livelli = [], capo = new Uint32Array(n);
  for (const passo of [0, 0.04, 0.1, 0.18, 0.34]) {
    if (passo) { // in ogni quadretto un punto per direzione, tutti il piu' vicino possibile allo stesso posto: cosi' non restano ne' fessure ne' schegge
      const M = new Map(), A = new Map(), s = 1 / passo, K = new Float64Array(n), lontano = (i, a) => (P[i * 3] - P[a * 3]) ** 2 + (P[i * 3 + 1] - P[a * 3 + 1]) ** 2 + (P[i * 3 + 2] - P[a * 3 + 2]) ** 2;
      for (let i = 0; i < n; i++) { const c = (Math.round((P[i * 3] + 600) * s) * 2048 + Math.round((P[i * 3 + 1] + 10) * s)) * 32768 + Math.round((P[i * 3 + 2] + 600) * s); let a = A.get(c); if (a === undefined) A.set(c, a = i); const k = K[i] = c * 256 + verso(i, passo), v = M.get(k); if (v === undefined || lontano(i, a) < lontano(v, a)) M.set(k, i); }
      for (let i = 0; i < n; i++) capo[i] = M.get(K[i]);
    } else for (let i = 0; i < n; i++) capo[i] = i;
    const quanti = new Uint32Array(C.length + 1), vivo = t => { const a = capo[I[t * 3]], b = capo[I[t * 3 + 1]], c = capo[I[t * 3 + 2]]; if (a === b || b === c || a === c) return false; if (!passo) return true; const m = (passo * 0.3) ** 2, l = (p, q) => (P[p * 3] - P[q * 3]) ** 2 + (P[p * 3 + 1] - P[q * 3 + 1]) ** 2 + (P[p * 3 + 2] - P[q * 3 + 2]) ** 2; return l(a, b) > m && l(b, c) > m && l(c, a) > m; }; for (let t = 0; t < nt; t++) if (vivo(t)) quanti[di[t] + 1] += 3; for (let i = 1; i < quanti.length; i++) quanti[i] += quanti[i - 1];
    const ix = new Uint32Array(quanti[C.length]), dove = quanti.slice(); for (let t = 0; t < nt; t++) if (vivo(t)) { const o = dove[di[t]]; for (let j = 0; j < 3; j++) ix[o + j] = capo[I[t * 3 + j]]; dove[di[t]] += 3; } livelli.push({ ix, da: quanti });
  }
  return { celle, livelli };
}
const SETTORI = {
  LATO: 8, SOGLIE: [14, 30, 60, 125], lista: [], n: 0,
  prepara() { // una volta sola, quando i luoghi all'aperto sono costruiti
    this.fatto = true; const no = /tegole|ardesia|chioma|foglieF|fiori|erba|acqua|vetri/; for (const k in FUORI.gruppi) { const q = FUORI.gruppi[k], L = []; q.bella.traverse(m => { const g = m.geometry; if (!m.isMesh || m.userData.busto || m.isInstancedMesh || m.isSkinnedMesh || Array.isArray(m.material) || m.material.isShaderMaterial || !g.attributes.normal || (g.index ? g.index.count : g.attributes.position.count) < 18000) return; const nome = Object.keys(MAT).find(n => MAT[n] === m.material) || ''; if (!no.test(nome) && m.material.transparent !== true) L.push(m); }); this.unisci(q, k); for (const m of L) this.lista.push({ m, gruppo: k, stato: 'attesa' }); }
    if (BE.gruppo) { // nella Galleria le dorature lontane, ma solo nella grafica Media: nella Bella e nel ballo in VR restano intere
      const via = new Set([...BE.minuti, ...BE.busti, ...(BE.stazioni || []).flatMap(s => [s.v, s.l])]), giu = o => { if (via.has(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && [MAT.b_oro, MAT.b_mBruno, MAT.b_statua, MAT.b_tinta].includes(o.material) && o.geometry.attributes.normal && (o.geometry.index ? o.geometry.index.count : 0) >= 9000) this.lista.push({ m: o, gruppo: 'galleria', stato: 'attesa' }); for (const c of o.children) giu(c); }; giu(BE.gruppo);
    }
  },
  unisci(q, k) { // statue e vasi erano un disegno per ciascuno: diventano uno solo per materiale. Finche' non e' pronto restano quelli di prima
    const M = new Map(); for (const b of q.busti) if (b.userData.busto[2] && b.geometry.index) { if (!M.has(b.material)) M.set(b.material, []); M.get(b.material).push(b); }
    for (const [mat, B] of M) {
      let n = 0, t = 0; for (const b of B) { n += b.geometry.attributes.position.count; t += b.geometry.index.count; } const g = new THREE.BufferGeometry(), ix = new Uint32Array(t); let n0 = 0, t0 = 0; for (const a of ['position', 'normal', 'uv', 'color']) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * B[0].geometry.attributes[a].itemSize), B[0].geometry.attributes[a].itemSize));
      for (const b of B) { const o = b.geometry.clone().applyMatrix4(b.matrix); for (const a in g.attributes) { const d = g.attributes[a], c = o.attributes[a]; for (let i = 0; i < c.count; i++) for (let j = 0; j < d.itemSize; j++) d.array[(n0 + i) * d.itemSize + j] = c.getComponent(i, j); } for (let i = 0; i < o.index.count; i++) ix[t0 + i] = o.index.array[i] + n0; n0 += o.attributes.position.count; t0 += o.index.count; }
      g.setIndex(new THREE.BufferAttribute(ix, 1)); const m = new THREE.Mesh(g, mat); m.visible = false; m.matrixAutoUpdate = false; q.bella.add(m); this.lista.push({ m, gruppo: k, stato: 'attesa', q0: q, mat });
    }
  },
  subentra(s) { // la copia unita prende il posto dei pezzi separati
    const q = s.q0, via = q.busti.filter(b => b.material === s.mat || (b.userData.sfO && b.userData.sfO[0] === s.mat)); for (const c of q.coppie || []) DISSOLVI.ferma(c); for (const b of via) b.visible = false; q.busti = q.busti.filter(b => !via.includes(b)); q.coppie = null;
  },
  async chiedi(s) { const g = s.m.geometry; s.stato = 'chiesto'; const f = a => (a.isInterleavedBufferAttribute || a.array.length !== a.count * 3 ? null : a.array), P = f(g.attributes.position), N = f(g.attributes.normal); if (!P || !N) { s.stato = 'no'; return; } const p = OPERAI.chiedi('settori', { P, N, I: g.index && g.index.array }); if (!p) { s.stato = 'no'; return; } const e = await p; if (!e) { s.stato = 'no'; return; } this.monta(s, e); },
  monta(s, e) {
    const m = s.m, g = m.geometry; Object.assign(s, e); s.scelte = new Uint8Array(e.celle.length / 2).fill(9); s.copie = [0, 1].map(() => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); const a = new THREE.BufferAttribute(new Uint32Array(e.livelli[0].ix.length), 1); a.setUsage(THREE.DynamicDrawUsage); q.setIndex(a); q.setDrawRange(0, 0); if (!g.boundingSphere) g.computeBoundingSphere(); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; const o = new THREE.Mesh(q, m.material); o.matrixAutoUpdate = false; o.matrix.copy(m.matrix); o.matrixWorldNeedsUpdate = true; o.frustumCulled = m.frustumCulled; o.renderOrder = m.renderOrder; o.visible = false; m.parent.add(o); return o; });
    s.q = { v: { intero: s.q0 ? [] : [m], 0: [s.copie[0]], 1: [s.copie[1]] }, dura: 0.8, ora: 'intero' }; DISSOLVI.note.add(s.q); s.turno = 0; s.x = 1e9; s.stato = 'pronto'; if (s.q0) { this.subentra(s); s.subito = true; }
  },
  livello(d, prima) { const T = this.SOGLIE; let i = 0; while (i < T.length && d > T[i] * (prima <= i ? 1.12 : 1)) i++; return i; },
  posa(s, x, z, k) { // sceglie le finezze; se qualcosa cambia, riempie la copia nascosta e le da' il cambio
    if (s.q.da !== undefined || (Math.abs(x - s.x) + Math.abs(z - s.z) < 1.2 && Math.abs(k - s.k) < 0.06)) return false; const { celle, livelli, scelte } = s, L = this.LATO; let nuovo = false; s.x = x; s.z = z; s.k = k;
    for (let i = 0; i < scelte.length; i++) { const X = celle[i * 2], Z = celle[i * 2 + 1], d = k * Math.hypot(Math.max(0, X - x, x - X - L), Math.max(0, Z - z, z - Z - L)), v = this.livello(d, scelte[i]); if (v !== scelte[i]) { scelte[i] = v; nuovo = true; } } if (!nuovo) return false;
    const o = s.copie[s.turno], a = o.geometry.index; let n = 0; for (let i = 0; i < scelte.length; i++) { const { ix, da } = livelli[scelte[i]]; a.array.set(ix.subarray(da[i], da[i + 1]), n); n += da[i + 1] - da[i]; } a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; o.geometry.setDrawRange(0, n); DISSOLVI.scegli(s.q, String(s.turno), s.subito); s.subito = false; s.turno = 1 - s.turno; return true;
  },
  passo() {
    if (!GRAFICA.bella || !FUORI.fatti) return; if (!this.fatto) this.prepara(); this.n++;
    if (!this.lista.some(s => s.stato === 'chiesto')) { const s = this.lista.find(s => s.stato === 'attesa' && (s.gruppo !== 'galleria' || (GRAFICA.ora === 'media' && !VR.attiva))); if (s) this.chiedi(s); }
    // da dentro si guarda attraverso i vetri: il fondo e' piu' semplice, e affacciandosi alla finestra torna ricco a poco a poco
    const kG = DISSOLVI.schermo; let k = DISSOLVI.schermo / DISSOLVI.cala * (GRAFICA.ora === 'media' ? DISSOLVI.MEDIA : 1); /* qui il passaggio sfuma gia' da solo: si va diritti alla misura giusta, senza rifare tutto a ogni gradino */ const r = stanzaOra; if (r && !r.fuori) { const d = Math.min(G.x - r.x0, r.x1 - G.x, G.z - r.z0, r.z1 - G.z); k *= 1 + 0.8 * liscia(1.2, 4.5, d); }
    for (let i = 0; i < this.lista.length; i++) { const s = this.lista[(i + this.n) % this.lista.length]; if (s.stato === 'pronto' && s.gruppo === 'galleria') { if (GRAFICA.ora !== 'media' || VR.attiva) { if (s.q.ora !== 'intero' && s.q.da === undefined) { DISSOLVI.scegli(s.q, 'intero'); s.x = 1e9; s.scelte.fill(9); } } else if (GRUPPI.galleria.visible) this.posa(s, G.x, G.z, kG); continue; } if (s.stato === 'pronto' && GRUPPI[s.gruppo].visible && this.posa(s, G.x, G.z, k) && !DISSOLVI.salto) break; } // al massimo uno per immagine
  }
};
