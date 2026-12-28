'use strict';
/* ====== Nube (Supabase): el celular manda y la nube es la copia. Sin NUBE.url (base.js) nada de esto aparece ====== */
const nubeLista = () => !!(NUBE.url && NUBE.key);
const TIENDAS = ['items', 'looks', 'wears', 'extra'], AJUSTES_NUBE = ['settings', 'prefs', 'game', 'week', 'perfil', 'preguntas'];
/* uid: dueña de lo que hay aquí · ses: sesión · desde: hasta dónde ya se bajó · pend: cambios por subir {k: hora} · visto: lo que ya está igual en la nube {k: {t, s, f}} */
const N = Object.assign({ uid: null, correo: '', ses: null, desde: null, pend: {}, visto: {}, ultima: 0 }, LS.get('nube', {}));
const crudo = { put: DB.put, del: DB.del, clear: DB.clear, set: LS.set };
const guardaN = () => crudo.set('nube', N);
/* al abrir la app algunas cosas se vuelven a guardar solas: hasta bajar lo nuevo, esos cambios no le ganan a la nube */
let firme = false, sincronizando = false, otraVez = false, nubeError = '', espera;
function marca(tipo, id) {
  if (!N.uid) return;
  const k = tipo + '/' + id; N.pend[k] = firme ? Date.now() : N.pend[k] || (N.visto[k]?.t || 0) + 1; guardaN();
  clearTimeout(espera); if (firme) espera = setTimeout(sincronizar, 3000);
}
DB.put = async (s, v) => { const r = await crudo.put(s, v); marca(s, v.id); return r; };
DB.del = async (s, id) => { const r = await crudo.del(s, id); marca(s, id); return r; };
DB.clear = async s => { const a = N.uid ? await DB.all(s) : []; const r = await crudo.clear(s); a.forEach(v => marca(s, v.id)); return r; };
LS.set = (k, v) => { const igual = localStorage.getItem('ferys.' + k) === JSON.stringify(v); crudo.set(k, v); if (!igual && AJUSTES_NUBE.includes(k)) marca('ajustes', k); };

/* ---- llamadas ---- */
class Caduca extends Error {}
async function pide(ruta, { metodo = 'GET', cuerpo, cab = {}, token = N.ses?.token } = {}) {
  const blob = cuerpo instanceof Blob;
  const r = await fetch(NUBE.url + ruta, { method: metodo, cache: 'no-store', headers: { apikey: NUBE.key, ...(token && { Authorization: 'Bearer ' + token }), ...(cuerpo && !blob && { 'Content-Type': 'application/json' }), ...cab }, body: cuerpo && !blob ? JSON.stringify(cuerpo) : cuerpo });
  if (!r.ok) { const e = new Error('nube ' + r.status); e.status = r.status; try { const j = await r.json(); e.codigo = j.error_code || j.code || ''; e.detalle = j.msg || j.message || ''; } catch {} throw e; }
  return r;
}
const guardaSesion = j => { N.ses = { token: j.access_token, refresca: j.refresh_token, vence: Date.now() + (j.expires_in - 90) * 1000 }; guardaN(); };
async function sesionViva() {
  if (Date.now() < N.ses.vence) return;
  try { guardaSesion(await (await pide('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', token: null, cuerpo: { refresh_token: N.ses.refresca } })).json()); }
  catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { N.ses = null; guardaN(); throw new Caduca(); } throw e; }
}
/* ---- de celular a nube y de regreso ---- */
const ordena = v => Array.isArray(v) ? v.map(ordena) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordena(v[k])])) : v;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = async b => hex(await crypto.subtle.digest('SHA-1', b));
/* las fotos van aparte, con su huella como nombre: si no cambian, no se vuelven a subir */
async function empaca(tipo, id) {
  const v = tipo === 'ajustes' ? LS.get(id, null) : (await DB.uno(tipo, id));
  if (v == null) return null;
  const fotos = {}, d = {};
  if (tipo === 'ajustes') d.v = v;
  else for (const [k, x] of Object.entries(v)) {
    if (k === 'dig' || k === 'cuerpo' || k === '_t') continue;  /* la prenda digital se vuelve a armar en cada celular */
    if (x instanceof Blob) { const h = await huella(await x.arrayBuffer()); fotos[h] = x; d[k] = { $foto: h }; } else d[k] = x;
  }
  const datos = JSON.parse(JSON.stringify(ordena(d)));
  return { datos, fotos, s: (await huella(new TextEncoder().encode(JSON.stringify(datos)))).slice(0, 12) };
}
async function desempaca(tipo, datos) {
  const v = {};
  for (const [k, x] of Object.entries(datos)) {
    if (!x?.$foto) { v[k] = x; continue; }
    try { v[k] = await (await pide(`/storage/v1/object/authenticated/fotos/${N.uid}/${x.$foto}`)).blob(); }
    catch (e) { if (e.status !== 400 && e.status !== 404) throw e; v[k] = null; }
  }
  if (tipo === 'items') v.cuerpo = -1;
  return v;
}
const fotosDe = datos => Object.values(datos || {}).filter(x => x?.$foto).map(x => x.$foto);
const enUso = () => new Set(Object.values(N.visto).flatMap(v => v.f || []));
async function borraFotos(hs, exige) { const u = enUso(), a = [...new Set(hs)].filter(h => !u.has(h)); if (a.length) await pide('/storage/v1/object/fotos', { metodo: 'DELETE', cuerpo: { prefixes: a.map(h => `${N.uid}/${h}`) } }).catch(e => { if (exige) throw e; }); }

