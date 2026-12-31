/* IMACAB SST PRO — hors ligne. Changez VERSION à chaque mise à jour. */
const VERSION = 'sst-pro-2.3.0';
const F = ['./', 'index.html', 'js/jsqr.min.js', 'config.js', 'css/style.css', 'manifest.json', 'formation.html', 'js/qrcode.js', 'js/moteur.js', 'js/icones.js', 'js/noyau.js', 'js/formes.js', 'js/vues.js', 'js/actions.js', 'js/assistant.js', 'js/lecture.js', 'js/plus.js', 'js/guide.js', 'js/app.js', 'js/academie.js', 'js/modeles.js', 'js/jszip.min.js', 'js/docx-preview.min.js', 'assets/doc-serif-regular.woff2', 'assets/doc-serif-bold.woff2', 'assets/doc-serif-italic.woff2', 'assets/doc-serif-bolditalic.woff2', 'assets/doc-sans-regular.woff2', 'assets/doc-sans-bold.woff2', 'assets/doc-sans-italic.woff2', 'assets/doc-sans-bolditalic.woff2', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/onest-latin.woff2', 'assets/onest-latin-ext.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sst-pro-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /chef\.(html|js)$/.test(u.pathname)) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const net = fetch(e.request).then(r => { if (r.ok && !u.search) c.put(e.request, r.clone()); return r; });
    if (/\.(html|js)$|\/$/.test(u.pathname) && !/modeles|academie|min\.js/.test(u.pathname)) return Promise.race([net, new Promise((_, k) => setTimeout(k, 3500))]).catch(async () => (await c.match(e.request, { ignoreSearch: true })) || net);
    const h = await c.match(e.request, { ignoreSearch: true }); if (h) { net.catch(() => { }); return h; } return net;
  }));
});
