# -*- coding: utf-8 -*-
"""Fable 6 — « Le Renard et les Raisins » (missions 51-60). Written (W2, 4 Dec 2026).

Bible: /home/claude/fables/BIBLE.md § 6. Until EPISODES is filled, missions 51-60 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f06_renard_raisins.py and assets/fables/renard-raisins/. Check: python3 tools/parcours/fables check 6.

Brief copied from the bible (French, as written there):

**Personnage.** **Maître Renard** (« renard » lisible en M53 : on le fête ; « Maître » en M71). Une seule figure,
une intrigue très courte : on raconte avant (la descente de la montagne, la faim) et après (les raisins étaient
mûrs). « raisins » est lisible en M75, « treille » en M89, « haut » jamais (h muet) : ils restent racontés. *Témoins
:* Paillette, Margot la mouette, le crocodile en cravate du village. **Fin.** Fidèle : le renard ne les atteint pas
et dit qu'ils sont trop verts. L'après : Paillette goûte un grain tombé — il est sucré. Cela ne change pas la fin :
l'enfant découvre que le renard a fait semblant. **Question ouverte.** « Le renard dit-il la vérité sur les raisins
? Pourquoi dit-il ça ? » (cadrer sur l'émotion : il est fâché de ne pas y arriver) **Original (parents, à
vérifier).** Livre III, fable 11 : « Ils sont trop verts, dit-il, et bons pour des goujats. / Fit-il pas mieux que
de se plaindre ? »
"""

FABLE = dict(
    id='renard-raisins', n=6, title='Le Renard et les Raisins', days=(51, 60), habitat='beach', unlock=60,
    settings='de la montagne au village de la plage',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Maître Renard', 'M', 'le renard', 71, 'renard', 53)],
    book='Livre III, fable 11',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'renard': 53, 'trop': 38, 'dur': 39, 'mûr': 12, 'vert': 63, 'raisins': 75, 'treille': 89, 'haut': 999},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 51: {'sound': 'bl, cr…', 'told': "Maître Renard descend de la montagne ; il n'a rien mangé depuis deux jours.", 'read': [('Un crabe est sur la table.', 'kept')], 'q': 'Pourquoi le renard descend-il ?', 'qtype': 'inference'},
 52: {'sound': '—', 'told': 'Au village, un crocodile en cravate lui montre le chemin du marché… fermé.', 'read': [('Le crocodile a une cravate.', 'kept'), ('Il est drôle !', 'kept')], 'q': 'Qui montre le chemin au renard ?', 'qtype': 'literal'},
 53: {'sound': 'lettres muettes', 'told': 'Sous une treille, des grappes violettes, très haut. Il saute… raté ! On fête le mot « renard ».', 'read': [('Le renard a raté !', 'new')], 'q': 'Que voit le renard sous la treille ?', 'qtype': 'literal'},
 54: {'sound': 'les, des, dans', 'told': 'Il saute encore, de plus en plus haut, dans le jardin.', 'read': [('Il est dans le jardin.', 'new')], 'q': 'Combien de fois le renard saute-t-il ?', 'qtype': 'literal'},
 55: {'sound': '—', 'told': 'Il grimpe sur un seau, glisse, retombe.', 'read': [("C'est trop dur !", 'new')], 'q': 'Pourquoi glisse-t-il ?', 'qtype': 'inference'},
 56: {'sound': 'livre', 'told': "(jalon Livre 4) Le renard s'assoit, essoufflé ; Paillette relit avec Momo l'album du lion.", 'read': [], 'q': None, 'qtype': None},
 57: {'sound': 'g', 'told': "Il se relève, lève le nez, et dit tout fort : « Ils sont trop verts ! » Puis il s'en va.", 'read': [('Le renard est parti.', 'new')], 'q': 'Que dit le renard des raisins ?', 'qtype': 'literal'},
 58: {'sound': 'qu', 'told': 'Dans le village, il répète à tout le monde que ces raisins ne valent rien.', 'read': [('Le renard a dit non.', 'new')], 'q': 'À qui le renard parle-t-il ?', 'qtype': 'literal'},
 59: {'sound': 'oi', 'told': "Margot la mouette lui demande s'il en veut une grappe ; il répond : « Pas pour moi ! »", 'read': [('Le renard dit : « Pas pour moi ! »', 'new')], 'q': 'Pourquoi refuse-t-il ?', 'qtype': 'inference'},
 60: {'sound': '—', 'told': 'Le soir, un grain tombe de la treille ; Paillette le goûte : il est tout sucré !', 'read': [('Le renard a dit : pas mûr !', 'new')], 'q': 'Les raisins étaient-ils verts ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Le renard a raté !', 'episodes': [51, 52, 53], 'note': 'La treille, très haut ; le renard en plein saut.'},
 {'caption': 'Il est dans le jardin.', 'episodes': [54], 'note': 'Le jardin, les sauts.'},
 {'caption': "C'est trop dur !", 'episodes': [55], 'note': 'Le seau qui glisse.'},
 {'caption': 'Le renard est parti.', 'episodes': [57], 'note': "Le nez en l'air, il s'en va."},
 {'caption': 'Le renard dit : « Pas pour moi ! »', 'episodes': [58, 59], 'note': 'Le renard et Margot.'},
 {'caption': 'Le renard a dit : pas mûr !', 'episodes': [60], 'note': 'Paillette goûte un grain : il est sucré.'},
]

