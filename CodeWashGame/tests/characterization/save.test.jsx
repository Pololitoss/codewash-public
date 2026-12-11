// Tests de caractérisation de la sauvegarde (zone A).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.1.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderApp, seedStorage, readStorage } from '../helpers/renderApp.jsx';

// Sans sauvegarde, le jeu écrit des avertissements dans la console (A-21).
// On les rend muets ici pour garder une sortie lisible ; A-21 les vérifie à part.
let warn;

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Changement de profil', () => {
  it('A-01 : chaque profil garde ses propres stats', () => {
    seedStorage({
      currentProfile_v1: '1',
      heroSkills_v23_p1: {
        skills: {},
        theme: 'minecraft',
        stats: { totalMobsDefeated: 10 },
      },
      heroSkills_v23_p2: {
        skills: {},
        theme: 'minecraft',
        stats: { totalMobsDefeated: 3 },
      },
    });

    renderApp();
    fireEvent.click(screen.getByText('Player 2,'));

    const saveP1 = readStorage('heroSkills_v23_p1');
    const saveP2 = readStorage('heroSkills_v23_p2');

    // Non-régression A-01 (corrigé) : avant, le profil 2 recevait les 10 du profil 1.
    expect(saveP2.stats.totalMobsDefeated).toBe(3);
    expect(saveP1.stats.totalMobsDefeated).toBe(10);
  });
  it("A-02 : le nouveau profil reçoit la bordure de l'ancien", () => {
    seedStorage({
      currentProfile_v1: '1',
      borderEffect_p1: 'Gold',
      borderEffect_p2: 'solid',
    });
    renderApp();
    fireEvent.click(screen.getByText('Player 2,'));

    const borderP2 = localStorage.getItem('borderEffect_p2');

    // Comportement actuel, bug A-02 : le profil 2 devrait garder 'solid'.
    expect(borderP2).toBe('Gold');
  });
});

describe('Sauvegarde abîmée', () => {
  it('A-05 : une sauvegarde illisible est remplacée par un profil vide, sans message', () => {
    seedStorage({
      currentProfile_v1: '1',
      heroSkills_v23_p1: '{pas du json',
    });

    renderApp();

    const saveP1 = readStorage('heroSkills_v23_p1');

    // Comportement actuel, bug A-05 : l'ancienne sauvegarde est écrasée par un profil neuf,
    // seul un avertissement part dans la console.
    expect(saveP1.stats.totalMobsDefeated).toBe(0);
    expect(warn).toHaveBeenCalled();
  });

  it('A-06 : des noms de profils illisibles font planter le jeu au lancement', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    seedStorage({ heroProfileNames_v1: '{pas du json' });

    // Comportement actuel, bug A-06 : JSON.parse lève une erreur, rien ne s'affiche.
    expect(() => renderApp()).toThrow(SyntaxError);
  });
});

describe('Réinitialisation', () => {
  it('A-07 : réinitialiser un profil garde sa bordure', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    seedStorage({
      currentProfile_v1: '1',
      borderEffect_p1: 'Gold',
    });

    renderApp();
    fireEvent.click(screen.getByText('DELETE PROFILE PROGRESS'));
    const input = screen
      .getByText('Delete Progress?')
      .closest('div')
      .querySelector('input');
    fireEvent.change(input, { target: { value: 'DELETE' } });
    fireEvent.submit(input.closest('form'));

    // Comportement actuel, bug A-07 : la sauvegarde est supprimée mais pas la bordure.
    expect(localStorage.getItem('heroSkills_v23_p1')).toBeNull();
    expect(localStorage.getItem('borderEffect_p1')).toBe('Gold');
  });
});

describe('Volume', () => {
  it('A-09 : le volume revient à sa valeur par défaut à chaque lancement', () => {
    const { unmount } = renderApp();
    const musicSlider = () =>
      screen
        .getByText('Music Volume')
        .closest('div')
        .parentElement.querySelector('input');

    fireEvent.change(musicSlider(), { target: { value: '0.8' } });
    expect(musicSlider().value).toBe('0.8');
    unmount();

    renderApp();

    // Comportement actuel, bug A-09 : le volume n'est pas sauvegardé, retour à 0.3.
    expect(musicSlider().value).toBe('0.3');
  });
});

describe('Premier lancement', () => {
  it('A-21 : sans sauvegarde, le jeu écrit des avertissements dans la console', () => {
    renderApp();

    // Comportement actuel, bug A-21 : un premier lancement normal est traité comme une erreur.
    expect(warn).toHaveBeenCalledWith(
      'Failed to parse theme:',
      expect.any(TypeError),
    );
    expect(warn).toHaveBeenCalledWith(
      'Failed to parse stats:',
      expect.any(TypeError),
    );
  });

  it('A-10 : les valeurs par défaut écrites au premier lancement', () => {
    renderApp();

    // Comportement actuel, dette A-10 : ces valeurs sont recopiées à plusieurs endroits d'App.jsx.
    // Le refactor devra les regrouper sans les changer.
    expect(readStorage('heroProfileNames_v1')).toEqual({
      1: 'Player 1',
      2: 'Player 2',
      3: 'Player 3',
    });
    expect(readStorage('heroParentStatus_v1')).toEqual({
      1: false,
      2: false,
      3: false,
    });
    expect(readStorage('heroSkills_v23_p1').theme).toBe('minecraft');
    expect(localStorage.getItem('borderEffect_p1')).toBe('solid');
    expect(localStorage.getItem('borderColor_p1')).toBe('#FFD700');
  });

  it('A-10 : réinitialiser un profil remet son nom par défaut', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    seedStorage({
      currentProfile_v1: '2',
      heroProfileNames_v1: { 1: 'Player 1', 2: 'Alice', 3: 'Player 3' },
    });

    renderApp();
    fireEvent.click(screen.getByText('DELETE PROFILE PROGRESS'));
    const input = screen
      .getByText('Delete Progress?')
      .closest('div')
      .querySelector('input');
    fireEvent.change(input, { target: { value: 'DELETE' } });
    fireEvent.submit(input.closest('form'));

    // Le nom par défaut "Player N" est reconstruit ici une deuxième fois (handleReset).
    expect(readStorage('heroProfileNames_v1')[2]).toBe('Player 2');
  });
});
