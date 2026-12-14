'use strict';
/* ====== Juego: XP, niveles, accesorios, logros y retos ====== */
S.game = Object.assign({ xp: 0, unlocked: {}, done: {}, c: {}, acc: 'auto' }, LS.get('game', {}));
const saveGame = () => LS.set('game', S.game);
const LEVELS = [0, 30, 80, 150, 250, 400, 600, 850, 1150, 1500, 2000];
const levelOf = xp => { let l = 1; LEVELS.forEach((t, i) => { if (xp >= t) l = i + 1; }); return Math.min(l, LEVELS.length); };
const ACCS = [
  { id: 'mono', lvl: 2, name: 'Moño rosa', svg: '<g transform="translate(70 22)"><path d="M0 0 L-11 -8 L-11 8Z M0 0 L11 -8 L11 8Z" fill="#FF8FB1" stroke="#5A2A35" stroke-width="2.2" stroke-linejoin="round"/><circle r="3.6" fill="#FF6F91" stroke="#5A2A35" stroke-width="2"/></g>' },
  { id: 'flor', lvl: 3, name: 'Flor en la oreja', svg: '<g transform="translate(28 26)">' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" rx="5" ry="4" fill="#C79BF2" stroke="#5A2A35" stroke-width="1.6"/>`).join('') + '<circle r="3.2" fill="#FFD84D" stroke="#5A2A35" stroke-width="1.6"/></g>' },
  { id: 'boina', lvl: 4, name: 'Boina parisina', svg: '<g transform="translate(38 17) rotate(-14)"><ellipse rx="19" ry="7.5" fill="#C2333D" stroke="#5A2A35" stroke-width="2.2"/><path d="M-2 -7 l2 -6 l2 6" fill="#C2333D" stroke="#5A2A35" stroke-width="1.8"/></g>' },
  { id: 'corona', lvl: 5, name: 'Corona de princesa', svg: '<g transform="translate(50 13)"><path d="M-14 6 L-14 -6 L-7 1 L0 -9 L7 1 L14 -6 L14 6 Z" fill="#FFD84D" stroke="#5A2A35" stroke-width="2.2" stroke-linejoin="round"/><circle cy="2" r="2.4" fill="#FF6F91" stroke="#5A2A35" stroke-width="1.2"/></g>' },
  { id: 'lentes', lvl: 7, name: 'Lentes de sol', svg: '<g transform="translate(50 47)" opacity=".92"><path d="M-25 -5 h20 v8 a7 7 0 0 1 -14 4 l-6 -8Z M25 -5 h-20 v8 a7 7 0 0 0 14 4 l6 -8Z" fill="#1E1E22" stroke="#5A2A35" stroke-width="1.6"/><path d="M-5 -3 h10" stroke="#1E1E22" stroke-width="2.4"/></g>' }
];
const accNow = () => { const lv = levelOf(S.game.xp), own = ACCS.filter(a => a.lvl <= lv); if (S.game.acc === 'none') return null; if (S.game.acc && S.game.acc !== 'auto') return own.find(a => a.id === S.game.acc) || null; return own.filter(a => a.id !== 'lentes').pop() || null; };
const _petunia = petunia;
petunia = (exp = 'feliz', s = 64) => {
  const acc = exp === 'aniversario' ? null : accNow();
  if (!acc) return _petunia(exp, s);
  return `<span style="position:relative;display:inline-flex;flex-shrink:0;width:${s}px;height:${s}px">${_petunia(exp, s)}<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="position:absolute;inset:0" aria-hidden="true">${acc.svg}</svg></span>`;
};
function bump(k, n = 1) { S.game.c[k] = (S.game.c[k] || 0) + n; const wk = weekKey(); S.game.c[wk + ':' + k] = (S.game.c[wk + ':' + k] || 0) + n; saveGame(); }
function addXP(n, why) {
  const before = levelOf(S.game.xp); S.game.xp += n; if (why) bump(why); saveGame();
  const after = levelOf(S.game.xp);
  if (after > before) { const acc = ACCS.find(a => a.lvl === after); celebrate({ exp: 'emocionada', title: `¡Petunia subió a nivel ${after}!`, text: acc ? `Desbloqueaste: ${acc.name}. Ya lo trae puesto.` : 'Sigue así, miau.' }); }
  setTimeout(checkGame, 50);
}
/* semana ISO */
function weekKey(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-W' + Math.ceil(((t - y) / 864e5 + 1) / 7); }
const weekStart = () => { const t = new Date(), d = (t.getDay() + 6) % 7; return new Date(t.getFullYear(), t.getMonth(), t.getDate() - d).getTime(); };
const weekWears = () => S.wears.filter(w => w.at >= weekStart());
const wItems = w => (w.ids || []).map(byId).filter(Boolean);
const distinctDays = ws => new Set(ws.map(w => w.date)).size;
const ACH = [
  ['primera', 'Primera prenda', 'Agregaste tu primera prenda', 'saludo', () => S.items.length >= 1],
  ['closet10', 'Closet en marcha', '10 prendas en tu closet', 'feliz', () => S.items.length >= 10],
  ['closet50', 'Gran closet', '50 prendas guardadas', 'emocionada', () => S.items.length >= 50],
  ['closet100', 'Closet de diva', '¡100 prendas!', 'enamorada', () => S.items.length >= 100],
  ['arcoiris', 'Arcoíris', 'Prendas de 8 colores distintos', 'tarareando', () => new Set(S.items.map(i => i.color)).size >= 8],
  ['look1', 'Mi primer favorito', 'Guardaste tu primer look', 'enamorada', () => S.looks.length >= 1],
  ['looks10', 'Coleccionista', '10 looks favoritos', 'guino', () => S.looks.length >= 10],
  ['diario7', 'Una semana de looks', '7 días en tu diario', 'feliz', () => distinctDays(S.wears) >= 7],
  ['diario30', 'Un mes de estilo', '30 días en tu diario', 'emocionada', () => distinctDays(S.wears) >= 30],
  ['fotos5', 'Fotógrafa', '5 fotos de tus outfits', 'guino', () => S.wears.filter(w => w.photo).length >= 5],
  ['racha7', '7 días sin repetir', 'Una semana sin repetir blusa ni pantalón', 'emocionada', () => {
    const ds = [...new Set(S.wears.map(w => w.date))].sort().slice(-7); if (ds.length < 7) return false;
    const d0 = new Date(ds[0] + 'T12:00'), d6 = new Date(ds[6] + 'T12:00'); if (Math.round((d6 - d0) / 864e5) !== 6) return false;
    const seen = new Set(); for (const d of ds) for (const it of wItems(wearsOn(d)[0])) { if (['top', 'bottom'].includes(slotOf(it))) { if (seen.has(it.id)) return false; seen.add(it.id); } } return true; }],
  ['todo', 'Usaste todo tu closet', 'Cada prenda usada en los últimos 30 días', 'enamorada', () => S.items.length >= 10 && S.items.every(i => S.wears.some(w => w.at > Date.now() - 30 * 864e5 && w.ids.includes(i.id)))],
  ['rescate', 'Rescatista', 'Te pusiste una prenda olvidada por 2 meses', 'picara', () => S.wears.some(w => w.ids.some(id => { const prev = S.wears.filter(x => x.at < w.at && x.ids.includes(id)).map(x => x.at); const it = byId(id); const last = prev.length ? Math.max(...prev) : it ? it.created : w.at; return w.at - last > 60 * 864e5; }))],
  ['gustos', 'Gustos claros', 'Le diste Me encanta a 10 looks', 'enamorada', () => (S.game.c.like || 0) >= 10],
  ['influencer', 'Influencer', 'Compartiste un look', 'guino', () => (S.game.c.compartir || 0) >= 1],
  ['maleta', 'Lista para viajar', 'Armaste una maleta con Petunia', 'emocionada', () => (S.game.c.maleta || 0) >= 1],
  ['amigas', 'Mejores amigas', '20 pláticas con Petunia', 'saludo', () => (S.game.c.chat || 0) >= 20],
  ['planeadora', 'Planeadora', 'Revisaste tu plan de la semana', 'tarareando', () => (S.game.c.semana || 0) >= 1],
  ['amor', 'Mesiversario', 'Abriste un mensaje de Mario', 'aniversario', () => (S.game.c.sorpresa || 0) >= 1]
];
const RETOS = [
  ['neutros', 'Ponte un look solo con neutros', () => [weekWears().filter(w => { const its = wItems(w); return its.length && its.every(isNeutral); }).length, 1]],
  ['olvidadas', 'Ponte 2 prendas que no usabas hace un mes', () => [new Set(weekWears().flatMap(w => w.ids.filter(id => !S.wears.some(x => x.at < weekStart() && x.at > weekStart() - 30 * 864e5 && x.ids.includes(id))))).size, 2]],
  ['color', 'Usa un color fuerte 2 días', () => [distinctDays(weekWears().filter(w => wItems(w).some(i => !isNeutral(i)))), 2]],
  ['vestido', 'Ponte un vestido o una falda', () => [weekWears().filter(w => wItems(w).some(i => i.cat === 'vestidos' || i.cat === 'faldas')).length ? 1 : 0, 1]],
  ['fotos', 'Toma 3 fotos para tu diario', () => [weekWears().filter(w => w.photo).length, 3]],
  ['norepetir', '4 días sin repetir blusa ni pantalón', () => { const ids = new Set(); let ok = 0; for (const d of [...new Set(weekWears().map(w => w.date))].sort()) { const its = wItems(wearsOn(d)[0]).filter(i => ['top', 'bottom'].includes(slotOf(i))); if (its.every(i => !ids.has(i.id))) { ok++; its.forEach(i => ids.add(i.id)); } } return [ok, 4]; }],
  ['nuevas', 'Agrega 3 prendas nuevas', () => [S.items.filter(i => i.created >= weekStart()).length, 3]],
  ['likes', 'Dale Me encanta a 3 looks', () => [S.game.c[weekKey() + ':like'] || 0, 3]]
];
function weekRetos() { const n = parseInt(weekKey().split('W')[1], 10) || 1; return [0, 1, 2].map(k => RETOS[(n * 3 + k * 5) % RETOS.length]).filter((r, i, a) => a.indexOf(r) === i); }
const queue = [];
function celebrate(c) { queue.push(c); if (!S.celebrate) { S.celebrate = queue.shift(); S.keepScroll = true; render(); } }
function checkGame() {
  if (!S.items) return; let changed = false;
  for (const [id, name, desc, exp, test] of ACH) { try { if (!S.game.unlocked[id] && test()) { S.game.unlocked[id] = todayStr(); S.game.xp += 15; changed = true; celebrate({ exp, title: `Logro: ${name}`, text: desc + ' · +15 XP' }); } } catch (e) {} }
  const wk = weekKey(); S.game.done[wk] = S.game.done[wk] || [];
  for (const [id, name, fn] of weekRetos()) { try { const [cur, goal] = fn(); if (cur >= goal && !S.game.done[wk].includes(id)) { S.game.done[wk].push(id); S.game.xp += 25; changed = true; celebrate({ exp: 'emocionada', title: '¡Reto cumplido!', text: name + ' · +25 XP' }); } } catch (e) {} }
  if (changed) saveGame();
}
function sheetCelebrate(c) {
  const cols = ['#FFD84D', '#FF8FB1', '#9CC3EC', '#B8A6F2', '#A8E6C1'];
  const conf = Array.from({ length: 14 }, (_, i) => `<i class="petal" style="left:${(i * 7.3) % 100}%;background:${cols[i % 5]};border-radius:3px;animation-duration:${4 + (i % 4)}s;animation-delay:-${(i * 0.6) % 4}s"></i>`).join('');
  return `<div class="surp" style="background:rgba(17,17,17,.45)">${conf}<div class="box" style="position:relative;max-width:360px;width:100%;padding:20px;text-align:center;animation:pop .4s ease-out">${petunia(c.exp, 130)}<h2 style="margin:6px 0 0;font-size:26px">${esc(c.title)}</h2><p style="margin:8px 0 0;font-size:16px;font-weight:600;line-height:1.4">${esc(c.text)}</p><button class="btn y" data-a="celebrated" style="width:100%;margin-top:16px">¡Miau!</button></div></div>`;
}
function vLogros() {
  const lv = levelOf(S.game.xp), cur = LEVELS[lv - 1] || 0, next = LEVELS[lv] || null, pct = next ? Math.round((S.game.xp - cur) / (next - cur) * 100) : 100;
  const wk = weekKey(), own = ACCS.filter(a => a.lvl <= lv);
  return `<div class="screen">
  <div class="row"><button class="ibtn" data-a="go" data-v="inicio" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">Logros</h1></div>
  <div class="box row" style="margin-top:16px;padding:14px;gap:14px;background:var(--yellow)">${petunia('emocionada', 96)}<div style="flex:1"><b style="font-size:22px">Nivel ${lv}</b><p style="margin:2px 0 8px;font-size:13px;font-weight:600">${S.game.xp} XP${next ? ` · faltan ${next - S.game.xp} para el nivel ${lv + 1}` : ' · ¡nivel máximo!'}</p><div class="bar"><i style="width:${pct}%"></i></div></div></div>
  <span class="label">ACCESORIO DE PETUNIA</span>
  <div class="chips"><button class="chip ${S.game.acc === 'none' ? 'on' : ''}" data-a="acc" data-v="none">Sin nada</button>${ACCS.map(a => a.lvl <= lv ? `<button class="chip ${accNow() === a && S.game.acc !== 'auto' ? 'on' : ''}" data-a="acc" data-v="${a.id}">${a.name}</button>` : `<span class="chip" style="opacity:.45;display:flex;align-items:center">Nivel ${a.lvl}</span>`).join('')}</div>
  <span class="label">RETOS DE LA SEMANA</span>
  <div style="display:flex;flex-direction:column;gap:10px">${weekRetos().map(([id, name, fn]) => { let cur = 0, goal = 1; try { [cur, goal] = fn(); } catch (e) {} const done = (S.game.done[wk] || []).includes(id); return `<div class="box" style="padding:12px;background:${done ? 'var(--mint)' : '#fff'}"><div class="row between"><b style="font-size:15px">${esc(name)}</b><span style="font-size:13px;font-weight:800">${done ? '¡Listo! +25' : `${Math.min(cur, goal)}/${goal}`}</span></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, Math.round(cur / goal * 100))}%;background:${done ? '#4F7A55' : 'var(--pink)'}"></i></div></div>`; }).join('')}</div>
  <span class="label">STICKERS (${Object.keys(S.game.unlocked).length}/${ACH.length})</span>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${ACH.map(([id, name, desc, exp]) => { const u = S.game.unlocked[id]; return `<div class="box" style="padding:8px;text-align:center;box-shadow:${u ? '4px 4px 0 #111' : 'none'};${u ? '' : 'opacity:.55'}"><span style="display:inline-flex;${u ? '' : 'filter:grayscale(1) brightness(.35)'}">${_petunia(exp, 64)}</span><b style="display:block;font-size:12px;margin-top:4px">${u ? esc(name) : '???'}</b><span style="display:block;font-size:11px;font-weight:500;color:var(--muted);margin-top:2px">${esc(desc)}</span></div>`; }).join('')}</div>
  </div>`;
}
