# -*- coding: utf-8 -*-
"""Fable 6 — « Le Renard et les Raisins »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 6             # writes assets/fables/renard-raisins/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 6 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 6 --preview   # + screenshots of every page as the album shows it

Characters to draw: Maître Renard (+ Paillette and the path's friends as witnesses, from kit.py). Setting: de la montagne au village de la plage
(painted habitat « beach »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f06_renard_raisins.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'renard-raisins'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f06_renard_raisins.py ALBUM_PLAN):
#   1. La treille, très haut ; le renard en plein saut.
#   2. Le jardin, les sauts.
#   3. Le seau qui glisse.
#   4. Le nez en l'air, il s'en va.
#   5. Le renard et Margot.
#   6. Paillette goûte un grain : il est sucré.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
