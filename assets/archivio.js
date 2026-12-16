// Filtri dell'archivio, ordine, scheda del progetto sopra la lista, video di apertura.
import { TESTI } from "./testi.mjs";
import { slug, card, scheda, preparaFiltri, valori, perTipologia, giro } from "./render.mjs";

const DATI = JSON.parse(document.getElementById("dati").textContent);
const T = TESTI[DATI.lingua] || TESTI.it;
const F = preparaFiltri(DATI.filtri);
const PROGETTI = DATI.progetti;
const PER_ID = Object.fromEntries(PROGETTI.map((p) => [p.id, p]));
const BASE = new URL("./", location.href).href; // indirizzo della pagina principale
const TITOLO = document.title;
// Cambia l'indirizzo senza ricaricare; se il browser non lo permette (es. una
// pagina di anteprima chiusa in una cornice) il sito funziona lo stesso.
const storia = (metodo, ...a) => {
  try {
    history[metodo](...a);
  } catch {}
};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---- Stato: preferiti o tutti, filtri, ordine (sempre allineato all'indirizzo) -
// All'inizio si vedono i preferiti (selezione = true). Con "tutti" si vedono
// tutti i progetti, con filtri e ordine: scegliere un filtro passa a "tutti".
const scelte = Object.fromEntries(F.gruppi.map((g) => [g.chiave, new Set()]));
const PREFERITI = PROGETTI.filter((p) => p.selezione);
let verso = "recenti";
let tutti = false;
const TIPOLOGIE = F.gruppi.find((g) => g.chiave === "tipo").voci;
const nAttivi = () => F.gruppi.reduce((n, g) => n + scelte[g.chiave].size, 0);

function leggiIndirizzo() {
  const q = new URLSearchParams(location.search);
  F.gruppi.forEach((g) => {
    const valide = new Set(g.voci.map(slug));
    scelte[g.chiave] = new Set((q.get(g.chiave) || "").split(",").map((s) => s.trim()).filter((s) => valide.has(s)));
  });
  verso = q.get("ordine") === "vecchi" ? "vecchi" : "recenti";
  tutti = q.has("tutti") || nAttivi() > 0 || verso === "vecchi" || !PREFERITI.length;
}

function scriviIndirizzo() {
  const q = new URLSearchParams();
  if (tutti) {
    F.gruppi.forEach((g) => scelte[g.chiave].size && q.set(g.chiave, [...scelte[g.chiave]].join(",")));
    if (verso === "vecchi") q.set("ordine", "vecchi");
    if (![...q.keys()].length) q.set("tutti", "");
  }
  const s = q.toString().replace(/%2C/g, ",").replace(/=(&|$)/g, "$1");
  storia("replaceState", history.state, "", BASE + (s ? "?" + s : "") + location.hash);
}

// Un progetto passa se, per ogni filtro con scelte (escluso `salta`), ha almeno
// una delle voci scelte: OR dentro lo stesso filtro, AND tra filtri diversi.
const passa = (p, salta) =>
  F.gruppi.every((g) => g.chiave === salta || !scelte[g.chiave].size || valori(p, g.campo).some((v) => scelte[g.chiave].has(slug(v))));

// Lista che si sta guardando (serve alle frecce della scheda aperta).
let inVista = { lista: PREFERITI, contesto: T.titolo_preferiti };

function aggiorna() {
  // "Tutti i progetti": una fila per tipologia (ordine di content/filtri.json)
  // che scorre di lato; dentro ogni fila vale l'ordine scelto. Le file vuote spariscono.
  const lista = tutti ? perTipologia(PROGETTI.filter((p) => passa(p)), TIPOLOGIE, verso) : PREFERITI;
  inVista = { lista, contesto: tutti ? T.titolo_tutti : T.titolo_preferiti };
  if (tutti) {
    const file = [];
    lista.forEach((p, i) => {
      if (p.tipologia !== lista[i - 1]?.tipologia) file.push({ nome: p.tipologia, card: [] });
      file.at(-1).card.push(card(p, BASE, T, { n: i + 1 }));
    });
    $("#griglia").innerHTML = file
      .map((f) => `<section class="fila-tipo"><div class="fila-testa"><h3 class="gruppo">${f.nome} <span class="gruppo-n">${f.card.length}</span></h3><span class="frecce"><button type="button" data-scorri="-1" aria-label="${T.indietro}">←</button><button type="button" data-scorri="1" aria-label="${T.avanti}">→</button></span></div><div class="fila-lavori">${f.card.join("\n")}</div></section>`)
      .join("\n");
    requestAnimationFrame(() => $$(".fila-lavori").forEach(frecceFila));
  } else {
    $("#griglia").innerHTML = lista.map((p, i) => card(p, BASE, T, { n: i + 1 })).join("\n") +
      `<button type="button" class="card-fine" data-tutti>${T.vedi_tutti()} <span aria-hidden="true">→</span></button>`;
  }
  $("#titolo-lavori").textContent = tutti ? T.titolo_tutti : T.titolo_preferiti;
  $("#lavori").classList.toggle("solo-preferiti", !tutti);
  const insieme = $("#tasto-insieme");
  insieme.textContent = tutti ? T.vedi_preferiti(PREFERITI.length) : T.vedi_tutti(PROGETTI.length);
  insieme.setAttribute("aria-pressed", tutti);
  insieme.hidden = !PREFERITI.length;
  requestAnimationFrame(() => misura());
  $("#vuoto").hidden = lista.length > 0;
  $("#conteggio").textContent = tutti ? T.n_progetti(lista.length) : T.n_preferiti(lista.length);
  $$(".mostra").forEach((b) => (b.textContent = T.mostra(tutti ? lista.length : PROGETTI.filter((p) => passa(p)).length)));
  $("#ordina").value = verso;

  const chips = [];
  F.gruppi.forEach((g) => {
    $$(`input[name="${g.chiave}"]`).forEach((input) => {
      const voce = g.voci.find((v) => slug(v) === input.value);
      const n = PROGETTI.filter((p) => passa(p, g.chiave) && valori(p, g.campo).includes(voce)).length;
      input.checked = scelte[g.chiave].has(input.value);
      input.disabled = n === 0 && !input.checked;
      input.closest("label").classList.toggle("vuota", n === 0 && !input.checked);
      input.closest("label").querySelector(".conto").textContent = n;
      if (input.checked) chips.push(`<button type="button" class="scelta" data-chiave="${g.chiave}" data-valore="${input.value}" aria-label="${T.togli(voce)}"><span>${voce}</span> ×</button>`);
    });
    $(`details[data-chiave="${g.chiave}"]`).classList.toggle("attivo", scelte[g.chiave].size > 0);
  });
  $("#scelte").innerHTML = chips.join("");
  $("#n-filtri").textContent = nAttivi();
  $$(".barra [data-azzera]").forEach((b) => (b.hidden = !nAttivi()));
  osservaClip();
  mostraTasto();
}

function azzera() {
  F.gruppi.forEach((g) => scelte[g.chiave].clear());
  scriviIndirizzo();
  aggiorna();
}

$("#filtri").addEventListener("change", (e) => {
  const i = e.target;
  if (!i.name || !scelte[i.name]) return;
  i.checked ? scelte[i.name].add(i.value) : scelte[i.name].delete(i.value);
  if (i.checked) tutti = true;
  scriviIndirizzo();
  aggiorna();
});
$("#scelte").addEventListener("click", (e) => {
  const b = e.target.closest(".scelta");
  if (!b) return;
  scelte[b.dataset.chiave].delete(b.dataset.valore);
  scriviIndirizzo();
  aggiorna();
});
$("#ordina").addEventListener("change", (e) => {
  verso = e.target.value;
  scriviIndirizzo();
  aggiorna();
});
$$("[data-azzera]").forEach((b) => b.addEventListener("click", azzera));
// Preferiti ⇄ tutti. Tornando ai preferiti i filtri si azzerano.
function cambiaInsieme() {
  tutti = !tutti;
  if (!tutti) F.gruppi.forEach((g) => scelte[g.chiave].clear());
  scriviIndirizzo();
  aggiorna();
  const s = $("#lavori");
  if (s.getBoundingClientRect().top < 0) s.scrollIntoView();
}
$("#tasto-insieme").addEventListener("click", cambiaInsieme);
// L'ultimo riquadro della fila dei preferiti: "Guarda tutti i progetti".
$("#griglia").addEventListener("click", (e) => {
  if (e.target.closest("[data-tutti]")) cambiaInsieme();
});

// Sul computer i filtri sono tre menu piccoli: se ne apre uno alla volta.
// Nel pannello del telefono sono tutti aperti.
const largo = matchMedia("(min-width: 960px)");
const menuFiltri = $$("#filtri details");
const sistemaMenu = () => menuFiltri.forEach((d) => (d.open = !largo.matches));
largo.addEventListener("change", sistemaMenu);
sistemaMenu();
menuFiltri.forEach((d) =>
  d.addEventListener("toggle", () => {
    if (largo.matches && d.open) menuFiltri.forEach((o) => o !== d && (o.open = false));
  })
);
document.addEventListener("click", (e) => {
  if (largo.matches && !e.target.closest("#filtri")) menuFiltri.forEach((d) => (d.open = false));
});

// ---- File per tipologia: frecce per scorrere di lato (spente agli estremi) ----
function frecceFila(f) {
  const [indietro, avanti] = $$("[data-scorri]", f.parentElement);
  const fine = f.scrollWidth - f.clientWidth;
  indietro.disabled = f.scrollLeft <= 2;
  avanti.disabled = f.scrollLeft >= fine - 2;
  f.parentElement.classList.toggle("corta", fine <= 2);
}
$("#griglia").addEventListener("click", (e) => {
  const b = e.target.closest("[data-scorri]");
  if (!b) return;
  const f = $(".fila-lavori", b.closest(".fila-tipo"));
  f.scrollBy({ left: Number(b.dataset.scorri) * f.clientWidth * 0.8, behavior: fermo.matches ? "auto" : "smooth" });
});
$("#griglia").addEventListener("scroll", (e) => e.target.classList?.contains("fila-lavori") && frecceFila(e.target), true);
addEventListener("resize", () => $$(".fila-lavori").forEach(frecceFila));

// ---- Clip nei riquadri ---------------------------------------------------------
// Sul computer la clip parte passando col cursore; sul telefono si anima il
// riquadro al centro dello schermo. Con "riduci movimento" restano ferme.
const fermo = matchMedia("(prefers-reduced-motion: reduce)");
const cursore = matchMedia("(hover: hover) and (pointer: fine)");
function anima(c, si) {
  const v = c && c.querySelector("video.clip");
  if (!v) return;
  if (si && !fermo.matches) {
    if (!v.getAttribute("src")) v.src = v.dataset.src;
    v.play().catch(() => {});
    c.classList.add("in-moto");
  } else {
    v.pause();
    c.classList.remove("in-moto");
  }
}
$("#griglia").addEventListener("pointerover", (e) => cursore.matches && anima(e.target.closest(".card"), true));
$("#griglia").addEventListener("pointerout", (e) => {
  const c = e.target.closest(".card");
  if (cursore.matches && c && !c.contains(e.relatedTarget)) anima(c, false);
});
const centro = "IntersectionObserver" in window
  ? new IntersectionObserver((voci) => voci.forEach((v) => !cursore.matches && anima(v.target, v.isIntersecting)), { rootMargin: "-40% 0px -40% 0px" })
  : null;
function osservaClip() {
  if (!centro) return;
  centro.disconnect();
  $$("#griglia .card").forEach((c) => c.querySelector("video.clip") && centro.observe(c));
}

// ---- Pannello dei filtri sul telefono --------------------------------------
const pannello = $("#pannello-filtri");
const tasto = $("#tasto-filtra");
// Il tasto fisso "Filtra" compare solo in "Tutti i progetti" (nei preferiti i filtri non servono)
// e solo quando l'archivio è sullo schermo.
let lavoriVisti = !("IntersectionObserver" in window);
const mostraTasto = () => (tasto.hidden = !(tutti && lavoriVisti));
mostraTasto();
const apriPannello = (si) => {
  pannello.classList.toggle("aperto", si);
  document.body.classList.toggle("blocca", si);
  tasto.setAttribute("aria-expanded", si);
  if (si) pannello.querySelector("input:not(:disabled)")?.focus();
  else tasto.focus();
};
tasto.addEventListener("click", () => apriPannello(true));
// Il tasto fisso compare solo quando l'archivio è sullo schermo.
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([v]) => {
    lavoriVisti = v.isIntersecting;
    mostraTasto();
  }, { rootMargin: "0px 0px -25% 0px" }).observe($("#lavori"));
}
$$("[data-chiudi-pannello]").forEach((b) => b.addEventListener("click", () => apriPannello(false)));

