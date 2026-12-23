/* فاتورة — من رسالة واتساب لفاتورة — سيرفس وركر
   بيخزّن ملفات التطبيق عشان يفتح من غير نت.
   لينك التفعيل <رابط التطبيق>#activate=CODE بيفضل شغال: الهاش (اللي بعد #)
   مش بيتبعت للسيرفر ولا للسيرفس وركر، والسيرفر بيرجّع index.html زي ما هو. */
const CACHE = 'fatoura-shell-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   /* ملفات بره التطبيق (زي الأصوات) تروح للنت عادي */

  if (req.mode === 'navigate') {
    /* أي فتحة للتطبيق بترجّع نفس index.html — من غير أي تحويل، فالهاش بيفضل زي ما هو */
    e.respondWith(
      caches.match('./index.html')
        .then((hit) => hit || fetch(req))
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req)))
  );
});
