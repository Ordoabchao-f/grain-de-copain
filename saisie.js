// Écrans d'ajout et de modification : vin goûté, bouteilles, domaine, dégustation, sauvegarde.
window.Saisie = ({ $, $$, D, esc, pl, ic, I, haut, h, lien, petit, TY, norm, pas, placer }) => {
const { DOM, VIN, etat } = D;
const ev = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ET = '<path d="M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.700L12 16.700 6.900 19.500 8 13.800 3.800 9.900l5.700-.7z"/>', CO = '<path d="M12 19.500S4.500 15 4.500 9.600A3.900 3.900 0 0 1 12 8a3.900 3.900 0 0 1 7.500 1.600C19.500 15 12 19.500 12 19.500z"/>';
const APP = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>', IMG = '<path d="M4 5h16v14H4z"/><path d="M4 16l5-5 4 4 3-3 4 4"/>', MOD = '<path d="M4 20l1-4L16 5l3 3L8 19z"/>';
const plein = s => s.replace('/>', ' fill="currentColor"/>');
const de = n => (/^[aeiouyhàâéèêëîïôûœ]/i.test(n) ? 'd’' : 'de ') + n;
const jour = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const quand = j => /^\d{4}-\d\d-\d\d$/.test(j) ? new Date(j + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const PH = ['Étiquette', 'Dos', 'Autre'], OU = ['Au domaine', 'Au restaurant', 'Entre amis', 'Chez moi'], AUTRE = 'Autre région';
const ordi = () => petit() ? 'ce téléphone' : 'cet ordinateur';

// ---------- petits messages et questions
const dit = t => { let b = $('#avis'); if (!b) { b = document.createElement('div'); b.id = 'avis'; b.setAttribute('role', 'status'); document.body.append(b); } b.textContent = t; b.classList.add('vu'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('vu'), 4500); };
const suite = t => etat.mode === 'nuage' && !navigator.onLine ? t + ', envoi dès que le réseau revient' : t;
const boite = (html, cls = '') => { const d = document.createElement('dialog'); d.className = cls; d.innerHTML = html; document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.showModal(); return d; };
const demande = (t, p, oui, non = 'Annuler') => new Promise(r => { const d = boite(`<h2>${esc(t)}</h2><p>${esc(p)}</p><div class="actions"><button type="button" class="puce" value="non">${non}</button><button type="button" class="puce fort" value="oui">${oui}</button></div>`); d.setAttribute('aria-label', t); let x = false; $$('button', d).forEach(b => b.onclick = () => { x = b.value === 'oui'; d.close(); }); d.addEventListener('close', () => r(x)); });
const agrandit = (v, i) => { const l = v.ph.map((id, j) => [id, j]).filter(x => x[0]); let k = Math.max(0, l.findIndex(x => x[1] === i)); const d = boite('', 'visio'), va = () => { d.innerHTML = `<img data-ph="${l[k][0]}" alt="${PH[l[k][1]]}, ${ev(v.n)}"><div class="actions"><b>${PH[l[k][1]]}</b>${l.length > 1 ? '<button type="button" class="puce" id="vs">Photo suivante</button>' : ''}<button type="button" class="puce fort" id="vf">Fermer</button></div>`; D.montre(d); $('#vf', d).onclick = () => d.close(); if ($('#vs', d)) $('#vs', d).onclick = () => { k = (k + 1) % l.length; va(); $('#vs', d).focus(); }; }; va(); };

// ---------- morceaux de formulaire
const etoiles = (k, z = 18) => k ? `<span class="et" role="img" aria-label="Note : ${k} sur 5">${[1, 2, 3, 4, 5].map(i => ic(i <= k ? plein(ET) : ET, z)).join('')}<b>${k}/5</b></span>` : '';
const coeur = c => c ? `<span class="coup">${ic(plein(CO), 18)}Coup de cœur</span>` : '';
const champ = (nom, lab, v, o = {}) => `<div class="c${o.large ? ' large' : ''}"><label for="f-${nom}">${lab}</label>${o.t === 'zone' ? `<textarea id="f-${nom}" name="${nom}" rows="3" placeholder="${ev(o.ph || '')}">${ev(v)}</textarea>` : `<input id="f-${nom}" name="${nom}" value="${ev(v)}" type="${o.t || 'text'}" autocomplete="off" ${o.num ? 'inputmode="decimal"' : ''} ${o.max ? `max="${o.max}"` : ''} placeholder="${ev(o.ph || '')}">`}${o.aide ? `<small id="a-${nom}">${o.aide}</small>` : ''}</div>`;
const liste = (nom, lab, v, opts) => `<div class="c"><label for="f-${nom}">${lab}</label><select id="f-${nom}" name="${nom}">${opts}</select></div>`;
const opt = (v, l, x) => `<option value="${ev(v)}" ${v === x ? 'selected' : ''}>${ev(l)}</option>`;
const choix = (nom, leg, l, v) => `<fieldset class="c large"><legend>${leg}</legend><div class="puces">${l.map(([k, n, d]) => `<label class="puce rad"><input type="radio" name="${nom}" value="${ev(k)}" ${k === v ? 'checked' : ''}>${d || ''}${n}</label>`).join('')}</div></fieldset>`;
const noter = (nk, k, nc, c) => `<fieldset class="c large"><legend>Ma note</legend><div class="note"><div class="ets" data-k="${k}">${[1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="${nk}" value="${i}" aria-label="${i} sur 5" ${i === k ? 'checked' : ''}>${ic(ET, 28)}</label>`).join('')}</div><b class="nk">${k ? k + '/5' : 'Sans note'}</b>${nc ? `<label class="puce rad"><input type="checkbox" name="${nc}" ${c ? 'checked' : ''}>${ic(CO, 18)}Coup de cœur</label>` : ''}</div></fieldset>`;
const compteur = (q, lab, min = 0) => `<div class="cpt" role="group" aria-label="${lab}"><button type="button" class="rond" id="q-" aria-label="Une bouteille de moins" ${q <= min ? 'disabled' : ''}>${ic(I.moins)}</button><b aria-live="polite">${q}</b><button type="button" class="rond" id="q+" aria-label="Une bouteille de plus">${ic(I.plus)}</button><span>${q > 1 ? 'bouteilles' : 'bouteille'}</span></div>`;
const boutonsPhoto = () => `<div class="bph"><label class="puce fort tactile">${ic(APP)}Prendre une photo<input type="file" accept="image/*" capture="environment" class="fic"></label><label class="puce">${ic(IMG)}Choisir une image<input type="file" accept="image/*" class="fic"></label></div>`;

// ---------- où placer un domaine : village connu, sinon centre de la région
const regionsDe = p => p === 'FR' ? Object.keys(REGIONS).sort((a, b) => a.localeCompare(b, 'fr')) : (window.EUROPE?.[p]?.map(r => r.n) || MONDE_R.filter(r => r[0] === p).map(r => r[1]));
const centre = (p, r) => (p === 'FR' ? REGIONS[r]?.vue : window.EUROPE?.[p]?.find(x => x.n === r)?.x || (window.MONDE_ANCIEN || MONDE_R).find(x => x[0] === p && x[1] === r)?.slice(2, 4)) || PAYS[p].v;
const situe = (p, r, v, moi) => {
  const c = centre(p, r), q = norm(v).trim(), pres = x => Math.hypot((x[0] - c[0]) * Math.cos(c[1] * Math.PI / 180), x[1] - c[1]);
  const l = !q ? [] : [...DOM.filter(d => d.p === p && d.id !== moi && norm(d.v).trim() === q).map(d => d.x), ...VILLES.filter(x => norm(x[0]) === q).map(x => [x[1], x[2]]), ...(p === 'FR' ? Object.values(SECTEURS).flat().flatMap(s => [...s.a.filter(a => norm(a[0]) === q).map(a => [a[1], a[2]]), ...(norm(s.n) === q ? [s.x] : [])]) : (window.EUROPE?.[p] || []).flatMap(x => x.a.filter(a => norm(a[0]) === q).map(a => [a[1], a[2]])))].filter(x => pres(x) < 4).sort((a, b) => pres(a) - pres(b));
  let x = [...(l[0] || c)].slice(0, 2); for (let i = 1; i < 40 && DOM.some(d => d.id !== moi && Math.hypot(d.x[0] - x[0], d.x[1] - x[1]) < .0012); i++) x = [x[0] + .003 * Math.cos(i * 2.4), x[1] + .002 * Math.sin(i * 2.4)];
  return { x: x.map(n => Math.round(n * 1e5) / 1e5), sur: !!l[0] };
};

// ---------- saisie en cours
let E = null;
const neuf = (mode, d) => { const o = neuf0(mode, d), c = o.d ? null : D.domaine(d); return c ? { ...o, d: '+', dn: c.n, dv: c.v, dp: c.p, dr: c.r, dx: c.x, main: true } : o; };
const neuf0 = (mode, d) => ({ hash: location.hash, neuf: true, mode, etape: 1, vid: 'n' + D.nid(), did: 'd' + D.nid(), d: DOM.some(x => x.id === d) ? d : '', n: '', t: '', m: '', q: mode === 'cave' ? 1 : 0, px: '', a: '', z: '', e: true, verif: '', j: jour(), ou: '', k: 0, c: false, note: '', ph: [null, null, null], ote: [], dn: '', dv: '', dp: 'FR', dr: '', davis: '', dk: 0, dx: null, main: false });
const deVin = v => ({ ...neuf('vin', v.d.id), neuf: false, vid: v.id, v, n: v.n, t: v.t, m: v.m, q: v.q, px: v.px ? String(v.px).replace('.', ',') : '', a: v.a ?? '', z: v.z ?? '', e: !!v.e, verif: v.verif, j: v.j, ou: v.ou, k: v.k, c: v.c, note: v.note, ph: v.ph.map(id => id ? { id } : null) });
const deDom = d => ({ ...neuf('domaine', ''), neuf: false, did: d.id, dd: d, dn: d.n, dv: d.v, dp: d.p, dr: d.r, davis: d.avis, dk: d.k, dx: d.x, main: true });
const pos = () => E.dx && E.main ? { x: E.dx, sur: true, main: true } : situe(E.dp, E.dr, E.dv, E.did);
const ditPos = () => { if (!E.dr && !E.main) return 'Choisis d’abord la région.'; const p = pos(); return p.main ? 'Position choisie.' : p.sur ? `Placé à ${esc(E.dv)}.` : 'Placé au centre de la région. Précise l’endroit sur la carte.'; };
const blocDomaine = () => `${champ('dn', 'Nom du domaine', E.dn, { ph: 'Ex. Domaine des Chênes', large: 1 })}
  ${liste('dp', 'Pays', E.dp, Object.entries(PAYS).sort((a, b) => a[1].n.localeCompare(b[1].n, 'fr')).map(([k, p]) => opt(k, p.n, E.dp)).join(''))}
  ${liste('dr', 'Région', E.dr, opt('', 'Choisir', E.dr) + [...new Set([...regionsDe(E.dp), AUTRE, ...(E.dr ? [E.dr] : [])])].map(r => opt(r, r, E.dr)).join(''))}
  ${champ('dv', 'Village', E.dv, { ph: 'Ex. Pommard', large: 1 })}
  <div class="c large"><span class="lab">Sur la carte</span><p id="pos">${ditPos()}</p><div class="puces"><button type="button" class="puce" id="placer">${ic(I.route)}Placer sur la carte</button></div></div>
  ${champ('gps', 'Coordonnées exactes, facultatif', E.main && E.dx ? `${E.dx[1]}, ${E.dx[0]}` : '', { ph: 'Ex. 47.0085, 4.7960', aide: 'Dans Google Maps, un clic droit sur le lieu permet de les copier.', large: 1 })}`;
const tuiles = () => `<div class="c large"><span class="lab">Photos</span><div class="tuiles">${E.ph.map((p, i) => p ? `<figure><img ${p.url ? `src="${p.url}"` : `data-ph="${p.id}"`} alt="${PH[i]}"><figcaption>${PH[i]}</figcaption><button type="button" class="puce" data-ote="${i}">Retirer<span class="sr"> la photo ${PH[i]}</span></button></figure>` : `<div class="trou"><span>${PH[i]}</span></div>`).join('')}</div>${!etat.photos ? '<p>Les photos ne sont pas disponibles ici.</p>' : E.ph.every(Boolean) ? '' : boutonsPhoto()}<p class="err" id="e-photo" hidden></p></div>`;
const types = () => choix('t', 'Type de vin', Object.entries(TY).map(([k, n]) => [k, n, `<i>${pas(k, 15)}</i>`]), E.t) + '<small class="large">Autre : vin jaune, orange, bulles, doux.</small>';
const garde = () => `<div class="c large"><span class="lab">À boire entre</span><div class="duo">${champ('a', '<span class="sr">À boire à partir de </span>Première année', E.a, { num: 1, ph: '2028' })}${champ('z', '<span class="sr">À boire jusqu’en </span>Dernière année', E.z, { num: 1, ph: '2035' })}</div><label class="case"><input type="checkbox" name="e" ${E.e ? 'checked' : ''}>C’est une estimation</label></div>`;
const avisVin = () => `${champ('j', E.neuf ? 'Date' : 'Goûté le', E.j, { t: 'date', max: jour() })}${choix('ou', 'Goûté où ?', OU.map(x => [x, x]), E.ou)}${noter('k', E.k, 'c', E.c)}${champ('note', 'Commentaire', E.note, { t: 'zone', ph: 'Ce que tu en as pensé', large: 1 })}`;
const etapes = () => {
  const M = E.mode;
  if (M === 'domaine') return [['Le domaine', blocDomaine()], ['Mon avis', noter('dk', E.dk) + champ('davis', 'Commentaire', E.davis, { t: 'zone', ph: 'Accueil, vins, à refaire ou pas', large: 1 })]];
  const vin = champ('n', 'Vin', E.n, { ph: 'Ex. Pommard Les Tavannes', large: 1 }) + `<div class="c large"><label for="f-d">Domaine</label><select id="f-d" name="d">${opt('', 'Choisir', E.d)}${opt('+', 'Nouveau domaine', E.d)}${[...new Set(DOM.map(d => d.r))].map(r => `<optgroup label="${ev(r)}">${DOM.filter(d => d.r === r).sort((a, b) => a.n.localeCompare(b.n, 'fr')).map(d => opt(d.id, d.n, E.d)).join('')}</optgroup>`).join('')}</select></div>` + (E.d === '+' ? `<div class="sousform large">${blocDomaine()}</div>` : '') + types() + champ('m', 'Millésime', E.m, { ph: '2023', aide: 'Vide si tu ne sais pas.' });
  const stock = `<div class="c"><span class="lab">Dans ma cave</span>${compteur(E.q, 'Bouteilles en cave', E.neuf ? 1 : 0)}</div>`, prix = champ('px', 'Prix en euros', E.px, { num: 1, ph: 'Facultatif' });
  if (M === 'vin') return [['L’étiquette', tuiles()], ['Le vin', vin + stock + prix + garde() + (E.v.verif ? champ('verif', 'Point à vérifier', E.verif, { aide: 'Efface ce texte quand c’est réglé.', large: 1 }) : '')], ['Mon avis', avisVin()]];
  if (M === 'cave') return [['L’étiquette', tuiles()], ['Le vin', vin], ['La garde', stock + prix + garde() + noter('k', E.k, 'c', E.c) + champ('note', 'Commentaire', E.note, { t: 'zone', ph: 'Facultatif', large: 1 })]];
  return [['L’étiquette', tuiles()], ['Le vin', vin + prix], ['Mon avis', avisVin()]];
};
const VERRE = '<path d="M7 3h10c1 6-1 10-5 10S6 9 7 3zM12 13v8M8 21h8M7 7h10"/>';
const MODES = [['cave', 'Dans ma cave', 'J’ai des bouteilles à garder', I.bot], ['gouter', 'Vin testé', 'Je note juste mon avis', VERRE], ['domaine', 'Ajouter seulement un domaine']];
const ouSauve = () => etat.mode === 'local' ? `<p class="mut pt">Enregistré sur ${ordi()} seulement. <a href="#/sauvegarde">Copie de sauvegarde</a></p>` : '';
const retour = () => E.neuf ? '#/' : E.mode === 'vin' ? lien.vin(E.v) : lien.dom(E.dd);
const indispo = () => etat.mode === 'visiteur' ? pageCompte() : ({ l: 560, plein: 1, fige: 1, html: `${haut([['Ajouter']], '#/')}<h1>${etat.mode === 'attente' ? 'Ouverture de tes fiches' : 'Ajout impossible ici'}</h1><p>${etat.mode === 'attente' ? (etat.lent ? 'Tes fiches enregistrées ne répondent pas encore. Vérifie ta connexion, l’écran s’ouvrira tout seul.' : 'Encore un instant.') : 'Cette fenêtre ne permet pas d’enregistrer. Ouvre l’application dans Chrome ou Edge, ou depuis ton lien Claude en étant connecté à ton compte.'}</p>` });
const formulaire = () => {
  const S = etapes(), pas3 = E.neuf && E.mode !== 'domaine', n = S.length;
  return { l: 760, plein: 1, fige: 1, p: E.dd?.p || E.v?.d.p, html: `${haut([[E.neuf ? 'Ajouter' : 'Modifier']], retour())}
    <form id="form" novalidate class="${pas3 ? 'pas' : ''}" data-e="${E.etape}"><h1 class="${pas3 ? 'grand' : ''}">${E.neuf ? 'Que veux-tu ajouter ?' : esc(E.mode === 'vin' ? E.v.n : E.dd.n)}</h1>
    ${pas3 ? `<div class="et3"><p>Étape ${E.etape} sur ${n}</p><h1>${E.etape === 1 ? 'Que veux-tu ajouter ?' : S[E.etape - 1][0]}</h1></div>` : ''}
    ${E.neuf ? `<div class="puces modes" role="group" aria-label="Que veux-tu ajouter ?">${MODES.map(([k, t, x, d]) => x ? `<button type="button" class="carte2" data-mode="${k}" aria-pressed="${E.mode === k}">${ic(d, 28)}<span><b>${t}</b><small>${x}</small></span><i aria-hidden="true">${E.mode === k ? ic('<path d="M5 12l5 5L19 7"/>', 16) : ''}</i></button>` : `<button type="button" class="puce" data-mode="${k}" aria-pressed="${E.mode === k}">${t}</button>`).join('')}</div>` : ''}
    <div class="sections">${S.map(([t, x], i) => `<section data-s="${i + 1}"><h2>${t}</h2><div class="grille">${x}</div></section>`).join('')}</div>
    ${!E.neuf ? `<div><button type="button" class="puce suppr">${E.mode === 'vin' ? 'Supprimer ce vin' : 'Supprimer ce domaine'}</button></div>` : ''}
    <p class="err" id="e-form" role="alert" hidden></p>
    <div class="actions bas">${pas3 ? `<button type="button" class="puce prec">${E.etape > 1 ? 'Retour' : 'Annuler'}</button><button type="button" class="puce fort suiv">Continuer</button>` : ''}<a class="puce annul" href="${retour()}">Annuler</a><button type="submit" class="puce fort">Enregistrer</button></div>${ouSauve()}</form>` };
};
const refait = foc => { const p = $('#panneau'), y = p.scrollTop; p.innerHTML = formulaire().html; branche(); p.scrollTop = foc === 'haut' ? 0 : y; if (foc === 'haut') p.focus({ preventScroll: true }); else if (foc) $(foc)?.focus({ preventScroll: true }); };

// ---------- étoiles : l'appui sur la note déjà choisie l'efface
const brancheNotes = (r, sur) => $$('.ets', r).forEach(z => { const peint = k => { z.dataset.k = k; $$('label', z).forEach((l, i) => l.classList.toggle('on', i < k)); z.nextElementSibling.textContent = k ? k + '/5' : 'Sans note'; }; peint(+z.dataset.k); $$('input', z).forEach(i => { i.onclick = () => { if (+z.dataset.k === +i.value) { i.checked = false; peint(0); sur(i.name, 0); } }; i.onchange = () => { peint(+i.value); sur(i.name, +i.value); }; }); });
const prendPhoto = async (inp, fait) => { const f = inp.files?.[0]; inp.value = ''; if (!f) return; const e = $('#e-photo'); if (e) e.hidden = true; const L = inp.closest('.bph'); L.classList.add('occupe'); try { await fait(await D.reduit(f)); } catch (x) { if (e?.isConnected) { e.textContent = D.message(x); e.hidden = false; } else dit(D.message(x)); } finally { L.classList.remove('occupe'); } };

const branche = () => {
  const f = $('#form'); if (!f) return; if (f.dataset.quoi === 'deg') return brancheDeg(f);
  D.montre(f);
  const met = (n, v) => { E[n] = v; E.sale = true; };
  brancheNotes(f, met);
  const saisit = e => { const i = e.target, n = i.name; if (!n || i.type === 'file' || i.closest('.ets')) return; i.removeAttribute('aria-invalid'); $('#e-' + n)?.remove(); if (n === 'gps') { E.sale = true; const m = i.value.match(/^\s*(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{1,3}[.,]\d+)\s*$/); E.gps = i.value; if (m) { E.dx = [+m[2].replace(',', '.'), +m[1].replace(',', '.')]; E.main = true; } else if (!i.value.trim()) { E.main = false; E.dx = null; } $('#pos').innerHTML = ditPos(); return; } met(n, i.type === 'checkbox' ? i.checked : i.value); };
  f.oninput = saisit;
  f.onchange = e => { saisit(e); const n = e.target.name; if (n === 'd') { refait(E.d === '+' ? '#f-dn' : '#f-d'); } if (n === 'dp') { E.dr = ''; if (!E.neuf || E.main) { E.main = false; E.dx = null; } refait('#f-dr'); } if (/^d[rv]$/.test(n)) { if (!E.neuf && !E.replace && (E.dv !== E.dd?.v || E.dr !== E.dd?.r)) { E.replace = true; E.main = false; E.dx = null; $('#f-gps').value = ''; } $('#pos').innerHTML = ditPos(); } };
  $$('.fic', f).forEach(i => i.onchange = e => { e.stopPropagation(); prendPhoto(i, b => { const k = E.ph.findIndex(p => !p); if (k < 0) return; E.ph[k] = { blob: b, url: URL.createObjectURL(b) }; E.sale = true; refait(); }); });
  $$('[data-ote]', f).forEach(b => b.onclick = () => { const p = E.ph[+b.dataset.ote]; if (p.id) E.ote.push(p.id); if (p.url) URL.revokeObjectURL(p.url); E.ph[+b.dataset.ote] = null; E.sale = true; refait('.bph .puce'); });
  $$('[data-mode]', f).forEach(b => b.onclick = () => { const s = E.sale; E.mode = b.dataset.mode; E.etape = 1; E.q = E.mode === 'cave' ? E.q || 1 : 0; E.sale = s; refait(`[data-mode="${E.mode}"]`); });
  const cp = $('.cpt', f); if (cp) for (const [s, k] of [['-', -1], ['+', 1]]) document.getElementById('q' + s).onclick = () => { const min = E.neuf ? 1 : 0; met('q', Math.max(min, E.q + k)); $('b', cp).textContent = E.q; $('span', cp).textContent = E.q > 1 ? 'bouteilles' : 'bouteille'; document.getElementById('q-').disabled = E.q <= min; };
  const pl2 = $('#placer', f); if (pl2) pl2.onclick = async () => { const p = pos(), x = await placer(p.x, p.main ? 14.5 : p.sur ? 13 : 8.5, E.dn || 'Nouveau domaine'); if (x) { E.dx = x.map(n => Math.round(n * 1e5) / 1e5); E.main = true; E.sale = true; $('#f-gps').value = `${E.dx[1]}, ${E.dx[0]}`; $('#f-gps').removeAttribute('aria-invalid'); $('#e-gps')?.remove(); E.gps = ''; $('#pos').innerHTML = ditPos(); } pl2.focus(); };
  const su = $('.suiv', f); if (su) { su.onclick = () => { if (E.etape === 2 && !verifie()) return; E.etape++; refait('haut'); }; $('.prec', f).onclick = () => { if (E.etape > 1) { E.etape--; refait('haut'); } else location.hash = '#/'; }; }
  const sp = $('.suppr', f); if (sp) sp.onclick = supprime;
  f.onsubmit = e => { e.preventDefault(); if (petit() && f.classList.contains('pas') && E.etape < 3) return su.click(); enregistre(); };
};
const verifie = () => {
  const X = [], y = v => String(v ?? '').trim(), dom = E.mode === 'domaine' || E.d === '+';
  if (E.mode !== 'domaine') { if (!y(E.n)) X.push(['n', 'Écris le nom du vin.']); if (!E.d) X.push(['d', 'Choisis un domaine, ou « Nouveau domaine ».']); }
  if (dom) { if (!y(E.dn)) X.push(['dn', 'Écris le nom du domaine.']); if (!E.dr) X.push(['dr', 'Choisis la région.']); if (y(E.gps) && !(/^\s*-?\d{1,2}[.,]\d+\s*[,; ]\s*-?\d{1,3}[.,]\d+\s*$/.test(E.gps) && Math.abs(E.dx?.[1]) <= 85 && Math.abs(E.dx?.[0]) <= 180)) X.push(['gps', 'Deux nombres sont attendus, comme 47.0085, 4.7960.']); }
  if (E.mode !== 'domaine') {
    if (!E.t) X.push(['t', 'Choisis le type de vin.']);
    for (const k of ['a', 'z']) if (y(E[k]) && !(/^\d{4}$/.test(y(E[k])) && +E[k] >= 1900 && +E[k] <= 2150)) X.push([k, 'Écris une année, comme 2030.']);
    if (y(E.a) && !y(E.z)) X.push(['z', 'Ajoute aussi la dernière année.']); else if (y(E.a) && +E.a > +E.z) X.push(['z', 'La dernière année doit suivre la première.']);
    if (y(E.px) && !(parseFloat(y(E.px).replace(',', '.')) > 0)) X.push(['px', 'Écris un prix, comme 24,50.']);
  }
  $$('#form .err[data-c]').forEach(e => e.remove()); $$('#form [aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
  let prem = null;
  for (const [n, t] of X) { const i = $(`#form [name="${n}"]`); if (!i || (E.neuf && petit() && $('#form').classList.contains('pas') && +i.closest('[data-s]').dataset.s > E.etape)) continue; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'e-' + n); i.closest('.c').insertAdjacentHTML('beforeend', `<p class="err" data-c id="e-${n}">${t}</p>`); prem ??= i; }
  if (prem) { const s = +prem.closest('[data-s]').dataset.s; if ($('#form').classList.contains('pas') && s !== E.etape && petit()) { E.etape = s; refait('haut'); return verifie(); } prem.focus(); prem.scrollIntoView({ block: 'center' }); }
  return !prem;
};
const occupe = (f, on) => { $$('button,.puce', f).forEach(b => { if (b.tagName === 'BUTTON') b.disabled = on; }); const b = $('[type=submit]', f); b.textContent = on ? 'Enregistrement' : 'Enregistrer'; };
const enregistre = async () => {
  if (!verifie()) return;
  const f = $('#form'), M = E.mode, S = E, dom = M === 'domaine' || S.d === '+'; occupe(f, true); $('#e-form').hidden = true;
  try {
    if (dom) { const { x } = pos(); await D.ecrit('domaines', S.did, { ...(S.dd || {}), n: S.dn.trim(), v: S.dv.trim(), p: S.dp, r: S.dr, x, avis: S.davis.trim(), k: S.dk, s: S.dd && S.dd.r === S.dr ? S.dd.s : null }); }
    if (M !== 'domaine') {
      for (const p of S.ph) if (p?.blob && !p.id) p.id = await D.photo(p.blob);
      const gout = M !== 'cave' || S.k || S.note.trim();
      await D.ecrit('vins', S.vid, { ...(S.v || {}), d: S.d === '+' ? S.did : S.d, n: S.n.trim(), t: S.t, m: S.m.trim(), q: S.q, px: parseFloat(String(S.px).replace(',', '.')) || null, a: +S.a || null, z: +S.z || null, e: S.e ? 1 : 0, verif: (S.verif || '').trim(), k: S.k, c: S.c, note: S.note.trim(), j: M === 'cave' ? '' : gout ? S.j : '', ou: M === 'cave' ? '' : S.ou, ph: S.ph.map(p => p?.id || '') });
      S.ote.forEach(D.ote);
    }
    S.sale = false; E = null;
    dit(suite(M === 'domaine' ? (S.neuf ? 'Domaine ajouté' : 'Domaine modifié') : S.neuf ? (M === 'cave' ? 'Ajouté à ta cave' : 'Vin testé enregistré') : 'Vin modifié'));
    location.replace(M === 'domaine' ? lien.dom({ id: S.did }) : lien.vin({ i: S.vid }));
  } catch (e) { console.warn(e); if (f.isConnected) { occupe(f, false); const x = $('#e-form'); x.textContent = D.message(e); x.hidden = false; x.scrollIntoView({ block: 'nearest' }); } }
};
const supprime = async () => {
  const S = E, vs = S.mode === 'domaine' ? VIN.filter(v => v.d.id === S.did) : [S.v], ph = vs.flatMap(v => v.ph).filter(Boolean), nb = vs.reduce((a, v) => a + v.q, 0);
  const quoi = [S.mode === 'domaine' && vs.length ? `${pl(vs.length, 'vin')} de ce domaine` : '', nb ? `${pl(nb, 'bouteille')} en cave` : '', ph.length ? pl(ph.length, 'photo') : ''].filter(Boolean).join(', ');
  if (!await demande(S.mode === 'domaine' ? `Supprimer ${S.dd.n} ?` : `Supprimer ${S.v.n} ?`, `${quoi ? `Seront aussi supprimés : ${quoi}. ` : ''}Tu ne pourras pas revenir en arrière.`, 'Supprimer')) return;
  const f = $('#form'); occupe(f, true);
  try { for (const v of vs) await D.ecrit('vins', v.id, { supprime: true }); if (S.mode === 'domaine') await D.ecrit('domaines', S.did, { supprime: true }); ph.forEach(D.ote); E = null; dit('Supprimé'); location.replace(S.mode === 'domaine' ? '#/' : lien.dom(S.v.d)); }
  catch (e) { occupe(f, false); const x = $('#e-form'); x.textContent = D.message(e); x.hidden = false; }
};

