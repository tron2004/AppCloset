'use strict';
/* ====== Closet consciente: números, ¿Me lo compro?, inspiración ====== */
const money = n => '$' + Math.round(n).toLocaleString('es-MX');
const nearestColor = (r, g, b) => { let bn = 'Blanco', bd = 1e9; COLORS.forEach(c => { const R = parseInt(c.hex.slice(1, 3), 16), G = parseInt(c.hex.slice(3, 5), 16), B = parseInt(c.hex.slice(5, 7), 16), rm = (r + R) / 2, dd = (2 + rm / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - rm) / 256) * (b - B) ** 2; if (dd < bd) { bd = dd; bn = c.name; } }); return bn; };
function detectPalette(cv) {
  const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'); x.drawImage(cv, 0, 0, 64, 64);
  const d = x.getImageData(0, 0, 64, 64).data, cnt = {}; let tot = 0;
  for (let i = 0; i < 64 * 64; i++) { if (d[i * 4 + 3] < 200) continue; const n = nearestColor(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); cnt[n] = (cnt[n] || 0) + 1; tot++; }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).filter(([, v]) => v / tot > 0.07).slice(0, 4).map(([k]) => k);
}
/* ---- Mi closet en números ---- */
function vStats() {
  const its = S.items, uses = id => S.wears.filter(w => w.ids.includes(id)).length;
  const priced = its.filter(i => i.price > 0), total = priced.reduce((s, i) => s + i.price, 0);
  const cpu = priced.map(i => ({ it: i, u: uses(i.id), c: i.price / Math.max(1, uses(i.id)) }));
  const best = [...cpu].filter(x => x.u > 0).sort((a, b) => a.c - b.c).slice(0, 3), worst = [...cpu].sort((a, b) => b.c - a.c).slice(0, 3);
  const colorCnt = Object.entries(its.reduce((a, i) => (a[i.color] = (a[i.color] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]);
  const brands = Object.entries(its.filter(i => i.brand).reduce((a, i) => (a[i.brand] = (a[i.brand] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const lastUse = i => Math.max(i.created || 0, ...S.wears.filter(w => w.ids.includes(i.id)).map(w => w.at));
  const forgotten = its.filter(i => Date.now() - lastUse(i) > 90 * 864e5).sort((a, b) => lastUse(a) - lastUse(b));
  const bar = (label, n, max, col) => `<div style="margin-top:8px"><div class="row between" style="font-size:13px;font-weight:700"><span>${esc(label)}</span><span>${n}</span></div><div class="bar" style="margin-top:4px"><i style="width:${Math.round(n / max * 100)}%;background:${col}"></i></div></div>`;
  const itemRow = (i, right) => `<button class="box row" data-a="item" data-id="${i.id}" style="padding:8px;gap:10px;box-shadow:2px 2px 0 #111;text-align:left;width:100%"><span class="checker" style="width:44px;height:44px;border:2px solid #111;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">${thumb(i, 44)}</span><b style="flex:1;font-size:14px">${esc(itemName(i))}</b><span style="font-size:13px;font-weight:800">${right}</span></button>`;
  return `<div class="screen">
  <div class="row"><button class="ibtn" data-a="go" data-v="closet" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">Mi closet en números</h1></div>
  ${!its.length ? `<div class="empty">${petunia('pensando', 90)}<p style="font-weight:700">Agrega prendas para ver tus números.</p></div>` : `
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px">
    <div class="box" style="padding:12px;background:var(--blue)"><span class="label" style="margin:0">PRENDAS</span><b style="font-size:30px">${its.length}</b></div>
    <div class="box" style="padding:12px;background:var(--pink)"><span class="label" style="margin:0">DÍAS REGISTRADOS</span><b style="font-size:30px">${new Set(S.wears.map(w => w.date)).size}</b></div>
    <div class="box" style="padding:12px;background:var(--yellow)"><span class="label" style="margin:0">VALOR (con precio)</span><b style="font-size:24px">${priced.length ? money(total) : '—'}</b></div>
    <div class="box" style="padding:12px;background:var(--mint)"><span class="label" style="margin:0">COSTO POR USO</span><b style="font-size:24px">${cpu.length ? money(cpu.reduce((s, x) => s + x.c, 0) / cpu.length) : '—'}</b></div>
  </div>
  <span class="label">TU PALETA</span>
  <div class="box" style="display:flex;height:40px;overflow:hidden;padding:0">${colorCnt.map(([c, n]) => `<i title="${c}" style="flex:${n};background:${COLOR[c].hex};border-right:2px solid #111"></i>`).join('')}</div>
  <p style="margin:8px 0 0;font-size:13px;font-weight:600">${colorCnt.slice(0, 5).map(([c, n]) => `${c} ${Math.round(n / its.length * 100)}%`).join(' · ')}</p>
  <span class="label">POR CATEGORÍA</span>
  <div class="box" style="padding:4px 12px 12px">${CATS.map(c => [c, its.filter(i => i.cat === c.id).length]).filter(x => x[1]).map(([c, n]) => bar(c.name, n, its.length, c.c)).join('')}</div>
  ${brands.length ? `<span class="label">MARCAS FAVORITAS</span><div class="box" style="padding:4px 12px 12px">${brands.map(([b, n]) => bar(b, n, brands[0][1], 'var(--lila)')).join('')}</div>` : ''}
  <span class="label">COSTO POR USO</span>
  ${priced.length ? `<p style="margin:0 0 8px;font-size:13px;font-weight:600">Mejor inversión (lo que más aprovechas):</p><div style="display:flex;flex-direction:column;gap:8px">${best.map(x => itemRow(x.it, money(x.c) + '/uso')).join('') || '<p class="muted">Úsalas y aquí aparecen.</p>'}</div>
  <p style="margin:14px 0 8px;font-size:13px;font-weight:600">Las que más te cuestan por uso:</p><div style="display:flex;flex-direction:column;gap:8px">${worst.map(x => itemRow(x.it, money(x.c) + '/uso')).join('')}</div>`
    : `<div class="box row" style="padding:12px;gap:10px">${petunia('guino', 56)}<p style="margin:0;font-size:14px;font-weight:600">Ponle precio a tus prendas (al tocarlas) y te digo cuáles valieron la pena.</p></div>`}
  <span class="label">OLVIDADAS (MÁS DE 90 DÍAS)</span>
  ${forgotten.length ? `<div class="box row" style="padding:12px;gap:10px;margin-bottom:10px;background:var(--lila)">${petunia('picara', 56)}<p style="margin:0;font-size:14px;font-weight:600;line-height:1.35">Dales una oportunidad esta semana. Si de plano ya no te gustan, dónalas o véndelas y haz espacio para algo que ames.</p></div><div style="display:flex;flex-direction:column;gap:8px">${forgotten.slice(0, 8).map(i => itemRow(i, Math.floor((Date.now() - lastUse(i)) / 864e5) + ' días')).join('')}</div>` : `<p class="muted" style="margin:0">Ninguna. Usas todo tu closet, ¡bien!</p>`}`}
  </div>`;
}
/* ---- ¿Me lo compro? ---- */
function verdictFor(it) {
  const b = band(), pool = s => S.items.filter(i => slotOf(i) === s && i.id !== it.id);
  const ok = arr => arr.filter(x => harmony(it, x) >= 0.75);
  const slot = slotOf(it);
  let combos;
  if (slot === 'top') combos = it.cat === 'vestidos' ? Math.max(1, ok(pool('shoes')).length) * Math.max(1, ok(pool('coat')).length) : ok(pool('bottom')).length * Math.max(1, ok(pool('shoes')).length);
  else if (slot === 'bottom') combos = ok(pool('top').filter(i => i.cat !== 'vestidos')).length * Math.max(1, ok(pool('shoes')).length);
  else combos = ok(pool('top')).length + ok(pool('bottom')).length;
  const dups = S.items.filter(i => i.cat === it.cat && i.color === it.color);
  let v;
  if (!S.items.length) v = { exp: 'pensando', t: 'Aún no conozco tu closet', d: 'Agrega tus prendas y te digo si te conviene.' };
  else if (dups.length >= 2) v = { exp: 'nerviosa', t: 'Ya tienes muy parecidas', d: `Tienes ${dups.length} ${CAT[it.cat].name.toLowerCase()} ${it.color.toLowerCase()}. ¿Segura que la necesitas?` };
  else if (combos >= 6) v = { exp: 'emocionada', t: '¡Cómpralo!', d: `Combina con muchísimo de tu closet: unos ${combos} outfits posibles.${dups.length ? ' Ojo: ya tienes una parecida.' : ''}` };
  else if (combos >= 2) v = { exp: 'feliz', t: 'Buena opción', d: `Te da ${combos} outfits con lo que ya tienes.${dups.length ? ' Ya tienes una parecida.' : ''}` };
  else v = { exp: 'confundida', t: 'Mmm, piénsalo', d: 'Casi no combina con lo que tienes. Si te encanta, ve pensando qué más necesitarías.' };
  return { ...v, combos, dups: dups.length };
}
function vCompra() {
  const c = S.compra || (S.compra = { cat: 'blusas', color: 'Blanco' });
  if (!c.src) return `<div class="screen">
  <div class="row"><button class="ibtn" data-a="go" data-v="closet" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">¿Me lo compro?</h1></div>
  <div class="row" style="margin-top:14px;gap:10px">${petunia('pensando', 64)}<p style="margin:0;font-size:15px;font-weight:600;line-height:1.4">Tómale foto a la prenda en la tienda y te digo con cuántas cosas de tu closet combina.</p></div>
  <label class="drop box" style="margin-top:16px">${ic('cam', 46, 1.8)}<span>Tomar foto</span><input type="file" accept="image/*" data-in="compraPhoto"></label>
  ${(S.wish || []).length ? `<span class="label">TU LISTA DE DESEOS</span><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${S.wish.map(w => `<div class="box" style="padding:6px;text-align:center"><span class="checker" style="height:80px;display:flex;align-items:center;justify-content:center;border-radius:6px;overflow:hidden"><img src="${extraUrl(w)}" alt="" style="max-width:100%;max-height:78px"></span><b style="display:block;font-size:11px;margin-top:4px">${esc(cap(CAT[w.cat].one))} ${esc(w.color.toLowerCase())}</b><button class="chip" data-a="delExtra" data-id="${w.id}" style="height:26px;font-size:11px;margin-top:4px;padding:0 8px">Quitar</button></div>`).join('')}</div>` : ''}
  </div>`;
  const tmp = { id: 'compra', cat: c.cat, color: c.color, img: c.cut || c.small, clima: 'todo' }, v = verdictFor(tmp);
  const ex = S.items.length ? [lookWith(tmp), lookWith(tmp)] : [];
  return `<div class="screen">
  <div class="row"><button class="ibtn" data-a="compraReset" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">¿Me lo compro?</h1></div>
  <div class="row" style="margin-top:14px;gap:12px;align-items:stretch"><div class="box checker" style="width:42%;display:flex;align-items:center;justify-content:center;padding:6px;position:relative">${c.busy ? `<span class="muted" style="font-weight:700">Quitando fondo…</span>` : `<img src="${c.url}" alt="" style="max-width:100%;max-height:150px">`}</div>
  <div class="box" style="flex:1;padding:12px;background:${v.combos >= 6 && v.dups < 2 ? 'var(--mint)' : v.dups >= 2 ? 'var(--pink)' : 'var(--yellow)'}">${petunia(v.exp, 56)}<b style="display:block;font-size:20px;margin-top:4px">${v.t}</b><p style="margin:4px 0 0;font-size:13px;font-weight:600;line-height:1.35">${esc(v.d)}</p></div></div>
  <span class="label">¿QUÉ ES?</span><div class="chips">${CATS.map(k => `<button class="chip ${c.cat === k.id ? 'on' : ''}" style="--c:${k.c}" data-a="cCat" data-v="${k.id}">${cap(k.one)}</button>`).join('')}</div>
  <span class="label">COLOR · ${esc(c.color)}</span><div class="scrollx" style="flex-wrap:wrap">${COLORS.map(k => `<button class="dot ${c.color === k.name ? 'on' : ''}" style="background:${k.hex}" data-a="cColor" data-v="${k.name}" aria-label="${k.name}"></button>`).join('')}</div>
  ${ex.length ? `<span class="label">ASÍ LA USARÍAS</span><div class="row" style="gap:12px">${ex.map(l => { const r = resolve(l); r[slotOf(tmp)] = tmp; if (tmp.cat === 'vestidos') r.bottom = null; return `<div style="flex:1;background:var(--blue);border:2.5px solid #111;border-radius:14px;display:flex;align-items:flex-end;justify-content:center;padding-top:6px">${avatar(r, 0, 200)}</div>`; }).join('')}</div>` : ''}
  <div class="row" style="margin-top:18px;gap:10px"><button class="btn y" data-a="compraBuy" style="flex:1">Me la compré</button><button class="btn p" data-a="compraWish" style="flex:1">A mi lista</button></div>
  </div>`;
}
async function onCompraPhoto(file) {
  if (!file) return; const c = S.compra || (S.compra = { cat: 'blusas', color: 'Blanco' });
  const cv = await loadBitmap(file, 1024); c.small = await toBlob(cv, 'image/jpeg', 0.9); c.url = URL.createObjectURL(c.small); c.src = true; c.color = detectColor(cv, false); c.busy = true; render();
  try { const out = await removeBg(c.small); const cv2 = trim(await loadBitmap(out, 700)); c.cut = await toBlob(cv2); c.url = URL.createObjectURL(c.cut); c.color = detectColor(cv2, true); } catch (e) { /* se queda la foto original */ }
  c.busy = false; urls.delete('compra'); if (S.view === 'compra') render();
}
/* ---- Inspiración ---- */
const extraUrls = new Map();
const extraUrl = e => { if (!extraUrls.has(e.id)) extraUrls.set(e.id, URL.createObjectURL(e.img)); return extraUrls.get(e.id); };
function recreate(pal) {
  const pick1 = (slot, filt = () => true) => { let best = null, bs = -1; for (const it of S.items.filter(i => slotOf(i) === slot && !i.laundry && filt(i))) { const s = (pal.includes(it.color) ? 3 - pal.indexOf(it.color) * 0.5 : isNeutral(it) ? 0.6 : 0) + Math.random() * 0.4; if (s > bs) { bs = s; best = it; } } return best; };
  const top = pick1('top'), bottom = top && top.cat === 'vestidos' ? null : pick1('bottom');
  return ids({ top, bottom, coat: band() === 'frio' ? pick1('coat') : null, shoes: pick1('shoes'), bag: pick1('bag') });
}
function vInspo() {
  const list = S.inspo || [];
  return `<div class="screen">
  <div class="row"><button class="ibtn" data-a="go" data-v="closet" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">Inspiración</h1></div>
  <div class="row" style="margin-top:14px;gap:10px">${petunia('enamorada', 60)}<p style="margin:0;font-size:14px;font-weight:600;line-height:1.38">Guarda looks que te gusten (capturas de Pinterest o Instagram) y los recreo con tu propia ropa.</p></div>
  <label class="btn y" style="margin-top:14px;position:relative">${ic('plus', 20, 2.6)}Agregar inspiración<input type="file" accept="image/*" data-in="inspoPhoto" style="position:absolute;inset:0;opacity:0"></label>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:16px">${list.map(e => `<div class="box" style="padding:8px"><img src="${extraUrl(e)}" alt="" style="width:100%;aspect-ratio:3/4;object-fit:cover;border:2px solid #111;border-radius:8px"><div class="row" style="gap:4px;margin-top:6px">${(e.pal || []).map(c => `<i style="width:20px;height:20px;border-radius:50%;border:2px solid #111;background:${COLOR[c].hex}"></i>`).join('')}</div><div class="row" style="gap:6px;margin-top:8px"><button class="btn y" style="height:36px;font-size:12px;flex:1;box-shadow:2px 2px 0 #111" data-a="recrear" data-id="${e.id}">Recrear</button><button class="ibtn" style="width:36px;height:36px;box-shadow:none" data-a="delExtra" data-id="${e.id}" aria-label="Borrar">${ic('trash', 16)}</button></div></div>`).join('')}</div>
  ${!list.length ? `<div class="empty"><p class="muted">Todavía no hay inspiración guardada.</p></div>` : ''}
  </div>`;
}
async function addInspo(file) {
  if (!file) return; const cv = await loadBitmap(file, 900);
  const e = { id: uid(), type: 'inspo', img: await toBlob(cv, 'image/jpeg', 0.85), pal: detectPalette(cv), created: Date.now() };
  await DB.put('extra', e); (S.inspo = S.inspo || []).unshift(e); toast(`Petunia vio: ${e.pal.join(', ').toLowerCase()}`); render();
}
