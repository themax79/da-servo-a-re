// IO: il giocatore. Un abito per ogni grado, il corpo che si vede in VR abbassando lo sguardo, e il riflesso negli specchi.
const ABITI = [ // nell'ordine di GRADI
  { nome: 'livrea semplice di panno blu', abito: 0x34507c, brache: 0x4a4238, calze: 0xd8cfbc, capelli: 0x4a2f1a, corti: true },
  { nome: 'livrea blu da valletto, con i galloni d\'argento', abito: 0x23408f, dettagli: 0xc8ccd2, gile: 0xb3303a, capelli: 0x4a2f1a, corti: true, livrea: true },
  { nome: 'giustacuore verde da cameriere, con il gilè color crema', abito: 0x2f5a44, dettagli: 0xc8a04c, gile: 0xe8dcc0, capelli: 0x4a2f1a, corti: true, livrea: true },
  { nome: 'abito nero da maggiordomo, con la fascia rossa e il bastone', abito: 0x24242c, dettagli: 0xc9973a, gile: 0x6a1c24, capelli: 0x5a3a22, fascia: 0xb3202f },
  { nome: 'abito bordò da cavaliere, con il cappello piumato', abito: 0x6e1f2c, dettagli: 0xd8b04c, gile: 0xe4d2a8, capelli: 0x4a2f1a, cappello: 0x2a1c18, piuma: 0xf6f1e6 },
  { nome: 'abito da conte, blu notte e oro', abito: 0x1f3a6a, dettagli: 0xe0ad45, gile: 0xf0e2b8, capelli: 0x3f2614, grande: true, cappello: 0x1c2c50, piuma: 0xe8c860, fascia: 0x9ab8e0 },
  { nome: 'abito viola da duca, con la fascia azzurra', abito: 0x5a2f6e, dettagli: 0xf0c65c, gile: 0xf4e8cc, capelli: 0x33200f, grande: true, baffi: true, fascia: 0x4a86c8 },
  { nome: 'abito bianco e oro da principe', abito: 0xe4dccb, dettagli: 0xe0ad45, gile: 0xc9a24c, brache: 0xcfc4ae, capelli: 0x2a170c, grande: true, baffi: true, fascia: 0x2f62b0, cappello: 0xe8e0d0, piuma: 0xb3202f },
  { nome: 'abito rosso del Re, con il mantello di gigli e la corona', abito: 0xb3202f, capelli: 0x2a170c, grande: true, baffi: true, mantello: true, corona: true }
].map(a => ({ ...a, pelle: 0xdfa987, occhi: 0x5a3418, viso: { eta: 0, pieno: 0, scavato: 0.15, naso: 0.98, nasoL: 0.95, gobba: 0.15, punta: 0, largo: 1, mascella: 1.04, mento: 1, sopra: 1, labbra: 0.9, guance: 0.6, sorriso: 0.7, ciglio: 1, arco: 1, ispido: 0.12, rosso: 0.15, occhi: 1.36 }, mani: [0.4, 0.75] }));
const IO = { g: null, grado: -1, corpo: null, cantiere: null, piani: [], posti: [], cose: [], alta: 0, bassa: 0 };
const abitoMio = () => ABITI[gradoDi(st.punti)] || ABITI[0];

