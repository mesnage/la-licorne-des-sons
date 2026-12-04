# -*- coding: utf-8 -*-
"""Fable 5 — « Le Rat de ville et le Rat des champs »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 5             # writes assets/fables/rat-ville-champs/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 5 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 5 --preview   # + screenshots of every page as the album shows it

Characters to draw: Ratou, Pacha (+ Paillette and the path's friends as witnesses, from kit.py). Setting: la montagne (la cabane de Ratou), puis le château
(painted habitat « ice »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f05_rat_ville_champs.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'rat-ville-champs'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f05_rat_ville_champs.py ALBUM_PLAN):
#   1. La lettre ; la cabane dans la neige.
#   2. Le petit repas ; Pacha fait la moue.
#   3. Le départ ; Pacha chic, Ratou en sabots.
#   4. La cuisine du château, le tapis du festin.
#   5. Toc ! La porte s'entrouvre.
#   6. Sous le buffet ; Ratou dit au revoir.
#   7. La cabane, la bougie, Ratou tranquille.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
