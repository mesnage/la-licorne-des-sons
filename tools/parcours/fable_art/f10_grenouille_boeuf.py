# -*- coding: utf-8 -*-
"""Fable 10 — « La Grenouille qui veut se faire aussi grosse que le Bœuf »: the album's pictures.

    python3 tools/parcours/fable_art 10            # writes assets/fables/grenouille-boeuf/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 10 --thumbs   # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 10 --preview  # + screenshots of every page as the album shows it

Characters: the frog (`frog`, and her little sister: the same kit, smaller and paler) and the ox (`ox`). Witnesses:
Paillette, Momo, Lili the hare and Lola the tortoise from fable 1 (kit), the frogs of the pond. Props: the pond with its
water-lilies and reeds, the gardener's bucket, air lines, the Grand Livre open on the castle's table. Backgrounds: the
painted meadow with its lake (kit.BACKGROUNDS['meadow']) and the fairy castle (kit.BACKGROUNDS['fairy']) for the last
page; both are already in the offline list (no new file). The ending is softened: the frog deflates and flies; nothing
bursts. Same style and limits as kit.py (flat fills, soft outline at 30 %, no text).
"""
import math

from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, soft, shadow, eye, paillette, momo, sparkle, tufts, hare, tortoise, splash, INK, BLUSH

SLUG = 'grenouille-boeuf'
_D = 'assets/fables/' + SLUG + '/'

# ───────────────────────────── the frog (and her little sister) ─────────────────────────────
FR, FR_D, FR_L = '#6fbf5a', '#4c9a3f', '#dff3b8'
SIS, SIS_D = '#9ed37e', '#6fae55'


