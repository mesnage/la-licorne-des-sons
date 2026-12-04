# -*- coding: utf-8 -*-
"""Fable 5 — « Le Rat de ville et le Rat des champs »: the album's pictures.

    python3 tools/parcours/fable_art 5             # writes assets/fables/rat-ville-champs/<page>.svg and cast.svg
    python3 tools/parcours/fable_art 5 --thumbs    # + the map's cover thumbnail (vignette.webp)
    python3 tools/parcours/fable_art 5 --preview   # + screenshots of every page as the album shows it

Characters: Ratou the country rat (warm brown, red scarf, wooden clogs) and Pacha the town rat (grey, striped
trousers, red bow tie), both from `kit.rat()`; Paillette and Momo from kit.py as witnesses. Settings: Ratou's cabin
in the snow (painted habitat « ice »), the cabin's fireside, the castle kitchen (drawn as an opaque interior over the
« peluches » painting, already in the offline list: no new background file). Same style and limits as kit.py: flat
fills, soft outline, pink cheeks, round eyes; path / ellipse / circle / rect only; no text, no licensed character.
`rat()` (first drawn here) is in kit.py since team step I: the same Ratou in fables 4 and 5, the mice of fable 6.
"""
from .kit import *  # noqa: F401,F403  (the shared drawing kit)
from .kit import g, page, soft, shadow, eye, INK, BLUSH, paillette, momo, sparkle, tufts

SLUG = 'rat-ville-champs'
_D = 'assets/fables/' + SLUG + '/'


# ───────────────────────────── scenery of this fable ─────────────────────────────
def cabin(x, y, s=1.0, glow=True, night=False):
    """Ratou's log cabin in the snow (origin: the ground at its door)."""
    wall, log = ('#8c6545', '#6f4e33') if not night else ('#6e5240', '#56402f')
    win = '#ffd77a' if glow else '#9bb7c9'
    inner = (shadow(190, 22, op=.16)
             + f'<rect x="-170" y="-200" width="340" height="200" rx="10" fill="{wall}" {soft(log)}/>'
             + ''.join(f'<path d="M-166 {-180 + i * 34}h332" stroke="{log}" stroke-width="5" stroke-linecap="round" opacity=".7"/>' for i in range(6))
             + ''.join(f'<circle cx="{cx}" cy="{-180 + i * 34}" r="9" fill="#a57d58" stroke="{log}" stroke-width="3"/>' for i in range(6) for cx in (-170, 170))
             + '<path d="M-205-188L0-330L205-188Z" fill="#7a3f33" stroke="#4f271f" stroke-opacity=".4" stroke-width="4"/>'
             + '<path d="M-215-186Q-180-215-150-200Q-110-245-60-238Q-30-300 0-326Q40-296 70-250Q120-246 150-210Q190-216 215-186Q190-176 150-190Q100-176 60-196Q20-178-20-196Q-70-176-110-194Q-160-176-215-186Z" fill="#fbfdff"/>'
             + '<rect x="-34" y="-128" width="68" height="128" rx="30" fill="#5a3b25"/><circle cx="20" cy="-62" r="6" fill="#e6b85c"/>'
             + f'<rect x="-140" y="-150" width="74" height="62" rx="8" fill="{win}" stroke="#5a3b25" stroke-width="7"/>'
             + f'<path d="M-103-150v62M-140-119h74" stroke="#5a3b25" stroke-width="5"/>'
             + f'<rect x="66" y="-150" width="74" height="62" rx="8" fill="{win}" stroke="#5a3b25" stroke-width="7"/>'
             + f'<path d="M103-150v62M66-119h74" stroke="#5a3b25" stroke-width="5"/>'
             + '<rect x="96" y="-330" width="40" height="80" fill="#8a8580"/><path d="M90-330h52" stroke="#fbfdff" stroke-width="14" stroke-linecap="round"/>'
             + ('<circle cx="122" cy="-360" r="16" fill="#e8eef3" opacity=".8"/><circle cx="140" cy="-392" r="22" fill="#e8eef3" opacity=".7"/>' if glow else '')
             + '<path d="M-240 4Q-120-22 0-8Q130-24 240 4Z" fill="#fbfdff"/>')
    return g(inner, x, y, s)


def snow_ground(y=820):
    return (f'<path d="M-20 {y}Q300 {y - 40} 600 {y - 10}Q900 {y - 36} 1220 {y}V900H-20Z" fill="#f4f8fc"/>'
            f'<path d="M-20 {y}Q300 {y - 40} 600 {y - 10}Q900 {y - 36} 1220 {y}" fill="none" stroke="#dbe6f0" stroke-width="6"/>')


