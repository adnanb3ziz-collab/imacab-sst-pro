/* IMACAB SST PRO — aperçu de tous les documents avant de les télécharger, de les partager ou de les imprimer :
   Word, Excel, PowerPoint, dossier ZIP, sauvegarde, rapports et affiches. Tout se lit sur le téléphone, rien n'est envoyé. */
'use strict';
const SUR_TEL = () => /Mobi|Android/i.test(navigator.userAgent);
const partageable = f => !!(SUR_TEL() && navigator.canShare && navigator.canShare({ files: [f] }));
const netNom = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.\-]+/g, '_');
/* Un document est prêt : le voir, le télécharger ou le partager. */
async function sortir(blob, nom, o = {}) {
  blob = bonType(blob, nom); const f = new File([blob], nom, { type: blob.type });
  const c = await choisir(nom, [{ l: 'Aperçu', v: 3, c: 'or', i: 'search' }, { l: 'Télécharger', v: 1, i: 'dl' }, ...(partageable(f) ? [{ l: 'Partager', v: 2, i: 'share' }] : [])]);
  if (c === 3) return apercu(blob, nom, o); if (c === 2) return void navigator.share({ files: [f] }).catch(() => { }); if (c === 1) { telecharger(blob, nom); dire('Téléchargement lancé.'); }
}
/* o.html : page déjà prête (rien à lire dans un fichier) ; o.fichier : le fabrique seulement si on le demande. */
async function apercu(blob, nom, o = {}) {
  const ext = (o.html ? 'html' : nom.split('.').pop().toLowerCase()), lire = LECTEURS[ext], donne = async () => bonType(blob || await o.fichier(), nom), aFichier = !!(blob || o.fichier), impr = ext === 'docx' || ext === 'html';
  const part = aFichier && SUR_TEL() && navigator.canShare && navigator.canShare({ files: [new File(['x'], nom, { type: TYPE_F[nom.split('.').pop()] || 'text/plain' })] });
  const fe = Feuille.ouvrir({ titre: 'Aperçu', sous: o.titre || nom.replace(/\.\w+$/, '').replace(/_/g, ' '), classe: 'apercu ap-' + ext, corps: H`<div class="papier"><p class="muet c">Ouverture…</p></div>`, pied: H`<div class="ap-p">${impr ? H`<button class="b or" data-ap="p">${ic('pdf')} PDF</button>` : ''}${aFichier ? H`<button class="b ${impr ? 'fin' : 'or'}" data-ap="t">${ic('dl')} Télécharger</button>` : ''}${part ? H`<button class="b fin" data-ap="s">${ic('share')} Partager</button>` : ''}</div>` }), z = $('.papier', fe.el);
  if (z.dataset.pret) return; z.dataset.pret = 1;
  if (!lire) { z.innerHTML = String(vide('historique', 'Pas d’aperçu pour ce fichier', 'Téléchargez-le pour l’ouvrir.')); }
  else try { await lire(z, blob, o, nom); } catch (e) { console.error(e); z.innerHTML = String(vide('historique', 'Aperçu impossible', navigator.onLine ? 'Téléchargez le fichier pour l’ouvrir.' : 'Ouvrez une fois un aperçu en ligne pour l’utiliser hors réseau.')); }
  $$('#toasts .toast.info').forEach(x => x.remove());
  $('.ap-p', fe.el).addEventListener('click', async e => {
    const b = e.target.closest('[data-ap]'); if (!b) return; const a = b.dataset.ap;
    if (a === 't') { telecharger(await donne(), nom); dire('Téléchargement lancé.'); }
    if (a === 's') { const d = await donne(); navigator.share({ files: [new File([d], nom, { type: d.type })] }).catch(() => { }); }
    if (a === 'p') { if (o.html) $('#impr').innerHTML = String(o.html()); else $('#impr').replaceChildren(...[...z.childNodes].map(n => n.cloneNode(true))); await Promise.all($$('#impr img').map(i => i.decode().catch(() => { }))); document.title = nom.replace(/\.\w+$/, ''); window.print(); document.title = 'IMACAB SST PRO'; }
  });
}
const ajuster = (z, p) => { if (p) z.style.zoom = Math.min(1, (z.clientWidth - 8) / p.offsetWidth); };
const LECTEURS = {
  async html(z, b, o) { z.innerHTML = String(o.a4 ? H`<div class="ap-a4 ${o.a4}">${brut(String(o.html()).replace(/<style media="print">[^]*?<\/style>/, ''))}</div>` : o.html()); await Promise.all($$('img', z).map(i => i.decode().catch(() => { }))); ajuster(z, $('.ap-a4', z) || $('.fo .p', z)); },
  async docx(z, blob) {
    await charger('js/jszip.min.js'); await charger('js/docx-preview.min.js'); if (document.fonts) await Promise.all(['Times New Roman', 'Arial'].flatMap(p => ['', 'bold ', 'italic ', 'italic bold '].map(t => document.fonts.load(`${t}12px "${p}"`)))).catch(() => { });
    z.innerHTML = ''; await docx.renderAsync(blob, z, null, { inWrapper: false, useBase64URL: true }); const lg = 'data:image/png;base64,' + (OFFICIAL_MEDIA_B64.logo || ''); $$('img', z).forEach(i => { const ko = () => { if (!i.dataset.r) { i.dataset.r = 1; i.src = lg; i.style.objectFit = 'contain'; } }; i.onerror = ko; if (i.complete && !i.naturalWidth) ko(); });
    $$('table', z).forEach(t => { if (t.style.float) t.style.float = 'none'; }); $$('td p', z).forEach(p => { if (/^(Version|Date de m[àa]j|Page) :/.test(p.textContent.trim())) p.style.textAlign = 'left'; }); ajuster(z, $('section', z));
  },
  /* Excel : les feuilles du fichier lui-même, avec leurs titres, couleurs, dates et pourcentages. */
  async xlsx(z, blob) {
    await charger('js/jszip.min.js'); const Z = await JSZip.loadAsync(blob), X = async p => new DOMParser().parseFromString(await Z.file(p).async('string'), 'application/xml'), T = (d, n) => [...d.getElementsByTagNameNS('*', n)], A = (e, n) => e ? e.getAttribute(n) : null;
    const wb = await X('xl/workbook.xml'), rel = {}; T(await X('xl/_rels/workbook.xml.rels'), 'Relationship').forEach(r => rel[A(r, 'Id')] = A(r, 'Target')); const st = await X('xl/styles.xml'), F_ = T(T(st, 'fonts')[0], 'font'), L_ = T(T(st, 'fills')[0], 'fill'), coul = e => { const c = e && T(e, 'color')[0] || e && T(e, 'fgColor')[0], v = A(c, 'rgb'); return v ? '#' + v.slice(-6) : ''; };
    const xf = T(T(st, 'cellXfs')[0], 'xf').map(x => { const f = F_[+A(x, 'fontId')], n = +A(x, 'numFmtId') || 0, al = T(x, 'alignment')[0]; return { n, s: `${coul(f) ? `color:${coul(f)};` : ''}${f && T(f, 'b')[0] ? 'font-weight:700;' : ''}${f && T(f, 'sz')[0] ? `font-size:${A(T(f, 'sz')[0], 'val')}pt;` : ''}${coul(L_[+A(x, 'fillId')]) ? `background:${coul(L_[+A(x, 'fillId')])};` : ''}${A(al, 'horizontal') ? `text-align:${A(al, 'horizontal')};` : ''}`, w: A(al, 'wrapText') === '1' }; });
    const ix = r => { let k = 0; for (const c of r.replace(/\d/g, '')) k = k * 26 + c.charCodeAt(0) - 64; return k - 1; }, val = (c, x) => { if (A(c, 't') === 'inlineStr') return T(c, 't').map(t => t.textContent).join(''); const v = T(c, 'v')[0]; if (!v) return ''; const q = +v.textContent; if (!x) return v.textContent; if (x.n === 164 || x.n === 14) return frDate(new Date(Date.UTC(1899, 11, 30) + q * 864e5).toISOString().slice(0, 10)); if (x.n === 9 || x.n === 10) return (Math.round(q * 1e4) / 100).toLocaleString('fr-FR') + ' %'; return q.toLocaleString('fr-FR', { maximumFractionDigits: 2 }); };
    const fs = T(wb, 'sheet').map(s => ({ n: A(s, 'name'), p: 'xl/' + rel[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || A(s, 'r:id')] })), MAX = 200;
    const voir = async (i, tout) => {
      const d = await X(fs[i].p), W = []; T(d, 'col').forEach(c => { for (let k = +A(c, 'min'); k <= +A(c, 'max'); k++) W[k - 1] = +A(c, 'width'); }); const L = T(d, 'row'), nb = Math.max(1, W.length, ...L.map(r => T(r, 'c').length)), vu = tout ? L : L.slice(0, MAX);
      const lig = r => { const c = []; T(r, 'c').forEach(e => c[ix(A(e, 'r'))] = e); const pl = c.filter(Boolean); if (pl.length === 1 && c[0] && nb > 1) { const x = xf[+A(c[0], 's')]; return `<tr><th class="n">${A(r, 'r')}</th><td class="t" colspan="${nb}" style="${x ? x.s : ''}">${esc(val(c[0], x))}</td></tr>`; } return `<tr><th class="n">${A(r, 'r')}</th>${Array.from({ length: nb }, (_, k) => { const e = c[k], x = e && xf[+A(e, 's')]; return `<td style="${x ? x.s : ''}">${e ? esc(val(e, x)) : ''}</td>`; }).join('')}</tr>`; };
      z.innerHTML = String(H`<div class="ap-on" role="tablist">${fs.map((f, k) => H`<button role="tab" data-f="${k}" aria-selected="${k === i}" class="${k === i ? 'on' : ''}">${f.n}</button>`)}</div><div class="ap-x"><table style="width:${W.reduce((s, v) => s + (v || 10) * 7, 34)}px"><colgroup><col style="width:34px">${Array.from({ length: nb }, (_, k) => H`<col style="width:${(W[k] || 10) * 7}px">`)}</colgroup><tbody>${brut(vu.map(lig).join(''))}</tbody></table></div>${L.length > vu.length ? H`<button class="b fin plein" data-tout="1">Afficher les ${L.length} lignes</button>` : ''}`);
      const on = $('.ap-on .on', z); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      z.onclick = e => { const b = e.target.closest('[data-f]'); if (b) voir(+b.dataset.f); else if (e.target.closest('[data-tout]')) voir(i, 1); };
    }; await voir(0);
  },
  /* PowerPoint : les diapositives redessinées à partir de ce qui a été écrit dans le fichier. */
  async pptx(z, b, o) { if (!o.diapos) throw Error('diapos'); z.innerHTML = o.diapos.map((d, i) => diapo(d, i)).join(''); await new Promise(requestAnimationFrame); $$('[data-serre]', z).forEach(e => { let k = 1; while (e.scrollHeight > e.clientHeight + 1 && k > .5) { k -= .05; e.style.setProperty('--k', k); } }); },
  /* Dossier ZIP : la liste des documents, chacun s'ouvre. */
  async zip(z, blob) {
    await charger('js/jszip.min.js'); const Z = await JSZip.loadAsync(blob), l = Object.values(Z.files).filter(f => !f.dir); const IC = { docx: 'word', jpg: 'image', png: 'image', xlsx: 'word' };
    z.innerHTML = String(H`<p class="muet">${l.length} fichier${l.length > 1 ? 's' : ''} dans ce dossier. Touchez un fichier pour le voir.</p><div class="ap-z">${l.map((f, i) => { const p = f.name.split('/'), n = p.pop(); return H`<button class="ligne carte" data-f="${i}">${ic(IC[n.split('.').pop()] || 'pdf')}<span><b>${n.replace(/\.\w+$/, '').replace(/_/g, ' ')}</b><small>${[...p, n.split('.').pop() === 'docx' ? 'Word' : 'Photo'].join(', ')}</small></span>${ic('next')}</button>`; })}</div>`);
    z.onclick = async e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = l[b.dataset.f]; apercu(await f.async('blob'), f.name.split('/').pop()); };
  },
  async jpg(z, blob) { const u = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(new Blob([blob], { type: 'image/jpeg' })); }); z.innerHTML = String(H`<img class="ap-i" src="${u}" alt="">`); },
  async json(z, blob) { const d = JSON.parse(await blob.text()), N = { ecarts: 'Écarts', enquetes: 'Fiches d’enquête', tournees: 'Check-lists', organes: 'Organes de sécurité', palans: 'Palans', rapports: 'Rapports de tournée', permis: 'Permis de travail', plansPrev: 'Plans de prévention', soinsInternes: 'Soins', rapportsFo04: 'Rapports d’accident' }, l = Object.keys(N).filter(k => Array.isArray(d[k])).map(k => [N[k], d[k].length, d[k].map(x => x.date || x.dateDebut || x.accDate || '').filter(Boolean).sort().pop()]);
    z.innerHTML = String(H`<p class="muet">Contenu de la sauvegarde, ${Math.max(1, Math.round(blob.size / 1024))} Ko.</p><table class="ap-j"><thead><tr><th>Registre</th><th>Fiches</th><th>Dernière date</th></tr></thead><tbody>${l.map(([t, n, q]) => H`<tr><td>${t}</td><td>${n}</td><td>${q ? frDate(q) : '—'}</td></tr>`)}</tbody></table>`); }
};
/* Garde une copie de tout ce qui est posé sur les diapositives pendant la création du PowerPoint. */
function suivrePptx(P) {
  const S = [], Ms = {}, dm = P.defineSlideMaster.bind(P), as = P.addSlide.bind(P); P.defineSlideMaster = m => { Ms[m.title] = structuredClone(m); return dm(m); };
  P.addSlide = o => { const d = as(o), r = { m: Ms[(o || {}).masterName], d, l: [] }; for (const k of ['addText', 'addShape', 'addTable', 'addChart', 'addImage']) { const f = d[k].bind(d); d[k] = (...a) => { r.l.push([k, structuredClone(a)]); return f(...a); }; } S.push(r); return d; }; return S;
}
function diapo({ m, d, l }, i) {
  const q = v => (v * 7.5).toFixed(3) + 'cqw', pt = v => `calc(${(v / 9.6).toFixed(3)}cqw*var(--k,1))`, zone = o => `left:${q(o.x)};top:${q(o.y)};width:${q(o.w)};height:${q(o.h || 0)};`, pol = o => `${o.fontSize ? `font-size:${pt(o.fontSize)};` : ''}${o.color ? `color:#${o.color};` : ''}${o.bold ? 'font-weight:700;' : ''}`, VA = { top: 'flex-start', middle: 'center', bottom: 'flex-end' };
  const texte = (t, o) => { const P = [[]]; (Array.isArray(t) ? t : [{ text: t }]).forEach(r => { P[P.length - 1].push(r); if ((r.options || {}).breakLine) P.push([]); }); return `<div class="d-t" ${o.fit ? 'data-serre' : ''} style="${zone(o)}${pol(o)}justify-content:${VA[o.valign] || 'center'};text-align:${o.align || 'left'}">${P.filter(p => p.length).map(p => { const a = p[0].options || {}; return `<p class="${a.bullet ? 'pu-d' : ''}" style="${a.paraSpaceAfter ? `margin-bottom:${pt(a.paraSpaceAfter)}` : ''}">${p.map(r => `<span style="${pol(r.options || {})}">${esc(r.text ?? '')}</span>`).join('')}</p>`; }).join('')}</div>`; };
  const F_ = {
    addText: ([t, o]) => texte(t, o), addShape: ([s, o]) => `<div style="${zone(o)}background:#${(o.fill || {}).color};border-radius:${s === 'roundRect' ? q(Math.min(o.w, o.h) * (o.rectRadius || .1)) : 0}"></div>`, addImage: ([o]) => `<img src="${o.data}" alt="" style="${zone(o)}">`,
    addTable: ([R, o]) => `<table style="${zone({ ...o, h: 0 })}height:auto;${pol(o)}"><colgroup>${o.colW.map(w => `<col style="width:${q(w)}">`).join('')}</colgroup>${R.map(r => `<tr>${r.map(c => { const a = (c && c.options) || {}; return `<td style="padding:${o.margin.map(q).join(' ')};${pol(a)}${a.fill ? `background:#${a.fill.color};` : ''}">${esc((c && typeof c === 'object' ? c.text : c) ?? '')}</td>`; }).join('')}</tr>`).join('')}</table>`,
    addChart: ([, S, o]) => { const n = S[0].labels, som = k => S.reduce((a, s) => a + s.values[k], 0), mx = o.valAxisMaxVal || Math.max(1, ...n.map((_, k) => som(k))), pc = /%/.test(o.dataLabelFormatCode || ''), hors = S.length === 1; return `<div class="d-g" style="${zone(o)}"><div class="d-b">${n.map((t, k) => `<div style="font-size:${pt(o.catAxisLabelFontSize)}"><span>${esc(t)}</span><i>${S.map((s, j) => s.values[k] ? `<u style="width:${s.values[k] / mx * (hors ? 88 : 100)}%;background:#${o.chartColors[j]};font-size:${pt(o.dataLabelFontSize)};color:#${o.dataLabelColor}">${hors ? '' : s.values[k]}</u>${hors ? `<em style="font-size:${pt(o.dataLabelFontSize)};color:#${o.dataLabelColor}">${pc ? s.values[k].toFixed(1).replace('.', ',') + ' %' : s.values[k]}</em>` : ''}` : '').join('')}</i></div>`).reverse().join('')}</div>${o.showLegend ? `<p style="font-size:${pt(o.legendFontSize)}">${S.map((s, j) => `<span><b style="background:#${o.chartColors[j]}"></b>${esc(s.name)}</span>`).join('')}</p>` : ''}</div>`; }
  };
  const fond = (d.background || {}).color || ((m || {}).background || {}).color || 'FFFFFF', bas = m ? m.objects.map(x => x.rect ? F_.addShape(['rect', x.rect]) : texte(x.text.text, x.text.options)).join('') + texte(String(i + 1), m.slideNumber) : '';
  return `<figure class="dia"><div class="dia-c" style="background:#${fond}">${bas}${l.map(([k, a]) => F_[k](a)).join('')}</div><figcaption>${i + 1}</figcaption></figure>`;
}
