# -*- coding: utf-8 -*-
"""The answer pictures of the fables (UI F1, design r1 §3.3): the story questions (STORY) and the sentences shown by a
scene (F8P) of Fables mode show the album's own characters and things instead of emoji (a drawn stork, not 🦩; Nina is
a cicada, never an owl). Each picture is cut from the album kits (kit.py and the fables' art modules) and framed on its
own bounds, so the fox of the doors is the fox of the album.

    python3 tools/parcours/fable_art/pics.py [--browser-path /usr/bin/google-chrome]

writes js/parcours/fable-pics.js (generated, do not edit): {emoji: inline SVG}. The game swaps only the emoji listed
there (js/parcours/fable-pics.js drawnPics); the others stay emoji. A browser measures each drawing's bounds once.
Flat fills, no text, no filter: the same rules as the albums.
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import fable_art as FA  # noqa: E402
from fable_art import kit as K  # noqa: E402
from fable_art import f02_cigale_fourmi as F2, f03_loup_chien as F3, f04_lion_rat as F4, f05_rat_ville_champs as F5  # noqa: E402
from fable_art import f06_renard_raisins as F6, f07_chene_roseau as F7, f08_corbeau_renard as F8, f09_renard_cigogne as F9  # noqa: E402
from fable_art import f10_grenouille_boeuf as F10  # noqa: E402

OUT = os.path.join(FA.ROOT, 'js', 'parcours', 'fable-pics.js')


def castle():
    """The unicorns' castle (fables 5 and 10): three pink towers, a gate, two pennants."""
    tower = lambda x, w, h, c: (f'<rect x="{x}" y="{-h}" width="{w}" height="{h}" fill="{c}" {K.soft("#b07a95")}/>'
                                f'<path d="M{x - 10} {-h}L{x + w / 2:g} {-h - 70}L{x + w + 10} {-h}Z" fill="#8f6bc8"/>'
                                f'<path d="M{x + w / 2:g} {-h - 70}v-34" stroke="#7a5a3a" stroke-width="4"/><path d="M{x + w / 2:g} {-h - 104}l34 10-34 10z" fill="#e8577a"/>')
    return (K.shadow(170, 14, op=.15) + tower(-150, 70, 220, '#f6d2e0') + tower(80, 70, 220, '#f6d2e0')
            + '<rect x="-90" y="-170" width="180" height="170" fill="#f9e1eb" stroke="#b07a95" stroke-opacity=".32" stroke-width="3"/>'
            + ''.join(f'<rect x="{-90 + i * 40}" y="-196" width="22" height="28" fill="#f9e1eb"/>' for i in range(5))
            + tower(-40, 80, 290, '#fbe6ef')
            + '<path d="M-34 0v-70a34 34 0 0 1 68 0v70z" fill="#9c6a43"/>'
            + '<circle cx="0" cy="-230" r="14" fill="#fff4c7" stroke="#b07a95" stroke-width="3"/>'
            + '<rect x="-128" y="-170" width="26" height="36" rx="12" fill="#fff4c7"/><rect x="102" y="-170" width="26" height="36" rx="12" fill="#fff4c7"/>')


def beach():
    """The beach: the sea, the sand, a striped parasol and a shell."""
    return ('<rect x="-170" y="-200" width="340" height="110" rx="20" fill="#8fd3ea"/>'
            '<path d="M-170-120q40-16 85 0t85 0 85 0 85 0" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/>'
            '<path d="M-180-100Q0-130 180-100V0H-180Z" fill="#f2d7a6"/>'
            '<path d="M10-40L-10-200" stroke="#7a5a3a" stroke-width="8" stroke-linecap="round"/>'
            '<path d="M-100-190Q-10-290 80-200Q40-212 -10-200Q-60-212-100-190Z" fill="#e8577a"/>'
            '<path d="M-60-200Q-14-270 30-204Z" fill="#fff"/>'
            '<path d="M90-30q20-30 40 0z" fill="#f6b3a7"/><path d="M100-30l10-22M110-30v-26M120-30l-10-22" stroke="#d9867a" stroke-width="3"/>')


