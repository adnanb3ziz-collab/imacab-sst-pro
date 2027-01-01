/* IMACAB SST PRO — bilan PowerPoint : période au choix, rubriques au choix, graphiques modifiables dans PowerPoint. */
'use strict';
const RUB = [['synth', 'Synthèse'], ['ecarts', 'Écarts par zone'], ['vieux', 'Écarts les plus anciens'], ['faits', 'Actions réalisées'], ['photos', 'Photos avant / après'], ['tournees', 'Tournées'], ['controles', 'Organes et palans'], ['demandes', 'Points à décider']];
/* Périodes qui contiennent des données : mois, trimestres, années, tout. */
function bilanPeriodes() {
  const m = uniq(D().ecarts.concat(D().tournees, D().organes, D().palans).map(x => (x.date || '').slice(0, 7)).filter(x => /^\d{4}-\d\d$/.test(x))).sort().reverse(), tr = uniq(m.map(x => x.slice(0, 4) + '-T' + Math.ceil(+x.slice(5) / 3))), an = uniq(m.map(x => x.slice(0, 4)));
  return [...m.map(x => [x, grandeL(moisFr(x))]), ...tr.map(x => [x, `${x.slice(6) === '1' ? '1er' : x.slice(6) + 'e'} trimestre ${x.slice(0, 4)}`]), ...an.map(x => [x, 'Année ' + x]), ['', 'Toutes les données']];
}
const grandeL = t => t.charAt(0).toUpperCase() + t.slice(1);
/* Début du mois : le mois précédent est plus parlant que quelques jours. */
const bilanDefaut = () => { const p = bilanPeriodes(), m = jour().slice(0, 7); return +jour().slice(8) > 7 && p.some(x => x[0] === m) ? m : (p.find(x => /^\d{4}-\d\d$/.test(x[0]) && x[0] < m) || p[0])[0]; };
function bornes(p) {
  if (!p) return ['0000', jour()]; if (/^\d{4}$/.test(p)) return [p + '-01-01', p + '-12-31']; const t = /^(\d{4})-T(\d)$/.exec(p); if (t) return [`${t[1]}-${String(t[2] * 3 - 2).padStart(2, '0')}-01`, `${t[1]}-${String(t[2] * 3).padStart(2, '0')}-31`]; return [p + '-01', p + '-31'];
}
function bilanChiffres(p) {
  const [a, b] = bornes(p), dans = d => !!d && d >= a && d <= b, E = D().ecarts.filter(e => e.date <= b), closA = e => clos(e) && (!e.dateReal || e.dateReal <= b), fin = b < jour() ? b : jour();
  const duree = e => Math.max(0, Math.round((new Date(fin) - new Date(e.date)) / 864e5)), ouv = E.filter(e => !closA(e)).sort((x, y) => x.date.localeCompare(y.date));
  const tr = D().tournees.filter(x => dans(x.date)), og = D().organes.filter(x => dans(x.date)), pa = D().palans.filter(x => dans(x.date)), zones = M.ZONES_TOURNEE.map(z => z.name);
  return { a, b, fin, duree, E, ouv, maj: ouv.filter(e => grav(e) === 'MAJ'), nv: E.filter(e => dans(e.date)), faits: E.filter(e => clos(e) && dans(e.dateReal)).sort((x, y) => y.dateReal.localeCompare(x.dateReal)), taux: pct(E.filter(closA).length, E.length), closA, tr, og, pa, zones, sansBon: ouv.filter(e => !/\d{3,}/.test(e.bon || '')), vieux: ouv.filter(e => duree(e) > 60) };
}
async function faireBilan({ per, pub, rub }) {
  await charger('js/pptxgen.min.js'); const B = bilanChiffres(per), ext = pub === 'externe', P = new PptxGenJS(), R = new Set(rub), nomP = (bilanPeriodes().find(x => x[0] === per) || ['', 'Toutes les données'])[1], n = (x, s, pl) => `${x} ${x > 1 ? pl || s + 's' : s}`;
  P.layout = 'LAYOUT_WIDE'; P.title = 'Bilan SST IMACAB, ' + nomP; P.company = 'IMACAB'; const NUIT = '0B1C3D', OR = 'FF6A13', VERT = '12A566', ROUGE = 'E02947', GRIS = '5B6780', CLAIR = 'F2F5FA', POL = 'Calibri';
  P.defineSlideMaster({ title: 'PAGE', background: { color: 'FFFFFF' }, objects: [{ rect: { x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: NUIT } } }, { text: { text: `IMACAB, Filière Énergie. Bilan SST, ${nomP}`, options: { x: 0.6, y: 7.02, w: 9, h: 0.3, fontFace: POL, fontSize: 11, color: GRIS } } }], slideNumber: { x: 12.4, y: 7.02, w: 0.5, h: 0.3, fontFace: POL, fontSize: 11, color: GRIS, align: 'right' } });
  const page = (t, s) => { const d = P.addSlide({ masterName: 'PAGE' }); d.addText(t, { x: 0.6, y: 0.35, w: 12.1, h: 0.75, fontFace: POL, fontSize: 28, bold: true, color: NUIT, valign: 'top', fit: 'shrink' }); if (s) d.addText(s, { x: 0.6, y: 1.1, w: 12.1, h: 0.4, fontFace: POL, fontSize: 15, color: GRIS, valign: 'top' }); return d; };
  const th = l => l.map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: NUIT } } })), tab = (d, l, colW, y = 1.7) => d.addTable(l, { x: 0.6, y, w: 12.1, colW, fontFace: POL, fontSize: 16, color: NUIT, border: { type: 'solid', pt: 0.75, color: 'D8DFEA' }, margin: [0.05, 0.1, 0.05, 0.1], valign: 'middle' });
  const bonT = e => ext ? [] : [e.bon ? grandeL(motBon(e.bon).replace(/^bon /i, '')) : 'En attente'], court = (t, k) => { t = String(t || ''); return t.length > k ? t.slice(0, k - 1).replace(/\s+\S*$/, '') + '…' : t; };
  const g = P.addSlide(); g.background = { color: NUIT }; g.addShape('rect', { x: 0.8, y: 2.35, w: 0.12, h: 2.1, fill: { color: OR } }); g.addText('Bilan SST', { x: 1.15, y: 2.2, w: 11, h: 1, fontFace: POL, fontSize: 48, bold: true, color: 'FFFFFF' }); g.addText(nomP, { x: 1.15, y: 3.15, w: 11, h: 0.7, fontFace: POL, fontSize: 28, color: 'FFB487' }); g.addText('IMACAB, Filière Énergie', { x: 1.15, y: 3.85, w: 11, h: 0.5, fontFace: POL, fontSize: 18, color: 'D5DDEC' }); g.addText([!ext && reg().animateur ? 'Animateur SST : ' + reg().animateur : '', 'Établi le ' + frDate(jour())].filter(Boolean).join('.  '), { x: 1.15, y: 6.5, w: 11, h: 0.4, fontFace: POL, fontSize: 14, color: 'AEBBD3' });
  const mT = moy(B.tr);
  if (R.has('synth')) {
    const d = page(B.maj.length ? `${n(B.maj.length, 'écart majeur', 'écarts majeurs')} ${B.maj.length > 1 ? 'restent ouverts' : 'reste ouvert'}, ${B.faits.length ? `${n(B.faits.length, 'action réalisée', 'actions réalisées')} sur la période` : 'aucune action réalisée sur la période'}` : 'Aucun écart majeur ouvert', `Situation au ${frDate(B.fin)}`);
    [[B.ouv.length, 'écarts ouverts', `dont ${B.maj.length} majeurs`, ROUGE], [B.taux + ' %', 'taux de clôture', `${B.E.length - B.ouv.length} sur ${B.E.length} depuis le début`, VERT], [B.nv.length, 'écarts détectés', 'sur la période', OR], [mT == null ? '—' : String(mT).replace('.', ',') + ' %', 'score des tournées', `${n(B.tr.length, 'check-list')}, objectif 90 %`, NUIT]].forEach(([v, t, s, c], i) => { const x = 0.6 + i * 3.06; d.addShape('roundRect', { x, y: 1.9, w: 2.86, h: 2.3, rectRadius: 0.12, fill: { color: CLAIR } }); d.addText(String(v), { x: x + 0.1, y: 2.05, w: 2.66, h: 0.95, fontFace: POL, fontSize: 44, bold: true, color: c, align: 'center' }); d.addText(t, { x: x + 0.1, y: 3, w: 2.66, h: 0.4, fontFace: POL, fontSize: 17, bold: true, color: NUIT, align: 'center' }); d.addText(s, { x: x + 0.1, y: 3.4, w: 2.66, h: 0.5, fontFace: POL, fontSize: 13, color: GRIS, align: 'center' }); });
    const l = [B.vieux.length && `${n(B.vieux.length, 'écart est ouvert', 'écarts sont ouverts')} depuis plus de 60 jours, le plus ancien depuis ${B.duree(B.ouv[0])} jours (${B.ouv[0].machine}).`, B.sansBon.length && `${n(B.sansBon.length, 'écart attend', 'écarts attendent')} encore un bon de travail.`, B.og.length || B.pa.length ? `Contrôles mensuels : ${n(B.og.length, 'contrôle')} d’organes et ${n(B.pa.length, 'contrôle')} de palans enregistrés.` : 'Aucun contrôle mensuel enregistré sur la période.'].filter(Boolean);
    d.addText(l.map(t => ({ text: t, options: { bullet: true, breakLine: true, paraSpaceAfter: 8 } })), { x: 0.6, y: 4.6, w: 12.1, h: 1.9, fontFace: POL, fontSize: 18, color: NUIT, valign: 'top' });
  }
  const parZ = B.zones.map(z => { const l = B.E.filter(e => e.zone === z); return [z, l.filter(B.closA).length, l.filter(e => !B.closA(e) && /\d{3,}/.test(e.bon || '')).length, l.filter(e => !B.closA(e) && !/\d{3,}/.test(e.bon || '')).length]; }).filter(x => x[1] + x[2] + x[3]);
  if (R.has('ecarts') && parZ.length) {
    const pire = [...parZ].sort((a, b) => b[2] + b[3] - a[2] - a[3])[0], d = page(`${pire[0]} concentre ${pire[2] + pire[3]} des ${B.ouv.length} écarts ouverts`, 'Tous les écarts par zone, selon leur état'), o = [...parZ].reverse();
    d.addChart('bar', [['Réalisés', 1], ['Planifiés', 2], ['En attente de bon', 3]].map(([name, i]) => ({ name, labels: o.map(x => x[0]), values: o.map(x => x[i]) })), { x: 0.6, y: 1.6, w: 12.1, h: 5.2, barDir: 'bar', barGrouping: 'stacked', barGapWidthPct: 45, chartColors: [VERT, OR, ROUGE], showLegend: true, legendPos: 'b', legendFontFace: POL, legendFontSize: 14, catAxisLabelFontFace: POL, catAxisLabelFontSize: 15, valAxisHidden: true, valGridLine: { style: 'none' }, showValue: true, dataLabelColor: 'FFFFFF', dataLabelFontSize: 13, dataLabelFontBold: true, dataLabelFormatCode: '0;;;' });
  }
  if (R.has('vieux') && B.ouv.length) {
    const l = (B.maj.length ? B.maj : B.ouv).slice(0, 8), d = page(`Le plus ancien écart est ouvert depuis ${B.duree(l[0])} jours`, `Les ${l.length} écarts ${B.maj.length ? 'majeurs ' : ''}les plus anciens, sur ${B.maj.length || B.ouv.length}`);
    tab(d, [th(['Machine', 'Défaut', ...(ext ? [] : ['N° de bon']), 'Détecté le', 'Ouvert depuis']), ...l.map(e => [{ text: e.machine, options: { bold: true } }, court(nomComposant(e), 56), ...bonT(e), frDate(e.date), { text: B.duree(e) + ' jours', options: { bold: true, color: B.duree(e) > 60 ? ROUGE : NUIT } }])], ext ? [2.3, 6.3, 1.7, 1.8] : [2.1, 5, 1.7, 1.6, 1.7]);
  }
  if (R.has('faits') && B.faits.length) {
    const l = B.faits.slice(0, 7), d = page(`${n(B.faits.length, 'action réalisée', 'actions réalisées')} sur la période`, B.faits.length > l.length ? `Les ${l.length} plus récentes` : '');
    tab(d, [th(['Machine', 'Action', ...(ext ? [] : ['N° de bon']), 'Réalisée le', 'Délai']), ...l.map(e => [{ text: e.machine, options: { bold: true } }, court(M.lignesTxt(M.strictTxt(e.action)).join(' '), 78), ...bonT(e), frDate(e.dateReal), age(e) + ' j'])], ext ? [2.3, 6.9, 1.7, 1.2] : [2.1, 5.6, 1.7, 1.6, 1.1]);
  }
  if (R.has('photos')) {
    for (const e of B.faits) {
      const h = photosDe(e); if (!h.photoAvant || !h.photoApres) continue; const im = [await Photos.lire(h.photoAvant), await Photos.lire(h.photoApres)]; if (!im[0] || !im[1]) continue; const d = page(`${e.machine} : ${court(nomComposant(e), 60)}`, `Réalisé le ${frDate(e.dateReal)}`);
      for (let i = 0; i < 2; i++) { const s = await new Promise(ok => { const x = new Image(); x.onload = () => ok([x.width, x.height]); x.onerror = () => ok([4, 3]); x.src = im[i]; }), r = Math.min(5.9 / s[0], 4.6 / s[1]), w = s[0] * r, hh = s[1] * r, x0 = 0.6 + i * 6.2; d.addText(i ? 'Après' : 'Avant', { x: x0, y: 1.6, w: 5.9, h: 0.4, fontFace: POL, fontSize: 18, bold: true, color: i ? VERT : ROUGE, align: 'center' }); d.addImage({ data: im[i], x: x0 + (5.9 - w) / 2, y: 2.1 + (4.6 - hh) / 2, w, h: hh, altText: i ? 'Photo après' : 'Photo avant' }); }
      if (++faireBilan.np >= 4) break;
    }
  }
  const sc = B.zones.map(z => [z, moy(B.tr.filter(x => x.zone === z))]).filter(x => x[1] != null);
  if (R.has('tournees') && sc.length) {
    const bas = [...sc].sort((a, b) => a[1] - b[1])[0], o = [...sc].sort((a, b) => a[1] - b[1]), d = page(`Score moyen des tournées : ${String(mT).replace('.', ',')} %${bas[1] < 90 ? `, ${bas[0]} sous l’objectif` : ', toutes les zones au-dessus de 90 %'}`, `${n(B.tr.length, 'check-list')} sur la période. Zone la plus basse : ${bas[0]}`);
    d.addChart('bar', [{ name: 'Score moyen', labels: o.map(x => x[0]), values: o.map(x => x[1]) }], { x: 0.6, y: 1.6, w: 12.1, h: 5.2, barDir: 'bar', barGapWidthPct: 50, chartColors: [NUIT], valAxisMinVal: 0, valAxisMaxVal: 100, valAxisHidden: true, valGridLine: { style: 'none' }, catAxisLabelFontFace: POL, catAxisLabelFontSize: 15, showValue: true, dataLabelFormatCode: '0.0" %"', dataLabelFontSize: 14, dataLabelColor: NUIT, showLegend: false });
  }
  if (R.has('controles')) {
    const mO = M.ORGANES_ZONES.flatMap(z => z.machines), vO = mO.filter(m => B.og.some(x => memeM(x.machine, m))), vP = M.PALANS_EQUIP.filter(m => B.pa.some(x => x.equip === m)), ko = B.og.filter(x => x.pct < 100).map(x => [x.machine, x.pct]).concat(B.pa.filter(x => x.pct < 100).map(x => ['Palan ' + x.equip, x.pct])).sort((a, b) => a[1] - b[1]).slice(0, 8);
    const d = page(`Contrôlés : ${vO.length} machine${vO.length > 1 ? 's' : ''} sur ${mO.length}, ${vP.length} palan${vP.length > 1 ? 's' : ''} sur ${M.PALANS_EQUIP.length}`, 'Contrôles des organes de sécurité et des palans enregistrés sur la période');
    if (ko.length) tab(d, [th(['Équipement avec défaut', 'Conformité']), ...ko.map(([a, b]) => [{ text: a, options: { bold: true } }, { text: String(Math.round(b * 10) / 10).replace('.', ',') + ' %', options: { bold: true, color: b < 80 ? ROUGE : NUIT } }])], [9.1, 3]); else d.addText(vO.length + vP.length ? 'Aucun défaut relevé lors de ces contrôles.' : 'Aucun contrôle enregistré sur la période.', { x: 0.6, y: 2, w: 12.1, h: 0.6, fontFace: POL, fontSize: 20, color: NUIT });
  }
  if (R.has('demandes')) {
    const nc = B.ouv.filter(e => e.dateNC || !e.datePrevue).length, l = [B.sansBon.length && ['Établir les bons manquants', `${n(B.sansBon.length, 'écart')} sans bon : ${uniq(B.sansBon.map(e => e.machine)).slice(0, 5).join(', ')}.`], nc && ['Obtenir une date d’intervention', `${n(nc, 'écart ouvert', 'écarts ouverts')} sans date donnée par la maintenance.`], B.vieux.length && ['Traiter en premier les plus anciens', `${n(B.vieux.length, 'écart')} de plus de 60 jours : ${uniq(B.vieux.map(e => e.machine)).slice(0, 5).join(', ')}.`]].filter(Boolean);
    if (l.length) { const d = page('Décisions attendues', `Situation au ${frDate(B.fin)}`); l.forEach(([t, s], i) => { const y = 1.8 + i * 1.6; d.addShape('roundRect', { x: 0.6, y, w: 12.1, h: 1.4, rectRadius: 0.1, fill: { color: CLAIR } }); d.addText([{ text: t, options: { bold: true, fontSize: 20, color: NUIT, breakLine: true } }, { text: s, options: { fontSize: 16, color: GRIS } }], { x: 0.9, y: y + 0.1, w: 11.5, h: 1.2, fontFace: POL, valign: 'middle' }); }); }
  }
  return { blob: await P.write({ outputType: 'blob' }), nom: `Bilan_SST_${nomP.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '_')}.pptx` };
}
Act.blRub = (ds, b) => { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); };
Act.bilan = async () => {
  const rub = $$('[data-a=blRub].on').map(b => b.dataset.v); if (!rub.length) return dire('Choisissez au moins une rubrique.', 'ko'); dire('Préparation du bilan…', 'info'); faireBilan.np = 0;
  try { const r = await faireBilan({ per: $('#bl-per').value, pub: $('#bl-pub').value, rub }); telecharger(r.blob, r.nom); dire('Bilan prêt.'); } catch (e) { console.error(e); dire('Le bilan n’a pas pu être créé. Vérifiez la connexion et réessayez.', 'ko'); }
};
