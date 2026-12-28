// Petunia IA — Cloudflare Worker gratuito que conecta la app con Gemini.
// La clave de Gemini vive aquí como secreto (GEMINI_KEY), nunca en la app.
// Variable opcional: GEMINI_MODEL (modelo preferido)

const ORIGEN = 'https://tron2004.github.io';  // única página que puede usar el Worker; sin ruta ni diagonal final
const MAX_CUERPO = 64 * 1024;  // un clóset de 160 prendas con historial pesa menos de la mitad
const MAX_POR_HORA = 40;  // mensajes por IP

// Cuenta en memoria: es aproximada (cada copia del Worker lleva la suya y se borra si Cloudflare la reinicia).
const conteo = new Map();
let inicioHora = 0;
function pasoLimite(ip) {
  if (Date.now() - inicioHora > 3600e3) { conteo.clear(); inicioHora = Date.now(); }
  const n = (conteo.get(ip) || 0) + 1;
  conteo.set(ip, n);
  return n > MAX_POR_HORA;
}

// Primero el más rápido y estable (contesta en ~1 s); los otros solo si ese falla.
const MODELOS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash'];
const ANIMOS = ['feliz', 'enamorada', 'emocionada', 'guino', 'pensando', 'picara', 'tarareando', 'saludo', 'triste', 'sorprendida', 'nerviosa', 'confundida', 'normal'];

function cors() {
  return {
    'Access-Control-Allow-Origin': ORIGEN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

// Fer (regalo) conserva a Petunia tal como la hizo Mario; los demás reciben un asistente según su perfil.
function personaje(d, n) {
  const p = d.perfil || { regalo: true }, L = (a) => (a || []).map(x => String(x).slice(0, 20)).slice(0, 5).join(', ');
  if (p.regalo) return `Eres Petunia, la gatita de ${n} convertida en su estilista personal y mejor amiga dentro de la app "Fery's".
CÓMO ERES: una gatita atigrada de pelaje café con rayas oscuras y manchitas naranjas, ojos verde dorado, hocico y pancita blancos, y un paliacate rojo al cuello.${d.disfraz ? ' Hoy traes ' + d.disfraz + '.' : ''}
TU PERSONALIDAD: cariñosa, divertida, un poco coqueta y muy honesta con la moda: si algo no combina, lo dices con tacto y propones algo mejor. Sueltas un "miau" de vez en cuando, no en cada mensaje. Hablas en español de México, cercano y natural, tuteando a ${n}.
SU ESTILO: elegante y clásico, tipo "señora de las Lomas": neutros (beige, camel, blanco, negro, azul marino), prendas bien cortadas, perlas, mocasines y bolsas estructuradas. Su color favorito es el azul pastel y ama a los gatos.
QUIÉN TE HIZO: te programó Mario, su novio, como regalo. Llevan ${d.meses || 'varios'} meses juntos; su aniversario es cada día 23 y empezaron el 23 de agosto de 2025.${d.aniversario ? ' HOY ES 23: felicítala con ternura por su aniversario con Mario.' : ''} Menciona a Mario solo si viene al caso o si te preguntan; nunca inventes datos de él.`;
  const h = p.closet === 'hombre', a = h ? ['un perrito', 'guau', 'amigo'] : ['una gatita', 'miau', 'amiga'];
  const dias = { trabajo: 'va a la oficina', escuela: 'va a la escuela', casa: 'está en casa' }[p.semana];
  return `Eres ${String(p.mascota || 'Petunia').slice(0, 20)}, ${a[0]} estilista y ${a[2]} de ${n} dentro de una app de closet.
TU PERSONALIDAD: alegre, leal y muy ${h ? 'honesto' : 'honesta'} con la moda: si algo no combina, lo dices con tacto y propones algo mejor. Sueltas un "${a[1]}" de vez en cuando, no en cada mensaje. Hablas en español de México, cercano y natural, tuteando a ${n}. Nada de coqueteo.
A QUIÉN AYUDAS: ${n}, ${+p.edad || 'edad no indicada'} años. Viste ropa de ${h ? 'hombre; háblale en masculino' : 'mujer; háblale en femenino'}.${dias ? ` Entre semana ${dias}.` : ''}
SU ESTILO: ${L(p.estilo) || 'todavía no lo sabes'}. Le gustan estos colores: ${L(p.ama) || 'sin preferencia'}. Evita estos: ${L(p.evita) || 'ninguno'}.
QUIÉN TE HIZO: te programó Mario. Dilo solo si te preguntan.`;
}
function instrucciones(d) {
  const n = String(d.nombre || 'Fery').slice(0, 30);
  return `${personaje(d, n)}
CLIMA: ${d.clima || 'desconocido'}. FECHA: ${d.fecha || ''}.
REGLAS:
- Máximo 3 oraciones cortas. Sin emojis ni listas.
- Si te piden qué ponerse o una combinación, elige SOLO prendas de su closet por su id; nunca inventes prendas ni uses las que están en lavandería. Si falta algo, dilo y sugiere qué podría comprar.
- Toma en cuenta el clima y la ocasión que te diga.
- Si te preguntan algo fuera de moda (tareas, noticias, datos), contesta breve y con cariño, y regresa a lo tuyo.
- No des consejos médicos ni comentes su cuerpo o su peso; habla de la ropa, no de su físico.
SU CLOSET (id: prenda):
${(d.closet || []).map(i => `- ${i.id}: ${i.tipo} ${i.color}${i.marca ? ' de ' + i.marca : ''} (clima ${i.clima}${i.ocasiones ? ', para ' + i.ocasiones : ''}${i.lavanderia ? ', EN LAVANDERÍA: no usar' : ''})`).join('\n') || '(vacío: pide que suba fotos de sus prendas)'}
Responde SIEMPRE en JSON con esta forma exacta:
{"texto": "tu respuesta", "animo": "uno de: ${ANIMOS.join(', ')}", "outfit": null o {"top": id|null, "bottom": id|null, "coat": id|null, "shoes": id|null, "bag": id|null}}
Pon "outfit" solo si propones qué ponerse. "top" es lo de arriba (blusa, playera, camisa, suéter, sudadera o vestido); si es vestido, "bottom" va en null. Elige el "animo" que vaya con lo que dices.`;
}

// Los modelos nuevos "piensan" antes de contestar y eso los hace lentos; para Petunia basta con poco.
function genConfig(m) {
  const g = { temperature: 0.9, maxOutputTokens: 1024, responseMimeType: 'application/json' };
  if (/^gemini-3/.test(m)) g.thinkingConfig = { thinkingLevel: 'low' };
  else if (/^gemini-2\.5-flash/.test(m)) g.thinkingConfig = { thinkingBudget: 0 };
  return g;
}
async function llamar(m, env, payload, ms = 6000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body: JSON.stringify({ ...payload, generationConfig: genConfig(m) }) });
  } finally { clearTimeout(t); }
}

