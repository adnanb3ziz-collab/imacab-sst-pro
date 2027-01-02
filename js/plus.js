/* IMACAB SST PRO — outils repris de l'ancienne version : rappels, bilan des équipes, doublons, restauration, rapport permis */
'use strict';
/* Rappels du jour : zones restantes, permis et plans échus, bons qui tardent, contrôles du mois. */
function rappels() {
  if (!admin()) return ''; const j = jour(), k = 'pro_rap_' + j; try { if (localStorage.getItem(k)) return ''; } catch { }
  const fo = D().rapports.some(r => r.date === j), t = faits(), z = fo ? [] : zonesJour(j).map(i => M.ZONES_TOURNEE.find(x => x.id === i)).filter(x => x && !x.machines.some(m => t.some(y => memeM(y.machine, m)))), ech = c => D()[c].filter(p => p.statut !== 'Clôturé' && (p.dateFin || p.dateDebut || '') <= j), pm = ech('permis'), pl = ech('plansPrev'), at = D().ecarts.filter(e => attente(e) && age(e) >= 3), rt = D().ecarts.filter(e => !attente(e) && enRetard(e)), pv = D().ecarts.filter(e => bonProv(e.bon)), sd = rt.length ? [] : D().ecarts.filter(sansDate), ap = D().ecarts.filter(e => clos(e) && !e.sansPhoto && !photosDe(e).photoApres), ns = D().enquetes.filter(q => !q.photoFo02Signee && !q.sansPapier && q.date <= jour(new Date(Date.now() - 3 * 864e5)));
  const s = (n, a, b) => `${n} ${n > 1 ? b : a}`, l = [z.length && ['#/terrain', 'tournee', `Check-lists restantes : ${z.map(x => x.name).join(', ')}`], pm.length && ['#/permis', 'permis', `${s(pm.length, 'permis à clôturer', 'permis à clôturer')} : ${pm.slice(0, 2).map(p => p.lieu).join(', ')}`], pl.length && ['#/plans', 'plans', s(pl.length, 'plan de prévention échu', 'plans de prévention échus')], at.length && ['#/ecarts?f=bon', 'ecart', s(at.length, 'écart attend son bon depuis 3 jours ou plus', 'écarts attendent leur bon depuis 3 jours ou plus')], pv.length && ['!bonReel', 'ecart', `N° de bon à compléter : ${uniq(pv.map(e => e.machine)).join(', ')}`], sd.length && ['!datesPrev', 'ecart', s(sd.length, 'écart : la maintenance a-t-elle donné une date ?', 'écarts : la maintenance a-t-elle donné une date ?')], rt.length && ['!relances', 'historique', s(rt.length, 'écart en retard à relancer', 'écarts en retard à relancer')], ap.length && ['#/preuves?f=apres', 'preuves', s(ap.length, 'écart réalisé sans photo Après', 'écarts réalisés sans photo Après')], ns.length && ['#/fo02?f=ns', 'fo02', s(ns.length, 'fiche d’enquête sans sa feuille signée', 'fiches d’enquête sans leur feuille signée')]].filter(Boolean);
  return l.length ? H`<section class="carte rapl"><div class="ct"><h2>À faire aujourd’hui</h2><button class="lien" data-a="rapFin">Masquer</button></div>${l.map(([h, i, x]) => H`<button class="ligne" data-a="${h[0] === '!' ? h.slice(1) : 'go'}" data-h="${h}">${i3(i)}<span><b>${x}</b></span>${ic('next')}</button>`)}</section>` : '';
}
Act.rapFin = () => { try { localStorage.setItem('pro_rap_' + jour(), 1); } catch { } rendre(); };

/* Bilan de fin de poste : ce qui reste pour l'agent technique et pour l'agent 5S. */
Act.bilanEquipes = () => {
  const texte = (q, c) => { const l = D().ecarts.filter(ouvert).filter(e => c === '5s' ? e.canal === 'Agent 5S' : e.canal !== 'Agent 5S'), g = new Map(); l.forEach(e => { const k = M.normMach(e.machine); g.has(k) ? g.get(k).push(e) : g.set(k, [e]); }); return `*${q} (${l.length})*\n` + (l.length ? [...g.values()].map(x => `*${x[0].machine}*\n` + x.map(e => `- ${M.titreOrgane(e.emplacement) || e.critCat || 'Écart'} : ${e.bon ? motBon(e.bon) : e.sansBon ? 'clôturé sans bon' : 'EN ATTENTE DE BON'}${age(e) > 30 ? `, ${age(e)} jours` : ''}`).join('\n')).join('\n') : '- Aucun écart ouvert'); };
  const tout = k => [`*Bilan SST du ${frDate(jour())}, écarts ouverts*`, k !== '5s' && texte('Agent technique', 't'), k !== 't' && texte('Agent 5S', '5s')].filter(Boolean).join('\n\n');
  Feuille.ouvrir({ titre: 'Bilan de fin de poste', sous: 'Écarts ouverts, prêts pour WhatsApp', icone: 'bilan', corps: H`<div class="seg" id="be-s"><button type="button" data-q="" class="on">Les deux</button><button type="button" data-q="t">Technique</button><button type="button" data-q="5s">5S</button></div><textarea id="be-t" rows="16" aria-label="Texte du bilan">${tout('')}</textarea>`, pied: H`<button class="b fin" data-x="cp">${ic('copy')} Copier</button><button class="b vertb" data-x="wa">${ic('wa')} WhatsApp</button>`, pret(f) { const t = $('#be-t', f.el); f.el.addEventListener('click', async e => { const q = e.target.closest('[data-q]'), x = e.target.closest('[data-x]'); if (q) { $$('[data-q]', f.el).forEach(b => b.classList.toggle('on', b === q)); t.value = tout(q.dataset.q); } if (x && x.dataset.x === 'cp') { await navigator.clipboard.writeText(t.value); dire('Texte copié.'); } if (x && x.dataset.x === 'wa') partager(t.value); }); } });
};

