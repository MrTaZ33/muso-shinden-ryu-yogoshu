// Construction des poses. Repère du corps : x devant, y haut, z côté droit.
import { guider } from "./figure.js";

export const jambe = (x, y, z, pied = 0, orteils = 0, pan = 0) => ({ cheville: [x, y, z], pied, orteils, pan });

/* --- Seiza --- */
export const debout = {
  yeux: 1,
  hanche: [0, 177.6], tronc: 0, tete: 0, ouverture: .12,
  jambes: { g: jambe(0, 10, -11), d: jambe(0, 10, 11) },
  mains: { g: [6, 168, -33], d: [6, 168, 33] },
};
export const flechi = { ...debout, hanche: [-24, 136], tronc: 9, ouverture: .2 };
export const main = (pose, d, autre = {}) => ({ ...pose, ...autre, mains: { ...pose.mains, d } });
export const pans = (pose, g, d) => ({ ...pose, jambes: { g: { ...pose.jambes.g, pan: g }, d: { ...pose.jambes.d, pan: d } } });

export const cherche = main(flechi, [30, 146, 8]);
export const panGauche = pans(main({ ...flechi, hanche: [-24, 126] }, [24, 132, -20]), -16, 0);
export const panDroit = pans(main({ ...flechi, hanche: [-22, 116] }, [20, 118, 44]), -16, -16);
export const genouGauche = {
  ...debout, hanche: [14, 101], tronc: 3, ouverture: .28,
  jambes: { g: jambe(-58, 30, -13, 72, 0, -4), d: jambe(0, 10, 13, 0, 0, -12) },
  mains: { g: [20, 98, -36], d: [30, 92, 34] },
};
export const deuxGenoux = { ...genouGauche, hanche: [22, 100], tronc: 0, jambes: { g: jambe(-58, 30, -12, 72, 0, -4), d: jambe(-58, 30, 12, 72, 0, -4) }, mains: { g: [26, 98, -36], d: [26, 98, 36] } };
export const orteils = { ...deuxGenoux, hanche: [21, 98], jambes: { g: jambe(-61, 11, -11, 178, 180, 0), d: jambe(-61, 11, 11, 178, 180, 0) } };
export const assis = { ...orteils, hanche: [-50, 52], mains: { g: [-8, 72, -34], d: [-8, 72, 34] } };
export const descente = { ...assis, hanche: [-27, 86], mains: { g: [6, 92, -36], d: [6, 92, 36] } }; // la hanche tourne autour du genou
export const mainsPosees = { ...assis, mains: { g: [2, 70, -28], d: [2, 70, 28] } };

export const T = {
  debout: "Debout, talons joints, dos droit, le regard au loin.",
  hakama: "Les genoux plient. La main droite écarte le hakama, à gauche puis à droite.",
  gauche: "Le genou gauche se pose, là où était le pied.",
  droit: "Le genou droit le rejoint. Les orteils sont encore repliés.",
  orteils: "Les orteils s’allongent, les gros orteils se touchent.",
  assis: "On s’assoit sur les talons, le buste toujours vertical.",
  mains: "Genoux écartés de deux poings, mains à plat sur les cuisses.",
};
export const mise = [
  { texte: T.debout, poses: [debout] },
  { texte: T.hakama, poses: [cherche, panGauche, panDroit] },
  { texte: T.gauche, poses: [genouGauche] },
  { texte: T.droit, poses: [deuxGenoux] },
  { texte: T.orteils, poses: [orteils] },
  { texte: T.assis, poses: [descente, assis] },
];

/** Sabre porté à la hanche gauche. La main gauche tient l'entrée du fourreau. */
export function porter(pose, { garde = [36, 14, -15], axe = [1, .2, .28] } = {}) {
  const t = pose.tronc * Math.PI / 180, [x, y] = [garde[0] * Math.cos(t) + garde[1] * Math.sin(t), garde[1] * Math.cos(t) - garde[0] * Math.sin(t)];
  const g = [pose.hanche[0] + x, pose.hanche[1] + y, garde[2]], n = Math.hypot(...axe);
  return { ...pose, sabre: { garde: g, axe, tranchant: [0, 1, 0], devant: 0 }, mains: { ...pose.mains, g: g.map((v, i) => v - axe[i] / n * 13) } };
}
/** Buste penché : le fourreau s'écarte de la cuisse et son bout se relève, au lieu de s'enfoncer dans la jambe. */
export const degager = (tronc) => { const k = Math.min(1, Math.max(0, (tronc - 6) / 30)); return { haut: 14 * k, cote: -10 * k, pente: -.3 * k }; };
export const avecSabre = (etapes, prise) => etapes.map((e) => ({ ...e, poses: e.poses.map((p) => porter(p, prise)) }));

