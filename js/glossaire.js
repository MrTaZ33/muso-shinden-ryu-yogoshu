// Logique pure (sans DOM), testée par tests/glossaire.test.js.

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

/** Tous les termes, principaux et voisins. `page` : adresse du terme ; `id` : fiche qui le présente. */
export function aplatir(mots) {
  return mots.flatMap((m) => [
    { ...m, page: m.id, principal: true },
    ...m.voisins.map((v) => ({ ...v, id: m.id, page: normaliser(v.romaji).replace(/[^a-z]/g, ""), rubrique: m.rubrique, principal: false })),
  ]);
}

/** Regroupe les termes sous des titres : par rubrique (ordre du cours) ou par lettre. */
export function grouper(entrees, tri) {
  const liste = tri === "alpha" ? [...entrees].sort((a, b) => normaliser(a.romaji).localeCompare(normaliser(b.romaji))) : entrees;
  const groupes = new Map();
  for (const e of liste) {
    const titre = tri === "alpha" ? normaliser(e.romaji)[0].toUpperCase() : e.rubrique;
    if (!groupes.has(titre)) groupes.set(titre, []);
    groupes.get(titre).push(e);
  }
  return [...groupes];
}
