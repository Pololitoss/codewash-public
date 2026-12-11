/**
 * Sauvegarde des profils dans le localStorage.
 * Les noms de clés font partie du format des sauvegardes : les changer rendrait
 * les sauvegardes existantes illisibles. Voir docs/adr/0002-module-sauvegarde.md.
 */

import {
  getRandomMob,
  getRandomFriendlyMob,
  getRandomMiniboss,
  getRandomBoss,
  calculateMobHealth,
} from './gameUtils';
import { getRandomAura } from './mobDisplayUtils';
import { getDefaultStats } from './achievementUtils';
import { SKILL_DATA } from '../constants/gameData';

// Ancienne clé du profil 1, d'avant les profils multiples. Encore lue en secours.
export const LEGACY_SKILLS_KEY = 'heroSkills_v23';
export const CURRENT_PROFILE_KEY = 'currentProfile_v1';
export const PROFILE_NAMES_KEY = 'heroProfileNames_v1';
export const PARENT_STATUS_KEY = 'heroParentStatus_v1';

export const getStorageKey = (profileId) => `heroSkills_v23_p${profileId}`;
export const getBorderEffectKey = (profileId) => `borderEffect_p${profileId}`;
export const getBorderColorKey = (profileId) => `borderColor_p${profileId}`;

// Lectures. Chaque fonction reçoit en dernier paramètre l'endroit où lire
// (le localStorage par défaut, un faux stockage dans les tests).

