# -*- coding: utf-8 -*-
"""Fable 9 — « Le Renard et la Cigogne »: the album's pictures.

    python3 tools/parcours/fable_art 9             # writes assets/fables/renard-cigogne/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 9 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 9 --preview   # + screenshots of every page as the album shows it

Characters: Maître Renard (`kit.fox`, the same fox as fables 6 and 8) and the stork (`stork`, here). Witnesses: Paillette and
Momo (kit). Props: the fox's fireplace, the table, the flat plate of clear soup, the vase with a long neck, the stork's
invitation, a beehive. Background: the painted plush-toy bedroom (kit.BACKGROUNDS['peluches'], already in the offline
list: no new file). Same style and limits as kit.py (flat fills, soft outline at 30 %, no text).
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, soft, shadow, eye, paillette, momo, sparkle, INK, BLUSH
from .kit import fox

SLUG = 'renard-cigogne'
_D = 'assets/fables/' + SLUG + '/'

# ───────────────────────────── the stork ─────────────────────────────
ST, ST_D, ST_K, ST_R = '#fbfaf6', '#b9b4a8', '#2f3138', '#ef7d3c'


def stork(pose='stand'):
    """The stork. Origin: the ground under her, facing right. stand, peck (the beak down into a vase's mouth: tip at
    (140, -218), a vase of size 1.0 standing 150 further right), tap (beak on a plate on the floor in front: tip at
    (178, -40)), happy (eyes closed, smiling)."""
    legs = (f'<path d="M-12-126L-16-64L-10 0M14-126L18-64L12 0" stroke="{ST_R}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<path d="M-10 0l-20 2M-10 0l14 2M12 0l-16 2M12 0l18 2" stroke="{ST_R}" stroke-width="6" stroke-linecap="round"/>')
    body = (f'<path d="M-40-150C-80-140-112-122-124-106C-100-108-74-118-40-128Z" fill="{ST_K}"/>'
            f'<ellipse cx="0" cy="-150" rx="58" ry="36" fill="{ST}" {soft(ST_D)} transform="rotate(-8 0 -150)"/>'
            f'<path d="M-50-158C-30-176 10-178 30-168C10-150-20-136-56-138Z" fill="#e9e6de"/>'
            f'<path d="M-60-150C-80-146-96-136-104-128C-88-128-72-134-56-140Z" fill="{ST_K}"/>')
    if pose in ('stand', 'happy'):
        neck = f'<path d="M30-170C46-200 42-236 50-262L72-258C66-232 70-196 52-160Z" fill="{ST}" {soft(ST_D)}/>'
        hx, hy, beak = 62, -268, 'M80-274L160-258L80-258Z'
        tilt = 0
    elif pose == 'peck':   # the beak straight down into a vase's mouth, its tip at (138, -226)
        neck = f'<path d="M30-170C60-220 96-270 110-300L132-290C118-262 82-206 52-160Z" fill="{ST}" {soft(ST_D)}/>'
        hx, hy, beak = 120, -304, 'M128-286L140-218L112-282Z'
        tilt = 0
    elif pose == 'tap':
        neck = f'<path d="M30-170C70-180 104-160 116-130L96-122C88-146 66-156 46-152Z" fill="{ST}" {soft(ST_D)}/>'
        hx, hy, beak = 112, -130, 'M124-118L178-40L108-112Z'
        tilt = 0
    else:
        raise ValueError(pose)
    eyes = eye(hx + 6, hy - 6, 6, happy=pose == 'happy') if pose != 'tap' else eye(hx + 8, hy - 2, 6)
    head = (f'<circle cx="{hx}" cy="{hy}" r="24" fill="{ST}" {soft(ST_D)}/>' + f'<path d="{beak}" fill="{ST_R}" {soft("#b4521f")}/>'
            + eyes + f'<ellipse cx="{hx - 4}" cy="{hy + 8}" rx="7" ry="5" fill="{BLUSH}" opacity=".9"/>')
    if pose == 'happy':
        head += f'<path d="M{hx + 18} {hy + 2}q6 6 14 2" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'
    return g(shadow(60, 9) + legs + body + neck + head, rot=tilt)


# ───────────────────────────── props ─────────────────────────────
def cloth(x, y, w=620, s=1.0):
    """A picnic tablecloth on the floor of the plush-toy room (the dinners are served on it)."""
    checks = ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="22" ry="8" fill="#f6a3b6" opacity=".7"/>' for cx, cy in
                     ((-w * .3, -10), (0, -14), (w * .3, -10), (-w * .15, 14), (w * .15, 14), (-w * .38, 12), (w * .38, 12)))
    return g(f'<ellipse cx="0" cy="0" rx="{w / 2}" ry="44" fill="#fff4f6" stroke="#e08aa0" stroke-opacity=".5" stroke-width="4"/>'
             + checks + f'<ellipse cx="0" cy="0" rx="{w / 2 - 14}" ry="36" fill="none" stroke="#f6a3b6" stroke-width="3" stroke-dasharray="6 10"/>', x, y, s)


def plate(x, y, s=1.0, soup=True):
    return g('<ellipse cx="0" cy="0" rx="70" ry="14" fill="#f4f1ea" stroke="#b9b4a8" stroke-opacity=".6" stroke-width="3"/>'
             + ('<ellipse cx="0" cy="-2" rx="50" ry="8" fill="#f2cf7c" opacity=".85"/>'
                '<circle cx="-18" cy="-3" r="4" fill="#7fb85a"/><circle cx="6" cy="-1" r="4" fill="#7fb85a"/><circle cx="22" cy="-4" r="4" fill="#7fb85a"/>' if soup else ''), x, y, s)


def vase(x, y, s=1.0, rot=0):
    """The tall vase with a long, narrow neck. Origin: its foot."""
    return g('<ellipse cx="0" cy="-4" rx="34" ry="8" fill="#5f8fbf"/>'
             '<path d="M-30-6C-62-40-60-96-22-118L-14-240L14-240L22-118C60-96 62-40 30-6Z" fill="#8fb8de" stroke="#4f7aa6" stroke-opacity=".4" stroke-width="3" stroke-linejoin="round"/>'
             '<ellipse cx="0" cy="-242" rx="20" ry="6" fill="#6f9cc8" stroke="#4f7aa6" stroke-opacity=".4" stroke-width="3"/>'
             '<path d="M-48-60C-20-50 20-50 48-60" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/>'
             '<path d="M-44-84C-16-76 16-76 44-84" stroke="#f3c94f" stroke-width="5" fill="none"/>'
             '<path d="M-26-110C-36-90-40-60-34-30" stroke="#fff" stroke-opacity=".45" stroke-width="7" fill="none" stroke-linecap="round"/>', x, y, s, rot=rot)


def fireplace(x, y, s=1.0):
    """The fox's fireplace, a fire and its sparks dancing."""
    flames = ('<path d="M-60-20C-70-70-40-90-30-130C-10-90 10-110 0-160C40-110 50-80 40-40C60-60 70-80 66-100C90-60 80-30 60-20Z" fill="#f59a3a"/>'
              '<path d="M-36-20C-40-50-20-70-10-96C0-70 20-74 16-110C40-74 40-44 30-20Z" fill="#fbd34d"/>')
    sparks = ''.join(sparkle(px, py, sc, '#ffd76a') for px, py, sc in ((-50, -200, .9), (30, -230, 1.1), (70, -180, .7), (-10, -260, .8)))
    return g(shadow(180, 18, op=.16)
             + '<path d="M-170 0V-250Q-170-300-120-300H120Q170-300 170-250V0H110V-190Q110-220 80-220H-80Q-110-220-110-190V0Z" fill="#c9b8a6" stroke="#8e7c6a" stroke-opacity=".4" stroke-width="4"/>'
             + '<rect x="-190" y="-320" width="380" height="30" rx="8" fill="#a98f78"/>'
             + '<path d="M-110 0V-190Q-110-220-80-220H80Q110-220 110-190V0Z" fill="#4a3a3a"/>'
             + '<rect x="-80" y="-18" width="160" height="16" rx="8" fill="#7a5238"/><rect x="-60" y="-30" width="120" height="14" rx="7" fill="#8e6242"/>'
             + flames + sparks, x, y, s)


