'use strict';
/* ====== Avatar vivo: peinados, accesorios (imágenes) y escenas de fondo ====== */
/* Coordenadas en el sistema del sprite: 400 x 940 (x centro, y arriba, w ancho). */
const HAIRS = HOMBRE ? [['suelto', 'Despeinado'], ['fade', 'Fade'], ['rapado', 'Rapado'], ['atras', 'Hacia atrás'], ['rizado', 'Rizado'], ['largo', 'Largo'], ['chongo', 'Chongo']] : [['suelto', 'Suelto'], ['coleta', 'Coleta'], ['chongo', 'Chongo']];
const hairNow = () => HAIRS.some(h => h[0] === S.settings.hair) ? S.settings.hair : 'suelto';
/* ajuste vertical por peinado: [cabeza, cuello] */
/* los sprites de coleta y chongo tienen 80 px extra arriba (200x550 contra 200x470) */
/* Todo el avatar vive en un marco de 400x1100 (el sprite de 400x940 con 160 px extra arriba para gorros y chongo). */
const FRAME = { top: -80 / 470, k: 550 / 470 };
const avSprite = () => { const h = hairNow(); if (HOMBRE) return { base: `avatar/hombre/${h === 'suelto' ? 'base' : h}.png`, front: null, ...FRAME }; return { base: `avatar/fer/${h === 'suelto' ? 'base' : h}.png`, front: `avatar/fer/${h === 'suelto' ? 'base' : h}-front.png`, ...FRAME }; };
/* Cada accesorio es una capa recortada de un sprite de Fer con ese accesorio puesto.
   g: grupo exclusivo (solo uno por grupo). part: dónde se ajusta en coleta/chongo. sombrero: no va con todos los peinados (conSombrero). */
const AV_ACC = HOMBRE ? [
  { id: 'lentes', name: 'Lentes de sol', g: 'ojos', part: 'head', z: 6 },
  { id: 'gorra', name: 'Gorra', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'gorro', name: 'Gorro', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'sombrero', name: 'Sombrero', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'cadena', name: 'Cadena', part: 'neck', z: 1 },
  { id: 'bufanda', name: 'Bufanda', g: 'cuello', part: 'neck', z: 2 },
  { id: 'audifonos', name: 'Audífonos', g: 'cuello', part: 'neck', z: 2 },
  { id: 'paraguas', name: 'Paraguas', part: 'body', z: 7 }
] : [
  { id: 'lentes', name: 'Lentes de sol', g: 'ojos', part: 'head', z: 6 },
  { id: 'sombrero', name: 'Sombrero', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'boina', name: 'Boina', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'gorro', name: 'Gorro', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'diadema', name: 'Diadema', g: 'cabeza', part: 'head', z: 5, sombrero: true },
  { id: 'aretes', name: 'Aretes de perla', part: 'head', z: 3 },
  { id: 'collar', name: 'Collar', part: 'neck', z: 1 },
  { id: 'bufanda', name: 'Bufanda', part: 'neck', z: 2 },
  { id: 'paraguas', name: 'Paraguas', part: 'body', z: 7 }
];
/* ajuste de las capas en otros peinados: [dx, dy, escala] en px del marco, con su punto de giro */
const HAIR_FIT = HOMBRE ? {} : {
  suelto: {},
  coleta: { head: [0, 0, 0.94], neck: [0, 0, 0.94] },
  chongo: { head: [0, 0, 0.92], neck: [0, 0, 0.92] }
};
const PIVOT = { head: [200, 330], neck: [200, 330], body: [200, 700] }; /* los peinados están alineados por ojos y pies */
const conSombrero = (hair = hairNow()) => HOMBRE ? hair !== 'chongo' : hair === 'suelto';
const accAllowed = (a, hair = hairNow()) => !a.sombrero || conSombrero(hair);
const accSrc = id => `avatar/${g('fer', 'hombre')}/acc-${id}.png`;
function accLayers(acc) {
  const hair = hairNow(), fit = HAIR_FIT[hair] || {};
  const list = AV_ACC.filter(a => (acc || []).includes(a.id) && accAllowed(a, hair)).map(a => ({ ...a, src: accSrc(a.id) }));
  if (S.settings.glasses && !list.some(a => a.g === 'ojos')) list.push({ id: 'lentes-ver', part: 'head', z: 6, src: accSrc('lentes-ver') });
  return list.sort((x, y) => x.z - y.z).map(a => {
    const [dx, dy, s] = fit[a.part] || [0, 0, 1], [px, py] = PIVOT[a.part];
    return { src: a.src, dx, dy, s, px, py, front: a.z >= 7 };
  });
}
const accPieces = accLayers;
const frameImg = (src, extra = '') => `<img src="${src}" alt="" class="avb" style="top:${(FRAME.top * 100).toFixed(3)}%;height:${(FRAME.k * 100).toFixed(3)}%;bottom:auto${extra}">`;
const hairBaseHtml = (src) => frameImg(src);
const layerHtml = L => frameImg(L.src, (L.dx || L.dy || L.s !== 1) ? `;transform-origin:${L.px / 4}% ${L.py / 11}%;transform:translate(${(L.dx / 4).toFixed(2)}%,${(L.dy / 11).toFixed(2)}%) scale(${L.s})` : '');

