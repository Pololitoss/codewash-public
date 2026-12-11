# Registre de dette technique

## 1. Cartographie

### 1.1 Modules

Chemins relatifs à `CodeWashGame/`.

| Fichier | Rôle | Lignes |
|---|---|---|
| `electron/main.cjs` | Process Electron : crée la fenêtre et charge `dist/index.html` | 54 |
| `src/main.jsx` | Point d'entrée, monte App dans la page | 10 |
| `src/App.jsx` | Composant racine : état du jeu, sauvegarde, combat, micro | 1493 |
| `src/index.css` | CSS de base : police VT323 (Google Fonts), Tailwind, reset | 54 |

| Fichier | Rôle | Lignes |
|---|---|---|
| `src/components/PhantomEvent.jsx` | Événement aléatoire : un fantôme traverse l'écran toutes les 5-10 min, cliquer dessus donne un niveau | 150 |
| `src/components/skills/SkillCard.jsx` | Carte d'un des 6 skills (reading, math, writing, cleaning, memory, patterns) : affiche niveau, mob et PV, et en combat le mini-jeu en plein écran ; contient la logique des jeux Memory et Simon | 778 |
| `src/components/ui/GlobalStyles.jsx` | CSS global : police, animations (bordures, auras, secousses, toasts) | 1302 |
| `src/components/ui/SafeImage.jsx` | Affiche une image, ou une boîte de remplacement (📦 + texte alt) si elle manque ou ne charge pas | 20 |
| `src/components/ui/PixelHeart.jsx` | Affiche un cœur en pixel art, 10 en bas de l'écran pour représenter la vie du joueur | 93 |
| `src/components/ui/AchievementToast.jsx` | Affiche une célébration lors de l'obtention d'un succès | 82 |
| `src/components/ui/MobWithAura.jsx` | Affiche l'image d'un mob entourée de son aura (effet visuel), avec les animations de coup et de soin du boss | 57 |
| `src/components/ui/ParentalVerificationModal.jsx` | Fenêtre de vérification parent : une devinette (« What is this? » devant une icône de disquette) ; la bonne réponse passe le profil en mode parent, qui monte tous les skills au niveau max avec tous les badges | 125 |
| `src/components/profile/ProfileCard.jsx` | Carte d'un profil : nom (renommable), thème, profil actif ou non, statut parent et ouvre la vérification parent | 142 |
| `src/components/modals/BugReportModal.jsx` | Fenêtre "Discovered a bug?" qui affiche juste "Whoa... That sucks..." : aucun signalement réel | 19 |
| `src/components/modals/ResetModal.jsx` | Affiche la fenêtre de réinitialisation du profil, et permet de supprimer les données du joueur | 107 |
| `src/components/drawers/CosmeticsDrawer.jsx` | Page de personnalisation : choix du thème et de l'effet de bordure de la carte (effets débloqués par badges ou succès) sur la gauche | 322 |
| `src/components/drawers/MenuDrawer.jsx` | Menu sur la droite : Achievements, special achievements | 262 |
| `src/components/drawers/MenuDrawer_old.jsx` | Ancien menu des achievements (pas utilisé) | 231 |
| `src/components/drawers/SettingsDrawer.jsx` | Page de paramètres : choix du player / configuration de l'audio / suppression du user | 67 |

| Fichier | Rôle | Lignes |
|---|---|---|
| `src/utils/achievementUtils.js` | Calcul des achievements : débloqué ou non, palier actuel et progression, nouveaux déblocages, dates de connexion | 217 |
| `src/utils/gameUtils.js` | Calculs (dégâts, XP, PV) et tirages aléatoires | 364 |
| `src/utils/mobDisplayUtils.js` | Auras des mobs : tirage aléatoire et adjectif ajouté au nom | 44 |
| `src/utils/soundManager.js` | Centralisation de la gestion du son (musique, effets, son des mobs) | 287 |

| Fichier | Rôle | Lignes |
|---|---|---|
| `src/constants/achievements.js` | Liste des achievements et special achievements | 318 |
| `src/constants/gameData.jsx` | Données du jeu : mobs, mots, thèmes, badges | 417 |
| `src/constants/assets.js` | Chemins vers les ressources statiques (images, sons), ce fichier n'est pas utilisé, et ne pointe pas vers des fichiers existants | 37 |

