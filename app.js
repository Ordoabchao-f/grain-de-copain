(() => {
'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');
const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
const petit = () => innerWidth <= 760;
const D = window.Donnees, DOM = D.CARTE, VIN = D.TOUT, CAVE = () => VIN.filter(v => v.q > 0);
const TY = { r: 'Rouge', b: 'Blanc', s: 'Rosé', a: 'Autre' };
const now = new Date(), Y = now.getFullYear(), Y0 = Y - 2, N = 15, pc = y => Math.max(0, Math.min(100, (y - Y0) / N * 100));
const NOW = pc(Y + (now.getMonth() + now.getDate() / 31) / 12);
const statut = v => v.z == null ? 'fixer' : v.z < Y ? 'passe' : (v.a ?? 0) > Y ? 'tot' : v.z === Y ? 'vite' : 'point';
const ORD = { passe: 0, vite: 1, point: 2, tot: 3, fixer: 4 }, STX = { passe: 'garde dépassée', vite: 'à boire vite', point: 'à point', tot: 'à attendre', fixer: 'garde à fixer' };
const btl = l => l.reduce((a, v) => a + v.q, 0), deDom = d => VIN.filter(v => v.d === d);
const mill = m => /\d/.test(m) ? m : 'millésime à vérifier';
const eur = p => p.toLocaleString('fr-FR', { minimumFractionDigits: p % 1 ? 2 : 0 }) + ' €';
const maj1 = x => x.charAt(0).toUpperCase() + x.slice(1);
const det = (v, ...x) => [TY[v.t], v.q || /\d/.test(v.m) ? mill(v.m) : '', ...x].filter(Boolean).map(esc).join(', ');
const vig = v => v.ph[0] ? `<img class="vig" data-ph="${v.ph[0]}" alt="" loading="lazy">` : '';

// ---------- dessins
const P = { c: '<circle cx="10" cy="10" r="8"/>', s: '<path d="M3 3h14v14H3z"/>', t: '<path d="M10 1.500L19 17H1z"/>', v: '<path d="M10 18.500L19 3H1z"/>', d: '<path d="M10 .5L18.500 10 10 19.500 1.500 10z"/>', x: '<path d="M7 1h6v6h6v6h-6v6H7v-6H1V7h6z"/>' };
const D2 = { c: 'M2 10a8 8 0 1 0 16 0a8 8 0 1 0-16 0', s: 'M3 3h14v14H3z', t: 'M10 1.500L19 17H1z', v: 'M10 18.500L19 3H1z', d: 'M10 .5L18.500 10 10 19.500 1.500 10z', x: 'M7 1h6v6h6v6h-6v6H7v-6H1V7h6z' };
const forme = (r, z = 16) => REGIONS[r] ? `<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 20 20" fill="${REGIONS[r].c}">${P[REGIONS[r].f]}</svg>` : '';
const pas = (t, z = 16) => TY[t] ? `<span class="pas ${t}" aria-hidden="true" style="width:${z}px;height:${z}px"></span>` : `<span aria-hidden="true" style="width:${z}px"></span>`;
const ic = (d, z = 20) => `<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = { loupe: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', croix: '<path d="M6 6l12 12M18 6L6 18"/>', fl: '<path d="M9 5l7 7-7 7"/>', bot: '<path d="M10 2h4v6c0 2 2 3 2 5v9H8v-9c0-2 2-3 2-5z"/>', carte: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z M9 4v14 M15 6v14"/>', plus: '<path d="M12 5v14M5 12h14"/>', moins: '<path d="M5 12h14"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', route: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>' };
const chev = ic(I.fl, 18);
// Europe hors France : régions et appellations du registre européen
const EUR = window.EUROPE || {}, erg = (p, r) => EUR[p]?.find(x => x.n === r), dessinE = (x, z = 18) => `<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 20 20" fill="${x.c}" stroke="#16282c" stroke-width=".8">${P[x.f]}</svg>`;
const LOIN = ['Canaries', 'Madère', 'Açores', 'Hawaï'], boite = l => [Math.min(...l.map(b => b[0])), Math.min(...l.map(b => b[1])), Math.max(...l.map(b => b[2])), Math.max(...l.map(b => b[3]))], nf = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const EST = new Set([...Object.keys(EUR).filter(p => !window.SOURCES?.[p]), 'CH', 'GB', 'MD', 'RS', 'MK', 'UA', 'ME', 'BA', 'FR']);

// ---------- recherche : sans accents, tolère une petite faute
const norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'«»]/g, ' ');
const proche = (a, b) => {
  if (b.includes(a)) return true;
  if (a.length < 4 || /\d/.test(a)) return false;
  const max = a.length > 7 ? 2 : 1;
  for (const L of [a.length - 1, a.length, a.length + 1]) {
    const c = b.slice(0, L); let p = Array.from({ length: c.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= c.length; j++) n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] === c[j - 1] ? 0 : 1)); p = n; }
    if (p[c.length] <= max) return true;
  }
  return false;
};
const trouve = (q, h) => { h = norm(h); const m = h.split(/[^a-z0-9]+/); return norm(q).split(/\s+/).filter(Boolean).every(w => h.includes(w) || m.some(x => proche(w, x))); };
const par = x => x.u ? 'par ' + x.par : '';
const txtV = v => [v.par, v.n, v.d?.n, v.d?.r, v.d?.v, TY[v.t], v.m, v.note, ...v.ds.map(x => x.note + ' ' + x.ou), v.c ? 'coup de cœur' : '', v.q ? STX[statut(v)] : ''].join(' ');
const txtD = d => [d.n, d.v, d.r, PAYS[d.p]?.n, d.avis, d.par, ...d.avec.map(x => x.par + ' ' + x.avis)].join(' ');

// ---------- morceaux de page
const h = (r) => '#/' + r.map(encodeURIComponent).join('/');
const lien = { pays: p => h(['pays', p]), region: (...r) => h(['region', ...r.filter(Boolean)]), dom: d => h(['domaine', d.id]), vin: v => h(['vin', String(v.i)]) };
const lienReg = d => REGIONS[d.r] ? lien.region(d.r) : h(['pays', d.p, d.r]);
const haut = (fil, retour) => `<div class="haut"><nav class="fil" aria-label="Fil d’Ariane">${fil.map(([n, u]) => u ? `<a href="${u}">${esc(n)}</a><span class="mut" aria-hidden="true">/</span>` : `<span class="mut" aria-current="page">${esc(n)}</span>`).join('')}</nav><a class="rond" href="#/recherche" aria-label="Rechercher">${ic(I.loupe)}</a><a class="rond" href="${retour}" aria-label="Fermer et revenir">${ic(I.croix)}</a></div>`;
const champ = (id, ph, v = '') => `<label class="champ">${ic(I.loupe)}<input id="${id}" type="search" autocomplete="off" aria-label="Rechercher" placeholder="${ph}" value="${esc(v)}"></label>`;
const ligDom = d => { const n = btl(deDom(d)); return `<a class="ligne" href="${lien.dom(d)}"><span><b>${esc(d.n)}</b><small>${esc(d.v)}</small></span><span class="mut">${n || !d.u ? pl(n, 'bouteille') : esc(par(d))}</span>${chev}</a>`; };
const ligVin = v => `<a class="ligne" href="${lien.vin(v)}">${pas(v.t).replace('<span', '<i').replace('</span>', '</i>')}<span><b>${esc(v.n)}</b><small>${det(v, v.d.n, par(v))}</small></span>${vig(v)}${v.q ? `<b>×${v.q}</b>` : v.k ? `<b>${v.k}/5</b>` : ''}</a>`;
const cepages = r => `<div class="bloc">${REGIONS[r].cep.map(([n, t, x]) => `<div class="cep">${pas(t)}<b>${n}</b><span>${x}</span></div>`).join('')}</div>`;
const terroir = r => `<p><span class="mut pt">Sols</span><br>${REGIONS[r].sol}</p><p><span class="mut pt">Climat</span><br>${REGIONS[r].cli}</p>`;
const styles = r => `<table><thead><tr><th scope="col">Style</th><th scope="col">En bouche</th><th scope="col">À table</th><th scope="col">Garde</th></tr></thead><tbody>${REGIONS[r].st.map(([n, t, a, b, g]) => `<tr><td><span class="n">${pas(t)}<span><b>${n}</b><small>${t === 'a' ? (/ulles|rioche|omme|raie|Vineux/.test(a) && !/oux/.test(a) ? 'Bulles' : /oux/.test(a) ? 'Doux' : 'Autre') : TY[t]}</small></span></span></td><td>${a}</td><td data-l="À table">${b}</td><td data-l="Garde">${g}</td></tr>`).join('')}</tbody></table>`;
const axe = v => {
  const s = statut(v);
  if (s === 'fixer') return '<div class="ax"><span class="txt f">Garde à fixer</span></div>';
  if (s === 'passe') return `<div class="ax"><span class="txt">Garde dépassée depuis ${v.z}</span></div>`;
  const a = pc(v.a ?? Y0), z = pc(v.z + 1), t = v.a == null ? `jusqu’à ${v.z}` : `${v.a} à ${v.z}`, large = (z - a) / 100 * (petit() ? innerWidth - 40 : 440) > (petit() ? 112 : 96) && s !== 'vite';
  return `<div class="ax"><span class="bar ${s}" style="left:${a}%;width:${z - a}%">${large ? t : `<em>${t}</em>`}</span></div>`;
};
const frise = v => `<a class="frise" href="${lien.vin(v)}"><span class="q">${pas(v.t, petit() ? 20 : 16)}<span><b>${esc(v.n)}</b><small>${det(v, v.d.n)}</small></span>${vig(v)}<b>×${v.q}</b></span>${axe(v)}</a>`;
const annees = () => { const k = petit() ? 4 : 2; return `<div class="ans" aria-hidden="true"><i></i><div>${Array.from({ length: N }, (_, i) => Y0 + i).filter(y => (y - Y) % k === 0 && y < Y0 + N - 1).map(y => `<span class="${y === Y ? 'on' : ''}" style="left:${pc(y)}%">${y}</span>`).join('')}</div></div>`; };
const GR = [['passe', 'Garde dépassée', 'Dépassés', 'À ouvrir sans attendre'], ['vite', `À boire en ${Y}`, 'À boire vite', 'Dernière année conseillée'], ['point', 'Prêts à boire', 'Prêts', 'La fin de garde la plus proche en premier'], ['tot', 'À venir', 'À venir', 'La date d’ouverture la plus proche en premier'], ['fixer', 'Garde à fixer', 'À fixer', '']];
const legF = '<div class="leg"><span><i class="vite"></i>À boire vite</span><span><i class="point"></i>À point</span><span><i class="tot"></i>Trop tôt</span></div>';

