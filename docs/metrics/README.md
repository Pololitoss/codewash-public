# Métriques

Mesures de la qualité du code de `CodeWashGame/src/`, prises avant tout refactor (`baseline/`) puis après chaque refactor important.

## Reproduire les mesures

```bash
brew install cloc jq          # une seule fois (Linux : apt install cloc jq)
./scripts/install.sh
./scripts/metrics.sh baseline # ou un autre nom, par exemple after-phase4
```

Le script écrit dans `docs/metrics/<nom>/` un résumé lisible (`.txt`) et le rapport brut de l'outil (`.json`) :

| Fichiers | Mesure | Outil |
|---|---|---|
| `sizes.txt` | lignes de code par fichier | cloc 2.12 |
| `complexity.txt`, `complexity.json` | complexité cyclomatique de chaque fonction | ESLint 9, règle `complexity` |
| `duplication.txt`, `duplication.json` | code dupliqué (blocs de 50 tokens ou plus) | jscpd 4.3.0 |

Dans `complexity.json`, les chemins sont rendus relatifs à `CodeWashGame/` et le code source de chaque fichier (champ `source`) est retiré.

## Référence (19/11/2026, avant tout refactor)

| Mesure | Valeur |
|---|---|
| Couverture de tests | 0 % (aucun test) |
| Lignes de code | 5 752 dans 24 fichiers |
| Plus gros fichiers | `App.jsx` 1 210, `GlobalStyles.jsx` 1 169, `SkillCard.jsx` 648 |
| Fonctions | 396, complexité moyenne 2,8 |
| Complexité maximale | 107 (`SkillCard.jsx:65`) |
| Fonctions de complexité > 10 / > 20 | 14 / 5 |
| Duplication | 5,95 % (324 lignes, 9 clones) |

Points marquants :
- `SkillCard.jsx:65` a une complexité de 107 : c'est le point le plus risqué du projet ;
- 257 des 324 lignes dupliquées viennent de `MenuDrawer_old.jsx`, une copie morte de `MenuDrawer.jsx` jamais importée ;
- `CosmeticsDrawer.jsx` se duplique lui-même (3 clones).

Repères pour la complexité : 1 à 10 simple, 11 à 20 complexe, plus de 20 à couvrir de tests avant d'y toucher.