/* Doublons : même machine et même emplacement, encore ouverts. Rien n'est fusionné sans votre accord. */
const gardes = () => { try { return JSON.parse(localStorage.getItem('pro_dbl') || '[]'); } catch { return []; } };
function doublons() {
  const l = D().ecarts.filter(ouvert), r = [], g = gardes(), mots = t => new Set(M.normPlainTxt(t).split(' ').filter(w => w.length > 3));
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (!memeM(a.machine, b.machine) || g.includes([a.id, b.id].sort().join())) continue; const ea = M.normEmp(a.emplacement), eb = M.normEmp(b.emplacement); if (!ea || ea !== eb) continue; const x = mots(a.action), y = mots(b.action), n = [...x].filter(w => y.has(w)).length; if (n / Math.max(1, Math.min(x.size, y.size)) >= .6) r.push([a, b]); }
  return r;
}
/* Fiches d’enquête du même jour sur la même machine qui répètent les mêmes actions. */
function fichesProches() {
  const l = D().enquetes, mc = q => (machines().find(x => memeM(x.m, q.zone) || M.normMach(q.zone).startsWith(M.normMach(x.m))) || { m: q.zone }).m, k = q => (q.actions || []).flatMap(a => M.lignesTxt(M.strictTxt(a.action))).map(M.normPlainTxt), g = gardes(), r = [];
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (!a.date || a.date !== b.date || mc(a) !== mc(b) || g.includes([a.id, b.id].sort().join())) continue; const x = k(a), y = k(b), n = x.filter(t => y.includes(t)).length; if (n && n / Math.min(x.length, y.length) >= .5) r.push([a, b]); }
  return r;
}
/* Un même bon sur la même machine est normal (bon partagé) ; sur deux machines, c'est à vérifier. */
function bonsDoubles() {
  const g = gardes(), m = new Map(); D().ecarts.forEach(e => String(e.bon || '').split(/[\/,;]/).map(x => x.trim()).filter(x => /\d{3,}/.test(x)).forEach(b => m.set(b, [...(m.get(b) || []), e])));
  return [...m].filter(([b, l]) => new Set(l.map(e => M.normMach(e.machine))).size > 1 && !g.includes(cleBon(b, l)));
}
const cleBon = (b, l) => 'bon:' + b + ':' + l.map(e => e.id).sort().join('+');
/* Un même bon éparpillé sur plusieurs fiches d'une machine : la fiche signée, sinon la plus complète, reçoit les écarts de ce bon. Une fiche peut porter plusieurs bons, ce n'est pas une erreur. */
const bonDe = e => String(e.bon || '').trim();
function rangements() {
  const g = gardes(), r = [], par = new Map(); D().ecarts.forEach(e => { const b = bonDe(e); if (!/\d{3,}/.test(b) || !fichesDe(e).length) return; const k = M.normMach(e.machine) + '|' + b; par.set(k, [...(par.get(k) || []), e]); });
  par.forEach((l, k) => {
    const Q = new Map(); l.forEach(e => fichesDe(e).forEach(q => Q.set(q.id, q))); if (Q.size < 2) return; const n = q => D().ecarts.filter(e => fichesDe(e).some(z => z.id === q.id)), t = [...Q.values()].sort((a, b) => !!b.photoFo02Signee - !!a.photoFo02Signee || n(b).length - n(a).length || rangFo02(a.id) - rangFo02(b.id)), q = t[0], cle = 'rg:' + k + ':' + l.map(e => e.id).sort().join('+');
    if (t.slice(1).some(x => x.photoFo02Signee) || g.includes(cle)) return; const bouge = l.filter(e => !fichesDe(e).some(z => z.id === q.id)); if (!bouge.length) return;
    r.push({ k, cle, m: l[0].machine, bon: bonDe(l[0]), q, bouge, final: n(q).concat(bouge), autres: t.slice(1).map(x => [x, n(x).filter(e => !bouge.includes(e))]) });
  });
  return r;
}
Act.ranger = ds => {
  const r = rangements().find(x => x.k === ds.k); if (!r) return; const f = l => l.map(e => Base.trouver('ecarts', e.id)), ids = new Set(r.final.concat(r.autres.flatMap(x => x[1])).map(e => e.id)), av = { e: D().ecarts.filter(e => ids.has(e.id)).map(clone), q: [r.q, ...r.autres.map(x => x[0])].map(clone) };
  r.autres.forEach(([x, reste]) => { if (reste.length) composer(Base.trouver('enquetes', x.id), f(reste)); else Base.supprimer('enquetes', x.id); }); composer(Base.trouver('enquetes', r.q.id), f(r.final));
  Feuille.fermer(true); rendre(); dire(`${r.m} : bon ${r.bon} réuni.`, 'ok', ['Annuler', () => { av.q.forEach(q => Base.enregistrer('enquetes', q, true)); av.e.forEach(e => Base.enregistrer('ecarts', e, true)); rendre(); }]); if (nbDoublons()) setTimeout(Act.doublons, 7200);
};
const nbDoublons = () => doublons().length + fichesProches().length + bonsDoubles().length + rangements().length;
Act.doublons = () => {
  const l = doublons(), rg = rangements(), fp = fichesProches().filter(p => !rg.some(r => p.every(q => q.id === r.q.id || r.autres.some(x => x[0].id === q.id)))), bd = bonsDoubles(), nf = numFo02(), c = e => H`<div class="dt"><header><b>${M.titreOrgane(e.emplacement)}</b>${pStat(e)}</header><p class="muet">${frDate(e.date)}${e.bon ? ', ' + motBon(e.bon) : ''}${e.photoAvant ? ', avec photo' : ''}</p><p>${M.strictTxt(e.action)}</p></div>`;
  Feuille.ouvrir({ titre: 'Vérifier les doublons', sous: l.length + fp.length + bd.length + rg.length ? `${l.length + fp.length + bd.length + rg.length} à vérifier` : 'Rien à signaler', icone: 'ecart', corps: l.length + fp.length + bd.length + rg.length ? H`${rg.map(r => H`<section class="carte"><h2>${r.m}</h2><p class="muet">Le bon ${r.bon} est éparpillé sur ${r.autres.length + 1} fiches. Il sera réuni dans une seule :</p><div class="dt"><header><b>${nf[r.q.id]}</b>${r.q.photoFo02Signee ? pill('Signée', 'vert') : pill('Non signée', 'or')}</header>${r.final.map(e => H`<p>- ${M.titreOrgane(e.emplacement) || e.critCat}${r.bouge.includes(e) ? H` <b class="c-vert">(ajouté)</b>` : ''}</p>`)}</div>${r.autres.map(([x, l]) => H`<div class="dt"><header><b>${nf[x.id]}</b>${l.length ? '' : pill('Vide, retirée', 'gris')}</header>${l.map(e => H`<p>- ${M.titreOrgane(e.emplacement) || e.critCat}</p>`)}</div>`)}<p class="muet">Vos écarts ne changent pas : chacun garde son suivi et son bon.</p><div class="acts"><button class="b or" data-a="ranger" data-k="${r.k}">Réunir</button><button class="b fin" data-a="garderDeux" data-k="${r.cle}">Laisser comme avant</button></div></section>`)}${bd.map(([b, x]) => H`<section class="carte"><h2>Bon ${b}</h2><p class="muet">Ce numéro est posé sur des machines différentes.</p>${x.map(e => H`<button class="ligne" data-a="ecartVoir" data-id="${e.id}"><span><b>${e.machine}</b><small>${M.titreOrgane(e.emplacement) || e.critCat}, ${frDate(e.date)}</small></span>${pStat(e)}${ic('next')}</button>`)}<div class="acts"><button class="b fin" data-a="garderDeux" data-k="${cleBon(b, x)}">C’est normal, garder</button></div></section>`)}${fp.map(([a, b]) => H`<section class="carte"><h2>${nf[a.id]} et ${nf[b.id]}</h2><p class="muet">${a.zone}, ${frDate(a.date)}. Ces deux fiches répètent des actions.</p>${[a, b].map(q => H`<div class="dt"><header><b>${nf[q.id]}</b>${q.photoFo02Signee ? pill('Signée', 'vert') : pill('Non signée', 'or')}</header>${(q.actions || []).map(x => H`<p>- ${M.strictTxt(x.action)}</p>`)}</div>`)}<div class="acts"><button class="b fin" data-a="enqueteVoir" data-id="${a.id}">Ouvrir ${nf[a.id]}</button><button class="b fin" data-a="enqueteVoir" data-id="${b.id}">Ouvrir ${nf[b.id]}</button><button class="b fin" data-a="garderDeux" data-k="${[a.id, b.id].sort().join()}">Garder les deux</button></div></section>`)}${l.map(([a, b]) => H`<section class="carte"><h2>${a.machine}</h2>${c(a)}${c(b)}<div class="acts"><button class="b or" data-a="fusionner" data-g="${a.id}" data-o="${b.id}">Fusionner en un seul</button><button class="b fin" data-a="garderDeux" data-k="${[a.id, b.id].sort().join()}">Garder les deux</button></div></section>`)}` : vide('cloture', 'Aucun doublon', 'Écarts, fiches d’enquête et N° de bon : rien ne se répète.') });
};
Act.garderDeux = ds => { localStorage.setItem('pro_dbl', JSON.stringify([...gardes(), ds.k].slice(-200))); Feuille.fermer(true); rendre(); if (nbDoublons()) setTimeout(Act.doublons, 280); };
Act.fusionner = async ds => {
  let a = Base.trouver('ecarts', ds.g), b = Base.trouver('ecarts', ds.o); if (!a || !b) return; const pts = e => (e.bon ? 4 : 0) + (e.photoAvant ? 3 : 0) + (e.photoApres ? 3 : 0) + (fichesDe(e).length ? 4 : 0); if (pts(b) > pts(a)) [a, b] = [b, a];
  if (a.bon && b.bon && a.bon !== b.bon && !await choisir(`Bons différents : ${a.bon} et ${b.bon}. Le bon ${a.bon} sera gardé.`, [{ l: 'Fusionner', v: 1 }])) return;
  const n = {}; for (const k in b) if ((a[k] === '' || a[k] == null) && b[k]) n[k] = b[k]; if (b.date < a.date) n.date = b.date; if (n.bon) n.statut = 'Planifié'; delete n.id; const avant = clone(b), fa = clone(a), fq = fichesDe(b).map(clone);
  Base.modifier('ecarts', a.id, n); fq.forEach(q => { const m = clone(q), deja = (m.ecartIds || []).includes(a.id); m.ecartIds = uniq((m.ecartIds || [m.ecartId]).map(i => i === b.id ? a.id : i)); if (m.ecartId === b.id) m.ecartId = a.id; m.actions = (m.actions || []).filter(x => !(deja && x.ecartId === b.id)).map(x => x.ecartId === b.id ? { ...x, ecartId: a.id } : x); Base.enregistrer('enquetes', m, true); }); Base.supprimer('ecarts', b.id);
  Feuille.fermer(true); dire('Écarts fusionnés.', 'ok', ['Annuler', () => { Base.enregistrer('ecarts', avant, true); fq.forEach(q => Base.enregistrer('enquetes', q, true)); Base.enregistrer('ecarts', fa); }]); if (nbDoublons()) setTimeout(Act.doublons, 280);
};

