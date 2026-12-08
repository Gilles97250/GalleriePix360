const CACHE_NAME = 'gallery360-v2';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css',
    'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js'
];

// INSTALL — Pré-cache les assets statiques
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS);
        })
    );
    self.skipWaiting();
});

// ACTIVATE — Nettoie les anciens caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
            );
        })
    );
    self.clients.claim();
});

// FETCH — Cache-first pour les assets, network-first pour le reste
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Ignorer les blob: et data: URLs
    if (url.protocol === 'blob:' || url.protocol === 'data:') return;

    // Stratégie cache-first pour les assets statiques
    if (STATIC_ASSETS.includes(event.request.url) || url.pathname === '/index.html') {
        event.respondWith(
            caches.match(event.request).then((cached) => {
                return cached || fetch(event.request).then((response) => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
                    return response;
                });
            })
        );
    }
});
