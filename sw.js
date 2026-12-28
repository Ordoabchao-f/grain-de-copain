const F = {"app.js":"b02fd7a203e2","config.js":"0fe52035f462","data/appellations.js":"8a30deebd3ea","data/departements.js":"bfe8b144d5ca","data/eu-app.js":"be04c85c5b9e","data/eu-zones.js":"658a04452faf","data/europe.js":"87448a4abcef","data/fond.js":"7fc7c98877d6","data/monde.js":"192edad96c12","data/parcelles.js":"d610cbee9faa","data/points.js":"1f05abac399f","data/polices.js":"061c9c3c6b94","data/regions.js":"8f1165125c9e","data/rivieres.js":"da426b1b3d34","data/routes.js":"6e78c6cd6ace","data/secteurs.js":"5e9e9935cced","data/vignes.js":"b2eae3c39dde","data/villes.js":"5d580ef794c8","donnees.js":"5981eebb1a6e","fonts/figtree.woff2":"85d7f36bea53","fonts/newsreader.woff2":"1324affc6053","icones/icone-192.png":"7ee0ec6055b3","icones/icone-512.png":"f2239c0ac4a2","icones/icone-masque-512.png":"0ab6890393f7","index.html":"e898e35a6046","installe.js":"37d21e08ac6c","manifest.webmanifest":"47240bca99e0","saisie.js":"44792792c9d5","secours.js":"58c937741f1f","style.css":"b8e4ddede53b","vendor/maplibre-gl.css":"ab1e70d59ec4","vendor/maplibre-gl.js":"e9981d3455ab","vendor/supabase.js":"4ec3b7e87b1e"};
const APP = 'nv-app', TUILES = 'nv-tuiles', cle = p => new URL(p + '?h=' + F[p], self.registration.scope).href;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(APP), l = Object.keys(F); 
  const un = async () => { while (l.length) { const p = l.shift(), k = cle(p); if (await c.match(k)) continue; const r = await fetch(k, { cache: 'no-cache' }); if (!r.ok) throw new Error(p); await c.put(k, r); } };
  await Promise.all([un(), un(), un(), un()]); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(APP), bon = new Set(Object.keys(F).map(cle)); for (const r of await c.keys()) if (!bon.has(r.url)) await c.delete(r); await self.clients.claim(); })()));
const tuile = async q => { const c = await caches.open(TUILES); try { const r = await fetch(q); if (r.ok) { c.put(q, r.clone()).then(async () => { const k = await c.keys(); if (k.length > 600) for (const x of k.slice(0, 100)) await c.delete(x); }).catch(() => {}); } return r; } catch (e) { const r = await c.match(q); if (r) return r; throw e; } };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'tiles.openfreemap.org') return e.respondWith(tuile(e.request));
  if (!u.href.startsWith(self.registration.scope)) return;
  const p = decodeURIComponent(u.pathname.slice(new URL(self.registration.scope).pathname.length)) || 'index.html'; if (!F[p]) return;
  e.respondWith((async () => (await (await caches.open(APP)).match(cle(p))) || fetch(e.request))());
});
