# 0003 - Contrôles bloquants de la CI (quality gates)

Statut : accepté
Date : 2026-11-25

## Contexte

Le sujet demande que chaque PR soit vérifiée automatiquement avant d'être fusionnée, et
qu'un code qui ne respecte pas les règles ne puisse pas entrer. Les règles fixées :

- tout le code ajouté doit être couvert par des tests, et au moins 80 % du code modifié ;
- la couverture ne doit pas baisser ;
- le code doit suivre un même style, sans débat d'une PR à l'autre ;
- aucune PR ne peut être fusionnée si un de ces contrôles échoue.

Au départ, la CI (le script que GitHub lance sur chaque PR) ne faisait que le lint et le
build. Les tests y ont été ajoutés avec l'ADR 0001. Il manquait le style, les seuils de
couverture et le blocage.

## Options étudiées

| Besoin | Options | Choix |
|---|---|---|
| Style du code | Prettier, Biome, règles de style ESLint | Prettier |
| Couverture minimale du projet | seuil fixe à 80 %, seuil au niveau mesuré | seuil au niveau mesuré |
| Couverture des lignes d'une PR | diff-cover, Codecov, SonarCloud | diff-cover |
| Blocage des PR | protection de branche GitHub, simple consigne d'équipe | protection de branche |

## Décision

### Style : Prettier

Prettier réécrit le code dans un format unique (indentation, guillemets, retours à la ligne).
ESLint était déjà en place pour repérer les erreurs (variable inutilisée, règles de React) :
on garde ESLint pour les erreurs et Prettier pour la forme. Biome aurait remplacé les deux,
mais il aurait fallu tout reconfigurer pour le même résultat.

- Réglage : guillemets simples (`singleQuote`), le reste par défaut.
- La CI lance `npm run format:check` : si un fichier n'est pas formaté, la PR échoue.
  En local, `npm run format` corrige tout.
- Le premier formatage a modifié 43 fichiers. Il est fait dans un commit à part, sans aucun
  autre changement, et ce commit est listé dans `.git-blame-ignore-revs` pour que
  `git blame` (qui montre qui a écrit chaque ligne) l'ignore.

### Couverture du projet : un plancher au niveau mesuré

La couverture est mesurée par Vitest (`npm run test:coverage`). Juste avant ces contrôles, elle
était de 69 % des lignes, 67 % des instructions, 63 % des branches et 58 % des fonctions.
Le formatage a redécoupé les lignes du code, ce qui a fait passer la mesure des lignes à 68 %.

Un seuil fixe à 80 % aurait bloqué toutes les PR dès le premier jour, sans rien améliorer.
Le seuil est donc fixé juste sous le niveau mesuré, dans `vite.config.js` :
lignes 68, instructions 67, branches 63, fonctions 58. Si une PR fait baisser la couverture
sous ce plancher, les tests échouent.

### Couverture des lignes de la PR : diff-cover

La règle du sujet porte sur les lignes que la PR ajoute ou modifie, pas sur tout le projet.
diff-cover compare la PR à la branche cible et calcule la couverture de ces lignes seulement,
à partir du rapport de Vitest (`coverage/lcov.info`).

- Branche `feat/` (nouvelle fonctionnalité) : 100 % des lignes de la PR doivent être couvertes.
- Autres branches (`refactor/`, `fix/`, `test/`, `docs/`...) : 80 % minimum.
- PR de `dev` vers `main` : pas de contrôle. Chaque ligne a déjà été contrôlée dans sa propre
  PR vers `dev`, et le diff de `dev` vers `main` contient tout le travail du jalon.

diff-cover tourne dans la CI, sans compte ni service extérieur. Codecov et SonarCloud font la
même chose avec un tableau de bord en ligne, mais demandent un compte, un jeton secret et
l'accès au repo privé.

### Blocage : protection de branche

Une règle GitHub (ruleset `protect-dev-main`) protège `dev` et `main` :

- on ne pousse jamais directement : tout passe par une PR ;
- une PR demande l'approbation du binôme ;
- le job `build` de la CI doit être vert, et la branche à jour avec sa cible ;
- pas de force push, et personne ne peut contourner la règle.

Sans cette règle, les contrôles ne seraient que des avertissements.

## Conséquences

- Une PR est fusionnable seulement si, dans l'ordre : le lint, le format, les tests avec le
  plancher de couverture, diff-cover et le build passent.
- Les PR sont fusionnées avec « Create a merge commit », jamais en squash ou rebase : ces deux
  modes recréent les commits, et le numéro du commit de formatage dans
  `.git-blame-ignore-revs` ne correspondrait plus.
- Le plancher de couverture ne monte pas tout seul. La couverture est passée à 71 % des lignes
  après A-03 : il faudra relever les seuils de temps en temps pour qu'ils protègent ce qui a
  été gagné.
- Le seuil de 80 % ne s'applique pas à tout le projet, seulement au code touché. Le code jamais
  modifié peut rester peu testé : c'est un choix assumé, la dette restante est suivie dans
  `docs/DEBT.md`.
- Baisser un seuil ou contourner un contrôle est une dette : elle doit être écrite dans le
  registre, avec sa raison.
