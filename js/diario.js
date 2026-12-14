'use strict';
/* ====== Diario de looks ====== */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const wearUrls = new Map();
const wearUrl = w => { if (!w || !w.photo) return ''; if (!wearUrls.has(w.id)) wearUrls.set(w.id, URL.createObjectURL(w.photo)); return wearUrls.get(w.id); };
const wearsOn = ds => S.wears.filter(w => w.date === ds).sort((a, b) => b.at - a.at);
const wearLook = w => { const l = { top: null, bottom: null, coat: null, shoes: null, bag: null }; (w.ids || []).forEach(id => { const it = byId(id); if (it && !l[slotOf(it)]) l[slotOf(it)] = id; }); return l; };
S.cal = S.cal || { y: new Date().getFullYear(), m: new Date().getMonth() };
function vDiario() {
  const { y, m } = S.cal, first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), pad = (first.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < pad; i++) cells.push('<span></span>');
  for (let d = 1; d <= days; d++) {
    const ds = dstr(new Date(y, m, d)), w = wearsOn(ds)[0], today = ds === todayStr();
    const inner = !w ? '' : w.photo ? `<img src="${wearUrl(w)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
      : `<span style="position:absolute;left:4px;right:4px;bottom:4px;display:flex;gap:2px">${(w.ids || []).slice(0, 3).map(id => { const it = byId(id); return it ? `<i style="flex:1;height:8px;border-radius:3px;border:1.5px solid #111;background:${hexOf(it)}"></i>` : ''; }).join('')}</span>`;
    cells.push(`<button data-a="dDay" data-d="${ds}" style="position:relative;aspect-ratio:3/4;border:2px solid #111;border-radius:8px;background:${w ? '#fff' : 'transparent'};overflow:hidden;padding:0;${today ? 'box-shadow:0 0 0 2px var(--bg),0 0 0 4.5px var(--pink)' : ''}">${inner}<span style="position:absolute;top:3px;left:4px;font-size:11px;font-weight:800;${w && w.photo ? 'color:#fff;text-shadow:0 1px 2px #000' : ''}">${d}</span></button>`);
  }
  const monthW = S.wears.filter(w => w.date.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`));
  const daysW = new Set(monthW.map(w => w.date)).size, photos = monthW.filter(w => w.photo).length;
  return `<div class="screen">${looksTabs()}
  <div class="row between" style="margin-top:16px"><button class="ibtn" data-a="calMove" data-v="-1" aria-label="Mes anterior">${ic('back', 20, 2.4)}</button><b style="font-size:20px">${cap(MESES[m])} ${y}</b><button class="ibtn" data-a="calMove" data-v="1" aria-label="Mes siguiente">${ic('next', 20, 2.4)}</button></div>
  <p class="muted" style="margin:10px 0 0;text-align:center">${daysW} ${daysW === 1 ? 'día registrado' : 'días registrados'} · ${photos} ${photos === 1 ? 'foto' : 'fotos'}</p>
  <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin-top:12px;font-size:11px;font-weight:800;text-align:center">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}${cells.join('')}</div>
  ${!S.wears.length ? `<div class="empty">${petunia('feliz', 90)}<p style="font-weight:700">Cada vez que toques "Me lo pongo" se anota aquí. Si le tomas foto a tu outfit, armamos tu diario de looks.</p></div>` : ''}
  </div>`;
}
function sheetDay(ds) {
  const ws = wearsOn(ds), d = new Date(ds + 'T12:00'), w = ws[0];
  const title = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  if (!w) return `<div class="sheet" data-a="closeDay"><div class="in" data-stop="1"><div class="row between"><b style="font-size:20px">${title}</b><button class="ibtn" data-a="closeDay" aria-label="Cerrar">${ic('x', 18, 2.6)}</button></div><div class="empty">${petunia('pensando', 80)}<p style="font-weight:700">No hay look registrado este día.</p></div></div></div>`;
  const l = resolve(wearLook(w));
  return `<div class="sheet" data-a="closeDay"><div class="in" data-stop="1">
  <div class="row between"><b style="font-size:20px">${title}</b><button class="ibtn" data-a="closeDay" aria-label="Cerrar">${ic('x', 18, 2.6)}</button></div>
  <div class="row" style="margin-top:14px;gap:12px;align-items:stretch">
    ${w.photo ? `<img src="${wearUrl(w)}" alt="Foto del outfit" class="box" style="width:55%;aspect-ratio:3/4;object-fit:cover;padding:0">` : ''}
    <div style="flex:1;background:var(--blue);border:2.5px solid #111;border-radius:14px;display:flex;align-items:flex-end;justify-content:center;padding-top:6px">${avatar(l, 0, w.photo ? 200 : 260)}</div>
  </div>
  <div class="row" style="margin-top:12px;gap:6px;flex-wrap:wrap">${Object.values(l).filter(Boolean).map(it => `<span class="chip" style="height:30px;font-size:12px;display:flex;align-items:center">${esc(itemName(it))}</span>`).join('')}</div>
  <div class="row" style="margin-top:16px;gap:10px"><label class="btn y" style="flex:1;position:relative">${ic('cam', 18, 2)}${w.photo ? 'Cambiar foto' : 'Agregar foto'}<input type="file" accept="image/*" data-in="wearPhoto" data-id="${w.id}" style="position:absolute;inset:0;opacity:0"></label><button class="btn" data-a="shareWear" data-id="${w.id}" style="flex:1">${ic('share', 18, 2)}Compartir</button></div>
  <button class="btn" data-a="delWear" data-id="${w.id}" style="width:100%;margin-top:12px;color:#B00020">${ic('trash', 18, 2, '#B00020')}Borrar este registro</button>
  </div></div>`;
}
function sheetSelfie(w) {
  return `<div class="sheet" data-a="closeSelfie"><div class="in" data-stop="1" style="text-align:center">
  ${petunia('emocionada', 110)}<h2 style="margin:8px 0 0">¡Anotado!</h2><p style="margin:8px 0 0;font-size:15px;font-weight:600;line-height:1.4">¿Le tomamos foto a tu outfit de hoy para tu diario de looks?</p>
  <label class="btn y" style="margin-top:16px;position:relative">${ic('cam', 20, 2)}Tomar foto<input type="file" accept="image/*" data-in="wearPhoto" data-id="${w.id}" style="position:absolute;inset:0;opacity:0"></label>
  <button class="btn" data-a="closeSelfie" style="width:100%;margin-top:12px">Ahora no</button></div></div>`;
}
async function setWearPhoto(id, file) {
  const w = S.wears.find(x => x.id === id); if (!w || !file) return;
  const cv = await loadBitmap(file, 1000); w.photo = await toBlob(cv, 'image/jpeg', 0.82);
  if (wearUrls.has(w.id)) { URL.revokeObjectURL(wearUrls.get(w.id)); wearUrls.delete(w.id); }
  await DB.put('wears', w); S.selfie = null; toast('Foto guardada en tu diario');
  if (typeof addXP === 'function') addXP(5, 'foto');
  S.keepScroll = true; render();
}
function memory() {
  const t = new Date(), targets = [[new Date(t.getFullYear(), t.getMonth() - 1, t.getDate()), 'Hace un mes'], [new Date(t.getFullYear() - 1, t.getMonth(), t.getDate()), 'Hace un año'], [new Date(t.getFullYear(), t.getMonth(), t.getDate() - 7), 'Hace una semana']];
  for (const [d, label] of targets) { const w = wearsOn(dstr(d))[0]; if (w && (w.ids || []).some(byId)) return { w, label, ds: dstr(d) }; }
  return null;
}
function memoryCard() {
  const m = memory(); if (!m) return '';
  const l = resolve(wearLook(m.w));
  return `<button class="box row" data-a="dDay" data-d="${m.ds}" style="margin-top:16px;width:100%;padding:10px;gap:12px;text-align:left;background:var(--lila)">
  ${m.w.photo ? `<img src="${wearUrl(m.w)}" alt="" style="width:64px;height:84px;object-fit:cover;border:2px solid #111;border-radius:8px">` : `<span style="background:#fff;border:2px solid #111;border-radius:8px;display:flex;align-items:flex-end;justify-content:center;width:64px;padding-top:2px">${avatar(l, 0, 84)}</span>`}
  <span style="flex:1"><b style="display:block;font-size:12px;letter-spacing:.5px">RECUERDO</b><span style="font-size:14px;font-weight:600;line-height:1.35">${m.label} te pusiste ${esc(lookText(wearLook(m.w)))}. ¿Lo repetimos?</span></span></button>`;
}
