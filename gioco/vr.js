// VISITA IN VR (WebXR): si cammina nella reggia e si parla con la gente. Niente compiti, niente tempo che scorre, nessun salvataggio toccato.
// Le finestre HTML in VR non si vedono: i testi sono disegnati su lastre dentro la scena.
const VR = { attiva: null, apre: false, con: null, corredo: null }; // con: la persona con cui si sta parlando
const VR_PASSO = 2.6, VR_CORSA = 5, VR_SCATTO = Math.PI / 6, VR_PARLA = 4;
const VR_FOLLA = {
  dama: ['Una dama di corte', 'passeggia nella reggia', ['Avete visto il mio ventaglio? Senza, non posso nemmeno sospirare.', 'Con questi tacchi la Galleria sembra lunga una lega.', 'Si dice che stasera il Re sia di buon umore. Si dice.']],
  signore: ['Un cortigiano', 'spera di incontrare il Re', ['Aspetto da tre mesi un cenno del Re. Oggi me lo sento.', 'A Versailles si va ovunque, purché si finga di avere fretta.', 'La mia stanza è una soffitta, ma l\'indirizzo è magnifico.']],
  ronda: ['Guardia di ronda', 'veglia sulla reggia', ['Tutto tranquillo. Per ora.', 'Di notte questi corridoi scricchiolano come una nave.', 'Tenete gli occhi aperti: qui spariscono più cucchiai che cortigiani.']]
};

// ---------------- Si puo' fare? ----------------
// Chrome su Android offre la VR anche ai telefoni, per i visori di cartone: li' il pulsante confonderebbe soltanto.
const vrTelefono = () => /Android/.test(navigator.userAgent) && !/OculusBrowser|Quest|VR Safari|Pico/i.test(navigator.userAgent);
async function cercaVisore() {
  let ok = false; try { ok = !!navigator.xr && !vrTelefono() && await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) { /* niente visore */ }
  VR.supportata = ok; $('bVR').hidden = !ok;
}

// ---------------- Lastre di testo ----------------
function lastraVR(larga, alta, px = 1024) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * alta / larga);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larga, alta), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
  m.renderOrder = 60; m.visible = false; m.userData = { c, t }; return m;
}
function scriviVR(m, righe) { // righe: [testo, corpo, colore, spazio sopra]
  const { c, t } = m.userData, g = c.getContext('2d'), w = c.width, h = c.height, b = 44; g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(20,35,90,.94)'; g.strokeStyle = '#c9973a'; g.lineWidth = 6; g.beginPath(); g.moveTo(34, 5); g.arcTo(w - 5, 5, w - 5, h - 5, 30); g.arcTo(w - 5, h - 5, 5, h - 5, 30); g.arcTo(5, h - 5, 5, 5, 30); g.arcTo(5, 5, w - 5, 5, 30); g.closePath(); g.fill(); g.stroke();
  g.textBaseline = 'top'; const pezzi = []; let y = 0;
  for (const [testo, corpo, col, sopra = 0] of righe) {
    g.font = `${corpo > 50 ? 800 : 500} ${corpo}px Alegreya, sans-serif`; y += sopra; let r = '';
    const metti = () => { pezzi.push([r, g.font, col, y]); y += corpo * 1.22; };
    for (const p of testo.split(' ')) { if (r && g.measureText(r + ' ' + p).width > w - b * 2) { metti(); r = p; } else r = r ? r + ' ' + p : p; } metti();
  }
  const y0 = Math.max(16, (h - y) / 2); for (const [r, f, col, q] of pezzi) { g.font = f; g.fillStyle = col; g.fillText(r, b, y0 + q); } t.needsUpdate = true; m.userData.pieno = y > h - 20;
}

