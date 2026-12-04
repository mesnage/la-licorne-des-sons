# -*- coding: utf-8 -*-
"""Fable 10 — « La Grenouille qui veut se faire aussi grosse que le Bœuf » (missions 91-100). SKELETON: to be written (WRITER-GUIDE.md).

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
          ('le bœuf', 'M', 'le bœuf', 91, 'bœuf', 91)],
    book='Livre I, fable 3',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'gonfle': 57, 'grosse': 75, 'grenouille': 89, 'bœuf': 91},
    status='skeleton',
    # OWNER DECISION (4 Dec 2026): yes to a short « œu = eu » note around mission 91, so « bœuf » becomes readable in
    # this fable. The writer of fable 10 adds it to the content: a note in content_w5_w7.NOTES on the mission where
    # « bœuf » is first read (like the accent notes of E1: « o et e collés font eu : bœuf, sœur, cœur »), and the
    # skill `oe_u` taught from that day in segment.py (SKILL_DAY, from NOTE_PROPOSAL['oe_u'] = 91; PENDING_SKILLS
    # gives its sound /2/). Until then available_day('bœuf') is 999 and `fables check 10` warns that the cast's 91 is
    # not yet true; validate.py must show 0 errors and the same warnings for missions 1-90 after the change.
    owner_decisions={'oe_note': "« œu = eu » note around mission 91 (yes, 4 Dec 2026): « bœuf » readable in fable 10"},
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

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
