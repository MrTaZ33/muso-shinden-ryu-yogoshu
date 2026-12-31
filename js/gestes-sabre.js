// Gestes au sabre : phases du kata, coupes, gardes, déplacements, techniques à deux, temps.
// Étapes non relues par le professeur : les fiches restent « À vérifier ».
import { accorder, cible, guider, melanger, poignet, squelette } from "./figure.js";
import { debout, engager, K } from "./poses.js";

export const e = (texte, ...poses) => ({ texte, poses });
/** Coupe en dégainant : si le bras finit tendu, il l'est déjà quand la lame passe devant soi, sans se replier en chemin. */
function tendre(m, b, garde, axe) {
  const bras = (p, main) => { const { epaule } = squelette({ ...p, cap: 0, x: 0, z: 0 }).d; return main.map((q, i) => q - epaule[i]); };
  if (Math.hypot(...bras(b, cible(b, "d"))) < 105) return;
  const v = bras(m, garde.map((q, i) => q - axe[i] * 12)), k = Math.sqrt(Math.max(1, 106 ** 2 - v[1] ** 2)) / Math.hypot(v[0], v[2]);
  garde[0] += v[0] * (k - 1); garde[2] += v[2] * (k - 1);
}
/* --- Trajet du sabre entre deux poses : ni dans la tête, ni dans le corps --- */
const somme = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sca = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), uni = (a) => { const n = Math.hypot(...a) || 1; return a.map((v) => v / n); };
/** Point du buste, dans le repère du personnage (même calcul que figure.js). */
const buste = (p, x, y) => { const t = p.tronc * Math.PI / 180; return [p.hanche[0] + x * Math.cos(t) + y * Math.sin(t), p.hanche[1] + y * Math.cos(t) - x * Math.sin(t), 0]; };
const tete = (p) => somme(buste(p, 4 + p.tete * .35, 128), [0, 2, 0]);
/** Distance du sabre à la tête, et de la lame au buste. */
function ecart(p) {
  const { garde } = p.lame, axe = uni(p.lame.axe), c = tete(p), bas = buste(p, 0, 20), haut = somme(buste(p, 0, 84), bas, -1);
  let t1 = Infinity, t2 = Infinity;
  for (let t = -54; t <= 144; t += 6) {
    const q = somme(garde, axe, t);
    t1 = Math.min(t1, Math.hypot(...somme(q, c, -1)));
    if (t > 0) { const r = somme(q, bas, -1); t2 = Math.min(t2, Math.hypot(...somme(r, haut, -Math.min(1, Math.max(0, sca(r, haut) / sca(haut, haut)))))); }
  }
  return [t1, t2];
}
const LIBRE = [30, 19];
/** Le sabre va-t-il de a à b sans rien toucher ? Les poses de départ et d'arrivée fixent ce qu'on peut exiger. */
function passe(a, b) {
  if (a.lame.dedans && b.lame.dedans) return true;
  const e = [ecart(a), ecart(b)], seuil = LIBRE.map((v, i) => Math.min(v, e[0][i] - 1, e[1][i] - 1));
  for (let k = 1; k < 16; k++) {
    const m = { ...melanger({ lame: { garde: a.lame.garde, axe: a.lame.axe }, hanche: a.hanche, tronc: a.tronc, tete: a.tete }, { lame: { garde: b.lame.garde, axe: b.lame.axe }, hanche: b.hanche, tronc: b.tronc, tete: b.tete }, k / 16) };
    if (ecart(m).some((v, i) => v < seuil[i])) return false;
  }
  return true;
}
/** Points de passage, depuis la tête : [garde, direction]. */
const DETOURS = [
  [[22, 38, -26], [-.8, .55, -.2]], [[22, 38, 26], [-.8, .55, .2]], // au-dessus, par la gauche ou la droite
  [[46, 12, 0], [.1, .99, 0]], [[52, 0, 26], [.35, .8, .45]], [[52, 0, -20], [.35, .8, -.45]], // devant, pointe en haut
  [[40, -14, 44], [-.1, .2, .97]], [[62, -12, -14], [.2, .15, -.97]], [[74, -48, 14], [.4, -.05, -.92]], // à plat, sur les côtés
];
/** Pose intermédiaire : le corps à mi-chemin, le sabre où on le demande. */
function etapeSabre(a, b, k, garde, axe) {
  const m = melanger(a, b, k), g = a.prise.g[0] && b.prise.g[0] && a.prise.g[1] === b.prise.g[1] ? 1 : 0, sur = (d) => somme(garde, axe, -d);
  const { autre, ...seul } = m;
  const pose = () => ({ ...seul, vite: b.vite, prise: { d: [1, 12], g: [g, 42] }, lame: { ...m.lame, garde, axe, dedans: false, guide: 0, engage: 0 }, mains: { g: g ? sur(42) : m.mains.g, d: sur(12) } });
  // Une main ne suit pas : le sabre se rapproche d'autant.
  for (const c of g ? ["d", "g", "d"] : ["d"]) {
    const p = { ...pose(), cap: 0, x: 0, z: 0 }, manque = somme(squelette(p)[c].main, p.mains[c], -1);
    if (Math.hypot(...manque) > .5) garde = somme(garde, manque);
  }
  return pose();
}
/** Poses à ajouter entre a et b pour un personnage : le plus court détour qui ne touche rien. */
function detour(a, b) {
  if (passe(a, b)) return [];
  const long = (l) => l.slice(1).reduce((s, p, i) => s + Math.hypot(...somme(p.lame.garde, l[i].lame.garde, -1)) + 70 * Math.acos(Math.max(-1, Math.min(1, sca(uni(p.lame.axe), uni(l[i].lame.axe))))), 0);
  const point = (d, k) => { const m = melanger(a, b, k); return etapeSabre(a, b, k, somme(tete(m), d[0]), uni(d[1])); };
  const essais = [...DETOURS.map((d) => [point(d, .5)]), ...DETOURS.flatMap((d) => DETOURS.filter((f) => f !== d).map((f) => [point(d, .35), point(f, .7)]))];
  return essais.map((l) => [long([a, ...l, b]), l]).sort((p, q) => p[0] - q[0]).find(([, l]) => { const s = [a, ...l, b]; return s.slice(1).every((p, i) => passe(s[i], p)); })?.[1] ?? [];
}
/** Coupe en dégainant : c'est le bras entier qui balaie depuis l'épaule, de la gauche vers la droite, et la lame suit. Le poignet ne fait que finir. */
function balayer(a, b) {
  const seul = (p) => squelette({ ...p, cap: 0, x: 0, z: 0 }).d.epaule, bras = (p) => somme(cible(p, "d"), seul(p), -1);
  const polaire = ([x, y, z]) => [Math.atan2(z, x), Math.atan2(y, Math.hypot(x, z)), Math.hypot(x, y, z)];
  const [, ha, ra] = polaire(bras(a)), [tb, hb, rb] = polaire(bras(b)), gauche = uni([.45, -.05, -.9]), fin = uni(b.lame.axe);
  const depart = Math.min(tb - .35, Math.max(-.68, tb - .75 * Math.acos(sca(gauche, fin))));
  return [[.35, 0, gauche], [.68, .5, uni(somme(gauche, fin))]].map(([k, part, axe]) => {
    const m = melanger(a, b, k), t = depart + (tb - depart) * part, h = ha + (hb - ha) * (.35 + .5 * part), r = Math.max(ra, rb) - 1;
    const main = somme(seul(m), [Math.cos(t) * Math.cos(h) * r, Math.sin(h) * r, Math.sin(t) * Math.cos(h) * r]);
    return etapeSabre(a, b, k, somme(main, axe, 12), axe);
  });
}
/** Si la lame doit presque se retourner, elle passe par le côté au lieu de basculer d'un coup : à plat vers la gauche en sortant du fourreau ou en revenant vers l'épaule gauche (la pointe part vers l'arrière comme un estoc), sinon par le haut. */
function chemin(a, b) {
  if (!a?.lame || !b?.lame) return [];
  if (a.lame.guide && b.lame.guide) return [];
  if (b.lame.guide && !b.lame.engage) { // la lame vient se poser sur l'entrée du fourreau par le dessus
    const p = etapeSabre(a, b, .6, somme(b.sabre.garde, [16, 24, 20]), uni([.15, .14, -1]));
    p.lame.tranchant = b.lame.tranchant;
    return [...chemin(a, p), p];
  }
  if (a.lame.dedans && a.lame.sortie < 140) { // la lame sort d'abord entièrement, dans l'axe du fourreau
    const s = { ...engager(melanger(a, b, .3), "sort"), vite: b.vite };
    delete s.autre;
    return [s, ...chemin(s, b)];
  }
  let l = [a, b];
  if (a.lame.dedans && b.vite && !b.lame.dedans && !b.prise.g[0] && sca(uni(a.lame.axe), uni(b.lame.axe)) < .1) l = [a, ...balayer(a, b), b];
  else   if (sca(a.lame.axe, b.lame.axe) <= (a.lame.dedans && b.vite ? -.3 : -.6) && !b.lame.dedans) {
    const m = melanger(a, b, .5), haut = a.prise.g[0] && b.prise.g[0] && a.prise.g[1] === b.prise.g[1];
    const axe = a.lame.dedans ? [.3, -.05, -.95] : haut ? (a.lame.axe[1] < -.4 || (b.vite && Math.abs(a.lame.axe[1]) + Math.abs(b.lame.axe[1]) < .2) ? [.98, .1, -.17] : [.1, .995, 0]) : b.lame.axe[0] < -.6 ? [.3, .06, -.95] : [.35, .75, -.56], g = somme(m.lame.garde, [6, haut ? 24 : 8, 0]);
    if (a.lame.dedans) tendre(m, b, g, axe);
    l = [a, etapeSabre(a, b, .5, g, axe), b];
  }
  return trancher(a, l.slice(1).flatMap((p, i) => [...detour(l[i], p), p]).slice(0, -1), b);
}
/** Hors d'une coupe, la lame roule dans les mains autant qu'il le faut pour que les poignets restent droits. */
function rouler(p) {
  const axe = uni(p.lame.axe), t = uni(somme(p.lame.tranchant, axe, -sca(p.lame.tranchant, axe))), n = [axe[1] * t[2] - axe[2] * t[1], axe[2] * t[0] - axe[0] * t[2], axe[0] * t[1] - axe[1] * t[0]];
  const gene = (q) => { const s = squelette(q); return ["d", "g"].reduce((g, c) => { if (q.prise[c][0] < .95 || q.prise[c][1] < 0) return g; const [pli, incl] = poignet(s, c, q.inverse && c === "d"); return g + Math.max(0, Math.abs(pli) - 40, incl - 105, -35 - incl); }, 0); };
  if (!gene(accorder(p))) return p;
  let mieux = Infinity, choix = p;
  for (let a = -120; a <= 120; a += 20) {
    const r = a * Math.PI / 180, q = { ...p, lame: { ...p.lame, tranchant: t.map((v, i) => v * Math.cos(r) + n[i] * Math.sin(r)) } }, g = gene(accorder(q)) + Math.abs(a) / 8;
    if (g < mieux) { mieux = g; choix = q; }
  }
  return choix;
}
/** Dans une coupe, c'est le tranchant qui mène, jamais le dos : les poses de passage tournent la lame dans le sens du mouvement. */
function trancher(a, l, b) {
  const pointe = (p) => somme(p.lame.garde, uni(p.lame.axe), 110), vers = (p, q, axe) => { const d = somme(pointe(q), pointe(p), -1); return somme(d, axe, -sca(d, axe)); };
  const fin = uni(b.lame.axe), arrivee = vers(l.at(-1) ?? a, b, fin);
  if (!b.vite || b.lame.dedans || sca(uni(arrivee), uni(b.lame.tranchant)) < .3) return l.map(rouler); // on arme, on ne coupe pas
  return l.map((p, i) => { const d = vers(p, l[i + 1] ?? b, uni(p.lame.axe)); return Math.hypot(...d) < 20 ? p : { ...p, lame: { ...p.lame, tranchant: uni(d) } }; });
}
/** Pied d'une pose, vu du sol, et l'inverse. */
const auSol = (p, c) => { const [x, y, z] = p.jambes[c].cheville, r = p.cap * Math.PI / 180; return [x * Math.cos(r) - z * Math.sin(r) + p.x, y, x * Math.sin(r) + z * Math.cos(r) + p.z]; };
const duSol = (p, [x, y, z]) => { const r = p.cap * Math.PI / 180, a = x - p.x, b = z - p.z; return [a * Math.cos(r) + b * Math.sin(r), y, b * Math.cos(r) - a * Math.sin(r)]; };
/** On ne glisse pas des deux pieds à la fois : l'un se pose, puis l'autre le suit. `l` : poses de passage entre a et b. */
function marcher(a, l, b) {
  const chemin = (c) => { const d = somme(auSol(b, c), auSol(a, c), -1); return Math.hypot(d[0], d[2]); }, court = Math.min(chemin("g"), chemin("d"));
  if (court < 24 || Math.min(a.hanche[1], b.hanche[1]) < 120) return l;
  if (!l.length) { const { autre, ...q } = melanger(a, b, .5), m = b.vite || !q.lame ? guider(q) : rouler(guider(q)); l = [{ ...m, vite: b.vite, lent: b.lent, ...(m.prise ? { mains: { g: cible(m, "g"), d: cible(m, "d") } } : {}) }]; }
  const pose = (p, k, premier) => {
    const jambes = Object.fromEntries(["g", "d"].map((c) => { const t = Math.min(1, Math.max(0, c === premier ? k * 2 : k * 2 - 1)), q = melanger(a.jambes[c], b.jambes[c], t); return [c, { ...q, cheville: duSol(p, melanger(auSol(a, c), auSol(b, c), t)) }]; }));
    // Hanche assez basse pour que les deux jambes touchent le sol.
    const haut = Math.min(p.hanche[1], ...["g", "d"].map((c) => { const [x, y, z] = jambes[c].cheville; return y + Math.sqrt(Math.max(0, 164 ** 2 - (x - p.hanche[0]) ** 2 - (z - (c === "g" ? -12 : 12)) ** 2)); }));
    const baisse = ([x, y, z]) => [x, y + haut - p.hanche[1], z], objet = (n) => p[n] ? { [n]: { ...p[n], garde: baisse(p[n].garde) } } : {};
    return { ...p, jambes, hanche: baisse([...p.hanche, 0]).slice(0, 2), ...objet("lame"), ...objet("sabre"), mains: { g: baisse(p.mains.g), d: baisse(p.mains.d) } };
  };
  const essai = (c) => l.map((p, i) => pose(p, (i + 1) / (l.length + 1), c)), bas = (s) => Math.min(...s.map((p) => p.hanche[1]));
  // Le pied qui part en premier est celui qui laisse le corps le plus haut.
  const [g, d] = [essai("g"), essai("d")];
  return bas(g) > bas(d) + 1 ? g : bas(d) > bas(g) + 1 ? d : chemin("g") > chemin("d") ? g : d;
}
/** Bras réglés. Une main gauche en train de lâcher ou de rejoindre la poignée passe devant le ventre, du côté gauche, jamais au travers. */
const finir = (p) => {
  const q = accorder(p), force = q.prise?.g[0];
  if (force === undefined || force === 1) return q;
  const [x, y, z] = squelette({ ...q, cap: 0, x: 0, z: 0 }).g.main;
  if (force === 0 && Math.hypot(...somme([x, y, z], q.mains.g, -1)) < 1.5) return q;
  return { ...q, prise: { ...q.prise, g: [0, q.prise.g[1]] }, mains: { ...q.mains, g: [Math.max(x, q.hanche[0] + 34), y, Math.min(z, -12)] } };
};
/** Les deux personnages avancent ensemble : si un seul fait un détour, l'autre suit son trajet normal. */
function lisser(etapes) {
  const complete = (l, a, b, n) => { while (l.length < n) { const d = l.at(-1) ?? a, k = 1 / (n - l.length + 1), m = melanger(d, b, k), { autre, ...seul } = m; l = [...l, { ...seul, ...(m.prise ? { mains: { g: cible(m, "g"), d: cible(m, "d") } } : {}) }]; } return l; };
  let avant = null;
  const entre = (a, b) => {
    const suivre = (p, q) => p?.lame && q?.lame ? marcher(p, chemin(p, q), q) : chemin(p, q), l = suivre(a, b), l2 = a?.autre && b.autre ? suivre(a.autre, b.autre) : [], n = Math.max(l.length, l2.length);
    if (!n) return [b];
    const c = complete(l, a, b, n), c2 = b.autre ? complete(l2, a.autre, b.autre, n) : null;
    return [...c.map((p, i) => ({ ...p, vite: b.vite || n > 1, ...(c2 ? { autre: c2[i] } : {}) })), b];
  };
  return etapes.map((x) => ({ ...x, poses: x.poses.flatMap((p) => { const l = avant ? entre(avant, p) : [p]; avant = p; return l.map((q) => ({ ...finir(q), ...(q.autre ? { autre: finir(q.autre) } : {}) })); }) }));
}
/** Trajets calculés à l'ouverture de la fiche, pas au chargement du site. */
export const geste = (nom, cle, etapes, zoom) => { let l; return { cle, zoom, versions: [{ nom, get etapes() { return (l ??= lisser(etapes)); } }] }; };
const v = { vite: true };

