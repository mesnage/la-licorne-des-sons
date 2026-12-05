# -*- coding: utf-8 -*-
"""Fable 4 — « Le Lion et le Rat » (missions 31-40). Written by W1 (4 Dec 2026): ten episodes, album, original.

Bible: /home/claude/fables/BIBLE.md § 4. Until EPISODES is filled, missions 31-40 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f04_lion_rat.py and assets/fables/lion-rat/. Check: python3 tools/parcours/fables check 4.

Brief copied from the bible (French, as written there):

**Personnages.** **Le lion** (« lion » lisible en M35, le jour du son on : on le fête) : grand, fier, rit des
petits. **Ratou le rat** (lisible en M31) : minuscule, rapide, tient ses promesses ; il revient en fable 5. *Témoins
:* Paillette, Julie la loutre, Momo. Le lion timide de la couche Paillette n'existe pas dans la couche Fables.
**Fidélité.** Chez La Fontaine le rat ne promet rien (la promesse vient d'Ésope) ; on la garde, elle prépare la fin.
Le lion est « pris dans des rets » : pas de chasseurs à l'image, le filet suffit. Rien à adoucir. **Question
ouverte.** « As-tu déjà aidé quelqu'un de plus grand que toi ? » **Original (parents, à vérifier).** Livre II, fable
11 : « On a souvent besoin d'un plus petit que soi » ; « Patience et longueur de temps / Font plus que force ni que
rage. »
"""

FABLE = dict(
    id='lion-rat', n=4, title='Le Lion et le Rat', days=(31, 40), habitat='jungle', unlock=40,
    settings='la rivière de la jungle',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('le lion', 'M', 'le lion', 35, 'lion', 35),
          ('Ratou', 'M', 'le rat', 31, 'rat', 53)],
    book='Livre II, fable 11',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'trou': 38, 'corde': 45, 'lion': 35, 'rat': 53, 'rugit': 79, 'filet': 999},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 31: {'sound': 't', 'told': 'La sieste du lion ; Ratou sort de son trou en trottinant (t, t, t) et court droit sur son nez. Le lion ouvre un œil… « trotte » : /t/.', 'read': [('Ratou a raté !', 'new')], 'q': 'Sur quoi Ratou a-t-il couru ?', 'qtype': 'literal'},
 32: {'sound': '—', 'told': "La grosse patte se pose sur Ratou : « Je vais te croquer ! » — « Laisse-moi partir, un jour je t'aiderai ! »", 'read': [('Ratou a tiré, tiré.', 'new')], 'q': 'Que promet Ratou au lion ?', 'qtype': 'literal'},
 33: {'sound': 'e muet', 'told': "« Toi, si petit, m'aider ? » Le lion rit si fort que les feuilles tremblent… puis il lève la patte. Ratou file sur une liane.", 'read': [('Ratou file sur une liane.', 'new')], 'q': 'Pourquoi le lion rit-il ?', 'qtype': 'inference'},
 34: {'sound': '—', 'told': 'Les jours passent ; un soir, entre deux arbres, un grand filet de cordes attend sans bruit.', 'read': [('Ratou file sur la route.', 'new')], 'q': "Qu'y a-t-il entre les deux arbres ?", 'qtype': 'literal'},
 35: {'sound': 'on', 'told': 'Le lion marche, la tête haute… le filet tombe sur lui ! Il rugit : « on ! » Plus il tire, plus les cordes serrent.', 'read': [('Le lion ! Le lion a mal.', 'new')], 'q': 'Pourquoi le lion ne peut-il pas sortir ?', 'qtype': 'inference'},
 36: {'sound': 'un', 'told': 'Les singes fuient ; un seul animal court vers le cri : un tout petit rat.', 'read': [('Un lion a mal.', 'new')], 'q': 'Qui court vers le lion ?', 'qtype': 'literal'},
 37: {'sound': 'j', 'told': "Le lion, la joue par terre : « Tu es venu ? — J'avais promis. » Le lion n'ose plus rire.", 'read': [('Le lion a une joue sur le sol.', 'new')], 'q': 'Pourquoi le lion ne rit-il plus ?', 'qtype': 'inference'},
 38: {'sound': 'pl, tr…', 'told': "Crr, crr : Ratou ronge une corde, puis une autre ; c'est long, mais il ne s'arrête pas… un trou !", 'read': [('Ratou a tiré le fil : un trou !', 'new')], 'q': 'Avec quoi Ratou coupe-t-il les cordes ?', 'qtype': 'literal'},
 39: {'sound': 'd', 'told': "Le trou s'agrandit ; le lion se glisse dehors : « Merci. J'avais douté de toi. »", 'read': [('Le lion a douté de Ratou.', 'new')], 'q': 'Que dit le lion à Ratou ?', 'qtype': 'literal'},
 40: {'sound': '—', 'told': 'Deux amis : le lion dort tranquille sur la dune, Ratou veille sur sa crinière.', 'read': [('Le lion a dormi sur une dune.', 'kept'), ('Le lion a un ami : Ratou.', 'new')], 'q': 'Pourquoi le lion dort-il tranquille ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Ratou a raté !', 'episodes': [31], 'note': 'Ratou sur le nez du lion endormi.'},
 {'caption': 'Ratou a tiré, tiré.', 'episodes': [32], 'note': 'La grosse patte ; Ratou supplie.'},
 {'caption': 'Ratou file sur une liane.', 'episodes': [33, 34], 'note': "Le lion rit ; Ratou s'enfuit ; le filet caché."},
 {'caption': 'Le lion a mal.', 'episodes': [35, 36], 'note': 'Le lion dans le filet ; Ratou accourt.'},
 {'caption': 'Le lion a une joue sur le sol.', 'episodes': [37], 'note': 'Le lion couché, Ratou tout près.'},
 {'caption': 'Ratou a tiré le fil : un trou !', 'episodes': [38], 'note': 'Ratou ronge ; le premier trou.'},
 {'caption': 'Le lion a un ami : Ratou.', 'episodes': [39, 40], 'note': 'Le lion libre, Ratou sur sa tête ; la dune.'},
]

