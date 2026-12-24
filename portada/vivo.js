/* Lee de la App, en vivo, las clases con lugar y las horas de InBody de los días que Denisse puede apartar. Aura, 23-dic-2026.
   La App solo deja leer desde zentrocf.com: en el boceto privado no contesta y se queda la foto fija de datos.js.
   Regla de medir (Sabrina): de 60 a 20 minutos antes de la clase; si no hay, hasta 40 minutos después; si tampoco, otro día. */
window.VIVO = (async () => {
  const API = 'https://app.zentrocf.com/api/public/', DEBUTA = ['Functional Training', 'Booty Camp'];
  const alto = new AbortController(), reloj = setTimeout(() => alto.abort(), 6000);
  const lee = async u => { const r = await fetch(API + u, { signal: alto.signal }); if (!r.ok) throw new Error(r.status); return r.json(); };
  const mas = (h, m) => { const x = +h.slice(0, 2) * 60 + +h.slice(3) + m; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
  const d = new Date(); for (let n = 0; n < 3;) { d.setDate(d.getDate() + 1); if (d.getDay()) n++; }
  const tope = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  try {
    const clases = {}, libres = {}, dias = (await lee('schedule?days=14')).days.filter(x => x.day <= tope);
    await Promise.all(dias.map(async x => {
      const L = x.classes.filter(c => c.free > 0 && DEBUTA.includes(c.class_type)); if (!L.length) return;
      let H = []; try { H = (await lee('agenda/inbody/slots?day=' + x.day)).slots.map(s => s.starts_at.slice(11, 16)); } catch (_) { /* sin horas de InBody: se aparta la clase y la página lo dice */ }
      const medir = c => { const fin = mas(c.time, c.duration_min), a = H.filter(h => mas(c.time, -60) <= h && h <= mas(c.time, -20)), z = H.filter(h => fin <= h && h <= mas(fin, 40)); return a.at(-1) || z[0] || ''; };
      clases[x.day] = L.map(c => [c.time, c.class_type, c.coach, medir(c), c.duration_min]);
      libres[x.day] = H.filter(h => x.classes.some(c => mas(c.time, -40) <= h && h <= mas(c.time, c.duration_min)));
    }));
    return { clases: Object.fromEntries(Object.entries(clases).sort()), libres };
  } catch (_) { return null; } finally { clearTimeout(reloj); }
})();
