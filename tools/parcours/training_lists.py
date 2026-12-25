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
# Round 3 (owner, 6 Dec; training_audit.py): example words heard as another word by the speech check AND whose target
# vowel the acoustics did not find are replaced (lit « littéralement » -> radis, flèche « Flesh » -> left out), and a few
# that the speech check heard wrongly where a clean recording of another word exists (nid « L'Ici » -> tapis, plume
# « Trun » -> tortue; consonants: cadeau « Cadou » -> crabe, gorille « Gory » -> garçon, nid -> neige, poule « Toul »
# -> pirate, roi « Au revoir » -> rose, quille « Kia » left out). Others the speech check misheard stay, for a listen
# (AUDIT.md lists them).
VOWELS = {
    'a': ('a', ['avion', 'arbre', 'canard']),
    # science r2 6.2-5: an « e » that does not drop in speech (after two consonants, or opening the word), not ch'val /
    # m'lon (grenouille has a, o, u, i all taken by its own letters: no second wrong door could be shown)
    'e': ('@', ['brebis', 'crevette', 'requin']),
    'i': ('i', ['radis', 'tigre', 'tapis']),
    'o': ('o', ['moto', 'robot', 'domino']),
    'u': ('y', ['lune', 'tortue', 'mur']),
    'é': ('e', ['bébé', 'café', 'vélo']),
    'è': ('E', ['chèvre', 'rivière']),
}
# consonant -> (sound family, example words). Said by its NAME (« Trouve la lettre, B ! »: bé), except where the name
# and the example word disagree (science / teacher r2: C « sé » + canard, G « jé » + gâteau, H + hibou): see SOUND_SAID.
CONSONANTS = {
    'b': ('b', ['bateau', 'ballon']), 'c': ('k', ['canard', 'crabe']), 'd': ('d', ['dragon', 'dé']),
    'f': ('f', ['fusée', 'fraise']), 'g': ('g', ['gâteau', 'garçon']), 'h': ('h', ['hibou']),
    'j': ('Z', ['jardin', 'jus']), 'k': ('k', ['kangourou']), 'l': ('l', ['lune', 'lapin']),
    'm': ('m', ['moto', 'maison']), 'n': ('n', ['neige', 'nuage']), 'p': ('p', ['pomme', 'pirate']),
    'q': ('k', ['quatre']), 'r': ('R', ['robot', 'rose']), 's': ('s', ['sac', 'savon']),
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
# Round 3 (owner, 6 Dec; acoustic audit + the Mac's speech check): syllables whose « Où est le son, x ? » take is
# another sound. They get a new line (key 'PE:S2:' + syllable) whose text makes the voice say the plain syllable, and
# wait for it (the old take is never played again):
#   to  heard « deux », its vowel nearer [ø]/[y] than [o]  -> « tôt » (said [to])
#   no  heard « non », its vowel nearer [ɔ̃]                 -> « nos » (said [no])
#   gu  heard « songue » (no pause, vowel nearer [ø])       -> a longer pause before it
#   chi heard « ti »                                         -> a longer pause before it
#   ji  heard « di » and, owner 6 Dec, « it must be ji like the letter j » -> « j'y » (said [ʒi])
SYL_SAY = {'to': 'Où est le son… tôt ?', 'no': 'Où est le son… nos ?', 'gu': 'Où est le son… gu ?', 'chi': 'Où est le son… chi ?',
           'ji': "Où est le son… j'y ?"}

# ---------- Lettres muettes: the last letter is written, not heard ----------
SILENT = ['chat', 'rat', 'lit', 'nid', 'riz', 'nez', 'pied', 'lait', 'loup', 'souris', 'tapis', 'radis', 'robot', 'chaud', 'dos', 'pot', 'gros', 'petit', 'bout', 'drap', 'sirop', 'canard', 'dent', 'vent', 'grand', 'froid', 'bois', 'bas', 'vert', 'gris', 'rond', 'long', 'bras', 'nuit']
# segment.py does not know these spellings (« ie » of pied, final z of riz): their pronunciation is given here and they
# are only offered as « listen, find the written word » (no blending help needs their tiles)
MANUAL_PH = {'pied': 'p j e', 'riz': 'R i'}

# ---------- Voyelles nasales: grapheme -> (family, example words with no other nasal) ----------
# on | an = en | in = ain = ein = un (the main game's families: two spellings of one sound never meet on the doors)
# Owner, 5 Dec (« roue » round 2): the same ein/un sound kept coming back. A round balances the three sounds (on, an,
# in) and draws a spelling inside its sound by its weight (`NASAL_WEIGHT`: the common on, an, en, in; ain rarely; ein
# and un very rarely). Owner, 6 Dec (round 3): « some entire words when we are looking only for sounds »: the list asks
# only « Cherche bien le son… » with three spellings on the doors; the example word is only heard (« Comme dans… »).
# Examples left out (their recording was heard with another vowel by the speech check and sounds closer to another
# nasal: re-listen before using them): ange (« Onge »), parfum (RW:parfum « Parfait »); round 3: pain (100 ms of [n]
# after its vowel, nearer [e] than [ɛ̃]: « paine »?). Round 3 added danse (« an » like in « dans »), grand, éléphant
# (the « an » sound fills a third of a round while « en » waits for its spelled line) and demain (heard right).
NASALS = {
    'on': ('on', ['mouton', 'ballon', 'bonbon', 'cochon', 'citron', 'savon', 'violon', 'melon', 'dragon']),
    'an': ('an', ['panda', 'gant', 'orange', 'danse', 'grand', 'éléphant']),
    'en': ('an', ['dent', 'vent', 'tente', 'serpent', 'ventre']),
    'in': ('in', ['lapin', 'sapin', 'raisin', 'jardin', 'patin', 'lutin', 'moulin']),
    'ain': ('in', ['main', 'train', 'bain', 'demain']),
    'ein': ('in', ['ceinture', 'peinture', 'plein']),
    'un': ('in', ['lundi', 'brun']),
}
# a spelling's weight inside its sound (each sound weighs the same in a round): common spellings first
NASAL_WEIGHT = {'on': 1, 'an': 0.6, 'en': 0.4, 'in': 0.62, 'ain': 0.24, 'ein': 0.07, 'un': 0.07}
# Owner, 6 Dec (round 3): « the nasal vowel an is pronounced "ane"; it should be an like in "dans" ». The acoustic audit
# (tools/parcours/sound_check.py, training_audit.py) confirmed it: in « Cherche bien le son, an ! » the sound after the
# comma ends in 160 ms of [n] (« ane »), and « an » inside « …le son, an, écrit, e, n ! » is nearer [ɛ̃] than [ɑ̃]. An
# isolated nasal vowel is therefore never left to the text-to-speech any more: every « Cherche bien le son » question
# plays the owner's APPROVED phoneme recording (audio/phonemes-guillaume, listened 1–2 Dec) after a carrier line, then
# « Comme dans… » + the example word. A second spelling of a sound is spelled after it (CLAUDE.md rule 2).
#   spelling -> (approved phoneme key, spelled line key or None)
NASAL_SAY = {
    'on': ('P:robin:on', None), 'an': ('P:robin:an', None), 'in': ('P:robin:in', None), 'un': ('P:robin:un', None),
    # owner, 6 Dec (listening page): « no need to say "écrit, e, n" — just "Cherche bien le son [en]… comme dans…
    # dent" »: a second spelling plays the same approved sound, never spelled out
    'en': ('P:robin:an', None), 'ain': ('P:robin:in', None), 'ein': ('P:robin:in', None),
}
# the spelled part, said after the approved sound (key 'PE:N:ecrit-' + spelling)
NASAL_SPELL = {'en': 'écrit, e, n !', 'ain': 'écrit, a, i, n !', 'ein': 'écrit, e, i, n !'}
# The round-2 lines that are still recorded and that the acoustic audit heard right are played until the new carrier is
# recorded (« fallback »); the others are never played again: PE:N:an (« ane »), PE:N:on (half [o]), PE:N:en (« an »
# nearer [ɛ̃]), PE:N:ein (« in » nearer [i]), PE:N:ou-an (« ane »). Key = 'PE:N:' + spelling.
NASAL_LINE_OK = {'in': 'Cherche bien le son, in !', 'un': 'Cherche bien le son, un !'}
# the carrier lines that come before an approved phoneme (new clips, key 'PE:i:' + name). Until they are recorded the
# parcours' own F1 instruction (« Écoute bien ce son. Où est-il écrit ? Touche-le ! », recorded) carries the phoneme,
# as for C and G.
CARRIER = {'cherche': 'Cherche bien le son…', 'lettre': 'Trouve la lettre…'}
# vowels said with the owner's approved phoneme instead of their « Trouve la lettre, x ! » line (the audit did not hear
# the line's vowel as the sound: « e » nearer [o]/[u] than [ə])
VOWEL_APPROVED = {'e': 'P:robin:schwa'}
# the approved phoneme of each vowel (sound_check.py compares the lines with them)
VOWEL_PHONEME = {'a': 'a', 'e': 'schwa', 'i': 'i', 'o': 'o', 'u': 'u', 'é': 'e', 'è': 'e-open'}
# segment.py cannot read these two: the mission from which they count as readable (like « nez », ez_final)
MANUAL_DAY = {'pied': 82, 'riz': 82}

# ---------- Mots, three levels (checked with segment.py by training_build.py) ----------
# Niveau 1: simple sounds put together (consonant + vowel syllables only, no silent letter, no digraph but ch).
WORDS_1 = ['papa', 'pipi', 'caca', 'dodu', 'moto', 'lama', 'vélo', 'café', 'bébé', 'judo', 'sofa', 'puma', 'coco', 'dodo', 'tutu', 'papi', 'mémé', 'midi', 'joli', 'ami', 'épi', 'été', 'pâté', 'tipi', 'bobo', 'menu', 'mari', 'ravi', 'sali', 'salé', 'lavé', 'fini', 'chéri', 'caché', 'raté', 'tiré', 'mimé', 'ramé', 'filé', 'jeté', 'relu']
# Niveau 2: harder (digraphs ou / oi / au / eau / ch, clusters, silent letters, closed syllables), at most two
# syllables, no nasal vowel.
WORDS_2 = ['chat', 'lit', 'loup', 'roue', 'poule', 'chou', 'mouche', 'vache', 'bol', 'sac', 'mur', 'lune', 'robe', 'rose', 'poire', 'roi', 'fleur', 'feu', 'bateau', 'gâteau', 'cadeau', 'oiseau', 'étoile', 'tortue', 'tulipe', 'cheval', 'chèvre', 'crabe', 'fraise', 'frite', 'glace', 'plage', 'plume', 'pluie', 'arbre', 'tigre', 'livre', 'souris', 'fourmi', 'bougie', 'banane', 'tomate', 'girafe', 'genou', 'valise', 'auto', 'balle', 'bleu', 'blé', 'bouche', 'cabane', 'carte', 'cloche', 'clé', 'cou', 'crêpe', 'dune', 'eau', 'fil', 'four', 'fusée', 'fée', 'fête', 'gare', 'jeu', 'jupe', 'laine', 'nez', 'sol', 'tapis']
# Niveau 3: more varied words, with nasal vowels, often longer.
WORDS_3 = ['mouton', 'lapin', 'poisson', 'ballon', 'bonbon', 'jardin', 'dauphin', 'maison', 'citron', 'cochon', 'dragon', 'serpent', 'tambour', 'raisin', 'sapin', 'requin', 'savon', 'violon', 'avion', 'lion', 'train', 'pain', 'main', 'tente', 'gant', 'orange', 'panda', 'singe', 'lampe', 'jambon', 'melon', 'coussin', 'poussin', 'lutin', 'patin', 'rivière', 'bain', 'bouton', 'brun', 'chaton', 'chemin', 'chien', 'coin', 'copain', 'danse', 'dent', 'dessin', 'enfant', 'jambe', 'jeton', 'maman', 'matin', 'moulin', 'ombre', 'ongle', 'pin', 'plante', 'point', 'pont', 'rond', 'salon', 'vent']

# pictures an emoji shows wrongly for these words (🐻 for papa, 🐻👓 for papi): no picture, they are read or heard
NO_PIC = {'papa', 'papi', 'sofa'}
# no emoji newer than Unicode 13.1 (older iPads show an empty box: alpha r2 bug 5): drawn here, flat fills
PICS = {
    'nid': '<svg class="p-drawn tr-pic" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 34c3 15 15 22 26 22s23-7 26-22Z" fill="#a8743f"/>'
           '<path d="M8 36c8 4 18 5 24 5s16-1 24-5M12 44c6 3 13 4 20 4s14-1 20-4" fill="none" stroke="#7a4f27" stroke-width="2.5" stroke-linecap="round"/>'
           '<ellipse cx="22" cy="32" rx="7" ry="9" fill="#dff1ff"/><ellipse cx="33" cy="30" rx="7" ry="9.5" fill="#f4fbff"/><ellipse cx="44" cy="32" rx="7" ry="9" fill="#dff1ff"/>'
           '<path d="M4 34c6-3 12-2 16 0M44 34c6-2 12-3 16 0" fill="none" stroke="#c99560" stroke-width="3" stroke-linecap="round"/></svg>',
    # La lettre cachée: the domino of the page (assets/storybook/domino.svg), flat fills
    'domino': '<svg class="p-drawn tr-pic" viewBox="0 0 96 56" aria-hidden="true"><rect x="3" y="3" width="90" height="50" rx="9" fill="#fffaf1" stroke="#4b3160" stroke-width="4"/>'
              '<path d="M48 7v42" stroke="#4b3160" stroke-width="2"/><g fill="#4b3160"><circle cx="19" cy="17" r="4"/><circle cx="35" cy="39" r="4"/>'
              '<circle cx="63" cy="17" r="4"/><circle cx="79" cy="17" r="4"/><circle cx="63" cy="39" r="4"/><circle cx="79" cy="39" r="4"/></g></svg>',
    'roue': '<svg class="p-drawn tr-pic" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#4a4a5a"/><circle cx="32" cy="32" r="19" fill="#d9dde6"/>'
            '<circle cx="32" cy="32" r="15" fill="#f4f6fa"/><path d="M32 17v30M17 32h30M21.4 21.4l21.2 21.2M42.6 21.4 21.4 42.6" stroke="#9aa1b1" stroke-width="3" stroke-linecap="round"/>'
            '<circle cx="32" cy="32" r="5" fill="#6b7183"/></svg>',
}
# ---------- La lettre cachée (owner, 6 Dec: the page « La lettre cachée » becomes a list of the wheel) ----------
# A word is shown with one letter hidden, its picture beside it; Guillaume says the word (« Il manque une lettre !
# Écoute bien… » + the word's own recording); three letters on the doors. The page's three levels become the three
# parts of one round of twenty: « Je découvre » (the first letter, the whole word written above as a model),
# « Je cherche » (the second letter, the picture and the voice only), « Je lis » (a letter in the middle of a longer
# word). (word, index of the hidden letter); the hidden letter is always a grapheme by itself (never a letter of ou,
# ch, an…), so the word still reads right once completed. The wrong letters are chosen by training_build.py: each
# makes a word that does not exist (wordfreq), never a sound close to the answer nor a mirror letter (b d p q).
CACHEE = {
    1: [('moto', 0), ('lama', 0), ('vélo', 0), ('café', 0), ('puma', 0), ('judo', 0), ('lune', 0), ('robe', 0),
        ('rose', 0), ('bébé', 0), ('tutu', 0), ('coco', 0)],
    2: [('tigre', 1), ('livre', 1), ('tortue', 1), ('tulipe', 1), ('puma', 1), ('valise', 1), ('girafe', 1),
        ('canard', 1), ('cochon', 1), ('judo', 1), ('bébé', 1), ('requin', 1)],
    3: [('domino', 2), ('banane', 2), ('tomate', 2), ('canapé', 2), ('cabane', 2), ('patin', 2), ('mouton', 3), ('savon', 2), ('sapin', 2), ('lapin', 2), ('melon', 2), ('citron', 2), ('bouton', 3)],
}
# the three parts of a round of twenty (6 + 7 + 7), the page's level names kept for the parents
CACHEE_LEVELS = [{'level': 1, 'name': 'Je découvre', 'n': 6, 'model': True},
                 {'level': 2, 'name': 'Je cherche', 'n': 7, 'model': False},
                 {'level': 3, 'name': 'Je lis', 'n': 7, 'model': False}]
# the page's own wrong letters where they still make no word
CACHEE_FOILS = {('vélo', 0): ['j', 'z'], ('moto', 0): ['j', 'z'], ('lama', 0): ['v', 'j'], ('lune', 0): ['j', 'z'], ('puma', 1): ['i', 'o'],
                ('domino', 2): ['f', 'v'], ('tomate', 2): ['j', 'v'], ('banane', 2): ['j', 'v']}
CACHEE_LINE = 'Il manque une lettre ! Écoute bien le mot…'

# never the first question of a session (teacher / editor r2: they make her laugh, but should not open a list)
NOT_FIRST = {'pipi', 'caca'}
# clips heard wrongly by the speech check (science / teacher r2): a new take is needed (voice_build.py --redo)
REDO = ['PE:L:è', 'RW:bobo', 'RW:pédalo', 'RW:dos', 'RW:flèche']

# ---------- the lists, in the order of the screen ----------
# design r2: three headings that say what is inside (Lettres muettes are words)
GROUPS = [
    {'id': 'lettres', 'title': 'Les lettres', 'lists': ['voyelles', 'consonnes']},
    {'id': 'sons', 'title': 'Les sons', 'lists': ['syllabes', 'nasales']},
    {'id': 'mots', 'title': 'Les mots', 'lists': ['muettes', 'mots-1', 'mots-2', 'mots-3', 'cachee']},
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
    'mots-3': {'title': 'Niveau 3', 'detail': 'mouton, lapin, dauphin…', 'books': 3, 'tone': 'lavender', 'level': 3},
    'cachee': {'title': 'La lettre cachée', 'detail': 'l_ne, mo_o, to_ate…', 'glyph': 'a_c', 'tone': 'rose',
               'note': 'Il manque une lettre : on retrouve laquelle. Au début le mot est écrit en entier pour aider.'},
}
# a list with fewer readable items than this at the mission she has reached says « Bientôt : après la mission N »
SOON_BELOW = 6
# questions in one round: 20, like the online game's phonics modes (owner, 5 Dec: two worlds of ten crystals)
SESSION = 20
