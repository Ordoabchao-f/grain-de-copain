// Fiches de domaines et de vins : contenu de départ (perso/cave.js) + tout ce qui est ajouté ou modifié ensuite.
// Trois rangements possibles : compte Supabase (application en ligne), page privée Claude, ou ce navigateur (fichier PC).
window.Donnees = (() => {
'use strict';
const base = { domaines: {}, vins: {} }, sauve = { domaines: {}, vins: {} }, DOM = [], VIN = [], CARTE = [], TOUT = [], ecoute = new Set();
const txt = (x, n = 4000) => x == null ? '' : String(x).slice(0, n), an = x => { const n = parseInt(x, 10); return n >= 1900 && n <= 2150 ? n : null; }, ent = (x, m) => Math.max(0, Math.min(m, Math.round(+x) || 0));
const idOk = x => typeof x === 'string' && /^[\w-]{1,120}$/.test(x);
const net = {
  domaines: (o, id) => ({ id, n: txt(o.n, 200) || 'Sans nom', v: txt(o.v, 200), p: PAYS[o.p] ? o.p : 'FR', r: txt(o.r, 120) || 'Autre région', x: Array.isArray(o.x) && Math.abs(o.x[0]) <= 180 && Math.abs(o.x[1]) <= 85 ? [+o.x[0], +o.x[1]] : [2.4, 46.6], avis: txt(o.avis), k: ent(o.k, 5), s: Number.isInteger(o.s) ? o.s : null, maj: txt(o.maj, 40) }),
  vins: (o, id) => ({ id, d: txt(o.d, 120), n: txt(o.n, 300) || 'Sans nom', t: /^[rbsa]$/.test(o.t) ? o.t : '', m: txt(o.m, 60), q: ent(o.q, 9999), a: an(o.a), z: an(o.z), e: o.e ? 1 : 0, note: txt(o.note), verif: txt(o.verif, 400), k: ent(o.k, 5), c: !!o.c, px: o.px > 0 ? Math.round(o.px * 100) / 100 : null, j: txt(o.j, 10), ou: txt(o.ou, 60), ph: [0, 1, 2].map(i => idOk(o.ph?.[i]) ? o.ph[i] : ''), ds: (Array.isArray(o.ds) ? o.ds : []).slice(-60).map(x => ({ j: txt(x?.j, 10), ou: txt(x?.ou, 60), k: ent(x?.k, 5), c: !!x?.c, note: txt(x?.note) })), maj: txt(o.maj, 40) })
};

// ---------- contenu de départ. L'ordre de VINS fixe les identifiants : ne jamais le changer.
const maj1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const lire = s => { // « Coup de cœur, 20 € », « 4/5, fruit et acidité » deviennent note, coup de cœur et prix
  let k = 0, c = false, px = null, n = s || '', m;
  if ((m = n.match(/^(\d)\/5(,\s*|$)/))) { k = +m[1]; n = n.slice(m[0].length); }
  if ((m = n.match(/^Coup de cœur(,\s*|$)/i))) { c = true; n = n.slice(m[0].length); }
  if ((m = n.match(/(^|,\s*)(\d+) €$/))) { px = +m[2]; n = n.slice(0, m.index); }
  return { k, c, px, note: maj1(n) };
};
for (const { autres, ...d } of window.DOMAINES || []) {
  base.domaines[d.id] = d;
  (autres || []).forEach(([n, t, com, k], i) => { const m = n.match(/,?\s(\d{4})$/), l = lire(com); base.vins[`g-${d.id}-${i}`] = { ...l, k: parseInt(k, 10) || l.k, d: d.id, n: m ? n.slice(0, m.index) : n, m: m ? m[1] : '', t, q: 0 }; });
}
(window.VINS || []).forEach(([d, n, t, m, q, a, z, e, note, verif], i) => { base.vins['v' + i] = { ...lire(note), d, n, t, m: m === '?' ? '' : m, q, a, z, e, verif }; });

let copains = [], trouveDom = () => null;
const compose = () => {
  const tout = c => Object.keys({ ...base[c], ...sauve[c] }).map(id => [id, sauve[c][id] || base[c][id]]).filter(([, o]) => !o.supprime).map(([id, o]) => net[c](o, id));
  DOM.splice(0, DOM.length, ...tout('domaines'));
  const par = Object.fromEntries(DOM.map(d => [d.id, d]));
  VIN.splice(0, VIN.length, ...tout('vins').filter(v => par[v.d]).map(v => ({ ...v, i: v.id, d: par[v.d] })));
  // les fiches des copains, en lecture seule : un même domaine n'apparaît qu'une fois, avec la mienne d'abord
  const chef = {}, ref = {}, cle = d => d.p + '|' + d.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), autres = g => copains.filter(x => x.genre === g && !x.contenu.supprime);
  const td = DOM.map(d => { const e = { ...d, avec: [] }; chef[cle(d)] ??= e; ref[d.id] = e; return e; });
  for (const x of autres('domaines')) { const id = `c_${x.u}_${x.id}`, d = { ...net.domaines(x.contenu, id), u: x.u, par: x.nom, avec: [] }, k = cle(d); if (chef[k]) chef[k].avec.push(d); else { chef[k] = d; td.push(d); } ref[id] = chef[k]; }
  CARTE.splice(0, CARTE.length, ...td);
  TOUT.splice(0, TOUT.length, ...VIN.map(v => ({ ...v, d: ref[v.d.id] })), ...autres('vins').map(x => { const id = `c_${x.u}_${x.id}`, v = net.vins(x.contenu, id); return { ...v, i: id, q: 0, verif: '', u: x.u, par: x.nom, d: ref[`c_${x.u}_${v.d}`], ph: v.ph.map(p => p ? `c_${x.u}_${p}` : '') }; }).filter(v => v.d));
  trouveDom = id => ref[id];
};
const previens = () => { compose(); ecoute.forEach(f => f()); };
compose();

// ---------- rangement
const etat = { mode: 'attente', pret: false, photos: false };
let R = null, ok; const prete = new Promise(r => { ok = r; });
const delai = (p, s = 25) => { let t; return Promise.race([p, new Promise((_, non) => { t = setTimeout(() => non(Object.assign(new Error('delai'), { code: 'delai' })), s * 1000); })]).finally(() => clearTimeout(t)); };
const fini = mode => { etat.mode = mode; etat.pret = mode !== 'non'; ok(); previens(); };

const ouvre = async nom => {
  const B = await new Promise((oui, non) => { const q = indexedDB.open(nom, 2); q.onupgradeneeded = () => { for (const s of ['fiches', 'photos', 'file']) if (!q.result.objectStoreNames.contains(s)) q.result.createObjectStore(s); }; q.onsuccess = () => oui(q.result); q.onerror = () => non(q.error); });
  B.onversionchange = () => B.close();
  const fait = (s, m, f) => new Promise((oui, non) => { const t = B.transaction(s, m), q = f(t.objectStore(s)); t.oncomplete = () => oui(q.result); t.onabort = t.onerror = () => non(t.error || q.error); });
  const lis = async () => { const [k, v] = await Promise.all([fait('fiches', 'readonly', s => s.getAllKeys()), fait('fiches', 'readonly', s => s.getAll())]); k.forEach((c, i) => { if (c === 'copains/tout') { copains = v[i]; return; } const [col, id] = c.split('/'); if (sauve[col]) sauve[col][id] = v[i]; }); };
  await lis();
  // deux onglets ouverts : le second suit le premier
  const bc = window.BroadcastChannel ? new BroadcastChannel(nom) : null; if (bc) bc.onmessage = () => lis().then(previens);
  const vues = {};
  const L = {
    ecrit: async (c, id, o) => { navigator.storage?.persist?.(); await fait('fiches', 'readwrite', s => s.put(o, c + '/' + id)); bc?.postMessage(1); },
    photo: async b => { const id = 'p' + nid(); await fait('photos', 'readwrite', s => s.put(b, id)); return id; },
    lit: id => fait('photos', 'readonly', s => s.get(id)),
    url: async id => vues[id] ??= await (R || L).lit(id).then(b => b ? URL.createObjectURL(b) : ''),
    ote: async id => { await fait('photos', 'readwrite', s => s.delete(id)); if (vues[id]) URL.revokeObjectURL(vues[id]); delete vues[id]; }
  };
  return { B, L, fait, lis, bc };
};
const local = async () => { R = (await ouvre('nos-vignobles')).L; etat.photos = true; fini('local'); };

// ---------- compte en ligne : tout est d'abord écrit sur l'appareil, puis envoyé dès que possible
let C = null, tire = () => {}, sync = async () => {}, ferme = null;
const suivi = new Set(), signale = (s, n = etat.reste) => { if (etat.sync === s && etat.reste === n) return; etat.sync = s; etat.reste = n; suivi.forEach(f => f()); };
const BAC = 'etiquettes';
const compte = async uid => {
  const { B, L, fait, lis, bc } = await ouvre('nos-vignobles-' + uid), dedans = f => new Promise((oui, non) => { const t = B.transaction(['fiches', 'file'], 'readwrite'); f(t.objectStore('fiches'), t.objectStore('file')); t.oncomplete = oui; t.onabort = t.onerror = () => non(t.error); });
  const attente = async () => { const [k, v] = await Promise.all([fait('file', 'readonly', s => s.getAllKeys()), fait('file', 'readonly', s => s.getAll())]); return k.map((c, i) => [c, v[i]]); };
  // on ne retire une ligne de la file que si elle n'a pas changé pendant l'envoi
  const envoye = (k, v) => dedans((_, q) => { const g = q.get(k); g.onsuccess = () => { if (g.result === v) q.delete(k); }; });
  R = {
    ...L,
    ecrit: async (c, id, o) => { await dedans((f, q) => { f.put(o, c + '/' + id); q.put(o.maj, c + '/' + id); }); bc?.postMessage(1); tire(); },
    photo: async b => { const id = await L.photo(b); await fait('file', 'readwrite', s => s.put('+', 'photos/' + id)); return id; },
    lit: async id => { const b = await L.lit(id); if (b) return b; const [, de, ph] = /^c_([0-9a-f-]{36})_(.+)$/.exec(id) || [0, uid, id]; const { data, error } = await C.storage.from(BAC).download(`${de}/${ph}.jpg`); if (error) throw error; await fait('photos', 'readwrite', s => s.put(data, id)).catch(() => {}); return data; },
    ote: async id => { await L.ote(id); await fait('file', 'readwrite', s => s.put('-', 'photos/' + id)); tire(); }
  };
  // tout au démarrage, puis seulement ce qui a changé (avec une minute de recouvrement)
  let repere = null;
  const recoit = async () => {
    const recu = []; for (let i = 0; ; i += 1000) { const { data, error } = await delai(C.rpc('fiches_de_tous', { depuis: repere && new Date(Date.parse(repere) - 60000).toISOString() }).order('u').order('genre').order('id').range(i, i + 999), 40); if (error) throw error; recu.push(...data.filter(x => net[x.genre] && idOk(x.id) && x.contenu)); if (data.length < 1000) break; }
    const M = new Map((repere ? copains : []).map(x => [x.u + x.genre + x.id, x])); for (const x of recu) M.set(x.u + x.genre + x.id, x);
    const l = [...M.values()], change = JSON.stringify(l) !== JSON.stringify(copains); repere = l.reduce((a, x) => !a || Date.parse(x.vu) > Date.parse(a) ? x.vu : a, repere);
    if (change) { copains = l; await fait('fiches', 'readwrite', s => s.put(l, 'copains/tout')).catch(() => {}); previens(); }
  };
  const passe = async () => {
    const s = (await delai(C.auth.getSession(), 12)).data?.session, file = await attente();
    if (s?.user.id !== uid) return signale(navigator.onLine ? 'connexion' : 'hors', file.length);
    let rate = null; const sur = async p => { const { error } = await delai(p, 60); if (error) throw error; };
    for (const [k, v] of file.filter(x => x[0].startsWith('photos/'))) { const id = k.slice(7), ch = `${uid}/${id}.jpg`; try {
      if (v === '-') await sur(C.storage.from(BAC).remove([ch]));
      else { const b = await L.lit(id); if (b) await sur(C.storage.from(BAC).upload(ch, b, { contentType: 'image/jpeg' })).catch(e => { if (!/exist|duplicate/i.test(e.message + e.error)) throw e; }); }
      await envoye(k, v); } catch (e) { rate = e; } }
    const F = file.filter(x => !x[0].startsWith('photos/')), ligne = ([k]) => { const [genre, id] = k.split('/'), o = sauve[genre][id]; return { user_id: uid, genre, id, contenu: o, maj: o.maj }; }, pose = l => sur(C.from('fiches').upsert(l.map(ligne), { onConflict: 'user_id,genre,id' }));
    await lis();
    for (let i = 0; i < F.length; i += 100) { const l = F.slice(i, i + 100), vu = l.map(([k]) => { const [g, id] = k.split('/'); return [k, sauve[g][id].maj]; }); try { await pose(l); for (const x of vu) await envoye(...x); } catch (e) { if (!/^(22|23)/.test(e.code || '')) { rate = e; continue; } for (const [j, x] of l.entries()) try { await pose([x]); await envoye(...vu[j]); } catch (y) { rate = y; /* cette fiche reste en attente */ } } }
    // puis on reçoit ce que les autres appareils ont changé
    const reste = new Map(await attente()); let neuf = false;
    for (let i = 0; ; i += 1000) {
      const { data, error } = await delai(C.from('fiches').select('genre,id,contenu').eq('user_id', uid).order('genre').order('id').range(i, i + 999), 40); if (error) throw error;
      const M = data.filter(x => sauve[x.genre] && idOk(x.id) && x.contenu?.maj && !(sauve[x.genre][x.id]?.maj >= x.contenu.maj) && !reste.has(x.genre + '/' + x.id));
      if (M.length) { neuf = true; await dedans(f => M.forEach(x => f.put(x.contenu, x.genre + '/' + x.id))); M.forEach(x => { sauve[x.genre][x.id] = x.contenu; }); }
      if (data.length < 1000) break;
    }
    if (neuf) { bc?.postMessage(1); previens(); }
    await recoit().catch(e => console.warn('Fiches des copains', e));
    if (rate) throw rate; signale('ok', (await attente()).length); if ((await attente()).length) tire();
  };
  let tourne = null, encore = false, t = 0;
  sync = () => { if (tourne) { encore = true; return tourne; } tourne = (async () => { const nb = (await attente().catch(() => [])).length; if (!navigator.onLine) return signale('hors', nb); signale('envoi', nb); try { await passe(); } catch (e) { console.warn('Synchro', e); const n = (await attente().catch(() => [])).length; signale(!navigator.onLine || e?.code === 'delai' || /fetch|network/i.test(e?.message + e?.name) ? 'hors' : e?.status === 401 || e?.code === 'PGRST301' || e?.code === 'PGRST303' ? 'connexion' : 'erreur', n); } })().finally(() => { tourne = null; if (encore) { encore = false; tire(); } }); return tourne; };
  tire = () => { clearTimeout(t); t = setTimeout(sync, 400); };
  ferme = () => { bc?.close(); B.close(); };
  etat.photos = true; const premiere = !Object.keys(sauve.vins).length && !Object.keys(sauve.domaines).length;
  if (!premiere) fini('nuage'); await sync(); if (premiere) fini('nuage');
  addEventListener('online', tire); document.addEventListener('visibilitychange', () => { if (!document.hidden) tire(); }); setInterval(() => { if (!document.hidden && navigator.onLine) tire(); }, 120000);
  C.channel('mes-fiches').on('postgres_changes', { event: '*', schema: 'public', table: 'fiches', filter: 'user_id=eq.' + uid }, () => tire()).subscribe();
};
const nuage = async () => {
  C = window.supabase.createClient(window.NUAGE.url, window.NUAGE.cle, { auth: { storageKey: 'nv-session', detectSessionInUrl: false } });
  // la base a changé d'adresse : on repart d'une connexion neuve, sans toucher au rangement précédent
  const av = localStorage.getItem('nv-projet'); if (av !== window.NUAGE.url) { if (av || localStorage.getItem('nv-uid')) for (const k of ['nv-uid', 'nv-session']) localStorage.removeItem(k); localStorage.setItem('nv-projet', window.NUAGE.url); }
  const uid = localStorage.getItem('nv-uid'); if (uid) return compte(uid);
  etat.mode = 'visiteur'; ok(); previens();
};
const inscrit = async (email, password, code, prenom) => {
  const { data, error } = await delai(C.auth.signUp({ email, password, options: { data: { code, prenom } } }), 30); if (error) throw error;
  if (!data.session) throw Object.assign(new Error('session'), { clair: 'Le compte est créé, mais la connexion n’a pas suivi. Va sur la page Connexion.' });
  localStorage.setItem('nv-uid', data.user.id); navigator.storage?.persist?.(); await compte(data.user.id);
};
const connecte = async (email, password) => {
  const { data, error } = await delai(C.auth.signInWithPassword({ email, password }), 30); if (error) throw error;
  const uid = data.user.id, avant = localStorage.getItem('nv-uid'); if (avant && avant !== uid) { await C.auth.signOut({ scope: 'local' }); throw Object.assign(new Error('autre'), { clair: 'Un autre compte est ouvert sur cet appareil. Déconnecte-le d’abord.' }); }
  localStorage.setItem('nv-uid', uid); navigator.storage?.persist?.(); avant ? await sync() : await compte(uid);
};
const deconnecte = async () => { const uid = localStorage.getItem('nv-uid'); await C.auth.signOut({ scope: 'local' }).catch(() => {}); ferme?.(); localStorage.removeItem('nv-uid'); localStorage.removeItem('nv-session'); await new Promise(r => { const q = indexedDB.deleteDatabase('nos-vignobles-' + uid); q.onsuccess = q.onerror = q.onblocked = r; setTimeout(r, 3000); }); location.href = location.pathname; };
const enLigne = async () => {
  const db = await window.claude.use('db'); if (!db) return fini('non');
  const as = await delai(window.claude.use('assets'), 20).catch(() => null); etat.photos = !!as;
  R = {
    ecrit: (c, id, o) => db.collection(c).doc(id).set(o),
    photo: async b => (await as.upload(b, { type: 'image/jpeg' })).id,
    lit: async id => { const r = await fetch('/_blob/' + id); if (!r.ok) throw new Error('photo'); return r.blob(); },
    url: async id => '/_blob/' + id,
    ote: id => as.delete(id),
    place: async () => (await as.list()).usage
  };
  const vu = {};
  for (const c of ['domaines', 'vins']) db.collection(c).onSnapshot(s => {
    const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); });
    for (const k of enCours.keys()) if (k.startsWith(c + '/')) { const id = k.slice(c.length + 1); if (sauve[c][id]) o[id] = sauve[c][id]; }
    sauve[c] = o; if (!s.metadata.fromCache) vu[c] = 1;
    if (vu.domaines && vu.vins && !etat.pret) fini('ligne'); else previens();
  }, () => { etat.pret = false; etat.mode = 'non'; ok(); previens(); });
};
setTimeout(() => { if (etat.mode === 'attente') { etat.lent = true; ecoute.forEach(f => f()); } }, 10000);
(window.NUAGE?.url ? nuage() : window.claude?.use ? enLigne() : local()).catch(e => { console.warn('Fiches indisponibles', e); fini('non'); });

