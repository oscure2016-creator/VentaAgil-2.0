// ============================================================
// VendeAgil — Service worker (PWA)
// - Deja la app disponible sin conexión (caché del "app shell":
//   HTML, CSS, JS, manifest e ícono).
// - La API de divisas se consulta primero a la red y, si no hay
//   conexión, se respalda con la última respuesta guardada.
// ============================================================

const CACHE = 'vendeagil-v1';
const SHELL = [
    './index.html',
    './styles.css',
    './script.js',
    './manifest.json',
    './icono-app.png'
];

// Se precarga la app shell al instalar el service worker
self.addEventListener('install', function (evento) {
    evento.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return cache.addAll(SHELL);
        })
    );
    self.skipWaiting();
});

// Al activar, se limpian cachés de versiones anteriores y se toma control
self.addEventListener('activate', function (evento) {
    evento.waitUntil(
        caches.keys().then(function (claves) {
            return Promise.all(
                claves
                    .filter(function (clave) { return clave !== CACHE; })
                    .map(function (clave) { return caches.delete(clave); })
            );
        }).then(function () {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function (evento) {
    if (evento.request.method !== 'GET') return;

    const url = evento.request.url;

    // API de divisas: red primero (cotización en tiempo real),
    // caché como respaldo cuando no hay conexión
    if (url.indexOf('open.er-api.com') !== -1) {
        evento.respondWith(
            fetch(evento.request).then(function (respuesta) {
                const copia = respuesta.clone();
                caches.open(CACHE).then(function (cache) {
                    cache.put(evento.request, copia);
                });
                return respuesta;
            }).catch(function () {
                return caches.match(evento.request);
            })
        );
        return;
    }

    // El resto de la app: caché primero, para que abra sin conexión
    evento.respondWith(
        caches.match(evento.request).then(function (guardado) {
            return guardado || fetch(evento.request).then(function (respuesta) {
                const copia = respuesta.clone();
                caches.open(CACHE).then(function (cache) {
                    cache.put(evento.request, copia);
                });
                return respuesta;
            });
        })
    );
});
