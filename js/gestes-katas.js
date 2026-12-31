// Katas de Muso Shinden Ryu : Shoden en entier ; Chuden et Okuden, le moment caractéristique seulement.
// Rédigé sans relecture : à vérifier par le professeur.
import { K } from "./poses.js";
import { e, geste, horizontale, verticale } from "./gestes-sabre.js";

const v = { vite: true };
const moment = (cle, etapes, zoom) => geste("Moment clé", cle, etapes, zoom);
const assis = (o) => e("En tate hiza, le sabre à la ceinture.", K("tate", "fourreau", o));
const mains = "Les deux mains viennent au sabre.";
const finir = (j = "GG", o = {}, texte = "Le sabre passe au-dessus de la tête et coupe à la verticale.") => e(texte, K(j, "epaule", o), ...verticale(j, o, j[0] === "G" && j.length > 1 ? "coupeBasse" : "coupe"));

/* --- Shoden : katas complets, d'après l'explication d'Ôta Ryûhô relue par Nakayama Hakudô (Iai tokuhon, 1934) --- */
const kata = (cle, etapes, zoom = .85) => geste("Kata complet", cle, etapes, zoom);
// Côté : pied devant à genoux, genoux rapprochés, debout pied devant, pieds changés, genou posé au rengainé
const DROIT = { pied: "droit", genou: "gauche", avance: "AD", serre: "GG", devant: "D", change: "G", pose: "GD" };
const GAUCHE = { pied: "gauche", genou: "droit", avance: "AG", serre: "GD", devant: "G", change: "D", pose: "GG" };
const enSeiza = (texte, o) => [e(texte, K("seiza", "fourreau", o)), e("Les deux mains viennent au sabre, le pouce gauche pousse la garde.", K("seiza", "saisie", o))];
/** Après la coupe horizontale : on arme en avançant sur le genou, puis on coupe avec le pied. */
const poursuivre = (c, x = 0) => [
  e("La pointe passe au-dessus de l’épaule gauche, comme un estoc vers l’arrière.", K(c.avance, "epaule", { x })),
  e(`Le genou ${c.genou} avance jusqu’au talon ${c.pied}. La main gauche rejoint la poignée au-dessus de la tête.`, K(c.serre, "jodan", { x: x + 34 })),
  e(`Le pied ${c.pied} avance et la lame coupe à la verticale, en même temps.`, K(c.avance, "milieu", { x: x + 34, ...v }), K(c.avance, "coupeBasse", { x: x + 34, ...v })),
];
/** Du dos posé sur l'entrée du fourreau jusqu'à la pointe engagée. */
const rengainer = (j, o) => [
  e("La main droite avance et le dos de la lame glisse sur la main gauche, qui recule le fourreau.", K(j, "bout", o)),
  e("La pointe tombe dans l’entrée : la lame et le fourreau s’alignent.", K(j, "pointe", o)),
];
/** Grand chiburi, changement de pieds, rengainé. `p` : où est posé le pied de devant ; `sol` : le genou descend au rengainé. */
const terminer = (c, p, sol = true) => [
  e("La main gauche va à la hanche. La main droite s’ouvre sur le côté, puis vient près de la tempe.", ...["cote", "tempe"].map((l) => K(sol ? c.avance : c.devant, l, { x: p - (sol ? 34 : 36) }))),
  e(sol ? "Grand chiburi : on se lève et le sabre s’abat en diagonale, vers l’avant droit." : "Grand chiburi, debout : le sabre s’abat en diagonale, vers l’avant droit.", K(c.devant, "chiburi", { x: p - 36, ...v })),
  e(`Changement de pieds : le ${c.genou} rejoint le ${c.pied}, puis le ${c.pied} recule.`, K("debout", "chiburi", { x: p }), K(c.change, "chiburi", { x: p - 36 })),
  e("La main gauche couvre l’entrée du fourreau, le dos de la lame s’y pose près de la garde.", K(c.change, "dos", { x: p - 36 })),
  ...rengainer(c.change, { x: p - 36 }),
  sol ? e(`Le fourreau revient sur la lame, qui rentre lentement. En même temps, le genou ${c.pied} descend au sol.`, K(c.change, "rentre", { x: p - 36, lent: true }), K(c.pose, "saisie", { x: p, lent: true })) : e("Le fourreau revient sur la lame, qui rentre lentement. On reste debout.", K(c.change, "rentre", { x: p - 36, lent: true }), K(c.change, "saisie", { x: p - 36, lent: true })),
  e("On se relève, pieds joints. La main droite quitte la poignée, l’attention reste.", K("debout", "saisie", { x: p }), K("debout", "fourreau", { x: p })),
];
/** Rengainé en prise inversée. `p` : où est posé le pied droit, devant. */
const inverse = { inverse: true };
const terminerInverse = (p) => [
  e("Le pied gauche recule. Le bout de la lame vient au-dessus du genou droit.", K("D", "surGenou", { x: p - 36 })),
  e("La main droite reprend la poignée par-dessus, en prise inversée.", K("D", "surGenou", { x: p - 36, d: [50, 14, 20] }), K("D", "surGenou", { x: p - 36, ...inverse })),
  ...rentrerInverse("D", p - 36, "GG", p, "gauche"),
];
const rentrerInverse = (j, x, bas, p, genou) => [
  e("La main gauche va au fourreau. Le sabre se retourne, la pointe vers l’épaule gauche.", K(j, "retourne", { x, ...inverse })),
  e("Le fourreau recule et s’incline, la pointe descend dans l’entrée.", K(j, "pointe", { x, ...inverse })),
  e(j === bas ? "Le fourreau revient sur la lame, qui rentre lentement, genou au sol." : `Le fourreau revient sur la lame, qui rentre lentement, pendant que le genou ${genou} descend au sol.`, K(j, "rentre", { x, lent: true, ...inverse }), K(bas, "saisie", { x: p, lent: true, ...inverse })),
  e("On se relève, pieds joints. La main droite quitte la poignée, l’attention reste.", K("debout", "saisie", { x: p, ...inverse }), K("debout", "fourreau", { x: p })),
];
const premier = (o = {}) => [
  e("Les hanches montent, les orteils se replient, la lame commence à sortir, tranchant vers le haut.", K("leve", "saisie", o), K("deux", "tire", o)),
  e("La main gauche tourne le fourreau vers l’extérieur et le tire en arrière, jusqu’à libérer la pointe.", K("deux", "sort", o)),
  e("Le pied droit se pose devant et la lame coupe à l’horizontale, à hauteur des yeux de l’adversaire assis.", K("AD", "nuki", { ...o, ...v })),
];
/** Assis dans une autre direction, on se tourne vers l'adversaire en dégainant. */
const tourne = (depart, c, assise, texte) => kata(K(c.avance, "nuki"), [
  ...enSeiza(assise, { cap: depart }),
  e(texte, K("deux", "tire", { cap: depart / 2 }), K(c.avance, "tire")), // le corps a fini de tourner avant la coupe
  e(`Le pied ${c.pied} se pose devant et la lame coupe à l’horizontale.`, K(c.avance, "nuki", v)),
  ...poursuivre(c), ...terminer(c, 68),
]);
/** In'yô shintai et sa variante : même début et même fin, seul change le deuxième dégainement. */
const inyo = (cle, attaque) => kata(cle, [
  ...enSeiza("En seiza, face à l’adversaire."), ...premier(),
  e("Il recule et évite la coupe. On se lève, le pied gauche rejoint le droit, le sabre monte.", K("AD", "epaule"), K("debout", "jodan", { x: 34 })),
  e("Le pied gauche avance d’un pas, coupe verticale.", K("G", "milieu", { x: 64, ...v }), K("G", "coupe", { x: 64, ...v })),
  e("Petit chiburi : main gauche à la hanche, le sabre s’écarte à droite pendant que le genou droit descend.", K("GD", "petitChiburi", { x: 100, ...v })),
  e("Le dos de la lame se pose sur l’entrée du fourreau, près de la garde.", K("GD", "dos", { x: 100 })),
  ...rengainer("GD", { x: 100 }),
  e("Le sabre rentre pendant que le pied gauche revient lentement vers soi.", K("GD", "rentre", { x: 100, lent: true }), K("replie", "saisie", { x: 100, lent: true })),
  ...attaque,
  e("Le sabre passe au-dessus de la tête, le genou gauche se pose.", K("FD", "epaule", { x: 20 }), K("GG", "jodan", { x: 70 })),
  e("Le pied droit avance, coupe verticale.", K("AD", "milieu", { x: 70, ...v }), K("AD", "coupeBasse", { x: 70, ...v })),
  ...terminer(DROIT, 104),
], .75);

