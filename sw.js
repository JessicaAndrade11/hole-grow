const CACHE_NAME = 'hole-grow-v26';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/version.js',
  './js/camera.js',
  './js/hole.js',
  './js/shapes.js',
  './js/objects.js',
  './js/layout.js',
  './js/falling.js',
  './js/levels.js',
  './js/generated-levels.js',
  './js/storage.js',
  './js/screens.js',
  './js/main.js',
  './js/pwa.js',
  './sand-cars.html',
  './css/sand.css',
  './sand/pictures.js',
  './sand/sand.js',
  './sand/levels.js',
  './sand/storage.js',
  './sand/cars.js',
  './sand/main.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(ASSETS);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (key) {
          return key !== CACHE_NAME;
        }).map(function (key) {
          return caches.delete(key);
        }));
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
