// sw.js - Service Worker pour PWA
const CACHE_NAME = 'software-hub-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles/style.css',
    '/app/app.js',
    '/manifest.json',
    '/public/favicon.svg',
    '/images/lan-share.png',
    '/images/expense.png'
];

// Installation
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );
});

// Activation
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Interception des requêtes
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request).then(response => {
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseToCache);
                        });
                    return response;
                });
            })
    );
});

// Notifications push (optionnel)
self.addEventListener('push', event => {
    const options = {
        body: event.data.text(),
        icon: '/public/icons/icon-192x192.png',
        badge: '/public/favicon.svg',
        vibrate: [200, 100, 200]
    };
    event.waitUntil(
        self.registration.showNotification('Software Hub', options)
    );
});