export const enMain = { garde: [40, 2, -34], axe: [1, .3, .05] };
export const pose = (garde, axe, tranchant, hanche, tronc, g, d, tete = 0) => ({ ...assis, hanche, tronc, tete, sabre: { garde, axe, tranchant, devant: 30 }, mains: { g, d } });
export const presenter = pose([44, 88, -34], [.05, .02, -1], [-1, .3, 0], [-50, 52], 6, [44, 88, -22], [44, 88, 40]);
/** Le sabre avance d'abord, jusqu'à ce que le bout du fourreau dégage la hanche ; ensuite seulement il tourne. */
export const avancer = pose([112, 100, -36], [1, .2, -.05], [0, 1, 0], [-50, 52], 10, [33, 84, -32], [46, 87, -31]);
export const deposer = pose([64, 10, -44], [0, 0, -1], [-1, 0, 0], [-46, 54], 55, [60, 14, -30], [60, 14, 34], -10);
export const sabreAuSol = { garde: [64, 5, -44], axe: [0, 0, -1], tranchant: [-1, 0, 0], devant: 30 };

/* --- Les autres gestes de « Saluts et ordres » --- */
export const auSol = { g: [44, 9, -10], d: [44, 9, 10] };
export const coudes = [-.2, .5, 1]; // ouverts vers l'extérieur, sans toucher le sol
export const penche = { ...mainsPosees, coudes: [-1, -.5, .6], tronc: 52, tete: 0 };
export const zareiGauche = { ...penche, mains: { ...penche.mains, g: auSol.g, d: [6, 68, 28] } };
export const zareiDeux = { ...penche, mains: auSol };
export const zareiSalut = { ...penche, coudes, tronc: 76, mains: auSol };
export const assisCoudes = { ...mainsPosees, coudes: [-1, -.5, .6] };

export const salutDebout = { ...debout, hanche: [-12, 176.5], tronc: 30, mains: { g: [28, 150, -26], d: [28, 150, 26] } };

export const genou = (p, vers) => ({ ...p, jambes: { ...p.jambes, d: { ...p.jambes.d, vers } } });
export const tateDescente = genou({ ...genouGauche, hanche: [-24, 78], tronc: 4, jambes: { g: jambe(-60, 14, -9, 170, 175), d: jambe(14, 10, 12) }, mains: { g: [6, 92, -34], d: [10, 90, 38] } }, [.8, .7, .6]);
export const tateAssis = genou({ ...assis, hanche: [-48, 50], ouverture: .3, jambes: { g: jambe(-61, 11, -8, 178, 180), d: jambe(16, 10, 6, 0, 0) }, mains: { g: [2, 68, -30], d: [-4, 88, 42] } }, [.6, .8, .75]);
export const ouvert = (p) => genou(p, [1, -.15, p.ouverture]);

export const fente = { ...debout, hanche: [-24, 148], tronc: 4, jambes: { g: jambe(-50, 24, -12, 45, 0), d: jambe(0, 10, 12) }, mains: { g: [-12, 142, -34], d: [-12, 142, 34] } };
export const jointes = { ...mainsPosees, yeux: 1, mains: { g: [-20, 68, -5], d: [-20, 62, 5] }, paumes: { g: { x: [0, 0, 1], n: [0, 1, 0] }, d: { x: [0, 0, -1], n: [0, 1, 0] } } };

export const decaler = (p, dx) => ({ ...p, hanche: [p.hanche[0] + dx, p.hanche[1]], jambes: { g: { ...p.jambes.g, cheville: plusX(p.jambes.g.cheville, dx) }, d: { ...p.jambes.d, cheville: plusX(p.jambes.d.cheville, dx) } }, mains: { g: plusX(p.mains.g, dx), d: plusX(p.mains.d, dx) } });
const plusX = ([x, y, z], dx) => [x + dx, y, z];
export const pas = { ...debout, hanche: [24, 172], jambes: { g: jambe(0, 14, -11, 14), d: jambe(48, 10, 11) }, mains: { g: [30, 164, -33], d: [30, 164, 33] } };

