import test from "node:test";
import assert from "node:assert/strict";
import { GESTES } from "../js/gestes.js";
import { COURBE, melanger, poignet, squelette } from "../js/figure.js";

const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sca = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const loin = (a, b) => Math.hypot(...plus(a, b, -1));

test("le sabre ne traverse ni la tête ni le corps, dans aucun geste", () => {
  const pb = [];
  for (const [id, g] of Object.entries(GESTES)) for (const v of g.versions) {
    const poses = v.etapes.flatMap((e) => e.poses);
    for (const l of [poses, poses.map((p) => p.autre).filter(Boolean)]) for (let i = 0; i + 1 < l.length; i++) {
      if (!l[i].lame || !l[i + 1].lame || (l[i].lame.dedans && l[i + 1].lame.dedans)) continue;
      let tete = Infinity, corps = Infinity;
      for (let k = 0; k <= 24; k++) {
        const s = squelette(melanger(l[i], l[i + 1], k / 24));
        if (!s.lame) continue;
        const bas = s.local(0, 20, 0), haut = plus(s.local(0, 84, 0), bas, -1), c = plus(s.tete, [0, 2, 0]);
        for (let t = -54; t <= 144; t += 6) {
          const q = plus(s.lame.garde, s.lame.dir, t), r = plus(q, bas, -1);
          tete = Math.min(tete, loin(q, c));
          if (t > 0) corps = Math.min(corps, loin(r, haut.map((x) => x * Math.min(1, Math.max(0, sca(r, haut) / sca(haut, haut))))));
        }
      }
      if (tete < 26 || corps < 16) pb.push(`${id}, pose ${i} : tête ${tete.toFixed(0)}, corps ${corps.toFixed(0)}`);
    }
  }
  assert.deepEqual(pb, []);
});

test("le tranchant mène les coupes, jamais le dos de la lame", () => {
  const pb = [], sansCoupe = ["wakinokamae", "makiotoshi"]; // une garde, un enroulement
  for (const [id, g] of Object.entries(GESTES)) for (const v of sansCoupe.includes(id) ? [] : g.versions) {
    const poses = v.etapes.flatMap((e) => e.poses);
    for (const l of [poses, poses.map((p) => p.autre)]) for (let i = 0; i + 1 < l.length; i++) {
      const a = l[i], b = l[i + 1];
      if (!a?.lame || !b?.lame || a.lame.dedans || b.lame.dedans || !b.vite) continue;
      if (a.prise.g[0] && !b.prise.g[0]) continue; // la main gauche lâche la poignée : chiburi
      const mene = [];
      for (let k = 0; k < 12; k++) {
        const [s, m, t] = [k, k + .5, k + 1].map((q) => squelette(melanger(a, b, q / 12)).lame);
        const pointe = (q) => plus(q.garde, q.dir, 110), d = plus(pointe(t), pointe(s), -1), w = plus(d, m.dir, -sca(d, m.dir)), n = Math.hypot(...w);
        if (n > 4) mene.push(sca(w, m.tranchant) / n);
      }
      // Une coupe est un geste rapide qui arrive tranchant en avant ; les autres arment, bloquent ou piquent.
      if (mene.length > 3 && mene.at(-1) > .6 && Math.min(...mene) < .2) pb.push(`${id}, pose ${i} : ${Math.min(...mene).toFixed(2)}`);
    }
  }
  assert.deepEqual(pb, []);
});

/** Chaque passage d'une pose à la suivante, pour chaque personnage qui a le sabre hors du fourreau. */
function* passages() {
  for (const [id, g] of Object.entries(GESTES)) for (const v of g.versions) {
    const poses = v.etapes.flatMap((e) => e.poses);
    for (const l of [poses, poses.map((p) => p.autre)]) for (let i = 0; i + 1 < l.length; i++)
      if (l[i]?.lame && l[i + 1]?.lame && !l[i].lame.dedans && !l[i + 1].lame.dedans) yield [`${id}, pose ${i}`, l[i], l[i + 1]];
  }
}

test("le poignet n'est jamais cassé", () => {
  const pb = [];
  for (const [nom, a, b] of passages()) for (const c of ["d", "g"]) {
    if (a.lame.guide || b.lame.guide) continue; // dos de la lame sur le fourreau : les doigts se desserrent
    if (a.inverse || b.inverse) continue; // rengainé en prise inversée : la poignée tourne dans les doigts
    for (let k = 0; k <= 8; k++) {
      const p = melanger(a, b, k / 8);
      if (p.prise[c][0] < .95 || p.prise[c][1] < 0) continue;
      const [pli, incl] = poignet(squelette(p), c, a.inverse && c === "d");
      if (Math.abs(pli) > 66 || incl < -55 || incl > 125) { pb.push(`${nom}, main ${c} : pli ${pli.toFixed(0)}, inclinaison ${incl.toFixed(0)}`); break; }
    }
  }
  assert.deepEqual(pb, []);
});

test("les coupes partent du bras, pas du poignet", () => {
  const pb = [], angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, sca(a, b) / Math.hypot(...a) / Math.hypot(...b)))) * 180 / Math.PI;
  for (const [nom, a, b] of passages()) {
    if (!b.vite) continue;
    const s = squelette(a), t = squelette(b), tour = angle(s.lame.dir, t.lame.dir);
    const bras = angle(plus(s.d.main, s.d.epaule, -1), plus(t.d.main, t.d.epaule, -1)), avant = angle(plus(s.d.main, s.d.coude, -1), plus(t.d.main, t.d.coude, -1));
    if (tour > 40 && Math.max(bras, avant) < tour * .3) pb.push(`${nom} : le sabre tourne de ${tour.toFixed(0)}°, le bras de ${Math.max(bras, avant).toFixed(0)}°`);
  }
  assert.deepEqual(pb, []);
});

test("la lame entre et sort par l'ouverture du fourreau, sans en traverser la paroi", () => {
  const pb = [];
  for (const [id, g] of Object.entries(GESTES)) for (const v of g.versions) {
    const poses = v.etapes.flatMap((e) => e.poses);
    for (const l of [poses, poses.map((p) => p.autre)]) for (let i = 0; i + 1 < l.length; i++) {
      if (!l[i]?.lame || !l[i + 1]?.lame || !l[i].sabre || !l[i + 1].sabre) continue;
      for (let k = 0; k <= 12; k++) {
        const { lame, sabre } = squelette(melanger(l[i], l[i + 1], k / 12));
        let entree = Infinity, dedans = 0, ecart = 0;
        for (let t = 0; t <= 142; t += 2) {
          const q = plus(plus(plus(lame.garde, lame.dir, t), lame.tranchant, -COURBE * t * t), sabre.garde, -1), u = -sca(q, sabre.dir); // u : profondeur dans le fourreau
          if (u < -8 || u > 146) continue;
          const r = Math.hypot(...plus(plus(q, sabre.dir, u), sabre.tranchant, COURBE * u * u));
          if (Math.abs(u) <= 2.5) entree = Math.min(entree, r);
          if (u > 10) { ecart = Math.max(ecart, r); if (r < 5) dedans++; }
        }
        if (dedans && (entree > 4 || ecart > 3.2)) { pb.push(`${id}, pose ${i}`); break; }
      }
    }
  }
  assert.deepEqual(pb, []);
});
