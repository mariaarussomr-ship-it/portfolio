// Scia del cursore e foto che si sgranano mentre si scorre (come nella ref).
// Spenti per chi chiede di ridurre il movimento; la scia anche sui touch.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // --- foto che si sgranano: più veloce si scorre, più si sgranano ---
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = '<filter id="sgrana" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="1" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.appendChild(svg);
  var turb = svg.querySelector("feTurbulence"), disp = svg.querySelector("feDisplacementMap");
  var html = document.documentElement, ultimoY = scrollY, ultimoT = performance.now(), forza = 0, meta = 0, giro = false, seme = 1;
  function passo() {
    forza += (meta - forza) * 0.35;
    meta *= 0.82;
    if (forza < 0.4 && meta < 0.4) { forza = meta = 0; html.classList.remove("sgrana"); disp.setAttribute("scale", "0"); giro = false; return; }
    html.classList.add("sgrana");
    disp.setAttribute("scale", forza.toFixed(1));
    turb.setAttribute("seed", String(seme = (seme % 97) + 1));
    requestAnimationFrame(passo);
  }
  addEventListener("scroll", function () {
    var t = performance.now(), v = Math.abs(scrollY - ultimoY) / Math.max(8, t - ultimoT); // px per ms
    ultimoY = scrollY; ultimoT = t;
    meta = Math.min(70, Math.max(meta, v * 22));
    if (!giro) { giro = true; requestAnimationFrame(passo); }
  }, { passive: true });

  // --- scia del cursore: una linea sottile rossa che svanisce ---
  if (!matchMedia("(pointer: fine)").matches) return;
  var c = document.createElement("canvas"); c.id = "scia"; document.body.appendChild(c);
  var g = c.getContext("2d"), punti = [], dpr = 1, vivo = false, DURATA = 1100;
  function misura() { dpr = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
  misura(); addEventListener("resize", misura);
  function disegna() {
    var ora = performance.now();
    while (punti.length && ora - punti[0].t > DURATA) punti.shift();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 1.3;
    for (var i = 1; i < punti.length; i++) {
      var a = punti[i - 1], b = punti[i], vita = 1 - (ora - b.t) / DURATA;
      g.strokeStyle = "rgba(163,65,60," + (0.75 * vita).toFixed(3) + ")";
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    if (punti.length) requestAnimationFrame(disegna); else { vivo = false; g.clearRect(0, 0, innerWidth, innerHeight); }
  }
  addEventListener("pointermove", function (e) {
    punti.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!vivo) { vivo = true; requestAnimationFrame(disegna); }
  }, { passive: true });
})();

// "scrivo e produco ..." : la parola nera cambia, il nastro sale di una riga.
(function () {
  var n = document.querySelector(".nastro"); if (!n) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var voci = n.children, tot = voci.length - 1, i = 0;
  setInterval(function () {
    i++;
    voci[i - 1].classList.remove("ora"); voci[i].classList.add("ora");
    n.style.transform = "translateY(" + -i + "em)";
    if (i === tot) setTimeout(function () {           // ultima = copia della prima: torna su senza salto
      n.style.transition = "none"; n.style.transform = "translateY(0)";
      voci[tot].classList.remove("ora"); voci[0].classList.add("ora"); i = 0;
      void n.offsetHeight; n.style.transition = "";
    }, 750);
  }, 2000);
})();
