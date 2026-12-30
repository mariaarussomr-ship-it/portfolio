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
  const voci = [["home", "home", `${base}`], ["tutti", "tutti i progetti", `${base}progetti/`], ["chi", "chi sono", `${base}chi-sono/`]];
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
// contatti: in fondo alla home, e più piccoli in alto in chi sono
const contatti = (classe) => `<section${classe === "contatti" ? ' id="contatti"' : ""} class="${classe}">
<p class="domanda">non sai come <span class="parola" data-parole="scrivere|produrre">scrivere</span> la tua prossima storia?</p>
${EMAIL ? `<p class="scrivimi">scrivimi! <button type="button" class="copia" data-copia="${esc(EMAIL)}">${esc(EMAIL)}</button><span class="copiata" role="status" aria-live="polite"></span></p>` : ""}
</section>`;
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
${contatti("contatti")}
</body>
</html>
`;
}

// titolo dentro l'immagine: se c'è " – " la seconda parte va sotto, più piccola (es. Piazza Fontana)
// "titolo_a_capo" (righe scelte da Maria) e "sottotitolo" in progetti.json
const titoloSuImmagine = (p) => {
  const [a, ...b] = String(p.titolo).split(" – ");
  const sopra = (p.titolo_a_capo || []).length ? p.titolo_a_capo.map(esc).join("<br>") : esc(a);
  const sotto = p.sottotitolo || b.join(" – ");
  return sotto ? `${sopra}<small>${esc(sotto)}</small>` : sopra;
};
// TUTTI I PROGETTI: titolo a mano centrato, filtri tipologia / ruolo / tema a tendina, griglia 16:9
function tutti() {
  const base = "../";
  const lista = perTipologia(progetti, TIPI);
  const barra = `<span class="barra" aria-hidden="true">/</span>`;
  const tendina = (g, nome) => `<div class="filtro" data-gruppo="${g.chiave}">
<button type="button" class="apri" aria-expanded="false">${nome}<span class="scelta"></span> <span class="freccia" aria-hidden="true">⌄</span></button>
<button type="button" class="togli" hidden aria-label="togli il filtro ${nome}">✕</button>
<ul class="voci" hidden>${g.voci.map((v) => `<li><button type="button" data-voce="${esc(v)}">${esc(low(v))}</button></li>`).join("")}</ul>
</div>`;
  const nomi = { tipo: "tipologia", ruolo: "ruolo", tema: "tema" };
  const scheda = (p) => `<a class="scheda" href="${p.id}/?da=tutti" data-tipo="${esc(p.tipologia)}" data-ruolo="${esc((p.famiglie_ruolo || []).join("|"))}" data-tema="${esc((p.macro_temi || []).join("|"))}">
<span class="spazio">${riquadro(p, base, soloCopertina(p) ? " data-quadrato" : "")}${soloCopertina(p) ? `<span class="nome-nascosto">${esc(p.titolo)}</span>` : `<span class="nome">${titoloSuImmagine(p)}</span>`}</span>
<span class="etichette"><span>${esc(low(p.dettaglio || p.tipologia))}</span><span>${esc(anni(p))}</span></span>
</a>`;
  return `${testa("Tutti i progetti – " + (sito.nome || "Maria Russo"), base)}
<body class="pagina-tutti">
${menu("tutti", base)}
<main class="tutti-i-progetti">
<h1>tutti i progetti</h1>
<div class="barra-filtri">
<div class="filtri">${F.gruppi.map((g) => tendina(g, nomi[g.chiave])).join(barra)}</div>
<button type="button" class="togli-tutti" hidden>togli i filtri</button>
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

