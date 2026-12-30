'use strict';
/* ====== Perfil: quién usa la app ====== */
const LS = { get: (k, d) => { try { const v = localStorage.getItem('ferys.' + k); return v ? JSON.parse(v) : d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('ferys.' + k, JSON.stringify(v)); } catch {} } };
/* Quien ya usaba la app antes de los perfiles es Fer; "regalo" enciende los mensajes de Mario */
const FER = { closet: 'mujer', regalo: true };
const PERFIL = LS.get('perfil', null) || (localStorage.getItem('ferys.game') ? FER : null);
const HOMBRE = PERFIL?.closet === 'hombre', REGALO = !!PERFIL?.regalo && !HOMBRE; /* la marca se conserva: si regresa al closet de mujer, vuelven sus mensajes */
const g = (f, m) => HOMBRE ? m : f;
const MASCOTA = g('Petunia', 'Togo');
/* los textos están escritos para Petunia; aquí toman el nombre y la voz del perrito */
const voz = t => HOMBRE ? t.replace(/\bPetunia\b/g, MASCOTA).replace(/\bPETUNIA\b/g, MASCOTA.toUpperCase()).replace(/\bgatita\b/g, 'perrito').replace(/\bMiau\b/g, 'Guau').replace(/\bmiau\b/g, 'guau') : t;
document.documentElement.classList.toggle('hombre', HOMBRE);

/* Nube: dirección y clave pública (publishable o anon) del proyecto de Supabase; pasos en nube/LEEME-NUBE.md */
const NUBE = { url: 'https://ipinaldygsaniziiihdb.supabase.co', key: 'sb_publishable_PbLaPr_7MU0qqA4u-dT-Fw_q-ozzLxZ' };

