import test from "node:test";
import assert from "node:assert/strict";
import { GESTES } from "../js/gestes.js";
import { melanger, squelette } from "../js/figure.js";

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
