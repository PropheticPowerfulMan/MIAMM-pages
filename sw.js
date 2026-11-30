// Build replaces these placeholders with an immutable public-resource allowlist.
const VERSION = "c293c177a1125c2c";
const PRECACHE_FILES = ["assets/Academic-Bw_-T2Fn.js","assets/Account-Bm9R9HFo.js","assets/Admissions-p5uU6UUd.js","assets/Certificates-D26dwvjD.js","assets/Community-brobXa1h.js","assets/Courses-CslEl6q-.js","assets/Dashboard-CaU-N4sQ.js","assets/Documentation-f_iQOXLg.js","assets/MemberDashboard-DQv1j5rH.js","assets/MemberDashboard-MqRTHz1F.css","assets/MusicLab-CsoVjTkj.js","assets/MusicLab-D9ODeky3.css","assets/Operations-DLwKIJxd.js","assets/Passport-BwefUbQy.js","assets/Settings-C554yWQU.js","assets/calendar-days-Bqev-1pj.js","assets/clock-3-CfgTt2Y2.js","assets/index-BDlvcJkr.js","assets/index-D7Jvohxn.css","assets/manrope-latin-ext-wght-normal-Ch3YOpNY.woff2","assets/manrope-latin-wght-normal-DHIcAJRg.woff2","assets/play-ri71zRnB.js","assets/plus-DlVHdqpu.js","assets/sora-latin-ext-wght-normal-CawQDOvP.woff2","assets/sora-latin-wght-normal-DdqRvwsR.woff2","boot-official-v1.css","branding/official-logo.webp","fonts/manrope-OFL.txt","fonts/sora-OFL.txt","icons/apple-touch-icon.png","icons/favicon-32.png","icons/favicon.svg","icons/icon-192.png","icons/icon-512.png","icons/maskable-192.png","icons/maskable-512.png","icons/official-apple-touch-icon.png","icons/official-favicon-32.png","icons/official-favicon.svg","icons/official-icon-192.png","icons/official-icon-512.png","icons/official-maskable-192.png","icons/official-maskable-512.png","index.html","manifest.webmanifest","offline.html"];
const ROOT = new URL('./', self.location.href);
const CACHE_PREFIX = 'miamm-shell-' + encodeURIComponent(ROOT.pathname) + '-';
const CACHE = CACHE_PREFIX + VERSION;
const FILES = Array.isArray(PRECACHE_FILES) ? PRECACHE_FILES : ['offline.html','icons/official-icon-192.png','icons/official-icon-512.png','branding/official-logo.webp'];
const PUBLIC_URLS = new Set(FILES.map(path => new URL(path, ROOT).href));
const INDEX = new URL('index.html', ROOT).href;
const OFFLINE = new URL('offline.html', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...PUBLIC_URLS].map(url => new Request(url, { cache: 'reload' })))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith(CACHE_PREFIX) && key !== CACHE) || key === 'miamm-public-v1').map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  // Match exact, query-free public build URLs. Never cache API or user responses.
  if (!url.search && PUBLIC_URLS.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.href).then(response => response || fetch(event.request))));
    return;
  }
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const cache = await caches.open(CACHE);
      // Recovery URLs may carry authentication parameters: use the neutral fallback.
      const fallback = url.search ? OFFLINE : INDEX;
      return (await cache.match(fallback)) || (await cache.match(OFFLINE)) || Response.error();
    }));
  }
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
