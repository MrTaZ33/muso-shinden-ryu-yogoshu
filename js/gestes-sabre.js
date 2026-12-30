// Gestes au sabre : phases du kata, coupes, gardes, déplacements, techniques à deux, temps.
// Étapes non relues par le professeur : les fiches restent « À vérifier ».
import { cible, melanger, squelette } from "./figure.js";
import { debout, K } from "./poses.js";

export const e = (texte, ...poses) => ({ texte, poses });
/** Coupe en dégainant : si le bras finit tendu, il l'est déjà quand la lame passe devant soi, sans se replier en chemin. */
function tendre(m, b, garde, axe) {
  const bras = (p, main) => { const { epaule } = squelette({ ...p, cap: 0, x: 0, z: 0 }).d; return main.map((q, i) => q - epaule[i]); };
  if (Math.hypot(...bras(b, cible(b, "d"))) < 105) return;
  const v = bras(m, garde.map((q, i) => q - axe[i] * 12)), k = Math.sqrt(Math.max(1, 106 ** 2 - v[1] ** 2)) / Math.hypot(v[0], v[2]);
  garde[0] += v[0] * (k - 1); garde[2] += v[2] * (k - 1);
}
/** Si la lame doit presque se retourner, elle passe par le côté au lieu de basculer d'un coup : à plat vers la gauche en sortant du fourreau, sinon par le haut. */
function lisser(etapes) {
  let avant = null;
  const passage = (a, b) => {
    if (!a.lame || !b.lame) return [b];
    const cos = a.lame.axe.reduce((s, v, i) => s + v * b.lame.axe[i], 0);
    if (cos > -.6 || b.lame.dedans) return [b];
    const m = melanger(a, b, .5), haut = a.prise.g[0] && b.prise.g[0] && a.prise.g[1] === b.prise.g[1];
    const axe = a.lame.dedans ? [.3, -.05, -.95] : haut ? (a.lame.axe[1] < -.4 ? [.98, .1, -.17] : [.1, .995, 0]) : [.35, .75, -.56], g = [m.lame.garde[0] + 6, m.lame.garde[1] + (haut ? 24 : 8), m.lame.garde[2]];
    if (a.lame.dedans) tendre(m, b, g, axe);
    const sur = (d) => g.map((v, i) => v - axe[i] * d);
    const mains = { ...m.mains, d: sur(12), ...(haut ? { g: sur(42) } : {}) };
    return [{ ...m, ...(m.autre ? { autre: { ...m.autre, mains: { g: cible(m.autre, "g"), d: cible(m.autre, "d") } } } : {}), vite: b.vite, prise: { d: [1, 12], g: haut ? [1, 42] : [0, 42] }, lame: { ...m.lame, garde: g, axe, dedans: false }, mains }, b];
  };
  return etapes.map((x) => ({ ...x, poses: x.poses.flatMap((p) => { const l = avant ? passage(avant, p) : [p]; avant = p; return l; }) }));
}
export const geste = (nom, cle, etapes, zoom) => ({ cle, zoom, versions: [{ nom, etapes: lisser(etapes) }] });
const v = { vite: true };

