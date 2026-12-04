# -*- coding: utf-8 -*-
"""Fable 10 — « La Grenouille qui veut se faire aussi grosse que le Bœuf »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 10             # writes assets/fables/grenouille-boeuf/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 10 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 10 --preview   # + screenshots of every page as the album shows it

Characters to draw: la grenouille, le bœuf (+ Paillette and the path's friends as witnesses, from kit.py). Setting: l'étang de la prairie, puis le château
(painted habitat « meadow »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f10_grenouille_boeuf.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'grenouille-boeuf'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f10_grenouille_boeuf.py ALBUM_PLAN):
#   1. L'étang, le bœuf immense dans le pré.
#   2. La grenouille se dresse sur la pointe des pattes.
#   3. Elle gonfle ; sa sœur secoue la tête.
#   4. Ronde comme une balle ; les grenouilles chantent.
#   5. Pfffuit ! le ballon dans le ciel.
#   6. Retour dans l'étang ; Lili et Lola applaudissent.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
