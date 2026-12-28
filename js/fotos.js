'use strict';
/* ====== Fotos: recorte, quitar fondo, color ====== */
async function loadBitmap(blob, max) {
  const img = await createImageBitmap(blob);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); img.close && img.close();
  return cv;
}
const toBlob = (cv, type = 'image/png', q = 0.9) => new Promise(r => cv.toBlob(r, type, q));
function trim(cv) {
  const ctx = cv.getContext('2d'), { width: w, height: h } = cv, d = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return cv;
  const p = 10, nx = Math.max(0, x0 - p), ny = Math.max(0, y0 - p), nw = Math.min(w, x1 + p) - nx, nh = Math.min(h, y1 + p) - ny;
  const o = document.createElement('canvas'); o.width = nw; o.height = nh; o.getContext('2d').drawImage(cv, nx, ny, nw, nh, 0, 0, nw, nh); return o;
}
function detectColor(cv, alpha) {
  const s = document.createElement('canvas'); s.width = s.height = 48; const x = s.getContext('2d'); x.drawImage(cv, 0, 0, 48, 48);
  const d = x.getImageData(0, 0, 48, 48).data, buckets = new Map();
  let bg = null;
  if (!alpha) { const acc = [0, 0, 0]; let n = 0; for (let i = 0; i < 48 * 48; i++) { const px = i % 48, py = Math.floor(i / 48); if (px < 3 || px > 44 || py < 3 || py > 44) { acc[0] += d[i * 4]; acc[1] += d[i * 4 + 1]; acc[2] += d[i * 4 + 2]; n++; } } bg = acc.map(v => v / n); }
  for (let i = 0; i < 48 * 48; i++) {
    const px = i % 48, py = Math.floor(i / 48);
    if (alpha ? d[i * 4 + 3] < 200 : (px < 6 || px > 41 || py < 6 || py > 41)) continue;
    if (bg && Math.abs(d[i * 4] - bg[0]) + Math.abs(d[i * 4 + 1] - bg[1]) + Math.abs(d[i * 4 + 2] - bg[2]) < 60) continue;
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], key = (r >> 5) << 6 | (g >> 5) << 3 | (b >> 5);
    const e = buckets.get(key) || [0, 0, 0, 0]; e[0] += r; e[1] += g; e[2] += b; e[3]++; buckets.set(key, e);
  }
  let best = null; buckets.forEach(e => { if (!best || e[3] > best[3]) best = e; });
  if (!best) return 'Blanco';
  const [r, g, b] = [best[0] / best[3], best[1] / best[3], best[2] / best[3]];
  let bn = 'Blanco', bd = 1e9;
  COLORS.forEach(c => { const R = parseInt(c.hex.slice(1, 3), 16), G = parseInt(c.hex.slice(3, 5), 16), B = parseInt(c.hex.slice(5, 7), 16); const rm = (r + R) / 2; const dd = (2 + rm / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - rm) / 256) * (b - B) ** 2; if (dd < bd) { bd = dd; bn = c.name; } });
  return bn;
}
let removerP = null;
async function removeBg(blob) {
  if (!removerP) removerP = import('https://esm.sh/@imgly/background-removal@1.7.0?deps=onnxruntime-web@1.21.0')
    .catch(() => import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm'));
  let mod; try { mod = await removerP; } catch (e) { removerP = null; throw e; }
  const fn = mod.default || mod.removeBackground;
  return fn(blob, { model: 'isnet_quint8', output: { format: 'image/png' }, progress: (k, cur, tot) => { if (S.add && tot) { S.add.prog = cur / tot; S.add.msg = 'Descargando a Petunia (solo la primera vez)…'; updateBar(); } } });
}
function updateBar() { const i = document.querySelector('.bar i'), b = document.querySelector('.bar')?.parentElement?.querySelector('b'); if (i) i.style.width = Math.round((S.add.prog || 0) * 100) + '%'; if (b) b.textContent = voz(S.add.msg); }
async function startCut() {
  const a = S.add; a.busy = true; a.err = ''; a.prog = 0.05; a.msg = 'Petunia está quitando el fondo…'; render();
  try {
    const out = await removeBg(a.small);
    const cv = trim(await loadBitmap(out, 900));
    a.cut = await toBlob(cv); a.cutUrl = URL.createObjectURL(a.cut); a.useCut = true;
    if (!a.colorTouched) { a.color = detectColor(cv, true); a.autoColor = true; }
    a.molde = null; await vestir(a);
  } catch (e) {
    console.warn(e); a.err = 'No pude quitar el fondo ahora (revisa tu internet la primera vez). Puedes guardarla con la foto original.';
  }
  a.busy = false; if (S.view === 'add') render();
}
async function onPhoto(file) {
  if (!file) return;
  const a = S.add; a.cut = null; a.useCut = false; a.err = '';
  const cv = await loadBitmap(file, 1024);
  a.small = await toBlob(cv, 'image/jpeg', 0.9); a.src = a.small; a.srcUrl = URL.createObjectURL(a.small);
  if (!a.colorTouched) { a.color = detectColor(cv, false); a.autoColor = true; }
  render(); startCut();
}
async function saveItem() {
  const a = S.add; if (a.busy) return;
  let blob;
  if (a.useCut && a.cut) { const cv = await loadBitmap(a.cut, 700); blob = await toBlob(cv); }
  else { const cv = await loadBitmap(a.src, 700); blob = await toBlob(cv, 'image/jpeg', 0.85); }
  const it = { id: uid(), cat: a.cat, color: a.color, brand: (a.brand || '').trim(), clima: a.clima, occ: a.occ || [], img: blob, created: Date.now(), ...(a.useCut && a.dig !== undefined && { molde: a.molde, dig: a.dig }) };
  await DB.put('items', it); S.items.push(it); addXP(10, 'prenda');
  toast('¡Guardada! Petunia ya la conoce.');
  S.cat = it.cat; S.fColor = S.fBrand = null; S.add = null; go('cat');
}

/* ====== Respaldo ====== */
const blobToData = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const dataToBlob = async d => (await fetch(d)).blob();
async function exportAll() {
  toast('Preparando respaldo…');
  const items = await Promise.all(S.items.map(async i => ({ ...i, img: i.img ? await blobToData(i.img) : null })));
  const wears = await Promise.all(S.wears.map(async w => ({ ...w, photo: w.photo ? await blobToData(w.photo) : null })));
  const conv = async arr => Promise.all((arr || []).map(async e => ({ ...e, img: e.img ? await blobToData(e.img) : null })));
  const extra = { inspo: await conv(S.inspo), wish: await conv(S.wish) };
  const data = JSON.stringify({ app: 'ferys', v: 2, at: Date.now(), settings: S.settings, perfil: S.perfil, items, looks: S.looks, wears, prefs: S.prefs, game: S.game || null, extra });
  const name = `ferys-respaldo-${todayStr()}.json`, file = new File([data], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "Respaldo de Fery's" }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
async function importAll(file) {
  try {
    const j = JSON.parse(await file.text()); if (j.app !== 'ferys') throw new Error('archivo');
    for (const i of j.items || []) { await DB.put('items', { ...i, img: i.img ? await dataToBlob(i.img) : null }); }
    for (const l of j.looks || []) await DB.put('looks', l);
    for (const w of j.wears || []) await DB.put('wears', { ...w, photo: w.photo ? await dataToBlob(w.photo) : null });
    if (j.prefs) { S.prefs = { ...S.prefs, ...j.prefs }; LS.set('prefs', S.prefs); }
    if (j.game) { S.game = j.game; LS.set('game', j.game); }
    for (const e of [...((j.extra || {}).inspo || []), ...((j.extra || {}).wish || [])]) await DB.put('extra', { ...e, img: e.img ? await dataToBlob(e.img) : null });
    if (j.settings) { S.settings = { ...S.settings, ...j.settings }; LS.set('settings', S.settings); }
    const p = j.perfil || FER;  /* los respaldos viejos son de Fer */
    LS.set('perfil', p); if (JSON.stringify(p) !== JSON.stringify(S.perfil)) return location.reload();
    await loadAll(); toast('Respaldo restaurado'); go('inicio');
  } catch (e) { toast('Ese archivo no es un respaldo de Fery\'s'); }
}
