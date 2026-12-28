// Genera il sito nuovo (carta e scrittura a mano) in _site/ dai file in content/.
// Uso: node strumenti/genera.mjs   (prima, se ci sono foto nuove: python3 strumenti/prepara-foto.py)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { esc, file, tinta, anni, perTipologia, preparaFiltri, macroTemi } from "../assets/render.mjs";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(RADICE, "_site");
const leggi = (f) => JSON.parse(readFileSync(join(RADICE, "content", f), "utf8"));
const sito = leggi("sito.json");
const F = preparaFiltri(leggi("filtri.json"));
const progetti = leggi("progetti.json").map((p) => ({ ...p, macro_temi: macroTemi(p, F.temaVersoMacro) }));
const TIPI = F.gruppi[0].voci;
const low = (s) => String(s || "").toLowerCase();
const FOTO = existsSync(join(RADICE, "content", "foto.json")) ? leggi("foto.json") : { progetti: {}, chi_sono: {} };
const fotoDi = (p) => (FOTO.progetti[p.id] || []).filter((f) => !f.pdf);

// ---------- pezzi comuni ----------
export function testa(titolo, base, descrizione = "") {
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titolo)}</title>
${descrizione ? `<meta name="description" content="${esc(descrizione)}">` : ""}
<link rel="stylesheet" href="${base}assets/sito/caratteri.css">
<link rel="stylesheet" href="${base}assets/sito/sito.css">
<script src="${base}assets/sito/sito.js" defer></script>
</head>`;
}

// qui = "home" | "tutti" | "chi" | "" (nessuno scelto: tutto nero)
export function menu(qui, base) {
  const voci = [["home", "home", `${base}`], ["tutti", "tutti i progetti", `${base}progetti/`], ["sel", "la mia selezione", `${base}#progetti`], ["chi", "chi sono", `${base}chi-sono/`], ["contatti", "contatti", `${base}#contatti`]];
  const barra = `<span class="barra" aria-hidden="true">/</span>`;
  return `<nav class="menu${qui ? " scelto" : ""}" aria-label="Sezioni">${voci
    .map(([k, t, u]) => `<a href="${u}"${k === qui ? ' aria-current="page"' : ""}>${t}</a>`)
    .join(barra)}</nav>`;
}

// riquadro 16:9 con la foto (o il colore se manca) e la grana sopra
export function riquadro(p, base, attr = "") {
  const f = fotoDi(p)[0];
  const dentro = f
    ? `<img class="foto" src="${file(f.src, base)}" alt="" loading="lazy" decoding="async">`
    : `<span class="tinta" style="background:${tinta(p.id)}"></span>`;
  return `<span class="riquadro"${attr}>${dentro}<span class="velo"></span></span>`;
}

function scrivi(percorso, html) {
  const f = join(OUT, percorso);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}

// ---------- pagine ----------
const chi = leggi("chi-sono.json");
const EMAIL = (JSON.stringify(chi).match(/"email":\s*"([^"]+)"/) || [])[1] || "";
const sorriso = `<svg class="sorriso" viewBox="0 0 40 40" aria-hidden="true"><circle cx="13" cy="13" r="2.2" fill="currentColor"/><circle cx="27" cy="13" r="2.2" fill="currentColor"/><path d="M8 22c4 9 20 9 24 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

// "i miei progetti": dove li ha messi Maria sulla tavola (in % del riquadro 1440×1000).
// Un progetto in selezione senza posto qui va in fondo, in fila.
const POSTI = {
  "under-pressure": [4.44, 10, 30], "far-from-any-road": [42, 15, 20], "amal": [44.31, 40, 30],
  "una-prigione-a-cielo-aperto": [6.94, 69.8, 25.07], "piazza-fontana-storia-di-una-strage": [70.97, 17.8, 22],
  "gen-soli": [16.53, 43.6, 21.53], "a-carte-scoperte": [64.38, 69.8, 28.61],
};
const PAROLE = ["documentari", "podcast", "eventi", "talk", "campagne"];

function home() {
  const base = "";
  const sel = progetti.filter((p) => p.selezione);
  const sparsi = sel.filter((p) => POSTI[p.id]);
  const inFila = sel.filter((p) => !POSTI[p.id]);
  const scheda = (p, stile) => `<a class="scheda" href="progetti/${p.id}/?da=selezione"${stile ? ` style="${stile}"` : ""}>${riquadro(p, base)}<span class="titoletto">${esc(p.titolo)}</span></a>`;
  return `${testa(sito.nome || "Maria Russo", base, "Maria Russo, autrice e producer: documentari, podcast, eventi, talk, campagne.")}
