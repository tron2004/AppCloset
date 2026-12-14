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
    disfraz: { navidad: 'tu disfraz de Navidad: gorrito de Santa y capita roja con cascabel', halloween: 'tu disfraz de Halloween: sombrero de bruja y capa morada con calabacita' }[petSeason()] || '',
    meses: typeof monthsTogether === 'function' ? monthsTogether(new Date()) : '', aniversario: new Date().getDate() === 23,
    historial: S.chat.slice(-9, -1).map(m => ({ de: m.from === 'me' ? 'yo' : 'petunia', texto: m.text }))
  };
}
async function iaAsk(mensaje, ms = 20000) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(S.settings.iaUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(iaPayload(mensaje)), signal: ctl.signal });
    if (!r.ok) { let det = ''; try { const ej = await r.json(); det = ej.detalle || ej.error || ''; } catch (_) {} throw new Error('http ' + r.status + (det ? ': ' + det : '')); }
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
async function iaTest() {
  const el = document.getElementById('iaState'); if (el) el.textContent = 'Probando…';
  try { const r = await iaAsk('Salúdame en una frase corta.', 30000); if (el) el.textContent = '¡Conectada! ' + r.text; toast('Petunia ya tiene IA'); }
  catch (e) {
    const net = /failed to fetch|load failed|networkerror/i.test(e.message);
    let vivo = null;  /* ¿el Worker contesta a una visita simple? así sabemos si el problema es la dirección o el código */
    if (net) { try { const g = await fetch(S.settings.iaUrl.split('?')[0], { method: 'GET' }); vivo = g.ok ? await g.json() : null; } catch (_) { vivo = null; } }
    if (net && vivo && vivo.ok) { if (el) el.textContent = vivo.clave === false ? 'El Worker contesta, pero no tiene el secreto GEMINI_KEY.' : 'El Worker contesta, pero falló al hablar con Gemini. Abre su dirección con ?probar=1 y mándale el resultado a Mario.'; return; }
    const fuera = !/github\.io$/.test(location.hostname);
    if (el) el.textContent = net
      ? (fuera ? 'El navegador bloqueó la conexión porque estás en la vista previa. Prueba desde tron2004.github.io/AppCloset.' : 'No se pudo llegar al Worker. Abre su dirección en Safari: debe decir {"ok":true,"petunia":"miau"}. Si no, falta pegar el código de Petunia y darle Deploy.')
      : /abort/i.test(e.name + e.message) ? 'El Worker tardó demasiado en contestar. Vuelve a pegar el código nuevo de worker/petunia-ia.js en Cloudflare y dale Deploy; luego abre su dirección con ?probar=1 al final.'
      : 'El Worker respondió con error: revisa el secreto GEMINI_KEY. (' + e.message + ')';
  }
}
