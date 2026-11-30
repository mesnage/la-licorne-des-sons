# narr, q, a, foils, vocab and home of the content files are replaced by the reviewed stories (stories_v2.apply, called by
# validate.py): edit tools/parcours/stories_v2.py, not those fields.
# review p2: `bridge` (a line from the story to the letter, said before it appears), `oral2` (a second listening
# game), `build` (the dictation words, when they are not the first words read), `vfoils` (authored voice foils of
# « read, then choose the voice »: {word: [foil, foil]})
def M(day, kind, title, new=None, model=None, oral=None, words=(), story=(), narr='', q='', a='', foils=(),
      vocab=None, home='', pseudo=None, bridge=None, oral2=None, build=None, vfoils=None):
    return dict(day=day, kind=kind, title=title, new=new, model=model, oral=oral, words=list(words),
                story=list(story), narr=narr, q=q, a=a, foils=list(foils), vocab=vocab, home=home, pseudo=pseudo,
                bridge=bridge, oral2=oral2, build_words=build, vfoils=vfoils or {})
