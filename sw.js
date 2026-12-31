/* IMACAB SST PRO — hors ligne. Changez VERSION à chaque mise à jour. */
const VERSION = 'sst-pro-1.1.0';
const F = ['./', 'index.html', 'js/jsqr.min.js', 'config.js', 'css/style.css', 'manifest.json', 'formation.html', 'js/qrcode.js', 'js/moteur.js', 'js/noyau.js', 'js/formes.js', 'js/vues.js', 'js/actions.js', 'js/guide.js', 'js/app.js', 'js/academie.js', 'js/modeles.js', 'js/jszip.min.js', 'js/docx-preview.min.js', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/onest-latin.woff2', 'assets/onest-latin-ext.woff2', 'assets/i3d/academie.webp', 'assets/i3d/ameliorations.webp', 'assets/i3d/bilan.webp', 'assets/i3d/cadenas.webp', 'assets/i3d/casque.webp', 'assets/i3d/chimique.webp', 'assets/i3d/cloture.webp', 'assets/i3d/consignation.webp', 'assets/i3d/corbeille.webp', 'assets/i3d/ecart.webp', 'assets/i3d/excel.webp', 'assets/i3d/extincteur.webp', 'assets/i3d/fo02.webp', 'assets/i3d/fo04.webp', 'assets/i3d/fo21.webp', 'assets/i3d/formation.webp', 'assets/i3d/harnais.webp', 'assets/i3d/hauteur.webp', 'assets/i3d/historique.webp', 'assets/i3d/kpi.webp', 'assets/i3d/machines.webp', 'assets/i3d/nettoyage.webp', 'assets/i3d/organes.webp', 'assets/i3d/palans.webp', 'assets/i3d/permis.webp', 'assets/i3d/plans.webp', 'assets/i3d/preuves.webp', 'assets/i3d/qr.webp', 'assets/i3d/reglages.webp', 'assets/i3d/soins.webp', 'assets/i3d/tournee.webp'];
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