/* ====== Datos base ====== */
const ICON = {
  top:'M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z',
  coat:'M9 3l-5 3v15h6V9l2 3 2-3v12h6V6l-5-3-3 4z',
  pants:'M7 3h10l1 18h-4l-2-11-2 11H6z',
  skirt:'M8 4h8l3 16H5z',
  dress:'M9 3h6l-1 5 5 13H5l5-13z',
  shoe:'M3 17c3 0 5-1 7-4l2-3 1 3c1 2 4 3 8 3v3H3z',
  bag:'M5 9h14l-1 11H6z M9 9V7a3 3 0 0 1 6 0v2',
  home:'M3 11l9-7 9 7v9H3z', hanger:'M12 6a2 2 0 1 1 2 2c-1 0-2 .5-2 1.5M12 9.5L3 17h18z',
  folder:'M3 6h6l2 2h10v11H3z', heart:'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  gear:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  back:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7', plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18',
  cam:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', search:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-4.5-4.5',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', check:'M5 12l4 4 10-10', shuffle:'M4 7h4l8 10h4M4 17h4l2-2.5M14 9.5L16 7h4M18 4l3 3-3 3M18 14l3 3-3 3',
  sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  trophy:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.8 4M16 6h3.5a3.5 3.5 0 0 1-3.8 4M12 13v4M8.5 20h7M10 17h4v3h-4z',
  chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bag2:'M6 7h12l1 13H5zM9 7a3 3 0 0 1 6 0',
  image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5a1 1 0 1 0 0-.01',
  share:'M12 3v12M7 8l5-5 5 5M5 13v7h14v-7',
  speaker:'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
  cloud:'M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z', rain:'M7 15h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3'
};
const ICON2 = {"tenis": {"o": "M3 8.2 C4.6 9.4 6.6 9.2 8 7.6 L13.4 12 C15 13.2 17.4 13.2 19.2 13.8 C20.6 14.3 21.3 15.3 21.3 17 V18.6 H3 Z", "d": "M3 15.8 H21.2 M9.4 11.6 L11 10 M11.8 13.2 L13.2 11.8"}, "zapatoh": {"o": "M3 8 C5 9.2 7.2 9 9 7.8 L12.6 11.8 C15 13.4 18 13.2 20 14.4 C21 15 21.4 15.8 21.4 17 H11.4 L10.4 18.8 H3 Z", "d": "M9.6 11.4 L11.4 10.4 M3 15.6 H10"}, "playera": {"o": "M8 3.5 L2.8 6.6 L4.8 11 L7 10 V20.5 H17 V10 L19.2 11 L21.2 6.6 L16 3.5 C15.4 5.4 13.9 6.4 12 6.4 C10.1 6.4 8.6 5.4 8 3.5 Z", "d": ""}, "short": {"o": "M5.5 5 H18.5 L20.4 18 H13.4 L12 11.4 L10.6 18 H3.6 Z", "d": "M5.2 8 H18.8 M12 8 V11.4"}, "chat": {"o": "M4 7 L5 3.2 L8.2 5.6 H15.8 L19 3.2 L20 7 V15.4 C20 16.5 19.1 17.4 18 17.4 H10 L5.6 21 V17.4 H6 C4.9 17.4 4 16.5 4 15.4 Z", "d": "M9 11.6 V11.61 M12 11.6 V11.61 M15 11.6 V11.61"}, "blusa": {"o": "M8 4 L5 5.4 L2.5 9 L5 11.2 L6.6 9.8 V20 H17.4 V9.8 L19 11.2 L21.5 9 L19 5.4 L16 4 C15 6 13.6 7 12 7 C10.4 7 9 6 8 4 Z", "d": "M8 4 L10.4 9 L12 7 L13.6 9 L16 4 M12 11 V11.01 M12 14 V14.01 M12 17 V17.01"}, "sueter": {"o": "M8.5 3.5 L4.6 5.4 L2.5 18 L5.6 18.7 L7 10.2 V20.5 H17 V10.2 L18.4 18.7 L21.5 18 L19.4 5.4 L15.5 3.5 C14.8 5 13.5 5.9 12 5.9 C10.5 5.9 9.2 5 8.5 3.5 Z", "d": "M7 18 H17 M2.9 15.6 L6 16.2 M21.1 15.6 L18 16.2 M9 3.4 C10 4.6 14 4.6 15 3.4"}, "vestido": {"o": "M9 2.8 V6.4 L7.6 9.8 L9.6 11 L5 21 H19 L14.4 11 L16.4 9.8 L15 6.4 V2.8 C14 4.6 10 4.6 9 2.8 Z", "d": "M9.6 11 H14.4 M10 15 L8.8 21 M14 15 L15.2 21"}, "abrigo": {"o": "M9 3 L5 4.8 L3.6 13 V21 H20.4 V13 L19 4.8 L15 3 L12 7 Z", "d": "M9 3 L10.4 9.4 L12 7 L13.6 9.4 L15 3 M12 7 V21 M3.6 13.6 H20.4 M10.2 16 V16.01 M10.2 18.6 V18.01"}, "pantalon": {"o": "M6.5 3 H17.5 L18.6 21 H13.6 L12 9.6 L10.4 21 H5.4 Z", "d": "M6.4 5.6 H17.6 M8.2 5.6 Q8.6 8.2 10.4 8.4 M15.8 5.6 Q15.4 8.2 13.6 8.4"}, "falda": {"o": "M7 4 H17 L20.4 20 H3.6 Z", "d": "M6.5 6.8 H17.5 M10 6.8 L8.8 20 M14 6.8 L15.2 20 M12 6.8 V20"}, "zapato": {"o": "M3.4 8.6 C4.4 10.6 6 12 8.4 12.6 C11 13.2 13.6 13 16 14 C18.4 15 20.6 15.8 21.5 17 C21.9 17.7 21.4 18.4 20.5 18.4 H10 C8.9 18.4 8.1 17.8 7.4 16.9 L6.6 15.9 L5.8 20.8 H4.4 L3.4 8.6 Z", "d": "M3.6 10.4 C5 13 6.4 15 7.4 16.9 M10.4 13 C11.4 14.4 13.4 14.8 15 14.2"}, "bolsa": {"o": "M4 9 H20 L18.8 20.6 H5.2 Z", "d": "M8.4 9 V7 A3.6 3.6 0 0 1 15.6 7 V9 M4.4 9.2 L12 14 L19.6 9.2 M12 14 V15.6"}, "inicio": {"o": "M3.5 11 L12 3.8 L20.5 11 V20.4 H14.4 V14.6 H9.6 V20.4 H3.5 Z", "d": ""}, "armar": {"o": "M12 9.2 L2.8 15.6 C2 16.2 2.4 17.4 3.4 17.4 H20.6 C21.6 17.4 22 16.2 21.2 15.6 Z", "d": "M10 5.6 A2 2 0 1 1 12 7.6 V9.2 M18.5 2.5 V5.5 M17 4 H20"}, "closet": {"o": "M4.5 3 H19.5 V19.6 H4.5 Z", "d": "M12 3 V19.6 M9.6 10 V12.4 M14.4 10 V12.4 M6 19.6 V21.4 M18 19.6 V21.4"}, "looks": {"o": "M11 21 C11 21 2.6 16 2.6 10.2 A4.3 4.3 0 0 1 11 8 A4.3 4.3 0 0 1 19.4 10.2 C19.4 16 11 21 11 21 Z", "d": "M21 0.8 L21.4 2.2 L22.8 2.6 L21.4 3 L21 4.4 L20.6 3 L19.2 2.6 L20.6 2.2 Z"}};
const ic = (k, s = 22, w = 2.2, c = '#111', fill = 'none') => {
  const n = ICON2[k], body = n ? `<path d="${n.o}" fill="${fill}"/>${n.d ? `<path d="${n.d}"/>` : ''}` : `<path d="${ICON[k]}"/>`;
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
};

