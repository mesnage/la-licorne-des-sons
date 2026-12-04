# -*- coding: utf-8 -*-
"""Fable 7 — « Le Chêne et le Roseau »: the album's pictures.

    python3 tools/parcours/fable_art 7             # writes assets/fables/chene-roseau/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 7 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 7 --preview   # + screenshots of every page as the album shows it

Characters: the Oak (`oak()`: a huge tree with a kind, proud face in its bark; standing, stiff in the wind, or lying in
the grass « ses racines en l'air ») and the Reed (`reed()`: a slim reed whose brown head has two eyes; straight, bent
to the water). Witnesses: Paillette and Momo (kit.py), Biquette the goat, the village children's tent. The riverbank
is drawn over the painted forest clearing (habitat « forest », already offline). Storm pages use dark cloud shapes
and wind lines, no veil over the painting. Flat fills, path / ellipse / circle / rect only; no text.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, soft, shadow, eye, INK, BLUSH, paillette, momo, sparkle, tufts, stream

SLUG = 'chene-roseau'
_D = 'assets/fables/' + SLUG + '/'

BARK, BARK_D, LEAF = '#8b6a4b', '#5e4630', ('#4f8a3e', '#5f9a4e', '#6aa955', '#78b25f')


def oak_crown(lean=0):
    blobs = [(-200, -560, 150), (170, -580, 160), (-20, -700, 170), (-260, -700, 110), (230, -720, 120), (0, -520, 140),
             (-110, -820, 120), (120, -830, 110), (-330, -600, 90), (330, -620, 90)]
    out = ''.join(f'<circle cx="{bx + lean * (-by) / 900:.0f}" cy="{by}" r="{r + 6}" fill="#3f7236" opacity=".35"/>' for bx, by, r in blobs)
    out += ''.join(f'<circle cx="{bx + lean * (-by) / 900:.0f}" cy="{by}" r="{r}" fill="{LEAF[i % 4]}"/>' for i, (bx, by, r) in enumerate(blobs))
    out += ''.join(f'<path d="M{ax} {ay}q-6 14 0 22q6-8 0-22z" fill="#a8763f"/><ellipse cx="{ax}" cy="{ay}" rx="9" ry="6" fill="#6f4e33"/>'
                   for ax, ay in ((-150, -500), (90, -520), (220, -640), (-240, -660), (20, -760), (-60, -600)))
    return out


def oak(mood='proud', wind=0):
    """The Oak, standing; origin = the ground at the foot of its trunk (about 900 high at s=1).
    mood: proud (smile, chin up), talk (open mouth), strain (teeth clenched, in the storm); wind: crown leaning."""
    face = {'proud': eye(-36, -330, 9, happy=True) + eye(36, -330, 9, happy=True)
                     + '<path d="M-26-292q26 18 52 0" fill="none" stroke="#3a2a1e" stroke-width="5" stroke-linecap="round"/>',
            'talk': eye(-36, -330, 9) + eye(36, -330, 9) + '<ellipse cx="0" cy="-288" rx="18" ry="14" fill="#4a2a20"/>',
            'strain': '<path d="M-48-340l24 8M48-340l-24 8" stroke="#3a2a1e" stroke-width="5" stroke-linecap="round"/>'
                      + eye(-34, -324, 7) + eye(34, -324, 7) + '<rect x="-24" y="-298" width="48" height="16" rx="6" fill="#fff8ec" stroke="#3a2a1e" stroke-width="4"/>'}[mood]
    trunk = ('<path d="M-110 0C-80-120-90-300-70-460L-150-560L-110-570L-40-490C-20-540 20-540 40-490L120-580L160-560L70-460C90-300 80-120 110 0Z" '
             f'fill="{BARK}" stroke="{BARK_D}" stroke-opacity=".4" stroke-width="5"/>'
             '<path d="M-150 4Q-130-30-104-20M150 4Q130-30 104-20M-60 6Q-50-14-30-8" stroke="#6f513a" stroke-width="16" fill="none" stroke-linecap="round"/>'
             '<path d="M-60-120q10-40 0-80M50-180q-8-30 4-60M-40-420q12-20 8-40" stroke="#6f513a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>')
    return (shadow(260, 30, op=.18) + trunk + oak_crown(wind) + face
            + f'<circle cx="-56" cy="-306" r="11" fill="{BLUSH}" opacity=".6"/><circle cx="56" cy="-306" r="11" fill="{BLUSH}" opacity=".6"/>')


def oak_fallen():
    """The Oak lying in the grass, roots in the air, eyes closed; origin = the ground under the trunk's middle."""
    roots = ('<path d="M-380-60C-430-120-470-140-520-130M-380-80C-420-170-440-210-430-260M-390-40C-460-60-500-40-540-10'
             'M-370-100C-380-170-360-220-320-250M-385-50C-440-20-470 10-480 40" stroke="#7a5a3e" stroke-width="16" fill="none" stroke-linecap="round"/>'
             '<path d="M-430-150l-20-20M-480-90l-24 4M-360-200l16-24" stroke="#7a5a3e" stroke-width="8" stroke-linecap="round"/>')
    trunk = (f'<path d="M-380-130C-250-110-60-120 140-100L140 0C-60-10-250 0-380-10Z" fill="{BARK}" stroke="{BARK_D}" stroke-opacity=".4" stroke-width="5"/>'
             '<ellipse cx="-385" cy="-70" rx="34" ry="64" fill="#a57d58" stroke="#6f513a" stroke-width="5"/>'
             '<path d="M-385-120q20 50 0 100" stroke="#8b6a4b" stroke-width="4" fill="none"/>')
    crown = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{LEAF[i % 4]}"/>' for i, (cx, cy, r) in enumerate(
        ((200, -90, 120), (320, -140, 130), (440, -80, 120), (300, -30, 100), (420, -20, 90), (520, -130, 90), (200, -200, 80))))
    face = (eye(-200, -66, 8, closed=True) + eye(-140, -66, 8, closed=True)
            + '<path d="M-184-38q14-8 28 0" fill="none" stroke="#3a2a1e" stroke-width="5" stroke-linecap="round"/>'
            + f'<circle cx="-226" cy="-46" r="10" fill="{BLUSH}" opacity=".6"/>')
    return shadow(480, 30, op=.16) + roots + trunk + crown + face


