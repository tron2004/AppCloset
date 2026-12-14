// Petunia IA — Cloudflare Worker gratuito que conecta la app con Gemini.
// La clave de Gemini vive aquí como secreto (GEMINI_KEY), nunca en la app.
// Variables opcionales: GEMINI_MODEL (modelo preferido), ALLOWED_ORIGIN (p. ej. https://tron2004.github.io)

const MODELOS = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-2.5-flash'];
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

export default {
  async fetch(req, env) {
    const h = cors(env);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (req.method !== 'POST') return new Response(JSON.stringify({ ok: true, petunia: 'miau' }), { headers: h });
    let d;
    try { d = await req.json(); } catch { return new Response(JSON.stringify({ error: 'json' }), { status: 400, headers: h }); }
    if (!env.GEMINI_KEY) return new Response(JSON.stringify({ error: 'falta GEMINI_KEY' }), { status: 500, headers: h });
    const contents = [...(d.historial || []).slice(-8).map(m => ({ role: m.de === 'yo' ? 'user' : 'model', parts: [{ text: String(m.texto).slice(0, 600) }] })),
      { role: 'user', parts: [{ text: String(d.mensaje || '').slice(0, 800) }] }];
    const body = JSON.stringify({ systemInstruction: { parts: [{ text: instrucciones(d) }] }, contents, generationConfig: { temperature: 0.9, maxOutputTokens: 500, responseMimeType: 'application/json' } });
    const modelos = [env.GEMINI_MODEL, ...MODELOS].filter((m, i, a) => m && a.indexOf(m) === i);
    let ultimo = '';
    for (const m of modelos) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body });
      if (!r.ok) { ultimo = `${m}: ${r.status}`; continue; }
      const j = await r.json();
      const txt = (((j.candidates || [])[0] || {}).content || {}).parts?.map(p => p.text || '').join('') || '';
      try {
        const o = JSON.parse(txt.replace(/^```json\s*|```$/g, ''));
        if (!ANIMOS.includes(o.animo)) o.animo = 'feliz';
        return new Response(JSON.stringify({ texto: String(o.texto || '').slice(0, 700), animo: o.animo, outfit: o.outfit || null, modelo: m }), { headers: h });
      } catch { return new Response(JSON.stringify({ texto: txt.slice(0, 700), animo: 'feliz', outfit: null, modelo: m }), { headers: h }); }
    }
    return new Response(JSON.stringify({ error: 'sin modelo disponible', detalle: ultimo }), { status: 502, headers: h });
  }
};