// ---------------- Vestirsi ----------------
function togliIo() { if (!IO.g) return; if (IO.corpo && IO.corpo.userData.intero) for (const k of ['intero', 'chino']) IO.corpo.userData[k].dispose(); scena.remove(IO.g); smontaFigura(IO.g); IO.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); IO.g = IO.corpo = IO.cantiere = null; }
function vestiIo(subito) {
  const k = gradoDi(st.punti); if (IO.g && IO.grado !== k) togliIo();
  if (!IO.g) { IO.grado = k; IO.g = persona(ABITI[k]); IO.g.userData.io = true; scena.add(IO.g); IO.g.updateMatrixWorld(true); }
  // il corpo che vedi con i tuoi occhi non ha la testa: altrimenti la guarderesti da dentro
  if (!IO.corpo && (VR.attiva || IO.gambe || subito)) { const c = IO.cantiere || (IO.cantiere = { L: new Figura(1), o: { ...ABITI[k], mani: [0.12, 1.75] }, k: 0, senzaTesta: true }); let geo; do geo = subito ? tappaF(c) : OPERAI.figura(c); while (!geo && subito); if (geo) { IO.corpo = IO.g.userData.fig.pelle(geo); IO.corpo.frustumCulled = false; IO.cantiere = null; } }
  if (IO.corpo && !IO.corpo.userData.intero) { IO.corpo.userData.intero = IO.corpo.geometry; IO.corpo.userData.chino = ioChino(IO.corpo.geometry); }
  if (IO.corpo) IO.corpo.geometry = IO.corpo.userData[VR.attiva || IO.diLato ? 'intero' : 'chino'];
}
// sullo schermo, quando guardi in giu', il busto sta un po' indietro: cosi' la giacca non copre le gambe ne' il cane che ci gioca
function ioChino(g) {
  const n = g.clone(), p = n.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight, B = new Set([OS.spallaS, OS.gomitoS, OS.manoS, OS.spallaD, OS.gomitoD, OS.manoD, OS.mezzaS, OS.piegaS, OS.mezzaD, OS.piegaD]), l = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < p.count; i++) { let b = 0; for (let e = 0; e < 4; e++) if (B.has(S.getComponent(i, e))) b += W.getComponent(i, e); const z = p.getZ(i), busto = (-z * 0.5 - 0.13) * l(0.55, 0.95, p.getY(i)); p.setZ(i, z + busto + (-0.13 - busto) * Math.min(1, b)); } // il braccio va indietro tutto intero, dalla spalla alle dita: mai un pezzo si' e uno no, o la mano si stira
  p.needsUpdate = true; return n;
}

