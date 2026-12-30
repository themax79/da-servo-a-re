// IL GIOCO IN VR (WebXR). La partita e' la stessa del telefono: qui ci sono solo camminata, puntamento e schermi dentro la scena.
// Le finestre HTML in VR non si vedono: vrpagine.js le ridisegna su una lastra, e il laser preme i pulsanti veri.
const VR = { attiva: null, apre: false, con: null, corredo: null, coda: [], sporca: false, video: null }; // con: il passante che si e' fermato a parlare
const VR_PASSO = 2.6, VR_CORSA = 5, VR_SCATTO = Math.PI / 6;
const VR_TEMPO = 0.6; // in VR si cammina piu' piano: il tempo dei compiti scorre in proporzione
const VR_FOLLA = {
  dama: ['Una dama di corte', ['Avete visto il mio ventaglio? Senza, non posso nemmeno sospirare.', 'Con questi tacchi la Galleria sembra lunga una lega.', 'Si dice che stasera il Re sia di buon umore. Si dice.']],
  signore: ['Un cortigiano', ['Aspetto da tre mesi un cenno del Re. Oggi me lo sento.', 'A Versailles si va ovunque, purché si finga di avere fretta.', 'La mia stanza è una soffitta, ma l\'indirizzo è magnifico.']],
  paesana: ['Una donna del villaggio', ['Dal castello arriva la musica fin qui. Gratis, per fortuna.', 'Mia figlia vuole fare la cameriera a corte. Le ho detto: prima impara a correre.', 'Se compri le uova, guarda la gallina, non chi te le vende.']],
  paesano: ['Un uomo del villaggio', ['Quando il Re passa in carrozza, i miei cavoli si coprono di polvere. Ma che polvere elegante!', 'Ho portato pietre al castello per undici anni. Quella finestra lassù è mia, in un certo senso.', 'Piove, non piove. Il grano non legge gli almanacchi.']],
  ronda: ['Guardia di ronda', ['Tutto tranquillo. Per ora.', 'Di notte questi corridoi scricchiolano come una nave.', 'Qui spariscono più cucchiai che cortigiani.']]
};
const prossima = f => { if (VR.attiva) VR.coda.push(f); else requestAnimationFrame(f); }; // in VR il browser non chiama requestAnimationFrame

// ---------------- Si puo' fare? ----------------
// Chrome su Android offre la VR anche ai telefoni, per i visori di cartone: li' il pulsante confonderebbe soltanto.
const vrTelefono = () => /Android/.test(navigator.userAgent) && !/OculusBrowser|Quest|VR Safari|Pico/i.test(navigator.userAgent);
async function cercaVisore() {
  let ok = false; try { ok = !!navigator.xr && !vrTelefono() && await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) { /* niente visore */ }
  VR.supportata = ok; $('bVR').hidden = !ok;
}
function vrDaTitolo() {
  if (leggi()) return entraInVR(); vistaTitolo('vNome'); $('nome').focus(); $('nAvviso').textContent = 'Prima scrivi il nome e premi «Inizia a servire». Poi apri il menu ☰ e scegli «Entra in VR».';
}

// ---------------- Lastre di testo ----------------
function lastraVR(larga, alta, px, ordine = 60) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * alta / larga); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larga, alta), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = ordine; m.visible = false; m.userData = { c, t }; return m;
}
function righeVR(g, testo, font, larga) { g.font = font; const out = []; let r = ''; for (const p of testo.split(' ')) { if (r && g.measureText(r + ' ' + p).width > larga) { out.push(r); r = p; } else r = r ? r + ' ' + p : p; } out.push(r); return out; }
const VRF = (n, forte) => `${forte ? 800 : 500} ${n}px Alegreya, sans-serif`;
function scriviVR(m, righe, stile = {}) { // righe: [testo, corpo, colore]
  const { c, t } = m.userData, g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); vrTondo(g, 3, 3, w - 6, h - 6, 24); g.fillStyle = stile.fondo || 'rgba(12,14,24,.6)'; g.fill(); g.lineWidth = 5; g.strokeStyle = stile.bordo || '#c9973a'; g.stroke();
  g.textBaseline = 'middle'; g.textAlign = 'center'; const v = []; let y = 0; for (const [testo, corpo, col] of righe) { let k = corpo, r; do { r = righeVR(g, testo, VRF(k, corpo > 40), w - 50); k -= 4; } while (r.length > 1 && k > 24 && righe.length > 1); for (const q of r) { v.push([q, VRF(k + 4, corpo > 40), col, y + corpo * 0.6]); y += corpo * 1.2; } }
  for (const [q, f, col, a] of v) { g.font = f; g.fillStyle = col; g.fillText(q, w / 2, (h - y) / 2 + a, w - 40); } g.textAlign = 'left'; t.needsUpdate = true;
}