def snowflakes(seed=3, n=26):
    out, r = '', seed
    for _ in range(n):
        r = (r * 9301 + 49297) % 233280
        out += f'<circle cx="{r % 1200}" cy="{(r // 7) % 520 + 20}" r="{3 + r % 5}" fill="#fff" opacity=".9"/>'
    return out


def fireside(night=False):
    """The inside of the cabin: a log wall with a big window on the painted snowy land (the painting shows through,
    like every other page: UI F1, no all-flat interior), a stone hearth with its fire, a wooden floor."""
    hole = 'M110 120H590Q620 120 620 150V560H80V150Q80 120 110 120Z'
    out = (f'<path d="M0 0H1200V900H0Z{hole}" fill="#a9805c" fill-rule="evenodd"/>'
           + ''.join(f'<path d="M{620 if 120 < 40 + i * 70 < 560 else 0} {40 + i * 70}H1200" stroke="#8a6346" stroke-width="10" opacity=".7"/>' for i in range(10))
           + ''.join(f'<path d="M0 {40 + i * 70}H80" stroke="#8a6346" stroke-width="10" opacity=".7"/>' for i in range(1, 8))
           + (f'<path d="{hole}" fill="#1d2747" opacity=".72"/><circle cx="200" cy="210" r="34" fill="#fff6c8"/><circle cx="214" cy="200" r="31" fill="#4a5584" opacity=".9"/>' if night else '')
           + f'<path d="{hole}" fill="none" stroke="#6f4e33" stroke-width="16"/>'
           + '<path d="M350 120V560M80 340H620" stroke="#6f4e33" stroke-width="10"/>'
           + '<rect x="60" y="552" width="580" height="24" rx="8" fill="#7a5a3e"/>'
           + '<rect x="0" y="690" width="1200" height="210" fill="#c99a68"/>'
           + ''.join(f'<path d="M{x} 690v210" stroke="#a87c50" stroke-width="5"/>' for x in range(60, 1200, 150))
           + '<path d="M0 690h1200" stroke="#7c5a3b" stroke-width="8"/>'
           # the hearth
           + '<path d="M700 700V330Q700 300 730 300H1110Q1140 300 1140 330V700Z" fill="#a6a39c" stroke="#77736c" stroke-opacity=".5" stroke-width="5"/>'
           + ''.join(f'<rect x="{x}" y="{y}" width="70" height="34" rx="8" fill="#b9b6ae" stroke="#8a867f" stroke-opacity=".5" stroke-width="3"/>'
                     for y in (316, 360, 404) for x in range(716 + (y // 44 % 2) * 30, 1080, 86))
           + '<path d="M770 700V520Q770 450 920 450Q1070 450 1070 520V700Z" fill="#3d2b22"/>'
           + '<path d="M820 690q20-120 60-150q-10 70 30 100q10-70 50-120q20 90 0 170z" fill="#f08a3c"/>'
           + '<path d="M860 690q16-70 40-90q0 40 24 60q10-40 30-60q10 60-6 90z" fill="#ffd166"/>'
           + '<rect x="800" y="680" width="240" height="22" rx="10" fill="#6f4e33"/>'
           + '<rect x="690" y="286" width="460" height="26" rx="8" fill="#7a5a3e"/>')
    return out


def kitchen(door_open=False):
    """The castle kitchen: a pale tiled wall with a great arched window on the painted unicorns' kingdom (the painting
    shows through: UI F1, the same painted look as the other pages), a door, a wooden floor."""
    hole = 'M430 640V250Q430 80 760 80Q1090 80 1090 250V640Z'
    out = (f'<path d="M0 0H1200V900H0Z{hole}" fill="#f3e3c9" fill-rule="evenodd"/>'
           + f'<path d="M0 420H430V640H0ZM1090 420H1200V640H1090Z" fill="#e9d2ae"/>'
           + ''.join(f'<rect x="{x}" y="{y}" width="56" height="56" rx="6" fill="#dfeaf2" stroke="#b9cbd8" stroke-width="3"/>'
                     for y in (440, 504, 568) for x in list(range(20, 400, 66)) + [1110])
           + f'<path d="{hole}" fill="none" stroke="#c9a77c" stroke-width="18"/>'
           + '<path d="M760 80V640M430 360H1090" stroke="#c9a77c" stroke-width="10"/>'
           + '<rect x="410" y="630" width="700" height="26" rx="8" fill="#d8b98c"/>'
           + '<rect x="0" y="690" width="1200" height="210" fill="#b97f54"/>'
           + ''.join(f'<path d="M{x} 690l-60 210" stroke="#9c6640" stroke-width="5"/>' for x in range(120, 1400, 160))
           + '<path d="M0 690h1200" stroke="#8a5a36" stroke-width="8"/>'
           + '<rect x="0" y="640" width="1200" height="50" fill="#e9d2ae"/>')
    # the door (left)
    if door_open:
        out += ('<path d="M60 690V180Q60 150 90 150H300Q330 150 330 180V690Z" fill="#fff4c7"/>'
                + '<path d="M90 680L100 720L520 860L560 820Z" fill="#fff4c7" opacity=".55"/>'
                + '<path d="M60 690V180Q60 150 90 150H150L150 700Z" fill="#9b6a43" stroke="#6b4428" stroke-opacity=".5" stroke-width="4"/>')
    else:
        out += ('<path d="M60 690V180Q60 150 90 150H300Q330 150 330 180V690Z" fill="#9b6a43" stroke="#6b4428" stroke-opacity=".5" stroke-width="5"/>'
                + '<rect x="96" y="200" width="200" height="200" rx="12" fill="#8a5c38"/><rect x="96" y="440" width="200" height="200" rx="12" fill="#8a5c38"/>'
                + '<circle cx="290" cy="440" r="11" fill="#e6b85c"/>')
    return out


def buffet(x, y, s=1.0, eyes=False, wink=False):
    """A tall kitchen buffet on its feet; with eyes = the two rats hiding underneath."""
    inner = ('<rect x="-190" y="-560" width="380" height="490" rx="14" fill="#c08a5c" stroke="#7d5232" stroke-opacity=".5" stroke-width="5"/>'
             '<rect x="-200" y="-580" width="400" height="34" rx="10" fill="#a87447"/>'
             '<rect x="-164" y="-520" width="150" height="190" rx="10" fill="#d7ecf5" stroke="#a87447" stroke-width="8"/>'
             '<rect x="14" y="-520" width="150" height="190" rx="10" fill="#d7ecf5" stroke="#a87447" stroke-width="8"/>'
             + ''.join(f'<rect x="{cx - 18}" y="-{y0}" width="36" height="48" rx="8" fill="{c}" stroke="#8a6346" stroke-opacity=".4" stroke-width="3"/>'
                       f'<rect x="{cx - 20}" y="-{y0 + 10}" width="40" height="12" rx="4" fill="#c9443f"/>'
                       for cx, y0, c in ((-120, 470, '#f4c56a'), (-62, 470, '#e88a5a'), (60, 470, '#b6d77a'), (116, 470, '#f4c56a')))
             + '<path d="M-164-400h150M14-400h150" stroke="#a87447" stroke-width="6"/>'
             '<rect x="-164" y="-300" width="150" height="190" rx="10" fill="#b07b4e"/><rect x="14" y="-300" width="150" height="190" rx="10" fill="#b07b4e"/>'
             '<circle cx="-30" cy="-205" r="9" fill="#e6b85c"/><circle cx="30" cy="-205" r="9" fill="#e6b85c"/>'
             '<rect x="-180" y="-70" width="28" height="70" rx="8" fill="#8f6038"/><rect x="152" y="-70" width="28" height="70" rx="8" fill="#8f6038"/>'
             '<rect x="-152" y="-70" width="304" height="66" fill="#2c211d"/>')
    if eyes:
        for ex, w in ((-70, False), (40, wink)):
            if w:
                inner += f'<path d="M{ex - 12} -34q12 8 24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
                inner += f'<ellipse cx="{ex + 38}" cy="-36" rx="9" ry="11" fill="#fff"/><circle cx="{ex + 40}" cy="-36" r="5" fill="{INK}"/>'
            else:
                inner += (f'<ellipse cx="{ex}" cy="-36" rx="9" ry="11" fill="#fff"/><circle cx="{ex + 2}" cy="-36" r="5" fill="{INK}"/>'
                          f'<ellipse cx="{ex + 38}" cy="-36" rx="9" ry="11" fill="#fff"/><circle cx="{ex + 40}" cy="-36" r="5" fill="{INK}"/>')
        inner += '<path d="M-110-18q-30 10-40 4M80-16q30 8 44 0" stroke="#f2b2b6" stroke-width="5" fill="none" stroke-linecap="round"/>'
    return g(inner, x, y, s)


def sofa(x, y, s=1.0):
    """A red velvet sofa (« un canapé de velours »)."""
    inner = (shadow(220, 18, op=.18)
             + '<rect x="-200" y="-70" width="24" height="70" rx="8" fill="#7d4a2c"/><rect x="176" y="-70" width="24" height="70" rx="8" fill="#7d4a2c"/>'
             + '<path d="M-190-260Q-190-300-150-300H150Q190-300 190-260V-120H-190Z" fill="#c4384f" stroke="#86202f" stroke-opacity=".45" stroke-width="5"/>'
             + ''.join(f'<circle cx="{cx}" cy="-220" r="6" fill="#9e2a3d"/>' for cx in (-110, 0, 110))
             + '<rect x="-210" y="-150" width="420" height="90" rx="30" fill="#d4475e" stroke="#86202f" stroke-opacity=".45" stroke-width="5"/>'
             + '<path d="M-6-148v86" stroke="#a8303f" stroke-width="5"/>'
             + '<rect x="-250" y="-220" width="70" height="160" rx="34" fill="#b8334a" stroke="#86202f" stroke-opacity=".45" stroke-width="5"/>'
             + '<rect x="180" y="-220" width="70" height="160" rx="34" fill="#b8334a" stroke="#86202f" stroke-opacity=".45" stroke-width="5"/>'
             + '<path d="M-130-280q20-10 40 0" stroke="#e8798b" stroke-width="6" fill="none" stroke-linecap="round"/>')
    return g(inner, x, y, s)


def rug(x, y, s=1.0):
    """The patterned carpet of the feast (« un tapis de Turquie », said only to the parents)."""
    inner = ('<ellipse cx="0" cy="0" rx="330" ry="78" fill="#2f6a8a"/>'
             '<ellipse cx="0" cy="0" rx="300" ry="64" fill="#c9503f"/>'
             '<ellipse cx="0" cy="0" rx="250" ry="48" fill="none" stroke="#f2c14e" stroke-width="7" stroke-dasharray="18 12"/>'
             '<ellipse cx="0" cy="0" rx="120" ry="24" fill="#f2c14e"/><ellipse cx="0" cy="0" rx="70" ry="13" fill="#2f6a8a"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="7" fill="#f7e2a6"/>' for cx, cy in ((-200, -10), (200, -10), (-160, 30), (160, 30), (0, -42), (0, 42))))
    return g(inner, x, y, s)


def cheese(x, y, s=1.0):
    return g('<path d="M-60 0L60 0L60-50L-60-14Z" fill="#f6cc4a" stroke="#c99a2c" stroke-opacity=".5" stroke-width="4"/>'
             '<path d="M-60-14L60-50L40-62Z" fill="#fbe08a"/>'
             '<circle cx="-20" cy="-14" r="8" fill="#dcae36"/><circle cx="24" cy="-24" r="10" fill="#dcae36"/><circle cx="38" cy="-8" r="6" fill="#dcae36"/>', x, y, s)


def tart(x, y, s=1.0):
    return g('<ellipse cx="0" cy="0" rx="74" ry="22" fill="#d39552" stroke="#a46a33" stroke-opacity=".5" stroke-width="4"/>'
             '<ellipse cx="0" cy="-8" rx="64" ry="17" fill="#f3d9a4"/>'
             + ''.join(f'<path d="M{cx} {cy}q-10-14 0-22q10 8 0 22z" fill="#e8475b"/>' for cx, cy in ((-40, -6), (-16, -2), (10, -8), (34, -4), (-26, -16), (22, -18), (0, -20)))
             + '<path d="M-44-34l6 8 6-8M14-36l6 8 6-8" stroke="#5f9e45" stroke-width="3" fill="none"/>', x, y, s)


def cream(x, y, s=1.0):
    return g('<path d="M-36 0Q-40-34 0-36Q40-34 36 0Z" fill="#7aa0c9" stroke="#4f6f93" stroke-opacity=".5" stroke-width="4"/>'
             '<path d="M-34-28Q-20-58 0-50Q14-70 30-46Q40-36 34-28Z" fill="#fffaf2"/>', x, y, s)


def plate_of_grains(x, y, s=1.0):
    return g('<ellipse cx="0" cy="0" rx="56" ry="14" fill="#e9d9b8" stroke="#bfa77a" stroke-width="3"/>'
             + ''.join(f'<circle cx="{-30 + i * 9}" cy="{-4 - (i % 3) * 3}" r="4.5" fill="#d9a85a"/>' for i in range(8))
             + '<circle cx="28" cy="-10" r="11" fill="#7b4a8f"/><circle cx="40" cy="-4" r="10" fill="#8e5aa3"/><path d="M30-20q4-8 10-8" stroke="#5f9e45" stroke-width="3" fill="none"/>', x, y, s)


def notes(x, y, s=1.0):
    """Music notes of Ratou's song (drawn, no font)."""
    n = lambda nx, ny, k: (f'<ellipse cx="{nx}" cy="{ny}" rx="{10 * k:g}" ry="{8 * k:g}" fill="#5b4b8a" transform="rotate(-20 {nx} {ny})"/>'
                           f'<path d="M{nx + 9 * k:g} {ny}v-{40 * k:g}q12 6 18 16" stroke="#5b4b8a" stroke-width="{4 * k:g}" fill="none" stroke-linecap="round"/>')
    return g(n(0, 0, 1) + n(46, -40, 1.2) + n(100, -12, .9), x, y, s)


def candle(x, y, s=1.0):
    glow = ''.join(f'<circle cx="0" cy="-80" r="{r}" fill="#ffe7a1" opacity="{o}"/>' for r, o in ((110, .12), (70, .18), (40, .26)))
    return g(glow + '<ellipse cx="0" cy="0" rx="34" ry="9" fill="#c9a77c"/><rect x="-14" y="-62" width="28" height="62" rx="5" fill="#fff6e6" stroke="#d9c49a" stroke-width="3"/>'
             '<path d="M0-62v-8" stroke="#3a3835" stroke-width="3"/><path d="M0-96q-12 16 0 26q12-10 0-26z" fill="#ffb347"/>', x, y, s)


def table(x, y, s=1.0):
    return g('<rect x="-150" y="-110" width="300" height="22" rx="6" fill="#8c6545"/><rect x="-130" y="-90" width="18" height="90" fill="#6f4e33"/>'
             '<rect x="112" y="-90" width="18" height="90" fill="#6f4e33"/>', x, y, s)


def mouse_hole(x, y, s=1.0):
    return g('<path d="M-60 0V-50Q-60-100 0-100Q60-100 60-50V0Z" fill="#2c211d"/>'
             '<path d="M-70 0V-50Q-70-110 0-110Q70-110 70-50V0" fill="none" stroke="#c9a77c" stroke-width="6"/>', x, y, s)


def speed(x, y, s=1.0):
    return g('<path d="M0 0h-70M10 26h-90M0 52h-60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>', x, y, s)


def noise(x, y, s=1.0):
    """« Toc ! »: shock lines around a knock (drawn, no letters)."""
    return g('<path d="M0-40l10-30M30-20l30-16M34 14l32 8M-30-24l-24-24M-34 12l-30 10" stroke="#f2a83a" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M-14-10l10-14 8 10 12-12 0 18 14 2-12 10 6 14-16-6-8 14-4-16-16 0 12-10z" fill="#ffd166"/>', x, y, s)


def bundle(x, y, s=1.0):
    """Ratou's little travel bundle on a stick."""
    return g('<path d="M-60 40L60-60" stroke="#8c6545" stroke-width="8" stroke-linecap="round"/>'
             '<path d="M40-70Q60-110 90-80Q110-50 80-40Q50-36 40-70Z" fill="#d9534f"/>'
             '<circle cx="62" cy="-66" r="5" fill="#f7d3c4"/><circle cx="80" cy="-54" r="5" fill="#f7d3c4"/>', x, y, s)


def footprints(x, y, n=5, s=1.0):
    return g(''.join(f'<ellipse cx="{-i * 70}" cy="{(i % 2) * 18}" rx="12" ry="7" fill="#c9d7e4"/>' for i in range(n)), x, y, s)


PAGES = {
    # 41-42: the cabin in the snow; Ratou reads the letter at his door, Paillette has brought it
    'p1': page(snowflakes(5) + cabin(600, 700, 1.15) + snow_ground(800)
               + g(rat(RATOU, 'smile', 'letter'), 480, 860, 1.25) + paillette(910, 860, 1.4, flip=True)
               + sparkle(560, 560, 1.2) + sparkle(640, 520, .8)),
    # 43: by the fire, Ratou sings, Pacha pouts in front of his plate of grains and plums
    'p2': page(fireside() + table(570, 840, 1.5) + plate_of_grains(570, 660, 1.5)
               + g(rat(RATOU, 'sing', 'up'), 300, 870, 1.5) + notes(400, 360, 1.3)
               + g(rat(PACHA, 'pout', 'down'), 850, 870, 1.45, flip=True)),
    # 44: the departure in the snow: Pacha elegant in his striped trousers, Ratou in his clogs with his bundle
    'p3': page(snowflakes(9, 18) + cabin(1060, 620, .62, glow=False) + snow_ground(790) + footprints(520, 860, 6)
               + g(rat(PACHA, 'smile', 'out', 'stand'), 380, 860, 1.5)
               + bundle(790, 760, 1.0) + g(rat(RATOU, 'smile', 'down'), 660, 860, 1.4)
               + momo(940, 860, 1.6, flip=True, megaphone=True) + paillette(220, 870, .95)),
    # 45-46: the castle kitchen: the velvet sofa, the feast on the carpet; Ratou has just jumped on the sofa
    'p4': page(kitchen() + sofa(860, 690, 1.0) + g(rat(RATOU, 'scared', 'up', 'sit'), 860, 560, .8)
               + rug(470, 800, 1.0) + cheese(360, 790, 1.0) + tart(560, 800, 1.0) + cream(440, 830, .9)
               + g(rat(PACHA, 'smile', 'out'), 220, 860, 1.05) + sparkle(560, 700, 1.0)),
    # 47: « Toc ! »: the door opens, light comes in; the two rats run to the little hole in the wall
    'p5': page(kitchen(door_open=True) + mouse_hole(1040, 690, 1.2) + noise(330, 300, 1.4)
               + g(rat(PACHA, 'scared', 'out', 'run'), 900, 850, 1.05) + speed(780, 740, 1.2)
               + g(rat(RATOU, 'scared', 'out', 'run'), 640, 860, 1.05) + speed(520, 760, 1.2)
               + '<path d="M470 860q30-10 60 0q30 10 60 0" stroke="#fffaf2" stroke-width="9" fill="none" stroke-linecap="round"/>'),
    # 48-49: under the buffet, two pairs of eyes; Pacha winks
    'p6': page(kitchen() + buffet(620, 860, 1.25, eyes=True, wink=True) + sparkle(820, 760, .8)),
    # 50: back in the cabin, at night: the candle, Ratou eats his grains in peace, Paillette beside him
    'p7': page(fireside(night=True)
               + table(500, 800, 1.2) + candle(560, 668, 1.1) + plate_of_grains(420, 668, 1.1)
               + g(rat(RATOU, 'eat', 'bowl', 'sit'), 330, 860, 1.3)
               + paillette(830, 870, 1.5, flip=True)),
    # the cast, for the cover: Ratou and Pacha in front of the cabin
    'cast': page(snowflakes(2, 20) + cabin(540, 640, .8) + snow_ground(800)
                 + g(rat(RATOU, 'smile', 'out'), 360, 860, 1.6) + g(rat(PACHA, 'wink', 'down'), 700, 860, 1.6, flip=True)),
}

ART = {
    # the map's thumbnail: this part of the cover (x0, y0, x1, y1 of the 1200 × 900 page, ratio 360:260)
    'thumb': (130, 221, 1070, 900),
    'cover': {'bg': 'assets/storybook/ice.webp', 'x': 30, 'fg': _D + 'cast.svg'},
    'pages': {
        'p1': {'bg': 'assets/storybook/ice.webp', 'x': 20, 'fg': _D + 'p1.svg'},
        'p2': {'bg': 'assets/storybook/ice.webp', 'x': 8, 'fg': _D + 'p2.svg'},
        'p3': {'bg': 'assets/storybook/ice.webp', 'x': 78, 'fg': _D + 'p3.svg'},
        'p4': {'bg': 'assets/storybook/fairy.webp', 'x': 74, 'fg': _D + 'p4.svg'},
        'p5': {'bg': 'assets/storybook/fairy.webp', 'x': 74, 'fg': _D + 'p5.svg'},
        'p6': {'bg': 'assets/storybook/fairy.webp', 'x': 74, 'fg': _D + 'p6.svg'},
        'p7': {'bg': 'assets/storybook/ice.webp', 'x': 8, 'fg': _D + 'p7.svg'},
    },
}