<body class="home">
${menu("home", base)}
<section id="inizio" class="inizio">
<h1>${esc(sito.saluto || "Ciao, sono Maria")}${sorriso}</h1>
<p class="faccio"><span>scrivo e produco</span><span class="parola" data-parole="${PAROLE.join("|")}">${PAROLE[0]}</span></p>
<div class="video-home">${sito.video ? `<video src="${file(sito.video, base)}" autoplay muted loop playsinline></video>` : `<span class="mano">la mia faccia e il video</span>`}</div>
</section>
<div class="giu" aria-hidden="true">↓</div>
<section id="progetti" class="progetti">
<div class="sparsi">
<h2>i miei progetti</h2>
${sparsi.map((p) => { const [l, t, w] = POSTI[p.id]; return scheda(p, `left:${l}%;top:${t}%;width:${w}%`); }).join("\n")}
</div>
${inFila.length ? `<div class="in-fila">${inFila.map((p) => scheda(p)).join("\n")}</div>` : ""}
<a class="tutti mano" href="progetti/">(scoprili tutti!)</a>
</section>
<section id="contatti" class="contatti">
<p class="domanda">non sai come <span class="parola" data-parole="scrivere|produrre">scrivere</span> la tua prossima storia?</p>
${EMAIL ? `<p class="scrivimi">scrivimi! <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a></p>` : ""}
</section>
</body>
</html>
`;
}

// TUTTI I PROGETTI: titolo a mano centrato, filtri tipologia / ruolo / tema a tendina, griglia 16:9
function tutti() {
  const base = "../";
  const lista = perTipologia(progetti, TIPI);
  const barra = `<span class="barra" aria-hidden="true">/</span>`;
  const tendina = (g, nome) => `<div class="filtro" data-gruppo="${g.chiave}">
<button type="button" class="apri" aria-expanded="false">${nome}<span class="scelta"></span> <span class="freccia" aria-hidden="true">⌄</span></button>
<ul class="voci" hidden>${g.voci.map((v) => `<li><button type="button" data-voce="${esc(v)}">${esc(low(v))}</button></li>`).join("")}</ul>
</div>`;
  const nomi = { tipo: "tipologia", ruolo: "ruolo", tema: "tema" };
  const scheda = (p) => `<a class="scheda" href="${p.id}/?da=tutti" data-tipo="${esc(p.tipologia)}" data-ruolo="${esc((p.famiglie_ruolo || []).join("|"))}" data-tema="${esc((p.macro_temi || []).join("|"))}">
<span class="nome">${esc(p.titolo)}</span>
${riquadro(p, base)}
<span class="etichette"><span>${esc(low(p.dettaglio || p.tipologia))}</span><span>${esc(anni(p))}</span></span>
</a>`;
  return `${testa("Tutti i progetti – " + (sito.nome || "Maria Russo"), base)}
<body class="pagina-tutti">
${menu("tutti", base)}
<main class="tutti-i-progetti">
<h1>tutti i progetti</h1>
<div class="barra-filtri">
<div class="filtri">${F.gruppi.map((g) => tendina(g, nomi[g.chiave])).join(barra)}</div>
<span class="conta"><span class="n">${lista.length}</span> progetti</span>
</div>
<div class="griglia">
${lista.map(scheda).join("\n")}
</div>
<p class="nessuno mano" hidden>nessun progetto con questi filtri</p>
</main>
</body>
</html>
`;
}

// ---------- uscita ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const d of ["sito", "caratteri"]) cpSync(join(RADICE, "assets", d), join(OUT, "assets", d), { recursive: true });
if (existsSync(join(RADICE, "media"))) cpSync(join(RADICE, "media"), join(OUT, "media"), { recursive: true });
scrivi("index.html", home());
scrivi("progetti/index.html", tutti());
console.log("Sito generato in _site/");
