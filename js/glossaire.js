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

/** Les mots dont le nom, les kanji ou le sens contiennent la requête. */
export function chercher(entrees, requete) {
  const q = normaliser(requete);
  if (!q) return entrees;
  return entrees.filter((e) => [e.romaji, e.kanji, e.sens].some((t) => normaliser(t).includes(q)));
}

const enMots = (texte) => " " + texte.split(/[^\p{L}\p{N}]+/u).map(normaliser).join(" ");

/** Les mots dont la définition contient la requête, au début d'un mot : « garde » ne trouve pas « regarde ». */
export function chercherDefinitions(entrees, requete) {
  const q = enMots(requete.trim());
  return q.trim() ? entrees.filter((e) => enMots(e.definition).includes(q)) : [];
}

/** Une ponctuation haute ou un guillemet ne passe jamais seul à la ligne. */
const insecables = (texte) => texte.replace(/ (?=[:;!?»])|(?<=«) /g, "\u00a0");

/** Tous les termes, principaux et voisins. `page` : adresse du terme ; `id` : fiche qui le présente. */
export function aplatir(mots) {
  return mots.flatMap((m) => [
    { ...m, page: m.id, principal: true },
    ...m.voisins.map((v) => ({ ...v, id: m.id, page: normaliser(v.romaji).replace(/[^a-z]/g, ""), rubrique: m.rubrique, principal: false })),
  ]).map((t) => ({ ...t, sens: insecables(t.sens), definition: insecables(t.definition), dessin: insecables(t.dessin) }));
}

/** Les termes de A à Z, sous leur lettre. */
export function parLettre(entrees) {
  const groupes = new Map();
  for (const e of [...entrees].sort((a, b) => normaliser(a.romaji).localeCompare(normaliser(b.romaji)))) {
    const lettre = normaliser(e.romaji)[0].toUpperCase();
    if (!groupes.has(lettre)) groupes.set(lettre, []);
    groupes.get(lettre).push(e);
  }
  return [...groupes];
}

/** Les termes d'une rubrique, en sections. Une rubrique de katas suit l'ordre de l'école et numérote ses katas. */
export function sections(termes, rubrique, series) {
  if (!series[rubrique]) return [{ titre: "", termes: termes.filter((t) => t.rubrique === rubrique) }];
  return series[rubrique].map(({ titre, katas }) => ({
    titre,
    termes: katas.map(([page, numero]) => ({ ...termes.find((t) => t.page === page), numero, serie: titre })),
  }));
}

/** Découpe une définition : du texte, et les autres mots du glossaire qu'elle cite (une fois chacun). */
export function citations(terme, termes) {
  const autres = new Map(termes
    // « kata » est cité presque partout, et « ni » ou « go » sont aussi des particules : les lier induirait en erreur.
    .filter((t) => t.page !== terme.page && t.page !== "kata" && t.romaji.length > 2)
    .map((t) => [t.romaji.toLowerCase(), t]));
  const noms = [...autres.keys()].sort((a, b) => b.length - a.length).join("|"); // le plus long d'abord : « go no sen » avant « sen »
  return terme.definition.split(new RegExp(`(?<!\\p{L})(${noms})(?!\\p{L})`, "giu")).map((texte, i) => {
    const mot = i % 2 && autres.get(texte.toLowerCase());
    if (!mot) return { texte };
    autres.delete(texte.toLowerCase());
    return { texte, page: mot.page };
  });
}
