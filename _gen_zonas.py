#!/usr/bin/env python3
"""Genera las páginas por zona (SEO local): gym cerca de Interlomas, La Herradura y en Huixquilucan.
Toma el diseño (hoja de estilos y fuentes, menú, pie, botón fijo de WhatsApp, Muro de Resultados y «Qué pasa cuando
escribes») de hyrox-bosque-real/index.html, para que todas las páginas se vean igual. Correr: python _gen_zonas.py
Rediseño 8-dic-2026: la meta de cada página es que la persona pida información por WhatsApp.
21-dic-2026: texto, ruta, horario y preguntas propios de cada zona (para Google)."""
import json, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = open(os.path.join(AQUI, "hyrox-bosque-real", "index.html"), encoding="utf-8").read()


def entre(a, b):
    return BASE[BASE.index(a):BASE.index(b) + len(b)]


ESTILO = entre("<!--diseño-->", "<!--/diseño-->")
MENU = entre('<header class="nav">', "</header>")
PRUEBA = entre("<!--prueba-->", "<!--/prueba-->")
PASOS = entre("<!--pasos-->", "<!--/pasos-->")
PIE = BASE[BASE.index("</main>") + len("</main>"):]
WA = re.search(r'<a class="btn wa" href="https://wa\.me/15672085577[^"]*" target="_blank" rel="noopener">[^<]*</a>', BASE).group(0)

GYM = {"@type": "ExerciseGym", "@id": "https://zentrocf.com/#gym", "name": "Zentro Community Fitness",
       "url": "https://zentrocf.com/", "telephone": "+52 55 8541 8713",
       "address": {"@type": "PostalAddress", "streetAddress": "Blvd. Bosque Real 85, Plaza Trípode, Piso R",
                   "addressLocality": "Huixquilucan", "addressRegion": "Estado de México", "postalCode": "52774",
                   "addressCountry": "MX"}}