// Link dei video: li scrive Maria nella colonna "link del video" di materiali/elenco.md
const VIDEO = {};
{
  const md = existsSync(join(RADICE, "materiali", "elenco.md")) ? readFileSync(join(RADICE, "materiali", "elenco.md"), "utf8") : "";
  let dentro = false, col = -1;
  for (const r of md.split("\n")) {
    if (r.startsWith("## ")) { dentro = r.trim() === "## Progetti"; col = -1; continue; }
    if (!dentro || !r.startsWith("|")) continue;
    const c = r.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (col < 0) { col = c.indexOf("link del video"); continue; }
    const t = c[0], u = (c[col] || "").match(/https?:\/\/\S+/);
    const id = (r.match(/materiali\/progetti\/([\w-]+)/) || [])[1];
    if (u) { const p = progetti.find((x) => x.id === id || x.titolo === t); if (p) VIDEO[p.id] = u[0]; }
  }
}
// podcast senza video, solo con la copertina: riquadro quadrato, nella pagina e in "tutti i progetti"
const soloCopertina = (p) => p.tipologia === "Podcast" && !(VIDEO[p.id] || p.video) && fotoDi(p).length > 0;
const youtube = (u) => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
const vimeo = (u) => (String(u).match(/vimeo\.com\/(?:video\/)?(\d+)/) || [])[1];
function lettore(p, base) {
  const u = VIDEO[p.id] || p.video;
  const y = u && youtube(u), v = u && vimeo(u);
  const src = y ? `https://www.youtube-nocookie.com/embed/${y}?autoplay=1&mute=1&loop=1&playlist=${y}&controls=0&rel=0&playsinline=1&modestbranding=1`
    : v ? `https://player.vimeo.com/video/${v}?autoplay=1&muted=1&loop=1&background=1` : "";
  if (src) return `<span class="riquadro video"><iframe data-src="${src}" title="${esc(p.titolo)}" allow="autoplay; fullscreen; picture-in-picture" loading="lazy"></iframe></span>`;
  const foto = fotoDi(p);
  // podcast senza video, solo con la copertina: riquadro quadrato (deciso da Maria il 28/12/2026)
  const q = p.tipologia === "Podcast" && foto.length ? " data-quadrato" : "";
  if (foto.length < 2) return riquadro(p, base, q);
  // senza video ma con più foto (campagne, eventi): foto grande e sotto le altre, si cliccano
  return `<div class="galleria"${q}>${riquadro(p, base, ' data-grande' + q)}<div class="miniature">${foto.map((f, i) => `<button type="button" data-foto="${file(f.src, base)}"${i === 0 ? ' aria-pressed="true"' : ""}><img src="${file(f.src, base)}" alt="" loading="lazy"></button>`).join("")}</div></div>`;
}

// PAGINA DEL PROGETTO: a tutto schermo. Titolo a mano, testi a sinistra, video a destra,
// in alto a destra le 4 categorie (quella del progetto in nero; nascoste se si arriva dalla selezione).
// Scorrendo arriva il progetto dopo (sito.js), fino alla fine.
// cliccando una categoria si apre il primo progetto di quella categoria (come da "tutti i progetti")
const PRIMO = Object.fromEntries(TIPI.map((t) => [t, (perTipologia(progetti, TIPI).find((x) => x.tipologia === t) || {}).id]));
// le categorie stanno UNA volta sola, nella fascia in alto ferma (deciso da Maria il 28/12/2026)
const categorie = (p, base) => {
  const barra = `<span class="barra" aria-hidden="true">/</span>`;
  return `<nav class="categorie" aria-label="Categorie">${TIPI.map((t) => `<a href="${base}progetti/${PRIMO[t] || ""}${PRIMO[t] ? "/?da=tutti" : ""}"${t === p.tipologia ? ' aria-current="true"' : ""}>${esc(low(t))}</a>`).join(barra)}</nav>`;
};
function schermo(p, base) {
  const voce = (et, v) => (v ? `<div class="voce"><span class="et">${et}</span>${v}</div>` : "");
  const barra = `<span class="barra" aria-hidden="true">/</span>`;
  return `<section class="schermo" data-id="${p.id}" data-titolo="${esc(p.titolo)}">
<header class="testata">
<h1>${esc(p.titolo)}</h1>

</header>
<div class="corpo">
<div class="testi">
${voce("tipologia", esc(low(p.dettaglio || p.tipologia)))}
${voce("uscita", esc(low(p.data_testo)))}
${voce("partner", (p.partner || []).map(esc).join(" · "))}
${voce("ruoli", (p.ruoli || []).map((r) => esc(low(r))).join(", "))}
${voce("temi", (p.temi || []).map((r) => esc(low(r))).join(" · "))}
${p.abstract ? `<p class="abstract">${esc(p.abstract)}</p>` : ""}
${p.cosa_ho_fatto ? `<div class="voce cosa"><span class="et">cosa ho fatto</span>${esc(p.cosa_ho_fatto)}</div>` : ""}
${(p.link || []).length ? `<div class="voce"><span class="et">link</span><span class="link">${p.link.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(low(l.testo))}</a>`).join("")}</span></div>` : ""}
</div>
<div class="vista">
${lettore(p, base)}
${p.riconoscimenti ? `<p class="appunto">${esc(low(p.riconoscimenti))}</p>` : ""}
</div>
</div>
</section>`;
}
function paginaProgetto(p) {
  const base = "../../";
  const ordine = { selezione: progetti.filter((x) => x.selezione).map((x) => x.id), tipo: perTipologia(progetti, TIPI).filter((x) => x.tipologia === p.tipologia).map((x) => x.id) };
  return `${testa(p.titolo + " – " + (sito.nome || "Maria Russo"), base, p.abstract || "")}
