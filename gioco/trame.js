// TRAME: tutte le superfici sono dipinte al volo su canvas.
let seme = 7;
const rnd = (a = 1, b) => { seme = (seme * 16807) % 2147483647; const v = seme / 2147483647; return b === undefined ? v * a : a + v * (b - a); };

function tela(w, h, disegna, opz = {}) {
  const c = document.createElement('canvas');
  const k = tela.scala || 1, g = c.getContext('2d', { willReadFrequently: true }); c.width = w * k; c.height = h * k; if (k !== 1) g.scale(k, k);
  disegna(g, w, h); // in memoria normale: Android svuota quella grafica quando il gioco e' in secondo piano
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = opz.fermo ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const ORO = '#c9973a', ORO_L = '#f3d684', ORO_S = '#7d5518';

function rumore(g, w, h, n, col, a, r) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rnd(a);
    g.fillStyle = col[Math.floor(rnd(col.length))];
    const s = rnd(r * 0.3, r);
    g.fillRect(rnd(w), rnd(h), s, s);
  }
  g.globalAlpha = 1;
}
function venature(g, x, y, w, h, base, vene, n) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) {
    g.strokeStyle = vene[Math.floor(rnd(vene.length))];
    g.globalAlpha = rnd(0.15, 0.6); g.lineWidth = rnd(0.6, 3.5);
    let px = x + rnd(-20, w), py = y + rnd(h);
    g.beginPath(); g.moveTo(px, py);
    for (let k = 0; k < 5; k++) { const qx = px + rnd(10, 60), qy = py + rnd(-45, 45); g.quadraticCurveTo(px + rnd(40), py + rnd(-20, 20), qx, qy); px = qx; py = qy; }
    g.stroke();
  }
  g.globalAlpha = 1; g.restore();
}
function cornice(g, x, y, w, h, s) {
  g.lineWidth = s; g.strokeStyle = ORO_S; g.strokeRect(x, y, w, h);
  g.lineWidth = s * 0.6; g.strokeStyle = ORO; g.strokeRect(x, y, w, h);
  g.lineWidth = s * 0.22; g.strokeStyle = ORO_L; g.strokeRect(x - s * 0.12, y - s * 0.12, w, h);
}
function giglio(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, -1); g.bezierCurveTo(0.45, -0.4, 0.3, 0, 0.12, 0.25); g.lineTo(-0.12, 0.25); g.bezierCurveTo(-0.3, 0, -0.45, -0.4, 0, -1);
  for (const k of [1, -1]) {
    g.moveTo(0.14 * k, 0.25); g.bezierCurveTo(0.2 * k, -0.3, 0.5 * k, -0.65, 0.8 * k, -0.45);
    g.bezierCurveTo(1 * k, -0.25, 0.85 * k, 0.05, 0.65 * k, 0); g.bezierCurveTo(0.7 * k, -0.2, 0.45 * k, -0.2, 0.3 * k, 0.25);
  }
  g.fill(); g.fillRect(-0.5, 0.25, 1, 0.14);
  g.beginPath(); g.moveTo(-0.14, 0.4); g.lineTo(0.14, 0.4); g.lineTo(0.05, 0.85); g.lineTo(-0.05, 0.85); g.fill();
  g.restore();
}
function motivoDamasco(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * 0.05;
  for (const k of [1, -1]) {
    g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(k * s * 0.9, -s * 0.5, k * s * 0.7, s * 0.4, 0, s); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(k * s * (0.2 + i * 0.12), s * (0.45 - i * 0.42), s * 0.1, s * 0.25, k * 0.7, 0, 7); g.fill(); }
  }
  g.beginPath(); g.ellipse(0, -s * 0.15, s * 0.13, s * 0.38, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, s * 0.45, s * 0.12, 0, 7); g.fill();
  g.restore();
}
function ombraParete(g, w, h) {
  const q = g.createLinearGradient(0, 0, 0, h);
  q.addColorStop(0, 'rgba(20,10,0,.34)'); q.addColorStop(0.16, 'rgba(20,10,0,0)');
  q.addColorStop(0.85, 'rgba(20,10,0,0)'); q.addColorStop(1, 'rgba(20,10,0,.4)');
  g.fillStyle = q; g.fillRect(0, 0, w, h);
}
function fregio(g, w, y, h) {
  g.fillStyle = '#efe6cf'; g.fillRect(0, y, w, h);
  g.fillStyle = ORO; g.fillRect(0, y, w, h * 0.12); g.fillRect(0, y + h * 0.84, w, h * 0.16);
  g.fillStyle = ORO_L; g.fillRect(0, y + h * 0.03, w, h * 0.04); g.fillRect(0, y + h * 0.88, w, h * 0.05);
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * w / 8;
    if (i % 2) giglio(g, x, y + h * 0.5, h * 0.27, ORO);
    else { g.strokeStyle = ORO; g.lineWidth = 3; for (const k of [1, -1]) { g.beginPath(); g.arc(x + k * h * 0.2, y + h * 0.48, h * 0.17, 0, 5); g.stroke(); } }
  }
}
function zoccoloNero(g, w, h) { // marmo nero a fasce bianche: un ovale fra due riquadri
  const y = 850, H = h - y; g.fillStyle = '#e9e3d9'; g.fillRect(0, y, w, H); g.fillStyle = '#cfc8be'; g.fillRect(0, y + 12, w, 3); g.fillRect(0, h - 26, w, 3); const nero = f => { g.fillStyle = '#1c171b'; g.beginPath(); f(); g.fill('evenodd'); g.save(); g.clip('evenodd'); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 3 ? 'rgba(150,130,125,.3)' : 'rgba(215,200,190,.4)'; g.lineWidth = rnd(0.5, 1.8); let X = rnd(w), Y = rnd(y, h); g.beginPath(); g.moveTo(X, Y); for (let k = 0; k < 5; k++) g.lineTo(X += rnd(-22, 22), Y += rnd(-14, 14)); g.stroke(); } g.restore(); };
  for (let i = 0; i < 2; i++) { const x = i * 256, a = y + 24, b = H - 56; nero(() => g.rect(x + 12, a, 232, b)); g.fillStyle = '#e9e3d9'; if (i) { g.fillRect(x + 40, a + 18, 176, b - 36); nero(() => g.rect(x + 54, a + 32, 148, b - 64)); } else { g.beginPath(); g.ellipse(x + 128, a + b / 2, 76, b / 2 - 4, 0, 0, 7); g.fill(); nero(() => g.ellipse(x + 128, a + b / 2, 60, b / 2 - 18, 0, 0, 7)); } }
  g.fillStyle = '#3a1d1c'; g.fillRect(0, h - 22, w, 22);
}
function zoccolo(g, w, h, y, base, pann) {
  g.fillStyle = base; g.fillRect(0, y, w, h - y);
  for (let i = 0; i < 2; i++) { g.fillStyle = pann; g.fillRect(i * w / 2 + 22, y + 26, w / 2 - 44, h - y - 74); cornice(g, i * w / 2 + 22, y + 26, w / 2 - 44, h - y - 74, 7); }
  g.fillStyle = ORO; g.fillRect(0, y, w, 9); g.fillStyle = ORO_L; g.fillRect(0, y + 2, w, 3);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h - 28, w, 28);
}
// Pareti: 4 metri di larghezza per tutta l'altezza della stanza
const PARETI = {
  damasco: (base, chiaro) => tela(512, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) motivoDamasco(g, c * 128 + (r % 2 ? 64 : 0), 90 + r * 92, 56, chiaro);
    rumore(g, w, h, 1500, ['#000', '#fff'], 0.07, 3);
    fregio(g, w, 0, 104);
    zoccolo(g, w, h, 846, '#efe8d8', '#e2d8c2');
    cornice(g, 8, 118, w - 16, 716, 13);
    ombraParete(g, w, h);
  }),
  marmo: (base, vene, pann, veneP) => tela(512, 1024, (g, w, h) => {
    venature(g, 0, 0, w, h, base, vene, 60);
    fregio(g, w, 0, 110);
    for (const [y, hh] of [[140, 210], [380, 420]]) { venature(g, 60, y, w - 120, hh, pann, veneP, 46); cornice(g, 60, y, w - 120, hh, 11); }
    venature(g, 0, 850, w, 174, pann, veneP, 26);
    g.fillStyle = ORO; g.fillRect(0, 846, w, 9);
    ombraParete(g, w, h);
  }),
  boiserie: ricca => tela(512, 1024, (g, w, h) => {
    g.fillStyle = '#f3eee1'; g.fillRect(0, 0, w, h);
    fregio(g, w, 0, 104);
    for (let i = 0; i < 2; i++) {
      const x = i * 256 + 24;
      g.fillStyle = '#ece5d3'; g.fillRect(x, 130, 208, 690); cornice(g, x, 130, 208, 690, 10);
      cornice(g, x + 20, 156, 168, 638, 4);
      for (const y of ricca ? [250, 400, 550, 700] : [230, 730]) { motivoDamasco(g, x + 104, y, ricca ? 58 : 46, ORO); giglio(g, x + 104, y, 17, ORO_L); }
    }
    zoccolo(g, w, h, 846, '#f3eee1', '#e8e0cc');
    ombraParete(g, w, h);
  }),
  pietra: () => tela(512, 1024, (g, w, h) => {
    g.fillStyle = '#6f6353'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 4; c++) {
      const v = Math.floor(rnd(150, 190)); g.fillStyle = `rgb(${v},${v - 16},${v - 42})`;
      g.fillRect(c * 128 + (r % 2 ? 64 : 0) + 3, r * 64 + 3, 122, 58);
    }
    rumore(g, w, h, 5000, ['#000', '#fff', '#5a4a30'], 0.14, 5); ombraParete(g, w, h);
  }),
  intonaco: () => tela(512, 1024, (g, w, h) => {
    g.fillStyle = '#e4d3ae'; g.fillRect(0, 0, w, h); rumore(g, w, h, 5000, ['#b48f55', '#fff7df', '#8a6a3c'], 0.12, 14);
    g.fillStyle = '#a4512f'; g.fillRect(0, 700, w, 324);
    for (let r = 0; r < 9; r++) for (let c = -1; c < 7; c++) { g.fillStyle = `hsl(${rnd(10, 20)},50%,${rnd(35, 47)}%)`; g.fillRect(c * 84 + (r % 2 ? 42 : 0) + 2, 702 + r * 36, 80, 32); }
    ombraParete(g, w, h);
  })
};

