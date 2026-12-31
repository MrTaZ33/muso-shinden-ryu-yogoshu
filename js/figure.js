// Personnage articulé. Le corps est décrit en 3D (x : devant, y : haut, z : côté droit du
// personnage, 1 unité ≈ 0,5 cm), puis projeté à plat : les longueurs des membres restent justes
// et le même geste se regarde de profil ou de face.
import { C } from "./couleurs.js";

const CUISSE = 84, TIBIA = 84, BRAS = 56, AVANT_BRAS = 54, TRONC = 92;
const RAD = Math.PI / 180;

const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const moins = (a, b) => plus(a, b, -1);
const scalaire = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norme = (a) => Math.hypot(...a);
const unite = (a) => { const n = norme(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const vectoriel = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Articulation entre `a` et `b` (genou, coude), pliée du côté de `vers`. Longueurs l1 et l2 respectées. */
function articulation(a, b, l1, l2, vers) {
  const axe = unite(moins(b, a)), d = Math.min(norme(moins(b, a)), l1 + l2 - .01);
  const le_long = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const cote = unite(plus(vers, axe, -scalaire(vers, axe)));
  return { pli: plus(plus(a, axe, le_long), cote, Math.sqrt(Math.max(0, l1 * l1 - le_long * le_long))), bout: plus(a, axe, d) };
}

/** Poignet d'une main qui tient le sabre, en degrés : [pli, inclinaison]. Pli : main cassée vers l'avant ou l'arrière. Inclinaison : 0 quand la lame prolonge l'avant-bras, 90 quand elle lui est perpendiculaire. */
export function poignet(s, c, inverse = false) {
  const f = unite(moins(s[c].main, s[c].coude)), d = inverse ? s.lame.dir.map((v) => -v) : s.lame.dir, t = s.lame.tranchant, deg = (r) => r / RAD;
  return [deg(Math.asin(Math.max(-1, Math.min(1, scalaire(f, vectoriel(d, t)))))), deg(Math.atan2(scalaire(f, t), scalaire(f, d)))];
}
/** De combien un bras entre dans le buste, de 0 (dehors) à 1 (au centre). */
export function dansLeBuste(s, c) {
  let pire = 0;
  for (const [a, b] of [[s[c].epaule, s[c].coude], [s[c].coude, s[c].main]]) for (const k of [.4, .7, 1]) {
    const v = moins(plus(a, moins(b, a), k), s.hanche), haut = unite(moins(s.cou, s.hanche)), y = scalaire(v, haut);
    if (y > 4 && y < 80) pire = Math.max(pire, 1 - Math.hypot((v[0] - haut[0] * y) / 24, v[2] / 29));
  }
  return pire;
}
/** Coudes orientés pour que l'avant-bras suive la lame : le poignet reste droit, sans écarter les coudes plus que nécessaire. */
export function accorder(p) {
  if (!p.lame || !p.prise) return p;
  const base = p.coudes ?? [-1, -.5, .6], bras = {}, droit = { ...p, cap: 0, x: 0, z: 0, brut: true };
  for (const [c, signe] of [["g", -1], ["d", 1]]) {
    if (p.prise[c][0] < .5 || p.prise[c][1] < 0) continue;
    const s = squelette({ ...droit, bras: undefined }), axe = unite(moins(s[c].main, s[c].epaule)), b = [base[0], base[1], base[2] * signe];
    const bas = unite(plus(b, axe, -scalaire(b, axe))), cote = vectoriel(axe, bas);
    let mieux = Infinity;
    for (let a = -110; a <= 110; a += 10) {
      const vers = plus(bas.map((v) => v * Math.cos(a * RAD)), cote, Math.sin(a * RAD));
      const essai = squelette({ ...droit, bras: { [c]: vers } }), [pli, incl] = poignet(essai, c, p.inverse && c === "d");
      const cout = (Math.max(0, Math.abs(pli) - 20) / 10) ** 2 + (Math.max(0, incl - 95, -15 - incl) / 10) ** 2 + (a / 35) ** 2 + (dansLeBuste(essai, c) * 11) ** 2;
      if (cout < mieux) { mieux = cout; bras[c] = vers; }
    }
  }
  for (const [c, signe] of [["g", -1], ["d", 1]]) bras[c] ??= [base[0], base[1], base[2] * signe];
  return { ...p, bras };
}

/** Main tenue par la lame : elle suit la poignée pendant tout le mouvement. `prise` : [force, distance à la garde]. */
export function cible(p, c) {
  const [force, d] = p.prise?.[c] ?? [0, 0];
  return force ? melanger(p.mains[c], plus(p.lame.garde, unite(p.lame.axe), -d), force) : p.mains[c];
}

/** Tourne et déplace tout le corps : `cap` en degrés (positif : vers la droite du personnage), `x` et `z` au sol. */
function placer(s, { cap = 0, x = 0, z = 0 }) {
  const c = Math.cos(cap * RAD), n = Math.sin(cap * RAD);
  const tourner = ([a, b, d]) => [a * c - d * n, b, a * n + d * c], poser = (q) => plus(tourner(q), [x, 0, z]);
  const r = { ...s, tourner, monde: poser, local: (...q) => poser(s.local(...q)) };
  for (const k of ["hanche", "tete", "cou"]) r[k] = poser(s[k]);
  for (const k of ["g", "d"]) r[k] = Object.fromEntries(Object.entries(s[k]).map(([m, q]) => [m, Array.isArray(q) ? poser(q) : q]));
  for (const k of ["sabre", "lame"]) if (s[k]) r[k] = { garde: poser(s[k].garde), dir: tourner(s[k].dir), tranchant: tourner(s[k].tranchant) };
  return r;
}

/** Positions de toutes les articulations pour une pose. Si un genou passe sous le sol pendant un mouvement, la hanche monte. */
export function squelette(p) {
  let s = articuler(p);
  for (let i = 0; i < 6; i++) {
    const manque = 3 - Math.min(s.g.genou[1], s.d.genou[1]);
    if (manque <= 0) break;
    p = { ...p, hanche: [p.hanche[0], p.hanche[1] + manque * 1.5] };
    s = articuler(p);
  }
  return s;
}
/** Courbure commune à la lame et au fourreau : écart à la droite = COURBE × distance². */
export const COURBE = 14 / 140 ** 2;
/**
 * Lame guidée par l'entrée du fourreau (`guide`) : elle y passe toujours, à `sortie` de la garde, posée sur le dos (`pose` : écart).
 * Engagée (`engage`), elle suit en plus la courbe du fourreau : elle ne peut pas en traverser la paroi.
 */
export function guider(p) {
  if (!(p.lame?.guide > .999)) return p;
  const { sortie: d, pose, engage } = p.lame, sens = unite(p.sabre.axe), droit = (v, axe) => unite(plus(v, axe, -scalaire(v, axe)));
  const axe = engage > .999 ? unite(plus(sens.map((v) => -v), droit(p.sabre.tranchant, sens), 2 * COURBE * d)) : unite(p.lame.axe);
  const fil = droit(engage > .999 ? p.sabre.tranchant : p.lame.tranchant, axe);
  return { ...p, lame: { ...p.lame, axe, tranchant: fil, garde: plus(plus(p.sabre.garde, axe, -d), fil, COURBE * d * d + pose) } };
}
/** Une main libre contourne le buste, un coude s'en écarte : aucun bras ne passe au travers pendant un mouvement. */
function contourner(main, hanche, haut, avant, force) {
  const v = moins(main, hanche), y = scalaire(v, haut), x = scalaire(v, avant), r = Math.hypot(x / 25, v[2] / 31);
  const k = (1 - r) * Math.min(1, Math.max(0, y / 12), Math.max(0, (92 - y) / 12)) * Math.min(1, (1 - force) * 2);
  if (r >= 1 || k <= 0) return main;
  const n = Math.max(r, .05);
  return plus(plus(main, avant, x / n * k), [0, 0, 1], v[2] / n * k);
}
function articuler(p) {
  p = guider(p);
  const t = p.tronc * RAD, haut = [Math.sin(t), Math.cos(t), 0], avant = [Math.cos(t), -Math.sin(t), 0];
  const hanche = [p.hanche[0], p.hanche[1], 0], local = (x, y, z) => plus(plus(plus(hanche, avant, x), haut, y), [0, 0, 1], z);
  const s = { hanche, local, tete: local(4 + p.tete * .35, TRONC + 36, 0), cou: local(2, TRONC + 10, 0), regard: (p.tronc + p.tete) * RAD };
  const [ex, ey, ez] = p.coudes ?? [-1, -.5, .6], coudes = (signe) => [ex, ey, ez * signe];
  for (const [c, signe] of [["g", -1], ["d", 1]]) {
    const h = local(0, 0, signe * 12), j = p.jambes[c], [cx, cy, cz] = j.cheville;
    // Quand le pied bascule, la cheville monte : les orteils restent posés sur le sol.
    const jambe = articulation(h, [cx, Math.max(cy, 25 * Math.sin(j.pied * RAD) + 6), cz], CUISSE, TIBIA, j.vers ?? [1, -.15, signe * p.ouverture]);
    const cheville = jambe.bout, a = j.pied * RAD, o = j.orteils * RAD, rentre = [0, 0, -signe * 5];
    const plante = plus(plus(cheville, [Math.cos(a), -Math.sin(a), 0], 25), rentre);
    const epaule = local(0, TRONC - 6, signe * 23), but = contourner(cible(p, c), hanche, haut, avant, p.prise?.[c][0] ?? 1);
    let vers = unite(p.bras?.[c] ?? coudes(signe)), bras = articulation(epaule, but, BRAS, AVANT_BRAS, vers);
    for (let i = 0; i < 4 && !p.brut; i++) {
      const dedans = dansLeBuste({ hanche, cou: s.cou, [c]: { epaule, coude: bras.pli, main: bras.bout } }, c);
      if (dedans < .12) break;
      vers = unite(plus(vers, [0, 0, signe], (dedans - .12) * 2.2));
      bras = articulation(epaule, but, BRAS, AVANT_BRAS, vers);
    }
    s[c] = { hanche: h, genou: jambe.pli, cheville, talon: plus(cheville, [Math.cos(a) * -7 - Math.sin(a) * 3, Math.sin(a) * 7 - 3 * Math.abs(Math.cos(a)), 0]), plante, orteils: plus(plante, [Math.cos(o), -Math.sin(o), 0], 11), epaule, coude: bras.pli, main: bras.bout, pan: j.pan ?? 0 };
  }
  for (const objet of ["sabre", "lame"]) if (p[objet]) {
    const { garde, axe, tranchant } = p[objet], dir = unite(axe);
    s[objet] = { garde, dir, tranchant: unite(plus(tranchant, dir, -scalaire(tranchant, dir))) };
  }
  // Bras trop court en cours de route : c'est le sabre qui se rapproche, pas la main qui le lâche.
  if (p.prise?.d[0] > .5 && !(p.lame.guide > .999)) s.lame.garde = plus(s.d.main, s.lame.dir, p.prise.d[1]);
  // Lame presque sortie du fourreau, bras tendu : les doigts se desserrent, la poignée pivote dans la main.
  const serre = p.lame?.guide > .999 ? 1 - .45 * Math.min(1, Math.max(0, (p.lame.sortie - 70) / 60)) : 1;
  return { ...placer(s, p), serre };
}

/* --- Interpolation entre deux poses (même structure) --- */
export function melanger(a, b, k) {
  if (typeof a === "number") return a + (b - a) * k;
  if (Array.isArray(a)) return a.map((v, i) => melanger(v, b[i], k));
  if (a && typeof a === "object") return Object.fromEntries(Object.keys({ ...a, ...b }).map((c) => [c, a[c] === undefined ? b[c] : b[c] === undefined ? a[c] : melanger(a[c], b[c], k)]));
  return b;
}

/* --- Projection --- */
export const VUES = { profil: -24, face: -90 };
const PENTE = 13 * RAD;

function camera(angle) {
  const c = Math.cos(angle * RAD), s = Math.sin(angle * RAD), cp = Math.cos(PENTE), sp = Math.sin(PENTE);
  return ([x, y, z]) => { const px = x * c + z * s, pz = -x * s + z * c; return [208 + px, 412 - y * cp + pz * sp, pz * cp + y * sp]; };
}

const SPHERE = [];
for (let i = -4; i <= 4; i++) for (let j = 0; j < 20; j++) { const u = i * 20 * RAD, v = j / 20 * 2 * Math.PI; SPHERE.push([Math.cos(u) * Math.cos(v), Math.sin(u), Math.cos(u) * Math.sin(v)]); }
SPHERE.push([0, 1, 0], [0, -1, 0]);
/** Boule posée au plus bas sur le sol : rien ne passe au travers. */
let regardeur = [0, 0, 1]; // direction de la caméra : au-dessus du sol, le bord vu d'une boule suffit
const boule = (c, r) => c[1] >= r ? disque(c, regardeur, r) : SPHERE.map((n) => { const q = plus(c, n, r); return [q[0], Math.max(0, q[1]), q[2]]; });
/** Disque perpendiculaire à `axe` (bas du hakama, garde du sabre). */
function disque(c, axe, r) {
  const n = unite(axe), u = unite(vectoriel(n, Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = vectoriel(n, u);
  return Array.from({ length: 20 }, (_, i) => { const a = i / 10 * Math.PI, q = plus(plus(c, u, r * Math.cos(a)), v, r * Math.sin(a)); return [q[0], Math.max(0, q[1]), q[2]]; });
}

/** Contour convexe d'un nuage de points projetés. */
function contour(points) {
  const p = points.map(([x, y]) => [x, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const tour = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const moitie = (l) => { const r = []; for (const q of l) { while (r.length > 1 && tour(r.at(-2), r.at(-1), q) <= 0) r.pop(); r.push(q); } r.pop(); return r; };
  return "M" + [...moitie(p), ...moitie(p.reverse())].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
}

/** Dessine une pose. Renvoie le contenu SVG (repère 400 × 480). */
export function dessinerFigure(pose, angle = VUES.profil) {
  const a = angle * RAD;
  regardeur = [-Math.sin(a) * Math.cos(PENTE), Math.sin(PENTE), Math.cos(a) * Math.cos(PENTE)];
  const cam = camera(angle), parts = [], ombres = [];
  for (const p of pose.autre ? [pose.autre, pose] : [pose]) corps(p, cam, parts, ombres, p === pose ? C.indigo : C.bleu);
  return ombres.join("") + parts.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join("");
}

function corps(pose, cam, parts, ombres, veste) {
  const s = squelette(pose), profondeur = (q) => cam(q)[2];
  const forme = (nuage) => contour(nuage.map(cam)), ligne = (pts) => "M" + pts.map((q) => cam(q).slice(0, 2).map((v) => v.toFixed(1)).join(" ")).join("L");
  const ajouter = (z, svg) => parts.push([z, svg]);
  /** Plusieurs formes fondues en une : contour d'abord, aplat ensuite. */
  const fondre = (formes, couleur, extra = "") => `<g ${extra}><path d="${formes.join("")}" fill="${C.nuit}" stroke="${C.nuit}" stroke-width="4" stroke-linejoin="round"/><path d="${formes.join("")}" fill="${couleur}"/></g>`;

  const centre = profondeur(s.hanche), face = profondeur(s.local(1, 0, 0)) - profondeur(s.local(0, 0, 0)) > .6;
  for (const c of ["g", "d"]) {
    const j = s[c], pan = s.tourner([j.pan, 0, 0]), bas = plus(j.cheville, unite(moins(j.genou, j.cheville)), 16), axe = moins(j.cheville, j.genou);
    const pied = [forme([...boule(j.talon, 7), ...boule(j.cheville, 7), ...boule(j.plante, 6)]), forme([...boule(j.plante, 6), ...boule(j.orteils, 5)])];
    const peau = [forme([...boule(j.hanche, 11), ...boule(j.genou, 9)]), forme([...boule(j.genou, 9), ...boule(j.cheville, 6)])];
    const tissu = [forme([...boule(j.hanche, 21), ...boule(j.genou, 18)]), forme([...boule(j.genou, 18), ...disque(plus(bas, pan), axe, 25)])];
    const z = (profondeur(j.hanche) + profondeur(j.genou) + profondeur(j.cheville)) / 3;
    // Le hakama laisse deviner la jambe : c'est elle qu'on veut suivre.
    ajouter(z, `${fondre(pied, C.blanc)}<path d="${peau.join("")}" fill="${C.peau}"/>${fondre(tissu, c === "g" ? C.nuit : veste, `opacity=".78"`)}<path d="${ligne([plus(j.hanche, [0, -14, 0]), j.genou, plus(bas, pan)])}" fill="none" stroke="${C.bleu}" stroke-width="2.5" stroke-linejoin="round"/>`);

    const milieu = melanger(j.coude, j.main, .72);
    const bras = [forme([...boule(j.epaule, 13), ...boule(j.coude, 13)]), forme([...boule(j.coude, 13), ...disque(milieu, moins(j.main, j.coude), 16)])];
    const main = `<path d="${forme([...boule(j.main, 7), ...boule(melanger(j.coude, j.main, .7), 5)])}" fill="${C.peau}" stroke="${C.nuit}" stroke-width="2"/>`;
    const manche = fondre(bras, c === "g" ? C.nuit : veste);
    ajouter(profondeur(j.epaule) + (profondeur(j.hanche) > centre ? 14 : -6) + (face ? 40 : 0), profondeur(j.main) > profondeur(j.coude) + 12 ? manche + main : main + manche);
  }

  const L = s.local, tronc = [...boule(L(0, 6, -10), 19), ...boule(L(0, 6, 10), 19), ...boule(L(0, TRONC - 6, -16), 15), ...boule(L(0, TRONC - 6, 16), 15), ...boule(L(0, TRONC + 2, 0), 12)];
  const ceinture = [...disque(L(0, 16, 0), moins(L(0, 1, 0), L(0, 0, 0)), 24), ...disque(L(0, 32, 0), moins(L(0, 1, 0), L(0, 0, 0)), 23)];
  const devant = profondeur(L(1, 0, 0)) > profondeur(L(0, 0, 0));
  ajouter(profondeur(L(0, 40, 0)) + 4, `<path d="${forme([...boule(s.cou, 8), ...boule(plus(s.tete, [0, -10, 0]), 8)])}" fill="${C.peau}"/>${fondre([forme(tronc)], veste)}
    ${devant ? `<path d="${ligne([L(8, TRONC + 8, -9), L(20, 48, 2), L(8, TRONC + 8, 9)])}Z" fill="${C.blanc}"/><path d="${ligne([L(8, TRONC + 8, -9), L(20, 46, 3), L(22, 34, 8)])}M${ligne([L(8, TRONC + 8, 9), L(20, 52, 0)]).slice(1)}" fill="none" stroke="${C.nuit}" stroke-width="2.5"/>` : ""}
    <path d="${forme(ceinture)}" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="1.5"/>`);
  ajouter(profondeur(s.tete) + 30, tete(s, cam, forme, pose.yeux ?? 1));

  if (s.sabre) {
    const { garde, dir, tranchant } = s.sabre, point = (t) => plus(plus(garde, dir, t), tranchant, -((t / 140) ** 2) * 14); // même courbe que la lame
    const pts = (a, b) => Array.from({ length: 9 }, (_, i) => point(a + (b - a) * i / 8)), trait = (a, b, l, coul) => `<path d="${ligne(pts(a, b))}" fill="none" stroke="${coul}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
    ajouter(profondeur(point(-75)) + (pose.sabre.devant ?? 0), trait(-146, -3, 11, C.papier) + trait(-146, -3, 8, C.nuit));
    if (!pose.sabre.vide) ajouter(profondeur(point(28)) + 6 + (pose.sabre.devant ?? 0), `${trait(4, 54, 12, C.papier)}${trait(4, 54, 9, C.nuit)}<path d="${ligne(pts(9, 50))}" fill="none" stroke="${C.papier}" stroke-width="3.5" stroke-dasharray="4 5"/><path d="${forme([...disque(point(0), dir, 12), ...disque(point(3), dir, 12)])}" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="1.5"/>`);
  }

  if (pose.lame) {
    const { garde, dir, tranchant: fil } = s.lame;
    const point = (t, l = 0) => plus(plus(garde, dir, t), fil, l - (Math.max(0, t) / 140) ** 2 * 14);
    const bord = (l) => [0, 35, 70, 105, 130].map((t) => point(t, l)), pointe = point(144, -4);
    // Dans le fourreau, la lame est dessinée juste derrière lui : seule la partie sortie se voit.
    ajouter(pose.lame.dedans ? profondeur(plus(s.sabre.garde, s.sabre.dir, -75)) - 1 : profondeur(point(60)) + 12, `<path d="${ligne([...bord(3.5), pointe, ...bord(-3.5).reverse()])}Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="1.8" stroke-linejoin="round"/>`);
    ajouter(profondeur(point(-24)) + 8, `<path d="${ligne([point(-4), point(-54)])}" stroke="${C.nuit}" stroke-width="9" stroke-linecap="round"/><path d="${ligne([point(-9), point(-50)])}" stroke="${C.papier}" stroke-width="3.5" stroke-dasharray="4 5"/><path d="${forme([...disque(point(0), dir, 12), ...disque(point(-3), dir, 12)])}" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="1.5"/>`);
  }

  const [ox, oy] = cam([s.hanche[0], 0, s.hanche[2]]);
  ombres.push(`<ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="88" ry="17" fill="${C.nuit}" opacity=".16"/>`);
}

function tete(s, cam, forme, yeux) {
  const co = Math.cos(s.regard), si = Math.sin(s.regard);
  const T = (x, y, z) => plus(s.tete, s.tourner([x * co + y * si, -x * si + y * co, z]));
  const zone = (r, garder) => SPHERE.filter(garder).map((n) => T(n[0] * r, n[1] * r * 1.12, n[2] * r * .92));
  const deFace = cam(T(1, 0, 0))[2] - cam(s.tete)[2];
  const crane = forme([...zone(20, () => true), T(23, -3, 0), T(14, -21, 0)]);
  const nuque = `<path d="${forme(zone(21.5, (n) => n[0] < .1 && n[1] > -.7))}" fill="${C.nuit}"/>`;
  const dessus = `<path d="${forme(zone(21.5, (n) => n[1] > .5))}" fill="${C.nuit}"/><path d="${forme(boule(T(-13, 24, 0), 6.5))}" fill="${C.nuit}"/>`;
  const trait = (z, y, l) => { const a = cam(T(17, y, z - 4)), b = cam(T(17, y, z + 4)); return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${C.nuit}" stroke-width="${l}" stroke-linecap="round"/>`; };
  const oeil = (z) => {
    const m = cam(T(18, 0, z));
    if (m[2] <= cam(T(4, 0, 0))[2]) return "";
    return trait(z, 6, 1.8) + (yeux > .5 ? `<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="2.3" fill="${C.nuit}"/>` : trait(z, -1, 2.2));
  };
  const visage = `<path d="${crane}" fill="${C.peau}" stroke="${C.nuit}" stroke-width="1.5"/>`;
  return (deFace > .7 ? nuque + visage : visage + nuque) + dessus + oeil(-8) + oeil(8);
}