/* --- Poses tenues, pour les dessins fixes --- */
export const tenir = (p, garde, axe, tranchant, deux = true) => {
  const n = Math.hypot(...axe), sur = (t) => garde.map((v, i) => v - axe[i] / n * t);
  return { ...p, lame: { garde, axe, tranchant }, mains: { d: sur(12), g: deux ? sur(42) : p.mains.g } };
};
export const fourreau = (p) => { const q = porter(p); return { ...q, sabre: { ...q.sabre, vide: true } }; };
export const appui = { ...debout, hanche: [14, 170], jambes: { g: jambe(-22, 16, -12, 25), d: jambe(38, 10, 12) } };
export const POSES = {
  debout, assis: mainsPosees, salutAssis: zareiSalut, salutDebout, unGenou: genouGauche, voute: { ...debout, hanche: [-6, 172], tronc: 34, tete: 24, mains: { g: [44, 152, -28], d: [44, 152, 28] } },
  coupeAssise: tenir(fourreau(genouGauche), [82, 176, 62], [.8, 0, .6], [-.6, 0, .8], false),
  gardeMoyenne: tenir(fourreau(appui), [66, 190, 0], [1, .42, 0], [.42, -1, 0]),
  gardeHaute: tenir(fourreau(appui), [18, 332, 0], [-.85, .5, 0], [.5, .85, 0]),
  coupeFinie: tenir(fourreau(appui), [80, 206, 0], [1, 0, 0], [0, -1, 0]),
};


