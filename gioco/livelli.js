// LIVELLI: accanto alla testa di chi puoi avvicinare appare un cartiglio con il suo livello sociale e il grado.
// Si vede solo quando esce il pulsante per parlargli (nel visore, quando lo punti da vicino) e finche' gli parli. E' un oggetto della scena: vale per telefono, PC e visore.
const LIVELLI = (() => {
  // dal piu' alto al piu' basso: nome, quante tacche d'oro accese su sette, colore del nome
  const L = { re: ['Famiglia reale', 7, '#ffd76a'], alta: ['Alta nobiltà', 6, '#f7c9a0'], nob: ['Nobiltà', 5, '#e9c3e6'], corte: ['Al servizio del Re', 4, '#a9d4f5'], clero: ['Clero', 4, '#e4e0f5'], arte: ['Artisti e borghesia', 3, '#a8e0cf'], serv: ['Servitù', 2, '#d9d2bd'], pop: ['Popolo', 1, '#cbb596'], fuori: ['Fuorilegge', 0, '#f09a8a'] };
  const CHI = { re: ['re', 'Re di Francia'], delfina: ['re', 'Delfina di Francia'], monsieur: ['re', "Duca d'Orléans"], liselotte: ['re', "Duchessa d'Orléans"], maintenon: ['alta', 'Marchesa'], montespan: ['alta', 'Marchesa'], marchese: ['alta', 'Marchese'], sevigne: ['alta', 'Marchesa'], doge: ['alta', 'Doge di Genova'], spagna: ['alta', 'Ambasciatore'],
    isabelle: ['nob', 'Dama di compagnia'], valcourt: ['nob', 'Cavaliere'], bontemps: ['corte', 'Primo valletto di camera'], lully: ['arte', 'Compositore del Re'], lebrun: ['arte', 'Primo pittore del Re'], mansart: ['arte', 'Primo architetto del Re'], lenotre: ['arte', 'Giardiniere del Re'], cassini: ['arte', 'Astronomo'], aquin: ['corte', 'Primo medico del Re'], sarto: ['arte', 'Sarto'],
    guardia: ['corte', 'Guardia svizzera'], guardia2: ['corte', 'Guardia del corpo'], gontran: ['corte', 'Carceriere'], falconiere: ['corte', 'Falconiere'], gaspard: ['serv', 'Capocuoco'], margot: ['serv', 'Fornaia'], etienne: ['serv', 'Palafreniere'], colette: ['serv', 'Governante'], basile: ['serv', 'Sguattero'], toinette: ['serv', 'Capo lavandaia'], jeanne: ['serv', 'Aiuto fornaia'],
    curato: ['clero', 'Parroco'], grimaud: ['arte', 'Mercante di farina'], odette: ['pop', 'Locandiera'], anselme: ['pop', 'Mugnaio'], pierrot: ['pop', 'Bambino del villaggio'], perrine: ['pop', 'Lattaia'], toussaint: ['pop', 'Ortolano'], marthe: ['pop', 'Pescivendola'], blaise: ['pop', 'Vasaio'], colomba: ['fuori', 'Borseggiatrice'], maschera: null, kosa: null, filippo: null };
  const TIPO = { conte: ['nob', 'Conte'], duca: ['alta', 'Duca'], barone: ['nob', 'Barone'], visconte: ['nob', 'Visconte'], ammiraglio: ['alta', 'Ammiraglio'], damerino: ['nob', 'Gentiluomo'], gottoso: ['nob', 'Vecchio signore'], togato: ['arte', 'Magistrato'], presidente: ['arte', 'Magistrato'], finanziere: ['arte', 'Finanziere'], poeta: ['arte', 'Poeta'], abate: ['clero', 'Abate'], paggio: ['serv', 'Paggio'], valletto: ['serv', 'Valletto'], garzone: ['pop', 'Garzone'], carrettiere: ['pop', 'Carrettiere'], pastore: ['pop', 'Pastore'], ronda: ['corte', 'Guardia'], ladro: ['fuori', 'Ladro'], detenuto: ['fuori', 'Detenuto'] };
  function diChi(o) { // chi e' solo di passaggio si riconosce dall'abito; di chi nasconde la sua identita' non si dice nulla
    for (const id in GENTE) if (GENTE[id] === o) { if (id in CHI) return CHI[id]; break; } const d = o.dati; if (d && d.nome) for (const id in OSPITI_L()) if (OSPITI_L()[id] === d && CHI[id]) return CHI[id];
    const a = o.g.userData.fig.o; if (a.maschera !== undefined) return null; if (TIPO[a.tipo]) return TIPO[a.tipo]; if (a.alabarda) return ['corte', 'Guardia']; if (a.livrea) return ['serv', 'Valletto']; if (a.donna) return a.cuffia ? ['pop', 'Donna del villaggio'] : ['nob', 'Dama di corte']; return a.corti ? ['pop', 'Uomo del villaggio'] : ['nob', 'Cortigiano'];
  }
  const OSPITI_L = () => (typeof OSPITI === 'object' ? OSPITI : {}), W = 640, H = 236, carte = new Map(), dove = new THREE.Vector3(); let s = null, ora = null, vista = 0;
  function carta([liv, grado]) {
    const k = liv + grado; if (carte.has(k)) return carte.get(k); const [nome, n, col] = L[liv], c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), F = f => `${f} Alegreya, Georgia, serif`;
    const scrivi = (t, y, mis, peso, tinta) => { let m = mis; do g.font = F(`${peso} ${m}px`); while (g.measureText(t).width > W - 72 && (m -= 2) > 20); g.fillStyle = tinta; g.fillText(t, W / 2, y); };
    g.fillStyle = 'rgba(12,14,24,.6)'; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 34); g.fill(); g.strokeStyle = '#d8a94a'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(216,169,74,.45)'; g.lineWidth = 2; g.beginPath(); g.roundRect(18, 18, W - 36, H - 36, 24); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; scrivi(nome, 70, 66, 800, col); scrivi(grado, 134, 50, 500, '#fff8e6');
    for (let i = 0; i < 7; i++) { const x = W / 2 + (i - 3) * 42; g.beginPath(); for (const [q, w] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) g.lineTo(x + q * 12, 190 + w * 12); g.closePath(); g.fillStyle = i < n ? '#f2c25a' : 'rgba(255,255,255,.14)'; g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; carte.set(k, t); return t;
  }
  function scegli() {
    if (musica || ballo || STRIGLIA.attiva) return null; let o = null; if (dialogo) return null; /* mentre si parla basta il nome sopra la testa */ if (modo === 'gioco') { if (azioneOra) o = azioneOra.o; if (VR.attiva && VR.corredo) for (const m of VR.corredo.mani) if (m.mira && m.mira.o && dista(m.mira.o) < (m.mira.entro || 5)) o = m.mira.o; }
    if (VR.attiva && VR.con && !dialogo && dista(VR.con) < 4) o = VR.con;
    if (o && !o.g) { let q = null; for (const id in PERSONE) if (PERSONE[id] === o || (BANCHI[id] && (BANCHI[id] === o || Math.hypot(PERSONE[id].x - o.x, PERSONE[id].z - o.z) < 1.3))) q = GENTE[id]; o = q; } // il pulsante conosce i dati, qui serve la figura
    return o && o.g && o.g.visible && o.g.userData.fig && !o.g.userData.io && accanto(o) ? o : null;
  }
  // conta dove sta davvero la figura: a portata di voce e nello stesso ambiente, mai dietro un muro o in un'altra stanza
  const accanto = o => (dialogo && dialogo.o === o ? dista(o) < 7 : dista(o) < (VR.attiva ? 5 : 3.6) && stessoSpazio(o));
  function passo(dt) {
    let o = scegli(); const d = o && diChi(o); if (!d) o = null; if (o && o !== ora && vista < 0.03) { ora = o; if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 30; scena.add(s); } s.material.map = carta(d); s.material.needsUpdate = true; }
    if (ora && o !== ora && !accanto(ora)) vista = 0; vista += ((o && o === ora ? 1 : 0) - vista) * Math.min(1, dt * 7); if (!s) return; s.visible = vista > 0.02 && !!ora && !!ora.g.parent; if (!s.visible) { if (!o) ora = null; return; }
    // a fianco della testa, dalla parte opposta alle risposte; sullo schermo sempre grande uguale, e se di lato non ci sta sale sopra il capo
    const a = ora.g.userData.fig.o, k = a.scala || 1, l = Math.max(0.6, Math.hypot(ora.x - G.x, ora.z - G.z)), mezza = Math.tan(camera.fov * Math.PI / 360), dx = (ora.x - G.x) / l, dz = (ora.z - G.z) / l, w = VR.attiva ? 0.32 : Math.min(112, innerWidth * 0.27) * 2 * mezza * l / innerHeight, m = (a.donna ? 0.17 : 0.18) * k + w / 2, y = ora.g.position.y + (1.7 + (a.cappello ? 0.03 : 0)) * k;
    s.position.set(ora.x + dz * m, y, ora.z - dx * m); if (!VR.attiva) {
      camera.updateMatrixWorld(); dove.copy(s.position).project(camera); const bordo = -0.96 + w / (2 * mezza * camera.aspect * l), fuori = Math.max(0, bordo - dove.x), alza = Math.min(1, fuori / 0.12); // quanto manca al bordo
      if (fuori) { const q = fuori * mezza * camera.aspect * l; s.position.x -= dz * q; s.position.z += dx * q; s.position.y += alza * ((a.sfarzosa ? 0.42 : a.cappello || a.donna ? 0.27 : 0.23) * k + w * H / W / 2); }
    }
    s.scale.set(w, w * H / W, 1); s.material.opacity = vista;
  }
  return { passo, diChi, get segno() { return s; } };
})();
