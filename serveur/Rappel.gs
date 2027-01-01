/* Rappel du matin : un e-mail au propriétaire du Sheet, seulement s'il y a quelque chose à faire.
   Pour l'activer ou l'arrêter : exécuter activerRappel ou arreterRappel depuis l'éditeur. */
function arreterRappel() { ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'rappelMatin').forEach(t => ScriptApp.deleteTrigger(t)); }
function activerRappel() {
  arreterRappel();
  ScriptApp.newTrigger('rappelMatin').timeBased().atHour(7).everyDays(1).inTimezone('Africa/Casablanca').create();
  console.log('Rappel actif. E-mail : ' + (rappelMatin() || 'rien à signaler aujourd’hui'));
}
function rappelTexte_(cols, j) {
  const L = c => Object.keys(cols[c] || {}).filter(k => !cols[c][k].d).map(k => cols[c][k].r), fr = d => String(d || '').slice(0, 10).split('-').reverse().join('/');
  const nb = d => Math.round((Date.parse(j) - Date.parse(String(d).slice(0, 10))) / 864e5), jr = n => n + (n > 1 ? ' jours' : ' jour');
  const O = L('ecarts').filter(e => e.statut !== 'Réalisé'), num = e => /\d{3,}/.test(e.bon || ''), lieu = e => { const t = e.emplacement || e.critCat || 'écart', o = String(e.organe || ''); return o && t.toLowerCase().indexOf(o.toLowerCase().split(' ')[0]) < 0 ? o + ' (' + t + ')' : t; }, nom = e => e.machine + ', ' + lieu(e) + (num(e) ? ' (bon ' + e.bon + ')' : '');
  const S = [], sec = (t, l) => { if (l.length) S.push({ t: t + ' (' + l.length + ')', l: l.slice(0, 15).concat(l.length > 15 ? ['et ' + (l.length - 15) + ' autres dans l’application'] : []) }); };
  sec('À faire aujourd’hui', O.filter(e => e.datePrevue === j).map(nom));
  sec('Date prévue dépassée', O.filter(e => e.datePrevue && e.datePrevue < j).sort((a, b) => a.datePrevue < b.datePrevue ? -1 : 1).map(e => nom(e) + ' : ' + jr(nb(e.datePrevue)) + ' de retard'));
  sec('Sans date donnée, ouverts depuis plus de 30 jours', O.filter(e => num(e) && !e.datePrevue && nb(e.date) > 30).sort((a, b) => a.date < b.date ? -1 : 1).map(e => nom(e) + ' : ' + jr(nb(e.date))));
  sec('Attente de bon depuis 3 jours ou plus', O.filter(e => !num(e) && nb(e.date) >= 3).sort((a, b) => a.date < b.date ? -1 : 1).map(e => nom(e) + ' : ' + jr(nb(e.date))));
  const ech = c => L(c).filter(p => p.statut !== 'Clôturé' && (p.dateFin || p.dateDebut || '') && (p.dateFin || p.dateDebut) <= j);
  sec('Permis à clôturer', ech('permis').map(p => [p.lieu, 'du ' + fr(p.dateDebut)].filter(Boolean).join(', ')));
  sec('Plans de prévention échus', ech('plansPrev').map(p => [p.entreprise, p.lieu].filter(Boolean).join(', ')));
  return S;
}
function rappelMatin() {
  const j = Utilities.formatDate(new Date(), 'Africa/Casablanca', 'yyyy-MM-dd'), S = rappelTexte_(lireDB_().cols, j); if (!S.length) return '';
  const a = DriveApp.getFileById(props_().getProperty('SHEET')).getOwner().getEmail(), h = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), d = j.split('-').reverse().join('/');
  MailApp.sendEmail({ to: a, name: 'IMACAB SST PRO', subject: 'SST du ' + d + ' : ' + S[0].t, body: S.map(s => s.t + '\n' + s.l.map(x => '- ' + x).join('\n')).join('\n\n'),
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#0b1c3d;max-width:600px"><h2 style="margin:0 0 12px">SST du ' + d + '</h2>' + S.map(s => '<h3 style="margin:18px 0 6px;font-size:16px">' + h(s.t) + '</h3><ul style="margin:0;padding-left:20px;line-height:1.5">' + s.l.map(x => '<li>' + h(x) + '</li>').join('') + '</ul>').join('') + '</div>' });
  return a;
}
