/* FunKid Games offline helper (service worker).
   After the first visit it saves the hub and every game on the device, so funkid.app
   keeps working with no internet. Pages try the internet first (so new updates show up)
   and fall back to the saved copy. Pictures and scripts come from the saved copy first
   and quietly refresh in the background.
   After adding a game, run:  node tools/offline-files.js  (updates the list and version). */
const VERSION = 'v202612170334';
const CACHE = 'funkid-' + VERSION;
const FILES = [
  /* FILES START */
  "/apple-touch-icon.png",
  "/favicon.png",
  "/games/chess/",
  "/games/cosmic-cupcake-cafe/",
  "/games/empire-rumble/",
  "/games/empire-rumble/k-early.png",
  "/games/empire-rumble/k-late.png",
  "/games/empire-rumble/k-late2.png",
  "/games/game-center/",
  "/games/goal-rush/",
  "/games/gobble-king/",
  "/games/halo-or-horns/",
  "/games/jiggle-jiggle/",
  "/games/jiggle-jiggle/peerjs.min.js",
  "/games/karate-bot-clash/",
  "/games/last-splash/",
  "/games/lights-out-sleepover/",
  "/games/lights-out-sleepover-2/",
  "/games/lights-out-sleepover-2/three.min.js",
  "/games/mini-mayhem/",
  "/games/monster-board/",
  "/games/oakville-quest/",
  "/games/rise-to-the-rim/",
  "/games/slither-storm/",
  "/games/snow-scoop/",
  "/games/sumo-smarts/",
  "/games/surviver/",
  "/games/the-shot/",
  "/games/tic-tac-toe/",
  "/games/upside-down-merge/",
  "/games/who-farted/",
  "/games/who-farted/peerjs.min.js",
  "/games/word-hoot/",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/",
  "/logo.png",
  "/manifest.webmanifest",
  "/music.js",
  "/online.js",
  "/thumbs/chess.jpg",
  "/thumbs/cosmic-cupcake-cafe.jpg",
  "/thumbs/empire-rumble.jpg",
  "/thumbs/game-center.jpg",
  "/thumbs/goal-rush.jpg",
  "/thumbs/gobble-king.jpg",
  "/thumbs/halo-or-horns.jpg",
  "/thumbs/jiggle-jiggle.jpg",
  "/thumbs/karate-bot-clash.jpg",
  "/thumbs/last-splash.jpg",
  "/thumbs/lights-out-sleepover-2.jpg",
  "/thumbs/lights-out-sleepover.jpg",
  "/thumbs/mini-mayhem.jpg",
  "/thumbs/monster-board.jpg",
  "/thumbs/oakville-quest.jpg",
  "/thumbs/rise-to-the-rim.jpg",
  "/thumbs/slither-storm.jpg",
  "/thumbs/snow-scoop.jpg",
  "/thumbs/sumo-smarts.jpg",
  "/thumbs/surviver.jpg",
  "/thumbs/the-shot.jpg",
  "/thumbs/tic-tac-toe.jpg",
  "/thumbs/upside-down-merge.jpg",
  "/thumbs/who-farted.jpg",
  "/thumbs/word-hoot.jpg"
  /* FILES END */
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // One file at a time is gentler on slow connections; a missing file never breaks the rest.
    for (const url of FILES) {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) await cache.put(url, await plain(res));
      } catch (e) {}
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('funkid-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
    for (const c of await self.clients.matchAll()) c.postMessage({ type: 'funkid-offline-ready' });
  })());
});

// /games/x, /games/x/ and /games/x/index.html are all the same saved page.
function pageKey(url) {
  let p = url.pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  if (p.startsWith('/games/') && !p.endsWith('/')) p += '/';
  return p;
}

// A page that came through a redirect can't be handed back for a page load, so keep a plain copy.
async function plain(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

const offlinePage = () => new Response(
  '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>No internet</title><body style="font-family:Trebuchet MS,Verdana,sans-serif;background:#0b121e;color:#f4f0ff;text-align:center;padding:40px 20px">' +
  '<h1>📴 No internet</h1><p>This page was not saved yet. Open it once while you have internet and it will work offline next time.</p>' +
  '<p><a href="/" style="color:#ffd23f;font-size:20px;font-weight:bold">🏠 Back to FunKid Games</a></p></body>',
  { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // YouTube, analytics: leave alone
  if (url.pathname.startsWith('/api/')) {                 // live "players online" needs internet
    event.respondWith(fetch(req).catch(() => new Response('{"ok":false,"offline":true}',
      { status: 503, headers: { 'Content-Type': 'application/json' } })));
    return;
  }

  if (req.mode === 'navigate') {
    const key = pageKey(url);
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 6000); // very slow internet: use the saved page
        const res = await plain(await fetch(req, { signal: ctrl.signal }));
        clearTimeout(timer);
        if (res.ok) await cache.put(key, res.clone());
        return res;
      } catch (e) {
        return (await cache.match(key)) || (await cache.match(url.pathname)) || offlinePage();
      }
    })());
    return;
  }

  // Scripts, pictures, icons: saved copy first, refresh in the background.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(url.pathname);
    const fresh = fetch(req).then(res => {
      if (res.ok && res.type === 'basic') cache.put(url.pathname, res.clone());
      return res;
    });
    if (saved) { event.waitUntil(fresh.catch(() => {})); return saved; }
    try { return await fresh; } catch (e) { return new Response('', { status: 504 }); }
  })());
});
