// Moment caractéristique de chaque kata de Muso Shinden Ryu (pas le kata entier).
// Rédigé sans relecture : à vérifier par le professeur.
import { K } from "./poses.js";
import { e, geste, horizontale, verticale } from "./gestes-sabre.js";

const v = { vite: true };
const moment = (cle, etapes, zoom) => geste("Moment clé", cle, etapes, zoom);
const assis = (o) => e("En tate hiza, le sabre à la ceinture.", K("tate", "fourreau", o));
const mains = "Les deux mains viennent au sabre.";
const finir = (j = "GG", o = {}, texte = "Le sabre passe au-dessus de la tête et coupe à la verticale.") => e(texte, K(j, "epaule", o), ...verticale(j, o, j[0] === "G" && j.length > 1 ? "coupeBasse" : "coupe"));
/** Assis dans une autre direction, on se tourne vers l'adversaire en dégainant. */
const tourne = (depart, jambes, assise, texte) => moment(K(jambes, "nuki"), [
  e(assise, K("seiza", "fourreau", { cap: depart })),
  e(mains, K("seiza", "saisie", { cap: depart })),
  e(texte, K("deux", "tire", { cap: depart / 2 })),
  e(`Le pied ${jambes === "GG" ? "droit" : "gauche"} avance et la lame coupe à l’horizontale.`, K(jambes, "nuki", v)),
  finir(jambes),
], 1.05);

const inyo = (retour) => [
  e("En seiza, le sabre à la ceinture.", K("seiza", "saisie", { x: -30 })),
  e("On se lève en avançant, la lame coupe à l’horizontale.", K("deux", "tire", { x: -30 }), K("D", "nuki", { ...v })),
  e("Le pied gauche avance, coupe verticale.", K("G", "epaule", { x: 40 }), ...verticale("G", { x: 40 })),
  retour,
];
const riposte = (o) => K("G", "nukiBas", o);

