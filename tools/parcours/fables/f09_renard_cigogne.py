# -*- coding: utf-8 -*-
"""Fable 9 — « Le Renard et la Cigogne » (missions 81-90). Written by writer W3 (4 Dec 2026, notes: /home/claude/fables/team/W3-NOTES.md).

Bible: /home/claude/fables/BIBLE.md § 9. Until EPISODES is filled, missions 81-90 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f09_renard_cigogne.py and assets/fables/renard-cigogne/. Check: python3 tools/parcours/fables check 9.

Brief copied from the bible (French, as written there):

**Personnages.** **Maître Renard** (le trompeur trompé : fin de l'arc du renard). **La cigogne** (« cigogne » en
M86, le jour de gn). *Témoins :* Paillette, Momo, les peluches. **Fin.** Fidèle : la cigogne rend la pareille.
L'après : le lendemain, le renard sert un plat ET un vase (il a compris, sans morale dite). **Question ouverte.** «
La cigogne a-t-elle eu raison de faire pareil ? » **Original (parents, à vérifier).** Livre I, fable 18 : «
Trompeurs, c'est pour vous que j'écris : / Attendez-vous à la pareille. »
"""

FABLE = dict(
    id='renard-cigogne', n=9, title='Le Renard et la Cigogne', days=(81, 90), habitat='peluches', unlock=90,
    settings='la maison (la chambre des peluches, salle à manger)',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Maître Renard', 'M', 'le renard', 71, 'renard', 53),
          ('la cigogne', 'F', 'la cigogne', 86, 'cigogne', 86)],
    book='Livre I, fable 18',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'feu': 81, 'plat': 53, 'long': 53, 'vase': 75, 'dîner': 82, 'nez': 82, 'cigogne': 86},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 81: {'sound': 'eu', 'told': 'Le renard invite la cigogne à dîner ; un feu crépite dans sa maison. « feu » : /eu/.', 'read': [('Le renard a un feu dans sa maison.', 'new')], 'q': 'Qui le renard invite-t-il ?', 'qtype': 'literal'},
 82: {'sound': 'er, ez', 'told': 'Il sert une soupe claire… dans un plat tout plat.', 'read': [('Le renard a un plat.', 'new'), ('Il va dîner.', 'new')], 'q': 'Dans quoi le renard sert-il la soupe ?', 'qtype': 'literal'},
 83: {'sound': '—', 'told': 'Le long bec de la cigogne tape le plat : toc, toc ; le renard lape tout.', 'read': [('Le long bec est dans le plat.', 'new')], 'q': 'Pourquoi la cigogne ne mange-t-elle rien ?', 'qtype': 'inference'},
 84: {'sound': 'livre', 'told': '(jalon Livre 6) La cigogne rentre, le ventre vide ; elle a une idée.', 'read': [], 'q': None, 'qtype': None},
 85: {'sound': 'un', 'told': '« Lundi, viens dîner chez moi ! » dit la cigogne.', 'read': [('Lundi, il va chez elle.', 'new')], 'q': 'Quand le renard dîne-t-il chez la cigogne ?', 'qtype': 'literal'},
 86: {'sound': 'gn', 'told': 'Chez la cigogne : une bonne odeur… dans un vase au long cou. On lit « cigogne ».', 'read': [('La cigogne a un vase.', 'new')], 'q': 'Dans quoi la cigogne sert-elle le repas ?', 'qtype': 'literal'},
 87: {'sound': '—', 'told': 'Le renard tourne autour du vase : son museau ne passe pas.', 'read': [('Le nez du renard est trop gros.', 'new')], 'q': 'Pourquoi le renard ne mange-t-il pas ?', 'qtype': 'inference'},
 88: {'sound': 'ille', 'told': 'La cigogne mange avec son long bec ; le renard rentre, la queue basse.', 'read': [('Il rentre chez lui.', 'new')], 'q': 'Comment rentre le renard ?', 'qtype': 'literal'},
 89: {'sound': 'eil…', 'told': "Le renard, tout rouge, comprend ce qu'il a fait à la cigogne.", 'read': [('Le renard est tout rouge.', 'new')], 'q': 'Pourquoi le renard est-il rouge ?', 'qtype': 'inference'},
 90: {'sound': '—', 'told': 'Le lendemain, il invite la cigogne… avec un plat et un vase.', 'read': [('Un plat et un vase.', 'new')], 'q': "Qu'a compris le renard ?", 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Le renard a un feu dans sa maison.', 'episodes': [81], 'note': 'La table du renard, le feu.'},
 {'caption': 'Le long bec est dans le plat.', 'episodes': [82, 83], 'note': 'Toc, toc : le bec sur le plat.'},
 {'caption': 'Lundi, il va chez elle.', 'episodes': [84, 85], 'note': "L'invitation."},
 {'caption': 'La cigogne a un vase.', 'episodes': [86], 'note': 'Le vase au long cou.'},
 {'caption': 'Le nez du renard est trop gros.', 'episodes': [87], 'note': 'Le museau coincé.'},
 {'caption': 'Le renard est tout rouge.', 'episodes': [88, 89], 'note': 'Le renard rentre, honteux.'},
 {'caption': 'Un plat et un vase.', 'episodes': [90], 'note': 'La table du lendemain, les deux amis.'},
]

