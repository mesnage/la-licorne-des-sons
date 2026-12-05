# -*- coding: utf-8 -*-
"""Fable 2 — « La Cigale et la Fourmi » (missions 11-20). Written by W1 (4 Dec 2026): ten episodes, album, original.

Bible: /home/claude/fables/BIBLE.md § 2. Until EPISODES is filled, missions 11-20 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f02_cigale_fourmi.py and assets/fables/cigale-fourmi/. Check: python3 tools/parcours/fables check 2.

Brief copied from the bible (French, as written there):

**Personnages.** **Nina la cigale** (lisible en M18 ; « Nina » est lue en M20, le jour de la chute) : chanteuse,
légère, toujours en fête. **Fifi la fourmi** (lisible en M16) : petite, rieuse, travailleuse ; elle existe déjà et
porte déjà la couche lue (« Fifi a filé ! » M16, « Fifi a fini ! » M18). « fourmi » devient lisible en M22 : on le
fête dans l'album relu. *Témoins :* Paillette, Momo, Lulu l'ourson, Rémi, Sami le serpent, Nono le hérisson, Lili.
**Pourquoi Nina :** dans la couche actuelle, Nina est une chouette qui n'existe que dans la couche racontée ; la
couche lue la nomme en M20, M25 et M28. En faire la cigale garde ces lignes. **Fin.** Fidèle : la fourmi refuse et
ferme la porte. Pas d'ironie pour l'enfant (« Eh bien ! dansez maintenant » reste aux parents) : Fifi dit non, Nina
a froid, elle danse pour se réchauffer. **On n'ajoute pas de partage.** **Question ouverte.** « Et toi, aurais-tu
partagé tes graines avec Nina ? Pourquoi ? » (les deux réponses sont bonnes) **Original (parents, à vérifier).**
Livre I, fable 1 : « La Cigale, ayant chanté / Tout l'été, / Se trouva fort dépourvue / Quand la bise fut venue… » ;
chute : « Vous chantiez ? j'en suis fort aise : / Eh bien ! dansez maintenant. »
"""