# ─────────────────────────── the ten episodes (told layer of missions 51-60) ───────────────────────────
# A fable of eight lines: the famous scene (he jumps, he cannot reach, « Ils sont trop verts ») takes M53-M55 and M57;
# before: the hungry descent from the mountain and the closed market (M51-52); after: he tells the whole village the
# grapes are worthless, refuses Margot's bunch, and in the evening Paillette tastes a fallen grape: it is sweet (M58-60).
# The ending is La Fontaine's: he never gets them and says they are green. Paillette is a witness, never a helper.
EPISODES = {
 51: dict(
    title='Le renard descend de la montagne',
    hook='Un renard descend de la montagne, le ventre vide : où va-t-il ?',
    frame='Une nouvelle page du Grand Livre est tombée au sommet de la montagne. Tu aides Paillette à la lire ?',
    story=("Au sommet, dans la neige blanche, Maître Renard n'a rien mangé depuis deux jours. Il "
           "descend, il escalade les rochers jusqu'au village de la plage. Paillette le regarde "
           "passer. Là, un crabe est sur la table d'un café : le renard se lèche les babines !"),
    coda="Le mot « blanc » s'allume, et son Lumi chante : {blanc} !",
    q='Pourquoi le renard descend-il ?',
    a='il a très faim',
    foils=['il a trop chaud', 'il cherche Paillette'],
    qtype='inference',
    pics={'a': '🍽️', 'foils': ['🥵', '🦄']}),
 52: dict(
    title='Le marché fermé',
    hook='Au village, un crocodile en cravate aide Maître Renard : que lui montre-t-il ?',
    frame='Le renard a si faim ! Tu aides Paillette à trouver à manger ?',
    story=('Au village, le crocodile a une cravate à pois : il est très élégant, et il est drôle ! Il '
           'tient une invitation pour la fête et montre au renard le chemin du marché. Maître Renard '
           'court, court… Paillette a de la peine pour lui : le marché est fermé ! Plus une miette.'),
    q='Qui montre le chemin au renard ?',
    a='un crocodile en cravate',
    foils=['Margot la mouette', 'un petit crabe'],
    qtype='literal',
    pics={'a': '🐊', 'foils': ['🕊️', '🦀']}),
 53: dict(
    title='Le premier saut',
    hook='Dans un jardin, Maître Renard voit des raisins, tout là-haut !',
    frame='Va-t-il les attraper ? Tu aides Paillette à le savoir ?',
    story=("Sous une treille, le petit chat dort sur le tapis, tranquille. Le renard s'approche sans "
           'bruit. Là-haut pendent des grappes violettes. Paillette regarde, cachée. Le renard saute… '
           'Le renard a raté ! Le chat sursaute, puis se rendort.'),
    coda="Le mot « renard » s'allume : son d ne se dit pas, et son Lumi chuchote : {renard} !",
    q='Que voit le renard sous la treille ?',
    a='des raisins tout là-haut',
    foils=['un gros poisson', 'une tarte aux fraises'],
    qtype='literal',
    pics={'a': '🍇', 'foils': ['🐟', '🥧']},
    vocab=('une treille', 'une sorte de toit en bois, où grimpe la vigne qui donne les raisins', '🍇'),
    read=['Le renard a raté !'],
    variants={'Le renard a raté !': ['Le renard a sauté !', 'Le canard a raté !']}),
 54: dict(
    title='Un, deux, trois sauts',
    hook='Maître Renard ne veut pas abandonner : comment va-t-il atteindre les raisins ?',
    frame='Compte bien ses sauts. Tu aides Paillette ?',
    story=('Il est dans le jardin, et il saute encore : une fois, deux fois, trois fois ! Raté. '
           'Paillette soupire. Les lapins sont dans la cabane du jardin. « Je peux emprunter votre '
           'échelle ? » demande le renard. Les lapins ont peur : ils filent sous les lits !'),
    q='Que veut emprunter le renard ?',
    a='une échelle',
    foils=['une carotte', 'un seau'],
    qtype='literal',
    pics={'a': '🪜', 'foils': ['🥕', '🪣']},
    read=['Il est dans le jardin.'],
    variants={'Il est dans le jardin.': ['Il est dans le lapin.', 'Il est dans le chemin.']}),
 55: dict(
    title='Boum !',
    hook='Maître Renard trouve un vieux seau : va-t-il enfin attraper les raisins ?',
    frame='Attention, ça glisse ! Tu aides Paillette à regarder ?',
    story=('Le renard pose un seau sous la treille et grimpe dessus. Mais le seau est mouillé : il '
           "glisse, et le renard atterrit sur le dos, boum ! Il se masse les fesses : « C'est trop dur"
           " ! » Sur un canapé, trois souris rient : « C'est drôle ! » Paillette, elle, ne rit pas."),
    q='Pourquoi le renard glisse-t-il ?',
    a='le seau est mouillé',
    foils=['il a sommeil', 'Paillette le pousse'],
    qtype='literal',
    pics={'a': '🪣', 'foils': ['😴', '🦄']},
    read=["C'est trop dur !"],
    variants={"C'est trop dur !": ["C'est trop mûr !", "C'est trop lourd !"]}),
 56: dict(
    title='Livre 4 : Le loup et les lapins',
    hook="Maître Renard s'assoit, tout essoufflé : quelle histoire Paillette et Momo lisent-ils ?",
    frame="C'est un livre des licornes. Tu le lis avec eux ?",
    story=("Le renard s'assoit à l'ombre, tout essoufflé. Près de lui, Paillette et Momo lisent un "
           "livre : toc, toc, toc, c'est le loup chez les petits lapins ! Il veut juste du sucre, et "
           'ils font un festin ensemble. Le ventre du renard gargouille très fort.'),
    q='Pourquoi le ventre du renard gargouille-t-il ?',
    a='il a très faim',
    foils=["il a bu trop d'eau", 'il a peur du loup'],
    qtype='inference',
    pics={'a': '😋', 'foils': ['💧', '🐺']}),
 57: dict(
    title='Le renard abandonne',
    hook='Maître Renard regarde une dernière fois les raisins : que va-t-il dire ?',
    frame='Écoute bien sa grosse voix. Tu aides Paillette ?',
    story=('Le renard lève le nez vers la treille et dit très fort : « Ils sont trop verts ! » Il '
           'abandonne : le renard a galopé loin du jardin. Sur la route, un tigre au grand gant le '
           "salue. Paillette regarde le renard partir, le nez en l'air."),
    coda="Le mot « galopé » s'allume, et son Lumi chante : {ga} {ga} !",
    q='Que dit le renard des raisins ?',
    a='ils sont trop verts',
    foils=['ils sont délicieux', 'ils sont trop gros'],
    qtype='literal',
    pics={'a': '🍏', 'foils': ['😋', '🎈']},
    vocab=('abandonner', "arrêter d'essayer, parce que c'est trop difficile", '🏳️'),
    read=['Le renard a galopé.'],
    variants={'Le renard a galopé.': ['Le canard a galopé.', 'Le renard a gagné.']}),
 58: dict(
    title='Ces raisins ne valent rien',
    hook='Dans le village, Maître Renard parle des raisins à tout le monde : que dit-il ?',
    frame="Est-ce qu'il dit la vérité ? Tu aides Paillette à le savoir ?",
    story=('Dans le village, le renard répète à tout le monde : « Ces raisins ne valent rien ! » Le '
           "crocodile lui propose une échelle. Le renard dit que c'est dur, et il a abandonné. "
           "Paillette mène l'enquête : qui dit vrai ?"),
    coda="Le mot « qui » s'allume, et son Lumi chante : {qui} {qui} !",
    q='À qui le renard parle-t-il des raisins ?',
    a='à tout le monde',
    foils=['à personne', 'seulement au chat'],
    qtype='literal',
    pics={'a': '👥', 'foils': ['🚫', '🐈']},
    read=["Le renard dit que c'est dur."],
    variants={"Le renard dit que c'est dur.": ["Le renard dit que c'est mûr.", "Le canard dit que c'est dur."]}),
 59: dict(
    title='Pas pour moi !',
    hook="Margot la mouette vole jusqu'à la treille : que rapporte-t-elle au renard ?",
    frame="Le renard a si faim ! Tu aides Paillette à voir ce qu'il va faire ?",
    story=('Sur la route passe la voiture noire du roi. Margot la mouette rapporte une grappe de la '
           'treille. Paillette sourit : le renard va manger ! Mais il relève le museau, tout fier, et '
           'il refuse : « Pas pour moi ! »'),
    coda="Le mot « moi » s'allume, et son Lumi chante : /oi/ !",
    q='Pourquoi le renard refuse-t-il la grappe ?',
    a='il est trop fier',
    foils=["il n'aime pas les fruits", 'il a déjà mangé'],
    qtype='inference',
    pics={'a': '😤', 'foils': ['🍎', '😌']},
    vocab=('refuser', 'dire non, ne pas vouloir', '🙅'),
    read=['Le renard dit : pas pour moi !'],
    variants={'Le renard dit : pas pour moi !': ['Le renard dit : pas pour toi !', 'Le canard dit : pas pour moi !']},
    home=("Dites « moi », « toi », « roi » : ça rime ! Puis jouez au renard trop fier : l'enfant vous "
          'tend un fruit imaginaire, vous croisez les bras en disant « Pas pour moi ! ». Ensuite, '
          "c'est elle qui fait le renard.")),
 60: dict(
    title='Le grain tombé',
    hook='Le soir, un grain de raisin tombe de la treille : est-il vert ?',
    frame="C'est le dernier soir de l'histoire. Tu goûtes avec Paillette ?",
    story=('Le soir, un grain tombe de la treille, juste devant Paillette. Elle le goûte : il est tout'
           " sucré ! Le renard a dit « trop verts, pas mûrs », mais ce n'était pas vrai : il a "
           "abandonné, puis il a refusé la grappe, trop fier. Margot s'inquiète : le renard a toujours"
           ' faim.'),
    q='Les raisins étaient-ils verts ?',
    a='non, ils étaient sucrés',
    foils=['oui, tout verts', 'oui, et très durs'],
    qtype='inference',
    pics={'a': '🍇', 'foils': ['🍏', '🪨']},
    read=['Le renard a dit : pas mûrs !'],
    variants={'Le renard a dit : pas mûrs !': ['Le renard a dit : pas durs !', 'Le canard a dit : pas mûrs !']},
    home=("Ouvrez ensemble l'album « Le Renard et les Raisins » (Ma bibliothèque). Elle lit les "
          'phrases en gros, vous lisez le reste. Puis demandez-lui : le renard dit-il la vérité ? '
          "Pourquoi dit-il que les raisins sont trop verts ? Et toi, que fais-tu quand tu n'arrives "
          'pas à quelque chose ?')),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 60) ───────────────────────────────
