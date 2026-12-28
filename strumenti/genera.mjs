// Genera il sito nuovo (carta e scrittura a mano) in _site/ dai file in content/.
// Uso: node strumenti/genera.mjs   (prima, se ci sono foto nuove: python3 strumenti/prepara-foto.py)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { esc, file, tinta } from "../assets/render.mjs";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(RADICE, "_site");
const leggi = (f) => JSON.parse(readFileSync(join(RADICE, "content", f), "utf8"));
const sito = leggi("sito.json");
const progetti = leggi("progetti.json");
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
// (passo 1: per ora solo la base, per provare carta, menu, scia e foto che si sgranano)
function home() {
  const base = "";
  return `${testa(sito.nome || "Maria Russo", base)}
<body>
${menu("home", base)}
<main style="max-width:1320px;margin:0 auto;padding:60px 60px 120px">
<h1 style="font-size:96px;text-align:center">Ciao, sono Maria</h1>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 28px;margin-top:80px">
${progetti.map((p) => `<a href="#" style="text-decoration:none;display:block"><span class="mano" style="display:block;font-size:22px;margin-bottom:6px">${esc(p.titolo)}</span>${riquadro(p, base)}</a>`).join("\n")}
</div>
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
console.log("Sito generato in _site/");
