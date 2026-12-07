# -*- coding: utf-8 -*-
"""Fable 1 — « Le Lièvre et la Tortue »: the album's pictures (the worked example for art modules).

    python3 tools/parcours/fable_art 1             # writes assets/fables/lievre-tortue/p1.svg … p8.svg and cast.svg
    python3 tools/parcours/fable_art 1 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 1 --preview   # + screenshots of every page as the album shows it

PAGES: one transparent foreground per album page (ids = ALBUM['pages'][i]['art'] of fables/f01_lievre_tortue.py) and
`cast` for the cover. ART: which painted background each page is laid over, and where it is cropped (x %): the game
reads it from the content (build_runtime.py → content.chapters[0].art).
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, hare, tortoise, paillette, momo, snail, dragonfly, llama, big_tree, finish_ring, stream, splash, \
    book_page, sparkle, zzz, tufts

SLUG = 'lievre-tortue'
_D = 'assets/fables/' + SLUG + '/'

PAGES = {
    # 1 Paillette finds the page in the grass; Lili zooms past, Lola walks slowly
    'p1': page(book_page(330, 800, 1.25) + paillette(150, 840, 1.45) + tufts(150, 845, 200, 2)
               + g(tortoise('walk'), 900, 830, 1.5) + tufts(900, 835, 260, 4)
               + g(hare('run'), 640, 600, 1.35) + sparkle(250, 560, 1.4) + sparkle(420, 600, 1.0)),
    # 2-3 Lili rolls with laughter; Lola, head out, makes her bet; Momo frowns
    'p2': page(g(hare('roll'), 360, 830, 1.65) + tufts(360, 835, 300, 3)
               + g(tortoise('walk'), 820, 850, 1.45) + tufts(820, 855, 260, 5) + momo(1120, 760, 1.8, flip=True, frown=True) + tufts(1120, 765, 120, 19)),
    # 4 the clover crown on the big tree; Ali, the judge, already sets off
    'p3': page(big_tree(830, 840, 1.3) + snail(260, 850, 1.9, sash=True) + tufts(260, 855, 200, 6)
               + '<path d="M400 800q80-12 160-4q80 8 150-2" stroke="#fffbe0" stroke-width="7" fill="none" stroke-dasharray="2 16" stroke-linecap="round" opacity=".85"/>'
               + momo(1090, 820, 1.7, flip=True) + tufts(1090, 825, 140, 7)),
    # 5 Momo the clown on one foot; Lola peeks out of her house; Paillette laughs
    'p4': page(momo(600, 800, 3.0, rot=-14, clown=True) + tufts(600, 815, 200, 8) + g(tortoise('peek'), 880, 850, 1.6) + tufts(880, 855, 280, 9)
               + paillette(210, 850, 1.55) + tufts(210, 855, 220, 10) + sparkle(560, 440, 1.6) + sparkle(700, 400, 1.1) + sparkle(470, 500, .8)),
    # 6 the start: Lili jumps the stream and splashes Lara; Lola sets off; Momo calls « Partez ! »
    'p5': page(stream(690, 100) + splash(660, 745, 1.3) + g(hare('run'), 640, 640, 1.35, rot=-12) + dragonfly(980, 330, 1.6, rot=-8, wet=True)
               + g(tortoise('walk'), 330, 880, 1.25) + tufts(330, 885, 240, 11) + momo(100, 890, 1.8, megaphone=True)),
    # 7-8 Lili far ahead munches clover; Lola is a little dot far behind
    'p6': page(g(tortoise('walk'), 180, 600, .42) + g(hare('graze'), 720, 850, 1.75) + tufts(720, 855, 300, 12)
               + big_tree(1120, 690, .6, crown=True) + sparkle(160, 520, .8)),
    # 9 Lili asleep under the tree; Momo with his bump, hugged by Rémi; Lola passes by
    'p7': page(big_tree(270, 790, 1.1, crown=False) + g(hare('sleep'), 300, 840, 1.45) + tufts(300, 845, 300, 13) + zzz(420, 620)
               + llama(1040, 850, 1.3, flip=True, hug=True) + momo(900, 850, 1.9, bump=True) + tufts(960, 855, 240, 14)
               + g(tortoise('walk'), 650, 880, 1.15) + tufts(650, 885, 220, 15)),
    # 10 Lola in the shining ring, the crown on her head; Lili arrives too late; Ali declares the winner
    'p8': page(big_tree(900, 700, .95, crown=False) + finish_ring(760, 820, 1.35) + g(tortoise('win', crown=True), 760, 830, 1.6)
               + g(hare('run'), 210, 690, 1.0) + snail(1100, 860, 1.4, flip=True, sash=True) + tufts(1100, 865, 160, 16)
               + paillette(470, 880, 1.05, flip=True) + sparkle(640, 480, 1.4) + sparkle(900, 520, 1.1) + sparkle(560, 560, .8)),
    # the cast, for the cover and the parents' page
    'cast': page(g(hare('stand'), 290, 830, 2.0) + tufts(290, 835, 220, 17) + g(tortoise('walk'), 570, 860, 1.5) + tufts(570, 865, 300, 18)),
}


# the painted meadows under each page (assets/storybook/meadow.webp, and fond-champ.webp cut from meadow-game.jpg)
ART = {
    # the map's thumbnail: this part of the cover (x0, y0, x1, y1 of the 1200 × 900 page, ratio 360:260)
    'thumb': (130, 220, 1060, 892),
    'cover': {'bg': _D + 'fond-champ.webp', 'x': 40, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/meadow.webp', 'x': 52, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/meadow.webp', 'x': 30, 'fg': _D + 'p2.svg'},
        'p3': {'bg': _D + 'fond-champ.webp', 'x': 18, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/meadow.webp', 'x': 64, 'fg': _D + 'p4.svg'},
        'p5': {'bg': _D + 'fond-champ.webp', 'x': 55, 'fg': _D + 'p5.svg'},
        'p6': {'bg': _D + 'fond-champ.webp', 'x': 92, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/meadow.webp', 'x': 78, 'fg': _D + 'p7.svg'},
        'p8': {'bg': 'assets/storybook/meadow.webp', 'x': 96, 'fg': _D + 'p8.svg'},
    },
}