# ═══ WRITTEN (W1, 4 Dec 2026): the ten episodes, the album and the original ═══
# The lion has no name: « le lion » becomes readable on mission 35 (on), the day the net falls, and the child reads it
# from then on. Ratou le rat (readable from 31, the t) comes back as the country rat of fable 5. The mission's own
# sentences (« Momo a raté le pâté. », « Une vache est sur la lune. »…) are not about the fable: the fable adds one
# decoded line a mission (bible ✦), M40 keeps « Le lion a dormi sur une dune. ». The shy lion of the Paillette layer
# does not exist in the fable layer. The rat's promise comes from Aesop (La Fontaine's rat promises nothing): kept,
# it prepares the ending.
EPISODES = {
 31: dict(
    title='La sieste du lion',
    hook='Au bord de la rivière, un grand lion fait la sieste : qui vient le déranger ?',
    frame='Une nouvelle page du Grand Livre est tombée près de la rivière. Tu aides Paillette à réveiller ses mots ?',
    story=('Au bord de la rivière, un grand lion fait la sieste. Ratou, un tout petit rat, sort de son'
           ' trou et trotte… sur le museau du lion ! Ratou a raté son chemin. Paillette ne bouge plus '
           ': le lion ouvre un œil…'),
    coda="Sur la page, le mot « trotte » s'allume, et son Lumi chante : {ta} {ta} !",
    q='Sur quoi Ratou trotte-t-il ?',
    a='sur le museau du lion',
    foils=['sur une grosse pierre', "sur un tronc d'arbre"],
    qtype='literal',
    pics={'a': '👃', 'foils': ['🪨', '🪵']}, pic_style='emoji',
    vocab=('un museau', "le bout de la tête d'un animal, avec son nez et sa bouche", '🐽'),
    read=['Ratou a raté !'],
    variants={'Ratou a raté !': ['Ratou a tapé !', 'Lulu a raté !']}),
 32: dict(
    title='La grosse patte',
    hook="Une énorme patte se pose sur Ratou : comment va-t-il s'en sortir ?",
    frame='Pour le savoir, il faut lire chaque mot. Tu aides Paillette ?',
    story=('Pof ! La grosse patte du lion se pose sur Ratou. « Je vais te croquer ! » Paillette se '
           'cache les yeux. Ratou a tiré, tiré : impossible de partir. Alors il supplie : « Laisse-moi'
           " partir, s'il te plaît ! Un jour, c'est moi qui t'aiderai, promis ! »"),
    q='Que promet Ratou au lion ?',
    a="de l'aider un jour",
    foils=['de ne jamais revenir', 'de chanter pour lui'],
    qtype='literal',
    pics={'a': '🤝', 'foils': ['👋', '🎶']}, pic_style='emoji',
    q_told={'promet': 'promis'},
    vocab=('supplier', "demander très fort, plusieurs fois, en disant s'il te plaît", '🥺'),
    read=['Ratou a tiré, tiré.'],
    variants={'Ratou a tiré, tiré.': ['Ratou a tiré, raté.', 'Momo a tiré, tiré.']}),
 33: dict(
    title='Le rire du lion',
    hook='Le petit Ratou veut aider le grand lion : le lion va-t-il le croire ?',
    frame='Écoute bien le lion. Tu aides Paillette à trouver un Lumi qui ne chante pas ?',
    story=("« Toi, si petit, m'aider ? » Le lion rit si fort que le reflet de la lune danse dans la "
           "rivière. Mais Ratou a tant supplié qu'il lève sa patte : « Va-t'en ! » Paillette souffle. "
           "Ratou file sur une liane, la tête à l'envers."),
    coda="Le mot « lune » s'allume, et son Lumi muet sourit sans rien dire : {lune} !",
    q='Pourquoi le lion rit-il ?',
    a='Ratou est si petit',
    foils=['Ratou fait le clown', 'Paillette le chatouille'],
    qtype='inference',
    pics={'a': '🐀', 'foils': ['🤡', '🪶']}, pic_style='emoji',
    read=['Ratou file sur une liane.'],
    variants={'Ratou file sur une liane.': ['Ratou file sous une liane.', 'Ratou file sur une lune.']}),
 34: dict(
    title='Les jours passent',
    hook='Les jours passent dans la jungle : que se cache-t-il entre deux arbres ?',
    frame='Ouvre bien les yeux. Tu aides Paillette ?',
    story=('Les jours passent. Chaque matin, Ratou file sur la route, gourmand de fruits sucrés. Le '
           'lion a oublié le petit rat qui suppliait. Mais un soir, Paillette frissonne : entre deux '
           'grands arbres, un filet de cordes est caché sous les feuilles. Il attend sans bruit.'),
    q="Qu'y a-t-il entre les deux arbres ?",
    a='un filet de cordes',
    foils=['une liane', 'un nid'],
    qtype='literal',
    pics={'a': '🕸️', 'foils': ['🌿', '🐣']},
    read=['Ratou file sur la route.'],
    variants={'Ratou file sur la route.': ['Ratou file sur la roue.', 'Ratou vole sur la route.']}),
 35: dict(
    title='Le piège',
    hook='Le lion marche, la tête haute : va-t-il voir le filet ?',
    frame='Un grand cri va résonner. Tu aides Paillette à trouver le Lumi ?',
    story=("Le lion traverse une clairière, la tête haute. Crac ! Le filet tombe sur lui : c'est un "
           'piège ! Plus il tire, plus les cordes serrent. Le lion ! Le lion a mal ! Paillette '
           'tremble. Le lion rugit, et son cri traverse la jungle.'),
    coda="Sur la page, le mot « lion » s'allume, et son Lumi rugit tout rond : /on/ !",
    q='Pourquoi le lion ne peut-il pas sortir ?',
    a='les cordes le serrent',
    foils=['il dort', 'il a peur du noir'],
    qtype='inference',
    pics={'a': '🪢', 'foils': ['😴', '🌑']},
    q_told={'sortir': 'tire'},
    vocab=('un piège', 'un objet caché pour attraper un animal', '🪤'),
    read=['Le lion ! Le lion a mal.'],
    variants={'Le lion ! Le lion a mal.': ['Le lion ! Le lion a ri.', 'Le lion ! Le lion a bu.']}),
 36: dict(
    title='Un cri dans la jungle',
    hook='Un grand cri traverse la jungle : qui va oser venir ?',
    frame='Écoute bien ce cri. Tu aides Paillette ?',
    story=("« Un lion a mal ! Il est dans un piège ! » crient les singes, et ils s'enfuient. Les "
           "oiseaux s'envolent, Paillette recule. Un seul animal court vers le cri, de toutes ses "
           "petites pattes, si vite qu'il en rougit : Ratou !"),
    q='Pourquoi Ratou court-il vers le lion ?',
    a="il a promis de l'aider",
    foils=['il a faim', 'il veut jouer'],
    qtype='inference',
    pics={'a': '🤞', 'foils': ['🍽️', '🎲']}, pic_style='emoji',
    read=['Un lion a mal.'],
    variants={'Un lion a mal.': ['Un lion a ri.', 'Un lion a filé.']}),
 37: dict(
    title='Tu es venu ?',
    hook='Ratou arrive près du filet : que va dire le lion ?',
    frame='Le lion est tout fatigué. Tu aides Paillette à trouver le Lumi ?',
    story="Le lion a une joue sur le sol, épuisé. Il ouvre un œil : « Ratou ? Tu es venu ? » « Je l'avais promis ! » Paillette, soulagée, se met à jongler avec trois galets. Le lion, lui, ne rit plus du tout.",
    coda="Sur la page, le mot « joue » s'allume, et son Lumi chante : /j/ !",
    q='Pourquoi le lion ne rit-il plus ?',
    a='Ratou tient sa promesse',
    foils=['il a sommeil', 'il a mal aux dents'],
    qtype='inference',
    pics={'a': '💛', 'foils': ['💤', '🦷']},
    read=['Le lion a une joue sur le sol.'],
    variants={'Le lion a une joue sur le sol.': ['Le lion a une roue sur le sol.', 'Le lion a une joue sur le seau.']}),
 38: dict(
    title='Crr, crr !',
    hook='Ratou veut sortir le lion du filet : comment faire, quand on est si petit ?',
    frame="C'est long, très long. Tu aides Paillette à encourager Ratou ?",
    story=('Crr, crr ! De ses petites dents, Ratou ronge une corde du piège, puis une autre. Une '
           "averse tombe sur la jungle, et Paillette est toute mouillée. Ratou continue : c'est long, "
           "mais il ne s'arrête jamais. Enfin, Ratou a tiré le fil : un trou !"),
    coda="Sur la page, le mot « trou » s'allume, et son Lumi chante : {trou} !",
    q='Avec quoi Ratou coupe-t-il les cordes ?',
    a='avec ses dents',
    foils=['avec ses griffes', 'avec une pierre'],
    qtype='literal',
    pics={'a': '🦷', 'foils': ['🐾', '🪨']}, pic_style='emoji',
    q_told={'coupe': 'ronge'},
    read=['Ratou a tiré le fil : un trou !'],
    variants={'Ratou a tiré le fil : un trou !': ['Ratou a tiré le fil : un clou !', 'Ratou a tiré le fil : un loup !']}),
 39: dict(
    title='Le lion est libre',
    hook='Le trou grandit dans le filet : le lion pourra-t-il passer ?',
    frame='Encore un petit effort ! Tu aides Paillette à trouver le Lumi ?',
    story=("Le trou grandit, grandit. Le lion se glisse dehors et secoue sa crinière : Ratou l'a "
           'libéré, il est libre ! Paillette danse de joie, et le lion dit à Ratou : « Merci, petit '
           "ami. J'avais douté de toi, mais c'est fini ! »"),
    coda="Sur la page, le mot « douté » s'allume, et son Lumi chante : {do} {do} {do} !",
    q='Que dit le lion à Ratou ?',
    a='merci',
    foils=["va-t'en", 'bonne nuit'],
    qtype='literal',
    pics={'a': '🙏', 'foils': ['👋', '🌙']},
    vocab=('libérer', "rendre libre quelqu'un qui était attrapé ou enfermé", '🔓'),
    read=['Le lion a douté de Ratou.'],
    variants={'Le lion a douté de Ratou.': ['Le lion a douté de Julie.', 'Le loup a douté de Ratou.']}),
 40: dict(
    title='Deux amis',
    hook='Le soleil se couche sur la jungle : où sont le lion et Ratou ?',
    frame='Toute la page brille. Tu aides Paillette à lire la fin ?',
    story=("Le soir, le lion remercie encore Ratou, qui l'a libéré. Cette nuit-là, le lion a dormi sur"
           ' une dune, tranquille : Ratou a veillé dans sa crinière. Le lion a un ami : Ratou, le plus'
           ' petit de la jungle ! Paillette sourit : la page est complète.'),
    q='Pourquoi le lion a-t-il dormi tranquille ?',
    a='Ratou a veillé sur lui',
    foils=['il a trop mangé', 'la dune est chaude'],
    qtype='inference',
    pics={'a': '👀', 'foils': ['🍖', '🏜️']},
    read=['Le lion a un ami : Ratou.'],
    variants={'Le lion a un ami : Ratou.': ['Le lion a un ami : Momo.', 'Le lion a un abri : Ratou.']},
    home=("Ouvrez ensemble l'album « Le Lion et le Rat » (Ma bibliothèque). Elle lit les lignes en "
          "gros, vous lisez le reste. Puis fermez l'album : elle vous raconte l'histoire avec ses "
          "mots. Que promet Ratou ? Qui tombe dans le filet ? Qui vient l'aider, et comment ? Et toi, "
          "as-tu déjà aidé quelqu'un de plus grand ?")),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 40) ───────────────────────────────
