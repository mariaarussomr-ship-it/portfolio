// Genera il sito in _site/ a partire dai file JSON in content/.
// Uso: node strumenti/genera.mjs
// Lo esegue da solo GitHub (.github/workflows/pubblica.yml) a ogni modifica.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TESTI } from "../assets/testi.mjs";
import { esc, slug, card, scheda, segnaposto, ordina, preparaFiltri, macroTemi, valori, file, perTipologia, giro } from "../assets/render.mjs";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(RADICE, "_site");
const LINGUA = "it";
const T = TESTI[LINGUA];
const leggi = (f) => JSON.parse(readFileSync(join(RADICE, "content", f), "utf8"));

const sito = leggi("sito.json");
const chi = leggi("chi-sono.json");
const F = preparaFiltri(leggi("filtri.json"));
const progetti = leggi("progetti.json").map((p) => ({ ...p, macro_temi: macroTemi(p, F.temaVersoMacro) }));
// Miniature nelle pagine dei progetti: gli altri lavori della stessa tipologia, nell'ordine di "Tutti i progetti".
const ORDINE_TUTTI = perTipologia(progetti, F.gruppi.find((g) => g.chiave === "tipo").voci);

// Controlli: avvisa se qualcosa nei dati non torna (non blocca il sito).
const ids = new Set();
progetti.forEach((p) => {
  if (!p.id) p.id = slug(p.titolo);
  if (ids.has(p.id)) console.warn(`ATTENZIONE: id ripetuto "${p.id}"`);
  ids.add(p.id);
  (p.temi || []).forEach((t) => F.temaVersoMacro[t] || console.warn(`ATTENZIONE: il tema "${t}" (${p.titolo}) non è in nessun macro-tema`));
  F.gruppi.forEach((g) => valori(p, g.campo).forEach((v) => g.voci.includes(v) || console.warn(`ATTENZIONE: "${v}" (${p.titolo}) non è tra le voci del filtro ${g.chiave}`)));
});

