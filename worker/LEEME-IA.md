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
5. Copia la dirección del worker (algo como `https://petunia-ia.TU-USUARIO.workers.dev`).

## 3. Conectarlo en la app

Pega la dirección en `IA_URL_DEFAULT`, en `js/base.js`. Si ya es la tuya, no hay nada que hacer.

## Si ya lo tenías: actualizar

1. En Cloudflare abre `petunia-ia` → **Edit code**, borra todo, pega el `petunia-ia.js` nuevo y toca **Deploy**. Tu `GEMINI_KEY` se queda igual.
2. Abre la app y mándale un mensaje a Petunia para confirmar que contesta.

## Notas

- El worker solo atiende a la app y permite unos 40 mensajes por hora por conexión. Si se pasa, Petunia usa sus respuestas programadas. Es un freno, no un candado: alguien con conocimientos puede brincárselo y gastar la cuota gratis del día, pero no ver tu clave.
- El worker prueba varios modelos de Gemini en orden; si quieres uno específico, agrega la variable `GEMINI_MODEL`.
- Lo de Maleta, Lo que no uso, Mis favoritas y Cuánta ropa tengo lo sigue contestando la parte programada, porque muestra tarjetas con sus prendas.

## Si no conecta

- Abre la dirección del Worker en el navegador: debe decir `{"ok":true,"petunia":"miau","clave":true}`. Si `clave` sale en `false`, falta el secreto `GEMINI_KEY`.
- La prueba de conexión solo funciona desde `https://tron2004.github.io/AppCloset/`, no desde la vista previa de Claude.
