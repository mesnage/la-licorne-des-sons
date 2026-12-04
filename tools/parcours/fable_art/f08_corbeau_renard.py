# -*- coding: utf-8 -*-
"""Fable 8 — « Le Corbeau et le Renard »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 8             # writes assets/fables/corbeau-renard/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 8 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 8 --preview   # + screenshots of every page as the album shows it

Characters to draw: le corbeau, Maître Renard (+ Paillette and the path's friends as witnesses, from kit.py). Setting: la forêt
(painted habitat « forest »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f08_corbeau_renard.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'corbeau-renard'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f08_corbeau_renard.py ALBUM_PLAN):
#   1. Le corbeau et le fromage, en haut de l'arbre.
#   2. Le renard arrive.
#   3. Le renard flatte, la patte sur le cœur.
#   4. Le bec grand ouvert.
#   5. Le fromage tombe dans la gueule du renard.
#   6. Le corbeau honteux ; le renard s'en va.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