/* Coupe verticale : d'au-dessus de la tête jusqu'à l'arrêt */
export const verticale = (j, o = {}, fin = "coupe") => [K(j, "jodan", o), K(j, "milieu", { ...o, ...v }), K(j, fin, { ...o, ...v })];
export const degainer = [
  e("En seiza, le sabre à la ceinture.", K("seiza", "fourreau")),
  e("Les deux mains viennent au sabre, le pouce gauche pousse la garde.", K("seiza", "saisie")),
];
export const horizontale = [
  e("Les hanches montent, les orteils se replient, la lame commence à sortir, tranchant vers le haut.", K("leve", "saisie"), K("deux", "tire")),
  e("La main gauche tourne le fourreau vers l’extérieur et le tire en arrière, jusqu’à libérer la pointe.", K("deux", "sort")),
  e("Le pied droit avance et la lame coupe à l’horizontale. La main gauche tire le fourreau en arrière.", K("GG", "nuki", v)),
];

/* --- Coupes --- */
const coupe = (texte, haut, bas, milieu = "milieu") => [
  e("En garde, le sabre devant soi.", K("D", "chudan")),
  e("Le sabre se lève pour préparer la coupe.", K("D", haut)),
  e(texte, K("D", milieu, v), K("D", bas, v)),
];
const cap = (c) => ({ cap: c });
const versLe = (c, j) => [K(j, "jodan", cap(c)), K(j, "milieu", { cap: c, ...v }), K(j, "coupe", { cap: c, ...v })];