// ---------- j'ai ouvert une bouteille, ou nouvelle dégustation
const pageDeg = (id, n) => {
  const v = VIN.find(x => x.id === id); if (!v) return null; const mod = n != null && v.ds[+n] ? +n : null, d = mod != null ? v.ds[mod] : null, ouvre = mod == null && v.q > 0;
  if (!E || E.hash !== location.hash) E = { hash: location.hash, deg: 1, v, mod, ouvre, j: d?.j || jour(), ou: d?.ou || '', k: d?.k || 0, c: !!d?.c, note: d?.note || '' };
  return { l: 560, plein: 1, fige: 1, p: v.d.p, html: `${haut([[v.d.n, lien.dom(v.d)], [v.n, lien.vin(v)], [ouvre ? 'Ouvrir' : 'Dégustation']], lien.vin(v))}<form id="form" data-quoi="deg" novalidate><h1>${ouvre ? 'Bouteille ouverte' : mod != null ? 'Modifier la dégustation' : 'Nouvelle dégustation'}</h1>
    <div class="rappel">${v.ph[0] ? `<img data-ph="${v.ph[0]}" alt="Étiquette">` : ''}<div><b>${esc(v.n)}</b><p class="mut">${esc(v.d.n)}</p>${ouvre ? `<p>${v.q === 1 ? 'C’est la dernière.' : `Il en restera ${v.q - 1}.`}</p>` : ''}</div></div>
    <div class="grille">${champ('j', 'Date', E.j, { t: 'date', max: jour() })}${choix('ou', ouvre ? 'Où l’as-tu bue ?' : 'Goûté où ?', OU.map(x => [x, x]), E.ou)}${noter('k', E.k, 'c', E.c)}${champ('note', 'Commentaire', E.note, { t: 'zone', ph: 'Ce que tu en as pensé', large: 1 })}</div>
    <p class="err" id="e-form" role="alert" hidden></p><div class="actions bas">${ouvre ? '<button type="button" class="puce" id="juste">Juste la retirer de ma cave</button>' : mod != null ? '<button type="button" class="puce" id="efface">Supprimer cette dégustation</button>' : `<a class="puce" href="${lien.vin(v)}">Annuler</a>`}<button type="submit" class="puce fort">Enregistrer</button></div></form>` };
};
const brancheDeg = f => {
  D.montre(f); brancheNotes(f, (n, k) => { E[n] = k; E.sale = true; });
  f.oninput = e => { const i = e.target; if (!i.name || i.closest('.ets')) return; E[i.name] = i.type === 'checkbox' ? i.checked : i.value; E.sale = true; };
  const envoie = async (fait, mot) => { occupe(f, true); $('#e-form').hidden = true; try { const v = VIN.find(x => x.id === E.v.id); if (!v) throw 0; await D.ecrit('vins', v.id, { ...v, ...fait(v) }); const u = lien.vin(v); E = null; dit(mot); location.replace(u); } catch (e) { occupe(f, false); const x = $('#e-form'); x.textContent = D.message(e); x.hidden = false; } };
  const moins = v => E.ouvre ? { q: Math.max(0, v.q - 1) } : {};
  f.onsubmit = e => { e.preventDefault(); const x = { j: E.j, ou: E.ou, k: E.k, c: E.c, note: E.note.trim() }; envoie(v => ({ ...moins(v), ds: E.mod != null ? v.ds.map((y, i) => i === E.mod ? x : y) : [...v.ds, x] }), E.ouvre ? 'Dégustation enregistrée, une bouteille en moins' : 'Dégustation enregistrée'); };
  if ($('#juste')) $('#juste').onclick = () => envoie(moins, 'Une bouteille en moins');
  if ($('#efface')) $('#efface').onclick = async () => { if (await demande('Supprimer cette dégustation ?', 'La note et le commentaire seront perdus.', 'Supprimer')) envoie(v => ({ ds: v.ds.filter((_, i) => i !== E.mod) }), 'Dégustation supprimée'); };
};

