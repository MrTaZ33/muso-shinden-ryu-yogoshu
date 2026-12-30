// Le personnage en volume (Three.js). Il reprend le squelette de figure.js : mêmes poses, mêmes
// étapes, seul le corps change. Chaque partie souple (veste, manches, hakama, doigts) est un tube
// d'anneaux recalculé à chaque image à partir des articulations.
import * as THREE from "./lib/three.js";
import { C } from "./couleurs.js";
import { squelette } from "./figure.js";

/* --- Petits vecteurs --- */
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const moins = (a, b) => plus(a, b, -1);
const sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vec = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unite = (a) => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const entre = (a, b, k) => (typeof a === "number" ? a + (b - a) * k : a.map((v, i) => v + (b[i] - v) * k));
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const passage = (a, b, v) => { const k = borne((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const perp = (a, axe) => unite(plus(a, axe, -sca(a, axe)));
/** Valeur lue dans une table [[position, valeur], …], en ligne droite entre deux entrées. */
const table = (t, x) => { let i = 1; while (i < t.length - 1 && x > t[i][0]) i++; return entre(t[i - 1][1], t[i][1], borne((x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]))); };

/* --- Matières : trois tons en aplat, contour à l'encre --- */
const degrade = new THREE.DataTexture(new Uint8Array([120, 120, 190, 190, 255, 255, 255, 255]), 8, 1, THREE.RedFormat);
degrade.needsUpdate = true;
const matiere = (couleur, autre = {}) => new THREE.MeshToonMaterial({ color: couleur, gradientMap: degrade, ...autre });
const encre = (e) => new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { couleur: { value: new THREE.Color("#0C1728") } },
  vertexShader: `void main() { vec4 q = modelViewMatrix * vec4(position + normal * ${e.toFixed(2)}, 1.0); q.z -= 3.0; gl_Position = projectionMatrix * q; }`,
  fragmentShader: `uniform vec3 couleur; void main() { gl_FragColor = vec4(couleur, 1.0);\n#include <colorspace_fragment>\n }`,
});
const TRAIT = encre(.85), TRAIT_FIN = encre(.45);
const M = {
  veste: matiere("#2A4D7A", { side: THREE.DoubleSide }), hakama: matiere("#FFFFFF", { vertexColors: true, side: THREE.DoubleSide }),
  peau: matiere(C.peau), blanc: matiere(C.blanc, { side: THREE.DoubleSide }), obi: matiere(C.rouge),
  cheveux: matiere("#22303F"), laque: matiere("#1B2028"), fer: matiere(C.ombre), noir: new THREE.MeshBasicMaterial({ color: "#0C1728" }), col: matiere("#1C365A", { side: THREE.DoubleSide }),
  cordon: matiere("#B9A36B"), himo: matiere("#31567A"), acier: matiere("#FFFFFF", { vertexColors: true }),
};
/** Tenue de chacun : le partenaire est en gris clair pour qu'on suive toujours le premier. */
const TENUES = [
  { veste: M.veste, hakama: M.hakama, himo: M.himo, col: M.col },
  { veste: matiere("#8FA3A8", { side: THREE.DoubleSide }), hakama: matiere("#FFE2C4", { vertexColors: true, side: THREE.DoubleSide }), himo: matiere("#5C6B70"), col: matiere("#64777D", { side: THREE.DoubleSide }) },
];
const ACIER = new THREE.Color("#B4C3CB"), TREMPE = new THREE.Color("#F6FAFA"), DOS = new THREE.Color("#8496A1");
const HAKAMA = new THREE.Color("#25405F"), PLI = new THREE.Color("#101E33"), CLAIR = new THREE.Color("#35577C");

/** Tube de `n` anneaux de `m` points. `anneau(i, f)` place les points d'un anneau, `finir` recalcule la lumière. */
class Tube {
  constructor(parent, n, m, mat, { trait = TRAIT, couleurs = false } = {}) {
    Object.assign(this, { n, m });
    const total = n * m + 2, index = [], g = this.g = new THREE.BufferGeometry();
    this.p = new Float32Array(total * 3);
    g.setAttribute("position", new THREE.BufferAttribute(this.p, 3));
    if (couleurs) g.setAttribute("color", new THREE.BufferAttribute(this.c = new Float32Array(total * 3).fill(1), 3));
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) {
      const a = i * m + j, b = i * m + (j + 1) % m;
      index.push(a, b, a + m, b, b + m, a + m);
    }
    for (let j = 0; j < m; j++) index.push(n * m, (j + 1) % m, j, n * m + 1, (n - 1) * m + j, (n - 1) * m + (j + 1) % m);
    g.setIndex(index);
    this.objet = new THREE.Group();
    const corps = new THREE.Mesh(g, mat);
    corps.castShadow = trait === TRAIT; corps.receiveShadow = true; // les petites pièces ne valent pas une ombre
    corps.frustumCulled = false;
    this.objet.add(corps);
    if (trait) { const t = new THREE.Mesh(g, trait); t.frustumCulled = false; this.objet.add(t); }
    parent.add(this.objet);
  }
  poser(k, q) { this.p[k * 3] = q[0]; this.p[k * 3 + 1] = q[1]; this.p[k * 3 + 2] = q[2]; }
  teinter(i, j, c) { const k = (i * this.m + j) * 3; this.c[k] = c.r; this.c[k + 1] = c.g; this.c[k + 2] = c.b; }
  anneau(i, f) { for (let j = 0; j < this.m; j++) this.poser(i * this.m + j, f(j / this.m * 2 * Math.PI, j)); }
  /** Tube plissé : les couleurs ne dépendent que du point, on les pose une fois. */
  plisser() { for (let i = 0; i < this.n; i++) for (let j = 0; j < this.m; j++) { const c = (j % 6) / 5; this.teinter(i, j, i === this.n - 1 || c === 0 ? PLI : c > .75 ? CLAIR : HAKAMA); } return this; }
  /** Anneau ovale : centre, axe du tube, direction u, rayons selon u et selon l'autre côté. */
  ovale(i, c, axe, u, ru, rv = ru) {
    const v = vec(axe, u), { m, p } = this;
    for (let j = 0, k = i * m * 3; j < m; j++, k += 3) {
      const a = j / m * 2 * Math.PI, x = Math.cos(a) * ru, y = Math.sin(a) * rv;
      p[k] = c[0] + u[0] * x + v[0] * y; p[k + 1] = c[1] + u[1] * x + v[1] * y; p[k + 2] = c[2] + u[2] * x + v[2] * y;
    }
  }
  finir(debut, fin) {
    const { n, m, p } = this, milieu = (i) => { const s = [0, 0, 0]; for (let j = 0; j < m; j++) for (let k = 0; k < 3; k++) s[k] += p[(i * m + j) * 3 + k] / m; return s; };
    this.poser(n * m, debut ?? milieu(0)); this.poser(n * m + 1, fin ?? milieu(n - 1));
    this.g.attributes.position.needsUpdate = true;
    this.lumiere();
  }
  /** Normales, comme computeVertexNormals mais sans objets intermédiaires : c'est le calcul le plus lourd de chaque image. */
  lumiere() {
    const { p, g } = this, ix = g.index.array, no = (this.no ??= (g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(p.length), 3)), g.attributes.normal.array)).fill(0);
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
      const ux = p[c] - p[b], uy = p[c + 1] - p[b + 1], uz = p[c + 2] - p[b + 2], vx = p[a] - p[b], vy = p[a + 1] - p[b + 1], vz = p[a + 2] - p[b + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      no[a] += x; no[a + 1] += y; no[a + 2] += z; no[b] += x; no[b + 1] += y; no[b + 2] += z; no[c] += x; no[c + 1] += y; no[c + 2] += z;
    }
    for (let i = 0; i < no.length; i += 3) { const l = Math.hypot(no[i], no[i + 1], no[i + 2]) || 1; no[i] /= l; no[i + 1] /= l; no[i + 2] /= l; }
    g.attributes.normal.needsUpdate = true;
  }
  /** Tube rond le long de points ; `rayons` : nombre, ou [r selon ref, r de côté] par point. */
  suivre(points, rayons, ref, transporte = false) {
    points.forEach((q, i) => {
      const axe = unite(moins(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)])), r = Array.isArray(rayons) ? rayons[i] : rayons;
      const u = perp(ref, axe);
      if (transporte) ref = u; // le tube ne vrille pas, même si le membre passe dans l'axe de `ref`
      this.ovale(i, q, axe, u, ...(Array.isArray(r) ? r : [r]));
    });
    this.finir();
  }
}

