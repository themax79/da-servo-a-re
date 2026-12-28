// ANTICO: il diario come un libro del Seicento. Carta invecchiata, cuoio con i fregi d'oro, iniziali disegnate. Tutto dipinto qui, una volta sola, la prima volta che il libro si apre.
const ANTICO = {
  caso(n) { let s = n; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; },
  foglio(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h, this.caso(7)); return c; },
  // la carta di stracci: macchie d'umido, fibre, puntini di ruggine, bordi bruniti
  get carta() {
    return this._carta || (this._carta = this.foglio(420, 560, (g, w, h, R) => {
      g.fillStyle = '#eedfb8'; g.fillRect(0, 0, w, h);
      const alone = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.7, `rgba(${c},${a * 0.55})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
      for (let i = 0; i < 46; i++) alone(R() * w, R() * h, 30 + R() * 90, R() < 0.5 ? '255,248,222' : '176,132,70', 0.05 + R() * 0.07);
      for (let i = 0; i < 26; i++) { const l = Math.floor(R() * 4), t = R(); alone(l === 0 ? 0 : l === 1 ? w : t * w, l === 2 ? 0 : l === 3 ? h : t * h, 26 + R() * 52, '120,74,26', 0.1 + R() * 0.12); }
      g.lineWidth = 0.6; for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, a = R() * 6.3, l = 4 + R() * 11; g.strokeStyle = R() < 0.5 ? 'rgba(120,84,40,.13)' : 'rgba(255,250,230,.2)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      for (let y = 6; y < h; y += 7) { g.fillStyle = 'rgba(130,95,50,.045)'; g.fillRect(0, y, w, 1); } // le vergelle: i fili del setaccio
      for (let i = 0; i < 34; i++) alone(R() * w, R() * h, 1.5 + R() * 3.5, '130,72,24', 0.2 + R() * 0.2);
      for (const [x0, y0, x1, y1] of [[0, 0, 34, 0], [w, 0, w - 34, 0], [0, 0, 0, 34], [0, h, 0, h - 34]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(110,66,22,.34)'); q.addColorStop(0.35, 'rgba(130,84,34,.12)'); q.addColorStop(1, 'rgba(130,84,34,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    }));
  },
  // il cuoio di vitello: grana, venature, bordi consumati
  pelle(g, w, h, R) {
    const q = g.createRadialGradient(w / 2, h * 0.42, w * 0.1, w / 2, h / 2, h * 0.72); q.addColorStop(0, '#7c3f20'); q.addColorStop(0.7, '#5c2a15'); q.addColorStop(1, '#3a180b'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { const x = R() * w, y = R() * h, r = 0.6 + R() * 1.7; g.fillStyle = R() < 0.55 ? `rgba(28,10,4,${0.08 + R() * 0.16})` : `rgba(205,135,80,${0.03 + R() * 0.09})`; g.beginPath(); g.ellipse(x, y, r, r * 0.6, R() * 3, 0, 7); g.fill(); }
    g.lineWidth = 0.7; for (let i = 0; i < 46; i++) { let x = R() * w, y = R() * h; g.strokeStyle = `rgba(24,8,2,${0.12 + R() * 0.16})`; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += (R() - 0.5) * 34, y += (R() - 0.5) * 34); g.stroke(); }
    for (let i = 0; i < 150; i++) { const l = Math.floor(R() * 4), t = R(), d = R() * 7; g.fillStyle = `rgba(214,160,104,${0.07 + R() * 0.17})`; g.beginPath(); g.ellipse(l === 0 ? d : l === 1 ? w - d : t * w, l === 2 ? d : l === 3 ? h - d : t * h, 2 + R() * 8, 1 + R() * 2.4, l < 2 ? 1.57 : 0, 0, 7); g.fill(); }
  },
  get cuoio() { return this._cuoio || (this._cuoio = this.foglio(300, 400, (g, w, h, R) => this.pelle(g, w, h, R))); },
  // il piatto davanti: doppio filetto, gigli agli angoli, cornice di volute intorno al titolo
  get piatto() {
    return this._piatto || (this._piatto = this.foglio(480, 640, (g, w, h, R) => {
      this.pelle(g, w, h, R); const giglio = new Path2D('M0-22C5-15 6-9 3-2 9-10 18-9 18-1 18 5 12 6 10 3 12 0 8-2 5 3L4 6H7V10H4L6 20 0 26-6 20-4 10H-7V6H-4L-5 3C-8-2-12 0-10 3-12 6-18 5-18-1-18-9-9-10-3-2-6-9-5-15 0-22z');
      const oro = (f, l) => { for (const [d, c] of [[1.2, 'rgba(24,8,2,.75)'], [0, '#d9ab4c']]) { g.save(); g.translate(d, d); g.strokeStyle = g.fillStyle = c; g.lineWidth = l || 2; f(); g.restore(); } };
      oro(() => { g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 1; g.strokeRect(27, 27, w - 54, h - 54); g.strokeRect(74, 74, w - 148, h - 148); g.lineWidth = 2.4; g.strokeRect(80, 80, w - 160, h - 160); }, 3);
      oro(() => { // la fascia fra i due filetti: una voluta che si ripete
        for (const [x0, y0, a, l] of [[74, 50, 0, w - 148], [74, h - 50, 0, w - 148], [50, 74, 1.5708, h - 148], [w - 50, 74, 1.5708, h - 148]]) { g.save(); g.translate(x0, y0); g.rotate(a); const n = Math.round(l / 41), p = l / n; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(i * p, 0); g.bezierCurveTo(i * p + p * 0.3, s * 17, i * p + p * 0.85, s * 15, i * p + p * 0.72, s * 3); g.stroke(); g.beginPath(); g.arc(i * p + p * 0.6, s * 5, 2.6, 0, 7); g.fill(); g.beginPath(); g.moveTo(i * p + p * 0.25, s * 9); g.quadraticCurveTo(i * p + p * 0.3, s * 19, i * p + p * 0.55, s * 17); g.stroke(); } g.restore(); }
      }, 1.8);
      oro(() => { for (const [x, y] of [[50, 50], [w - 50, 50], [50, h - 50], [w - 50, h - 50]]) { g.save(); g.translate(x, y); g.scale(0.82, 0.82); g.fill(giglio); g.restore(); } for (const [x, y, a] of [[w / 2, 128, 0], [w / 2, h - 128, Math.PI]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(1.2, 1.2); g.fill(giglio); g.restore(); } });
      oro(() => { for (const sx of [1, -1]) for (const sy of [1, -1]) { g.save(); g.translate(w / 2 + sx * (w / 2 - 84), h / 2 + sy * (h / 2 - 84)); g.scale(-sx, -sy); g.beginPath(); g.moveTo(4, 74); g.bezierCurveTo(8, 34, 34, 8, 74, 4); g.moveTo(16, 50); g.bezierCurveTo(40, 52, 48, 28, 32, 24); g.bezierCurveTo(20, 22, 20, 38, 30, 36); g.moveTo(50, 16); g.bezierCurveTo(60, 40, 84, 34, 80, 20); g.stroke(); g.restore(); } }, 2);
    }));
  },
  indirizzo(c) { return `url(${c.toDataURL('image/jpeg', 0.86)})`; },
  prepara() { if (this.pronto) return; this.pronto = true; const s = document.documentElement.style; s.setProperty('--carta-antica', this.indirizzo(this.carta)); s.setProperty('--cuoio', this.indirizzo(this.cuoio)); s.setProperty('--piatto', this.indirizzo(this.piatto)); },
  // Le iniziali: una maiuscola scritta a penna, piu' grande e attaccata alla parola, con riccioli d'oro e foglioline attorno
  // un tralcio d'oro: gambo che gira attorno alla lettera, spirali con foglie dalle due parti, boccioli rossi e un fiore
  ...(() => {
    const n = v => +v.toFixed(1), O = '#b27c26', R = '#8e1f2c', V = '#4d6a35';
    const giro = (x, y, r, a, verso, giri = 1.5) => { let d = ''; const c = [x - Math.cos(a) * r, y - Math.sin(a) * r], N = 22; for (let i = 0; i <= N; i++) { const t = i / N, q = a + verso * t * giri * 6.283, k = r * (1 - 0.84 * t); d += (i ? 'L' : 'M') + n(c[0] + Math.cos(q) * k) + ' ' + n(c[1] + Math.sin(q) * k); } return [d, c]; };
    const foglia = (x, y, a, l) => { const c = Math.cos(a), s = Math.sin(a), p = l * 0.34; return `M${n(x)} ${n(y)}Q${n(x + c * l * 0.45 - s * p)} ${n(y + s * l * 0.45 + c * p)} ${n(x + c * l)} ${n(y + s * l)}Q${n(x + c * l * 0.45 + s * p)} ${n(y + s * l * 0.45 - c * p)} ${n(x)} ${n(y)}z`; };
    const palla = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
    const fiore = (x, y, r) => [0, 1, 2, 3, 4].map(i => palla(x + Math.cos(i * 1.2566 - 1.57) * r, y + Math.sin(i * 1.2566 - 1.57) * r, n(r * 0.66))).join('');
    const disegna = (viste, cl, gambi, spirali, foglie, bacche, fiori) => { const S = spirali.map(q => giro(...q)); return `<svg${cl} viewBox="${viste}" aria-hidden="true"><path fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round" d="${gambi}"/><path fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" d="${S.map(q => q[0]).join('')}"/><path fill="${V}" d="${foglie.filter((q, i) => i % 3 === 1).map(q => foglia(...q)).join('')}"/><path fill="${O}" d="${foglie.filter((q, i) => i % 3 !== 1).map(q => foglia(...q)).join('')}"/><path fill="${R}" d="${S.map(q => palla(...q[1], 1.9)).join('') + bacche.map(q => palla(...q)).join('') + fiori.map(q => fiore(...q)).join('')}"/><path fill="#e9c35c" d="${fiori.map(q => palla(q[0], q[1], n(q[2] * 0.6))).join('')}"/></svg>`; };
    return {
      svolazzo: disegna('0 0 100 100', '', 'M94 0C74-14 44-12 26-2 4 10-4 32 2 52 7 72 16 86 36 91 50 94 62 90 70 82',
        [[26, -2, 10, -1.2, 1], [8, 16, 11, -2.6, -1], [1, 40, 9, 0.3, 1], [4, 62, 10, 0, 1], [22, 86, 9, -1, 1, 1.4], [60, -11, 6, 1.4, -1, 1.3], [94, 0, 5, -0.8, 1, 1.3], [50, 93, 6, -1.3, 1, 1.3]],
        [[44, -10, -2.3, 13], [50, -11, -0.6, 12], [74, -9, 0.7, 11], [80, -7, -0.9, 10], [17, 5, 0.5, 12], [15, 7, -2.6, 13], [0, 30, 0.1, 12], [-1, 34, 2.7, 13], [2, 52, 0.4, 12], [3, 55, 2.6, 12], [9, 72, -0.5, 13], [11, 76, 2.5, 12], [30, 90, 2, 11], [36, 91, -0.6, 10], [60, 90, 0.7, 10]],
        [[70, 82, 2.3], [38, -19, 1.7], [-14, 24, 1.8], [-13, 66, 1.7], [18, 98, 1.6], [90, -13, 1.6]], [[-10, 47, 3.4], [66, -19, 3]]),
      fregio: disegna('0 0 240 26', ' class="fregio"', 'M6 14C30 2 44 24 66 13S96 6 110 13M234 14C210 2 196 24 174 13S144 6 130 13',
        [[6, 14, 5, -0.7, 1, 1.3], [234, 14, 5, 3.84, -1, 1.3], [40, 14, 6, 1.6, -1, 1.3], [200, 14, 6, 1.54, 1, 1.3], [82, 9, 5, -1.6, 1, 1.3], [158, 9, 5, -1.54, -1, 1.3]],
        [[24, 9, -0.9, 9], [52, 18, 0.5, 9], [62, 15, -1.1, 9], [94, 8, -0.8, 8], [100, 10, 0.9, 9], [216, 9, -2.24, 9], [188, 18, 2.64, 9], [178, 15, -2.04, 9], [146, 8, -2.34, 8], [140, 10, 2.24, 9]],
        [[110, 13, 1.7], [130, 13, 1.7]], [[120, 13, 4]])
    };
  })(),
  iniziale(l, piccola) { return `<span class="cap${piccola ? ' piccola' : ''}">${this.svolazzo}<i>${l}</i></span>`; },
  adorna(b) { // mette le iniziali ai titoli e alle voci; quelle dei capitoli sono piu' piccole, le altre solo lettere rosse piu' grandi
    return b.replace(/^<h2>([^<&])([^<]*)<\/h2>/, (t, l, r) => `<h2 aria-label="${l + r}">${this.iniziale(l)}${r}</h2>${this.fregio}`)
      .replace(/^(<div class="voce"[^>]*>)<b>(\d+)\. ([^<&])([^<]*)<\/b>/, (t, d, n, l, r) => `${d}<b class="capitolo">${this.iniziale(l, true)}${r}<small>Capitolo ${n}</small></b>`)
      .replace(/^(<div class="voce[^>]*>(?:<span>)?)<b>([^<&])/, (t, d, l) => `${d}<b><span class="rubrica">${l}</span>`);
  }
};
