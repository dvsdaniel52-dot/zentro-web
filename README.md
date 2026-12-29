# Página web de Zentro Community Fitness

Sitio estático de zentrocf.com (GitHub Pages). El horario se lee en vivo de la app (`/api/public/schedule`).
Fotos: solo las de marca autorizadas y las del Muro de Resultados publicadas con permiso (`img/muro/`, webp de menos de 150 KB). Precios: ZentroFit $3,999 (no domiciliada), Reto $12,500, Anual $44,989.

Diseño (rediseño 8-dic-2026): la meta de cada página es que la persona pida información por WhatsApp (+1 567 208 5577) o aparte su InBody en la App.
- `zentro.css`: estilos compartidos de todas las páginas; fuentes propias en `fonts/` (Montserrat y Playfair Display itálica).
- `zentro.js`: movimiento sutil (aparece al bajar) y flechas del Muro. `zentro-utm.js`: canal y página en ligas de la App y de WhatsApp.
- Las páginas de zona (Interlomas, La Herradura, Huixquilucan) salen de `python _gen_zonas.py`, que toma menú, pie y bloques de `hyrox-bosque-real/index.html`.
- `zentro-popup.js` (29-dic-2026): pop up para quien se está yendo; InBody o clase muestra. Guarda el contacto en la App (`POST /api/public/popup`) y aparta en su agenda pública.
