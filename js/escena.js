'use strict';
/* ====== Avatar vivo: escenas de fondo y accesorios ====== */
const AV_ACC = [
  { id: 'lentes', name: 'Lentes de sol', svg: '<g fill="#1E1E22" stroke="#111" stroke-width="5"><rect x="122" y="128" width="64" height="42" rx="16"/><rect x="208" y="128" width="64" height="42" rx="16"/></g><path d="M186 142 Q197 134 208 142" stroke="#111" stroke-width="6" fill="none"/><path d="M134 136 l14 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>' },
  { id: 'sombrero', name: 'Sombrero', svg: '<path d="M126 76 Q128 4 197 0 Q266 4 268 76 Z" fill="#E8CFA0" stroke="#111" stroke-width="6" stroke-linejoin="round"/><ellipse cx="197" cy="76" rx="158" ry="26" fill="#E8CFA0" stroke="#111" stroke-width="6"/><path d="M128 60 Q197 74 266 60 L267 74 Q197 88 127 74 Z" fill="#FF8FB1" stroke="#111" stroke-width="4"/>' },
  { id: 'collar', name: 'Collar', svg: '<path d="M158 262 Q197 312 236 262" stroke="#D9B26A" stroke-width="5" fill="none"/><circle cx="197" cy="292" r="9" fill="#F4E3B5" stroke="#111" stroke-width="3"/>' },
  { id: 'bufanda', name: 'Bufanda', svg: '<path d="M140 252 Q197 290 254 252 L262 290 Q197 330 132 290 Z" fill="#FF8FB1" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M220 290 L232 420 L196 424 L194 300 Z" fill="#FF8FB1" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M200 400 L228 398 M199 380 L229 378" stroke="#111" stroke-width="4"/>' },
  { id: 'diadema', name: 'Diadema', svg: '<path d="M124 96 Q197 2 270 96" stroke="#9CC3EC" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M124 96 Q197 2 270 96" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round" transform="translate(0 -9)"/><circle cx="246" cy="52" r="14" fill="#FFD84D" stroke="#111" stroke-width="4"/>' }
];
const accSvg = acc => (acc || []).length ? `<svg class="avb" viewBox="0 0 400 940" aria-hidden="true" style="overflow:visible">${AV_ACC.filter(a => acc.includes(a.id)).sort((a, b) => (a.id === 'bufanda' ? -1 : 0) - (b.id === 'bufanda' ? -1 : 0)).map(a => a.svg).join('')}</svg>` : '';
const _avatar = avatar;
avatar = (look, w, h = 264, acc) => { const s = _avatar(look, w, h); return acc && acc.length ? s.replace(/<\/div>$/, accSvg(acc) + '</div>') : s; };
function autoAcc() {
  const b = band(), w = S.weather, h = new Date().getHours(), out = [];
  if (b === 'calor' && w && w.code <= 2 && h >= 8 && h < 18) out.push('lentes');
  if (b === 'frio' && Math.random() < 0.5) out.push('bufanda');
  if (S.occ === 'evento' || S.occ === 'cita') out.push('collar');
  return out;
}
function sceneKind() {
  const h = new Date().getHours();
  if (rainy()) return 'lluvia';
  if (h >= 19 || h < 6) return 'noche';
  return { evento: 'fiesta', cita: 'cita', trabajo: 'ciudad' }[S.occ] || (band() === 'calor' ? 'playa' : 'cielo');
}
const SCENES = {
  cielo: ['#9CC3EC', '<circle cx="290" cy="50" r="26" fill="#FFD84D" stroke="#111" stroke-width="3"/><path d="M40 70 q10-18 28-10 q14-16 30 2 q18 0 16 16 h-78 q-10-2 4-8z" fill="#fff" stroke="#111" stroke-width="3"/><path d="M200 120 q8-12 20-6 q10-10 22 2 q12 0 10 10 h-54 q-6-2 2-6z" fill="#fff" stroke="#111" stroke-width="3"/>'],
  playa: ['#FFE9A8', '<circle cx="290" cy="56" r="30" fill="#FF9F43" stroke="#111" stroke-width="3"/><path d="M0 240 q40-14 80 0 t80 0 t80 0 t80 0 v60 h-320z" fill="#9CC3EC" stroke="#111" stroke-width="3"/><path d="M0 262 h320 v40 h-320z" fill="#F3DDBF"/>'],
  lluvia: ['#B9C6D6', '<path d="M30 60 q12-20 32-12 q16-18 34 2 q20 0 18 18 h-88 q-12-2 4-8z" fill="#E6EBF2" stroke="#111" stroke-width="3"/><path d="M210 40 q12-20 32-12 q16-18 34 2 q20 0 18 18 h-88 q-12-2 4-8z" fill="#E6EBF2" stroke="#111" stroke-width="3"/>' + Array.from({ length: 18 }, (_, i) => `<path d="M${(i * 37) % 320} ${110 + (i * 53) % 150} l-6 14" stroke="#3E6FB0" stroke-width="3" stroke-linecap="round"/>`).join('')],
  noche: ['#2B3A67', '<path d="M285 40 a26 26 0 1 0 18 44 a20 20 0 1 1 -18 -44z" fill="#FFF1C7" stroke="#111" stroke-width="3"/>' + Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 71) % 320}" cy="${20 + (i * 43) % 200}" r="${i % 3 ? 2 : 3.2}" fill="#FFF1C7"/>`).join('')],
  fiesta: ['#D9CCFA', Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 61) % 320}" y="${10 + (i * 47) % 260}" width="9" height="14" rx="2" transform="rotate(${i * 33} ${(i * 61) % 320} ${10 + (i * 47) % 260})" fill="${['#FF8FB1', '#FFD84D', '#9CC3EC', '#A8E6C1'][i % 4]}" stroke="#111" stroke-width="1.5"/>`).join('')],
  cita: ['#FFD9E4', Array.from({ length: 9 }, (_, i) => { const x = (i * 83) % 300 + 10, y = 20 + (i * 61) % 240, s = 7 + (i % 3) * 3; return `<path d="M${x} ${y + s} l-${s} -${s} a${s / 2} ${s / 2} 0 0 1 ${s} -${s / 2} a${s / 2} ${s / 2} 0 0 1 ${s} ${s / 2}z" fill="#FF8FB1" stroke="#111" stroke-width="2"/>`; }).join('')],
  ciudad: ['#CFE7DA', '<path d="M0 300 v-90 h40 v-40 h50 v60 h40 v-90 h60 v70 h40 v-50 h50 v60 h40 v80z" fill="#A8E6C1" stroke="#111" stroke-width="3"/>' + Array.from({ length: 10 }, (_, i) => `<rect x="${[50, 62, 140, 160, 140, 160, 250, 262, 20, 210][i]}" y="${[190, 190, 130, 130, 160, 160, 200, 200, 230, 170][i]}" width="8" height="10" fill="#FFF1C7" stroke="#111" stroke-width="1.5"/>`).join('')]
};
const sceneBg = () => { const k = sceneKind(), [bg, art] = SCENES[k]; return { bg, svg: `<svg viewBox="0 0 320 300" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${art}</svg>`, k }; };
