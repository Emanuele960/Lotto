// Cambia il numero di versione quando aggiorni l'app
const C = 'lotti-v1';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const SDK = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(async c => {
    await c.addAll(CORE);
    await Promise.all(SDK.map(u => fetch(u).then(r => r.ok && c.put(u, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Il traffico verso Firestore e l'accesso lo gestisce Firebase stesso
  if (/firestore|identitytoolkit|securetoken|firebaseinstallations|google-analytics/.test(u.hostname)) return;

  // Pagina: apre subito la copia salvata e la aggiorna in background
  if (r.mode === 'navigate') {
    e.respondWith(caches.open(C).then(async c => {
      const hit = await c.match('./index.html');
      const net = fetch(r).then(res => { if (res.ok) c.put('./index.html', res.clone()); return res; });
      return hit || net.catch(() => new Response('Offline', { status: 503 }));
    }));
    return;
  }

  // Altri file (icone, SDK Firebase, font): prima la cache, poi la rete
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  })));
});
