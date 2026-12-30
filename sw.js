const F = {"app.js":"792d0efebdfa","config.js":"970f4c1c34d3","data/appellations.js":"8a30deebd3ea","data/departements.js":"bfe8b144d5ca","data/eu-app.js":"be04c85c5b9e","data/eu-zones.js":"658a04452faf","data/europe.js":"87448a4abcef","data/fond.js":"7fc7c98877d6","data/mo-app.js":"521b355e463b","data/mo-zones.js":"366ba932dfa0","data/monde-regions.js":"80bf5ac05662","data/monde.js":"192edad96c12","data/parcelles.js":"d610cbee9faa","data/points.js":"1f05abac399f","data/polices.js":"061c9c3c6b94","data/regions.js":"8f1165125c9e","data/rivieres.js":"da426b1b3d34","data/routes.js":"6e78c6cd6ace","data/secteurs.js":"5e9e9935cced","data/vignes.js":"b2eae3c39dde","data/villes.js":"5d580ef794c8","donnees.js":"c367f15dab51","fonts/figtree.woff2":"85d7f36bea53","fonts/newsreader.woff2":"1324affc6053","icones/icone-192.png":"5955688aaa7d","icones/icone-512.png":"5a16b4b0c660","icones/icone-masque-512.png":"2d4eead5212b","index.html":"b49939986abf","installe.js":"37d21e08ac6c","manifest.webmanifest":"aa055fa8c17f","saisie.js":"48fbbf2071c4","secours.js":"71045741103d","style.css":"be0ce3280669","vendor/maplibre-gl.css":"ab1e70d59ec4","vendor/maplibre-gl.js":"e9981d3455ab","vendor/supabase.js":"4ec3b7e87b1e"};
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
