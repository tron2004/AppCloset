'use strict';
/* ====== Chat con Petunia (programado, sin internet) ====== */
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const rnd = a => a[Math.floor(Math.random() * a.length)];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const itemName = it => `${cap(CAT[it.cat].one)} ${colorAdj(it.color, CAT[it.cat].g, CAT[it.cat].pl)}`;
const CAT_WORDS = {
  blusas: ['blusa', 'camisa', 'top', 'playera', 'camiseta', 'crop'], sueteres: ['sueter', 'sudadera', 'cardigan', 'jersey', 'hoodie'],
  vestidos: ['vestido'], abrigos: ['abrigo', 'chamarra', 'saco', 'trench', 'blazer', 'chaqueta', 'gabardina', 'chaleco'],
  pantalones: ['pantalon', 'jeans', 'jean', 'mezclilla', 'leggings', 'short'], faldas: ['falda', 'minifalda'],
  zapatos: ['zapato', 'tenis', 'tacon', 'tacones', 'bota', 'botas', 'botines', 'sandalia', 'flats', 'mocasin', 'ballerina'],
  bolsas: ['bolsa', 'bolso', 'cartera', 'clutch', 'mochila']
};
if (HOMBRE) Object.assign(CAT_WORDS, { blusas: ['playera', 'camiseta', 'top'], camisas: ['camisa\\b', 'camisas', 'polo'], pantalones: ['pantalon', 'jeans', 'jean', 'mezclilla', 'pants'], shorts: ['short', 'bermuda'], tenis: ['tenis', 'sneaker'], zapatos: ['zapato', 'bota', 'mocasin', 'sandalia'] });
const COLOR_WORDS = {
  'Blanco': ['blanc'], 'Crema': ['crema', 'hueso', 'marfil'], 'Beige': ['beige', 'nude'], 'Camel': ['camel', 'tabaco'], 'Café': ['cafe', 'marron', 'chocolate'],
  'Negro': ['negr'], 'Gris': ['gris'], 'Marino': ['marino'], 'Mezclilla': ['mezclilla', 'jeans', 'denim'], 'Azul': ['azul'], 'Azul cielo': ['azul cielo', 'celeste', 'azul claro', 'baby blue'],
  'Verde': ['verde'], 'Verde olivo': ['olivo', 'militar'], 'Rosa': ['rosa', 'rosita', 'rosad'], 'Rojo': ['roj'], 'Vino': ['vino', 'guinda', 'borgona', 'tinto'],
  'Lila': ['lila', 'morad', 'lavanda', 'violeta'], 'Amarillo': ['amarill', 'mostaza'], 'Naranja': ['naranja', 'coral']
};
const OCC_WORDS = {
  deporte: ['gym', 'gimnasio', 'deport', 'entren', 'ejercicio', 'correr', 'yoga', 'pilates', 'futbol', 'padel', 'voleibol', 'basquet'],
  cita: ['cita', 'cena', 'date', 'novio', 'aniversario', 'romant', 'mario'],
  trabajo: ['trabajo', 'oficina', 'junta', 'escuela', 'uni\\b', 'universidad', 'reunion', 'clase', 'entrevista', 'chamba', 'examen', 'exposicion'],
  evento: ['fiesta', 'boda', 'evento', 'xv', 'graduacion', 'antro', 'cumple', 'posada', 'bautizo', 'concierto', 'gala', 'brunch'],
  casual: ['casual', 'salir', 'cafe', 'plaza', 'cine', 'paseo', 'comida', 'super', 'amigas', 'domingo', 'comoda']
};
/* cada palabra vale como inicio de palabra ("blanc" → blanca); con \\b al final tiene que ser la palabra completa */
const hasAny = (t, ws) => ws.some(w => new RegExp('\\b' + w).test(t));
const occOf = t => (Object.entries(OCC_WORDS).find(([, ws]) => hasAny(t, ws)) || ['casual'])[0];
function findItem(t) {
  let best = null, bs = 0;
  for (const it of S.items) {
    let s = 0;
    if (hasAny(t, CAT_WORDS[it.cat])) s += 2;
    const cw = COLOR_WORDS[it.color] || [];
    if (hasAny(t, cw)) s += it.color === 'Azul cielo' ? 3 : 2;
    if (it.brand && t.includes(norm(it.brand))) s += 1.5;
    if (s > bs) { bs = s; best = it; }
  }
  return bs >= 2 ? best : null;
}
function lookWith(it) {
  const b = band(), pool = s => S.items.filter(i => slotOf(i) === s && i.id !== it.id && compat(i, b) && !i.laundry);
  const l = { top: null, bottom: null, coat: null, shoes: null, bag: null };
  l[slotOf(it)] = it;
  const top = l.top, ref = it;
  if (!l.top) l.top = pick(pool('top').filter(i => i.cat !== 'vestidos'), ref, true) || pick(pool('top'), ref, true);
  if (l.top && l.top.cat !== 'vestidos' && !l.bottom) l.bottom = pick(pool('bottom'), [l.top || ref, l.bottom || ref], true);
  if (!l.shoes) l.shoes = pick(pool('shoes'), [l.top || ref, l.bottom || ref], true);
  if (!l.coat && b === 'frio') l.coat = pick(pool('coat'), [l.top || ref, l.bottom || ref], true);
  if (!l.bag && Math.random() < 0.6) l.bag = pick(pool('bag'), [l.top || ref, l.bottom || ref], true);
  if (l.top && l.top.cat === 'vestidos') l.bottom = null;
  return ids(l);
}
const wearCount = id => S.wears.filter(w => w.ids.includes(id)).length;
const lastWorn = id => Math.max(0, ...S.wears.filter(w => w.ids.includes(id)).map(w => w.at));
const lookText = (l, skip) => { const r = resolve(l); const a = [r.top, r.bottom, r.coat, r.shoes, r.bag].filter(i => i && i.id !== skip).map(i => itemName(i).toLowerCase()); return a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a.join(''); };
const tuItem = it => (CAT[it.cat].pl ? 'tus ' : 'tu ') + itemName(it).toLowerCase();
const seVe = (it, f, m) => { const c = CAT[it.cat]; return c.pl ? `se ven ${m}s` : `se ve ${c.g === 'f' ? f : m}`; };
const combineText = (it, l) => rnd([`${cap(tuItem(it))} ${seVe(it, 'divina', 'divino')} con ${lookText(l, it.id)}.`, `Con ${tuItem(it)} yo me pondría ${lookText(l, it.id)}.`, `Para ${tuItem(it)}: ${lookText(l, it.id)}. ¡Combinación ganadora!`]);

