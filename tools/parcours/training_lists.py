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
    # its recorded text: changing it would make the clip out of date and close every list until a new take (round 2:
    # the new name's opening is the optional « ouverture » line below, said instead once recorded)
    'open': 'On s’entraîne ! Écoute bien, et choisis la bonne réponse.',
    'comme': 'Comme dans…',
    'mot': 'Trouve le mot…',
}
# « La roue des trésors » (owner, 5 Dec: the section's new name, and the online game's adventure in it). These lines are
# optional: each one is said only once it is recorded (never a caption or device speech in its place), so the mode
# plays before they are. Key = 'PE:i:' + name.
ROUE_LINES = {
    'roue-menu': 'La roue des trésors ! Choisis ton jeu.',                      # the list screen opens
    'ouverture': 'En route vers les trésors ! Écoute bien, et choisis la bonne réponse.',  # a round opens (else « open »)
    'refuge': 'Le refuge ! Tes cinq cristaux sont bien gardés.',                # 5 crystals in a world (online: « Refuge atteint ! »)
    'retour-refuge': 'Oups ! On retourne au refuge. Tes cristaux sont gardés.',  # a mistake after the refuge
    'retour-debut': 'Oups ! On retourne au début de ce monde. On réessaie !',    # a mistake before it
    'monde': 'Youpi ! Un nouveau monde !',                                     # ten crystals: the portal to the next world
    'fin': 'Bravo ! Tu as réuni les vingt cristaux !',                          # the round's end (family wheel off)
    'fin-roue': 'Bravo ! Tu as réuni les vingt cristaux ! Tourne la roue des trésors !',  # the round's end, one spin won
}

# ---------- Lettres ----------
# vowel -> (sound family = phoneme of segment.PH, example words). The vowel is said as its sound (CLAUDE.md rule 2).
VOWELS = {
    'a': ('a', ['avion', 'arbre', 'canard']),
    # science r2 6.2-5: an « e » that does not drop in speech (after two consonants, or opening the word), not ch'val /
    # m'lon (grenouille has a, o, u, i all taken by its own letters: no second wrong door could be shown)
    'e': ('@', ['brebis', 'crevette', 'requin']),
    'i': ('i', ['lit', 'tigre', 'nid']),
    'o': ('o', ['moto', 'robot', 'domino']),
    'u': ('y', ['lune', 'plume', 'mur']),
    'é': ('e', ['bébé', 'café', 'vélo']),
    'è': ('E', ['chèvre', 'rivière', 'flèche']),
}
# consonant -> (sound family, example words). Said by its NAME (« Trouve la lettre, B ! »: bé), except where the name
# and the example word disagree (science / teacher r2: C « sé » + canard, G « jé » + gâteau, H + hibou): see SOUND_SAID.
CONSONANTS = {
    'b': ('b', ['bateau', 'ballon']), 'c': ('k', ['canard', 'cadeau']), 'd': ('d', ['dragon', 'dé']),
    'f': ('f', ['fusée', 'fraise']), 'g': ('g', ['gâteau', 'gorille']), 'h': ('h', ['hibou']),
    'j': ('Z', ['jardin', 'jus']), 'k': ('k', ['kangourou']), 'l': ('l', ['lune', 'lapin']),
    'm': ('m', ['moto', 'maison']), 'n': ('n', ['nid', 'nuage']), 'p': ('p', ['pomme', 'poule']),
    'q': ('k', ['quatre', 'quille']), 'r': ('R', ['robot', 'roi']), 's': ('s', ['sac', 'savon']),
    't': ('t', ['tortue', 'tomate']), 'v': ('v', ['vache', 'vélo']), 'z': ('z', ['zèbre', 'zéro']),
}

# Consonants said by their SOUND, not their name (r2): the parcours' own F1 instruction (« Écoute bien ce son. Où est-il
# écrit ? Touche-le ! ») and Guillaume's recorded phoneme, as in the missions; then « Comme dans… » + the word.
SOUND_SAID = {'c': 'P:robin:k', 'g': 'P:robin:g'}
# H never sings: its own sentence (a new clip), then « Comme dans… » hibou
H_LINE = ('L:h-muet', 'Trouve la lettre, H ! Elle ne chante pas.')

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
# Owner, 5 Dec (« roue » round 2): the same ein/un sound kept coming back, and some lines did not match the card. A
# round now balances the three sounds (on, an, in), draws a spelling inside its sound by its weight (`NASAL_WEIGHT`:
# the common on, an, en, in; ain rarely; ein and un very rarely) and mixes three questions (training.js buildNasal).
# Examples left out (their recording was heard with another vowel by the speech check and sounds closer to another
# nasal: re-listen before using them): ange (« Onge »), parfum (RW:parfum « Parfait »).
NASALS = {
    'on': ('on', ['mouton', 'ballon', 'bonbon', 'cochon', 'citron', 'savon', 'violon', 'melon', 'dragon']),
    'an': ('an', ['panda', 'gant', 'orange']),
    'en': ('an', ['dent', 'vent', 'tente', 'serpent', 'ventre']),
    'in': ('in', ['lapin', 'sapin', 'raisin', 'jardin', 'patin', 'lutin', 'moulin']),
    'ain': ('in', ['pain', 'main', 'train', 'bain']),
    'ein': ('in', ['ceinture', 'peinture', 'plein']),
    'un': ('in', ['lundi', 'brun']),
}
# a spelling's weight inside its sound (each sound weighs the same in a round): common spellings first
NASAL_WEIGHT = {'on': 1, 'an': 0.6, 'en': 0.4, 'in': 0.62, 'ain': 0.24, 'ein': 0.07, 'un': 0.07}
# what the sentence says for each spelling (« Cherche bien le son, an ! »: CLAUDE.md, « Trouve le son, an » renders
# badly). The card shows exactly what is said: a second spelling of a sound is spelled out (CLAUDE.md rule 2: complex
# graphemes are spelled), never « le son, an » for an « en » card. Key = 'PE:N:' + key.
NASAL_LINE = {
    'on': ('on', 'Cherche bien le son, on !'),
    'an': ('an', 'Cherche bien le son, an !'),
    'en': ('en', 'Cherche bien le son, an, écrit, e, n !'),
    'in': ('in', 'Cherche bien le son, in !'),
    'ain': ('ain', 'Cherche bien le son, in, écrit, a, i, n !'),
    'ein': ('ein', 'Cherche bien le son, in, écrit, e, i, n !'),
    'un': ('un', 'Cherche bien le son, un !'),
}
# « Où entends-tu le son, on ? »: three pictures, one word per sound (key 'PE:N:ou-' + sound)
NASAL_HEAR = {'on': 'Où entends-tu le son, on ?', 'an': 'Où entends-tu le son, an ?', 'in': 'Où entends-tu le son, in ?'}
# a round of twenty (with the three kinds of question, or two until the « Où entends-tu » lines are recorded)
NASAL_MIX = {'son': 9, 'mot': 6, 'entends': 5}

