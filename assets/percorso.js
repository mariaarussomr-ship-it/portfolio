// "Il mio percorso" sul computer: la linea è in scala e ogni voce ha la sua
// barra (inizio → fine). Qui si mettono i testi accanto alla fine della loro
// barra, spingendoli più giù quando si coprirebbero, e si disegna un filo
// sottile tra barra e testo. Senza questo script (o sul telefono) resta la
// lista semplice.
(() => {
  const lt = document.querySelector(".linea-tempo");
  if (!lt) return;
  const computer = matchMedia("(min-width: 900px)");
  const SPAZIO = 26; // spazio minimo tra due testi dello stesso lato
  const ns = "http://www.w3.org/2000/svg";
  function disponi() {
    const voci = [...lt.querySelectorAll("li[data-y]")];
    const svg = lt.querySelector(".fili");
    svg.replaceChildren();
    lt.classList.toggle("in-scala", computer.matches);
    if (!computer.matches) {
      lt.style.height = "";
      voci.forEach((li) => (li.style.top = ""));
      return;
    }
    const box = lt.getBoundingClientRect();
    let fondo = +lt.dataset.altezza;
    for (const lato of ["lavoro", "studio"]) {
      let giu = -Infinity;
      voci
        .filter((li) => li.classList.contains(lato))
        .sort((a, b) => a.dataset.y - b.dataset.y || a.dataset.n - b.dataset.n)
        .forEach((li) => {
          const y = Math.max(+li.dataset.y, giu + SPAZIO);
          li.style.top = `${y}px`;
          giu = y + li.offsetHeight;
          fondo = Math.max(fondo, giu);
          // filo: dalla cima della barra al primo rigo del testo
          const barra = lt.querySelector(`.tratto[data-n="${li.dataset.n}"]`).getBoundingClientRect();
          const testo = li.getBoundingClientRect();
          const x1 = (lato === "lavoro" ? barra.left : barra.right) - box.left;
          const x2 = (lato === "lavoro" ? testo.right + 8 : testo.left - 8) - box.left;
          const linea = document.createElementNS(ns, "path");
          const y1 = +li.dataset.y, y2 = y + 8;
          linea.setAttribute("d", `M${x1} ${y1} H${(x1 + x2) / 2} V${y2} H${x2}`);
          linea.setAttribute("class", lato);
          svg.append(linea);
        });
    }
    lt.style.height = `${fondo + 10}px`;
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(disponi);
  addEventListener("resize", disponi);
})();
