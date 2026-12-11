// Tests de caractérisation des mini-jeux (zone B).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.2.
// On affiche une seule carte de skill (SkillCard), en combat.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderSkillCard } from '../helpers/renderSkillCard.jsx';
import { stubAudio } from '../helpers/fakeAudio.js';
import { FRIENDLY_MOBS } from '../../src/constants/gameData.jsx';

beforeEach(() => {
  stubAudio();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const typeAnswer = (text) => {
  fireEvent.change(screen.getByRole('textbox'), { target: { value: text } });
};

// Renvoie les images des cartes du Memory (les mobs amicaux), dans l'ordre de l'écran.
// En combat, la carte est affichée dans document.body (createPortal), pas dans le container.
const memoryCards = () => {
  const cards = [];
  for (const img of document.body.querySelectorAll('img')) {
    if (Object.values(FRIENDLY_MOBS).includes(img.getAttribute('src'))) {
      cards.push(img);
    }
  }
  return cards;
};

const memoryFaces = () => memoryCards().map((img) => img.getAttribute('src'));

// Fait avancer les faux minuteurs de ms millisecondes.
const wait = (ms) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

// Comportement actuel, dette B-01 : un seul composant de 778 lignes contient les 6 jeux.
describe('Une seule carte pour tous les jeux', () => {
  it('B-01 : la carte de calcul affiche l’opération', () => {
    renderSkillCard('math', {
      challenge: { type: 'math', question: '2 + 3', answer: 5 },
    });
    expect(screen.getByText('2 + 3')).toBeInTheDocument();
  });

  it('B-01 : la carte d’écriture affiche un champ de texte', () => {
    renderSkillCard('writing', {
      challenge: {
        type: 'writing',
        question: 'Spell it!',
        answer: 'CAT',
        images: ['a.png'],
      },
    });
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('B-01 : la carte de lecture affiche le bouton du micro', () => {
    renderSkillCard('reading', {
      challenge: { type: 'reading', question: 'CAT', answer: 'CAT' },
    });
    expect(screen.getByText('Tap to Speak')).toBeInTheDocument();
  });

  it('B-01 : la carte de rangement affiche le bouton Complete!', () => {
    renderSkillCard('cleaning', {
      challenge: { type: 'manual', question: 'Task Complete?', answer: 'yes' },
    });
    expect(screen.getByText('Complete!')).toBeInTheDocument();
  });

  it('B-01 : la carte du Simon affiche le compteur de manches', () => {
    // Faux minuteurs : la séquence du Simon démarre 500 ms après l'affichage et n'est
    // jamais annulée. Sans eux, elle joue pendant un test suivant, avec le vrai Audio.
    vi.useFakeTimers();
    renderSkillCard('patterns');
    expect(screen.getByText(/Round: 0/)).toBeInTheDocument();
  });

  it('B-01 : la carte du Memory affiche 6 cartes en difficulté 1', () => {
    renderSkillCard('memory');
    expect(memoryFaces()).toHaveLength(6);
  });
});

describe('Règles des jeux dans le composant', () => {
  it('B-02 : le Memory n’est pas mélangé quand Math.random renvoie toujours 0.5', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const mobs = Object.values(FRIENDLY_MOBS);

    renderSkillCard('memory');

    // Comportement actuel, dette B-02 : le mélange est sort(() => Math.random() - 0.5).
    // Avec 0.5, la comparaison vaut toujours 0 : les cartes restent dans l'ordre de la liste.
    expect(memoryFaces()).toEqual([
      mobs[0],
      mobs[1],
      mobs[2],
      mobs[0],
      mobs[1],
      mobs[2],
    ]);
  });

  it('B-02 : le nombre de paires du Memory dépend de la difficulté', () => {
    renderSkillCard('memory', { difficulty: 7 });

    expect(memoryFaces()).toHaveLength(20);
  });

  it('B-02 : le Simon fait round(manches x 1.5) dégâts, calculés dans le composant', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { onMathSubmit } = renderSkillCard('patterns');

    wait(5000);
    fireEvent.click(screen.getByRole('img', { name: 'Pink' }));
    wait(300);

    // Première manche gagnée : round(1 x 1.5) = 2 dégâts.
    expect(onMathSubmit).toHaveBeenCalledWith('WIN', 2);
  });

  it('B-02 : la bonne réponse en calcul est vérifiée dans le onChange et envoyée en texte', () => {
    const { onMathSubmit } = renderSkillCard('math', {
      challenge: { type: 'math', question: '2 + 3', answer: 5 },
    });

    typeAnswer('5');

    expect(onMathSubmit).toHaveBeenCalledWith('5');
  });
});

describe('Mauvaise réponse', () => {
  it('B-03 : en calcul, une mauvaise réponse est envoyée au jeu (perte de vie)', () => {
    const { onMathSubmit } = renderSkillCard('math', {
      challenge: { type: 'math', question: '2 + 3', answer: 5 },
    });

    typeAnswer('4');

    expect(onMathSubmit).toHaveBeenCalledWith('WRONG');
  });

  it('B-03 : en écriture, une mauvaise réponse n’est pas envoyée au jeu', () => {
    const { onMathSubmit } = renderSkillCard('writing', {
      challenge: {
        type: 'writing',
        question: 'Spell it!',
        answer: 'CAT',
        images: ['a.png'],
      },
    });

    typeAnswer('DOG');

    // Comportement actuel, bug B-03 : pas de 'WRONG', donc pas de vie perdue.
    expect(onMathSubmit).not.toHaveBeenCalled();
  });
});

describe('Résultat des jeux', () => {
  it('B-04 : le Memory gagné renvoie la chaîne "WIN" par onMathSubmit', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const { onMathSubmit } = renderSkillCard('memory');
    const cards = memoryCards();

    // Sans mélange, les cartes sont A B C A B C : les paires sont aux places 0-3, 1-4 et 2-5.
    fireEvent.click(cards[0]);
    fireEvent.click(cards[3]);
    wait(300);
    fireEvent.click(cards[1]);
    fireEvent.click(cards[4]);
    wait(300);
    fireEvent.click(cards[2]);
    fireEvent.click(cards[5]);
    wait(300);
    wait(500);

    // Comportement actuel, dette B-04 : tous les jeux passent par onMathSubmit,
    // le résultat est une chaîne magique ("WIN", "WRONG") ou la réponse elle-même.
    expect(onMathSubmit).toHaveBeenCalledWith('WIN');
  });
});

describe('Hasard', () => {
  it('B-06 : la première couleur du Simon vient directement de Math.random', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const { onMathSubmit } = renderSkillCard('patterns');

    wait(5000);
    fireEvent.click(screen.getByRole('img', { name: 'Cyan' }));
    wait(300);

    // Comportement actuel, dette B-06 : pour connaître la séquence, il faut remplacer
    // Math.random pour tout le programme. Avec 0.99, la séquence commence par Cyan et non Pink.
    expect(onMathSubmit).toHaveBeenCalledWith('WIN', 2);
  });
});