/* --- Gardes : on part de la garde moyenne --- */
const garde = (l, texte, j = "D", o = {}, ...passage) => geste("Prendre la garde", K(j, l, o), [e("En garde moyenne.", K("D", "chudan")), e(texte, ...passage, K(j, l, o))]);

/* --- À deux : A à gauche, B en face --- */
const A = -145, B = 145;
const deux = (a, b) => ({ ...a, autre: b });
const a = (j, l, o = {}) => K(j, l, { x: A, ...o }), b = (j, l, o = {}) => K(j, l, { x: B, cap: 180, ...o });
const face = e("Les deux sont en garde, à un pas l’un de l’autre.", deux(a("D", "chudan"), b("D", "chudan")));
const duo = (cle, etapes) => geste("À deux", cle, [face, ...etapes], .76);
const attaque = (o = {}) => b("D", "coupe", { x: B - 19, ...o });
/** Après une attaque manquée : la lame est basse, à côté de la cible. */
const manque = (o = {}) => b("D", "kesaD", { x: B - 14, ...o });

const reception = deux(a("G", "uke", { z: 34, cap: -18, ...v }), b("D", "milieu", { x: B - 21, ...v }));
const leve = deux(a("D", "pare", { x: A + 23, ...v }), b("D", "milieu", { x: B - 19, ...v }));
const tenu = deux(a("D", "bloc", { x: A - 22, ...v }), b("D", "milieu", { x: B - 29, ...v }));
const recul = deux(a("D", "chudan", { x: A - 40, ...v }), attaque(v));
const chasse = deux(a("D", "coupe", { x: A - 1, ...v }), b("D", "kesaG", { x: B, ...v }));
const enroule = deux(a("D", "gedan", { x: A + 29, ...v }), b("D", "kesaD", { x: B + 14, ...v }));
const plonge = deux(a("FD", "estoc", { x: A, tronc: 8, ...v }), b("D", "jodan"));
const esquive = deux(a("D", "chudan", { x: A + 39, z: 62, cap: -34 }), attaque(v));
const ensemble = deux(a("D", "coupe", { x: A + 5, ...v }), b("D", "coupe", { x: B - 5, ...v }));
const montee = e("L’adversaire lève son sabre pour attaquer.", deux(a("D", "chudan"), b("D", "jodan")));

