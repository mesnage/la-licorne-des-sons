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
        # I2: the fables' data now write the crow 🐦 (content F1: no emoji newer than Unicode 13.1); it is the crow only where a
        # fable names « le corbeau »
        '🐦': ['corbeau-renard', 'renard-cigogne', 'grenouille-boeuf']}

def wing():
    """A wing (🪽 is an emoji of 2023: empty boxes on older iPads, alpha r1 bug 5)."""
    return ('<path d="M-120 40C-100-60-20-130 90-140C60-110 40-90 30-70C70-80 100-80 120-70C80-50 50-30 40-14C70-16 90-10 104 0'
            'C60 10 20 30-10 50C-40 60-90 62-120 40Z" fill="#fbfdff" stroke="#9fb3c8" stroke-opacity=".6" stroke-width="4" stroke-linejoin="round"/>'
            '<path d="M-80 30C-40 0 0-40 50-90M-50 40C-10 20 30 0 70-30M-20 46C10 36 40 24 80-4" stroke="#c9d6e4" stroke-width="5" fill="none" stroke-linecap="round"/>')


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
    for k, (x, y, w, h) in zip(keys, boxes):
        side = max(w, h) * 1.06            # a square frame with a small margin, the drawing centred
        cx, cy = x + w / 2, y + h / 2
        vb = f'{cx - side / 2:.0f} {cy - side / 2:.0f} {side:.0f} {side:.0f}'
        inner = re.sub(r'\s+', ' ', PICS[k]).replace('> <', '><')
        inner = re.sub(r'(\d+\.\d{2})\d+', r'\1', inner)  # 2 decimals are plenty at this size
        out[k] = f'<svg class="p-drawn p-fable-pic" viewBox="{vb}" aria-hidden="true">{inner}</svg>'
    body = json.dumps(out, ensure_ascii=False, indent=0)
    js = ('/* Generated by tools/parcours/fable_art/pics.py — do not edit by hand. The fables\' answer pictures, cut from the\n'
          ' * album kits (UI F1): {emoji: inline SVG}. drawnPics() swaps the listed emoji of a picture; the others stay emoji. */\n'
          f'export const FABLE_PICS = {body};\n'
          f'export const ONLY = {json.dumps(ONLY, ensure_ascii=False)};\n'
          '/** Each drawn emoji with and without its « emoji style » selector (U+FE0F), longest first. */\n'
          "const KEYS = Object.keys(FABLE_PICS).flatMap(k => [[k + '\\uFE0F', k], [k, k]]).sort((a, b) => b[0].length - a[0].length);\n"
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
