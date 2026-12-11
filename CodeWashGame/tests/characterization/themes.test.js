// Tests de caractérisation des thèmes (zone A).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.1.
// Pas besoin d'afficher le jeu : on lit directement les données des thèmes.

import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEME_CONFIG, THEMES_LIST } from '../../src/constants/gameData.jsx';
import { hasAssets } from '../helpers/hasAssets.js';

// Dossier CodeWashGame/, deux niveaux au-dessus de ce fichier.
const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const projectFile = (path) => resolve(projectDir, path);

// Les images sont servies depuis public/ : 'assets/x.png' correspond à public/assets/x.png.
const imageExists = (path) => existsSync(projectFile(`public/${path}`));

// Extrait le chemin d'un fond écrit en CSS : url('assets/x.png') donne assets/x.png.
const backgroundPath = (theme) =>
  theme.style.backgroundImage.match(/url\('(.+)'\)/)[1];

describe('Description des thèmes', () => {
  it('A-11 : chaque thème est décrit dans deux listes qu’il faut garder alignées', () => {
    const idsInConfig = Object.keys(THEME_CONFIG);
    const idsInMenu = THEMES_LIST.map((theme) => theme.id);

    // Aujourd'hui les deux listes ont les mêmes thèmes, mais rien ne les relie.
    expect(idsInMenu).toEqual(idsInConfig);
    // Elles se contredisent déjà sur l'image de Spy : spy.png dans le menu, le fond Minecraft en jeu.
    expect(THEMES_LIST.find((theme) => theme.id === 'spy').img).toBe(
      'assets/themes/spy.png',
    );
    expect(backgroundPath(THEME_CONFIG.spy)).toBe(
      'assets/themes/minecraft.png',
    );
  });

  it.skipIf(!hasAssets)('A-12 : 4 images de thème n’existent pas', () => {
    const missing = Object.values(THEME_CONFIG)
      .flatMap((theme) => [
        theme.assets.logo,
        theme.assets.cardBack,
        backgroundPath(theme),
      ])
      .filter((path) => !imageExists(path));

    // Comportement actuel, bug A-12.
    expect(missing).toEqual([
      'assets/themes/kpop_memorycard.jpg',
      'assets/themes/pokemon_memorycard.jpg',
      'assets/themes/spy_logo.png',
      'assets/themes/spy_memorycard.jpg',
    ]);
  });

  it('A-13 : seul Minecraft est un thème complet', () => {
    const themesWithMobs = Object.keys(THEME_CONFIG).filter(
      (id) => Object.keys(THEME_CONFIG[id].assets.mobs).length > 0,
    );

    // Comportement actuel, bug A-13 : les autres thèmes n'ont aucun mob,
    // K-Pop et Pokemon portent des noms de skills sci-fi et fantasy.
    expect(themesWithMobs).toEqual(['minecraft']);
    expect(THEME_CONFIG.kpop.skills.reading.name).toBe('Decryption');
    expect(THEME_CONFIG.pokemon.skills.reading.name).toBe('Spellcasting');
    expect(backgroundPath(THEME_CONFIG.spy)).toBe(
      'assets/themes/minecraft.png',
    );
  });
});

describe('Ressources externes', () => {
  it('A-15 : la police est chargée depuis internet', () => {
    const googleFont =
      "@import url('https://fonts.googleapis.com/css2?family=VT323&display=swap')";

    // Comportement actuel, bug A-15 : sans connexion, la police VT323 ne s'affiche pas.
    expect(readFileSync(projectFile('src/index.css'), 'utf8')).toContain(
      googleFont,
    );
    expect(
      readFileSync(projectFile('src/components/ui/GlobalStyles.jsx'), 'utf8'),
    ).toContain(googleFont);
  });
});