REED, REED_D, CAT = '#8fb85a', '#5f8a3a', '#8a5a34'


def reed(bend=0, mood='calm', h=330):
    """The Reed; origin = the water's edge at its foot. bend: 0 straight … 1 bent down to the water (to the right)."""
    tipx, tipy = 220 * bend, -h + h * .82 * bend ** 1.4
    cx, cy = 10 * bend, -h * .6
    stem = f'<path d="M0 0Q{cx:.0f} {cy:.0f} {tipx:.0f} {tipy:.0f}" stroke="{REED}" stroke-width="10" fill="none" stroke-linecap="round"/>'
    leaves = (f'<path d="M0-10Q-60-120-40-240Q-30-120 6-20Z" fill="#7aa64a"/>'
              f'<path d="M4-20Q{70 + 90 * bend:.0f} {-150 + 90 * bend:.0f} {90 + 140 * bend:.0f} {-200 + 160 * bend:.0f}Q{40 + 60 * bend:.0f} -120 10-30Z" fill="#9cc566"/>'
              '<path d="M-4 0Q-30-60-90-90Q-30-50-10 0Z" fill="#6b9a3e"/>')
    ang = -bend * 100
    # UI F1 (editor r1 P11): a thin reed with a light feathery plume (no brown cat-tail head that could read as a
    # sausage); its little face sits on the stem under the plume, discreet
    plume = ''.join(f'<path d="M0-8Q{dx * .6:.0f} {-40 + dy * .4:.0f} {dx:.0f} {-70 + dy:.0f}" stroke="#efe6c8" stroke-width="7" fill="none" stroke-linecap="round"/>'
                    for dx, dy in ((-16, 10), (-6, -6), (6, -4), (16, 12), (0, -14)))
    head = (f'<g transform="translate({tipx:.0f} {tipy:.0f}) rotate({ang:.0f})">'
            + f'<ellipse cx="0" cy="-48" rx="16" ry="40" fill="#f6efd9" opacity=".95"/>' + plume
            + f'<ellipse cx="0" cy="24" rx="12" ry="16" fill="{REED}"/>'
            + (eye(-5, 22, 3.4, closed=mood == 'sleep') + eye(5, 22, 3.4, closed=mood == 'sleep')
               if mood != 'happy' else eye(-5, 22, 3.4, happy=True) + eye(5, 22, 3.4, happy=True))
            + ('<path d="M-3 31q3 3 6 0" fill="none" stroke="#3a2a1e" stroke-width="2" stroke-linecap="round"/>' if mood != 'worry' else
               '<path d="M-3 33q3-3 6 0" fill="none" stroke="#3a2a1e" stroke-width="2" stroke-linecap="round"/>')
            + '</g>')
    others = (f'<path d="M-30 0Q-36-120-26-200" stroke="{REED_D}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>'
              f'<path d="M30 0Q34-80 40-140" stroke="{REED_D}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>')
    return others + leaves + stem + head


