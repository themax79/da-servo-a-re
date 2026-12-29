// DIALOGHI: chi parla non apre piu' una finestra. In basso i sottotitoli, accanto alla persona i pulsantini con le risposte.
// In VR i sottotitoli stanno davanti a chi parla e le risposte alla sua destra. VOCI: le battute registrate, scaricate un gruppo alla volta.
let dialogo = null; // { o: chi parla, con posizione e figura }
const chiE = id => (!id ? null : typeof id === 'object' ? id : id.startsWith('ospite') ? ospite : GENTE[id] || null);
const NASCOSTI = { 'Grimaud': 'grimaud', 'Una voce elegante': 'marchese', 'Un facchino': 'comparsa1', 'Una voce': 'comparsa1', "Un'altra voce": 'comparsa2' }; // chi parla nelle scene da origliare
// chi: l'identificatore di chi parla; di: accanto a chi mettere le risposte, quando non e' chi parla
function parlato(chi, nome, testo, risposte, su, { nota = '', blocca = false, di = chi, voce = testo, testa = '' } = {}) {
  pannello(`<div class="testa"><b>${esc(nome)}</b>${testa}</div><div class="frase"><p><span><b>${esc(nome)}</b><span class="dice">${esc(testo)}</span></span></p>${nota ? `<small>${nota}</small>` : ''}</div><div class="risposte">${risposte}</div>`, su, blocca);
  const p = $('pannello'); p.className = 'parlato attende'; /* le risposte escono quando ha finito di parlare */ p.setAttribute('aria-label', nome); document.body.classList.add('parla'); const o = chiE(di); dialogo = { o: o && dista(o) < 7 ? o : null };
  if (dialogo.o && dialogo.o.punto) dialogo.o.punto.scale.setScalar(0.0001); /* mentre parla, niente punto esclamativo */ p.classList.toggle('sopra', !!dialogo.o && !VR.attiva); p.classList.toggle('mio', chi === 'tu'); /* quando parli tu, il cartiglio e' dell'altro: il tuo nome sta nel sottotitolo */ if (SOTTOTITOLI.muta(chi, voce)) { p.classList.add('muto'); p.classList.toggle('vuoto', !nota); } VOCI.di(chi, voce, typeof di === 'object' ? di : null).then(ok => { if (ok) return; SOTTOTITOLI.mostra(); SOTTOTITOLI.leggi(giro); }); const giro = VOCI.giro; SOTTOTITOLI.prepara(testo, voce, giro); setTimeout(() => { if (giro === VOCI.giro && !VOCI.finisce) { SOTTOTITOLI.mostra(); SOTTOTITOLI.leggi(giro); } }, 2500); seguiDialogo(0);
}
// SOTTOTITOLI: si' o no dal menu. Chi li spegne legge soltanto quello che non ha una voce (le tue parole, una battuta senza registrazione, la voce che non arriva)
const SOTTOTITOLI = {
  si: () => !st || st.opz.sottotitoli !== false || !VOCI.accese(),
  muta(chi, t) { if (this.si() || !chi || chi === 'tu' || !SUONI.ctx || !VOCI.indice) return false; if (chi.startsWith('ospite')) chi = ospite ? ospite.id : chi.slice(7); return !!VOCI.cercaRiga(chi, t); },
  mostra() { const p = $('pannello'); if (!p.classList.contains('muto')) return; p.classList.remove('muto'); VR.sporca = true; },
  tasto: k => `<button ${k}="sottotitoli"${VOCI.accese() ? '' : ' disabled'}>${ICONE.sottotitoli}Sottotitoli: ${SOTTOTITOLI.si() ? 'sì' : 'no'}${VOCI.accese() ? '' : ' (le voci sono spente)'}</button>`,
  // una frase alla volta, mentre viene detta. s: le frasi, quando comincia ognuna (in secondi) e quale si vede
  s: null,
  frasi(t) { // si spezza ai punti; le frasi lunghe alle virgole, le brevissime restano con la successiva
    const pezzi = []; for (const f of t.match(/[^.!?…]+(?:[.!?…]+["»”’)]*\s*|$)|[.!?…]+\s*/g) || [t]) {
      if (f.length <= 72) { pezzi.push(f); continue; } let c = '';
      for (const q of f.split(/(?<=[,;:]\s)/)) { if (c && (c + q).length > 66) { pezzi.push(c); c = ''; } c += q; while (c.length > 90) { const k = c.lastIndexOf(' ', 62); if (k < 1) break; pezzi.push(c.slice(0, k + 1)); c = c.slice(k + 1); } }
      if (c) { if (c.length < 14 && pezzi.length) pezzi[pezzi.length - 1] += c; else pezzi.push(c); }
    }
    const out = []; for (const f of pezzi) if (out.length && out[out.length - 1].trim().length < 16 && (out[out.length - 1] + f).length <= 72) out[out.length - 1] += f; else out.push(f); return out;
  },
  // sempre una riga sola: chi non ci sta si divide in righe di lunghezza simile. largo: quanto spazio c'e', in punti dello schermo
  lungo(t, corpo, peso = 500) { const g = this.penna || (this.penna = document.createElement('canvas').getContext('2d')); g.font = `${peso} ${corpo}px Alegreya, "Segoe UI", sans-serif`; return g.measureText(t).width; },
  righe(t, largo, corpo) {
    const tot = this.lungo(t.trim(), corpo); if (tot <= largo) return [t]; const taglia = lim => { const out = []; let c = ''; for (const q of t.split(/(?<= )/)) { if (c && this.lungo((c + q).trim(), corpo) > lim) { out.push(c); c = ''; } c += q; } if (c) out.push(c); return out; };
    const n = taglia(largo).length; for (let k = 1; k < 1.6; k += 0.08) { const lim = tot / n * k; if (lim >= largo) break; const r = taglia(lim); if (r.length <= n) return r; } return taglia(largo);
  },
  spazio() { // la larghezza di una riga dei dialoghi, tolto il nome quando sta nel sottotitolo
    const W = innerWidth, basso = W > innerHeight && innerHeight <= 520, corpo = VR.attiva ? 27 : basso ? 17 : 18, p = $('pannello'), b = p.querySelector('.frase b'), nome = !VR.attiva && b && (!p.classList.contains('sopra') || p.classList.contains('mio')) ? this.lungo(b.textContent + ': ', corpo, 800) : 0;
    return [Math.max(120, (VR.attiva ? 596 : Math.min(basso ? 640 : 720, W - 28) - 36) - nome), corpo];
  },
  prepara(testo, voce, giro) { // quello che si legge ma non si sente (un saluto col tuo nome, un prezzo) sta con la prima o con l'ultima frase
    const k = voce ? testo.indexOf(voce) : -1, p1 = this.frasi(k < 0 ? testo : voce), peso1 = p1.map(f => f.trim().length + (/[.!?…]["»”’)]*\s*$/.test(f) ? 6 : 3)); if (k >= 0) { p1[0] = testo.slice(0, k) + p1[0]; p1[p1.length - 1] += testo.slice(k + voce.length); }
    const p = [], peso = [], [largo, corpo] = this.spazio(); p1.forEach((f, i) => { for (const r of this.righe(f, largo, corpo)) { p.push(r); peso.push(peso1[i] * r.length / f.length); } });
    this.s = { testo, p, peso, giro, i: -1, tempi: null, da: 0, suona: null }; const f = $('pannello').querySelector('.frase'); if (f) f.onclick = () => this.rileggi(); /* un tocco sulla scritta: la battuta ricomincia, per rileggerla */ this.passo();
  },
  leggi(giro) { const s = this.s; if (!s || s.giro !== giro || s.tempi) return; let t = 0; s.tempi = s.p.map(f => { const q = t; t += Math.max(1.3, f.trim().length / 15); return q; }); s.fine = t; s.da = performance.now(); }, // senza voce: il tempo di leggerla
  attende: () => !!dialogo && $('pannello').classList.contains('attende'),
  pronte() { if (this.attende()) { $('pannello').classList.remove('attende'); VR.sporca = true; } },
  subito() { this.pronte(); }, // chi ha fretta tocca: le risposte escono subito, voce e righe vanno avanti
  rileggi() { const s = this.s; if (!s || this.attende() || VOCI.occupata()) return; s.tempi = null; s.i = -1; this.leggi(s.giro); },
  ascolta(s, a) { s.fine = a.duration; // dove cade ogni frase: in proporzione alla lunghezza, poi spostata sulla pausa vera piu' vicina
    const d = a.getChannelData(0), F = a.sampleRate, n = Math.floor(F * 0.02), tot = s.peso.reduce((x, y) => x + y, 0), forza = new Float32Array(Math.floor(d.length / n)); for (let i = 0; i < forza.length; i++) { let e = 0; for (let j = i * n; j < (i + 1) * n; j += 4) e += d[j] * d[j]; forza[i] = Math.sqrt(e / (n / 4)); }
    let c = 0, prima = 0; s.tempi = s.p.map((_, i) => { const atteso = c / tot * a.duration; c += s.peso[i]; if (!i) return 0; let meglio = Infinity, t = atteso; const gioco = Math.min(1, 0.3 + atteso * 0.12);
      for (let j = Math.max(4, Math.floor(Math.max(prima + 0.4, atteso - gioco) / 0.02)); j < Math.min(forza.length - 4, (atteso + gioco) / 0.02); j++) { let e = 0; for (let q = -4; q <= 4; q++) e += forza[j + q]; e += Math.abs(j * 0.02 - atteso) * 0.03; if (e < meglio) { meglio = e; t = j * 0.02; } }
      return prima = Math.max(prima + 0.2, t); });
  },
  scrivi(t) { const e = $('pannello').querySelector('.dice'); if (e && e.textContent !== t) { e.textContent = t; VR.sporca = true; } },
  passo() {
    const s = this.s; if (!s || !dialogo) return; if (s.tempi && performance.now() - s.da >= s.fine * 1000) this.pronte(); const v = VOCI.suona; if (v && v.a && s.giro === VOCI.giro && s.suona !== v) { s.suona = v; this.ascolta(s, v.a); s.da = VOCI.finisce - v.a.duration * 1000; }
    let i = 0; if (s.tempi) { const t = (performance.now() - s.da) / 1000; while (i + 1 < s.p.length && s.tempi[i + 1] <= t) i++; } if (i !== s.i) { s.i = i; this.scrivi(s.p[i].trim()); }
  },
  cambia() { st.opz.sottotitoli = st.opz.sottotitoli === false; salva(); }
};
const risposta = (t, dati = 'data-ok="1"', forte = true) => `<button${forte ? ' class="forte"' : ''} ${dati}>${esc(t)}</button>`;
function lasciaDialogo() { if (!dialogo) return; if (dialogo.o && dialogo.o.punto) dialogo.o.punto.scale.setScalar(1); dialogo = null; SOTTOTITOLI.s = null; LIVELLI.riserva(0); document.body.classList.remove('parla'); VOCI.zitta(); }
const _testaD = new THREE.Vector3();
function seguiDialogo(dt) { // sul telefono: chi parla resta al centro dello sguardo, col cartiglio sopra la testa; i pulsantini si adattano a lui, mai il contrario
  VOCI.passo(); SOTTOTITOLI.passo(); if (!dialogo || VR.attiva) return; const o = dialogo.o, r = $('pannello').querySelector('.risposte'), f = $('pannello').querySelector('.frase'); if (!r || !f) return;
  const W = innerWidth, H = innerHeight, w = r.offsetWidth, h = r.offsetHeight, sotto = f.getBoundingClientRect().top - 10; let x = W * 0.58, y = H * 0.4;
  if (o) {
    const T = $('pannello').querySelector('.testa'), th = T && T.offsetHeight ? T.offsetHeight + 4 : 0; LIVELLI.riserva(th);
    const dx = o.x - G.x, dz = o.z - G.z, d = Math.max(0.5, Math.hypot(dx, dz)), k = Math.min(1, dt * 4), mezza = Math.tan(camera.fov * S / 360), px = 2 * mezza * d / H, a = Math.atan2(-dx, -dz) - G.yaw; G.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * k;
    // lo sguardo sta sul viso, e sale solo quanto serve perche' il cartiglio ci stia tutto
    const scala = o.g.userData.fig.o.scala || 1, viso = o.g.position.y + 1.6 * scala - (o.g.userData.fig.siede ? 0.42 : 0), R = LIVELLI.riquadro, alto = LIVELLI.cima(o) + ((R ? R.h : LIVELLI.larga() * 0.45) + th + 12) * px - mezza * d, mira = Math.max(viso - 0.2, Math.min(viso + 0.12, alto));
    G.pitch += (Math.atan2(mira - (G.y === undefined ? altezza(stanzaOra, G.x, G.z) : G.y) - ALTEZZA_OCCHI, d) - G.pitch) * k;
    _testaD.set(o.x, viso, o.z).project(camera); if (_testaD.z < 1) {
      const cx = (_testaD.x * 0.5 + 0.5) * W, cy = (0.5 - _testaD.y * 0.5) * H, faccia = 0.15 * scala / px; x = Math.min(W - w - 12, cx + 0.36 * scala / px); y = cy - h * 0.35;
      if (x < cx + faccia) { x = W < H ? (W - w) / 2 : x; y = Math.max(y, cy + faccia * 1.2); } // non c'e' posto di fianco: sotto il mento, mai sul viso
      if (R && x < R.x + R.w) y = Math.max(y, R.y + R.h + 6); // e mai sul cartiglio
    }
    if (th && R) T.style.transform = `translate(${Math.round(Math.max(6, Math.min(W - T.offsetWidth - 6, R.x + R.w / 2 - T.offsetWidth / 2)))}px,${Math.round(Math.max(4, R.y - th))}px)`; // la barra delle contrattazioni sta sopra il cartiglio
  }
  x = Math.max(8, Math.min(W - w - 12, x)); y = Math.max(8, Math.min(sotto - h, y)); r.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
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
    this.suona = { s, g, p, o, a }; this.finisce = performance.now() + a.duration * 1000; if (o) parlante = { g: o.g, fine: tempoTot + a.duration }; SUONI.abbassa(true); s.onended = () => { if (this.suona && this.suona.s === s) { this.suona = null; SUONI.abbassa(false); } }; s.start(); return true;
  },
  vicini() { // chi hai intorno potrebbe parlare fra poco: il gruppo con le sue frasi si scarica prima, mentre ti avvicini
    const ora = performance.now(); if (ora < (this.prossimo || 0) || !this.indice || !this.accese() || typeof GENTE === 'undefined') return; this.prossimo = ora + 900;
    for (const id in GENTE) { const o = GENTE[id]; if (o.voci === this.indice || Math.abs(o.x - G.x) > 14 || Math.abs(o.z - G.z) > 14) continue; o.voci = this.indice; for (const k of new Set((PERSONE[id].frasi || []).map(f => this.cercaRiga(id, f)).filter(Boolean).map(r => r[0]))) this.pacco(k); }
  },
  occupata() { return performance.now() < Math.max(this.finisce, 0) && !!this.suona; },
  zitta() { this.giro++; this.finisce = 0; if (parlante) parlante.fine = 0; const q = this.suona; if (!q) return; this.suona = null; const t = SUONI.ctx.currentTime; q.g.gain.setTargetAtTime(0, t, 0.03); q.s.stop(t + 0.15); SUONI.abbassa(false); },
  passo() { this.vicini(); const q = this.suona; if (!q || !q.p || !q.o) return; const yaw = VR.attiva && VR.attiva.testa ? VR.corredo.carro.rotation.y + (VR.attiva.locale || 0) : G.yaw, a = Math.atan2(-(q.o.x - G.x), -(q.o.z - G.z)) - yaw; q.p.pan.value = Math.max(-0.6, Math.min(0.6, -Math.sin(a) * 0.6)); } // la voce arriva da dove sta chi parla
};
