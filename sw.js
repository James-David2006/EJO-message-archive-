const CORE_CACHE_NAME = 'ejo-assets-v1';
const ASSETS_TO_CACHE = [
  'index.html',
  'manifest.json',
  'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;0,900;1,700&family=Montserrat:wght@300;400;500;600;700&display=swap',
  'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4'
];

// Install Event Hook - Perform Structural Application Pre-Caching 
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate Event Hook - Safely sweep expired asset versions out of memory
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CORE_CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Interception Pipeline - Instantly serves cached page UI layouts
self.addEventListener('fetch', (event) => {
  const requestUrl = event.request.url;

  // Never intercept or freeze remote Firebase data sockets or raw media files streams directly
  if (requestUrl.includes('firestore.googleapis.com') || requestUrl.includes('googleapis.com') || requestUrl.includes('drive.google.com')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});