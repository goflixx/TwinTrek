// pages always load from the network so updates show at once
// if that fails, show our own screen, not Chrome's error page with the address
const retry = () => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>TwinTrek</title><body style="margin:0;position:fixed;inset:0;display:grid;place-content:center;gap:12px;text-align:center;background:linear-gradient(#0c2555,#356aa8,#1d4256);color:#fff;font-family:sans-serif"><p>Cannot connect. Check your internet.</p><button onclick="location.reload()" style="padding:12px 24px">Try again</button>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
// server still starting: keep a loading screen and try again by itself
const waking = () => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>TwinTrek</title><body style="margin:0;position:fixed;inset:0;display:grid;place-content:center;background:linear-gradient(#0c2555,#356aa8,#1d4256);color:#fff;font-family:sans-serif">Loading…<script>setTimeout(()=>location.reload(),3000)</script>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
// the last home page is saved, so leaving a level without internet still opens the game
const saved = 'tt-page';
self.addEventListener('install', e => e.waitUntil(caches.open(saved).then(c => c.add('/')).catch(() => {})));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const home = new URL(e.request.url).pathname === '/';
  e.respondWith(fetch(e.request).then(r => {
    if (home && r.ok) { const copy = r.clone(); e.waitUntil(caches.open(saved).then(c => c.put('/', copy))); }
    return r.status >= 502 ? waking() : r;
  }).catch(async () => (home && await caches.match('/')) || (navigator.onLine ? waking() : retry())));
});
