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
// Anni del lavoro per l'etichetta: "2026", oppure "2025–2026" se dura più anni.
export const anni = (p) => {
  const a = String(p.data_inizio || "").slice(0, 4), b = String(p.data_fine || "").slice(0, 4);
  return a && b && a !== b ? `${a}–${b}` : b || a;
};

// Riquadro di "Tutti i progetti" (griglia unica, deciso da Maria il 20/12/2026):
// titolo sopra l'immagine, sotto le etichette tipologia (a sinistra) e anno (a destra).
export function cardGriglia(p, base) {
  const fondo = pieno(p.immagine)
    ? `<img src="${esc(file(p.immagine, base))}" alt="" loading="lazy">`
    : `<span class="riserva" style="--tinta:${tinta(p.id)}"></span>`;
  const clip = pieno(p.clip) ? `<video class="clip" muted loop playsinline preload="none" data-src="${esc(file(p.clip, base))}"></video>` : "";
  return `<a class="card card-griglia" href="${esc(base)}progetti/${esc(p.id)}/" data-id="${esc(p.id)}">
  <span class="card-titolo">${esc(p.titolo)}</span>
  <span class="card-media">${fondo}${clip}${clip ? `<span class="play" aria-hidden="true">▶</span>` : ""}</span>
  <span class="card-etichette"><span class="card-etichetta" data-tipologia="${esc(slug(p.tipologia || ""))}">${esc(sottotitolo(p))}</span>${anni(p) ? `<span class="card-etichetta">${esc(anni(p))}</span>` : ""}</span>
  ${pieno(p.appunto) ? `<span class="appunto mano">${esc(p.appunto)}</span>` : ""}
</a>`;
}