const CATS_MUJER = [
  { id:'blusas', name:'Blusas', one:'blusa', g:'f', slot:'top', c:'#FF8FB1', icon:'blusa', clima:'todo' },
  { id:'sueteres', name:'Suéteres', one:'suéter', g:'m', slot:'top', c:'#B8A6F2', icon:'sueter', clima:'frio' },
  { id:'vestidos', name:'Vestidos', one:'vestido', g:'m', slot:'top', c:'#FFD84D', icon:'vestido', clima:'todo' },
  { id:'abrigos', name:'Abrigos', one:'abrigo', g:'m', slot:'coat', c:'#A8E6C1', icon:'abrigo', clima:'frio' },
  { id:'pantalones', name:'Pantalones', one:'pantalón', g:'m', slot:'bottom', c:'#9CC3EC', icon:'pantalon', clima:'todo' },
  { id:'faldas', name:'Faldas', one:'falda', g:'f', slot:'bottom', c:'#FFC2D4', icon:'falda', clima:'todo' },
  { id:'zapatos', name:'Zapatos', one:'zapatos', g:'m', pl:true, slot:'shoes', c:'#F3DDBF', icon:'zapato', clima:'todo' },
  { id:'bolsas', name:'Bolsas', one:'bolsa', g:'f', slot:'bag', c:'#E2DAFA', icon:'bolsa', clima:'todo' }
];
const CATS_HOMBRE = [
  { id:'blusas', name:'Playeras', one:'playera', g:'f', slot:'top', c:'#A5D6F0', icon:'playera', clima:'todo' },
  { id:'camisas', name:'Camisas', one:'camisa', g:'f', slot:'top', c:'#FFB066', icon:'blusa', clima:'todo' },
  { id:'sueteres', name:'Sudaderas', one:'sudadera', g:'f', slot:'top', c:'#C9D3A0', icon:'sueter', clima:'frio' },
  { id:'abrigos', name:'Chamarras', one:'chamarra', g:'f', slot:'coat', c:'#9CCBB0', icon:'abrigo', clima:'frio' },
  { id:'pantalones', name:'Pantalones', one:'pantalón', g:'m', slot:'bottom', c:'#8FB4DE', icon:'pantalon', clima:'todo' },
  { id:'shorts', name:'Shorts', one:'short', g:'m', slot:'bottom', c:'#FFD27A', icon:'short', clima:'calor' },
  { id:'tenis', name:'Tenis', one:'tenis', g:'m', pl:true, slot:'shoes', c:'#EDEDED', icon:'tenis', clima:'todo' },
  { id:'zapatos', name:'Zapatos', one:'zapatos', g:'m', pl:true, slot:'shoes', c:'#E4D3AC', icon:'zapatoh', clima:'todo' },
  { id:'bolsas', name:'Mochilas', one:'mochila', g:'f', slot:'bag', c:'#D9C2E6', icon:'bolsa', clima:'todo' }
];
const CATS = g(CATS_MUJER, CATS_HOMBRE);
const CAT = Object.fromEntries([...CATS_MUJER, ...CATS_HOMBRE, ...CATS].map(c => [c.id, c]));
const COLORS = [
  ['Blanco','#F7F7F5',1],['Crema','#F1E6CF',1],['Beige','#E1CBA6',1],['Camel','#C9955E',1],['Café','#7A4E2D',1],['Negro','#1E1E22',1],
  ['Gris','#9C9CA1',1],['Marino','#24395A',1],['Mezclilla','#6F8FB8',1],['Azul','#3E6FB0',0],['Azul cielo','#A9CBEB',0],['Verde','#4F7A55',0],
  ['Verde olivo','#7D7A45',0],['Rosa','#F2A9BE',0],['Rojo','#C2333D',0],['Vino','#6E2B3F',0],['Lila','#B8A6F2',0],['Amarillo','#F2CF55',0],['Naranja','#E8873A',0]
].map(([name, hex, n]) => ({ name, hex, neutral: !!n }));
const COLOR = Object.fromEntries(COLORS.map(c => [c.name, c]));
const CLIMAS = [['todo','Todo el año'],['frio','Para frío'],['templado','Templado'],['calor','Para calor']];
const OCCS = [['casual','Casual','#9CC3EC'],['cita','Cita',g('#FF8FB1','#FFB066')],['trabajo','Trabajo','#B8A6F2'],['evento','Evento','#FFD84D'],['deporte','Deporte','#A8E6C1']];

