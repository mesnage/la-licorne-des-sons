# -*- coding: utf-8 -*-
"""Fables pilot: the album pictures of « Le Lièvre et la Tortue » (development tool, not loaded by the game).

    python3 tools/parcours/fable_art.py        # writes assets/fables/lievre-tortue/p1.svg … p8.svg and cast.svg

Original flat drawings in the style of the painted path (assets/storybook/paillette-et-caneton.svg: flat fills, a
soft outline at 30 % opacity, pink cheeks, round eyes with a light dot). The hare is built like the rabbit kit of
js/meadow/fauna.js (long ears, big hind foot, bob tail) with a hare's long legs and black ear tips; the tortoise like
its turtle kit (dome, rim, stubby legs). Momo and Paillette are the path's own drawings. Each page is a transparent
foreground (viewBox 1200 × 900, ground at about y = 780) laid over a crop of a painted meadow of assets/storybook
(js/parcours/fables.js says which painting and where). No licensed character; no text in the pictures (a five-year-old
reads only the caption under the picture).
"""
import math, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'fables', 'lievre-tortue')

SOFT = 'stroke="{c}" stroke-opacity=".32" stroke-width="3" stroke-linejoin="round"'
INK, BLUSH = '#3a3835', '#f0a3a6'


def soft(c):
    return SOFT.format(c=c)


def g(inner, x=0, y=0, s=1.0, flip=False, rot=0):
    sx = -s if flip else s
    return f'<g transform="translate({x:g} {y:g}) rotate({rot:g}) scale({sx:g} {s:g})">{inner}</g>'


def shadow(rx, ry=None, cx=0, op=.2):
    return f'<ellipse cx="{cx}" cy="2" rx="{rx}" ry="{ry or rx * .16:g}" fill="#2f5a2a" opacity="{op}"/>'


def eye(x, y, r=7, closed=False, happy=False):
    if closed:
        return f'<path d="M{x - 8} {y}Q{x} {y + 6} {x + 8} {y}" fill="none" stroke="{INK}" stroke-width="3.2" stroke-linecap="round"/>'
    if happy:
        return f'<path d="M{x - 8} {y + 2}Q{x} {y - 8} {x + 8} {y + 2}" fill="none" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>'
    return (f'<ellipse cx="{x}" cy="{y}" rx="{r * .8:g}" ry="{r}" fill="{INK}"/>'
            f'<circle cx="{x + r * .3:g}" cy="{y - r * .4:g}" r="{r * .32:g}" fill="#fff"/>')


# ───────────────────────────── Lili, the hare ─────────────────────────────
HARE, HARE_D, HARE_L, HARE_IN = '#c99a6c', '#a87a51', '#f4e4c8', '#f3b8b9'


def hare_head(x, y, mood='open', tilt=0, ears=(-12, 10)):
    """Head centred on (x, y), facing right; mood: open, laugh, sleep, smug."""
    e1, e2 = ears
    ear = lambda ex, ang, inner=True: (
        f'<g transform="translate({ex} {y - 22}) rotate({ang})">'
        f'<path d="M0 0C-16-28-15-78-2-98C11-78 14-28 2 0Z" fill="{HARE}" {soft(HARE_D)}/>'
        + (f'<path d="M0-10C-8-32-8-70-1-84C6-70 7-32 2-10Z" fill="{HARE_IN}"/>' if inner else '')
        + f'<path d="M-7-80C-5-90-3-96-2-98C2-95 6-88 8-80C3-84-3-84-7-80Z" fill="#4a3b30"/></g>')
    mouth = {
        'open': f'<path d="M{x + 18} {y + 14}q5 5 10 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>',
        'smug': f'<path d="M{x + 14} {y + 14}q8 6 15-2" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>',
        'laugh': f'<path d="M{x + 10} {y + 10}q10 18 22 0z" fill="#8a3b3f"/><path d="M{x + 14} {y + 16}q6 6 12 0" fill="#f08c96"/>',
        'sleep': f'<path d="M{x + 18} {y + 15}q4 3 8 0" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>',
    }[mood]
    eyes = eye(x + 12, y - 6, 7.5, closed=mood == 'sleep', happy=mood == 'laugh')
    return (f'<g transform="rotate({tilt} {x} {y})">' + ear(x - 6, e1) + ear(x + 8, e2)
            + f'<ellipse cx="{x}" cy="{y}" rx="34" ry="30" fill="{HARE}" {soft(HARE_D)}/>'
            + f'<ellipse cx="{x + 20}" cy="{y + 9}" rx="17" ry="13" fill="{HARE_L}"/>'
            + f'<ellipse cx="{x + 33}" cy="{y + 3}" rx="5" ry="4" fill="#e48e98"/>'
            + eyes + f'<circle cx="{x + 4}" cy="{y + 10}" r="7" fill="{BLUSH}" opacity=".8"/>' + mouth + '</g>')


