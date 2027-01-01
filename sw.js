const CACHE_NAME = 'pocket-games-v35';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './css/menu.css',
  './js/version.js',
  './js/store.js',
  './js/sound.js',
  './js/level-grid.js',
  './js/menu.js',
  './js/backup.js',
  './js/pwa.js',
  './hole-grow.html',
  './css/hole.css',
  './hole/camera.js',
  './hole/hole.js',
  './hole/shapes.js',
  './hole/objects.js',
  './hole/layout.js',
  './hole/falling.js',
  './hole/levels.js',
  './hole/generated-levels.js',
  './hole/floors.js',
  './hole/level-times.js',
  './hole/stars.js',
  './hole/storage.js',
  './hole/screens.js',
  './hole/main.js',
  './sand-cars.html',
  './css/sand.css',
  './sand/pictures.js',
  './sand/sand.js',
  './sand/prepared-levels.js',
  './sand/levels.js',
  './sand/storage.js',
  './sand/cars.js',
  './sand/main.js',
  './icons/hole-grow.svg',
  './icons/sand-cars.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        // Skip the browser cache, so a new version never mixes old and new files.
        return cache.addAll(ASSETS.map(function (asset) {
          return new Request(asset, { cache: 'reload' });
        }));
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
