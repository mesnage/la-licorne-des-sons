# -*- coding: utf-8 -*-
"""Fable 8 — « Le Corbeau et le Renard » (missions 71-80). Written by writer W3 (4 Dec 2026, notes: /home/claude/fables/team/W3-NOTES.md).

Bible: /home/claude/fables/BIBLE.md § 8. Until EPISODES is filled, missions 71-80 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f08_corbeau_renard.py and assets/fables/corbeau-renard/. Check: python3 tools/parcours/fables check 8.

Brief copied from the bible (French, as written there):

**Personnages.** **Le corbeau** (« corbeau » en M73, « oiseau » en M75 : on les fête). **Maître Renard** (fable 6,
lisible depuis M53 ; « Maître » en M71). On raconte d'où vient le fromage (une fenêtre de la ferme) et la suite (le
corbeau jure qu'on ne l'y prendra plus). Toutes les lignes de la maquette de la propriétaire sont lisibles en M79-80
(« Le fromage tombe » non : « tombe » = M92 ; on dit « chute »). **Fin.** Fidèle. Question cadrée pour ne pas
apprendre que les compliments sont suspects. **Question ouverte.** « Le renard pensait-il vraiment que le corbeau
chantait bien ? Pourquoi a-t-il dit ça ? » **Original (parents, à vérifier).** Livre I, fable 2 : « Apprenez que
tout flatteur / Vit aux dépens de celui qui l'écoute. / Cette leçon vaut bien un fromage, sans doute. »
"""

FABLE = dict(
    id='corbeau-renard', n=8, title='Le Corbeau et le Renard', days=(71, 80), habitat='forest', unlock=80,
    settings='la forêt',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('le corbeau', 'M', 'le corbeau', 73, 'corbeau', 73),
          ('Maître Renard', 'M', 'le renard', 71, 'renard', 53)],
    book='Livre I, fable 2',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'faim': 71, 'corbeau': 73, 'beau': 73, 'oiseau': 75, 'fromage': 79, 'branche': 51, 'bec': 63},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 71: {'sound': 'ai', 'told': "Maître Renard revient dans la forêt : il a encore faim depuis l'histoire des raisins.", 'read': [('Le renard a faim.', 'new')], 'q': 'Pourquoi le renard cherche-t-il à manger ?', 'qtype': 'inference'},
 72: {'sound': '—', 'told': "À la fenêtre d'une ferme, un fromage refroidit ; une ombre noire passe…", 'read': [('Il a très faim.', 'new')], 'q': "Qu'y a-t-il à la fenêtre ?", 'qtype': 'literal'},
 73: {'sound': 'eau', 'told': "Le corbeau prend le fromage et s'envole. On lit « corbeau » !", 'read': [('Le corbeau est beau.', 'new')], 'q': 'Qui prend le fromage ?', 'qtype': 'literal'},
 74: {'sound': '—', 'told': "Il se pose tout en haut d'un arbre, le fromage dans le bec.", 'read': [('Le corbeau est sur une branche.', 'new')], 'q': 'Où se pose le corbeau ?', 'qtype': 'literal'},
 75: {'sound': 's = z', 'told': "Le renard, attiré par l'odeur, arrive sous l'arbre. On lit « oiseau ».", 'read': [("Le renard voit l'oiseau.", 'new')], 'q': 'Comment le renard trouve-t-il le corbeau ?', 'qtype': 'inference'},
 76: {'sound': '—', 'told': '« Bonjour, Monsieur du Corbeau ! Que vous êtes joli ! »', 'read': [('Quel bel oiseau !', 'new')], 'q': 'Que dit le renard au corbeau ?', 'qtype': 'literal'},
 77: {'sound': 'c doux', 'told': '« Si votre chant ressemble à vos plumes, vous êtes le roi de la forêt ! »', 'read': [('Chante, bel oiseau !', 'new')], 'q': 'Que demande le renard ?', 'qtype': 'literal'},
 78: {'sound': '—', 'told': 'Le corbeau, tout fier, ouvre un large bec pour chanter…', 'read': [('Le corbeau chante.', 'new')], 'q': 'Pourquoi le corbeau ouvre-t-il le bec ?', 'qtype': 'inference'},
 79: {'sound': 'g doux', 'told': "Le fromage chute ; le renard l'attrape et l'avale. On lit « fromage ».", 'read': [('Le fromage chute.', 'new'), ('Le renard a le fromage.', 'new')], 'q': 'Qui a le fromage maintenant ?', 'qtype': 'literal'},
 80: {'sound': '—', 'told': "« Tout flatteur vit aux dépens de celui qui l'écoute. » Le corbeau, honteux, jure qu'on ne l'y prendra plus.", 'read': [('Le corbeau a perdu son fromage.', 'new')], 'q': 'Pourquoi le corbeau est-il honteux ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Le corbeau est sur une branche.', 'episodes': [71, 72, 73, 74], 'note': "Le corbeau et le fromage, en haut de l'arbre."},
 {'caption': "Le renard voit l'oiseau.", 'episodes': [75], 'note': 'Le renard arrive.'},
 {'caption': 'Quel bel oiseau !', 'episodes': [76, 77], 'note': 'Le renard flatte, la patte sur le cœur.'},
 {'caption': 'Le corbeau chante.', 'episodes': [78], 'note': 'Le bec grand ouvert.'},
 {'caption': 'Le fromage chute.', 'episodes': [79], 'note': 'Le fromage tombe dans la gueule du renard.'},
 {'caption': 'Le corbeau a perdu son fromage.', 'episodes': [80], 'note': "Le corbeau honteux ; le renard s'en va."},
]

