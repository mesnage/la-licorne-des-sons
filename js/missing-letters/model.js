import { shuffle } from '../random.js';

// Each distractor makes a nonword; pictures establish the intended meaning.
export const WORDS = [
  { word: 'ami', picture: '🧒', label: 'Un ami', index: 0, distractors: ['o', 'u'], tier: 1 },
  { word: 'vélo', picture: '🚲', label: 'Un vélo', index: 0, distractors: ['j', 'z'], tier: 1 },
  { word: 'moto', picture: '🏍️', label: 'Une moto', index: 0, distractors: ['j', 'z'], tier: 1 },
  { word: 'lama', picture: '🦙', label: 'Un lama', index: 0, distractors: ['v', 'j'], tier: 1 },
  { word: 'lune', picture: '🌙', label: 'La lune', index: 0, distractors: ['j', 'z'], tier: 1 },
  { word: 'jupe', picture: '👗', label: 'Une jupe', index: 0, distractors: ['f', 'z'], tier: 1 },
  { word: 'kiwi', picture: '🥝', label: 'Un kiwi', index: 1, distractors: ['a', 'o'], tier: 2 },
  { word: 'puma', picture: '🐆', label: 'Un puma', index: 1, distractors: ['i', 'o'], tier: 2 },
  { word: 'domino', picture: 'assets/storybook/domino.svg', label: 'Un domino', index: 2, distractors: ['f', 'v'], tier: 3 },
  { word: 'salade', picture: '🥗', label: 'Une salade', index: 2, distractors: ['j', 'v'], tier: 3 },
  { word: 'tomate', picture: '🍅', label: 'Une tomate', index: 2, distractors: ['j', 'v'], tier: 3 },
  { word: 'banane', picture: '🍌', label: 'Une banane', index: 2, distractors: ['j', 'v'], tier: 3 }
];

export const LEVELS = [
  { id: 1, name: 'Je découvre', description: '1 mot, avec son modèle', words: 1 },
  { id: 2, name: 'Je cherche', description: '2 mots, avec des images', words: 2 },
  { id: 3, name: 'Je lis', description: '3 mots, des lettres au milieu', words: 3 }
];

export function createRound(levelId, random = Math.random) {
  const level = LEVELS.find(item => item.id === levelId);
  if (!level) throw new RangeError('Niveau inconnu');
  const pool = WORDS.filter(item => levelId === 3 ? item.tier >= 2 : item.tier <= levelId);
  return shuffle(pool, random).slice(0, level.words).map(item => ({
    ...item,
    answer: item.word[item.index],
    choices: shuffle([item.word[item.index], ...item.distractors], random)
  }));
}
