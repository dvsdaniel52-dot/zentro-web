/* Zentro · movimiento sutil del sitio (rediseño 8-dic-2026).
   1) Las piezas con clase .rv aparecen suavemente al bajar (si la persona no pidió menos movimiento).
   2) Flechas del Muro de Resultados en escritorio. Sin librerías. */
(function () {
  "use strict";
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