/* ====== Petunia ====== */
/* Dirección del Worker de Petunia IA que viene de fábrica (la clave de Gemini NO va aquí, vive en Cloudflare) */
const IA_URL_DEFAULT = 'https://petunia-ia.mario-ramlop2004.workers.dev';
const iaUrl = () => IA_URL_DEFAULT;  /* ya no se configura en Ajustes */
const PET_FILE = { wow: 'sorprendida' };
/* Disfraz de temporada: Navidad del 1 de dic al 6 de enero (Reyes) y Halloween del 1 de oct al 2 de nov */
function petSeason(d = new Date()) {
  if (S.settings && S.settings.disfraz === false) return '';
  const m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 || (m === 1 && day <= 6)) return 'navidad';
  if (!HOMBRE && (m === 10 || (m === 11 && day <= 2))) return 'halloween'; /* Togo todavía no tiene ese disfraz */
  return '';
}
/* Togo tiene 9 caras; las demás usan la más parecida */
const CARA_PERRO = { guino: 'guino', picara: 'guino', traviesa: 'guino', saludo: 'saludo', pensando: 'pensando', confundida: 'pensando', nerviosa: 'triste', triste: 'triste', enojada: 'triste', emocionada: 'emocionado', sorprendida: 'sorprendido', wow: 'sorprendido', enamorada: 'enamorado', dormida: 'dormido' };
const petSrc = (exp = 'feliz') => { const t = petSeason(); if (HOMBRE) return `mascotas/togo/${t ? t + '/' : ''}${CARA_PERRO[exp] || 'feliz'}.png`; return `petunia/${t ? t + '/' : ''}${PET_FILE[exp] || exp}.png`; };
let petunia = (exp = 'feliz', s = 64) => `<img src="${petSrc(exp)}" width="${s}" height="${s}" alt="" style="flex-shrink:0;object-fit:contain">`;