// ---------------- Tutto quello che serve in scena ----------------
function corredoVR() {
  const carro = new THREE.Group(), corpo = new THREE.Group(), q = { carro, corpo, mani: [] }, piatto = (col, o) => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthTest: false, depthWrite: false, fog: false, ...o })); carro.add(corpo);
  for (let i = 0; i < 2; i++) {
    const m = rend.xr.getController(i);
    const raggio = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, -0.06), V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xf0c65c, transparent: true, opacity: 0.45, fog: false }));
    const punto = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, fog: false })); punto.renderOrder = 70; punto.visible = false;
    const ev = piatto(0xffffff, { opacity: 0.22 }); ev.renderOrder = 63; ev.visible = false;
    m.add(raggio); const mano = { m, raggio, punto, ev, src: null, mira: null, ui: null }; q.mani.push(mano); carro.add(m);
    m.addEventListener('connected', e => { mano.src = e.data; }); m.addEventListener('disconnected', () => { mano.src = mano.mira = mano.ui = null; }); m.addEventListener('select', () => VR.attiva && grillettoVR(mano));
  }
  // camminando con la levetta il bordo della vista si scurisce: aiuta contro la nausea
  const tex = tela(256, 256, g => { const k = g.createRadialGradient(128, 128, 34, 128, 128, 82); k.addColorStop(0, 'rgba(6,8,20,0)'); k.addColorStop(1, 'rgba(6,8,20,1)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); }, { fermo: true });
  q.bordo = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); q.bordo.renderOrder = 50; q.bordo.position.z = -0.6; q.bordo.visible = false; q.bordo.frustumCulled = false;
  // la finestra del gioco, con il segno che corre nelle prove di tempo
  const pag = nuovaPaginaVR(); q.finestra = piatto(0xffffff, { map: pag.t }); q.finestra.renderOrder = 61; q.finestra.visible = false; q.finestra.userData.pag = pag; q.segno = piatto(0xffffff); q.segno.renderOrder = 62; q.segno.visible = false; q.finestra.add(q.segno);
  const pagR = nuovaPaginaVR(); q.risposte = piatto(0xffffff, { map: pagR.t }); q.risposte.renderOrder = 61; q.risposte.visible = false; q.risposte.userData.pag = pagR; // i pulsantini accanto a chi parla
  // strisce sospese davanti al corpo
  q.hud = lastraVR(0.66, 0.176, 960); q.azione = lastraVR(0.52, 0.074, 760); q.avvisi = lastraVR(0.86, 0.3, 960, 66); q.luogo = lastraVR(0.9, 0.16, 768); q.nome = lastraVR(0.8, 0.2, 768); corpo.add(q.hud, q.azione, q.avvisi, q.luogo);
  q.hud.position.set(0, -0.43, -0.9); q.hud.rotation.x = -0.62; q.azione.position.set(0, -0.3, -1); q.azione.rotation.x = -0.35; q.avvisi.position.set(0, 0.3, -1.2); q.luogo.position.set(0, 0.52, -1.9);
  const forma = new THREE.Shape(); [[0, 1], [0.8, -0.87], [0, -0.4], [-0.8, -0.87]].forEach(([x, y], i) => (i ? forma.lineTo(x, y) : forma.moveTo(x, y))); const punta = col => { const m = new THREE.Mesh(new THREE.ShapeGeometry(forma), new THREE.MeshBasicMaterial({ color: col, depthTest: false, transparent: true, fog: false, side: THREE.DoubleSide })); m.renderOrder = 62; m.visible = false; q.hud.add(m); return m; };
  q.freccia = punta(0xf0c65c); q.freccia.scale.setScalar(0.033); q.freccia.position.set(-0.275, 0, 0.002); q.freccia2 = punta(0xff5562); q.freccia2.scale.setScalar(0.028); q.freccia2.position.set(-0.275, 0.125, 0.002);
  q.libro = libroVR(); rend.xr.addEventListener('sessionend', esceVR);
  q.occhio = new MutationObserver(l => { if (l.some(m => !(m.type === 'attributes' && m.target.matches && m.target.matches('.fuoco b,#bCorsa')))) VR.sporca = true; }); return q;
}

// ---------------- Entrare e uscire ----------------
function guastoVR(t) { if (modo === 'titolo') { $('vrAvviso').textContent = t; $('vrAvviso').hidden = false; } else avviso(t, 'male'); }
async function entraInVR() {
  if (VR.attiva || VR.apre || !navigator.xr) return; VR.apre = true; $('vrAvviso').hidden = true; SUONI.avvia(); VOLUME.applica();
  if (modo !== 'titolo') { salva(); if (altrove) { VR.apre = false; return; } }
  let s = null;
  try {
    s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] });
    if (modo === 'titolo') { mia = crudo(); st = leggi() || st; entra(false); } else chiudi(); ferma(); await Promise.all(['500 20px Alegreya', '800 20px Alegreya', '400 20px Fell', 'italic 400 20px Corsivo'].map(f => document.fonts.load(f))).catch(() => {});
    const q = VR.corredo = VR.corredo || corredoVR(); let scala = 1; try { scala = Math.max(0.65, Math.min(1.24, Number(localStorage.getItem(CHIAVE + '-nitidezza')) || 1)); } catch (e) { /* si usa la nitidezza piena */ }
    VR.attiva = { s, scala, allinea: true, t: 0, v: 0, tasti: {}, scatti: {}, corsa: 0, fps: 0, n: 0, tn: 0, medie: [], frasi: new Map(), firma: {}, testa: V(0, 1.6, 0) }; IO.alta = 0; vestiIo(true); document.body.classList.add('vr');
    G.y = undefined; if (mano) aggiornaMano(); scena.remove(camera); q.carro.add(camera); scena.add(q.carro, q.finestra, q.risposte, q.nome, q.libro.g, ...q.mani.map(m => m.punto)); camera.add(q.bordo);
    for (const id of ['pannello', 'ballo']) q.occhio.observe($(id), { childList: true, subtree: true, characterData: true, attributes: true }); q.occhio.observe($('velo'), { attributes: true });
    rend.xr.enabled = true; rend.xr.setReferenceSpaceType('local-floor'); rend.xr.setFramebufferScaleFactor(scala); await rend.xr.setSession(s); rend.xr.setFoveation(0.35); // ai lati un po' meno nitido, ma senza scalini che tremano
    s.addEventListener('visibilitychange', () => { if (s.visibilityState === 'hidden') { salva(); if (SUONI.ctx) SUONI.ctx.suspend(); } else if (SUONI.ctx) SUONI.ctx.resume(); });
    const rs = rend.xr.getReferenceSpace(); if (rs && rs.addEventListener) rs.addEventListener('reset', () => { if (VR.attiva) VR.attiva.allinea = true; });
    try { if (s.supportedFrameRates && [...s.supportedFrameRates].includes(72)) await s.updateTargetFrameRate(72); } catch (e) { /* resta la frequenza del visore */ }
    if (VR.attiva) { guidaVR(); rend.setAnimationLoop(cicloVR); }
  } catch (e) {
    console.warn('VR non avviata', e); if (s) await s.end().catch(() => {}); esceVR(); guastoVR('Il visore non ha aperto la VR. Riprova, e se chiede un permesso scegli Consenti.');
  }
  VR.apre = false;
}
function esceVR() {
  const a = VR.attiva, q = VR.corredo; if (!a) return; STRIGLIA.smetti(); MONTA.sede = null; if (musica) chiudiMusica(); VR.attiva = null; VR.con = null; rend.setAnimationLoop(null); rend.xr.enabled = false; q.occhio.disconnect(); document.body.classList.remove('vr');
  // se il visore ha faticato, la prossima volta si parte con un'immagine un po' meno nitida
  const m = a.medie.sort((x, y) => x - y); if (m.length > 8) { const k = m[m.length >> 1], n = k < 62 ? a.scala - 0.12 : k > 69 ? a.scala + 0.12 : a.scala; try { localStorage.setItem(CHIAVE + '-nitidezza', Math.max(0.65, Math.min(1.24, n)).toFixed(2)); } catch (e) { /* spazio finito */ } }
  q.carro.remove(camera); camera.remove(q.bordo); q.libro.g.visible = q.finestra.visible = q.risposte.visible = false; q.libro.el = null; scena.remove(q.carro, q.finestra, q.risposte, q.nome, q.libro.g, ...q.mani.map(k => k.punto)); scena.add(camera); camera.scale.set(1, 1, 1); camera.zoom = 1; camera.rotation.order = 'YXZ';
  G.pitch = 0; G.y = undefined; ultimo = performance.now(); aggiornaMano(); if (SUONI.ctx) SUONI.ctx.resume(); adatta(); if (libro) { impagina(libro.i); libro.volume.classList.add('aperto'); } VR.coda.splice(0).forEach(f => requestAnimationFrame(f)); if (modo === 'gioco') hud(); salva();
  if (VR.video) { const v = VR.video; VR.video = null; apriVideo(...v); const b = document.createElement('button'); b.className = 'forte'; b.textContent = 'Torna in VR'; b.onclick = entraInVR; $('pannello').querySelector('.chiudi').before(b); }
}
function guidaVR() {
  const a = VR.attiva;
  pannello(`<h2>In VR</h2><ul><li><b>Levetta sinistra</b>Cammini dove guardi. Tieni la levetta in fondo, o premi l'impugnatura, per correre. Premi la levetta per rileggere che cosa devi fare.</li><li><b>Levetta destra</b>Ti giri a scatti. Nel diario volta pagina.</li><li><b>Grilletto</b>Punta persone, stelle dorate e pulsanti, poi premi.</li><li><b>Tasto A o X</b>Fa quello che leggi nella striscia dorata in basso, e nei dialoghi continua.</li><li><b>Tasto B o Y</b>Apre il menu e chiude le finestre.</li><li><b>Il tuo corpo</b>Abbassa lo sguardo per vedere come sei vestito, o mettiti davanti a uno specchio. L'abito cambia a ogni grado.</li></ul><p class="sotto" style="margin:0">Segui la freccia davanti a te. Il tempo dei compiti scorre più piano che sul telefono. Se ti gira la testa, fai una pausa.${a.fps ? ` Fluidità: ${a.fps} immagini al secondo.` : ''}</p><button class="forte" data-chiudi="1">Ho capito</button>`);
}
function menuVR() {
  const o = st.opz; pannello(`<h2>Menu</h2><p class="sotto">${esc(st.nome)}, ${descrivi(st)}. La partita si salva da sola.</p><div class="opz"><button data-q="diario">${ICONE.libro}Diario</button><button data-q="mappa">${ICONE.mappa}Mappa della reggia</button>${VOLUME.riga('musica')}${VOLUME.riga('suoni')}<button data-q="voci">${ICONE.voci}Voci: ${VOCI.accese() ? 'accese' : 'spente'}</button>${SOTTOTITOLI.tasto('data-q')}<button data-q="grafica">${ICONE.grafica}Grafica: ${GRAFICA.scelta}</button><button data-q="guida">${ICONE.aiuto}Comandi in VR</button><button data-q="casa">${ICONE.casa}Torna al cancello d'ingresso</button><button data-q="esci" class="rosso">${ICONE.esci}Esci dalla VR</button></div>${CHIUDI}`, b => {
    const k = b.dataset.q; if (b.dataset.vol) VOLUME.tocca(b); if (k === 'diario') apriDiario(); if (k === 'mappa') apriMappa(); if (k === 'grafica') { scegliGrafica(); VR.attiva.lente = 0; menuVR(); } if (k === 'guida') guidaVR(); if (k === 'casa') tornaCasa(); if (k === 'esci') { chiudi(); VR.attiva.s.end().catch(() => {}); }
    if (k === 'sottotitoli') { SOTTOTITOLI.cambia(); menuVR(); }
    if (k === 'voci') { o.voci = !VOCI.accese(); VOCI.scarica(); salva(); menuVR(); }
  });
}
function videoVR(d, pagina) { VR.video = [d, pagina]; chiudi(); VR.attiva.s.end().catch(() => {}); } // YouTube si vede solo nel browser

