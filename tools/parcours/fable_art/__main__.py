# -*- coding: utf-8 -*-
"""python3 tools/parcours/fable_art [N …] [--thumbs] [--preview] [--browser-path PATH] [--out DIR]

Writes the album SVGs of fable N (all fables that have pictures by default). With a browser (Chrome + Python
Playwright):
  --thumbs   renders the cover (painting + `cast`, ART['thumb'] crop) and saves the map's thumbnail
             assets/fables/<slug>/vignette.webp (360 × 260, like assets/parcours/mondes; a sleeping chapter shows its
             habitat's grey thumbnail);
  --preview  screenshots every page as the album shows it (4:3, the same crop) into DIR (/tmp/fable-art/<slug>/) and a
             contact sheet index.html: look at them before asking for a review.
"""
import argparse, io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import fable_art as FA  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('fables', nargs='*', type=int)
ap.add_argument('--thumbs', action='store_true')
ap.add_argument('--preview', action='store_true')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--out', default='/tmp/fable-art')
a = ap.parse_args()
todo = a.fables or [n for n, m in sorted(FA.BY_N.items()) if m.PAGES]
for n in todo:
    names = FA.write(n)
    m = FA.BY_N[n]
    kb = sum(os.path.getsize(os.path.join(FA.folder(n), x + '.svg')) for x in names) // 1024 if names else 0
    print(f'fable {n} ({m.SLUG}): {len(names)} pictures -> assets/fables/{m.SLUG}/ ({kb} KB)' if names else
          f'fable {n} ({m.SLUG}): no pictures yet (PAGES is empty)')

if not (a.thumbs or a.preview):
    sys.exit(0)

from playwright.sync_api import sync_playwright  # noqa: E402


def scene(art, w, h):
    """The album's own crop: the painting covers the 4:3 box at x% 55%, the drawing is contained in it."""
    url = lambda p: 'file://' + os.path.join(FA.ROOT, p)
    return (f'<!doctype html><meta charset="utf-8"><style>html,body{{margin:0;background:#fff}}'
            f'.b{{position:relative;width:{w}px;height:{h}px;overflow:hidden}}.b img{{position:absolute;inset:0;width:100%;height:100%}}'
            f'.bg{{object-fit:cover;object-position:{art["x"]}% 55%}}.fg{{object-fit:contain}}</style>'
            f'<div class="b"><img class="bg" src="{url(art["bg"])}"><img class="fg" src="{url(art["fg"])}"></div>')


with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=a.browser_path, args=['--allow-file-access-from-files'])
    pg = br.new_page(viewport={'width': 1200, 'height': 900})
    for n in todo:
        m = FA.BY_N[n]
        if not m.ART:
            print(f'fable {n}: no ART yet, nothing to render')
            continue
        if a.thumbs:
            from PIL import Image
            html = os.path.join('/tmp', f'fable-thumb-{n}.html')
            open(html, 'w', encoding='utf-8').write(scene(m.ART['cover'], 1200, 900))
            pg.set_viewport_size({'width': 1200, 'height': 900})
            pg.goto('file://' + html)
            pg.wait_for_timeout(300)
            # ART['thumb'] = (x0, y0, x1, y1) in the page's 1200 × 900 box: the characters, at the map's 360:260
            box = m.ART.get('thumb') or (0, 17, 1200, 884)
            img = Image.open(io.BytesIO(pg.screenshot())).convert('RGB').crop(box).resize((360, 260), Image.LANCZOS)
            on = os.path.join(FA.ROOT, FA.thumbs(n)[0])
            img.save(on, 'WEBP', quality=80, method=6)
            print(f'fable {n}: thumbnail {FA.thumbs(n)[0]} ({os.path.getsize(on) // 1024} KB)')
        if a.preview:
            out = os.path.join(a.out, m.SLUG)
            os.makedirs(out, exist_ok=True)
            pg.set_viewport_size({'width': 1200, 'height': 900})
            shots = [('cover', m.ART['cover'])] + list(m.ART['pages'].items())
            for name, art in shots:
                html = os.path.join('/tmp', f'fable-page-{n}-{name}.html')
                open(html, 'w', encoding='utf-8').write(scene(art, 1200, 900))
                pg.goto('file://' + html)
                pg.wait_for_timeout(250)
                pg.screenshot(path=os.path.join(out, name + '.png'))
            open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(
                '<!doctype html><meta charset="utf-8"><title>' + m.SLUG + '</title><style>body{font:14px system-ui;margin:16px}'
                'figure{display:inline-block;margin:6px}img{width:360px;border-radius:12px}</style>'
                + ''.join(f'<figure><img src="{x}.png"><figcaption>{x}</figcaption></figure>' for x, _ in shots))
            print(f'fable {n}: {len(shots)} screenshots in {out}/ (index.html)')
    br.close()
