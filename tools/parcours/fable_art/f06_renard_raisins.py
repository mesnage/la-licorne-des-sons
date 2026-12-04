# -*- coding: utf-8 -*-
"""Fable 6 — « Le Renard et les Raisins »: the album's pictures.

    python3 tools/parcours/fable_art 6             # writes assets/fables/renard-raisins/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 6 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 6 --preview   # + screenshots of every page as the album shows it

Character: Maître Renard, `kit.fox()`: the same fox as fables 8 and 9 (team step I replaced this module's first fox and
added the « jump » and « fallen » poses to the kit's). Witnesses: Paillette and Momo (kit.py), a sleeping cat, three
mice (`kit.rat()`, like Ratou), Margot the gull. The garden
with its vine arbour (« la treille ») is drawn over the painted beach (habitat « beach », already offline).
Flat fills, soft outline, path / ellipse / circle / rect only; no text, no licensed character.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, soft, shadow, eye, INK, BLUSH, paillette, momo, sparkle, tufts, zzz
from .kit import rat, MOUSE, fox   # Maître Renard and the mice: the shared kit (the same fox as fables 8 and 9)

SLUG = 'renard-raisins'
_D = 'assets/fables/' + SLUG + '/'


# ───────────────────────────── scenery of this fable ─────────────────────────────
def grapes(x, y, s=1.0, ripe=True):
    c1, c2 = ('#7b4a8f', '#93609f') if ripe else ('#9cc16a', '#b6d77a')
    rows = [(0, 0, 4), (6, 22, 3), (0, 44, 3), (6, 66, 2), (10, 86, 1)]
    out = '<path d="M14-30q0-16 10-22" stroke="#6b4a2c" stroke-width="5" fill="none" stroke-linecap="round"/>'
    out += '<path d="M24-50q30-20 50 4q-20 20-50-4z" fill="#6aa955"/>'
    for ox, oy, n in rows:
        for i in range(n):
            cx = ox + (i - (n - 1) / 2) * 22 + 12
            out += f'<circle cx="{cx:g}" cy="{oy - 10}" r="12" fill="{c1 if (i + oy // 22) % 2 else c2}"/><circle cx="{cx - 4:g}" cy="{oy - 14}" r="3.5" fill="#fff" opacity=".45"/>'
    return g(out, x, y, s)


def arbour(x, y, s=1.0, n_bunches=5):
    """The vine arbour (« la treille »): two posts, a beam, leaves and bunches hanging very high."""
    leaves = ''.join(f'<path d="M{lx} {ly}q-20-26 0-44q20 18 0 44z" fill="{c}" transform="rotate({a} {lx} {ly})"/>'
                     for lx, ly, a, c in [(-300 + i * 46, -520 + (i % 3) * 14, (i * 37) % 80 - 40, ('#5f9a4e', '#6aa955', '#78b25f')[i % 3]) for i in range(14)])
    bunches = ''.join(grapes(-260 + i * (520 / max(1, n_bunches - 1)), -470 + (i % 2) * 16, 1.0) for i in range(n_bunches))
    inner = ('<rect x="-320" y="-540" width="26" height="540" rx="8" fill="#9c7048" stroke="#6b4a2c" stroke-opacity=".4" stroke-width="3"/>'
             '<rect x="294" y="-540" width="26" height="540" rx="8" fill="#9c7048" stroke="#6b4a2c" stroke-opacity=".4" stroke-width="3"/>'
             '<rect x="-350" y="-560" width="700" height="26" rx="10" fill="#b0845a"/>'
             '<path d="M-340-530Q-200-500 0-528Q200-500 340-530" stroke="#6b8a3a" stroke-width="8" fill="none"/>'
             + leaves + bunches)
    return g(inner, x, y, s)


def cat_asleep(x, y, s=1.0):
    return g(shadow(70, 9) + '<path d="M60-20Q110-10 96-50" stroke="#8c8a88" stroke-width="14" fill="none" stroke-linecap="round"/>'
             '<ellipse cx="0" cy="-34" rx="70" ry="36" fill="#a9a6a3" stroke="#77736f" stroke-opacity=".35" stroke-width="3"/>'
             '<path d="M-54-50l-6-30 22 16zM-24-56l10-28 10 26z" fill="#a9a6a3"/>'
             '<ellipse cx="-40" cy="-40" rx="30" ry="24" fill="#b9b6b3"/>' + eye(-48, -42, 6, closed=True) + eye(-24, -42, 6, closed=True)
             + f'<circle cx="-36" cy="-30" r="4" fill="#e5848f"/><circle cx="-56" cy="-30" r="5" fill="{BLUSH}" opacity=".8"/>', x, y, s)


def mat(x, y, s=1.0):
    """A small striped mat for the cat (« le tapis »)."""
    return g('<rect x="-120" y="-16" width="240" height="32" rx="10" fill="#4f8fbf"/>'
             + ''.join(f'<rect x="{-110 + i * 44}" y="-16" width="20" height="32" fill="#f2c14e"/>' for i in range(5)), x, y, s)


def bucket(x, y, s=1.0, tipped=False):
    inner = ('<path d="M-40-90L40-90L30 0L-30 0Z" fill="#9fb2bf" stroke="#647986" stroke-opacity=".5" stroke-width="4"/>'
             '<ellipse cx="0" cy="-90" rx="40" ry="10" fill="#c7d6df" stroke="#647986" stroke-opacity=".5" stroke-width="3"/>'
             '<path d="M-38-88Q0-140 38-88" stroke="#647986" stroke-width="4" fill="none"/>')
    if tipped:
        return g(g(inner, 0, 0, 1, rot=-100) + '<path d="M-130-10q30-12 60 0q30 12 50 0" stroke="#7fc2e6" stroke-width="10" fill="none" stroke-linecap="round"/>', x, y, s)
    return g(inner, x, y, s)


def hut(x, y, s=1.0, bunnies=True):
    """The rabbits' little garden hut, two pairs of long ears at the window."""
    inner = (shadow(150, 16, op=.15)
             + '<rect x="-130" y="-200" width="260" height="200" rx="10" fill="#f0c98b" stroke="#a57d48" stroke-opacity=".5" stroke-width="4"/>'
             + '<path d="M-160-190L0-300L160-190Z" fill="#d9534f"/>'
             + '<rect x="-30" y="-120" width="60" height="120" rx="26" fill="#9c6a43"/>'
             + '<rect x="50" y="-160" width="64" height="56" rx="8" fill="#fff4c7" stroke="#a57d48" stroke-width="6"/>')
    if bunnies:
        inner += ''.join(f'<ellipse cx="{bx}" cy="-150" rx="7" ry="20" fill="#f4f0ea" stroke="#c9c2b8" stroke-width="2"/>' for bx in (62, 76, 92, 104))
    return g(inner, x, y, s)


