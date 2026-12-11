// Tests du module de sauvegarde (A-03).
// Les noms de clés sont figés : ils doivent rester ceux des sauvegardes existantes.
// Les lectures reçoivent un faux stockage en mémoire, sans navigateur ni affichage du jeu.

import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  LEGACY_SKILLS_KEY,
  CURRENT_PROFILE_KEY,
  PROFILE_NAMES_KEY,
  PARENT_STATUS_KEY,
  getStorageKey,
  getBorderEffectKey,
  getBorderColorKey,
  loadSkills,
  loadTheme,
  loadStats,
  loadProfileStats,
  saveGame,
  saveBorder,
  loadCurrentProfile,
  loadProfileNames,
  loadParentStatus,
  loadBorderEffect,
  loadBorderColor,
  resetProfile,
} from '../../src/utils/save.js';
import { getDefaultStats } from '../../src/utils/achievementUtils.js';
import { fakeStorage } from '../helpers/fakeStorage.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Noms des clés de sauvegarde', () => {
  it('garde les clés communes à tous les profils', () => {
    expect(LEGACY_SKILLS_KEY).toBe('heroSkills_v23');
    expect(CURRENT_PROFILE_KEY).toBe('currentProfile_v1');
    expect(PROFILE_NAMES_KEY).toBe('heroProfileNames_v1');
    expect(PARENT_STATUS_KEY).toBe('heroParentStatus_v1');
  });

  it('garde les clés propres à chaque profil', () => {
    expect(getStorageKey(2)).toBe('heroSkills_v23_p2');
    expect(getBorderEffectKey(2)).toBe('borderEffect_p2');
    expect(getBorderColorKey(2)).toBe('borderColor_p2');
  });
});

describe('Lecture des compétences (loadSkills)', () => {
  it('sans sauvegarde, crée chaque compétence au niveau 1', () => {
    const skills = loadSkills(2, fakeStorage());

    expect(Object.keys(skills)).toEqual([
      'reading',
      'math',
      'writing',
      'cleaning',
      'memory',
      'patterns',
    ]);
    expect(skills.math.level).toBe(1);
    expect(skills.math.difficulty).toBe(1);
    expect(skills.math.earnedBadges).toEqual([]);
  });

  it('reprend les valeurs sauvegardées', () => {
    const storage = fakeStorage({
      heroSkills_v23_p2: { skills: { math: { level: 12, difficulty: 3 } } },
    });

    const skills = loadSkills(2, storage);

    expect(skills.math.level).toBe(12);
    expect(skills.math.difficulty).toBe(3);
    expect(skills.reading.level).toBe(1);
  });

  it('lit l’ancienne clé en secours pour le profil 1 seulement', () => {
    const storage = fakeStorage({
      heroSkills_v23: { skills: { math: { level: 7 } } },
    });

    expect(loadSkills(1, storage).math.level).toBe(7);
    expect(loadSkills(2, storage).math.level).toBe(1);
  });

  it('complète une ancienne sauvegarde sans le champ skills et sans les champs récents', () => {
    const storage = fakeStorage({
      heroSkills_v23_p2: {
        oldSkill: { level: 4 },
        memory: { memoryMob: null },
        patterns: { patternMob: null, patternMobAura: null },
        reading: {
          readingMob: null,
          readingMobAura: null,
          currentMiniboss: null,
          currentBoss: null,
          currentMinibossAura: null,
          currentBossAura: null,
        },
        math: { mathMob: null, mathMobAura: null },
        writing: { writingMob: null, writingMobAura: null },
      },
    });

    const skills = loadSkills(2, storage);

    expect(skills.oldSkill).toEqual({
      level: 4,
      difficulty: 1,
      earnedBadges: [],
      mobHealth: expect.any(Number),
      mobMaxHealth: expect.any(Number),
      lostLevel: false,
      recoveryDifficulty: null,
      currentMiniboss: expect.anything(),
      currentBoss: expect.anything(),
      currentMinibossAura: expect.anything(),
      currentBossAura: expect.anything(),
    });
    expect(skills.memory.memoryMob).toBeTruthy();
    expect(skills.patterns.patternMob).toBeTruthy();
    expect(skills.patterns.patternMobAura).toBeTruthy();
    expect(skills.reading.readingMob).toBeTruthy();
    expect(skills.reading.readingMobAura).toBeTruthy();
    expect(skills.reading.currentMiniboss).toBeTruthy();
    expect(skills.reading.currentBoss).toBeTruthy();
    expect(skills.reading.currentMinibossAura).toBeTruthy();
    expect(skills.reading.currentBossAura).toBeTruthy();
    expect(skills.math.mathMob).toBeTruthy();
    expect(skills.math.mathMobAura).toBeTruthy();
    expect(skills.writing.writingMob).toBeTruthy();
    expect(skills.writing.writingMobAura).toBeTruthy();
  });

  it('une sauvegarde illisible donne des compétences neuves et un avertissement', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const skills = loadSkills(
      2,
      fakeStorage({ heroSkills_v23_p2: '{pas du json' }),
    );

    expect(skills.math.level).toBe(1);
    expect(warn).toHaveBeenCalledWith(
      'Failed to parse saved skills:',
      expect.any(SyntaxError),
    );
  });
});

