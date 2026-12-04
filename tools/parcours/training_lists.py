"""« Entraînement » (owner's request, 4 Dec): free practice lists, open from the start, independent of the 100 missions.

The owner, verbatim: « des listes d'exercices qui sont comme dans la version qui est pour l'instant en ligne … une
variété de Lettres (voyelles, consonnes) ou de sons simples (fa, cha, do, lo, zo, co, pu…), de lettres muettes (chat,
lit, pied…), de voyelles nasales (on, an, en, in, ain, ein, un) ou alors de mots avec trois niveaux de complexité. Le
premier niveau de complexité est juste un assemblage de sons simples (pipi, caca, papa, dodu…), le deuxième est plus
compliqué mais n'a pas plus de deux syllabes et le troisième ce sont des mots plus variés avec aussi des voyelles
nasales. Utilise la voix de Guillaume pour tout cela. »

This file holds the authored material only; tools/parcours/training_build.py checks it (segment.py levels, list
sizes, recordings) and writes content/parcours/training.json for js/parcours/training.js.

Every line is said by Guillaume. Letters and syllables are always said inside a full sentence (CLAUDE.md, rule 2:
« Trouve la lettre, M ! », comma before the letter); an example word (« Comme dans… bateau ») is its own recording,
as in the live game (letter, then « w:<word> »). Words are said alone (their verified recordings when they exist).
"""

# ---------- the lines of the activity (PE: = parcours entraînement; recorded by voice_build.py) ----------
LINES = {
    'open': 'On s’entraîne ! Écoute bien, et choisis la bonne réponse.',
    'menu': 'Choisis ton entraînement !',            # optional: said when the list screen opens, once recorded
    'comme': 'Comme dans…',
    'mot': 'Trouve le mot…',
}

# ---------- Lettres ----------
# vowel -> (sound family = phoneme of segment.PH, example words). The vowel is said as its sound (CLAUDE.md rule 2).
VOWELS = {
    'a': ('a', ['avion', 'arbre', 'canard']),
    'e': ('@', ['cheval', 'chemise', 'melon']),
    'i': ('i', ['lit', 'tigre', 'nid']),
    'o': ('o', ['moto', 'robot', 'domino']),
    'u': ('y', ['lune', 'plume', 'mur']),
    'é': ('e', ['bébé', 'café', 'vélo']),
    'è': ('E', ['chèvre', 'rivière', 'flèche']),
}
# consonant -> (sound family, example words). Said by its NAME (« Trouve la lettre, B ! »: bé).
CONSONANTS = {
    'b': ('b', ['bateau', 'ballon']), 'c': ('k', ['canard', 'cadeau']), 'd': ('d', ['dragon', 'dé']),
    'f': ('f', ['fusée', 'fraise']), 'g': ('g', ['gâteau', 'gorille']), 'h': ('h', ['hibou']),
    'j': ('Z', ['jardin', 'jus']), 'k': ('k', ['kangourou']), 'l': ('l', ['lune', 'lapin']),
    'm': ('m', ['moto', 'maison']), 'n': ('n', ['nid', 'nuage']), 'p': ('p', ['pomme', 'poule']),
    'q': ('k', ['quatre', 'quille']), 'r': ('R', ['robot', 'roi']), 's': ('s', ['sac', 'savon']),
    't': ('t', ['tortue', 'tomate']), 'v': ('v', ['vache', 'vélo']), 'z': ('z', ['zèbre', 'zéro']),
}

# ---------- Sons simples: consonant + vowel, read as one syllable ----------
SYL_CONSONANTS = {'b': 'b', 'd': 'd', 'f': 'f', 'l': 'l', 'm': 'm', 'n': 'n', 'p': 'p', 'r': 'R', 's': 's', 't': 't',
                  'v': 'v', 'ch': 'S', 'j': 'Z', 'c': 'k', 'g': 'g', 'z': 'z'}
SYL_VOWELS = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'y'}
# soft c / g are another lesson; z only with a and o (« zi », « zu » are rare in a child's words)
SYL_SKIP = {'ci', 'gi', 'zi', 'zu'}

# ---------- Lettres muettes: the last letter is written, not heard ----------
SILENT = ['chat', 'rat', 'lit', 'nid', 'riz', 'nez', 'pied', 'lait', 'loup', 'souris', 'tapis', 'radis', 'robot',
          'chocolat', 'chaud', 'dos', 'pot', 'gros', 'petit', 'bout', 'escargot', 'drap', 'sirop', 'canard']
# segment.py does not know these spellings (« ie » of pied, final z of riz): their pronunciation is given here and they
# are only offered as « listen, find the written word » (no blending help needs their tiles)
MANUAL_PH = {'pied': 'p j e', 'riz': 'R i'}