# a drawing that only means that thing in one fable (🌾 is the reed of fable 7, but the seeds Fifi carries in fable 2)
ONLY = {'🌾': ['chene-roseau'],
        # round 2: 💃 is Nina dancing (fable 2) only
        '💃': ['cigale-fourmi'],
        # I2: the fables' data now write the crow 🐦 (content F1: no emoji newer than Unicode 13.1); it is the crow only where a
        # fable names « le corbeau »
        '🐦': ['corbeau-renard', 'renard-cigogne', 'grenouille-boeuf']}

def wing():
    """A wing (🪽 is an emoji of 2023: empty boxes on older iPads, alpha r1 bug 5)."""
    return ('<path d="M-120 40C-100-60-20-130 90-140C60-110 40-90 30-70C70-80 100-80 120-70C80-50 50-30 40-14C70-16 90-10 104 0'
            'C60 10 20 30-10 50C-40 60-90 62-120 40Z" fill="#fbfdff" stroke="#9fb3c8" stroke-opacity=".6" stroke-width="4" stroke-linejoin="round"/>'
            '<path d="M-80 30C-40 0 0-40 50-90M-50 40C-10 20 30 0 70-30M-20 46C10 36 40 24 80-4" stroke="#c9d6e4" stroke-width="5" fill="none" stroke-linecap="round"/>')


# ---- round 2 (design r2 P1-2): the objects and characters that still came as emoji next to a drawing ----
def child():
    """A child (« toi », M69 / M100): round face, short hair, striped jumper; original, no character."""
    return (K.shadow(60, 9)
            + '<rect x="-30" y="-58" width="22" height="58" rx="10" fill="#4f6fa8"/><rect x="8" y="-58" width="22" height="58" rx="10" fill="#4f6fa8"/>'
            + '<ellipse cx="-19" cy="-4" rx="18" ry="8" fill="#7a4b2a"/><ellipse cx="19" cy="-4" rx="18" ry="8" fill="#7a4b2a"/>'
            + '<path d="M-46-56Q-48-132 0-134Q48-132 46-56Z" fill="#f4c542" ' + K.soft('#b8901c') + '/>'
            + '<path d="M-46-100H46M-47-80H47" stroke="#e8577a" stroke-width="9"/>'
            + '<path d="M-44-126Q-74-96-66-70" stroke="#f4c542" stroke-width="18" stroke-linecap="round" fill="none"/>'
            + '<path d="M44-126Q74-150 80-178" stroke="#f4c542" stroke-width="18" stroke-linecap="round" fill="none"/>'
            + '<circle cx="-64" cy="-66" r="11" fill="#f6c9a8"/><circle cx="82" cy="-184" r="11" fill="#f6c9a8"/>'
            + '<circle cx="0" cy="-176" r="46" fill="#f6c9a8" ' + K.soft('#c98f6a') + '/>'
            + '<path d="M-46-180Q-44-226 0-226Q44-226 46-180Q30-206 0-200Q-30-206-46-180Z" fill="#6b3f22"/>'
            + K.eye(-16, -176, 6) + K.eye(18, -176, 6) + K.cheek(-28, -158, 7) + K.cheek(30, -158, 7) + K.mouth(1, -156, 'open', 14))