describe('Lecture du thème (loadTheme)', () => {
  it('reprend le thème sauvegardé', () => {
    const storage = fakeStorage({ heroSkills_v23_p2: { theme: 'spy' } });

    expect(loadTheme(2, storage)).toBe('spy');
  });

  it('sans thème sauvegardé, prend minecraft', () => {
    const storage = fakeStorage({ heroSkills_v23_p2: { skills: {} } });

    expect(loadTheme(2, storage)).toBe('minecraft');
  });

  it('lit l’ancienne clé en secours pour le profil 1', () => {
    const storage = fakeStorage({ heroSkills_v23: { theme: 'kpop' } });

    expect(loadTheme(1, storage)).toBe('kpop');
  });

  it('sans sauvegarde, prend minecraft avec un avertissement (A-21)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(loadTheme(2, fakeStorage())).toBe('minecraft');
    expect(warn).toHaveBeenCalledWith(
      'Failed to parse theme:',
      expect.any(TypeError),
    );
  });
});

describe('Lecture des stats (loadStats)', () => {
  it('complète les stats sauvegardées avec les valeurs par défaut', () => {
    const storage = fakeStorage({
      heroSkills_v23_p2: { stats: { totalMobsDefeated: 3 } },
    });

    const stats = loadStats(2, storage);

    expect(stats.totalMobsDefeated).toBe(3);
    expect(stats.totalDeaths).toBe(0);
  });

  it('sans stats sauvegardées, donne les valeurs par défaut', () => {
    const storage = fakeStorage({ heroSkills_v23_p2: { skills: {} } });

    expect(loadStats(2, storage)).toEqual(getDefaultStats());
  });

  it('lit l’ancienne clé en secours pour le profil 1', () => {
    const storage = fakeStorage({
      heroSkills_v23: { stats: { totalDeaths: 5 } },
    });

    expect(loadStats(1, storage).totalDeaths).toBe(5);
  });

  it('sans sauvegarde, donne les valeurs par défaut avec un avertissement (A-21)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(loadStats(2, fakeStorage())).toEqual(getDefaultStats());
    expect(warn).toHaveBeenCalledWith(
      'Failed to parse stats:',
      expect.any(TypeError),
    );
  });
});

describe('Résumé d’un profil sauvegardé (loadProfileStats)', () => {
  it('sans sauvegarde, renvoie null', () => {
    expect(loadProfileStats(2, fakeStorage())).toBeNull();
  });

  it('additionne les niveaux et garde le plus haut', () => {
    const storage = fakeStorage({
      heroSkills_v23_p2: {
        skills: { math: { level: 5 }, reading: { level: 2 }, writing: null },
        theme: 'spy',
      },
    });

    expect(loadProfileStats(2, storage)).toEqual({
      totalLevel: 7,
      highestLevel: 5,
      skills: { math: { level: 5 }, reading: { level: 2 }, writing: null },
      theme: 'spy',
    });
  });

  it('lit une ancienne sauvegarde sans le champ skills, profil 1 en secours', () => {
    const storage = fakeStorage({ heroSkills_v23: { math: { level: 3 } } });

    expect(loadProfileStats(1, storage)).toMatchObject({
      totalLevel: 3,
      highestLevel: 3,
      theme: 'minecraft',
    });
  });

  it('une sauvegarde illisible renvoie null avec un avertissement', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(
      loadProfileStats(2, fakeStorage({ heroSkills_v23_p2: '{pas du json' })),
    ).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      'Failed to parse profile stats:',
      expect.any(SyntaxError),
    );
  });
});