// ---------------- Mettersi in posa ----------------
const ioA = new THREE.Vector3(), ioB = new THREE.Vector3(), ioC = new THREE.Vector3(), ioD = new THREE.Vector3(), ioE = new THREE.Vector3(), ioF = new THREE.Vector3(), ioM = new THREE.Matrix4(), ioQ = new THREE.Quaternion(), ioR = new THREE.Quaternion();
const ioPresa = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, Math.PI, 0, 'ZXY')), ioGiu = new THREE.Vector3(0, -1, 0);
const RIPOSO = [1, -1].map(s => { const [a, b, c] = (s > 0 ? ['spallaS', 'gomitoS', 'manoS'] : ['spallaD', 'gomitoD', 'manoD']).map(n => { const q = OSSA[OS[n]]; return V(q[2], q[3], q[4]); }), su = b.clone().sub(a), giu = c.clone().sub(b); return { su: su.length(), giu: giu.length(), qSu: new THREE.Quaternion().setFromUnitVectors(ioGiu, su.clone().normalize()).invert(), qGiu: new THREE.Quaternion().setFromUnitVectors(ioGiu, giu.clone().normalize()).invert() }; });
function ioOsso(osso, dir, avanti, correggi) { // gira un osso verso dir, con il gomito che piega nel verso giusto
  ioD.copy(dir).negate(); ioE.copy(avanti).addScaledVector(ioD, -avanti.dot(ioD)).normalize(); ioF.crossVectors(ioD, ioE); ioM.makeBasis(ioF, ioD, ioE); ioQ.setFromRotationMatrix(ioM).multiply(correggi); osso.parent.getWorldQuaternion(ioR); osso.quaternion.copy(ioR.invert().multiply(ioQ)); osso.updateMatrixWorld(true);
}
function ioBraccio(s, m, k) { // il braccio raggiunge il controller; il gomito resta basso e un po' in fuori
  const O = IO.g.userData.fig.ossa, i = s > 0 ? OS.spallaS : OS.spallaD, spalla = O[i], gomito = O[i + 1], palmo = O[i + 2], R = RIPOSO[s > 0 ? 0 : 1], yaw = IO.g.rotation.y;
  let a = R.su * k, b = R.giu * k; spalla.libera = true; spalla.scale.setScalar(1); spalla.position.copy(spalla.userData.riposo); palmo.position.copy(palmo.userData.riposo); spalla.updateWorldMatrix(true, false); const T = m.localToWorld(V(0, -0.012, 0.1)), A = spalla.getWorldPosition(V(0, 0, 0)), via = T.clone().sub(A); let d = via.length();
  // il tuo braccio e' piu' lungo di quello della divisa? Prima viene avanti la spalla, a poco a poco; poi la manica si allunga con te
  const lungo = (a + b) * 0.97; let e = 1; const p = 0.075 * k * Math.max(0, Math.min(1, (d / lungo - 0.72) / 0.45)); if (p > 0) { A.addScaledVector(via, p / d); spalla.position.copy(spalla.parent.worldToLocal(A.clone())); via.copy(T).sub(A); d = via.length(); e = Math.max(1, Math.min(1.5, d / lungo)); }
  a *= e; b *= e; spalla.scale.setScalar(e); palmo.scale.setScalar(1 / e); spalla.updateMatrixWorld(true);
  const n = via.clone().divideScalar(d || 1), D = Math.max(Math.abs(a - b) + 0.03, Math.min((a + b) * 0.998, d)), c = (a * a + D * D - b * b) / (2 * a * D), sn = Math.sqrt(Math.max(0, 1 - c * c));
  const fuori = V(Math.cos(yaw) * s * 0.5 - Math.sin(yaw) * 0.35, -0.85, -Math.sin(yaw) * s * 0.5 - Math.cos(yaw) * 0.35); fuori.addScaledVector(n, -fuori.dot(n)).normalize(); const su = n.clone().multiplyScalar(c).addScaledVector(fuori, sn), E = A.clone().addScaledVector(su, a), giu = A.clone().addScaledVector(n, D).sub(E).normalize(), avanti = fuori.clone().negate(); T.copy(A).addScaledVector(n, D); // la mano sta sempre in fondo alla manica
  ioOsso(spalla, su, avanti, R.qSu); ioOsso(gomito, giu, avanti, R.qGiu); palmo.position.copy(gomito.worldToLocal(T.clone())); gomito.getWorldQuaternion(ioR); m.getWorldQuaternion(ioQ); palmo.quaternion.copy(ioR.invert().multiply(ioQ).multiply(manoSuona(s)).multiply(ioPresa)); palmo.updateMatrixWorld(true); return T;
}
function manoNuda(m) { // senza controller: la tua mano come la vede il visore. Restituisce le cinque punte, o niente
  if (m.nudaT === tempoTot) return m.nudaP; m.nudaT = tempoTot; m.nudaP = null; if (m.nuda) m.nuda.visible = false; const F = VR.attiva.frame, H = m.src && m.src.hand; if (!H || !F || !F.getJointPose || !MANI_NUDE.prepara(3)) return null;
  const s = m.src.handedness === 'left' ? 1 : -1, veste = s * (1 + gradoDi(st.punti)); if (m.nuda && m.nuda.veste !== veste) { MANI_NUDE.butta(m.nuda); m.nuda = null; } if (!m.nuda) { m.nuda = MANI_NUDE.crea(s); m.nuda.veste = veste; m.nuda.visible = false; VR.corredo.carro.add(m.nuda); }
  return m.nudaP = MANI_NUDE.piega(m.nuda, n => { const j = H.get(n); return j ? F.getJointPose(j, VR.attiva.rs) : null; });
}
const ioP = new THREE.Object3D(); function ioPolso(m) { const p = m.nuda.polso; p.updateWorldMatrix(true, false); p.localToWorld(ioP.position.set(0, 0, 0.004)); ioP.position.y += 0.012; ioP.position.z -= 0.1; ioP.updateMatrixWorld(true); return ioP; } // la manica del corpo arriva al polso vero
// la tua mano nel visore si appoggia sul cane: se la spingi dentro, quella che vedi resta sul pelo
const ioT = new THREE.Object3D(), ioV = new THREE.Vector3(), ioZ = new THREE.Vector3();
const ioCane = () => typeof EVO !== 'undefined' && EVO.E.b && EVO.E.g && EVO.E.g.visible ? EVO : null;
function ioFerma(m, P, r) { return ioCane().respingi(P, r, m.contatto || (m.contatto = {})); }
function ioFermaNuda(m) {
  const g = m.nuda; g.position.set(0, 0, 0); if (!ioCane()) return; g.updateWorldMatrix(true, true); const k = g.pelle, p = k.geometry.attributes.position; if (!g.punti) g.punti = ioCane().sfoltisci(p.array, p.count, 0.03); const sk = k.skeleton, S = k.geometry.attributes.skinIndex, W = k.geometry.attributes.skinWeight, P = new Float32Array(g.punti.length * 3); g.Mo = g.Mo || sk.bones.map(() => new THREE.Matrix4()); sk.bones.forEach((b, i) => g.Mo[i].multiplyMatrices(b.matrixWorld, sk.boneInverses[i]));
  g.punti.forEach((a, i) => { ioZ.set(0, 0, 0); for (let e = 0; e < 4; e++) { const w = W.getComponent(a, e); if (w > 0.005) ioZ.addScaledVector(ioV.fromBufferAttribute(p, a).applyMatrix4(g.Mo[S.getComponent(a, e)]), w); } ioZ.toArray(P, i * 3); });
  const via = ioFerma(m, P, 0.009); if (via) { g.parent.getWorldQuaternion(ioQ).invert(); g.position.copy(via).applyQuaternion(ioQ); g.updateMatrixWorld(true); }
}
function ioFermaPugno(m, s, k) { // col controller: si muove la mano del corpo, e il braccio la segue
  if (!ioCane() || !IO.corpo) return null; const O = IO.g.userData.fig.ossa, i = s > 0 ? OS.manoS : OS.manoD, c = IO.corpo, u = c.userData; u.punti = u.punti || {}; let q = u.punti[i];
  if (!q) { const p = u.intero.attributes.position, S = u.intero.attributes.skinIndex, W = u.intero.attributes.skinWeight, inv = c.skeleton.boneInverses[i]; q = u.punti[i] = ioCane().sfoltisci(p.array, p.count, 0.022, a => ([0, 1, 2, 3].some(e => S.getComponent(a, e) === i && W.getComponent(a, e) > 0.6))).map(a => new THREE.Vector3().fromBufferAttribute(p, a).applyMatrix4(inv)); }
  if (!q.length) return null; const P = []; q.forEach((v, a) => ioV.copy(v).applyMatrix4(O[i].matrixWorld).toArray(P, a * 3)); const via = ioFerma(m, P, 0.009); if (!via) return null;
  ioZ.setFromMatrixPosition(O[i].matrixWorld).add(via); m.m.updateWorldMatrix(true, false); m.m.matrixWorld.decompose(ioT.position, ioT.quaternion, ioT.scale); ioT.updateMatrixWorld(true); ioT.position.add(ioZ).sub(ioT.localToWorld(ioV.set(0, -0.012, 0.1))); ioT.updateMatrixWorld(true);
  const T = ioBraccio(s, ioT, k); O[i].position.copy(O[i].parent.worldToLocal(ioZ)); O[i].updateMatrixWorld(true); return T; // la mano sta esattamente dove tocca, anche a braccio teso
}
function ioTocca() { // dopo che il cane si e' mosso: cosi' la mano si ferma sul pelo di adesso, non su quello di un attimo fa
  if (!VR.attiva || !IO.g || !IO.g.visible || !ioCane()) return; const e = EVO.E;
  for (const m of VR.corredo.mani) { if (!m.src) continue; const s = m.src.handedness === 'left' ? 1 : -1, nuda = m.nuda && m.nuda.visible; if (!nuda && !m.m.visible) continue; (nuda ? m.nuda.polso : m.m).getWorldPosition(ioV); if (Math.hypot(ioV.x - e.x, ioV.z - e.z) > 0.7 || ioV.y - e.y > 1) { m.contatto = null; continue; }
    if (nuda) { ioFermaNuda(m); if (m.nuda.position.lengthSq()) ioBraccio(s, ioPolso(m), IO.k); } else ioFermaPugno(m, s, IO.k); }
}
function passoIo(dt) { // prima di ogni immagine
  if (SFUMA.coppie) for (const s of SFUMA.coppie) if (s.di && s.scade - 0.1 < tempoTot) { const f = s.di; s.di = null; if (f.sfuma === s) f.sfuma = null; SFUMA.mostra(f, GRAFICA.bella ? MAT.figuraB : MAT.figuraL); } // chi non viene piu' aggiornato (pausa, congedo) non resta a meta' del passaggio
  if (modo === 'titolo') { if (IO.g) IO.g.visible = false; return rifletti(); }
  if (SELLA.su || CARROZZA.dentro) IO.gambe = G.pitch < -0.32;
  vestiIo(); const g = IO.g, f = g.userData.fig, O = f.ossa, vr = VR.attiva; g.visible = true; let k = 1, giu = 0, yaw = G.yaw;
  if (vr) { // statura e posizione vengono dal visore: il corpo sta sotto il collo, e se ti abbassi piega le ginocchia
    camera.getWorldQuaternion(ioQ); ioA.set(0, -0.12, 0.09).applyQuaternion(ioQ); const h = vr.testa.y + ioA.y - G.y - MONTA.alza; if (!IO.alta) IO.alta = Math.max(0.85, Math.min(1.85, h)); IO.bassa = h < IO.alta - 0.25 ? IO.bassa + dt : 0;
    if (h > IO.alta) IO.alta += (Math.min(1.85, h) - IO.alta) * Math.min(1, dt * 2); else if (IO.bassa > 20) { IO.alta = Math.max(0.85, h); IO.bassa = 0; } k = (IO.alta + 0.12) / 1.655; giu = Math.max(0, Math.min(0.6, (IO.alta - h) / k)); yaw = VR.corredo.carro.rotation.y + (vr.corpoYaw || 0); g.position.set(vr.testa.x + ioA.x, G.y + MONTA.alza, vr.testa.z + ioA.z);
  } else { IO.alta = 0; giu = ballo ? ballo.giu || 0 : 0; g.position.set(G.x + Math.sin(yaw) * 0.09, (G.y === undefined ? stanzaOra.y || 0 : G.y) + MONTA.alza, G.z + Math.cos(yaw) * 0.09); }
  const portato = SELLA.su ? SELLA : CARROZZA.dentro ? CARROZZA : null; if (portato) { yaw = portato.ry + Math.PI; f.x = null; f.v = 0; giu = 0; if (!vr) g.position.set(G.x - Math.sin(portato.ry) * 0.06, g.position.y, G.z - Math.cos(portato.ry) * 0.06); } // a cavallo e in carrozza il corpo segue la bestia, non lo sguardo
  g.rotation.y = yaw + Math.PI; g.userData.corpo.scale.setScalar(k); if (f.x !== null) { const a = (g.position.x - f.x) * -Math.sin(yaw) + (g.position.z - f.z) * -Math.cos(yaw); f.verso = a < -0.001 ? -1 : 1; } animaFigura(g, dt);
  if (portato) portato.posa(g, O); if (giu > 0.03) { const m = Math.acos(Math.max(0.3, Math.min(1, 1 - giu / 0.835))); O[OS.bacino].position.y -= giu; for (const i of [OS.cosciaS, OS.cosciaD]) { O[i].rotation.x -= m; O[i + 1].rotation.x += 2 * m; O[i + 2].rotation.x -= m; } }
  if (!vr && IO.gambe && IO.porge > 0) { // porgi la gamba al cane che ci gioca: un passo avanti, il piede piatto a terra, l'altra che regge
    const e = IO.porge * IO.porge * (3 - 2 * IO.porge), cala = 0.1 * e, av = 0.36 * e, i = IO.porgeLato > 0 ? OS.cosciaS : OS.cosciaD, j = IO.porgeLato > 0 ? OS.cosciaD : OS.cosciaS, y = 0.835 - cala, D = Math.min(0.834, Math.hypot(y, av)), p = Math.acos(D / 0.835), a = Math.atan2(av, y), m = Math.acos(1 - cala / 0.835);
    O[OS.bacino].position.y -= cala; O[i].rotation.x -= a + p; O[i + 1].rotation.x += 2 * p; O[i + 2].rotation.x += a - p; O[j].rotation.x -= m; O[j + 1].rotation.x += 2 * m; O[j + 2].rotation.x -= m;
  }
  for (const n of ['lontano', 'medio', 'vicino']) if (f[n]) f[n].visible = false; g.children[1].visible = !!vr || !!IO.gambe; if (IO.corpo) { IO.corpo.visible = !!vr || !!IO.gambe; IO.corpo.material = GRAFICA.bella ? MAT.figuraB : MAT.figuraL; }
  // la testa del riflesso guarda dove guardi tu
  O[OS.testa].rotation.set(0, 0, 0); g.updateMatrixWorld(true); if (vr) { O[OS.busto].getWorldQuaternion(ioR); O[OS.testa].quaternion.copy(ioR.invert().multiply(ioQ).multiply(ioGira)); } else O[OS.testa].rotation.x = -G.pitch;
  for (const i of [OS.spallaS, OS.spallaD]) { O[i].libera = false; O[i].scale.setScalar(1); O[i + 2].scale.setScalar(1); O[i].position.copy(O[i].userData.riposo); O[i + 2].position.copy(O[i + 2].userData.riposo); }
  IO.k = k; let porta = null; if (vr) for (const m of VR.corredo.mani) { const s = m.src && m.src.handedness === 'left' ? 1 : -1; if (m.src && m.src.hand && manoNuda(m)) { m.nuda.position.set(0, 0, 0); const T = ioBraccio(s, ioPolso(m), k); O[s > 0 ? OS.manoS : OS.manoD].scale.setScalar(0.001); if (s > 0) porta = T; continue; } if (m.nuda) m.nuda.visible = false; if (!m.src || !m.m.visible) continue; const T = ioBraccio(s, m.m, k); if (s > 0) porta = T; }
  else if (mano) for (const [i, s] of [[OS.spallaS, 1], [OS.spallaD, -1]]) { O[i].rotation.set(-0.55, 0, s * 0.08); O[i + 1].rotation.set(-0.95, -s * 0.25, 0); }
  if (mano && vr) { const c = VR.corredo.corpo; if (porta) { ioA.set(0, 0, -0.1).applyQuaternion(VR.corredo.mani.find(m => m.src && m.src.handedness === 'left').m.getWorldQuaternion(ioQ)); c.updateMatrixWorld(true); mano.position.copy(c.worldToLocal(porta.add(ioA).add(ioB.set(0, 0.075, 0)))); } else mano.position.set(0, -0.56, -0.5); }
  g.updateMatrixWorld(true); rifletti(); if (vr && IO.vicino && modo === 'gioco') VR.corredo.hud.visible = VR.corredo.azione.visible = false; // davanti allo specchio niente scritte sul vestito
}
const ioGira = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);

