// Build replaces these placeholders with an immutable public-resource allowlist.
const VERSION = "737455aa96dfda3f";
const PRECACHE_FILES = ["assets/Academic-DvlHoEFv.js","assets/Account-DEHKlIWc.js","assets/Admissions-C-yVtGxI.js","assets/Certificates-tmXKhMiN.js","assets/Community-B7-GYsQv.js","assets/Courses-3mUG1fPI.js","assets/Dashboard-DJOVFVem.js","assets/Documentation-BSS_6aKF.js","assets/MemberDashboard-BbpTjmXS.js","assets/MemberDashboard-MqRTHz1F.css","assets/MusicLab-D9ODeky3.css","assets/MusicLab-DiETil3R.js","assets/Operations-CplTmJ4Z.js","assets/Passport-BQCMubMp.js","assets/Settings-BvHGe3vI.js","assets/calendar-days-CJoBQqs7.js","assets/clock-3-4s8VfaWk.js","assets/index-CAzsnBP-.css","assets/index-Cl4j6lps.js","assets/play-CeIpGkpd.js","assets/plus-BRmXesWT.js","branding/emblem.svg","branding/monogram.svg","icons/apple-touch-icon.png","icons/favicon-32.png","icons/favicon.svg","icons/icon-192.png","icons/icon-512.png","icons/maskable-192.png","icons/maskable-512.png","images/academy-art.svg","index.html","manifest.webmanifest","offline.html"];
const ROOT = new URL('./', self.location.href);
const CACHE_PREFIX = 'miamm-shell-' + encodeURIComponent(ROOT.pathname) + '-';
const CACHE = CACHE_PREFIX + VERSION;
const FILES = Array.isArray(PRECACHE_FILES) ? PRECACHE_FILES : ['offline.html','icons/icon-192.png','icons/icon-512.png','branding/emblem.svg'];
const PUBLIC_URLS = new Set(FILES.map(path => new URL(path, ROOT).href));
const INDEX = new URL('index.html', ROOT).href;
const OFFLINE = new URL('offline.html', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...PUBLIC_URLS])));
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
