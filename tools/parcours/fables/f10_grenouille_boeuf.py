# -*- coding: utf-8 -*-
"""Fable 10 — « La Grenouille qui veut se faire aussi grosse que le Bœuf » (missions 91-100). Written by writer W3 (4 Dec 2026, notes: /home/claude/fables/team/W3-NOTES.md).

Bible: /home/claude/fables/BIBLE.md § 10. Until EPISODES is filled, missions 91-100 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
OWNER DECISION (4 Dec 2026): « bœuf » becomes readable here through a short « œu = eu » note around mission 91
(see FABLE['owner_decisions'] and WRITER-GUIDE.md § 4): the read lines may use « bœuf » once the note exists.
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f10_grenouille_boeuf.py and assets/fables/grenouille-boeuf/. Check: python3 tools/parcours/fables check 10.

Brief copied from the bible (French, as written there):

**Personnages.** **La grenouille** (« grenouille » en M89 : lisible dès le début de la fable). **Le bœuf** (« bœuf »
raconté : lisible en M91 seulement si la note « œu = eu » est ajoutée, décision § 11). *Témoins :* Paillette, les
grenouilles de l'étang, Lili et Lola (retour de la prairie, la boucle se ferme). Le parcours finit au château :
M99-100 rangent les dix pages dans le Grand Livre. **Fin.** **Adoucie :** pas d'éclatement. La grenouille gonfle,
gonfle… *pfffuit !* elle se dégonfle, file dans le ciel comme un ballon et retombe, plouf, dans l'étang. Le texte
original (« s'enfla si bien qu'elle creva ») reste sur la page des parents, jamais joué à l'enfant. **Question
ouverte.** « Pourquoi la grenouille voulait-elle être aussi grosse que le bœuf ? Et toi, tu aimes ta taille ? »
**Original (parents, à vérifier).** Livre I, fable 3 : « Le monde est plein de gens qui ne sont pas plus sages : /
Tout bourgeois veut bâtir comme les grands seigneurs, / Tout petit prince a des ambassadeurs, / Tout marquis veut
avoir des pages. »
"""

