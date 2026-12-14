'use strict';
/* ====== Avatar vivo: peinados, accesorios (imágenes) y escenas de fondo ====== */
/* Coordenadas en el sistema del sprite: 400 x 940 (x centro, y arriba, w ancho). */
const HAIRS = [['suelto', 'Suelto'], ['coleta', 'Coleta'], ['chongo', 'Chongo']];
const hairNow = () => HAIRS.some(h => h[0] === S.settings.hair) ? S.settings.hair : 'suelto';
/* ajuste vertical por peinado: [cabeza, cuello] */
/* los sprites de coleta y chongo tienen 80 px extra arriba (200x550 contra 200x470) */
const HAIR_IMG = hair => hair === 'suelto'
  ? { base: 'avatar/base.png', front: 'avatar/hair.png', top: 0, k: 1 }
  : { base: `avatar/base-${hair}.png`, front: `avatar/hair-${hair}.png`, top: -80 / 470, k: 550 / 470 };

/* Cada accesorio es un sprite completo de Fer con el accesorio puesto (avatar/fer/<id>.png),
   más una capa "-front" con cabello y accesorio que va encima de la ropa. Uno a la vez. */
const AV_ACC = [
  { id: 'lentes', name: 'Lentes de sol' }, { id: 'sombrero', name: 'Sombrero' }, { id: 'boina', name: 'Boina' },
  { id: 'gorro', name: 'Gorro' }, { id: 'diadema', name: 'Diadema' }, { id: 'aretes', name: 'Aretes de perla' },
  { id: 'collar', name: 'Collar' }, { id: 'bufanda', name: 'Bufanda' }, { id: 'paraguas', name: 'Paraguas' }
];
const accOne = acc => (acc || []).find(id => AV_ACC.some(a => a.id === id)) || null;
/* qué sprite usar: accesorio > peinado > lentes de ver > base */
function avSprite(acc) {
  const id = accOne(acc), hair = hairNow();
  if (!id && hair !== 'suelto') return HAIR_IMG(hair);
  const n = id || (S.settings.glasses ? 'lentes-ver' : 'base');
  return { base: `avatar/fer/${n}.png`, front: `avatar/fer/${n}-front.png`, top: -80 / 470, k: 550 / 470 };
}
const accPieces = () => [];
const hairBaseHtml = (src, hi) => hi.top ? `<img src="${src}" alt="" class="avb" style="top:${(hi.top * 100).toFixed(3)}%;height:${(hi.k * 100).toFixed(3)}%;bottom:auto">` : `<img src="${src}" alt="" class="avb">`;

avatar = function (look, w, h = 264, acc) {
  const t = look.top, dress = t && t.cat === 'vestidos', hi = avSprite(acc);
  let s = `<div class="av" style="width:${Math.round(h * 0.4255)}px;height:${h}px" role="img" aria-label="Avatar de Fery con el outfit">${hairBaseHtml(hi.base, hi)}`;
  if (!dress && look.bottom) s += layer(look.bottom.cat === 'faldas' ? 'skirt' : 'pants', look.bottom);
  if (look.shoes) s += layer('shoes', look.shoes);
  if (t) s += layer(dress ? 'dress' : 'top', t);
  if (look.coat) s += layer('coat', look.coat);
  if (t || look.coat || look.bottom) s += hairBaseHtml(hi.front, hi);
  if (look.bag) s += layer('bag', look.bag);
  return s + '</div>';
};
/* un accesorio a la vez; tocar el mismo lo quita */
function toggleAcc(list, id) {
  const on = list.includes(id); list.length = 0; if (!on) list.push(id); return list;
}
function autoAcc() {
  const b = band(), w = S.weather, h = new Date().getHours(), r = Math.random();
  if (rainy()) return ['paraguas'];
  if (b === 'calor' && w && w.code <= 2 && h >= 8 && h < 18) return [r < 0.6 ? 'lentes' : 'sombrero'];
  if (b === 'frio') return r < 0.5 ? ['bufanda'] : r < 0.8 ? ['gorro'] : [];
  if (S.occ === 'evento' || S.occ === 'cita') return [r < 0.5 ? 'collar' : 'aretes'];
  return [];
}
/* ====== Escenas ====== */
function sceneKind() {
  const h = new Date().getHours();
  if (rainy()) return 'lluvia';
  if (h >= 19 || h < 6) return 'noche';
  const o = { evento: 'fiesta', cita: 'cita', trabajo: 'ciudad' }[S.occ];
  if (o) return o;
  const b = band();
  return b === 'frio' ? 'otono' : b === 'calor' ? 'playa' : 'cielo';
}
/* [color de fondo, imagen o null] — las que no tienen imagen quedan en color liso */
const SCENES = {
  cielo: ['#9CC3EC', null], playa: ['#FFE9A8', null], lluvia: ['#B9C6D6', null], noche: ['#2B3A67', null], fiesta: ['#D9CCFA', null],
  cita: ['#FFD9E4', 'escenas/cita.jpg'], ciudad: ['#CFE7DA', 'escenas/ciudad.jpg'], otono: ['#E9C58F', 'escenas/otono.jpg']
};
const sceneBg = () => {
  const k = sceneKind(), [bg, img] = SCENES[k];
  return { bg: img ? `${bg} url(${img}) center bottom / cover no-repeat` : bg, svg: '', k, img };
};
