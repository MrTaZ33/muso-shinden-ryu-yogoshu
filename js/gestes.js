// Gestes animés : chaque geste a une ou plusieurs versions, chaque version des étapes,
// chaque étape une phrase et une ou plusieurs poses à enchaîner.
import * as P from "./poses.js";
import { SABRE } from "./gestes-sabre.js";
import { KATAS } from "./gestes-katas.js";

const { T, mise, avecSabre, porter, enMain, presenter, deposer, sabreAuSol, mainsPosees, assisCoudes, zareiGauche, zareiDeux, zareiSalut, debout, salutDebout, ouvert, cherche, panGauche, panDroit, genouGauche, tateDescente, tateAssis, fente, descente, orteils, deuxGenoux, jointes, decaler, pas } = P;

const T2 = { seiza: "En seiza, dos droit.", debout: "Debout, talons joints, dos droit." };
/** Clé : page du mot. `cle` : pose montrée dans la vignette du glossaire. */
export const GESTES = {
  seiza: {
    volume: true, // essai : personnage en 3D (js/volume.js)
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
  ...SABRE,
  ...KATAS,
};