/** `n` points régulièrement répartis sur une courbe lisse passant par `pts`. */
function courbe(pts, n) {
  const P = (i) => pts[borne(i, 0, pts.length - 1)];
  return Array.from({ length: n }, (_, k) => {
    const t = k / (n - 1) * (pts.length - 1), i = Math.min(Math.floor(t), pts.length - 2), u = t - i, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    return b.map((v, q) => .5 * (2 * v + (c[q] - a[q]) * u + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * u * u + (3 * v - a[q] - 3 * c[q] + d[q]) * u ** 3));
  });
}
/** Soude les pièces fixes d'un groupe, matière par matière : bien moins d'objets à envoyer à la carte graphique. */
function souder(groupe) {
  groupe.updateMatrixWorld(true);
  const inverse = groupe.matrixWorld.clone().invert(), lots = new Map(), pieces = [];
  groupe.traverse((o) => { if (o.isMesh) pieces.push(o); });
  for (const o of pieces) { const cle = o.material.uuid + o.castShadow; if (!lots.has(cle)) lots.set(cle, []); lots.get(cle).push(o); }
  groupe.clear();
  for (const l of lots.values()) {
    const g = new THREE.BufferGeometry(), index = [], champs = l[0].geometry.attributes.color ? ["position", "normal", "color"] : ["position", "normal"];
    let base = 0;
    const tout = Object.fromEntries(champs.map((c) => [c, []]));
    for (const o of l) {
      const h = o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld));
      for (const c of champs) for (const v of h.attributes[c].array) tout[c].push(v);
      for (const i of h.index.array) index.push(i + base);
      base += h.attributes.position.count;
    }
    for (const c of champs) g.setAttribute(c, new THREE.BufferAttribute(new Float32Array(tout[c]), 3));
    g.setIndex(index);
    const m = new THREE.Mesh(g, l[0].material);
    m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; m.frustumCulled = false;
    groupe.add(m);
  }
  return groupe;
}
const repere = (o, x, y, z, c) => { o.matrixAutoUpdate = false; o.matrix.set(x[0], y[0], z[0], c[0], x[1], y[1], z[1], c[1], x[2], y[2], z[2], c[2], 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; };

/* --- Tête : une boule modelée une fois pour toutes (x devant, y haut, z droite) --- */
const bosse = (n, y, z, sy, sz) => (n[0] > 0 ? Math.exp(-(((n[1] - y) / sy) ** 2) - ((Math.abs(n[2]) - z) / sz) ** 2) : 0);
function visage(n) {
  const [x, y, z] = n, bas = borne(-y), machoire = 1 - .34 * bas ** 1.6;
  const nez = bosse(n, -.1, 0, .13, .1) * 3.7 + bosse(n, .08, 0, .14, .07) * 2.6 + bosse(n, -.16, .1, .06, .06) * 1.1;
  const relief = nez - bosse(n, .1, .36, .1, .15) * 1.7 + bosse(n, .27, .3, .08, .25) * .9 + bosse(n, -.12, .5, .16, .16) * .9
    - bosse(n, -.3, 0, .05, .1) * .5 + bosse(n, -.42, 0, .05, .16) * 1.1 + bosse(n, -.54, 0, .04, .15) * .9 - bosse(n, -.64, 0, .05, .2) * .5 + bosse(n, -.82, 0, .12, .22) * 1.4;
  return [x * (x > 0 ? 19.5 - bas * 1.5 : 21 - bas * 5) + relief, y * (y > 0 ? 23.5 : 24.5), z * 17 * machoire];
}
function boule(f, nx = 64, ny = 44) {
  const g = new THREE.SphereGeometry(1, nx, ny), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f([p.getX(i), p.getY(i), p.getZ(i)]));
  g.computeVertexNormals();
  return g;
}
function creerTete(parent) {
  const o = new THREE.Group(), ajouter = (g, mat, trait = TRAIT) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; o.add(m); if (trait) o.add(new THREE.Mesh(g, trait)); return m; };
  ajouter(boule(visage), M.peau);
  // Cheveux tirés en arrière, noués haut.
  ajouter(boule((n) => {
    const v = visage(n), av = passage(-.35, .75, n[0]), limite = -.42 + av * 1.02 - passage(.75, 1, Math.abs(n[2])) * .1, e = passage(-.06, .08, n[1] - limite);
    const meche = Math.sin(Math.atan2(n[2], n[1] + .3) * 26) * .22;
    return v.map((q, k) => q + n[k] * (-2 + e * (3.9 + meche)));
  }, 80, 52), M.cheveux);
  for (const [c, r] of [[[-13, 24, 0], [6.5, 5, 5.5]], [[-10.5, 21, 0], [3.4, 2.4, 3.4]]]) ajouter(boule((n) => plus(c, n.map((v, k) => v * r[k])), 20, 14), r[0] > 5 ? M.cheveux : M.blanc);
  for (const z of [-1, 1]) {
    ajouter(boule((n) => { const creux = n[2] * z > .3 ? Math.exp(-((Math.hypot(n[0], n[1]) / .55) ** 2)) * 1.6 : 0; return [-1.5 + n[0] * 3.4 - n[1] * .8, -1 + n[1] * 5.6, z * (17.2 - creux) + n[2] * 1.7]; }, 20, 14), M.peau, TRAIT_FIN);
  }
  /** Trait d'encre posé sur le visage, par ses directions (hauteur, côté). */
  const trait = (pts, r) => {
    const surface = pts.map(([y, z]) => { const n = [Math.sqrt(Math.max(0, 1 - y * y - z * z)), y, z]; return plus(visage(n), n, .25); });
    const t = new Tube(o, 14, 6, M.noir, { trait: null });
    t.suivre(courbe(surface, 14), Array.from({ length: 14 }, (_, i) => r * (.35 + .65 * Math.sin((i + .5) / 14 * Math.PI))), [0, 1, .01]);
    return t.objet;
  };
  const ouverts = new THREE.Group(), clos = new THREE.Group();
  for (const z of [-1, 1]) {
    trait([[.27, z * .16], [.32, z * .34], [.27, z * .54]], .75);
    for (const [liste, pts, r] of [[ouverts, [[.08, z * .2], [.15, z * .34], [.1, z * .5]], .6], [ouverts, [[.05, z * .24], [.03, z * .36], [.07, z * .48]], .25], [clos, [[.07, z * .2], [.03, z * .35], [.07, z * .5]], .55]]) liste.add(trait(pts, r));
    const iris = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M.noir), y = .09, n = [Math.sqrt(1 - y * y - .34 ** 2), y, z * .34];
    iris.position.set(...plus(visage(n), n, -.25)); iris.scale.set(.8, 1.5, 1.35); ouverts.add(iris);
  }
  trait([[-.465, -.23], [-.485, 0], [-.465, .23]], .42);
  o.remove(ouverts, clos); souder(o); o.add(souder(ouverts), souder(clos));
  parent.add(o);
  return (s, yeux) => {
    const c = Math.cos(s.regard), n = Math.sin(s.regard);
    repere(o, s.tourner([c, -n, 0]), s.tourner([n, c, 0]), s.tourner([0, 0, 1]), s.tete);
    ouverts.visible = yeux > .5; clos.visible = yeux <= .5;
  };
}

