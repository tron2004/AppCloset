# Petunia con IA (gratis)

Petunia ya contesta sola sin internet. Esto le agrega IA de verdad (Gemini) para que platique de cualquier cosa. Si la IA falla, no hay internet o se acaba el límite del día, la app regresa sola a las respuestas programadas.

**Costo: $0.** Usa el nivel gratuito de Gemini y el plan gratuito de Cloudflare Workers (no piden tarjeta).
**Privacidad:** solo se manda texto (tipo, color, marca y clima de cada prenda, y lo que escribe en el chat). Nunca fotos. En el nivel gratuito, Google puede usar ese texto para mejorar sus productos.

## 1. Clave de Gemini (5 min)

1. Entra a https://aistudio.google.com con tu cuenta de Google.
2. Toca **Get API key → Create API key**. Copia la clave.

## 2. Worker en Cloudflare (10 min, sin instalar nada)

1. Crea una cuenta gratis en https://dash.cloudflare.com.
2. Ve a **Workers & Pages → Create → Create Worker** (plantilla "Hello World"), ponle de nombre `petunia-ia` y toca **Deploy**.
3. Toca **Edit code**, borra todo, pega el contenido de `petunia-ia.js` y toca **Deploy**.
4. Ve a **Settings → Variables and Secrets**:
   - Agrega un **Secret** llamado `GEMINI_KEY` con tu clave de Gemini.
   - Agrega una variable `ALLOWED_ORIGIN` con `https://tron2004.github.io`.
5. Copia la dirección del worker (algo como `https://petunia-ia.TU-USUARIO.workers.dev`).

## 3. Conectarlo en la app

En Fery's: **Ajustes → Petunia con IA**, pega la dirección y toca **Probar**. Si sale "¡Conectada!", listo.

## Notas

- El worker prueba varios modelos de Gemini en orden; si quieres uno específico, agrega la variable `GEMINI_MODEL`.
- Lo de Maleta, Lo que no uso, Mis favoritas y Cuánta ropa tengo lo sigue contestando la parte programada, porque muestra tarjetas con sus prendas.

## Si no conecta

- Abre la dirección del Worker en el navegador: debe decir `{"ok":true,"petunia":"miau","clave":true}`. Si `clave` sale en `false`, falta el secreto `GEMINI_KEY`.
- Agrega `?probar=1` al final de la dirección para ver qué modelo de Gemini contesta y cuánto tarda.
- La prueba de conexión solo funciona desde `https://tron2004.github.io/AppCloset/`, no desde la vista previa de Claude.