const S2 = Saisie({ $, $$, D, esc, pl, ic, I, haut, h, lien, petit, TY, norm, pas, placer: (...a) => placer(...a) });

// ---------- pages
const nbR = r => DOM.filter(d => d.r === r).length;
const pages = {
  accueil() {
    const urg = CAVE().filter(v => /passe|vite/.test(statut(v))), ps = [...new Set(DOM.map(d => d.p))].sort((a, b) => DOM.filter(d => d.p === b).length - DOM.filter(d => d.p === a).length);
    const autres = Object.keys(PAYS).filter(p => !ps.includes(p)).sort((a, b) => PAYS[a].n.localeCompare(PAYS[b].n, 'fr'));
    return { l: 400, html: `<div><h1>Grain de copain</h1><p class="devise">Savoir boire avec un grain de copain</p></div><div class="haut">${champ('q', 'Domaine, vin, village, région')}</div><div id="res" class="bloc" style="gap:20px">${{ visiteur: `<a class="alerte" href="#/compte"><span>Se connecter pour voir les fiches des copains et ma cave</span>${chev}</a>`, nuage: !D.DOM.length ? `<section class="avis bloc"><h2>${DOM.length ? 'À toi de jouer' : 'Ton compte est vide'}</h2><p>${DOM.length ? 'La carte montre les fiches des copains. Ajoute un vin que tu as aimé, ou reprends une copie de sauvegarde.' : 'Commence par un vin que tu as aimé, ou reprends une copie de sauvegarde.'}</p><div class="puces"><a class="puce fort" href="#/ajouter">Ajouter un vin</a><a class="puce" href="#/sauvegarde">Reprendre une copie</a></div></section>` : D.etat.sync === 'connexion' ? `<a class="alerte" href="#/compte"><span>Reconnecte-toi pour synchroniser tes fiches</span>${chev}</a>` : '' }[D.etat.mode] || ''}
      <div class="lignes">${ps.map(p => `<a class="ligne" href="${lien.pays(p)}"><span><b>${PAYS[p].n}</b></span><span class="mut">${pl(DOM.filter(d => d.p === p).length, 'domaine')}</span>${chev}</a>`).join('')}</div>
      ${urg.length ? `<a class="alerte" href="#/cave">${ic(I.bot, 24)}<span>${pl(btl(urg), 'bouteille')} à ouvrir sans tarder</span>${chev}</a>` : ''}
      <a class="ligne" href="#/top" style="border-top:1px solid var(--line)"><span><b>Les 10 plus grands producteurs</b><small>Classement mondial 2025</small></span>${chev}</a>
      ${[['À découvrir en Europe', p => EST.has(p)], ['Dans le reste du monde', p => !EST.has(p)]].map(([t, f]) => `<section class="bloc"><h2>${t}</h2><div class="deux">${autres.filter(f).map(p => `<a href="${lien.pays(p)}">${PAYS[p].n}</a>`).join('')}</div></section>`).join('')}${D.etat.mode === 'nuage' ? `<a class="ligne" href="#/compte" style="border-top:1px solid var(--line)"><span><b>Mon compte</b><small id="petitsync">${S2.ditSync()}</small></span>${chev}</a>` : ''}<a class="ligne" href="#/sauvegarde" style="border-top:1px solid var(--line)"><span><b>Sauvegarde</b><small>Garder une copie de mes fiches et photos</small></span>${chev}</a></div>` };
  },
  top() {
    const T = TOP10.l, s = T.reduce((a, x) => a + x[1], 0);
    return { l: 560, html: `${haut([['Monde', '#/'], ['Top 10']], '#/')}<div class="bloc"><h1>Les 10 plus grands producteurs</h1><p>À eux dix, ils font environ ${Math.round(s / TOP10.monde * 100)} % du vin mondial. Volumes en millions d’hectolitres.</p></div>
      <ol class="top">${T.map(([p, a, b], i) => `<li><a href="${lien.pays(p)}"><b class="rg">${i + 1}</b><span class="nm"><b>${PAYS[p].n}</b><small>${Math.round(a / TOP10.monde * 100)} % du monde</small></span><span class="br"><i style="width:${a / T[0][1] * 100}%"></i><b>${nf(a)}</b></span><small class="es">2026 : ${nf(b)} ${b > a ? '▲' : '▼'}</small></a></li>`).join('')}</ol>
      <p class="mut pt">Barres : production 2025. La ligne « 2026 » est une première estimation, ▲ en hausse, ▼ en baisse. Source : OIV, mai et novembre 2026.</p>` };
  },
  pays(p, reg, app) {
    const A = PAYS[p]; if (!A) return pages.accueil();
    const mr = MONDE_R.filter(r => r[0] === p), ds = DOM.filter(d => d.p === p), f = haut([['Monde', '#/'], [A.n]], '#/');
    if (p === 'FR') {
      const mi = Object.keys(REGIONS).filter(nbR).sort((a, b) => nbR(b) - nbR(a)), au = Object.keys(REGIONS).filter(r => !nbR(r)).sort((a, b) => a.localeCompare(b, 'fr'));
      return { l: 400, p, html: `${f}<h1>France</h1><div class="lignes">${mi.map(r => `<a class="ligne" href="${lien.region(r)}">${forme(r, 18)}<span><b>${r}</b></span><span class="mut">${pl(nbR(r), 'domaine')}</span>${chev}</a>`).join('')}</div>${ds.some(d => !REGIONS[d.r]) ? `<section class="bloc"><h2>Autres domaines</h2><div class="lignes">${ds.filter(d => !REGIONS[d.r]).map(ligDom).join('')}</div></section>` : ''}<section class="bloc"><h2>À découvrir</h2><div class="deux">${au.map(r => `<a href="${lien.region(r)}">${forme(r)}${r}</a>`).join('')}</div></section>` };
    }
    if (EUR[p]) {
      const X = erg(p, reg), k = p + '|';
      if (!X) return { l: 400, p, b: boite(EUR[p].filter(r => !LOIN.includes(r.n)).map(r => r.b)), html: `${f}<h1>${A.n}</h1>${ds.length ? `<section class="bloc"><h2>${D.etat.mode === 'nuage' ? 'Nos domaines' : 'Mes domaines'}</h2><div class="lignes">${ds.map(ligDom).join('')}</div></section>` : ''}<section class="bloc"><h2>Régions</h2><div class="lignes">${EUR[p].map(r => `<a class="ligne" href="${h(['pays', p, r.n])}">${dessinE(r)}<span><b>${esc(r.n)}</b><small>${r.cep}</small></span>${chev}</a>`).join('')}</div></section>` };
      const Z = X.a.find(q => q[0] === app), src = window.SOURCES?.[p] || ['appellation', 'Contours à l’échelle des communes. Registre européen, novembre 2021.'];
      return { l: 400, p, er: X.n, b: Z ? Z[5] : X.b, app: Z ? k + Z[0] : '', html: `${haut([['Monde', '#/'], [A.n, lien.pays(p)], [X.n]], lien.pays(p))}<div class="titre">${dessinE(X, 26)}<h1>${esc(X.n)}</h1></div><p>${esc(X.txt)}</p><div class="cep">${pas(X.t)}<b>${X.cep}</b></div>${ds.some(d => d.r === X.n) ? `<section class="bloc"><h2>${D.etat.mode === 'nuage' ? 'Nos domaines' : 'Mes domaines'}</h2><div class="lignes">${ds.filter(d => d.r === X.n).map(ligDom).join('')}</div></section>` : ''}
        <section class="bloc"><h2>${pl(X.a.length, src[0])}</h2><div class="lignes">${[...X.a].sort((x, y) => x[0].localeCompare(y[0], 'fr')).map(q => `<a class="ligne" href="${h(['pays', p, X.n, q[0]])}" ${q === Z ? 'aria-current="true"' : ''}><span><b>${esc(q[0])}</b>${q[4] ? '<small>Très étendue</small>' : q[6] ? '<small>Situé au village, sans contour</small>' : ''}</span>${chev}</a>`).join('')}</div></section><p class="mut pt">La vigne n’occupe qu’une partie de la zone colorée. ${src[1]}</p>` };
    }
    const sel = mr.find(r => r[1] === reg);
    return { l: 400, p, vue: sel ? [sel[2], sel[3], 6.2] : null, html: `${f}<h1>${A.n}</h1>${ds.length ? `<section class="bloc"><h2>${D.etat.mode === 'nuage' ? 'Nos domaines' : 'Mes domaines'}</h2><div class="lignes">${ds.map(ligDom).join('')}</div></section>` : ''}<section class="bloc"><h2>Grandes régions</h2><div class="lignes">${mr.map(r => `<a class="ligne" href="${h(['pays', p, r[1]])}" ${r === sel ? 'aria-current="true" style="background:var(--soft);margin:0 -12px;padding:10px 12px;border-radius:12px"' : ''}>${pas(r[5]).replace('<span', '<i').replace('</span>', '</i>')}<span><b>${r[1]}</b><small>${TY[r[5]]}, ${r[4]}</small><small style="color:var(--ink);padding-top:3px">${r[6]}</small></span></a>`).join('')}</div></section>` };
  },
  region(r, s, a) {
    const R = REGIONS[r]; if (!R) return pages.pays('FR');
    const L = SECTEURS[r] || [], X = L.find(q => q.n === s), carre = c => `<span class="car" style="background:${c}" aria-hidden="true"></span>`;
    if (X) {
      const A = X.a.find(q => q[0] === a);
      return { l: 400, p: 'FR', r, b: A ? null : X.b, vue: A ? [A[1], A[2], Math.max(11.6, A[3] + 1.2)] : null, app: A?.[0], sect: X.n, html: `${haut([['France', lien.pays('FR')], [r, lien.region(r)], [X.n]], lien.region(r))}<div class="titre">${carre(X.c)}<h1>${X.n}</h1></div>
        ${X.a.length ? `<section class="bloc"><h2>${pl(X.a.length, 'appellation')}</h2><div class="lignes">${[...X.a].sort((x, y) => x[0].localeCompare(y[0], 'fr')).map(q => `<a class="ligne" href="${lien.region(r, s, q[0])}" ${q === A ? 'aria-current="true"' : ''}><span><b>${esc(q[0])}</b></span>${chev}</a>`).join('')}</div></section>` : '<p>Ce secteur produit sous l’appellation régionale. Les communes principales sont sur la carte.</p>'}<a class="puce" href="${lien.region(r)}">Repères et styles, ${r}</a>` };
    }
    const secteurs = L.length ? `<section class="bloc"><h2>Secteurs</h2><div class="deux">${L.map(q => `<a href="${lien.region(r, q.n)}">${carre(q.c)}<span>${q.n}${q.a.length ? `<small>${pl(q.a.length, 'appellation')}</small>` : ''}</span></a>`).join('')}</div>${r === 'Champagne' ? '<p class="mut pt">Contours à l’échelle des communes. Le découpage en secteurs est approximatif.</p>' : ''}</section>` : '';
    const ds = DOM.filter(d => d.r === r), n = btl(VIN.filter(v => v.d.r === r));
    return { l: 620, p: 'FR', r, b: L.length ? [Math.min(...L.map(q => q.b[0])), Math.min(...L.map(q => q.b[1])), Math.max(...L.map(q => q.b[2])), Math.max(...L.map(q => q.b[3]))] : null, vue: L.length ? null : R.vue, html: `${haut([['Monde', '#/'], ['France', lien.pays('FR')], [r]], lien.pays('FR'))}<div><div class="titre">${forme(r, 26)}<h1>${r}</h1></div><p class="mut" style="padding-top:6px">${ds.length ? `${pl(ds.length, 'domaine')}, ${pl(n, 'bouteille')} en cave` : 'Aucun domaine pour le moment'}</p></div>
      ${secteurs}
      <div class="cols">${ds.length ? `<section class="bloc"><h2>${D.etat.mode === 'nuage' ? 'Nos domaines' : 'Mes domaines'}</h2><div class="lignes">${ds.map(ligDom).join('')}</div></section><div class="bloc" style="gap:22px"><section class="bloc"><h2>Cépages</h2>${cepages(r)}</section><section class="bloc"><h2>Terroir</h2>${terroir(r)}</section></div>` : `<section class="bloc"><h2>Cépages</h2>${cepages(r)}</section><section class="bloc"><h2>Terroir</h2>${terroir(r)}</section>`}</div>
      <section class="bloc"><h2>Les styles de vin</h2>${styles(r)}<p class="mut pt">Les durées de garde sont des ordres de grandeur, à ajuster selon le millésime et le producteur.</p></section>` };
  },
  domaine(id) {
    const d = D.domaine(id); if (!d) return pages.accueil();
    const vs = deDom(d).sort(tri), R = REGIONS[d.r], S = R?.st[d.s], M = !R && ((e => e && ['', '', 0, 0, e.cep, '', e.txt])(erg(d.p, d.r)) || (window.MONDE_ANCIEN || MONDE_R).find(m => m[0] === d.p && m[1] === d.r)), cv = vs.filter(v => v.q), moi = !d.u, sig = v => v.u ? par(v) : '', gt = vs.filter(v => !v.q && !v.u).sort((a, b) => b.k - a.k || b.c - a.c || a.n.localeCompare(b.n, 'fr')), ch = vs.filter(v => v.u).sort((a, b) => b.k - a.k || b.c - a.c || a.n.localeCompare(b.n, 'fr')), ligne = v => `<a class="ligne" href="${lien.vin(v)}">${pas(v.t).replace('<span', '<i').replace('</span>', '</i>')}<span><b>${esc(v.n)}</b><small>${det(v, v.q ? STX[statut(v)] : '', v.q && v.k ? v.k + '/5' : '', v.c ? 'coup de cœur' : '', v.px ? eur(v.px) : '', sig(v))}</small>${v.note ? `<small style="color:var(--ink)">${esc(v.note)}</small>` : ''}</span>${vig(v)}${v.q ? `<b>×${v.q}</b>` : v.k ? `<b>${v.k}/5</b>` : ''}</a>`;
    return { l: 760, p: d.p, vue: [d.x[0], d.x[1], 12.2], d, html: `${haut([[PAYS[d.p].n, lien.pays(d.p)], [d.r, lienReg(d)], [d.n]], lienReg(d))}<div class="titre" style="flex-wrap:wrap"><div style="flex:1;min-width:220px"><h1>${esc(d.n)}</h1><p class="mut" style="padding-top:6px">${[d.v, d.r].filter(Boolean).map(esc).join(', ')}</p>${moi ? S2.etoiles(d.k) : ''}</div><div class="puces"><a class="puce fort" href="${h(['ajouter', 'gouter', d.id])}">${ic(I.plus)}Ajouter un vin</a>${moi ? `<a class="puce" href="${h(['modifier', 'domaine', d.id])}">${ic(S2.I2.MOD)}Modifier</a>` : ''}<a class="puce" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent([d.n, d.v].filter(Boolean).join(', '))}">${ic(I.route)}Itinéraire</a></div></div>
      ${[d, ...d.avec].filter(x => x.avis || (x.u && x.k)).map(x => `<section class="avis bloc"><h2>${x.u ? `L’avis ${esc(S2.de(x.par))}` : 'Mon avis'}</h2>${x.u ? S2.etoiles(x.k) : ''}${x.avis ? `<p>${esc(x.avis)}</p>` : ''}</section>`).join('')}
      <div class="cols">${moi ? `<section class="bloc"><h2>Dans ma cave</h2>${cv.length ? `<p>${pl(btl(cv), 'bouteille')}</p><div class="lignes">${cv.map(ligne).join('')}</div>` : '<p>Aucune bouteille de ce domaine.</p>'}</section>` : ''}${gt.length ? `<section class="bloc"><h2>Goûtés, sans bouteille en cave</h2><div class="lignes">${gt.map(ligne).join('')}</div></section>` : ''}${ch.length ? `<section class="bloc"><h2>Goûtés par les copains</h2><div class="lignes">${ch.map(ligne).join('')}</div></section>` : ''}</div>
      <section class="bloc" style="border-top:1px solid var(--line);padding-top:18px"><h2>Repères de la région</h2>${R ? `<div class="cols"><div class="bloc">${S ? `<div class="avis"><div class="cep">${pas(S[1])}<b>${S[0]}</b></div><p style="font-size:16px;padding-top:6px">${S[2]}. À table : ${S[3].toLowerCase()}. Garde ${S[4]}.</p></div>` : ''}<a class="puce" href="${lien.region(d.r)}">Tous les styles, ${d.r}</a></div><div class="bloc">${cepages(d.r)}${terroir(d.r)}</div></div>` : M ? `<p><b>${M[4]}</b><br>${M[6]}</p>` : ''}</section>` };
  },
  vin(i) {
    const v = VIN.find(x => x.id === i || x.id === 'v' + i); if (!v) return pages.cave();
    const d = v.d, s = statut(v);
    return { l: 760, p: d.p, vue: [d.x[0], d.x[1], 12.2], d, vin: v.id, html: `${haut([[d.r, lienReg(d)], [d.n, lien.dom(d)], ['Vin']], lien.dom(d))}<div class="fvin">${S2.photosVin(v)}<div class="bloc" style="gap:20px"><div class="bloc"><h1>${esc(v.n)}</h1><a href="${lien.dom(d)}" style="color:var(--acc);font-weight:600">${[d.n, d.v].filter(Boolean).map(esc).join(', ')}</a>${det(v) ? `<div class="cep">${pas(v.t, 18)}<b>${det(v)}</b></div>` : ''}${v.px ? `<p>${eur(v.px)} la bouteille</p>` : ''}${v.u ? `<p><b>Fiche ${esc(S2.de(v.par))}</b></p>${v.z ? `<p>À boire ${v.a ? `entre ${v.a} et ${v.z}` : `jusqu’en ${v.z}`}.</p>` : ''}` : ''}</div>
      ${v.u ? `<div class="puces"><a class="puce fort" href="${h(['ajouter', 'gouter', d.id])}">${ic(I.plus)}Je l’ai goûté aussi</a></div>` : `<div class="puces"><a class="puce fort" href="${h(['ouvrir', v.id])}">${v.q ? `${ic(I.bot)}J’ai ouvert une bouteille` : `${ic(I.plus)}Nouvelle dégustation`}</a><a class="puce" href="${h(['modifier', 'vin', v.id])}">${ic(S2.I2.MOD)}Modifier</a></div>
      <section class="bloc"><h2>Dans ma cave</h2>${S2.stockVin(v)}${v.q ? `<p>${maj1(STX[s])}.</p>${s === 'fixer' ? '' : annees().replace('<i></i>', '')}<div style="--now:${NOW}%;display:flex">${axe(v)}</div>${v.z != null ? `<p class="mut pt">${v.e ? 'Période de garde estimée.' : 'Période de garde tirée de mes notes de dégustation.'}</p>` : ''}` : ''}</section>`}
      ${v.verif ? `<p style="color:var(--warn);font-weight:600">${esc(v.verif)}</p>` : ''}</div></div>${S2.degVin(v)}` };
  },
  ajouter: (...r) => S2.page('ajouter', ...r), modifier: (...r) => S2.page('modifier', ...r) || pages.accueil(), ouvrir: (...r) => S2.page('ouvrir', ...r) || pages.cave(), sauvegarde: () => S2.page('sauvegarde'), compte: () => S2.page('compte'), invitation: c => S2.page('invitation', c),
  cave() {
    if (D.etat.mode === 'visiteur') return S2.page('compte');
    const regs = [...new Set(CAVE().map(v => v.d.r))]; if (F.r && !regs.includes(F.r)) F.r = '';
    return { l: 880, plein: 1, html: `<div class="titre" style="justify-content:space-between;flex-wrap:wrap"><h1>Ma cave</h1><a class="puce" href="#/ajouter/cave">${ic(I.plus)}Ajouter des bouteilles</a></div><div class="colle"><div class="haut">${champ('qc', petit() ? 'Chercher' : 'Vin, domaine, région, année', F.q)}<select id="fr" aria-label="Région" ${petit() ? 'style="max-width:135px"' : ''}><option value="">${petit() ? 'Région' : 'Toutes les régions'}</option>${regs.map(r => `<option ${F.r === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>
      <div class="puces t"><button type="button" class="puce tous" data-t="">Tous</button>${Object.keys(TY).map(t => `<button type="button" class="puce" data-t="${t}"><i>${pas(t, 15)}</i>${TY[t]}</button>`).join('')}</div>
      <div class="puces m" role="group" aria-label="Moment de consommation">${GR.filter(g => CAVE().some(v => statut(v) === g[0])).map(g => `<button type="button" class="puce" data-s="${g[0]}"><i class="${g[0]}"></i>${g[2]}<small></small></button>`).join('')}</div>
      <div class="haut" style="flex-wrap:wrap;min-height:0;gap:8px 20px"><p id="nb" aria-live="polite" style="font-weight:600;white-space:nowrap"></p></div>${petit() ? '' : annees()}</div><div id="liste" class="frises" style="--now:${NOW}%"></div>` };
  }
};
const tri = (a, b) => { const s = statut(a), o = ORD[s] - ORD[statut(b)]; return o || (s === 'tot' ? (a.a - b.a || a.z - b.z) : (a.z ?? 0) - (b.z ?? 0)) || a.n.localeCompare(b.n, 'fr'); };
const F = { q: '', t: '', r: '', s: '' };
const brancheCave = () => {
  const go = () => {
    const tous = CAVE().filter(v => (!F.t || v.t === F.t) && (!F.r || v.d.r === F.r) && (!F.q.trim() || trouve(F.q, txtV(v)))).sort(tri), l = tous.filter(v => !F.s || statut(v) === F.s);
    $('#nb').textContent = `${pl(l.length, 'vin')}, ${pl(btl(l), 'bouteille')}`;
    $('#liste').innerHTML = GR.map(([s, t, , d]) => { const m = l.filter(v => statut(v) === s); return m.length ? `<section class="moment"><div class="mt"><i class="${s}"></i><h2>${t}</h2><span>${pl(btl(m), 'bouteille')}</span>${d ? `<small>${d}</small>` : ''}</div>${m.map(frise).join('')}</section>` : ''; }).join('') || `<p class="vide">${CAVE().length ? 'Aucun vin ne correspond. Essaie un autre mot ou enlève un filtre.' : 'Ta cave est vide. Ajoute une première bouteille : une photo de l’étiquette et la quantité suffisent.'}</p>`; D.montre($('#liste'));
    $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === F.t));
    $$('[data-s]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.s === F.s); $('small', b).textContent = btl(tous.filter(v => statut(v) === b.dataset.s)); });
  };
  $('#qc').oninput = e => { F.q = e.target.value; go(); };
  $('#fr').onchange = e => { F.r = e.target.value; go(); };
  $$('[data-s]').forEach(b => b.onclick = () => { F.s = F.s === b.dataset.s ? '' : b.dataset.s; go(); });
  $$('[data-t]').forEach(b => b.onclick = () => { F.t = F.t === b.dataset.t ? '' : b.dataset.t; go(); });
  go();
};
const brancheAccueil = () => {
  const res = $('#res'), base = res.innerHTML;
  $('#q').oninput = e => {
    const q = e.target.value.trim(); if (!q) { res.innerHTML = base; return; }
    const ds = DOM.filter(d => trouve(q, txtD(d))), tv = VIN.filter(v => trouve(q, txtV(v))), vs = tv.filter(v => v.q).sort(tri), vg = tv.filter(v => !v.q);
    const rs = Object.keys(REGIONS).filter(r => trouve(q, r + ' ' + REGIONS[r].cep.map(c => c[0]).join(' ') + ' ' + REGIONS[r].st.map(c => c[0]).join(' ')));
    const ms = MONDE_R.filter(r => trouve(q, r[1] + ' ' + r[4] + ' ' + PAYS[r[0]].n + ' ' + r[6]));
    const as = Object.entries(SECTEURS).flatMap(([r, L]) => L.flatMap(q => [[q.n, r, lien.region(r, q.n), r], ...q.a.map(x => [x[0], q.n, lien.region(r, q.n, x[0]), r])])).filter(x => trouve(q, x[0])).sort((x, y) => norm(y[0]).startsWith(norm(q)) - norm(x[0]).startsWith(norm(q))).slice(0, 12);
    const ea = Object.entries(EUR).flatMap(([p, L]) => L.flatMap(r => [[r.n, PAYS[p].n + ', ' + r.cep, h(['pays', p, r.n]), r, r.cep + ' ' + PAYS[p].n], ...r.a.map(x => [x[0], r.n + ', ' + PAYS[p].n, h(['pays', p, r.n, x[0]]), r, ''])])).filter(x => trouve(q, x[0] + ' ' + x[4])).sort((x, y) => norm(y[0]).startsWith(norm(q)) - norm(x[0]).startsWith(norm(q))).slice(0, 14);
    const pa = Object.entries(PAYS).filter(([, A]) => trouve(q, A.n));
    const s = (t, l) => l.length ? `<section class="bloc"><h2>${t}</h2><div class="lignes">${l.join('')}</div></section>` : '';
    res.innerHTML = s('Domaines', ds.map(ligDom)) + s('Pays', pa.map(([k, A]) => `<a class="ligne" href="${lien.pays(k)}"><span><b>${A.n}</b></span>${chev}</a>`)) + s(`Dans ma cave, ${pl(vs.length, 'vin')}`, vs.map(ligVin)) + s(`Goûtés, ${pl(vg.filter(v => !v.u).length, 'vin')}`, vg.filter(v => !v.u).map(ligVin)) + s(`Chez les copains, ${pl(vg.filter(v => v.u).length, 'vin')}`, vg.filter(v => v.u).map(ligVin)) + s('Régions de France', rs.map(r => `<a class="ligne" href="${lien.region(r)}">${forme(r, 18)}<span><b>${r}</b></span>${chev}</a>`)) + s('Secteurs et appellations', as.map(x => `<a class="ligne" href="${x[2]}">${forme(x[3], 18)}<span><b>${esc(x[0])}</b><small>${x[1]}</small></span>${chev}</a>`)) + s('Vignobles du monde', ea.map(x => `<a class="ligne" href="${x[2]}">${dessinE(x[3])}<span><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span>${chev}</a>`)) + s('Régions du monde', ms.map(r => `<a class="ligne" href="${h(['pays', r[0], r[1]])}"><span><b>${r[1]}</b><small>${PAYS[r[0]].n}, ${r[4]}</small></span>${chev}</a>`)) || '<p class="vide">Rien trouvé pour cette recherche.</p>'; D.montre(res);
  };
};

// ---------- carte
// un grand pays ouvert sur petit écran tient à faible zoom : ses régions s’affichent quand même
const seuil = () => courant.p && courant.p !== 'FR' && EUR[courant.p] ? 1.3 : 3.2;
const ZONES = { type: 'FeatureCollection', features: [window.EU_ZONES, window.MO_ZONES].flatMap(z => z ? JSON.parse(z).features : []) };
let map, sec, sat = false, courant = {};

const zone = () => petit() ? { w: innerWidth, h: $('#carte').clientHeight } : { w: innerWidth - (courant.l || 400) - 48, h: innerHeight };
const adj = () => { const z = zone(); return Math.min(.4, Math.log2(Math.min(z.w / (petit() ? 690 : 1000), z.h / (petit() ? 640 : 850)))); };
const pad = () => petit() ? { left: 0, right: 0, top: 0, bottom: 20 } : { left: (courant.l || 400) + 24, right: 0, top: 0, bottom: 0 };
const zGlobe = lat => { const z = zone(); return Math.log2(Math.PI * 1.04 * Math.min(z.w, z.h) / 512) + Math.log2(Math.cos(lat * Math.PI / 180)); };
const va = (instant) => {
  if (!map && !sec) return;
  let v = courant.vue || (courant.p && !courant.b && PAYS[courant.p].v);
  if (courant.b) { const [x0, y0, x1, y1] = courant.b, my = l => Math.asinh(Math.tan(l * Math.PI / 180)) / (2 * Math.PI), z = zone(), m = petit() ? 40 : 110; v = [(x0 + x1) / 2, (y0 + y1) / 2, Math.min(12.5, Math.log2(Math.min((z.w - m) / ((x1 - x0) / 360 * 512), (z.h - m) / ((my(y1) - my(y0)) * 512)))) - adj()]; if (v[2] > 11) v[2] = Math.max(11.01, v[2] + adj()); }
  const o = v ? { center: [v[0], v[1]], zoom: Math.max(1, v[2] + (v[2] > 11 ? 0 : adj())), bearing: 0, pitch: 0 } : { center: [14, 34], zoom: zGlobe(34), bearing: 0, pitch: 0 };
  if (courant.garde) return;
  if (sec?.actif()) { sec.focus(courant.p); sec.va(o, pad(), instant); }
  if (!map) return;
  instant ? map.jumpTo({ ...o, padding: pad() }) : map.flyTo({ ...o, padding: pad(), duration: 1600 });
};
const initCarte = () => {
  if (!window.maplibregl) throw new Error('moteur absent');
  const S = (z, a, b) => ['step', ['zoom'], a, z, b], ink = '#16282c', halo = { 'text-halo-color': '#fff', 'text-halo-width': 1.8 };
  const miens = () => [...new Set(DOM.map(d => PAYS[d.p].i))], teinte = () => { const m = miens(), z0 = seuil() < 3 ? 1.3 : 3.3, o = Object.values(PAYS).map(p => p.i).filter(i => !m.includes(i)); return S(z0, ['match', ['get', 'i'], ...(m.length ? [m, '#ffffff'] : []), ...(o.length ? [o, '#b7a3df'] : []), '#f6f5fa'], '#f8f7fa'); }, geo = d => ({ type: 'geojson', data: d }), pts = l => geo({ type: 'FeatureCollection', features: l.map(([x, y, p]) => ({ type: 'Feature', properties: p, geometry: { type: 'Point', coordinates: [x, y] } })) });
  const nomsPays = () => pts(Object.entries(PAYS).filter(([k]) => !DOM.some(d => d.p === k)).map(([k, p]) => [...(k === 'US' ? [-119, 38] : p.v.slice(0, 2)), { n: p.n, k, i: TOP10.l.findIndex(t => t[0] === k) >>> 0 }]));
  const enBin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  maplibregl.addProtocol('police', async ({ url }) => {
    const [f, r] = decodeURIComponent(url.slice(9)).split('/'), n = (/Italic/.test(f) ? 'Italic' : /Bold/.test(f) ? 'Bold' : 'Regular');
    if (POLICES[n + '-' + r]) return { data: enBin(POLICES[n + '-' + r]) };
    try { const q = await fetch(`https://tiles.openfreemap.org/fonts/Noto%20Sans%20${n}/${r}.pbf`); if (q.ok) return { data: await q.arrayBuffer() }; } catch { /* hors connexion */ }
    return { data: new ArrayBuffer(0) };
  });
  const txt = (id, source, champ, font, size, min, max, col, plus = {}) => ({ id, type: 'symbol', source, minzoom: min, maxzoom: max, ...(plus.filter ? { filter: plus.filter } : {}), layout: { 'text-field': ['get', champ], 'text-font': ['Noto Sans ' + font], 'text-size': size, 'text-max-width': 9, ...plus.layout }, paint: { 'text-color': col, ...halo } });
  const icone = { 'text-padding': petit() ? 0 : 2, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': .75, 'text-justify': 'auto', 'icon-image': ['get', 'ic'], 'icon-size': .46, 'icon-allow-overlap': true };
  map = new maplibregl.Map({
    canvasContextAttributes: { antialias: true }, container: 'carte', minZoom: 0, maxZoom: 18, maxPitch: 0, dragRotate: false, attributionControl: false, center: [14, 34], zoom: 1.6,
    locale: { 'NavigationControl.ZoomIn': 'Agrandir', 'NavigationControl.ZoomOut': 'Réduire', 'AttributionControl.ToggleAttribution': 'Afficher les sources', 'Map.Title': 'Carte des vignobles' },
    style: {
      version: 8, projection: { type: 'globe' }, glyphs: 'police://{fontstack}/{range}', sprite: FOND.sprite,
      sources: {
        monde: geo(MONDE), dep: geo(DEPARTEMENTS), points: geo(POINTS), vignes: geo(VIGNES), parc: geo(PARCELLES), app: geo({ type: 'FeatureCollection', features: [] }), rivs: geo(RIVIERES), rtes: geo(ROUTES),
        villes: pts(VILLES.map(([n, x, y, z, p], i) => [x, y, { n, z, i }])),
        npays: nomsPays(),
        nreg: pts(Object.entries(REGIONS).map(([n, r]) => [...r.chip, { n, r: n, ic: n }])),
        nsec: pts(Object.entries(SECTEURS).flatMap(([r, l]) => l.map(q => [...q.x, { n: q.n, r, s: q.n, ic: 's|' + q.c }]))),
        napp: pts(Object.entries(SECTEURS).flatMap(([r, l]) => l.flatMap(q => q.a.filter(x => x[0] !== q.n && q.a.length > 1).map((x, i) => [x[1], x[2], { n: x[0], r, s: q.n, z: x[3], i }])))),
        nmon: pts(MONDE_R.map(r => [r[2], r[3], { n: r[1], p: r[0], ic: 't|' + r[5] }])),
        euz: geo(ZONES), eua: geo({ type: 'FeatureCollection', features: [] }),
        neur: pts(Object.entries(EUR).flatMap(([p, L]) => L.map(r => [...r.x, { n: r.n, p, ic: `e|${r.c}|${r.f}` }]))),
        neua: pts(Object.entries(EUR).flatMap(([p, L]) => L.flatMap(r => r.a.filter(x => x[0] !== r.n).map((x, i) => [x[1], x[2], { n: x[0], a: p + '|' + x[0], r: r.n, p, z: x[3], i: x[3], pt: x[6] || 0 }])))),
        ofm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenStreetMap, OpenMapTiles, OpenFreeMap' },
        sat: { type: 'raster', tileSize: 256, minzoom: 6, maxzoom: 19, bounds: [-5.6, 41.2, 9.8, 51.3], attribution: '© IGN', tiles: ['https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/jpeg&TILEMATRIX={z}&TILECOL={x}&TILEROW={y}'] }
      },
      layers: [
        { id: 'fond', type: 'background', paint: { 'background-color': S(9, '#b5dbe0', '#f8f7fa') } },
        { id: 'pays', type: 'fill', source: 'monde', maxzoom: 9, paint: { 'fill-color': teinte() } },
        { id: 'pays-m', type: 'fill', source: 'monde', maxzoom: 3.2, filter: ['in', ['get', 'i'], ['literal', miens()]], paint: { 'fill-color': '#5f4699' } },
        { id: 'h-riv', type: 'line', source: 'rivs', minzoom: 5, paint: { 'line-color': '#86bfca', 'line-width': 1.4 } },
        ...FOND.bas,
        { id: 'pays-l', type: 'line', source: 'monde', maxzoom: 5, paint: { 'line-color': '#93a6ac', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, .5, 5, 1.1] } },
        { id: 'sat', type: 'raster', source: 'sat', minzoom: 6, layout: { visibility: 'none' } },
        { id: 'voile', type: 'fill', source: 'monde', maxzoom: 7, filter: ['==', ['get', 'i'], ''], paint: { 'fill-color': '#e9e8f1', 'fill-opacity': .6 } },
        { id: 'eu-z', type: 'fill', source: 'euz', minzoom: 3.2, paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .8 } },
        { id: 'vignes', type: 'fill', source: 'vignes', minzoom: 5, paint: { 'fill-color': ['get', 'c'], 'fill-opacity': S(9, .85, .6) } },
        { id: 'parc-r', type: 'fill', source: 'parc', minzoom: 10.6, filter: ['==', ['get', 't'], 'r'], paint: { 'fill-color': '#6b1838', 'fill-opacity': .72 } },
        { id: 'parc-b', type: 'fill', source: 'parc', minzoom: 10.6, filter: ['==', ['get', 't'], 'b'], paint: { 'fill-pattern': 'raye' } },
        { id: 'dep', type: 'line', source: 'dep', minzoom: 4.4, maxzoom: 10, paint: { 'line-color': '#a9a8bd', 'line-width': .7, 'line-dasharray': [3, 2] } },
        { id: 'h-rte', type: 'line', source: 'rtes', minzoom: 6, layout: { visibility: 'none' }, paint: { 'line-color': '#8d9ab0', 'line-width': 1.3 } },
        ...FOND.haut,
        { id: 'sect-l', type: 'line', source: 'vignes', minzoom: 7, paint: { 'line-color': ink, 'line-opacity': S(10, .35, .55), 'line-width': S(10, .6, 1) } },
        { id: 'eu-l', type: 'line', source: 'euz', minzoom: 4, paint: { 'line-color': ink, 'line-opacity': .6, 'line-width': S(7, .6, 1.2) } },
        { id: 'eua-h', type: 'line', source: 'eua', minzoom: 7.4, filter: ['==', ['get', 'g'], 0], paint: { 'line-color': '#ffffff', 'line-width': 2.6, 'line-opacity': .7 } },
        { id: 'eua-l', type: 'line', source: 'eua', minzoom: 7.4, filter: ['==', ['get', 'g'], 0], paint: { 'line-color': '#4a1230', 'line-width': S(10, .9, 1.5) } },
        { id: 'eua-f', type: 'line', source: 'eua', minzoom: 4, filter: ['==', ['get', 'a'], ''], paint: { 'line-color': '#ffffff', 'line-width': 7 } },
        { id: 'eua-s', type: 'line', source: 'eua', minzoom: 4, filter: ['==', ['get', 'a'], ''], paint: { 'line-color': ink, 'line-width': 4 } },
        { id: 'app-h', type: 'line', source: 'app', minzoom: 9.5, filter: ['==', ['get', 'g'], 0], paint: { 'line-color': '#ffffff', 'line-width': 3, 'line-opacity': .8 } },
        { id: 'app-l', type: 'line', source: 'app', minzoom: 9.5, filter: ['==', ['get', 'g'], 0], paint: { 'line-color': '#4a1230', 'line-width': S(12, 1, 1.5) } },
        { id: 'app-s', type: 'line', source: 'app', minzoom: 7, filter: ['==', ['get', 'a'], ''], paint: { 'line-color': ink, 'line-width': 4 } },
        { id: 'points', type: 'symbol', source: 'points', minzoom: 3.2, maxzoom: 5, layout: { 'icon-image': ['get', 'r'], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['interpolate', ['exponential', 2], ['zoom'], 2.8, .05, 5, .165] } },
        ...FOND.textes,
        txt('villes', 'villes', 'n', 'Regular', ['interpolate', ['linear'], ['zoom'], 4, ['step', ['get', 'z'], 13, 5, 12, 6, 11], 9, ['step', ['get', 'z'], 19, 5.1, 17, 7, 15, 9, 13]], 4, 9.5, ink, { filter: ['<=', ['get', 'z'], ['+', ['zoom'], .5]], layout: { 'icon-image': 'ville', 'icon-size': 1, 'text-padding': petit() ? 0 : 2, 'icon-padding': 0, 'icon-allow-overlap': false, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': .45, 'text-justify': 'auto', 'symbol-sort-key': ['get', 'i'] } }),
        txt('l-app', 'napp', 'n', 'Italic', S(12, 14, 16), 9, 24, '#4a1230', { filter: ['<=', ['get', 'z'], ['+', ['zoom'], .5]], layout: { 'symbol-sort-key': ['get', 'i'], 'text-variable-anchor': ['center', 'top', 'bottom', 'left', 'right'], 'text-radial-offset': .6 } }),
        txt('l-sec', 'nsec', 'n', 'Bold', S(8.5, 13, 16), 6.6, 11.6, ink, { layout: icone }),
        { id: 'eua-p', type: 'circle', source: 'neua', minzoom: 6, filter: ['all', ['==', ['get', 'pt'], 1], ['<=', ['get', 'z'], ['+', ['zoom'], .5]]], paint: { 'circle-radius': 4.5, 'circle-color': '#fff', 'circle-stroke-color': '#4a1230', 'circle-stroke-width': 2 } },
        txt('l-eua', 'neua', 'n', 'Italic', S(9, 13, 15), 6, 24, '#4a1230', { filter: ['<=', ['get', 'z'], ['+', ['zoom'], .5]], layout: { 'symbol-sort-key': ['get', 'i'], 'text-variable-anchor': ['center', 'top', 'bottom', 'left', 'right'], 'text-radial-offset': .6 } }),
        txt('l-eur', 'neur', 'n', 'Bold', petit() ? 12 : S(5, 12.5, 15), 3.5, 8.4, ink, { layout: icone }),
        txt('l-mon', 'nmon', 'n', 'Bold', 14, 4, 10, ink, { layout: icone }),
        txt('l-pays', 'npays', 'n', 'Regular', 12, 1.2, 3.3, ink, { layout: { 'icon-image': 'ville', 'text-anchor': 'left', 'text-offset': [.6, 0], 'symbol-sort-key': ['get', 'i'] } }),
        txt('l-reg', 'nreg', 'n', 'Bold', petit() ? 12 : S(5, 13, 15), 4, 6.6, ink, { layout: icone })
      ]
    }
  });
  map.teinte = teinte; map.touchZoomRotate.disableRotation();
  map.dragPan.disable(); map.dragPan.enable({ linearity: .2, maxSpeed: 500, deceleration: 2600 });
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: 'Contours : INAO, Candiago et al. 2022, UC Davis, © Wine Australia, VinPro/SAWIS, IPONZ, OWAA, geoBoundaries, Natural Earth' }), 'bottom-right');
  const img = (n, w, f) => { const c = document.createElement('canvas'); c.width = c.height = w; f(c.getContext('2d')); map.addImage(n, c.getContext('2d').getImageData(0, 0, w, w), { pixelRatio: 2 }); };
  const images = () => { if (map.hasImage('raye')) return; for (const [n, r] of Object.entries(REGIONS)) { img(n, 64, x => { x.scale(3.2, 3.2); x.fillStyle = r.c; x.fill(new Path2D(D2[r.f])); }); for (const q of SECTEURS[n] || []) if (!map.hasImage('s|' + q.c)) img('s|' + q.c, 64, x => { x.scale(3.2, 3.2); x.fillStyle = q.c; x.strokeStyle = '#16282c'; x.lineWidth = 1.4; const p = new Path2D('M3 3h14v14H3z'); x.fill(p); x.stroke(p); }); }
    for (const r of Object.values(EUR).flat()) { const n = `e|${r.c}|${r.f}`; if (!map.hasImage(n)) img(n, 64, x => { x.scale(3.2, 3.2); const p = new Path2D(D2[r.f]); x.fillStyle = r.c; x.strokeStyle = '#16282c'; x.lineWidth = 1; x.fill(p); x.stroke(p); }); }
    const ty = { r: ['#6b1838', '#6b1838'], b: ['#ffe9a3', '#4a3a08'], s: ['#d9798e', '#7a2c42'], a: ['#d0802a', '#5a3208'] }; for (const [t, [c, l]] of Object.entries(ty)) img('t|' + t, 64, x => { x.scale(3.2, 3.2); const p = new Path2D(D2[t === 'a' ? 'd' : 'c']); x.fillStyle = c; x.strokeStyle = l; x.lineWidth = 2.4; x.fill(p); x.stroke(p); });
    img('ville', 14, x => { x.beginPath(); x.arc(7, 7, 4.2, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2.6; x.strokeStyle = '#16282c'; x.stroke(); });
    img('raye', 16, x => { x.fillStyle = '#ffe9a3'; x.fillRect(0, 0, 16, 16); x.strokeStyle = '#4a3a08'; x.lineWidth = 2.6; x.beginPath(); for (const k of [-16, 0, 16]) { x.moveTo(k - 2, 18); x.lineTo(k + 18, -2); } x.stroke(); }); };
  map.on('styleimagemissing', images);
  // repères cliquables
  const mk = (cls, html, x, u, label) => { const e = document.createElement('a'); e.href = u; e.className = cls; e.innerHTML = html; if (label) e.setAttribute('aria-label', label); return new maplibregl.Marker({ element: e, opacityWhenCovered: '0', anchor: 'bottom', offset: [0, -13] }).setLngLat(x); };
  const moy = l => [l.reduce((a, d) => a + d.x[0], 0) / l.length, l.reduce((a, d) => a + d.x[1], 0) / l.length], gr = f => Object.values(DOM.reduce((o, d) => ((o[f(d)] ??= []).push(d), o), {}));
  const faire = () => [
    gr(d => d.p).map(l => mk('pin', `${l.length}<u>${PAYS[l[0].p].n}</u>`, l[0].p === 'FR' ? [2.4, 46.6] : moy(l), lien.pays(l[0].p), `${PAYS[l[0].p].n}, ${pl(l.length, 'domaine')}`)),
    gr(d => d.r).map(l => mk('pin', l.length, moy(l), lienReg(l[0]), `${l[0].r}, ${pl(l.length, 'domaine')}`)),
    gr(d => d.v).map(l => { const m = mk('pin', `${l.length}${l.length > 1 ? '' : `<u>${esc(l[0].n)}</u>`}`, moy(l), l.length > 1 ? lienReg(l[0]) : lien.dom(l[0]), l.map(d => d.n).join(', ')); m.ds = l; return m; }),
    DOM.map(d => { const m = mk('pin', `<u>${esc(d.n)}</u>${ic(I.bot, 18)}`, d.x, lien.dom(d), d.n); m.ds = [d]; return m; })
  ];
  let niv = faire();
  const pose = (m, on) => { if (on && !m.vu) { m.addTo(map); m.vu = true; } else if (!on && m.vu) { m.remove(); m.vu = false; } };
  const maj = () => {
    const z = map.getZoom(), k = z - adj(), n = k < 4.3 ? 0 : k < 9.4 ? 1 : z < 13.4 ? 2 : 3, c = map.getCenter();
    niv.forEach((l, i) => l.forEach(m => { pose(m, i === n); if (m.ds) m.getElement().classList.toggle('on', !!courant.d && m.ds.some(d => d.id === courant.d.id)); }));
    const fr = c.lng > -5.6 && c.lng < 9.8 && c.lat > 41.2 && c.lat < 51.3 && z >= 7, co = z >= 10.6 && c.lng > 4.4 && c.lng < 5.4 && c.lat > 46.8 && c.lat < 47.4;
    $('#seg').hidden = !fr || (courant.p && courant.p !== 'FR'); $('#legb').hidden = !co; $('#legm').hidden = z >= seuil();
  };
  $('#outils').innerHTML = `<div class="carteleg" id="legm" hidden><span><i style="background:#5f4699;border-color:#3d2b6b"></i>Pays de nos domaines</span><span><i style="background:#b7a3df;border-color:#5b4696"></i>Autres pays du vin</span></div><div class="carteleg" id="legb" hidden><span><i style="background:#6b1838;border-color:#6b1838"></i>Surtout des rouges</span><span><i style="background:repeating-linear-gradient(45deg,#ffe9a3 0 4px,#4a3a08 4px 5.500px);border-color:#4a3a08"></i>Surtout des blancs</span><span><i style="background:#cfc9e2;border-color:#9d95b8"></i>Autres vignes, teinte du secteur</span></div>
    <div class="seg" id="seg" role="group" aria-label="Fond de carte" hidden><button type="button" aria-pressed="true">Plan</button><button type="button" aria-pressed="false">Satellite</button></div>
    <p id="secours" hidden>Carte simplifiée<span> : les routes et les villages détaillés ne sont pas chargés.</span></p><div class="vert"><button class="rond" type="button" id="zp" aria-label="Agrandir">${ic(I.plus)}</button><button class="rond" type="button" id="zm" aria-label="Réduire">${ic(I.moins)}</button><a class="rond" href="#/" id="zg" aria-label="Revenir au globe">${ic(I.globe)}</a></div>`;
  $('#zp').onclick = () => sec?.actif() ? sec.zoom(1) : map.zoomIn(); $('#zm').onclick = () => sec?.actif() ? sec.zoom(-1) : map.zoomOut(); $('#zg').onclick = () => { if (/^#?\/?$/.test(location.hash)) va(); };
  $$('#seg button').forEach((b, i) => b.onclick = () => { sat = !!i; $$('#seg button').forEach((x, j) => x.setAttribute('aria-pressed', i === j)); map.setLayoutProperty('sat', 'visibility', sat ? 'visible' : 'none'); for (const l of ['vignes', 'parc-r']) map.setPaintProperty(l, 'fill-opacity', sat ? .3 : l === 'vignes' ? S(9, .85, .6) : .72); map.setPaintProperty('parc-b', 'fill-opacity', sat ? .45 : 1); });
  map.on('zoom', maj); map.on('moveend', maj); map.maj = maj; map.refaire = () => { niv.flat().forEach(m => pose(m, false)); niv = faire(); if (map.getSource('npays')) { map.getSource('npays').setData(nomsPays().data); map.setPaintProperty('pays', 'fill-color', teinte()); map.setFilter('pays-m', ['in', ['get', 'i'], ['literal', miens()]]); } maj(); };
  const vise = e => {
    const z = map.getZoom(), q = (l, m) => { const L = l.filter(x => map.getLayer(x)); return L.length && map.queryRenderedFeatures([[e.point.x - m, e.point.y - m], [e.point.x + m, e.point.y + m]], { layers: L })[0]?.properties; };
    const g = q(['l-pays'], 4); if (g) return lien.pays(g.k); const t = q(['l-reg', 'l-mon', 'l-eur', 'l-sec', 'l-app', 'l-eua'], 4); if (t) return t.a ? h(['pays', t.p, t.r, t.n]) : t.p ? h(['pays', t.p, t.n]) : lien.region(t.r, t.s, t.z ? t.n : '');
    const f = q(['points', 'vignes'], 5); if (f && z >= 3.2 && z < 12) return lien.region(f.r, z >= 6.6 ? f.s : '');
    const u = q(['eu-z'], 3); if (u && z >= seuil() && z < 12 && (z >= 5 || courant.p === u.p)) return h(['pays', u.p, u.r]);
    const p = z < 7 && q(['pays'], 0), c = p && Object.keys(PAYS).find(k => PAYS[k].i === p.i); return c && courant.p !== c ? lien.pays(c) : null;
  };
  // sans connexion (ou dans un aperçu qui la bloque) : villes, fleuves et grandes routes embarqués
  let enLigne = false; const secours = on => { if (!map.getLayer('villes')) return; $('#secours').hidden = !on; map.setLayoutProperty('h-rte', 'visibility', on ? 'visible' : 'none'); map.setLayoutProperty('h-riv', 'visibility', on ? 'visible' : 'none'); map.setLayerZoomRange('villes', 4, on ? 24 : 9.5); };
  map.on('error', e => { if (!enLigne && (e.sourceId === 'ofm' || /openfreemap.org.planet/.test(e.error?.message + e.error?.url))) secours(true); });
  map.on('sourcedata', e => { if (e.sourceId === 'ofm' && e.tile?.state === 'loaded' && !enLigne) { enLigne = true; secours(false); } });
  map.on('load', () => { images(); voile(); maj(); map.maj(); $('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'); map.on('click', e => { if (document.body.classList.contains('place')) return; const u = vise(e); if (u) location.hash = u.slice(1); }); if (matchMedia('(hover:hover)').matches) map.on('mousemove', e => { map.getCanvas().style.cursor = vise(e) ? 'pointer' : ''; }); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { hauteur(); map.resize(); va(true); maj(); }, 160); });
  let appLa = false; const charge = () => { if (!appLa && map.getZoom() > 8.3 && map.getSource('app')) { appLa = true; map.getSource('app').setData(APPELLATIONS); } }; map.on('moveend', charge); map.on('zoom', charge); map.on('load', charge);
  // contours des appellations hors de France : un fichier pour l’Union européenne, un pour le reste du monde, chargés seulement au besoin
  const LOTS = { EU_APP: 'data/eu-app.js', MO_APP: 'data/mo-app.js' }, lotDe = p => window.SOURCES?.[p] ? 'MO_APP' : 'EU_APP', eua = {}, euaF = [];
  const poseE = k => { euaF.push(...JSON.parse(window[k]).features); window[k] = ''; map.getSource('eua').setData({ type: 'FeatureCollection', features: euaF }); };
  map.chargeE = () => { if (!map.getSource('eua') || (eua.EU_APP && eua.MO_APP)) return; const ps = courant.er ? [courant.p] : map.getZoom() > 7.2 ? map.queryRenderedFeatures({ layers: ['eu-z'] }).map(f => f.properties.p) : [];
    for (const k of new Set(ps.map(lotDe))) { if (eua[k]) continue; eua[k] = 1; if (window[k]) { poseE(k); continue; } const s = document.createElement('script'); s.src = LOTS[k]; s.onload = () => poseE(k); s.onerror = () => { eua[k] = 0; }; document.body.append(s); } }; map.on('moveend', map.chargeE); map.on('load', map.chargeE);
  // la carte dessinée laisse la place dès que la carte complète montre vraiment les pays
  const T0 = Date.now(), relais = setInterval(() => {
    let pret = false; try { pret = map.isSourceLoaded('monde') && map.isSourceLoaded('vignes') && map.isSourceLoaded('euz') && map.queryRenderedFeatures({ layers: map.getZoom() < 9 ? ['pays'] : ['vignes', 'fond'] }).length > 0; } catch { /* style pas encore prêt */ }
    if (pret) { clearInterval(relais); const e = sec.etat(); if (e.touche) map.jumpTo({ center: e.center, zoom: e.zoom }); sec.retire(); document.body.classList.remove('dessin'); maj(); }
    else if (Date.now() - T0 > 9000) $('#secours').hidden = false;
  }, 250);
  window.carte = map;
};
const voile = () => { if (!map?.getLayer('voile')) return; const rr = courant.r || courant.d?.r || ''; map.setLayerZoomRange('l-sec', courant.r ? 5 : 6.6, 11.6); map.setFilter('l-sec', ['any', ['==', ['get', 'r'], rr], ['>=', ['zoom'], 7]]); { const hors = courant.p && courant.p !== 'FR'; map.setFilter('l-reg', hors ? ['==', ['get', 'r'], ''] : ['!=', ['get', 'r'], courant.r || '']); map.setPaintProperty('points', 'icon-opacity', hors ? .3 : 1); if (!sat) map.setPaintProperty('vignes', 'fill-opacity', hors ? .3 : ['step', ['zoom'], .85, 9, .6]); } map.setFilter('app-s', ['==', ['get', 'a'], courant.app || '']); { const e = courant.app?.includes('|') ? courant.app : '', o = v => courant.p ? ['case', ['==', ['get', 'p'], courant.p], v, .3] : v; { const m = seuil(); if (m !== map.seuil) { map.seuil = m; map.setLayerZoomRange('eu-z', m, 24); map.setLayerZoomRange('l-eur', m < 3 ? m : 3.5, 8.4); map.setLayerZoomRange('pays-m', 0, m); map.setLayerZoomRange('l-pays', 1.2, m < 3 ? m : 3.3); map.setPaintProperty('pays', 'fill-color', map.teinte()); } } for (const l of ['eua-f', 'eua-s']) map.setFilter(l, ['==', ['get', 'a'], e]); map.setPaintProperty('eu-z', 'fill-opacity', ['step', ['zoom'], o(.85), 8, o(.42)]); map.setFilter('l-eur', courant.p ? ['all', ['==', ['get', 'p'], courant.p], ['!=', ['get', 'n'], courant.er || '']] : ['has', 'p']); map.chargeE?.(); } map.setFilter('l-mon', courant.p ? ['==', ['get', 'p'], courant.p] : ['has', 'p']); map.setFilter('voile', courant.p ? ['!=', ['get', 'i'], PAYS[courant.p].i] : ['==', ['get', 'i'], '']); };
const hauteur = () => document.documentElement.style.setProperty('--ch', courant.route === 'accueil' ? '54dvh' : /domaine|vin/.test(courant.route) ? '38dvh' : /region/.test(courant.route) ? '46dvh' : '50dvh');

// ---------- placer un domaine : la carte bouge sous un repère fixe
const placer = (x, z, nom) => new Promise(fini => {
  const b = document.body, zone0 = $('#carte'); b.classList.add('place');
  const barre = document.createElement('div'); barre.id = 'barre'; barre.innerHTML = `<p><b>${esc(nom)}</b><br>Fais glisser la carte pour mettre la pointe au bon endroit.</p><div class="puces"><button type="button" class="puce" id="pnon">Annuler</button><button type="button" class="puce fort" id="poui">Placer ici</button></div>`;
  const mire = document.createElement('div'); mire.id = 'mire'; mire.setAttribute('aria-hidden', 'true'); mire.innerHTML = `<span>${ic(I.bot, 20)}</span>`; zone0.append(mire); b.append(barre);
  const o = { center: x, zoom: z, bearing: 0, pitch: 0 }, nul = { left: 0, right: 0, top: 0, bottom: 0 }; map?.stop(); map?.resize(); if (sec?.actif()) sec.va(o, nul, true); map?.jumpTo({ ...o, padding: nul });
  const fin = r => { removeEventListener('keydown', ech); barre.remove(); mire.remove(); b.classList.remove('place'); map?.resize(); fini(r); }, ech = e => { if (e.key === 'Escape') fin(null); };
  addEventListener('keydown', ech); $('#pnon').onclick = () => fin(null); $('#poui').onclick = () => { const c = sec?.actif() ? sec.etat().center : map.getCenter().toArray(); fin(c); }; $('#poui').focus();
});
// ---------- navigation
let premier = true;
const FORM = new Set(['compte', 'invitation', 'ajouter', 'modifier', 'ouvrir', 'sauvegarde']);
const affiche = doux => {
  doux = doux === true; if (!doux && S2.bloque()) return;
  const r = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return x; } }), nom = pages[r[0]] ? r[0] : 'accueil', avant = courant;
  const g = pages[nom](...r.slice(1));
  courant = { ...g, route: nom, garde: (nom === 'cave' || g.fige) && !premier, p: g.fige ? g.p || avant.p : g.p };
  const larg = Math.min(g.l, g.l > 500 ? innerWidth - 420 : 400, innerWidth <= 1320 && g.l > 800 ? 800 : 9999); courant.l = petit() ? 0 : innerWidth <= 1320 && g.l === 400 ? 370 : larg;
  const p = $('#panneau'), haut0 = p.scrollTop, actif = doux && p.contains(document.activeElement) ? document.activeElement.id : ''; p.innerHTML = g.html; p.style.width = petit() ? '' : courant.l + 'px'; p.scrollTop = doux ? haut0 : 0; if (!doux) $('[aria-current="true"]', p)?.scrollIntoView({ block: 'center' }); if (actif) document.getElementById(actif)?.focus({ preventScroll: true }); D.montre(p);
  document.body.classList.toggle('plein', !!g.plein);
  $('#nav').innerHTML = [['#/', 'Carte', I.carte, nom !== 'cave' && !FORM.has(nom)], ['#/cave', 'Cave', I.bot, nom === 'cave'], ['#/ajouter', 'Ajouter', I.plus, nom === 'ajouter']].map(([u, n, i, on]) => `<a href="${u}" ${on ? 'aria-current="page"' : ''}>${ic(i)}${n}</a>`).join('');
  document.title = (($('h1', p)?.textContent || '') + ' · Grain de copain').replace(/^Grain de copain · /, '');
  if (nom === 'cave' && $('#qc')) brancheCave();
  if ($('#q')) brancheAccueil();
  if (FORM.has(nom) || $('#cnx')) S2.branche(nom); if (g.vin) S2.brancheVin(g.vin);
  if (doux) { voile(); return; }
  hauteur();
  if (map) { if (petit()) map.resize(); voile(); va(premier); map.maj(); }
  if (r[0] === 'recherche') $('#q').focus(); else if (!premier) p.focus({ preventScroll: true });
};
addEventListener('hashchange', affiche);
courant = { l: 400, route: 'accueil' };
document.body.classList.add('dessin');
sec = carteSecours({ boite: $('#carte'), domaines: DOM, zonesEU: ZONES, lienPays: lien.pays, lienRegion: (...r) => REGIONS[r[0]] ? lien.region(...r) : lien.pays(DOM.find(d => d.r === r[0]).p), lienDomaine: lien.dom, lienEU: (...r) => h(['pays', ...r]), onTap: u => { if (!document.body.classList.contains('place')) location.hash = u.slice(1); } });
try { initCarte(); } catch (e) { console.error(e); map = null; }
$('#carte').append($('#secours2d'));
affiche(); premier = false;
addEventListener('installable', () => { if (courant.route === 'compte') affiche(true); });
D.suit(() => { if ($('#petitsync')) $('#petitsync').textContent = S2.ditSync(); if (courant.route === 'compte' && !$('#cnx')) affiche(true); else if (courant.route === 'accueil' && D.etat.sync === 'connexion' && !$('#q')?.value) affiche(true); });
D.sur(() => { // une fiche a changé, ici ou sur un autre appareil
  if (sec?.actif()) sec.maj(); map?.refaire();
  if (FORM.has(courant.route)) { if (!$('#form') && !$('#cnx') && !/sauvegarde|compte|invitation/.test(courant.route)) affiche(); else if (courant.route === 'compte' && !$('#cnx')) affiche(true); else if (courant.route === 'sauvegarde' && !$('#exp') && !$('#cnx')) affiche(true); return; }
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName) && $('#panneau').contains(document.activeElement)) return;
  affiche(true);
});
})();
