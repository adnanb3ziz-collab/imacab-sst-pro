/* IMACAB SST PRO — démarrage, connexion, navigation */
'use strict';
const Etat = { date: jour(), poste: posteActuel(), mois: jour().slice(0, 7), annee: '', zone: '', rech: '', fz: '', tri: '', n: 30, qz: '', k: { an: '', mo: '', z: '', m: '', g: '', c: '', n: '', s: '', st: '', cat: '', du: '', au: '' }, fo: false, pf: { t: '', s: '', p: '', e: '', m: '' }, fil: {}, page: '', dets: [], og: new Set(), sel: null, se: 'statut', mq: '', vis: [] };
const NAV = { admin: [['accueil', 'Accueil', '#/'], ['terrain', 'Terrain', '#/terrain'], null, ['ecarts', 'Écarts', '#/ecarts'], ['kpi', 'Pilotage', '#/kpi'], ['reglages', 'Réglages', '#/reglages']], chef: [] };
/* Le chef a sa propre page : la machine scannée et le KPI Général, rien d’autre. */
const VUES_CHEF = ['kpi', 'machines'];
const bascule = v => H`<div class="bascule"><a href="#/machines/${encodeURIComponent(Etat.mq)}" class="${v === 'machines' ? 'on' : ''}" ${brut(Etat.mq ? '' : 'hidden')}>${ic('terrain')}<span>${Etat.mq}</span></a><a href="#/kpi" class="${v === 'kpi' ? 'on' : ''}">${ic('kpi')}<span>KPI Général</span></a><button data-a="verrou" aria-label="Verrouiller">${ic('lock')}</button></div>${Etat.mq ? '' : H`<p class="astuce">Scannez le QR d’une machine pour voir sa fiche.</p>`}`;
/* Date et poste suivent l'heure tant qu'on ne les a pas changés à la main. */
let autoD = Etat.date, autoP = Etat.poste; const estAuto = () => Etat.date === autoD && Etat.poste === autoP;
function suivreHeure(force) { const a = force || estAuto(); autoD = jour(); autoP = posteActuel(); if (a && (Etat.date !== autoD || Etat.poste !== autoP)) { Etat.date = autoD; Etat.poste = autoP; return true; } return false; }
setInterval(() => { if (suivreHeure() && !Feuille.n() && document.body.dataset.etat === 'app' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) rendre(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && suivreHeure() && !Feuille.n() && document.body.dataset.etat === 'app') rendre(); });
function themer() { const t = localStorage.getItem('pro_theme') || 'auto'; document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair') : t; }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themer);
function route() { const [p, q] = (location.hash.replace(/^#\/?/, '') || (Base.role === 'chef' ? Etat.mq ? 'machines/' + encodeURIComponent(Etat.mq) : 'kpi' : 'accueil')).split('?'); const s = p.split('/').map(decodeURIComponent); return { v: s[0], p: s.slice(1), q: Object.fromEntries(new URLSearchParams(q || '')) }; }
let derniere = '';
function rendre() {
  if (document.body.dataset.etat !== 'app') return; let { v, p, q } = route(); if (!Object.hasOwn(Vues, v) || /^[tk]_|^(mensuel|machine)$/.test(v) || (Base.role === 'chef' && (!VUES_CHEF.includes(v) || (v === 'machines' && !p[0])))) { v = Base.role === 'chef' ? 'kpi' : 'accueil'; p = []; }
  if (v !== Etat.page) { Etat.page = v; Etat.fil = {}; Etat.fz = ''; for (const k in Etat.pf) Etat.pf[k] = ''; }
  const c = location.hash, mem = c === derniere; if (!mem) { Etat.n = 30; Etat.rech = ''; } derniere = c; const y = scrollY;
  document.body.dataset.vue = v; if (v === 'classeur' && $('#cls')) return Classeur.maj(); if (v === 'vuechef' && $('#vc-f')) { const w = $('#vc-f').contentWindow; if (w && w.apercuMaj) w.apercuMaj(); return; }
  Etat.dets = []; $('#vue').innerHTML = (Base.role === 'chef' ? String(bascule(v)) : '') + String(Vues[v](p, q)) + listes(); Photos.brancher($('#vue')); if (!mem) { scrollTo(0, 0); $('#vue').classList.remove('entre'); void $('#vue').offsetWidth; $('#vue').classList.add('entre'); } else { $('#vue').classList.remove('entre'); scrollTo(0, y); } $$('#vue .chips .on').forEach(x => { const c = x.parentNode; if (c.scrollWidth > c.clientWidth) c.scrollLeft = x.offsetLeft - c.offsetLeft - 40; }); if (v === 'classeur') Classeur.monter(); if (v === 'vuechef') VueChef.monter(p[0]);
  $$('#nav a').forEach(a => { const on = a.dataset.v === v || (a.dataset.v === 'accueil' && Base.role === 'chef' && v === 'machines'); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const og = $('#vue .ong .on'); if (og) og.parentNode.scrollLeft = og.offsetLeft - 60;
  if (v === 'kpi' && !mem && !matchMedia('(prefers-reduced-motion: reduce)').matches) $$('.pupitre b').forEach(compter);
  $('#retour').hidden = CHEF || v === 'accueil';
  const b = D().ecarts.filter(ouvert).length, bd = $('#nav [data-v=ecarts] i'); if (bd) { bd.textContent = b || ''; bd.hidden = !b; }
}
function etatSync() { const e = Base.etat, n = Base.enAttente(), b = $('#sync'); if (!b) return; const t = Base.demo && CHEF ? ['À jour', 'ok', ''] : Base.demo ? ['Découverte', 'off', 'info'] : { ok: ['À jour', 'ok', ''], attente: ['En attente', 'sync', 'att'], envoi: ['Envoi', 'sync', 'env'], hors: [n ? `${n} à envoyer` : 'Hors ligne', 'off', 'att'], session: ['Reconnexion', 'lock', 'ko'] }[e]; b.className = 'sync ' + t[2]; b.innerHTML = H`${ic(t[1])}<span>${t[0]}</span>`; }
Base.surChange(t => { if (t === 'etat') { if (Base.etat === 'ok' && typeof corrigerGroupes === 'function') { corrigerGroupes(); corrigerPhotos(); fixerLiens(); corrigerBons(); corrigerDoubles(); } return etatSync(); } if (t === 'session') return reconnecter(); if (t === 'distant' && ((document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) && !Feuille.n())) return; rendre(); });

/* ── Navigation et événements ── */
/* ── Navigation : une seule page ouverte au-dessus de l'Accueil ──
   Passer d'une page à l'autre par la barre du bas ou le menu + remplace la page quittée ; changer d'onglet ou de filtre aussi. Retour ramène donc à l'Accueil, puis sort.
   Ouvrir un détail depuis une page (une machine, une liste) s'empile : Retour revient à cette page. */
const pageDe = u => { const i = u.indexOf('#'), h = i < 0 ? '' : u.slice(i); return h.length < 3 ? '#/' : h; }, NAVI = window.navigation && navigation.entries ? navigation : null; window.enTransit = false;
async function voyager(cle) { window.enTransit = true; try { await NAVI.traverseTo(cle).finished; } catch { } window.enTransit = false; }
async function allerA(h) {
  const ici = pageDe(location.href); if (h === ici) return scrollTo({ top: 0, behavior: 'smooth' }); if (!NAVI) return ici === '#/' ? void (location.hash = h) : location.replace(h);
  const L = NAVI.entries(), i = NAVI.currentEntry.index; let k = i; while (k >= 0 && pageDe(L[k].url) !== '#/') k--; while (k > 0 && pageDe(L[k - 1].url) === '#/') k--;
  if (k < 0) return location.replace(h); if (h === '#/') { await voyager(L[k].key); return arriver(); } if (ici === '#/') return void (location.hash = h); if (i - k > 1) await voyager(L[k + 1].key); location.replace(h); if (pageDe(location.href) === h) arriver();
}
function retour() {
  if (!NAVI) return history.length > 1 ? history.back() : void (location.hash = '#/'); const L = NAVI.entries(), ici = pageDe(location.href); let k = NAVI.currentEntry.index - 1; while (k >= 0 && pageDe(L[k].url) === ici) k--; if (k < 0) return allerA('#/'); while (k > 0 && pageDe(L[k - 1].url) === pageDe(L[k].url)) k--; voyager(L[k].key).then(arriver);
}
let vueH = ''; const arriver = () => { if (vueH !== pageDe(location.href)) dispatchEvent(new Event('hashchange')); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; if (CHEF) { if (Base.demo) { e.preventDefault(); location.replace(a.getAttribute('href')); } return; } const h = a.getAttribute('href'), ici = pageDe(location.href);
  if (a.closest('#nav')) { e.preventDefault(); allerA(h); } else if (ici !== '#/' && (a.closest('.ong, .chips, .cpts') || h.split('?')[0] === ici.split('?')[0])) { e.preventDefault(); if (h !== ici) location.replace(h); }
});
// L'icône touchée glisse jusqu'au titre de la page ouverte (View Transitions), puis joue. Sinon : affichage direct.
let depart = null; document.addEventListener('click', e => { const a = e.target.closest('a.mod'); depart = a && $('.i3', a); }, true);
addEventListener('hashchange', () => {
  if (window.enTransit) return; vueH = pageDe(location.href); Calques.tout(); Feuille.toutFermer(); const s = depart; depart = null; const arrivee = () => $('#vue .ent .i3');
  if (!s || !s.isConnected || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { rendre(); return joueIcone(arrivee()); }
  s.classList.remove('joue'); s.style.viewTransitionName = 'icone'; let n = null;
  const t = document.startViewTransition(() => { s.style.viewTransitionName = ''; rendre(); n = arrivee(); if (n) n.style.viewTransitionName = 'icone'; });
  t.finished.catch(() => { }).then(() => { if (n) { n.style.viewTransitionName = ''; joueIcone(n); } }); t.ready.catch(() => { });
});
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || document.body.dataset.etat !== 'app') return; const s = $('.scan [data-s=x], .vs [data-s=x], .vs [data-v=x]'), z = $('.zoom'), c = $$('.choix').pop();
  if (s) s.click(); else if (z) z.remove(); else if (c) c.click(); else if (Feuille.n()) Feuille.fermer(); else if ($('#detail')) fermerDet(); else if (!CHEF && !$('#retour').hidden) retour();
});
let _derClic = null, _derClicT = 0;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, d = { ...b.dataset }; if (a !== 'pas' && a !== 'plus' && a !== 'segOpt' && a !== 'chipOpt') { const now = Date.now(); if (b === _derClic && now - _derClicT < 500) return; _derClic = b; _derClicT = now; }
  switch (a) {
    case 'go': location.hash = d.h; return; case 'retour': return retour(); case 'fermer': Feuille.fermer(); return; case 'plus': Etat.n += 30; rendre(); return;
    case 'ltReset': Etat.ltZone = Etat.ltMach = Etat.ltJour = Etat.ltMois = Etat.ltAnnee = Etat.ltZoneOpen = ''; Etat.rech = ''; rendre(); return;
    case 'segOpt': $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); b.dispatchEvent(new Event('input', { bubbles: true })); return;
    case 'chipOpt': b.classList.toggle('on'); b.dispatchEvent(new Event('input', { bubbles: true })); return;
    case 'pas': { const i = $('input', b.parentNode); i.value = Math.max(0, (+i.value || 0) + +d.n); i.dispatchEvent(new Event('input', { bubbles: true })); return; }
    case 'ligPlus': { const r = b.previousElementSibling, m = $('.lig', r); if (!m) return; const n = m.cloneNode(true); $$('input,textarea', n).forEach(i => { i.value = i.dataset.c === '_x' ? '{}' : ''; }); r.append(n); const f = $('input,textarea', n); f.focus(); return; }
    case 'ligMoins': { const l = b.closest('.lig'); if (l.parentNode.children.length > 1) l.remove(); else $$('input,textarea', l).forEach(i => { i.value = i.dataset.c === '_x' ? '{}' : ''; }); b.closest('.feuille')?.dispatchEvent(new Event('input')); return; }
    case 'phRetirer': { const p = b.closest('.ph'); p.dataset.v = ''; p.innerHTML = H`${F.photo('')}`; p.dispatchEvent(new Event('input', { bubbles: true })); return; }
    case 'zoom': { if (!b.src) return; const z = document.createElement('div'); z.className = 'zoom'; const i = new Image(); i.src = b.src; i.alt = b.alt; z.append(i); z.onclick = () => z.remove(); document.body.append(z); return; }
    case 'maintenant': suivreHeure(true); if (Feuille.n()) { const h = Feuille.haut(); if (h && h.rouvrir) return h.rouvrir(); } rendre(); return;
    case 'kReset': e.preventDefault(); for (const k in Etat.k) if (k !== 'an') Etat.k[k] = ''; Etat.fo = false; rendre(); return;
    case 'annee': return choisirAnnee(d);
    case 'kPuce': Etat.k[d.k] = Etat.k[d.k] === d.v ? '' : d.v; if (d.k === 'z') Etat.k.m = ''; rendre(); return;
    case 'grpEc': Etat.og.has(d.k) ? Etat.og.delete(d.k) : Etat.og.add(d.k); rendre(); return;
    case 'grpTout': if (d.o === '1') D().ecarts.forEach(x => Etat.og.add(M.normMach(x.machine))); else Etat.og.clear(); rendre(); return;
    case 'selDeb': Etat.sel = new Set(); D().ecarts.forEach(x => Etat.og.add(M.normMach(x.machine))); rendre(); return;
    case 'selFin': Etat.sel = null; Etat.og.clear(); rendre(); return;
    case 'selEc': Etat.sel.has(d.id) ? Etat.sel.delete(d.id) : Etat.sel.add(d.id); rendre(); return;
    case 'cfil': Etat.cf = d.k; rendre(); return;
    case 'signee': return voirSignee(d.p, d.m);
    case 'kSous': Etat.se = d.k; rendre(); return;
    case 'det': return montrerDet(b, +d.i);
    case 'detFermer': fermerDet(); return;
    case 'detPlus': $('#detail').innerHTML = panneau(Etat.det, +d.n); return;
    case 'detFiltre': Object.assign(Etat.k, Etat.det.f); rendre(); scrollTo({ top: 0, behavior: 'smooth' }); return;
    case 'rapide': return menuRapide(); case 'scan': return scanner();
    case 'sync': Base.sync(); if (Base.demo) dire('Mode découverte : données d’exemple.', 'info'); else dire(navigator.onLine ? 'Synchronisation…' : 'Pas de réseau. Vos saisies sont gardées.', 'info'); return;
  }
  if (Object.hasOwn(Act, a)) { const l = ['verrou', 'annee']; if (!admin() && !l.includes(a)) return; Act[a](d, b); }
});
/* Fiche signée en plein écran : toucher pour agrandir, glisser pour lire. */
async function voirSignee(ref, m, o = {}) {
  const nom = o.titre || 'Fiche d’enquête signée';
  const z = document.createElement('div'); z.className = 'vs'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', nom);
  z.innerHTML = H`<header><div><b>${nom}</b><small>${m}</small></div><button class="b fin" data-s="x">${ic('x')} Fermer</button></header><div class="vs-c"><p class="muet">Ouverture de la fiche…</p></div>`; document.body.append(z);
  const fin = () => { removeEventListener('hashchange', fin); z.remove(); }; addEventListener('hashchange', fin); $('[data-s=x]', z).onclick = fin;
  const q = D().enquetes.find(x => x.photoFo02Signee === ref), P = o.pages || [ref, (q || {}).photoFo02Signee2].filter(Boolean), c = $('.vs-c', z);
  if (P.length > 1) $('header', z).insertAdjacentHTML('beforeend', H`<div class="vs-p ${P.length > 4 ? 'num-p' : ''}">${P.map((_, k) => H`<button data-pg="${k}" class="${k ? '' : 'on'}" aria-label="Page ${k + 1}">${P.length > 4 ? k + 1 : 'Page ' + (k + 1)}</button>`)}</div>`);
  const page = async k => {
    c.classList.remove('g'); $$('.vs-p button', z).forEach((b, x) => b.classList.toggle('on', x === k)); const src = await Photos.lire(P[k]); if (!src) { c.innerHTML = H`<p class="muet">Fiche indisponible. Vérifiez le réseau, puis réessayez.</p>`; return false; }
    const i = new Image(); i.src = src; i.alt = `${nom}, ${m}, page ${k + 1}`; c.replaceChildren(i); i.onclick = e => { const r = i.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, g = c.classList.toggle('g'); if (g) { c.scrollLeft = x * i.offsetWidth - c.clientWidth / 2; c.scrollTop = y * i.offsetHeight - c.clientHeight / 2; } }; return true;
  };
  z.addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) page(+b.dataset.pg); }); if (!await page(o.page || 0)) return;
  if (CHEF && !Base.demo) Api.appel({ a: 'vue', s: Base.jeton, m: `Fiche d’enquête signée, ${m}` });
}
function compter(b) { const n = +b.dataset.n, d = n % 1 ? 1 : 0, t0 = performance.now(), pas = t => { const x = Math.min(1, (t - t0) / 700), y = n * (1 - (1 - x) ** 3); b.textContent = (x < 1 ? y.toFixed(d) : n) + b.dataset.u; if (x < 1 && b.isConnected) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
function fermerDet() { $('#detail')?.remove(); $$('#vue .sel').forEach(x => x.classList.remove('sel')); $$('#vue .donut').forEach(x => { x.classList.remove('actif'); $('b', x).textContent = x.dataset.h; $('small', x).textContent = x.dataset.b; }); Etat.det = null; }
function montrerDet(b, i) {
  const x = Etat.dets[i]; if (!x) return; const ferme = Etat.det === x && $('#detail'); fermerDet(); if (ferme) return;
  Etat.det = x; $$(`#vue [data-i="${i}"]`).forEach(e => e.classList.add('sel'));
  const c = b.closest('.carte, .tuiles'), dn = $('.donut', c), sg = dn && $('circle.sel', dn); if (sg) { dn.classList.add('actif'); $('b', dn).textContent = sg.dataset.n; $('small', dn).textContent = sg.dataset.l; }
  const p = document.createElement('section'); p.id = 'detail'; p.className = 'carte detail'; p.innerHTML = panneau(x); (c.closest('.kg') || c).after(p);
  requestAnimationFrame(() => p.scrollIntoView({ behavior: 'smooth', block: 'nearest' })); if (p.offsetHeight > innerHeight * .6) scrollBy({ top: Math.max(0, p.getBoundingClientRect().top - innerHeight * .42), behavior: 'smooth' });
}
document.addEventListener('change', async e => {
  const t = e.target; if (t.dataset.ch) { Etat[t.dataset.ch] = t.value; if (t.dataset.ch === 'fz' && Etat.fil.ecarts) Etat.fil.ecarts.q = ''; rendre(); }
  if (t.dataset.fil) { const [p, k] = t.dataset.fil.split('|'), P = Etat.fil[p] = Etat.fil[p] || {}; P[k] = t.value; if (k === 'z') P.q = ''; rendre(); }
  if (t.dataset.pf) { Etat.pf[t.dataset.pf] = t.value; rendre(); }
  if (t.dataset.kf) { Etat.k[t.dataset.kf] = t.value; rendre(); }
  if ('phi' in t.dataset && t.files[0]) { const p = t.closest('.ph'); try { const r = await Photos.ajouter(t.files[0]); p.dataset.v = r; p.innerHTML = H`${F.photo(r)}`; Photos.brancher(p); p.dispatchEvent(new Event('input', { bubbles: true })); } catch { dire('Photo illisible.', 'ko'); } }
  if (t.dataset.signee && t.files[0]) { const p2 = t.dataset.pg === '2'; let r; try { r = await Photos.ajouter(t.files[0], 2000); } catch { return dire('Photo illisible.', 'ko'); } Base.modifier('enquetes', t.dataset.signee, p2 ? { photoFo02Signee2: r } : { photoFo02Signee: r, photoFo02SigneeDate: jour() }); dire(p2 ? 'Page 2 ajoutée.' : 'Fiche signée ajoutée. Le chef peut la consulter.'); const h = Feuille.haut(); if (h && h.refaire) h.refaire(); else if (!Feuille.n()) rendre(); }
  if (t.dataset.papier && t.files[0]) { const [c, id, k] = t.dataset.papier.split('|'); dire('Photo en cours…', 'info'); let r; try { r = await Photos.ajouter(t.files[0], 2000); } catch { return dire('Photo illisible.', 'ko'); } Base.modifier(c, id, { [k]: r }); majPapier(c, id); dire('Photo gardée avec la fiche.'); return; }
  if (t.dataset.phec && t.files[0]) { const [id, k] = t.dataset.phec.split('|'); let r; try { r = await Photos.ajouter(t.files[0]); } catch { return dire('Photo illisible.', 'ko'); } Base.modifier('ecarts', id, { [k]: r, [k.replace('2', '') + 'Date']: datePhoto(t.files[0]) }); dire(k === 'photoAvant' ? 'Photo Avant ajoutée.' : 'Photo Après ajoutée.'); const h = Feuille.haut(); if (h && h.refaire) h.refaire(); return; }
  if (t.dataset.apres && t.files[0]) { const [c, id] = t.dataset.apres.split('|'), r = await Photos.ajouter(t.files[0]); Base.modifier(c, id, { photoApres: r, photoApresDate: datePhoto(t.files[0]) }); dire('Photo Après ajoutée.'); }
});
let tR; document.addEventListener('input', e => { if (e.target.dataset.in === 'rech') { Etat.rech = e.target.value; clearTimeout(tR); tR = setTimeout(() => { const { v, p, q } = route(), d = document.createElement('div'); d.innerHTML = String(Vues[v](p, q)); const n = $('#liste', d); if (n && $('#liste')) { $('#liste').replaceWith(n); Photos.brancher(n); } }, 180); } });
document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.ltzone')) { Etat.ltZoneOpen = e.target.open ? e.target.dataset.lz : (Etat.ltZoneOpen === e.target.dataset.lz ? '' : Etat.ltZoneOpen); return; } if (e.target.matches && e.target.matches('.zone') && e.target.open) Etat.zone = e.target.dataset.z; if (e.target.matches && e.target.matches('.filt')) Etat.fo = e.target.open; }, true);
function menuRapide() { const f = document.createElement('div'); f.className = 'choix rap'; f.innerHTML = H`<div class="choix-c" role="dialog" aria-label="Ajouter"><header><b>Que voulez-vous ajouter ?</b><button class="ib" data-r="x" aria-label="Fermer">${ic('x')}</button></header><button class="b or plein lu-m" data-r="lecture">${ic('camera')} Photographier une feuille</button><div class="grille trois">${[['tournee', 'Check-list', 'go'], ['ecart', 'Écart', 'ecart'], ['ameliorations', 'Assistant', 'assistant'], ['fo02', 'Fiche d’enquête', 'enquete'], ['soins', 'Soin', 'soin'], ['permis', 'Permis', 'pm'], ['plans', 'Plan', 'plan'], ['fo21', 'Rapport de tournée', 'rapport'], ['fo04', 'Accident de travail', 'fo04'], ['preuves', 'Photo Après', 'pr'], ['qr', 'QR machine', 'scan'], ['machines', 'Machines', 'mc']].map(([i, l, a]) => H`<button class="mod" data-r="${a}">${i3(i)}<span>${l}</span></button>`)}</div></div>`; f.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { f.remove(); const a = b.dataset.r; if (a === 'x') return; if (a === 'go') allerA('#/terrain'); else if (a === 'pm') allerA('#/permis'); else if (a === 'pr') allerA('#/preuves?f=sans'); else if (a === 'mc') allerA('#/machines'); else if (a === 'scan') scanner(); else Act[a]({}); } else if (e.target === f) f.remove(); }; document.body.append(f); }

/* ── Scanner intégré : ouvre la fiche modifiable, sans passer par la page Chef ── */
function lireQr(t) { let u; try { u = new URL(t); } catch { u = null; } const n = u ? u.searchParams.get('m') || u.searchParams.get('machine') : t; const x = n && machines().find(y => memeM(y.m, n)); return x ? x.m : ''; }
async function scanner() {
  const z = document.createElement('div'); z.className = 'scan'; z.innerHTML = H`<video playsinline muted></video><div class="viseur"></div><p role="status">Visez le QR de la machine</p><div class="scan-b"><button class="b fin" data-s="x">${ic('x')} Fermer</button><button class="b fin" data-s="l" hidden>${ic('sun')} Lampe</button><label class="b fin">${ic('image')} Photo<input type="file" accept="image/*" hidden></label></div>`; document.body.append(z);
  const v = $('video', z), msg = $('p', z), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let flux = null, vif = true, lampe = false, det = null, dernier = '';
  const fin = () => { vif = false; if (flux) flux.getTracks().forEach(t => t.stop()); removeEventListener('hashchange', fin); z.remove(); }; addEventListener('hashchange', fin);
  try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) det = new BarcodeDetector({ formats: ['qr_code'] }); } catch { }
  const jsqr = () => window.jsQR ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'js/jsqr.min.js'; s.onload = ok; s.onerror = ko; document.head.append(s); });
  const lire = async (src, w, h) => { if (det) { try { const r = await det.detect(src); if (r.length) return r[0].rawValue; } catch { } if (src === v) return ''; } await jsqr(); const e = Math.min(1, 900 / Math.max(w, h)); cv.width = w * e; cv.height = h * e; cx.drawImage(src, 0, 0, cv.width, cv.height); const r = window.jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); return r ? r.data : ''; };
  const recu = t => { if (!t || (t === dernier && vif)) return false; dernier = t; const m = lireQr(t); if (!m) { msg.textContent = 'Ce QR n’est pas celui d’une machine IMACAB.'; return false; } if (navigator.vibrate) navigator.vibrate(60); fin(); location.hash = '#/machines/' + encodeURIComponent(m); return true; };
  z.onclick = async e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'x') return fin(); lampe = !lampe; try { await flux.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: lampe }] }); } catch { } };
  $('input', z).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const i = await createImageBitmap(f); dernier = ''; if (!recu(await lire(i, i.width, i.height)) && !dernier) msg.textContent = 'Aucun QR lisible sur cette photo.'; } catch { msg.textContent = 'Photo illisible.'; } };
  try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); if (!vif) return flux.getTracks().forEach(t => t.stop()); v.srcObject = flux; await v.play(); const cap = flux.getVideoTracks()[0].getCapabilities?.() || {}; if (cap.torch) $('[data-s=l]', z).hidden = false; }
  catch { msg.textContent = 'Caméra non autorisée. Autorisez-la dans le navigateur, ou prenez une photo du QR.'; return; }
  while (vif) { if (v.videoWidth) { let t = ''; try { t = await lire(v, v.videoWidth, v.videoHeight); } catch { } if (vif && recu(t)) return; } await new Promise(r => setTimeout(r, 160)); }
}

