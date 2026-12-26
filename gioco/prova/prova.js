// PROVA DI FLUIDITA': la Galleria degli Specchi, il punto piu' pesante. Si misura prima dal centro e poi da un capo, guardandola tutta: due numeri.
(() => {
  const ATTESA = 5, DURATA = 14, POSTI = [{ x: -21, z: 0, yaw: 0 }, { x: -21, z: -28.5, yaw: Math.PI }]; let quale = 0, POSTO = POSTI[0]; const numeri = [];
  const velo = document.createElement('div'); velo.id = 'velaProva'; velo.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#14100c;color:#f6ead0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center;padding:24px;font:500 24px/1.4 Alegreya,serif';
  velo.innerHTML = '<div style="font-size:38px;color:#f0c65c">Prova di fluidità sul visore</div><div id="pTesto" style="max-width:720px">Sto preparando la Galleria degli Specchi…</div><div id="pNumero" style="font-size:150px;line-height:1;font-weight:800;color:#f0c65c" hidden></div><button id="pVia" disabled style="font:800 30px Alegreya,serif;padding:20px 44px;border-radius:14px;border:0;background:#f0c65c;color:#22180c;opacity:.4">Entra in VR</button><div style="font-size:18px;opacity:.7">Dura 40 secondi, in due punti. La tua partita non viene toccata.<br>Versione ' + VERSIONE_GIOCO + '</div>';
  document.body.appendChild(velo); const $p = id => document.getElementById(id);
  const tela2 = document.createElement('canvas'); tela2.width = 1024; tela2.height = 512; const trama = new THREE.CanvasTexture(tela2); trama.colorSpace = THREE.SRGBColorSpace;
  const cartello = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: trama, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); cartello.renderOrder = 9999; cartello.userData.corpo = true;
  function scrivi(sopra, numero, sotto, colore = '#f0c65c') { const g = tela2.getContext('2d'); g.clearRect(0, 0, 1024, 512); g.fillStyle = 'rgba(16,14,34,.93)'; g.beginPath(); g.roundRect(8, 8, 1008, 496, 44); g.fill(); g.strokeStyle = '#f0c65c'; g.lineWidth = 7; g.stroke(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 58px Alegreya, serif'; g.fillText(sopra, 512, 92); g.fillStyle = colore; g.font = `800 ${numero.length > 3 ? 200 : 270}px Alegreya, serif`; g.fillText(numero, 512, 360); g.fillStyle = '#f6ead0'; g.font = '500 46px Alegreya, serif'; g.fillText(sotto, 512, 455); trama.needsUpdate = true; }
  let inizio = null, da = 0, n = 0, fine = null, detto = -1;
  function passo(t) {
    if (inizio === null) inizio = t; const s = (t - inizio) / 1000; Object.assign(G, { x: POSTO.x, z: POSTO.z });
    if (fine) return;
    if (s < ATTESA) { cartello.position.set(0, -0.32, -1.5); cartello.scale.setScalar(0.62); if (detto !== 'a') { detto = 'a'; scrivi('Tra poco si comincia', '…', 'Guardati intorno piano'); } da = t; n = 0; return; }
    n++; const m = (t - da) / 1000, resta = Math.ceil(DURATA - m); if (m < DURATA) { if (resta !== detto) { detto = resta; scrivi('Sto misurando', String(resta), 'Guardati intorno piano'); } return; }
    numeri[quale] = Math.round(n / m); if (quale + 1 < POSTI.length) { POSTO = POSTI[++quale]; Object.assign(G, POSTO); if (VR.attiva) VR.attiva.allinea = true; inizio = null; detto = -1; return; }
    fine = Math.min(...numeri); const insieme = numeri.join(' e '), c = fine >= 69 ? '#8fe08a' : fine >= 58 ? '#f0c65c' : '#ff8a7a'; scrivi('Dimmi questi due numeri', insieme, 'Prova finita: puoi uscire dalla VR', c); cartello.position.set(0, 0, -1.4); cartello.scale.setScalar(1);
    $p('pTesto').textContent = 'Prova finita. Dimmi questi due numeri (centro e fondo):'; $p('pNumero').textContent = insieme; $p('pNumero').style.color = c; $p('pNumero').hidden = false; $p('pVia').textContent = 'Rifai la prova'; window.numeroProva = numeri;
  }
  const ciclo0 = cicloVR; cicloVR = function (t, f) { passo(t || performance.now()); return ciclo0(t, f); };
  troppoLento = function () {}; // qui la grafica resta sempre quella bella, altrimenti il numero non direbbe la verita'
  guidaVR = function () { if (!$p('velo').hidden) chiudi(); };
  const attendi = setInterval(() => {
    if (/non riesce/.test($p('stato').textContent)) { clearInterval(attendi); $p('pTesto').textContent = 'Il visore non riesce ad avviare la grafica. Dimmi: «non parte».'; return; }
    if ($p('avvio').hidden) return; clearInterval(attendi); camera.add(cartello);
    st = nuovoStato('Prova'); st.pos = { ...st.pos, ...POSTO }; mia = null; localStorage.setItem(CHIAVE, JSON.stringify(st)); schermataIniziale(st);
    const b = $p('pVia'); if (!navigator.xr) { $p('pTesto').textContent = 'Apri questa pagina con il browser del visore Meta Quest.'; return; }
    $p('pTesto').textContent = 'Tutto pronto. Premi il pulsante, poi in VR guardati intorno piano finché compaiono i due numeri.'; b.disabled = false; b.style.opacity = 1;
    b.onclick = () => { inizio = null; fine = null; detto = -1; quale = 0; POSTO = POSTI[0]; Object.assign(G, POSTO); entraInVR(); };
  }, 300);
})();
