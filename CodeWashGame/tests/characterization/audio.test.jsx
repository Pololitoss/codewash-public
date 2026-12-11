// Tests de caractérisation de l'audio (zone B).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.2.
// Le faux Audio garde la liste des sons créés : on regarde quel fichier le jeu essaie de lire.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createdAudios, stubAudio } from '../helpers/fakeAudio.js';
import { renderSkillCard } from '../helpers/renderSkillCard.jsx';
import {
  playActionCardLeft,
  playActionCardRight,
  playClick,
  playDeath,
  playFail,
  playLevelUp,
  playNotification,
  playSuccessfulHit,
  playSound,
  playMobHurt,
  getBGMManager,
  setSfxVolume,
  getSfxVolume,
} from '../../src/utils/soundManager.js';
import {
  BASE_ASSETS,
  HOSTILE_MOBS,
  BOSS_MOBS,
  MINIBOSS_MOBS,
  THEME_CONFIG,
} from '../../src/constants/gameData.jsx';
import { hasAssets } from '../helpers/hasAssets.js';

// Dossier CodeWashGame/, deux niveaux au-dessus de ce fichier.
const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const projectFile = (path) => resolve(projectDir, path);

// Les sons sont servis depuis public/ : 'assets/x.wav' correspond à public/assets/x.wav.
const soundExists = (path) => existsSync(projectFile(`public/${path}`));

// Compte combien de fois un texte apparaît dans un fichier.
// Couper le fichier sur ce texte donne un morceau de plus que le nombre de fois où il apparaît.
const countInFile = (path, text) => {
  const content = readFileSync(projectFile(path), 'utf8');
  return content.split(text).length - 1;
};

beforeEach(() => {
  stubAudio();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Chemins des sons', () => {
  it.skipIf(!hasAssets)(
    'B-10 : les sons de l’interface sont trouvés dans sounds/ui/',
    () => {
      playClick();

      // B-10 corrigé : les fichiers ont été remontés de sounds/ui/ui/ à sounds/ui/.
      expect(createdAudios[0].src).toBe('assets/sounds/ui/click.wav');
      expect(soundExists('assets/sounds/ui/click.wav')).toBe(true);
    },
  );

  it.skipIf(!hasAssets)(
    'B-10 : les sons des mobs sont trouvés dans sounds/mob/',
    () => {
      playMobHurt('Zombie');

      // B-10 corrigé : les dossiers ont été remontés de sounds/mob/mob/ à sounds/mob/.
      expect(createdAudios[0].src).toBe('assets/sounds/mob/zombie/hurt.wav');
      expect(soundExists('assets/sounds/mob/zombie/hurt.wav')).toBe(true);
    },
  );

  it.skipIf(!hasAssets)(
    'B-10 : les sons de paire trouvée et ratée existent',
    () => {
      // B-10 corrigé : match et mismatch utilisent des sons qui existent déjà.
      expect(BASE_ASSETS.audio.match).toBe(
        'assets/sounds/ui/successful_hit.wav',
      );
      expect(BASE_ASSETS.audio.mismatch).toBe('assets/sounds/ui/fail.wav');
      expect(soundExists(BASE_ASSETS.audio.match)).toBe(true);
      expect(soundExists(BASE_ASSETS.audio.mismatch)).toBe(true);
    },
  );

  it.skipIf(!hasAssets)('B-10 : tous les sons de l’interface existent', () => {
    const uiSounds = [
      playActionCardLeft,
      playActionCardRight,
      playClick,
      playDeath,
      playFail,
      playLevelUp,
      playNotification,
      playSuccessfulHit,
    ];

    for (const playUi of uiSounds) {
      playUi();
    }

    const missing = createdAudios.filter((audio) => !soundExists(audio.src));
    expect(createdAudios).toHaveLength(8);
    expect(missing).toEqual([]);
  });

  it.skipIf(!hasAssets)(
    'B-10 : la musique et les notes du Simon existent',
    () => {
      expect(getBGMManager().tracks.every(soundExists)).toBe(true);
      expect(soundExists('assets/sounds/axolotl/c4.wav')).toBe(true);
    },
  );
});