def frog(pose='sit', puff=1.0, sister=False):
    """The frog, seen from the front. Origin: the ground under her. sit, tiptoe (stretched up on her toes), puff (round:
    `puff` 1.3-2.4, cheeks blown), fly (deflating flat in the sky), happy (eyes closed, smiling), no (shaking her head)."""
    c, d = (SIS, SIS_D) if sister else (FR, FR_D)
    if pose == 'fly':
        body = (f'<path d="M-90-20C-60-50 60-50 90-20C70 0-70 0-90-20Z" fill="{c}" {soft(d)}/>'
                f'<ellipse cx="0" cy="-22" rx="50" ry="10" fill="{FR_L}"/>'
                f'<path d="M-90-20l-40-20M-92-14l-44 8M90-20l40-24M92-14l46 6" stroke="{c}" stroke-width="12" stroke-linecap="round"/>')
        eyes_y, eyes_dx, r = -52, 26, 15
        mouth = f'<ellipse cx="0" cy="-30" rx="12" ry="9" fill="#8a3b3f"/>'
        top = body
    else:
        p = puff if pose == 'puff' else 1.0
        rx, ry = 50 * p, 40 * p
        cy = -ry - (34 if pose == 'tiptoe' else 4)
        legs = ''
        if pose == 'tiptoe':
            legs = (f'<path d="M-24-40L-30 0M24-40L30 0" stroke="{c}" stroke-width="14" stroke-linecap="round"/>'
                    f'<ellipse cx="-34" cy="0" rx="16" ry="6" fill="{d}"/><ellipse cx="34" cy="0" rx="16" ry="6" fill="{d}"/>')
        else:
            legs = (f'<ellipse cx="{-rx * .8:.0f}" cy="-14" rx="{26 * min(p, 1.4):.0f}" ry="16" fill="{c}" {soft(d)}/>'
                    f'<ellipse cx="{rx * .8:.0f}" cy="-14" rx="{26 * min(p, 1.4):.0f}" ry="16" fill="{c}" {soft(d)}/>'
                    f'<ellipse cx="{-rx * .8 - 14:.0f}" cy="-2" rx="16" ry="6" fill="{d}"/><ellipse cx="{rx * .8 + 14:.0f}" cy="-2" rx="16" ry="6" fill="{d}"/>')
        arms = (f'<path d="M{-rx * .55:.0f} {cy + ry * .3:.0f}l-10 {ry * .5:.0f}M{rx * .55:.0f} {cy + ry * .3:.0f}l10 {ry * .5:.0f}" stroke="{d}" stroke-width="9" stroke-linecap="round"/>'
                if pose != 'tiptoe' else
                f'<path d="M{-rx * .7:.0f} {cy}l-30-40M{rx * .7:.0f} {cy}l30-40" stroke="{c}" stroke-width="12" stroke-linecap="round"/>')
        top = (legs + f'<ellipse cx="0" cy="{cy:.0f}" rx="{rx:.0f}" ry="{ry:.0f}" fill="{c}" {soft(d)}/>'
               + f'<ellipse cx="0" cy="{cy + ry * .25:.0f}" rx="{rx * .62:.0f}" ry="{ry * .6:.0f}" fill="{FR_L}"/>' + arms)
        if pose == 'puff':   # little strain lines and spots
            top += ''.join(f'<circle cx="{rx * math.cos(a) * .7:.0f}" cy="{cy + ry * math.sin(a) * .7:.0f}" r="5" fill="{d}" opacity=".5"/>' for a in (3.6, 4.2, 5.2, 5.8))
        eyes_y, eyes_dx, r = cy - ry * .78, max(22, rx * .42), 15
        if pose in ('happy', 'no'):
            mouth = f'<path d="M-22 {eyes_y + 44:.0f}q22 18 44 0" fill="none" stroke="{INK}" stroke-width="3.2" stroke-linecap="round"/>'
        elif pose == 'puff':
            mouth = (f'<ellipse cx="0" cy="{eyes_y + 46:.0f}" rx="8" ry="7" fill="#8a3b3f"/>'   # holding her breath: puffed lips
                     f'<ellipse cx="0" cy="{eyes_y + 46:.0f}" rx="12" ry="10" fill="none" stroke="{d}" stroke-width="3"/>')
        else:
            mouth = f'<path d="M-24 {eyes_y + 40:.0f}q24 16 48 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
    ex = eyes_dx
    bumps = (f'<circle cx="{-ex:.0f}" cy="{eyes_y:.0f}" r="{r + 6}" fill="{c}" {soft(d)}/><circle cx="{ex:.0f}" cy="{eyes_y:.0f}" r="{r + 6}" fill="{c}" {soft(d)}/>'
             f'<circle cx="{-ex:.0f}" cy="{eyes_y:.0f}" r="{r}" fill="#fff"/><circle cx="{ex:.0f}" cy="{eyes_y:.0f}" r="{r}" fill="#fff"/>')
    closed = pose in ('happy', 'no')
    eyes = eye(-ex, eyes_y, 8, happy=closed) + eye(ex, eyes_y, 8, happy=closed)
    cheeks = (f'<ellipse cx="{-ex - 10:.0f}" cy="{eyes_y + 30:.0f}" rx="{10 * (1.5 if pose == "puff" else 1):.0f}" ry="7" fill="{BLUSH}" opacity=".9"/>'
              f'<ellipse cx="{ex + 10:.0f}" cy="{eyes_y + 30:.0f}" rx="{10 * (1.5 if pose == "puff" else 1):.0f}" ry="7" fill="{BLUSH}" opacity=".9"/>')
    extra = ''
    if pose == 'no':     # shaking her head: little motion marks
        extra = f'<path d="M{-ex - 40:.0f} {eyes_y - 10:.0f}q-10 14 0 28M{ex + 40:.0f} {eyes_y - 10:.0f}q10 14 0 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'
    return (shadow(60, 8) if pose != 'fly' else '') + top + bumps + eyes + cheeks + mouth + extra


# ───────────────────────────── the ox ─────────────────────────────
# UI F1 (editor r1 P11): an OX, not a cow: one deep chestnut coat (no white patches, no udder), a massive hump over the
# shoulders, thick short legs, a dewlap, wide forward horns and a curly dark forelock
OX, OX_D, OX_L, OX_M = '#9a5634', '#6e3b22', '#b46c45', '#d9a98a'