export function card(p, base, T, { grande = false, n = 0 } = {}) {
  const fondo = pieno(p.immagine)
    ? `<img src="${esc(file(p.immagine, base))}" alt="" loading="lazy">`
    : `<span class="riserva" style="--tinta:${tinta(p.id)}"></span>`;
  const clip = pieno(p.clip) ? `<video class="clip" muted loop playsinline preload="none" data-src="${esc(file(p.clip, base))}"></video>` : "";
  return `<a class="card${grande ? " card-grande" : ""}" href="${esc(base)}progetti/${esc(p.id)}/" data-id="${esc(p.id)}">
  <span class="card-media">${fondo}${clip}${clip ? `<span class="play" aria-hidden="true">▶</span>` : ""}</span>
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

// La lista da cui si arriva a un lavoro (per le miniature della scheda):
// tutta la lista, il lavoro prima e quello dopo (in giro), e il suo nome.
export function giro(lista, id, contesto) {
  const i = lista.findIndex((p) => p.id === id);
  if (i < 0) return null;
  const n = lista.length;
  return { lista, prima: lista[(i - 1 + n) % n], dopo: lista[(i + 1) % n], n: i + 1, totale: n, contesto };
}

const vai = (base, p) => `${esc(base)}progetti/${esc(p.id)}/`;
const foto = (q, base) =>
  pieno(q.immagine) ? `<img src="${esc(file(q.immagine, base))}" alt="" loading="lazy">` : `<span class="riserva" style="--tinta:${tinta(q.id)}"></span>`;

// Scheda del lavoro (pagina vera e scheda sopra la lista), come nello storyboard
// di Maria. Computer: in alto a sinistra "Chiudi", in basso a sinistra le
// miniature degli altri lavori della lista da cui si arriva (ferme in fondo allo
// schermo mentre si scende); a destra il video grande, il
// titolo e sotto due riquadri: tipologia | partner · data e, sotto, i ruoli; poi
// abstract, cosa ho fatto, temi, link. Telefono: una colonna, miniature in fondo.
export function scheda(p, base, T, temaVersoMacro, nav = null) {
  const link = (p.link || []).filter((l) => l && pieno(l.url));

  // Striscia in fondo: gli altri lavori della lista da cui si arriva (sul
  // computer resta ferma in fondo allo schermo; sul telefono è in fondo alla scheda).
  const altri =
    nav && nav.totale > 1
      ? `<nav class="scheda-altri" aria-label="${esc(T.altri_lavori)}">
    <p class="scheda-contesto">${esc(nav.contesto)}</p>
    <ul class="miniature" data-prima="${esc(nav.prima.id)}" data-dopo="${esc(nav.dopo.id)}">${nav.lista
      .filter((q) => q.id !== p.id) // solo gli altri, non quello aperto (Maria)
      .map((q) => `<li><a class="miniatura" href="${vai(base, q)}" data-vai="${esc(q.id)}" title="${esc(q.titolo)}"><span class="miniatura-foto">${foto(q, base)}</span><span class="miniatura-titolo">${esc(q.titolo)}</span></a></li>`)
      .join("")}</ul>
  </nav>`
      : "";

  // Colonna di sinistra (opzione 4 scelta da Maria il 20/12): Chiudi, poi
  // tipologia, uscita, partner, ruoli, temi e link.
  const voce = (et, v, cl = "") => `<div class="scheda-voce${cl}"><h2>${esc(et)}</h2>${v}</div>`;
  const d = [];
  if (pieno(sottotitolo(p))) d.push(`<p class="scheda-tipo" data-tipologia="${esc(slug(p.tipologia || ""))}"><span class="nascosto">${esc(T.tipologia)}: </span>${esc(sottotitolo(p))}</p>`);
  if (pieno(p.data_testo)) d.push(voce(T.uscita, `<p>${esc(p.data_testo)}</p>`));
  if (pieno(p.partner)) d.push(voce(T.partner, `<p>${p.partner.filter(pieno).map(esc).join(" · ")}</p>`));
  // Ruoli: solo il testo. Le famiglie di ruolo stanno solo nei filtri (deciso da Maria).
  if (pieno(p.ruoli)) d.push(voce(T.ruoli, `<p>${p.ruoli.map(esc).join(", ")}</p>`));
  if (pieno(p.temi))
    d.push(voce(T.temi, `<ul class="etichette">${p.temi
      .map((t) => {
        const m = temaVersoMacro[t];
        return m
          ? `<li><a href="${esc(linkFiltro(base, "tema", m))}" data-filtro="tema" data-valore="${esc(slug(m))}">${esc(t)}</a></li>`
          : `<li><span>${esc(t)}</span></li>`;
      })
      .join(" ")}</ul>`));
  if (link.length > 1)
    d.push(voce(`${T.link} · ${link.length}`, `<ol class="scheda-link">${link.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.testo || l.url)}</a></li>`).join("")}</ol>`));
  else if (link.length)
    d.push(voce(T.link, `<ul class="link"><li><a href="${esc(link[0].url)}" target="_blank" rel="noopener">${esc(link[0].testo || link[0].url)}</a></li></ul>`));
  const lato = `<div class="scheda-lato"><div class="scheda-barra"><a class="chiudi" href="${esc(base)}#lavori" data-chiudi>← ${esc(T.chiudi)}</a></div>${d.length ? `<div class="scheda-dati">${d.join("\n")}</div>` : ""}</div>`;

  const r = [];
  r.push(`<div class="scheda-media">${media(p, T, base)}</div>`);
  r.push(`<h1 id="scheda-titolo">${esc(p.titolo)}</h1>`);
  if (pieno(p.riconoscimenti)) r.push(`<p class="riconoscimenti mano">${esc(p.riconoscimenti)}</p>`);
  if (pieno(p.abstract)) r.push(`<section class="scheda-testo"><h2>${esc(T.il_progetto)}</h2><p class="abstract">${esc(p.abstract)}</p></section>`);
  if (pieno(p.cosa_ho_fatto)) r.push(`<section class="scheda-testo"><h2>${esc(T.cosa_ho_fatto)}</h2><p>${esc(p.cosa_ho_fatto)}</p></section>`);

  return `${lato}\n<div class="scheda-principale">\n${r.join("\n")}\n</div>\n${altri}`;
}
