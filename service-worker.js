const CACHE_NAME = 'dreamscape-v9';
const APP_SHELL = [
    './',
    './index.php',
    './offline.html',
    './manifest.webmanifest',
    './assets/css/styles.css',
    './assets/js/app.js',
    './assets/icons/icon.svg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);

    if (url.pathname.endsWith('/api.php')) {
        event.respondWith(
            fetch(request).catch(() => new Response(
                JSON.stringify({ ok: false, error: 'DreamScape is offline.' }),
                { headers: { 'Content-Type': 'application/json' }, status: 503 }
            ))
        );
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put('./index.php', clone));
                    return response;
                })
                .catch(() => caches.match('./index.php').then((response) => response || caches.match('./offline.html')))
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((cached) => cached || fetch(request).then((response) => {
            if (request.method === 'GET' && response.ok) {
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
        }))
    );
});
