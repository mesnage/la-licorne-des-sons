# -*- coding: utf-8 -*-
"""Fable 8 — « Le Corbeau et le Renard » (missions 71-80). SKELETON: to be written (WRITER-GUIDE.md).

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
    status='skeleton',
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

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
