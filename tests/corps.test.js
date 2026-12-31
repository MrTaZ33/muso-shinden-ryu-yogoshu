// Le corps pendant les gestes : bras hors du buste, lame hors des jambes, un pied à la fois, lame arrêtée au contact du partenaire.
import test from "node:test";
import assert from "node:assert/strict";
import { GESTES } from "../js/gestes.js";
import { COURBE, dansLeBuste, melanger, squelette } from "../js/figure.js";

const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sca = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
/** Distance du point `q` au segment ab. */
const ecart = (q, a, b) => { const u = plus(b, a, -1), v = plus(q, a, -1); return Math.hypot(...plus(v, u, -Math.min(1, Math.max(0, sca(v, u) / sca(u, u))))); };
const points = (o, de, a) => { const r = []; for (let t = de; t <= a; t += 7) r.push(plus(plus(o.garde, o.dir, t), o.tranchant, -COURBE * t * t)); return r; };
const jambes = (s, q) => Math.min(...["g", "d"].flatMap((c) => [ecart(q, s[c].hanche, s[c].genou), ecart(q, s[c].genou, s[c].cheville)]));

test("bras, lame, fourreau et pieds restent justes pendant tous les gestes", () => {
  const pb = new Set();
  for (const [id, g] of Object.entries(GESTES)) for (const { etapes } of g.versions) {
    const poses = etapes.flatMap((e) => e.poses);
    for (const l of [poses, poses.map((p) => p.autre)]) for (let i = 0; i + 1 < l.length; i++) {
      if (!l[i] || !l[i + 1]) continue;
      const faute = (quoi) => pb.add(`${quoi} : ${id}, pose ${i}`);
      let avant;
      for (let k = 0; k <= 8; k++) {
        const p = melanger(l[i], l[i + 1], k / 8), s = squelette(p), droit = squelette({ ...p, cap: 0, x: 0, z: 0 });
        for (const c of ["g", "d"]) if (dansLeBuste(droit, c) > .4) faute("bras dans le buste");
        if (s.lame && !(p.lame.guide > .5) && points(s.lame, 6, 140).some((q) => jambes(s, q) < 14)) faute("lame dans une jambe");
        if (s.sabre && points(s.sabre, -146, -6).some((q) => jambes(s, q) < 5)) faute("fourreau dans une jambe");
        const a = p.autre && squelette(p.autre);
        if (a && s.lame && points(s.lame, 6, 140).some((q) => ecart(q, a.hanche, a.cou) < 15)) faute("lame dans le partenaire");
        if (avant && Math.min(l[i].hanche[1], l[i + 1].hanche[1]) > 120 && Math.min(...["g", "d"].map((c) => Math.hypot(s[c].cheville[0] - avant[c].cheville[0], s[c].cheville[2] - avant[c].cheville[2]))) > 5) faute("les deux pieds glissent");
        avant = s;
      }
    }
  }
  assert.deepEqual([...pb], []);
});