# ---------- Voyelles nasales: grapheme -> (family, example words with no other nasal) ----------
# on | an = en | in = ain = ein = un (the main game's families: two spellings of one sound never meet on the doors)
NASALS = {
    'on': ('on', ['mouton', 'ballon', 'bonbon', 'cochon', 'citron', 'savon']),
    'an': ('an', ['panda', 'gant', 'ange', 'orange']),
    'en': ('an', ['dent', 'vent', 'tente', 'serpent', 'ventre']),
    'in': ('in', ['lapin', 'sapin', 'raisin', 'jardin', 'patin']),
    'ain': ('in', ['pain', 'main', 'train', 'bain']),
    'ein': ('in', ['ceinture', 'peinture', 'plein']),
    'un': ('in', ['lundi', 'brun', 'chacun', 'aucun']),
}
# what the sentence says for each spelling (« Cherche bien le son, an ! »: CLAUDE.md, « Trouve le son, an » renders badly)
NASAL_SAY = {'on': 'on', 'an': 'an', 'en': 'an', 'in': 'in', 'ain': 'in', 'ein': 'in', 'un': 'un'}

# ---------- Mots, three levels (checked with segment.py by training_build.py) ----------
# Niveau 1: simple sounds put together (consonant + vowel syllables only, no silent letter, no digraph but ch).
WORDS_1 = ['papa', 'pipi', 'caca', 'dodu', 'moto', 'lama', 'vélo', 'café', 'bébé', 'canapé', 'domino', 'judo', 'sofa',
           'puma', 'coco', 'dodo', 'tutu', 'papi', 'mémé', 'midi', 'joli', 'ami', 'épi', 'été', 'pâté', 'numéro',
           'samedi', 'lavabo', 'tipi', 'pédalo', 'salami', 'bobo', 'menu', 'mari']
# Niveau 2: harder (digraphs ou / oi / au / eau / ch, clusters, silent letters, closed syllables), at most two
# syllables, no nasal vowel.
WORDS_2 = ['chat', 'lit', 'loup', 'roue', 'poule', 'chou', 'mouche', 'vache', 'bol', 'sac', 'mur', 'lune', 'robe', 'rose',
           'poire', 'roi', 'fleur', 'feu', 'bateau', 'gâteau', 'cadeau', 'chapeau', 'château', 'oiseau', 'étoile', 'voiture',
           'tortue', 'tulipe', 'cheval', 'chèvre', 'crabe', 'fraise', 'frite', 'glace', 'plage', 'plume', 'pluie', 'arbre',
           'tigre', 'livre', 'souris', 'fourmi', 'bougie', 'carotte', 'banane', 'tomate', 'girafe', 'pirate', 'valise']
# Niveau 3: more varied words, with nasal vowels, often longer.
WORDS_3 = ['mouton', 'lapin', 'poisson', 'ballon', 'bonbon', 'jardin', 'dauphin', 'éléphant', 'pantalon', 'papillon',
           'champignon', 'maison', 'citron', 'cochon', 'dragon', 'serpent', 'tambour', 'trompette', 'téléphone',
           'crocodile', 'coccinelle', 'parapluie', 'chocolat', 'montagne', 'fontaine', 'raisin', 'sapin', 'requin',
           'savon', 'violon', 'avion', 'lion', 'train', 'pain', 'main', 'tente', 'gant', 'orange', 'panda', 'singe',
           'lampe', 'jambon', 'melon', 'coussin', 'poussin', 'lutin', 'patin', 'magicien', 'casserole', 'rivière']

# pictures an emoji shows wrongly for these words (🐻 for papa, 🐻👓 for papi): no picture, they are read or heard
NO_PIC = {'papa', 'papi', 'sofa'}

# ---------- the lists, in the order of the screen ----------
GROUPS = [
    {'id': 'lettres', 'title': 'Lettres', 'lists': ['voyelles', 'consonnes']},
    {'id': 'sons', 'title': 'Sons simples', 'lists': ['syllabes']},
    {'id': 'muettes', 'title': 'Lettres muettes', 'lists': ['muettes']},
    {'id': 'nasales', 'title': 'Voyelles nasales', 'lists': ['nasales']},
    {'id': 'mots', 'title': 'Mots', 'lists': ['mots-1', 'mots-2', 'mots-3']},
]
LISTS = {
    'voyelles': {'title': 'Voyelles', 'detail': 'a, e, i, o, u, é, è', 'icon': 'flower', 'tone': 'rose'},
    'consonnes': {'title': 'Consonnes', 'detail': 'b, c, d, f, m…', 'icon': 'butterfly', 'tone': 'lavender'},
    'syllabes': {'title': 'Sons simples', 'detail': 'fa, cha, do, lo, pu…', 'icon': 'letters', 'tone': 'mint'},
    'muettes': {'title': 'Lettres muettes', 'detail': 'chat, lit, pied…', 'icon': 'book', 'tone': 'sand'},
    'nasales': {'title': 'Voyelles nasales', 'detail': 'on, an, en, in, ain, ein, un', 'icon': 'rainbow', 'tone': 'sky'},
    'mots-1': {'title': 'Niveau 1', 'detail': 'papa, moto, vélo…', 'icon': 'chapter-words', 'tone': 'mint', 'level': 1},
    'mots-2': {'title': 'Niveau 2', 'detail': 'chat, poire, bateau…', 'icon': 'chapter-words', 'tone': 'sky', 'level': 2},
    'mots-3': {'title': 'Niveau 3', 'detail': 'mouton, lapin, éléphant…', 'icon': 'chapter-words', 'tone': 'lavender', 'level': 3},
}
# questions in one session (owner's plan: 10-15)
SESSION = 12