const URL_SITO = (sito.indirizzo_sito || "").replace(/\/?$/, "/");
const pieno = (v) => v !== undefined && v !== null && String(v).trim() !== "";
const corto = (s, n = 160) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…"; };
const assoluto = (u) => (/^https?:/.test(u) ? u : URL_SITO + String(u).replace(/^\//, ""));

function testa({ titolo, descrizione, indirizzo, base, immagine, tipo = "website" }) {
  return `<!doctype html>
<html lang="${LINGUA}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titolo)}</title>
${pieno(descrizione) ? `<meta name="description" content="${esc(descrizione)}">` : ""}
<link rel="canonical" href="${esc(indirizzo)}">
<meta property="og:type" content="${tipo}">
<meta property="og:title" content="${esc(titolo)}">
${pieno(descrizione) ? `<meta property="og:description" content="${esc(descrizione)}">` : ""}
<meta property="og:url" content="${esc(indirizzo)}">
<meta property="og:site_name" content="${esc(sito.nome)}">
<meta property="og:locale" content="it_IT">
${pieno(immagine) ? `<meta property="og:image" content="${esc(assoluto(immagine))}">` : ""}
<meta name="twitter:card" content="${pieno(immagine) ? "summary_large_image" : "summary"}">
<link rel="stylesheet" href="${base}assets/caratteri.css">
<link rel="stylesheet" href="${base}assets/stile.css">
</head>`;
}

// Menu a bollini, in alto al centro, uguale in tutte le pagine. Sul telefono
// le voci sono più corte. Nella pagina principale archivio.js segna la voce
// giusta (tutti / preferiti) e cambia vista senza ricaricare.
const menu = (base, qui = "") => {
  const voce = (href, lungo, corto, extra = "") => `<a href="${href}"${extra}><span class="lungo">${lungo}</span>${corto ? `<span class="corto">${corto}</span>` : ""}</a>`;
  return `<header class="testata">
  <nav aria-label="Sezioni">${voce(`${base}?tutti#lavori`, T.menu_tutti, T.menu_tutti_corto, ' data-menu="tutti"')}${voce(`${base}#lavori`, T.menu_preferiti, T.menu_preferiti_corto, ' data-menu="preferiti"')}${voce(`${base}chi-sono/`, T.menu_chi_sono, "", qui === "chi-sono" ? ' aria-current="page"' : "")}</nav>
</header>`;
};

// ---- Pagina principale -------------------------------------------------------
// Sagoma a mezzo busto (testa e spalle): segnaposto finché non c'è Maria.
const SAGOMA = `<svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs><linearGradient id="sagoma-colore" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d0c9"/><stop offset="1" stop-color="#b3aea4"/></linearGradient></defs>
  <path fill="url(#sagoma-colore)" d="M200 26C138 26 112 78 115 136c2 44 22 80 50 98l-3 38c-56 12-118 28-138 82L8 420h384l-16-66c-20-54-82-70-138-82l-3-38c28-18 48-54 50-98 3-58-23-110-85-110Z"/>
</svg>`;

// Apertura (una volta per visita): a tutto schermo solo il video di Maria, il
// menu sopra, in basso a sinistra l'audio e in basso a destra "Salta il video".
// Finito o saltato il video si arriva ai preferiti (assets/archivio.js).
// Saluto e riga restano nella pagina per Google e per i lettori di schermo.
const ICONA_AUDIO = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>
  <path class="muto" d="M16 9.5l5 5M21 9.5l-5 5"/>
  <path class="onde" d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a7.8 7.8 0 0 1 0 11"/>
</svg>`;
function apertura() {
  const saluto = sito.saluto || sito.nome;
  const salta = `<a class="salta" id="salta-intro" href="#lavori">${T.salta_video} <span aria-hidden="true">→</span></a>`;
  // Senza video (per ora): saluto in maiuscolo in alto al centro e una sagoma
  // a mezzo busto che fa da segnaposto per Maria.
  if (!pieno(sito.video))
    return `<section id="apertura" class="apertura senza-video">
  <h1 class="saluto">${esc(saluto)}</h1>
  <div class="apertura-figura" role="img" aria-label="${esc(T.qui_maria)}">${SAGOMA}</div>
  ${pieno(sito.riga) ? `<p class="apertura-riga">${esc(sito.riga)}</p>` : ""}
  ${salta}
</section>`;
  return `<section id="apertura" class="apertura con-video">
  <video id="video-apertura" class="apertura-fondo" src="${esc(file(sito.video))}"${pieno(sito.video_verticale) ? ` data-verticale="${esc(file(sito.video_verticale))}"` : ""} autoplay muted playsinline>
    ${pieno(sito.sottotitoli) ? `<track kind="subtitles" src="${esc(file(sito.sottotitoli))}" srclang="it" label="Italiano" default>` : ""}
  </video>
  <h1 class="saluto nascosto">${esc(saluto)}</h1>
  ${pieno(sito.riga) ? `<p class="apertura-riga nascosto">${esc(sito.riga)}</p>` : ""}
  <button type="button" class="tasto-audio" id="audio-apertura" aria-pressed="false" aria-label="${T.audio_attiva}">${ICONA_AUDIO}</button>
  ${salta}
</section>`;
}

// Presentazione (ruoli e cosa aspettarsi da Maria): tolta dalla pagina
// principale, andrà in "Chi sono" (pezzo C). Testi in content/sito.json.
function presentazione() {
  if (!pieno(sito.presentazione_testo)) return "";
  return `<section id="presentazione" class="sezione presentazione">
  ${pieno(sito.presentazione_titolo) ? `<h2 class="titolone">${esc(sito.presentazione_titolo)}</h2>` : ""}
  <p class="presentazione-testo">${esc(sito.presentazione_testo)}</p>
  <a class="tasto-scrivimi" href="chi-sono/#scrivimi">${T.menu_scrivimi}</a>
</section>`;
}

// Galleria unica dei lavori: all'inizio i preferiti (selezione = true) in una
// giostra (assets/archivio.js), poi "Tutti i progetti" con filtri e ordine.
function lavori() {
  const sel = progetti.filter((p) => p.selezione);
  const gruppi = F.gruppi
    .map((g) => `<details class="filtro" data-chiave="${g.chiave}">
      <summary>${T[g.etichetta]}</summary><div class="voci">
      ${g.voci
        .map((v) => {
          const n = progetti.filter((p) => valori(p, g.campo).includes(v)).length;
          return `<label class="voce${n ? "" : " vuota"}"><input type="checkbox" name="${g.chiave}" value="${esc(slug(v))}"${n ? "" : " disabled"}> <span class="voce-nome">${esc(v)}</span> <span class="conto">${n}</span></label>`;
        })
        .join("\n")}
    </div></details>`)
    .join("\n");
  return `<section id="lavori" class="sezione lavori solo-preferiti" tabindex="-1">
  <div class="lavori-dentro">
  <div class="lavori-testa">
    <h2 id="titolo-lavori">${T.titolo_preferiti}</h2>
    <button type="button" class="tasto-insieme" id="tasto-insieme" aria-pressed="false">${T.vedi_tutti(progetti.length)}</button>
  </div>
  <div class="pannello-filtri" id="pannello-filtri" aria-label="${T.filtra}">
    <div class="pannello-testa"><strong>${T.filtra}</strong><button type="button" class="chiudi-pannello" data-chiudi-pannello aria-label="${T.chiudi}">×</button></div>
    <form id="filtri"><span class="filtra-per">${T.filtra_per}</span>${gruppi}</form>
    <div class="pannello-piede">
      <button type="button" class="azzera" data-azzera>${T.azzera}</button>
      <button type="button" class="mostra" data-chiudi-pannello>${T.mostra(progetti.length)}</button>
    </div>
  </div>
  <div class="barra">
    <p class="conteggio" id="conteggio" aria-live="polite">${T.n_preferiti(sel.length)}</p>
    <div class="scelte" id="scelte" aria-label="${T.filtri_attivi}"></div>
    <button type="button" class="azzera" data-azzera hidden>${T.azzera}</button>
    <label class="ordina">${T.ordina}
      <select id="ordina"><option value="recenti">${T.recenti}</option><option value="vecchi">${T.vecchi}</option></select>
    </label>
  </div>
  <div class="griglia" id="griglia">
    ${sel.map((p, i) => card(p, "", T, { n: i + 1 })).join("\n")}
  </div>
  <div class="giostra-comandi" id="giostra-comandi">
    <button type="button" class="giostra-freccia" data-giostra="-1" aria-label="${T.indietro}" hidden>←</button>
    <button type="button" class="giostra-freccia" data-giostra="1" aria-label="${T.avanti}" hidden>→</button>
    <button type="button" class="giostra-tutti" data-tutti>${T.vedi_tutti()} <span aria-hidden="true">→</span></button>
    <button type="button" class="rivedi" data-rivedi hidden><span aria-hidden="true">↺</span> ${T.rivedi_video}</button>
  </div>
  </div>
  <div class="vuoto" id="vuoto" hidden>
    <p>${T.nessun_risultato}</p>
    <button type="button" class="azzera" data-azzera>${T.azzera}</button>
    <a class="vuoto-scrivimi" href="chi-sono/#scrivimi">${T.menu_scrivimi}</a>
  </div>
  <button type="button" class="tasto-filtra" id="tasto-filtra" hidden aria-controls="pannello-filtri" aria-expanded="false">${T.filtra} (<span id="n-filtri">0</span>)</button>
</section>`;
}

// ---- Chi sono: pagina a parte ---------------------------------------------------
// Linea del tempo del percorso. Sul computer: una linea orizzontale, un punto
// per ogni voce (all'inizio), il lavoro sopra e lo studio sotto, le etichette a
// scalini perché non si coprano. Sul telefono: la stessa linea in verticale.
const anno = (d) => {
  const [a, m] = String(d || "").split("-").map(Number);
  return a ? a + ((m || 1) - 1) / 12 : null;
};
const OGGI = new Date().getFullYear() + new Date().getMonth() / 12;

function lineaDelTempo(voci) {
  // Una sola lista dal più recente (deciso da Maria il 16/12/2026).
  // Telefono: una colonna. Computer: linea verticale IN SCALA (1 anno = ANNO_PX),
  // con gli anni scritti sulla linea; ogni voce ha una barra verticale che va
  // dall'inizio alla fine (lavoro a sinistra in nero, studio a destra in blu) e il
  // testo accanto, con le note sempre visibili. Le voci che si sovrappongono nel
  // tempo stanno su barre affiancate; assets/percorso.js sistema i testi perché
  // non si coprano e li collega alla loro barra con un filo.
  const ANNO_PX = 190;
  const v = voci.map((x, i) => ({ ...x, a: anno(x.inizio), f: Math.min(anno(x.fine) ?? OGGI, OGGI), i })).filter((x) => x.a !== null).sort((x, y) => y.a - x.a || x.i - y.i);
  if (!v.length) return "";
  const A0 = Math.floor(Math.min(...v.map((x) => x.a)));
  const px = (a) => Math.round((OGGI - a) * ANNO_PX);
  // Corsie: due voci dello stesso lato che si sovrappongono vanno affiancate.
  for (const lato of ["Lavoro", "Studio"]) {
    const fine = [];
    [...v].filter((x) => (x.tipo === "Studio" ? "Studio" : "Lavoro") === lato).sort((x, y) => x.a - y.a).forEach((x) => {
      let c = 0;
      while ((fine[c] ?? -Infinity) > x.a + 0.01) c++;
      fine[c] = x.f;
      x.corsia = c;
    });
  }
  const sotto = (x) => ((x.sottovoci || []).length
    ? `<span class="sottovoci">${pieno(x.titolo_sottovoci) ? `<span class="tit mano">${esc(x.titolo_sottovoci)}</span>` : ""}${x.sottovoci.map((c) => `<span>${esc([c.ruolo, c.dove].filter(pieno).join(", "))}${pieno(c.periodo) ? ` <span class="pe">${esc(c.periodo)}</span>` : ""}</span>`).join("")}</span>`
    : "");
  const classe = (x) => `${x.tipo === "Studio" ? "studio" : "lavoro"}${pieno(x.fine) ? "" : " in-corso"}`;
  const righe = v.map((x, n) => `<li class="${classe(x)}" data-y="${px(x.f)}" data-n="${n}"><span class="tappa">
      <span class="pe">${esc(x.periodo)}</span><span class="durata" style="--d:${Math.max(0.15, x.f - x.a).toFixed(2)}"></span>
      <span class="ru">${String(x.ruolo || "").split("\n").map(esc).join("<br>")}</span>${pieno(x.dove) ? `<span class="do">${esc(x.dove)}</span>` : ""}${pieno(x.nota) ? `<span class="no">${esc(x.nota)}</span>` : ""}${sotto(x)}
    </span></li>`).join("");
  const barre = v.map((x, n) => `<i class="tratto ${classe(x)}" data-n="${n}" style="--y:${px(x.f)}px;--h:${Math.max(6, px(x.a) - px(x.f))}px;--c:${x.corsia}"></i>`).join("");
  const anni = Array.from({ length: Math.floor(OGGI) - A0 + 1 }, (_, k) => A0 + k)
    .map((a) => `<span style="--y:${px(a)}px">${a}</span>`).join("");
  return `<p class="percorso-testa"><span class="lavoro">${T.lavoro}</span><span class="studio">${T.studio}</span></p>
  <div class="linea-tempo" data-altezza="${px(A0) + 10}">
    <div class="asse" aria-hidden="true"><span class="oggi" style="--y:0px">${T.oggi}</span>${anni}</div>
    <div class="barre" aria-hidden="true">${barre}</div>
    <svg class="fili" aria-hidden="true"></svg>
    <ol>${righe}</ol>
  </div>`;
}

// Chi sono (disegno di Maria): niente foto; a sinistra il video di Maria (lo
// stesso dell'apertura, qui con i comandi: si può rivedere), a destra la bio e
// la presentazione, sotto "Scrivimi". Sul telefono "Scrivimi" va per primo.
function paginaChiSono() {
  const base = "../";
  const c = chi.contatti || {};
  const video = pieno(sito.video)
    ? `<video class="media" src="${esc(file(sito.video, base))}" controls playsinline preload="metadata">
        ${pieno(sito.sottotitoli) ? `<track kind="subtitles" src="${esc(file(sito.sottotitoli, base))}" srclang="it" label="Italiano" default>` : ""}
      </video>`
    : `<div class="chi-segnaposto" role="img" aria-label="${esc(T.qui_maria)}">${SAGOMA}</div>`;
  return `${testa({ titolo: `${chi.titolo || T.menu_chi_sono} – ${sito.nome}`, descrizione: corto(chi.bio), indirizzo: `${URL_SITO}chi-sono/`, base, immagine: chi.foto })}
<body class="pagina-chi-sono">
${menu(base, "chi-sono")}
<main class="chi-sono">
  <div class="chi-testa">
    <h1 class="nascosto">${esc(chi.titolo)}</h1>
    <div class="chi-video">${video}</div>
    <div class="chi-testo">
      ${pieno(chi.bio) ? `<p class="bio">${esc(chi.bio)}</p>` : ""}
      ${pieno(chi.nota_margine) ? `<aside class="nota-margine">${esc(chi.nota_margine)}</aside>` : ""}
      ${pieno(sito.presentazione_titolo) ? `<h2 class="titolone">${esc(sito.presentazione_titolo)}</h2>` : ""}
      ${pieno(sito.presentazione_testo) ? `<p class="presentazione-testo">${esc(sito.presentazione_testo)}</p>` : ""}
    </div>
    ${pieno(c.email) || pieno(c.titolo) ? `<section class="scrivimi" id="scrivimi">
      ${pieno(c.etichetta) ? `<p class="scrivimi-etichetta">${esc(c.etichetta)}</p>` : ""}
      ${pieno(c.titolo) ? `<h2>${esc(c.titolo)}</h2>` : ""}
      ${pieno(c.email) ? `<p><a class="email" href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ""}
    </section>` : ""}
  </div>
  ${(chi.percorso || []).length ? `<section class="percorso"><h2>${T.il_mio_percorso}</h2>${lineaDelTempo(chi.percorso)}</section>` : ""}
</main>
<script src="${base}assets/percorso.js" defer></script>
</body>
</html>
`;
}

// Mentre progettiamo il sito l'apertura si vede a ogni visita (chiesto da Maria
// il 20/12/2026). Prima di andare online: false = una volta per visita.
const INTRO_SEMPRE = true;

const datiPerBrowser = JSON.stringify({ progetti, filtri: leggi("filtri.json"), lingua: LINGUA }).replace(/</g, "\\u003c");

const home = `${testa({ titolo: `${sito.nome}${pieno(sito.riga) ? " – " + sito.riga : ""}`, descrizione: corto(chi.bio), indirizzo: URL_SITO, base: "" })}
<body class="home">
<script>(function(){var h=document.documentElement,vista=0;try{vista=${INTRO_SEMPRE ? 0 : 'sessionStorage.getItem("intro-vista")'}}catch(e){}h.classList.add(location.search||location.hash||vista?"senza-intro":"con-intro")})()</script>
${menu("")}
<main>
${apertura()}
${lavori()}
</main>
<div class="sovrapposta" id="sovrapposta" hidden>
  <div class="sovrapposta-pannello" role="dialog" aria-modal="true" aria-labelledby="scheda-titolo" tabindex="-1">
    <article class="scheda" id="scheda-contenuto"></article>
  </div>
</div>
<script type="application/json" id="dati">${datiPerBrowser}</script>
<script type="module" src="assets/archivio.js"></script>
</body>
</html>
`;

// ---- Pagine dei progetti -----------------------------------------------------
function paginaProgetto(p) {
  const base = "../../";
  return `${testa({ titolo: `${p.titolo} – ${sito.nome}`, descrizione: corto(p.abstract || [p.tipologia, p.dettaglio, p.data_testo].filter(pieno).join(" · ")), indirizzo: `${URL_SITO}progetti/${p.id}/`, base, immagine: p.immagine, tipo: "article" })}
<body class="pagina-progetto">
${menu(base)}
<main>
  <article class="scheda">
${scheda(p, base, T, F.temaVersoMacro, giro(ORDINE_TUTTI.filter((q) => q.tipologia === p.tipologia), p.id, p.tipologia))}
  </article>
</main>
<script>matchMedia("(prefers-reduced-motion: reduce)").matches && document.querySelectorAll("video[autoplay]").forEach((v) => (v.removeAttribute("autoplay"), v.pause()));</script>
</body>
</html>
`;
}

// ---- Scrittura ---------------------------------------------------------------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), home);
mkdirSync(join(OUT, "chi-sono"), { recursive: true });
writeFileSync(join(OUT, "chi-sono", "index.html"), paginaChiSono());
progetti.forEach((p) => {
  mkdirSync(join(OUT, "progetti", p.id), { recursive: true });
  writeFileSync(join(OUT, "progetti", p.id, "index.html"), paginaProgetto(p));
});
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${URL_SITO}</loc></url>
<url><loc>${URL_SITO}chi-sono/</loc></url>
${progetti.map((p) => `<url><loc>${URL_SITO}progetti/${p.id}/</loc></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(OUT, ".nojekyll"), "");
for (const cartella of ["assets", "media", "archivio-desktop"])
  if (existsSync(join(RADICE, cartella))) cpSync(join(RADICE, cartella), join(OUT, cartella), { recursive: true });
console.log(`Sito generato in _site/: pagina principale + ${progetti.length} pagine di progetto.`);
