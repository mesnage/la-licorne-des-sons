# -*- coding: utf-8 -*-
"""Shared drawing kit of the fable albums (development tool, not loaded by the game).

Original flat drawings in the style of the painted path (assets/storybook/paillette-et-caneton.svg: flat fills, a
soft outline at 30 % opacity, pink cheeks, round eyes with a light dot). Each album page is a transparent foreground
(viewBox 1200 × 900, ground at about y = 780, `page()`) laid over a crop of a painted habitat of assets/storybook
(`background()`, chosen per page in the fable's art module). No licensed character; no text in the pictures (a
five-year-old reads only the caption under the picture). Keep to path / ellipse / circle / rect with flat fills: no
filters, gradients or patterns (performance rules of CLAUDE.md, and the print view).

Characters: Lili the hare (`hare`, built like the rabbit of js/meadow/fauna.js), Lola the tortoise (`tortoise`, like its
turtle), the path's friends as witnesses (`paillette`, `momo` the duckling, `snail` Ali, `dragonfly` Lara, `llama` Rémi).
Scenery: `big_tree`, `clover_crown`, `finish_ring`, `stream`, `splash`, `book_page` (the Grand Livre's page), `sparkle`,
`zzz`, `tufts` / `grass_front` (so characters stand IN the painted grass). Add a new character kit here when two
fables share it (Maître Renard: fables 6, 8, 9; Ratou: 4, 5), otherwise in the fable's own module.
"""
import math, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))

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




# ───────────────────────────── backgrounds (the painted habitats of the path) ─────────────────────────────
# the full paintings behind the album pages (assets/storybook); x = horizontal crop in % (object-position x% 55%)
BACKGROUNDS = {'meadow': 'assets/storybook/meadow.webp', 'forest': 'assets/storybook/forest.webp', 'jungle': 'assets/storybook/jungle.webp',
               'beach': 'assets/storybook/beach.webp', 'ice': 'assets/storybook/ice.webp', 'peluches': 'assets/storybook/peluches.webp',
               'fairy': 'assets/storybook/fairy.webp'}


def background(habitat_or_path, x=50):
    """A page's painted background: a habitat name (BACKGROUNDS) or a file of the fable's own folder."""
    return BACKGROUNDS.get(habitat_or_path, habitat_or_path), x


# ───────────────────── shared characters and pieces of fables 2-10 (team step I, 4 Dec 2026) ─────────────────────
# Moved here from the writers' modules so every fable draws the SAME animal: quad() (four-legged builder: wolf, dog,
# horse, lion, otter… from fable 2), winter() / snow_tufts() / flakes(), bear_sit() (Lulu, Papa and Papi Ours), cheek(),
# mouth() and note(); Ratou the rat (rat(): fables 4 and 5, also Pacha and the mice of fable 6) and Maître Renard
# (fox(): fables 6, 8 and 9).

def cheek(x, y, r=7, op=.8):
    return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{BLUSH}" opacity="{op}"/>'


def mouth(x, y, kind='smile', w=10):
    if kind == 'smile':
        return f'<path d="M{x - w / 2:g} {y:g}q{w / 2:g} {w * .5:g} {w:g} 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    if kind == 'open':      # singing / laughing
        return (f'<path d="M{x - w * .6:g} {y - 2:g}q{w * .6:g} {w * 1.5:g} {w * 1.2:g} 0z" fill="#8a3b3f"/>'
                f'<path d="M{x - w * .3:g} {y + w * .45:g}q{w * .3:g} {w * .3:g} {w * .6:g} 0" fill="#f08c96"/>')
    if kind == 'o':         # howl, surprise
        return f'<ellipse cx="{x:g}" cy="{y + 2:g}" rx="{w * .32:g}" ry="{w * .45:g}" fill="#8a3b3f"/>'
    if kind == 'sad':
        return f'<path d="M{x - w / 2:g} {y + 4:g}q{w / 2:g} {-w * .45:g} {w:g} 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    if kind == 'flat':
        return f'<path d="M{x - w / 2:g} {y:g}h{w:g}" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    raise ValueError(kind)


def note(x, y, s=1.0, c='#e8577a'):
    """A music note drawn with shapes (no font)."""
    return g(f'<ellipse cx="0" cy="0" rx="9" ry="7" fill="{c}" transform="rotate(-20)"/><rect x="6" y="-34" width="4" height="34" rx="2" fill="{c}"/>'
             f'<path d="M8-34q14 4 14 16q-4-8-14-8z" fill="{c}"/>', x, y, s)


def flakes(seed=3, n=40, y0=0, y1=820, r=(4, 9)):
    out, k = '', seed
    for i in range(n):
        k = (k * 9301 + 49297) % 233280
        x = k % 1200
        k = (k * 9301 + 49297) % 233280
        y = y0 + k % max(1, (y1 - y0))
        rr = r[0] + k % (r[1] - r[0] + 1)
        out += f'<circle cx="{x}" cy="{y}" r="{rr}" fill="#fff" opacity=".9"/>'
    return out


def snow_pine(x, y, s=1.0):
    """A pine heavy with snow (the winter forest behind the characters)."""
    out = '<rect x="-12" y="-60" width="24" height="60" fill="#6a5240"/>'
    for i, (w, h) in enumerate(((150, 120), (120, 110), (86, 100))):
        yy = -50 - i * 70
        out += (f'<path d="M{-w / 2} {yy}L0 {yy - h}L{w / 2} {yy}Z" fill="#3c6e50"/>'
                f'<path d="M{-w / 2 + 6} {yy - 2}Q0 {yy - 34} {w / 2 - 6} {yy - 2}Q0 {yy - 18} {-w / 2 + 6} {yy - 2}Z" fill="#f7fbff"/>')
    out += '<path d="M-22-262L0-300L22-262Q0-276-22-262Z" fill="#f7fbff"/>'
    return g(out, x, y, s)


