# -*- coding: utf-8 -*-
"""Fable 3 — « Le Loup et le Chien »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 3             # writes assets/fables/loup-chien/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 3 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 3 --preview   # + screenshots of every page as the album shows it

Characters to draw: Loulou, Filou (+ Paillette and the path's friends as witnesses, from kit.py). Setting: la forêt en hiver, puis la rivière
(painted habitat « forest »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f03_loup_chien.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'loup-chien'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f03_loup_chien.py ALBUM_PLAN):
#   1. Loulou maigre dans la neige, des traces ; Momo au loin.
#   2. Filou court après le chou ; Loulou le regarde.
#   3. La ferme au loin, la soupe qui fume ; Nina sur le mur.
#   4. Sur le chemin, le cheval et le vélo ; les deux amis.
#   5. Le collier ; Loulou fait demi-tour.
#   6. Loulou court au bord de la rivière.
#   7. La lune ; Loulou chante ; Filou dort dans sa niche.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
