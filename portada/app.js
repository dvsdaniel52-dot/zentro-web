{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
$('#letras').media = 'all'; // las letras de gis no detienen que abra la página
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fecha = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const h12 = h => { const [a, b] = h.split(':').map(Number); return `${a > 12 ? a - 12 : a}:${String(b).padStart(2, '0')} ${a < 12 ? 'am' : 'pm'}`; };
const limpia = v => { const n = v.replace(/[^\p{L}\p{M} '’-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 14).trimEnd(); return n && n[0].toUpperCase() + n.slice(1); };
const F = 'Functional Training', H = 'Hyrox', G = 'Booty Camp';

// Qué clase toca cada día según la meta (1 = lunes). Corregido por Sabrina el 23-dic-2026: alguien nuevo no va a Calistenia
// en su primera semana y a HYROX va una vez, al final. Si a esa hora no hay Booty Camp, va Funcional lunes, miércoles y viernes.
const METAS = [
  ['Bajar grasa', 'bajar grasa', [[1, F], [3, F], [5, F]]],
  ['Ponerme fuerte', 'ponerme fuerte', [[1, F], [2, F], [4, F]]],
  ['Pierna y glúteo', 'trabajar pierna y glúteo', [[1, F], [3, F], [4, G]]],
  ['Entrenar para HYROX', 'entrenar para HYROX', [[1, F], [3, F], [5, H]]],
  ['Volver a moverme', 'volver a moverme', [[1, F], [3, F], [5, F]]]];
const FRANJAS = [['Temprano', 'temprano', '05:00', '07:59', '07:15'], ['Media mañana', 'a media mañana', '08:00', '11:59', '08:30'], ['En la tarde', 'en la tarde', '12:00', '21:00', '19:20']];
const NOMBRE = { Mauricio: 'Mau' }, CLASE = { [F]: 'Funcional', [H]: 'HYROX', [G]: 'Booty Camp' }, QUE = { [F]: 'fuerza y cardio', [H]: 'correr y estaciones', [G]: 'pierna y glúteo' };
let vivo = null; // null = preguntando a la App · true = en vivo · false = no contestó
const e = { nombre: '', amigo: '', meta: 0, franja: 0, tocoMeta: false, corto: false, dia: '', hora: '' };

// ------------------------------------------------ 1. Tu nombre en el pizarrón
const gis = $('#nombre-gis'), campo = $('#nombre'); let letra;
function escribe(t) {
  clearInterval(letra); gis.style.setProperty('--n', Math.max(4, t.length));
  if (quieto) { gis.textContent = t; return; }
  let i = 0; gis.textContent = ''; letra = setInterval(() => { gis.textContent = [...t].slice(0, ++i).join(''); if (i >= [...t].length) clearInterval(letra); }, 70);
}
function pinta() {
  $$('.nom').forEach(x => x.textContent = e.nombre ? e.nombre + ', ' : '');
  $$('.may').forEach(x => { const t = x.textContent; x.textContent = (e.nombre ? t[0].toLowerCase() : t[0].toUpperCase()) + t.slice(1); });
  $('#tu-turno').textContent = e.nombre ? `${e.nombre}, el tuyo empieza con una visita.` : 'El tuyo empieza con una visita.';
  cita();
}
campo.addEventListener('input', () => { const n = limpia(campo.value); if (n === e.nombre) return; e.nombre = n; escribe(n || 'ti'); pinta(); });
$('#f-nombre').addEventListener('submit', ev => { ev.preventDefault(); campo.blur(); $('#visita').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); });
const hoy = new Date();

// ------------------------------------------------ 2. Tu primera semana, con clases reales
function chips(id, L, clave, al) {
  $(id).innerHTML = L.map((x, i) => `<button type="button" class="chip" id="${id.slice(1)}-${i}" aria-pressed="${i === e[clave]}">${x[0]}</button>`).join('');
  $$(id + ' .chip').forEach((b, i) => b.addEventListener('click', () => { e[clave] = i; $$(id + ' .chip').forEach((o, j) => o.setAttribute('aria-pressed', j === i)); al(); }));
}
function busca(d, tipo) {
  const f = FRANJAS[e.franja], enF = SEMANA[d].filter(c => c[0] >= f[2] && c[0] <= f[3]), min = h => +h.slice(0, 2) * 60 + +h.slice(3);
  const cerca = L => L.sort((a, b) => Math.abs(min(a[0]) - min(f[4])) - Math.abs(min(b[0]) - min(f[4])))[0];
  return cerca(enF.filter(c => c[1] === tipo)) || cerca(enF.filter(c => c[1] === F));
}
function semana() {
  const m = METAS[e.meta];
  $('#meta-gis').textContent = m[0];
  const dias = m[2].some(([d, t]) => busca(d, t)[1] !== t) ? [[1, F], [3, F], [5, F]] : m[2];
  $('#plan').innerHTML = dias.map(([d, t]) => { const c = busca(d, t); return `<li><b>${DIAS[d]}</b><span class="gis h">${h12(c[0])}</span><span class="gis c">${CLASE[c[1]]}</span><small>${QUE[c[1]]}, con ${NOMBRE[c[2]] || c[2]}</small></li>`; }).join('');
  $('#nota-coach').textContent = 'La primera es sin costo. Las demás van con tu membresía.';
  if (!quieto) $$('#plan li').forEach((x, i) => x.animate?.([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: i * 130, fill: 'backwards', easing: 'ease-out' }));
  cita();
}

// ------------------------------------------------ 3. El Muro
$('#riel').innerHTML = MURO.map(([n, g, m, f]) => `<figure><img src="/portada/img/${f}" alt="${n} con ${g} kg de grasa${m ? ` y ${m} kg de músculo` : ''} en la mesa" loading="lazy" width="640" height="640"><figcaption><b>${n}</b><span class="kg">−${g} kg de grasa</span>${m ? `<span class="kg">+${m} kg de músculo</span>` : ''}</figcaption></figure>`).join('');
const riel = $('#riel'), paso = k => { const w = $('figure', riel).offsetWidth + 16; riel.scrollBy({ left: k * w, behavior: quieto ? 'auto' : 'smooth' }); };
$('#ant').addEventListener('click', () => paso(-1)); $('#sig').addEventListener('click', () => paso(1));
riel.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') { ev.preventDefault(); paso(1); } if (ev.key === 'ArrowLeft') { ev.preventDefault(); paso(-1); } });

// ------------------------------------------------ 4. Las 3 reglas del Reto
$$('#reglas button').forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  const ya = $$('#reglas button').every(x => x.getAttribute('aria-pressed') === 'true'), antes = $('#sello').classList.contains('ya'); $('#sello').classList.toggle('ya', ya);
  if (ya && !antes) polvo($('#sello')); }));