def hare(pose='run'):
    """Lili. Origin: the ground under her, facing right."""
    if pose == 'run':      # stretched leap, front paws forward, hind feet back
        return (shadow(80, 10) +
                f'<path d="M-62-70C-100-60-120-44-132-30C-120-28-96-34-70-48Z" fill="{HARE_D}"/>'          # hind leg back
                f'<ellipse cx="-128" cy="-31" rx="22" ry="8" fill="{HARE_L}" transform="rotate(-18 -128 -31)"/>'
                f'<ellipse cx="0" cy="-74" rx="74" ry="34" fill="{HARE}" {soft(HARE_D)} transform="rotate(-8 0 -74)"/>'
                f'<ellipse cx="10" cy="-60" rx="46" ry="17" fill="{HARE_L}" transform="rotate(-8 10 -60)"/>'
                f'<circle cx="-72" cy="-86" r="14" fill="#fffaf0" {soft("#c9b9a0")}/>'
                f'<path d="M52-64C78-54 100-40 118-24C104-20 84-30 60-46Z" fill="{HARE_D}"/>'                # front leg forward
                f'<ellipse cx="116" cy="-24" rx="15" ry="6" fill="{HARE_L}" transform="rotate(20 116 -24)"/>'
                f'<path d="M-30-62C-48-40-58-24-66-10C-54-8-40-24-22-50Z" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="-66" cy="-10" rx="16" ry="6" fill="{HARE_L}"/>'
                + hare_head(76, -112, 'smug', tilt=-6, ears=(-58, -44)) +
                '<path d="M-150-96h-60M-160-70h-70M-146-46h-46" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>')
    if pose == 'stand':    # upright, laughing, a paw on her belly
        return (shadow(56, 9) +
                f'<ellipse cx="-30" cy="-14" rx="34" ry="12" fill="{HARE_L}" {soft(HARE_D)}/>'
                f'<ellipse cx="24" cy="-10" rx="30" ry="10" fill="{HARE_L}" {soft(HARE_D)}/>'
                f'<circle cx="-46" cy="-58" r="13" fill="#fffaf0" {soft("#c9b9a0")}/>'
                f'<ellipse cx="-6" cy="-70" rx="44" ry="60" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="6" cy="-62" rx="26" ry="42" fill="{HARE_L}"/>'
                f'<ellipse cx="-30" cy="-36" rx="22" ry="30" fill="{HARE}" {soft(HARE_D)}/>'
                f'<path d="M22-96C40-86 46-72 36-60C30-66 22-76 14-82Z" fill="{HARE}" {soft(HARE_D)}/>'
                f'<path d="M-24-100C-44-96-56-86-58-74C-48-76-34-84-18-88Z" fill="{HARE}" {soft(HARE_D)}/>'
                + hare_head(10, -146, 'laugh', tilt=-10, ears=(-20, 4)))
    if pose == 'roll':     # on her back in the grass, legs in the air, laughing
        return (shadow(84, 11) +
                f'<path d="M-44-50C-60-90-62-118-50-128C-40-110-34-84-26-58Z" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="-50" cy="-130" rx="16" ry="7" fill="{HARE_L}" transform="rotate(-70 -50 -130)"/>'
                f'<path d="M8-56C12-90 24-112 36-114C40-98 30-76 22-52Z" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="38" cy="-116" rx="13" ry="6" fill="{HARE_L}" transform="rotate(-60 38 -116)"/>'
                f'<ellipse cx="-10" cy="-38" rx="72" ry="36" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="-6" cy="-52" rx="48" ry="18" fill="{HARE_L}"/>'
                f'<circle cx="-82" cy="-30" r="13" fill="#fffaf0" {soft("#c9b9a0")}/>'
                + hare_head(78, -42, 'laugh', tilt=24, ears=(70, 96)) +
                '<path d="M-110-120l-14-10M-100-140l-6-16M126-112l14-12M136-90l18-4" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>')
    if pose == 'sleep':    # curled on her side, ears flat, eyes closed
        return (shadow(86, 11) +
                f'<ellipse cx="0" cy="-36" rx="78" ry="36" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="6" cy="-24" rx="54" ry="16" fill="{HARE_L}"/>'
                f'<ellipse cx="-56" cy="-14" rx="34" ry="11" fill="{HARE_L}" {soft(HARE_D)}/>'
                f'<circle cx="-78" cy="-46" r="13" fill="#fffaf0" {soft("#c9b9a0")}/>'
                f'<ellipse cx="54" cy="-10" rx="24" ry="9" fill="{HARE_L}" {soft(HARE_D)}/>'
                + hare_head(70, -42, 'sleep', tilt=8, ears=(-96, -104)))
    if pose == 'graze':    # sitting, a clover leaf in her mouth, looking pleased
        return (shadow(66, 10) +
                f'<ellipse cx="-34" cy="-14" rx="36" ry="12" fill="{HARE_L}" {soft(HARE_D)}/>'
                f'<ellipse cx="-22" cy="-56" rx="56" ry="44" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="-2" cy="-48" rx="32" ry="26" fill="{HARE_L}"/>'
                f'<circle cx="-74" cy="-62" r="13" fill="#fffaf0" {soft("#c9b9a0")}/>'
                f'<path d="M22-50C30-30 32-16 30-4C22-2 18-18 14-40Z" fill="{HARE}" {soft(HARE_D)}/>'
                f'<ellipse cx="32" cy="-4" rx="14" ry="6" fill="{HARE_L}"/>'
                + hare_head(36, -104, 'smug', tilt=4, ears=(-30, -12)) +
                '<g transform="translate(76 -84)"><path d="M0 0l22 10" stroke="#4f8a3a" stroke-width="3"/>'
                '<circle cx="24" cy="6" r="7" fill="#6bab4f"/><circle cx="30" cy="14" r="7" fill="#5f9e45"/><circle cx="20" cy="16" r="7" fill="#78b85a"/></g>')
    raise ValueError(pose)