export const KATAS = {
  /* Shoden : complets */
  shohatto: kata(K("AD", "nuki"), [...enSeiza("En seiza, face à l’adversaire."), ...premier(), ...poursuivre(DROIT), ...terminer(DROIT, 68)]),
  sato: tourne(90, GAUCHE, "En seiza, l’adversaire est sur la gauche.", "On pivote vers la gauche sur le genou droit, la lame commence à sortir."),
  uto: tourne(-90, DROIT, "En seiza, l’adversaire est sur la droite.", "On pivote vers la droite sur le genou gauche, la lame commence à sortir."),
  atarito: tourne(180, GAUCHE, "En seiza, l’adversaire est derrière.", "On fait demi-tour par la gauche sur le genou droit, la lame commence à sortir."),
  "inyo-shintai": inyo(K("G", "coupe"), [
    e("Un autre adversaire attaque : le pied gauche recule d’un grand pas, à demi levé, la lame ressort et coupe à la taille.", K("FD", "tire", { x: 20 }), K("FD", "nukiTaille", { x: 20, ...v })),
  ]),
  gyakuteinyoshintai: inyo(K("FD", "gardeJambe"), [
    e("Un autre adversaire vise la jambe : le pied gauche recule d’un grand pas, la lame ressort très bas.", K("FD", "tire", { x: 20 })),
    e("Elle se place le long de la jambe droite, pointe en bas, et arrête le coup.", K("FD", "nukiBas", { x: 20, ...v }), K("FD", "gardeJambe", { x: 20, tronc: 6, ...v })),
  ]),
  ryuto: kata(K("G", "uke"), [
    ...enSeiza("En seiza, de profil. L’attaque vient de la gauche.", { cap: 90 }),
    e("La tête se tourne vers la gauche. Le pied gauche avance, la main droite tire le sabre par-dessus.", K("AG", "tire", { cap: 80 })),
    e("La lame sort en montant : l’attaque glisse dessus, derrière l’épaule gauche.", K("G", "uke", { cap: 60 })),
    e("On se lève, le pied droit s’ouvre en arrière, le sabre est comme porté sur l’épaule.", K("FG", "hautD", { cap: 45 })),
    e("On pivote vers la gauche et le pied droit rejoint le gauche, genoux fléchis.", K("joints", "hautD", { cap: 8 })),
    e("La main gauche accompagne : coupe en diagonale vers l’avant gauche, à la taille.", K("joints", "milieu", v), K("joints", "kesaG", v)),
    ...terminerInverse(6),
  ]),
  junto: kata(K("debout", "epauleD"), [
    ...enSeiza("En seiza. Tout ce kata se fait lentement, sans bruit."),
    e("On pivote vers la droite sur le genou gauche, le pied droit un peu devant, la lame sort à moitié.", K("GG", "tire", { cap: 60 })),
    e("On se lève en finissant de dégainer, les pieds se rejoignent, face à l’avant.", K("debout", "epauleD")),
    e("On attend, immobile, le poing droit devant l’épaule droite.", K("debout", "epauleD")),
    e("Le pied droit avance, le sabre passe au-dessus de la tête.", K("debout", "jodan", { x: 4 })),
    e("Une seule coupe, en diagonale vers la gauche, quand le pied se pose.", K("D", "milieu", { x: 30, ...v }), K("D", "kesaG", { x: 30, ...v })),
    ...terminerInverse(66),
  ]),
  gyakuto: kata(K("debout", "jodan"), [
    ...enSeiza("En seiza. L’adversaire va couper de face."),
    e("Le pied droit avance d’un pas, la lame sort à moitié.", K("AD", "tire")),
    e("On se lève en ramenant le pied droit au gauche : son sabre passe dans le vide, le nôtre est au-dessus de la tête.", K("debout", "jodan", { x: -58 })),
    e("Le pied droit avance, première coupe, arrêtée à hauteur de poitrine.", K("D", "milieu", { x: -28, ...v }), K("D", "poitrine", { x: -28, ...v })),
    e("Il recule : on le poursuit, pied gauche devant, le sabre remonte.", K("G", "jodan", { x: 38 })),
    e("Le pied droit avance, deuxième coupe, jusqu’à la taille.", K("D", "milieu", { x: 104, ...v }), K("D", "coupe", { x: 104, ...v })),
    e("Le pied gauche rejoint le droit, puis le droit recule. Le sabre remonte : on reste prêt.", K("debout", "coupe", { x: 140 }), K("G", "jodan", { x: 104 })),
    e("Le genou droit descend lentement, le sabre s’abaisse.", K("GD", "coupeBasse", { x: 140 })),
    e("La main droite passe en prise inversée, la gauche vient sur le dos de la lame.", K("GD", "acheveRetenu", { x: 140, ...inverse })),
    e("Un dernier estoc vers l’avant, puis le sabre se retire un peu vers le haut.", K("GD", "acheve", { x: 140, ...inverse }), K("GD", "acheveRetenu", { x: 140, ...inverse })),
    ...rentrerInverse("GD", 140, "GD", 140),
  ], .7),
  seichuto: kata(K("FD", "nukiBras"), [
    ...enSeiza("En seiza, de profil. L’attaque vient de la droite.", { cap: -90 }),
    e("On pivote vers la droite sur le genou gauche, la lame commence à sortir.", K("deux", "tire", { cap: -45 })),
    e("Le pied droit avance d’un pas. À demi levé, on coupe l’avant-bras de l’adversaire.", K("FD", "nukiBras", v)),
    e("Le pied gauche rejoint le droit, le sabre passe au-dessus de la tête.", K("FD", "epaule"), K("debout", "jodan", { x: 50 })),
    e("Le pied droit avance, coupe verticale, debout.", K("D", "milieu", { x: 80, ...v }), K("D", "coupe", { x: 80, ...v })),
    ...terminer(DROIT, 116, false),
  ]),
  koranto: kata(K("D", "nuki"), [
    e("Debout. L’adversaire s’enfuit, on part à sa poursuite.", K("debout", "fourreau", { x: -120 })),
    e("Le pied gauche avance, les mains viennent au sabre.", K("G", "saisie", { x: -90 })),
    e("Le pied droit avance et la lame coupe à l’horizontale.", K("G", "tire", { x: -84 }), K("D", "nuki", { x: -24, ...v })),
    e("Un pas du gauche, le sabre passe au-dessus de la tête.", K("D", "epaule", { x: -10 }), K("G", "jodan", { x: 42 })),
    e("Un pas du droit, coupe verticale, debout.", K("D", "milieu", { x: 108, ...v }), K("D", "coupe", { x: 108, ...v })),
    ...terminer(DROIT, 144, false),
  ], .65),
  batto: kata(K("serres", "jodan"), [
    ...enSeiza("En seiza, face à l’adversaire, tout près."),
    e("Les hanches montent, la lame sort vers le haut.", K("leve", "saisie"), K("deux", "tire")),
    e("Le poing droit vient devant le front, la pointe le long du bras gauche. Les genoux se resserrent.", K("serres", "epaule")),
    e("La main gauche rejoint la poignée, le sabre est au-dessus de la tête.", K("serres", "jodan")),
    e("Les genoux s’ouvrent d’un coup, sans avancer : coupe verticale, jusqu’à deux largeurs de main du sol.", K("ouverts", "milieu", v), K("ouverts", "coupeSol", v)),
    e("Petit chiburi : main gauche à la hanche, le sabre s’écarte à droite.", K("ouverts", "petitChiburi", v)),
    e("Le dos de la lame se pose sur l’entrée du fourreau, près de la garde.", K("ouverts", "dos")),
    ...rengainer("ouverts"),
    e("Le sabre rentre lentement et on se rassoit sur les talons.", K("ouverts", "rentre", { lent: true }), K("deux", "saisie", { lent: true }), K("leve", "saisie"), K("seiza", "saisie")),
    e("La main droite quitte la poignée, l’attention reste.", K("seiza", "fourreau")),
  ], 1),

  /* Chuden */
  yokogumo: moment(K("GG", "nuki"), [assis(), e(mains, K("tate", "saisie")), e("Le pied droit avance et la lame coupe à l’horizontale.", K("deux", "tire"), K("GG", "nuki", v)), finir()]),
  "tora-issoku": moment(K("D", "nukiBas"), [
    assis(), e(mains, K("tate", "saisie")),
    e("L’adversaire vise la jambe : on se lève en reculant le pied gauche.", K("GG", "tire")),
    e("La lame sort vers le bas et protège le tibia.", K("D", "nukiBas", { tronc: 6, ...v })),
    finir("GG"),
  ]),
  inazuma: moment(K("D", "nukiHaut"), [
    assis(), e("L’adversaire est debout, le sabre levé.", K("tate", "saisie", { tete: -12 })),
    e("On se lève en reculant, la lame monte comme un éclair vers ses poignets.", K("GG", "tire"), K("D", "nukiHaut", v)),
    finir("GG"),
  ]),
  ukigumo: moment(K("G", "soutien", { cap: 40 }), [
    assis(), e("Le voisin de droite veut saisir la poignée : on se lève et on la dégage.", K("G", "saisie", { cap: 20 })),
    e("Le corps se tord, la lame sort et touche la poitrine.", K("G", "tire", { cap: 40 }), K("G", "nukiKesa", { cap: 40, ...v })),
    e("La main gauche appuie sur le dos de la lame, on tire vers le bas.", K("G", "soutien", { cap: 40 }), K("GD", "soutien", { cap: 60 })),
    finir("GD", { cap: 60 }),
  ]),
  yamaoroshi: moment(K("GG", "saisie", { cap: 30, tronc: 10 }), [
    assis(), e("L’adversaire est à droite. La poignée frappe d’abord, au visage.", K("tate", "saisie", { cap: 30 }), K("GG", "saisie", { cap: 45, tronc: 12, x: 14, ...v })),
    e("La lame sort aussitôt et coupe.", K("GG", "tire", { cap: 45 }), K("GG", "nukiKesa", { cap: 45, ...v })),
    e("La main gauche soutient la lame et l’adversaire est amené au sol.", K("GG", "soutien", { cap: 60 })),
    finir("GG", { cap: 60 }),
  ]),
  iwanami: moment(K("GG", "soutienEstoc"), [
    e("En tate hiza. L’adversaire est à gauche.", K("tate", "fourreau", { cap: 90 })),
    e("La lame sort vers l’avant, sans se faire remarquer.", K("deux", "tire", { cap: 90 })),
    e("La main gauche vient sur le dos de la lame, le corps se tourne à gauche.", K("deux", "soutien", { cap: 40 })),
    e("Estoc, la lame soutenue par la main gauche.", K("GG", "soutienEstoc", v)),
    finir(),
  ]),
  urokogaeshi: moment(K("D", "nuki"), [
    e("En tate hiza. L’adversaire est à gauche.", K("tate", "saisie", { cap: 90 })),
    e("On se lève en tournant d’un quart de tour vers la gauche.", K("deux", "tire", { cap: 45 })),
    e("Le pied gauche recule, la lame coupe à l’horizontale.", K("D", "nuki", v)),
    finir("GG"),
  ]),
  namikaeshi: moment(K("D", "nuki"), [
    e("En tate hiza. L’adversaire est derrière.", K("tate", "saisie", { cap: 180 })),
    e("On se lève en faisant demi-tour par la gauche, comme une vague qui revient.", K("deux", "tire", { cap: 90 }), K("GG", "tire")),
    e("Le pied gauche recule, la lame coupe à l’horizontale.", K("D", "nuki", v)),
    finir("GG"),
  ]),
  takiotoshi: moment(K("D", "estoc", { cap: 180 }), [
    e("En tate hiza. Quelqu’un, derrière, saisit le bout du fourreau.", K("tate", "saisie")),
    e("On se lève et on dégage le fourreau.", K("G", "saisie"), K("D", "saisie", { cap: -10 })),
    e("La lame sort, le corps se retourne.", K("G", "tire", { cap: -30 }), K("lateral", "estocRetenu", { cap: -90 })),
    e("Estoc vers l’arrière.", K("G", "estoc", { cap: -180, ...v })),
    e("Un pas, coupe verticale.", ...verticale("D", { cap: -180, x: -30 })),
  ], 1.0),
  nukiuchi: moment(K("deux", "jodan"), [
    e("En seiza, l’adversaire est tout près.", K("seiza", "saisie")),
    e("La lame sort droit vers le haut, les hanches se lèvent.", K("deux", "tire", v), K("deux", "nukiHaut", v)),
    e("Coupe verticale dans le même élan.", ...verticale("deux", {}, "coupeBasse")),
  ]),

  /* Okuden, assis */
  kasumi: moment(K("GG", "yokoG"), [
    assis(), e("Le pied droit avance, la lame coupe à l’horizontale.", K("deux", "saisie"), K("deux", "tire"), K("GG", "nuki", v)),
    e("Sans s’arrêter, elle se retourne et revient plus bas, de droite à gauche.", K("GG", "nukiBas"), K("GG", "nukiBas", { fil: [.6, .1, -.8] }), K("GG", "kesaG", { x: 14, ...v })),
    finir(),
  ]),
  sunegakoi: moment(K("D", "nukiBas"), [
    assis(), e("L’adversaire coupe vers la jambe avancée.", K("tate", "saisie")),
    e("On se lève, le pied gauche recule, la lame descend devant le tibia.", K("GG", "tire"), K("D", "nukiBas", { tronc: 6, ...v })),
    finir("GG"),
  ]),
  shihogiri: moment(K("GG", "estoc", { cap: -135 }), [
    assis(), e("La lame sort vers l’avant à droite.", K("deux", "saisie", { cap: 30 }), K("GG", "tire", { cap: 30 })),
    e("Estoc vers l’arrière à gauche.", K("deux", "soutien", { cap: -60 }), K("GG", "soutienEstoc", { cap: -135, ...v })),
    e("Coupe vers l’avant à droite.", ...verticale("GG", { cap: 30 }, "coupeBasse")),
    e("Puis de l’autre côté, et enfin devant.", ...verticale("GG", { cap: -50 }, "coupeBasse"), ...verticale("GG", {}, "coupeBasse")),
  ]),
  tozume: moment(K("GG", "kesaD", { cap: 35 }), [
    assis(), e("Deux adversaires devant, à droite et à gauche.", K("tate", "saisie")),
    e("La lame sort et coupe celui de droite.", K("deux", "tire", { cap: 20 }), K("GG", "nukiKesa", { cap: 35, ...v })),
    finir("GG", { cap: -35 }, "On se tourne aussitôt vers celui de gauche, coupe verticale."),
  ]),
  towaki: moment(K("deux", "soutienEstoc", { cap: -120 }), [
    assis(), e("La lame sort vers l’avant à droite.", K("deux", "saisie"), K("GG", "tire", { cap: 20 })),
    e("Le regard se tourne : estoc vers l’arrière à gauche.", K("deux", "soutien", { cap: -50 }), K("deux", "soutienEstoc", { cap: -120, ...v })),
    finir("GG", { cap: 30 }, "On revient vers l’avant à droite, coupe verticale."),
  ]),
  tanashita: moment(K("rampe", "saisie", { tete: -30 }), [
    assis(), e("Le plafond est très bas : on se penche et on avance, presque couché.", K("deux", "saisie", { tronc: 30, x: -10 }), K("rampe", "saisie", { x: 6, tete: -30 })),
    e("La lame sort vers l’avant, au ras du sol.", K("GG", "tire", { tronc: 22, x: 20 })),
    e("Une fois dégagé, on se redresse et on coupe à la verticale.", ...verticale("GG", { x: 30 }, "coupeBasse")),
  ]),
  ryozume: moment(K("GG", "estoc"), [
    assis(), e("Il n’y a pas de place sur les côtés : la lame sort droit devant.", K("deux", "saisie"), K("GG", "tire")),
    e("On la ramène près du corps.", K("GG", "estocRetenu")),
    e("Estoc, droit devant.", K("GG", "estoc", { x: 10, ...v })),
    finir(),
  ]),
  torabashiri: moment(K("bas", "saisie"), [
    assis({ x: -80 }), e("On se lève et on court à petits pas, le corps bas.", K("bas", "saisie", { x: -70 }), K("bas", "saisie", { x: -10 })),
    e("La lame coupe à l’horizontale en s’agenouillant.", K("GG", "tire", { x: 10, ...v }), K("GG", "nuki", { x: 30, ...v })),
    finir("GG", { x: 30 }),
    e("Un autre adversaire arrive : on rengaine et on repart à reculons, aussi bas.", ...["dos", "bout", "pointe", "saisie"].map((l) => K("GG", l, { x: 30 })), K("bas", "saisie", { x: -20 }), K("bas", "saisie", { x: -60 })),
  ], .9),

  /* Okuden, debout */
  yukizure: moment(K("D", "nukiKesa", { cap: 40 }), [
    e("On marche, encadré par deux personnes.", K("G", "saisie", { x: -40 }), K("D", "saisie")),
    e("On ralentit, elles passent devant. Coupe vers celle de droite.", K("G", "tire", { cap: 20 }), K("D", "nukiKesa", { cap: 40, ...v })),
    finir("D", { cap: -40 }, "On se tourne vers celle de gauche, coupe verticale."),
  ], 1.05),
  tsuredachi: moment(K("D", "soutienEstoc", { cap: -130 }), [
    e("On marche entre deux personnes, en biais.", K("G", "saisie", { x: -40 }), K("D", "saisie")),
    e("Estoc vers celle qui est derrière, à gauche.", K("G", "tire", { cap: 20 }), K("lateral", "soutien", { cap: -50 }), K("D", "soutienEstoc", { cap: -130, ...v })),
    finir("D", { cap: 40 }, "On se retourne vers celle de devant, coupe verticale."),
  ], 1.05),
  somakuri: moment(K("D", "kesaD"), [
    e("Un seul adversaire, qui recule sans cesse.", K("debout", "saisie", { x: -100 })),
    e("La lame sort et coupe en avançant.", K("G", "tire", { x: -80 }), K("G", "jodan", { x: -70 }), K("D", "tempeD", { x: -50, ...v })),
    e("Les coupes s’enchaînent, d’un côté puis de l’autre, à chaque pas.", K("D", "hautD", { x: -20 }), K("D", "kesaG", { x: -20, ...v }), K("D", "chudan", { x: 0 }), K("D", "hautG", { x: 10 }), K("D", "milieu", { x: 10, ...v }), K("D", "kesaD", { x: 10, ...v }), K("D", "yokoG", { x: 40 }), K("D", "yokoD", { x: 40, ...v })),
    e("Dernière coupe, à la verticale.", ...verticale("D", { x: 70 })),
  ], .82),
  sodome: moment(K("D", "nukiKesa"), [
    e("Dans un passage étroit, les adversaires arrivent l’un après l’autre.", K("debout", "saisie", { x: -60 })),
    e("La lame coupe d’une seule main, d’un côté.", K("G", "tire", { x: -40, cap: 20 }), K("D", "nukiKesa", { x: -10, cap: 25, ...v })),
    e("On avance, et on coupe de l’autre.", K("G", "epaule", { x: 15 }), K("D", "nukiKesa", { x: 35, cap: -35, ...v })),
    e("Et ainsi de suite, jusqu’à les arrêter tous.", K("G", "epaule", { x: 45 }), K("D", "nukiKesa", { x: 65, cap: 25, ...v })),
  ], .88),
  shinobu: moment(K("G", "sol", { tronc: 14 }), [
    e("La nuit. L’adversaire est devant, on ne le voit pas bien.", K("debout", "saisie", { z: 30 })),
    e("On sort de la ligne sans bruit, la lame se dégage.", K("G", "saisie", { z: -40, cap: 20 }), K("G", "tire", { z: -40, cap: 20 })),
    e("La pointe touche le sol : le bruit attire l’adversaire là où l’on n’est pas.", K("G", "sol", { z: -40, cap: 20, tronc: 14 })),
    finir("D", { z: -40, cap: 20 }),
  ], 1.05),
  yukichigai: moment(K("D", "saisie", { tronc: 8 }), [
    e("On croise deux personnes en chemin.", K("G", "saisie", { x: -40 })),
    e("La poignée frappe celle de devant, au visage.", K("D", "saisie", { x: 6, tronc: 8, ...v })),
    e("On se retourne en dégainant : coupe vers celle de derrière.", K("lateral", "tire", { cap: -90 }), ...verticale("G", { cap: -180 })),
    e("On revient vers la première, coupe verticale.", K("lateral", "jodan", { cap: -90 }), ...verticale("D")),
  ], 1.0),
  sodesurigaeshi: moment(K("D", "cote", { g: [50, 64, -66] }), [
    e("L’adversaire est caché derrière la foule. La lame sort.", K("debout", "saisie", { x: -50 }), K("G", "tire", { x: -30 })),
    e("Les bras se croisent devant la poitrine, la lame le long du corps.", K("G", "epaule", { x: -20, g: [44, 62, 14] })),
    e("Les coudes s’ouvrent en avançant : on écarte les gens avec les manches.", K("G", "yokoG", { x: -8, g: [50, 62, -24] }), K("D", "cote", { x: 14, g: [50, 64, -66] })),
    finir("D", { x: 44 }),
  ], .95),
  monnyu: moment(K("D", "estoc"), [
    e("On passe sous un portail, un adversaire devant, un autre derrière.", K("G", "saisie", { x: -30 })),
    e("La lame sort et se place à la hanche.", K("G", "tire", { x: -20 }), K("G", "estocRetenu", { x: -10 })),
    e("Estoc vers celui de devant.", K("D", "estoc", { x: 10, ...v })),
    e("Demi-tour, coupe vers celui de derrière.", K("lateral", "jodan", { cap: -90 }), K("G", "milieu", { cap: -180, ...v }), K("G", "coupe", { cap: -180, ...v })),
    e("On revient vers l’avant, coupe verticale.", K("lateral", "jodan", { cap: -90 }), K("D", "milieu", v), K("D", "coupe", v)),
  ], 1.0),
  kabezoe: moment(K("pointes", "jodan"), [
    e("Les murs sont tout proches : pieds joints.", K("debout", "saisie")),
    e("On monte sur la pointe des pieds, la lame sort droit vers le haut.", K("pointes", "tire", { biki: false }), K("pointes", "nukiHaut", v)),
    e("La coupe descend tout près du corps, sans jamais s’écarter.", K("pointes", "jodan"), K("pointes", "milieu", v), K("pointes", "gedan", v)),
    e("Les talons se reposent.", K("debout", "gedan")),
  ]),
  ukenagashi: moment(K("G", "uke"), [
    e("Debout. L’adversaire attaque de face.", K("debout", "saisie")),
    e("Le pied gauche avance en biais, la lame monte et laisse glisser l’attaque.", K("debout", "tire"), K("G", "uke", { z: 26, cap: -20, ...v })),
    e("Le corps se tourne vers lui, le sabre passe au-dessus de la tête.", K("G", "jodan", { z: 30, cap: -30 })),
    e("Les pieds se rejoignent, coupe en diagonale.", K("debout", "milieu", { x: 20, z: 30, cap: -30, ...v }), K("debout", "kesaG", { x: 20, z: 30, cap: -30, ...v })),
  ]),
  itomagoi: moment(K("seiza", "saisie", { tronc: 40 }), [
    e("En seiza, on commence à saluer.", K("seiza", "fourreau"), K("seiza", "fourreau", { tronc: 36 })),
    e("Pendant le salut, les mains viennent au sabre.", K("seiza", "saisie", { tronc: 30 })),
    e("Les hanches se lèvent, la lame sort vers le haut.", K("deux", "tire", v), K("deux", "nukiHaut", v)),
    e("Coupe verticale. Les trois formes diffèrent par la profondeur du salut.", ...verticale("deux", {}, "coupeBasse")),
  ]),
};
