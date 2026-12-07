# narr, q, a, foils, vocab and home of the content files are replaced by the reviewed stories (stories_v2.apply, called by
# validate.py): edit tools/parcours/stories_v2.py, not those fields.
# review p2: `bridge` (a line from the story to the letter, said before it appears), `oral2` (a second listening
# game), `build` (the dictation words, when they are not the first words read), `vfoils` (authored voice foils of
# « read, then choose the voice »: {word: [foil, foil]}); review p3: `fw` (a little word chosen in writing: she hears
# « Momo et Lulu » and touches « et », not « est »: [(phrase heard, word, [written foils])]); review p5: `demo` (the
# spoken example said once before a rhyme game, with its pictures: (text, [word, …]); review p6: `voiced` (words of
# 1-30 read with three voices, never blended first: the build chooses their voices when `vfoils` does not); review p8:
# `pprompt` (the prompt of the day's invented word when it comes before the unicorn words of mission 10: Momo's clown word);
# review p10: `f9` (the « vrai mot ? » items of a mission, the same on every seed: real words and the day's invented words);
# review E1 (B13): `note` = (word shown, line said): an accent or the apostrophe explained once, where first read
def M(day, kind, title, new=None, model=None, oral=None, words=(), story=(), narr='', q='', a='', foils=(),
      vocab=None, home='', pseudo=None, bridge=None, oral2=None, build=None, vfoils=None, fw=None, demo=None, voiced=(), pprompt=None, f9=None, note=None):
    return dict(day=day, kind=kind, title=title, new=new, model=model, oral=oral, words=list(words),
                story=list(story), narr=narr, q=q, a=a, foils=list(foils), vocab=vocab, home=home, pseudo=pseudo,
                bridge=bridge, oral2=oral2, build_words=build, vfoils=vfoils or {}, demo=demo, voiced=list(voiced), pprompt=pprompt, f9=list(f9 or []), note=note,
                fw=[dict(t=t, answer=ans, options=[ans, *others]) for t, ans, others in (fw or [])])
