/* ───────────── Bilans : fichier privé dans Drive, ou un onglet par période dans ce Sheet ───────────── */
// Appelé par api_ dans Code.gs, seulement pour l'Admin.
function bilanApi_(q) {
  if (q.a === 'tableaux') { ecrireTableaux(); return { ok: true, u: lienSheet_() }; }
  if (q.a === 'bilanFichier') return bilanFichier_(q);
  if (q.a === 'bilanFeuille') return bilanFeuille_(q);
  return null;
}
function lienSheet_(g) { return 'https://docs.google.com/spreadsheets/d/' + props_().getProperty('SHEET') + '/edit' + (g == null ? '' : '#gid=' + g); }
function bilanFichier_(q) {
  const n = String(q.n || ''), m = /^Bilan_SST_[\w\-]{1,120}\.(pptx|xlsx)$/.exec(n), d = String(q.d || '');
  if (!m || !d || d.length > 40000000 || !/^UEsD/.test(d)) return { ok: false, e: 'FICHIER' };
  const t = { pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }[m[1]], r = DriveApp.getFolderById(props_().getProperty('DOSSIER')), it = r.getFoldersByName('Bilans'), dos = it.hasNext() ? it.next() : r.createFolder('Bilans');
  return { ok: true, u: 'https://drive.google.com/file/d/' + dos.createFile(Utilities.newBlob(Utilities.base64Decode(d), t, n)).getId() + '/view' };
}
function bilanFeuille_(q) {
  const n = String(q.n || '').replace(/[\[\]*?:\/\\]/g, ' ').slice(0, 60), B = (q.b || []).slice(0, 12); if (!/^Bilan ./.test(n) || TABLEAUX[n] || !B.length) return { ok: false, e: 'BILAN' };
  const v = LockService.getScriptLock(); v.waitLock(30000);
  try {
    const ss = SpreadsheetApp.openById(props_().getProperty('SHEET')), sh = ss.getSheetByName(n) || ss.insertSheet(n, ss.getNumSheets()), F = { d: 'dd/mm/yyyy', p: '0.0%', n: '0', t: '@' }; sh.clear(); sh.setHiddenGridlines(true);
    const tot = 3 + B.reduce((s, b) => s + b.l.length + 4, 0), lar = Math.max.apply(null, B.map(b => b.h.length)); if (sh.getMaxRows() < tot) sh.insertRowsAfter(sh.getMaxRows(), tot - sh.getMaxRows()); if (sh.getMaxColumns() < lar) sh.insertColumnsAfter(sh.getMaxColumns(), lar - sh.getMaxColumns());
    sh.getRange(1, 1, tot, lar).setFontFamily('Arial').setFontSize(10).setFontColor('#0B2145').setVerticalAlignment('middle');
    sh.getRange(1, 1).setValue(cel_(String(q.t || n))).setFontSize(18).setFontWeight('bold'); sh.getRange(2, 1).setValue(cel_(String(q.c || ''))).setFontColor('#5B6780');
    let r = 4;
    B.forEach(b => {
      const k = b.h.length; sh.getRange(r, 1).setValue(cel_(b.t)).setFontSize(13).setFontWeight('bold'); r++;
      sh.getRange(r, 1, 1, k).setValues([b.h.map(cel_)]).setBackground('#0B2145').setFontColor('#FFFFFF').setFontWeight('bold').setWrap(true); r++;
      if (!b.l.length) { sh.getRange(r, 1).setValue(cel_(b.v || 'Aucune donnée.')).setFontColor('#5B6780'); r += 2; return; }
      const z = sh.getRange(r, 1, b.l.length, k); z.setNumberFormats(b.l.map(l => b.y.map(y => F[y === 'x' ? l[2] || 'n' : y] || '@')));
      z.setValues(b.l.map(l => b.y.map((y, i) => y === 'd' ? dt_(l[i]) : typeof l[i] === 'number' ? l[i] : cel_(l[i])))).setWrap(true).setBorder(null, null, true, null, null, true, '#D8DFEA', SpreadsheetApp.BorderStyle.SOLID);
      b.y.forEach((y, i) => { if (y !== 't') sh.getRange(r, i + 1, b.l.length, 1).setHorizontalAlignment('center'); }); r += b.l.length + 1;
    });
    sh.setColumnWidth(1, 260); for (let i = 2; i <= lar; i++) sh.setColumnWidth(i, 170);
    return { ok: true, n: n, u: lienSheet_(sh.getSheetId()) };
  } finally { v.releaseLock(); }
}

// Essai : crée un onglet et un fichier d'essai, vérifie, puis les retire.
function essaiBilan() {
  const a = bilanFeuille_({ n: 'Bilan essai', t: 'Bilan SST, essai', c: 'Créé le 01/01/2027', b: [{ t: 'Chiffres', h: ['Indicateur', 'Valeur'], y: ['t', 'x'], l: [['Écarts', 3], ['Taux', 0.21, 'p']] }, { t: 'Écarts', h: ['Machine', 'Bon', 'Détecté le', 'Jours'], y: ['t', 't', 'd', 'n'], l: [['DRUM 1', '0110012', '2026-12-04', 26]] }, { t: 'Vide', h: ['A'], y: ['t'], l: [], v: 'Rien.' }] });
  const ss = SpreadsheetApp.openById(props_().getProperty('SHEET')), sh = ss.getSheetByName('Bilan essai'); console.log(JSON.stringify(a), JSON.stringify(sh.getRange(1, 1, 13, 4).getDisplayValues())); ss.deleteSheet(sh);
  const b = bilanFichier_({ n: 'Bilan_SST_essai.xlsx', d: 'UEsDBAoAAAA=' }); console.log(JSON.stringify(b)); DriveApp.getFileById(/d\/([\w-]+)/.exec(b.u)[1]).setTrashed(true);
}
