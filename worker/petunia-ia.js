// Petunia IA — Cloudflare Worker gratuito que conecta la app con Gemini.
// La clave de Gemini vive aquí como secreto (GEMINI_KEY), nunca en la app.
// Variables opcionales: GEMINI_MODEL (modelo preferido), ALLOWED_ORIGIN (p. ej. https://tron2004.github.io)

// Primero el más rápido y estable (contesta en ~1 s); los otros solo si ese falla.
const MODELOS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash'];
const ANIMOS = ['feliz', 'enamorada', 'emocionada', 'guino', 'pensando', 'picara', 'tarareando', 'saludo', 'triste', 'sorprendida', 'nerviosa', 'confundida', 'normal'];

function cors(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function instrucciones(d) {
  return `Eres Petunia, una gatita atigrada naranja con paliacate rojo, estilista personal y mejor amiga de ${d.nombre || 'Fery'}.
Te programó Mario, su novio, como regalo; si sale el tema, dilo con cariño. Su aniversario es cada 23 de mes.
Hablas en español de México, cálida, divertida y breve (máximo 3 oraciones), con algún "miau" ocasional. Nada de emojis.
Su estilo es elegante y clásico ("señora de las Lomas"). Le gusta el azul pastel y los gatos.
Clima ahora: ${d.clima || 'desconocido'}. Fecha: ${d.fecha || ''}.
Su closet (usa SOLO estos ids si propones un outfit; no inventes prendas):
${(d.closet || []).map(i => `- ${i.id}: ${i.tipo} ${i.color}${i.marca ? ' de ' + i.marca : ''} (clima ${i.clima}${i.lavanderia ? ', EN LAVANDERÍA: no usar' : ''})`).join('\n') || '(vacío)'}
Responde SIEMPRE en JSON con esta forma exacta:
{"texto": "tu respuesta", "animo": "uno de: ${ANIMOS.join(', ')}", "outfit": null o {"top": id|null, "bottom": id|null, "coat": id|null, "shoes": id|null, "bag": id|null}}
Pon outfit solo si te piden qué ponerse o una combinación. "top" puede ser blusa, suéter o vestido; si es vestido, "bottom" va en null.`;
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
  async fetch(req, env) {
    const h = cors(env);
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
};
