/* sw.js: שומר את קבצי האתר במחשב, כדי שייפתח מהר גם בפתיחה הבאה.
   שיטה: מציג מיד את מה ששמור, ובמקביל מעדכן ברקע. עדכון באתר מגיע בפתיחה הבאה.
   לא נוגע בבקשות שאינן מהאתר עצמו (כמו התרגום של גוגל) ובבקשות חלקיות (Range). */
const CACHE = "reading-with-highlight-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (req.headers.has("range")) return;
  e.respondWith(serve(e, req));
});

/** מחזיר את הגרסה השמורה מיד, ומעדכן אותה ברקע. אם אין שמורה: מהרשת. */
async function serve(e, req) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(req);
  const refresh = fetch(req)
    .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
    .catch(() => saved);
  if (saved) { e.waitUntil(refresh); return saved; }
  return refresh;
}