ALBUM = dict(
    intro="Le Renard et les Raisins. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Le crocodile a une cravate.', episodes=[51, 52], note='Au village : le crocodile en cravate à pois montre le chemin au renard affamé.', short=("Maître Renard n'a rien mangé depuis deux jours. Il descend de la montagne jusqu'au "
               'village de la plage. Un crocodile en cravate lui montre le marché… mais le marché est '
               'fermé ! Plus une miette.')),
        dict(art='p2', caption='Le renard a raté !', episodes=[53], note="La treille, très haut ; le renard en plein saut ; le chat dort sur le tapis."),
        dict(art='p3', caption='Il est dans le jardin.', episodes=[54], note='Le jardin, les sauts ; les lapins regardent par la fenêtre de la cabane.', short=('Dans le jardin, le renard saute encore : une fois, deux fois, trois fois ! Raté. Il '
               'demande une échelle aux lapins, mais les lapins ont peur : ils filent sous les lits !')),
        dict(art='p4', caption="C'est trop dur !", episodes=[55], note='Le seau renversé ; le renard sur le dos ; trois souris sur un canapé.', short=("Le renard grimpe sur un seau, sous la treille. Mais le seau glisse : boum ! « C'est "
               'trop dur ! » Paillette, elle, ne rit pas.')),
        dict(art='p5', caption='Le renard a galopé.', episodes=[56, 57], note="Le nez en l'air, il s'en va ; Paillette et Momo avec leur livre.", short=("Le renard s'assoit, tout essoufflé, le ventre vide. Puis il lève le nez vers la "
               "treille et dit très fort : « Ils sont trop verts ! » Il abandonne, et s'en va au "
               'galop.')),
        dict(art='p6', caption='Le renard dit : pas pour moi !', episodes=[58, 59], note='Margot tend une grappe ; le renard tourne la tête.', short=('Au village, le renard répète à tout le monde : « Ces raisins ne valent rien ! » Margot'
               " la mouette lui rapporte une grappe. Il a l'eau à la bouche, mais il relève le museau,"
               ' tout fier : « Pas pour moi ! »')),
        dict(art='p7', caption='Le renard a dit : pas mûrs !', episodes=[60], note="Le soir : Paillette goûte un grain tombé ; il est sucré."),
    ],
    question=("Et toi, qu'en penses-tu ? Le renard dit-il la vérité sur les raisins ? Pourquoi dit-il qu'ils sont trop "
              "verts ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, never played by itself): Jean de La Fontaine, Fables, livre III, fable 11 (1668), public
# domain. Checked 4 Dec 2026 word by word against the Ministry's booklet (eduscol, « Le Renard et les Raisins », illustrated
# by Catherine Meurisse, 2022): same words; and comdewouf.fr: same words, with the 1668 spelling « galand ».
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre III, fable 11 (1668). Domaine public.",
    text="""Certain Renard gascon, d'autres disent normand,
Mourant presque de faim, vit au haut d'une treille
Des raisins mûrs apparemment,
Et couverts d'une peau vermeille.
Le galant en eût fait volontiers un repas ;
Mais comme il n'y pouvait atteindre :
« Ils sont trop verts, dit-il, et bons pour des goujats. »
Fit-il pas mieux que de se plaindre ?""",
    moral="Fit-il pas mieux que de se plaindre ?",
    checked=("4 Dec 2026, word by word against eduscol's booklet (Ministère de l'Éducation nationale, 2022; same words) "
             "and comdewouf.fr (same words, 1668 spelling « galand »)"),
)
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et La Fontaine conclut', quote='Fit-il pas mieux que de se plaindre ?', tail='')

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