// ---------------- Puntare e premere ----------------
const vrA = new THREE.Vector3(), vrB = new THREE.Vector3(), vrC = new THREE.Vector3(), vrQ = new THREE.Quaternion(), vrTiro = new THREE.Raycaster();
const vibraVR = (mano, f = 0.3, ms = 40) => { try { mano.src.gamepad.hapticActuators[0].pulse(f, ms); } catch (e) { /* controller senza vibrazione */ } };
function bersagliVR() {
  const out = []; for (const id in GENTE) out.push({ o: GENTE[id], nome: GENTE[id].dati.nome.split(',')[0], entro: 5, f: () => parla(id) });
  passanti.forEach((p, i) => out.push({ o: p, folla: follaDi(PASSANTI[i].asp) })); ronda.forEach(p => out.push({ o: p, folla: 'ronda' })); return out;
}
function chiacchieraVR(t) { const a = VR.attiva, [nome, frasi] = VR_FOLLA[t.folla], k = a.frasi.get(t.o) || 0; a.frasi.set(t.o, k + 1); VR.con = t.o; a.tCon = 4; SUONI.effetto('prendi'); avviso(`${nome}: «${frasi[k % frasi.length]}»`); VOCI.di(t.folla === 'ronda' ? 'guardia2' : t.folla, frasi[k % frasi.length], t.o); }
// sul telefono: le stesse frasi, con i sottotitoli e il pulsantino accanto a chi parla
const follaDi = a => (a.cuffia || a.corti ? (a.donna ? 'paesana' : 'paesano') : a.donna ? 'dama' : 'signore'); // chi passeggia in paese dice altre cose
function chiacchiera(p, folla) { const [nome, frasi] = VR_FOLLA[folla], k = p.frase = ((p.frase === undefined ? -1 : p.frase) + 1) % frasi.length; SUONI.effetto('prendi'); parlato(folla, nome, frasi[k], risposta('A presto', 'data-chiudi="1"'), null, { di: p }); }
function miraVR(mano, gente, schermi) {
  mano.mira = mano.ui = null; mano.punto.visible = mano.ev.visible = false; if (!mano.src) { mano.raggio.visible = false; return; } mano.raggio.visible = true; let lung = 3, acceso = false;
  mano.m.updateWorldMatrix(true, false); vrA.setFromMatrixPosition(mano.m.matrixWorld); vrB.set(0, 0, -1).transformDirection(mano.m.matrixWorld);
  if (schermi.length) {
    vrTiro.set(vrA, vrB); const h = vrTiro.intersectObjects(schermi, false)[0]; if (h) {
      const m = h.object, p = m.userData.pag, x = h.uv.x * p.w, y = (1 - h.uv.y) * p.h, b = p.pulsanti.find(k => x > k.x - 5 && x < k.x + k.w + 5 && y > k.y - 4 && y < k.y + k.h + 4); mano.ui = { b, lato: m.userData.lato }; lung = h.distance; mano.punto.visible = true; mano.punto.position.copy(h.point); acceso = !!b;
      if (b) { const e = mano.ev, u = (b.x + b.w / 2) / p.w - 0.5, v = (b.y + b.h / 2) / p.h - 0.5; m.add(e); e.visible = true; if (m.userData.lato !== undefined) { e.rotation.x = -S / 2; e.position.set(u * VRL.w, 0.001, v * VRL.h); e.scale.set(b.w / p.w * VRL.w, b.h / p.h * VRL.h, 1); } else { e.rotation.x = 0; e.position.set(u, -v, 0.001); e.scale.set(b.w / p.w, b.h / p.h, 1); } }
    }
  } else if (modo === 'gioco') {
    let meglio = Infinity; const prova = (x, y, z, largo, t) => { vrC.set(x, y, z).sub(vrA); const k = vrC.dot(vrB); if (k < 0.1) return; const d = Math.sqrt(Math.max(0, vrC.lengthSq() - k * k)); if (d < largo + k * 0.045 && d + k * 0.2 < meglio) { meglio = d + k * 0.2; mano.mira = t; lung = k; } };
    for (const t of gente) { const o = t.o; if (o.g.visible && dista(o) < (t.entro || 5) && stessoSpazio(o)) for (const h of [0.5, 0.9, 1.3, 1.65]) prova(o.x, o.g.position.y + h, o.z, 0.3, t); }
    for (const d of DETTAGLI) if (stelle[d.id].visible && dista(d) < 30) prova(d.x, d.y, d.z, 0.18, { d, o: d, nome: d.nome + (d.video ? VIDEO : ''), entro: 30, f: () => apriDettaglio(d) }); acceso = !!mano.mira;
  }
  mano.raggio.scale.z = lung; mano.raggio.material.opacity = acceso ? 0.95 : 0.4;
}
function grillettoVR(mano) {
  const u = mano.ui; if (musica) return; if (!$('velo').hidden || ballo) { if (SOTTOTITOLI.attende() && performance.now() - apertoA > 350) return SOTTOTITOLI.subito(); if (!u) return; vibraVR(mano); if (u.b) return u.b.e.isConnected && u.b.e.click(); if (u.lato !== undefined) giraA(libro.i + (u.lato ? libro.per : -libro.per)); return; }
  if (EVO.grillettoVR(mano)) return; if (modo !== 'gioco') return; vibraVR(mano); const t = mano.mira; if (t && !t.folla && dista(t.o) < t.entro) return t.f(); if (t && t.folla && dista(t.o) < 5 && !(azioneOra && /ladro|guardia/.test(azioneOra.testo))) return chiacchieraVR(t);
  if (azioneOra && !(t && !t.folla)) faiVR();
}
function faiVR() { if (!azioneOra || performance.now() - fattaA < 400) return; fattaA = performance.now(); azioneOra.f(); }
function tastoAVR() {
  if (musica) { musica.posa = true; return; } // A rimette tastiera e note davanti a te
  if ($('velo').hidden) { if (modo === 'gioco') faiVR(); return; } if (libro || performance.now() - apertoA < 350) return; if (SOTTOTITOLI.attende()) return SOTTOTITOLI.subito();
  const v = [...$('pannello').querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent), f = v.filter(b => b.classList.contains('forte')); if (f.length === 1) f[0].click(); else if (v.length === 1) v[0].click();
}
function tastoBVR() { if (ballo) return void chiudiBallo(); if (musica) return void chiudiMusica(); if (STRIGLIA.attiva) return void STRIGLIA.smetti(); if ($('velo').hidden) { if (modo === 'gioco') menuVR(); } else if (libro || !bloccato) esci(); }
// un colpo di levetta: passi di danza, pagine del diario, mosse dell'impasto. Restituisce vero se e' servito a qualcosa.
function colpoVR(v) {
  if (musica || STRIGLIA.attiva) return true;
  if (ballo) { const b = ballo, r = !b.dato && b.k >= 0; rispondi({ sx: 'sinistra', dx: 'destra', giu: 'inchino', su: 'giro' }[v]); if (r) VR.corredo.mani.forEach(m => vibraVR(m, b.scossa ? 0.9 : 0.35, b.scossa ? 180 : 50)); return true; }
  if (libro) { if (v === 'dx') giraA(libro.i + libro.per); if (v === 'sx') giraA(libro.i - libro.per); return true; }
  if (impasto && $('iCorsa')) { const b = $('pannello').querySelector(`[data-m="${{ sx: 'piega', giu: 'premi', dx: 'gira' }[v]}"]`); if (b) b.click(); return true; }
  return !$('velo').hidden;
}

