/* IMACAB SST PRO — moteur de formulaires et feuilles plein écran */
'use strict';
const F = (() => {
  const sel = (o, v, vide) => H`${vide != null ? H`<option value="">${vide}</option>` : ''}${o.map(x => { const [k, l] = Array.isArray(x) ? x : [x, x]; return H`<option value="${k}" ${brut(String(k) === String(v ?? '') ? 'selected' : '')}>${l}</option>`; })}${v && !o.some(x => String(Array.isArray(x) ? x[0] : x) === String(v)) ? H`<option selected value="${v}">${v}</option>` : ''}`;
  const lig = (f, r = {}) => H`<div class="lig">${f.cols.map(c => c.t === 'area' ? H`<textarea rows="2" data-c="${c.k}" placeholder="${c.l}" aria-label="${c.l}">${r[c.k]}</textarea>` : H`<label class="mini">${c.t === 'date' ? c.l : ''}<input type="${c.t || 'text'}" data-c="${c.k}" value="${r[c.k]}" placeholder="${c.l}" aria-label="${c.l}" ${c.dl ? brut(`list="${c.dl}"`) : ''}></label>`)}<input type="hidden" data-c="_x" value="${JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k]) => !f.cols.some(c => c.k === k))))}"><button type="button" class="ib" data-a="ligMoins" aria-label="Retirer la ligne">${ic('x')}</button></div>`;
  const photo = v => v ? H`<img data-ph="${v}" alt="Photo" data-a="zoom"><button type="button" class="ib ph-x" data-a="phRetirer" aria-label="Retirer la photo">${ic('x')}</button>` : H`<label class="ph-b">${ic('camera')}<span>Ajouter une photo</span><input type="file" accept="image/*" data-phi></label>`;
  function champ(f, v) {
    if (f.t === 'titre') return H`<h3 class="f-t">${f.i ? i3(f.i) : ''}${f.l}</h3>`;
    if (f.t === 'html') return H`<div class="f plein" data-zone="${f.k}">${f.h}</div>`;
    v = v ?? f.d ?? '';
    let c;
    const id = 'f-' + f.k.replace(/\W/g, '-');
    switch (f.t) {
      case 'area': c = H`<textarea id="${id}" data-k="${f.k}" rows="${f.r || 3}" placeholder="${f.ph}">${v}</textarea>${typeof Redac === 'undefined' ? '' : Redac.sousChamp(f.k)}`; break;
      case 'sel': c = H`<select id="${id}" data-k="${f.k}">${sel(f.o, v, f.vide)}</select>`; break;
      case 'seg': c = H`<div class="seg" data-k="${f.k}" data-t="seg">${f.o.map(x => { const [k, l] = Array.isArray(x) ? x : [x, x]; return H`<button type="button" data-a="segOpt" data-v="${k}" class="${String(k) === String(v) ? 'on ' : ''}${f.c && f.c[k] || ''}">${l}</button>`; })}</div>`; break;
      case 'chips': { const s = Array.isArray(v) ? v : []; c = H`<div class="chips" data-k="${f.k}" data-t="chips">${f.o.concat(s.filter(x => !f.o.some(y => (Array.isArray(y) ? y[0] : y) === x))).map(x => { const [k, l] = Array.isArray(x) ? x : [x, x]; return H`<button type="button" data-a="chipOpt" data-v="${k}" class="chip ${s.includes(k) ? 'on' : ''}">${l}</button>`; })}</div>`; break; }
      case 'bool': return H`<label class="f bool ${f.w ? 'demi' : 'plein'}"><input type="checkbox" data-k="${f.k}" ${brut(v ? 'checked' : '')}><i></i><span>${f.l}</span></label>`;
      case 'step': c = H`<div class="step"><button type="button" data-a="pas" data-n="-1" aria-label="Moins">−</button><input id="${id}" type="number" inputmode="numeric" min="0" data-k="${f.k}" data-t="num" value="${Number(v) || 0}"><button type="button" data-a="pas" data-n="1" aria-label="Plus">+</button></div>`; break;
      case 'photo': c = H`<div class="ph" data-k="${f.k}" data-t="photo" data-v="${v}">${photo(v)}</div>`; break;
      case 'rows': c = H`<div class="rows" data-k="${f.k}" data-t="rows">${(v.length ? v : [{}]).map(r => lig(f, r))}</div><button type="button" class="b fin" data-a="ligPlus" data-f="${f.k}">${ic('plus')} ${f.add || 'Ajouter une ligne'}</button>${typeof Redac === 'undefined' ? '' : Redac.sousChamp(f.k)}`; break;
      default: c = H`<input id="${id}" type="${f.t || 'text'}" data-k="${f.k}" value="${v}" placeholder="${f.ph}" ${brut(f.dl ? `list="${f.dl}"` : '')} ${brut(f.im ? `inputmode="${f.im}"` : '')} autocomplete="off">`;
    }
    return H`<div class="f ${f.w ? 'demi' : 'plein'}" data-f="${f.k}"><label for="${id}">${f.l}${f.req ? H`<b class="req">*</b>` : ''}</label>${c}${f.aide ? H`<small>${f.aide}</small>` : ''}</div>`;
  }
  const lireLig = l => { const o = {}; $$('[data-c]', l).forEach(i => { if (i.dataset.c === '_x') Object.assign(o, JSON.parse(i.value || '{}')); else o[i.dataset.c] = i.value.trim(); }); return o; };
  function lire(el, base) {
    const o = clone(base || {});
    $$('[data-k]', el).forEach(c => {
      const k = c.dataset.k; let v;
      switch (c.dataset.t) {
        case 'seg': v = ($('.on', c) || { dataset: { v: '' } }).dataset.v; break;
        case 'chips': v = $$('.on', c).map(b => b.dataset.v); break;
        case 'num': v = Number(c.value) || 0; break;
        case 'photo': v = c.dataset.v; break;
        case 'rows': v = $$('.lig', c).map(lireLig).filter(r => Object.entries(r).some(([a, b]) => b && !/^(date|ecartId)/.test(a))); break;
        default: v = c.type === 'checkbox' ? c.checked : c.value.trim();
      }
      const p = k.split('.'); let t = o; while (p.length > 1) { const a = p.shift(); t = t[a] = t[a] || {}; } t[p[0]] = v;
    });
    return o;
  }
  const val = (o, k) => k.split('.').reduce((a, b) => a == null ? a : a[b], o);
  return { champ, lire, lig, photo, sel, rendre: (fs, r) => H`<div class="form">${fs.filter(Boolean).map(f => champ(f, f.k ? val(r, f.k) : null))}</div>` };
})();

