# Fery's — closet con Petunia

App web instalable para iPhone. Todo se guarda en el celular de Fery (IndexedDB); no hay servidor ni cuentas.

## Archivos

- `index.html` — toda la app (pantallas, estilos y lógica)
- `manifest.webmanifest` — nombre e ícono al instalarla
- `sw.js` — permite abrirla sin internet
- `icons/` — ícono de la app
- `petunia/` — las 16 expresiones de Petunia
- `avatar/` — el sprite de Fery (`base.png`) y su cabello al frente (`hair.png`)

## Publicarla gratis con GitHub Pages (≈10 min)

1. Crea un repositorio nuevo en GitHub, por ejemplo `ferys` (puede ser público).
2. Sube estos archivos tal cual (Add file → Upload files), con la carpeta `icons`.
3. Ve a **Settings → Pages**, en *Branch* elige `main` y carpeta `/ (root)`, y guarda.
4. En un minuto tendrás la dirección: `https://TU-USUARIO.github.io/ferys/`

Tiene que ser una dirección **https**: sin eso no funcionan la ubicación para el clima ni el modo sin internet.

## Instalarla en su iPhone

1. Abre la dirección en **Safari** (no en Chrome).
2. Toca **Compartir** → **Agregar a pantalla de inicio** → **Agregar**.
3. Ábrela desde el ícono de Petunia. La primera vez pedirá permiso de ubicación (para el clima).

## Cosas importantes

- **Quitar fondo:** corre en el mismo celular. La primera vez descarga el modelo (~40 MB), así que conviene hacerlo con wifi. Después funciona más rápido. Si falla, se puede guardar la prenda con la foto original.
- **Respaldo:** Ajustes → Hacer respaldo. Genera un archivo para guardar en Archivos o iCloud. Si se borran los datos de Safari o cambia de celular, se recupera con Restaurar.
- **Clima:** usa Open-Meteo (gratis, sin clave).
- **Actualizar la app:** sube el `index.html` nuevo a GitHub y, al cambiar algo importante, sube también `sw.js` con la versión cambiada (`ferys-v2` → `ferys-v2`).

## Cómo se viste el avatar

Cada prenda guardada **sin fondo** se pone encima del sprite como recorte (estilo muñeca de papel): blusas y suéteres a la altura del torso, pantalones de cintura a tobillo, faldas desde la cintura, zapatos en los pies y la bolsa en la mano. El cabello se dibuja por encima de la ropa. Las prendas guardadas con foto original (sin quitar fondo) se muestran como silueta del color detectado. Para que se vean mejor: fotos con la prenda extendida, tomada desde arriba.

## Cómo decide Petunia

- Separa el clima en frío (<16°), templado (16–24°) y calor (>24°), y usa solo prendas marcadas para ese clima o "Todo el año".
- Con frío agrega un abrigo.
- Si la prenda de arriba es de un color fuerte, prefiere neutros (blanco, negro, beige, camel, café, gris, marino, mezclilla) para lo demás.
- Evita prendas que se puso en los últimos 3 días ("Me lo pongo" las registra).

## Sorpresas de Mario

Cada **23 de mes** (su mesiversario), al abrir la app aparece Petunia con flores y un mensaje especial, con pétalos cayendo. El mensaje cambia cada mes, y en Inicio queda una tarjeta para volver a verlo durante el día.

Todo se edita en **`sorpresas.json`**, directo desde GitHub (abre el archivo → lápiz → *Commit changes*):

- `inicio`: fecha en que empezaron (`"2025-03-23"`) para que diga "Hoy cumplimos N meses". Déjalo en `null` si no quieres conteo.
- `mensajes23`: los mensajes que van rotando cada mes.
- `fechas`: otros días especiales con formato `"MM-DD"` (cumpleaños, San Valentín…).
- Para probarlo cualquier día abre la app con **`?sorpresa=1`** al final de la dirección.

⚠️ El repositorio es público: si Fery entra a GitHub podría leer los mensajes antes de tiempo.

## Chat con Petunia

Pestaña **Petunia** en la barra de abajo. Funciona sin internet y sin costo: entiende preguntas como

- "¿Qué me pongo para una cena / el trabajo / una boda?" → arma un look según clima y ocasión
- "¿Qué combina con mi blusa rosa?" (o el botón *¿Qué combina con…?* para elegir la prenda)
- "Arma mi maleta para 5 días a la playa"
- "Lo que no uso" / "Mis favoritas" / "¿Cuánta ropa tengo?" / "¿Cómo está el clima?"

Cada look trae *Verme así* (lo abre en el avatar) y *Otra opción*.

## Siguiente fase

Conectar IA real (Gemini, nivel gratuito) a través de un Cloudflare Worker gratuito; si no hay internet o se acaba el límite, Petunia sigue contestando con lo programado.