def invitation(x, y, s=1.0, rot=-10):
    return g('<rect x="-50" y="-34" width="100" height="68" rx="6" fill="#fff8e6" stroke="#e7c46a" stroke-width="4"/>'
             '<path d="M-50-34L0 6L50-34" fill="none" stroke="#e7c46a" stroke-width="4" stroke-linejoin="round"/>'
             '<path d="M-8-4c-6-10-20-4-14 6l14 14 14-14c6-10-8-16-14-6z" fill="#e8577a"/>', x, y, s, rot=rot)


def hive(x, y, s=1.0):
    bees = ''.join(g('<ellipse cx="0" cy="0" rx="9" ry="7" fill="#f6c94f"/><path d="M-3-6v12M3-6v12" stroke="#3a3835" stroke-width="3"/>'
                     '<ellipse cx="-2" cy="-9" rx="6" ry="4" fill="#fff" opacity=".8"/>', bx, by) for bx, by in ((-70, -160), (60, -190), (90, -120)))
    return g(shadow(70, 10, op=.16) + ''.join(f'<ellipse cx="0" cy="{-20 - i * 26}" rx="{64 - abs(i - 2) * 9}" ry="18" fill="{c}" stroke="#c9922a" stroke-opacity=".4" stroke-width="3"/>'
                                         for i, c in enumerate(('#e9b230', '#f2c24a', '#e9b230', '#f2c24a', '#e9b230')))
             + '<ellipse cx="0" cy="-40" rx="14" ry="10" fill="#6b4a2a"/>' + bees, x, y, s)