// une seule écriture à la fois par fiche ; si l'on appuie vite, seule la dernière valeur part
const enCours = new Map(), nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pousse = (c, id, o, avant0) => {
  const k = c + '/' + id, f = enCours.get(k);
  if (f) { f.suite = o; return f.p; }
  const e = { avant: avant0 }; enCours.set(k, e);
  e.p = (async () => { try { let x = o; while (x) { e.suite = null; await delai(R.ecrit(c, id, x)); x = e.suite; } } finally { enCours.delete(k); } })();
  return e.p;
};
const pur = (c, o) => { const { i, id, d, ...r } = o; return JSON.parse(JSON.stringify({ ...r, ...(c === 'vins' ? { d: d?.id || d } : {}), maj: new Date().toISOString() })); };
const ecrit = async (c, id, o, vite) => { // vite : on montre le résultat tout de suite, et on revient en arrière en cas d'échec
  if (!etat.pret) throw Object.assign(new Error('indisponible'), { code: 'indisponible' });
  const x = o.supprime ? { supprime: true, maj: new Date().toISOString() } : pur(c, o), avant = enCours.has(c + '/' + id) ? enCours.get(c + '/' + id).avant : sauve[c][id];
  const der = sauve[c][id]?.maj; if (der >= x.maj) x.maj = new Date(Date.parse(der) + 1).toISOString(); // horloges décalées entre appareils
  if (vite) { sauve[c][id] = x; previens(); }
  try { await pousse(c, id, x, avant); } catch (e) { if (vite) { avant ? sauve[c][id] = avant : delete sauve[c][id]; previens(); } throw e; }
  if (!vite) { sauve[c][id] = x; previens(); }
};
const message = e => ({ delai: 'Pas de réponse. Vérifie ta connexion, puis réessaie : ta saisie est toujours là.', indisponible: 'L’enregistrement n’est pas disponible ici.', quota_exceeded: 'La place disponible est pleine. Supprime des fiches ou des photos.', quota_or_state: 'La place pour les photos est pleine. Supprime quelques photos.', too_large: 'Cette photo est trop lourde.', image: 'Cette image ne peut pas être lue. Essaie une photo JPEG ou PNG.' }[e?.code] || (e?.name === 'QuotaExceededError' ? 'Il n’y a plus de place sur cet appareil.' : 'L’enregistrement a échoué. Réessaie : ta saisie est toujours là.'));

