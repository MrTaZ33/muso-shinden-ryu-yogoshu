import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { MOTS, RUBRIQUES, SERIES } from "../js/mots.js";
import { DESSINS } from "../js/dessins.js";
import { aplatir, chercher, chercherDefinitions, citations, parLettre, sections } from "../js/glossaire.js";
import { GESTES } from "../js/gestes.js";
import { melanger, squelette } from "../js/figure.js";

test("le glossaire se range par rubrique ou de A à Z sans perdre de mot", () => {
  const e = aplatir(MOTS), pages = (l) => l.map((t) => t.page).sort();
  const alpha = parLettre(e), lettres = alpha.map(([l]) => l);
  assert.deepEqual(pages(alpha.flatMap(([, l]) => l)), pages(e));
  assert.deepEqual(lettres, [...lettres].sort());
  assert.deepEqual(pages(RUBRIQUES.flatMap((r) => sections(e, r.nom, SERIES)).flatMap((s) => s.termes)), pages(e));
  for (const r of RUBRIQUES) assert.ok(e.some((t) => t.page === r.image), `image de ${r.nom}`);
});

test("les katas suivent l'ordre de l'école, comme le disent leurs fiches", () => {
  const rangs = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième"];
  for (const nom of Object.keys(SERIES)) for (const { termes } of sections(aplatir(MOTS), nom, SERIES)) termes.forEach((t, i) => {
    assert.equal(parseInt(t.numero), i + 1, t.page);
    const dit = rangs.indexOf(t.definition.toLowerCase().match(/(\S+) kata/)?.[1]);
    if (dit >= 0) assert.equal(dit, i, `${t.page} : la fiche et l'ordre se contredisent`);
  });
});

test("une définition renvoie aux autres mots qu'elle cite", () => {
  const e = aplatir(MOTS), liens = (page) => citations(e.find((t) => t.page === page), e).filter((c) => c.page).map((c) => c.page);
  assert.ok(liens("zarei").includes("seiza"));
  assert.deepEqual(liens("ushiro"), ["gonosen"]);
  assert.deepEqual(liens("dame"), [], "le jeu de go n'est pas le chiffre cinq");
  for (const t of e) {
    assert.equal(citations(t, e).map((c) => c.texte).join(""), t.definition, "le texte ne change pas");
    assert.ok(!liens(t.page).includes(t.page) && !liens(t.page).includes("kata"));
  }
});

test("les gestes respectent le corps : longueurs constantes, rien sous le sol", () => {
  const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  for (const [id, { versions }] of Object.entries(GESTES)) {
    assert.ok(aplatir(MOTS).some((t) => t.page === id), id);
    for (const v of versions) {
      const toutes = v.etapes.flatMap((e) => { assert.ok(e.texte); return e.poses; });
      // Le partenaire, quand il y en a un, est contrôlé comme le premier personnage.
      for (const poses of [toutes, toutes.map((p) => p.autre).filter(Boolean)]) poses.forEach((p, i) => {
        for (const k of [0, .25, .5, .75]) {
          const s = squelette(poses[i + 1] ? melanger(p, poses[i + 1], k) : p);
          for (const c of ["g", "d"]) {
            const ou = `${id}, ${v.nom}, pose ${i} + ${k}, ${c}`;
            assert.ok(Math.abs(dist(s[c].hanche, s[c].genou) - 84) < .1 && Math.abs(dist(s[c].genou, s[c].cheville) - 84) < .1, "jambe : " + ou);
            assert.ok(Math.abs(dist(s[c].epaule, s[c].coude) - 56) < .1 && Math.abs(dist(s[c].coude, s[c].main) - 54) < .1, "bras : " + ou);
            for (const a of ["genou", "cheville", "plante", "main"]) assert.ok(s[c][a][1] > 2, `${a} sous le sol : ${ou}`);
          }
        }
        // Une pose doit être atteignable : sinon le membre s'arrête avant sa cible.
        const s = squelette(p);
        for (const c of ["g", "d"]) {
          assert.ok(dist(s[c].main, s.monde(p.mains[c])) < 2, `main hors de portée : ${id}, ${v.nom}, pose ${i}, ${c}`);
          assert.ok(dist(s[c].cheville, s.monde(p.jambes[c].cheville)) < 2, `pied hors de portée : ${id}, ${v.nom}, pose ${i}, ${c}`);
        }
      });
    }
  }
});

test("les gestes sont fluides : aucune articulation ne saute d'une image à l'autre", () => {
  const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  for (const [id, { versions }] of Object.entries(GESTES)) for (const v of versions) {
    const poses = v.etapes.flatMap((e) => e.poses);
    poses.slice(1).forEach((p, i) => {
      let avant = squelette(poses[i]);
      for (let k = 1; k <= 40; k++) {
        const s = squelette(melanger(poses[i], p, k / 40));
        for (const c of ["g", "d"]) for (const a of ["main", "coude", "genou"]) assert.ok(dist(avant[c][a], s[c][a]) < 16, `${a} ${c} : ${id}, ${v.nom}, pose ${i}`);
        avant = s;
      }
    });
  }
});

test("la recherche tolère accents, tirets et orthographe du glossaire", () => {
  const e = aplatir(MOTS);
  const trouve = (q) => chercher(e, q).map((x) => x.romaji);
  assert.ok(trouve("Itchi").includes("Ichi"));
  assert.ok(trouve("jodan").includes("Jôdan no kamae"));
  assert.ok(trouve("maai").includes("Ma-ai"));
  assert.ok(trouve("vague").includes("Iwanami"));
  assert.ok(trouve("岩浪").includes("Iwanami"));
  assert.equal(trouve("zzz").length, 0);
  const definitions = (q) => chercherDefinitions(e, q).map((x) => x.romaji);
  assert.ok(definitions("Fourreau").length > 3);
  assert.equal(chercherDefinitions([{ definition: "Il regarde." }], "garde").length, 0);
  assert.equal(chercherDefinitions(e, " ").length, 0);
});

test("chaque mot est complet et son dessin ne trahit pas son nom", () => {
  assert.equal(new Set(MOTS.map((m) => m.id)).size, MOTS.length);
  const termes = aplatir(MOTS).map((t) => t.romaji);
  assert.deepEqual(termes.filter((t, i) => termes.indexOf(t) !== i), [], "terme en double");
  for (const m of aplatir(MOTS)) {
    for (const c of ["romaji", "kanji", "kana", "dire", "rubrique", "sens", "definition", "dessin"]) assert.ok(m[c], `${m.page}.${c}`);
    assert.ok(DESSINS[m.page] || GESTES[m.page], `dessin manquant : ${m.page}`);
    assert.equal(m.morceaux.map((x) => x[0]).join(""), m.kanji, `découpage de ${m.page}`);
    assert.ok(!m.dessin.toLowerCase().includes(m.romaji.toLowerCase()), `le dessin nomme le mot : ${m.page}`);
    if (m.principal) assert.ok(m.voisins.length >= 2 && m.voisins.length <= 3);
  }
});

test("chaque terme du glossaire a sa propre page", () => {
  const e = aplatir(MOTS);
  assert.equal(new Set(e.map((t) => t.page)).size, e.length);
  assert.equal(e.find((t) => t.romaji === "Yoi").page, "yoi");
});

test("tous les fichiers mis en cache hors ligne existent", () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const liste = [...sw.matchAll(/"\.\/([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
  assert.ok(liste.length > 8);
  for (const f of liste) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
});
