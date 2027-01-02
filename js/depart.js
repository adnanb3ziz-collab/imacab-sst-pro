/* Ouverture : le logo d'Android devient celui de l'application, une seule fois par lancement. Il s'efface quand la page est prête. */
(() => {
  const s = document.getElementById('splash'); if (!s) return;
  let deja = false; try { deja = sessionStorage.getItem('sst_ouvert') === '1'; sessionStorage.setItem('sst_ouvert', '1'); } catch { }
  if (deja) return s.remove();
  const t0 = performance.now(), prete = () => document.body.dataset.etat === 'app' ? document.getElementById('vue').childElementCount : (document.getElementById('porte') || {}).childElementCount;
  let fini = 0; const fin = () => { if (fini) return; fini = 1; s.classList.add('fin'); setTimeout(() => s.remove(), 650); };
  const voir = () => { const t = performance.now() - t0; if ((t > 2300 && prete()) || t > 12000) requestAnimationFrame(() => requestAnimationFrame(fin)); else setTimeout(voir, 80); }; voir();
})();
