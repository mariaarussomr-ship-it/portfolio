// Movimento, in tutte le pagine:
// - il bollino nero del menu scivola sotto la voce scelta;
// - nella scheda di un lavoro misura la colonna di sinistra (per lo stile);
// - testi e riquadri salgono piano quando entrano nello schermo, un poco uno
//   dopo l'altro (lo spunto è il sito di Jack). Cosa sale lo dice stile.css
//   (sezione "Movimento"); qui lo stesso elenco serve per osservarli.
// Con "riduci movimento" attivo non sale niente e il bollino salta e basta.
(() => {
  window.movimentoPronto = true;
  const html = document.documentElement;
  const fermo = matchMedia("(prefers-reduced-motion: reduce)");

  // ---- Bollino del menu ----
  const nav = document.querySelector(".testata nav");
  if (nav) {
    const b = document.createElement("span");
    b.className = "bollino";
    b.setAttribute("aria-hidden", "true");
    nav.prepend(b);
    nav.classList.add("con-bollino");
    const metti = () => {
      const a = nav.querySelector("a[aria-current]");
      b.style.opacity = a ? 1 : 0;
      if (!a) return;
      b.style.width = `${a.offsetWidth}px`;
      b.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    metti();
    requestAnimationFrame(() => requestAnimationFrame(() => b.classList.toggle("pronto", !fermo.matches)));
    new MutationObserver(metti).observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    addEventListener("resize", metti);
    document.fonts?.ready.then(metti);
  }

  // ---- Scheda di un lavoro: l'altezza della colonna di sinistra serve allo
  // stile per farla fermare quando si vede tutta (vedi .scheda-lato in stile.css) ----
  const lati = new WeakSet();
  const misuraLato = new ResizeObserver((voci) =>
    voci.forEach((v) => v.target.style.setProperty("--alto-lato", `${v.target.offsetHeight}px`))
  );
  const cercaLati = () =>
    document.querySelectorAll(".scheda-lato").forEach((el) => {
      if (lati.has(el)) return;
      lati.add(el);
      misuraLato.observe(el);
    });
  cercaLati();
  new MutationObserver(cercaLati).observe(document.body, { childList: true, subtree: true });

  // ---- Testi e riquadri che salgono ----
  if (!html.classList.contains("anima")) return;
  const SALE = [
    "#lavori:not(.solo-preferiti) #griglia > .card",
    ".lavori-testa h2",
    ".scheda-principale > :not(.scheda-media)",
    ".scheda-dati > *",
    ".miniature li",
    ".chi-video",
    ".chi-testo > *",
    ".chi-testa .scrivimi",
    ".percorso > h2",
    ".linea-tempo ol > li",
  ].join(",");
  const osservati = new WeakSet();
  const osserva = new IntersectionObserver(
    (voci) => {
      // quelli che entrano insieme salgono uno dopo l'altro, nell'ordine della pagina
      const entrano = voci.filter((v) => v.isIntersecting).map((v) => v.target);
      entrano.sort((x, y) => (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      entrano.forEach((el, i) => {
        const ritardo = Math.min(i, 7) * 80;
        if (ritardo) {
          el.style.setProperty("--ritardo", `${ritardo}ms`);
          setTimeout(() => el.style.removeProperty("--ritardo"), ritardo + 1000);
        }
        el.classList.add("visto");
        osserva.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -6% 0px" }
  );
  const cerca = () =>
    document.querySelectorAll(SALE).forEach((el) => {
      if (osservati.has(el)) return;
      osservati.add(el);
      osserva.observe(el);
    });
  cerca();
  // la griglia e la scheda cambiano senza ricaricare la pagina
  let attesa = 0;
  new MutationObserver(() => {
    cancelAnimationFrame(attesa);
    attesa = requestAnimationFrame(cerca);
  }).observe(document.body, { childList: true, subtree: true });
  // se si passa dai preferiti a tutti, i riquadri già nello schermo salgono comunque
  new MutationObserver(cerca).observe(document.getElementById("lavori") || document.body, { attributes: true, attributeFilter: ["class"] });
})();
