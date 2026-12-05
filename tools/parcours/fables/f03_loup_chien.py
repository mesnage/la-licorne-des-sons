# -*- coding: utf-8 -*-
"""Fable 3 — « Le Loup et le Chien » (missions 21-30). Written by W1 (4 Dec 2026): ten episodes, album, original.

Bible: /home/claude/fables/BIBLE.md § 3. Until EPISODES is filled, missions 21-30 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f03_loup_chien.py and assets/fables/loup-chien/. Check: python3 tools/parcours/fables check 3.

Brief copied from the bible (French, as written there):

**Personnages.** **Loulou le loup** (lisible en M22) : maigre, affamé, libre. **Filou le chien** (lisible en M22) :
gros, brillant, poli, nourri par un maître. *Témoins :* Paillette, Momo, Lulu (le jeu « Lulu ou Loulou ? » de la
mission u/ou), Nina la cigale (sur le mur), le cheval de la ferme, Papa et Papi Ours. *Lien :* l'hiver de la fable 2
continue. « loup » est lisible en M53 et « chien » en M95 : ils restent racontés. **Pourquoi des prénoms neufs :**
aucun prénom lu en 21-30 ne convient ; Loulou et Filou passent `available_day` en M22 et la mission 23 contraste
u/ou (« Lulu ou Loulou ? »). Léon, le loup gentil de la couche Paillette, n'apparaît pas dans la couche Fables.
**Fin.** Fidèle : le loup voit la marque du collier, refuse et repart. Adouci : « le poil usé » au lieu du cou pelé
; pas de bâton ni de maître menaçant. **Question ouverte.** « Toi, tu aurais choisi la soupe chaude ou la forêt ?
Pourquoi Loulou repart-il ? » **Original (parents, à vérifier).** Livre I, fable 5 ; chute : « Cela dit, maître Loup
s'enfuit, et court encor. »
"""

