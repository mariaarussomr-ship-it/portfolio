// Filtri dell'archivio, ordine, scheda del progetto sopra la lista, video di apertura.
import { TESTI } from "./testi.mjs";
import { slug, card, cardGriglia, scheda, preparaFiltri, valori, perTipologia, giro } from "./render.mjs";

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

// Lista che si sta guardando (serve alle miniature della scheda aperta).
let inVista = { lista: PREFERITI, contesto: T.titolo_preferiti };

function aggiorna() {
  // "Tutti i progetti": un'unica griglia che scende, senza titoletti: prima i
  // documentari, poi podcast, eventi, campagne (ordine di content/filtri.json),
  // dentro ogni tipologia vale l'ordine scelto. La tipologia è nell'etichetta.
  const lista = tutti ? perTipologia(PROGETTI.filter((p) => passa(p)), TIPOLOGIE, verso) : PREFERITI;
  inVista = { lista, contesto: tutti ? T.titolo_tutti : T.titolo_preferiti };
  if (tutti) {
    $("#griglia").innerHTML = lista.map((p) => cardGriglia(p, BASE)).join("\n");
  } else {
    $("#griglia").innerHTML = lista.map((p, i) => card(p, BASE, T, { n: i + 1 })).join("\n");
  }
  preparaGiostra();
  $("#titolo-lavori").textContent = tutti ? T.titolo_tutti : T.titolo_preferiti;
  $("#lavori").classList.toggle("solo-preferiti", !tutti);
  const insieme = $("#tasto-insieme");
  insieme.textContent = tutti ? T.vedi_preferiti(PREFERITI.length) : T.vedi_tutti(PROGETTI.length);
  insieme.setAttribute("aria-pressed", tutti);
  insieme.hidden = !tutti || !PREFERITI.length;
  $$("[data-menu]").forEach((a) => (a.dataset.menu === (tutti ? "tutti" : "preferiti") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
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
// Sotto la giostra dei preferiti: "Guarda tutti i progetti".
$("#giostra-comandi").addEventListener("click", (e) => {
  if (e.target.closest("[data-tutti]")) cambiaInsieme();
  const b = e.target.closest("[data-giostra]");
  if (b) sposta(Number(b.dataset.giostra));
  if (e.target.closest("[data-rivedi]")) rivediIntro();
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
$("#griglia").addEventListener("pointerover", (e) => cursore.matches && !G.attiva && anima(e.target.closest(".card"), true));
$("#griglia").addEventListener("pointerout", (e) => {
  const c = e.target.closest(".card");
  if (cursore.matches && !G.attiva && c && !c.contains(e.relatedTarget)) anima(c, false);
});
const centro = "IntersectionObserver" in window
  ? new IntersectionObserver((voci) => voci.forEach((v) => !cursore.matches && anima(v.target, v.isIntersecting)), { rootMargin: "-40% 0px -40% 0px" })
  : null;
function osservaClip() {
  if (!centro) return;
  centro.disconnect();
  if (!tutti) return; // nella giostra si anima sempre quello al centro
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
    clipGiostra();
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

// Miniature della scheda: dai preferiti gli altri preferiti; da "Tutti i
// progetti" (o da un indirizzo) gli altri lavori della stessa tipologia.
function navDi(id) {
  const p = PER_ID[id];
  if (!tutti && PREFERITI.includes(p)) return giro(PREFERITI, id, T.titolo_preferiti);
  const base = inVista.lista.includes(p) ? inVista.lista : perTipologia(PROGETTI, TIPOLOGIE);
  return giro(base.filter((q) => q.tipologia === p.tipologia), id, p.tipologia);
}

// voce: "nuova" (apre dalla lista), "sostituisci" (miniature: indietro chiude comunque), false (indietro/avanti del browser)
// da: la miniatura cliccata, che si ingrandisce fino a diventare il video grande
function apriScheda(id, voce, da = null) {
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
  if (sovrapposta.hidden) zoom(id, mostra);
  else if (da && document.startViewTransition && !fermo.matches) {
    da.style.viewTransitionName = "zoom";
    document.startViewTransition(() => {
      da.style.viewTransitionName = "";
      mostra();
      const g = $("#scheda-contenuto .media");
      if (g) g.style.viewTransitionName = "zoom";
    }).finished.finally(() => $$("[style*='view-transition-name']").forEach((el) => (el.style.viewTransitionName = "")));
  } else mostra();
  document.title = `${p.titolo} – ${TITOLO.split(" – ")[0]}`;
  if (voce) storia(voce === "nuova" ? "pushState" : "replaceState", { scheda: id }, "", `${BASE}progetti/${id}/`);
}

function nascondiScheda() {
  if (sovrapposta.hidden) return;
  zoom(aperto, () => {
    const i = G.carte.findIndex((c) => c.dataset.id === aperto);
    if (G.attiva && i >= 0) {
      cancelAnimationFrame(G.anim);
      G.anim = 0;
      G.pos = G.meta = i;
      disponi();
    }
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
  if (G.attiva && a.parentElement === griglia && !a.classList.contains("al-centro")) return vaiA(G.carte.indexOf(a));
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
    if (v.dataset.vai !== aperto) apriScheda(v.dataset.vai, "sostituisci", v.querySelector(".miniatura-foto"));
    return;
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
  // Frecce della tastiera: lavoro prima/dopo tra le miniature della scheda aperta.
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !sovrapposta.hidden && !e.target.closest("input, select, textarea")) {
    const id = $("#scheda-contenuto .miniature")?.dataset[e.key === "ArrowLeft" ? "prima" : "dopo"];
    const da = id && $(`#scheda-contenuto .miniatura[data-vai="${CSS.escape(id)}"] .miniatura-foto`);
    if (id) apriScheda(id, "sostituisci", da);
    return;
  }
  if (!introFinita && (["Escape", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.target.closest("button, a")))) {
    e.preventDefault();
    return finisciIntro(true);
  }
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && sovrapposta.hidden && G.attiva && lavoriVisti && !e.target.closest("input, select, textarea")) {
    e.preventDefault();
    return sposta(e.key === "ArrowLeft" ? -1 : 1);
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

// ---- Apertura: una volta per visita ------------------------------------------
// Il video parte muto; l'icona in basso a sinistra (o un tocco sul video)
// attiva l'audio. Quando finisce, o con "Salta il video" (o Esc / ↓), l'apertura
// sfuma e si arriva ai preferiti. Sotto la giostra "Rivedi il video" la riapre.
// Se si arriva da un indirizzo con filtri o un'ancora, l'apertura non c'è.
const html = document.documentElement;
const video = $("#video-apertura");
let introFinita = !html.classList.contains("con-intro");
$("[data-rivedi]").hidden = !introFinita;
function finisciIntro(dolce) {
  if (introFinita) return;
  introFinita = true;
  try {
    sessionStorage.setItem("intro-vista", "1");
  } catch {}
  const chiudi = () => {
    html.classList.remove("con-intro", "intro-esce");
    html.classList.add("senza-intro");
    if (video) video.pause();
    scrollTo(0, 0);
    misura();
    clipGiostra();
    $("[data-rivedi]").hidden = false;
  };
  if (dolce && !fermo.matches) {
    html.classList.add("intro-esce");
    $("#lavori").focus({ preventScroll: true });
    if (!tutti) entraGiostra(250);
    setTimeout(chiudi, 900); // la pagina resta ferma ancora un attimo dopo la dissolvenza
  } else chiudi();
}
if (video) {
  if (introFinita) {
    video.removeAttribute("autoplay");
    video.pause();
  } else if (video.dataset.verticale && matchMedia("(orientation: portrait)").matches) video.src = video.dataset.verticale;
  const bottone = $("#audio-apertura");
  const audio = () => {
    video.muted = !video.muted;
    bottone.setAttribute("aria-pressed", !video.muted);
    bottone.setAttribute("aria-label", video.muted ? T.audio_attiva : T.audio_togli);
    video.play().catch(() => {});
  };
  video.addEventListener("click", audio);
  bottone.addEventListener("click", audio);
  video.addEventListener("ended", () => finisciIntro(true));
}
$("#salta-intro")?.addEventListener("click", (e) => {
  e.preventDefault();
  finisciIntro(true);
});
function rivediIntro() {
  if (!introFinita) return;
  introFinita = false;
  html.classList.remove("senza-intro");
  html.classList.add("con-intro", "intro-esce"); // parte trasparente e compare
  scrollTo(0, 0);
  clipGiostra();
  if (video) {
    video.currentTime = 0;
    video.play().catch(() => {});
  }
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("intro-esce")));
  $("#salta-intro").focus({ preventScroll: true });
}

// Menu: "Tutti i progetti" e "I miei preferiti" cambiano vista senza ricaricare.
$$("[data-menu]").forEach((a) =>
  a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    finisciIntro(false);
    if (!sovrapposta.hidden) {
      sovrapposta.hidden = true;
      document.body.classList.remove("blocca");
      document.title = TITOLO;
    }
    const vuole = a.dataset.menu === "tutti";
    if (vuole !== tutti) {
      tutti = vuole;
      if (!tutti) F.gruppi.forEach((g) => scelte[g.chiave].clear());
      aggiorna();
    }
    scriviIndirizzo();
    if (!tutti) entraGiostra();
    requestAnimationFrame(() => $("#lavori").scrollIntoView());
  })
);

// ---- I miei preferiti: la giostra ---------------------------------------------
// Il primo preferito al centro, più grande; a destra il secondo, a sinistra
// l'ultimo: girano in tondo, senza una fine (dopo l'ultimo torna il primo,
// sempre nello stesso verso). Si gira col dito, trascinando col mouse, col
// trackpad (di lato), con le frecce sotto o con quelle della tastiera.
// Clic su un lavoro di lato: va al centro; clic su quello al centro: si apre.
const computer = matchMedia("(min-width: 900px)");
const lavoriSez = $("#lavori");
const griglia = $("#griglia");
const G = { attiva: false, carte: [], pos: 0, meta: 0, anim: 0, centro: -1, trascinato: false };
const giro0 = (k) => ((k % G.carte.length) + G.carte.length) % G.carte.length;
const passoGiostra = () => (G.carte[0]?.offsetWidth || 0) * 0.9 + (computer.matches ? 28 : 14);
// distanza (in lavori) del riquadro i dal centro, tra -n/2 e n/2
const distanza = (i) => {
  const n = G.carte.length;
  let d = (((i - G.pos) % n) + n) % n;
  return d >= n / 2 ? d - n : d;
};

function preparaGiostra() {
  G.attiva = !tutti && PREFERITI.length > 1;
  griglia.classList.toggle("giostra", G.attiva);
  $$("[data-giostra]").forEach((b) => (b.hidden = !G.attiva));
  G.carte = G.attiva ? $$(".card", griglia) : [];
  G.carte.forEach((c) => c.setAttribute("draggable", "false"));
  cancelAnimationFrame(G.anim);
  G.anim = 0;
  G.pos = G.meta = 0;
  G.centro = -1;
  griglia.style.height = "";
  disponi();
}

function disponi() {
  if (!G.attiva) return;
  const passo = passoGiostra();
  G.carte.forEach((c, i) => {
    const d = distanza(i);
    const a = Math.abs(d);
    c.style.transform = `translateX(${(d * passo).toFixed(1)}px) scale(${(1 - 0.2 * Math.min(a, 1)).toFixed(3)})`;
    c.style.opacity = Math.min(1, Math.max(0, 2.5 - a)).toFixed(2);
    c.style.visibility = a > 2.5 ? "hidden" : "";
    c.style.zIndex = 10 - Math.round(a);
  });
  const centro = giro0(Math.round(G.pos));
  if (centro !== G.centro) {
    G.centro = centro;
    G.carte.forEach((c, i) => c.classList.toggle("al-centro", i === centro));
    clipGiostra();
  }
}

// Entrata (spunto by_orb): i preferiti arrivano da destra uno dopo l'altro,
// da sinistra verso destra. Dopo l'apertura, tornando ai preferiti dal menu e
// all'arrivo sulla pagina se l'apertura non c'è.
function entraGiostra(attesa = 0) {
  if (!G.attiva || fermo.matches) return;
  G.carte.forEach((c, i) => c.style.setProperty("--entra", `${attesa + (distanza(i) + 2) * 110}ms`));
  griglia.classList.remove("entra");
  void griglia.offsetWidth; // fa ripartire l'animazione
  griglia.classList.add("entra");
  clearTimeout(G.entrata);
  G.entrata = setTimeout(() => griglia.classList.remove("entra"), attesa + 1700);
}

// La clip del lavoro al centro parte da sola (se la giostra si vede).
function clipGiostra() {
  if (!G.attiva) return;
  G.carte.forEach((c, i) => anima(c, i === G.centro && lavoriVisti && introFinita));
}

function vai(k) {
  if (!G.attiva) return;
  G.meta = k;
  if (fermo.matches) {
    G.pos = G.meta = giro0(k);
    return disponi();
  }
  if (!G.anim) G.anim = requestAnimationFrame(scivola);
}
function scivola() {
  const d = G.meta - G.pos;
  if (Math.abs(d) < 0.002) {
    G.pos = G.meta = giro0(G.meta);
    G.anim = 0;
    return disponi();
  }
  G.pos += d * 0.16;
  disponi();
  G.anim = requestAnimationFrame(scivola);
}
const sposta = (verso) => vai(Math.round(G.meta) + verso);
// va al riquadro i per la strada più corta
const vaiA = (i) => vai(Math.round(G.pos + distanza(i)));

// Col dito (o trascinando col mouse)
let presa = null;
griglia.addEventListener("pointerdown", (e) => {
  if (!G.attiva || e.button !== 0) return;
  presa = { x: e.clientX, pos: G.pos, via: false, id: e.pointerId };
});
griglia.addEventListener("pointermove", (e) => {
  if (!presa || e.pointerId !== presa.id) return;
  const dx = e.clientX - presa.x;
  if (!presa.via && Math.abs(dx) < 8) return;
  if (!presa.via) {
    presa.via = true;
    griglia.setPointerCapture?.(e.pointerId);
    cancelAnimationFrame(G.anim);
    G.anim = 0;
  }
  G.pos = G.meta = presa.pos - dx / passoGiostra();
  disponi();
});
const lascia = (e) => {
  if (!presa || e.pointerId !== presa.id) return;
  const p = presa;
  presa = null;
  if (!p.via) return;
  G.trascinato = true;
  setTimeout(() => (G.trascinato = false), 0);
  const dx = e.clientX - p.x;
  let k = Math.round(G.pos);
  // un piccolo gesto basta per passare al lavoro dopo
  if (k === Math.round(p.pos) && Math.abs(dx) > passoGiostra() * 0.12) k += dx < 0 ? 1 : -1;
  vai(k);
};
griglia.addEventListener("pointerup", lascia);
griglia.addEventListener("pointercancel", lascia);
griglia.addEventListener("click", (e) => {
  if (G.trascinato) {
    e.preventDefault();
    e.stopPropagation();
    G.trascinato = false;
  }
}, true);
griglia.addEventListener("dragstart", (e) => G.attiva && e.preventDefault());
// Con la tastiera (Tab) il lavoro che prende il fuoco va al centro.
griglia.addEventListener("focusin", (e) => {
  const c = e.target.closest?.(".card");
  if (G.attiva && c && !c.classList.contains("al-centro") && c.matches(":focus-visible")) vaiA(G.carte.indexOf(c));
});
// Trackpad: il gesto di lato fa girare la giostra seguendo le dita; quando
// le dita si fermano, il lavoro più vicino va al centro.
let ruotaFine = 0;
lavoriSez.addEventListener("wheel", (e) => {
  if (!G.attiva || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  cancelAnimationFrame(G.anim);
  G.anim = 0;
  G.pos = G.meta = G.pos + Math.max(-60, Math.min(60, e.deltaX)) / passoGiostra();
  disponi();
  clearTimeout(ruotaFine);
  ruotaFine = setTimeout(() => vai(Math.round(G.pos)), 120);
}, { passive: false });

function misura() {
  if (!G.attiva) return;
  griglia.style.height = "";
  griglia.style.height = Math.max(...G.carte.map((c) => c.offsetHeight)) + "px";
  if (!G.anim) G.pos = G.meta = giro0(Math.round(G.pos));
  disponi();
}
addEventListener("resize", misura);
computer.addEventListener("change", misura);

leggiIndirizzo();
aggiorna();
if (introFinita) entraGiostra();
