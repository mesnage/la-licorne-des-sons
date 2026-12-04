# -*- coding: utf-8 -*-
"""Fable 4 — « Le Lion et le Rat »: the album's pictures.

    python3 tools/parcours/fable_art 4             # writes assets/fables/lion-rat/p1.svg … p8.svg and cast.svg
    python3 tools/parcours/fable_art 4 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 4 --preview   # + screenshots of every page as the album shows it

Characters: the lion (golden, a big round mane), built with kit.quad(), and Ratou the rat: kit.rat(), the SAME Ratou as
fable 5 (brown, red scarf, clogs; team step I replaced the first draft's small grey four-legged rat); witnesses:
Paillette (kit.py) and Julie the otter. The net is
drawn as ropes only (no hunter). Painted habitat: the jungle river. Same style and limits as kit.py.
"""
import math

from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, background, soft, shadow, paillette, sparkle, zzz, tufts, splash
from .kit import quad, note, cheek, rat, RATOU

SLUG = 'lion-rat'
_D = 'assets/fables/' + SLUG + '/'

LION = dict(L=96, H=54, LL=56, LW=24, R=46, C='#e8b24f', D='#b07f2a', B='#f6dc9c', S='#f8e8bf', ear='round', IN='#f3c27a',
            snout=.45, tail='tuft', mane=True, M='#c46a2b', M2='#d9843a', N='#6b3a2a')
OTTER = dict(L=72, H=28, LL=20, LW=14, R=32, C='#8a5a3c', D='#5e3a24', B='#d9b48c', S='#e6c7a2', ear='round', IN='#c49070',
             snout=.5, tail='otter', N='#3a2418')


def lion(pose='stand', expr='smile', flip=False):
    return quad(LION, pose, expr, flip)


def ratou(x, y, s=1.0, mood='smile', arms='down', pose='stand', flip=False, rot=0):
    """Ratou, the SAME rat as fable 5 (kit.rat: brown, red scarf, clogs), standing on his hind legs. About 240 high at
    s = 1: the four-legged rat of the first draft was a third of that, so the pages scale him at ≈ 0.55-0.95."""
    return g(rat(RATOU, mood, arms, pose), x, y, s, flip, rot)


def otter(pose='sit', expr='happy', flip=False):
    return quad(OTTER, pose, expr, flip)


def net_over(x, y, w=420, h=230, s=1.0, hole=False):
    """The net of ropes fallen over the lion: a dome of crossing ropes, pegged at both ends (no hunter)."""
    out = ''
    for i in range(9):          # ropes from one side to the other, over the dome
        t = i / 8
        hh = h * (.35 + .65 * math.sin(math.pi * (0.1 + .8 * t)))
        x0 = -w / 2 + w * t * .5
        x1 = w / 2 - w * (1 - t) * .5
        out += f'<path d="M{-w / 2:g} 0Q{0:g} {-hh * 2:g} {w / 2:g} 0" fill="none" stroke="#a8875c" stroke-width="5" opacity=".9" transform="translate(0 0) scale({.35 + .65 * t:.2f} 1)"/>'
    for i in range(11):          # vertical ropes
        xx = -w / 2 + w * i / 10
        top = -h * math.sin(math.pi * i / 10) * .98
        out += f'<path d="M{xx:g} 0L{xx * .9:g} {top:g}" stroke="#a8875c" stroke-width="5" opacity=".9"/>'
    out += f'<path d="M{-w / 2:g} 0Q0 {-h * 2:g} {w / 2:g} 0" fill="none" stroke="#8b6a4b" stroke-width="8"/>'
    out += f'<circle cx="{-w / 2:g}" cy="0" r="10" fill="#7a5c40"/><circle cx="{w / 2:g}" cy="0" r="10" fill="#7a5c40"/>'
    if hole:   # the hole Ratou has gnawed: a gap with frayed ends
        out += (f'<ellipse cx="{w * .28:g}" cy="{-h * .42:g}" rx="46" ry="38" fill="none" stroke="#f6e3b0" stroke-width="5" stroke-dasharray="6 10"/>')
    return g(out, x, y, s)


def hanging_net(x0, x1, y, h=260):
    """The hidden net hung between two trunks (M34)."""
    out = ''
    for i in range(10):
        xx = x0 + (x1 - x0) * i / 9
        out += f'<path d="M{xx:g} {y - h:g}Q{xx + 6:g} {y - h / 2:g} {xx:g} {y:g}" stroke="#a8875c" stroke-width="4" fill="none" opacity=".85"/>'
    for j in range(6):
        yy = y - h + h * j / 5
        out += f'<path d="M{x0:g} {yy:g}Q{(x0 + x1) / 2:g} {yy + 26:g} {x1:g} {yy:g}" stroke="#a8875c" stroke-width="4" fill="none" opacity=".85"/>'
    out += f'<path d="M{x0:g} {y - h:g}Q{(x0 + x1) / 2:g} {y - h + 30:g} {x1:g} {y - h:g}" stroke="#8b6a4b" stroke-width="7" fill="none"/>'
    return out