FABLE = dict(
    id='loup-chien', n=3, title='Le Loup et le Chien', days=(21, 30), habitat='forest', unlock=30,
    settings='la forêt en hiver, puis la rivière',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Loulou', 'M', 'le loup', 22, 'loup', 53),
          ('Filou', 'M', 'le chien', 22, 'chien', 95)],
    book='Livre I, fable 5',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'os': 15, 'soupe': 33, 'niche': 33, 'cou': 45, 'libre': 51, 'loup': 53, 'gros': 57, 'collier': 82, 'chien': 95},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 21: {'sound': 'ch', 'told': "L'hiver : Loulou le loup, tout maigre, cherche à manger dans la neige ; Momo marche et voit ses traces. « chut » : /ch/.", 'read': [('Momo a marché.', 'kept')], 'q': 'Pourquoi Loulou est-il si maigre ?', 'qtype': 'inference'},
 22: {'sound': 'ou', 'told': 'Loulou rencontre Filou le chien, gros et brillant, qui court après un chou tombé du jardin. « loup » : /ou/.', 'read': [('Le chou a roulé.', 'kept')], 'q': 'Qui Loulou rencontre-t-il ?', 'qtype': 'literal'},
 23: {'sound': '—', 'told': 'Filou raconte sa vie : la soupe, la niche, le coussin ; Lulu crie « Loulou ! », on entend « Lulu ! », et tout le monde rit.', 'read': [('Lulu a roulé sur le chou.', 'kept')], 'q': "Qu'a Filou pour manger ?", 'qtype': 'literal'},
 24: {'sound': 'et/est', 'told': "Filou montre le chou du maître : « Le chou est mou, c'est bon dans la soupe ! » Loulou en rêve.", 'read': [('Le chou est mou.', 'kept')], 'q': 'Pourquoi Loulou rêve-t-il de soupe ?', 'qtype': 'inference'},
 25: {'sound': '—', 'told': '« Viens chez mon maître : à manger tous les jours ! » Nina la cigale, sur le mur, écoute ; Lulu lit le panneau de la ferme.', 'read': [('Nina est sur le mur.', 'kept'), ('Lulu a lu et relu.', 'kept')], 'q': 'Que propose Filou à Loulou ?', 'qtype': 'literal'},
 26: {'sound': 'v', 'told': 'En route vers la ferme : le cheval lave un vélo ; Loulou voit Filou trottiner devant lui. « vélo » : /v/.', 'read': [('Le cheval a lavé le vélo.', 'kept'), ('Loulou a vu Filou.', 'new')], 'q': 'Où vont Loulou et Filou ?', 'qtype': 'literal'},
 27: {'sound': '—', 'told': "Près de la ferme, Loulou voit le cou de Filou : le poil est usé. « Ce n'est rien : c'est mon collier. On m'attache. »", 'read': [('Momo a roulé.', 'kept')], 'q': 'Pourquoi le poil de Filou est-il usé ?', 'qtype': 'inference'},
 28: {'sound': 'livre', 'told': '« Attaché ? Alors garde ta soupe ! » Loulou fait demi-tour et court vers sa forêt ; Filou rentre dans sa niche.', 'read': [('Le chou est mou et salé.', 'kept'), ('Il est fini !', 'kept')], 'q': 'Que choisit Loulou ?', 'qtype': 'inference'},
 29: {'sound': 'p', 'told': "Loulou court, maigre mais libre, jusqu'à la rivière ; Papa Ours rate un poisson et rit avec lui. « plouf » : /p/.", 'read': [('Papa a loupé !', 'kept'), ('Loulou a filé !', 'new')], 'q': 'Où court Loulou ?', 'qtype': 'literal'},
 30: {'sound': '—', 'told': 'Le soir, Loulou chante à la lune ; dans sa niche, Filou dort au chaud. Papi Ours ferme son livre : chacun sa vie.', 'read': [('Papi a lu.', 'kept')], 'q': 'Qui dort au chaud ?', 'qtype': 'literal'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Momo a marché.', 'episodes': [21], 'note': 'Loulou maigre dans la neige, des traces ; Momo au loin.'},
 {'caption': 'Le chou a roulé.', 'episodes': [22, 23], 'note': 'Filou court après le chou ; Loulou le regarde.'},
 {'caption': 'Le chou est mou.', 'episodes': [24, 25], 'note': 'La ferme au loin, la soupe qui fume ; Nina sur le mur.'},
 {'caption': 'Loulou a vu Filou.', 'episodes': [26], 'note': 'Sur le chemin, le cheval et le vélo ; les deux amis.'},
 {'caption': 'Il est fini !', 'episodes': [27, 28], 'note': 'Le collier ; Loulou fait demi-tour.'},
 {'caption': 'Loulou a filé !', 'episodes': [29], 'note': 'Loulou court au bord de la rivière.'},
 {'caption': 'Papi a lu.', 'episodes': [30], 'note': 'La lune ; Loulou chante ; Filou dort dans sa niche.'},
]

