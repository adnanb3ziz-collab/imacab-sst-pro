/* IMACAB SST PRO — démarrage, connexion, navigation */
'use strict';
const Etat = { date: jour(), poste: posteActuel(), mois: jour().slice(0, 7), zone: '', rech: '', fz: '', tri: '', n: 30, qz: '', k: { an: '', mo: '', z: '', m: '', g: '', c: '', n: '', s: '', du: '', au: '' }, fo: false, kpiEc: [] };
const NAV = { admin: [['accueil', 'Accueil', '#/'], ['terrain', 'Terrain', '#/terrain'], null, ['ecarts', 'Écarts', '#/ecarts'], ['kpi', 'Pilotage', '#/kpi']], chef: [['kpi', 'Pilotage', '#/kpi'], ['accueil', 'Machines', '#/machines'], ['ecarts', 'Écarts', '#/ecarts']] };
const VUES_CHEF = ['kpi', 'machines', 'ecarts', 'fo02', 'preuves', 'guide', 'reglages'];
function themer() { const t = localStorage.getItem('pro_theme') || 'auto'; document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair') : t; }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themer);
function route() { const [p, q] = (location.hash.replace(/^#\/?/, '') || (Base.role === 'chef' ? 'kpi' : 'accueil')).split('?'); const s = p.split('/').map(decodeURIComponent); return { v: s[0], p: s.slice(1), q: Object.fromEntries(new URLSearchParams(q || '')) }; }
let derniere = '';
function rendre() {
  if (document.body.dataset.etat !== 'app') return; let { v, p, q } = route(); if (!Object.hasOwn(Vues, v) || /^[tk]_|^(mensuel|machine)$/.test(v) || (Base.role === 'chef' && !VUES_CHEF.includes(v))) { v = Base.role === 'chef' ? 'kpi' : 'accueil'; p = []; }
  const c = location.hash, mem = c === derniere; if (!mem) { Etat.n = 30; Etat.rech = ''; } derniere = c; const y = scrollY;
  $('#vue').innerHTML = String(Vues[v](p, q)) + listes(); Photos.brancher($('#vue')); if (!mem) { scrollTo(0, 0); $('#vue').classList.remove('entre'); void $('#vue').offsetWidth; $('#vue').classList.add('entre'); } else scrollTo(0, y);
  $$('#nav a').forEach(a => { const on = a.dataset.v === v || (a.dataset.v === 'accueil' && Base.role === 'chef' && v === 'machines'); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const b = D().ecarts.filter(e => ouvert(e) && !amelio(e) && grav(e) === 'MAJ').length, bd = $('#nav [data-v=ecarts] i'); if (bd) { bd.textContent = b || ''; bd.hidden = !b; }
}
function etatSync() { const e = Base.etat, n = Base.enAttente(), b = $('#sync'); if (!b) return; const t = Base.demo ? ['Découverte', 'off', 'info'] : { ok: ['À jour', 'ok', ''], attente: ['En attente', 'sync', 'att'], envoi: ['Envoi', 'sync', 'env'], hors: [n ? `${n} à envoyer` : 'Hors ligne', 'off', 'att'], session: ['Reconnexion', 'lock', 'ko'] }[e]; b.className = 'sync ' + t[2]; b.innerHTML = H`${ic(t[1])}<span>${t[0]}</span>`; }
Base.surChange(t => { if (t === 'etat') return etatSync(); if (t === 'session') return reconnecter(); if (t === 'distant' && ((document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) && !Feuille.n())) return; rendre(); });

/* ── Navigation et événements ── */
addEventListener('hashchange', () => { Feuille.toutFermer(); rendre(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, d = { ...b.dataset };
  switch (a) {
    case 'go': location.hash = d.h; return; case 'fermer': Feuille.fermer(); return; case 'plus': Etat.n += 30; rendre(); return;
    case 'segOpt': $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); b.dispatchEvent(new Event('input', { bubbles: true })); return;
    case 'chipOpt': b.classList.toggle('on'); b.dispatchEvent(new Event('input', { bubbles: true })); return;
    case 'pas': { const i = $('input', b.parentNode); i.value = Math.max(0, (+i.value || 0) + +d.n); i.dispatchEvent(new Event('input', { bubbles: true })); return; }
    case 'ligPlus': { const r = b.previousElementSibling, m = $('.lig', r); if (!m) return; const n = m.cloneNode(true); $$('input,textarea', n).forEach(i => { i.value = i.dataset.c === '_x' ? '{}' : ''; }); r.append(n); const f = $('input,textarea', n); f.focus(); return; }
    case 'ligMoins': { const l = b.closest('.lig'); if (l.parentNode.children.length > 1) l.remove(); else $$('input,textarea', l).forEach(i => { i.value = i.dataset.c === '_x' ? '{}' : ''; }); b.closest('.feuille')?.dispatchEvent(new Event('input')); return; }
    case 'phRetirer': { const p = b.closest('.ph'); p.dataset.v = ''; p.innerHTML = H`${F.photo('')}`; p.dispatchEvent(new Event('input', { bubbles: true })); return; }
    case 'zoom': { if (!b.src) return; const z = document.createElement('div'); z.className = 'zoom'; const i = new Image(); i.src = b.src; i.alt = b.alt; z.append(i); z.onclick = () => z.remove(); document.body.append(z); return; }
    case 'kReset': e.preventDefault(); for (const k in Etat.k) Etat.k[k] = ''; rendre(); return;
    case 'kDetail': { const f = d.f, l = Etat.kpiEc.filter({ clos, cours: e => ouvert(e) && !sansBon(e), att: sansBon, maj: e => grav(e) === 'MAJ', min: e => grav(e) !== 'MAJ', zone: e => (e.zone || 'Autre') === d.v, critCat: e => (e.critCat || 'Autre') === d.v, machine: e => e.machine === d.v, typo: e => TYPO[M.classifyNcTypologie(e)][1] === d.v }[f]); Feuille.ouvrir({ titre: d.v || b.textContent.replace(/\d+$/, ''), sous: `${l.length} écart${l.length > 1 ? 's' : ''}`, icone: 'kpi', corps: l.length ? H`${l.map(carteEc)}` : vide('cloture', 'Rien ici', '') }); return; }
    case 'rapide': return menuRapide();
    case 'sync': Base.sync(); if (Base.demo) dire('Mode découverte : données d’exemple.', 'info'); else dire(navigator.onLine ? 'Synchronisation…' : 'Pas de réseau. Vos saisies sont gardées.', 'info'); return;
  }
  if (Object.hasOwn(Act, a)) { const l = ['checklist', 'ecartVoir', 'enqueteVoir', 'gd', 'gLang', 'gsim', 'formation', 'doc', 'theme', 'verrou', 'effacer', 'waEcart', 'controle', 'rapportVoir']; if (!admin() && !l.includes(a)) return; Act[a](d, b); }
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.dataset.ch) { Etat[t.dataset.ch] = t.value; rendre(); }
  if (t.dataset.kf) { Etat.k[t.dataset.kf] = t.value; Etat.fo = true; rendre(); }
  if ('phi' in t.dataset && t.files[0]) { const p = t.closest('.ph'); try { const r = await Photos.ajouter(t.files[0]); p.dataset.v = r; p.innerHTML = H`${F.photo(r)}`; Photos.brancher(p); p.dispatchEvent(new Event('input', { bubbles: true })); } catch { dire('Photo illisible.', 'ko'); } }
  if (t.dataset.apres && t.files[0]) { const [c, id] = t.dataset.apres.split('|'), r = await Photos.ajouter(t.files[0]); Base.modifier(c, id, { photoApres: r, photoApresDate: jour() }); dire('Photo Après ajoutée.'); }
});
let tR; document.addEventListener('input', e => { if (e.target.dataset.in === 'rech') { Etat.rech = e.target.value; clearTimeout(tR); tR = setTimeout(() => { const { v, p, q } = route(), d = document.createElement('div'); d.innerHTML = String(Vues[v](p, q)); const n = $('#liste', d); if (n && $('#liste')) $('#liste').replaceWith(n); }, 180); } });
document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.zone') && e.target.open) Etat.zone = e.target.dataset.z; if (e.target.matches && e.target.matches('.filt')) Etat.fo = e.target.open; }, true);
function menuRapide() { const f = document.createElement('div'); f.className = 'choix rap'; f.innerHTML = H`<div class="choix-c" role="dialog" aria-label="Ajouter"><b>Que voulez-vous ajouter ?</b><div class="grille trois">${[['tournee', 'Check-list', 'go'], ['ecart', 'Écart', 'ecart'], ['fo02', 'FO-02', 'enquete'], ['soins', 'Soin', 'soin'], ['permis', 'Permis', 'pm'], ['plans', 'Plan', 'plan'], ['fo21', 'FO-21', 'rapport'], ['fo04', 'FO-04', 'fo04'], ['preuves', 'Photo Après', 'pr']].map(([i, l, a]) => H`<button class="mod" data-r="${a}">${i3(i)}<span>${l}</span></button>`)}</div></div>`; f.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { f.remove(); const a = b.dataset.r; if (a === 'go') location.hash = '#/terrain'; else if (a === 'pm') location.hash = '#/permis'; else if (a === 'pr') location.hash = '#/preuves?f=sans'; else Act[a]({}); } else if (e.target === f) f.remove(); }; document.body.append(f); }

/* ── Connexion ── */
const ERR = { CODE: 'Code incorrect.', RESEAU: 'Serveur injoignable. Vérifiez le réseau.', NON_CONFIGURE: 'Ce code n’est pas encore défini sur le serveur.', ERREUR: 'Le serveur a rencontré une erreur.', ACCES: 'Accès refusé.' };
function porte(mode) {
  document.body.dataset.etat = 'porte'; const m = Coffre.meta(), qs = new URLSearchParams(location.search), qm = qs.get('m') || qs.has('chef'), role = qm && !m ? 'chef' : m ? m.role : 'admin';
  $('#porte').innerHTML = H`<div class="p-c">${i3('cadenas', 'grand')}<h1>IMACAB SST <b>PRO</b></h1>${qm ? H`<p class="p-m">${qm}</p>` : H`<p>La sécurité du terrain, dans votre poche.</p>`}
  ${!Api.url() && !m ? H`<p class="info">Le serveur n’est pas encore relié. Collez son adresse, ou visitez l’application avec des données d’exemple.</p><input id="p-u" type="url" placeholder="https://script.google.com/macros/s/…/exec" aria-label="Adresse du serveur"><button class="b fin plein" data-p="url">Relier le serveur</button>` : H`<form id="p-f">${m ? '' : H`<div class="seg"><button type="button" data-ro="admin" class="${role === 'admin' ? 'on' : ''}">Animateur SST</button><button type="button" data-ro="chef" class="${role === 'chef' ? 'on' : ''}">Chef</button></div>`}<input id="p-i" type="password" placeholder="Code d’accès" aria-label="Code d’accès" autocomplete="current-password" required><label class="f bool plein"><input type="checkbox" id="p-g"><i></i><span>Rester ouvert pendant mon poste (8 h)</span></label><button class="b or plein" type="submit">Ouvrir</button></form>${m ? H`<button class="lien" data-p="oubli">Code changé ou oublié</button>` : ''}`}
  <p class="err" role="alert">${mode || ''}</p>${m ? '' : H`<button class="lien" data-p="demo">Visiter avec des données d’exemple</button>`}</div>`;
  const err = t => $('#porte .err').textContent = t; let ro = role, essais = 0;
  $('#porte').onclick = async e => {
    const r = e.target.closest('[data-ro]'), p = e.target.closest('[data-p]'); if (r) { ro = r.dataset.ro; $$('[data-ro]').forEach(b => b.classList.toggle('on', b === r)); } if (!p) return;
    if (p.dataset.p === 'demo') { Base.modeDemo(exemples()); return entrer(); }
    if (p.dataset.p === 'url') { const u = $('#p-u').value.trim(); localStorage.setItem('pro_api', u); if (!Api.url()) { localStorage.removeItem('pro_api'); return err('Adresse invalide. Elle finit par /exec.'); } porte(); }
    if (p.dataset.p === 'oubli') { if (await choisir('Les saisies non envoyées de ce téléphone seront effacées. Le reste est sur le serveur.', [{ l: 'Effacer et me reconnecter', v: 1, c: 'rougeb' }])) { await Coffre.vider(); porte(); } }
  };
  const f = $('#p-f'); if (f) f.onsubmit = async e => {
    e.preventDefault(); const c = $('#p-i').value.trim(), b = $('[type=submit]', f), g = $('#p-g').checked; if (essais >= 5) return err('Trop d’essais. Attendez une minute.'); b.disabled = true; b.textContent = 'Vérification…'; err('');
    try {
      if (m) { const x = await Coffre.deverrouiller(c); if (!x) { essais++; if (essais >= 5) setTimeout(() => essais = 0, 60000); return err('Code incorrect. S’il a été changé, utilisez le lien ci-dessous.'); } Base.charger(x); if (g) await Coffre.memoriser(8); entrer(); Base.sync(); }
      else { const r = await Api.appel({ a: 'login', role: ro, code: c }); if (!r.ok) return err(r.e === 'BLOQUE' ? `Trop d’essais. Réessayez dans ${r.min} min.` : ERR[r.e] || 'Connexion impossible.'); await Coffre.creer(c, r.role); Base.demarrer(r.s, r.role); await Coffre.set('coffre', { jeton: r.s, role: r.role }); if (g) await Coffre.memoriser(8); entrer(); Base.sync(); }
    } catch (x) { console.error(x); err('Ce navigateur bloque le stockage sécurisé. Ouvrez l’application dans Chrome.'); } finally { b.disabled = false; b.textContent = 'Ouvrir'; }
  };
}
async function reconnecter() { if ($('.choix.rec')) return; const c = document.createElement('div'); c.className = 'choix rec'; c.innerHTML = H`<form class="choix-c"><b>Session expirée</b><p class="muet">Vos saisies sont gardées. Entrez votre code pour reprendre l’envoi.</p><input type="password" aria-label="Code d’accès" required><p class="err" role="alert"></p><button class="b or">Reprendre</button><button type="button" class="b fin">Plus tard</button></form>`; $('[type=button]', c).onclick = () => c.remove(); $('form', c).onsubmit = async e => { e.preventDefault(); const r = await Api.appel({ a: 'login', role: Base.role, code: $('input', c).value.trim() }); if (!r.ok) return $('.err', c).textContent = r.e === 'BLOQUE' ? `Réessayez dans ${r.min} min.` : ERR[r.e] || 'Échec.'; Base.nouveauJeton(r.s); c.remove(); Base.sync(); }; document.body.append(c); }
function entrer() {
  document.body.dataset.etat = 'app'; $('#porte').innerHTML = ''; const n = NAV[Base.role];
  $('#nav').innerHTML = H`${n.map(x => x ? H`<a href="${x[2]}" data-v="${x[0]}">${ic(x[0])}<span>${x[1]}</span>${x[0] === 'ecarts' ? H`<i hidden></i>` : ''}</a>` : H`<button class="fab" data-a="rapide" aria-label="Ajouter">${ic('plus')}</button>`)}`; document.body.classList.toggle('chef', Base.role === 'chef');
  if (new URLSearchParams(location.search).has('chef')) history.replaceState(null, '', location.pathname + location.hash);
  const m = new URLSearchParams(location.search).get('m'); if (m && machines().some(x => memeM(x.m, m))) { history.replaceState(null, '', location.pathname + '#/machines/' + encodeURIComponent(m)); if (Base.jeton) Api.appel({ a: 'vue', s: Base.jeton, m }); }
  etatSync(); rendre();
}
/* Données fictives du mode découverte */
function exemples() {
  const o = {}; COLS.forEach(c => o[c] = []); const j = n => jour(new Date(Date.now() - n * 864e5)); let s = 7; const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
  o.config = [{ id: 'reglages', animateur: 'DÉMO Animateur', respSst: 'DÉMO Responsable', agents: [{ nom: 'DÉMO Technicien', machines: machines().map(x => x.m) }], telSecurite: '0000' }];
  for (let d = 0; d < 9; d++) M.ZONES_TOURNEE.slice(0, 5).forEach((z, i) => { if ((d + i) % 3 === 0) z.machines.forEach((m, k) => { const sc = {}; let a = 0, b = 0; z.criteria.forEach(c => { if ((c.naOn || []).includes(m)) { sc[c.id] = 'NA'; return; } const v = al() < .07 ? Math.max(0, c.max - 1) : c.max; sc[c.id] = v; a += v; b += c.max; }); o.tournees.push({ id: `t${d}_${i}_${k}`, date: j(d), poste: POSTES[d % 3], zone: z.name, code: z.code, machine: m, operateur: 'Opérateur ' + (k + 1), chef: 'Chef démo', animateur: 'DÉMO Animateur', etat: 'En marche', score: a, max: b, pct: +(a * 100 / b).toFixed(2), obj: z.obj, scores: sc, obs: '' }); }); });
  [['Armeuse 1', 'Armure', 'Organes de sécurité', 'Interrupteur sécurité rubaneuse', 'endommage', 'interrupteur', 34, 0], ['Gaineuse 3', 'Gainage', 'Armoires électriques', 'Armoire dérouleur', 'malfixe', 'armoire_ouverte', 12, 3], ['DRUM 2', 'Assemblage', 'Parties tournantes', 'Dérouleur 2', 'absent', 'carter', 8, 0], ['NICOLLITI 1', 'Dévidage', 'Palan / Levage', 'Linguet de sécurité', 'absent', 'linguet', 20, 6], ['MONOSIL 2', 'Isolation', 'Fuites / Propreté', 'Bac de refroidissement', 'usure', 'fuite', 5, 0], ['RL 1600', 'Assemblage', 'Organes de sécurité', "Arrêt d'urgence du soleil", 'hs', 'au', 3, 0]].forEach(([m, z, c, e, st, mod, n, f], i) => { const t = M.SST_TEMPLATES[mod] || M.SST_TEMPLATES.au, v = M.resolveSmartVariant({ ...t, id: mod }, st); o.ecarts.push({ id: 'ec' + i, date: j(n), shift: POSTES[i % 3], zone: z, machine: m, critCat: c, emplacement: e, gravite: i === 4 ? 'MIN' : 'MAJ', nature: 'Corrective', risque: v.desc, desc: v.desc, cause: v.cause, action: v.action, bon: i % 2 ? '10000' + i : '', resp: 'DÉMO Technicien', canal: i === 2 ? 'Agent 5S' : 'Agent Technique (DÉMO Technicien)', statut: f ? 'Réalisé' : i % 2 ? 'Bon en cours' : 'Attente Bon', dateReal: f ? j(f) : '', ...ider({ iderG: 4, iderF: i % 3 + 2, iderM: 3 }) }); });
  o.enquetes = [{ id: 'e1', date: j(12), type: 'NC SST', emetteur: 'DÉMO Animateur', zone: 'Gaineuse 3', canal: 'Agent Technique', ecartIds: ['ec1'], ecartId: 'ec1', desc: o.ecarts[1].risque, causes: '- ' + o.ecarts[1].cause, actions: [{ ecartId: 'ec1', action: o.ecarts[1].action, resp: 'DÉMO Technicien', bon: '100001', datePrevue: j(8), dateReal: j(3) }], participants: [{ nom: 'DÉMO Responsable', qualite: 'Responsable SST' }], bon: '100001' }];
  o.permis = [{ id: 'pm1', type: 'FEU', date: j(1), dateDebut: j(1), heureDebut: '09:00', dateFin: j(0), heureFin: '17:00', demandeur: 'DÉMO Demandeur', service: 'Entreprise démo', lieu: 'Armeuse 3', nature: 'Soudage d’un support', equipe: 'Intervenant 1, Intervenant 2', charge: 'DÉMO', statut: 'En cours', extra: { travaux: ['Arc électrique'], risques: [], dommages: ['Incendie'], prevention: ['Balisage'], epiList: ['Gants de protection'], epi: 'Gants de protection', extincteur: 'CO2 5 kg' } }];
  o.organes = M.ORGANES_ZONES[0].machines.map((m, i) => ({ id: 'o' + i, date: j(2), zone: 'Assemblage', code: M.ORGANES_ZONES[0].code, machine: m, ok: 14 - i, total: 15, pct: +((14 - i) / 15 * 100).toFixed(2), scores: {}, obs: '' }));
  return o;
}
(async () => {
  themer(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  try { if (Coffre.meta()) { const x = await Coffre.reprendre(); if (x) { Base.charger(x); entrer(); return void Base.sync(); } } } catch (e) { console.error(e); } if ((window.PRO_CONFIG || {}).decouverte) { Base.modeDemo(exemples()); return entrer(); } porte();
})();
setInterval(() => { if (document.body.dataset.etat === 'app' && !document.hidden) Base.sync(); }, 90000);