/* Restaurer : n'ajoute que les fiches absentes, n'écrase jamais une fiche existante. */
Act.restaurer = () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); i.onchange = async () => {
  let o; try { o = JSON.parse(await i.files[0].text()); } catch { return dire('Ce fichier n’est pas une sauvegarde lisible.', 'ko'); } o = o.db || o; if (!Array.isArray(o.ecarts) || !Array.isArray(o.tournees)) return dire('Ce fichier n’est pas une sauvegarde IMACAB.', 'ko'); if (/"data:image\//.test(JSON.stringify(o))) return dire('Sauvegarde de l’ancienne version : importez-la depuis le menu du Google Sheet.', 'ko');
  const l = COLS.filter(c => c !== 'config' && Array.isArray(o[c])).map(c => [c, o[c].filter(r => r && r.id && !Base.trouver(c, r.id))]).filter(x => x[1].length), n = l.reduce((s, x) => s + x[1].length, 0); if (!n) return dire('Tout est déjà dans l’application.'); 
  if (!await choisir(`${n} fiche${n > 1 ? 's' : ''} absente${n > 1 ? 's' : ''} de l’application. Vos fiches actuelles ne changent pas.`, [{ l: `Restaurer (${l.map(x => `${x[1].length} ${x[0]}`).join(', ')})`, v: 1, i: 'undo' }])) return; l.forEach(([c, r], a) => r.forEach((x, b) => Base.enregistrer(c, x, a < l.length - 1 || b < r.length - 1))); dire(`${n} fiche${n > 1 ? 's' : ''} restaurée${n > 1 ? 's' : ''}.`); rendre();
}; i.click(); };