ALBUM = dict(
    intro="Le Lion et le Rat. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Ratou a raté !', episodes=[31], note="Ratou sur le nez du lion endormi, près du barrage."),
        dict(art='p2', caption='Ratou a tiré, tiré.', episodes=[32], note="La grosse patte sur la queue de Ratou ; Ratou supplie."),
        dict(art='p3', caption='Ratou file sur une liane.', episodes=[33, 34], note="Le lion rit ; Ratou s'enfuit sur une liane ; le filet caché entre deux arbres."),
        dict(art='p4', caption='Le lion ! Le lion a mal.', episodes=[35, 36], note="Le lion dans le filet ; Ratou accourt."),
        dict(art='p5', caption='Le lion a une joue sur le sol.', episodes=[37], note="Le lion couché, la joue par terre ; Ratou tout près."),
        dict(art='p6', caption='Ratou a tiré le fil : un trou !', episodes=[38], note="Sous l'averse, Ratou ronge ; le premier trou."),
        dict(art='p7', caption='Le lion a douté de Ratou.', episodes=[39], note="Le lion libre secoue sa crinière et se penche vers Ratou."),
        dict(art='p8', caption='Le lion a un ami : Ratou.', episodes=[40], note="Le lion dort sur la dune, Ratou dans sa crinière."),
    ],
    question=("Et toi, qu'en penses-tu ? Le lion riait de Ratou, si petit. Et c'est Ratou qui l'a sauvé. As-tu déjà "
              "aidé quelqu'un de plus grand que toi ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself). Words checked verse by verse
# (4 Dec 2026) against an independent school transcription (soutien67.fr, « le lion et le rat_fontaine.pdf », the
# source the pilot used for fable 1): all 18 verses have the same words; only capitals (Lion, Rat, Fables) differ.
# La Fontaine gives two morals (the first verses and the last two): the parents' page shows both, the child hears none.
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre II, fable 11 (1668). Domaine public.",
    text="""Il faut, autant qu'on peut, obliger tout le monde :
On a souvent besoin d'un plus petit que soi.
De cette vérité deux Fables feront foi,
Tant la chose en preuves abonde.
Entre les pattes d'un Lion
Un Rat sortit de terre assez à l'étourdie.
Le Roi des animaux, en cette occasion,
Montra ce qu'il était, et lui donna la vie.
Ce bienfait ne fut pas perdu.
Quelqu'un aurait-il jamais cru
Qu'un Lion d'un Rat eût affaire ?
Cependant il advint qu'au sortir des forêts
Ce Lion fut pris dans des rets,
Dont ses rugissements ne le purent défaire.
Sire Rat accourut, et fit tant par ses dents
Qu'une maille rongée emporta tout l'ouvrage.
Patience et longueur de temps
Font plus que force ni que rage.""",
    moral="On a souvent besoin d'un plus petit que soi. Patience et longueur de temps font plus que force ni que rage.",
    checked=("4 Dec 2026, verse by verse against an independent school transcription (soutien67.fr, "
             "le lion et le rat_fontaine.pdf): same words in all 18 verses"),
)

# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et La Fontaine nous dit', quote="On a souvent besoin d'un plus petit que soi.", tail='', kind='moral', meaning='Même un tout petit peut aider un grand. Et à la fin de la fable : « Patience et longueur de temps / Font plus que force ni que rage. »')

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
