# -*- coding: utf-8 -*-
"""Fable 2 — « La Cigale et la Fourmi »: the album's pictures.

    python3 tools/parcours/fable_art 2             # writes assets/fables/cigale-fourmi/p1.svg … p7.svg and cast.svg
    python3 tools/parcours/fable_art 2 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 2 --preview   # + screenshots of every page as the album shows it

Characters: Nina the cicada (`cicada`), Fifi the ant (`ant`); witnesses from kit.py (Paillette, Momo, Rémi) and drawn
here (Lulu the bear cub, Sami the snake, Nono the hedgehog). The four-legged builder `quad()` (wolf, dog, lion,
bear, otter, horse), `winter()` (a snowy wash over a painted habitat), `snow_tufts()` and `bear_sit()` were first
drawn here and now live in kit.py (team step I), with the small pieces they use (cheek, mouth, note, flakes).
Same style and limits as kit.py: flat fills, a soft outline at 30 %, pink cheeks, round eyes; path / ellipse /
circle / rect only; no text, no licensed character.
"""
import math

from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, background, soft, shadow, eye, INK, BLUSH, paillette, momo, llama, hare, sparkle, tufts, zzz

SLUG = 'cigale-fourmi'
_D = 'assets/fables/' + SLUG + '/'


# ───────────────────────────── small shared pieces ─────────────────────────────


def leaves(seed=7, n=16, palette=('#e07b39', '#d9a03f', '#c4512f', '#e8b04a'), y0=60, y1=700):
    out, k = '', seed
    for i in range(n):
        k = (k * 9301 + 49297) % 233280
        x = k % 1200
        k = (k * 9301 + 49297) % 233280
        y = y0 + k % (y1 - y0)
        a = k % 360
        c = palette[k % len(palette)]
        out += (f'<g transform="translate({x} {y}) rotate({a})"><path d="M0-16C10-10 10 8 0 16C-10 8-10-10 0-16Z" fill="{c}"/>'
                f'<path d="M0-14V14" stroke="#8a4a22" stroke-width="2" opacity=".5"/></g>')
    return out


def wind(x, y, s=1.0):
    return g('<path d="M0 0q60-30 120 0t120 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
             '<path d="M40 40q50-24 100 0t90 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
             '<path d="M-20 -40q40-20 80 0q20 10 40-6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>', x, y, s)


def seed_grain(x, y, s=1.0, rot=0):
    return g('<ellipse cx="0" cy="0" rx="26" ry="18" fill="#d9a85a" stroke="#a87a3a" stroke-opacity=".4" stroke-width="3"/>'
             '<path d="M-14-6q14-8 28 0" stroke="#f3d08e" stroke-width="5" fill="none" stroke-linecap="round"/>', x, y, s, rot=rot)


# ───────────────────────────── Fifi, the ant ─────────────────────────────
ANT, ANT_D, ANT_L = '#b5523b', '#86372a', '#d97a5e'