def gull(x, y, s=1.0, grape=True):
    """Margot the gull, wings up, a bunch of grapes in her beak."""
    inner = ('<path d="M-10-20Q-80-90-140-60Q-80-60-40-10Z" fill="#c9d3dc" stroke="#8a97a3" stroke-opacity=".5" stroke-width="3"/>'
             '<ellipse cx="0" cy="0" rx="60" ry="30" fill="#fbfdff" stroke="#a9b6c1" stroke-opacity=".5" stroke-width="3"/>'
             '<path d="M-56 0L-96 14L-58 16Z" fill="#c9d3dc"/>'
             '<circle cx="54" cy="-20" r="26" fill="#fbfdff" stroke="#a9b6c1" stroke-opacity=".5" stroke-width="3"/>'
             '<path d="M76-22L108-14L76-8Z" fill="#f2b33d"/>' + eye(62, -28, 5.5) + f'<circle cx="52" cy="-12" r="5" fill="{BLUSH}" opacity=".8"/>'
             '<path d="M10-24Q-30-110 40-130Q40-70 26-20Z" fill="#c9d3dc" stroke="#8a97a3" stroke-opacity=".5" stroke-width="3"/>'
             '<path d="M-10 28l-4 22M10 28l4 22" stroke="#f2b33d" stroke-width="5" stroke-linecap="round"/>')
    if grape:
        inner += grapes(96, 22, .7)
    return g(inner, x, y, s)


