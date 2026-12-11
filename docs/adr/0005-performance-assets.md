# 0005 - Performance : musiques en OGG, animations en WebP

Statut : accepté
Date : 2026-11-30

## Contexte

Le jeu pèse 253 Mo une fois construit, dont :

- 199 Mo pour 6 musiques de fond au format WAV. Le WAV stocke le son sans aucune
  compression : une musique de 4 minutes pèse jusqu'à 50 Mo ;
- 37 Mo pour 32 animations au format GIF, un format ancien et peu efficace (12 Mo pour
  l'animation du livre).

Chaque musique et chaque animation doit être lue sur le disque puis décodée avant d'être jouée
ou affichée. Plus le fichier est gros, plus le jeu met de temps à charger et plus
l'installation pèse.

## Options étudiées

| Option | Principe | Avantage | Inconvénient |
|---|---|---|---|
| Musiques en OGG | Format audio compressé, lu nativement par le navigateur du jeu | Fichiers 14 fois plus petits, aucune différence audible | Un fichier doit être décompressé avant d'être joué |
| Musiques en MP3 | Autre format compressé | Très répandu | Un peu moins bonne qualité qu'OGG à taille égale, aucun avantage ici |
| Animations en WebP sans perte | Format d'image moderne, chaque image reste identique au pixel près | Plus léger, rendu inchangé | Gain moindre qu'avec perte |
| Animations en WebP avec perte | Même format, en acceptant une légère perte de qualité | Plus léger encore sur certaines images | Plus lourd que le GIF sur d'autres, et l'aspect change |
| Réduire les re-rendus de React | Éviter que l'écran entier soit redessiné à chaque clic | Agit sur la fluidité | Long, résultat incertain, touche `App.jsx` (1 300 lignes) |

## Décision

- Les 6 musiques de fond passent de WAV à OGG (outil ffmpeg, qualité 5 sur 10, environ
  160 kbit/s). La durée de chaque piste a été vérifiée identique.
- Les bruitages (clic, coup, niveau) restent en WAV : ils ne pèsent que 17 Mo au total et
  doivent partir sans aucun délai au clic. Un fichier compressé doit d'abord être
  décompressé, le gain ne valait pas ce risque.
- Les 32 animations passent de GIF à WebP sans perte. Chaque image de chaque animation a été
  comparée à l'originale : mêmes pixels, même durée d'affichage, au milliseconde près.
  ffmpeg perdait la durée de la dernière image sur certaines animations (le coffre restait
  ouvert 65 ms au lieu de 1,6 s) : ces fichiers ont été convertis avec Pillow, une
  bibliothèque Python d'images qui garde les durées.
- Les anciens fichiers sont supprimés et les chemins mis à jour dans
  `src/utils/soundManager.js` (musiques) et `src/constants/gameData.jsx` (animations).
- La réduction des re-rendus de React n'est pas faite : trop longue pour ce rendu.

## Mesures

Détail fichier par fichier dans `docs/metrics/perf-avant/assets.txt` et
`docs/metrics/perf-apres/assets.txt`.

| Mesure | Avant | Après | Gain |
|---|---|---|---|
| Musiques de fond | 199,4 Mo | 14,2 Mo | -93 % |
| Animations | 36,9 Mo | 21,2 Mo | -43 % |
| Plus grosse musique (`piano3`) | 49,6 Mo | 3,4 Mo | -93 % |
| Plus grosse animation (`book`) | 12,2 Mo | 8,2 Mo | -33 % |
| Jeu construit (`dist/`) | 253,0 Mo | 52,1 Mo | -79 % |

Pour reproduire : `du -sh CodeWashGame/dist` après `npm run build`.

## Pas de régression

- Le test `tests/utils/assets.test.js` vérifie que chaque chemin `.webp` et `.ogg` écrit dans
  le code pointe vers un fichier existant et non vide, qu'il ne reste aucun GIF, et que les
  6 musiques sont en OGG.
- Les tests de caractérisation existants restent verts sans modification.
- Vérification manuelle : lancer le jeu, écouter la musique, afficher les mobs animés.

## Conséquences

- Le jeu installé est environ 5 fois plus léger et charge moins de données au lancement.
- Une nouvelle musique doit être ajoutée en OGG, une nouvelle animation en WebP. Commandes :
  `ffmpeg -i son.wav -c:a libvorbis -q:a 5 son.ogg` et
  `ffmpeg -i anim.gif -c:v libwebp_anim -lossless 1 -loop 0 anim.webp` (vérifier ensuite la
  durée de la dernière image).
- En écrivant le test, d'autres chemins cassés sont apparus (anciens sons, images de thèmes,
  fichier `assets.js` mort). Ils étaient déjà connus : A-12, A-17 et B-10.
- La fluidité des animations à l'écran n'a pas été mesurée (nombre d'images par seconde) :
  le gain démontré porte sur le poids et le chargement. Inscrit en dette résiduelle.
