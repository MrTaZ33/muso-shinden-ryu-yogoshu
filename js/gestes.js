// Gestes animés : chaque geste a une ou plusieurs versions, chaque version des étapes,
// chaque étape une phrase et une ou plusieurs poses à enchaîner.
// Les étapes sont écrites puis validées par l'utilisateur AVANT d'être animées.

const jambe = (x, y, z, pied = 0, orteils = 0, pan = 0) => ({ cheville: [x, y, z], pied, orteils, pan });

/* --- Seiza --- */
const debout = {
  yeux: 1,
  hanche: [0, 177.6], tronc: 0, tete: 0, ouverture: .12,
  jambes: { g: jambe(0, 10, -11), d: jambe(0, 10, 11) },
  mains: { g: [6, 168, -33], d: [6, 168, 33] },
};
const flechi = { ...debout, hanche: [-24, 136], tronc: 9, ouverture: .2 };
const main = (pose, d, autre = {}) => ({ ...pose, ...autre, mains: { ...pose.mains, d } });
const pans = (pose, g, d) => ({ ...pose, jambes: { g: { ...pose.jambes.g, pan: g }, d: { ...pose.jambes.d, pan: d } } });

const cherche = main(flechi, [30, 146, 8]);
const panGauche = pans(main({ ...flechi, hanche: [-24, 126] }, [24, 132, -20]), -16, 0);
const panDroit = pans(main({ ...flechi, hanche: [-22, 116] }, [20, 118, 44]), -16, -16);
const genouGauche = {
  ...debout, hanche: [14, 101], tronc: 3, ouverture: .28,
  jambes: { g: jambe(-58, 30, -13, 72, 0, -4), d: jambe(0, 10, 13, 0, 0, -12) },
  mains: { g: [20, 98, -36], d: [30, 92, 34] },
};
const deuxGenoux = { ...genouGauche, hanche: [22, 100], tronc: 0, jambes: { g: jambe(-58, 30, -12, 72, 0, -4), d: jambe(-58, 30, 12, 72, 0, -4) }, mains: { g: [26, 98, -36], d: [26, 98, 36] } };
const orteils = { ...deuxGenoux, hanche: [21, 98], jambes: { g: jambe(-61, 11, -11, 178, 180, 0), d: jambe(-61, 11, 11, 178, 180, 0) } };
const assis = { ...orteils, hanche: [-50, 52], mains: { g: [-8, 72, -34], d: [-8, 72, 34] } };
const descente = { ...assis, hanche: [-27, 86], mains: { g: [6, 92, -36], d: [6, 92, 36] } }; // la hanche tourne autour du genou
const mainsPosees = { ...assis, mains: { g: [2, 70, -28], d: [2, 70, 28] } };

const T = {
  debout: "Debout, talons joints, dos droit, le regard au loin.",
  hakama: "Les genoux plient. La main droite écarte le hakama, à gauche puis à droite.",
  gauche: "Le genou gauche se pose, là où était le pied.",
  droit: "Le genou droit le rejoint. Les orteils sont encore repliés.",
  orteils: "Les orteils s’allongent, les gros orteils se touchent.",
  assis: "On s’assoit sur les talons, le buste toujours vertical.",
  mains: "Genoux écartés de deux poings, mains à plat sur les cuisses.",
};
const mise = [
  { texte: T.debout, poses: [debout] },
  { texte: T.hakama, poses: [cherche, panGauche, panDroit] },
  { texte: T.gauche, poses: [genouGauche] },
  { texte: T.droit, poses: [deuxGenoux] },
  { texte: T.orteils, poses: [orteils] },
  { texte: T.assis, poses: [descente, assis] },
];

/** Sabre porté à la hanche gauche. La main gauche tient l'entrée du fourreau. */
function porter(pose, { garde = [36, 14, -15], axe = [1, .2, .28] } = {}) {
  const t = pose.tronc * Math.PI / 180, [x, y] = [garde[0] * Math.cos(t) + garde[1] * Math.sin(t), garde[1] * Math.cos(t) - garde[0] * Math.sin(t)];
  const g = [pose.hanche[0] + x, pose.hanche[1] + y, garde[2]], n = Math.hypot(...axe);
  return { ...pose, sabre: { garde: g, axe, tranchant: [0, 1, 0], devant: 0 }, mains: { ...pose.mains, g: g.map((v, i) => v - axe[i] / n * 13) } };
}
const avecSabre = (etapes, prise) => etapes.map((e) => ({ ...e, poses: e.poses.map((p) => porter(p, prise)) }));

