import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { MOTS } from "../js/mots.js";
import { DESSINS } from "../js/dessins.js";
import { aplatir, avancer, chercher, clinDOeil, dateLocale } from "../js/parcours.js";

test("le parcours avance d'un mot par jour, sans pile de retard", () => {
  const debut = avancer(null, "2026-12-30", 12);
  assert.deepEqual(debut, { index: 0, date: "2026-12-30" });
  assert.equal(avancer(debut, "2026-12-30", 12).index, 0);
  assert.equal(avancer(debut, "2026-12-31", 12).index, 1);
  assert.equal(avancer(debut, "2027-02-15", 12).index, 1, "une absence ne saute aucun mot");
  assert.equal(avancer(debut, "2026-12-01", 12).index, 0, "horloge reculée");
  assert.equal(avancer({ index: 11, date: "2026-12-30" }, "2026-12-31", 12).index, 12);
  assert.equal(avancer({ index: 12, date: "2026-12-30" }, "2026-12-31", 12).index, 12);
  assert.equal(avancer({ index: "x" }, "2026-12-30", 12).index, 0, "stockage abîmé");
});

test("la date est locale", () => {
  assert.equal(dateLocale(new Date(2027, 0, 5, 0, 30)), "2027-01-05");
});

test("le clin d'œil montre toujours un mot déjà vu", () => {
  assert.equal(clinDOeil(0), null);
  for (let i = 1; i <= 200; i++) assert.ok(clinDOeil(i) >= 0 && clinDOeil(i) < i);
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
});

test("chaque mot est complet et son dessin ne trahit pas son nom", () => {
  assert.equal(new Set(MOTS.map((m) => m.id)).size, MOTS.length);
  const termes = aplatir(MOTS).map((t) => t.romaji);
  assert.deepEqual(termes.filter((t, i) => termes.indexOf(t) !== i), [], "terme en double");
  for (const m of MOTS) {
    for (const c of ["romaji", "kanji", "kana", "dire", "rubrique", "sens", "definition", "dessin"]) assert.ok(m[c], `${m.id}.${c}`);
    assert.ok(DESSINS[m.id], `dessin manquant : ${m.id}`);
    assert.equal(m.morceaux.map((x) => x[0]).join(""), m.kanji, `découpage de ${m.id}`);
    assert.ok(!m.dessin.toLowerCase().includes(m.romaji.toLowerCase()));
    assert.ok(m.voisins.length >= 2 && m.voisins.length <= 3);
  }
});

test("tous les fichiers mis en cache hors ligne existent", () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const liste = [...sw.matchAll(/"\.\/([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
  assert.ok(liste.length > 8);
  for (const f of liste) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
});
