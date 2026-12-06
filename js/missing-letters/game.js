import { LEVELS, createRound } from './model.js';

const $ = id => document.getElementById(id);
const TOTAL_ROUNDS = 4;
let level = 1;
let round = 0;
let solved = 0;
let words = [];

function show(screen) {
  for (const id of ['levelScreen', 'playScreen', 'finishScreen']) $(id).hidden = id !== screen;
}

function levels() {
  show('levelScreen');
  $('levelTitle').focus();
}

function start(id) {
  level = id;
  round = 0;
  next();
}

function next() {
  if (round === TOTAL_ROUNDS) {
    show('finishScreen');
    $('finishMessage').textContent = `Tu as complété ${TOTAL_ROUNDS * level} mots. Paillette est fière de toi !`;
    $('finishTitle').focus();
    return;
  }
  round++;
  solved = 0;
  words = createRound(level);
  show('playScreen');
  $('playTitle').textContent = LEVELS[level - 1].name;
  $('roundCount').textContent = `Étape ${round} sur ${TOTAL_ROUNDS}`;
  $('feedback').textContent = 'Prends ton temps. Tu peux essayer plusieurs fois.';
  $('nextRound').hidden = true;
  $('wordCards').replaceChildren(...words.map(renderWord));
  $('playTitle').focus();
}

function renderWord(item, index) {
  const card = document.createElement('article');
  card.className = 'missing-word-card';
  card.setAttribute('aria-label', `Mot ${index + 1} à compléter`);
  const picture = document.createElement('div');
  picture.className = 'missing-picture';
  picture.textContent = item.picture;
  if (item.picture.endsWith('.svg')) {
    const image = document.createElement('img');
    image.src = item.picture;
    image.alt = '';
    image.width = 78;
    image.height = 46;
    picture.replaceChildren(image);
  }
  picture.setAttribute('role', 'img');
  picture.setAttribute('aria-label', item.label);
  const model = document.createElement('p');
  model.className = 'missing-model';
  model.hidden = level !== 1;
  const label = document.createElement('span');
  label.className = 'missing-model-label';
  label.textContent = 'Le modèle';
  model.append(label, document.createTextNode(item.word));
  const word = document.createElement('div');
  word.className = 'missing-word';
  word.setAttribute('role', 'group');
  word.setAttribute('aria-label', item.word.split('').map((letter, i) => i === item.index ? 'lettre manquante' : letter).join(', '));
  let slot;
  [...item.word].forEach((letter, i) => {
    const cell = document.createElement('span');
    cell.textContent = i === item.index ? '?' : letter;
    cell.setAttribute('aria-hidden', 'true');
    if (i === item.index) { cell.className = 'missing-slot'; slot = cell; }
    word.append(cell);
  });
  const choices = document.createElement('div');
  choices.className = 'missing-letter-choices';
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', `Choisis une lettre pour le mot ${index + 1}`);
  item.choices.forEach(letter => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = letter;
    button.setAttribute('aria-label', `Lettre ${letter}`);
    button.addEventListener('click', () => {
      if (card.dataset.solved === 'true') return;
      if (letter !== item.answer) {
        $('feedback').textContent = 'Essaie une autre lettre. Le modèle peut t’aider !';
        model.hidden = false;
        return;
      }
      card.dataset.solved = 'true';
      slot.textContent = letter;
      word.setAttribute('aria-label', item.word);
      button.dataset.correct = 'true';
      for (const choice of choices.children) choice.disabled = true;
      hint.hidden = true;
      model.hidden = false;
      solved++;
      $('feedback').textContent = `Bravo ! Tu as complété « ${item.word} ».`;
      if (solved === words.length) {
        $('feedback').textContent += ' Toutes les lettres sont retrouvées !';
        $('nextRound').textContent = round === TOTAL_ROUNDS ? 'Terminer ✦' : 'Continuer →';
        $('nextRound').hidden = false;
        $('nextRound').focus();
      } else {
        const nextCard = [...$('wordCards').children].find(node => node.dataset.solved !== 'true');
        nextCard?.querySelector('button').focus();
      }
    });
    choices.append(button);
  });
  const hint = document.createElement('button');
  hint.type = 'button';
  hint.className = 'missing-hint';
  hint.textContent = 'Voir le modèle';
  hint.hidden = level === 1;
  hint.addEventListener('click', () => { model.hidden = false; hint.hidden = true; });
  card.append(picture, model, word, choices, hint);
  return card;
}

for (const item of LEVELS) {
  const button = document.createElement('button');
  button.type = 'button';
  const number = document.createElement('span');
  number.className = 'missing-level-number';
  number.textContent = item.id;
  const text = document.createElement('span');
  const name = document.createElement('strong');
  name.textContent = item.name;
  const description = document.createElement('small');
  description.textContent = item.description;
  text.append(name, description);
  button.append(number, text);
  button.addEventListener('click', () => start(item.id));
  $('levelChoices').append(button);
}
$('changeLevel').addEventListener('click', levels);
$('finishLevels').addEventListener('click', levels);
$('nextRound').addEventListener('click', next);
$('playAgain').addEventListener('click', () => start(level));