// ---------------- Mani, laser e bordo scuro ----------------
function corredoVR() {
  const carro = new THREE.Group(), q = { carro, mani: [] };
  for (let i = 0; i < 2; i++) {
    const m = rend.xr.getController(i), g = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), new THREE.MeshLambertMaterial({ color: 0xfaf6ee })), p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.09, 14), new THREE.MeshLambertMaterial({ color: 0x23408f }));
    g.scale.set(1, 0.75, 1.5); p.rotation.x = S / 2; p.position.z = 0.085;
    const raggio = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, -0.06), V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xf0c65c, transparent: true, opacity: 0.45, fog: false }));
    m.add(g, p, raggio); const mano = { m, raggio, src: null, mira: null }; q.mani.push(mano); carro.add(m);
    m.addEventListener('connected', e => { mano.src = e.data; }); m.addEventListener('disconnected', () => { mano.src = null; mano.mira = null; });
    m.addEventListener('select', () => VR.attiva && grillettoVR(mano));
  }
  // camminando con la levetta il bordo della vista si scurisce: aiuta contro la nausea
  const tex = tela(256, 256, g => { const k = g.createRadialGradient(128, 128, 34, 128, 128, 82); k.addColorStop(0, 'rgba(6,8,20,0)'); k.addColorStop(1, 'rgba(6,8,20,1)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); }, { fermo: true });
  q.bordo = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); q.bordo.renderOrder = 50; q.bordo.position.z = -0.6; q.bordo.visible = false; q.bordo.frustumCulled = false;
  q.dialogo = lastraVR(1, 0.46); q.nome = lastraVR(0.8, 0.2, 768); q.luogo = lastraVR(0.9, 0.16, 768); q.guida = lastraVR(1.2, 0.86); carro.add(q.guida, q.luogo);
  rend.xr.addEventListener('sessionend', esceVR); return q;
}

// ---------------- Entrare e uscire ----------------
function guastoVR(t) { if (modo === 'titolo') { $('vrAvviso').textContent = t; $('vrAvviso').hidden = false; } else avviso(t, 'male'); }
async function entraInVR() {
  if (VR.attiva || VR.apre || !navigator.xr) return; VR.apre = true; $('vrAvviso').hidden = true; SUONI.avvia(); SUONI.imposta(st.opz.musica, st.opz.suoni);
  if (modo !== 'titolo') { salva(); if (altrove) { VR.apre = false; return; } }
  let s = null;
  try {
    s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
    if (modo !== 'titolo') chiudi(); ferma();
    const q = VR.corredo = VR.corredo || corredoVR(), daTitolo = modo === 'titolo'; if (daTitolo) Object.assign(G, st.pos);
    VR.attiva = { s, daTitolo, prima: { x: G.x, z: G.z, yaw: G.yaw, pitch: G.pitch }, allinea: true, t: 0, giro: true, tasti: {}, corsa: 0, tLuogo: 0, fps: 0, n: 0, tn: 0, medie: [], frasi: new Map() };
    modo = 'vr'; G.y = undefined; stanzaOra = stanzaIn(G.x, G.z) || STANZE.galleria; $('titolo').hidden = $('hud').hidden = true;
    faro.visible = false; if (mano) mano.visible = false; for (const id in stelle) stelle[id].visible = false; for (const id in GENTE) GENTE[id].punto.visible = false;
    scena.remove(camera); q.carro.add(camera); scena.add(q.carro, q.dialogo, q.nome); camera.add(q.bordo);
    let scala = 1; try { scala = Math.max(0.65, Math.min(1, Number(localStorage.getItem(CHIAVE + '-vr')) || 1)); } catch (e) { /* si usa la nitidezza piena */ } VR.attiva.scala = scala;
    rend.xr.enabled = true; rend.xr.setReferenceSpaceType('local-floor'); rend.xr.setFramebufferScaleFactor(scala); await rend.xr.setSession(s);
    s.addEventListener('visibilitychange', () => { if (SUONI.ctx) s.visibilityState === 'hidden' ? SUONI.ctx.suspend() : SUONI.ctx.resume(); });
    const rs = rend.xr.getReferenceSpace(); if (rs && rs.addEventListener) rs.addEventListener('reset', () => { if (VR.attiva) VR.attiva.allinea = true; });
    try { if (s.supportedFrameRates && [...s.supportedFrameRates].includes(72)) await s.updateTargetFrameRate(72); } catch (e) { /* resta la frequenza del visore */ }
    if (VR.attiva) { guidaVR(); rend.setAnimationLoop(cicloVR); }
  } catch (e) {
    console.warn('VR non avviata', e); if (s) await s.end().catch(() => {}); esceVR(); guastoVR('Il visore non ha aperto la VR. Riprova, e se chiede un permesso scegli Consenti.');
  }
  VR.apre = false;
}
function esceVR() {
  const a = VR.attiva, q = VR.corredo; if (!a) return; VR.attiva = null; VR.con = null; rend.setAnimationLoop(null); rend.xr.enabled = false;
  // se il visore ha faticato, la prossima volta si parte con un'immagine un po' meno nitida
  const m = a.medie.sort((x, y) => x - y); if (m.length > 8) { const k = m[m.length >> 1], n = k < 62 ? a.scala - 0.12 : a.scala; try { localStorage.setItem(CHIAVE + '-vr', Math.max(0.65, n).toFixed(2)); } catch (e) { /* spazio finito */ } }
  q.carro.remove(camera); camera.remove(q.bordo); scena.remove(q.carro, q.dialogo, q.nome); scena.add(camera); camera.scale.set(1, 1, 1); camera.zoom = 1; camera.rotation.order = 'YXZ'; if (mano) mano.visible = true;
  Object.assign(G, a.prima, { y: undefined }); stanzaOra = stanzaIn(G.x, G.z) || stanzaOra; ultimo = performance.now(); if (SUONI.ctx) SUONI.ctx.resume();
  if (a.daTitolo) { modo = 'titolo'; $('titolo').hidden = false; if (SUONI.ctx) SUONI.ctx.suspend(); } else { modo = 'gioco'; $('hud').hidden = false; hud(); }
  adatta();
}

// ---------------- Parlare ----------------
function gentiVR() {
  const out = []; for (const id in GENTE) out.push([GENTE[id], GENTE[id].dati.nome, GENTE[id].dati.ruolo, GENTE[id].dati.frasi, id]);
  passanti.forEach((p, i) => out.push([p, ...VR_FOLLA[PASSANTI[i].asp.donna ? 'dama' : 'signore']])); ronda.forEach(p => out.push([p, ...VR_FOLLA.ronda])); return out;
}
const vrA = new THREE.Vector3(), vrB = new THREE.Vector3(), vrC = new THREE.Vector3(), vrQ = new THREE.Quaternion();
function miraVR(mano, gente) { // chi indica il laser: basta puntare vicino, non serve precisione
  mano.mira = null; if (!mano.src) { mano.raggio.visible = false; return; } mano.raggio.visible = true;
  mano.m.updateWorldMatrix(true, false); vrA.setFromMatrixPosition(mano.m.matrixWorld); vrB.set(0, 0, -1).transformDirection(mano.m.matrixWorld); let meglio = Infinity, lung = 3;
  for (const n of gente) {
    const o = n[0]; if (!o.g.visible || dista(o) > 9 || !stessoSpazio(o)) continue;
    for (const h of [0.5, 0.9, 1.3, 1.65]) { vrC.set(o.x, o.g.position.y + h, o.z).sub(vrA); const k = vrC.dot(vrB); if (k < 0.1) continue; const d = Math.sqrt(Math.max(0, vrC.lengthSq() - k * k)); if (d < 0.32 + k * 0.05 && d + k * 0.2 < meglio) { meglio = d + k * 0.2; mano.mira = n; lung = k; } }
  }
  mano.raggio.scale.z = lung; mano.raggio.material.opacity = mano.mira ? 0.95 : 0.4;
}
function grillettoVR(mano) {
  const a = VR.attiva, q = VR.corredo; if (q.guida.visible) { q.guida.visible = false; return; }
  const n = mano.mira; if (!n || dista(n[0]) > VR_PARLA) { if (VR.con) { VR.con = null; q.dialogo.visible = false; } return; }
  const k = a.frasi.get(n[0]) || 0; a.frasi.set(n[0], k + 1); VR.con = n[0];
  scriviVR(q.dialogo, [[n[1], 62, '#f0c65c'], [n[2], 36, '#cfd8f5', 2], [(st.re && n[4] && n[4] !== 're' ? 'Maestà! ' : '') + n[3][k % n[3].length], 46, '#ffffff', 16], ['Grilletto su chi parla: continua. Altrove: chiudi.', 30, '#cfd8f5', 16]]);
  if (!q.dialogo.visible) { q.dialogo.visible = true; a.posto = false; } SUONI.effetto('prendi');
  try { mano.src.gamepad.hapticActuators[0].pulse(0.3, 40); } catch (e) { /* controller senza vibrazione */ }
}
function guidaVR() {
  const a = VR.attiva, q = VR.corredo; q.guida.visible = true; a.postoGuida = false; a.tGuida = performance.now();
  scriviVR(q.guida, [['Visita alla reggia', 66, '#f0c65c'], ['Levetta sinistra: cammini dove guardi.', 42, '#fff', 14], ['Levetta destra: ti giri a scatti.', 42, '#fff', 8], ['Impugnatura: tienila premuta per correre.', 42, '#fff', 8], ['Grilletto: punta una persona e parla.', 42, '#fff', 8], ['Tasto B o Y: apre questa pagina.', 42, '#fff', 8], ['Premilo di nuovo qui per uscire dalla VR.', 42, '#fff', 8], ['Se ti gira la testa, fermati e fai una pausa.', 36, '#cfd8f5', 16], [`Grilletto: chiudi.${a.fps ? ` Fluidità: ${a.fps} immagini al secondo.` : ''}`, 36, '#cfd8f5', 8]]);
}

// ---------------- Ogni immagine ----------------
const vrGira = (r, x, z) => [x * Math.cos(r) + z * Math.sin(r), -x * Math.sin(r) + z * Math.cos(r)];
function cicloVR(t, frame) {
  const a = VR.attiva, q = VR.corredo; if (!a || !frame) return; const rs = rend.xr.getReferenceSpace(), pv = rs && frame.getViewerPose(rs); if (!pv) return;
  const ms = a.t ? t - a.t : 14, dt = Math.min(0.1, Math.max(0, ms / 1000)); a.t = t; a.n++; a.tn += ms; if (a.tn > 1000) { a.fps = Math.round(a.n * 1000 / a.tn); if (a.s.visibilityState === 'visible') a.medie.push(a.fps); if (a.medie.length > 600) a.medie.shift(); a.n = a.tn = 0; }
  tempoTot += dt; const p = pv.transform.position, o = pv.transform.orientation, carro = q.carro;
  vrA.set(0, 0, -1).applyQuaternion(vrQ.set(o.x, o.y, o.z, o.w)); if (Math.hypot(vrA.x, vrA.z) > 0.25) a.sguardo = Math.atan2(-vrA.x, -vrA.z); const locale = a.sguardo || 0;
  if (a.allinea) { a.allinea = false; carro.rotation.y = G.yaw - locale; const [x, z] = vrGira(carro.rotation.y, p.x, p.z); carro.position.x = G.x - x; carro.position.z = G.z - z; a.posto = a.postoGuida = false; }
  // controller: sinistra cammina, destra gira
  let mx = 0, my = 0, gira = 0, corre = false, pagina = false;
  for (const s of a.s.inputSources) {
    const c = s.gamepad; if (!c) continue; const i = c.axes.length > 3 ? 2 : 0, x = c.axes[i] || 0, y = c.axes[i + 1] || 0, b = k => !!(c.buttons[k] && c.buttons[k].pressed);
    if (s.handedness === 'right') gira = x; else { mx = x; my = -y; } if (b(1)) corre = true; if (b(5)) pagina = true;
  }
  if (pagina && !a.tasti.b) { if (!q.guida.visible) { q.dialogo.visible = false; VR.con = null; guidaVR(); } else if (performance.now() - a.tGuida > 500) { a.s.end().catch(() => {}); return; } } a.tasti.b = pagina;
  let [hx, hz] = vrGira(carro.rotation.y, p.x, p.z);
  if (Math.abs(gira) < 0.35) a.giro = true; else if (a.giro && Math.abs(gira) > 0.65) { a.giro = false; const tx = carro.position.x + hx, tz = carro.position.z + hz; carro.rotation.y -= Math.sign(gira) * VR_SCATTO; [hx, hz] = vrGira(carro.rotation.y, p.x, p.z); carro.position.x = tx - hx; carro.position.z = tz - hz; }
  G.yaw = carro.rotation.y + locale; G.pitch = 0;
  // passi veri nella stanza: il corpo segue la testa finche' puo'; se la testa va oltre un muro, si sposta la reggia
  sposta(carro.position.x + hx - G.x, carro.position.z + hz - G.z);
  const n = Math.min(1, Math.hypot(mx, my)), va = n > 0.15 && !q.guida.visible;
  if (va) { const k = (corre ? VR_CORSA : VR_PASSO) * dt, s = Math.sin(G.yaw), c = Math.cos(G.yaw), x0 = G.x, z0 = G.z; sposta((-s * my + c * mx) * k, (-c * my - s * mx) * k); carro.position.x += G.x - x0; carro.position.z += G.z - z0; }
  { const ex = carro.position.x + hx - G.x, ez = carro.position.z + hz - G.z, e = Math.hypot(ex, ez); if (e > 0.4) { carro.position.x -= ex * (1 - 0.4 / e); carro.position.z -= ez * (1 - 0.4 / e); } }
  a.corsa += ((va ? (corre ? 0.95 : 0.75) : 0) - a.corsa) * Math.min(1, dt * 9); q.bordo.material.opacity = a.corsa; q.bordo.visible = a.corsa > 0.02;
  const r = stanzaIn(G.x, G.z) || stanzaOra; if (r !== stanzaOra || !a.visto) { a.visto = true; stanzaOra = r; scriviVR(q.luogo, [[r.nome, 52, '#f0c65c']]); a.tLuogo = 2.6; }
  sistemaGente(); if (!ladroVivo()) muoviGuardie(dt); porteEVista(dt); luci(dt); notte(dt); muoviGente(dt); acque(dt); if (pale && GRUPPI.borgo.visible) pale.rotation.x -= dt * 0.55;
  const y = altezza(stanzaOra, G.x, G.z); G.y = G.y === undefined || Math.abs(G.y - y) > 1.2 ? y : G.y + (y - G.y) * Math.min(1, dt * 12); carro.position.y = G.y; carro.updateMatrixWorld(true);
  const tx = carro.position.x + hx, ty = G.y + p.y, tz = carro.position.z + hz; cielo.position.set(tx, ty, tz);
  lastreVR(dt, p, locale, tx, ty, tz); SUONI.ansia = 0; SUONI.clima = buio > 0.5 ? 'notte' : 'giorno'; SUONI.aggiorna(); rend.render(scena, camera);
}
function lastreVR(dt, p, locale, tx, ty, tz) {
  const a = VR.attiva, q = VR.corredo, gente = gentiVR(); q.mani.forEach(m => miraVR(m, gente));
  if (!a.postoGuida && q.guida.visible) { a.postoGuida = true; q.guida.position.set(p.x - Math.sin(locale) * 1.5, p.y - 0.12, p.z - Math.cos(locale) * 1.5); q.guida.rotation.y = locale; }
  a.tLuogo -= dt; q.luogo.visible = a.tLuogo > 0 && !q.guida.visible && !VR.con; if (q.luogo.visible) { q.luogo.position.set(p.x - Math.sin(locale) * 1.9, p.y + 0.5, p.z - Math.cos(locale) * 1.9); q.luogo.rotation.y = locale; q.luogo.material.opacity = Math.min(1, a.tLuogo * 1.6); }
  if (VR.con) { // la lastra sta tra chi ascolta e chi parla, sotto il viso
    const o = VR.con, d = Math.hypot(o.x - tx, o.z - tz) || 1; if (d > VR_PARLA + 1.2 || !o.g.visible) { VR.con = null; q.dialogo.visible = false; }
    else { const k = Math.max(0.55, Math.min(1.35, d - 0.4)) / d; vrC.set(tx + (o.x - tx) * k, ty - 0.4 * Math.max(0.6, Math.min(1, d * k)), tz + (o.z - tz) * k); if (a.posto) q.dialogo.position.lerp(vrC, Math.min(1, dt * 6)); else { a.posto = true; q.dialogo.position.copy(vrC); } q.dialogo.lookAt(tx, ty, tz); }
  }
  const m = q.mani.map(k => k.mira).find(k => k && k[0] !== VR.con); q.nome.visible = !!m && !q.guida.visible; if (!q.nome.visible) return;
  const o = m[0], d = dista(o), vicino = d <= VR_PARLA, chi = m[1] + vicino; if (a.nome !== chi) { a.nome = chi; scriviVR(q.nome, [[m[1].split(',')[0], 54, '#f0c65c'], [vicino ? 'Grilletto: parla' : 'Avvicinati per parlare', 38, '#fff', 2]]); }
  q.nome.position.set(o.x, o.g.position.y + 2.3, o.z); q.nome.scale.setScalar(Math.max(0.7, Math.min(2.4, d * 0.42))); q.nome.lookAt(tx, ty, tz);
}
