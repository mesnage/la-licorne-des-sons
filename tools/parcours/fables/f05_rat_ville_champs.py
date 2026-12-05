# -*- coding: utf-8 -*-
"""Fable 5 — « Le Rat de ville et le Rat des champs » (missions 41-50). Written (W2, 4 Dec 2026).

Bible: /home/claude/fables/BIBLE.md § 5. Until EPISODES is filled, missions 41-50 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f05_rat_ville_champs.py and assets/fables/rat-ville-champs/. Check: python3 tools/parcours/fables check 5.

Brief copied from the bible (French, as written there):

**Personnages.** **Ratou le rat des champs** (fable 4, lisible en M31). **Pacha le rat de ville** (lisible en M29) :
chic, un pantalon, un salon plein de restes de festin. « rat » est lisible en M53, « champs » en M92 : le titre est
raconté. *Lieux :* la cabane de Ratou dans la montagne de glace ; la cuisine du château des licornes pour la ville
(« ville » n'est jamais lisible : exception `OVERRIDES`). *Témoins :* Paillette, Momo, la cuisinière (on l'entend).
**Fin.** Fidèle : un bruit à la porte interrompt deux fois le festin ; Ratou rentre chez lui. Rien à adoucir (on
entend la cuisinière, on ne voit ni chat ni piège). **Question ouverte.** « Tu préfères un grand festin où l'on a
peur, ou un petit repas tranquille ? » **Original (parents, à vérifier).** Livre I, fable 9 : « Fi du plaisir / Que
la crainte peut corrompre. »
"""

FABLE = dict(
    id='rat-ville-champs', n=5, title='Le Rat de ville et le Rat des champs', days=(41, 50), habitat='ice', unlock=50,
    settings='la montagne (la cabane de Ratou), puis le château',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Ratou', 'M', 'le rat des champs', 31, 'rat', 53),
          ('Pacha', 'M', 'le rat de ville', 29, 'rat', 53)],
    book='Livre I, fable 9',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'canapé': 45, 'chemin': 47, 'cabane': 49, 'tapis': 53, 'festin': 63, 'fromage': 79, 'peur': 81, 'champs': 92, 'ville': 999},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 41: {'sound': '—', 'told': 'Dans sa cabane, Ratou reçoit une lettre de son cousin Pacha, le rat de la ville : « Viens dîner chez moi ! »', 'read': [('Ratou a lu.', 'new')], 'q': 'Qui écrit à Ratou ?', 'qtype': 'literal'},
 42: {'sound': 'livre', 'told': "(jalon Livre 3) Ratou relit l'album du lion à Momo avant de partir.", 'read': [], 'q': None, 'qtype': None},
 43: {'sound': 'an', 'told': "Pacha vient d'abord chez Ratou : graines, prunes, une chanson au coin du feu ; Pacha fait la moue. « chanson » : /an/.", 'read': [('Ratou a chanté pour Pacha.', 'new')], 'q': 'Que pense Pacha du repas de Ratou ?', 'qtype': 'inference'},
 44: {'sound': 'on / an', 'told': "« Chez moi, c'est mieux ! » Pacha enfile son beau pantalon ; ils partent ensemble.", 'read': [('Pacha a un pantalon.', 'new')], 'q': 'Pourquoi partent-ils ?', 'qtype': 'literal'},
 45: {'sound': 'c', 'told': 'Le château ; la cuisine ; un canapé de velours ; des miettes de gâteau partout. « canapé » : /k/.', 'read': [('Ratou est sur le canapé.', 'new')], 'q': 'Où arrivent les deux rats ?', 'qtype': 'literal'},
 46: {'sound': '—', 'told': "Le festin sur le tapis : fromage, tarte, crème ; Ratou n'a jamais vu ça.", 'read': [('Ratou a vu une tarte.', 'new')], 'q': 'Que voit Ratou sur le tapis ?', 'qtype': 'literal'},
 47: {'sound': 'in', 'told': 'Toc ! Un bruit à la porte : la cuisinière ! Les rats courent se cacher par le petit chemin du mur. « chemin » : /in/.', 'read': [('Ratou a couru sur le chemin.', 'new')], 'q': 'Pourquoi les rats courent-ils ?', 'qtype': 'inference'},
 48: {'sound': '—', 'told': "Sous le buffet, ils attendent ; le bruit s'en va ; Pacha : « Reviens, on continue ! »", 'read': [('Ratou est caché.', 'new')], 'q': 'Où les rats se cachent-ils ?', 'qtype': 'literal'},
 49: {'sound': 'b', 'told': 'Un deuxième bruit ; Ratou dit au revoir : « Chez moi, je mange tranquille. » « bonsoir » : /b/.', 'read': [('Ratou a une cabane.', 'new')], 'q': 'Pourquoi Ratou rentre-t-il chez lui ?', 'qtype': 'inference'},
 50: {'sound': '—', 'told': 'Dans sa cabane, Ratou dîne de graines, sans peur ; au château, Pacha guette la porte.', 'read': [('Ratou a dîné.', 'new')], 'q': 'Qui dîne tranquille ?', 'qtype': 'literal'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Ratou a lu.', 'episodes': [41], 'note': 'La lettre ; la cabane dans la neige.'},
 {'caption': 'Ratou a chanté pour Pacha.', 'episodes': [43], 'note': 'Le petit repas ; Pacha fait la moue.'},
 {'caption': 'Pacha a un pantalon.', 'episodes': [44], 'note': 'Le départ ; Pacha chic, Ratou en sabots.'},
 {'caption': 'Ratou est sur le canapé.', 'episodes': [45, 46], 'note': 'La cuisine du château, le tapis du festin.'},
 {'caption': 'Ratou a couru sur le chemin.', 'episodes': [47], 'note': "Toc ! La porte s'entrouvre."},
 {'caption': 'Ratou est caché.', 'episodes': [48, 49], 'note': 'Sous le buffet ; Ratou dit au revoir.'},
 {'caption': 'Ratou a dîné.', 'episodes': [50], 'note': 'La cabane, la bougie, Ratou tranquille.'},
]