/* ── Connexion ── */
const ERR = { CODE: 'Code incorrect.', RESEAU: 'Serveur injoignable. Vérifiez le réseau.', NON_CONFIGURE: 'Ce code n’est pas encore défini sur le serveur.', ERREUR: 'Le serveur a rencontré une erreur.', ACCES: 'Accès refusé.' };
function porte(mode) {
  document.body.dataset.etat = 'porte'; const m = CHEF ? null : Coffre.meta(), role = CHEF ? 'chef' : 'admin';
  $('#porte').innerHTML = H`<div class="p-c">${i3('cadenas', 'grand')}<h1>IMACAB SST <b>PRO</b></h1><p>${CHEF ? 'Accès Chef, lecture seule' : 'La sécurité du terrain, dans votre poche.'}</p>${CHEF ? H`<p class="ro-chef">${ic(Etat.mq ? 'terrain' : 'kpi')} ${Etat.mq || 'KPI Général'}</p>` : ''}
  ${!Api.url() && !m ? H`<p class="info">Le serveur n’est pas encore relié. Collez son adresse, ou visitez l’application avec des données d’exemple.</p><input id="p-u" type="url" placeholder="https://script.google.com/macros/s/…/exec" aria-label="Adresse du serveur"><button class="b fin plein" data-p="url">Relier le serveur</button>` : H`<form id="p-f"><input id="p-i" type="password" placeholder="${CHEF ? 'Code Chef' : 'Code d’accès'}" aria-label="Code d’accès" autocomplete="${CHEF ? 'off' : 'current-password'}" required>${CHEF ? '' : H`<label class="f bool plein"><input type="checkbox" id="p-g"><i></i><span>Rester ouvert pendant mon poste (8 h)</span></label>`}<button class="b or plein" type="submit">Ouvrir</button></form>${m ? H`<button class="lien" data-p="oubli">Code changé ou oublié</button>` : ''}`}
  ${window.Guide || typeof Guide !== 'undefined' ? H`<button class="b rougeb plein" data-a="gSos">Urgence : premiers secours</button>` : ''}
  <p class="err" role="alert">${mode || ''}</p>${m || Api.url() ? '' : H`<button class="lien" data-p="demo">Visiter avec des données d’exemple</button>`}</div>`;
  const err = t => $('#porte .err').textContent = t; const ro = role; let essais = 0;
  $('#porte').onclick = async e => {
    const p = e.target.closest('[data-p]'); if (!p) return;
    if (p.dataset.p === 'demo') { Base.modeDemo(exemples()); return entrer(); }
    if (p.dataset.p === 'url') { const u = $('#p-u').value.trim(); localStorage.setItem('pro_api', u); if (!Api.url()) { localStorage.removeItem('pro_api'); return err('Adresse invalide. Elle finit par /exec.'); } porte(); }
    if (p.dataset.p === 'oubli') { if (await choisir('Les saisies non envoyées de ce téléphone seront effacées. Le reste est sur le serveur.', [{ l: 'Effacer et me reconnecter', v: 1, c: 'rougeb' }])) { await Coffre.vider(); porte(); } }
  };
  const f = $('#p-f'); if (f) f.onsubmit = async e => {
    e.preventDefault(); const c = $('#p-i').value.trim(), b = $('[type=submit]', f), g = !CHEF && $('#p-g').checked; if (essais >= 5) return err('Trop d’essais. Attendez une minute.'); b.disabled = true; b.textContent = 'Vérification…'; err('');
    try {
      if (m) { const x = await Coffre.deverrouiller(c); if (!x) { essais++; if (essais >= 5) setTimeout(() => essais = 0, 60000); return err('Code incorrect. S’il a été changé, utilisez le lien ci-dessous.'); } Base.charger(x); if (g) await Coffre.memoriser(8); entrer(); Base.sync(); }
      else { const r = await Api.appel({ a: 'login', role: ro, code: c }); if (!r.ok) return err(r.e === 'BLOQUE' ? `Trop d’essais. Réessayez dans ${r.min} min.` : ERR[r.e] || 'Connexion impossible.'); if (CHEF) await Coffre.vider(); await Coffre.creer(c, r.role); Base.demarrer(r.s, r.role); await Coffre.set('coffre', { jeton: r.s, role: r.role }); if (g) await Coffre.memoriser(8); entrer(); Base.sync(); }
    } catch (x) { console.error(x); err('Ce navigateur bloque le stockage sécurisé. Ouvrez l’application dans Chrome.'); } finally { b.disabled = false; b.textContent = 'Ouvrir'; }
  };
}
async function reconnecter() { if ($('.choix.rec')) return; const c = document.createElement('div'); c.className = 'choix rec'; c.innerHTML = H`<form class="choix-c"><b>Session expirée</b><p class="muet">Vos saisies sont gardées. Entrez votre code pour reprendre l’envoi.</p><input type="password" aria-label="Code d’accès" required><p class="err" role="alert"></p><button class="b or">Reprendre</button><button type="button" class="b fin">Plus tard</button></form>`; $('[type=button]', c).onclick = () => c.remove(); $('form', c).onsubmit = async e => { e.preventDefault(); const r = await Api.appel({ a: 'login', role: Base.role, code: $('input', c).value.trim() }); if (!r.ok) return $('.err', c).textContent = r.e === 'BLOQUE' ? `Réessayez dans ${r.min} min.` : ERR[r.e] || 'Échec.'; Base.nouveauJeton(r.s); c.remove(); Base.sync(); }; document.body.append(c); }
function entrer() {
  document.body.dataset.etat = 'app'; $('#porte').innerHTML = ''; const n = NAV[Base.role];
  $('#nav').innerHTML = H`${n.map(x => x ? H`<a href="${x[2]}" data-v="${x[0]}">${ic(x[0])}<span>${x[1]}</span>${x[0] === 'ecarts' ? H`<i hidden></i>` : ''}</a>` : H`<button class="fab" data-a="rapide" aria-label="Ajouter">${ic('plus')}</button>`)}`; document.body.classList.toggle('chef', Base.role === 'chef');
  if (CHEF && Base.demo) { /* aperçu : pas de trace dans le journal */ } else if (CHEF) Api.appel({ a: 'vue', s: Base.jeton, m: `${Etat.mq || 'KPI Général'} (${/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'téléphone' : 'PC'})` }); else setTimeout(visites, 2500);
  if (history.state) history.replaceState(null, ''); vueH = pageDe(location.href); etatSync(); rendre();
}
/* Bannière persistante : consultations du Chef du jour, fermée à la main, réapparaît à une nouvelle consultation. */
const visVu = () => localStorage.getItem('pro_vis_vu') || '';
function bannerChef() {
  const today = jour();
  const vis = (Etat.vis || []).filter(v => String(v.d || '').startsWith(today) && String(v.d) > visVu());
  let b = document.getElementById('chefban');
  if (!vis.length) { if (b) b.remove(); return; }
  const v = vis[0], h = new Date(v.d).toTimeString().slice(0, 5);
  const msg = v.ko ? 'Alerte : codes Chef erronés' : `Le chef a consulté ${v.t} à ${h}`;
  const plus = vis.length > 1 ? ` (+${vis.length - 1})` : '';
  if (!b) { b = document.createElement('div'); b.id = 'chefban'; document.body.appendChild(b); }
  b.className = v.ko ? 'ko' : '';
  b.innerHTML = H`<svg class="ic" aria-hidden="true"><use href="#i-${v.ko ? 'warn' : 'user'}"/></svg><p>${msg}${plus}</p><button data-a="chefbanX" aria-label="Fermer"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button>`;
}
Act.chefbanX = () => {
  const today = jour(), ds = (Etat.vis || []).filter(v => String(v.d || '').startsWith(today)).map(v => String(v.d)).sort();
  if (ds.length) localStorage.setItem('pro_vis_vu', ds[ds.length - 1]);
  const b = document.getElementById('chefban'); if (b) b.remove();
};
/* Visites du chef : date, heure, machine scannée. Prévenu à l’ouverture puis toutes les 5 minutes. */
async function visites() {
  if (CHEF || Base.demo || !Base.jeton || document.hidden || !navigator.onLine) return; const r = await Api.appel({ a: 'journal', s: Base.jeton }); if (!r.ok) return;
  const av = Etat.vis[0] && Etat.vis[0].d; Etat.vis = r.j.filter(x => x[1] === 'chef' && x[2] !== 'Connexion').map(x => ({ d: x[0], ko: /ERRON/.test(x[2]), t: /ERRON/.test(x[2]) ? 'Codes erronés, accès bloqué 15 min' : x[3] }));
  bannerChef();
  if (route().v === 'accueil' && !Feuille.n()) rendre();
}
setInterval(visites, 300000); document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.dataset.etat === 'app') setTimeout(visites, 1500); });
/* Données fictives du mode découverte */
function exemples() {
  const o = {}; COLS.forEach(c => o[c] = []); const j = n => jour(new Date(Date.now() - n * 864e5)); let s = 7; const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
  o.config = [{ id: 'reglages', animateur: 'DÉMO Animateur', respSst: 'DÉMO Responsable', agents: [{ nom: 'DÉMO Technicien', machines: machines().map(x => x.m) }], telSecurite: '0000' }];
  for (let d = 0; d < 9; d++) M.ZONES_TOURNEE.slice(0, 5).forEach((z, i) => { if ((d + i) % 3 === 0) z.machines.forEach((m, k) => { const sc = {}; let a = 0, b = 0; z.criteria.forEach(c => { if ((c.naOn || []).includes(m)) { sc[c.id] = 'NA'; return; } const v = al() < .07 ? Math.max(0, c.max - 1) : c.max; sc[c.id] = v; a += v; b += c.max; }); o.tournees.push({ id: `t${d}_${i}_${k}`, date: j(d), poste: POSTES[d % 3], zone: z.name, code: z.code, machine: m, operateur: 'Opérateur ' + (k + 1), chef: 'Chef démo', animateur: 'DÉMO Animateur', etat: 'En marche', score: a, max: b, pct: +(a * 100 / b).toFixed(2), obj: z.obj, scores: sc, obs: '' }); }); });
  [['Armeuse 1', 'Armure', 'Organes de sécurité', 'Interrupteur sécurité rubaneuse', 'endommage', 'interrupteur', 34, 0], ['Gaineuse 3', 'Gainage', 'Armoires électriques', 'Armoire dérouleur', 'malfixe', 'armoire_ouverte', 12, 3], ['DRUM 2', 'Assemblage', 'Parties tournantes', 'Dérouleur 2', 'absent', 'carter', 8, 0], ['NICOLLITI 1', 'Dévidage', 'Palan / Levage', 'Linguet de sécurité', 'absent', 'linguet', 20, 6], ['MONOSIL 2', 'Isolation', 'Fuites / Propreté', 'Bac de refroidissement', 'usure', 'fuite', 5, 0], ['RL 1600', 'Assemblage', 'Organes de sécurité', "Arrêt d'urgence du soleil", 'hs', 'au', 3, 0]].forEach(([m, z, c, e, st, mod, n, f], i) => { const t = M.SST_TEMPLATES[mod] || M.SST_TEMPLATES.au, v = M.resolveSmartVariant({ ...t, id: mod }, st); o.ecarts.push({ id: 'ec' + i, date: j(n), shift: POSTES[i % 3], zone: z, machine: m, critCat: c, emplacement: e, gravite: i === 4 ? 'MIN' : 'MAJ', nature: 'Corrective', risque: v.desc, desc: v.desc, cause: v.cause, action: v.action, bon: i % 2 ? '10000' + i : '', resp: 'DÉMO Technicien', canal: i === 2 ? 'Agent 5S' : 'Agent Technique (DÉMO Technicien)', statut: f ? 'Réalisé' : i % 2 ? 'Planifié' : 'Attente Bon', dateReal: f ? j(f) : '', ...ider({ iderG: 4, iderF: i % 3 + 2, iderM: 3 }) }); });
  o.enquetes = [{ id: 'e1', date: j(12), type: 'NC SST', emetteur: 'DÉMO Animateur', zone: 'Gaineuse 3', canal: 'Agent Technique', ecartIds: ['ec1'], ecartId: 'ec1', desc: o.ecarts[1].risque, causes: '- ' + o.ecarts[1].cause, actions: [{ ecartId: 'ec1', action: o.ecarts[1].action, resp: 'DÉMO Technicien', bon: '100001', datePrevue: j(8), dateReal: j(3) }], participants: [{ nom: 'DÉMO Responsable', qualite: 'Responsable SST' }], bon: '100001' }];
  o.permis = [{ id: 'pm1', type: 'FEU', date: j(1), dateDebut: j(1), heureDebut: '09:00', dateFin: j(0), heureFin: '17:00', demandeur: 'DÉMO Demandeur', service: 'Entreprise démo', lieu: 'Armeuse 3', nature: 'Soudage d’un support', equipe: 'Intervenant 1, Intervenant 2', charge: 'DÉMO', statut: 'En cours', extra: { travaux: ['Arc électrique'], risques: [], dommages: ['Incendie'], prevention: ['Balisage'], epiList: ['Gants de protection'], epi: 'Gants de protection', extincteur: 'CO2 5 kg' } }];
  o.organes = M.ORGANES_ZONES[0].machines.map((m, i) => ({ id: 'o' + i, date: j(2), zone: 'Assemblage', code: M.ORGANES_ZONES[0].code, machine: m, ok: 14 - i, total: 15, pct: +((14 - i) / 15 * 100).toFixed(2), scores: {}, obs: '' }));
  return o;
}
(async () => {
  themer(); const qs = new URLSearchParams(location.search);
  if (!CHEF && (qs.has('m') || qs.has('chef'))) return location.replace('chef.html' + location.search);
  if (CHEF) { const m = qs.get('m'), x = m && machines().find(y => memeM(y.m, m)); Etat.mq = x ? x.m : ''; if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    /* Aperçu demandé par l'application ouverte en admin, même site : elle prête ses données. Sans elle, la page demande le code comme toujours. */
    if (qs.has('apercu') && parent !== window) { let A = null; try { A = parent.apercuChef && parent.apercuChef(); } catch { } if (A) { Photos.lire = A.photo; window.apercuMaj = () => { try { const B = parent.apercuChef(); if (B) Base.modeApercu(B.cols); } catch { } }; Base.modeApercu(A.cols); return entrer(); } }
    return porte(); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') { // nouvelle version : prise à l'ouverture suivante, ou quand l'application passe en arrière-plan sur l'accueil ; jamais sous les yeux
    const avant = !!navigator.serviceWorker.controller; let attend = 0; const neuf = () => { if (attend && document.hidden && !Feuille.n() && !$('.choix') && !$('#splash') && (document.body.dataset.etat === 'porte' ? !$$('#porte input').some(x => x.type !== 'checkbox' && x.value) : route().v === 'accueil')) { attend = 0; location.reload(); } };
    document.addEventListener('visibilitychange', () => setTimeout(neuf, 1500));
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (avant) { attend = 1; neuf(); } }); navigator.serviceWorker.register('sw.js').catch(() => { });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  try { if (Coffre.meta()) { const x = await Coffre.reprendre(); if (x) { Base.charger(x); entrer(); return void Base.sync(); } } } catch (e) { console.error(e); } if ((window.PRO_CONFIG || {}).decouverte) { Base.modeDemo(exemples()); return entrer(); } porte();
})();
setInterval(() => { if (document.body.dataset.etat === 'app' && !document.hidden) Base.sync(); }, 90000);
