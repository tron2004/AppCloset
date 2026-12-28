'use strict';
/* ====== Eventos ====== */
const ORDER = ['top', 'bottom', 'coat', 'shoes', 'bag'];
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (['closeSheet', 'closePick', 'closeDay', 'closeSelfie', 'closeShare'].includes(el.dataset.a) && e.target.closest('[data-stop]') && !e.target.closest('button[data-a]')) return;
  const a = el.dataset.a, d = el.dataset;
  switch (a) {
    case 'go': S.q = ''; go(d.v); if (d.focus) setTimeout(() => document.getElementById('q')?.focus(), 50); break;
    case 'surpOpen': S.surp = todaySurprise(); render(); break;
    case 'surpClose': LS.set(seenKey(), true); S.surp = null; render(); toast('Mario también te quiere muchísimo'); if (typeof addXP === 'function') addXP(10, 'sorpresa'); break;
    case 'celebrated': S.celebrate = queue.shift() || null; S.keepScroll = true; render(); break;
    case 'acc': S.game.acc = d.v; saveGame(); S.keepScroll = true; render(); break;
    case 'like': {
      const v = +d.v; if (!resolve(S.look).top) break; learn(S.look, v); if (v < 0) quiza(S.look, S.occ);
      if (v > 0) toast('Petunia lo recordará: te encanta esta combinación'); else { toast('Anotado. Te propongo otra cosa'); S.look = suggest(S.occ); }
      if (typeof addXP === 'function') addXP(2, 'like'); S.keepScroll = true; render(); break;
    }
    case 'chatLike': { const m = S.chat[+d.i]; if (m && m.look && !m.liked) { learn(m.look, 1); m.liked = true; saveChat(); renderChat(); toast('Petunia lo recordará'); } break; }
    case 'aOcc': { const o = S.add.occ || (S.add.occ = []); const k = o.indexOf(d.v); k < 0 ? o.push(d.v) : o.splice(k, 1); S.keepScroll = true; render(); break; }
    case 'eOcc': { const it = byId(d.id), o = it.occ || (it.occ = []); const k = o.indexOf(d.v); k < 0 ? o.push(d.v) : o.splice(k, 1); await DB.put('items', it); S.keepScroll = true; render(); break; }
    case 'eLaundry': { const it = byId(d.id); it.laundry = !it.laundry; await DB.put('items', it); S.keepScroll = true; render(); break; }
    case 'laundryAll': { for (const it of S.items.filter(i => i.laundry)) { it.laundry = false; await DB.put('items', it); } toast('Todo limpio y listo para usarse'); render(); break; }
    case 'ltab': S.ltab = d.v; if (d.v === 'semana') bump('semana'); render(); setTimeout(checkGame, 50); break;
    case 'wOcc': { const x = S.week.days.find(y => y.date === d.d); x.occ = d.v; regenDay(d.d); S.keepScroll = true; render(); break; }
    case 'wRegen': regenDay(d.d); S.keepScroll = true; render(); break;
    case 'wAll': ensureWeek(true); render(); toast('Semana nueva lista'); break;
    case 'wOpen': { const x = S.week.days.find(y => y.date === d.d); if (x) { S.look = { ...x.look }; S.occ = x.occ; go('armar'); } break; }
    case 'voice': S.settings.voice = !S.settings.voice; LS.set('settings', S.settings); if (S.settings.voice) speak('¡Hola! Ahora puedo hablar, miau.'); S.keepScroll = true; render(); break;
    case 'closeSelfie': S.selfie = null; S.keepScroll = true; render(); toast(g('Petunia lo anotó: hoy te ves preciosa', 'Petunia lo anotó: hoy te ves muy bien')); break;
    case 'dDay': S.day = d.d; S.keepScroll = true; render(); break;
    case 'closeDay': S.day = null; S.keepScroll = true; render(); break;
    case 'calMove': { let m = S.cal.m + +d.v, y = S.cal.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } S.cal = { y, m }; render(); break; }
    case 'delWear': if (await ask('¿Borrar este registro del diario?')) { await DB.del('wears', d.id); S.wears = S.wears.filter(w => w.id !== d.id); S.day = null; render(); } break;
    case 'shareLook': openShare(S.look, S.occ, { acc: S.lookAcc }); break;
    case 'shareFav': { const lk = S.looks.find(x => x.id === d.id); if (lk) openShare(lk.items, lk.occ, { title: 'Mi look favorito', acc: lk.acc }); break; }
    case 'shareWear': { const w = S.wears.find(x => x.id === d.id); if (w) { S.day = null; openShare(wearLook(w), w.occ || 'casual', { date: w.date, photo: w.photo ? wearUrl(w) : null, title: 'Mi outfit' }); } break; }
    case 'doShare': doShare(); break;
    case 'closeShare': URL.revokeObjectURL(S.shareImg.url); S.shareImg = null; S.keepScroll = true; render(); break;
    case 'compraReset': S.compra = null; render(); break;
    case 'cCat': S.compra.cat = d.v; S.keepScroll = true; render(); break;
    case 'cColor': S.compra.color = d.v; S.keepScroll = true; render(); break;
    case 'compraBuy': { const c = S.compra; S.add = { cat: c.cat, color: c.color, colorTouched: true, brand: '', clima: CAT[c.cat].clima, src: c.small, srcUrl: URL.createObjectURL(c.small), small: c.small, cut: c.cut || null, cutUrl: c.cut ? c.url : null, useCut: !!c.cut }; S.compra = null; await vestir(S.add); go('add'); break; }
    case 'compraWish': { const c = S.compra; const e = { id: uid(), type: 'wish', cat: c.cat, color: c.color, img: c.cut || c.small, created: Date.now() }; await DB.put('extra', e); S.wish.push(e); S.compra = null; toast('Guardada en tu lista de deseos'); render(); break; }
    case 'delExtra': if (await ask('¿Quitar esta imagen?', 'Sí, quitar')) { await DB.del('extra', d.id); S.inspo = S.inspo.filter(x => x.id !== d.id); S.wish = S.wish.filter(x => x.id !== d.id); render(); } break;
    case 'recrear': { const e = S.inspo.find(x => x.id === d.id); if (!e) break; if (!S.items.length) { toast('Primero agrega prendas'); break; } S.look = recreate(e.pal || []); toast('Así lo recrearía con tu ropa'); go('armar'); break; }
    case 'avAcc': { toggleAcc(S.lookAcc || (S.lookAcc = []), d.v); if (S.lookAcc.some(id => (AV_ACC.find(a => a.id === id) || {}).sombrero) && !conSombrero()) { S.settings.hair = 'suelto'; LS.set('settings', S.settings); toast(g('Los sombreros van con el cabello suelto', 'Con chongo no cabe el sombrero')); } S.keepScroll = true; render(); break; }
    case 'disfraz': S.settings.disfraz = S.settings.disfraz === false; LS.set('settings', S.settings); S.keepScroll = true; render(); break;
    case 'hair': S.settings.hair = d.v; if (!conSombrero() && S.lookAcc) S.lookAcc = S.lookAcc.filter(id => !(AV_ACC.find(a => a.id === id) || {}).sombrero); LS.set('settings', S.settings); S.keepScroll = true; render(); break;
    case 'quick': sendChat(d.q); break;
    case 'chatSend': { const i = document.getElementById('msg'); const v = i.value; i.value = ''; sendChat(v); i.focus(); break; }
    case 'pickCombine': if (!S.items.length) { toast('Primero agrega prendas'); break; } S.pick = true; S.keepScroll = true; render(); break;
    case 'closePick': S.pick = false; S.keepScroll = true; render(); break;
    case 'pickItem': {
      const it = byId(d.id); S.pick = false; if (S.view !== 'chat') S.view = 'chat';
      S.chat.push({ from: 'me', text: `¿Qué combina con ${tuItem(it).replace(/^tus? /, m => m === 'tu ' ? 'mi ' : 'mis ')}?` });
      const l = lookWith(it);
      S.chat.push({ from: 'pet', exp: 'enamorada', text: combineText(it, l), look: l, againItem: it.id });
      saveChat(); render(); break;
    }
    case 'chatLook': { const m = S.chat[+d.i]; if (m && m.look) { S.look = { ...m.look }; if (m.occ) S.occ = m.occ; go('armar'); } break; }
    case 'chatAgain': { const m = S.chat[+d.i]; if (!m) break; const r = m.againItem && byId(m.againItem) ? (l => ({ exp: 'guino', text: `Otra idea con ${tuItem(byId(m.againItem))}: ${lookText(l, m.againItem)}.`, look: l, againItem: m.againItem }))(lookWith(byId(m.againItem))) : petReply(m.again); S.chat.push({ from: 'pet', ...r }); saveChat(); renderChat(); break; }
    case 'chatUse': { const it = byId(d.id); if (it) { S.look = lookWith(it); go('armar'); } break; }
    case 'chatClear': if (await ask('¿Borrar la conversación con Petunia?', 'Sí, borrar', 'triste')) { S.chat = []; saveChat(); render(); } break;
    case 'cat': S.cat = d.c; S.fColor = S.fBrand = null; go('cat'); break;
    case 'add': S.add = { cat: d.c || S.cat || 'blusas', color: 'Blanco', brand: '', clima: CAT[d.c || S.cat || 'blusas'].clima }; go('add'); break;
    case 'closeAdd': S.add = null; go(S.cat ? 'cat' : 'closet'); break;
    case 'aCat': S.add.cat = d.v; S.add.clima = CAT[d.v].clima; await vestir(S.add); render(); break;
    case 'molde': { const o = d.id ? byId(d.id) : S.add; o.molde[d.k] = d.v; await vestir(o); if (d.id) await DB.put('items', o); S.keepScroll = true; render(); break; }
    case 'aColor': S.add.color = d.v; S.add.colorTouched = true; S.add.autoColor = false; S.keepScroll = true; render(); break;
    case 'aClima': S.add.clima = d.v; S.keepScroll = true; render(); break;
    case 'toggleCut': S.add.useCut = !S.add.useCut; S.keepScroll = true; render(); break;
    case 'retryCut': startCut(); break;
    case 'saveItem': saveItem(); break;
    case 'hideInstall': S.settings.hideInstall = true; LS.set('settings', S.settings); render(); break;
    case 'otra': regenDay(todayStr()); S.keepScroll = true; render(); break;
    case 'verArmar': S.look = { ...todayLook() }; go('armar'); break;
    case 'occ': S.occ = d.v; S.keepScroll = true; render(); break;
    case 'cyc': {
      const lists = slotLists(), k = d.k, list = lists[k]; if (!list.filter(Boolean).length) break;
      const cur = list.findIndex(x => (x ? x.id : null) === (S.look[k] || null));
      const n = list[(Math.max(cur, 0) + Number(d.d) + list.length) % list.length];
      S.look[k] = n ? n.id : null;
      if (k === 'top' && n && n.cat !== 'vestidos' && !S.look.bottom && lists.bottom.length) S.look.bottom = lists.bottom[0].id;
      S.keepScroll = true; render(); break;
    }
    case 'shuffle': S.look = suggest(S.occ); S.lookAcc = autoAcc(); S.keepScroll = true; render(); break;
    case 'saveLook': {
      const l = resolve(S.look); if (!l.top) { toast('Primero agrega prendas a tu closet'); break; }
      const lk = { id: uid(), items: { ...S.look, bottom: l.top.cat === 'vestidos' ? null : S.look.bottom }, acc: [...(S.lookAcc || [])], occ: S.occ, created: Date.now() };
      await DB.put('looks', lk); S.looks.push(lk); toast('Look guardado en tus favoritos'); addXP(5, 'look'); break;
    }
    case 'wear': case 'wearLook': {
      const src = a === 'wear' ? S.look : (S.looks.find(x => x.id === d.id) || {}).items;
      const l = resolve(src); if (!l.top) { toast('Primero agrega prendas a tu closet'); break; }
      const w = { id: uid(), date: todayStr(), at: Date.now(), ids: Object.entries(src).filter(([k, v]) => v && !(k === 'bottom' && l.top.cat === 'vestidos')).map(([, v]) => v) };
      w.occ = a === 'wear' ? S.occ : ((S.looks.find(x => x.id === d.id) || {}).occ || 'casual');
      await DB.put('wears', w); S.wears.push(w); learn(src, 0.5);  /* ponérselo también enseña */ if (typeof addXP === 'function') addXP(5, 'wear'); S.selfie = w; S.keepScroll = true; render(); break;
    }
    case 'openLook': { const lk = S.looks.find(x => x.id === d.id); if (lk) { S.look = { ...lk.items }; S.occ = lk.occ; S.lookAcc = [...(lk.acc || [])]; go('armar'); } break; }
    case 'delLook': if (await ask('¿Borrar este look?')) { await DB.del('looks', d.id); S.looks = S.looks.filter(x => x.id !== d.id); render(); } break;
    case 'fColor': S.fColor = d.v || null; S.keepScroll = true; render(); break;
    case 'fBrand': S.fBrand = d.v || null; S.keepScroll = true; render(); break;
    case 'item': S.sheet = d.id; S.keepScroll = true; render(); break;
    case 'closeSheet': S.sheet = null; S.keepScroll = true; render(); break;
    case 'eCat': case 'eColor': case 'eClima': {
      const it = byId(d.id); it[{ eCat: 'cat', eColor: 'color', eClima: 'clima' }[a]] = d.v; if (a === 'eCat') await vestir(it); await DB.put('items', it); S.keepScroll = true; render(); break;
    }
    case 'useItem': { const it = byId(d.id); S.look = S.look || suggest(); S.look[slotOf(it)] = it.id; if (it.cat === 'vestidos') S.look.bottom = null; go('armar'); break; }
    case 'delItem': if (await ask('¿Borrar esta prenda de tu closet?')) {
      await DB.del('items', d.id); S.items = S.items.filter(x => x.id !== d.id); if (urls.has(d.id)) { URL.revokeObjectURL(urls.get(d.id)); urls.delete(d.id); }
      S.sheet = null; if (S.look) ORDER.forEach(k => { if (S.look[k] === d.id) S.look[k] = null; }); render();
    } break;
    case 'glasses': S.settings.glasses = !S.settings.glasses; LS.set('settings', S.settings); render(); break;
    case 'perfil': abrirPerfil(); break;
    case 'saberQuita': saberQuita(d.t, d.v); S.keepScroll = true; render(); break;
    case 'saberNada': if (await ask('¿Olvido todo lo que aprendí de tus gustos? Lo que me contaste se queda.', 'Sí, olvidar', 'triste')) { S.prefs = { pairs: {}, colors: {}, occ: {}, menos: {} }; LS.set('prefs', S.prefs); render(); } break;
    case 'pregNo': if (el.tagName !== 'BUTTON' && e.target.closest('[data-stop]')) break; S.preg = null; S.keepScroll = true; render(); break;
    case 'pregSi': pregSi(d.v); S.keepScroll = true; render(); break;
    case 'cuentaAtras': S.cuenta = null; S.perfil ? go('ajustes') : abrirPerfil(); break;
    case 'nubeYa': sincronizar(); break;
    case 'nubeClave': S.cuenta = { nueva: true }; go('cuenta'); break;
    case 'nubeSalir': if (await ask('Si cierras sesión, lo nuevo se queda solo en este celular hasta que vuelvas a entrar.', 'Cerrar sesión', 'pensando')) await salirNube(); break;
    case 'nubeBorrar': if (await ask('Esto borra tu closet, tu diario y tus gustos de la nube y cierra tu sesión. En este celular se quedan.', 'Sí, borrar de la nube', 'sorprendida')) { try { await borraNube(); toast('Listo, ya no hay nada tuyo en la nube'); } catch (e) { toast('No se pudo borrar. Revisa tu conexión.'); } render(); } break;
    case 'pf': eligePerfil(d.k, d.v); S.keepScroll = true; render(); break;
    case 'pfAtras': if (S.nuevo.paso) { S.nuevo.paso--; render(); } else go('ajustes'); break;
    case 'pfSigue': if (S.nuevo.paso === PASOS.length - 1) guardarPerfil(); else { S.nuevo.paso++; render(); } break;
    case 'deCero': if (await ask('Esto borra todo de este celular, incluidos los gustos y el perfil. ' + (N.ses ? 'Lo que ya está en la nube se queda ahí.' : 'Haz un respaldo antes si lo quieres conservar.'), 'Sí, empezar de cero', 'sorprendida')) await empezarDeCero(); break;
    case 'export': exportAll(); break;
    case 'wipe': if (await ask(`Esto borra todas tus prendas, looks y registros de este celular${N.uid ? ' y de la nube' : ''}. ` + g('¿Segura?', '¿Seguro?'), 'Sí, borrar todo', 'sorprendida')) { await Promise.all(['items', 'looks', 'wears'].map(DB.clear)); await loadAll(); go('inicio'); } break;
  }
});
document.addEventListener('input', async e => {
  const k = e.target.dataset.in; if (!k) return;
  if (k === 'q') { S.q = e.target.value; const r = document.getElementById('res'); if (r) r.innerHTML = S.q ? results(searchItems()) : `<div class="folders" style="margin-top:20px">${CATS.map(c => folder(c, S.items.filter(i => i.cat === c.id).length)).join('')}</div>`; }
  if (k === 'pfNombre' || k === 'pfEdad') { S.nuevo[k === 'pfNombre' ? 'nombre' : 'edad'] = k === 'pfEdad' ? parseInt(e.target.value, 10) || 0 : e.target.value; document.querySelector('[data-a="pfSigue"]').disabled = !listo(S.nuevo); }
  if (k === 'brand') S.add.brand = e.target.value;
  if (k === 'name') { S.settings.name = e.target.value || g('Fery', ''); LS.set('settings', S.settings); }
  if (k === 'eBrand') { const it = byId(e.target.dataset.id); it.brand = e.target.value.trim(); clearTimeout(it._t); it._t = setTimeout(() => { const { _t, ...clean } = it; DB.put('items', clean); }, 400); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset.in;
  if (k === 'photo') onPhoto(e.target.files[0]);
  if (k === 'import') importAll(e.target.files[0]);
  if (k === 'wearPhoto') setWearPhoto(e.target.dataset.id, e.target.files[0]);
  if (k === 'compraPhoto') onCompraPhoto(e.target.files[0]);
  if (k === 'inspoPhoto') addInspo(e.target.files[0]);
});

/* ====== Aviso de nueva versión ====== */
function showUpdate() {
  if (document.getElementById('upd')) return;
  const d = document.createElement('div'); d.id = 'upd'; d.className = 'box row';
  d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 12px);width:min(440px,calc(100% - 40px));padding:10px 12px;gap:10px;z-index:80;background:var(--mint)';
  d.innerHTML = `${petunia('emocionada', 44)}<b style="flex:1;font-size:14px">${MASCOTA} trae novedades para ti</b><button class="btn y" style="height:40px;font-size:13px" onclick="location.reload()">Actualizar</button>`;
  document.body.appendChild(d);
}

/* ====== Inicio ====== */
async function loadAll() {
  let extra = [];
  try { [S.items, S.looks, S.wears, extra] = await Promise.all(['items', 'looks', 'wears', 'extra'].map(DB.all)); }
  catch (e) { S.items = []; S.looks = []; S.wears = []; console.warn('IndexedDB', e); }
  S.inspo = (extra || []).filter(e => e.type === 'inspo').sort((a, b) => b.created - a.created); S.wish = (extra || []).filter(e => e.type === 'wish');
  S.items = S.items.map(({ _t, ...i }) => i); S.look = null; vestirPendientes();
}
/* iOS deja la app en memoria: si amaneció, se piden clima y outfit nuevos */
let dia = todayStr();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || dia === todayStr()) return;
  dia = todayStr(); S.weather = null; loadWeather(); if (S.view === 'inicio') render();
});
(async () => {
  await loadAll();
  if (S.perfil) { loadWeather(); render(); setTimeout(checkGame, 1500); } else abrirPerfil();
  sincronizar();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) {
      const had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update(); }));
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) showUpdate(); });
    }
  } catch {}
})();