FABLE = dict(
    id='grenouille-boeuf', n=10, title='La Grenouille qui veut se faire aussi grosse que le Bœuf', days=(91, 100), habitat='meadow', unlock=100,
    settings="l'étang de la prairie, puis le château",
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('la grenouille', 'F', 'la grenouille', 89, 'grenouille', 89),
          ('le bœuf', 'M', 'le bœuf', 92, 'bœuf', 92)],
    book='Livre I, fable 3',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'gonfle': 57, 'grosse': 75, 'grenouille': 89, 'bœuf': 92},
    status='ready',
    # OWNER DECISION (4 Dec 2026): yes to a short « œu = eu » note around mission 91, so « bœuf » becomes readable in
    # this fable. The writer of fable 10 adds it to the content: a note in content_w5_w7.NOTES on the mission where
    # « bœuf » is first read (like the accent notes of E1: « o et e collés font eu : bœuf, sœur, cœur »), and the
    # skill `oe_u` taught from that day in segment.py (SKILL_DAY, from NOTE_PROPOSAL['oe_u'] = 91; PENDING_SKILLS
    # gives its sound /2/). Until then available_day('bœuf') is 999 and `fables check 10` warns that the cast's 91 is
    # not yet true; validate.py must show 0 errors and the same warnings for missions 1-90 after the change.
    # Done (writer W3, 4 Dec): the note is on mission 92, the first mission whose sentence reads « bœuf » (« Elle veut
    # être grande comme le bœuf. »: a fable line on a mission with one sentence of its own, read on every seed; a line
    # added on 91 was read on one seed in five, behind the day's own sentence and a reread): content_w5_w7.NOTES[92],
    # segment.SKILL_DAY['oe_u'] = 92, segment.PH['oe_u'] = '2'.
    owner_decisions={'oe_note': "« œu = eu » note around mission 91 (yes, 4 Dec 2026): « bœuf » readable in fable 10 (note on 92)"},
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 91: {'sound': 'ain', 'told': "Au bord de l'étang, une petite grenouille voit un bœuf brouter dans le pré : il est immense.", 'read': [('La grenouille est petite.', 'new')], 'q': 'Qui la grenouille regarde-t-elle ?', 'qtype': 'literal'},
 92: {'sound': 'am, em…', 'told': '« Moi aussi, je veux être grande comme lui ! »', 'read': [('Elle veut être grande.', 'new')], 'q': 'Que veut la grenouille ?', 'qtype': 'literal'},
 93: {'sound': '—', 'told': 'Elle prend une grande inspiration, et elle gonfle.', 'read': [('Elle gonfle.', 'new')], 'q': 'Que fait la grenouille ?', 'qtype': 'literal'},
 94: {'sound': 'ph', 'told': '« Regarde, ma sœur ! Suis-je grosse ? — Non. »', 'read': [('Elle est grosse ?', 'new')], 'q': 'Que répond la sœur ?', 'qtype': 'literal'},
 95: {'sound': 'oin', 'told': '« Et maintenant ? — Pas du tout. » Elle gonfle encore.', 'read': [('Non, pas du tout !', 'new')], 'q': 'Est-elle aussi grosse que le bœuf ?', 'qtype': 'literal'},
 96: {'sound': '-ent', 'told': "Les grenouilles de l'étang chantent pour l'arrêter ; elle gonfle, gonfle…", 'read': [('Les grenouilles chantent+.', 'new')], 'q': 'Pourquoi les grenouilles chantent-elles ?', 'qtype': 'inference'},
 97: {'sound': '—', 'told': "Pfffuit ! Elle se dégonfle, file dans le ciel comme un ballon… et plouf, dans l'étang.", 'read': [('Elle vole dans le ciel.', 'new')], 'q': 'Que se passe-t-il quand elle gonfle trop ?', 'qtype': 'literal'},
 98: {'sound': '—', 'told': "Elle retrouve sa taille ; le bœuf lui fait un clin d'œil ; Lili et Lola applaudissent.", 'read': [("Elle est petite, et c'est bien.", 'new')], 'q': 'Comment se sent la grenouille à la fin ?', 'qtype': 'inference'},
 99: {'sound': 'défi', 'told': '(jalon : le grand défi de la reine, inchangé) Les dix pages attendent dans le château.', 'read': [], 'q': None, 'qtype': None},
 100: {'sound': 'livre', 'told': '(jalon Livre 7 : album et livre se fondent) Paillette et Momo rangent les dix pages ; toutes les fables brillent dans le Grand Livre.', 'read': [('Le Grand Livre est sur la table.', 'kept')], 'q': None, 'qtype': None},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'La grenouille est petite.', 'episodes': [91], 'note': "L'étang, le bœuf immense dans le pré."},
 {'caption': 'Elle veut être grande.', 'episodes': [92], 'note': 'La grenouille se dresse sur la pointe des pattes.'},
 {'caption': 'Elle gonfle.', 'episodes': [93, 94], 'note': 'Elle gonfle ; sa sœur secoue la tête.'},
 {'caption': 'Non, pas du tout !', 'episodes': [95, 96], 'note': 'Ronde comme une balle ; les grenouilles chantent.'},
 {'caption': 'Elle vole dans le ciel.', 'episodes': [97], 'note': 'Pfffuit ! le ballon dans le ciel.'},
 {'caption': "Elle est petite, et c'est bien.", 'episodes': [98], 'note': "Retour dans l'étang ; Lili et Lola applaudissent."},
]