/* Rapport permis et photos : un document à imprimer ou à enregistrer en PDF. */
Act.rapportPermis = async () => {
  const l = permisVus().sort((a, b) => String(a.dateDebut).localeCompare(String(b.dateDebut))); if (!l.length) return dire('Aucun permis dans cette liste.', 'info'); dire('Préparation du rapport…', 'info'); const p = []; for (const x of l) p.push([x, await Photos.lire(x.photoTravaux), await Photos.lire(x.photoSigne)]);
  const c = (a, b) => b ? H`<p><b>${a} :</b> ${b}</p>` : ''; $('#impr').innerHTML = H`<div class="rpm"><p class="qr-s">SERVICE SST</p><h1>Rapport des permis de travail</h1><p class="muet">Du ${frDate(l[0].dateDebut)} au ${frDate(l[l.length - 1].dateDebut)}, ${l.length} permis</p>${p.map(([x, a, b]) => H`<article><h2>${M.PERMIS_META[x.type].title} <small>${x.statut}</small></h2>${c('Date', `${frDate(x.dateDebut)}${x.dateFin && x.dateFin !== x.dateDebut ? ' au ' + frDate(x.dateFin) : ''}`)}${c('Lieu', x.lieu)}${c('Service', x.service)}${c('Demandeur', x.demandeur)}${c('Nature', x.nature)}${a || b ? H`<div class="rpm-p">${a ? H`<figure><img src="${a}" alt=""><figcaption>Travaux</figcaption></figure>` : ''}${b ? H`<figure><img src="${b}" alt=""><figcaption>Permis signé</figcaption></figure>` : ''}</div>` : ''}</article>`)}</div>`; await Promise.all($$('#impr img').map(i => i.decode().catch(() => { }))); window.print();
};
/* Du permis en hauteur à la vérification du harnais, sans rien ressaisir. */
Act.harnaisDe = ds => { const { id, type, extra, photoTravaux, photoSigne, photoSigne2, statut, ...o } = Base.trouver('permis', ds.id); Feuille.fermer(true); setTimeout(() => Act.permis({ t: 'HARNAIS' }, { ...o, statut: 'En cours' }), 280); };
/* Dossier complet d'un plan : plan, permis liés, photos. */
Act.zipPlan = async ds => { dire('Création du dossier…', 'info'); const p = Base.trouver('plansPrev', ds.id); await charger('js/jszip.min.js'); const z = new JSZip(), aj = async (t, id, d = '') => { const { blob, nom } = await Docs.creer(t, id); z.file(d + nom, await blob.arrayBuffer()); }, im = async (r, n) => { const d = await Photos.lire(r); if (d) z.file('Photos/' + n + '.jpg', d.split(',')[1], { base64: true }); }; await aj('plan', p.id); for (const x of D().permis.filter(x => x.planId === p.id)) { await aj('permis', x.id, 'Permis/'); await im(x.photoSigne, `Permis_signe_${x.type}_${x.dateDebut}`); await im(x.photoSigne2, `Permis_signe_${x.type}_${x.dateDebut}_page2`); await im(x.photoTravaux, `Travaux_${x.type}_${x.dateDebut}`); } for (const d of M.DP_ITEMS) await im(((p.dossierPrealable || {})[d.key] || {}).photo, 'Dossier_' + d.key); for (const [i, k] of clesSigne('plansPrev').entries()) await im(p[k], i ? 'Plan_signe_page' + (i + 1) : 'Plan_signe'); telecharger(await z.generateAsync({ type: 'blob' }), `Dossier_${p.entreprise}_${p.dateDebut}.zip`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.\-]+/g, '_')); dire('Dossier prêt.'); };

/* Tableau de suivi des actions, à coller dans Excel ou OneDrive. */
Act.copierTableau = async () => {
  const net = v => { v = String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim(); return /^[=+\-@]/.test(v) ? "'" + v : v; }, l = [['N°', 'Date', 'Zone', 'Machine', 'Emplacement', 'Critère', 'Gravité', 'Risque', 'Cause', 'Action', 'Destinataire', 'Responsable', 'N° Bon', 'Statut', 'Date réalisation', 'Date fiche d’enquête'], ...D().ecarts.map((e, i) => [i + 1, frDate(e.date), e.zone, e.machine, e.emplacement, e.critCat, grav(e), M.risqueDe(e), M.strictTxt(e.cause, 'cause'), M.strictTxt(e.action), e.canal, e.resp, e.bon, e.statut, e.dateReal && frDate(e.dateReal), e.fo02Date && frDate(e.fo02Date)])];
  try { await navigator.clipboard.writeText(l.map(r => r.map(net).join('\t')).join('\n')); dire(`${l.length - 1} écarts copiés. Collez dans Excel.`); } catch { dire('Copie refusée par le navigateur.', 'ko'); }
};

