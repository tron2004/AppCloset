'use strict';
/* ====== Sorpresas de Mario ====== */
const SORP_DEFAULT = {"inicio": "2025-08-23", "firma": "Mario", "mensajes23": ["Otro mes contigo y sigo sintiendo lo mismo que el primer día: que tengo una suerte enorme.", "Hoy es 23 y quería que lo primero que vieras fuera esto: te quiero muchísimo.", "Un mes más de risas, de planes y de ti. Gracias por elegirme todos los días.", "No importa qué te pongas hoy: ya eres lo más bonito de mi día.", "Cada 23 me acuerdo de que lo mejor que me ha pasado tiene tu nombre.", "Feliz mesiversario. Quiero muchos 23 más contigo, y todos los días que hay en medio también.", "Si pudiera escoger otra vez, te escogería a ti. Una y otra vez.", "Gracias por hacer que lo cotidiano se sienta especial. Te quiero, mi vida.", "Hoy Petunia te trae flores de mi parte. Las de verdad te las debo… o a lo mejor ya vienen en camino.", "Contigo aprendí que el amor también son detalles. Este es uno más para ti.", "Eres mi lugar favorito. Feliz 23, preciosa.", "Otro mes juntos y sigo enamorándome de tu forma de ver la vida."], "fechas": {"02-14": {"titulo": "Feliz San Valentín", "mensaje": "Hoy y todos los días, mi persona favorita eres tú. Te quiero mucho."}, "12-25": {"titulo": "Feliz Navidad", "mensaje": "Mi mejor regalo de este año eres tú. Feliz Navidad, mi amor."}}};
S.sorp = SORP_DEFAULT;
const FORCE_SORP = new URLSearchParams(location.search).has('sorpresa');
function monthsTogether(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(S.sorp.inicio || ''); if (!m) return 0;
  return (d.getFullYear() - +m[1]) * 12 + (d.getMonth() + 1 - +m[2]);
}
function todaySurprise() {
  if (!REGALO) return null;
  const d = new Date(), key = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const f = (S.sorp.fechas || {})[key];
  if (f && f.mensaje) return { titulo: f.titulo || 'Hoy es un día especial', mensaje: f.mensaje };
  if (d.getDate() === 23 || FORCE_SORP) {
    const msgs = S.sorp.mensajes23 && S.sorp.mensajes23.length ? S.sorp.mensajes23 : SORP_DEFAULT.mensajes23, n = monthsTogether(d);
    const titulo = n > 0 ? (n % 12 === 0 ? `¡Hoy cumplimos ${n / 12} ${n / 12 === 1 ? 'año' : 'años'}!` : `Hoy cumplimos ${n} ${n === 1 ? 'mes' : 'meses'}`) : 'Feliz 23, mi amor';
    return { titulo, mensaje: msgs[(d.getFullYear() * 12 + d.getMonth()) % msgs.length] };
  }
  return null;
}
function surpriseOverlay(sp) {
  const cols = ['#FF8FB1', '#FFFFFF', '#C79BF2', '#FFB3C8', '#B8A6F2'];
  const petals = Array.from({ length: 16 }, (_, i) => `<i class="petal" style="left:${(i * 6.3 + (i % 3) * 4) % 100}%;background:${cols[i % 5]};animation-duration:${6 + (i % 5)}s;animation-delay:-${(i * 0.9) % 7}s"></i>`).join('');
  return `<div class="surp" role="dialog" aria-label="Mensaje especial">${petals}
  <div class="box" style="position:relative;max-width:400px;width:100%;padding:22px 20px;text-align:center;background:#fff;animation:pop .5s ease-out">
    <img src="${petSrc('aniversario')}" width="170" height="170" alt="Petunia con flores" style="display:block;margin:-90px auto 0">
    <p style="margin:6px 0 0;font-size:12px;font-weight:800;letter-spacing:1px;color:#B0305A">PETUNIA TE TRAE UN MENSAJE</p>
    <h1 style="margin:8px 0 0;font-size:32px;line-height:1.05;font-weight:900;letter-spacing:-.5px">${esc(sp.titulo)}</h1>
    <p style="margin:14px 0 0;font-size:18px;line-height:1.45;font-weight:600">${esc(sp.mensaje)}</p>
    <p style="margin:14px 0 0;font-size:15px;font-weight:800;color:#B0305A">Con amor, ${esc(S.sorp.firma || 'Mario')}</p>
    <button class="btn p" data-a="surpClose" style="width:100%;margin-top:18px">${ic('looks', 20, 2, '#111', '#fff')}Yo también te quiero</button>
  </div></div>`;
}
const seenKey = () => 'sorp-' + todayStr();
function maybeSurprise() { const sp = todaySurprise(); if (sp && (FORCE_SORP || !LS.get(seenKey(), false)) && !S.surp) { S.surp = sp; render(); } }
fetch('sorpresas.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j) S.sorp = { ...SORP_DEFAULT, ...j }; }).catch(() => {}).finally(() => maybeSurprise());

const VIEWS = { stats: () => vStats(), compra: () => vCompra(), inspo: () => vInspo(), logros: () => vLogros(), inicio: vInicio, closet: vCloset, cat: vCat, armar: vArmar, looks: vLooks, ajustes: vAjustes, add: vAdd, chat: vChat, perfil: () => vPerfil(), saber: () => vSaber(), cuenta: () => vCuenta() };
function render() {
  const y = S.keepScroll ? window.scrollY : 0;
  /* las filas que se deslizan de lado (chips) conservan su posición si seguimos en la misma vista */
  const sx = S.keepScroll && render.view === S.view ? [...app.querySelectorAll('.scrollx')].map(e => e.scrollLeft) : [];
  render.view = S.view;
  app.innerHTML = voz(VIEWS[S.view]() + (S.view === 'add' || S.view === 'perfil' || S.view === 'cuenta' ? '' : nav()) + (S.sheet ? sheetItem(byId(S.sheet)) : '') + (S.pick ? sheetPick() : '') + (S.surp ? surpriseOverlay(S.surp) : '') + (S.day ? sheetDay(S.day) : '') + (S.selfie ? sheetSelfie(S.selfie) : '') + (S.shareImg ? sheetShare() : '') + (S.preg ? sheetPreg() : '') + (S.celebrate ? sheetCelebrate(S.celebrate) : ''));
  if (sx.length) app.querySelectorAll('.scrollx').forEach((e, i) => { if (sx[i]) e.scrollLeft = sx[i]; });
  window.scrollTo(0, S.view === 'chat' ? document.body.scrollHeight : y); S.keepScroll = false;
}
function go(v) { S.view = v; S.sheet = null; render(); }