# ─────────────────────────── the ten episodes (told layer of missions 91-100) ───────────────────────────
# The last page lands on the meadow's pond (world 7's live scene stays the castle: the frog's pond is told). Witnesses:
# Paillette, the frogs of the pond (the frog's little sister answers her), Lili the hare and Lola the tortoise come
# back from fable 1 (the loop closes), the castle's cook and gardener (words of the day of 90-91). The ending is
# SOFTENED (owner): no bursting; the frog deflates with a « pfffuit », flies like a balloon and falls back, plouf, into
# the pond, small again and happy. M99 (the queen's challenge) and M100 (Livre 7: the album and the book merge) put
# the ten pages back into the Grand Livre. « bœuf » is read from M92 (« Elle veut être grande comme le bœuf. ») thanks to
# the « œu = eu » note (owner, 4 Dec): content_w5_w7.NOTES[92] + segment.SKILL_DAY['oe_u'] = 92.
EPISODES = {
 91: dict(
    title="Au bord de l'étang",
    hook="La dernière page s'envole jusqu'à l'étang de la prairie : qui vit là ?",
    frame="L'eau de l'étang brille au soleil. Tu aides Paillette à réveiller le Lumi de la page ?",
    story=("La dernière page tombe au bord de l'étang. Une petite grenouille en saute : la grenouille "
           'est petite comme un grain de raisin ! Elle regarde un bœuf qui broute dans le pré : il est'
           " immense ! Paillette, à côté de lui, a l'air toute petite, elle aussi."),
    coda="Le mot « grain » s'allume, et son Lumi chante : /in/ !",
    q='Qui la grenouille regarde-t-elle ?',
    a='un bœuf',
    foils=['un lapin', 'un corbeau'],
    qtype='literal',
    pics={'a': '🐂', 'foils': ['🐇', '🐦']},
    vocab=('brouter', "manger l'herbe du pré, comme la vache, la chèvre ou le bœuf", '🐄'),
    read=['La grenouille est petite comme un grain.'],
    variants={'La grenouille est petite comme un grain.': ['La grenouille est petite comme un train.', 'La citrouille est petite comme un grain.']}),
 92: dict(
    title='Le rêve de la grenouille',
    hook='La grenouille regarde le bœuf : de quoi rêve-t-elle ?',
    frame='Elle se met sur la pointe des pattes. Tu aides Paillette à trouver le Lumi ?',
    story=('« Moi aussi, je veux être grande comme lui ! » La grenouille escalade une pierre et '
           "renverse un seau d'eau sur Paillette : plouf ! Elle tremble : elle veut être grande comme "
           "le bœuf, si grande qu'elle toucherait le ciel."),
    coda="Le mot « tremble » s'allume, et son Lumi chante : /an/ !",
    q='Que veut la grenouille ?',
    a='être grande comme le bœuf',
    foils=["un seau plein d'eau", 'dormir sur une pierre'],
    qtype='literal',
    pics={'a': '🐂', 'foils': ['🪣', '🪨']},
    read=['Elle tremble : elle veut être grande comme le bœuf.'],
    variants={'Elle tremble : elle veut être grande comme le bœuf.': ['Elle tremble : elle veut être grande comme le bouc.', 'Elle tremble : elle veut être grosse comme le bœuf.']}),
 93: dict(
    title='Elle gonfle',
    hook="La grenouille a une drôle d'idée : laquelle ?",
    frame='Respire bien fort avec elle. Tu aides Paillette ?',
    story='La grenouille prend une grande inspiration. Elle se gonfle : ses joues, son ventre, son dos ! Le bœuf broute et la regarde sans comprendre. Elle gonfle, gonfle… Paillette retient son souffle.',
    q='Pourquoi la grenouille gonfle-t-elle ?',
    a='pour ressembler au bœuf',
    foils=['elle a mal au ventre', 'pour faire peur'],
    qtype='inference',
    pics={'a': '🐂', 'foils': ['🤢', '👻']}, pic_style='emoji',
    vocab=('se gonfler', "devenir tout gros en se remplissant d'air, comme un ballon", '🎈'),
    read=['Elle gonfle.'],
    variants={'Elle gonfle.': ['Elle gronde.', 'Elle souffle.']}),
 94: dict(
    title='Regarde, ma sœur !',
    hook='La grenouille a gonflé : est-elle aussi grosse que le bœuf ?',
    frame='Sa petite sœur la regarde. Tu aides Paillette à trouver le Lumi ?',
    story=('« Regarde, ma sœur ! Suis-je grosse comme le bœuf ? » Sa petite sœur reste immobile, puis '
           'répond : « Non. » Paillette prend une photo, clic ! « Regarde la photo, ma sœur ! » Le '
           'bœuf, lui, broute tranquillement.'),
    coda="Le mot « photo » s'allume, et son Lumi chante : /f/ !",
    q='Que répond la sœur ?',
    a='elle dit non',
    foils=['elle dit oui', 'elle chante'],
    qtype='literal',
    pics={'a': '🙅', 'foils': ['🙆', '🎶']}, pic_style='emoji',
    read=['Regarde la photo, ma sœur !'],
    variants={'Regarde la photo, ma sœur !': ['Regarde la moto, ma sœur !', 'Regarde la photo, ma fleur !']}),
 95: dict(
    title='Pas du tout !',
    hook='La grenouille gonfle encore : cette fois, est-elle assez grosse ?',
    frame='Elle est toute ronde. Tu aides Paillette à trouver le Lumi ?',
    story=('« Et maintenant ? » Sa sœur remue la tête : « Non, pas du tout ! » Elle est moins grosse '
           "que le bœuf. Au loin, le bœuf broute, immobile. Paillette s'inquiète. Alors la grenouille "
           'gonfle encore, encore… ça ne peut pas durer !'),
    coda="Le mot « loin » s'allume, et son Lumi chante : {loin} !",
    q='Pourquoi la grenouille gonfle-t-elle encore ?',
    a='elle se trouve trop petite',
    foils=['elle a froid', 'elle veut chanter'],
    qtype='inference',
    pics={'a': '🤏', 'foils': ['🥶', '🎤']},
    read=['Non, pas du tout !', 'Elle est moins grosse que le bœuf.'],
    variants={'Non, pas du tout !': ['Non, pas du jus !', 'Non, pas du loup !'], 'Elle est moins grosse que le bœuf.': ['Elle est moins grosse que le bouc.', 'Elle est moins grande que le bœuf.']}),
 96: dict(
    title='Les grenouilles chantent',
    hook="La grenouille est ronde comme un ballon : qui va l'arrêter ?",
    frame="Toutes les grenouilles sortent de l'eau. Tu aides Paillette à trouver le Lumi ?",
    story=("Les grenouilles de l'étang chantent pour l'arrêter : « Arrête ! » Mais elle gonfle, "
           "gonfle, ronde comme un ballon. Les libellules tourbillonnent autour d'elle, et le bœuf "
           'arrête de brouter. Paillette se cache les yeux. Elle gonfle encore…'),
    coda="Le mot « chantent » s'allume, et son Lumi chante : {chantent} !",
    q='Pourquoi les grenouilles chantent-elles ?',
    a="pour qu'elle s'arrête",
    foils=['pour faire la fête', 'pour appeler la pluie'],
    qtype='inference',
    pics={'a': '✋', 'foils': ['🎉', '🌧️']},
    read=['Les grenouilles chantent+.'],
    variants={'Les grenouilles chantent+.': ['Les grenouilles dansent.', 'Les grenouilles mangent.']}),
 97: dict(
    title='Elle vole dans le ciel',
    hook='La grenouille a beaucoup trop gonflé : que va-t-il lui arriver ?',
    frame='Accroche-toi bien ! Tu aides Paillette ?',
    story=("Pfffuit ! L'air sort d'un coup. La grenouille se dégonfle, file comme un ballon et "
           'tourbillonne : la grenouille vole dans le ciel ! Paillette crie. Puis plouf, elle retombe '
           "dans l'étang, légère comme une feuille. Sa sœur l'aide à se relever : ouf, elle va bien !"),
    q='Pourquoi la grenouille vole-t-elle dans le ciel ?',
    a="l'air sort d'un coup",
    foils=["un oiseau l'emporte", 'elle a des ailes'],
    qtype='inference',
    pics={'a': '🎈', 'foils': ['🦅', '🪶']},
    vocab=('se dégonfler', 'perdre son air et redevenir petit, comme un ballon qui se vide', '💨'),
    read=['La grenouille vole dans le ciel.'],
    variants={'La grenouille vole dans le ciel.': ['La grenouille vole dans le miel.', 'La citrouille vole dans le ciel.']}),
 98: dict(
    title="Petite, et c'est bien",
    hook="La grenouille est retombée dans l'étang : comment se sent-elle ?",
    frame='Toute la prairie la regarde. Tu aides Paillette ?',
    story=("La grenouille sort de l'eau, toute dégonflée. Elle a retrouvé sa taille et remue ses "
           "pattes, toute légère. Elle n'est pas honteuse : la grenouille est petite, et c'est bien ! "
           "Le bœuf lui fait un clin d'œil. Lili et Lola applaudissent. Paillette rapporte la page."),
    q='Comment se sent la grenouille à la fin ?',
    a='heureuse et légère',
    foils=['triste et fâchée', 'très fatiguée'],
    qtype='inference',
    pics={'a': '😊', 'foils': ['😠', '😴']},
    read=["La grenouille est petite, et c'est bien."],
    variants={"La grenouille est petite, et c'est bien.": ["La grenouille est petite, et c'est rien.", "La grenouille est partie, et c'est bien."]}),
 99: dict(
    title='Le défi de la reine',
    hook='Au château, la reine attend Paillette avec les pages du Grand Livre !',
    frame='Pour ranger les pages, il faut lire des mots tout neufs. Tu aides Paillette ?',
    story=('Paillette arrive au château avec les pages rapportées. La reine, qui garde le Grand Livre,'
           ' lance un défi : pour les ranger, il faut lire des mots tout neufs. Paillette reste '
           "immobile, un peu honteuse : elle a lu tant d'histoires qu'elle mélange tous ses mots de "
           'licorne ! Elle se tourne vers toi.'),
    q='Pourquoi Paillette a-t-elle besoin de toi ?',
    a='elle mélange les mots',
    foils=['elle a perdu la clé', 'elle a sommeil'],
    qtype='inference',
    pics={'a': '🔀', 'foils': ['🔑', '😴']}),
 100: dict(
    title='Toutes les fables dans le Grand Livre',
    hook="Aujourd'hui, Paillette et Momo rangent les dix pages dans le Grand Livre !",
    frame='Toutes les histoires attendent. Tu lis le livre avec eux ?',
    story='La reine ouvre le Grand Livre. Momo y place les pages rapportées. Une lumière jaillit ! Chaque page brille : Lili et Lola, Nina et Fifi, Loulou et Filou, le lion et Ratou, Maître Renard et le corbeau, le chêne déraciné, la cigogne, la grenouille dégonflée…',
    ending="C'est toi qui as relevé le défi avec Paillette !",
    q='Qui a relevé le défi ?',
    a='toi',
    foils=['le roi', 'le renard'],
    qtype='literal',
    pics={'a': '🧒', 'foils': ['🤴', '🦊']},
    home=("Fête de fin : ouvrez l'album « La Grenouille et le Bœuf » (Ma bibliothèque), puis le livre "
          '7. Elle lit les phrases en gros à toute la famille. Ensuite, chacun raconte sa fable '
          'préférée du Grand Livre.')),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 100) ───────────────────────────────
