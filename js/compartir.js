'use strict';
/* ====== Compartir look como imagen ====== */
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function rrect(x, ctx, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }
function neoBox(x, a, b, w, h, fill, r = 26, sh = 10) { x.fillStyle = '#111'; rrect(x, 0, a + sh, b + sh, w, h, r); x.fill(); x.fillStyle = fill; rrect(x, 0, a, b, w, h, r); x.fill(); x.lineWidth = 6; x.strokeStyle = '#111'; x.stroke(); }
function fitRect(kind, iw, ih, W, H) {
  const ar = iw / ih; let w, h, left, top;
  const byW = { top: g([0.92, 0.30, 0.42], [0.84, 0.18, 0.42]), dress: [0.84, 0.30, 0.64], coat: g([1.0, 0.295, 0.52], [0.88, 0.175, 0.52]), skirt: [0.60, 0.55, 0.38] };
  if (byW[kind]) { const [pw, pt, mh] = byW[kind]; w = pw * W; h = w / ar; if (h > mh * H) { h = mh * H; w = h * ar; } left = (W - w) / 2; top = pt * H; }
  else if (kind === 'pants') { h = g(0.41, 0.47) * H; w = h * ar; if (w > 0.7 * W) { w = 0.7 * W; h = w / ar; } left = (W - w) / 2; top = g(0.55, 0.48) * H; }
  else if (kind === 'shoes') { w = 0.54 * W; h = w / ar; if (h > 0.12 * H) { h = 0.12 * H; w = h * ar; } left = (W - w) / 2; top = H - 0.005 * H - h; }
  else { h = 0.15 * H; w = h * ar; if (w > 0.28 * W) { w = 0.28 * W; h = w / ar; } left = 0.78 * W; top = 0.58 * H; }
  return [left, top, w, h];
}
function clipFill(x, kind, it, ox, oy, W, H) {
  const [l, t, w, h] = BOX[kind].map((v, i) => typeof v === 'number' ? v / 100 : v), bx = ox + l * W, by = oy + t * H, bw = w * W, bh = h * H;
  x.fillStyle = hexOf(it); const m = /polygon\((.*)\)/.exec(CLIP[kind]);
  if (m) { x.beginPath(); m[1].split(',').forEach((p, i) => { const [px, py] = p.trim().split(/\s+/).map(v => parseFloat(v) / 100 || 0); i ? x.lineTo(bx + px * bw, by + py * bh) : x.moveTo(bx + px * bw, by + py * bh); }); x.closePath(); x.fill(); }
  else { rrect(x, 0, bx + bw * 0.1, by + bh * 0.2, bw * 0.8, bh * 0.8, 14); x.fill(); }
}
async function drawAvatar(x, look, ox, oy, H, acc) {
  const W = H * 0.4255, t = look.top, dress = t && t.cat === 'vestidos';
  const hi = avSprite(), ps = accPieces(acc), fy = oy + hi.top * H, fh = H * hi.k;
  x.drawImage(await loadImg(hi.base), ox, fy, W, fh);
  const layers = [];
  if (!dress && look.bottom) layers.push([look.bottom.cat === 'faldas' ? 'skirt' : 'pants', look.bottom]);
  if (look.shoes) layers[look.shoes.dig ? 'unshift' : 'push'](['shoes', look.shoes]);
  if (t) layers.push([dress ? 'dress' : 'top', t]);
  if (look.coat) layers.push(['coat', look.coat]);
  for (const [k, it] of layers) {
    if (it.dig) x.drawImage(await loadImg(it.dig), ox, fy, W, fh);
    else if (hasCut(it)) { const im = await loadImg(imgUrl(it)); const [l, tp, w, h] = fitRect(k, im.width, im.height, W, H); x.drawImage(im, ox + l, oy + tp, w, h); }
    else clipFill(x, k, it, ox, oy, W, H);
  }
  if (hi.front && (t || look.coat || look.bottom)) x.drawImage(await loadImg(hi.front), ox, fy, W, fh);
  const piece = async L => { try { const im = await loadImg(L.src), ux = W / 400, uy = fh / 1100; x.save(); x.translate(ox + (L.px + L.dx) * ux, fy + (L.py + L.dy) * uy); x.scale(L.s, L.s); x.drawImage(im, -L.px * ux, -L.py * uy, W, fh); x.restore(); } catch (e) {} };
  for (const p of ps.filter(p => !p.front)) await piece(p);
  if (look.bag) { if (hasCut(look.bag)) { const im = await loadImg(imgUrl(look.bag)); const [l, tp, w, h] = fitRect('bag', im.width, im.height, W, H); x.drawImage(im, ox + l, oy + tp, w, h); } else clipFill(x, 'bag', look.bag, ox, oy, W, H); }
  for (const p of ps.filter(p => p.front)) await piece(p);
}
function wrapText(x, text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
async function lookImage(lookIds, occ, opts = {}) {
  try { await document.fonts.load('900 60px Archivo'); await document.fonts.load('700 30px Archivo'); } catch (e) {}
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const x = cv.getContext('2d');
  const oc = OCCS.find(o => o[0] === occ) || OCCS[0], l = resolve(lookIds), F = 'Archivo, system-ui, sans-serif';
  x.fillStyle = '#FBF8F1'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#111'; x.font = `900 76px ${F}`; x.fillText(opts.title || 'Mi look de hoy', 70, 140);
  x.font = `700 34px ${F}`; x.fillStyle = '#4A4A4A';
  const d = opts.date ? new Date(opts.date + 'T12:00') : new Date(); x.fillText(`${cap(DIAS[d.getDay()])} ${d.getDate()} de ${MESES[d.getMonth()]} · ${oc[1]}`, 72, 196);
  neoBox(x, 70, 250, 470, 900, oc[2]);
  if (opts.photo) { const im = await loadImg(opts.photo); x.save(); rrect(x, 0, 73, 253, 464, 894, 24); x.clip(); const s = Math.max(464 / im.width, 894 / im.height); x.drawImage(im, 73 + (464 - im.width * s) / 2, 253 + (894 - im.height * s) / 2, im.width * s, im.height * s); x.restore(); }
  else await drawAvatar(x, l, 305 - 0.4255 * 820 / 2, 300, 820, opts.acc);
  const its = [l.top, l.bottom, l.coat, l.shoes, l.bag].filter(Boolean); let y = 250;
  for (const it of its.slice(0, 5)) {
    neoBox(x, 590, y, 420, 150, '#fff', 20, 8);
    x.save(); rrect(x, 0, 606, y + 15, 120, 120, 12); x.fillStyle = '#F3F0EA'; x.fill(); x.clip();
    if (it.img) { const im = await loadImg(imgUrl(it)); const s = Math.min(112 / im.width, 112 / im.height); x.drawImage(im, 666 - im.width * s / 2, y + 75 - im.height * s / 2, im.width * s, im.height * s); }
    x.restore();
    x.fillStyle = '#111'; x.font = `800 30px ${F}`; const nm = wrapText(x, itemName(it), 250).slice(0, 2); nm.forEach((ln, k) => x.fillText(ln, 744, y + (nm.length > 1 ? 50 : 66) + k * 34));
    x.font = `600 26px ${F}`; x.fillStyle = '#4A4A4A'; x.fillText(it.brand || CAT[it.cat].name, 744, y + (nm.length > 1 ? 126 : 106));
    y += 180;
  }
  const pet = await loadImg(petSrc(opts.exp || 'enamorada')); x.drawImage(pet, 820, 1110, 200, 200);
  x.fillStyle = '#111'; x.font = `800 30px ${F}`; x.fillText("Fery's", 72, 1250); x.font = `600 26px ${F}`; x.fillStyle = '#4A4A4A'; x.fillText('armado con ' + MASCOTA, 72, 1290);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function openShare(lookIds, occ, opts) {
  if (!resolve(lookIds).top) { toast('Primero arma un look'); return; }
  toast('Petunia está preparando tu imagen…');
  const blob = await lookImage(lookIds, occ, opts);
  S.shareImg = { blob, url: URL.createObjectURL(blob) }; S.keepScroll = true; render();
}
function sheetShare() {
  return `<div class="sheet" data-a="closeShare"><div class="in" data-stop="1">
  <div class="row between"><b style="font-size:20px">Tu look listo</b><button class="ibtn" data-a="closeShare" aria-label="Cerrar">${ic('x', 18, 2.6)}</button></div>
  <img src="${S.shareImg.url}" alt="Imagen del look" class="box" style="display:block;width:100%;margin-top:14px;padding:0">
  <button class="btn y" data-a="doShare" style="width:100%;margin-top:16px">${ic('share', 20, 2)}Compartir</button>
  <p class="muted" style="font-size:13px;text-align:center;margin:10px 0 0">Si no aparece el menú, mantén presionada la imagen y elige "Guardar".</p></div></div>`;
}
async function doShare() {
  const f = new File([S.shareImg.blob], `look-${todayStr()}.png`, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Mi look de hoy' }); if (typeof addXP === 'function') addXP(3, 'compartir'); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = S.shareImg.url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
}