# ───────────────────────────── Lola, the tortoise ─────────────────────────────
SHELL, SHELL_D, PLATE, RIM, SKIN, SKIN_D = '#7aa067', '#55784a', '#a4c487', '#dcc684', '#c8d197', '#98a46c'


def tortoise(pose='walk', crown=False):
    """Lola. Origin: the ground under her, facing right."""
    legs = {'walk': [(-50, -10, -14), (-18, -6, 10), (30, -6, -10), (58, -10, 14)],
            'peek': [(-46, -8, 0), (-16, -6, 0), (28, -6, 0), (52, -8, 0)],
            'win': [(-50, -10, -6), (-18, -6, 6), (30, -6, -6), (58, -14, -30)]}[pose]
    out = shadow(92, 11)
    for lx, ly, a in legs:
        out += f'<ellipse cx="{lx}" cy="{ly}" rx="15" ry="17" fill="{SKIN}" {soft(SKIN_D)} transform="rotate({a} {lx} {ly})"/>'
    out += f'<path d="M-84-24l-22 6 20 6z" fill="{SKIN}" {soft(SKIN_D)}/>'
    if pose == 'peek':     # head barely out, shy
        out += (f'<ellipse cx="86" cy="-30" rx="28" ry="24" fill="{SKIN}" {soft(SKIN_D)}/>' + eye(96, -36, 7)
                + f'<circle cx="84" cy="-22" r="7" fill="{BLUSH}" opacity=".95"/><path d="M98-20q5 3 9-1" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'
                + '<path d="M70-66l-8-10M84-70l0-12M98-66l8-10" stroke="#f0a3a6" stroke-width="3" stroke-linecap="round" opacity=".8"/>')
    else:
        hy = -66 if pose == 'win' else -50
        out += (f'<path d="M54-34C70-40 80-{-hy - 4} 92 {hy + 6}L106 {hy + 14}C96-30 80-22 60-20Z" fill="{SKIN}" {soft(SKIN_D)}/>'
                f'<ellipse cx="106" cy="{hy}" rx="36" ry="31" fill="{SKIN}" {soft(SKIN_D)}/>'
                + eye(118, hy - 7, 8.5, happy=pose == 'win') + f'<circle cx="102" cy="{hy + 10}" r="8" fill="{BLUSH}" opacity=".85"/>'
                + (f'<path d="M114 {hy + 10}q12 18 26 0z" fill="#8a3b3f"/><path d="M119 {hy + 17}q7 5 15 0" fill="#f08c96"/>' if pose == 'win' else
                   f'<path d="M120 {hy + 12}q8 6 15-1" fill="none" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>'))
        if crown:
            out += clover_crown(104, hy - 30, .9)
    # the house on her back
    out += (f'<path d="M-82-22Q-78-110 0-114Q78-110 82-22Z" fill="{SHELL}" {soft(SHELL_D)}/>'
            f'<path d="M-24-96L24-96L36-62L0-44L-36-62Z" fill="{PLATE}"/>'
            f'<path d="M-44-58L-36-62L0-44L-6-26L-56-28Z" fill="{PLATE}"/><path d="M44-58L36-62L0-44L6-26L56-28Z" fill="{PLATE}"/>'
            f'<path d="M-60-74L-36-62L-24-96L-48-96Q-58-88-60-74Z" fill="{PLATE}" opacity=".85"/>'
            f'<path d="M60-74L36-62L24-96L48-96Q58-88 60-74Z" fill="{PLATE}" opacity=".85"/>'
            f'<path d="M-90-24Q0-4 90-24L88-12Q0 6-88-12Z" fill="{RIM}" {soft("#a8955a")}/>'
            '<path d="M-30-104Q-6-112 18-108" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>')
    return out


