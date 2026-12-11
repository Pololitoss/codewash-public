// Tests de caractérisation des succès (zone B).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.2.
// On vérifie la règle de chaque succès, puis ce que le jeu enregistre vraiment pendant un combat.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderApp, seedStorage, readStorage } from '../helpers/renderApp.jsx';
import { ACHIEVEMENTS } from '../../src/constants/achievements.js';
import { getDefaultStats } from '../../src/utils/achievementUtils.js';
import { calculateXPToLevel } from '../../src/utils/gameUtils.js';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../src');

// Contenu de tous les fichiers .js et .jsx de src/.
const allSourceFiles = () =>
  readdirSync(srcDir, { recursive: true })
    .filter((file) => /\.jsx?$/.test(file))
    .map((file) => ({
      file,
      content: readFileSync(resolve(srcDir, file), 'utf8'),
    }));

// Lance un combat de lecture (la carte au centre au lancement) et donne un coup
// avec le bouton "Skip / Manual Success". Dans les tests, le mob n'a qu'un point de vie.
const winReadingBattle = () => {
  fireEvent.click(screen.getByText('Enchant!'));
  fireEvent.click(screen.getByText('Skip / Manual Success'));
};

// Après un combat, le jeu lance des minuteurs (succès, animations).
// Avec de faux minuteurs, ils sont jetés à la fin du test au lieu de partir après.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Full Set', () => {
  it('B-07 : la règle demande 8 badges sur un skill', () => {
    const sevenBadges = { reading: { earnedBadges: [1, 2, 3, 4, 5, 6, 7] } };
    const eightBadges = { reading: { earnedBadges: [1, 2, 3, 4, 5, 6, 7, 8] } };

    expect(ACHIEVEMENTS.full_set.checkUnlock({}, sevenBadges)).toBe(false);
    expect(ACHIEVEMENTS.full_set.checkUnlock({}, eightBadges)).toBe(true);
  });

  it('B-07 : battre le boss du niveau 160 ne donne pas le 8e badge', () => {
    seedStorage({
      currentProfile_v1: '1',
      heroSkills_v23_p1: {
        skills: {
          reading: {
            level: 160,
            difficulty: 7,
            xp: calculateXPToLevel(7, 160),
            earnedBadges: [1, 2, 3, 4, 5, 6, 7],
            mobHealth: 1,
          },
        },
        theme: 'minecraft',
        stats: getDefaultStats(),
      },
    });

    renderApp();
    winReadingBattle();

    const reading = readStorage('heroSkills_v23_p1').skills.reading;

    // Comportement actuel, bug B-07 : le badge 8 est refusé par newTier <= 7.
    expect(reading.level).toBeGreaterThan(160);
    expect(reading.earnedBadges).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});

describe('Perfectionist', () => {
  it('B-08 : la règle demande au moins un Memory parfait', () => {
    expect(
      ACHIEVEMENTS.perfectionist.checkUnlock({ perfectMemoryGames: 0 }),
    ).toBe(false);
    expect(
      ACHIEVEMENTS.perfectionist.checkUnlock({ perfectMemoryGames: 1 }),
    ).toBe(true);
  });

  it('B-08 : aucun fichier n’augmente perfectMemoryGames', () => {
    const files = allSourceFiles()
      .filter(({ content }) => content.includes('perfectMemoryGames'))
      .map(({ file }) => file);

    // Comportement actuel, bug B-08 : le compteur est créé à 0 et lu, jamais modifié.
    expect(files.sort()).toEqual([
      'constants/achievements.js',
      'utils/achievementUtils.js',
    ]);
    expect(getDefaultStats().perfectMemoryGames).toBe(0);
  });
});

describe('Speed Demon', () => {
  it('B-09 : la règle demande 10 combats dans la session', () => {
    expect(
      ACHIEVEMENTS.speed_demon.checkUnlock({ battlesThisSession: 9 }),
    ).toBe(false);
    expect(
      ACHIEVEMENTS.speed_demon.checkUnlock({ battlesThisSession: 10 }),
    ).toBe(true);
  });

  it('B-09 : le compteur de session est sauvegardé et repart de l’ancienne valeur', () => {
    seedStorage({
      currentProfile_v1: '1',
      heroSkills_v23_p1: {
        skills: { reading: { mobHealth: 1 } },
        theme: 'minecraft',
        stats: { ...getDefaultStats(), battlesThisSession: 9 },
      },
    });

    const { unmount } = renderApp();
    winReadingBattle();
    unmount();
    renderApp();

    // Comportement actuel, bug B-09 : une nouvelle session reprend à 10 au lieu de 0.
    expect(readStorage('heroSkills_v23_p1').stats.battlesThisSession).toBe(10);
  });
});
