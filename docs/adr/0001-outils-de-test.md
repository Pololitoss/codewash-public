# 0001 - Outils de test

Statut : accepté
Date : 2026-11-23

## Contexte

Le projet a été reçu sans aucun test. C'est une application React construite avec Vite.
Presque toute la logique du jeu (sauvegarde, profils, combat) est dans un seul fichier, `App.jsx`.

Le sujet interdit de modifier le code sans avoir d'abord des tests qui vérifient son
comportement actuel. Il fallait donc choisir des outils pour écrire ces tests et les lancer
en une seule commande, en local comme dans la CI.

## Options étudiées

| Besoin | Options | Choix |
|---|---|---|
| Outil qui lance les tests | Vitest, Jest | Vitest |
| Faux navigateur | jsdom, happy-dom | jsdom |
| Tester les composants React | Testing Library | Testing Library |
| Mesurer la couverture | v8, istanbul | v8 |

## Décision

- Vitest : il est fait pour les projets Vite. Il lit la même configuration et comprend
  directement le code du projet. Jest aurait demandé d'installer et de régler d'autres outils
  avant de marcher.
- jsdom : les tests tournent dans Node, qui n'a pas de page web ni de `localStorage`.
  jsdom imite un navigateur pour que le jeu puisse s'afficher et sauvegarder pendant les tests.
  Il imite le navigateur plus fidèlement que happy-dom, ce qui compte quand on veut
  reproduire exactement le comportement d'un code qu'on connaît mal.
- Testing Library : il permet d'afficher un écran et d'agir dessus comme un joueur
  (lire un texte, cliquer sur un bouton). Les tests ne dépendent pas de la façon dont le code
  est écrit à l'intérieur, donc ils restent valables quand on le réorganise.
- v8 : c'est la mesure de couverture intégrée à Node et à Vitest, sans rien installer de plus.
- La configuration des tests est ajoutée dans `vite.config.js`, comme le conseille Vitest,
  pour n'avoir qu'un seul fichier de configuration.
- Les tests sont rangés dans `CodeWashGame/tests/`, avec les mêmes dossiers que `src/`.
  Le code reçu reste séparé des tests qu'on ajoute.

## Conséquences

- Une seule commande lance tous les tests : `npm test`.
  `npm run test:watch` relance les tests à chaque modification.
  `npm run test:coverage` mesure la couverture et crée un rapport dans `coverage/`
  (ce dossier n'est pas versionné).
- La CI lance les tests sur chaque PR. Si un test échoue, la PR ne peut pas être fusionnée.
- Ces outils demandent Node 22 au minimum. La CI est passée de Node 20 à Node 22.
- Au départ, la couverture est de 0,37 % des lignes : seul `SafeImage` est testé.
  Ce chiffre sert de point de comparaison pour la suite.
- Le faux navigateur n'a ni son ni micro. Dans les tests, la musique, les bruitages et la
  reconnaissance vocale seront remplacés par des versions factices. Le plan de refactor prévoit
  déjà de séparer ces parties du reste du code, ce qui rendra cela plus simple.
- Tant que la logique reste dans `App.jsx`, les tests de la zone A doivent afficher le jeu
  entier. Ils sont plus lents et cassent plus facilement que des tests sur de petites fonctions.
  Cela s'améliorera quand la sauvegarde sera sortie dans son propre fichier (item A-03).