def clover_crown(x, y, s=1.0):
    leaves = ''
    for i in range(7):
        a = math.radians(-160 + i * 23)
        cx, cy = 34 * math.cos(a), 12 * math.sin(a) - 6
        leaves += (f'<g transform="translate({cx:.1f} {cy:.1f})"><circle cx="-5" cy="-4" r="7" fill="#6bab4f"/>'
                   f'<circle cx="5" cy="-4" r="7" fill="#5f9e45"/><circle cx="0" cy="4" r="7" fill="#78b85a"/></g>')
    return g(f'<ellipse cx="0" cy="0" rx="36" ry="12" fill="none" stroke="#4f8a3a" stroke-width="5"/>{leaves}'
             '<circle cx="0" cy="-14" r="6" fill="#f6d0e0"/><circle cx="-22" cy="-10" r="5" fill="#fff6c8"/>', x, y, s)


# ───────────────────────────── witnesses ─────────────────────────────
_PC = open(os.path.join(ROOT, 'assets', 'storybook', 'paillette-et-caneton.svg'), encoding='utf-8').read()
_body = _PC[_PC.find('>') + 1:_PC.find('<metadata')]
_i = _body.find('<g transform="translate(-136 4)">')
_depth, _j = 0, _i
for _m in re.finditer(r'<g\b|</g>', _body[_i:]):
    _depth += 1 if _m.group() == '<g' else -1
    if _depth == 0:
        _j = _i + _m.end()
        break