/* Correction demandée le 31/12/2026 : deux fiches avaient échangé un défaut. Ne s'applique qu'une fois, et seulement si rien n'a changé depuis. */
function corrigerGroupes() {
  if (!admin() || Base.demo || Base.trouver('config', 'corr_groupes')) return;
  const [q1, q2] = ['e_1797384911295_56', 'e_myb9r2cvnf17l'].map(i => Base.trouver('enquetes', i)), [inter, droit, gauche, chenille, cable] = ['ec_1797364889811_add_2', 'ec_1797364889811_add_1', 'ec_1796864623946', 'ec_1798095395807', 'am_7'].map(i => Base.trouver('ecarts', i));
  if (!q1 || !q2 || !inter || !droit || !gauche || !chenille || !cable || inter.enqueteId !== q1.id || chenille.enqueteId !== q2.id || cable.enqueteId !== q2.id) return;
  composer(q1, [chenille, droit, gauche]); composer(Base.trouver('enquetes', q2.id), [cable]);
  Base.modifier('ecarts', inter.id, { enqueteId: '', fo02Date: '', seul: true, action: M.lignesTxt(M.strictTxt(inter.action))[0] || inter.action }); Base.enregistrer('config', { id: 'corr_groupes', le: jour() });
}
/* Même date : une seule photo avait été copiée sur trois composants. Elle reste à l'arrêt d'urgence du dérouleur côté droit. */
function corrigerPhotos() {
  if (!admin() || Base.demo || Base.trouver('config', 'corr_photos')) return; const [inter, droit, gauche] = ['ec_1797364889811_add_2', 'ec_1797364889811_add_1', 'ec_1796864623946'].map(i => Base.trouver('ecarts', i)), q = Base.trouver('enquetes', 'e_1797384911295_56');
  if (!inter || !droit || !gauche || !q || !droit.photoAvant) return; const p = droit.photoAvant;
  [inter, gauche].forEach(e => { if (e.photoAvant === p) Base.modifier('ecarts', e.id, { photoAvant: '' }); }); if (q.photoAvant === p) Base.modifier('enquetes', q.id, { photoAvant: '', photoAvantDate: '' });
  if (inter.photoFo02Signee && !fichesDe(inter).length) Base.modifier('ecarts', inter.id, { photoFo02Signee: '', photoFo02SigneeDate: '' }); Base.enregistrer('config', { id: 'corr_photos', le: jour() });
}
/* Les anciennes fiches n'étaient reliées à leur écart que par ressemblance. Le lien trouvé est écrit une fois pour toutes, puis l'application ne devine plus. */
function fixerLiens() {
  if (!admin() || Base.demo || Base.trouver('config', 'corr_liens') || !D().enquetes.length) return;
  const par = new Map(); D().ecarts.forEach(e => { if (fichesDe(e).length) return; const q = M.findLinkedEnqueteForEcart(e); if (q) par.set(q.id, [...(par.get(q.id) || []), e]); });
  D().enquetes.forEach(q => { if (!membres(q).length && !par.has(q.id)) { const e = M.findLinkedEcartForEnquete(q); if (e && !fichesDe(e).length && ![...par.values()].flat().includes(e)) par.set(q.id, [e]); } });
  par.forEach((l, id) => { const q = clone(Base.trouver('enquetes', id)), ids = uniq([...membres(q).map(e => e.id), ...l.map(e => e.id)]); q.ecartIds = ids; q.ecartId = ids[0]; if (ids.length === 1 && (q.actions || []).length === 1 && !q.actions[0].ecartId) q.actions[0].ecartId = ids[0]; Base.enregistrer('enquetes', q, true); l.forEach(e => Base.modifier('ecarts', e.id, { enqueteId: id })); });
  Base.enregistrer('config', { id: 'corr_liens', le: jour(), n: par.size });
}
/* Règle confirmée le 31/12/2026 : un écart ouvert sans numéro attend son bon. */
function corrigerBons() {
  if (!admin() || Base.demo || Base.trouver('config', 'corr_bons2') || !D().ecarts.length) return;
  D().ecarts.filter(e => ouvert(e) && !attente(e) && !numBon(e) && !estTracage(e)).forEach(e => lierFo02(Base.modifier('ecarts', e.id, { statut: 'Attente Bon' }))); D().ecarts.filter(e => clos(e) && !numBon(e)).forEach(e => { const n = Base.modifier('ecarts', e.id, {}); fichesDe(n).forEach(q => { const m = clone(q); (m.actions || []).forEach(a => { if (a.ecartId === n.id || (m.actions.length === 1 && estDirect(a.bon))) a.bon = n.bon; }); if (estDirect(m.bon)) m.bon = n.bon; Base.enregistrer('enquetes', m, true); }); }); Base.enregistrer('config', { id: 'corr_bons2', le: jour() });
}

// Quatre écarts portaient deux défauts chacun : un écart par défaut, dans la même fiche d’enquête (accord du 31/12/2026).
// Identifiants fixes (« ec2_b ») : deux appareils ouverts en même temps ne créent pas de doublon.
function corrigerDoubles() {
  if (!admin() || Base.demo || Base.trouver('config', 'corr_doubles') || !D().ecarts.length) return; const AU = "Arrêt d'urgence";
  const l = {
    ec2: ['MONOSIL 2', ["Arrêt d'urgence dérouleur 1 côté droit", AU, "Dysfonctionnement de l'arrêt d'urgence du dérouleur 1 (côté droit).", "Réparer l'arrêt d'urgence du dérouleur 1 (côté droit)."], ["Arrêt d'urgence dérouleur 2 côté gauche", AU, "Dysfonctionnement de l'arrêt d'urgence du dérouleur 2 (côté gauche).", "Réparer l'arrêt d'urgence du dérouleur 2 (côté gauche)."]],
    ec11: ['Gaineuse 3', ["Arrêt d'urgence enrouleur 1 côté gauche", AU, "Dysfonctionnement de l'arrêt d'urgence de l'enrouleur 1 (côté gauche).", "Réparer l'arrêt d'urgence de l'enrouleur 1 (côté gauche)."], ["Arrêt d'urgence dérouleur 1 côté gauche", AU, "Dysfonctionnement de l'arrêt d'urgence du dérouleur 1 (côté gauche).", "Réparer l'arrêt d'urgence du dérouleur 1 (côté gauche)."]],
    ec8: ['NICOLLITI 1', ['Linguet de sécurité du palan', 'Linguet de sécurité', 'Absence de linguet de sécurité sur le crochet de levage du palan.', 'Installer un linguet de sécurité conforme.', '1016208', 'Risque de chute de charge suspendue.'], ['Boîtier moteur du palan', 'Boîtier électrique', 'Boîtier de raccordement électrique du moteur du palan cassé.\nCâbles sous tension accessibles et non protégés.', 'Réparer ou remplacer le boîtier électrique défectueux par un boîtier conforme.', '1040461', "Risque d'électrocution ou d'électrisation."]],
    ec3: ['RL 1600', ["Arrêt d'urgence dérouleur 1/4", AU, "Arrêt d'urgence du dérouleur 1/4 non opérationnel.\nUsure ou câble sectionné au niveau du dérouleur.", "Réparer l'arrêt d'urgence du dérouleur 1/4.", '1035456'], ['Interrupteur 4', 'Interrupteur de sécurité', 'Interrupteur 4 non opérationnel.', "Réparer l'interrupteur 4.", '1040874']]
  };
  Object.keys(l).forEach(id => {
    const e = Base.trouver('ecarts', id), [m, ...v] = l[id]; if (!e || e.machine !== m || !ouvert(e) || !/\s&\s/.test(e.emplacement || '')) return;
    const src = clone(e), q = fichesDe(e)[0], faits = v.map(([emp, organe, cause, action, bon, risque], i) => {
      const o = { ...clone(src), emplacement: emp, organe, cause, action, bon: bon || src.bon, risque: risque || src.risque, desc: `${emp} : ${M.lignesTxt(cause).join(' ; ')}`, statut: 'Planifié', ...(q ? { enqueteId: q.id } : {}) };
      if (i) { o.id = id + '_b'; P4.forEach(k => { delete o[k]; delete o[k + 'Date']; }); } return Base.enregistrer('ecarts', o, true);
    });
    if (!q) return; const n = clone(q), autres = membres(q).filter(x => !faits.some(y => y.id === x.id));
    n.actions = (n.actions || []).filter(a => a.ecartId && a.ecartId !== id).concat(faits.map(x => actionDe(x))); n.ecartIds = [...autres, ...faits].map(x => x.id); n.ecartId = n.ecartIds[0]; n.bon = uniq(n.actions.map(a => a.bon)).join(' / '); Base.enregistrer('enquetes', n, true);
  });
  Base.enregistrer('config', { id: 'corr_doubles', le: jour() });
}