def ox(pose='stand', bandage=False, medal=False, wink=False):
    """The ox, big and calm. Origin: the ground under him, facing left. stand (looking at the frog), graze (head down)."""
    legs = ''.join(f'<rect x="{lx}" y="-160" width="44" height="160" rx="16" fill="{OX}" {soft(OX_D)}/>'
                   f'<rect x="{lx}" y="-24" width="44" height="24" rx="8" fill="#3e2a1e"/>' for lx in (-170, -112, 70, 128))
    if bandage:
        legs += '<rect x="-176" y="-100" width="56" height="28" rx="8" fill="#fff" stroke="#d9d4c8" stroke-width="3"/><path d="M-168-86h40" stroke="#f0a3a6" stroke-width="3"/>'
    body = (f'<path d="M186-210C214-204 226-168 218-146C230-116 236-86 224-62" stroke="{OX_D}" stroke-width="9" fill="none" stroke-linecap="round"/>'
            f'<path d="M216-74c10 6 14 18 8 28c-10-2-18-12-16-24z" fill="#3e2a1e"/>'
            # the body: long and heavy, the hump over the shoulders, the dewlap under the neck
            f'<path d="M-210-150C-230-230-190-330-110-330C-60-330-30-300 20-296C110-290 200-280 214-200C226-140 200-112 150-104'
            f'L-160-104C-200-108-214-124-210-150Z" fill="{OX}" {soft(OX_D)}/>'
            f'<path d="M-200-150C-200-120-186-86-160-60C-150-90-150-120-160-140Z" fill="{OX}" {soft(OX_D)}/>'
            f'<path d="M-150-300C-110-322-60-314-40-290C-80-300-120-298-150-286Z" fill="{OX_L}" opacity=".6"/>'
            f'<path d="M-40-130C20-118 100-118 160-128" stroke="{OX_D}" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>')
    hx, hy = (-214, -236) if pose == 'stand' else (-230, -110)
    tilt = 0
    horn = lambda sx: (f'<path d="M{hx + sx * 44} {hy - 46}C{hx + sx * 110} {hy - 70} {hx + sx * 150} {hy - 60} {hx + sx * 160} {hy - 104}'
                       f'C{hx + sx * 176} {hy - 70} {hx + sx * 130} {hy - 36} {hx + sx * 50} {hy - 26}Z" fill="#f4ead2" {soft("#b9ab8a")}/>')
    head = (horn(-1) + horn(1)
            + f'<ellipse cx="{hx - 72}" cy="{hy - 20}" rx="30" ry="13" fill="{OX}" {soft(OX_D)} transform="rotate(16 {hx - 72} {hy - 20})"/>'
            + f'<ellipse cx="{hx + 72}" cy="{hy - 20}" rx="30" ry="13" fill="{OX}" {soft(OX_D)} transform="rotate(-16 {hx + 72} {hy - 20})"/>'
            + f'<path d="M{hx - 60} {hy - 40}C{hx - 64} {hy + 30} {hx - 50} {hy + 60} {hx} {hy + 66}C{hx + 50} {hy + 60} {hx + 64} {hy + 30} {hx + 60} {hy - 40}C{hx + 40} {hy - 76} {hx - 40} {hy - 76} {hx - 60} {hy - 40}Z" fill="{OX}" {soft(OX_D)}/>'
            + f'<ellipse cx="{hx}" cy="{hy + 52}" rx="58" ry="34" fill="{OX_M}" {soft("#b98a6a")}/>'
            + f'<ellipse cx="{hx - 22}" cy="{hy + 54}" rx="9" ry="11" fill="#6a3c30"/><ellipse cx="{hx + 22}" cy="{hy + 54}" rx="9" ry="11" fill="#6a3c30"/>'
            + ''.join(f'<circle cx="{hx + cx}" cy="{hy - 58 + abs(cx) * .12:g}" r="13" fill="{OX_D}"/>' for cx in (-30, -12, 6, 24)))
    if wink:
        eyes = eye(hx - 28, hy - 14, 9) + eye(hx + 28, hy - 14, 9, happy=True)
    elif pose == 'graze':
        eyes = eye(hx - 28, hy - 14, 9, closed=True) + eye(hx + 28, hy - 14, 9, closed=True)
    else:
        eyes = eye(hx - 28, hy - 14, 9) + eye(hx + 28, hy - 14, 9)
    head += eyes + (f'<ellipse cx="{hx - 48}" cy="{hy + 10}" rx="10" ry="7" fill="{BLUSH}" opacity=".8"/>'
                    f'<ellipse cx="{hx + 48}" cy="{hy + 10}" rx="10" ry="7" fill="{BLUSH}" opacity=".8"/>')
    if pose == 'graze':   # a tuft of grass in his mouth
        head += f'<path d="M{hx - 14} {hy + 74}l-6 24M{hx} {hy + 76}v26M{hx + 14} {hy + 74}l6 24" stroke="#6f9e3f" stroke-width="6" stroke-linecap="round"/>'
    if medal:
        head += (f'<path d="M{hx - 50} {hy + 60}Q{hx} {hy + 110} {hx + 50} {hy + 60}" stroke="#e8577a" stroke-width="10" fill="none"/>'
                 f'<circle cx="{hx}" cy="{hy + 104}" r="22" fill="#f6d36b" stroke="#d6a93c" stroke-width="4"/><path d="M{hx} {hy + 92}l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff6c4"/>')
    return shadow(220, 22, op=.18) + legs + body + g(head, rot=tilt)