/* Coupe verticale : d'au-dessus de la tête jusqu'à l'arrêt */
export const verticale = (j, o = {}, fin = "coupe") => [K(j, "jodan", o), K(j, "milieu", { ...o, ...v }), K(j, fin, { ...o, ...v })];
export const degainer = [
  e("En seiza, le sabre à la ceinture.", K("seiza", "fourreau")),
  e("Les deux mains viennent au sabre, le pouce gauche pousse la garde.", K("seiza", "saisie")),
];
export const horizontale = [
  e("Les hanches montent, les orteils se replient, la lame commence à sortir.", K("leve", "saisie"), K("deux", "tire")),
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
const garde = (l, texte, j = "D", o = {}) => geste("Prendre la garde", K(j, l, o), [e("En garde moyenne.", K("D", "chudan")), e(texte, K(j, l, o))]);

/* --- À deux : A à gauche, B en face --- */
const A = -145, B = 145;
const deux = (a, b) => ({ ...a, autre: b });
const a = (j, l, o = {}) => K(j, l, { x: A, ...o }), b = (j, l, o = {}) => K(j, l, { x: B, cap: 180, ...o });
const face = e("Les deux sont en garde, à un pas l’un de l’autre.", deux(a("D", "chudan"), b("D", "chudan")));
const duo = (cle, etapes) => geste("À deux", cle, [face, ...etapes], .76);
const attaque = (o = {}) => b("D", "coupe", { x: B - 49, ...o });
/** Après une attaque manquée : la lame est basse, à côté de la cible. */
const manque = (o = {}) => b("D", "kesaD", { x: B - 49, ...o });

const reception = deux(a("G", "uke", { z: 34, cap: -18, ...v }), b("D", "milieu", { x: B - 80, ...v }));
const leve = deux(a("D", "pare", { x: A + 23, ...v }), b("D", "milieu", { x: B - 78, ...v }));
const tenu = deux(a("D", "bloc", { x: A - 6, ...v }), b("D", "milieu", { x: B - 88, ...v }));
const recul = deux(a("D", "chudan", { x: A - 40, ...v }), attaque(v));
const chasse = deux(a("D", "coupe", { x: A + 29, ...v }), b("D", "kesaG", { x: B - 29, ...v }));
const enroule = deux(a("D", "gedan", { x: A + 29, ...v }), b("D", "kesaD", { x: B - 21, ...v }));
const plonge = deux(a("FD", "estoc", { x: A + 61, tronc: 8, ...v }), b("D", "jodan"));
const esquive = deux(a("D", "chudan", { x: A + 39, z: 62, cap: -34 }), attaque(v));
const ensemble = deux(a("D", "coupe", { x: A + 35, ...v }), b("D", "coupe", { x: B - 35, ...v }));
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
    e("La lame glisse vers l’avant jusqu’à la pointe.", K("G", "rentre")),
    e("La pointe entre, la lame rentre lentement. Le genou droit descend au sol.", K("GD", "saisie")),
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
    e("La main droite dégaine vers le haut.", K("G", "tire"), K("G", "nukiHaut")),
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
    e("La lame tourne à plat, de gauche à droite, comme une roue couchée.", K("D", "estoc", v), K("D", "yokoD", v)),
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
  wakinokamae: garde("waki", "Le pied droit recule. Le sabre passe à la hanche droite, pointe en arrière : l’adversaire ne voit plus sa longueur.", "G"),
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
  chokusenirimi: duo(deux(a("FD", "estoc", { x: A + 61 }), b("D", "jodan")), [montee, e("On avance droit devant, sans quitter la ligne d’attaque, avant que la coupe parte.", deux(a("FD", "estoc", { x: A + 61, ...v }), b("D", "jodan")))]),
  sankakuirimi: duo(deux(a("D", "kesaG", { x: A + 65, z: 58, cap: -30 }), attaque()), [montee, e("On avance en biais, hors de la ligne, les pieds en triangle.", deux(a("D", "hautD", { x: A + 65, z: 58, cap: -30, ...v }), attaque(v))), e("La réponse part de ce nouvel angle.", deux(a("D", "kesaG", { x: A + 65, z: 58, cap: -30, ...v }), attaque()))]),

  /* Techniques */
  "uke-nagashi": duo(reception, [montee,
    e("Le sabre monte, pointe vers le bas : l’attaque glisse le long de la lame.", reception),
    e("L’adversaire est emporté par son élan. Le sabre tourne au-dessus de la tête.", deux(a("G", "jodan", { z: 40, cap: -24 }), manque({ z: -6, x: B - 60 }))),
    e("La réplique part aussitôt.", deux(a("D", "kesaG", { x: A + 41, z: 40, cap: -24, ...v }), manque({ z: -6, x: B - 60 })))]),
  kiriage: duo(leve, [montee,
    e("On lève son propre sabre dans l’attaque : elle est soulevée et déviée.", leve),
    e("Le sabre est déjà en haut, il ne reste qu’à couper.", deux(a("D", "jodan", { x: A + 23 }), b("D", "milieu", { x: B - 21 })), deux(a("D", "coupe", { x: A + 37, ...v }), b("D", "milieu", { x: B })))]),
  tomariwaza: duo(tenu, [montee,
    e("La lame en travers reçoit l’attaque.", tenu),
    e("Les bras et les jambes cèdent un peu pour absorber le choc.", deux(a("G", "bloc", { x: A - 26, tronc: 4 }), b("D", "milieu", { x: B - 104 }))),
    e("L’attaque est arrêtée et contrôlée.", deux(a("G", "chudan", { x: A - 26 }), b("D", "gedan", { x: B - 50 })))]),
  etsu: duo(recul, [montee,
    e("Un bref recul, dans l’axe : la coupe passe devant sans toucher.", recul),
    e("On revient aussitôt, avant que l’adversaire se reprenne.", deux(a("D", "jodan", { x: A - 30 }), manque()), deux(a("D", "coupe", { x: A + 46, ...v }), manque()))]),
  "kiri-otoshi": duo(chasse, [
    e("Les deux sabres se lèvent ensemble.", deux(a("D", "jodan"), b("D", "jodan"))),
    e("Les deux coupes partent. La nôtre descend sur l’autre et la chasse de l’axe.", deux(a("D", "milieu", { x: A + 23, ...v }), b("D", "milieu", { x: B - 23, ...v })), chasse),
    e("Notre pointe garde le centre.", deux(a("D", "chudan", { x: A + 29 }), b("D", "kesaG", { x: B - 29 })))]),
  kirikaeshi: duo(deux(a("G", "uke", { x: A, z: 10 }), b("D", "milieu", { x: B - 84 })), [montee,
    e("L’attaque est reçue sur la lame.", deux(a("D", "uke", { z: 10, ...v }), b("D", "milieu", { x: B - 84, ...v }))),
    e("Sa force fait tourner notre sabre…", deux(a("D", "hautD", { x: A + 25, z: 14 }), b("D", "kesaD", { x: B - 35 }))),
    e("… qui revient couper celui qui l’a donnée.", deux(a("D", "tempeD", { x: A + 43, z: 14, ...v }), b("D", "kesaD", { x: B - 35 })))]),
  makiotoshi: duo(enroule, [
    e("L’adversaire avance, pointe en avant.", deux(a("D", "chudan"), b("LD", "estoc", { x: B + 6 }))),
    e("Notre lame s’enroule autour de la sienne.", deux(a("D", "pare", { x: A + 19 }), b("D", "estoc", { x: B })), deux(a("D", "tour", { x: A + 23 }), b("D", "chudan", { x: B }))),
    e("Elle l’entraîne vers le bas et la fait tomber.", enroule)]),
  sutemi: duo(plonge, [montee,
    e("Au lieu de se protéger, on se jette en avant de tout son corps.", plonge),
    e("L’action ne garde rien en réserve : c’est elle, ou l’autre.", deux(a("FD", "estoc", { x: A + 69, tronc: 12 }), b("D", "jodan")))]),

  /* Temps */
  sennosen: duo(deux(a("FD", "estoc", { x: A + 55 }), b("D", "hautD")), [
    e("L’adversaire décide d’attaquer, son sabre commence à monter.", deux(a("D", "chudan"), b("D", "milieu"))),
    e("On agit tout de suite : la pointe arrive avant que sa coupe parte.", deux(a("FD", "estoc", { x: A + 55, ...v }), b("D", "hautD")))]),
  sen: duo(ensemble, [
    e("Les deux sabres se lèvent au même moment.", deux(a("D", "jodan"), b("D", "jodan"))),
    e("Les deux actions partent et arrivent ensemble.", deux(a("D", "milieu", { x: A + 23, ...v }), b("D", "milieu", { x: B - 23, ...v })), ensemble)]),
  gonosen: duo(deux(a("D", "coupe", { x: A + 46 }), manque()), [montee,
    e("Il coupe. On laisse passer l’attaque.", recul),
    e("Elle est finie : c’est maintenant que l’on coupe.", deux(a("D", "jodan", { x: A - 30 }), manque()), deux(a("D", "coupe", { x: A + 46, ...v }), manque()))]),
};