// ---------------- Specchi ----------------
// La sala riflessa e' una fotografia (bella.js). Le persone invece si riflettono davvero: la stessa figura viene ridisegnata al di la' del vetro,
// ma solo dove il vetro si vede. Il vetro segna i suoi punti (stencil), svuota la profondita', lascia disegnare le figure e poi la rimette a posto.
function trovaSpecchi() {
  const piani = new Map(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), n = V(0, 0, 0);
  for (const id in GRUPPI) { const r = STANZE[id]; if (!r) continue; GRUPPI[id].traverse(o => { if (!o.isMesh || o.material !== MAT.specchio) return; const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.crossVectors(b.clone().sub(a), c.clone().sub(a)); if (n.lengthSq() < 1e-8) continue; n.normalize(); if (n.dot(V((r.x0 + r.x1) / 2 - a.x, 0, (r.z0 + r.z1) / 2 - a.z)) < 0) n.negate(); const d = n.dot(a), k = [id, n.x.toFixed(2), n.z.toFixed(2), d.toFixed(2)].join(); let q = piani.get(k); if (!q) piani.set(k, q = { id, n: n.clone(), d, p: [], box: new THREE.Box3() }); for (const v of [a, b, c]) { q.p.push(v.x, v.y, v.z); q.box.expandByPoint(v); } } }); }
  const base = { colorWrite: false, stencilWrite: true, stencilRef: 1, side: THREE.DoubleSide, fog: false }, fondo = new THREE.ShaderMaterial({ ...base, fog: false, stencilFunc: THREE.EqualStencilFunc, depthFunc: THREE.AlwaysDepth, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }' });
  IO.passi = [new THREE.MeshBasicMaterial({ ...base, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }), fondo, new THREE.MeshBasicMaterial({ ...base, depthFunc: THREE.AlwaysDepth, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.ZeroStencilOp })];
  IO.piani = [...piani.values()]; IO.gruppo = new THREE.Group(); IO.gruppo.userData.corpo = true; IO.gruppo.visible = false; scena.add(IO.gruppo);
  for (const q of IO.piani) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); q.vetri = IO.passi.map((m, i) => { const o = new THREE.Mesh(g, m); o.renderOrder = [1, 2, 4][i]; o.visible = false; IO.gruppo.add(o); return o; }); const { n, d } = q; q.M = new THREE.Matrix4().set(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, 2 * d * n.x, -2 * n.y * n.x, 1 - 2 * n.y * n.y, -2 * n.y * n.z, 2 * d * n.y, -2 * n.z * n.x, -2 * n.z * n.y, 1 - 2 * n.z * n.z, 2 * d * n.z, 0, 0, 0, 1); }
  for (let i = 0; i < 5; i++) { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), MAT.figuraLs); m.bindMode = THREE.DetachedBindMode; m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 3; m.visible = false; IO.posti.push(m); IO.gruppo.add(m); }
  const s = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, vertexColors: true }; IO.matCose = new THREE.MeshLambertMaterial(s);
}
function rifletti() {
  if (!IO.gruppo) return; let scelto = null, meglio = 1e9; const p = camera.getWorldPosition(ioA), v = camera.getWorldDirection(ioC);
  for (const q of IO.piani) { for (const o of q.vetri) o.visible = false; const s = q.n.dot(p) - q.d; if (s < 0.05 || s > 11 || v.dot(q.n) > 0.82 || !GRUPPI[q.id].visible) continue; const l = q.box.distanceToPoint(p); if (l < Math.min(11, meglio)) { meglio = l; scelto = q; } }
  IO.vicino = !!scelto && meglio < 2.6 && v.dot(scelto.n) < -0.6; IO.gruppo.visible = !!scelto; for (const m of IO.posti) m.visible = false; for (const m of IO.cose) m.visible = false; if (!scelto) return;
  const { n, d, M } = scelto, vicini = []; for (const g of scena.children) { const f = g.userData.fig; if (!f || !g.visible) continue; const s = n.dot(ioB.set(g.position.x, 0, g.position.z)) - d, l = Math.hypot(g.position.x - p.x, g.position.z - p.z); if (s > 0.1 && s < 10 && l < 10) vicini.push([g === IO.g ? -1 : l, g]); }
  if (!vicini.length) { IO.gruppo.visible = false; return; } for (const o of scelto.vetri) o.visible = true;
  vicini.sort((a, b) => a[0] - b[0]).slice(0, GRAFICA.bella ? 5 : 3).forEach(([l, g], i) => { const f = g.userData.fig, m = IO.posti[i], io = g === IO.g, da = ballo && VR.attiva && meglio > 1.5 ? f.lontano : io ? (meglio < 2.2 && f.vicino) || f.medio || f.vicino || f.lontano : f[f.cosa] || f.lontano; m.geometry = da.geometry; m.skeleton = f.sk; m.material = GRAFICA.bella ? MAT.figuraBs : MAT.figuraLs; m.matrix.copy(M); m.visible = true; });
  if (VR.corredo) for (const h of VR.corredo.mani) { // le mani vere viste dal visore si riflettono anche loro
    let r = h.riflessa; if (r) r.visible = false; if (!VR.attiva || !h.nuda || !h.nuda.visible) continue;
    if (!r) { r = h.riflessa = new THREE.SkinnedMesh(h.nuda.pelle.geometry, IO.matCose); r.bindMode = THREE.DetachedBindMode; r.matrixAutoUpdate = false; r.frustumCulled = false; r.renderOrder = 3; IO.gruppo.add(r); }
    r.geometry = h.nuda.pelle.geometry; r.skeleton = h.nuda.pelle.skeleton; r.matrix.copy(M); r.visible = true;
  }
  if (mano && IO.g && modo !== 'titolo') { camera.updateMatrixWorld(true); mano.updateWorldMatrix(true, true); let i = 0; for (const c of mano.children) if (c.isMesh && !c.geometry.attributes.fin) { let m = IO.cose[i]; if (!m) { m = IO.cose[i] = new THREE.Mesh(c.geometry, IO.matCose); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 3; IO.gruppo.add(m); } m.geometry = c.geometry; m.matrix.multiplyMatrices(M, c.matrixWorld); m.visible = true; i++; } }
}