avatar = function (look, w, h = 264, acc) {
  const t = look.top, dress = t && t.cat === 'vestidos', hi = avSprite(), ls = accLayers(acc);
  let s = `<div class="av" style="width:${Math.round(h * 0.4255)}px;height:${h}px" role="img" aria-label="Tu avatar con el outfit">${frameImg(hi.base)}`;
  const pies = look.shoes ? layer('shoes', look.shoes) : '', abajo = !dress && look.bottom ? layer(look.bottom.cat === 'faldas' ? 'skirt' : 'pants', look.bottom) : '';
  s += look.shoes?.dig ? pies + abajo : abajo + pies;  /* el zapato digital va debajo del pantalón */
  if (t) s += layer(dress ? 'dress' : 'top', t);
  if (look.coat) s += layer('coat', look.coat);
  if (hi.front && (t || look.coat || look.bottom)) s += frameImg(hi.front);
  s += ls.filter(L => !L.front).map(layerHtml).join('');
  if (look.bag) s += layer('bag', look.bag);
  s += ls.filter(L => L.front).map(layerHtml).join('');
  return s + '</div>';
};
/* tocar uno lo pone o lo quita; dentro de un mismo grupo (cabeza, ojos) solo queda uno */
function toggleAcc(list, id) {
  const k = list.indexOf(id);
  if (k >= 0) { list.splice(k, 1); return list; }
  const a = AV_ACC.find(x => x.id === id);
  if (a && a.g) AV_ACC.filter(x => x.g === a.g).forEach(x => { const j = list.indexOf(x.id); if (j >= 0) list.splice(j, 1); });
  list.push(id); return list;
}
function autoAcc() {
  const b = band(), w = S.weather, h = new Date().getHours(), out = [], suelto = conSombrero();
  if (rainy()) out.push('paraguas');
  else if (b === 'calor' && w && w.code <= 2 && h >= 8 && h < 18) out.push('lentes', ...(suelto && Math.random() < 0.4 ? [g('sombrero', 'gorra')] : []));
  if (b === 'frio') out.push(...(Math.random() < 0.5 ? ['bufanda'] : []), ...(suelto && Math.random() < 0.4 ? ['gorro'] : []));
  if (!HOMBRE && (S.occ === 'evento' || S.occ === 'cita')) out.push('aretes', ...(Math.random() < 0.5 ? ['collar'] : []));
  return out;
}
/* ====== Escenas ====== */
function sceneKind() {
  const h = new Date().getHours();
  if (rainy()) return 'lluvia';
  if (h >= 19 || h < 6) return 'noche';
  const o = { evento: 'fiesta', cita: 'cita', trabajo: 'ciudad', deporte: 'gym' }[S.occ];
  if (o) return o;
  const b = band();
  return b === 'frio' ? 'otono' : b === 'calor' ? 'playa' : 'cielo';
}
/* [color de fondo, imagen o null] — las que no tienen imagen quedan en color liso */
const SCENES = {
  cielo: ['#9CC3EC', null], playa: ['#FFE9A8', null], lluvia: ['#B9C6D6', null], noche: ['#2B3A67', null], gym: ['#A8E6C1', null], fiesta: ['#E6DAF5', 'escenas/fiesta.jpg'],
  cita: ['#FFD9E4', 'escenas/cita.jpg'], ciudad: ['#CFE7DA', 'escenas/ciudad.jpg'], otono: ['#E9C58F', 'escenas/otono.jpg']
};
const sceneBg = () => {
  const k = sceneKind(), [bg, img] = SCENES[k];
  return { bg: img ? `${bg} url(${img}) center bottom / cover no-repeat` : bg, svg: '', k, img };
};