FABLE = dict(
    id='cigale-fourmi', n=2, title='La Cigale et la Fourmi', days=(11, 20), habitat='forest', unlock=20,
    settings="la prairie l'été (11-14), puis la forêt à l'automne (15-20)",
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Nina', 'F', 'la cigale', 18, 'cigale', 77),
          ('Fifi', 'F', 'la fourmi', 16, 'fourmi', 22)],
    book='Livre I, fable 1',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'fourmi': 22, 'chanté': 43, 'danse': 43, 'froid': 59, 'graine': 71, 'faim': 71, 'cigale': 77, 'hiver': 999},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 11: {'sound': 'é', 'told': "L'été dans la prairie : Nina chante sur une fleur, Momo rame en rythme sur l'étang ; Fifi passe, une graine plus grosse qu'elle sur le dos. « été » : /é/.", 'read': [('Momo a ramé.', 'kept')], 'q': 'Que fait Nina toute la journée ?', 'qtype': 'literal'},
 12: {'sound': 'u', 'told': "Lulu lit sous l'arbre, mais Nina chante si fort qu'il n'entend plus son livre ; Fifi porte, porte encore. « lune » : /u/.", 'read': [('Lulu a lu.', 'kept')], 'q': "Pourquoi Lulu n'entend-il plus son livre ?", 'qtype': 'inference'},
 13: {'sound': '—', 'told': "Fifi demande à Nina de l'aider : « J'ai bien le temps ! » rit Nina ; Lili lit l'affiche de la fête, Momo mime Rémi.", 'read': [('Lili a lu, Momo a mimé.', 'kept'), ('Momo a mimé Rémi.', 'kept')], 'q': 'Que répond Nina à Fifi ?', 'qtype': 'literal'},
 14: {'sound': 'livre', 'told': "La fête de l'été au bord de l'étang : Nina chante, tout le monde danse ; Fifi, elle, rentre une graine de plus.", 'read': [('Lili a ri !', 'kept'), ('Lola a ri !', 'kept')], 'q': 'Qui travaille pendant la fête ?', 'qtype': 'inference'},
 15: {'sound': 's', 'told': "L'automne dans la forêt : les feuilles tombent ; Sami le serpent salue Fifi, qui range ses graines sous une souche. « souche » : /s/.", 'read': [('Sami a salué.', 'kept')], 'q': 'Où Fifi range-t-elle ses graines ?', 'qtype': 'literal'},
 16: {'sound': 'f', 'told': 'Le vent se lève ; Fifi file avec la dernière graine avant la pluie ; Nina chante le vent. « file » : /f/.', 'read': [('Fifi a filé !', 'kept')], 'q': 'Pourquoi Fifi se dépêche-t-elle ?', 'qtype': 'inference'},
 17: {'sound': '—', 'told': 'Plus de fleurs ; Nina a un peu faim mais rit ; Sami mime Nina qui chante, la bouche grande ouverte.', 'read': [('Sami a mimé.', 'kept')], 'q': 'Qui Sami imite-t-il ?', 'qtype': 'literal'},
 18: {'sound': 'n', 'told': "La maison de Fifi est pleine ; Nono le hérisson prépare son nid pour l'hiver. « nid » : /n/.", 'read': [('Fifi a fini !', 'kept')], 'q': 'Pourquoi Nono prépare-t-il son nid ?', 'qtype': 'inference'},
 19: {'sound': 'e', 'told': "Les premiers flocons ; Nina grelotte et cherche à manger : rien ; Rémi a froid aux pattes ; Lulu relit l'affiche de l'été. « le » : /e/.", 'read': [('Le lama a mal.', 'kept'), ('Lulu a relu.', 'kept')], 'q': 'Pourquoi Nina cherche-t-elle à manger ?', 'qtype': 'inference'},
 20: {'sound': '—', 'told': 'Nina frappe chez Fifi : « Prête-moi quelques graines ! » — « Que faisais-tu cet été ? — Je chantais. » Fifi dit non et ferme la porte ; Nina danse dans la neige pour se réchauffer. Nono dort.', 'read': [('Nina', 'kept'), ('Nono a fini !', 'kept')], 'q': 'Pourquoi Fifi ne prête-t-elle pas ses graines ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Momo a ramé.', 'episodes': [11, 12], 'note': "L'été : Nina sur une fleur, Momo dans sa barque, Fifi et sa graine."},
 {'caption': 'Lili a lu, Momo a mimé.', 'episodes': [13], 'note': "Fifi demande de l'aide ; Nina rit, les ailes en éventail."},
 {'caption': 'Sami a salué.', 'episodes': [14, 15], 'note': "La fête finie, l'automne dans la forêt ; Sami salue Fifi."},
 {'caption': 'Fifi a filé !', 'episodes': [16], 'note': 'Le vent, Fifi et la dernière graine ; Nina chante.'},
 {'caption': 'Fifi a fini !', 'episodes': [17, 18], 'note': 'La maison de Fifi pleine ; Nono et son nid.'},
 {'caption': 'Le lama a mal.', 'episodes': [19], 'note': 'Les flocons ; Nina grelotte ; Rémi les pattes dans la neige.'},
 {'caption': 'Nina', 'episodes': [20], 'note': 'La porte de Fifi se ferme ; Nina danse dans la neige.'},
]

