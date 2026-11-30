# -*- coding: utf-8 -*-
"""Blending game (« Écoute, colle les sons, trouve l'image ») and the closed list of words heard in listening games.

BLENDS: one curated item per mission 1-30, never drawn from the whole recording stock (review p1, all three
reviewers). Spec « la-pin »: two syllables said one after the other (« la… pin »); spec « l~i »: one continuous clip
where Robin glides from sound to sound (« lllliiii »), continuous consonants only (no p, t, k, b, d, g held or
isolated), no consonant cluster, every sound already taught. Stages (CSEN p. 8-9: syllables, then onset + rime,
then phonemes): syllables in missions 1-2 (and when no picture can be made of taught sounds), then CV words, then
CVC/CVCV words; foils are clearly different pictures (another first sound) up to mission 10, then one foil shares
the first sound, and from mission 21 both may. Mission 29-30 (p, the first stop): syllables only.
FAMILIAR: everyday things a five-year-old names at once, each with a clear picture: the only words the listening
games of missions 1-30 may use (premier/dernier son, syllables, rhymes, blending and its foils). validate.py checks.
"""

BLENDS = {
    1: ('la-pin', 'lapin', ['moto', 'lune']),
    2: ('cha-peau', 'chapeau', ['vélo', 'poule']),
    3: ('l~i', 'lit', ['moto', 'chat']),
    4: ('é-lé-phant', 'éléphant', ['tortue', 'souris']),
    5: ('r~i', 'riz', ['lune', 'vache']),
    6: ('r~a', 'rat', ['lit', 'poule']),
    7: ('l~i', 'lit', ['lune', 'rat']),
    8: ('l~a~m~a', 'lama', ['moto', 'chat']),
    9: ('m~u~r', 'mur', ['poule', 'lapin']),
    10: ('é-toile', 'étoile', ['avion', 'tortue']),
    11: ('l~a~m~a', 'lama', ['lapin', 'vache']),
    12: ('r~i', 'riz', ['rat', 'moto']),
    13: ('m~u~r', 'mur', ['moto', 'lune']),
    14: ('l~i', 'lit', ['lune', 'riz']),
    15: ('s~o', 'seau', ['sac', 'lune']),
    16: ('f~é', 'fée', ['feu', 'lune']),
    17: ('f~i~l', 'fil', ['fée', 'sac']),
    18: ('n~i', 'nid', ['nuage', 'lune']),
    19: ('r~e~n~a~r', 'renard', ['rat', 'lune']),
    20: ('l~u~n', 'lune', ['lit', 'nid']),
    21: ('ch~a', 'chat', ['chou', 'lune']),
    22: ('l~ou', 'loup', ['lune', 'lit']),
    23: ('m~ou~ch', 'mouche', ['mur', 'moto']),
    24: ('v~a~ch', 'vache', ['vélo', 'chat']),
    25: ('r~ou', 'roue', ['rat', 'riz']),
    26: ('v~é~l~o', 'vélo', ['vache', 'lapin']),
    27: ('s~ou~r~i', 'souris', ['soleil', 'sapin']),
    28: ('ch~ou', 'chou', ['chat', 'chapeau']),
    29: ('pa-pi-llon', 'papillon', ['poule', 'lune']),
    30: ('pa-ra-pluie', 'parapluie', ['papillon', 'vélo']),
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
'''.split())
