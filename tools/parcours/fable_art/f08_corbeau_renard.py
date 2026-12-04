# -*- coding: utf-8 -*-
"""Fable 8 — « Le Corbeau et le Renard »: the album's pictures.

    python3 tools/parcours/fable_art 8             # writes assets/fables/corbeau-renard/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 8 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 8 --preview   # + screenshots of every page as the album shows it

Characters drawn here: the crow (`crow`) and Maître Renard (`kit.fox`: first drawn here, in kit.py since team step I,
the same fox in fables 6, 8 and 9). Witness: Paillette (kit). Props: the cheese, the
farm's window, a tall tree with a long branch to perch on, music notes, the Grand Livre's page (kit). Background: the
painted forest (kit.BACKGROUNDS['forest'], already in the offline list: no new file). Same style and limits as kit.py:
flat fills, soft outline at 30 %, pink cheeks, round eyes; path / ellipse / circle / rect only; no text.
"""
import math

from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, background, soft, shadow, eye, paillette, momo, sparkle, tufts, book_page, INK, BLUSH

SLUG = 'corbeau-renard'
_D = 'assets/fables/' + SLUG + '/'

# ───────────────────────────── Maître Renard, the fox ─────────────────────────────


# ───────────────────────────── the crow ─────────────────────────────
CROW, CROW_D, CROW_L, BEAK = '#2f3646', '#171b26', '#56617a', '#8a8f9c'


def crow(pose='perch', cheese_in_beak=False):
    """The crow. Origin: his feet (on the branch), facing right.
    perch, fly (wings up), proud (chest puffed, eyes closed), sing (beak wide open), sad (head down)."""
    head_y, head_x, tilt = -96, 34, 0
    if pose == 'sing':
        head_x, head_y, tilt = 28, -104, -28
    if pose == 'sad':
        head_x, head_y, tilt = 40, -78, 26
    if pose == 'proud':
        tilt = -14
    feet = (f'<path d="M-6-14l-4 16M-6-4l-12 8M-6-4l6 10M14-14l-2 16M14-4l-10 8M14-4l8 10" stroke="#4a4f5c" '
            'stroke-width="5" stroke-linecap="round" fill="none"/>')
    if pose == 'fly':
        body = (f'<path d="M-20-70C-60-130-120-150-150-130C-120-120-90-96-60-70Z" fill="{CROW}" {soft(CROW_D)}/>'
                f'<path d="M-30-80C-80-120-120-128-136-120" stroke="{CROW_L}" stroke-width="6" fill="none" stroke-linecap="round"/>'
                f'<path d="M-40-50C-70-44-100-30-116-14C-96-14-70-26-36-36Z" fill="{CROW}" {soft(CROW_D)}/>'
                f'<ellipse cx="0" cy="-56" rx="54" ry="28" fill="{CROW}" {soft(CROW_D)} transform="rotate(-10 0 -56)"/>'
                f'<path d="M10-70C40-140 100-170 140-160C110-140 80-110 50-70Z" fill="{CROW}" {soft(CROW_D)}/>'
                f'<path d="M24-84C56-130 96-150 126-152" stroke="{CROW_L}" stroke-width="6" fill="none" stroke-linecap="round"/>')
        head_x, head_y = 58, -76
    else:
        puff = 1.15 if pose == 'proud' else 1.0
        body = (f'<path d="M-30-40C-60-30-96-14-110-2C-96 6-70-6-30-22Z" fill="{CROW}" {soft(CROW_D)}/>'
                f'<path d="M-30-34C-64-20-90-6-104 4" stroke="{CROW_L}" stroke-width="4" fill="none" stroke-linecap="round"/>'
                f'<ellipse cx="0" cy="-48" rx="{46 * puff:g}" ry="{38 * puff:g}" fill="{CROW}" {soft(CROW_D)} transform="rotate(-18 0 -48)"/>'
                f'<ellipse cx="14" cy="-42" rx="{24 * puff:g}" ry="{26 * puff:g}" fill="{CROW_L}" opacity=".55"/>'
                f'<ellipse cx="-14" cy="-50" rx="34" ry="22" fill="{CROW}" {soft(CROW_D)} transform="rotate(-24 -14 -50)"/>'
                f'<path d="M-40-40C-24-56-4-62 16-60" stroke="{CROW_L}" stroke-width="5" fill="none" stroke-linecap="round"/>')
        if pose == 'proud':   # puffed feathers
            body += ''.join(f'<path d="M{px} {py}l-8-10" stroke="{CROW_L}" stroke-width="4" stroke-linecap="round"/>' for px, py in ((-30, -86), (-12, -94), (8, -96)))
    hx, hy = head_x, head_y
    if pose == 'sing':
        beak = (f'<path d="M{hx + 14} {hy - 14}L{hx + 72} {hy - 36}L{hx + 26} {hy + 4}Z" fill="{BEAK}" {soft("#3a3d46")}/>'
                f'<path d="M{hx + 18} {hy + 8}L{hx + 66} {hy + 28}L{hx + 14} {hy + 22}Z" fill="{BEAK}" {soft("#3a3d46")}/>'
                f'<path d="M{hx + 22} {hy + 2}L{hx + 62} {hy - 24}L{hx + 60} {hy + 20}Z" fill="#c4505a"/>'
                f'<path d="M{hx + 30} {hy + 4}L{hx + 54} {hy - 6}L{hx + 52} {hy + 12}Z" fill="#f08c96"/>')
        eyes = eye(hx + 8, hy - 8, 6, happy=True).replace(INK, '#fff')
    else:
        beak = (f'<path d="M{hx + 18} {hy - 6}Q{hx + 46} {hy - 4} {hx + 64} {hy + 6}Q{hx + 44} {hy + 12} {hx + 18} {hy + 10}Z" fill="{BEAK}" {soft("#3a3d46")}/>'
                f'<path d="M{hx + 22} {hy - 2}q20 0 34 6" stroke="#b9bcc5" stroke-width="3" fill="none" stroke-linecap="round"/>')
        if pose in ('proud', 'sad'):
            eyes = eye(hx + 10, hy - 8, 6, happy=pose == 'proud', closed=pose == 'sad').replace(INK, '#fff')
        else:
            eyes = (f'<circle cx="{hx + 10}" cy="{hy - 8}" r="10" fill="#fff"/>' + eye(hx + 12, hy - 8, 6))
    head = (f'<g transform="rotate({tilt} {hx} {hy})"><circle cx="{hx}" cy="{hy}" r="30" fill="{CROW}" {soft(CROW_D)}/>'
            f'<path d="M{hx - 14} {hy - 26}q6-14 16-8q2-12 12-6" fill="{CROW}" {soft(CROW_D)}/>'
            + beak + eyes + f'<ellipse cx="{hx + 2}" cy="{hy + 10}" rx="7" ry="5" fill="{BLUSH}" opacity=".8"/>')
    if pose == 'sad':
        head += f'<path d="M{hx + 18} {hy + 2}q-4 10 0 14q4-4 0-14z" fill="#9ad6f0"/>'
    if cheese_in_beak and pose != 'sing':
        head += cheese(hx + 50, hy + 10, .55, rot=8)
    head += '</g>'
    return (feet if pose != 'fly' else '') + body + head