<script>if(/[?&]da=selezione/.test(location.search))document.documentElement.classList.add("da-selezione")</script>
<body class="pagina-progetto">
<header class="cima">
${menu("", base)}
${categorie(p, base)}
</header>
<main class="fila" data-ordine='${JSON.stringify(ordine).replace(/'/g, "&#39;")}'>
${schermo(p, base)}
</main>
</body>
</html>
`;
}

// CHI SONO: a sinistra la polaroid con "ri-guarda il video", a destra "Ciao, sono Maria!" e la bio;
// sotto "cosa ho fatto finora": linea al centro, tappe alternate con la foto dall'altra parte;
// le tappe senza foto hanno solo il testo, al centro. Foto e documenti si cliccano e si ingrandiscono.
const nomeCartella = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function materialiTappa(v) {
  const pre = `linea-del-tempo/${v.inizio}-`, nome = nomeCartella(v.ruolo);
  const k = Object.keys(FOTO.chi_sono || {}).find((k) => k.startsWith(pre) && nome.startsWith(k.slice(pre.length)));
  return k ? FOTO.chi_sono[k] : [];
}
function chiSono() {
  const base = "../";
  const mia = (Object.entries(FOTO.chi_sono || {}).find(([k]) => k.startsWith("la-mia-foto")) || [])[1] || [];
  const polaroid = mia.find((f) => !f.pdf);
  const voci = chi.percorso.map((v, i) => ({ ...v, i })).sort((a, b) => Number(b.inizio.replace("-", "")) - Number(a.inizio.replace("-", "")) || a.i - b.i);
  const sotto = (v) => (v.sottovoci || []).length
    ? `<span class="nota">${v.titolo_sottovoci ? esc(v.titolo_sottovoci) + ": " : ""}${v.sottovoci.map((x) => esc([x.ruolo, x.dove].filter(Boolean).join(" – ")) + (x.periodo ? ` (${esc(x.periodo)})` : "")).join(" · ")}</span>`
    : "";
  const testo = (v) => `<div class="tappa-testo">
<span class="data">${esc(v.periodo)}</span>
<span class="ruolo">${esc(v.ruolo)}</span>
${v.dove ? `<span>${esc(v.dove)}</span>` : ""}
${v.nota ? `<span class="nota">${esc(v.nota)}</span>` : ""}
${sotto(v)}
</div>`;
  const vista = (m) => {
    const img = m.filter((f) => !f.pdf), pdf = m.filter((f) => f.pdf);
    const prima = img[0];
    const grande = prima
      ? `<button type="button" class="ingrandisci" data-foto='${esc(JSON.stringify(img.map((f) => file(f.src, base))))}' aria-label="ingrandisci"><span class="riquadro libero"><img class="foto" src="${file(prima.src, base)}" alt="" loading="lazy"><span class="velo"></span></span>${img.length > 1 ? `<span class="quante">+${img.length - 1}</span>` : ""}</button>`
      : "";
    const doc = pdf.map((f) => `<a class="documento" href="${file(f.src, base)}" target="_blank" rel="noopener">${esc(f.src.split("/").pop().replace(/\.pdf$/i, "").replace(/-/g, " "))}</a>`).join("");
    return `<div class="tappa-vista">${grande}${doc}</div>`;
  };
  let n = 0;
  const tappe = voci.map((v) => {
    const m = materialiTappa(v);
    if (!m.length) return `<li class="tappa sola">${testo(v)}</li>`;
    const lato = n++ % 2 === 0 ? "sx" : "dx";
    return `<li class="tappa ${lato}">${lato === "sx" ? testo(v) + '<span class="punto"></span>' + vista(m) : vista(m) + '<span class="punto"></span>' + testo(v)}</li>`;
  }).join("\n");
  return `${testa("Chi sono – " + (sito.nome || "Maria Russo"), base, chi.bio || "")}
<body class="pagina-chi">
${menu("chi", base)}
<main class="chi-sono">
<section class="presentazione">
<div class="lato-foto">
<div class="polaroid">${polaroid ? `<span class="riquadro libero"><img class="foto" src="${file(polaroid.src, base)}" alt="Maria Russo"><span class="velo"></span></span>` : `<span class="vuota mano">la mia foto</span>`}</div>
<button type="button" class="riguarda mano"${sito.video ? ` data-video="${esc(sito.video.startsWith("http") ? sito.video : file(sito.video, base))}"` : ""}>ri-guarda il video</button>
</div>
<div>
<h1>Ciao, sono Maria!</h1>
<p class="bio">${esc(chi.bio)}</p>
${contatti("contatti-piccoli")}
</div>
</section>
<section class="percorso">
<h2>cosa ho fatto finora</h2>
<ol class="linea">
${tappe}
</ol>
</section>
</main>
<dialog class="lente" aria-label="foto ingrandita">
<button type="button" class="chiudi mano" aria-label="chiudi">chiudi</button>
<button type="button" class="prima mano" aria-label="foto prima">←</button>
<div class="dentro"></div>
<button type="button" class="dopo mano" aria-label="foto dopo">→</button>
</dialog>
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
progetti.forEach((p) => scrivi(`progetti/${p.id}/index.html`, paginaProgetto(p)));
scrivi("chi-sono/index.html", chiSono());
console.log("Sito generato in _site/");
