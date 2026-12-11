// Tests de caractérisation du combat, de la date de connexion et du micro (zone B).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.2.
// La logique est dans App.jsx : on affiche le jeu entier.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderApp, seedStorage, readStorage } from '../helpers/renderApp.jsx';
import {
  calculateDamage,
  calculateMobHealth,
} from '../../src/utils/gameUtils.js';
import { getDefaultStats } from '../../src/utils/achievementUtils.js';

// Faux micro : garde la dernière reconnaissance créée par le jeu.
let lastRecognition;

class FakeSpeechRecognition {
  constructor() {
    lastRecognition = this;
  }
  start() {}
  stop() {}
}

const startReadingBattle = () => fireEvent.click(screen.getByText('Enchant!'));
const hitWithSkip = () =>
  fireEvent.click(screen.getByText('Skip / Manual Success'));
const savedReading = () => readStorage('heroSkills_v23_p1').skills.reading;

// Après un coup, le jeu lance des minuteurs (succès, animations).
// Avec de faux minuteurs, ils sont jetés à la fin du test au lieu de partir après.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  lastRecognition = null;
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Coup réussi (handleSuccessHit)', () => {
  it('B-05 : un coup enlève les dégâts au mob et donne de l’XP', () => {
    renderApp();
    startReadingBattle();
    hitWithSkip();

    const damage = calculateDamage(1, 1);

    // Comportement actuel : les 360 lignes de handleSuccessHit, vues de l'extérieur.
    expect(screen.getByText(`-${damage}`)).toBeInTheDocument();
    expect(savedReading().mobHealth).toBe(calculateMobHealth(1) - damage);
    expect(savedReading().xp).toBeGreaterThan(0);
    expect(savedReading().level).toBe(1);
  });

  it('B-05 : le dernier coup bat le mob, le compte dans les stats et en fait venir un autre', () => {
    seedStorage({
      currentProfile_v1: '1',
      heroSkills_v23_p1: {
        skills: { reading: { mobHealth: 1, currentMob: 'Zombie' } },
        theme: 'minecraft',
        stats: getDefaultStats(),
      },
    });

    renderApp();
    startReadingBattle();
    hitWithSkip();

    const save = readStorage('heroSkills_v23_p1');

    expect(save.stats.totalMobsDefeated).toBe(1);
    expect(save.stats.uniqueMobsDefeated).toEqual(['Zombie']);
    expect(save.skills.reading.currentMob).not.toBe('Zombie');
    expect(save.skills.reading.mobHealth).toBe(calculateMobHealth(1));
  });
});

describe('Date de connexion', () => {
  it('B-06 : à 0 h 30 en France, le jour enregistré est la veille (heure UTC)', () => {
    vi.setSystemTime(new Date('2026-03-10T00:30:00+01:00'));

    renderApp();

    // Comportement actuel, bug B-06 : toISOString() donne la date UTC, ici le 9 mars.
    expect(readStorage('heroSkills_v23_p1').stats.loginDates).toEqual([
      '2026-03-09',
    ]);
  });
});

describe('Micro', () => {
  it('B-15 : sans webkitSpeechRecognition, le micro n’est pas disponible', () => {
    vi.stubGlobal('SpeechRecognition', FakeSpeechRecognition);

    renderApp();
    startReadingBattle();
    fireEvent.click(screen.getByText('Tap to Speak'));

    // Comportement actuel, dette B-15 : seule la version préfixée (Chrome, Electron) est utilisée,
    // la version standard SpeechRecognition est ignorée.
    expect(lastRecognition).toBeNull();
    expect(screen.getByText('Mic not available')).toBeInTheDocument();
  });

  it('B-15 : le micro démarre avec le combat, en anglais, et écrit dans la console', () => {
    vi.stubGlobal('webkitSpeechRecognition', FakeSpeechRecognition);

    renderApp();
    startReadingBattle();

    // Comportement actuel, dette B-15 : langue fixée dans App.jsx, logs laissés.
    expect(lastRecognition.lang).toBe('en-US');
    expect(lastRecognition.continuous).toBe(true);
    expect(console.log).toHaveBeenCalledWith(
      '[Speech Recognition] Initializing for skill:',
      'reading',
    );
  });
});
