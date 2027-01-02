/* IMACAB SST PRO — noyau : coffre chiffré, synchronisation, outils. */
'use strict';
/* chef.html est une page à part : autre stockage, lecture seule, aucun accès à l’application. */
const CHEF = document.documentElement.dataset.page === 'chef', STOCK = CHEF ? 'chef' : 'pro';
const COLS = ['ecarts', 'enquetes', 'tournees', 'organes', 'palans', 'rapports', 'rapportsFo04', 'soinsInternes', 'permis', 'plansPrev', 'config'];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const jour = (d = new Date()) => { const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
const heure = () => new Date().toTimeString().slice(0, 5);
const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => o === undefined ? o : JSON.parse(JSON.stringify(o));

/* Gabarits HTML : tout est échappé par défaut */
class Brut { constructor(s) { this.s = s; } toString() { return this.s; } }
const brut = s => new Brut(String(s));
const esc = s => String(s).replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const fmtH = v => v == null || v === false || v === true ? '' : v instanceof Brut ? v.s : Array.isArray(v) ? v.map(fmtH).join('') : esc(v);
const H = (s, ...v) => new Brut(s.reduce((a, x, i) => a + x + (i < v.length ? fmtH(v[i]) : ''), ''));
const ic = (n, c = '') => brut(`<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`);
/* Traçage au sol : la peinture ne se fait pas le jour même. Mineur et 5S, mais planifié, même sans bon. */
const estTracage = e => e.critCat === 'Traçage / 5S' && /tra[çc]age|marquage (au|du|de) sol|peinture (au|du|de) sol/i.test([e.organe, e.emplacement, e.desc, e.risque, e.cause, e.action].join(' ').replaceAll('Traçage / 5S', ''));
/* Objets réels en 3D : une image au repos, et une planche de 24 images chargée au toucher. Les autres icônes gardent leur dessin. */
const OBJETS = { classeur: 'excel', tournee: 'bon', ecart: 'ecart', fo02: 'enquete', fo21: 'rapport', permis: 'permis', plans: 'prevention', soins: 'soins', kpi: 'pilotage', organes: 'organes', palans: 'palans', preuves: 'avant', machines: 'machine', fo04: 'accident', academie: 'guide', qr: 'qr', excel: 'bilan', bilan: 'bilan', historique: 'dossier', chef: 'vuechef', reglages: 'regl', cadenas: 'cle', ameliorations: 'ampoule', scanner: 'scanner', lire: 'lire', criteres: 'criteres', journal: 'journal', equipe: 'equipeN', salut: 'casque', casque: 'secouriste', extincteur: 'abc', eclair: 'electrique', cloture: 'iso', bouclier: 'protege', appel: 'alerte2', os: 'radio', doigt: 'glaciere', ventre: 'poche' };
const MARGES = {excel: 11, bon: 11, ecart: 11, enquete: 11, rapport: 11, permis: 11, prevention: 11, soins: 11, pilotage: 11, organes: 11, palans: 11, avant: 11, machine: 11, accident: 11, guide: 30.2, qr: 11.2, bilan: 11, dossier: 11, vuechef: 11, regl: 11, cle: 15, ampoule: 11, scanner: 11, lire: 11, criteres: 11, journal: 11, equipeN: 11, casque: 23.1, hauteur: 11, feu: 17.9, harnais: 11, consignation: 11, chimique: 11, nettoyage: 11, abc: 11, co2: 11, classed: 11, chariot: 11, ria: 11, pia: 11, coeur: 11, electrique: 11, loi: 11, iso: 11, quiz: 11, formation: 11, protege: 11, alerte2: 11, secouriste: 20.4, pansement: 11, radio: 11, glaciere: 11, poche: 11, azote: 11, corbeille: 23.7, sgh01: 11, sgh02: 11, sgh03: 11, sgh04: 11, sgh05: 11, sgh06: 11, sgh07: 11, sgh08: 11, sgh09: 11};
const ICO = new URL('assets/ico/', document.baseURI).href;
const i3 = (n, c = '') => { const o = OBJETS[n] || (n in MARGES ? n : 'bon'); return brut(`<ico-3d class="i3 r3 ${c}" data-o="${o}" style="--o:url(${ICO}${o}.webp);--g:-${MARGES[o]}%" aria-hidden="true"></ico-3d>`); };
const frDate = d => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : '—'; };