### 1.2 Graphe des dépendances

Structure du code tel que reçu. Ce schéma est figé : la structure finale sera dans le README.
Chemins relatifs à `CodeWashGame/src/`.

`electron/main.cjs` n'importe aucun fichier du jeu : il charge `dist/index.html` (le build Vite).

#### Vue par dossiers

Une flèche `A --> B` signifie qu'au moins un fichier de A importe un fichier de B.
En pointillés : fichiers que personne n'importe.

```mermaid
flowchart TD
    entry["Entrée<br/>main.jsx, index.css"]
    app["App.jsx"]

    drawers["components/drawers<br/>SettingsDrawer, CosmeticsDrawer, MenuDrawer"]
    modals["components/modals<br/>ResetModal, BugReportModal"]
    skills["components/skills<br/>SkillCard"]
    phantom["components<br/>PhantomEvent"]
    profile["components/profile<br/>ProfileCard"]
    ui["components/ui<br/>GlobalStyles, SafeImage, PixelHeart,<br/>AchievementToast, MobWithAura,<br/>ParentalVerificationModal"]

    utils["utils<br/>gameUtils, achievementUtils,<br/>mobDisplayUtils, soundManager"]
    constants["constants<br/>gameData, achievements"]

    unused["Non importés<br/>drawers/MenuDrawer_old, constants/assets"]

    entry --> app

    app --> drawers
    app --> modals
    app --> skills
    app --> phantom
    app --> ui
    app --> utils
    app --> constants

    drawers --> profile
    drawers --> ui
    drawers --> utils
    drawers --> constants

    profile --> ui
    profile --> constants

    skills --> ui
    skills --> utils
    skills --> constants

    phantom --> utils
    phantom --> constants

    ui --> constants
    utils --> constants

    unused -.-> ui
    unused -.-> utils
    unused -.-> constants
```

#### Détail par fichier

| Fichier | Importe |
|---|---|
| `main.jsx` | `App.jsx`, `index.css` |
| `App.jsx` | `ui/GlobalStyles`, `ui/SafeImage`, `ui/PixelHeart`, `ui/AchievementToast`, `modals/ResetModal`, `modals/BugReportModal`, `drawers/SettingsDrawer`, `drawers/CosmeticsDrawer`, `drawers/MenuDrawer`, `skills/SkillCard`, `PhantomEvent`, `utils/gameUtils`, `utils/achievementUtils`, `utils/mobDisplayUtils`, `utils/soundManager`, `constants/gameData` |
| `components/drawers/SettingsDrawer.jsx` | `profile/ProfileCard` |
| `components/drawers/CosmeticsDrawer.jsx` | `ui/SafeImage`, `constants/gameData`, `constants/achievements` |
| `components/drawers/MenuDrawer.jsx` | `ui/SafeImage`, `constants/gameData`, `constants/achievements`, `utils/achievementUtils`, `utils/gameUtils` |
| `components/drawers/MenuDrawer_old.jsx` | `ui/SafeImage`, `constants/gameData`, `utils/gameUtils` (fichier non importé) |
| `components/modals/ResetModal.jsx` | rien |
| `components/modals/BugReportModal.jsx` | rien |
| `components/profile/ProfileCard.jsx` | `ui/SafeImage`, `ui/ParentalVerificationModal`, `constants/gameData` |
| `components/skills/SkillCard.jsx` | `ui/SafeImage`, `ui/MobWithAura`, `ui/ParentalVerificationModal`, `constants/gameData`, `utils/soundManager`, `utils/gameUtils`, `utils/mobDisplayUtils` |
| `components/PhantomEvent.jsx` | `constants/gameData`, `utils/soundManager` |
| `components/ui/AchievementToast.jsx` | `constants/achievements` |
| `components/ui/MobWithAura.jsx` | `ui/SafeImage` |
| `components/ui/GlobalStyles.jsx`, `SafeImage.jsx`, `PixelHeart.jsx`, `ParentalVerificationModal.jsx` | rien |
| `utils/gameUtils.js` | `constants/gameData` |
| `utils/achievementUtils.js` | `constants/achievements` |
| `utils/mobDisplayUtils.js`, `utils/soundManager.js` | rien |
| `constants/gameData.jsx`, `constants/achievements.js` | rien |
| `constants/assets.js` | rien (fichier non importé) |