def winter(ground=760, wash=.38, seed=5, n=46, pines=False):
    """Snow over a painted summer habitat: a pale wash, a snow blanket in front and falling flakes. `pines` (UI F1,
    editor r1 P11: « a winter background, not a green summer forest »): a stronger cold wash and a row of snowy pines
    on the horizon, so the painted forest reads as a winter forest."""
    out = f'<rect x="0" y="0" width="1200" height="900" fill="#eef4fb" opacity="{max(wash, .55) if pines else wash}"/>'
    if pines:
        k = seed
        for i in range(9):
            k = (k * 9301 + 49297) % 233280
            out += snow_pine(40 + i * 140 + k % 50, ground + 30 + k % 30, .55 + (k % 40) / 100)
    return (out
            + f'<path d="M0 {ground}C160 {ground - 30} 300 {ground + 10} 460 {ground - 12}C640 {ground - 36} 820 {ground + 6} 980 {ground - 18}'
            f'C1080 {ground - 28} 1160 {ground - 10} 1200 {ground - 16}V900H0Z" fill="#f7fbff"/>'
            f'<path d="M0 {ground}C160 {ground - 30} 300 {ground + 10} 460 {ground - 12}C640 {ground - 36} 820 {ground + 6} 980 {ground - 18}'
            f'C1080 {ground - 28} 1160 {ground - 10} 1200 {ground - 16}" fill="none" stroke="#d6e4f2" stroke-width="6"/>'
            + flakes(seed, n))


def snow_tufts(x, y, w=160, s=1.0):
    """Little snow drifts at a character's feet (the winter version of kit.tufts): low, so the feet stay visible."""
    return g(f'<ellipse cx="0" cy="6" rx="{w / 2:g}" ry="12" fill="#ffffff"/>'
             f'<ellipse cx="{-w * .22:g}" cy="2" rx="{w * .14:g}" ry="10" fill="#ffffff"/>'
             f'<ellipse cx="{w * .25:g}" cy="3" rx="{w * .1:g}" ry="9" fill="#ffffff"/>', x, y, s)


