# Portfolio di Maria Russo — brief

Lavoriamo un passo alla volta: prima di ogni passo spiegami cosa farai e
aspetta il mio ok.
Prima di costruire ogni pezzo: ricontrollare il disegno/le parole esatte di
Maria e scriverle in due righe cosa si farà (errore del 20/12: miniature
messe in alto invece che in basso a sinistra come nel disegno).

## Chi sono e a chi serve il sito
Sono Maria Russo, autrice e producer. Il sito deve farmi trovare soprattutto
da chi cerca un'autrice, coordinatrice (o creative producer) o una regista per documentari e reportage.
Le campagne pubblicitarie ci sono, ma in secondo piano.
Deve essere personale.
Al momento non ho grandi idee su come renderlo graficamente, ma ti inizio a mandare le informazioni da mettere dentro.

## Contenuti
- Tutti i testi sono in contenuti/progetti.md. NON inventare, riscrivere o
  "migliorare" i miei testi: se manca qualcosa, chiedimelo.
- Converti progetti.md in un file dati (content/progetti.json), un oggetto
  per progetto, con questi campi: titolo, selezione (true/false), tipologia
  (Documentari | Podcast | Campagne | Eventi), dettaglio, data_testo (come
  l'ho scritta io), data_inizio e data_fine (formato AAAA-MM, oppure solo
  AAAA se ho scritto solo l'anno: i mesi sono facoltativi, li aggiungerò più
  avanti se riesco), ruoli (lista),
  famiglie_ruolo (lista), temi (lista), macro_temi (lista, vedi sotto),
  partner (lista), riconoscimenti, abstract, cosa_ho_fatto, link (lista di
  {testo, url}), immagine, video.
- I campi vuoti non devono comparire sul sito (niente etichette vuote).
- Sotto il titolo (griglia e scheda) si vede solo il "dettaglio", scritto da
  Maria per intero (es. "Documentario lungometraggio"); se è vuoto (campagne)
  si vede la tipologia. Deciso da Maria il 16/12/2026.
- Sul sito si vede sempre data_testo, la data come l'ho scritta io.
- Riconoscimenti: niente etichetta "Riconoscimenti" e niente icona, solo il
  testo, staccato graficamente dal resto. Gli "Highlights" (es. Tipico Maschio
  Italiano) vanno nello stesso campo riconoscimenti.
- Link senza nome: testo "YouTube" / "Spotify" / "Playlist YouTube".
- Immagini e video: per ora rettangoli segnaposto.
- Lingua: per ora solo italiano, ma prepara la struttura per aggiungere
  l'inglese dopo.

## Struttura (una pagina che scorre + una pagina per progetto)
1. Apertura: mio video (parte muto con sottotitoli, tocco = audio), nome,
   una riga su chi sono: per ora (provvisoria) "Sono autrice e producer".
   Dati in content/sito.json.