/* ── Coffre local : AES-256-GCM, clé dérivée du code (PBKDF2) ── */
const Coffre = (() => {
  let cle = null, bd = null;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => { let s = ''; u = new Uint8Array(u); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const ouvrir = () => bd ? Promise.resolve(bd) : new Promise((ok, ko) => { const r = indexedDB.open('imacab_sst_' + STOCK, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(bd = r.result); r.onerror = () => ko(r.error); });
  const tx = async (m, f) => { const d = await ouvrir(); return new Promise((ok, ko) => { const t = d.transaction('kv', m), q = f(t.objectStore('kv')); t.oncomplete = () => ok(q && q.result); t.onerror = () => ko(t.error); }); };
  const lire = k => tx('readonly', s => s.get(k)), ecrire = (k, v) => tx('readwrite', s => s.put(v, k)), effacer = k => tx('readwrite', s => s.delete(k));
  const meta = () => { try { return JSON.parse(localStorage.getItem(STOCK + '_meta') || 'null'); } catch { return null; } };
  const deriver = async (code, sel, iter) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: ub64(sel), iterations: iter }, await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return {
    meta,
    async creer(code, role) { const m = { sel: b64(crypto.getRandomValues(new Uint8Array(16))), iter: 310000, role }; cle = await deriver(code, m.sel, m.iter); localStorage.setItem(STOCK + '_meta', JSON.stringify(m)); },
    async deverrouiller(code) { const m = meta(); cle = await deriver(code, m.sel, m.iter); try { return await this.get('coffre'); } catch { cle = null; return null; } },
    async memoriser(h) { await ecrire('cle', { cle, exp: Date.now() + h * 3600000 }); },
    async reprendre() { const c = await lire('cle'); if (!c) return null; if (c.exp < Date.now()) { await effacer('cle'); return null; } cle = c.cle; try { return await this.get('coffre'); } catch { cle = null; return null; } },
    async oublierCle() { cle = null; await effacer('cle'); },
    async set(k, v) { if (!cle) return; const iv = crypto.getRandomValues(new Uint8Array(12)); await ecrire(k, { iv, ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, enc.encode(JSON.stringify(v))) }); },
    async get(k) { const x = await lire(k); if (!x || !cle) return null; return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: x.iv }, cle, x.ct))); },
    effacer, async vider() { cle = null; localStorage.removeItem(STOCK + '_meta'); await tx('readwrite', s => s.clear()); }, ouvert: () => !!cle
  };
})();

/* ── Serveur ── */
const Api = {
  url() { const u = (window.PRO_CONFIG || {}).api || localStorage.getItem('pro_api') || ''; return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : ''; },
  async appel(q, ms = 60000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(this.url(), { method: 'POST', redirect: 'follow', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(q), signal: c.signal }); return await r.json(); }
    catch { return { ok: false, e: 'RESEAU' }; } finally { clearTimeout(t); }
  }
};

