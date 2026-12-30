# Un mot, un geste

Site installable (PWA) qui fait découvrir le vocabulaire du iaidô, un mot illustré par jour. Public : un pratiquant et son dojo, francophones. Interface, commentaires et commits en français.

## Décisions prises avec l'utilisateur (ne pas les rouvrir sans lui)

- Un mot principal par jour et 2 ou 3 voisins. **Pas de quiz, pas de cartes mémoire, pas de score, pas de série de jours.**
- Le seul rappel est le « clin d'œil » : l'image d'un ancien mot sans son nom, à révéler. `dessin` ne doit donc jamais contenir le nom du mot.
- Parcours personnel : il attend en cas d'absence, un seul mot par jour d'ouverture, aucun rattrapage.
- Tout le glossaire est consultable dès le premier jour.
- École : Muso Shinden Ryu uniquement (pas de Seitei).
- Définitions **reformulées** à partir du glossaire de la FEI, toujours cité comme source. Ne pas copier ses phrases.
- Chaque fiche porte « À vérifier » tant que le professeur ne l'a pas relue (`verifie: true` seulement sur demande de l'utilisateur).
- Sans compte, sans serveur, sans notification, sans mesure d'audience. La progression reste dans `localStorage`.
- Audio : voix japonaise de l'appareil, à partir des kana.
- Style estampe épurée : indigo et vermillon sur papier. Notions abstraites : scène ou métaphore.
- Hébergement : GitHub Pages, branche `main` (tout push met le site public à jour). Publié avant la relecture par le professeur, à la demande de l'utilisateur.

## Organisation

- `js/mots.js` : contenu, dans l'ordre du parcours (bases d'abord, notions abstraites à la fin). Tout le glossaire de la FEI y est, en mot principal ou en voisin. La progression est un simple index : insérer ou déplacer une fiche décale les parcours en cours
- `js/dessins.js` : une fonction SVG par mot, repère 400 × 480, coin haut droit libre pour le cartouche
- `js/parcours.js` : logique pure, testée
- `js/app.js` : affichage, navigation par `#/`, audio
- `sw.js` : hors ligne ; ajouter tout nouveau fichier à `FICHIERS`

Aucune dépendance ni étape de construction : rester ainsi. Chemins relatifs obligatoires (GitHub Pages sert le site dans un sous-dossier).

## Ajouter un mot

1. Fiche dans `js/mots.js` (`morceaux` mis bout à bout doit redonner `kanji`).
2. Dessin du même `id` dans `js/dessins.js`. L'état dessiné est l'état final ; les classes `a-*` de `style.css` ne définissent que le départ.
3. `node outils/polices.mjs` pour inclure les nouveaux kanji dans la police.
4. `npm test`, puis vérifier à l'œil sur mobile et grand écran.

## Commandes

- `npm run dev` : http://localhost:4173
- `npm test`
- `npx skills install` : réinstalle les skills listés dans `skills-lock.json` (`frontend-design`, `accessibility-engineering`), non versionnés
