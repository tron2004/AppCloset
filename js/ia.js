'use strict';
/* ====== Petunia con IA (Gemini vía Cloudflare Worker) con respaldo programado ====== */
const STRUCTURED = ['maleta', 'viaje', 'vacacion', 'empacar', 'no uso', 'no me pongo', 'olvid', 'menos uso', 'nunca uso', 'no he usado', 'mas uso', 'favorit', 'cuantas', 'que tengo', 'mi closet', 'cuanta ropa', 'resumen'];
/* los términos de Gemini no permiten menores de edad; Fer no tiene edad guardada */
const VIEJO = 'falta actualizar el Worker';
const iaOn = () => !!(iaUrl() && S.iaFail !== VIEJO && navigator.onLine !== false && (REGALO || S.perfil?.edad >= 18));
function iaPayload(mensaje) {
  const w = S.weather;
  return {
    mensaje, nombre: S.settings.name, perfil: { ...S.perfil, regalo: REGALO, mascota: MASCOTA }, fecha: new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }),
    clima: w ? `${w.t}°${rainy() ? ', puede llover' : ''} (${band()})` : `${season()} (${band()})`,
    closet: S.items.slice(0, 160).map(i => ({ id: i.id, tipo: CAT[i.cat].one, color: i.color.toLowerCase(), marca: i.brand || '', clima: i.clima, ocasiones: (i.occ || []).join(', '), lavanderia: !!i.laundry })),
    disfraz: { navidad: 'tu disfraz de Navidad: gorrito de Santa y capita roja con cascabel', halloween: 'tu disfraz de Halloween: sombrero de bruja y capa morada con calabacita' }[petSeason()] || '',
    ...(REGALO && { meses: monthsTogether(new Date()), aniversario: new Date().getDate() === 23 }),
    historial: S.chat.slice(-9, -1).map(m => ({ de: m.from === 'me' ? 'yo' : 'petunia', texto: voz(m.text) }))
  };
}
async function iaAsk(mensaje, ms = 20000) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(iaUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(iaPayload(mensaje)), signal: ctl.signal });
    if (!r.ok) { let det = ''; try { const ej = await r.json(); det = ej.detalle || ej.error || ''; } catch (_) {} throw new Error('http ' + r.status + (det ? ': ' + det : '')); }
    const j = await r.json(); if (!j.texto) throw new Error('vacío');
    if (!REGALO && !j.perfil) throw new Error(VIEJO);  /* el anterior contesta como si todos fueran Fer */
    let look = null;
    if (j.outfit && typeof j.outfit === 'object') {
      look = { top: null, bottom: null, coat: null, shoes: null, bag: null };
      for (const k of Object.keys(look)) { const it = byId(j.outfit[k]); if (it && slotOf(it) === k) look[k] = it.id; }
      if (!look.top) look = null; else if (byId(look.top).cat === 'vestidos') look.bottom = null;
    }
    return { exp: j.animo || 'feliz', text: j.texto, look, ai: true };
  } finally { clearTimeout(to); }
}
async function petAnswer(text) {
  const local = petReply(text), empty = !S.items.length;
  /* lo programado solo gana en preguntas de inventario (con ropa cargada) o cuando hay que elegir una prenda */
  const usarLocal = !iaOn() || (!empty && hasAny(norm(text), STRUCTURED)) || (local.actions || []).some(a => a[0] === 'pickCombine');
  if (usarLocal) return local;
  try {
    const r = await iaAsk(text); S.iaFail = '';
    if (empty) r.actions = [['add', 'Agregar prenda']];  /* sin ropa, que pueda empezar a subirla desde el chat */
    return r;
  } catch (e) { S.iaFail = e.message || 'error'; return local; }
}
