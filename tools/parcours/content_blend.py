# -*- coding: utf-8 -*-
"""Blending game (« Écoute, colle les sons, trouve l'image ») and the closed list of words heard in listening games.

BLENDS: the curated items of missions 1-30, never drawn from the whole recording stock (review p1). Review p2: two or
three items a mission, the shortest first, never the clip of the day's model, the same word at most twice in 1-30 and
never in two missions in a row (« lit » came back four times), no « renard ».
Specs: « la-pin » = syllables said one after the other (« la… pin »); « l~i » = one continuous clip where Robin
glides from sound to sound (« llllll iiiiii », each sound about 0.6 s); « l~a-m~a » = a two-syllable word said as two
held syllables (« llllaaaa… mmmmaaaa »: the CSEN step between syllables and phonemes). Glides use continuous sounds
already taught, never a stop, a schwa or a consonant cluster, and end on a vowel (one exception asked by the plan: « lune »,
M19, ends on a held n). Stages (CSEN p. 8-9): syllables only in missions 1-4, held glides from mission 5 (their own
format day), syllables again for p (29-30). Foils: a different first sound up to mission 9, then one foil shares the
first sound, from mission 21 both may. Words used as foils (and as « non » words of the listening games) rotate: a word
comes back only after two missions without it (validate.py).
FAMILIAR: everyday things a five-year-old names at once, each with a clear picture: the only words the listening
games of missions 1-30 may use (premier/dernier son, syllables, rhymes, blending and its foils). validate.py checks.
"""
# review p2: longer runs so that each sound lasts about 0.6 s; no schwa in a glide (it cannot be held: « euuu » gave eu)
STRETCH = {'l': 'llllll', 'r': 'rrrrrr', 'm': 'mmmmmm', 'n': 'nnnnnn', 's': 'ssssss', 'f': 'ffffff', 'v': 'vvvvvv',
           'ch': 'chhhhhh', 'j': 'jjjjjj', 'a': 'aaaaaa', 'i': 'iiiiii', 'o': 'oooooo', 'u': 'uuuuuu', 'ou': 'ouuuuuu',
           'é': 'éééééé'}
# review p3: texts written for the voice where the recogniser kept failing, and the texts of glides it heard right
# (their recordings are reused): « la… pain » (« pin » was heard « Tang »), « pou… sin » (« ssin » was spelled), a
# closed o written « ô » (« l~o » was heard « l'or »), shorter consonant runs for é and ou (« Mme… », « Rrrr »)
BLEND_TEXT = {
    'la-pin': 'la… pain', 'sa-pin': 'sa… pain', 'pou-ssin': 'pou… sin', 'ca-deau': 'ca… do',
    'l~o': 'llllôôôôôô', 'r~é': 'rrrréééééé', 'f~é': 'ffffééééé', 'n~é': 'nnnnéééééé', 'm~é-m~é': 'mmmméééé… mmmméééé',
    'r~ou': 'rrrrouuuuu', 'l~ou': 'llllouuuuu',
    # heard right as recorded (voice-check.json): keep their texts so the recordings stay valid
    's~ou~r~i': 'ssssouuuurrrriiii', 'm~u~r': 'mmmmuuuurrrr',
}
# keys of the blends and models re-recorded for review p3 (voice_build.py --redo): see tools/parcours/README.md
REDO_P3 = ['RB:la-pin', 'RB:sa-pin', 'RB:pou-ssin', 'RB:ca-deau', 'RB:l~o', 'RB:r~é', 'RB:f~é', 'RB:n~é', 'RB:m~é-m~é', 'RB:r~ou']