# ───────────────────────────── props ─────────────────────────────
def pond(x, y, w=700, s=1.0):
    """The meadow's pond: water, water-lilies, reeds."""
    pads = ''.join(f'<path d="M{px} {py}m-{r} 0a{r} {r * .4:.0f} 0 1 0 {2 * r} 0l-{r} 0z" fill="#5fa84a" stroke="#3f7a36" stroke-opacity=".4" stroke-width="2"/>'
                   for px, py, r in ((-w * .3, -6, 46), (w * .22, 14, 38), (-w * .05, 22, 30)))
    reeds = ''.join(f'<path d="M{rx} 10q-6-60 4-120" stroke="#5f8f37" stroke-width="6" fill="none" stroke-linecap="round"/>'
                    f'<rect x="{rx - 3}" y="-104" width="12" height="34" rx="6" fill="#8a5d3a"/>' for rx in (w * .44, w * .47, -w * .46))
    return g(f'<ellipse cx="0" cy="0" rx="{w / 2}" ry="70" fill="#6fb8d9" stroke="#4f9cc0" stroke-opacity=".35" stroke-width="5"/>'
             f'<ellipse cx="0" cy="-10" rx="{w / 2 - 30}" ry="50" fill="#86c8e4"/>'
             + ''.join(f'<path d="M{px} {py}q24-8 48 0" stroke="#e7f7fd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' for px, py in ((-w * .2, -30), (w * .1, -20), (w * .3, 24)))
             + pads + reeds, x, y, s)


def bucket(x, y, s=1.0):
    """The gardener's bucket, knocked over, water splashing."""
    return g('<path d="M-40-30L40-50L50 0L-30 20Z" fill="#9fb3c4" stroke="#6f8496" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/>'
             '<ellipse cx="45" cy="-25" rx="10" ry="27" fill="#6f8496" transform="rotate(-14 45 -25)"/>'
             '<path d="M-36-30Q0-80 36-50" stroke="#6f8496" stroke-width="4" fill="none"/>'
             '<path d="M56-24C90-30 130-10 160 10C120 14 90 6 56 0Z" fill="#9ad6f0" opacity=".9"/>', x, y, s)


def air(x, y, s=1.0):
    """Pfffuit: air lines and puffs behind the deflating frog."""
    return g('<path d="M0 0C-40 10-80 0-120 20M0 20C-50 40-90 30-140 56M0-20C-40-30-70-20-110-40" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" opacity=".85"/>' for cx, cy, r in ((-140, 24, 16), (-164, 58, 12), (-128, -44, 13), (-176, 8, 9))), x, y, s)


