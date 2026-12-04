# -*- coding: utf-8 -*-
"""Fable 5 — « Le Rat de ville et le Rat des champs » (missions 41-50). SKELETON: to be written (WRITER-GUIDE.md).

Bible: /home/claude/fables/BIBLE.md § 5. Until EPISODES is filled, missions 41-50 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f05_rat_ville_champs.py and assets/fables/rat-ville-champs/. Check: python3 tools/parcours/fables check 5.

Brief copied from the bible (French, as written there):

**Personnages.** **Ratou le rat des champs** (fable 4, lisible en M31). **Pacha le rat de ville** (lisible en M29) :
chic, un pantalon, un salon plein de restes de festin. « rat » est lisible en M53, « champs » en M92 : le titre est
raconté. *Lieux :* la cabane de Ratou dans la montagne de glace ; la cuisine du château des licornes pour la ville
(« ville » n'est jamais lisible : exception `OVERRIDES`). *Témoins :* Paillette, Momo, la cuisinière (on l'entend).
**Fin.** Fidèle : un bruit à la porte interrompt deux fois le festin ; Ratou rentre chez lui. Rien à adoucir (on
entend la cuisinière, on ne voit ni chat ni piège). **Question ouverte.** « Tu préfères un grand festin où l'on a
peur, ou un petit repas tranquille ? » **Original (parents, à vérifier).** Livre I, fable 9 : « Fi du plaisir / Que
la crainte peut corrompre. »
"""

FABLE = dict(
    id='rat-ville-champs', n=5, title='Le Rat de ville et le Rat des champs', days=(41, 50), habitat='ice', unlock=50,
    settings='la montagne (la cabane de Ratou), puis le château',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Ratou', 'M', 'le rat des champs', 31, 'rat', 53),
          ('Pacha', 'M', 'le rat de ville', 29, 'rat', 53)],
    book='Livre I, fable 9',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'canapé': 45, 'chemin': 47, 'cabane': 49, 'tapis': 53, 'festin': 63, 'fromage': 79, 'peur': 81, 'champs': 92, 'ville': 999},
    status='skeleton',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 41: {'sound': '—', 'told': 'Dans sa cabane, Ratou reçoit une lettre de son cousin Pacha, le rat de la ville : « Viens dîner chez moi ! »', 'read': [('Ratou a lu.', 'new')], 'q': 'Qui écrit à Ratou ?', 'qtype': 'literal'},
 42: {'sound': 'livre', 'told': "(jalon Livre 3) Ratou relit l'album du lion à Momo avant de partir.", 'read': [], 'q': None, 'qtype': None},
 43: {'sound': 'an', 'told': "Pacha vient d'abord chez Ratou : graines, prunes, une chanson au coin du feu ; Pacha fait la moue. « chanson » : /an/.", 'read': [('Ratou a chanté pour Pacha.', 'new')], 'q': 'Que pense Pacha du repas de Ratou ?', 'qtype': 'inference'},
 44: {'sound': 'on / an', 'told': "« Chez moi, c'est mieux ! » Pacha enfile son beau pantalon ; ils partent ensemble.", 'read': [('Pacha a un pantalon.', 'new')], 'q': 'Pourquoi partent-ils ?', 'qtype': 'literal'},
 45: {'sound': 'c', 'told': 'Le château ; la cuisine ; un canapé de velours ; des miettes de gâteau partout. « canapé » : /k/.', 'read': [('Ratou est sur le canapé.', 'new')], 'q': 'Où arrivent les deux rats ?', 'qtype': 'literal'},
 46: {'sound': '—', 'told': "Le festin sur le tapis : fromage, tarte, crème ; Ratou n'a jamais vu ça.", 'read': [('Ratou a vu une tarte.', 'new')], 'q': 'Que voit Ratou sur le tapis ?', 'qtype': 'literal'},
 47: {'sound': 'in', 'told': 'Toc ! Un bruit à la porte : la cuisinière ! Les rats courent se cacher par le petit chemin du mur. « chemin » : /in/.', 'read': [('Ratou a couru sur le chemin.', 'new')], 'q': 'Pourquoi les rats courent-ils ?', 'qtype': 'inference'},
 48: {'sound': '—', 'told': "Sous le buffet, ils attendent ; le bruit s'en va ; Pacha : « Reviens, on continue ! »", 'read': [('Ratou est caché.', 'new')], 'q': 'Où les rats se cachent-ils ?', 'qtype': 'literal'},
 49: {'sound': 'b', 'told': 'Un deuxième bruit ; Ratou dit au revoir : « Chez moi, je mange tranquille. » « bonsoir » : /b/.', 'read': [('Ratou a une cabane.', 'new')], 'q': 'Pourquoi Ratou rentre-t-il chez lui ?', 'qtype': 'inference'},
 50: {'sound': '—', 'told': 'Dans sa cabane, Ratou dîne de graines, sans peur ; au château, Pacha guette la porte.', 'read': [('Ratou a dîné.', 'new')], 'q': 'Qui dîne tranquille ?', 'qtype': 'literal'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Ratou a lu.', 'episodes': [41], 'note': 'La lettre ; la cabane dans la neige.'},
 {'caption': 'Ratou a chanté pour Pacha.', 'episodes': [43], 'note': 'Le petit repas ; Pacha fait la moue.'},
 {'caption': 'Pacha a un pantalon.', 'episodes': [44], 'note': 'Le départ ; Pacha chic, Ratou en sabots.'},
 {'caption': 'Ratou est sur le canapé.', 'episodes': [45, 46], 'note': 'La cuisine du château, le tapis du festin.'},
 {'caption': 'Ratou a couru sur le chemin.', 'episodes': [47], 'note': "Toc ! La porte s'entrouvre."},
 {'caption': 'Ratou est caché.', 'episodes': [48, 49], 'note': 'Sous le buffet ; Ratou dit au revoir.'},
 {'caption': 'Ratou a dîné.', 'episodes': [50], 'note': 'La cabane, la bougie, Ratou tranquille.'},
]

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
