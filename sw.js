const CACHE_NAME = 'maths-sciences-v14-offline-pwa';
const urlsToCache = [
  './',
  './index.html',
  './prof.html',
  './labo/index.html',
  './automatismes.html',
  './banque-ccf.html',
  './revisions.html',
  './actualites/index.html',
  './3eme-prepa-metiers.html',
  './cap-maths-sciences.html',
  './seconde-bac-pro.html',
  './premiere-bac-pro.html',
  './terminale-bac-pro.html',
  './bts-postbac.html',
  './manifest.json',
  './data/formations.json',
  './assets/tailwind.min.css',
  './assets/site-shell.js',
  './assets/periodic-table.js',
  './assets/home-tools.js',
  './assets/labo-tools.js',
  './assets/profpro-ui.css',
  './assets/profpro-ui.js',
  './assets/tp-term-sciences.js',
  './assets/tp-postbac.js',
  './assets/tp-maths-interactive.js',
  './assets/automatismes-gen.js',
  './assets/banque-ccf-data.js',
  './assets/revisions-data.js',
  './assets/icons/icon.png',
  './assets/og-banner.png',
  './ressources/terminale/progression_sciences.html',
  './ressources/postbac/progression_postbac.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[PWA] Mise en cache des assets essentiels');
      return cache.addAll(urlsToCache);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.filter(name => name !== CACHE_NAME).map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Stratégie hybride Stale-While-Revalidate pour des temps de chargement instantanés
self.addEventListener('fetch', event => {
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      const fetchPromise = fetch(event.request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