def trunk(x, y, h=620, w=70, s=1.0):
    return g(f'<path d="M{-w / 2:g} 0C{-w / 2 + 6:g} {-h * .5:g} {-w / 2 + 10:g} {-h * .8:g} {-w / 2 + 4:g} {-h:g}L{w / 2 - 4:g} {-h:g}C{w / 2 - 10:g} {-h * .8:g} {w / 2 - 6:g} {-h * .5:g} {w / 2:g} 0Z" fill="#7a5c40" stroke="#5e4630" stroke-opacity=".35" stroke-width="3"/>'
             f'<path d="M{-w / 2:g} 0q-30 4-40 14h{w + 80:g}q-10-10-40-14z" fill="#6b4f35"/>'
             + ''.join(f'<path d="M{-w * .2:g} {-h * k:g}q{w * .2:g} -14 {w * .4:g} 0" stroke="#5e4630" stroke-width="3" fill="none" opacity=".4"/>' for k in (.2, .45, .7))
             + ''.join(f'<ellipse cx="{lx:g}" cy="{-h + ly:g}" rx="{r * 1.6:g}" ry="{r:g}" fill="{c}" transform="rotate({a} {lx:g} {-h + ly:g})"/>'
                       for lx, ly, r, a, c in ((-80, 10, 40, -20, '#4f8f3a'), (70, 0, 46, 25, '#5fa046'), (0, -30, 52, 0, '#6aae4f'), (-130, 40, 34, -40, '#5fa046'), (130, 36, 34, 40, '#4f8f3a'))), x, y, s)


def liana(x, y0, y1, sway=40):
    return (f'<path d="M{x:g} {y0:g}C{x + sway:g} {(y0 * 2 + y1) / 3:g} {x - sway:g} {(y0 + y1 * 2) / 3:g} {x + sway * .4:g} {y1:g}" stroke="#4f8f3a" stroke-width="10" fill="none" stroke-linecap="round"/>'
            + ''.join(f'<ellipse cx="{x + (sway * .6 if k % 2 else -sway * .6):g}" cy="{y0 + (y1 - y0) * k / 6:g}" rx="18" ry="9" fill="#6aae4f" '
                      f'transform="rotate({30 if k % 2 else -30} {x + (sway * .6 if k % 2 else -sway * .6):g} {y0 + (y1 - y0) * k / 6:g})"/>' for k in range(1, 6)))


def big_paw(x0, y0, x1, y1, part='both'):
    """The lion's foreleg reaching out from behind his mane, its big paw resting on Ratou (M32). Draw part='arm'
    before the lion and part='paw' after Ratou."""
    C, D = LION['C'], LION['D']
    arm = f'<path d="M{x0} {y0}Q{(x0 + x1) / 2} {min(y0, y1) - 40} {x1} {y1}" stroke="{C}" stroke-width="46" fill="none" stroke-linecap="round"/>'
    paw = (f'<ellipse cx="{x1 + 10}" cy="{y1 + 6}" rx="50" ry="34" fill="{C}" {soft(D)}/>'
           + ''.join(f'<path d="M{x1 + dx} {y1 + 30}v-14" stroke="{D}" stroke-width="4" stroke-linecap="round" opacity=".6"/>' for dx in (-10, 10, 30)))
    return {'arm': arm, 'paw': paw, 'both': arm + paw}[part]


def rain(seed=5, n=70):
    out, k = '', seed
    for i in range(n):
        k = (k * 9301 + 49297) % 233280
        x = k % 1200
        k = (k * 9301 + 49297) % 233280
        y = k % 820
        out += f'<path d="M{x} {y}l-8 26" stroke="#d5f0fb" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
    return out


def dune(y=820):
    return (f'<path d="M-20 900V{y:g}C200 {y - 120:g} 520 {y - 170:g} 760 {y - 110:g}C960 {y - 60:g} 1100 {y - 40:g} 1220 {y - 20:g}V900Z" fill="#f2cf8c"/>'
            f'<path d="M-20 {y:g}C200 {y - 120:g} 520 {y - 170:g} 760 {y - 110:g}C960 {y - 60:g} 1100 {y - 40:g} 1220 {y - 20:g}" fill="none" stroke="#fbe6b8" stroke-width="8"/>'
            f'<path d="M260 {y - 20:g}q60-30 120 0M620 {y - 40:g}q50-24 100 0" stroke="#e2b46a" stroke-width="5" fill="none" stroke-linecap="round"/>')


def dusk(op=.28):
    return f'<rect x="0" y="0" width="1200" height="900" fill="#f39c5a" opacity="{op}"/>'


def laugh_lines(x, y, s=1.0):
    return g('<path d="M0 0l-22-16M6-14l-10-24M30-20l2-26M-6 20l-28 0" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>', x, y, s)


def falling_leaves(seed=4, n=10):
    out, k = '', seed
    for i in range(n):
        k = (k * 9301 + 49297) % 233280
        x = 300 + k % 700
        k = (k * 9301 + 49297) % 233280
        y = 80 + k % 300
        out += f'<ellipse cx="{x}" cy="{y}" rx="16" ry="8" fill="#6aae4f" transform="rotate({k % 180} {x} {y})"/>'
    return out