BLENDS = {
    # review p3: on the day of a new letter one item uses that letter (M7 moto, M12 mur, M26 vélo); a word blended
    # twice is seven missions apart or more where possible; foils of a sound's first blending never start like it
    1: [('la-pin', 'lapin', ['vache', 'fleur']), ('ba-teau', 'bateau', ['singe', 'tomate'])],
    2: [('pi-zza', 'pizza', ['vélo', 'fraise']), ('ca-nard', 'canard', ['pomme', 'étoile'])],
    3: [('so-leil', 'soleil', ['banane', 'dauphin']), ('mai-son', 'maison', ['tortue', 'requin'])],
    4: [('gâ-teau', 'gâteau', ['nuage', 'crayon']), ('é-lé-phant', 'éléphant', ['souris', 'bonbon'])],
    5: [('l~i', 'lit', ['vache', 'robot']), ('ca-rotte', 'carotte', ['bébé', 'pomme'])],
    6: [('r~a', 'rat', ['lune', 'moto']), ('pou-ssin', 'poussin', ['ballon', 'avion'])],
    7: [('mo-to', 'moto', ['sapin', 'fraise']), ('r~i', 'riz', ['chat', 'tulipe'])],
    8: [('l~a', 'lait', ['robot', 'singe']), ('to-mate', 'tomate', ['nuage', 'vache'])],
    9: [('l~a-m~a', 'lama', ['tigre', 'étoile']), ('mou-ton', 'mouton', ['fleur', 'cadeau'])],
    10: [('l~i', 'lit', ['pomme', 'tulipe']), ('dra-gon', 'dragon', ['crayon', 'sapin'])],
    11: [('m~é-m~é', 'mémé', ['chat', 'vache']), ('ba-lon', 'ballon', ['bateau', 'avion'])],
    12: [('m~u~r', 'mur', ['poule', 'tomate']), ('tam-bour', 'tambour', ['fraise', 'dauphin'])],
    13: [('r~a', 'rat', ['moto', 'singe']), ('ba-nane', 'banane', ['bonbon', 'pomme'])],
    14: [('r~i', 'riz', ['robot', 'sac']), ('gâ-teau', 'gâteau', ['girafe', 'crayon'])],
    15: [('s~o', 'seau', ['tortue', 'lapin']), ('sa-pin', 'sapin', ['sucette', 'poule'])],
    16: [('f~é', 'fée', ['fraise', 'lit']), ('fu-sée', 'fusée', ['fourmi', 'bateau'])],
    17: [('s~i', 'scie', ['singe', 'lune']), ('four-mi', 'fourmi', ['fleur', 'cadeau'])],
    18: [('n~é', 'nez', ['sac', 'pomme']), ('noi-sette', 'noisette', ['nuage', 'tulipe'])],
    19: [('n~i', 'nid', ['vélo', 'banane']), ('me-lon', 'melon', ['moto', 'fraise'])],
    20: [('l~a-m~a', 'lama', ['lapin', 'singe']), ('ra-dio', 'radio', ['robot', 'fleur'])],
    21: [('ch~a-m~o', 'chameau', ['tortue', 'pomme']), ('cho-co-lat', 'chocolat', ['chaussure', 'cheval'])],
    22: [('r~ou', 'roue', ['riz', 'rat']), ('mou-ton', 'mouton', ['mouche', 'tigre'])],
    23: [('l~u~n', 'lune', ['robot', 'girafe']), ('ch~ou', 'chou', ['chat', 'chien'])],
    24: [('s~ou~r~i', 'souris', ['sapin', 'serpent']), ('ca-deau', 'cadeau', ['carotte', 'chapeau'])],
    25: [('ch~a', 'chat', ['vache', 'lapin']), ('fro-mage', 'fromage', ['fraise', 'fusée'])],
    26: [('v~é-l~o', 'vélo', ['voiture', 'lune']), ('vio-lon', 'violon', ['chameau', 'robot'])],
    27: [('f~é', 'fée', ['moto', 'tomate']), ('ca-nard', 'canard', ['camion', 'chat'])],
    28: [('ch~ou', 'chou', ['cheval', 'chapeau']), ('é-toile', 'étoile', ['école', 'éléphant'])],
    29: [('pou-ssin', 'poussin', ['pomme', 'pirate']), ('pi-zza', 'pizza', ['pain', 'tortue'])],
    30: [('pa-ra-pluie', 'parapluie', ['papillon', 'poisson']), ('pi-rate', 'pirate', ['panda', 'lapin'])],
}


FAMILIAR = set('''
ananas avion arbre abeille âne étoile éléphant école oreille orange ours oiseau hibou île
lapin lune lit loup lion lama lait lampe livre licorne lunettes
moto mouton mouche maison main mur melon miel
souris soleil sac serpent sapin seau singe sucette savon scie
fée feu fleur fourmi frite fraise fromage fusée fil
nez nid nuage noisette nounours neige nuit
chat chapeau cheval chien chou chaussure chameau chemise chocolat chouette
vache vélo valise voiture violon
poule pomme poisson papillon parapluie pirate pizza poussin
riz rat roue rose renard robot radio requin raisin
tortue tutu tomate tulipe tigre téléphone tambour tente
banane bateau bébé ballon bonbon
gâteau girafe garçon
canard cadeau camion carotte citron coccinelle crayon
dauphin dragon dent
eau auto mémé panda papa pain patate
'''.split())