/** Tourne le repère [x, n] vers [x2, n2], d'un angle au plus égal à `max`. */
function pivoter(x, n, x2, n2, max) {
  const A = [x, n, vec(x, n)], B = [x2, n2, vec(x2, n2)];
  const angle = Math.acos(borne((sca(A[0], B[0]) + sca(A[1], B[1]) + sca(A[2], B[2]) - 1) / 2, -1, 1));
  if (angle <= max) return [x2, n2];
  const somme = A.map((a, i) => vec(a, B[i])).reduce((p, q) => plus(p, q)), axe = Math.hypot(...somme) > .05 ? unite(somme) : x; // demi-tour : autour des doigts
  const c = Math.cos(max), d = Math.sin(max), R = (v) => plus(plus(v.map((q) => q * c), vec(axe, v), d), axe, sca(axe, v) * (1 - c));
  const x3 = unite(R(x));
  return [x3, perp(R(n), x3)];
}

/* --- Main : paume et cinq doigts à trois phalanges --- */
// base (devant, côté pouce), longueurs, rayon
const DOIGTS = [[[7.5, 5.4], [7.6, 5, 4], 1.75], [[8.4, 1.8], [8.6, 5.6, 4.2], 1.85], [[7.9, -1.8], [8, 5.2, 4], 1.75], [[6.6, -5.1], [6.2, 4, 3.6], 1.5]];
function creerMain(monde, cote) {
  const parent = new THREE.Group(), o = parent;
  monde.add(o);
  const paume = new Tube(parent, 9, 16, M.peau, { trait: TRAIT_FIN }), doigts = DOIGTS.map(() => new Tube(parent, 11, 8, M.peau, { trait: TRAIT_FIN })), pouce = new Tube(parent, 9, 8, M.peau, { trait: TRAIT_FIN });
  const x = [1, 0, 0], n = [0, 1, 0], t = [0, 0, cote], L = (a, b, c) => [a, c, b * cote], sens = -cote;
  let ferme = -1, avant = null;
  /** centre, x : direction des doigts, n : vers où regarde la paume, f : fermeture de 0 à 1. Les doigts ne sont recalculés que s'ils bougent. */
  return ({ m, ecart, x: x2, n: n2, f }, dt) => {
    // Un poignet ne se retourne pas d'un coup : 14 radians par seconde au plus. `dt` infini : on prend la pose directement.
    if (avant && dt < .12) { [x2, n2] = pivoter(avant.x, avant.n, x2, n2, 14 * dt); f = avant.f + borne(f - avant.f, -9 * dt, 9 * dt); }
    avant = { x: x2, n: n2, f };
    repere(o, x2, n2, vec(x2, n2), plus(m, n2, -ecart));
    if (Math.abs(f - ferme) < .004) return;
    ferme = f;
    [[-13, 3.6, 3.1], [-10, 3.8, 3.1], [-7, 5, 3.3], [-3, 6.4, 3.4], [1, 7, 3.2], [4.5, 7.1, 2.8], [7, 6.8, 2.4], [8.6, 6.2, 1.9], [9.3, 5, 1]].forEach(([a, l, e], i) => paume.ovale(i, L(a, 0, Math.max(0, a) * f * .12), x, sens > 0 ? t : t.map((v) => -v), l, e));
    paume.finir();
    DOIGTS.forEach(([[a, b], longueurs, r], k) => {
      let q = [a, 0], angle = .1 + f * (1.05 + k * .05);
      const pts = [L(a - 2.5, b * .96, 0)];
      longueurs.forEach((l, i) => {
        const bout = [q[0] + Math.cos(angle) * l, q[1] + Math.sin(angle) * l];
        for (const u of [.12, .5, .88]) { const c = entre(q, bout, u); pts.push(L(c[0], b * (1 + (1 - f) * .012 * c[0]), c[1])); }
        q = bout; angle += [.1 + f * 1.35, .08 + f * .95, 0][i];
      });
      pts.push(L(q[0], b * (1 + (1 - f) * .012 * q[0]), q[1]));
      doigts[k].suivre(pts, pts.map((_, i) => r * (i > 9 ? .45 : i > 8 ? .85 : 1)), t);
    });
    const p = [[-6, 3.5, .5], [-2, 7, 1.2], entre([3.5, 10, 1], [1.5, 8, 5.5], f), entre([9, 11, 1.4], [4.5, 6.6, 9.4], f)];
    pouce.suivre(courbe(p.map((q) => L(...q)), 9), [2, 2.6, 2.6, 2.4, 2.1, 2, 1.9, 1.6, .7], n);
  };
}