# ───────────────────────────── scenery of this fable ─────────────────────────────
def river(y=760):
    return stream(y, 110)


def sun(x, y, s=1.0, heavy=False):
    c = '#ffcf5a' if not heavy else '#f6b04a'
    return g(f'<circle cx="0" cy="0" r="70" fill="{c}"/>'
             + ''.join(f'<path d="M{90 * __import__("math").cos(a * .785):.0f} {90 * __import__("math").sin(a * .785):.0f}l{24 * __import__("math").cos(a * .785):.0f} {24 * __import__("math").sin(a * .785):.0f}" '
                       f'stroke="{c}" stroke-width="10" stroke-linecap="round"/>' for a in range(8)), x, y, s)


def cloud(x, y, s=1.0, dark=False):
    c1, c2 = ('#5d6475', '#4a5060') if dark else ('#fbfdff', '#e3ecf3')
    return g(f'<ellipse cx="0" cy="0" rx="150" ry="50" fill="{c2}"/><circle cx="-70" cy="-30" r="56" fill="{c1}"/>'
             f'<circle cx="10" cy="-60" r="74" fill="{c1}"/><circle cx="90" cy="-26" r="54" fill="{c1}"/><ellipse cx="0" cy="-6" rx="140" ry="40" fill="{c1}"/>', x, y, s)