def flowers(x, y, s=1.0):
    return g('<path d="M-6 0C-10-30-20-50-30-70M0 0V-80M6 0C12-30 24-46 34-62" stroke="#5f9e45" stroke-width="5" fill="none"/>'
             + ''.join(f'<circle cx="{fx}" cy="{fy}" r="13" fill="{c}"/><circle cx="{fx}" cy="{fy}" r="5" fill="#f6c94f"/>'
                       for fx, fy, c in ((-30, -72, '#f06d8a'), (0, -84, '#9b7ed6'), (34, -64, '#f6a3c0'))), x, y, s)


def cape(x, y, s=1.0, rot=0):
    """The fox's cape, put on inside out (the lining shows)."""
    return g('<path d="M-70-20C-60-50-20-60 20-56C50-52 70-40 74-24C40-8-30-6-70-20Z" fill="#f2d24f" stroke="#b8952a" stroke-opacity=".4" stroke-width="3"/>'
             '<path d="M-70-20C-80 10-60 30-40 26C-10 30 40 26 74-24C40-8-30-6-70-20Z" fill="#7b4fb0"/>', x, y, s, rot=rot)


# ─────────────────────────────── the pages ───────────────────────────────
VASE_DX = 148   # vase(x + VASE_DX × k, 880, k) receives the beak of stork('peck') standing at (x, 880, 1.07 × k)

PAGES = {
    # 81 the fox's house: the fire and its dancing sparks; he holds his invitation; Paillette watches
    'p1': page(fireplace(330, 860, 1.2) + g(fox('proud'), 760, 870, 1.45) + invitation(900, 600, 1.1, rot=12)
               + paillette(1080, 880, .95, flip=True)),
    # 82-83 toc, toc: the stork's beak on the flat plate; the fox laps up his soup; Momo and Paillette look on
    'p2': page(cloth(580, 850, 720) + plate(770, 842) + plate(400, 846)
               + g(stork('tap'), 576, 880, 1.1) + g(fox('lap', mood='shut'), 270, 880, 1.15)
               + momo(1000, 880, 1.6, flip=True, frown=True) + paillette(1120, 880, .85, flip=True)),
    # 84-85 Lundi : the fox, his cape on inside out, goes to the stork's; Paillette and Momo follow him
    'p3': page(g(fox('walk', mood='smug'), 560, 860, 1.25) + cape(520, 770, 1.3) + g(stork('stand'), 1000, 870, 1.1, flip=True)
               + invitation(860, 560, .9, rot=-8) + paillette(170, 880, .95) + momo(330, 880, 1.4)),
    # 86 the vase with a long neck; the stork dips her beak in; the fox stares, his mouth open
    'p4': page(cloth(600, 860, 640) + g(stork('peck'), 470, 880, 1.07) + vase(470 + VASE_DX, 880, 1.0)
               + g(fox('sit', mood='wide'), 1000, 880, 1.25, flip=True) + sparkle(620, 560, 1.0) + sparkle(560, 610, .7)),
    # 87 the fox's nose stuck in the vase; the stork pretends not to see; Paillette giggles
    'p5': page(g(fox('stuck'), 600, 880, 1.35) + vase(600, 424, 1.05, rot=180)
               + g(stork('happy'), 250, 870, 1.15) + paillette(1020, 880, 1.05, flip=True)
               + '<path d="M500 420l-24-16M490 470l-30 0M700 420l24-16M710 470l30 0" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'),
    # 88-89 the fox goes home, tail down, all red; a beehive by the way; Paillette watches him go
    'p6': page(g(fox('sad', red=True), 640, 860, 1.25) + hive(1030, 870, 1.1) + paillette(180, 880, .95)),
    # 90 the next day: a plate and a vase; each one eats in their own way; Paillette snuggles up to Momo
    'p7': page(cloth(580, 856, 760) + plate(400, 846) + flowers(540, 850, .8)
               + g(stork('peck'), 620, 880, 1.07) + vase(620 + VASE_DX, 880, 1.0) + g(fox('lap', mood='shut'), 270, 880, 1.15)
               + momo(1040, 880, 1.5, flip=True) + paillette(1130, 880, .8, flip=True)),
    # the cast, for the cover: the fox and the stork at their tablecloth, a plate and a vase
    'cast': page(cloth(600, 856, 620) + plate(420, 846) + g(stork('peck'), 640, 880, 1.07) + vase(640 + VASE_DX, 880, 1.0)
                 + g(fox('proud'), 230, 870, 1.45)),
}

ART = {
    'thumb': (100, 221, 1040, 900),
    'cover': {'bg': 'assets/storybook/peluches.webp', 'x': 0, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/peluches.webp', 'x': 0, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/peluches.webp', 'x': 2, 'fg': _D + 'p2.svg'},
        'p3': {'bg': 'assets/storybook/peluches.webp', 'x': 0, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/peluches.webp', 'x': 4, 'fg': _D + 'p4.svg'},
        'p5': {'bg': 'assets/storybook/peluches.webp', 'x': 6, 'fg': _D + 'p5.svg'},
        'p6': {'bg': 'assets/storybook/peluches.webp', 'x': 98, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/peluches.webp', 'x': 0, 'fg': _D + 'p7.svg'},
    },
}