/** Prises possibles pour une main : fourreau, poignée, dos de la lame. `d` : distance ; `x`, `n` : doigts et paume. */
function prises(s, c) {
  const j = s[c], m = j.main, cote = c === "d" ? 1 : -1, avant = unite(moins(m, j.coude)), r = [];
  const loin = (o, dir, a, b) => { const v = moins(m, o); return Math.hypot(...plus(v, dir, -borne(sca(v, dir), a, b))); };
  const autour = (d, pouce, x) => r.push({ d, x, n: unite(vec(pouce, x)).map((q) => q * cote), f: c === "d" ? s.serre ?? 1 : 1, ecart: 6.2 });
  if (s.sabre) autour(loin(s.sabre.garde, s.sabre.dir, -146, s.lame ? -4 : 50), s.sabre.dir, perp(avant, s.sabre.dir));
  if (s.lame) {
    const { garde, dir, tranchant } = s.lame;
    // Le creux du pouce sur le dos du sabre, les doigts en biais vers le tranchant.
    autour(loin(garde, dir, -54, -4), s.inverse && c === "d" ? dir.map((v) => -v) : dir, unite(plus(tranchant, perp(plus(avant, dir, .4), tranchant), .5)));
    const travers = vec(dir, tranchant);
    r.push({ d: loin(garde, dir, 25, 144), x: travers.map((v) => v * -cote), n: tranchant, f: .22, ecart: 5 });
  }
  return r;
}

/** Où va la paume : autour du sabre s'il est à portée, sinon à plat contre la cuisse. */
function tenueMain(s, c) {
  const j = s[c], m = j.main, cuisse = moins(j.genou, j.hanche), k = borne(sca(moins(m, j.hanche), cuisse) / sca(cuisse, cuisse), .05, .9), impose = s.paumes?.[c];
  if (impose) return { m, ecart: 0, x: s.tourner(impose.x), n: s.tourner(impose.n), f: .12, serre: 1 }; // orientation donnée par la pose
  const cote = c === "d" ? 1 : -1, horiz = 1 - Math.abs(unite(cuisse)[1]);
  let n = unite(plus(unite(moins(plus(j.hanche, cuisse, k), m)), [0, -1, 0], horiz * .25));
  let x = perp(plus(unite(cuisse), s.tourner([0, 0, -cote]), horiz * .22), n), f = .12, ecart = 0;
  // Bras levé, loin de la cuisse : la main prolonge l'avant-bras.
  const leve = passage(45, 95, Math.hypot(...moins(m, plus(j.hanche, cuisse, k))));
  if (leve > 0) { x = unite(entre(x, unite(moins(m, j.coude)), leve)); n = perp(n, x); }
  // Main au sol : à plat, les doigts vers l'avant et l'intérieur.
  const sol = 1 - passage(12, 34, m[1]);
  if (sol > 0) { n = unite(entre(n, [0, -1, 0], sol)); x = perp(entre(x, s.tourner([.95, 0, -.3 * cote]), sol), n); ecart = -5 * sol; }
  const prise = prises(s, c).sort((a, b) => a.d - b.d)[0], serre = prise ? 1 - passage(7, 45, prise.d) : 0;
  if (serre > 0) {
    // L'avant-bras fait tourner la paume : elle pivote autour des doigts au lieu de traverser la main.
    x = unite(entre(x, prise.x, serre)); n = perp(n, x);
    const b = perp(prise.n, x), angle = Math.atan2(sca(vec(n, b), x), sca(n, b)) * serre;
    n = plus(n.map((q) => q * Math.cos(angle)), vec(x, n), Math.sin(angle)); f = entre(f, prise.f, serre); ecart = entre(ecart, prise.ecart, serre);
  }
  return { m, ecart, x, n, f, serre };
}

const articule = (pose) => Object.assign(squelette(pose), { paumes: pose.paumes, inverse: pose.inverse });

/** Les poses viennent du dessin à plat, où la main flotte un peu au-dessus de la cuisse : ici elle s'y pose vraiment. */
function mainsAuContact(pose) {
  const s = articule(pose), mains = { ...pose.mains }, cap = -(pose.cap ?? 0) * Math.PI / 180;
  for (const c of ["g", "d"]) {
    const j = s[c], cuisse = moins(j.genou, j.hanche), k = borne(sca(moins(j.main, j.hanche), cuisse) / sca(cuisse, cuisse), .05, .9), ecart = moins(plus(j.hanche, cuisse, k), j.main);
    const plat = passage(.35, .8, 1 - Math.abs(unite(cuisse)[1])), loin = Math.hypot(...ecart), rayon = entre(25, 22, plat);
    // Trop près, elle entrerait dans le tissu : on l'écarte toujours. Trop loin, on ne la rapproche que d'une cuisse à plat.
    const poids = (loin < rayon ? 1 : plat * (1 - passage(50, 75, loin))) * (1 - tenueMain(s, c).serre);
    const d = unite(ecart).map((v) => v * (loin - rayon) * poids);
    mains[c] = plus(mains[c], [d[0] * Math.cos(cap) - d[2] * Math.sin(cap), d[1], d[0] * Math.sin(cap) + d[2] * Math.cos(cap)]);
  }
  return { ...pose, mains };
}