# ───────────────────────────── props ─────────────────────────────
def cheese(x, y, s=1.0, rot=0):
    return g('<path d="M-46 14L46 14L46-10L-46 -26Z" fill="#e9b230" stroke="#c9922a" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/>'
             '<path d="M-46-26L46-10L30-34Z" fill="#f7d35b" stroke="#c9922a" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/>'
             '<circle cx="-14" cy="0" r="7" fill="#d29a22"/><circle cx="22" cy="4" r="5" fill="#d29a22"/><circle cx="4" cy="-22" r="4" fill="#e2b23a"/>'
             '<circle cx="34" cy="-4" r="4" fill="#d29a22"/>', x, y, s, rot=rot)


def farm(x, y, s=1.0, with_cheese=True):
    """A little farmhouse with a window; a cheese cools on the sill."""
    out = (shadow(170, 18, op=.16)
           + '<rect x="-160" y="-230" width="320" height="230" fill="#f3e2c4" stroke="#b89a6a" stroke-opacity=".35" stroke-width="4"/>'
           + '<path d="M-190-226L0-360L190-226Z" fill="#c0583c" stroke="#8a3a26" stroke-opacity=".35" stroke-width="4" stroke-linejoin="round"/>'
           + '<path d="M-150-246L0-342L150-246" fill="none" stroke="#d9785a" stroke-width="8" stroke-linecap="round"/>'
           + '<rect x="70" y="-130" width="60" height="130" rx="6" fill="#9a6a44"/><circle cx="118" cy="-62" r="5" fill="#f6d36b"/>'
           + '<rect x="-120" y="-170" width="140" height="110" rx="8" fill="#9fd3ef" stroke="#8a5a3c" stroke-width="10"/>'
           + '<path d="M-50-170v110M-120-115h140" stroke="#8a5a3c" stroke-width="6"/>'
           + '<rect x="-132" y="-62" width="164" height="16" rx="6" fill="#8a5a3c"/>'
           + '<path d="M-118-166C-100-150-96-120-110-64L-120-64Z" fill="#f4b6c2"/><path d="M18-166C0-150-4-120 10-64L18-64Z" fill="#f4b6c2"/>'
           + ''.join(f'<circle cx="{fx}" cy="-36" r="9" fill="{c}"/>' for fx, c in ((-140, '#f06d8a'), (-118, '#f6c94f'), (40, '#f06d8a'), (62, '#9b7ed6'))))
    if with_cheese:
        out += cheese(-50, -84, .8)
    return g(out, x, y, s)


