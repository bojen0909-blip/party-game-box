/**
 * 派對遊戲盒 PWA Service Worker (v4.4.0)
 * - HTML / JS / CSS 採 Network-First（連網必拿最新版，斷網自動無縫讀離線快取！）
 * - 圖片／圖示（含全部 68 張諧音梗插畫）全部預快取，iPhone 離線照樣 100% 顯示！
 */

const CACHE_NAME = 'partybox-pwa-v4.4.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './games-extra.js',
  './games-wanpai-a.js',
  './games-wanpai-b.js',
  './game-pun.js',
  './game-chorus.js',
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
  './assets/meme_ai_8.jpg',
  './assets/pun/w1_top.jpg', './assets/pun/w1_bot.jpg',
  './assets/pun/w2_top.jpg', './assets/pun/w2_bot.jpg',
  './assets/pun/w3_top.jpg', './assets/pun/w3_bot.jpg',
  './assets/pun/w4_top.jpg', './assets/pun/w4_bot.jpg',
  './assets/pun/w5_top.jpg', './assets/pun/w5_bot.jpg',
  './assets/pun/w6_top.jpg', './assets/pun/w6_bot.jpg',
  './assets/pun/w7_top.jpg', './assets/pun/w7_bot.jpg',
  './assets/pun/w8_top.jpg', './assets/pun/w8_bot.jpg',
  './assets/pun/w9_top.jpg', './assets/pun/w9_bot.jpg',
  './assets/pun/w10_top.jpg', './assets/pun/w10_bot.jpg',
  './assets/pun/w11_bot.jpg', './assets/pun/w12_bot.jpg',
  './assets/pun/w13_bot.jpg', './assets/pun/w14_bot.jpg',
  './assets/pun/w15_bot.jpg',
  './assets/pun/i1_top.jpg', './assets/pun/i1_bot.jpg',
  './assets/pun/i2_top.jpg', './assets/pun/i2_bot.jpg',
  './assets/pun/i3_top.jpg', './assets/pun/i3_bot.jpg',
  './assets/pun/i4_top.jpg', './assets/pun/i4_bot.jpg',
  './assets/pun/i5_bot.jpg', './assets/pun/i6_bot.jpg',
  './assets/pun/i7_bot.jpg', './assets/pun/i8_bot.jpg',
  './assets/pun/i9_bot.jpg', './assets/pun/i10_bot.jpg',
  './assets/pun/i11_top.jpg', './assets/pun/i11_bot.jpg',
  './assets/pun/o1_bot.jpg', './assets/pun/o2_bot.jpg',
  './assets/pun/o3_bot.jpg', './assets/pun/o4_bot.jpg',
  './assets/pun/o6_bot.jpg',
  './assets/pun/o7_bot.jpg', './assets/pun/o8_bot.jpg',
  './assets/pun/o9_bot.jpg', './assets/pun/o10_bot.jpg',
  './assets/pun/h1_bot.jpg', './assets/pun/h2_bot.jpg',
  './assets/pun/h3_top.jpg', './assets/pun/h3_bot.jpg',
  './assets/pun/h4_bot.jpg', './assets/pun/h5_bot.jpg',
  './assets/pun/h6_bot.jpg', './assets/pun/h7_bot.jpg',
  './assets/pun/h8_bot.jpg',
  './assets/pun/j1_top.jpg', './assets/pun/j1_bot.jpg',
  './assets/pun/j2_top.jpg', './assets/pun/j2_bot.jpg',
  './assets/pun/j3_bot.jpg', './assets/pun/j4_bot.jpg',
  './assets/pun/j5_bot.jpg', './assets/pun/j6_bot.jpg',
  './assets/pun/j7_bot.jpg'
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