DUCK = _body[_i + len('<g transform="translate(-136 4)">'):_j - 4]
PAILLETTE = _body[:_i] + _body[_j:]


def momo(x, y, s=1.0, flip=False, rot=0, bump=False, frown=False, megaphone=False, clown=False):
    extra = ''
    if clown:       # a strawberry nose on his beak and a paper hat (the old M5 gag, now his cheer « lilala »)
        extra += ('<circle cx="36" cy="-56" r="7" fill="#e8475b"/><circle cx="34" cy="-58" r="2" fill="#fff" opacity=".7"/>'
                  '<path d="M2-82L16-118L28-80Z" fill="#7cc4e4" stroke="#4f9cc0" stroke-opacity=".4" stroke-width="2"/>'
                  '<circle cx="16" cy="-120" r="6" fill="#f6c94f"/><path d="M8-96h14M6-88h18" stroke="#fff" stroke-width="3"/>'
                  '<path d="M50-90q10-10 22-4M56-74q12-4 20 4" stroke="#f6c94f" stroke-width="4" fill="none" stroke-linecap="round"/>')
    if bump:
        extra += '<circle cx="-2" cy="-74" r="8" fill="#ef8f8f" stroke="#c46a6a" stroke-opacity=".4" stroke-width="2"/>'
        extra += '<path d="M-14-88l-6-8M2-92v-10M14-86l7-7" stroke="#f6c64f" stroke-width="3" stroke-linecap="round"/>'
    if frown:
        extra += f'<path d="M4-61l10 3" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'
    if megaphone:   # Momo calls the start: his wings around his beak, sound lines
        extra += ('<path d="M34-50l26-12M36-40l30 0M34-30l26 12" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>')
    return g(DUCK + extra, x, y, s, flip, rot)


def paillette(x, y, s=1.0, flip=False):
    return g(PAILLETTE, x, y, s, flip)


def snail(x, y, s=1.0, flip=False, sash=False):
    """Ali the snail (the judge)."""
    sp = ' '.join(f'{"M" if i == 0 else "L"}{(4 + i * 1.6) * math.cos(i * .5):.1f} {(4 + i * 1.6) * math.sin(i * .5) - 40:.1f}' for i in range(22))
    inner = (shadow(48, 7) +
             '<path d="M-46-2Q-50-14-36-16L40-16Q62-18 66-42Q70-62 60-70Q56-62 54-50Q50-30 34-28L-30-28Q-48-26-46-2Z" fill="#dccf98" stroke="#a99b62" stroke-opacity=".35" stroke-width="3"/>'
             '<path d="M58-68L54-96M64-66L72-92" stroke="#b9ab72" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="54" cy="-98" r="6" fill="#dccf98"/><circle cx="72" cy="-94" r="6" fill="#dccf98"/>'
             f'<circle cx="55" cy="-99" r="3" fill="{INK}"/><circle cx="73" cy="-95" r="3" fill="{INK}"/>'
             f'<circle cx="60" cy="-48" r="5" fill="{BLUSH}" opacity=".9"/>'
             '<circle cx="0" cy="-42" r="34" fill="#e3a36a" stroke="#b4774a" stroke-opacity=".4" stroke-width="3"/>'
             f'<path d="{sp}" fill="none" stroke="#b4774a" stroke-width="4" stroke-linecap="round"/>')
    if sash:   # the judge's ribbon
        inner += ('<path d="M-2-60l-10 26 10-6 8 8z" fill="#e8577a"/><path d="M6-60l14 24-12-4-6 10z" fill="#d9466b"/>'
                  '<circle cx="2" cy="-64" r="13" fill="#f6d36b" stroke="#d6a93c" stroke-width="3"/><circle cx="2" cy="-64" r="5" fill="#e8577a"/>')
    return g(inner, x, y, s, flip)