ALBUM = dict(
    intro=("La Grenouille qui veut se faire aussi grosse que le Bœuf. Une histoire d'après Jean de La Fontaine, le vieux "
           "conteur des animaux."),
    pages=[
        dict(art='p1', caption='La grenouille est petite comme un grain.', episodes=[91], note="L'étang ; la petite grenouille ; le bœuf immense dans le pré."),
        dict(art='p2', caption='Elle tremble : elle veut être grande comme le bœuf.', episodes=[92], note='La grenouille sur une pierre, sur la pointe des pattes, face au bœuf.', hint=92),
        dict(art='p3', caption='Elle gonfle.', more=['Regarde la photo, ma sœur !'], episodes=[93, 94], note='Elle gonfle ; sa petite sœur secoue la tête ; Paillette prend une photo.', short=('La grenouille prend une grande inspiration et se gonfle. « Regarde, ma sœur ! Suis-je '
               'grosse comme le bœuf ? » Sa petite sœur répond : « Non. »')),
        dict(art='p4', caption='Non, pas du tout !', more=['Elle est moins grosse que le bœuf.'], episodes=[95, 96], note="Ronde comme un ballon ; les grenouilles chantent ; le bœuf s'ennuie.", short=('« Et maintenant ? » « Non, pas du tout ! » Alors la grenouille gonfle encore. Les '
               "grenouilles de l'étang chantent : « Arrête ! » Mais elle gonfle, ronde comme un "
               'ballon.')),
        dict(art='p5', caption='La grenouille vole dans le ciel.', episodes=[97], note="Pfffuit ! la grenouille file dans le ciel comme un ballon."),
        dict(art='p6', caption="La grenouille est petite, et c'est bien.", episodes=[98], note="De retour dans l'étang ; le bœuf fait un clin d'œil ; Lili et Lola applaudissent.", short=("La grenouille sort de l'eau, toute dégonflée. Elle a retrouvé sa taille, toute légère."
               " Elle est petite, et c'est bien !")),
        dict(art='p7', caption='Le Grand Livre est sur la table.', epilogue=True, episodes=[99, 100], note='Au château, le Grand Livre ouvert brille ; Paillette et Momo y rangent les pages.', short=('Au château, Paillette et Momo rangent les pages dans le Grand Livre. Une lumière '
               "jaillit, et chaque page brille : c'est toi qui as relevé le défi !")),
    ],
    # Fables F1 (lead's decision for the owner, editor r1 P6): the fable is about envy, not about one's body
    question=("Et toi, qu'en penses-tu ? Pourquoi la grenouille voulait-elle être aussi grosse que le bœuf ? As-tu "
              "déjà voulu être comme quelqu'un d'autre ?"),
    bedtime_end="C'est la fin de l'histoire, et la fin du Grand Livre. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself): Jean de La Fontaine, Fables,
# livre I, fable 3 (1668), public domain. Its real title is « La Grenouille qui se veut faire aussi grosse que le
# Bœuf ». Words checked line by line (4 Dec 2026) against two independent transcriptions: LiederNet (text 5700, the
# setting by Charles Lecocq: all 14 lines have the same words) and a school sheet (collège de Pontchâteau, e-lyco):
# same words except « qu'elle en creva » (line 10), which LiederNet and the editions write « qu'elle creva ». The
# original ending (« creva ») stays here, on the parents' page, and is never played to the child (softened ending).
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 3 (1668). Domaine public.",
    text="""Une Grenouille vit un Bœuf
Qui lui sembla de belle taille.
Elle, qui n'était pas grosse en tout comme un œuf,
Envieuse, s'étend, et s'enfle, et se travaille,
Pour égaler l'animal en grosseur,
Disant : « Regardez bien, ma sœur ;
Est-ce assez ? dites-moi ; n'y suis-je point encore ?
— Nenni. — M'y voici donc ? — Point du tout. — M'y voilà ?
— Vous n'en approchez point. » La chétive pécore
S'enfla si bien qu'elle creva.
Le monde est plein de gens qui ne sont pas plus sages :
Tout bourgeois veut bâtir comme les grands seigneurs,
Tout petit prince a des ambassadeurs,
Tout marquis veut avoir des pages.""",
    moral=("Le monde est plein de gens qui ne sont pas plus sages : Tout bourgeois veut bâtir comme les grands seigneurs, "
           "Tout petit prince a des ambassadeurs, Tout marquis veut avoir des pages."),
    checked="4 Dec 2026, line by line against LiederNet (text 5700) and a school transcription (collège de Pontchâteau): same words in all 14 lines (the school sheet adds « en » in line 10)",
)
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
# Round 2 (editor r2 P1-1): the whole moral (four verses), introduced on the frog, said INSIDE the M100 narration
# (at='narr') before the separate closing line « C'est toi qui as relevé le défi avec Paillette ! » (EPISODES[100]['ending']).
MORAL_TOLD = dict(intro='Et pour la grenouille qui voulait être aussi grosse que le bœuf, La Fontaine conclut', quote='Le monde est plein de gens qui ne sont pas plus sages : Tout bourgeois veut bâtir comme les grands seigneurs, Tout petit prince a des ambassadeurs, Tout marquis veut avoir des pages.', tail='', kind='moral', at='narr', meaning="Beaucoup de gens veulent ressembler à plus grand qu'eux.")

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
