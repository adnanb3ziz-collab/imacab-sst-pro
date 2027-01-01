/* Rappel du matin : un e-mail au propriétaire du Sheet. Lundi : le point complet. Les autres jours : seulement ce qui est nouveau, sinon rien.
   Pour l'activer ou l'arrêter : exécuter activerRappel ou arreterRappel depuis l'éditeur. */
function arreterRappel() { ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'rappelMatin').forEach(t => ScriptApp.deleteTrigger(t)); }
function activerRappel() { arreterRappel(); ScriptApp.newTrigger('rappelMatin').timeBased().atHour(7).everyDays(1).inTimezone('Africa/Casablanca').create(); }
function rappelTexte_(cols, j, tout) {
  const L = c => Object.keys(cols[c] || {}).filter(k => !cols[c][k].d).map(k => cols[c][k].r), fr = d => String(d || '').slice(0, 10).split('-').reverse().join('/');
  const nb = d => Math.round((Date.parse(j) - Date.parse(String(d).slice(0, 10))) / 864e5), jr = n => n + (n > 1 ? ' jours' : ' jour'), seuil = (n, s) => tout ? n >= s : n === s;
  const O = L('ecarts').filter(e => e.statut !== 'Réalisé').sort((a, b) => a.date < b.date ? -1 : 1), num = e => /\d{3,}/.test(e.bon || '');
  const lieu = e => { const t = e.emplacement || e.critCat || 'écart', o = String(e.organe || ''); return o && t.toLowerCase().indexOf(o.toLowerCase().split(' ')[0]) < 0 ? o + ' (' + t + ')' : t; };
  const S = [], sec = (t, l, m, f) => { if (l.length) S.push({ t: t + ' (' + l.length + ')', m: l.map(m), l: l.map(x => m(x) + ', ' + f(x)) }); }, mac = e => e.machine, bon = e => lieu(e) + (num(e) ? ' (bon ' + e.bon + ')' : '');
  sec('Prévu aujourd’hui', O.filter(e => e.datePrevue === j), mac, bon);
  sec('Date prévue dépassée', O.filter(e => e.datePrevue && seuil(nb(e.datePrevue), 1)), mac, e => bon(e) + ' : ' + jr(nb(e.datePrevue)) + ' de retard');
  sec('Plus de 30 jours sans date donnée', O.filter(e => num(e) && !e.datePrevue && seuil(nb(e.date), 31)), mac, e => bon(e) + ' : ouvert depuis ' + jr(nb(e.date)));
  sec('En attente de bon depuis 3 jours ou plus', O.filter(e => !num(e) && !(e.datePrevue && e.datePrevue < j) && seuil(nb(e.date), 3)), mac, e => lieu(e) + ' : ' + jr(nb(e.date)));
  const fin = p => p.dateFin || p.dateDebut || '', ech = c => L(c).filter(p => p.statut !== 'Clôturé' && fin(p) && seuil(nb(fin(p)), 0));
  sec('Permis à clôturer', ech('permis'), p => p.lieu || 'Permis', p => 'du ' + fr(p.dateDebut));
  sec('Plans de prévention échus', ech('plansPrev'), p => p.entreprise || 'Plan', p => p.lieu || '');
  return S;
}
function rappelMatin() {
  const q = f => Utilities.formatDate(new Date(), 'Africa/Casablanca', f), j = q('yyyy-MM-dd'), tout = q('u') === '1', S = rappelTexte_(lireDB_().cols, j, tout); if (!S.length) return '';
  const n = S.reduce((a, s) => a + s.l.length, 0), m = S.reduce((a, s) => a.concat(s.m), []).filter((x, i, t) => t.indexOf(x) === i), d = j.split('-').reverse().join('/');
  const titre = tout ? 'SST, point de la semaine du ' + d + ' : ' + n + ' à suivre' : 'SST : ' + n + (n > 1 ? ' nouveaux points' : ' nouveau point') + ', ' + m.slice(0, 3).join(', ') + (m.length > 3 ? '…' : '');
  const a = DriveApp.getFileById(props_().getProperty('SHEET')).getOwner().getEmail(), h = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  MailApp.sendEmail({ to: a, name: 'IMACAB SST PRO', subject: titre, body: S.map(s => s.t + '\n' + s.l.map(x => '- ' + x).join('\n')).join('\n\n'),
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#0b1c3d;max-width:600px">' + S.map(s => '<h3 style="margin:18px 0 6px;font-size:16px">' + h(s.t) + '</h3><ul style="margin:0;padding-left:20px;line-height:1.5">' + s.l.map(x => '<li>' + h(x) + '</li>').join('') + '</ul>').join('') + '</div>' });
  return a;
}
