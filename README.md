# CodeWash - Level Up RPG

Jeu de mini-jeux (achievements, niveaux, thèmes, audio, reconnaissance vocale) écrit en React et empaqueté pour Windows avec Electron.

Projet d'école (Epitech, 2e année) réalisé en binôme : reprise d'un code existant, généré en grande partie par IA, pour le rendre maintenable sans changer son comportement.

> **Images et sons absents.** Ils appartiennent à des tiers et ne sont pas redistribués ici. Le jeu se lance, mais sans visuels ni audio ; les 9 tests qui vérifient leur présence sont sautés.

## Ce qui a été fait

- Registre de dette technique priorisé (impact, risque, effort) : [`docs/DEBT.md`](docs/DEBT.md)
- Tests de caractérisation avant tout refactoring (Vitest, Testing Library)
- CI bloquante : lint, formatage, tests, couverture des lignes modifiées
- Sauvegarde extraite de `App.jsx` vers un module testé
- Poids du jeu construit réduit de 253 Mo à 52 Mo (WebP, OGG)
- Décisions expliquées dans [`docs/adr/`](docs/adr/)

**Ma part** : registre de dette (menu, thèmes, configuration, sauvegarde), mise en place des tests et de la CI, module de sauvegarde, signalement de bugs, performance.

## Prérequis

| Outil | Version |
|---|---|
| Node.js | 22.12 ou plus |
| npm | 10 ou plus (fourni avec Node) |
| git | toute version récente |

Avec nvm : `nvm install 22 && nvm use 22`.

## Installation

```bash
git clone <url-du-repo> codewash
cd codewash/CodeWashGame
npm ci
```

`npm ci` installe exactement les versions du `package-lock.json`.

Avertissements connus à l'installation, suivis dans le registre de dette :
- paquets dépréciés (non maintenus)(glob, rimraf, inflight, boolean) ;
- 31 vulnérabilités signalées par `npm audit`.

## Scripts (macOS / Linux)

Scripts à la racine, utilisables depuis n'importe quel dossier :

```bash
./scripts/install.sh          # vérifie Node >= 22.12 puis lance npm ci dans CodeWashGame/
./scripts/run.sh dev          # jeu dans le navigateur (http://localhost:5173)
./scripts/run.sh electron     # jeu dans une fenêtre Electron
./scripts/run.sh build        # version de production dans CodeWashGame/dist/
./scripts/run.sh lint         # ESLint
./scripts/run.sh package      # exécutable dans CodeWashGame/release/
./scripts/metrics.sh baseline # mesures de qualité dans docs/metrics/baseline/
./scripts/debt-issues.sh <n>  # aperçu des issues à créer depuis docs/DEBT.md (--create pour les créer dans le Project n)
```

`./scripts/run.sh --help` liste les commandes.

## Lancement

Toutes les commandes se lancent depuis `CodeWashGame/`.

| Commande | Effet |
|---|---|
| `npm run dev` | lance le jeu dans le navigateur sur http://localhost:5173 |
| `npm run electron:dev` | build puis ouvre le jeu dans une fenêtre Electron |
| `npm run build` | génère la version de production dans `dist/` |
| `npm run electron:build` | génère `release/LevelUpRPG-Portable.exe` (Windows x64, sans installation) |
| `npm run lint` | analyse le code avec ESLint |

Testé sous Linux (Ubuntu) : `dev`, `build`, `electron:dev`, `lint`, `electron:build`
electron:build sous Linux produit un AppImage et un snap, pas le .exe (cible Windows uniquement).

## Tests

Depuis `CodeWashGame/` : `npm test`, ou `npm run test:coverage` pour la couverture.

## Structure

```
.
├── README.md
├── .github/workflows/   CI (ci.yml)
└── CodeWashGame/        code du jeu
    ├── src/             code React
    ├── tests/           tests Vitest
    ├── public/          fichiers statiques (images et sons non publiés)
    ├── electron/        fenêtre Electron
    └── docs/            documentation d'origine
```
