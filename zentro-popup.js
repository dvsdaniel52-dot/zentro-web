/* Zentro · pop up para quien se está yendo (Daniel, 29-dic-2026): InBody sin costo o clase muestra.
   1) Deja celular y correo → se guarda en la App (Ventas → Leads, origen «Página web») aunque no llegue a escoger hora.
   2) Escoge día y hora en la agenda real de la App. 3) Queda apartado; la App manda su confirmación de siempre.
   Cuándo sale: solo al irse y una vez. En compu, cuando el cursor sale por arriba (a cerrar o cambiar de pestaña).
   En celular no hay cursor: cuando sube rápido de regreso después de haber leído, o cuando se fue a otra app y regresó.
   Nunca sale al llegar, ni a quien ya tocó WhatsApp o la agenda, ni a socios, ni mientras alguien escribe; una vez por visita y, si lo cierran, descansa 7 días.
   Para quitarlo: borrar la línea <script src="/zentro-popup.js…"> de las 9 páginas. En la App: backend/rutas_popup.py. */
(function () {
  "use strict";
  if (!window.HTMLDialogElement || !Element.prototype.attachShadow || !window.fetch) return;
  var API = "https://app.zentrocf.com/api/public/", APP = "https://app.zentrocf.com/", WA = "https://wa.me/15672085577";
  var DEBUTA = ["Functional Training", "Booty Camp"];                       // a qué clases va alguien nuevo (misma regla que la portada)
  var CLASE = { "Functional Training": "Funcional" }, COACH = { Mauricio: "Mau" };
  var OFERTAS = {
    "inbody": { n: "InBody", d: "20 minutos: tu grasa y tu músculo." },
    "clase-muestra": { n: "Clase muestra", d: "Entrenas con coach, a tu nivel." }
  };
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var DIA_MS = 864e5, e = { oferta: "", tel: "", correo: "", dias: [], vistos: 0, horas: {}, dia: "", hora: "", primero: {}, vuelta: 0 };

  // ---------------------------------------------------------------- memoria del navegador (si no hay, sigue sin ella)
  function lee() { try { return JSON.parse(localStorage.getItem("zpopup")) || {}; } catch (_) { return {}; } }
  function anota(q, dias) { try { localStorage.setItem("zpopup", JSON.stringify({ q: q, hasta: Date.now() + dias * DIA_MS })); } catch (_) {} }
  function visto(pon) { try { if (pon) sessionStorage.setItem("zpopup", "1"); return sessionStorage.getItem("zpopup") === "1"; } catch (_) { return false; } }   // una vez por visita, aunque cambie de página
  var salio = lee().hasta > Date.now() || visto();
  if (salio) return;

  // ---------------------------------------------------------------- la App
  function real(ruta, cuerpo) {
    var alto = new AbortController(), reloj = setTimeout(function () { alto.abort(); }, 12000);
    return fetch(API + ruta, cuerpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo), signal: alto.signal } : { signal: alto.signal })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.ok) return d;
          var x = d.detail, err = new Error(typeof x === "string" ? x : (x && x.message) || "");
          err.estado = r.status; err.codigo = x && x.code; throw err;
        });
      }).finally(function () { clearTimeout(reloj); });
  }
  function pide(ruta, cuerpo) { return (window.ZENTRO_POPUP_PRUEBA || real)(ruta, cuerpo); }   // PRUEBA: el boceto, sin App
  function horasDe(oferta, dia) {
    return pide("agenda/" + oferta + "/slots?day=" + dia).then(function (r) {
      return r.slots.filter(function (x) { return oferta !== "clase-muestra" || DEBUTA.indexOf(x.label) >= 0; });
    });
  }

  // ---------------------------------------------------------------- fechas en hora de México
  function hoy() { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch (_) { return ""; } }
  function fecha(s) { var p = s.slice(0, 10).split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function h12(s) { var h = +s.slice(11, 13), m = s.slice(14, 16); return (h % 12 || 12) + ":" + m + (h < 12 ? " am" : " pm"); }
  function largo(s) { var f = fecha(s); return s.slice(0, 10) === hoy() ? "hoy" : DIAS[f.getDay()] + " " + f.getDate() + " de " + MES[f.getMonth()]; }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function de() { return (window.ZENTRO_WEB && window.ZENTRO_WEB()) || { pagina: "Inicio", canal: "Directo" }; }
  function avisa(ev) { try { (window.dataLayer = window.dataLayer || []).push({ event: ev, oferta: e.oferta, pagina: de().pagina, canal: de().canal }); } catch (_) {} }
  function wa() {
    var d = de(), que = e.oferta === "inbody" ? "mi InBody" : "la clase muestra";
    return WA + "?text=" + encodeURIComponent("Hola Zentro, quiero información (" + d.pagina + " · " + d.canal + "). ¿Qué horas hay para " + que + "?");
  }

  // ---------------------------------------------------------------- cómo se ve
  var CSS = ":host{all:initial}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}" +
    "dialog{width:min(460px,calc(100vw - 24px));max-width:none;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);margin:auto;padding:0;border:0;border-radius:8px;background:#1f1f1f;color:#f2ede2;font:16px/1.45 Montserrat,'Segoe UI',Helvetica,Arial,sans-serif;overflow:auto;overscroll-behavior:contain;box-shadow:0 30px 70px -20px #000}" +
    "dialog::backdrop{background:rgba(15,20,23,.78)}dialog[open]{animation:zp .28s ease-out}@keyframes zp{from{opacity:0;transform:translateY(22px)}}" +
    ".enc{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;background:#f2ede2;color:#1f1f1f;padding:4px 4px 4px 20px;font:700 21px/1.1 Oswald,Montserrat,sans-serif;text-transform:uppercase}" +
    ".x{width:48px;height:48px;border:0;background:none;color:#1f1f1f;cursor:pointer;display:grid;place-items:center}.x svg{width:22px;height:22px}" +
    ".c{padding:18px 20px 20px}h2{margin:0;text-wrap:balance;font-size:clamp(22px,6.4vw,27px);line-height:1.08;font-weight:800;letter-spacing:-.02em;color:#fff;outline:0}p{margin:0}.s{margin-top:6px;color:#d5d0c4}" +
    "fieldset{border:0;margin:14px 0 0;padding:0}.v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.op{display:grid;gap:8px}.op label{display:grid;grid-template-columns:22px 1fr;gap:2px 12px;align-items:start;padding:9px 14px;border:2px solid #56595b;border-radius:6px;cursor:pointer}" +
    ".op label.si{border-color:#c8a951;background:#2b2820}.op input{width:20px;height:20px;margin:2px 0 0;accent-color:#c8a951}.op b{font-size:18px;color:#fff}.op small{grid-column:2;font-size:15px;color:#d5d0c4}.op i{grid-column:2;font-style:normal;font-weight:600;font-size:15px;color:#e3c66f}" +
    ".f{display:block;margin:11px 0 4px;font-weight:600;font-size:15px}.in{width:100%;min-height:50px;padding:10px 14px;border:2px solid #fff;border-radius:6px;background:#fff;color:#1f1f1f;font:inherit;font-size:17px}.in[aria-invalid=true]{border-color:#f08a80}" +
    ".ch{display:grid;grid-template-columns:24px 1fr;gap:10px;margin:14px 0 0;font-size:14px;color:#d5d0c4;cursor:pointer}.ch input{width:22px;height:22px;margin:0;accent-color:#c8a951}a{color:inherit;text-underline-offset:3px}" +
    ".b{width:100%;min-height:56px;margin-top:16px;padding:12px 18px;border:0;border-radius:6px;background:#c8a951;color:#171305;box-shadow:0 4px 0 #8b722b;font:800 17px/1.2 Montserrat,'Segoe UI',sans-serif;cursor:pointer;text-align:center;text-decoration:none;display:block}.b[disabled]{opacity:.55;cursor:default}" +
    ".no{display:block;margin:6px auto -8px;min-height:44px;padding:8px 14px;border:0;background:none;color:#d5d0c4;font:inherit;font-size:15px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}" +
    ".er{margin-top:12px;padding:10px 12px;border-radius:6px;background:#fbe4e1;color:#7d211a;font-size:15px}.hp{position:absolute;left:-9999px}" +
    ".ds{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.ds button,.hs button{border:2px solid #56595b;border-radius:6px;background:none;color:#fff;font:600 15px/1.2 Montserrat,'Segoe UI',sans-serif;cursor:pointer;min-height:48px;padding:8px 12px}.ds button[aria-pressed=true],.hs button[aria-pressed=true]{background:#f2ede2;border-color:#f2ede2;color:#1f1f1f}" +
    ".hs{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin-top:14px}.hs.cl{grid-template-columns:repeat(2,minmax(0,1fr))}.hs small{display:block;font-weight:400;font-size:14px;margin-top:2px}.t{margin-top:18px;font-weight:600}" +
    ".z{display:grid;grid-template-columns:repeat(5,1fr);height:6px}.z i:nth-child(1){background:#4a90d9}.z i:nth-child(2){background:#5aa05a}.z i:nth-child(3){background:#e0a92e}.z i:nth-child(4){background:#e07a26}.z i:nth-child(5){background:#cf3b3b}" +
    ".q{margin:14px 0;padding:14px 16px;border-radius:6px;background:#f2ede2;color:#1f1f1f;font-weight:800;font-size:20px;line-height:1.25}.q span{display:block;font-weight:400;font-size:15px;margin-top:4px}.l{margin-top:12px;font-size:15px;color:#d5d0c4}" +
    ":focus-visible{outline:3px solid #c8a951;outline-offset:2px}h2:focus-visible{outline:0}.enc :focus-visible{outline-color:#1f1f1f;outline-offset:-6px}@media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}";

  var casa, raiz, caja, cuerpo, abierto = false, antes = "";
  function $(s) { return raiz.querySelector(s); }
  function $$(s) { return [].slice.call(raiz.querySelectorAll(s)); }

  function pon(html) { cuerpo.innerHTML = html; caja.scrollTop = 0; var h = $("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function falla(t, campo) {
    var p = $("#er"); p.innerHTML = t; p.hidden = false;
    $$(".in").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    if (campo) { $(campo).setAttribute("aria-invalid", "true"); $(campo).focus(); } else if (p.scrollIntoView) p.scrollIntoView({ block: "nearest" });
  }
  function sinApp() { return 'No pudimos conectar con la agenda. <a href="' + esc(wa()) + '" target="_blank" rel="noopener">Escríbenos por WhatsApp</a> y te decimos las horas.'; }
  function mensaje(err) { return err && err.estado && err.estado < 500 && err.message ? esc(err.message) : sinApp(); }

  // ---------------------------------------------------------------- 1. Sus datos
  function paso1() {
    pon('<h2>Tu primera visita, sin costo</h2><form novalidate>' +
      '<fieldset><legend class="v">¿Qué te gustaría apartar?</legend><div class="op">' + Object.keys(OFERTAS).map(function (k) {
        return '<label class="' + (k === e.oferta ? "si" : "") + '"><input type="radio" name="o" value="' + k + '"' + (k === e.oferta ? " checked" : "") + "><b>" + OFERTAS[k].n + "</b><small>" + OFERTAS[k].d + '</small><i data-p="' + k + '" hidden></i></label>';
      }).join("") + "</div></fieldset>" +
      '<label class="f" for="t">Celular</label><input class="in" id="t" type="tel" inputmode="tel" autocomplete="tel" placeholder="55 1234 5678" value="' + esc(e.tel) + '">' +
      '<label class="f" for="m">Correo</label><input class="in" id="m" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="tucorreo@ejemplo.com" value="' + esc(e.correo) + '">' +
      '<div class="hp" aria-hidden="true"><label>No llenar <input id="w" tabindex="-1" autocomplete="off"></label></div>' +
      '<label class="ch"><input type="checkbox" id="a"' + (e.acepto ? " checked" : "") + '><span>Acepto el <a href="/aviso-de-privacidad.html" target="_blank" rel="noopener">aviso de privacidad</a> y que Zentro me contacte por WhatsApp, llamada o correo, también con promociones.</span></label>' +
      '<p class="er" id="er" role="alert" hidden></p><button class="b" type="submit">Ver las horas libres</button></form><button class="no" type="button" data-no>No, gracias</button>');
    primeros();
    $$("[name=o]").forEach(function (r) { r.addEventListener("change", function () { e.oferta = r.value; $$(".op label").forEach(function (l) { l.className = l.contains(r) ? "si" : ""; }); }); });
    $("form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var t = $("#t").value.replace(/\D/g, "").replace(/^521?(?=\d{10}$)/, ""), m = $("#m").value.trim().toLowerCase(), boton = $(".b");
      e.tel = $("#t").value; e.correo = m;
      if (!/^[1-9]\d{9}$/.test(t)) return falla("Escribe tu celular a 10 dígitos.", "#t");
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(m)) return falla("Revisa tu correo.", "#m");
      if (!$("#a").checked) { falla("Acepta el aviso de privacidad para seguir."); $("#a").focus(); return; }
      e.tel = t; e.acepto = true; boton.disabled = true; boton.textContent = "Un momento…";
      var d = de();
      pide("popup", { oferta: e.oferta, telefono: t, correo: m, accept_privacy: true, pagina: d.pagina, canal: d.canal, website: $("#w").value || null })
        .then(function () { anota("contacto", 30); avisa("popup_contacto"); paso2(); })
        .catch(function (err) { boton.disabled = false; boton.textContent = "Ver las horas libres"; falla(mensaje(err)); });
    });
  }
  function primeros() {      // «Primer lugar: …», solo si la App ya contestó
    $$("[data-p]").forEach(function (i) { var x = e.primero[i.getAttribute("data-p")]; i.hidden = !x; if (x) i.textContent = "Primer lugar: " + largo(x) + ", " + h12(x); });
  }

  // ---------------------------------------------------------------- 2. Día y hora, de la agenda de la App
  function paso2() {
    var vuelta = ++e.vuelta;
    e.dias = []; e.vistos = 0; e.horas = {}; e.dia = e.hora = "";
    pon('<h2>Escoge tu día y tu hora</h2><p class="s">' + OFERTAS[e.oferta].n + ", sin costo.</p>" + (e.oferta === "inbody" ? '<p class="l">Si usas marcapasos o estás embarazada, escríbenos antes de apartar.</p>' : "") +
      '<div id="z" aria-live="polite"><p class="t">Buscando las horas libres…</p></div><form novalidate hidden><label class="f" for="n">Tu nombre y apellido</label><input class="in" id="n" autocomplete="name" value="' + esc(nombre()) + '">' +
      '<p class="er" id="er" role="alert" hidden></p><button class="b" type="submit">Apartar</button></form><button class="no" type="button" data-atras>Cambiar mis datos</button>' +
      '<p class="l" id="otra" hidden>¿No te queda ninguna? <a href="' + esc(wa()) + '" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p>');
    $("[data-atras]").addEventListener("click", paso1);
    $("form").addEventListener("submit", aparta);
    var h = hoy(), a = +h.slice(0, 4), m = +h.slice(5, 7), sig = m === 12 ? (a + 1) + "-01" : a + "-" + ("0" + (m + 1)).slice(-2);
    Promise.all([h.slice(0, 7), sig].map(function (x) { return pide("agenda/" + e.oferta + "/month?m=" + x); }))
      .then(function (r) { e.dias = r[0].days.concat(r[1].days); return mas(vuelta); })
      .catch(function () { if (vuelta === e.vuelta) $("#z").innerHTML = '<p class="er">' + sinApp() + "</p>"; });
  }
  function nombre() { var n = document.getElementById("nombre"); return e.nombre || (n && n.value.trim()) || ""; }
  function mas(vuelta) {     // de 5 en 5 días, y solo los que de verdad tienen hora
    var L = e.dias.slice(e.vistos, e.vistos + 5); e.vistos += L.length;
    return Promise.all(L.map(function (d) { return horasDe(e.oferta, d).then(function (x) { if (x.length) e.horas[d] = x; }); })).then(function () {
      if (vuelta !== e.vuelta) return;
      if (!Object.keys(e.horas).length && e.vistos < e.dias.length) return mas(vuelta);
      if (!e.dia) e.dia = Object.keys(e.horas).sort()[0] || "";
      horas();
    });
  }
  function horas() {
    var D = Object.keys(e.horas).sort(), clase = e.oferta === "clase-muestra";
    $("#otra").hidden = false;
    if (!D.length) { $("form").hidden = true; $("#z").innerHTML = '<p class="t">Por ahora no hay horas libres en la agenda.</p>'; return; }
    $("#z").innerHTML = '<div class="ds" role="group" aria-label="Día">' + D.map(function (d) { var f = fecha(d); return '<button type="button" data-d="' + d + '" aria-pressed="' + (d === e.dia) + '">' + (d === hoy() ? "Hoy" : mayus(DIAS[f.getDay()].slice(0, 3)) + " " + f.getDate() + " " + MES[f.getMonth()].slice(0, 3)) + "</button>"; }).join("") +
      (e.vistos < e.dias.length ? '<button type="button" id="mas">Más días</button>' : "") + '</div><p class="t">' + mayus(largo(e.dia)) + '</p><div class="hs' + (clase ? " cl" : "") + '" role="group" aria-label="Hora">' +
      e.horas[e.dia].map(function (x) { return '<button type="button" data-h="' + esc(x.starts_at) + '" aria-pressed="' + (x.starts_at === e.hora) + '">' + h12(x.starts_at) + (x.label ? "<small>" + esc(CLASE[x.label] || x.label) + (x.coach ? " con " + esc(COACH[x.coach] || x.coach) : "") + "</small>" : "") + "</button>"; }).join("") + "</div>";
    $$("[data-d]").forEach(function (b) { b.addEventListener("click", function () { e.dia = b.getAttribute("data-d"); e.hora = ""; horas(); $('[data-d="' + e.dia + '"]').focus(); }); });
    $$("[data-h]").forEach(function (b) { b.addEventListener("click", function () { e.hora = b.getAttribute("data-h"); horas(); $('[data-h="' + e.hora + '"]').focus({ preventScroll: true }); }); });
    if ($("#mas")) $("#mas").addEventListener("click", function () { var b = this; b.disabled = true; b.textContent = "Buscando…"; mas(e.vuelta).catch(function () { horas(); }); });
    $("form").hidden = !e.hora; if (e.hora) $(".b").textContent = "Apartar " + largo(e.hora) + ", " + h12(e.hora);
  }
  function aparta(ev) {
    ev.preventDefault();
    var n = $("#n").value.replace(/\s+/g, " ").trim(), boton = $(".b"), dia = e.dia;
    e.nombre = n;
    if (n.length < 3) return falla("Escribe tu nombre y apellido.", "#n");
    boton.disabled = true; boton.textContent = "Apartando…";
    pide("agenda/" + e.oferta + "/book", { starts_at: e.hora, name: n, phone: e.tel, email: e.correo, accept_privacy: true, src: "web-popup", utm: de().canal })
      .then(function (r) { anota("cita", 90); avisa("popup_cita"); paso3(r); })
      .catch(function (err) {
        boton.disabled = false;
        if (err.codigo === "taken") {            // se la ganaron: se quita y se vuelve a leer ese día
          e.hora = "";
          horasDe(e.oferta, dia).then(function (x) { if (x.length) e.horas[dia] = x; else { delete e.horas[dia]; e.dia = Object.keys(e.horas).sort()[0] || ""; } }).catch(function () {})
            .then(function () { horas(); $("#z").insertAdjacentHTML("afterbegin", '<p class="er" role="alert">' + mensaje(err) + "</p>"); caja.scrollTop = 0; });
          return;
        }
        boton.textContent = "Apartar " + largo(e.hora) + ", " + h12(e.hora); falla(mensaje(err));
      });
  }

  // ---------------------------------------------------------------- 3. Listo
  function paso3(r) {
    var b = r.booking || {}, f = largo(e.hora);
    pon("<h2>Listo, " + esc(e.nombre.split(" ")[0]) + '</h2><p class="q">' + mayus(f) + ", " + h12(e.hora) + "<span>" + OFERTAS[e.oferta].n + (b.class_type ? ": " + esc(CLASE[b.class_type] || b.class_type) : "") + ", sin costo. Piso R, Plaza Trípode, Bosque Real.</span></p>" +
      "<p>" + (e.oferta === "inbody" ? "No comas en las 2 horas previas ni entrenes antes de medirte. " : "Trae agua y toalla. ") + "Llega 10 minutos antes, con ropa cómoda.</p>" +
      '<p class="l">Te mandamos la confirmación a ' + esc(e.correo) + " y por WhatsApp." + (r.token ? ' ¿Cambio de planes? <a href="' + APP + "agenda/c/" + encodeURIComponent(r.token) + '" target="_blank" rel="noopener">Cambia o cancela aquí</a>.' : "") + '</p><button class="b" type="button" data-no>Cerrar</button>');
  }

  // ---------------------------------------------------------------- abrir y cerrar
  function monta() {
    casa = document.createElement("div"); casa.id = "zentro-popup"; raiz = casa.attachShadow({ mode: "open" });
    raiz.innerHTML = "<style>" + CSS + '</style><dialog aria-label="Aparta tu primera visita"><div class="enc"><span>Antes de irte</span><button class="x" type="button" data-no aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="c"></div><div class="z" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></dialog>';
    document.body.appendChild(casa); caja = $("dialog"); cuerpo = $(".c");
    raiz.addEventListener("click", function (ev) { if (ev.target === caja || (ev.target.closest && ev.target.closest("[data-no]"))) caja.close(); });
    caja.addEventListener("close", function () { abierto = false; document.documentElement.style.overflow = antes; if (!(lee().hasta > Date.now())) anota("cerro", 7); });
  }
  function abre() {
    if (abierto) return;
    if (!casa) monta();
    abierto = salio = true; visto(true); e.oferta = e.oferta || preferida(); paso1();
    antes = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    caja.showModal(); $("h2").focus({ preventScroll: true }); avisa("popup_visto");
  }
  function preferida() {     // viene marcada la de su página; si no, la que tenga lugar más pronto
    var p = de().pagina, i = e.primero.inbody, c = e.primero["clase-muestra"];
    return p === "InBody gratis" ? "inbody" : p !== "Inicio" ? "clase-muestra" : i && (!c || i <= c) ? "inbody" : "clase-muestra";
  }
  window.ZENTRO_POPUP = { abre: abre };

  // ---------------------------------------------------------------- cuándo sale
  var listo = false, ocupado = false, toque = 0, maximo = 0, rastro = [], fuera = 0;
  function sale() {
    var a = document.activeElement;
    if (!listo || salio || ocupado || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
    abre();
  }
  document.addEventListener("click", function (ev) {
    toque = Date.now();
    var a = ev.target.closest && ev.target.closest("a[href]"); if (!a) return;
    if (/^https:\/\/app\.zentrocf\.com\/?(\?|$)/.test(a.href)) { ocupado = true; anota("socio", 180); }       // «Soy miembro»
    else if (/wa\.me\/|app\.zentrocf\.com\/agenda/.test(a.href)) { ocupado = true; anota("escribio", 7); }     // ya va en camino
  }, true);
  function compu() { return window.matchMedia("(hover:hover) and (pointer:fine)").matches; }
  document.addEventListener("mouseout", function (ev) {
    if (!ev.relatedTarget && ev.clientY <= 0 && compu()) sale();
  });
  window.addEventListener("scroll", function () {
    if (compu()) return;
    var y = window.scrollY, t = Date.now(); maximo = Math.max(maximo, y);
    rastro.push([t, y]); while (rastro.length && t - rastro[0][0] > 400) rastro.shift();
    // subió casi una pantalla en menos de medio segundo, con el dedo (no por tocar un botón que mueve la página)
    var abajo = Math.max.apply(null, rastro.map(function (r) { return r[1]; }));      // lo más abajo de ese medio segundo
    if (maximo > innerHeight * 1.5 && abajo - y > innerHeight * .8 && t - toque > 1500) sale();
  }, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") fuera = Date.now(); else if (!compu() && fuera && Date.now() - fuera > 3000) sale();
  });
  setTimeout(function () {
    listo = true;
    Object.keys(OFERTAS).forEach(function (k) {     // la primera hora libre de cada una, para decirla en el pop up
      pide("agenda/" + k).then(function (r) { return r.next_available && horasDe(k, r.next_available); })
        .then(function (x) { if (x && x.length) { e.primero[k] = x[0].starts_at; if (abierto && $("[data-p]")) primeros(); } }).catch(function () {});
    });
  }, 5000);
})();
