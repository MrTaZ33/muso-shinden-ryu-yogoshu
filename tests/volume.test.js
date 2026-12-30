// Contrôle du personnage en 3D dans tous les gestes. Réparti sur quatre fils : c'est le test le plus long.
import test from "node:test";
import assert from "node:assert/strict";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { GESTES } from "../js/gestes.js";
import { melanger } from "../js/figure.js";
import { creerCorps } from "../js/volume.js";
import { Scene } from "../js/lib/three.js";

const FILS = 4, PAS = 12, SEUIL = 26; // avance permise sur l’articulation la plus rapide, par douzième de mouvement (une paume qui pivote en prend 22)

function controler(ids) {
  const scene = new Scene(), corps = creerCorps(scene), maillages = new Map(), ecarts = [];
  corps(GESTES.jodan.cle);
  scene.traverse((o) => { if (o.geometry && !maillages.has(o.geometry)) maillages.set(o.geometry, o); });
  const objets = [...maillages.values()];
  /** Un point sur sept de chaque maillage, placé dans le monde. */
  const releve = () => {
    scene.updateMatrixWorld();
    return objets.map((o) => {
      const p = o.geometry.attributes.position.array, e = o.matrixWorld.elements, r = new Float32Array(Math.ceil(p.length / 21) * 3);
      for (let i = 0, n = 0; i < p.length; i += 21, n += 3) for (let k = 0; k < 3; k++) r[n + k] = e[k] * p[i] + e[k + 4] * p[i + 1] + e[k + 8] * p[i + 2] + e[k + 12];
      return r;
    });
  };
  for (const id of ids) for (const v of GESTES[id].versions) {
    const poses = v.etapes.flatMap((e) => e.poses);
    // Une image tous les douzièmes de mouvement, au rythme du lecteur.
    for (const suite of [poses, poses.map((p) => p.autre).filter(Boolean)]) suite.slice(1).forEach((p, i) => {
      let avant = null, vieux = null, pire = 0, faux = 0;
      const os = (s) => [s.tete, s.hanche, ...["g", "d"].flatMap((c) => [s[c].main, s[c].coude, s[c].genou, s[c].plante, s[c].orteils, s[c].talon])];
      for (let k = 0; k <= PAS; k++) {
        const s = corps(melanger(suite[i], p, k / PAS), k ? (p.vite ? .34 : .75) / PAS : Infinity), ici = releve(), points = os(s);
        const allure = vieux ? Math.max(...points.map((q, n) => Math.hypot(...q.map((x, a) => x - vieux[n][a])))) : 0;
        ici.forEach((r, m) => {
          for (let n = 0; n < r.length; n += 3) {
            if (!Number.isFinite(r[n] + r[n + 1] + r[n + 2])) faux++;
            // La lame file bien plus vite que le corps : elle n'est pas jugée ici.
            if (avant && Math.hypot(r[n] - s.hanche[0], r[n + 1] - s.hanche[1], r[n + 2] - s.hanche[2]) < 190 && !objets[m].sabre) pire = Math.max(pire, Math.hypot(r[n] - avant[m][n], r[n + 1] - avant[m][n + 1], r[n + 2] - avant[m][n + 2]) - allure);
          }
        });
        avant = ici; vieux = points;
      }
      const ou = `${id}, ${v.nom}, ${suite === poses ? "" : "partenaire, "}pose ${i}`;
      if (faux) ecarts.push(`points impossibles : ${ou}`);
      if (pire > SEUIL) ecarts.push(`saut de ${Math.round(pire)} : ${ou}`);
    });
  }
  return ecarts;
}

if (!isMainThread) parentPort.postMessage(controler(workerData));
else test("le personnage en 3D reste entier et ne saute jamais, dans tous les gestes", async () => {
  const ids = Object.keys(GESTES);
  const parts = await Promise.all(Array.from({ length: FILS }, (_, f) => new Promise((ok, ko) => {
    const w = new Worker(new URL(import.meta.url), { workerData: ids.filter((_, i) => i % FILS === f) });
    w.once("message", ok); w.once("error", ko);
  })));
  assert.deepEqual(parts.flat(), []);
});