# ═══ WRITTEN (W1, 4 Dec 2026): the ten episodes, the album and the original ═══
# Read-layer anchors kept as they are (no new decoded line in this fable): M11 « Momo a ramé. », M12 « Lulu a lu. »,
# M13 « Lili a lu, Momo a mimé. » / « Momo a mimé Rémi. », M14 Livre 1 (Momo and Rémi row), M15 « Sami a salué. »,
# M16 « Fifi a filé ! », M17 « Sami a mimé. », M18 « Fifi a fini ! », M19 « Le lama a mal. » / « Lulu a relu. »,
# M20 « Nono a fini ! » and the word « Nina ». Nina the owl of the Paillette layer becomes Nina the cicada; Fifi the ant
# already carried « Fifi a filé ! » and « Fifi a fini ! ». Lili is still the hare of the meadow (fable 1).
EPISODES = {
 11: dict(
    title="L'été de Nina",
    hook="Une nouvelle page du Grand Livre tombe près de l'étang : quelle histoire raconte-t-elle ?",
    frame="Ses mots dorment encore. Tu aides Paillette à réveiller le premier ?",
    story=("C'est l'été. Sur une fleur, Nina la cigale chante toute la journée : cri-cri ! Sur l'étang, Momo a "
           "ramé dans sa barque. Et voici Fifi la fourmi, une graine plus grosse qu'elle sur le dos. Paillette "
           "hennit pour dire bonjour."),
    coda="Sur la page, le mot « été » s'allume, et le septième Lumi chante : /é/ !",
    q="Que fait Nina toute la journée ?", a='elle chante', foils=['elle dort', 'elle porte des graines'],
    qtype='literal', pics={'a': '🎶', 'foils': ['😴', '🌾']}, pic_style='emoji',
    bridge="Sur la page, le Lumi de l'été sourit. Son chant s'écrit avec une lettre."),
 12: dict(
    title='Le livre de Lulu',
    hook="Lulu l'ourson veut lire tranquille sous l'arbre, mais quelqu'un fait beaucoup de bruit !",
    frame='Qui fait tout ce vacarme ? Tu aides Paillette à le découvrir ?',
    bridge="Sur la page, un Lumi s'éveille. Son chant s'écrit avec une lettre.",
    story=("Sous l'arbre, contre le vieux mur, Lulu l'ourson a lu trois pages de son livre. Mais Nina "
           "chante si fort qu'on l'entend jusqu'à la lune ! Lulu se bouche les oreilles. Paillette "
           'éternue dans le pollen : atchoum ! Et Fifi porte une graine, puis une autre.'),
    coda="Le mot « lune » s'allume, et le huitième Lumi chante : /u/ !",
    q='Pourquoi Lulu se bouche-t-il les oreilles ?',
    a='Nina chante trop fort',
    foils=['il a froid aux oreilles', 'une abeille le pique'],
    qtype='inference',
    pics={'a': '🔊', 'foils': ['❄️', '🐝']}),
 13: dict(
    title="Fifi demande de l'aide",
    hook="Fifi la fourmi a besoin d'aide : Nina va-t-elle l'aider ?",
    frame='Pour le savoir, il faut lire chaque mot. Tu aides Paillette ?',
    story="« Aide-moi à porter mes graines, Nina ! » demande Fifi. « J'ai bien le temps ! » répond Nina en riant, et elle mime Fifi, toute courbée sous sa graine. Sous l'arbre, Lili le lièvre a lu l'affiche de la grande fête de l'été. Momo a mimé Rémi le lama qui danse, avec de grandes oreilles. Paillette rit aux éclats.",
    q='Que répond Nina à Fifi ?',
    a='elle a bien le temps',
    foils=['elle va aider Fifi', 'elle a mal au dos'],
    qtype='literal',
    pics={'a': '⏳', 'foils': ['🤝', '🩹']}),
 14: dict(
    title="La fête de l'été",
    hook="C'est la grande fête de l'été au bord de l'étang : tout le monde vient ?",
    frame="Pour la fête, il faut lire le livre de l'été. Tu aides Paillette ?",
    story=("C'est la fête au bord de l'étang ! Nina chante, et tout le monde danse. Momo le caneton et Rémi rament dans la "
           "barque, Lulu lit l'histoire de l'été, et les Lumis filent comme des étoiles filantes. Paillette danse "
           "aussi. Mais Fifi, elle, passe avec une graine de plus."),
    q="Qui travaille pendant la fête ?", a='Fifi la fourmi', foils=['Nina la cigale', 'Momo le caneton'],
    qtype='inference', pics={'a': '🐜', 'foils': ['🦗', '🦆']},
    q_told={'travaille': 'graine'}),
 15: dict(
    title="L'automne dans la forêt",
    hook="Dans la forêt d'automne, Sami le serpent suit Fifi : où va-t-elle ?",
    frame='Les lanternes de la forêt sont éteintes. Tu aides Paillette à en allumer une ?',
    bridge="Sur la page, le Lumi siffle comme Sami. Son chant s'écrit avec une lettre.",
    story=("C'est l'automne. Les feuilles tombent sur le sol de la forêt. Sami le serpent salue Fifi, "
           'qui passe avec ses graines. Elle les range sous une vieille souche, bien au sec. Paillette'
           " accroche une lanterne à une branche, pour l'éclairer."),
    coda="Sur la page, le mot « souche » s'allume, et son Lumi chante : /s/ !",
    q='Où Fifi range-t-elle ses graines ?',
    a='sous une souche',
    foils=['dans une barque', 'sur une fleur'],
    qtype='literal',
    pics={'a': '🪵', 'foils': ['🚣', '🌸']}),
 16: dict(
    title='La dernière graine',
    hook='Le vent se lève, et de gros nuages arrivent : Fifi aura-t-elle le temps ?',
    frame='Vite ! Tu aides Paillette à trouver le Lumi du vent ?',
    story=('Le vent se lève, de gros nuages arrivent. Fifi se dépêche : elle a filé chercher sa '
           "dernière graine. Le vent l'emporte dans la crinière de Paillette ! Fifi s'accroche à un "
           'fil et rentre juste avant la pluie. Nina, elle, chante le vent.'),
    coda="Sur la page, le mot « file » s'allume, et son Lumi chante : /f/ !",
    q='Pourquoi Fifi se dépêche-t-elle ?',
    a='la pluie va tomber',
    foils=['elle a faim', 'Nina la poursuit'],
    qtype='inference',
    pics={'a': '🌧️', 'foils': ['🍽️', '🦗']}, pic_style='emoji'),
 17: dict(
    title='Plus de fleurs',
    hook="Il n'y a plus une seule fleur dans la forêt : que va manger Nina ?",
    frame="Sami le serpent a une drôle d'idée. Tu aides Paillette ?",
    story=("Il n'y a plus de fleurs. Nina a un peu faim, mais elle rit et chante encore. Sami le "
           'serpent la mime : il ouvre une bouche immense… et il a sali son nez dans la boue ! '
           'Paillette rit. Sur le sentier, de toutes petites traces passent : Fifi travaille.'),
    q="Que fait Nina quand il n'y a plus de fleurs ?",
    a='elle chante encore',
    foils=['elle range des graines', 'elle dort au chaud'],
    qtype='literal',
    pics={'a': '🎤', 'foils': ['🌰', '🛌']}, pic_style='emoji',
    q_told={'imite': 'mime'}),
 18: dict(
    title='La maison pleine',
    hook='Nono le hérisson ramasse des feuilles sèches : que prépare-t-il ?',
    frame='Un Lumi dort peut-être tout au fond. Tu aides Paillette à le trouver ?',
    story="« Fini ! » crie Fifi : sa maison est pleine de provisions, des graines pour tout l'hiver. Nono le hérisson, un peu timide, prépare son nid avec Paillette. Nina, elle, mime Fifi en riant et chante sans rien ranger : elle n'a pas de provisions.",
    coda="Sur la page, le mot « nid » s'allume, et son Lumi chante : /n/ !",
    q='Que range Fifi dans sa maison ?',
    a="des graines pour l'hiver",
    foils=['des fleurs', 'des feuilles sèches'],
    qtype='literal',
    pics={'a': '🌰', 'foils': ['🌸', '🍂']}, pic_style='emoji',
    vocab=('des provisions', "=Des provisions, ce sont des choses à manger que l'on range pour plus tard.", '🥫'),
    riddle="Ce sont des choses à manger que l'on range pour plus tard. Touche son image !",
    # round 2 (teacher/editor r2): Nina reads in her fable's album (p2), « Nina a mimé Fifi. » on the n day
    read=['Nina a mimé Fifi.'],
    variants={'Nina a mimé Fifi.': ['Nina a mimé Lili.', 'Lina a mimé Fifi.']}),
 19: dict(
    title='Les premiers flocons',
    hook='Les premiers flocons tombent sur la forêt : où est passée la chanson de Nina ?',
    frame='Un tout petit Lumi a froid, lui aussi. Tu aides Paillette à le trouver ?',
    bridge="Dans la neige, un tout petit Lumi chante. Son chant s'écrit avec une lettre.",
    story=('Les premiers flocons tombent. Nina grelotte : pas de provisions, rien à manger. Nina a mal'
           ' aux ailes, tant elle a froid. Rémi le lama a mal aux pattes dans la neige : Paillette les'
           " lui masse. Lulu a relu l'affiche de la fête de l'été."),
    coda="Le petit mot « le » s'allume, et son Lumi chante : /e/ !",
    q="Pourquoi Nina n'a-t-elle rien à manger ?",
    a="elle n'a rien rangé",
    foils=['Rémi a tout mangé', 'elle a perdu ses graines'],
    qtype='inference',
    pics={'a': '📦', 'foils': ['🦙', '🔍']},
    read=['Nina a mal.'],
    variants={'Nina a mal.': ['Nono a mal.', 'Nina a lu.']}),
 20: dict(
    title='La porte de Fifi',
    hook='Nina a froid et faim : qui va lui ouvrir sa porte ?',
    frame='Dans la neige, chaque mot compte. Tu aides Paillette à lire ?',
    story=('Nina grelotte devant la porte de Fifi : « Prête-moi des graines ! » Fifi a fini de ranger '
           "ses provisions, mais elle demande : « Qu'as-tu fait cet été ? » « Je chantais. » Fifi dit "
           'non et ferme sa porte. Nina a mal aux ailes. Elle danse dans la neige pour se réchauffer. '
           "Nono, lui, dort. Paillette s'inquiète."),
    q='Que fait Nina quand Fifi ferme sa porte ?',
    a='elle danse pour se réchauffer',
    foils=['elle mange des graines', 'elle part à la plage'],
    qtype='literal',
    pics={'a': '💃', 'foils': ['🌰', '🏖️']},
    vocab=('grelotter', "trembler très fort, parce qu'on a froid", '❄️'),
    riddle="C'est trembler très fort, parce qu'on a froid. Touche son image !",
    read=['Fifi a fini, Nina a mal.'],
    variants={'Fifi a fini, Nina a mal.': ['Fifi a filé, Nina a mal.', 'Fifi a fini, Nono a mal.']},
    home=("Ouvrez ensemble l'album « La Cigale et la Fourmi » (Ma bibliothèque). Elle lit les lignes "
          "en gros, vous lisez le reste. Puis fermez l'album : elle vous raconte l'histoire avec ses "
          "mots. Que fait Nina l'été ? Et Fifi ? Que se passe-t-il quand la neige tombe ? Et toi, "
          'aurais-tu partagé tes graines ?')),
}

