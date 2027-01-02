/* IMACAB SST PRO — hors ligne. Changez VERSION à chaque mise à jour. */
const VERSION = 'sst-pro-2.22.0';
// Les objets 3D changent rarement : gardés d'une version à l'autre, l'image au repos d'abord.
const OBJ = 'sst-objets-1', REPOS = ['excel', 'bon', 'ecart', 'enquete', 'rapport', 'permis', 'prevention', 'soins', 'pilotage', 'organes', 'palans', 'avant', 'machine', 'accident', 'guide', 'qr', 'bilan', 'dossier', 'vuechef', 'regl', 'cle', 'ampoule', 'scanner', 'lire', 'criteres', 'journal', 'equipeN', 'casque', 'hauteur', 'feu', 'harnais', 'consignation', 'chimique', 'nettoyage', 'abc', 'co2', 'classed', 'chariot', 'ria', 'pia', 'coeur', 'electrique', 'loi', 'iso', 'quiz', 'formation', 'protege', 'alerte2', 'secouriste', 'pansement', 'radio', 'glaciere', 'poche', 'azote', 'corbeille', 'sgh01', 'sgh02', 'sgh03', 'sgh04', 'sgh05', 'sgh06', 'sgh07', 'sgh08', 'sgh09'].map(x => `assets/ico/${x}.webp`);
const VIDEOS = 'sst-videos-2';
const F = ['./', 'index.html', 'js/jsqr.min.js', 'config.js', 'css/app.css', 'manifest.json', 'formation.html', 'js/qrcode.js', 'js/moteur.js', 'js/icones.js', 'js/noyau.js', 'js/formes.js', 'js/apercu.js', 'js/vues.js', 'js/actions.js', 'js/assistant.js', 'js/lecture.js', 'js/plus.js', 'js/bilan.js', 'js/pptxgen.min.js', 'js/secours.js', 'js/guide.js', 'js/classeur.js', 'js/vuechef.js', 'js/app.js', 'js/academie.js', 'js/modeles.js', 'js/jszip.min.js', 'js/docx-preview.min.js', 'assets/doc-serif-regular.woff2', 'assets/doc-serif-bold.woff2', 'assets/doc-serif-italic.woff2', 'assets/doc-serif-bolditalic.woff2', 'assets/doc-sans-regular.woff2', 'assets/doc-sans-bold.woff2', 'assets/doc-sans-italic.woff2', 'assets/doc-sans-bolditalic.woff2', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/onest-latin.woff2', 'assets/onest-latin-ext.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.open(OBJ).then(async c => { const n = []; for (const u of REPOS) if (!await c.match(u)) n.push(u); await c.addAll(n); }).catch(() => { })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => (x.startsWith('sst-pro-') && x !== VERSION) || (x.startsWith('sst-videos-') && x !== VIDEOS)).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Vidéos : gardées à part, avec lecture par morceaux (le lecteur demande des « Range »). */
async function video(req) {
  const c = await caches.open(VIDEOS); let r = await c.match(req.url.split('?')[0]);
  if (!r) { r = await fetch(req.url); if (r.status !== 200) return r; await c.put(req.url.split('?')[0], r.clone()); }
  const g = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); if (!g) return r;
  const b = await r.arrayBuffer(), d = +g[1], f = g[2] ? Math.min(+g[2], b.byteLength - 1) : b.byteLength - 1; if (d >= b.byteLength) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(d, f + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'video/mp4', 'Content-Length': f - d + 1, 'Content-Range': `bytes ${d}-${f}/${b.byteLength}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /chef\.(html|js)$/.test(u.pathname)) return;
  if (/\/(videos|voix)\//.test(u.pathname)) return e.respondWith(video(e.request));
  if (/\/assets\/ico\//.test(u.pathname)) return e.respondWith(caches.open(OBJ).then(async c => { const h = await c.match(e.request); if (h) return h; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }));
  e.respondWith(caches.open(VERSION).then(async c => {
    const net = fetch(e.request).then(r => { if (r.ok && !u.search) c.put(e.request, r.clone()); return r; });
    if (/\.(html|js|css)$|\/$/.test(u.pathname) && !/modeles|academie|min\.js/.test(u.pathname)) return Promise.race([net, new Promise((_, k) => setTimeout(k, 3500))]).catch(async () => (await c.match(e.request, { ignoreSearch: true })) || net);
    const h = await c.match(e.request, { ignoreSearch: true }); if (h) { net.catch(() => { }); return h; } return net;
  }));
});
