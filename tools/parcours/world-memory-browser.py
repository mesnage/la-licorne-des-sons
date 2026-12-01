"""Paillette 100 jours: the live world is reused between missions, never piled up, and let go outside the missions
(UX r5 plan, item 14). The parcours copy of tools/test-world-memory-browser.py.

Map ↔ mission round trips through the seven worlds (eight world changes) keep one scene frame and a bounded number of
live documents; opening Mes livres, Ma chambre or the parents' area (or 5 min away from the missions: here
?release=1500) removes the scene, and the next mission builds it again.
python3 tools/parcours/world-memory-browser.py [--url http://127.0.0.1:8080] [--browser-path /usr/bin/chromium]
(MP3s answered with a silent clip, so it runs without the recordings.)
"""
import argparse, base64
from playwright.sync_api import sync_playwright
parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:8080')
parser.add_argument('--browser-path', default='/usr/bin/chromium')
args = parser.parse_args()
# 0.1 s of silence (a valid MP3 frame sequence is not needed: a failed decode only marks the clip, never blocks this test)
SILENT = base64.b64decode('SUQzAwAAAAAAJlRQRTEAAAAcAAAAU291bmRKYXkuY29tIFNvdW5kIEVmZmVjdHMA//uSwAAAAAABLBQAAAL6QWkrN1ZRTEFNRTMuOTkuNVVVVVVV')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.browser_path, headless=True, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    context = browser.new_context(viewport={'width': 1024, 'height': 768})
    context.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'}))
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(args.url + '/parcours.html?debug&voiced', wait_until='domcontentloaded')
    page.wait_for_selector('#setupStart', timeout=30000); page.click('#setupStart')
    page.wait_for_function('document.body.dataset.pscreen === "screenHome"')
    cdp = page.context.new_cdp_session(page)

    def counters():
        page.wait_for_timeout(1200)
        for _ in range(3):
            cdp.send('HeapProfiler.collectGarbage')
        return cdp.send('Memory.getDOMCounters')

    frames = lambda: page.locator('#pWorld iframe.painted-scene').count()
    def mission(day):
        page.evaluate('d => window.__parcours.start(d)', day)
        page.wait_for_function('window.__parcours.sceneHere && !window.__parcours.poster', timeout=60000)
        page.wait_for_timeout(600)

    start = counters()
    firsts = page.evaluate('window.__parcours.content.worlds.map(w => w.missions[0])')
    days = [firsts[i % len(firsts)] for i in [0, 1, 2, 3, 4, 5, 6, 0]]   # eight world changes
    seen = []
    for d in days:
        mission(d)
        assert frames() == 1, ('one scene frame', d, frames())
        page.evaluate('window.__parcours.map()'); page.wait_for_function('document.body.dataset.pscreen === "screenMap"')
        seen.append(counters())
    documents = [c['documents'] for c in seen]
    assert max(documents) <= seen[0]['documents'] + 1, ('earlier scenes are still in memory', documents)
    assert seen[-1]['nodes'] < seen[0]['nodes'] * 1.5, [c['nodes'] for c in seen]

    # Mes livres lets the world go at once; the next mission builds it again
    page.evaluate("document.querySelector('[data-home]').click()"); page.wait_for_timeout(300)
    page.click('#btnBooks'); page.wait_for_timeout(300)
    assert page.evaluate('window.__parcours.world') is None and frames() == 0
    released = counters()
    assert released['documents'] < seen[-1]['documents'], ('the scene document is gone', released['documents'], seen[-1]['documents'])
    assert released['nodes'] < seen[-1]['nodes'] * 0.6, ('the scene nodes are gone', released['nodes'], seen[-1]['nodes'])
    mission(firsts[1]); assert frames() == 1
    # Ma chambre too
    page.evaluate('window.__parcours.map()'); page.evaluate("document.querySelector('#screenMap [data-home]').click()"); page.wait_for_timeout(300)
    page.click('#btnRoom'); page.wait_for_timeout(300)
    assert frames() == 0
    # away from the missions for a while (here 1.5 s instead of 5 min): released too
    page.goto(args.url + '/parcours.html?debug&voiced&release=1500', wait_until='domcontentloaded')
    page.wait_for_function('document.body.dataset.pscreen === "screenHome"', timeout=30000)
    mission(firsts[2]); page.evaluate('window.__parcours.map()'); page.wait_for_timeout(600)
    assert frames() == 1, 'kept for a short map visit'
    page.wait_for_timeout(1600)
    assert frames() == 0 and page.evaluate('window.__parcours.world') is None
    mission(firsts[3]); assert frames() == 1
    assert not errors, errors
    browser.close()
print('Parcours world memory checks passed: documents', start['documents'], '->', documents, '-> released', released['documents'], '| nodes', seen[-1]['nodes'], '->', released['nodes'])
