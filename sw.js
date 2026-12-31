/**
 * 派對遊戲盒 PWA Service Worker (v4.0.1)
 * - HTML / JS / CSS 採 Network-First（連網必拿最新版，斷網自動無縫讀離線快取！）
 * - 圖片／圖示採 Cache-First（秒開省流量）
 * - 完整預快取 25 款遊戲與萬用工具箱，iPhone 加入主畫面離線照樣暢玩！
 */

const CACHE_NAME = 'partybox-pwa-v4.0.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './games-extra.js',
  './games-wanpai-a.js',
  './games-wanpai-b.js',
  './game-pun.js',
  './toolbox.js',
  './wanpai-data.js',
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

  const isCodeOrDoc =
    req.mode === 'navigate' ||
    /\.(html|js|css|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    // 連網優先取得最新程式與網頁，斷網立刻回退離線快取！
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // 靜態圖片與圖示採快取優先＋背景更新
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
