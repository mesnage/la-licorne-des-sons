# -*- coding: utf-8 -*-
"""Fable 2 — « La Cigale et la Fourmi » (missions 11-20). SKELETON: to be written (WRITER-GUIDE.md).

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
    status='skeleton',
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

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