// ---- Scheda del progetto sopra la lista -------------------------------------
const sovrapposta = $("#sovrapposta");
let ultimoFocus = null;
let aperto = ""; // id del progetto nella scheda aperta

// Effetto zoom: il riquadro cliccato si ingrandisce fino a diventare l'immagine
// della scheda (e al contrario quando si chiude). Senza supporto o con
// "riduci movimento" la scheda compare e basta.
function zoom(id, cambia) {
  if (!document.startViewTransition || fermo.matches) return cambia();
  const nome = (el) => el && (el.style.viewTransitionName = "zoom");
  const togli = () => $$("[style*='view-transition-name']").forEach((el) => (el.style.viewTransitionName = ""));
  const riquadro = () => $(`#griglia .card[data-id="${CSS.escape(id)}"] .card-media`);
  const grande = () => $("#scheda-contenuto .media");
  const aperta = !sovrapposta.hidden;
  nome(aperta ? grande() : riquadro());
  document.documentElement.classList.add("zooma");
  const t = document.startViewTransition(() => {
    togli();
    cambia();
    nome(aperta ? riquadro() : grande());
  });
  t.finished.finally(() => {
    togli();
    document.documentElement.classList.remove("zooma");
  });
}

// Frecce della scheda: la lista che si sta guardando; se il lavoro non c'è
// (es. aperto da un indirizzo), l'ordine di "Tutti i progetti".
const navDi = (id) => giro(inVista.lista, id, inVista.contesto) || giro(perTipologia(PROGETTI, TIPOLOGIE), id, T.titolo_tutti);

