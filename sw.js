/* オフライン用。ファイルが変わると VERSION が変わり、新しい版に入れかわる */
const VERSION = 'mofuquest-15dea7e49e';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "questions.js?v=15dea7e49e", "mondai-m.js?v=15dea7e49e", "mondai-k.js?v=15dea7e49e", "eigo.js?v=15dea7e49e", "kaku-e.js?v=15dea7e49e", "strokes.js?v=15dea7e49e", "kaki.js?v=15dea7e49e", "mofu.js?v=15dea7e49e", "mofu2.js?v=15dea7e49e", "sodachi.js?v=15dea7e49e", "sodachi-m.js?v=15dea7e49e", "sodachi-k.js?v=15dea7e49e", "sodachi-e.js?v=15dea7e49e", "gacha.js?v=15dea7e49e", "game.js?v=15dea7e49e"];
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
