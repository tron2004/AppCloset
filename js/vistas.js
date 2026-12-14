'use strict';
/* ====== Vistas ====== */
function vInicio() {
  if (!S.today) { const wp = typeof todayPlan === 'function' && todayPlan(); S.today = wp ? { ...wp.look } : suggest(); }
  const l = resolve(S.today), t = tip(S.today, 'casual'), n = esc(S.settings.name);
  if (todaySurprise()) { t.exp = 'aniversario'; t.text = 'Hoy es un día especial, miau. ' + cap(t.text.replace(/^Miau[.,] /, '')); }
  const counts = c => S.items.filter(i => i.cat === c).length;
  const has = l.top || l.bottom;
  return `<div class="screen">
  <div class="row between">
    <button class="ibtn" data-a="go" data-v="ajustes" aria-label="Ajustes">${ic('gear', 22, 2)}</button>
    <div class="row">
      <span class="box row" style="height:48px;padding:0 12px;gap:6px;background:var(--blue);box-shadow:3px 3px 0 #111;font-weight:800">${ic(wIcon(), 18)}${S.weather ? S.weather.t + '°' : season()}</span>
      <button class="ibtn" data-a="go" data-v="logros" aria-label="Logros" style="background:var(--yellow);position:relative">${ic('trophy', 22, 2)}<span style="position:absolute;top:-8px;right:-8px;background:#111;color:#fff;border-radius:10px;font-size:11px;font-weight:800;padding:2px 6px">${typeof levelOf === 'function' ? levelOf(S.game.xp) : 1}</span></button>
      <button class="ibtn" data-a="go" data-v="closet" data-focus="1" aria-label="Buscar">${ic('search', 20)}</button>
    </div>
  </div>
  <p style="margin:18px 0 0;font-weight:700">${greeting()}, ${n}</p>
  <h1 class="big" style="margin-top:4px">¿Qué me pongo<br>hoy?</h1>
  ${isIOS && !standalone && !S.settings.hideInstall ? `<div class="box" style="margin-top:16px;padding:12px;background:var(--yellow);font-size:14px;font-weight:600;line-height:1.4">Instálame: toca <b>Compartir</b> y luego <b>"Agregar a pantalla de inicio"</b>. <button data-a="hideInstall" class="chip" style="height:30px;margin-top:6px">Entendido</button></div>` : ''}
  ${todaySurprise() ? `<button class="box row" data-a="surpOpen" style="margin-top:16px;width:100%;padding:12px;gap:12px;background:#FFD9E4;text-align:left"><img src="${petSrc('aniversario')}" width="64" height="64" alt=""><span><b style="display:block;font-size:16px">${esc(todaySurprise().titulo)}</b><span style="font-size:13px;font-weight:600">Petunia trae algo de parte de ${esc(S.sorp.firma || 'Mario')}. Toca para verlo.</span></span></button>` : ''}
  <div class="row" style="margin-top:16px">
    <button class="box row" data-a="add" style="flex:1;height:56px;padding:0 14px;font-size:15px;font-weight:600;color:var(--muted)">${ic('cam', 20, 2)}Foto de una prenda nueva</button>
    <button class="ibtn" data-a="add" style="width:56px;height:56px;background:var(--yellow);box-shadow:4px 4px 0 #111" aria-label="Agregar prenda">${ic('plus', 24, 2.6)}</button>
  </div>
  <div class="box" style="margin-top:16px;padding:14px;background:var(--blue)">
    <div class="row" style="align-items:flex-start;gap:12px">
      ${petunia(t.exp, 72)}
      <div style="flex:1"><p style="margin:0;font-size:12px;font-weight:800;letter-spacing:.5px">PETUNIA DICE</p><p style="margin:4px 0 0;font-size:14px;line-height:1.38;font-weight:600">${esc(t.text)}</p><button class="chip" data-a="go" data-v="chat" style="margin-top:10px;height:34px;font-size:13px">Platicar con Petunia</button></div>
    </div>
    ${has ? `<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">${['top', 'bottom', 'coat', 'shoes', 'bag'].filter(k => l[k]).map(k => `<div class="box" style="width:56px;height:56px;box-shadow:none;display:flex;align-items:center;justify-content:center;border-radius:10px">${thumb(l[k], 54)}</div>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn" data-a="otra" style="flex:1;height:46px">Otra idea</button><button class="btn y" data-a="verArmar" style="flex:1;height:46px">Verme así</button></div>` : ''}
  </div>
  ${typeof memoryCard === 'function' ? memoryCard() : ''}
  <h2>Mi closet</h2>
  <div class="folders">${CATS.map(c => folder(c, counts(c.id))).join('')}</div>
  </div>`;
}
const folder = (c, n) => `<button class="folder" data-a="cat" data-c="${c.id}"><div class="tab" style="background:${c.c}"></div><div class="body"><div class="row between" style="align-items:flex-start"><span class="ico" style="background:${c.c}">${ic(c.icon, 26, 1.9, '#111', '#fff')}</span><span style="font-size:12px;font-weight:500">${n} ${n === 1 ? 'prenda' : 'prendas'}</span></div><span style="font-size:16px;font-weight:800">${c.name}</span></div></button>`;