# ─────────────────────────── the ten episodes (told layer of missions 81-90) ───────────────────────────
# Maître Renard comes back from fable 8 (the trickster tricked: the end of his arc). Witnesses: Paillette, Momo and the
# plush toys of the house. M84 is the Livre 6 milestone (its book pages are unchanged; the episode is the « after » of
# the first dinner). The ending is La Fontaine's (the stork pays him back), with the bible's « after »: the next day
# the fox serves a plate AND a vase (he has understood; no moral is said).
EPISODES = {
 81: dict(
    title='Le feu du renard',
    hook='Maître Renard a fait un feu dans sa maison : qui va-t-il inviter ?',
    frame='Une nouvelle page du Grand Livre est tombée dans la chambre des peluches. Tu aides Paillette à la lire ?',
    story=('Revoici Maître Renard, celui qui a flatté le corbeau pour lui prendre son fromage ! Le '
           'renard a un feu dans sa maison, et les étincelles dansent. Paillette se méfie. Il invite '
           'la cigogne à dîner, avec un drôle de sourire…'),
    coda="Le mot « feu » s'allume, et son Lumi chante : /eu/ !",
    q='Qui le renard invite-t-il ?',
    a='la cigogne',
    foils=['le corbeau', 'les peluches'],
    qtype='literal',
    pics={'a': '🦩', 'foils': ['🐦', '🧸']},
    read=['Le renard a un feu dans sa maison.'],
    variants={'Le renard a un feu dans sa maison.': ['Le renard a un jeu dans sa maison.', 'Le canard a un feu dans sa maison.']}),
 82: dict(
    title='Le dîner du renard',
    hook='La cigogne arrive chez le renard : que va-t-il lui servir ?',
    frame="Regarde bien ce qu'il pose sur la nappe. Tu aides Paillette à trouver le Lumi ?",
    story=('Le renard accueille la cigogne : ce soir, le renard va dîner avec elle. Il suit sa recette'
           ' : une soupe claire. Il la sert dans un plat, un plat tout plat ! « À table ! » Paillette '
           'et Momo regardent par la fenêtre. Le renard, lui, cache un sourire.'),
    coda="Le mot « dîner » s'allume, et son Lumi chante : /é/ !",
    q='Dans quoi le renard sert-il la soupe ?',
    a='dans un plat tout plat',
    foils=['dans un grand bol', 'dans une tasse'],
    qtype='literal',
    pics={'a': '🍽️', 'foils': ['🥣', '☕']},
    read=['Le renard va dîner.'],
    variants={'Le renard va dîner.': ['Le renard va danser.', 'Le canard va dîner.']}),
 83: dict(
    title='Toc, toc !',
    hook='La cigogne se met à table : va-t-elle se régaler ?',
    frame='Écoute bien le bruit de son bec. Tu aides Paillette ?',
    story=('Toc, toc ! Le long bec de la cigogne tape le plat : elle ne peut rien manger. Le long bec '
           'est dans le plat, mais la soupe glisse dessous. Le renard, lui, lape tout, puis il '
           "s'ennuie et bâille. Paillette fronce les sourcils. La cigogne ne dit rien… mais elle "
           'réfléchit.'),
    q='La cigogne a-t-elle mangé la soupe ?',
    a='non, son bec est trop long',
    foils=['oui, toute la soupe', "non, elle n'a pas faim"],
    qtype='inference',
    pics={'a': '🦩', 'foils': ['😋', '🙅']}, pic_style='emoji',
    read=['Le long bec est dans le plat.'],
    variants={'Le long bec est dans le plat.': ['Le long bec est dans le sac.', 'Le long nez est dans le plat.']}),
 84: dict(
    title='La cigogne a une idée',
    hook='La cigogne rentre chez elle, le ventre vide : à quoi pense-t-elle ?',
    frame="Paillette la suit sans bruit. Tu l'aides à lire le livre ?",
    story="La cigogne rentre chez elle, le ventre vide. Paillette la suit sans bruit. Sur son étagère, il y a des livres et de grands vases. Elle lit l'histoire d'une girafe qui passe son long cou par la fenêtre… Un long cou ! Voilà ce qui lui donne une idée : une farce pour le renard !",
    q="Qu'est-ce qui donne une idée à la cigogne ?",
    a="l'histoire de la girafe",
    foils=['le feu du renard', 'une abeille'],
    qtype='inference',
    pics={'a': '🦒', 'foils': ['🔥', '🐝']},
    vocab=('une farce', "un tour qu'on joue à quelqu'un, pour rire", '🃏')),
 85: dict(
    title="L'invitation de la cigogne",
    hook='La cigogne envoie une invitation au renard : que dit-elle ?',
    frame='Le renard est ravi. Tu aides Paillette à trouver le Lumi ?',
    story=('La cigogne invite le renard : « Lundi, viens dîner chez moi ! » Le renard est ravi : il '
           'danse, des étincelles plein les yeux. Lundi, il va chez elle, le ventre vide. Paillette et'
           ' Momo, curieux, le suivent.'),
    coda="Le mot « lundi » s'allume, et son Lumi chante : /un/ !",
    q='Quand le renard va-t-il dîner chez la cigogne ?',
    a='lundi',
    foils=['mardi', 'ce soir'],
    qtype='literal',
    pics={'a': '📅', 'foils': ['☀️', '🌙']},
    vocab=('inviter', "demander à quelqu'un de venir chez soi, pour manger ou pour faire la fête", '📨'),
    read=['Lundi, il va chez elle.'],
    variants={'Lundi, il va chez elle.': ['Mardi, il va chez elle.', 'Lundi, il va chez Lili.']}),
 86: dict(
    title='Le vase au long cou',
    hook="Chez la cigogne, ça sent très bon : qu'y a-t-il pour dîner ?",
    frame='Le renard a très faim. Tu aides Paillette à trouver le Lumi ?',
    story=("La cigogne accueille le renard qu'elle a invité. Ça sent très bon : c'est un festin "
           'magnifique ! Mais elle sert le repas dans un vase au long cou. Elle y plonge son bec : '
           'miam ! Paillette ouvre de grands yeux. Le renard, lui, reste la bouche ouverte.'),
    coda="Le mot « cigogne » s'allume, et son Lumi chante : /gn/ !",
    q='Qui peut plonger son bec dans le vase ?',
    a='la cigogne',
    foils=['le renard', 'Momo le caneton'],
    qtype='literal',
    pics={'a': '🦩', 'foils': ['🦊', '🦆']},
    read=['La cigogne a un vase.'],
    variants={'La cigogne a un vase.': ['La cigogne a un vélo.', 'La cigale a un vase.']}),
 87: dict(
    title='Plop !',
    hook='Le renard a très faim, mais comment manger dans un vase ?',
    frame='Il tourne, il tourne autour. Tu aides Paillette ?',
    story=('Le renard tourne autour du vase. Rien ! Il pousse son museau dedans : coincé ! Le nez du '
           'renard est trop gros. Il tire, il tire… plop ! Il se masse le nez. Paillette pouffe dans '
           'sa crinière. La cigogne, elle, fait semblant de ne rien voir et mange tout.'),
    q='Pourquoi le renard ne mange-t-il pas ?',
    a='son nez ne passe pas',
    foils=["il n'aime pas ça", 'il a déjà mangé'],
    qtype='inference',
    pics={'a': '👃', 'foils': ['🤢', '😌']},
    vocab=('être coincé', 'être pris quelque part, sans pouvoir sortir', '🏺'),
    read=['Le nez du renard est trop gros.'],
    variants={'Le nez du renard est trop gros.': ['Le nez du renard est trop long.', 'Le nez du canard est trop gros.']}),
 88: dict(
    title='Le ventre vide',
    hook='La cigogne a fini son dîner : et le renard, que fait-il ?',
    frame='Il a toujours le ventre vide. Tu aides Paillette à trouver le Lumi ?',
    story=('La cigogne a fini son dîner. Le renard, lui, a toujours le ventre vide. Le renard se '
           'tortille, il lèche le bord du vase où son nez était coincé : rien ! Paillette a de la '
           'peine. Près de la ruche, les abeilles bourdonnent comme si elles riaient.'),
    coda="Le mot « tortille » s'allume, et son Lumi chante : /ill/ !",
    q='Pourquoi le renard se tortille-t-il ?',
    a='il a toujours faim',
    foils=['il veut danser', 'il a trop chaud'],
    qtype='inference',
    pics={'a': '🍽️', 'foils': ['💃', '🥵']}, pic_style='emoji',
    read=['Le renard se tortille.'],
    variants={'Le renard se tortille.': ['Le renard se maquille.', 'Le canard se tortille.']}),
 89: dict(
    title='Le renard est tout rouge',
    hook='Devant le vase, le renard réfléchit : que comprend-il ?',
    frame='Il réfléchit très fort. Tu aides Paillette ?',
    story=('Le renard regarde le vase, puis il repense au plat tout plat, à son nez coincé… La cigogne'
           " lui a joué la même farce ! Lui, le rusé, s'est fait rouler à son tour. Le renard a chaud "
           "aux oreilles : il s'arrose le museau. Le renard est tout rouge."),
    q='Pourquoi le renard est-il tout rouge ?',
    a='il a honte',
    foils=['il a mangé un piment', 'il a couru'],
    qtype='inference',
    pics={'a': '😳', 'foils': ['🌶️', '🏃']},
    read=['Le renard a chaud aux oreilles.', 'Le renard est tout rouge.'],
    variants={'Le renard a chaud aux oreilles.': ['Le renard a chaud aux orteils.', 'Le canard a chaud aux oreilles.'], 'Le renard est tout rouge.': ['Le renard est tout rond.', 'Le canard est tout rouge.']}),
 90: dict(
    title='La queue basse',
    hook='Le lendemain, comment se sent Maître Renard ?',
    frame="C'est la fin de l'histoire. Tu aides Paillette à la lire jusqu'au bout ?",
    story=('Le lendemain, Maître Renard rentre chez lui, honteux, en serrant la queue et en portant '
           "bas l'oreille. Il ne dit plus rien. La cigogne qui l'avait invité le regarde partir, sans "
           'un mot : elle lui a rendu sa farce. Paillette se blottit contre Momo : la page est '
           'complète.'),
    q='Pourquoi le renard rentre-t-il honteux ?',
    a="il s'est fait rouler",
    foils=['il a perdu sa queue', 'il a trop mangé'],
    qtype='inference',
    pics={'a': '🌀', 'foils': ['🦊', '🤢']}, pic_style='emoji',
    vocab=('être honteux', "se sentir tout gêné, parce qu'on a fait quelque chose de pas bien", '😳'),
    home=("Ouvrez ensemble l'album « Le Renard et la Cigogne » (Ma bibliothèque). Elle lit les phrases"
          ' en gros, vous lisez le reste. Puis mettez la table pour un renard et pour une cigogne : '
          "quel plat pour chacun ? Elle vous raconte l'histoire avec ses mots.")),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 90) ───────────────────────────────