def dragonfly(x, y, s=1.0, rot=0, wet=False):
    """Lara the dragonfly."""
    w = 'fill="#d8f2fb" fill-opacity=".85" stroke="#8fcde3" stroke-opacity=".6" stroke-width="2"'
    inner = (f'<ellipse cx="-14" cy="-34" rx="14" ry="44" {w} transform="rotate(-28 -14 -34)"/>'
             f'<ellipse cx="14" cy="-34" rx="14" ry="44" {w} transform="rotate(30 14 -34)"/>'
             f'<ellipse cx="-30" cy="-22" rx="11" ry="36" {w} transform="rotate(-62 -30 -22)"/>'
             f'<ellipse cx="28" cy="-22" rx="11" ry="36" {w} transform="rotate(64 28 -22)"/>'
             '<path d="M-6 0L-92 6" stroke="#3e9bbd" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M-30 1l0 10M-50 3l0 10M-70 4l0 10" stroke="#2f86a6" stroke-width="3"/>'
             '<ellipse cx="6" cy="-2" rx="16" ry="12" fill="#3e9bbd"/>'
             '<circle cx="28" cy="-6" r="15" fill="#4fb0cf"/>'
             f'<circle cx="32" cy="-11" r="6" fill="{INK}"/><circle cx="34" cy="-13" r="2" fill="#fff"/>'
             f'<circle cx="26" cy="2" r="4" fill="{BLUSH}"/><path d="M34 2q4 3 7 0" fill="none" stroke="{INK}" stroke-width="2"/>')
    if wet:
        inner += ''.join(f'<path d="M{dx} {dy}q-6 11 0 15q6-4 0-15z" fill="#5ab6e0"/>' for dx, dy in ((-40, -60), (40, -70), (-70, 20), (50, 22), (0, -84), (-100, -16)))
    return g(inner, x, y, s, rot=rot)


def llama(x, y, s=1.0, flip=False, hug=False):
    """Rémi the llama."""
    L, D = '#f3e6cf', '#c9b48e'
    inner = (shadow(60, 9) +
             ''.join(f'<rect x="{lx}" y="-58" width="14" height="58" rx="7" fill="{L}" {soft(D)}/>' for lx in (-40, -16, 18, 38)) +
             f'<ellipse cx="0" cy="-74" rx="58" ry="32" fill="{L}" {soft(D)}/>'
             + ''.join(f'<circle cx="{cx}" cy="-96" r="12" fill="{L}"/>' for cx in (-36, -14, 8, 30)) +
             f'<path d="M30-90C36-140 44-170 52-186L76-182C70-160 62-120 58-84Z" fill="{L}" {soft(D)}/>'
             f'<ellipse cx="66" cy="-194" rx="24" ry="19" fill="{L}" {soft(D)}/>'
             f'<path d="M52-208l-6-26 14 18zM74-210l6-26-16 18z" fill="{L}" {soft(D)}/>'
             f'<ellipse cx="84" cy="-188" rx="10" ry="8" fill="#e8d4b4"/>' + eye(70, -200, 6.5, happy=hug)
             + f'<circle cx="62" cy="-186" r="6" fill="{BLUSH}" opacity=".85"/>'
             '<path d="M-60-80q-14 6-12 22" stroke="#c9b48e" stroke-width="8" fill="none" stroke-linecap="round"/>'
             '<path d="M30-140q14 6 30 0" stroke="#7fb8e6" stroke-width="7" fill="none"/>')
    return g(inner, x, y, s, flip)


