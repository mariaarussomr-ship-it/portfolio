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
// In ogni filtro si possono scegliere più voci (vale l'una o l'altra); tra filtri diversi valgono tutti insieme.
// Le voci scelte hanno il cerchio rosso; un secondo clic la toglie; ✕ toglie un filtro, "togli i filtri" tutti.
(function () {
  var box = document.querySelector(".filtri"); if (!box) return;
  var schede = [].slice.call(document.querySelectorAll(".griglia .scheda"));
  var tutti = document.querySelector(".togli-tutti");
  var scelte = {}, aperta = null;
  function chiudi() { if (aperta) { aperta.querySelector(".voci").hidden = true; aperta.querySelector(".apri").setAttribute("aria-expanded", "false"); aperta = null; } }
  function aggiorna() {
    var n = 0, attivi = Object.keys(scelte).filter(function (g) { return scelte[g].length; });
    schede.forEach(function (s) {
      var ok = attivi.every(function (g) { var v = (s.dataset[g] || "").split("|"); return scelte[g].some(function (x) { return v.indexOf(x) >= 0; }); });
      s.hidden = !ok; if (ok) n++;
    });
    document.querySelector(".conta .n").textContent = n;
    document.querySelector(".nessuno").hidden = n > 0;
    if (tutti) tutti.hidden = !attivi.length;
    box.querySelectorAll(".filtro").forEach(function (f) {
      var v = scelte[f.dataset.gruppo] || [];
      f.classList.toggle("attivo", v.length > 0);
      f.querySelector(".scelta").textContent = v.map(function (x) { return x.toLowerCase(); }).join(", ");
      f.querySelector(".togli").hidden = !v.length;
      f.querySelectorAll("[data-voce]").forEach(function (b) { b.setAttribute("aria-pressed", String(v.indexOf(b.dataset.voce) >= 0)); });
    });
  }
  box.addEventListener("click", function (e) {
    var apri = e.target.closest(".apri"), voce = e.target.closest("[data-voce]"), togli = e.target.closest(".togli");
    if (apri) {
      var f = apri.closest(".filtro"), era = aperta === f; chiudi();
      if (!era) { f.querySelector(".voci").hidden = false; apri.setAttribute("aria-expanded", "true"); aperta = f; }
    } else if (voce) {
      var g = voce.closest(".filtro").dataset.gruppo, l = scelte[g] = scelte[g] || [], k = l.indexOf(voce.dataset.voce);
      if (k >= 0) l.splice(k, 1); else l.push(voce.dataset.voce);
      aggiorna();                       // la tendina resta aperta: si possono scegliere altre voci
    } else if (togli) {
      delete scelte[togli.closest(".filtro").dataset.gruppo]; chiudi(); aggiorna();
    }
  });
  if (tutti) tutti.addEventListener("click", function () { scelte = {}; chiudi(); aggiorna(); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".filtro")) chiudi(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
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
