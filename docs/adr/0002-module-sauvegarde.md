# 0002 - Module de sauvegarde

Statut : accepté
Date : 2026-11-29

## Contexte

Le jeu enregistre les profils dans le localStorage, un petit espace de stockage que le
navigateur garde entre deux lancements. Aujourd'hui, `App.jsx` lit et écrit ce stockage
directement, à 30 endroits : au lancement, dans 4 fonctions de lecture, dans 2 sauvegardes
automatiques et dans la remise à zéro d'un profil (item A-03).

Conséquences : la sauvegarde ne peut être testée qu'en affichant le jeu entier dans un faux
navigateur, et la même sauvegarde est relue par 4 fonctions qui répètent le même code (A-04).

## Options étudiées

| Option | Principe | Avantage | Inconvénient |
|---|---|---|---|
| Fichier qui utilise le localStorage directement | Le code est déplacé tel quel | Le plus simple | Toujours besoin d'un faux navigateur pour tester |
| Fichier qui reçoit le stockage en paramètre | Chaque fonction reçoit l'endroit où lire et écrire, le localStorage par défaut | Testable avec un simple objet en mémoire | Un 
| Fichier qui reçoit le stockage en paramètre | Chaque fonction reçoit l'endroit où lire et écrire, le localStorage par défaut | Testable avec un simple objet en mémoire | Un paramètre de plus par fonction |
| Hook React | Une fonction React qui gère l'état et la sauvegarde | Moins de code dans `App.jsx` | Mélange l'affichage et le stockage, difficile à tester seul |

## Décision

- La sauvegarde est sortie dans `src/utils/save.js`, à côté de `soundManager.js`.
- Chaque fonction reçoit en dernier paramètre l'objet où lire et écrire. Par défaut, c'est
  le localStorage du navigateur : le jeu appelle les fonctions sans rien changer. Dans les
  tests, on passe un faux stockage en mémoire.
- Le module ne contient que la lecture, l'écriture et la remise à zéro. L'état du jeu
  (les `useState`) reste dans `App.jsx`.
- Le format ne change pas : mêmes clés (`heroSkills_v23_pN`, `heroSkills_v23`,
  `currentProfile_v1`, `heroProfileNames_v1`, `heroParentStatus_v1`, `borderEffect_pN`,
  `borderColor_pN`) et même contenu. Les sauvegardes existantes restent lisibles, aucune
  migration n'est nécessaire.
- Le déplacement se fait en petits commits (noms de clés, lectures, écritures, remise à
  zéro). Les tests de caractérisation ne sont pas modifiés et doivent rester verts après
  chaque commit.

## Conséquences

- `App.jsx` ne touche plus au localStorage pour la sauvegarde. Le temps de recharge du
  fantôme (`PhantomEvent.jsx`) n'est pas concerné : il sera traité avec l'horloge et le
  hasard (B-06).
- La sauvegarde a ses propres tests, rapides, sans afficher le jeu. Le nouveau code est
  couvert à 100 %.
- Les 4 lectures répétées sont remplacées par une seule (A-04).
- Les sauvegardes abîmées (A-05) et les noms de profils illisibles (A-06) pourront être
  corrigés et testés dans ce seul fichier.
- La conversion des anciennes sauvegardes dans `loadSkills` (complexité 31) est déplacée
  telle quelle. La simplifier est un autre refactor.