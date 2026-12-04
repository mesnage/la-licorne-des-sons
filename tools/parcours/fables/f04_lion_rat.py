# -*- coding: utf-8 -*-
"""Fable 4 — « Le Lion et le Rat » (missions 31-40). SKELETON: to be written (WRITER-GUIDE.md).

Bible: /home/claude/fables/BIBLE.md § 4. Until EPISODES is filled, missions 31-40 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f04_lion_rat.py and assets/fables/lion-rat/. Check: python3 tools/parcours/fables check 4.

Brief copied from the bible (French, as written there):

**Personnages.** **Le lion** (« lion » lisible en M35, le jour du son on : on le fête) : grand, fier, rit des
petits. **Ratou le rat** (lisible en M31) : minuscule, rapide, tient ses promesses ; il revient en fable 5. *Témoins
:* Paillette, Julie la loutre, Momo. Le lion timide de la couche Paillette n'existe pas dans la couche Fables.
**Fidélité.** Chez La Fontaine le rat ne promet rien (la promesse vient d'Ésope) ; on la garde, elle prépare la fin.
Le lion est « pris dans des rets » : pas de chasseurs à l'image, le filet suffit. Rien à adoucir. **Question
ouverte.** « As-tu déjà aidé quelqu'un de plus grand que toi ? » **Original (parents, à vérifier).** Livre II, fable
11 : « On a souvent besoin d'un plus petit que soi » ; « Patience et longueur de temps / Font plus que force ni que
rage. »
"""

FABLE = dict(
    id='lion-rat', n=4, title='Le Lion et le Rat', days=(31, 40), habitat='jungle', unlock=40,
    settings='la rivière de la jungle',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('le lion', 'M', 'le lion', 35, 'lion', 35),
          ('Ratou', 'M', 'le rat', 31, 'rat', 53)],
    book='Livre II, fable 11',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'trou': 38, 'corde': 45, 'lion': 35, 'rat': 53, 'rugit': 79, 'filet': 999},
    status='skeleton',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 31: {'sound': 't', 'told': 'La sieste du lion ; Ratou sort de son trou en trottinant (t, t, t) et court droit sur son nez. Le lion ouvre un œil… « trotte » : /t/.', 'read': [('Ratou a raté !', 'new')], 'q': 'Sur quoi Ratou a-t-il couru ?', 'qtype': 'literal'},
 32: {'sound': '—', 'told': "La grosse patte se pose sur Ratou : « Je vais te croquer ! » — « Laisse-moi partir, un jour je t'aiderai ! »", 'read': [('Ratou a tiré, tiré.', 'new')], 'q': 'Que promet Ratou au lion ?', 'qtype': 'literal'},
 33: {'sound': 'e muet', 'told': "« Toi, si petit, m'aider ? » Le lion rit si fort que les feuilles tremblent… puis il lève la patte. Ratou file sur une liane.", 'read': [('Ratou file sur une liane.', 'new')], 'q': 'Pourquoi le lion rit-il ?', 'qtype': 'inference'},
 34: {'sound': '—', 'told': 'Les jours passent ; un soir, entre deux arbres, un grand filet de cordes attend sans bruit.', 'read': [('Ratou file sur la route.', 'new')], 'q': "Qu'y a-t-il entre les deux arbres ?", 'qtype': 'literal'},
 35: {'sound': 'on', 'told': 'Le lion marche, la tête haute… le filet tombe sur lui ! Il rugit : « on ! » Plus il tire, plus les cordes serrent.', 'read': [('Le lion ! Le lion a mal.', 'new')], 'q': 'Pourquoi le lion ne peut-il pas sortir ?', 'qtype': 'inference'},
 36: {'sound': 'un', 'told': 'Les singes fuient ; un seul animal court vers le cri : un tout petit rat.', 'read': [('Un lion a mal.', 'new')], 'q': 'Qui court vers le lion ?', 'qtype': 'literal'},
 37: {'sound': 'j', 'told': "Le lion, la joue par terre : « Tu es venu ? — J'avais promis. » Le lion n'ose plus rire.", 'read': [('Le lion a une joue sur le sol.', 'new')], 'q': 'Pourquoi le lion ne rit-il plus ?', 'qtype': 'inference'},
 38: {'sound': 'pl, tr…', 'told': "Crr, crr : Ratou ronge une corde, puis une autre ; c'est long, mais il ne s'arrête pas… un trou !", 'read': [('Ratou a tiré le fil : un trou !', 'new')], 'q': 'Avec quoi Ratou coupe-t-il les cordes ?', 'qtype': 'literal'},
 39: {'sound': 'd', 'told': "Le trou s'agrandit ; le lion se glisse dehors : « Merci. J'avais douté de toi. »", 'read': [('Le lion a douté de Ratou.', 'new')], 'q': 'Que dit le lion à Ratou ?', 'qtype': 'literal'},
 40: {'sound': '—', 'told': 'Deux amis : le lion dort tranquille sur la dune, Ratou veille sur sa crinière.', 'read': [('Le lion a dormi sur une dune.', 'kept'), ('Le lion a un ami : Ratou.', 'new')], 'q': 'Pourquoi le lion dort-il tranquille ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Ratou a raté !', 'episodes': [31], 'note': 'Ratou sur le nez du lion endormi.'},
 {'caption': 'Ratou a tiré, tiré.', 'episodes': [32], 'note': 'La grosse patte ; Ratou supplie.'},
 {'caption': 'Ratou file sur une liane.', 'episodes': [33, 34], 'note': "Le lion rit ; Ratou s'enfuit ; le filet caché."},
 {'caption': 'Le lion a mal.', 'episodes': [35, 36], 'note': 'Le lion dans le filet ; Ratou accourt.'},
 {'caption': 'Le lion a une joue sur le sol.', 'episodes': [37], 'note': 'Le lion couché, Ratou tout près.'},
 {'caption': 'Ratou a tiré le fil : un trou !', 'episodes': [38], 'note': 'Ratou ronge ; le premier trou.'},
 {'caption': 'Le lion a un ami : Ratou.', 'episodes': [39, 40], 'note': 'Le lion libre, Ratou sur sa tête ; la dune.'},
]

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
