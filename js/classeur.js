/* IMACAB SST PRO — Classeur : les registres en feuilles, comme dans Excel. Tout changement passe par la base de l'application, puis par le Google Sheet. */
'use strict';
const Classeur = (() => {
  const GOUT = 46, L1 = 22, L2 = 36, $c = s => { const r = $('#cls'); return r ? $(s, r) : null; }, ec2 = v => String(v == null ? '' : v);
  const lireLs = (k, d) => { try { return JSON.parse(localStorage.getItem('pro_cls_' + k)) ?? d; } catch { return d; } }, ecrireLs = (k, v) => { try { localStorage.setItem('pro_cls_' + k, JSON.stringify(v)); } catch { } };
  const TYPOS = ['Matériel non opérationnel / endommagé', 'Manque matériel / outil', 'Matériel non adapté', 'Manque consignes SST', 'Non-respect consignes SST', 'Manque formation', '5S', 'Non port des EPI', 'EPI non adapté', 'Manque EPI'];
  /* Mêmes règles que le Google Sheet, pour obtenir les mêmes chiffres. */
  const typo = e => {
    const t = [e.critCat, e.organe, e.desc, e.risque, e.cause].join(' ').toLowerCase();
    const R = [[/non port.*epi|sans epi|ne porte pas/, 7], [/epi non adapt|epi inadapt/, 8], [/manque.*epi/, 9], [/manque.*formation/, 5], [/manque.*consigne|manque.*standard/, 3], [/non[- ]respect.*consigne|non[- ]respect.*standard/, 4], [/manque.*mat[ée]riel|manque.*outil|manque.*[ée]quipement|absence.*bac/, 1], [/non adapt[ée].*mat[ée]riel|outil.*non adapt[ée]/, 2], [/tra[çc]age|rangement|propret[ée]|nettoyage|fuite|huile|r[ée]tention|d[ée]chet|sol encombr/, 6]].find(x => x[0].test(t));
    return TYPOS[R ? R[1] : 0];
  };
  const canon = m => { const x = machines().find(y => memeM(y.m, m)); return x ? x.m : m; };
  const ouiNon = ['Non', 'Oui'], C = (h, k, t, o = {}) => ({ h, k, t: t || 'txt', ...o });
  const lu = (h, g, t, o = {}) => ({ h, g, t: t || 'txt', ...o });
  const mois = lu('Mois', r => ec2(r.date).slice(0, 7), 'txt', { w: 86 });
  const statutEc = C('Statut', 'statut', 'sel', { o: () => STATUTS, w: 122, g: r => r.statut || 'Attente Bon' });
  const FEUILLES = [
    { id: 'bord', n: 'Tableau de bord' },
    { id: 'ecarts', n: 'Plan d’action', c: 'ecarts', an: e => parAnEc(e), voir: r => Act.ecartVoir({ id: r.id }), plus: () => Act.ecart({}), fige: 3, cols: [
      C('Date', 'date', 'date'), mois, C('Machine', 'machine', 'sel', { o: () => machines().map(x => x.m), w: 128 }), lu('Zone', r => r.zone, 'txt', { w: 110 }), C('Catégorie', 'critCat', 'sel', { o: () => CRITS, w: 168 }), C('Emplacement', 'emplacement', 'txt', { w: 220 }),
      C('Gravité', 'gravite', 'sel', { o: () => ['MAJ', 'MIN'], w: 92, g: r => grav(r) }), C('Nature', 'nature', 'sel', { o: () => ['Corrective', 'Préventive', 'Amélioration'], w: 116, g: r => M.inferActionNature(r) }), C('Risque', 'risque', 'long', { w: 300, g: r => r.risque || r.desc }), C('Cause', 'cause', 'long', { w: 280 }), C('Action', 'action', 'long', { w: 300 }),
      C('N° Bon', 'bon', 'txt', { w: 116 }), C('Responsable', 'resp', 'txt', { w: 180 }), lu('Canal', r => r.canal, 'txt', { w: 190 }), statutEc, C('Date prévue', 'datePrevue', 'date'), C('Date réalisation', 'dateReal', 'date', { w: 136 }), lu('Typologie NC', typo, 'txt', { w: 240 }), C('Type événement', 'evType', 'sel', { o: () => ['NC', 'Incident', 'Presque accident', 'Réclamation'], w: 138, g: r => r.evType || 'NC' }),
      C('G', 'iderG', 'nb', { w: 58 }), C('F', 'iderF', 'nb', { w: 58 }), C('M', 'iderM', 'nb', { w: 58 }), lu('RB', r => r.iderRB, 'nb', { w: 62 }), lu('RN', r => r.iderRN, 'nb', { w: 62 }), lu('Priorité', r => r.iderPrio ? 'P' + r.iderPrio : '', 'txt', { w: 88 }), C('Exigence légale', 'exigenceLegale', 'oui', { w: 134 }), C('Jours arrêt', 'joursArret', 'nb', { w: 100 }), C('Poste', 'shift', 'sel', { o: () => POSTES, w: 116 }), C('Remarque terrain', 'remarqueTerrain', 'long', { w: 220 })] },
    { id: 'suivi', n: 'Suivi organes', c: 'ecarts', an: e => parAnEc(e) && !/fuite|propret|5S|rangement/i.test(e.critCat || ''), voir: r => Act.ecartVoir({ id: r.id }), plus: () => Act.ecart({}), fige: 2, tri: (a, b) => ec2(a.machine).localeCompare(ec2(b.machine)) || ec2(ctx.fiche(a)).localeCompare(ec2(ctx.fiche(b))), cols: [
      lu('Machine', r => r.machine, 'txt', { w: 128 }), lu('Composant', r => nomComposant(r), 'txt', { w: 260 }), C('Constat', 'cause', 'long', { w: 300, g: r => r.cause || r.desc }), C('Action', 'action', 'long', { w: 300 }), C('N° Bon', 'bon', 'txt', { w: 116 }), statutEc, C('Date détection', 'date', 'date', { w: 128 }), C('Date prévue', 'datePrevue', 'date'), C('Date réalisation', 'dateReal', 'date', { w: 136 }), lu('Fiche d’enquête', r => ctx.fiche(r), 'txt', { w: 134 }), lu('Avancement de la fiche', r => ctx.avance(r), 'txt', { w: 176 }), C('Responsable', 'resp', 'txt', { w: 180 }), lu('Catégorie', r => r.critCat, 'txt', { w: 168 }), lu('Zone', r => r.zone, 'txt', { w: 110 })] },
    { id: 'tournees', n: 'Check-lists', c: 'tournees', voir: r => Act.tourneeVoir({ id: r.id }), plus: () => location.hash = '#/terrain', fige: 1, cols: [
      C('Date', 'date', 'date'), mois, C('Poste', 'poste', 'sel', { o: () => POSTES, w: 116 }), lu('Zone', r => r.zone, 'txt', { w: 130 }), lu('Machine', r => r.machine, 'txt', { w: 150 }), lu('Score %', r => +r.pct || 0, 'pct', { w: 96, obj: r => +r.obj || 90 }), lu('Points', r => r.score, 'nb', { w: 80 }), lu('Maximum', r => r.max, 'nb', { w: 100 }), lu('Objectif %', r => +r.obj || 90, 'pct', { w: 106 }), C('État machine', 'etat', 'sel', { o: () => ['En marche', 'À l’arrêt'], w: 124 }), C('Opérateur', 'operateur', 'txt', { w: 170 }), C('Chef équipe', 'chef', 'txt', { w: 150 }), C('Animateur', 'animateur', 'txt', { w: 160 }), C('Observations', 'obs', 'long', { w: 300 })] },
    { id: 'organes', n: 'Organes', c: 'organes', voir: r => ouvrirControle('organes', r), plus: () => location.hash = '#/terrain/organes', fige: 1, cols: [
      C('Date', 'date', 'date'), mois, lu('Zone', r => r.zone, 'txt', { w: 130 }), lu('Machine', r => r.machine, 'txt', { w: 150 }), lu('Score %', r => +r.pct || 0, 'pct', { w: 96, obj: () => 100 }), lu('Conformes', r => r.ok, 'nb', { w: 108 }), lu('Contrôlés', r => r.total, 'nb', { w: 104 }), C('N° Bon', 'bon', 'txt', { w: 116 }), C('Observations', 'obs', 'long', { w: 320 })] },
    { id: 'palans', n: 'Palans', c: 'palans', voir: r => ouvrirControle('palans', r), plus: () => location.hash = '#/terrain/palans', fige: 1, cols: [
      C('Date', 'date', 'date'), mois, lu('Palan', r => r.equip, 'txt', { w: 190 }), lu('Score %', r => +r.pct || 0, 'pct', { w: 96, obj: () => 100 }), lu('Conformes', r => r.ok, 'nb', { w: 108 }), lu('Contrôlés', r => r.total, 'nb', { w: 104 }), C('Observations', 'obs', 'long', { w: 320 })] },
    { id: 'rapports', n: 'Rapports de tournée', c: 'rapports', voir: r => Act.rapportVoir({ id: r.id }), plus: () => Act.rapport({}), fige: 1, cols: [
      C('Date', 'date', 'date'), mois, C('Horaire', 'horaire', 'sel', { o: () => POSTES, w: 116 }), C('Animateur', 'animateur', 'txt', { w: 160 }), ...[['AT', 'at'], ['Presque AT', 'pat'], ['Soins', 'soins'], ['Actions planifiées', 'actPlan'], ['Actions réalisées', 'actReal'], ['NC MAJ', 'ncMaj'], ['NC MIN', 'ncMin']].map(([h, k]) => C(h, k, 'nb', { z: 1, w: 62 + h.length * 6 })), lu('NC Total', r => (+r.ncMaj || 0) + (+r.ncMin || 0), 'nb', { w: 100 }),
      ...[['Permis feu', 'feu'], ['Permis hauteur', 'haut'], ['Permis chimique', 'chim'], ['Permis nettoyage', 'nett'], ['Formation recrues', 'recru'], ['Sensibilisation', 'sens'], ['Dérogation', 'derog']].map(([h, k]) => C(h, 'permisDetail.' + k, 'nb', { z: 1, w: 62 + h.length * 6 })), lu('Scores', r => r.scores, 'txt', { w: 300 }), C('Action majeure', 'action', 'long', { w: 300 }), C('N° Bon', 'bon', 'txt', { w: 116 }), C('Responsable', 'resp', 'txt', { w: 180 }), C('État', 'etat', 'txt', { w: 110 })] },
    { id: 'enquetes', n: 'Fiches d’enquête', c: 'enquetes', voir: r => Act.enqueteVoir({ id: r.id }), plus: () => Act.enquete({}), fige: 1, cols: [
      lu('N°', r => ctx.num[r.id], 'txt', { w: 122 }), C('Date', 'date', 'date'), C('Type', 'type', 'sel', { o: () => ['NC SST', 'Incident', 'Presque accident', 'Réclamation'], w: 120 }), lu('Zone / Machine', r => r.zone, 'txt', { w: 140 }), C('Émetteur', 'emetteur', 'txt', { w: 160 }), lu('Canal', r => r.canal, 'txt', { w: 190 }), C('Description', 'desc', 'long', { w: 320 }), C('Causes', 'causes', 'long', { w: 300 }), lu('Actions', r => (r.actions || []).map(a => a.action).filter(Boolean).join(' ; '), 'txt', { w: 320 }), lu('Responsables', r => uniq((r.actions || []).map(a => a.resp)).join(' ; '), 'txt', { w: 190 }), lu('N° Bon', r => r.bon, 'txt', { w: 130 }), lu('Participants', r => (r.participants || []).filter(p => p.nom).map(p => `${p.nom} (${p.qualite || ''})`).join(' ; '), 'txt', { w: 300 }), lu('Statut', r => ctx.soldee(r) ? 'Soldée' : 'En cours', 'txt', { w: 104 }), lu('Fiche signée', r => r.photoFo02Signee ? 'Oui' : 'Non', 'txt', { w: 116 })] },
    { id: 'accidents', n: 'Accidents de travail', c: 'rapportsFo04', voir: r => Act.fo04Voir({ id: r.id }), plus: () => Act.fo04({}), fige: 1, cols: [
      lu('Référence', r => ec2(r.num).replace(/^FO04-/, 'N° '), 'txt', { w: 128 }), C('Date enquête', 'dateEnquete', 'date', { w: 128 }), C('Date accident', 'accDate', 'date', { w: 128 }), C('Heure', 'accHeure', 'heure', { w: 90 }), lu('Type', r => r.accType, 'txt', { w: 130 }), C('Victime', 'vicNom', 'txt', { w: 170 }), C('Matricule', 'vicMat', 'txt', { w: 104 }), C('Poste', 'vicPoste', 'txt', { w: 130 }), C('Service', 'vicService', 'txt', { w: 130 }), C('Lieu', 'accLieu', 'txt', { w: 160 }), C('Circonstances', 'accCirc', 'long', { w: 320 }), C('Lésions', 'accLes', 'long', { w: 220 }), C('Jours arrêt', 'arretJours', 'nb', { w: 104, z: 1 }), C('Causes', 'causes', 'long', { w: 300 })] },
    { id: 'soins', n: 'Soins', c: 'soinsInternes', voir: r => Act.soinVoir({ id: r.id }), plus: () => Act.soin({}), fige: 1, cols: [
      C('Date', 'date', 'date'), C('Heure', 'heure', 'heure', { w: 90 }), C('Opérateur', 'operateur', 'txt', { w: 170 }), C('Machine / Lieu', 'machine', 'txt', { w: 160 }), C('Description', 'description', 'long', { w: 320 }), C('Soins appliqués', 'soins', 'long', { w: 260 }), C('Causes', 'causes', 'long', { w: 260 }), lu('Arrêt', r => r.arret ? 'Oui' : 'Non', 'txt', { w: 80 })] },
    { id: 'permis', n: 'Permis', c: 'permis', voir: r => Act.permisVoir({ id: r.id }), plus: () => location.hash = '#/permis', fige: 1, cols: [
      lu('Permis', r => (M.PERMIS_META[r.type] || {}).title || r.type, 'txt', { w: 230 }), C('Date début', 'dateDebut', 'date', { w: 120 }), C('Heure début', 'heureDebut', 'heure', { w: 110 }), C('Date fin', 'dateFin', 'date'), C('Heure fin', 'heureFin', 'heure', { w: 96 }), C('Demandeur', 'demandeur', 'txt', { w: 170 }), C('Service / Sous-traitant', 'service', 'txt', { w: 190 }), C('Lieu', 'lieu', 'txt', { w: 190 }), C('Nature des travaux', 'nature', 'long', { w: 300 }), C('Équipe', 'equipe', 'long', { w: 260 }), C('Chargé', 'charge', 'txt', { w: 160 }), C('N° Bon', 'bon', 'txt', { w: 116 }), lu('EPI', r => (r.extra || {}).epi, 'txt', { w: 260 }), C('Statut', 'statut', 'sel', { o: () => ['En cours', 'Clôturé'], w: 110 })] },
    { id: 'plans', n: 'Plans de prévention', c: 'plansPrev', voir: r => Act.planVoir({ id: r.id }), plus: () => Act.plan({}), fige: 1, cols: [
      C('Entreprise', 'entreprise', 'txt', { w: 170 }), C('Date', 'date', 'date'), C('Organisme', 'organisme', 'txt', { w: 130 }), C('Représentant', 'representant', 'txt', { w: 170 }), C('Chargé opération', 'charge', 'txt', { w: 170 }), C('Lieu', 'lieu', 'txt', { w: 190 }), C('Nature', 'nature', 'long', { w: 320 }), C('Date début', 'dateDebut', 'date', { w: 120 }), C('Date fin', 'dateFin', 'date'), lu('Nb personnes', r => ec2(r.personnel).split('\n').filter(Boolean).length, 'nb', { w: 122 }), C('Statut', 'statut', 'sel', { o: () => ['En cours', 'Clôturé'], w: 110 })] }
  ];
  const feuille = id => FEUILLES.find(f => f.id === id), E = { f: 'bord', et: {}, zoom: lireLs('zoom', matchMedia('(max-width:899px)').matches ? .85 : 1), haut: lireLs('haut', false), larg: lireLs('larg', {}), b: { z: '', m: '', g: '', q: '' } };
  const et = (id = E.f) => E.et[id] || (E.et[id] = { filtres: {}, tri: null, rech: '', r: 0, c: 0, r2: 0, c2: 0, lig: new Set(), sx: 0, sy: 0 });
  let ctx = {}, vue = [], cols = [], X = [], edit = null, menu = null, glisse = null, rafR = 0, refaire = 0;
  const valeur = (col, r) => col.g ? col.g(r) : col.k.includes('.') ? (r[col.k.split('.')[0]] || {})[col.k.split('.')[1]] : r[col.k];
  const brutDe = (col, r) => { const v = valeur(col, r); return col.t === 'oui' ? (v ? 'Oui' : 'Non') : v == null || v === '' ? (col.z ? 0 : '') : v; };
  const montre = (col, r) => { const v = brutDe(col, r); return v === '' ? '' : col.t === 'date' ? (/^\d{4}-/.test(v) ? frDate(v) : ec2(v)) : col.t === 'pct' ? ec2(Math.round(v * 100) / 100).replace('.', ',') + ' %' : col.t === 'nb' ? ec2(v).replace('.', ',') : ec2(v); };
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], nomMois = k => /^\d{4}-\d\d/.test(k) ? MOIS[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4) : '(Vide)';
  /* Valeur proposée dans le filtre : une date se filtre par mois. */
  const cleF = (col, r) => col.t === 'date' ? ec2(brutDe(col, r)).slice(0, 7) : montre(col, r);
  const lettre = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };
  const H1 = () => E.haut ? 78 : 31;

  function contexte() {
    const num = numFo02(), de = {}, tot = {}; D().enquetes.forEach(q => { [q.ecartId, ...(q.ecartIds || [])].filter(Boolean).forEach(i => { de[i] = de[i] || q.id; }); });
    D().ecarts.forEach(e => { const q = num[e.enqueteId] ? e.enqueteId : de[e.id]; if (!q) return; de[e.id] = q; const t = tot[q] || (tot[q] = [0, 0]); t[1]++; if (clos(e)) t[0]++; });
    ctx = { num, fiche: e => num[de[e.id]] || '', avance: e => { const t = tot[de[e.id]]; return t ? `${t[0]} sur ${t[1]} réalisé${t[1] > 1 ? 's' : ''}` : ''; }, soldee: q => { const t = tot[q.id]; return t ? t[0] === t[1] : (q.actions || []).length > 0 && q.actions.every(a => a.dateReal); } };
  }
  const passe = (f, s, r, sauf) => Object.entries(s.filtres).every(([h, set]) => h === sauf || set.has(cleF(f.cols.find(c => c.h === h), r)));
  const norm = t => M.normPlainTxt(ec2(t));
  const lignes = (f, s, sauf) => { const q = norm(s.rech).split(/\s+/).filter(Boolean); return D()[f.c].filter(r => (f.an ? f.an(r) : parAn(r)) && passe(f, s, r, sauf) && (!q.length || (t => q.every(m => t.includes(m)))(norm(f.cols.map(c => montre(c, r)).join(' '))))); };
  function calculer() {
    contexte(); const f = feuille(E.f), s = et(); if (!f.c) return; cols = f.cols; let l = lignes(f, s);
    if (s.tri) { const c = cols.find(x => x.h === s.tri.h), k = s.tri.d; l = l.map((r, i) => [brutDe(c, r), i, r]).sort((a, b) => { const x = a[0], y = b[0]; if (x === '' || y === '') return (x === '') - (y === '') || a[1] - b[1]; return k * (typeof x === 'number' && typeof y === 'number' ? x - y : ec2(x).localeCompare(ec2(y), 'fr', { numeric: true })) || a[1] - b[1]; }).map(x => x[2]); } else if (f.tri) l = [...l].sort(f.tri);
    vue = l; X = [GOUT]; cols.forEach((c, i) => X.push(X[i] + larg(c))); const ids = new Set(l.map(r => r.id)); [...s.lig].forEach(i => ids.has(i) || s.lig.delete(i));
    s.r = Math.min(s.r, Math.max(0, l.length - 1)); s.r2 = Math.min(s.r2, Math.max(0, l.length - 1));
  }
  const larg = c => (E.larg[E.f + '|' + c.h]) || Math.max(c.w || 112, 52 + c.h.length * 8);

  /* ═════════ Cadre ═════════ */
  function monter() {
    $('#cls').innerHTML = H`<div class="cl-t"><button class="cl-r" data-k="sortir" aria-label="Retour à l’application">${ic('back')}</button><b>Classeur SST</b><div id="cl-an"></div><span class="cl-e" id="cl-etat" role="status"></span></div>
      <div class="cl-o" id="cl-outils"></div><div class="cl-f" id="cl-form" hidden></div><div class="cl-c" id="cl-corps"></div><div class="cl-b"><div class="cl-ong" role="tablist" id="cl-ong"></div><div class="cl-s" id="cl-stat"></div></div><div id="cl-tip" hidden></div>`;
    maj(true);
  }
  function maj(net) { if (!$('#cls')) return; if (net) return dessiner(); cancelAnimationFrame(refaire); refaire = requestAnimationFrame(() => { if (!edit) dessiner(); }); }
  function etatTxt() { const n = $c('#cl-etat'); if (!n) return; const a = Base.enAttente(); n.innerHTML = Base.demo ? 'Démonstration' : !navigator.onLine || Base.etat === 'hors' ? H`${ic('off')}<span>Hors ligne, ${a} à envoyer</span>` : a || Base.etat === 'envoi' ? H`${ic('sync')}<span>Enregistrement…</span>` : pousse === 2 ? H`${ic('sync')}<span>Google Sheet…</span>` : H`${ic('check')}<span>${pousse === 3 ? 'Application et Google Sheet à jour' : 'À jour'}</span>`; }
  function dessiner() {
    if (!$('#cls')) return; calculer(); const f = feuille(E.f), s = et(); etatTxt(); fermerMenu();
    $c('#cl-an').innerHTML = H`${selAnnee()}`; const nf = Object.keys(s.filtres).length;
    $c('#cl-ong').innerHTML = H`${FEUILLES.map(x => H`<button role="tab" data-k="onglet" data-v="${x.id}" aria-selected="${x.id === E.f}" class="${x.id === E.f ? 'on' : ''}">${x.n}</button>`)}`;
    const g = $c('#cl-g'), garde = g && g.dataset.f === E.f;
    if (!garde) $c('#cl-outils').innerHTML = f.c ? H`<label class="cl-q">${ic('search')}<input id="cl-rech" type="search" placeholder="Rechercher dans la feuille" value="${s.rech}" autocomplete="off"></label><button data-k="annuler" aria-label="Annuler" title="Annuler (Ctrl+Z)">${ic('undo')}</button><button data-k="refaire" aria-label="Rétablir" title="Rétablir (Ctrl+Y)" class="mir">${ic('undo')}</button><i></i><button data-k="plus">${ic('plus')}<span>Ajouter</span></button><button data-k="voir">${ic('edit')}<span>Ouvrir la fiche</span></button><button data-k="suppr" class="rg">${ic('trash')}<span>Supprimer</span></button><i></i><button data-k="vider">${ic('filter')}<span>Effacer les filtres</span></button><button data-k="haut">${ic('menu')}<span>Texte complet</span></button><button data-k="copier" title="Copier (Ctrl+C)">${ic('copy')}<span>Copier</span></button><button data-k="excel">${ic('dl')}<span>Excel</span></button><i></i><button data-k="zm" aria-label="Réduire">−</button><em id="cl-z"></em><button data-k="zp" aria-label="Agrandir">+</button>` : H`<button data-k="liste">${ic('ecarts')}<span>Voir les lignes de cette sélection</span></button><button data-k="bvider">${ic('filter')}<span>Effacer les filtres</span></button><button data-k="excel">${ic('dl')}<span>Excel</span></button><button data-k="pdf">${ic('pdf')}<span>Imprimer</span></button>`;
    $c('#cl-form').hidden = !f.c;
    if (!f.c) { const c = $c('#cl-corps'), y = c.scrollTop; c.className = 'cl-c bord'; c.innerHTML = String(bord()); c.scrollTop = y; $c('#cl-stat').textContent = ''; return; }
    const o = (k, v, c) => { const b = $c(`#cl-outils [data-k=${k}]`); if (b) b[v] = c; }; o('annuler', 'disabled', !pile.length); o('refaire', 'disabled', !avant.length); o('vider', 'disabled', !nf && !s.rech && !s.tri); o('haut', 'className', E.haut ? 'on' : ''); if (!admin()) ['plus', 'suppr'].forEach(k => o(k, 'hidden', true)); $c('#cl-z').textContent = Math.round(E.zoom * 100) + '%';
    if (!garde) { $c('#cl-corps').className = 'cl-c'; $c('#cl-corps').innerHTML = H`<div class="cl-g" id="cl-g" tabindex="0" role="grid" aria-label="${f.n}" data-f="${E.f}"><div class="cl-in"><div class="cl-h"></div><div class="cl-l"></div></div></div>`; }
    const gr = $c('#cl-g'), W = X[X.length - 1]; gr.style.setProperty('--z', E.zoom); gr.classList.toggle('hh', E.haut); const inn = $('.cl-in', gr); inn.style.width = W + 'px'; inn.style.height = L1 + L2 + Math.max(vue.length * H1(), 120) + 24 + 'px';
    const fg = figees(f);
    $('.cl-h', gr).innerHTML = H`<div class="cl-h1"><span class="cl-n" style="width:${GOUT}px"></span>${cols.map((c, i) => H`<span class="${i < fg ? 'fx' : ''}" style="width:${larg(c)}px;${i < fg ? `left:${X[i]}px` : ''}" data-l="${i}">${lettre(i)}</span>`)}</div><div class="cl-h2"><span class="cl-n" style="width:${GOUT}px"><button data-k="toutes" aria-label="Tout sélectionner"></button></span>${cols.map((c, i) => H`<span class="${i < fg ? 'fx' : ''} ${s.filtres[c.h] ? 'fl' : ''}" style="width:${larg(c)}px;${i < fg ? `left:${X[i]}px` : ''}"><b title="${c.h}">${c.h}</b>${s.tri && s.tri.h === c.h ? H`<u>${s.tri.d > 0 ? '▲' : '▼'}</u>` : ''}<button data-k="filtre" data-i="${i}" aria-label="Filtrer ${c.h}">${ic(s.filtres[c.h] ? 'filter' : 'down')}</button><i data-tire="${i}"></i></span>`)}</div>`;
    if (!garde) { gr.scrollLeft = s.sx; gr.scrollTop = s.sy; gr.focus({ preventScroll: true }); } peindre(); barre();
  }
  /* Sur un petit écran, une seule colonne reste figée. */
  const figees = f => $c('#cl-corps').clientWidth < 700 ? (X[1] * E.zoom < $c('#cl-corps').clientWidth * .6 ? 1 : 0) : f.fige;
  const teinte = (c, v, r) => { const t = ec2(v); if (c.h === 'Gravité') return t === 'MAJ' ? 'r' : 'o'; if (c.h === 'Statut') return /Réalisé|Soldée|Clôturé/.test(t) ? 'v' : /Attente/.test(t) ? 'r' : 'o'; if (c.t === 'pct' && c.obj) return +brutDe(c, r) >= c.obj(r) ? 'v' : 'o'; if (c.h === 'Priorité') return t === 'P1' ? 'r' : t === 'P2' ? 'o' : ''; if (c.h === 'Fiche signée') return t === 'Oui' ? 'v' : ''; return ''; };
  function peindre() {
    const gr = $c('#cl-g'); if (!gr) return; const z = E.zoom, h = H1(), s = et(), fg = figees(feuille(E.f)), a = Math.max(0, Math.floor((gr.scrollTop / z) / h) - 6), b = Math.min(vue.length, Math.ceil((gr.scrollTop + gr.clientHeight) / z / h) + 6), [r0, r1, c0, c1] = plage(); let t = '';
    for (let i = a; i < b; i++) { const r = vue[i]; t += `<div class="cl-row${i % 2 ? ' p' : ''}${s.lig.has(r.id) ? ' sl' : ''}" style="top:${i * h}px;height:${h}px"><span class="cl-n" data-r="${i}" style="width:${GOUT}px">${i + 1}</span>`; cols.forEach((c, k) => { const v = montre(c, r), q = teinte(c, v, r), in_ = i >= r0 && i <= r1 && k >= c0 && k <= c1; t += `<span data-r="${i}" data-c="${k}" class="c${k < fg ? ' fx' : ''}${c.t === 'nb' || c.t === 'pct' ? ' n' : ''}${c.k ? '' : ' ro'}${in_ ? ' in' : ''}${i === s.r && k === s.c ? ' ac' : ''}" style="width:${larg(c)}px;${k < fg ? `left:${X[k]}px` : ''}"><em${q ? ` class="t${q}"` : ''}>${esc(v)}</em></span>`; }); t += '</div>'; }
    $('.cl-l', gr).innerHTML = t || '<p class="cl-v">Aucune ligne. Effacez les filtres ou changez d’année.</p>';
    $$('.cl-h1 [data-l]', gr).forEach(x => x.classList.toggle('on', +x.dataset.l >= c0 && +x.dataset.l <= c1));
  }
  const plage = () => { const s = et(); return [Math.min(s.r, s.r2), Math.max(s.r, s.r2), Math.min(s.c, s.c2), Math.max(s.c, s.c2)]; };
  function barre() {
    const s = et(), r = vue[s.r], c = cols[s.c], n = $c('#cl-form'); if (!n) return;
    n.innerHTML = r && c ? H`<b>${lettre(s.c)}${s.r + 1}</b><span>${montre(c, r)}</span>${admin() && c.k ? H`<button data-k="modif">${ic('edit')} Modifier</button>` : H`<small>${c.h === 'Zone' ? 'Suit la machine' : 'Calculé'}</small>`}` : H`<b>—</b><span></span>`;
    const [r0, r1, c0, c1] = plage(), v = []; let nb = 0; if (r1 > r0 || c1 > c0) for (let i = r0; i <= r1; i++) for (let k = c0; k <= c1; k++) { const x = vue[i] && brutDe(cols[k], vue[i]); if (x !== '' && x != null) { nb++; if (typeof x === 'number' || ((cols[k].t === 'nb' || cols[k].t === 'pct') && !isNaN(+x))) v.push(+x); } }
    const f = feuille(E.f), T = D()[f.c].filter(x => f.an ? f.an(x) : parAn(x)).length, som = v.reduce((a, b) => a + b, 0), fr = x => ec2(Math.round(x * 100) / 100).replace('.', ',');
    $c('#cl-stat').innerHTML = H`${s.lig.size ? H`<b>${s.lig.size} ligne${s.lig.size > 1 ? 's' : ''} sélectionnée${s.lig.size > 1 ? 's' : ''}</b>` : ''}${nb ? H`<span>Nombre : ${nb}</span>` : ''}${v.length > 1 ? H`<span>Moyenne : ${fr(som / v.length)}</span><span>Somme : ${fr(som)}</span>` : ''}<span>${vue.length === T ? `${T} lignes` : `${vue.length} lignes sur ${T}`}</span>`;
  }
  function aller(r, c, etend) {
    const s = et(); if (!vue.length) return; r = Math.max(0, Math.min(vue.length - 1, r)); c = Math.max(0, Math.min(cols.length - 1, c)); if (etend) { s.r2 = r; s.c2 = c; } else { s.r = s.r2 = r; s.c = s.c2 = c; s.lig.clear(); }
    const g = $c('#cl-g'), z = E.zoom, h = H1(), y = r * h * z, fg = figees(feuille(E.f)), gx = X[Math.min(fg, cols.length)] * z, vh = g.clientHeight - (L1 + L2) * z;
    if (y < g.scrollTop) g.scrollTop = y; else if (y + h * z > g.scrollTop + vh) g.scrollTop = y + h * z - vh + 2;
    if (c >= fg) { const x = X[c] * z, w = larg(cols[c]) * z; if (x - g.scrollLeft < gx) g.scrollLeft = x - gx; else if (x + w > g.scrollLeft + g.clientWidth) g.scrollLeft = Math.min(x - gx, x + w - g.clientWidth + 2); }
    peindre(); barre();
  }

  /* ═════════ Écriture : une opération = un retour arrière ═════════ */
  const pile = [], avant = [];
  function operation(f, fn) {
    const L = uniq(['ecarts', 'enquetes', f.c]), A = {}; L.forEach(c => A[c] = new Map(D()[c].map(x => [x.id, clone(x)]))); const ko = fn(), d = [];
    L.forEach(c => { const B = new Map(D()[c].map(x => [x.id, x])); A[c].forEach((x, i) => { const y = B.get(i); if (!y) d.push([c, i, x, null]); else if (JSON.stringify(x) !== JSON.stringify(y)) d.push([c, i, x, clone(y)]); }); B.forEach((y, i) => A[c].has(i) || d.push([c, i, null, clone(y)])); });
    if (d.length) { pile.push(d); if (pile.length > 60) pile.shift(); avant.length = 0; marquer(); } maj(); return ko;
  }
  /* Ne remet que les champs touchés : ce qui a changé ailleurs entre-temps est gardé. */
  function rejouer(d, sens) {
    d.forEach(([c, i, a, b]) => { const de = sens ? a : b, vers = sens ? b : a, x = Base.trouver(c, i); if (!vers) return x && Base.supprimer(c, i); if (!x || !de) return Base.enregistrer(c, vers, true); const p = {}; uniq([...Object.keys(de), ...Object.keys(vers)]).forEach(k => { if (JSON.stringify(de[k]) !== JSON.stringify(vers[k])) p[k] = vers[k]; }); Base.enregistrer(c, Object.assign(clone(x), clone(p)), true); });
    marquer(); maj();
  }
  const annuler = () => { const d = pile.pop(); if (!d) return; avant.push(d); rejouer(d, false); dire('Annulé.', 'info'); }, retablir = () => { const d = avant.pop(); if (!d) return; pile.push(d); rejouer(d, true); dire('Rétabli.', 'info'); };
  const dateIso = v => { let m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v); if (m) return m[0]; m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(v); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };
  /* Écrit une cellule. Retourne le motif de refus, ou rien. */
  function poser(f, id, col, v) {
    if (!col.k) return `« ${col.h} » se calcule tout seul.`; const x = Base.trouver(f.c, id); if (!x) return 'Cette ligne n’existe plus.'; v = ec2(v).trim();
    if (v === ec2(brutDe(col, x))) return;
    if (col.t === 'date' && v) { const d = dateIso(v); if (!d || isNaN(new Date(d)) || new Date(d).toISOString().slice(0, 10) !== d) return `Date incorrecte : ${v}`; v = d; }
    if (col.t === 'date' && !v && /^(date|dateDebut|accDate)$/.test(col.k)) return `« ${col.h} » est obligatoire.`;
    if (col.t === 'heure' && v && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) return `Heure incorrecte : ${v}`;
    if (col.t === 'nb') { const n = +v.replace(',', '.'); if (v === '' || isNaN(n) || n < 0) return `Nombre attendu dans « ${col.h} ».`; v = n; }
    if (col.t === 'sel') { const o = col.o(), y = o.find(q => norm(q) === norm(v)); if (!y) return `« ${v || 'vide'} » n’est pas dans la liste de « ${col.h} ».`; v = y; }
    if (col.t === 'oui') { if (!/^(oui|non)$/i.test(v)) return 'Répondez Oui ou Non.'; v = /^oui$/i.test(v); }
    const n = clone(x); if (col.k.includes('.')) { const [a, b] = col.k.split('.'); n[a] = { ...(n[a] || {}), [b]: v }; } else n[col.k] = v;
    if (f.c === 'ecarts') {
      if (col.k === 'statut') { if (v === 'Réalisé') n.dateReal = n.dateReal || jour(); else { n.dateReal = ''; if (v === 'Planifié' && !/\d{3,}/.test(n.bon || '') && !estTracage(n)) return 'Saisissez d’abord le N° de bon : l’écart passera en « Planifié » tout seul.'; if (v === 'Attente Bon' && /\d{3,}/.test(n.bon || '')) return 'Cet écart a déjà un bon. Videz d’abord la case « N° Bon ».'; if (estDirect(n.bon)) n.bon = ''; } }
      if (col.k === 'dateReal') { n.statut = v ? 'Réalisé' : /\d{3,}/.test(n.bon || '') || estTracage(n) ? 'Planifié' : 'Attente Bon'; if (!v && estDirect(n.bon)) n.bon = ''; }
      if (n.statut === 'Réalisé' && n.dateReal && n.dateReal < n.date) return `Réalisé le ${frDate(n.dateReal)}, avant la détection du ${frDate(n.date)}.`;
      if (col.k === 'machine') { n.zone = zoneDe(v) || n.zone; n.canal = canalDe(n.canal, v); } if (col.k === 'risque') n.desc = v;
      if (/^ider|^exigence/.test(col.k)) { if (/^ider/.test(col.k) && !v) return 'La cotation commence à 1.'; Object.assign(n, ider(n)); }
    }
    if (f.c === 'tournees' && /^(date|poste)$/.test(col.k) && D().tournees.some(t => t.id !== id && t.date === n.date && t.poste === n.poste && memeM(t.machine, n.machine))) return `${n.machine} a déjà une check-list ce jour et ce poste.`;
    if ((f.c === 'organes' || f.c === 'palans') && col.k === 'date' && D()[f.c].some(t => t.id !== id && ec2(t.date).slice(0, 7) === v.slice(0, 7) && (f.c === 'organes' ? memeM(t.machine, n.machine) : t.equip === n.equip))) return 'Ce contrôle existe déjà pour ce mois.';
    if (!Base.enregistrer(f.c, n, true)) return 'Modification refusée.'; if (f.c === 'ecarts') { const ap = Base.trouver('ecarts', id); lierFo02(ap); suivreEcart(x, Base.trouver('ecarts', id)); }
  }
  async function supprimer() {
    const f = feuille(E.f), s = et(); if (!admin() || !vue.length) return; const ids = s.lig.size ? vue.filter(r => s.lig.has(r.id)).map(r => r.id) : (([a, b]) => vue.slice(a, b + 1).map(r => r.id))(plage()), n = ids.length, r = Base.trouver(f.c, ids[0]);
    if (!await choisir(n > 1 ? `Supprimer ${n} lignes de « ${f.n} » ? Elles disparaîtront aussi de l’application et du Google Sheet.` : `Supprimer ${nomFiche(f.c, r)} ? La ligne disparaîtra aussi de l’application et du Google Sheet.`, [{ l: n > 1 ? `Oui, supprimer ${n} lignes` : 'Oui, supprimer', v: 1, c: 'rougeb', i: 'trash' }])) return focus();
    s.lig.clear(); s.r2 = s.r; operation(f, () => ids.forEach(i => oterFiche(f.c, i))); dire(n > 1 ? `${n} lignes supprimées.` : 'Ligne supprimée.', 'ok', ['Annuler', annuler]); focus();
  }
  const focus = () => { const g = $c('#cl-g'); if (g) g.focus({ preventScroll: true }); };

  /* ═════════ Lien avec le Google Sheet ═════════ */
  let pousse = 0, tP; // 1 : à envoyer, 2 : en cours, 3 : fait
  function marquer() { pousse = 1; planifier(); }
  function planifier() { clearTimeout(tP); if (pousse !== 1 || Base.demo) return; tP = setTimeout(async () => { if (Base.enAttente() || Base.etat !== 'ok') return; pousse = 2; etatTxt(); const r = await Api.appel({ a: 'tableaux', s: Base.jeton }, 90000); if (pousse === 2) pousse = r.ok ? 3 : 0; etatTxt(); if (pousse === 1) planifier(); }, 3500); }
  Base.surChange(t => { if (t === 'etat') { if (Base.etat === 'ok') planifier(); etatTxt(); } });
  setInterval(() => { if ($('#cls') && !document.hidden && !edit && document.body.dataset.etat === 'app') Base.sync(); }, 45000);

  /* ═════════ Saisie dans la cellule ═════════ */
  function editer(init) {
    const s = et(), r = vue[s.r], c = cols[s.c], f = feuille(E.f); if (!r || !admin()) return; if (!c.k) return dire(c.h === 'Zone' ? 'La zone suit la machine : changez la machine.' : `« ${c.h} » se calcule tout seul. Ouvrez la fiche pour changer ce qui le compose.`, 'info'); aller(s.r, s.c);
    const g = $c('#cl-g'), cel = $(`.cl-row [data-r="${s.r}"][data-c="${s.c}"]`, g); if (!cel) return; const v = brutDe(c, r), t = c.t, d = document.createElement('div'); d.className = 'cl-ed';
    const larges = t === 'long' ? Math.max(larg(c), 340) : Math.max(larg(c), t === 'nb' ? 90 : 170), fx = cel.classList.contains('fx'), a = cel.getBoundingClientRect(), bo = $c('#cl-corps').getBoundingClientRect(), w = Math.min(larges * E.zoom, bo.width - 16);
    d.style.cssText = `left:${Math.max(4, Math.min(a.left - bo.left, bo.width - w - 8))}px;top:${Math.min(a.top - bo.top, bo.height - (t === 'long' ? 130 : 50))}px;width:${w}px;min-height:${a.height}px`;
    d.innerHTML = t === 'sel' || t === 'oui' ? H`<select>${F.sel([...(t === 'oui' ? ouiNon : uniq([...c.o(), v]))], v)}</select>` : t === 'long' ? H`<textarea rows="5">${init ?? v}</textarea>` : H`<input type="${t === 'date' ? 'date' : t === 'heure' ? 'time' : 'text'}" ${brut(t === 'nb' ? 'inputmode="decimal"' : '')} value="${init ?? v}">`;
    $c('#cl-corps').append(d); const i = d.firstElementChild; edit = { d, i, id: r.id, c, f, v: ec2(v) }; i.focus(); if (i.select && init == null && t !== 'date' && t !== 'heure') i.select(); else if (init != null && i.setSelectionRange) i.setSelectionRange(i.value.length, i.value.length);
    i.onblur = () => valider(0, 0); if (t === 'sel' || t === 'oui') { i.onchange = () => valider(0, 0); try { i.showPicker(); } catch { } }
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); fermerEdit(); } else if (e.key === 'Tab') { e.preventDefault(); valider(0, e.shiftKey ? -1 : 1); } else if (e.key === 'Enter' && !(e.altKey || (e.shiftKey && t === 'long'))) { e.preventDefault(); valider(1, 0); } else if (e.key === 'Enter' && e.altKey && t === 'long') { e.preventDefault(); i.setRangeText('\n', i.selectionStart, i.selectionEnd, 'end'); } };
  }
  function fermerEdit() { if (!edit) return; const d = edit.d; edit.i.onblur = null; edit = null; d.remove(); focus(); }
  function valider(dr, dc) { if (!edit) return; const { id, c, f, v, i } = edit, n = i.value; fermerEdit(); const s = et(); if (n !== v) { const ko = operation(f, () => poser(f, id, c, n)); if (ko) { dire(ko, 'ko'); maj(); return; } } if (dr || dc) requestAnimationFrame(() => requestAnimationFrame(() => aller(s.r + dr, s.c + dc))); }
  const texteDe = () => { const s = et(), [a, b, c, d] = plage(), net = t => /[\t\n"]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t, L = s.lig.size ? vue.filter(r => s.lig.has(r.id)) : vue.slice(a, b + 1), K = s.lig.size ? cols : cols.slice(c, d + 1); return (s.lig.size ? K.map(x => x.h).join('\t') + '\n' : '') + L.map(r => K.map(x => net(montre(x, r))).join('\t')).join('\n'); };
  const copier = async () => { try { await navigator.clipboard.writeText(texteDe()); dire('Copié. Collez dans Excel ou ici.'); } catch { dire('Copie refusée par le navigateur.', 'ko'); } focus(); };
  function lireTsv(t) { const L = [[]]; let c = '', g = false; t = t.replace(/\r/g, '').replace(/\n$/, ''); for (let i = 0; i < t.length; i++) { const x = t[i]; if (g) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else g = false; } else c += x; } else if (x === '"' && !c) g = true; else if (x === '\t') { L[L.length - 1].push(c); c = ''; } else if (x === '\n') { L[L.length - 1].push(c); c = ''; L.push([]); } else c += x; } L[L.length - 1].push(c); return L; }
  function coller(t) {
    if (!admin() || !t) return; const T = lireTsv(t), f = feuille(E.f), [a, b, c, d] = plage(), un = T.length === 1 && T[0].length === 1, nr = un ? b - a + 1 : T.length, nc = un ? d - c + 1 : Math.max(...T.map(x => x.length)), ids = vue.slice(a, a + nr).map(r => r.id); let ok = 0; const ko = [];
    operation(f, () => ids.forEach((id, i) => { for (let k = 0; k < nc; k++) { const col = cols[c + k], v = un ? T[0][0] : T[i][k]; if (!col || v == null) continue; const e = poser(f, id, col, v); e ? ko.push(e) : ok++; } })); dire(ko.length ? `${ok} cellules collées, ${ko.length} refusées : ${ko[0]}` : `${ok} cellule${ok > 1 ? 's' : ''} collée${ok > 1 ? 's' : ''}.`, ko.length ? 'info' : 'ok', ok ? ['Annuler', annuler] : undefined);
  }
  const ouvrirControle = (c, r) => { Etat.mois = ec2(r.date).slice(0, 7); const z = c === 'organes' ? M.zoneForRecord(r) || M.ORGANES_ZONES.find(x => x.machines.some(m => memeM(m, r.machine))) : null; Act.controle({ c, z: z ? z.id : 'P', m: c === 'organes' ? r.machine : r.equip }); };

  /* ═════════ Filtre de colonne ═════════ */
  function fermerMenu() { if (menu) { Calques.oublier(menu); menu.remove(); menu = null; } }
  function ouvrirMenu(i, b) {
    const ex = menu && menu.dataset.i === String(i); fermerMenu(); if (ex) return; const c = cols[i], s = et(), f = feuille(E.f), N = new Map(); lignes(f, s, c.h).forEach(r => { const k = cleF(c, r); N.set(k, (N.get(k) || 0) + 1); });
    const nbv = t => parseFloat(t.replace(',', '.')), V = [...N.keys()].sort((a, b) => a === '' ? 1 : b === '' ? -1 : c.t === 'nb' || c.t === 'pct' ? nbv(a) - nbv(b) : c.t === 'date' ? b.localeCompare(a) : a.localeCompare(b, 'fr', { numeric: true })), on = new Set(s.filtres[c.h] || V);
    const m = document.createElement('div'); m.className = 'cl-m'; m.dataset.i = i; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Filtrer ' + c.h); const date = c.t === 'date', nb = c.t === 'nb' || c.t === 'pct', lib = v => v === '' ? '(Vide)' : date ? nomMois(v) : v;
    m.innerHTML = H`<b class="cl-mt">${c.h}</b><button data-t="1">${ic('up')} ${date ? 'Du plus ancien au plus récent' : nb ? 'Du plus petit au plus grand' : 'Trier de A à Z'}</button><button data-t="-1">${ic('down')} ${date ? 'Du plus récent au plus ancien' : nb ? 'Du plus grand au plus petit' : 'Trier de Z à A'}</button><input type="search" placeholder="Rechercher" aria-label="Rechercher une valeur"><div class="cl-mv"></div><div class="cl-mb"><button data-f="x">Effacer</button><button data-f="ok" class="or">Appliquer</button></div>`;
    const L = $('.cl-mv', m), q = $('input', m), montrer = () => { const t = norm(q.value), l = V.filter(v => norm(lib(v)).includes(t)), tous = l.every(v => on.has(v)); L.innerHTML = H`<label><input type="checkbox" data-tous ${brut(tous ? 'checked' : '')}><span>${q.value ? 'Tous les résultats' : 'Tout sélectionner'}</span></label>${l.slice(0, 400).map(v => H`<label><input type="checkbox" data-v="${v}" ${brut(on.has(v) ? 'checked' : '')}><span>${lib(v)}</span><small>${N.get(v)}</small></label>`)}`; return l; }; let l = montrer();
    /* Comme dans Excel : chercher une valeur ne garde que les résultats. */
    q.oninput = () => { on.clear(); const t = norm(q.value); V.forEach(v => { if (!t || norm(lib(v)).includes(t)) on.add(v); }); l = montrer(); }; q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') appl(); if (e.key === 'Escape') { fermerMenu(); focus(); } };
    const appl = () => { if (!on.size) return dire('Cochez au moins une valeur.', 'info'); if (on.size === V.length) delete s.filtres[c.h]; else s.filtres[c.h] = new Set(on); s.r = s.r2 = 0; $c('#cl-g').scrollTop = 0; fermerMenu(); dessiner(); focus(); };
    L.onchange = e => { const t = e.target; if ('tous' in t.dataset) l.forEach(v => t.checked ? on.add(v) : on.delete(v)); else t.checked ? on.add(t.dataset.v) : on.delete(t.dataset.v); if ('tous' in t.dataset) montrer(); else $('[data-tous]', L).checked = l.every(v => on.has(v)); };
    m.onclick = e => { e.stopPropagation(); const x = e.target.closest('button'); if (!x) return; if (x.dataset.t) { s.tri = { h: c.h, d: +x.dataset.t }; fermerMenu(); dessiner(); focus(); } else if (x.dataset.f === 'x') { delete s.filtres[c.h]; if (s.tri && s.tri.h === c.h) s.tri = null; fermerMenu(); dessiner(); focus(); } else if (x.dataset.f === 'ok') appl(); };
    $('#cls').append(m); menu = m; m.surFermer = () => { fermerMenu(); focus(); }; Calques.suivre(m); const a = b.getBoundingClientRect(), w = m.offsetWidth; m.style.left = Math.max(8, Math.min(a.right - w, innerWidth - w - 8)) + 'px'; m.style.top = a.bottom + 4 + 'px'; m.style.maxHeight = innerHeight - a.bottom - 16 + 'px'; if (matchMedia('(hover:hover)').matches) q.focus();
  }

  /* ═════════ Tableau de bord ═════════ */
  const ST = [['Réalisé', 'Clôturés', 'v'], ['Planifié', 'Planifiés', 'o'], ['Attente Bon', 'Attente bon', 'r']];
  const pc = v => v == null ? '—' : ec2(Math.round(v * 10) / 10).replace('.', ',') + ' %', moyP = l => l.length ? l.reduce((a, x) => a + (+x.pct || 0), 0) / l.length : null, confo = l => { const t = l.reduce((a, x) => a + (+x.total || 0), 0); return t ? l.reduce((a, x) => a + (+x.ok || 0), 0) * 100 / t : null; };
  const zOrg = o => { const m = zoneDe(o.machine); return m || ec2(o.zone).replace(/^.*\s[–-]\s/, ''); };
  function donnees() {
    const b = E.b, z = x => !b.z || x.zone === b.z, m = x => !b.m || ec2(x.date).slice(0, 7) === b.m, q = x => !b.q || memeM(x.machine, b.q), g = e => !b.g || grav(e) === b.g;
    return { z, m, q, g, ecA: D().ecarts.filter(parAnEc), toA: D().tournees.filter(parAn), orA: D().organes.filter(parAn) };
  }
  function bord() {
    const b = E.b, { z, m, q, g, ecA, toA, orA } = donnees(), ec = ecA.filter(e => z(e) && m(e) && q(e) && g(e)), to = toA.filter(t => z(t) && m(t) && q(t)), or = orA.filter(o => (!b.z || zOrg(o) === b.z) && m(o) && q(o)), cl = ec.filter(clos).length, at = ec.filter(attente).length, mo = ec.filter(e => ouvert(e) && grav(e) === 'MAJ').length;
    const zones = [...M.ZONES_TOURNEE, ...M.ZONES_ARCHIVE.filter(a => [...ecA, ...toA].some(x => x.zone === a.name))], moisL = uniq([...ecA, ...toA].map(x => ec2(x.date).slice(0, 7))).sort().reverse(), mach = machines();
    const ezt = ecA.filter(e => m(e) && q(e) && g(e)), T = zones.map(x => { const l = ezt.filter(e => e.zone === x.name), n = s => l.filter(e => (e.statut || 'Attente Bon') === s).length, mj = l.filter(e => ouvert(e) && grav(e) === 'MAJ').length, v = ST.map(s => n(s[0])); return { n: x.name, ma: x.machines.length > 1 ? `${x.machines.length} machines` : x.machines[0], ms: x.machines.join(', '), t: l.length, v, mj, tx: l.length ? v[0] * 100 / l.length : null, sc: moyP(toA.filter(t => t.zone === x.name && m(t) && q(t))), or: confo(orA.filter(o => zOrg(o) === x.name && m(o) && q(o))), p: mj >= 3 ? ['Focus urgent', 'r'] : l.length - v[0] > 0 ? ['À surveiller', 'o'] : ['Sous contrôle', 'v'] }; });
    const som = k => T.reduce((a, x) => a + k(x), 0), ty = TYPOS.map(t => { const l = ec.filter(e => typo(e) === t); return [t, l.length, l.filter(ouvert).length]; }), ca = CRITS.map(c => { const l = ec.filter(e => e.critCat === c), k = l.filter(clos).length; return [c, k, l.length - k, l.length]; });
    /* Douze mois : ceux de l'année choisie, sinon les douze derniers. */
    const an = Etat.annee || '', d0 = new Date(), mm = an ? Array.from({ length: 12 }, (_, i) => `${an}-${String(i + 1).padStart(2, '0')}`) : Array.from({ length: 12 }, (_, i) => jour(new Date(d0.getFullYear(), d0.getMonth() - 11 + i, 1)).slice(0, 7)), tous = D().ecarts.filter(e => z(e) && q(e) && g(e)), ra = D().rapports;
    const ev = mm.map(k => { const R = ra.filter(r => ec2(r.date).slice(0, 7) === k), s = f => R.reduce((a, r) => a + (+r[f] || 0), 0); return { k, d: tous.filter(e => ec2(e.date).slice(0, 7) === k).length, c: tous.filter(e => clos(e) && ec2(e.dateReal).slice(0, 7) === k).length, s: moyP(D().tournees.filter(t => z(t) && q(t) && ec2(t.date).slice(0, 7) === k)), at: s('at'), pat: s('pat'), so: s('soins') }; });
    const ml = mach.filter(x => !b.z || x.z === b.z).map(x => { const l = ecA.filter(e => memeM(e.machine, x.m) && m(e) && g(e)), t = toA.filter(y => memeM(y.machine, x.m) && m(y)), k = l.filter(clos).length; return [x.m, l.length, k, l.length - k, l.filter(e => ouvert(e) && grav(e) === 'MAJ').length, t.length ? frDate(t.map(y => y.date).sort().pop()) : '—', moyP(t)]; });
    const S = (k, l, o) => H`<label class="${b[k] ? 'on' : ''}"><span>${l}</span><select data-b="${k}">${F.sel(o, b[k])}</select></label>`, tu = (l, v, c, k) => H`<button class="bt ${c}" data-k="tuile" data-v="${k}"><span>${l}</span><b>${v}</b></button>`;
    const nn = (v, c) => H`<td class="n ${v && c ? 't' + c : ''}">${v || '–'}</td>`, leg = l => H`<div class="lg">${l.map(([n, c]) => H`<span><i class="f${c}"></i>${n}</span>`)}</div>`;
    return H`<div class="bd"><div class="bf">${S('z', 'Zone', [['', 'Toutes'], ...zones.map(x => [x.name, x.name])])}${S('m', 'Mois', [['', 'Tous'], ...moisL.map(x => [x, nomMois(x)])])}${S('g', 'Gravité', [['', 'Toutes'], ['MAJ', 'MAJ'], ['MIN', 'MIN']])}${S('q', 'Machine', [['', 'Toutes'], ...mach.filter(x => !b.z || x.z === b.z).map(x => [x.m, x.m])])}</div>
    <div class="bts">${tu('Écarts', ec.length, '', '')}${tu('Clôturés', cl, 'v', 'clos')}${tu('Ouverts', ec.length - cl, 'o', 'ouv')}${tu('Taux de clôture', ec.length ? pc(cl * 100 / ec.length) : '—', '', 'clos')}${tu('MAJ ouverts', mo, 'r', 'maj')}${tu('Attente de bon', at, 'r', 'att')}${tu('Score des tournées', pc(moyP(to)), 'v', 'tour')}${tu('Organes conformes', pc(confo(or)), '', 'org')}</div>
    <section class="bs"><h2>Performance par zone</h2><div class="bx"><table><thead><tr><th>Zone</th><th>Machines</th><th class="n">Total</th><th class="n">Clôturés</th><th class="n">Planifiés</th><th class="n">Attente bon</th><th class="n">MAJ ouverts</th><th class="n">Taux clôture</th><th class="n">Score tournées</th><th class="n">Organes</th><th>Priorité</th></tr></thead><tbody>${T.map(x => H`<tr data-k="bz" data-v="${x.n}" class="${b.z === x.n ? 'on' : ''}"><th>${x.n}</th><td title="${x.ms}">${x.ma}</td>${nn(x.t)}${nn(x.v[0], 'v')}${nn(x.v[1], 'o')}${nn(x.v[2], 'r')}${nn(x.mj, 'r')}<td class="n">${pc(x.tx)}</td><td class="n">${pc(x.sc)}</td><td class="n">${pc(x.or)}</td><td><em class="t${x.p[1]}">${x.p[0]}</em></td></tr>`)}</tbody><tfoot><tr><th>Total</th><td></td>${nn(som(x => x.t))}${nn(som(x => x.v[0]))}${nn(som(x => x.v[1]))}${nn(som(x => x.v[2]))}${nn(som(x => x.mj))}<td class="n">${pc(som(x => x.t) ? som(x => x.v[0]) * 100 / som(x => x.t) : null)}</td><td class="n">${pc(moyP(toA.filter(t => m(t) && q(t))))}</td><td class="n">${pc(confo(orA.filter(o => m(o) && q(o))))}</td><td></td></tr></tfoot></table></div></section>
    <div class="bg"><section class="bs"><h2>Écarts par zone et statut</h2>${leg(ST.map(s => [s[1], s[2]]))}${colonnes(T.map(x => ({ l: x.n, k: 'bz', v: x.n, on: b.z === x.n, s: x.v.map((n, i) => [n, ST[i][2], ST[i][1]]) })), 1)}</section>
    <section class="bs"><h2>Avancement des écarts</h2>${anneauB([[cl, 'v', 'Clôturés', 'clos'], [ec.length - cl - at, 'o', 'Planifiés', 'plan'], [at, 'r', 'Attente bon', 'att']])}</section>
    <section class="bs"><h2>Détectés et clôturés par mois</h2>${leg([['Détectés', 'b'], ['Clôturés', 'v']])}${colonnes(ev.map(x => ({ l: x.k.slice(5) + '/' + x.k.slice(2, 4), k: 'bm', v: x.k, on: b.m === x.k, s: [[x.d, 'b', 'Détectés'], [x.c, 'v', 'Clôturés']], t: nomMois(x.k) })))}</section>
    <section class="bs"><h2>Typologie des NC</h2><div class="hb">${(mx => ty.map(x => H`<button data-k="typo" data-v="${x[0]}" data-tip="${`${x[0]} : ${x[1]} au total, ${x[2]} ouverts`}"><span>${x[0]}</span><i><u class="fb" style="width:${x[1] * 100 / mx}%"></u></i><b>${x[1]}</b></button>`))(Math.max(1, ...ty.map(x => x[1])))}</div></section></div>
    <div class="bg"><section class="bs"><h2>Catégories</h2><div class="bx"><table><thead><tr><th>Catégorie</th><th class="n">Clôturés</th><th class="n">Ouverts</th><th class="n">Total</th></tr></thead><tbody>${ca.map(x => H`<tr data-k="cat" data-v="${x[0]}"><th>${x[0]}</th>${nn(x[1], 'v')}${nn(x[2], 'o')}${nn(x[3])}</tr>`)}</tbody></table></div></section>
    <section class="bs"><h2>Évolution sur 12 mois</h2><div class="bx"><table><thead><tr><th>Mois</th><th class="n">Détectés</th><th class="n">Clôturés</th><th class="n">Score tournées</th><th class="n">AT</th><th class="n">Presque AT</th><th class="n">Soins</th></tr></thead><tbody>${ev.map(x => H`<tr data-k="bm" data-v="${x.k}" class="${b.m === x.k ? 'on' : ''}"><th>${nomMois(x.k)}</th>${nn(x.d)}${nn(x.c, 'v')}<td class="n">${pc(x.s)}</td>${nn(x.at, 'r')}${nn(x.pat, 'o')}${nn(x.so)}</tr>`)}</tbody></table></div></section></div>
    <section class="bs"><h2>Toutes les machines</h2><div class="bx"><table><thead><tr><th>Machine</th><th class="n">Écarts</th><th class="n">Clôturés</th><th class="n">Ouverts</th><th class="n">MAJ ouverts</th><th class="n">Dernière check-list</th><th class="n">Score moyen</th></tr></thead><tbody>${ml.map(x => H`<tr data-k="bq" data-v="${x[0]}" class="${b.q === x[0] ? 'on' : ''}"><th>${x[0]}</th>${nn(x[1])}${nn(x[2], 'v')}${nn(x[3], 'o')}${nn(x[4], 'r')}<td class="n">${x[5]}</td><td class="n">${pc(x[6])}</td></tr>`)}</tbody></table></div></section></div>`;
  }
  const pasEchelle = m => { const p = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000].find(x => m / x <= 5) || Math.ceil(m / 5); return [p, Math.max(1, Math.ceil(m / p)) * p]; };
  function colonnes(l, empile) {
    const [p, mx] = pasEchelle(Math.max(1, ...l.map(x => empile ? x.s.reduce((a, y) => a + y[0], 0) : Math.max(...x.s.map(y => y[0]))))), ax = []; for (let i = 0; i <= mx; i += p) ax.push(i);
    return H`<div class="cb" style="--n:${l.length}"><div class="cb-a">${ax.map(v => H`<span style="bottom:${v * 100 / mx}%"><em>${v}</em></span>`)}</div><div class="cb-l">${l.map(x => { const tot = x.s.reduce((a, y) => a + y[0], 0); return H`<button data-k="${x.k}" data-v="${x.v}" class="${x.on ? 'on' : ''}" data-tip="${`${x.t || x.l} : ${x.s.map(y => `${y[2].toLowerCase()} ${y[0]}`).join(', ')}`}"><span class="${empile ? 'em' : 'co'}">${empile && tot ? H`<b>${tot}</b>` : ''}${(empile ? [...x.s].reverse() : x.s).map(y => y[0] ? H`<u class="f${y[1]}" style="height:${y[0] * 100 / mx}%">${empile ? '' : H`<b>${y[0]}</b>`}</u>` : empile ? '' : H`<u></u>`)}</span><em>${x.l}</em></button>`; })}</div></div>`;
  }
  function anneauB(l) {
    const t = l.reduce((a, x) => a + x[0], 0), R = 40, Cc = 2 * Math.PI * R; let d = 0;
    return H`<div class="an"><svg viewBox="0 0 100 100" aria-hidden="true">${t ? l.filter(x => x[0]).map(x => { const w = x[0] / t * Cc, s = H`<circle data-k="tuile" data-v="${x[3]}" data-tip="${`${x[2]} : ${x[0]}, soit ${Math.round(x[0] * 100 / t)} %`}" class="s${x[1]}" cx="50" cy="50" r="${R}" stroke-dasharray="${Math.max(.5, w - (x[0] < t ? 1.4 : 0))} ${Cc}" stroke-dashoffset="${-d}"/>`; d += w; return s; }) : H`<circle class="s0" cx="50" cy="50" r="${R}"/>`}</svg><div class="an-t"><b>${t ? Math.round(l[0][0] * 100 / t) + '%' : '—'}</b><small>clôturés</small></div><div class="an-l">${l.map(x => H`<button data-k="tuile" data-v="${x[3]}"><i class="f${x[1]}"></i><span>${x[2]}</span><b>${x[0]}</b><small>${t ? Math.round(x[0] * 100 / t) + ' %' : ''}</small></button>`)}</div></div>`;
  }
  /* Du graphique aux lignes : la feuille s'ouvre avec les mêmes filtres. */
  function versListe(plus = {}, id = 'ecarts') {
    const s = et(id), b = E.b; s.filtres = {}; s.rech = ''; s.r = s.r2 = s.sy = 0; const p = (h, v) => s.filtres[h] = new Set([].concat(v)); if (b.z) p('Zone', b.z); if (b.m) p('Mois', b.m); if (b.q) p('Machine', uniq([b.q, ...D()[feuille(id).c].map(x => x.machine).filter(x => memeM(x, b.q))])); if (b.g && id === 'ecarts') p('Gravité', b.g); if (id === 'organes' && b.z) p('Zone', uniq(D().organes.filter(o => zOrg(o) === b.z).map(o => o.zone)));
    for (const h in plus) p(h, plus[h]); onglet(id);
  }
  const TU = { '': {}, clos: { Statut: 'Réalisé' }, ouv: { Statut: ['Planifié', 'Attente Bon'] }, maj: { Statut: ['Planifié', 'Attente Bon'], 'Gravité': 'MAJ' }, att: { Statut: 'Attente Bon' }, plan: { Statut: 'Planifié' } };
  function onglet(id) { valider(0, 0); const g = $c('#cl-g'); if (g) { const s = et(); s.sx = g.scrollLeft; s.sy = g.scrollTop; } E.f = id; $c('#cl-corps').innerHTML = ''; $c('#cl-corps').scrollTop = 0; dessiner(); const o = $c('#cl-ong .on'); if (o) o.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  /* Excel : toutes les feuilles, telles que filtrées ici. */
  function excel() { contexte(); ecrireXlsx(FEUILLES.filter(f => f.c).map(f => [f.n.replace(/’/g, ' '), f.cols.map(c => c.h), lignes(f, et(f.id)).map(r => f.cols.map(c => { const v = brutDe(c, r); return c.t === 'date' ? (v ? frDate(v) : '') : (c.t === 'nb' || c.t === 'pct') && v !== '' ? +v : v; }))]), `Classeur_SST_${jour()}.xlsx`); }

  /* ═════════ Gestes ═════════ */
  const ACTE = {
    sortir: () => retour(), onglet: d => onglet(d.v), annuler, refaire: retablir, suppr: supprimer, modif: () => editer(), copier, excel,
    plus: () => feuille(E.f).plus(), voir: () => { const r = vue[et().r]; if (r) feuille(E.f).voir(r); }, vider: () => { const s = et(); s.filtres = {}; s.tri = null; s.rech = ''; $c('#cl-rech').value = ''; dessiner(); },
    haut: () => { E.haut = !E.haut; ecrireLs('haut', E.haut); dessiner(); }, zm: () => zoom(-.1), zp: () => zoom(.1), filtre: (d, b) => ouvrirMenu(+d.i, b), toutes: () => { const s = et(); if (s.lig.size === vue.length) s.lig.clear(); else vue.forEach(r => s.lig.add(r.id)); peindre(); barre(); },
    bz: d => { E.b.z = E.b.z === d.v ? '' : d.v; E.b.q = ''; dessiner(); }, bm: d => { E.b.m = E.b.m === d.v ? '' : d.v; dessiner(); }, bq: d => { E.b.q = E.b.q === d.v ? '' : d.v; dessiner(); }, bvider: () => { E.b = { z: '', m: '', g: '', q: '' }; dessiner(); }, liste: () => versListe(),
    tuile: d => d.v === 'tour' ? versListe({}, 'tournees') : d.v === 'org' ? versListe({}, 'organes') : versListe(TU[d.v]), typo: d => versListe({ 'Typologie NC': d.v }), cat: d => versListe({ 'Catégorie': d.v }), pdf: () => { $('#impr').innerHTML = `<div class="cl-imp"><style media="print">@page{size:A4 landscape;margin:8mm}</style><h1>Tableau de bord SST</h1><p>${esc([E.b.z || 'Toutes les zones', E.b.m ? nomMois(E.b.m) : Etat.annee || 'Toutes les périodes', E.b.q, E.b.g].filter(Boolean).join(', '))}. Édité le ${frDate(jour())}.</p>${bord()}</div>`; document.title = 'Tableau_de_bord_SST_' + jour(); window.print(); document.title = 'IMACAB SST PRO'; }
  };
  const zoom = d => { E.zoom = Math.round(Math.max(.6, Math.min(1.5, E.zoom + d)) * 10) / 10; ecrireLs('zoom', E.zoom); dessiner(); };
  const libre = () => $('#cls') && !Feuille.n() && !$('.choix') && document.body.dataset.etat === 'app';
  document.addEventListener('click', e => {
    if (!$('#cls')) return; if (menu && !menu.contains(e.target) && !e.target.closest('[data-k=filtre]')) fermerMenu(); const b = e.target.closest('#cls [data-k]'); if (!b || b.disabled) return; if (Object.hasOwn(ACTE, b.dataset.k)) ACTE[b.dataset.k](b.dataset, b);
  });
  document.addEventListener('change', e => { const b = e.target.dataset && e.target.dataset.b; if (b && $('#cls') && $('#cls').contains(e.target)) { E.b[b] = e.target.value; if (b === 'z') E.b.q = ''; dessiner(); } });
  let tQ; document.addEventListener('input', e => { if (e.target.id === 'cl-rech') { clearTimeout(tQ); tQ = setTimeout(() => { const s = et(); s.rech = e.target.value; s.r = s.r2 = 0; $c('#cl-g').scrollTop = 0; dessiner(); }, 160); } });
  document.addEventListener('scroll', e => { if (e.target.id === 'cl-g') { cancelAnimationFrame(rafR); rafR = requestAnimationFrame(peindre); } }, true);
  const ou = e => { const c = e.target.closest && e.target.closest('#cl-g [data-r]'); return c ? [+c.dataset.r, c.dataset.c == null ? -1 : +c.dataset.c] : null; };
  document.addEventListener('pointerdown', e => {
    if (!libre()) return; const t = e.target.closest('[data-tire]'); if (t) { e.preventDefault(); const i = +t.dataset.tire, x0 = e.clientX, w0 = larg(cols[i]), b = E.f + '|' + cols[i].h, mv = v => { E.larg[b] = Math.max(54, Math.round(w0 + (v.clientX - x0) / E.zoom)); dessiner(); }, fin = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', fin); ecrireLs('larg', E.larg); }; addEventListener('pointermove', mv); addEventListener('pointerup', fin); return; }
    if (e.pointerType !== 'mouse' || e.button) return; const p = ou(e); if (!p || p[1] < 0) return; if (edit) valider(0, 0); aller(p[0], p[1], e.shiftKey); glisse = true; focus(); e.preventDefault();
  });
  document.addEventListener('pointerover', e => { if (!glisse || !libre()) return; if (!(e.buttons & 1)) return void (glisse = null); const p = ou(e); if (p && p[1] >= 0) aller(p[0], p[1], true); });
  addEventListener('pointerup', () => { glisse = null; });
  document.addEventListener('click', e => {
    if (!libre()) return; const p = ou(e); if (!p) return; const s = et();
    if (p[1] < 0) { const id = vue[p[0]].id; if (e.shiftKey && s.anc != null) { for (let i = Math.min(s.anc, p[0]); i <= Math.max(s.anc, p[0]); i++) s.lig.add(vue[i].id); } else { s.lig.has(id) ? s.lig.delete(id) : s.lig.add(id); s.anc = p[0]; } s.r = s.r2 = p[0]; peindre(); barre(); return; }
    if (e.pointerType === 'mouse') return; if (s.r === p[0] && s.c === p[1] && !s.lig.size) editer(); else aller(p[0], p[1]); // au doigt : un second toucher modifie
  });
  document.addEventListener('dblclick', e => { if (!libre()) return; const p = ou(e); if (!p) return; if (p[1] < 0) feuille(E.f).voir(vue[p[0]]); else editer(); });
  document.addEventListener('copy', e => { if (!libre() || !$c('#cl-g') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; e.preventDefault(); e.clipboardData.setData('text/plain', texteDe()); dire('Copié.', 'info'); });
  document.addEventListener('paste', e => { if (!libre() || !$c('#cl-g') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; e.preventDefault(); coller(e.clipboardData.getData('text/plain')); });
  addEventListener('keydown', e => {
    if (!libre()) return; const champ = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName), ct = e.ctrlKey || e.metaKey, K = e.key;
    if (K === 'Escape') { if (edit) return; e.preventDefault(); e.stopImmediatePropagation(); if (menu) fermerMenu(); else if ($('.zoom, .vs')) return; else et().lig.clear(); focus(); if ($c('#cl-g')) { peindre(); barre(); } return; }
    if (ct && (K === 'PageDown' || K === 'PageUp')) { e.preventDefault(); const i = FEUILLES.findIndex(f => f.id === E.f) + (K === 'PageDown' ? 1 : -1); if (FEUILLES[i]) onglet(FEUILLES[i].id); return; }
    if (champ || !$c('#cl-g')) return; const s = et(), g = $c('#cl-g'), pg = Math.max(1, Math.floor((g.clientHeight / E.zoom - L1 - L2) / H1()) - 1), [r, c] = e.shiftKey ? [s.r2, s.c2] : [s.r, s.c], go = (a, b) => { e.preventDefault(); aller(a, b, e.shiftKey); };
    if (ct) { const k = K.toLowerCase(); if (k === 'z') { e.preventDefault(); return annuler(); } if (k === 'y') { e.preventDefault(); return retablir(); } if (k === 'f') { e.preventDefault(); return $c('#cl-rech').focus(); } if (k === 'a') { e.preventDefault(); s.r = s.c = 0; s.r2 = vue.length - 1; s.c2 = cols.length - 1; peindre(); return barre(); } if (k === 'home') return go(0, 0); if (k === 'end') return go(vue.length - 1, cols.length - 1); if (K === 'ArrowDown') return go(vue.length - 1, c); if (K === 'ArrowUp') return go(0, c); if (K === 'ArrowRight') return go(r, cols.length - 1); if (K === 'ArrowLeft') return go(r, 0); return; }
    switch (K) {
      case 'ArrowDown': return go(r + 1, c); case 'ArrowUp': return go(r - 1, c); case 'ArrowRight': return go(r, c + 1); case 'ArrowLeft': return go(r, c - 1); case 'PageDown': return go(r + pg, c); case 'PageUp': return go(r - pg, c); case 'Home': return go(r, 0); case 'End': return go(r, cols.length - 1);
      case 'Tab': e.preventDefault(); return aller(s.r, s.c + (e.shiftKey ? -1 : 1)); case 'Enter': case 'F2': if (document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); return editer();
      case 'Delete': { e.preventDefault(); if (s.lig.size) return supprimer(); if (!admin() || !vue.length) return; const [a, b, x, y] = plage(), f = feuille(E.f), ids = vue.slice(a, b + 1).map(q => q.id); const ko = operation(f, () => { let m = ''; ids.forEach(i => { for (let k = x; k <= y; k++) m = poser(f, i, cols[k], '') || m; }); return m; }); if (ko) dire(ko, 'ko'); return; }
    }
    if (K.length === 1 && !e.altKey && cols[s.c] && ['txt', 'long', 'nb'].includes(cols[s.c].t) && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); editer(K); }
  }, true);
  /* Infobulle des graphiques */
  const tip = e => { const t = $('#cl-tip'); if (!t) return; const b = e.target.closest && e.target.closest('#cls [data-tip]'); if (!b) return t.hidden = true; t.textContent = b.dataset.tip; t.hidden = false; const r = b.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top; t.style.left = Math.max(8, Math.min(x + 12, innerWidth - t.offsetWidth - 8)) + 'px'; t.style.top = Math.max(8, y - t.offsetHeight - 12) + 'px'; };
  document.addEventListener('pointermove', tip); document.addEventListener('focusin', tip); addEventListener('resize', () => maj());
  return { monter, maj, E, FEUILLES, lignes, et, poser, operation, annuler, retablir, aller, get vue() { return vue; } };
})();
Vues.classeur = () => H`<div id="cls"></div>`;
