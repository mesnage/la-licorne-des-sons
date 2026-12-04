# -*- coding: utf-8 -*-
"""Fable 4 — « Le Lion et le Rat »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 4             # writes assets/fables/lion-rat/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 4 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 4 --preview   # + screenshots of every page as the album shows it

Characters to draw: le lion, Ratou (+ Paillette and the path's friends as witnesses, from kit.py). Setting: la rivière de la jungle
(painted habitat « jungle »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f04_lion_rat.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'lion-rat'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f04_lion_rat.py ALBUM_PLAN):
#   1. Ratou sur le nez du lion endormi.
#   2. La grosse patte ; Ratou supplie.
#   3. Le lion rit ; Ratou s'enfuit ; le filet caché.
#   4. Le lion dans le filet ; Ratou accourt.
#   5. Le lion couché, Ratou tout près.
#   6. Ratou ronge ; le premier trou.
#   7. Le lion libre, Ratou sur sa tête ; la dune.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