def perch_tree(x, y, s=1.0):
    """A tall forest tree with one long branch to the right (its tip at about (200, -470) × s)."""
    blobs = [(-60, -560, 110, '#4f8a43'), (60, -590, 120, '#5c9a4c'), (-10, -660, 110, '#6aa955'), (-120, -630, 80, '#5c9a4c'),
             (120, -660, 80, '#78b25f'), (10, -720, 70, '#8fc46f')]
    canopy = ''.join(f'<circle cx="{bx}" cy="{by}" r="{r + 5}" fill="#3f7236" opacity=".35"/>' for bx, by, r, c in blobs)
    canopy += ''.join(f'<circle cx="{bx}" cy="{by}" r="{r}" fill="{c}"/>' for bx, by, r, c in blobs)
    canopy += ''.join(f'<circle cx="{bx + r * math.cos(a):.0f}" cy="{by + r * math.sin(a):.0f}" r="{r * .28:.0f}" fill="{c}"/>'
                      for bx, by, r, c in blobs for a in (k * .9 + bx * .01 for k in range(7)))
    canopy += ''.join(f'<circle cx="{bx}" cy="{by}" r="{r}" fill="#a8d483" opacity=".7"/>' for bx, by, r in ((-40, -690, 12), (60, -650, 10), (-100, -600, 9)))
    trunk = ('<path d="M-44 0C-30-120-34-300-40-520L30-520C26-300 30-120 44 0Z" fill="#8b6a4b" stroke="#5e4630" stroke-opacity=".35" stroke-width="3"/>'
             '<path d="M-10-120c6-30 4-60-2-80M8-300c4-30 2-60-4-90" stroke="#6e5238" stroke-width="5" fill="none" stroke-linecap="round"/>'
             '<path d="M-60 0q-30-4-36 6h192q-6-10-36-6z" fill="#7a5c40"/>')
    branch = ('<path d="M20-440C80-450 150-468 230-470" stroke="#8b6a4b" stroke-width="22" stroke-linecap="round" fill="none"/>'
              '<path d="M150-466c10-20 30-30 50-30M190-470c14 10 26 24 30 40" stroke="#8b6a4b" stroke-width="8" stroke-linecap="round" fill="none"/>'
              + ''.join(f'<ellipse cx="{lx}" cy="{ly}" rx="16" ry="9" fill="#6aa955" transform="rotate({a} {lx} {ly})"/>' for lx, ly, a in ((208, -500, -20), (224, -434, 60), (240, -472, 0))))
    return g(shadow(130, 18, op=.16) + trunk + branch + canopy, x, y, s)


def note(x, y, s=1.0, c='#fff3b0'):
    """A music note, drawn (no font)."""
    return g(f'<ellipse cx="0" cy="0" rx="11" ry="8" fill="{c}" transform="rotate(-20)"/><path d="M9-3V-44l18 8" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', x, y, s)


def croak(x, y, s=1.0):
    """The crow's croak: three wobbly sound waves (his voice is « acide comme un citron »)."""
    wave = lambda r: (f'<path d="M0 {-r}l{r * .25:.0f} {r * .25:.0f}l{-r * .1:.0f} {r * .25:.0f}l{r * .2:.0f} {r * .25:.0f}'
                      f'l{-r * .1:.0f} {r * .25:.0f}l{r * .15:.0f} {r * .25:.0f}l{-r * .2:.0f} {r * .25:.0f}l{r * .1:.0f} {r * .25:.0f}l{-r * .3:.0f} {r * .25:.0f}" '
                      'stroke="#fff6c4" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>')
    return g(g(wave(30), 0, 0) + g(wave(50), 30, 0) + g(wave(70), 62, 0), x, y, s)


def bushes(x, y, s=1.0):
    return g(''.join(f'<circle cx="{bx}" cy="{by}" r="{r}" fill="{c}"/>' for bx, by, r, c in
                     ((-60, -30, 50, '#4f8a43'), (0, -50, 60, '#5c9a4c'), (60, -30, 48, '#6aa955'), (-20, -20, 40, '#78b25f'), (40, -14, 36, '#5c9a4c'))), x, y, s)


# ─────────────────────────────── the pages ───────────────────────────────
TREE_X = 330          # where the big tree stands on pages 2-7 (its branch reaches to about x = 330 + 230 × s)