/* Feuilles empilées, compatibles avec le bouton Retour d'Android */
const Feuille = (() => {
  const pile = [];
  function ouvrir({ titre, sous = '', icone, corps, pied = '', classe = '', brouillon, champs, base, pret, fermer, protege, modif }) {
    const _sig = String(titre) + '|' + String(sous); const _top = pile[pile.length - 1];
    if (_top && _top._sig === _sig) return _top; // n'empile pas deux fois la même feuille (double-clic) : une seule ouverture, un seul retour
    const deja = pile.findIndex(x => x._sig === _sig && !x.sale); if (deja >= 0 && !pile.slice(deja).some(x => x.sale)) { while (pile.length > deja) { pile[pile.length - 1].ok = true; retirer(); } history.replaceState({ f: deja + 1 }, ''); var rempl = true; } // fiche déjà ouverte plus bas : on y revient au lieu d'empiler
    const el = document.createElement('section'); el.className = 'feuille ' + classe; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', String(titre));
    el.innerHTML = H`<header class="fe-h"><button class="ib" data-a="fermer" aria-label="Retour">${ic('back')}</button><div class="fe-ti"><b>${titre}</b><small>${sous}</small></div>${icone ? i3(icone) : ''}</header><div class="fe-c">${corps}</div>${pied ? H`<footer class="fe-p">${pied}</footer>` : ''}`;
    document.body.append(el); joueIcone($('.fe-h .i3', el)); const f = { el, champs, base, brouillon, fermer, sale: false, protege, lire: () => F.lire($('.fe-c', el), base), maj: c => { $('.fe-c', el).innerHTML = String(c); Photos.brancher(el); } };
    f._sig = _sig; pile.push(f); if (!rempl) history.pushState({ f: pile.length }, ''); document.body.classList.add('bloque'); requestAnimationFrame(() => el.classList.add('in')); Photos.brancher(el);
    let t; const noter = () => { f.sale = true; if (brouillon) { clearTimeout(t); t = setTimeout(() => { if (pile.includes(f)) Base.brouillon(brouillon, f.lire()); }, 500); } }; f.noter = noter;
    el.addEventListener('input', noter); el.addEventListener('change', noter); // Fiche déjà enregistrée et modifiée : on demande confirmation avant d'écrire.
    f.modif = modif; el.addEventListener('click', async e => { const b = e.target.closest('[data-x=ok]'); if (!b || !f.modif || !f.sale || f.oui) return; e.stopImmediatePropagation(); e.preventDefault(); if (!await choisir('Êtes-vous sûr de vouloir modifier cette fiche ?', [{ l: 'Oui, enregistrer les modifications', v: 1, c: 'or', i: 'check' }])) return; f.oui = true; b.click(); f.oui = false; }, true);
    if (pret) pret(f); return f;
  }
  function retirer() { const f = pile.pop(); if (!f) return; f.el.classList.remove('in'); setTimeout(() => f.el.remove(), 230); if (!pile.length) document.body.classList.remove('bloque'); if (f.fermer) f.fermer(); }
  /* Chaque entrée d'historique note combien de fiches étaient ouvertes (f) : on ferme jusqu'à ce nombre, et une entrée dont la fiche n'existe plus est sautée. */
  addEventListener('popstate', () => {
    if (window.enTransit || Calques.retour()) return; const n = (history.state || {}).f || 0; if (pile.length < n || (n && pile.length === n)) return history.back(); if (pile.length === n) return;
    const f = pile[pile.length - 1]; if (f.protege && f.sale && !f.ok) { history.pushState({ f: pile.length }, ''); choisir('Quitter sans enregistrer ?', [{ l: 'Quitter', v: 1, c: 'rougeb' }]).then(c => { if (c) { f.ok = true; reculer(); } }); return; }
    while (pile.length > n) retirer();
  });
  const reculer = () => history.go(-1 - ((history.state || {}).calque || 0));
  return { ouvrir, haut: () => pile[pile.length - 1], n: () => pile.length, fermer(ok) { const f = pile[pile.length - 1]; if (!f) return; if (ok) { f.ok = true; if (f.brouillon) Base.brouillon(f.brouillon, null); } reculer(); }, toutFermer() { while (pile.length) { pile[pile.length - 1].ok = true; retirer(); } } };
})();