// Soffitti dipinti
function nuvola(g, x, y, s, col) {
  for (let i = 0; i < 9; i++) {
    const a = x + rnd(-s, s), b = y + rnd(-s * 0.35, s * 0.35), r = rnd(s * 0.25, s * 0.6);
    const q = g.createRadialGradient(a, b - r * 0.3, 0, a, b, r);
    q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = q; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill();
  }
}
function figura(g, x, y, s, col, d = 1) {
  g.save(); g.translate(x, y); g.scale(s * d, s); g.rotate(rnd(-0.35, 0.35));
  g.fillStyle = col; g.beginPath(); g.moveTo(-0.25, -0.1); g.bezierCurveTo(-0.9, 0.1, -0.8, 0.9, -0.2, 1); g.bezierCurveTo(0.4, 1.1, 1.1, 0.8, 1, 0.4); g.bezierCurveTo(0.7, 0.4, 0.4, 0.3, 0.3, -0.1); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.05; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-0.2 + i * 0.14, 0); g.quadraticCurveTo(-0.4 + i * 0.3, 0.5, -0.2 + i * 0.35, 0.9); g.stroke(); }
  g.fillStyle = '#e9b994'; g.beginPath(); g.ellipse(0.02, -0.25, 0.24, 0.36, 0, 0, 7); g.fill();
  g.strokeStyle = '#e9b994'; g.lineCap = 'round'; g.lineWidth = 0.13;
  g.beginPath(); g.moveTo(0.18, -0.42); g.quadraticCurveTo(0.55, -0.5, 0.78, -0.85); g.moveTo(-0.16, -0.4); g.quadraticCurveTo(-0.55, -0.25, -0.62, 0.12); g.stroke();
  g.fillStyle = '#efc4a2'; g.beginPath(); g.arc(0.04, -0.76, 0.17, 0, 7); g.fill();
  g.fillStyle = '#6b3f1c'; g.beginPath(); g.arc(0, -0.83, 0.18, 2.4, 6.4); g.fill();
  g.restore();
}
function scenaCielo(g, cx, cy, rx, ry, cieli, sole) {
  const q = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
  q.addColorStop(0, sole ? '#fff6c8' : '#f6e3b8'); q.addColorStop(0.3, cieli[0]); q.addColorStop(1, cieli[1]);
  g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  if (sole) { g.strokeStyle = 'rgba(255,240,170,.55)'; g.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; g.beginPath(); g.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); g.lineTo(cx + Math.cos(a) * rx * 0.7, cy + Math.sin(a) * ry * 0.7); g.stroke(); } }
  const vesti = ['#b3342a', '#2c5aa0', '#d9a13b', '#3f7d58', '#eee3cf', '#7a3f7c', '#c96f3b'];
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; nuvola(g, cx + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.72, rx * 0.26, i % 3 ? 'rgba(255,246,228,.75)' : 'rgba(190,150,140,.6)'); }
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.2; figura(g, cx + Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.62, Math.min(rx, ry) * rnd(0.17, 0.23), vesti[i % 7], Math.cos(a) > 0 ? -1 : 1); }
  figura(g, cx, cy + ry * 0.05, Math.min(rx, ry) * 0.27, sole ? '#e0a92e' : vesti[Math.floor(rnd(7))]);
}
const SOFFITTO = (cieli, bordo, sole) => tela(1024, 1024, (g, w, h) => {
  g.fillStyle = bordo; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(w / 2, h / 2); g.rotate(i * Math.PI / 2); g.translate(-w / 2, -h / 2);
    g.save(); g.beginPath(); g.ellipse(w / 2, 100, 200, 62, 0, 0, 7); g.clip(); scenaCielo(g, w / 2, 100, 200, 90, cieli, false); g.restore();
    g.lineWidth = 12; g.strokeStyle = ORO; g.beginPath(); g.ellipse(w / 2, 100, 200, 62, 0, 0, 7); g.stroke();
    g.lineWidth = 4; g.strokeStyle = ORO_L; g.stroke();
    for (const x of [205, 819]) motivoDamasco(g, x, 100, 60, ORO); giglio(g, 100, 100, 52, ORO_L);
    g.restore();
  }
  g.save(); g.beginPath(); g.arc(w / 2, h / 2, 322, 0, 7); g.clip(); scenaCielo(g, w / 2, h / 2, 325, 325, cieli, sole); g.restore();
  g.lineWidth = 34; g.strokeStyle = ORO_S; g.beginPath(); g.arc(w / 2, h / 2, 332, 0, 7); g.stroke();
  g.lineWidth = 24; g.strokeStyle = ORO; g.stroke(); g.lineWidth = 7; g.strokeStyle = ORO_L; g.stroke();
  cornice(g, 14, 14, w - 28, h - 28, 26); cornice(g, 178, 178, w - 356, h - 356, 14);
}, { fermo: true });