async function baja() {
  let n = 0, perfil = false;
  /* se repasan los últimos 2 minutos por si algo entró fuera de orden */
  const desde = N.desde ? new Date(new Date(N.desde).getTime() - 12e4).toISOString() : null; let tope = N.desde;
  for (let i = 0; ; i += 200) {
    const f = await (await pide(`/rest/v1/cosas?select=tipo,id,datos,cambiado,borrado,subido&order=subido,tipo,id&limit=200&offset=${i}${desde ? '&subido=gt.' + encodeURIComponent(desde) : ''}`)).json();
    for (const { tipo, id, datos, cambiado, borrado, subido } of f) {
      const k = tipo + '/' + id; tope = subido;
      if (N.visto[k]?.t === cambiado || N.pend[k] >= cambiado) continue;
      if (tipo === 'ajustes') { if (!borrado) { if (id === 'perfil' && JSON.stringify(ordena(LS.get(id, null))) !== JSON.stringify(ordena(datos.v))) perfil = true; crudo.set(id, datos.v); } }
      else if (borrado) await crudo.del(tipo, id);
      else { const v = await desempaca(tipo, datos); if (N.pend[k] >= cambiado) continue; await crudo.put(tipo, v); }
      delete N.pend[k]; N.visto[k] = { t: cambiado, s: borrado ? '-' : (await huella(new TextEncoder().encode(JSON.stringify(ordena(datos))))).slice(0, 12), ...(fotosDe(datos).length && { f: fotosDe(datos) }) }; n++;
    }
    if (f.length < 200) break;
  }
  N.desde = tope; guardaN();
  return { n, perfil };
}
async function sube() {
  const viejas = [];
  const ks = Object.keys(N.pend);
  for (let i = 0; i < ks.length; i += 20) {
    const filas = [], hechos = [];
    for (const k of ks.slice(i, i + 20)) {
      const c = k.indexOf('/'), tipo = k.slice(0, c), id = k.slice(c + 1), t = N.pend[k]; if (!t) continue;
      const p = await empaca(tipo, id), v = N.visto[k];
      if (p ? v?.s === p.s : !v || v.s === '-') { delete N.pend[k]; continue; }  /* no cambió nada, o nunca llegó a subirse */
      const u = enUso();
      for (const h in p?.fotos) if (!u.has(h)) await pide(`/storage/v1/object/fotos/${N.uid}/${h}`, { metodo: 'POST', cuerpo: p.fotos[h], cab: { 'x-upsert': 'true', 'Content-Type': p.fotos[h].type || 'image/jpeg' } });
      filas.push({ user_id: N.uid, tipo, id, datos: p?.datos ?? null, cambiado: t, borrado: !p });
      hechos.push([k, t, { t, s: p?.s || '-', ...(p && Object.keys(p.fotos).length && { f: Object.keys(p.fotos) }) }]);
    }
    if (filas.length) await pide('/rest/v1/cosas?on_conflict=user_id,tipo,id', { metodo: 'POST', cuerpo: filas, cab: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
    for (const [k, t, v] of hechos) { viejas.push(...(N.visto[k]?.f || [])); N.visto[k] = v; if (N.pend[k] === t) delete N.pend[k]; }
    guardaN();
  }
  await borraFotos(viejas);
}
async function sincronizar() {
  if (!nubeLista() || !N.ses || !navigator.onLine) { firme = true; return; }
  if (sincronizando) { otraVez = true; return; }
  sincronizando = true; pintaNube();
  try {
    await sesionViva(); const r = await baja(); firme = true; await sube();
    N.ultima = Date.now(); nubeError = ''; guardaN();
    if (r.perfil) return location.reload();
    if (r.n) await refresca();
  } catch (e) { nubeError = e instanceof Caduca ? 'Tu sesión terminó. Entra otra vez.' : e.status ? 'La nube no respondió bien. Lo vuelvo a intentar después.' : 'Sin conexión con la nube. Tu ropa sigue segura en este celular.'; console.warn('nube', e); }
  finally { firme = true; sincronizando = false; pintaNube(); if (otraVez) { otraVez = false; clearTimeout(espera); espera = setTimeout(sincronizar, 1000); } }
}
/* lo que llegó de otro celular se muestra sin sacar a nadie de lo que está haciendo */
async function refresca() {
  const look = S.look, hoja = S.sheet; urls.forEach(u => URL.revokeObjectURL(u)); urls.clear();
  S.settings = { ...S.settings, ...LS.get('settings', {}) }; S.prefs = { ...S.prefs, ...LS.get('prefs', {}) }; S.game = { ...S.game, ...LS.get('game', {}) }; S.week = LS.get('week', S.week);
  await loadAll(); S.look = look; if (hoja && !byId(hoja)) S.sheet = null;
  if (!['add', 'perfil', 'cuenta'].includes(S.view) && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { S.keepScroll = true; render(); }
}

/* ---- entrar y salir ---- */
async function entrar(correo, clave) {
  let j;
  try { j = await (await pide('/auth/v1/token?grant_type=password', { metodo: 'POST', token: null, cuerpo: { email: correo.trim(), password: clave } })).json(); }
  catch (e) { return e.status === 429 ? 'Demasiados intentos. Espera unos minutos.' : e.status >= 400 && e.status < 500 ? 'El correo o la contraseña no coinciden.' : 'No hay conexión con la nube. Intenta más tarde.'; }
  if (N.uid && N.uid !== j.user.id) {
    if (!await ask('En este celular hay un closet de otra cuenta. Para entrar con esta se borra de aquí; en la nube se queda guardado lo que ya se subió.', 'Sí, cambiar de cuenta', 'sorprendida')) return '';
    await vaciaCelular(); Object.assign(N, { desde: null, pend: {}, visto: {}, ultima: 0 }); N.uid = j.user.id; N.correo = j.user.email; guardaSesion(j); location.reload(); return '';
  }
  const primera = N.uid !== j.user.id; N.uid = j.user.id; N.correo = j.user.email; guardaSesion(j);
  if (primera && S.perfil) crudo.set('perfil', S.perfil);
  if (primera) {  /* se une lo de aquí con lo de la nube; si algo está en los dos lados, se queda lo de la nube */
    for (const s of TIENDAS) for (const v of await DB.all(s)) N.pend[s + '/' + v.id] = 1;
    for (const k of AJUSTES_NUBE) if (localStorage.getItem('ferys.' + k)) N.pend['ajustes/' + k] = 1;
    guardaN();
  }
  await sincronizar(); if (nubeError) return nubeError;
  if (S.perfil) { toast('Listo, tu closet ya se guarda solo'); go('ajustes'); } else { toast('Cuenta lista. Cuéntame de ti'); abrirPerfil(); }
  return '';
}
async function vaciaCelular() {
  await Promise.all(TIENDAS.map(crudo.clear));
  Object.keys(localStorage).filter(k => k.startsWith('ferys.')).forEach(k => localStorage.removeItem(k));
}
async function salirNube() { await sincronizar(); pide('/auth/v1/logout?scope=local', { metodo: 'POST' }).catch(() => {}); N.ses = null; guardaN(); nubeError = ''; render(); }
async function borraNube() {
  await sesionViva(); const hs = [...enUso()];
  await pide(`/rest/v1/cosas?user_id=eq.${N.uid}`, { metodo: 'DELETE' }); N.visto = {}; await borraFotos(hs, true);
  Object.assign(N, { uid: null, ses: null, desde: null, pend: {}, ultima: 0 }); guardaN();
}
/* ---- pantallas ---- */
const hace = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
const estadoNube = () => sincronizando ? 'Guardando en la nube…' : nubeError || (N.ultima ? `Guardado en la nube ${hace(N.ultima)}.` : 'Todavía no se guarda nada.');
function pintaNube() { const e = document.getElementById('nubeEstado'); if (e) e.textContent = estadoNube(); }
function cajaNube() {
  if (!nubeLista()) return '';
  return `<span class="label">MI CUENTA</span><div class="box" style="padding:14px">${N.ses ? `<b style="overflow-wrap:anywhere">${esc(N.correo)}</b><p id="nubeEstado" class="muted" style="margin:6px 0 12px;font-size:14px;line-height:1.4">${estadoNube()}</p>
  <button class="btn b" data-a="nubeYa" style="width:100%;height:48px">Guardar ahora</button>
  <div class="chips" style="margin-top:12px"><button class="chip" data-a="nubeClave">Cambiar contraseña</button><button class="chip" data-a="nubeSalir">Cerrar sesión</button><button class="chip" data-a="nubeBorrar" style="color:#B00020">Borrar lo mío de la nube</button></div>`
  : `<p style="margin:0 0 12px;font-size:14px;line-height:1.4;font-weight:500">${nubeError ? esc(nubeError) : 'Entra con tu cuenta y tu closet se guarda solo, aunque cambies de celular.'}</p><button class="btn b" data-a="go" data-v="cuenta" style="width:100%;height:48px">Entrar</button>`}</div>`;
}
function vCuenta() {
  const c = S.cuenta || {}, nueva = !!c.nueva;
  return `<div class="screen"><div class="row"><button class="ibtn" data-a="cuentaAtras" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">${nueva ? 'Nueva contraseña' : 'Entrar'}</h1></div>
  <form id="fcuenta">${nueva ? '' : `<label class="label" for="cc">CORREO</label><input id="cc" class="field" type="email" autocomplete="username" autocapitalize="none" required value="${esc(c.correo || N.correo)}">`}
  <label class="label" for="cp">${nueva ? 'CONTRASEÑA NUEVA (8 O MÁS)' : 'CONTRASEÑA'}</label><input id="cp" class="field" type="password" autocomplete="${nueva ? 'new-password' : 'current-password'}" required ${nueva ? 'minlength="8"' : ''}>
  <p role="alert" style="min-height:20px;margin:12px 0 0;font-size:14px;font-weight:700;color:#B00020">${esc(c.error || '')}</p>
  <button class="btn b" style="width:100%;margin-top:10px;height:56px" ${c.espera ? 'disabled' : ''}>${c.espera ? 'Un momento…' : nueva ? 'Guardar' : 'Entrar'}</button></form>
  ${nueva ? '' : '<p class="muted" style="font-size:13px;line-height:1.45;margin-top:18px">Las cuentas las crea Mario; pídele la tuya. En la nube se guardan tu ropa, tus looks, tu diario con fotos y tus gustos. Nadie más que use la app puede verlos. Mario administra la nube, así que técnicamente podría tener acceso.</p>'}</div>`;
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fcuenta') return; e.preventDefault();
  const correo = document.getElementById('cc')?.value, clave = document.getElementById('cp').value, nueva = S.cuenta?.nueva;
  S.cuenta = { nueva, correo, espera: true }; render(); let error = '';
  if (nueva) { try { await sesionViva(); await pide('/auth/v1/user', { metodo: 'PUT', cuerpo: { password: clave } }); S.cuenta = null; toast('Contraseña cambiada'); return go('ajustes'); } catch (x) { error = x.codigo === 'weak_password' ? 'Usa una contraseña más difícil.' : x.codigo === 'same_password' ? 'Esa ya es tu contraseña.' : 'No se pudo cambiar. Cierra sesión, vuelve a entrar e inténtalo otra vez.'; } }
  else error = await entrar(correo, clave);
  S.cuenta = { nueva, correo, error }; if (S.view === 'cuenta') render();
});
addEventListener('online', () => sincronizar());
document.addEventListener('visibilitychange', () => { if (N.ses && (document.visibilityState === 'hidden' ? Object.keys(N.pend).length : Date.now() - N.ultima > 6e4)) sincronizar(); });
