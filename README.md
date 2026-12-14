# Portfolio di Maria Russo

Sul ramo `nuovo-sito` si sta costruendo il nuovo sito (vedi `CLAUDE.md`). I dati dei progetti sono in `content/progetti.json`, i testi originali in `contenuti/progetti.md`, le foto e i file caricati in `media/`.

Il sito viene generato da GitHub a partire dai file JSON (vedi `strumenti/genera.mjs` e `.github/workflows/pubblica.yml`): ogni progetto ha la sua pagina in `…/portfolio/progetti/<id>/`. Per provarlo sul computer: `node strumenti/genera.mjs` e poi aprire la cartella `_site/`.

Il vecchio sito "desktop" è stato spostato in `archivio-desktop/` (con i suoi testi in `archivio-desktop/content/`): si vede su …/portfolio/archivio-desktop/ e in Pages CMS compare come "(vecchio sito)".

## Come modificare i testi (senza codice)

1. Vai su **https://app.pagescms.org** ed entra con il tuo account GitHub.
2. Scegli l'archivio `portfolio`.
3. A sinistra trovi **Progetti**, **Chi sono** e **Apertura** (nuovo sito) e le voci "(vecchio sito)".
4. Cambia quello che vuoi e premi **Save**. Dopo uno o due minuti il sito è aggiornato.

Trucchi:
- Nei progetti, l'ordine della lista è l'ordine sul sito. "Nascondi dal sito" toglie un progetto senza cancellarlo.
- Nella bio scrivi `__parola__` per sottolinearla a penna e `[[testo]]` per una parte nascosta che si legge passandoci sopra.
- Ogni testo ha la versione italiana e quella inglese. Se lasci vuota una delle due, il sito usa l'altra.

## Dove si vede il sito

https://mariaarussomr-ship-it.github.io/portfolio/