# ─────────────────────────── the ten episodes (told layer of missions 71-80) ───────────────────────────
# Witnesses: Paillette (camps in the forest, finds the page, watches, never speaks, never changes the ending).
# The words of the day of 71-80 are all in their episode; the earlier words whose comebacks the Paillette stories
# of 71-80 carried come back here (camper, croquer, reflet, se rafraîchir, bêler, galoper, emprunter, une voile,
# atterrir, un sommet, un port, un indice, une enquête, la pointe des pieds, escalader, élégant, s'inquiéter, sursauter,
# remercier, un clin d'œil), and the words of 71-80 come back in fables 8-10 (see W3-NOTES.md).
EPISODES = {
 71: dict(
    title="Maître Renard a faim",
    hook="Dans la forêt, une nouvelle page du Grand Livre s'ouvre : qui a si faim ?",
    frame="Ses mots se sont endormis. Tu aides Paillette à réveiller le Lumi de la page ?",
    story=("Paillette campe dans la forêt. Une page du Grand Livre l'accueille avec une histoire : voici Maître Renard ! Depuis "
           "l'histoire des raisins, il n'a rien croqué. Son ventre gargouille. Il cherche à manger sous chaque "
           "feuille : « J'ai faim, si faim ! »"),
    coda="Sur la page, le mot « Maître » s'allume, et son Lumi chante : /è/ !",
    q="Pourquoi le renard cherche-t-il à manger ?", a='il a très faim', foils=['il veut jouer', 'il est perdu'],
    qtype='inference', pics={'a': '😋', 'foils': ['⚽', '🧭']},
    read=['Le renard a faim.'],
    variants={'Le renard a faim.': ['Le canard a faim.', 'Le renard a fini.']}),
 72: dict(
    title="Un fromage à la fenêtre",
    hook="Au bord de la forêt, il y a une ferme : que voit-on à sa fenêtre ?",
    frame="Une ombre noire passe dans le ciel. Tu aides Paillette à la suivre ?",
    story=("Paillette galope jusqu'à une ferme, au bord de la forêt. Dans la cour, une chèvre bêle près du jet "
           "d'eau. À la fenêtre, un gros fromage se rafraîchit. Paillette voit son reflet dans la vitre. Soudain, "
           "une ombre noire passe, très vite ! Et le renard ? Il a très faim."),
    q="Qu'y a-t-il à la fenêtre ?", a='un gros fromage', foils=['une grosse pomme', 'un petit chat'],
    qtype='literal', pics={'a': '🧀', 'foils': ['🍎', '🐈']},
    read=['Il a très faim.'],
    variants={'Il a très faim.': ['Il a très froid.', 'Il a très soif.']}),
 73: dict(
    title="Le corbeau prend le fromage",
    hook="L'ombre noire se pose sur la fenêtre de la ferme : qui est-ce ?",
    frame="Regarde bien ses plumes. Tu aides Paillette à trouver le Lumi ?",
    story=("Comme dans un conte, l'ombre noire se pose sur la fenêtre : c'est un corbeau, beau et tout noir. Il "
           "prend le fromage dans son bec. L'emprunter ? Non, le garder ! Et il s'envole au-dessus du jet d'eau. "
           "Paillette n'en revient pas."),
    coda="Le mot « corbeau » s'allume, et son Lumi chante : /o/ !",
    q="Qui prend le fromage ?", a='le corbeau', foils=['le renard', 'la chèvre'],
    qtype='literal', pics={'a': '🐦‍⬛', 'foils': ['🦊', '🐐']},
    read=['Le corbeau est beau.'],
    variants={'Le corbeau est beau.': ['Le corbeau est gros.', 'Le chapeau est beau.']}),
 74: dict(
    title="Sur une branche",
    hook="Le corbeau vole avec le fromage : où va-t-il se poser ?",
    frame="Lève bien la tête. Tu aides Paillette à le suivre des yeux ?",
    story=("Le corbeau navigue dans le ciel, ses ailes grandes ouvertes, comme un bateau à voile qui rentre au port. "
           "Il atterrit et se pose au sommet d'un grand arbre. Le corbeau est sur une branche, le fromage dans le "
           "bec. Paillette, tout en bas, lève la tête : c'est si haut !"),
    q="Pourquoi le corbeau se pose-t-il si haut ?", a='pour garder son fromage', foils=['pour voir la mer', 'pour dormir'],
    qtype='inference', pics={'a': '🧀', 'foils': ['🌊', '😴']},
    read=['Le corbeau est sur une branche.'],
    variants={'Le corbeau est sur une branche.': ['Le corbeau est sur une planche.', 'Le chameau est sur une branche.']}),
 75: dict(
    title="Le renard voit l'oiseau",
    hook="Une bonne odeur flotte dans la forêt : qui va trouver le corbeau ?",
    frame="Chut, quelqu'un approche. Tu aides Paillette à trouver le Lumi ?",
    story=("Les abeilles bourdonnent, et une odeur de fromage chatouille le museau du renard : un indice ! Il mène "
           "l'enquête sur la pointe des pieds jusqu'au grand arbre. Il ne sait pas l'escalader. Il lève le nez et "
           "voit l'oiseau, tout en haut. Paillette se cache."),
    coda="Le mot « oiseau » s'allume, et son Lumi chante : /z/ !",
    q="Comment le renard trouve-t-il le corbeau ?", a="il suit l'odeur du fromage",
    foils=['il entend le corbeau', 'Paillette lui montre'],
    qtype='inference', pics={'a': '👃', 'foils': ['👂', '🦄']},
    read=["Le renard voit l'oiseau."],
    variants={"Le renard voit l'oiseau.": ["Le canard voit l'oiseau.", "Le renard voit l'ourson."]}),
 76: dict(
    title="Bonjour, Monsieur du Corbeau !",
    hook="Le renard ne sait pas grimper : comment va-t-il avoir le fromage ?",
    frame="Écoute bien ce qu'il va dire. Tu aides Paillette ?",
    story=("Voici le chapitre le plus malin du conte. Le renard s'assoit, élégant comme un prince, et lui dit : "
           "« Bonjour, Monsieur du Corbeau ! Que vous êtes joli ! Quel bel oiseau ! » Le corbeau gonfle ses plumes. "
           "Une mouche bourdonne. Paillette, cachée, ouvre de grands yeux."),
    q="Que dit le renard au corbeau ?", a="qu'il est très joli", foils=["qu'il chante faux", "qu'il a faim"],
    qtype='literal', pics={'a': '😍', 'foils': ['🙉', '🍽️']},
    read=['Quel bel oiseau !'],
    variants={'Quel bel oiseau !': ['Quel bel agneau !', 'Quel bel anneau !']}),
 77: dict(
    title="Chante, bel oiseau !",
    hook="Le renard a encore une idée : que va-t-il demander au corbeau ?",
    frame="Il parle tout bas, d'un air gentil. Tu aides Paillette à trouver le Lumi ?",
    story=("« Votre voix doit être aussi douce que vos plumes : vous êtes le roi de la forêt ! Chante, bel oiseau ! » "
           "demande le renard. Le corbeau gonfle ses plumes comme une voile. Il fond, tout content, comme une glace au "
           "soleil. Paillette s'inquiète : et le fromage ?"),
    coda="Le mot « douce » s'allume, et son Lumi chante : /s/ !",
    q="Que demande le renard ?", a='que le corbeau chante', foils=['une plume du corbeau', 'le chemin de la ferme'],
    qtype='literal', pics={'a': '🎶', 'foils': ['🪶', '🏡']},
    read=['Chante, bel oiseau !'],
    variants={'Chante, bel oiseau !': ['Danse, bel oiseau !', 'Chante, bel ourson !']}),
 78: dict(
    title="Le corbeau chante",
    hook="Le corbeau veut montrer sa belle voix à toute la forêt !",
    frame="Bouche tes oreilles si tu veux ! Tu aides Paillette ?",
    story=("Le corbeau, tout fier, veut montrer sa belle voix. Il ouvre un large bec : « Croa ! Croa ! » Sa voix est "
           "acide comme un citron ! Au loin, une pie applaudit pour rire. Paillette, dans sa cachette, sursaute et se bouche les oreilles. Le corbeau chante, chante… mais il a "
           "oublié une chose."),
    q="Pourquoi le corbeau ouvre-t-il le bec ?", a='pour chanter', foils=['pour manger', 'pour bâiller'],
    qtype='inference', pics={'a': '🎤', 'foils': ['🍴', '🥱']},
    read=['Le corbeau chante.'],
    variants={'Le corbeau chante.': ['Le corbeau danse.', 'Le chameau chante.']}),
 79: dict(
    title="Le fromage chute",
    hook="Le corbeau chante, le bec grand ouvert : et son fromage ?",
    frame="Ouvre bien les yeux. Tu aides Paillette à trouver le Lumi ?",
    story=("Le fromage chute du bec, comme un livre qui glisse d'une étagère ! Le renard l'attrape au vol et le "
           "croque. Miam, il fond sur sa langue ! Le renard a le fromage ! Il remercie le corbeau en riant. Paillette reste "
           "bouche bée."),
    coda="Le mot « fromage » s'allume, et son Lumi chante : /j/ !",
    q="Pourquoi le fromage chute-t-il ?", a='le corbeau a ouvert le bec', foils=['le vent souffle fort', 'la branche casse'],
    qtype='inference', pics={'a': '👄', 'foils': ['🌬️', '🪵']},
    read=['Le fromage chute.'],
    variants={'Le fromage chute.': ['Le fromage chante.', 'Le nuage chute.']}),
 80: dict(
    title="Le corbeau a perdu son fromage",
    hook="Le renard a le fromage : que va faire le corbeau ?",
    frame="C'est la fin de l'histoire. Tu aides Paillette à la lire jusqu'au bout ?",
    story=("Le renard fait un clin d'œil : « Merci pour le concert… et pour le fromage ! » Fin du chapitre : il s'en "
           "va. Le corbeau a perdu son fromage. Il frissonne, tout honteux, et crie d'une voix acide : « On ne m'y "
           "prendra plus ! » Paillette lui fait un câlin."),
    q="Pourquoi le corbeau est-il honteux ?", a="le renard l'a trompé", foils=['il a froid', 'il a trop mangé'],
    qtype='inference', pics={'a': '🦊', 'foils': ['🥶', '🤢']},
    read=['Le corbeau a perdu son fromage.'],
    variants={'Le corbeau a perdu son fromage.': ['Le corbeau a vendu son fromage.', 'Le corbeau a perdu son chapeau.']},
    home=("Ouvrez ensemble l'album « Le Corbeau et le Renard » (Ma bibliothèque). Elle lit les phrases en gros, vous "
          "lisez le reste. Puis jouez la scène : l'un fait le renard qui parle d'une voix douce, l'autre le corbeau qui "
          "chante. Que devient le fromage ?")),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 80) ───────────────────────────────
