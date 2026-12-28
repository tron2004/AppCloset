'use strict';
/* ====== Prenda digital: el molde (moldes/*.png, en grises) se tiñe con el color de la foto y recibe su estampado ====== */
const TORSO = g([55, 228, 88, 133], [60, 172, 78, 156]); /* x, y, ancho y alto del torso en el molde de 200x550 */
const TONOS = [0, 90, 130, 180, 255]; /* contorno, pliegue, sombra, tela y brillo */
const mediana = a => a.sort((x, y) => x - y)[a.length >> 1];
const rampa = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* molde de cada categoría; las que no tienen se ven como foto recortada */
const MOLDE = HOMBRE ? { blusas: m => `playera-${m.manga}-${m.cuello}`, camisas: () => 'camisa', sueteres: () => 'sudadera', abrigos: () => 'chamarra', pantalones: () => 'pantalon', shorts: () => 'short', tenis: () => 'tenis', zapatos: () => 'zapatos' }
  : { blusas: m => `${m.manga}-${m.cuello}`, sueteres: m => `sueter-${m.cuello}`, pantalones: m => `pantalon-${m.corte}`, faldas: m => `falda-${m.largo}`, vestidos: m => `vestido-${m.manga}-${m.largo}`, abrigos: m => `abrigo-${m.largo}`, zapatos: m => `zapatos-${m.tipo}` };
const CON_DIBUJO = ['blusas', 'sueteres', 'camisas', 'faldas', 'vestidos'];
/* lo que se puede corregir de cada molde */
const MANGA = ['manga', [['corta', 'Manga corta'], ['larga', 'Manga larga']]], CUELLO = ['cuello', [['redondo', 'Redondo'], ['v', 'Cuello V']]];
const AJUSTES = HOMBRE ? { blusas: [MANGA, CUELLO] } : {
  blusas: [MANGA, CUELLO], sueteres: [CUELLO], pantalones: [['corte', [['recto', 'Recto'], ['ancho', 'Ancho']]]],
  faldas: [['largo', [['corta', 'Corta'], ['midi', 'Midi'], ['larga', 'Larga']]]],
  vestidos: [['manga', [['tirantes', 'Tirantes'], ...MANGA[1]]], ['largo', [['corto', 'Corto'], ['midi', 'Midi'], ['largo', 'Largo']]]],
  abrigos: [['largo', [['corto', 'Corto'], ['largo', 'Largo']]]],
  zapatos: [['tipo', [['tenis', 'Tenis'], ['flats', 'Flats'], ['tacon', 'Tacón'], ['botas', 'Botas']]]]
};
const tramo = (v, a, b, c, x, y) => v < x ? a : v < y ? b : c;
const puedeMolde = o => !!MOLDE[o.cat] && (o.img || o.cut)?.type === 'image/png';