/* ====== Avatar de Fery ====== */
const hexOf = it => (COLOR[it && it.color] || COLOR.Blanco).hex;
const BOX = { top: [15, 30.9, 70, 28.7, '0%'], dress: [17.5, 30.9, 65, 59.6, '0%'], coat: [12.5, 30.3, 75, 46.3, '0%'], pants: [23.75, 55.9, 52.5, 40.4, '0%'], skirt: [22.5, 55.9, 55, 26, '0%'], shoes: [25, 90, 50, 9.5, '100%'], bag: [78, 59.6, 21.5, 15, '50%'] };
const CLIP = {
  top: 'polygon(28% 0,72% 0,100% 22%,90% 42%,78% 34%,78% 100%,22% 100%,22% 34%,10% 42%,0 22%)',
  dress: 'polygon(30% 0,70% 0,82% 8%,78% 30%,96% 100%,4% 100%,22% 30%,18% 8%)',
  coat: 'polygon(26% 0,74% 0,100% 18%,96% 70%,82% 70%,80% 100%,20% 100%,18% 70%,4% 70%,0 18%)',
  pants: 'polygon(4% 0,96% 0,100% 100%,56% 100%,50% 22%,44% 100%,0 100%)',
  skirt: 'polygon(14% 0,86% 0,100% 100%,0 100%)',
  shoes: 'polygon(0 30%,44% 30%,44% 100%,56% 100%,56% 30%,100% 30%,100% 100%,0 100%)',
  bag: 'inset(20% 10% 0 10% round 18%)'
};
const GLASSES = '<svg class="avb" viewBox="0 0 400 940" aria-hidden="true"><g fill="none" stroke="#1E1E1E" stroke-width="5"><circle cx="156" cy="148" r="26"/><circle cx="238" cy="148" r="26"/><path d="M182 146 Q197 138 212 146"/></g></svg>';
const FIT = {
  top: 'left:50%;transform:translateX(-50%);top:30%;width:92%;height:auto;max-height:42%;object-fit:contain;object-position:50% 0',
  dress: 'left:50%;transform:translateX(-50%);top:30%;width:84%;height:auto;max-height:64%;object-fit:contain;object-position:50% 0',
  coat: 'left:50%;transform:translateX(-50%);top:29.5%;width:100%;height:auto;max-height:52%;object-fit:contain;object-position:50% 0',
  skirt: 'left:50%;transform:translateX(-50%);top:55%;width:60%;height:auto;max-height:38%;object-fit:contain;object-position:50% 0',
  pants: 'left:50%;transform:translateX(-50%);top:55%;height:41%;width:auto;max-width:70%;object-fit:contain;object-position:50% 0',
  shoes: 'left:50%;transform:translateX(-50%);bottom:0.5%;width:54%;height:auto;max-height:12%;object-fit:contain;object-position:50% 100%',
  bag: 'left:78%;top:58%;height:15%;width:auto;max-width:28%;object-fit:contain'
};
/* el cuerpo de hombre tiene la cabeza más chica: hombros, cintura y zapatos caen en otra altura */
if (HOMBRE) {
  FIT.top = FIT.top.replace('30%', '18%').replace('92%', '84%'); FIT.coat = FIT.coat.replace('29.5%', '17.5%').replace('100%', '88%'); FIT.pants = FIT.pants.replace('55%', '48%').replace('41%', '47%');
  Object.assign(BOX, { top: [17, 18.5, 66, 35, '0%'], coat: [15, 18, 70, 48, '0%'], pants: [28, 48.8, 44, 46, '0%'] });
}
const hasCut = it => !!(it && it.img && it.img.type === 'image/png');
function layer(kind, it) {
  const [l, t, w, h, pos] = BOX[kind], st = `position:absolute;left:${l}%;top:${t}%;width:${w}%;height:${h}%;`;
  if (it.dig) return frameImg(it.dig);
  if (hasCut(it)) return `<img src="${imgUrl(it)}" alt="" style="position:absolute;${FIT[kind]}">`;
  return `<div style="${st}background:${hexOf(it)};clip-path:${CLIP[kind]};-webkit-clip-path:${CLIP[kind]}"></div>`;
}
let avatar = function (look, w, h = 264) {
  const t = look.top, dress = t && t.cat === 'vestidos';
  let s = `<div class="av" style="width:${Math.round(h * 0.4255)}px;height:${h}px" role="img" aria-label="Avatar de Fery con el outfit"><img src="avatar/base.png" alt="" class="avb">`;
  if (!dress && look.bottom) s += layer(look.bottom.cat === 'faldas' ? 'skirt' : 'pants', look.bottom);
  if (look.shoes) s += layer('shoes', look.shoes);
  if (t) s += layer(dress ? 'dress' : 'top', t);
  if (look.coat) s += layer('coat', look.coat);
  if (t || look.coat) s += '<img src="avatar/hair.png" alt="" class="avb">';
  if (S.settings.glasses) s += GLASSES;
  if (look.bag) s += layer('bag', look.bag);
  return s + '</div>';
}

/* ====== Base de datos (IndexedDB) ====== */
const DB = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('ferys', 2);
    r.onupgradeneeded = () => { const d = r.result; ['items', 'looks', 'wears', 'extra'].forEach(n => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: 'id' }); }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (st, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(st, mode); const q = fn(t.objectStore(st)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  return { uno: (s, id) => tx(s, 'readonly', o => o.get(id)), all: s => tx(s, 'readonly', o => o.getAll()), put: (s, v) => tx(s, 'readwrite', o => o.put(v)), del: (s, id) => tx(s, 'readwrite', o => o.delete(id)), clear: s => tx(s, 'readwrite', o => o.clear()) };
})();

/* ====== Estado ====== */
const S = {
  perfil: PERFIL,
  view: 'inicio', cat: null, items: [], looks: [], wears: [], weather: null,
  settings: Object.assign({ name: PERFIL ? 'Fery' : '', glasses: false, hideInstall: false }, LS.get('settings', {})),
  q: '', fColor: null, fBrand: null, occ: 'casual', look: null, add: null, sheet: null
};
const app = document.getElementById('app');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => S.items.find(i => i.id === id) || null;
const urls = new Map();
const imgUrl = it => { if (!it || !it.img) return ''; if (!urls.has(it.id)) urls.set(it.id, URL.createObjectURL(it.img)); return urls.get(it.id); };
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ====== Español: concordancia de colores ====== */
function colorAdj(name, g, pl) {
  if (name === 'Mezclilla') return 'de mezclilla';
  const low = name.toLowerCase();
  const vary = { blanco: 1, negro: 1, rojo: 1, amarillo: 1 };
  let w = low;
  if (vary[low]) w = g === 'f' ? low.slice(0, -1) + 'a' : low;
  if (pl) { if (/[aeo]$/.test(w) && !/(rosa|naranja|crema|lila|vino|beige|camel|café)$/.test(w)) w += 's'; else if (/(azul|gris)$/.test(w)) w += 'es'; else if (/verde$/.test(w)) w += 's'; }
  if (low === 'azul cielo') w = 'azul cielo';
  if (low === 'verde olivo') w = 'verde olivo';
  return w;
}
const desc = it => { if (!it) return ''; const c = CAT[it.cat]; return `${c.pl ? 'tus ' : 'tu '}${c.one} ${colorAdj(it.color, c.g, c.pl)}`; };

