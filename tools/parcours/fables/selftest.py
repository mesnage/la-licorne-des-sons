# -*- coding: utf-8 -*-
"""Self-test of the generic fable rules (tools/parcours/fables/checks.py): every rule catches what it is for.

    python3 tools/parcours/fables/selftest.py        # (node --test tools/parcours/fables-rules.test.mjs runs it)

The pilot (fable 1) and the nine skeletons pass; copies of the pilot, each broken in one way, must fail with the
right message. Nothing is written.
"""
import copy, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import fables as FB  # noqa: E402
from fables import checks as C  # noqa: E402
from segment import available_day  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
content = json.load(open(os.path.join(ROOT, 'content', 'parcours', 'parcours-v3.json'), encoding='utf-8'))
MISSIONS = {m['day']: {'day': m['day'], 'kind': m['kind'], 'story': [x['t'] for x in m['story']],
                       'words': [w['t'] for w in m['words']], 'pseudo': [w['t'] for w in m['pseudo']]} for m in content['missions']}

errs = FB.checks(MISSIONS, available_day)
assert errs == [], errs
F1 = FB.BY_N[1]
saved = {k: copy.deepcopy(getattr(F1, k)) for k in ('FABLE', 'EPISODES', 'ALBUM', 'ORIGINAL')}


def broken(change, expect):
    for k, v in saved.items():
        setattr(F1, k, copy.deepcopy(v))
    change(F1)
    got = FB.checks(MISSIONS, available_day, only=1)
    assert any(expect in e for e in got), f'expected « {expect} » in {got}'
    return got


n = 0
for change, expect in [
    (lambda m: m.EPISODES[3].update(story=m.EPISODES[3]['story'] + ' Le loup est mort.'), 'nobody dies'),
    (lambda m: m.EPISODES[1].pop('coda'), 'teaches a new sound'),
    (lambda m: m.EPISODES[4].update(coda="Un Lumi chante : /a/ !"), 'no new sound: no Lumi coda'),
    (lambda m: m.EPISODES[1].update(coda="Le Lumi s'allume."), 'the coda ends on the sound'),
    (lambda m: m.EPISODES[2].update(story=m.EPISODES[2]['story'] * 2), 'characters (about 300'),
    (lambda m: m.FABLE.update(cast=m.FABLE['cast'] + [('Momo', 'M', 'le caneton', 5, 'caneton', 99)]), 'fable characters'),
    (lambda m: m.EPISODES[5].update(read=['Lola a chanté.']), 'is not decodable on mission 5'),
    (lambda m: m.EPISODES[2].update(read=['Lara a ri !']), '« Lara » is read in « Lara a ri ! » before the story tells it'),
    (lambda m: m.EPISODES[8].update(read=['Lili a ri !', 'Lola a ri !', 'Ali a ri !']), 'read lines (at most two'),
    (lambda m: m.EPISODES[9].update(read=['Lili a mal.']), 'needs two wrong versions'),
    (lambda m: m.EPISODES[6].update(q='Pourquoi le dragon crie-t-il ?'), 'never told so far'),
    (lambda m: m.EPISODES[10].update(story=m.EPISODES[10]['story'] + ' Rien ne sert de courir ; il faut partir à point.'), 'the original moral is told'),
    (lambda m: m.ALBUM['pages'][0].update(caption='Lola a chanté.'), 'is not decodable on mission 10'),
    (lambda m: m.ALBUM['pages'][1].update(caption='Rémi a ri.'), 'was not read in missions 1-10'),
    (lambda m: m.ALBUM['pages'].pop(), 'tell each episode once'),
    (lambda m: m.ALBUM['pages'][0].update(art='p9'), 'no picture in fable_art'),
    (lambda m: m.EPISODES.pop(7), 'one per mission'),
    (lambda m: m.FABLE.update(habitat='moon'), 'is not one of the painted worlds'),
    (lambda m: setattr(m, 'ORIGINAL', None), 'ORIGINAL'),
]:
    broken(change, expect)
    n += 1
for k, v in saved.items():
    setattr(F1, k, v)
assert FB.checks(MISSIONS, available_day) == []
# the tools around them
assert FB.album_key(FB.BY_N[1], 'intro') == 'PFA:intro' and FB.album_key(FB.BY_N[3], 'intro') == 'PFA:03:intro'
assert FB.original_key(FB.BY_N[1]) == 'PFX:original' and FB.original_key(FB.BY_N[10]) == 'PFX:10'
assert [c['n'] for c in FB.chapters()] == list(range(1, 11))
assert all(len(getattr(m, 'PLAN', {})) == 10 for m in FB.MODULES[1:]), 'every skeleton carries the bible\'s ten-day plan'
print(f'fables selftest: the pilot and the skeletons pass; {n} broken copies fail as they should')