function polvo(b) {
  if (quieto || !b.animate) return; const r = b.getBoundingClientRect(), col = ['#f2ede2', '#c8a951', '#fff'];
  for (let i = 0; i < 30; i++) { const p = document.createElement('i'); p.className = 'papel'; p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${col[i % 3]}`; document.body.append(p);
    const a = Math.random() * 6.283, d = 60 + Math.random() * 150; p.animate([{ transform: 'scale(1)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 50}px)`, offset: .5 }, { transform: `translate(${Math.cos(a) * d * 1.150}px,${Math.sin(a) * d + 120}px) scale(.2)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => p.remove(); }
}

// ------------------------------------------------ 5. Apartar la primera visita
// Denisse solo aparta hasta el tercer día de lunes a sábado después de hoy, y los cerrados también cuentan (regla de Daniel, 19-nov-2026).
// La página enseña solo los que tengan clase, aunque sean menos de 3.
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, ahora = iso(hoy);
// La App pide 2 horas de anticipación para la clase muestra y 1 para el InBody (Sabrina, 23-dic-2026)
const desde = n => { const h = hoy.getHours() + n; return h > 23 ? '99' : `${String(h).padStart(2, '0')}:${String(hoy.getMinutes()).padStart(2, '0')}`; }, LIM = { clase: desde(2), inbody: desde(1) };
const sigue = (d, h, t = 'clase') => d > ahora || (d === ahora && h > LIM[t]);
const libres = d => (LIBRES[d] || []).filter(h => sigue(d, h, 'inbody'));
const tope = (() => { const d = new Date(hoy); for (let n = 0; n < 3;) { d.setDate(d.getDate() + 1); if (d.getDay()) n++; } return iso(d); })();
let VISITA = [];
function arma() {
VISITA = Object.entries(CLASES).filter(([d]) => d <= tope).map(([d, L]) => [d, L.filter(c => sigue(d, c[0]))]).filter(x => x[1].length);
if (!vivo && Object.keys(CLASES).length && !Object.keys(CLASES).some(d => d >= tope)) for (let k = 0, d = new Date(hoy); iso(d) <= tope && k < 9; k++, d.setDate(d.getDate() + 1)) { const s = iso(d); if (SEMANA[d.getDay()] && !CLASES[s] && !VISITA.some(x => x[0] === s)) { const L = SEMANA[d.getDay()].filter(c => c[1] === F && sigue(s, c[0])); if (L.length) VISITA.push([s, L]); } } // solo si el boceto se abre cuando ya pasaron las fechas guardadas
if (!VISITA.some(x => x[0] === e.dia && (e.corto ? libres(e.dia).includes(e.hora) : x[1].some(c => c[0] === e.hora)))) { e.dia = PIDE_DIA && VISITA[0]?.[0] || ''; e.hora = ''; e.corto = false; $('#corto').setAttribute('aria-pressed', false); primera(); } // si ya había escogido y sigue libre, se respeta
dias(); horas(); aviso();
}
const primera = () => { if (!PIDE_DIA) e.dia = ''; if (!e.dia) { e.hora = ''; return; } const L = e.corto ? libres(e.dia) : VISITA.find(x => x[0] === e.dia)[1].map(c => c[0]); e.hora = L[0] || ''; }; // la primera hora libre ya viene marcada
function dias() {
$('#dias').innerHTML = VISITA.map(([d]) => { const f = fecha(d); return `<button type="button" class="dia" data-d="${d}" aria-pressed="${d === e.dia}"><small>${d === ahora ? 'hoy' : DIAS[f.getDay()]}</small><b>${f.getDate()}</b><small>${MES[f.getMonth()]}</small></button>`; }).join('');
$$('.dia').forEach(b => b.addEventListener('click', () => { e.dia = b.dataset.d; if (e.corto && !libres(e.dia).length) { e.corto = false; $('#corto').setAttribute('aria-pressed', false); } primera(); $$('.dia').forEach(o => o.setAttribute('aria-pressed', o === b)); horas(); cita(); }));
}
function horas() {
  $('.pasos').classList.toggle('sin-horas', !e.dia); if (!e.dia) { $('#corto').hidden = true; $('#horas').innerHTML = vivo === null ? '<p>Buscando las horas libres…</p>' : '<p>Escríbenos y te decimos qué horas hay libres.</p>'; return; }
  const L = e.corto ? libres(e.dia).map(h => [h]) : VISITA.find(x => x[0] === e.dia)[1];
  $('#corto').hidden = !libres(e.dia).length && !e.corto;
  $('#horas').innerHTML = L.map(([h, c, q]) => `<button type="button" class="hora" data-h="${h}" aria-pressed="${h === e.hora}"><b>${h12(h)}</b>${c ? `<small>${CLASE[c]}${q ? ` con ${NOMBRE[q] || q}` : ''}</small>` : ''}</button>`).join('') || '<p>Ese día ya no hay. Prueba con otro.</p>';
  $$('.hora').forEach(b => b.addEventListener('click', () => { e.hora = b.dataset.h; $$('.hora').forEach(o => o.setAttribute('aria-pressed', o === b)); cita(); }));
}
$('#corto').addEventListener('click', ev => { e.corto = !e.corto; primera(); ev.currentTarget.setAttribute('aria-pressed', e.corto); horas(); cita(); });
const sales0 = $('#sales').textContent;
function aviso() {
$('#sales').textContent = !VISITA.length || VISITA.some(([, L]) => L.some(c => c[3])) ? sales0 : 'entrenas una clase con coach, a tu nivel. Tu InBody, que mide tu grasa y tu músculo, lo apartamos para otro día.'; // del 28-dic al 4-ene no hay InBody
$('#aviso').textContent = VISITA[0]?.[0] < '2027-01-07' ? 'Hasta el 6 de enero abrimos menos horas. El 7 regresan todas.' : '';
}
const amigo = $('#amigo'); amigo.addEventListener('input', () => { e.amigo = limpia(amigo.value); cita(); });
function cita() {
  const f = fecha(e.dia || ahora), dia = `${DIAS[f.getDay()]} ${f.getDate()} de ${MESL[f.getMonth()]}`, que = e.corto ? 'mi InBody' : 'la clase muestra';
  const cl = !e.corto && e.hora && e.dia && VISITA.find(x => x[0] === e.dia)[1].find(c => c[0] === e.hora), m = cl && cl[3] && sigue(e.dia, cl[3], 'inbody') ? cl[3] : '';
  $('#mide').textContent = !e.hora ? '' : e.corto ? 'Son 20 minutos.' : !m ? 'Ese día entrenas. Tu InBody lo apartamos para otro día, también sin costo.' : m < e.hora ? `Llega a las ${h12(m)}: primero te medimos.` : `Te medimos al terminar, a las ${h12(m)}.`;
  const q = [e.nombre, e.amigo].filter(Boolean).join(' y ');
  $('#cita').textContent = e.hora ? `${q ? q + ': ' : ''}${DIAS[f.getDay()]} ${f.getDate()}, ${h12(e.hora)}` : `${q ? q + ', e' : 'E'}lige tu hora`; if (!e.dia) $('#cita').textContent = e.nombre ? `${e.nombre}, te decimos las horas` : 'Te decimos las horas';
  // El motor reconoce este arranque como «Página web» y lee el día por su nombre y la hora (rama web-dia-y-hora de Domina)
  let t = 'Hola Zentro, quiero información (Inicio).';
  const yo = [e.nombre && `soy ${e.nombre}`, e.tocoMeta && `quiero ${METAS[e.meta][1]}`].filter(Boolean).join(', ');
  if (yo) t += ` ${yo[0].toUpperCase()}${yo.slice(1)}.`;
  // Una sola cita: el motor lleva una por persona. Con dos, los recordatorios se cruzan (Domina, 23-dic-2026: este texto salió bien 4 de 4)
  t += e.hora ? ` ¿Me apartas ${que} del ${dia} a las ${h12(e.hora)}?${!m ? '' : m < e.hora ? ` Llego a las ${h12(m)} para que primero me midan.` : ' Me miden al terminar.'}` : ' ¿Qué horas hay para la clase muestra?';
  if (e.amigo) t += ` Voy con ${e.amigo}.`;
  $('#wa').href = 'https://wa.me/15672085577?text=' + encodeURIComponent(t);
  const inv = $('#invita'); inv.hidden = !(e.amigo && e.hora);
  if (!inv.hidden) { inv.textContent = `Invita a ${e.amigo} por WhatsApp`; inv.href = 'https://wa.me/?text=' + encodeURIComponent(`${e.amigo}, voy a Zentro el ${dia} a las ${h12(e.hora)}, en Plaza Trípode, Bosque Real. La primera visita es sin costo: ${e.corto ? 'te miden grasa y músculo en 20 minutos' : m ? 'entrenas una clase con coach. Aparta también tu InBody: es una persona por horario' : 'entrenas una clase con coach, y tu InBody lo apartan para otro día'}. ¿Vienes conmigo? Aparta tu lugar en zentrocf.com`); }
}
chips('#metas', METAS, 'meta', () => { e.tocoMeta = true; semana(); }); chips('#franjas', FRANJAS, 'franja', () => { semana(); });

// ------------------------------------------------ 6. Botón fijo del cel: aparece cuando ya no se ve otro
const fijo = $('.fijo'), ve = new Map();
if ('IntersectionObserver' in window) { const ojo = new IntersectionObserver(L => { L.forEach(x => ve.set(x.target, x.isIntersecting)); fijo.classList.toggle('oculto', [...ve.values()].some(Boolean)); }); [$('#f-nombre'), $('.semana .btn'), $('#visita'), $('footer')].forEach(x => ojo.observe(x)); }
if (quieto) $('video').pause();
document.body.classList.toggle('sin-dia', !PIDE_DIA); $$('[data-hasta]').forEach(x => { x.hidden = ahora > x.dataset.hasta; }); // avisos con fecha: se esconden solos
 arma(); semana(); pinta();
// Clases y horas de InBody en vivo; si la App no contesta, se queda lo que ya había
window.VIVO?.then(d => { vivo = !!d; if (d) { for (const [a, b] of [[CLASES, d.clases], [LIBRES, d.libres]]) { Object.keys(a).forEach(k => delete a[k]); Object.assign(a, b); } } arma(); cita(); });
}