# ───────────────────────────── scenery ─────────────────────────────
def big_tree(x, y, s=1.0, crown=True, ring=False):
    blobs = [(-120, -330, 120, '#5f9a4e'), (60, -360, 130, '#5f9a4e'), (-30, -430, 130, '#6aa955'), (-150, -420, 90, '#78b25f'),
             (110, -440, 100, '#78b25f'), (0, -300, 110, '#6aa955'), (-60, -500, 90, '#8fc46f'), (70, -520, 80, '#8fc46f')]
    canopy = ''.join(f'<circle cx="{bx}" cy="{by}" r="{r}" fill="{c}"/>' for bx, by, r, c in blobs)
    dots = ''.join(f'<circle cx="{bx}" cy="{by}" r="{r}" fill="#a8d483" opacity=".7"/>' for bx, by, r in
                   ((-80, -470, 14), (40, -480, 11), (110, -400, 12), (-140, -360, 10), (0, -380, 9), (-30, -520, 9)))
    trunk = ('<path d="M-38 0C-30-80-34-180-56-260L-20-250C-6-180 0-100 6-250L40-262C20-170 26-80 38 0Z" fill="#8b6a4b" '
             'stroke="#5e4630" stroke-opacity=".35" stroke-width="3"/>'
             '<path d="M-60 0q-24-4-30 6h130q-6-10-30-6z" fill="#7a5c40"/>')
    under = ''.join(f'<circle cx="{bx}" cy="{by + 26}" r="{r}" fill="#4a8240"/>' for bx, by, r, c in blobs[:2] + blobs[5:6])
    rim = ''.join(f'<circle cx="{bx}" cy="{by}" r="{r + 4}" fill="#3f7236" opacity=".35"/>' for bx, by, r, c in blobs)
    branch = '<path d="M20-250C60-250 90-262 120-262" stroke="#8b6a4b" stroke-width="16" stroke-linecap="round" fill="none"/>'
    edge = ''.join(f'<circle cx="{bx + r * math.cos(a):.0f}" cy="{by + r * math.sin(a):.0f}" r="{r * .28:.0f}" fill="{c}"/>'
                   for bx, by, r, c in blobs for a in (k * .9 + bx * .01 for k in range(7)))
    out = shadow(150, 20, op=.18) + trunk + branch + rim + under + canopy + edge + dots
    if crown:   # hung from the low branch, well in sight
        out += '<path d="M112-258L112-196" stroke="#7a5c40" stroke-width="4"/>' + clover_crown(112, -176, 1.5)
    if ring:
        out += finish_ring(0, 40)
    return g(out, x, y, s)


def finish_ring(x, y, s=1.0):
    """The shining ring Ali traces in the grass: the finish."""
    return g('<ellipse cx="0" cy="0" rx="170" ry="34" fill="#fff6c4" fill-opacity=".25" stroke="#f3d36b" stroke-width="9"/>'
             '<ellipse cx="0" cy="0" rx="170" ry="34" fill="none" stroke="#fffbe6" stroke-width="3" stroke-dasharray="4 16"/>'
             + ''.join(f'<path d="M{px} {py}l4-12 4 12-12-4 12-4z" fill="#fff6c4" transform="translate({px * .02:.1f} 0)"/>' for px, py in ((-150, -22), (140, -26), (60, 30), (-70, 32))), x, y, s)


def stream(y=700, h=80):
    return (f'<path d="M-20 {y}C200 {y - 30} 380 {y + 20} 600 {y}C820 {y - 22} 1000 {y + 18} 1220 {y - 6}L1220 {y + h}C1000 {y + h + 18} 820 {y + h - 24} 600 {y + h}C380 {y + h + 22} 200 {y + h - 28} -20 {y + h}Z" fill="#78c2e2"/>'
            f'<path d="M-20 {y}C200 {y - 30} 380 {y + 20} 600 {y}C820 {y - 22} 1000 {y + 18} 1220 {y - 6}" fill="none" stroke="#d5f0fb" stroke-width="6"/>'
            + ''.join(f'<path d="M{x0} {y + h / 2 + dy}q24-8 48 0" stroke="#e7f7fd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>'
                      for x0, dy in ((120, -6), (420, 8), (760, -4), (1010, 6))))


