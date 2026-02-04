const CACHE_NAME = 'ramadan-stories-v1';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './storiesData.js',
    './assets/cave_hira.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => response || fetch(event.request))
    );
});