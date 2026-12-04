# -*- coding: utf-8 -*-
"""Fable 2 — « La Cigale et la Fourmi »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 2             # writes assets/fables/cigale-fourmi/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 2 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 2 --preview   # + screenshots of every page as the album shows it

Characters to draw: Nina, Fifi (+ Paillette and the path's friends as witnesses, from kit.py). Setting: la prairie l'été (11-14), puis la forêt à l'automne (15-20)
(painted habitat « forest »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f02_cigale_fourmi.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'cigale-fourmi'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f02_cigale_fourmi.py ALBUM_PLAN):
#   1. L'été : Nina sur une fleur, Momo dans sa barque, Fifi et sa graine.
#   2. Fifi demande de l'aide ; Nina rit, les ailes en éventail.
#   3. La fête finie, l'automne dans la forêt ; Sami salue Fifi.
#   4. Le vent, Fifi et la dernière graine ; Nina chante.
#   5. La maison de Fifi pleine ; Nono et son nid.
#   6. Les flocons ; Nina grelotte ; Rémi les pattes dans la neige.
#   7. La porte de Fifi se ferme ; Nina danse dans la neige.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
