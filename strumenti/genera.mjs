// Genera il sito in _site/ a partire dai file JSON in content/.
// Uso: node strumenti/genera.mjs
// Lo esegue da solo GitHub (.github/workflows/pubblica.yml) a ogni modifica.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TESTI } from "../assets/testi.mjs";
import { esc, slug, card, scheda, segnaposto, ordina, preparaFiltri, macroTemi, valori, file } from "../assets/render.mjs";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(RADICE, "_site");
const LINGUA = "it";
const T = TESTI[LINGUA];
const leggi = (f) => JSON.parse(readFileSync(join(RADICE, "content", f), "utf8"));

const sito = leggi("sito.json");
const chi = leggi("chi-sono.json");
const F = preparaFiltri(leggi("filtri.json"));
const progetti = leggi("progetti.json").map((p) => ({ ...p, macro_temi: macroTemi(p, F.temaVersoMacro) }));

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

const menu = (base) => `<header class="testata">
  <a class="testata-nome" href="${base}">${esc(sito.nome)}</a>
  <nav aria-label="Sezioni"><a href="${base}#lavori">${T.menu_lavori}</a><a href="${base}#chi-sono">${T.menu_chi_sono}</a></nav>
</header>`;

// ---- Pagina principale -------------------------------------------------------
function apertura() {
  const video = pieno(sito.video)
    ? `<div class="apertura-video">
        <video id="video-apertura" src="${esc(file(sito.video))}" autoplay muted loop playsinline>
          ${pieno(sito.sottotitoli) ? `<track kind="subtitles" src="${esc(file(sito.sottotitoli))}" srclang="it" label="Italiano" default>` : ""}
        </video>
        <button type="button" class="audio" id="audio-apertura">${T.attiva_audio}</button>
      </div>`
    : `<div class="apertura-video riserva" style="--tinta:#8a7a6a" role="img" aria-label="${T.video}"><span class="mano nota-video">${T.tocca_per_sentirmi}</span></div>`;
  return `<section id="apertura" class="apertura">
  ${video}
  <h1>${esc(sito.nome)}</h1>
  ${pieno(sito.riga) ? `<p class="apertura-riga">${esc(sito.riga)}</p>` : ""}
</section>`;
}

// Galleria unica dei lavori: all'inizio i preferiti (selezione = true, il primo
// in grande), un tasto passa a tutti i progetti con filtri e ordine.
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
  return `<section id="lavori" class="sezione lavori solo-preferiti">
  <div class="lavori-testa">
    <h2>${T.titolo_lavori}</h2>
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
    ${sel.map((p, i) => card(p, "", T, { grande: i === 0, n: i + 1 })).join("\n")}
  </div>
  <div class="vuoto" id="vuoto" hidden>
    <p>${T.nessun_risultato}</p>
    <button type="button" class="azzera" data-azzera>${T.azzera}</button>
  </div>
  <button type="button" class="tasto-filtra" id="tasto-filtra" aria-controls="pannello-filtri" aria-expanded="false">${T.filtra} (<span id="n-filtri">0</span>)</button>
</section>`;
}

function voce(x) {
  // Un ruolo su più righe (es. laurea triennale + magistrale): una riga per
  // ruolo, poi il luogo su una riga a sé. Altrimenti "ruolo, luogo".
  const righe = String(x.ruolo || "").split("\n").map((r) => r.trim()).filter(Boolean);
  const testo = righe.length > 1
    ? [...righe, x.dove].filter(pieno).map(esc).join("<br>")
    : [x.ruolo, x.dove].filter(pieno).map(esc).join(", ");
  return `<li>
    <p class="percorso-voce"><strong>${testo}</strong>${pieno(x.periodo) ? ` <span class="periodo">(${esc(x.periodo)})</span>` : ""}</p>
    ${pieno(x.nota) ? `<p class="percorso-nota">${esc(x.nota)}</p>` : ""}
    ${(x.sottovoci || []).length ? `<ul class="sottovoci">${x.sottovoci.map(voce).join("")}</ul>` : ""}
  </li>`;
}

function chiSono() {
  const elenco = (tipo, etichetta) => {
    const v = (chi.percorso || []).filter((x) => x.tipo === tipo);
    return v.length ? `<h4>${etichetta}</h4><ul class="percorso">${v.map(voce).join("")}</ul>` : "";
  };
  const c = chi.contatti || {};
  return `<section id="chi-sono" class="sezione chi-sono">
  <h2>${esc(chi.titolo)}</h2>
  ${pieno(chi.foto) ? `<img class="foto" src="${esc(file(chi.foto))}" alt="${esc(sito.nome)}">` : segnaposto(T.foto, "foto")}
  ${pieno(chi.bio) ? `<p class="bio">${esc(chi.bio)}</p>` : ""}
  ${pieno(chi.nota_margine) ? `<aside class="nota-margine">${esc(chi.nota_margine)}</aside>` : ""}
  ${(chi.percorso || []).length ? `<h3>${T.il_mio_percorso}</h3>${elenco("Lavoro", T.lavoro)}${elenco("Studio", T.studio)}` : ""}
  ${pieno(c.email) || pieno(c.titolo) ? `<div class="scrivimi">
    ${pieno(c.etichetta) ? `<p class="scrivimi-etichetta">${esc(c.etichetta)}</p>` : ""}
    ${pieno(c.titolo) ? `<h3>${esc(c.titolo)}</h3>` : ""}
    ${pieno(c.email) ? `<p><a class="email" href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ""}
  </div>` : ""}
</section>`;
}

const datiPerBrowser = JSON.stringify({ progetti, filtri: leggi("filtri.json"), lingua: LINGUA }).replace(/</g, "\\u003c");

const home = `${testa({ titolo: `${sito.nome}${pieno(sito.riga) ? " – " + sito.riga : ""}`, descrizione: corto(chi.bio), indirizzo: URL_SITO, base: "" })}
<body>
${menu("")}
<main>
${apertura()}
${lavori()}
${chiSono()}
</main>
<div class="sovrapposta" id="sovrapposta" hidden>
  <div class="sovrapposta-pannello" role="dialog" aria-modal="true" aria-labelledby="scheda-titolo" tabindex="-1">
    <button type="button" class="chiudi" id="chiudi-scheda">${T.chiudi}</button>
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
  <p class="torna"><a class="chiudi" href="${base}#lavori">${T.chiudi}</a></p>
  <article class="scheda">
${scheda(p, base, T, F.temaVersoMacro)}
  </article>
</main>
</body>
</html>
`;
}

// ---- Scrittura ---------------------------------------------------------------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), home);
progetti.forEach((p) => {
  mkdirSync(join(OUT, "progetti", p.id), { recursive: true });
  writeFileSync(join(OUT, "progetti", p.id, "index.html"), paginaProgetto(p));
});
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${URL_SITO}</loc></url>
${progetti.map((p) => `<url><loc>${URL_SITO}progetti/${p.id}/</loc></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(OUT, ".nojekyll"), "");
for (const cartella of ["assets", "media", "archivio-desktop"])
  if (existsSync(join(RADICE, cartella))) cpSync(join(RADICE, cartella), join(OUT, cartella), { recursive: true });
console.log(`Sito generato in _site/: pagina principale + ${progetti.length} pagine di progetto.`);