def splash(x, y, s=1.0):
    return g(''.join(f'<path d="M{dx} {dy}q-7 12 0 16q7-4 0-16z" fill="#9ad6f0"/>' for dx, dy in
                     ((-60, -40), (-30, -70), (0, -84), (34, -66), (62, -36), (-84, -6), (84, -10)))
             + '<ellipse cx="0" cy="0" rx="70" ry="14" fill="#d5f0fb" opacity=".8"/>', x, y, s)


def book_page(x, y, s=1.0, rot=-8):
    glow = ''.join(f'<ellipse cx="0" cy="-40" rx="{r}" ry="{r * .7:g}" fill="#fff4b8" opacity="{o}"/>' for r, o in ((190, .14), (140, .2), (100, .26)))
    lines = ''.join(f'<path d="M-64 {-92 + i * 20}h{110 - (i % 3) * 18}" stroke="#d9c49a" stroke-width="5" stroke-linecap="round"/>' for i in range(5))
    return g(glow + f'<g transform="rotate({rot})"><rect x="-84" y="-120" width="168" height="130" rx="10" fill="#fff8e6" stroke="#e7c46a" stroke-width="5"/>'
             + lines + '<path d="M40-36l6-16 6 16 16 6-16 6-6 16-6-16-16-6z" fill="#f6c94f"/></g>', x, y, s)


def sparkle(x, y, s=1.0, c='#fff3b0'):
    return g(f'<path d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4Z" fill="{c}"/>', x, y, s)


def zzz(x, y):
    # drawn letters (no font needed): three z, growing
    z = lambda zx, zy, k: (f'<path d="M{zx} {zy}h{22 * k:g}l-{22 * k:g} {24 * k:g}h{22 * k:g}" fill="none" stroke="#6c7fb6" '
                           f'stroke-width="{6 * k:g}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>')
    return z(x, y, 1) + z(x + 34, y - 44, 1.4) + z(x + 80, y - 104, 1.9)


def grass_front(y=870, seed=1):
    """A strip of tufts in front, so the characters stand IN the painted grass."""
    out, r = '', seed
    for i in range(48):
        r = (r * 9301 + 49297) % 233280
        x = i * 26 + r % 18 - 9
        h = 26 + r % 30
        c = ('#6f9e3f', '#82b04a', '#93bf56', '#5f8f37')[r % 4]
        out += f'<path d="M{x} {y}q4-{h} {10 + r % 6}-{h + 8}q-2 {h * .6:.0f} 6 {h + 8}z" fill="{c}"/>'
        if r % 7 == 0:
            out += f'<circle cx="{x + 6}" cy="{y - h - 6}" r="6" fill="#fff" /><circle cx="{x + 6}" cy="{y - h - 6}" r="2.5" fill="#f6c94f"/>'
    return out


def tufts(x, y, w=160, seed=1, s=1.0):
    """A few grass tufts at the feet of a character, so she stands IN the painted grass."""
    out, r = '', seed
    for i in range(int(w / 18)):
        r = (r * 9301 + 49297) % 233280
        tx = -w / 2 + i * 18 + r % 10
        h = 18 + r % 20
        c = ('#6f9e3f', '#82b04a', '#93bf56', '#5f8f37')[r % 4]
        out += f'<path d="M{tx:.0f} 4q3-{h} {8 + r % 5}-{h + 6}q-1 {h * .6:.0f} 5 {h + 6}z" fill="{c}"/>'
    return g(out, x, y, s)


def page(inner):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">{inner}</svg>\n'


# ───────────────────────────── the eight pages ─────────────────────────────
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
    'cast': page(g(hare('stand'), 380, 830, 2.0) + tufts(380, 835, 220, 17) + g(tortoise('walk'), 820, 840, 1.8) + tufts(820, 845, 300, 18)),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, svg in PAGES.items():
        with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8') as f:
            f.write(svg)
    print('wrote', len(PAGES), 'pictures to', os.path.relpath(OUT, ROOT), '(', sum(len(s) for s in PAGES.values()) // 1024, 'KB )')


if __name__ == '__main__':
    main()