export const loadSkills = (profileId, storage = localStorage) => {
  const initial = {};
  // Initialize each skill with level, xp, currentMob, difficulty (1-7), earnedBadges array,
  // mobHealth for HP-based combat, and death/recovery state
  SKILL_DATA.forEach((skill) => {
    const initialDifficulty = 1;
    initial[skill.id] = {
      level: 1,
      xp: 0,
      currentMob: getRandomMob(null),
      difficulty: initialDifficulty, // Per-skill difficulty (1-7)
      earnedBadges: [], // Array of earned badge tier numbers (1-7)
      mobHealth: calculateMobHealth(initialDifficulty), // Mob's current HP
      mobMaxHealth: calculateMobHealth(initialDifficulty), // Mob's max HP
      lostLevel: false, // True if player died and lost a level
      recoveryDifficulty: null, // Difficulty to suggest for recovery
      memoryMob: skill.id === 'memory' ? getRandomFriendlyMob() : null, // Stable mob for Memory card display
      patternMob: skill.id === 'patterns' ? getRandomMob(null) : null, // Stable hostile mob for Patterns card display
      currentMiniboss: getRandomMiniboss(), // Stable miniboss for miniboss encounters
      currentBoss: getRandomBoss(), // Stable boss for boss encounters
      readingMob: skill.id === 'reading' ? getRandomMob(null) : null, // Stable mob for Reading card display
      mathMob: skill.id === 'math' ? getRandomMob(null) : null, // Stable mob for Math card display
      writingMob: skill.id === 'writing' ? getRandomMob(null) : null, // Stable mob for Writing card display
      // Auras for each mob type
      readingMobAura: skill.id === 'reading' ? getRandomAura() : null,
      mathMobAura: skill.id === 'math' ? getRandomAura() : null,
      writingMobAura: skill.id === 'writing' ? getRandomAura() : null,
      patternMobAura: skill.id === 'patterns' ? getRandomAura() : null,
      currentMinibossAura: getRandomAura(), // Aura for miniboss encounters
      currentBossAura: getRandomAura(), // Aura for boss encounters
    };
  });
  let saved = storage.getItem(getStorageKey(profileId));
  if (!saved && profileId === 1) saved = storage.getItem(LEGACY_SKILLS_KEY);
  try {
    if (saved) {
      const parsed = JSON.parse(saved);
      const data = parsed.skills || parsed;
      Object.keys(data).forEach((key) => {
        initial[key] = { ...initial[key], ...data[key] };
        // Ensure difficulty exists (backward compatibility)
        if (typeof initial[key].difficulty !== 'number') {
          initial[key].difficulty = 1;
        }
        // Ensure earnedBadges array exists (backward compatibility)
        if (!Array.isArray(initial[key].earnedBadges)) {
          initial[key].earnedBadges = [];
        }
        // Ensure mobHealth exists (backward compatibility)
        if (typeof initial[key].mobHealth !== 'number') {
          const diff = initial[key].difficulty || 1;
          initial[key].mobHealth = calculateMobHealth(diff);
          initial[key].mobMaxHealth = calculateMobHealth(diff);
        }
        // Ensure death/recovery state exists
        if (typeof initial[key].lostLevel !== 'boolean') {
          initial[key].lostLevel = false;
        }
        if (initial[key].recoveryDifficulty === undefined) {
          initial[key].recoveryDifficulty = null;
        }
        // Ensure memoryMob exists for memory skill (backward compatibility)
        if (key === 'memory' && !initial[key].memoryMob) {
          initial[key].memoryMob = getRandomFriendlyMob();
        }
        // Ensure patternMob exists for patterns skill (backward compatibility)
        if (key === 'patterns' && !initial[key].patternMob) {
          initial[key].patternMob = getRandomMob(null);
        }
        // Ensure combat skill mobs exist (backward compatibility)
        if (key === 'reading' && !initial[key].readingMob) {
          initial[key].readingMob = getRandomMob(null);
        }
        if (key === 'math' && !initial[key].mathMob) {
          initial[key].mathMob = getRandomMob(null);
        }
        if (key === 'writing' && !initial[key].writingMob) {
          initial[key].writingMob = getRandomMob(null);
        }
        // Ensure auras exist for combat skill mobs (backward compatibility)
        if (key === 'reading' && !initial[key].readingMobAura) {
          initial[key].readingMobAura = getRandomAura();
        }
        if (key === 'math' && !initial[key].mathMobAura) {
          initial[key].mathMobAura = getRandomAura();
        }
        if (key === 'writing' && !initial[key].writingMobAura) {
          initial[key].writingMobAura = getRandomAura();
        }
        if (key === 'patterns' && !initial[key].patternMobAura) {
          initial[key].patternMobAura = getRandomAura();
        }
        // Ensure miniboss and boss mobs exist for combat skills (backward compatibility)
        // Only initialize for skills that use the encounter type system (not cleaning or memory)
        if (key !== 'cleaning' && key !== 'memory') {
          if (!initial[key].currentMiniboss) {
            initial[key].currentMiniboss = getRandomMiniboss();
          }
          if (!initial[key].currentBoss) {
            initial[key].currentBoss = getRandomBoss();
          }
          if (!initial[key].currentMinibossAura) {
            initial[key].currentMinibossAura = getRandomAura();
          }
          if (!initial[key].currentBossAura) {
            initial[key].currentBossAura = getRandomAura();
          }
        }
      });
      return initial;
    }
  } catch (e) {
    console.warn('Failed to parse saved skills:', e);
  }
  return initial;
};
export const loadTheme = (profileId, storage = localStorage) => {
  let saved = storage.getItem(getStorageKey(profileId));
  if (!saved && profileId === 1) {
    saved = storage.getItem(LEGACY_SKILLS_KEY);
  }
  try {
    return JSON.parse(saved).theme || 'minecraft';
  } catch (e) {
    console.warn('Failed to parse theme:', e);
  }
  return 'minecraft';
};

export const loadStats = (profileId, storage = localStorage) => {
  let saved = storage.getItem(getStorageKey(profileId));
  if (!saved && profileId === 1) {
    saved = storage.getItem(LEGACY_SKILLS_KEY);
  }
  try {
    const data = JSON.parse(saved);
    if (data.stats) {
      // Merge with default stats to ensure all fields exist
      return { ...getDefaultStats(), ...data.stats };
    }
  } catch (e) {
    console.warn('Failed to parse stats:', e);
  }
  return getDefaultStats();
};

