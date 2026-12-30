// Logique pure (sans DOM), testée par tests/parcours.test.js.

/** Date locale AAAA-MM-JJ : le mot change à minuit chez l'utilisateur, pas en UTC. */
export function dateLocale(d = new Date()) {
  const n = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}`;
}

/**
 * Avance d'un seul mot quand le jour a changé, quelle que soit la durée de l'absence.
 * Renvoie { index, date }. Au-delà du dernier mot, index vaut `total` (parcours terminé).
 */
export function avancer(etat, jour, total) {
  if (!etat || !Number.isInteger(etat.index) || etat.index < 0) return { index: 0, date: jour };
  if (jour <= etat.date) return etat; // même jour, ou horloge reculée
  return { index: Math.min(etat.index + 1, total), date: jour };
}

/** Index de l'ancien mot du clin d'œil : tour à tour récent, moyen, ancien. */
export function clinDOeil(index) {
  const ecarts = [1, 3, 7].filter((e) => e <= index);
  return ecarts.length ? index - ecarts[index % ecarts.length] : null;
}

/** « Itchi », « ichi » et « ICHI » se valent ; « issoku-ittô » et « issoku itto » aussi. */
export function normaliser(texte) {
  return texte
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // accents (les kana voisés ne sont pas concernés à l'affichage)
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/tch/g, "ch")
    .replace(/[\s-]+/g, "");
}

export function chercher(entrees, requete) {
  const q = normaliser(requete);
  if (!q) return entrees;
  return entrees.filter((e) => [e.romaji, e.kanji, e.sens].some((t) => normaliser(t).includes(q)));
}

/** Tous les termes, principaux et voisins. Un voisin renvoie à la fiche qui le présente. */
export function aplatir(mots) {
  return mots.flatMap((m) => [
    { id: m.id, romaji: m.romaji, kanji: m.kanji, sens: m.sens, rubrique: m.rubrique, principal: true },
    ...m.voisins.map((v) => ({ ...v, id: m.id, rubrique: m.rubrique, principal: false })),
  ]);
}