const enMain = { garde: [40, 2, -34], axe: [1, .3, .05] };
const pose = (garde, axe, tranchant, hanche, tronc, g, d, tete = 0) => ({ ...assis, hanche, tronc, tete, sabre: { garde, axe, tranchant, devant: 30 }, mains: { g, d } });
const presenter = pose([44, 88, -34], [.05, .02, -1], [-1, .3, 0], [-50, 52], 6, [44, 88, -22], [44, 88, 40]);
const deposer = pose([64, 10, -44], [0, 0, -1], [-1, 0, 0], [-46, 54], 55, [60, 14, -30], [60, 14, 34], -10);
const sabreAuSol = { garde: [64, 5, -44], axe: [0, 0, -1], tranchant: [-1, 0, 0], devant: 30 };

/* --- Les autres gestes de « Saluts et ordres » --- */
const auSol = { g: [44, 9, -10], d: [44, 9, 10] };
const coudes = [-.2, .5, 1]; // ouverts vers l'extérieur, sans toucher le sol
const penche = { ...mainsPosees, coudes: [-1, -.5, .6], tronc: 52, tete: 0 };
const zareiGauche = { ...penche, mains: { ...penche.mains, g: auSol.g, d: [6, 68, 28] } };
const zareiDeux = { ...penche, mains: auSol };
const zareiSalut = { ...penche, coudes, tronc: 76, mains: auSol };
const assisCoudes = { ...mainsPosees, coudes: [-1, -.5, .6] };

const salutDebout = { ...debout, hanche: [-12, 176.5], tronc: 30, mains: { g: [28, 150, -26], d: [28, 150, 26] } };

const genou = (p, vers) => ({ ...p, jambes: { ...p.jambes, d: { ...p.jambes.d, vers } } });
const tateDescente = genou({ ...genouGauche, hanche: [-24, 78], tronc: 4, jambes: { g: jambe(-60, 14, -9, 170, 175), d: jambe(14, 10, 12) }, mains: { g: [6, 92, -34], d: [10, 90, 38] } }, [.8, .7, .6]);
const tateAssis = genou({ ...assis, hanche: [-48, 50], ouverture: .3, jambes: { g: jambe(-61, 11, -8, 178, 180), d: jambe(16, 10, 6, 0, 0) }, mains: { g: [2, 68, -30], d: [-4, 88, 42] } }, [.6, .8, .75]);
const ouvert = (p) => genou(p, [1, -.15, p.ouverture]);

const fente = { ...debout, hanche: [-24, 148], tronc: 4, jambes: { g: jambe(-50, 24, -12, 45, 0), d: jambe(0, 10, 12) }, mains: { g: [-12, 142, -34], d: [-12, 142, 34] } };
const jointes = { ...mainsPosees, yeux: 1, mains: { g: [-20, 68, 2], d: [-20, 62, -2] } };

const decaler = (p, dx) => ({ ...p, hanche: [p.hanche[0] + dx, p.hanche[1]], jambes: { g: { ...p.jambes.g, cheville: plusX(p.jambes.g.cheville, dx) }, d: { ...p.jambes.d, cheville: plusX(p.jambes.d.cheville, dx) } }, mains: { g: plusX(p.mains.g, dx), d: plusX(p.mains.d, dx) } });
const plusX = ([x, y, z], dx) => [x + dx, y, z];
const pas = { ...debout, hanche: [24, 172], jambes: { g: jambe(0, 14, -11, 14), d: jambe(48, 10, 11) }, mains: { g: [30, 164, -33], d: [30, 164, 33] } };

/* --- Poses tenues, pour les dessins fixes --- */
const tenir = (p, garde, axe, tranchant, deux = true) => {
  const n = Math.hypot(...axe), sur = (t) => garde.map((v, i) => v - axe[i] / n * t);
  return { ...p, lame: { garde, axe, tranchant }, mains: { d: sur(12), g: deux ? sur(42) : p.mains.g } };
};
const fourreau = (p) => { const q = porter(p); return { ...q, sabre: { ...q.sabre, vide: true } }; };
const appui = { ...debout, hanche: [14, 170], jambes: { g: jambe(-22, 16, -12, 25), d: jambe(38, 10, 12) } };
export const POSES = {
  debout, assis: mainsPosees, salutAssis: zareiSalut, salutDebout, unGenou: genouGauche, voute: { ...debout, hanche: [-6, 172], tronc: 34, tete: 24, mains: { g: [44, 152, -28], d: [44, 152, 28] } },
  coupeAssise: tenir(fourreau(genouGauche), [82, 176, 62], [.8, 0, .6], [-.6, 0, .8], false),
  gardeMoyenne: tenir(fourreau(appui), [66, 190, 0], [1, .42, 0], [.42, -1, 0]),
  gardeHaute: tenir(fourreau(appui), [18, 332, 0], [-.85, .5, 0], [.5, .85, 0]),
  coupeFinie: tenir(fourreau(appui), [80, 206, 0], [1, 0, 0], [0, -1, 0]),
};