Fichiers les plus importés (MenuDrawer_old compris) : `ui/SafeImage` (7 fichiers), `constants/gameData` (8 fichiers).

### 1.3 État

État React (`useState`). Persisté = écrit dans localStorage, retrouvé après fermeture du jeu.

`src/App.jsx` porte 31 états :

| Groupe | Variables | Persisté |
|---|---|---|
| Profils | `currentProfile`, `profileNames`, `parentStatus` | Oui |
| Progression | `skills` (niveau, XP, mob, difficulté, badges par skill), `stats` (compteurs des achievements) | Oui |
| Personnalisation | `activeTheme`, `selectedBorder`, `borderColor` | Oui |
| Audio | `bgmVol`, `sfxVol` | Non (volume remis à 0.3 / 0.5 à chaque lancement) |
| Combat | `playerHealth`, `battlingSkillId`, `battleDifficulty`, `challengeData`, `damageNumbers`, `bossHealing` | Non |
| Micro | `isListening`, `spokenText` | Non |
| Fenêtres et popups | `isMenuOpen`, `isSettingsOpen`, `isCosmeticsOpen`, `isResetOpen`, `isBugReportOpen`, `achievementToast`, `lootBox`, `showDeathOverlay`, `showLevelRestored` | Non |
| Carrousel des cartes | `selectedIndex`, `isDragging`, `dragStartX` | Non |
| Affichage | `isFullscreen` | Non |

