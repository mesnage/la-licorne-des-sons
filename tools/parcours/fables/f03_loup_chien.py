# -*- coding: utf-8 -*-
"""Fable 3 — « Le Loup et le Chien » (missions 21-30). SKELETON: to be written (WRITER-GUIDE.md).

Bible: /home/claude/fables/BIBLE.md § 3. Until EPISODES is filled, missions 21-30 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f03_loup_chien.py and assets/fables/loup-chien/. Check: python3 tools/parcours/fables check 3.

Brief copied from the bible (French, as written there):

**Personnages.** **Loulou le loup** (lisible en M22) : maigre, affamé, libre. **Filou le chien** (lisible en M22) :
gros, brillant, poli, nourri par un maître. *Témoins :* Paillette, Momo, Lulu (le jeu « Lulu ou Loulou ? » de la
mission u/ou), Nina la cigale (sur le mur), le cheval de la ferme, Papa et Papi Ours. *Lien :* l'hiver de la fable 2
continue. « loup » est lisible en M53 et « chien » en M95 : ils restent racontés. **Pourquoi des prénoms neufs :**
aucun prénom lu en 21-30 ne convient ; Loulou et Filou passent `available_day` en M22 et la mission 23 contraste
u/ou (« Lulu ou Loulou ? »). Léon, le loup gentil de la couche Paillette, n'apparaît pas dans la couche Fables.
**Fin.** Fidèle : le loup voit la marque du collier, refuse et repart. Adouci : « le poil usé » au lieu du cou pelé
; pas de bâton ni de maître menaçant. **Question ouverte.** « Toi, tu aurais choisi la soupe chaude ou la forêt ?
Pourquoi Loulou repart-il ? » **Original (parents, à vérifier).** Livre I, fable 5 ; chute : « Cela dit, maître Loup
s'enfuit, et court encor. »
"""

FABLE = dict(
    id='loup-chien', n=3, title='Le Loup et le Chien', days=(21, 30), habitat='forest', unlock=30,
    settings='la forêt en hiver, puis la rivière',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('Loulou', 'M', 'le loup', 22, 'loup', 53),
          ('Filou', 'M', 'le chien', 22, 'chien', 95)],
    book='Livre I, fable 5',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'os': 15, 'soupe': 33, 'niche': 33, 'cou': 45, 'libre': 51, 'loup': 53, 'gros': 57, 'collier': 82, 'chien': 95},
    status='skeleton',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 21: {'sound': 'ch', 'told': "L'hiver : Loulou le loup, tout maigre, cherche à manger dans la neige ; Momo marche et voit ses traces. « chut » : /ch/.", 'read': [('Momo a marché.', 'kept')], 'q': 'Pourquoi Loulou est-il si maigre ?', 'qtype': 'inference'},
 22: {'sound': 'ou', 'told': 'Loulou rencontre Filou le chien, gros et brillant, qui court après un chou tombé du jardin. « loup » : /ou/.', 'read': [('Le chou a roulé.', 'kept')], 'q': 'Qui Loulou rencontre-t-il ?', 'qtype': 'literal'},
 23: {'sound': '—', 'told': 'Filou raconte sa vie : la soupe, la niche, le coussin ; Lulu crie « Loulou ! », on entend « Lulu ! », et tout le monde rit.', 'read': [('Lulu a roulé sur le chou.', 'kept')], 'q': "Qu'a Filou pour manger ?", 'qtype': 'literal'},
 24: {'sound': 'et/est', 'told': "Filou montre le chou du maître : « Le chou est mou, c'est bon dans la soupe ! » Loulou en rêve.", 'read': [('Le chou est mou.', 'kept')], 'q': 'Pourquoi Loulou rêve-t-il de soupe ?', 'qtype': 'inference'},
 25: {'sound': '—', 'told': '« Viens chez mon maître : à manger tous les jours ! » Nina la cigale, sur le mur, écoute ; Lulu lit le panneau de la ferme.', 'read': [('Nina est sur le mur.', 'kept'), ('Lulu a lu et relu.', 'kept')], 'q': 'Que propose Filou à Loulou ?', 'qtype': 'literal'},
 26: {'sound': 'v', 'told': 'En route vers la ferme : le cheval lave un vélo ; Loulou voit Filou trottiner devant lui. « vélo » : /v/.', 'read': [('Le cheval a lavé le vélo.', 'kept'), ('Loulou a vu Filou.', 'new')], 'q': 'Où vont Loulou et Filou ?', 'qtype': 'literal'},
 27: {'sound': '—', 'told': "Près de la ferme, Loulou voit le cou de Filou : le poil est usé. « Ce n'est rien : c'est mon collier. On m'attache. »", 'read': [('Momo a roulé.', 'kept')], 'q': 'Pourquoi le poil de Filou est-il usé ?', 'qtype': 'inference'},
 28: {'sound': 'livre', 'told': '« Attaché ? Alors garde ta soupe ! » Loulou fait demi-tour et court vers sa forêt ; Filou rentre dans sa niche.', 'read': [('Le chou est mou et salé.', 'kept'), ('Il est fini !', 'kept')], 'q': 'Que choisit Loulou ?', 'qtype': 'inference'},
 29: {'sound': 'p', 'told': "Loulou court, maigre mais libre, jusqu'à la rivière ; Papa Ours rate un poisson et rit avec lui. « plouf » : /p/.", 'read': [('Papa a loupé !', 'kept'), ('Loulou a filé !', 'new')], 'q': 'Où court Loulou ?', 'qtype': 'literal'},
 30: {'sound': '—', 'told': 'Le soir, Loulou chante à la lune ; dans sa niche, Filou dort au chaud. Papi Ours ferme son livre : chacun sa vie.', 'read': [('Papi a lu.', 'kept')], 'q': 'Qui dort au chaud ?', 'qtype': 'literal'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Momo a marché.', 'episodes': [21], 'note': 'Loulou maigre dans la neige, des traces ; Momo au loin.'},
 {'caption': 'Le chou a roulé.', 'episodes': [22, 23], 'note': 'Filou court après le chou ; Loulou le regarde.'},
 {'caption': 'Le chou est mou.', 'episodes': [24, 25], 'note': 'La ferme au loin, la soupe qui fume ; Nina sur le mur.'},
 {'caption': 'Loulou a vu Filou.', 'episodes': [26], 'note': 'Sur le chemin, le cheval et le vélo ; les deux amis.'},
 {'caption': 'Il est fini !', 'episodes': [27, 28], 'note': 'Le collier ; Loulou fait demi-tour.'},
 {'caption': 'Loulou a filé !', 'episodes': [29], 'note': 'Loulou court au bord de la rivière.'},
 {'caption': 'Papi a lu.', 'episodes': [30], 'note': 'La lune ; Loulou chante ; Filou dort dans sa niche.'},
]

# ─── to write (same schema as f01_lievre_tortue.py; WRITER-GUIDE.md) ───
EPISODES = {}       # {mission: dict(title, hook, frame, story, coda (NEW days), q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
LATER = {}          # {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
ALBUM = None        # dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end)
ORIGINAL = None     # dict(source, text, moral, checked): La Fontaine's text, verified on a public-domain edition
HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
