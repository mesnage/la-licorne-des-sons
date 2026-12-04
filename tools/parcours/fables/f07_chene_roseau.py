# -*- coding: utf-8 -*-
"""Fable 7 — « Le Chêne et le Roseau » (missions 61-70). SKELETON: to be written (WRITER-GUIDE.md).

Bible: /home/claude/fables/BIBLE.md § 7. Until EPISODES is filled, missions 61-70 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f07_chene_roseau.py and assets/fables/chene-roseau/. Check: python3 tools/parcours/fables check 7.

Brief copied from the bible (French, as written there):

**Personnages.** **Le Chêne** (« chêne » lisible en M61, le jour de ê) : immense, fier, protecteur en paroles. **Le
Roseau** (« roseau » en M75 : raconté, relu dans l'album suivant) : mince, souple, calme. *Témoins :* Paillette, les
enfants du village. **La tempête arrive le jour de « en » (M67) : « vent » est lisible ce jour-là.** **Fin.** Fidèle
: le vent déracine le chêne, le roseau plie et se relève. Adouci : « le grand chêne se couche dans l'herbe, ses
racines en l'air » ; l'après : au printemps, un petit gland pousse près de lui (ce n'est pas une fin heureuse
inventée : le chêne reste couché). **Question ouverte.** « Pourquoi le roseau n'est-il pas tombé ? » **Original
(parents, à vérifier).** Livre I, fable 22 ; pas de morale énoncée ; chute : « Celui de qui la tête au ciel était
voisine, / Et dont les pieds touchaient à l'empire des morts. »
"""

FABLE = dict(
    id='chene-roseau', n=7, title='Le Chêne et le Roseau', days=(61, 70), habitat='beach', unlock=70,
    settings='le bord de la rivière, près du village',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('le Chêne', 'M', 'le chêne', 61, 'chêne', 61),
          ('le Roseau', 'M', 'le roseau', 75, 'roseau', 75)],
    book='Livre I, fable 22',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'chêne': 61, 'fier': 63, 'terre': 63, 'chaud': 65, 'vent': 67, 'roseau': 75, 'racine': 77, 'tempête': 92},
    status='skeleton',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 61: {'sound': 'è, ê', 'told': 'Au bord de la rivière, un chêne immense regarde de haut un petit roseau. On fête le mot « chêne ».', 'read': [('Le chêne est grand.', 'new')], 'q': 'Qui est le plus grand ?', 'qtype': 'literal'},
 62: {'sound': '—', 'told': "« Pauvre roseau ! Un oiseau qui se pose te fait plier ; moi, j'ai une tête de roi. »", 'read': [('Le chêne a une tête de roi.', 'new')], 'q': 'Que pense le chêne du roseau ?', 'qtype': 'inference'},
 63: {'sound': 'e (è)', 'told': '« Viens pousser à mes pieds, je te protégerai. » — « Merci. Je plie, mais je ne casse pas. »', 'read': [('Le chêne est fier.', 'new')], 'q': 'Que propose le chêne ?', 'qtype': 'literal'},
 64: {'sound': '—', 'told': 'Des jours calmes : les enfants pique-niquent sous le chêne, le roseau danse au soleil.', 'read': [('Elle va à la mer.', 'kept')], 'q': 'Que font les enfants ?', 'qtype': 'literal'},
 65: {'sound': 'au', 'told': 'Il fait très chaud ; le ciel devient lourd ; les oiseaux se taisent. « chaud » : /o/.', 'read': [('Le chêne a chaud.', 'new')], 'q': 'Que font les oiseaux ?', 'qtype': 'literal'},
 66: {'sound': '—', 'told': 'De gros nuages noirs arrivent du bout de la rivière.', 'read': [('La taupe a chaud.', 'kept')], 'q': "Qu'est-ce qui arrive ?", 'qtype': 'literal'},
 67: {'sound': 'en', 'told': 'La tempête ! Le vent souffle de toutes ses forces. On lit « vent » pour la première fois.', 'read': [('Le vent arrive.', 'new')], 'q': "Qu'apporte la tempête ?", 'qtype': 'literal'},
 68: {'sound': '—', 'told': "Le roseau plie, plie jusqu'à l'eau ; le chêne résiste, résiste…", 'read': [('Le vent souffle sur le chêne.', 'new')], 'q': 'Que fait le roseau ?', 'qtype': 'literal'},
 69: {'sound': '—', 'told': "Crac ! Le grand chêne se couche dans l'herbe, ses racines en l'air.", 'read': [('Le chêne est par terre.', 'new')], 'q': 'Pourquoi le chêne tombe-t-il ?', 'qtype': 'inference'},
 70: {'sound': 'livre', 'told': 'Le matin, le roseau se relève ; près du chêne couché, un petit gland a germé. (jalon Livre 5 : album et livre se fondent.)', 'read': [('Le vent est parti.', 'new')], 'q': 'Qui est encore debout ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Le chêne est grand.', 'episodes': [61, 62], 'note': 'Le chêne immense, le roseau minuscule.'},
 {'caption': 'Le chêne est fier.', 'episodes': [63, 64], 'note': 'Le chêne parle ; pique-nique.'},
 {'caption': 'Le chêne a chaud.', 'episodes': [65, 66], 'note': 'Ciel lourd, nuages.'},
 {'caption': 'Le vent arrive.', 'episodes': [67], 'note': 'La tempête se lève.'},
 {'caption': 'Le vent souffle sur le chêne.', 'episodes': [68], 'note': 'Le roseau plié, le chêne raide.'},
 {'caption': 'Le chêne est par terre.', 'episodes': [69], 'note': 'Le chêne couché.'},
 {'caption': 'Le vent est parti.', 'episodes': [70], 'note': 'Le roseau debout ; le petit gland.'},
]

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
