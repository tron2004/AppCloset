'use strict';
/* ====== Plan de la semana (con pronóstico) ====== */
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dstr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
S.week = LS.get('week', null);
S.forecast = LS.get('forecast', null);
async function loadForecast() {
  if (S.forecast && Date.now() - S.forecast.at < 6 * 3600e3) return;
  const pos = LS.get('pos', null); if (!pos) return;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos[0]}&longitude=${pos[1]}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`);
    const j = await r.json(), D = j.daily;
    S.forecast = { at: Date.now(), days: D.time.map((d, i) => ({ date: d, max: Math.round(D.temperature_2m_max[i]), min: Math.round(D.temperature_2m_min[i]), code: D.weather_code[i] })) };
    LS.set('forecast', S.forecast);
    if (S.view === 'looks' && S.ltab === 'semana') { S.keepScroll = true; render(); }
  } catch (e) { /* sin pronóstico: se usa la temporada */ }
}
const fday = ds => S.forecast && S.forecast.days ? S.forecast.days.find(x => x.date === ds) : null;
const dayBand = ds => { const f = fday(ds); return f ? band(Math.round(f.min + (f.max - f.min) * 0.65)) : undefined; };
const usedIn = (days, skip) => { const u = new Set(); days.forEach(x => { if (x.date !== skip && x.look) [x.look.top, x.look.bottom].forEach(id => id && u.add(id)); }); return u; };
function ensureWeek(regen) {
  if (!regen) todayLook();
  const old = (S.week && S.week.days) || [], out = [];
  for (let i = 0; i < 7; i++) {
    const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i), ds = dstr(d), prev = old.find(x => x.date === ds);
    if (prev && !regen && prev.look && byId(prev.look.top)) { out.push(prev); continue; }
    const occ = prev ? prev.occ : (d.getDay() === 0 || d.getDay() === 6 ? 'casual' : ['trabajo', undefined].includes(S.perfil?.semana) ? 'trabajo' : 'casual');
    out.push({ date: ds, occ, look: null });
  }
  out.forEach(x => { if (!x.look) x.look = suggest(x.occ, { band: dayBand(x.date), avoid: usedIn(out, x.date) }); });
  S.week = { days: out }; LS.set('week', S.week);
}
function regenDay(ds) {
  const d = S.week.days.find(x => x.date === ds); if (!d) return;
  d.look = suggest(d.occ, { band: dayBand(ds), avoid: usedIn(S.week.days, ds) }); LS.set('week', S.week);
}
/* ¿el look sigue sirviendo? sus prendas están en el closet, limpias y en su lugar, y no le falta algo que ya se podría poner */
function lookOk(l, b, occ) {
  const dress = l.top && byId(l.top)?.cat === 'vestidos';
  return ORDER.every(k => {
    if (k === 'bottom' && dress) return !l.bottom;
    if (l[k]) { const it = byId(l[k]); return it && !it.laundry && slotOf(it) === k; }
    return k === 'coat' || k === 'bag' || !poolFor(k, b, occ).length;
  });
}
/* El outfit de hoy vive en el plan de la semana. Si se eligió antes de conocer el clima, "band" guarda el supuesto y se corrige una sola vez */
function todayLook() {
  const ds = todayStr(), days = S.week ? S.week.days : [];
  let d = days.find(x => x.date === ds);
  if (!d) { d = { date: ds, occ: 'casual', band: S.weather ? null : band(), look: {} }; S.week = { days: [d, ...days.filter(x => x.date > ds)] }; }
  if (!S.items.length) return d.look;  /* closet vacío o todavía cargando */
  const cambio = d.band && S.weather && d.band !== band();
  if (d.band && S.weather) { d.band = null; LS.set('week', S.week); }
  if (cambio || !lookOk(d.look, dayBand(ds) || band(), d.occ)) regenDay(ds);
  return d.look;
}
function vSemana() {
  if (!S.items.length) return `<div class="screen">${looksTabs()}<div class="empty">${petunia('pensando', 100)}<p style="font-weight:700">Agrega prendas y Petunia te arma la semana completa.</p></div></div>`;
  ensureWeek(false); loadForecast();
  const cards = S.week.days.map((x, i) => {
    const d = new Date(x.date + 'T12:00'), l = resolve(x.look), f = fday(x.date), oc = OCCS.find(o => o[0] === x.occ) || OCCS[0];
    return `<div class="box" style="padding:10px;display:flex;gap:10px;align-items:stretch">
    <div style="background:${oc[2]};border:2px solid #111;border-radius:10px;display:flex;align-items:flex-end;justify-content:center;width:82px;flex-shrink:0;padding-top:4px">${avatar(l, 0, 150)}</div>
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:7px">
      <div class="row between"><b style="font-size:16px">${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIAS[d.getDay()]} <span class="muted" style="font-size:12px">${d.getDate()}</span></b><span style="font-size:12px;font-weight:800">${f ? `${f.min}°–${f.max}°` : ''}</span></div>
      <div class="row" style="gap:5px;flex-wrap:wrap">${OCCS.map(([id, n, c]) => `<button class="chip ${x.occ === id ? 'on' : ''}" style="--c:${c};height:28px;padding:0 8px;font-size:11px" data-a="wOcc" data-d="${x.date}" data-v="${id}">${n}</button>`).join('')}</div>
      <div class="row" style="gap:5px;flex-wrap:wrap">${Object.values(l).filter(Boolean).map(it => `<span class="checker" style="width:32px;height:32px;border:2px solid #111;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden">${thumb(it, 32)}</span>`).join('')}</div>
      <div class="row" style="gap:6px;margin-top:auto"><button class="btn" style="height:36px;font-size:12px;flex:1;box-shadow:2px 2px 0 #111" data-a="wRegen" data-d="${x.date}">Otra idea</button><button class="btn y" style="height:36px;font-size:12px;flex:1;box-shadow:2px 2px 0 #111" data-a="wOpen" data-d="${x.date}">Verme así</button></div>
    </div></div>`;
  }).join('');
  return `<div class="screen">${looksTabs()}
  <div class="row" style="margin-top:14px;gap:10px;align-items:flex-start">${petunia('tarareando', 56)}<p style="margin:0;font-size:14px;font-weight:600;line-height:1.38">Te armé los próximos 7 días ${S.forecast ? 'con el pronóstico del clima' : 'según la temporada'}, sin repetir ${g('blusas', 'playeras')} ni pantalones. Cambia la ocasión de un día y lo ajusto.</p></div>
  <button class="btn" data-a="wAll" style="width:100%;margin-top:12px;height:44px;font-size:14px">${ic('shuffle', 18)}Armar toda la semana de nuevo</button>
  <div style="display:flex;flex-direction:column;gap:14px;margin-top:16px">${cards}</div></div>`;
}
