const CACHE_NAME = 'pwa-masihjaya-v4'; // Tukar ke v3 untuk paksa update cache lama
const urlsToCache = [
  'index.html',
  'styles.css',
  'app.js',
  'manifest.json',
  'assets/favicon.svg',
  'assets/icon-192x192.png',
  'assets/icon-512x512.png',
  'offline.html',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
];

// Tambah fallback offline page (buat fail baru: offline.html dengan mesej ringkas)
const OFFLINE_URL = 'offline.html'; // Ini akan dicache dan digunakan jika fetch gagal

// Install event: cache all files + offline fallback
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache.concat(OFFLINE_URL))) // Tambah offline.html
  );
  self.skipWaiting();
});

// Activate event: remove old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch event: improved dengan error handling dan dynamic caching
self.addEventListener('fetch', event => {
  const requestURL = new URL(event.request.url);

  // Tangani navigasi ke laluan akar atau index.html
  if (event.request.mode === 'navigate' || requestURL.pathname === '/' || requestURL.pathname === '/index.html') {
    event.respondWith(
      caches.match('index.html')
        .then(response => response || caches.match(OFFLINE_URL))
        .catch(() => caches.match(OFFLINE_URL))
    );
    return;
  }

  // Untuk fail lokal, cache first + simpan dinamik + ignore query strings
  if (requestURL.origin === location.origin) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true })
        .then(response => {
          if (response) return response;
          return fetch(event.request).then(networkResponse => {
            if (networkResponse && networkResponse.status === 200) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then(cache => {
                cache.put(event.request, responseClone);
              });
            }
            return networkResponse;
          }).catch(() => caches.match(OFFLINE_URL));
        })
    );
    return;
  }

  // Untuk CDN (html2pdf.js), cache first + dynamic
  if (event.request.url.includes('html2pdf.bundle.min.js')) {
    event.respondWith(
      caches.match(event.request)
        .then(response => response || fetch(event.request).then(networkResponse => {
          if (networkResponse.ok) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
          }
          return networkResponse;
        }).catch(() => caches.match(OFFLINE_URL))
      )
    );
    return;
  }

  // Default: network first untuk API/data dinamik
  event.respondWith(
    fetch(event.request).then(networkResponse => {
      if (networkResponse && networkResponse.status === 200) {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
      }
      return networkResponse;
    }).catch(() => {
      return caches.match(event.request).then(cachedResponse => cachedResponse || caches.match(OFFLINE_URL));
    })
  );
});