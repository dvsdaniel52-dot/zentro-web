/* Zentro · de qué canal llegó la persona (13-nov-2026).
   Toma ?utm_source= de la liga (o gclid de Google Ads); si no trae, el sitio del que llegó (Google, Bing, TikTok, ChatGPT...).
   Lo guarda mientras navega y se lo pasa a las ligas hacia app.zentrocf.com para que la App cuente la cita en su fuente.
   No cambia diseño: solo agrega ?utm_source= a las ligas de la App. Si no hay canal, no toca nada. */
(function () {
  "use strict";
  function norm(x) {
    x = String(x || "").toLowerCase();
    return /google/.test(x) ? "google" : /bing/.test(x) ? "bing" : /tiktok/.test(x) ? "tiktok" : /chatgpt|openai/.test(x) ? "chatgpt"
      : /perplexity/.test(x) ? "perplexity" : /gemini/.test(x) ? "gemini" : /copilot/.test(x) ? "copilot" : /claude/.test(x) ? "claude" : "";
  }
  var canal = "", medio = "";
  try {
    var q = new URLSearchParams(location.search);
    var u = norm(q.get("utm_source")), explicito = !!u;
    var m = (q.get("utm_medium") || "").toLowerCase();
    if (!u && q.get("gclid")) { u = "google"; m = m || "cpc"; explicito = true; }
    if (!u) {
      var h = "";
      try { h = new URL(document.referrer).hostname; } catch (e) {}
      if (h && h !== location.hostname) u = norm(h);
    }
    var guardado = "", gm = "";
    try { guardado = sessionStorage.getItem("zweb") || ""; gm = sessionStorage.getItem("zwebm") || ""; } catch (e) {}
    if (u && (explicito || !guardado)) {
      canal = u; medio = m;
      try { sessionStorage.setItem("zweb", u); sessionStorage.setItem("zwebm", m); } catch (e) {}
    } else {
      canal = guardado || u; medio = guardado ? gm : m;
    }
  } catch (e) {}
  if (!canal) return;
  function marcar(a) {
    try {
      var url = new URL(a.href, location.href);
      if (url.hostname !== "app.zentrocf.com" || url.searchParams.get("utm_source")) return;
      url.searchParams.set("utm_source", canal);
      if (medio && !url.searchParams.get("utm_medium")) url.searchParams.set("utm_medium", medio);
      a.href = url.toString();
    } catch (e) {}
  }
  function todas() {
    var l = document.querySelectorAll('a[href*="app.zentrocf.com"]');
    for (var i = 0; i < l.length; i++) marcar(l[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", todas); else todas();
  document.addEventListener("click", function (ev) {     // por si una liga se agrega después de cargar
    var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
    if (a) marcar(a);
  }, true);
})();
