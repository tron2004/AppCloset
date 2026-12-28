'use strict';
/* ====== Primer arranque y cambio de respuestas. Cada respuesta cambia algo: ver gusto(), band() y ensureWeek() ====== */
const ESTILOS = [['neutros', 'Tonos neutros'], ['color', 'Con color'], ['comodo', 'Cómodo'], ['arreglado', 'Arreglado']];
const PASOS = [
  ['closet', '¿Qué closet armamos?', 'Define tu avatar, tus categorías y quién te acompaña.'],
  ['datos', '¿Cómo te llamas?', ''],
  ['estilo', '¿Cómo te gusta vestir?', 'Elige hasta dos.', 2],
  ['ama', '¿Qué colores te gustan más?', 'Elige hasta tres. Saldrán más seguido.', 3],
  ['evita', '¿Cuáles no te pondrías?', 'Elige hasta tres. Casi no saldrán.', 3],
  ['semana', '¿A dónde vas entre semana?', 'Así planeo tu semana.'],
  ['termo', '¿Cómo sientes el clima?', 'Ajusto lo que te sugiero.']
];
const OPCIONES = { semana: [['trabajo', 'A la oficina'], ['escuela', 'A la escuela'], ['casa', 'Me quedo en casa'], ['varia', 'Varía']], termo: [[3, 'Siempre tengo frío'], [0, 'Normal'], [-3, 'Siempre tengo calor']] };
function abrirPerfil() { S.nuevo = { paso: 0, nombre: S.perfil ? S.settings.name : '', estilo: [], ama: [], evita: [], ...S.perfil }; go('perfil'); }
const listo = n => n.closet && (n.paso !== 1 || (n.nombre.trim() && n.edad >= 5 && n.edad <= 110));
function vPerfil() {
  const n = S.nuevo, [k, t, sub] = PASOS[n.paso], btn = (v, txt, on) => `<button class="btn ${on ? 'y' : ''}" data-a="pf" data-k="${k}" data-v="${v}" style="width:100%">${txt}</button>`;
  const cuerpo = k === 'closet' ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${[['mujer', 'De mujer', 'petunia/feliz.png', 'avatar/fer/base.png'], ['hombre', 'De hombre', 'mascotas/togo/feliz.png', 'avatar/hombre/base.png']].map(([v, txt, pet, av]) => `<button class="box" data-a="pf" data-k="closet" data-v="${v}" style="padding:10px;background:${n.closet === v ? 'var(--yellow)' : '#fff'}"><span style="display:flex;align-items:flex-end;justify-content:center;height:190px;overflow:hidden"><img src="${av}" alt="" style="height:210px;margin-right:-14px"><img src="${pet}" width="68" height="68" alt=""></span><b style="display:block;margin-top:8px;font-size:17px">${txt}</b></button>`).join('')}</div>`
    : k === 'datos' ? `<label class="label" for="pn">TU NOMBRE</label><input id="pn" class="field" data-in="pfNombre" value="${esc(n.nombre)}" autocomplete="given-name" maxlength="30"><label class="label" for="pe">TU EDAD</label><input id="pe" class="field" data-in="pfEdad" type="number" inputmode="numeric" min="5" max="110" value="${n.edad || ''}"><p class="muted" style="font-size:13px;line-height:1.4">Con 18 años o más puedes platicar con la IA. Antes de esa edad, tu asistente contesta sin ella.</p>`
    : k === 'estilo' ? `<div style="display:flex;flex-direction:column;gap:12px">${ESTILOS.map(([v, txt]) => btn(v, txt, n.estilo.includes(v))).join('')}</div>`
    : OPCIONES[k] ? `<div style="display:flex;flex-direction:column;gap:12px">${OPCIONES[k].map(([v, txt]) => btn(v, txt, n[k] === v)).join('')}</div>`
    : `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px 8px">${COLORS.filter(c => k === 'ama' || !n.ama.includes(c.name)).map(c => `<button data-a="pf" data-k="${k}" data-v="${c.name}" aria-pressed="${n[k].includes(c.name)}" style="border:none;background:none;padding:4px 0;font-size:12px;font-weight:700"><span class="dot ${n[k].includes(c.name) ? 'on' : ''}" style="display:block;width:44px;height:44px;margin:0 auto 6px;background:${c.hex}"></span>${c.name}</button>`).join('')}</div>`;
  const fin = n.paso === PASOS.length - 1;
  return `<div class="screen" style="padding-bottom:40px">
  <div class="row between">${n.paso || S.perfil ? `<button class="ibtn" data-a="pfAtras" aria-label="Regresar">${ic('back', 20, 2.4)}</button>` : '<span></span>'}<span style="font-weight:800;font-size:13px">${n.paso + 1} DE ${PASOS.length}</span></div>
  <div class="bar" style="margin-top:14px"><i style="width:${(n.paso + 1) / PASOS.length * 100}%"></i></div>
  ${!n.paso && !S.perfil && isIOS && !standalone ? `<div class="box" style="margin-top:16px;padding:12px;background:var(--yellow);font-size:14px;font-weight:600;line-height:1.4">Primero instálame: toca <b>Compartir</b>, luego <b>"Agregar a pantalla de inicio"</b>, y contesta esto desde el ícono. Lo que guardes aquí en Safari no pasa a la app instalada.</div>` : ''}
  <h1 class="big">${t}</h1><p class="muted" style="margin:8px 0 20px;line-height:1.4">${sub}</p>
  ${cuerpo}
  <button class="btn b" data-a="pfSigue" style="width:100%;margin-top:26px;height:58px;font-size:16px" ${listo(n) ? '' : 'disabled'}>${fin ? 'Listo, abrir mi closet' : 'Seguir'}</button>
  ${n.paso || S.perfil || !nubeLista() || N.ses ? '' : '<button class="btn" data-a="go" data-v="cuenta" style="width:100%;margin-top:12px">Ya tengo cuenta</button>'}
  ${n.paso || S.perfil ? '' : `<label class="btn" style="width:100%;margin-top:12px;position:relative">Ya tengo un respaldo<input type="file" accept="application/json,.json" data-in="import" style="position:absolute;inset:0;opacity:0"></label>`}
  ${fin ? `<p class="muted" style="font-size:12px;line-height:1.4;margin-top:16px">Todo se guarda en este celular${nubeLista() ? ' y, si entras con tu cuenta, también en la nube' : ''}. Al platicar con la IA se le mandan estas respuestas y la lista de tu ropa (sin fotos), y Google puede usar esos mensajes para mejorar sus productos.</p>` : ''}
  </div>`;
}
function eligePerfil(k, v) {
  const n = S.nuevo;
  if (Array.isArray(n[k])) { const i = n[k].indexOf(v); if (i >= 0) n[k].splice(i, 1); else if (n[k].length < PASOS[n.paso][3]) n[k].push(v); }
  else n[k] = k === 'termo' ? +v : v;
  if (k === 'ama') n.evita = n.evita.filter(c => !n.ama.includes(c));
}
/* se recarga porque categorías, avatar, mascota y textos se eligen al abrir */
function guardarPerfil() {
  const { paso, nombre, ...p } = S.nuevo;
  S.settings.name = nombre.trim(); LS.set('settings', S.settings); LS.set('perfil', p); LS.set('week', null); location.reload();
}
async function empezarDeCero() {
  if (N.ses) { await sincronizar(); if (Object.keys(N.pend).length && !await ask('No pude subir a la nube tus últimos cambios. Si sigues, se pierden.', 'Borrar de todos modos', 'nerviosa')) return; }
  await vaciaCelular(); location.reload();
}