def open_book(x, y, s=1.0):
    return g('<path d="M0-10Q-60-40-120-20V60Q-60 40 0 70Z" fill="#fff8e6" stroke="#e7c46a" stroke-width="5"/>'
             '<path d="M0-10Q60-40 120-20V60Q60 40 0 70Z" fill="#fff8e6" stroke="#e7c46a" stroke-width="5"/>'
             + ''.join(f'<path d="M{-100 + (i // 3) * 120} {-6 + (i % 3) * 18}h70" stroke="#d9c49a" stroke-width="4" stroke-linecap="round"/>' for i in range(6)), x, y, s)


def sunset_glow():
    return ('<rect x="0" y="0" width="1200" height="900" fill="#f6a96b" opacity=".22"/>'
            '<circle cx="1040" cy="210" r="70" fill="#ffd28a" opacity=".85"/>')


def stars(x, y, s=1.0):
    return g(''.join(f'<path d="M{sx} {sy}l5-14 5 14 14 5-14 5-5 14-5-14-14-5z" fill="#ffe17a"/>' for sx, sy in ((0, 0), (40, -30), (80, 4))), x, y, s)


def crocodile(x, y, s=1.0, flip=False):
    """The village crocodile, standing, in his polka-dot tie (a witness), pointing the way."""
    C, Cd, Cl = '#5fae5a', '#3f7e3c', '#c9e7a4'
    inner = (shadow(70, 10) + '<path d="M-30-40Q-110-30-150 10Q-90 0-30-10Z" fill="#5fae5a" stroke="#3f7e3c" stroke-opacity=".4" stroke-width="3"/>'
             + f'<rect x="-34" y="-60" width="26" height="60" rx="12" fill="{C}"/><rect x="12" y="-60" width="26" height="60" rx="12" fill="{C}"/>'
             + f'<ellipse cx="0" cy="-120" rx="56" ry="80" fill="{C}" {soft(Cd)}/><ellipse cx="10" cy="-110" rx="32" ry="58" fill="{Cl}"/>'
             + ''.join(f'<path d="M{-6} {-170 + i * 24}h30" stroke="#a9d384" stroke-width="4" stroke-linecap="round"/>' for i in range(5))
             + f'<path d="M40-150Q90-160 120-190" stroke="{C}" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="122" cy="-192" r="12" fill="{C}"/>'
             + f'<path d="M-10-210Q-20-250 20-256Q90-262 140-240Q150-222 130-214Q80-206 30-202Z" fill="{C}" {soft(Cd)}/>'
             + '<path d="M40-214Q90-210 132-220" stroke="#3f7e3c" stroke-width="3" fill="none"/>'
             + ''.join(f'<path d="M{tx} -217l5 8 5-8" fill="#fff"/>' for tx in (60, 80, 100, 116))
             + f'<circle cx="18" cy="-262" r="16" fill="{C}" {soft(Cd)}/>' + eye(20, -262, 6.5)
             + '<circle cx="134" cy="-246" r="3" fill="#2f5a2a"/>'
             + f'<circle cx="0" cy="-226" r="7" fill="{BLUSH}" opacity=".8"/>'
             + '<path d="M0-196l14 10-14 70-14-70z" fill="#e8475b"/><path d="M-12-200h24l-12 12z" fill="#c9374a"/>'
             + ''.join(f'<circle cx="{dx}" cy="{dy}" r="3" fill="#fff"/>' for dx, dy in ((0, -176), (-4, -150), (4, -136))))
    return g(inner, x, y, s, flip)


def sand(y=800):
    return f'<path d="M-20 {y}Q300 {y - 24} 600 {y - 6}Q900 {y - 26} 1220 {y}V900H-20Z" fill="#f2d7a6" opacity=".55"/>'