def ant(pose='walk', load=False, wave=False):
    """Fifi. Origin: the ground under her, facing right. pose: walk, stand, ask, fly (in the wind), proud."""
    legs = ''
    lift = {'walk': (-10, 12, -8), 'stand': (0, 0, 0), 'ask': (0, 0, 0), 'proud': (0, 0, 0), 'fly': (-30, 30, -20)}[pose]
    for i, (lx, a) in enumerate(((-34, lift[0]), (-4, lift[1]), (24, lift[2]))):
        legs += (f'<path d="M{lx} -40 L{lx - 10 + a * .6:g} -18 L{lx - 4 + a:g} 0" fill="none" stroke="{ANT_D}" stroke-width="7" '
                 'stroke-linecap="round" stroke-linejoin="round"/>')
    body = (f'<ellipse cx="-46" cy="-50" rx="34" ry="26" fill="{ANT}" {soft(ANT_D)}/>'                        # abdomen
            f'<ellipse cx="-52" cy="-58" rx="16" ry="8" fill="{ANT_L}" opacity=".7"/>'
            f'<ellipse cx="-4" cy="-52" rx="18" ry="15" fill="{ANT}" {soft(ANT_D)}/>')                         # thorax
    arm = ''
    if load:      # both arms up, holding a seed bigger than her on her back
        arm = (f'<path d="M-2-60 L-14-96" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M6-60 L18-98" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round"/>'
               + seed_grain(0, -122, 2.0, -6))
    elif pose == 'ask':   # one arm reaching forward
        arm = (f'<path d="M4-58 L40-74 L52-90" fill="none" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<path d="M-6-58 L-14-30" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round"/>')
    elif wave or pose == 'proud':
        arm = (f'<path d="M4-58 L30-84 L28-108" fill="none" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<path d="M-6-58 L-24-34" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round"/>')
    else:
        arm = (f'<path d="M4-58 L24-40" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M-6-58 L-16-34" stroke="{ANT_D}" stroke-width="7" stroke-linecap="round"/>')
    hx, hy = 36, -84
    head = (f'<path d="M{hx - 6} {hy - 24}q-10-30-30-34" fill="none" stroke="{ANT_D}" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="{hx - 36}" cy="{hy - 58}" r="6" fill="{ANT_D}"/>'
            f'<path d="M{hx + 6} {hy - 24}q4-30 22-38" fill="none" stroke="{ANT_D}" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="{hx + 28}" cy="{hy - 62}" r="6" fill="{ANT_D}"/>'
            f'<circle cx="{hx}" cy="{hy}" r="30" fill="{ANT}" {soft(ANT_D)}/>'
            + eye(hx + 10, hy - 6, 7.5, happy=pose == 'proud') + cheek(hx + 2, hy + 12, 6)
            + mouth(hx + 16, hy + 12, 'open' if pose in ('ask', 'fly') else 'smile', 10))
    return shadow(60, 8, cx=-14) + legs + body + arm + head


# ───────────────────────────── Nina, the cicada ─────────────────────────────
CIC, CIC_D, CIC_L, WING = '#7aa25c', '#4f7a3c', '#a9c97f', '#e2f3f6'


def cicada(pose='sing'):
    """Nina. Origin: under her feet, facing right. pose: sing, laugh, shiver, dance, ask."""
    wing_a = {'sing': -18, 'laugh': -40, 'shiver': -6, 'dance': -48, 'ask': -10}[pose]
    out = shadow(56, 8)
    # wings behind (fanned when she laughs or dances)
    w = f'fill="{WING}" fill-opacity=".85" stroke="#9cc7cf" stroke-opacity=".7" stroke-width="2.5"'
    out += (f'<g transform="translate(-10 -78) rotate({wing_a})"><path d="M0 0C-40-10-110-6-130 18C-100 34-40 26 0 8Z" {w}/>'
            f'<path d="M-20 4L-110 16M-50 2L-80 22" stroke="#9cc7cf" stroke-width="2" opacity=".7"/></g>'
            f'<g transform="translate(-6 -70) rotate({wing_a * .5:g})"><path d="M0 0C-36 4-90 18-104 40C-76 46-34 30 0 10Z" {w}/></g>')
    # legs
    if pose == 'dance':
        legs = [(-20, -30, -40, -4), (10, -30, 34, -14)]
    else:
        legs = [(-24, -30, -34, 0), (2, -30, 4, 0), (24, -30, 36, 0)]
    for x1, y1, x2, y2 in legs:
        out += f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{CIC_D}" stroke-width="7" stroke-linecap="round"/>'
    # body: a plump drop shape, striped belly
    out += (f'<path d="M-60-60C-60-96-20-112 20-100C46-92 50-58 34-40C14-22-50-24-60-60Z" fill="{CIC}" {soft(CIC_D)}/>'
            f'<path d="M-44-48C-30-34 8-34 26-46" stroke="{CIC_L}" stroke-width="7" fill="none" stroke-linecap="round"/>'
            f'<path d="M-50-62C-34-50 6-50 30-62" stroke="{CIC_L}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>')
    # arms (with little round hands), drawn over the body
    hand = lambda x, y: f'<circle cx="{x}" cy="{y}" r="7" fill="{CIC_D}"/>'
    arm = lambda x1, y1, x2, y2, x3, y3: (f'<path d="M{x1} {y1}Q{x2} {y2} {x3} {y3}" fill="none" stroke="{CIC_D}" stroke-width="7" '
                                          'stroke-linecap="round"/>' + hand(x3, y3))
    if pose == 'sing':        # one arm up like a singer, the other on her heart
        out += arm(-30, -88, -52, -112, -58, -138) + arm(30, -74, 46, -60, 34, -54)
    elif pose in ('laugh', 'dance'):
        out += arm(-30, -88, -56, -110, -62, -140) + arm(34, -80, 62, -98, 70, -128)
    elif pose == 'shiver':    # arms hugging herself
        out += arm(-40, -70, -10, -50, 26, -66) + arm(30, -80, 0, -60, -26, -72)
    else:                      # ask: an arm held out
        out += arm(-30, -80, -46, -60, -40, -46) + arm(34, -76, 60, -72, 74, -90)
    # head with big round eyes on the sides, like a cicada, but friendly
    hx, hy = 40, -122
    m = {'sing': 'open', 'laugh': 'open', 'shiver': 'sad', 'dance': 'open', 'ask': 'flat'}[pose]
    out += (f'<path d="M{hx - 10} {hy - 26}q-6-22-24-30M{hx + 6} {hy - 28}q6-22 22-28" fill="none" stroke="{CIC_D}" stroke-width="4" stroke-linecap="round"/>'
            f'<ellipse cx="{hx}" cy="{hy}" rx="34" ry="30" fill="{CIC}" {soft(CIC_D)}/>'
            f'<circle cx="{hx - 26}" cy="{hy - 12}" r="14" fill="#5b3f2f"/><circle cx="{hx - 22}" cy="{hy - 17}" r="5" fill="#fff" opacity=".9"/>'
            f'<circle cx="{hx + 24}" cy="{hy - 14}" r="15" fill="#5b3f2f"/><circle cx="{hx + 29}" cy="{hy - 19}" r="5.4" fill="#fff" opacity=".9"/>'
            + cheek(hx - 12, hy + 12, 7) + cheek(hx + 26, hy + 10, 6) + mouth(hx + 7, hy + 10, m, 17))
    if pose == 'shiver':
        out += ('<path d="M-84-90l-10-6M-88-70l-12 0M-84-50l-10 6M82-120l10-6M86-100l12 0M82-80l10 6" stroke="#9ec9ea" '
                'stroke-width="4" stroke-linecap="round"/>')
    return out