function vCloset() {
  return `<div class="screen">
  <div class="row between"><h1 class="big" style="margin:0">Mi closet</h1><button class="ibtn" data-a="add" style="background:var(--yellow)" aria-label="Agregar prenda">${ic('plus', 22, 2.6)}</button></div>
  <p class="muted" style="margin:6px 0 0">${S.items.length} prendas</p>
  <div class="row" style="margin-top:14px;gap:8px"><button class="chip" style="flex:1;display:flex;align-items:center;justify-content:center;gap:4px;background:var(--yellow)" data-a="go" data-v="stats">${ic('chart', 16, 2.2)}Números</button><button class="chip" style="flex:1.2;display:flex;align-items:center;justify-content:center;gap:4px;background:var(--mint)" data-a="go" data-v="compra">${ic('bag2', 16, 2.2)}¿Me lo compro?</button><button class="chip" style="flex:1.1;display:flex;align-items:center;justify-content:center;gap:4px;background:var(--lila)" data-a="go" data-v="inspo">${ic('image', 16, 2.2)}Inspiración</button></div>
  <label class="sr" for="q">Buscar</label>
  <div class="box row" style="margin-top:16px;height:52px;padding:0 14px">${ic('search', 18)}<input id="q" data-in="q" class="field" style="border:none;height:46px;padding:0;box-shadow:none" placeholder="Buscar por marca, color o tipo" value="${esc(S.q)}"></div>
  ${S.items.some(i => i.laundry) ? `<div class="box row" style="margin-top:14px;padding:10px 12px;gap:10px;background:var(--blue)"><b style="flex:1;font-size:14px">${S.items.filter(i => i.laundry).length} en lavandería</b><button class="chip" data-a="laundryAll">Ya está todo limpio</button></div>` : ''}
  <div id="res">${S.q ? results(searchItems()) : `<div class="folders" style="margin-top:20px">${CATS.map(c => folder(c, S.items.filter(i => i.cat === c.id).length)).join('')}</div>`}</div>
  </div>`;
}
function searchItems() {
  const q = S.q.toLowerCase().trim();
  return S.items.filter(i => [i.brand, i.color, CAT[i.cat].name, CAT[i.cat].one].join(' ').toLowerCase().includes(q));
}
function results(list) {
  if (!list.length) return `<div class="empty">${petunia('confundida', 90)}<p style="font-weight:700">No encontré nada, miau.</p></div>`;
  return `<div class="grid2" style="margin-top:18px">${list.map(it => `<button class="item" data-a="item" data-id="${it.id}"><div class="ph checker" style="position:relative">${thumb(it, 140)}${it.laundry ? '<span class="chip" style="position:absolute;left:6px;top:6px;height:26px;font-size:11px;padding:0 8px;background:var(--blue)">Lavandería</span>' : ''}</div><p>${esc(CAT[it.cat].one[0].toUpperCase() + CAT[it.cat].one.slice(1))} ${esc(colorAdj(it.color, CAT[it.cat].g, CAT[it.cat].pl))}</p><small>${esc(it.brand || 'Sin marca')}</small></button>`).join('')}</div>`;
}
function vCat() {
  const c = CAT[S.cat];
  let list = S.items.filter(i => i.cat === c.id);
  const colors = [...new Set(list.map(i => i.color))], brands = [...new Set(list.map(i => i.brand).filter(Boolean))].sort();
  if (S.fColor) list = list.filter(i => i.color === S.fColor);
  if (S.fBrand) list = list.filter(i => i.brand === S.fBrand);
  list.sort((a, b) => b.created - a.created);
  return `<div class="screen">
  <div class="row between"><button class="ibtn" data-a="go" data-v="closet" aria-label="Regresar">${ic('back', 20, 2.4)}</button><button class="ibtn" data-a="add" data-c="${c.id}" style="background:var(--yellow)" aria-label="Agregar">${ic('plus', 22, 2.6)}</button></div>
  <div class="row" style="margin-top:18px;gap:12px"><span class="ibtn" style="width:54px;height:54px;background:${c.c}">${ic(c.icon, 32, 1.9, '#111', '#fff')}</span><div><h1 class="big" style="margin:0;font-size:34px">${c.name}</h1><p class="muted" style="margin:2px 0 0">${S.items.filter(i => i.cat === c.id).length} prendas</p></div></div>
  ${colors.length > 1 ? `<span class="label">COLOR</span><div class="scrollx"><button class="chip ${!S.fColor ? 'on' : ''}" data-a="fColor" data-v="">Todos</button>${colors.map(n => `<button class="dot ${S.fColor === n ? 'on' : ''}" data-a="fColor" data-v="${esc(n)}" style="background:${COLOR[n].hex}" aria-label="${esc(n)}"></button>`).join('')}</div>` : ''}
  ${brands.length > 1 ? `<span class="label">MARCA</span><div class="scrollx"><button class="chip ${!S.fBrand ? 'on' : ''}" data-a="fBrand" data-v="" style="--c:var(--lila)">Todas</button>${brands.map(b => `<button class="chip ${S.fBrand === b ? 'on' : ''}" data-a="fBrand" data-v="${esc(b)}" style="--c:var(--lila)">${esc(b)}</button>`).join('')}</div>` : ''}
  ${list.length ? results(list) : `<div class="empty">${petunia('pensando', 90)}<p style="font-weight:700">Aún no hay ${c.name.toLowerCase()} aquí.</p><button class="btn y" data-a="add" data-c="${c.id}" style="margin:12px auto 0">Agregar ${c.one}</button></div>`}
  </div>`;
}

