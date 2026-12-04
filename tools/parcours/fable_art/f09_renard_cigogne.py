# -*- coding: utf-8 -*-
"""Fable 9 — « Le Renard et la Cigogne »: the album's pictures. SKELETON: to be drawn (WRITER-GUIDE.md, « Les images »).

    python3 tools/parcours/fable_art 9             # writes assets/fables/renard-cigogne/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 9 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 9 --preview   # + screenshots of every page as the album shows it

Characters to draw: Maître Renard, la cigogne (+ Paillette and the path's friends as witnesses, from kit.py). Setting: la maison (la chambre des peluches, salle à manger)
(painted habitat « peluches »: kit.BACKGROUNDS). PAGES ids must be the `art` ids of ALBUM['pages'] in
fables/f09_renard_cigogne.py, plus `cast` for the cover. Same style and limits as f01_lievre_tortue.py and kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import page, background  # noqa: F401

SLUG = 'renard-cigogne'
_D = 'assets/fables/' + SLUG + '/'

# The bible's illustration notes (fables/f09_renard_cigogne.py ALBUM_PLAN):
#   1. La table du renard, le feu.
#   2. Toc, toc : le bec sur le plat.
#   3. L'invitation.
#   4. Le vase au long cou.
#   5. Le museau coincé.
#   6. Le renard rentre, honteux.
#   7. La table du lendemain, les deux amis.
PAGES = {}      # {'p1': page(...), …, 'cast': page(...)}
ART = None       # {'cover': {'bg': …, 'x': 40, 'fg': _D + 'cast.svg'}, 'pages': {'p1': {'bg': …, 'x': 50, 'fg': _D + 'p1.svg'}, …}}