/* ───── Dates prévues, relances par agent, récidives ───── */
const plusJours = n => jour(new Date(Date.now() + n * 864e5));
const minDate = ids => ids.map(i => (Base.trouver('ecarts', i) || {}).date || '').sort().at(-1) || '';
async function quandPrevu(t, min) {
  let d = await choisir(t, [{ l: 'Pas de date donnée', v: 'NC', c: 'or' }, { l: `Dans 3 jours, le ${frDate(plusJours(3))}`, v: plusJours(3) }, { l: `Dans 1 semaine, le ${frDate(plusJours(7))}`, v: plusJours(7) }, { l: `Dans 2 semaines, le ${frDate(plusJours(14))}`, v: plusJours(14) }, { l: `Dans 1 mois, le ${frDate(plusJours(30))}`, v: plusJours(30) }, { l: 'Autre date…', v: 'x' }]);
  if (d === 'x') { d = await demander('Date prévue', '', 'date'); if (!/^\d{4}-\d\d-\d\d$/.test(d || '')) return ''; }
  if (d && d !== 'NC' && min && d < min) { dire(`Impossible : l’écart a été détecté le ${frDate(min)}.`, 'ko'); return ''; } return d || '';
}
Act.datePrev = async ds => { const e = Base.trouver('ecarts', ds.id), d = e && await quandPrevu('Prévu pour quand ?', e.date); if (!d) return; lierFo02(Base.modifier('ecarts', e.id, champsDate(d))); dire(d === 'NC' ? 'Noté : date non communiquée.' : `Prévu le ${frDate(d)}.`); revoir(Act.ecartVoir, ds); };
/* Tous les écarts planifiés sans date, un groupe par bon : une date par groupe, ou la même pour tout. Rien n'est écrit avant « Enregistrer ». */
Act.datesPrev = () => {
  const l = D().ecarts.filter(sansDate).sort((a, b) => a.date.localeCompare(b.date)), g = new Map(); if (!l.length) return dire('Tous les écarts planifiés ont une date.', 'info');
  l.forEach(e => { const k = M.normMach(e.machine) + '|' + (numBon(e) || e.id); g.set(k, [...(g.get(k) || []), e]); }); const G = [...g.values()];
  Feuille.ouvrir({ titre: 'Dates prévues', sous: `${l.length} écarts planifiés sans date`, icone: 'ecart', protege: true, corps: H`<section class="carte"><h2>La même date pour tous</h2><div class="chips">${[[7, '1 semaine'], [14, '2 semaines'], [30, '1 mois'], [60, '2 mois']].map(([n, t]) => H`<button type="button" class="chip" data-tous="${plusJours(n)}">${t}</button>`)}<button type="button" class="chip" data-tous="">Vider</button></div><p class="muet">Puis changez ceux que vous voulez. La maintenance n’a rien donné ? Laissez vide et touchez « Pas de date donnée ».</p></section>${G.map((x, i) => H`<section class="carte dp"><b>${x[0].machine}</b><small>${numBon(x[0]) ? motBon(x[0].bon) + ', ' : ''}ouvert depuis ${Math.max(...x.map(age))} jours</small><p>${x.map(nomComposant).join(', ')}</p><input type="date" data-dp="${i}" min="${minDate(x.map(e => e.id))}" aria-label="Date prévue, ${x[0].machine}"></section>`)}`, pied: H`<button class="b fin" data-x="nc">Pas de date donnée</button><button class="b or" data-x="poser">Enregistrer</button>`, pret(f) {
    f.el.addEventListener('click', ev => {
      const t = ev.target.closest('[data-tous]'); if (t) { $$('[data-dp]', f.el).forEach(i => i.value = t.dataset.tous); $$('[data-tous]', f.el).forEach(b => b.classList.toggle('on', b === t && !!t.dataset.tous)); f.sale = true; return; }
      const nc = ev.target.closest('[data-x=nc]'); if (!nc && !ev.target.closest('[data-x=poser]')) return; const v = $$('[data-dp]', f.el).filter(i => i.value || nc).map(i => [G[i.dataset.dp], i.value || 'NC', i]); if (!v.length) return dire('Choisissez au moins une date.', 'ko');
      const ko = v.find(([x, d]) => d !== 'NC' && d < minDate(x.map(e => e.id))); if (ko) { ko[2].scrollIntoView({ block: 'center' }); return dire(`${ko[0][0].machine} : la date est avant la détection.`, 'ko'); }
      const n = v.reduce((a, x) => a + x[0].length, 0); avecRetour(() => v.forEach(([x, d]) => x.forEach(e => lierFo02(Base.modifier('ecarts', e.id, champsDate(d))))), `${n} écart${n > 1 ? 's' : ''} enregistré${n > 1 ? 's' : ''}.`); Feuille.fermer(true); setTimeout(rendre, 300);
    });
  } });
};
/* En retard = date prévue dépassée, ou sans date depuis plus de 30 jours, ou bon attendu depuis 3 jours. */
const enRetard = e => ouvert(e) && (e.datePrevue ? e.datePrevue < jour() : attente(e) ? age(e) >= 3 : age(e) > 30);
const agentDe = e => e.canal === 'Agent 5S' ? agent5s(e.machine) || 'Agent 5S' : (n => n === 'Agent Technique' ? (/^Agent Technique \((.+)\)$/.exec(e.canal || '') || [])[1] || n : n)(M.getAgentTechniqueForMachine(e.machine));
function texteRelance(nom, l) {
  const jr = d => Math.floor((new Date(jour()) - new Date(d)) / 864e5), g = new Map(); l.forEach(e => { const k = M.normMach(e.machine); g.set(k, [...(g.get(k) || []), e]); });
  const etat = e => [e.bon ? motBon(e.bon) : estTracage(e) ? 'traçage planifié' : 'bon à établir', e.datePrevue ? (e.datePrevue < jour() ? `prévu le ${frDate(e.datePrevue)}, ${jr(e.datePrevue)} jour${jr(e.datePrevue) > 1 ? 's' : ''} de retard` : `prévu le ${frDate(e.datePrevue)}`) : `ouvert depuis ${age(e)} jours${e.dateNC && !attente(e) ? ', date non communiquée' : ''}`, recidives(e).length ? 'récidive' : ''].filter(Boolean).join(', ');
  return `*Relance SST du ${frDate(jour())}*\nBonjour${/^Agent/.test(nom) ? '' : ' ' + nom},\n${l.length > 1 ? `${l.length} écarts attendent` : 'Un écart attend'} votre intervention :\n\n` + [...g.values()].map(x => `*${x[0].machine}*\n` + x.sort((a, b) => a.date.localeCompare(b.date)).map(e => `- ${nomComposant(e)}${amelio(e) ? ', amélioration' : ''} : ${etat(e)}`).join('\n')).join('\n\n') + '\n\nMerci de me donner la date d’intervention pour chacun.';
}
Act.relances = () => {
  let q = 'r'; const G = () => { const g = new Map(); D().ecarts.filter(q === 'r' ? enRetard : ouvert).forEach(e => { const k = agentDe(e); g.set(k, [...(g.get(k) || []), e]); }); return [...g].sort((a, b) => b[1].length - a[1].length); };
  const corps = () => { const l = G(); return H`${l.length ? l.map(([n, x]) => H`<section class="carte rl"><div class="ct"><h2>${n}</h2>${pill(`${x.length} écart${x.length > 1 ? 's' : ''}`, 'rouge')}</div><textarea rows="9" aria-label="Message pour ${n}">${texteRelance(n, x)}</textarea><div class="acts"><button type="button" class="b fin" data-x="cp">${ic('copy')} Copier</button><button type="button" class="b vertb" data-x="wa">${ic('wa')} WhatsApp</button></div></section>`) : vide('cloture', 'Aucun retard', 'Aucun écart à relancer aujourd’hui.')}`; };
  Feuille.ouvrir({ titre: 'Relancer les agents', sous: 'Un message par agent', icone: 'historique', corps: H`<div class="seg"><button type="button" data-q="r" class="on">En retard</button><button type="button" data-q="t">Tous les ouverts</button></div><div id="rl">${corps()}</div>`, pret(f) {
    f.el.addEventListener('click', async e => {
      const s = e.target.closest('[data-q]'), x = e.target.closest('[data-x=cp],[data-x=wa]'); if (s) { q = s.dataset.q; $$('[data-q]', f.el).forEach(b => b.classList.toggle('on', b === s)); $('#rl', f.el).innerHTML = H`${brut(String(corps()))}`; return; }
      if (!x) return; const t = $('textarea', x.closest('.rl')).value; if (x.dataset.x === 'cp') { await navigator.clipboard.writeText(t); dire('Texte copié.'); } else partager(t);
    });
  } });
};
function motRecid(l) { const r = l.filter(e => recidives(e).length); if (r.length) setTimeout(() => dire(`Récidive sur ${r[0].machine} : ${nomEc(r[0])} déjà réparé le ${frDate(recidives(r[0])[0].dateReal)}.`, 'ko', ['Voir', () => Act.ecartVoir({ id: r[0].id })]), 1600); }
/* ───── Contrôles du mois répartis par semaine : d'abord ceux jamais contrôlés, puis les plus anciens. La liste ne bouge pas pendant la semaine. ───── */
function semaine(c) {
  const org = c === 'organes', j = jour(), mo = j.slice(0, 7), w = Math.min(4, Math.ceil(+j.slice(8) / 7)), deb = `${mo}-${String(w * 7 - 6).padStart(2, '0')}`, tous = org ? M.ORGANES_ZONES.flatMap(z => z.machines.map(m => ({ m, z: z.id }))) : M.PALANS_EQUIP.map(m => ({ m, z: 'P' }));
  const eg = (x, m) => org ? memeM(x.machine, m) : x.equip === m, dates = m => D()[c].filter(x => eg(x, m)).map(x => x.date || ''), avant = tous.map((x, i) => ({ ...x, i, d: dates(x.m).filter(d => d < deb).sort().at(-1) || '', fait: dates(x.m).some(d => d >= deb && d <= j) })).filter(x => !x.d.startsWith(mo));
  const l = avant.sort((a, b) => a.d.localeCompare(b.d) || a.i - b.i).slice(0, Math.ceil(avant.length / (5 - w))); return { l, reste: l.filter(x => !x.fait) };
}
const semTxt = () => { const a = semaine('organes').reste.length, b = semaine('palans').reste.length, p = (n, s) => `${n} ${s}${n > 1 ? 's' : ''}`; return a + b ? [a && p(a, 'machine'), b && p(b, 'palan')].filter(Boolean).join(' et ') + ' à contrôler cette semaine' : 'Tout est fait pour cette semaine'; };
const carteSem = c => { const { l, reste } = semaine(c); return l.length ? H`<section class="carte"><div class="ct"><h2>Cette semaine</h2>${pill(reste.length ? `${l.length - reste.length} sur ${l.length}` : 'Terminé', reste.length ? 'or' : 'vert')}</div><div class="ml">${l.map(x => H`<button data-a="controle" data-c="${c}" data-z="${x.z}" data-m="${x.m}" class="${x.fait ? 'fait' : ''}"><span><b>${x.m}</b><small>${x.fait ? 'Contrôlé cette semaine' : x.d ? 'Dernier : ' + frDate(x.d) : 'Jamais contrôlé'}</small></span>${ic(x.fait ? 'check' : 'next')}</button>`)}</div></section>` : ''; };
Act.sansPhoto = async ds => { const e = Base.trouver('ecarts', ds.id); if (!e || !await choisir(`Pas de photo Après possible pour « ${nomEc(e)} » ? L’application ne la demandera plus.`, [{ l: 'Oui, ne plus demander', v: 1, i: 'check' }])) return; avecRetour(() => Base.modifier('ecarts', e.id, { sansPhoto: true }), 'Noté : photo impossible.'); rendre(); };
Act.sansPapier = async ds => { const q = Base.trouver('enquetes', ds.id); if (!q || !await choisir('La feuille signée n’est plus disponible ? L’application ne la demandera plus.', [{ l: 'Oui, ne plus demander', v: 1, i: 'check' }])) return; avecRetour(() => Base.modifier('enquetes', q.id, { sansPapier: true }), 'Noté : feuille non disponible.'); revoir(Act.enqueteVoir, { id: q.id }); };