def flower(x, y, s=1.0, c='#f29bb8', h=150):
    petals = ''.join(f'<ellipse cx="{24 * math.cos(math.radians(a)):.1f}" cy="{-h + 24 * math.sin(math.radians(a)):.1f}" rx="20" ry="13" '
                     f'fill="{c}" transform="rotate({a} {24 * math.cos(math.radians(a)):.1f} {-h + 24 * math.sin(math.radians(a)):.1f})"/>'
                     for a in range(0, 360, 60))
    return g(f'<path d="M0 0C-6-{h * .4:g} 6-{h * .7:g} 0-{h:g}" stroke="#5f9e45" stroke-width="8" fill="none"/>'
             f'<path d="M0-{h * .4:g}q-30-20-44 4q24 12 44-4z" fill="#6bab4f"/>' + petals
             + f'<circle cx="0" cy="-{h:g}" r="18" fill="#f6c94f"/>', x, y, s)


# ───────────────────────────── generic four-legged animals ─────────────────────────────


# ───────────────────────────── witnesses drawn here ─────────────────────────────


def snake(x, y, s=1.0, flip=False, bow=True):
    """Sami the snake, coiled, head up, greeting."""
    C, D, B = '#6fbf73', '#3f8a49', '#d8eda0'
    out = (shadow(70, 9)
           + f'<ellipse cx="0" cy="-16" rx="70" ry="18" fill="{C}" {soft(D)}/><ellipse cx="6" cy="-38" rx="50" ry="15" fill="{C}" {soft(D)}/>'
           + f'<path d="M30-40C60-52 64-96 40-120" fill="none" stroke="{C}" stroke-width="26" stroke-linecap="round"/>'
           + f'<path d="M30-40C60-52 64-96 40-120" fill="none" stroke="{B}" stroke-width="8" stroke-linecap="round" opacity=".7" transform="translate(-6 2)"/>'
           + ''.join(f'<circle cx="{cx}" cy="{cy}" r="5" fill="{D}" opacity=".35"/>' for cx, cy in ((-40, -20), (-10, -14), (24, -18), (-14, -40), (16, -42), (52, -76)))
           + f'<ellipse cx="44" cy="-136" rx="30" ry="24" fill="{C}" {soft(D)}/>' + eye(52, -142, 6.5, happy=bow)
           + cheek(40, -128, 6) + mouth(62, -128, 'smile', 10)
           + '<path d="M72-128l12 2-8 4 8 4-12 0" fill="#e8577a"/>')
    return g(out, x, y, s, flip)


