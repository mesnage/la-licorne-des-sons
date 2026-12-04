# -*- coding: utf-8 -*-
"""Fable 7 — « Le Chêne et le Roseau »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 7             # writes assets/fables/chene-roseau/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 7 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 7 --preview   # + screenshots of every page as the album shows it

Characters to draw: le Chêne, le Roseau (+ Paillette and the path's friends as witnesses, from kit.py). Setting: le bord de la rivière, près du village
(painted habitat « beach »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f07_chene_roseau.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'chene-roseau'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f07_chene_roseau.py ALBUM_PLAN):
#   1. Le chêne immense, le roseau minuscule.
#   2. Le chêne parle ; pique-nique.
#   3. Ciel lourd, nuages.
#   4. La tempête se lève.
#   5. Le roseau plié, le chêne raide.
#   6. Le chêne couché.
#   7. Le roseau debout ; le petit gland.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
