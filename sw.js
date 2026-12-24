/* オフライン用。ファイルが変わると VERSION が変わり、新しい版に入れかわる */
const VERSION = 'mofuquest-fefe691ec8';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "questions.js?v=fefe691ec8", "strokes.js?v=fefe691ec8", "kaki.js?v=fefe691ec8", "mofu.js?v=fefe691ec8", "sodachi.js?v=fefe691ec8", "sodachi-m.js?v=fefe691ec8", "sodachi-k.js?v=fefe691ec8", "gacha.js?v=fefe691ec8", "game.js?v=fefe691ec8"];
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