PAGES = {
    # 51-52: in the village, the crocodile in his tie shows the way to the hungry fox; Paillette watches
    'p1': page(g(fox('sad'), 360, 860, 1.25) + crocodile(800, 870, 1.35, flip=True) + paillette(1060, 880, .95, flip=True)
               + tufts(360, 870, 220, 25)),
    # 53: the arbour very high; the fox in mid-jump; the cat asleep on its mat underneath
    'p2': page(arbour(600, 860, 1.05) + mat(330, 846, 1.0) + cat_asleep(330, 846, 1.0)
               + g(fox('jump'), 690, 790, 1.2) + tufts(160, 870, 200, 21) + tufts(1060, 870, 200, 22)),
    # 54: in the garden he jumps again (three jump marks); the rabbits' ears at the hut's window
    'p3': page(arbour(380, 860, .9, 4) + hut(980, 830, 1.05)
               + g(fox('jump'), 470, 770, 1.1)
               + ''.join(f'<ellipse cx="{x}" cy="850" rx="44" ry="10" fill="#8a6a3a" opacity=".25"/>' for x in (300, 430, 560))
               + paillette(820, 880, 1.0, flip=True)),
    # 55: the bucket has slipped: the fox on his back, dizzy; three mice laugh on a little sofa
    'p4': page(arbour(380, 860, .85, 4) + bucket(650, 850, 1.3, tipped=True) + g(fox('fallen'), 400, 860, 1.3)
               + stars(470, 680, 1.2)
               + '<rect x="780" y="690" width="320" height="110" rx="34" fill="#d4475e"/><rect x="760" y="640" width="360" height="90" rx="30" fill="#c4384f"/>'
               + '<rect x="790" y="800" width="20" height="50" fill="#7d4a2c"/><rect x="1070" y="800" width="20" height="50" fill="#7d4a2c"/>'
               + g(rat(MOUSE, 'sing', 'up', 'sit'), 840, 700, .62) + g(rat(MOUSE, 'sing', 'out', 'sit'), 940, 700, .62)
               + g(rat(MOUSE, 'sing', 'up', 'sit'), 1040, 700, .62, flip=True)),
    # 56-57: nose in the air, he trots away; Paillette and Momo with their book
    'p5': page(arbour(240, 860, .7, 3) + g(fox('proud'), 760, 860, 1.35)
               + paillette(190, 880, 1.25) + momo(420, 880, 1.6, flip=True) + open_book(300, 800, .75)),
    # 58-59: Margot offers a bunch; the fox turns his head away
    'p6': page(arbour(260, 860, .7, 3) + g(fox('sit', 'shut'), 470, 860, 1.4, flip=True)
               + gull(820, 520, 1.5) + tufts(470, 870, 200, 23)),
    # 60: the evening: a grape has fallen; Paillette tastes it: it is sweet
    'p7': page(sunset_glow() + arbour(600, 860, 1.0) + grapes(470, 820, .8)
               + paillette(560, 880, 1.6) + '<circle cx="712" cy="712" r="16" fill="#8e5aa3"/><circle cx="706" cy="706" r="5" fill="#fff" opacity=".5"/>' + sparkle(740, 660, 1.4) + sparkle(760, 610, .9) + sparkle(640, 520, .8)),
    # the cast, for the cover: Maître Renard sitting under the arbour
    'cast': page(arbour(600, 860, 1.05) + g(fox('sit'), 600, 870, 1.7) + tufts(600, 875, 260, 24)),
}

ART = {
    'thumb': (180, 220, 1080, 870),
    'cover': {'bg': 'assets/storybook/beach.webp', 'x': 60, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/beach.webp', 'x': 5, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/beach.webp', 'x': 50, 'fg': _D + 'p2.svg'},
        'p3': {'bg': 'assets/storybook/beach.webp', 'x': 20, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/beach.webp', 'x': 35, 'fg': _D + 'p4.svg'},
        'p5': {'bg': 'assets/storybook/beach.webp', 'x': 80, 'fg': _D + 'p5.svg'},
        'p6': {'bg': 'assets/storybook/beach.webp', 'x': 95, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/beach.webp', 'x': 65, 'fg': _D + 'p7.svg'},
    },
}