def rain(seed=4, n=40, y0=80, y1=760):
    out, r = '', seed
    for _ in range(n):
        r = (r * 9301 + 49297) % 233280
        x, y = r % 1200, y0 + (r // 11) % (y1 - y0)
        out += f'<path d="M{x} {y}l-14 34" stroke="#9fc3dc" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
    return out


def wind(x, y, s=1.0):
    return g(''.join(f'<path d="M{wx} {wy}q60-30 120 0t120 0q30-20 10-40" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>'
                     for wx, wy in ((0, 0), (60, 70), (-40, 140))), x, y, s)


def tent(x, y, s=1.0, snake=False):
    inner = (shadow(150, 16, op=.16) + '<path d="M-150 0L0-220L150 0Z" fill="#f2a83a" stroke="#b87318" stroke-opacity=".5" stroke-width="5"/>'
             '<path d="M0-220L-40 0H40Z" fill="#3d2b22"/><path d="M0-220L-60 0L-20 0Z" fill="#f8c56a"/>'
             '<path d="M0-220v-30" stroke="#8a5a34" stroke-width="6"/><path d="M0-250l30 10-30 10z" fill="#d9534f"/>')
    if snake:
        inner += '<path d="M10-6q30-30 60-10t50 0" stroke="#7bbf5a" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="122" cy="-14" r="11" fill="#7bbf5a"/>'
        inner += eye(126, -18, 3.5)
    return g(inner, x, y, s)


def blanket(x, y, s=1.0):
    cells = ''.join(f'<rect x="{-150 + i * 50}" y="{-40 + j * 27}" width="50" height="27" fill="{"#e8475b" if (i + j) % 2 else "#fff6e6"}"/>' for i in range(6) for j in range(3))
    return g(f'<g transform="skewX(-20)">{cells}</g>'
             '<path d="M-60-60q20-20 40 0z" fill="#d39552"/><circle cx="60" cy="-50" r="16" fill="#e8475b"/><path d="M60-66q4-8 10-8" stroke="#5f9e45" stroke-width="3"/>', x, y, s)


def goat(x, y, s=1.0, flip=False):
    """Biquette the goat (a witness)."""
    W, D = '#f4efe6', '#c9bfae'
    inner = (shadow(70, 9) + ''.join(f'<rect x="{lx}" y="-60" width="14" height="60" rx="7" fill="{W}" {soft(D)}/>' for lx in (-46, -24, 22, 42))
             + f'<ellipse cx="0" cy="-78" rx="66" ry="36" fill="{W}" {soft(D)}/>'
             + f'<path d="M40-96Q60-130 70-150L100-140Q92-110 70-80Z" fill="{W}"/>'
             + f'<ellipse cx="86" cy="-150" rx="30" ry="24" fill="{W}" {soft(D)}/>'
             + '<path d="M72-170q-10-30 10-40M90-172q0-30 20-36" stroke="#b49b74" stroke-width="7" fill="none" stroke-linecap="round"/>'
             + f'<path d="M60-156l-26 6 22 8z" fill="{W}" {soft(D)}/>' + eye(92, -156, 5.5)
             + f'<circle cx="80" cy="-140" r="6" fill="{BLUSH}" opacity=".8"/>'
             + '<path d="M104-130q4 22-6 30q-4-14 6-30z" fill="#e7dccb"/><path d="M-62-90q-14-10-10-24" stroke="#e7dccb" stroke-width="8" fill="none" stroke-linecap="round"/>'
             + '<path d="M66-196q6-12 18-4q10-12 18 2q-8 12-18 6q-12 8-18-4z" fill="#f6a3c0"/>')
    return g(inner, x, y, s, flip)


def acorn_sprout(x, y, s=1.0):
    return g('<ellipse cx="0" cy="0" rx="20" ry="13" fill="#a8763f"/><path d="M-20-2q20-16 40 0" fill="#6f4e33"/>'
             '<path d="M0-6q4-40 0-70" stroke="#6aa955" stroke-width="6" fill="none" stroke-linecap="round"/>'
             '<path d="M0-60q-36-14-40-36q30 4 40 36zM2-70q30-20 44-12q-20 20-44 12z" fill="#78b25f"/>', x, y, s)


def pearl(x, y, s=1.0):
    return g('<circle cx="0" cy="0" r="12" fill="#e9f6fd" stroke="#9fd0ea" stroke-width="3"/><circle cx="-4" cy="-4" r="4" fill="#fff"/>', x, y, s) + sparkle(x + 20, y - 18, .7)


def grass(y=780):
    return f'<path d="M-20 {y}Q300 {y - 20} 600 {y - 4}Q900 {y - 22} 1220 {y}V900H-20Z" fill="#7fae4c" opacity=".55"/>'


PAGES = {
    # 61-62: the huge oak, the tiny reed at the water's edge; Biquette and Paillette look up
    'p1': page(river(660) + g(oak('talk'), 380, 830, .78) + g(reed(0, 'calm'), 780, 760, 1.25) + tufts(780, 765, 120, 31)
               + goat(1010, 870, 1.25, flip=True) + paillette(620, 885, 1.05)),
    # 63-64: the oak, proud, offers its shade; a pearl of water on the reed; a picnic under the tree
    'p2': page(river(660) + g(oak('proud'), 340, 830, .76) + g(reed(0, 'happy'), 860, 760, 1.25) + pearl(870, 410, 1.4)
               + blanket(450, 860, 1.0) + momo(590, 880, 1.4) + paillette(250, 885, 1.0)),
    # 65-66: a heavy sun; black clouds come from the end of the river; the reed shivers
    'p3': page(river(660) + sun(1030, 150, 1.0, heavy=True) + cloud(200, 170, 1.1, dark=True) + cloud(440, 110, .8, dark=True)
               + g(oak('proud'), 640, 830, .74) + g(reed(.15, 'worry'), 1010, 760, 1.2) + paillette(170, 885, 1.0)),
    # 67: the storm rises; the children's tent (a snake slips in); Paillette is worried
    'p4': page(cloud(200, 120, 1.4, dark=True) + cloud(620, 90, 1.2, dark=True) + cloud(1020, 140, 1.3, dark=True) + rain(7, 44)
               + river(660) + g(oak('strain', wind=40), 330, 830, .74) + wind(520, 300, 1.0) + g(reed(.45, 'worry'), 680, 760, 1.2)
               + tent(900, 870, 1.1, snake=True) + paillette(1100, 885, .8, flip=True)),
    # 68: the reed bent down to the water; the oak stiff in the wind
    'p5': page(cloud(300, 110, 1.4, dark=True) + cloud(900, 100, 1.4, dark=True) + rain(11, 50)
               + river(660) + g(oak('strain', wind=60), 340, 830, .76) + wind(600, 250, 1.2) + wind(700, 470, .9)
               + g(reed(1.0, 'worry'), 760, 760, 1.35) + tufts(760, 765, 140, 32)),
    # 69: the oak lies in the grass, roots in the air; the reed, bent, is still there
    'p6': page(cloud(250, 120, 1.0, dark=True) + cloud(1000, 120, 1.1, dark=True)
               + river(660) + g(oak_fallen(), 520, 850, .75) + g(reed(.6, 'calm'), 940, 760, 1.25)),
    # 70: morning: the reed stands up; a little acorn has sprouted near the fallen oak; the sun
    'p7': page(sun(1040, 140, 1.0) + cloud(300, 140, .8)
               + river(660) + g(oak_fallen(), 420, 850, .6) + acorn_sprout(380, 885, 1.5) + g(reed(0, 'happy'), 1080, 760, 1.25)
               + paillette(870, 890, 1.0) + sparkle(380, 760, 1.2) + sparkle(1080, 320, 1.0)),
    # the cast, for the cover: the Oak and the Reed by the river
    'cast': page(river(660) + g(oak('proud'), 450, 830, .8) + g(reed(0, 'happy'), 760, 770, 1.35) + tufts(760, 775, 140, 33)),
}

ART = {
    'thumb': (100, 60, 1060, 753),
    'cover': {'bg': 'assets/storybook/forest.webp', 'x': 50, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/forest.webp', 'x': 30, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/forest.webp', 'x': 60, 'fg': _D + 'p2.svg'},
        'p3': {'bg': 'assets/storybook/forest.webp', 'x': 80, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/forest.webp', 'x': 45, 'fg': _D + 'p4.svg'},
        'p5': {'bg': 'assets/storybook/forest.webp', 'x': 20, 'fg': _D + 'p5.svg'},
        'p6': {'bg': 'assets/storybook/forest.webp', 'x': 70, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/forest.webp', 'x': 90, 'fg': _D + 'p7.svg'},
    },
}
