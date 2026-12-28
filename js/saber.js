'use strict';
/* ====== "Lo que sé de ti": lo que la persona contó y lo que se aprendió, para verlo, corregirlo o borrarlo ====== */
const quita = (a, v, k, t) => `<button class="chip" data-a="saberQuita" data-t="${a}" data-v="${esc(v)}" ${k ? `data-k="${k}"` : ''} aria-label="Quitar ${esc(t)}">${esc(t)} ${ic('x', 12, 3)}</button>`;
function vSaber() {
  const p = S.perfil || {}, { colors, pairs, occ, menos } = S.prefs, caja = (t, h) => `<div class="box" style="padding:14px;margin-top:12px"><b>${t}</b><div class="chips" style="margin-top:10px">${h}</div></div>`;
  const texto = (k, v) => (OPCIONES[k].find(o => o[0] === v) || [])[1], par = c => c.split('|').map(x => x.toLowerCase()).join(' con ');
  const cols = Object.entries(colors).filter(([c, v]) => Math.abs(v) >= 0.5 && c.split('|').every(x => COLOR[x])).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const chips = f => cols.filter(([, v]) => f(v)).slice(0, 12).map(([c]) => quita('colors', c, '', par(c))).join('');
  const comb = Object.entries(pairs).filter(([k, v]) => Math.abs(v) >= 1 && k.split('|').every(byId)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 8);
  const mal = Object.keys(occ).filter(k => byId(k.split('|')[0])), inc = Object.keys(menos).filter(byId);
  const conto = [
    p.estilo?.length && caja('Te gusta vestir', p.estilo.map(v => quita('estilo', v, '', (ESTILOS.find(e => e[0] === v) || [])[1] || v)).join('')),
    p.ama?.length && caja('Colores que te gustan', p.ama.map(v => quita('ama', v, '', v)).join('')),
    p.evita?.length && caja('Colores que evitas', p.evita.map(v => quita('evita', v, '', v)).join('')),
    (p.semana || p.termo) && caja('Tu rutina y el clima', (p.semana ? quita('semana', p.semana, '', texto('semana', p.semana)) : '') + (p.termo ? quita('termo', p.termo, '', texto('termo', p.termo)) : ''))
  ].filter(Boolean).join('');
  const aprendi = [
    chips(v => v > 0) && caja('Combinaciones de color que te gustan', chips(v => v > 0)), chips(v => v < 0) && caja('Las que no te convencen', chips(v => v < 0)),
    comb.length && `<div class="box" style="padding:14px;margin-top:12px"><b>Prendas juntas</b>${comb.map(([k, v]) => { const [a, b] = k.split('|').map(byId); return `<div class="row" style="gap:10px;margin-top:10px"><span class="row" style="gap:4px;width:84px;justify-content:center">${thumb(a)}${thumb(b)}</span><span style="flex:1;min-width:0;font-size:14px;line-height:1.35">${v > 0 ? 'Sí' : 'No'}: ${esc(itemName(a).toLowerCase())} con ${esc(itemName(b).toLowerCase())}</span><button class="ibtn" data-a="saberQuita" data-t="pairs" data-v="${k}" aria-label="Olvidar esta combinación" style="width:40px;height:40px">${ic('x', 14, 2.6)}</button></div>`; }).join('')}</div>`,
    mal.length && caja('No van con la ocasión', mal.map(k => { const [i, o] = k.split('|'); return quita('occ', k, '', `${itemName(byId(i)).toLowerCase()} en ${(OCCS.find(x => x[0] === o) || [, o])[1].toLowerCase()}`); }).join('')),
    inc.length && caja('Te sientes incómodo con'.replace('incómodo', g('incómoda', 'incómodo')), inc.map(i => quita('menos', i, '', itemName(byId(i)).toLowerCase())).join(''))
  ].filter(Boolean).join('');
  return `<div class="screen"><div class="row"><button class="ibtn" data-a="go" data-v="ajustes" aria-label="Regresar">${ic('back', 20, 2.4)}</button><h1 style="margin:0;font-size:28px;font-weight:900">Lo que sé de ti</h1></div>
  <p class="muted" style="margin:14px 0 0;line-height:1.45">Con esto elijo tus outfits. Toca lo que ya no sea cierto y lo olvido.</p>
  <span class="label">ME LO CONTASTE</span>${conto || '<p class="muted" style="margin:0">Todavía no me has contado tus gustos.</p>'}
  <button class="btn b" data-a="perfil" style="width:100%;margin-top:14px">${conto ? 'Cambiar mis respuestas' : 'Contarte mis gustos'}</button>
  <span class="label">LO APRENDÍ</span>${aprendi || '<p class="muted" style="margin:0;line-height:1.45">Aún nada. Aprendo cuando tocas "Me encanta", "No me convence" o "Me lo pongo".</p>'}
  ${aprendi ? '<button class="btn" data-a="saberNada" style="width:100%;margin-top:18px;color:#B00020">Olvidar todo lo aprendido</button>' : ''}</div>`;
}
function saberQuita(t, v) {
  const p = S.perfil;
  if (['colors', 'pairs', 'occ', 'menos'].includes(t)) { delete S.prefs[t][v]; LS.set('prefs', S.prefs); }
  else { if (Array.isArray(p[t])) p[t] = p[t].filter(x => x !== v); else delete p[t]; LS.set('perfil', p); }
}
/* ====== Una pregunta corta después de "No me convence": máximo una al día y dos por semana ====== */
function quiza(look, occ) {
  const h = LS.get('preguntas', []).filter(d => Date.now() - new Date(d + 'T12:00') < 7 * 864e5);
  if (h.includes(todayStr()) || h.length >= 2) return;
  LS.set('preguntas', [...h, todayStr()]); S.preg = { look: { ...look }, occ };
}
function sheetPreg() {
  const { look, occ, prenda } = S.preg, l = Object.values(resolve(look)).filter(Boolean), b = (v, t) => `<button class="btn" data-a="pregSi" data-v="${v}" style="width:100%;margin-top:10px">${t}</button>`;
  return `<div class="sheet" data-a="pregNo"><div class="in" data-stop><div class="row" style="gap:12px">${petunia('pensando', 64)}<b style="font-size:18px;line-height:1.3">${prenda ? '¿Cuál prenda?' : '¿Qué no te convenció?'}</b></div>
  ${prenda ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:16px">${l.map(i => `<button class="box" data-a="pregSi" data-v="${i.id}" style="padding:8px;min-height:104px;font-size:12px;font-weight:700"><span style="display:flex;height:60px;align-items:center;justify-content:center">${thumb(i, 60)}</span>${esc(itemName(i))}</button>`).join('')}</div>`
    : b('color', 'Los colores') + b('occ', `No va para ${(OCCS.find(o => o[0] === occ) || [, occ])[1].toLowerCase()}`) + b('prenda', 'Una prenda me incomoda')}
  <button class="btn" data-a="pregNo" style="width:100%;margin-top:18px;background:transparent;border-color:transparent;box-shadow:none">Ninguna, solo quería otra idea</button></div></div>`;
}
function pregSi(v) {
  const { look, occ, prenda } = S.preg, l = resolve(look), P = S.prefs;
  if (v === 'prenda') { S.preg.prenda = true; return; }
  if (prenda) P.menos[v] = 1;
  else if (v === 'occ') [l.top, l.bottom].filter(Boolean).forEach(i => { P.occ[i.id + '|' + occ] = 1; });
  else { const a = Object.values(l).filter(Boolean); a.forEach((x, i) => a.slice(i + 1).forEach(y => { const c = pairKey(x.color, y.color); P.colors[c] = Math.max(-3, (P.colors[c] || 0) - 1.5); })); }
  LS.set('prefs', P); S.preg = null; S.look = suggest(S.occ); toast('Gracias, lo tomo en cuenta');
}
