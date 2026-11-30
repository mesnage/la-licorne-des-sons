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

BLENDS = {
    1: [('la-pin', 'lapin', ['vache', 'fleur']), ('ba-teau', 'bateau', ['singe', 'tomate'])],
    2: [('cha-peau', 'chapeau', ['vélo', 'fraise']), ('ca-nard', 'canard', ['pomme', 'étoile'])],
    3: [('so-leil', 'soleil', ['banane', 'dauphin']), ('mai-son', 'maison', ['tortue', 'requin'])],
    4: [('gâ-teau', 'gâteau', ['nuage', 'crayon']), ('é-lé-phant', 'éléphant', ['souris', 'bonbon'])],
    5: [('r~a', 'rat', ['lune', 'moto']), ('pou-ssin', 'poussin', ['ballon', 'avion'])],
    6: [('r~i', 'riz', ['chat', 'tulipe']), ('mou-ton', 'mouton', ['fleur', 'cadeau'])],
    7: [('l~i', 'lit', ['poule', 'requin']), ('to-mate', 'tomate', ['nuage', 'vache'])],
    8: [('l~a-m~a', 'lama', ['tigre', 'étoile']), ('ca-mion', 'camion', ['banane', 'dent'])],
    9: [('r~a', 'rat', ['moto', 'singe']), ('tam-bour', 'tambour', ['fraise', 'dauphin'])],
    10: [('m~é-m~é', 'mémé', ['mouton', 'chat']), ('ba-lon', 'ballon', ['bateau', 'crayon'])],
    11: [('r~i', 'riz', ['robot', 'sac']), ('ca-rotte', 'carotte', ['camion', 'bébé'])],
    12: [('l~a-m~a', 'lama', ['lapin', 'vélo']), ('pi-zza', 'pizza', ['pomme', 'nuage'])],
    13: [('m~é-m~é', 'mémé', ['moto', 'fraise']), ('dra-gon', 'dragon', ['dauphin', 'lune'])],
    14: [('l~i', 'lit', ['lion', 'singe']), ('gâ-teau', 'gâteau', ['girafe', 'bonbon'])],
    15: [('s~o', 'seau', ['sac', 'tortue']), ('sa-pin', 'sapin', ['sucette', 'poule'])],
    16: [('f~é', 'fée', ['fraise', 'lit']), ('fu-sée', 'fusée', ['fourmi', 'robot'])],
    17: [('s~i', 'scie', ['singe', 'lune']), ('four-mi', 'fourmi', ['fleur', 'cadeau'])],
    18: [('n~é', 'nez', ['nid', 'moto']), ('noi-sette', 'noisette', ['nuage', 'pomme'])],
    19: [('l~u~n', 'lune', ['lion', 'vélo']), ('lu-nettes', 'lunettes', ['lapin', 'sucette'])],
    20: [('n~i', 'nid', ['nez', 'lait']), ('ra-dio', 'radio', ['robot', 'fleur'])],
    21: [('ch~a-m~o', 'chameau', ['chapeau', 'tortue']), ('cho-co-lat', 'chocolat', ['chaussure', 'cheval'])],
    22: [('r~ou', 'roue', ['riz', 'rat']), ('ch~ou', 'chou', ['chat', 'chien'])],
    23: [('l~ou', 'loup', ['lion', 'lit']), ('s~ou-r~i', 'souris', ['sapin', 'serpent'])],
    24: [('s~o', 'seau', ['sac', 'sucette']), ('vio-lon', 'violon', ['valise', 'voiture'])],
    25: [('r~ou', 'roue', ['robot', 'rose']), ('ca-deau', 'cadeau', ['carotte', 'chapeau'])],
    26: [('v~é-l~o', 'vélo', ['vache', 'lune']), ('mou-ton', 'mouton', ['moto', 'mouche'])],
    27: [('s~ou-r~i', 'souris', ['serpent', 'sapin']), ('ca-nard', 'canard', ['camion', 'chat'])],
    28: [('ch~ou', 'chou', ['cheval', 'chapeau']), ('fro-mage', 'fromage', ['fraise', 'fusée'])],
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
