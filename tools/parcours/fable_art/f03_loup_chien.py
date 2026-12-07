# -*- coding: utf-8 -*-
"""Fable 3 — « Le Loup et le Chien »: the album's pictures.

    python3 tools/parcours/fable_art 3             # writes assets/fables/loup-chien/p1.svg … p7.svg and cast.svg
    python3 tools/parcours/fable_art 3 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 3 --preview   # + screenshots of every page as the album shows it

Characters: Loulou the wolf (thin, grey) and Filou the dog (round, shiny, a red collar), built with `quad()` of
fable 2's art module; witnesses: Paillette, Momo (kit.py), Lulu, Papa and Papi Ours (`bear_sit`), Nina the cicada
(fable 2), the farm's horse. Winter: the painted forest under `winter()`; the river: the painted forest with
kit.stream; night: a blue wash and the moon. Same style and limits as kit.py.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, background, soft, shadow, paillette, momo, stream, splash, sparkle, zzz, tufts
from .kit import quad, winter, snow_tufts, bear_sit, note, flakes
from .f02_cigale_fourmi import cicada

SLUG = 'loup-chien'
_D = 'assets/fables/' + SLUG + '/'

WOLF = dict(L=86, H=36, LL=58, LW=16, R=46, C='#8d94a3', D='#5f6675', B='#c9ced8', S='#dfe3ea', mask='#dfe3ea', ear='point',
            IN='#f0c4c8', snout=.9, tail='bushy', ribs=True, N='#3a3a44')
DOG = dict(L=82, H=52, LL=42, LW=22, R=50, C='#e0a458', D='#a8743a', B='#f6dcae', S='#f8e6c4', ear='flop', E='#b9783a',
           snout=.55, tail='curl', collar='#e0474c', N='#4a3020')
DOG_FREE = {**DOG, 'collar': None}
HORSE = dict(L=110, H=56, LL=110, LW=22, R=42, neck=(40, -90, 46), C='#b98a5e', D='#8a6240', B='#d9b48c', S='#e6c7a2', ear='horse', snout=1.5,
             tail='horse', M='#6b4a30', mane_horse=True, PAW='#5a4030')


def wolf(pose='walk', expr='smile', flip=False):
    return quad(WOLF, pose, expr, flip)


def dog(pose='stand', expr='happy', flip=False, collar=True):
    return quad(DOG if collar else DOG_FREE, pose, expr, flip)


def cabbage(x, y, s=1.0):
    return g('<circle cx="0" cy="-40" r="42" fill="#8cc46a" stroke="#5f9a46" stroke-opacity=".5" stroke-width="3"/>'
             '<path d="M-30-60Q-6-90 26-66Q8-50-30-60Z" fill="#a8d98a"/><path d="M-36-30Q-10-10 30-24Q10 4-36-30Z" fill="#76b257"/>'
             '<path d="M0-80V0M-30-60Q0-40 34-56" stroke="#5f9a46" stroke-width="3" fill="none" opacity=".6"/>', x, y, s)


def farm(x, y, s=1.0, smoke=True):
    out = ('<rect x="-120" y="-150" width="240" height="150" fill="#f3e2c7" stroke="#a8875c" stroke-opacity=".4" stroke-width="3"/>'
           '<path d="M-140-150L0-240L140-150Z" fill="#c9533f" stroke="#8f3628" stroke-opacity=".4" stroke-width="3"/>'
           '<rect x="60" y="-250" width="30" height="70" fill="#a8875c"/>'
           '<rect x="-30" y="-90" width="60" height="90" rx="6" fill="#8b5a3a"/>'
           '<rect x="-96" y="-120" width="46" height="40" rx="4" fill="#fff6c8" stroke="#a8875c" stroke-width="4"/>'
           '<rect x="50" y="-120" width="46" height="40" rx="4" fill="#fff6c8" stroke="#a8875c" stroke-width="4"/>')
    if smoke:
        out += ''.join(f'<circle cx="{75 + dx}" cy="{-270 - i * 34}" r="{16 + i * 5}" fill="#fff" opacity="{.7 - i * .15:.2f}"/>' for i, dx in enumerate((0, 14, -6, 18)))
    return g(out, x, y, s)


def stone_wall(x, y, w=360, s=1.0):
    out = f'<rect x="0" y="-70" width="{w}" height="70" rx="10" fill="#b9b2a6"/>'
    for row in range(2):
        for i in range(int(w / 60) + 1):
            sx = i * 60 + (30 if row else 0) - 30
            if 0 <= sx < w - 20:
                out += f'<rect x="{sx + 3}" y="{-66 + row * 34}" width="54" height="30" rx="8" fill="#d0c9bd" stroke="#8f887c" stroke-opacity=".35" stroke-width="2"/>'
    out += f'<rect x="-4" y="-78" width="{w + 8}" height="14" rx="7" fill="#f7fbff"/>'
    return g(out, x, y, s)


def soup(x, y, s=1.0):
    return g('<path d="M-60-40H60Q56 10 0 14Q-56 10-60-40Z" fill="#e8577a" stroke="#b4405f" stroke-opacity=".4" stroke-width="3"/>'
             '<ellipse cx="0" cy="-40" rx="60" ry="14" fill="#f4a259"/>'
             + ''.join(f'<path d="M{dx}-60q-14-20 0-40q14-20 0-40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>' for dx in (-24, 4, 30)), x, y, s)


def thought(x, y, s=1.0, inner=''):
    return g('<circle cx="-70" cy="90" r="10" fill="#fff" opacity=".95"/><circle cx="-46" cy="62" r="16" fill="#fff" opacity=".95"/>'
             '<ellipse cx="40" cy="-20" rx="120" ry="90" fill="#fff" opacity=".95"/>' + inner, x, y, s)


def bike(x, y, s=1.0):
    w = lambda cx: (f'<circle cx="{cx}" cy="-46" r="44" fill="none" stroke="#4a4f5c" stroke-width="9"/>'
                    f'<circle cx="{cx}" cy="-46" r="6" fill="#4a4f5c"/>')
    return g(w(-70) + w(70) + '<path d="M-70-46L-14-46L30-110L-40-110L-14-46M30-110L70-46M-40-110L-48-130M30-110L36-140h24" '
             'fill="none" stroke="#e0474c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
             '<rect x="-64" y="-140" width="40" height="12" rx="6" fill="#4a4f5c"/>'
             + ''.join(f'<circle cx="{bx}" cy="{by}" r="{r}" fill="#d5f0fb" opacity=".9"/>' for bx, by, r in ((-90, -120, 10), (-20, -150, 8), (50, -150, 12), (100, -110, 7))), x, y, s)


def kennel(x, y, s=1.0):
    return g('<rect x="-120" y="-140" width="240" height="140" fill="#c98b4e" stroke="#8a5a2b" stroke-opacity=".45" stroke-width="3"/>'
             '<path d="M-150-130L0-230L150-130Z" fill="#8f3628"/><path d="M-150-130L0-230L150-130" fill="none" stroke="#f7fbff" stroke-width="16" stroke-linejoin="round"/>'
             '<path d="M-60 0V-70A60 60 0 0 1 60-70V0Z" fill="#3e2a1e"/>'
             '<path d="M-110-110h220M-110-70h50M60-70h50M-110-30h50M60-30h50" stroke="#a8743a" stroke-width="3" opacity=".6"/>', x, y, s)


def moon(x, y, r=70):
    return (f'<circle cx="{x}" cy="{y}" r="{r * 1.8:g}" fill="#fff8d0" opacity=".18"/><circle cx="{x}" cy="{y}" r="{r}" fill="#fff6c4"/>'
            f'<circle cx="{x - r * .3:g}" cy="{y - r * .2:g}" r="{r * .16:g}" fill="#efe2a6"/><circle cx="{x + r * .25:g}" cy="{y + r * .3:g}" r="{r * .11:g}" fill="#efe2a6"/>')


def night(op=.55):
    return f'<rect x="0" y="0" width="1200" height="900" fill="#1d2a52" opacity="{op}"/>'


def tracks(x, y, n=6, dx=70, s=1.0):
    return g(''.join(f'<g transform="translate({i * dx} {(i % 2) * 18})"><ellipse cx="0" cy="0" rx="12" ry="7" fill="#b9c6d8"/>'
                     '<circle cx="-9" cy="-10" r="4" fill="#b9c6d8"/><circle cx="0" cy="-13" r="4" fill="#b9c6d8"/><circle cx="9" cy="-10" r="4" fill="#b9c6d8"/></g>'
                     for i in range(n)), x, y, s)


def pine(x, y, s=1.0, snow=True):
    out = '<rect x="-12" y="-60" width="24" height="60" fill="#7a5c40"/>'
    for i, (w, h) in enumerate(((150, 120), (120, 110), (86, 100))):
        yy = -50 - i * 70
        out += f'<path d="M{-w / 2} {yy}L0 {yy - h}L{w / 2} {yy}Z" fill="#3f7a4a"/>'
        if snow:
            out += f'<path d="M{-w / 2 + 10} {yy - 4}Q0 {yy - 30} {w / 2 - 10} {yy - 4}Q0 {yy - 16} {-w / 2 + 10} {yy - 4}Z" fill="#f7fbff"/>'
    return g(out, x, y, s)


PAGES = {
    # 21 thin Loulou in the snow, his tracks; Momo far away
    'p1': page(winter(600, .4, 21, pines=True) + pine(1040, 760, 1.4) + tracks(120, 850, 6, 80) + momo(160, 700, .9)
               + g(wolf('walk', 'sad'), 640, 850, 1.5) + snow_tufts(640, 852, 300)),
    # 22-23 Filou runs after the cabbage; Loulou peeks from behind a pine
    'p2': page(winter(600, .4, 22, pines=True) + cabbage(250, 840, 1.25) + g(dog('run', 'happy', collar=True), 560, 850, 1.35) + snow_tufts(560, 854, 300)
               + pine(900, 800, 1.5) + g(wolf('stand', 'o', flip=True), 1080, 820, 1.1) + snow_tufts(1080, 822, 240)),
    # 24-25 the farm far away, the steaming soup in Loulou's dream; Nina on the wall
    'p3': page(winter(600, .4, 24, 30, pines=True) + farm(990, 600, .75) + stone_wall(690, 800, 440) + g(cicada('ask'), 920, 722, .85)
               + g(wolf('sit', 'happy'), 300, 860, 1.4) + snow_tufts(300, 862, 280) + thought(500, 290, 1.15, soup(40, 10, 1.3))),
    # 26 on the path: the horse washes the bike; Filou trots ahead, Loulou follows
    'p4': page(winter(600, .4, 26, 24, pines=True) + g(quad(HORSE, 'stand', 'happy'), 900, 830, 1.25) + bike(1060, 850, .95)
               + g(dog('walk', 'happy'), 540, 860, 1.1) + snow_tufts(540, 862, 220) + g(wolf('walk', 'smile'), 230, 860, 1.1) + snow_tufts(230, 862, 240)),
    # 27-28 the worn collar; Loulou turns back towards his forest, Filou goes to his kennel
    'p5': page(winter(600, .4, 27, pines=True) + kennel(980, 830, .95) + g(dog('sit', 'sad'), 760, 860, 1.25) + snow_tufts(760, 862, 260)
               + g(wolf('run', 'smile', flip=True), 300, 850, 1.25) + snow_tufts(300, 852, 300)),
    # 29 Loulou runs along the river; Papa Ours laughs, his rod over the water
    'p6': page(winter(620, .32, 29, 20, pines=True) + stream(700, 110) + splash(860, 760, 1.2)
               + g(wolf('run', 'happy'), 420, 690, 1.15) + bear_sit(1000, 880, 1.45, flip=False, fish=True, expr='laugh')),
    # 30 night: Loulou, free, has run up to his hill and sings to the moon on a pebble at its top (Fables F1, content r1:
    # « Loulou a filé jusqu'à la colline »); far below, Filou sleeps in his kennel, his collar on; Papi Ours closes his book
    'p7': page(winter(640, .3, 30, 18, pines=True) + night(.5) + moon(1010, 150, 66)
               + '<path d="M-40 900C40 700 170 560 360 520C540 490 680 600 760 760C800 840 820 880 830 900Z" fill="#e9f0f8"/>'
               + '<path d="M120 640C200 580 280 548 360 540C300 566 240 600 180 660Z" fill="#ffffff" opacity=".8"/>'
               + '<ellipse cx="370" cy="528" rx="96" ry="30" fill="#9aa3ad"/><ellipse cx="356" cy="516" rx="70" ry="18" fill="#b7bfc8"/>'
               + g(wolf('howl', 'o'), 370, 520, 1.15) + note(540, 250, 1.0, '#fff6c4') + note(620, 200, .75, '#fff6c4')
               + kennel(1010, 870, .62) + g(dog('sleep', 'sleep'), 1010, 870, .48) + zzz(1080, 700)
               # « Papi Ours a lu la dernière page »: he closes his book by the kennel, small, far from the hill
               + bear_sit(860, 890, .7, book=True, glasses=True, expr='smile')),
    # the cast, for the cover
    'cast': page(winter(600, .38, 31, 28, pines=True) + g(wolf('stand', 'smile'), 330, 840, 1.5) + snow_tufts(330, 842, 300)
                 + g(dog('stand', 'happy', flip=True), 700, 850, 1.4) + snow_tufts(700, 852, 300)),
}

ART = {
    'thumb': (110, 192, 1090, 900),
    'cover': {'bg': background('forest')[0], 'x': 50, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': background('forest')[0], 'x': 20, 'fg': _D + 'p1.svg'},
        'p2': {'bg': background('forest')[0], 'x': 85, 'fg': _D + 'p2.svg'},
        'p3': {'bg': background('forest')[0], 'x': 60, 'fg': _D + 'p3.svg'},
        'p4': {'bg': background('forest')[0], 'x': 40, 'fg': _D + 'p4.svg'},
        'p5': {'bg': background('forest')[0], 'x': 95, 'fg': _D + 'p5.svg'},
        'p6': {'bg': background('forest')[0], 'x': 5, 'fg': _D + 'p6.svg'},
        'p7': {'bg': background('forest')[0], 'x': 70, 'fg': _D + 'p7.svg'},
    },
}