# ═══ WRITTEN (W1, 4 Dec 2026): the ten episodes, the album and the original ═══
# Read-layer anchors kept as they are: M21 « Momo a marché. » (and the word « chéri »), M22 « Le chou a roulé. »,
# M23 « Lulu a roulé sur le chou. », M24 « Le chou est mou. », M25 « Nina est sur le mur. » / « Lulu a lu et relu. »,
# M26 « Le cheval a lavé le vélo. », M27 « Momo a roulé. » (and the word « vol »), M28 Livre 2 (« Le chou est mou et
# salé. », « Il est fini ! » told by Loulou), M29 « Papa a loupé ! », M30 « Papi a lu. » (and the word « pou »).
# Two new decoded lines (bible ✦): « Loulou a vu Filou. » (M26) and « Loulou a filé ! » (M29). Nina the cicada of
# fable 2 sits on the farm wall; Léon, the kind wolf of the Paillette layer, does not appear in the fable layer.
EPISODES = {
 21: dict(
    title='Un loup dans la neige',
    hook='Dans la forêt pleine de neige, un loup tout maigre cherche à manger.',
    frame='Une nouvelle page du Grand Livre est tombée dans la neige. Tu aides Paillette à réveiller ses mots ?',
    bridge="Dans la neige, le Lumi souffle tout doucement, comme pour un secret. Son chant s'écrit avec deux lettres.",
    story=("C'est l'hiver. Loulou le loup est tout maigre : sous la neige, il ne trouve rien. Il "
           'grelotte, et son ventre gargouille. « Chut, mon ventre chéri ! » chuchote Loulou. Momo a '
           'marché dans la neige avec Paillette : devant eux, des traces de loup.'),
    coda="Sur la page, le mot « chut » s'allume, et son Lumi chante : /ch/ !",
    q='Pourquoi Loulou est-il si maigre ?',
    a='il ne trouve rien à manger',
    foils=['il court trop vite', "il n'aime pas la neige"],
    qtype='inference',
    pics={'a': '🦴', 'foils': ['💨', '☃️']}, pic_style='emoji'),
 22: dict(
    title='Un chou dans la neige',
    hook="Dans la neige, quelqu'un court après une grosse boule verte : qui est-ce ?",
    frame="Loulou s'approche sans bruit. Tu aides Paillette à trouver le Lumi ?",
    bridge="Sur la page, un Lumi hurle comme un petit loup. Son chant s'écrit avec deux lettres.",
    story="Un chou tombe de la ferme. Le chou a roulé dans la neige, et un chien tout rond court derrière : c'est Filou ! Il se cogne contre un sapin, tout étourdi. Paillette retient son souffle : caché, Loulou regarde le gros chien au poil brillant.",
    coda="Sur la page, le mot « loup » s'allume, et son Lumi chante : /ou/ !",
    q='Qui court après le chou ?',
    a='Filou le chien',
    foils=['Loulou le loup', 'Momo le caneton'],
    qtype='literal',
    pics={'a': '🐶', 'foils': ['🐺', '🦆']}),
 23: dict(
    title='Lulu ou Loulou ?',
    hook='Filou parle de sa maison à la ferme, et Loulou ouvre de grands yeux !',
    frame='Attention : Lulu et Loulou, ça se ressemble beaucoup ! Tu aides Paillette à bien écouter ?',
    story=("« À la ferme, pour manger, j'ai de la soupe chaude, et une niche ! » dit Filou. Loulou en "
           "a l'eau à la bouche. Sorti de sa cachette, Lulu l'ourson a roulé sur le chou. Paillette "
           'pouffe. « Lulu ! » crie Momo. « Oui ? » répond Loulou, et tout le monde rit.'),
    q="Qu'a Filou pour manger ?",
    a='de la soupe chaude',
    foils=['des carottes', 'du miel'],
    qtype='literal',
    pics={'a': '🥣', 'foils': ['🥕', '🍯']}),
 24: dict(
    title='Le rêve de Loulou',
    hook="Filou ramasse le gros chou : qu'en fera-t-on à la ferme ?",
    frame='Loulou a le ventre tout vide. Tu aides Paillette à lire ?',
    story="Filou renifle le chou : « Le chou est mou, c'est bon dans la soupe ! » Encore tout étourdi, il rentre à la ferme. Loulou a marché derrière lui, sans bruit. Il rêve d'une soupe fumante, rien que pour lui. Comme il serait ravi ! Son ventre gargouille si fort que Paillette sursaute.",
    q='Pourquoi Loulou rêve-t-il de soupe ?',
    a='il a très faim',
    foils=['il a trop chaud', 'il aime les choux'],
    qtype='inference',
    pics={'a': '😋', 'foils': ['🥵', '🥬']},
    # round 2 (teacher/editor r2): the album opens on the wolf (p1): « Loulou a marché. »
    read=['Loulou a marché.'],
    variants={'Loulou a marché.': ['Filou a marché.', 'Loulou a marqué.']}),
 25: dict(
    title="L'invitation de Filou",
    hook='Filou a une idée pour son nouvel ami : laquelle ?',
    frame='Pour lire le panneau de la ferme, il faut lire chaque mot. Tu aides Paillette ?',
    story=("« Viens chez mon maître : à manger tous les jours ! » C'est l'invitation de Filou, et "
           'Loulou est ravi. Nina la cigale, réchauffée par le soleil, ne grelotte plus : elle est sur'
           " le mur de la ferme et écoute. Paillette rit : Lulu a lu le panneau, puis il l'a relu… à "
           "l'envers !"),
    q='Où Filou invite-t-il Loulou ?',
    a='chez son maître',
    foils=['dans la forêt', "au bord de l'étang"],
    qtype='literal',
    pics={'a': '🏡', 'foils': ['🌲', '🏞️']}),
 26: dict(
    title='En route',
    hook="Au bord du chemin, un grand cheval lave un vieux vélo : quelle drôle d'idée !",
    frame='Un Lumi vibre quelque part. Tu aides Paillette à le trouver ?',
    story=('En route ! Filou trotte devant, Loulou zigzague derrière lui. Au bord du chemin, le cheval'
           ' a lavé le vélo avec sa langue : beurk ! Loulou a vu Filou lui sourire. Paillette les suit'
           ' en riant. Bientôt la soupe !'),
    coda="Sur la page, le mot « vélo » s'allume, et son Lumi chante : /v/ !",
    q='Pourquoi Loulou suit-il Filou ?',
    a='il veut de la soupe',
    foils=['il a peur du cheval', 'il veut le vélo'],
    qtype='inference',
    pics={'a': '🥣', 'foils': ['🐴', '🚲']},
    read=['Loulou a vu Filou.'],
    variants={'Loulou a vu Filou.': ['Loulou a bu Filou.', 'Lulu a vu Filou.']}),
 27: dict(
    title='Le cou de Filou',
    hook='Près de la ferme, Loulou remarque quelque chose de bizarre sur Filou.',
    frame='Regarde bien, comme Loulou. Tu aides Paillette ?',
    story=('Sous la glace de la mare, les grenouilles dorment. Momo a roulé dans la neige après un vol'
           ' plané. Paillette et Loulou, eux, regardent le cou de Filou : le poil est tout usé. « Ce '
           "n'est rien, c'est mon collier. Le jour, on m'attache. » Attaché ? Loulou ne dit plus rien."),
    q='Pourquoi le poil de Filou est-il usé ?',
    a='à cause de son collier',
    foils=['il se gratte trop', 'il dort dans la neige'],
    qtype='inference',
    pics={'a': '🔗', 'foils': ['🐾', '❄️']},
    vocab=('un collier', "une bande qu'on attache autour du cou d'un chien", '🦮'),
    riddle="C'est une bande qu'on attache autour du cou d'un chien. Touche son image !"),
 28: dict(
    title='Loulou fait demi-tour',
    hook='Filou attend la réponse de Loulou : que va-t-il dire ?',
    frame='Pour le savoir, il faut lire tout le livre. Tu aides Paillette ?',
    story=("« Attaché ? Alors garde ta soupe et ton chou mou et salé, Filou : c'est fini ! Moi, je "
           'veux courir où je veux. » Loulou fait demi-tour et court vers sa forêt. Filou rentre dans '
           'sa niche, son collier au cou. Paillette regarde Loulou partir. Il court, il court…'),
    q='Que choisit Loulou ?',
    a='la forêt',
    foils=['la soupe chaude', 'la niche'],
    qtype='inference',
    pics={'a': '🌲', 'foils': ['🥄', '🏠']}, pic_style='emoji',
    q_told={'choisit': 'demi'},
    vocab=('faire demi-tour', "se retourner, et repartir par où l'on est venu", '↩️'),
    riddle="C'est se retourner, et repartir par où l'on est venu. Touche son image !"),
 29: dict(
    title='Libre !',
    hook='Au bord de la rivière, Papa Ours pêche : qui arrive en courant ?',
    frame="Plouf ! Quelque chose tombe dans l'eau. Tu aides Paillette à le découvrir ?",
    bridge="Dans l'eau, le Lumi fait plouf. Son chant commence par une lettre.",
    story=("Après son demi-tour, Loulou a couru jusqu'à la rivière, maigre mais libre. Papa Ours y "
           'pêche. Plouf… loupé ! Papa a loupé tous les poissons. Papa a vu Loulou, et il éclate de '
           'rire. Loulou rit avec lui, et Paillette les éclabousse.'),
    coda="Sur la page, le mot « plouf » s'allume, et son Lumi chante : {pa} {pa} {pa} !",
    q='Où court Loulou ?',
    a='à la rivière',
    foils=['à la ferme', 'chez Papa Ours'],
    qtype='literal',
    pics={'a': '🏞️', 'foils': ['🏡', '🐻']},
    q_told={'court': 'couru'},
    vocab=('être libre', "pouvoir aller où l'on veut, quand on veut", '🕊️'),
    riddle="C'est pouvoir aller où l'on veut, quand on veut. Touche son image !",
    read=['Papa a vu Loulou.'],
    variants={'Papa a vu Loulou.': ['Papi a vu Loulou.', 'Papa a vu Lulu.']}),
 30: dict(
    title='Chacun sa vie',
    hook='La nuit tombe sur la forêt : où dorment Loulou et Filou ?',
    frame='Papi Ours ferme son livre. Tu aides Paillette à lire la fin ?',
    story=("Le soir, Papi Ours a lu la dernière page et ferme son livre. Loulou a filé jusqu'à la "
           'colline. Sur un galet, il chante à la lune : il a faim, mais il est libre. Il ne regrette '
           'pas son demi-tour ! Dans sa niche, Filou dort au chaud, son collier au cou. Chacun sa vie '
           '!'),
    q='Qui dort au chaud ?',
    a='Filou le chien',
    foils=['Loulou le loup', 'Papi Ours'],
    qtype='literal',
    pics={'a': '🐕', 'foils': ['🐺', '🐻']},
    read=['Loulou a filé !'],
    variants={'Loulou a filé !': ['Loulou a pilé !', 'Filou a filé !']},
    home=("Ouvrez ensemble l'album « Le Loup et le Chien » (Ma bibliothèque). Elle lit les lignes en "
          "gros, vous lisez le reste. Puis fermez l'album : elle vous raconte l'histoire avec ses "
          'mots. Qui a faim ? Que propose Filou ? Que voit Loulou sur son cou ? Et toi, la soupe '
          'chaude ou la forêt ?')),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 30) ───────────────────────────────
