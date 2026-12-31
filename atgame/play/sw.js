// Only a shelf to read from when there's no signal. The page puts things on it (caches 'trail-play').
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  const kept = async () => (await caches.open('trail-play')).match(q, { ignoreSearch: true });
  if (q.mode === 'navigate') { const late = new Promise((_, no) => setTimeout(no, 5000)); e.respondWith(Promise.race([fetch(q), late]).catch(async () => (await kept()) || fetch(q))); } else e.respondWith(kept().then(r => r || fetch(q))); });