ALBUM = dict(
    intro="Le Corbeau et le Renard. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Il a très faim.', episodes=[71, 72], note="Maître Renard, le ventre vide, renifle sous les feuilles ; au loin, le fromage à la fenêtre de la ferme."),
        dict(art='p2', caption='Le corbeau est sur une branche.', episodes=[73, 74], note="Le corbeau, le fromage dans le bec, tout en haut du grand arbre."),
        dict(art='p3', caption="Le renard voit l'oiseau.", episodes=[75], note="Le renard au pied de l'arbre, le nez en l'air ; Paillette cachée."),
        dict(art='p4', caption='Quel bel oiseau !', episodes=[76, 77], note="Le renard fait le beau, la patte sur le cœur ; le corbeau gonfle ses plumes."),
        dict(art='p5', caption='Le corbeau chante.', episodes=[78], note="Le bec grand ouvert ; Paillette se bouche les oreilles."),
        dict(art='p6', caption='Le fromage chute.', episodes=[79], note="Le fromage tombe vers la gueule ouverte du renard."),
        dict(art='p7', caption='Le corbeau a perdu son fromage.', episodes=[80], note="Le corbeau honteux sur sa branche ; le renard s'en va ; Paillette le console."),
    ],
    question=("Et toi, qu'en penses-tu ? Le renard pensait-il vraiment que le corbeau chantait bien ? Pourquoi lui a-t-il "
              "dit tout ça ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself): Jean de La Fontaine, Fables,
# livre I, fable 2 (1668), public domain. Words checked line by line (4 Dec 2026) against an independent school
# transcription (soutien67.fr, « le corbeau et le renard_fontaine.pdf »): all 18 lines have the same words; the school
# copy writes the animals in small letters, « A ces mots, » and a comma after « Corbeau » (line 5). This follows the
# usual editions (capitals for the characters, as in the Barbin text).
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 2 (1668). Domaine public.",
    text="""Maître Corbeau, sur un arbre perché,
Tenait en son bec un fromage.
Maître Renard, par l'odeur alléché,
Lui tint à peu près ce langage :
« Hé ! bonjour, Monsieur du Corbeau.
Que vous êtes joli ! que vous me semblez beau !
Sans mentir, si votre ramage
Se rapporte à votre plumage,
Vous êtes le Phénix des hôtes de ces bois. »
À ces mots le Corbeau ne se sent pas de joie ;
Et pour montrer sa belle voix,
Il ouvre un large bec, laisse tomber sa proie.
Le Renard s'en saisit, et dit : « Mon bon Monsieur,
Apprenez que tout flatteur
Vit aux dépens de celui qui l'écoute :
Cette leçon vaut bien un fromage, sans doute. »
Le Corbeau, honteux et confus,
Jura, mais un peu tard, qu'on ne l'y prendrait plus.""",
    moral="Apprenez que tout flatteur vit aux dépens de celui qui l'écoute.",
    checked="4 Dec 2026, line by line against an independent school transcription (soutien67.fr): same words in all 18 lines",
)
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