def prince():
    """A little prince (🤴, the king's son of fable 10): a golden crown, a blue cape."""
    return (K.shadow(64, 9)
            + '<path d="M-60 0L-40-120H40L60 0Z" fill="#4f6fd0" ' + K.soft('#2f4aa0') + '/>'
            + '<rect x="-28" y="-60" width="22" height="60" rx="10" fill="#f6efe0"/><rect x="6" y="-60" width="22" height="60" rx="10" fill="#f6efe0"/>'
            + '<path d="M-36-120Q0-138 36-120L30-50H-30Z" fill="#f6efe0" ' + K.soft('#b9a88a') + '/>'
            + '<path d="M-30-100H30" stroke="#e8b84a" stroke-width="7"/>'
            + '<circle cx="0" cy="-166" r="44" fill="#f6c9a8" ' + K.soft('#c98f6a') + '/>'
            + '<path d="M-44-170Q-40-212 0-214Q40-212 44-170Q24-196 0-192Q-24-196-44-170Z" fill="#c98a3a"/>'
            + '<path d="M-38-200L-42-246L-18-222L0-256L18-222L42-246L38-200Z" fill="#f2c94c" stroke="#c99a1f" stroke-width="4" stroke-linejoin="round"/>'
            + '<circle cx="0" cy="-232" r="6" fill="#e8577a"/>'
            + K.eye(-15, -166, 6) + K.eye(17, -166, 6) + K.cheek(-26, -148, 7) + K.cheek(28, -148, 7) + K.mouth(1, -146, 'smile', 16))


def gust():
    """💨 a gust of wind (fable 1: the hare runs off): three swirls, blue-grey so they show on a cream sign."""
    st = 'fill="none" stroke="#7d9fbf" stroke-linecap="round"'
    return (f'<path d="M-120-40H40Q80-40 80-76Q80-104 54-104Q34-104 34-84" {st} stroke-width="14"/>'
            f'<path d="M-140 0H90Q130 0 130 34Q130 62 104 62Q84 62 84 44" {st} stroke-width="14"/>'
            f'<path d="M-100 40H10" {st} stroke-width="11" opacity=".7"/>')


def rock():
    """🪨 a grey rock (fable 7 / fable 10's pond)."""
    return (K.shadow(120, 12)
            + '<path d="M-118 0Q-130-60-80-96Q-40-132 20-120Q90-110 116-50Q128-10 110 0Z" fill="#a3a6ad" ' + K.soft('#6d7078') + '/>'
            + '<path d="M-70-80Q-30-108 20-100" stroke="#c9ccd2" stroke-width="10" fill="none" stroke-linecap="round"/>'
            + '<path d="M40-20Q70-30 90-60" stroke="#868991" stroke-width="7" fill="none" stroke-linecap="round"/>')


def bucket():
    """🪣 a blue bucket with its handle."""
    return (K.shadow(80, 10)
            + '<path d="M-74-150Q0-250 74-150" stroke="#7a7f8a" stroke-width="8" fill="none"/>'
            + '<path d="M-84-150H84L64 0H-64Z" fill="#5aa3d8" ' + K.soft('#2f6f9e') + '/>'
            + '<ellipse cx="0" cy="-150" rx="84" ry="16" fill="#8cc6ec" stroke="#2f6f9e" stroke-opacity=".4" stroke-width="3"/>'
            + '<path d="M-78-110H78" stroke="#3f86bd" stroke-width="8"/>')


def honey():
    """🍯 a honey pot with a dipper."""
    return (K.shadow(80, 10)
            + '<path d="M-70-120Q-96-60-70 0H70Q96-60 70-120Z" fill="#e9a93a" ' + K.soft('#a8701a') + '/>'
            + '<rect x="-80" y="-142" width="160" height="30" rx="12" fill="#c98a2a"/>'
            + '<path d="M-80-112Q-60-86-46-112Q-30-80-14-112Q4-90 20-112Q40-84 56-112Q70-96 80-112" fill="#f6c34a"/>'
            + '<path d="M30-140L80-220" stroke="#a8701a" stroke-width="10" stroke-linecap="round"/>'
            + '<ellipse cx="-20" cy="-60" rx="30" ry="22" fill="#fbe3b0"/>')


