// LIVELLI: sopra la testa di chi puoi avvicinare appare un cartiglio con il nome, il grado e il livello sociale.
// Si vede solo quando esce il pulsante per parlargli (nel visore, quando lo punti da vicino) e finche' gli parli. E' un oggetto della scena: vale per telefono, PC e visore.
const LIVELLI = (() => {
  // dal piu' alto al piu' basso: nome, quante tacche d'oro accese su sette, colore del nome
  const L = { re: ['Famiglia reale', 7, '#ffd76a'], alta: ['Alta nobiltà', 6, '#f7c9a0'], nob: ['Nobiltà', 5, '#e9c3e6'], corte: ['Al servizio del Re', 4, '#a9d4f5'], clero: ['Clero', 4, '#e4e0f5'], arte: ['Artisti e borghesia', 3, '#a8e0cf'], serv: ['Servitù', 2, '#d9d2bd'], pop: ['Popolo', 1, '#cbb596'], fuori: ['Fuorilegge', 0, '#f09a8a'] };
  const CHI = { re: ['re', 'Re di Francia'], delfina: ['re', 'Delfina di Francia'], monsieur: ['re', "Duca d'Orléans"], liselotte: ['re', "Duchessa d'Orléans"], maintenon: ['alta', 'Marchesa'], montespan: ['alta', 'Marchesa'], marchese: ['alta', 'Marchese'], sevigne: ['alta', 'Marchesa'], doge: ['alta', 'Doge di Genova'], spagna: ['alta', 'Ambasciatore'],
    isabelle: ['nob', 'Dama di compagnia'], valcourt: ['nob', 'Cavaliere'], bontemps: ['corte', 'Primo valletto di camera'], lully: ['arte', 'Compositore del Re'], lebrun: ['arte', 'Primo pittore del Re'], mansart: ['arte', 'Primo architetto del Re'], lenotre: ['arte', 'Giardiniere del Re'], cassini: ['arte', 'Astronomo'], aquin: ['corte', 'Primo medico del Re'], sarto: ['arte', 'Sarto'],
    guardia: ['corte', 'Guardia svizzera'], guardia2: ['corte', 'Guardia del corpo'], gontran: ['corte', 'Carceriere'], falconiere: ['corte', 'Falconiere'], gaspard: ['serv', 'Capocuoco'], margot: ['serv', 'Fornaia'], etienne: ['serv', 'Palafreniere'], colette: ['serv', 'Governante'], basile: ['serv', 'Sguattero'], toinette: ['serv', 'Capo lavandaia'], jeanne: ['serv', 'Aiuto fornaia'],
    curato: ['clero', 'Parroco'], grimaud: ['arte', 'Mercante di farina'], odette: ['pop', 'Locandiera'], anselme: ['pop', 'Mugnaio'], pierrot: ['pop', 'Bambino del villaggio'], perrine: ['pop', 'Lattaia'], toussaint: ['pop', 'Ortolano'], marthe: ['pop', 'Pescivendola'], blaise: ['pop', 'Vasaio'], colomba: ['fuori', 'Borseggiatrice'], maschera: null, kosa: null, filippo: null };
  const TIPO = { conte: ['nob', 'Conte'], duca: ['alta', 'Duca'], barone: ['nob', 'Barone'], visconte: ['nob', 'Visconte'], ammiraglio: ['alta', 'Ammiraglio'], damerino: ['nob', 'Gentiluomo'], gottoso: ['nob', 'Vecchio signore'], togato: ['arte', 'Magistrato'], presidente: ['arte', 'Magistrato'], finanziere: ['arte', 'Finanziere'], poeta: ['arte', 'Poeta'], abate: ['clero', 'Abate'], paggio: ['serv', 'Paggio'], valletto: ['serv', 'Valletto'], garzone: ['pop', 'Garzone'], carrettiere: ['pop', 'Carrettiere'], pastore: ['pop', 'Pastore'], ronda: ['corte', 'Guardia'], ladro: ['fuori', 'Ladro'], detenuto: ['fuori', 'Detenuto'] };
  function diChi(o) { if (o.grado) return o.grado; // chi e' solo di passaggio si riconosce dall'abito; di chi nasconde la sua identita' non si dice nulla
    for (const id in GENTE) if (GENTE[id] === o) { if (id in CHI) return CHI[id]; break; } const d = o.dati; if (d && d.nome) for (const id in OSPITI_L()) if (OSPITI_L()[id] === d && CHI[id]) return CHI[id];
    const a = o.g.userData.fig.o; if (a.maschera !== undefined) return null; if (TIPO[a.tipo]) return TIPO[a.tipo]; if (a.alabarda) return ['corte', 'Guardia']; if (a.livrea) return ['serv', 'Valletto']; if (a.donna) return a.cuffia ? ['pop', 'Donna del villaggio'] : ['nob', 'Dama di corte']; return a.corti ? ['pop', 'Uomo del villaggio'] : ['nob', 'Cortigiano'];
  }
  const OSPITI_L = () => (typeof OSPITI === 'object' ? OSPITI : {}), W = 640, carte = new Map(), dove = new THREE.Vector3(); let s = null, ora = null, vista = 0;
  // il nome di battesimo o il titolo; chi e' solo di passaggio non ne ha uno, e il cartiglio porta solo il grado
  const nomeDi = o => { const n = o.nome || (o.dati && o.dati.nome); return n ? n.split(',')[0] : ''; };
  let attesa = false; const pronti = () => ['500 40px Alegreya', '800 40px Alegreya'].every(k => document.fonts.check(k)); // un cartiglio scritto prima che arrivi il carattere si riscrive appena c'e'
  function carattere() { if (attesa || pronti()) return; attesa = true; Promise.all(['500 40px Alegreya', '800 40px Alegreya'].map(k => document.fonts.load(k))).then(() => { for (const t of carte.values()) t.dispose(); carte.clear(); if (s && ora) { const d = diChi(ora); s.material.map = carta(nomeDi(ora), d); s.material.needsUpdate = true; } }).catch(() => {}); }
  function carta(chi, d) { carattere();
    const k = chi + '|' + (d ? d[0] + d[1] : ''); if (carte.has(k)) return carte.get(k); const [nome, n, col] = d ? L[d[0]] : ['', 0, ''], righe = [];
    if (chi) righe.push([chi, 74, 800, '#ffd97c', 80]); if (d) { righe.push(chi ? [d[1], 50, 500, '#fff8e6', 58] : [d[1], 66, 800, '#fff8e6', 74]); if (nome !== d[1]) righe.push([nome, 44, 800, col, 52]); }
    const c = document.createElement('canvas'), H = 44 + righe.reduce((a, r) => a + r[4], 0) + (d ? 38 : 0); c.width = W; c.height = H; const g = c.getContext('2d'), F = f => `${f} Alegreya, Georgia, serif`;
    g.fillStyle = 'rgba(12,14,24,.6)'; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 34); g.fill(); g.strokeStyle = '#d8a94a'; g.lineWidth = 5; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; let y = 22;
    for (const [t, mis, peso, tinta, alta] of righe) { let m = mis; do g.font = F(`${peso} ${m}px`); while (g.measureText(t).width > W - 56 && (m -= 2) > 20); g.fillStyle = tinta; g.fillText(t, W / 2, y + alta / 2 + 2); y += alta; }
    if (d) for (let i = 0; i < 7; i++) { const x = W / 2 + (i - 3) * 42; g.beginPath(); for (const [q, w] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) g.lineTo(x + q * 12, y + 17 + w * 12); g.closePath(); g.fillStyle = i < n ? '#f2c25a' : 'rgba(255,255,255,.14)'; g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; carte.set(k, t); return t;
  }
  function scegli() {
    if (musica || ballo || STRIGLIA.attiva) return null; let o = null; if (dialogo) o = dialogo.o; /* mentre si parla resta dov'e' */ else if (modo === 'gioco') { if (azioneOra) o = azioneOra.o; if (VR.attiva && VR.corredo) for (const m of VR.corredo.mani) if (m.mira && m.mira.o && dista(m.mira.o) < (m.mira.entro || 5)) o = m.mira.o; }
    if (VR.attiva && VR.con && !dialogo && dista(VR.con) < 4) o = VR.con;
    if (o && !o.g) { let q = null; for (const id in PERSONE) if (PERSONE[id] === o || (BANCHI[id] && (BANCHI[id] === o || Math.hypot(PERSONE[id].x - o.x, PERSONE[id].z - o.z) < 1.3))) q = GENTE[id]; o = q; } // il pulsante conosce i dati, qui serve la figura
    return o && o.g && o.g.visible && o.g.userData.fig && !o.g.userData.io && accanto(o) ? o : null;
  }
  // conta dove sta davvero la figura: a portata di voce e nello stesso ambiente, mai dietro un muro o in un'altra stanza
  const accanto = o => (dialogo && dialogo.o === o ? dista(o) < 7 : dista(o) < (VR.attiva ? 5 : 4.7) && stessoSpazio(o));
  // il riquadro della missione sfuma finche' starebbe sopra il cartiglio
  let coperto = false; function libera(guarda) { let si = false; if (guarda && riquadro) { const b = $('missione').getBoundingClientRect(), R = riquadro; si = b.width > 0 && b.left < R.x + R.w && b.right > R.x && b.top < R.y + R.h && b.bottom > R.y; } if (si !== coperto) { coperto = si; $('missione').style.opacity = si ? '0' : ''; } }
  function passo(dt) {
    let o = scegli(); const d = o && diChi(o), chi = o ? nomeDi(o) : ''; if (!d && !chi) o = null; if (o && o !== ora && vista < 0.03) { ora = o; if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 30; scena.add(s); } s.material.map = carta(chi, d); s.material.needsUpdate = true; }
    if (ora && o !== ora && !accanto(ora)) vista = 0; vista += ((o && o === ora ? 1 : 0) - vista) * Math.min(1, dt * 7); if (!s) return; s.visible = vista > 0.02 && !!ora && !!ora.g.parent; if (!s.visible) { libera(false); if (!o) ora = null; return; }
    // sopra la testa, centrato; sullo schermo sempre grande uguale. Da molto vicino scende quanto basta per restare intero
    const l = Math.max(0.6, Math.hypot(ora.x - G.x, ora.z - G.z)), mezza = Math.tan(camera.fov * Math.PI / 360), px = 2 * mezza * l / innerHeight, w = VR.attiva ? 0.5 : larga() * px, h = w * s.material.map.image.height / W;
    s.position.set(ora.x, cima(ora) + 0.02 + h / 2, ora.z); if (!VR.attiva) {
      camera.updateMatrixWorld(); dove.copy(s.position).project(camera); const tetto = 1 - 2 * (8 + riservati) / innerHeight - h / (2 * mezza * l); if (dove.z < 1 && dove.y > tetto) { s.position.y -= (dove.y - tetto) * mezza * l; dove.y = tetto; }
      const cx = (dove.x * 0.5 + 0.5) * innerWidth, cy = (0.5 - dove.y * 0.5) * innerHeight; riquadro = { x: cx - w / px / 2, y: cy - h / px / 2, w: w / px, h: h / px }; libera(!dialogo);
    }
    s.scale.set(w, h, 1); s.material.opacity = vista;
  }
  // il punto appena sopra il capo (piume, cuffia e cappello compresi), anche per chi e' seduto
  const cima = o => { const f = o.g.userData.fig, a = f.o; return o.g.position.y + (a.sfarzosa || a.pettine ? 2.16 : 1.92) * (a.scala || 1) - (f.siede ? 0.42 : 0); };
  const larga = () => Math.min(210, innerWidth * 0.52, innerHeight * 0.52); // in punti dello schermo
  let riquadro = null, riservati = 0; // riservati: lo spazio da lasciare in alto per la barra delle contrattazioni
  return { passo, diChi, cima, larga, riserva(n) { riservati = n; }, get riquadro() { return s && s.visible ? riquadro : null; }, get segno() { return s; } };
})();
