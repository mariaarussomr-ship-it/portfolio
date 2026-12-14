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
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---- Stato dei filtri (sempre allineato all'indirizzo) ----------------------
const scelte = Object.fromEntries(F.gruppi.map((g) => [g.chiave, new Set()]));
let verso = "recenti";

function leggiIndirizzo() {
  const q = new URLSearchParams(location.search);
  F.gruppi.forEach((g) => {
    const valide = new Set(g.voci.map(slug));
    scelte[g.chiave] = new Set((q.get(g.chiave) || "").split(",").map((s) => s.trim()).filter((s) => valide.has(s)));
  });
  verso = q.get("ordine") === "vecchi" ? "vecchi" : "recenti";
}

function scriviIndirizzo() {
  const q = new URLSearchParams();
  F.gruppi.forEach((g) => scelte[g.chiave].size && q.set(g.chiave, [...scelte[g.chiave]].join(",")));
  if (verso === "vecchi") q.set("ordine", "vecchi");
  const s = q.toString().replace(/%2C/g, ",");
  history.replaceState(history.state, "", BASE + (s ? "?" + s : "") + location.hash);
}

// Un progetto passa se, per ogni filtro con scelte (escluso `salta`), ha almeno
// una delle voci scelte: OR dentro lo stesso filtro, AND tra filtri diversi.
const passa = (p, salta) =>
  F.gruppi.every((g) => g.chiave === salta || !scelte[g.chiave].size || valori(p, g.campo).some((v) => scelte[g.chiave].has(slug(v))));

function aggiorna() {
  const lista = ordina(PROGETTI.filter((p) => passa(p)), verso);
  $("#griglia").innerHTML = lista.map((p) => card(p, BASE, T)).join("\n");
  $("#vuoto").hidden = lista.length > 0;
  $("#conteggio").textContent = T.n_progetti(lista.length);
  $$(".mostra").forEach((b) => (b.textContent = T.mostra(lista.length)));
  $("#ordina").value = verso;

  let attivi = 0;
  F.gruppi.forEach((g) => {
    $$(`input[name="${g.chiave}"]`).forEach((input) => {
      const voce = g.voci.find((v) => slug(v) === input.value);
      const n = PROGETTI.filter((p) => passa(p, g.chiave) && valori(p, g.campo).includes(voce)).length;
      input.checked = scelte[g.chiave].has(input.value);
      input.disabled = n === 0 && !input.checked;
      input.closest("label").classList.toggle("vuota", n === 0 && !input.checked);
      input.closest("label").querySelector(".conto").textContent = n;
    });
    attivi += scelte[g.chiave].size;
  });
  $("#n-filtri").textContent = attivi;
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
  scriviIndirizzo();
  aggiorna();
});
$("#ordina").addEventListener("change", (e) => {
  verso = e.target.value;
  scriviIndirizzo();
  aggiorna();
});
$$("[data-azzera]").forEach((b) => b.addEventListener("click", azzera));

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
  new IntersectionObserver(([v]) => (tasto.hidden = !v.isIntersecting)).observe($("#archivio"));
}
$$("[data-chiudi-pannello]").forEach((b) => b.addEventListener("click", () => apriPannello(false)));

// ---- Scheda del progetto sopra la lista -------------------------------------
const sovrapposta = $("#sovrapposta");
let ultimoFocus = null;

function apriScheda(id, nuovaVoce) {
  const p = PER_ID[id];
  if (!p) return;
  $("#scheda-contenuto").innerHTML = scheda(p, BASE, T, F.temaVersoMacro);
  if (sovrapposta.hidden) ultimoFocus = document.activeElement;
  sovrapposta.hidden = false;
  sovrapposta.scrollTop = 0;
  document.body.classList.add("blocca");
  $(".sovrapposta-pannello").focus();
  document.title = `${p.titolo} – ${TITOLO.split(" – ")[0]}`;
  if (nuovaVoce) history.pushState({ scheda: id }, "", `${BASE}progetti/${id}/`);
}

function nascondiScheda() {
  if (sovrapposta.hidden) return;
  sovrapposta.hidden = true;
  document.body.classList.remove("blocca");
  document.title = TITOLO;
  ultimoFocus?.focus();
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
  nascondiScheda();
  history.replaceState(null, "", BASE + "#archivio");
  scriviIndirizzo();
  aggiorna();
  $("#archivio").scrollIntoView();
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
const video = $("#video-apertura");
if (video) {
  const bottone = $("#audio-apertura");
  const audio = () => {
    video.muted = !video.muted;
    bottone.hidden = !video.muted;
    video.play();
  };
  video.addEventListener("click", audio);
  bottone.addEventListener("click", audio);
}

leggiIndirizzo();
aggiorna();