// Quadri: 4 x 2 riquadri
function quadri(g, w, h) {
  const W = w / 4, H = h / 2;
  const fondi = ['#3a2418', '#27331f', '#31203a', '#1f2c44'], abiti = ['#8d1f2a', '#1f3f86', '#b98a2c', '#2f5e44'], capelli = ['#2c1a10', '#7a4f28', '#c9b48c', '#4a2c18'];
  for (let i = 0; i < 4; i++) {
    const x = i * W, m = x + W / 2;
    const q = g.createRadialGradient(m, 90, 10, m, 130, 180); q.addColorStop(0, '#8c7350'); q.addColorStop(1, fondi[i]); g.fillStyle = q; g.fillRect(x, 0, W, H);
    g.fillStyle = abiti[i]; g.beginPath(); g.ellipse(m, H + 10, 100, 110, 0, 0, 7); g.fill();
    g.fillStyle = '#f5ecd8'; g.beginPath(); g.moveTo(m - 20, 158); g.lineTo(m + 20, 158); g.lineTo(m + 8, 205); g.lineTo(m - 8, 205); g.fill();
    for (let k = 0; k < 60; k++) { const a = rnd(3.0, 6.4), r = 50; g.fillStyle = capelli[i]; g.globalAlpha = 0.9; g.beginPath(); g.arc(m + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.9 + (k % 2 ? rnd(60) : 0), 15, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#e8bd98'; g.beginPath(); g.ellipse(m, 108, 32, 44, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,60,30,.28)'; g.beginPath(); g.ellipse(m + 13, 112, 18, 40, 0, 0, 7); g.fill();
    g.fillStyle = '#2a1a10'; for (const k of [-12, 12]) { g.beginPath(); g.ellipse(m + k, 101, 4.5, 3, 0, 0, 7); g.fill(); g.fillRect(m + k - 8, 90, 16, 2.6); }
    g.strokeStyle = '#a86e4c'; g.lineWidth = 3; g.beginPath(); g.moveTo(m, 100); g.lineTo(m + 4, 119); g.lineTo(m - 2, 120); g.stroke();
    g.fillStyle = '#a63d34'; g.beginPath(); g.ellipse(m, 132, 9, 3.4, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 4; i++) {
    const x = i * W; g.save(); g.beginPath(); g.rect(x, H, W, H); g.clip();
    const q = g.createLinearGradient(0, H, 0, H * 2); q.addColorStop(0, '#6d93b5'); q.addColorStop(0.5, '#f0d8a0'); q.addColorStop(0.55, '#6b7a45'); q.addColorStop(1, '#2e3a1c'); g.fillStyle = q; g.fillRect(x, H, W, H);
    for (let k = 0; k < 4; k++) nuvola(g, x + rnd(W), H + rnd(20, 90), 40, 'rgba(255,240,215,.8)');
    if (i % 2) { for (let k = 0; k < 3; k++) figura(g, x + 60 + k * 70, H + 185, 40, ['#b3342a', '#2c5aa0', '#d9a13b'][k]); }
    else { g.fillStyle = '#26351b'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(x + (k % 2 ? rnd(60) : W - rnd(60)), H + rnd(90, 170), rnd(18, 34), 0, 7); g.fill(); } g.fillStyle = '#e8d9b8'; g.fillRect(x + 100, H + 110, 50, 34); g.fillStyle = '#8b7a5c'; for (let k = 0; k < 4; k++) g.fillRect(x + 104 + k * 13, H + 116, 5, 28); }
    g.restore();
  }
}
function facciata(tipo) {
  // una campata: 4 m di larghezza, 15 m di altezza
  return tela(256, 960, (g, w, h) => {
    const cotto = tipo === 'mattoni';
    g.fillStyle = cotto ? '#b4634a' : '#ead9b2'; g.fillRect(0, 0, w, h);
    if (cotto) for (let y = 0; y < h; y += 11) for (let x = -20; x < w; x += 26) { g.fillStyle = `hsl(${rnd(8, 18)},${rnd(38, 52)}%,${rnd(41, 53)}%)`; g.fillRect(x + (y / 11 % 2 ? 13 : 0), y, 24, 9); }
    else { for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(150,110,50,${rnd(0.05, 0.14)})`; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(100,70,30,.3)'; g.fillRect(0, y, w, 1.6); } }
    const pietra = '#f1e4c4';
    g.fillStyle = pietra; g.fillRect(0, 0, 24, h); g.fillRect(w - 24, 0, 24, h);
    for (const y of [0, 270, 640]) { g.fillStyle = pietra; g.fillRect(0, y, w, 34); g.fillStyle = 'rgba(80,50,20,.45)'; g.fillRect(0, y + 34, w, 5); g.fillStyle = '#fff8e2'; g.fillRect(0, y + 3, w, 4); }
    const fin = (y, hh, arco) => {
      const x = 74, ww = 108;
      g.fillStyle = pietra; g.fillRect(x - 16, y - 16, ww + 32, hh + 22);
      const forma = () => { g.beginPath(); if (arco) { g.moveTo(x, y + hh); g.lineTo(x, y + 54); g.arc(x + 54, y + 54, 54, Math.PI, 0); g.lineTo(x + ww, y + hh); } else g.rect(x, y, ww, hh); };
      forma(); const q = g.createLinearGradient(x, y, x + ww, y + hh); q.addColorStop(0, '#9fc0d8'); q.addColorStop(0.45, '#51708c'); q.addColorStop(1, '#2c3d52'); g.fillStyle = q; g.fill();
      g.save(); forma(); g.clip(); g.strokeStyle = '#f7f2e4'; g.lineWidth = 5; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(x + k * 27, y); g.lineTo(x + k * 27, y + hh); g.stroke(); } for (let k = y; k < y + hh; k += 34) { g.beginPath(); g.moveTo(x, k); g.lineTo(x + ww, k); g.stroke(); } g.restore();
      g.fillStyle = ORO; g.beginPath(); g.moveTo(w / 2 - 15, y - 18); g.lineTo(w / 2 + 15, y - 18); g.lineTo(w / 2 + 9, y + 10); g.lineTo(w / 2 - 9, y + 10); g.fill();
    };
    fin(76, 158, false); fin(330, 280, true); fin(710, 236, true);
    g.fillStyle = 'rgba(40,20,0,.25)'; g.fillRect(0, h - 26, w, 26);
  });
}

let TRAMA = {};
const RICETTE = {
  // il parquet di Versailles: riquadri di rovere color miele posati in diagonale, ognuno con la cornice e le liste intrecciate, una sopra e una sotto
  parquet: () => tela(512, 512, (g, w) => {
    const lato1 = w / Math.SQRT2, c = lato1 * 0.085, d = (lato1 - 2 * c) / Math.SQRT2 / 2, b = d * 0.34; // lato del riquadro, cornice, passo e larghezza delle liste
    const asse = (x, y, l, h, scuro1 = 0) => { // una lista di legno con le sue venature nel verso lungo
      const t = rnd(29, 35), s = rnd(38, 47), k = rnd(50, 57) - scuro1, lungo = l > h; g.fillStyle = `hsl(${t},${s}%,${k}%)`; g.fillRect(x, y, l, h);
      for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? `hsla(${t},${s}%,${k - 9}%,.3)` : `hsla(${t + 3},${s}%,${k + 8}%,.28)`; const p = rnd(0.05, 0.9), q = rnd(0.03, 0.09); lungo ? g.fillRect(x, y + h * p, l, h * q) : g.fillRect(x + l * p, y, l * q, h); }
      g.strokeStyle = 'rgba(70,40,16,.55)'; g.lineWidth = 0.9; g.strokeRect(x, y, l, h);
    };
    const riquadro1 = () => { // disegnato dritto, con le liste a 45 gradi rispetto alla cornice
      const m = lato1 / 2, i = m - c; g.save(); g.beginPath(); g.rect(-i, -i, 2 * i, 2 * i); g.clip(); g.rotate(Math.PI / 4); const N = 3;
      for (let u = -N; u < N; u++) for (let v = -N; v < N; v++) { const x = u * d + b / 2, y = v * d + b / 2, l = d - b; if ((u + v) % 2) asse(x, y, l, l, 3); else { asse(x, y, l, l / 2, 3); asse(x, y + l / 2, l, l / 2, 3); } }
      for (let u = -N; u <= N; u++) asse(u * d - b / 2, -N * d, b, 2 * N * d); for (let v = -N; v <= N; v++) for (let u = -N; u < N; u++) { const da = (u + v) % 2 ? u * d + b / 2 : u * d - b / 2, a = (u + 1 + v) % 2 ? (u + 1) * d + b / 2 : (u + 1) * d - b / 2; asse(da, v * d - b / 2, a - da, b); }
      g.restore(); asse(-m, -m, lato1, c); asse(-m, m - c, lato1, c); asse(-m, c - m, c, lato1 - 2 * c); asse(m - c, c - m, c, lato1 - 2 * c);
    };
    g.fillStyle = '#8a6238'; g.fillRect(0, 0, w, w); const s0 = seme;
    for (const [x, y, k] of [[0, 0, 1], [w, 0, 1], [0, w, 1], [w, w, 1], [w / 2, w / 2, 2]]) { seme = s0 + k * 977; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); riquadro1(); g.restore(); } // i quattro angoli sono lo stesso riquadro
    rumore(g, w, w, 1400, ['#5a3a1a', '#f0d2a0'], 0.07, 5);
  }),
  marmo: () => tela(512, 512, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) venature(g, i * 128, j * 128, 128, 128, (i + j) % 2 ? '#f0ebe0' : '#6f2f2a', (i + j) % 2 ? ['#b9ab94', '#8f8577'] : ['#d9a594', '#421411'], 9); g.strokeStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 128, -2, 0.5, w + 4); g.strokeRect(-2, i * 128, w + 4, 0.5); } }),
  corteMarmo: () => tela(512, 512, g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) venature(g, i * 128, j * 128, 128, 128, (i + j) % 2 ? '#f2efe8' : '#23252b', (i + j) % 2 ? ['#a9a49a'] : ['#d0d0d5'], 7); }),
  ciottoli: () => tela(512, 512, (g, w, h) => { g.fillStyle = '#80755f'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 13; c++) { const v = rnd(140, 188); g.fillStyle = `rgb(${v},${v - 9},${v - 28})`; g.beginPath(); g.roundRect(c * 42 + (r % 2 ? 21 : 0) + 2, r * 32 + 2, 38, 28, 8); g.fill(); } rumore(g, w, h, 2000, ['#000', '#fff'], 0.1, 4); }),
  ghiaia: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#d9c79f'; g.fillRect(0, 0, w, h); rumore(g, w, h, 5000, ['#a58d5f', '#fff3d2', '#8f7a52', '#c9b384'], 0.6, 4); }),
  prato: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#5f8f3d'; g.fillRect(0, 0, w, h); rumore(g, w, h, 6000, ['#3f6d28', '#86b55a', '#4c7c32'], 0.6, 4); }),
  foglie: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#2f5a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `hsl(${rnd(95, 125)},${rnd(28, 46)}%,${rnd(16, 40)}%)`; g.beginPath(); g.ellipse(rnd(w), rnd(h), 6, 3, rnd(6), 0, 7); g.fill(); } }),
  terra: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#a98a5a'; g.fillRect(0, 0, w, h); rumore(g, w, h, 4000, ['#6e5430', '#e6cd8c', '#d7b765'], 0.5, 7); }),
  cotto: () => tela(512, 512, (g, w, h) => { g.fillStyle = '#6d4330'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = `hsl(${rnd(12, 20)},${rnd(38, 50)}%,${rnd(42, 54)}%)`; g.fillRect(i * 85.3 + 2, j * 85.3 + 2, 81, 81); } rumore(g, w, h, 2500, ['#000', '#fff'], 0.09, 5); }),
  assi: () => tela(256, 256, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(28,38%,${rnd(27, 37)}%)`; g.fillRect(i * 43, 0, 41, h); } rumore(g, w, h, 1500, ['#000', '#c99'], 0.15, 6); g.globalAlpha = 1; g.fillStyle = '#2a1a0e'; for (let i = 1; i < 6; i++) g.fillRect(i * 43 - 3, 0, 3, h); }),
  travi: () => tela(512, 512, (g, w, h) => { g.fillStyle = '#b9a276'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#5b3b20'; g.fillRect(i * 128, 0, 52, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 128 + 52, 0, 12, h); } rumore(g, w, h, 1600, ['#2c1808'], 0.2, 8); }),
  acqua: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#4f8ea3'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = i % 2 ? 'rgba(230,248,255,.4)' : 'rgba(20,70,95,.35)'; g.lineWidth = rnd(1, 3); const x = rnd(w), y = rnd(h); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 30, y); g.stroke(); } }),
  parterre: () => tela(512, 512, (g, w, h) => {
    g.fillStyle = '#6fa045'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8d6a8'; g.lineWidth = 16; g.strokeRect(26, 26, w - 52, h - 52);
    for (let q = 0; q < 4; q++) { g.save(); g.translate(w / 2, h / 2); g.rotate(q * Math.PI / 2); g.strokeStyle = '#214a1e'; g.lineWidth = 13; g.beginPath(); g.moveTo(20, 20); g.bezierCurveTo(200, 30, 190, 190, 90, 180); g.bezierCurveTo(30, 170, 60, 100, 110, 120); g.stroke(); for (let i = 0; i < 46; i++) { g.fillStyle = ['#d43d51', '#f3c53c', '#fff', '#8a4bb0'][i % 4]; g.beginPath(); g.arc(rnd(145, 210), rnd(145, 210), 4.5, 0, 7); g.fill(); } g.restore(); }
    g.fillStyle = '#c92f45'; for (let i = 0; i < 80; i++) { const a = rnd(6.3); g.beginPath(); g.arc(w / 2 + Math.cos(a) * rnd(24), h / 2 + Math.sin(a) * rnd(24), 4, 0, 7); g.fill(); }
  }, { fermo: true }),
  volta: () => tela(1024, 1024, (g, w, h) => {
    g.fillStyle = '#7b5a2c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) {
      const y = i * 512;
      g.save(); g.beginPath(); g.roundRect(290, y + 40, 444, 432, 40); g.clip(); scenaCielo(g, 512, y + 256, 250, 230, i ? ['#a9c6dd', '#4d6f99'] : ['#e9c98f', '#6b7fa3'], !i); g.restore(); cornice(g, 290, y + 40, 444, 432, 24);
      for (const x of [140, 884]) { g.save(); g.beginPath(); g.ellipse(x, y + 256, 92, 150, 0, 0, 7); g.clip(); scenaCielo(g, x, y + 256, 110, 155, ['#d8b98a', '#54688c'], false); g.restore(); g.lineWidth = 16; g.strokeStyle = ORO; g.beginPath(); g.ellipse(x, y + 256, 92, 150, 0, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = ORO_L; g.stroke(); for (const k of [40, 472]) giglio(g, x, y + k, 30, ORO_L); }
    }
    g.fillStyle = ORO; g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h);
  }),
  quadri: () => tela(1024, 512, quadri, { fermo: true }),
  finestra: () => tela(256, 768, (g, w, h) => {
    g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(14, h - 14); g.lineTo(14, 128); g.arc(128, 128, 114, Math.PI, 0); g.lineTo(242, h - 14); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(225,240,250,.14)'; g.fillRect(14, 14, 228, h - 28);
    g.fillStyle = '#f7f1e2'; for (const x of [70, 124, 178]) g.fillRect(x, 14, 8, h - 28); for (let y = 128; y < h; y += 80) g.fillRect(14, y, 228, 7);
    g.strokeStyle = ORO; g.lineWidth = 9; g.beginPath(); g.moveTo(12, h); g.lineTo(12, 128); g.arc(128, 128, 116, Math.PI, 0); g.lineTo(244, h); g.stroke();
  }, { fermo: true }),
  veduta: () => tela(256, 768, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fbfe6'); q.addColorStop(0.55, '#f2f4e6'); q.addColorStop(0.6, '#8fae7c'); q.addColorStop(1, '#5a8a43'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) nuvola(g, rnd(w), rnd(80, 300), 60, 'rgba(255,255,255,.85)');
    for (let i = 0; i < 40; i++) { g.fillStyle = `hsl(110,28%,${rnd(28, 44)}%)`; g.beginPath(); g.arc(rnd(w), rnd(430, 480), rnd(16, 34), 0, 7); g.fill(); }
    g.fillStyle = '#e8d8ac'; g.beginPath(); g.moveTo(110, 470); g.lineTo(146, 470); g.lineTo(240, h); g.lineTo(16, h); g.fill();
    g.fillStyle = '#f3ecdb'; g.beginPath(); g.rect(0, 0, w, h); g.moveTo(14, h - 14); g.lineTo(242, h - 14); g.lineTo(242, 128); g.arc(128, 128, 114, 0, Math.PI, true); g.closePath(); g.fill('evenodd');
    g.fillStyle = '#f7f1e2'; for (const x of [70, 124, 178]) g.fillRect(x, 30, 8, h - 40); for (let y = 128; y < h; y += 80) g.fillRect(14, y, 228, 7);
    g.strokeStyle = ORO; g.lineWidth = 9; g.beginPath(); g.moveTo(12, h); g.lineTo(12, 128); g.arc(128, 128, 116, Math.PI, 0); g.lineTo(244, h); g.stroke();
  }, { fermo: true }),
  // la porta modellata, vista da lontano: gli stessi riquadri e gigli di decoroPorta (sale.js), nelle stesse posizioni, dipinti. Avvicinandosi il rilievo ci si posa sopra
  portaF: () => tela(384, 1152, (g, w, h) => {
    g.fillStyle = '#efe8d8'; g.fillRect(0, 0, w, h); const bordo = (x, y, a, b, s, scuro, oro, luce) => { g.lineWidth = s; g.strokeStyle = oro; g.strokeRect(x + s / 2, y + s / 2, a - s, b - s); g.lineWidth = s * 0.22; g.strokeStyle = luce; g.strokeRect(x + s * 0.36, y + s * 0.36, a - s * 0.72, b - s * 0.72); g.strokeStyle = scuro; g.strokeRect(x + s, y + s, a - 2 * s, b - 2 * s); };
    for (const [y, k] of [[0.044, 0.326], [0.406, 0.169], [0.612, 0.341]]) { const x = w * 0.15, a = w * 0.7; bordo(x, h * y, a, h * k, 17, 'rgba(90,58,16,.75)', '#b98a3a', '#e6c274'); bordo(x + 27, h * y + 20, a - 54, h * k - 40, 5, 'rgba(90,58,16,.5)', '#b98a3a', '#dcb768'); giglio(g, w / 2, h * (y + k / 2), 40, '#b98a3a'); }
  }, { fermo: true }),
  porta: () => tela(256, 768, (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); for (const [y, hh] of [[34, 250], [312, 130], [470, 262]]) { g.fillStyle = '#e9e1cd'; g.fillRect(34, y, w - 68, hh); cornice(g, 34, y, w - 68, hh, 11); giglio(g, w / 2, y + hh / 2, 34, ORO); } g.strokeStyle = 'rgba(80,50,10,.5)'; g.lineWidth = 6; g.strokeRect(2, 2, w - 4, h - 4); }, { fermo: true }),
  portaLegno: () => tela(256, 768, (g, w, h) => { for (let i = 0; i < 5; i++) { g.fillStyle = `hsl(26,42%,${rnd(24, 34)}%)`; g.fillRect(i * 51, 0, 50, h); } g.fillStyle = '#2b2b2e'; for (const y of [120, 600]) { g.fillRect(0, y, w, 26); for (let x = 20; x < w; x += 44) { g.beginPath(); g.arc(x, y + 13, 6, 0, 7); g.fill(); } } }, { fermo: true }),
  tappeto: () => tela(512, 512, (g, w, h) => { g.fillStyle = '#1c2f6b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) giglio(g, i * 64 + 32, j * 64 + (i % 2 ? 40 : 24), 17, ORO); g.strokeStyle = '#8d1f2a'; g.lineWidth = 44; g.strokeRect(22, 22, w - 44, h - 44); cornice(g, 46, 46, w - 92, h - 92, 7); cornice(g, 8, 8, w - 16, h - 16, 9); }, { fermo: true }),
  gigli: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#23408f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) giglio(g, i * 64 + 32, j * 64 + (i % 2 ? 48 : 16), 19, '#e6bd58'); }),
  cielo: () => tela(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4d8fd0'); q.addColorStop(0.42, '#b4d6ee'); q.addColorStop(0.5, '#f3ecd6'); q.addColorStop(1, '#e8ddc0'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) nuvola(g, rnd(60, w - 60), rnd(90, 225), rnd(26, 70), 'rgba(255,255,255,.55)'); }),
  mattoni: () => facciata('mattoni'),
  pietra: () => facciata('pietra'),
  damascoRosso: () => PARETI.damasco('#8e1c27', '#b13642'),
  damascoApollo: () => tela(512, 1024, (g, w, h) => { g.fillStyle = '#8c1022'; g.fillRect(0, 0, w, h); for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) motivoDamasco(g, c * 128 + (r % 2 ? 64 : 0), 40 + r * 92, 56, '#9f1c30'); zoccoloNero(g, w, h); ombraParete(g, w, h); }),
  damascoCremisi: () => PARETI.damasco('#7a1840', '#a13766'),
  damascoVerde: () => PARETI.damasco('#2c5a43', '#437a5e'),
  damascoBlu: () => PARETI.damasco('#23418a', '#4163ae'),
  damascoFiori: () => PARETI.damasco('#e6dcc0', '#d08a8a'),
  marmoBianco: () => PARETI.marmo('#ece4d3', ['#bfae92', '#9d8d78'], '#cfe0d2', ['#5f8a73', '#8fb59f', '#fff']),
  marmoVerde: () => PARETI.marmo('#e9e0cd', ['#b7a68a'], '#4c7560', ['#a9cbb5', '#1f3f30']),
  marmoRosso: () => PARETI.marmo('#ebe2cf', ['#b7a68a'], '#94473b', ['#e3b09c', '#54180f']),
  marmoScala: () => PARETI.marmo('#e9e3d6', ['#a9a090', '#8d8678'], '#96584a', ['#d9b0a0', '#5a2a20', '#f3e6dc']),
  boiserie: () => PARETI.boiserie(false),
  boiserieOro: () => PARETI.boiserie(true),
  pietraMuro: () => PARETI.pietra(),
  intonaco: () => PARETI.intonaco(),
  sof_guerra: () => SOFFITTO(['#d8a878', '#5a3f4c'], '#5b2f25'),
  sof_pace: () => SOFFITTO(['#cfe3ee', '#7ba1c4'], '#3f6b62'),
  sof_apollo: () => SOFFITTO(['#ffe08a', '#6d9ccd'], '#8a2f26', true),
  sof_mercurio: () => SOFFITTO(['#f2cfa8', '#7f8fc0'], '#5c3a6b'),
  sof_marte: () => SOFFITTO(['#e6ae84', '#6c5468'], '#7c2a22'),
  sof_diana: () => SOFFITTO(['#d5dff0', '#4b6a9c'], '#2f4f7d'),
  sof_venere: () => SOFFITTO(['#ffd9c8', '#88b0d4'], '#7c4a5c'),
  sof_abbondanza: () => SOFFITTO(['#f7e2a4', '#7fb0b8'], '#48693c'),
  sof_regina: () => SOFFITTO(['#fbe6d2', '#9cc0dc'], '#a4666f'),
  sof_semplice: () => tela(512, 512, (g, w, h) => { g.fillStyle = '#f5f0e4'; g.fillRect(0, 0, w, h); cornice(g, 14, 14, w - 28, h - 28, 20); cornice(g, 60, 60, w - 120, h - 120, 6); for (const [x, y] of [[90, 90], [422, 90], [90, 422], [422, 422]]) giglio(g, x, y, 22, ORO); g.lineWidth = 12; g.strokeStyle = ORO; g.beginPath(); g.arc(256, 256, 74, 0, 7); g.stroke(); motivoDamasco(g, 256, 256, 58, ORO); }, { fermo: true })
};
// intonaco a calce steso a mano: toni larghi e sfumati, consumato e umido in basso
RICETTE.calce = () => tela(512, 1024, (g, w, h) => {
  g.fillStyle = '#dfd3ba'; g.fillRect(0, 0, w, h);
  const chiazza = (x, y, r, c, a) => { for (const k of [-w, 0, w]) { const q = g.createRadialGradient(x + k, y, 0, x + k, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.55, `rgba(${c},${a * 0.55})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x + k - r, y - r, r * 2, r * 2); } };
  for (let i = 0; i < 90; i++) chiazza(rnd(w), rnd(h), rnd(50, 170), ['255,250,236', '196,180,148', '232,214,180', '206,196,176'][i % 4], rnd(0.05, 0.16));
  for (let i = 0; i < 420; i++) { const x = rnd(w), y = rnd(h), l = rnd(20, 90), a = rnd(-0.5, 0.5); g.strokeStyle = `rgba(${rnd() < 0.5 ? '255,252,240' : '150,130,98'},${rnd(0.02, 0.07)})`; g.lineWidth = rnd(2, 9); g.lineCap = 'round'; for (const k of [-w, 0, w]) { g.beginPath(); g.moveTo(x + k, y); g.quadraticCurveTo(x + k + l / 2, y + a * 30, x + k + l, y + a * 40); g.stroke(); } }
  for (let i = 0; i < 60; i++) chiazza(rnd(w), h - rnd(0, 150) * rnd(0.3, 1), rnd(30, 100), ['120,98,70', '140,120,92', '104,88,66'][i % 3], rnd(0.05, 0.13));
  for (let i = 0; i < 2; i++) { let x = rnd(w), y = rnd(h * 0.1, h * 0.6); g.strokeStyle = 'rgba(92,74,52,.13)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rnd(-9, 9); y += rnd(8, 20); g.lineTo(x, y); } g.stroke(); }
  ombraParete(g, w, h);
});
// assi larghe di quercia, grigie e consumate, con le teste sfalsate e i chiodi
RICETTE.tavole = () => tela(1024, 1024, (g, w, h) => {
  const n = 8, W = w / n; for (let i = 0; i < n; i++) {
    const x = i * W, taglio = rnd(h * 0.1, h * 0.9), T = [rnd(33, 41), rnd(33, 41)]; for (const [y0, y1, t] of [[0, taglio, T[0]], [taglio, h, T[1]]]) { g.save(); g.beginPath(); g.rect(x, y0, W, y1 - y0); g.clip(); g.fillStyle = `hsl(${rnd(27, 33)},${rnd(22, 30)}%,${t}%)`; g.fillRect(x, y0, W, y1 - y0);
      for (let k = 0; k < 46; k++) { const a = x + rnd(W), b = rnd(-7, 7); g.strokeStyle = rnd() < 0.6 ? `rgba(48,30,16,${rnd(0.05, 0.2)})` : `rgba(226,204,170,${rnd(0.03, 0.12)})`; g.lineWidth = rnd(0.6, 2.6); g.beginPath(); g.moveTo(a, y0); g.bezierCurveTo(a + b, y0 + (y1 - y0) * 0.33, a - b, y0 + (y1 - y0) * 0.66, a + b * 0.3, y1); g.stroke(); }
      if (rnd() < 0.7) { const a = x + rnd(W * 0.25, W * 0.75), b = rnd(y0 + 20, Math.max(y0 + 21, y1 - 20)); for (let k = 5; k > 0; k--) { g.strokeStyle = 'rgba(44,27,14,.28)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(a, b, k * 2.4, k * 4.4, 0, 0, 7); g.stroke(); } } g.restore(); }
    g.fillStyle = 'rgba(22,13,7,.85)'; g.fillRect(x - 1.5, 0, 3, h); g.fillRect(x, taglio - 1.5, W, 3); g.fillStyle = 'rgba(30,24,20,.8)'; for (const d of [-14, 14]) for (const q of [0.22, 0.78]) { g.beginPath(); g.arc(x + W * q, taglio + d, 2.6, 0, 7); g.fill(); }
  } g.fillStyle = 'rgba(22,13,7,.85)'; g.fillRect(w - 1.5, 0, 1.5, h);
});
// cotto vecchio: mattonelle irregolari, spente, con lo sporco nelle fughe
RICETTE.cottoV = () => tela(1024, 1024, (g, w, h) => {
  g.fillStyle = '#4f4136'; g.fillRect(0, 0, w, h); const n = 10, q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * q, y = j * q, a = () => rnd(1.5, 4); g.save(); g.beginPath(); g.moveTo(x + a(), y + a()); g.lineTo(x + q - a(), y + a()); g.lineTo(x + q - a(), y + q - a()); g.lineTo(x + a(), y + q - a()); g.closePath(); g.fillStyle = `hsl(${rnd(13, 23)},${rnd(24, 35)}%,${rnd(35, 46)}%)`; g.fill(); g.clip();
    for (let k = 0; k < 26; k++) { g.fillStyle = rnd() < 0.5 ? `rgba(40,26,18,${rnd(0.03, 0.12)})` : `rgba(236,214,186,${rnd(0.03, 0.1)})`; g.beginPath(); g.ellipse(x + rnd(q), y + rnd(q), rnd(2, 22), rnd(2, 14), rnd(3), 0, 7); g.fill(); } g.restore(); }
});
// lastre di pietra consumate, di misure diverse, in file sfalsate
RICETTE.lastre = () => tela(1024, 1024, (g, w, h) => {
  g.fillStyle = '#5d564b'; g.fillRect(0, 0, w, h); const R = [0, 170, 330, 520, 690, 850, 1024]; for (let r = 0; r < 6; r++) { const T = [0]; while (T[T.length - 1] < w - 260) T.push(T[T.length - 1] + rnd(150, 290)); const s = rnd(120); T.forEach((t, i) => { const l = (i + 1 < T.length ? T[i + 1] : w) - t, tinta = `hsl(${rnd(34, 44)},${rnd(9, 17)}%,${rnd(48, 60)}%)`, y = R[r] + 3, a = R[r + 1] - R[r] - 6, M = Array.from({ length: 24 }, () => [rnd(l), rnd(a), rnd(6, 46), rnd(5, 24), rnd(3), rnd() < 0.5, rnd(0.03, 0.1)]); for (const o of [0, -w]) { const x = t + s + o + 3; g.save(); g.beginPath(); g.rect(x, y, l - 6, a); g.clip(); g.fillStyle = tinta; g.fillRect(x, y, l, a); for (const [u, v, e, f, z, c, k] of M) { g.fillStyle = c ? `rgba(52,44,34,${k})` : `rgba(250,242,224,${k})`; g.beginPath(); g.ellipse(x + u, y + v, e, f, z, 0, 7); g.fill(); } g.restore(); } }); }
});
// muro di cantina: conci chiari di pietra con fughe sottili, umido in basso
RICETTE.conci = () => tela(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b3a78e'; g.fillRect(0, 0, w, h); const n = 12, a = h / n; for (let r = 0; r < n; r++) { const T = [0]; while (T[T.length - 1] < w - 210) T.push(T[T.length - 1] + rnd(110, 230)); const s = rnd(140); T.forEach((t, i) => { const l = (i + 1 < T.length ? T[i + 1] : w) - t, tinta = `hsl(${rnd(36, 43)},${rnd(18, 27)}%,${rnd(64, 73)}%)`, M = Array.from({ length: 16 }, () => [rnd(l), rnd(a), rnd(4, 40), rnd(3, 14), rnd(-0.3, 0.3), rnd() < 0.5, rnd(0.03, 0.1)]); for (const o of [0, -w]) { const x = t + s + o + 1.5, y = r * a + 1.5; g.save(); g.beginPath(); g.rect(x, y, l - 3, a - 3); g.clip(); g.fillStyle = tinta; g.fillRect(x, y, l, a); for (const [u, v, e, f, z, c, k] of M) { g.fillStyle = c ? `rgba(96,78,52,${k})` : `rgba(255,250,236,${k})`; g.beginPath(); g.ellipse(x + u, y + v, e, f, z, 0, 7); g.fill(); } g.restore(); } }); }
  const q = g.createLinearGradient(0, h, 0, h * 0.72); q.addColorStop(0, 'rgba(70,58,40,.4)'); q.addColorStop(1, 'rgba(70,58,40,0)'); g.fillStyle = q; g.fillRect(0, h * 0.72, w, h * 0.28);
});
// terra battuta di prigione: scura, umida, calpestata, con qualche crepa e il pietrisco che affiora
RICETTE.terraNuda = () => { const s0 = seme; seme = 4127; const t = tela(1024, 1024, (g, w, h) => {
  g.fillStyle = '#4f453a'; g.fillRect(0, 0, w, h); const giro = (x, y, r, f) => { for (const a of x < r ? [0, w] : x > w - r ? [0, -w] : [0]) for (const b of y < r ? [0, h] : y > h - r ? [0, -h] : [0]) f(x + a, y + b); }; // la trama si ripete senza bordi
  for (let i = 0; i < 260; i++) { const r = rnd(30, 170), c = rnd() < 0.55 ? '26,22,18' : rnd() < 0.5 ? '118,102,82' : '72,66,52', k = rnd(0.05, 0.17); giro(rnd(w), rnd(h), r, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${k})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.55 ? `rgba(22,18,14,${rnd(0.06, 0.24)})` : `rgba(158,142,118,${rnd(0.04, 0.17)})`; g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(0.6, 3.4), rnd(0.5, 2.2), rnd(3), 0, 7); g.fill(); }
  for (let i = 0; i < 120; i++) { const r = rnd(3, 9), z = rnd(3), f = rnd(0.55, 0.9), c = Math.round(rnd(84, 128)); giro(rnd(w), rnd(h), 14, (x, y) => { g.fillStyle = 'rgba(14,11,9,.5)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r * 1.15, r * f * 1.15, z, 0, 7); g.fill(); g.fillStyle = `rgb(${c},${c - 7},${c - 18})`; g.beginPath(); g.ellipse(x, y, r, r * f, z, 0, 7); g.fill(); g.fillStyle = 'rgba(255,248,230,.12)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.25, r * 0.5, r * f * 0.45, z, 0, 7); g.fill(); }); }
  for (let i = 0; i < 16; i++) { let x = rnd(60, w - 60), y = rnd(60, h - 60), a = rnd(6.28); g.strokeStyle = 'rgba(16,12,10,.4)'; for (let k = 0; k < 14; k++) { g.lineWidth = 2.2 * (1 - k / 15); g.beginPath(); g.moveTo(x, y); a += rnd(-0.7, 0.7); x += Math.cos(a) * rnd(8, 20); y += Math.sin(a) * rnd(8, 20); g.lineTo(x, y); g.stroke(); } }
}); seme = s0; return t; };
const NOMI_TRAME = Object.keys(RICETTE);
