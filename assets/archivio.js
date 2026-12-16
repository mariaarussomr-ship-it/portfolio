// Filtri dell'archivio, ordine, scheda del progetto sopra la lista, video di apertura.
import { TESTI } from "./testi.mjs";
import { slug, card, scheda, ordina, preparaFiltri, valori } from "./render.mjs";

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

function aggiorna() {
  const lista = tutti ? ordina(PROGETTI.filter((p) => passa(p)), verso) : PREFERITI;
  // "Tutti i progetti": raggruppati per tipologia (ordine di content/filtri.json),
  // con un titoletto per gruppo; dentro ogni gruppo vale l'ordine scelto.
  const tipologie = F.gruppi.find((g) => g.chiave === "tipo").voci;
  if (tutti) lista.sort((a, b) => tipologie.indexOf(a.tipologia) - tipologie.indexOf(b.tipologia)); // sort stabile: tiene l'ordine per data
  $("#griglia").innerHTML = lista
    .map((p, i) => `${tutti && p.tipologia !== lista[i - 1]?.tipologia ? `<h3 class="gruppo">${p.tipologia}</h3>` : ""}${card(p, BASE, T, { n: i + 1 })}`)
    .join("\n") + (tutti ? "" : `<button type="button" class="card-fine" data-tutti>${T.vedi_tutti()} <span aria-hidden="true">→</span></button>`);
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
  tasto.hidden = true;
  new IntersectionObserver(([v]) => (tasto.hidden = !v.isIntersecting), { rootMargin: "0px 0px -25% 0px" }).observe($("#lavori"));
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

function apriScheda(id, nuovaVoce) {
  const p = PER_ID[id];
  if (!p) return;
  aperto = id;
  const mostra = () => {
    $("#scheda-contenuto").innerHTML = scheda(p, BASE, T, F.temaVersoMacro);
    if (sovrapposta.hidden) ultimoFocus = document.activeElement;
    sovrapposta.hidden = false;
    sovrapposta.scrollTop = 0;
    document.body.classList.add("blocca");
    $(".sovrapposta-pannello").focus({ preventScroll: true });
  };
  sovrapposta.hidden ? zoom(id, mostra) : mostra();
  document.title = `${p.titolo} – ${TITOLO.split(" – ")[0]}`;
  if (nuovaVoce) storia("pushState", { scheda: id }, "", `${BASE}progetti/${id}/`);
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
  apriScheda(a.dataset.id, true);
});
$("#chiudi-scheda").addEventListener("click", chiudiScheda);
sovrapposta.addEventListener("click", (e) => {
  if (e.target === sovrapposta) return chiudiScheda();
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
    const r = lavoriSez.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
    griglia.style.transform = `translateX(${-p * (griglia.scrollWidth - griglia.clientWidth)}px)`;
  }
}
function misura() {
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