def note(x, y, s=1.0, c='#fff3b0'):
    return g(f'<ellipse cx="0" cy="0" rx="11" ry="8" fill="{c}" transform="rotate(-20)"/><path d="M9-3V-44l18 8" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', x, y, s)


def chorus_frog(x, y, s=1.0, flip=False):
    """A frog of the pond singing (mouth open)."""
    return g(f'<ellipse cx="0" cy="-30" rx="40" ry="30" fill="{FR}" {soft(FR_D)}/><ellipse cx="0" cy="-22" rx="24" ry="16" fill="{FR_L}"/>'
             f'<circle cx="-18" cy="-60" r="14" fill="{FR}" {soft(FR_D)}/><circle cx="18" cy="-60" r="14" fill="{FR}" {soft(FR_D)}/>'
             f'<circle cx="-18" cy="-60" r="9" fill="#fff"/><circle cx="18" cy="-60" r="9" fill="#fff"/>'
             + eye(-18, -60, 5, happy=True) + eye(18, -60, 5, happy=True)
             + '<ellipse cx="0" cy="-34" rx="12" ry="10" fill="#8a3b3f"/>', x, y, s, flip=flip)


def big_book(x, y, s=1.0):
    """The Grand Livre, open and shining, its pages coming home."""
    glow = ''.join(f'<ellipse cx="0" cy="-120" rx="{r}" ry="{r * .7:g}" fill="#fff4b8" opacity="{o}"/>' for r, o in ((360, .12), (270, .18), (190, .24)))
    lines = lambda sx: ''.join(f'<path d="M{sx} {-170 + i * 26}h{110 - (i % 3) * 22}" stroke="#d9c49a" stroke-width="6" stroke-linecap="round"/>' for i in range(5))
    flying = ''.join(g('<rect x="-34" y="-26" width="68" height="52" rx="6" fill="#fff8e6" stroke="#e7c46a" stroke-width="4"/>'
                       '<path d="M-20-8h40M-20 6h30" stroke="#d9c49a" stroke-width="4" stroke-linecap="round"/>', px, py, rot=r)
                     for px, py, r in ((-260, -360, -18), (-120, -420, 10), (110, -430, -8), (250, -350, 16)))
    return g(glow + '<path d="M-260-60L0-30L0-230L-260-250Z" fill="#fff8e6" stroke="#e7c46a" stroke-width="6" stroke-linejoin="round"/>'
             '<path d="M260-60L0-30L0-230L260-250Z" fill="#fffbf0" stroke="#e7c46a" stroke-width="6" stroke-linejoin="round"/>'
             '<path d="M-276-50L0-14L276-50L276-36L0 0L-276-36Z" fill="#c0583c"/>'
             + lines(-230) + lines(30) + flying
             + ''.join(sparkle(px, py, sc) for px, py, sc in ((-300, -200, 1.4), (300, -220, 1.2), (0, -300, 1.6), (-160, -290, .9), (170, -280, .9))), x, y, s)


def stand_table(x, y, s=1.0):
    return g(shadow(240, 18, op=.16) + '<rect x="-220" y="-150" width="30" height="150" rx="8" fill="#9a6a44"/><rect x="190" y="-150" width="30" height="150" rx="8" fill="#9a6a44"/>'
             '<rect x="-250" y="-170" width="500" height="30" rx="10" fill="#c48a58" stroke="#8a5a3c" stroke-opacity=".4" stroke-width="3"/>'
             '<path d="M-250-150Q0-90 250-150V-110Q0-60-250-110Z" fill="#e8577a" opacity=".85"/>', x, y, s)