ALBUM = dict(
    intro="Le Renard et la Cigogne. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Le renard a un feu dans sa maison.', episodes=[81], note="La maison du renard, le feu et ses étincelles ; les peluches blotties ; le renard écrit son invitation."),
        dict(art='p2', caption='Le long bec est dans le plat.', more=['Le renard va dîner.'], episodes=[82, 83], note='Toc, toc : le bec de la cigogne sur le plat tout plat ; le renard lape.'),
        dict(art='p3', caption='Lundi, il va chez elle.', episodes=[84, 85], note="Le renard, la cape à l'envers, marche vers la maison de la cigogne.", short=('La cigogne rentre chez elle, le ventre vide. Elle a une idée : une farce pour le '
               'renard ! « Lundi, viens dîner chez moi ! » Le renard est ravi.')),
        dict(art='p4', caption='La cigogne a un vase.', episodes=[86], note="Le vase au long cou ; la cigogne y plonge son bec."),
        dict(art='p5', caption='Le nez du renard est trop gros.', episodes=[87], note="Le museau coincé dans le vase ; Paillette pouffe."),
        dict(art='p6', caption='Le renard se tortille.', more=['Le renard a chaud aux oreilles.'], episodes=[88, 89], note='Le renard se tortille devant le vase ; il comprend la farce, il a chaud aux oreilles.'),
        dict(art='p7', caption='Le renard est tout rouge.', episodes=[90], note=("Le lendemain : Maître Renard rentre chez lui, honteux, la queue serrée, l'oreille basse "
             '; la cigogne le regarde partir.')),
    ],
    question="Et toi, qu'en penses-tu ? La cigogne a fait au renard la même farce que lui. A-t-elle eu raison de faire pareil ?",
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself): Jean de La Fontaine, Fables,
# livre I, fable 18 (1668), public domain. Words checked line by line (4 Dec 2026) against an independent school
# transcription (école élémentaire publique de Chavagne, ac-rennes.fr, « 12 fables Ésope et La Fontaine »): all 28 lines
# have the same words; the school copy writes « fût » (line 3: the editions have « fut »), « A » without accent, straight
# quotes, « Renard » and « Poule » with capitals in line 25. This follows the usual editions.
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 18 (1668). Domaine public.",
    text="""Compère le Renard se mit un jour en frais,
Et retint à dîner commère la Cigogne.
Le régal fut petit et sans beaucoup d'apprêts :
Le galant pour toute besogne
Avait un brouet clair ; il vivait chichement.
Ce brouet fut par lui servi sur une assiette :
La Cigogne au long bec n'en put attraper miette ;
Et le drôle eut lapé le tout en un moment.
Pour se venger de cette tromperie,
À quelque temps de là, la Cigogne le prie.
« Volontiers, lui dit-il ; car avec mes amis
Je ne fais point cérémonie. »
À l'heure dite, il courut au logis
De la Cigogne son hôtesse ;
Loua très fort la politesse ;
Trouva le dîner cuit à point :
Bon appétit surtout ; Renards n'en manquent point.
Il se réjouissait à l'odeur de la viande
Mise en menus morceaux, et qu'il croyait friande.
On servit, pour l'embarrasser,
En un vase à long col et d'étroite embouchure.
Le bec de la Cigogne y pouvait bien passer ;
Mais le museau du sire était d'autre mesure.
Il lui fallut à jeun retourner au logis,
Honteux comme un renard qu'une poule aurait pris,
Serrant la queue, et portant bas l'oreille.
Trompeurs, c'est pour vous que j'écris :
Attendez-vous à la pareille.""",
    moral="Trompeurs, c'est pour vous que j'écris : attendez-vous à la pareille.",
    checked="4 Dec 2026, line by line against an independent school transcription (ac-rennes.fr, école de Chavagne): same words in all 28 lines",
)
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et La Fontaine conclut', quote="Trompeurs, c'est pour vous que j'écris : Attendez-vous à la pareille.", tail='', kind='moral')

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
