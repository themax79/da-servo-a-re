// DIALOGHI: chi parla non apre piu' una finestra. In basso i sottotitoli, accanto alla persona i pulsantini con le risposte.
// In VR i sottotitoli stanno davanti a chi parla e le risposte alla sua destra. VOCI: le battute registrate, scaricate un gruppo alla volta.
let dialogo = null; // { o: chi parla, con posizione e figura }
const chiE = id => (!id ? null : typeof id === 'object' ? id : id.startsWith('ospite') ? ospite : GENTE[id] || null);
const NASCOSTI = { 'Grimaud': 'grimaud', 'Una voce elegante': 'marchese', 'Un facchino': 'comparsa1', 'Una voce': 'comparsa1', "Un'altra voce": 'comparsa2' }; // chi parla nelle scene da origliare
// chi: l'identificatore di chi parla; di: accanto a chi mettere le risposte, quando non e' chi parla
function parlato(chi, nome, testo, risposte, su, { nota = '', blocca = false, di = chi, voce = testo, testa = '' } = {}) {
  pannello(`<div class="testa"><b>${esc(nome)}</b>${testa}</div><div class="frase"><p><span><b>${esc(nome)}</b>${esc(testo)}</span></p>${nota ? `<small>${nota}</small>` : ''}</div><div class="risposte">${risposte}</div>`, su, blocca);
  const p = $('pannello'); p.className = 'parlato'; p.setAttribute('aria-label', nome); document.body.classList.add('parla'); const o = chiE(di); dialogo = { o: o && dista(o) < 7 ? o : null };
  if (dialogo.o && dialogo.o.punto) dialogo.o.punto.scale.setScalar(0.0001); /* mentre parla, niente punto esclamativo */ p.classList.toggle('sopra', !!dialogo.o && !VR.attiva); if (SOTTOTITOLI.muta(chi, voce)) { p.classList.add('muto'); p.classList.toggle('vuoto', !nota); } VOCI.di(chi, voce, typeof di === 'object' ? di : null).then(ok => ok || SOTTOTITOLI.mostra()); const giro = VOCI.giro; setTimeout(() => { if (giro === VOCI.giro && !VOCI.finisce) SOTTOTITOLI.mostra(); }, 2500); seguiDialogo(0);
}
// SOTTOTITOLI: si' o no dal menu. Chi li spegne legge soltanto quello che non ha una voce (le tue parole, una battuta senza registrazione, la voce che non arriva)
const SOTTOTITOLI = {
  si: () => !st || st.opz.sottotitoli !== false || !VOCI.accese(),
  muta(chi, t) { if (this.si() || !chi || chi === 'tu' || !SUONI.ctx || !VOCI.indice) return false; if (chi.startsWith('ospite')) chi = ospite ? ospite.id : chi.slice(7); return !!VOCI.cercaRiga(chi, t); },
  mostra() { const p = $('pannello'); if (!p.classList.contains('muto')) return; p.classList.remove('muto'); VR.sporca = true; },
  tasto: k => `<button ${k}="sottotitoli"${VOCI.accese() ? '' : ' disabled'}>${ICONE.sottotitoli}Sottotitoli: ${SOTTOTITOLI.si() ? 'sì' : 'no'}${VOCI.accese() ? '' : ' (le voci sono spente)'}</button>`,
  cambia() { st.opz.sottotitoli = st.opz.sottotitoli === false; salva(); }
};
const risposta = (t, dati = 'data-ok="1"', forte = true) => `<button${forte ? ' class="forte"' : ''} ${dati}>${esc(t)}</button>`;
function lasciaDialogo() { if (!dialogo) return; if (dialogo.o && dialogo.o.punto) dialogo.o.punto.scale.setScalar(1); dialogo = null; document.body.classList.remove('parla'); VOCI.zitta(); }
const _testaD = new THREE.Vector3();
function seguiDialogo(dt) { // sul telefono: lo sguardo va su chi parla e i pulsantini gli restano accanto
  VOCI.passo(); if (!dialogo || VR.attiva) return; const o = dialogo.o, r = $('pannello').querySelector('.risposte'), f = $('pannello').querySelector('.frase'); if (!r || !f) return;
  const W = innerWidth, H = innerHeight, w = r.offsetWidth, h = r.offsetHeight, sotto = f.getBoundingClientRect().top - 10; let x = W * 0.58, y = H * 0.4;
  if (o) {
    const dx = o.x - G.x, dz = o.z - G.z, d = Math.max(0.5, Math.hypot(dx, dz)), k = Math.min(1, dt * 4), lato = Math.atan(Math.tan(camera.fov * S / 360) * camera.aspect) * (camera.aspect < 1 ? 0.52 : 0.34); let a = Math.atan2(-dx, -dz) - lato - G.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); G.yaw += a * k;
    const alto = o.g.position.y + 1.5 * ((o.dati && o.dati.asp && o.dati.asp.scala) || 1); G.pitch += (Math.atan2(alto - 0.12 - (G.y === undefined ? 0 : G.y) - ALTEZZA_OCCHI, d) - G.pitch) * k;
    _testaD.set(o.x, alto, o.z).project(camera); if (_testaD.z < 1) { x = (_testaD.x * 0.5 + 0.5) * W + 0.36 / d / Math.tan(camera.fov * S / 360) * H * 0.5; y = (0.5 - _testaD.y * 0.5) * H; }
  }
  const T = $('pannello').querySelector('.testa'); if (T && o) { // il nome sta sopra la testa, e la segue
    const c = (o.dati && o.dati.asp) || {}; _testaD.set(o.x, o.g.position.y + (c.sfarzosa || c.pettine ? 2.16 : 1.92) * (c.scala || 1) - (o.g.userData.fig.siede ? 0.42 : 0), o.z).project(camera); const tw = T.offsetWidth, th = T.offsetHeight, tx = Math.max(6, Math.min(W - tw - 6, (_testaD.x * 0.5 + 0.5) * W - tw / 2)), ty = Math.max(6, (0.5 - _testaD.y * 0.5) * H - th); T.style.transform = `translate(${Math.round(tx)}px,${Math.round(ty)}px)`; T.style.opacity = _testaD.z < 1 ? 1 : 0;
    if (tx + tw + 6 > x && tx < x + w) y = Math.max(y, ty + th + 6 + h * 0.35); // le risposte restano sotto il nome
  }
  x = Math.max(8, Math.min(W - w - 12, x)); y = Math.max(8, Math.min(sotto - h, y - h * 0.35)); r.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}

