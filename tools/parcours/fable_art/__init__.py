# -*- coding: utf-8 -*-
"""The album pictures of the fables: one art module per fable (f01_lievre_tortue.py … f10_grenouille_boeuf.py) over
the shared kit (kit.py: character kits, witnesses, scenery, the painted habitats as backgrounds).

    python3 tools/parcours/fable_art                    # writes the SVGs of every fable that has pictures
    python3 tools/parcours/fable_art 3 [--thumbs] [--preview] [--browser-path /usr/bin/google-chrome]

Each module: SLUG (= the fable's id, its folder assets/fables/<SLUG>/), PAGES {id: svg} (one per album page and
`cast` for the cover), ART {'cover': {bg, x, fg}, 'pages': {id: {bg, x, fg}}} (which painting under which drawing).
build_runtime.py copies ART into content.chapters[n-1].art; js/parcours/fables.js shows it in the album, the library
and the map (the cover's thumbnail, `thumbs()`, made by --thumbs). Development tool: the game never loads Python.
"""
import importlib, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
MODULES = [importlib.import_module(__name__ + '.' + f[:-3]) for f in sorted(os.listdir(HERE)) if re.fullmatch(r'f\d\d_\w+\.py', f)]
BY_N = {int(m.__name__.split('.')[-1][1:3]): m for m in MODULES}


def folder(n):
    return os.path.join(ROOT, 'assets', 'fables', BY_N[n].SLUG)


def thumbs(n):
    """The map's thumbnail of fable n's cover (a chapter still asleep shows its habitat's grey thumbnail instead: the
    cover is a surprise, and the offline list stays under 6 MB)."""
    return ['assets/fables/' + BY_N[n].SLUG + '/vignette.webp']


def write(n):
    """Writes fable n's SVGs into assets/fables/<slug>/; returns their names."""
    m = BY_N[n]
    if not m.PAGES:
        return []
    out = folder(n)
    os.makedirs(out, exist_ok=True)
    for name, svg in m.PAGES.items():
        with open(os.path.join(out, name + '.svg'), 'w', encoding='utf-8') as f:
            f.write(svg)
    return sorted(m.PAGES)