# 21-dic-2026: cada zona con texto propio (antes eran 85-90% iguales y Google las puede tomar como copias).
# Distancias y tiempos: Google Maps, lunes 21-dic-2026 por la tarde (con tráfico normal de esa hora).
ZONAS = [
    {"slug": "gym-interlomas", "zona": "Interlomas", "h1a": "Gym cerca", "h1b": "de Interlomas",
     "title": "Gym en Bosque Real, a 8 km de Interlomas | Clases con coach · Zentro",
     "desc": "Gimnasio a unos 8 km de Interlomas, por el Viaducto Bosque Real: Functional Training, HYROX y Calistenia con coach en grupos chicos. Valet sin costo e InBody gratis.",
     "sub": "Si vives o trabajas en Interlomas, Zentro te queda a unos 8 km, dentro de Bosque Real. Entrenas en grupos chicos, con un coach que sabe tu nombre, y mides tu avance con InBody.",
     "ruta": [("Desde", "Centro Comercial Interlomas"), ("Distancia", "8 a 9 km"), ("En coche", "unos 17 minutos, según Google Maps"),
              ("Por", "el Viaducto Bosque Real–Interlomas y el Blvd. Bosque Real"), ("Llegas a", "Plaza Trípode, junto al Hospital NOOR. Zentro está en el Piso R")],
     "horas": "Si trabajas en Interlomas, entrena antes de la oficina: la clase de HYROX de las 5:40 y la de Functional de las 6:00 terminan antes de las 7:15. En la tarde hay a las 17:00, 18:10 y 19:20.",
     "faq": [("¿Zentro está en Interlomas?", "No: estamos dentro de Bosque Real, en Plaza Trípode (Blvd. Bosque Real 85), a unos 8 km del Centro Comercial Interlomas. Según Google Maps son unos 17 minutos en coche por el Viaducto Bosque Real."),
             ("¿Puedo entrenar antes o después de la oficina?", "Sí. Entre semana hay clase desde las 5:40 y hasta las 19:20. Las de 5:40 y 6:00 terminan antes de las 7:15, y en la tarde hay a las 17:00, 18:10 y 19:20."),
             ("¿Hay clases de HYROX cerca de Interlomas?", "Sí. En Zentro hay HYROX con coach de lunes a viernes a las 5:40, 8:00 y 18:10: carrera y estaciones como sled, SkiErg, remo y wall balls.")]},
    {"slug": "gym-la-herradura", "zona": "La Herradura", "h1a": "Gym cerca", "h1b": "de La Herradura",
     "title": "Gym en Bosque Real, a 10 km de La Herradura | Clases con coach · Zentro",
     "desc": "Gimnasio a unos 10 km de La Herradura, por el Blvd. Bosque Real: clases con coach en grupos chicos, en la mañana y en la tarde. Estacionamiento sin costo e InBody gratis.",
     "sub": "Si vives en La Herradura, Zentro te queda a unos 10 km por el Blvd. Bosque Real. Clases en grupos chicos para cualquier nivel, con un coach que ajusta cada ejercicio a ti.",
     "ruta": [("Desde", "Paseo de la Herradura"), ("Distancia", "9.5 a 10 km"), ("En coche", "unos 18 minutos, según Google Maps"),
              ("Por", "el Blvd. Bosque Real"), ("Llegas a", "Plaza Trípode, junto al Hospital NOOR. Zentro está en el Piso R")],
     "horas": "Si prefieres entrenar a media mañana: Functional Training a las 8:30 y 9:45, y a las 9:00 Calistenia (lunes, miércoles y viernes) o Booty Camp (martes y jueves).",
     "faq": [("¿Zentro está en La Herradura?", "No: estamos dentro de Bosque Real, en Plaza Trípode, a unos 10 km de Paseo de la Herradura por el Blvd. Bosque Real. Según Google Maps son unos 18 minutos en coche."),
             ("¿Hay clases a media mañana?", "Sí. Functional Training a las 8:30 y a las 9:45, y a las 9:00 Calistenia (lunes, miércoles y viernes) o Booty Camp (martes y jueves)."),
             ("¿Necesito experiencia?", "No. Las clases son para cualquier nivel: el coach ajusta cargas y ejercicios a ti desde el primer día.")]},
    {"slug": "gym-huixquilucan", "zona": "Huixquilucan", "h1a": "Gym en", "h1b": "Huixquilucan",
     "title": "Gym en Bosque Real, Huixquilucan | Gimnasio con coach · Zentro",
     "desc": "Gym en Huixquilucan, dentro de Bosque Real (Plaza Trípode, Piso R): clases con coach en grupos chicos de lunes a sábado. InBody y clase muestra sin costo.",
     "sub": "Zentro es un gym boutique en Huixquilucan, dentro de Bosque Real. Si vives en Bosque Real, nos tienes en la misma zona; si vienes de Interlomas, La Herradura o Tecamachalco, llegas por el Blvd. Bosque Real.",
     "ruta": [("Dirección", "Blvd. Bosque Real 85, Plaza Trípode, Piso R"), ("Referencia", "junto al Hospital NOOR"),
              ("Desde Interlomas", "8 a 9 km, unos 17 minutos (Google Maps)"), ("Desde La Herradura", "9.5 a 10 km, unos 18 minutos (Google Maps)"),
              ("Estacionamiento", "valet de Plaza Trípode, sin costo si dices que vienes a Zentro")],
     "horas": "Entre semana hay clase desde las 5:40 y hasta las 19:20; los sábados, a las 7:30 y 9:00. El domingo está cerrado.",
     "faq": [("¿En qué parte de Huixquilucan está Zentro?", "Dentro de Bosque Real, en Plaza Trípode (Blvd. Bosque Real 85, Piso R), junto al Hospital NOOR. Queda cerca de Interlomas, La Herradura y Tecamachalco."),
             ("¿Qué clases hay?", "Functional Training (la clase base), HYROX, Calistenia y Booty Camp. Todas con coach y en grupos chicos."),
             ("¿Abren el fin de semana?", "El sábado hay clase a las 7:30 y a las 9:00. El domingo está cerrado.")]},
]
FAQ_COMUN = [("¿Cómo empiezo?", "Con tu InBody gratis (unos 20 minutos) o con una clase muestra sin costo. Los dos se agendan en un minuto en la App Zentro, sin crear cuenta.")]


def pagina(z):
    url = f"https://zentrocf.com/{z['slug']}/"
    faqs = z["faq"] + FAQ_COMUN
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": z["title"], "description": z["desc"], "url": url, "about": GYM},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Inicio", "item": "https://zentrocf.com/"},
            {"@type": "ListItem", "position": 2, "name": f"{z['h1a']} {z['h1b']}", "item": url}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}]}
    filas_ruta = "\n        ".join(f"<tr><td>{k}</td><td>{v}</td></tr>" for k, v in z["ruta"])
    faq_html = "\n".join(f"      <details><summary>{q}</summary><p>{a}</p></details>" for q, a in faqs)
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{z['title']}</title>
<meta name="description" content="{z['desc']}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{z['title']}">
<meta property="og:description" content="{z['desc']}">
<meta property="og:image" content="https://zentrocf.com/img/portada.jpg">
<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#1B2227">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/img/icon-512.png">
{ESTILO}
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
</script>
</head>
<body>
{MENU}