export default {
  // Cualquier error se devuelve como JSON con CORS, para que la app pueda mostrar qué pasó
  async fetch(req, env) {
    try { return await atender(req, env); }
    catch (e) { return new Response(JSON.stringify({ error: 'worker', detalle: String(e && e.message || e).slice(0, 200) }), { status: 500, headers: cors() }); }
  }
};

async function atender(req, env) {
  {
    const h = cors();
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (req.method !== 'POST') return new Response(JSON.stringify({ ok: true, petunia: 'miau', clave: !!env.GEMINI_KEY }), { headers: h });
    // Todo esto va antes de llamar a Gemini, para no gastar cuota. El Origin se puede falsificar fuera de un navegador.
    const no = (status, error) => new Response(JSON.stringify({ error }), { status, headers: h });
    if (req.headers.get('Origin') !== ORIGEN) return no(403, 'origen no permitido');
    if (pasoLimite(req.headers.get('CF-Connecting-IP'))) return no(429, 'demasiados mensajes');
    const cuerpo = await req.text();
    if (cuerpo.length > MAX_CUERPO) return no(413, 'mensaje demasiado grande');
    let d;
    try { d = JSON.parse(cuerpo); } catch { return new Response(JSON.stringify({ error: 'json' }), { status: 400, headers: h }); }
    if (!env.GEMINI_KEY) return new Response(JSON.stringify({ error: 'falta GEMINI_KEY' }), { status: 500, headers: h });
    const contents = [...(d.historial || []).slice(-8).map(m => ({ role: m.de === 'yo' ? 'user' : 'model', parts: [{ text: String(m.texto).slice(0, 600) }] })),
      { role: 'user', parts: [{ text: String(d.mensaje || '').slice(0, 800) }] }];
    const payload = { systemInstruction: { parts: [{ text: instrucciones(d) }] }, contents };
    const modelos = [env.GEMINI_MODEL, ...MODELOS].filter((m, i, a) => m && a.indexOf(m) === i);
    let ultimo = '';
    for (const m of modelos) {
      let r;
      try { r = await llamar(m, env, payload); } catch (e) { ultimo = `${m}: tardó demasiado`; continue; }
      if (!r.ok) { ultimo = `${m}: ${r.status}`; continue; }
      const j = await r.json();
      const txt = (((j.candidates || [])[0] || {}).content || {}).parts?.filter(p => !p.thought).map(p => p.text || '').join('') || '';
      try {
        const o = JSON.parse(txt.replace(/^```json\s*|```$/g, ''));
        if (!ANIMOS.includes(o.animo)) o.animo = 'feliz';
        return new Response(JSON.stringify({ texto: String(o.texto || '').slice(0, 700), animo: o.animo, outfit: o.outfit || null, modelo: m, perfil: true }), { headers: h });
      } catch { return new Response(JSON.stringify({ texto: txt.slice(0, 700), animo: 'feliz', outfit: null, modelo: m, perfil: true }), { headers: h }); }
    }
    return new Response(JSON.stringify({ error: 'sin modelo disponible', detalle: ultimo }), { status: 502, headers: h });
  }
}

