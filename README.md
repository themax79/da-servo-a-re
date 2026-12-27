# Da servo a Re: Versailles 1685

Gioco 3D in italiano per telefono Android. Sei un inserviente alla reggia di
Versailles: svolgi i compiti del Re e della corte, scopri i passaggi segreti
e sali di grado fino alla corona.

**Gioca:** https://themax79.github.io/da-servo-a-re/

## Installarlo sul telefono

1. Apri il link qui sopra con Chrome su Android.
2. Tocca il menu con i tre puntini, poi **Aggiungi a schermata Home** e **Installa**.
3. Avvialo dall'icona: dopo la prima apertura funziona anche senza rete.

La partita si salva da sola sul telefono. Se cancelli i dati di Chrome si perde:
dal menu del gioco puoi salvare un file per recuperarla o spostarla altrove.

## Provarlo sul computer

Serve [Node.js](https://nodejs.org):

```
node strumenti/server.js
```

Poi apri http://localhost:8123. Ti muovi con W, A, S, D e trascini per guardarti intorno.

## Com'è fatto

| File | Contenuto |
| --- | --- |
| `gioco/mappa.js` | stanze, porte e percorsi |
| `gioco/figure.js` | le persone: corpo articolato, visi, occhi, mani, abiti e camminata |
| `gioco/bella.js` | grafica bella: materiali con rilievo e riflessi, ombre, sole e candele nella Galleria degli Specchi |
| `gioco/galleria.js` | pareti della Galleria degli Specchi: marmi, pilastri, archi, finestre incassate e cornicione |
| `gioco/cornici.js` | listelli dorati delle pareti, modellati invece che dipinti |
| `gioco/volta.js` | affreschi della volta della Galleria degli Specchi |
| `gioco/guerra.js` | il Salone della Guerra e i bassorilievi scolpiti |
| `gioco/apollo.js` | il Salone di Apollo: trono, baldacchino, torciere, arazzi e volta |
| `gioco/parata.js` | i saloni di Mercurio, Marte, Diana, Venere e dell'Abbondanza: volte, quadri, marmi e sete |
| `gioco/regie.js` | le stanze della Regina e del Re e il Salone d'Ercole |
| `gioco/musica/` | i brani registrati da `strumenti/musica.js` (da rilanciare se cambiano in `suoni.js`) |
| `gioco/natura.js` | alberi, fiori, legna, pane, armi e cose portate in mano |
| `gioco/stoviglie.js`, `cibi.js`, `mobilia.js`, `strumenti.js` | piatti e pentole, cibi e vassoi, mobili di cucina e della servitu', violini e attrezzi |
| `gioco/dialoghi.js` | sottotitoli, risposte accanto a chi parla e voci registrate |
| `strumenti/voci.js` | raccoglie le registrazioni in `gioco/voci/` |
| `gioco/fiamme.js` | fiamme di candele, torce e camini, disegnate dalla scheda grafica |
| `gioco/saloni.js` | stanze rifatte sul modello di quelle vere: marmi, trofei, volte affrescate e quadri dipinti (Salone della Pace) |
| `gioco/sale.js` | grafica bella nelle altre stanze: mobili, cornici, tende e stoffe modellati da vicino, semplici da lontano |
| `gioco/fuori.js` | grafica bella all'aperto: alberi, siepi, facciate in rilievo, acqua, ombre del sole, cielo e vedute; cavalli, carrozze e cucine |
| `gioco/reggia.js` | facciate della Corte di Marmo e della Corte d'Onore, dalle foto della reggia vera |
| `gioco/tessuti.js` | tende, mantovane e cortine di seta con pieghe, cordoni e nappe |
| `gioco/sculture.js` | busti all'antica, Ercole e Marte accanto all'orologio, trofei e vasi |
| `gioco/giardino.js` | facciata verso i giardini: bugnato, colonne, statue e balaustra |
| `gioco/acconciature.js` | i capelli delle dame di corte, come nei ritratti |
| `gioco/dame.js` | gli abiti e i gioielli delle dame di corte |
| `gioco/volti.js` | viso, età e corporatura di ogni personaggio |
| `gioco/io.js` | il giocatore: un abito per ogni grado, il corpo in VR e il riflesso negli specchi |
| `gioco/vr.js` | il gioco in VR con i visori (WebXR): camminata, laser, indicazioni, ballo |
| `gioco/vrpagine.js` | ridisegna in VR le finestre del gioco e il diario come libro 3D |
| `gioco/trame.js` | marmi, legni e tessuti disegnati dal codice |
| `gioco/mondo.js` | palazzo, arredi, giardini e personaggi in 3D |
| `gioco/dati.js` | personaggi, compiti, dettagli e video |
| `gioco/corte.js` | guardie, ladri, ballo, amori e intrighi |
| `gioco/avventura.js` | scene, scelte, cucina, indagini e pedinamenti |
| `gioco/animali.js` | gli animali (galline, gatti, cani, conigli, topi, uccelli) ed Evo, il pinscher del protagonista: gira libero, annusa, ti raggiunge se ti allontani, capisce i comandi dal pulsante con la sua sagoma, riporta il ramo |
| `gioco/balcone.js` | il balcone della Camera del Re, da cui si esce all'aperto |
| `gioco/cancello.js` | il cancello dorato all'ingresso della reggia |
| `gioco/chiesa.js` | la chiesa di Notre-Dame, fuori e dentro |
| `gioco/dissolvi.js` | il passaggio graduale fra versione semplice e ricca di un oggetto: niente cambi di colpo |
| `gioco/falconiere.js` | Guillaume, il falco Aurora, il guanto e la prova facoltativa |
| `gioco/finestre.js` | le finestre viste da fuori, con il vano, il vetro e la mostra di pietra |
| `gioco/fontane.js` | l'acqua delle fontane: getti, veli, schiuma e superficie |
| `gioco/pasto.js` | il pasto a pagamento alla Locanda del Cavallo Bianco |
| `gioco/striglia.js` | il compito di spazzolare Perla: polvere sul fianco, spazzola in mano, anche nel visore |
| `gioco/cavalcare.js` | andare a cavallo: il cavallo che cammina e trotta, i pali, la guida, la strada da solo |
| `gioco/viaggio.js` | la carrozza da passeggero: il cocchiere, le fermate, il viaggio visto dal finestrino |
| `gioco/profili.js` | testate, tetti e cornicioni: case e reggia viste di fianco e da dietro |
| `gioco/uomini.js` | i visi, le barbe e le corporature degli uomini |
| `gioco/attivita.js` | impasto, carte, bilancia, registri, consegne di corsa |
| `gioco/musicista.js` | la sfida di Lully: suonare il clavicembalo e il violino, sul telefono e con le mani nel visore |
| `gioco/mani.js` | il modello delle mani di tutti i personaggi |
| `gioco/candele.js` | candele della Galleria: si spengono e si accendono nei compiti, luce della sera, copie semplici di quello che è lontano |
| `gioco/trofei.js` | trofei, putti e gruppi dorati della Galleria |
| `gioco/arredi_galleria.js` | torciere a figura, sgabelli e lampadari di mezzo della Galleria degli Specchi |
| `gioco/biliardo.js`, `lampadari.js`, `cavalli.js`, `mercato.js` | biliardo, lampadari di cristallo e poveri, cavalli (forma scritta da `strumenti/cavallo.js`), bancarelle |
| `gioco/borgo.js` | villaggio, mulino, locanda e cunicolo del grano |
| `gioco/capitolo1.js` | storia, capitolo 1: La porta di servizio |
| `gioco/sarto.js` | il sarto: i punti fanno meritare un grado, l'abito comprato con le monete lo fa ottenere |
| `gioco/spesa.js` | la spesa al mercato: soldi, prezzi, contrattazione, regali |
| `gioco/capitolo2.js` | storia, capitolo 2: Il profumo del pane |
| `gioco/capitolo3.js` … `capitolo10.js` | storia, capitoli dal 3 (Il primo ballo) al 10 (La corona) |
| `gioco/storia.js` | attrezzi comuni ai capitoli dal 3 in poi |
| `gioco/livelli.js` | il cartiglio con livello sociale e grado accanto alla testa di chi puoi avvicinare |
| `gioco/comparse.js` | musicisti, invitati, detenuti: chi riempie le scene solo quando la storia lo vuole |
| `gioco/prigione.js` | la prigione del villaggio |
| `gioco/servitu.js`, `servizi.js`, `alloggi.js` | alloggi, lavanderia, cucine, forno e dispensa |
| `gioco/corti.js`, `aiuole.js`, `campagna.js`, `case.js`, `paese.js` | cortili, parterre, grano e mulino, case, locanda e scuderia |
| `gioco/scale.js`, `segreti.js`, `quadri.js`, `sedili.js`, `tappeti.js` | scaloni, passaggi segreti, quadri, poltrone e tappeti |
| `gioco/diario.js` | diario da sfogliare |
| `gioco/programmi.js`, `gioco/programmi.json` | prepara insieme, all'avvio, i programmi della scheda grafica e carica in anticipo le stanze vicine; l'elenco lo scrive `strumenti/programmi.js` (da rilanciare se cambiano i materiali) |
| `gioco/operai.js`, `gioco/operaio.js` | gli altri fili del processore: persone dettagliate, affreschi e rilievi |
| `gioco/suoni.js` | musica ed effetti |
| `gioco/viale.js` | il Viale di Parigi, la strada alberata fra la piazza e il villaggio |
| `gioco/armi.js` | la Piazza d'Armi larga davanti alle scuderie e i due viali obliqui |
| `gioco/ambiente.js` | suoni del posto: passi, brusio, fontane, candele; ogni stanza dice che cosa si sente |
| `gioco/gioco.js` | regole, comandi e salvataggi |
| `gioco/sw.js` | uso senza rete |
| `gioco/prova/` | pagina che misura la fluidità della Galleria sul visore, dal centro e da un capo, con i file del gioco pubblicato |

A ogni modifica dei file in `gioco/` va aumentata la versione (per esempio da 1.2.3 a 1.2.4) in `VERSIONE` di
`gioco/sw.js` e di `VERSIONE_GIOCO` in `gioco/gioco.js`, altrimenti i telefoni continuano a usare la versione vecchia.
La versione nuova si scarica da sola; all'ingresso il gioco installato chiede se aggiornare, quello nel browser si aggiorna da solo.

## Licenze di terzi

- [three.js](https://threejs.org), licenza MIT
- Strumenti delle musiche: MuseScore_General (Frank Wen, Michael Cowgill, S. Christian Collins), licenza MIT
- IM Fell Double Pica e Alegreya Sans, SIL Open Font License 1.1

I testi completi sono in `gioco/lib/licenze`. I video si vedono nel lettore
di YouTube e appartengono ai rispettivi autori.
