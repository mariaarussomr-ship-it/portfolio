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

// Parole che cambiano ("scrivo e produco ...", "non sai come scrivere/produrre"):
// si vede una parola alla volta; lo spazio è quello della parola più lunga, così il resto non si sposta.
(function () {
  var fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
  document.querySelectorAll(".parola").forEach(function (el) {
    var parole = el.dataset.parole.split("|"), i = 0, max = 0;
    parole.forEach(function (p) { el.textContent = p; max = Math.max(max, el.getBoundingClientRect().width); });
    el.textContent = parole[0]; el.style.minWidth = Math.ceil(max) + "px";
    if (fermo) return;
    setInterval(function () {
      el.classList.add("via");
      setTimeout(function () { i = (i + 1) % parole.length; el.textContent = parole[i]; el.classList.remove("via"); }, 200);
    }, 1200);
  });
  });
})();

// Filtri di "tutti i progetti": tipologia / ruolo / tema, a tendina.
// La voce scelta resta nera e le altre diventano grigie; un secondo clic la toglie.
(function () {
  var box = document.querySelector(".filtri"); if (!box) return;
  var schede = [].slice.call(document.querySelectorAll(".griglia .scheda"));
  var scelte = {}, aperta = null;
  function chiudi() { if (aperta) { aperta.querySelector(".voci").hidden = true; aperta.querySelector(".apri").setAttribute("aria-expanded", "false"); aperta = null; } }
  function aggiorna() {
    var n = 0;
    schede.forEach(function (s) {
      var ok = Object.keys(scelte).every(function (g) { return (s.dataset[g] || "").split("|").indexOf(scelte[g]) >= 0; });
      s.hidden = !ok; if (ok) n++;
    });
    document.querySelector(".conta .n").textContent = n;
    document.querySelector(".nessuno").hidden = n > 0;
    box.classList.toggle("con-scelta", Object.keys(scelte).length > 0);
    box.querySelectorAll(".filtro").forEach(function (f) {
      var g = f.dataset.gruppo, v = scelte[g];
      f.classList.toggle("attivo", !!v);
      f.querySelector(".scelta").textContent = v ? v.toLowerCase() : "";
      f.querySelector(".voci").classList.toggle("con-scelta", !!v);
      f.querySelectorAll("[data-voce]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.voce === v)); });
    });
  }
  box.addEventListener("click", function (e) {
    var apri = e.target.closest(".apri"), voce = e.target.closest("[data-voce]");
    if (apri) {
      var f = apri.closest(".filtro"), era = aperta === f; chiudi();
      if (!era) { f.querySelector(".voci").hidden = false; apri.setAttribute("aria-expanded", "true"); aperta = f; }
    } else if (voce) {
      var g = voce.closest(".filtro").dataset.gruppo;
      if (scelte[g] === voce.dataset.voce) delete scelte[g]; else scelte[g] = voce.dataset.voce;
      chiudi(); aggiorna();
    }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".filtro")) chiudi(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
})();

// Pagina del progetto: scorrendo arriva il progetto dopo, fino alla fine.
// Da "i miei progetti" (?da=selezione) l'ordine è quello della selezione di Maria,
// altrimenti i progetti della stessa tipologia, nell'ordine di "tutti i progetti".
(function () {
  var fila = document.querySelector(".fila"); if (!fila) return;
  var da = /[?&]da=selezione/.test(location.search) ? "selezione" : "tipo";
  var ordine = JSON.parse(fila.dataset.ordine)[da];
  var primo = fila.querySelector(".schermo").dataset.id;
  // prima quello scelto, poi tutti gli altri nell'ordine della lista
  var resto = ordine.filter(function (x) { return x !== primo; }), carica = false;
  var q = location.search;

  function avvia(sez) {                       // video: parte solo quando si vede
    sez.querySelectorAll("iframe[data-src]").forEach(function (f) { vedi.observe(f); });
    var g = sez.querySelector(".galleria");
    if (g) g.addEventListener("click", function (e) {
      var b = e.target.closest("[data-foto]"); if (!b) return;
      g.querySelector("[data-grande] .foto").src = b.dataset.foto;
      g.querySelectorAll("[data-foto]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
    qui.observe(sez);
  }
  var vedi = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.src = e.target.dataset.src; e.target.removeAttribute("data-src"); vedi.unobserve(e.target); } });
  }, { rootMargin: "200px" });
  var qui = new IntersectionObserver(function (es) {   // l'indirizzo e il titolo seguono il progetto che si vede
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var s = e.target; document.title = s.dataset.titolo + " – Maria Russo";
      try { history.replaceState(null, "", "../" + s.dataset.id + "/" + q); } catch (x) {}
    });
  }, { threshold: 0.5 });
  function prossimo() {
    if (carica) return;
    if (!resto.length) { if (!fila.querySelector(".fine")) { fila.insertAdjacentHTML("beforeend", '<p class="fine"><a href="../">tutti i progetti</a></p>'); } return; }
    carica = true;
    var id = resto.shift();
    fetch("../" + id + "/").then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, "text/html"), s = d.querySelector(".schermo");
      if (s) { s = document.importNode(s, true); fila.appendChild(s); avvia(s); }
      carica = false; controlla();
    }).catch(function () { carica = false; });
  }
  function controlla() { if (fila.getBoundingClientRect().bottom < innerHeight * 2.2) prossimo(); }
  avvia(fila.querySelector(".schermo"));
  addEventListener("scroll", controlla, { passive: true }); controlla();
})();