/* ── Données ── */
const Base = (() => {
  const vide = () => { const c = {}; COLS.forEach(k => c[k] = {}); return { jeton: '', role: 'admin', rev: 0, cols: c, file: {}, brouillons: {} }; };
  let E = vide(), DB = {}, tSauve, tSync, enCours = false, etat = 'ok', demo = false; const ecoute = [];
  /* Un écran qui échoue ne doit jamais empêcher l'enregistrement ni l'envoi. */
  const prevenir = t => ecoute.forEach(f => { try { f(t); } catch (e) { console.error(e); } });
  const cleOp = (c, id) => c + '|' + id;
  const tri = (a, b) => String(b.date || b.dateDebut || b.accDate || '').localeCompare(String(a.date || a.dateDebut || a.accDate || '')) || String(b.id).localeCompare(String(a.id));
  function rebatir() {
    // « Bon en cours » et « Planifié » disent la même chose : un seul état, Planifié.
    Object.values(E.cols.ecarts || {}).forEach(e => { if (e.statut === 'Bon en cours') e.statut = 'Planifié'; });
    COLS.forEach(c => DB[c] = Object.values(E.cols[c] || {}).sort(tri));
    Moteur.bind(DB); Moteur.today(jour()); Moteur.liens(E.cols.config.corr_liens);
    const r = E.cols.config.reglages; if (r) Moteur.settings(r); Listes.appliquer(E.cols.config.listes);
  }
  const sauver = () => { if (demo) return; clearTimeout(tSauve); tSauve = setTimeout(() => Coffre.set('coffre', E).catch(() => dire('Mémoire du téléphone pleine : synchronisez puis libérez de l’espace.', 'ko')), 250); };
  const mettreEtat = s => { etat = s; prevenir('etat'); };
  const appliquer = (r, o) => { if (o.d) return null; r = r ? clone(r) : { id: o.id }; for (const k in o.p) if (o.p[k] === null) delete r[k]; else r[k] = clone(o.p[k]); return r; };
  function op(c, id, p, d, neuf) {
    const k = cleOp(c, id), x = E.file[k]; const o = x && !x.d ? x : { c, id, p: {} };
    if (d) { o.d = 1; o.p = {}; } else { delete o.d; Object.assign(o.p, p); if (neuf || (x && x.d)) o.rest = 1; }
    o.n = (o.n || 0) + 1; E.file[k] = o;
  }
  const api = {
    get DB() { return DB; }, get role() { return E.role; }, get etat() { return etat; }, get demo() { return demo; }, get jeton() { return E.jeton; },
    enAttente: () => Object.keys(E.file).length, surChange: f => ecoute.push(f),
    trouver: (c, id) => (E.cols[c] || {})[id] || null,
    charger(x) { E = Object.assign(vide(), x); COLS.forEach(k => E.cols[k] = E.cols[k] || {}); rebatir(); },
    demarrer(jeton, role) { E = vide(); E.jeton = jeton; E.role = role; rebatir(); },
    nouveauJeton(j) { E.jeton = j; sauver(); },
    /* Vue du chef ouverte depuis l'application : données prêtées par la page admin, rien n'est gardé ni envoyé. */
    modeApercu(cols) { demo = true; E = vide(); E.role = 'chef'; E.cols = Object.assign(E.cols, clone(cols)); rebatir(); prevenir('distant'); },
    modeDemo(cols) { demo = true; E = vide(); for (const c in cols) cols[c].forEach(r => E.cols[c][r.id] = r); rebatir(); },
    enregistrer(c, r, silence) {
      if (E.role !== 'admin') return null;
      const neuf = !E.cols[c][r.id], av = E.cols[c][r.id] || {}, p = {}; r = clone(r);
      // Règle de l'usine : sans numéro, on attend le bon. « Sans bon » = réparé directement, donc toujours réalisé.
      if (c === 'ecarts') { const b = String(r.bon || '').trim(), num = b && !/^(sans|trait|cl[oô]tur)/i.test(b); if (r.statut === 'Réalisé') { if (!num) { r.sansBon = true; r.bon = 'Clôturé sans bon'; } else if (r.sansBon) r.sansBon = false; } else { r.statut = num || estTracage(r) ? 'Planifié' : 'Attente Bon'; if (!num && b) r.bon = ''; if (r.sansBon) r.sansBon = false; } }
      for (const k in r) if (r[k] === undefined) delete r[k]; else if (k !== 'id' && JSON.stringify(r[k]) !== JSON.stringify(av[k])) p[k] = r[k];
      for (const k in av) if (k !== 'id' && !(k in r)) p[k] = null;
      if (!Object.keys(p).length && E.cols[c][r.id]) return r;
      E.cols[c][r.id] = r; op(c, r.id, p, 0, neuf); rebatir(); sauver(); if (!silence) prevenir('donnees'); api.planifier(); return r;
    },
    modifier(c, id, p) { const r = api.trouver(c, id); return r && api.enregistrer(c, Object.assign(clone(r), p)); },
    supprimer(c, id) { if (E.role !== 'admin') return; const r = E.cols[c][id]; delete E.cols[c][id]; op(c, id, {}, 1); rebatir(); sauver(); prevenir('donnees'); api.planifier(); return r; },
    brouillon(k, v) { if (v === undefined) return clone(E.brouillons[k]); if (v === null) delete E.brouillons[k]; else E.brouillons[k] = clone(v); sauver(); },
    planifier(ms = 1200) { if (demo) return; clearTimeout(tSync); mettreEtat(navigator.onLine ? 'attente' : 'hors'); tSync = setTimeout(() => api.sync(), ms); },
    async sync() {
      if (demo || !E.jeton || enCours) return; if (!navigator.onLine) return mettreEtat('hors');
      enCours = true; mettreEtat('envoi');
      try {
        if (E.role === 'admin') await Photos.envoyer(E);
        const envoi = Object.values(E.file).filter(o => !JSON.stringify(o.p).includes('"loc:')).slice(0, 200).map(clone);
        const r = await Api.appel({ a: 'sync', s: E.jeton, since: E.rev, ops: envoi.map(({ c, id, p, d, rest }) => ({ c, id, p, d, rest })) });
        if (!r.ok) { if (r.e === 'SESSION') { mettreEtat('session'); prevenir('session'); } else mettreEtat('hors'); return; }
        envoi.forEach(o => { const k = cleOp(o.c, o.id), x = E.file[k]; if (x && x.n === o.n) delete E.file[k]; });
        r.ch.forEach(([c, id, rec]) => { if (!E.cols[c]) return; const o = E.file[cleOp(c, id)]; if (o) rec = appliquer(rec, o); if (rec) E.cols[c][id] = rec; else delete E.cols[c][id]; });
        E.rev = r.rev; if (r.ch.length) rebatir(); sauver(); mettreEtat('ok'); if (r.ch.length) prevenir('distant');
      } finally { enCours = false; }
      if (Object.keys(E.file).length && etat === 'ok') api.planifier(4000);
    }
  };
  addEventListener('online', () => api.sync()); addEventListener('offline', () => mettreEtat('hors'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) api.sync(); });
  return api;
})();

