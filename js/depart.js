/* Ouverture : le logo d'Android devient celui de l'application, une seule fois par lancement. Il s'efface quand la page est prête. */
(() => {
  const s = document.getElementById('splash'); if (!s) return;
  let deja = false; try { deja = sessionStorage.getItem('sst_ouvert') === '1'; sessionStorage.setItem('sst_ouvert', '1'); } catch { }
  if (deja) return s.remove();
  const t0 = performance.now(), prete = () => document.body.dataset.etat === 'app' ? document.getElementById('vue').childElementCount : (document.getElementById('porte') || {}).childElementCount;
  /* Le logo suit le doigt ; un toucher relance les flèches. */
  let duree = 2850, doigt = 0; const d = s.querySelector('.sp-d'), pencher = e => { const r = d.getBoundingClientRect(), b = (v, m) => Math.max(-m, Math.min(m, v)); d.style.transform = `rotateY(${b((e.clientX - r.x - r.width / 2) / 4, 34)}deg) rotateX(${b((r.y + r.height / 2 - e.clientY) / 5, 26)}deg) scale(1.06)`; };
  const lacher = () => { if (!doigt) return; doigt = 0; d.style.transform = ''; duree = Math.max(duree, performance.now() - t0 + 700); };
  s.addEventListener('pointerdown', e => { doigt = 1; pencher(e); const t = performance.now() - t0; if (t > 1900) { s.querySelectorAll('.sp-f,.sp-t').forEach(x => x.getAnimations().forEach(a => { a.currentTime = a.effect.getTiming().delay; a.play(); })); duree = t + 1300; } });
  s.addEventListener('pointermove', e => { if (doigt) pencher(e); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => s.addEventListener(n, lacher));
  let fini = 0; const fin = () => { if (fini) return; fini = 1; s.classList.add('fin'); setTimeout(() => s.remove(), 650); };
  const voir = () => { const t = performance.now() - t0; if ((t > duree && !doigt && prete()) || t > 12000) requestAnimationFrame(() => requestAnimationFrame(fin)); else setTimeout(voir, 80); }; voir();
})();