// ---------- fiche d'un vin : photos, stock, dégustations
const photosVin = v => { const l = v.ph.map((id, i) => [id, i]).filter(x => x[0]); return `<div class="galerie">${l.length ? `<div class="vues">${l.map(([id, i]) => `<button type="button" data-voir="${i}"><img data-ph="${id}" alt="${PH[i]}, ${ev(v.n)}"><span>${PH[i]}</span></button>`).join('')}</div>` : '<div class="trou"><span>Pas encore de photo de l’étiquette</span></div>'}${!v.u && l.length < 3 && etat.pret && etat.photos ? boutonsPhoto() : ''}<p class="err" id="e-photo" hidden></p></div>`; };
const stockVin = v => `<div class="stock">${compteur(v.q, 'Bouteilles en cave')}</div>`;
const degVin = v => {
  const un = (d, i) => `<div class="deg"><div class="ligt">${etoiles(d.k)}${coeur(d.c)}</div>${d.note ? `<p>${esc(d.note)}</p>` : ''}<p class="mut pt">${[quand(d.j), d.ou].filter(Boolean).map(esc).join(', ')}${i == null || v.u ? '' : ` <a href="${h(['ouvrir', v.id, String(i)])}">Modifier</a>`}</p></div>`, a = v.ds.map(un).reverse();
  if (v.k || v.c || v.note) a.push(un(v, null)); return a.length ? `<section class="bloc"><h2>${v.u ? `Les dégustations ${esc(de(v.par))}` : 'Mes dégustations'}</h2>${a.join('')}</section>` : '';
};
const brancheVin = id => {
  $$('[data-voir]').forEach(b => b.onclick = () => agrandit(D.TOUT.find(x => x.id === id), +b.dataset.voir));
  const v = () => VIN.find(x => x.id === id); if (!v()) return;
  $$('.galerie .fic').forEach(i => i.onchange = () => prendPhoto(i, async b => { const p = await D.photo(b), x = v(), ph = [...x.ph]; ph[ph.indexOf('')] = p; await D.ecrit('vins', id, { ...x, ph }); dit('Photo ajoutée'); }));
  for (const [s, k] of [['-', -1], ['+', 1]]) { const b = document.getElementById('q' + s); if (b) b.onclick = () => { const x = v(); D.ecrit('vins', id, { ...x, q: Math.max(0, x.q + k) }, true).catch(e => dit(D.message(e))); }; }
};