export const KATAS = {
  /* Shoden */
  shohatto: moment(K("GG", "nuki"), [e("En seiza, face à l’adversaire.", K("seiza", "fourreau")), e(mains, K("seiza", "saisie")), ...horizontale, finir()]),
  sato: tourne(-90, "GD", "En seiza, l’adversaire est sur la droite.", "On se tourne vers la droite, la lame commence à sortir."),
  uto: tourne(90, "GG", "En seiza, l’adversaire est sur la gauche.", "On se tourne vers la gauche, la lame commence à sortir."),
  atarito: tourne(180, "GD", "En seiza, l’adversaire est derrière.", "On fait demi-tour par la gauche, la lame commence à sortir."),
  "inyo-shintai": moment(K("G", "coupe"), inyo(e("L’adversaire attaque encore : on recule, et la lame ressort pour protéger la jambe.", K("G", "saisie", { x: 20 }), K("D", "tire", { x: 0 }), K("G", "nukiBas", { x: -30, tronc: 8, ...v }))), .95),
  gyakuteinyoshintai: moment(riposte(), inyo(e("Un autre adversaire arrive dans le dos : on se retourne et on dégaine de nouveau.", K("G", "saisie", { x: 40 }), K("lateral", "tire", { x: 40, cap: 90 }), K("D", "nuki", { x: 20, cap: 180, ...v }))), .95),
  ryuto: moment(K("G", "uke"), [
    e("En seiza, l’attaque vient de la gauche.", K("seiza", "saisie", { cap: 90 })),
    e("On se lève en dégainant vers le haut : l’attaque glisse sur la lame.", K("deux", "tire", { cap: 60 }), K("G", "uke", { cap: 20 })),
    e("Le corps se tourne vers l’adversaire, le sabre passe au-dessus de la tête.", K("G", "jodan")),
    e("Coupe en diagonale.", K("D", "milieu", v), K("D", "kesaG", v)),
  ]),
  junto: moment(K("D", "hautD"), [
    e("On se lève lentement, sans bruit.", K("seiza", "saisie"), K("deux", "saisie")),
    e("La lame sort doucement et se place près de l’épaule droite.", K("GG", "tire"), K("G", "hautD")),
    e("On attend, immobile.", K("G", "hautD")),
    e("Une seule coupe, en diagonale, retenue à la fin.", K("D", "milieu", v), K("D", "kesaG", v)),
  ]),
  gyakuto: moment(K("G", "nukiHaut"), [
    e("En seiza, l’adversaire attaque de face.", K("seiza", "saisie")),
    e("On se lève en dégainant vers le haut, et on recule pour laisser passer sa coupe.", K("deux", "tire"), K("G", "nukiHaut", { x: -30 })),
    e("Première coupe, vers la tête.", K("D", "jodan"), K("D", "tempeD", v)),
    e("On avance encore : deuxième coupe, jusqu’en bas.", K("D", "jodan", { x: 30 }), K("D", "milieu", { x: 30, ...v }), K("D", "coupe", { x: 30, ...v })),
  ], 1.0),
  seichuto: moment(K("D", "nukiHaut"), [
    e("En seiza, le buste légèrement penché.", K("seiza", "saisie", { tronc: 10 })),
    e("L’adversaire va couper : la lame sort en montant.", K("deux", "tire")),
    e("Elle coupe en diagonale vers le haut, à hauteur des avant-bras.", K("D", "nukiHaut", v)),
    e("Un pas, coupe verticale.", ...verticale("G", { x: 50 })),
  ], 1.0),
  koranto: moment(K("D", "nuki"), [
    e("Debout, on suit un adversaire qui s’éloigne.", K("debout", "saisie", { x: -90 })),
    e("Les pas s’accélèrent, le buste bas.", K("D", "saisie", { x: -60, tronc: 8 }), K("G", "saisie", { x: -10, tronc: 10 })),
    e("La lame coupe à l’horizontale en pleine course.", K("G", "tire", { x: 0, tronc: 6 }), K("D", "nuki", { x: 50, ...v })),
    e("Un pas de plus, coupe verticale.", ...verticale("D", { x: 80 })),
  ], .85),
  batto: moment(K("deux", "jodan"), [
    e("En seiza, face à l’adversaire, tout près.", K("seiza", "fourreau")),
    e(mains, K("seiza", "saisie")),
    e("Les hanches se lèvent, la lame sort vers le haut.", K("deux", "tire"), K("deux", "nukiHaut")),
    e("Sans avancer, coupe verticale, les deux genoux au sol.", ...verticale("deux", {}, "coupeBasse")),
  ]),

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
    e("On se lève en faisant demi-tour par la gauche, comme une vague qui revient.", K("deux", "tire", { cap: 90 })),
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
    e("Sans s’arrêter, elle se retourne et revient plus bas, de droite à gauche.", K("GG", "nukiBas"), K("GG", "kesaG", { x: 14, ...v })),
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
    e("La lame sort vers l’avant, au ras du sol.", K("GG", "tire", { tronc: 34, x: 20 })),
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
    e("Un autre adversaire arrive : on rengaine et on repart à reculons, aussi bas.", K("GG", "saisie", { x: 30 }), K("bas", "saisie", { x: -20 }), K("bas", "saisie", { x: -60 })),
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
    e("La lame sort et coupe en avançant.", K("G", "tire", { x: -80 }), K("D", "tempeD", { x: -50, ...v })),
    e("Les coupes s’enchaînent, d’un côté puis de l’autre, à chaque pas.", K("D", "hautD", { x: -20 }), K("D", "kesaG", { x: -20, ...v }), K("D", "hautG", { x: 10 }), K("D", "kesaD", { x: 10, ...v }), K("D", "yokoG", { x: 40 }), K("D", "yokoD", { x: 40, ...v })),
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
  sodesurigaeshi: moment(K("D", "epaule", { d: [70, 70, 50], g: [70, 70, -50] }), [
    e("L’adversaire est caché derrière la foule. La lame sort.", K("debout", "saisie", { x: -50 }), K("G", "tire", { x: -30 })),
    e("Les bras se croisent devant la poitrine, la lame le long du corps.", K("G", "epaule", { x: -20, g: [44, 62, 14] })),
    e("Les coudes s’ouvrent en avançant : on écarte les gens avec les manches.", K("D", "cote", { x: 14, g: [50, 64, -66] })),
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
    e("On monte sur la pointe des pieds, la lame sort droit vers le haut.", K("pointes", "tire", { biki: false }), K("pointes", "nukiHaut")),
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
