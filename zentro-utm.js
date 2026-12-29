/* Zentro · de qué canal llegó la persona (13-nov-2026) y de qué página escribe (Daniel, 8-dic-2026: «sí, hazlo»).
   1) Toma ?utm_source= de la liga (o gclid de Google Ads); si no trae, el sitio del que llegó (Google, Bing, Instagram, Facebook,
      TikTok, ChatGPT...). Lo guarda mientras navega y se lo pasa a las ligas hacia app.zentrocf.com para que la App cuente la cita.
   2) A TODOS los botones de WhatsApp (wa.me/15672085577) les pone el mismo texto de siempre más la página y el canal:
      «Hola Zentro, quiero información (InBody gratis · Google)». El motor reconoce «Hola Zentro, quiero información» como Página web
      y con el paréntesis se sabe qué página y qué canal venden. Antes, los botones sin texto llegaban como «directo».
   3) Al tocar WhatsApp avisa a Google (dataLayer / gtag) para medir conversiones cuando exista la cuenta de Google Ads.
   No cambia el diseño. */
(function () {
  "use strict";
  var WA = "15672085577";
  var TEXTO = "Hola Zentro, quiero información";
  var PAGINAS = {
    "": "Inicio", "inbody-gratis": "InBody gratis", "hyrox-bosque-real": "HYROX", "entrenamiento-funcional-bosque-real": "Funcional",
    "calistenia-bosque-real": "Calistenia", "booty-camp-bosque-real": "Booty Camp", "gym-interlomas": "Interlomas",
    "gym-la-herradura": "La Herradura", "gym-huixquilucan": "Huixquilucan"
  };
  var NOMBRES = {
    google: "Google", bing: "Bing", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", chatgpt: "ChatGPT",
    perplexity: "Perplexity", gemini: "Gemini", copilot: "Copilot", claude: "Claude", youtube: "YouTube", whatsapp: "WhatsApp"
  };
  function norm(x) {
    x = String(x || "").toLowerCase();
    return /google/.test(x) ? "google" : /bing/.test(x) ? "bing" : /tiktok/.test(x) ? "tiktok" : /chatgpt|openai/.test(x) ? "chatgpt"
      : /perplexity/.test(x) ? "perplexity" : /gemini/.test(x) ? "gemini" : /copilot/.test(x) ? "copilot" : /claude/.test(x) ? "claude"
      : /instagram/.test(x) ? "instagram" : /facebook|fb\.com/.test(x) ? "facebook" : /youtube|youtu\.be/.test(x) ? "youtube"
      : /whatsapp/.test(x) ? "whatsapp" : "";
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

  // ---- 1) ligas a la App: llevan el canal (como antes)
  function marcarApp(a) {
    if (!canal) return;
    try {
      var url = new URL(a.href, location.href);
      if (url.hostname !== "app.zentrocf.com" || url.searchParams.get("utm_source")) return;
      url.searchParams.set("utm_source", canal);
      if (medio && !url.searchParams.get("utm_medium")) url.searchParams.set("utm_medium", medio);
      a.href = url.toString();
    } catch (e) {}
  }

  // ---- 2) botones de WhatsApp: el texto de siempre + (página · canal)
  function pagina() {
    var fija = document.documentElement.getAttribute("data-pagina"); if (fija) return fija;
    var p = location.pathname.replace(/^\/+|\/+$/g, "").split("/")[0].replace(/\.html$/, "");
    if (p === "index") p = "";
    return PAGINAS.hasOwnProperty(p) ? PAGINAS[p] : (p || "Inicio");
  }
  function nombreCanal() {
    if (!canal) return "Directo";
    var n = NOMBRES[canal] || canal;
    return canal === "google" && /cpc|paid|ads/.test(medio) ? "Google Ads" : n;
  }
  window.ZENTRO_WEB = function () { return { pagina: pagina(), canal: nombreCanal() }; };   // lo usa zentro-popup.js (29-dic-2026)
  function textoWa() {
    return TEXTO + " (" + pagina() + " · " + nombreCanal() + ")";
  }
  function marcarWa(a) {
    try {
      var url = new URL(a.href, location.href);
      if (!/(^|\.)wa\.me$/.test(url.hostname) || url.pathname.replace(/\//g, "") !== WA) return;
      var antes = url.searchParams.get("text") || "";   // página nueva: se respeta lo que sigue (nombre, meta, día y hora)
      url.searchParams.set("text", textoWa() + antes.replace(/^Hola Zentro, quiero información(\s*\([^)]*\))?/, ""));
      a.href = url.toString();
      a.setAttribute("data-zwa", "1");
    } catch (e) {}
  }

  // ---- 3) aviso a Google al tocar WhatsApp (sirve cuando exista la cuenta de Google Ads; hoy no hace nada visible)
  function avisar(a) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "whatsapp_click", pagina: pagina(), canal: nombreCanal() });
      if (typeof window.gtag === "function" && window.ZENTRO_GADS_CONV) {
        window.gtag("event", "conversion", { send_to: window.ZENTRO_GADS_CONV });
      }
    } catch (e) {}
  }

  function todas() {
    var l = document.querySelectorAll('a[href*="app.zentrocf.com"]');
    for (var i = 0; i < l.length; i++) marcarApp(l[i]);
    var w = document.querySelectorAll('a[href*="wa.me/"]');
    for (var j = 0; j < w.length; j++) marcarWa(w[j]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", todas); else todas();
  document.addEventListener("click", function (ev) {     // por si una liga se agrega después de cargar
    var a = ev.target && ev.target.closest ? ev.target.closest("a") : null;
    if (!a) return;
    marcarApp(a);
    if (/wa\.me\//.test(a.href)) { marcarWa(a); avisar(a); }
  }, true);
})();