// ---------- compte : connexion, état de la synchro, installation
const ETATS = { ok: 'Tout est synchronisé.', envoi: 'Synchronisation en cours.', hors: 'Pas de réseau. Tes ajouts partiront dès qu’il revient.', connexion: 'Reconnecte-toi pour synchroniser tes fiches.', erreur: 'La synchronisation a échoué. Tes fiches restent sur cet appareil.' };
const ditSync = () => `${ETATS[etat.sync] || ETATS.envoi}${etat.reste && etat.sync !== 'ok' ? ` ${pl(etat.reste, 'élément')} en attente.` : ''}`;
const formCompte = () => `<form id="cnx" class="grille" novalidate>${champ('email', 'Adresse e-mail', '', { t: 'email', large: 1 }).replace('autocomplete="off"', 'autocomplete="username"')}${champ('mdp', 'Mot de passe', '', { t: 'password', large: 1 }).replace('autocomplete="off"', 'autocomplete="current-password"')}<label class="case large"><input type="checkbox" id="voir">Afficher le mot de passe</label><p class="err large" id="e-cnx" role="alert" hidden></p><div class="puces large"><button type="submit" class="puce fort">Se connecter</button></div></form>`;
const blocInstalle = () => window.INSTALLE?.fait() ? '' : `<section class="bloc"><h2>Installer l’application</h2>${window.INSTALLE?.pret() ? `<div class="puces"><button type="button" class="puce" id="inst">${ic(I.plus)}Installer sur ${ordi()}</button></div>` : `<p>${petit() ? 'Dans Chrome, ouvre le menu en haut à droite, puis « Ajouter à l’écran d’accueil ».' : 'Dans Chrome ou Edge, utilise l’icône d’installation à droite de la barre d’adresse.'}</p>`}</section>`;
const pageCompte = () => ({ l: 560, plein: 1, fige: 1, html: etat.mode === 'visiteur' ? `${haut([['Monde', '#/'], ['Connexion']], '#/')}<h1>Se connecter</h1><p>Pour retrouver tes domaines, tes vins et ta cave sur tous tes appareils.</p>${formCompte()}`
  : `${haut([['Monde', '#/'], ['Mon compte']], '#/')}<h1>Mon compte</h1><p class="mut" id="qui"></p><p id="esync" role="status"><b>${ditSync()}</b></p>${etat.sync === 'connexion' ? formCompte() : '<div class="puces"><button type="button" class="puce" id="resync">Synchroniser maintenant</button></div>'}${etat.sync === 'connexion' ? '' : `<section class="bloc"><h2>Mes fiches partagées</h2><p>Toutes les personnes qui ont un compte voient tes domaines, tes vins, tes notes, tes prix et tes photos. Le nombre de bouteilles dans ta cave reste privé.</p><form id="nom" class="grille" novalidate>${champ('prenom', 'Prénom ou surnom affiché', '', { large: 1 })}<div class="puces large"><button type="submit" class="puce">Enregistrer mon prénom</button></div></form></section>`}${blocInstalle()}<section class="bloc"><h2>Changer d’appareil</h2><p>Se déconnecter efface les fiches de cet appareil. Elles restent dans ton compte.</p><div class="puces"><button type="button" class="puce" id="deco">Se déconnecter</button></div></section>` });