def quad(c, pose='stand', expr='smile', flip=False):
    """A four-legged animal built from a spec dict `c` (see WOLF, DOG… below), facing right, origin on the ground.
    pose: stand, walk, run, sit, lie (head down, cheek on the ground), sleep, howl (sit, head up), beg (sit, paws up).
    expr: smile, open, sad, o, flat, sleep, happy."""
    L, H, LL, LW, R = c['L'], c['H'], c['LL'], c.get('LW', 18), c['R']
    C, D, B = c['C'], c['D'], c.get('B', c['C'])
    out = ''
    sit = pose in ('sit', 'howl', 'beg')
    low = pose in ('lie', 'sleep')
    by = -H * .95 if low else (-LL - H * .55)
    tilt = -32 if sit else (-6 if pose == 'run' else 0)
    if sit:
        by = -LL * .55 - H * .7
    # ---- tail (behind)
    tx, ty = -L * .92, by - H * .1
    t = c.get('tail', 'short')
    if t == 'bushy':
        out += (f'<path d="M{tx + 10:g} {ty:g}C{tx - 40:g} {ty - 10:g} {tx - 70:g} {ty + (30 if low else -30):g} {tx - 86:g} {ty + (40 if low else -10):g}'
                f'C{tx - 60:g} {ty + (54 if low else 20):g} {tx - 30:g} {ty + 30:g} {tx + 10:g} {ty + 18:g}Z" fill="{C}" {soft(D)}/>'
                f'<path d="M{tx - 70:g} {ty + (36 if low else -14):g}q-10 4-16 {12 if low else 4}q14 4 22-2z" fill="{B}"/>')
    elif t == 'curl':
        out += f'<path d="M{tx + 8:g} {ty:g}C{tx - 30:g} {ty - 10:g} {tx - 40:g} {ty - 50:g} {tx - 14:g} {ty - 54:g}" fill="none" stroke="{C}" stroke-width="14" stroke-linecap="round"/>'
    elif t == 'tuft':
        out += (f'<path d="M{tx + 8:g} {ty:g}C{tx - 30:g} {ty + 10:g} {tx - 50:g} {ty - 30:g} {tx - 60:g} {ty - (10 if low else 50):g}" fill="none" stroke="{C}" stroke-width="10" stroke-linecap="round"/>'
                f'<ellipse cx="{tx - 62:g}" cy="{ty - (14 if low else 56):g}" rx="14" ry="18" fill="{c.get("M", D)}"/>')
    elif t == 'long':
        out += f'<path d="M{tx + 8:g} {ty + 4:g}C{tx - 60:g} {ty + 30:g} {tx - 90:g} {ty - 30:g} {tx - 130:g} {ty - 10:g}" fill="none" stroke="{c.get("T", B)}" stroke-width="7" stroke-linecap="round"/>'
    elif t == 'otter':
        out += f'<path d="M{tx + 12:g} {ty - 12:g}C{tx - 40:g} {ty - 4:g} {tx - 70:g} {ty + 30:g} {tx - 90:g} {ty + 50:g}C{tx - 50:g} {ty + 40:g} {tx - 20:g} {ty + 20:g} {tx + 12:g} {ty + 16:g}Z" fill="{C}" {soft(D)}/>'
    elif t == 'horse':
        out += f'<path d="M{tx + 10:g} {ty - 14:g}C{tx - 30:g} {ty:g} {tx - 40:g} {ty + 60:g} {tx - 30:g} {ty + 90:g}C{tx - 10:g} {ty + 60:g} {tx:g} {ty + 20:g} {tx + 14:g} {ty + 12:g}Z" fill="{c.get("M", D)}"/>'
    else:   # short
        out += f'<circle cx="{tx + 6:g}" cy="{ty - 4:g}" r="{max(8, H * .18):g}" fill="{C}" {soft(D)}/>'
    # ---- legs
    def leg(x, top, ang, front, folded=False):
        col = c.get('LEG', C) if front else c.get('LEG', D if c.get('dark_back') else C)
        if folded:
            return (f'<ellipse cx="{x:g}" cy="-{LW * .7:g}" rx="{LW * 1.6:g}" ry="{LW * .75:g}" fill="{col}" {soft(D)}/>'
                    f'<ellipse cx="{x + LW * 1.2:g}" cy="-{LW * .6:g}" rx="{LW * .7:g}" ry="{LW * .55:g}" fill="{c.get("PAW", B)}"/>')
        hgt = -top
        return (f'<g transform="translate({x:g} {top:g}) rotate({ang:g})"><rect x="{-LW / 2:g}" y="0" width="{LW:g}" height="{hgt:g}" rx="{LW / 2:g}" fill="{col}" {soft(D)}/>'
                f'<ellipse cx="{LW * .25:g}" cy="{hgt - 2:g}" rx="{LW * .72:g}" ry="{LW * .45:g}" fill="{c.get("PAW", col)}"/></g>')
    fx, bx = L * .52, -L * .55
    if low:
        out += leg(bx - 10, 0, 0, False, True) + leg(bx + 30, 0, 0, False, True)
    elif sit:
        out += (f'<ellipse cx="{bx + 10:g}" cy="-{LL * .32:g}" rx="{H * .62:g}" ry="{LL * .4:g}" fill="{C}" {soft(D)}/>'    # haunch
                f'<ellipse cx="{bx + 40:g}" cy="-6" rx="{LW * 1.3:g}" ry="{LW * .5:g}" fill="{c.get("PAW", B)}"/>')
    else:
        a1, a2 = {'stand': (0, 0), 'walk': (14, -14), 'run': (40, -46)}.get(pose, (0, 0))
        top = by + H * .4
        out += leg(bx - 12, top, -a1 * .8, False) + leg(fx - 6, top, a2 * .8, False)
    # ---- body
    out += (f'<g transform="rotate({tilt} {0 if not sit else -L * .4:g} {by:g})"><ellipse cx="0" cy="{by:g}" rx="{L:g}" ry="{H:g}" fill="{C}" {soft(D)}/>'
            f'<ellipse cx="{L * .1:g}" cy="{by + H * .45:g}" rx="{L * .7:g}" ry="{H * .42:g}" fill="{B}"/></g>')
    if c.get('ribs') and pose != 'sleep':   # a thin wolf: his ribs show under the fur
        out += ''.join(f'<path d="M{rx_:g} {by - H * .2:g}q6 {H * .35:g} 0 {H * .7:g}" stroke="{D}" stroke-width="3" fill="none" opacity=".45"/>' for rx_ in (-10, 6, 22))
    if low:
        out += leg(fx - 10, 0, 0, True, True) + leg(fx + 24, 0, 0, True, True)
    elif sit:
        out += leg(L * .3, by + H * .3, 0, True) + leg(L * .3 + LW * 1.3, by + H * .3, 0, True)
    elif pose != 'beg':
        a1, a2 = {'stand': (0, 0), 'walk': (14, -14), 'run': (40, -46)}.get(pose, (0, 0))
        top = by + H * .4
        out += leg(bx + 18, top, a1, True) + leg(fx + 16, top, a2 * -1 if pose == 'run' else a2, True)
    if pose == 'beg':
        out += leg(L * .3, by + H * .1, 0, True)
        out += (f'<g transform="translate({L * .55:g} {by - H * .2:g}) rotate(-50)"><rect x="-8" y="0" width="16" height="{LL * .7:g}" rx="8" fill="{C}" {soft(D)}/></g>')
    # ---- mane / collar (between body and head)
    hx = L * (.95 if not sit else .7)
    hy = by - H * (.55 if not low else .1) - (R * .6 if sit else 0)
    if pose in ('lie', 'sleep'):
        hx, hy = L * 1.0, -R * .95
    if pose == 'howl':
        hy -= R * .4
    if c.get('mane'):
        n, rr = 14, R * 1.55
        out += ''.join(f'<circle cx="{hx + rr * math.cos(i * 2 * math.pi / n):.1f}" cy="{hy + rr * math.sin(i * 2 * math.pi / n):.1f}" r="{R * .55:.1f}" fill="{c["M"]}"/>' for i in range(n))
        out += f'<circle cx="{hx:g}" cy="{hy:g}" r="{rr:g}" fill="{c["M"]}"/>'
        out += ''.join(f'<circle cx="{hx + rr * .8 * math.cos(i * 2 * math.pi / n + .2):.1f}" cy="{hy + rr * .8 * math.sin(i * 2 * math.pi / n + .2):.1f}" r="{R * .35:.1f}" fill="{c.get("M2", c["M"])}"/>' for i in range(n))
    if c.get('neck') and not low:     # the horse: a long neck, the head up and forward
        ndx, ndy, nw = c['neck']
        nx0, ny0 = L * .65, by - H * .35
        hx, hy = hx + ndx, hy + ndy
        out += (f'<path d="M{nx0 - nw * .6:g} {ny0 + nw * .4:g}L{hx - R * .5:g} {hy:g}" stroke="{C}" stroke-width="{nw:g}" stroke-linecap="round"/>'
                + (f'<path d="M{nx0 - nw * .9:g} {ny0 - nw * .1:g}L{hx - R * .9:g} {hy - R * .6:g}" stroke="{c.get("M", D)}" stroke-width="{nw * .45:g}" stroke-linecap="round"/>' if c.get('mane_horse') else ''))
    # ---- head (rotated for howl, low for lie)
    rot = -28 if pose == 'howl' else (8 if low else 0)
    head = ''
    ear = c.get('ear', 'point')
    if ear == 'point':
        head += (f'<path d="M{-R * .55:g} {-R * .55:g}L{-R * .75:g} {-R * 1.55:g}L{-R * .05:g} {-R * .85:g}Z" fill="{C}" {soft(D)}/>'
                 f'<path d="M{-R * .5:g} {-R * .7:g}L{-R * .62:g} {-R * 1.3:g}L{-R * .2:g} {-R * .88:g}Z" fill="{c.get("IN", "#f3b8b9")}"/>'
                 f'<path d="M{R * .15:g} {-R * .8:g}L{R * .35:g} {-R * 1.6:g}L{R * .75:g} {-R * .6:g}Z" fill="{C}" {soft(D)}/>'
                 f'<path d="M{R * .27:g} {-R * .85:g}L{R * .38:g} {-R * 1.35:g}L{R * .6:g} {-R * .7:g}Z" fill="{c.get("IN", "#f3b8b9")}"/>')
    elif ear == 'round':
        head += (f'<circle cx="{-R * .55:g}" cy="{-R * .8:g}" r="{R * .42:g}" fill="{C}" {soft(D)}/><circle cx="{-R * .55:g}" cy="{-R * .8:g}" r="{R * .24:g}" fill="{c.get("IN", "#f3b8b9")}"/>'
                 f'<circle cx="{R * .45:g}" cy="{-R * .85:g}" r="{R * .42:g}" fill="{C}" {soft(D)}/><circle cx="{R * .45:g}" cy="{-R * .85:g}" r="{R * .24:g}" fill="{c.get("IN", "#f3b8b9")}"/>')
    elif ear == 'big':   # rat: big round ears
        head += (f'<circle cx="{-R * .5:g}" cy="{-R * .85:g}" r="{R * .6:g}" fill="{C}" {soft(D)}/><circle cx="{-R * .5:g}" cy="{-R * .85:g}" r="{R * .38:g}" fill="{c.get("IN", "#f3b8b9")}"/>'
                 f'<circle cx="{R * .35:g}" cy="{-R * .95:g}" r="{R * .6:g}" fill="{C}" {soft(D)}/><circle cx="{R * .35:g}" cy="{-R * .95:g}" r="{R * .38:g}" fill="{c.get("IN", "#f3b8b9")}"/>')
    elif ear == 'flop':  # dog
        head += (f'<path d="M{-R * .7:g} {-R * .5:g}C{-R * 1.2:g} {-R * .4:g} {-R * 1.2:g} {R * .5:g} {-R * .8:g} {R * .7:g}C{-R * .5:g} {R * .5:g} {-R * .4:g} 0 {-R * .3:g} {-R * .6:g}Z" fill="{c.get("E", D)}" {soft(D)}/>')
    elif ear == 'horse':
        head += (f'<path d="M{-R * .3:g} {-R * .7:g}L{-R * .35:g} {-R * 1.5:g}L{R * .1:g} {-R * .85:g}Z" fill="{C}" {soft(D)}/>'
                 f'<path d="M{R * .05:g} {-R * .8:g}L{R * .15:g} {-R * 1.55:g}L{R * .45:g} {-R * .8:g}Z" fill="{C}" {soft(D)}/>')
    sn = c.get('snout', .6)
    head += (f'<ellipse cx="0" cy="0" rx="{R:g}" ry="{R * .92:g}" fill="{C}" {soft(D)}/>'
             f'<ellipse cx="{R * (.55 + sn * .35):g}" cy="{R * .3:g}" rx="{R * (.35 + sn * .35):g}" ry="{R * .42:g}" fill="{c.get("S", B)}" {soft(D)}/>'
             f'<ellipse cx="{R * (.55 + sn * .9):g}" cy="{R * .08:g}" rx="{R * .17:g}" ry="{R * .13:g}" fill="{c.get("N", "#4a3b30")}"/>')
    if c.get('mask'):   # the pale face of the wolf
        head += f'<path d="M{-R * .2:g} {R * .1:g}Q{R * .3:g} {-R * .2:g} {R * .7:g} {R * .05:g}Q{R * .4:g} {R * .75:g} {-R * .1:g} {R * .6:g}Z" fill="{c["mask"]}" opacity=".9"/>'
        head += (f'<ellipse cx="{R * (.55 + sn * .35):g}" cy="{R * .3:g}" rx="{R * (.35 + sn * .35):g}" ry="{R * .42:g}" fill="{c.get("S", B)}"/>'
                 f'<ellipse cx="{R * (.55 + sn * .9):g}" cy="{R * .08:g}" rx="{R * .17:g}" ry="{R * .13:g}" fill="{c.get("N", "#4a3b30")}"/>')
    ex, ey = R * .25, -R * .22
    if expr in ('sleep',):
        head += eye(ex, ey, R * .15, closed=True)
    else:
        head += eye(ex, ey, R * .16, happy=expr == 'happy')
    if c.get('glasses'):
        head += f'<circle cx="{ex:g}" cy="{ey:g}" r="{R * .26:g}" fill="none" stroke="#6b4f2c" stroke-width="4"/><path d="M{ex - R * .26:g} {ey:g}L{-R * .7:g} {ey - R * .1:g}" stroke="#6b4f2c" stroke-width="3"/>'
    head += cheek(R * .05, R * .3, R * .14)
    mk = {'smile': 'smile', 'open': 'open', 'sad': 'sad', 'o': 'o', 'flat': 'flat', 'sleep': 'flat', 'happy': 'open'}[expr]
    head += mouth(R * (.6 + sn * .4), R * .55, mk, R * .32)
    out += g(head, hx, hy, 1, rot=rot)
    if c.get('collar'):
        cx_, cy_ = hx - R * .55, hy + R * .75
        out += (f'<path d="M{cx_ - R * .2:g} {cy_ - R * .55:g}Q{cx_ + R * .25:g} {cy_ + R * .2:g} {cx_ + R * .85:g} {cy_ - R * .05:g}" fill="none" stroke="{c["collar"]}" stroke-width="{R * .2:g}" stroke-linecap="round"/>'
                f'<circle cx="{cx_ + R * .35:g}" cy="{cy_ + R * .2:g}" r="{R * .14:g}" fill="#f6d36b" stroke="#d6a93c" stroke-width="2"/>')
    return g(shadow(L * 1.05, H * .2) + out, 0, 0, 1, flip)