def carrot():
    """🥕 a carrot and its leaves."""
    return ('<path d="M-20-180L20-180L4 0Q0 8-4 0Z" fill="#f08a2c" ' + K.soft('#b55a12') + '/>'
            + '<path d="M-14-140H6M-10-100H8M-6-60H6" stroke="#c96a1a" stroke-width="5" stroke-linecap="round"/>'
            + '<path d="M0-180Q-40-250-30-280Q-6-240 0-184Q4-250 30-280Q36-240 4-180Z" fill="#5fa84a"/>')


def nut():
    """🌰 a chestnut (a grain Fifi keeps, fable 2)."""
    return (K.shadow(70, 9)
            + '<path d="M0-140Q70-120 74-50Q72 0 0 0Q-72 0-74-50Q-70-120 0-140Z" fill="#9a5a2e" ' + K.soft('#5f3416') + '/>'
            + '<path d="M-72-46Q0-20 72-46Q72 0 0 0Q-72 0-72-46Z" fill="#e2c49a"/>'
            + '<path d="M-30-110Q-10-126 20-120" stroke="#c48a5a" stroke-width="9" fill="none" stroke-linecap="round"/>'
            + '<path d="M0-140L-4-158" stroke="#5f3416" stroke-width="8" stroke-linecap="round"/>')


def apple(c='#e8474b', d='#a82a2e'):
    return ('<path d="M0-130Q-30-150-60-130Q-100-96-80-40Q-60 4 0-6Q60 4 80-40Q100-96 60-130Q30-150 0-130Z" fill="' + c + '" ' + K.soft(d) + '/>'
            + '<path d="M0-130Q4-160 14-176" stroke="#7a4b2a" stroke-width="8" fill="none" stroke-linecap="round"/>'
            + '<path d="M10-150Q40-180 64-160Q40-140 10-150Z" fill="#5fa84a"/>'
            + '<ellipse cx="-40" cy="-90" rx="12" ry="22" fill="#fff" opacity=".35" transform="rotate(20 -40 -90)"/>')


def fish():
    """🐟 a little fish."""
    return ('<path d="M-100-60Q-20-130 70-60Q-20 10-100-60Z" fill="#f2a23c" ' + K.soft('#b8701a') + '/>'
            + '<path d="M60-60L130-110V-10Z" fill="#e8873a"/>' + K.eye(-60, -72, 8))


def teddy():
    """🧸 a plush bear (the toys' room of fable 9): round, a stitched tummy patch, a red bow; button eyes."""
    C, D, B = '#d9a066', '#a8743a', '#f2d3a4'
    return (K.shadow(80, 10)
            + f'<ellipse cx="-40" cy="-16" rx="30" ry="20" fill="{C}" {K.soft(D)}/><ellipse cx="40" cy="-16" rx="30" ry="20" fill="{C}" {K.soft(D)}/>'
            + f'<ellipse cx="0" cy="-70" rx="64" ry="62" fill="{C}" {K.soft(D)}/>'
            + f'<ellipse cx="0" cy="-60" rx="38" ry="36" fill="{B}"/>'
            + f'<ellipse cx="-66" cy="-90" rx="20" ry="30" fill="{C}" {K.soft(D)} transform="rotate(30 -66 -90)"/><ellipse cx="66" cy="-90" rx="20" ry="30" fill="{C}" {K.soft(D)} transform="rotate(-30 66 -90)"/>'
            + f'<circle cx="-46" cy="-218" r="22" fill="{C}" {K.soft(D)}/><circle cx="46" cy="-218" r="22" fill="{C}" {K.soft(D)}/>'
            + f'<circle cx="-46" cy="-218" r="11" fill="{B}"/><circle cx="46" cy="-218" r="11" fill="{B}"/>'
            + f'<circle cx="0" cy="-176" r="54" fill="{C}" {K.soft(D)}/>'
            + f'<ellipse cx="0" cy="-158" rx="26" ry="20" fill="{B}"/><ellipse cx="0" cy="-166" rx="9" ry="7" fill="#4a3020"/>'
            + '<path d="M0-160v8M-8-150q8 6 16 0" stroke="#4a3020" stroke-width="3" fill="none" stroke-linecap="round"/>'
            + '<circle cx="-20" cy="-188" r="7" fill="#3a3835"/><circle cx="20" cy="-188" r="7" fill="#3a3835"/>'
            + '<path d="M-30-124L0-114L30-124L24-100L0-110L-24-100Z" fill="#e0474c"/><circle cx="0" cy="-112" r="7" fill="#c33a40"/>'
            + '<path d="M-20-70h40M0-90v40" stroke="#c48a4a" stroke-width="3" stroke-dasharray="5 5"/>')


