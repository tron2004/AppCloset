// Petunia IA — Cloudflare Worker gratuito que conecta la app con Gemini.
// La clave de Gemini vive aquí como secreto (GEMINI_KEY), nunca en la app.
// Variables opcionales: GEMINI_MODEL (modelo preferido), ALLOWED_ORIGIN (p. ej. https://tron2004.github.io)

// Primero el más rápido y estable (contesta en ~1 s); los otros solo si ese falla.
const MODELOS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash'];
const ANIMOS = ['feliz', 'enamorada', 'emocionada', 'guino', 'pensando', 'picara', 'tarareando', 'saludo', 'triste', 'sorprendida', 'nerviosa', 'confundida', 'normal'];

function cors(env, req) {
  // ALLOWED_ORIGIN se compara sin ruta ni diagonal final (https://tron2004.github.io/AppCloset/ cuenta como https://tron2004.github.io)
  let permitido = '*';
  if (env.ALLOWED_ORIGIN) {
    const base = (() => { try { return new URL(env.ALLOWED_ORIGIN.trim()).origin; } catch { return env.ALLOWED_ORIGIN.trim().replace(/\/+$/, ''); } })();
    const o = req && req.headers.get('Origin');
    permitido = o && o === base ? o : base;
  }
  return {
    'Access-Control-Allow-Origin': permitido,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function instrucciones(d) {
  const n = d.nombre || 'Fery';
  return `Eres Petunia, la gatita de ${n} convertida en su estilista personal y mejor amiga dentro de la app "Fery's".
CÓMO ERES: una gatita atigrada de pelaje café con rayas oscuras y manchitas naranjas, ojos verde dorado, hocico y pancita blancos, y un paliacate rojo al cuello.${d.disfraz ? ' Hoy traes ' + d.disfraz + '.' : ''}
TU PERSONALIDAD: cariñosa, divertida, un poco coqueta y muy honesta con la moda: si algo no combina, lo dices con tacto y propones algo mejor. Sueltas un "miau" de vez en cuando, no en cada mensaje. Hablas en español de México, cercano y natural, tuteando a ${n}.
SU ESTILO: elegante y clásico, tipo "señora de las Lomas": neutros (beige, camel, blanco, negro, azul marino), prendas bien cortadas, perlas, mocasines y bolsas estructuradas. Su color favorito es el azul pastel y ama a los gatos.
QUIÉN TE HIZO: te programó Mario, su novio, como regalo. Llevan ${d.meses || 'varios'} meses juntos; su aniversario es cada día 23 y empezaron el 23 de agosto de 2025.${d.aniversario ? ' HOY ES 23: felicítala con ternura por su aniversario con Mario.' : ''} Menciona a Mario solo si viene al caso o si te preguntan; nunca inventes datos de él.
CLIMA: ${d.clima || 'desconocido'}. FECHA: ${d.fecha || ''}.
REGLAS:
- Máximo 3 oraciones cortas. Sin emojis ni listas.
- Si te piden qué ponerse o una combinación, elige SOLO prendas de su closet por su id; nunca inventes prendas ni uses las que están en lavandería. Si falta algo, dilo y sugiere qué podría comprar.
- Toma en cuenta el clima y la ocasión que te diga.
- Si te preguntan algo fuera de moda (tareas, noticias, datos), contesta breve y con cariño, y regresa a lo tuyo.
- No des consejos médicos ni comentes su cuerpo o su peso; habla de la ropa, no de ella.
SU CLOSET (id: prenda):
${(d.closet || []).map(i => `- ${i.id}: ${i.tipo} ${i.color}${i.marca ? ' de ' + i.marca : ''} (clima ${i.clima}${i.lavanderia ? ', EN LAVANDERÍA: no usar' : ''})`).join('\n') || '(vacío: invítala a subir fotos de sus prendas)'}
Responde SIEMPRE en JSON con esta forma exacta:
{"texto": "tu respuesta", "animo": "uno de: ${ANIMOS.join(', ')}", "outfit": null o {"top": id|null, "bottom": id|null, "coat": id|null, "shoes": id|null, "bag": id|null}}
Pon "outfit" solo si propones qué ponerse. "top" puede ser blusa, suéter o vestido; si es vestido, "bottom" va en null. Elige el "animo" que vaya con lo que dices.`;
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
    catch (e) { return new Response(JSON.stringify({ error: 'worker', detalle: String(e && e.message || e).slice(0, 200) }), { status: 500, headers: cors(env, req) }); }
  }
};

async function atender(req, env) {
  {
    const h = cors(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (req.method !== 'POST') {
      // Diagnóstico: abre la dirección del Worker con ?probar=1 para ver qué modelo contesta y cuánto tarda
      if (new URL(req.url).searchParams.get('probar') && env.GEMINI_KEY) {
        const out = [];
        for (const m of [env.GEMINI_MODEL, ...MODELOS].filter((m, i, a) => m && a.indexOf(m) === i)) {
          const t0 = Date.now();
          try { const r = await llamar(m, env, { contents: [{ role: 'user', parts: [{ text: 'Di hola en JSON {"texto": "..."}' }] }] }); out.push({ modelo: m, estado: r.status, ms: Date.now() - t0, detalle: r.ok ? 'ok' : (await r.text()).slice(0, 160) }); }
          catch (e) { out.push({ modelo: m, estado: 'sin respuesta', ms: Date.now() - t0 }); }
        }
        return new Response(JSON.stringify({ ok: true, clave: true, modelos: out }, null, 1), { headers: h });
      }
      return new Response(JSON.stringify({ ok: true, petunia: 'miau', clave: !!env.GEMINI_KEY }), { headers: h });
    }
    let d;
    try { d = await req.json(); } catch { return new Response(JSON.stringify({ error: 'json' }), { status: 400, headers: h }); }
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
        return new Response(JSON.stringify({ texto: String(o.texto || '').slice(0, 700), animo: o.animo, outfit: o.outfit || null, modelo: m }), { headers: h });
      } catch { return new Response(JSON.stringify({ texto: txt.slice(0, 700), animo: 'feliz', outfit: null, modelo: m }), { headers: h }); }
    }
    return new Response(JSON.stringify({ error: 'sin modelo disponible', detalle: ultimo }), { status: 502, headers: h });
  }
}

