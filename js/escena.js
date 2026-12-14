'use strict';
/* ====== Avatar vivo: peinados, accesorios (imágenes) y escenas de fondo ====== */
/* Coordenadas en el sistema del sprite: 400 x 940 (x centro, y arriba, w ancho). */
const HAIRS = [['suelto', 'Suelto'], ['coleta', 'Coleta'], ['chongo', 'Chongo']];
const hairNow = () => HAIRS.some(h => h[0] === S.settings.hair) ? S.settings.hair : 'suelto';
/* ajuste vertical por peinado: [cabeza, cuello] */
const HAIR_DY = { suelto: [0, 0], coleta: [-10, -4], chongo: [-28, -16] };
/* los sprites de coleta y chongo tienen 80 px extra arriba (200x550 contra 200x470) */
const HAIR_IMG = hair => hair === 'suelto'
  ? { base: 'avatar/base.png', front: 'avatar/hair.png', top: 0, k: 1 }
  : { base: `avatar/base-${hair}.png`, front: `avatar/hair-${hair}.png`, top: -80 / 470, k: 550 / 470 };

const AV_ACC = [
  { id: 'lentes', name: 'Lentes de sol', src: 'lentes-sol', x: 197, y: 122, w: 184, part: 'head', z: 4 },
  { id: 'sombrero', name: 'Sombrero', src: 'sombrero', x: 197, y: -50, w: 340, part: 'head', z: 5, hat: true },
  { id: 'boina', name: 'Boina', src: 'boina', x: 180, y: -40, w: 250, part: 'head', z: 5, hat: true },
  { id: 'gorro', name: 'Gorro', src: 'gorro', x: 197, y: -110, w: 215, part: 'head', z: 5, hat: true },
  { id: 'diadema', name: 'Diadema', src: 'diadema', x: 197, y: 18, w: 205, part: 'head', z: 5, hat: true },
  { id: 'aretes', name: 'Aretes de perla', src: 'perla', parts: [[130, 184, 15], [266, 184, 15]], part: 'head', z: 3 },
  { id: 'collar', name: 'Collar', src: 'collar', x: 197, y: 250, w: 112, part: 'neck', z: 1 },
  { id: 'bufanda', name: 'Bufanda', src: 'bufanda', x: 206, y: 232, w: 172, part: 'neck', z: 2 },
  { id: 'paraguas', name: 'Paraguas', src: 'paraguas', x: 60, y: 580, w: 60, part: 'body', z: 7, rot: 180 }
];
const GLASS_ACC = { id: 'lentes-ver', src: 'lentes', x: 197, y: 120, w: 176, part: 'head', z: 3.5 };

/* lista de piezas a dibujar (sirve para HTML y para el canvas de compartir) */
function accPieces(acc, hair = hairNow()) {
  const dy = HAIR_DY[hair] || [0, 0], list = AV_ACC.filter(a => (acc || []).includes(a.id));
  if (S.settings.glasses && !list.some(a => a.id === 'lentes')) list.push(GLASS_ACC);
  const out = [];
  list.sort((a, b) => a.z - b.z).forEach(a => {
    const off = a.part === 'head' ? dy[0] : a.part === 'neck' ? dy[1] : 0;
    (a.parts || [[a.x, a.y, a.w]]).forEach(([x, y, w]) => out.push({ src: `avatar/acc/${a.src}.png`, x, y: y + off, w, rot: a.rot || 0, front: a.z >= 7 }));
  });
  return out;
}
const pieceHtml = p => `<img src="${p.src}" alt="" style="position:absolute;left:${((p.x - p.w / 2) / 4).toFixed(2)}%;top:${(p.y / 9.4).toFixed(2)}%;width:${(p.w / 4).toFixed(2)}%;height:auto${p.rot ? `;transform:rotate(${p.rot}deg)` : ''}">`;
const hairBaseHtml = (src, hi) => hi.top ? `<img src="${src}" alt="" class="avb" style="top:${(hi.top * 100).toFixed(3)}%;height:${(hi.k * 100).toFixed(3)}%;bottom:auto">` : `<img src="${src}" alt="" class="avb">`;

avatar = function (look, w, h = 264, acc) {
  const t = look.top, dress = t && t.cat === 'vestidos', hi = HAIR_IMG(hairNow()), ps = accPieces(acc);
  let s = `<div class="av" style="width:${Math.round(h * 0.4255)}px;height:${h}px" role="img" aria-label="Avatar de Fery con el outfit">${hairBaseHtml(hi.base, hi)}`;
  if (!dress && look.bottom) s += layer(look.bottom.cat === 'faldas' ? 'skirt' : 'pants', look.bottom);
  if (look.shoes) s += layer('shoes', look.shoes);
  if (t) s += layer(dress ? 'dress' : 'top', t);
  if (look.coat) s += layer('coat', look.coat);
  if (t || look.coat) s += hairBaseHtml(hi.front, hi);
  s += ps.filter(p => !p.front).map(pieceHtml).join('');
  if (look.bag) s += layer('bag', look.bag);
  s += ps.filter(p => p.front).map(pieceHtml).join('');
  return s + '</div>';
};
/* un solo sombrero a la vez */
function toggleAcc(list, id) {
  const k = list.indexOf(id);
  if (k >= 0) { list.splice(k, 1); return list; }
  const a = AV_ACC.find(x => x.id === id);
  if (a && a.hat) AV_ACC.filter(x => x.hat).forEach(x => { const j = list.indexOf(x.id); if (j >= 0) list.splice(j, 1); });
  list.push(id); return list;
}
function autoAcc() {
  const b = band(), w = S.weather, h = new Date().getHours(), out = [];
  if (rainy()) out.push('paraguas');
  else if (b === 'calor' && w && w.code <= 2 && h >= 8 && h < 18) out.push('lentes', ...(Math.random() < 0.4 ? ['sombrero'] : []));
  if (b === 'frio') out.push(...(Math.random() < 0.5 ? ['bufanda'] : []), ...(Math.random() < 0.4 ? ['gorro'] : []));
  if (S.occ === 'evento' || S.occ === 'cita') out.push('collar', 'aretes');
  return out;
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