def hedgehog(x, y, s=1.0, flip=False, sleep=False, leaves_on=False):
    """Nono the hedgehog."""
    C, D, F = '#8a6a52', '#5e4636', '#e9cfa8'
    spikes = ''.join(f'<path d="M{70 * math.cos(math.radians(a)):.0f} {-40 + 52 * math.sin(math.radians(a)):.0f}L{98 * math.cos(math.radians(a + 6)):.0f} {-40 + 76 * math.sin(math.radians(a + 6)):.0f}L{70 * math.cos(math.radians(a + 14)):.0f} {-40 + 52 * math.sin(math.radians(a + 14)):.0f}Z" fill="{D}"/>'
                     for a in range(170, 372, 16))
    out = shadow(70, 9) + spikes + f'<ellipse cx="0" cy="-40" rx="76" ry="48" fill="{C}" {soft(D)}/>'
    if sleep:
        out += f'<ellipse cx="54" cy="-26" rx="26" ry="22" fill="{F}"/>' + eye(60, -30, 6, closed=True) + cheek(50, -18, 6)
    else:
        out += (f'<path d="M30-50Q80-60 104-30Q90-10 40-12Z" fill="{F}" {soft(D)}/><circle cx="106" cy="-30" r="7" fill="#3a2a22"/>'
                + eye(64, -40, 6.5) + cheek(56, -26, 6) + mouth(84, -22, 'smile', 9)
                + f'<ellipse cx="40" cy="-4" rx="12" ry="6" fill="{F}"/><ellipse cx="-30" cy="-4" rx="12" ry="6" fill="{F}"/>')
    if leaves_on:
        out += ''.join(f'<g transform="translate({lx} {ly}) rotate({a})"><path d="M0-16C10-10 10 8 0 16C-10 8-10-10 0-16Z" fill="{c}"/></g>'
                       for lx, ly, a, c in ((-40, -88, -30, '#e07b39'), (0, -96, 10, '#d9a03f'), (30, -86, 40, '#c4512f'), (-66, -60, -70, '#e8b04a'), (-10, -70, 80, '#e07b39')))
    return g(out, x, y, s, flip)


def stump_house(x, y, s=1.0, door_open=False, full=False):
    """Fifi's house: an old stump with a little round door (the « souche » of M15)."""
    out = ('<path d="M-110 0C-104-60-108-130-96-170L96-170C108-130 104-60 110 0Z" fill="#9b7350" stroke="#6b4f35" stroke-opacity=".35" stroke-width="3"/>'
           '<ellipse cx="0" cy="-170" rx="96" ry="22" fill="#c69a6c" stroke="#6b4f35" stroke-opacity=".35" stroke-width="3"/>'
           '<ellipse cx="0" cy="-170" rx="60" ry="12" fill="none" stroke="#9b7350" stroke-width="4"/><ellipse cx="0" cy="-170" rx="28" ry="6" fill="none" stroke="#9b7350" stroke-width="3"/>'
           '<path d="M-110 0q-30 4-40 16h60zM110 0q30 4 40 16h-60z" fill="#8b6542"/>'
           '<path d="M-70-150v120M-30-160v150M40-156v140M76-146v110" stroke="#835f40" stroke-width="4" opacity=".5"/>')
    if door_open or full:
        out += '<path d="M-40 0V-62A40 40 0 0 1 40-62V0Z" fill="#4a3426"/>'
        if full:
            out += ''.join(seed_grain(gx, gy, .8, rot) for gx, gy, rot in ((-20, -14, 10), (16, -16, -20), (-4, -40, 30), (22, -46, 0), (-24, -56, -10)))
    else:
        out += ('<path d="M-40 0V-62A40 40 0 0 1 40-62V0Z" fill="#e8577a" stroke="#b4405f" stroke-opacity=".4" stroke-width="3"/>'
                '<path d="M0 0V-100" stroke="#b4405f" stroke-width="3" opacity=".5"/><circle cx="24" cy="-40" r="5" fill="#f6d36b"/>')
    out += '<circle cx="64" cy="-110" r="18" fill="#fff6c8" stroke="#6b4f35" stroke-opacity=".4" stroke-width="3"/><path d="M64-128v36M46-110h36" stroke="#6b4f35" stroke-width="3" opacity=".5"/>'
    return g(out, x, y, s)


