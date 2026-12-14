# Portfolio di Maria Russo — brief

Lavoriamo un passo alla volta: prima di ogni passo spiegami cosa farai e
aspetta il mio ok.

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
   una riga su chi sono.
2. La mia selezione: i progetti con selezione = true, il primo in grande.
3. Archivio: tutti i progetti con filtri (vedi sotto).
4. Chi sono: testi in contenuti/chi-sono.md → content/chi-sono.json
   (titolo, bio, nota a margine, foto segnaposto, percorso dal più recente al
   più vecchio con periodo/ruolo/dove/tipo Lavoro|Studio|Altro/nota, blocco
   "Scrivimi" con etichetta, titolo, email). Non riscrivere né inventare.
   Sezioni non ancora fornite (consigli, cose che amo, CV, altri contatti):
   per ora non crearle.
Ogni progetto ha la sua pagina: video/immagine, abstract, cosa ho fatto,
ruoli, partner, riconoscimenti, link. Temi e ruoli cliccabili → tornano
all'archivio filtrato.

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
- Da fare più avanti: aggiungere `content/progetti.json` e `content/chi-sono.json` a `.pages.yml`.