def cup():
    """☕ a cup of something warm, with its steam."""
    return (K.shadow(80, 8)
            + '<path d="M-70-110H70L56-10Q50 0 40 0H-40Q-50 0-56-10Z" fill="#f4efe6" ' + K.soft('#9c8f78') + '/>'
            + '<path d="M66-90Q110-90 104-56Q98-30 60-34" stroke="#f4efe6" stroke-width="14" fill="none"/>'
            + '<ellipse cx="0" cy="-110" rx="70" ry="12" fill="#8a5a3c"/>'
            + '<path d="M-90 0H90" stroke="#d9cdb8" stroke-width="8" stroke-linecap="round"/>'
            + '<path d="M-24-130q-14-20 0-40t0-40M10-130q-14-20 0-40t0-40" stroke="#c9d6e4" stroke-width="8" fill="none" stroke-linecap="round"/>')


def landscape():
    """🏞️ a landscape: sky, two hills, a river winding to the front, a tree."""
    return ('<rect x="-160" y="-220" width="320" height="220" rx="24" fill="#bfe3f2"/>'
            '<path d="M-160-90Q-90-170-10-110Q60-180 160-100V-24H-160Z" fill="#8fbf6a"/>'
            '<path d="M-160-60Q-40-110 160-70V-4Q160 0 156 0H-156Q-160 0-160-4Z" fill="#6fa84f"/>'
            '<path d="M-20-104Q-40-70 10-50Q60-30 20 0H-40Q-10-30-50-60Q-80-80-20-104Z" fill="#6fc0ea"/>'
            '<rect x="88" y="-120" width="10" height="34" fill="#7a5c40"/><circle cx="93" cy="-130" r="24" fill="#4f8a3c"/>'
            '<circle cx="-110" cy="-176" r="18" fill="#fff4c7"/>')


CAT = dict(L=62, H=34, LL=30, LW=13, R=36, C='#f0a64a', D='#b8701a', B='#f8d6a0', S='#fbe6c4', ear='point', IN='#f3b2b2',
           snout=.3, tail='curl', N='#5a3a2a')