# Fables F1 (teacher r1 P1-1): in the fable layer Nina is the cicada, never the owl of the Paillette layer: the scene
# pictures of the sentences that name her (content_scenes.py) are replaced wherever they are read (M25, M28, M45, M51,
# revisions). build_runtime.py puts them in content.fables[].scenes; js/parcours/fables.js applies them.
SCENES = {'Nina est sur le mur.': ('🦗🧱', ['🦔🧱', '🦗🌳'])}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 20) ───────────────────────────────
ALBUM = dict(
    intro="La Cigale et la Fourmi. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Lulu a lu.', episodes=[11, 12], note="L'été : Nina chante sur une fleur, Momo dans sa barque, Fifi et sa graine ; Lulu se bouche les oreilles."),
        dict(art='p2', caption='Nina a mimé Fifi.', episodes=[13], note="Fifi demande de l'aide ; Nina rit, les ailes en éventail ; Momo mime Rémi.", short=("« Aide-moi à porter mes graines, Nina ! » demande Fifi. « J'ai bien le temps ! » "
               'répond Nina en riant. Et elle chante encore.')),
        dict(art='p3', caption='Sami a salué.', episodes=[14, 15], note="La fête finie, l'automne dans la forêt ; Sami salue Fifi, qui range ses graines sous la souche."),
        dict(art='p4', caption='Fifi a filé !', episodes=[16], note="Le vent, Fifi et la dernière graine ; Nina chante sur sa branche."),
        dict(art='p5', caption='Fifi a fini !', episodes=[17, 18], note="La maison de Fifi pleine ; Nono et son nid, des feuilles sur ses piquants."),
        dict(art='p6', caption='Nina a mal.', episodes=[19], note='Les flocons ; Nina grelotte ; Rémi les pattes dans la neige, Paillette les masse.', short=('Les premiers flocons tombent. Nina grelotte : pas de provisions, rien à manger. Elle a'
               ' mal aux ailes, tant elle a froid.')),
        dict(art='p7', caption='Fifi a fini, Nina a mal.', episodes=[20], note='La porte de Fifi est fermée ; Nina grelotte et danse dans la neige.'),
    ],
    question=("Et toi, qu'en penses-tu ? Fifi a travaillé tout l'été, Nina a chanté. Aurais-tu partagé tes graines "
              "avec Nina ? Pourquoi ?"),
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, optional listening bonus, never played by itself). Words checked verse by verse
# (4 Dec 2026) against an independent school transcription (pedagogie.ac-nice.fr, « La Cigale et la Fourmi » LA
# FONTAINE C3, PDF): all 22 verses have the same words; only capitals and a few stops differ between editions (this
# follows the usual school editions). « l'Oût » (août) is La Fontaine's spelling: listen once before recording.
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 1 (1668). Domaine public.",
    text="""La Cigale, ayant chanté
Tout l'été,
Se trouva fort dépourvue
Quand la bise fut venue :
Pas un seul petit morceau
De mouche ou de vermisseau.
Elle alla crier famine
Chez la Fourmi sa voisine,
La priant de lui prêter
Quelque grain pour subsister
Jusqu'à la saison nouvelle.
« Je vous paierai, lui dit-elle,
Avant l'Oût, foi d'animal,
Intérêt et principal. »
La Fourmi n'est pas prêteuse :
C'est là son moindre défaut.
« Que faisiez-vous au temps chaud ?
Dit-elle à cette emprunteuse.
— Nuit et jour à tout venant
Je chantais, ne vous déplaise.
— Vous chantiez ? j'en suis fort aise :
Eh bien ! dansez maintenant. »""",
    moral="Vous chantiez ? j'en suis fort aise : Eh bien ! dansez maintenant.",
    checked=("4 Dec 2026, verse by verse against an independent school transcription (pedagogie.ac-nice.fr, "
             "La-Cigale-et-la-Fourmi-LA-FONTAINE-C3.pdf): same words in all 22 verses"),
)
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et chez La Fontaine, la fourmi répond', quote="Vous chantiez ? j'en suis fort aise : Eh bien ! dansez maintenant.", tail='', kind='words')

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
