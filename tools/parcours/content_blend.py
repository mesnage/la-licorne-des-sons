# -*- coding: utf-8 -*-
"""Blending game (« Écoute, colle les sons, trouve l'image ») and the closed list of words heard in listening games.

BLENDS: the curated items of missions 1-30, never drawn from the whole recording stock (review p1). Review p2: two or
three items a mission, the shortest first, never the clip of the day's model, the same word at most twice in 1-30 and
never in two missions in a row (« lit » came back four times), no « renard ».
Specs: « la-pin » = syllables said one after the other (« la… pin », Robin's TTS take); « l~i » = one continuous
glide from sound to sound (« llllll iiiiii », each sound about 0.6 s, assembled by glides.py); « l~a-m~a » = a two-syllable word said as two
held syllables (« llllaaaa… mmmmaaaa »: the CSEN step between syllables and phonemes). Glides use continuous sounds
already taught (è, heard only, for « lait »), never a stop, a schwa or a consonant cluster; review p4: they are assembled
from the approved sounds (glides.py), so a final held consonant keeps its release (« lune », « mouche », « vache »). Stages (CSEN p. 8-9): syllables only in missions 1-4, held glides from mission 5 (their own
format day), syllables again for p (29-30). Foils: a different first sound up to mission 9, then one foil shares the
first sound, from mission 21 both may. Words used as foils (and as « non » words of the listening games) rotate: a word
comes back only after two missions without it (validate.py).
FAMILIAR: everyday things a five-year-old names at once, each with a clear picture: the only words the listening
games of missions 1-30 may use (premier/dernier son, syllables, rhymes, blending and its foils). validate.py checks.
"""
# Review p4 (plan item 1b): a held glide (« l~a », « l~a-m~a », « l~u~n ») is no longer read by the TTS. It is
# assembled from Robin's approved isolated sounds by tools/parcours/glides.py (each sound held on one note, 50 ms
# equal-power crossfades) and played as « P:robin:glide:<spec> » (build_runtime.clip_key). GLIDE_SOUND: the graphemes a
# glide may hold, and the approved recording (audio/phonemes-robin/<id>.mp3) of each. Continuous sounds only, never a
# stop or a schwa. « è » is heard in a glide only (« llllèèèè » → lait, M8), never read before mission 61.
GLIDE_SOUND = {'l': 'l', 'r': 'r', 'm': 'm', 'n': 'n', 's': 's', 'f': 'f', 'v': 'v', 'ch': 'ch', 'j': 'j', 'z': 'z',
               'a': 'a', 'i': 'i', 'o': 'o', 'u': 'u', 'ou': 'ou', 'é': 'e', 'è': 'e-open'}
GLIDE_PH = {'l': 'l', 'r': 'R', 'm': 'm', 'n': 'n', 's': 's', 'f': 'f', 'v': 'v', 'ch': 'S', 'j': 'Z', 'z': 'z',
            'a': 'a', 'i': 'i', 'o': 'o', 'u': 'y', 'ou': 'u', 'é': 'e', 'è': 'E'}
# Review p5: the older Robin TTS glides the speech check heard wrongly (« LÔR », « RRRAAAAAN », « Rê », a sigh, « Mme »,
# « Neee… », « Mouh » and « Va » without their ch): never the default version of their glide (build_runtime.glide_source)
TTS_HEARD_WRONG = {'l~o', 'r~a', 'r~é', 'f~é', 'm~é-m~é', 'n~é', 'm~ou~ch', 'v~a~ch'}
HEARD_ONLY = {'è'}   # sounds a glide may hold before they are taught (an oral game: the child hears, never reads it)


def glide_sounds(spec):
    """« l~a-m~a » -> [['l', 'a'], ['m', 'a']] (recording ids, one list per held syllable); None for syllables."""
    if '~' not in spec:
        return None
    return [[GLIDE_SOUND[g] for g in chunk.split('~')] for chunk in spec.split('-')]