// ---------------- Voci ----------------
const improntaVoce = t => { let h = 2166136261; for (const c of new TextEncoder().encode(t)) { h ^= c; h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const VOCI = {
  indice: null, pacchi: {}, giro: 0, suona: null, finisce: 0,
  accese: () => !!st && st.opz.voci !== false,
  async prepara() { // l'elenco delle battute, poi i gruppi che servono al punto in cui sei
    if (this.indice || this.cerca) return this.cerca; this.cerca = (async () => { try { const r = await fetch('voci/indice.json'); if (r.ok) this.indice = await r.json(); } catch (e) { /* senza rete: restano i sottotitoli */ } this.cerca = null; })(); await this.cerca; this.scarica(); this.pulisci();
  },
  scarica() { if (!this.indice || !this.accese()) return; const cap = COMPITI.find(c => c.capitolo && !st.fatti[c.id]), n = cap ? cap.capitolo : 0; for (const k of ['base', ...(n > 1 ? ['mercato'] : []), ...(n ? ['capitolo' + n] : [])]) this.pacco(k); },
  pacco(k) { const f = this.indice.pacchi[k]; if (!f) return Promise.resolve(null); return this.pacchi[k] || (this.pacchi[k] = fetch('voci/' + f).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { delete this.pacchi[k]; return null; })); },
  async pulisci() { try { if (!('caches' in window)) return; const c = await caches.open('voci-reggia'), buoni = new Set(Object.values(this.indice.pacchi)); for (const r of await c.keys()) { const n = r.url.split('/').pop(); if (n.endsWith('.bin') && !buoni.has(n)) c.delete(r); } } catch (e) { /* spazio non disponibile */ } },
  cercaRiga(chi, t) { const R = this.indice.righe, k = x => chi + '|' + improntaVoce(x); return R[k(t)] || (st.nome && t.includes(st.nome) ? R[k(t.split(st.nome).join('{nome}'))] : null); },
  // risponde false se la battuta non si puo' sentire: allora chi ha spento i sottotitoli la legge
  async di(chi, t, passante) { // passante: la persona a passeggio che parla, quando non e' un personaggio con un nome
    this.zitta(); if (chi && chi.startsWith('ospite')) chi = ospite ? ospite.id : chi.slice(7); const o = GENTE[chi] || (ospite && ospite.id === chi ? ospite : null) || passante, giro = this.giro; if (o) parlante = { g: o.g, fine: tempoTot + Math.min(7, 1 + t.length / 15) };
    if (!chi || chi === 'tu' || !this.accese() || !SUONI.ctx) return false; if (!this.indice) { await this.prepara(); if (giro !== this.giro) return true; if (!this.indice) return false; } const r = this.cercaRiga(chi, t); if (!r) return false;
    this.scarica(); const entro = performance.now() + 15000, b = await this.pacco(r[0]); if (giro !== this.giro) return true; if (!b || performance.now() > entro) return false; /* con la rete lenta la voce arriva dopo la scritta, ma arriva: basta che si stia ancora parlando */ let a; try { a = await SUONI.ctx.decodeAudioData(b.slice(r[1], r[1] + r[2])); } catch (e) { return false; } if (giro !== this.giro) return true;
    const c = SUONI.ctx; if (c.state === 'suspended') c.resume(); const s = c.createBufferSource(), g = c.createGain(); s.buffer = a; g.gain.value = 1.9; s.connect(g); let p = null; if (c.createStereoPanner) { p = c.createStereoPanner(); g.connect(p); p.connect(SUONI.parole); } else g.connect(SUONI.parole);
    this.suona = { s, g, p, o }; this.finisce = performance.now() + a.duration * 1000; if (o) parlante = { g: o.g, fine: tempoTot + a.duration }; SUONI.abbassa(true); s.onended = () => { if (this.suona && this.suona.s === s) { this.suona = null; SUONI.abbassa(false); } }; s.start(); return true;
  },
  vicini() { // chi hai intorno potrebbe parlare fra poco: il gruppo con le sue frasi si scarica prima, mentre ti avvicini
    const ora = performance.now(); if (ora < (this.prossimo || 0) || !this.indice || !this.accese() || typeof GENTE === 'undefined') return; this.prossimo = ora + 900;
    for (const id in GENTE) { const o = GENTE[id]; if (o.voci === this.indice || Math.abs(o.x - G.x) > 14 || Math.abs(o.z - G.z) > 14) continue; o.voci = this.indice; for (const k of new Set((PERSONE[id].frasi || []).map(f => this.cercaRiga(id, f)).filter(Boolean).map(r => r[0]))) this.pacco(k); }
  },
  occupata() { return performance.now() < Math.max(this.finisce, 0) && !!this.suona; },
  zitta() { this.giro++; this.finisce = 0; if (parlante) parlante.fine = 0; const q = this.suona; if (!q) return; this.suona = null; const t = SUONI.ctx.currentTime; q.g.gain.setTargetAtTime(0, t, 0.03); q.s.stop(t + 0.15); SUONI.abbassa(false); },
  passo() { this.vicini(); const q = this.suona; if (!q || !q.p || !q.o) return; const yaw = VR.attiva && VR.attiva.testa ? VR.corredo.carro.rotation.y + (VR.attiva.locale || 0) : G.yaw, a = Math.atan2(-(q.o.x - G.x), -(q.o.z - G.z)) - yaw; q.p.pan.value = Math.max(-0.6, Math.min(0.6, -Math.sin(a) * 0.6)); } // la voce arriva da dove sta chi parla
};