const pageInvite = code => ({ l: 560, plein: 1, fige: 1, html: etat.mode !== 'visiteur' ? `${haut([['Monde', '#/'], ['Invitation']], '#/')}<h1>Tu as déjà un compte ici</h1><p>Ce lien sert à créer un nouveau compte. Le tien est déjà ouvert sur cet appareil.</p><div class="puces"><a class="puce fort" href="#/">Voir la carte</a></div>`
  : `${haut([['Monde', '#/'], ['Invitation']], '#/')}<div><h1>Bienvenue sur Grain de copain</h1><p class="devise">Savoir boire avec un grain de copain</p></div><p>Crée ton compte pour noter tes domaines, tes vins et ta cave.</p><p><b>Tes fiches sont partagées.</b> Toutes les personnes qui ont un compte voient tes domaines, tes vins, tes notes, tes prix et tes photos, signés de ton prénom. Elles ne voient ni ton e-mail, ni le nombre de bouteilles dans ta cave. La personne qui t’invite gère la base de données et peut techniquement accéder à tout.</p><form id="insc" class="grille" novalidate data-code="${/^[A-Za-z0-9]{8,64}$/.test(code || '') ? code : ''}">${champ('prenom', 'Prénom ou surnom, visible par les copains', '', { large: 1 })}${champ('email', 'Adresse e-mail', '', { t: 'email', large: 1 }).replace('autocomplete="off"', 'autocomplete="username"')}${champ('mdp', 'Mot de passe, 10 caractères au moins', '', { t: 'password', large: 1 }).replace('autocomplete="off"', 'autocomplete="new-password"')}<label class="case large"><input type="checkbox" id="voir">Afficher le mot de passe</label><p class="large mut">Garde bien ce mot de passe : l’application n’envoie pas d’e-mail pour le retrouver.</p><p class="err large" id="e-insc" role="alert" hidden></p><div class="puces large"><button type="submit" class="puce fort">Créer mon compte</button><a class="puce" href="#/compte">J’ai déjà un compte</a></div></form>` });