describe('Écriture de la partie (saveGame)', () => {
  it('écrit le profil courant et les données communes, au format actuel', () => {
    const storage = fakeStorage();

    saveGame(
      {
        currentProfile: 2,
        skills: { math: { level: 5 } },
        theme: 'spy',
        stats: { totalDeaths: 1 },
        profileNames: { 1: 'Player 1', 2: 'Alex', 3: 'Player 3' },
        parentStatus: { 1: false, 2: true, 3: false },
      },
      storage,
    );

    expect(storage.data).toEqual({
      heroSkills_v23_p2:
        '{"skills":{"math":{"level":5}},"theme":"spy","stats":{"totalDeaths":1}}',
      currentProfile_v1: '2',
      heroProfileNames_v1: '{"1":"Player 1","2":"Alex","3":"Player 3"}',
      heroParentStatus_v1: '{"1":false,"2":true,"3":false}',
    });
  });

  it('ce qui est écrit se relit avec les fonctions de lecture', () => {
    const storage = fakeStorage();

    saveGame(
      {
        currentProfile: 3,
        skills: { math: { level: 9 } },
        theme: 'kpop',
        stats: { totalMobsDefeated: 4 },
        profileNames: {},
        parentStatus: {},
      },
      storage,
    );

    expect(loadSkills(3, storage).math.level).toBe(9);
    expect(loadTheme(3, storage)).toBe('kpop');
    expect(loadStats(3, storage).totalMobsDefeated).toBe(4);
  });
});

describe('Écriture de la bordure (saveBorder)', () => {
  it('écrit l’effet et la couleur sous les clés du profil', () => {
    const storage = fakeStorage();

    saveBorder(2, 'Gold', '#FFD700', storage);

    expect(storage.data).toEqual({
      borderEffect_p2: 'Gold',
      borderColor_p2: '#FFD700',
    });
  });
});

describe('Lectures du lancement', () => {
  it('sans sauvegarde, donne les valeurs de départ', () => {
    const storage = fakeStorage();

    expect(loadCurrentProfile(storage)).toBe(1);
    expect(loadProfileNames(storage)).toEqual({
      1: 'Player 1',
      2: 'Player 2',
      3: 'Player 3',
    });
    expect(loadParentStatus(storage)).toEqual({ 1: false, 2: false, 3: false });
    expect(loadBorderEffect(2, storage)).toBe('solid');
    expect(loadBorderColor(2, storage)).toBe('#FFD700');
  });

  it('reprend les valeurs sauvegardées', () => {
    const storage = fakeStorage({
      currentProfile_v1: '3',
      heroProfileNames_v1: { 1: 'Alex', 2: 'Player 2', 3: 'Player 3' },
      heroParentStatus_v1: { 1: true, 2: false, 3: false },
      borderEffect_p2: 'Gold',
      borderColor_p2: '#FF0000',
    });

    expect(loadCurrentProfile(storage)).toBe(3);
    expect(loadProfileNames(storage)[1]).toBe('Alex');
    expect(loadParentStatus(storage)[1]).toBe(true);
    expect(loadBorderEffect(2, storage)).toBe('Gold');
    expect(loadBorderColor(2, storage)).toBe('#FF0000');
  });

  it('des noms ou un statut parent illisibles font une erreur (A-06)', () => {
    const storage = fakeStorage({
      heroProfileNames_v1: '{pas du json',
      heroParentStatus_v1: '{pas du json',
    });

    expect(() => loadProfileNames(storage)).toThrow(SyntaxError);
    expect(() => loadParentStatus(storage)).toThrow(SyntaxError);
  });
});

describe('Remise à zéro d’un profil (resetProfile)', () => {
  it('efface la partie du profil, son statut parent et son nom, sans toucher aux autres', () => {
    const storage = fakeStorage({
      heroSkills_v23_p2: { skills: {} },
      heroSkills_v23_p3: { skills: {} },
      heroParentStatus_v1: { 1: true, 2: true, 3: true },
      heroProfileNames_v1: { 1: 'Ana', 2: 'Alex', 3: 'Léo' },
      borderEffect_p2: 'Gold',
    });

    resetProfile(2, storage);

    expect(storage.data).toEqual({
      heroSkills_v23_p3: '{"skills":{}}',
      heroParentStatus_v1: '{"1":true,"2":false,"3":true}',
      heroProfileNames_v1: '{"1":"Ana","2":"Player 2","3":"Léo"}',
      // Comportement actuel, A-07 : la bordure du profil remis à zéro reste.
      borderEffect_p2: 'Gold',
    });
  });

  it('pour le profil 1, efface aussi l’ancienne clé', () => {
    const storage = fakeStorage({
      heroSkills_v23: { skills: {} },
      heroSkills_v23_p1: { skills: {} },
    });

    resetProfile(1, storage);

    expect(storage.getItem('heroSkills_v23')).toBeNull();
    expect(storage.getItem('heroSkills_v23_p1')).toBeNull();
  });

  it('sans noms ni statut sauvegardés, part des valeurs de départ', () => {
    const storage = fakeStorage();

    resetProfile(3, storage);

    expect(storage.data).toEqual({
      heroParentStatus_v1: '{"1":false,"2":false,"3":false}',
      heroProfileNames_v1: '{"1":"Player 1","2":"Player 2","3":"Player 3"}',
    });
  });
});