Autres composants (état local, aucun n'est persisté) :

| Fichier | Variables | Rôle |
|---|---|---|
| `components/skills/SkillCard.jsx` | `mathInput`, `isHit`, `isWrong`, `isReadingWrong` | Saisie du calcul et retours visuels (coup, erreur) |
| `components/skills/SkillCard.jsx` | `memoryCards`, `flippedIndices`, `matchedPairs`, `isProcessingMatch`, `mismatchShake` | Jeu Memory : cartes, cartes retournées, paires trouvées |
| `components/skills/SkillCard.jsx` | `simonSequence`, `playerIndex`, `isShowingSequence`, `completedRounds`, `litAxolotl`, `simonGameActive` | Jeu Simon : séquence, avancement du joueur, manche, axolotl allumé |
| `components/skills/SkillCard.jsx` | `showParentalModal` | Fenêtre parent ouverte ou non |
| `components/PhantomEvent.jsx` | `isActive`, `fromLeft`, `clicked` | Fantôme visible ou non, côté de départ, déjà cliqué (le cooldown est lui écrit dans localStorage) |
| `components/profile/ProfileCard.jsx` | `isEditing`, `tempName`, `showParentalModal` | Renommage en cours, nom temporaire, fenêtre parent |
| `components/modals/ResetModal.jsx` | `confirmText`, `error` | Mot de confirmation tapé, erreur |
| `components/ui/ParentalVerificationModal.jsx` | `answer`, `error` | Réponse tapée, erreur |
| `components/ui/SafeImage.jsx` | `error` | Image en erreur ou non |
| `components/drawers/CosmeticsDrawer.jsx` | `showColorPicker` | Sélecteur de couleur ouvert ou non |

### 1.4 Entrées / sorties

Tout ce qui sort du calcul pur : stockage, hasard, temps, son, micro, réseau, navigateur.
Aucune de ces Input/Output ne passe par une interface injectable : elles sont appelées directement dans le code.

| Type | Fichiers (nombre d'appels) | Remarque |
|---|---|---|
| localStorage | `App.jsx`, `PhantomEvent.jsx` | Appels directs, pas de module de sauvegarde. Clés détaillées en 1.5 |
| Aléatoire (`Math.random`) | `gameUtils.js` (23), `SkillCard.jsx` (5), `PhantomEvent.jsx` (3), `App.jsx` (1), `mobDisplayUtils.js` (1), `soundManager.js` (1) | Mobs, calculs, mots, auras, délai du fantôme |
| Date (`Date.now`, `new Date`) | `App.jsx`, `achievementUtils.js`, `PhantomEvent.jsx` | Date de connexion du jour, cooldown du fantôme |
| Minuteurs (`setTimeout`, `setInterval`) | `App.jsx` (13), `SkillCard.jsx` (12), `PhantomEvent.jsx` (3) | Animations, fermeture auto des popups, séquence du Simon |
| Audio (`new Audio`) | `soundManager.js`, `SkillCard.jsx` | `SkillCard` crée ses sons lui-même au lieu de passer par `soundManager`. Erreurs de lecture ignorées (`.catch(() => {})`) |
| Micro (`webkitSpeechRecognition`) | `App.jsx` | Skill reading. Langue fixée à `en-US`. API propre à Chrome / Electron |
| Réseau | `index.css`, `GlobalStyles.jsx`, `App.jsx`, `SkillCard.jsx`, `ProfileCard.jsx` | Police VT323 (Google Fonts, importée 2 fois), logo `placehold.co`, textures `transparenttextures.com`. Sans connexion, ces éléments ne chargent pas |
| Navigateur (`document`, `window`) | `App.jsx`, `main.jsx`, `SkillCard.jsx`, `ParentalVerificationModal.jsx` | Plein écran, rechargement de la page après reset, portails React sur `document.body` |

### 1.5 Format de sauvegarde (dans le localStorage)

| Clé localStorage | Contenu | Écrit dans |
|---|---|---|
| `heroSkills_v23_p{id}` | JSON `{ skills, theme, stats }` du profil | `App.jsx` |
| `currentProfile_v1` | Numéro du profil actif | `App.jsx` |
| `heroProfileNames_v1` | JSON `{ 1: "Player 1", 2: ..., 3: ... }` | `App.jsx` |
| `heroParentStatus_v1` | JSON `{ 1: false, 2: false, 3: false }` | `App.jsx` |
| `borderEffect_p{id}` | Id de l'effet de bordure (`solid` par défaut) | `App.jsx` |
| `borderColor_p{id}` | Couleur de bordure en hexadécimal (`#FFD700` par défaut) | `App.jsx` |
| `phantomEvent_lastSpawn_v1` | Date de la dernière apparition du fantôme, en millisecondes | `PhantomEvent.jsx` |
| `heroSkills_v23` | Ancienne clé sans profil, relue pour le profil 1 si `heroSkills_v23_p1` est **ABSENTE** | jamais (lecture et suppression seulement) |

Contenu de `heroSkills_v23_p{id}` :

- `skills` : un objet par skill (`reading`, `math`, `writing`, `cleaning`, `memory`, `patterns`) avec `level`, `xp`, `difficulty`, `earnedBadges`, `mobHealth`, `mobMaxHealth`, les mobs et auras en cours, `lostLevel`, `recoveryDifficulty`.
- `theme` : id du thème (`minecraft`, `kpop`, `pokemon`, `spy`).
- `stats` : compteurs des achievements (`totalMobsDefeated`, `totalDeaths`, `phantomsCaught`, `loginDates`, `achievementsUnlocked`, etc.), valeurs par défaut dans `getDefaultStats()` de `achievementUtils.js`.
## 2. Items de dette

Échelle de 1 (faible) à 3 (fort). 

**Impact** : gravité si le problème se produit.

**Probabilité** : fréquence à laquelle le problème se produit. 3 = à chaque partie, 2 = seulement dans un cas précis (changement de profil, autre thème que Minecraft, premier lancement...), 1 = cas rare ou provoqué (sauvegarde modifiée à la main).

**Score** = impact x probabilité (de 1 à 9).

**Effort** : travail pour corriger, tests compris. 1 = moins d'une heure, 2 = une demi-journée, 3 = plus d'une journée.

Chemins relatifs à `CodeWashGame/src/`.

### 2.1 Zone A : menu, thèmes, config, sauvegarde

| ID | Zone | Description | Emplacement | Impact | Proba | Score | Effort | Statut |
|---|---|---|---|---|---|---|---|---|
| A-01 | Sauvegarde | Quand on change de profil, les stats de l'ancien profil (mobs tués, morts...) sont enregistrées à la place de celles du nouveau : le nouveau profil perd ses stats | `App.jsx` l.891-901 (`handleSwitchProfile`), l.176-185 | 3 | 2 | 6 | 1 | Corrigé |
| A-02 | Sauvegarde | Même problème pour la bordure de carte : en changeant de profil, le nouveau profil récupère la bordure de l'ancien | `App.jsx` l.169-174, 187-190, 891-901 (`handleSwitchProfile`), `utils/save.js` l.219-227 | 2 | 2 | 4 | 1 | Ouvert |
| A-03 | Sauvegarde | Aucun fichier dédié à la sauvegarde : `App.jsx` lit et écrit le localStorage directement à une vingtaine d'endroits, impossible à tester seul | `utils/save.js` (avant : `App.jsx`, 30 accès au localStorage) | 3 | 3 | 9 | 3 | Corrigé |
| A-04 | Sauvegarde | La sauvegarde d'un profil est relue 4 fois au chargement, par 4 fonctions qui répètent le même code | `utils/save.js` l.63-64, 148-151, 161-164, 178-180 | 2 | 2 | 4 | 2 | Ouvert |
| A-05 | Sauvegarde | Si la sauvegarde est abîmée, le jeu repart sur un profil vide sans prévenir le joueur, puis écrase l'ancienne sauvegarde | `utils/save.js` l.142, 154, 171, 195 | 3 | 2 | 6 | 2 | Ouvert |
| A-06 | Sauvegarde | Si les noms de profils ou le statut parent sont abîmés dans le localStorage, le jeu plante au lancement ou au reset (écran blanc) | `utils/save.js` l.209-217, 263-274 | 3 | 1 | 3 | 1 | Ouvert |
| A-07 | Sauvegarde | Réinitialiser un profil ne remet pas sa bordure par défaut | `utils/save.js` l.257-277 (`resetProfile`), `App.jsx` l.938-941 (`handleReset`) | 1 | 2 | 2 | 1 | Ouvert |
| A-08 | Sauvegarde | Le format de sauvegarde n'a pas de numéro de version : pas de moyen propre de faire évoluer le format sans casser les anciennes parties | `utils/save.js` l.24, 31-146 (`loadSkills`) | 2 | 2 | 4 | 2 | Ouvert |
| A-09 | Config | Le volume de la musique et des effets revient à sa valeur par défaut à chaque lancement | `App.jsx` l.164-165 | 1 | 3 | 3 | 1 | Ouvert |
| A-10 | Config | Les valeurs par défaut (noms "Player 1", 3 profils, thème Minecraft, couleur de bordure) sont recopiées à plusieurs endroits : pour en changer une, il faut la modifier partout | `utils/save.js` l.153-157, 185, 209-227, 264-274 | 2 | 2 | 4 | 2 | Ouvert |
| A-11 | Thèmes | Chaque thème est décrit dans deux listes séparées : un thème ajouté dans une seule n'apparaît pas dans le menu ou ne s'affiche pas en jeu | `constants/gameData.jsx` l.234, 341 | 2 | 2 | 4 | 2 | Ouvert |
| A-12 | Thèmes | 4 images de thème n'existent pas (dos de carte K-Pop et Pokemon, logo et dos de carte Spy) : le jeu affiche une boîte vide à la place | `constants/gameData.jsx` l.277-328 | 2 | 2 | 4 | 2 | Ouvert |
| A-13 | Thèmes | Seul Minecraft est un thème complet : les autres n'ont pas de mobs, K-Pop et Pokemon ont des noms de skills qui ne correspondent pas (sci-fi, fantasy), Spy utilise le fond Minecraft | `constants/gameData.jsx` l.276-338 | 2 | 2 | 4 | 3 | Ouvert |
| A-14 | Thèmes | Ajouter un thème oblige à modifier le code, et rien n'indique quelles informations un thème doit contenir | `constants/gameData.jsx` | 2 | 2 | 4 | 2 | Ouvert |
| A-15 | Thèmes | La police et certaines images sont chargées depuis internet : sans connexion, elles ne s'affichent pas | `index.css`, `components/ui/GlobalStyles.jsx`, `App.jsx` l.1346-1353 | 2 | 2 | 4 | 1 | Ouvert |
| A-16 | Menu | Tous les textes du jeu sont écrits directement dans le code, en anglais : impossible de traduire sans tout modifier | `components/drawers/`, `components/modals/`, `App.jsx` | 2 | 2 | 4 | 3 | Ouvert |
| A-17 | Menu | Deux fichiers ne servent à rien (ancien menu, ancienne liste d'assets) et peuvent faire modifier le mauvais fichier par erreur | `components/drawers/MenuDrawer_old.jsx`, `constants/assets.js` | 1 | 2 | 2 | 1 | Ouvert |
| A-18 | Menu | La fenêtre "Discovered a bug?" n'envoie ni n'enregistre rien : le joueur croit signaler un bug | `components/modals/BugReportModal.jsx` | 1 | 2 | 2 | 3 | Corrigé |
| A-19 | Menu | La réponse de la vérification parent est écrite en clair dans le code : facile à trouver, impossible à changer sans recompiler | `components/ui/ParentalVerificationModal.jsx` l.8 | 1 | 2 | 2 | 1 | Ouvert |
| A-20 | Menu | `App.jsx` fait tout à la fois (profils, sauvegarde, menus, combat, micro) en 1493 lignes : chaque modification risque d'en casser une autre | `App.jsx` | 3 | 3 | 9 | 3 | Ouvert |
| A-21 | Sauvegarde | Au premier lancement, l'absence de sauvegarde est traitée comme une erreur : la console affiche des avertissements à chaque nouveau joueur, et une vraie sauvegarde abîmée (A-05) se perd dans ce bruit | `utils/save.js` l.147-175 (`loadTheme`, `loadStats`) | 1 | 2 | 2 | 1 | Ouvert |
| A-22 | Sauvegarde | Au début de `getProfileStats`, une liste de compétences est construite puis jamais utilisée : du code mort qui laisse croire qu'il sert à quelque chose | `App.jsx` l.109-112 | 1 | 2 | 2 | 1 | Ouvert |

### 2.2 Zone B : mini-jeux, niveaux, succès, audio, micro

| ID | Zone | Description | Emplacement | Impact | Proba | Score | Effort | Statut |
|---|---|---|---|---|---|---|---|---|
| B-01 | Mini-jeux | `SkillCard` fait tout : affichage de la carte, les 5 jeux (calcul, écriture, lecture, Memory, Simon) et le panneau de combat, en 778 lignes. Sa fonction principale a une complexité de 107, la plus haute du projet | `components/skills/SkillCard.jsx` l.86-1209 | 3 | 3 | 9 | 3 | Ouvert |
| B-02 | Mini-jeux | Les règles des jeux sont écrites dans le composant : mélange des cartes et paires du Memory, séquence et dégâts du Simon, vérification des réponses de calcul et d'écriture dans le `onChange` du champ (une ligne de plusieurs centaines de caractères chacune). Impossible de les tester sans afficher la carte. Le mélange utilise `sort(() => Math.random() - 0.5)`, qui ne mélange pas de façon équitable | `components/skills/SkillCard.jsx` l.324-359, 414-525, 527-570, 834, 882 | 2 | 3 | 6 | 2 | Ouvert |
| B-03 | Mini-jeux | En écriture, une mauvaise réponse ne fait pas perdre de vie, alors qu'en calcul et en lecture si : le calcul appelle `onMathSubmit('WRONG')`, l'écriture non | `components/skills/SkillCard.jsx` l.834-956, `App.jsx` l.1226 | 2 | 3 | 6 | 1 | Ouvert |
| B-04 | Mini-jeux | Aucune interface commune aux jeux : ajouter un jeu oblige à modifier une dizaine d'endroits (`config.id === '...'`) et à ajouter des champs dans la sauvegarde (`readingMob`, `mathMob`...). Les jeux renvoient leur résultat avec des chaînes magiques (`"WIN"`, `"WRONG"`) passées à `onMathSubmit`, et le paramètre `isWrong` de `handleSuccessHit` reçoit une chaîne | `App.jsx` l.461-493, 539-541, 642-649, 699-705, 780-807, `components/skills/SkillCard.jsx` l.231-263, 469, 555, 572-991, `utils/gameUtils.js` l.55-106 | 3 | 3 | 9 | 3 | Ouvert |
| B-05 | Niveaux | Tout le combat et la progression (dégâts, XP, montée de niveau, badges, difficulté, prochain mob, stats, sons) sont dans `handleSuccessHit`, 360 lignes dans `App.jsx`, avec des effets de bord dans `setSkills(prev => ...)` : impossible à tester sans afficher le jeu | `App.jsx` l.539-932 | 3 | 3 | 9 | 3 | Ouvert |
| B-06 | Niveaux | Le hasard et l'horloge sont appelés directement (`Math.random` dans 6 fichiers, `Date.now`, `new Date`) : résultats non reproductibles, tests impossibles sans remplacer des fonctions globales. La date de connexion est en heure UTC : en France, entre minuit et 1 h (2 h en été), le jour compté est la veille | `utils/gameUtils.js`, `components/skills/SkillCard.jsx`, `components/PhantomEvent.jsx` l.25, 32-38, 55, 61, `utils/mobDisplayUtils.js` l.32, `App.jsx` l.663, 1276 | 3 | 3 | 9 | 2 | Ouvert |
| B-07 | Succès | Le succès "Full Set" (8 badges sur un skill) est impossible : le jeu ne donne jamais plus de 7 badges (`newTier <= 7`) | `App.jsx` l.853, `constants/achievements.js` l.345-355 | 2 | 2 | 4 | 1 | Ouvert |
| B-08 | Succès | Le succès "Perfectionist" (Memory sans erreur) est impossible : `perfectMemoryGames` n'est jamais augmenté | `utils/achievementUtils.js` l.24, `constants/achievements.js` l.286-294 | 2 | 2 | 4 | 1 | Ouvert |
| B-09 | Succès | "Speed Demon" (10 combats dans une session) compte en fait tous les combats depuis le début : `battlesThisSession` est sauvegardé et jamais remis à zéro | `App.jsx` l.742, `constants/achievements.js` l.296-304 | 2 | 3 | 6 | 1 | Ouvert |
| B-10 | Audio | Les effets sonores ne sont jamais joués : les fichiers sont rangés dans `sounds/ui/ui/` et `sounds/mob/mob/` mais le code les cherche dans `sounds/ui/` et `sounds/mob/`, et `match_success.wav` et `mismatch.wav` n'existent pas. Le serveur renvoie la page HTML du jeu à la place (« Cannot play media. No decoders for requested formats: text/html »). Seuls la musique et les notes du Simon fonctionnent | `utils/soundManager.js` l.17-26, 253, 267, `constants/gameData.jsx` l.21-32, dossier `public/assets/sounds/` | 3 | 3 | 9 | 1 | Ouvert |
| B-11 | Audio | Les erreurs de lecture audio sont ignorées (`.catch(() => {})`, 11 fois) : aucun message quand un son ne se charge pas, c'est ce qui a caché B-10 | `utils/soundManager.js` l.127, 136, 185, 255, 269, 283, `components/skills/SkillCard.jsx` l.311, 461, 500, 546, 560 | 2 | 3 | 6 | 1 | Ouvert |
| B-12 | Audio | `SkillCard` crée ses sons lui-même (`new Audio`, volume, `play`, répété 6 fois) au lieu de passer par `soundManager` : chaque correction audio doit être faite à deux endroits, et les jeux ne peuvent pas être testés sans simuler `Audio` | `components/skills/SkillCard.jsx` l.141-155, 308-312, 459-461, 498-500, 544-546, 558-560 | 2 | 2 | 4 | 1 | Ouvert |
| B-13 | Audio | Variables globales dans `soundManager` : le lecteur de musique (`bgmManagerInstance`) et le volume des effets (`sfxVolume`) sont des variables du module, modifiées par `App.jsx` et lues par `SkillCard`. L'état audio est partagé en cachette entre fichiers et ne peut pas être remplacé ni remis à zéro dans les tests | `utils/soundManager.js` l.156-173, `App.jsx` l.331, 419 | 2 | 2 | 4 | 2 | Ouvert |
| B-14 | Audio | Les sons sont écrits en dur pour Minecraft (liste des musiques, table nom de mob → dossier de sons) et les thèmes n'ont aucune entrée pour les sons : changer de thème ne change ni la musique ni les sons. De plus, 9 des 28 mobs combattus n'ont pas de son de coup, même une fois B-10 corrigé : 4 absents de la table (Bogged, Breeze, Parched, Herobrine), 3 dossiers inexistants (Witch, Warden, Creaking), 2 sans fichier `hurt.wav` (Spider, Phantom) | `utils/soundManager.js` l.7-81, 248-256, `constants/gameData.jsx` l.234-338 (`THEME_CONFIG`) | 2 | 2 | 4 | 2 | Ouvert |
| B-15 | Micro | La reconnaissance vocale est gérée directement dans `App.jsx`, sans module dédié, avec 28 `console.log` / `warn` / `error` laissés. Elle n'existe que dans Chrome et Electron (`webkitSpeechRecognition`), et la langue est fixée à `en-US` | `App.jsx` l.325, 1051, 1136-1258 | 2 | 2 | 4 | 2 | Ouvert |


## 3. Matrice de risque

Lignes : impact. Colonnes : probabilité. Chaque case liste les items qui ont ce couple de notes.
Niveau selon le score : 9 critique (rouge), 6 élevé (orange), 3-4 moyen (jaune), 1-2 faible (vert).

```mermaid
block-beta
  columns 4
  i3["Impact 3"] c31["A-06"] c32["A-01 A-05"] c33["A-03 A-20 B-01<br/>B-04 B-05 B-06<br/>B-10"]
  i2["Impact 2"] c21["aucun"] c22["A-02 A-04 A-08 A-10<br/>A-11 A-12 A-13 A-14<br/>A-15 A-16 B-07 B-08<br/>B-12 B-13 B-14 B-15"] c23["B-02 B-03 B-09 B-11"]
  i1["Impact 1"] c11["aucun"] c12["A-07 A-17 A-18<br/>A-19 A-21 A-22"] c13["A-09"]
  space p1["Proba 1"] p2["Proba 2"] p3["Proba 3"]

  classDef critique fill:#d32f2f,stroke:#8e0000,color:#ffffff
  classDef eleve fill:#f57c00,stroke:#b53d00,color:#000000
  classDef moyen fill:#fbc02d,stroke:#c49000,color:#000000
  classDef faible fill:#7cb342,stroke:#4b830d,color:#000000
  classDef axe fill:#eeeeee,stroke:#9e9e9e,color:#000000

  class c33 critique
  class c32,c23 eleve
  class c31,c22,c13 moyen
  class c21,c12,c11 faible
  class i3,i2,i1,p1,p2,p3 axe
```

| Niveau | Score | Nombre d'items |
|---|---|---|
| Critique | 9 | 7 |
| Élevé | 6 | 6 |
| Moyen | 3-4 | 18 |
| Faible | 1-2 | 6 |

## 4. Plan d'attaque

Ordre : critique puis élevé, et à niveau égal l'effort le plus faible d'abord, sauf quand un item en débloque un autre.
Chaque étape commence par un test de caractérisation qui fige le comportement actuel, puis une branche et une PR par item.

| Étape | Items | Pourquoi à ce moment | Prérequis |
|---|---|---|---|
| 1 | B-11, B-10 | Bug visible par tous les joueurs, effort 1. B-11 d'abord : sans lui, une erreur de chemin audio reste invisible | Aucun |
| 2 | A-01, B-03, B-09 | Bugs à fort impact, effort 1 chacun | Aucun |
| 3 | B-06 | Injecter le hasard et l'horloge rend testables les règles des jeux et du combat | Aucun |
| 4 | A-03, puis A-05 | Sortir la sauvegarde de `App.jsx` dans un module dédié, puis signaler une sauvegarde abîmée au lieu de l'écraser. Le format reste identique (pas de migration) | Étape 2 (A-01) |
| 5 | B-02, puis B-01 | Sortir les règles des jeux de `SkillCard`, puis découper le composant par jeu | Étape 3 |
| 6 | B-04 | Interface commune aux jeux. Nécessaire avant d'ajouter le jeu trivia | Étape 5 |
| 7 | B-05 | Sortir le combat et la progression de `handleSuccessHit` en fonctions testables | Étapes 3 et 6 |
| 8 | A-20 | Découper `App.jsx`. En dernier : les étapes 4, 5 et 7 en retirent déjà la plus grosse partie | Étapes 4 et 7 |

Items moyens et faibles : traités quand une étape ou une feature touche leur zone, par exemple A-04 et A-08 avec l'étape 4, B-12 et B-13 avec l'étape 5, A-11, A-13 et A-14 avec la feature thèmes, A-16 avec la traduction, A-18 avec le bug reporting. Les effort 1 isolés (B-07, B-08, A-07, A-09, A-17, A-21) peuvent être faits à tout moment.