/* ====== Clima ====== */
function season() { const m = new Date().getMonth(); return m === 11 || m < 2 ? 'invierno' : m < 5 ? 'primavera' : m < 8 ? 'verano' : 'otoño'; }
function band(t) {
  const w = S.weather, real = typeof t === 'number' ? t : w && typeof w.t === 'number' ? w.t : null;
  if (real !== null) { const temp = real - (S.perfil?.termo || 0); return temp < 16 ? 'frio' : temp <= 24 ? 'templado' : 'calor'; }
  const s = season(); return s === 'invierno' ? 'frio' : s === 'verano' ? 'calor' : 'templado';
}
const rainy = () => S.weather && [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(S.weather.code);
const compat = (it, b) => it.clima === 'todo' || (b === 'frio' ? it.clima !== 'calor' : b === 'calor' ? it.clima !== 'frio' : true);
async function loadWeather() {
  const c = LS.get('weather', null);
  if (c && Date.now() - c.at < 3600e3) { S.weather = c; return; }
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(async pos => {
    try {
      const { latitude: la, longitude: lo } = pos.coords;
      LS.set('pos', [+la.toFixed(3), +lo.toFixed(3)]);
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(3)}&longitude=${lo.toFixed(3)}&current=temperature_2m,weather_code&timezone=auto`);
      const j = await r.json();
      S.weather = { t: Math.round(j.current.temperature_2m), code: j.current.weather_code, at: Date.now() };
      LS.set('weather', S.weather);
      if (S.view === 'inicio') render();
    } catch (e) { /* sin clima */ }
  }, () => {}, { timeout: 10000, maximumAge: 3600e3 });
}

/* ====== Recomendaciones de Petunia ====== */
const slotOf = it => CAT[it.cat].slot;
const isNeutral = it => !it || (COLOR[it.color] || {}).neutral;
function recent(days = 3) {
  const lim = Date.now() - days * 864e5, set = new Set();
  S.wears.filter(w => w.at > lim).forEach(w => w.ids.forEach(id => set.add(id)));
  return set;
}
/* Motor de estilo: armonía de color + gustos aprendidos + ocasión + lavandería */
const hueOf = name => { const c = COLOR[name]; if (!c) return 0; const r = parseInt(c.hex.slice(1, 3), 16) / 255, g = parseInt(c.hex.slice(3, 5), 16) / 255, b = parseInt(c.hex.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
function harmony(a, b) {
  if (!a || !b) return 1;
  if (isNeutral(a) || isNeutral(b)) return 1;
  if (a.color === b.color) return 0.75;
  const d = Math.abs(hueOf(a.color) - hueOf(b.color)), dh = Math.min(d, 360 - d);
  return dh < 40 ? 0.9 : dh > 150 ? 0.8 : 0.3;
}
S.prefs = Object.assign({ pairs: {}, colors: {}, occ: {}, menos: {} }, LS.get('prefs', {})); /* occ y menos salen de las preguntas (saber.js) */
const pairKey = (a, b) => [a, b].sort().join('|');
function learn(lookIds, v) {
  const its = Object.values(resolve(lookIds)).filter(Boolean);
  for (let i = 0; i < its.length; i++) for (let j = i + 1; j < its.length; j++) {
    const k = pairKey(its[i].id, its[j].id), c = pairKey(its[i].color, its[j].color);
    S.prefs.pairs[k] = Math.max(-3, Math.min(5, (S.prefs.pairs[k] || 0) + v));
    S.prefs.colors[c] = Math.max(-3, Math.min(5, (S.prefs.colors[c] || 0) + v * 0.5));
  }
  LS.set('prefs', S.prefs);
}
const OCC_BOOST = { cita: { vestidos: 1.4, faldas: 1.3, camisas: 1.4, zapatos: g(1, 1.2), shorts: 0.5 }, evento: { vestidos: 1.6, faldas: 1.3, camisas: 1.7, zapatos: g(1, 1.5), shorts: 0.1 }, trabajo: { pantalones: 1.3, blusas: 1.2, sueteres: 1.1, camisas: 1.6, zapatos: g(1, 1.4), shorts: 0.1 }, casual: { sueteres: 1.2, pantalones: 1.1 }, deporte: { pantalones: 1.4, blusas: 1.3, faldas: 0.3, shorts: 1.8, tenis: 1.5, camisas: 0.1, zapatos: g(1, 0.1) } };
/* lo que la persona contestó al empezar */
const ESTILO_CATS = { comodo: ['blusas', 'sueteres', 'tenis', 'shorts'], arreglado: ['camisas', 'zapatos', 'abrigos', 'vestidos', 'faldas'] };
function gusto(c) {
  const { ama = [], evita = [], estilo = [] } = S.perfil || {};
  let s = ama.includes(c.color) ? 1.3 : evita.includes(c.color) ? 0.3 : 1;
  for (const e of estilo) if (ESTILO_CATS[e] ? ESTILO_CATS[e].includes(c.cat) : (e === 'neutros') === !!isNeutral(c)) s *= 1.15;
  return s;
}
function score(c, refs, occ) {
  let s = gusto(c);
  for (const r of refs) {
    s *= 0.4 + harmony(c, r);
    s *= Math.max(0, 1 + 0.25 * (S.prefs.pairs[pairKey(c.id, r.id)] || 0) + 0.1 * (S.prefs.colors[pairKey(c.color, r.color)] || 0));
  }
  if (occ && c.occ && c.occ.length && !c.occ.includes(occ)) s *= 0.25;
  if (S.prefs.menos[c.id]) s *= 0.35;
  if (S.prefs.occ[c.id + '|' + occ]) s *= 0.3;
  s *= (OCC_BOOST[occ] || {})[c.cat] || 1;
  return Math.max(0.02, s);
}
function pick(arr, ref, preferNeutral, occ, avoid) {
  let a = arr.filter(i => !i.laundry && !(avoid && avoid.has(i.id))); if (!a.length) a = arr.filter(i => !i.laundry); if (!a.length) return null;
  const rec = recent(), refs = Array.isArray(ref) ? ref.filter(Boolean) : ref ? [ref] : [];
  const w = a.map(c => { let s = score(c, refs, occ) * (rec.has(c.id) ? 0.2 : 1); if (preferNeutral && refs.some(r => !isNeutral(r)) && isNeutral(c)) s *= 1.5; return s * s; });
  let r = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let i = 0; i < a.length; i++) { r -= w[i]; if (r <= 0) return a[i]; }
  return a[a.length - 1];
}
/* prendas limpias para ese lugar, clima y ocasión: en Deporte ganan las marcadas para eso, y las que son solo de deporte no van a citas, trabajo ni eventos */
function poolFor(s, b, occ) {
  const a = S.items.filter(i => slotOf(i) === s && compat(i, b) && !i.laundry), dep = i => (i.occ || []).includes('deporte');
  if (occ === 'deporte') return a.some(dep) ? a.filter(dep) : a;
  return occ === 'casual' ? a : a.filter(i => !(dep(i) && i.occ.length === 1));
}
function suggest(occ = 'casual', opt = {}) {
  const b = opt.band || band(), avoid = opt.avoid, pool = s => poolFor(s, b, occ);
  const tops = pool('top'), dresses = tops.filter(i => i.cat === 'vestidos'), plain = tops.filter(i => i.cat !== 'vestidos');
  const dressP = { evento: 0.6, cita: 0.45, trabajo: 0.15, casual: 0.25, deporte: 0 }[occ];
  const top = (dresses.length && (Math.random() < dressP || !plain.length)) ? pick(dresses, null, false, occ, avoid) : pick(plain, null, false, occ, avoid);
  const bottom = top && top.cat === 'vestidos' ? null : pick(pool('bottom'), [top], true, occ, avoid);
  const coat = b === 'frio' || (b === 'templado' && Math.random() < 0.3) ? pick(pool('coat'), [top, bottom], true, occ) : null;
  const shoes = pick(pool('shoes'), [top, bottom], true, occ);
  const bag = Math.random() < 0.75 ? pick(pool('bag'), [top, bottom, shoes], true, occ) : null;
  return ids({ top, bottom, coat, shoes, bag });
}
const ids = l => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, v ? v.id : null]));
const resolve = l => Object.fromEntries(Object.entries(l || {}).map(([k, v]) => [k, v ? byId(v) : null]));
function tip(lookIds, occ) {
  if (!S.items.length) return { exp: 'saludo', text: 'Miau, tu closet está vacío. Toma foto de tu primera prenda y empezamos.' };
  const l = resolve(lookIds), b = band(), w = S.weather, parts = [];
  if (w && typeof w.t === 'number') parts.push(b === 'frio' ? `Hace ${w.t}°, abrígate.` : b === 'calor' ? `Hace calorcito, ${w.t}°.` : `${w.t}°, clima perfecto.`);
  else parts.push(`Es ${season()}.`);
  if (rainy()) parts.push('Puede llover, lleva paraguas.');
  const main = l.top ? desc(l.top) + (l.bottom && l.top.cat !== 'vestidos' ? ' con ' + desc(l.bottom) : '') : null;
  if (main) parts.push(`Hoy va ${main}${l.coat ? ' y ' + desc(l.coat) + ' encima' : ''}.`);
  if (b === 'frio' && !l.coat && S.items.some(i => i.cat === 'abrigos')) parts.push(g('No olvides un abrigo.', 'No olvides una chamarra.'));
  const harmonyOk = l.top && l.bottom ? harmony(l.top, l.bottom) >= 0.75 : true;
  if (l.top && !l.bottom && l.top.cat !== 'vestidos') parts.push('Te falta algo para abajo.');
  else if (!harmonyOk) parts.push(g('Esos dos colores chocan un poquito… atrevida, me gusta.', 'Esos dos colores chocan un poco… atrevido, me gusta.'));
  else if (l.top && l.bottom && !isNeutral(l.top) && !isNeutral(l.bottom)) parts.push(harmony(l.top, l.bottom) >= 0.9 ? 'Tonos de la misma familia, muy armonioso.' : 'Colores complementarios: combinación de revista.');
  const occTxt = { cita: 'Ideal para tu cita.', trabajo: g('Profesional y cómoda.', 'Profesional y cómodo.'), evento: g('Lista para brillar.', 'Listo para la ocasión.'), deporte: g('Cómoda para moverte.', 'Cómodo para moverte.'), casual: '' }[occ || 'casual'];
  if (occTxt) parts.push(occTxt);
  const h = new Date().getHours();
  const exp = h >= 23 || h < 5 ? 'dormida' : !l.top ? 'pensando' : !harmonyOk ? 'picara' : occ === 'evento' ? 'emocionada' : occ === 'cita' ? 'enamorada' : rainy() ? 'nerviosa' : b === 'frio' ? 'tarareando' : ['feliz', 'enamorada', 'normal', 'guino'][new Date().getDate() % 4];
  return { exp, text: 'Miau. ' + parts.join(' ') };
}

/* ====== Utilidades UI ====== */
function ask(msg, ok = 'Sí, borrar', exp = 'triste') {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'sheet';
    d.innerHTML = `<div class="in"><div class="row" style="gap:12px">${petunia(exp, 64)}<b style="font-size:17px;line-height:1.3">${esc(voz(msg))}</b></div><div class="row" style="margin-top:18px;gap:10px"><button class="btn" data-k="0" style="flex:1">Cancelar</button><button class="btn p" data-k="1" style="flex:1">${esc(ok)}</button></div></div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b || e.target === d) { d.remove(); res(!!(b && b.dataset.k === '1')); } });
    document.body.appendChild(d);
  });
}
let toastT;
function toast(msg) { document.querySelector('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = voz(msg); document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2400); }
const thumb = (it, size = 42) => it ? `<img src="${imgUrl(it)}" alt="" style="max-width:${size - 4}px;max-height:${size - 4}px">` : '';
const nav = () => `<nav class="nav box">${[['inicio', 'inicio', 'Inicio'], ['armar', 'armar', 'Armar'], ['chat', 'chat', 'Petunia'], ['closet', 'closet', 'Closet'], ['looks', 'looks', 'Looks']].map(([v, i, t]) => { const on = S.view === v || (v === 'closet' && S.view === 'cat'); return `<button data-a="go" data-v="${v}" class="${on ? 'on' : ''}" aria-label="${t}">${ic(i, 24, 2, '#111', on ? '#fff' : 'none')}<span>${t}</span></button>`; }).join('')}</nav>`;
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
const wIcon = () => { const w = S.weather; if (!w) return 'sun'; return rainy() ? 'rain' : w.code === 0 ? 'sun' : 'cloud'; };
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