/* ── Photos : réduites, chiffrées sur le téléphone, privées dans Drive ── */
const Photos = (() => {
  const mem = new Map();
  const remplacer = (o, a, b) => { if (Array.isArray(o)) return o.forEach((v, i) => v === a ? o[i] = b : remplacer(v, a, b)); if (o && typeof o === 'object') for (const k in o) if (o[k] === a) o[k] = b; else remplacer(o[k], a, b); };
  return {
    async ajouter(fichier, max = 1400) {
      const img = await createImageBitmap(fichier).catch(() => null); if (!img) throw Error('image');
      const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height); return this.stocker(cv.toDataURL('image/jpeg', .78));
    },
    async stocker(d) { const ref = 'loc:' + crypto.randomUUID(); mem.set(ref, d); if (!Base.demo) await Coffre.set('ph:' + ref, d); return ref; },
    async lire(ref) {
      if (!ref) return ''; if (/^data:image\//.test(ref)) return ref; if (mem.has(ref)) return mem.get(ref);
      let d = await Coffre.get('ph:' + ref).catch(() => null);
      if (!d && ref.startsWith('drv:') && navigator.onLine) { const r = await Api.appel({ a: 'photo', s: Base.jeton, id: ref }); if (r.ok) { d = r.d; Coffre.set('ph:' + ref, d).catch(() => { }); } }
      if (d && /^data:image\/(jpeg|png|webp);base64,/.test(d)) { mem.set(ref, d); return d; } return '';
    },
    async envoyer(E) {
      const refs = new Set(JSON.stringify(E.file).match(/loc:[0-9a-f-]{36}/g) || []);
      for (const ref of refs) {
        const d = mem.get(ref) || await Coffre.get('ph:' + ref); if (!d) { remplacer(E.file, ref, ''); remplacer(E.cols, ref, ''); continue; }
        const r = await Api.appel({ a: 'photoAjout', s: E.jeton, d }, 90000); if (!r.ok) return;
        mem.set(r.id, d); await Coffre.set('ph:' + r.id, d); remplacer(E.file, ref, r.id); remplacer(E.cols, ref, r.id); remplacer(E.brouillons, ref, r.id); await Coffre.set('coffre', E); Coffre.effacer('ph:' + ref);
      }
    },
    /* Copie d'une fiche avec les images en clair, pour les documents Word */
    async hydrater(o) { o = clone(o); const go = async x => { for (const k in x) { if (typeof x[k] === 'string' && /^(loc|drv):/.test(x[k])) x[k] = await this.lire(x[k]); else if (x[k] && typeof x[k] === 'object') await go(x[k]); } }; await go(o); return o; },
    brancher(r = document) { $$('img[data-ph]', r).forEach(async i => { const k = i.dataset.ph; i.removeAttribute('data-ph'); const d = await this.lire(k); if (d) i.src = d; else i.replaceWith(Object.assign(document.createElement('span'), { className: 'ph-abs', textContent: 'Photo hors ligne' })); }); }
  };
})();

/* ── Listes modifiables (critères, machines, palans) ── */
const Listes = (() => {
  const M = Moteur, D = clone({ z: M.ZONES_TOURNEE, o: M.ORGANES_ZONES, p: M.PALANS_CRITERIA, e: M.PALANS_EQUIP }); const met = (a, b) => a.splice(0, a.length, ...clone(b));
  return {
    defaut: D,
    appliquer(L) {
      L = L || {};
      M.ZONES_TOURNEE.forEach((z, i) => { met(z.criteria, (L.tournee || {})[z.id] || D.z[i].criteria); met(z.machines, (L.machinesTournee || {})[z.id] || D.z[i].machines); });
      M.ORGANES_ZONES.forEach((z, i) => { met(z.items, (L.organes || {})[z.id] || D.o[i].items); met(z.machines, (L.machinesOrganes || {})[z.id] || D.o[i].machines); z.na = Object.assign({}, D.o[i].na || {}, (L.naOrganes || {})[z.id] || {}); });
      met(M.PALANS_CRITERIA, L.palans || D.p); met(M.PALANS_EQUIP, L.palansEquip || D.e);
    }
  };
})();

/* ── Messages ── */
function dire(t, type = 'ok', act) {
  const d = document.createElement('div'); d.className = 'toast ' + type; d.setAttribute('role', 'status'); d.append(t);
  if (act) { const b = document.createElement('button'); b.textContent = act[0]; b.onclick = () => { act[1](); d.remove(); }; d.append(b); }
  $$('#toasts .toast:not(:has(button))').forEach(x => x.remove()); $('#toasts').append(d); setTimeout(() => d.remove(), act ? 7000 : 3400);
}