# segment.py cannot read these two: the mission from which they count as readable (like « nez », ez_final)
MANUAL_DAY = {'pied': 82, 'riz': 82}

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
# no emoji newer than Unicode 13.1 (older iPads show an empty box: alpha r2 bug 5): drawn here, flat fills
PICS = {
    'nid': '<svg class="p-drawn tr-pic" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 34c3 15 15 22 26 22s23-7 26-22Z" fill="#a8743f"/>'
           '<path d="M8 36c8 4 18 5 24 5s16-1 24-5M12 44c6 3 13 4 20 4s14-1 20-4" fill="none" stroke="#7a4f27" stroke-width="2.5" stroke-linecap="round"/>'
           '<ellipse cx="22" cy="32" rx="7" ry="9" fill="#dff1ff"/><ellipse cx="33" cy="30" rx="7" ry="9.5" fill="#f4fbff"/><ellipse cx="44" cy="32" rx="7" ry="9" fill="#dff1ff"/>'
           '<path d="M4 34c6-3 12-2 16 0M44 34c6-2 12-3 16 0" fill="none" stroke="#c99560" stroke-width="3" stroke-linecap="round"/></svg>',
    'roue': '<svg class="p-drawn tr-pic" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#4a4a5a"/><circle cx="32" cy="32" r="19" fill="#d9dde6"/>'
            '<circle cx="32" cy="32" r="15" fill="#f4f6fa"/><path d="M32 17v30M17 32h30M21.4 21.4l21.2 21.2M42.6 21.4 21.4 42.6" stroke="#9aa1b1" stroke-width="3" stroke-linecap="round"/>'
            '<circle cx="32" cy="32" r="5" fill="#6b7183"/></svg>',
}
# never the first question of a session (teacher / editor r2: they make her laugh, but should not open a list)
NOT_FIRST = {'pipi', 'caca'}
# clips heard wrongly by the speech check (science / teacher r2): a new take is needed (voice_build.py --redo)
REDO = ['PE:L:è', 'RW:bobo', 'RW:pédalo', 'RW:dos', 'RW:flèche']

# ---------- the lists, in the order of the screen ----------
# design r2: three headings that say what is inside (Lettres muettes are words)
GROUPS = [
    {'id': 'lettres', 'title': 'Les lettres', 'lists': ['voyelles', 'consonnes']},
    {'id': 'sons', 'title': 'Les sons', 'lists': ['syllabes', 'nasales']},
    {'id': 'mots', 'title': 'Les mots', 'lists': ['muettes', 'mots-1', 'mots-2', 'mots-3']},
]
# icon: the content itself in the white disc (design r2): `glyph` letters (a grey `mute` end for the silent letter) or
# `books` (1, 2, 3 small stacked books for the three levels)
LISTS = {
    'voyelles': {'title': 'Voyelles', 'detail': 'a, e, i, o, u, é, è', 'glyph': 'a é', 'tone': 'rose'},
    'consonnes': {'title': 'Consonnes', 'detail': 'b, c, d, f, m…', 'glyph': 'b m', 'tone': 'lavender'},
    'syllabes': {'title': 'Syllabes', 'detail': 'ba, cha, lo, pu…', 'glyph': 'ma', 'tone': 'mint'},
    'nasales': {'title': 'Voyelles nasales', 'detail': 'on, an, en, in, ain, ein, un', 'glyph': 'on', 'tone': 'sky',
                'note': 'an et en chantent pareil ; in, ain, ein et un aussi.'},
    'muettes': {'title': 'Lettres muettes', 'detail': 'chat, lit, pied…', 'glyph': 'cha', 'mute': 't', 'tone': 'sand'},
    'mots-1': {'title': 'Niveau 1', 'detail': 'papa, moto, vélo…', 'books': 1, 'tone': 'mint', 'level': 1},
    'mots-2': {'title': 'Niveau 2', 'detail': 'chat, poire, bateau…', 'books': 2, 'tone': 'sky', 'level': 2},
    'mots-3': {'title': 'Niveau 3', 'detail': 'mouton, lapin, éléphant…', 'books': 3, 'tone': 'lavender', 'level': 3},
}
# a list with fewer readable items than this at the mission she has reached says « Bientôt : après la mission N »
SOON_BELOW = 6
# questions in one round: 20, like the online game's phonics modes (owner, 5 Dec: two worlds of ten crystals)
SESSION = 20