/* --- Sabre (x : vers la poignée, y : tranchant), même courbe que figure.js. Le fourreau d'un côté, la lame et sa poignée de l'autre --- */
function creerSabre(parent) {
  const fourreau = new THREE.Group(), o = new THREE.Group(), acier = new THREE.Group(), pt = (t) => [t, -((t / 140) ** 2) * 14, 0];
  const suite = (a, b, n) => Array.from({ length: n }, (_, i) => pt(a + (b - a) * i / (n - 1)));
  new Tube(fourreau, 30, 14, M.laque).suivre(suite(-146, -3, 30), Array.from({ length: 30 }, (_, i) => (i === 0 ? [3, 1.8] : i > 27 ? [4.5, 3.2] : [4.1, 2.8])), [0, 1, 0]);
  new Tube(o, 14, 14, M.blanc).suivre(suite(3, 54, 14), Array.from({ length: 14 }, (_, i) => (i === 13 ? [2.6, 1.8] : [3.5 - Math.sin(i / 13 * Math.PI) * .35, 2.6])), [0, 1, 0]);
  const garde = new Tube(o, 4, 32, M.fer);
  [[-1.6, 7.4], [-1.2, 8.2], [1.2, 8.2], [1.6, 7.4]].forEach(([x, r], i) => garde.ovale(i, [x, 0, 0], [1, 0, 0], [0, 1, 0], r, r * .95)); garde.finir();
  for (const [a, b] of [[3, 7], [50.5, 55]]) new Tube(o, 5, 14, M.fer).suivre(suite(a, b, 5), [[3.4, 2.5], [4, 3.1], [4, 3.1], [4, 3.1], [3, 2.2]], [0, 1, 0]);
  // Tresse de la poignée : deux rubans croisés qui laissent voir les losanges.
  for (const [sens, d] of [[1, 0], [-1, .12]]) {
    const n = 150, ruban = new Tube(o, n, 6, M.laque, { trait: null });
    for (let i = 0; i < n; i++) {
      const t = 7 + i / (n - 1) * 43.5, a = sens * (i / (n - 1)) * Math.PI * 9, r = [Math.cos(a), Math.sin(a)], c = plus(pt(t), [0, r[0] * (3.6 + d), r[1] * (2.75 + d)]);
      ruban.ovale(i, c, unite([.6, -r[1] * sens, r[0] * sens]), perp([1, 0, 0], unite([.6, -r[1] * sens, r[0] * sens])), 1.75, .5);
    }
    ruban.finir();
  }
  // Lame : dos, arête et tranchant, plus clair le long de la trempe ; la pointe remonte vers le dos.
  const n = 34, lame = new Tube(acier, n, 8, M.acier, { trait: TRAIT_FIN, couleurs: true });
  for (let i = 0; i < n; i++) {
    const x = -2 - i / (n - 1) * 142.5, fin = borne((-x - 134) / 10.5), [, y] = pt(x), fil = entre(3.7, -3.2, fin ** 2), e = 1 - fin ** 3 * .85;
    [[fil, 0], [entre(1.4, -3.2, fin ** 2), -.75], [-.6, -1.1], [-3.5, -.6], [-3.9, 0], [-3.5, .6], [-.6, 1.1], [entre(1.4, -3.2, fin ** 2), .75]].forEach(([h, l], j) => { lame.poser(i * 8 + j, [x, y + Math.min(h, fil), l * e]); lame.teinter(i, j, [TREMPE, TREMPE, ACIER, DOS, DOS, DOS, ACIER, TREMPE][j]); });
  }
  lame.finir();
  new Tube(acier, 4, 12, M.fer).suivre(suite(-6, -1, 4), Array(4).fill([4.3, 1.7]), [0, 1, 0]);
  souder(o).add(souder(acier)); parent.add(fourreau, o);

  const cordon = new Tube(parent, 26, 7, M.cordon, { trait: TRAIT_FIN }), attache = new THREE.Mesh(new THREE.SphereGeometry(2, 12, 8), M.laque);
  attache.position.set(-20, -.3, 3.6); attache.scale.set(1.6, 1, .8); fourreau.add(attache); souder(fourreau);
  for (const g of [fourreau, o]) g.traverse((x) => { x.sabre = true; }); // repère pour les tests
  return (s) => {
    o.visible = !!(s.sabre || s.lame); acier.visible = !!s.lame;
    fourreau.visible = cordon.objet.visible = !!s.sabre;
    if (s.lame) { const x = s.lame.dir.map((v) => -v), y = s.lame.tranchant; repere(o, x, y, vec(x, y), s.lame.garde); }
    if (!s.sabre) return;
    const { garde: g, dir, tranchant } = s.sabre, z = vec(dir, tranchant), P = (t, y, c) => plus(plus(plus(g, dir, t), tranchant, y), z, c);
    repere(fourreau, dir, tranchant, z, g);
    if (!s.lame) repere(o, dir, tranchant, z, g);
    // Le cordon part de l'attache, passe par-dessus le fourreau et retombe en boucle.
    const bas = (q, d) => [q[0], Math.max(1.5, q[1] - d), q[2]];
    cordon.suivre(courbe([P(-20, 0, 5), P(-23, 5, 3), P(-27, 5, -3), bas(P(-34, 2, -5), 9), bas(P(-52, 0, -5), 19), bas(P(-70, 0, -4.5), 9), P(-76, 4, -3), P(-79, 5, 2)], 26), 1.05, [.3, 1, .2]);
  };
}

/* --- Corps --- */
const VESTE_L = [[-4, [15, 21]], [16, [16.5, 21.5]], [34, [17, 22]], [52, [18.5, 25.5]], [68, [19, 28.5]], [80, [17.5, 29.5]], [88, [15, 26.5]], [94, [12, 19]], [100, [9.5, 11.5]]];
/** Buste habillé : col, ceinture, cordons. Il ne se déforme pas, on le construit une fois, la hanche à l'origine. */
function creerBuste(parent, tenue) {
  const L = (x, y, z) => [x, y, z], haut = [0, 1, 0], devant = [1, 0, 0];
  const tronc = new Tube(parent, 27, 48, tenue.veste), obi = new Tube(parent, 6, 40, M.obi), himo = new Tube(parent, 5, 40, tenue.himo), plastron = new Tube(parent, 14, 24, M.peau, { trait: null });
  const cols = [0, 1].map(() => [new Tube(parent, 30, 8, M.blanc, { trait: TRAIT_FIN }), new Tube(parent, 30, 8, tenue.col, { trait: TRAIT_FIN })]);
  const noeud = [0, 1, 2, 3].map(() => new Tube(parent, 12, 8, tenue.himo, { trait: TRAIT_FIN })), dos = new Tube(parent, 6, 12, tenue.himo);
  /* Veste, et la peau visible dans le V du col. */
  let yS, d, l; // la dernière hauteur lue sert à tout l'anneau
  const S = (y, a, e = 0) => { if (y !== yS) [d, l] = table(VESTE_L, yS = y); return L((d + e) * Math.cos(a), y, (l + e) * Math.sin(a)); };
  for (let i = 0; i < 27; i++) {
    const y = -4 + i * 4;
    tronc.anneau(i, (a) => S(y - Math.max(0, y - 86) * passage(-.2, .6, Math.cos(a)), -a)); // encolure dégagée devant ; le sens de rotation garde la face vers l'extérieur
  }
  tronc.finir();
  const bordCol = (u) => table([[.28, 1.39], [.4, .8], [.5, .36], [.58, 0], [1, -.75]], u);
  for (let i = 0; i < 14; i++) {
    const y = 70 + i * 2.15, l = bordCol(.28 + (98 - y) / 66 * .72);
    plastron.anneau(i, (a) => S(y, -Math.sin(a) * l, .5 + (Math.cos(a) > 0 ? 0 : -3)));
  }
  plastron.finir();
  cols.forEach((couches, k) => {
    // Le pan gauche passe par-dessus le droit.
    const cote = k ? -1 : 1, dessus = k ? .9 : 0;
    couches.forEach((t, col) => {
      const e = (col ? 1.5 : .9) + dessus, large = col ? 3.6 : 3.4, recule = col ? 0 : -.13;
      for (let i = 0; i < 30; i++) {
        const u = i / 29 * (col ? 1 : .57), y = u < .28 ? 99 - u * 4 : 98 - (u - .28) / .72 * 66, a = cote * (u < .28 ? Math.PI - u / .28 * 1.75 : bordCol(u) + recule);
        const q = S(y, a, e), suite = S(y - .8, a - cote * .06, e), axe = unite(moins(suite, q)), n = perp(moins(q, L(0, y, 0)), axe);
        t.ovale(i, q, axe, n, .8, large);
      }
      t.finir();
    });
  });

  /* Ceinture, cordons noués et planche dorsale du hakama. */
  [[20, .6], [21, 2.8], [25, 3.5], [31, 3.5], [36, 3], [37, .6]].forEach(([y, e], i) => obi.anneau(i, (a) => S(y, -a, e))); obi.finir();
  [[11, 1], [12, 2.6], [15.5, 3], [19, 2.6], [20, 1]].forEach(([y, e], i) => himo.anneau(i, (a) => S(y, -a, e))); himo.finir();
  const N = (x, y, z) => { const [d] = table(VESTE_L, 15); return L(d + 3 + x, 15 + y, z); };
  [[[0, 1, 0], [2.5, 3, 4], [2, 1, 9.5], [2, -2, 4], [0, -1, 0]], [[0, 1, 0], [2.5, 3, -4], [2, 1, -9.5], [2, -2, -4], [0, -1, 0]], [[1, 0, 0], [3, -5, 3], [3.5, -13, 4], [3, -20, 4.5]], [[1, 0, 0], [3, -5, -2], [3.5, -11, -3.5], [3, -17, -3.5]]]
    .forEach((pts, k) => noeud[k].suivre(courbe(pts.map((q) => N(...q)), 12), Array(12).fill([2.1, .9]), haut));
  [[12, 13], [15, 13.5], [22, 12.5], [29, 11], [33, 10], [34, 9]].forEach(([y, l], i) => { const [d] = table(VESTE_L, y); dos.ovale(i, L(-d - 2.2, y, 0), haut, devant, i % 5 ? 1.6 : .8, l); }); dos.finir();
}

