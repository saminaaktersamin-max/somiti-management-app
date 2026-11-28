const CACHE_NAME = 'somiti-app-cache-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// ইনস্টল ইভেন্ট: প্রয়োজনীয় ফাইলগুলো অফলাইন ক্যাশে সেভ করা
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// অ্যাক্টিভেট ইভেন্ট: পুরনো ক্যাশ মুছে নতুন ভার্সন চালু করা
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ফেচ ইভেন্ট: ইন্টারনেট থাকলে আপডেট নেবে, না থাকলে অফলাইন ক্যাশ থেকে অ্যাপ চালাবে
self.addEventListener('fetch', (event) => {
  // শুধুমাত্র GET রিকোয়েস্ট ক্যাশ করা হবে (Firebase বা API POST রিকোয়েস্ট বাদে)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // নেটওয়ার্ক থেকে নতুন ডাটা পেলে ক্যাশ আপডেট রাখবে
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // অফলাইনে থাকলে ক্যাশ থেকে ফাইল দেখাবে
        return caches.match(event.request).then((cachedResponse) => {
          return cachedResponse || caches.match('./index.html');
        });
      })
  );
});