ALBUM = dict(
    intro="Le Loup et le Chien. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Loulou a marché.', episodes=[21], note="Loulou maigre dans la neige, des traces ; Momo au loin."),
        dict(art='p2', caption='Le chou a roulé.', episodes=[22, 23], note='Filou court après le chou ; Loulou le regarde, caché.', short=('Un chou roule dans la neige, et Filou, un chien tout rond, court derrière. Caché, '
               "Loulou le regarde. « À la ferme, j'ai de la soupe chaude et une niche ! » dit Filou. "
               "Loulou en a l'eau à la bouche.")),
        dict(art='p3', caption='Le chou est mou.', episodes=[24, 25], note='La ferme au loin, la soupe qui fume ; Nina sur le mur.', short=("Loulou rêve d'une soupe fumante, rien que pour lui. « Viens chez mon maître : à manger"
               ' tous les jours ! » dit Filou. Loulou est ravi. Sur le mur de la ferme, Nina la cigale'
               ' écoute.')),
        dict(art='p4', caption='Loulou a vu Filou.', episodes=[26], note='Sur le chemin, le cheval et le vélo ; les deux nouveaux amis.', short='En route ! Filou trotte devant, Loulou le suit. Bientôt la soupe ! Paillette les suit en riant.'),
        dict(art='p5', caption='Le chou est mou et salé.', episodes=[27, 28], note='Le collier ; Loulou fait demi-tour.', short=("Loulou regarde le cou de Filou : le poil est tout usé. « C'est mon collier. Le jour, "
               "on m'attache. » « Attaché ? Alors garde ta soupe : c'est fini ! » Loulou fait "
               'demi-tour et court vers sa forêt.')),
        dict(art='p6', caption='Papa a vu Loulou.', episodes=[29], note='Loulou court au bord de la rivière ; Papa Ours rit.', short=("Loulou court jusqu'à la rivière, maigre mais libre. Papa Ours, qui pêche, le voit "
               'passer et rit avec lui.')),
        dict(art='p7', caption='Loulou a filé !', episodes=[30], note='La lune ; Loulou, libre, chante sur un galet ; Filou dort dans sa niche, son collier au cou.'),
    ],
    question=("Et toi, qu'en penses-tu ? Filou a une soupe chaude, mais il porte un collier. Loulou a faim, mais il "
              "est libre. Toi, tu aurais choisi la soupe chaude ou la forêt ? Pourquoi ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself). Words checked verse by verse
# (4 Dec 2026) against two independent transcriptions: Vikidia « Le Loup et le Chien » (same words in all 41 verses,
# except that it modernises « encor » into « encore » twice and accents « répartit ») and Nathan's collège text
# (collegien.nathan.fr, texte dys : « encor » twice and « repartit », as here). « encor » rhymes with « trésor »:
# keep it. The fable says « mourir de faim »: it is the parents' text, never played by itself.
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 5 (1668). Domaine public.",
    text="""Un Loup n'avait que les os et la peau,
Tant les chiens faisaient bonne garde.
Ce Loup rencontre un Dogue aussi puissant que beau,
Gras, poli, qui s'était fourvoyé par mégarde.
L'attaquer, le mettre en quartiers,
Sire Loup l'eût fait volontiers ;
Mais il fallait livrer bataille,
Et le Mâtin était de taille
À se défendre hardiment.
Le Loup donc l'aborde humblement,
Entre en propos, et lui fait compliment
Sur son embonpoint, qu'il admire.
« Il ne tiendra qu'à vous, beau sire,
D'être aussi gras que moi, lui repartit le Chien.
Quittez les bois, vous ferez bien :
Vos pareils y sont misérables,
Cancres, hères, et pauvres diables,
Dont la condition est de mourir de faim.
Car quoi ? rien d'assuré : point de franche lippée :
Tout à la pointe de l'épée.
Suivez-moi : vous aurez un bien meilleur destin. »
Le Loup reprit : « Que me faudra-t-il faire ?
— Presque rien, dit le Chien : donner la chasse aux gens
Portants bâtons, et mendiants ;
Flatter ceux du logis, à son maître complaire :
Moyennant quoi votre salaire
Sera force reliefs de toutes les façons :
Os de poulets, os de pigeons,
Sans parler de mainte caresse. »
Le Loup déjà se forge une félicité
Qui le fait pleurer de tendresse.
Chemin faisant, il vit le col du Chien pelé.
« Qu'est-ce là ? lui dit-il. — Rien. — Quoi ? rien ? — Peu de chose.
— Mais encor ? — Le collier dont je suis attaché
De ce que vous voyez est peut-être la cause.
— Attaché ? dit le Loup : vous ne courez donc pas
Où vous voulez ? — Pas toujours ; mais qu'importe ?
— Il importe si bien, que de tous vos repas
Je ne veux en aucune sorte,
Et ne voudrais pas même à ce prix un trésor. »
Cela dit, maître Loup s'enfuit, et court encor.""",
    moral="Cela dit, maître Loup s'enfuit, et court encor.",
    checked=("4 Dec 2026, verse by verse against Vikidia « Le Loup et le Chien » (same words, modernised « encore ») "
             "and Nathan's collège text (collegien.nathan.fr: « encor », « repartit »)"),
)

# M29's Paillette hook was the silent cascade (resolved in its last sentence); the fable's M29 hook is answered at once
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et La Fontaine finit son histoire ainsi', quote="Cela dit, maître Loup s'enfuit, et court encor.", tail='', kind='words', meaning='Le loup préfère avoir faim et rester libre.')

HOOK_RESOLVED_SKIP = {29}
WORLD_SPINE = None
