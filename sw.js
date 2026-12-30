// Réseau d'abord (contenu toujours à jour), cache si hors ligne ou si le réseau traîne plus de 3 s.
const CACHE = "iaido-v5";
const FICHIERS = [
  "./", "./index.html", "./style.css", "./manifest.webmanifest",
  "./js/app.js", "./js/mots.js", "./js/couleurs.js", "./js/dessins.js", "./js/glossaire.js",
  "./js/figure.js", "./js/poses.js", "./js/gestes.js", "./js/gestes-sabre.js", "./js/gestes-katas.js", "./js/lecteur.js", "./js/volume.js", "./js/lib/three.js",
  "./polices/shippori.woff2", "./polices/zenkaku-400.woff2", "./polices/zenkaku-700.woff2",
  "./icones/icone.svg", "./icones/icone-180.png", "./icones/icone-192.png", "./icones/icone-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  // Ne toucher qu'à nos caches : sur GitHub Pages, le domaine est partagé avec les autres projets.
  e.waitUntil(caches.keys()
    .then((noms) => Promise.all(noms.filter((n) => n.startsWith("iaido-") && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const reponse = await fetch(e.request, { signal: AbortSignal.timeout(3000) });
      if (reponse.ok) e.waitUntil(cache.put(e.request, reponse.clone()));
      return reponse;
    } catch (erreur) {
      const garde = await cache.match(e.request, { ignoreSearch: true });
      if (garde) return garde;
      throw erreur;
    }
  })());
});