// ---------------- Ogni immagine ----------------
const vrGira = (r, x, z) => [x * Math.cos(r) + z * Math.sin(r), -x * Math.sin(r) + z * Math.cos(r)], vrAngolo = a => Math.atan2(Math.sin(a), Math.cos(a));
function cicloVR(t, frame) {
  const a = VR.attiva, q = VR.corredo; if (!a || !frame) return; const rs = rend.xr.getReferenceSpace(), pv = rs && frame.getViewerPose(rs); if (!pv) return;
  const ms = a.t ? t - a.t : 14, dt = Math.min(0.1, Math.max(0, ms / 1000)); a.t = t; a.n++; a.tn += ms; if (a.tn > 1000) { a.fps = Math.round(a.n * 1000 / a.tn); if (a.s.visibilityState === 'visible') { a.medie.push(a.fps); a.lente = a.fps < 58 ? (a.lente || 0) + 1 : 0; if (a.lente > 6 && GRAFICA.bella) { a.lente = 0; troppoLento(); } } if (a.medie.length > 600) a.medie.shift(); a.n = a.tn = 0; }
  a.frame = frame; a.rs = rs; tempoTot += dt; VR.coda.splice(0).forEach(f => f(t)); const p = pv.transform.position, o = pv.transform.orientation, carro = q.carro;
  vrA.set(0, 0, -1).applyQuaternion(vrQ.set(o.x, o.y, o.z, o.w)); if (Math.hypot(vrA.x, vrA.z) > 0.25) a.sguardo = Math.atan2(-vrA.x, -vrA.z); const locale = a.sguardo || 0;
  if (a.g && Math.hypot(G.x - a.g[0], G.z - a.g[1]) > 0.02) a.allinea = true; // il gioco ha spostato il giocatore
  if (a.allinea) { a.allinea = false; carro.rotation.y = G.yaw - locale; const [x, z] = vrGira(carro.rotation.y, p.x, p.z); carro.position.x = G.x - x; carro.position.z = G.z - z; a.posa = q.libro.posa = true; a.corpoYaw = undefined; }
  // controller: sinistra cammina, destra gira
  let mx = 0, my = 0, corre = false; const giu = { a: false, b: false, l: false }; let [hx, hz] = vrGira(carro.rotation.y, p.x, p.z);
  for (const s of a.s.inputSources) {
    const c = s.gamepad; if (!c) continue; const i = c.axes.length > 3 ? 2 : 0, x = c.axes[i] || 0, y = c.axes[i + 1] || 0, b = k => !!(c.buttons[k] && c.buttons[k].pressed), destra = s.handedness === 'right';
    if (!destra) { mx = x; my = -y; } if (b(1)) corre = true; if (b(3)) giu.l = true; if (b(4)) giu.a = true; if (b(5)) giu.b = true;
    const n = Math.max(Math.abs(x), Math.abs(y)); if (n < 0.35) a.scatti[s.handedness] = false; else if (n > 0.65 && !a.scatti[s.handedness]) {
      a.scatti[s.handedness] = true; const v = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'dx' : 'sx') : y > 0 ? 'giu' : 'su';
      if (!colpoVR(v) && destra && (v === 'dx' || v === 'sx')) { const tx = carro.position.x + hx, tz = carro.position.z + hz; carro.rotation.y -= Math.sign(x) * VR_SCATTO; [hx, hz] = vrGira(carro.rotation.y, p.x, p.z); carro.position.x = tx - hx; carro.position.z = tz - hz; a.corpoYaw = undefined; }
    }
  }
  if (giu.b && !a.tasti.b) tastoBVR(); if (giu.a && !a.tasti.a) tastoAVR(); if (giu.l && !a.tasti.l) allarga(); a.tasti = giu; if (!VR.attiva) return;
  if (a.g && Math.hypot(G.x - a.g[0], G.z - a.g[1]) > 0.02) { a.allinea = true; a.v = 0; } // una scelta ha spostato il giocatore: si riparte dalla prossima immagine
  else if (MONTA.si()) { if (MONTA.sede) G.yaw = carro.rotation.y + locale; G.pitch = 0; a.v = 0; if (SELLA.su && modo === 'gioco') SELLA.guida(dt, mx, my, corre); a.corsa += ((SELLA.su && Math.abs(SELLA.v) > 0.4 ? 0.55 : 0) - a.corsa) * Math.min(1, dt * 3); }
  else if (!ballo && !musica) {
    G.yaw = carro.rotation.y + locale; G.pitch = 0;
    // passi veri nella stanza: il corpo segue la testa finche' puo'; se la testa va oltre un muro, si sposta la reggia
    sposta(carro.position.x + hx - G.x, carro.position.z + hz - G.z); const n = Math.min(1, Math.hypot(mx, my)), va = n > 0.15 && modo === 'gioco'; a.v = va ? n : 0;
    if (va) { const corsa = corre ? 1 : ANDATURA.dopo(n, dt); if (corsa > 0.5) corre = true; const k = (VR_PASSO + (VR_CORSA - VR_PASSO) * corsa) * dt, s = Math.sin(G.yaw), c = Math.cos(G.yaw), x0 = G.x, z0 = G.z; sposta((-s * my + c * mx) * k, (-c * my - s * mx) * k); carro.position.x += G.x - x0; carro.position.z += G.z - z0; }
    const ex = carro.position.x + hx - G.x, ez = carro.position.z + hz - G.z, e = Math.hypot(ex, ez); if (e > 0.4) { carro.position.x -= ex * (1 - 0.4 / e); carro.position.z -= ez * (1 - 0.4 / e); }
    a.corsa += ((va ? (corre ? 0.95 : 0.75) : 0) - a.corsa) * Math.min(1, dt * 9);
  } else { a.corsa = 0; if (ballo) gestiVR(p); else posaMusicaVR(p, locale); }
  q.bordo.material.opacity = a.corsa; q.bordo.visible = a.corsa > 0.02; a.g = [G.x, G.z];
  if (modo === 'gioco') passoGioco(dt); else if (modo === 'ballo') passoBallo(dt); else if (modo === 'musica') passoMusica(dt); else if (modo === 'striglia') STRIGLIA.passo(dt); if (!VR.attiva) return;
  if (VR.con && (a.tCon -= dt) <= 0) VR.con = null; SOTTOTITOLI.passo(); LIVELLI.passo(dt); porteEVista(dt); luci(dt); notte(dt); muoviGente(dt); acque(dt); vita(dt);
  const y = altezza(stanzaOra, G.x, G.z); G.y = G.y === undefined || Math.abs(G.y - y) > 1.2 ? y : G.y + (y - G.y) * Math.min(1, dt * 12); carro.position.y = G.y - (musica ? musica.seduto || 0 : 0); SELLA.passo(dt); CARROZZA.mostra(dt); if (MONTA.si()) [hx, hz] = MONTA.vr(p, locale); carro.updateMatrixWorld(true);
  a.testa.set(carro.position.x + hx, carro.position.y + p.y, carro.position.z + hz); cielo.position.copy(a.testa); if (mano) mano.position.set(0, -0.56 + Math.sin((G.passo || 0) * 0.5) * 0.01 * (G.ampiezza || 0), -0.5);
  schermiVR(dt, p, locale); clima(); SUONI.aggiorna(); passoIo(dt); ANIMALI.passo(dt); ioTocca(); SARTO.passo(dt); STRIGLIA.dopo(dt); SELLA.dopo(dt); disegnaScena();
}
// nel ballo contano anche i movimenti veri: un inchino o un passo di lato
function gestiVR(p) {
  const a = VR.attiva, b = ballo, [x] = vrGira(VR.corredo.carro.rotation.y, p.x, p.z); if (b.k !== a.figura) { a.figura = b.k; a.da = [x, p.y]; } if (b.dato || b.k < 0 || b.k >= b.n) return;
  const lato = a.da[0] - x, f = b.figura; if ((f === 'inchino' && a.da[1] - p.y > 0.17) || (f === 'destra' && lato > 0.22) || (f === 'sinistra' && lato < -0.22)) { rispondi(f); VR.corredo.mani.forEach(m => vibraVR(m)); } // di fronte alla dama la destra e' verso -x
}
const vrRuota = e => { const m = /rotate\((-?[\d.e+-]+)rad/.exec(e.style.transform); return m ? parseFloat(m[1]) : 0; };
// sottotitoli davanti al petto di chi parla, risposte sospese alla sua destra, all'altezza degli occhi
function dialogoVR(f, R, el, nuovo, yaw) {
  const a = VR.attiva, t = a.testa, o = dialogo.o; if (nuovo || a.fresca) { a.fresca = false; dipingiVR(f.userData.pag, el, fondoFrase); dipingiVR(R.userData.pag, $('pannello').querySelector('.risposte')); a.posa = true; }
  if (a.anc && (Math.hypot(t.x - a.anc.x, t.z - a.anc.z) > 0.45 || (!o && Math.abs(vrAngolo(yaw - a.anc.yaw)) > 1))) a.posa = true; if (!a.posa) return; a.posa = false;
  let ux = -Math.sin(yaw), uz = -Math.cos(yaw), d = 1.4; if (o) { ux = o.x - t.x; uz = o.z - t.z; const D = Math.hypot(ux, uz) || 1; ux /= D; uz /= D; d = Math.max(0.85, Math.min(1.7, D - 0.45)); } a.anc = { yaw, x: t.x, z: t.z };
  const k = 0.00122 * d, F = f.userData.pag, P = R.userData.pag, h = F.h * k, w = P.w * k, H = P.h * k, l = d * 0.2 + w / 2; f.scale.set(F.w * k, h, 1); f.position.set(t.x + ux * d, t.y - d * 0.27 - h / 2, t.z + uz * d); f.lookAt(t);
  R.scale.set(w, H, 1); R.position.set(t.x + ux * d - uz * l, t.y + Math.max(-d * 0.05, -d * 0.23 + H / 2), t.z + uz * d + ux * l); R.lookAt(t); VR.corredo.segno.visible = false;
}
function schermiVR(dt, p, locale) {
  const a = VR.attiva, q = VR.corredo, testa = a.testa, nuovo = VR.sporca, aperta = !$('velo').hidden, yaw = q.carro.rotation.y + locale; VR.sporca = false;
  // il corpo segue lo sguardo con calma: cosi' le strisce non ballano davanti agli occhi
  if (a.corpoYaw === undefined) a.corpoYaw = locale; { const d = vrAngolo(locale - a.corpoYaw); if (Math.abs(d) > 0.45) a.gira = true; if (Math.abs(d) < 0.04) a.gira = false; if (a.gira) a.corpoYaw += d * Math.min(1, dt * 5); } q.corpo.position.set(p.x, p.y, p.z); q.corpo.rotation.y = a.corpoYaw;
  // finestra
  const f = q.finestra, R = q.risposte, el = aperta && dialogo ? $('pannello').querySelector('.frase') : aperta && !libro ? $('pannello') : ballo ? $('bCarta') : null; if (el !== a.el) { a.el = el; if (el) { a.posa = true; a.fresca = true; } } f.visible = !!el && !(dialogo && $('pannello').classList.contains('muto') && $('pannello').classList.contains('vuoto')); R.visible = !!(el && dialogo) && !SOTTOTITOLI.attende(); a.locale = locale; VOCI.passo();
  if (el && dialogo) dialogoVR(f, R, el, nuovo, yaw); else if (el) {
    const pag = f.userData.pag; if (nuovo || a.fresca) { a.fresca = false; const carta = !!el.querySelector('.foglioVR'); dipingiVR(pag, el, carta ? fondoFoglio : fondoBlu); if (carta) pieghePagina(pag); a.misura = true; }
    if (!ballo && a.anc && (Math.abs(vrAngolo(yaw - a.anc.yaw)) > 1.2 || Math.hypot(testa.x - a.anc.x, testa.z - a.anc.z) > 2.2)) a.posa = true;
    if (a.posa) { a.posa = false; a.misura = true; const d = ballo ? 1.9 : 1.35, w = ballo ? Math.PI : yaw; a.anc = { yaw: w, x: testa.x - Math.sin(w) * d, z: testa.z - Math.cos(w) * d, alto: testa.y }; }
    if (a.misura) { a.misura = false; const k = ballo ? 0.0026 : Math.min(0.0018, 1.3 / pag.h, 1.9 / pag.w), H = pag.h * k; f.scale.set(pag.w * k, H, 1); f.position.set(a.anc.x, ballo ? a.anc.alto + 0.32 + H / 2 : a.anc.alto + (H > 0.7 ? Math.min(0.25, (H - 0.7) * 0.45) : 0) - 0.08 - H / 2, a.anc.z); f.lookAt(testa); }
    const b = pag.barra; q.segno.visible = !!b; if (b) { const e = b.e.querySelector('b,#bCorsa'), v = e ? (parseFloat(e.id === 'bCorsa' ? e.style.width : e.style.left) || 0) / 100 : 0; q.segno.position.set((b.x + b.w * v) / pag.w - 0.5, 0.5 - (b.y + b.h / 2) / pag.h, 0.001); q.segno.scale.set(7 / pag.w, b.h / pag.h, 1); }
  } else a.anc = null;
  // diario
  const L = q.libro; diarioVR(dt, nuovo); if (L.g.visible && L.posa) { L.posa = false; L.g.position.set(testa.x - Math.sin(yaw) * 0.6, testa.y - 0.36, testa.z - Math.cos(yaw) * 0.6); L.g.rotation.set(0.72, yaw, 0, 'YXZ'); }
  const schermi = el ? (R.visible ? (f.visible ? [R, f] : [R]) : [f]) : libro && L.stato === 'aperto' && !L.volta ? [L.destra, L.sinistra, L.barraL] : aperta ? [L.dorso] : []; q.libro.dorso.userData.pag = q.libro.dorso.userData.pag || { w: 1, h: 1, pulsanti: [] };
  const gente = modo === 'gioco' ? bersagliVR() : []; if (!musica) q.mani.forEach(m => miraVR(m, gente, schermi)); strisceVR(yaw);
}
function strisceVR(yaw) {
  const a = VR.attiva, q = VR.corredo, F = a.firma, libero = modo === 'gioco' && $('velo').hidden, testo = id => $(id).textContent; const cambia = (k, v) => F[k] !== v && ((F[k] = v), true);
  q.hud.visible = libero; const giraF = (m, e, y) => { m.rotation.z = -vrRuota(e) + vrAngolo(G.yaw - q.carro.rotation.y - a.corpoYaw); if (y !== undefined) m.position.y = y; };
  if (libero) {
    const stretta = $('missione').classList.contains('stretta'), al = $('allarme').hidden ? '' : $('allarme').lastElementChild.textContent, tardi = $('tempo').className === 'tardi', chiave = [stretta, al, tardi, testo('gNome'), testo('gPunti'), testo('mTesto'), testo('mChi'), testo('mDist'), testo('tempo')].join('|');
    q.freccia.visible = $('freccia').style.visibility !== 'hidden'; giraF(q.freccia, $('freccia')); q.freccia2.visible = !!al; if (al) giraF(q.freccia2, $('allarme').querySelector('svg'));
    if (cambia('hud', chiave)) {
      const { c, t } = q.hud.userData, g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); vrTondo(g, 3, 3, w - 6, h - 6, 26); g.fillStyle = 'rgba(12,14,24,.5)'; g.fill(); g.textBaseline = 'middle'; g.textAlign = 'left'; let y = 50;
      g.font = VRF(46, true); g.fillStyle = '#f0c65c'; g.fillText(testo('mChi') + testo('mDist') || testo('gNome'), 130, y, 600); if (testo('tempo')) { const l = g.measureText(testo('tempo')).width; if (tardi) { g.fillStyle = '#c4303c'; vrTondo(g, w - l - 48, y - 30, l + 28, 58, 12); g.fill(); } g.fillStyle = '#fff'; g.fillText(testo('tempo'), w - l - 34, y); }
      y += 58; const R = stretta ? [`${testo('gNome')}, ${testo('gPunti')}`] : righeVR(g, testo('mTesto'), VRF(38), w - 165); g.fillStyle = stretta ? '#cfd8f5' : '#fff'; g.font = VRF(R.length > 3 ? 31 : 38); const passo = R.length > 3 ? 36 : 44; (R.length > 3 ? righeVR(g, testo('mTesto'), VRF(31), w - 165) : R).slice(0, 4).forEach((r, i) => g.fillText(r, 130, y + i * passo, w - 160)); t.needsUpdate = true;
    }
  }
  const al = libero && !$('allarme').hidden, msg = [...$('avvisi').children].map(d => [d.textContent, d.className]).concat(GUADAGNI.righe()); if (al) msg.unshift([$('allarme').lastElementChild.textContent, 'male']); q.avvisi.visible = msg.length > 0; q.freccia2.position.y = 0.125;
  if (msg.length && cambia('avvisi', JSON.stringify(msg))) {
    const { c, t } = q.avvisi.userData, g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; let y = h; const blocchi = msg.slice(-4).map(([x, k]) => { const f = VRF(x.length > 90 ? 30 : 36, !!k); return { f, k, r: righeVR(g, x, f, w - 90), a: x.length > 90 ? 36 : 44 }; });
    for (const b of blocchi.reverse()) { const H = b.r.length * b.a + 18; y -= H + 8; if (y < 0) break; g.font = b.f; const l = Math.max(...b.r.map(x => g.measureText(x).width)) + 50; vrTondo(g, (w - l) / 2, y, l, H, 16); g.fillStyle = b.k === 'bene' ? '#f0c65c' : b.k === 'male' ? '#c4303c' : 'rgba(12,14,24,.6)'; g.fill(); g.fillStyle = b.k === 'bene' ? '#22180a' : '#fff'; g.textAlign = 'center'; b.r.forEach((x, i) => g.fillText(x, w / 2, y + 9 + b.a * (i + 0.5))); } g.textAlign = 'left'; t.needsUpdate = true;
  }
  const lu = $('luogo'); q.luogo.visible = lu.style.opacity === '1' && !ballo && $('velo').hidden && !q.mani.some(k => k.mira); if (q.luogo.visible && cambia('luogo', lu.textContent)) scriviVR(q.luogo, [[lu.textContent, 54, '#f0c65c']]);
  const m = q.mani.map(k => k.mira).find(Boolean), az = libero && azioneOra && !(m && !m.folla) ? azioneOra.testo : ''; q.azione.visible = !!az; if (az && cambia('azione', az)) scriviVR(q.azione, [['A  ' + az, 44, '#22180a']], { fondo: '#f0c65c', bordo: '#fdfbf4' });
  q.nome.visible = !!m && libero; if (!q.nome.visible) return; const o = m.o, d = dista(o), vicino = d < (m.entro || 5), nome = m.nome || VR_FOLLA[m.folla][0];
  if (cambia('nome', nome + vicino)) scriviVR(q.nome, vicino && !m.d ? [['Grilletto: parla', 54, '#fff']] : [[nome, 54, '#f0c65c'], [vicino ? 'Grilletto: osserva' : 'Avvicinati per parlare', 38, '#fff']]); // il nome delle persone sta gia' nel cartiglio
  const k = Math.max(0.7, Math.min(4, d * 0.42)); q.nome.position.set(o.x, m.d ? m.d.y + 0.25 * k : Math.max(o.g.position.y + 2.3 + (o.punto && o.punto.visible ? 0.35 : 0), LIVELLI.cima(o) + 0.3 + 0.1 * k), o.z); q.nome.scale.setScalar(k); q.nome.lookAt(a.testa);
}