const T2 = { seiza: "En seiza, dos droit.", debout: "Debout, talons joints, dos droit." };
/** Clé : page du mot. `cle` : pose montrée dans la vignette du glossaire. */
export const GESTES = {
  seiza: {
    cle: porter(mainsPosees),
    versions: [
      { nom: "Sabre à la ceinture", etapes: [...avecSabre(mise), { texte: "Genoux écartés de deux poings, main droite à plat sur la cuisse, main gauche au fourreau.", poses: [porter(mainsPosees)] }] },
      { nom: "Sabre en main", etapes: [...avecSabre(mise, enMain), { texte: "Le sabre passe devant soi, tenu à deux mains.", poses: [presenter] }, { texte: "On le pose au sol en travers, devant les genoux.", poses: [deposer] }, { texte: T.mains, poses: [{ ...mainsPosees, sabre: sabreAuSol }] }] },
      { nom: "Sans sabre", etapes: [...mise, { texte: T.mains, poses: [mainsPosees] }] },
    ],
  },
  zarei: { cle: zareiSalut, versions: [{ nom: "Sans sabre", etapes: [
    { texte: T2.seiza, poses: [assisCoudes] },
    { texte: "La main gauche se pose au sol devant les genoux, puis la main droite. Index et pouces forment un triangle.", poses: [zareiGauche, zareiDeux] },
    { texte: "Le buste s’incline, dos plat. Les fesses restent sur les talons.", poses: [zareiSalut] },
    { texte: "Un temps d’arrêt.", poses: [zareiSalut] },
    { texte: "On se redresse. La main droite revient d’abord, puis la gauche.", poses: [zareiDeux, zareiGauche, assisCoudes] },
  ] }] },
  ritsurei: { cle: salutDebout, versions: [{ nom: "Sans sabre", etapes: [
    { texte: "Debout, talons joints, mains le long des cuisses.", poses: [debout] },
    { texte: "Le buste s’incline d’environ 30° à partir des hanches, la nuque dans l’axe du dos.", poses: [salutDebout] },
    { texte: "Un temps d’arrêt.", poses: [salutDebout] },
    { texte: "On se redresse sans hâte.", poses: [debout] },
  ] }] },
  tatehiza: { cle: { ...porter(tateAssis), mains: tateAssis.mains }, versions: [{ nom: "Sabre à la ceinture", etapes: [
    { texte: T2.debout, poses: [porter(ouvert(debout))] },
    { texte: T.hakama, poses: [cherche, panGauche, panDroit].map((p) => porter(ouvert(p))) },
    { texte: "La jambe gauche se replie, on s’assoit sur le talon gauche.", poses: [porter(ouvert(genouGauche)), porter(tateDescente)] },
    { texte: "Le pied droit est ramené près du genou gauche, le genou droit relevé et ouvert vers l’extérieur.", poses: [porter(tateAssis)] },
    { texte: "Dos droit, mains ouvertes, à plat sur les cuisses.", poses: [{ ...porter(tateAssis), mains: tateAssis.mains }] },
  ] }] },
  kiritsu: { cle: fente, versions: [{ nom: "Depuis seiza", etapes: [
    { texte: T2.seiza, poses: [mainsPosees] },
    { texte: "Les hanches se lèvent, les orteils se replient.", poses: [descente, orteils, deuxGenoux] },
    { texte: "Le pied droit avance.", poses: [genouGauche] },
    { texte: "On se lève, le buste vertical.", poses: [fente] },
    { texte: "Le pied gauche rejoint le droit.", poses: [debout] },
  ] }] },
  mokuso: { cle: { ...jointes, yeux: 0 }, versions: [{ nom: "En seiza", etapes: [
    { texte: T2.seiza, poses: [{ ...mainsPosees, yeux: 1 }] },
    { texte: "Les mains se posent dans le giron, paumes vers le haut, la gauche sur la droite, pouces en contact.", poses: [jointes] },
    { texte: "Les yeux se ferment à demi, la respiration ralentit.", poses: [{ ...jointes, yeux: 0 }] },
  ] }] },
  maedete: { cle: pas, versions: [{ nom: "Pas glissé", etapes: [
    { texte: T2.debout, poses: [decaler(debout, -40)] },
    { texte: "Le pied droit glisse vers l’avant.", poses: [decaler(pas, -40)] },
    { texte: "Le pied gauche le rejoint.", poses: [decaler(debout, 8)] },
  ] }] },
  sagatte: { cle: pas, versions: [{ nom: "Pas glissé", etapes: [
    { texte: T2.debout, poses: [decaler(debout, 20)] },
    { texte: "Le pied gauche glisse vers l’arrière.", poses: [decaler(pas, -28)] },
    { texte: "Le pied droit le rejoint.", poses: [decaler(debout, -28)] },
  ] }] },
};