/* --- Poses au sabre, assemblées : une position des jambes + une position de la lame --- */
const miroir = (p) => { const m = ([x, y, z]) => [x, y, -z], j = (q) => ({ ...q, cheville: m(q.cheville), ...(q.vers ? { vers: m(q.vers) } : {}) }); return { ...p, jambes: { g: j(p.jambes.d), d: j(p.jambes.g) } }; };
const appuiD = { ...debout, hanche: [6, 169], ouverture: .15, jambes: { g: jambe(-30, 17, -12, 26), d: jambe(36, 10, 12) } };
const fenteD = { ...debout, hanche: [8, 150], ouverture: .15, jambes: { g: jambe(-52, 28, -12, 60), d: jambe(50, 10, 12) } };
const longD = { ...debout, hanche: [24, 160], ouverture: .15, jambes: { g: jambe(-30, 20, -12, 34), d: jambe(76, 10, 12) } };
const avanceD = { ...genouGauche, hanche: [22, 100], jambes: { g: jambe(-58, 30, -13, 72, 0, -4), d: jambe(34, 10, 13) } };
const JAMBES = {
  debout, D: appuiD, G: miroir(appuiD), FD: fenteD, FG: miroir(fenteD), LD: longD,
  GG: genouGauche, GD: miroir(genouGauche), deux: deuxGenoux, seiza: mainsPosees, tate: tateAssis, leve: descente,
  lateral: { ...debout, hanche: [0, 168], ouverture: .4, jambes: { g: jambe(0, 10, -33), d: jambe(0, 10, 33) } },
  croise: { ...debout, hanche: [4, 170], ouverture: .1, jambes: { g: jambe(-8, 12, 12, 14), d: jambe(20, 10, -33) } },
  pointes: { ...debout, hanche: [6, 188], ouverture: .1, jambes: { g: jambe(0, 27, -9, 55), d: jambe(0, 27, 9, 55) } },
  bas: { ...debout, hanche: [-26, 118], tronc: 22, ouverture: .25, jambes: { g: jambe(-26, 16, -12, 24), d: jambe(20, 10, 12) } },
  AD: avanceD, AG: miroir(avanceD), // un genou au sol, l'autre pied un pas devant
  joints: { ...debout, hanche: [-2, 160], ouverture: .8, jambes: { g: jambe(0, 10, -10), d: jambe(6, 10, 10) } },
  serres: { ...deuxGenoux, ouverture: .05, jambes: { g: jambe(-58, 30, -9, 72), d: jambe(-58, 30, 9, 72) } },
  ouverts: { ...deuxGenoux, hanche: [18, 96], ouverture: .55, jambes: { g: jambe(-58, 30, -17, 72), d: jambe(-58, 30, 17, 72) } },
  replie: { ...miroir(genouGauche), hanche: [2, 96], jambes: { g: jambe(-14, 12, -14, 12), d: jambe(-58, 30, 13, 72) } },
  rampe: { ...deuxGenoux, hanche: [2, 92], tronc: 62 },
};
/** Lame : position de la garde par rapport à la hanche, direction de la pointe, tranchant, main gauche. Dans les coupes, le bras droit est presque tendu. */
const LAMES = {
  chudan: [[80, 24, 0], [1, .35, 0], [.35, -1, 0]],
  seigan: [[76, 22, 0], [1, .52, 0], [.52, -1, 0]],
  gedan: [[76, 8, 0], [1, -.38, 0], [-.38, -1, 0]],
  jodan: [[18, 158, 0], [-.85, .5, 0], [.5, .85, 0]],
  milieu: [[114, 112, 0], [.6, .8, 0], [.8, -.6, 0]],
  coupe: [[104, 30, 0], [1, 0, 0], [0, -1, 0]],
  coupeBasse: [[90, 10, 0], [1, -.12, 0], [-.12, -1, 0]],
  hautD: [[18, 118, 36], [-.35, .85, .35], [.9, .3, 0]],
  hautG: [[18, 118, -36], [-.35, .85, -.35], [.9, .3, 0]],
  kesaD: [[96, 16, 44], [0.95, -0.18, -0.04], [-0.25, -0.8, 0.5]],
  kesaG: [[88, 14, -32], [0.88, -0.36, -0.26], [-0.3, -0.8, -0.5]],
  tempeD: [[116, 84, 10], [.85, .5, .1], [.4, -.8, -.4]],
  remonteBasG: [[56, 6, -26], [.3, -.7, -.65], [.6, .3, .6]],
  remonte: [[106, 106, 42], [.55, .7, .45], [-.4, .6, .7]],
  hasso: [[34, 98, 22], [-.15, 1, .1], [1, .15, 0]],
  waki: [[14, 10, 26], [-.88, -.4, .36], [.4, -.59, .7]],
  flanc: [[40, 6, 40], [-.2, -.6, .8], [.3, -.7, -.6]], // vers waki : la lame contourne la jambe droite
  hodoku: [[56, -6, 28], [.55, -.8, .2], [-.8, -.55, 0]],
  estoc: [[110, 48, 0], [1, .04, 0], [0, -1, 0]],
  estocRetenu: [[82, 24, 6], [1, .06, 0], [0, -1, 0]],
  yokoG: [[80, 62, -62], [.25, 0, -1], [1, 0, .25]],
  yokoD: [[104, 62, 52], [0.75, 0, 0.66], [-0.66, 0, 0.75]],
  bloc: [[82, 112, -6], [.5, .16, -.85], [.28, .57, .77]],
  pare: [[44, 108, 20], [.55, .8, -.1], [.01, -.41, .91]],
  tour: [[86, 28, 20], [.9, -.1, .3], [0, -.6, .8]],
  // une seule main sur la poignée
  nuki: [[92, 88, 104], [0.97, -0.1, 0.2], [-0.2, 0, 0.97], "fourreau"], // main à hauteur de l'épaule droite, pointe un peu plus basse
  nukiBas: [[84, 12, 84], [0.9, -0.36, 0.04], [-0.1, -0.2, 0.95], "fourreau"],
  nukiHaut: [[108, 134, 40], [0.93, 0.32, 0.12], [-0.3, 0.9, 0.2], "fourreau"],
  nukiKesa: [[90, 24, 76], [0.94, -0.3, 0.02], [-0.25, -0.75, 0.6], "fourreau"],
  nukiTaille: [[92, 46, 100], [0.97, -0.08, 0.2], [-0.2, 0, 0.97], "fourreau"],
  nukiBras: [[108, 84, 44], [0.86, 0.45, -0.24], [-0.1, 0.4, 0.9], "fourreau"],
  gardeJambe: [[50, 0, 46], [.35, -.9, .2], [.9, .35, 0], "fourreau"],
  epauleD: [[16, 62, 44], [-.3, .93, .2], [.9, .35, 0], "fourreau"],
  poitrine: [[108, 50, 0], [1, .14, 0], [.14, -1, 0]],
  coupeSol: [[86, -4, 0], [1, -.4, 0], [-.4, -1, 0]],
  // rengainé en prise inversée
  surGenou: [[66, 6, -26], [.3, -.72, .62], [.86, -.08, -.51]],
  retourne: [[54, 34, 4], [-.4, .75, -.5], [.8, .5, 0], "fourreau"],
  acheveRetenu: [[24, 64, 18], [.75, -.6, -.1], [-.58, -.64, -.5], "lame"],
  acheve: [[42, 48, 18], [.75, -.62, -.1], [-.59, -.64, -.5], "lame"],
  epaule: [[34, 118, -26], [-.93, -.18, -.3], [0, 1, 0], "fourreau"], // la lame passe à gauche de la tête, sans la toucher
  uke: [[42, 126, 22], [-.38, -.42, -.8], [.2, .8, -.5], "fourreau"],
  sol: [[70, 14, 40], [.55, -.8, .4], [-.22, -.55, -.8], "fourreau"],
  // chiburi : bras droit tendu, à 45° du corps vers l'avant droit
  cote: [[36, 82, 134], [-0.1, 0.08, 1], [1, 0, 0.1], "hanche"],
  tempe: [[14, 112, 48], [-.65, .55, .35], [.5, .8, 0], "hanche"],
  chiburi: [[70, 2, 68], [.82, -.52, -.26], [-.5, -.75, .45], "hanche"],
  petitChiburi: [[64, 0, 64], [1, -.12, .15], [0, 0, 1], "hanche"],
  soutien: [[14, 30, 40], [1, .02, -.12], [0, -1, 0], "lame"],
  soutienEstoc: [[56, 34, 22], [1, .02, -.1], [0, -1, 0], "lame"],
};
/**
 * Lame et fourreau ensemble. `e` : entrée du fourreau par rapport à la hanche, `s` : direction du fourreau vers la poignée, `f` : tranchant,
 * `d` : longueur de lame sortie. Avec `axe`, la lame n'est pas encore dans le fourreau : son dos repose sur l'entrée.
 */
