# -*- coding: utf-8 -*-
"""Fable 1 — « Le Lièvre et la Tortue » (missions 1-10): the pilot, recorded and live. THE WORKED EXAMPLE for writers.

Owner's plan: /home/claude/fables/PILOT-PLAN.md; bible of the ten fables: /home/claude/fables/BIBLE.md; how to write a
fable module: /home/claude/fables/team/WRITER-GUIDE.md. The package tools/parcours/fables/__init__.py loads every
fable module (f01 … f10) and applies the generic rules; this file holds only this fable's data.

The fable replaces ONLY the told layer of missions 1-10 (title, hook, second opening line, narration, story question
and its options, three bridge lines) and adds an album. Everything the child reads (words, syllables, invented words,
sentences, dictations), the models, the listening games, the words of the day and their riddles stay as they are:
the roles of the fable go to the names she already reads in 1-10 (Lili the hare, Lola the tortoise; Momo, Ali, Lara
and Rémi watch the race), so the reading layer reviewed 10/10 does not change.

    python3 tools/parcours/fables check 1                       # the generic fable rules, fast
    PARCOURS_STORIES=fables python3 tools/parcours/validate.py   # every rule of validate.py on the fable layer

stories_v2.py calls fables.overlay() when PARCOURS_STORIES=fables; build_runtime.py writes `fables` into the content
(the game swaps the layer behind the parents' switch « Histoires : Fables / Paillette », js/parcours/fables.js).

Each narration is `story` + `coda`: the story is the album's told text and the bedtime story (one clip per episode),
the coda is the Lumi of a new sound lighting a word of the page (missions with a new letter only). Paillette is a
witness and never changes the ending. The ending is La Fontaine's (the tortoise wins and mocks the hare's speed:
« De quoi vous sert votre vitesse ? … si vous portiez une maison ? »); the child gets an open question, never a moral
attributed to La Fontaine; the original verse is an optional listening bonus on the parents' side.
"""

FABLE = dict(
    id='lievre-tortue', n=1, title='Le Lièvre et la Tortue', days=(1, 10), habitat='meadow', unlock=10,
    settings='la prairie',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable)
    cast=[('Lili', 'F', "le lièvre, la plus rapide de la prairie, fière et rieuse", 3, 'lièvre', 61),
          ('Lola', 'F', "la tortue, lente, timide, têtue ; elle porte sa maison sur le dos", 7, 'tortue', 33)],
    book='Livre VI, fable 10',
    keywords={'tortue': 33, 'lièvre': 61, 'course': 45, 'arbre': 51, 'sieste': 63, 'arrivée': 63, 'gagné': 86},
    status='ready',
    witnesses="Paillette (témoin, ne change jamais la fin), Momo le caneton (lance le départ, invente un cri de clown), "
              "Ali l'escargot (le juge, si lent qu'il part la veille), Lara la libellule (survole la course), Rémi le lama",
    spine=("Un matin, le Grand Vent a éternué sur le Grand Livre des licornes : ses pages se sont envolées, et leurs mots "
           "se sont endormis. Ces mots endormis, ce sont les Lumis. Dans la prairie, Paillette trouve la première page : "
           "une histoire d'animaux d'un vieux conteur, Jean de La Fontaine. Lili le lièvre se moque de Lola la tortue, "
           "si lente ; Lola parie qu'elle arrivera la première au grand arbre. Chaque Lumi réveillé rallume un mot de la "
           "page, et la course reprend vie sous les yeux de Paillette et de ses amis. À la mission 10, Lola gagne, la "
           "page est complète, et l'album rejoint « Ma bibliothèque »."),
)