// voce: "nuova" (apre dalla lista), "sostituisci" (frecce: indietro chiude comunque), false (indietro/avanti del browser)
function apriScheda(id, voce) {
  const p = PER_ID[id];
  if (!p) return;
  aperto = id;
  const mostra = () => {
    $("#scheda-contenuto").innerHTML = scheda(p, BASE, T, F.temaVersoMacro, navDi(id));
    if (fermo.matches) $$("#scheda-contenuto video[autoplay]").forEach((v) => v.pause());
    if (sovrapposta.hidden) ultimoFocus = document.activeElement;
    sovrapposta.hidden = false;
    sovrapposta.scrollTop = 0;
    document.body.classList.add("blocca");
    $(".sovrapposta-pannello").focus({ preventScroll: true });
  };
  sovrapposta.hidden ? zoom(id, mostra) : mostra();
  document.title = `${p.titolo} – ${TITOLO.split(" – ")[0]}`;
  if (voce) storia(voce === "nuova" ? "pushState" : "replaceState", { scheda: id }, "", `${BASE}progetti/${id}/`);
}

function nascondiScheda() {
  if (sovrapposta.hidden) return;
  zoom(aperto, () => {
    sovrapposta.hidden = true;
    document.body.classList.remove("blocca");
    ultimoFocus?.focus({ preventScroll: true });
  });
  document.title = TITOLO;
}

