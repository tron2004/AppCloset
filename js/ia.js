'use strict';
/* ====== Petunia con IA (Gemini vía Cloudflare Worker) con respaldo programado ====== */
const STRUCTURED = ['maleta', 'viaje', 'vacacion', 'empacar', 'no uso', 'no me pongo', 'olvid', 'menos uso', 'nunca uso', 'no he usado', 'mas uso', 'favorit', 'cuantas', 'que tengo', 'mi closet', 'cuanta ropa', 'resumen'];
const iaOn = () => !!(S.settings.iaUrl && navigator.onLine !== false);
function iaPayload(mensaje) {
  const w = S.weather;
  return {
    mensaje, nombre: S.settings.name, fecha: new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }),
    clima: w ? `${w.t}°${rainy() ? ', puede llover' : ''} (${band()})` : `${season()} (${band()})`,
    closet: S.items.slice(0, 160).map(i => ({ id: i.id, tipo: CAT[i.cat].one, color: i.color.toLowerCase(), marca: i.brand || '', clima: i.clima, lavanderia: !!i.laundry })),
    historial: S.chat.slice(-9, -1).map(m => ({ de: m.from === 'me' ? 'yo' : 'petunia', texto: m.text }))
  };
}
async function iaAsk(mensaje, ms = 9000) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(S.settings.iaUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(iaPayload(mensaje)), signal: ctl.signal });
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json(); if (!j.texto) throw new Error('vacío');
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
  const local = petReply(text);
  if (!iaOn() || hasAny(norm(text), STRUCTURED) || local.actions) return local;
  try { return await iaAsk(text); } catch (e) { return local; }
}
async function iaTest() {
  const el = document.getElementById('iaState'); if (el) el.textContent = 'Probando…';
  try { const r = await iaAsk('Salúdame en una frase corta.', 12000); if (el) el.textContent = '¡Conectada! ' + r.text; toast('Petunia ya tiene IA'); }
  catch (e) { if (el) el.textContent = 'No se pudo conectar: revisa la dirección y el secreto GEMINI_KEY. (' + e.message + ')'; }
}