<main>
<section class="hero">
  <div class="inner hero-grid">
    <div>
      <p class="crumbs"><a href="/">Inicio</a> / {z['zona']}</p>
      <h1><span class="where">Gym en Bosque Real · Plaza Trípode</span><span class="a">{z['h1a']}</span><span class="b">{z['h1b']}</span></h1>
      <p class="sub">{z['sub']}</p>
      <div class="ctas">
        {WA}
        <a class="btn ghost" href="https://app.zentrocf.com/agenda/inbody" target="_blank" rel="noopener">Agenda tu InBody gratis</a>
      </div>
      <p class="micro"><span>El InBody y la clase muestra no cuestan nada.</span><span>Te contestamos al momento por WhatsApp</span></p>
    </div>
    <figure class="hero-fig retrato"><img src="/img/portada.jpg" width="720" height="844" fetchpriority="high" alt="Clase en Zentro Community Fitness, gym en Bosque Real cerca de {z['zona']}"></figure>
  </div>
</section>

{PRUEBA}

<section class="claro">
  <div class="inner">
    <p class="label">Qué entrenas</p>
    <h2>Cuatro clases,<em>un coach contigo</em></h2>
    <p class="lede">Todas las clases son en grupos chicos y para cualquier nivel. Empiezas con tu InBody para saber tu punto de partida y lo repetimos a las 6 semanas.</p>
    <nav class="others" aria-label="Clases">
        <a href="/entrenamiento-funcional-bosque-real/">Functional Training</a>
        <a href="/hyrox-bosque-real/">HYROX</a>
        <a href="/calistenia-bosque-real/">Calistenia</a>
        <a href="/booty-camp-bosque-real/">Booty Camp</a>
        <a href="/inbody-gratis/">InBody gratis</a>
    </nav>
    <div class="cta-fin">
      {WA}
      <p>¿No sabes qué clase te conviene? <b>Pregúntanos</b> y te recomendamos según tu meta.</p>
    </div>
  </div>
</section>

<section>
  <div class="inner">
    <div class="two">
      <div>
        <p class="label">Horario</p>
        <h2>Antes o después<em>de tu día</em></h2>
        <table class="hours" aria-label="Horario" style="margin-top:30px">
        <tr><td>Functional Training</td><td>L-V 6:00 · 7:15 · 8:30 · 9:45 · 17:00 · 19:20<br>Sáb 7:30 · 9:00</td></tr>
        <tr><td>HYROX</td><td>L-V 5:40 · 8:00 · 18:10</td></tr>
        <tr><td>Calistenia</td><td>Lun, mié y vie 7:00 · 9:00</td></tr>
        <tr><td>Booty Camp</td><td>Mar y jue 7:00 · 9:00</td></tr>
        </table>
        <p class="lede" style="margin-top:18px">{z['horas']}</p>
      </div>
      <div>
        <p class="label">Cómo llegar desde {z['zona']}</p>
        <h2>Plaza Trípode<em>dentro de Bosque Real</em></h2>
        <table class="hours" aria-label="Cómo llegar desde {z['zona']}" style="margin-top:30px">
        {filas_ruta}
        </table>
        <p class="lede" style="margin-top:18px">Dile al valet que vienes a Zentro y no pagas estacionamiento.</p>
        <div class="ctas">{WA}<a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=Zentro+Community+Fitness+Bosque+Real" target="_blank" rel="noopener">Abrir en Google Maps</a></div>
      </div>
    </div>
  </div>
</section>

{PASOS}

<section class="claro">
  <div class="inner">
    <p class="label">Preguntas frecuentes</p>
    <h2>Antes de venir</h2>
    <div class="faq">
{faq_html}
    </div>
    <div class="cta-fin">
      {WA}
      <p>¿Otra pregunta? <b>Escríbenos</b>, te contestamos al momento.</p>
    </div>
  </div>
</section>

<section>
  <div class="inner two" style="margin-top:0">
    <div>
      <p class="label">Contacto</p>
      <h2>Zentro Community<em>Fitness</em></h2>
      <div class="ctas">{WA}</div>
    </div>
    <div class="contact">
      <p><small>Dirección</small>Blvd. Bosque Real 85, Plaza Trípode, Piso R, Bosque Real, Huixquilucan, Edo. de México, 52774</p>
      <p><small>Referencia</small>Junto al Hospital NOOR. Dile al valet que vienes a Zentro y no pagas estacionamiento.</p>
      <p><small>Cerca de</small>Interlomas, La Herradura, Tecamachalco y Huixquilucan</p>
      <p><small>WhatsApp</small>+1 567 208 5577</p>
        <p><small>Llamadas</small>55 8541 8713</p>
    </div>
  </div>
</section>
</main>{PIE}"""


for z in ZONAS:
    os.makedirs(os.path.join(AQUI, z["slug"]), exist_ok=True)
    open(os.path.join(AQUI, z["slug"], "index.html"), "w", encoding="utf-8", newline="\n").write(pagina(z))
    print("ok", z["slug"])