# Texts written for the TTS, for the blends said as syllables (« la… pain »: « pin » was heard « Tang »). Review p4:
# « ca… nar » (« Car, n'a-t-il pas… »), « ba… nane ! » (heard as silence), « meu… lon » (« Ne… Long »: the e of melon
# is a [ə], « meu » for the voice) are recorded again (REDO_P4).
BLEND_TEXT = {
    'la-pin': 'la… pain', 'sa-pin': 'sa… pain', 'pou-ssin': 'pou… sin', 'ca-deau': 'ca… do',
    'ca-nard': 'ca… nar', 'ba-nane': 'ba… nane !', 'me-lon': 'meu… lon', 'che-val': 'cheu… val',
    # review p5: the takes still heard wrongly (« La… Tain », « sa… tam », « Bah… tu… », « Camille », « FU C », « et les
    # fentes », « Poux, cin », « T'arras pluie »): new texts with the vowels held, so each piece is one clear syllable
    'la-pin': 'laaa… paaain', 'sa-pin': 'saaa… paaain', 'ba-teau': 'baaa… tôôô', 'ca-mion': 'caaa… miôôon',
    'fu-sée': 'fuuu… zéééé', 'é-lé-phant': 'ééé… lééé… faaan', 'pou-ssin': 'pouuu… sssain', 'pa-ra-pluie': 'paaa… raaa… pluuuie',
    # review p6: a held vowel never splits a digraph (« paaain » may be read [pa.ɛ̃], « faaan » [fan], « miôôon » [mjo.ɔ̃]):
    # the simple vowels are held, the digraph stays whole (« pain », « fant », « mion »)
    'la-pin': 'laaa… pain', 'sa-pin': 'saaa… pain', 'é-lé-phant': 'ééé… lééé… fant', 'ca-mion': 'caaa… mion',
}
# review p6: the takes whose texts changed (digraphs kept whole), recorded again by voice_build.py (new texts)
REDO_P6 = ['RB:la-pin', 'RB:sa-pin', 'RB:é-lé-phant', 'RB:ca-mion']
# keys of the syllable blends recorded again for review p4 (voice_build.py records them: their texts changed)
REDO_P4 = ['RB:ca-nard', 'RB:ba-nane', 'RB:me-lon']
# review p5: the eight weak syllable blends get new texts (above), hence new takes; listen to them before the pilot
# (« ca… mion » is no longer played in 1-30: lama is blended in mission 10 instead)
REDO_P5 = ['RB:la-pin', 'RB:sa-pin', 'RB:ba-teau', 'RB:ca-mion', 'RB:fu-sée', 'RB:é-lé-phant', 'RB:pou-ssin', 'RB:pa-ra-pluie']