PAGES = {
    # 71-72 Maître Renard sniffs for food in the forest; the farm's window with the cheese, far away
    'p1': page(farm(930, 640, .62) + book_page(1060, 860, .8, rot=8)
               + g(fox('walk'), 470, 840, 1.45) + tufts(470, 845, 300, 3) + paillette(150, 860, 1.05) + tufts(150, 865, 160, 4)),
    # 73-74 the crow, the cheese in his beak, on the branch at the top of the tree
    'p2': page(perch_tree(TREE_X, 900, 1.2) + g(crow('perch', cheese_in_beak=True), TREE_X + 196, 336, 1.5)
               + farm(1030, 760, .42, with_cheese=False)
               + '<path d="M990 640C930 470 800 300 640 290" stroke="#fffbe0" stroke-width="7" fill="none" stroke-dasharray="2 18" stroke-linecap="round" opacity=".9"/>'
               + sparkle(760, 250, 1.2) + sparkle(880, 380, .8)),
    # 75 the fox arrives at the foot of the tree, nose in the air; Paillette hides behind a bush
    'p3': page(perch_tree(TREE_X, 900, 1.2) + g(crow('perch', cheese_in_beak=True), TREE_X + 196, 336, 1.5)
               + g(fox('sit'), 660, 860, 1.4) + tufts(660, 865, 240, 5)
               + bushes(1040, 880, 1.3) + paillette(1110, 820, .9, flip=True) + bushes(1000, 900, .9)),
    # 76-77 the fox flatters, a paw on his heart; the crow puffs up his feathers
    'p4': page(perch_tree(TREE_X, 900, 1.2) + g(crow('proud', cheese_in_beak=True), TREE_X + 196, 336, 1.5)
               + g(fox('bow'), 700, 870, 1.45) + tufts(700, 875, 220, 6) + sparkle(560, 230, 1.0) + sparkle(470, 300, .7)
               + bushes(1080, 900, 1.1) + paillette(1120, 860, .8, flip=True)),
    # 78 the beak wide open: « Croa ! »; Paillette covers her ears (she turns away)
    'p5': page(perch_tree(TREE_X, 900, 1.2) + g(crow('sing'), TREE_X + 196, 336, 1.5) + croak(TREE_X + 330, 150, 1.6)
               + cheese(TREE_X + 290, 440, .5, rot=30)
               + g(fox('catch'), 700, 870, 1.45) + tufts(700, 875, 240, 7) + paillette(1080, 870, 1.0, flip=True) + tufts(1080, 875, 160, 8)),
    # 79 the cheese falls into the fox's open mouth
    'p6': page(perch_tree(TREE_X, 900, 1.2) + g(crow('sing'), TREE_X + 196, 336, 1.5)
               + cheese(700, 470, 1.0, rot=-24) + '<path d="M640 360q-10 40 6 80M700 330q-6 50 4 100M760 360q4 40-4 80" stroke="#fff" stroke-opacity=".8" stroke-width="6" fill="none" stroke-linecap="round"/>'
               + g(fox('catch'), 640, 880, 1.5) + tufts(640, 885, 260, 9) + paillette(1090, 880, .95, flip=True) + tufts(1090, 885, 160, 10)),
    # 80 the crow, ashamed, on his branch; the fox goes off smugly; Paillette comforts the crow
    'p7': page(perch_tree(TREE_X, 900, 1.2) + g(crow('sad'), TREE_X + 196, 336, 1.5)
               + g(fox('walk', mood='smug'), 930, 860, 1.15) + tufts(1000, 865, 260, 11)
               + paillette(560, 880, 1.1, flip=True) + tufts(560, 885, 200, 12)),
    # the cast, for the cover: the crow with the cheese on a branch, the fox looking up at him
    'cast': page(perch_tree(250, 900, 1.2) + g(crow('perch', cheese_in_beak=True), 250 + 196, 336, 1.5)
                 + g(fox('sit'), 580, 860, 1.6) + tufts(580, 865, 300, 13)),
}

ART = {
    # the part of the cover the map's chapter card shows (360:260)
    'thumb': (120, 150, 1080, 843),
    'cover': {'bg': 'assets/storybook/forest.webp', 'x': 40, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/forest.webp', 'x': 62, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/forest.webp', 'x': 30, 'fg': _D + 'p2.svg'},
        'p3': {'bg': 'assets/storybook/forest.webp', 'x': 34, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/forest.webp', 'x': 38, 'fg': _D + 'p4.svg'},
        'p5': {'bg': 'assets/storybook/forest.webp', 'x': 42, 'fg': _D + 'p5.svg'},
        'p6': {'bg': 'assets/storybook/forest.webp', 'x': 46, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/forest.webp', 'x': 70, 'fg': _D + 'p7.svg'},
    },
}