const brancheInvite = () => {
  const f = $('#insc'); $('#voir').onchange = e => { $('#f-mdp').type = e.target.checked ? 'text' : 'password'; };
  f.onsubmit = async e => { e.preventDefault(); const q = $('#f-prenom').value.trim().slice(0, 40), m = $('#f-email').value.trim(), p = $('#f-mdp').value, x = $('#e-insc'), b = $('[type=submit]', f), non = t => { x.textContent = t; x.hidden = false; b.disabled = false; b.textContent = 'Créer mon compte'; }; x.hidden = true;
    if (!f.dataset.code) return non('Ce lien d’invitation est incomplet. Demande qu’on te le renvoie.'); if (!q) return non('Écris ton prénom ou un surnom.'); if (!/^\S+@\S+\.\S+$/.test(m)) return non('Vérifie ton adresse e-mail.'); if (p.length < 10) return non('Choisis un mot de passe d’au moins 10 caractères.'); b.disabled = true; b.textContent = 'Création du compte';
    try { await D.inscrit(m, p, f.dataset.code, q); dit('Compte créé'); location.replace('#/'); } catch (er) { console.warn('Inscription', er?.code || er?.name); non(er.clair || (/invitation/.test(er.message) ? 'Cette invitation n’est plus valable. Demande un nouveau lien.' : er.code === 'user_already_exists' ? 'Un compte existe déjà avec cette adresse. Utilise « J’ai déjà un compte ».' : er.code === 'weak_password' ? 'Ce mot de passe est trop facile à deviner. Choisis-en un autre.' : er.code === 'signup_disabled' ? 'Les inscriptions sont fermées pour le moment.' : er.code === 'over_request_rate_limit' ? 'Trop d’essais. Attends quelques minutes.' : er.code === 'delai' || /fetch|network/i.test(er.message + er.name) ? 'Pas de réponse. Vérifie ta connexion internet, puis réessaie.' : 'Le compte n’a pas pu être créé. Réessaie dans un instant.')); } };
};
const brancheCompte = () => {
  const f = $('#cnx'), on = (id, x) => { if ($(id)) $(id).onclick = x; };
  if (f) { $('#voir').onchange = e => { $('#f-mdp').type = e.target.checked ? 'text' : 'password'; };
    f.onsubmit = async e => { e.preventDefault(); const m = $('#f-email').value.trim(), p = $('#f-mdp').value, x = $('#e-cnx'), b = $('[type=submit]', f), non = t => { x.textContent = t; x.hidden = false; b.disabled = false; b.textContent = 'Se connecter'; }; x.hidden = true; if (!m || !p) return non('Écris ton adresse e-mail et ton mot de passe.'); b.disabled = true; b.textContent = 'Connexion';
      try { await D.connecte(m, p); dit('Connecté'); location.hash === '#/compte' ? location.replace('#/') : location.reload(); } catch (er) { console.warn('Connexion', er?.code || er?.name); non(er.clair || (er.code === 'invalid_credentials' ? 'L’adresse ou le mot de passe ne correspond pas.' : er.code === 'over_request_rate_limit' ? 'Trop d’essais. Attends quelques minutes.' : er.code === 'delai' || /fetch|network/i.test(er.message + er.name) ? 'Pas de réponse. Vérifie ta connexion internet, puis réessaie.' : 'La connexion a échoué. Réessaie dans un instant.')); } }; }
  D.qui().then(q => { if ($('#qui')) $('#qui').textContent = q.mail; if ($('#f-prenom') && !$('#f-prenom').value) $('#f-prenom').value = q.prenom; });
  if ($('#nom')) $('#nom').onsubmit = async e => { e.preventDefault(); const q = $('#f-prenom').value.trim().slice(0, 40), b = $('#nom button'); if (!q) return dit('Écris ton prénom ou un surnom.'); b.disabled = true; try { await D.renomme(q); dit('Prénom enregistré'); } catch { dit('Le prénom n’a pas pu être enregistré. Réessaie avec du réseau.'); } b.disabled = false; };
  on('#resync', () => D.relance()); on('#inst', () => window.INSTALLE.lance());
  on('#deco', async () => { if (await demande('Se déconnecter ?', etat.reste ? `Attention : ${pl(etat.reste, 'ajout')} pas encore envoyé${etat.reste > 1 ? 's' : ''} ${etat.reste > 1 ? 'seront perdus' : 'sera perdu'}.` : 'Tes fiches restent dans ton compte. Elles seront effacées de cet appareil.', 'Se déconnecter')) D.deconnecte(); });
};

