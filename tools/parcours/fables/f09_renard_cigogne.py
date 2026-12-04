# -*- coding: utf-8 -*-
"""Fable 9 — « Le Renard et la Cigogne » (missions 81-90). SKELETON: to be written (WRITER-GUIDE.md).

Bible: /home/claude/fables/BIBLE.md § 9. Until EPISODES is filled, missions 81-90 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f09_renard_cigogne.py and assets/fables/renard-cigogne/. Check: python3 tools/parcours/fables check 9.

Brief copied from the bible (French, as written there):

**Personnages.** **Maître Renard** (le trompeur trompé : fin de l'arc du renard). **La cigogne** (« cigogne » en
M86, le jour de gn). *Témoins :* Paillette, Momo, les peluches. **Fin.** Fidèle : la cigogne rend la pareille.
L'après : le lendemain, le renard sert un plat ET un vase (il a compris, sans morale dite). **Question ouverte.** «
La cigogne a-t-elle eu raison de faire pareil ? » **Original (parents, à vérifier).** Livre I, fable 18 : «
Trompeurs, c'est pour vous que j'écris : / Attendez-vous à la pareille. »
"""

FABLE = dict(
    id='renard-cigogne', n=9, title='Le Renard et la Cigogne', days=(81, 90), habitat='peluches', unlock=90,
    settings='la maison (la chambre des peluches, salle à manger)',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Maître Renard', 'M', 'le renard', 71, 'renard', 53),
          ('la cigogne', 'F', 'la cigogne', 86, 'cigogne', 86)],
    book='Livre I, fable 18',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'feu': 81, 'plat': 53, 'long': 53, 'vase': 75, 'dîner': 82, 'nez': 82, 'cigogne': 86},
    status='skeleton',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 81: {'sound': 'eu', 'told': 'Le renard invite la cigogne à dîner ; un feu crépite dans sa maison. « feu » : /eu/.', 'read': [('Le renard a un feu dans sa maison.', 'new')], 'q': 'Qui le renard invite-t-il ?', 'qtype': 'literal'},
 82: {'sound': 'er, ez', 'told': 'Il sert une soupe claire… dans un plat tout plat.', 'read': [('Le renard a un plat.', 'new'), ('Il va dîner.', 'new')], 'q': 'Dans quoi le renard sert-il la soupe ?', 'qtype': 'literal'},
 83: {'sound': '—', 'told': 'Le long bec de la cigogne tape le plat : toc, toc ; le renard lape tout.', 'read': [('Le long bec est dans le plat.', 'new')], 'q': 'Pourquoi la cigogne ne mange-t-elle rien ?', 'qtype': 'inference'},
 84: {'sound': 'livre', 'told': '(jalon Livre 6) La cigogne rentre, le ventre vide ; elle a une idée.', 'read': [], 'q': None, 'qtype': None},
 85: {'sound': 'un', 'told': '« Lundi, viens dîner chez moi ! » dit la cigogne.', 'read': [('Lundi, il va chez elle.', 'new')], 'q': 'Quand le renard dîne-t-il chez la cigogne ?', 'qtype': 'literal'},
 86: {'sound': 'gn', 'told': 'Chez la cigogne : une bonne odeur… dans un vase au long cou. On lit « cigogne ».', 'read': [('La cigogne a un vase.', 'new')], 'q': 'Dans quoi la cigogne sert-elle le repas ?', 'qtype': 'literal'},
 87: {'sound': '—', 'told': 'Le renard tourne autour du vase : son museau ne passe pas.', 'read': [('Le nez du renard est trop gros.', 'new')], 'q': 'Pourquoi le renard ne mange-t-il pas ?', 'qtype': 'inference'},
 88: {'sound': 'ille', 'told': 'La cigogne mange avec son long bec ; le renard rentre, la queue basse.', 'read': [('Il rentre chez lui.', 'new')], 'q': 'Comment rentre le renard ?', 'qtype': 'literal'},
 89: {'sound': 'eil…', 'told': "Le renard, tout rouge, comprend ce qu'il a fait à la cigogne.", 'read': [('Le renard est tout rouge.', 'new')], 'q': 'Pourquoi le renard est-il rouge ?', 'qtype': 'inference'},
 90: {'sound': '—', 'told': 'Le lendemain, il invite la cigogne… avec un plat et un vase.', 'read': [('Un plat et un vase.', 'new')], 'q': "Qu'a compris le renard ?", 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Le renard a un feu dans sa maison.', 'episodes': [81], 'note': 'La table du renard, le feu.'},
 {'caption': 'Le long bec est dans le plat.', 'episodes': [82, 83], 'note': 'Toc, toc : le bec sur le plat.'},
 {'caption': 'Lundi, il va chez elle.', 'episodes': [84, 85], 'note': "L'invitation."},
 {'caption': 'La cigogne a un vase.', 'episodes': [86], 'note': 'Le vase au long cou.'},
 {'caption': 'Le nez du renard est trop gros.', 'episodes': [87], 'note': 'Le museau coincé.'},
 {'caption': 'Le renard est tout rouge.', 'episodes': [88, 89], 'note': 'Le renard rentre, honteux.'},
 {'caption': 'Un plat et un vase.', 'episodes': [90], 'note': 'La table du lendemain, les deux amis.'},
]

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