/* o: prenda guardada o la que se está agregando. Llena o.molde (manga, cuello, liso, foto) y o.dig (imagen lista para el avatar) */
const CUERPO = g(1, 2); /* al cambiar el dibujo del avatar se sube, y lo guardado se vuelve a vestir */
async function vestir(o) {
  o.cuerpo = CUERPO;
  if (!puedeMolde(o)) { o.dig = null; return; }
  const cv = await loadBitmap(o.img || o.cut, 700), { width: w, height: h } = cv, x = cv.getContext('2d'), p = x.getImageData(0, 0, w, h).data;
  /* dónde está la prenda: se ignoran las filas casi vacías (gancho, restos del fondo) */
  const filas = Array.from({ length: h }, (_, y) => { let n = 0, a = -1, b = 0; for (let i = 0; i < w; i++) if (p[(y * w + i) * 4 + 3] > 200) { n++; if (a < 0) a = i; b = i; } return [n, a, b]; });
  const min = Math.max(...filas.map(f => f[0])) / 4, y0 = filas.findIndex(f => f[0] > min), y1 = h - 1 - [...filas].reverse().findIndex(f => f[0] > min);
  const abajo = filas.slice(y0 + (y1 - y0) * 0.55 | 0, y0 + (y1 - y0) * 0.85 | 0), lleno = filas.slice(y0, y1);
  let a = mediana(abajo.map(f => f[1])), b = mediana(abajo.map(f => f[2]));
  const izq = Math.min(...lleno.map(f => f[1])), der = Math.max(...lleno.map(f => f[2])), pegadas = (b - a) / (der - izq) > 0.86; /* mangas largas colgando a los lados */
  if (!o.molde) o.molde = { manga: pegadas || (der - izq) / (y1 - y0) > 1.4 ? 'larga' : 'corta', cuello: 'redondo', liso: o.cat === 'camisas' ? '1' : '' }; /* en las camisas los botones parecen dibujo */
  const m = o.molde, alto = y1 - y0, ancho = (i, j) => mediana(filas.slice(y0 + alto * i | 0, y0 + alto * j + 1 | 0).map(f => f[2] - f[1])); /* primera idea según la silueta; se corrige con un toque */
  if (!HOMBRE) {
    if (o.cat === 'pantalones') m.corte ||= mediana(filas.slice(y0 + alto * 0.88 | 0, y0 + alto * 0.96 | 0).map(f => f[0])) > ancho(0.03, 0.12) * 1.25 ? 'ancho' : 'recto';
    if (o.cat === 'faldas') m.largo = ['corta', 'midi', 'larga'].includes(m.largo) ? m.largo : tramo(alto / (der - izq), 'corta', 'midi', 'larga', 1.1, 1.8);
    if (o.cat === 'abrigos') m.largo = ['corto', 'largo'].includes(m.largo) ? m.largo : alto / (b - a) > 1.7 ? 'largo' : 'corto';
    if (o.cat === 'zapatos') m.tipo ||= alto > der - izq ? 'botas' : 'tenis';
    if (o.cat === 'vestidos' && !['corto', 'midi', 'largo'].includes(m.largo)) { const c = ancho(0.3, 0.45); m.manga = tramo(ancho(0.08, 0.2) / c, 'tirantes', 'corta', 'larga', 1.3, 2.4); m.largo = tramo(alto / c, 'corto', 'midi', 'largo', 2.6, 3.6); }
    else if (m.manga === 'tirantes' && o.cat !== 'vestidos') m.manga = 'corta';
  }
  if (m.foto) { o.dig = null; return; }
  const entera = o.cat === 'faldas' || o.cat === 'vestidos';
  if (pegadas && !entera) { const q = (b - a) * 0.13; a += q; b -= q; }
  const tw = b - a, th = y1 - y0;
  /* color de la tela; lo blanco sale gris en las fotos y se corrige */
  const c = [[], [], []];
  for (let y = y0 + th * 0.25 | 0; y < y0 + th * 0.8; y += 3) for (let i = a + tw * 0.12 | 0; i < b - tw * 0.12; i += 3) { const k = (y * w + i) * 4; if (p[k + 3] > 200) c.forEach((l, j) => l.push(p[k + j])); }
  const tela = c.map(mediana), claro = tela.reduce((s, v) => s + v) / 3, sat = Math.max(...tela) - Math.min(...tela);
  const base = Math.min(...tela) > 150 && sat < 22 ? [243, 241, 236] : tela.map(v => claro > 90 ? Math.min(255, v * 1.12) : v), osc = claro < 60;
  const pal = [base.map(v => v * (claro < 200 ? 0.36 : 0.45)), base.map(v => v * (osc ? 0.7 : 0.74)), base.map(v => v * (osc ? 0.9 : 0.87)), base.map(v => v * (osc ? 1.25 : 1)), base.map(v => v + (255 - v) * (claro < 200 ? 0.17 : 0.42))];
  /* estampado: se buscan cuadros con bordes nítidos a lo alto y a lo ancho (un dibujo los tiene, una arruga no) y ahí se toma lo que no es del color de la tela */
  const C = Math.round(tw / 24), zona = new Set(), cols = Math.ceil(w / C), cuenta = {}, dib = lienzo(w, h), dx = dib.getContext('2d'), D = dx.createImageData(w, h), d = D.data;
  const sirve = (i, y) => { const u = (i - a) / tw, v = (y - y0) / th; return p[(y * w + i) * 4 + 3] > 200 && u > 0.06 && u < 0.94 && v < (entera ? 0.97 : 0.88) && v > (o.cat === 'faldas' ? 0 : m.cuello === 'v' ? 0.34 : o.cat === 'sueteres' ? 0.05 : 0.2) * (1 - Math.abs(u - 0.5) * 2) + 0.03; };
  for (let y = y0 + 2; y < y1 - 2; y++) for (let i = Math.ceil(a); i < b; i++) if (sirve(i, y)) {
    const k = (y * w + i) * 4, salto = q => Math.max(...[0, 1, 2].map(j => Math.abs(p[k + q + j] - p[k - q + j])));
    const n = cuenta[(y / C | 0) * cols + (i / C | 0)] ||= [0, 0];
    if (salto(8) > 45) n[0]++; if (salto(8 * w) > 45) n[1]++;
  }
  for (const z in cuenta) if (Math.min(...cuenta[z]) > C * C / 40) for (const v of [-1, 0, 1]) for (const u of [-1, 0, 1]) zona.add(+z + v * cols + u);
  for (let y = y0; y < y1; y++) for (let i = Math.ceil(a); i < b; i++) if (zona.has((y / C | 0) * cols + (i / C | 0)) && sirve(i, y)) {
    const k = (y * w + i) * 4, px = [p[k], p[k + 1], p[k + 2]], lejos = Math.max(...px.map((q, j) => Math.abs(q - tela[j]))), color = Math.abs(Math.max(...px) - Math.min(...px) - sat);
    d.set(px, k); d[k + 3] = 255 * (claro < 172 ? rampa(lejos, 38, 72) : Math.max(rampa(lejos, 95, 125), rampa(color, 24, 40)));
  }
  dx.putImageData(D, 0, 0);
  /* textura de la tela: lo que queda al quitarle las sombras */
  const chico = lienzo(Math.ceil(w / 11), Math.ceil(h / 11)), sx = lienzo(w, h).getContext('2d');
  chico.getContext('2d').drawImage(cv, 0, 0, chico.width, chico.height); sx.drawImage(chico, 0, 0, w, h);
  const s = sx.getImageData(0, 0, w, h).data;
  let suma = 0, n = 0;
  for (let y = y0 + th * 0.4 | 0; y < y0 + th * 0.8; y += 2) for (let i = a + tw * 0.15 | 0; i < b - tw * 0.15; i += 2) { const q = (y * w + i) * 4; if (!d[q + 3]) { suma += Math.abs(p[q] - s[q]); n++; } }
  const jaspe = o.cat === 'blusas' && claro < 172 && suma / n > 5;
  /* molde teñido */
  const mol = await loadImg(`moldes/${g('', 'hombre/')}${MOLDE[o.cat](m)}.png`), t = lienzo(200, 550), tx = t.getContext('2d');
  tx.drawImage(mol, 0, 0); const T = tx.getImageData(0, 0, 200, 550), q0 = T.data;
  for (let k = 0; k < q0.length; k += 4) if (q0[k + 3] && q0[k] === q0[k + 2]) { /* lo que no es gris (suelas, agujetas) conserva su color */
    const n = Math.max(1, TONOS.findIndex(q => q >= q0[k])), f = (q0[k] - TONOS[n - 1]) / (TONOS[n] - TONOS[n - 1]), i = k / 4 % 200, y = k / 800 | 0;
    const q = ((y0 + th * 0.4 + y * tw / TORSO[2] % (th * 0.4) | 0) * w + (a + tw * 0.15 + i * tw / TORSO[2] % (tw * 0.7) | 0)) * 4;
    const hilo = jaspe && q0[k] > 100 && !d[q + 3] ? Math.max(-22, Math.min(22, (p[q] - s[q]) * 1.6)) : 0;
    for (let j = 0; j < 3; j++) q0[k + j] = pal[n - 1][j] + (pal[n][j] - pal[n - 1][j]) * f + hilo;
  }
  tx.putImageData(T, 0, 0);
  /* faldas y vestidos: el dibujo cubre toda la prenda, no solo el torso */
  let zonaM = TORSO;
  if (entera) {
    const fm = Array.from({ length: 550 }, (_, y) => { let i = 0, j = 199; while (i < 200 && !q0[(y * 200 + i) * 4 + 3]) i++; while (j > i && !q0[(y * 200 + j) * 4 + 3]) j--; return i < 200 ? [i, j, y] : null; }).filter(Boolean);
    const c = fm.slice(fm.length * 0.55 | 0, fm.length * 0.85 | 0), i = mediana(c.map(f => f[0])), j = mediana(c.map(f => f[1])); zonaM = [i, fm[0][2], j - i, fm.length];
  }
  if (!m.liso && CON_DIBUJO.includes(o.cat)) { const [zx, zy, zw, zh] = zonaM, ex = zw / tw, ey = entera ? zh / th : Math.min(zh / th, ex * 1.2); tx.globalCompositeOperation = 'source-atop'; tx.imageSmoothingQuality = 'high'; tx.drawImage(dib, a, y0, tw, th, zx, zy + (zh - th * ey) * 0.3, zw, th * ey); }
  o.dig = t.toDataURL();
}
/* vista previa y ajustes, al agregar o editar */
function moldeUI(o) {
  if (!o.molde || !puedeMolde(o)) return '';
  const m = o.molde, id = o.id || '', chip = (k, v, t) => `<button class="chip ${(m[k] || '') === v ? 'on' : ''}" style="--c:var(--mint)" data-a="molde" data-id="${id}" data-k="${k}" data-v="${v}">${t}</button>`;
  urls.delete('nueva');
  return `<span class="label">EN TU AVATAR</span><div class="box row" style="padding:10px;gap:12px;align-items:stretch"><div style="background:var(--blue);border:2px solid #111;border-radius:10px;padding:4px 6px 0">${avatar({ [slotOf(o)]: { ...o, img: o.img || o.cut, id: id || 'nueva' } }, 0, 230)}</div>
  <div style="flex:1;min-width:0"><div class="chips">${chip('foto', '', 'Digital')}${chip('foto', '1', 'Foto')}</div>${m.foto ? '' : `
  ${(AJUSTES[o.cat] || []).map(([k, l]) => `<div class="chips" style="margin-top:10px">${l.map(([v, t]) => chip(k, v, t)).join('')}</div>`).join('')}
  ${CON_DIBUJO.includes(o.cat) ? `<div class="chips" style="margin-top:10px">${chip('liso', '', 'Con dibujo')}${chip('liso', '1', 'Lisa')}</div>` : ''}`}</div></div>`;
}
/* prendas que ya estaban guardadas antes de los moldes */
async function vestirPendientes() {
  const faltan = S.items.filter(i => (!i.molde || (i.cuerpo || 1) !== CUERPO) && puedeMolde(i));
  for (const it of faltan) { await vestir(it); await DB.put('items', it); }
  if (faltan.length && ['inicio', 'armar'].includes(S.view)) { S.keepScroll = true; render(); }
}