describe('Erreurs audio', () => {
  // Laisse le temps à la promesse de play() d'échouer.
  const waitForPlay = () => new Promise((resolve) => setTimeout(resolve, 0));

  it('B-11 : un son qui ne se lit pas écrit un avertissement avec son chemin', async () => {
    stubAudio({ failing: true });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    playClick();
    await waitForPlay();

    // B-11 corrigé : l'erreur n'est plus avalée par .catch(() => {}).
    expect(warn).toHaveBeenCalledWith(
      '[Sound] Cannot play assets/sounds/ui/click.wav:',
      expect.any(Error),
    );
  });

  it('B-11 : une musique qui ne se lit pas est aussi signalée, au début et au morceau suivant', async () => {
    stubAudio({ failing: true });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const music = getBGMManager();

    music.play();
    music.playNextTrack();
    await waitForPlay();

    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('B-11 : un son qui se lit bien n’écrit rien', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    playSound(new Audio('assets/sounds/axolotl/c4.wav'));
    await waitForPlay();

    expect(warn).not.toHaveBeenCalled();
  });

  it('B-11 : plus aucune erreur de lecture n’est ignorée dans le code', () => {
    expect(countInFile('src/utils/soundManager.js', '.catch(() => {})')).toBe(
      0,
    );
    expect(
      countInFile('src/components/skills/SkillCard.jsx', '.catch(() => {})'),
    ).toBe(0);
  });
});

describe('Sons créés par SkillCard', () => {
  it('B-12 : une mauvaise réponse crée elle-même son Audio, sans passer par soundManager', () => {
    setSfxVolume(0.7);
    renderSkillCard('math', {
      challenge: { type: 'math', question: '2 + 3', answer: 5 },
    });

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '4' } });

    // Comportement actuel, dette B-12 : chemin et volume choisis dans le composant.
    expect(createdAudios.map((audio) => audio.src)).toContain(
      BASE_ASSETS.audio.mismatch,
    );
    expect(
      createdAudios.find((audio) => audio.src === BASE_ASSETS.audio.mismatch)
        .volume,
    ).toBe(0.7);
    setSfxVolume(0.5);
  });

  it('B-12 : une mauvaise paire du Memory crée elle-même le son raté', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    renderSkillCard('memory');
    const cards = [...document.body.querySelectorAll('img')].filter((img) =>
      img.getAttribute('src').startsWith('assets/mobs/friendly'),
    );

    // Sans mélange, les cartes sont A B C A B C : les cartes 0 et 1 sont différentes.
    fireEvent.click(cards[0]);
    fireEvent.click(cards[1]);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(createdAudios.map((audio) => audio.src)).toContain(
      BASE_ASSETS.audio.mismatch,
    );
  });

  it('B-12 : une erreur au Simon crée elle-même le son raté', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    renderSkillCard('patterns');

    // Avec Math.random à 0, la séquence commence par Pink : Cyan est une erreur.
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    fireEvent.click(screen.getByRole('img', { name: 'Cyan' }));

    expect(createdAudios.map((audio) => audio.src)).toContain(
      BASE_ASSETS.audio.mismatch,
    );
  });

  it('B-12 : SkillCard crée des Audio à 6 endroits', () => {
    expect(
      countInFile('src/components/skills/SkillCard.jsx', 'new Audio('),
    ).toBe(6);
  });
});

describe('Variables globales', () => {
  it('B-13 : le volume des effets est une variable partagée par tout le module', () => {
    expect(getSfxVolume()).toBe(0.5);

    setSfxVolume(0.9);
    playClick();

    // Comportement actuel, dette B-13 : la valeur reste pour tous les fichiers et tous les tests
    // suivants. Il faut la remettre à la main.
    expect(getSfxVolume()).toBe(0.9);
    expect(createdAudios[0].volume).toBe(0.9);
    setSfxVolume(0.5);
  });

  it('B-13 : le lecteur de musique est un objet unique, toujours le même', () => {
    expect(getBGMManager()).toBe(getBGMManager());
  });
});

describe('Sons et thèmes', () => {
  it('B-14 : les thèmes n’ont aucune entrée pour la musique ou les sons', () => {
    const soundKeys = Object.values(THEME_CONFIG)
      .flatMap((theme) => [...Object.keys(theme), ...Object.keys(theme.assets)])
      .filter((key) => /sound|audio|music|bgm/i.test(key));

    // Comportement actuel, dette B-14 : la musique et les sons sont écrits en dur pour Minecraft.
    expect(soundKeys).toEqual([]);
  });

  it.skipIf(!hasAssets)(
    'B-14 : 9 mobs combattus n’ont pas de son de coup',
    () => {
      const fightMobs = [
        ...Object.keys(HOSTILE_MOBS),
        ...Object.keys(BOSS_MOBS),
        ...Object.keys(MINIBOSS_MOBS),
      ];
      const silent = [];

      for (const mob of fightMobs) {
        createdAudios.length = 0;
        playMobHurt(mob);

        if (createdAudios.length === 0) {
          silent.push(mob);
        } else if (!soundExists(createdAudios[0].src)) {
          silent.push(mob);
        }
      }

      // Comportement actuel, dette B-14 : absents de la table (Bogged, Breeze, Parched, Herobrine),
      // dossier inexistant (Witch, Warden, Creaking), pas de hurt.wav (Spider, Phantom).
      expect(silent.sort()).toEqual([
        'Bogged',
        'Breeze',
        'Creaking',
        'Herobrine',
        'Parched',
        'Phantom',
        'Spider',
        'Warden',
        'Witch',
      ]);
    },
  );
});