export const loadProfileStats = (id, storage = localStorage) => {
  const key = getStorageKey(id);
  let saved = storage.getItem(key);
  if (!saved && id === 1) saved = storage.getItem(LEGACY_SKILLS_KEY);
  if (!saved) return null;
  try {
    const data = JSON.parse(saved);
    const skillsData = data.skills || data;
    const theme = data.theme || 'minecraft';
    let totalLevel = 0;
    let highestLevel = 0;
    Object.values(skillsData).forEach((s) => {
      if (s && typeof s.level === 'number') {
        totalLevel += s.level;
        if (s.level > highestLevel) highestLevel = s.level;
      }
    });
    return { totalLevel, highestLevel, skills: skillsData, theme };
  } catch (e) {
    console.warn('Failed to parse profile stats:', e);
    return null;
  }
};

// Lectures du lancement : profil courant, noms et statut parent (communs à tous les
// profils), bordure du profil.

export const loadCurrentProfile = (storage = localStorage) =>
  storage.getItem(CURRENT_PROFILE_KEY)
    ? parseInt(storage.getItem(CURRENT_PROFILE_KEY))
    : 1;

export const loadProfileNames = (storage = localStorage) =>
  storage.getItem(PROFILE_NAMES_KEY)
    ? JSON.parse(storage.getItem(PROFILE_NAMES_KEY))
    : { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' };

export const loadParentStatus = (storage = localStorage) =>
  storage.getItem(PARENT_STATUS_KEY)
    ? JSON.parse(storage.getItem(PARENT_STATUS_KEY))
    : { 1: false, 2: false, 3: false };

export const loadBorderEffect = (profileId, storage = localStorage) => {
  const saved = storage.getItem(getBorderEffectKey(profileId));
  return saved || 'solid';
};

export const loadBorderColor = (profileId, storage = localStorage) => {
  const saved = storage.getItem(getBorderColorKey(profileId));
  return saved || '#FFD700';
};

// Écritures. Même principe : l'endroit où écrire est passé en dernier paramètre.

// Sauvegarde du profil courant (compétences, thème, stats), puis des données communes à
// tous les profils (profil courant, noms, statut parent).
export const saveGame = (
  { currentProfile, skills, theme, stats, profileNames, parentStatus },
  storage = localStorage,
) => {
  const dataToSave = { skills: skills, theme: theme, stats: stats };
  storage.setItem(getStorageKey(currentProfile), JSON.stringify(dataToSave));
  storage.setItem(CURRENT_PROFILE_KEY, currentProfile);
  storage.setItem(PROFILE_NAMES_KEY, JSON.stringify(profileNames));
  storage.setItem(PARENT_STATUS_KEY, JSON.stringify(parentStatus));
};

// Bordure de carte choisie par un profil (effet et couleur).
export const saveBorder = (
  profileId,
  effect,
  color,
  storage = localStorage,
) => {
  storage.setItem(getBorderEffectKey(profileId), effect);
  storage.setItem(getBorderColorKey(profileId), color);
};

// Remise à zéro d'un profil : efface sa partie, retire son statut parent et lui rend son
// nom par défaut. La bordure n'est pas effacée (A-07).
export const resetProfile = (profileId, storage = localStorage) => {
  // Remove skills data for current profile
  storage.removeItem(getStorageKey(profileId));
  if (profileId === 1) storage.removeItem(LEGACY_SKILLS_KEY);

  // Update parent status in localStorage directly
  const currentParentStatus = storage.getItem(PARENT_STATUS_KEY);
  const parentStatusObj = currentParentStatus
    ? JSON.parse(currentParentStatus)
    : { 1: false, 2: false, 3: false };
  parentStatusObj[profileId] = false;
  storage.setItem(PARENT_STATUS_KEY, JSON.stringify(parentStatusObj));

  // Update profile name in localStorage directly
  const currentProfileNames = storage.getItem(PROFILE_NAMES_KEY);
  const profileNamesObj = currentProfileNames
    ? JSON.parse(currentProfileNames)
    : { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' };
  profileNamesObj[profileId] = `Player ${profileId}`;
  storage.setItem(PROFILE_NAMES_KEY, JSON.stringify(profileNamesObj));
};
