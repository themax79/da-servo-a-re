// VOLTO: il viso che si muove davvero, per tutti gli adulti. La bocca segue la voce registrata, gli occhi si spostano, sopracciglia, guance e palpebre accompagnano.
// Solo la figura dettagliata, da vicino: si spostano i pochi punti del viso, tutto il resto non costa niente.
const VOLTO = {
  CANALI: ['largo', 'tondo', 'sorriso', 'stringe', 'su', 'cruccio'], LONTANO: 2.8,
  prepara(f) { const s = this.aPezzi(f); let r; do r = s.next(); while (!r.done); return r.value; }, // tutto subito
  *aPezzi(f) { // un pezzo per immagine, cosi' avvicinandosi non c'e' nessuno scatto; per ogni punto del viso, quanto lo sposta ogni movimento
    const g = f.vicino.geometry, P = g.attributes.position.array, N = g.attributes.fin.array, F = forma(f.o), uomo = !F.dama, by = uomo ? altoU(F, 0.0508) : altoD(F, F.by), m = (uomo ? 0.0236 : 0.0212) * F.bocca, ri = (uomo ? 0.0062 : 0.008) * F.occhi, oy = uomo ? 0.122 : 0.1229, curva = uomo ? [0.0256 * F.occhi, 0.0256 * F.occhi] : [0.074, 0.0344], sc = uomo ? 1.25 : 1, q = (x, y, a, b, c, d) => Math.exp(-(((x - a) / c) ** 2) - ((y - b) / d) ** 2), I = [], K = [], O = []; let da = Infinity, a = 0, fatti = 0;
    for (let v = 0; v < P.length / 3; v++) { if (v % 4000 === 3999) yield; if (I.length - fatti > 350) { fatti = I.length; yield; }
      const X = P[v * 3], h = P[v * 3 + 1] - MENTO, z = P[v * 3 + 2], x = Math.abs(X), s = X < 0 ? -1 : 1; if (h < 0 || h > 0.172 || z < 0.03 || x > 0.066 || z > 0.14) continue;
      const fx = N[v * 2] / 255, fy = N[v * 2 + 1] / 255; if (f.o.argento && fy > 0.9) continue; /* la maschera d'argento e' rigida: non segue le espressioni */ const pelo = fy > 0.02 || Math.abs(fx - 0.6) < 0.01; if (pelo && !(h > 0.108 && h < (uomo ? 0.156 : 0.137) && x < 0.056 && z > 0.055) && !(uomo && h < 0.076 && z > 0.05)) continue; // i capelli no, le ciglia si'
      if (fx < 0.1) { const r = Math.hypot(x - F.ox, h - oy) / ri; if (r > 2.9) continue; O.push(v, liscia(2.1, 1.15, r), X - s * F.ox, h - oy); da = Math.min(da, v); a = Math.max(a, v); continue; }
      const B = q(x, h, 0, by, m * 1.25, 0.013), A = q(x, h, m, by + 0.002, 0.011, 0.012), G = sc * q(x, h, 0.036, 0.088, 0.016, 0.017), sopra = liscia(-0.001, 0.003, h - by), C = q(x, h, 0.03, 0.146, 0.026, 0.017) * liscia(0.1305, 0.139, h), D = q(x, h, 0.011, 0.141, 0.012, 0.012) * liscia(0.13, 0.138, h), giu = q(x, h, F.ox, 0.1135, 0.019, 0.007) * liscia(0.121, 0.1165, h);
      const c = [s * 0.0042 * A, 0.0004 * A, -0.0014 * A, -X * 0.34 * B, 0, 0.0052 * B, s * (0.0034 * A + 0.0006 * G), (uomo ? 0.003 : 0.0014) * A + 0.0016 * G + 0.0015 * giu, -0.0012 * A + 0.0024 * G, 0, (sopra ? -0.0007 * sopra : 0.0007) * B, -0.0011 * B, 0, 0.0052 * C, 0.0004 * C, -s * 0.0024 * D * liscia(0.002, 0.008, x), -0.0022 * D, 0.0008 * D];
      if (f.o.argento) { const e = Math.min(1, x / 0.06), sotto = 0.08 + 0.022 * e ** 1.5, sopra1 = 0.168 - 0.012 * e * e, fermo = 1 - liscia(sotto - 0.014, sotto - 0.002, h) * liscia(sopra1 + 0.01, sopra1 + 0.002, h); for (let k = 0; k < 18; k++) c[k] *= fermo; } // e sotto la maschera la pelle sta ferma, se no la buca
      if (c.every(k => Math.abs(k) < 0.00004)) continue; I.push(v); for (const k of c) K.push(k); da = Math.min(da, v); a = Math.max(a, v);
    }
    g.attributes.position.setUsage(THREE.DynamicDrawUsage); return f.volto = { g, curva, giro: uomo ? 0.6 : 1, I, K, O, base: P.slice(da * 3, a * 3 + 3), da, a, p: { largo: 0, tondo: 0, sorriso: 0, stringe: 0, su: 0, cruccio: 0, apre: 0, ox: 0, oy: 0 }, prima: null, forte: 0.05, medio: 0.3, colpo: 0, occhiata: 0.5, mx: 0, my: 0, piega: 0, spalle: 0 };
  },
  voce(g, w) { // che cosa si sente adesso: forza della voce e quanto e' chiara (i, e, s) o cupa (o, u)
    const v = VOCI.suona; if (!v || !v.a || !v.o || v.o.g !== g) return null; const R = v.a.sampleRate, D = v.a.getChannelData(0), t = (performance.now() - VOCI.finisce) / 1000 + v.a.duration + 0.035, n = Math.round(R * 0.03), i0 = Math.round(t * R) - (n >> 1); if (i0 < 1 || i0 + n >= D.length) return { e: 0, k: 0 };
    let l = 0, basso = 0, tot = 0; const c = 1 - Math.exp(-2 * Math.PI * 950 / R); for (let i = i0; i < i0 + n; i++) { const x = D[i]; l += (x - l) * c; basso += l * l; tot += x * x; }
    const e = Math.sqrt(tot / n); w.forte = Math.max(e, w.forte * 0.9985, 0.02); return { e: e / w.forte, k: tot > 1e-9 ? 1 - Math.min(1, basso / tot) : 0 };
  },
  passo(g, f, dt, parla, d) {
    if (!f.vicino || !f.vicino.visible || d > this.LONTANO) return; const g0 = f.vicino.geometry; if (!f.volto || f.volto.g !== g0) { if (!f.lavoro || f.lavoro.g !== g0) f.lavoro = { g: g0, s: this.aPezzi(f) }; if (!f.lavoro.s.next().done) return; f.lavoro = null; } const w = f.volto, p = w.p, t = f.t, B = f.ossa, va = (k, a, r) => { p[k] += (a - p[k]) * Math.min(1, dt * r); }, vicina = liscia(this.LONTANO, 2, d); let q = parla ? this.voce(g, w) : null;
    if (parla && !q) { const s = Math.max(0, Math.sin(t * 13) * 0.6 + Math.sin(t * 7.3) * 0.5); q = { e: s, k: 0.3 + 0.25 * Math.sin(t * 5.1) }; } // senza voce registrata: sillabe inventate
    if (q) {
      const e = q.e; if (e > 0.12) w.medio += (q.k - w.medio) * Math.min(1, dt * 2); const chiaro = Math.max(-1, Math.min(1, (q.k - w.medio) * 4.5)), suona = liscia(0.05, 0.25, e);
      va('apre', Math.pow(e, 0.8) * (1 - 0.45 * Math.max(0, chiaro)), 24); va('largo', suona * Math.max(0, chiaro), 16); va('tondo', suona * Math.max(0, -chiaro) * 0.9, 14); va('stringe', liscia(0.13, 0.04, e), 20);
      if (e > 0.72 && w.colpo < -0.7) w.colpo = 0.55; // la parola che pesa: sopracciglia su, un cenno del capo
    } else { va('apre', 0, 12); va('largo', 0, 7); va('tondo', 0, 7); va('stringe', 0, 5); }
    w.colpo -= dt; const accento = w.colpo > 0 ? Math.sin(w.colpo / 0.55 * Math.PI) : 0, umore = 0.5 + 0.5 * Math.sin(t * 0.43 + 1); va('su', 0.75 * accento + (parla ? 0.12 : 0.16 * umore), 9); va('sorriso', parla ? 0.18 + 0.3 * umore : 0.42 + 0.38 * umore, 2.5); va('cruccio', parla ? 0.55 * (1 - umore) * (1 - accento) : 0, 3);
    if ((w.occhiata -= dt) < 0) { const via = parla && Math.random() < 0.3 && Math.abs(w.mx) < 0.5; w.mx = via ? (Math.random() < 0.5 ? -1 : 1) * (0.6 + 0.4 * Math.random()) : (Math.random() - 0.5) * 0.24; w.my = via ? -0.35 + 0.8 * Math.random() : (Math.random() - 0.5) * 0.2; w.occhiata = via ? 0.35 + 0.5 * Math.random() : 0.5 + 1.6 * Math.random(); } // ti guarda negli occhi; ogni tanto, cercando una parola, guarda altrove
    va('ox', w.mx, 32); va('oy', w.my, 32);
    B[OS.mandibola].rotation.x = p.apre * 0.15; w.piega += ((parla ? 0.05 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.1) : 0.035 * Math.sin(t * 0.5)) - w.piega) * Math.min(1, dt * 3); B[OS.testa].rotation.x += 0.045 * accento; B[OS.testa].rotation.z += w.piega; B[OS.testa].rotation.y += 0.05 * p.ox;
    // il collo accompagna la testa, le spalle respirano e salgono un poco con la parola che pesa
    B[OS.busto].rotation.y += 0.16 * (f.gira || 0); B[OS.testa].rotation.y -= 0.16 * (f.gira || 0); B[OS.busto].rotation.z -= 0.3 * w.piega; w.spalle += (accento - w.spalle) * Math.min(1, dt * 6); for (const [i, s] of [[OS.spallaS, 1], [OS.spallaD, -1]]) { const r = B[i].userData.riposo; B[i].position.y = r.y + (0.0032 * Math.sin(t * 1.5) + 0.006 * w.spalle + s * 0.05 * w.piega) * vicina; }
    this.sposta(w, vicina);
  },
  sposta(w, forza) {
    const p = w.p, k = this.CANALI.map(c => p[c] * forza), dx = p.ox * 0.0029 * w.giro * forza, dy = p.oy * 0.0016 * w.giro * forza, ora = [...k, dx * 300, dy * 300]; if (w.prima && ora.every((v, i) => Math.abs(v - w.prima[i]) < 0.006)) return; w.prima = ora;
    const A = w.g.attributes.position, P = A.array, b = w.base, o0 = w.da * 3, K = w.K, I = w.I, O = w.O;
    for (let j = 0, n = 0; j < I.length; j++, n += 18) { const i = I[j] * 3; let x = b[i - o0], y = b[i - o0 + 1], z = b[i - o0 + 2]; for (let c = 0; c < 6; c++) { const q = k[c]; x += q * K[n + c * 3]; y += q * K[n + c * 3 + 1]; z += q * K[n + c * 3 + 2]; } P[i] = x; P[i + 1] = y; P[i + 2] = z; }
    for (let j = 0; j < O.length; j += 4) { const i = O[j] * 3, q = O[j + 1], X = O[j + 2], Y = O[j + 3], u = dx * q, v = dy * q; P[i] = b[i - o0] + u; P[i + 1] = b[i - o0 + 1] + v; P[i + 2] = b[i - o0 + 2] - ((X + u) ** 2 - X * X) / w.curva[0] - ((Y + v) ** 2 - Y * Y) / w.curva[1]; } // l'iride scivola sul bulbo
    if (A.addUpdateRange) { A.clearUpdateRanges(); A.addUpdateRange(o0, b.length); } else if (A.updateRange) { A.updateRange.offset = o0; A.updateRange.count = b.length; } A.needsUpdate = true;
  }
};
