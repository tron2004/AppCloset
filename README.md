# Fery's — closet con Petunia

App web instalable para iPhone. Todo se guarda en el celular de Fery (IndexedDB); no hay servidor ni cuentas.

## Qué hace

| Sección | Qué incluye |
|---|---|
| **Inicio** | Outfit del día según clima y plan de la semana (se queda fijo hasta *Otra idea*), consejo de Petunia, recuerdos ("hace un mes usaste…"), carpetas del closet, nivel de Petunia |
| **Armar** | Avatar de Fery vestido con sus prendas, 3 peinados (suelto, coleta, chongo), escenas ilustradas según clima/hora/ocasión, accesorios (lentes de sol, sombrero, boina, gorro, diadema, aretes, collar, bufanda, paraguas), *Me encanta / No me convence*, compartir como imagen |
| **Petunia** | Chat programado (sin internet) + IA opcional con Gemini gratis (`worker/LEEME-IA.md`), voz, preguntas rápidas |
| **Closet** | Carpetas, filtros, lavandería y ocasiones por prenda (casual, cita, trabajo, evento, deporte), *Números* (paleta, marcas, olvidadas), *¿Me lo compro?* con lista de deseos, *Inspiración* (recrea looks con su ropa) |
| **Looks** | Favoritos, *Mi semana* (7 días con pronóstico sin repetir prendas) y *Diario* (calendario con fotos de cada outfit) |
| **Logros** | XP, niveles que desbloquean accesorios de Petunia, 19 stickers y 3 retos nuevos cada semana |
| **Sorpresas** | Mensaje de Mario cada 23 de mes y en fechas especiales (`sorpresas.json`) |

## Archivos

- `index.html` — esqueleto de la app
- `css/app.css` — estilos
- `avatar/` — sprites del avatar por peinado y `avatar/acc/` con los accesorios; `petunia/acc/` accesorios de Petunia; `escenas/` fondos de Armar
- `js/` — lógica separada por tema: `base` (datos, avatar, motor de estilo), `vistas`, `chat`, `ia`, `semana`, `diario`, `compartir`, `juego`, `consciente`, `escena`, `sorpresas`, `fotos`, `moldes`, `app` (eventos)
- `sorpresas.json` — mensajes de Mario (editable desde GitHub)
- `worker/` — Petunia con IA (Cloudflare Worker + instrucciones)
- `tests/smoke.py` — prueba automática; corre sola en GitHub Actions con cada cambio
- `petunia/`, `avatar/`, `icons/` — imágenes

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
- **Actualizar la app:** sube el `index.html` nuevo a GitHub y, al cambiar algo importante, sube también `sw.js` con la versión cambiada (por ejemplo `ferys-v27` → `ferys-v28`).

## Cómo se viste el avatar

Las blusas y los suéteres guardados **sin fondo** se dibujan como **prenda digital**: la app elige un molde (`moldes/`, dibujos en grises en la pose del avatar), lo tiñe con el color de la foto y le pasa su estampado. Todo ocurre en el teléfono (`js/moldes.js`). Al tocar la prenda se corrige manga, cuello, dibujo, o se vuelve a la foto.

Las demás prendas **sin fondo** se ponen encima del sprite como recorte (estilo muñeca de papel): pantalones de cintura a tobillo, faldas desde la cintura, zapatos en los pies y la bolsa en la mano. El cabello se dibuja por encima de la ropa. Las prendas guardadas con foto original (sin quitar fondo) se muestran como silueta del color detectado. Para que se vean mejor: fotos con la prenda extendida, tomada desde arriba.

## Perfiles (hombre y mujer)

La primera vez, la app pregunta qué closet es, nombre, edad, estilo, colores y rutina (`js/perfil.js`). Con eso cambian el avatar, las categorías, la mascota y las sugerencias.
- **Hombre:** avatar y moldes en `avatar/hombre/` y `moldes/hombre/`; la mascota (Togo) está en `mascotas/togo/`. Para cambiarla: reemplaza las imágenes y ajusta `MASCOTA` y `CARA_PERRO` en `js/base.js`.
- **Fer:** quien ya usaba la app, o restaura un respaldo anterior, entra directo como Fer con Petunia y sus sorpresas. A nadie más le aparecen.
- **IA:** solo con 18 años o más, porque los términos de Gemini no permiten menores. Para perfiles que no son de Fer necesita el `worker/petunia-ia.js` actualizado; mientras tanto contesta lo programado.
- Para pasar el celular a otra persona: **Ajustes → Empezar de cero con otra persona**.

## Nube

Opcional; se activa con los pasos de `nube/LEEME-NUBE.md`. El código está en `js/nube.js` y las reglas de la base en `nube/esquema.sql`.

## Lo que sé de ti

**Ajustes → Lo que sé de ti** muestra lo que la persona contó y lo que se aprendió, y deja borrarlo (`js/saber.js`). Después de "No me convence" puede salir una pregunta corta: máximo una al día y dos por semana.

## Cómo decide Petunia

- Separa el clima en frío (<16°), templado (16–24°) y calor (>24°), y usa solo prendas marcadas para ese clima o "Todo el año".
- Con frío agrega un abrigo.
- En **Deporte** usa primero lo marcado como deporte; lo que es *solo* de deporte no sale en citas, trabajo ni eventos.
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

Con internet contesta la IA (Gemini, a través del Worker de `worker/`); si no hay internet o se acaba el límite, Petunia sigue contestando con lo programado.