# ─────────────────────────── the ten episodes (told layer of missions 1-10) ───────────────────────────
# Read-layer anchors kept as they are: M3-M4 read Lili, M5 Ali and Momo's clown word « lilala », M6 Lara and Lili,
# M7 Lola and « or », M8 « Lili a ri ! », M9 Momo, ami, lama and « Momo a mal. », M10 Lola, Lara and « Lola a ri ! ».
EPISODES = {
 1: dict(
    title='La page de la prairie',
    hook='Une page du Grand Livre est tombée dans la prairie : que raconte-t-elle ?',
    frame='Le Grand Vent a soufflé sur le Grand Livre, et ses pages se sont envolées. Tu aides Paillette ?',
    story=('Dans la prairie, Paillette trouve une page du Grand Livre. Une histoire en sort ! Voici '
           'Lili le lièvre, rapide comme le vent ! Et voici Lola, une petite tortue qui avance tout '
           'doucement, avec sa maison sur le dos.'),
    coda='Sur la page, le mot « rapide » brille, et son Lumi chante : /a/ !',
    q='Qui avance tout doucement ?',
    a='Lola la tortue',
    foils=['Lili le lièvre', 'Paillette'],
    qtype='literal',
    pics={'a': '🐢', 'foils': ['🐇', '🦄']}),
 2: dict(
    title="Lili se moque",
    hook="Pourquoi Lili rit-elle si fort en regardant Lola ?",
    frame="Ce grand rire cache peut-être un Lumi. Tu aides Paillette à le trouver ?",
    story=("Lola avance : un pas… puis un autre. « Tu es lente comme un escargot ! » se moque Lili. Elle rit si fort "
           "qu'elle se roule dans l'herbe : hi hi hi ! Momo le caneton fronce le bec. Lola, elle, rentre la "
           "tête et réfléchit."),
    coda="Sur la page, le mot « rit » s'allume, et son Lumi chante : /i/ !",
    q="Pourquoi Lili rit-elle de Lola ?", a='elle la trouve trop lente', foils=['Lola fait le clown', 'Lola la chatouille'],
    qtype='inference', pics={'a': '🐌', 'foils': ['🤡', '🪶']}, pic_style='emoji'),
 3: dict(
    title="Le pari de Lola",
    hook="Lola sort la tête de sa maison : que va-t-elle dire à Lili ?",
    frame="Écoute bien sa réponse. Tu aides Paillette à trouver le Lumi de la page ?",
    story=("Lola sort la tête de sa maison : « Je parie que j'arrive avant toi au grand arbre ! » Lili fait trois sauts "
           "d'acrobate et rit : « Toi ? Plus vite que moi ? Tu as de la fièvre, ma pauvre Lola ! » Lola ne bouge pas : "
           "« Je parie quand même. »"),
    coda="Le mot « Lola » s'allume, et le troisième Lumi chante : /l/ !",
    q="Où Lola veut-elle arriver avant Lili ?", a='au grand arbre', foils=["à l'étang", 'dans sa maison'],
    qtype='literal', pics={'a': '🌳', 'foils': ['🏞️', '🏠']},
    bridge="Le Lumi chante un son. Il s'écrit avec une lettre."),
 4: dict(
    title="Le prix du gagnant",
    hook="Toute la prairie a entendu le pari : que va-t-il se passer ?",
    frame="Chaque bonne réponse aide Paillette à préparer la course !",
    story=("Lili accepte le pari, et toute la prairie applaudit. Momo le caneton accroche une couronne de trèfle au "
           "grand arbre : c'est le prix du gagnant. Ali l'escargot sera le juge. Il part tout de suite vers l'arbre… "
           "pour arriver à temps demain !"),
    q="Pourquoi Ali part-il tout de suite ?", a='il est très lent', foils=['il a froid', 'il veut dormir'],
    qtype='inference', pics={'a': '🐌', 'foils': ['🥶', '😴']}, pic_style='emoji'),
 5: dict(
    title="Le cri de Momo",
    hook="Le jour de la course, Lola est si timide qu'elle reste cachée dans sa maison !",
    frame="Momo a une drôle d'idée. Tu aides Paillette ?",
    story=("Tout le monde regarde Lola, et Lola est timide : elle rentre la tête. Alors Momo fait le clown. Il saute "
           "sur une patte et invente un cri pour l'encourager : « Lilala ! Lilala ! » Lola rit et sort la tête. "
           "Paillette rit aussi. Au loin, Ali avance encore vers l'arbre."),
    q='Pourquoi Momo fait-il le clown ?', a='pour donner du courage à Lola', foils=['pour se laver', 'pour faire peur'],
    qtype='inference', pics={'a': '💪', 'foils': ['🧼', '👻']}),
 6: dict(
    title="Partez !",
    hook="Ce matin, Lara la libellule vole au-dessus du départ : la course commence !",
    frame="Tu aides Paillette à trouver le Lumi de la course ?",
    story=("« Prêts ? Partez ! » crie Momo. Lili bondit comme une flèche, saute par-dessus le ruisseau et éclabousse "
           "Lara la libellule, toute mouillée. Lola, elle, pose une patte, puis l'autre. Paillette trotte derrière elles "
           "pour tout voir."),
    coda="Sur la page, le mot « partez » s'allume, et le quatrième Lumi chante : /r/ !",
    q='Pourquoi Lara est-elle toute mouillée ?', a="Lili l'a éclaboussée", foils=['il pleut', "elle est tombée à l'eau"],
    qtype='literal', pics={'a': '💦', 'foils': ['🌧️', '🌊']},
    bridge="Le Lumi chante un son. Il s'écrit avec une lettre."),
 7: dict(
    title='Un petit point au loin',
    hook='Lola est si lente : peut-elle vraiment gagner ?',
    frame='Pour le savoir, il faut suivre Lola pas à pas. Tu aides Paillette ?',
    bridge="Le Lumi chante un son. Il s'écrit avec une lettre toute ronde.",
    story=("Lola avance, sa maison sur le dos, un pas, puis un autre, sans jamais s'arrêter. Loin "
           "devant, Lili se retourne : Lola n'est plus qu'un petit point ! Près du grand arbre, Ali le"
           " juge trace dans l'herbe un anneau tout brillant : c'est l'arrivée."),
    coda="Le mot « dos » s'allume, et le cinquième Lumi chante : /o/ !",
    q='Que fait Lola pendant que Lili est loin devant ?',
    a="elle avance sans s'arrêter",
    foils=["elle dort dans l'herbe", 'elle rentre chez elle'],
    qtype='inference',
    pics={'a': '👣', 'foils': ['😴', '🏡']}, pic_style='emoji'),
 8: dict(
    title='Si loin devant',
    hook='Lili est si loin devant : pourquoi se presser ?',
    frame="Chaque bonne réponse fait avancer Lola d'un petit pas. Tu l'aides ?",
    story=("Lili est si loin devant qu'elle s'arrête : « J'ai bien le temps ! » Elle file jusqu'à "
           "l'arbre comme une étoile filante, fait des sauts d'acrobate devant Ali le juge, puis "
           'revient. Lili rit, mange du trèfle et écoute le vent. Derrière, Lola avance toujours.'),
    q="Pourquoi Lili s'arrête-t-elle ?",
    a='elle croit avoir le temps',
    foils=['elle a mal à la patte', 'elle a soif'],
    qtype='inference',
    pics={'a': '⏳', 'foils': ['🩹', '💧']}),
 9: dict(
    title='Tout doucement',
    hook="Sous un arbre, quelqu'un ronfle très fort : qui est-ce ?",
    frame='Chut ! Tu aides Paillette à trouver le Lumi sans faire de bruit ?',
    story=('Sous un arbre, Lili fait la sieste et ronfle. Momo court voir Lola, se cogne contre une '
           'pierre et a mal à la tête. Rémi le lama, son ami, lui fait un câlin. Et Lola passe devant '
           'Lili, tout doucement…'),
    coda="Lili rêve de carottes : miam ! Le mot « miam » s'allume, et le sixième Lumi chante : /m/ !",
    q='Pourquoi Lola passe-t-elle devant Lili ?',
    a='Lili fait la sieste',
    foils=["Lili l'attend", 'Lili a mal'],
    qtype='inference',
    pics={'a': '💤', 'foils': ['⏰', '🤕']}),
 10: dict(
    title="Qui arrive la première ?",
    hook="Lili se réveille enfin : peut-elle encore rattraper Lola ?",
    frame="Pour fêter l'arrivée, Paillette crie des mots de licorne. Tu les lis avec elle ?",
    story=("Lili se réveille : Lola est tout près de l'arbre ! Lili bondit comme une flèche… trop tard. Lola arrive la "
           "première dans l'anneau. « Lola a gagné ! » crie Ali. Lola rit : « À quoi t'a servi ta vitesse ? Moi, j'ai "
           "gagné avec ma maison sur le dos ! » Et Paillette hennit de joie."),
    q='Pourquoi Lola a-t-elle gagné ?', a="elle ne s'est jamais arrêtée", foils=['elle court plus vite', "Lili l'a portée"],
    qtype='inference', pics={'a': '🐢', 'foils': ['💨', '🐇']},
    home=("Ouvrez ensemble l'album « Le Lièvre et la Tortue » (Ma bibliothèque). Elle lit les mots en gros, vous lisez le "
          "reste. Puis fermez l'album : elle vous raconte l'histoire avec ses mots. Qui ? Quel pari ? Que fait Lili ? "
          "Qui gagne, et pourquoi ?")),
}

