/* オフライン用。ファイルが変わると VERSION が変わり、新しい版に入れかわる */
const VERSION = 'mofuquest-01e3a312bd';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "questions.js?v=01e3a312bd", "mondai-m.js?v=01e3a312bd", "mondai-k.js?v=01e3a312bd", "eigo.js?v=01e3a312bd", "kaku-e.js?v=01e3a312bd", "strokes.js?v=01e3a312bd", "kaki.js?v=01e3a312bd", "mofu.js?v=01e3a312bd", "sodachi.js?v=01e3a312bd", "sodachi-m.js?v=01e3a312bd", "sodachi-k.js?v=01e3a312bd", "sodachi-e.js?v=01e3a312bd", "gacha.js?v=01e3a312bd", "game.js?v=01e3a312bd"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
/* 同じ住所(github.io)のほかのアプリのキャッシュは消さない */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mofuquest-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), keep = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req.mode === 'navigate' ? 'index.html' : req, c)); } return r; };
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(keep).catch(() => caches.open(VERSION).then(c => c.match('index.html')))); return; }
  if (url.origin === location.origin || /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.host)) e.respondWith(caches.open(VERSION).then(c => c.match(req)).then(hit => hit || fetch(req).then(keep)));
});
