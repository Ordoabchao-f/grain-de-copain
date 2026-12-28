// Installation sur Android et PC, et ouverture sans réseau.
window.INSTALLE = (() => {
  let offre = null; const app = matchMedia('(display-mode:standalone)').matches, signale = () => dispatchEvent(new Event('installable'));
  let faite = app;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offre = e; signale(); });
  addEventListener('appinstalled', () => { faite = true; offre = null; signale(); });
  if ('serviceWorker' in navigator && window.isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Hors ligne indisponible', e)));
  return { pret: () => !!offre, fait: () => faite, lance: async () => { if (!offre) return; const o = offre; offre = null; await o.prompt(); await o.userChoice; signale(); } };
})();