// "Chiudi" e il tasto indietro fanno la stessa cosa: tornano all'archivio com'era.
const chiudiScheda = () => (history.state && history.state.scheda ? history.back() : nascondiScheda());

document.addEventListener("click", (e) => {
  const a = e.target.closest("a.card");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  apriScheda(a.dataset.id, "nuova");
});
sovrapposta.addEventListener("click", (e) => {
  if (e.target === sovrapposta) return chiudiScheda();
  const speciale = e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0;
  if (e.target.closest("[data-chiudi]") && !speciale) {
    e.preventDefault();
    return chiudiScheda();
  }
  const v = e.target.closest("[data-vai]");
  if (v && !speciale) {
    e.preventDefault();
    return apriScheda(v.dataset.vai, "sostituisci");
  }
  // Temi e ruoli nella scheda: tornano all'archivio filtrato su quella voce.
  const a = e.target.closest("a[data-filtro]");
  if (!a || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  F.gruppi.forEach((g) => scelte[g.chiave].clear());
  scelte[a.dataset.filtro].add(a.dataset.valore);
  tutti = true;
  nascondiScheda();
  storia("replaceState", null, "", BASE + "#lavori");
  scriviIndirizzo();
  aggiorna();
  $("#lavori").scrollIntoView();
});
document.addEventListener("keydown", (e) => {
  // Frecce della tastiera: lavoro prima/dopo nella scheda aperta.
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !sovrapposta.hidden && !e.target.closest("input, select, textarea")) {
    const v = $(`#scheda-contenuto .scheda-giro [data-vai]:${e.key === "ArrowLeft" ? "first" : "last"}-of-type`);
    if (v) apriScheda(v.dataset.vai, "sostituisci");
    return;
  }
  if (e.key !== "Escape") return;
  if (!sovrapposta.hidden) chiudiScheda();
  else if (pannello.classList.contains("aperto")) apriPannello(false);
});
window.addEventListener("popstate", (e) => {
  if (e.state && e.state.scheda) return apriScheda(e.state.scheda, false);
  nascondiScheda();
  leggiIndirizzo();
  aggiorna();
});

