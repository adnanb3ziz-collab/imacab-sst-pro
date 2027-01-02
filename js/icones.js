/* Icônes IMACAB SST PRO : objets réalistes. Toucher = l'objet bouge ; glisser le doigt = il tourne. */
(() => {
  // Toucher une carte fait jouer son icône ; ouvrir une page ou une fiche aussi.
  const pl = {}, planche = o => pl[o] = pl[o] || (() => { const i = new Image(); i.src = `${ICO}${o}-a.webp`; return i.decode().then(() => i.src, e => { delete pl[o]; throw e; }); })();
  const image = (s, k) => { s._k = k; s.style.setProperty('--x', k % 6); s.style.setProperty('--y', Math.floor(k / 6)); };
  const calme = matchMedia('(prefers-reduced-motion:reduce)');
  const anime = s => { if (calme.matches) return; planche(s.dataset.o).then(u => { if (!s.isConnected) s = document.querySelector(`#vue .ent .r3[data-o=${s.dataset.o}]`); if (!s || s._t) return; s.style.setProperty('--a', `url(${u})`); s.classList.remove('r3-joue', 'r3-main'); void s.getBoundingClientRect(); s.classList.add('r3-joue'); }).catch(() => { }); };
  document.addEventListener('animationend', e => { if (e.animationName === 'objy') e.target.classList.remove('r3-joue'); });
  /* Glisser le doigt sur l'objet le fait tourner image par image, sans ouvrir la page. */
  let tenu = null, glisse = 0;
  document.addEventListener('pointerdown', e => { const s = e.target.closest('.r3'); tenu = s && { s, x: e.clientX }; }, { passive: true, capture: true });
  document.addEventListener('pointermove', e => { if (!tenu || !e.buttons || calme.matches) return; const d = e.clientX - tenu.x, s = tenu.s; if (!s._t) { if (Math.abs(d) < 9) return; s._t = true; planche(s.dataset.o).then(u => { s.style.setProperty('--a', `url(${u})`); s.classList.remove('r3-joue'); s.classList.add('r3-main'); }).catch(() => { }); } image(s, ((Math.round(d / 7) % 24) + 24) % 24); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { const s = tenu && tenu.s; tenu = null; if (!s || !s._t) return; if (t === 'pointerup') glisse = Date.now(); const h = setInterval(() => { const k = s._k; if (!k || !s.isConnected) { clearInterval(h); s._t = false; s.classList.remove('r3-main'); image(s, 0); } else image(s, k > 11 ? (k + 1) % 24 : k - 1); }, 32); }, { passive: true }));
  document.addEventListener('click', e => { if (glisse && Date.now() - glisse < 350) { glisse = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('dragstart', e => { if (tenu) e.preventDefault(); });
  const joue = s => { if (!s) return; anime(s); };
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.i3,.mod,.ligne,.rang,.act,.hero,.lgn,.dm,.picg button,.picl span'); if (b) (b.matches('.i3') ? [b] : b.querySelectorAll('.i3')).forEach(joue); }, { passive: true });
  if (matchMedia('(hover:hover)').matches) document.addEventListener('pointerover', e => { const b = e.target.closest('.mod'); if (b && !b.contains(e.relatedTarget)) joue(b.querySelector('.i3')); });
  window.joueIcone = joue;
})();