function slotLists() {
  const by = s => S.items.filter(i => slotOf(i) === s).sort((a, b) => a.cat.localeCompare(b.cat) || a.created - b.created);
  return { top: by('top'), coat: [null, ...by('coat')], bottom: by('bottom'), shoes: by('shoes'), bag: [null, ...by('bag')] };
}
function vArmar() {
  if (!S.look) S.look = S.today ? { ...S.today } : suggest(S.occ);
  const l = resolve(S.look), t = tip(S.look, S.occ), lists = slotLists(), dress = l.top && l.top.cat === 'vestidos';
  const rows = [['top', 'ARRIBA'], ['bottom', 'ABAJO'], ['coat', 'ABRIGO'], ['shoes', 'ZAPATOS'], ['bag', 'BOLSA']].map(([k, lab]) => {
    const it = l[k], off = k === 'bottom' && dress, empty = !lists[k].filter(Boolean).length;
    const name = off ? 'Con vestido' : it ? `${CAT[it.cat].one[0].toUpperCase() + CAT[it.cat].one.slice(1)} ${colorAdj(it.color, CAT[it.cat].g, CAT[it.cat].pl)}${it.brand ? ' · ' + it.brand : ''}` : empty ? 'Aún no tienes' : 'Sin ' + lab.toLowerCase();
    return `<div class="box slot" style="box-shadow:3px 3px 0 #111;${off ? 'opacity:.55' : ''}"><button class="ibtn sm" data-a="cyc" data-k="${k}" data-d="-1" aria-label="Anterior" ${off || empty ? 'disabled' : ''}>${ic('back', 16, 2.8)}</button><span class="th checker">${thumb(it)}</span><div class="nm"><span>${lab}</span><b>${esc(name)}</b></div><button class="ibtn sm" data-a="cyc" data-k="${k}" data-d="1" aria-label="Siguiente" ${off || empty ? 'disabled' : ''}>${ic('next', 16, 2.8)}</button></div>`;
  }).join('');
  return `<div class="screen">
  <div class="row between"><button class="ibtn" data-a="go" data-v="inicio" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900;letter-spacing:-.5px">Arma tu look</h1><button class="ibtn" data-a="saveLook" style="background:var(--pink)" aria-label="Guardar look">${ic('looks', 22, 2, '#111', '#fff')}</button></div>
  <div class="row" style="margin-top:14px;gap:8px;justify-content:center;flex-wrap:wrap">${OCCS.map(([id, n, c]) => `<button class="chip ${S.occ === id ? 'on' : ''}" style="--c:${c}" data-a="occ" data-v="${id}">${n}</button>`).join('')}</div>
  ${(() => { const sc = sceneBg(); return `<div class="stage" style="position:relative;background:${sc.bg}">${sc.svg}<div style="position:relative;display:flex;align-items:flex-end;gap:6px;width:100%;height:100%">${avatar(l, 132, 254, S.lookAcc)}<div style="flex:1;align-self:stretch;display:flex;flex-direction:column;gap:8px;padding-top:16px">`; })()}${petunia(t.exp, 72)}<div class="bubble" style="font-size:13px">${esc(t.text)}</div></div></div></div>
  <div class="scrollx" style="margin-top:12px"><span style="font-size:11px;font-weight:800;letter-spacing:1px;align-self:center;flex-shrink:0">PEINADO</span>${HAIRS.map(([k, n]) => `<button class="chip ${hairNow() === k ? 'on' : ''}" style="--c:var(--lila);height:34px;font-size:12px;flex-shrink:0" data-a="hair" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="scrollx" style="margin-top:12px"><span style="font-size:11px;font-weight:800;letter-spacing:1px;align-self:center;flex-shrink:0">ACCESORIOS</span>${AV_ACC.map(a => `<button class="chip ${(S.lookAcc || []).includes(a.id) ? 'on' : ''}" style="--c:var(--yellow);height:34px;font-size:12px;flex-shrink:0" data-a="avAcc" data-v="${a.id}">${a.name}</button>`).join('')}</div>
  <div class="row" style="margin-top:12px;gap:10px"><button class="btn p" data-a="like" data-v="1" style="flex:1;height:44px;font-size:14px">${ic('looks', 18, 2, '#111', '#fff')}Me encanta</button><button class="btn" data-a="like" data-v="-1" style="flex:1;height:44px;font-size:14px">No me convence</button></div>
  <div style="margin-top:14px;display:flex;flex-direction:column;gap:9px">${rows}</div>
  <div class="row" style="margin-top:16px;gap:12px"><button class="btn" data-a="shuffle" style="flex:1">${ic('shuffle', 18)}Sorpréndeme</button><button class="btn y" data-a="wear" style="flex:1.2">Me lo pongo</button><button class="ibtn" data-a="shareLook" style="width:54px;height:54px;background:var(--blue);box-shadow:4px 4px 0 #111" aria-label="Compartir look">${ic('share', 22, 2.2)}</button></div>
  </div>`;
}

function vFavs() {
  const looks = [...S.looks].sort((a, b) => b.created - a.created);
  const worn = S.wears.length;
  return `<div class="screen">
  ${looksTabs()}
  <p class="muted" style="margin:12px 0 0">${looks.length} guardados · ${worn} días registrados</p>
  ${looks.length ? `<div style="display:flex;flex-direction:column;gap:16px;margin-top:18px">${looks.map(lk => {
    const l = resolve(lk.items);
    return `<div class="box row" style="padding:10px;gap:12px;align-items:stretch"><div style="background:${(OCCS.find(o => o[0] === lk.occ) || OCCS[0])[2]};border:2px solid #111;border-radius:10px;display:flex;align-items:flex-end;justify-content:center;width:96px">${avatar(l, 84, 168, lk.acc)}</div>
    <div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0"><b style="font-size:16px">${(OCCS.find(o => o[0] === lk.occ) || OCCS[0])[1]}</b><span class="muted" style="font-size:12px">${new Date(lk.created).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</span>
    <div class="row" style="gap:6px;flex-wrap:wrap">${Object.values(l).filter(Boolean).map(it => `<span class="th checker" style="width:36px;height:36px;border:2px solid #111;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden">${thumb(it, 36)}</span>`).join('')}</div>
    <div class="row" style="margin-top:auto;gap:8px"><button class="btn y" style="height:40px;flex:1;font-size:13px" data-a="wearLook" data-id="${lk.id}">Me lo pongo</button><button class="ibtn" style="width:40px;height:40px;box-shadow:none" data-a="shareFav" data-id="${lk.id}" aria-label="Compartir">${ic('share', 18)}</button><button class="ibtn" style="width:40px;height:40px;box-shadow:none" data-a="openLook" data-id="${lk.id}" aria-label="Editar">${ic('armar', 20, 2)}</button><button class="ibtn" style="width:40px;height:40px;box-shadow:none" data-a="delLook" data-id="${lk.id}" aria-label="Borrar">${ic('trash', 18)}</button></div></div></div>`;
  }).join('')}</div>` : `<div class="empty">${petunia('enamorada', 100)}<p style="font-weight:700">Cuando armes un look que te encante, guárdalo con el corazón.</p><button class="btn y" data-a="go" data-v="armar" style="margin:12px auto 0">Armar un look</button></div>`}
  </div>`;
}

const LTABS = [['favs', 'Favoritos'], ['semana', 'Mi semana'], ['diario', 'Diario']];
const looksTabs = () => `<h1 class="big" style="margin:0">Mis looks</h1><div class="row" style="margin-top:14px;gap:8px">${LTABS.map(([k, n]) => `<button class="chip ${(S.ltab || 'favs') === k ? 'on' : ''}" style="--c:var(--pink);flex:1" data-a="ltab" data-v="${k}">${n}</button>`).join('')}</div>`;
function vLooks() { const t = S.ltab || 'favs'; return t === 'semana' ? vSemana() : t === 'diario' && typeof vDiario === 'function' ? vDiario() : vFavs(); }

function vAjustes() {
  return `<div class="screen">
  <div class="row"><button class="ibtn" data-a="go" data-v="inicio" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">Ajustes</h1></div>
  <label class="label" for="nm">TU NOMBRE</label><input id="nm" class="field" data-in="name" value="${esc(S.settings.name)}">
  <span class="label">AVATAR</span>
  <div class="box row" style="padding:12px;gap:12px"><div style="background:var(--blue);border:2px solid #111;border-radius:10px;padding:4px 10px 0">${avatar({}, 70, 140)}</div><div style="flex:1"><b>Usar lentes</b><p class="muted" style="margin:4px 0 10px;font-size:13px">Tu avatar con tus lentes redondos.</p><button class="chip ${S.settings.glasses ? 'on' : ''}" data-a="glasses">${S.settings.glasses ? 'Con lentes' : 'Sin lentes'}</button></div></div>
  <div class="box" style="padding:12px;margin-top:12px"><b>Peinado del avatar</b><p class="muted" style="margin:4px 0 10px;font-size:13px">Se usa en todos tus looks. También lo cambias en Armar.</p><div class="chips">${HAIRS.map(([k, n]) => `<button class="chip ${hairNow() === k ? 'on' : ''}" data-a="hair" data-v="${k}">${n}</button>`).join('')}</div></div>
  <div class="box row" style="padding:12px;margin-top:12px;gap:12px">${petunia('feliz', 64)}<div style="flex:1"><b>Disfraces de Petunia</b><p class="muted" style="margin:4px 0 10px;font-size:13px">Navidad en diciembre y Halloween en octubre.</p><button class="chip ${S.settings.disfraz !== false ? 'on' : ''}" data-a="disfraz">${S.settings.disfraz !== false ? 'Activados' : 'Apagados'}</button></div></div>
  <span class="label">PETUNIA CON IA <span class="muted" style="letter-spacing:0">· opcional y gratis</span></span>
  <div class="box" style="padding:14px"><p style="margin:0 0 10px;font-size:14px;line-height:1.4;font-weight:500">Pega la dirección de tu Cloudflare Worker (instrucciones en <b>worker/LEEME-IA.md</b> del repositorio). Sin esto, Petunia sigue contestando sola.</p>
  <label class="sr" for="iaUrl">Dirección del worker</label><input id="iaUrl" class="field" data-in="iaUrl" value="${esc(S.settings.iaUrl || '')}" placeholder="${IA_URL_DEFAULT ? 'Ya viene configurada (déjalo vacío)' : 'https://petunia-ia.….workers.dev'}" autocomplete="off" inputmode="url">
  <button class="btn b" data-a="iaTest" style="width:100%;margin-top:10px;height:46px">Probar conexión</button><p id="iaState" class="muted" style="margin:8px 0 0;font-size:13px"></p></div>
  <span class="label">RESPALDO</span>
  <div class="box" style="padding:14px"><p style="margin:0 0 12px;font-size:14px;line-height:1.4;font-weight:500">Tu closet vive solo en este celular. Haz un respaldo de vez en cuando y guárdalo en Archivos o iCloud.</p>
  <div class="row" style="gap:10px"><button class="btn b" data-a="export" style="flex:1;height:48px">Hacer respaldo</button><label class="btn" style="flex:1;height:48px;position:relative">Restaurar<input type="file" accept="application/json,.json" data-in="import" style="position:absolute;inset:0;opacity:0"></label></div></div>
  <span class="label">ZONA DE PELIGRO</span>
  <button class="btn" data-a="wipe" style="width:100%;background:#fff;color:#B00020">Borrar todo mi closet</button>
  <div class="empty">${petunia('saludo', 90)}<p class="muted" style="font-size:13px">Fery's · hecho con amor por Mario</p></div>
  </div>`;
}

function vAdd() {
  const a = S.add;
  if (!a.src) return `<div class="screen">
  <div class="row between"><button class="ibtn" data-a="closeAdd" aria-label="Cerrar">${ic('x', 18, 2.6)}</button><span style="font-weight:800;font-size:13px">PASO 1 DE 2</span></div>
  <h1 class="big">Nueva prenda</h1>
  <p class="muted" style="margin:8px 0 18px;line-height:1.4">Extiéndela bien sobre la cama o el piso, con buena luz y tomada desde arriba. Petunia le quita el fondo y se la pone a tu avatar.</p>
  <label class="drop box">${ic('cam', 46, 1.8)}<span>Tomar o elegir foto</span><input type="file" accept="image/*" data-in="photo"></label>
  </div>`;
  const c = CAT[a.cat];
  return `<div class="screen">
  <div class="row between"><button class="ibtn" data-a="closeAdd" aria-label="Cerrar">${ic('x', 18, 2.6)}</button><span style="font-weight:800;font-size:13px">PASO 2 DE 2</span></div>
  <h1 class="big" style="font-size:32px">Nueva prenda</h1>
  <div class="box ${a.cut ? 'checker' : ''}" style="margin-top:14px;height:260px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
    <img src="${a.useCut && a.cut ? a.cutUrl : a.srcUrl}" alt="Foto de la prenda" style="max-width:92%;max-height:92%;object-fit:contain">
    ${a.busy ? `<div style="position:absolute;left:12px;right:12px;bottom:12px" class="box" ><div style="padding:10px"><div class="row" style="gap:8px;margin-bottom:8px">${petunia('pensando', 34)}<b style="font-size:13px">${esc(a.msg)}</b></div><div class="bar"><i style="width:${Math.round((a.prog || 0) * 100)}%"></i></div></div></div>` : ''}
    ${a.cut && !a.busy ? `<span class="chip" style="position:absolute;top:10px;left:10px;height:32px;background:var(--mint);font-size:12px">${ic('check', 14, 3)} Fondo quitado</span>` : ''}
  </div>
  <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
    ${a.cut ? `<button class="chip" data-a="toggleCut">${a.useCut ? 'Usar foto original' : 'Usar sin fondo'}</button>` : ''}
    ${!a.cut && !a.busy ? `<button class="chip" data-a="retryCut">Quitar fondo</button>` : ''}
    <label class="chip" style="position:relative;display:flex;align-items:center">Otra foto<input type="file" accept="image/*" data-in="photo" style="position:absolute;inset:0;opacity:0"></label>
  </div>
  ${a.err ? `<div class="row" style="margin-top:10px;gap:10px">${petunia('nerviosa', 52)}<p style="margin:0;font-size:13px;font-weight:600;color:#8A1C1C">${esc(a.err)}</p></div>` : ''}
  <span class="label">CATEGORÍA</span>
  <div class="chips">${CATS.map(k => `<button class="chip ${a.cat === k.id ? 'on' : ''}" style="--c:${k.c}" data-a="aCat" data-v="${k.id}">${k.one[0].toUpperCase() + k.one.slice(1)}</button>`).join('')}</div>
  <span class="label">COLOR ${a.autoColor ? '<span class="muted" style="letter-spacing:0">· lo detectó Petunia</span>' : ''}</span>
  <div class="scrollx" style="flex-wrap:wrap">${COLORS.map(k => `<button class="dot ${a.color === k.name ? 'on' : ''}" style="background:${k.hex}" data-a="aColor" data-v="${k.name}" aria-label="${k.name}"></button>`).join('')}</div>
  <p style="margin:6px 0 0;font-weight:800">${esc(a.color)}</p>
  <label class="label" for="br">MARCA</label>
  <input id="br" class="field" list="brands" data-in="brand" value="${esc(a.brand)}" placeholder="Ej. Zara" autocomplete="off">
  <datalist id="brands">${[...new Set(S.items.map(i => i.brand).filter(Boolean))].map(b => `<option value="${esc(b)}">`).join('')}</datalist>
  <span class="label">OCASIONES <span class="muted" style="letter-spacing:0">· opcional, vacío = todas</span></span>
  <div class="chips">${OCCS.map(([id, n, c]) => `<button class="chip ${(a.occ || []).includes(id) ? 'on' : ''}" style="--c:${c}" data-a="aOcc" data-v="${id}">${n}</button>`).join('')}</div>
  <label class="label" for="pr">PRECIO <span class="muted" style="letter-spacing:0">· opcional, para el costo por uso</span></label>
  <input id="pr" class="field" type="number" inputmode="decimal" data-in="price" value="${a.price || ''}" placeholder="$">
  <span class="label">CLIMA</span>
  <div class="chips">${CLIMAS.map(([id, n]) => `<button class="chip ${a.clima === id ? 'on' : ''}" style="--c:var(--blue)" data-a="aClima" data-v="${id}">${n}</button>`).join('')}</div>
  <button class="btn y" data-a="saveItem" style="width:100%;margin-top:24px;height:58px;font-size:16px" ${a.busy ? 'disabled' : ''}>Guardar en mi closet</button>
  </div>`;
}

function sheetItem(it) {
  const c = CAT[it.cat], uses = S.wears.filter(w => w.ids.includes(it.id)).length;
  return `<div class="sheet" data-a="closeSheet"><div class="in" data-stop="1">
  <div class="row between"><b style="font-size:22px">${esc(c.one[0].toUpperCase() + c.one.slice(1))} ${esc(colorAdj(it.color, c.g, c.pl))}</b><button class="ibtn" data-a="closeSheet" aria-label="Cerrar">${ic('x', 18, 2.6)}</button></div>
  <div class="box checker" style="margin-top:14px;height:240px;display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="${imgUrl(it)}" alt="" style="max-width:90%;max-height:90%;object-fit:contain"></div>
  <p class="muted" style="margin:12px 0 0">${esc(it.brand || 'Sin marca')} · ${CLIMAS.find(x => x[0] === it.clima)[1]} · usada ${uses} ${uses === 1 ? 'vez' : 'veces'}</p>
  <span class="label">CATEGORÍA</span><div class="chips">${CATS.map(k => `<button class="chip ${it.cat === k.id ? 'on' : ''}" style="--c:${k.c}" data-a="eCat" data-id="${it.id}" data-v="${k.id}">${k.one[0].toUpperCase() + k.one.slice(1)}</button>`).join('')}</div>
  <span class="label">COLOR</span><div class="scrollx" style="flex-wrap:wrap">${COLORS.map(k => `<button class="dot ${it.color === k.name ? 'on' : ''}" style="background:${k.hex}" data-a="eColor" data-id="${it.id}" data-v="${k.name}" aria-label="${k.name}"></button>`).join('')}</div>
  <label class="label" for="eb">MARCA</label><input id="eb" class="field" data-in="eBrand" data-id="${it.id}" value="${esc(it.brand)}">
  <span class="label">CLIMA</span><div class="chips">${CLIMAS.map(([id, n]) => `<button class="chip ${it.clima === id ? 'on' : ''}" data-a="eClima" data-id="${it.id}" data-v="${id}">${n}</button>`).join('')}</div>
  <span class="label">OCASIONES <span class="muted" style="letter-spacing:0">· vacío = todas</span></span><div class="chips">${OCCS.map(([id, n, c]) => `<button class="chip ${(it.occ || []).includes(id) ? 'on' : ''}" style="--c:${c}" data-a="eOcc" data-id="${it.id}" data-v="${id}">${n}</button>`).join('')}</div>
  <label class="label" for="ep">PRECIO</label><input id="ep" class="field" type="number" inputmode="decimal" data-in="ePrice" data-id="${it.id}" value="${it.price || ''}" placeholder="$ (opcional)">
  <span class="label">ESTADO</span><button class="chip ${it.laundry ? 'on' : ''}" data-a="eLaundry" data-id="${it.id}">${it.laundry ? 'En lavandería: Petunia no la sugiere' : 'Disponible · marcar como en lavandería'}</button>
  <div class="row" style="margin-top:22px;gap:10px"><button class="btn y" data-a="useItem" data-id="${it.id}" style="flex:1">Armar con esta</button><button class="btn" data-a="delItem" data-id="${it.id}" style="color:#B00020">${ic('trash', 18, 2, '#B00020')}Borrar</button></div>
  </div></div>`;
}