function petReply(raw) {
  const t = norm(raw), n = esc(S.settings.name), empty = !S.items.length;
  const noClothes = { exp: 'pensando', text: 'Miau, todavía no conozco tu ropa. Toma foto de tus prendas y te ayudo con todo.', actions: [['add', 'Agregar prenda']] };
  if (/^(hola|holi|hey|buen(os|as)|que onda|ola)/.test(t)) return { exp: 'saludo', text: rnd([`¡Hola, ${n}! ¿Qué nos ponemos hoy?`, g(`¡Miau, ${n}! Lista para ayudarte a verte preciosa.`, `¡Miau, ${n}! Listo para ayudarte a verte bien.`), `¡Holi! ¿Tienes algún plan hoy?`]) };
  if (hasAny(t, ['gracias', 'thank', 'te pasaste', 'eres la mejor', 'eres el mejor'])) return { exp: 'enamorada', text: rnd(['De nada, para eso estoy. Miau.', '¡Ay, me sonrojo! Cuando quieras.', 'Prrr… siempre a tus órdenes.']) };
  if (hasAny(t, ['te quiero', 'te amo', 'linda', 'bonita', 'hermosa'])) return { exp: 'enamorada', text: 'Yo también te quiero mucho.' + (REGALO ? ' Y Mario más: me hizo para ti.' : '') };
  if (hasAny(t, ['quien te hizo', 'quien te creo', 'quien te programo', 'quien eres', 'como te llamas'])) return { exp: 'guino', text: `Soy Petunia, tu gatita estilista. Me programó Mario ${REGALO ? 'con mucho amor ' : ''}para que siempre sepas qué ponerte.` };
  if (hasAny(t, ['triste', 'mal dia', 'cansad', 'estres', 'no tengo nada que ponerme'])) {
    if (empty) return noClothes;
    const l = suggest();
    return { exp: 'triste', text: `Ven, te consiento. Algo cómodo y bonito: ${lookText(l)}. Vas a sentirte mejor.`, look: l };
  }
  if (hasAny(t, ['clima', 'temperatura', 'llover', 'lluvia', 'frio hace', 'calor hace', 'que tiempo'])) {
    const w = S.weather, b = band();
    const base = w ? `Ahorita hay ${w.t}°${rainy() ? ' y puede llover' : ''}.` : `No pude ver el clima, pero es ${season()}.`;
    const adv = b === 'frio' ? 'Abrígate: suéter o abrigo, y zapato cerrado.' : b === 'calor' ? 'Ropa ligera y colores claros.' : 'Perfecto para capas ligeras.';
    return { exp: rainy() ? 'nerviosa' : b === 'frio' ? 'tarareando' : 'feliz', text: `${base} ${adv}${rainy() ? ' Y paraguas, ¡no se te olvide!' : ''}` };
  }
  if (hasAny(t, ['maleta', 'viaje', 'vacacion', 'empacar', 'llevar a'])) {
    if (empty) return noClothes;
    const m = t.match(/(\d+)\s*(dia|noche)/), days = m ? Math.min(14, Math.max(1, +m[1])) : hasAny(t, ['fin de semana', 'finde']) ? 3 : 4;
    const b = hasAny(t, ['playa', 'calor', 'cancun', 'vallarta', 'mar\\b']) ? 'calor' : hasAny(t, ['frio', 'nieve', 'montana', 'bosque', 'mazamitla']) ? 'frio' : band();
    const by = (s, k) => { const a = S.items.filter(i => slotOf(i) === s && compat(i, b)).sort(() => Math.random() - 0.5); return a.slice(0, k); };
    const sel = [...by('top', Math.ceil(days * 0.8)), ...by('bottom', Math.ceil(days / 2)), ...(b === 'frio' ? by('coat', 1) : []), ...by('shoes', 2), ...by('bag', 1)];
    bump('maleta'); setTimeout(checkGame, 1200);
    return { exp: 'emocionada', text: `¡Viaje! Para ${days} ${days === 1 ? 'día' : 'días'}${b === 'calor' ? ' con calor' : b === 'frio' ? ' con frío' : ''} te empaco esto (${sel.length} prendas que se combinan entre sí):`, items: sel.map(i => i.id) };
  }
  if (hasAny(t, ['no uso', 'no me pongo', 'olvid', 'menos uso', 'nunca uso', 'no he usado', 'abandon'])) {
    if (empty) return noClothes;
    const list = [...S.items].sort((a, b) => wearCount(a.id) - wearCount(b.id) || lastWorn(a.id) - lastWorn(b.id)).slice(0, 6);
    return { exp: 'picara', text: 'Estas prendas te extrañan, miau. ¿Les damos una oportunidad esta semana? Toca una y armo un look con ella.', items: list.map(i => i.id), pickable: true };
  }
  if (hasAny(t, ['mas uso', 'favorit', 'mas me pongo', 'mas usada'])) {
    if (!S.wears.length) return { exp: 'pensando', text: 'Aún no sé cuáles usas más. Cada vez que toques "Me lo pongo" lo voy anotando.' };
    const list = [...S.items].filter(i => wearCount(i.id)).sort((a, b) => wearCount(b.id) - wearCount(a.id)).slice(0, 6);
    return { exp: 'enamorada', text: 'Tus consentidas:', items: list.map(i => i.id) };
  }
  if (hasAny(t, ['cuantas', 'que tengo', 'mi closet', 'cuanta ropa', 'resumen'])) {
    if (empty) return noClothes;
    const by = CATS.map(c => [c, S.items.filter(i => i.cat === c.id).length]).filter(x => x[1]);
    const cols = Object.entries(S.items.reduce((a, i) => (a[i.color] = (a[i.color] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0].toLowerCase());
    return { exp: 'feliz', text: `Tienes ${S.items.length} prendas: ${by.map(([c, k]) => c.id === 'zapatos' ? `${k} ${k === 1 ? 'par de zapatos' : 'pares de zapatos'}` : `${k} ${k === 1 ? c.one : c.name.toLowerCase()}`).join(', ')}. Tus colores más comunes: ${cols.join(', ')}.` };
  }
  if (hasAny(t, ['combina', 'va con', 'con que', 'pongo con', 'queda con', 'junto con'])) {
    if (empty) return noClothes;
    const it = findItem(t);
    if (!it) return { exp: 'confundida', text: '¿Con cuál prenda? Elígela y te digo qué le va.', actions: [['pickCombine', 'Elegir prenda']] };
    const l = lookWith(it);
    return { exp: 'enamorada', text: combineText(it, l), look: l, againItem: it.id };
  }
  if (hasAny(t, ['pongo', 'poner', 'outfit', 'look', 'vestir', 'visto', 'ropa', 'hoy', 'manana', 'atuendo', 'combinacion', 'sugier', 'recomiend']) || occOf(t) !== 'casual') {
    if (empty) return noClothes;
    const occ = occOf(t), l = suggest(occ), tp = tip(l, occ);
    const intro = { cita: REGALO ? rnd(['¡Uy, una cita! ', '¿Cita con Mario? ']) : '¡Uy, una cita! ', trabajo: 'Para verte profesional: ', evento: g('¡A brillar! ', '¡A lucirse! '), deporte: '¡A moverse! ', casual: '' }[occ];
    return { exp: tp.exp === 'dormida' ? 'feliz' : tp.exp, text: intro + tp.text.replace(/^Miau\. /, ''), look: l, occ, again: raw };
  }
  if (empty) return noClothes;
  return { exp: 'confundida', text: rnd(['Mmm, eso todavía no lo sé, miau. Prueba con una de estas:', 'Aún estoy aprendiendo. Pregúntame algo así:']), quick: true };
}

function speak(text) {
  try {
    if (!S.settings.voice || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(voz(text)), vs = speechSynthesis.getVoices();
    u.voice = vs.find(v => /es[-_]MX/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
    u.lang = 'es-MX'; u.pitch = 1.4; u.rate = 1.05;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* sin voz */ }
}
// botón de "Me encanta" en las tarjetas de look del chat
const QUICK = [['¿Qué me pongo hoy?'], ['Outfit para una cita'], ['Para el trabajo'], ['¿Qué combina con…?', 'pickCombine'], ['Lo que no uso'], ['Armar maleta para 3 días'], ['¿Cómo está el clima?'], ['¿Cuánta ropa tengo?']];
S.chat = LS.get('chat', []);
const saveChat = () => LS.set('chat', S.chat.slice(-40));
function sendChat(text) {
  if (!text.trim()) return;
  S.chat.push({ from: 'me', text: text.trim() }); S.typing = true; saveChat(); renderChat(); bump('chat');
  const t0 = Date.now();
  (typeof petAnswer === 'function' ? petAnswer(text) : Promise.resolve(petReply(text))).then(r => setTimeout(() => { S.chat.push({ from: 'pet', ...r }); S.typing = false; saveChat(); renderChat(); speak(r.text); }, Math.max(0, 450 + Math.random() * 500 - (Date.now() - t0))));
}
function bubble(m, i) {
  if (m.from === 'me') return `<div style="align-self:flex-end;max-width:78%" class="box" ><div style="background:var(--yellow);border-radius:12px;padding:10px 12px;font-size:15px;font-weight:600;line-height:1.38">${esc(m.text)}</div></div>`;
  const l = m.look ? resolve(m.look) : null, items = (m.items || []).map(byId).filter(Boolean);
  return `<div class="row" style="align-items:flex-end;gap:8px;max-width:94%">${petunia(m.exp || 'feliz', 44)}<div class="box" style="padding:10px 12px;border-radius:4px 14px 14px 14px;flex:1;min-width:0">
    <p style="margin:0;font-size:15px;line-height:1.4;font-weight:500">${esc(m.text)}</p>
    ${l && l.top ? `<div class="row" style="margin-top:10px;gap:10px;align-items:stretch"><div style="background:var(--blue);border:2px solid #111;border-radius:10px;display:flex;align-items:flex-end;justify-content:center;padding:4px 6px 0">${avatar(l, 0, 150)}</div><div style="display:flex;flex-direction:column;gap:8px;flex:1;min-width:0"><div class="row" style="gap:6px;flex-wrap:wrap">${Object.values(l).filter(Boolean).map(it => `<span class="checker" style="width:40px;height:40px;border:2px solid #111;border-radius:7px;display:flex;align-items:center;justify-content:center;overflow:hidden">${thumb(it, 40)}</span>`).join('')}</div><button class="btn y" style="height:40px;font-size:13px" data-a="chatLook" data-i="${i}">Verme así</button><button class="btn p" style="height:40px;font-size:13px" data-a="chatLike" data-i="${i}">${m.liked ? 'Te encantó' : 'Me encanta'}</button>${m.again || m.againItem ? `<button class="btn" style="height:40px;font-size:13px" data-a="chatAgain" data-i="${i}">Otra opción</button>` : ''}</div></div>` : ''}
    ${items.length ? `<div style="margin-top:10px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${items.map(it => `<button ${m.pickable ? `data-a="chatUse" data-id="${it.id}"` : `data-a="item" data-id="${it.id}"`} style="border:2px solid #111;border-radius:10px;background:#fff;padding:4px;text-align:center"><span class="checker" style="height:58px;display:flex;align-items:center;justify-content:center;border-radius:6px;overflow:hidden">${thumb(it, 58)}</span><span style="display:block;font-size:11px;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(itemName(it))}</span></button>`).join('')}</div>` : ''}
    ${(m.actions || []).map(([a, label]) => `<button class="btn y" style="height:40px;font-size:13px;margin-top:10px" data-a="${a}">${label}</button>`).join('')}
    ${m.quick ? `<div class="chips" style="margin-top:10px">${QUICK.slice(0, 4).map(([q, a]) => `<button class="chip" style="height:34px;font-size:12px" data-a="${a || 'quick'}" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
  </div></div>`;
}
function chatBody() {
  const msgs = S.chat.length ? S.chat : [{ from: 'pet', exp: 'saludo', text: `${todaySurprise() ? '¡Feliz día especial! ' : ''}¡Hola, ${S.settings.name}! Soy Petunia. Pregúntame qué ponerte, qué combina con alguna prenda o arma tu maleta conmigo.` }];
  return msgs.map(bubble).join('') + (S.typing ? `<div class="row" style="gap:8px">${petunia('pensando', 40)}<span class="muted" style="font-weight:700">Petunia está escribiendo…</span></div>` : '');
}
function vChat() {
  return `<div class="screen" style="padding-bottom:calc(env(safe-area-inset-bottom) + 200px)">
  <div class="row between"><div class="row" style="gap:10px">${petunia('saludo', 54)}<div><h1 style="margin:0;font-size:28px;font-weight:900;line-height:1">Petunia</h1><p class="muted" style="margin:3px 0 0;font-size:13px">Tu gatita estilista${iaOn() ? (S.iaFail ? ' · <b style="color:#B23">la IA no contestó, respondo yo</b>' : ' · <b style="color:#111">con IA</b>') : ''}</p></div></div>
  <div class="row" style="gap:8px"><button class="ibtn" data-a="voice" style="background:${S.settings.voice ? 'var(--yellow)' : '#fff'}" aria-label="${S.settings.voice ? 'Silenciar a Petunia' : 'Que Petunia hable'}">${ic('speaker', 20, 2)}</button><button class="ibtn" data-a="chatClear" aria-label="Borrar conversación">${ic('trash', 20, 2)}</button></div></div>
  <div id="chatlog" style="display:flex;flex-direction:column;gap:14px;margin-top:18px">${chatBody()}</div>
  </div>
  <div style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 88px);width:min(440px,calc(100% - 40px));z-index:19">
    <div class="scrollx" style="margin-bottom:8px">${QUICK.map(([q, a]) => `<button class="chip" style="height:34px;font-size:13px;flex-shrink:0" data-a="${a || 'quick'}" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form id="chatform" class="row" style="gap:10px" onsubmit="return false"><label class="sr" for="msg">Escríbele a Petunia</label><input id="msg" class="field" placeholder="Escríbele a Petunia…" autocomplete="off" style="box-shadow:4px 4px 0 #111"><button class="ibtn" data-a="chatSend" type="submit" style="width:52px;height:52px;background:var(--yellow);box-shadow:4px 4px 0 #111" aria-label="Enviar">${ic('next', 22, 2.6)}</button></form>
  </div>`;
}
function renderChat() {
  const log = document.getElementById('chatlog');
  if (!log || S.view !== 'chat') return;
  log.innerHTML = voz(chatBody());
  requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight));
}
function sheetPick() {
  return `<div class="sheet" data-a="closePick"><div class="in" data-stop="1"><div class="row between"><b style="font-size:20px">¿Con cuál prenda?</b><button class="ibtn" data-a="closePick" aria-label="Cerrar">${ic('x', 18, 2.6)}</button></div>
  <div style="margin-top:14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${S.items.map(it => `<button data-a="pickItem" data-id="${it.id}" style="border:2px solid #111;border-radius:10px;background:#fff;padding:4px"><span class="checker" style="height:70px;display:flex;align-items:center;justify-content:center;border-radius:6px;overflow:hidden">${thumb(it, 70)}</span><span style="display:block;font-size:11px;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(itemName(it))}</span></button>`).join('')}</div></div></div>`;
}