export function creerCorps(monde, tenue = TENUES[0]) {
  const parent = new THREE.Group(), buste = new THREE.Group();
  monde.add(parent); parent.add(buste);
  creerBuste(buste, tenue); souder(buste);
  const tete = creerTete(parent), sabre = creerSabre(parent), mains = { g: creerMain(parent, -1), d: creerMain(parent, 1) }, cou = new Tube(parent, 7, 20, M.peau);
  const cotes = Object.fromEntries(["g", "d"].map((c) => [c, {
    manche: new Tube(parent, 22, 28, tenue.veste), avant: new Tube(parent, 7, 14, M.peau), jambe: new Tube(parent, 40, 60, tenue.hakama, { couleurs: true }).plisser(),
    pied: new Tube(parent, 14, 18, M.blanc), orteil: new Tube(parent, 7, 10, M.blanc, { trait: TRAIT_FIN }),
  }]));

  /** Met le corps dans une pose, `dt` secondes après la précédente ; sans pose, il disparaît. */
  return (pose, dt = Infinity) => {
    parent.visible = !!pose;
    if (!pose) return null;
    const s = articule(mainsAuContact(pose)), L = s.local, droite = s.tourner([0, 0, 1]);
    const haut = unite(moins(L(0, 1, 0), L(0, 0, 0))), devant = unite(moins(L(1, 0, 0), L(0, 0, 0)));
    repere(buste, devant, haut, droite, s.hanche);
    tete(s, pose.yeux ?? 1); sabre(s);
    cou.suivre(courbe([L(-1, 90, 0), L(0, 98, 0), s.cou, plus(entre(s.cou, s.tete, .6), devant, -1)], 7), [[8, 10], [8, 9], [8, 8.4], [8, 8], [8, 8], [8.4, 8.2], [9, 8.6]], devant);
    for (const [c, k] of [["g", -1], ["d", 1]]) {
      const j = s[c], o = cotes[c];
      bras(o, j, k, haut, droite);
      mains[c](tenueMain(s, c), dt);
      jambe(o.jambe, s, j, k, { devant, haut, droite, L });
      pied(o, j, droite, k);
    }
    return s;
  };

  /** Manche large : elle s'évase vers le poignet et tombe sous l'avant-bras. */
  function bras(o, j, k, haut, droite) {
    const poignet = entre(j.coude, j.main, .78), axe = courbe([plus(plus(j.epaule, droite, -k * 12), haut, 1), plus(j.epaule, haut, -3), entre(j.epaule, j.coude, .5), j.coude, entre(j.coude, j.main, .4), poignet], 20);
    let ref = perp(haut, droite); // devant
    const r = (u) => table([[0, 8], [.08, 11.5], [.2, 14], [.45, 12.5], [.7, 13], [1, 15]], u);
    for (let i = 0; i < 22; i++) {
      const q = Math.min(i, 19), rentre = i > 19 ? (i - 19) * .8 : 0, dir = unite(moins(axe[Math.min(q + 1, 19)], axe[Math.max(q - 1, 0)])), u = ref = perp(ref, dir), v = vec(dir, u), t = q / 19, rayon = r(t), plat = 1 - Math.abs(dir[1]);
      o.manche.anneau(i, (a) => {
        const pli = 1 + .035 * Math.sin(a * 3 + t * 21) * Math.sin(t * Math.PI), e = plus(u.map((x) => x * Math.cos(a) * rayon * pli), v, Math.sin(a) * rayon * pli);
        if (e[1] < 0) e[1] *= 1 + plat * t * t * .75;
        const p = plus(plus(axe[q], e, 1 - rentre * .08), dir, -rentre * 3);
        return [p[0], Math.max(1, p[1]), p[2]];
      });
    }
    o.manche.finir(plus(axe[0], droite, -k * 4), plus(axe[19], unite(moins(axe[19], axe[17])), -9));
    o.avant.suivre(courbe([entre(j.coude, j.main, .3), entre(j.coude, j.main, .6), plus(j.main, unite(moins(j.main, j.coude)), -8)], 7), [7, 7, 6.6, 6, 5.2, 4.4, 3.8], ref, true);
  }

  /** Une jambe de hakama, de la taille au bas : elle plie au genou, et retombe vers le sol quand la cuisse est à plat. */
  function jambe(t, s, j, k, { devant, haut, droite, L }) {
    const a1 = unite(moins(j.genou, j.hanche)), a2 = unite(moins(j.cheville, j.genou)), tourne = (a, vers, b) => plus(a.map((v) => v * Math.cos(b)), vers, Math.sin(b));
    const f1 = perp(vec(droite, a1), a1), f2 = perp(vec(droite, a2), a2), bas = haut.map((v) => -v);
    const repli = (() => { const b = Math.atan2(-sca(a2, f1), sca(a2, a1)); return b < -1 ? b + 2 * Math.PI : Math.max(0, b); })();
    const hancheAngle = Math.atan2(sca(a1, devant), sca(a1, bas)), pan = R3(j.pan), ourlet = plus(j.cheville, a2, -7 + 20 * passage(.88, .99, 1 - Math.abs(a2[1])));
    let i = 0;
    const poser = (centre, axe, f, u) => {
      const w = vec(axe, f), plat = passage(.35, .95, 1 - Math.abs(axe[1])), T = (...v) => table([[0, v[0]], [.12, v[1]], [.5, v[2]], [1, v[3]]], u);
      const av = T(17, 20, 25, 33), ar = T(15, 23, 19, 31), ext = T(12, 17, 27, 33) * (u > .56 ? 1 - .5 * plat : 1) + (u < .56 ? plat * 5 : 0), milieu = sca(moins(centre, s.hanche), droite) * k,
        int = Math.max(T(12, 13, 16, 20), Math.min(36, milieu + 3)), amp = T(.02, .07, .11, .15);
      const corps = T(17, 19, 16, 14), taille = 1 - passage(0, .14, u);
      const { p } = t, sol = Math.max(1.2, centre[1] - 46);
      // Écrit en nombres simples : 4 800 points par image.
      for (let m = 0, q = i * t.m * 3; m < t.m; m++, q += 3) {
        const a = m / t.m * 2 * Math.PI, cran = (m % 6) / 5, face = Math.cos(a), cote = Math.sin(a), dehors = cote * k > 0, bord = dehors ? ext : int;
        const pli = 1 + amp * (face > -.2 ? 1 : .45) * (cran - .7), ef = face * (face > 0 ? av : ar) * pli;
        let ew = cote * bord * pli, y = f[1] * ef + w[1] * ew;
        // Tissu à l'horizontale : le dessus épouse la jambe, le dessous tombe jusqu'au sol en s'ouvrant.
        const h = y / av;
        if (h > 0) y += (h * (corps + cran * 1.6) - y) * plat;
        y += centre[1];
        if (h < 0 && plat > 0) {
          const chute = plat * passage(0, .55, -h) * (1 - taille), c = Math.abs(cote);
          y += (sol - y) * chute;
          // le pan reste à l'aplomb du bord au lieu de rentrer sous la jambe
          ew += chute * ((dehors ? 1.12 : 1) * passage(0, .5, c) / Math.max(.05, c) - 1) * cote * bord;
        }
        p[q] = centre[0] + f[0] * ef + w[0] * ew; p[q + 1] = Math.max(1 + cran * .5, y); p[q + 2] = centre[2] + f[2] * ef + w[2] * ew;
      }
      i++;
    };
    // Taille : l'axe part du buste et tourne vers la cuisse.
    const depart = L(0, 17, k * 9);
    for (let q = 0; q < 8; q++) { const u = q / 7, b = hancheAngle * passage(.15, 1, u), axe = unite(plus(tourne(bas, devant, b), a1, u * .001)); poser(entre(depart, plus(j.hanche, a1, 6), u), axe, perp(vec(droite, axe), axe), u * .16); }
    for (let q = 1; q <= 9; q++) poser(plus(j.hanche, a1, 6 + 74 * q / 9), a1, f1, .16 + q / 9 * .34);
    for (let q = 1; q <= 9; q++) { const u = q / 10, axe = unite(entre(tourne(a1, f1.map((v) => -v), repli * u), a2, u * .15)); poser(plus(entre(plus(j.hanche, a1, 80), plus(j.genou, a2, 4), u), pan, u * .2), axe, perp(vec(droite, axe), axe), .5 + u * .06); }
    for (let q = 0; q < 13; q++) { const u = q / 12; poser(plus(entre(plus(j.genou, a2, 4), ourlet, u), pan, .2 + u * .8), a2, f2, .56 + u * .44); }
    // Ourlet replié vers l'intérieur : le bas paraît épais et ouvert.
    const fin = (i - 1) * t.m, centre = plus(ourlet, pan);
    t.anneau(i, (a, m) => { const q = (fin + m) * 3, p = [t.p[q], t.p[q + 1], t.p[q + 2]]; return entre(p, plus(centre, a2, -6), .12); });
    t.finir(null, plus(centre, a2, -22));
    function R3(p) { return s.tourner([p, 0, 0]); }
  }

  /** Pied en tabi, gros orteil séparé. */
  function pied(o, j, droite, k) {
    const avant = unite(moins(j.plante, j.talon)), sommet = perp(moins(j.cheville, j.talon), avant), dessus = sca(sommet, sommet) > .5 ? sommet : vec(droite, avant), cote = vec(avant, dessus), dedans = sca(cote, droite) * k > 0 ? -1 : 1;
    const bout = unite(moins(j.orteils, j.plante)), hautBout = perp(dessus, bout), ligne = (a, h) => plus(plus(j.talon, avant, a), dessus, h);
    const long = Math.hypot(...moins(j.plante, j.talon)), pts = [], r = [];
    for (const [a, h, e, l] of [[-6, 1, 1.5, 1.5], [-5, 1.5, 4.5, 4], [-1, 3, 6.5, 5.6], [4, 5, 8.6, 6], [9, 5.5, 8.8, 6], [14, 4, 7, 6.2], [20, 2.4, 5.4, 6.8], [25, 1.2, 4.4, 7.6], [long, .4, 3.7, 8]]) { pts.push(ligne(a, h)); r.push([e, l]); }
    for (const [a, e, l] of [[3, 3.3, 7.6], [6, 3, 6.8], [9, 2.6, 5.6], [11, 2, 4], [12, .8, 1.6]]) { pts.push(plus(plus(plus(j.plante, bout, a), cote, -dedans * (a * .22)), hautBout, .2)); r.push([e, l]); }
    const sol = (t) => { for (let q = 1; q < t.p.length; q += 3) if (t.p[q] < .5) t.p[q] = .5; t.finir(); };
    o.pied.suivre(pts, r, dessus); sol(o.pied);
    const orteil = courbe([plus(j.plante, cote, dedans * 4.6), plus(plus(j.plante, bout, 7), cote, dedans * 5.4), plus(plus(j.plante, bout, 13.5), cote, dedans * 5)], 7);
    o.orteil.suivre(orteil, [2.8, 3, 3.1, 3.1, 2.9, 2.3, .8], hautBout); sol(o.orteil);
  }
}