# emoji -> SVG inner (origin anywhere: the bounds are measured)
PICS = {
    '🦊': K.fox('sit'),
    '🦩': F9.stork('stand'),
    '🦗': F2.cicada('sing'),
    '🐜': F2.ant('walk'),
    '🐺': F3.wolf('walk'),
    '🐕': F3.dog('stand'),
    '🐶': F3.dog('stand'),
    '🐇': K.hare('run'),
    '🐢': K.tortoise('walk'),
    '🐌': K.snail(0, 0, 1.0),
    '🐂': F10.ox('stand'),
    '🐸': F10.frog('sit'),
    '🐦‍⬛': F8.crow('perch'),
    '🐦': F8.crow('perch'),
    '🦆': K.momo(0, 0, 1.0),
    '🐤': K.momo(0, 0, 1.0),   # the scenes' chick is Momo the duckling
    '🦄': K.paillette(0, 0, 1.0),
    '🐀': K.rat(K.RATOU, 'smile', 'down', 'stand'),
    '🐭': K.rat(K.PACHA, 'smile', 'down', 'stand'),   # Pacha, the town rat (fable 5)
    '🦁': F4.lion('stand'),
    '🐐': F7.goat(0, 0, 1.0),
    '🏰': castle(),
    '🛖': F5.cabin(0, 0, 1.0, glow=True),
    '🏖': beach(),
    '🧀': F8.cheese(0, 0, 1.0),
    '🍇': F6.grapes(0, 0, 1.0),
    '🏺': F9.vase(0, 0, 1.0),
    '🍽': F9.plate(0, 0, 1.0, soup=True),
    '🥣': F3.soup(0, 0, 1.0),
    '🥧': F5.tart(0, 0, 1.0),
    '🌳': F7.oak('proud'),
    '🌾': F7.reed(0, 'calm'),
    '🏡': F3.farm(0, 0, 1.0, smoke=False),
    '🎶': F5.notes(0, 0, 1.0),
    '🪽': wing(),
    # round 2 (design r2 P1-2): the emoji that still stood next to a drawing on the same doors
    '🐻': K.bear_sit(0, 0, 1.0),
    '🧒': child(),
    '🤴': prince(),
    '💨': gust(),
    '💃': F2.cicada('dance'),
    '🌰': nut(),
    '🪨': rock(),
    '🪣': bucket(),
    '🍯': honey(),
    '🥕': carrot(),
    '🌲': F3.pine(0, 0, 1.0, snow=False),
    '🚲': F3.bike(0, 0, 1.0),
    '🏠': F3.farm(0, 0, 1.0, smoke=False),
    '🍎': apple(),
    '🍏': apple('#8cc63f', '#5a8a1e'),
    '🐟': fish(),
    # C-NOTES r2: the last drawings the all-drawn story questions need
    '🏞': landscape(),
    '🐴': K.quad(F3.HORSE, 'stand', 'smile'),
    '🐍': F2.snake(0, 0, 1.0),
    '🐈': K.quad(CAT, 'stand', 'smile'),
    '🧸': teddy(),
    '☕': cup(),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
    a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    keys = list(PICS)
    html = '<!doctype html><meta charset="utf-8"><body>' + ''.join(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-600 -600 1200 1200"><g id="k{i}">{PICS[k]}</g></svg>' for i, k in enumerate(keys))
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=a.browser_path)
        pg = br.new_page()
        pg.set_content(html)
        boxes = pg.evaluate('n => Array.from({length: n}, (_, i) => { const b = document.getElementById("k" + i).getBBox(); return [b.x, b.y, b.width, b.height]; })', len(keys))
        br.close()
    out = {}
    # the same drawing under two emoji is written once (🐶 = 🐕, 🐦 = 🐦‍⬛, 🐤 = 🦆): ALIAS
    alias, seen = {}, {}
    for k in keys:
        if PICS[k] in seen: alias[k] = seen[PICS[k]]
        else: seen[PICS[k]] = k
    for k, (x, y, w, h) in zip(keys, boxes):
        if k in alias: continue
        # round 2 (design r2 P1-2): the frame hugs the drawing (4 % margin) and the picture is as tall as an emoji
        # looks (1.35 em, width from its own shape, at most 2 em), not a square of 1 em that left the ox a crumb
        m = max(w, h) * .04
        vw, vh = w + 2 * m, h + 2 * m
        vb = f'{x - m:.0f} {y - m:.0f} {vw:.0f} {vh:.0f}'
        H = 1.35
        W = H * vw / vh
        if W > 2.0: W, H = 2.0, 2.0 * vh / vw
        if H < .9: H = .9   # a very flat drawing stays readable
        size = f'width:{float(f"{W:.2f}"):g}em;height:{float(f"{H:.2f}"):g}em'
        inner = re.sub(r'\s+', ' ', PICS[k]).replace('> <', '><')
        inner = re.sub(r'(\d+\.\d)\d+', r'\1', inner)  # 1 decimal is plenty at this size (round 2: the offline list ≤ 6 MB)
        inner = re.sub(r'(?<![\d.])(\d{2,})\.\d', lambda mm: mm.group(1), inner)  # and none from 10 up (opacities stay)
        # round 2: the kit's soft outline as a class (css/parcours.css .p-fable-pic .k), not repeated on every shape
        inner = inner.replace('stroke-opacity=".32" stroke-width="3" stroke-linejoin="round"', 'class="k"')
        # round caps and joins for every stroke of a picture: set once in css/parcours.css (.p-fable-pic)
        inner = inner.replace(' stroke-linecap="round"', '').replace(' stroke-linejoin="round"', '')
        inner = re.sub(r'(opacity|-opacity)="0\.', r'\1=".', inner)
        out[k] = f'<svg class="p-fable-pic" viewBox="{vb}" style="{size}" aria-hidden="true">{inner}</svg>'
    body = json.dumps(out, ensure_ascii=False, indent=0)
    js = ('/* Generated by tools/parcours/fable_art/pics.py — do not edit by hand. The fables\' answer pictures, cut from the\n'
          ' * album kits (UI F1): {emoji: inline SVG}. drawnPics() swaps the listed emoji of a picture; the others stay emoji. */\n'
          f'export const FABLE_PICS = {body};\n'
          f'export const ONLY = {json.dumps(ONLY, ensure_ascii=False)};\n'
          f'const ALIAS = {json.dumps(alias, ensure_ascii=False)};\n'
          'for (const [k, v] of Object.entries(ALIAS)) FABLE_PICS[k] = FABLE_PICS[v];\n'
          '/** Each drawn emoji with and without its « emoji style » selector (U+FE0F), longest first. */\n'
          "const KEYS = Object.keys(FABLE_PICS).flatMap(k => [[k + '\\uFE0F', k], [k, k]]).sort((a, b) => b[0].length - a[0].length);\n"
          "const GRAPHEMES = s => (typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('fr', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : [...s]);\n"
          '/** Round 2 (design r2 P1-2): every emoji of a picture has a drawing in this fable (a question is all drawn or all\n'
          ' * emoji: the content rule; tools/parcours/fables-ui.test.mjs lists the questions that still mix). */\n'
          'export function canDraw(pic, { fable = null } = {}) {\n'
          "  if (!pic || typeof pic !== 'string' || pic.includes('<')) return true;\n"
          "  return GRAPHEMES(pic).filter(g => /\\p{Extended_Pictographic}/u.test(g)).every(g => { const k = g.replace(/\\uFE0F/g, ''); return !!FABLE_PICS[k] && (!ONLY[k] || ONLY[k].includes(fable)); });\n"
          '}\n'
          '/** A picture (one emoji or a scene of several) with the fables\' drawings in place of the emoji they draw.\n'
          ' * `fable`: the mission\'s fable (a drawing listed in ONLY is used in its fable only); `nina`: the sentence names Nina,\n'
          ' * the cicada of fable 2 (the scenes of the Paillette path drew her as an owl). */\n'
          'export function drawnPics(pic, { fable = null, nina = false } = {}) {\n'
          "  if (!pic || typeof pic !== 'string' || pic.includes('<')) return pic;\n"
          "  let s = nina ? pic.replace(/\\u{1F989}/gu, '\\u{1F997}') : pic, out = '', hit = false;\n"
          '  outer: while (s) {\n'
          '    for (const [v, k] of KEYS) if (s.startsWith(v) && (!ONLY[k] || ONLY[k].includes(fable))) { out += FABLE_PICS[k]; s = s.slice(v.length); hit = true; continue outer; }\n'
          '    const ch = String.fromCodePoint(s.codePointAt(0)); out += ch; s = s.slice(ch.length);\n'
          '  }\n'
          '  return hit ? out : pic;\n'
          '}\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print(f'{OUT}: {len(out)} pictures, {len(js.encode()) // 1024} KB')


if __name__ == '__main__':
    main()