// ---------- photos : réduites à 1400 px, sans les données cachées (lieu, appareil)
const reduit = async f => {
  try {
    const im = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => new Promise((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = non; i.src = URL.createObjectURL(f); }));
    const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); if (!b) throw 0; return b;
  } catch { throw Object.assign(new Error('image'), { code: 'image' }); }
};
const montre = (racine = document) => racine.querySelectorAll('img[data-ph]').forEach(async m => { const id = m.dataset.ph; m.removeAttribute('data-ph'); const rate = () => { m.replaceWith(Object.assign(document.createElement('span'), { className: 'pasimg', textContent: navigator.onLine ? 'Photo introuvable' : 'Photo visible avec du réseau' })); }; try { await prete; const u = R && idOk(id) ? await R.url(id) : ''; if (!u) return rate(); m.onerror = rate; m.src = u; } catch { rate(); } });

// ---------- copie de sauvegarde
const enTexte = b => new Promise((oui, non) => { const r = new FileReader(); r.onload = () => oui(r.result); r.onerror = non; r.readAsDataURL(b); });
const VIEUX = '2026-01-01T00:00:00.000Z'; // fiche de départ jamais modifiée
const exporte = async () => {
  const o = { app: 'nos-vignobles', version: 1, date: new Date().toISOString(), domaines: {}, vins: {}, photos: {} }; let manque = 0;
  for (const c of ['domaines', 'vins']) { Object.assign(o[c], base[c], sauve[c]); for (const id in o[c]) if (!o[c][id].maj) o[c][id] = { ...o[c][id], maj: VIEUX }; }
  for (const v of VIN) for (const id of v.ph) if (id) try { const b = await R.lit(id); if (!b) throw 0; o.photos[id] = await enTexte(b); } catch { manque++; }
  return { blob: new Blob([JSON.stringify(o)], { type: 'application/json' }), manque, photos: Object.keys(o.photos).length };
};
const importe = async f => {
  let o; try { o = JSON.parse(await f.text()); } catch { /* traité juste après */ }
  if (o?.app !== 'nos-vignobles' || !o.domaines || !o.vins) throw Object.assign(new Error('copie'), { clair: 'Ce fichier n’est pas une copie de sauvegarde de cette application.' });
  const n = { neuf: 0, maj: 0, garde: 0, photos: 0 }, ici = new Set(VIN.flatMap(v => v.ph).filter(Boolean)), nouv = {};
  for (const c of ['domaines', 'vins']) for (const [id, x] of Object.entries(o[c])) {
    if (!idOk(id) || !x || typeof x !== 'object') continue; if ((!x.maj || x.maj === VIEUX) && base[c][id]) continue; // jamais modifiée : déjà dans l'application
    if (!x.maj) x.maj = VIEUX;
    const a = sauve[c][id]; if (a && a.maj >= x.maj) { n.garde++; continue; }
    const y = x.supprime ? { supprime: true, maj: txt(x.maj, 40) } : (({ id: _, ...r }) => r)(net[c](x, id));
    if (y.ph) for (let i = 0; i < 3; i++) { const p = y.ph[i]; if (!p || ici.has(p)) continue; if (!nouv[p]) { const [, b64] = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(o.photos?.[p] || '') || []; if (b64) { nouv[p] = await delai(R.photo(new Blob([Uint8Array.from(atob(b64), z => z.charCodeAt(0))], { type: 'image/jpeg' })), 60); n.photos++; } } y.ph[i] = nouv[p] || ''; }
    await delai(R.ecrit(c, id, y)); sauve[c][id] = y; a || base[c][id] ? n.maj++ : n.neuf++;
  }
  previens(); return n;
};
return { DOM, VIN, CARTE, TOUT, domaine: id => trouveDom(id), etat, prete, ecrit, message, reduit, montre, exporte, importe, nid, photo: b => delai(R.photo(b), 60), ote: id => R.ote(id).catch(() => {}), place: () => R?.place?.(), sur: f => ecoute.add(f), suit: f => suivi.add(f), connecte, inscrit, deconnecte, relance: () => sync(), qui: async () => { const u = (await C?.auth.getSession())?.data?.session?.user; return { mail: u?.email || '', prenom: u?.user_metadata?.prenom || '' }; }, renomme: async prenom => { const { error } = await delai(C.auth.updateUser({ data: { prenom } }), 25); if (error) throw error; }, modifiees: () => Object.values(sauve).reduce((a, o) => a + Object.keys(o).length, 0) };
})();
