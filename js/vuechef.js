/* IMACAB SST PRO — Vue du chef : sa vraie page (chef.html) dans un cadre, avec les données de l'application ouverte. Ni code, ni scan, ni trace dans le journal. */
'use strict';
const VueChef = (() => {
  const INTERDIT = ['soinsInternes', 'rapportsFo04', 'config']; let m = '', large = false;
  /* Le cadre vient chercher ici ses données, tant que l'admin est connecté. Mêmes exclusions que le serveur pour les données de santé. */
  window.apercuChef = () => {
    if (!admin() || document.body.dataset.etat !== 'app') return null; const cols = {}; COLS.filter(c => !INTERDIT.includes(c)).forEach(c => cols[c] = Object.fromEntries(D()[c].map(r => [r.id, r]))); cols.config = Object.fromEntries(D().config.map(r => [r.id, r]));
    return { cols, photo: r => Photos.lire(r) };
  };
  function cadre() {
    const z = $('#vc-z'); if (!z) return; z.className = 'vc-z' + (large ? ' large' : ''); z.innerHTML = navigator.onLine || Base.demo ? H`<iframe id="vc-f" title="Page du chef" src="chef.html?apercu=1${m ? '&m=' + encodeURIComponent(m) : ''}"></iframe>` : vide('chef', 'Connexion nécessaire', 'La page du chef se charge avec le réseau.');
    $$('.vc-t [data-l]').forEach(b => b.classList.toggle('on', (b.dataset.l === '1') === large));
  }
  function monter(x) {
    const y = x && machines().find(q => memeM(q.m, x)); m = y ? y.m : ''; $('#vc').innerHTML = H`<header class="vc-h"><button class="cl-r" data-vc="sortir" aria-label="Fermer la vue du chef">${ic('back')}</button><b>Vue du chef</b><select aria-label="Page à voir">${F.sel([['', 'KPI Général'], ...machines().map(q => [q.m, q.m])], m)}</select><div class="vc-t"><button data-vc="l" data-l="0">Téléphone</button><button data-vc="l" data-l="1">Ordinateur</button></div><button class="cl-r" data-vc="maj" aria-label="Recharger">${ic('sync')}</button></header><div id="vc-z"></div>`;
    $('#vc select').onchange = e => { m = e.target.value; cadre(); }; $('#vc').onclick = e => { const b = e.target.closest('[data-vc]'); if (!b) return; if (b.dataset.vc === 'sortir') retour(); else { if (b.dataset.vc === 'l') large = b.dataset.l === '1'; cadre(); } }; cadre();
  }
  return { monter };
})();
Vues.vuechef = () => H`<div id="vc"></div>`;