# Later missions that name Lili or Lola: in the fable layer the meadow keeps the same animals (Lili is a hare, Lola a
# tortoise). M13 says « Lili la coccinelle »: that phrase changes, nothing else (M12 reads « Lola », M14 « Lola danse »
# and the book's pages name no animal). M33 (« Lola la vache ») and M98 (« Lili la coccinelle » as a foil) belong to
# fables 4 and 10 of Phase 2 (BIBLE.md); until then they stay as they are.
LATER = {
 13: dict(narr=("Les Lumis ont besoin d'une phrase pour chanter ensemble. Lili le lièvre la lit tout haut, mot après mot : "
                "« Rémi rame sur l'étang. » Momo, lui, mime la phrase : il fait le lama qui rame, avec de grandes oreilles ! "
                "Tout le monde rit, et les Lumis, un peu moins timides, répètent la phrase.")),
}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 10) ───────────────────────────────
# Each page: an illustration (assets/fables/lievre-tortue/), a line the child reads (big, already read in missions 1-10,
# recorded in the reading voice), the told text (the episodes' stories, said by their own clips: the album needs no new
# narration) and a short note for the illustrator. The captions are checked by validate.py (decodable on the unlock
# day, read before in the block).
ALBUM = dict(
    intro="Le Lièvre et la Tortue. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Lili', episodes=[1], note="La page du Grand Livre brille dans l'herbe ; Lili file, Lola avance."),
        dict(art='p2', caption='Lola', episodes=[2, 3], note="Lili se roule de rire ; Lola, la tête sortie, fait son pari."),
        dict(art='p3', caption='Ali', episodes=[4], note="La couronne de trèfle au grand arbre ; Ali l'escargot part déjà."),
        dict(art='p4', caption='lilala', pseudo=True, episodes=[5], note="Momo fait le clown sur une patte ; Lola sort la tête."),
        dict(art='p5', caption='Lara', episodes=[6], note="Départ : Lili saute le ruisseau, Lara est éclaboussée."),
        dict(art='p6', caption='Lili a ri !', episodes=[7, 8], note="Lili loin devant mange du trèfle ; Lola, petit point, avance."),
        dict(art='p7', caption='Momo a mal.', episodes=[9], note="Lili dort sous l'arbre ; Momo et sa bosse, Rémi le console ; Lola passe."),
        dict(art='p8', caption='Lola a ri !', episodes=[10], note="Lola dans l'anneau, la couronne de trèfle ; Lili arrive trop tard."),
    ],
    # the last page: one open question for the family, never a moral attributed to La Fontaine
    question=("Et toi, qu'en penses-tu ? Lola était bien plus lente que Lili. Pourquoi a-t-elle gagné ? Et si tu étais "
              "Lili, que ferais-tu la prochaine fois ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself): Jean de La Fontaine, Fables,
# livre VI, fable 10 (1668), public domain. Words checked line by line (3 Dec 2026) against an independent school
# transcription (soutien67.fr, « le lièvre et la tortue_fontaine.pdf »): all 35 lines have the same words. Punctuation
# differs between editions (« ; » or « , » after « courir », dashes or guillemets for the dialogue); this follows the
# usual school editions. Listen once before recording: « avais-je pas raison » is La Fontaine's (no « ne »).
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre VI, fable 10 (1668). Domaine public.",
    text="""Rien ne sert de courir ; il faut partir à point.
Le Lièvre et la Tortue en sont un témoignage.
« Gageons, dit celle-ci, que vous n'atteindrez point
Sitôt que moi ce but. — Sitôt ? Êtes-vous sage ?
Repartit l'animal léger.
Ma commère, il vous faut purger
Avec quatre grains d'ellébore.
— Sage ou non, je parie encore. »
Ainsi fut fait : et de tous deux
On mit près du but les enjeux :
Savoir quoi, ce n'est pas l'affaire,
Ni de quel juge l'on convint.
Notre Lièvre n'avait que quatre pas à faire ;
J'entends de ceux qu'il fait lorsque, prêt d'être atteint,
Il s'éloigne des chiens, les renvoie aux calendes,
Et leur fait arpenter les landes.
Ayant, dis-je, du temps de reste pour brouter,
Pour dormir, et pour écouter
D'où vient le vent, il laisse la Tortue
Aller son train de sénateur.
Elle part, elle s'évertue ;
Elle se hâte avec lenteur.
Lui cependant méprise une telle victoire,
Tient la gageure à peu de gloire,
Croit qu'il y va de son honneur
De partir tard. Il broute, il se repose ;
Il s'amuse à toute autre chose
Qu'à la gageure. À la fin quand il vit
Que l'autre touchait presque au bout de la carrière,
Il partit comme un trait ; mais les élans qu'il fit
Furent vains : la Tortue arriva la première.
« Eh bien ! lui cria-t-elle, avais-je pas raison ?
De quoi vous sert votre vitesse ?
Moi l'emporter ! et que serait-ce
Si vous portiez une maison ? »""",
    moral="Rien ne sert de courir ; il faut partir à point.",
    checked="3 Dec 2026, line by line against an independent school transcription (soutien67.fr): same words in all 35 lines",
)


# M9's hook was the mill that stopped (resolved in the last sentence); the fable's M9 hook is answered at once
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et La Fontaine nous dit', quote='Rien ne sert de courir ; il faut partir à point.', tail='', kind='moral')

HOOK_RESOLVED_SKIP = {9}
# the meadow's story spine (world 1) in the fable layer
WORLD_SPINE = (1, FABLE['spine'])