/* --- Décor et lumière --- */
function creerScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#DDE2DA");
  const tapis = new THREE.Group(); scene.add(tapis); scene.tapis = tapis;
  const sol = new THREE.Mesh(new THREE.CylinderGeometry(215, 215, 8, 96), matiere("#C9CDA6")); sol.position.y = -4; sol.receiveShadow = true; tapis.add(sol);
  const bord = new THREE.Mesh(new THREE.CylinderGeometry(221, 221, 6, 96), matiere(C.indigo)); bord.position.y = -5; tapis.add(bord);
  // Nattes : liserés, puis fines lignes de paille.
  const bande = (z, large, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(2 * Math.sqrt(213 ** 2 - z * z), .2, large), mat); m.position.set(0, .05, z); m.receiveShadow = true; tapis.add(m); };
  const paille = matiere("#BCC196"), lisere = matiere("#5D7356");
  for (let z = -204; z <= 204; z += 12) bande(z, .7, paille);
  for (const z of [-92, 92]) bande(z, 7, lisere);
  scene.add(new THREE.HemisphereLight("#FFFFFF", "#C8CBB8", 1.7));
  const soleil = new THREE.DirectionalLight("#FFF6E4", 2.2); soleil.position.set(170, 420, 230); soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -230, right: 230, top: 260, bottom: -230, near: 50, far: 900 });
  soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.bias = -.0012; soleil.shadow.normalBias = 1.6; soleil.shadow.radius = 3;
  scene.add(soleil);
  return scene;
}