# ─────────────────────────────── the pages ───────────────────────────────
PAGES = {
    # 91 the pond, the little frog on a water-lily; the huge ox grazing in the field; the last page on the water
    'p1': page(pond(430, 830, 820) + g(frog('sit'), 360, 826, .62) + book_page(600, 860, .75, rot=10)
               + g(ox('graze'), 1010, 870, 1.15) + paillette(120, 890, 1.0)),
    # 92 the frog on a stone, on tiptoe, looking at the ox; the bucket knocked over splashes Paillette
    'p2': page(pond(330, 850, 600) + '<ellipse cx="560" cy="806" rx="110" ry="42" fill="#a7a39a" stroke="#7c786f" stroke-opacity=".4" stroke-width="4"/>'
               + g(frog('tiptoe'), 560, 800, .72) + g(ox('stand'), 1040, 870, 1.05) + bucket(250, 690, 1.0)
               + paillette(150, 890, 1.0) + splash(160, 690, 1.0)),
    # 93-94 she puffs herself up; her little sister shakes her head; Paillette's photo flash; the ox with his bandage
    'p3': page(pond(420, 856, 720) + g(frog('puff', puff=1.8), 420, 846, .8) + g(frog('no', sister=True), 650, 872, .55)
               + g(ox('stand', bandage=True, medal=True), 1060, 870, .95) + paillette(130, 890, 1.0)
               + sparkle(230, 600, 2.4, '#ffffff') + sparkle(275, 555, 1.1, '#ffffff')),
    # 95-96 round as a balloon; the frogs of the pond sing to stop her; the ox is bored
    'p4': page(pond(470, 856, 880) + g(frog('puff', puff=2.4), 480, 846, 1.0)
               + chorus_frog(170, 880, .7) + chorus_frog(790, 890, .65, flip=True) + chorus_frog(90, 830, .5)
               + note(200, 680, 1.4) + note(790, 700, 1.2) + note(110, 620, 1.0)
               + g(ox('graze', bandage=True), 1100, 870, .85) + paillette(1000, 896, .85, flip=True)),
    # 97 pfffuit! she flies in the sky like a balloon, then falls back into the pond
    'p5': page(pond(520, 866, 800) + splash(520, 836, 1.4) + g(frog('fly'), 660, 300, 1.8) + air(480, 320, 1.6)
               + '<path d="M660 380C620 540 560 660 530 770" stroke="#fffbe0" stroke-width="7" fill="none" stroke-dasharray="2 18" stroke-linecap="round" opacity=".9"/>'
               + g(frog('no', sister=True), 900, 890, .55) + paillette(150, 890, 1.0)),
    # 98 back in the pond, small and happy; the ox winks; Lili and Lola clap; Paillette
    'p6': page(pond(450, 856, 740) + g(frog('happy'), 430, 846, .68) + g(frog('happy', sister=True), 560, 870, .52)
               + g(ox('stand', wink=True), 1080, 870, .9)
               + g(hare('stand'), 150, 890, 1.15) + g(tortoise('walk'), 800, 896, 1.05) + paillette(1010, 900, .8, flip=True)),
    # 99-100 at the castle: the Grand Livre open on the table; the ten pages fly home; Paillette and Momo
    'p7': page(stand_table(600, 880, 1.0) + big_book(600, 712, 1.0) + paillette(170, 890, 1.15) + momo(1040, 890, 1.9, flip=True)
               + g(frog('happy'), 860, 712, .4)),
    # the cast, for the cover: the frog, a little puffed up, and the ox
    'cast': page(pond(300, 860, 560) + g(frog('tiptoe'), 290, 846, .8) + g(ox('stand'), 650, 870, 1.0)),
}

ART = {
    'thumb': (80, 214, 1030, 900),
    'cover': {'bg': 'assets/storybook/meadow.webp', 'x': 50, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/meadow.webp', 'x': 48, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/meadow.webp', 'x': 40, 'fg': _D + 'p2.svg'},
        'p3': {'bg': 'assets/storybook/meadow.webp', 'x': 56, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/meadow.webp', 'x': 30, 'fg': _D + 'p4.svg'},
        'p5': {'bg': 'assets/storybook/meadow.webp', 'x': 62, 'fg': _D + 'p5.svg'},
        'p6': {'bg': 'assets/storybook/meadow.webp', 'x': 52, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/fairy.webp', 'x': 63, 'fg': _D + 'p7.svg'},
    },
}