const FOURREAU = {
  fourreau: { e: [36, 14, -15], s: [1, .2, .28], f: [0, 1, 0], d: 3 },
  saisie: { e: [36, 14, -15], s: [1, .2, .28], f: [0, 1, 0], d: 3 },
  // dégainer : la main gauche tire le fourreau en arrière pendant que la droite avance
  tire: { e: [10, 14, -29], s: [.86, .42, .3], f: [0, .85, -.5], d: 92 },
  sort: { e: [-10, 12, -36], s: [.75, .56, .36], f: [0, .6, -.8], d: 142 },
  // rengainer : dos de la lame près de la garde, dos près de la pointe, pointe dans l'entrée, à moitié rentrée
  dos: { e: [28, 16, -20], s: [1, .2, .3], f: [.95, .3, 0], d: 14, axe: [-.25, .05, -1] },
  bout: { e: [0, 14, -37], s: [.92, .3, .24], f: [.6, .6, -.5], d: 140, axe: [-.64, -.5, -.58] },
  pointe: { e: [-10, 12, -36], s: [.75, .56, .36], f: [0, .8, -.6], d: 142 },
  rentre: { e: [10, 14, -28], s: [.88, .34, .34], f: [0, .92, -.35], d: 74 },
};
const unitaire = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };
/** Met la lame et le fourreau d'une pose dans une des positions de FOURREAU, sans toucher au corps ni à la main droite libre. */
export function engager(p, cle) {
  const { e: e0, s, f, d, axe } = FOURREAU[cle], t = p.tronc * Math.PI / 180, ecart = degager(p.tronc), sens = unitaire([s[0], s[1] + ecart.pente, s[2]]);
  const e = [e0[0], e0[1] + ecart.haut, e0[2] + ecart.cote], garde = [p.hanche[0] + e[0] * Math.cos(t) + e[1] * Math.sin(t), p.hanche[1] + e[1] * Math.cos(t) - e[0] * Math.sin(t), e[2]];
  const q = guider({ ...p, sabre: { garde, axe: sens, tranchant: f, vide: true }, lame: { garde, axe: axe ? unitaire(axe) : sens.map((v) => -v), tranchant: f, dedans: !axe, guide: 1, engage: axe ? 0 : 1, sortie: d, pose: axe ? 4 : 0 } });
  const libre = cle === "fourreau", sur = q.lame.garde.map((v, i) => v - q.lame.axe[i] * 12);
  return { ...q, prise: { d: [libre ? 0 : 1, 12], g: [0, 42] }, mains: { g: garde.map((v, i) => v - sens[i] * 13), d: libre ? p.mains.d : sur } };
}