// "tutti i progetti" aperto da una categoria (?tipo=Podcast): filtro già scelto.
(function () {
  var t = new URLSearchParams(location.search).get("tipo"); if (!t) return;
  var b = document.querySelector('.filtro[data-gruppo="tipo"] [data-voce="' + t.replace(/"/g, "") + '"]');
  if (b) b.click();
})();

// Chi sono: foto e documenti della linea del tempo si ingrandiscono; "ri-guarda il video" apre il video.
(function () {
  var lente = document.querySelector(".lente"); if (!lente) return;
  var dentro = lente.querySelector(".dentro"), lista = [], i = 0;
  function mostra() {
    dentro.innerHTML = ""; var img = new Image(); img.src = lista[i]; img.alt = ""; dentro.appendChild(img);
    lente.querySelector(".prima").hidden = lente.querySelector(".dopo").hidden = lista.length < 2;
  }
  function apri() { if (lente.showModal) lente.showModal(); else lente.setAttribute("open", ""); }
  function chiudi() { dentro.innerHTML = ""; if (lente.close) lente.close(); else lente.removeAttribute("open"); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".ingrandisci");
    if (b) { lista = JSON.parse(b.dataset.foto); i = 0; mostra(); apri(); return; }
    var v = e.target.closest(".riguarda");
    if (v && v.dataset.video) {
      var u = v.dataset.video, y = (u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
      dentro.innerHTML = y ? '<iframe src="https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>' : '<video src="' + u + '" controls autoplay playsinline></video>';
      lente.querySelector(".prima").hidden = lente.querySelector(".dopo").hidden = true; apri();
    }
  });
  lente.querySelector(".chiudi").addEventListener("click", chiudi);
  lente.querySelector(".prima").addEventListener("click", function () { i = (i - 1 + lista.length) % lista.length; mostra(); });
  lente.querySelector(".dopo").addEventListener("click", function () { i = (i + 1) % lista.length; mostra(); });
  lente.addEventListener("click", function (e) { if (e.target === lente) chiudi(); });
  lente.addEventListener("close", function () { dentro.innerHTML = ""; });
  document.addEventListener("keydown", function (e) {
    if (!lente.open || lista.length < 2) return;
    if (e.key === "ArrowLeft") lente.querySelector(".prima").click();
    if (e.key === "ArrowRight") lente.querySelector(".dopo").click();
  });
})();

// Cliccando la mail la copia (non apre il programma della posta) e lo dice.
(function () {
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".copia"); if (!b) return;
    var testo = b.dataset.copia, msg = b.parentNode.querySelector(".copiata");
    function fatto() { if (!msg) return; msg.textContent = "mail copiata!"; msg.classList.add("si"); clearTimeout(msg.t); msg.t = setTimeout(function () { msg.classList.remove("si"); }, 2200); }
    function vecchio() {
      var t = document.createElement("textarea"); t.value = testo; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); try { document.execCommand("copy"); fatto(); } catch (x) {} t.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(testo).then(fatto, vecchio); else vecchio();
  });
})();