/* Correction demandée le 01/01/2027 : bon 1039455, détecté le 18/10/2026, prévu le 05/11/2026, réalisé le 11/11/2026. Ne touche que les deux saisies fausses connues. */
Base.surChange(() => {
  if (Base.role !== 'admin' || Base.etat !== 'ok') return; const e = Base.trouver('ecarts', 'ec10'); if (!e || e.bon !== '1039455') return;
  if ((e.date === '2026-10-18' && e.dateReal === '2026-10-11') || (e.date === '2026-11-05' && e.dateReal === '2026-11-11')) { lierFo02(Base.modifier('ecarts', 'ec10', { date: '2026-10-18', datePrevue: '2026-11-05', dateReal: '2026-11-11' })); dire('Gaineuse 2, bon 1039455 : dates corrigées.'); }
});
/* N° provisoire 0000000 : le bon existe mais son numéro n'est pas encore connu. Le vrai numéro remplace les zéros sur toute la machine, puis la date de réalisation si elle manque. */
Act.bonReel = async () => {
  const l0 = D().ecarts.filter(e => bonProv(e.bon)), ms = uniq(l0.map(e => e.machine)); if (!l0.length) return dire('Aucun N° de bon provisoire.', 'info');
  const m = ms.length > 1 ? await choisir('Quelle machine ?', ms.map(x => ({ l: x, v: x }))) : ms[0]; if (!m) return; const l = l0.filter(e => e.machine === m), b = (await demander(`${m} : le vrai N° de bon`, 'Ex : 1039350', 'numeric') || '').trim(); if (!b) return; if (!/^\d{5,}$/.test(b) || bonProv(b)) return dire('Numéro incorrect.', 'ko');
  const sd = l.filter(e => clos(e) && !e.dateReal), d = sd.length ? await quand(`${nomEc(sd[0])} : réalisé quel jour ?`, sd[0].date) : '';
  avecRetour(() => l.forEach(e => lierFo02(Base.modifier('ecarts', e.id, { bon: b, ...(d && clos(e) && !e.dateReal ? { dateReal: d } : {}) }))), `Bon ${b} enregistré sur ${l.length} écart${l.length > 1 ? 's' : ''}.`); rendre();
};
/* Demandé le 01/01/2027 : Gaineuse 2, arrêts d'urgence à câble. Un seul écart pour deux enrouleurs : séparés, même bon. L'enrouleur 2 est fait, sa date reste à compléter. Une seule fois. */
Base.surChange(() => {
  if (Base.role !== 'admin' || Base.etat !== 'ok') return; const e = Base.trouver('ecarts', 'am_2'); if (!e || e.emplacement !== 'Enrouleurs' || clos(e) || Base.trouver('ecarts', 'am_2_b')) return;
  const t = n => ({ emplacement: 'Enrouleur ' + n, cause: `Absence d'arrêt d'urgence à câble sur l'enrouleur ${n}.`, action: `Fixation d'un arrêt d'urgence avec câble sur l'enrouleur ${n} de la machine GAINEUSE 2`, bon: numBon(e) || '0000000' });
  Base.enregistrer('ecarts', { ...clone(e), ...t(2), id: 'am_2_b', statut: 'Réalisé', dateReal: '', remarqueTerrain: 'Fait. Date de réalisation à compléter.' }, true);
  Base.modifier('ecarts', 'am_2', { ...t(1), statut: 'Planifié', dateNC: !e.datePrevue, remarqueTerrain: 'Pas encore fait.' }); dire('Gaineuse 2 : enrouleurs 1 et 2 séparés.');
});
/* Confirmé le 01/01/2027 : DRUM 1, les arrêts d'urgence des dérouleurs 2 et 4 sont aussi en défaut, même bon que le dérouleur 3. Une seule fois. */
Base.surChange(() => {
  if (Base.role !== 'admin' || Base.etat !== 'ok' || Base.demo || Base.trouver('config', 'corr_drum1')) return; const e = Base.trouver('ecarts', 'ec6'); if (!e || e.machine !== 'DRUM 1' || e.emplacement !== 'Dérouleur 3' || clos(e)) return;
  Base.enregistrer('config', { id: 'corr_drum1', le: jour() }, true);
  [2, 4].forEach(n => {
    if (D().ecarts.some(x => x.machine === 'DRUM 1' && ouvert(x) && new RegExp('d[ée]rouleur\\s*' + n, 'i').test(x.emplacement || ''))) return;
    const o = clone(e); Object.keys(o).forEach(k => { if (/^(photo|video|_)/i.test(k)) delete o[k]; else if (typeof o[k] === 'string') o[k] = o[k].replace(/(d[ée]rouleur\s*(?:n\s*°\s*)?)3\b/gi, '$1' + n); });
    Base.enregistrer('ecarts', { ...o, id: 'ec6_d' + n }, true);
  });
  dire('DRUM 1 : dérouleurs 2 et 4 ajoutés.');
});