/**
 * Pose complète. `j` : clé de JAMBES ; `l` : clé de LAMES, ou fourreau (main droite libre), saisie (main à la poignée),
 * tire (lame presque sortie), dos (le dos de la lame sur l'entrée du fourreau).
 * Options : fil (tranchant imposé), inverse (main droite en prise inversée), x, z, cap, tronc, tete, vite, biki (fourreau tiré en arrière), d / g (mains imposées, depuis la hanche), autre.
 */
export function K(j, l, o = {}) {
  const b = JAMBES[j], tronc = o.tronc ?? b.tronc, t = tronc * Math.PI / 180, h = [...(o.hanche ?? b.hanche)];
  const rel = ([x, y, z]) => [h[0] + x * Math.cos(t) + y * Math.sin(t), h[1] + y * Math.cos(t) - x * Math.sin(t), z];
  const uni = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };
  const guide = FOURREAU[l], sorti = LAMES[l], biki = o.biki ?? (sorti?.[3] === "fourreau");
  const ecart = degager(tronc), libere = ([x, y, z]) => [x, y + ecart.haut, z + ecart.cote];
  const entree = rel(libere(biki ? [-6, 13, -34] : [36, 14, -15])), sens = uni([1, .2 + ecart.pente, biki ? .42 : .28]);
  let garde, axe, fil, gauche;
  if (sorti) { [garde, axe, fil, gauche = "poignee"] = sorti; garde = rel(garde); axe = uni(axe); }
  else { garde = entree; axe = sens.map((v) => -v); fil = [0, 1, 0]; gauche = "fourreau"; }
  if (o.fil) fil = o.fil;
  const sur = (d) => garde.map((v, i) => v - axe[i] * d);
  const tenueD = l !== "fourreau" && !o.d, tenueG = !o.g && (gauche === "poignee" || gauche === "lame"), ecartG = gauche === "lame" ? -62 : 42;
  // La lame se rapproche jusqu'à ce que les deux bras l'atteignent.
  if (!guide) for (let i = 0; i < 60; i++) for (const [ok, d, z] of [[tenueD, 12, 23], [tenueG, ecartG, -23]]) if (ok) {
    const m = sur(d), e = rel([0, 86, z]), v = m.map((q, k) => q - e[k]), n = Math.hypot(...v), allonge = l === "nuki" ? 109 : 107.5; // coupe à l'horizontale : bras tendu
    if (n > allonge + .5) garde = garde.map((q, k) => q - v[k] / n * (n - allonge));
    if (m[1] < 10) garde = [garde[0], garde[1] + 10 - m[1], garde[2]];
  }
  const G = { poignee: () => sur(42), fourreau: () => entree.map((v, i) => v - sens[i] * 13), hanche: () => rel([10, 10, -34]), lame: () => sur(-62) };
  const libre = h[1] < 70 ? [52, 18, 28] : h[1] < 120 ? [14, -4, 34] : [6, -9, 33];
  const jambes = Object.fromEntries(["g", "d"].map((c) => [c, { ...b.jambes[c], vers: b.jambes[c].vers ?? [1, -.15, (c === "g" ? -1 : 1) * b.ouverture] }]));
  const pose = {
    yeux: 1, hanche: h, tronc, tete: o.tete ?? 0, ouverture: b.ouverture, jambes, coudes: o.coudes ?? [-.3, -1, .8],
    cap: o.cap ?? 0, x: o.x ?? 0, z: o.z ?? 0, vite: !!o.vite, lent: !!o.lent, inverse: !!o.inverse,
    sabre: { garde: entree, axe: sens, tranchant: [0, 1, 0], vide: true },
    lame: { garde, axe, tranchant: fil, dedans: false, guide: 0, engage: 0, sortie: 0, pose: 0 },
    prise: { d: [tenueD ? 1 : 0, 12], g: [tenueG ? 1 : 0, ecartG] },
    mains: { g: o.g ? rel(o.g) : G[gauche](), d: o.d ? rel(o.d) : l === "fourreau" ? rel(libre) : sur(12) },
    ...(o.autre ? { autre: o.autre } : {}),
  };
  if (!guide) return pose;
  const q = engager(pose, l);
  return { ...q, prise: { d: [tenueD ? 1 : 0, 12], g: q.prise.g }, mains: { g: o.g ? rel(o.g) : q.mains.g, d: o.d ? rel(o.d) : q.mains.d } };
}
