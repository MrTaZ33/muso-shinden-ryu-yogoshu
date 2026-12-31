# DESIGN.md

Règles visuelles du site. À lire avant toute modification de l'interface. Si une demande de l'utilisateur contredit ce fichier, suivre la demande, puis mettre ce fichier à jour.

## Idée

Un album d'estampes que l'on ouvre. Les dessins occupent la place, l'interface se tait. Le geste qui signe le site est la coupe en diagonale du logo : un soleil tranché.

La hardiesse est dépensée à deux endroits seulement :

1. **Le soleil tranché** de l'accueil.
2. **Le paravent** des 14 rubriques : panneaux inclinés un sur deux, qui se redressent au survol ou au focus. Rangs de quatre puis de trois panneaux, deux par rang sur mobile.

Tout le reste est plat, droit et calme. Ne pas ajouter un troisième effet.

## Couleurs

Chaque rôle est une variable CSS, redéfinie dans `prefers-color-scheme: dark` : le thème suit l'appareil, sans bouton. Aucun code couleur dans une règle de composant.

| Rôle | Clair | Sombre | Usage |
|---|---|---|---|
| `--fond` | `#E8EAE0` | `#101E33` | page |
| `--releve` | `#F7F7F0` | `#1B304E` | étape en cours, note |
| `--encre` | `#14263F` | `#E8EAE0` | texte |
| `--encre-2` | `#3A5169` | `#A9BFC9` | texte secondaire |
| `--kanji` | `#1F3A5F` | `#CBD6D3` | grands kanji |
| `--accent` | `#B72B14` | `#F08A73` | lettres de l'index, focus |
| `--action` | `#1F3A5F` | `#E8EAE0` | bouton principal |
| `--filet` | `#B4C0BE` | `#34496A` | séparation de lignes |

Fixes dans les deux thèmes : nuit `#14263F`, indigo `#1F3A5F`, vermillon `#C22F17`, papier `#E8EAE0`, paille `#D8B566`, eau `#8FB0B8`.

- Le **vermillon** marque trois choses : le cartouche, l'élément actif, le soleil. Jamais un bouton ordinaire ni un titre.
- La **paille** sert uniquement au compteur d'étapes, sur fond nuit.
- Les dessins et la scène 3D gardent leurs couleurs en thème sombre.
- Contraste minimal : 4,5 pour le texte, 3 pour le focus. Sur fond nuit, le contour de focus est blanc : le vermillon n’y atteint que 2,4.

## Typographie

- **Shippori Mincho 700** : titres, noms de mots, tous les kanji.
- **Zen Kaku Gothic New 400 et 700** : le reste. Pas d'autre graisse, pas d'autre police.
- Corps à 1,0625 rem, interligne 1,6. Texte secondaire à 0,9375 rem, jamais plus petit.
- Une définition ne dépasse pas 34 rem de large.
- Le nom d'un mot ne se coupe jamais : sa taille s'ajuste au mot le plus long (`--l`).
- Titres en casse de phrase. Pas de mot isolé en couleur ou en italique, pas de capitales espacées.

## Japonais

- Les kanji d'une fiche sont grands et verticaux, chacun à côté de son sens. Leur taille baisse avec leur nombre (`--n`).
- Dans une série, le kanji est dans le cartouche : en haut à droite sur un dessin, à gauche sur un geste, pour ne pas cacher la lame.
- Un kanji n'est jamais seul pour dire quelque chose d'utile : le français est à côté. Décoratif, il porte `aria-hidden`.
- Tout texte japonais porte `lang="ja"`.
- Pas de motif cliché ajouté : fleurs de cerisier, faux pinceau, dragon, torii.

## Mise en page

- Mobile d'abord. Points de rupture : 40 rem (plus de colonnes), 60 rem (navigation en haut, fiche en deux parties), 75 rem (grands kanji à droite du texte).
- Marge latérale unique : `--marge`.
- Navigation à deux entrées, Rubriques et De A à Z : en bas sur mobile, en haut sur grand écran.
- Zone tactile d'au moins 2,75 rem.
- Aucun défilement horizontal de la page à 320 px. Seul le bandeau des rubriques défile de côté.
- Angles droits partout. Pas d'ombre portée, pas de carte arrondie, pas de cadre autour d'un groupe.

## Écrans

- **Accueil** : scène, recherche, paravent des rubriques. Sous chaque panneau, une phrase dit ce qu'on y trouve (70 caractères au plus). Pas de compteur de mots : une rubrique contient aussi des gestes et des katas. La même phrase ouvre la page de la rubrique.
- **Rubrique** : grand kanji, puis la série d'estampes au format 5/6. Les katas suivent l'ordre de l'école et portent leur numéro : c'est la seule numérotation du site.
- **Fiche** : image à gauche et fixe, texte et kanji à droite. Sur mobile, l'image d'abord. Les mots du glossaire cités dans la définition sont des liens. En bas, le mot précédent et le suivant de la rubrique.
- **De A à Z** : liste dense, sans image. C'est aussi l'écran des résultats de recherche.

## Recherche

Un seul composant, `.recherche`, sur l'accueil et dans « De A à Z ». Pas de boîte : le texte est posé sur un trait effilé en forme de lame, avec la loupe au bout. Le trait prend la couleur du texte et s'épaissit au focus. L'étiquette reste visible, l'exemple dans le champ ne la remplace pas. Les résultats sur le nom ou le sens passent avant ceux de la définition.

## Lecteur de geste

Toujours visibles : étape précédente, lecture, étape suivante, ralenti. Le reste (profil, face, dos, dessus, zoom, dessin à plat) est dans le panneau « Vue ». Le bloc garde une hauteur fixe.

## Mouvement

- Une seule animation au chargement : le soleil se fend, 0,7 s, une fois.
- Ailleurs, le mouvement répond à un geste de l'utilisateur, en 0,25 s au plus. Les dessins animés et le lecteur sont du contenu.
- Pas d'apparition au défilement. `prefers-reduced-motion` coupe tout.

## Textes

Tutoiement, phrases courtes, verbes simples. Une idée par phrase.

- Un bouton dit ce qu'il fait : « Voir le mot », « Écouter ».
- Pas de sous-titre qui répète le titre, pas de slogan, pas de tiret long, pas de flèche dans un lien.
- Une erreur dit quoi faire ensuite.
- Une définition commence par ce que c'est, puis donne l'usage. L'image de mémoire vient en dernier.
- Retravailler une définition ne change ni le sens technique, ni un kanji, ni la source, et ne la marque pas comme vérifiée.

| Avant | Après |
|---|---|
| Un kata du deuxième niveau de Muso Shinden Ryu. Retiens l’image : la vague se brise contre le rocher. | Sixième kata du deuxième niveau. Son nom évoque la vague qui se brise contre le rocher. |
| La gauche. C’est le côté du sabre dans la ceinture, et la main du bas sur la poignée. | C’est le côté où l’on porte le sabre dans la ceinture. C’est aussi la main du bas sur la poignée. |

## Code

- CSS natif, un seul fichier, variables pour les rôles. Pas de construction, pas de dépendance nouvelle.
- Réutiliser `.estampes`, `.cartouche`, `.bouton` avant d'écrire une classe.

## Avant de livrer

1. Regarder à 320, 375, 768 et 1440 px, en clair et en sombre.
2. Parcourir au clavier.
3. Passer `unslop-ui` sur l'écran, `humanizer` et `unslop` sur les textes.
4. `npm test`.