BEAR = dict(L=62, H=50, LL=34, LW=24, R=44, C='#a8743f', D='#7a522a', B='#d7b07f', S='#e3c497', ear='round', IN='#d7a07a', snout=.4, tail='short')


def bear_sit(x, y, s=1.0, flip=False, book=False, ears_covered=False, glasses=False, hat=False, expr='smile', fish=False):
    """Lulu the bear cub (s ≈ 1), Papa Ours (s ≈ 1.6), Papi Ours (glasses, hat): sitting upright, facing right."""
    C, D, B = BEAR['C'], BEAR['D'], BEAR['B']
    out = shadow(70, 10)
    out += (f'<ellipse cx="-30" cy="-14" rx="30" ry="16" fill="{C}" {soft(D)}/><ellipse cx="34" cy="-14" rx="30" ry="16" fill="{C}" {soft(D)}/>'
            f'<ellipse cx="-14" cy="-12" rx="14" ry="10" fill="{B}"/><ellipse cx="50" cy="-12" rx="14" ry="10" fill="{B}"/>'
            f'<ellipse cx="0" cy="-74" rx="62" ry="68" fill="{C}" {soft(D)}/><ellipse cx="6" cy="-62" rx="38" ry="46" fill="{B}"/>')
    hx, hy = 8, -172
    head = (f'<circle cx="{hx - 34}" cy="{hy - 34}" r="18" fill="{C}" {soft(D)}/><circle cx="{hx - 34}" cy="{hy - 34}" r="10" fill="#d7a07a"/>'
            f'<circle cx="{hx + 34}" cy="{hy - 34}" r="18" fill="{C}" {soft(D)}/><circle cx="{hx + 34}" cy="{hy - 34}" r="10" fill="#d7a07a"/>'
            f'<ellipse cx="{hx}" cy="{hy}" rx="50" ry="46" fill="{C}" {soft(D)}/>'
            f'<ellipse cx="{hx + 6}" cy="{hy + 16}" rx="24" ry="17" fill="#e3c497"/><ellipse cx="{hx + 8}" cy="{hy + 6}" rx="9" ry="7" fill="#4a3b30"/>'
            + eye(hx - 14, hy - 10, 7, closed=expr == 'sleep', happy=expr == 'happy') + eye(hx + 26, hy - 10, 7, closed=expr == 'sleep', happy=expr == 'happy')
            + cheek(hx - 26, hy + 10, 8) + cheek(hx + 38, hy + 10, 8) + mouth(hx + 8, hy + 26, 'open' if expr == 'laugh' else ('sad' if expr == 'sad' else 'smile'), 12))
    if glasses:
        head += (f'<circle cx="{hx - 14}" cy="{hy - 10}" r="13" fill="none" stroke="#6b4f2c" stroke-width="4"/><circle cx="{hx + 26}" cy="{hy - 10}" r="13" fill="none" stroke="#6b4f2c" stroke-width="4"/>'
                 f'<path d="M{hx - 1} {hy - 10}h14" stroke="#6b4f2c" stroke-width="4"/>')
    if hat:
        head += (f'<rect x="{hx - 44}" y="{hy - 58}" width="88" height="12" rx="6" fill="#5a6f8f"/>'
                 f'<path d="M{hx - 30} {hy - 52}Q{hx - 28} {hy - 92} {hx} {hy - 94}Q{hx + 28} {hy - 92} {hx + 30} {hy - 52}Z" fill="#6f86a8"/>')
    out += head
    if book:
        out += ('<g transform="translate(14 -92)"><path d="M-40 0L0 8L40 0L40 50L0 58L-40 50Z" fill="#e8577a"/>'
                '<path d="M-36 2L0 9L0 54L-36 47Z" fill="#fff8e6"/><path d="M36 2L0 9L0 54L36 47Z" fill="#fff3d6"/>'
                '<path d="M-28 16l20 4M-28 26l20 4M28 16l-20 4M28 26l-20 4" stroke="#d9c49a" stroke-width="3"/></g>')
        out += f'<ellipse cx="-30" cy="-60" rx="14" ry="12" fill="{C}" {soft(D)}/><ellipse cx="56" cy="-60" rx="14" ry="12" fill="{C}" {soft(D)}/>'
    elif ears_covered:     # paws over the ears
        out += (f'<path d="M-40-110Q-60-140-44-176" stroke="{C}" stroke-width="26" fill="none" stroke-linecap="round"/>'
                f'<path d="M52-110Q72-140 58-176" stroke="{C}" stroke-width="26" fill="none" stroke-linecap="round"/>'
                f'<circle cx="-42" cy="-180" r="18" fill="{C}" {soft(D)}/><circle cx="58" cy="-180" r="18" fill="{C}" {soft(D)}/>')
    elif fish:            # Papa Ours fishing: a rod held in front
        out += (f'<ellipse cx="40" cy="-80" rx="16" ry="13" fill="{C}" {soft(D)}/>'
                '<path d="M44-84L190-200" stroke="#8b6a4b" stroke-width="6" stroke-linecap="round"/>'
                '<path d="M190-200Q205-120 200-40" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>')
    else:
        out += f'<ellipse cx="-44" cy="-70" rx="15" ry="22" fill="{C}" {soft(D)}/><ellipse cx="58" cy="-70" rx="15" ry="22" fill="{C}" {soft(D)}/>'
    return g(out, x, y, s, flip)