# ─────────────────────────── the ten episodes (told layer of missions 41-50) ───────────────────────────
# La Fontaine's order is kept: the town rat invites (the letter, M41), the feast on the carpet (M46), a noise at the
# door twice (M47, M49), the country rat goes home and invites his cousin back « demain » (M49), eating « à loisir »
# (M50). Before / after scenes: the book read to Momo before leaving (M42, the Livre 3 jalon), Pacha fetching his
# cousin at the cabin (M43-44, the bible's small meal and song), the way into the castle kitchen (M45). We only hear
# the cook (a noise at the door): no cat, no trap. Paillette watches and follows; she never speaks in words.
EPISODES = {
 41: dict(
    title='La lettre de Ratou',
    hook="Une lettre est arrivée à la cabane de Ratou le rat : qui l'a écrite ?",
    frame='Une nouvelle page du Grand Livre est tombée devant la cabane de Ratou. Tu aides Paillette à la lire ?',
    story=("Depuis qu'il a libéré le lion, Ratou est rentré dans sa cabane, au bord des champs, au "
           'pied de la montagne. Paillette lui apporte une lettre. Ratou a lu : « Viens dîner chez moi'
           " ! » Pas de nom, mais un indice : elle sent le fromage. Ratou devine : c'est Pacha, son "
           'cousin de la ville !'),
    q='Comment Ratou devine-t-il qui a écrit ?',
    a='la lettre sent le fromage',
    foils=['Pacha a signé', 'Paillette le lui dit'],
    qtype='inference',
    pics={'a': '🧀', 'foils': ['✍️', '🦄']}, pic_style='emoji',
    read=['Ratou a lu.'],
    variants={'Ratou a lu.': ['Ratou a bu.', 'Ratou a ri.']}),
 42: dict(
    title='Livre 3 : Le mouton malade',
    hook='Avant de partir chez Pacha, Ratou lit un livre à Momo : quelle histoire ?',
    frame="C'est un livre des licornes. Tu le lis avec eux ?",
    story=('Ratou prépare son sac. Momo le caneton est venu lui dire au revoir, et Ratou lui lit un '
           'livre : le mouton de Julie est malade, il a une soupe, puis il dort et file sur la dune. '
           "L'histoire est douce comme une berceuse : Momo s'endort ! Paillette sourit, et Ratou le "
           'couvre doucement.'),
    q="Pourquoi Momo s'endort-il ?",
    a="l'histoire est très douce",
    foils=['il a trop mangé', 'il est malade'],
    qtype='inference',
    pics={'a': '😴', 'foils': ['🍰', '🤒']}),
 43: dict(
    title="La chanson de Ratou",
    hook="Pacha arrive à la cabane de Ratou : va-t-il aimer le petit repas ?",
    frame="Écoute bien la chanson de Ratou. Tu aides Paillette ?",
    story=("Pacha vient chercher son cousin. Ratou lui sert des graines et des prunes de son potager. Puis Ratou a "
           "chanté pour Pacha au coin du feu, et l'écho de la montagne répète la chanson. Pacha fait la moue : « Pas "
           "de gâteau ? »"),
    coda="Sur la page, le mot « chanson » s'allume, et son Lumi chante : /an/ !",
    q='Pourquoi Pacha fait-il la moue ?', a='il voudrait du gâteau', foils=['il a mal aux dents', 'il a froid aux pattes'],
    qtype='inference', pics={'a': '🍰', 'foils': ['🦷', '🥶']},
    read=['Ratou a chanté pour Pacha.'],
    variants={'Ratou a chanté pour Pacha.': ['Ratou a sauté pour Pacha.', 'Ratou a chanté pour Momo.']}),
 44: dict(
    title='Le beau pantalon de Pacha',
    hook='Pacha veut montrer sa maison à Ratou : vont-ils partir ensemble ?',
    frame='Pacha a mis ses plus beaux habits. Tu aides Paillette à les suivre ?',
    story=('Le matin, Pacha a un pantalon rayé et lisse ses moustaches : il est très élégant ! « Chez '
           "moi, au château, c'est bien mieux, tu verras ! » Momo crie « Au revoir ! », et l'écho "
           'répond. Paillette trotte derrière Ratou, qui ferme sa cabane : les deux rats partent pour '
           'la ville.'),
    q='Pourquoi les deux rats partent-ils ?',
    a='pour aller au château de Pacha',
    foils=['pour fuir la neige', 'pour chercher Momo'],
    qtype='literal',
    pics={'a': '🏰', 'foils': ['❄️', '🐥']}, pic_style='emoji',
    read=['Pacha a un pantalon.'],
    variants={'Pacha a un pantalon.': ['Pacha a un melon.', 'Momo a un pantalon.']}),
 45: dict(
    title="Le canapé de velours",
    hook="Après un long voyage, voici le château : par où les rats vont-ils entrer ?",
    frame="Entre avec eux, sans faire de bruit. Tu aides Paillette ?",
    story=("Les deux rats entrent dans la cuisine du château par un petit trou. Partout, des miettes de gâteau et des "
           "pelures de mangue ! Pacha saute sur un canapé de velours. Ratou est sur le canapé, et il sursaute : "
           "c'est tout mou !"),
    coda="Le mot « canapé » s'allume, et son Lumi chante : {ca} {ca} !",
    q='Où entrent les deux rats ?', a='dans la cuisine du château', foils=['dans la cabane de Ratou', 'au bord de la mer'],
    qtype='literal', pics={'a': '🏰', 'foils': ['🛖', '🏖️']},
    read=['Ratou est sur le canapé.'],
    variants={'Ratou est sur le canapé.': ['Ratou est sous le canapé.', 'Lulu est sur le canapé.']}),
 46: dict(
    title='Le festin sur le tapis',
    hook='Sur le grand tapis de la cuisine, Pacha prépare une surprise : laquelle ?',
    frame='Ouvre grand les yeux. Tu aides Paillette à tout voir ?',
    story=('Sur le tapis, Pacha pose du fromage, de la crème et une tarte aux fraises. Paillette a '
           "l'eau à la bouche. Ratou a vu une tarte, et il n'en revient pas ! Il est curieux de tout :"
           ' il renifle, il goûte. « Sers-toi, gourmand ! » rit Pacha, et il lui verse un bol de '
           'crème.'),
    q="Qu'y a-t-il sur le tapis ?",
    a='du fromage et une tarte',
    foils=['des graines et des prunes', 'du foin et des carottes'],
    qtype='literal',
    pics={'a': '🥧', 'foils': ['🌰', '🥕']},
    read=['Ratou a vu une tarte.'],
    variants={'Ratou a vu une tarte.': ['Lulu a vu une tarte.', 'Ratou a vu une carte.']}),
 47: dict(
    title='Toc ! Un bruit à la porte',
    hook='Quel est ce bruit derrière la porte de la cuisine ?',
    frame='Ouvre bien tes oreilles. Tu aides Paillette ?',
    story=('Toc ! Un bruit à la porte : la cuisinière ! Les deux rats courent vers le mur, par un '
           'petit chemin que Pacha a creusé. Paillette retient son souffle. Ratou a couru sur le '
           "chemin si vite qu'il laisse une trace de crème !"),
    coda="Sur la page, le mot « chemin » s'allume, et son Lumi chante : /in/ !",
    q='Pourquoi les rats courent-ils ?',
    a='la cuisinière arrive',
    foils=['ils font la course', 'ils ont froid'],
    qtype='inference',
    pics={'a': '🚪', 'foils': ['🏁', '🥶']},
    read=['Ratou a couru sur le chemin.'],
    variants={'Ratou a couru sur le chemin.': ['Ratou a couru sur le sapin.', 'Lulu a couru sur le chemin.']}),
 48: dict(
    title='Tout tremblant',
    hook='Les deux rats sont bien cachés : la cuisinière va-t-elle les trouver ?',
    frame='Chut ! Tu aides Paillette à attendre sans faire de bruit ?',
    story=('Au bout du chemin creusé, sous le buffet, Ratou est caché, tout tremblant. Paillette, '
           'cachée elle aussi, ne bouge pas. Des pas, puis plus rien : la cuisinière est repartie. '
           "Pacha sort le museau et fait un clin d'œil : « Reviens, on continue le festin ! » Ratou, "
           'lui, a le cœur qui bat très fort.'),
    q='Où les rats se cachent-ils ?',
    a='sous le buffet',
    foils=['dans la tarte', 'derrière la fenêtre'],
    qtype='literal',
    pics={'a': '🗄️', 'foils': ['🥧', '🪟']}, pic_style='emoji',
    read=['Ratou est caché.'],
    variants={'Ratou est caché.': ['Ratou est fâché.', 'Lulu est caché.']}),
 49: dict(
    title='Ratou dit bonsoir',
    hook='Les rats sont revenus au festin, mais voilà encore un bruit !',
    frame='Que va faire Ratou, cette fois ? Tu aides Paillette à le savoir ?',
    story=('À peine revenus au festin… boum ! Encore un bruit. Cette fois, Ratou dit bonsoir : « '
           "Merci, cousin. Moi, j'ai une cabane au bord des champs. Viens demain : chez moi, on mange "
           'tranquille ! » Ratou a une cabane, et il y rentre.'),
    coda="Sur la page, le mot « cabane » s'allume, et son Lumi chante : {ba} {ba} {ba} !",
    q='Pourquoi Ratou rentre-t-il chez lui ?',
    a='il veut manger tranquille',
    foils=['il a oublié son sac', 'il a trop chaud'],
    qtype='inference',
    pics={'a': '🛖', 'foils': ['🎒', '🥵']}, pic_style='emoji',
    vocab=('tranquille', 'calme, sans bruit et sans peur', '😌'),
    read=['Ratou a une cabane.'],
    variants={'Ratou a une cabane.': ['Ratou a une banane.', 'Lulu a une cabane.']}),
 50: dict(
    title='Le dîner tranquille',
    hook='Ratou est rentré dans sa cabane : comment se passe son dîner ?',
    frame="C'est le dernier soir de l'histoire. Tu le lis avec Paillette ?",
    story=('Dans sa cabane, Ratou a dîné de graines et de prunes, tranquille, sans peur. Il fait une '
           "partie de dominos avec Paillette, puis chante une berceuse, et l'écho la chante avec lui. "
           'Au château, Pacha mange du gâteau… mais il sursaute au moindre bruit et guette la porte.'),
    q='Pourquoi Pacha guette-t-il la porte ?',
    a='il a peur du bruit',
    foils=['il attend Ratou', 'il veut aller dehors'],
    qtype='inference',
    pics={'a': '👂', 'foils': ['🐭', '🚶']}, pic_style='emoji',
    read=['Ratou a dîné.'],
    variants={'Ratou a dîné.': ['Ratou a dansé.', 'Lulu a dîné.']},
    home=("Ouvrez ensemble l'album « Le Rat de ville et le Rat des champs » (Ma bibliothèque). Elle "
          "lit les phrases en gros, vous lisez le reste. Puis fermez l'album : elle vous raconte "
          "l'histoire. Qui invite ? Que se passe-t-il pendant le festin ? Pourquoi Ratou rentre-t-il "
          'chez lui ?')),
}

