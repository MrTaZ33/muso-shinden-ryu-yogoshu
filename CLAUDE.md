# Muso Shinden Ryu no Yôgoshû

Glossaire illustré du iaidô, site installable (PWA). Public : un pratiquant et son dojo, francophones. Interface, commentaires et commits en français.

## Décisions prises avec l'utilisateur (ne pas les rouvrir sans lui)

- L'accueil est le glossaire, par rubrique ou de A à Z, avec recherche. **Plus de mot du jour ni de progression** (abandonnés à sa demande). Pas de quiz noté, pas de score, pas de série de jours.
- « Tu t'en souviens ? » (une image au hasard sans son nom) est retiré à sa demande : ne pas le remettre. `dessin` ne nomme toujours pas le mot, son titre le donne déjà.
- Refonte « estampe » validée sur maquette le 2026-12-31 : accueil en paravent (rangs de 4 puis 3), thème clair ou sombre selon l'appareil, vues 3D dans le panneau « Vue ». **Lire `DESIGN.md` avant de toucher à l'interface ou aux textes.**
- Katas dans l'ordre de l'école et numérotés (`SERIES`), mots cités cliquables, précédent et suivant en bas de fiche, recherche aussi dans les définitions.
- But : une fiche complète pour chacun des 194 mots (prononciation, kanji décomposés, définition, dessin). Un dessin par mot qui n'est pas un geste.
- Mots de geste : personnage articulé (`js/figure.js`) qui exécute l'action exacte, lecture, ralenti, étape par étape. Affiché en vraie 3D (choix validé sur Seiza le 2026-12-30), qu'on tourne et agrandit ; le dessin à plat reste en comparaison et en secours. Le bloc sous l'animation garde une hauteur fixe. L'image de mémoire passe plus bas dans la fiche.
- Katas : image du nom, plus une animation. **Shoden : les douze katas en entier**, du départ au rengainé (demande du 2026-12-30), d'après l'Iai tokuhon de 1934 (https://rickardvh.github.io/budo-notes/iaido/msr/shoden.html). Chuden et Okuden : le geste clé seulement.
- Sabre : le tranchant mène toujours la coupe, qui part du bras entier et non du poignet ; bras droit presque tendu, chiburi compris ; jamais de poignet cassé (`accorder` et `rouler` s'en chargent) ; la lame ne traverse ni la tête, ni le corps, ni la saya : dégainé et nôtô passent par les positions de `FOURREAU` (`js/poses.js`), que `guider` (`js/figure.js`) garde dans l'axe (`tests/sabre.test.js`).
- Corps (`tests/corps.test.js`) : aucun bras ne passe dans le buste (`contourner`, `accorder`) ; debout, un seul pied se déplace à la fois (`marcher`) ; à deux, la lame s'arrête au contact du partenaire ; buste penché, la saya s'écarte de la cuisse (`degager`).
- Les 194 fiches sont complètes. Seules les étapes de « Saluts et ordres » ont été validées par l'utilisateur ; les autres gestes ont été animés sans validation préalable, à sa demande (« full auto »). Corriger sur ses retours.
- École : Muso Shinden Ryu uniquement (pas de Seitei).
- Définitions **reformulées** à partir du glossaire de la FEI, toujours cité comme source. Ne pas copier ses phrases.
- Chaque fiche porte « À vérifier » tant que le professeur ne l'a pas relue (`verifie: true` seulement sur demande de l'utilisateur).
- Sans compte, sans serveur, sans notification, sans mesure d'audience, sans rien enregistrer.
- Audio : voix japonaise de l'appareil, à partir des kana.
- Style estampe épurée : indigo et vermillon sur papier (`DESIGN.md`). Notions abstraites : scène ou métaphore.
- Hébergement : GitHub Pages, branche `main` (tout push met le site public à jour). Publié avant la relecture par le professeur, à la demande de l'utilisateur.

## Organisation

- `DESIGN.md` : règles visuelles et ton des textes
- `js/mots.js` : contenu, rubriques de l'accueil (`RUBRIQUES`) et ordre des katas (`SERIES`). Tout le glossaire de la FEI y est, en mot principal ou en voisin
- `js/dessins.js` : une fonction SVG par mot, repère 400 × 480, coin haut droit libre pour le cartouche
- `js/glossaire.js` : logique pure, testée
- `js/figure.js` : corps en 3D projeté à plat ; `js/poses.js` : poses (`K(jambes, lame, options)` assemble une pose au sabre) ; `js/gestes.js`, `gestes-sabre.js`, `gestes-katas.js` : étapes ; `js/lecteur.js` : commandes
- `js/volume.js` : le même squelette habillé en 3D (corps, tenue, sabre, cadrage) ; `js/lib/three.js` : parties utiles de Three.js, fabriquées par `outils/three.mjs` (à relancer pour ajouter une classe). `paumes` dans une pose impose l'orientation des mains, `inverse` met la main droite en prise inversée
- `js/app.js` : affichage, navigation par `#/`, audio
- `sw.js` : hors ligne ; ajouter tout nouveau fichier à `FICHIERS`

Une seule dépendance, Three.js, copiée dans le site ; aucune étape de construction : rester ainsi. Chemins relatifs obligatoires (GitHub Pages sert le site dans un sous-dossier).

## Ajouter un mot

1. Fiche dans `js/mots.js` (`morceaux` mis bout à bout doit redonner `kanji`).
2. Dessin du même `id` dans `js/dessins.js`. L'état dessiné est l'état final ; les classes `a-*` de `style.css` ne définissent que le départ.
3. `node outils/polices.mjs` pour inclure les nouveaux kanji dans la police.
4. `npm test`, puis vérifier à l'œil sur mobile et grand écran.

Compléter un voisin : ajouter `kana`, `dire`, `morceaux`, `definition` et `dessin` à son entrée dans `js/mots.js`, puis un dessin (`js/dessins.js`) ou un geste (`js/gestes.js`) dont la clé est sa `page` (nom sans accent ni espace). Les tests refusent une main ou un pied hors de portée, ou un membre sous le sol.

## Commandes

- `npm run dev` : http://localhost:4173
- `npm test`
- `npx skills install` : réinstalle les skills listés dans `skills-lock.json` (`frontend-design`, `accessibility-engineering`, `better-typography`, `humanizer`, `ui-ux-pro-max`, `unslop`, `unslop-ui`), non versionnés