/* Un seul moteur pour toute la visite : les navigateurs limitent le nombre de contextes 3D. */
let moteur;
function preparer() {
  const rendu = new THREE.WebGLRenderer({ antialias: true }); // lève une erreur si l'appareil n'a pas la 3D
  rendu.shadowMap.enabled = true;
  const scene = creerScene();
  return { rendu, scene, corps: creerCorps(scene), autre: null, camera: new THREE.PerspectiveCamera(24, 1, 50, 4000) };
}

/** Place à prévoir pour tout un geste, une fois pour toutes : centre au sol, largeur, dépassement au-dessus de la tête, avancée au sol, taille du tapis. */
export function cadrer(poses) {
  const pts = [], bords = [[Infinity, -Infinity], [Infinity, -Infinity]];
  let dessus = 40;
  for (const p of poses) {
    const corps = [p, p.autre].filter(Boolean).map(squelette), tete = Math.max(...corps.map((q) => q.tete[1]));
    for (const q of corps) {
      const ici = [q.g.main, q.d.main, q.g.genou, q.d.genou, q.g.orteils, q.d.orteils, plus(q.hanche, q.tourner([-45, 0, 0])), q.tete];
      if (q.sabre) ici.push(plus(q.sabre.garde, q.sabre.dir, -148));
      if (q.lame) ici.push(plus(q.lame.garde, q.lame.dir, 146), plus(q.lame.garde, q.lame.dir, -56)); else if (q.sabre) ici.push(plus(q.sabre.garde, q.sabre.dir, 58));
      for (const v of ici) { dessus = Math.max(dessus, v[1] - tete + 12); [0, 2].forEach((k, n) => { bords[n] = [Math.min(bords[n][0], v[k]), Math.max(bords[n][1], v[k])]; }); }
      pts.push(...ici);
    }
  }
  const centre = bords.map(([a, b]) => (a + b) / 2), loin = (l) => Math.max(0, ...l.map((v) => Math.hypot(v[0] - centre[0], v[2] - centre[1])));
  return { centre, dessus, large: Math.max(115, loin(pts) + 12), devant: Math.max(60, loin(pts.filter((v) => v[1] < 40))), tapis: Math.max(1, (Math.max(...pts.filter((v) => v[1] < 40).map((v) => Math.hypot(v[0], v[2]))) + 30) / 215) };
}

/** Installe la vue en volume dans `cadre`. `tourner(dx, dy)` et `zoomer(facteur)` sont appelés quand on manipule l'image. */
export function monterVolume(cadre, titre, { tourner, zoomer, redessiner }) {
  const m = (moteur ??= preparer()), { rendu, scene, corps, camera } = m, toile = rendu.domElement, doigts = new Map();
  toile.className = "volume"; toile.setAttribute("role", "img"); toile.setAttribute("aria-label", `${titre} : geste animé en volume, décrit étape par étape`);
  cadre.replaceChildren(toile);
  const taille = () => { const { clientWidth: l, clientHeight: h } = cadre; if (!l || !h) return; rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); };
  const suivi = new ResizeObserver(() => { if (!toile.isConnected || toile.parentNode !== cadre) return suivi.disconnect(); taille(); redessiner(); });
  taille(); suivi.observe(cadre);

  // Un doigt tourne (le défilement vertical de la page reste libre), deux doigts agrandissent.
  toile.onpointerdown = (e) => { doigts.set(e.pointerId, [e.clientX, e.clientY]); toile.setPointerCapture(e.pointerId); };
  toile.onpointerup = toile.onpointercancel = (e) => doigts.delete(e.pointerId);
  toile.onpointermove = (e) => {
    const avant = doigts.get(e.pointerId);
    if (!avant) return;
    const ici = [e.clientX, e.clientY], autre = [...doigts].find(([id]) => id !== e.pointerId)?.[1], ecart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (autre) zoomer(ecart(ici, autre) / Math.max(20, ecart(avant, autre)));
    else tourner(ici[0] - avant[0], ici[1] - avant[1]);
    doigts.set(e.pointerId, ici);
  };

  /** Dessine une pose. `angle` autour du personnage et `hauteur` de vue, en degrés ; `zoom` : 1 = corps entier ; `cadre` : place à prévoir (cadrer). */
  return (pose, angle, hauteur, zoom, cadre) => {
    const t = performance.now() / 1000, dt = t - (m.t ?? -9), s = corps(pose, dt), a = angle * Math.PI / 180, h = hauteur * Math.PI / 180;
    if (pose.autre) m.autre ??= creerCorps(scene, TENUES[1]);
    const s2 = m.autre?.(pose.autre, dt), tete = Math.max(s.tete[1], s2?.tete[1] ?? 0);
    m.t = t;
    scene.tapis.scale.set(cadre.tapis, 1, cadre.tapis);
    // Le cadre suit la taille du personnage : plus près quand il est assis. Le reste est fixé pour tout le geste, l'image ne pompe pas.
    const haut = Math.max(tete + cadre.dessus, 215), pied = haut * .47 * Math.cos(h) + cadre.devant * Math.sin(h);
    const portee = Math.max(haut * 1.16, cadre.large * 1.9 / camera.aspect, pied * 2.25), d = portee / 2 / Math.tan(camera.fov * Math.PI / 360) / zoom;
    const vise = [cadre.centre[0], entre(haut * .47, s.tete[1] * .8, borne(zoom - 1) * .7), cadre.centre[1]];
    camera.position.set(vise[0] - Math.sin(a) * Math.cos(h) * d, vise[1] + Math.sin(h) * d, vise[2] + Math.cos(a) * Math.cos(h) * d);
    camera.lookAt(...vise);
    rendu.render(scene, camera);
  };
}