// ---------- sauvegarde
const pageSauve = () => ({ l: 560, plein: 1, fige: 1, html: `${haut([['Monde', '#/'], ['Sauvegarde']], '#/')}<h1>Sauvegarde</h1><p>${{ local: `Tes ajouts sont rangés dans le navigateur de ${ordi()}. Ils ne sont pas visibles sur tes autres appareils.`, ligne: 'Tes ajouts sont enregistrés en ligne, dans ton espace privé. Tu les retrouves sur tous les appareils où tu ouvres ce lien.', non: 'Les ajouts ne sont pas disponibles dans cette fenêtre.', attente: 'Ouverture de tes fiches.', nuage: 'Tes ajouts sont enregistrés sur cet appareil et dans ton compte. Tu les retrouves partout où tu te connectes.', visiteur: 'Connecte-toi pour retrouver tes fiches.' }[etat.mode]}</p>
  ${etat.pret ? `<p><b>${pl(DOM.length, 'domaine')}, ${pl(VIN.length, 'vin')}, ${pl(VIN.reduce((a, v) => a + v.ph.filter(Boolean).length, 0), 'photo')}</b><br><span class="mut" id="place"></span></p>
  <section class="bloc"><h2>Garder une copie</h2><p>Un fichier avec toutes tes fiches et tes photos.</p><div class="puces"><button type="button" class="puce fort" id="exp">Enregistrer une copie</button></div></section>
  <section class="bloc"><h2>Reprendre une copie</h2><p>Pour passer tes fiches d’un appareil à l’autre. Si une fiche existe des deux côtés, la plus récente est gardée.</p><div class="puces"><label class="puce">Choisir le fichier<input type="file" class="fic" id="imp" accept=".json,application/json"></label></div></section><p id="bilan" role="status"></p>` : ''}` });
