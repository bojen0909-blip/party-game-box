/**
 * 派對遊戲盒 PWA Service Worker
 * 預快取所有靜態資源，支援 iPhone 加入主畫面全螢幕離線暢玩
 */

const CACHE_NAME = 'partybox-pwa-v3.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './games-extra.js',
  './game-guides.js',
  './room-sync.js',
  './words.js',
  './game-engine.js',
  './party-data.js',
  './sound.js',
  './qr.js',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon-32.png',
  './assets/style_cute.jpg',
  './assets/style_anime.jpg',
  './assets/style_funny.jpg',
  './assets/art_werewolf.jpg',
  './assets/art_avalon.jpg',
  './assets/meme_ai_1.jpg',
  './assets/meme_ai_2.jpg',
  './assets/meme_ai_3.jpg',
  './assets/meme_ai_4.jpg',
  './assets/meme_ai_5.jpg',
  './assets/meme_ai_6.jpg',
  './assets/meme_ai_7.jpg',
  './assets/meme_ai_8.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
