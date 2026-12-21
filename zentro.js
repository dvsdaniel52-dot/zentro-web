/* Zentro · movimiento sutil del sitio (rediseño 8-dic-2026).
   1) Las piezas con clase .rv aparecen suavemente al bajar (si la persona no pidió menos movimiento).
   2) Flechas del Muro de Resultados en escritorio. Sin librerías. */
(function () {
  "use strict";

  // Aviso de horario especial: sale solo entre sus fechas (hora de México) y se quita solo.
  // Fin de año 2026 (Daniel, 8-dic-2026; mismo horario cargado en la App).
  var AVISOS = [{
    hasta: "2027-01-07T00:00:00-06:00",
    html: "<b>Horario de fin de año:</b> del 23 de diciembre al 6 de enero, clases a las 8:30 y a las 17:00 (el 24, 25, 26, 31, 1.º y 2 cambian)."
  }];
  var ahora = Date.now();
  AVISOS.forEach(function (a) {
    if (ahora >= Date.parse(a.hasta)) return;
    var nav = document.querySelector("header.nav");
    if (!nav) return;
    var caja = document.createElement("div");
    caja.className = "aviso";
    caja.setAttribute("role", "note");
    caja.innerHTML = '<div class="inner"><span>' + a.html + '</span><a href="/#horario">Ver cada día</a></div>';
    nav.parentNode.insertBefore(caja, nav);
  });
  var raiz = document.documentElement;
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var piezas = document.querySelectorAll(".rv");
  if (!quieto && "IntersectionObserver" in window && piezas.length) {
    raiz.classList.add("js");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    piezas.forEach(function (el) { io.observe(el); });
  }
  document.querySelectorAll("[data-muro]").forEach(function (caja) {
    var muro = caja.querySelector(".muro");
    if (!muro) return;
    caja.querySelectorAll("button[data-dir]").forEach(function (b) {
      b.addEventListener("click", function () {
        muro.scrollBy({ left: Number(b.getAttribute("data-dir")) * muro.clientWidth * 0.8, behavior: quieto ? "auto" : "smooth" });
      });
    });
  });
})();
