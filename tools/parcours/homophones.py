# -*- coding: utf-8 -*-
"""Invented words that SOUND like real words (review p3: « mér » = mer/mère, « séri » = série, « sour » = sourd,
« chalé » = chalet, « lavu » = la vue, « mémi » = Mémie).

A « mot de licorne » or an invented voice foil is heard as well as read: if it sounds like a word the child knows,
the item tests her vocabulary, not her decoding, and a « wrong » voice says a real word. The spelling check
(wordfreq, validate.py) cannot see it. Here every common French word (wordfreq top list) is read with the oral games'
phonetic reader (oral_check.phonemes: silent letters dropped, final schwa not said), the result made loose (é = è,
the vowels a child does not tell apart at 5), and an invented word is refused when its sounds match such a word, or an
article + such a word (« la vue »), or one of the family words below that the word lists miss.

    python3 tools/parcours/homophones.py lavu mér sour     # prints what each one sounds like
"""
import sys
from functools import lru_cache
from oral_check import phonemes

# a child's own words that frequency lists miss or rank low (nicknames, nursery words)
FAMILY = {'mémie', 'mamie', 'papi', 'mémé', 'pépé', 'mimi', 'nounou', 'doudou', 'dodo', 'tutu', 'lolo', 'pipi', 'caca',
          'zizi', 'bobo', 'nana', 'riri', 'fifi', 'loulou', 'coco', 'toto', 'bébé', 'dada', 'kiki', 'nono', 'momo', 'lili',
          'lulu', 'lola', 'nina', 'sami', 'rémi', 'léon', 'julie', 'ali', 'léa', 'lila', 'milo', 'malo', 'nemo', 'rémi'}
# review p5: invented voices whose look-alike real word a five-year-old does not know (« al », the one voice one sound
# from « il » in mission 5 besides « li », sounds like « halle »): still « not a word » for her
# review p7: the voices that carry a contrast the plan asks for: « lé » for « le » on the day of e / é (M20: it sounds like
# « les », a little word she reads in mission 54) and « lafé » for « lavé » on the day of f / v (M26: « la fait » is no
# word for her)
# and the u / ou voices of the day of ou (M22) and after: « fu », « mu », « chu » sound like « fut », « mue », « chu »,
# words no five-year-old uses
NOT_CHILD_WORDS = {'al', 'lé', 'lafé', 'fu', 'mu', 'chu'}
ARTICLES = ['l', 'la', 'le', 'les', 'un', 'une', 'des']
LOOSE = {'E': 'e', '@': '2'}
WORD_ZIPF, AFTER_ARTICLE_ZIPF, TOP = 3.0, 3.5, 60000


def loose(ph):
    return ' '.join(LOOSE.get(p, p) for p in ph)


@lru_cache(maxsize=1)
def _index():
    """loose sound key -> (word, zipf) of the most frequent real word with that sound."""
    from wordfreq import top_n_list, zipf_frequency as zf
    idx = {}
    def add(w, z):
        p = phonemes(w)
        if p:
            k = loose(p)
            if k not in idx or idx[k][1] < z:
                idx[k] = (w, z)
    for w in top_n_list('fr', TOP):
        if not w.isalpha():
            continue
        z = zf(w, 'fr')
        if z < WORD_ZIPF:
            break
        if zf(w, 'en') >= z:     # an English word in the French list (« shirt »)
            continue
        add(w, z)
    for w in FAMILY:
        add(w, 9.0)
    return idx


def sounds_like(word):
    """The real word (or article + word) an invented word sounds like, or None."""
    try:
        idx = _index()
    except ImportError:          # wordfreq missing: validate.py warns that the invented-word checks are skipped
        return None
    if word.lower() in NOT_CHILD_WORDS:
        return None
    p = phonemes(word.lower().rstrip('+'))
    if not p:
        return None
    k = loose(p)
    if k in idx:
        return idx[k][0]
    for a in ARTICLES:
        ap = phonemes(a) if a != 'l' else ['l']
        if ap and p[:len(ap)] == ap and len(p) > len(ap):
            rest = loose(p[len(ap):])
            if rest in idx and idx[rest][1] >= AFTER_ARTICLE_ZIPF:
                return (a + "'" if a == 'l' else a + ' ') + idx[rest][0]
    return None


if __name__ == '__main__':
    for w in sys.argv[1:]:
        print(w, '->', sounds_like(w))