def barque(x, y, s=1.0):
    return g('<path d="M-130-40Q-110 10 0 12Q110 10 130-40Z" fill="#b5784a" stroke="#7a4f2c" stroke-opacity=".4" stroke-width="3"/>'
             '<path d="M-124-38Q0-28 124-38" stroke="#d9a06a" stroke-width="8" fill="none"/>'
             '<path d="M-60-60L-150 30" stroke="#8b6a4b" stroke-width="8" stroke-linecap="round"/><ellipse cx="-150" cy="30" rx="12" ry="22" fill="#8b6a4b" transform="rotate(40 -150 30)"/>', x, y, s)


def pond(y=700, h=110):
    return (f'<ellipse cx="600" cy="{y + h / 2:g}" rx="560" ry="{h / 2:g}" fill="#78c2e2"/>'
            f'<ellipse cx="600" cy="{y + h / 2:g}" rx="560" ry="{h / 2:g}" fill="none" stroke="#d5f0fb" stroke-width="6"/>'
            + ''.join(f'<path d="M{x0} {y + h / 2 + dy}q24-8 48 0" stroke="#e7f7fd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>'
                      for x0, dy in ((220, -6), (480, 14), (760, -8), (960, 10))))


def lantern(x, y, s=1.0, lit=True):
    glow = '<circle cx="0" cy="30" r="46" fill="#fff4b8" opacity=".35"/>' if lit else ''
    return g(glow + '<path d="M0-30V0" stroke="#5e4630" stroke-width="4"/><rect x="-16" y="0" width="32" height="8" rx="3" fill="#5e4630"/>'
             f'<path d="M-20 8Q-26 34-14 56H14Q26 34 20 8Z" fill="{"#f6c94f" if lit else "#c9b98e"}" stroke="#c48a2a" stroke-opacity=".5" stroke-width="3"/>'
             '<rect x="-14" y="56" width="28" height="7" rx="3" fill="#5e4630"/>', x, y, s)


def branch(x, y, w=420, s=1.0, flip=False):
    """A branch coming in from the side (Nina sits on it in the forest)."""
    return g(f'<path d="M-40 0C{w * .3:g} -20 {w * .6:g} -10 {w:g} -40" stroke="#7a5c40" stroke-width="22" fill="none" stroke-linecap="round"/>'
             f'<path d="M{w * .5:g} -16q30-40 70-44" stroke="#7a5c40" stroke-width="10" fill="none" stroke-linecap="round"/>'
             + ''.join(f'<ellipse cx="{lx:g}" cy="{ly:g}" rx="22" ry="12" fill="{c}" transform="rotate({a} {lx:g} {ly:g})"/>'
                       for lx, ly, a, c in ((w * .55 + 70, -66, -30, '#e07b39'), (w * .9, -56, 20, '#d9a03f'), (w * .3, -30, -50, '#c4512f'), (w, -40, 40, '#e8b04a'))), x, y, s, flip)


