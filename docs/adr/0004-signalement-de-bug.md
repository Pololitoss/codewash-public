# 0004 - Signalement de bug par mail

Statut : accepté
Date : 2026-11-30

## Contexte

Le jeu a un bouton en bas à droite qui ouvre une fenêtre "Discovered a bug?". Cette fenêtre
n'a ni champ ni bouton : le joueur croit signaler un bug, mais rien n'est envoyé (item A-18).

La feature demande un bouton qui envoie un signalement complet (mail, GitHub ou Sentry), avec
un test qui vérifie l'envoi et la réception.

Le jeu n'a pas de serveur : tout tourne sur l'ordinateur du joueur. Tout mot de passe ou
jeton placé dans le jeu peut donc être lu par n'importe qui en ouvrant ses fichiers.

## Options étudiées

| Option | Principe | Avantage | Inconvénient |
|---|---|---|---|
| Issue GitHub | Le jeu crée une issue sur le dépôt | Les rapports arrivent là où l'équipe travaille | Il faut un jeton GitHub dans le jeu : n'importe qui pourrait écrire sur le dépôt |
| Sentry | Le jeu envoie le rapport à Sentry, un service qui collecte les erreurs | Capture d'écran et logs prévus, rien de secret dans le jeu | Un compte, une bibliothèque en plus, un outil de plus à apprendre |
| Mail par un serveur SMTP | Le jeu envoie le mail lui-même | Aucun service tiers | Il faut les identifiants de la boîte mail dans le jeu |
| Mail par Web3Forms | Le jeu envoie le rapport à Web3Forms, qui le transfère par mail | Une seule requête, aucune bibliothèque, rien de secret dans le jeu | Pas de pièce jointe dans l'offre gratuite, 250 envois par mois |

## Décision

- Les rapports partent par mail via Web3Forms. La clé d'accès est publique par conception :
  elle permet seulement d'envoyer des mails à l'adresse du compte, pas de les lire.
- La clé est lue dans le fichier `.env` (variable `VITE_WEB3FORMS_KEY`, modèle dans
  `.env.example`). Ce fichier n'est pas versionné, pour pouvoir changer de clé sans commit.
  Sans clé, l'envoi échoue proprement et le joueur voit un message.
- Le rapport contient le message du joueur, la date, le navigateur utilisé et les 50 derniers
  avertissements et erreurs de la console, captés dès le lancement du jeu.
- Le code est dans `src/utils/bugReport.js`. L'envoi, l'heure et la console sont passés en
  paramètre, comme le stockage dans `save.js` (ADR 0002) : les tests tournent sans réseau.
- Le module reçoit les vrais outils (envoi, heure, console, clé) dans `src/main.jsx`, le
  premier fichier exécuté au lancement, puis il est passé au jeu (`App`, puis la fenêtre).
  Les autres emplacements possibles ont été écartés :

  | Emplacement | Pourquoi il est écarté |
  |---|---|
  | Créé directement dans `bugReport.js` | La console serait modifiée dès qu'un fichier importe le module, tests compris : c'est une variable globale cachée |
  | Dans `App.jsx` | Recréé à chaque affichage du jeu dans les tests, et ajoute du code à un fichier qu'on cherche à alléger |
  | Dans la fenêtre de signalement | Les erreurs survenues avant l'ouverture de la fenêtre seraient perdues |

  Dans `main.jsx`, il est créé une seule fois, avant l'affichage du jeu : aucune erreur n'est
  manquée, et le lien avec le vrai navigateur reste à un seul endroit. Le prix : `main.jsx`
  a désormais son propre test (`tests/main.test.jsx`).
- La réception est vérifiée par un test manuel (procédure ci-dessous), pas par un test
  automatique. Web3Forms est protégé par Cloudflare, un service anti-robots : un envoi fait
  par un script, hors navigateur, reçoit un refus (code 403 et une page "Just a moment...").
  Le jeu n'est pas concerné, car il envoie depuis un navigateur. Un test automatique de la
  réception demanderait soit de piloter un vrai navigateur (outil lourd, sans garantie que
  Cloudflare le laisse passer), soit de changer de service. Les deux ont été jugés trop
  coûteux pour ce rendu.

## Conséquences

- A-18 est corrigé : la fenêtre a un champ, un bouton d'envoi et affiche le résultat.
- Pas de capture d'écran : Web3Forms ne prend les pièces jointes que dans son offre payante.
  Inscrit en dette résiduelle.
- Si Web3Forms ferme ou change son API, seul `sendReport` est à réécrire.
- L'envoi est testé automatiquement, sans réseau, à 100 % : contenu du rapport, requête
  envoyée, refus, panne réseau et réponse illisible (cas Cloudflare).
- La réception n'a pas de test automatique. Inscrit en dette résiduelle.

## Test manuel de la réception

1. Mettre une clé Web3Forms valide dans `CodeWashGame/.env`.
2. Lancer le jeu (`npm run dev`), cliquer sur le bouton en bas à droite.
3. Écrire un message contenant la date et l'heure, puis "Send report".
4. Vérifier que la fenêtre affiche "Thanks! Your report has been sent.".
5. Vérifier dans la boîte liée à la clé que le mail est arrivé, avec le message, la date, le
   navigateur et les logs.

Résultat au 2026-11-30 : mail reçu.