BLENDS = {
    # review p3: on the day of a new letter one item uses that letter (M7 moto, M12 mur, M26 vélo); a word blended
    # twice is seven missions apart or more where possible; foils of a sound's first blending never start like it.
    # Review p4: a model's glide is never blended within seven missions of it (riz M7, nid M19, chou M23/M28, chat M25
    # were yesterday's model); « lait » is « llllèèèè » (l~a gave « la »); no foil of a new letter's day starts with
    # that letter (fée/fraise, vélo/voiture, poussin/pomme, chocolat/chaussure); scie (rare) is gone
    1: [('la-pin', 'lapin', ['vache', 'fleur']), ('ba-teau', 'bateau', ['singe', 'tomate'])],
    2: [('pi-zza', 'pizza', ['vélo', 'fraise']), ('ca-nard', 'canard', ['pomme', 'étoile'])],
    # review p5: the day of l blends a word with l (« li… corne »: Paillette is one), still in syllables (CSEN stages)
    # review p6: the day of l blends the held glide « llllliiii » (lit), the first continuous consonant's own game; « li…
    # corne » moves to mission 5; mission 4 practises l (« li… on »), not gâteau
    3: [('l~i', 'lit', ['robot', 'ballon']), ('mai-son', 'maison', ['tortue', 'requin'])],
    4: [('li-on', 'lion', ['nuage', 'crayon']), ('é-lé-phant', 'éléphant', ['souris', 'bonbon'])],
    5: [('li-corne', 'licorne', ['banane', 'dauphin']), ('ca-rotte', 'carotte', ['bébé', 'pomme'])],
    6: [('r~a', 'rat', ['lune', 'moto']), ('pou-ssin', 'poussin', ['ballon', 'avion'])],
    7: [('mo-to', 'moto', ['sapin', 'fraise']), ('ro-bot', 'robot', ['chat', 'tulipe'])],
    8: [('l~è', 'lait', ['singe', 'bateau']), ('to-mate', 'tomate', ['nuage', 'vache'])],
    # review p5: lama is read with voices on the day of m (heard blended, it would be read from memory): its glide moves
    # to mission 10, in place of « ca… mion » (heard « Camille »)
    # review p6: not « mai… son » again six missions after M3 (a clip comes back seven missions apart or more); orange
    # rather than marteau (the hammer 🔨 is a choice picture of the day's story question)
    9: [('o-range', 'orange', ['tigre', 'étoile']), ('mou-ton', 'mouton', ['fleur', 'cadeau'])],
    10: [('l~a-m~a', 'lama', ['pomme', 'tulipe']), ('dra-gon', 'dragon', ['crayon', 'sapin'])],
    11: [('m~é-m~é', 'mémé', ['chat', 'vache']), ('ba-lon', 'ballon', ['bateau', 'avion'])],
    # review p6: mur is read today: heard blended first, it was read from memory; « lu… nettes » carries the u
    12: [('lu-nettes', 'lunettes', ['poule', 'tomate']), ('tam-bour', 'tambour', ['fraise', 'dauphin'])],
    13: [('r~a', 'rat', ['moto', 'singe']), ('ba-nane', 'banane', ['bonbon', 'pomme'])],
    14: [('r~i', 'riz', ['robot', 'sac']), ('gâ-teau', 'gâteau', ['girafe', 'crayon'])],
    15: [('s~o', 'seau', ['tortue', 'lapin']), ('sa-pin', 'sapin', ['poule', 'nuage'])],
    16: [('f~é', 'fée', ['lune', 'moto']), ('fu-sée', 'fusée', ['bateau', 'tomate'])],
    17: [('sa-lade', 'salade', ['banane', 'ballon']), ('four-mi', 'fourmi', ['fleur', 'cadeau'])],
    18: [('n~é', 'nez', ['sac', 'pomme']), ('noi-sette', 'noisette', ['tulipe', 'girafe'])],
    19: [('che-val', 'cheval', ['chat', 'vache']), ('me-lon', 'melon', ['tigre', 'fraise'])],
    20: [('so-leil', 'soleil', ['lapin', 'singe']), ('ra-dio', 'radio', ['robot', 'fleur'])],
    21: [('ch~a-m~o', 'chameau', ['tortue', 'pomme']), ('cho-co-lat', 'chocolat', ['tomate', 'gâteau'])],
    22: [('r~ou', 'roue', ['riz', 'rat']), ('pou-le', 'poule', ['tigre', 'citron'])],
    23: [('l~u~n', 'lune', ['robot', 'girafe']), ('m~ou~ch', 'mouche', ['vache', 'lapin'])],
    24: [('s~ou~r~i', 'souris', ['sapin', 'serpent']), ('ca-deau', 'cadeau', ['carotte', 'ballon'])],
    25: [('cha-peau', 'chapeau', ['chat', 'gâteau']), ('fro-mage', 'fromage', ['fraise', 'fusée'])],
    # review p10: the opening of M26 talks about the bike: vache (glide already assembled) is blended that day, vélo in
    # M27 (glide already recorded); each keeps its day's foils (tomate comes back in M29)
    26: [('v~a~ch', 'vache', ['lune', 'tomate']), ('vio-lon', 'violon', ['chameau', 'robot'])],
    # review p5: no fée and canard again (M16, M2): radio, and vache from the glide; M28 salade, étoile among avion, gâteau (not école, éléphant)
    # review p6: valise starts like vache (va-): girafe and lapin
    27: [('ra-dio', 'radio', ['moto', 'sac']), ('v~é-l~o', 'vélo', ['girafe', 'lapin'])],
    28: [('sa-lade', 'salade', ['singe', 'ballon']), ('é-toile', 'étoile', ['avion', 'gâteau'])],
    # review p6: no clips of M6 and M2 again (poussin, pizza): pirate and poule (M22, seven missions before); poisson
    # in mission 30 (pirate was there)
    # review p7: « pou… pée » (poupée) in place of poule (blended in M22 too)
    29: [('pi-rate', 'pirate', ['tomate', 'citron']), ('pou-pée', 'poupée', ['fleur', 'tortue'])],
    30: [('pa-ra-pluie', 'parapluie', ['nuage', 'vache']), ('poi-sson', 'poisson', ['panda', 'lapin'])],
}


FAMILIAR = set('''
poupée jus os kangourou
ananas avion arbre abeille âne étoile éléphant école oreille orange ours oiseau hibou île image
lapin lune lit loup lion lama lait lampe livre licorne lunettes
moto mouton mouche maison main mur melon miel
souris soleil sac serpent sapin seau singe sucette savon salade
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
