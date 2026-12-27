// LE SCENE DI EVO: un pulsante per ogni scena, per guardarle e provarle senza cercarle nel gioco.
(() => {
  const E = EVO.E, attesa = ms => new Promise(r => setTimeout(r, ms)), CORTILE = { x: 58, z: 6, yaw: 1.57 }, PRATO = { x: -72, z: 8, yaw: 1.57 }, SIEPI = [{ x: -76, z: 8, yaw: 1.57 }, { x: -82, z: 10, yaw: 1.57 }, { x: -82, z: -10, yaw: 1.57 }];
  let segui = true, vicino = true, turno = 0;
  const pulito = () => { if (PASTO.attivo) PASTO.alzati(); chiudi(); if (musica) chiudiMusica(); EVO.chiudiMenu(); if (E.stato === 'pipi') EVO.comando('vieni'); /* spegne lo zampillo */ if (EVO.ramo) EVO.comando('vieni'); if (E.stato !== 'segue') EVO.cambia('segue'); Object.assign(E, { fiato: 0, festa: false, tFesta: 9999, tPipi: 9999, immobile: 0, noie: 0, salto: 0, zampata: -1, spinge: 0, ori: 0 }); };
  const vai = async (p, davanti = true) => { Object.assign(G, p, { pitch: -0.35, y: undefined }); stanzaOra = stanzaIn(p.x, p.z); await attesa(1200); EVO.accanto(davanti); await attesa(700); };
  const SCENE = [
    ['Seduto accanto a te', 'Evo si siede, si guarda intorno, ogni tanto ascolta o annusa.', async () => { await vai(CORTILE); }],
    ['Bocca aperta', 'Ansima con la lingua fuori. Nel gioco lo fa dopo una corsa, quando salta e quando è eccitato.', async () => { await vai(CORTILE); E.fiato = 14; E.umore = tempoTot + 14; }],
    ['Alza la zampetta', 'Si ferma in ascolto con la zampa sollevata, poi la riappoggia.', async () => { await vai(CORTILE); E.qui = true; E.posa1 = 'ascolta'; E.umore = tempoTot + 5; E.guarda = null; }],
    ['Ti segue', 'Cammina con il cerchio in basso o con i tasti: Evo ti sta al fianco.', async () => { await vai(CORTILE); }],
    ['Vieni', 'Evo è lontano e arriva di corsa quando lo chiami.', async () => { await vai(CORTILE); E.x = G.x - 9; E.z = G.z; await attesa(300); EVO.comando('vieni'); }],
    ['A cuccia', 'Si sdraia e resta lì anche se ti allontani.', async () => { await vai(CORTILE); EVO.comando('cuccia'); }],
    ['Carezza', 'Viene sotto la tua mano. Premi «Ancora coccole» per continuare.', async () => { await vai(CORTILE); EVO.comando('carezza'); }],
    ['A pancia all\'aria', 'Se le coccole durano si rovescia sulla schiena. Premi «Gratta la pancia» per continuare.', async () => { await vai(CORTILE); EVO.comando('carezza'); E.coccole = 5.5; }],
    ['Prendi il ramo', 'Tieni premuto «Tira il ramo» e lascia: più tieni, più va lontano. Evo te lo riporta.', async () => { await vai(PRATO); EVO.comando('prendi'); }],
    ['Ti salta addosso', 'La festa: saltella e appoggia le zampe alla tua gamba.', async () => { await vai(CORTILE); E.festa = true; EVO.cambia('segue'); E.fermoDa = 2; }],
    ['Gioca con la gamba', 'Balza, si alza e ti abbraccia la gamba. Nel gioco succede dopo un minuto che stai fermo; qui parte subito.', async () => { await vai(CORTILE); E.festa = false; E.tFesta = 9999; EVO.cambia('segue'); E.fermoDa = 2; E.immobile = 61; }],
    ['La pipì', 'Cerca un angolo, annusa, alza la gamba e poi raspa.', async () => { let l = null; for (const p of SIEPI) { await vai(p); for (let i = 0; i < 4 && !l; i++) l = EVO.angolino(); if (l) break; } if (!l) return avviso('Qui vicino non trova un angolo: cammina verso una siepe e riprova.'); EVO.cambia('pipi'); E.luogo = l; E.fase1 = 'va'; }],
    ['A tavola alla locanda', 'Salta per vedere che cosa mangi. Premi «Dai un pezzo a Evo» e smette.', async () => { st.soldi = 30; await vai({ x: 113.2, z: 70.6, yaw: 0.8 }); PASTO.siedi(); }],
    ['Vuole uscire', 'Sei in cucina: cammina verso la porta. Evo corre avanti e ci salta contro finché non si apre.', async () => { await vai({ x: 52.6, z: 33.2, yaw: 0.2 }); E.uscito = 0; }]
  ];
  const css = document.createElement('style'); css.textContent = '#evoScene{position:fixed;left:10px;top:92px;z-index:60;width:216px;max-height:calc(100vh - 220px);overflow:auto;background:rgba(24,22,52,.9);border-radius:12px;padding:8px;font:600 15px Alegreya Sans,Alegreya,sans-serif;color:#fff}#evoScene button{display:block;width:100%;text-align:left;font:inherit;color:#fff;background:rgba(255,255,255,.1);border:0;border-radius:8px;padding:7px 10px;margin:0 0 4px;cursor:pointer}#evoScene button[aria-pressed=true]{background:#f0c65c;color:#22180c}#evoScene p{margin:4px 4px 8px;font-weight:500;line-height:1.35}#evoScene .due{display:flex;gap:5px}#evoScene .due button{text-align:center;margin:0}#evoScene summary{cursor:pointer;padding:4px 6px 8px;font-size:17px;color:#f0c65c}@media(max-height:520px){#evoScene{top:52px;max-height:calc(100vh - 160px)}}'; document.head.appendChild(css);
  const box = document.createElement('details'); box.id = 'evoScene'; box.open = true; box.innerHTML = '<summary>Le scene di Evo</summary><div class="due"><button id="evoOcchi" aria-pressed="true">Guarda Evo</button><button id="evoZoom" aria-pressed="true">Da vicino</button></div><p id="evoDice">Scegli una scena.</p><div id="evoLista"></div>';
  const $e = id => document.getElementById(id), stato = (b, v) => b.setAttribute('aria-pressed', v);
  function zoom(v) { vicino = v; stato($e('evoZoom'), v); if (!v) dispatchEvent(new Event('resize')); }
  async function scena1(i) { const mio = ++turno; box.querySelectorAll('#evoLista button').forEach((b, k) => stato(b, k === i)); $e('evoDice').textContent = SCENE[i][1]; if (innerWidth < 700) box.open = false; pulito(); await attesa(PASTO.attivo ? 1300 : 60); if (mio !== turno) return; segui = ![3, 6, 7, 13].includes(i); stato($e('evoOcchi'), segui); zoom(![3, 4, 6, 7, 8, 13].includes(i)); await SCENE[i][2](); }
  // lo sguardo accompagna Evo finche' non trascini tu; nel visore guardi da te
  const prima = fotogramma; fotogramma = function (dt) {
    if (segui && !VR.attiva && E.g && modo === 'gioco' && !(EVO.ramo && EVO.ramo.stato === 'mano')) { const dx = E.x - G.x, dz = E.z - G.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 4); if (d > 0.25) { let a = Math.atan2(-dx, -dz) - G.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); G.yaw += a * k; const occhi = ALTEZZA_OCCHI - (PASTO.giu || 0); G.pitch += (-Math.atan2(occhi - 0.25, d - (E.stato === 'stuzzica' && d < 0.9 ? 0.1 : E.stato === 'festa' && d < 0.9 ? 0.2 : 0)) - G.pitch) * k; } }
    const f = vicino ? (['stuzzica', 'festa'].includes(E.stato) && Math.hypot(E.x - G.x, E.z - G.z) < 1.2 ? 52 : 30) : 0; /* con la gamba in vista */ if (f && Math.abs(camera.fov - f) > 0.1) { camera.fov += Math.max(-dt * 40, Math.min(dt * 40, f - camera.fov)); camera.updateProjectionMatrix(); } return prima(dt);
  };
  const attendi = setInterval(() => {
    if ($('avvio') && !$('avvio').hidden || !E) { /* pronto */ } else return; clearInterval(attendi);
    st = nuovoStato('Prova'); st.opz.musica = false; inizia(false); chiudi(); document.body.appendChild(box);
    SCENE.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => scena1(i); $e('evoLista').appendChild(b); });
    $e('evoOcchi').onclick = () => { segui = !segui; stato($e('evoOcchi'), segui); }; $e('evoZoom').onclick = () => zoom(!vicino);
    rend.domElement.addEventListener('pointerdown', () => { segui = false; stato($e('evoOcchi'), false); }); window.scenaEvo = scena1; scena1(0);
  }, 300);
})();