# ───────────────────────────── the pages ─────────────────────────────
PAGES = {
    # 11-12 summer at the pond: Nina sings on a flower, Momo rows his boat, Fifi carries a seed, Lulu covers his ears
    'p1': page(barque(640, 600, .55) + momo(640, 578, .95, rot=-4)
               + flower(250, 870, 1.35) + g(cicada('sing'), 250, 672, 1.05) + note(400, 400, 1.3) + note(470, 340, 1.0, '#7a5cc4') + note(350, 320, .9, '#f39c3c')
               + g(ant('walk', load=True), 760, 870, 1.25) + tufts(760, 875, 220, 3)
               + bear_sit(1060, 880, 1.15, flip=True, ears_covered=True, expr='sad') + tufts(1060, 885, 220, 5)),
    # 13 Fifi asks for help; Nina laughs, wings fanned; Momo mimes Rémi; Rémi laughs
    'p2': page(flower(330, 860, 1.25, '#f6a35c') + g(cicada('laugh'), 330, 676, .95)
               + g(ant('ask'), 640, 860, 1.25) + tufts(640, 865, 180, 7)
               + momo(900, 860, 1.9, rot=-6) + '<path d="M915 760l-30-60 22 6zM948 760l20-62-26 10z" fill="#f3e6cf" stroke="#c9b48e" stroke-width="3"/>'
               + llama(1100, 880, 1.1, flip=True, hug=True) + tufts(1050, 885, 260, 9)),
    # 14-15 autumn in the forest: Sami greets Fifi, who stores her seeds under the stump; Paillette's lantern
    'p3': page(leaves(11, 18) + stump_house(820, 840, 1.25, door_open=True) + g(ant('walk', load=True), 600, 860, 1.05)
               + snake(300, 860, 1.25, bow=True) + lantern(1010, 470, 1.3) + '<path d="M940 440h140" stroke="#7a5c40" stroke-width="14" stroke-linecap="round"/>'
               + paillette(1080, 880, 1.15, flip=True) + tufts(600, 865, 200, 11)),
    # 16 the wind: Fifi and her last seed fly into Paillette's mane; Nina sings on her branch
    'p4': page(leaves(17, 22) + wind(160, 300, 1.4) + wind(620, 520, 1.0)
               + branch(1220, 330, 480, 1.0, flip=True) + g(cicada('sing'), 930, 292, 1.05)
               + paillette(420, 870, 1.6) + g(ant('fly'), 330, 600, .8, rot=-20) + seed_grain(250, 560, 1.2, 30)),
    # 17-18 Fifi's house is full; Nono and his nest, leaves stuck on his spines; Paillette helps
    'p5': page(leaves(23, 10) + stump_house(330, 850, 1.25, full=True) + g(ant('proud'), 520, 860, 1.05)
               + '<ellipse cx="840" cy="840" rx="130" ry="40" fill="#8b6542"/><ellipse cx="840" cy="828" rx="104" ry="28" fill="#c9a26c"/>'
               + hedgehog(840, 840, 1.15, leaves_on=True) + paillette(1110, 870, 1.05, flip=True) + tufts(520, 865, 160, 13)),
    # 19 the first snowflakes: Nina shivers; Rémi's feet in the snow, Paillette rubs them
    'p6': page(winter(780, .5, 19, pines=True) + g(cicada('shiver'), 290, 850, 1.45) + snow_tufts(290, 852, 240)
               + llama(790, 870, 1.45) + snow_tufts(790, 874, 320) + paillette(1060, 880, 1.45, flip=True) + snow_tufts(1060, 884, 260)),
    # 20 Fifi's door is shut; Nina dances in the snow to keep warm; Nono sleeps
    'p7': page(winter(790, .5, 23, 54, pines=True) + stump_house(860, 850, 1.3) + '<path d="M780 760q80-40 160 0" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round"/>'
               + g(cicada('dance'), 360, 850, 1.5, rot=-8) + snow_tufts(360, 856, 240) + note(560, 470, 1.3, '#7a9cc4')
               + hedgehog(1060, 880, .95, sleep=True) + snow_tufts(1060, 884, 220) + zzz(1000, 720)),
    # the cast, for the cover
    'cast': page(flower(380, 870, 1.5) + g(cicada('sing'), 380, 650, 1.15) + note(560, 380, 1.2) + note(500, 300, .9, '#7a5cc4')
                 + g(ant('walk', load=True), 610, 870, 1.4) + tufts(610, 875, 240, 17)),
}

ART = {
    'thumb': (150, 215, 1060, 872),
    'cover': {'bg': background('forest')[0], 'x': 50, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': background('meadow')[0], 'x': 70, 'fg': _D + 'p1.svg'},
        'p2': {'bg': background('meadow')[0], 'x': 25, 'fg': _D + 'p2.svg'},
        'p3': {'bg': background('forest')[0], 'x': 30, 'fg': _D + 'p3.svg'},
        'p4': {'bg': background('forest')[0], 'x': 75, 'fg': _D + 'p4.svg'},
        'p5': {'bg': background('forest')[0], 'x': 10, 'fg': _D + 'p5.svg'},
        'p6': {'bg': background('forest')[0], 'x': 20, 'fg': _D + 'p6.svg'},
        'p7': {'bg': background('forest')[0], 'x': 80, 'fg': _D + 'p7.svg'},
    },
}