/* Sabre porté à la main, montré du côté gauche */
const porte = (garde, axe, g) => ({ ...debout, cap: 150, coudes: [-1, -.5, .6], sabre: { garde, axe, tranchant: [0, 1, 0] }, mains: { ...debout.mains, g } });
const pendu = porte([18, 172, -34], [.82, .57, 0], [6, 164, -34]);
const aLaHanche = porte([30, 192, -36], [1, .32, .06], [18, 188, -37]);

export const SABRE = {
  /* Phases du kata */
  nukitsuke: geste("Depuis seiza", K("GG", "nuki"), [...degainer, ...horizontale]),
  kiritsuke: geste("Après le dégainement", K("GG", "coupeBasse"), [
    e("La lame a coupé à l’horizontale, genou gauche au sol.", K("GG", "nuki")),
    e("La pointe revient le long de l’épaule gauche, le sabre monte.", K("GG", "epaule")),
    e("La main gauche rejoint la poignée, au-dessus de la tête.", K("GG", "jodan")),
    e("Coupe verticale. La lame s’arrête presque à l’horizontale.", K("GG", "milieu", v), K("GG", "coupeBasse", v)),
  ]),
  chiburi: geste("Grand chiburi", K("G", "chiburi"), [
    e("La coupe est finie, genou gauche au sol.", K("GG", "coupeBasse")),
    e("La main gauche va à la hanche, la main droite s’ouvre sur le côté.", K("GG", "cote")),
    e("Le bras se plie, la poignée passe près de la tempe.", K("GG", "tempe")),
    e("On se lève et le sabre s’abat en diagonale, d’un geste net, pointe vers le bas.", K("D", "chiburi", v)),
    e("Le pied gauche rejoint le droit, puis le droit recule.", K("debout", "chiburi", { x: 20 }), K("G", "chiburi")),
  ]),
  noto: geste("Debout, puis genou au sol", K("G", "dos"), [
    e("Après chiburi, le pied gauche devant.", K("G", "chiburi")),
    e("La main gauche couvre l’entrée du fourreau, le dos de la lame s’y pose près de la garde.", K("G", "dos")),
    e("La main droite avance et le dos de la lame glisse sur la main gauche, qui recule le fourreau.", K("G", "bout")),
    e("La pointe tombe dans l’entrée : la lame et le fourreau s’alignent.", K("G", "pointe")),
    e("Le fourreau revient sur la lame, qui rentre lentement. En même temps, le genou droit descend au sol.", K("G", "rentre", { lent: true }), K("GD", "saisie", { lent: true })),
    e("On se relève, la main droite quitte la poignée. L’attention reste.", K("debout", "saisie"), K("debout", "fourreau")),
  ]),
  furikaburi: geste("Lever le sabre", K("D", "jodan"), [
    e("La lame a coupé à l’horizontale, d’une seule main.", K("D", "nuki")),
    e("La pointe passe le long de l’épaule gauche.", K("D", "epaule")),
    e("Le sabre arrive au-dessus de la tête, tenu à deux mains, prêt à couper.", K("D", "jodan")),
  ]),
  nukiwaza: geste("Debout", K("D", "nuki"), [
    e("Debout, le sabre à la ceinture.", K("debout", "fourreau")),
    e("Les deux mains viennent au sabre.", K("debout", "saisie")),
    e("La lame sort en avançant.", K("G", "tire")),
    e("Elle coupe dès sa sortie du fourreau.", K("D", "nuki", { x: 40, ...v })),
  ], 1.05),
  katatenuki: geste("À une main", K("D", "nuki"), [
    e("Les deux mains sont au sabre.", K("debout", "saisie")),
    e("La main droite tire la lame, la gauche tire le fourreau.", K("G", "tire")),
    e("La coupe se fait avec la seule main droite.", K("D", "nuki", { x: 40, ...v })),
  ], 1.05),
  ryotenuki: geste("À deux mains", K("D", "coupe"), [
    e("Les deux mains sont au sabre.", K("debout", "saisie")),
    e("La main droite dégaine vers le haut.", K("G", "tire"), K("G", "nukiHaut", v)),
    e("La main gauche rejoint la poignée au-dessus de la tête.", K("G", "jodan")),
    e("La coupe se fait à deux mains.", K("D", "milieu", { x: 40, ...v }), K("D", "coupe", { x: 40, ...v })),
  ], 1.05),

  /* Coupes */
  shomenuchi: geste("Coupe verticale", K("D", "coupe"), coupe("La lame descend droit devant, dans l’axe du corps.", "jodan", "coupe")),
  kesagiri: geste("De gauche à droite", K("D", "kesaD"), coupe("La lame descend en diagonale, du haut à gauche vers le bas à droite.", "hautG", "kesaD")),
  migikesagiri: geste("De droite à gauche", K("D", "kesaG"), coupe("La lame descend en diagonale, du haut à droite vers le bas à gauche.", "hautD", "kesaG")),
  gyakukesagiri: geste("De bas en haut", K("D", "remonte"), [
    e("En garde, le sabre devant soi.", K("D", "chudan")),
    e("La lame descend du côté gauche, le tranchant tourné vers le haut.", K("D", "remonteBasG")),
    e("Elle remonte en diagonale, du bas à gauche vers le haut à droite.", K("D", "remonte", v)),
  ]),
  tsuki: geste("Estoc à deux mains", K("FD", "estoc"), [
    e("En garde, la pointe vers l’adversaire.", K("D", "chudan")),
    e("Le sabre se place à l’horizontale, près du corps.", K("D", "estocRetenu")),
    e("Tout le corps avance derrière la pointe, les bras s’allongent.", K("FD", "estoc", { x: 26, ...v })),
    e("On retire la lame dans le même axe.", K("D", "chudan")),
  ], 1.0),
  yokoguruma: geste("Coupe horizontale", K("D", "yokoD"), [
    e("En garde, le sabre devant soi.", K("D", "chudan")),
    e("Le sabre passe sur le côté gauche, lame à l’horizontale.", K("D", "yokoG")),
    e("La lame tourne à plat, de gauche à droite, comme une roue couchée.", K("D", "estoc", { fil: [0, 0, 1], ...v }), K("D", "yokoD", v)),
  ]),
  yokomenuchi: geste("Vers la tempe", K("D", "tempeD"), coupe("La lame descend légèrement en biais et s’arrête à hauteur de tempe.", "hautD", "tempeD")),
  "happo-giri": geste("Quatre directions, puis les diagonales", K("D", "coupe"), [
    e("En garde, face à l’avant.", K("D", "chudan")),
    e("Coupe vers l’avant.", ...versLe(0, "D")),
    e("Demi-tour, coupe vers l’arrière.", ...versLe(-180, "G")),
    e("Un quart de tour, coupe sur le côté.", ...versLe(-90, "D")),
    e("Demi-tour, coupe du côté opposé.", ...versLe(-270, "G")),
    e("Puis les quatre diagonales, de la même façon.", ...versLe(-315, "D"), ...versLe(-495, "G"), ...versLe(-405, "D"), ...versLe(-585, "G")),
  ], .95),
  suburi: geste("Coupes répétées", K("D", "jodan"), [
    e("En garde moyenne.", K("D", "chudan")),
    e("Le sabre se lève au-dessus de la tête, le pied droit recule.", K("G", "jodan", { x: -20 })),
    e("Il descend droit devant, le pied droit revient.", K("D", "milieu", v), K("D", "coupe", v)),
    e("On recommence, avec la même forme à chaque fois.", K("G", "jodan", { x: -20 }), K("D", "milieu", v), K("D", "coupe", v), K("G", "jodan", { x: -20 }), K("D", "milieu", v), K("D", "coupe", v)),
  ]),

  /* Gardes */
  chudannokamae: geste("Prendre la garde", K("D", "chudan"), [e("Debout, sabre dégainé, pointe basse.", K("debout", "gedan")), e("Le pied droit avance, la pointe monte à hauteur de gorge.", K("D", "chudan"))]),
  jodan: garde("jodan", "Le sabre se lève au-dessus de la tête, la pointe vers l’arrière.", "G"),
  gedannokamae: garde("gedan", "La pointe s’abaisse sous le niveau des genoux, les mains restent devant le ventre."),
  hassonokamae: garde("hasso", "Le pied gauche passe devant. Le sabre se dresse à la verticale, la garde près de la joue droite.", "G"),
  seigan: garde("seigan", "La pointe monte et vise les yeux de l’adversaire."),
  wakinokamae: garde("waki", "Le pied droit recule. Le sabre contourne la jambe par le côté droit jusqu’à la hanche, pointe en arrière : l’adversaire ne voit plus sa longueur.", "G", {}, K("debout", "flanc")),
  hodoku: garde("hodoku", "La pointe s’abaisse sur le côté droit, les bras se détendent, sans perdre l’attention."),
  mugamae: geste("Lâcher la garde", K("debout", "hodoku"), [e("En garde moyenne.", K("D", "chudan")), e("La pointe descend, les pieds se rapprochent.", K("debout", "hodoku")), e("Plus rien ne se voit de l’extérieur, mais tout reste possible.", K("debout", "hodoku"))]),
  sageto: geste("Main gauche", pendu, [
    e("Debout, talons joints. Le sabre, au fourreau, est dans la main gauche, tranchant vers le haut.", pendu),
    e("Le bras pend le long du corps, la main droite reste libre.", pendu),
  ]),
  teito: geste("Main gauche", aLaHanche, [
    e("Debout au repos, le bras gauche le long du corps.", pendu),
    e("La main gauche monte à la hanche, le pouce sur la garde. Le sabre est prêt, sans être dans la ceinture.", aLaHanche),
  ]),
  taito: geste("Sabre à la ceinture", K("debout", "saisie", { d: [6, -9, 33] }), [
    e("Le sabre est dans la ceinture, à gauche, tranchant vers le haut.", K("debout", "fourreau", { g: [6, -9, -33] })),
    e("La main gauche se pose sur le fourreau, le pouce sur la garde.", K("debout", "fourreau")),
  ]),

  /* Déplacements */
  "tsugi-ashi": geste("Pas glissé", K("LD", "chudan"), [
    e("En garde, le pied droit devant.", K("D", "chudan", { x: -50 })),
    e("Le pied gauche pousse, le pied droit glisse vers l’avant.", K("LD", "chudan", { x: -50 })),
    e("Le pied gauche suit, sans jamais dépasser le droit.", K("D", "chudan", { x: -10 })),
    e("On recommence.", K("LD", "chudan", { x: -10 }), K("D", "chudan", { x: 30 })),
  ], 1.0),
  ayumiashi: geste("Marche naturelle", K("G", "chudan"), [
    e("En garde, le pied droit devant.", K("D", "chudan", { x: -66 })),
    e("Le pied gauche passe devant le droit.", K("G", "chudan")),
    e("Le pied droit passe à son tour devant.", K("D", "chudan", { x: 66 })),
  ], .95),
  hirakiashi: geste("Ouvrir de l’autre côté", K("G", "chudan", { z: -34, cap: 16 }), [
    e("Le pied droit devant, un peu à droite de la ligne d’attaque.", K("D", "chudan", { z: 30, cap: -14 })),
    e("Le pied gauche avance en traversant la ligne.", K("G", "chudan", { x: 26, z: -34, cap: 16 })),
    e("Le pied droit s’efface derrière : on est de profil de l’autre côté.", K("G", "chudan", { x: 26, z: -34, cap: 24 })),
  ], 1.05),
  "mawari-ashi": geste("Demi-tour sur place", K("lateral", "chudan", cap(-90)), [
    e("Le pied droit devant.", K("D", "chudan")),
    e("Les deux pieds pivotent sur l’avant, le corps s’ouvre par la gauche.", K("lateral", "chudan", cap(-90))),
    e("On fait face à l’arrière. Le pied gauche est maintenant devant.", K("G", "chudan", cap(-180))),
  ]),
  tenkanashi: geste("Un pas et demi-tour", K("lateral", "chudan", cap(90)), [
    e("Le pied droit devant.", K("D", "chudan", { x: -40 })),
    e("Le pied gauche avance d’un pas.", K("G", "chudan", { x: 26 })),
    e("Dans le même élan, le corps pivote de 180° par la droite.", K("lateral", "chudan", { x: 26, cap: 90 }), K("D", "chudan", { x: 26, cap: 180 })),
  ], 1.0),
  roppoashi: geste("Pas croisés, de profil", K("croise", "fourreau", { cap: 90 }), [
    e("Le corps est de profil par rapport à la direction de marche.", K("lateral", "fourreau", { x: -70, cap: 90 })),
    e("Le pied arrière croise devant l’autre.", K("croise", "fourreau", { x: -25, cap: 90 })),
    e("L’autre pied se dégage et rouvre la position.", K("lateral", "fourreau", { x: 41, cap: 90 })),
  ], 1.05),
  hanmi: geste("Se placer de profil", K("D", "chudan", { cap: -40 }), [
    e("De face, tout le corps est exposé.", K("debout", "gedan", { cap: 0 })),
    e("Le pied droit avance, la hanche gauche s’efface : le corps se place de biais.", K("D", "chudan", { cap: -40 })),
  ]),
  "tai-sabaki": duo(esquive, [montee, e("Il coupe droit devant. Tout le corps a déjà quitté la ligne.", esquive), e("On est sur son côté, prêt à répondre.", deux(a("D", "jodan", { x: A + 39, z: 62, cap: -34 }), attaque()))]),
  chokusenirimi: duo(deux(a("FD", "estoc", { x: A + 4 }), b("D", "jodan")), [montee, e("On avance droit devant, sans quitter la ligne d’attaque, avant que la coupe parte.", deux(a("FD", "estoc", { x: A + 4, ...v }), b("D", "jodan")))]),
  sankakuirimi: duo(deux(a("D", "kesaG", { x: A + 36, z: 58, cap: -30 }), attaque()), [montee, e("On avance en biais, hors de la ligne, les pieds en triangle.", deux(a("D", "hautD", { x: A + 65, z: 58, cap: -30, ...v }), attaque(v))), e("La réponse part de ce nouvel angle.", deux(a("D", "kesaG", { x: A + 36, z: 58, cap: -30, ...v }), attaque()))]),

  /* Techniques */
  "uke-nagashi": duo(reception, [montee,
    e("Le sabre monte, pointe vers le bas : l’attaque glisse le long de la lame.", reception),
    e("L’adversaire est emporté par son élan. Le sabre tourne au-dessus de la tête.", deux(a("G", "jodan", { z: 40, cap: -24 }), manque({ z: -6, x: B - 60 }))),
    e("La réplique part aussitôt.", deux(a("D", "kesaG", { x: A + 12, z: 40, cap: -24, ...v }), manque({ z: -6, x: B - 60 })))]),
  kiriage: duo(leve, [montee,
    e("On lève son propre sabre dans l’attaque : elle est soulevée et déviée.", leve),
    e("Le sabre est déjà en haut, il ne reste qu’à couper.", deux(a("D", "jodan", { x: A + 23 }), b("D", "milieu", { x: B + 38 })), deux(a("D", "coupe", { x: A + 7, ...v }), b("D", "milieu", { x: B })))]),
  tomariwaza: duo(tenu, [montee,
    e("La lame en travers reçoit l’attaque.", tenu),
    e("Les bras et les jambes cèdent un peu pour absorber le choc.", deux(a("G", "bloc", { x: A - 42, tronc: 4 }), b("D", "milieu", { x: B - 45 }))),
    e("L’attaque est arrêtée et contrôlée.", deux(a("G", "chudan", { x: A - 42 }), b("D", "gedan", { x: B - 50 })))]),
  etsu: duo(recul, [montee,
    e("Un bref recul, dans l’axe : la coupe passe devant sans toucher.", recul),
    e("On revient aussitôt, avant que l’adversaire se reprenne.", deux(a("D", "jodan", { x: A - 30 }), manque()), deux(a("D", "coupe", { x: A, ...v }), manque()))]),
  "kiri-otoshi": duo(chasse, [
    e("Les deux sabres se lèvent ensemble.", deux(a("D", "jodan"), b("D", "jodan"))),
    e("Les deux coupes partent. La nôtre descend sur l’autre et la chasse de l’axe.", deux(a("D", "milieu", { x: A - 36, ...v }), b("D", "milieu", { x: B + 36, ...v })), chasse),
    e("Notre pointe garde le centre.", deux(a("D", "chudan", { x: A + 29 }), b("D", "kesaG", { x: B })))]),
  kirikaeshi: duo(deux(a("G", "uke", { x: A, z: 10 }), b("D", "milieu", { x: B - 25 })), [montee,
    e("L’attaque est reçue sur la lame.", deux(a("D", "uke", { z: 10, ...v }), b("D", "milieu", { x: B - 25, ...v }))),
    e("Sa force fait tourner notre sabre…", deux(a("D", "hautD", { x: A + 25, z: 14 }), b("D", "kesaD", { x: B }))),
    e("… qui revient couper celui qui l’a donnée.", deux(a("D", "tempeD", { x: A + 18, z: 14, ...v }), b("D", "kesaD", { x: B })))]),
  makiotoshi: duo(enroule, [
    e("L’adversaire avance, pointe en avant.", deux(a("D", "chudan"), b("LD", "estoc", { x: B + 14 }))),
    e("Notre lame s’enroule autour de la sienne.", deux(a("D", "pare", { x: A + 19 }), b("D", "estoc", { x: B + 26 })), deux(a("D", "tour", { x: A + 23 }), b("D", "chudan", { x: B }))),
    e("Elle l’entraîne vers le bas et la fait tomber.", enroule)]),
  sutemi: duo(plonge, [montee,
    e("Au lieu de se protéger, on se jette en avant de tout son corps.", plonge),
    e("L’action ne garde rien en réserve : c’est elle, ou l’autre.", deux(a("FD", "estoc", { x: A - 2, tronc: 12 }), b("D", "jodan")))]),

  /* Temps */
  sennosen: duo(deux(a("FD", "estoc", { x: A + 4 }), b("D", "hautD")), [
    e("L’adversaire décide d’attaquer, son sabre commence à monter.", deux(a("D", "chudan"), b("D", "milieu"))),
    e("On agit tout de suite : la pointe arrive avant que sa coupe parte.", deux(a("FD", "estoc", { x: A + 4, ...v }), b("D", "hautD")))]),
  sen: duo(ensemble, [
    e("Les deux sabres se lèvent au même moment.", deux(a("D", "jodan"), b("D", "jodan"))),
    e("Les deux actions partent et arrivent ensemble.", deux(a("D", "milieu", { x: A - 36, ...v }), b("D", "milieu", { x: B + 36, ...v })), ensemble)]),
  gonosen: duo(deux(a("D", "coupe", { x: A }), manque()), [montee,
    e("Il coupe. On laisse passer l’attaque.", recul),
    e("Elle est finie : c’est maintenant que l’on coupe.", deux(a("D", "jodan", { x: A - 30 }), manque()), deux(a("D", "coupe", { x: A, ...v }), manque()))]),
};