const brancheSauve = () => {
  const b = $('#bilan'), x = $('#exp'); if (!x) return;
  D.place()?.then(u => { if ($('#place')) $('#place').textContent = `Photos : ${Math.round(u.bytes / 1e6)} Mo utilisés sur ${Math.round(u.maxBytes / 1e6)} Mo`; }).catch(() => {});
  x.onclick = async () => { x.disabled = true; b.textContent = 'Préparation de la copie.'; try { const { blob, manque, photos } = await D.exporte(), nom = `grain-de-copain-${jour()}.json`; const dl = window.claude?.use ? await window.claude.use('downloads') : null; if (dl) await dl.save({ filename: nom, data: blob }); else if (window.claude?.use) throw 0; else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } b.textContent = `Copie prête, avec ${pl(photos, 'photo')}.${manque ? ` ${pl(manque, 'photo')} illisible${manque > 1 ? 's' : ''} n’y figure${manque > 1 ? 'nt' : ''} pas.` : ''}`; } catch (e) { b.textContent = e?.code === 'declined' ? 'Copie annulée.' : 'La copie n’a pas pu être enregistrée ici. Essaie depuis un ordinateur.'; } x.disabled = false; };
  $('#imp').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; b.textContent = 'Lecture de la copie.'; try { const n = await D.importe(f); const t = `${pl(n.neuf, 'fiche')} ajoutée${n.neuf > 1 ? 's' : ''}, ${n.maj} mise${n.maj > 1 ? 's' : ''} à jour, ${pl(n.photos, 'photo')} reprise${n.photos > 1 ? 's' : ''}.${n.garde ? ` ${pl(n.garde, 'fiche')} déjà à jour ici.` : ''}`; ($('#bilan') || b).textContent = t; dit('Copie reprise'); } catch (er) { ($('#bilan') || b).textContent = er.clair || D.message(er); } };
};

// ---------- branchement
const page = (...r) => {
  if (r[0] === 'invitation') return window.NUAGE?.url ? pageInvite(r[1]) : pageSauve();
  if (r[0] === 'compte') return window.NUAGE?.url ? pageCompte() : pageSauve();
  if (r[0] === 'sauvegarde') return etat.mode === 'visiteur' ? pageCompte() : pageSauve();
  if (!etat.pret) return indispo();
  if (r[0] === 'ouvrir') return pageDeg(r[1], r[2]);
  if (!E || E.hash !== location.hash) {
    if (r[0] === 'modifier') { const o = (r[1] === 'vin' ? VIN : DOM).find(x => x.id === r[2]); if (!o) return null; E = r[1] === 'vin' ? deVin(o) : deDom(o); }
    else E = neuf(MODES.some(m => m[0] === r[1]) ? r[1] : 'gouter', r[2]);
  }
  return formulaire();
};
// quitter une saisie commencée : on demande avant
const bloque = () => {
  if (!E?.sale) { if (E && E.hash !== location.hash) E = null; return false; }
  if (location.hash === E.hash) return !!$('#form');
  const vers = location.hash, S = E; location.replace(E.hash);
  if (!S.demande) { S.demande = true; demande('Quitter sans enregistrer ?', 'Ce que tu as saisi sera perdu.', 'Quitter', 'Continuer la saisie').then(o => { S.demande = false; if (o) { E = null; location.hash = vers; } }); }
  return true;
};
addEventListener('beforeunload', e => { if (E?.sale) e.preventDefault(); });
return { page, de, branche: () => $('#insc') ? brancheInvite() : $('#cnx') || $('#esync') ? brancheCompte() : $('#form') ? branche() : $('#exp') ? brancheSauve() : 0, ditSync, brancheVin, bloque, etoiles, coeur, photosVin, stockVin, degVin, dit, I2: { MOD, APP } };
};