LATER = {}          # no later mission names Ratou or Pacha

# ─────────────────────────────── the album (Ma bibliothèque, from mission 50) ───────────────────────────────
ALBUM = dict(
    intro="Le Rat de ville et le Rat des champs. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Ratou a lu.', episodes=[41, 42], note="La cabane dans la neige ; Ratou lit la lettre, Paillette à la fenêtre."),
        dict(art='p2', caption='Ratou a chanté pour Pacha.', episodes=[43], note="Au coin du feu : Ratou chante, Pacha fait la moue devant les graines."),
        dict(art='p3', caption='Pacha a un pantalon.', episodes=[44], note="Le départ dans la neige : Pacha chic en pantalon rayé, Ratou en sabots."),
        dict(art='p4', caption='Ratou est sur le canapé.', episodes=[45, 46], note="La cuisine du château : le canapé, le festin sur le tapis."),
        dict(art='p5', caption='Ratou a couru sur le chemin.', episodes=[47], note="La porte s'entrouvre ; les rats filent vers le trou du mur."),
        dict(art='p6', caption='Ratou est caché.', episodes=[48, 49], note="Sous le buffet, deux paires d'yeux ; Pacha fait un clin d'œil."),
        dict(art='p7', caption='Ratou a dîné.', episodes=[50], note="La cabane, la bougie, Ratou tranquille avec Paillette."),
    ],
    question=("Et toi, qu'en penses-tu ? Tu préfères un grand festin où l'on a peur, ou un petit repas tranquille ? "
              "Pourquoi ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, never played by itself): Jean de La Fontaine, Fables, livre I, fable 9 (1668), public
# domain. Checked 4 Dec 2026 word by word against two independent transcriptions: LiederNet Archive (text n° 5705,
# « checked against a primary source »): same words (it writes « A » without accent); lacoccinelle.net: same words
# except an obvious slip « Le Rat des ville ». Punctuation follows the usual school editions.
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 9 (1668). Domaine public.",
    text="""Autrefois le Rat de ville
Invita le Rat des champs,
D'une façon fort civile,
À des reliefs d'Ortolans.

Sur un Tapis de Turquie
Le couvert se trouva mis.
Je laisse à penser la vie
Que firent ces deux amis.

Le régal fut fort honnête,
Rien ne manquait au festin ;
Mais quelqu'un troubla la fête
Pendant qu'ils étaient en train.

À la porte de la salle
Ils entendirent du bruit :
Le Rat de ville détale ;
Son camarade le suit.

Le bruit cesse, on se retire :
Rats en campagne aussitôt ;
Et le citadin de dire :
Achevons tout notre rôt.

— C'est assez, dit le rustique ;
Demain vous viendrez chez moi :
Ce n'est pas que je me pique
De tous vos festins de Roi ;

Mais rien ne vient m'interrompre :
Je mange tout à loisir.
Adieu donc ; fi du plaisir
Que la crainte peut corrompre.""",
    moral="Fi du plaisir que la crainte peut corrompre.",
    checked=("4 Dec 2026, word by word against LiederNet Archive text 5705 (checked against a primary source; same words) "
             "and lacoccinelle.net (same words but one slip, « des ville »)"),
)
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et chez La Fontaine, le rat des champs dit', quote='Adieu donc ; fi du plaisir Que la crainte peut corrompre.', tail='', kind='words', meaning="Le rat des champs préfère un petit repas sans peur à un festin où l'on tremble.")

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
