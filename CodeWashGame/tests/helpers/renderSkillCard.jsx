import { vi } from 'vitest';
import { render } from '@testing-library/react';
import SkillCard from '../../src/components/skills/SkillCard.jsx';
import { SKILL_DATA, THEME_CONFIG } from '../../src/constants/gameData.jsx';

// Affiche une seule carte de skill, en combat, sans lancer le jeu entier.
// onMathSubmit est un faux qui enregistre ce que la carte renvoie au jeu.
export const renderSkillCard = (skillId, props = {}) => {
  const onMathSubmit = vi.fn();
  const config = SKILL_DATA.find((skill) => skill.id === skillId);

  const utils = render(
    <SkillCard
      config={config}
      data={{ level: 1, xp: 0, mobHealth: 100, mobMaxHealth: 100 }}
      themeData={THEME_CONFIG.minecraft}
      isCenter
      isBattling
      mobName="Zombie"
      mobAura={null}
      challenge={null}
      isListening={false}
      spokenText=""
      damageNumbers={[]}
      onStartBattle={() => {}}
      onEndBattle={() => {}}
      onMathSubmit={onMathSubmit}
      onMicClick={() => {}}
      difficulty={1}
      setDifficulty={() => {}}
      unlockedDifficulty={1}
      selectedBorder="solid"
      borderColor="#FFD700"
      bossHealing={false}
      {...props}
    />,
  );
  return { ...utils, onMathSubmit };
};