PAGES = {
    # 31 Ratou runs right onto the nose of the sleeping lion, near the beavers' dam
    'p1': page(g(lion('sleep', 'sleep'), 540, 850, 1.75) + zzz(330, 600) + ratou(822, 806, .56, 'scared', 'out', 'run')
               + paillette(1080, 880, 1.05, flip=True) + tufts(560, 860, 520, 3) + tufts(1080, 885, 200, 5)),
    # 32 the big paw lands on Ratou (his tail under it); Ratou peeks out and begs
    'p2': page(big_paw(470, 760, 770, 806, 'arm') + g(lion('lie', 'open'), 330, 850, 1.75) + ratou(840, 856, .68, 'scared', 'up', 'sit')
               + big_paw(470, 760, 770, 806, 'paw') + '<path d="M930 730l14-16M960 750l20-6M910 710l2-20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
               + tufts(640, 865, 700, 7)),
    # 33-34 the lion laughs; Ratou flees along a liana; the net hidden between two trunks
    'p3': page(trunk(870, 860, 700, 70) + trunk(1150, 860, 720, 70) + hanging_net(905, 1115, 840, 300) + falling_leaves(6, 8)
               + g(lion('sit', 'open'), 380, 860, 1.6) + laugh_lines(520, 440, 1.2) + liana(680, -20, 520, 30)
               + ratou(700, 540, .56, 'smile', 'up', 'run', rot=-14) + tufts(380, 865, 400, 9)),
    # 35-36 the lion in the net; Ratou runs to him
    'p4': page(g(lion('lie', 'sad'), 560, 850, 1.6) + net_over(560, 852, 560, 190) + ratou(1040, 860, .85, 'scared', 'out', 'run', flip=True)
               + '<path d="M1140 820h60M1150 840h50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>' + tufts(560, 862, 600, 11)),
    # 37 the lion lies, his cheek on the ground; Ratou close by; Julie stops juggling
    'p5': page(g(lion('lie', 'o'), 520, 850, 1.7) + net_over(520, 852, 600, 200) + ratou(870, 852, .75, 'smile', 'down', flip=True)
               + g(otter('sit', 'o', flip=True), 1080, 860, 1.2) + '<circle cx="1050" cy="640" r="16" fill="#9aa3ad"/><circle cx="1110" cy="610" r="14" fill="#b7bfc8"/>'
               + tufts(700, 865, 700, 13)),
    # 38 in the rain, Ratou gnaws the ropes: the first hole
    'p6': page(rain(9, 80) + g(lion('lie', 'smile'), 480, 850, 1.6) + net_over(480, 852, 560, 190, hole=True)
               + ratou(700, 740, .66, 'eat', 'up', 'sit', flip=True) + '<path d="M650 640l-14-8M652 660l-18 2M736 628l12-10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
               + paillette(1040, 880, 1.1, flip=True) + tufts(600, 865, 700, 15)),
    # 39 the lion is free, shakes his mane and bows to Ratou
    'p7': page(g(lion('stand', 'happy'), 520, 850, 1.55) + '<path d="M330 450q-20 40 0 80M300 470q-14 30 0 60M760 420q24 40 4 90" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>'
               + ratou(880, 852, .8, 'smile', 'out', flip=True) + sparkle(740, 520, 1.4) + sparkle(900, 600, 1.0)
               + '<path d="M150 860l120-60M180 870l130-40" stroke="#a8875c" stroke-width="5" opacity=".8"/>' + tufts(600, 865, 700, 17)),
    # 40 the lion sleeps on the dune, Ratou watches from his mane; Julie in the pirogue far away
    'p8': page(dusk(.22) + dune(860) + g(lion('sleep', 'sleep'), 540, 770, 1.55) + ratou(690, 614, .56, 'smile', 'down', 'sit')
               + zzz(380, 560) + sparkle(820, 420, 1.2) + sparkle(300, 380, .9)),
    # the cast, for the cover
    'cast': page(g(lion('sit', 'happy'), 470, 860, 1.75) + ratou(900, 862, .95, 'smile', 'out', flip=True) + tufts(650, 868, 700, 19)),
}

ART = {
    'thumb': (150, 250, 1100, 886),
    'cover': {'bg': background('jungle')[0], 'x': 50, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': background('jungle')[0], 'x': 45, 'fg': _D + 'p1.svg'},
        'p2': {'bg': background('jungle')[0], 'x': 20, 'fg': _D + 'p2.svg'},
        'p3': {'bg': background('jungle')[0], 'x': 70, 'fg': _D + 'p3.svg'},
        'p4': {'bg': background('jungle')[0], 'x': 35, 'fg': _D + 'p4.svg'},
        'p5': {'bg': background('jungle')[0], 'x': 60, 'fg': _D + 'p5.svg'},
        'p6': {'bg': background('jungle')[0], 'x': 85, 'fg': _D + 'p6.svg'},
        'p7': {'bg': background('jungle')[0], 'x': 10, 'fg': _D + 'p7.svg'},
        'p8': {'bg': background('jungle')[0], 'x': 95, 'fg': _D + 'p8.svg'},
    },
}
