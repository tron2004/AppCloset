const V = 'ferys-v16';
const SHELL = ['./', './index.html', './manifest.webmanifest', './sorpresas.json', './css/app.css', './js/app.js', './js/base.js', './js/chat.js', './js/fotos.js', './js/semana.js', './js/diario.js', './js/compartir.js', './js/juego.js', './js/consciente.js', './js/escena.js', './js/ia.js', './js/sorpresas.js', './js/vistas.js', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './avatar/base.png', './avatar/hair.png', './petunia/aniversario.png', './petunia/confundida.png', './petunia/dormida.png', './petunia/emocionada.png', './petunia/enamorada.png', './petunia/enojada.png', './petunia/feliz.png', './petunia/guino.png', './petunia/nerviosa.png', './petunia/normal.png', './petunia/pensando.png', './petunia/picara.png', './petunia/saludo.png', './petunia/sorprendida.png', './petunia/tarareando.png', './petunia/traviesa.png', './petunia/triste.png', './avatar/fer/acc-aretes.png', './avatar/fer/acc-boina.png', './avatar/fer/acc-bufanda.png', './avatar/fer/acc-collar.png', './avatar/fer/acc-diadema.png', './avatar/fer/acc-gorro.png', './avatar/fer/acc-lentes-ver.png', './avatar/fer/acc-lentes.png', './avatar/fer/acc-paraguas.png', './avatar/fer/acc-sombrero.png', './avatar/fer/base-front.png', './avatar/fer/base.png', './avatar/fer/chongo-front.png', './avatar/fer/chongo.png', './avatar/fer/coleta-front.png', './avatar/fer/coleta.png', './escenas/cita.jpg', './escenas/ciudad.jpg', './escenas/otono.jpg', './petunia/acc/boina.png', './petunia/acc/corona.png', './petunia/acc/flor.png', './petunia/acc/lentes.png', './petunia/acc/mono.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (u.hostname.endsWith('googleapis.com') || u.hostname.endsWith('gstatic.com')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); return res; })));
  }
});