// ---- Video di apertura: parte muto, un tocco attiva l'audio ------------------
// Sul telefono in verticale si usa il video verticale, se c'è.
const video = $("#video-apertura");
if (video) {
  if (video.dataset.verticale && matchMedia("(orientation: portrait)").matches) video.src = video.dataset.verticale;
  const bottone = $("#audio-apertura");
  const audio = () => {
    video.muted = !video.muted;
    bottone.hidden = !video.muted;
    video.play();
  };
  video.addEventListener("click", audio);
  bottone.addEventListener("click", audio);
}

// ---- Movimento legato allo scorrimento ---------------------------------------
// 1) Passaggio: le due file di fotogrammi scorrono di lato in versi opposti.
// 2) Preferiti (solo computer): la sezione diventa alta quanto serve e la fila
//    resta ferma sullo schermo mentre scorre di lato; finita la fila si va avanti.
// Chi ha chiesto "riduci movimento" vede tutto fermo (e i preferiti si scorrono
// di lato come sul telefono).
const calmo = matchMedia("(prefers-reduced-motion: reduce)");
const computer = matchMedia("(min-width: 900px)");
const passaggioSez = $("#passaggio");
const fileFoto = passaggioSez ? $$(".fila", passaggioSez) : [];
const lavoriSez = $("#lavori");
const griglia = $("#griglia");
function muovi() {
  const vh = innerHeight;
  if (passaggioSez && !calmo.matches) {
    const r = passaggioSez.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))); // 0 quando entra dal basso, 1 quando esce in alto
    fileFoto.forEach((f, i) => {
      f.style.transform = `translateX(${(i % 2 ? 1 : -1) * (p - 0.5) * 0.5 * innerWidth}px)`;
    });
  }
  if (lavoriSez.classList.contains("fila-scorre")) {
    // la parte ferma sta sotto la testata (alta `alto`): resta ferma finché la sezione la contiene
    const r = lavoriSez.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (alto - r.top) / Math.max(1, r.height - vh + alto)));
    griglia.style.transform = `translateX(${-p * (griglia.scrollWidth - griglia.clientWidth)}px)`;
  }
}
let alto = 0; // altezza della testata fissa
function misura() {
  alto = $(".testata")?.offsetHeight || 0;
  const attivo = !tutti && computer.matches && !calmo.matches;
  lavoriSez.classList.toggle("fila-scorre", attivo);
  griglia.style.transform = "";
  lavoriSez.style.height = attivo ? `${innerHeight + 0.7 * Math.max(0, griglia.scrollWidth - griglia.clientWidth)}px` : "";
  muovi();
}
let inAttesa = false;
addEventListener("scroll", () => {
  if (inAttesa) return;
  inAttesa = true;
  requestAnimationFrame(() => {
    inAttesa = false;
    muovi();
  });
}, { passive: true });
addEventListener("resize", misura);
[calmo, computer].forEach((m) => m.addEventListener("change", misura));

leggiIndirizzo();
aggiorna();