# ───────────────────── Ratou (le rat des champs) and his cousin Pacha (fables 4, 5; the mice of fable 6) ─────────────────────
RATOU = dict(fur='#b8977a', dark='#8d6f56', light='#efdcc6', outfit='scarf')


PACHA = dict(fur='#a3a3b1', dark='#77778a', light='#e4e4ec', outfit='trousers')


MOUSE = dict(fur='#b9b4ae', dark='#8f8983', light='#efe9e2', outfit=None)


EAR_IN, NOSE = '#f2b2b6', '#e5848f'


def rat(who=RATOU, mood='smile', arms='down', pose='stand', clogs=None):
    """A rat standing on its hind legs, facing right; origin = the ground under it (about 230 high at s=1).
    mood: smile, sing, pout, scared, wink, sleep, eat; arms: down, letter, up, out, bowl; pose: stand, run, sit."""
    F, Dk, L = who['fur'], who['dark'], who['light']
    clogs = (who is RATOU) if clogs is None else clogs
    out = shadow(58, 9)
    lean = {'stand': 0, 'run': 14, 'sit': 0}[pose]
    # tail
    out += f'<path d="M-36-34C-90-30-120-14-132-40C-140-58-128-74-112-70" fill="none" stroke="{EAR_IN}" stroke-width="7" stroke-linecap="round"/>'
    # feet
    if pose == 'run':
        feet = [(-46, -16, -30), (34, -6, 10)]
    elif pose == 'sit':
        feet = [(-6, -6, 0), (34, -6, 0)]
    else:
        feet = [(-18, -6, 0), (22, -6, 0)]
    for fx, fy, a in feet:
        if clogs:
            out += (f'<g transform="rotate({a} {fx} {fy})"><path d="M{fx - 22} {fy + 4}Q{fx - 24} {fy - 16} {fx} {fy - 16}'
                    f'Q{fx + 24} {fy - 14} {fx + 26} {fy + 4}Z" fill="#c98b4e" {soft("#8a5a2e")}/>'
                    f'<path d="M{fx - 10} {fy - 12}q8-4 18 0" stroke="#e7b77a" stroke-width="3" fill="none" stroke-linecap="round"/></g>')
        else:
            out += f'<ellipse cx="{fx}" cy="{fy}" rx="21" ry="8" fill="{EAR_IN}" {soft("#c97a80")} transform="rotate({a} {fx} {fy})"/>'
    body = ''
    by = -78 if pose != 'sit' else -66
    body += f'<ellipse cx="0" cy="{by}" rx="46" ry="{60 if pose != "sit" else 50}" fill="{F}" {soft(Dk)}/>'
    body += f'<ellipse cx="10" cy="{by + 8}" rx="27" ry="{38 if pose != "sit" else 30}" fill="{L}"/>'
    if who.get('outfit') == 'trousers':     # Pacha's striped trousers (« un beau pantalon »)
        body += (f'<path d="M-45 {by + 4}Q-47 -14-30-10L-6-10L1-34L8-10L30-10Q47-14 45 {by + 4}Q0 {by + 20}-45 {by + 4}Z" fill="#3f5a8c" {soft("#26385c")}/>'
                 + ''.join(f'<path d="M{x} {by + 14}L{x + (1 if x > 0 else -1) * 2} -16" stroke="#9db4dd" stroke-width="3.5" stroke-linecap="round"/>'
                           for x in (-34, -21, 16, 29)))
    # arms
    hand = lambda x, y: f'<circle cx="{x}" cy="{y}" r="9" fill="{EAR_IN}" {soft("#c97a80")}/>'
    if arms == 'letter':
        body += (f'<path d="M14 {by - 22}Q40 {by - 18} 52 {by - 34}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 f'<g transform="rotate(-14 66 {by - 52})"><rect x="40" y="{by - 84}" width="54" height="66" rx="4" fill="#fffaf0" stroke="#d9c49a" stroke-width="3"/>'
                 + ''.join(f'<path d="M48 {by - 72 + i * 12}h{36 - (i % 2) * 10}" stroke="#c9b48e" stroke-width="3.5" stroke-linecap="round"/>' for i in range(4))
                 + f'<circle cx="80" cy="{by - 28}" r="6" fill="#e05a5a"/></g>' + hand(52, by - 34))
    elif arms == 'up':
        body += (f'<path d="M-22 {by - 30}Q-52 {by - 56}-56 {by - 84}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 f'<path d="M24 {by - 30}Q54 {by - 56} 60 {by - 84}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 + hand(-56, by - 86) + hand(60, by - 86))
    elif arms == 'out':
        body += (f'<path d="M-24 {by - 20}Q-56 {by - 14}-70 {by - 26}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 f'<path d="M26 {by - 20}Q56 {by - 12} 72 {by - 24}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 + hand(-70, by - 26) + hand(72, by - 24))
    elif arms == 'bowl':
        body += (f'<path d="M24 {by - 14}Q44 {by - 2} 52 {by - 14}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 f'<path d="M32 {by - 14}q22 26 46 0z" fill="#7aa0c9" {soft("#4f6f93")}/>'
                 + ''.join(f'<circle cx="{40 + i * 7}" cy="{by - 16 - (i % 2) * 3}" r="4" fill="#d9a85a"/>' for i in range(5))
                 + hand(52, by - 14))
    else:
        body += (f'<path d="M-30 {by - 16}Q-40 {by + 6}-34 {by + 22}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 f'<path d="M30 {by - 16}Q42 {by + 6} 36 {by + 22}" stroke="{F}" stroke-width="15" fill="none" stroke-linecap="round"/>'
                 + hand(-34, by + 24) + hand(36, by + 24))
    # neck: Ratou's red scarf, Pacha's bow tie
    hy = by - 62
    if who.get('outfit') == 'scarf':
        body += (f'<ellipse cx="6" cy="{hy + 12}" rx="34" ry="11" fill="#d9534f" {soft("#a33a37")}/>'
                 f'<path d="M-18 {hy + 16}l-14 30 14-4 6 10 6-30z" fill="#c9443f"/>'
                 f'<circle cx="-6" cy="{hy + 12}" r="3" fill="#f7d3c4"/><circle cx="14" cy="{hy + 10}" r="3" fill="#f7d3c4"/>')
    elif who.get('outfit') == 'trousers':
        body += (f'<path d="M10 {hy + 12}l-18-10v20zM10 {hy + 12}l18-10v20z" fill="#d94a5a" {soft("#9c2f3c")}/>'
                 f'<circle cx="10" cy="{hy + 12}" r="5" fill="#b8384a"/>')
    # head
    hx = 22
    hd = (f'<circle cx="{hx - 18}" cy="{hy - 42}" r="23" fill="{F}" {soft(Dk)}/><circle cx="{hx - 18}" cy="{hy - 42}" r="14" fill="{EAR_IN}"/>'
          f'<circle cx="{hx + 16}" cy="{hy - 46}" r="21" fill="{F}" {soft(Dk)}/><circle cx="{hx + 16}" cy="{hy - 46}" r="12" fill="{EAR_IN}"/>'
          f'<ellipse cx="{hx}" cy="{hy - 6}" rx="38" ry="34" fill="{F}" {soft(Dk)}/>'
          f'<ellipse cx="{hx + 32}" cy="{hy + 4}" rx="24" ry="17" fill="{L}" {soft(Dk)}/>'
          f'<circle cx="{hx + 55}" cy="{hy}" r="7" fill="{NOSE}"/>'
          f'<path d="M{hx + 44} {hy + 8}l30 4M{hx + 44} {hy + 12}l28 12M{hx + 40} {hy + 6}l26-6" stroke="{Dk}" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
          f'<circle cx="{hx + 8}" cy="{hy + 12}" r="8" fill="{BLUSH}" opacity=".85"/>')
    ex, ey = hx + 20, hy - 12
    if mood == 'sleep':
        hd += eye(ex, ey, 7, closed=True)
    elif mood == 'wink':
        hd += f'<path d="M{ex - 8} {ey + 1}q8 5 16 0" fill="none" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>'
    elif mood in ('smile', 'sing', 'eat'):
        hd += eye(ex, ey, 7.5, happy=mood == 'sing')
    else:
        hd += eye(ex, ey, 7.5)
    if mood == 'pout':
        hd += (f'<path d="M{ex - 10} {ey - 14}l16 5" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
               f'<path d="M{hx + 34} {hy + 18}q6-4 12 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    elif mood == 'sing':
        hd += f'<ellipse cx="{hx + 38}" cy="{hy + 18}" rx="7" ry="9" fill="#8a3b3f"/>'
    elif mood == 'scared':
        hd += (f'<ellipse cx="{hx + 38}" cy="{hy + 18}" rx="5" ry="6" fill="#8a3b3f"/>'
               f'<path d="M{ex + 12} {ey - 20}q6 8 0 14q-6-6 0-14z" fill="#9ad6f0"/>')
    elif mood == 'eat':
        hd += (f'<path d="M{hx + 32} {hy + 16}q7 7 14 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
               f'<circle cx="{hx + 52}" cy="{hy + 18}" r="5" fill="#d9a85a"/>')
    elif mood != 'sleep':
        hd += f'<path d="M{hx + 32} {hy + 16}q7 7 14 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
    return out + f'<g transform="rotate({lean} 0 -40)">' + body + hd + '</g>'


# ───────────────────── Maître Renard, the fox (fables 6, 8, 9) ─────────────────────
FOX, FOX_D, FOX_L, FOX_K = '#e07a35', '#b65a22', '#fbeedd', '#5a3a2a'


def fox_head(x, y, mood='open', tilt=0, red=False):
    """Head centred on (x, y), snout to the right. mood: open, smug, wide (mouth open), sad, shut (eyes closed, happy), vexed,
    dizzy (crossed eyes, after a fall: fable 6)."""
    ears = (f'<path d="M{x - 26} {y - 14}L{x - 30} {y - 66}L{x - 2} {y - 26}Z" fill="{FOX}" {soft(FOX_D)}/>'
            f'<path d="M{x - 24} {y - 22}L{x - 27} {y - 56}L{x - 8} {y - 28}Z" fill="{FOX_K}"/>'
            f'<path d="M{x + 2} {y - 26}L{x + 14} {y - 72}L{x + 26} {y - 20}Z" fill="{FOX}" {soft(FOX_D)}/>'
            f'<path d="M{x + 7} {y - 28}L{x + 14} {y - 62}L{x + 21} {y - 26}Z" fill="{FOX_K}"/>')
    if mood == 'sad':   # ears flat, folded back
        ears = (f'<path d="M{x - 18} {y - 18}L{x - 66} {y - 34}L{x - 22} {y - 4}Z" fill="{FOX}" {soft(FOX_D)}/>'
                f'<path d="M{x - 22} {y - 16}L{x - 56} {y - 28}L{x - 24} {y - 8}Z" fill="{FOX_K}"/>'
                f'<path d="M{x - 2} {y - 24}L{x - 50} {y - 46}L{x - 8} {y - 12}Z" fill="{FOX}" {soft(FOX_D)}/>')
    head = (f'<ellipse cx="{x}" cy="{y}" rx="36" ry="30" fill="{FOX}" {soft(FOX_D)}/>'
            f'<path d="M{x + 14} {y - 14}Q{x + 44} {y - 10} {x + 68} {y + 2}Q{x + 60} {y + 18} {x + 30} {y + 22}Q{x + 12} {y + 18} {x + 8} {y + 4}Z" fill="{FOX}" {soft(FOX_D)}/>'
            f'<path d="M{x - 14} {y + 10}Q{x + 20} {y + 34} {x + 62} {y + 10}Q{x + 50} {y + 26} {x + 26} {y + 28}Q{x} {y + 28} {x - 14} {y + 10}Z" fill="{FOX_L}"/>'
            f'<ellipse cx="{x + 68}" cy="{y + 2}" rx="7" ry="6" fill="{FOX_K}"/><circle cx="{x + 66}" cy="{y}" r="2" fill="#fff" opacity=".7"/>')
    if mood in ('smug', 'shut'):
        eyes = eye(x + 16, y - 8, 7, happy=True)
    elif mood == 'vexed':   # UI F1 (fable 6, « Pas pour moi ! »): eyes half shut under a frowning brow, looking away
        eyes = (f'<ellipse cx="{x + 16}" cy="{y - 5}" rx="5.6" ry="4.6" fill="{INK}"/>'
                f'<path d="M{x + 6} {y - 10}h20" stroke="{FOX}" stroke-width="7" stroke-linecap="round"/>'
                f'<path d="M{x + 4} {y - 22}l24 8" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>')
    elif mood == 'sad':
        eyes = eye(x + 16, y - 6, 7, closed=True)
    elif mood == 'dizzy':
        eyes = f'<path d="M{x + 8} {y - 16}l16 16M{x + 24} {y - 16}l-16 16" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>'
    else:
        eyes = eye(x + 16, y - 8, 7)
    if mood == 'smug':     # a half-closed knowing eye and a lifted brow
        eyes += f'<path d="M{x + 6} {y - 22}q10-6 20 0" fill="none" stroke="{FOX_K}" stroke-width="3" stroke-linecap="round"/>'
    mouth = {
        'open': f'<path d="M{x + 36} {y + 16}q8 6 16 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>',
        'smug': f'<path d="M{x + 30} {y + 14}q12 10 24-2" fill="none" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>',
        'shut': f'<path d="M{x + 30} {y + 14}q12 10 24-2" fill="none" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>',
        'wide': f'<path d="M{x + 26} {y + 12}Q{x + 42} {y + 44} {x + 60} {y + 12}Z" fill="#8a3b3f"/><path d="M{x + 34} {y + 22}q8 8 18 0" fill="#f08c96"/>',
        'sad': f'<path d="M{x + 32} {y + 20}q10-6 20 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>',
        'vexed': f'<path d="M{x + 30} {y + 20}q12-9 24 2" fill="none" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>',
        'dizzy': f'<path d="M{x + 32} {y + 20}q5-5 10 0t10 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>',
    }[mood]
    cheek = (f'<ellipse cx="{x + 2}" cy="{y + 8}" rx="{14 if red else 8}" ry="{10 if red else 6}" fill="{"#e8505b" if red else BLUSH}" opacity="{.8 if red else .85}"/>')
    return f'<g transform="rotate({tilt} {x} {y})">' + ears + head + eyes + cheek + mouth + '</g>'


def fox_tail(x, y, rot=0, low=False):
    """The big tail from (x, y), sweeping behind (to the left), white tip."""
    d = ('M0 0C-40-10-90-40-118-90C-128-112-116-128-98-122C-84-80-50-44-4-26Z' if not low else
         'M0 0C-40 4-86 6-122 -6C-140-12-138-30-118-30C-84-20-44-22-4-16Z')
    tip = ('M-98-122C-116-128-128-112-118-90C-112-80-104-76-96-80C-104-94-104-110-98-122Z' if not low else
           'M-118-30C-138-30-140-12-122-6C-112-2-104-6-102-12C-110-14-114-22-118-30Z')
    return g(f'<path d="{d}" fill="{FOX}" {soft(FOX_D)}/><path d="{tip}" fill="{FOX_L}"/>', x, y, rot=rot)


def fox(pose='sit', mood=None, red=False):
    """Maître Renard. Origin: the ground under him, facing right.
    sit (looking up), walk (on four legs, nose down), lap (his tongue in a plate on the floor at about x = 150), bow (on his hind legs, a paw on his heart), catch (sitting,
    mouth open to the sky), proud (standing, smug), sad (walking, tail and ears low), stuck (his head in a vase),
    jump (stretched upward, front paws reaching: fable 6), fallen (on his back, paws up, dizzy: fable 6)."""
    sock = lambda x0, y0, h, w=13: (f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="{w / 2:g}" fill="{FOX}" {soft(FOX_D)}/>'
                                    f'<rect x="{x0}" y="{y0 + h - 22}" width="{w}" height="22" rx="{w / 2:g}" fill="{FOX_K}"/>')
    if pose in ('sit', 'catch'):
        m = mood or ('wide' if pose == 'catch' else 'open')
        return (shadow(70, 10) + fox_tail(-36, -14, rot=24)
                + f'<ellipse cx="-24" cy="-38" rx="44" ry="36" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="0" cy="-92" rx="40" ry="64" fill="{FOX}" {soft(FOX_D)} transform="rotate(12 0 -92)"/>'
                + f'<ellipse cx="14" cy="-96" rx="22" ry="44" fill="{FOX_L}" transform="rotate(12 14 -96)"/>'
                + sock(10, -64, 64) + sock(30, -60, 60)
                + f'<ellipse cx="-34" cy="-6" rx="26" ry="9" fill="{FOX_K}"/>'
                + fox_head(26, -166, m, tilt=-28 if pose == 'catch' else -18, red=red))
    if pose in ('walk', 'sad', 'lap'):
        m = mood or ('sad' if pose == 'sad' else 'open')
        return (shadow(92, 11) + fox_tail(-66, -78, rot=-6 if pose == 'walk' else 0, low=pose == 'sad')
                + sock(-60, -66, 66) + sock(40, -64, 64)
                + f'<ellipse cx="-4" cy="-82" rx="80" ry="36" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="18" cy="-62" rx="52" ry="14" fill="{FOX_L}"/>'
                + sock(-36, -62, 62) + sock(60, -60, 60)
                + fox_head(96 if pose == 'lap' else 92, {'walk': -96, 'sad': -84, 'lap': -52}[pose], m,
                           tilt={'walk': 18, 'sad': 10, 'lap': 34}[pose], red=red)
                + (f'<path d="M150-6q8 10 16 0" fill="#f08c96"/>' if pose == 'lap' else ''))
    if pose in ('bow', 'proud'):
        m = mood or ('smug' if pose == 'proud' else 'shut')
        arm = ('<path d="M34-150C58-140 70-120 60-108C50-112 40-124 26-132Z" fill="{F}" {S}/>'
               if pose == 'bow' else '<path d="M30-150C64-150 92-160 104-176C112-168 100-150 76-140C60-134 44-134 30-136Z" fill="{F}" {S}/>')
        return (shadow(64, 10) + fox_tail(-30, -40, rot=30)
                + sock(-30, -70, 70, 16) + sock(8, -70, 70, 16)
                + f'<ellipse cx="-4" cy="-116" rx="42" ry="66" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="8" cy="-118" rx="24" ry="48" fill="{FOX_L}"/>'
                + f'<path d="M-30-150C-56-136-62-114-52-104C-42-110-34-124-22-134Z" fill="{FOX}" {soft(FOX_D)}/>'
                + arm.replace('{F}', FOX).replace('{S}', soft(FOX_D))
                + (f'<path d="M4-136c-6-10-20-4-14 6l14 14 14-14c6-10-8-16-14-6z" fill="#e8577a"/>' if pose == 'bow' else '')
                + fox_head(14, -200, m, tilt=-14, red=red))
    if pose == 'jump':    # the walking body stretched upward, front paws reaching for the grapes
        leg = lambda x0, y0, a, h=66: g(sock(-6, 0, h), x0, y0, rot=a)
        body = (fox_tail(-66, -78, rot=26) + leg(-54, -66, 34, 72) + leg(-30, -62, 44, 70)
                + f'<ellipse cx="-4" cy="-82" rx="84" ry="34" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="18" cy="-62" rx="54" ry="13" fill="{FOX_L}"/>'
                + leg(60, -84, -104, 76) + leg(74, -72, -84, 76)
                + fox_head(96, -100, mood or 'open', tilt=-4, red=red))
        return shadow(70, 10, op=.14) + g(body, 0, -40, rot=-48)
    if pose == 'fallen':  # on his back after the bucket slipped, paws in the air
        leg = lambda x0, y0, a, h=60: g(sock(-6, 0, h), x0, y0, rot=a)
        return (shadow(110, 12) + fox_tail(-64, -26, rot=-20, low=True)
                + leg(-34, -50, 180) + leg(-6, -50, 168) + leg(36, -50, 192) + leg(60, -50, 204)
                + f'<ellipse cx="0" cy="-40" rx="84" ry="34" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="6" cy="-54" rx="56" ry="16" fill="{FOX_L}"/>'
                + fox_head(104, -48, mood or 'dizzy', tilt=24, red=red))
    if pose == 'stuck':   # sitting, front paws up, his head swallowed by the vase (drawn by the caller)
        return (shadow(70, 10) + fox_tail(-36, -14, rot=40)
                + f'<ellipse cx="-24" cy="-38" rx="44" ry="36" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="0" cy="-96" rx="40" ry="64" fill="{FOX}" {soft(FOX_D)} transform="rotate(-8 0 -96)"/>'
                + f'<ellipse cx="6" cy="-98" rx="22" ry="44" fill="{FOX_L}" transform="rotate(-8 6 -98)"/>'
                + f'<path d="M-26-130C-60-150-70-180-62-196C-50-188-40-162-14-146Z" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<path d="M26-134C60-150 74-178 66-196C54-190 44-166 16-148Z" fill="{FOX}" {soft(FOX_D)}/>'
                + f'<ellipse cx="-62" cy="-198" rx="10" ry="12" fill="{FOX_K}"/><ellipse cx="66" cy="-198" rx="10" ry="12" fill="{FOX_K}"/>'
                + f'<ellipse cx="-34" cy="-6" rx="26" ry="9" fill="{FOX_K}"/><ellipse cx="30" cy="-6" rx="22" ry="9" fill="{FOX_K}"/>')
    raise ValueError(pose)
