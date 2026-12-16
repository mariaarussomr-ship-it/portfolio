// Funzioni comuni: usate da strumenti/genera.mjs (per creare le pagine)
// e dal browser (assets/archivio.js) per filtri e scheda sopra la lista.
// Solo funzioni che restituiscono testo HTML, senza dipendenze.

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const slug = (s) =>
  String(s ?? "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// I file caricati con Pages CMS hanno indirizzi come "/media/foto.jpg": il sito
// vive in una sottocartella (…github.io/portfolio/), quindi li rendiamo relativi.
export const file = (u, base = "") => (/^\//.test(u) ? base + String(u).slice(1) : u);

const pieno = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && String(v).trim() !== "");

// --- Filtri -----------------------------------------------------------------

// Prepara le voci dei tre filtri a partire da content/filtri.json.
export function preparaFiltri(F) {
  const temaVersoMacro = {};
  F.macro_temi.forEach((m) => m.temi.forEach((t) => (temaVersoMacro[t] = m.nome)));
  return {
    temaVersoMacro,
    gruppi: [
      { chiave: "tipo", campo: "tipologia", etichetta: "filtro_tipo", voci: F.tipologie },
      { chiave: "ruolo", campo: "famiglie_ruolo", etichetta: "filtro_ruolo", voci: F.famiglie_ruolo },
      { chiave: "tema", campo: "macro_temi", etichetta: "filtro_tema", voci: F.macro_temi.map((m) => m.nome) },
    ],
  };
}

// I macro-temi di un progetto: quelli scritti nel JSON più quelli ricavati dai
// temi dettagliati (così aggiungere un tema da Pages CMS basta).
export function macroTemi(p, temaVersoMacro) {
  const out = [...(p.macro_temi || [])];
  (p.temi || []).forEach((t) => {
    const m = temaVersoMacro[t];
    if (m && !out.includes(m)) out.push(m);
  });
  return out;
}

// Valori di un progetto per un filtro, sempre come lista.
export const valori = (p, campo) => (Array.isArray(p[campo]) ? p[campo] : pieno(p[campo]) ? [p[campo]] : []);

// --- Ordine -----------------------------------------------------------------
// Prima l'anno di data_fine. Dentro lo stesso anno si parte dall'ordine del
// file; solo i progetti con il mese si scambiano di posto tra loro secondo il
// mese, quelli con solo l'anno restano dove sono.
export function ordina(lista, verso = "recenti") {
  const segno = verso === "vecchi" ? 1 : -1;
  const info = lista.map((p, i) => {
    const [a, m] = String(p.data_fine || p.data_inizio || "").split("-");
    return { p, i, anno: Number(a) || 0, mese: m ? Number(m) : null };
  });
  const anni = [...new Set(info.map((x) => x.anno))].sort((a, b) => segno * (a - b));
  const out = [];
  anni.forEach((anno) => {
    const gruppo = info.filter((x) => x.anno === anno).sort((a, b) => a.i - b.i);
    const conMese = gruppo.filter((x) => x.mese !== null).sort((a, b) => segno * (a.mese - b.mese) || a.i - b.i);
    let k = 0;
    gruppo.forEach((x) => out.push(x.mese === null ? x.p : conMese[k++].p));
  });
  return out;
}

// --- Pezzi di pagina --------------------------------------------------------

export const segnaposto = (testo, classe = "") =>
  `<div class="segnaposto ${classe}" role="img" aria-label="${esc(testo)}"><span>${esc(testo)}</span></div>`;

function media(p, T, base) {
  if (pieno(p.video)) return `<video class="media" src="${esc(file(p.video, base))}" controls playsinline preload="metadata"></video>`;
  // Senza video intero: la clip breve parte da sola, muta, in loop (il fotogramma fa da copertina).
  if (pieno(p.clip))
    return `<video class="media" src="${esc(file(p.clip, base))}"${pieno(p.immagine) ? ` poster="${esc(file(p.immagine, base))}"` : ""} autoplay muted loop playsinline aria-label="${esc(p.titolo)}"></video>`;
  if (pieno(p.immagine)) return `<img class="media" src="${esc(file(p.immagine, base))}" alt="${esc(p.titolo)}">`;
  return `<div class="media riserva" style="--tinta:${tinta(p.id)}"></div>`;
}

// Sotto il titolo solo il dettaglio (deciso da Maria); se è vuoto, la tipologia.
const sottotitolo = (p) => (pieno(p.dettaglio) ? p.dettaglio : p.tipologia);

// Colore di riserva per i riquadri senza immagine: sempre uguale per lo stesso progetto.
const TINTE = ["#6b7a8f", "#8a6f5a", "#5f7a63", "#9a8a6a", "#7a5f6e", "#4f6470", "#a07858", "#6e6a5e"];
export const tinta = (id) => TINTE[[...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % TINTE.length];

// Riquadro nella galleria dei lavori: immagine o colore di riserva,
// clip che si anima (se c'è), numero, titolo, data, appunto a mano.
export function card(p, base, T, { grande = false, n = 0 } = {}) {
  const fondo = pieno(p.immagine)
    ? `<img src="${esc(file(p.immagine, base))}" alt="" loading="lazy">`
    : `<span class="riserva" style="--tinta:${tinta(p.id)}"></span>`;
  const clip = pieno(p.clip) ? `<video class="clip" muted loop playsinline preload="none" data-src="${esc(file(p.clip, base))}"></video>` : "";
  return `<a class="card${grande ? " card-grande" : ""}" href="${esc(base)}progetti/${esc(p.id)}/" data-id="${esc(p.id)}">
  <span class="card-media">${fondo}${clip}${n ? `<span class="num">${String(n).padStart(2, "0")}</span>` : ""}${clip ? `<span class="play" aria-hidden="true">▶</span>` : ""}</span>
  <span class="card-riga"><span class="card-titolo">${esc(p.titolo)}</span>${pieno(p.data_testo) ? `<span class="card-data">${esc(p.data_testo)}</span>` : ""}</span>
  <span class="card-meta">${esc(sottotitolo(p))}</span>
  ${pieno(p.appunto) ? `<span class="appunto mano">${esc(p.appunto)}</span>` : ""}
</a>`;
}

// Link all'archivio filtrato.
export const linkFiltro = (base, chiave, valore) => `${base}?${chiave}=${encodeURIComponent(slug(valore))}#lavori`;

// Contenuto della pagina di un progetto (uguale nella pagina vera e nella
// scheda che si apre sopra l'archivio). I campi vuoti non compaiono.
// Ordine di "Tutti i progetti": per tipologia (ordine dei filtri), dentro ogni
// gruppo per data. Serve anche alle frecce della scheda.
export function perTipologia(lista, tipologie, verso = "recenti") {
  const pos = (p) => (tipologie.includes(p.tipologia) ? tipologie.indexOf(p.tipologia) : tipologie.length);
  return ordina(lista, verso).sort((a, b) => pos(a) - pos(b)); // sort stabile: tiene l'ordine per data
}

// Dove sta un lavoro nella lista che si sta guardando: prima, dopo (in giro), numero.
export function giro(lista, id, contesto) {
  const i = lista.findIndex((p) => p.id === id);
  if (i < 0) return null;
  const n = lista.length;
  return { prima: lista[(i - 1 + n) % n], dopo: lista[(i + 1) % n], n: i + 1, totale: n, contesto };
}

const due = (n) => String(n).padStart(2, "0");
const vai = (base, p) => `${esc(base)}progetti/${esc(p.id)}/`;

// Scheda del lavoro (pagina vera e scheda sopra la lista). In alto "Chiudi" e le
// frecce; poi il video grande; a sinistra i dati, a destra titolo e testi; in
// fondo "prossimo lavoro". I link: pochi a sinistra, 5 o più sotto "Cosa ho fatto".
export function scheda(p, base, T, temaVersoMacro, nav = null) {
  const r = [];
  const link = (p.link || []).filter((l) => l && pieno(l.url));
  const tanti = link.length >= 5;
  const frecce =
    nav && nav.totale > 1
      ? `<nav class="scheda-giro" aria-label="${esc(T.altri_lavori)}"><span class="scheda-dove"><span class="scheda-contesto">${esc(nav.contesto)} · </span>${due(nav.n)} / ${due(nav.totale)}</span>
      <a href="${vai(base, nav.prima)}" data-vai="${esc(nav.prima.id)}" aria-label="${esc(T.lavoro_prima(nav.prima.titolo))}">←</a>
      <a href="${vai(base, nav.dopo)}" data-vai="${esc(nav.dopo.id)}" aria-label="${esc(T.lavoro_dopo(nav.dopo.titolo))}">→</a></nav>`
      : "";
  r.push(`<div class="scheda-barra"><a class="chiudi" href="${esc(base)}#lavori" data-chiudi>← ${esc(T.chiudi)}</a>${frecce}</div>`);
  r.push(`<div class="scheda-media">${media(p, T, base)}</div>`);

  const testo = [];
  testo.push(`<h1 id="scheda-titolo">${esc(p.titolo)}</h1>`);
  if (pieno(p.riconoscimenti)) testo.push(`<p class="riconoscimenti mano">${esc(p.riconoscimenti)}</p>`);
  if (pieno(p.abstract)) testo.push(`<p class="abstract">${esc(p.abstract)}</p>`);
  if (pieno(p.cosa_ho_fatto)) testo.push(`<section><h2>${esc(T.cosa_ho_fatto)}</h2><p>${esc(p.cosa_ho_fatto)}</p></section>`);
  if (tanti)
    testo.push(`<section class="link-tanti"><h2>${esc(T.link)} · ${link.length}</h2><ol>${link
      .map((l, i) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener"><span class="n">${due(i + 1)}</span><span class="t">${esc(l.testo || l.url)}</span><span class="f" aria-hidden="true">↗</span></a></li>`)
      .join("")}</ol></section>`);

  const dati = [];
  const dato = (titolo, html) => dati.push(`<div><dt>${esc(titolo)}</dt><dd>${html}</dd></div>`);
  if (pieno(sottotitolo(p))) dato(T.tipologia, esc(sottotitolo(p)));
  if (pieno(p.data_testo)) dato(T.uscita, esc(p.data_testo));
  // Ruoli: solo il testo. Le famiglie di ruolo stanno solo nei filtri (deciso da Maria).
  if (pieno(p.ruoli)) dato(T.ruoli, p.ruoli.map(esc).join(" · "));
  if (pieno(p.temi))
    dato(T.temi, `<ul class="etichette">${p.temi
      .map((t) => {
        const m = temaVersoMacro[t];
        return m
          ? `<li><a href="${esc(linkFiltro(base, "tema", m))}" data-filtro="tema" data-valore="${esc(slug(m))}">${esc(t)}</a></li>`
          : `<li><span>${esc(t)}</span></li>`;
      })
      .join(" ")}</ul>`);
  if (pieno(p.partner)) dato(T.partner, p.partner.map(esc).join(" · "));
  if (link.length && !tanti)
    dato(T.link, `<ul class="link">${link.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.testo || l.url)}</a></li>`).join("")}</ul>`);

  r.push(`<div class="scheda-corpo"><div class="scheda-testo">${testo.join("\n")}</div>${dati.length ? `<dl class="scheda-dati">${dati.join("")}</dl>` : ""}</div>`);

  if (nav && nav.totale > 1) {
    const d = nav.dopo;
    const foto = pieno(d.immagine)
      ? `<img src="${esc(file(d.immagine, base))}" alt="" loading="lazy">`
      : `<span class="riserva" style="--tinta:${tinta(d.id)}"></span>`;
    r.push(`<a class="prossimo" href="${vai(base, d)}" data-vai="${esc(d.id)}"><span class="prossimo-et">${esc(T.prossimo_lavoro)}</span><span class="prossimo-titolo">${esc(d.titolo)}</span><span class="prossimo-foto">${foto}</span><span class="prossimo-freccia" aria-hidden="true">→</span></a>`);
  }
  return r.join("\n");
}
