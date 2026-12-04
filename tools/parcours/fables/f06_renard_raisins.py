# -*- coding: utf-8 -*-
"""Fable 6 — « Le Renard et les Raisins » (missions 51-60). SKELETON: to be written (WRITER-GUIDE.md).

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
    status='skeleton',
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

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