const choisir = (titre, opts) => new Promise(ok => { const d = document.createElement('div'); d.className = 'choix'; d.innerHTML = H`<div class="choix-c" role="dialog" aria-label="${titre}"><b>${titre}</b>${opts.map((o, i) => H`<button class="b ${o.c || ''}" data-i="${i}">${o.i ? ic(o.i) : ''}${o.l}</button>`)}<button class="b fin" data-i="-1">Annuler</button></div>`; d.onclick = e => { const b = e.target.closest('[data-i]'); if (b || e.target === d) { d.remove(); ok(b ? (opts[b.dataset.i] || {}).v ?? null : null); } }; document.body.append(d); });
/* Toute demande de photo, partout : appareil photo ou galerie, au choix. Sur ordinateur, le sélecteur de fichiers s'ouvre directement. */
document.addEventListener('click', async e => {
  let i = e.target; if (!(i instanceof HTMLInputElement) || i.type !== 'file' || !/^(image|video)\//.test(i.accept) || i._choisi || !matchMedia('(pointer:coarse)').matches) return;
  e.preventDefault(); e.stopPropagation(); if ($('.choix')) return; const film = /^video/.test(i.accept), marque = i.outerHTML;
  const v = await choisir(film ? 'Ajouter une vidéo' : 'Ajouter une photo', [{ l: film ? 'Filmer maintenant' : 'Prendre une photo', v: 'cam', i: 'camera', c: 'or' }, { l: 'Choisir dans la galerie', v: 'gal', i: 'image', c: 'fin' }]); if (!v) return;
  if (!i.isConnected) i = $$('input[type=file]').find(x => x.outerHTML === marque) || i;
  v === 'cam' ? i.setAttribute('capture', 'environment') : i.removeAttribute('capture'); i._choisi = true; try { i.click(); } finally { i._choisi = false; i.removeAttribute('capture'); }
}, true);
const demander = (titre, ph, im = 'text') => new Promise(ok => { const d = document.createElement('div'); d.className = 'choix'; d.innerHTML = H`<form class="choix-c" role="dialog" aria-label="${titre}"><b>${titre}</b><input type="${im === 'date' ? 'date' : 'text'}" placeholder="${ph}" inputmode="${im === 'date' ? 'none' : im}" aria-label="${titre}" autocomplete="off" required><button class="b or">Valider</button><button type="button" class="b fin">Annuler</button></form>`; const fin = v => { d.remove(); ok(v); }; $('form', d).onsubmit = e => { e.preventDefault(); fin($('input', d).value.trim()); }; $('[type=button]', d).onclick = () => fin(''); document.body.append(d); $('input', d).focus(); });

/* Bouton Retour du téléphone : il ferme d'abord la fenêtre ouverte par-dessus (menu +, question, photo, scanner, filtre), jamais la page derrière. */
const Calques = (() => {
  const CAL = '.choix:not(.rec), .zoom, .vs, .scan', ouverts = new Map(), natif = 'CloseWatcher' in window;
  const fermer = d => { if (d.surFermer) return d.surFermer(); const b = d.matches('.choix') ? d.querySelector('[data-i="-1"], [data-r="x"], form [type=button]') : d.querySelector('[data-s=x], [data-v=x]'); if (b) b.click(); else d.click(); if (d.isConnected && d.matches('.zoom')) d.remove(); };
  const suivre = d => {
    if (ouverts.has(d)) return; let w = null; if (natif) { try { w = new CloseWatcher(); w.onclose = () => { ouverts.delete(d); if (d.isConnected) fermer(d); if (d.isConnected) suivre(d); }; } catch { w = null; } }
    if (!w) { const s = history.state || {}, libre = s.calque && ![...ouverts.values()].some(x => !x.w); if (!libre) history.pushState({ f: s.f || 0, calque: (s.calque || 0) + 1 }, ''); } ouverts.set(d, { w, t: Date.now() });
  };
  const oublier = n => { const x = ouverts.get(n); if (!x) return; ouverts.delete(n); if (x.w) x.w.destroy(); };
  new MutationObserver(l => l.forEach(m => { m.addedNodes.forEach(n => n.nodeType === 1 && n.matches(CAL) && suivre(n)); m.removedNodes.forEach(oublier); })).observe(document.body, { childList: true });
  /* Sans CloseWatcher : le retour d'historique ferme la fenêtre du dessus. Vrai si c'est fait. */
  const retour = () => { const d = [...ouverts].filter(([n, x]) => !x.w && n.isConnected).map(x => x[0]).pop(); if (!d) return false; ouverts.delete(d); fermer(d); if (d.isConnected) suivre(d); return true; };
  /* Changement de page : rien ne reste ouvert par-dessus. Une fenêtre qui vient juste de s'ouvrir appartient à la nouvelle page. */
  return { suivre, oublier, retour, tout: () => [...ouverts].forEach(([n, x]) => { if (Date.now() - x.t > 150 && n.isConnected) fermer(n); }) };
})();