2. La mia selezione: i progetti con selezione = true, il primo in grande.
3. Archivio: tutti i progetti con filtri (vedi sotto).
4. Chi sono: testi in contenuti/chi-sono.md → content/chi-sono.json
   (titolo, bio, nota a margine, foto segnaposto, percorso, blocco "Scrivimi").
   Non riscrivere né inventare. Sezioni non ancora fornite (consigli, cose che
   amo): per ora non crearle.
   - Il percorso è diviso in due elenchi, Lavoro e Studio, ognuno dal più
     recente al più vecchio (ordine del JSON). Il campo "tipo" (Lavoro |
     Studio) serve solo a dividere gli elenchi: "Altro" non si usa più.
   - Ogni voce mostra ruolo, luogo e periodo (+ nota se c'è). La voce
     freelance non ha luogo ("Autrice e producer freelance").
   - Studio: Master 24ORE; Laurea al Politecnico di Torino con sottovoce
     Bachelor of Business (Honours), Athlone (campo "sottovoci").
     Voce del Politecnico su due righe separate (deciso da Maria): "Laurea
     triennale in Ingegneria della Produzione Industriale" e "Laurea
     magistrale in Ingegneria della Produzione Industriale e dell'Innovazione
     Tecnologica" (nel JSON: un a capo nel campo ruolo), poi Politecnico di
     Torino (2015 – 2020) e la nota "110 e lode.".
   - Cambiano solo divisione e ordine: i testi restano quelli di Maria.
   - Scrivimi: solo etichetta, titolo ed email. Per ora niente CV, LinkedIn,
     Instagram.
Ogni progetto ha la sua pagina: video/immagine, abstract, cosa ho fatto,
ruoli, partner, riconoscimenti, link. Temi e ruoli cliccabili → tornano
all'archivio filtrato.
- Pagina vera per ogni progetto, generata in automatico dal JSON, con
  indirizzo proprio (…/portfolio/progetti/<id>/), leggibile da Google, con
  anteprima quando si condivide il link (titolo, descrizione, immagine se c'è).
- Dall'archivio (e dalla selezione) la pagina si apre come scheda sopra la
  lista; "Chiudi" o il tasto indietro tornano all'archivio con gli stessi
  filtri. Sul telefono la scheda occupa tutto lo schermo.
- La selezione segue l'ordine del JSON (confermato): Under Pressure in
  grande, poi Far From Any Road, Amal, Una Prigione a Cielo Aperto, Piazza
  Fontana, Gen Soli, A Carte Scoperte.
- Ruoli (deciso da Maria il 16/12/2026): nella scheda solo i ruoli dettagliati
  come testo; le famiglie di ruolo stanno SOLO nei filtri (sennò sembrano
  doppie). I temi dettagliati sono cliccabili e
  filtrano per il loro macro-tema.

## Filtri dell'archivio (la parte più importante)
Tre filtri: Tipologia, Ruolo (usa famiglie_ruolo), Tema (usa macro_temi).
- Ogni progetto può avere più valori per filtro.
- Dentro lo stesso filtro le scelte si SOMMANO (OR): Documentari + Podcast
  = mostra entrambi.
- Tra filtri diversi si RESTRINGE (AND): Podcast + Memoria e storia =
  solo i podcast su memoria e storia.
- Accanto a ogni voce mostra quanti progetti ci sono con i filtri attuali;
  le voci che darebbero 0 risultati sono grigie, non nascoste.
- Mostra sempre "N progetti" e un tasto "Azzera filtri".
- Se non c'è nessun risultato: un messaggio gentile + "Azzera filtri".
- I filtri attivi vanno nell'indirizzo (es. ?tipo=podcast&tema=memoria),
  così posso mandare a un cliente un link già filtrato.
- Le campagne hanno pochi campi: devono comunque funzionare con i filtri.
  Le campagne non hanno temi: si trovano solo con il filtro tipologia
  "Campagne". Eccezione: (Dis)orientati resta tra le Campagne e tiene i suoi
  temi (Lavoro, Giovani).
Macro-temi per il filtro (nella scheda restano i temi dettagliati):
- Diritti umani: Diritti umani, Diritti, Crisi umanitarie, Carcere, Giustizia
  ("Diritti" resta "Diritti" nella scheda; nel filtro va sotto "Diritti umani")
- Migrazione e cittadinanza: Migrazione, Cittadinanza
- Memoria e storia: Memoria, Storia
- Informazione e politica: Libertà di stampa, Informazione, Politica
- Identità e genere: Identità, Genere
- Giovani e salute mentale: Giovani, Salute mentale, Lavoro, Soldi
- Territori e clima: Aree interne, Clima
- Cultura pop: Cultura pop
Famiglie di ruolo: Produzione, Regia, Scrittura, Coordinamento, Distribuzione.

## Ordine
- Niente timeline (né interruttore "Griglia | Timeline", né timeline
  verticale sul telefono): solo la griglia.
- "Tutti i progetti" (deciso da Maria il 16/12/2026): raggruppati per
  tipologia (Documentari, Podcast, Eventi, Campagne, con un titoletto per
  gruppo); dentro ogni gruppo vale l'ordine per data qui sotto.
- Sopra l'archivio: ordinamento "Più recenti / Più vecchi", per data
  dell'ultima uscita (data_fine).
- Se c'è solo l'anno, conta l'anno.
- A parità di data, o quando c'è solo l'anno, vale l'ordine in cui ho
  scritto i progetti (l'ordine del file JSON).
  Regola esatta (per non avere contraddizioni): prima l'anno; dentro lo
  stesso anno si parte dall'ordine del file e solo i progetti che hanno il
  mese si scambiano di posto tra loro secondo il mese, mentre quelli con solo
  l'anno restano dove sono.

## Telefono
Pensa prima al telefono: una colonna, filtri in un pannello che si apre
da un tasto fisso "Filtra (n)".

## Tecnica
- Sito statico, senza server, pubblicabile su GitHub Pages
  (repository mariaarussomr-ship-it/portfolio).
- Il vecchio sito "desktop" che c'è nella repository spostalo nella
  cartella /archivio-desktop, non cancellarlo.
- I dati devono restare modificabili senza toccare il codice (file JSON),
  così potrò aggiornarli anche con Pages CMS.
- Niente grafica elaborata per ora: prima struttura e filtri che
  funzionano, l'aspetto lo decidiamo dopo insieme.

## Primo passo (fatto)
Leggi progetti.md, crea progetti.json e mostrami la tabella con date,
famiglie di ruolo e macro-temi di ogni progetto da controllare.
Non costruire ancora nessuna pagina.

---

## Note di lavoro (aggiunte da Claude)
- Ogni progetto in progetti.json ha anche un campo `id` (es. `under-pressure`):
  serve per l'indirizzo della pagina del progetto e per collegare in futuro la
  versione inglese (es. content/progetti.en.json con gli stessi id).
- European Dives: temi ricavati dalle puntate (Gen Z → Giovani; Periphery,
  Nature → Aree interne / Clima; Exile → Migrazione; Power → Politica; Social
  Justice → Diritti; Internet Culture, Hobby, Culture/art, Festival → Cultura
  pop; Tradition → Storia; Housing Issues → Giovani + Diritti; Parenthood →
  Identità). Link: solo il titolo inglese ufficiale della puntata, in ordine di
  uscita. data_fine = ultima puntata uscita (2026-09, Social Justice): va
  aggiornata quando escono le puntate "tbc".
- Pulp Podcast: data_fine = 2025-12 (alcune puntate uscite a dicembre), ma
  data_testo resta "Settembre–Novembre 2025".
- Pulp Podcast: puntate in ordine di numero e di uscita (#31 … #40, #43, #44).
- Dai link YouTube è tolto il parametro di tracciamento `?si=…`.
- Si lavora sul ramo `nuovo-sito`; il ramo `main` (sito pubblico) resta il
  vecchio sito finché Maria non approva il nuovo.
- Il vecchio sito è in `archivio-desktop/` con i suoi testi in
  `archivio-desktop/content/`; la cartella `media/` resta nella radice ed è
  condivisa. In `.pages.yml` le sue voci si chiamano "(vecchio sito)".
- I testi di "Chi sono" del nuovo sito sono quelli nuovi di Maria
  (content/chi-sono.json), NON quelli del vecchio sito. Le traduzioni inglesi
  dei vecchi progetti (archivio-desktop/content/) si potranno valutare per
  l'inglese, ma i testi italiani sono cambiati.

## Come è fatto il sito (note tecniche)
- `content/*.json`: dati (progetti, chi-sono, sito = apertura, filtri =
  voci dei filtri e corrispondenza temi → macro-temi). Si modificano anche da
  Pages CMS (`.pages.yml`).
- `strumenti/genera.mjs`: genera il sito in `_site/` (pagina principale,
  `progetti/<id>/index.html`, `sitemap.xml`, copia di assets, media,
  archivio-desktop). Si prova con `node strumenti/genera.mjs`; `_site/` non va
  nella repository.
- `assets/render.mjs`: pezzi di pagina comuni (schede, pagina progetto,
  ordine, filtri) usati sia dal generatore sia dal browser.
  `assets/archivio.js`: filtri, conteggi, indirizzo, scheda sopra la lista,
  video. `assets/testi.mjs`: testi dell'interfaccia (per l'inglese aggiungere
  `en`). `assets/stile.css`: stile provvisorio.
- I macro-temi di un progetto = quelli nel JSON + quelli ricavati dai temi
  tramite content/filtri.json. Il generatore avvisa se un tema o una voce non
  è tra quelle dei filtri.
- Indirizzo filtrato: `?tipo=documentari,podcast&ruolo=regia&tema=memoria-e-storia`
  (+ `&ordine=vecchi`); i valori sono le voci in minuscolo con i trattini.
- Pubblicazione: `.github/workflows/pubblica.yml` genera e pubblica a ogni
  modifica di `main`. Al momento del passaggio al nuovo sito, in Settings →
  Pages la "Source" va messa su "GitHub Actions".
- Le immagini caricate da Pages CMS hanno indirizzi "/media/…": il sito le
  rende relative perché vive in una sottocartella (…github.io/portfolio/).

## Direzione grafica (decisa con Maria, 14/12/2026)
Ispirazione: "quaderno di lavorazione" + mappa. Riferimenti visti: Anaelle Blin
(mappa con linee), sadti.xyz (riquadri sparsi), Josh (calligrafia propria come
font), provini. NON deve sembrare "fatto con l'AI": niente sfumature viola,
schede arrotondate con ombra, emoji; sì immagini vere, calligrafia di Maria,
piccole imperfezioni.
- Fondo color carta (#f3efe6), nome in serif (Libre Caslon), dati in mono
  (IBM Plex Mono), appunti a mano in penna blu biro (#2346c8) con la
  calligrafia di Maria (font provvisorio: Reenie Beanie). Caratteri dentro il
  sito (assets/caratteri), non da Google.
- La galleria unica È una mappa: sul computer i lavori sono riquadri sparsi su
  un grande foglio (orizzontale, anche alto); sul telefono la stessa mappa in
  verticale, riquadri più piccoli, si scorre. Interruttore "Mappa | Griglia"
  (griglia ordinata, per chi vuole scorrere in fretta; Maria non vuole la
  parola "provini").
- Linee con significato: a matita tratteggiata, sempre visibili, collegano i
  lavori dello stesso partner (es. Factanza Media, VD News · Sphera) con il
  nome scritto a mano; a penna blu quando si attiva un filtro: collega i lavori
  filtrati, gli altri sbiadiscono (non spariscono). Restano "N progetti",
  "Azzera filtri" e i filtri nell'indirizzo.
- Filtri compatti: "filtra per" + tipologia · ruolo · tema in piccolo, si apre
  solo quello toccato; la voce attiva è cerchiata a penna. Sul telefono il
  tasto fisso "Filtra (n)".
- Clic su un riquadro: effetto zoom (lo schermo zooma sul lavoro, il resto si
  sfoca), poi parte il video e compaiono i testi. "Chiudi"/indietro tornano
  allo stesso punto della mappa.
- Video di Maria (60 s): è il riquadro più grande AL CENTRO della mappa
  (sul telefono in cima). Inizia con lei che bussa verso lo schermo ("toc toc"
  come sottotitolo a mano); parte muto, "tocca per sentirmi" → zoom + audio.
  Scaletta suggerita: chi è, cosa la muove, due lavori, come lavora, invito.
- Clip nei riquadri: sul computer fotogramma fermo, la clip si anima passando
  col cursore (il video di Maria al centro va sempre in loop); sul telefono si
  anima il riquadro al centro dello schermo. Chi ha "riduci movimento" vede
  solo immagini ferme.
- Appunti a mano: nuovo campo "appunto" per progetto, scritto da Maria (frasi
  sue, brevi); se vuoto non compare nulla. Nella scheda aperta i
  riconoscimenti (testo completo) sono scritti a mano.
- Nuovi campi previsti: "appunto" (testo), "clip" (video breve in loop, 5–10 s,
  muto). Costruzione in due pezzi: 1) aspetto + vista Griglia, 2) mappa.
- Galleria unica "Lavori" (al posto di Selezione + Archivio, chiesto da Maria):
  all'inizio si vedono i 7 preferiti (selezione = true, il primo in grande);
  il tasto "Guarda tutti i progetti (28)" ⇄ "Torna ai miei preferiti (7)"
  passa a tutti, con filtri e ordine. Scegliere un filtro passa a "tutti";
  tornare ai preferiti azzera i filtri. Indirizzo: `?tutti` (o i filtri).
  Il tasto sta a sinistra di "Mappa | Griglia" (che arriva col pezzo 2).
- "Chi sono" è una pagina a parte (…/chi-sono/), non più in fondo alla pagina
  principale. In cima "Scrivimi" (etichetta, titolo, email); nel menu di
  tutte le pagine c'è anche "scrivimi" (porta lì). Poi titolo, foto, bio, nota
  a margine e "Il mio percorso" come linea del tempo: sul computer una linea
  orizzontale con un punto per voce (lavoro sopra in nero, studio sotto in
  blu, etichette a scalini, note al passaggio del cursore); sul telefono linea
  verticale dal più recente. Ogni voce del percorso ha "inizio" e "fine"
  (AAAA-MM o AAAA, fine vuota = oggi) che servono solo a posizionare il punto;
  sul sito si vede "periodo" come l'ha scritto Maria.
- Studio (date di Maria, 14/12/2026): triennale set 2015 – lug 2018; Higher
  Diploma in Business (AIT) set 2016 – mag 2017; magistrale set 2018 – mar
  2020 (110 e lode); Bachelor of Business (Honours) (AIT) set 2018 – mag 2019
  (Maria aveva scritto "settembre 2019 – maggio 2019": da confermare).
- Clienti da freelance (VD News, Collater.al, Pulp Podcast) = sottovoci della
  voce freelance: elencati nell'etichetta e segnati con piccoli cerchi vuoti
  sulla linea.
- Caratteri: le prove A Copione / B Rivista / C Archivio non sono piaciute;
  per ora restano Caslon + Plex Mono, da ripensare più avanti.
- Collage di oggetti personali (riferimento: sito di Louis Vaquette) previsto
  in "Chi sono" quando Maria manda le foto degli oggetti.

## Da riprendere (fine sessione 14/12/2026)
- Risposte di Maria (16/12/2026, dal documento dei testi corretto): Bachelor
  set 2018 – mag 2019, sottovoce della magistrale; "Higher Certificate in
  Business" (AIT), sottovoce della triennale; nota del freelance tolta, i
  clienti stanno sotto il titolo "Collaborazioni" (campo titolo_sottovoci);
  Collater.al finisce dic 2026. Tolta l'etichetta "Disponibile per nuovi
  progetti" e la nota a margine ("troppo AI"): Claude propone alternative.
  Nota a margine: NESSUNA (Maria ha scartato tutte le proposte). Messaggio
  senza risultati: "Questo lavoro non l'ho ancora fatto. Vuoi farlo con me?"
  + "Azzera filtri" + "Scrivimi". Date
  del percorso: mesi abbreviati e sempre minuscoli (es. "apr – ago 2021").
  Linea del tempo in scala: Maria la tiene per ora ma la trova "un po'
  confusionaria": da ripensare quando si rifà l'aspetto.
  Ordine tipologie: Documentari, Podcast, Eventi, Campagne. Messaggio
  "nessun risultato": da riscrivere più simpatico (Claude propone).
- Linea del tempo (16/12/2026, decisa da Maria): VERTICALE anche sul computer,
  dal più recente in alto; lavoro a sinistra (nero), studio a destra (blu),
  note sempre visibili. Sul computer la linea è IN SCALA (1 anno = 190px) con
  gli anni scritti sulla linea, e ogni voce ha una BARRA VERTICALE dall'inizio
  alla fine (Maria: l'anno accanto al punto sembrava la fine); voci
  sovrapposte su barre affiancate; assets/percorso.js mette i testi accanto
  alla fine della barra senza farli coprire e li collega con un filo.
  Telefono (e senza script): lista in una colonna con barretta orizzontale.
- Materiali in arrivo (rinominati da Maria): immagini/clip per progetto
  (nome file = id del progetto), appunti, calligrafia, video 60 s +
  sottotitoli, foto, oggetti per il collage di "Chi sono".
- Poi: collage in "Chi sono", la mappa (pezzo 2), caratteri da ripensare.
- Anteprima privata: artifact "Portfolio Maria Russo – anteprima"
  (copia di _site senza media/ e archivio-desktop/).

## Nuova direzione (decisa con Maria, 16/12/2026) — sostituisce quaderno e mappa
Riferimento: modello "3D Jack portfolio" di motionsites (solo struttura e
movimento, niente 3D, non copiarlo).
- Niente più "quaderno" (via fondo carta e grana) e niente mappa: un sito
  pulito, fondo bianco, immagini con bordi arrotondati, con gli appunti scritti
  a mano da Maria in blu. Caratteri attuali per ora.
- Apertura: video vero di Maria a tutto schermo (60 s, si presenta), con
  "Ciao, sono Maria" che sta dietro la sua testa: la scritta va messa nel video
  al montaggio (videomaker/CapCut) o ritagliata da Claude; nel sito resta anche
  come testo nascosto. Servono versione orizzontale e verticale. Sotto: "Sono
  autrice e producer" (provvisoria), "tocca per sentirmi".
- Passaggio: due file DRITTE di fotogrammi che scorrono di lato in versi
  opposti mentre si scorre (non oblique), poi "Lavori".
- "I miei preferiti": una fila orizzontale che scorre di lato mentre si
  scorre in giù (computer); sul telefono si scorre col dito.
- "Tutti i progetti": file per tipologia che scorrono di lato (tipo Netflix),
  filtri tenuti (le file vuote spariscono). Da confermare con Maria.
- Scheda aperta: video grande, titolo, riconoscimenti a mano, abstract, cosa ho
  fatto; a lato tipologia, uscita, ruoli, temi (cliccabili), partner, link.
  Frecce per passare al lavoro precedente/successivo e "prossimo lavoro" in
  fondo (piaciuti). Partner: Maria manderà i LOGHI (da mostrare al posto dei
  nomi). Appunto a mano solo su alcuni lavori, non su tutti (lo sceglie Maria).
  Link: se sono 5 o più (es. European Dives), vanno sotto "Cosa ho fatto" come
  elenco numerato piccolo su 4 colonne (1 sul telefono); se sono pochi restano
  nella colonna di sinistra (scelta B di Maria, "più piccolini").
- "Cosa faccio" (al posto di "Services"): forse più avanti, per ora no.
- Prima di costruire: Maria sistema i testi in contenuti/testi-del-sito.docx
  e prepara video e foto.

## Pezzo 1 della nuova direzione (fatto, 16/12/2026)
- Fondo bianco, niente grana (--grana: none), immagini con bordi arrotondati
  (--raggio: 14px), tasti a pillola. Caratteri invariati.
- Apertura a tutto schermo: saluto grande (sito.json "saluto"), riga, appunto
  "tocca per ascoltarmi" in blu chiaro sopra il video; testata in bianco sopra
  il video solo nella pagina principale. Campi nuovi in sito.json:
  "video_verticale" (telefono in verticale) e "saluto_nel_video" (se il saluto
  è già nel video, sul sito resta nascosto ma leggibile da Google).
- Prossimo: pezzo 3 (tutti i progetti a file per tipologia + scheda con frecce).

## Pezzo 2 (fatto, 16/12/2026)
- "Passaggio" (#passaggio, decorativo): due file dritte di fotogrammi (prima i
  progetti con immagine) che scorrono di lato in versi opposti mentre si scende.
- "I miei preferiti" (titolo che diventa "Tutti i progetti"): fila
  orizzontale. Computer: classe fila-scorre, .lavori-dentro resta ferma
  (sticky) e la fila scorre di lato con lo scorrimento (sezione alta
  100vh + 0,7 × lunghezza della fila). Telefono e "riduci movimento": si
  scorre col dito. Ultimo riquadro: "Guarda tutti i progetti →".
- La barretta della linea del tempo si chiama .tratto (prima .barra, che
  si scontrava con la barra dei filtri).

## Immagini e clip dei progetti (16/12/2026)
- Decisione di Maria: niente locandine né titoli scritti nei riquadri; un
  fotogramma "in cui succede qualcosa" come immagine ferma.
- File in media/progetti/: <id>.jpg (fotogramma, 1600 px) e <id>-clip.mp4
  (7 s, senza audio, 960 px, ~0,3–0,9 MB), ricavati da Claude dai trailer di
  Maria con ffmpeg. Fatti: amal (clip 8–15 s, foto 20 s), european-dives
  (6–13, 8,4), far-from-any-road (13–20, 15), gen-soli (18–25, 20),
  i-once-dreamed-about-this-boat (7–14, 0,4). Momenti da confermare con Maria.
  Poi (16/12/2026): under-pressure (clip 25–32, foto 30,5; evitati titoli e
  il logo "Envoyé Spécial"), pulp-podcast (16–23, 16,6), piazza-fontana-
  storia-di-una-strage (25–32 e foto 30,5: archivio con la sua didascalia di
  credito), una-prigione-a-cielo-aperto (clip 12–19 checkpoint con
  sottotitoli; foto 6 s dall'intervista, perché il checkpoint ha scritte),
  oltre-le-sbarre (23,6–30, foto 25). Il logo "factanza media" resta.
- I trailer interi (30–90 MB) NON vanno su GitHub: per la scheda servono i
  link YouTube/Vimeo.


## Pezzo 3 (fatto, 16/12/2026)
- "Tutti i progetti": una fila per tipologia (.fila-tipo > .fila-lavori) che
  scorre di lato da bordo a bordo, con frecce ← → sul computer (spente agli
  estremi, nascoste se la fila sta tutta sullo schermo). Filtri e ordine come
  prima; le file vuote spariscono. Numeri dei riquadri continui (01–28).
- Scheda (modello B scelto da Maria): barra in alto fissa con "← Chiudi" e
  "Tutti i progetti · 02 / 28" + frecce (sul telefono solo "02 / 28"); video
  grande (la clip parte da sola, muta, in loop, con il fotogramma come
  copertina; il video intero, quando c'è, ha i comandi); a sinistra Tipologia
  (= dettaglio), Uscita, Ruoli, Temi, Partner, Link se sono meno di 5; a
  destra titolo, riconoscimenti a mano, abstract, Cosa ho fatto, Link se sono
  5 o più (elenco numerato, 4 colonne / 2 / 1). In fondo "prossimo lavoro".
- Frecce: seguono la lista che si sta guardando (preferiti o tutti con i
  filtri); nelle pagine vere dei progetti l'ordine di "Tutti i progetti".
  Il giro ricomincia dall'inizio. Le frecce della tastiera funzionano.
  Passare da un lavoro all'altro non aggiunge voci alla cronologia: "indietro"
  chiude la scheda.

## Ritocchi dopo il pezzo 3 (chiesti da Maria, 16/12/2026)
- Niente numeri sui riquadri dei lavori (restano solo nella scheda: "02 / 28").
- Caratteri simili alla ref (3D Jack): Kanit (300, 400, 500, 800) per tutto,
  in assets/caratteri; titoli grandi in maiuscolo, 800, sfumati dal nero al
  grigio (classe .titolone e titoli di pagina). Reenie Beanie per gli appunti.
  Libre Caslon e IBM Plex Mono tolti (restano nella storia di git).
- Apertura senza video: "CIAO, SONO MARIA" in maiuscolo, in alto al centro
  (su una riga sul computer), sagoma a mezzo busto (testa e spalle) come
  segnaposto per Maria, "autrice e producer" in basso a sinistra. Quando
  arriva il video si usa ancora il vecchio schema a tutto schermo: da
  ripensare con Maria (foto/video fino alle spalle al posto della sagoma).
- Presentazione (#presentazione; dal 17/12 tolta dalla home, andrà in Chi sono): titolo grande,
  breve bio, tasto "Scrivimi". Campi presentazione_titolo e
  presentazione_testo in sito.json (per ora lorem ipsum, da sostituire con
  il testo di Maria: i suoi ruoli e cosa aspettarsi da lei).
- Testata sempre visibile (sticky, fondo bianco pieno, --testata 56px); la
  fila dei preferiti e la barra della scheda stanno sotto la testata.
- DA FARE PIÙ AVANTI: Maria vuole delle animazioni "cool" (es. testi che
  compaiono scorrendo, come nella ref).
- Filtri (16/12/2026, Maria): nei preferiti non si vedono (sono solo 7), né
  la riga dei filtri né il tasto "Filtra" del telefono; restano in "Tutti i
  progetti". Titolo della presentazione più piccolo (max 6rem).
- Filtro tipologia: Maria lo TIENE nel menu di "Tutti i progetti", anche se
  le file sono già per tipologia (deciso il 16/12/2026).
- Regola per le clip (Maria, 16/12/2026): tenere soprattutto PERSONE CHE
  PARLANO, con poche immagini di copertura. Rifatte così: european-dives
  14,45–21,45; far-from-any-road 10,65–17,65; i-once-dreamed-about-this-boat
  51,15–57,5; under-pressure 6,65–13,65; piazza-fontana 35,95–42,95;
  una-prigione-a-cielo-aperto 2–9. Gen Soli, Pulp, Oltre le sbarre già ok;
  Amal è animazione. I fotogrammi fermi non sono cambiati.

## Storyboard di Maria (17/12/2026) — sostituisce passaggio e presentazione in home
Riferimenti: due registrazioni (portfolio "alla Martin Cantonny": clic → immagine
grande a destra e le altre in miniatura a sinistra; giostra "alla by_orb": al
centro più grande, ai lati si intravedono). Costruzione in tre pezzi:
- A (fatto, vedi sotto): menu, apertura col video, giostra dei preferiti.
- B: scheda aperta: il riquadro al centro si ingrandisce e va a destra; a
  sinistra le miniature degli altri lavori (della lista da cui si arriva). Sotto
  il video: a sinistra un riquadro con la tipologia; a destra 1ª riga partner ·
  mesi e anno, 2ª riga ruoli; poi abstract, cosa ho fatto, temi, link. Via le
  frecce e "prossimo lavoro". Telefono: video sopra, miniature in una striscia.
- C: "Tutti i progetti" sul computer a griglia (4 per tipologia, 2 righe),
  sul telefono file da scorrere; "Filtra" in alto a destra che apre un
  pannello. "Chi sono": video di Maria a sinistra + testo a destra (bio + testo
  della presentazione) + Scrivimi; sotto la linea del tempo (da ripensare).
- Il video iniziale si vede una volta per visita; si potrà rivedere in Chi sono.

## Pezzo A (fatto, 17/12/2026)
- Menu a bollini in alto al centro, fisso, in tutte le pagine (niente nome a
  sinistra): "Tutti i progetti · I miei preferiti · Chi sono" (telefono:
  "Progetti · Preferiti · Chi sono"). "Scrivimi" esce dal menu (andrà in Chi
  sono, pezzo C). In home archivio.js segna la voce attiva e cambia vista
  senza ricaricare.
- Apertura (#apertura): strato a tutto schermo sopra la pagina (html.con-intro)
  con solo il video (muto, non in loop), audio in basso a sinistra (icona),
  "Salta il video →" in basso a destra. Finito o saltato (anche scorrendo in
  giù, con ↓ / Esc) sfuma e si arriva ai preferiti; sessionStorage
  "intro-vista" = una volta per visita. Con un indirizzo con filtri o #ancora
  non c'è. Saluto e riga restano nascosti per Google. Senza video (per ora):
  saluto + sagoma + "Salta il video".
- Tolti dalla home: passaggio (file di fotogrammi) e presentazione (la
  funzione resta in genera.mjs per Chi sono; testi in sito.json).
- I miei preferiti = giostra (#griglia.giostra): Under Pressure al centro, a
  destra il secondo, a sinistra l'ultimo; girano in tondo. Computer: la giostra
  resta ferma e gira scorrendo la pagina, con una pausa su ogni lavoro.
  Telefono / riduci movimento: dito, frecce, trackpad, tastiera. Clic su un
  lavoro di lato → va al centro; su quello al centro → si apre la scheda. La
  clip di quello al centro parte da sola. Sotto: ← → e "Guarda tutti i
  progetti →". Il titolo "I miei preferiti" resta solo per i lettori di schermo.

## Ritocchi dopo il pezzo A (chiesti da Maria, 20/12/2026)
- Giostra: anche sul computer non gira più scorrendo la pagina; si gira col
  trackpad (gesto di lato, ovunque nella zona dei preferiti), col mouse
  trascinando, con le frecce e la tastiera. Sempre in avanti in tondo: dopo
  l'ultimo torna il primo (mai all'indietro).
- Apertura: non si chiude più scorrendo (Maria non faceva in tempo a vederla);
  solo "Salta il video", Esc o ↓. Sotto la giostra c'è "↺ Rivedi il video".
- Tutti i progetti: un'unica galleria che scende (niente file di lato), con i
  titoletti per tipologia (Documentari, Podcast, Eventi, Campagne): 1 colonna
  sul telefono, 2 da 700px, 3 da 900px, 4 da 1200px. Sostituisce il punto
  "4 per tipologia, 2 righe" del pezzo C.
- PROVVISORIO (Maria, 20/12/2026): finché progettiamo, l'apertura si vede a
  ogni visita (INTRO_SEMPRE = true in strumenti/genera.mjs). Prima di andare
  online rimetterlo a false (= una volta per visita).

## Pezzo B (fatto, 20/12/2026) — scheda aperta (SUPERATO: vedi "Scheda, opzione 4")
- Computer (come nel disegno di Maria, corretto il 20/12): in alto a sinistra
  "← Chiudi", in BASSO a sinistra le miniature piccole (3 per riga, senza
  titolo: compare passando col cursore), solo GLI ALTRI lavori (non quello
  aperto); restano ferme in fondo allo schermo mentre si scende; a destra video grande, titolo, riconoscimenti a mano, poi due riquadri:
  tipologia (= dettaglio) | partner · data e sotto i ruoli; poi abstract, cosa
  ho fatto, temi (cliccabili), link (5 o più: elenco numerato su 4 colonne).
  Telefono: una colonna, miniature in fondo in una striscia da scorrere.
- Miniature = la lista da cui si arriva: dai preferiti gli altri preferiti; da
  "Tutti i progetti" (anche filtrati) e nelle pagine vere i lavori della stessa
  tipologia. Clic su una miniatura: si ingrandisce nel video grande. Le frecce
  della tastiera passano al lavoro prima/dopo. Tolti frecce e "prossimo lavoro".
- La scheda sopra la lista sta sotto il menu, che resta visibile: cliccando il
  menu la scheda si chiude. Chiudendo, la giostra si ferma sull'ultimo lavoro
  guardato.

## Tutti i progetti = griglia unica (Maria, 20/12/2026)
- Niente titoletti per tipologia: un'unica griglia (1/2/3/4 colonne) nello
  stesso ordine (documentari, podcast, eventi, campagne; dentro per data).
- Riquadro (cardGriglia in render.mjs): titolo SOPRA l'immagine; sotto due
  etichette a pillola: a SINISTRA la tipologia (= dettaglio), a DESTRA l'anno
  ("2026" o "2025–2026", dalle date). La tipologia resta nel filtro.
- La giostra dei preferiti per ora resta com'era (da chiedere se uniformarla).

## Pezzo C (fatto, 20/12/2026) — Chi sono
- Filtri di "Tutti i progetti": restano come sono (Maria).
- Chi sono come nel disegno: niente foto; video di Maria a sinistra (lo stesso
  dell'apertura, con i comandi, così si può rivedere; per ora la sagoma), a
  destra la bio, sotto il testo "Scrivimi". La presentazione (lorem ipsum)
  è stata TOLTA il 20/12 (Maria: doppia rispetto alla bio): via anche i campi
  presentazione_* da sito.json e .pages.yml. Telefono: PRIMA "Scrivimi",
  poi video, poi testo (Maria). Titolo "Chi sono" solo per i lettori di
  schermo (nel disegno non c'è). Linea del tempo invariata (da ripensare).

## Colori delle tipologie (Maria, 20/12/2026)
- Quattro colori, uno per tipologia, sull'etichetta a sinistra dei riquadri di
  "Tutti i progetti" e sul riquadro della tipologia nella scheda (attributo
  data-tipologia): Documentari pesca #f4c6a5, Podcast azzurro #c8d4ff, Eventi
  giallo #f5df86, Campagne verde #bfe2c6 (in stile.css, facili da cambiare).
  I filtri restano come sono.

## Animazioni (prima prova, 20/12/2026 — da far vedere a Maria)
Spunti: sito di Jack (testi che salgono), Cantonny (riquadro che si ingrandisce
= effetto zoom già fatto), by_orb (giostra). Tutto spento con "riduci movimento".
- assets/movimento.js (in tutte le pagine): testi e riquadri salgono piano
  quando entrano nello schermo, uno dopo l'altro (elenco in stile.css,
  sezione "Movimento", e in movimento.js); il bollino nero del menu scivola
  sotto la voce scelta. html.anima la mette lo script in testa.
- Apertura senza video: saluto e sagoma salgono, poi riga, "Salta" e menu.
- Giostra: dopo l'apertura (e tornando ai preferiti) i lavori arrivano da
  destra uno dopo l'altro (entraGiostra in archivio.js).
- Da una pagina all'altra: il menu resta fermo e il resto sfuma
  (@view-transition).

## Scheda aperta, opzione 4 (scelta da Maria, 20/12/2026) — sostituisce il pezzo B
Motivo: con il video grande non si capiva che sotto c'era del testo.
- Computer: a SINISTRA "← Chiudi" e i dati: tipologia (pillola col colore),
  Uscita, Partner, Ruoli, Temi (cliccabili), Link (TUTTI a sinistra, anche se
  tanti: numerati se più di uno). La colonna resta ferma mentre si scende; se è
  più alta dello spazio, prima scorre con la pagina e si ferma quando si vede
  tutta (--alto-lato da movimento.js). A DESTRA video più piccolo (82%),
  titolo, appunto (riconoscimenti) su una riga, l'abstract (SENZA titoletto:
  Maria ha tolto "Il progetto") e "Cosa ho fatto". In FONDO ALLO SCHERMO, sempre visibile, la striscia con gli
  altri lavori (miniature piccole, 120px, con titolo).
- Telefono: Chiudi, video, titolo, appunto, dati, testi, striscia in fondo.
- Pulp Podcast: dai titoli dei link tolto " | Pulp Podcast #NN" (Maria ha
  detto che può darne di più brevi, con solo il nome dell'ospite).
- Miniature: Maria potrebbe volerle ancora più piccole ("ti dirò").

## Tavola di progettazione (23/12/2026)
- Maria vuole più controllo sul disegno: tavola "Portfolio Maria Russo – tavola"
  (canvas Claude Design, slug d8a06629-3054-4093-a8a4-3ad7a9e5586f) con le 5
  schermate del computer (Apertura, I miei preferiti, Tutti i progetti, Scheda
  aperta = Under Pressure, Chi sono), con testi e foto veri presi dai JSON.
- Maria modifica a mano (testi, posizioni, colori, foto, foglietti, commenti);
  poi Claude RILEGGE la tavola (read_file sui file project/*.dc.html) e porta le
  modifiche nel sito vero. Le animazioni non si vedono sulla tavola.
- Il telefono si potrà aggiungere dopo, se Maria lo chiede.

## Nuova direzione sulla tavola (Maria, 28/12/2026) — si lavora SOLO sulla tavola
Riferimento: kuli.kernjosh.com (fondo carta #efe9dd con grana, scrittura a mano
sottile; il rosso per appunti). Disegni di Maria: home, tutti i progetti, progetto.
- Tutto scritto a mano (provvisorio Reenie Beanie, poi il carattere di Maria),
  tutto in minuscolo, anche i titoli delle pagine. Testi più piccoli di prima.
- Voce scelta in nero (senza barrato), le altre in grigio (menu e filtri).
  Menu: "tutti i progetti / la mia selezione / chi sono" (con le /).
- Foto ad angoli dritti, con la grana sul bordo. Scia del cursore leggera in
  tutto il sito (no telefono, no "riduci movimento").
- Home: "ciao! sono maria" + faccina; "scrivo e produco" + parola che cambia
  (documentari, podcast, eventi, talk, campagne); sotto faccia e video. Poi
  "i miei progetti" (a destra) con i riquadri sparsi di grandezze diverse (li
  sistema Maria), "(scoprili tutti!)" → tutti i progetti. In fondo "non sai come
  scrivere/produrre la tua prossima storia?" (parola che si alterna), "scrivimi!" + email.
- Tutti i progetti: titolo a mano centrato, filtri "tipologia / ruolo / tema"
  con menu a tendina; ruolo = scritto (scrittura, regia) / prodotto (produzione,
  coordinamento, distribuzione), nomi da rivedere. Griglia come prima.
- Pagina progetto: a tutto schermo, titolo a mano, testi a sinistra, clip muta
  in loop a destra; in alto a destra le 4 categorie (quella attuale in nero);
  scorrendo il progetto dopo della stessa categoria.
- Chi sono: da fare dopo. Le schermate vecchie (con le prove di Maria) sono
  nella pagina "versione di prima" della tavola.
- Aggiornamenti (Maria, 28/12/2026): i titoli dei progetti SEMPRE con le
  maiuscole giuste (anche come titolo di pagina e sotto i riquadri della home);
  menu sempre presente, in tutte le pagine: "home / tutti i progetti / la mia
  selezione / chi sono / contatti" (home = inizio della home, la mia selezione =
  "i miei progetti" della home, contatti = fondo della home). Video della home
  in 16:9 sul computer. Pagina progetto: solo le etichette (tipologia, uscita…)
  a mano, i testi in un carattere semplice: in prova serif (EB Garamond) e sans
  (Work Sans): scelto il SANS (Work Sans). Appunto rosso (riconoscimenti) sotto il video. Il saluto in home Maria l'ha riscritto "Ciao, sono Maria".
  Versione telefono: solo alla fine.
- Foto (Maria, 28/12/2026): bordo dritto e netto come nella ref (NON sbriciolato),
  con una grana leggera da pellicola su tutta la foto. Video della home sempre
  centrato. Riquadri di "i miei progetti": proporzionali alla larghezza dello
  schermo (non si sovrappongono mai). Più spazio sotto la mail.
- Ordine nella pagina progetto (si scorre fino alla fine): arrivando da "i miei
  progetti" tutti i progetti della selezione nell'ordine di Maria; arrivando da
  "tutti i progetti" solo quelli della stessa tipologia (documentari, podcast…).
  Dalla selezione, in alto a destra NON si scrive nulla (niente categorie).
- Riquadri dei progetti SEMPRE in 16:9 (home, tutti i progetti, pagina progetto),
  tranne nella pagina progetto di campagne ed eventi: lì possono esserci più foto
  e non per forza un video (forma libera, da progettare).
- Chi sono (Maria, 28/12/2026, dal suo disegno): a sinistra una polaroid con
  sotto il bottone "ri-guarda il video" (al clic parte il video); a destra
  "Ciao, sono Maria!" a mano come in home e la bio NUOVA in carattere normale
  (trascritta dal foglio di Maria, confermata da lei). Sotto "cosa ho fatto
  finora" con la linea del tempo: a ogni tappa Maria aggiungerà foto e documenti
  cliccabili e ingrandibili. Dimensioni dei testi come nelle altre pagine.
  Linea del tempo come la ref di Maria: linea al centro, tappe alternate a destra
  e sinistra, foto dalla parte opposta del testo; data in un ovale. Le tappe senza
  foto: solo testo, al centro sulla linea (non tutte avranno foto).
- Linea del tempo: aggiunto (28/12/2026) dic 2026 corso “L'arte del reportage”
  di Internazionale (Maria caricherà l'attestato).
- "cosa ho fatto" (Maria, 28/12/2026): per le 6 campagne senza testo (Levi's,
  Arnette Main 27, AW LAB, Arnette Framed 3.0, Samsung Black Friday, Samsung
  Summer) resta vuoto: nella pagina del progetto quella voce NON compare.
- Immagini e clip dei progetti (ricavate da Claude dai video) CANCELLATE il
  28/12/2026 su richiesta di Maria: carica lei quelle giuste in materiali/.
- Materiali (28/12/2026): Maria carica foto e documenti su GitHub nella cartella
  materiali/ (branch nuovo-sito), una sottocartella per progetto e per tappa di
  chi sono; i link dei video li scrive in materiali/elenco.md. Quando dice "ho
  caricato": git pull, sistemare i file sulla tavola e per il sito (non in chat).
- Effetto allo scorrimento (Maria, 28/12/2026, dalla ref video kuli): mentre si
  scorre (su e giù) immagini e riquadri si "sgranano" in puntini, anche un po'
  oltre i bordi; più veloce = più sgranato; da fermi tornano nitidi. Testo
  sempre fermo. Spento con "riduci movimento". DA FARE sul sito vero (non sulla
  tavola, niente pagina di prova).
- Legends Road (DAZN, Enilive, Lega Serie A) aggiunta il 28/12/2026 tra le
  campagne (non in selezione): gennaio–aprile 2026 (Maria dal 2 gennaio; data
  dell'ultima puntata da verificare su DAZN: trovata solo Nesta 9/4/2026).
  Descrizione presa dal format ufficiale, approvata da Maria.
- Samsung Black Friday + Samsung Summer UNITI (28/12/2026) in "Amazon Influencers
  x Samsung" (id amazon-influencers-x-samsung), giugno–novembre 2025, con le due
  descrizioni ("Summer: … Black Friday: …"). Foto in materiali/progetti/amazon-influencers-x-samsung.

## Sito nuovo (costruzione dal 28/12/2026, ramo nuovo-sito)
- Generatore: strumenti/genera.mjs (il vecchio è strumenti/genera-vecchio.mjs).
  Stile e effetti: assets/sito/ (sito.css, sito.js: scia rossa del cursore e foto
  che si sgranano scorrendo; spenti con "riduci movimento"), caratteri in assets/caratteri.
- Foto: python3 strumenti/prepara-foto.py legge materiali/ e crea copie leggere in
  media/ + content/foto.json. Copertina = file "copertina…" o il primo (per ora a caso,
  Maria sistemerà). Poi node strumenti/genera.mjs → _site/.
- Anteprima per Maria: artifact "Sito Maria Russo – anteprima nuova",
  slug 5ad3eb22-0f0f-41a2-9d79-f6043148851b (pubblicare _site con publish_files;
  guardare le foto nuove prima di caricarle; niente PDF non letti).
- Pagina progetto: cliccando una categoria in alto a destra si apre il PRIMO progetto di quella categoria (come da tutti i progetti), non la lista.
- Podcast senza video (solo copertina): nella pagina del progetto il riquadro è QUADRATO, anche in "tutti i progetti", dove è alto quanto i 16:9 e centrato nel suo spazio (home: 16:9).
- Chi sono (passo 5 fatto): bio presa dalla tavola (testo confermato da Maria) e salvata in content/chi-sono.json; tappe con foto alternate, senza foto testo al centro; foto cliccabili (lente); "ri-guarda il video" usa sito.json video.
- Menu e categorie: niente grigio; la voce scelta ha un cerchio rosso fatto a mano (assets/sito/cerchio.svg). Ordine sotto il progetto: quello scelto, poi tutti gli altri nell'ordine della lista. Video home quasi a schermo intero. Parole ogni 1,2 s. Mail: clic = copia + "mail copiata!", non apre la posta.
- Pagina progetto: le categorie stanno UNA volta sola nella fascia in alto ferma (menu al centro, categorie a destra; sotto 1300px su una seconda riga), non sopra ogni progetto.
- Menu in alto: solo home / tutti i progetti / chi sono. Tutti i progetti: 3 colonne quasi attaccate (6px), titolo dentro l'immagine al centro in carattere normale, grassetto; " – " = sottotitolo sotto più piccolo (Piazza Fontana); podcast con sola copertina: nessun titolo sopra (è già nella copertina).
- A capo e sottotitoli sulle immagini: campi "titolo_a_capo" (righe) e "sottotitolo" in progetti.json (Una prigione / a cielo aperto; I once dreamed / about this boat; Climate change / does(n't) exist; Gen Soli + Italiani senza cittadinanza). Video abbinati per cartella, non per titolo. Chi sono: contatti (domanda + scrivimi) sotto la bio, più piccoli.
- Filtri di tutti i progetti: più voci nello stesso filtro (vale l'una o l'altra), cerchio rosso sulle scelte, ✕ per togliere un filtro, "togli i filtri" per tutti.
- Home: dopo "scrivo e produco" e in "non sai come …" si vede UNA parola che cambia (niente elenco sotto).
- Passi: 1 base (fatto) → 2 home (fatto, posti dei riquadri in POSTI di genera.mjs) → 3 tutti i progetti (fatto: filtri a tendina, voce scelta nera, altre grigie, secondo clic la toglie) → 4 pagina progetto → 5 chi sono
  → 6 telefono e font di Maria. Un passo alla volta, con il suo ok.
